"""Term-end overrides (data/quality/term-end-overrides.yaml).

Regression for the 2026-12-04..12-14 nightly failures: Rep. Jimmy Gomez (G000585,
CA-34) resigned 2026-12-03 (House Clerk MemberData.xml), congress-legislators still
listed his term ending 2027-01-03, so he stayed "expected" on every House roll and
each night failed with "covered-member gap(s)". Offline: synthetic entries only.
"""

from __future__ import annotations

import pytest

from ingest import config, coverage
from ingest.cache import repo_root
from ingest.export import export_members
from ingest.sources import legislators


def _rep(bioguide: str = "Z000585", end: str = "2027-01-03", **extra) -> dict:
    return {
        "id": {"bioguide": bioguide},
        "name": {"first": "Jim", "last": "Rep", "official_full": "Jim Rep"},
        "terms": [
            {"type": "rep", "start": "2023-01-03", "end": "2025-01-03", "state": "CA",
             "district": 34, "party": "Democrat"},
            {"type": "rep", "start": "2025-01-03", "end": end, "state": "CA",
             "district": 34, "party": "Democrat", **extra},
        ],
    }


def _override(**kw) -> dict:
    o = {
        "bioguide": "Z000585", "chamber": "house", "term_start": "2025-01-03",
        "end": "2026-12-03", "source": "https://clerk.house.gov/xml/lists/MemberData.xml",
        "fact": "Vacancy due to the resignation of Jim Rep, December 3, 2026.",
    }
    o.update(kw)
    return o


def _terms_after(raw: list[dict], tmp_path) -> dict[str, list[tuple[str, str]]]:
    """Build Members, export them, and read terms back the way every check does."""
    members = legislators.covered_members(raw, config.CONGRESSES)
    export_members(members, out_dir=tmp_path)
    return coverage.member_terms(tmp_path, "house")


def test_without_override_departed_member_is_expected_long_after_leaving(tmp_path):
    # The failure as it happened: 2026-12-10 is > 21 days before the upstream
    # 2027-01-03 end, so seating lag does not excuse him and the roll is a gap.
    terms = _terms_after([_rep()], tmp_path)
    assert "Z000585" in coverage.expected_on(terms, "2026-12-10", set())


def test_override_clips_term_end_and_member_is_no_longer_expected(tmp_path):
    raw, notes = legislators.apply_term_end_overrides([_rep()], [_override()])
    terms = _terms_after(raw, tmp_path)
    assert terms["Z000585"][-1] == ("2025-01-03", "2026-12-03")
    for day in ("2026-12-08", "2026-12-10", "2026-12-14"):  # rolls 340-357's dates
        assert "Z000585" not in coverage.covered_on(terms, day)
        assert "Z000585" not in coverage.expected_on(terms, day, set())
    # Still covered before the resignation: his earlier votes stay in scope.
    assert "Z000585" in coverage.covered_on(terms, "2026-12-02")
    assert notes == [
        "term-end override: Z000585 house term from 2025-01-03 ends 2026-12-03 "
        "(upstream 2027-01-03); Vacancy due to the resignation of Jim Rep, "
        "December 3, 2026."
    ]


def test_override_does_not_mutate_input_and_drops_end_type():
    original = _rep(**{"end-type": "special-election"})
    raw, _ = legislators.apply_term_end_overrides([original], [_override()])
    assert original["terms"][1]["end"] == "2027-01-03"
    assert original["terms"][1]["end-type"] == "special-election"
    assert raw[0]["terms"][1]["end"] == "2026-12-03"
    assert "end-type" not in raw[0]["terms"][1]
    (m,) = legislators.covered_members(raw, config.CONGRESSES, current_ids={"Z000585"})
    assert m.terms[-1].end_projected is False


@pytest.mark.parametrize("upstream_end", ["2026-12-03", "2026-12-02"])
def test_redundant_override_is_a_note_not_a_failure(upstream_end):
    # The day congress-legislators catches up, the nightly must stay green.
    entry = _rep(end=upstream_end)
    raw, notes = legislators.apply_term_end_overrides([entry], [_override()])
    assert raw[0] is entry  # untouched
    assert raw[0]["terms"][1]["end"] == upstream_end
    assert len(notes) == 1
    assert "redundant" in notes[0] and "remove it" in notes[0]


@pytest.mark.parametrize(
    "bad",
    [
        {"bioguide": "Z999999"},          # no such member
        {"term_start": "2025-01-04"},     # no such term
        {"chamber": "senate"},            # wrong chamber
    ],
)
def test_override_matching_no_upstream_term_fails_loudly(bad):
    with pytest.raises(ValueError, match="matches no upstream term"):
        legislators.apply_term_end_overrides([_rep()], [_override(**bad)])


def test_override_on_member_without_terms_fails_loudly():
    entry = {"id": {"bioguide": "Z000585"}, "name": {"first": "J", "last": "R"}}
    with pytest.raises(ValueError, match="matches no upstream term"):
        legislators.apply_term_end_overrides([entry], [_override()])


def _write(tmp_path, text: str):
    path = tmp_path / legislators.TERM_END_OVERRIDES
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def test_load_missing_or_empty_file_is_no_overrides(tmp_path):
    assert legislators.load_term_end_overrides(tmp_path) == []
    _write(tmp_path, "# header only\n")
    assert legislators.load_term_end_overrides(tmp_path) == []


@pytest.mark.parametrize(
    ("text", "match"),
    [
        ("- bioguide: X\n", "needs exactly"),
        ("- 3\n", "needs exactly"),
        ('- {bioguide: X, chamber: hous, term_start: "2025-01-03", end: "2026-12-03",'
         " source: s, fact: f}\n", "house|senate"),
        # Unquoted YAML dates load as datetime.date, not str: rejected.
        ("- {bioguide: X, chamber: house, term_start: 2025-01-03, end: \"2026-12-03\","
         " source: s, fact: f}\n", "term_start must be"),
        ('- {bioguide: X, chamber: house, term_start: "2025-01-03", end: "Dec 3",'
         " source: s, fact: f}\n", "end must be"),
    ],
)
def test_load_rejects_malformed_entries(tmp_path, text, match):
    _write(tmp_path, text)
    with pytest.raises(ValueError, match=match):
        legislators.load_term_end_overrides(tmp_path)


def test_committed_override_file_is_valid():
    # The real file loads, and every entry cites the official source and a fact.
    entries = legislators.load_term_end_overrides(repo_root())
    for e in entries:
        assert e["source"].startswith("https://")
        assert e["fact"].strip()
