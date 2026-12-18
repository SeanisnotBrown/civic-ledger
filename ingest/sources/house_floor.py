"""House floor sources (IMPLEMENTATIONv4.md §3.3 rows 1-2; WP-5). No auth key.

Two files, both published by the Clerk of the House, both verified 2026-12-17:

  * The weekly list, `docs.house.gov/floor/Download.aspx?file=/billsthisweek/
    {YYYYMMDD}/{YYYYMMDD}.xml`, keyed by the Monday of the week (`week-date`). Root
    `<floorschedule>`; `<category type="Items that may be considered ...">` blocks
    of `<floor-item>`s, each with `legis-num` and `floor-text`. **It carries no day
    or time of consideration**, so nothing built from it may print one. A week with
    no list is served as HTTP 200 with an HTML "File Not Found" page, not a 404: the
    body is sniffed, and a non-list body means "no list published", not an error.
  * The floor log, `clerk.house.gov/floor/{YYYYMMDD}.xml`: actions already taken on
    one legislative day, newest first. It carries the convening action and, in
    `<legislative_day_finished next-legislative-day-convenes="...">`, the next
    meeting time once the day is over. A day the House did not meet is a 404.

Parsing is pure (text in, dicts out) so it is tested from committed fixtures; the two
fetch wrappers are the only network code and go through `ingest/cache.py` (the raw
body is cached before it is parsed, rule 4).
"""

from __future__ import annotations

import re
import xml.etree.ElementTree as ET
from datetime import date

from ingest.cache import CachedResponse, fetch

SOURCE = "house_floor"
PUBLISHER = "Clerk of the House"

WEEKLY_BASE = "https://docs.house.gov/floor"
FLOOR_LOG_BASE = "https://clerk.house.gov/floor"


def weekly_url(week: date) -> str:
    """The machine-readable weekly list for the week starting on Monday `week`."""
    stamp = week.strftime("%Y%m%d")
    return f"{WEEKLY_BASE}/Download.aspx?file=/billsthisweek/{stamp}/{stamp}.xml"


def weekly_page_url(week: date) -> str:
    """The reader-facing page for the same week (verified 2026-12-17: it shows the
    week's items and the list's last-updated stamp)."""
    return f"{WEEKLY_BASE}/Default.aspx?date={week.isoformat()}"


def floor_log_url(day: date) -> str:
    return f"{FLOOR_LOG_BASE}/{day.strftime('%Y%m%d')}.xml"


def fetch_weekly(week: date) -> CachedResponse:
    return fetch(SOURCE, weekly_url(week), ext="xml")


def fetch_floor_log(day: date) -> CachedResponse:
    # A day the House did not meet is a 404; cache it like any answer so a re-run
    # inside the TTL asks nothing.
    return fetch(SOURCE, floor_log_url(day), ext="xml", accept_status=(200, 404))


# --- Measure numbers -------------------------------------------------------------

# The official abbreviations, longest first so "H. Con. Res." is not read as "H.".
# Spaces inside an abbreviation vary in the source ("H.J. Res.", "H. J. Res."), so
# each is matched with optional whitespace between its parts.
_MEASURE_TYPES: tuple[tuple[str, str], ...] = (
    ("H. Con. Res.", "hconres"),
    ("S. Con. Res.", "sconres"),
    ("H. J. Res.", "hjres"),
    ("S. J. Res.", "sjres"),
    ("H. Res.", "hres"),
    ("S. Res.", "sres"),
    ("H. R.", "hr"),
    ("S.", "s"),
)


def _abbrev_pattern(abbrev: str) -> str:
    parts = [re.escape(p) for p in abbrev.replace(".", ". ").split()]
    return r"\s*".join(parts)


_MEASURE_RE = re.compile(
    r"(?<![A-Za-z])(?P<type>"
    + "|".join(f"(?:{_abbrev_pattern(a)})" for a, _ in _MEASURE_TYPES)
    + r")\s*(?P<number>\d+)\b"
)
_TYPE_BY_KEY: dict[str, str] = {re.sub(r"[\s.]", "", a).lower(): t for a, t in _MEASURE_TYPES}


def bill_ids_from_legis_num(legis_num: str, congress: int) -> list[str]:
    """Measure ids (`hr3307-119`) named in a `legis-num`, in order, de-duplicated.

    "Senate Amendment to H.R. 9237" names H.R. 9237; "House Amendment to Senate
    Amendment to H.R. 2317" names H.R. 2317. A placeholder ("S. ____", "H. Res. ___")
    names no measure yet and returns [] (the item keeps its official wording)."""
    ids: list[str] = []
    for m in _MEASURE_RE.finditer(legis_num):
        key = re.sub(r"[\s.]", "", m.group("type")).lower()
        bill_id = f"{_TYPE_BY_KEY[key]}{int(m.group('number'))}-{congress}"
        if bill_id not in ids:
            ids.append(bill_id)
    return ids


