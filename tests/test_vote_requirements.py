"""`python -m ingest.vote_requirements`: what a roll call needed (V4 WP-2, §3.4).

Pinned here:
  * the two parsers return the source's own words, and a House vote type with no
    fraction gives NO requirement (never an inferred "1/2");
  * the wrong document never fills a row (its own roll number must match);
  * a roll is read once: `requirement_source_text` marks it read;
  * one roll's failure costs that roll, never the run.

The XML below is cut down from the real documents each row cites (element names and
values as the Clerk and the Senate publish them); the values are the ones read on
2026-12-17 for House Roll 345 of 2026 and Senate vote 309 of the 119th Congress,
2nd session.
"""

from __future__ import annotations

import json
from pathlib import Path

import httpx
import pytest

from ingest import vote_requirements as vr
from ingest.sources import clerk_house, senate_xml

_HOUSE_345 = """<?xml version="1.0" encoding="utf-8"?>
<rollcall-vote><vote-metadata>
  <rollcall-num>345</rollcall-num>
  <legis-num>H R 11236</legis-num>
  <vote-question>On Motion to Suspend the Rules and Pass</vote-question>
  <vote-type>2/3 YEA-AND-NAY</vote-type>
  <vote-result>Failed</vote-result>
</vote-metadata></rollcall-vote>
"""

_HOUSE_364 = """<?xml version="1.0" encoding="utf-8"?>
<rollcall-vote><vote-metadata>
  <rollcall-num>364</rollcall-num>
  <vote-question>On Passage</vote-question>
  <vote-type>YEA-AND-NAY</vote-type>
  <vote-result>Passed</vote-result>
</vote-metadata></rollcall-vote>
"""

_HOUSE_NO_TYPE = """<?xml version="1.0"?>
<rollcall-vote><vote-metadata><rollcall-num>x</rollcall-num></vote-metadata></rollcall-vote>
"""

_SENATE_309 = """<?xml version="1.0" encoding="UTF-8"?><roll_call_vote>
  <congress>119</congress><session>2</session><vote_number>309</vote_number>
  <vote_question_text>On the Cloture Motion PN1272-2</vote_question_text>
  <vote_document_text>Philip Axt, of North Dakota, to be United States District Judge for
  the District of North Dakota</vote_document_text>
  <vote_title>Motion to Invoke Cloture: Philip Axt to be U.S. District Judge for the
  District of North Dakota</vote_title>
  <majority_requirement>1/2</majority_requirement>
  <vote_result>Cloture Motion Agreed to</vote_result>
</roll_call_vote>
"""

_SENATE_ODD = """<?xml version="1.0"?><roll_call_vote>
  <vote_number>12</vote_number>
  <vote_title></vote_title>
  <majority_requirement>Majority</majority_requirement>
</roll_call_vote>
"""


# --- parsers -----------------------------------------------------------------


def test_house_fraction_is_read_from_the_vote_type() -> None:
    assert clerk_house.parse_vote_detail(_HOUSE_345) == {
        "number": 345,
        "requirement": "2/3",
        "requirement_source_text": "2/3 YEA-AND-NAY",
        "vote_title": None,
        "document_text": None,
    }


def test_house_vote_type_without_a_fraction_states_no_requirement() -> None:
    d = clerk_house.parse_vote_detail(_HOUSE_364)
    assert d["requirement"] is None  # never an inferred "1/2"
    assert d["requirement_source_text"] == "YEA-AND-NAY"


def test_house_document_without_vote_type_or_number() -> None:
    d = clerk_house.parse_vote_detail(_HOUSE_NO_TYPE)
    assert d["number"] is None
    assert d["requirement"] is None
    assert d["requirement_source_text"] is None


def test_senate_fields_are_verbatim() -> None:
    d = senate_xml.parse_vote_detail(_SENATE_309)
    assert d["number"] == 309
    assert d["requirement"] == "1/2"
    assert d["requirement_source_text"] == "1/2"
    assert d["vote_title"].startswith("Motion to Invoke Cloture: Philip Axt")
    assert d["document_text"].startswith("Philip Axt, of North Dakota")


