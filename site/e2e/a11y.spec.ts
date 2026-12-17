import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { PAGES } from "./fixtures";

// axe-core a11y scan on representative pages (INC-8 acceptance).
// V4 (IMPLEMENTATIONv4.md §8.5, S-24): WCAG 2.0, 2.1 and 2.2 A/AA, and every page in
// light AND dark (the reader's system setting picks the theme; tokens.css).
//
// Generous timeout: axe.analyze() walks the whole DOM computing colour-contrast, and on
// the /federal explorer (~11k nodes) `content-visibility: auto` makes that SLOWER, not
// faster — reading each off-screen row's computed style forces the per-row layout that
// content-visibility otherwise defers, so the scan takes ~25s locally and timed out at the
// 30s default on the slower CI runner (run 31897336351). This is scan runtime, not a
// violation; 150s gives the CI runner headroom without masking a real hang (axe still
// completes and any violation still fails the test).
const TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

for (const theme of ["light", "dark"] as const) {
  for (const url of PAGES) {
    test(`a11y (${theme}): ${url}`, async ({ page }) => {
      test.setTimeout(150_000);
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(url);
      const results = await new AxeBuilder({ page })
        .withTags(TAGS)
        .analyze();
      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    });
  }
}
