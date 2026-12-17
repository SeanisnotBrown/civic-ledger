"""WP-5 schedule sources: the three parsers and their fetch wrappers
(IMPLEMENTATIONv4.md §3.3). Fixtures are trimmed from the official files fetched on
2026-12-17 (each states it is public domain under 17 U.S.C. 105); no network. The XML
fixtures keep the sources' own long lines, hence the file-level E501 exemption."""
# ruff: noqa: E501

from __future__ import annotations

from datetime import UTC, date, datetime

import pytest

from ingest.sources import committee_meetings as cm
from ingest.sources import house_floor as hf
from ingest.sources import senate_schedule as ss

WEEKLY = """<floorschedule congress-num="119" week-date="2026-12-14" update-date="2026-12-16T20:52:38.477">
  <category type="Items that may be considered under suspension of the rules" sort-order="1">
    <floor-items>
      <floor-item id="409938" add-date="2026-12-08T16:48:23.213" remove-date="">
        <legis-num>S. 4009</legis-num>
        <floor-text>Falun Gong and Victims of Forced Organ Harvesting Protection Act </floor-text>
      </floor-item>
      <floor-item id="409939" add-date="" remove-date="">
        <legis-num>H.R. 3307 </legis-num>
        <floor-text>Eastern Mediterranean Gateway Act, as amended</floor-text>
      </floor-item>
      <floor-item id="409999" add-date="2026-12-08T16:48:23.213" remove-date="2026-12-10T10:00:00">
        <legis-num>H.R. 1</legis-num>
        <floor-text>Taken off the list</floor-text>
      </floor-item>
    </floor-items>
  </category>
  <category type="Items that may be considered pursuant to a rule" sort-order="4">
    <floor-items>
      <floor-item id="410001">
        <legis-num>H. Res. ___ </legis-num>
        <floor-text>Rule providing for consideration of H.R. 11244</floor-text>
      </floor-item>
      <floor-item id="410002">
        <legis-num>House Amendment to Senate Amendment to H.R. 2317</legis-num>
        <floor-text>Example Act</floor-text>
      </floor-item>
    </floor-items>
  </category>
</floorschedule>"""

FLOOR_LOG = """<?xml version="1.0" encoding="UTF-8"?>
<legislative_activity>
<legislative_day date="20261217">LEGISLATIVE DAY OF DECEMBER 17, 2026 </legislative_day>
<floor_actions>
<legislative_day_finished next-legislative-day-convenes="20261221T09:00">Yes</legislative_day_finished>
<floor_action act-id="H61000"><action_time for-search="20261217T14:23:34">2:23:34 P.M. -</action_time>
<action_description>The House adjourned pursuant to a previous special order.</action_description></floor_action>
<floor_action act-id="H29800"><action_time for-search="20261217T14:23:01">2:23:01 P.M. -</action_time>
<action_description>
Mr. Arrington asked unanimous consent That, when the House adjourns on Thursday, December 17, 2026, it adjourn to meet at 9:00 a.m. on Monday, December, 21, 2026. Agreed to without objection.
</action_description></floor_action>
<floor_action act-id="H29800"><action_time for-search="20261217T10:00:00">10:00 A.M. -</action_time>
<action_description>An earlier order: adjourn to meet at noon.</action_description></floor_action>
<floor_action act-id="H20100"><action_time for-search="20261217T09:00:00">9:00:00 A.M. -</action_time>
<action_description>
The House convened, starting a new legislative day.
</action_description></floor_action>
</floor_actions>
</legislative_activity>"""

SENATE_SCHEDULE = """<?xml version="1.0" encoding="UTF-8"?><schedule>
    <title>Tentative 2026 Legislative Schedule</title>
    <approvedDate>2025-11-21</approvedDate>
    <dates>
       <date><beginDate>2026-01-01</beginDate><endDate>2026-01-02</endDate><action/>
           <note>New Year's Day - Jan 1</note></date>
       <date><beginDate>2026-09-21</beginDate><endDate></endDate><action/><note/></date>
       <date><beginDate>bad</beginDate><endDate>2026-10-01</endDate></date>
       <date><beginDate>2026-12-21</beginDate><endDate>2026-12-31</endDate>
           <action>State Work Period</action><note>Christmas Day - Dec 25</note></date>
    </dates>
</schedule>"""

