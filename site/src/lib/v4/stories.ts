// Lead stories for the homepage hero, V4 (IMPLEMENTATIONv4.md §5.2 R-LEAD, §5.1 T-1
// to T-3; WP-3).
//
// R-LEAD is a published, mechanical rule. Nothing here judges newsworthiness: no
// party, sponsor, topic, closeness of a vote or "public impact" enters the choice.
// The record carries no measure of impact, and /methods#lead-stories says so.
//
//   Window     the 7 days of the record ending on the record date (the date of
//              data/manifest.json `generated_at`, the same date the status strip
//              prints as "Record updated"), widened to 14 days when 7 give fewer
//              than 4 stories. Never the build clock: the build is byte-stable.
//   Candidates measure-resolving floor events in the window, from the official
//              record only (bill actions in data/events/, roll calls in data/votes/).
//   Order      LEAD_TIERS below, tier 1 first; within a tier newest first, then
//              the bill id (a nomination: the roll call id).
//   One story per measure: a measure that qualifies more than once keeps its
//              highest tier, and within it its newest event.
//   Limits     at most 6 slides, at most 2 of them nominations. Fewer qualify:
//              fewer show. None: the hero says so. Nothing is padded.
//
// Text is template text (§5.1), never AI: the headline is T-1 (a subject from the
// official title plus a fixed event phrase), the sentence is T-3 when the record
// carries the requirement, else the ratified plain meaning of the question voted on
// (K-07, lib/motions.ts), else the official action line quoted verbatim. Outcome
// marks come from lib/v4/outcome.ts (WP-2), tallies from lib/v4/requirements.ts
// (WP-2); nothing reads a winner from the counts.
//
// Every table that decides anything is exported, so /methods can render it in full
// from this module (§5.1 last line; the /methods page is WP-13's).
import type { Outcome, Story } from "./contracts.ts";
import { rollOutcome, resultDirection, isNominationQuestion } from "./outcome.ts";
import { thresholdSentence, tallyLine } from "./requirements.ts";
import { motionMeaning, resolvesMeasure } from "../motions.ts";

// --- The rule, as data -----------------------------------------------------------

export const LEAD_WINDOW_DAYS = 7;
export const LEAD_WIDE_WINDOW_DAYS = 14;
export const LEAD_MIN_STORIES = 4;
export const LEAD_MAX_SLIDES = 6;
export const LEAD_MAX_NOMINATIONS = 2;

export type LeadTier = 1 | 2 | 3 | 4 | 5 | 6;

/** R-LEAD's six tiers, in order, each with the record it is read from. */
export const LEAD_TIERS: readonly { tier: LeadTier; name: string; from: string }[] = [
  { tier: 1, name: "Became law", from: "A bill action of type BecameLaw (\"Became Public Law No: ...\", \"Became Private Law No: ...\")." },
  { tier: 2, name: "A veto, or a vote to override one", from: "A bill action \"Vetoed by President.\" or \"Pocket Vetoed by President.\"; or a roll call on overriding a veto, whatever its result." },
  { tier: 3, name: "Cleared both chambers", from: "A bill action \"Presented to President.\", or a bill action in CLEARED_LINES (one chamber agreeing, without further amendment, to the other chamber's amendment)." },
  { tier: 4, name: "Failed on a recorded roll call that resolved the measure", from: "A roll call whose question resolves the measure (lib/motions.ts) and whose recorded result did not carry (lib/v4/outcome.ts)." },
  { tier: 5, name: "Passed a chamber on a recorded roll call that resolved the measure", from: "A roll call whose question resolves the measure and whose recorded result carried." },
  { tier: 6, name: "A nomination confirmed or rejected on a recorded roll call", from: "A roll call on the nomination itself (\"On the Nomination ...\"), not cloture on one." },
];

