// The congressional feed, V4 (IMPLEMENTATIONv4.md §3.2 D and H, §5.1 T-1 to T-3, §5.2;
// prompt §6 D; WP-4).
//
// One selector over two official records:
//   - bill actions, data/events/<month>.json (the chamber's or the Library of Congress's
//     own action line, verbatim), and
//   - roll calls, data/votes/ (question, recorded result, totals, official source).
// Nothing here is written by a model and nothing is a judgment. Every story is built
// from those records by the fixed rules below, and every story carries the official URL
// it rests on.
//
// STORY. One measure on one day: every action line and every roll call on the same bill
// on the same calendar day, grouped. A roll call with no bill is its own story, except
// that a cloture vote and the confirmation vote on the same nomination number
// ("PN1478") on one day are one story. Grouping by day (not by window) keeps a story
// identical in every view that contains its day, so a filter never rewrites it; the
// steps before that day are in the story's "Earlier steps" list, from the bill's own
// action timeline.
//
// ROLL CALL TO ACTION LINE. Only through the bill and the day, the rule lib/data.ts
// `resolvingRoll()` keeps for the same reason: a looser join (any roll on the bill,
// ever) would attach a procedural vote from weeks earlier to a passage line. A roll's
// outcome is `rollOutcome()` (lib/v4/outcome.ts, WP-2), its tally `tallyLine()` and its
// threshold sentence `thresholdSentence()` (lib/v4/requirements.ts). Nothing reads the
// counts to decide who won. The threshold sentence is printed under a story's passage or
// failure only when the roll's recorded direction agrees with the action line it sits
// beside (the agreement check of `marginOf()` in lib/data.ts).
//
// ORDER. Days newest first. Within a day, by the lead-story tier of §5.2 (R-LEAD), then
// by weight, then by the bill id (or roll id): a fixed order from the record. Party,
// sponsor, topic and vote closeness are not used.
//
// WEIGHT. Mechanical (§5.2 R-LEAD; prompt §6 D "do not present every event with
// identical visual importance"):
//   featured  the story has an R-LEAD tier (became law; a veto or a veto-override vote;
//             cleared both chambers; failed or passed a chamber on a recorded roll call
//             that resolved the measure; a nomination decided on a recorded roll call)
//   standard  a measure passed or failed with no roll call in the record (a voice vote,
//             unanimous consent), or was presented to the President's desk otherwise
//   compact   procedural recorded votes and every other floor step
// Bill introductions and committee referrals are not stories. They are counted per day
// (section H) and listed on the month pages.
//
// Erasable TypeScript only (no enums), like outcome.ts.
import {
  getAllVotes, getBill, getEventMonths, getEventsFile, votedBillIds,
  type Bill, type BillAction, type BillEvent, type Chamber, type RollCall,
} from "../data";
import { billLabel } from "../display";
import { motionMeaning, resolvesMeasure } from "../motions";
import type { Outcome, Story } from "./contracts";
import { isNominationQuestion, resultDirection, rollOutcome } from "./outcome";
import { tallyLine, thresholdSentence } from "./requirements";

// --- Action lines --------------------------------------------------------------------

/** What an action line records, from its own words and type (fixed rules, below). */
export type ActionClass =
  | "became_law" | "vetoed" | "presented" | "signed" | "cleared"
  | "passed" | "failed" | "calendared" | "introduced" | "committee" | "step";

/** The rules that class an action line, in the order they are tried. Rendered on
 *  /methods by WP-13 (§5.1 "every hand-written table is rendered in full"). */
