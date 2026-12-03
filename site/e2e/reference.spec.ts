import { test, expect } from "@playwright/test";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

// P10 increment (e): the reference pages. /methods keeps every anchor the baseline
// recorded (other pages and the homepage link to them) and gains a section index (AES-24);
// its grade-band panel and motion table never scroll sideways on a phone (AES-25); the
// three article pages share one template (AES-31).

const BASELINE = JSON.parse(
  fs.readFileSync(
    fileURLToPath(new URL("../../docs/design/p10/contract-baseline.json", import.meta.url)),
    "utf-8",
  ),
);
const METHODS_ANCHORS: string[] = BASELINE.page_types["/methods"].anchors;
// "main" is the shell's skip-link target; an id ending in -h is a heading that labels a
// section already reachable by its section id (grade-h-*, floor-votes-h, motions-h, ...).
const SECTION_ANCHORS = METHODS_ANCHORS.filter((id) => id !== "main" && !/(^grade-h-|-h$)/.test(id));

test.describe("/methods: every anchor resolves and the index links to each", () => {
  test("every anchor in the baseline is still on the page, once", async ({ page }) => {
    await page.goto("/methods");
    for (const id of METHODS_ANCHORS) {
      await expect(page.locator(`[id="${id}"]`), `#${id} on /methods`).toHaveCount(1);
    }
  });

  test("the sticky index (1440 px) links to each section anchor, and each link lands", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/methods");
    const index = page.locator("nav.mx-index-wide");
    await expect(index).toBeVisible();
    for (const id of SECTION_ANCHORS) {
      await expect(index.locator(`a[href="#${id}"]`), `index link to #${id}`).toHaveCount(1);
    }
    // A link scrolls its section into view.
    await index.locator('a[href="#motions"]').click();
    await expect(page).toHaveURL(/#motions$/);
    await expect(page.locator("#motions")).toBeInViewport();
  });

  test("the phone index is closed until opened, then lists each section anchor", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/methods");
    await expect(page.locator("nav.mx-index-wide")).toBeHidden();
    const summary = page.locator(".mx-index-phone summary");
    await expect(summary).toHaveText("On this page");
    await expect(page.locator(".mx-index-phone details")).not.toHaveAttribute("open", "");
    await summary.click();
    for (const id of SECTION_ANCHORS) {
      await expect(page.locator(`.mx-index-phone a[href="#${id}"]`), `phone index link to #${id}`).toHaveCount(1);
    }
  });

  test("the index is built from headings that exist: every link's target is on the page", async ({ page }) => {
    await page.goto("/methods");
    const hrefs = await page.locator("nav.mx-index-wide a").evaluateAll((as) =>
      as.map((a) => (a as HTMLAnchorElement).getAttribute("href")!));
    expect(hrefs.length).toBeGreaterThan(SECTION_ANCHORS.length - 1);
    for (const h of hrefs) {
      await expect(page.locator(`[id="${h.slice(1)}"]`), `target of ${h}`).toHaveCount(1);
    }
  });

  test("with JavaScript off the phone index still opens (a native disclosure)", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 800 } });
    const page = await ctx.newPage();
    await page.goto("/methods");
    await page.locator(".mx-index-phone summary").click();
    await expect(page.locator('.mx-index-phone a[href="#grades"]')).toBeVisible();
    await ctx.close();
  });
});

test.describe("AES-25: the grade-band panel and the motion table at phone widths", () => {
  for (const w of [320, 390]) {
    test(`no band row or table scrolls sideways at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto("/methods");
      const bad = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>(".mx-bands, .mx-band, .mx-aside-list, .mx-table-wrap, .mx-table")]
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => `${el.className} ${el.scrollWidth}>${el.clientWidth}`));
      expect(bad, `elements that scroll sideways at ${w}px`).toEqual([]);
    });
  }

  test("a band stacks at 390 px: label and count first, range under, bar beneath", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/methods");
    const band = page.locator("#grade-attendance .mx-band").first();
    const [name, count, range, bar] = await Promise.all(
      [".mx-band-name", ".mx-band-count", ".mx-band-range", ".mx-band-bar"].map((s) => band.locator(s).boundingBox()),
    );
    expect(count!.y, "count shares the first line with the label").toBeLessThan(name!.y + name!.height);
    expect(range!.y, "range under the label").toBeGreaterThanOrEqual(name!.y + name!.height - 1);
    expect(bar!.y, "bar beneath the range").toBeGreaterThanOrEqual(range!.y + range!.height - 1);
  });

  test("each band carries the ratified label verbatim, one row per band", async ({ page }) => {
    await page.goto("/methods");
    const g = JSON.parse(
      fs.readFileSync(fileURLToPath(new URL("../../data/grades/attendance.json", import.meta.url)), "utf-8"),
    );
    await expect(page.locator("#grade-attendance [data-grade-label]")).toHaveText(
      g.bands.map((b: { label: string }) => b.label),
    );
    await expect(page.locator("#grade-attendance .mx-band")).toHaveCount(g.bands.length);
  });
});

test.describe("AES-31: the article template on /pairing, /corrections, /privacy and the 404", () => {
  const ARTICLES: [string, string][] = [
    ["/pairing", "How statements and votes are paired"],
    ["/corrections", "Corrections"],
    ["/privacy", "Privacy"],
    ["/p10-no-such-page", "Page not found"],
  ];
  for (const [url, title] of ARTICLES) {
    test(`${url}: one H1, the shared template, prose at the reading measure`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url);
      await expect(page.locator("main h1")).toHaveCount(1);
      await expect(page.locator("main h1")).toHaveText(title);
      await expect(page.locator("main article.ui-article")).toHaveCount(1);
      // 65-75 characters a line: the prose column is capped near 68ch, never full width.
      const w = await page.locator("main .ui-prose").first().evaluate((el) => el.getBoundingClientRect().width);
      expect(w, "prose column width").toBeLessThanOrEqual(760);
    });
  }

  for (const url of ["/pairing", "/privacy"]) {
    test(`${url}: a divider sets off the closing note`, async ({ page }) => {
      await page.goto(url);
      await expect(page.locator("article.ui-article > hr.ui-article-rule + .ui-article-foot a")).toHaveCount(1);
    });
  }

  test("/privacy keeps its link to the threat model", async ({ page }) => {
    await page.goto("/privacy");
    await expect(page.locator('main a[href="/threat-model"]')).toHaveCount(1);
  });

  test("the 404 keeps its three links", async ({ page }) => {
    await page.goto("/p10-no-such-page");
    for (const [href, text] of [["/", "home page"], ["/federal", "federal members"], ["/methods", "methodology"]]) {
      await expect(page.locator(`main a[href="${href}"]`).filter({ hasText: text })).toHaveCount(1);
    }
  });
});
