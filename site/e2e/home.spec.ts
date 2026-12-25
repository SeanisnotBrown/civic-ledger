import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatMonthDay } from "../src/lib/display";
import { motionMeaning } from "../src/lib/motions";
import { addDays, NO_RECORDED_VOTE } from "../src/lib/v4/feed";
import { resultDirection, rollOutcome } from "../src/lib/v4/outcome";
import { REQUIREMENT_WORDS, thresholdSentence } from "../src/lib/v4/requirements";
import {
  BAND_ORDER, FRONT_BAND_MAX, FRONT_WINDOW_DAYS, SECTION_LINKS, bandOf, requirementOf, NO_ROLL_SHORT, type Placed,
} from "../src/lib/v5/front";
import {
  PARTY_TAG_LABEL, partyBarLabel, partyBarTitle, partyShare, partyTag, type PartyShare,
} from "../src/lib/v5/party";

// The homepage, V5: a news front page (IMPLEMENTATIONv5.md §2.4 rows E-01 to E-09, §4.1,
// §4.4; direction L-1 to L-5, S-1 to S-5). Run against the flag-off build, which is what
// the public gets.
//
// Rewritten by V5-WP1 on 2026-12-24. The V4 homepage these tests used to pin (status
// strip, hero, scoreboard, the feed with its filters, the calendar) was replaced by
// owner direction (L-3). No assertion was dropped:
//   - what moved to /congress is tested there, unchanged: the scoreboard and its
//     session words (E-03), the feed filters (E-06), the JavaScript-off controls and
//     scoreboard panels (E-08), the calendar (E-09). See congress.spec.ts, "moved from
//     the homepage (V5 L-3)".
//   - what stayed is restated for the page as it is now, test by test, below.
// Every expected number is recomputed from the roll call's own file under data/votes/.

const HOME = "/";
const DATA = fileURLToPath(new URL("../../data/", import.meta.url));
const readRoll = (id: string) =>
  JSON.parse(fs.readFileSync(path.join(DATA, "votes", `${id}.json`), "utf-8")).rollcall;
const readBill = (id: string | null) => {
  const p = id ? path.join(DATA, "bills", `${id}.json`) : null;
  return p && fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf-8")) : undefined;
};

const BANDS: readonly string[] = BAND_ORDER;
const OFFICIAL = /^https:\/\/([a-z0-9-]+\.)*(congress|house|senate)\.gov\//;
const CHAMBER_WORD: Record<string, string> = { house: "House", senate: "Senate" };
/** The label of a law's or a veto's plate: the bill's own action, not a roll call's result. */
const BILL_LABEL: Record<string, string> = { became_law: "Became law", vetoed: "Vetoed" };
/** S-1: at most this many words in a story unit, numbers not counted. */
const UNIT_WORDS_MAX = 30;

async function sections(page: Page): Promise<string[]> {
  return page.locator("[data-home-section]").evaluateAll((els) =>
    els.map((e) => e.getAttribute("data-home-section") ?? ""));
}

