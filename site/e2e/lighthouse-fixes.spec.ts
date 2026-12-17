import { test, expect } from "@playwright/test";

// The behaviour the two mobile-performance fixes must not change (STATUS fact 2,
// owner-approved 2026-10-14). Both fixes move WHEN work happens, never what the
// reader ends up looking at:
//
//   * The homepage state picker (P10: all 56 delegations shipped, hidden in CSS before
//     first paint, un-hidden by <noscript>). V4 (WP-1, S-10) moved the picker out of
//     the lead into section F, which WP-6 builds. The invariants below are written for
//     any delegation list on `/`: it lives in section F, it is hidden until a state is
//     picked, and with JavaScript off every delegation shows. Until section F ships a
//     list, `/` has none and the count checks are empty.
//   * The shared clamp script in Layout.astro measures in three passes (write all
//     the classes, read all the sizes, write all the results) instead of writing
//     and reading per element, which on `/m/A000055/1` was 283 forced layouts of a
//     5,474-element document.
//
// None of this was covered before: the e2e suite tested axe and 380px layout, so
// nothing would have caught the picker or the clamp silently changing. These are the
// invariants, written so they survive the nightly's data growing — counts come from
// the page itself rather than being hard-coded.

const HOME = "/";
const MEMBER = "/m/A000055/1";

test.describe("the homepage state picker", () => {
  test("is never in the lead: any delegation list sits in section F (S-10)", async ({ page }) => {
    await page.goto(HOME);
    // The P10 lead control is gone from the homepage.
    const lead = await page.evaluate(() => {
      const pick = document.querySelector("#state-pick");
      return pick ? pick.closest("[data-home-section]")?.getAttribute("data-home-section") ?? "outside" : null;
    });
    expect(lead === null || lead === "F", `#state-pick found in ${lead}`).toBe(true);
    const outside = await page.locator("[data-reps-panels] > [data-state]").evaluateAll((els) =>
      els.filter((e) => e.closest("[data-home-section]")?.getAttribute("data-home-section") !== "F").length);
    expect(outside, "delegations outside section F").toBe(0);
  });

  test("hides every delegation until one is picked", async ({ page }) => {
    await page.goto(HOME);
    // Asserted on COMPUTED visibility, not the attribute: a cascade regression (D73)
    // would otherwise pass silently. This is what keeps hundreds of links off the
    // critical path.
    await expect(page.locator("[data-reps-panels] > [data-state]:visible")).toHaveCount(0);
  });
});

test.describe("the homepage with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("shows every delegation it ships, because the <noscript> override un-hides them", async ({
    page,
  }) => {
    await page.goto(HOME);
    const total = await page.locator("[data-reps-panels] > [data-state]").count();
    // Hiding them in CSS would make the list useless without script if the <noscript>
    // override were ever dropped, and that is the regression this test exists to catch.
    await expect(page.locator("[data-reps-panels] > [data-state]:visible")).toHaveCount(total);
  });
});

test.describe("the member timeline", () => {
  test("shows one chunk of the rows the URL carries", async ({ page }) => {
    await page.goto(MEMBER);
    const rows = page.locator("[data-activity-list] li[data-kind]");
    const total = await rows.count();
    const chunk = Number(
      await page.locator("[data-activity-list]").getAttribute("data-chunk"),
    );
    expect(total, "the URL carries more rows than it shows").toBeGreaterThan(chunk);
    await expect(page.locator("[data-activity-list] li[data-kind]:visible")).toHaveCount(chunk);
  });

  test("clamps exactly the titles that overflow two lines, and no others", async ({ page }) => {
    await page.goto(MEMBER);
    // The invariant the three-pass rewrite has to preserve: the clamp class is on an
    // element if and only if its text really does overflow. Batching the reads must
    // not change a single decision, and measuring it here is what proves that.
    const wrong = await page.evaluate(() => {
      const bad: string[] = [];
      for (const el of document.querySelectorAll<HTMLElement>("[data-clamp]")) {
        if (el.offsetParent === null) continue; // hidden rows have no geometry to judge
        const clamped = el.classList.contains("line-clamp-2");
        const expanded =
          el.nextElementSibling?.getAttribute("aria-expanded") === "true";
        if (expanded) continue;
        // A clamped element reports a scrollHeight taller than its box; an unclamped
        // one must not have been clampable in the first place.
        const overflows = el.scrollHeight > el.clientHeight + 1;
        if (clamped !== overflows) bad.push(`${clamped ? "clamped" : "bare"}: ${el.textContent?.slice(0, 40)}`);
      }
      return bad;
    });
    expect(wrong, "clamp decisions must match real overflow").toEqual([]);
  });

  test("an expand control reveals the full title and gives it back", async ({ page }) => {
    await page.goto(MEMBER);
    // Anchor on an INDEX into every [data-clamp], which does not change. A locator
    // like `getByRole("Show the full title").first()` re-resolves after the click —
    // the button it matched is now called "Show less" — so it would silently start
    // pointing at the next, still-clamped row and the assertion would be meaningless.
    const titles = page.locator("[data-activity-list] [data-clamp]");
    const total = await titles.count();
    let index = -1;
    for (let i = 0; i < total; i++) {
      const candidate = titles.nth(i);
      if (!(await candidate.isVisible())) continue;
      if (((await candidate.getAttribute("class")) ?? "").includes("line-clamp-2")) {
        index = i;
        break;
      }
    }
    test.skip(index < 0, "no visible title overflows two lines at this viewport");

    const title = titles.nth(index);
    const button = title.locator("xpath=following-sibling::button[1]");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await button.click();
    await expect(title).not.toHaveClass(/line-clamp-2/);
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(button).toHaveText("Show less");
    // And back: the control gives the clamp back rather than being one-way.
    await button.click();
    await expect(title).toHaveClass(/line-clamp-2/);
    await expect(button).toHaveText("Show the full title");
  });
});

test.describe("the member timeline with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("shows every row the URL carries, and clamps none of them", async ({ page }) => {
    await page.goto(MEMBER);
    const rows = page.locator("[data-activity-list] li[data-kind]");
    const total = await rows.count();
    expect(total).toBeGreaterThan(0);
    // More than asked for, never less: with no script there is no chunking, and
    // nothing is clamped server-side, so every title reads in full.
    await expect(page.locator("[data-activity-list] li[data-kind]:visible")).toHaveCount(total);
    await expect(page.locator("[data-clamp].line-clamp-2")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Show the full title" })).toHaveCount(0);
  });
});
