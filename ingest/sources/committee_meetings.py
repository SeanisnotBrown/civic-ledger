"""Committee meetings, congress.gov API (IMPLEMENTATIONv4.md §3.3 row 5; WP-5).

Library of Congress, `api.congress.gov/v3/committee-meeting/{congress}/{chamber}`.
Auth is the `X-Api-Key` header (never the URL), the key already in `.env`.

Verified 2026-12-17 with cached calls:
  * The list's `fromDateTime` / `toDateTime` filter on the meeting's `updateDate`,
    **not** its date: a list for Dec 10-17 held a hearing dated Sep 15 that was
    updated on Dec 17. So the list is read over a trailing update window and every
    meeting's own `date` decides whether it is upcoming.
  * The list carries only `eventId`, `updateDate` and the detail URL; the date,
    `meetingStatus` (Scheduled, Canceled, Postponed, Rescheduled), type, title,
    committees and location are on the detail.
  * `date` is UTC ("2026-12-17T16:00:00Z" for an 11:00 a.m. Eastern hearing).
  * A Senate meeting's `eventId` equals the `identifier` in the Senate's own
    hearings.xml (338973 is in both), which is how the two are joined.

A detail is re-read only when the list says it changed after the cached copy was
taken (the cache's TTL is set to the hours since `updateDate`), so a nightly run
asks for the few meetings that changed, not all of them, one request per second.
"""

from __future__ import annotations

import re
from datetime import UTC, datetime

from ingest import env
from ingest.cache import CachedResponse, fetch

SOURCE = "committee_meetings"
PUBLISHER = "Library of Congress (congress.gov)"
BASE = "https://api.congress.gov/v3"
PAGE_LIMIT = 250


class TruncatedListError(Exception):
    """The paged list ended holding fewer meetings than its own `pagination.count`:
    a short page would silently drop meetings, so the run stops instead."""


def _headers() -> dict[str, str]:
    return {"X-Api-Key": env.require("CONGRESS_API_KEY")}


def list_url(congress: int, chamber: str) -> str:
    return f"{BASE}/committee-meeting/{congress}/{chamber}"


def detail_url(congress: int, chamber: str, event_id: str) -> str:
    return f"{BASE}/committee-meeting/{congress}/{chamber}/{event_id}"


def public_url(congress: int, chamber: str, event_id: str) -> str:
    """The meeting's page on congress.gov, the address the API itself lists among a
    meeting's `videos` (e.g. https://www.congress.gov/event/119th-Congress/
    house-event/119553)."""
    return f"https://www.congress.gov/event/{ordinal(congress)}-Congress/{chamber}-event/{event_id}"


def ordinal(n: int) -> str:
    """119 -> '119th', 121 -> '121st', 122 -> '122nd', 123 -> '123rd', 111 -> '111th'."""
    if 11 <= n % 100 <= 13:
        return f"{n}th"
    return f"{n}{ {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th') }"


def congress_for(year: int, month: int, day: int) -> int:
    """The Congress in session on a date: a new one starts on January 3 of each
    odd-numbered year."""
    congress = (year - 1789) // 2 + 1
    if year % 2 == 1 and (month, day) < (1, 3):
        congress -= 1
    return congress


def list_meetings(
    congress: int, chamber: str, from_dt: str, to_dt: str
) -> list[dict]:
    """Every meeting updated in [from_dt, to_dt] (ISO UTC, `YYYY-MM-DDTHH:MM:SSZ`),
    as {event_id, update_date}. Raises TruncatedListError on a short read."""
    rows: list[dict] = []
    offset = 0
    count = None
    while True:
        resp = fetch(
            SOURCE,
            list_url(congress, chamber),
            params={
                "format": "json",
                "limit": str(PAGE_LIMIT),
                "offset": str(offset),
                "fromDateTime": from_dt,
                "toDateTime": to_dt,
            },
            headers=_headers(),
            ttl_hours=1,
        )
        page, page_count = parse_list(resp.json())
        count = page_count if count is None else count
        rows.extend(page)
        offset += PAGE_LIMIT
        if not page or offset >= count:
            break
    check_complete(rows, count or 0)
    return rows


