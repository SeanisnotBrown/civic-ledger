"""§5 Phase 3 task 4 — the prompt evaluation harness. No network, no credential, no spend:
the API is a fake completer, and the cache and audit log go to tmp_path."""

from __future__ import annotations

import csv
import json
from pathlib import Path

import pytest

from ingest import ai, prompt_eval
from ingest.prompt_eval import Label, Prediction, Row

COLUMNS = [
    "id", "member", "party", "chamber", "source", "date", "date_precision", "url", "text",
    "takes_policy_position", "topic", "stance", "proposition", "specificity",
    "priority_signal", "notes", "text_sha256", "topic_secondary",
]


def _csv(path: Path, rows: list[dict]) -> Path:
    # Written with a byte-order mark, the way Excel saves the owner's sheet.
    with path.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=COLUMNS)
        writer.writeheader()
        for row in rows:
            writer.writerow({c: row.get(c, "") for c in COLUMNS})
    return path


def _yes(i: int, party: str = "D", **over) -> dict:
    row = {"id": f"EV{i:02d}", "party": party, "text": f"policy text {i}",
           "takes_policy_position": "yes", "topic": "Health", "stance": "for",
           "proposition": "capping insulin", "specificity": "1", "priority_signal": "no"}
    row.update(over)
    return row


def _no(i: int, party: str = "R") -> dict:
    return {"id": f"EV{i:02d}", "party": party, "text": f"ceremony text {i}",
            "takes_policy_position": "no"}


# --- the bar ---------------------------------------------------------------------------


def test_the_shipped_bar_is_q_k_as_the_owner_ratified_it() -> None:
    bar = prompt_eval.load_bar()
    assert bar.ratified is True and bar.ratified_on == "2026-10-23"
    assert bar.proposed_by == "copilot for owner 2026-10-22"
    assert bar.fields == {"stance": 0.90, "topic": 0.90, "priority_signal": 0.90,
                          "specificity": 0.80}
    assert "proposition" not in bar.fields
    assert bar.min_labeled_rows == 50
    assert bar.party_gap_max_points == 10
    assert bar.rolling_blind_window == 50


def _thresholds(tmp_path: Path, ratified) -> Path:
    import yaml

    body = {"categorizer_precision": {
        "ratified": ratified, "min_labeled_rows": 50,
        "fields": {"stance": 0.9}, "party_gap_max_points": 10, "rolling_blind_window": 50,
    }}
    path = tmp_path / "config" / "thresholds.yaml"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(yaml.safe_dump(body), encoding="utf-8")
    return tmp_path


@pytest.mark.parametrize("mark", [False, None, "", True])
def test_only_a_date_ratifies_the_bar(tmp_path: Path, mark) -> None:
    assert prompt_eval.load_bar(_thresholds(tmp_path, mark)).ratified is False


def test_a_quoted_or_unquoted_date_ratifies_the_bar(tmp_path: Path) -> None:
    assert prompt_eval.load_bar(_thresholds(tmp_path, "2026-10-23")).ratified_on == "2026-10-23"
    path = tmp_path / "config" / "thresholds.yaml"
    path.write_text(path.read_text().replace("'2026-10-23'", "2026-10-23"), encoding="utf-8")
    assert prompt_eval.load_bar(tmp_path).ratified_on == "2026-10-23"


def test_a_missing_or_incomplete_bar_is_an_error(tmp_path: Path) -> None:
    path = tmp_path / "config" / "thresholds.yaml"
    path.parent.mkdir(parents=True)
    path.write_text("grades: {}\n", encoding="utf-8")
    with pytest.raises(prompt_eval.EvalError, match="no `categorizer_precision`"):
        prompt_eval.load_bar(tmp_path)
    path.write_text("categorizer_precision: {ratified: false}\n", encoding="utf-8")
    with pytest.raises(prompt_eval.EvalError, match="incomplete"):
        prompt_eval.load_bar(tmp_path)


# --- the labels ------------------------------------------------------------------------


def test_parse_ids_expands_ranges_and_keeps_singles() -> None:
    assert prompt_eval.parse_ids("EV01-EV03,EV10") == {"EV01", "EV02", "EV03", "EV10"}
    assert prompt_eval.parse_ids("EV08-10") == {"EV08", "EV09", "EV10"}
    assert prompt_eval.parse_ids(None) is None


