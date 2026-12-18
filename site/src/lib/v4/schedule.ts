// Schedule, V4 (IMPLEMENTATIONv4.md §3.3, §5.1 T-8; WP-5). Reads
// data/schedule/latest.json, written by `uv run python -m ingest.schedule` from four
// official sources. Nothing here infers, promotes or invents an item: every status is
// the ingest's mapping of the source's own words (§3.3), and a view with no item says
// so. A missing file means the schedule has not been read; the section then shows the
// §3.2 E sentence and the official links.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { OutcomeKind, ScheduleItem, ScheduleStatus } from "./contracts";
import { getBill, votedBillIds } from "../data";

/** The repository's data/ folder. Found by walking up from this module, because a
 *  production build moves the module into a bundle chunk at a different depth than
 *  src/lib/v4/ (a fixed "../../../../" pointed above the repository there). */
function findDataDir(): string {
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 8; i++) {
    if (fs.existsSync(path.join(dir, "data", "manifest.json"))) return path.join(dir, "data");
    const up = path.dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return path.resolve(process.cwd(), "..", "data");
}

const DATA_DIR = findDataDir();

/** A schedule item as the ingest writes it: the contract plus optional fields. */
export interface ScheduleRecord extends ScheduleItem {
  week_of: string;
  ends_on?: string | null;
  status_note?: string | null;
  measure?: string | null;
  category?: string | null;
  meeting_type?: string | null;
  location?: string | null;
}

export interface FloorLog {
  legislative_day: string;
  convened_at: string | null;
  convened_text: string | null;
  next_convenes_at: string | null;
  adjourn_to_meet_text: string | null;
  source_url: string;
  source_publisher: string;
  fetched_at: string;
}

export interface SourceRead {
  key: string;
  publisher: string;
  url: string;
  fetched_at: string;
  outcome: "read" | "not_published";
  items: number;
}

export interface ScheduleFile {
  window: { as_of: string; this_week: string; next_week: string; end: string };
  fetched_at: string;
  items: ScheduleRecord[];
  house_floor_log: FloorLog | null;
  sources: SourceRead[];
  quarantined: string[];
  unmapped_statuses: string[];
  week: string | null;
}

/** §3.2 E / WP-5 Done: a fetch older than this says so. */
export const STALE_HOURS = 36;

/** Where the chambers publish their schedules (§3.3, verified 2026-12-17). Shown with
 *  every empty state, so a reader always has the official place to look. */
export const OFFICIAL_LINKS = {
  houseFloor: { href: "https://docs.house.gov/floor/", label: "House floor, this week", publisher: "Clerk of the House" },
  senateFloor: { href: "https://www.senate.gov/legislative/floor_activity_pail.htm", label: "Senate floor activity", publisher: "U.S. Senate" },
} as const;

let cached: ScheduleFile | null | undefined;

/** data/schedule/latest.json, or null when the schedule has never been read. */
export function getSchedule(): ScheduleFile | null {
  if (cached !== undefined) return cached;
  const file = path.join(DATA_DIR, "schedule", "latest.json");
  cached = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf-8")) as ScheduleFile) : null;
  return cached;
}

/** Schedule items from data/schedule/latest.json; empty until ingested. */
export function scheduleItems(): ScheduleItem[] {
  return getSchedule()?.items ?? [];
}

// --- Status (§3.3 mapping, §4.4 marks) ----------------------------------------------

export const STATUS_LABEL: Record<ScheduleStatus, string> = {
  confirmed: "Confirmed",
  expected: "Expected",
  tentative: "Tentative",
  postponed: "Postponed",
  canceled: "Canceled",
};

/** §4.4: Scheduled (diamond) for Confirmed and Expected; Pending (dashed circle) for
 *  Tentative; Postponed and Canceled take the neutral square and are struck through. */
export const STATUS_MARK: Record<ScheduleStatus, OutcomeKind> = {
  confirmed: "scheduled",
  expected: "scheduled",
  tentative: "pending",
  postponed: "decided",
  canceled: "decided",
};

export function isCalledOff(item: ScheduleItem): boolean {
  return item.status === "postponed" || item.status === "canceled";
}

// --- Dates, in Eastern time as the sources give them ----------------------------------

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function ymd(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return { y, m, d };
}

/** "2026-12-17" -> "Dec 17". */
export function shortDate(iso: string): string {
  const { m, d } = ymd(iso);
  return `${MONTHS[m - 1]} ${d}`;
}

