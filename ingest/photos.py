"""Official member photographs (P2 task 6; 450x550 size V4 WP-3).

Source: the `unitedstates/images` project, which republishes the photographs the
Government Publishing Office distributes for members of Congress, named by
Bioguide ID. The photographs are public domain (GPO), and the project dedicates
its own files under CC0 1.0. Source and licence are recorded in
`docs/data-contract.md`.

    https://unitedstates.github.io/images/congress/{size}/{bioguide}.jpg

Why not `ingest.cache.fetch`: that cache stores decoded text and is the right
door for every JSON/YAML/XML source. A JPEG is bytes, so this module keeps its
own raw cache under the same `data/raw/` tree and the same rule (§1 rule 4 —
nothing is parsed before it has been written to disk, and a file already on disk
is never re-fetched), with the same polite 1 request/second ceiling.

Two copies on purpose:
  * `data/raw/photos/{bioguide}.jpg` — the cache. Gitignored; a re-run is free.
  * `site/public/photos/{bioguide}.jpg` — the published copy the site serves.

The roster covers two Congresses and the project does not carry a photograph for
every one of those members. A 404 is an ordinary outcome, recorded and skipped:
the member page then renders their initials. Nothing about a missing photograph
is an error, so a missing one never fails the run.

Size: 225x275 by default, the smallest the project publishes. The member header
renders at 90x110 CSS pixels, so this is still above 2x, and it keeps both the
repository and the deployed asset bundle small.

`--size 450x550` (V4 WP-3, IMPLEMENTATIONv4.md §5.2 image rule (a)): the homepage
hero shows a named member's portrait in a side panel up to 360 CSS px wide, which
the 225 file cannot fill. Same fetcher, same 1 request/second, its own raw cache
(`data/raw/photos/450x550/`) and published copy (`site/public/photos/450/`). That
run also writes `data/media/portraits.json`: the set's source, licence and credit
once, then every published file's pixel size (read from the JPEG itself) and
SHA-256. The site shows a 450 portrait only when the manifest lists it with a
matching hash (`site/src/lib/v4/media.ts`; `npm run test:media`).
"""

from __future__ import annotations

import hashlib
import json
import time
from pathlib import Path

import httpx

from ingest.cache import repo_root

SOURCE_URL = "https://unitedstates.github.io/images/congress/{size}/{bioguide}.jpg"
PROJECT_URL = "https://github.com/unitedstates/images"
SIZE = "225x275"
# Sizes this fetcher knows: raw-cache subfolder and published subfolder (under
# site/public/photos/). 225x275 keeps its original folders, because member pages
# link /photos/{bioguide}.jpg. The size is the project's name for the set, not a
# promise about every file: 93 of the 618 files in the 225 set are narrower or
# shorter, so the manifest records each file's measured size.
SIZES: dict[str, tuple[str, str]] = {
    "225x275": ("", ""),
    "450x550": ("450x550", "450"),
}
LICENCE = (
    "Public domain: a work of the U.S. federal government. The unitedstates/images "
    "project records the Government Publishing Office's assurance that all the "
    "photographs are public domain, and dedicates its own files under CC0 1.0."
)
CREDIT = "U.S. Government Publishing Office, via the unitedstates/images project"
MIN_INTERVAL_SECONDS = 1.0
_TIMEOUT = httpx.Timeout(30.0, connect=15.0)
_USER_AGENT = "civic-ledger/0.0 (+https://github.com/SeanisnotBrown/civic-ledger)"


def raw_dir(size: str = SIZE) -> Path:
    base = repo_root() / "data" / "raw" / "photos"
    sub = SIZES[size][0]
    return base / sub if sub else base


def public_dir(size: str = SIZE) -> Path:
    base = repo_root() / "site" / "public" / "photos"
    sub = SIZES[size][1]
    return base / sub if sub else base


def manifest_path() -> Path:
    return repo_root() / "data" / "media" / "portraits.json"


def member_ids() -> list[str]:
    """Every Bioguide id in the exported federal roster, sorted."""
    members = repo_root() / "data" / "members"
    return sorted(p.stem for p in members.glob("*.json"))


def jpeg_size(body: bytes) -> tuple[int, int] | None:
    """(width, height) from a JPEG's start-of-frame marker, or None when the bytes
    are not a JPEG this reader understands. No image library: the segments are
    walked by their stated lengths until the first SOFn marker."""
    if body[:2] != b"\xff\xd8":
        return None
    i = 2
    n = len(body)
    while i + 4 <= n:
        if body[i] != 0xFF:
            return None
        marker = body[i + 1]
        if marker == 0xFF:  # fill byte before a marker
            i += 1
            continue
        if marker == 0x01 or 0xD0 <= marker <= 0xD8:  # markers with no length
            i += 2
            continue
        seg_len = int.from_bytes(body[i + 2:i + 4], "big")
        if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
            if i + 9 > n:
                return None
            height = int.from_bytes(body[i + 5:i + 7], "big")
            width = int.from_bytes(body[i + 7:i + 9], "big")
            return width, height
        i += 2 + seg_len
    return None