export const ACTION_RULES: readonly { cls: ActionClass; rule: string }[] = [
  { cls: "became_law", rule: "The action type is BecameLaw, or the line begins “Became Public Law”." },
  { cls: "vetoed", rule: "The line begins “Vetoed by President”." },
  { cls: "signed", rule: "The line begins “Signed by President” (the same day's BecameLaw line carries the story)." },
  { cls: "presented", rule: "The line begins “Presented to President”." },
  { cls: "passed", rule: "The Library of Congress action code is 8000 (passed the House) or 17000 (passed the Senate), or the line begins “Passed/agreed to in House” or “Passed/agreed to in Senate”." },
  { cls: "failed", rule: "The Library of Congress action code is 9000 (failed in the House) or 18000 (failed in the Senate), or the line begins “Failed of passage/not agreed to in House” or “... in Senate”." },
  { cls: "cleared", rule: "A resolving-differences line in which one chamber agrees to the other's amendment." },
  { cls: "introduced", rule: "The action type is IntroReferral (introduced, submitted, received, referred)." },
  { cls: "committee", rule: "The action type is Committee." },
  { cls: "calendared", rule: "The action type is Calendars." },
  { cls: "step", rule: "Every other floor line, verbatim." },
];

// FIX-1 (IMPLEMENTATIONv5.md §3.2). The Library of Congress writes the passage action
// three ways ("Passed/agreed to in House: ...", "Passed House: ...", "Agreed to in
// House: ...") under one action code, so the code is read first and the wording is the
// fallback. 32000 and 34000 ("Passed House over veto", "Passed Senate over veto") are
// override votes, not passage, and are not listed.
const PASSED_CODE: Readonly<Record<string, Chamber>> = { "8000": "house", "17000": "senate" };
const FAILED_CODE: Readonly<Record<string, Chamber>> = { "9000": "house", "18000": "senate" };
const codeChamber = (code: string | null | undefined): Chamber | null =>
  code && Object.prototype.hasOwnProperty.call(PASSED_CODE, code) ? PASSED_CODE[code]
    : code && Object.prototype.hasOwnProperty.call(FAILED_CODE, code) ? FAILED_CODE[code]
      : null;

const CLEARED = /agreed to the (House|Senate) amendment|agree to the (House|Senate) amendment[^.]*\bAgreed to\b|concur in the (House|Senate) amendment[^.]*\bAgreed to\b/i;

export function actionClass(e: { type: string; text: string | null; action_code?: string | null }): ActionClass {
  const t = e.text ?? "";
  const code = e.action_code ?? "";
  if (e.type === "BecameLaw" || /^Became Public Law/i.test(t)) return "became_law";
  if (/^Vetoed by President/i.test(t)) return "vetoed";
  if (/^Signed by President/i.test(t)) return "signed";
  if (/^Presented to President/i.test(t)) return "presented";
  if (Object.prototype.hasOwnProperty.call(PASSED_CODE, code) || /^Passed\/agreed to in (House|Senate)/.test(t)) return "passed";
  if (Object.prototype.hasOwnProperty.call(FAILED_CODE, code) || /^Failed of passage\/not agreed to in (House|Senate)/.test(t)) return "failed";
  if ((e.type === "ResolvingDifferences" || e.type === "NotUsed") && CLEARED.test(t)) return "cleared";
  if (e.type === "IntroReferral") return "introduced";
  if (e.type === "Committee") return "committee";
  if (e.type === "Calendars") return "calendared";
  return "step";
}

/** The chamber an action line belongs to: the source system when it is a chamber's
 *  own log, else the chamber the Library of Congress line names. Null for the
 *  President's actions and lines that name no chamber. */
export function actionChamber(e: { source_system: string; text: string | null; action_code?: string | null }): Chamber | null {
  const t = e.text ?? "";
  // A passage or failure code names its chamber (FIX-1): "Passed House: ..." has no
  // "in House" for the wording rule below to find.
  const byCode = codeChamber(e.action_code);
  if (byCode) return byCode;
  if (/^President/i.test(t) || /President\.?$/.test(t)) return null;
  if (e.source_system.startsWith("House")) return "house";
  if (e.source_system === "Senate") return "senate";
  const m = /\bin (House|Senate)\b/.exec(t);
  if (m) return m[1] === "House" ? "house" : "senate";
  return null;
}