def test_unlabeled_rows_are_skipped_not_scored_as_wrong(tmp_path: Path) -> None:
    path = _csv(tmp_path / "l.csv", [_yes(1), _no(2), {"id": "EV03", "party": "D",
                                                        "text": "x"}])
    rows, unlabeled = prompt_eval.read_labels(path)
    assert [r.id for r in rows] == ["EV01", "EV02"]
    assert unlabeled == ["EV03"]
    assert rows[0].label == Label(True, "Health", "for", 1, False)
    assert rows[1].label == Label(False)


def test_id_filter_and_normalization(tmp_path: Path) -> None:
    path = _csv(tmp_path / "l.csv", [_yes(1, stance="Against", takes_policy_position="Yes"),
                                     _yes(2)])
    rows, _ = prompt_eval.read_labels(path, {"EV01"})
    assert [r.id for r in rows] == ["EV01"]
    assert rows[0].label.stance == "against"


@pytest.mark.parametrize("over, match", [
    ({"takes_policy_position": "maybe"}, "yes or no"),
    ({"stance": "unclear"}, "stance must be"),
    ({"specificity": "high"}, "specificity must be"),
])
def test_a_malformed_label_is_named(tmp_path: Path, over, match) -> None:
    with pytest.raises(prompt_eval.EvalError, match=match):
        prompt_eval.read_labels(_csv(tmp_path / "l.csv", [_yes(1, **over)]))


# --- scoring ---------------------------------------------------------------------------


def _row(i: int, party: str, label: Label) -> Row:
    return Row(id=f"EV{i:02d}", party=party, text="t", label=label)


YES = Label(True, "Health", "for", 1, True)
CAT = {"topic": "Health", "stance": "for", "proposition": "p", "specificity": 1,
       "priority_signal": True, "confidence": "high"}


def test_each_field_is_precision_over_the_ais_calls() -> None:
    rows = [_row(1, "D", YES), _row(2, "D", Label(False)), _row(3, "R", YES)]
    preds = {
        "EV01": Prediction(True, dict(CAT)),
        # Triage passed a statement the owner said takes no position: every call the
        # categorizer makes on it is a false positive.
        "EV02": Prediction(True, dict(CAT)),
        # Wrong topic and stance; no priority call; mixed is outside the stance bar.
        "EV03": Prediction(True, dict(CAT, topic="Taxation", stance="mixed",
                                      priority_signal=False, specificity=2)),
    }
    result = prompt_eval.score(rows, preds, [])
    f = result.by_field
    assert (f["takes_policy_position"]["all"].correct, f["takes_policy_position"]["all"].called) \
        == (2, 3)
    assert (f["stance"]["all"].correct, f["stance"]["all"].called) == (1, 2)
    assert (f["topic"]["all"].correct, f["topic"]["all"].called) == (1, 3)
    assert (f["priority_signal"]["all"].correct, f["priority_signal"]["all"].called) == (1, 2)
    assert (f["specificity"]["all"].correct, f["specificity"]["all"].called) == (1, 3)
    assert result.mixed_calls == 1
    assert result.per_row["EV02"]["stance"] is False


def test_a_topic_match_ignores_case_and_spacing_only() -> None:
    rows = [_row(1, "D", Label(True, "Arts, Culture, Religion", "for", 2, False))]
    ok = prompt_eval.score(rows, {"EV01": Prediction(True, dict(
        CAT, topic="arts,  culture, religion"))}, [])
    assert ok.by_field["topic"]["all"].correct == 1
    bad = prompt_eval.score(rows, {"EV01": Prediction(True, dict(CAT, topic="Arts"))}, [])
    assert bad.by_field["topic"]["all"].correct == 0


def test_a_secondary_topic_reads_from_the_sheet_and_a_sheet_without_it_still_scores(
    tmp_path: Path,
) -> None:
    """Owner ruling R1, 2026-10-23: an optional `topic_secondary` column. The original 60's
    sheet has no such column and must read exactly as before."""
    path = _csv(tmp_path / "l.csv", [_yes(1, topic_secondary=" Taxation "), _yes(2)])
    rows, _ = prompt_eval.read_labels(path)
    assert rows[0].label.topic_secondary == "Taxation"
    assert rows[1].label.topic_secondary is None
    old = tmp_path / "old.csv"
    with old.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=COLUMNS[:-1])
        writer.writeheader()
        writer.writerow({c: v for c, v in _yes(1).items() if c in COLUMNS})
    (row,), _ = prompt_eval.read_labels(old)
    assert row.label == Label(True, "Health", "for", 1, False)