/** What R-LEAD does not use, in the words /methods#lead-stories prints. */
export const LEAD_NOT_USED =
  "Party, sponsor, topic, how close a vote was, and \"public impact\" are not used. " +
  "The record carries no measure of impact.";

/** Tier 3, "differences resolved": the action lines that mean one chamber agreed to
 *  the other chamber's last amendment without amending it again, so both chambers
 *  have now passed the same text. Closed list, matched against the official action
 *  text; anything not listed is not read as clearing (a motion being made, a
 *  conference being requested, an amendment "with an amendment" are not). */
export const CLEARED_LINES: readonly { test: RegExp; example: string }[] = [
  {
    test: /^Senate agreed\b.*\bto (the )?House [Aa]mendments?\b/,
    example: "Senate agreed to the House amendment to S. 4631 by Unanimous Consent.",
  },
  {
    test: /^On motion that the House (suspend the rules and )?agree to the Senate [Aa]mendments?\b.*\bAgreed to\b/,
    example: "On motion that the House suspend the rules and agree to the Senate amendment Agreed to by voice vote.",
  },
];

/** Never read as clearing, even if a CLEARED_LINES pattern matched. */
const NOT_CLEARED = /with an amendment|with amendments|disagree|request a conference|instruct/i;

/** The kinds of story the event phrase table is keyed by. */
export type StoryKind =
  | "became_law" | "vetoed" | "override_carried" | "override_not_carried"
  | "presented" | "cleared"
  | "failed" | "passed" | "resolution_agreed" | "concur_carried" | "concur_not_carried"
  | "conference_adopted" | "conference_rejected"
  | "nomination_confirmed" | "nomination_rejected";

/** T-1 event phrases, one fixed line per kind. `{t}` is the subject (the official
 *  title, or the measure number when the title is long), `{c}` the chamber. */
export const EVENT_PHRASES: Readonly<Record<StoryKind, string>> = {
  became_law: "{t} becomes law",
  vetoed: "{t} is vetoed",
  override_carried: "{c} votes to override veto of {t}",
  override_not_carried: "Veto of {t} stands after {c} vote",
  presented: "{t} goes to the President",
  cleared: "{t} passes both chambers",
  failed: "{t} fails in {c} vote",
  passed: "{t} passes {c}",
  resolution_agreed: "{t} is agreed to in {c}",
  concur_carried: "{c} votes to accept changes to {t}",
  concur_not_carried: "{c} votes against accepting changes to {t}",
  conference_adopted: "{c} adopts negotiated version of {t}",
  conference_rejected: "{c} rejects negotiated version of {t}",
  nomination_confirmed: "{c} confirms nomination {t}",
  nomination_rejected: "{c} rejects nomination {t}",
};

/** A title longer than this is not used as the headline subject; the measure
 *  number is, and the title is shown in full beneath it. */
export const HEADLINE_TITLE_MAX = 90;

/** The printed outcome for stories that are not a roll call (§4.4: "Became law" is
 *  a passed result; a veto and a presentment are not a vote result). */
export const EVENT_OUTCOMES: Readonly<Record<"became_law" | "vetoed" | "presented" | "cleared", Outcome>> = {
  became_law: { kind: "passed", label: "Became law", source_text: "BecameLaw", resolves_measure: true },
  vetoed: { kind: "decided", label: "Vetoed", source_text: "Vetoed by President.", resolves_measure: true },
  presented: { kind: "passed", label: "Passed both chambers", source_text: "Presented to President.", resolves_measure: true },
  cleared: { kind: "passed", label: "Passed both chambers", source_text: "resolving differences", resolves_measure: true },
};

/** The §3.2 D line for a step taken with no recorded vote. */
export const NO_ROLL_LINE = "No recorded vote: there is no roll call for this step.";

// --- Inputs (shapes from lib/data.ts, kept structural so this module is pure) -----