def parse_list(payload: dict) -> tuple[list[dict], int]:
    """One list page -> ([{event_id, update_date}], official pagination.count)."""
    rows = [
        {"event_id": str(m.get("eventId", "")).strip(), "update_date": m.get("updateDate")}
        for m in payload.get("committeeMeetings") or []
        if str(m.get("eventId", "")).strip()
    ]
    return rows, int((payload.get("pagination") or {}).get("count") or 0)


def check_complete(rows: list[dict], count: int) -> None:
    unique = {r["event_id"] for r in rows}
    if len(unique) < count:
        raise TruncatedListError(
            f"committee-meeting list returned {len(unique)} meetings, pagination.count says {count}"
        )


def detail_ttl_hours(update_date: str | None, now: datetime) -> float:
    """Cache freshness for one detail: reuse the cached copy only if it was taken
    after the meeting's last update. Unknown update date -> always re-read (0)."""
    try:
        updated = datetime.fromisoformat((update_date or "").replace("Z", "+00:00"))
    except ValueError:
        return 0.0
    if updated.tzinfo is None:
        updated = updated.replace(tzinfo=UTC)
    return max(0.0, (now - updated).total_seconds() / 3600.0)


def fetch_detail(
    congress: int, chamber: str, event_id: str, update_date: str | None, now: datetime
) -> CachedResponse:
    return fetch(
        SOURCE,
        detail_url(congress, chamber, event_id),
        params={"format": "json"},
        headers=_headers(),
        ttl_hours=detail_ttl_hours(update_date, now),
    )


_BILL_TYPES = {"hr", "s", "hres", "sres", "hjres", "sjres", "hconres", "sconres"}


def _related_bill_ids(related: dict | None) -> list[str]:
    ids: list[str] = []
    for bill in (related or {}).get("bills") or []:
        btype = re.sub(r"[^a-z]", "", str(bill.get("type", "")).lower())
        number = str(bill.get("number", "")).strip()
        congress = str(bill.get("congress", "")).strip()
        if btype in _BILL_TYPES and number.isdigit() and congress.isdigit():
            bill_id = f"{btype}{int(number)}-{int(congress)}"
            if bill_id not in ids:
                ids.append(bill_id)
    return ids


def parse_meeting(payload: dict) -> dict | None:
    """One detail -> {event_id, chamber, congress, date_utc, status, type, title,
    committees, bill_ids, location}. None when the payload holds no meeting or the
    meeting has no parseable date (it cannot be placed in a week)."""
    m = payload.get("committeeMeeting")
    if not isinstance(m, dict):
        return None
    raw_date = str(m.get("date") or "").strip()
    try:
        when = datetime.fromisoformat(raw_date.replace("Z", "+00:00"))
    except ValueError:
        return None
    if when.tzinfo is None:
        when = when.replace(tzinfo=UTC)
    location = m.get("location") or {}
    parts = (str(location.get("room") or "").strip(), str(location.get("building") or "").strip())
    where = " ".join(p for p in parts if p)
    return {
        "event_id": str(m.get("eventId", "")).strip(),
        "chamber": str(m.get("chamber") or "").strip().lower(),
        "congress": int(m.get("congress") or 0),
        "date_utc": when.astimezone(UTC),
        "status": str(m.get("meetingStatus") or "").strip(),
        "type": " ".join(str(m.get("type") or "").split()) or None,
        "title": " ".join(str(m.get("title") or "").split()) or None,
        "committees": [
            " ".join(str(c.get("name") or "").split())
            for c in m.get("committees") or []
            if str(c.get("name") or "").strip()
        ],
        "bill_ids": _related_bill_ids(m.get("relatedItems")),
        "location": where or None,
    }
