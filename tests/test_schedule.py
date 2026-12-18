"""WP-5 schedule ingest (IMPLEMENTATIONv4.md §3.3): the status mapping, Eastern time,
the Senate join, the window, quarantine, the output files and the schema. Every source
is faked; nothing touches the network."""

from __future__ import annotations

import json
from datetime import UTC, date, datetime, timedelta, timezone
from pathlib import Path

import pytest

from ingest import schedule as sch
from ingest.cache import CachedResponse
from tests.test_schedule_sources import FLOOR_LOG, HEARINGS, SENATE_SCHEDULE, WEEKLY

NOW = datetime(2026, 12, 17, 22, 0, tzinfo=UTC)
TODAY = date(2026, 12, 17)
STAMP = "2026-12-17T21:34:24+00:00"


def _resp(tmp_path: Path, name: str, text: str, status: int = 200, fetched: str = STAMP):
    body = tmp_path / f"{name}.xml"
    body.write_text(text, encoding="utf-8")
    body.with_suffix(".meta").write_text(json.dumps({"fetched_at": fetched}), encoding="utf-8")
    return CachedResponse(path=body, text=text, status=status, from_cache=False, ext="xml")


def _meeting(event_id, when, status="Scheduled", chamber="House", title="A hearing"):
    return {"committeeMeeting": {
        "chamber": chamber, "congress": 119, "date": when, "eventId": event_id,
        "meetingStatus": status, "title": title, "type": "Hearing",
        "committees": [{"name": f"{chamber} Agriculture"}],
        "location": {"room": "1300", "building": "Longworth"},
    }}


# --- Eastern time -------------------------------------------------------------------


def test_eastern_offset_local():
    assert sch.eastern_offset_local(datetime(2026, 12, 17, 9)) == timedelta(hours=-5)
    assert sch.eastern_offset_local(datetime(2026, 7, 1, 9)) == timedelta(hours=-4)
    # 2026: DST from Mar 8 02:00 to Nov 1 02:00.
    assert sch.eastern_offset_local(datetime(2026, 3, 8, 1, 59)) == timedelta(hours=-5)
    assert sch.eastern_offset_local(datetime(2026, 3, 8, 2, 0)) == timedelta(hours=-4)
    assert sch.eastern_offset_local(datetime(2026, 11, 1, 2, 0)) == timedelta(hours=-5)


def test_to_eastern():
    winter = sch.to_eastern(datetime(2026, 12, 17, 16, 0, tzinfo=UTC))
    assert winter.isoformat() == "2026-12-17T11:00:00-05:00"
    summer = sch.to_eastern(datetime(2026, 9, 15, 18, 0, tzinfo=UTC))
    assert summer.isoformat() == "2026-09-15T14:00:00-04:00"
    # Late evening Eastern is the next day in UTC: the Eastern date is kept.
    assert sch.to_eastern(datetime(2026, 12, 18, 3, 0, tzinfo=UTC)).date() == date(2026, 12, 17)


def test_local_iso_week_helpers():
    assert sch.local_iso(datetime(2026, 12, 17, 11)) == "2026-12-17T11:00:00-05:00"
    assert sch.monday_of(date(2026, 12, 17)) == date(2026, 12, 14)
    assert sch.monday_of(date(2026, 12, 14)) == date(2026, 12, 14)
    assert sch.iso_week_name(date(2026, 12, 14)) == "2026-W51"
    assert sch.iso_week_name(date(2026, 12, 28)) == "2026-W53"


# --- Builders -----------------------------------------------------------------------


