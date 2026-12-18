"""Schedule ingest: what the House and Senate have published as coming next
(IMPLEMENTATIONv4.md §3.3; WP-5). Run: `uv run python -m ingest.schedule`.

Four official sources, read slowly through `ingest/cache.py` (raw body cached before
it is parsed, one request per second per host):

  1. House weekly floor list (Clerk of the House)      -> kind "floor", Expected
  2. House floor log (Clerk of the House)              -> `house_floor_log`, a dated fact
  3. Senate tentative schedule + hearings (U.S. Senate) -> "non_session" / "committee"
  4. congress.gov committee meetings (Library of Congress) -> "committee"

Status mapping, fixed by §3.3 (nothing is promoted):

  House weekly list, any category        -> expected   ("May be considered this week")
  Committee meeting Scheduled            -> confirmed
  Committee meeting Rescheduled          -> confirmed  (status_note "Rescheduled")
  Committee meeting Postponed / Canceled -> postponed / canceled (kept, never dropped)
  Senate hearings.xml, no status field   -> confirmed only when congress.gov lists the
                                            same meeting as Scheduled; else tentative
  Senate non-session period              -> tentative

There is no official machine-readable list of measures scheduled for the Senate
floor (§3.3), so no Senate floor item is ever produced.

Output: `data/schedule/<YYYY-Www>.json` per ISO week (this week and next) and
`data/schedule/latest.json`. Every item carries `source_url`, `source_publisher` and
`fetched_at` (when Civic Ledger read the source, from the cache sidecar). A source
that cannot be read stops the run with nothing written, so a partial schedule is
never published; a week for which the House has published no list is not an error.
An item whose text holds a banned word (rule 6, `ingest/checks/banned_words.py`) is
quarantined: left out and counted. A committee status outside the table is left out
and listed, never guessed.

This tree is not recomputable (the sources change by the hour), so `verify-recompute`
does not cover it; the schema and `site/scripts/check-schedule.mjs` do.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections.abc import Callable
from datetime import UTC, date, datetime, timedelta, timezone
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, ConfigDict

from ingest.cache import CachedResponse, atomic_write_text, repo_root
from ingest.checks.banned_words import BANNED
from ingest.sources import committee_meetings, house_floor, senate_schedule

SCHEDULE_DIR = repo_root() / "data" / "schedule"
SCHEMA_PATH = repo_root() / "data" / "schema" / "schedule.schema.json"

# How far back the congress.gov list is read, by update date. A meeting is noticed
# about a week ahead (House rule XI); 30 days of updates covers every meeting in the
# two-week window that was posted or changed in the last month.
UPDATE_WINDOW_DAYS = 30
# How many days back the floor log is looked for (the last day the House met).
FLOOR_LOG_LOOKBACK_DAYS = 7

Status = Literal["confirmed", "expected", "tentative", "postponed", "canceled"]

HOUSE_EXPECTED_TEXT = "May be considered this week"
SENATE_NO_STATUS_TEXT = "The Senate's hearings list carries no status"

# §3.3, congress.gov `meetingStatus` -> (site status, status_note). Closed: anything
# else is left out and listed in the run report.
COMMITTEE_STATUS: dict[str, tuple[Status, str | None]] = {
    "Scheduled": ("confirmed", None),
    "Rescheduled": ("confirmed", "Rescheduled"),
    "Postponed": ("postponed", None),
    "Canceled": ("canceled", None),
    "Cancelled": ("canceled", None),
}


class _Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class ScheduleItem(_Strict):
    """One item. Mirrors `ScheduleItem` in site/src/lib/v4/contracts.ts, plus the
    fields after `fetched_at`, which the site reads as optional."""

    id: str
    chamber: Literal["house", "senate"]
    kind: Literal["floor", "committee", "non_session"]
    title_official: str
    bill_ids: list[str]
    committee: str | None
    # ISO date-time with the Eastern offset, or YYYY-MM-DD when the source gives no
    # time, or None when it gives no day (the House weekly list).
    starts_at: str | None
    status: Status
    status_source_text: str
    source_url: str
    source_publisher: str
    fetched_at: str
    # Monday (YYYY-MM-DD) of the week the item is listed under.
    week_of: str
    # Last day of a non-session period (YYYY-MM-DD); None otherwise.
    ends_on: str | None = None
    # "Rescheduled" beside a confirmed meeting (§3.3); None otherwise.
    status_note: str | None = None
    # The measure as the House list prints it ("H.R. 3307", "S. ____").
    measure: str | None = None
    # The House list category, verbatim ("Items that may be considered ...").
    category: str | None = None
    # The meeting's type in the source's words ("Hearing", "Markup", "Open Hearing").
    meeting_type: str | None = None
    location: str | None = None


class FloorLog(_Strict):
    """The House floor log's last legislative day (§3.2 A, §7.3 WP-5)."""

    legislative_day: str
    convened_at: str | None
    convened_text: str | None
    next_convenes_at: str | None
    adjourn_to_meet_text: str | None
    source_url: str
    source_publisher: str
    fetched_at: str