/** §3.2 D: voice votes and unanimous consent leave no roll call. Said only when the
 *  action line itself names the method. */
export function noRecordedVote(text: string | null): boolean {
  return /\b(voice vote|unanimous consent|without objection)\b/i.test(text ?? "");
}
export const NO_RECORDED_VOTE = "No recorded vote: there is no roll call for this step.";

// --- Record dates --------------------------------------------------------------------

const DAY = 24 * 3600 * 1000;
export function addDays(iso: string, n: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
}
/** Monday of the ISO week holding `iso` (weeks run Monday to Sunday). */
export function weekStart(iso: string): string {
  const dow = new Date(`${iso}T00:00:00Z`).getUTCDay(); // 0 Sunday
  return addDays(iso, -((dow + 6) % 7));
}
export function rollDay(rc: RollCall): string {
  return rc.date.slice(0, 10);
}

let _rolls: RollCall[] | null = null;
/** Federal roll calls, newest first. */
export function federalRolls(): RollCall[] {
  if (_rolls) return _rolls;
  _rolls = getAllVotes().map((v) => v.rollcall).filter((rc) => rc.jurisdiction === "us");
  _rolls.sort((a, b) => (a.date !== b.date ? (a.date < b.date ? 1 : -1) : a.id.localeCompare(b.id)));
  return _rolls;
}

/** The newest date in the record: the latest action line or roll call. Every window
 *  is measured back from here, never from the build clock (§3.2 C). */
let _recordDate: string | null = null;
export function recordDate(): string {
  if (_recordDate) return _recordDate;
  const months = getEventMonths();
  let d = "";
  if (months.length) {
    for (const e of getEventsFile(months[months.length - 1]).events) if (e.date > d) d = e.date;
  }
  const r = federalRolls()[0];
  if (r && rollDay(r) > d) d = rollDay(r);
  _recordDate = d;
  return d;
}

// --- Items and stories ---------------------------------------------------------------

/** One record line inside a story: an action line or a roll call. */
export interface FeedItem {
  id: string;
  date: string;
  chamber: Chamber | null;
  kind: "action" | "roll";
  /** The official words: the action line, or the roll call's question. Verbatim. */
  text: string;
  source_url: string;
  source_system: string;
  cls: ActionClass | null;
  roll: RollCall | null;
  outcome: Outcome | null;
  /** T-2, for a roll call. */
  tally: string | null;
  /** The ratified plain meaning of the question (lib/motions.ts, K-07), when listed. */
  meaning: string | null;
  resolves: boolean;
  nomination: boolean;
}

export type Weight = "featured" | "standard" | "compact";
export type LeadKind =
  | "became_law" | "vetoed" | "veto_override" | "presented" | "cleared"
  | "roll_failed" | "roll_passed" | "nomination"
  | "action_passed" | "action_failed" | "procedural_vote" | "steps";

export interface FeedStory extends Story {
  key: string;
  weight: Weight;
  lead_kind: LeadKind;
  /** The bill label ("H.R. 11236 (119th)"), or the nomination number. */
  label: string | null;
  /** The measure's official title when the headline uses its number instead. */
  title: string | null;
  /** The official line under the headline, verbatim. */
  official_text: string;
  /** §3.2 D: printed when the line names a voice vote or unanimous consent. */
  no_recorded_vote: boolean;
  /** The ratified plain meaning of the lead roll call's question. */
  meaning: string | null;
  /** The lead roll call's own text naming the nominee, when the record holds it. */
  vote_title: string | null;
  chambers: Chamber[];
  items: FeedItem[];
  /** Chambers in which a measure passed or failed in this story (scoreboard rule). */
  passed_in: Chamber[];
  failed_in: Chamber[];
  /** §3.2 D "Major votes": a passage or veto-override roll call that resolved the measure. */
  major: boolean;
  is_nomination: boolean;
  /** Holds a procedural recorded vote, or is made only of procedural steps. */
  procedural: boolean;
  /** The bill's own action lines before this day, newest first (the developing story). */
  earlier: BillAction[];
  earlier_total: number;
  /** Where the full record is: the bill page, or the bill on congress.gov. */
  record_href: string | null;
}

