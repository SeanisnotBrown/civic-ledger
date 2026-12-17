import { test, expect, type Page } from "@playwright/test";

// P10 increment (b): the homepage (IMPLEMENTATIONv3.md §4.1; owner rulings 3 and 4,
// 2026-11-30; P10-Q1, 2026-12-01). Run against the flag-off build, which is what the
// public gets.

const HOME = "/";

// The demo's caption: the words that tell the reader it is an illustration (rule 0).
const DEMO_LABEL = "No real member, statement, vote or grade is shown.";

async function partOrder(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const want = ["#home-h", "#state-pick", "#week-h", "#stats-h"];
    const els = want.map((s) => document.querySelector(s));
    if (els.some((e) => !e)) return want.filter((_, i) => !els[i]).map((s) => `missing ${s}`);
    return [...want].sort((a, b) => {
      const ea = document.querySelector(a)!;
      const eb = document.querySelector(b)!;
      return ea.compareDocumentPosition(eb) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
  });
}

test.describe("homepage order (ruling 3: intro, lookup, In Congress, statistics)", () => {
  test("the four parts are in that order in the DOM", async ({ page }) => {
    await page.goto(HOME);
    expect(await partOrder(page)).toEqual(["#home-h", "#state-pick", "#week-h", "#stats-h"]);
    const parts = await page.locator("[data-home-part]").evaluateAll((els) =>
      els.map((e) => e.getAttribute("data-home-part")));
    expect(parts).toEqual(["intro", "lookup", "congress", "stats"]);
  });

  test("no statistic sits above the lookup", async ({ page }) => {
    await page.goto(HOME);
    // The 97% figure is the page's one statistic; it comes after the lookup.
    const before = await page.evaluate(() => {
      const pick = document.querySelector("#state-pick")!;
      const fig = document.querySelector(".home-stat-figure");
      if (!fig) return false;
      return !!(fig.compareDocumentPosition(pick) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(before, "the statistic must not precede the lookup").toBe(false);
  });
});

test.describe("the hero evidence demo, flag-off build", () => {
  test("is present, public, and labeled before any animation runs", async ({ page }) => {
    await page.goto(HOME);
    const demo = page.locator("[data-ev-demo]");
    await expect(demo).toHaveCount(1);
    // Public: no slot tag on it or inside it, and no grade-label hook.
    expect(await demo.getAttribute("data-future-slot")).toBeNull();
    await expect(demo.locator("[data-future-slot]")).toHaveCount(0);
    await expect(demo.locator("[data-grade-label]")).toHaveCount(0);
    // The label and every step's words are visible at load, whatever the motion state.
    await expect(demo.getByText(DEMO_LABEL)).toBeVisible();
    await expect(demo.getByText("Illustration", { exact: true })).toBeVisible();
    await expect(demo.getByText("Consistency", { exact: true })).toBeVisible();
    for (const label of ["What they said in public", "The bill it named", "How they voted on it"]) {
      await expect(demo.getByText(label)).toBeVisible();
    }
  });

  test("plays once to its finished frame and stays there", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(HOME);
    const demo = page.locator("[data-ev-demo]");
    await expect(demo).toHaveAttribute("data-ev", "play");
    // The sequence is about 3 s; after it, every animation has finished, none loops.
    await page.waitForTimeout(3600);
    const running = await demo.evaluate((el) =>
      el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length);
    expect(running).toBe(0);
    const iters = await demo.evaluate((el) =>
      el.getAnimations({ subtree: true }).map((a) => a.effect?.getComputedTiming().iterations));
    for (const n of iters) expect(n).toBe(1);
  });
});

test.describe("the demo with reduced motion", () => {
  test("shows the finished frame with no movement", async ({ page }) => {
    // emulateMedia, not test.use({ reducedMotion }): the latter did not reach
    // matchMedia under this project's device profile (checked 2026-12-01).
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(HOME);
    const demo = page.locator("[data-ev-demo]");
    await expect(demo.getByText(DEMO_LABEL)).toBeVisible();
    expect(await demo.getAttribute("data-ev")).toBeNull();
    const anims = await demo.evaluate((el) => el.getAnimations({ subtree: true }).length);
    expect(anims).toBe(0);
    // Finished frame: the step numbers are filled (ink ground), not their start state.
    const bg = await demo.locator(".ev-n").first().evaluate((el) => getComputedStyle(el).backgroundColor);
    const ink = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.color = "var(--color-ink)";
      document.body.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    });
    expect(bg).toBe(ink);
  });
});

test.describe("the homepage with JavaScript off: the demo", () => {
  test.use({ javaScriptEnabled: false });

  test("shows its finished frame, label included", async ({ page }) => {
    await page.goto(HOME);
    const demo = page.locator("[data-ev-demo]");
    await expect(demo.getByText(DEMO_LABEL)).toBeVisible();
    expect(await demo.getAttribute("data-ev")).toBeNull();
    for (const c of ["Consistency", "Attendance", "Effectiveness", "Bipartisanship", "Responsiveness"]) {
      await expect(demo.getByText(c, { exact: true })).toBeVisible();
    }
  });
});

test.describe("the In Congress band (AES-29 row)", () => {
  test("shows at most five rows, each with status, title or text, and a record link", async ({ page }) => {
    await page.goto(HOME);
    const rows = page.locator(".home-band-list > li");
    const count = await rows.count();
    expect(count).toBeLessThanOrEqual(5);
    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      await expect(row.locator(".cl-outcome")).toHaveCount(1);
      await expect(row.locator(".cl-act-text")).toHaveCount(1);
      await expect(row.locator(".cl-act-links a")).toHaveCount(1);
    }
    await expect(page.getByRole("link", { name: /See everything in this window/ })).toHaveAttribute("href", "/congress");
  });
});
