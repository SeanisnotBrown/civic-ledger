"""INC-10 — member sponsored/cosponsored legislation (the metrics input).

Each covered member's sponsored + cosponsored bills over the covered Congresses
are fetched from the `/member/{id}/{sponsored,cosponsored}-legislation` endpoints
and written to data/legislation/{member}.json. The metrics layer reads ONLY this
committed artifact (never the live API), so a third party can recompute every
legislation metric from the public repo (the verify-recompute contract).

`parse_items` is pure (raw API items -> list[LegItem]); `run()` fetches and exports.
See `LegItem` for why no live latest-action field is stored (quiet-night diff-gate).

Nightly cost (D86): a full fetch is ~3,500 list pages at ~7 s each — 3.5 of the
nightly's 4 hours, and the whole reason the free GitHub Actions allowance ran out in
2026-09. `run()` therefore probes each member's LIFETIME counts with ONE `/member/{id}`
request and re-pages the lists only for members whose counts moved since the
committed record (`should_refetch`, pure). `--full` forces the old every-member
re-page; the workflow passes it once a week so the TWO things the probe cannot see are
never more than 7 days stale: (1) an already-listed bill's latest action moving to
"Became Public Law" with no new sponsorship by that member; (2) a member who gains one
cosponsorship and drops another between two nightlies, leaving the lifetime count
unchanged. Whether `cosponsoredLegislation.count` even moves on a withdrawal is NOT
confirmed live (header auth, no offline check) — if it does not, case (2) collapses
into the same 7-day bound.

Deadline (2026-12-16): `--deadline-epoch <unix seconds>` stops the member loop once
the clock passes it, keeps every not-yet-reached member's committed record, and
returns 0. Catch-up nightly 49663905723 (after the 12-04..12-14 outage) re-paged 344
of the first 499 members in 4.5 h and hit GitHub's 6 h job limit, so the whole night
published nothing. With the deadline the night publishes what it reached; members
run in sorted bioguide order, and the next night's count probe skips the ones already
refreshed, so the rest catch up on their own.
"""

from __future__ import annotations

import html
import time
from collections import Counter

from ingest.models import LegItem, MemberLegislation


def _now() -> float:
    """Wall clock for the `--deadline-epoch` check; a seam so tests can fake time."""
    return time.time()


def _deadline_from(argv: list[str]) -> float | None:
    """`--deadline-epoch N` -> N (unix seconds); absent -> None. Malformed -> ValueError."""
    if "--deadline-epoch" not in argv:
        return None
    i = argv.index("--deadline-epoch")
    try:
        return float(argv[i + 1])
    except (IndexError, ValueError) as exc:
        raise ValueError("--deadline-epoch needs a number of unix seconds") from exc


def _count_regressions(
    mid: str,
    prior_sponsored: Counter[int],
    prior_cosponsored: Counter[int],
    fresh_sponsored: Counter[int],
    fresh_cosponsored: Counter[int],
    congresses: list[int],
) -> list[str]:
    """Regression guard (value #1, D64): if the previously-committed record had >0
    items for a congress and the fresh parse now has 0, that is a truncated/corrupt
    refetch — bills do not un-sponsor. Fires ONLY on a real drop-to-zero, so it is
    quiet on the unattended nightly path (a genuine served-congress zero — a member
    who resigned days into the term, a late special-election seating, or a low-output
    former leader — was zero last run too and never trips it). This complements the
    fetch-level `TruncatedFetchError`, which catches an *empty* premature page; this
    catches a *non-empty-but-corrupt* page whose items parse to zero in-window. Pure,
    so it is unit-testable without the fetch/export path. On a first-ever ingest (no
    prior record) both prior counters are empty and nothing fires.

    (This replaces the pre-D64 `_sponsored_gaps` heuristic, which inferred "truncated
    fetch" from any served-congress zero and so false-failed on ten legitimate 2026
    cases — see D64 for the roster and the soundness argument.)"""
    out: list[str] = []
    for kind, prior, fresh in (
        ("sponsored", prior_sponsored, fresh_sponsored),
        ("cosponsored", prior_cosponsored, fresh_cosponsored),
    ):
        for c in congresses:
            if prior.get(c, 0) > 0 and fresh.get(c, 0) == 0:
                out.append(
                    f"{mid}: {kind} count in congress {c} regressed "
                    f"{prior[c]}→0 (truncated fetch?)"
                )
    return out


def _prior_counts(path) -> tuple[Counter[int], Counter[int]]:
    """(sponsored, cosponsored) per-congress counts from the previously-committed
    export at `path`, or empty counters if it does not exist yet (first ingest).
    The committed file is in export shape (LegItem dumps), so we count `congress`
    directly rather than re-parsing raw API items."""
    import json

    if not path.exists():
        return Counter(), Counter()
    rec = json.loads(path.read_text(encoding="utf-8"))
    return (
        Counter(it["congress"] for it in rec.get("sponsored", [])),
        Counter(it["congress"] for it in rec.get("cosponsored", [])),
    )