const NOMINATION = /\bPN\d+(?:-\d+)?\b/;

function rollItem(rc: RollCall): FeedItem {
  const outcome = rollOutcome(rc);
  const t = rc.totals ?? {};
  return {
    id: rc.id, date: rollDay(rc), chamber: rc.chamber, kind: "roll",
    text: rc.question, source_url: rc.source_url,
    source_system: rc.chamber === "house" ? "Clerk of the House" : "U.S. Senate",
    cls: null, roll: rc, outcome,
    tally: tallyLine({
      yea: Number(t.yea ?? 0), nay: Number(t.nay ?? 0),
      present: Number(t.present ?? 0), not_voting: Number(t.not_voting ?? 0),
    }),
    meaning: motionMeaning(rc.question)?.meaning ?? null,
    resolves: resolvesMeasure(rc.question),
    nomination: isNominationQuestion(rc.question) || rc.vote_class === "nomination",
  };
}

function actionItem(e: BillEvent): FeedItem {
  return {
    id: e.id, date: e.date, chamber: actionChamber(e), kind: "action",
    text: e.text ?? "", source_url: e.source_url, source_system: e.source_system,
    cls: actionClass(e), roll: null, outcome: null, tally: null, meaning: null,
    resolves: false, nomination: false,
  };
}

const CHAMBER_WORD: Record<Chamber, string> = { house: "House", senate: "Senate" };
const RESOLUTION_TYPES = new Set(["hres", "sres", "hconres", "sconres"]);

/** T-1 event phrases, keyed by what the story's lead line records. `{chamber}` is the
 *  chamber's name. Rendered on /methods by WP-13. */
export const EVENT_PHRASES: Readonly<Record<LeadKind, string>> = {
  became_law: "becomes law",
  vetoed: "is vetoed by the President",
  veto_override: "faces a veto-override vote in the {chamber}",
  presented: "is presented to the President",
  cleared: "clears both chambers",
  roll_failed: "fails in {chamber} vote",
  roll_passed: "passes {chamber} in recorded vote",
  nomination: "{chamber} vote on nomination",
  action_passed: "passes {chamber}",
  action_failed: "fails in {chamber}",
  procedural_vote: ": procedural vote in the {chamber}",
  steps: ": floor action in the {chamber}",
};
/** For simple and concurrent resolutions the chamber's word is "agreed to". */
const RESOLUTION_PHRASES: Partial<Record<LeadKind, string>> = {
  roll_passed: "agreed to in {chamber} vote",
  action_passed: "agreed to in {chamber}",
  roll_failed: "rejected in {chamber} vote",
  action_failed: "not agreed to in {chamber}",
};

/** Titles longer than this lead with the bill number; the title sits under it. */
export const HEADLINE_TITLE_MAX = 90;

/** A veto-override vote is headed by its result (V5, IMPLEMENTATIONv5.md §4.4, AD-21),
 *  in the words the V4 hero used (lib/v4/stories.ts EVENT_PHRASES): "faces a
 *  veto-override vote" does not say what the vote decided. `{c}` chamber, `{t}` subject. */
export const OVERRIDE_PHRASES = {
  carried: "{c} votes to override veto of {t}",
  not_carried: "Veto of {t} stands after {c} vote",
} as const;

const NOMINATION_ALL = /\bPN\d+(?:-\d+)?\b/g;

/** T-1. Exported for the V5 front page (lib/v5/front.ts), which heads a story by the
 *  same rule. `subject` replaces the official title as the headline's subject (an AI
 *  plain title, §6.2); the official title is then returned as `title`. */
