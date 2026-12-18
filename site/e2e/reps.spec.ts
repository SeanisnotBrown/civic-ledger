// Homepage section F, the header's personal controls, the vote lines and the device
// storage they use (IMPLEMENTATIONv4.md §3.2 F, §7.3 WP-6). Done-criteria under test:
// works with no account; clearing is one click; nothing leaves the device; /privacy
// names both keys and what each is for; "District 0" appears nowhere.
//
// Every expected value is read from the committed record (data/), never typed in, so
// the suite survives the nightly.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  REPS_STORAGE_KEY, decodeReps, encodeReps, parseChoice, seatLabel, membersFor, type RepsData,
} from "../src/lib/v4/myreps";
import { THEME_STORAGE_KEY } from "../src/lib/v4/theme";

const DATA = fileURLToPath(new URL("../../data/", import.meta.url));
const readJson = (rel: string) => JSON.parse(fs.readFileSync(path.join(DATA, rel), "utf-8"));
const AS_OF: string = readJson("manifest.json").generated_at.slice(0, 10);

type M = { id: string; name: string; state: string; district: number | null; chamber: string; jurisdiction: string; terms: { start: string; end: string; end_projected?: boolean }[] };
const holders: M[] = fs.readdirSync(path.join(DATA, "members"))
  .filter((f) => f.endsWith(".json"))
  .map((f) => readJson(`members/${f}`) as M)
  .filter((m) => m.jurisdiction === "us" && m.terms.some((t) => t.start <= AS_OF && (t.end_projected || AS_OF <= t.end)));

/** A multi-seat state and one of its seats that has a member, from the record. */
const TX_SEAT = holders.filter((m) => m.state === "TX" && m.chamber === "house").map((m) => m.district!).sort((a, b) => a - b)[6];
const txHouse = holders.find((m) => m.state === "TX" && m.chamber === "house" && m.district === TX_SEAT)!;
const txSenate = holders.filter((m) => m.state === "TX" && m.chamber === "senate");
const attendance = readJson("grades/attendance.json");
const POS_WORD: Record<string, string> = { yea: "voted Yes", nay: "voted No", present: "voted Present", not_voting: "did not vote" };

const F = '[data-home-section="F"]';
const shown = (page: Page) => page.locator("[data-reps-panels] > [data-state]:visible");

async function pickTexas(page: Page) {
  await page.goto("/");
  await page.locator("#state-pick").selectOption("TX");
  await page.locator("#district-pick").selectOption(String(TX_SEAT));
}

