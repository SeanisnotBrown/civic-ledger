// Unit spec, V5 WP-1: lib/v5/party.ts and lib/v5/front.ts as pure functions
// (IMPLEMENTATIONv5.md §4.2, §4.3, §4.4; direction L-4, L-5, S-2, S-3).
//
// Two halves:
//   party.ts  on real roll calls read from data/votes/. Every expected percent is
//             recomputed here from the file's own party totals; the five tags are the
//             ones the approved sketch shows for those roll calls.
//   front.ts  classify(), selectFront() and frontHeadline() on small hand-made stories,
//             for the cases the live record may not hold on a given night. These replace
//             the R-LEAD cases of the V4 hero (hero.spec.ts, selectLeadStories): the old
//             six-story cap, the 7-then-14-day window and the "cleared both chambers"
//             tier are gone, and L-5's tiers, slots and bands are pinned in their place.
//
// Nothing here loads the dataset: frontPage() and storyView() are not called.
import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { partyMajoritySide, type Bill, type RollCall } from "../../src/lib/data";
import { resolvesMeasure } from "../../src/lib/motions";
import type { AiTextRecord } from "../../src/lib/v4/contracts";
import {
  addDays, headlineFor, EVENT_PHRASES, HEADLINE_TITLE_MAX, OVERRIDE_PHRASES,
  type FeedItem, type FeedStory, type LeadKind,
} from "../../src/lib/v4/feed";
import { isNominationQuestion, rollOutcome } from "../../src/lib/v4/outcome";
import {
  BAND_ORDER, FRONT_BAND_MAX, FRONT_LATEST_MAX, FRONT_NOMINATIONS_MAX, FRONT_SECONDARY_MAX,
  FRONT_WINDOW_DAYS, bandOf, classify, frontHeadline, requirementOf, selectFront,
  type Candidate, type FrontDeps, type FrontSelection, type Placed,
} from "../../src/lib/v5/front";
import {
  PARTY_PLURAL, PARTY_SHORT, partyBarLabel, partyBarTitle, partyShare, partyTag,
} from "../../src/lib/v5/party";

const DATA = fileURLToPath(new URL("../../../data/", import.meta.url));
const VOTES = path.join(DATA, "votes");
const readRoll = (id: string): RollCall =>
  JSON.parse(fs.readFileSync(path.join(VOTES, `${id}.json`), "utf-8")).rollcall;

// ---- party.ts -----------------------------------------------------------------------

/** yea / (yea + nay) as a whole percent, rounded half up: the rule printed on /methods. */
const halfUp = (yea: number, nay: number) => Math.floor((100 * yea) / (yea + nay) + 0.5);

// The roll calls of the approved sketch (direction §3) and the Senate's vote on S. 4668.
const SKETCH: [string, "both" | "split"][] = [
  ["s-119-2-0316", "both"],  // H.R. 185, Senate veto override
  ["h-119-2-0354", "split"], // H.Con.Res. 126
  ["h-119-2-0345", "split"], // H.R. 11236, failed under two-thirds
  ["h-119-2-0364", "split"], // S. 4668, House passage
  ["s-119-2-0333", "both"],  // S. 4668, Senate concurrence
];