export function headlineFor(kind: LeadKind, chamber: Chamber | null, bill: Bill | undefined,
  billId: string | null, nomination: string | null, rc: RollCall | null,
  subject?: string | null): { headline: string; title: string | null } {
  const word = chamber ? CHAMBER_WORD[chamber] : "";
  const phraseFor = (k: LeadKind) => {
    const type = bill?.type ?? (billId ? /^[a-z]+/.exec(billId)?.[0] : null) ?? "";
    const p = (RESOLUTION_TYPES.has(type) && RESOLUTION_PHRASES[k]) || EVENT_PHRASES[k];
    return word ? p.replace("{chamber}", word) : p.replace(/\s*(in the |in )?\{chamber\}/, "");
  };
  const join = (lead: string, phrase: string) => `${lead}${phrase.startsWith(":") ? "" : " "}${phrase}`;
  if (kind === "nomination") {
    // "confirms" and "rejects" only for the vote on the nomination itself; a cloture
    // vote on a nomination is a procedural vote on it.
    const onIt = rc && isNominationQuestion(rc.question);
    const dir = rc ? resultDirection(rc.result) : null;
    const verb = onIt && dir === "carried" ? "confirms" : onIt && dir === "not_carried" ? "rejects" : null;
    // One vote on several nominations is headed by their count, not by the first
    // number in the list (V5 §4.4, AD-13).
    const named = rc ? new Set(rc.question.match(NOMINATION_ALL) ?? []).size : 0;
    if (verb && named > 1) return { headline: `${word} ${verb} ${named} nominations`, title: null };
    return {
      headline: verb ? `${word} ${verb} nomination ${nomination ?? ""}`.trim()
        : `${word} procedural vote on nomination ${nomination ?? ""}`.trim(),
      title: null,
    };
  }
  if (!billId) {
    // A roll call on no measure: the chamber's own question.
    return { headline: `${word} vote: ${rc?.question ?? ""}`.trim(), title: null };
  }
  const official = bill?.title_official ?? null;
  const label = billLabel(billId).replace(/ \(\d+th\)$/, "");
  const short = !!official && official.length <= HEADLINE_TITLE_MAX;
  const lead = subject || (short ? official! : label);
  const title = subject ? official : (short ? null : official);
  if (kind === "veto_override" && rc && word) {
    const dir = resultDirection(rc.result);
    if (dir === "carried" || dir === "not_carried") {
      return { headline: OVERRIDE_PHRASES[dir].replace("{c}", word).replace("{t}", lead), title };
    }
  }
  return { headline: join(lead, phraseFor(kind)), title };
}