def test_topic_counts_the_primary_or_the_secondary_and_primary_only_is_kept_apart() -> None:
    """R1: the AI's one topic is correct when it is the label's primary OR secondary topic.
    `topic_primary_only` keeps the old scoring visible beside it."""
    two = Label(True, "Health", "for", 1, False, topic_secondary="Taxation")
    rows = [_row(1, "D", two), _row(2, "D", two), _row(3, "R", two),
            _row(4, "R", Label(False))]
    preds = {
        "EV01": Prediction(True, dict(CAT, topic="Health")),      # primary
        "EV02": Prediction(True, dict(CAT, topic="taxation")),    # secondary
        "EV03": Prediction(True, dict(CAT, topic="Education")),   # neither
        "EV04": Prediction(True, dict(CAT, topic="Health")),      # owner said no
    }
    result = prompt_eval.score(rows, preds, [])
    topic = result.by_field["topic"]["all"]
    primary = result.by_field["topic_primary_only"]["all"]
    assert (topic.correct, topic.called) == (2, 4)
    assert (primary.correct, primary.called) == (1, 4)
    assert result.per_row["EV02"]["topic"] is True
    assert result.per_row["EV02"]["topic_primary_only"] is False


def test_primary_only_is_never_a_gap_flag_and_has_no_bar(tmp_path: Path) -> None:
    """Information only: a wide D/R gap on `topic_primary_only` must not stop the run or
    close the publish gate."""
    two = Label(True, "Health", "for", 1, False, topic_secondary="Taxation")
    rows = [_row(i, "D", two) for i in range(25)] + [_row(100 + i, "R", two)
                                                      for i in range(25)]
    preds = {r.id: Prediction(True, dict(CAT, topic="Taxation" if r.party == "D" else "Health"))
             for r in rows}
    result = prompt_eval.score(rows, preds, [])
    assert prompt_eval.party_gap_points(result.by_field["topic_primary_only"]) == 100
    bar = prompt_eval.load_bar()
    assert prompt_eval.gap_flags(result, bar) == []
    report = _render(result, tmp_path)
    assert "STOP" not in report
    assert ("| `topic_primary_only` | none | 50% (25/50) | 0% (0/25) | 100% (25/25) | "
            "100 pts | no bar |") in report
    assert "| `topic` | 90% | 100% (50/50) |" in report
    recorded = prompt_eval.measurement(result, bar, ai.load_config(), generated="now")
    assert recorded["fields"]["topic_primary_only"]["status"] == "no bar"
    assert recorded["party_gap_flags"] == []


def test_a_triage_miss_is_counted_but_is_not_a_precision_error() -> None:
    result = prompt_eval.score([_row(1, "D", YES)], {"EV01": Prediction(False)}, [])
    assert result.triage_rejected_owner_yes == 1
    assert result.by_field["takes_policy_position"]["all"].called == 0


def test_precision_is_split_by_party_and_a_wide_gap_is_flagged() -> None:
    rows = [_row(i, "D", YES) for i in range(1, 6)] + [_row(i, "R", YES) for i in range(6, 11)]
    preds = {r.id: Prediction(True, dict(CAT)) for r in rows}
    preds["EV06"] = Prediction(True, dict(CAT, stance="against"))  # R: 4/5 on stance
    result = prompt_eval.score(rows, preds, [])
    stance = result.by_field["stance"]
    assert stance["D"].precision == 1.0
    assert stance["R"].precision == pytest.approx(0.8)
    assert prompt_eval.party_gap_points(stance) == pytest.approx(20)
    bar = prompt_eval.load_bar()
    assert prompt_eval.gap_flags(result, bar) == ["stance"]


def test_no_gap_without_calls_on_both_sides() -> None:
    tallies = {"D": prompt_eval.Tally(2, 2), "R": prompt_eval.Tally()}
    assert prompt_eval.party_gap_points(tallies) is None


def test_bars_are_not_assessed_below_the_minimum_set_size() -> None:
    bar = prompt_eval.load_bar()
    tally = prompt_eval.Tally(10, 10)
    assert bar_text(bar, tally, 10).startswith("not assessed (n=10")
    assert bar_text(bar, tally, 60) == "meets"
    assert bar_text(bar, prompt_eval.Tally(10, 8), 60) == "BELOW"
    assert bar_text(bar, prompt_eval.Tally(), 60) == "not assessed (no calls)"
    assert prompt_eval.bar_status("takes_policy_position", tally, bar, 60) == "no bar"
    assert prompt_eval.title(10, bar) == "10-row smoke test, not a precision measurement"
    assert prompt_eval.title(60, bar) == "Precision on 60 hand-labeled statements"


def bar_text(bar, tally, rows) -> str:
    return prompt_eval.bar_status("stance", tally, bar, rows)


