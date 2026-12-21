// What happens next, V4 (IMPLEMENTATIONv4.md §5.1 T-4; prompt §7 and §12; WP-9).
//
// A hand-written table keyed by the measure family and the stage it has reached
// (stages.ts). Each row is a fixed sentence about the PROCESS the Constitution or the
// measure's type sets out, never a prediction: it says where a measure goes next, not
// whether it will get there. Rows are silent (no sentence) wherever the record does not
// settle the next step:
//   - a failed vote. A failed vote does not end a measure by itself, and the record does
//     not say what, if anything, comes next (prompt §7: a failed motion is never
//     described as the measure being dead);
//   - the second chamber passed it, but its line says neither "with an amendment" nor
//     "without amendment", so whether the text matches is not in the line;
//   - the measure became law, or a veto-override vote failed: there is no next step to
//     state.
// One row overrides the rest: a measure from an earlier Congress that did not finish.
// Measures do not carry over from one Congress to the next.
//
// Rendered in full on /methods by WP-13 (§5.1). The feed (WP-4) calls nextStepFor().
//
// Erasable TypeScript only (no enums, no namespaces).
import type { Bill } from "../data";
import { ordinal } from "../display";
import { CHAMBER_NAME, billStages, otherChamber, type MeasureFamily, type StageResult } from "./stages";

export interface NextStepRow {
  /** "<family>.<situation>"; `*` stands for every family. */
  key: string;
  /** The sentence, with {origin} and {other} for the chamber names, {congress} for the
   *  ordinal of the measure's Congress. */
  text: string;
  /** The rule the sentence rests on, when it is set by the Constitution. */
  basis: { title: string; url: string } | null;
}

const CONSTITUTION_URL = "https://www.archives.gov/founding-docs/constitution-transcript";
const ART_I_7 = { title: "U.S. Constitution, Article I, Section 7", url: CONSTITUTION_URL };
const ART_V = { title: "U.S. Constitution, Article V", url: CONSTITUTION_URL };

/** The T-4 table. Each sentence is about 25 words or fewer (prompt §7). */
export const NEXT_STEPS: readonly NextStepRow[] = [
  { key: "*.congress_ended", text: "The {congress} Congress has ended. Measures do not carry over: to move again, it would have to be introduced in a new Congress.", basis: null },
  { key: "bill.before_origin", text: "To move forward, it would need to pass the {origin}.", basis: null },
  { key: "bill.passed_origin", text: "Passed the {origin}. It goes to the {other}.", basis: null },
  { key: "bill.other_amended", text: "The {other} passed a changed version, so it goes back to the {origin}. Both chambers must agree to the same text.", basis: ART_I_7 },
  { key: "bill.other_unchanged", text: "Both chambers passed the same text. It goes to the President, who can sign it or veto it.", basis: ART_I_7 },
  { key: "bill.cleared", text: "Both chambers have agreed to the same text. It goes to the President, who can sign it or veto it.", basis: ART_I_7 },
  { key: "bill.presented", text: "The President can sign it into law or veto it.", basis: ART_I_7 },
  { key: "bill.vetoed", text: "The President vetoed it. It becomes law only if two-thirds of the House and two-thirds of the Senate vote to override the veto.", basis: ART_I_7 },
  { key: "amendment.before_origin", text: "To move forward, it would need two-thirds of the {origin}.", basis: ART_V },
  { key: "amendment.passed_origin", text: "Passed the {origin}. It goes to the {other}, where it also needs two-thirds.", basis: ART_V },
  { key: "amendment.passed_both", text: "It does not go to the President. It goes to the states, and takes effect only if three-fourths of them ratify it.", basis: ART_V },
  { key: "concurrent.before_origin", text: "To move forward, the {origin} would need to agree to it.", basis: null },
  { key: "concurrent.passed_origin", text: "Agreed to in the {origin}. It goes to the {other}. A concurrent resolution does not go to the President.", basis: null },
  { key: "concurrent.passed_both", text: "Agreed to by both chambers. A concurrent resolution does not go to the President.", basis: null },
  { key: "simple.before_origin", text: "To move forward, the {origin} would need to agree to it. It does not go to the {other} or the President.", basis: null },
  { key: "simple.passed_origin", text: "A simple resolution is decided by the {origin} alone. It does not go to the {other} or the President.", basis: null },
];

/** Bills and joint resolutions share the "bill" rows. */
function rowFamily(f: MeasureFamily): string {
  return f === "joint" ? "bill" : f;
}

/** The situation key for a stage result, or null where the table is silent. */
export function situationOf(r: StageResult, congress: number | null, currentCongress: number | null): string | null {
  const fam = rowFamily(r.family.family);
  const final =
    r.reached === "law" ||
    (fam === "simple" && r.reached === "origin" && r.stages.find((s) => s.key === "origin")?.state === "done") ||
    ((fam === "concurrent" || fam === "amendment") && r.reached === "other" && r.stages.find((s) => s.key === "other")?.state === "done");
  if (!final && congress != null && currentCongress != null && congress < currentCongress) return "*.congress_ended";

  const cur = r.stages.find((s) => s.current);
  if (!cur) return null;
  if (cur.state === "failed") return null;
  switch (cur.key) {
    case "introduced":
    case "committee":
      return `${fam}.before_origin`;
    case "origin":
      return `${fam}.passed_origin`;
    case "other":
      if (fam === "concurrent" || fam === "amendment") return `${fam}.passed_both`;
      if (r.cleared) return "bill.cleared";
      if (r.other_amended === true) return "bill.other_amended";
      if (r.other_amended === false) return "bill.other_unchanged";
      return null;
    case "president":
      return cur.state === "vetoed" ? "bill.vetoed" : "bill.presented";
    case "law":
      return null;
  }
}

export interface NextStep { key: string; text: string; basis: NextStepRow["basis"] }

/** T-4 for a stage result, or null where the table is silent. */
export function nextStep(r: StageResult, congress: number | null, currentCongress: number | null): NextStep | null {
  const key = situationOf(r, congress, currentCongress);
  if (!key) return null;
  const row = NEXT_STEPS.find((x) => x.key === key);
  if (!row) return null;
  const text = row.text
    .replaceAll("{origin}", CHAMBER_NAME[r.origin])
    .replaceAll("{other}", CHAMBER_NAME[otherChamber(r.origin)])
    .replaceAll("{congress}", congress != null ? ordinal(congress) : "");
  return { key, text, basis: row.basis };
}

/** T-4 for a bill, for the feed (WP-4's request): the bill's own stage model and the
 *  newest Congress in the record. Null where the table is silent or the timeline has
 *  not been collected. */
export function nextStepFor(
  bill: Pick<Bill, "id" | "title_official" | "actions" | "congress">,
  currentCongress: number | null,
): NextStep | null {
  const r = billStages(bill);
  return r ? nextStep(r, bill.congress, currentCongress) : null;
}