/** Group one day's items into stories. */
function buildStories(day: string, actions: BillEvent[], rolls: RollCall[]): FeedStory[] {
  const groups = new Map<string, { billId: string | null; nom: string | null; items: FeedItem[] }>();
  const add = (key: string, billId: string | null, nom: string | null, it: FeedItem) => {
    let g = groups.get(key);
    if (!g) { g = { billId, nom, items: [] }; groups.set(key, g); }
    g.items.push(it);
  };
  for (const e of actions) {
    const it = actionItem(e);
    if (it.cls === "introduced" || it.cls === "committee") continue;
    add(`b:${e.bill_id}`, e.bill_id, null, it);
  }
  for (const rc of rolls) {
    const it = rollItem(rc);
    if (rc.bill_id) { add(`b:${rc.bill_id}`, rc.bill_id, null, it); continue; }
    const nom = NOMINATION.exec(rc.question)?.[0] ?? null;
    if (nom) add(`n:${nom}`, null, nom, it);
    else add(`r:${rc.id}`, null, null, it);
  }

  const stories: FeedStory[] = [];
  for (const [gkey, g] of groups) {
    const items = g.items;
    // Roll calls first (newest first by time), then action lines in the record's order.
    items.sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "roll" ? -1 : 1;
      if (a.kind === "roll") return a.roll!.date < b.roll!.date ? 1 : a.roll!.date > b.roll!.date ? -1 : 0;
      return 0;
    });
    const rollsIn = items.filter((i) => i.kind === "roll");
    const acts = items.filter((i) => i.kind === "action");
    const has = (c: ActionClass) => acts.find((a) => a.cls === c);
    const measureRoll = (k: "passed" | "failed") =>
      rollsIn.find((r) => !r.nomination && r.resolves && r.outcome?.kind === k);
    const overrideRoll = rollsIn.find((r) => motionMeaning(r.text)?.kind === "veto_override" || r.roll?.vote_class === "veto_override");
    const nomRoll = rollsIn.find((r) => r.nomination && isNominationQuestion(r.text) && (r.outcome?.kind === "passed" || r.outcome?.kind === "failed"));

    // R-LEAD tiers (§5.2), then the weight.
    let tier: Story["tier"] = null;
    let kind: LeadKind;
    let lead: FeedItem;
    if (has("became_law")) {
      tier = 1; kind = "became_law";
      lead = acts.find((a) => a.cls === "became_law" && /^Became Public Law/i.test(a.text)) ?? has("became_law")!;
    }
    else if (has("vetoed")) { tier = 2; kind = "vetoed"; lead = has("vetoed")!; }
    else if (overrideRoll) { tier = 2; kind = "veto_override"; lead = overrideRoll; }
    else if (has("presented")) { tier = 3; kind = "presented"; lead = has("presented")!; }
    else if (has("cleared")) { tier = 3; kind = "cleared"; lead = has("cleared")!; }
    else if (measureRoll("failed")) { tier = 4; kind = "roll_failed"; lead = measureRoll("failed")!; }
    else if (measureRoll("passed")) { tier = 5; kind = "roll_passed"; lead = measureRoll("passed")!; }
    else if (nomRoll) { tier = 6; kind = "nomination"; lead = nomRoll; }
    else if (has("failed")) { kind = "action_failed"; lead = has("failed")!; }
    else if (has("passed")) { kind = "action_passed"; lead = has("passed")!; }
    else if (rollsIn.length) {
      lead = rollsIn[0];
      kind = g.nom || rollsIn.some((r) => r.nomination) ? "nomination" : "procedural_vote";
    } else { kind = "steps"; lead = acts[0]; }
    const weight: Weight = tier !== null ? "featured"
      : kind === "action_passed" || kind === "action_failed" ? "standard" : "compact";

    // The passage or failure line for a roll-call story is the action line of the
    // same direction, when there is one (it names the chamber's own procedure).
    const bill = g.billId ? getBill(g.billId) : undefined;
    const leadChamber = lead.chamber
      ?? items.find((i) => i.chamber)?.chamber ?? null;
    const { headline, title } = headlineFor(kind, leadChamber, bill, g.billId, g.nom, lead.roll);
    const leadRoll = lead.kind === "roll" ? lead.roll : (rollsIn.find((r) => r.resolves && !r.nomination)?.roll ?? null);
    const officialLine = kind === "roll_passed" ? (has("passed")?.text ?? lead.text)
      : kind === "roll_failed" ? (has("failed")?.text ?? lead.text)
      : lead.text;

    // T-3, only when the roll's recorded direction agrees with the story's outcome.
    let threshold: string | null = null;
    if (leadRoll && (kind === "roll_passed" || kind === "roll_failed")) {
      const want = kind === "roll_passed" ? "carried" : "not_carried";
      if (resultDirection(leadRoll.result) === want) threshold = thresholdSentence(leadRoll);
    } else if (leadRoll && (kind === "nomination" || kind === "veto_override")) {
      threshold = thresholdSentence(leadRoll);
    }

    const passedIn = new Set<Chamber>();
    const failedIn = new Set<Chamber>();
    if (g.billId) {
      for (const a of acts) {
        if (a.cls === "passed" && a.chamber) passedIn.add(a.chamber);
        if (a.cls === "failed" && a.chamber) failedIn.add(a.chamber);
      }
      for (const r of rollsIn) {
        if (r.nomination || !r.resolves || !r.chamber) continue;
        if (r.outcome?.kind === "passed") passedIn.add(r.chamber);
        if (r.outcome?.kind === "failed") failedIn.add(r.chamber);
      }
    }
    const chambers = [...new Set(items.map((i) => i.chamber).filter((c): c is Chamber => !!c))].sort();
    const proceduralRoll = rollsIn.some((r) => !r.resolves && !r.nomination);

    // The developing story: the bill's own action lines before this day.
    const before = (bill?.actions ?? []).filter((a) => a.date < day);
    const billHref = g.billId
      ? (bill && votedBillIds().has(g.billId) ? `/b/${g.billId}` : (bill?.source_url ?? acts[0]?.source_url ?? null))
      : null;

    stories.push({
      id: `${day}--${gkey.replace(/[^A-Za-z0-9-]/g, "-")}`,
      key: gkey,
      chamber: chambers.length === 2 ? "both" : (chambers[0] ?? leadChamber ?? "both"),
      tier, date: day, bill_id: g.billId, roll_id: leadRoll?.id ?? null,
      outcome: lead.kind === "roll" ? lead.outcome : actionOutcome(lead, RESOLUTION_TYPES.has(bill?.type ?? "")),
      headline,
      tally: leadRoll ? {
        yea: Number(leadRoll.totals?.yea ?? 0), nay: Number(leadRoll.totals?.nay ?? 0),
        present: Number(leadRoll.totals?.present ?? 0), not_voting: Number(leadRoll.totals?.not_voting ?? 0),
      } : null,
      threshold_sentence: threshold,
      source_url: lead.source_url,
      href: leadRoll ? `/v/${leadRoll.id}` : billHref,
      portrait_member: null,
      weight, lead_kind: kind,
      label: g.billId ? billLabel(g.billId) : g.nom,
      title,
      official_text: officialLine,
      no_recorded_vote: lead.kind === "action" && (kind === "action_passed" || kind === "action_failed") && noRecordedVote(officialLine),
      meaning: lead.kind === "roll" ? lead.meaning : null,
      vote_title: leadRoll?.vote_title ?? null,
      chambers,
      items,
      passed_in: [...passedIn].sort(),
      failed_in: [...failedIn].sort(),
      major: rollsIn.some((r) => (r.roll?.vote_class === "passage" || r.roll?.vote_class === "veto_override") && r.resolves),
      is_nomination: g.nom !== null || rollsIn.some((r) => r.nomination),
      procedural: proceduralRoll || weight === "compact",
      earlier: before.slice(0, EARLIER_MAX),
      earlier_total: before.length,
      record_href: billHref,
    });
  }

  const W: Record<Weight, number> = { featured: 0, standard: 1, compact: 2 };
  stories.sort((a, b) =>
    (a.tier ?? 9) - (b.tier ?? 9) || W[a.weight] - W[b.weight] || a.key.localeCompare(b.key));
  return stories;
}