HEARINGS = """<?xml version="1.0" encoding="UTF-8"?><css_meetings_scheduled>
  <meeting>
    <identifier>338973</identifier>
    <committee>Appropriations</committee>
    <sub_cmte>Commerce, Justice, Science, and Related Agencies Subcommittee</sub_cmte>
    <type>Open Hearing</type>
    <date_iso_8601>2026-12-17</date_iso_8601>
    <time_iso_8601>11:00:00</time_iso_8601>
    <room>SD-138</room>
    <matter>Hearings to examine a review.</matter>
  </meeting>
  <meeting>
    <identifier>338969</identifier>
    <committee>Commission on Security and Cooperation in Europe</committee>
    <date_iso_8601>2026-12-17</date_iso_8601>
    <time_iso_8601>TBA</time_iso_8601>
  </meeting>
  <meeting><identifier>1</identifier><date_iso_8601></date_iso_8601></meeting>
</css_meetings_scheduled>"""


class _Resp:
    def __init__(self, payload):
        self._payload = payload

    def json(self):
        return self._payload


# --- house_floor --------------------------------------------------------------------


def test_house_urls():
    week = date(2026, 12, 14)
    assert hf.weekly_url(week) == (
        "https://docs.house.gov/floor/Download.aspx?file=/billsthisweek/20261214/20261214.xml"
    )
    assert hf.weekly_page_url(week) == "https://docs.house.gov/floor/Default.aspx?date=2026-12-14"
    assert hf.floor_log_url(date(2026, 12, 17)) == "https://clerk.house.gov/floor/20261217.xml"


def test_house_fetch_wrappers_go_through_the_cache(monkeypatch):
    calls = []
    monkeypatch.setattr(hf, "fetch", lambda *a, **k: calls.append((a, k)) or "resp")
    assert hf.fetch_weekly(date(2026, 12, 14)) == "resp"
    assert hf.fetch_floor_log(date(2026, 12, 17)) == "resp"
    assert calls[0][0][0] == "house_floor" and calls[0][1] == {"ext": "xml"}
    assert calls[1][1] == {"ext": "xml", "accept_status": (200, 404)}


@pytest.mark.parametrize(
    ("legis", "expected"),
    [
        ("H.R. 3307 ", ["hr3307-119"]),
        ("S. 4009", ["s4009-119"]),
        ("H. Res. 1700", ["hres1700-119"]),
        ("H.J. Res. 152", ["hjres152-119"]),
        ("H. Con. Res. 7", ["hconres7-119"]),
        ("S. Con. Res. 3", ["sconres3-119"]),
        ("S.J.Res. 9", ["sjres9-119"]),
        ("S. Res. 4", ["sres4-119"]),
        ("Senate Amendment to H.R. 9237", ["hr9237-119"]),
        ("House Amendment to Senate Amendment to H.R. 2317", ["hr2317-119"]),
        ("H.R. 5 and H.R. 5", ["hr5-119"]),
        ("H.R. 5 and S. 6", ["hr5-119", "s6-119"]),
        ("S. ____", []),
        ("H. Res. ___", []),
        ("", []),
    ],
)
def test_bill_ids_from_legis_num(legis, expected):
    assert hf.bill_ids_from_legis_num(legis, 119) == expected