test.describe("section F: the picker", () => {
  test("sits between E and G, with the header's anchor", async ({ page }) => {
    await page.goto("/");
    const order = await page.locator("[data-home-section]").evaluateAll((els) => els.map((e) => e.getAttribute("data-home-section")));
    expect(order.indexOf("F")).toBe(order.indexOf("E") + 1);
    await expect(page.locator("#your-representatives")).toHaveAttribute("data-home-section", "F");
    await expect(page.locator(`${F} [data-reps-empty]`)).toBeVisible();
    await expect(shown(page)).toHaveCount(0);
  });

  test("picking TX shows exactly TX: both senators, then the chosen district", async ({ page }) => {
    await page.goto("/");
    await page.locator("#state-pick").selectOption("TX");
    await expect(shown(page)).toHaveCount(1);
    await expect(shown(page)).toHaveAttribute("data-state", "TX");
    await expect(page.locator(`${F} .rp-card`)).toHaveCount(txSenate.length);
    for (const s of txSenate) await expect(page.locator(`${F} .rp-card[data-member="${s.id}"]`)).toBeVisible();
    await expect(page.locator("#district-pick")).toBeVisible();
    await page.locator("#district-pick").selectOption(String(TX_SEAT));
    const card = page.locator(`${F} .rp-card[data-member="${txHouse.id}"]`);
    await expect(card).toBeVisible();
    await expect(card).toContainText(`District ${TX_SEAT}`);
    await expect(card.locator(".rp-name a")).toHaveAttribute("href", `/m/${txHouse.id}/1`);
  });

  test("an at-large state needs no district and never says District 0", async ({ page }) => {
    await page.goto("/");
    await page.locator("#state-pick").selectOption("VT");
    await expect(page.locator("#district-pick")).toBeHidden();
    const vt = holders.find((m) => m.state === "VT" && m.chamber === "house")!;
    await expect(page.locator(`${F} .rp-card[data-member="${vt.id}"]`)).toContainText("At-Large");
    expect(await page.locator("body").innerText()).not.toMatch(/District 0\b/);
    // A territory: a delegate, not graded, no senators.
    await page.locator("#state-pick").selectOption("DC");
    await expect(page.locator(`${F} .rp-card`)).toHaveCount(1);
    await expect(page.locator(`${F} .rp-card`)).toContainText("Delegate");
    await expect(page.locator(`${F} .rp-card`)).toContainText("Not graded on attendance");
  });

  test("each card's grade and latest vote are the record's", async ({ page }) => {
    await pickTexas(page);
    for (const m of [...txSenate, txHouse]) {
      const card = page.locator(`${F} .rp-card[data-member="${m.id}"]`);
      const g = attendance.members[m.id];
      if (g) await expect(card.locator("[data-grade-label]")).toHaveText(g.label);
      const href = await card.locator(".rp-vote-link a").getAttribute("href");
      expect(href).toMatch(/^\/v\//);
      const roll = href!.slice(3);
      const vote = readJson(`votes/${roll}.json`);
      const pos = vote.member_votes.find((v: { member_id: string }) => v.member_id === m.id)?.position;
      expect(pos, `${m.id} has a position on ${roll}`).toBeTruthy();
      await expect(card.locator(".rp-pos")).toHaveText(new RegExp(`^${POS_WORD[pos]}$`, "i"));
      await expect(card.locator(".rp-vote-q")).toHaveText(vote.rollcall.question);
    }
    // Official portraits only, with the credit printed once for the section.
    await expect(page.locator(`${F} .rp-credit`)).toContainText("Official portraits");
    for (const src of await page.locator(`${F} .rp-photo img`).evaluateAll((els) => els.map((e) => e.getAttribute("src")))) {
      expect(src).toMatch(/^\/photos\/[A-Z]\d{6}\.jpg$/);
    }
  });
});

test.describe("section F: remembering the choice", () => {
  test("stores only on Remember, restores on return, forgets in one click", async ({ page }) => {
    await pickTexas(page);
    expect(await page.evaluate((k) => localStorage.getItem(k), REPS_STORAGE_KEY)).toBeNull();
    await page.locator("[data-reps-remember]").click();
    expect(parseChoice(await page.evaluate((k) => localStorage.getItem(k), REPS_STORAGE_KEY)))
      .toEqual({ state: "TX", district: TX_SEAT });
    await expect(page.locator("[data-reps-saved]")).toBeVisible();

    await page.reload();
    await expect(shown(page)).toHaveAttribute("data-state", "TX");
    await expect(page.locator(`${F} .rp-card[data-member="${txHouse.id}"]`)).toBeVisible();
    await expect(page.locator("#district-pick")).toHaveValue(String(TX_SEAT));

    await page.locator("[data-reps-forget]").click();
    expect(await page.evaluate((k) => localStorage.getItem(k), REPS_STORAGE_KEY)).toBeNull();
    await expect(shown(page)).toHaveCount(0);
    await page.reload();
    await expect(shown(page)).toHaveCount(0);
  });

  test("the header panel shows the saved choice and forgets it in one click", async ({ page }) => {
    await page.goto("/privacy");
    // Nothing saved: the header action is the plain link to section F.
    await expect(page.locator("[data-shell-reps]")).toBeVisible();
    await expect(page.locator("[data-reps-hdr-btn]")).toBeHidden();
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [REPS_STORAGE_KEY, JSON.stringify({ state: "TX", district: TX_SEAT })]);
    await page.reload();
    const btn = page.locator("[data-reps-hdr-btn]");
    await expect(btn).toBeVisible();
    await btn.click();
    await expect(btn).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("[data-reps-hdr-choice]")).toHaveText(`Texas, District ${TX_SEAT}`);
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-reps-hdr-panel]")).toBeHidden();
    await btn.click();
    await page.locator("[data-reps-hdr-forget]").click();
    expect(await page.evaluate((k) => localStorage.getItem(k), REPS_STORAGE_KEY)).toBeNull();
    await expect(page.locator("[data-shell-reps]")).toBeVisible();
  });

  test("nothing leaves the device: picking and saving request only portraits", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const seen: string[] = [];
    page.on("request", (r) => seen.push(r.url()));
    await page.locator("#state-pick").selectOption("TX");
    await page.locator("#district-pick").selectOption(String(TX_SEAT));
    await page.locator("[data-reps-remember]").click();
    await page.waitForLoadState("networkidle");
    const origin = new URL(page.url()).origin;
    for (const u of seen) {
      expect(new URL(u).origin, u).toBe(origin);
      expect(new URL(u).pathname, u).toMatch(/^\/photos\/[A-Z]\d{6}\.jpg$/);
      expect(new URL(u).search, u).toBe("");
    }
  });
});