/** How many earlier steps a story lists before pointing to the full record. */
export const EARLIER_MAX = 6;

/** An action line's outcome mark: the chamber's own words, never a count. Passed and
 *  failed lines resolve the measure (they are the chamber's final word on it). */
function actionOutcome(it: FeedItem, resolution: boolean): Outcome | null {
  const label = (s: string) => ({ kind: "passed" as const, label: s, source_text: it.text, resolves_measure: true });
  switch (it.cls) {
    case "became_law": return label("Became law");
    case "passed": return label(resolution ? "Agreed to" : "Passed");
    case "failed": return { kind: "failed", label: resolution ? "Not agreed to" : "Failed", source_text: it.text, resolves_measure: true };
    case "presented": return { kind: "decided", label: "Presented to President", source_text: it.text, resolves_measure: false };
    case "vetoed": return { kind: "decided", label: "Vetoed", source_text: it.text, resolves_measure: false };
    case "cleared": return { kind: "decided", label: "Agreed to other chamber's text", source_text: it.text, resolves_measure: false };
    case "calendared": return { kind: "pending", label: "Placed on a calendar", source_text: it.text, resolves_measure: false };
    default: return null;
  }
}


// --- Days ----------------------------------------------------------------------------

/** One day of the record: its stories and the counts of what is not a story. */
export interface FeedDay {
  date: string;
  stories: FeedStory[];
  /** Distinct measures introduced or submitted that day (lines beginning
   *  "Introduced in" or "Submitted in"). */
  introduced: { bill_id: string; source_url: string; has_page: boolean; chamber: Chamber | null }[];
  /** Committee action lines that day (not stories). */
  committee_lines: number;
}

