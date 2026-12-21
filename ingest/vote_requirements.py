"""What a roll call needed, and what it was on (V4 WP-2, IMPLEMENTATIONv4.md §3.4).

The problem: the stored roll call has no requirement field, so nothing on the site
can say a vote needed two-thirds. House Roll 345 of 2026 (H.R. 11236) drew 242 Yea
to 177 Nay and FAILED, because a motion to suspend the rules needs two-thirds. A
reader who sees only the counts sees the larger side lose.

The source: the official roll-call XML each vote row already cites as
`rollcall.source_url`, the same document `ingest vote-amendments` reads.

    House  clerk.house.gov/evs/<year>/roll<NNN>.xml
           <vote-type>2/3 YEA-AND-NAY</vote-type>       -> requirement "2/3"
           <vote-type>YEA-AND-NAY</vote-type>           -> requirement None
    Senate senate.gov/.../vote_<c>_<s>_<NNNNN>.xml
           <majority_requirement>1/2</majority_requirement>
           <vote_title>Motion to Invoke Cloture: Philip Axt to be ...</vote_title>
           <vote_document_text>Philip Axt, of ..., to be ...</vote_document_text>

Every value is stored verbatim. Nothing is inferred: a House roll whose vote type
states no fraction keeps `requirement: None`, and the site then prints no threshold.
`requirement_source_text` records the element the fraction was read from, so a
reader can check it, and so a re-run knows the roll was already read.

Scope and politeness: one fetch per roll call not yet read, through
`ingest.cache.fetch` (cached first; one request a second per host). A roll whose
document is not the roll it claims to be (its own number differs) is refused and
counted, never written.

    uv run python -m ingest.vote_requirements                     # every unread roll
    uv run python -m ingest.vote_requirements --limit 20          # a sample first
    uv run python -m ingest.vote_requirements --roll h-119-2-0345 # named rolls
    uv run python -m ingest.vote_requirements --refresh           # re-read all
"""

from __future__ import annotations

import argparse
import json
import xml.etree.ElementTree as ET
from collections.abc import Callable
from pathlib import Path

import httpx

from ingest.cache import RetryableHTTPError, atomic_write_text, fetch, repo_root
from ingest.sources import clerk_house, senate_xml

FIELDS = ("requirement", "requirement_source_text", "vote_title", "document_text")

# chamber -> (cache source name, parser)
_PARSERS: dict[str, tuple[str, Callable[[str], dict[str, object]]]] = {
    "house": (clerk_house.SOURCE, clerk_house.parse_vote_detail),
    "senate": (senate_xml.SOURCE, senate_xml.parse_vote_detail),
}


def votes_dir() -> Path:
    return repo_root() / "data" / "votes"


def needs_read(rollcall: dict, refresh: bool = False) -> bool:
    """True when this roll's document has not been read yet (or `refresh`). A
    federal roll only: the Mississippi layer lives elsewhere and has no such XML."""
    if rollcall.get("chamber") not in _PARSERS:
        return False
    if refresh:
        return True
    return rollcall.get("requirement_source_text") is None


def apply_detail(rollcall: dict, detail: dict[str, object]) -> bool:
    """Write the four fields from a parsed document onto `rollcall`. Returns True
    when anything changed. Raises ValueError when the document's own roll number
    is not the row's (the wrong document must never fill a row)."""
    if detail.get("number") != rollcall.get("number"):
        raise ValueError(
            f"document is roll {detail.get('number')}, row is roll {rollcall.get('number')}"
        )
    changed = False
    for field in FIELDS:
        if rollcall.get(field) != detail.get(field) or field not in rollcall:
            rollcall[field] = detail.get(field)
            changed = True
    return changed


def select(
    paths: list[Path], *, rolls: set[str], congress: int | None, refresh: bool
) -> list[Path]:
    """The vote files to read, in path order."""
    out: list[Path] = []
    for path in paths:
        rc = json.loads(path.read_text(encoding="utf-8"))["rollcall"]
        if rolls and rc.get("id") not in rolls:
            continue
        if congress is not None and rc.get("congress") != congress:
            continue
        if not needs_read(rc, refresh=refresh or bool(rolls)):
            continue
        out.append(path)
    return out


def run(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m ingest.vote_requirements")
    ap.add_argument("--roll", action="append", default=[],
                    help="a roll call id (repeatable); read even if already read")
    ap.add_argument("--congress", type=int, default=None)
    ap.add_argument("--limit", type=int, default=0,
                    help="stop after this many rolls (0 = no limit)")
    ap.add_argument("--refresh", action="store_true",
                    help="re-read rolls already read")
    args = ap.parse_args(argv)  # None: the command line (python -m)

    targets = select(
        sorted(votes_dir().glob("*.json")),
        rolls=set(args.roll), congress=args.congress, refresh=args.refresh,
    )
    if args.limit:
        targets = targets[: args.limit]
    if not targets:
        print("ingest vote-requirements: no roll call to read")
        return 0

    print(f"ingest vote-requirements: {len(targets)} roll call(s) to read")
    filled = unchanged = 0
    failures: list[str] = []
    for path in targets:
        payload = json.loads(path.read_text(encoding="utf-8"))
        rc = payload["rollcall"]
        source, parse = _PARSERS[rc["chamber"]]
        url = rc.get("source_url") or ""
        if not url.endswith(".xml"):
            failures.append(f"{rc['id']}: source_url is not the official XML")
            continue
        try:
            detail = parse(fetch(source, url, ext="xml").text)
            changed = apply_detail(rc, detail)
        except (RetryableHTTPError, httpx.HTTPError, OSError, ET.ParseError, ValueError) as exc:
            # One roll's fields, never the run: the cache makes a re-run cheap and
            # only the rolls still unread are fetched again.
            failures.append(f"{rc['id']}: {type(exc).__name__}: {exc}")
            continue
        if not changed:
            unchanged += 1
            continue
        payload["rollcall"] = dict(sorted(rc.items()))
        atomic_write_text(
            path,
            json.dumps(payload, indent=2, sort_keys=True, ensure_ascii=False) + "\n",
        )
        filled += 1

    print(
        f"ingest vote-requirements: {filled} filled, {unchanged} already current, "
        f"{len(failures)} failed"
    )
    if failures:
        print(f"FAIL: {len(failures)} roll(s) could not be read: {failures[:10]}")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(run())