test.describe("party.ts on real roll calls", () => {
  for (const [id, tag] of SKETCH) {
    test(`${id}: each party's share is its Yes out of its Yes and No; tag "${tag}"`, () => {
      const rc = readRoll(id);
      for (const p of ["D", "R", "I"] as const) {
        const t = rc.party_totals[p];
        const yea = Number(t?.yea ?? 0);
        const nay = Number(t?.nay ?? 0);
        const s = partyShare(rc, p);
        if (yea + nay === 0) { expect(s, `${id} ${p}`).toBeNull(); continue; }
        expect(s, `${id} ${p}`).not.toBeNull();
        expect([s!.party, s!.yea, s!.nay]).toEqual([p, yea, nay]);
        // None of these party results sits within half a percent of an end with a vote
        // on the other side, so the plain rounding is the whole rule here. Present and
        // Not Voting are not in the denominator.
        expect(s!.pct, `${id} ${p}`).toBe(halfUp(yea, nay));
        if (s!.pct === 100) expect(nay, `${id} ${p}: 100 only when nobody voted No`).toBe(0);
        if (s!.pct === 0) expect(yea, `${id} ${p}: 0 only when nobody voted Yes`).toBe(0);
        expect(partyBarLabel(s!)).toBe(`${PARTY_SHORT[p]} ${s!.pct}% yes`);
        expect(partyBarTitle(s!)).toBe(
          `${PARTY_PLURAL[p]}: ${yea.toLocaleString("en-US")} yes, ${nay.toLocaleString("en-US")} no`);
      }
      expect(partyTag(rc)).toBe(tag);
    });
  }

  test("the tag is the K-06 party-majority rule (lib/data.ts partyMajoritySide)", () => {
    for (const [id] of SKETCH) {
      const rc = readRoll(id);
      const d = partyMajoritySide(rc, "D");
      const r = partyMajoritySide(rc, "R");
      const want = d === null || r === null ? null : d === r ? "both" : "split";
      expect(partyTag(rc), id).toBe(want);
    }
  });

  test("100% and 0% are printed only when the party voted as one (AD-6)", () => {
    // The first roll call in the record where a party's share would round to 100 with
    // someone voting No, and the first where it would round to 0 with someone voting Yes.
    let high: { rc: RollCall; p: "D" | "R" } | null = null;
    let low: { rc: RollCall; p: "D" | "R" } | null = null;
    for (const f of fs.readdirSync(VOTES).filter((x) => x.endsWith(".json")).sort()) {
      const rc: RollCall = JSON.parse(fs.readFileSync(path.join(VOTES, f), "utf-8")).rollcall;
      for (const p of ["D", "R"] as const) {
        const t = rc.party_totals?.[p];
        if (!t) continue;
        const yea = Number(t.yea ?? 0);
        const nay = Number(t.nay ?? 0);
        if (yea + nay === 0) continue;
        if (!high && nay > 0 && yea / (yea + nay) >= 0.995) high = { rc, p };
        if (!low && yea > 0 && yea / (yea + nay) < 0.005) low = { rc, p };
      }
      if (high && low) break;
    }
    expect(high, "a roll call where a share would round to 100 with a No vote").not.toBeNull();
    expect(low, "a roll call where a share would round to 0 with a Yes vote").not.toBeNull();
    const h = high!.rc.party_totals[high!.p];
    expect(halfUp(h.yea, h.nay), high!.rc.id).toBe(100);
    expect(partyShare(high!.rc, high!.p)!.pct, high!.rc.id).toBe(99);
    const l = low!.rc.party_totals[low!.p];
    expect(halfUp(l.yea, l.nay), low!.rc.id).toBe(0);
    expect(partyShare(low!.rc, low!.p)!.pct, low!.rc.id).toBe(1);
  });

  test("a party that tied or cast no Yes or No: no bar for nothing cast, no tag for either", () => {
    // Made here: the record's own roll calls rarely hold these two together.
    const rc = {
      party_totals: {
        D: { yea: 0, nay: 0, present: 3, not_voting: 2 },
        R: { yea: 5, nay: 5, present: 0, not_voting: 1 },
      },
    };
    expect(partyShare(rc, "D")).toBeNull();
    expect(partyShare(rc, "R")).toEqual({ party: "R", yea: 5, nay: 5, pct: 50 });
    expect(partyShare(rc, "I")).toBeNull();
    expect(partyTag(rc)).toBeNull();
    // One party tied, the other did not: still no tag.
    expect(partyTag({ party_totals: { D: { yea: 9, nay: 1 }, R: { yea: 5, nay: 5 } } })).toBeNull();
    // One party cast nothing, the other did: still no tag.
    expect(partyTag({ party_totals: { D: { yea: 0, nay: 0 }, R: { yea: 9, nay: 1 } } })).toBeNull();
  });

  test("a roll call with no party totals has no bars and no tag", () => {
    for (const rc of [{ party_totals: null }, {}]) {
      for (const p of ["D", "R", "I"] as const) expect(partyShare(rc, p)).toBeNull();
      expect(partyTag(rc)).toBeNull();
    }
  });
});

// ---- front.ts: hand-made stories ------------------------------------------------------

const roll = (o: Partial<RollCall> & { id: string }): RollCall => ({
  chamber: "house", jurisdiction: "us", congress: 119, session: 2, number: 1,
  date: "2026-12-15T12:00:00-05:00", question: "On Passage", vote_class: "passage", vote_class_rule: "",
  bill_id: null, result: "Passed", totals: { yea: 300, nay: 100, present: 0, not_voting: 31 },
  party_totals: { D: { yea: 150, nay: 50 }, R: { yea: 150, nay: 50 } },
  source_url: `https://clerk.house.gov/evs/2026/${o.id}.xml`, ...o,
});

/** A roll call as the feed lists it (feed.ts rollItem, which is not exported). What it
 *  resolves and its outcome come from the site's own rules, not from this file. */
const item = (rc: RollCall): FeedItem => ({
  id: rc.id, date: rc.date.slice(0, 10), chamber: rc.chamber, kind: "roll", text: rc.question,
  source_url: rc.source_url, source_system: rc.chamber === "house" ? "Clerk of the House" : "U.S. Senate",
  cls: null, roll: rc, outcome: rollOutcome(rc), tally: null, meaning: null,
  resolves: resolvesMeasure(rc.question),
  nomination: isNominationQuestion(rc.question) || rc.vote_class === "nomination",
});
/** An action line as the feed lists it. */
const line = (cls: FeedItem["cls"], text: string, date: string): FeedItem => ({
  id: `a-${date}-${cls}`, date, chamber: null, kind: "action", text,
  source_url: "https://www.congress.gov/", source_system: "Library of Congress",
  cls, roll: null, outcome: null, tally: null, meaning: null, resolves: false, nomination: false,
});

/** The fields classify() and selectFront() read of a feed story, and no others. */
function story(o: {
  date: string; lead_kind: LeadKind; bill_id?: string | null; key?: string;
  tier?: FeedStory["tier"]; roll_id?: string | null; items?: FeedItem[]; label?: string | null;
}): FeedStory {
  const bill_id = o.bill_id ?? null;
  const key = o.key ?? (bill_id ? `b:${bill_id}` : `r:${o.items?.[0]?.id ?? "x"}`);
  return {
    id: `${o.date}--${key.replace(/[^A-Za-z0-9-]/g, "-")}`, key, date: o.date, bill_id,
    lead_kind: o.lead_kind, tier: o.tier ?? null, roll_id: o.roll_id ?? null,
    items: o.items ?? [], label: o.label ?? null,
  } as unknown as FeedStory;
}