# --- the command, end to end with a fake API -------------------------------------------


def _answer(data: dict, stop: str = "end_turn") -> dict:
    return {"content": [{"type": "text", "text": json.dumps(data)}], "stop_reason": stop,
            "usage": {"input_tokens": 1000, "output_tokens": 200}, "request_id": "req"}


class FakeApi:
    """Haiku answers the triage question from the text; Opus returns CAT."""

    def __init__(self, refuse: str | None = None, explode: bool = False) -> None:
        self.models: list[str] = []
        self.refuse = refuse
        self.explode = explode

    def __call__(self, request: dict) -> dict:
        self.models.append(request["model"])
        text = request["messages"][0]["content"]
        if self.explode:
            raise RuntimeError("400 bad schema")
        if self.refuse and self.refuse in text:
            return _answer({}, stop="refusal")
        if request["model"] == "claude-haiku-5-5":
            return _answer({"takes_policy_position": text.startswith("policy")})
        return _answer(CAT)


# The owner's explicit mark on a label he reviewed (owner ruling 2026-11-04). The `_yes` /
# `_no` rows carry no mark, so they are unreviewed unless a test adds it.
MARK = "OWNER-REVIEWED"


def _marked(row: dict) -> dict:
    return {**row, "notes": MARK}


def _ten(tmp_path: Path) -> Path:
    rows = [_marked(_yes(i, "D" if i <= 5 else "R")) for i in range(1, 9)]
    rows += [_marked(_no(9)), _marked(_no(10))]
    rows.append({"id": "EV11", "party": "D", "text": "policy unlabeled"})
    return _csv(tmp_path / "labels.csv", rows)


def test_a_ten_row_run_is_titled_a_smoke_test_and_categorizes_only_what_triage_passed(
    tmp_path: Path,
) -> None:
    api = FakeApi()
    out = tmp_path / "report.md"
    code = prompt_eval.run(["--labels", str(_ten(tmp_path)), "--ids", "EV01-EV11",
                            "--out", str(out)], completer=api, data_dir=tmp_path)
    assert code == prompt_eval.EXIT_OK
    assert api.models.count("claude-haiku-5-5") == 10
    assert api.models.count("claude-opus-5-5") == 8  # the two ceremony rows never reach it
    report = out.read_text(encoding="utf-8")
    assert report.startswith(
        "# Prompt evaluation — 10-row smoke test, not a precision measurement")
    assert "Q-K bar: RATIFIED 2026-10-23" in report
    # A smoke test records no measurement for the publish gate.
    assert not prompt_eval.measurement_path(tmp_path).exists()
    assert "not assessed (n=10 < 50)" in report
    assert "| Rows skipped as not yet labeled | 1 |" in report
    # Counts, never answers: no model label and no per-row mark in the committed report;
    # the marks go to the gitignored side file.
    assert "capping insulin" not in report and '"stance"' not in report
    assert "| EV01 |" not in report
    assert "`data/raw/labeling/report-rows.md`" in report
    rows = (tmp_path / "raw" / "labeling" / "report-rows.md").read_text(encoding="utf-8")
    assert "| EV01 | yes | yes | yes | no | yes | yes |" in rows
    # Every call was logged by ai.py into the tmp audit log, not the repository's.
    log = list((tmp_path / "quality" / "ai-calls").glob("*.jsonl"))
    assert len(log) == 1 and len(log[0].read_text().splitlines()) == 18


def test_a_refusal_is_no_answer_for_that_row_and_the_run_goes_on(tmp_path: Path) -> None:
    out = tmp_path / "report.md"
    code = prompt_eval.run(["--labels", str(_ten(tmp_path)), "--out", str(out)],
                           completer=FakeApi(refuse="policy text 3"), data_dir=tmp_path)
    assert code == prompt_eval.EXIT_OK
    assert "| Rows with no answer (refusal or malformed) | 1: EV03 |" in out.read_text(
        encoding="utf-8")


def test_an_api_error_stops_the_run_and_the_report_says_so(tmp_path: Path) -> None:
    out = tmp_path / "report.md"
    code = prompt_eval.run(["--labels", str(_ten(tmp_path)), "--out", str(out)],
                           completer=FakeApi(explode=True), data_dir=tmp_path)
    assert code == prompt_eval.EXIT_STOPPED
    assert "`api-error`: RuntimeError: 400 bad schema" in out.read_text(encoding="utf-8")


