import { test, expect, type Page } from "@playwright/test";
import { gradeBoundaryPair, PAGES } from "./fixtures";
import { STATE_NAME } from "../src/lib/states";

// P10 increment (c): regression tests for the four review defects on the member pages
// (IMPLEMENTATIONv3.md §5 Phase 10, D1, D2, D3, D6). Each was reproduced on the build
// before the fix; the steps are in docs/design/p10/03-members/README.md.

// The island hydrates on `client:idle`; under a full parallel run the first idle period
// can come after the default 5 s, so the wait is longer. It still fails if it never comes.
async function ready(page: Page) {
  await expect(page.locator("#member-list[data-mb-ready]")).toBeAttached({ timeout: 15_000 });
}
const visibleRows = (page: Page) => page.locator("#member-list [data-member]:visible");

// The ids of the rows whose printed seat is in `code`, read from the seat cell (not from
// the search text the fix changes), so the expectation is independent of the fix.
async function idsInState(page: Page, code: string): Promise<string[]> {
  return page.locator("#member-list [data-member]").evaluateAll((rows, c) =>
    rows.filter((r) => {
      const seat = r.querySelector(".c-seat")?.textContent ?? "";
      return new RegExp(`· ${c}(-| |$)`).test(seat.trim());
    }).map((r) => (r as HTMLElement).dataset.id ?? ""), code);
}

test.describe("D1: a full state name finds that state's members", () => {
  for (const code of ["OH", "MS"]) {
    test(`${STATE_NAME[code]} and ${code} both find the ${code} members`, async ({ page }) => {
      await page.goto("/federal");
      await ready(page);
      const want = await idsInState(page, code);
      expect(want.length).toBeGreaterThan(0);

      await page.locator("#mb-q").fill(STATE_NAME[code]);
      await expect(visibleRows(page)).toHaveCount(want.length);
      const got = await visibleRows(page).evaluateAll((rows) => rows.map((r) => (r as HTMLElement).dataset.id));
      expect(new Set(got)).toEqual(new Set(want));

      // The abbreviation keeps working: every member of the state is still found.
      await page.locator("#mb-q").fill(code);
      for (const id of want) await expect(page.locator(`#member-list [data-id="${id}"]`)).toBeVisible();
    });
  }
});