def _clean(text: str | None) -> str:
    return " ".join((text or "").split())


# --- Weekly list -------------------------------------------------------------------


def parse_weekly(xml_text: str) -> dict | None:
    """Parse a weekly list. None when the body is not a `<floorschedule>` (the
    "File Not Found" page a week with no list returns), or is not XML at all.

    Returns {week_date, congress, update_date, items: [...]}, each item
    {source_id, category, legis_num, floor_text, bill_ids, add_date}. An item
    with a non-empty `remove-date` was taken off the list by the Clerk and is not
    returned."""
    if "<floorschedule" not in xml_text[:500]:
        return None
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError:
        return None
    congress = int(root.get("congress-num", "0") or 0)
    items: list[dict] = []
    for category in root.iter("category"):
        cat_type = _clean(category.get("type"))
        for item in category.iter("floor-item"):
            if (item.get("remove-date") or "").strip():
                continue
            legis_num = _clean(item.findtext("legis-num"))
            items.append(
                {
                    "source_id": (item.get("id") or "").strip(),
                    "category": cat_type,
                    "legis_num": legis_num,
                    "floor_text": _clean(item.findtext("floor-text")),
                    "bill_ids": bill_ids_from_legis_num(legis_num, congress),
                    "add_date": (item.get("add-date") or "").strip() or None,
                }
            )
    return {
        "week_date": (root.get("week-date") or "").strip(),
        "congress": congress,
        "update_date": (root.get("update-date") or "").strip() or None,
        "items": items,
    }


# --- Floor log ---------------------------------------------------------------------

# The convening action is "The House convened, starting a new legislative day." (act-id
# H20100). Matched on its words, not only its code, and quoted verbatim.
_CONVENED_RE = re.compile(r"^The House convened\b", re.IGNORECASE)
_ADJOURN_TO_MEET_RE = re.compile(r"\badjourn to meet\b", re.IGNORECASE)


def _stamp(value: str | None) -> str | None:
    """'20261217T09:00:46' or '20261221T09:00' -> '2026-12-17T09:00:46' (Eastern
    local time, as the Clerk writes it; no offset in the source)."""
    value = (value or "").strip()
    m = re.fullmatch(r"(\d{4})(\d{2})(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?", value)
    if not m:
        return None
    y, mo, d, h, mi, s = m.groups()
    return f"{y}-{mo}-{d}T{h}:{mi}:{s or '00'}"


def parse_floor_log(xml_text: str) -> dict | None:
    """Parse one day's floor log. None when the body is not a floor log (a 404 page).

    Returns {legislative_day, convened_at, convened_text, finished,
    next_convenes_at, adjourn_to_meet_text}. Times are Eastern local time without an
    offset, as the source writes them; text is the source's own words, whitespace
    collapsed. A field the file does not carry is None."""
    if "<legislative_activity" not in xml_text[:1000]:
        return None
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError:
        return None
    day_el = root.find("legislative_day")
    raw_day = (day_el.get("date") if day_el is not None else "") or ""
    legislative_day = (
        f"{raw_day[:4]}-{raw_day[4:6]}-{raw_day[6:8]}" if re.fullmatch(r"\d{8}", raw_day) else None
    )
    convened_at = convened_text = None
    adjourn_text = None
    actions = root.find("floor_actions")
    finished_el = actions.find("legislative_day_finished") if actions is not None else None
    # Newest first in the file: the first adjourn-to-meet sentence met is the latest.
    for action in actions.iter("floor_action") if actions is not None else ():
        desc = _clean(action.findtext("action_description"))
        if adjourn_text is None and _ADJOURN_TO_MEET_RE.search(desc):
            adjourn_text = desc
        if _CONVENED_RE.search(desc):
            time_el = action.find("action_time")
            convened_at = _stamp(time_el.get("for-search") if time_el is not None else None)
            convened_text = desc
    finished = finished_el is not None and _clean(finished_el.text).lower() == "yes"
    return {
        "legislative_day": legislative_day,
        "convened_at": convened_at,
        "convened_text": convened_text,
        "finished": finished,
        "next_convenes_at": (
            _stamp(finished_el.get("next-legislative-day-convenes"))
            if finished_el is not None
            else None
        ),
        "adjourn_to_meet_text": adjourn_text,
    }
