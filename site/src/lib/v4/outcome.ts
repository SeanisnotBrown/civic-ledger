// Outcome mapping, V4 (IMPLEMENTATIONv4.md §4.4; WP-2).
//
// One CLOSED table from a roll call's exact recorded `result` string to the
// direction the chamber recorded:
//   carried      the question was decided Yes ("Passed", "Agreed to", "Confirmed" ...)
//   not_carried  the question was decided No ("Failed", "Rejected", "Defeated" ...)
//   neither      results that are neither: points of order, rulings of the chair,
//                Speaker elections (the result is the name of the Member elected)
// `npm run test:outcomes` fails the build on any `result` in data/votes/ this table
// does not list. A new string (a new Speaker's surname, a result the Senate has not
// used before) is added here by hand, never guessed.
//
// NOTHING HERE READS THE COUNTS. The side with more votes is not the side that won: a
// two-thirds vote can fail with more Yeas than Nays (House Roll 345 of 2026, H.R.
// 11236, 242-177, Failed). The direction comes from the recorded result only.
//
// The mark describes the question that was voted on (§4.4). Green "passed" and red
// "failed" are used only when the roll call resolved the measure itself (K-07
// `resolvesMeasure()` in lib/motions.ts) or was on a nomination. Every other question
// (a motion to table, cloture, an amendment, the previous question, a quorum call)
// takes the neutral "decided" mark and the chamber's own words, because "Agreed to"
// on a motion to table means the matter was set aside, and a green mark there would
// read as the bill passing.
//
// Erasable TypeScript only (no enums, no namespaces), so the node check scripts can
// import this file directly.
import type { Outcome, OutcomeKind } from "./contracts.ts";
import { motionMeaning, resolvesMeasure } from "../motions.ts";

export type ResultDirection = "carried" | "not_carried" | "neither";

/** Every `result` string in data/votes/ (41 on 2026-12-17; 43 on 2026-12-21), exact. */
export const RESULT_DIRECTION: Readonly<Record<string, ResultDirection>> = {
  // House
  "Passed": "carried",
  "Agreed to": "carried",
  "Failed": "not_carried",
  // House Speaker elections: the result is the name of the Member elected.
  "Jeffries": "neither",
  "Johnson (LA)": "neither",
  "McCarthy": "neither",
  // Senate, carried
  "Bill Passed": "carried",
  "Joint Resolution Passed": "carried",
  "Resolution Agreed to": "carried",
  "Concurrent Resolution Agreed to": "carried",
  "Conference Report Agreed to": "carried",
  "Resolution of Ratification Agreed to": "carried",
  "Nomination Confirmed": "carried",
  "Amendment Agreed to": "carried",
  "Motion Agreed to": "carried",
  "Motion to Proceed Agreed to": "carried",
  "Motion to Table Agreed to": "carried",
  "Motion to Reconsider Agreed to": "carried",
  "Motion to Discharge Agreed to": "carried",
  "Motion for Attendance Agreed to": "carried",
  "Motion to Adjourn Agreed to": "carried",
  "Cloture Motion Agreed to": "carried",
  "Cloture on the Motion to Proceed Agreed to": "carried",
  // Senate, not carried
  "Bill Defeated": "not_carried",
  "Joint Resolution Defeated": "not_carried",
  "Concurrent Resolution Rejected": "not_carried",
  "Amendment Rejected": "not_carried",
  "Motion Rejected": "not_carried",
  "Motion to Proceed Rejected": "not_carried",
  "Motion to Table Failed": "not_carried",
  "Motion to Discharge Rejected": "not_carried",
  "Motion to Recommit Rejected": "not_carried",
  "Motion to Refer Rejected": "not_carried",
  "Motion to Adjourn Rejected": "not_carried",
  "Cloture Motion Rejected": "not_carried",
  "Cloture on the Motion to Proceed Rejected": "not_carried",
  // Added 2026-12-21 (WP-14 integration, copilot call): first seen in the 12-20 nightly
  // (s-119-2-0334, s-119-2-0337). Same reading as "... Rejected" above (§4.4).
  "Nomination Rejected": "not_carried",
  // The override question ("Shall the bill pass, the objections of the President
  // notwithstanding?") was not carried. Its MARK is still the neutral one, by
  // NEUTRAL_RESULTS below (§4.4 lists "Veto Sustained" as Decided).
  "Veto Sustained": "not_carried",
  // Added 2026-12-21 (WP-14 integration, copilot call): first seen in the 12-18 nightly
  // (s-119-2-0316, H.R. 185). The override question was carried in this chamber. One
  // chamber's override does not by itself make the bill law, so its MARK is the neutral
  // one too, by NEUTRAL_RESULTS below, mirroring "Veto Sustained".
  "Veto Overridden": "carried",
  // Senate, neither
  "Decision of Chair Sustained": "neither",
  "Decision of Chair Not Sustained": "neither",
  "Point of Order Sustained": "neither",
  "Point of Order Well Taken": "neither",
};

/** Results shown with the neutral "decided" mark whatever the question (§4.4). */
export const NEUTRAL_RESULTS: ReadonlySet<string> = new Set(["Veto Sustained", "Veto Overridden"]);

/** The recorded direction of a result, or null when the table does not list it. */
export function resultDirection(result: string | null | undefined): ResultDirection | null {
  if (!result) return null;
  return Object.prototype.hasOwnProperty.call(RESULT_DIRECTION, result)
    ? RESULT_DIRECTION[result]
    : null;
}

/** The outcome for a roll call's recorded `result`, or null when not mapped (the
 *  page then shows the chamber's words with no mark). `resolvesMeasure` is true only
 *  when the question resolved the measure itself or a nomination. */
export function outcomeOf(result: string, opts: { resolvesMeasure: boolean }): Outcome | null {
  const dir = resultDirection(result);
  if (dir === null) return null;
  let kind: OutcomeKind = "decided";
  if (opts.resolvesMeasure && !NEUTRAL_RESULTS.has(result)) {
    if (dir === "carried") kind = "passed";
    if (dir === "not_carried") kind = "failed";
  }
  return { kind, label: result, source_text: result, resolves_measure: opts.resolvesMeasure };
}

/** True for a vote on a nomination itself ("On the Nomination PN76"), not cloture on
 *  one: the motion table's first match decides, so "On the Cloture Motion PN88" is
 *  a cloture vote. */
export function isNominationQuestion(question: string | null | undefined): boolean {
  return motionMeaning(question ?? "")?.kind === "nomination";
}

/** The outcome of a roll call, from its question and recorded result. */
export function rollOutcome(rc: { result: string; question: string }): Outcome | null {
  return outcomeOf(rc.result, {
    resolvesMeasure: resolvesMeasure(rc.question) || isNominationQuestion(rc.question),
  });
}