def test_senate_requirement_that_is_not_a_fraction_is_kept_as_source_only() -> None:
    d = senate_xml.parse_vote_detail(_SENATE_ODD)
    assert d["requirement"] is None
    assert d["requirement_source_text"] == "Majority"
    assert d["vote_title"] is None  # empty element
    assert d["document_text"] is None  # absent element


# --- selection and application -------------------------------------------------


@pytest.mark.parametrize(
    ("rollcall", "refresh", "expected"),
    [
        ({"chamber": "house"}, False, True),
        ({"chamber": "senate", "requirement_source_text": None}, False, True),
        ({"chamber": "senate", "requirement_source_text": "1/2"}, False, False),
        ({"chamber": "senate", "requirement_source_text": "1/2"}, True, True),
        ({"chamber": "ms-house"}, True, False),
        ({}, False, False),
    ],
)
def test_needs_read(rollcall: dict, refresh: bool, expected: bool) -> None:
    assert vr.needs_read(rollcall, refresh=refresh) is expected


def test_apply_detail_fills_then_reports_no_change() -> None:
    rc = {"number": 345}
    detail = clerk_house.parse_vote_detail(_HOUSE_345)
    assert vr.apply_detail(rc, detail) is True
    assert rc["requirement"] == "2/3"
    assert rc["vote_title"] is None and "vote_title" in rc
    assert vr.apply_detail(rc, detail) is False


def test_apply_detail_writes_absent_keys_even_when_none() -> None:
    rc = {"number": 364, "requirement": None}
    assert vr.apply_detail(rc, clerk_house.parse_vote_detail(_HOUSE_364)) is True
    assert set(vr.FIELDS) <= set(rc)


def test_apply_detail_refuses_the_wrong_document() -> None:
    with pytest.raises(ValueError, match="document is roll 345, row is roll 346"):
        vr.apply_detail({"number": 346}, clerk_house.parse_vote_detail(_HOUSE_345))


# --- the run ------------------------------------------------------------------


def _write(votes: Path, rc: dict) -> Path:
    path = votes / f"{rc['id']}.json"
    path.write_text(json.dumps({"rollcall": rc, "member_votes": []}), encoding="utf-8")
    return path


class _Resp:
    def __init__(self, text: str) -> None:
        self.text = text