export interface StoryEventIn {
  id: string; bill_id: string; date: string; text: string | null; type: string;
  action_code: string | null; rollcall_id: string | null; source_url: string; has_page: boolean;
}
export interface StoryRollIn {
  id: string; chamber: "house" | "senate"; date: string; question: string; vote_class: string;
  bill_id: string | null; result: string; totals: Record<string, number>; source_url: string;
  requirement?: string | null;
}
export interface StoryBillIn {
  id: string; type: string; number: number; title_official: string; sponsor_id: string | null;
}
export interface StoryMemberIn {
  id: string; name: string; party: string; state: string; district: number | null;
  chamber: "house" | "senate";
}

export interface LeadInput {
  /** YYYY-MM-DD, the record date. */
  recordDate: string;
  events: StoryEventIn[];
  rolls: StoryRollIn[];
  bill: (id: string) => StoryBillIn | undefined;
  member: (id: string) => StoryMemberIn | undefined;
  /** True when /b/<id> is built (lib/data.ts votedBillIds()). */
  hasPage: (billId: string) => boolean;
  /** Delegates and the Resident Commissioner (non-voting House members). */
  isDelegate?: (memberId: string) => boolean;
}

// --- Output -------------------------------------------------------------------

export interface StorySponsor {
  id: string;
  name: string;
  /** "Representative, R-TX" / "Senator, D-MI" / "Delegate, D-DC". */
  role: string;
}

/** A lead story: the shared Story contract plus what the hero prints. */
export interface LeadStory extends Story {
  tier: LeadTier;
  kind: StoryKind;
  /** The headline subject: the official title, or the measure number. */
  subject: string;
  /** "H.R. 1520", or the nomination number; null when neither applies. */
  measure_label: string | null;
  /** The full official title, printed under the headline when the subject is the
   *  measure number (the title was too long to be the headline). */
  official_title: string | null;
  /** "House", "Senate", "House and Senate", "President". */
  where: string;
  /** Where the action happened, for matching a landscape photograph (§5.2 (b)). */
  place: "house" | "senate" | "president" | null;
  sentence: { text: string; from: "threshold" | "motion" | "action" } | null;
  /** A status line for a story with no tally. */
  status: string | null;
  sponsor: StorySponsor | null;
  /** Who publishes source_url: "Clerk of the House", "U.S. Senate", "congress.gov". */
  source_publisher: string;
  /** The tally as text (T-2), when there is a tally. */
  tally_line: string | null;
}

export interface LeadResult {
  stories: LeadStory[];
  /** The window actually used. */
  from: string;
  to: string;
  days: number;
  /** Stories that qualified before the slide limits. */
  qualified: number;
}

// --- Helpers -----------------------------------------------------------------------

const BILL_TYPE_LABEL: Record<string, string> = {
  hr: "H.R.", s: "S.", hres: "H.Res.", sres: "S.Res.",
  hjres: "H.J.Res.", sjres: "S.J.Res.", hconres: "H.Con.Res.", sconres: "S.Con.Res.",
};
const SIMPLE_OR_CONCURRENT = new Set(["hres", "sres", "hconres", "sconres"]);

export function measureLabel(bill: { type: string; number: number }): string {
  return `${BILL_TYPE_LABEL[bill.type] ?? bill.type.toUpperCase()} ${bill.number}`;
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function publisherOf(url: string): string {
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    return "the official record";
  }
  if (host.endsWith("house.gov")) return "Clerk of the House";
  if (host.endsWith("senate.gov")) return "U.S. Senate";
  if (host.endsWith("congress.gov")) return "congress.gov";
  return host;
}

function chamberWord(c: "house" | "senate"): string {
  return c === "house" ? "House" : "Senate";
}

function fill(kind: StoryKind, subject: string, chamber: string): string {
  return EVENT_PHRASES[kind].replace("{t}", subject).replace("{c}", chamber);
}

/** The first sentence of the ratified motion meaning (K-07), or null. */
function meaningSentence(question: string, title: string | null): string | null {
  const m = motionMeaning(question, title);
  if (!m || !m.meaning) return null;
  const first = m.meaning.split(/(?<=\.)\s+(?=[A-Z])/)[0];
  return first || null;
}

