// The front page's first screen, V5 (IMPLEMENTATIONv5.md §2.4 rows E-10 to E-18, §4.1;
// direction L-1, L-3, K-3). Behaviour on the built page: the section links and the lead
// package come first, the three slots hold what the rule allows, nothing rotates or
// changes on its own, no image stands in for a story, and the first screen shows the
// lead at phone and desktop sizes.
//
// Renamed from hero.spec.ts on 2026-12-24. The rotating hero these tests used to pin
// left the homepage by owner direction (L-3). Each old test is replaced by the new truth
// it maps to:
//   A then B first                      -> the section links, then the lead package (E-10)
//   the status strip's claims           -> congress.spec.ts "moved from the homepage"; here,
//                                          no "LIVE" or "in session" anywhere in main (E-11)
//   one to six slides, each sourced     -> the three slots and their limits (E-12); the
//                                          record link of every unit is in home.spec.ts (E-04)
//   44 px hero controls at 320 px       -> 44 px section links and state picker (E-13)
//   one eager hero image                -> no image outside "Your representatives" (E-14)
//   next, previous, rail, keys, swipe,
//   8 s rotation, pause, focus pause    -> nothing changes without input (E-15)
//   reduced motion, JavaScript off      -> home.spec.ts (E-07, E-08)
//   the next section starts in view     -> the K-3 first-screen rule (E-17)
//   R-LEAD as a pure function           -> e2e/unit/front.spec.ts, against selectFront() (E-18)
// The pure tests of isCleared() and actionLine() stay at the end of this file.
import { test, expect, type Page } from "@playwright/test";
import { isCleared, actionLine } from "../src/lib/v4/stories";
import { FRONT_SECONDARY_MAX, FRONT_LATEST_MAX } from "../src/lib/v5/front";

const lead = (page: Page) => page.locator('[data-slot="lead"] [data-story]');

/** A slot's own count of what it holds (0 when the slot is not rendered). */
async function slotCount(page: Page, slot: string): Promise<number> {
  const el = page.locator(`[data-slot="${slot}"]`);
  return (await el.count()) ? Number(await el.getAttribute("data-count")) : 0;
}