def test_house_floor_items_are_expected_with_no_day():
    parsed = {"items": [
        {"source_id": "1", "category": "Items that may be considered", "legis_num": "H.R. 3307",
         "floor_text": "Eastern Mediterranean Gateway Act", "bill_ids": ["hr3307-119"],
         "add_date": None},
        {"source_id": "2", "category": "", "legis_num": "S. ____", "floor_text": "",
         "bill_ids": [], "add_date": None},
        {"source_id": "3", "category": "", "legis_num": "", "floor_text": "", "bill_ids": [],
         "add_date": None},
    ]}
    items = sch.house_floor_items(parsed, date(2026, 12, 14), STAMP)
    assert [i.id for i in items] == ["house-floor-2026-12-14-1", "house-floor-2026-12-14-2"]
    first = items[0]
    assert first.status == "expected" and first.starts_at is None
    assert first.status_source_text == "May be considered this week"
    assert first.source_url == "https://docs.house.gov/floor/Default.aspx?date=2026-12-14"
    assert first.source_publisher == "Clerk of the House"
    assert first.measure == "H.R. 3307" and first.category == "Items that may be considered"
    assert items[1].title_official == "S. ____" and items[1].category is None


@pytest.mark.parametrize(
    ("source", "status", "note"),
    [("Scheduled", "confirmed", None), ("Rescheduled", "confirmed", "Rescheduled"),
     ("Postponed", "postponed", None), ("Canceled", "canceled", None),
     ("Cancelled", "canceled", None)],
)
def test_committee_status_mapping(source, status, note):
    from ingest.sources import committee_meetings as cm

    meeting = cm.parse_meeting(_meeting("9", "2026-12-17T15:00:00Z", status=source))
    meeting["chamber"] = "house"
    item = sch.committee_item(meeting, STAMP, [])
    assert item.status == status and item.status_note == note
    assert item.status_source_text == source
    assert item.starts_at == "2026-12-17T10:00:00-05:00"
    assert item.week_of == "2026-12-14"
    assert item.source_url == "https://www.congress.gov/event/119th-Congress/house-event/9"
    assert item.committee == "House Agriculture" and item.location == "1300 Longworth"


def test_committee_unknown_status_is_left_out_and_listed():
    from ingest.sources import committee_meetings as cm

    unmapped: list[str] = []
    meeting = cm.parse_meeting(_meeting("9", "2026-12-17T15:00:00Z", status="Tentative"))
    meeting["chamber"] = "house"
    assert sch.committee_item(meeting, STAMP, unmapped) is None
    meeting["status"] = ""
    assert sch.committee_item(meeting, STAMP, unmapped) is None
    assert unmapped == ["house-9: Tentative", "house-9: (empty)"]


def test_committee_item_title_fallbacks():
    base = {"event_id": "5", "chamber": "senate", "congress": 119, "status": "Scheduled",
            "date_utc": datetime(2026, 12, 17, 15, tzinfo=UTC), "committees": [], "bill_ids": [],
            "location": None}
    markup = sch.committee_item({**base, "title": None, "type": "Markup"}, STAMP, [])
    assert markup.title_official == "Markup"
    plain = sch.committee_item({**base, "title": None, "type": None}, STAMP, [])
    assert plain.title_official == "Committee meeting" and plain.committee is None


def test_senate_hearing_item_is_tentative():
    from ingest.sources import senate_schedule as ss

    with_time, no_time = ss.parse_hearings(HEARINGS)
    item = sch.senate_hearing_item(with_time, STAMP)
    assert item.status == "tentative"
    assert item.status_source_text == "The Senate's hearings list carries no status"
    assert item.starts_at == "2026-12-17T11:00:00-05:00"
    assert item.committee == (
        "Appropriations: Commerce, Justice, Science, and Related Agencies Subcommittee"
    )
    assert item.source_url == ss.HEARINGS_URL
    other = sch.senate_hearing_item(no_time, STAMP)
    assert other.starts_at == "2026-12-17"
    assert other.committee == "Commission on Security and Cooperation in Europe"
    assert other.title_official == "Committee meeting"
    bare = sch.senate_hearing_item(
        {**no_time, "committee": None, "sub_committee": "x", "type": "Open Hearing"}, STAMP
    )
    assert bare.committee is None and bare.title_official == "Open Hearing"


