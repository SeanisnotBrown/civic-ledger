"""`ingest` console entrypoint.

Subcommands land per increment. INC-1 adds `spike` (source feasibility); INC-2
adds `members` (congress-legislators → canonical `Member` records → deterministic
data/members/*.json). The canonical votes pipeline (INC-3+) attaches here as it
comes online.
"""

from __future__ import annotations

import sys


def _members() -> int:
    """Fetch congress-legislators (current + historical, merged so a member who
    left office between the 118th and 119th is still covered — D60), filter to
    the covered voting-state delegation of both chambers, export."""
    import yaml

    from ingest import config
    from ingest.export import export_members
    from ingest.sources import legislators

    current_raw = yaml.safe_load(legislators.current().text)
    historical_raw = yaml.safe_load(legislators.historical().text)
    raw = legislators.merge_raw(current_raw, historical_raw)
    # Official departure dates upstream has not recorded yet (Clerk-sourced, committed).
    raw, notes = legislators.apply_term_end_overrides(
        raw, legislators.load_term_end_overrides()
    )
    for note in notes:
        print(note)
    current_ids = {e["id"]["bioguide"] for e in current_raw}
    members = legislators.covered_members(raw, config.CONGRESSES, current_ids)

    by_chamber = {"house": 0, "senate": 0}
    for m in members:
        by_chamber[m.chamber] += 1
    # Sanity bounds (D61): 435 voting House seats + 6 non-voting delegates / 100
    # Senate seats, with headroom for mid-congress churn (resignations, deaths,
    # special elections) across two congresses — a filter bug should never pass
    # silently as a plausible count.
    if not (435 <= by_chamber["house"] <= 545):
        raise ValueError(
            f"house member count {by_chamber['house']} outside sane bounds [435, 545]"
        )
    if not (95 <= by_chamber["senate"] <= 130):
        raise ValueError(
            f"senate member count {by_chamber['senate']} outside sane bounds [95, 130]"
        )

    paths = export_members(members)
    print(f"civic-ledger ingest members: exported {len(paths)} members to data/members/")
    print(f"  house={by_chamber['house']} senate={by_chamber['senate']} total={len(paths)}")
    return 0


