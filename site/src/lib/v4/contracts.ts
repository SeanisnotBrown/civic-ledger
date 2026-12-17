// Shared contracts, V4 (IMPLEMENTATIONv4.md §7.3 WP-1). The types every work package
// builds against, so packages running in parallel agree on shapes before any of them
// has data. WP-1 owns this file: a change goes to the WP-1 owner as a request in a
// status note (§7.1 rule 2).
//
// Conventions, from the existing data contract:
//   - null means "not collected" (the D27 sentinel), never "none";
//   - dates are ISO 8601 strings; a date without a time is YYYY-MM-DD;
//   - every item that states a fact carries the official URL it came from.

/** The five outcome kinds (§4.4). The mark describes the question voted on. */
export type OutcomeKind = "passed" | "failed" | "scheduled" | "pending" | "decided";

/** An outcome as a page shows it: the kind picks the mark and colour, the label is
 *  printed beside it. For a roll call the label is the chamber's own `result` words
 *  (or the closed-table wording in outcome.ts); nothing is inferred from counts. */
export interface Outcome {
  kind: OutcomeKind;
  /** The printed label, e.g. "Passed", "Failed", "Motion to Table Agreed to". */
  label: string;
  /** The exact source string the outcome was mapped from (`result`, a status). */
  source_text: string;
  /** True only when the question resolved the measure itself, or a nomination
   *  (K-07 `resolvesMeasure()`); procedural questions take kind "decided". */
  resolves_measure: boolean;
}

/** A homepage or feed story (§5.1, §5.2; WP-3 and WP-4). Built from the record by
 *  templates; any AI text arrives separately as an AiTextRecord and is labeled. */
export interface Story {
  id: string;
  chamber: "house" | "senate" | "both";
  /** The R-LEAD tier, 1 (became law) to 6 (nomination); null when not a lead story. */
  tier: 1 | 2 | 3 | 4 | 5 | 6 | null;
  /** YYYY-MM-DD of the action. */
  date: string;
  bill_id: string | null;
  roll_id: string | null;
  outcome: Outcome | null;
  /** T-1 headline (template, never AI). */
  headline: string;
  /** T-2 tally line, when the story is a recorded vote. */
  tally: { yea: number; nay: number; present: number; not_voting: number } | null;
  /** T-3 threshold sentence; null unless the record carries the requirement. */
  threshold_sentence: string | null;
  /** The official record this story rests on. Every story has one (test:links). */
  source_url: string;
  /** Site page for the full record (/v/..., /b/...), when one is built. */
  href: string | null;
  /** A named member's official portrait, by bioguide id, for the image rule (a). */
  portrait_member: string | null;
}

/** Site status for a schedule item (§3.3). Never promoted beyond what the source
 *  says. */
export type ScheduleStatus = "confirmed" | "expected" | "tentative" | "postponed" | "canceled";

/** One schedule item (§3.3; WP-5). Mirrors data/schedule/<iso-week>.json. */
export interface ScheduleItem {
  id: string;
  chamber: "house" | "senate";
  kind: "floor" | "committee" | "non_session";
  title_official: string;
  bill_ids: string[];
  committee: string | null;
  /** ISO date-time with offset, or a date alone when the source gives no time. */
  starts_at: string | null;
  status: ScheduleStatus;
  /** The source's own words for the status (e.g. "May be considered this week"). */
  status_source_text: string;
  source_url: string;
  source_publisher: string;
  /** When Civic Ledger read the source. Shown on every item. */
  fetched_at: string;
}

/** AI-written plain-English text for one measure (§6.2, §6.4; WP-12). Mirrors
 *  data/ai-text/bills/<bill_id>.json. Rendered only inside components/ai/AiText.astro,
 *  which prints the §6.3 label. */
export interface AiTextRecord {
  bill_id: string;
  plain_title: string | null;
  summary: string | null;
  why_it_matters: string | null;
  model: string;
  prompt_version: string;
  input_sha256: string;
  /** The CRS summary the text was written from, and its version date. */
  source_url: string;
  source_version_date: string;
  generated_at: string;
  status: "ai_unreviewed";
}

/** One entry of the build-time search index (WP-10). */
export interface SearchEntry {
  kind: "member" | "state" | "district" | "bill" | "topic" | "roll_call";
  /** What the reader sees. */
  label: string;
  /** Secondary line: party and state, bill number, date. */
  detail: string | null;
  /** A built page on this site, or an official URL when the item has no page. */
  href: string;
  /** Lower-cased words the entry matches on. */
  terms: string[];
}