def should_refetch(prior_counts: dict[str, int] | None, live_counts: dict[str, int]) -> bool:
    """Pure (D86): re-page a member's lists unless the committed record carries
    lifetime counts AND they equal the live detail-endpoint pair. A pre-D86 record
    (None) or any difference — up OR down (a withdrawn cosponsorship lowers the
    count) — means re-fetch. Equality is exact on both kinds; a malformed live probe
    reads as 0 (see `congress_gov.member_lifetime_counts`), which cannot equal a real
    committed non-zero, so probe failure degrades to a full fetch, never to reuse."""
    if prior_counts is None:
        return True
    return (
        prior_counts.get("sponsored") != live_counts.get("sponsored")
        or prior_counts.get("cosponsored") != live_counts.get("cosponsored")
    )


def _prior_record(path) -> MemberLegislation | None:
    """The previously-committed export at `path` as a model, or None if absent."""
    import json

    if not path.exists():
        return None
    return MemberLegislation.model_validate(json.loads(path.read_text(encoding="utf-8")))


# Bill-type code -> congress.gov URL segment, for a human-checkable source_url.
_URL_TYPE: dict[str, str] = {
    "hr": "house-bill", "s": "senate-bill",
    "hres": "house-resolution", "sres": "senate-resolution",
    "hjres": "house-joint-resolution", "sjres": "senate-joint-resolution",
    "hconres": "house-concurrent-resolution", "sconres": "senate-concurrent-resolution",
}


def _bill_id(item: dict) -> str:
    return f"{item['type'].lower()}{item['number']}-{item['congress']}"


def _source_url(item: dict) -> str:
    btype = item["type"].lower()
    seg = _URL_TYPE.get(btype)
    if seg:
        return f"https://www.congress.gov/bill/{item['congress']}th-congress/{seg}/{item['number']}"
    # Unknown type: fall back to the API url the endpoint gave (always present).
    return item["url"].replace("?format=json", "")


def parse_items(raw: list[dict]) -> list[LegItem]:
    """Pure: raw sponsored/cosponsored items -> sorted list[LegItem]. `became_law`
    is a deterministic substring match on the official latest-action text; the
    frozen enacting text is kept only when enacted (see LegItem).

    Floor AMENDMENTS are excluded: the endpoints interleave sponsored/cosponsored
    amendments (`type: null`, an `amendmentNumber`, an `/amendment/` url) with
    bills, but an amendment is not a bill — it can't become law under its own
    number and lives in our vote record as an amendment-class roll, not the bill
    space. "Sponsored/cosponsored" here means bills and resolutions only (stated on
    the methodology page)."""
    out: list[LegItem] = []
    for it in raw:
        if not it.get("type") or not it.get("number"):
            continue  # amendment (or malformed) — not a bill; see docstring
        action = (it.get("latestAction") or {}).get("text") or ""
        became_law = "Became Public Law" in action
        out.append(
            LegItem(
                bill_id=_bill_id(it),
                congress=int(it["congress"]),
                title=html.unescape(it.get("title") or ""),
                introduced_date=it.get("introducedDate"),
                became_law=became_law,
                enacted_action=action if became_law else None,
                source_url=_source_url(it),
            )
        )
    out.sort(key=lambda x: x.bill_id)
    return out