class SourceRead(_Strict):
    key: str
    publisher: str
    url: str
    fetched_at: str
    # "read": parsed; "not_published": the source answered but holds no list for
    # this period (the House "File Not Found" page, a 404 for a day or year).
    outcome: Literal["read", "not_published"]
    items: int


class Window(_Strict):
    as_of: str
    this_week: str
    next_week: str
    end: str


class ScheduleFile(_Strict):
    """data/schedule/latest.json and data/schedule/<YYYY-Www>.json."""

    window: Window
    # The oldest read among the sources used: the schedule is at least this fresh.
    fetched_at: str
    items: list[ScheduleItem]
    house_floor_log: FloorLog | None
    sources: list[SourceRead]
    quarantined: list[str]
    unmapped_statuses: list[str]
    # Set on a per-week file: the ISO week it holds ("2026-W51"); None on latest.json.
    week: str | None = None


# --- Eastern time without tzdata ------------------------------------------------------
#
# The sources write Eastern local times with no offset (Senate, Clerk) or UTC
# (congress.gov). This Python has no tz database and no dependency is added (§7.1 rule
# 6), so the US rule since 2007 is written out: daylight time from the second Sunday
# of March, 2:00 a.m. local, to the first Sunday of November, 2:00 a.m. local.

EST = timedelta(hours=-5)
EDT = timedelta(hours=-4)


def _nth_sunday(year: int, month: int, n: int) -> date:
    first = date(year, month, 1)
    first_sunday = first + timedelta(days=(6 - first.weekday()) % 7)
    return first_sunday + timedelta(weeks=n - 1)


def eastern_offset_local(local: datetime) -> timedelta:
    """Offset for an Eastern wall-clock time (naive)."""
    midnight = datetime.min.time()
    start = datetime.combine(_nth_sunday(local.year, 3, 2), midnight) + timedelta(hours=2)
    end = datetime.combine(_nth_sunday(local.year, 11, 1), midnight) + timedelta(hours=2)
    return EDT if start <= local < end else EST


def to_eastern(moment: datetime) -> datetime:
    """An aware moment -> the same moment as Eastern wall-clock time, with offset."""
    utc = moment.astimezone(UTC).replace(tzinfo=None)
    start = datetime.combine(_nth_sunday(utc.year, 3, 2), datetime.min.time()) + timedelta(hours=7)
    end = datetime.combine(_nth_sunday(utc.year, 11, 1), datetime.min.time()) + timedelta(hours=6)
    offset = EDT if start <= utc < end else EST
    return (utc + offset).replace(tzinfo=timezone(offset))


def local_iso(local: datetime) -> str:
    """Eastern wall-clock (naive) -> ISO 8601 with its offset."""
    return local.replace(tzinfo=timezone(eastern_offset_local(local))).isoformat()


def monday_of(day: date) -> date:
    return day - timedelta(days=day.weekday())


def iso_week_name(monday: date) -> str:
    year, week, _ = monday.isocalendar()
    return f"{year}-W{week:02d}"


