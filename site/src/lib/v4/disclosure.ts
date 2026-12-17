// /methods disclosure strings, V4 (IMPLEMENTATIONv4.md §6.5). Stub created by WP-1;
// WP-12 owns it, and the commit that publishes the first data/ai-text/ file flips the
// /methods lead sentence here (rule 0, OD-2), keyed on AI_TEXT_PUBLISHED in aitext.ts.
// WP-13 reads it.
//
// Until then it supplies nothing: null means "the page keeps the sentence it has".

/** The /methods lead sentence about automated text, or null to keep the page's own. */
export function methodsAiSentence(): string | null {
  return null;
}
