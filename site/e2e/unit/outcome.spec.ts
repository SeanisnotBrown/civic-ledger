// Unit spec, V4 WP-2: lib/v4/outcome.ts and lib/v4/requirements.ts as pure functions.
// The regression set on real roll calls (prompt §13) is in scripts/check-outcomes.mjs
// (npm run test:outcomes); this file pins the rules those cases rest on, including
// the inputs no real roll call has yet (an unknown result, an unknown fraction).
import { test, expect } from "@playwright/test";
import { outcomeOf, resultDirection, rollOutcome, isNominationQuestion } from "../../src/lib/v4/outcome";
import { tallyLine, thresholdSentence, REQUIREMENT_WORDS, DENOMINATOR_RULES } from "../../src/lib/v4/requirements";

test.describe("outcome.ts", () => {
  test("an unlisted result maps to nothing, never a guess", () => {
    expect(resultDirection("Motion to Levitate Agreed to")).toBeNull();
    expect(outcomeOf("Motion to Levitate Agreed to", { resolvesMeasure: true })).toBeNull();
    expect(resultDirection("")).toBeNull();
    expect(resultDirection(undefined)).toBeNull();
    // A property of every object is not a table row.
    expect(resultDirection("constructor")).toBeNull();
  });

  test("green and red only when the question resolves the measure", () => {
    expect(outcomeOf("Passed", { resolvesMeasure: true })?.kind).toBe("passed");
    expect(outcomeOf("Failed", { resolvesMeasure: true })?.kind).toBe("failed");
    expect(outcomeOf("Passed", { resolvesMeasure: false })?.kind).toBe("decided");
    expect(outcomeOf("Motion to Table Agreed to", { resolvesMeasure: false })?.kind).toBe("decided");
  });

  test("the label is the chamber's own words", () => {
    const o = outcomeOf("Cloture on the Motion to Proceed Rejected", { resolvesMeasure: false });
    expect(o).toEqual({
      kind: "decided",
      label: "Cloture on the Motion to Proceed Rejected",
      source_text: "Cloture on the Motion to Proceed Rejected",
      resolves_measure: false,
    });
  });

  test("Veto Sustained is not carried but keeps the neutral mark", () => {
    expect(resultDirection("Veto Sustained")).toBe("not_carried");
    expect(outcomeOf("Veto Sustained", { resolvesMeasure: true })?.kind).toBe("decided");
  });

  test("a nomination counts as resolving; cloture on one does not", () => {
    expect(isNominationQuestion("On the Nomination PN76")).toBe(true);
    expect(isNominationQuestion("On the Cloture Motion PN88")).toBe(false);
    expect(rollOutcome({ result: "Nomination Confirmed", question: "On the Nomination PN76" })?.kind).toBe("passed");
    expect(rollOutcome({ result: "Cloture Motion Agreed to", question: "On the Cloture Motion PN88" })?.kind).toBe("decided");
  });

  test("the counts never decide the outcome", () => {
    // The same counts, two recorded results: the mark follows the result.
    const q = "On Motion to Suspend the Rules and Pass";
    expect(rollOutcome({ result: "Failed", question: q })?.kind).toBe("failed");
    expect(rollOutcome({ result: "Passed", question: q })?.kind).toBe("passed");
  });
});

test.describe("requirements.ts", () => {
  const t = (yea: number, nay: number) => ({ yea, nay, present: 0, not_voting: 0 });

  test("T-2 prints Present and Not voting only when non-zero", () => {
    expect(tallyLine({ yea: 242, nay: 177, present: 1, not_voting: 11 })).toBe(
      "242 Yes · 177 No · 1 Present · 11 Not voting",
    );
    expect(tallyLine({ yea: 1234, nay: 0 })).toBe("1,234 Yes · 0 No");
  });

  test("T-3 needs a stated requirement", () => {
    expect(thresholdSentence({ requirement: null, result: "Failed", totals: t(242, 177) })).toBeNull();
    expect(thresholdSentence({ result: "Failed", totals: t(242, 177) })).toBeNull();
    // A fraction with no words is not explained.
    expect(thresholdSentence({ requirement: "3/4", result: "Failed", totals: t(242, 177) })).toBeNull();
  });

  test("T-3 says fell short only for a not-carried result with more Yeas", () => {
    const short = "More voted Yes than No, but this vote needed two-thirds and fell short.";
    expect(thresholdSentence({ requirement: "2/3", result: "Failed", totals: t(242, 177) })).toBe(short);
    expect(thresholdSentence({ requirement: "2/3", result: "Failed", totals: t(177, 242) })).toBe("This vote needed two-thirds.");
    expect(thresholdSentence({ requirement: "2/3", result: "Failed", totals: t(200, 200) })).toBe("This vote needed two-thirds.");
    expect(thresholdSentence({ requirement: "2/3", result: "Passed", totals: t(296, 126) })).toBe("This vote needed two-thirds.");
    expect(thresholdSentence({ requirement: "1/2", result: "Failed", totals: t(51, 49) })).toBe("This vote needed a simple majority.");
  });

  test("no denominator rule is computable without a verified citation", () => {
    for (const r of DENOMINATOR_RULES) {
      expect(r.citation.url).toMatch(/^https:\/\//);
      expect(r.citation.verified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(r.computable).toBe(false);
      expect(Object.keys(REQUIREMENT_WORDS)).toContain(r.requirement);
    }
  });
});