test.describe("how your representatives voted", () => {
  test("roll-call stories show the saved members' recorded positions", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [REPS_STORAGE_KEY, JSON.stringify({ state: "TX", district: TX_SEAT })]);
    await page.reload();
    const mounts = await page.locator("[data-reps-vote]").evaluateAll((els) =>
      els.map((e) => ({ roll: e.getAttribute("data-reps-vote")!, hidden: (e as HTMLElement).hidden, text: (e as HTMLElement).innerText })));
    expect(mounts.length).toBeGreaterThan(0);
    for (const m of mounts) {
      const vote = readJson(`votes/${m.roll}.json`);
      const mine = vote.rollcall.chamber === "senate" ? txSenate : [txHouse];
      expect(m.hidden, m.roll).toBe(false);
      for (const who of mine) {
        const pos = vote.member_votes.find((v: { member_id: string }) => v.member_id === who.id)?.position;
        const phrase = pos ? POS_WORD[pos] : "has no recorded position on this roll call";
        expect(m.text, `${m.roll} ${who.id}`).toContain(`${who.name} (`);
        expect(m.text, `${m.roll} ${who.id}`).toContain(phrase);
      }
    }
  });

  test("with no choice every vote line stays hidden", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-reps-vote]:visible")).toHaveCount(0);
  });
});

test.describe("appearance switch", () => {
  test("Dark is stored and applied before paint; Match my device deletes it", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-theme-toggle]").click();
    await page.locator('[data-theme-choice="dark"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await page.evaluate((k) => localStorage.getItem(k), THEME_STORAGE_KEY)).toBe("dark");
    // On the next page the attribute is set by the inline snippet, before load.
    await page.goto("/privacy", { waitUntil: "commit" });
    await page.waitForSelector("main");
    expect(await page.evaluate(() => document.documentElement.getAttribute("data-theme"))).toBe("dark");
    await page.locator("[data-theme-toggle]").click();
    await expect(page.locator('[data-theme-choice="dark"]')).toHaveAttribute("aria-pressed", "true");
    await page.locator('[data-theme-choice="system"]').click();
    expect(await page.evaluate((k) => localStorage.getItem(k), THEME_STORAGE_KEY)).toBeNull();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /./);
  });
});

test.describe("/privacy", () => {
  test("names both keys, shows what is stored now, and deletes both in one click", async ({ page }) => {
    await page.goto("/privacy");
    const sec = page.locator("#on-this-device");
    await expect(sec).toContainText(REPS_STORAGE_KEY);
    await expect(sec).toContainText(THEME_STORAGE_KEY);
    await expect(sec).toContainText("Used to show your senators");
    await expect(sec).toContainText("Used to open every page in that appearance");
    await page.evaluate(([a, b]) => { localStorage.setItem(a, '{"state":"VT","district":null}'); localStorage.setItem(b, "dark"); },
      [REPS_STORAGE_KEY, THEME_STORAGE_KEY]);
    await page.reload();
    await expect(page.locator(`[data-device-key="${REPS_STORAGE_KEY}"] [data-device-value]`)).toHaveText('{"state":"VT","district":null}');
    await page.locator("[data-device-clear]").click();
    expect(await page.evaluate(([a, b]) => [localStorage.getItem(a), localStorage.getItem(b)], [REPS_STORAGE_KEY, THEME_STORAGE_KEY]))
      .toEqual([null, null]);
    await expect(page.locator(`[data-device-key="${THEME_STORAGE_KEY}"] [data-device-value]`)).toHaveText("Not stored");
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /./);
  });
});

