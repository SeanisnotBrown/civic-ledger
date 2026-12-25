// The front page, V5 (IMPLEMENTATIONv5.md §4.1, §4.2, §4.4; direction L-1 to L-5,
// S-1 to S-6).
//
// Which stories the homepage shows, in which slot, and what each story unit prints.
// Everything comes from the feed's stories (lib/v4/feed.ts: one measure on one day,
// built from the official action lines and roll calls) by the fixed rules below.
// Nothing here is a judgment, and party, sponsor, topic and vote closeness are never
// read. /methods prints the rules from the constants at the bottom of this file.
//
//   selectFront()  pure: stories in, slots out. Tested in e2e/unit/front.spec.ts.
//   frontPage()    reads the record and returns the page: the slots as story views.
//   storyView()    one story unit's words and numbers (also used by the tests).
import {
  getBill, getVotesForBill, votedBillIds, type Bill, type Chamber, type RollCall,
} from "../data";
import { formatMonthDay } from "../display";
import { motionMeaning, resolvesMeasure } from "../motions";
import { aiTextFor } from "../v4/aitext";
import type { AiTextRecord, OutcomeKind } from "../v4/contracts";
import {
  addDays, feedDays, headlineFor, recordDate, HEADLINE_TITLE_MAX, NO_RECORDED_VOTE,
  type FeedItem, type FeedStory,
} from "../v4/feed";
import { resultDirection, rollOutcome } from "../v4/outcome";
import { REQUIREMENT_WORDS, thresholdSentence } from "../v4/requirements";
import { billStages, type StageResult } from "../v4/stages";
import { LEAD_NOT_USED } from "../v4/stories";
import { partyShare, partyTag, type PartyShare, type PartyTag } from "./party";

// --- The rule's numbers ------------------------------------------------------------------

/** L-5: the last 14 days of the record, inclusive. Never widened. */
export const FRONT_WINDOW_DAYS = 14;
/** L-1: "two or three secondary stories". */
export const FRONT_SECONDARY_MAX = 3;
/** L-1: "6 to 8 headlines"; fewer when the record holds fewer. */
export const FRONT_LATEST_MAX = 8;
/** L-2: one feature and up to four compact rows. */
export const FRONT_BAND_MAX = 5;
/** L-4: nominations beyond the newest two are routine. */
export const FRONT_NOMINATIONS_MAX = 2;

export type FrontTier = 1 | 2 | 3 | 4 | 5;
export type FrontKind =
  | "became_law" | "vetoed" | "veto_override" | "roll_failed" | "roll_passed" | "nomination";
export type BandKey = "became-law" | "failed" | "parties-split" | "both-parties";
export const BAND_ORDER: readonly BandKey[] = ["became-law", "failed", "parties-split", "both-parties"];
export const BAND_LABEL: Readonly<Record<BandKey, string>> = {
  "became-law": "Became law",
  failed: "Failed",
  "parties-split": "Parties split",
  "both-parties": "Both parties",
};

// --- Selection (pure) --------------------------------------------------------------------

/** A feed story that gets a story unit. */
export interface Candidate {
  story: FeedStory;
  /** One per measure: the bill id, else the feed's story key (a nomination or a roll). */
  key: string;
  tier: FrontTier;
  kind: FrontKind;
  /** The roll call in this story that the kind rests on; null for a law or a veto with
   *  no deciding roll call that day. */
  roll: RollCall | null;
}
export interface Placed extends Candidate {
  titled: boolean;
  tag: PartyTag | null;
}

export interface FrontDeps {
  /** Did the measure have a recorded roll call at any stage? */
  hasRoll(billId: string): boolean;
  /** Does the story's headline have a title (not a bare number)? */
  titled(c: Candidate): boolean;
  /** The party tag of the roll call the unit shows, if any. */
  tag(c: Candidate): PartyTag | null;
}

const isRoll = (i: FeedItem): i is FeedItem & { roll: RollCall } => i.kind === "roll" && i.roll !== null;

/** A roll call that decided the measure, of the kind the site classes as a passage or
 *  a veto override (AD-3: the feed's "major" rule). A House vote on the rule for
 *  debating another bill resolves that resolution but is classed procedural, and gets
 *  no story. */
