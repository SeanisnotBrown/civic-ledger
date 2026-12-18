// Homepage sections A and B (IMPLEMENTATIONv4.md §5.2, §7.3 WP-3, §8.5 hero tests).
// Behaviour on the built page: order, the status strip's claims, keyboard, swipe,
// pause, focus and hover pause, the 8 s rotation, reduced motion, JavaScript off,
// the eager image, and the next section in view. Then R-LEAD (lib/v4/stories.ts) as
// a pure function on small hand-made records, for the cases the live record may not
// hold on a given night.
import { test, expect, type Page } from "@playwright/test";
import { selectLeadStories, isCleared, actionLine, type LeadInput, type StoryRollIn, type StoryEventIn } from "../src/lib/v4/stories";

const active = (page: Page) => page.locator("section.hero [data-hero-slide][data-active]");
const activeIndex = async (page: Page) => Number(await active(page).getAttribute("data-hero-slide"));

test.describe("homepage A and B", () => {
  test("A then B, in that order, before every other section", async ({ page }) => {
    await page.goto("/");
    const order = await page.locator("[data-home-section]").evaluateAll((els) => els.map((e) => e.getAttribute("data-home-section")));
    expect(order.slice(0, 2)).toEqual(["A", "B"]);
  });

  test("the strip states dated facts only: never LIVE, never in session", async ({ page }) => {
    await page.goto("/");
    const strip = page.locator('[data-home-section="A"]');
    await expect(strip).toContainText("House");
    await expect(strip).toContainText("Senate");
    await expect(strip).toContainText(/last recorded vote [A-Z][a-z]{2} \d{1,2}/);
    await expect(strip).toContainText(/Record updated [A-Z][a-z]{2} \d{1,2}, \d{4}/);
    const text = (await strip.innerText()) + (await page.locator("section.hero").innerText());
    expect(text).not.toMatch(/\bLIVE\b/);
    expect(text).not.toMatch(/in session/i);
    // The reader's date is written by script on the reader's clock.
    await expect(strip.locator("[data-strip-today]")).toBeVisible();
  });

  test("every slide carries an official source link", async ({ page }) => {
    await page.goto("/");
    const slides = page.locator("section.hero [data-hero-slide]");
    const n = await slides.count();
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(6);
    for (let i = 0; i < n; i++) {
      const href = await slides.nth(i).locator("[data-official-source]").getAttribute("href");
      expect(href).toMatch(/^https:\/\/([a-z0-9-]+\.)*(congress|house|senate)\.gov\//);
    }
  });

  test("phone: the pause control and the numbered rail fit, with 44 px targets", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/");
    test.skip((await page.locator("section.hero [data-hero-slide]").count()) < 2, "one story");
    for (const el of [page.locator("[data-hero-pause]"), ...(await page.locator("[data-hero-goto]").all())]) {
      const box = (await el.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
    }
  });

  test("only the first hero image loads eagerly", async ({ page }) => {
    await page.goto("/");
    const imgs = page.locator("section.hero img");
    const n = await imgs.count();
    if (n === 0) return; // a type-only hero has no image
    expect(await imgs.first().getAttribute("loading")).toBe("eager");
    expect(await imgs.first().getAttribute("fetchpriority")).toBe("high");
    for (let i = 1; i < n; i++) expect(await imgs.nth(i).getAttribute("loading")).toBe("lazy");
  });

  test("next, previous and the numbered rail change the story", async ({ page }) => {
    // Previous and next show from 768 px; on a phone, swipe and the rail do their job.
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const n = await page.locator("section.hero [data-hero-slide]").count();
    test.skip(n < 2, "one story: nothing to rotate");
    expect(await activeIndex(page)).toBe(0);
    await page.locator("[data-hero-next]").click();
    expect(await activeIndex(page)).toBe(1);
    await page.locator("[data-hero-prev]").click();
    expect(await activeIndex(page)).toBe(0);
    await page.locator("[data-hero-prev]").click();
    expect(await activeIndex(page)).toBe(n - 1);
    await page.locator("[data-hero-goto]").nth(1).click();
    expect(await activeIndex(page)).toBe(1);
    await expect(page.locator("[data-hero-goto]").nth(1)).toHaveAttribute("aria-current", "true");
    // Hidden slides are out of the tab order and the accessibility tree.
    await expect(page.locator("section.hero [data-hero-slide]").first()).toHaveAttribute("aria-hidden", "true");
  });

  test("arrow keys move between stories while the hero has focus", async ({ page }) => {
    await page.goto("/");
    test.skip((await page.locator("section.hero [data-hero-slide]").count()) < 2, "one story");
    await page.locator("[data-hero-pause]").focus();
    await page.keyboard.press("ArrowRight");
    expect(await activeIndex(page)).toBe(1);
    await page.keyboard.press("ArrowLeft");
    expect(await activeIndex(page)).toBe(0);
  });

  test("rotates every 8 seconds, and stops when paused", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    test.skip((await page.locator("section.hero [data-hero-slide]").count()) < 2, "one story");
    await expect(page.locator("section.hero")).toHaveAttribute("data-playing", "");
    await page.clock.runFor(7_000);
    expect(await activeIndex(page)).toBe(0);
    await page.clock.runFor(1_500);
    expect(await activeIndex(page)).toBe(1);
    // Pause (the button takes focus, which also pauses; blur it to test the button).
    const pause = page.locator("[data-hero-pause]");
    await pause.click();
    await pause.evaluate((el) => (el as HTMLElement).blur());
    // click() moves a mouse pointer onto the hero, which pauses on hover; move it off.
    await page.mouse.move(1, 1);
    await expect(pause).toHaveAttribute("aria-label", "Resume rotation");
    await expect(page.locator("section.hero")).toHaveAttribute("data-paused", "");
    await page.clock.runFor(20_000);
    expect(await activeIndex(page)).toBe(1);
    await pause.click();
    await pause.evaluate((el) => (el as HTMLElement).blur());
    // click() moves a mouse pointer onto the hero, which pauses on hover; move it off.
    await page.mouse.move(1, 1);
    await expect(pause).toHaveAttribute("aria-label", "Pause rotation");
    await page.clock.runFor(8_500);
    expect(await activeIndex(page)).toBe(2 % (await page.locator("section.hero [data-hero-slide]").count()));
  });

  test("focus inside the hero pauses rotation", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    test.skip((await page.locator("section.hero [data-hero-slide]").count()) < 2, "one story");
    await page.locator("[data-hero-goto]").first().focus();
    await expect(page.locator("section.hero")).not.toHaveAttribute("data-playing", "");
    const at = await activeIndex(page);
    await page.clock.runFor(20_000);
    expect(await activeIndex(page)).toBe(at);
  });

  test("swipe moves between stories", async ({ page }) => {
    await page.goto("/");
    test.skip((await page.locator("section.hero [data-hero-slide]").count()) < 2, "one story");
    const swipe = (dx: number) => page.locator("[data-hero-stage]").evaluate((el, d) => {
      const r = el.getBoundingClientRect();
      const y = r.top + 40;
      const x = r.left + r.width / 2;
      el.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", clientX: x, clientY: y, bubbles: true }));
      el.dispatchEvent(new PointerEvent("pointerup", { pointerType: "touch", clientX: x + d, clientY: y + 4, bubbles: true }));
    }, dx);
    await swipe(-120);
    expect(await activeIndex(page)).toBe(1);
    await swipe(120);
    expect(await activeIndex(page)).toBe(0);
    await swipe(-10); // too short: not a swipe
    expect(await activeIndex(page)).toBe(0);
  });

  test("no automatic rotation under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install();
    await page.goto("/");
    test.skip((await page.locator("section.hero [data-hero-slide]").count()) < 2, "one story");
    await expect(page.locator("section.hero")).toHaveAttribute("data-paused", "");
    await expect(page.locator("[data-hero-pause]")).toHaveAttribute("aria-label", "Resume rotation");
    await page.clock.runFor(30_000);
    expect(await activeIndex(page)).toBe(0);
    // Everything is still reachable without the animation.
    await page.locator("[data-hero-goto]").nth(1).click();
    expect(await activeIndex(page)).toBe(1);
  });

  test("with JavaScript off, every story is shown as a list", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto("/");
    const slides = page.locator("section.hero [data-hero-slide]");
    const n = await slides.count();
    for (let i = 0; i < n; i++) await expect(slides.nth(i)).toBeVisible();
    await expect(page.locator("[data-hero-controls]")).toBeHidden();
    await ctx.close();
  });

  for (const vp of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
    test(`the next section starts in view at ${vp.width}x${vp.height}`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: vp });
      const page = await ctx.newPage();
      await page.goto("/");
      const top = await page.evaluate(() => {
        const hero = document.querySelector("section.hero")!;
        const after = [...document.querySelectorAll("[data-home-section]")].find(
          (el) => hero.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING && el.getBoundingClientRect().height > 0,
        );
        return after ? after.getBoundingClientRect().top : hero.getBoundingClientRect().bottom;
      });
      const bottomNav = vp.width < 768 ? 56 : 0;
      expect(top).toBeLessThan(vp.height - bottomNav - 24);
      await ctx.close();
    });
  }
});