def main(argv: list[str] | None = None) -> int:
    args = sys.argv[1:] if argv is None else argv
    if args and args[0] == "spike":
        from ingest import spike

        return spike.run()
    if args and args[0] == "members":
        return _members()
    if args and args[0] == "house-votes":
        from ingest import house_votes

        return house_votes.run(args[1:])
    if args and args[0] == "senate-votes":
        from ingest import senate_votes

        return senate_votes.run(args[1:])
    if args and args[0] == "bills":
        from ingest import bills

        return bills.run(args[1:])
    if args and args[0] == "bill-activity":
        from ingest import bills

        return bills.run_activity(args[1:])
    if args and args[0] == "events":
        from ingest import events

        return events.run(args[1:])
    if args and args[0] == "topics":
        from ingest import topics

        return topics.run(args[1:])
    if args and args[0] == "classify":
        from ingest import classify

        return classify.run(args[1:])
    if args and args[0] == "legislation":
        from ingest import legislation

        return legislation.run(args[1:])
    if args and args[0] == "metrics":
        from ingest import metrics

        return metrics.run(args[1:])
    if args and args[0] == "rankings":
        from ingest import rankings

        return rankings.run(args[1:])
    if args and args[0] == "grades":
        from ingest import scoring

        return scoring.run(args[1:])
    if args and args[0] == "photos":
        from ingest import photos

        return photos.run(args[1:])
    if args and args[0] == "committees":
        from ingest import committees

        return committees.run(args[1:])
    if args and args[0] == "vote-amendments":
        from ingest import vote_amendments

        return vote_amendments.run(args[1:])
    if args and args[0] == "pilot-draw":
        from ingest import pilot

        return pilot.run(args[1:])
    if args and args[0] == "statements-crec":
        from ingest import statements_crec

        return statements_crec.run(args[1:])
    if args and args[0] == "statements-press":
        from ingest import statements_press

        return statements_press.run(args[1:])
    if args and args[0] == "statements-campaign":
        from ingest import statements_campaign

        return statements_campaign.run(args[1:])
    if args and args[0] == "press-render":
        from ingest import press_render

        return press_render.run(args[1:])
    if args and args[0] == "prefilter":
        from ingest import prefilter

        return prefilter.run(args[1:])
    if args and args[0] == "triage-run":
        from ingest import triage_run

        return triage_run.run(args[1:])
    if args and args[0] == "categorize-run":
        from ingest import categorize_run

        return categorize_run.run(args[1:])
    if args and args[0] == "capture":
        from ingest import capture

        return capture.run(args[1:])
    if args and args[0] == "prompt-eval":
        from ingest import prompt_eval

        return prompt_eval.run(args[1:])
    if args and args[0] == "ms":
        from ingest import ms_legislature

        return ms_legislature.run(args[1:])
    print("civic-ledger ingest — available subcommands:")
    print("  spike         INC-1 source feasibility spike (needs CONGRESS_API_KEY)")
    print("  members       INC-2 canonical members -> data/members/*.json")
    print("  house-votes   INC-3 House roll calls -> data/votes/ + data/absences/")
    print("  senate-votes  INC-4 Senate roll calls -> data/votes/ + data/absences/")
    print("  bills         INC-8 bills -> data/bills/ (--all: subjects/cosponsors backfill)")
    print("  bill-activity V2-11 action timelines across all covered bills")
    print("                  --since H (nightly delta, default 30) | --congress N "
          "(backfill, LOCAL ONLY)")
    print("                  --skip-existing: resume a part-done backfill for free "
          "(--congress only)")
    print("  events        V2-11 project bill actions -> data/events/{YYYY-MM}.json")
    print("  pilot-draw    P3 D10 the 40-member statement pilot sample (--force to re-draw)")
    print("  statements-crec P3 task 2b Congressional Record speeches for the pilot 40")
    print("                  --index-only: the count report with no granule text")
    print("                  --keep-limit N (default 60) | --limit-issues N | --members IDS")
    print("  statements-press P3 task 2a member press releases for the pilot 40")
    print("                  --index-only | --limit-pages N | --members IDS")
    print("  statements-campaign P3 task 2c campaign issue pages for the pilot 40")
    print("                  --members IDS")
    print("  press-render  P3 task 2a rendered fetch for the 11 client-side press lists")
    print("  prefilter     P3 decision 2 the free rule-based pre-filter (no AI, no network)")
    print("                  --dry-run: counts only, writes no drop log")
    print("  triage-run    P3 step 9 the Haiku first pass ONLY (resumable, capped; no Opus)")
    print("                  --limit N: at most N calls | --dry-run: counts, no call")
    print("  categorize-run P3 pre-filter, triage, capture, categorize -> review queue")
    print("                  counts only unless --approved-cap USD (preview items only)")
    print("  capture       P3 task 3 archive the statements the triage gate passed")
    print("                  (live only when data/config/archive.yaml switches it on)")
    print("                  --limit N | --retry-failed | --live-capture | --dry-run")
    print("  prompt-eval   P3 task 4 score the prompts against the owner's labeled set")
    print("  topics        V2-11 official topic vocabulary -> data/topics/index.json")
    print("  classify      INC-5 vote_class classifier (run AFTER an ingest)")
    print("  legislation   INC-10 member sponsored/cosponsored -> data/legislation/")
    print("  metrics       INC-10 Tier-2 metrics -> data/metrics.json (after ingest+legislation)")
    print("                  metrics history <bioguide> [--metric <key>] — git series (R-3)")
    print("  rankings      V2-2 per-metric rank/percentile/mean -> data/rankings/ (after metrics)")
    print("  grades        V2-4 grades from ratified thresholds -> data/grades/ (after metrics)")
    print("  photos        P2 member photographs -> site/public/photos/ (--refetch)")
    print("  committees    P2 committee assignments -> data/committees/membership.json")
    print("  vote-amendments P2 which amendment a House amendment vote was on, from the")
    print("                  Clerk's own XML (--congress N | --limit N)")
    print("  ms            INC-12 Mississippi state legislature (LegiScan) -> data/state/ms/")
    if args:
        print(f"unknown args: {args}")
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