def test_parse_weekly_keeps_listed_items_and_drops_removed_ones():
    parsed = hf.parse_weekly(WEEKLY)
    assert parsed["week_date"] == "2026-12-14"
    assert parsed["congress"] == 119
    assert parsed["update_date"] == "2026-12-16T20:52:38.477"
    ids = [i["source_id"] for i in parsed["items"]]
    assert ids == ["409938", "409939", "410001", "410002"]
    first = parsed["items"][0]
    assert first["category"] == "Items that may be considered under suspension of the rules"
    assert first["floor_text"] == "Falun Gong and Victims of Forced Organ Harvesting Protection Act"
    assert first["bill_ids"] == ["s4009-119"]
    assert first["add_date"] == "2026-12-08T16:48:23.213"
    assert parsed["items"][1]["add_date"] is None
    assert parsed["items"][2]["bill_ids"] == []  # placeholder number
    assert parsed["items"][2]["legis_num"] == "H. Res. ___"


def test_parse_weekly_missing_attributes():
    parsed = hf.parse_weekly("<floorschedule><category><floor-item/></category></floorschedule>")
    assert parsed["congress"] == 0
    assert parsed["update_date"] is None
    assert parsed["week_date"] == ""
    assert parsed["items"][0]["source_id"] == ""


def test_parse_weekly_not_a_list():
    assert hf.parse_weekly("<!DOCTYPE HTML><HTML><title>File Not Found</title></HTML>") is None
    assert hf.parse_weekly("<floorschedule><broken></floorschedule>") is None


def test_stamp():
    assert hf._stamp("20261217T09:00:46") == "2026-12-17T09:00:46"
    assert hf._stamp("20261221T09:00") == "2026-12-21T09:00:00"
    assert hf._stamp("") is None
    assert hf._stamp(None) is None


def test_parse_floor_log():
    log = hf.parse_floor_log(FLOOR_LOG)
    assert log == {
        "legislative_day": "2026-12-17",
        "convened_at": "2026-12-17T09:00:00",
        "convened_text": "The House convened, starting a new legislative day.",
        "finished": True,
        "next_convenes_at": "2026-12-21T09:00:00",
        "adjourn_to_meet_text": (
            "Mr. Arrington asked unanimous consent That, when the House adjourns on Thursday, "
            "December 17, 2026, it adjourn to meet at 9:00 a.m. on Monday, December, 21, 2026. "
            "Agreed to without objection."
        ),
    }


def test_parse_floor_log_sparse():
    text = """<legislative_activity><legislative_day date="2026"/>
    <floor_actions><legislative_day_finished>No</legislative_day_finished>
    <floor_action><action_description>The House convened.</action_description></floor_action>
    </floor_actions></legislative_activity>"""
    log = hf.parse_floor_log(text)
    assert log["legislative_day"] is None
    assert log["convened_at"] is None and log["convened_text"] == "The House convened."
    assert log["finished"] is False and log["next_convenes_at"] is None
    assert log["adjourn_to_meet_text"] is None


def test_parse_floor_log_without_actions_or_day():
    log = hf.parse_floor_log("<legislative_activity></legislative_activity>")
    assert log == {
        "legislative_day": None, "convened_at": None, "convened_text": None,
        "finished": False, "next_convenes_at": None, "adjourn_to_meet_text": None,
    }


def test_parse_floor_log_not_a_log():
    assert hf.parse_floor_log("<html>404 - File or directory not found.</html>") is None
    assert hf.parse_floor_log("<legislative_activity><x></legislative_activity>") is None


# --- senate_schedule ----------------------------------------------------------------


def test_senate_urls_and_fetches(monkeypatch):
    assert ss.schedule_url(2026) == "https://www.senate.gov/legislative/2026_schedule.xml"
    calls = []
    monkeypatch.setattr(ss, "fetch", lambda *a, **k: calls.append((a, k)) or "resp")
    assert ss.fetch_schedule(2026) == "resp"
    assert ss.fetch_hearings() == "resp"
    assert calls[0] == (
        ("senate_schedule", "https://www.senate.gov/legislative/2026_schedule.xml"),
        {"ext": "xml", "accept_status": (200, 404)},
    )
    assert calls[1] == (("senate_schedule", ss.HEARINGS_URL), {"ext": "xml"})


