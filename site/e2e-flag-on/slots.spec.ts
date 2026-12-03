import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

// P10 increment (f), acceptance item 10: on the FLAG-ON build, every gated surface passes
// axe (WCAG 2 A and AA) and never scrolls sideways at the four widths of ruling 9, and the
// slot rules hold: gated pages are inert and say so, the preview's samples are labeled and
// stamp no ratified-label marker, and test:flag-off pointed at this build names every
// gated route.

const SITE = fileURLToPath(new URL("..", import.meta.url));
const FLAGS = fs.readFileSync(`${SITE}/src/lib/flags.ts`, "utf-8");
const GATED = [...FLAGS.matchAll(/path:\s*"([^"]+)"/g)].map((m) => m[1]);
const INERT_PAGES = GATED.filter((p) => p.startsWith("/account/") || p === "/tools");

const PAGES = [
  ...GATED,
  "/", "/congress", "/b/hconres93-119", "/m/A000055/1", "/m/G000582/1",
  "/federal", "/compare?m=E000235&m=T000193", "/methods", "/topics/policy-area/health",
];
const WIDTHS = [320, 390, 768, 1440];

for (const url of PAGES) {
  test.describe(`${url}`, () => {
    for (const w of WIDTHS) {
      test(`axe and no sideways scroll at ${w}px`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: 900 });
        await page.goto(url);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(over, `sideways scroll at ${w}px`).toBeLessThanOrEqual(0);
        const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
        expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
      });
    }
  });
}

test("test:flag-off fails on this build and names every gated route", () => {
  const r = spawnSync(process.execPath, ["scripts/check-flag-off.mjs", "--dist", "dist-flag-on"], { cwd: SITE, encoding: "utf-8" });
  expect(r.status).not.toBe(0);
  for (const p of GATED) expect(r.stderr, `names ${p}`).toContain(`gated route built: ${p}`);
});

test.describe("gated pages whose feature does not exist are inert and say so", () => {
  for (const url of INERT_PAGES) {
    test(url, async ({ page }) => {
      await page.goto(url);
      await expect(page.locator("main .sl-inert")).toContainText("Layout only.");
      await expect(page.locator("main form")).toHaveCount(0);
      const live = await page.locator("main button:not([disabled])").count();
      expect(live, "enabled buttons").toBe(0);
    });
  }
});

test("the fact-check page carries no method text", async ({ page }) => {
  await page.goto("/methods/fact-check");
  await expect(page.locator("main h1")).toHaveText("Fact-check method");
  await expect(page.locator("main .ui-article p")).toHaveCount(2); // the "not written yet" line + the way back
});

test("the preview labels its samples and stamps no ratified-label marker", async ({ page }) => {
  await page.goto("/p10-preview");
  await expect(page.locator(".pv-sample-note")).toContainText("Every value below is a sample.");
  await expect(page.locator("main [data-grade-label]")).toHaveCount(0);
  for (const phase of ["pv-p4", "pv-p5", "pv-p6", "pv-p7", "pv-p8", "pv-p9", "pv-p11"]) {
    await expect(page.locator(`#${phase}`)).toHaveCount(1);
  }
});

test("the header carries the Phase 7, 8 and 11 places", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator('header a[data-future-slot="7"]')).toHaveAttribute("href", "/account/sign-in");
  await expect(page.locator('header .shell-wide [data-future-slot="8"] a')).toHaveAttribute("href", "/tools");
  await expect(page.locator('header .shell-wide [data-future-slot="11"] a')).toHaveAttribute("href", "/states");
});

test("member page: the report card leads with Consistency and its places are filled", async ({ page }) => {
  await page.goto("/m/A000055/1");
  const cards = page.locator("main .sl-card");
  await expect(page.locator(".sl-card-lead")).toHaveAttribute("data-category", "consistency");
  await expect(page.locator('.mp-cats .sl-card[data-category="attendance"] details.sl-math')).toHaveCount(1);
  expect(await cards.count()).toBeGreaterThanOrEqual(5);
  await expect(page.locator(".mp-slot-overall .sl-overall-none")).toHaveCount(1);
  await expect(page.locator(".mp-slot-sliders .sl-none")).toHaveCount(1);
});

test("bill page: summary pending, never an unreviewed summary", async ({ page }) => {
  await page.goto("/b/hconres93-119");
  await expect(page.locator('[data-future-slot="5"] .sl-billsum .sl-tag')).toHaveText("summary pending");
});