# --- Helpers ---------------------------------------------------------------------------

_BANNED_RE = re.compile("|".join(rf"\b{re.escape(t)}\b" for t in BANNED), re.IGNORECASE)


def has_banned_word(item: ScheduleItem) -> bool:
    text = " ".join(
        v for v in (item.title_official, item.committee, item.status_source_text,
                    item.category, item.meeting_type, item.location) if v
    )
    return _BANNED_RE.search(text) is not None


def fetched_at_of(resp: CachedResponse) -> str:
    """When the body was read from the source: the cache sidecar's stamp."""
    meta = json.loads(resp.path.with_suffix(".meta").read_text(encoding="utf-8"))
    return str(meta["fetched_at"])


class SourceError(Exception):
    """A source could not be read; the run writes nothing."""


# --- Builders (pure: parsed source dicts in, items out) ---------------------------------


def house_floor_items(parsed: dict, week: date, fetched_at: str) -> list[ScheduleItem]:
    items = []
    for row in parsed["items"]:
        title = row["floor_text"] or row["legis_num"]
        if not title:
            continue
        items.append(
            ScheduleItem(
                id=f"house-floor-{week.isoformat()}-{row['source_id']}",
                chamber="house",
                kind="floor",
                title_official=title,
                bill_ids=row["bill_ids"],
                committee=None,
                starts_at=None,
                status="expected",
                status_source_text=HOUSE_EXPECTED_TEXT,
                source_url=house_floor.weekly_page_url(week),
                source_publisher=house_floor.PUBLISHER,
                fetched_at=fetched_at,
                week_of=week.isoformat(),
                measure=row["legis_num"] or None,
                category=row["category"] or None,
            )
        )
    return items


def committee_item(
    meeting: dict, fetched_at: str, unmapped: list[str]
) -> ScheduleItem | None:
    """A congress.gov meeting -> item, or None (status outside the table: listed)."""
    chamber = meeting["chamber"]
    mapped = COMMITTEE_STATUS.get(meeting["status"])
    if mapped is None:
        unmapped.append(f"{chamber}-{meeting['event_id']}: {meeting['status'] or '(empty)'}")
        return None
    status, note = mapped
    local = to_eastern(meeting["date_utc"])
    return ScheduleItem(
        id=f"cm-{chamber}-{meeting['event_id']}",
        chamber=chamber,
        kind="committee",
        title_official=meeting["title"] or meeting["type"] or "Committee meeting",
        bill_ids=meeting["bill_ids"],
        committee="; ".join(meeting["committees"]) or None,
        starts_at=local.isoformat(),
        status=status,
        status_source_text=meeting["status"],
        status_note=note,
        source_url=committee_meetings.public_url(meeting["congress"], chamber, meeting["event_id"]),
        source_publisher=committee_meetings.PUBLISHER,
        fetched_at=fetched_at,
        week_of=monday_of(local.date()).isoformat(),
        meeting_type=meeting["type"],
        location=meeting["location"],
    )


def senate_hearing_item(hearing: dict, fetched_at: str) -> ScheduleItem:
    """A Senate hearings.xml meeting with no congress.gov record: tentative (§3.3)."""
    day = date.fromisoformat(hearing["date"])
    if hearing["time"]:
        local = datetime.fromisoformat(f"{hearing['date']}T{hearing['time']}")
        starts_at = local_iso(local)
    else:
        starts_at = hearing["date"]
    committee = hearing["committee"]
    if committee and hearing["sub_committee"]:
        committee = f"{committee}: {hearing['sub_committee']}"
    return ScheduleItem(
        id=f"cm-senate-{hearing['identifier']}",
        chamber="senate",
        kind="committee",
        title_official=hearing["matter"] or hearing["type"] or "Committee meeting",
        bill_ids=[],
        committee=committee,
        starts_at=starts_at,
        status="tentative",
        status_source_text=SENATE_NO_STATUS_TEXT,
        source_url=senate_schedule.HEARINGS_URL,
        source_publisher=senate_schedule.PUBLISHER,
        fetched_at=fetched_at,
        week_of=monday_of(day).isoformat(),
        meeting_type=hearing["type"],
        location=hearing["room"],
    )