let _byMonth = new Map<string, BillEvent[]>();
function monthEvents(month: string): BillEvent[] {
  let ev = _byMonth.get(month);
  if (!ev) {
    ev = getEventMonths().includes(month) ? getEventsFile(month).events : [];
    _byMonth.set(month, ev);
  }
  return ev;
}

/** Every day from `from` to `to` inclusive that holds any record, newest first. */
export function feedDays(from: string, to: string): FeedDay[] {
  const months = new Set<string>();
  for (let d = from; d <= to; d = addDays(d, 1)) months.add(d.slice(0, 7));
  const byDay = new Map<string, BillEvent[]>();
  for (const m of months) {
    for (const e of monthEvents(m)) {
      if (e.date < from || e.date > to) continue;
      let l = byDay.get(e.date);
      if (!l) { l = []; byDay.set(e.date, l); }
      l.push(e);
    }
  }
  const rollsByDay = new Map<string, RollCall[]>();
  for (const rc of federalRolls()) {
    const d = rollDay(rc);
    if (d < from || d > to) continue;
    let l = rollsByDay.get(d);
    if (!l) { l = []; rollsByDay.set(d, l); }
    l.push(rc);
  }
  const days = [...new Set([...byDay.keys(), ...rollsByDay.keys()])].sort().reverse();
  return days.map((date) => {
    const events = byDay.get(date) ?? [];
    const intro = new Map<string, FeedDay["introduced"][number]>();
    let committee = 0;
    for (const e of events) {
      if (e.type === "Committee") committee++;
      if (/^(Introduced|Submitted) in (House|Senate)/.test(e.text ?? "") && !intro.has(e.bill_id)) {
        intro.set(e.bill_id, { bill_id: e.bill_id, source_url: e.source_url, has_page: e.has_page, chamber: actionChamber(e) });
      }
    }
    return {
      date,
      stories: buildStories(date, events, rollsByDay.get(date) ?? []),
      introduced: [...intro.values()].sort((a, b) => a.bill_id.localeCompare(b.bill_id)),
      committee_lines: committee,
    };
  });
}

/** The days of one calendar month ("2026-12"). */
export function monthDays(month: string): FeedDay[] {
  const [y, m] = month.split("-").map(Number);
  const next = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
  return feedDays(`${month}-01`, addDays(next, -1));
}

// --- Windows -------------------------------------------------------------------------

/** The views of prompt §6 D, anchored on the record date. Labels print dates; the
 *  feed script swaps in "Today" and "Yesterday" only when the reader's own date makes
 *  them true (§3.2 C). */
export interface FeedWindow { key: "d0" | "d1" | "7"; from: string; to: string }
export function feedWindows(): FeedWindow[] {
  const d0 = recordDate();
  return [
    { key: "d0", from: d0, to: d0 },
    { key: "d1", from: addDays(d0, -1), to: addDays(d0, -1) },
    { key: "7", from: addDays(d0, -6), to: d0 },
  ];
}

/** The days /congress carries: the record's latest 7 days (§8.4 performance gate,
 *  2026-12-17). Earlier days are on the month pages. */
export function congressWindow(): FeedWindow {
  return feedWindows().find((w) => w.key === "7")!;
}

/** Every month with an events file, newest first, for the month pages. */
export function feedMonths(): string[] {
  return [...getEventMonths()].reverse();
}