/** "2026-12-17" -> "Thu, Dec 17". */
export function dayLabel(iso: string): string {
  const { y, m, d } = ymd(iso);
  return `${DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${MONTHS[m - 1]} ${d}`;
}

/** Add days to a YYYY-MM-DD date. */
export function addDays(iso: string, days: number): string {
  const { y, m, d } = ymd(iso);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** "2026-12-17T11:00:00-05:00" -> "11:00 a.m. ET"; null for a date with no time. The
 *  wall-clock part is the source's Eastern time; the offset is only carried. */
export function timeLabel(startsAt: string | null): string | null {
  if (!startsAt || startsAt.length <= 10) return null;
  const [h, min] = startsAt.slice(11, 16).split(":").map(Number);
  const suffix = h < 12 ? "a.m." : "p.m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(min).padStart(2, "0")} ${suffix} ET`;
}

/** The Eastern date a fetch stamp (UTC ISO) falls on, by the same US rule the ingest
 *  uses (second Sunday of March to first Sunday of November). */
export function easternDate(utcIso: string): string {
  const t = new Date(utcIso);
  const y = t.getUTCFullYear();
  const nthSunday = (month: number, n: number) => {
    const first = new Date(Date.UTC(y, month, 1));
    return 1 + ((7 - first.getUTCDay()) % 7) + 7 * (n - 1);
  };
  const start = Date.UTC(y, 2, nthSunday(2, 2), 7);
  const end = Date.UTC(y, 10, nthSunday(10, 1), 6);
  const offset = t.getTime() >= start && t.getTime() < end ? -4 : -5;
  return new Date(t.getTime() + offset * 3600_000).toISOString().slice(0, 10);
}

/** "Read Dec 17": the date shown on every item (§3.3: a schedule read last night can be
 *  stale by morning). */
export function readLabel(fetchedAt: string): string {
  return `read ${shortDate(easternDate(fetchedAt))}`;
}

/** Hours between the oldest source read and `now`. */
export function ageHours(schedule: ScheduleFile, now: Date = new Date()): number {
  return (now.getTime() - new Date(schedule.fetched_at).getTime()) / 3600_000;
}

export function isStale(schedule: ScheduleFile, now: Date = new Date()): boolean {
  return ageHours(schedule, now) > STALE_HOURS;
}

// --- Views (Today, Tomorrow, This week, Next week; prompt §6 E) -----------------------

export type ViewKey = "day0" | "day1" | "week0" | "week1";

export interface ScheduleView {
  key: ViewKey;
  /** What the built page prints: dates only. A script adds "Today", "Tomorrow", "This
   *  week" or "Next week" only when the reader's own date makes the word true. */
  label: string;
  /** The label after a relative word ("Thu, Dec 17", "Dec 14 – 20"). */
  short: string;
  /** Relative words a script may add, each with the reader dates (Eastern) on which it
   *  is true. */
  relative: { word: string; days: string[] }[];
  from: string;
  to: string;
  /** The Monday of the House weekly list this view draws on. */
  week: string;
  kind: "day" | "week";
}

/** "2026-12-14" -> "Dec 14 – 20"; across a month, "Dec 28 – Jan 3". */
export function weekSpan(monday: string): string {
  const sunday = addDays(monday, 6);
  const end = sunday.slice(5, 7) === monday.slice(5, 7) ? String(ymd(sunday).d) : shortDate(sunday);
  return `${shortDate(monday)} – ${end}`;
}

export function views(schedule: ScheduleFile): ScheduleView[] {
  const { as_of, this_week, next_week } = schedule.window;
  const tomorrow = addDays(as_of, 1);
  const weekDays = (monday: string) => Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  return [
    {
      key: "day0", label: dayLabel(as_of), short: dayLabel(as_of), relative: [{ word: "Today", days: [as_of] }],
      from: as_of, to: as_of, week: this_week, kind: "day",
    },
    {
      key: "day1", label: dayLabel(tomorrow), short: dayLabel(tomorrow),
      relative: [{ word: "Tomorrow", days: [as_of] }, { word: "Today", days: [tomorrow] }],
      from: tomorrow, to: tomorrow, week: tomorrow >= next_week ? next_week : this_week, kind: "day",
    },
    {
      key: "week0", label: `Week of ${shortDate(this_week)}`, short: weekSpan(this_week),
      relative: [{ word: "This week", days: weekDays(this_week) }],
      from: this_week, to: addDays(this_week, 6), week: this_week, kind: "week",
    },
    {
      key: "week1", label: `Week of ${shortDate(next_week)}`, short: weekSpan(next_week),
      relative: [{ word: "Next week", days: weekDays(this_week) }, { word: "This week", days: weekDays(next_week) }],
      from: next_week, to: addDays(next_week, 6), week: next_week, kind: "week",
    },
  ];
}

export interface ChamberView {
  chamber: "house" | "senate";
  /** House: the weekly list's Expected items (no day). Senate: always empty (§3.3). */
  floor: ScheduleRecord[];
  /** Whether a House weekly list was published for the view's week. */
  floorListPublished: boolean;
  /** Dated items (committee meetings), by start. */
  meetings: ScheduleRecord[];
  /** Senate non-session periods touching the view. */
  periods: ScheduleRecord[];
}

function itemDay(item: ScheduleRecord): string {
  return (item.starts_at ?? item.week_of).slice(0, 10);
}

export function chamberView(schedule: ScheduleFile, view: ScheduleView, chamber: "house" | "senate"): ChamberView {
  const mine = schedule.items.filter((i) => i.chamber === chamber);
  const floor = chamber === "house" ? mine.filter((i) => i.kind === "floor" && i.week_of === view.week) : [];
  const meetings = mine
    .filter((i) => i.kind === "committee" && itemDay(i) >= view.from && itemDay(i) <= view.to)
    .sort((a, b) => (a.starts_at ?? "").localeCompare(b.starts_at ?? "") || a.id.localeCompare(b.id));
  const periods = mine.filter(
    (i) => i.kind === "non_session" && (i.starts_at ?? "") <= view.to && (i.ends_on ?? i.starts_at ?? "") >= view.from,
  );
  const weekly = schedule.sources.find((s) => s.key === `house-weekly-${view.week}`);
  return { chamber, floor, floorListPublished: weekly?.outcome === "read", meetings, periods };
}

/** Meetings grouped by Eastern day, in order. */
export function byDay(items: ScheduleRecord[]): { day: string; items: ScheduleRecord[] }[] {
  const groups = new Map<string, ScheduleRecord[]>();
  for (const item of items) {
    const day = itemDay(item);
    groups.set(day, [...(groups.get(day) ?? []), item]);
  }
  return [...groups.entries()].map(([day, list]) => ({ day, items: list }));
}

// --- Links -------------------------------------------------------------------------

/** A measure named by an item: its page here when it reached a recorded vote, else its
 *  congress.gov record from data/bills, else nothing (the official wording stands). */
export function billLink(billId: string): { href: string; internal: boolean } | null {
  if (votedBillIds().has(billId)) return { href: `/b/${billId}`, internal: true };
  const bill = getBill(billId);
  return bill?.source_url ? { href: bill.source_url, internal: false } : null;
}

/** "House met Dec 17, convened 9:00 a.m." (§3.2 A), from the floor log; null when the
 *  log carries no convening time. */
export function convenedLine(log: FloorLog | null): string | null {
  if (!log?.convened_at) return null;
  return `House met ${shortDate(log.legislative_day)}, convened ${timeLabel(log.convened_at)}`;
}

/** §3.3's status mapping, word for word as built in ingest/schedule.py. Rendered in full
 *  on /congress/upcoming (and offered to /methods, WP-13) from this table. */
export const STATUS_RULES: { source: string; status: ScheduleStatus; shown: string }[] = [
  { source: "House weekly floor list (Clerk of the House), any category", status: "expected", shown: "May be considered that week. No day, no time: the list gives none." },
  { source: "Committee meeting listed by congress.gov as Scheduled", status: "confirmed", shown: "Date and time, Eastern." },
  { source: "Committee meeting listed by congress.gov as Rescheduled", status: "confirmed", shown: "Date and time, Eastern, with \"Rescheduled\" beside it." },
  { source: "Committee meeting listed by congress.gov as Postponed", status: "postponed", shown: "Kept in the list, struck through." },
  { source: "Committee meeting listed by congress.gov as Canceled", status: "canceled", shown: "Kept in the list, struck through." },
  { source: "Senate hearings list (U.S. Senate), which carries no status, for a meeting congress.gov does not list", status: "tentative", shown: "Date and time, Eastern. A meeting congress.gov lists takes its status from there." },
  { source: "Senate tentative legislative schedule: a period the Senate expects not to be in session", status: "tentative", shown: "The period's dates and the Senate's description." },
];
