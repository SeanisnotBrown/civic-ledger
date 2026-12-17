"""Senate schedule sources (IMPLEMENTATIONv4.md §3.3 rows 3-4; WP-5). No auth key.

Both published by the U.S. Senate, both verified 2026-12-17:

  * `senate.gov/legislative/{year}_schedule.xml`, titled "Tentative {year}
    Legislative Schedule". Its preface: "The list below identifies expected
    non-legislative periods (days that the Senate will not be in session)." Each
    `<date>` has `beginDate`, `endDate`, an optional `action` ("State Work Period")
    and an optional `note` ("Christmas Day - Dec 25"). Every period is tentative by
    the source's own title.
  * `senate.gov/general/committee_schedules/hearings.xml`: Senate committee hearings
    and meetings. `identifier` (the same number congress.gov uses as the Senate
    meeting's `eventId`), committee, sub-committee, type, ISO date and time (Eastern,
    no offset), room, matter. **No status field.**

Parsing is pure; the fetch wrappers go through `ingest/cache.py` (rule 4).
"""

from __future__ import annotations

import re
import xml.etree.ElementTree as ET

from ingest.cache import CachedResponse, fetch

SOURCE = "senate_schedule"
PUBLISHER = "U.S. Senate"

HEARINGS_URL = "https://www.senate.gov/general/committee_schedules/hearings.xml"


def schedule_url(year: int) -> str:
    return f"https://www.senate.gov/legislative/{year}_schedule.xml"


def fetch_schedule(year: int) -> CachedResponse:
    # A year the Senate has not published yet answers 404; cached like any answer.
    return fetch(SOURCE, schedule_url(year), ext="xml", accept_status=(200, 404))


def fetch_hearings() -> CachedResponse:
    return fetch(SOURCE, HEARINGS_URL, ext="xml")


def _clean(text: str | None) -> str:
    return " ".join((text or "").split())


def _iso_date(text: str | None) -> str | None:
    text = _clean(text)
    return text if re.fullmatch(r"\d{4}-\d{2}-\d{2}", text) else None


def parse_schedule(xml_text: str) -> dict | None:
    """Parse a tentative legislative schedule. None when the body is not one.

    Returns {title, approved_date, periods: [{begin, end, action, note}]}; `action`
    and `note` are the source's words or None. A period without a valid begin date
    is dropped (it cannot be placed on a calendar); a missing end date means the
    period is one day long."""
    if "<schedule" not in xml_text[:500]:
        return None
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError:
        return None
    periods: list[dict] = []
    for el in root.iter("date"):
        begin = _iso_date(el.findtext("beginDate"))
        if begin is None:
            continue
        periods.append(
            {
                "begin": begin,
                "end": _iso_date(el.findtext("endDate")) or begin,
                "action": _clean(el.findtext("action")) or None,
                "note": _clean(el.findtext("note")) or None,
            }
        )
    return {
        "title": _clean(root.findtext("title")) or None,
        "approved_date": _iso_date(root.findtext("approvedDate")),
        "periods": periods,
    }


def parse_hearings(xml_text: str) -> list[dict] | None:
    """Parse the hearings list. None when the body is not one.

    Each meeting: {identifier, committee, sub_committee, type, date, time, room,
    matter}. `date` is YYYY-MM-DD and `time` HH:MM:SS, Eastern local time as the
    source writes them; a meeting with no valid date is dropped."""
    if "<css_meetings_scheduled" not in xml_text[:500]:
        return None
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError:
        return None
    meetings: list[dict] = []
    for el in root.iter("meeting"):
        day = _iso_date(el.findtext("date_iso_8601"))
        if day is None:
            continue
        time = _clean(el.findtext("time_iso_8601"))
        meetings.append(
            {
                "identifier": _clean(el.findtext("identifier")),
                "committee": _clean(el.findtext("committee")) or None,
                "sub_committee": _clean(el.findtext("sub_cmte")) or None,
                "type": _clean(el.findtext("type")) or None,
                "date": day,
                "time": time if re.fullmatch(r"\d{2}:\d{2}:\d{2}", time) else None,
                "room": _clean(el.findtext("room")) or None,
                "matter": _clean(el.findtext("matter")) or None,
            }
        )
    return meetings
