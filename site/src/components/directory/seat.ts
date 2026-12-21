// The politician directory's seat and service facts (V4 WP-7; IMPLEMENTATIONv4.md §3.2
// "§8 Directory", prompt §8). Pure functions over a member record, used by /federal and
// /compare so a seat reads the same in both.
//
// At-Large (prompt §8, §3.2 F): a House record with `district: 0` is the state's or
// territory's single at-large seat. It prints "At-Large", never "District 0" or "-0".
//
// Current or former: a member is current while one of their terms covers the record's
// own date (`holdsSeatAsOf`, the same rule "Your representatives" uses), not the
// `serving` flag, which by its definition keeps members whose terms have ended.
//
// Congress: a member is listed under a covered Congress when one of their terms overlaps
// its two years. A Congress begins on January 3 of the year 1789 + 2 x (n - 1) (the
// Twentieth Amendment's date) and ends on January 3 two years later. Mechanical: no
// cutoff, no minimum length of service.
import type { Member } from "../../lib/data";
import { holdsSeatAsOf } from "../../lib/data";

/** "GA-3", "AK At-Large", "VA" (a senator: the state alone). */
export function seatCode(m: Pick<Member, "state" | "district" | "chamber">): string {
  if (m.chamber === "senate" || m.district == null) return m.state;
  return m.district === 0 ? `${m.state} At-Large` : `${m.state}-${m.district}`;
}

/** True for a House seat recorded as `district: 0`. */
export function isAtLarge(m: Pick<Member, "district" | "chamber">): boolean {
  return m.chamber === "house" && m.district === 0;
}

export function isCurrent(m: Member, asOf: string): boolean {
  return holdsSeatAsOf(m, asOf);
}

/** The latest term end on the record, for a former member ("Served until Jan 3, 2025"). */
export function servedUntil(m: Member): string | null {
  const ends = m.terms.map((t) => t.end).filter(Boolean).sort();
  return ends.length ? ends[ends.length - 1] : null;
}

/** The first and last day of Congress `n` (ISO dates). */
export function congressSpan(n: number): { start: string; end: string } {
  const y = 1789 + 2 * (n - 1);
  return { start: `${y}-01-03`, end: `${y + 2}-01-03` };
}

/** Which of the covered Congresses a member's terms overlap. */
export function congressesServed(m: Member, covered: number[]): number[] {
  return covered.filter((n) => {
    const { start, end } = congressSpan(n);
    return m.terms.some((t) => t.start < end && (t.end_projected || t.end > start));
  });
}

/** "2023–2024" for the 118th. */
export function congressYears(n: number): string {
  const y = 1789 + 2 * (n - 1);
  return `${y}–${y + 1}`;
}