function deciding(i: FeedItem): i is FeedItem & { roll: RollCall } {
  return isRoll(i) && i.resolves && !i.nomination
    && (i.roll.vote_class === "passage" || i.roll.vote_class === "veto_override");
}
function isOverride(i: FeedItem): i is FeedItem & { roll: RollCall } {
  return isRoll(i) && (i.roll.vote_class === "veto_override" || motionMeaning(i.text)?.kind === "veto_override");
}

/** L-4 and L-5 for one feed story: its tier and kind, or null when it is routine. */
export function classify(story: FeedStory, hasRoll: (billId: string) => boolean): Candidate | null {
  const key = story.bill_id ?? story.key;
  // Items arrive roll calls first, newest first (feed.ts buildStories).
  const decisive = story.items.filter(deciding);
  if (story.lead_kind === "became_law" || story.lead_kind === "vetoed") {
    const any = !!story.bill_id && hasRoll(story.bill_id);
    return { story, key, tier: any ? 1 : 4, kind: story.lead_kind, roll: decisive[0]?.roll ?? null };
  }
  const override = story.items.find(isOverride);
  if (override) return { story, key, tier: 1, kind: "veto_override", roll: override.roll };
  const failed = decisive.find((i) => i.outcome?.kind === "failed");
  if (failed) return { story, key, tier: 2, kind: "roll_failed", roll: failed.roll };
  const passed = decisive.find((i) => i.outcome?.kind === "passed");
  if (passed) return { story, key, tier: 3, kind: "roll_passed", roll: passed.roll };
  // A vote on the nomination itself, confirmed or rejected (the feed's tier 6).
  if (story.tier === 6) {
    const nom = story.items.find((i) => isRoll(i) && i.roll.id === story.roll_id);
    return { story, key, tier: 5, kind: "nomination", roll: nom?.roll ?? null };
  }
  return null;
}

/** L-5's order: tier, then newest first, then the key. */
function byRule(a: Candidate, b: Candidate): number {
  if (a.tier !== b.tier) return a.tier - b.tier;
  if (a.story.date !== b.story.date) return a.story.date < b.story.date ? 1 : -1;
  return a.key.localeCompare(b.key);
}
function byNewest(a: Candidate, b: Candidate): number {
  if (a.story.date !== b.story.date) return a.story.date < b.story.date ? 1 : -1;
  return a.key.localeCompare(b.key);
}

export interface FrontSelection {
  /** Every story with a unit, in L-5's order. */
  candidates: Placed[];
  lead: Placed | null;
  secondary: Placed[];
  latest: Placed[];
  /** `feature` is true when the band's first story is titled and so may be drawn large;
   *  a band of untitled stories has no feature. */
  bands: { key: BandKey; stories: Placed[]; feature: boolean }[];
  /** Stories in the window with no unit: the closing line's count. */
  rest: number;
}

export function bandOf(c: Placed): BandKey | null {
  if (c.kind === "became_law") return "became-law";
  if (c.tier === 2) return "failed";
  if (c.tag === "split") return "parties-split";
  if (c.tag === "both") return "both-parties";
  return null;
}

/** IMPLEMENTATIONv5.md §4.2 steps 2 to 8, over the stories of the window. */
export function selectFront(stories: readonly FeedStory[], deps: FrontDeps): FrontSelection {
  // One story per measure: the lowest tier, then the newest.
  const best = new Map<string, Candidate>();
  for (const s of stories) {
    const c = classify(s, deps.hasRoll);
    if (!c) continue;
    const prev = best.get(c.key);
    if (!prev || byRule(c, prev) < 0) best.set(c.key, c);
  }
  let kept = [...best.values()];
  // The newest two nominations; the rest are routine.
  const noms = kept.filter((c) => c.tier === 5).sort((a, b) => {
    const ta = a.roll?.date ?? a.story.date;
    const tb = b.roll?.date ?? b.story.date;
    return ta !== tb ? (ta < tb ? 1 : -1) : a.key.localeCompare(b.key);
  });
  const dropped = new Set(noms.slice(FRONT_NOMINATIONS_MAX).map((c) => c.key));
  kept = kept.filter((c) => !dropped.has(c.key)).sort(byRule);

  const candidates: Placed[] = kept.map((c) => ({ ...c, titled: deps.titled(c), tag: deps.tag(c) }));
  const lead = candidates.find((c) => c.titled) ?? candidates[0] ?? null;
  const others = candidates.filter((c) => c !== lead);
  // Titled stories first; an untitled one fills a slot only when no titled one is left.
  const secondary = [...others.filter((c) => c.titled), ...others.filter((c) => !c.titled)]
    .slice(0, FRONT_SECONDARY_MAX);
  const latest = [...candidates].sort(byNewest).slice(0, FRONT_LATEST_MAX);

  const shown = new Set<Placed>([...(lead ? [lead] : []), ...secondary]);
  const bands: FrontSelection["bands"] = [];
  for (const key of BAND_ORDER) {
    const list = candidates.filter((c) => !shown.has(c) && bandOf(c) === key).slice(0, FRONT_BAND_MAX);
    // The band's feature follows the lead's rule: a titled story first when there is
    // one (builder call, WP-1 status note). The rest keep L-5's order.
    const feature = list.find((c) => c.titled);
    if (feature && feature !== list[0]) list.splice(0, 0, ...list.splice(list.indexOf(feature), 1));
    if (list.length) bands.push({ key, stories: list, feature: list[0].titled });
  }
  return { candidates, lead, secondary, latest, bands, rest: stories.length - candidates.length };
}

