import { test, expect } from "@playwright/test";
import { PAGES, compareIds, senateRoll } from "./fixtures";

// No sideways scroll, and the header holds on one row, at every gate width.
// V4 (IMPLEMENTATIONv4.md A-01, §8.6): 320, 375, 430, 768, 1024, 1440 and 1920 px (P10
// ran 320, 390, 768, 1440). The 380 px run in mobile.spec.ts stays.
const WIDTHS = [320, 375, 430, 768, 1024, 1440, 1920];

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

// The header never wraps to a second row (WP-1 done-criteria: one row at 320 px). One
// row is at most 72 px tall (the bar is 52 px on a phone, 64 px from 768 px).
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
    await expect(page.locator("header a.shell-wordmark")).toHaveAttribute("href", "/");
    await expect(page.locator('nav[aria-label="Primary"] a', { hasText: /^Home$/ })).toHaveCount(0);
  });
}

// Active state (V4 S-14): member and compare pages light Politicians; bill, roll-call and
// topic pages light Votes & Bills; /congress lights Congress; "/" lights Today. One
// aria-current per list.
const ACTIVE: [string, string][] = [
  ["/", "Today"],
  ["/federal", "Politicians"],
  [memberHouse, "Politicians"],
  ["/compare", "Politicians"],
  ["/pairing", "Politicians"],
  ["/congress", "Congress"],
  ["/congress/upcoming", "Congress"],
  [PAGES.find((p) => p.startsWith("/b/"))!, "Votes & Bills"],
  [PAGES.find((p) => p.startsWith("/v/"))!, "Votes & Bills"],
  ["/topics", "Votes & Bills"],
  ["/votes", "Votes & Bills"],
  ["/search", "Search"],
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
// Reference pages belong to no section: nothing is lit. V5 (L-6): Accountability left
// the primary navigation until that page has content, so its page lights nothing either
// (it lit "Accountability" until 2026-12-24). The route and its footer link stay.
for (const url of ["/methods", "/corrections", "/privacy", "/accountability"]) {
  test(`nav lights nothing on ${url}`, async ({ page }) => {
    await page.goto(url);
    await expect(page.locator('.shell-wide a[aria-current="page"]')).toHaveCount(0);
  });
}

// The five primary destinations (S-14, less Accountability: V5 L-6) resolve to built pages.
test("every primary destination resolves", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page.locator(".shell-wide > li > a").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(hrefs).toEqual(["/", "/congress", "/federal", "/votes", "/search"]);
  for (const href of hrefs) {
    const res = await page.goto(href!);
    expect(res?.status(), `${href} status`).toBe(200);
  }
});

// Accountability is still a built page, reached from the footer's "Sections" list.
test("the footer links Accountability, and it resolves", async ({ page }) => {
  await page.goto("/");
  const link = page.locator('.shell-footer-nav a[href="/accountability"]');
  await expect(link).toHaveCount(1);
  await expect(link).toHaveText("Accountability");
  // It is gone from the header.
  await expect(page.locator('.shell-wide a[href="/accountability"]')).toHaveCount(0);
  const res = await page.goto("/accountability");
  expect(res?.status(), "/accountability status").toBe(200);
});

// The phone menu is a native disclosure: it opens, and its links exist with JavaScript off.
test("phone menu opens and lists the primary destinations", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await page.locator(".shell-menu > summary").click();
  const primary = page.locator(".shell-drop-primary a");
  await expect(primary).toHaveText(["Today", "Congress", "Politicians", "Votes & Bills", "Search"]);
  // The header's one action (S-10) and the secondary links (S-14) are in the menu too.
  // "How these stories are chosen" moved here from the homepage's lead (V5 L-3).
  await expect(page.locator(".shell-drop-reps a")).toHaveText("Find my representatives");
  await expect(page.locator(".shell-drop-secondary a")).toHaveText(
    ["Methodology", "Data sources", "How these stories are chosen", "Corrections", "Privacy", "Activity feed (Atom)"]);
  await expect(page.locator(".shell-drop-secondary a", { hasText: "How these stories are chosen" })).toHaveAttribute("href", "/methods#lead-stories");
});

// V4 shell (§4.6): the phone bottom navigation shows under 768 px only, the page reserves
// its height so nothing sits under it, and every homepage section that renders fits the
// viewport (V5: the lead package, the bands, the closing line, Coming up and Your
// representatives all carry data-home-section).
for (const w of WIDTHS) {
  test(`bottom navigation and homepage sections at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto("/");
    const bottom = page.locator("nav.shell-bottom");
    if (w < 768) {
      await expect(bottom).toBeVisible();
      await expect(bottom.locator("a")).toHaveText(["Today", "Congress", "Politicians", "Search"]);
      const box = (await bottom.boundingBox())!;
      expect(box.height, "56 px bar").toBeGreaterThanOrEqual(56);
      const pad = await page.evaluate(() => parseFloat(getComputedStyle(document.body).paddingBottom));
      expect(pad, "the page reserves the bar's height").toBeGreaterThanOrEqual(box.height - 1);
    } else {
      await expect(bottom).toBeHidden();
    }
    for (const sec of await page.locator("[data-home-section]").all()) {
      const box = await sec.boundingBox();
      if (!box) continue;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(w + 1);
    }
    for (const sel of [".shell-bar", ".shell-footer-in"]) {
      const box = (await page.locator(sel).first().boundingBox())!;
      expect(box.x + box.width, `${sel} right edge at ${w}px`).toBeLessThanOrEqual(w + 1);
    }
  });
}

// Sticky, compact header (§4.6): 64 px, and 48 px of it in view after 80 px of scroll,
// from 768 px. The compact state is a transform: the header's place in the page does
// not change, so nothing below it moves.
test("the header is sticky and turns compact after 80 px of scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/methods");
  const header = page.locator("[data-shell-header]");
  expect((await header.boundingBox())!.height).toBe(64);
  await page.mouse.wheel(0, 600);
  await expect(header).toHaveAttribute("data-compact", "");
  await expect.poll(async () => {
    const b = (await header.boundingBox())!;
    return Math.round(b.y + b.height);
  }).toBe(48);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(header).not.toHaveAttribute("data-compact", "");
});

test("the phone header is 52 px and does not turn compact", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/methods");
  const header = page.locator("[data-shell-header]");
  expect((await header.boundingBox())!.height).toBe(52);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(300);
  const b = (await header.boundingBox())!;
  expect(Math.round(b.y)).toBe(0);
});