// One maker per kind of day in the record. `tier` is the feed's own (R-LEAD) number,
// which classify() reads only for a nomination.
const law = (bill: string, date: string, items: FeedItem[] = []) =>
  story({ date, lead_kind: "became_law", bill_id: bill, tier: 1, items: [...items, line("became_law", "Became Public Law No: 119-1.", date)] });
const passed = (bill: string, date: string, o: Partial<RollCall> = {}) => {
  const rc = roll({ id: `h-${bill}-${date}`, bill_id: bill, date: `${date}T12:00:00-05:00`, ...o });
  return story({ date, lead_kind: "roll_passed", bill_id: bill, tier: 5, roll_id: rc.id, items: [item(rc)] });
};
const failed = (bill: string, date: string, o: Partial<RollCall> = {}) => {
  const rc = roll({
    id: `h-${bill}-${date}`, bill_id: bill, date: `${date}T12:00:00-05:00`,
    question: "On Motion to Suspend the Rules and Pass", result: "Failed",
    totals: { yea: 242, nay: 177, present: 1, not_voting: 11 }, ...o,
  });
  return story({ date, lead_kind: "roll_failed", bill_id: bill, tier: 4, roll_id: rc.id, items: [item(rc)] });
};
const override = (bill: string, date: string) => {
  const rc = roll({
    id: `s-${bill}-${date}`, chamber: "senate", bill_id: bill, date: `${date}T13:15:00`,
    question: "On Overriding the Veto", vote_class: "veto_override", result: "Veto Overridden",
    source_url: "https://www.senate.gov/x.xml",
  });
  return story({ date, lead_kind: "veto_override", bill_id: bill, tier: 2, roll_id: rc.id, items: [item(rc)] });
};
const nomination = (pn: string, date: string, time = "12:00:00") => {
  const rc = roll({
    id: `s-${pn}-${date}`, chamber: "senate", date: `${date}T${time}`,
    question: `On the Nomination ${pn}`, vote_class: "nomination", result: "Nomination Confirmed",
    source_url: "https://www.senate.gov/x.xml",
  });
  return story({ date, lead_kind: "nomination", key: `n:${pn}`, tier: 6, roll_id: rc.id, items: [item(rc)], label: pn });
};

const deps = (o: { rolled?: string[]; untitled?: string[]; tag?: FrontDeps["tag"] } = {}): FrontDeps => ({
  hasRoll: (id) => (o.rolled ?? []).includes(id),
  titled: (c) => !(o.untitled ?? []).includes(c.key),
  tag: o.tag ?? ((c) => (c.roll ? partyTag(c.roll) : null)),
});
const keys = (list: readonly Candidate[]) => list.map((c) => c.key);
const none = () => false;