// --- One story unit ----------------------------------------------------------------------

const CHAMBER_WORD: Readonly<Record<Chamber, string>> = { house: "House", senate: "Senate" };

export interface PlateView {
  yea: number;
  nay: number;
  /** True when the vote was on another day than the story (a law signed days after its
   *  last vote): the caption, which then carries the vote's date, is printed at every
   *  size, and the meta line names no chamber. */
  other_day: boolean;
  /** Where the label comes from: the roll call's recorded result, or the bill's own
   *  action line (a law, a veto). */
  source: "roll" | "bill";
  /** Names the vote behind the numerals (the lead prints it; every size speaks it). */
  caption: string;
  /** "two-thirds" or "three-fifths" (printed after "Needed:"), only when the record
   *  carries the requirement. */
  requirement: string | null;
}

export interface StoryView {
  id: string;
  kind: FrontKind;
  tier: FrontTier;
  /** YYYY-MM-DD of the event. */
  date: string;
  /** "House" or "Senate": the chamber of the roll call shown; null when there is none. */
  chamber: string | null;
  headline: string;
  /** The AI record whose plain title heads the story (§4.4), or null: template text. */
  ai: AiTextRecord | null;
  /** The headline's event phrase when `ai` is set ("passes House in recorded vote"). */
  ai_phrase: string | null;
  /** Site page for the record (/v/..., /b/...), or null: then `source_url` is the link. */
  href: string | null;
  source_url: string;
  outcome: { kind: OutcomeKind; label: string };
  /** The roll call the plate, the bars and the "your reps" line show. */
  roll: RollCall | null;
  plate: PlateView | null;
  bars: PartyShare[];
  tag: PartyTag | null;
  /** T-3, only when the record carries the requirement. */
  threshold: string | null;
  /** The existing line, when the measure had no roll call to show. */
  no_roll: string | null;
  /** The bill's stages, for a law, a veto or an override (the lead prints them). */
  stages: StageResult | null;
  titled: boolean;
}

/** The roll call a law or a veto is shown with: its own that day, else the measure's
 *  newest deciding roll call on any date (AD-10). */
function plateRoll(c: Candidate): RollCall | null {
  if (c.roll) return c.roll;
  if (!c.story.bill_id || (c.kind !== "became_law" && c.kind !== "vetoed")) return null;
  return getVotesForBill(c.story.bill_id).find((rc) =>
    resolvesMeasure(rc.question) && (rc.vote_class === "passage" || rc.vote_class === "veto_override")) ?? null;
}

function captionFor(rc: RollCall, storyDate: string): string {
  const word = CHAMBER_WORD[rc.chamber];
  const override = rc.vote_class === "veto_override" || motionMeaning(rc.question)?.kind === "veto_override";
  const base = override ? `${word} vote to override the veto` : `${word} vote`;
  const day = rc.date.slice(0, 10);
  return day === storyDate ? base : `${base}, ${formatMonthDay(day)}`;
}

/** "No recorded vote": the opening words of the feed's line for a step with no roll
 *  call, short enough for a meta line. */
export const NO_ROLL_SHORT = NO_RECORDED_VOTE.split(":")[0];

