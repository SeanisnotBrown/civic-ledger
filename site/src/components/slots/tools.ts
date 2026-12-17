// P10 (f): the four anti-echo tools of Phase 8, in the §2 order ("Anti-echo tools":
// top-3 agree / top-3 disagree across the aisle -> laddered quiz -> "Challenge my
// stance" -> periodic drift check-in). The names follow §2 and §4.7; the one-line
// descriptions are placeholders until Phase 8 ratifies its own.

export type ToolKey = "aisle" | "quiz" | "challenge" | "drift";

export const TOOLS: { key: ToolKey; name: string; does: string }[] = [
  { key: "aisle", name: "Top 3 across the aisle",
    does: "The three members of the other party you agree with most on recorded votes, and the three you agree with least." },
  { key: "quiz", name: "Laddered quiz",
    does: "Questions that start broad and narrow step by step, from a general view to specific bills." },
  { key: "challenge", name: "Challenge my stance",
    does: "Pick a position you hold and see the strongest recorded arguments and votes on the other side." },
  { key: "drift", name: "Drift check-in",
    does: "Every so often, answer the same questions again and see what has changed since last time." },
];