test.describe("D2: search, filters, sort and place survive Compare and Back", () => {
  async function setUp(page: Page) {
    await page.goto("/federal");
    await ready(page);
    await page.locator("#mb-q").fill("smith");
    await page.locator('[data-chip="chamber"][data-value="house"]').click();
    await page.locator('#member-list .hdr-btn[data-sort="grade"]').click();
    await expect(page).toHaveURL(/chamber=house/);
    await expect(page).toHaveURL(/q=smith/);
    await expect(page).toHaveURL(/sort=grade/);
  }
  async function expectState(page: Page) {
    await expect(page.locator("#mb-q")).toHaveValue("smith");
    await expect(page.locator('[data-chip="chamber"][data-value="house"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('#member-list .hdr-btn[data-sort="grade"]')).toHaveAttribute("data-active", "");
    await expect(page).toHaveURL(/chamber=house/);
    await expect(page).toHaveURL(/q=smith/);
    await expect(page).toHaveURL(/sort=grade/);
  }

  test("adding and removing a member keeps the search, filters, sort and scroll", async ({ page }) => {
    await setUp(page);
    const shown = await visibleRows(page).count();
    expect(shown).toBeGreaterThan(1);
    const row = visibleRows(page).nth(1);
    // V4: in the card view the compare button sits at the card's foot; centre the card so
    // the click needs no scroll of its own (the bottom navigation covers the screen's
    // last 56 px), and the assertion measures only what the click does to the page.
    await row.evaluate((el) => el.scrollIntoView({ block: "center" }));
    const y = await page.evaluate(() => window.scrollY);

    await row.locator('button[data-act="cmp"]').click();
    await expect(row.locator('button[data-act="cmp"]')).toHaveAttribute("aria-pressed", "true");
    await expectState(page);
    await expect(visibleRows(page)).toHaveCount(shown);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThanOrEqual(2);

    await row.locator('button[data-act="cmp"]').click();
    await expect(row.locator('button[data-act="cmp"]')).toHaveAttribute("aria-pressed", "false");
    await expectState(page);
    await expect(visibleRows(page)).toHaveCount(shown);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThanOrEqual(2);
  });

  test("Back from a member page restores the search, filters, sort, picks and place", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 600 });
    await page.goto("/federal");
    await ready(page);
    await page.locator('[data-chip="party"][data-value="R"]').click();
    await page.locator('#member-list .hdr-btn[data-sort="grade"]').click();
    await page.locator("#mb-q").fill("a");
    const rows = visibleRows(page);
    expect(await rows.count()).toBeGreaterThan(40);
    await rows.nth(0).locator('button[data-act="cmp"]').click();

    // Scroll well down the list, then open the first row fully in view.
    const target = rows.nth(30);
    await target.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.mouse.wheel(0, 60);
    await page.waitForTimeout(400); // the place is saved once scrolling stops
    const before = await target.evaluate((el) => ({ id: (el as HTMLElement).dataset.id, top: el.getBoundingClientRect().top }));
    await target.locator(".c-name a").click();
    await expect(page).toHaveURL(/\/m\/[^/]+\/1$/);

    await page.goBack();
    await ready(page);
    await expect(page.locator("#mb-q")).toHaveValue("a");
    await expect(page.locator('[data-chip="party"][data-value="R"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('#member-list .hdr-btn[data-sort="grade"]')).toHaveAttribute("data-active", "");
    await expect(page.locator('#member-list button[data-act="cmp"][aria-pressed="true"]')).toHaveCount(1);
    await expect.poll(async () =>
      page.locator(`#member-list [data-id="${before.id}"]`).evaluate((el) => el.getBoundingClientRect().top),
    ).toBeGreaterThan(before.top - 40);
    await expect.poll(async () =>
      page.locator(`#member-list [data-id="${before.id}"]`).evaluate((el) => el.getBoundingClientRect().top),
    ).toBeLessThan(before.top + 40);
  });
});

test.describe("D3: a letter beside a rate can be read against its bar", () => {
  const pair = gradeBoundaryPair();
  const gradeOf = (v: number, bars: { grade: string; min: number }[]) =>
    [...bars].sort((a, b) => b.min - a.min).find((b) => v >= b.min)?.grade;

  test("compare shows the two rates apart, with each letter's range from the data", async ({ page }) => {
    test.skip(pair === null, "no same-percent, different-grade pair in this dataset");
    const { hi, lo, bars } = pair!;
    await page.goto(`/compare?m=${hi}&m=${lo}`);
    const cards = page.locator(".cmp-card");
    await expect(cards).toHaveCount(2);
    const rates: string[] = [];
    for (let i = 0; i < 2; i++) {
      const card = cards.nth(i);
      const letter = (await card.locator(".cmp-letter").textContent())!.trim();
      const rate = (await card.locator(".cmp-rate").textContent())!.trim();
      rates.push(rate);
      // The printed rate falls in the same grade as the letter beside it.
      expect(gradeOf(Number(rate.replace("%", "")), bars)).toBe(letter);
      // The letter's own range, printed from the ratified bars, with the method link.
      const own = bars.find((b) => b.grade === letter)!;
      await expect(card.getByText(new RegExp(`Grade ${letter} covers .*${own.min}%`))).toBeVisible();
      await expect(card.locator('a[href="/methods#grade-attendance"]')).toBeVisible();
    }
    expect(rates[0]).not.toBe(rates[1]);
  });

  test("the member header and the directory print the rate on the letter's side of the bar", async ({ page }) => {
    test.skip(pair === null, "no same-percent, different-grade pair in this dataset");
    const { lo, bars } = pair!;
    await page.goto(`/m/${lo}/1`);
    const letter = (await page.locator(".mp-letter").textContent())!.trim();
    const rate = (await page.locator(".mp-rate").textContent())!.trim();
    expect(gradeOf(Number(rate.replace("%", "")), bars)).toBe(letter);
    await expect(page.locator(".mp-bar")).toContainText(`Grade ${letter} covers`);
    await expect(page.locator('.mp-bar a[href="/methods#grade-attendance"]')).toBeVisible();

    await page.goto("/federal");
    const row = page.locator(`#member-list [data-id="${lo}"]`);
    const rowLetter = (await row.locator(".gr-l").textContent())!.trim();
    const rowRate = (await row.locator('[data-col="att"]').evaluate((el) => el.firstChild?.textContent ?? ""))!.trim();
    expect(gradeOf(Number(rowRate.replace("%", "")), bars)).toBe(rowLetter);
    await expect(page.locator(".pd-bars")).toContainText(`${bars.find((b) => b.grade === rowLetter)!.min}%`);
  });
});

test.describe("D6: on a phone every directory row shows the grade", () => {
  for (const w of [320, 390]) {
    test(`grade and attendance are on screen in every row at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto("/federal");
      await ready(page);
      const rows = page.locator("#member-list [data-member]");
      for (let i = 0; i < 12; i++) {
        const row = rows.nth(i);
        await row.scrollIntoViewIfNeeded();
        for (const sel of [".c-name a", ".c-grade", '[data-col="att"]']) {
          const box = await row.locator(sel).boundingBox();
          expect(box, `${sel} in row ${i}`).not.toBeNull();
          expect(box!.x, `${sel} starts on screen in row ${i}`).toBeGreaterThanOrEqual(0);
          expect(box!.x + box!.width, `${sel} ends on screen in row ${i}`).toBeLessThanOrEqual(w);
        }
      }
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
    });
  }

  test("the other measures open on demand for the whole list", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/federal");
    await ready(page);
    const first = page.locator("#member-list [data-member]").first();
    await expect(first.locator('[data-col="cross"]')).toBeHidden();
    await page.getByRole("button", { name: "Show every measure" }).click();
    await expect(first.locator('[data-col="cross"]')).toBeVisible();
    await page.getByRole("button", { name: "Show fewer measures" }).click();
    await expect(first.locator('[data-col="cross"]')).toBeHidden();
  });

  test("with JavaScript off a phone shows every measure", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 800 } });
    const page = await ctx.newPage();
    await page.goto("/federal");
    await expect(page.locator("#member-list [data-member]").first().locator('[data-col="cross"]')).toBeVisible();
    await ctx.close();
  });
});

test.describe("member page: section links and the timeline row pattern", () => {
  const member = PAGES.find((p) => p.startsWith("/m/"))!;
  test("the section links point at the existing ids", async ({ page }) => {
    await page.goto(member);
    const nav = page.getByRole("navigation", { name: "On this page" });
    for (const id of ["grades", "work", "activity"]) {
      await expect(nav.locator(`a[href="#${id}"]`)).toBeVisible();
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
  });

  test("a vote row reads status and date, title, official text, then the record links", async ({ page }) => {
    await page.goto(member);
    const row = page.locator('[data-activity-list] li[data-kind="vote"]').first();
    const order = await row.evaluate((li) => Array.from(li.children).map((c) => c.className.split(" ")[0]));
    const at = (cls: string) => order.indexOf(cls);
    expect(at("tl-top")).toBe(0);
    expect(at("tl-text")).toBeGreaterThan(at("tl-top"));
    expect(at("tl-links")).toBe(order.length - 1);
    await expect(row.locator(".tl-links a", { hasText: "Official record" })).toBeVisible();
  });

  // AES-16, owner's choice 2026-12-02: the vote graph is four fixed-width bars. Same
  // rule and counts as before: the four counts add up to the votes the note says are
  // placed, each printed share is count / placed, and each bar is drawn to that share.
  test("the vote graph is four bars whose counts add up to the placed votes", async ({ page }) => {
    await page.goto(member);
    const sec = page.locator('section[aria-labelledby="sides-h"]');
    const rows = sec.locator("[data-party-sides] > li");
    await expect(rows).toHaveCount(4);
    expect(await rows.evaluateAll((li) => li.map((x) => (x as HTMLElement).dataset.side)))
      .toEqual(["d_only", "both", "r_only", "neither"]);
    const note = (await sec.locator(".psb-note").textContent())!.replace(/\s+/g, " ");
    const placed = Number(/([\d,]+) of this member's recorded votes are placed by the rule/.exec(note)![1].replace(/,/g, ""));
    let sum = 0;
    for (let i = 0; i < 4; i++) {
      const row = rows.nth(i);
      const count = Number(await row.getAttribute("data-count"));
      sum += count;
      const shown = (await row.locator(".psb-n").textContent())!.trim();
      const pct = Math.round((count / placed) * 1000) / 10;
      expect(shown).toBe(`${count.toLocaleString("en-US")} · ${pct}%`);
      const width = await row.locator(".psb-track > span").evaluate((el) => (el as HTMLElement).style.width);
      expect(width).toBe(`${pct}%`);
    }
    expect(sum).toBe(placed);
    await expect(sec.locator('a[href="/methods#party-majority"]')).toBeVisible();
    await expect(sec.getByText(/One dot is/)).toHaveCount(0);
    await expect(page.getByText(/Review build/)).toHaveCount(0);
  });

  test("flag off, no planned-category copy and no reserved outline is on the page", async ({ page }) => {
    await page.goto(member);
    await expect(page.getByText("Not yet graded")).toHaveCount(0);
    await expect(page.getByText(/Five categories are planned/)).toHaveCount(0);
    await expect(page.getByText(/Attendance is the only graded category so far/)).toHaveCount(0);
    await expect(page.locator("[data-future-slot]")).toHaveCount(0);
  });
});

// V4 WP-7 (IMPLEMENTATIONv4.md §7.3, prompt §8): card and table views over the same rows,
// the state, current/former and Congress filters as added URL parameters, sorting by the
// last recorded vote, At-Large seats, portraits with their credit, and a shareable link.
test.describe("V4 WP-7: the politician directory", () => {
  const rowsWhere = (page: Page, attr: string) =>
    page.locator("#member-list [data-member]").evaluateAll(
      (rows, a) => rows.map((r) => (r as HTMLElement).getAttribute(a) ?? ""), attr);

  test("cards by default; ?view=table and the toggle switch the same rows", async ({ page }) => {
    await page.goto("/federal");
    await ready(page);
    expect(await page.evaluate(() => document.documentElement.getAttribute("data-pd-view"))).toBeNull();
    await expect(page.locator('[data-view="cards"]')).toHaveAttribute("aria-pressed", "true");
    const n = await page.locator("#member-list [data-member]").count();

    await page.locator('[data-view="table"]').click();
    await expect(page).toHaveURL(/view=table/);
    expect(await page.evaluate(() => document.documentElement.getAttribute("data-pd-view"))).toBe("table");
    await expect(page.locator("#member-list [data-member]")).toHaveCount(n);
    await expect(page.locator("#member-list [data-member]").first().locator(".c-photo")).toBeHidden();

    // The view is set before paint on a fresh load of the shared address, and hydration
    // never drops it, not even for one frame (no flash of the card layout).
    await page.addInitScript(() => {
      (window as unknown as { pdDrops: number }).pdDrops = 0;
      new MutationObserver((ms) => {
        for (const m of ms) {
          if (m.attributeName === "data-pd-view" && m.oldValue === "table" &&
              document.documentElement.getAttribute("data-pd-view") !== "table") {
            (window as unknown as { pdDrops: number }).pdDrops++;
          }
        }
      }).observe(document.documentElement, { attributes: true, attributeOldValue: true });
    });
    await page.goto("/federal?view=table&chamber=senate");
    expect(await page.evaluate(() => document.documentElement.getAttribute("data-pd-view"))).toBe("table");
    await ready(page);
    expect(await page.evaluate(() => (window as unknown as { pdDrops: number }).pdDrops)).toBe(0);
    await expect(page.locator('[data-view="table"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-chip="chamber"][data-value="senate"]')).toHaveAttribute("aria-pressed", "true");
  });

  test("?state= shows exactly that state's rows, and the picker writes it", async ({ page }) => {
    await page.goto("/federal");
    await ready(page);
    const want = await idsInState(page, "OH");
    await page.goto("/federal?state=OH");
    await ready(page);
    await expect(page.locator("#mb-state")).toHaveValue("OH");
    await expect(visibleRows(page)).toHaveCount(want.length);
    for (const s of await visibleRows(page).evaluateAll((r) => r.map((x) => (x as HTMLElement).dataset.state))) expect(s).toBe("OH");

    await page.locator("#mb-state").selectOption("MS");
    await expect(page).toHaveURL(/state=MS/);
    await expect(page).not.toHaveURL(/state=OH/);
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(visibleRows(page)).toHaveCount(await page.locator("#member-list [data-member]").count());
    await expect(page).toHaveURL(/\/federal$/);
  });

  test("?status= and ?congress= filter by the record's terms", async ({ page }) => {
    await page.goto("/federal");
    await ready(page);
    const status = await rowsWhere(page, "data-status");
    const congress = await rowsWhere(page, "data-congress");
    const former = status.filter((s) => s === "former").length;
    expect(former).toBeGreaterThan(0);
    expect(status.filter((s) => s === "current").length + former).toBe(status.length);
    // Every row served in at least one covered Congress.
    expect(congress.every((x) => x.length > 0)).toBe(true);

    await page.goto("/federal?status=former");
    await ready(page);
    await expect(page.locator('[data-chip="status"][data-value="former"]')).toHaveAttribute("aria-pressed", "true");
    await expect(visibleRows(page)).toHaveCount(former);
    await expect(visibleRows(page).first().locator(".pd-former")).toContainText("Former member");

    for (const c of ["118", "119"]) {
      await page.goto(`/federal?congress=${c}`);
      await ready(page);
      await expect(visibleRows(page)).toHaveCount(congress.filter((x) => x.split(" ").includes(c)).length);
    }
  });

  test("the existing parameters still read together, unchanged", async ({ page }) => {
    await page.goto("/federal?chamber=house&party=R&grade=B&q=a&sort=att");
    await ready(page);
    await expect(page.locator('[data-chip="chamber"][data-value="house"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-chip="party"][data-value="R"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-chip="grade"][data-value="B"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#mb-q")).toHaveValue("a");
    await expect(page.locator('#member-list .hdr-btn[data-sort="att"]')).toHaveAttribute("data-active", "");
    const rows = await visibleRows(page).evaluateAll((r) => r.map((x) => ({ ...(x as HTMLElement).dataset })));
    expect(rows.length).toBeGreaterThan(0);
    for (const d of rows) { expect(d.chamber).toBe("house"); expect(d.party).toBe("R"); expect(d.grade).toBe("B"); }
  });

  test("sorting by last recorded vote puts the newest first", async ({ page }) => {
    await page.goto("/federal");
    await ready(page);
    await page.locator('#member-list .hdr-btn[data-sort="last"]').click();
    await expect(page).toHaveURL(/sort=last/);
    const keys = await visibleRows(page).evaluateAll((r) => r.slice(0, 20).map((x) => Number((x as HTMLElement).dataset.last)));
    for (let i = 1; i < keys.length; i++) expect(keys[i - 1]).toBeGreaterThanOrEqual(keys[i]);
  });

  test("no seat reads District 0; at-large seats read At-Large", async ({ page }) => {
    await page.goto("/federal");
    const seats = await page.locator("#member-list [data-member] .c-seat").allTextContents();
    expect(seats.some((s) => /At-Large$/.test(s.trim()))).toBe(true);
    for (const s of seats) expect(s).not.toMatch(/-0$|District 0/);
    await expect(page.getByText(/District 0/)).toHaveCount(0);
  });

  test("portraits are official files, lazy, sized, and credited once", async ({ page }) => {
    await page.goto("/federal");
    const imgs = page.locator("#member-list img");
    expect(await imgs.count()).toBeGreaterThan(500);
    const attrs = await imgs.evaluateAll((els) => els.map((e) => ({
      src: e.getAttribute("src"), loading: e.getAttribute("loading"),
      w: e.getAttribute("width"), h: e.getAttribute("height"), alt: e.getAttribute("alt"),
    })));
    for (const a of attrs) {
      expect(a.src).toMatch(/^\/photos\/[A-Z]\d{6}\.jpg$/);
      expect(a.loading).toBe("lazy");
      expect(a.w).toBe("225");
      expect(a.h).toBe("275");
      expect(a.alt).toBe("");
    }
    const credit = page.locator(".pd-credit");
    await expect(credit).toContainText("U.S. Government Publishing Office");
    await expect(credit).toContainText("Public domain");
    await expect(credit.locator('a[href="https://github.com/unitedstates/images"]')).toBeVisible();
  });

  test("the copy-link control copies this view's address", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/federal?state=OH&chamber=house");
    await ready(page);
    await page.getByRole("button", { name: "Copy link to this view" }).click();
    await expect(page.locator(".pd-copied")).toHaveText("Link copied.");
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(new URL(copied).search).toContain("state=OH");
    expect(new URL(copied).search).toContain("chamber=house");
  });

  test("the directory opens with search and filters, no intro paragraph", async ({ page }) => {
    await page.goto("/federal");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Politicians");
    await expect(page.getByText(/Filter by chamber, party or attendance grade/)).toHaveCount(0);
    const h1 = await page.getByRole("heading", { level: 1 }).boundingBox();
    const q = await page.locator("#mb-q").boundingBox();
    expect(q!.y - (h1!.y + h1!.height)).toBeLessThan(160);
  });
});