/** The official action line as printed on a slide: the record's words, with only
 *  the Congressional Record page citations in parentheses left off ("(CR S6132)",
 *  "(consideration: CR H7198-7199)"). The full line is on the linked record. */
export function actionLine(text: string): string {
  return text.replace(/\s*\((?:consideration|text|CR)\b[^)]*\)/g, "").trim();
}

export function sponsorOf(
  bill: StoryBillIn | undefined,
  member: (id: string) => StoryMemberIn | undefined,
  isDelegate?: (id: string) => boolean,
): StorySponsor | null {
  if (!bill?.sponsor_id) return null;
  const m = member(bill.sponsor_id);
  if (!m) return null;
  const word = m.chamber === "senate" ? "Senator" : isDelegate?.(m.id) ? "Delegate" : "Representative";
  return { id: m.id, name: m.name, role: `${word}, ${m.party}-${m.state}` };
}

export function isCleared(text: string | null): boolean {
  if (!text || NOT_CLEARED.test(text)) return false;
  return CLEARED_LINES.some((l) => l.test.test(text));
}

interface Candidate {
  key: string;
  tier: LeadTier;
  kind: StoryKind;
  date: string;
  sortId: string;
  event?: StoryEventIn;
  roll?: StoryRollIn;
  /** Prefer this one among same-tier, same-date candidates for one measure. */
  rank: number;
}

/** Candidates from bill actions: tiers 1, 2 (veto) and 3. */
function eventCandidates(events: StoryEventIn[]): Candidate[] {
  const out: Candidate[] = [];
  for (const e of events) {
    const text = e.text ?? "";
    let tier: LeadTier | null = null;
    let kind: StoryKind | null = null;
    let rank = 0;
    if (e.type === "BecameLaw") {
      tier = 1; kind = "became_law";
      rank = /^Became (Public|Private) Law/.test(text) ? 1 : 0;
    } else if (/^(Pocket )?Vetoed by President/.test(text)) {
      tier = 2; kind = "vetoed";
    } else if (e.action_code === "28000" || text.startsWith("Presented to President")) {
      tier = 3; kind = "presented";
    } else if (isCleared(text)) {
      tier = 3; kind = "cleared"; rank = 1;
    }
    if (tier === null || kind === null) continue;
    out.push({ key: e.bill_id, tier, kind, date: e.date.slice(0, 10), sortId: e.bill_id, event: e, rank });
  }
  return out;
}

/** Candidates from roll calls: tiers 2 (override), 4, 5 and 6. */
function rollCandidates(rolls: StoryRollIn[]): Candidate[] {
  const out: Candidate[] = [];
  for (const rc of rolls) {
    const dir = resultDirection(rc.result);
    if (dir === null || dir === "neither") continue;
    const meaning = motionMeaning(rc.question);
    const date = rc.date.slice(0, 10);
    if (isNominationQuestion(rc.question)) {
      out.push({
        key: `nomination:${rc.id}`, tier: 6,
        kind: dir === "carried" ? "nomination_confirmed" : "nomination_rejected",
        date, sortId: rc.id, roll: rc, rank: 0,
      });
      continue;
    }
    if (!rc.bill_id || !resolvesMeasure(rc.question)) continue;
    const carried = dir === "carried";
    let tier: LeadTier = carried ? 5 : 4;
    let kind: StoryKind;
    if (meaning?.kind === "veto_override" || rc.vote_class === "veto_override") {
      tier = 2;
      kind = carried ? "override_carried" : "override_not_carried";
    } else if (meaning?.kind === "concur") {
      kind = carried ? "concur_carried" : "concur_not_carried";
    } else if (meaning?.kind === "conference_report") {
      kind = carried ? "conference_adopted" : "conference_rejected";
    } else if (carried) {
      kind = "passed";
    } else {
      kind = "failed";
    }
    out.push({ key: rc.bill_id, tier, kind, date, sortId: rc.bill_id, roll: rc, rank: 0 });
  }
  return out;
}