test.describe("the front page's first screen", () => {
  test("the section links, then the lead package, before every other section", async ({ page }) => {
    await page.goto("/");
    const order = await page.locator("[data-home-section]").evaluateAll((els) => els.map((e) => e.getAttribute("data-home-section")));
    expect(order[0]).toBe("lead");
    await expect(page.locator("#top")).toHaveAttribute("data-home-section", "lead");
    const nav = page.locator('nav[data-section-links][aria-label="Sections"]');
    await expect(nav).toHaveCount(1);
    const navFirst = await page.evaluate(() => {
      const n = document.querySelector("nav[data-section-links]")!;
      const top = document.querySelector('[data-home-section="lead"]')!;
      return !!(n.compareDocumentPosition(top) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(navFirst, "the section links come before the lead package").toBe(true);
  });

  test("the page states dated facts only: never LIVE, never in session", async ({ page }) => {
    await page.goto("/");
    // The status strip (House, Senate, "last recorded vote", "Record updated") is on
    // /congress now; its assertions run there. The claim that mattered stays here.
    const text = await page.locator("main").innerText();
    expect(text).not.toMatch(/\bLIVE\b/);
    expect(text).not.toMatch(/in session/i);
    await expect(page.locator('[data-home-section="A"], [data-strip-today]')).toHaveCount(0);
    // The record's date is still on the page, in the footer.
    await expect(page.locator("footer.shell-footer")).toContainText(/Data last updated [A-Z][a-z]+ \d{1,2}, \d{4}/);
  });

  test("one lead, at most three top stories, at most eight latest headlines, newest first", async ({ page }) => {
    await page.goto("/");
    const top = page.locator("#top");
    if ((await lead(page).count()) === 0) {
      // No story in the window: one dated line stands in for the three slots.
      await expect(top.locator("[data-front-empty]")).toHaveCount(1);
      await expect(top.locator("[data-slot]")).toHaveCount(0);
      return;
    }
    await expect(top.locator("[data-front-empty]")).toHaveCount(0);
    await expect(lead(page)).toHaveCount(1);
    await expect(lead(page)).toHaveAttribute("data-story-size", "lead");
    await expect(page.locator('[data-slot="lead"]')).toHaveAttribute("data-count", "1");

    const secondary = page.locator('[data-slot="secondary"] [data-story]');
    const nSecondary = await secondary.count();
    expect(nSecondary).toBeLessThanOrEqual(FRONT_SECONDARY_MAX);
    expect(await slotCount(page, "secondary")).toBe(nSecondary);
    for (const size of await secondary.evaluateAll((els) => els.map((e) => e.getAttribute("data-story-size")))) {
      expect(size).toBe("row");
    }

    const latest = await page.locator('[data-slot="latest"] li[data-latest]').evaluateAll((els) =>
      els.map((e) => ({
        date: e.querySelector("time")?.getAttribute("datetime") ?? null,
        links: e.querySelectorAll("a").length,
        text: (e.querySelector("a")?.textContent ?? "").trim(),
      })));
    expect(latest.length).toBeLessThanOrEqual(FRONT_LATEST_MAX);
    expect(await slotCount(page, "latest")).toBe(latest.length);
    for (const row of latest) {
      expect(row.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(row.links, "one link per headline").toBe(1);
      expect(row.text.length).toBeGreaterThan(0);
    }
    const dates = latest.map((r) => r.date!);
    expect(dates).toEqual([...dates].sort().reverse());
    // The list is ol > li: an order, newest first.
    await expect(page.locator('[data-slot="latest"] ol > li[data-latest]')).toHaveCount(latest.length);
  });

  test("phone: every section link and the state picker is a 44 px target inside the screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/");
    const targets = [...(await page.locator("nav[data-section-links] a").all()), page.locator("#state-pick")];
    expect(targets.length).toBeGreaterThanOrEqual(3); // Top, My reps and the picker, at the least
    for (const el of targets) {
      // The row of links scrolls sideways on the narrowest phones, as a news site's
      // section row does; the page itself never does (widths.spec.ts). Each link is
      // inside the screen once it is brought into view.
      await el.scrollIntoViewIfNeeded();
      const box = (await el.boundingBox())!;
      expect(box, "the target is rendered").not.toBeNull();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      // 1 px rounding slack, as in widths.spec.ts.
      expect(box.x + box.width).toBeLessThanOrEqual(320 + 1);
    }
  });

  test("no image stands in for a story: none in main outside Your representatives", async ({ page }) => {
    await page.goto("/");
    const stray = await page.locator("main img").evaluateAll((els) =>
      els.filter((e) => !e.closest('[data-home-section="F"]')).map((e) => e.getAttribute("src")));
    expect(stray).toEqual([]);
  });

  test("nothing on the page changes without input", async ({ page }) => {
    // The hero rotated every 8 seconds and had seven ways to move it. The front page
    // has none: what is there at load is there 9 seconds later.
    await page.clock.install();
    await page.goto("/");
    await page.waitForLoadState("load");
    const snapshot = async () => ({
      text: await page.locator("main").innerText(),
      stories: await page.locator("[data-story]").count(),
    });
    const before = await snapshot();
    await page.clock.runFor(9_000);
    const after = await snapshot();
    expect(after.stories).toBe(before.stories);
    expect(after.text).toBe(before.text);
    await expect(page.locator("[data-playing]")).toHaveCount(0);
    await expect(page.locator(
      "[data-hero-controls], [data-hero-pause], [data-hero-next], [data-hero-prev], [data-hero-goto], [data-hero-stage]",
    )).toHaveCount(0);
  });

  // K-3. A count the record does not supply (no second party bar, one top story, three
  // latest headlines) is skipped: the slot's data-count says how many there are.
  test("at 375x812 the first screen holds the masthead, the section links and the lead with its bars", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
    const page = await ctx.newPage();
    await page.goto("/");
    test.skip((await lead(page).count()) === 0, "no story in the window");
    const bottoms = await page.evaluate(() => {
      const bottom = (el: Element | null) => (el ? el.getBoundingClientRect().bottom : null);
      const unit = document.querySelector('[data-slot="lead"] [data-story]')!;
      return {
        header: bottom(document.querySelector("[data-shell-header]")),
        links: bottom(document.querySelector("nav[data-section-links]")),
        plate: bottom(unit.querySelector("[data-plate]")),
        headline: bottom(unit.querySelector("[data-story-headline]")),
        bars: [...unit.querySelectorAll("[data-party-bar]")].map((b) => b.getBoundingClientRect().bottom),
      };
    });
    const limit = 812 - 56; // the phone bottom navigation
    for (const k of ["header", "links", "plate", "headline"] as const) {
      expect(bottoms[k], `${k} is rendered`).not.toBeNull();
      expect(bottoms[k]!, `${k} bottom`).toBeLessThanOrEqual(limit);
    }
    expect(bottoms.bars.length).toBeLessThanOrEqual(2);
    for (const b of bottoms.bars) expect(b, "party bar bottom").toBeLessThanOrEqual(limit);
    await ctx.close();
  });

  test("at 1440x900 the first screen holds the lead's bars, two top stories and five latest headlines", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("/");
    test.skip((await lead(page).count()) === 0, "no story in the window");
    const wantSecondary = Math.min(2, await slotCount(page, "secondary"));
    const wantLatest = Math.min(5, await slotCount(page, "latest"));
    const bottoms = await page.evaluate(() => {
      const all = (sel: string) => [...document.querySelectorAll(sel)].map((e) => e.getBoundingClientRect().bottom);
      return {
        bars: all('[data-slot="lead"] [data-story] [data-party-bar]'),
        secondary: all('[data-slot="secondary"] [data-story]'),
        latest: all('[data-slot="latest"] li[data-latest]'),
      };
    });
    for (const b of bottoms.bars) expect(b, "lead party bar bottom").toBeLessThanOrEqual(900);
    expect(bottoms.secondary.length).toBeGreaterThanOrEqual(wantSecondary);
    for (const b of bottoms.secondary.slice(0, wantSecondary)) expect(b, "top story bottom").toBeLessThanOrEqual(900);
    expect(bottoms.latest.length).toBeGreaterThanOrEqual(wantLatest);
    for (const b of bottoms.latest.slice(0, wantLatest)) expect(b, "latest headline bottom").toBeLessThanOrEqual(900);
    await ctx.close();
  });
});