def test_non_session_items_in_window():
    from ingest.sources import senate_schedule as ss

    parsed = ss.parse_schedule(SENATE_SCHEDULE)
    items = sch.non_session_items(parsed, 2026, date(2026, 12, 14), date(2026, 12, 27), STAMP)
    assert len(items) == 1
    item = items[0]
    assert item.title_official == "State Work Period (Christmas Day - Dec 25)"
    assert item.starts_at == "2026-12-21" and item.ends_on == "2026-12-31"
    assert item.status == "tentative"
    assert item.status_source_text == "Tentative 2026 Legislative Schedule"
    assert item.week_of == "2026-12-21"
    # A period that began before the window is listed under the window's first week;
    # a period with no action and no note keeps the source's own description.
    early = sch.non_session_items(
        {"title": None, "periods": [{"begin": "2026-09-14", "end": "2026-09-30",
                                     "action": None, "note": None}]},
        2026, date(2026, 9, 21), date(2026, 10, 4), STAMP,
    )
    assert early[0].title_official == "Expected non-legislative period"
    assert early[0].week_of == "2026-09-21"
    assert early[0].status_source_text == "Tentative 2026 Legislative Schedule"
    after = sch.non_session_items(parsed, 2026, date(2025, 12, 1), date(2025, 12, 14), STAMP)
    assert after == []


def test_floor_log_record():
    from ingest.sources import house_floor as hf

    rec = sch.floor_log_record(hf.parse_floor_log(FLOOR_LOG), "https://clerk.house.gov/x", STAMP)
    assert rec.convened_at == "2026-12-17T09:00:00-05:00"
    assert rec.next_convenes_at == "2026-12-21T09:00:00-05:00"
    assert rec.adjourn_to_meet_text.startswith("Mr. Arrington asked unanimous consent")
    bare = sch.floor_log_record(
        {"legislative_day": "2026-12-17", "convened_at": None, "convened_text": None,
         "next_convenes_at": None, "adjourn_to_meet_text": None},
        "u", STAMP,
    )
    assert bare.convened_at is None and bare.next_convenes_at is None


def _item(**kw):
    base = dict(id="x", chamber="house", kind="committee", title_official="T", bill_ids=[],
                committee=None, starts_at="2026-12-17T10:00:00-05:00", status="confirmed",
                status_source_text="Scheduled", source_url="u", source_publisher="p",
                fetched_at=STAMP, week_of="2026-12-14")
    base.update(kw)
    return sch.ScheduleItem(**base)


def test_window_and_week_membership():
    start, end = date(2026, 12, 14), date(2026, 12, 27)
    assert sch.in_window(_item(), start, end)
    assert not sch.in_window(_item(starts_at="2026-12-28T10:00:00-05:00"), start, end)
    assert sch.in_window(_item(kind="non_session", starts_at="2026-12-01", ends_on="2026-12-31"),
                         start, end)
    assert sch.in_window(_item(kind="floor", starts_at=None), start, end)
    w51, w52 = date(2026, 12, 14), date(2026, 12, 21)
    ns = _item(kind="non_session", starts_at="2026-12-21", ends_on="2026-12-31")
    assert sch.overlaps_week(ns, w52) and not sch.overlaps_week(ns, w51)
    floor = _item(kind="floor", starts_at=None, week_of="2026-12-14")
    assert sch.overlaps_week(floor, w51) and not sch.overlaps_week(floor, w52)
    assert sch.overlaps_week(_item(), w51) and not sch.overlaps_week(_item(), w52)


def test_banned_word_check():
    assert not sch.has_banned_word(_item(title_official="Hearings to examine export controls"))
    assert sch.has_banned_word(_item(title_official="A hearing", committee="the Liar committee"))


def test_fetched_at_of(tmp_path):
    assert sch.fetched_at_of(_resp(tmp_path, "a", "<x/>", fetched="2026-12-17T01:02:03+00:00")) == (
        "2026-12-17T01:02:03+00:00"
    )


# --- The run ------------------------------------------------------------------------