/** A headline as it is printed: a measure or nomination number never breaks across
 *  two lines ("H.R." and "6504", "PN1022-" and "24"). The characters read the same. */
export function printable(headline: string): string {
  return headline
    .replace(/\b((?:[HS]\.(?:(?:J\.|Con\.)?Res\.|R\.)?)) (\d)/g, "$1\u00a0$2")
    .replace(/\b(PN\d+)-(\d+)\b/g, "$1\u2011$2");
}

const STATED_REQUIREMENT = /\((2\/3|3\/5) required\)/;

/** What the vote needed, as a fraction with words in REQUIREMENT_WORDS ("2/3", "3/5"),
 *  or null: then no marker is printed.
 *
 *  First the roll call's own `requirement` (collected from the official XML; absent on
 *  every roll call today, IMPLEMENTATIONv5.md §3.1). Failing that, the bill's own
 *  official action line for this roll call, when the line states it in its own words:
 *  "... Failed by the Yeas and Nays: (2/3 required): 159 - 173 (Roll no. 381)." The
 *  line is tied to the roll call by the record's `rollcall_id`, never by matching
 *  numbers. Builder call (WP-1 status note): the spec left the marker out until the
 *  field is collected, but the record already says it for House suspension votes, and
 *  a vote that failed with more Yes than No is misread without it. */
export function requirementOf(rc: Pick<RollCall, "id" | "requirement">, bill: Pick<Bill, "actions"> | undefined): "2/3" | "3/5" | null {
  const own = rc.requirement ?? null;
  if (own === "2/3" || own === "3/5") return own;
  if (own) return null; // the record says something else ("1/2"): no marker
  for (const a of bill?.actions ?? []) {
    if (a.rollcall_id !== rc.id) continue;
    const m = STATED_REQUIREMENT.exec(a.text ?? "");
    if (m) return m[1] as "2/3" | "3/5";
  }
  return null;
}

/** Is the measure's title usable as a headline subject (§4.2 step 5)? */
function hasTitle(bill: Bill | undefined, ai: AiTextRecord | null): boolean {
  if (!bill) return false;
  if (ai?.plain_title) return true;
  return !!bill.title_official && bill.title_official.length <= HEADLINE_TITLE_MAX;
}

/** The T-1 headline for a story's V5 kind, with an AI plain title as its subject when
 *  one is published (§4.4). Exported for the unit test. */
export function frontHeadline(c: Candidate, bill: Bill | undefined, ai: AiTextRecord | null,
  rc: RollCall | null): { headline: string; ai: AiTextRecord | null; phrase: string | null } {
  const s = c.story;
  const chamber = c.kind === "became_law" || c.kind === "vetoed" ? null : (rc?.chamber ?? null);
  const nomination = c.kind === "nomination" ? s.label : null;
  const voteRoll = c.kind === "became_law" || c.kind === "vetoed" ? null : rc;
  const plain = c.kind === "nomination" ? null : (ai?.plain_title ?? null);
  // A passage reads "passes House" here, the feed's own phrase for a passage: the feed
  // adds "in recorded vote" to tell a roll call from a voice vote in one list, and every
  // unit on this page is a roll call with its tally beside the headline.
  const phraseKind = c.kind === "roll_passed" ? "action_passed" : c.kind;
  const { headline } = headlineFor(phraseKind, chamber, bill, s.bill_id, nomination, voteRoll, plain);
  if (!plain || !ai) return { headline, ai: null, phrase: null };
  // What is left of the headline once the AI subject is taken out: the template's own
  // words, printed outside the AI wrapper.
  const at = headline.indexOf(plain);
  const phrase = at < 0 ? null : (headline.slice(0, at) + "{t}" + headline.slice(at + plain.length));
  return { headline, ai, phrase };
}

