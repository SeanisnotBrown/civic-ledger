import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tallyLine, thresholdSentence } from "../src/lib/v4/requirements";
import { resultDirection } from "../src/lib/v4/outcome";

// The homepage, V4 (IMPLEMENTATIONv4.md S-07, S-08, §3.2 C, D, H; prompt §6; WP-4).
// Run against the flag-off build, which is what the public gets.
//
// Rewritten by WP-4 on 2026-12-17. The P10 homepage these tests used to pin (intro,
// lead state picker, evidence demo, the ranked In Congress band, the 97% statistic) was
// removed by owner direction (OD-1). Each old test is replaced by the new truth it
// maps to; the list is in docs/design/v4/status/WP-4.md.

const HOME = "/";
const DATA = fileURLToPath(new URL("../../data/", import.meta.url));
const readRoll = (id: string) =>
  JSON.parse(fs.readFileSync(path.join(DATA, "votes", `${id}.json`), "utf-8")).rollcall;

async function sections(page: Page): Promise<string[]> {
  return page.locator("[data-home-section]").evaluateAll((els) =>
    els.map((e) => e.getAttribute("data-home-section") ?? ""));
}

// Was: "the four parts are in that order in the DOM" (intro, lookup, In Congress,
// statistics). Now: the sections present are in the owner's A-H order, and WP-4's
// three (C, D, H) are there, D with the anchor that replaced #week-h.
test.describe("homepage order (S-08: A masthead ... H recent history)", () => {
  test("sections present are in A-H order, and C, D and H render", async ({ page }) => {
    await page.goto(HOME);
    const got = await sections(page);
    expect(got).toEqual([...got].sort());
    for (const s of ["C", "D", "H"]) expect(got, `section ${s}`).toContain(s);
    await expect(page.locator("#what-just-happened")).toHaveAttribute("data-home-section", "D");
  });
});

// Was: "the hero evidence demo is present, public, and labeled", "plays once", "with
// reduced motion" and "with JavaScript off" (four tests on the demo), and "no statistic
// sits above the lookup". Now: none of the removed P10 parts is on the page.
test.describe("what left the homepage (S-09 to S-13)", () => {
  test("no intro headline, lead picker, evidence demo, ranked band or 97% statistic", async ({ page }) => {
    await page.goto(HOME);
    await expect(page.getByText("Know what the people you vote for actually do.")).toHaveCount(0);
    await expect(page.locator("[data-ev-demo]")).toHaveCount(0);
    await expect(page.locator(".home-band-list, .home-stat-figure, #week-h, #stats-h")).toHaveCount(0);
    const lead = await page.evaluate(() => {
      const pick = document.querySelector("#state-pick");
      return pick ? pick.closest("[data-home-section]")?.getAttribute("data-home-section") ?? "outside" : null;
    });
    expect(lead === null || lead === "F").toBe(true);
    await expect(page.locator("main")).not.toContainText(/97%/);
  });
});