def test_the_run_cap_stops_the_run_exactly(tmp_path: Path) -> None:
    out = tmp_path / "report.md"
    # A cap below one Opus reservation: triage runs, the first categorizer call is refused.
    code = prompt_eval.run(["--labels", str(_ten(tmp_path)), "--out", str(out),
                            "--cap", "0.01"], completer=FakeApi(), data_dir=tmp_path)
    assert code == prompt_eval.EXIT_STOPPED
    assert "`cap`" in out.read_text(encoding="utf-8")


@pytest.mark.parametrize("cap", ["0", "-1", "5.01"])
def test_the_cap_can_only_lower_the_ai_yaml_cap(tmp_path: Path, cap: str) -> None:
    api = FakeApi()
    code = prompt_eval.run(["--labels", str(_ten(tmp_path)), "--cap", cap,
                            "--out", str(tmp_path / "r.md")], completer=api, data_dir=tmp_path)
    assert code == prompt_eval.EXIT_STOPPED
    assert api.models == []
    assert ai.load_config().per_run_cost_cap_usd == 5.00


def test_parse_ids_ignores_empty_parts() -> None:
    assert prompt_eval.parse_ids("EV01,,EV02, ") == {"EV01", "EV02"}


def test_an_abstaining_categorizer_makes_no_calls() -> None:
    abstain = {"topic": None, "stance": "none", "proposition": None, "specificity": None,
               "priority_signal": False, "confidence": "low"}
    result = prompt_eval.score([_row(1, "D", YES)], {"EV01": Prediction(True, abstain)}, [])
    assert result.per_row["EV01"] == {"takes_policy_position": True}


def test_a_categorizer_refusal_is_no_answer(tmp_path: Path) -> None:
    class RefuseOpus(FakeApi):
        def __call__(self, request: dict) -> dict:
            if request["model"] == "claude-opus-5-5":
                self.models.append(request["model"])
                return _answer({}, stop="refusal")
            return super().__call__(request)

    out = tmp_path / "r.md"
    prompt_eval.run(["--labels", str(_ten(tmp_path)), "--ids", "EV01", "--out", str(out)],
                    completer=RefuseOpus(), data_dir=tmp_path)
    assert "| Rows with no answer (refusal or malformed) | 1: EV01 |" in out.read_text(
        encoding="utf-8")


def _gap_result(n_each: int) -> prompt_eval.Score:
    rows = [_row(i, "D", YES) for i in range(n_each)]
    rows += [_row(100 + i, "R", YES) for i in range(n_each)]
    preds = {r.id: Prediction(True, dict(CAT)) for r in rows}
    preds["EV100"] = Prediction(True, dict(CAT, stance="against"))
    preds["EV101"] = Prediction(True, dict(CAT, stance="against"))
    preds["EV102"] = Prediction(True, dict(CAT, stance="against"))
    return prompt_eval.score(rows, preds, [])


def _render(result: prompt_eval.Score, tmp_path: Path) -> str:
    run = ai.Run(config=ai.load_config(), completer=FakeApi(), data_dir=tmp_path)
    return prompt_eval.render(result=result, bar=prompt_eval.load_bar(),
                              outcome=prompt_eval.Outcome(), run=run, labels_path="l.csv",
                              ids=None, generated="now", rows_path="r.md")


def test_a_wide_party_gap_on_a_full_set_stops_for_owner_review(tmp_path: Path) -> None:
    report = _render(_gap_result(25), tmp_path)
    assert report.startswith("# Prompt evaluation — Precision on 50 hand-labeled statements")
    assert "**STOP for owner review:** the D/R gap passes 10 points on `stance`." in report
    assert "smoke test" not in report


def test_a_wide_gap_on_a_smoke_test_is_reported_as_noise(tmp_path: Path) -> None:
    report = _render(_gap_result(5), tmp_path)
    assert "STOP" not in report
    assert "on a smoke test this is noise and does not stop anything" in report


def test_without_a_test_seam_the_run_uses_the_live_api_and_the_repo_data(
    tmp_path: Path, monkeypatch
) -> None:
    built: list[dict] = []
    real_run = ai.Run

    def fake_run(**kwargs):
        built.append(dict(kwargs))
        kwargs.update(completer=FakeApi(), data_dir=tmp_path)
        return real_run(**kwargs)

    monkeypatch.setattr(prompt_eval.ai, "Run", fake_run)
    prompt_eval.run(["--labels", str(_ten(tmp_path)), "--ids", "EV09",
                     "--out", str(tmp_path / "r.md")])
    assert "completer" not in built[0] and built[0]["data_dir"] is None