def test_parse_schedule():
    parsed = ss.parse_schedule(SENATE_SCHEDULE)
    assert parsed["title"] == "Tentative 2026 Legislative Schedule"
    assert parsed["approved_date"] == "2025-11-21"
    assert parsed["periods"] == [
        {"begin": "2026-01-01", "end": "2026-01-02", "action": None, "note": "New Year's Day - Jan 1"},
        {"begin": "2026-09-21", "end": "2026-09-21", "action": None, "note": None},
        {"begin": "2026-12-21", "end": "2026-12-31", "action": "State Work Period",
         "note": "Christmas Day - Dec 25"},
    ]


def test_parse_schedule_bare_and_invalid():
    assert ss.parse_schedule("<schedule></schedule>") == {
        "title": None, "approved_date": None, "periods": [],
    }
    assert ss.parse_schedule("<html>Not found</html>") is None
    assert ss.parse_schedule("<schedule><x></schedule>") is None


def test_parse_hearings():
    meetings = ss.parse_hearings(HEARINGS)
    assert meetings == [
        {"identifier": "338973", "committee": "Appropriations",
         "sub_committee": "Commerce, Justice, Science, and Related Agencies Subcommittee",
         "type": "Open Hearing", "date": "2026-12-17", "time": "11:00:00", "room": "SD-138",
         "matter": "Hearings to examine a review."},
        {"identifier": "338969", "committee": "Commission on Security and Cooperation in Europe",
         "sub_committee": None, "type": None, "date": "2026-12-17", "time": None, "room": None,
         "matter": None},
    ]


def test_parse_hearings_invalid():
    assert ss.parse_hearings("<html/>") is None
    assert ss.parse_hearings("<css_meetings_scheduled><x></css_meetings_scheduled>") is None


# --- committee_meetings -------------------------------------------------------------


def test_committee_urls_and_ordinals():
    assert cm.list_url(119, "house") == "https://api.congress.gov/v3/committee-meeting/119/house"
    assert cm.detail_url(119, "senate", "338973") == (
        "https://api.congress.gov/v3/committee-meeting/119/senate/338973"
    )
    assert cm.public_url(119, "house", "119553") == (
        "https://www.congress.gov/event/119th-Congress/house-event/119553"
    )
    assert [cm.ordinal(n) for n in (111, 112, 113, 121, 122, 123, 124, 120)] == [
        "111th", "112th", "113th", "121st", "122nd", "123rd", "124th", "120th",
    ]


def test_congress_for():
    assert cm.congress_for(2026, 12, 17) == 119
    assert cm.congress_for(2027, 1, 3) == 120
    assert cm.congress_for(2027, 1, 2) == 119
    assert cm.congress_for(2025, 6, 1) == 119


def test_headers_read_the_key(monkeypatch):
    monkeypatch.setenv("CONGRESS_API_KEY", "k")
    assert cm._headers() == {"X-Api-Key": "k"}


def test_parse_list_and_check_complete():
    rows, count = cm.parse_list({
        "committeeMeetings": [
            {"eventId": "119553", "updateDate": "2026-12-17T20:03:40Z"},
            {"eventId": " ", "updateDate": "x"},
        ],
        "pagination": {"count": 1},
    })
    assert rows == [{"event_id": "119553", "update_date": "2026-12-17T20:03:40Z"}]
    assert count == 1
    assert cm.parse_list({}) == ([], 0)
    cm.check_complete(rows, 1)
    with pytest.raises(cm.TruncatedListError):
        cm.check_complete(rows, 2)


def test_list_meetings_pages_until_count(monkeypatch):
    monkeypatch.setenv("CONGRESS_API_KEY", "k")
    monkeypatch.setattr(cm, "PAGE_LIMIT", 2)
    pages = {
        "0": {"committeeMeetings": [{"eventId": "1"}, {"eventId": "2"}], "pagination": {"count": 3}},
        "2": {"committeeMeetings": [{"eventId": "3"}], "pagination": {"count": 3}},
    }
    seen = []

    def fake_fetch(source, url, *, params, headers, ttl_hours):
        seen.append((params["offset"], headers, ttl_hours))
        return _Resp(pages[params["offset"]])

    monkeypatch.setattr(cm, "fetch", fake_fetch)
    rows = cm.list_meetings(119, "house", "2026-11-17T00:00:00Z", "2026-12-17T23:59:59Z")
    assert [r["event_id"] for r in rows] == ["1", "2", "3"]
    assert seen == [("0", {"X-Api-Key": "k"}, 1), ("2", {"X-Api-Key": "k"}, 1)]


