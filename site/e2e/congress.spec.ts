import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PAGES, senateRoll, topicPaths } from "./fixtures";

// P10 increment (d): the roll call leads with its result (D5 / AES-21), a member can be
// found by name on a roll call (AES-23), a step recorded by two official sources reads
// as two labeled rows under one date (D4, owner ruling P10-Q5), and topic search
// (AES-26). Reproduction steps for D4 and D5 are in docs/design/p10/04-congress/README.md.

const DATA = fileURLToPath(new URL("../../data/", import.meta.url));
const readVote = (id: string) =>
  JSON.parse(fs.readFileSync(path.join(DATA, "votes", `${id}.json`), "utf-8"));
const memberName = (id: string): string | null => {
  const p = path.join(DATA, "members", `${id}.json`);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf-8")).name : null;
};

const ROLLS = [PAGES.find((p) => p.startsWith("/v/"))!.slice(3), senateRoll()];

test.describe("D5: a roll call leads with what the chamber decided", () => {
  for (const id of ROLLS) {
    test(`the result and tally come first on ${id}`, async ({ page }) => {
      const rc = readVote(id).rollcall;
      await page.goto(`/v/${id}`);
      const h1 = page.locator("h1");
      // A regex is matched against the raw text, so allow the template's leading
      // whitespace; the result must still be the first words of the heading.
      await expect(h1).toHaveText(new RegExp(`^\\s*${rc.result.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
      if ((rc.totals.yea ?? 0) + (rc.totals.nay ?? 0) > 0) {
        await expect(h1).toContainText(
          `${(rc.totals.yea ?? 0).toLocaleString("en-US")} yea to ${(rc.totals.nay ?? 0).toLocaleString("en-US")} nay`,
        );
      }
      // The roll number is still on the page, but not the heading.
      await expect(h1).not.toContainText("Roll #");
      await expect(page.locator(".ui-kicker").first()).toContainText(`Roll #${rc.number}`);
      // The result is above the chart, and the question sits with it.
      const order = await page.evaluate(() => {
        const at = (sel: string) => {
          const el = document.querySelector(sel);
          return el ? el.getBoundingClientRect().top + window.scrollY : null;
        };
        return { h1: at("h1"), question: at(".rp-question"), chart: at("#rp-split-h") };
      });
      expect(order.h1!).toBeLessThan(order.question!);
      if (order.chart != null) expect(order.question!).toBeLessThan(order.chart);
      await expect(page.locator(".rp-question")).toHaveText(rc.question);
      if (rc.bill_id) await expect(page.locator(`.rp-head a[href="/b/${rc.bill_id}"]`)).toBeVisible();
    });
  }
});

test.describe("AES-23: find a member on a roll call", () => {
  const id = ROLLS[0];
  const vote = readVote(id);

  test("typing a member's name narrows the list to them", async ({ page }) => {
    const pick = vote.member_votes.find((mv: any) => memberName(mv.member_id));
    const name = memberName(pick.member_id)!;
    await page.goto(`/v/${id}`);
    await page.locator("#rp-q").fill(name);
    const shown = page.locator("[data-rp-list] > li:visible");
    await expect(shown.first()).toBeVisible();
    expect(await shown.count()).toBeLessThan(vote.member_votes.length);
    await expect(page.locator(`[data-rp-list] a[href="/m/${pick.member_id}/1"]`)).toBeVisible();
    for (const t of await shown.locator(".rp-name").allTextContents()) {
      expect(t.toLowerCase()).toContain(name.toLowerCase());
    }
  });

  test("a state's full name finds that state's members", async ({ page }) => {
    // The field says "Name or state": the full name must work, not only the code.
    const member = (mid: string) => {
      const p = path.join(DATA, "members", `${mid}.json`);
      return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf-8")) : null;
    };
    const ms = vote.member_votes.map((mv: any) => member(mv.member_id)).filter(Boolean);
    const inMs = ms.filter((m: any) => m.state === "MS");
    test.skip(inMs.length === 0, "no Mississippi member on this roll");
    await page.goto(`/v/${id}`);
    await page.locator("#rp-q").fill("Mississippi");
    await expect(page.locator("[data-rp-list] > li:visible")).toHaveCount(inMs.length);
    for (const m of inMs) {
      await expect(page.locator(`[data-rp-list] a[href="/m/${m.id}/1"]`)).toBeVisible();
    }
  });

  test("the position filter keeps Present and Not voting apart from Nay", async ({ page }) => {
    await page.goto(`/v/${id}`);
    for (const pos of ["nay", "not_voting"]) {
      const expected = vote.member_votes.filter((mv: any) => mv.position === pos).length;
      if (expected === 0) continue;
      await page.locator("#rp-pos").selectOption(pos);
      await expect(page.locator("[data-rp-list] > li:visible")).toHaveCount(expected);
      const positions = await page.locator("[data-rp-list] > li:visible").evaluateAll(
        (li) => [...new Set(li.map((x) => x.getAttribute("data-pos")))]);
      expect(positions).toEqual([pos]);
    }
  });

  test("with JavaScript off every name is in the page and the controls are hidden", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(`/v/${id}`);
    await expect(page.locator("[data-rp-list] > li")).toHaveCount(vote.member_votes.length);
    await expect(page.locator("#rp-q")).toBeHidden();
    await ctx.close();
  });
});

test.describe("D4: one step recorded by two official sources", () => {
  const BILL = "hconres93-119";
  const file = path.join(DATA, "bills", `${BILL}.json`);
  const bill = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf-8")) : null;

  test(`/b/${BILL} shows each source's row once, labeled, under one date`, async ({ page }) => {
    test.skip(!bill?.actions?.length, `${BILL} has no collected timeline in this dataset`);
    await page.goto(`/b/${BILL}`);
    const section = page.locator("section", { hasText: "Action timeline" }).first();
    const rows = section.locator("ol > li");
    await expect(rows).toHaveCount(bill.actions.length);
    // Each stored action is one row, in the record's order, led by its own source.
    for (let i = 0; i < bill.actions.length; i++) {
      const a = bill.actions[i];
      await expect(rows.nth(i).locator(".bt-src-name")).toHaveText(a.source_system);
      await expect(rows.nth(i).locator(".bt-text")).toContainText(a.text);
    }
    // The date prints once per run of same-date rows (no re-sort, so a run is only
    // neighbours), and every row still carries its date for a screen reader.
    let runs = 0;
    for (let i = 0; i < bill.actions.length; i++) {
      if (i === 0 || bill.actions[i - 1].date !== bill.actions[i].date) runs++;
    }
    await expect(section.locator(".bt-start")).toHaveCount(runs);
    await expect(section.locator(".bt-date")).toHaveCount(bill.actions.length);
    // The real case: the Senate's row and the Library of Congress's row for the same
    // day sit in one group, each labeled with its source.
    const day = bill.actions.find((a: any, i: number) =>
      bill.actions.some((b: any, j: number) => j !== i && b.date === a.date && b.source_system !== a.source_system));
    if (day) {
      const sameDay = bill.actions.filter((a: any) => a.date === day.date);
      const sources = new Set(sameDay.map((a: any) => a.source_system));
      expect(sources.size).toBeGreaterThan(1);
      const firstIdx = bill.actions.findIndex((a: any) => a.date === day.date);
      await expect(rows.nth(firstIdx).locator(".bt-start")).toHaveCount(1);
      for (let k = 1; k < sameDay.length; k++) {
        await expect(rows.nth(firstIdx + k).locator(".bt-start")).toHaveCount(0);
      }
    }
  });

  test("on a phone the feed address is full width with the buttons beneath it", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(`/b/${BILL}`);
    const input = await page.locator("[data-feed-url]").boundingBox();
    const open = await page.getByRole("link", { name: "Open the feed" }).boundingBox();
    const wrap = await page.locator(".bp-feed").boundingBox();
    expect(input!.width).toBeGreaterThanOrEqual(wrap!.width - 1);
    expect(open!.y).toBeGreaterThan(input!.y + input!.height - 1);
  });
});

