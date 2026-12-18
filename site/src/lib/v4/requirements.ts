// Vote requirements and the template sentences built from them, V4 (IMPLEMENTATIONv4.md
// §5.1 T-2 and T-3, §3.4; WP-2).
//
// T-2, the tally line: "242 Yes · 177 No · 1 Present". Present and Not voting appear
// only when non-zero. It states counts, never a winner.
//
// T-3, the threshold sentence: printed ONLY when the roll call carries `requirement`,
// the fraction its official XML states (ingest/vote_requirements.py). A roll with no
// requirement (not collected yet, or a House roll whose vote type states none) gets no
// sentence. The direction (fell short or not) comes from the recorded `result`
// (outcome.ts), never from comparing counts. Wording:
//   "More voted Yes than No, but this vote needed two-thirds and fell short."
//       a supermajority requirement, a result that did not carry, and more Yeas than
//       Nays (House Roll 345 of 2026: 242-177, needed two-thirds, Failed)
//   "This vote needed two-thirds."
//       every other roll that carries a requirement
// The spec's example reads "A majority voted yes"; this says "More voted Yes than No"
// because a majority of whom (Yes and No only, or Present too) is not something the
// sentence should leave open.
//
// Computed "needed" counts (§5.1 T-3) are shown only for a requirement whose
// denominator rule is listed in DENOMINATOR_RULES with a citation the session verified
// at its official source. The denominators differ: two-thirds "of that House" for a
// veto override (U.S. Constitution), two-thirds of the Members voting for a House
// suspension (House Rule XV), three-fifths of the Senators duly chosen and sworn for
// most Senate cloture (Senate Rule XXII). Only the first was verified on 2026-12-17
// (the House and Senate rule books came back as unreadable PDFs), and "of that House"
// does not by itself say whether Members answering Present count. So no row is
// computable and NO needed count is printed anywhere. A row becomes computable only
// with a verified citation that settles the denominator.
//
// Erasable TypeScript only, so the node check scripts can import this file.
import { resultDirection } from "./outcome.ts";

/** Plain words for each fraction a roll call's XML states. A fraction not listed
 *  here gets no sentence (and test:outcomes reports it). */
export const REQUIREMENT_WORDS: Readonly<Record<string, string>> = {
  "1/2": "a simple majority",
  "3/5": "three-fifths",
  "2/3": "two-thirds",
};

export interface DenominatorRule {
  chamber: "house" | "senate" | "both";
  requirement: string;
  /** Which questions the rule covers, in words. */
  applies_to: string;
  /** The denominator in words, as the cited text states it. */
  denominator: string;
  /** The cited text, verbatim, and where it was read. */
  citation: { title: string; quote: string; url: string; verified: string };
  /** True only when the cited text settles who is counted; then a needed count may
   *  be computed. False for every row today. */
  computable: boolean;
}

export const DENOMINATOR_RULES: readonly DenominatorRule[] = [
  {
    chamber: "both",
    requirement: "2/3",
    applies_to: "Overriding a President's veto",
    denominator: "two thirds of that House",
    citation: {
      title: "U.S. Constitution, Article I, Section 7, clause 2",
      quote:
        "If after such Reconsideration two thirds of that House shall agree to pass the " +
        "Bill, it shall be sent, together with the Objections, to the other House, by " +
        "which it shall likewise be reconsidered, and if approved by two thirds of that " +
        "House, it shall become a Law.",
      url: "https://www.archives.gov/founding-docs/constitution-transcript",
      verified: "2026-12-17",
    },
    computable: false,
  },
];

export interface TallyCounts {
  yea: number;
  nay: number;
  present?: number;
  not_voting?: number;
}

/** T-2: "242 Yes · 177 No · 1 Present". */
export function tallyLine(t: TallyCounts): string {
  const n = (x: number) => x.toLocaleString("en-US");
  const parts = [`${n(t.yea)} Yes`, `${n(t.nay)} No`];
  if ((t.present ?? 0) > 0) parts.push(`${n(t.present ?? 0)} Present`);
  if ((t.not_voting ?? 0) > 0) parts.push(`${n(t.not_voting ?? 0)} Not voting`);
  return parts.join(" · ");
}

export interface ThresholdInput {
  requirement?: string | null;
  result: string;
  totals: Record<string, number>;
}

/** T-3, or null when the roll carries no requirement (or one with no words). */
export function thresholdSentence(rc: ThresholdInput): string | null {
  const req = rc.requirement ?? null;
  if (req === null) return null;
  const words = Object.prototype.hasOwnProperty.call(REQUIREMENT_WORDS, req)
    ? REQUIREMENT_WORDS[req]
    : null;
  if (words === null) return null;
  const yea = Number(rc.totals?.yea ?? 0);
  const nay = Number(rc.totals?.nay ?? 0);
  if (req !== "1/2" && resultDirection(rc.result) === "not_carried" && yea > nay) {
    return `More voted Yes than No, but this vote needed ${words} and fell short.`;
  }
  return `This vote needed ${words}.`;
}
