// Congress at a glance (section C) and recent history (section H), V4
// (IMPLEMENTATIONv4.md §3.2 C and H, §5.1 T-7; prompt §6 C and H; WP-4).
//
// Counts only, from the same stories the feed shows (lib/v4/feed.ts), so a figure and
// the list it links to can never disagree:
//   recorded votes   roll calls held in the chamber in the period
//   measures passed  distinct measures with a "Passed/agreed to in <chamber>" line, or a
//                    roll call that resolved the measure and was carried
//   measures failed  the same for "Failed of passage/not agreed to in <chamber>" and a
//                    resolving roll call that was not carried
// Session status and the next scheduled meeting are not in the record this build
// reads, so those rows are omitted, not shown blank (§3.2 C). Periods are calendar
// weeks, Monday to Sunday, counted back from the record date, never from the build
// clock; their labels print dates.
//
// Section H counts the same records per day for the last four calendar weeks. No item
// is called major or significant: the record carries no such mark (§3.2 H).
import type { Chamber } from "../data";
import {
  addDays, congressWindow, federalRolls, feedDays, recordDate, rollDay, weekStart,
  type FeedDay,
} from "./feed";
import { isNominationQuestion } from "./outcome";

export interface ChamberCounts {
  votes: number;
  passed: number;
  failed: number;
  /** Recorded votes per day of the period, oldest first (the small bar chart). */
  per_day: { date: string; votes: number }[];
}
export interface ScoreboardPeriod {
  key: "day" | "week" | "lastweek";
  from: string;
  to: string;
  /** The last day of the period the record can cover (the record date at most). */
  through: string;
  house: ChamberCounts;
  senate: ChamberCounts;
}

let _days: Map<string, FeedDay> | null = null;
/** Feed days for the last 35 days of the record, by date. */
function daysByDate(): Map<string, FeedDay> {
  if (_days) return _days;
  const d0 = recordDate();
  _days = new Map(feedDays(addDays(weekStart(d0), -28), d0).map((d) => [d.date, d]));
  return _days;
}

function counts(chamber: Chamber, from: string, to: string): ChamberCounts {
  const rolls = federalRolls().filter((rc) => rc.chamber === chamber && rollDay(rc) >= from && rollDay(rc) <= to);
  const passed = new Set<string>();
  const failed = new Set<string>();
  for (const [date, day] of daysByDate()) {
    if (date < from || date > to) continue;
    for (const s of day.stories) {
      if (!s.bill_id) continue;
      if (s.passed_in.includes(chamber)) passed.add(s.bill_id);
      if (s.failed_in.includes(chamber)) failed.add(s.bill_id);
    }
  }
  const per_day: ChamberCounts["per_day"] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    per_day.push({ date: d, votes: rolls.filter((rc) => rollDay(rc) === d).length });
  }
  return { votes: rolls.length, passed: passed.size, failed: failed.size, per_day };
}

export function scoreboard(): ScoreboardPeriod[] {
  const d0 = recordDate();
  const ws = weekStart(d0);
  const periods: [ScoreboardPeriod["key"], string, string, string][] = [
    ["day", d0, d0, d0],
    ["week", ws, addDays(ws, 6), d0],
    ["lastweek", addDays(ws, -7), addDays(ws, -1), addDays(ws, -1)],
  ];
  return periods.map(([key, from, to, through]) => ({
    key, from, to, through,
    house: counts("house", from, through),
    senate: counts("senate", from, through),
  }));
}

/** The view behind a figure. /congress carries the record's latest 7 days; a range
 *  that starts earlier opens the month page holding its last day. The feed script
 *  applies these parameters; where a range crosses the page's first day (a week that
 *  starts in the month before), the page shows its own dates and links to the rest.
 *  With JavaScript off the link opens the whole page, which contains its rows. */
export function feedHref(p: { chamber?: Chamber; show: string; from: string; to: string }): string {
  const q = new URLSearchParams();
  if (p.chamber) q.set("chamber", p.chamber);
  q.set("show", p.show);
  q.set("from", p.from);
  q.set("to", p.to);
  const page = p.from >= congressWindow().from ? "/congress" : `/congress/${p.to.slice(0, 7)}`;
  return `${page}?${q.toString()}#feed`;
}

// --- Section H -----------------------------------------------------------------------