class Fakes:
    """Stand-ins for the network, with the answers a test sets."""

    def __init__(self, tmp_path: Path):
        self.tmp = tmp_path
        self.weekly = {date(2026, 12, 14): WEEKLY}
        self.logs = {date(2026, 12, 17): FLOOR_LOG}
        self.schedules = {2026: SENATE_SCHEDULE}
        # Plus one hearing outside the window, which is not listed.
        self.hearings = HEARINGS.replace(
            "</css_meetings_scheduled>",
            "<meeting><identifier>7</identifier><date_iso_8601>2027-02-01</date_iso_8601>"
            "</meeting></css_meetings_scheduled>",
        )
        self.meetings = {
            "house": {
                "1": _meeting("1", "2026-12-17T15:00:00Z"),
                "2": _meeting("2", "2026-12-23T15:00:00Z", status="Postponed"),
                "3": _meeting("3", "2026-09-15T18:00:00Z"),  # updated lately, held long ago
                "4": _meeting("4", "2026-12-18T15:00:00Z", status="Tentative"),
                "5": {"committeeMeeting": {"date": "never"}},
                "6": _meeting("6", "2026-12-16T15:00:00Z", title="Hypocrisy hearing"),
            },
            "senate": {
                "338973": _meeting("338973", "2026-12-17T16:00:00Z", chamber="Senate",
                                   title="Hearings to examine a review."),
                "338000": _meeting("338000", "2027-01-20T16:00:00Z", chamber="Senate"),
            },
        }
        self.n = 0

    def _r(self, text, status=200):
        self.n += 1
        return _resp(self.tmp, f"r{self.n}", text, status)

    def fetch_weekly(self, week):
        return self._r(self.weekly.get(week, "<HTML><title>File Not Found</title></HTML>"))

    def fetch_floor_log(self, day):
        text = self.logs.get(day)
        return self._r(text, 200) if text else self._r("<html>404</html>", 404)

    def fetch_senate_schedule(self, year):
        text = self.schedules.get(year)
        return self._r(text, 200) if text else self._r("<html>404</html>", 404)

    def fetch_hearings(self):
        return self._r(self.hearings)

    def list_meetings(self, congress, chamber, from_dt, to_dt):
        assert (congress, from_dt, to_dt) == (119, "2026-11-17T00:00:00Z", "2026-12-17T23:59:59Z")
        stamp = "2026-12-17T00:00:00Z"
        return [{"event_id": k, "update_date": stamp} for k in self.meetings[chamber]]

    def fetch_meeting(self, congress, chamber, event_id, update_date, now):
        payload = self.meetings[chamber][event_id]

        class R:
            path = self._r("{}").path

            def json(self_inner):
                return payload

        return R()

    def kwargs(self):
        return dict(
            fetch_weekly=self.fetch_weekly, fetch_floor_log=self.fetch_floor_log,
            fetch_senate_schedule=self.fetch_senate_schedule, fetch_hearings=self.fetch_hearings,
            list_meetings=self.list_meetings, fetch_meeting=self.fetch_meeting,
        )