/** Every story unit on the page, as printed. */
async function storyUnits(page: Page) {
  return page.locator("article[data-story]").evaluateAll((els) => els.map((e) => {
    const text = (el: Element | null) => (el ? (el.textContent ?? "").replace(/\s+/g, " ").trim() : null);
    const plate = e.querySelector("[data-plate]");
    const head = e.querySelector("[data-story-headline]");
    // S-1 counts what a reader sees of the unit: not the text for assistive technology
    // (it repeats the numbers), not the stage track's labels, not the "your reps" line
    // (the reader's own, filled in later), not AI text (AD-28).
    const walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    const tokens: string[] = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.parentElement?.closest(".sr-only, [data-story-stages], [data-reps-vote], [data-ai-text]")) continue;
      tokens.push(...(n.textContent ?? "").split(/\s+/).filter(Boolean));
    }
    return {
      id: e.getAttribute("data-story-id") ?? "",
      kind: e.getAttribute("data-story-kind") ?? "",
      tier: Number(e.getAttribute("data-story-tier")),
      size: e.getAttribute("data-story-size") ?? "",
      date: e.getAttribute("data-date") ?? "",
      chamber: e.getAttribute("data-chamber"),
      roll: e.getAttribute("data-roll"),
      titled: e.getAttribute("data-titled"),
      noplate: e.classList.contains("su-noplate"),
      section: e.closest("[data-home-section]")?.getAttribute("data-home-section") ?? null,
      slot: e.closest("[data-slot]")?.getAttribute("data-slot") ?? null,
      plates: e.querySelectorAll("[data-plate]").length,
      yea: plate?.getAttribute("data-yea") ?? null,
      nay: plate?.getAttribute("data-nay") ?? null,
      source: plate?.getAttribute("data-outcome-source") ?? null,
      yeaText: text(e.querySelector("[data-plate-yea]")),
      nayText: text(e.querySelector("[data-plate-nay]")),
      label: text(e.querySelector("[data-plate] .ui-outcome-label")),
      caption: text(e.querySelector("[data-plate-caption]")),
      requirement: text(e.querySelector("[data-requirement]")),
      noRoll: text(e.querySelector("[data-no-roll]")),
      stages: e.querySelectorAll("[data-story-stages]").length,
      metaChamber: text(e.querySelector(".su-meta .su-meta-chamber")),
      metaDate: e.querySelector(".su-meta time")?.getAttribute("datetime") ?? null,
      tag: e.querySelector("[data-party-tag]")?.getAttribute("data-party-tag") ?? null,
      tagText: text(e.querySelector("[data-party-tag]")),
      threshold: text(e.querySelector("[data-threshold]")),
      bars: [...e.querySelectorAll("[data-party-bar]")].map((b) => ({
        party: b.getAttribute("data-party-bar"),
        pct: b.getAttribute("data-pct"),
        yea: b.getAttribute("data-yea"),
        nay: b.getAttribute("data-nay"),
        title: b.getAttribute("title"),
        label: `${text(b.querySelector(".su-bar-party"))} ${text(b.querySelector(".su-bar-pct"))}`,
        spoken: text(b.querySelector(".sr-only")),
      })),
      headline: text(head) ?? "",
      headlines: e.querySelectorAll("[data-story-headline]").length,
      recordLinks: [...e.querySelectorAll("a[data-record], a[data-official-source]")].map((a) => ({
        href: a.getAttribute("href") ?? "",
        record: a.hasAttribute("data-record"),
        official: a.hasAttribute("data-official-source"),
        headline: a.hasAttribute("data-story-headline"),
      })),
      repsMounts: [...e.querySelectorAll("[data-reps-vote]")].map((m) => m.getAttribute("data-reps-vote")),
      images: e.querySelectorAll("img").length,
      words: tokens.filter((t) => /\p{L}/u.test(t)),
    };
  }));
}

/** The units, or a skip when the 14 days hold no story (then the dated line stands in). */
async function unitsOrSkip(page: Page) {
  await page.goto(HOME);
  const units = await storyUnits(page);
  if (units.length === 0) await expect(page.locator("#top [data-front-empty]")).toHaveCount(1);
  test.skip(units.length === 0, "no story in the record's last 14 days");
  return units;
}

// Was: "sections present are in A-H order, and C, D and H render" (V4). Now: the news
// order, as the approved sketch has it (direction §3): the lead package, the reps strip
// (F) straight after the top stories, then the bands that have a story, in their fixed
// order, the closing line, and Coming up (E).
test.describe("front page order (direction §3, L-1, L-2)", () => {
  test("lead, the reps strip, the bands present in their fixed order, then rest and E", async ({ page }) => {
    await page.goto(HOME);
    const got = await sections(page);
    const want = [
      "lead",
      "F",
      ...BANDS.filter((b) => got.includes(b)),
      ...(got.includes("rest") ? ["rest"] : []),
      "E",
    ];
    expect(got).toEqual(want);
    await expect(page.locator("#top")).toHaveAttribute("data-home-section", "lead");
    await expect(page.locator("#whats-next")).toHaveAttribute("data-home-section", "E");
    await expect(page.locator("#your-representatives")).toHaveAttribute("data-home-section", "F");
    for (const b of BANDS.filter((x) => got.includes(x))) {
      await expect(page.locator(`section#${b}`)).toHaveAttribute("data-home-section", b);
    }
  });
});