def test_a_full_set_records_a_counts_only_measurement_for_the_gate(tmp_path: Path) -> None:
    rows = [_yes(i, "D" if i % 2 else "R", notes=MARK) for i in range(1, 51)]
    labels = _csv(tmp_path / "labels.csv", rows)
    code = prompt_eval.run(["--labels", str(labels), "--out", str(tmp_path / "r.md"),
                            "--cap", "5.00"], completer=FakeApi(), data_dir=tmp_path)
    assert code == prompt_eval.EXIT_OK
    recorded = json.loads(prompt_eval.measurement_path(tmp_path).read_text(encoding="utf-8"))
    task = ai.load_config().task("categorize_statement")
    assert recorded["labeled_rows"] == 50
    assert recorded["tasks"]["categorize_statement"] == {
        "prompt_version": task.prompt_version, "prompt_sha256": task.prompt_sha256,
        "model": task.model}
    assert recorded["fields"]["stance"]["status"] == "meets"
    assert recorded["fields"]["priority_signal"]["status"] == "BELOW"  # fake says yes, owner no
    assert recorded["fields"]["stance"]["called"] == {"D": 25, "R": 25, "all": 50}
    assert recorded["party_gap_flags"] == []
    assert recorded["unreviewed_labels"] == 0
    text = prompt_eval.measurement_path(tmp_path).read_text(encoding="utf-8")
    assert "capping insulin" not in text and "EV01" not in text  # counts, never answers


FLAG = "COPILOT-LABELED 2026-10-23, owner-unreviewed"


def test_copilot_labels_are_flagged_scored_apart_and_never_a_q_k_measurement(
    tmp_path: Path,
) -> None:
    from curation import review

    rows = [_yes(i, "D" if i % 2 else "R", notes=MARK) for i in range(1, 11)]
    rows += [_yes(i, "D" if i % 2 else "R", notes=FLAG) for i in range(11, 61)]
    labels = _csv(tmp_path / "labels.csv", rows)
    parsed, _ = prompt_eval.read_labels(labels)
    assert [r.unreviewed for r in parsed].count(True) == 50
    out = tmp_path / "r.md"
    code = prompt_eval.run(["--labels", str(labels), "--out", str(out), "--cap", "5.00"],
                           completer=FakeApi(), data_dir=tmp_path)
    assert code == prompt_eval.EXIT_OK
    report = out.read_text(encoding="utf-8")
    assert ("**50 of 60 labels are not owner-reviewed (no `OWNER-REVIEWED` mark in `notes`, "
            "or flagged copilot-labeled / owner-unreviewed). This is agreement with unreviewed "
            "labels, NOT a valid Q-K measurement. The publish gate stays closed until the "
            "owner reviews them and marks each one.**") in report
    assert "not a Q-K measurement" in report.splitlines()[0]
    assert "### Owner-reviewed rows (10 rows)" in report
    assert "### Rows not owner-reviewed (50 rows)" in report
    assert "not assessed (50 labels not owner-reviewed)" in report
    assert "| Rows whose label is not owner-reviewed | 50 |" in report
    recorded = json.loads(prompt_eval.measurement_path(tmp_path).read_text(encoding="utf-8"))
    assert recorded["unreviewed_labels"] == 50
    assert recorded["fields"]["stance"]["status"] == "not assessed (50 labels not owner-reviewed)"
    gate = review.publish_gate(tmp_path)
    assert gate.open is False
    assert any("rests on 50 labels the owner has not reviewed" in r for r in gate.reasons)


def test_a_wide_gap_measured_against_unreviewed_labels_is_a_lead_not_a_stop(
    tmp_path: Path,
) -> None:
    result = _gap_result(25)
    result.unreviewed = ["EV100"]
    report = _render(result, tmp_path)
    assert "STOP" not in report
    assert "measured partly against labels not owner-reviewed" in report


# --- the owner-reviewed mark (owner ruling 2026-11-04: fail closed) ----------------------


@pytest.mark.parametrize(("notes", "unreviewed"), [
    ("", True),                                        # no mark: unreviewed
    ("labeler note, R2a re-checked", True),
    ("OWNER-REVIEWED", False),                         # the mark: reviewed
    ("owner-reviewed 2026-11-04", False),              # case-insensitive
    ("BORDERLINE; Owner-Reviewed", False),
    (f"{MARK}, owner-unreviewed", True),               # a flag beats the mark
    (f"COPILOT-LABELED 2026-10-23; {MARK}", True),
    ("not-owner-reviewed", True),                      # a whole token only
    ("OWNER-REVIEWED-pending", True),
])
def test_a_label_is_owner_reviewed_only_with_the_explicit_mark(
    tmp_path: Path, notes: str, unreviewed: bool,
) -> None:
    (row,), _ = prompt_eval.read_labels(_csv(tmp_path / "l.csv", [_yes(1, notes=notes)]))
    assert row.unreviewed is unreviewed