// ---- lib/v4/stories.ts: the two pure helpers still in use ------------------------------
// The R-LEAD cases that stood here (selectLeadStories) are replaced by the L-5 cases in
// e2e/unit/front.spec.ts.

test.describe("lib/v4/stories.ts", () => {
  test("clearing lines: agreement without further amendment only", () => {
    expect(isCleared("Senate agreed to the House amendment to S. 4631 by Unanimous Consent.")).toBe(true);
    expect(isCleared("Senate agreed to the House amendment to the Senate amendment to H.R. 1520 by Yea-Nay Vote. 82 - 14. Record Vote Number: 305.")).toBe(true);
    expect(isCleared("On motion that the House suspend the rules and agree to the Senate amendment Agreed to by voice vote.")).toBe(true);
    expect(isCleared("On motion that the House agree with an amendment to the Senate amendment Agreed to without objection.")).toBe(false);
    expect(isCleared("Senate concurred in the House amendment to S. 1 with an amendment (SA 1).")).toBe(false);
    expect(isCleared("On motion that the House disagree to the Senate amendment, and request a conference Agreed to by voice vote.")).toBe(false);
    expect(isCleared("Mr. Bilirakis moved that the House suspend the rules and agree to the Senate amendment.")).toBe(false);
  });

  test("action lines lose only their Congressional Record citations", () => {
    expect(actionLine("Senate agreed to the House amendment to S. 1051 by Unanimous Consent. (CR S6132)")).toBe("Senate agreed to the House amendment to S. 1051 by Unanimous Consent.");
    expect(actionLine("Senate agreed to the House amendment to S. 921 by Unanimous Consent. (consideration: CR S6402)")).toBe("Senate agreed to the House amendment to S. 921 by Unanimous Consent.");
  });
});
