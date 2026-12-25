// Where a measure stands, V4 (IMPLEMENTATIONv4.md §2.4 "the stage model (task 1) is
// built by WP-9 as a hand-written table", §3.2 §12, prompt §12; WP-9).
//
// One hand-written table per measure TYPE, because a bill, a joint resolution, a
// concurrent resolution and a simple resolution take different paths:
//
//   family       types          path (origin chamber first)
//   bill         hr, s          introduced, committee, origin, other chamber, President, law
//   joint        hjres, sjres   the same path as a bill
//   amendment    hjres, sjres   whose official title begins "Proposing an amendment to the
//                               Constitution": introduced, committee, origin, other chamber.
//                               It does not go to the President (U.S. Constitution, Art. V)
//   concurrent   hconres,       introduced, committee, origin, other chamber. Not sent to
//                sconres        the President
//   simple       hres, sres     introduced, committee, origin. One chamber only
//
// A stage is reached only by an official action line that a rule in STAGE_RULES maps to
// it. Each line is classed by WP-4's `actionClass()` and `actionChamber()` (feed.ts), so a
// line reads the same on the bill page and in the feed. Nothing is inferred from vote
// counts, from dates alone, or from what usually happens. A stage the record skipped (a
// bill passed under suspension with no committee report) is shown as "not on record",
// never filled in. An action line no rule maps leaves the tracker where it was (§3.2).
// There is no "died" or "stalled" stage: the record does not say so, and a failed vote
// does not end a measure by itself (prompt §7).
//
// Erasable TypeScript only (no enums, no namespaces).
import type { Bill, BillAction, Chamber } from "../data";
import type { OutcomeKind } from "./contracts";
import { actionChamber, actionClass } from "./feed";

export type MeasureFamily = "bill" | "joint" | "amendment" | "concurrent" | "simple";
export type StageKey = "introduced" | "committee" | "origin" | "other" | "president" | "law";

export interface FamilyRow {
  family: MeasureFamily;
  /** Bill-id type prefixes this row covers. */
  types: readonly string[];
  /** What the measure is called on the page. */
  name: string;
  /** One or two sentences: how this kind of measure moves. Shown as a definition. */
  definition: string;
  /** The stages in order. */
  stages: readonly StageKey[];
}

/** The hand-written table of measure types (rendered in full on /methods by WP-13). */
export const MEASURE_FAMILIES: readonly FamilyRow[] = [
  {
    family: "bill",
    types: ["hr", "s"],
    name: "Bill",
    definition:
      "A proposed law. The House and the Senate must both pass the same text, and then it goes to the President.",
    stages: ["introduced", "committee", "origin", "other", "president", "law"],
  },
  {
    family: "joint",
    types: ["hjres", "sjres"],
    name: "Joint resolution",
    definition:
      "Moves like a bill: the House and the Senate must both pass it, and then it goes to the President.",
    stages: ["introduced", "committee", "origin", "other", "president", "law"],
  },
  {
    family: "amendment",
    types: ["hjres", "sjres"],
    name: "Proposed constitutional amendment",
    definition:
      "A joint resolution that proposes a change to the Constitution. It needs two-thirds of the House and of the Senate, does not go to the President, and takes effect only if three-fourths of the states ratify it.",
    stages: ["introduced", "committee", "origin", "other"],
  },
  {
    family: "concurrent",
    types: ["hconres", "sconres"],
    name: "Concurrent resolution",
    definition:
      "A measure both the House and the Senate agree to. It does not go to the President and does not become law.",
    stages: ["introduced", "committee", "origin", "other"],
  },
  {
    family: "simple",
    types: ["hres", "sres"],
    name: "Simple resolution",
    definition:
      "A measure decided by one chamber alone. It does not go to the other chamber or to the President and does not become law.",
    stages: ["introduced", "committee", "origin"],
  },
];

/** Constitution, Art. V: a joint resolution proposing an amendment. Matched on the
 *  official title's opening words only. */
export const AMENDMENT_TITLE = /^Proposing an amendment to the Constitution\b/i;

/** The bill-id type prefix: "hr" from "hr11236-119", "hjres" from "hjres1-119". */
export function billType(billId: string): string {
  const m = /^([a-z]+)\d/.exec(billId);
  return m ? m[1] : "";
}

/** The family row for a bill, or null for a type the table does not list. */
export function familyOf(bill: { id: string; title_official: string }): FamilyRow | null {
  const t = billType(bill.id);
  if ((t === "hjres" || t === "sjres") && AMENDMENT_TITLE.test(bill.title_official)) {
    return MEASURE_FAMILIES.find((f) => f.family === "amendment") ?? null;
  }
  return MEASURE_FAMILIES.find((f) => f.family !== "amendment" && f.types.includes(t)) ?? null;
}

/** The chamber a measure starts in, from its number ("hr", "hres" ... are House). */
export function originChamber(billId: string): Chamber | null {
  const t = billType(billId);
  if (!t) return null;
  return t.startsWith("h") ? "house" : t.startsWith("s") ? "senate" : null;
}
export function otherChamber(c: Chamber): Chamber {
  return c === "house" ? "senate" : "house";
}
export const CHAMBER_NAME: Readonly<Record<Chamber, string>> = { house: "House", senate: "Senate" };