test.describe("classify(): which feed story gets a story unit (L-4)", () => {
  test("a law, a veto override, a failed and a passed deciding roll call, a nomination", () => {
    const withRoll = classify(law("hr1-119", "2026-12-16"), (id) => id === "hr1-119")!;
    expect([withRoll.tier, withRoll.kind, withRoll.key, withRoll.roll]).toEqual([1, "became_law", "hr1-119", null]);
    const noRoll = classify(law("hr1-119", "2026-12-16"), none)!;
    expect([noRoll.tier, noRoll.kind]).toEqual([4, "became_law"]);
    const vetoed = classify(story({ date: "2026-12-16", lead_kind: "vetoed", bill_id: "hr1-119", tier: 2 }), () => true)!;
    expect([vetoed.tier, vetoed.kind]).toEqual([1, "vetoed"]);

    const o = classify(override("hr2-119", "2026-12-17"), none)!;
    expect([o.tier, o.kind, o.roll?.id]).toEqual([1, "veto_override", "s-hr2-119-2026-12-17"]);
    const f = classify(failed("hr9-119", "2026-12-15"), none)!;
    expect([f.tier, f.kind, f.roll?.id]).toEqual([2, "roll_failed", "h-hr9-119-2026-12-15"]);
    const p = classify(passed("hr8-119", "2026-12-15"), none)!;
    expect([p.tier, p.kind, p.roll?.id]).toEqual([3, "roll_passed", "h-hr8-119-2026-12-15"]);
    const n = classify(nomination("PN12", "2026-12-16"), none)!;
    expect([n.tier, n.kind, n.key, n.roll?.id]).toEqual([5, "nomination", "n:PN12", "s-PN12-2026-12-16"]);

    // A law signed on the day of its own deciding roll call carries that roll call.
    const sameDay = roll({ id: "h-same", bill_id: "hr3-119", date: "2026-12-16T10:00:00-05:00" });
    expect(classify(law("hr3-119", "2026-12-16", [item(sameDay)]), () => true)!.roll?.id).toBe("h-same");
  });

  test("a failed two-thirds vote with more Yes than No is a failure, from the recorded result", () => {
    // House Roll 345 of 2026, read from the record: 242 Yes to 177 No, Failed.
    const rc = readRoll("h-119-2-0345");
    expect(Number(rc.totals.yea)).toBeGreaterThan(Number(rc.totals.nay));
    const s = story({ date: rc.date.slice(0, 10), lead_kind: "roll_failed", bill_id: rc.bill_id, tier: 4, roll_id: rc.id, items: [item(rc)] });
    const c = classify(s, none)!;
    expect([c.tier, c.kind, c.roll?.id]).toEqual([2, "roll_failed", rc.id]);
    expect(item(rc).outcome?.kind).toBe("failed");
    const title = `Title of ${rc.bill_id}`;
    const h = frontHeadline(c, { id: rc.bill_id, type: "hr", title_official: title } as unknown as Bill, null, c.roll);
    expect(h.headline).toBe(`${title} ${EVENT_PHRASES.roll_failed.replace("{chamber}", "House")}`);
    expect(JSON.stringify({ c, h })).not.toMatch(/winning side/i);
  });

  test("a House vote on the rule for debating another bill gets no story (AD-3)", () => {
    // The question resolves the resolution, so the feed heads the day "roll_passed";
    // the roll call is classed procedural, and that keeps it off the front page.
    const rc = roll({ id: "h-rule", bill_id: "hres1700-119", question: "On Agreeing to the Resolution", vote_class: "procedural" });
    expect(item(rc).resolves).toBe(true);
    const s = story({ date: "2026-12-15", lead_kind: "roll_passed", bill_id: "hres1700-119", tier: 5, roll_id: rc.id, items: [item(rc)] });
    expect(classify(s, () => true)).toBeNull();
    // The same question classed as passage (a resolution agreed to on its own) is a story.
    const own = roll({ id: "h-own", bill_id: "hconres126-119", question: "On Agreeing to the Resolution", result: "Passed" });
    expect(classify(story({ date: "2026-12-15", lead_kind: "roll_passed", bill_id: "hconres126-119", tier: 5, roll_id: own.id, items: [item(own)] }), none)?.tier).toBe(3);
  });

  test("procedural questions are routine", () => {
    const table = roll({ id: "h-1", bill_id: "hr1-119", question: "On Motion to Table", vote_class: "procedural", result: "Passed" });
    const cloture = roll({
      id: "s-1", chamber: "senate", bill_id: "hr2-119", question: "On Cloture on the Motion to Proceed H.R. 2",
      vote_class: "procedural", result: "Cloture on the Motion to Proceed Rejected", source_url: "https://www.senate.gov/x.xml",
    });
    for (const rc of [table, cloture]) {
      const s = story({ date: "2026-12-15", lead_kind: "procedural_vote", bill_id: rc.bill_id, roll_id: rc.id, items: [item(rc)] });
      expect(classify(s, () => true), rc.question).toBeNull();
    }
    // Cloture on a nomination is a procedural vote on it: the feed gives it no tier 6.
    const nomCloture = roll({ id: "s-2", chamber: "senate", question: "On the Cloture Motion PN88", vote_class: "nomination", result: "Cloture Motion Agreed to" });
    expect(classify(story({ date: "2026-12-15", lead_kind: "nomination", key: "n:PN88", roll_id: nomCloture.id, items: [item(nomCloture)] }), none)).toBeNull();
  });

  test("sent to the President or cleared, with no roll call, is routine (AD-2)", () => {
    const presented = story({ date: "2026-12-14", lead_kind: "presented", bill_id: "hr3-119", tier: 3, items: [line("presented", "Presented to President.", "2026-12-14")] });
    const cleared = story({
      date: "2026-12-14", lead_kind: "cleared", bill_id: "s2-119", tier: 3,
      items: [line("cleared", "Senate agreed to the House amendment to S. 2 by Unanimous Consent.", "2026-12-14")],
    });
    const voice = story({ date: "2026-12-14", lead_kind: "action_passed", bill_id: "hr5-119", items: [line("passed", "Passed House: On motion to suspend the rules and pass the bill Agreed to by voice vote.", "2026-12-14")] });
    for (const s of [presented, cleared, voice]) expect(classify(s, () => true), s.lead_kind).toBeNull();
    // One that cleared on a deciding roll call is a tier 3 story by that roll call.
    const rc = roll({ id: "s-concur", chamber: "senate", bill_id: "s4-119", question: "On the Motion (Motion to Concur in the House Amendments to S. 4)", result: "Motion Agreed to" });
    const byRoll = story({ date: "2026-12-14", lead_kind: "cleared", bill_id: "s4-119", tier: 3, roll_id: rc.id, items: [item(rc), line("cleared", "Senate agreed to the House amendments to S. 4 by Yea-Nay Vote.", "2026-12-14")] });
    const c = classify(byRoll, none)!;
    expect([c.tier, c.kind, c.roll?.id]).toEqual([3, "roll_passed", "s-concur"]);
  });
});