function better(a: Candidate, b: Candidate): Candidate {
  if (a.tier !== b.tier) return a.tier < b.tier ? a : b;
  if (a.date !== b.date) return a.date > b.date ? a : b;
  if (a.rank !== b.rank) return a.rank > b.rank ? a : b;
  return a;
}

function order(a: Candidate, b: Candidate): number {
  if (a.tier !== b.tier) return a.tier - b.tier;
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return a.sortId.localeCompare(b.sortId);
}

function inWindow(input: LeadInput, from: string, to: string): Candidate[] {
  const events = input.events.filter((e) => e.date.slice(0, 10) >= from && e.date.slice(0, 10) <= to);
  const rolls = input.rolls.filter((r) => r.date.slice(0, 10) >= from && r.date.slice(0, 10) <= to);
  const best = new Map<string, Candidate>();
  for (const c of [...eventCandidates(events), ...rollCandidates(rolls)]) {
    const prev = best.get(c.key);
    best.set(c.key, prev ? better(prev, c) : c);
  }
  return [...best.values()].sort(order);
}

function buildStory(c: Candidate, input: LeadInput): LeadStory {
  const rollById = (id: string | null | undefined) =>
    id ? input.rolls.find((r) => r.id === id) : undefined;
  // An event story carries a tally only when its own action names a roll call the
  // record holds (Senate "Record Vote Number: 305" on hr1520's concurrence).
  const roll = c.roll ?? rollById(c.event?.rollcall_id);
  const billId = c.roll ? c.roll.bill_id : c.event?.bill_id ?? null;
  const bill = billId ? input.bill(billId) : undefined;
  const isNomination = c.tier === 6;

  let subject: string;
  let label: string | null;
  let officialTitle: string | null = null;
  if (isNomination) {
    const pn = /\bPN[\d-]+/.exec(c.roll?.question ?? "")?.[0] ?? null;
    subject = pn ?? (c.roll?.question ?? "");
    label = pn;
  } else if (bill) {
    label = measureLabel(bill);
    if (bill.title_official && bill.title_official.length <= HEADLINE_TITLE_MAX) {
      subject = bill.title_official;
    } else {
      subject = label;
      officialTitle = bill.title_official || null;
    }
  } else {
    label = billId;
    subject = billId ?? "";
  }

  let where: string;
  let chamber: Story["chamber"];
  if (c.roll) {
    where = chamberWord(c.roll.chamber);
    chamber = c.roll.chamber;
  } else if (c.kind === "vetoed") {
    where = "President";
    chamber = "both";
  } else {
    where = "House and Senate";
    chamber = "both";
  }

  const headlineKind: StoryKind =
    c.kind === "passed" && bill && SIMPLE_OR_CONCURRENT.has(bill.type) ? "resolution_agreed" : c.kind;
  const headline = fill(headlineKind, subject, c.roll ? chamberWord(c.roll.chamber) : "Senate");

  let outcome: Outcome | null;
  if (c.roll) outcome = rollOutcome(c.roll);
  else outcome = EVENT_OUTCOMES[c.kind as keyof typeof EVENT_OUTCOMES] ?? null;

  let sentence: LeadStory["sentence"] = null;
  if (roll) {
    const t3 = thresholdSentence(roll);
    if (t3 && c.roll) sentence = { text: t3, from: "threshold" };
  }
  if (!sentence && c.roll) {
    const m = meaningSentence(c.roll.question, bill?.title_official ?? null);
    if (m) sentence = { text: m, from: "motion" };
  }
  if (!sentence && c.event?.text) {
    sentence = { text: actionLine(c.event.text), from: "action" };
  }

  let status: string | null = null;
  if (!roll) {
    if (c.kind === "became_law") {
      const signed = input.events.find(
        (e) => e.bill_id === billId && e.type === "BecameLaw" && e.text?.startsWith("Signed by President"),
      );
      status = signed?.text ?? null;
    } else if (c.kind === "cleared") {
      status = NO_ROLL_LINE;
    }
  }

  const tally = roll
    ? {
        yea: Number(roll.totals?.yea ?? 0),
        nay: Number(roll.totals?.nay ?? 0),
        present: Number(roll.totals?.present ?? 0),
        not_voting: Number(roll.totals?.not_voting ?? 0),
      }
    : null;

  const sourceUrl = c.roll?.source_url ?? c.event?.source_url ?? "";
  const rollId = roll?.id ?? null;
  let href: string | null = null;
  if (c.roll) href = `/v/${c.roll.id}`;
  else if (billId && input.hasPage(billId)) href = `/b/${billId}`;

  const sponsor = isNomination ? null : sponsorOf(bill, input.member, input.isDelegate);
  let place: LeadStory["place"] = null;
  if (c.roll) place = c.roll.chamber;
  else if (c.kind === "cleared") place = (c.event?.text ?? "").startsWith("Senate") ? "senate" : "house";
  else place = "president";

  return {
    id: `${c.kind}:${c.key}`,
    chamber,
    tier: c.tier,
    kind: c.kind,
    date: c.date,
    bill_id: isNomination ? null : billId,
    roll_id: rollId,
    outcome,
    headline,
    subject,
    measure_label: label,
    official_title: officialTitle,
    where,
    place,
    tally,
    tally_line: tally ? tallyLine(tally) : null,
    threshold_sentence: sentence?.from === "threshold" ? sentence.text : null,
    sentence,
    status,
    source_url: sourceUrl,
    source_publisher: publisherOf(sourceUrl),
    href,
    sponsor,
    portrait_member: sponsor?.id ?? null,
  };
}