// Was: "no intro headline, lead picker, evidence demo, ranked band or 97% statistic"
// (the P10 parts, removed by OD-1). Kept as written. Added: the V4 parts that left the
// homepage by L-3 are not on it either.
test.describe("what left the homepage (S-09 to S-13; V5 L-3)", () => {
  test("no intro headline, lead picker, evidence demo, ranked band or 97% statistic", async ({ page }) => {
    await page.goto(HOME);
    await expect(page.getByText("Know what the people you vote for actually do.")).toHaveCount(0);
    await expect(page.locator("[data-ev-demo]")).toHaveCount(0);
    await expect(page.locator(".home-band-list, .home-stat-figure, #week-h, #stats-h")).toHaveCount(0);
    const lead = await page.evaluate(() => {
      const pick = document.querySelector("#state-pick");
      return pick ? pick.closest("[data-home-section]")?.getAttribute("data-home-section") ?? "outside" : null;
    });
    expect(lead === null || lead === "F").toBe(true);
    await expect(page.locator("main")).not.toContainText(/97%/);
  });

  test("no hero, status strip, scoreboard, feed with filters, spotlight or calendar", async ({ page }) => {
    await page.goto(HOME);
    await expect(page.locator("section.hero, [data-hero-slide]")).toHaveCount(0);
    const got = await sections(page);
    for (const s of ["A", "B", "C", "D", "G", "H"]) expect(got, `section ${s}`).not.toContain(s);
    await expect(page.locator("#what-just-happened, [data-sb-fig], [data-sb-panel], [data-fd-controls], a.hc-link")).toHaveCount(0);
  });
});

// Was: "every story carries a headline and an official source link" (section D). Now:
// every story unit has one headline, and that headline is the unit's one record link:
// this site's page for the record when one is built, else the official source. The
// "Official record" link of the old feed story is still asserted on /congress.
test.describe("story units: the record link (E-04)", () => {
  test("each unit has exactly one record link, and a site page it names is built", async ({ page }) => {
    const units = await unitsOrSkip(page);
    const sitePages = new Set<string>();
    for (const u of units) {
      expect(u.headlines, `${u.id}: one headline`).toBe(1);
      expect(u.headline.length, `${u.id}: the headline has words`).toBeGreaterThan(0);
      expect(u.recordLinks, `${u.id}: one record link`).toHaveLength(1);
      const link = u.recordLinks[0];
      expect(link.headline, `${u.id}: the headline is the link`).toBe(true);
      expect(link.record !== link.official, `${u.id}: a site page or the official source, not both`).toBe(true);
      if (link.record) {
        expect(link.href, u.id).toMatch(/^\/(v|b)\/[A-Za-z0-9-]+$/);
        sitePages.add(link.href);
      } else {
        expect(link.href, u.id).toMatch(OFFICIAL);
      }
      // A roll-call story opens on its own roll call's page.
      if (u.source === "roll" && u.roll) expect(link.href, u.id).toBe(`/v/${u.roll}`);
    }
    // The Latest list links the same way.
    for (const href of await page.locator("li[data-latest] a").evaluateAll((els) => els.map((e) => e.getAttribute("href") ?? ""))) {
      if (href.startsWith("/")) { expect(href).toMatch(/^\/(v|b)\/[A-Za-z0-9-]+$/); sitePages.add(href); }
      else expect(href).toMatch(OFFICIAL);
    }
    for (const href of sitePages) {
      const res = await page.request.get(href);
      expect(res.status(), `${href} status`).toBe(200);
    }
  });
});