/** The rules that map an action line to a stage, in words (rendered on /methods). */
export const STAGE_RULES: readonly { stage: StageKey; rule: string }[] = [
  { stage: "introduced", rule: "A line beginning “Introduced in” or “Submitted in”. A measure a committee reported as an original measure has no such line, and the stage shows as not on record." },
  { stage: "committee", rule: "A Committee line containing the word “reported” (any capitalization, including “Ordered to be Reported”), or a Discharge line containing “discharged”, in the chamber the measure started in." },
  { stage: "origin", rule: "A passage line for the chamber the measure started in: Library of Congress action code 8000 (House) or 17000 (Senate), or a line beginning “Passed/agreed to in” that chamber. A failure line for that chamber (code 9000 or 18000, or a line beginning “Failed of passage/not agreed to in”) marks the stage failed, unless a later line passes it." },
  { stage: "other", rule: "The same two rules for the other chamber." },
  { stage: "president", rule: "A line beginning “Presented to President”, or “Vetoed by President”, which marks the stage vetoed." },
  { stage: "law", rule: "A BecameLaw line, or a line beginning “Became Public Law”. A line beginning “Failed of passage in House over veto” or “... in Senate over veto” is recorded on this stage as a failed override." },
];

export type StageState = "done" | "failed" | "vetoed" | "skipped" | "todo";

export interface StageView {
  key: StageKey;
  /** "Introduced", "Committee", "House", "Senate", "President", "Law". */
  name: string;
  state: StageState;
  /** Short word for the state, printed under the name ("Passed", "Failed", "Not on record"). */
  word: string;
  /** Date of the line that set the state, YYYY-MM-DD; null when none. */
  date: string | null;
  /** The official line that set the state, verbatim, and who published it. */
  line: string | null;
  source: string | null;
  /** True for the furthest stage reached. */
  current: boolean;
}

export interface BillStatus {
  /** The outcome mark kind (§4.4) and the printed words. */
  kind: OutcomeKind;
  label: string;
  date: string | null;
}

export interface StageResult {
  family: FamilyRow;
  origin: Chamber;
  stages: StageView[];
  /** The furthest stage reached (its key), or null when no line maps. */
  reached: StageKey | null;
  status: BillStatus | null;
  /** The other chamber passed it "with an amendment" / "without amendment", as its own
   *  line says; null when the line says neither. Used by T-4 (next-steps.ts). */
  other_amended: boolean | null;
  /** Both chambers agreed to the same text after a change (a resolving-differences line). */
  cleared: boolean;
  /** A veto-override vote failed in a chamber, by the record. */
  override_failed: Chamber | null;
}

const BEGIN_INTRO = /^(Introduced in|Submitted in)\b/;
const COMMITTEE_REPORT = /\breported\b/i;
const DISCHARGED = /\bdischarged\b/i;
const OVERRIDE_FAILED = /^Failed of passage in (House|Senate) over veto/;

interface Hit { date: string; line: string; source: string }
const hit = (a: BillAction): Hit => ({ date: a.date, line: a.text, source: a.source_system });

/** The stage model for one bill. Null when the type is not in the table or the timeline
 *  has not been collected (`actions` absent or null): the page then shows no tracker. */