def test_a_sheet_with_no_marked_row_never_yields_a_bar_verdict_or_opens_the_gate(
    tmp_path: Path,
) -> None:
    from curation import review

    # The set-2 hazard: 60 labeled rows, no flag and no mark in `notes`.
    rows = [_yes(i, "D" if i % 2 else "R", notes="BORDERLINE" if i % 3 else "")
            for i in range(1, 61)]
    labels = _csv(tmp_path / "labels.csv", rows)
    out = tmp_path / "r.md"
    code = prompt_eval.run(["--labels", str(labels), "--out", str(out), "--cap", "5.00"],
                           completer=FakeApi(), data_dir=tmp_path)
    assert code == prompt_eval.EXIT_OK
    report = out.read_text(encoding="utf-8")
    assert "not a Q-K measurement" in report.splitlines()[0]
    assert "| meets |" not in report and "| BELOW |" not in report
    assert "STOP for owner review" not in report
    recorded = json.loads(prompt_eval.measurement_path(tmp_path).read_text(encoding="utf-8"))
    assert recorded["unreviewed_labels"] == 60
    statuses = {f["status"] for f in recorded["fields"].values()}
    assert statuses <= {"no bar", "not assessed (60 labels not owner-reviewed)"}
    gate = review.publish_gate(tmp_path)
    assert gate.open is False
    assert any("rests on 60 labels the owner has not reviewed" in r for r in gate.reasons)


# --- the copilot's mark (2026-12-16): distinct from OWNER-REVIEWED, never opens the gate ---


COPILOT = "COPILOT-REVIEWED"


@pytest.mark.parametrize(("notes", "review"), [
    ("", None),
    (COPILOT, "copilot"),
    ("copilot-reviewed 2026-12-16; blind: yes/for", "copilot"),   # case-insensitive
    (f"{MARK}; {COPILOT}", "owner"),                               # the owner's mark wins
    (f"COPILOT-LABELED 2026-10-29; {COPILOT}", None),              # a flag beats the mark
    (f"owner-unreviewed (copilot-labeled); {COPILOT}", None),
    ("not-copilot-reviewed", None),                                # a whole token only
    ("COPILOT-REVIEWED-pending", None),
    # A mark written in the negative is never the mark (found 2026-12-16: "not
    # owner-reviewed" with a space used to count as the owner's review).
    ("copilot call, not owner-reviewed", None),
    ("NOT  OWNER-REVIEWED yet", None),
    ("not copilot-reviewed", None),
    (f"{COPILOT}; not owner-reviewed", "copilot"),
    (f"not owner-reviewed before 12-16; {MARK} 12-17", "owner"),
])
def test_copilot_reviewed_is_its_own_mark_and_never_owner_reviewed(
    tmp_path: Path, notes: str, review: str | None,
) -> None:
    assert prompt_eval.review_of(notes) == review
    (row,), _ = prompt_eval.read_labels(_csv(tmp_path / "l.csv", [_yes(1, notes=notes)]))
    assert row.copilot_reviewed is (review == "copilot")
    assert row.unreviewed is (review != "owner")  # the gate's sense is unchanged


def test_a_copilot_reviewed_run_is_assessed_says_so_in_its_header_and_keeps_the_gate_shut(
    tmp_path: Path,
) -> None:
    from curation import review

    rows = [_yes(i, "D" if i % 2 else "R", notes=f"{COPILOT}; blind agrees")
            for i in range(1, 61)]
    labels = _csv(tmp_path / "labels.csv", rows)
    out = tmp_path / "r.md"
    code = prompt_eval.run(["--labels", str(labels), "--out", str(out), "--cap", "5.00"],
                           completer=FakeApi(), data_dir=tmp_path)
    assert code == prompt_eval.EXIT_OK
    report = out.read_text(encoding="utf-8")
    first = report.splitlines()[0]
    assert "copilot-reviewed labels, not owner-reviewed" in first
    assert "- Review mark: **copilot** (0 `OWNER-REVIEWED`, 60 `COPILOT-REVIEWED`, 0 neither)" \
        in report
    assert "**Copilot-reviewed labels, not owner-reviewed.** 60 of 60 labels" in report
    assert "| meets (copilot-reviewed labels) |" in report
    assert "| BELOW (copilot-reviewed labels) |" in report  # fake says priority yes, label no
    assert "| meets |" not in report and "| BELOW |" not in report
    assert "| ... of which copilot-reviewed (`COPILOT-REVIEWED`) | 60 |" in report
    assert "###" not in report  # one kind of label: no split tables
    recorded = json.loads(prompt_eval.measurement_path(tmp_path).read_text(encoding="utf-8"))
    assert recorded["review_mark"] == "copilot"
    assert recorded["header"] == "copilot-reviewed labels, not owner-reviewed"
    assert recorded["unreviewed_labels"] == 60
    assert recorded["copilot_reviewed_labels"] == 60
    assert recorded["fields"]["stance"]["status"] == "meets (copilot-reviewed labels)"
    gate = review.publish_gate(tmp_path)
    assert gate.open is False
    assert any("rests on 60 labels the owner has not reviewed" in r for r in gate.reasons)