// Was: "a roll-call story's tally and threshold come from its own roll call" (.fs-tally
// equals tallyLine(); [data-threshold] equals thresholdSentence(); no "winning side").
// Now: the plate's numerals are the roll call's own Yes and No; the label is the
// chamber's recorded result (or the bill's own action for a law or a veto); the
// threshold sentence is unchanged; the "Needed:" marker is printed exactly when the
// record states the requirement.
test.describe("story units: the plate (E-05)", () => {
  test("numerals, label, threshold and requirement come from the unit's own roll call", async ({ page }) => {
    const units = await unitsOrSkip(page);
    const withRoll = units.filter((u) => u.roll);
    expect(withRoll.length, "at least one unit shows a roll call").toBeGreaterThan(0);
    for (const u of units) {
      expect(u.plates, `${u.id}: one plate`).toBe(1);
      expect(["roll", "bill"], u.id).toContain(u.source);
      if (u.source === "bill") {
        // A law or a veto: the label is the bill's own action, never a roll call's result.
        expect(Object.keys(BILL_LABEL), u.id).toContain(u.kind);
        expect(u.label, u.id).toBe(BILL_LABEL[u.kind]);
      }
      if (!u.roll) continue;
      const rc = readRoll(u.roll);
      const yea = String(Number(rc.totals?.yea ?? 0));
      const nay = String(Number(rc.totals?.nay ?? 0));
      expect([u.yea, u.nay], `${u.id} plate attributes`).toEqual([yea, nay]);
      expect([u.yeaText, u.nayText], `${u.id} printed numerals`).toEqual([yea, nay]);
      expect(u.noplate, u.id).toBe(false);
      expect(u.noRoll, u.id).toBeNull();

      if (u.source === "roll") {
        const outcome = rollOutcome(rc);
        expect(outcome, `${u.roll}: result "${rc.result}" is in the outcome table`).not.toBeNull();
        expect(u.label, u.id).toBe(outcome!.label);
      }

      // T-3, as on the old feed story: printed for a passage or a failure only when the
      // recorded direction agrees with the story, and never beside a law or a veto.
      let threshold: string | null = null;
      if (u.source === "roll") {
        if (u.kind === "roll_passed" || u.kind === "roll_failed") {
          if (resultDirection(rc.result) === (u.kind === "roll_passed" ? "carried" : "not_carried")) threshold = thresholdSentence(rc);
        } else threshold = thresholdSentence(rc);
      }
      expect(u.threshold, `${u.id} threshold`).toBe(threshold);

      // "Needed: ..." is printed only where it explains the result: a roll-call story
      // whose vote did not carry although more voted Yes than No, and only when the
      // record states what the vote needed (requirementOf).
      const fellShort = u.source === "roll" && resultDirection(rc.result) === "not_carried"
        && Number(rc.totals.yea) > Number(rc.totals.nay);
      const req = fellShort ? requirementOf(rc, readBill(rc.bill_id)) : null;
      expect(u.requirement, `${u.id} requirement`).toBe(req ? `Needed: ${REQUIREMENT_WORDS[req]}` : null);
    }
    await expect(page.locator("main")).not.toContainText(/winning side/i);
  });

  test("the caption names the vote; a vote on another day carries its date and the unit names no chamber", async ({ page }) => {
    const units = await unitsOrSkip(page);
    for (const u of units.filter((x) => x.roll)) {
      const rc = readRoll(u.roll!);
      const day = String(rc.date).slice(0, 10);
      const otherDay = day !== u.date;
      const word = CHAMBER_WORD[rc.chamber];
      // A roll-call story is dated by its roll call; only a law or a veto can be shown
      // with a vote from an earlier day.
      if (otherDay) expect(u.source, u.id).toBe("bill");
      expect(u.chamber, `${u.id} data-chamber`).toBe(otherDay ? null : rc.chamber);
      expect(u.metaChamber, `${u.id} meta chamber`).toBe(otherDay ? null : word);
      const override = rc.vote_class === "veto_override" || motionMeaning(rc.question)?.kind === "veto_override";
      const base = override ? `${word} vote to override the veto` : `${word} vote`;
      const caption = otherDay ? `${base}, ${formatMonthDay(day)}` : base;
      expect(u.caption, `${u.id} caption`).toBe(u.size === "lead" || otherDay ? caption : null);
    }
    for (const u of units) {
      expect(u.metaDate, `${u.id} meta date`).toBe(u.date);
      // The bill's stages are drawn in the lead's plate, and in the plate of a band's
      // feature that has no roll call to show there (direction S-4 b); nowhere else.
      if (u.size !== "lead" && (u.roll || u.size !== "row")) expect(u.stages, u.id).toBe(0);
    }
  });

  test("a law or a veto with no roll call says so, and has no numerals, bars or tag", async ({ page }) => {
    const units = await unitsOrSkip(page);
    for (const u of units.filter((x) => !x.roll)) {
      expect(u.noplate, `${u.id} su-noplate`).toBe(true);
      expect(u.source, u.id).toBe("bill");
      expect([u.yea, u.nay, u.yeaText, u.nayText], u.id).toEqual([null, null, null, null]);
      expect(u.noRoll, u.id).toBe(NO_ROLL_SHORT);
      expect(NO_RECORDED_VOTE.startsWith(NO_ROLL_SHORT), "the short form is the feed line's own opening words").toBe(true);
      expect(u.caption, u.id).toBeNull();
      expect(u.bars, u.id).toEqual([]);
      expect(u.tag, u.id).toBeNull();
      expect(u.threshold, u.id).toBeNull();
      expect(u.requirement, u.id).toBeNull();
      expect(u.chamber, u.id).toBeNull();
      expect(u.repsMounts, u.id).toEqual([]);
    }
    // A unit that shows a roll call offers the "your reps" line for that roll call.
    for (const u of units.filter((x) => x.roll)) expect(u.repsMounts, u.id).toEqual([u.roll]);
  });
});