def non_session_items(
    parsed: dict, year: int, window_start: date, window_end: date, fetched_at: str
) -> list[ScheduleItem]:
    items = []
    source_text = parsed["title"] or f"Tentative {year} Legislative Schedule"
    for p in parsed["periods"]:
        begin, end = date.fromisoformat(p["begin"]), date.fromisoformat(p["end"])
        if end < window_start or begin > window_end:
            continue
        title = p["action"] or "Expected non-legislative period"
        if p["note"]:
            title = f"{title} ({p['note']})"
        items.append(
            ScheduleItem(
                id=f"senate-ns-{p['begin']}",
                chamber="senate",
                kind="non_session",
                title_official=title,
                bill_ids=[],
                committee=None,
                starts_at=p["begin"],
                ends_on=p["end"],
                status="tentative",
                status_source_text=source_text,
                source_url=senate_schedule.schedule_url(year),
                source_publisher=senate_schedule.PUBLISHER,
                fetched_at=fetched_at,
                week_of=monday_of(max(begin, window_start)).isoformat(),
            )
        )
    return items


def floor_log_record(parsed: dict, url: str, fetched_at: str) -> FloorLog:
    def _iso(value: str | None) -> str | None:
        return local_iso(datetime.fromisoformat(value)) if value else None

    return FloorLog(
        legislative_day=parsed["legislative_day"],
        convened_at=_iso(parsed["convened_at"]),
        convened_text=parsed["convened_text"],
        next_convenes_at=_iso(parsed["next_convenes_at"]),
        adjourn_to_meet_text=parsed["adjourn_to_meet_text"],
        source_url=url,
        source_publisher=house_floor.PUBLISHER,
        fetched_at=fetched_at,
    )


def _item_day(item: ScheduleItem) -> date:
    return date.fromisoformat((item.starts_at or item.week_of)[:10])


def in_window(item: ScheduleItem, start: date, end: date) -> bool:
    if item.kind == "non_session":
        return True  # already filtered by overlap
    return start <= _item_day(item) <= end


def overlaps_week(item: ScheduleItem, monday: date) -> bool:
    sunday = monday + timedelta(days=6)
    if item.kind == "non_session":
        begin, last = date.fromisoformat(item.starts_at), date.fromisoformat(item.ends_on)
        return begin <= sunday and last >= monday
    if item.starts_at is None:
        return item.week_of == monday.isoformat()
    return monday <= _item_day(item) <= sunday


def sort_key(item: ScheduleItem) -> tuple:
    return (item.starts_at or item.week_of, item.chamber, item.kind, item.id)


# --- The run ---------------------------------------------------------------------------


Fetcher = Callable[..., CachedResponse]