def test_collect_builds_the_schedule(tmp_path):
    fakes = Fakes(tmp_path)
    out = sch.collect(TODAY, NOW, **fakes.kwargs())
    assert out.window.model_dump() == {
        "as_of": "2026-12-17", "this_week": "2026-12-14", "next_week": "2026-12-21",
        "end": "2026-12-27",
    }
    by_id = {i.id: i for i in out.items}
    # House weekly list: four Expected items, no day.
    floor = [i for i in out.items if i.kind == "floor"]
    assert len(floor) == 4 and all(i.status == "expected" and i.starts_at is None for i in floor)
    # Committee meetings: in-window ones only; Postponed kept; unknown status listed.
    assert by_id["cm-house-1"].status == "confirmed"
    assert by_id["cm-house-2"].status == "postponed"
    assert "cm-house-3" not in by_id
    assert out.unmapped_statuses == ["house-4: Tentative"]
    # Banned word: quarantined, counted, not published.
    assert out.quarantined == ["cm-house-6"] and "cm-house-6" not in by_id
    # Senate: the hearing congress.gov lists takes its status from there (one item);
    # the one it does not list is tentative; the meeting in January is out of window.
    assert by_id["cm-senate-338973"].status == "confirmed"
    assert by_id["cm-senate-338969"].status == "tentative"
    assert "cm-senate-338000" not in by_id
    assert by_id["senate-ns-2026-12-21"].kind == "non_session"
    # No Senate floor item, ever.
    assert not [i for i in out.items if i.chamber == "senate" and i.kind == "floor"]
    # Every item carries its source and read date.
    assert all(i.source_url and i.source_publisher and i.fetched_at for i in out.items)
    assert out.house_floor_log.legislative_day == "2026-12-17"
    outcomes = {s.key: (s.outcome, s.items) for s in out.sources}
    assert outcomes == {
        "house-weekly-2026-12-14": ("read", 4),
        "house-weekly-2026-12-21": ("not_published", 0),
        "house-floor-log": ("read", 0),
        "senate-schedule-2026": ("read", 1),
        "committee-meetings-house": ("read", 2),  # the quarantined one is not counted
        "committee-meetings-senate": ("read", 1),
        "senate-hearings": ("read", 1),
    }
    assert out.fetched_at == STAMP
    assert [i.id for i in out.items] == [i.id for i in sorted(out.items, key=sch.sort_key)]


def test_collect_floor_log_looks_back_and_years_cross(tmp_path):
    fakes = Fakes(tmp_path)
    fakes.logs = {date(2026, 12, 28): FLOOR_LOG.replace("20261217", "20261228")}
    fakes.meetings = {"house": {}, "senate": {}}
    fakes.hearings = "<css_meetings_scheduled/>"

    def list_meetings(congress, chamber, from_dt, to_dt):
        return []

    kw = fakes.kwargs() | {"list_meetings": list_meetings}
    out = sch.collect(date(2026, 12, 30), datetime(2026, 12, 30, 15, tzinfo=UTC), **kw)
    assert out.house_floor_log.legislative_day == "2026-12-28"
    keys = [s.key for s in out.sources]
    assert "senate-schedule-2026" in keys and "senate-schedule-2027" in keys
    s2027 = next(s for s in out.sources if s.key == "senate-schedule-2027")
    assert s2027.outcome == "not_published"
    cm_house = next(s for s in out.sources if s.key == "committee-meetings-house")
    assert cm_house.fetched_at == "2026-12-30T15:00:00+00:00"  # no meeting read: the run time


def test_collect_without_a_floor_log(tmp_path):
    fakes = Fakes(tmp_path)
    fakes.logs = {}
    out = sch.collect(TODAY, NOW, **fakes.kwargs())
    assert out.house_floor_log is None
    assert "house-floor-log" not in [s.key for s in out.sources]


def test_collect_floor_log_with_no_day_is_skipped(tmp_path):
    fakes = Fakes(tmp_path)
    fakes.logs = {TODAY: "<legislative_activity></legislative_activity>"}
    assert sch.collect(TODAY, NOW, **fakes.kwargs()).house_floor_log is None


def test_collect_stops_when_a_source_fails(tmp_path):
    fakes = Fakes(tmp_path)

    def boom(*args):
        raise RuntimeError("network down")

    with pytest.raises(sch.SourceError, match="network down"):
        sch.collect(TODAY, NOW, **(fakes.kwargs() | {"fetch_weekly": boom}))

    def list_boom(*args):
        raise RuntimeError("list down")

    with pytest.raises(sch.SourceError, match="list down"):
        sch.collect(TODAY, NOW, **(fakes.kwargs() | {"list_meetings": list_boom}))

    fakes.hearings = "<html>maintenance</html>"
    with pytest.raises(sch.SourceError, match="not a hearings list"):
        sch.collect(TODAY, NOW, **fakes.kwargs())