// New in V5 (S-2, S-3; §4.3). The bars and the tag are facts about one roll call's
// per-party totals, recomputed here from the roll call's own file.
test.describe("story units: party bars and the tag", () => {
  test("every bar is that party's Yes out of its Yes and No on the unit's roll call", async ({ page }) => {
    const units = await unitsOrSkip(page);
    let bars = 0;
    for (const u of units.filter((x) => x.roll)) {
      const rc = readRoll(u.roll!);
      // Democrats and Republicans only on a unit; a party that cast no Yes or No has no bar.
      const want = (["D", "R"] as const).map((p) => partyShare(rc, p)).filter((s): s is PartyShare => s !== null);
      expect(u.bars.map((b) => b.party), `${u.id} bars`).toEqual(want.map((s) => s.party));
      u.bars.forEach((b, i) => {
        const s = want[i];
        expect([b.pct, b.yea, b.nay], `${u.id} ${b.party}`).toEqual([String(s.pct), String(s.yea), String(s.nay)]);
        expect(b.label, `${u.id} ${b.party} printed label`).toBe(partyBarLabel(s));
        // The exact counts, on hover and for assistive technology.
        expect(b.title, `${u.id} ${b.party} title`).toBe(partyBarTitle(s));
        expect(b.spoken, `${u.id} ${b.party} spoken`).toBe(partyBarTitle(s));
        bars++;
      });
    }
    expect(bars, "at least one party bar on the page").toBeGreaterThan(0);
  });

  test("every tag is the two party majorities compared; a tie or a silent party has none", async ({ page }) => {
    const units = await unitsOrSkip(page);
    for (const u of units) {
      const want = u.roll ? partyTag(readRoll(u.roll)) : null;
      expect(u.tag, `${u.id} tag`).toBe(want);
      expect(u.tagText, `${u.id} tag words`).toBe(want ? PARTY_TAG_LABEL[want] : null);
    }
  });
});

// New in V5 (S-1, AD-27): a unit is a headline and its numbers.
test.describe("story units: no body text, no image (S-1)", () => {
  test(`at most ${UNIT_WORDS_MAX} words in a unit, numbers not counted`, async ({ page }) => {
    const units = await unitsOrSkip(page);
    for (const u of units) {
      expect(u.words.length, `${u.id} (${u.size}): ${u.words.join(" ")}`).toBeLessThanOrEqual(UNIT_WORDS_MAX);
    }
  });

  test("no image in a unit, and none in main outside Your representatives", async ({ page }) => {
    const units = await unitsOrSkip(page);
    for (const u of units) expect(u.images, u.id).toBe(0);
    const stray = await page.locator("main img").evaluateAll((els) =>
      els.filter((e) => !e.closest('[data-home-section="F"]')).map((e) => e.getAttribute("src")));
    expect(stray).toEqual([]);
  });
});