/** One day's counts. Every figure is a count of records; none is ranked. */
export interface HistoryCounts {
  introduced: number;
  votes: number;
  passed_house: number;
  passed_senate: number;
  became_law: number;
  failed: number;
  /** Veto messages and veto-override roll calls. */
  vetoes: number;
  /** Roll calls whose recorded class is amendment. */
  amendment_votes: number;
  /** Roll calls on a nomination itself (not cloture on one). */
  nomination_votes: number;
  /** Feed stories that day (every floor action and vote, grouped). Not a table row:
   *  it decides whether a calendar day links to its list. */
  stories: number;
}
export const HISTORY_ROWS: readonly { key: keyof HistoryCounts; label: string; show: string }[] = [
  { key: "introduced", label: "Bills and resolutions introduced", show: "introduced" },
  { key: "votes", label: "Recorded votes", show: "votes" },
  { key: "passed_house", label: "Passed the House", show: "passed" },
  { key: "passed_senate", label: "Passed the Senate", show: "passed" },
  { key: "became_law", label: "Became law", show: "law" },
  { key: "failed", label: "Failed", show: "failed" },
  { key: "vetoes", label: "Vetoes and veto-override votes", show: "vetoes" },
  { key: "amendment_votes", label: "Recorded amendment votes", show: "amendments" },
  { key: "nomination_votes", label: "Recorded votes on nominations", show: "nominations" },
];

export interface HistoryDay {
  date: string;
  /** False for days after the record date in the current week. */
  in_record: boolean;
  counts: HistoryCounts;
}
export interface HistoryWeek { from: string; to: string; days: HistoryDay[]; totals: HistoryCounts }

const zero = (): HistoryCounts => ({
  introduced: 0, votes: 0, passed_house: 0, passed_senate: 0, became_law: 0,
  failed: 0, vetoes: 0, amendment_votes: 0, nomination_votes: 0, stories: 0,
});

function dayCounts(date: string): HistoryCounts {
  return countsOf(daysByDate().get(date));
}

/** One day's counts, from its feed day (also used by the month pages). */
export function countsOf(day: FeedDay | undefined): HistoryCounts {
  const c = zero();
  if (!day) return c;
  c.introduced = day.introduced.length;
  c.stories = day.stories.length;
  for (const s of day.stories) {
    if (s.bill_id && s.passed_in.includes("house")) c.passed_house++;
    if (s.bill_id && s.passed_in.includes("senate")) c.passed_senate++;
    if (s.bill_id && s.failed_in.length) c.failed++;
    if (s.lead_kind === "became_law") c.became_law++;
    if (s.items.some((i) => i.cls === "vetoed")) c.vetoes++;
    for (const i of s.items) {
      if (!i.roll) continue;
      c.votes++;
      if (i.roll.vote_class === "veto_override") c.vetoes++;
      if (i.roll.vote_class === "amendment") c.amendment_votes++;
      if (isNominationQuestion(i.roll.question)) c.nomination_votes++;
    }
  }
  return c;
}

/** The last four calendar weeks, newest last (a calendar reads down). */
export function recentHistory(): HistoryWeek[] {
  const d0 = recordDate();
  const ws = weekStart(d0);
  const weeks: HistoryWeek[] = [];
  for (let w = 3; w >= 0; w--) {
    const from = addDays(ws, -7 * w);
    const days: HistoryDay[] = [];
    const totals = zero();
    // A measure counts once per week, as it does on the scoreboard (distinct measures).
    const sets = { passed_house: new Set<string>(), passed_senate: new Set<string>(), failed: new Set<string>(), became_law: new Set<string>() };
    for (let i = 0; i < 7; i++) {
      const date = addDays(from, i);
      const in_record = date <= d0;
      const counts = in_record ? dayCounts(date) : zero();
      for (const k of Object.keys(totals) as (keyof HistoryCounts)[]) totals[k] += counts[k];
      for (const s of daysByDate().get(date)?.stories ?? []) {
        if (!s.bill_id) continue;
        if (s.passed_in.includes("house")) sets.passed_house.add(s.bill_id);
        if (s.passed_in.includes("senate")) sets.passed_senate.add(s.bill_id);
        if (s.failed_in.length) sets.failed.add(s.bill_id);
        if (s.lead_kind === "became_law") sets.became_law.add(s.bill_id);
      }
      days.push({ date, in_record, counts });
    }
    for (const k of Object.keys(sets) as (keyof typeof sets)[]) totals[k] = sets[k].size;
    weeks.push({ from, to: addDays(from, 6), days, totals });
  }
  return weeks;
}