def collect(
    today: date,
    now: datetime,
    *,
    fetch_weekly: Fetcher = house_floor.fetch_weekly,
    fetch_floor_log: Fetcher = house_floor.fetch_floor_log,
    fetch_senate_schedule: Fetcher = senate_schedule.fetch_schedule,
    fetch_hearings: Fetcher = senate_schedule.fetch_hearings,
    list_meetings: Callable[..., list[dict]] = committee_meetings.list_meetings,
    fetch_meeting: Fetcher = committee_meetings.fetch_detail,
) -> ScheduleFile:
    """Read every source and build the schedule for this week and next. Raises
    SourceError when a source cannot be read."""
    this_week = monday_of(today)
    next_week = this_week + timedelta(days=7)
    end = next_week + timedelta(days=6)
    items: list[ScheduleItem] = []
    sources: list[SourceRead] = []
    unmapped: list[str] = []

    quarantined: list[str] = []

    def add(new: list[ScheduleItem]) -> int:
        """Keep each item unless its text holds a banned word (then count it); return
        how many were kept, which is what a source's count reports."""
        kept = [i for i in new if not has_banned_word(i)]
        quarantined.extend(i.id for i in new if has_banned_word(i))
        items.extend(kept)
        return len(kept)

    def _read(fn: Fetcher, *args) -> CachedResponse:
        try:
            return fn(*args)
        except Exception as exc:  # network, HTTP status, credential
            raise SourceError(f"{getattr(fn, '__name__', 'fetch')}{args}: {exc}") from exc

    # 1. House weekly lists.
    for week in (this_week, next_week):
        resp = _read(fetch_weekly, week)
        parsed = house_floor.parse_weekly(resp.text)
        stamp = fetched_at_of(resp)
        kept_n = add(house_floor_items(parsed, week, stamp) if parsed else [])
        sources.append(SourceRead(
            key=f"house-weekly-{week.isoformat()}", publisher=house_floor.PUBLISHER,
            url=house_floor.weekly_url(week), fetched_at=stamp,
            outcome="read" if parsed else "not_published", items=kept_n,
        ))

    # 2. House floor log: the most recent day the House met, within the lookback.
    floor_log = None
    for back in range(FLOOR_LOG_LOOKBACK_DAYS):
        day = today - timedelta(days=back)
        resp = _read(fetch_floor_log, day)
        parsed = house_floor.parse_floor_log(resp.text) if resp.status == 200 else None
        if parsed and parsed["legislative_day"]:
            url = house_floor.floor_log_url(day)
            floor_log = floor_log_record(parsed, url, fetched_at_of(resp))
            sources.append(SourceRead(
                key="house-floor-log", publisher=house_floor.PUBLISHER, url=url,
                fetched_at=floor_log.fetched_at, outcome="read", items=0,
            ))
            break

    # 3. Senate tentative schedule, every year the window touches.
    for year in sorted({this_week.year, end.year}):
        resp = _read(fetch_senate_schedule, year)
        parsed = senate_schedule.parse_schedule(resp.text) if resp.status == 200 else None
        stamp = fetched_at_of(resp)
        kept_n = add(non_session_items(parsed, year, this_week, end, stamp) if parsed else [])
        sources.append(SourceRead(
            key=f"senate-schedule-{year}", publisher=senate_schedule.PUBLISHER,
            url=senate_schedule.schedule_url(year), fetched_at=stamp,
            outcome="read" if parsed else "not_published", items=kept_n,
        ))

    # 4. congress.gov committee meetings, both chambers.
    from_dt = (now - timedelta(days=UPDATE_WINDOW_DAYS)).strftime("%Y-%m-%dT00:00:00Z")
    to_dt = now.strftime("%Y-%m-%dT23:59:59Z")
    congress = committee_meetings.congress_for(today.year, today.month, today.day)
    # Every Senate meeting congress.gov holds, whatever its date or status: hearings.xml
    # defers to it for those (§3.3), so a moved meeting is never listed twice.
    api_senate_ids: set[str] = set()
    api_count = {"house": 0, "senate": 0}
    api_fetched: list[str] = []
    for chamber in ("house", "senate"):
        try:
            rows = list_meetings(congress, chamber, from_dt, to_dt)
        except Exception as exc:
            raise SourceError(f"committee-meeting list {chamber}: {exc}") from exc
        for row in rows:
            resp = _read(fetch_meeting, congress, chamber, row["event_id"], row["update_date"], now)
            meeting = committee_meetings.parse_meeting(resp.json())
            if meeting is None:
                continue
            meeting["chamber"] = chamber
            if chamber == "senate":
                api_senate_ids.add(meeting["event_id"])
            if not this_week <= to_eastern(meeting["date_utc"]).date() <= end:
                continue
            item = committee_item(meeting, fetched_at_of(resp), unmapped)
            if item is None:
                continue
            api_fetched.append(item.fetched_at)
            api_count[chamber] += add([item])
    for chamber in ("house", "senate"):
        sources.append(SourceRead(
            key=f"committee-meetings-{chamber}", publisher=committee_meetings.PUBLISHER,
            url=committee_meetings.list_url(congress, chamber),
            fetched_at=min(api_fetched) if api_fetched else now.isoformat(),
            outcome="read", items=api_count[chamber],
        ))

    # 5. Senate hearings.xml: a meeting congress.gov also lists is already in (its
    # status comes from there); the rest are tentative.
    resp = _read(fetch_hearings)
    hearings = senate_schedule.parse_hearings(resp.text)
    if hearings is None:
        raise SourceError("senate hearings.xml: not a hearings list")
    stamp = fetched_at_of(resp)
    added = 0
    for h in hearings:
        if h["identifier"] in api_senate_ids:
            continue
        item = senate_hearing_item(h, stamp)
        if in_window(item, this_week, end):
            added += add([item])
    sources.append(SourceRead(
        key="senate-hearings", publisher=senate_schedule.PUBLISHER,
        url=senate_schedule.HEARINGS_URL, fetched_at=stamp, outcome="read", items=added,
    ))

    items.sort(key=sort_key)
    stamps = [s.fetched_at for s in sources]
    return ScheduleFile(
        window=Window(as_of=today.isoformat(), this_week=this_week.isoformat(),
                      next_week=next_week.isoformat(), end=end.isoformat()),
        fetched_at=min(stamps),
        items=items,
        house_floor_log=floor_log,
        sources=sources,
        quarantined=sorted(quarantined),
        unmapped_statuses=sorted(unmapped),
    )