// New in V5 (L-2; §4.2 step 7).
test.describe("bands", () => {
  test("each band holds only what its heading says, in the first band a story fits", async ({ page }) => {
    const units = await unitsOrSkip(page);
    for (const u of units.filter((x) => x.section !== "lead")) {
      expect(BANDS, `${u.id} sits in a band`).toContain(u.section);
      if (u.section === "became-law") expect(u.kind, u.id).toBe("became_law");
      if (u.section === "failed") expect(u.kind, u.id).toBe("roll_failed");
      if (u.section === "parties-split") expect(u.tag, u.id).toBe("split");
      if (u.section === "both-parties") expect(u.tag, u.id).toBe("both");
      // The rule's own function, on what the unit prints: the first band it fits.
      expect(bandOf({ kind: u.kind, tier: u.tier, tag: u.tag } as unknown as Placed), u.id).toBe(u.section);
    }
    for (const u of units.filter((x) => x.section === "lead")) {
      expect(["lead", "secondary"], u.id).toContain(u.slot);
      expect(u.size, u.id).toBe(u.slot === "lead" ? "lead" : "row");
    }
  });

  test("at most five units; a large feature only when it is titled and the band has more than two stories", async ({ page }) => {
    const units = await unitsOrSkip(page);
    for (const band of BANDS) {
      const list = units.filter((u) => u.section === band);
      // A band is on the page only when it has a story.
      await expect(page.locator(`section#${band}`)).toHaveCount(list.length ? 1 : 0);
      if (!list.length) continue;
      expect(list.length, band).toBeLessThanOrEqual(FRONT_BAND_MAX);
      // A band of one or two stories draws each as a feature ("row"), side by side. A
      // larger band draws its first story as the feature only when that story has a
      // title: a story headed by a bill number never takes the large slot there.
      const features = list.length <= 2 ? list.length : (list[0].titled === "true" ? 1 : 0);
      expect(list.map((u) => u.size), band).toEqual(list.map((_, i) => (i < features ? "row" : "compact")));
      // The feature is the band's first titled story, else its first by the rule.
      const anyTitled = list.some((u) => u.titled === "true");
      if (anyTitled) expect(list[0].titled, `${band} feature`).toBe("true");
      // L-5's order (tier, then newest first) holds for the others, and a titled
      // feature was moved ahead only of untitled stories.
      const rest = list.slice(1);
      const before = (a: typeof list[number], b: typeof list[number]) =>
        a.tier < b.tier || (a.tier === b.tier && a.date >= b.date);
      for (let i = 1; i < rest.length; i++) expect(before(rest[i - 1], rest[i]), `${band}: ${rest[i - 1].id} then ${rest[i].id}`).toBe(true);
      for (const u of rest) {
        if (before(list[0], u)) continue;
        expect(anyTitled && u.titled === "false", `${band}: ${u.id} outranks the feature, so it must be untitled`).toBe(true);
      }
    }
  });

  test("no story is shown twice among the lead, the top stories and the bands", async ({ page }) => {
    const units = await unitsOrSkip(page);
    const ids = units.map((u) => u.id);
    expect(ids.length).toBe(new Set(ids).size);
    // One story per measure also means one unit per roll call.
    const rolls = units.map((u) => u.roll).filter(Boolean);
    expect(rolls.length).toBe(new Set(rolls).size);
  });
});

// New in V5 (direction §3 item 2; AD-11).
test.describe("section links", () => {
  test("Top and My reps always; a band's link exactly when the band is on the page", async ({ page }) => {
    await page.goto(HOME);
    const got = await sections(page);
    const links = await page.locator('nav[data-section-links][aria-label="Sections"] a').evaluateAll((els) =>
      els.map((e) => ({ href: e.getAttribute("href"), label: (e.textContent ?? "").trim(), current: e.getAttribute("aria-current") })));
    const want = SECTION_LINKS.filter((l) => l.band === null || got.includes(l.band));
    expect(links.map((l) => [l.href, l.label])).toEqual(want.map((l) => [l.href, l.label]));
    for (const l of SECTION_LINKS.filter((x) => x.band !== null)) {
      expect(links.some((x) => x.href === l.href), `${l.href} link`).toBe(got.includes(l.band!));
    }
    expect(links[0]).toEqual({ href: "#top", label: "Top", current: "true" });
    expect(links.filter((l) => l.current !== null)).toHaveLength(1);
    expect(links[links.length - 1].href).toBe("#your-representatives");
    for (const l of links) await expect(page.locator(l.href!), `${l.href} target`).toHaveCount(1);
  });
});