test.describe("accessibility of the filled section and the panels", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`axe, ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("/");
      await page.evaluate(([k, v]) => localStorage.setItem(k, v), [REPS_STORAGE_KEY, JSON.stringify({ state: "TX", district: TX_SEAT })]);
      await page.reload();
      await page.locator("[data-theme-toggle]").click();
      const results = await new AxeBuilder({ page })
        .include(F).include("[data-reps-hdr]")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    });
  }
});

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });
  test("every delegation is listed, the picker is hidden, never District 0", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#state-pick")).toBeHidden();
    await expect(page.locator(`${F} [data-state="TX"]`)).toBeVisible();
    await expect(page.locator(`${F} [data-state="VT"]`)).toContainText("At-Large");
    expect(await page.locator("body").innerText()).not.toMatch(/District 0\b/);
    await expect(page.locator("[data-theme-switch]")).toBeHidden();
  });
});

test.describe("myreps.ts", () => {
  test("seat wording", () => {
    expect(seatLabel(0)).toBe("At-Large");
    expect(seatLabel(null)).toBe("At-Large");
    expect(seatLabel(7)).toBe("District 7");
  });

  test("a stored value is checked before it is believed", () => {
    expect(parseChoice('{"state":"TX","district":7}')).toEqual({ state: "TX", district: 7 });
    expect(parseChoice('{"state":"VT","district":null}')).toEqual({ state: "VT", district: null });
    for (const bad of [null, "", "x", "{}", '{"state":"tx"}', '{"state":"TX","district":-1}', '{"state":"TX","district":"7"}']) {
      expect(parseChoice(bad)).toBeNull();
    }
  });

  test("the wire form decodes to the same data", () => {
    const d: RepsData = {
      as_of: "2026-12-16",
      states: [{ code: "VT", name: "Vermont", seats: [0] }, { code: "TX", name: "Texas", seats: [1, 2] }],
      members: [
        { id: "A000001", name: "A One", party: "D", chamber: "senate", state: "VT", district: null, photo: "/photos/A000001.jpg",
          grade: "B", grade_label: "B — Good attendance", grade_exception: null, delegate: false, rate: "97.5%", latest: { roll: "s-1", pos: "Y" } },
        { id: "B000002", name: "B Two", party: "I", chamber: "house", state: "VT", district: 0, photo: null,
          grade: null, grade_label: null, grade_exception: "Too few votes to grade", delegate: false, rate: null, latest: null },
        { id: "C000003", name: "C Three", party: "R", chamber: "house", state: "TX", district: 2, photo: null,
          grade: null, grade_label: null, grade_exception: null, delegate: true, rate: null, latest: { roll: "h-1", pos: "V" } },
      ],
      rolls: {
        "s-1": { id: "s-1", chamber: "senate", date: "2026-12-15", label: "S. 1 (119th)", question: "On Passage", result: "Bill Passed", kind: "passed" },
        "h-1": { id: "h-1", chamber: "house", date: "2026-12-14", label: null, question: "On Motion", result: "Failed", kind: null },
      },
      votes: { house: ["B000002", "C000003"], senate: ["A000001"], rolls: { "h-1": "NV", "s-1": "Y" } },
    };
    expect(decodeReps(JSON.parse(JSON.stringify(encodeReps(d))))).toEqual(d);
    expect(membersFor(d, { state: "VT", district: null }).house.map((m) => m.id)).toEqual(["B000002"]);
    expect(membersFor(d, { state: "TX", district: null }).seatChosen).toBe(false);
  });
});