test.describe("selectFront(): L-5", () => {
  test("tiers 1 to 5 in order; newest first, then the key, within a tier", () => {
    const sel = selectFront([
      passed("hr8-119", "2026-12-16"),
      nomination("PN12", "2026-12-16"),
      law("hr4-119", "2026-12-14"),
      failed("hr9-119", "2026-12-15"),
      passed("hr7-119", "2026-12-16"),
      passed("hr6-119", "2026-12-12"),
      override("hr2-119", "2026-12-11"),
      law("hr1-119", "2026-12-10"),
    ], deps({ rolled: ["hr1-119"] }));
    expect(sel.candidates.map((c) => [c.tier, c.kind, c.key])).toEqual([
      [1, "veto_override", "hr2-119"],
      [1, "became_law", "hr1-119"],
      [2, "roll_failed", "hr9-119"],
      [3, "roll_passed", "hr7-119"],
      [3, "roll_passed", "hr8-119"],
      [3, "roll_passed", "hr6-119"],
      [4, "became_law", "hr4-119"],
      [5, "nomination", "n:PN12"],
    ]);
    expect(sel.lead?.key).toBe("hr2-119");
    expect(sel.rest).toBe(0);
  });

  test("the window is 14 days and is never widened or padded", () => {
    expect(FRONT_WINDOW_DAYS).toBe(14);
    // Inclusive: a record that ends on Dec 23 is read from Dec 10.
    expect(addDays("2026-12-23", -(FRONT_WINDOW_DAYS - 1))).toBe("2026-12-10");
    // The V4 rule reached back a second week when the first held fewer than four
    // stories. This one takes the stories it is given: two in, two out; none in, none out.
    const two = selectFront([passed("hr1-119", "2026-12-04"), passed("hr2-119", "2026-12-14")], deps());
    expect(keys(two.candidates)).toEqual(["hr2-119", "hr1-119"]);
    expect(two.secondary).toHaveLength(1);
    const empty = selectFront([], deps());
    expect(empty).toEqual({ candidates: [], lead: null, secondary: [], latest: [], bands: [], rest: 0 });
  });

  test("one story per measure: the lowest tier, then the newest", () => {
    const stories = [
      passed("hr1-119", "2026-12-10"),
      failed("hr1-119", "2026-12-12"),
      law("hr1-119", "2026-12-16"),
      passed("hr2-119", "2026-12-11"),
      passed("hr2-119", "2026-12-15"),
    ];
    const sel = selectFront(stories, deps({ rolled: ["hr1-119"] }));
    expect(sel.candidates.map((c) => [c.key, c.tier, c.kind, c.story.date])).toEqual([
      ["hr1-119", 1, "became_law", "2026-12-16"],
      ["hr2-119", 3, "roll_passed", "2026-12-15"],
    ]);
    // The three days that lost to a better story of the same measure are counted in
    // the closing line, not shown twice.
    expect(sel.rest).toBe(3);
  });

  test("the newest two nominations only; the others are routine", () => {
    const sel = selectFront([
      nomination("PN1", "2026-12-14"),
      nomination("PN2", "2026-12-16"),
      nomination("PN3", "2026-12-15"),
      passed("hr1-119", "2026-12-10"),
    ], deps());
    expect(keys(sel.candidates)).toEqual(["hr1-119", "n:PN2", "n:PN3"]);
    expect(sel.candidates.filter((c) => c.tier === 5)).toHaveLength(FRONT_NOMINATIONS_MAX);
    expect(sel.rest).toBe(1);
    // On one day, newest is by the roll call's own time.
    const sameDay = selectFront([
      nomination("PN4", "2026-12-16", "09:00:00"),
      nomination("PN5", "2026-12-16", "15:00:00"),
      nomination("PN6", "2026-12-16", "12:00:00"),
    ], deps());
    expect(keys(sameDay.candidates)).toEqual(["n:PN5", "n:PN6"]);
  });

  test("an untitled story is not the lead or a top story while a titled one is available", () => {
    const stories = [
      law("hr1-119", "2026-12-16"),
      failed("hr2-119", "2026-12-15"),
      passed("hr3-119", "2026-12-14"),
      passed("hr4-119", "2026-12-13"),
      passed("hr5-119", "2026-12-12"),
      passed("hr6-119", "2026-12-11"),
      passed("hr7-119", "2026-12-10"),
    ];
    const rolled = ["hr1-119"];
    // hr1 (tier 1) and hr3 have no title: the first titled story leads.
    const some = selectFront(stories, deps({ rolled, untitled: ["hr1-119", "hr3-119"] }));
    expect(keys(some.candidates)).toEqual(["hr1-119", "hr2-119", "hr3-119", "hr4-119", "hr5-119", "hr6-119", "hr7-119"]);
    expect(some.lead?.key).toBe("hr2-119");
    expect(keys(some.secondary)).toEqual(["hr4-119", "hr5-119", "hr6-119"]);
    expect(some.candidates.filter((c) => !c.titled).map((c) => c.key)).toEqual(["hr1-119", "hr3-119"]);
    // They are still stories: in their bands, and in Latest by date.
    expect(some.bands.find((b) => b.key === "became-law")?.stories.map((c) => c.key)).toEqual(["hr1-119"]);
    expect(keys(some.latest).slice(0, 3)).toEqual(["hr1-119", "hr2-119", "hr3-119"]);

    // Two titled stories: the untitled fill the top-story slots that are left, in order.
    const few = selectFront(stories, deps({ rolled, untitled: ["hr1-119", "hr3-119", "hr5-119", "hr6-119", "hr7-119"] }));
    expect(few.lead?.key).toBe("hr2-119");
    expect(keys(few.secondary)).toEqual(["hr4-119", "hr1-119", "hr3-119"]);

    // No titled story at all: the first by the rule leads.
    const no = selectFront(stories, deps({ rolled, untitled: keys(some.candidates) }));
    expect(no.lead?.key).toBe("hr1-119");
    expect(keys(no.secondary)).toEqual(["hr2-119", "hr3-119", "hr4-119"]);
  });

  test("at most 3 top stories, 8 latest (newest first) and 5 in a band; a unit is shown once", () => {
    // Twelve failed votes, Dec 10 to Dec 21, and one older law that leads by its tier.
    const days = Array.from({ length: 12 }, (_, i) => addDays("2026-12-10", i));
    const stories = [law("hr1-119", "2026-12-09"), ...days.map((d, i) => failed(`hr${10 + i}-119`, d))];
    const sel = selectFront(stories, deps({ rolled: ["hr1-119"] }));
    expect(sel.candidates).toHaveLength(13);
    expect(sel.lead?.key).toBe("hr1-119");

    expect(sel.secondary).toHaveLength(FRONT_SECONDARY_MAX);
    expect(sel.secondary.map((c) => c.story.date)).toEqual(["2026-12-21", "2026-12-20", "2026-12-19"]);

    // Latest is by date alone, whatever the tier, and may name a story that has a unit.
    expect(sel.latest).toHaveLength(FRONT_LATEST_MAX);
    expect(sel.latest.map((c) => c.story.date)).toEqual([...days].reverse().slice(0, FRONT_LATEST_MAX));
    expect(sel.latest).not.toContain(sel.lead);
    expect(sel.latest.slice(0, 3)).toEqual(sel.secondary);

    expect(sel.bands.map((b) => b.key)).toEqual(["failed"]);
    const band = sel.bands[0].stories;
    expect(band).toHaveLength(FRONT_BAND_MAX);
    expect(band).toEqual(sel.candidates.slice(4, 4 + FRONT_BAND_MAX));
    const top = new Set<Placed>([sel.lead!, ...sel.secondary]);
    for (const c of band) expect(top.has(c), c.key).toBe(false);
    // Nothing here is routine: every story in is a candidate.
    expect(sel.rest).toBe(0);
  });

  test("bands: each remaining story sits in the first band it fits, in the fixed order", () => {
    const tags: Record<string, "both" | "split" | null> = {
      "hr30-119": "split", // a law: Became law, whatever its tag
      "hr32-119": "split", // a failed vote: Failed, whatever its tag
      "hr33-119": "split",
      "hr34-119": "both",
      "hr35-119": null,
      "n:PN7": "both",
    };
    const stories = [
      // Four override votes take the lead and the three top-story slots.
      override("hr20-119", "2026-12-20"), override("hr21-119", "2026-12-19"),
      override("hr22-119", "2026-12-18"), override("hr23-119", "2026-12-17"),
      failed("hr32-119", "2026-12-16"),
      passed("hr33-119", "2026-12-15"),
      passed("hr34-119", "2026-12-14"),
      passed("hr35-119", "2026-12-13"),
      nomination("PN7", "2026-12-12"),
      law("hr31-119", "2026-12-11"), // no roll call at any stage: tier 4
      law("hr30-119", "2026-12-10"), // had a roll call: tier 1
    ];
    const d = deps({ rolled: ["hr30-119"], tag: (c) => tags[c.key] ?? null });
    const sel = selectFront(stories, d);
    expect(keys([sel.lead!, ...sel.secondary])).toEqual(["hr20-119", "hr21-119", "hr22-119", "hr23-119"]);
    expect(sel.bands.map((b) => [b.key, keys(b.stories)])).toEqual([
      ["became-law", ["hr30-119", "hr31-119"]],
      ["failed", ["hr32-119"]],
      ["parties-split", ["hr33-119"]],
      ["both-parties", ["hr34-119", "n:PN7"]],
    ]);
    expect(sel.bands.map((b) => b.key)).toEqual([...BAND_ORDER]);
    for (const b of sel.bands) for (const c of b.stories) expect(bandOf(c), c.key).toBe(b.key);
    // A story with no tag fits no band: it is in Latest only.
    const untagged = sel.candidates.find((c) => c.key === "hr35-119")!;
    expect(bandOf(untagged)).toBeNull();
    expect(sel.bands.flatMap((b) => b.stories)).not.toContain(untagged);
    expect(sel.latest).toContain(untagged);
    // A band with no story is not in the list.
    const fewer = selectFront(stories.filter((s) => s.lead_kind !== "roll_failed"), d);
    expect(fewer.bands.map((b) => b.key)).toEqual(["became-law", "parties-split", "both-parties"]);
  });

  test("a band's feature is its first titled story; the rest keep the rule's order", () => {
    const stories = [
      override("hr20-119", "2026-12-20"), override("hr21-119", "2026-12-19"),
      override("hr22-119", "2026-12-18"), override("hr23-119", "2026-12-17"),
      failed("hr30-119", "2026-12-16"),
      failed("hr31-119", "2026-12-15"),
      failed("hr32-119", "2026-12-14"),
      failed("hr33-119", "2026-12-13"),
    ];
    const band = (untitled: string[]) => {
      const sel = selectFront(stories, deps({ untitled }));
      expect(sel.bands.map((b) => b.key)).toEqual(["failed"]);
      return keys(sel.bands[0].stories);
    };
    // Every story titled: the rule's order, newest first.
    expect(band([])).toEqual(["hr30-119", "hr31-119", "hr32-119", "hr33-119"]);
    // The two newest have no title: the third is the feature, and the others follow in
    // the order they had.
    expect(band(["hr30-119", "hr31-119"])).toEqual(["hr32-119", "hr30-119", "hr31-119", "hr33-119"]);
    // No titled story in the band: the first by the rule is the feature.
    expect(band(["hr30-119", "hr31-119", "hr32-119", "hr33-119"])).toEqual(["hr30-119", "hr31-119", "hr32-119", "hr33-119"]);
  });

  test("the closing count is the stories in, minus the stories that got a unit", () => {
    const table = roll({ id: "h-t", bill_id: "hr40-119", question: "On Motion to Table", vote_class: "procedural" });
    const stories = [
      passed("hr1-119", "2026-12-15"),
      failed("hr2-119", "2026-12-15"),
      story({ date: "2026-12-15", lead_kind: "action_passed", bill_id: "hr41-119", items: [line("passed", "Passed Senate without amendment by Unanimous Consent.", "2026-12-15")] }),
      story({ date: "2026-12-15", lead_kind: "presented", bill_id: "hr42-119", tier: 3, items: [line("presented", "Presented to President.", "2026-12-15")] }),
      story({ date: "2026-12-15", lead_kind: "procedural_vote", bill_id: "hr40-119", roll_id: table.id, items: [item(table)] }),
      story({ date: "2026-12-15", lead_kind: "steps", bill_id: "hr43-119", items: [line("step", "Considered under suspension of the rules.", "2026-12-15")] }),
      nomination("PN1", "2026-12-13"), nomination("PN2", "2026-12-14"), nomination("PN3", "2026-12-15"),
    ];
    const sel = selectFront(stories, deps());
    expect(keys(sel.candidates)).toEqual(["hr2-119", "hr1-119", "n:PN3", "n:PN2"]);
    expect(sel.rest).toBe(stories.length - sel.candidates.length);
    expect(sel.rest).toBe(5);
  });

  test("party, sponsor, topic and how close a vote was are not inputs", () => {
    const base = [
      law("hr1-119", "2026-12-16"),
      failed("hr2-119", "2026-12-15"),
      passed("hr3-119", "2026-12-15", { totals: { yea: 218, nay: 205, present: 0, not_voting: 9 }, party_totals: { D: { yea: 26, nay: 184 }, R: { yea: 191, nay: 21 } } }),
      passed("hr4-119", "2026-12-14", { totals: { yea: 410, nay: 3, present: 0, not_voting: 19 }, party_totals: { D: { yea: 205, nay: 1 }, R: { yea: 205, nay: 2 } } }),
      passed("hr5-119", "2026-12-13"),
      passed("hr6-119", "2026-12-12"),
      nomination("PN1", "2026-12-12"),
    ];
    // The same days with the parties swapped, every margin changed, and a sponsor and
    // a topic attached. Results, questions and dates (what the record decided) are kept.
    const swapped = base.map((s, i) => ({
      ...s,
      sponsor_party: i % 2 ? "D" : "R",
      policy_area: i % 2 ? "Health" : "Taxation",
      items: s.items.map((it) => (it.roll ? {
        ...it,
        roll: {
          ...it.roll,
          totals: { ...it.roll.totals, yea: Number(it.roll.totals.nay) + 1, nay: Number(it.roll.totals.yea) + 1 },
          party_totals: { D: it.roll.party_totals.R, R: it.roll.party_totals.D },
        },
      } : it)),
    })) as unknown as FeedStory[];
    const order = (sel: FrontSelection) => ({
      candidates: sel.candidates.map((c) => [c.tier, c.kind, c.key]),
      lead: sel.lead?.key,
      secondary: keys(sel.secondary),
      latest: keys(sel.latest),
    });
    const d = deps({ rolled: ["hr1-119"] });
    const a = selectFront(base, d);
    const b = selectFront(swapped, d);
    expect(order(b)).toEqual(order(a));
    expect(b.bands.map((x) => [x.key, keys(x.stories)])).toEqual(a.bands.map((x) => [x.key, keys(x.stories)]));
    // The tag names the band a remaining story sits in. It never moves the order, the
    // lead, the top stories or Latest.
    const allSplit = selectFront(base, deps({ rolled: ["hr1-119"], tag: () => "split" }));
    const allBoth = selectFront(base, deps({ rolled: ["hr1-119"], tag: () => "both" }));
    expect(order(allSplit)).toEqual(order(a));
    expect(order(allBoth)).toEqual(order(a));
  });
});

