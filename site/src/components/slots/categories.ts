// P10 (f): the five grade categories, for the Phase 4 slot components.
//
// The NAMES and their ORDER are §2 "Grade categories" (owner, 2026-10-07): Consistency,
// Attendance, Effectiveness, Bipartisanship, Responsiveness. Consistency is the headline
// category and the most prominent one wherever the five appear (ruling 5).
// The `measures` lines are the flag-on copy the member page already carried in increment
// (c), word for word; Attendance's is the line its public card already shows. They say
// what each category measures; none of them is a cutoff, a weight or a grade word.
//
// Nothing evaluative lives here: no weight, no bar, no grade label. Those reach a
// component only as properties, wired by the phase that ships the grade.

export type CategoryKey = "consistency" | "attendance" | "effectiveness" | "bipartisanship" | "responsiveness";

export interface Category { key: CategoryKey; name: string; measures: string }

export const CATEGORIES: Category[] = [
  { key: "consistency", name: "Consistency",
    measures: "Votes against the priorities the member has stated publicly, with compromises accounted for." },
  { key: "attendance", name: "Attendance",
    measures: "Recorded votes cast, out of the recorded votes they were eligible for." },
  { key: "effectiveness", name: "Effectiveness",
    measures: "How far the bills they introduced actually moved, and how many became law." },
  { key: "bipartisanship", name: "Bipartisanship",
    measures: "Cross-aisle cosponsors on their own bills, and votes cast with the other party's majority." },
  { key: "responsiveness", name: "Responsiveness",
    measures: "The share of requests for comment their office answers within 14 days." },
];

export const categoryByKey = (k: CategoryKey): Category => CATEGORIES.find((c) => c.key === k)!;

/** A grade as the data carries it: the letter and the ratified label, both read from a
 *  grades file (or, on the preview page only, from its labeled sample data). */
export interface GradeValue { letter: string; label: string }

/** What a card opens to (§4.3): the formula, its inputs, the denominator, and the size
 *  of the covered set. Every string is passed in by the page that owns the data. */
export interface GradeMath { formula: string; inputs: string[]; denominator: string; covered: string }

/** One category's state on a report card. */
export type CardState =
  | { kind: "graded"; grade: GradeValue; figure?: string; math?: GradeMath }
  | { kind: "exception"; label: string; figure?: string }   // a ratified exception label
  | { kind: "held"; note: string }                          // graded later, by rule (Consistency, §2)
  | { kind: "none" };                                       // no grade exists yet

/** One row of a ranking list (/rankings, and the preview's labeled sample). Rank, tie,
 *  value and grade words come from the ranking and grades files, never computed here. */
export interface RankRow {
  href?: string; name: string; seat: string; rank: number; tied: boolean; value: string | null;
  letter: string | null; label: string | null; exc: string | null;
}
