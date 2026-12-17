// Outcome mapping, V4 (IMPLEMENTATIONv4.md §4.4). Stub created by WP-1; WP-2 owns it
// and replaces the body with the closed table from each exact `result` string to an
// outcome (41 distinct strings on 2026-12-17), checked by test:outcomes.
//
// Until then it maps nothing: every caller gets null and shows the chamber's own words
// with no mark. Nothing here, now or later, infers an outcome from the counts.
import type { Outcome } from "./contracts";

/** The outcome for a roll call's recorded `result`, or null when not mapped. */
export function outcomeOf(result: string, opts: { resolvesMeasure: boolean }): Outcome | null {
  void result;
  void opts;
  return null;
}