export function storyView(c: Candidate, opts: { titled?: boolean; tag?: PartyTag | null } = {}): StoryView {
  const s = c.story;
  const bill = s.bill_id ? getBill(s.bill_id) : undefined;
  const ai = s.bill_id ? aiTextFor(s.bill_id) : null;
  const rc = plateRoll(c);
  const fromBill = c.kind === "became_law" || c.kind === "vetoed";
  const head = frontHeadline(c, bill, ai, rc);

  let outcome: StoryView["outcome"];
  if (fromBill) {
    outcome = s.outcome
      ? { kind: s.outcome.kind, label: s.outcome.label }
      : { kind: "decided", label: c.kind === "became_law" ? "Became law" : "Vetoed" };
  } else {
    const o = rc ? rollOutcome(rc) : null;
    outcome = o ? { kind: o.kind, label: o.label } : { kind: "decided", label: rc?.result ?? "" };
  }

  let threshold: string | null = null;
  if (rc && !fromBill) {
    const dir = resultDirection(rc.result);
    const agrees = c.kind === "roll_passed" ? dir === "carried"
      : c.kind === "roll_failed" ? dir === "not_carried" : true;
    if (agrees) threshold = thresholdSentence(rc);
  }

  // Printed only where it explains the result: a vote that did not carry although more
  // voted Yes than No (T-3's own condition). On a vote that passed, or lost outright,
  // the words would be noise; the vote page states the requirement for every vote.
  const req = rc && !fromBill && resultDirection(rc.result) === "not_carried"
    && Number(rc.totals?.yea ?? 0) > Number(rc.totals?.nay ?? 0)
    ? requirementOf(rc, bill) : null;
  const requirement = req ? REQUIREMENT_WORDS[req] : null;
  const otherDay = !!rc && rc.date.slice(0, 10) !== s.date;

  // A roll-call story opens on its vote page; a law or a veto on the bill's page when
  // one is built, else on the official record (AD-9).
  const site = fromBill
    ? (s.bill_id && votedBillIds().has(s.bill_id) ? `/b/${s.bill_id}` : null)
    : (rc ? `/v/${rc.id}` : null);

  const bars = rc
    ? (["D", "R"] as const).map((p) => partyShare(rc, p)).filter((x): x is PartyShare => x !== null)
    : [];

  return {
    id: s.id,
    kind: c.kind,
    tier: c.tier,
    date: s.date,
    chamber: rc && !otherDay ? CHAMBER_WORD[rc.chamber] : null,
    headline: head.headline,
    ai: head.ai,
    ai_phrase: head.phrase,
    href: site,
    source_url: (fromBill ? bill?.source_url : rc?.source_url) ?? s.source_url,
    outcome,
    roll: rc,
    plate: rc ? {
      yea: Number(rc.totals?.yea ?? 0),
      nay: Number(rc.totals?.nay ?? 0),
      other_day: otherDay,
      source: fromBill ? "bill" : "roll",
      caption: captionFor(rc, s.date),
      requirement,
    } : null,
    bars,
    tag: opts.tag !== undefined ? opts.tag : (rc ? partyTag(rc) : null),
    threshold,
    no_roll: rc ? null : NO_ROLL_SHORT,
    stages: bill && (fromBill || c.kind === "veto_override") ? billStages(bill) : null,
    titled: opts.titled !== undefined ? opts.titled : hasTitle(bill, ai),
  };
}

// --- The page ----------------------------------------------------------------------------

export interface FrontPage {
  from: string;
  to: string;
  lead: StoryView | null;
  secondary: StoryView[];
  latest: StoryView[];
  bands: { key: BandKey; label: string; stories: StoryView[]; feature: boolean }[];
  rest: number;
  /** Roll calls shown by a unit, for the "your reps" data block. */
  rollIds: string[];
  /** Units in page order: lead, secondary, then each band. */
  units: StoryView[];
}

let _front: FrontPage | null = null;