// AES-28, revised by WP-4 (S-12): the ranked order and its six-rule disclosure are
// superseded; the feed is chronological. What AES-28 protected stays: the window and
// the count are in view at the top of the page.
test.describe("AES-28 / S-12: /congress keeps the window and count in view, newest first", () => {
  test("the window and count lead; days run newest first; each story cites its source", async ({ page }) => {
    await page.goto("/congress");
    await expect(page.locator(".cg-window")).toBeVisible();
    await expect(page.locator(".cg-window")).toContainText(/\d+ stor(y|ies), one per measure per day, newest first/);
    await expect(page.locator("details.cg-order")).toHaveCount(0);
    const days = await page.locator("[data-fd-day]").evaluateAll((els) => els.map((e) => e.getAttribute("data-fd-day")!));
    expect(days.length).toBeGreaterThan(1);
    expect(days).toEqual([...days].sort().reverse());
    const stories = page.locator("[data-story]");
    const n = await stories.count();
    for (let i = 0; i < n; i += Math.max(1, Math.floor(n / 40))) {
      await expect(stories.nth(i).getByRole("link", { name: "Official record" })).toHaveCount(1);
    }
  });

  test("URL parameters apply a figure's view: chamber, show, dates", async ({ page }) => {
    await page.goto("/congress");
    const day = await page.locator("[data-fd-day]").first().getAttribute("data-fd-day");
    await page.goto(`/congress?chamber=house&show=votes&from=${day}&to=${day}#feed`);
    await expect(page.locator("[data-fd][data-fd-ready]")).toHaveCount(1);
    const rolls = await page.locator("[data-story]:not([hidden]) [data-roll-item]").evaluateAll((els) =>
      els.map((e) => [e.getAttribute("data-chamber"), e.getAttribute("data-date")]));
    const house = rolls.filter(([c, d]) => c === "house" && d === day).length;
    await expect(page.locator("[data-fd-status]")).toHaveAttribute("data-count", String(house));
    for (const d of await page.locator("[data-story]:not([hidden])").evaluateAll((els) => els.map((e) => e.getAttribute("data-date")))) {
      expect(d).toBe(day);
    }
  });

  // 2026-12-17: /congress holds the record's latest 7 days (§8.4 performance gate).
  test("the page holds 7 days, says so, and a range reaching earlier is cut and linked", async ({ page }) => {
    await page.goto("/congress");
    const days = await page.locator("[data-fd-day]").evaluateAll((els) => els.map((e) => e.getAttribute("data-fd-day")!));
    const span = (Date.parse(days[0]) - Date.parse(days[days.length - 1])) / 86_400_000;
    expect(span).toBeLessThanOrEqual(6);
    await expect(page.locator(".cg-earlier")).toContainText("This page holds the latest 7 days of the record.");
    const min = await page.locator("[data-fd]").getAttribute("data-fd-min");
    const before = new Date(Date.parse(`${min}T00:00:00Z`) - 3 * 86_400_000).toISOString().slice(0, 10);
    await page.goto(`/congress?show=all&from=${before}&to=${days[0]}#feed`);
    await expect(page.locator("[data-fd][data-fd-ready]")).toHaveCount(1);
    const note = page.locator("[data-fd-elsewhere]");
    await expect(note).toBeVisible();
    const prev = new Date(Date.parse(`${min}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
    await expect(note.locator("a")).toHaveAttribute("href", new RegExp(`^/congress/${prev.slice(0, 7)}\\?.*from=${before}&to=${prev}`));
    // A range wholly before the window opens its month page.
    await page.goto(`/congress?show=all&from=${before}&to=${before}#feed`);
    await expect(page).toHaveURL(new RegExp(`/congress/${before.slice(0, 7)}\\?`));
  });

  test("with JavaScript off every story is visible and the controls are hidden", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("/congress");
    await expect(page.locator("[data-fd-controls]")).toBeHidden();
    const all = await page.locator("[data-story]").count();
    await expect(page.locator("[data-story]:visible")).toHaveCount(all);
    await ctx.close();
  });

  test("every month page is linked, and Upcoming is reachable", async ({ page }) => {
    await page.goto("/congress");
    const months = fs.readdirSync(path.join(DATA, "events")).filter((f) => /^\d{4}-\d{2}\.json$/.test(f)).map((f) => f.slice(0, 7));
    for (const m of months) await expect(page.locator(`#months a[href="/congress/${m}"]`)).toHaveCount(1);
    await expect(page.getByRole("link", { name: "What the chambers have scheduled" })).toHaveAttribute("href", "/congress/upcoming");
  });
});

test.describe("/congress/<month>", () => {
  const months = fs.readdirSync(path.join(DATA, "events")).filter((f) => /^\d{4}-\d{2}\.json$/.test(f)).map((f) => f.slice(0, 7)).sort();
  const latest = months[months.length - 1];

  test(`the latest month (${latest}): calendar days link to anchors on the page`, async ({ page }) => {
    await page.goto(`/congress/${latest}`);
    const links = await page.locator(".cg-month-cal a.hc-link").evaluateAll((els) => els.map((e) => e.getAttribute("href")!));
    expect(links.length).toBeGreaterThan(0);
    for (const l of links) await expect(page.locator(l)).toHaveCount(1);
    await expect(page.locator(".fd-intro").first()).toBeVisible();
  });

  test(`the first month (${months[0]}) renders and links forward only`, async ({ page }) => {
    await page.goto(`/congress/${months[0]}`);
    await expect(page.locator("h1")).toContainText(months[0].slice(0, 4));
    await expect(page.locator(".cg-pager a[rel=prev]")).toHaveCount(0);
    await expect(page.locator(".cg-pager a[rel=next]")).toHaveCount(1);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`axe (${theme}) on /congress/${latest}`, async ({ page }) => {
      test.setTimeout(150_000);
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(`/congress/${latest}`);
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
    });
  }
});

test.describe("AES-26: topic search and the alphabet jump", () => {
  test("search narrows both lists to matching terms", async ({ page }) => {
    await page.goto("/topics");
    await page.locator("#tp-q").fill("health");
    const shown = page.locator("[data-tp-name]:visible");
    expect(await shown.count()).toBeGreaterThan(0);
    for (const name of await shown.evaluateAll((li) => li.map((x) => x.getAttribute("data-tp-name")))) {
      expect(name).toContain("health");
    }
    await expect(page.locator('a[href="/topics/policy-area/health"]')).toBeVisible();
    await page.locator("#tp-q").fill("zzzz-no-such-term");
    await expect(page.getByText("No topic matches that search.")).toBeVisible();
  });

  test("a letter jumps to that letter's subject terms", async ({ page }) => {
    await page.goto("/topics");
    await page.locator('.tp-letters a[href="#subjects-v"]').click();
    await expect(page).toHaveURL(/#subjects-v$/);
    const first = page.locator("#subjects-v + ul a").first();
    await expect(first).toBeVisible();
    expect((await first.textContent())!.trim().charAt(0).toUpperCase()).toBe("V");
  });

  test("with JavaScript off both full lists are in the page", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("/topics");
    const idx = JSON.parse(fs.readFileSync(path.join(DATA, "topics", "index.json"), "utf-8"));
    await expect(page.locator("[data-tp-name]")).toHaveCount(idx.policy_areas.length + idx.subjects.length);
    await expect(page.locator("#tp-q")).toBeHidden();
    await ctx.close();
  });
});

// Owner answer 2026-12-03: bill, roll-call and topic pages belong to Congress, so their
// breadcrumb starts at "Congress" (linking /congress), not "Members".
test.describe("breadcrumb: these pages start at Congress", () => {
  const topics = topicPaths();
  const CRUMBS: [string, string, string][] = [
    ["a bill", PAGES.find((p) => p.startsWith("/b/"))!, ".bp-crumb"],
    ["the two-source bill", "/b/hconres93-119", ".bp-crumb"],
    ["a House roll call", PAGES.find((p) => p.startsWith("/v/"))!, ".rp-crumb"],
    ["a Senate roll call", `/v/${senateRoll()}`, ".rp-crumb"],
    ["the topic index", "/topics", ".tp-crumb"],
    ["a policy-area page", topics.policyArea, ".tpp-crumb"],
    ["a subject page", topics.subject, ".tpp-crumb"],
  ];
  for (const [label, url, sel] of CRUMBS) {
    test(`${label} (${url}) shows Congress linking /congress`, async ({ page }) => {
      await page.goto(url);
      const first = page.locator(`${sel} a`).first();
      await expect(first).toHaveText("Congress");
      await expect(first).toHaveAttribute("href", "/congress");
      await expect(page.locator(sel).getByRole("link", { name: "Members" })).toHaveCount(0);
    });
  }
});

// V5 (IMPLEMENTATIONv5.md §2.4 rows E-03, E-06, E-08, E-09, E-11; direction L-3). The
// status strip, "Congress at a glance", the feed's filters and the recent-history
// calendar left the homepage for this page, mounted unchanged. Their tests came with
// them from home.spec.ts and hero.spec.ts: the assertions are the ones those files
// held, with the page changed to /congress and the feed addressed as #feed. On this
// page [data-story] is the feed's story (components/feed/FeedStory.astro), not the
// front page's story unit.
test.describe("moved from the homepage (V5 L-3)", () => {
  const CONGRESS = "/congress";

  // Was hero.spec.ts "the strip states dated facts only: never LIVE, never in session".
  test("the status strip states dated facts only: never LIVE, never in session", async ({ page }) => {
    await page.goto(CONGRESS);
    const strip = page.locator('[data-home-section="A"]');
    await expect(strip).toContainText("House");
    await expect(strip).toContainText("Senate");
    await expect(strip).toContainText(/last recorded vote [A-Z][a-z]{2} \d{1,2}/);
    await expect(strip).toContainText(/Record updated [A-Z][a-z]{2} \d{1,2}, \d{4}/);
    const text = await strip.innerText();
    expect(text).not.toMatch(/\bLIVE\b/);
    expect(text).not.toMatch(/in session/i);
    // The reader's date is written by script on the reader's clock.
    await expect(strip.locator("[data-strip-today]")).toBeVisible();
  });

  // Was home.spec.ts "section C: Congress at a glance".
  test("every scoreboard figure links to the filtered records, and the view counts the same", async ({ page }) => {
    // Up to 18 loads of /congress (about 1 MB each); 30 s is too short under a full parallel run.
    test.setTimeout(180_000);
    await page.goto(CONGRESS);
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

  test("session status and next meeting are omitted from the scoreboard, never shown blank", async ({ page }) => {
    await page.goto(CONGRESS);
    const c = page.locator("[data-home-section='C']");
    await expect(c).toHaveCount(1);
    await expect(c).not.toContainText(/in session|session status|next meeting|live/i);
  });

  // Was home.spec.ts "filters narrow the list and say how many remain" (section D).
  test("filters narrow the feed and say how many remain", async ({ page }) => {
    await page.goto(CONGRESS);
    const d = page.locator("#feed");
    await expect(d.locator("[data-fd-controls]")).toBeVisible();
    await d.getByRole("button", { name: "Senate", exact: true }).click();
    await expect(d.getByRole("button", { name: "Senate", exact: true })).toHaveAttribute("aria-pressed", "true");
    const shown = d.locator("[data-story]:not([hidden])");
    const n = await shown.count();
    for (const ch of await shown.evaluateAll((els) => els.map((e) => e.getAttribute("data-chambers")))) {
      expect(ch).toContain("senate");
    }
    await expect(d.locator("[data-fd-status]")).toHaveAttribute("data-count", String(n));
    await d.getByRole("button", { name: "Show everything" }).click();
    expect(await d.locator("[data-story]:not([hidden])").count()).toBeGreaterThanOrEqual(n);
  });

  // Was home.spec.ts "the homepage with JavaScript off": D shows its window in full and
  // hides the controls; C shows every period.
  test.describe("with JavaScript off", () => {
    test.use({ javaScriptEnabled: false });

    test("the feed is shown in full with its controls hidden; the scoreboard shows every period", async ({ page }) => {
      await page.goto(CONGRESS);
      const d = page.locator("#feed");
      await expect(d.locator("[data-fd-controls]")).toBeHidden();
      const all = await d.locator("[data-story]").count();
      expect(all).toBeGreaterThan(0);
      await expect(d.locator("[data-story]:visible")).toHaveCount(all);
      await expect(page.locator("[data-sb-panel]:visible")).toHaveCount(3);
    });
  });

  // Was home.spec.ts "section H: recent history". Counts by day and week; every linked
  // day opens a month page that holds that day's anchor, and nothing is called major.
  test("each day linked from the recent-history calendar resolves to its anchor on the month page", async ({ page }) => {
    await page.goto(CONGRESS);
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