def run(argv: list[str] | None = None) -> int:
    """Fetch + export data/legislation/{member}.json for every covered member.
    Idempotent (cached fetches). Two value-#1 truncation guards (D64): the fetch
    raises `TruncatedFetchError` on a premature-empty page, and `_count_regressions`
    fails the run if any congress that had records before now parses to zero (bills
    do not un-sponsor). A genuine served-congress zero — a member who served only
    days of a congress, or a low-output leader — is a true fact and does NOT fail.

    Transient per-member fetch failures are NOT regressions and do not fail the
    run while they stay at or under `config.LEGISLATION_FETCH_FAILURE_*`
    (max(2, 2% of the roster)): the member keeps its committed record and the next
    run retries it. A systemic failure — a dead key, a bad window — blows through
    the ceiling and still returns 1. A count regression returns 1 at any count.

    D86: without `--full`, each member costs ONE detail request; the lists are
    re-paged only when the lifetime counts moved (or the record predates D86). With
    `--full` every member is re-paged (the weekly refresh; also the recovery path)."""
    import httpx

    from ingest import config
    from ingest.cache import RetryableHTTPError, repo_root
    from ingest.export import export_member_legislation
    from ingest.sources import congress_gov
    from ingest.sources.congress_gov import TruncatedFetchError

    fetch_errors = (RetryableHTTPError, httpx.HTTPError, OSError, TruncatedFetchError)
    data_dir = repo_root() / "data"
    members_dir = data_dir / "members"
    leg_dir = data_dir / "legislation"
    import json

    members = {
        (m := json.loads(p.read_text(encoding="utf-8")))["id"]: m
        for p in members_dir.glob("*.json")
    }
    member_ids = sorted(members)
    full = "--full" in (argv or [])
    try:
        deadline = _deadline_from(argv or [])
    except ValueError as exc:
        print(f"FAIL: {exc}")
        return 2
    deferred: list[str] = []

    # Two lists, deliberately NOT one (2026-10-07, nightly 37652899299): a fetch
    # that timed out is transient and tolerated under a ceiling; a count regression
    # is a truncation signal and fails at any count. Merging them is what turned
    # three ReadTimeouts into a lost night.
    fetch_failures: list[str] = []
    regressions: list[str] = []
    exported = 0
    reused = 0
    for i, mid in enumerate(member_ids):
        if deadline is not None and _now() >= deadline:
            # Out of time: everyone not reached keeps the committed record (the same
            # thing a tolerated fetch failure does) and is picked up next night.
            deferred = member_ids[i:]
            break
        prior = _prior_record(leg_dir / f"{mid}.json")
        try:
            live_counts = congress_gov.member_lifetime_counts(mid)
            if (not full and prior is not None
                    and not should_refetch(prior.lifetime_counts, live_counts)):
                # Nothing sponsored/cosponsored since the committed record: keep it
                # byte-identical (quiet-night diff-gate, D33) and skip the list pages.
                reused += 1
                print(f"  {mid}: unchanged ({live_counts['sponsored']}/"
                      f"{live_counts['cosponsored']} lifetime) — committed record kept.")
                continue
            congs = config.CONGRESSES
            sponsored_raw = congress_gov.member_legislation(mid, "sponsored-legislation", congs)
            cosponsored_raw = congress_gov.member_legislation(mid, "cosponsored-legislation", congs)
        except fetch_errors as exc:
            fetch_failures.append(f"{mid}: {type(exc).__name__}")
            continue
        sponsored = parse_items(sponsored_raw)
        cosponsored = parse_items(cosponsored_raw)

        # Sanity (value #1): a previously-present congress must not drop to zero on a
        # refetch (truncation). Read the prior committed record BEFORE overwriting it.
        prior_sp, prior_co = _prior_counts(leg_dir / f"{mid}.json")
        regressions.extend(_count_regressions(
            mid, prior_sp, prior_co,
            Counter(li.congress for li in sponsored),
            Counter(li.congress for li in cosponsored),
            config.CONGRESSES,
        ))

        rec = MemberLegislation(
            member_id=mid,
            sponsored=sponsored,
            cosponsored=cosponsored,
            source_url=f"https://api.congress.gov/v3/member/{mid}/sponsored-legislation",
            lifetime_counts=live_counts,
        )
        export_member_legislation(rec)
        exported += 1
        print(f"  {mid}: {len(sponsored)} sponsored, {len(cosponsored)} cosponsored "
              f"(118–119); {sum(li.became_law for li in sponsored)} enacted.")

    mode = " [--full]" if full else ""
    print(f"civic-ledger legislation: {exported} re-fetched + {reused} unchanged (kept) "
          f"of {len(member_ids)} members -> data/legislation/{mode}.")
    if deferred:
        print(f"note: --deadline-epoch reached: {len(deferred)} member(s) deferred to the "
              f"next night, committed records kept, not a failure "
              f"({deferred[0]} .. {deferred[-1]}).")
    # A regression is never transient — bills do not un-sponsor — so it fails the
    # run whatever the count, and it is reported before the fetch failures so the
    # real signal is the first thing in the log.
    if regressions:
        print(f"FAIL: {len(regressions)} count regression(s): {regressions[:10]}")
        return 1
    if fetch_failures:
        total = len(member_ids)
        frac = len(fetch_failures) / total if total else 0.0
        tolerated = max(
            config.LEGISLATION_FETCH_FAILURE_MIN_TOLERATED,
            int(config.LEGISLATION_FETCH_FAILURE_MAX_FRACTION * total),
        )
        if len(fetch_failures) <= tolerated:
            print(f"  {len(fetch_failures)} transient fetch failure(s) ({frac:.2%}), "
                  f"at or under the ceiling of {tolerated}, not a failure "
                  f"(config.LEGISLATION_FETCH_FAILURE_*); each member keeps its "
                  f"committed record and is retried next run: {fetch_failures[:10]}")
            return 0
        print(f"FAIL: {len(fetch_failures)} member(s) failed to fetch "
              f"({frac:.2%}, over the ceiling of {tolerated}; re-run to retry): "
              f"{fetch_failures[:10]}")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(run())
