// P10 (f): the stages of the bill process (§5 Phase 5 task 1: introduced -> committee ->
// floor -> other chamber -> to president -> law / died), as the stage tracker and "what is
// left" show them. The ORDER is §5's. The display words are placeholders until Phase 5
// ratifies its own; Phase 5 maps action codes to these stages in its own code and records
// the mapping in docs/data-contract.md. Nothing evaluative lives here.

export const STAGES: string[] = ["Introduced", "Committee", "Floor vote", "Other chamber", "To the president"];

/** The two ends a bill can reach after the last stage. */
export const ENDS = { law: "Became law", died: "Died" } as const;
export type End = keyof typeof ENDS;