def test_list_meetings_short_page_is_an_error(monkeypatch):
    monkeypatch.setenv("CONGRESS_API_KEY", "k")
    monkeypatch.setattr(
        cm, "fetch",
        lambda *a, **k: _Resp({"committeeMeetings": [], "pagination": {"count": 5}}),
    )
    with pytest.raises(cm.TruncatedListError):
        cm.list_meetings(119, "senate", "a", "b")


def test_detail_ttl_hours():
    now = datetime(2026, 12, 17, 22, 0, tzinfo=UTC)
    assert cm.detail_ttl_hours("2026-12-17T20:00:00Z", now) == 2.0
    assert cm.detail_ttl_hours("2026-12-17T21:00:00", now) == 1.0
    assert cm.detail_ttl_hours("2026-12-18T00:00:00Z", now) == 0.0
    assert cm.detail_ttl_hours("nonsense", now) == 0.0
    assert cm.detail_ttl_hours(None, now) == 0.0


def test_fetch_detail(monkeypatch):
    monkeypatch.setenv("CONGRESS_API_KEY", "k")
    calls = []
    monkeypatch.setattr(cm, "fetch", lambda *a, **k: calls.append((a, k)) or "resp")
    now = datetime(2026, 12, 17, 22, 0, tzinfo=UTC)
    assert cm.fetch_detail(119, "house", "119553", "2026-12-17T21:00:00Z", now) == "resp"
    assert calls == [(
        ("committee_meetings", "https://api.congress.gov/v3/committee-meeting/119/house/119553"),
        {"params": {"format": "json"}, "headers": {"X-Api-Key": "k"}, "ttl_hours": 1.0},
    )]


DETAIL = {
    "committeeMeeting": {
        "chamber": "House",
        "committees": [{"name": "House Rules"}, {"name": " "}],
        "congress": 119,
        "date": "2026-12-14T21:00:00Z",
        "eventId": "119640",
        "location": {"building": "Capitol", "room": "H-313"},
        "meetingStatus": "Scheduled",
        "relatedItems": {"bills": [
            {"congress": 119, "number": "4668", "type": "S"},
            {"congress": 119, "number": "11244", "type": "HR"},
            {"congress": 119, "number": "11244", "type": "HR"},
            {"congress": 119, "number": "", "type": "HR"},
            {"congress": 119, "number": "3", "type": "PN"},
        ]},
        "title": "S. 4668 – Protect College Sports Act of 2026",
        "type": "Meeting",
    }
}


def test_parse_meeting():
    m = cm.parse_meeting(DETAIL)
    assert m == {
        "event_id": "119640",
        "chamber": "house",
        "congress": 119,
        "date_utc": datetime(2026, 12, 14, 21, 0, tzinfo=UTC),
        "status": "Scheduled",
        "type": "Meeting",
        "title": "S. 4668 – Protect College Sports Act of 2026",
        "committees": ["House Rules"],
        "bill_ids": ["s4668-119", "hr11244-119"],
        "location": "H-313 Capitol",
    }


def test_parse_meeting_sparse_and_invalid():
    sparse = cm.parse_meeting({"committeeMeeting": {"date": "2026-12-14T16:00:00"}})
    assert sparse["date_utc"] == datetime(2026, 12, 14, 16, 0, tzinfo=UTC)
    assert sparse["location"] is None and sparse["title"] is None and sparse["type"] is None
    assert sparse["committees"] == [] and sparse["bill_ids"] == [] and sparse["congress"] == 0
    assert cm.parse_meeting({}) is None
    assert cm.parse_meeting({"committeeMeeting": {"date": "soon"}}) is None
