// Your representatives, V4 (IMPLEMENTATIONv4.md §3.2 F). Stub created by WP-1; WP-6
// owns it. WP-6 adds the saved choice on the device (with its /privacy line in the
// same commit). Until then nothing is stored or read: no choice exists.

export interface RepsChoice {
  /** Two-letter state code. */
  state: string;
  /** House district number; null for a state's at-large seat or when not chosen. */
  district: number | null;
}

/** The reader's saved choice, or null. WP-1 stores nothing. */
export function savedChoice(): RepsChoice | null {
  return null;
}
