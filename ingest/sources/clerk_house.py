"""clerk.house.gov roll-call XML source (§3, D6).

Two roles (per Decision D6): (a) fallback if the Congress.gov `house-vote` beta
path is unavailable, (b) the INDEPENDENT integrity cross-check source for INC-3
(`checks/integrity.py` re-fetches a sample and requires exact position matches).

The Congress.gov house-vote list conveniently returns each vote's clerk URL as
`sourceDataURL`, so callers usually pass that through directly. The canonical
form is https://clerk.house.gov/evs/{year}/roll{NNN}.xml (roll zero-padded to 3).
This module is a thin fetcher now; INC-3 adds the parser + cross-check logic.
"""

from __future__ import annotations

import re
import xml.etree.ElementTree as ET

from ingest.cache import CachedResponse, fetch

SOURCE = "clerk_house"

# Clerk XML <vote> strings → canonical position enum (matches the API mapping).
_VOTE_MAP: dict[str, str] = {
    "Yea": "yea",
    "Aye": "yea",  # clerk uses Aye/No on "Yea-And-Nay" vs "Recorded Vote" ballots
    "Nay": "nay",
    "No": "nay",
    "Present": "present",
    "Not Voting": "not_voting",
}


def roll_xml_url(url: str) -> CachedResponse:
    """Fetch a clerk roll XML by its exact URL (e.g. Congress.gov `sourceDataURL`)."""
    return fetch(SOURCE, url, ext="xml")


def parse_positions(xml_text: str, state: str | None = None) -> dict[str, str]:
    """bioguide (`name-id`) → canonical position from a clerk roll XML.

    The INDEPENDENT integrity source (D6): `checks/integrity.py` re-fetches a
    sampled roll here and requires exact per-member agreement with the Congress.gov
    positions. `state` filters to one delegation (e.g. "MS") when given.
    """
    root = ET.fromstring(xml_text)
    out: dict[str, str] = {}
    for rv in root.iter("recorded-vote"):
        leg = rv.find("legislator")
        vote = rv.find("vote")
        if leg is None or vote is None:
            continue
        if state is not None and leg.get("state") != state:
            continue
        bioguide = leg.get("name-id")
        raw = (vote.text or "").strip()
        if bioguide is None:
            continue
        out[bioguide] = _VOTE_MAP.get(raw, raw)  # unmapped kept raw → mismatch surfaces
    return out


# A fraction the Clerk writes at the FRONT of <vote-type> ("2/3 YEA-AND-NAY",
# "2/3 RECORDED VOTE"). The Clerk writes none on most rolls ("YEA-AND-NAY",
# "RECORDED VOTE"); that absence is not read as "a simple majority", because the
# document does not say so (V4 WP-2: only what the source states).
_VOTE_TYPE_FRACTION = re.compile(r"^(\d+/\d+)\s")


def _text(root: ET.Element, tag: str) -> str | None:
    el = root.find(f".//{tag}")
    text = (el.text or "").strip() if el is not None else ""
    return text or None


def parse_vote_detail(xml_text: str) -> dict[str, object]:
    """What a House roll call needed, from the Clerk's roll XML, verbatim.

    Returns `number` (the document's own <rollcall-num>, so a caller can refuse a
    document that is not the roll it asked for), `requirement` (the stated fraction
    or None), `requirement_source_text` (<vote-type> verbatim, None when absent),
    and `vote_title` / `document_text`, which the House XML does not carry (None).
    """
    root = ET.fromstring(xml_text)
    num = _text(root, "rollcall-num")
    vote_type = _text(root, "vote-type")
    m = _VOTE_TYPE_FRACTION.match(vote_type or "")
    return {
        "number": int(num) if num and num.isdigit() else None,
        "requirement": m.group(1) if m else None,
        "requirement_source_text": vote_type,
        "vote_title": None,
        "document_text": None,
    }