// ---- requirementOf(): the "Needed: two-thirds" marker (§4.4) ---------------------------

test.describe("requirementOf()", () => {
  const readBill = (id: string) => JSON.parse(fs.readFileSync(path.join(DATA, "bills", `${id}.json`), "utf-8"));

  test("House Roll 345: the bill's own action line for that roll call states two-thirds", () => {
    const rc = readRoll("h-119-2-0345");
    const b = readBill(rc.bill_id!);
    // The line is tied to the roll call by the record's rollcall_id, and says it itself.
    const lines = (b.actions as { rollcall_id: string | null; text: string }[]).filter((a) => a.rollcall_id === rc.id);
    expect(lines.some((a) => /\(2\/3 required\)/.test(a.text))).toBe(true);
    expect(requirementOf(rc, b)).toBe("2/3");
    // Without the bill there is nothing to read it from (the roll carries no requirement).
    if (rc.requirement == null) expect(requirementOf(rc, undefined)).toBeNull();
    // Another roll call's line is never borrowed.
    expect(requirementOf({ id: "h-119-2-0000", requirement: null }, b)).toBeNull();
  });

  test("a simple-majority passage states nothing, so there is no marker", () => {
    const rc = readRoll("h-119-2-0364");
    expect(requirementOf(rc, readBill(rc.bill_id!))).toBeNull();
  });

  test("the roll call's own requirement comes first", () => {
    const stated = { actions: [{ rollcall_id: "h-1", text: "Failed by the Yeas and Nays: (2/3 required): 242 - 177 (Roll no. 1)." }] } as unknown as Bill;
    expect(requirementOf({ id: "h-1", requirement: "3/5" }, stated)).toBe("3/5");
    expect(requirementOf({ id: "h-1", requirement: "2/3" }, undefined)).toBe("2/3");
    // A simple majority has no marker, and the action line is then not consulted.
    expect(requirementOf({ id: "h-1", requirement: "1/2" }, stated)).toBeNull();
    expect(requirementOf({ id: "h-1" }, stated)).toBe("2/3");
    expect(requirementOf({ id: "h-1" }, { actions: null } as unknown as Bill)).toBeNull();
  });
});