// ---- R-LEAD as a pure function --------------------------------------------------------

const roll = (o: Partial<StoryRollIn> & { id: string }): StoryRollIn => ({
  chamber: "house", date: "2026-12-15T12:00:00-05:00", question: "On Passage", vote_class: "passage",
  bill_id: null, result: "Passed", totals: { yea: 300, nay: 100, present: 0, not_voting: 31 },
  source_url: `https://clerk.house.gov/evs/2026/${o.id}.xml`, ...o,
});
const ev = (o: Partial<StoryEventIn> & { id: string; bill_id: string; text: string }): StoryEventIn => ({
  date: "2026-12-15", type: "Floor", action_code: null, rollcall_id: null,
  source_url: `https://www.congress.gov/bill/119th-congress/x/${o.bill_id}`, has_page: false, ...o,
});
const input = (events: StoryEventIn[], rolls: StoryRollIn[], recordDate = "2026-12-16T22:00:00Z"): LeadInput => ({
  recordDate, events, rolls,
  bill: (id) => ({ id, type: id.replace(/\d.*$/, ""), number: Number(/\d+/.exec(id)?.[0] ?? 0), title_official: `Title of ${id}`, sponsor_id: "M1" }),
  member: (id) => (id === "M1" ? { id, name: "Pat Example", party: "I", state: "VT", district: null, chamber: "senate" } : undefined),
  hasPage: () => false,
});

