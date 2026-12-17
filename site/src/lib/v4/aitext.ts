// AI-written text, V4 (IMPLEMENTATIONv4.md §6). Stub created by WP-1; WP-12 owns it.
// No file exists under data/ai-text/, so every lookup returns null and every page
// renders from the deterministic templates of §5.1.
import type { AiTextRecord } from "./contracts";

/** The current, non-withdrawn AI text for a bill, or null. */
export function aiTextFor(billId: string): AiTextRecord | null {
  void billId;
  return null;
}

/** True once any AI text is published. Drives the /methods disclosure (disclosure.ts)
 *  and test:ai-labels. */
export const AI_TEXT_PUBLISHED = false;
