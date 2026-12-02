import { test, expect } from "@playwright/test";
import { PAGES, compareIds, senateRoll } from "./fixtures";

// P10 (ruling 9): no sideways scroll at 320, 390, 768 and 1440 px, and the header
// holds on one row at every width. The page list starts with increment (a) and grows
// with each increment: a page is added only when it passes at all four widths. Pages
// not yet redesigned that overflow at 320 are recorded in that increment's README
// (docs/design/p10/<increment>/README.md), not added here.
const WIDTHS = [320, 390, 768, 1440];

const memberHouse = PAGES.find((p) => p.startsWith("/m/"))!;
// Every fixture page that passes at all four widths (increment (a), 2026-12-01).
// P10 (c), 2026-12-02: "/compare" joins, bare and with two members (its summaries now
// stack on a phone, AES-30), replacing the increment (a) exclusion of "/compare".
const { a: cmpA, b: cmpB } = compareIds();
const WIDTH_PAGES: string[] = [
  ...PAGES,
  `/compare?m=${cmpA}&m=${cmpB}`,
  // P10 (d), 2026-12-02: the D4 bill and a Senate roll call. /congress, /topics, both
  // topic pages, the fixture bill and the fixture roll call are already in PAGES.
  "/b/hconres93-119",
  `/v/${senateRoll()}`,
  "/p10-no-such-page", // the 404 page
];

for (const url of WIDTH_PAGES) {
  for (const w of WIDTHS) {
    test(`no sideways scroll at ${w}px: ${url}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto(url);
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      // 1 px rounding slack, as in mobile.spec.ts.
      expect(scrollWidth, `horizontal overflow on ${url} at ${w}px`).toBeLessThanOrEqual(clientWidth + 1);
    });
  }
}

// The header is designed once for the finished set (§5 Phase 10 "Navigation"): it never
// wraps to a second row. One row is at most 72 px tall (the bar is 56 px on a phone,
// 64 px from 900 px), and the wordmark and the menu or nav share one top edge.
for (const w of WIDTHS) {
  test(`header holds on one row at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto("/");
    const bar = page.locator(".shell-bar");
    const box = await bar.boundingBox();
    expect(box, "header bar renders").not.toBeNull();
    expect(box!.height, `header bar height at ${w}px`).toBeLessThanOrEqual(72);
    expect(box!.width, `header bar fits the viewport at ${w}px`).toBeLessThanOrEqual(w);
    // The wordmark is the link home; there is no Home tab.
    await expect(page.locator("a.shell-wordmark")).toHaveAttribute("href", "/");
    await expect(page.locator('nav[aria-label="Primary"] a', { hasText: /^Home$/ })).toHaveCount(0);
  });
}

// Active state: bill, roll-call and topic pages light Congress; member and compare pages
// light Members (P10 ruling 6). One aria-current per visible list.
const ACTIVE: [string, string][] = [
  ["/federal", "Members"],
  [memberHouse, "Members"],
  ["/compare", "Members"],
  ["/congress", "Congress"],
  [PAGES.find((p) => p.startsWith("/b/"))!, "Congress"],
  [PAGES.find((p) => p.startsWith("/v/"))!, "Congress"],
  ["/topics", "Congress"],
  ["/methods", "Methodology"],
];
for (const [url, label] of ACTIVE) {
  test(`nav lights ${label} on ${url}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto(url);
    const current = page.locator('.shell-wide a[aria-current="page"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText(label);
  });
}

// The phone menu is a native disclosure: it opens, and its links exist with JavaScript off.
test("phone menu opens and lists the primary destinations", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await page.locator(".shell-menu > summary").click();
  const links = page.locator(".shell-drop a");
  await expect(links).toHaveText(["Members", "Congress", "Methodology"]);
});

// P10 (b): "/" is in WIDTH_PAGES above (page-level no sideways scroll). Its hero, the
// evidence demo and the In Congress band must also hold at every width: each fits the
// viewport and nothing inside the demo or the band is clipped sideways.
for (const w of WIDTHS) {
  test(`hero, demo and band fit the viewport at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto("/");
    for (const sel of [".home-hero", "[data-ev-demo]", ".home-finder", ".home-entry", ".home-band", ".home-band-list", ".home-stat"]) {
      const box = await page.locator(sel).first().boundingBox();
      expect(box, `${sel} renders at ${w}px`).not.toBeNull();
      expect(box!.x, `${sel} left edge at ${w}px`).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width, `${sel} right edge at ${w}px`).toBeLessThanOrEqual(w + 1);
    }
    // Nothing inside the demo or the band is clipped sideways.
    const clipped = await page.evaluate(() => {
      const bad: string[] = [];
      for (const root of document.querySelectorAll("[data-ev-demo], .home-band-list")) {
        for (const el of root.querySelectorAll<HTMLElement>("*")) {
          if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== "visible") {
            bad.push(el.className || el.tagName);
          }
        }
      }
      return bad;
    });
    expect(clipped).toEqual([]);
  });
}