@pytest.fixture
def votes(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    d = tmp_path / "votes"
    d.mkdir()
    monkeypatch.setattr(vr, "votes_dir", lambda: d)
    return d


def _fetcher(monkeypatch: pytest.MonkeyPatch, bodies: dict[str, object]) -> list[str]:
    calls: list[str] = []

    def fake_fetch(source: str, url: str, ext: str = "json") -> _Resp:
        calls.append(url)
        body = bodies[url]
        if isinstance(body, Exception):
            raise body
        return _Resp(body)

    monkeypatch.setattr(vr, "fetch", fake_fetch)
    return calls


_H345 = "https://clerk.house.gov/evs/2026/roll345.xml"
_H364 = "https://clerk.house.gov/evs/2026/roll364.xml"
_S309 = "https://www.senate.gov/x/vote_119_2_00309.xml"


def test_run_fills_unread_rolls_and_skips_read_ones(votes: Path, monkeypatch, capsys) -> None:
    p345 = _write(votes, {"id": "h-119-2-0345", "chamber": "house", "congress": 119,
                          "number": 345, "source_url": _H345})
    _write(votes, {"id": "h-119-2-0364", "chamber": "house", "congress": 119, "number": 364,
                   "source_url": _H364, "requirement_source_text": "YEA-AND-NAY"})
    p309 = _write(votes, {"id": "s-119-2-0309", "chamber": "senate", "congress": 119,
                          "number": 309, "source_url": _S309})
    calls = _fetcher(monkeypatch, {_H345: _HOUSE_345, _S309: _SENATE_309})

    assert vr.run([]) == 0
    assert sorted(calls) == sorted([_H345, _S309])  # 364 was read already
    rc = json.loads(p345.read_text(encoding="utf-8"))["rollcall"]
    assert rc["requirement"] == "2/3"
    assert list(rc) == sorted(rc)  # keys written sorted, like vote-amendments
    assert json.loads(p309.read_text(encoding="utf-8"))["rollcall"]["vote_title"]
    assert "2 filled, 0 already current, 0 failed" in capsys.readouterr().out

    # A second run finds nothing to read.
    assert vr.run([]) == 0
    assert "no roll call to read" in capsys.readouterr().out


def test_run_named_roll_is_reread_and_unchanged(votes: Path, monkeypatch, capsys) -> None:
    rc = {"id": "h-119-2-0345", "chamber": "house", "congress": 119, "number": 345,
          "source_url": _H345}
    rc.update(clerk_house.parse_vote_detail(_HOUSE_345))  # already read and current
    _write(votes, rc)
    _write(votes, {"id": "h-119-2-0364", "chamber": "house", "congress": 119, "number": 364,
                   "source_url": _H364})
    calls = _fetcher(monkeypatch, {_H345: _HOUSE_345})
    assert vr.run(["--roll", "h-119-2-0345"]) == 0
    assert calls == [_H345]
    assert "0 filled, 1 already current" in capsys.readouterr().out


def test_run_congress_filter_and_limit(votes: Path, monkeypatch) -> None:
    _write(votes, {"id": "h-118-1-0001", "chamber": "house", "congress": 118, "number": 1,
                   "source_url": "https://clerk.house.gov/evs/2023/roll001.xml"})
    _write(votes, {"id": "h-119-2-0345", "chamber": "house", "congress": 119, "number": 345,
                   "source_url": _H345})
    _write(votes, {"id": "h-119-2-0364", "chamber": "house", "congress": 119, "number": 364,
                   "source_url": _H364})
    calls = _fetcher(monkeypatch, {_H345: _HOUSE_345, _H364: _HOUSE_364})
    assert vr.run(["--congress", "119", "--limit", "1"]) == 0
    assert calls == [_H345]


def test_run_failures_cost_one_roll_each(votes: Path, monkeypatch, capsys) -> None:
    _write(votes, {"id": "h-119-2-0001", "chamber": "house", "congress": 119, "number": 1,
                   "source_url": "https://clerk.house.gov/evs/2026/roll001.htm"})
    _write(votes, {"id": "h-119-2-0002", "chamber": "house", "congress": 119, "number": 2,
                   "source_url": "https://clerk.house.gov/evs/2026/roll002.xml"})
    _write(votes, {"id": "h-119-2-0003", "chamber": "house", "congress": 119, "number": 3,
                   "source_url": "https://clerk.house.gov/evs/2026/roll003.xml"})
    _write(votes, {"id": "h-119-2-0346", "chamber": "house", "congress": 119, "number": 346,
                   "source_url": _H345})  # cites the wrong document
    _write(votes, {"id": "h-119-2-0364", "chamber": "house", "congress": 119, "number": 364})
    calls = _fetcher(monkeypatch, {
        "https://clerk.house.gov/evs/2026/roll002.xml": httpx.ConnectError("down"),
        "https://clerk.house.gov/evs/2026/roll003.xml": "<not-xml",
        _H345: _HOUSE_345,
    })
    assert vr.run([]) == 1
    out = capsys.readouterr().out
    assert len(calls) == 3
    assert "0 filled, 0 already current, 5 failed" in out
    assert "source_url is not the official XML" in out
    assert "ConnectError" in out and "ParseError" in out and "ValueError" in out


def test_votes_dir_is_the_published_tree() -> None:
    assert vr.votes_dir().parts[-2:] == ("data", "votes")