// New in V5 (L-4; AD-7). Everything that did not get a story unit is one dated line.
test.describe("the closing line", () => {
  test("counts the rest of the record's 14 days and links to /congress", async ({ page }) => {
    await page.goto(HOME);
    const rest = page.locator('[data-home-section="rest"]');
    test.skip((await rest.count()) === 0, "every story in the window has a unit");
    await expect(rest).toHaveCount(1);
    await expect(rest.locator("a")).toHaveCount(1);
    const link = rest.locator('a[href="/congress"][data-count]');
    await expect(link).toHaveCount(1);
    const count = (await link.getAttribute("data-count"))!;
    expect(count).toMatch(/^[1-9]\d*$/);
    const text = ((await link.textContent()) ?? "").replace(/\s+/g, " ").trim();
    expect(text).toContain(`: ${Number(count).toLocaleString("en-US")} item`);
    // Two dates, the first and last day counted, and never "this week".
    const m = /([A-Z][a-z]{2} \d{1,2}) to ([A-Z][a-z]{2} \d{1,2})/.exec(text);
    expect(m, `two dates in "${text}"`).not.toBeNull();
    expect(text).not.toMatch(/this week/i);
    // They are 14 days apart, inclusive. The line prints no year, so the last day is
    // read in the year of the dataset and, for a window that ends in early January
    // of a build made the year after, the one before.
    const year = Number(JSON.parse(fs.readFileSync(path.join(DATA, "manifest.json"), "utf-8")).generated_at.slice(0, 4));
    const spans = [year, year - 1].flatMap((y) => {
      const to = new Date(`${m![2]}, ${y} UTC`);
      if (Number.isNaN(to.getTime())) return [];
      return [formatMonthDay(addDays(to.toISOString().slice(0, 10), -(FRONT_WINDOW_DAYS - 1)))];
    });
    expect(spans, `"${m![1]}" is ${FRONT_WINDOW_DAYS - 1} days before "${m![2]}"`).toContain(m![1]);
    // The units come from the same days: none is further than that from another.
    const days = (await storyUnits(page)).map((u) => u.date).sort();
    if (days.length) {
      expect((Date.parse(days[days.length - 1]) - Date.parse(days[0])) / 86_400_000).toBeLessThanOrEqual(FRONT_WINDOW_DAYS - 1);
    }
  });
});

// Was: "with reduced motion nothing animates" under the first story of section D.
test.describe("motion", () => {
  test("with reduced motion nothing animates", async ({ page }) => {
    // emulateMedia, not test.use({ reducedMotion }) (checked 2026-12-01, P10).
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(HOME);
    const first = page.locator("#top [data-story]").first();
    test.skip((await first.count()) === 0, "no story in the record's last 14 days");
    const durations = await first.evaluate((el) =>
      el.getAnimations({ subtree: true }).map((a) => Number(a.effect?.getComputedTiming().duration ?? 0)));
    for (const ms of durations) expect(ms).toBe(0);
  });
});

// Was: "D shows its default window in full and hides the controls; C shows every
// period". The controls and the scoreboard panels are on /congress now and are tested
// there. Here: the front page needs no script to be read.
test.describe("the homepage with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("every story unit is visible and every section link's target is on the page", async ({ page }) => {
    await page.goto(HOME);
    const all = await page.locator("[data-story]").count();
    if (all === 0) await expect(page.locator("#top [data-front-empty]")).toBeVisible();
    await expect(page.locator("[data-story]:visible")).toHaveCount(all);
    // "Latest" holds up to eight headlines; a phone shows the newest six of them (the
    // rest are in the bands below it). This project runs at a phone's width.
    const latest = await page.locator("li[data-latest]").count();
    await expect(page.locator("li[data-latest]:visible")).toHaveCount(Math.min(latest, 6));
    const hrefs = await page.locator("nav[data-section-links] a").evaluateAll((els) => els.map((e) => e.getAttribute("href")!));
    expect(hrefs.length).toBeGreaterThanOrEqual(2);
    for (const href of hrefs) {
      expect(href).toMatch(/^#[a-z-]+$/);
      await expect(page.locator(href), `${href} target`).toHaveCount(1);
    }
    // The "your reps" line waits for a choice, which needs script: it stays hidden.
    await expect(page.locator("[data-reps-vote]:visible")).toHaveCount(0);
  });
});