test.describe("R-LEAD (lib/v4/stories.ts)", () => {
  test("tiers in order; newest first, then bill id, within a tier", () => {
    const r = selectLeadStories(input(
      [
        ev({ id: "e1", bill_id: "hr1-119", type: "BecameLaw", text: "Became Public Law No: 119-1.", date: "2026-12-11" }),
        ev({ id: "e2", bill_id: "s2-119", type: "ResolvingDifferences", text: "Senate agreed to the House amendment to S. 2 by Unanimous Consent.", date: "2026-12-14" }),
        ev({ id: "e3", bill_id: "hr3-119", type: "President", action_code: "28000", text: "Presented to President.", date: "2026-12-14" }),
      ],
      [
        roll({ id: "h-1", bill_id: "hr9-119", result: "Failed", totals: { yea: 242, nay: 177, present: 1, not_voting: 11 }, question: "On Motion to Suspend the Rules and Pass" }),
        roll({ id: "h-2", bill_id: "hr8-119", result: "Passed", date: "2026-12-16T10:00:00-05:00" }),
        roll({ id: "s-1", chamber: "senate", question: "On the Nomination PN12", vote_class: "nomination", result: "Nomination Confirmed", date: "2026-12-16T10:00:00", source_url: "https://www.senate.gov/x.xml" }),
      ],
    ));
    expect(r.stories.map((s) => [s.tier, s.bill_id ?? s.measure_label])).toEqual([
      [1, "hr1-119"], [3, "hr3-119"], [3, "s2-119"], [4, "hr9-119"], [5, "hr8-119"], [6, "PN12"],
    ]);
    expect(r.days).toBe(7);
  });

  test("a failed two-thirds vote with more Yes than No is a failure, from the recorded result", () => {
    const r = selectLeadStories(input([], [
      roll({ id: "h-1", bill_id: "hr9-119", result: "Failed", totals: { yea: 242, nay: 177, present: 1, not_voting: 11 }, question: "On Motion to Suspend the Rules and Pass" }),
      roll({ id: "h-2", bill_id: "hr8-119" }), roll({ id: "h-3", bill_id: "hr7-119" }), roll({ id: "h-4", bill_id: "hr6-119" }),
    ]));
    const s = r.stories.find((x) => x.bill_id === "hr9-119")!;
    expect(s.tier).toBe(4);
    expect(s.outcome?.kind).toBe("failed");
    expect(s.headline).toBe("Title of hr9-119 fails in House vote");
    expect(s.tally_line).toBe("242 Yes · 177 No · 1 Present · 11 Not voting");
    expect(JSON.stringify(s)).not.toMatch(/winning side/i);
  });

  test("one story per measure, at its highest tier", () => {
    const r = selectLeadStories(input(
      [ev({ id: "e1", bill_id: "hr1-119", type: "BecameLaw", text: "Became Public Law No: 119-1.", date: "2026-12-12" }),
       ev({ id: "e2", bill_id: "hr1-119", type: "BecameLaw", text: "Signed by President.", date: "2026-12-12" })],
      [roll({ id: "h-1", bill_id: "hr1-119", date: "2026-12-10T10:00:00-05:00" })],
    ));
    const hr1 = r.stories.filter((s) => s.bill_id === "hr1-119");
    expect(hr1).toHaveLength(1);
    expect(hr1[0].tier).toBe(1);
    expect(hr1[0].sentence).toEqual({ text: "Became Public Law No: 119-1.", from: "action" });
    expect(hr1[0].status).toBe("Signed by President.");
  });

  test("widens to 14 days when 7 hold fewer than 4, and never pads", () => {
    const r = selectLeadStories(input([], [
      roll({ id: "h-1", bill_id: "hr1-119", date: "2026-12-04T10:00:00-05:00" }),
      roll({ id: "h-2", bill_id: "hr2-119", date: "2026-12-14T10:00:00-05:00" }),
    ]));
    expect(r.days).toBe(14);
    expect(r.from).toBe("2026-12-03");
    expect(r.stories).toHaveLength(2);
    const none = selectLeadStories(input([], []));
    expect(none.stories).toHaveLength(0);
  });

  test("at most six stories and two nominations", () => {
    const noms = [1, 2, 3].map((i) => roll({ id: `s-${i}`, chamber: "senate", question: `On the Nomination PN${i}`, vote_class: "nomination", result: "Nomination Confirmed", source_url: "https://www.senate.gov/x.xml" }));
    const bills = [1, 2, 3, 4, 5, 6, 7].map((i) => roll({ id: `h-${i}`, bill_id: `hr${i}-119` }));
    const r = selectLeadStories(input([], [...noms, ...bills]));
    expect(r.stories).toHaveLength(6);
    expect(r.stories.filter((s) => s.tier === 6)).toHaveLength(0);
    const r2 = selectLeadStories(input([], [...noms, roll({ id: "h-1", bill_id: "hr1-119" })]));
    expect(r2.stories.filter((s) => s.tier === 6)).toHaveLength(2);
  });

  test("procedural questions are not candidates; nothing uses party or sponsor", () => {
    const r = selectLeadStories(input([], [
      roll({ id: "h-1", bill_id: "hr1-119", question: "On Motion to Table", vote_class: "procedural", result: "Passed" }),
      roll({ id: "s-1", chamber: "senate", bill_id: "hr2-119", question: "On Cloture on the Motion to Proceed H.R. 2", vote_class: "procedural", result: "Cloture on the Motion to Proceed Rejected", source_url: "https://www.senate.gov/x.xml" }),
    ]));
    expect(r.stories).toHaveLength(0);
  });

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