def test_write_and_report(tmp_path):
    raw = tmp_path / "raw"
    raw.mkdir()
    out = sch.collect(TODAY, NOW, **Fakes(raw).kwargs())
    paths = sch.write(out, tmp_path / "schedule")
    assert sorted(p.name for p in paths) == ["2026-W51.json", "2026-W52.json", "latest.json"]
    latest = json.loads((tmp_path / "schedule" / "latest.json").read_text(encoding="utf-8"))
    assert latest["week"] is None and len(latest["items"]) == len(out.items)
    w52 = json.loads((tmp_path / "schedule" / "2026-W52.json").read_text(encoding="utf-8"))
    assert w52["week"] == "2026-W52"
    assert {i["id"] for i in w52["items"]} == {"cm-house-2", "senate-ns-2026-12-21"}
    sch.ScheduleFile.model_validate(w52)
    text = sch.report(out)
    assert "house floor log: 2026-12-17" in text
    assert "unmapped status (left out): 1" in text and "house-4: Tentative" in text
    assert "quarantined (banned word): 1" in text
    bare = out.model_copy(update={"house_floor_log": None, "unmapped_statuses": []})
    assert "house floor log: none in the last week" in sch.report(bare)


def test_schema_is_committed_and_current(tmp_path):
    written = sch.write_schema(tmp_path / "s.json")
    assert written.read_text(encoding="utf-8") == sch.schema_text()
    committed = Path(__file__).resolve().parents[1] / "data" / "schema" / "schedule.schema.json"
    assert committed.read_text(encoding="utf-8") == sch.schema_text()


def test_committed_schedule_validates():
    root = Path(__file__).resolve().parents[1] / "data" / "schedule"
    files = sorted(root.glob("*.json")) if root.exists() else []
    for path in files:
        data = sch.ScheduleFile.model_validate_json(path.read_text(encoding="utf-8"))
        for item in data.items:
            assert item.source_url and item.source_publisher and item.fetched_at
            if item.kind == "floor":
                assert item.status == "expected" and item.starts_at is None
            if item.chamber == "senate":
                assert item.kind != "floor"


def test_main_schema(monkeypatch, tmp_path, capsys):
    monkeypatch.setattr(sch, "SCHEMA_PATH", tmp_path / "schedule.schema.json")
    assert sch.main(["--schema"]) == 0
    assert (tmp_path / "schedule.schema.json").exists()
    assert "wrote" in capsys.readouterr().out


def test_main_run_and_failure(monkeypatch, tmp_path, capsys):
    fakes = Fakes(tmp_path)
    seen = []

    def fake_collect(today, now):
        seen.append(today)
        return sch.collect(TODAY, NOW, **fakes.kwargs())

    assert sch.main(["--today", "2026-12-17"], collect_fn=fake_collect, out_dir=tmp_path / "o") == 0
    assert seen == [date(2026, 12, 17)]
    assert (tmp_path / "o" / "latest.json").exists()
    assert "schedule:" in capsys.readouterr().out

    monkeypatch.setattr(sch, "SCHEDULE_DIR", tmp_path / "default")
    assert sch.main([], collect_fn=fake_collect) == 0
    assert seen[-1] == sch.to_eastern(datetime.now(UTC)).date()
    assert (tmp_path / "default" / "latest.json").exists()

    def failing(today, now):
        raise sch.SourceError("hearings down")

    assert sch.main([], collect_fn=failing, out_dir=tmp_path / "never") == 2
    assert not (tmp_path / "never").exists()
    assert "nothing written" in capsys.readouterr().err


def test_main_default_collect(monkeypatch, tmp_path):
    called = []

    def fake(today, now):
        called.append(today)
        raise sch.SourceError("x")

    monkeypatch.setattr(sch, "collect", fake)
    assert sch.main(["--today", "2026-12-17"], out_dir=tmp_path) == 2
    assert called == [date(2026, 12, 17)]


def test_eastern_offset_type():
    assert isinstance(sch.to_eastern(NOW).tzinfo, timezone)