/** R-LEAD over the given record. Pure: same input, same output. */
export function selectLeadStories(input: LeadInput): LeadResult {
  const to = input.recordDate.slice(0, 10);
  let days = LEAD_WINDOW_DAYS;
  let from = addDays(to, -(days - 1));
  let picked = inWindow(input, from, to);
  if (picked.length < LEAD_MIN_STORIES) {
    days = LEAD_WIDE_WINDOW_DAYS;
    from = addDays(to, -(days - 1));
    picked = inWindow(input, from, to);
  }
  const slides: Candidate[] = [];
  let nominations = 0;
  for (const c of picked) {
    if (slides.length >= LEAD_MAX_SLIDES) break;
    if (c.tier === 6) {
      if (nominations >= LEAD_MAX_NOMINATIONS) continue;
      nominations++;
    }
    slides.push(c);
  }
  return {
    stories: slides.map((c) => buildStory(c, input)),
    from, to, days, qualified: picked.length,
  };
}

// --- The record, read through lib/data.ts --------------------------------------------

let _lead: LeadResult | null = null;

/** R-LEAD over the committed record (build time). */
export async function leadStories(): Promise<LeadResult> {
  if (_lead) return _lead;
  const data = await import("../data");
  const months = data.getEventMonths().slice(-2);
  const events = months.flatMap((m) => data.getEventsFile(m).events);
  const rolls = data.getAllVotes()
    .map((v) => v.rollcall)
    .filter((r) => r.jurisdiction === "us");
  const paged = data.votedBillIds();
  const delegates = new Set(
    data.getRankings().attendance?.chambers.house?.excluded_delegates ?? [],
  );
  _lead = selectLeadStories({
    recordDate: data.getManifest().generated_at,
    events,
    rolls,
    bill: (id) => data.getBill(id),
    member: (id) => data.getMember(id),
    hasPage: (id) => paged.has(id),
    isDelegate: (id) => delegates.has(id),
  });
  return _lead;
}