/** The front page for the record as it stands. Memoized. */
export function frontPage(): FrontPage {
  if (_front) return _front;
  const to = recordDate();
  const from = addDays(to, -(FRONT_WINDOW_DAYS - 1));
  const stories = feedDays(from, to).flatMap((d) => d.stories);
  const voted = votedBillIds();
  const rolls = new Map<Candidate, RollCall | null>();
  const roll = (c: Candidate) => {
    if (!rolls.has(c)) rolls.set(c, plateRoll(c));
    return rolls.get(c)!;
  };
  const sel = selectFront(stories, {
    hasRoll: (id) => voted.has(id),
    titled: (c) => c.kind !== "nomination"
      && hasTitle(c.story.bill_id ? getBill(c.story.bill_id) : undefined, c.story.bill_id ? aiTextFor(c.story.bill_id) : null),
    tag: (c) => {
      const rc = roll(c);
      return rc ? partyTag(rc) : null;
    },
  });
  const views = new Map<Placed, StoryView>();
  const view = (c: Placed) => {
    let v = views.get(c);
    if (!v) { v = storyView(c, { titled: c.titled, tag: c.tag }); views.set(c, v); }
    return v;
  };
  const lead = sel.lead ? view(sel.lead) : null;
  const secondary = sel.secondary.map(view);
  const bands = sel.bands.map((b) => ({ key: b.key, label: BAND_LABEL[b.key], stories: b.stories.map(view), feature: b.feature }));
  const units = [...(lead ? [lead] : []), ...secondary, ...bands.flatMap((b) => b.stories)];
  _front = {
    from, to, lead, secondary,
    latest: sel.latest.map(view),
    bands,
    rest: sel.rest,
    rollIds: [...new Set(units.map((u) => u.roll?.id).filter((x): x is string => !!x))],
    units,
  };
  return _front;
}

// --- The words (IMPLEMENTATIONv5.md §5) --------------------------------------------------

/** The section links of the approved sketch; one is rendered only when its target is. */
export const SECTION_LINKS: readonly { href: string; label: string; band: BandKey | null }[] = [
  { href: "#top", label: "Top", band: null },
  { href: "#became-law", label: "Became law", band: "became-law" },
  { href: "#failed", label: "Failed", band: "failed" },
  { href: "#parties-split", label: "Parties split", band: "parties-split" },
  { href: "#your-representatives", label: "My reps", band: null },
];

/** "Everything else on the record, Dec 10 to Dec 23: 512 items". The direction's
 *  "this week" would be false for a 14-day count (AD-7), so the dates are printed. */
export function restLine(from: string, to: string, n: number): string {
  return `Everything else on the record, ${formatMonthDay(from)} to ${formatMonthDay(to)}: ${n.toLocaleString("en-US")} ${n === 1 ? "item" : "items"}`;
}
/** The lead when the window holds no story (AD-16). */
export function emptyLine(from: string, to: string): string {
  return `No recorded vote, new law or veto in the record from ${formatMonthDay(from)} to ${formatMonthDay(to)}.`;
}

// --- The rules as /methods prints them (rendered from here, never retyped) --------------

export const FRONT_RULE_INTRO =
  `The front page is built by a fixed rule from the last ${FRONT_WINDOW_DAYS} days of the official record. `
  + "Each measure appears once, under the first of these that applies, newest first within each:";
export const FRONT_TIERS: readonly { tier: FrontTier; text: string }[] = [
  { tier: 1, text: "It became law, was vetoed, or had a vote to override a veto, and had a recorded roll call at some stage." },
  { tier: 2, text: "It failed on a recorded roll call that resolved the measure." },
  { tier: 3, text: "It passed a chamber on a recorded roll call that resolved the measure." },
  { tier: 4, text: "It became law or was vetoed with no recorded vote." },
  { tier: 5, text: `A nomination was confirmed or rejected on a recorded roll call; the newest ${FRONT_NOMINATIONS_MAX === 2 ? "two" : FRONT_NOMINATIONS_MAX}.` },
];
export const FRONT_UNTITLED_RULE =
  "A measure with no short official title is not placed first or among the top stories while one with a title is available.";
/** The V4 sentence, unchanged: what the order never reads. */
export const FRONT_NOT_USED = LEAD_NOT_USED;

export const ROUTINE_RULE: readonly string[] = [
  "A story is shown for a recorded vote on passing a measure or overriding a veto, when that vote resolved the measure, and for a measure that became law or was vetoed.",
  "A vote on the rule for debating another bill is a procedural vote and gets no story.",
  `Everything else in the same ${FRONT_WINDOW_DAYS} days, including voice votes, unanimous consent, procedural votes and nominations after the newest ${FRONT_NOMINATIONS_MAX === 2 ? "two" : FRONT_NOMINATIONS_MAX}, is counted in one line that links to the Congress page.`,
  "The rule does not judge importance.",
];

/** When a story prints "Needed: two-thirds" (requirementOf, above). */
export const REQUIREMENT_RULE =
  "A story prints “Needed: two-thirds” or “Needed: three-fifths” for a vote that failed although more voted yes than no, "
  + "and only when the official record states what the vote needed: in the roll call's own record, or in the bill's official action line for that roll call.";