def write_manifest(size: str) -> dict:
    """data/media/portraits.json for a published set. Sorted keys, no wall clock,
    so an unchanged set writes identical bytes."""
    pub = public_dir(size)
    entries: dict[str, dict] = {}
    for f in sorted(pub.glob("*.jpg")):
        body = f.read_bytes()
        dims = jpeg_size(body)
        if dims is None:
            continue
        entries[f.stem] = {
            "file": f"/photos/{SIZES[size][1]}/{f.name}",
            "width": dims[0],
            "height": dims[1],
            "sha256": hashlib.sha256(body).hexdigest(),
        }
    doc = {
        "size": size,
        "source_project": PROJECT_URL,
        "source_url_pattern": SOURCE_URL.replace("{size}", size),
        "original_source": "U.S. Government Publishing Office",
        "licence": LICENCE,
        "credit": CREDIT,
        "portraits": entries,
    }
    _write_bytes(
        manifest_path(),
        (json.dumps(doc, indent=2, sort_keys=True, ensure_ascii=False) + "\n").encode("utf-8"),
    )
    return doc


def _write_bytes(path: Path, body: bytes) -> None:
    """Atomic write, so an interrupted run never leaves a truncated JPEG that a
    later run would treat as already cached."""
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    try:
        tmp.write_bytes(body)
        tmp.replace(path)
    except BaseException:
        tmp.unlink(missing_ok=True)
        raise


def run(argv: list[str] | None = None) -> int:
    args = list(argv or [])
    refetch = "--refetch" in args
    size = SIZE
    if "--size" in args:
        i = args.index("--size")
        size = args[i + 1] if i + 1 < len(args) else ""
        if size not in SIZES:
            print(f"civic-ledger ingest photos: unknown --size {size!r}; one of {', '.join(SIZES)}")
            return 2

    ids = member_ids()
    if not ids:
        print("civic-ledger ingest photos: data/members/ is empty - run `ingest members` first")
        return 1

    raw = raw_dir(size)
    pub = public_dir(size)
    raw.mkdir(parents=True, exist_ok=True)
    pub.mkdir(parents=True, exist_ok=True)

    cached = fetched = missing = failed = refused = 0
    last_request = 0.0
    with httpx.Client(timeout=_TIMEOUT, headers={"User-Agent": _USER_AGENT},
                      follow_redirects=True) as client:
        for bioguide in ids:
            raw_path = raw / f"{bioguide}.jpg"
            absent_marker = raw / f"{bioguide}.absent"
            if not refetch and raw_path.exists():
                cached += 1
            elif not refetch and absent_marker.exists():
                missing += 1
                continue
            else:
                wait = MIN_INTERVAL_SECONDS - (time.monotonic() - last_request)
                if wait > 0:
                    time.sleep(wait)
                url = SOURCE_URL.format(size=size, bioguide=bioguide)
                try:
                    resp = client.get(url)
                except httpx.HTTPError as exc:
                    failed += 1
                    print(f"  {bioguide}: fetch failed ({exc.__class__.__name__})")
                    last_request = time.monotonic()
                    continue
                last_request = time.monotonic()
                if resp.status_code == 404:
                    # Recorded, so a re-run does not ask again for a photograph the
                    # project does not publish.
                    absent_marker.write_text("404\n", encoding="utf-8")
                    missing += 1
                    continue
                if resp.status_code != 200 or not resp.content:
                    failed += 1
                    print(f"  {bioguide}: HTTP {resp.status_code}")
                    continue
                _write_bytes(raw_path, resp.content)
                fetched += 1

            body = raw_path.read_bytes()
            if size != SIZE and jpeg_size(body) is None:
                # Not a JPEG this module can read the size of: not published, so
                # the manifest never lists a file whose size it did not measure.
                # Counted, not failed: the hero shows its type-only slide instead.
                refused += 1
                print(f"  {bioguide}: not a readable JPEG, not published")
                continue
            target = pub / f"{bioguide}.jpg"
            if not target.exists() or target.read_bytes() != body:
                _write_bytes(target, body)

    published = len(list(pub.glob("*.jpg")))
    print(
        f"civic-ledger ingest photos: {len(ids)} members - {fetched} fetched, "
        f"{cached} already cached, {missing} not published upstream, {failed} failed"
        + (f", {refused} unreadable" if refused else "")
    )
    rel = pub.relative_to(repo_root()).as_posix()
    print(f"  {published} photograph(s) in {rel}/ ({size}, source {PROJECT_URL})")
    if size != SIZE:
        doc = write_manifest(size)
        print(f"  data/media/portraits.json: {len(doc['portraits'])} entries")
    return 1 if failed else 0


if __name__ == "__main__":
    import sys

    raise SystemExit(run(sys.argv[1:]))