def test_a_run_mixing_marks_and_unmarked_rows_assesses_nothing_and_splits_three_ways(
    tmp_path: Path,
) -> None:
    rows = [_yes(i, "D" if i % 2 else "R", notes=MARK) for i in range(1, 11)]
    rows += [_yes(i, "D" if i % 2 else "R", notes=COPILOT) for i in range(11, 51)]
    rows += [_yes(i, "D" if i % 2 else "R") for i in range(51, 61)]
    labels = _csv(tmp_path / "labels.csv", rows)
    out = tmp_path / "r.md"
    prompt_eval.run(["--labels", str(labels), "--out", str(out), "--cap", "5.00"],
                    completer=FakeApi(), data_dir=tmp_path)
    report = out.read_text(encoding="utf-8")
    assert "not a Q-K measurement" in report.splitlines()[0]
    assert "- Review mark: **none** (10 `OWNER-REVIEWED`, 40 `COPILOT-REVIEWED`, 10 neither)" \
        in report
    assert "not assessed (50 labels not owner-reviewed)" in report
    for heading in ("### Owner-reviewed rows (10 rows)", "### Copilot-reviewed rows (40 rows)",
                    "### Rows with neither mark (10 rows)"):
        assert heading in report
    recorded = json.loads(prompt_eval.measurement_path(tmp_path).read_text(encoding="utf-8"))
    assert recorded["review_mark"] == "none" and "header" not in recorded
    assert recorded["copilot_reviewed_labels"] == 40


def test_owner_and_copilot_marks_together_are_a_copilot_run(tmp_path: Path) -> None:
    rows = [_yes(i, "D" if i % 2 else "R", notes=MARK) for i in range(1, 11)]
    rows += [_yes(i, "D" if i % 2 else "R", notes=COPILOT) for i in range(11, 61)]
    labels = _csv(tmp_path / "labels.csv", rows)
    out = tmp_path / "r.md"
    prompt_eval.run(["--labels", str(labels), "--out", str(out), "--cap", "5.00"],
                    completer=FakeApi(), data_dir=tmp_path)
    report = out.read_text(encoding="utf-8")
    assert "copilot-reviewed labels, not owner-reviewed" in report.splitlines()[0]
    assert "### Owner-reviewed rows (10 rows)" in report
    assert "### Copilot-reviewed rows (50 rows)" in report
    assert "Rows with neither mark" not in report
    recorded = json.loads(prompt_eval.measurement_path(tmp_path).read_text(encoding="utf-8"))
    assert recorded["review_mark"] == "copilot" and recorded["unreviewed_labels"] == 50


def test_an_owner_reviewed_run_carries_no_copilot_header(tmp_path: Path) -> None:
    result = prompt_eval.score([_row(i, "D", YES) for i in range(60)], {}, [])
    assert result.review_mark == "owner"
    recorded = prompt_eval.measurement(result, prompt_eval.load_bar(), ai.load_config(),
                                       generated="now")
    assert recorded["review_mark"] == "owner" and "header" not in recorded
    assert recorded["copilot_reviewed_labels"] == 0


def test_a_wide_gap_on_copilot_labels_is_flagged_for_the_owner_never_accepted(
    tmp_path: Path,
) -> None:
    result = _gap_result(25)
    result.unreviewed = [*result.per_row]
    result.copilot_reviewed = [*result.per_row]
    report = _render(result, tmp_path)
    assert "STOP for owner review" not in report
    assert "**D/R gap flag (copilot-reviewed labels, not owner-reviewed):**" in report
    assert "the copilot never accepts one on his behalf" in report