// ---- frontHeadline(): the template, and an AI plain title as its subject (§4.4) -------

const bill = (id: string, title = `Title of ${id}`): Bill => ({
  id, type: id.replace(/\d.*$/, ""), number: Number(/\d+/.exec(id)?.[0] ?? 0), title_official: title,
}) as unknown as Bill;
const aiRecord = (bill_id: string, plain_title: string | null): AiTextRecord => ({
  bill_id, plain_title, summary: null, why_it_matters: null,
  model: "unit-test", prompt_version: "unit-test", input_sha256: "0".repeat(64),
  source_url: "https://www.congress.gov/", source_version_date: "2026-12-01",
  generated_at: "2026-12-24T00:00:00Z", status: "ai_unreviewed",
});

test.describe("frontHeadline()", () => {
  const c = classify(passed("hr8-119", "2026-12-15"), none)!;
  // A passage reads "passes House" on the front page: the feed's own phrase for a
  // passage. The feed adds "in recorded vote" only to tell a roll call from a voice
  // vote in one list, and every unit here is a roll call with its tally beside it.
  const template = `Title of hr8-119 ${EVENT_PHRASES.action_passed.replace("{chamber}", "House")}`;

  test("an AI record with a plain title: the title is the subject, the phrase stays the template's", () => {
    const ai = aiRecord("hr8-119", "A plain title written for this test");
    const h = frontHeadline(c, bill("hr8-119"), ai, c.roll);
    expect(h.ai).toBe(ai);
    expect(h.headline).toBe(`${ai.plain_title} ${EVENT_PHRASES.action_passed.replace("{chamber}", "House")}`);
    expect(h.headline).toBe(headlineFor("action_passed", "house", bill("hr8-119"), "hr8-119", null, c.roll, ai.plain_title).headline);
    expect(h.headline).not.toContain("Title of hr8-119");
    // The page prints the phrase outside the AI wrapper and the title inside it.
    expect(h.phrase).toContain("{t}");
    expect(h.phrase!.replace("{t}", ai.plain_title!)).toBe(h.headline);
    // A veto override is headed by its result, with the subject inside the sentence.
    const o = classify(override("hr2-119", "2026-12-17"), none)!;
    const ho = frontHeadline(o, bill("hr2-119"), aiRecord("hr2-119", ai.plain_title), o.roll);
    expect(ho.phrase).toBe(OVERRIDE_PHRASES.carried.replace("{c}", "Senate"));
    expect(ho.headline).toBe(OVERRIDE_PHRASES.carried.replace("{c}", "Senate").replace("{t}", ai.plain_title!));
  });

  test("a record whose plain title is null: the template headline, and no AI record returned", () => {
    const h = frontHeadline(c, bill("hr8-119"), aiRecord("hr8-119", null), c.roll);
    expect(h).toEqual({ headline: template, ai: null, phrase: null });
  });

  test("no record: the template headline", () => {
    const h = frontHeadline(c, bill("hr8-119"), null, c.roll);
    expect(h).toEqual({ headline: template, ai: null, phrase: null });
    expect(h.headline).toBe(headlineFor("action_passed", "house", bill("hr8-119"), "hr8-119", null, c.roll).headline);
    // A law is headed without a chamber.
    const l = classify(law("hr1-119", "2026-12-16"), none)!;
    expect(frontHeadline(l, bill("hr1-119"), null, null).headline).toBe(`Title of hr1-119 ${EVENT_PHRASES.became_law}`);
    // An official title too long for a headline gives way to the bill number: the
    // "untitled" story of §4.2 step 5.
    const long = bill("hr8-119", "A".repeat(HEADLINE_TITLE_MAX + 1));
    const hl = frontHeadline(c, long, null, c.roll).headline;
    expect(hl).not.toContain(long.title_official);
    expect(hl).toMatch(/^H\.R\. 8 /);
  });
});