def _dumps(obj: object) -> str:
    return json.dumps(obj, sort_keys=True, indent=2, ensure_ascii=False) + "\n"


def write(schedule: ScheduleFile, out_dir: Path = SCHEDULE_DIR) -> list[Path]:
    """latest.json plus one file per week in the window."""
    written = [atomic_write_text(out_dir / "latest.json", _dumps(schedule.model_dump(mode="json")))]
    for monday_s in (schedule.window.this_week, schedule.window.next_week):
        monday = date.fromisoformat(monday_s)
        week = schedule.model_copy(update={
            "items": [i for i in schedule.items if overlaps_week(i, monday)],
            "week": iso_week_name(monday),
        })
        written.append(atomic_write_text(
            out_dir / f"{iso_week_name(monday)}.json", _dumps(week.model_dump(mode="json"))
        ))
    return written


def schema_text() -> str:
    return _dumps(ScheduleFile.model_json_schema())


def write_schema(path: Path | None = None) -> Path:
    return atomic_write_text(path or SCHEMA_PATH, schema_text())


def report(schedule: ScheduleFile) -> str:
    lines = [f"schedule: {len(schedule.items)} item(s), window {schedule.window.this_week}"
             f" to {schedule.window.end}, oldest read {schedule.fetched_at}"]
    for s in schedule.sources:
        lines.append(f"  {s.key}: {s.outcome}, {s.items} item(s)")
    log = schedule.house_floor_log
    lines.append(f"  house floor log: {log.legislative_day if log else 'none in the last week'}")
    lines.append(f"  quarantined (banned word): {len(schedule.quarantined)}")
    lines.append(f"  unmapped status (left out): {len(schedule.unmapped_statuses)}")
    lines.extend(f"    {u}" for u in schedule.unmapped_statuses)
    return "\n".join(lines)


def main(argv: list[str] | None = None, *, collect_fn=None, out_dir: Path | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="python -m ingest.schedule", description=__doc__.splitlines()[0]
    )
    parser.add_argument(
        "--schema", action="store_true", help="write data/schema/schedule.schema.json and exit"
    )
    parser.add_argument("--today", help="run as of this Eastern date, YYYY-MM-DD (default: now)")
    args = parser.parse_args(argv)
    if args.schema:
        print(f"wrote {write_schema()}")
        return 0
    now = datetime.now(UTC)
    today = date.fromisoformat(args.today) if args.today else to_eastern(now).date()
    try:
        schedule = (collect_fn or collect)(today, now)
    except (SourceError, committee_meetings.TruncatedListError) as exc:
        print(f"schedule: a source could not be read, nothing written: {exc}", file=sys.stderr)
        return 2
    for path in write(schedule, out_dir or SCHEDULE_DIR):
        print(f"wrote {path}")
    print(report(schedule))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