// Was (part of "no statistic sits above the lookup"): the page's one statistic had a
// fixed place. Now: section C's figures are the page's statistics, and every one opens
// the /congress view whose count equals it.
test.describe("section C: Congress at a glance", () => {
  test("every figure links to the filtered records, and the view counts the same", async ({ page }) => {
    // Up to 18 loads of /congress (about 1 MB each); 30 s is too short under a full parallel run.
    test.setTimeout(180_000);
    await page.goto(HOME);
    const figs = await page.locator("[data-sb-fig]").evaluateAll((els) =>
      els.map((e) => ({ href: e.getAttribute("href")!, n: Number(e.textContent!.replace(/[^0-9]/g, "")) })));
    expect(figs.length).toBe(18); // 3 periods x 2 chambers x 3 figures
    const seen = new Set<string>();
    for (const f of figs) {
      // /congress holds the latest 7 days; earlier dates open the month page (2026-12-17).
      expect(f.href).toMatch(/^\/congress(\/\d{4}-\d{2})?\?chamber=(house|senate)&show=(votes|passed|failed)&from=\d{4}-\d{2}-\d{2}&to=\d{4}-\d{2}-\d{2}#feed$/);
      if (seen.has(f.href)) continue;
      seen.add(f.href);
      // A week that starts in the month before is split across two month pages; each
      // page counts its own dates and links to the other, and the parts add up.
      let total = 0;
      let href: string | null = f.href;
      for (let hop = 0; href && hop < 3; hop++) {
        await page.goto(href);
        await expect(page.locator("[data-fd][data-fd-ready]")).toHaveCount(1);
        total += Number(await page.locator("[data-fd-status]").getAttribute("data-count"));
        href = await page.locator("[data-fd-elsewhere]:not([hidden]) a").first().getAttribute("href", { timeout: 1000 }).catch(() => null);
      }
      expect(total, f.href).toBe(f.n);
    }
  });

  test("session status and next meeting are omitted, never shown blank", async ({ page }) => {
    await page.goto(HOME);
    const c = page.locator("[data-home-section='C']");
    await expect(c).not.toContainText(/in session|session status|next meeting|live/i);
  });
});

// Was: "the In Congress band shows at most five rows, each with status, title or text,
// and a record link". Now: every story in section D has an outcome or chamber label, a
// headline, the official line quoted, and an official source link; a roll-call story
// prints its roll's own T-2 tally and T-3 exactly when the record carries it.
test.describe("section D: what just happened", () => {
  test("every story carries a headline and an official source link", async ({ page }) => {
    await page.goto(HOME);
    const stories = page.locator("#what-just-happened [data-story]");
    const count = await stories.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const s = stories.nth(i);
      await expect(s.getByRole("link", { name: "Official record" })).toHaveCount(1);
      const href = await s.getByRole("link", { name: "Official record" }).getAttribute("href");
      expect(href).toMatch(/^https:\/\/(www\.congress\.gov|clerk\.house\.gov|www\.senate\.gov)\//);
    }
  });

  test("a roll-call story's tally and threshold come from its own roll call", async ({ page }) => {
    await page.goto(HOME);
    const tallies = await page.locator("#what-just-happened .fs-tally[data-roll]").evaluateAll((els) =>
      els.map((e) => {
        const story = e.closest("[data-story]")!;
        return {
          id: e.getAttribute("data-roll")!,
          attr: e.getAttribute("data-tally"),
          text: (e.textContent ?? "").replace(/\s+/g, " ").trim(),
          threshold: story.querySelector("[data-threshold]")?.textContent ?? null,
          lead: story.getAttribute("data-lead"),
        };
      }));
    expect(tallies.length).toBeGreaterThan(0);
    for (const t of tallies) {
      const rc = readRoll(t.id);
      expect(t.attr).toBe(tallyLine(rc.totals));
      expect(t.text).toBe(tallyLine(rc.totals));
      let want: string | null = null;
      if (t.lead === "roll_passed" || t.lead === "roll_failed") {
        if (resultDirection(rc.result) === (t.lead === "roll_passed" ? "carried" : "not_carried")) want = thresholdSentence(rc);
      } else want = thresholdSentence(rc);
      expect(t.threshold, t.id).toBe(want);
    }
    await expect(page.locator("main")).not.toContainText(/winning side/i);
  });

  test("filters narrow the list and say how many remain", async ({ page }) => {
    await page.goto(HOME);
    const d = page.locator("#what-just-happened");
    await expect(d.locator("[data-fd-controls]")).toBeVisible();
    await d.getByRole("button", { name: "Senate", exact: true }).click();
    await expect(d.getByRole("button", { name: "Senate", exact: true })).toHaveAttribute("aria-pressed", "true");
    const shown = d.locator("[data-story]:visible");
    const n = await shown.count();
    for (const ch of await shown.evaluateAll((els) => els.map((e) => e.getAttribute("data-chambers")))) {
      expect(ch).toContain("senate");
    }
    await expect(d.locator("[data-fd-status]")).toHaveAttribute("data-count", String(n));
    await d.getByRole("button", { name: "Show everything" }).click();
    expect(await d.locator("[data-story]:visible").count()).toBeGreaterThanOrEqual(n);
  });

  test("with reduced motion nothing animates", async ({ page }) => {
    // emulateMedia, not test.use({ reducedMotion }) (checked 2026-12-01, P10).
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(HOME);
    const durations = await page.locator("#what-just-happened [data-story]").first().evaluate((el) =>
      el.getAnimations({ subtree: true }).map((a) => Number(a.effect?.getComputedTiming().duration ?? 0)));
    for (const ms of durations) expect(ms).toBe(0);
  });
});

test.describe("the homepage with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("D shows its default window in full and hides the controls; C shows every period", async ({ page }) => {
    await page.goto(HOME);
    const d = page.locator("#what-just-happened");
    await expect(d.locator("[data-fd-controls]")).toBeHidden();
    const all = await d.locator("[data-story]").count();
    expect(all).toBeGreaterThan(0);
    await expect(d.locator("[data-story]:visible")).toHaveCount(all);
    await expect(page.locator("[data-sb-panel]:visible")).toHaveCount(3);
  });
});

// Section H: counts by day and week; every linked day opens a month page that holds
// that day's anchor, and nothing is called major.
test.describe("section H: recent history", () => {
  test("each linked day resolves to its anchor on the month page", async ({ page }) => {
    await page.goto(HOME);
    const h = page.locator("[data-home-section='H']");
    await expect(h).not.toContainText(/\bmajor\b|significant/i);
    const links = await h.locator("a.hc-link").evaluateAll((els) => els.map((e) => e.getAttribute("href")!));
    expect(links.length).toBeGreaterThan(0);
    const byMonth = new Map<string, string[]>();
    for (const l of links) {
      const [p, anchor] = l.split("#");
      byMonth.set(p, [...(byMonth.get(p) ?? []), anchor]);
    }
    for (const [p, anchors] of byMonth) {
      await page.goto(p);
      for (const a of anchors) await expect(page.locator(`#${a}`), `${p}#${a}`).toHaveCount(1);
    }
  });
});