export function billStages(bill: Pick<Bill, "id" | "title_official" | "actions">): StageResult | null {
  const family = familyOf(bill);
  const origin = originChamber(bill.id);
  const actions = bill.actions ?? null;
  if (!family || !origin || actions === null) return null;
  const other = otherChamber(origin);

  // The record is stored newest first. Walk it oldest first so "earliest" and "later"
  // mean what they say; the stored order itself is never changed.
  const lines = [...actions].reverse();

  let introduced: Hit | null = null;
  let committee: Hit | null = null;
  const passed: Record<Chamber, Hit | null> = { house: null, senate: null };
  const failed: Record<Chamber, Hit | null> = { house: null, senate: null };
  let presented: Hit | null = null;
  let vetoed: Hit | null = null;
  let law: Hit | null = null;
  let overrideFailed: { chamber: Chamber; hit: Hit } | null = null;
  let otherAmended: boolean | null = null;
  let cleared = false;

  for (const a of lines) {
    const cls = actionClass(a);
    const ch = actionChamber(a);
    if (!introduced && BEGIN_INTRO.test(a.text)) introduced = hit(a);
    if (!committee && ch === origin &&
        ((a.type === "Committee" && COMMITTEE_REPORT.test(a.text)) ||
         (a.type === "Discharge" && DISCHARGED.test(a.text)))) committee = hit(a);
    if (cls === "passed" && ch) {
      if (!passed[ch]) passed[ch] = hit(a);
      if (ch === other) {
        if (/\bwithout amendment\b/i.test(a.text)) otherAmended = false;
        else if (/\bwith (an )?amendments?\b/i.test(a.text)) otherAmended = true;
      }
    }
    if (cls === "failed" && ch && !passed[ch]) failed[ch] = hit(a);
    if (cls === "cleared") cleared = true;
    if (cls === "presented" && !presented) presented = hit(a);
    if (cls === "vetoed" && !vetoed) vetoed = hit(a);
    if (cls === "became_law" && !law) law = hit(a);
    const ov = OVERRIDE_FAILED.exec(a.text);
    if (ov && !overrideFailed) overrideFailed = { chamber: ov[1] === "House" ? "house" : "senate", hit: hit(a) };
  }

  const isResolution = family.family === "concurrent" || family.family === "simple";
  const passWord = isResolution ? "Agreed to" : "Passed";
  const failWord = isResolution ? "Not agreed to" : "Failed";

  type Raw = { state: "done" | "failed" | "vetoed" | null; word: string; at: Hit | null };
  const raw = (key: StageKey): Raw => {
    switch (key) {
      case "introduced": return introduced ? { state: "done", word: `In the ${CHAMBER_NAME[origin]}`, at: introduced } : { state: null, word: "", at: null };
      case "committee": return committee
        ? { state: "done", word: DISCHARGED.test(committee.line) && !COMMITTEE_REPORT.test(committee.line) ? "Discharged" : "Reported", at: committee }
        : { state: null, word: "", at: null };
      case "origin":
      case "other": {
        const c = key === "origin" ? origin : other;
        if (passed[c]) return { state: "done", word: passWord, at: passed[c] };
        if (failed[c]) return { state: "failed", word: failWord, at: failed[c] };
        return { state: null, word: "", at: null };
      }
      case "president":
        if (vetoed) return { state: "vetoed", word: "Vetoed", at: vetoed };
        if (presented) return { state: "done", word: "Sent to the President", at: presented };
        return { state: null, word: "", at: null };
      case "law":
        if (law) return { state: "done", word: "Became law", at: law };
        if (overrideFailed) return { state: "failed", word: `Override failed in ${CHAMBER_NAME[overrideFailed.chamber]}`, at: overrideFailed.hit };
        return { state: null, word: "", at: null };
    }
  };

  const raws = family.stages.map((k) => ({ key: k, ...raw(k) }));
  let furthest = -1;
  raws.forEach((r, i) => { if (r.state !== null) furthest = i; });

  const nameOf = (k: StageKey): string =>
    k === "origin" ? CHAMBER_NAME[origin]
      : k === "other" ? CHAMBER_NAME[other]
        : ({ introduced: "Introduced", committee: "Committee", president: "President", law: "Law" } as const)[k];

  const stages: StageView[] = raws.map((r, i) => {
    const state: StageState = r.state ?? (i < furthest ? "skipped" : "todo");
    return {
      key: r.key,
      name: nameOf(r.key),
      state,
      word: r.state ? r.word : state === "skipped" ? "Not on record" : "Not reached",
      date: r.at?.date ?? null,
      line: r.at?.line ?? null,
      source: r.at?.source ?? null,
      current: i === furthest,
    };
  });

  const reached = furthest >= 0 ? family.stages[furthest] : null;
  return {
    family,
    origin,
    stages,
    reached,
    status: statusOf(stages, family, origin),
    other_amended: otherAmended,
    cleared,
    override_failed: overrideFailed?.chamber ?? null,
  };
}

/** The status line at the top of a bill page: the furthest stage reached, in words, with
 *  its outcome mark (§4.4). A passage or agreement is "passed", a failed vote "failed",
 *  a veto and a failed override the neutral "decided", a measure sent to the President
 *  "pending" (awaiting the next step). Introduced and committee steps are "pending". */
function statusOf(stages: StageView[], family: FamilyRow, origin: Chamber): BillStatus | null {
  const cur = stages.find((s) => s.current);
  if (!cur) return null;
  const isResolution = family.family === "concurrent" || family.family === "simple";
  const ch = (k: StageKey) => (k === "origin" ? CHAMBER_NAME[origin] : CHAMBER_NAME[otherChamber(origin)]);
  switch (cur.key) {
    case "introduced":
      return { kind: "pending", label: "Introduced", date: cur.date };
    case "committee":
      return { kind: "pending", label: cur.word === "Discharged" ? "Discharged from committee" : "Reported by committee", date: cur.date };
    case "origin":
    case "other": {
      if (cur.state === "failed") return { kind: "failed", label: `${isResolution ? "Not agreed to" : "Failed"} in the ${ch(cur.key)}`, date: cur.date };
      const both = cur.key === "other";
      if (isResolution) return { kind: "passed", label: both ? "Agreed to by the House and the Senate" : `Agreed to in the ${ch(cur.key)}`, date: cur.date };
      return { kind: "passed", label: both ? "Passed the House and the Senate" : `Passed the ${ch(cur.key)}`, date: cur.date };
    }
    case "president":
      if (cur.state === "vetoed") return { kind: "decided", label: "Vetoed by the President", date: cur.date };
      return { kind: "pending", label: "Sent to the President", date: cur.date };
    case "law":
      if (cur.state === "failed") return { kind: "decided", label: `Vetoed; the override vote failed in the ${cur.word.replace(/^Override failed in /, "")}`, date: cur.date };
      return { kind: "passed", label: "Became law", date: cur.date };
  }
}
