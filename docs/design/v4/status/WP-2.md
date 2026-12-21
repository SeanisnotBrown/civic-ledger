# WP-2 Outcomes, thresholds, vote math: status note

Branch `v4-wp2-outcomes`, cut from `redesign-v4` at `b35d29871` (after WP-1 and the PR #14
master sync). Worktree `../Civic-Ledger-v4-wp2`. Session 2026-12-17. PR into `redesign-v4`
(never master).

## What shipped

**Ingest (§3.4).** `ingest/vote_requirements.py` (`uv run python -m ingest.vote_requirements`,
options `--roll <id>` repeatable, `--congress`, `--limit`, `--refresh`) reads each roll's own
official XML (the `source_url` it already cites) through `ingest.cache.fetch` (cached first,
one request a second per host) and writes four fields on `RollCall`:

| Field | House | Senate |
|---|---|---|
| `requirement` | a fraction at the front of `<vote-type>` ("2/3 YEA-AND-NAY" -> "2/3"); none stated -> null | `<majority_requirement>` when it is a fraction |
| `requirement_source_text` | `<vote-type>` verbatim | `<majority_requirement>` verbatim |
| `vote_title` | null (no such element) | `<vote_title>` verbatim (names the nominee) |
| `document_text` | null | `<vote_document_text>` verbatim |

- A House vote type with no fraction ("YEA-AND-NAY", "RECORDED VOTE", "QUORUM") is **not**
  read as "1/2": the document does not say so.
- `requirement_source_text` is a fourth field beyond §3.4's three. Why: `requirement: null`
  is the right answer for most House rolls, so null cannot also mean "not read yet"; without
  a marker the nightly would re-read all ~3,600 documents every night (about an hour). It
  also lets a reader check the fraction against the source's words.
- A document whose own roll number differs from the row's is refused, never written.
- Parsers: `clerk_house.parse_vote_detail`, `senate_xml.parse_vote_detail`. Model fields in
  `ingest/models.py`; `data/schema/vote.schema.json` regenerated through
  `export.export_schemas()`; `docs/data-contract.md` (the RollCall table and a new section
  "What a roll call needed").
- **No regenerated `data/votes/` file is committed (rule 5).** 19 rolls were read live
  on 2026-12-17 to check the parser against real documents and for the screenshots, then
  reverted. Results, as the official XML states them: House 345, 346, 362 (2026) and 149
  (2023) "2/3 YEA-AND-NAY"; House 364, 29, 21 "YEA-AND-NAY"; House 311 "RECORDED VOTE"; House
  520 "QUORUM"; Senate 118-1-0097 and 118-2-0142 "3/5"; Senate veto overrides "2/3"; Senate
  cloture on nominations, a nomination, a point of order "1/2". An earlier run of the same
  command (a bug, now fixed: the module ignored its own `--roll` arguments) read 299 House
  documents at one a second before its 300 s timeout; those vote files were reverted too.

**Site.**
- `site/src/lib/v4/outcome.ts`: one closed table, all 41 recorded `result` strings ->
  carried / not carried / neither (Speaker elections, points of order, rulings of the
  chair). The mark (§4.4) is green "passed" or red "failed" only when the question resolves
  the measure (K-07 `resolvesMeasure()`) or is a nomination itself; everything else, and
  "Veto Sustained" always, takes the neutral "decided" mark with the chamber's own words.
  Nothing reads the counts. `rollOutcome(rc)` for callers.
- `site/src/lib/v4/requirements.ts`: T-2 `tallyLine()` ("242 Yes · 177 No · 1 Present ·
  11 Not voting") and T-3 `thresholdSentence()`, printed only when `requirement` is set.
  `DENOMINATOR_RULES` lists one cited rule (veto override, U.S. Constitution Art. I §7 cl. 2,
  verified at archives.gov 2026-12-17) and marks it not computable; **no "needed" count is
  computed anywhere** (see Not done).
- `site/src/lib/data.ts` (`RollCall`, `ActivityMargin`, `marginOf` only, plus the import line
  they need): the "winning side" share is gone. `ActivityMargin` now carries the counts, the
  recorded result, the requirement and the T-3 sentence (only when the roll's recorded
  direction agrees with the action line it sits under). `prevailingShare` is no longer
  imported.
- `site/src/components/ActivityItem.astro` (used on `/congress`): the line under a roll-call
  row now reads "{T-2}. {T-3 when the record carries the requirement} See the roll call."
  The outcome label (`tierLabel`, built in `recentChamberActivity`, not WP-2's function) is
  unchanged.

**Checks.**
- `test:outcomes` (`site/scripts/check-outcomes.mjs`, registered by WP-1, now live): every
  `result` in `data/votes/` mapped; no roll recorded as not carried is marked passed (92
  rolls were not carried with more Yeas than Nays: §3.4's 88 plus the 4 "Veto Sustained"
  with more Yeas; by result: 36 cloture on a motion to proceed rejected, 20 House "Failed",
  11 motion rejected, 9 amendment rejected, 9 cloture rejected, 4 veto sustained, 3 bill
  defeated); a stored requirement
  must match its source text; the prompt §13 regression set on 19 named real roll calls and
  2 real bill actions (simple majority, two-thirds suspension and veto override, three-fifths
  cloture, a passage vote held to three-fifths, ties in both chambers, failed with majority
  support, procedural, cloture, Present, Not Voting, a quorum call, a voice vote, unanimous
  consent); and the built site: no "winning side" on any page, every roll-call line prints
  its roll's own tally and a threshold sentence exactly when the roll carries a requirement.
- `site/e2e/unit/outcome.spec.ts`: the rules as pure functions (unknown result and unknown
  fraction map to nothing; green/red only on measure-resolving questions; counts never decide).
- `tests/test_vote_requirements.py`: 19 tests, 100% branch on `ingest/vote_requirements.py`.

## Checks

Run on this branch, 2026-12-17, in the order of §7.1 rule 9, on the committed data (the 19
locally-read vote files reverted first). One heavy job at a time.

| Check | Result |
|---|---|
| `uv run ruff check .` | `All checks passed!` |
| full pytest line from `ci.yml` (`CI=true GITHUB_ACTIONS=true`) | `1561 passed, 16 skipped in 1464.42s`; `Required test coverage of 100% reached. Total coverage: 100.00%`; exit 0 |
| `tests/test_vote_requirements.py` with `--cov=ingest.vote_requirements --cov-branch --cov-fail-under=100` | `19 passed`; `ingestote_requirements.py ... 100%` (not yet in the ci.yml list: WP-14 request) |
| `cd site && npm run build` | completes; 13,369 pages built |
| `uv run checks` | `ALL CHECKS PASSED`, exit 0 |
| `npx playwright test` (`CI=true`) | `399 passed`, `11 failed`, `1 skipped`. 6 are `e2e/home.spec.ts` (WP-4's file, known red since WP-1). 5 are `e2e/mobile.spec.ts` "Test timeout of 30000ms exceeded" on the five largest pages (`/congress`, `/federal`, `/topics`, two topic pages) while another build session loaded the machine; rerun alone (`--workers=2`): `25 passed (19.5s)`. The 10 new unit tests in `e2e/unit/outcome.spec.ts` pass |
| `npm run test:lighthouse` | `Checking assertions against 14 URL(s), 42 total run(s)` then `All results processed!`, exit 0 |

`test:*` (each `npm run -s test:<name>`; last line):

```
test:links (exit 0): source-link check OK — 7335 vote+bill pages each cite their source_url; 38974 tracked bill(s) with no recorded vote correctly have no page (SD-33 3(c)); 83390 topic-page row(s) across 1008 topic page(s) and 74047 bill entry/entries across 2731 feed(s) link by the same rule.
test:file-count (exit 0): file-count check OK — 16787 files, 3213 under the limit.
test:metrics-sections (exit 0): metrics-sections check OK — 10 metrics and 5 rankings, each with exactly one section.
test:grade-labels (exit 0): grade-labels check OK — 5 page(s) scanned; every rendered grade label is a ratified string (6 allowed).
test:feed-ids (exit 0): OK: 100991 entries across 2731 feed(s), no duplicate ids.
test:action-rows (exit 0): OK: 22670 action rows across 1082 timeline(s) of 1083 bill page(s), no action rendered twice; 10 row(s) carry the repeat note.
test:motions (exit 0): OK
test:priorities (exit 0): check-priorities: OK (640 member pages; 0 with a list, 640 showing the Q-B empty state)
test:senate-notice (exit 0): senate-notice: no notice file, no line on any checked page.
test:ms-date (exit 0): ms-date: Mississippi data last updated Aug 12, 2026. (3 Mississippi page(s) checked)
test:flag-off (exit 0): test:flag-off OK: 13376 HTML/script files, no future slot, no dev fixture, /accountability public, no gated route (...), no link to one
test:contract (exit 0): test:contract OK: 19 static routes, 25 page types, 76 anchors (3 retired), 7 feed patterns, 3 query-parameter pages, 26 npm script names
test:p10-contract (exit 0): same as test:contract
test:outcomes (exit 0): test:outcomes: 41 distinct results, all mapped; 3622 roll calls, 92 not carried with more Yeas than Nays, none marked passed; 0 carry the requirement source; 21 regression cases; 13369 built pages without "winning side"; 24 roll-call lines, 0 with a threshold sentence / OK
test:media, test:schedule, test:search, test:ai-labels (exit 0): PENDING (WP-3, WP-5, WP-10, WP-12). Nothing was checked.
test:vote-share (exit 0): vote-share: 16 real roll calls checked; 305 activity rows, 0 share sentences on the built pages / OK
```

With the 19 rolls read locally (before the revert), `test:outcomes` printed "19 carry the
requirement source ... 24 roll-call lines, 3 with a threshold sentence" and OK.

## New visible copy (non-evaluative; for the owner to read)

- T-2 tally line on `/congress` rows: "{n} Yes · {n} No · {n} Present · {n} Not voting"
  (Present and Not voting only when non-zero).
- T-3: "More voted Yes than No, but this vote needed two-thirds and fell short." /
  "... three-fifths ..." / "This vote needed two-thirds." / "This vote needed three-fifths." /
  "This vote needed a simple majority." Shown only on rolls whose record carries the
  requirement, so **none shows in a build of the committed data** until the field is
  filled (see owner question Part 3 Q1).
- "See the roll call." (was "see the roll call" at the end of the removed sentence).
- Removed: "{N}% of the yea/nay votes cast were on the winning side".
- The spec's example reads "A majority voted yes"; the copy says "More voted Yes than No"
  because "a majority" leaves open whether Present answers count.

## Paths edited, and any exception

All within WP-2's "Owns" list: `ingest/vote_requirements.py`, `ingest/sources/clerk_house.py`,
`ingest/sources/senate_xml.py`, `ingest/models.py` (RollCall fields only),
`data/schema/vote.schema.json`, `tests/test_vote_requirements.py`, `docs/data-contract.md`
(votes section, plus the new requirement section beside it), `site/src/lib/v4/outcome.ts`,
`requirements.ts`, `site/src/lib/data.ts`, `site/src/components/ActivityItem.astro`,
`site/scripts/check-outcomes.mjs`, `site/e2e/unit/outcome.spec.ts`.
Exceptions: `site/src/lib/data.ts` line 7 (the import line, so `marginOf` can use the new
modules and drop `prevailingShare`); `owner-questions-2026-12-17.md` (CLAUDE.md sends
questions there); this note and `docs/design/v4/wp-2/` (§7.1 rules 10 and 11).

**Exception by another package, 2026-12-21 (WP-14 integration; copilot call, not an owner
ruling).** WP-14 edited `site/src/lib/v4/outcome.ts`, WP-2's file, because WP-2 has no active
session and the release gate was stopped on it. The nightlies of 12-18 and 12-20 brought two
`result` strings the table did not list, and `test:outcomes` failed the gate, as designed. A
sweep of all 43 distinct strings in `data/votes/` (3,669 roll calls) found only these two
missing. Added by hand, with the reasoning in a comment beside each; the table is still closed
and still not self-populating:
- `"Nomination Rejected": "not_carried"` (s-119-2-0334, s-119-2-0337): the same reading as
  every other "... Rejected" (§4.4).
- `"Veto Overridden": "carried"` (s-119-2-0316, H.R. 185), and added to `NEUTRAL_RESULTS`: the
  override question carried in that chamber, but one chamber's override does not by itself make
  the bill law, so it takes the neutral Decided mark, mirroring "Veto Sustained".
In the same commit `test:outcomes` became a step in `.github/workflows/ci.yml` (WP-14's), so a
new string now fails CI and not only a local gate. Still unwired in CI, for WP-14's release work:
`test:schedule`, `test:media`, `test:search`, `test:ai-labels` and the flag-on suite.

## Audit of other percentages and headlines (prompt §13)

| Where | Finding | Owner |
|---|---|---|
| `site/src/pages/v/[roll].astro:101-103` | **Defect.** "(margin N)" printed as `|yea - nay|` under the result: 92 roll calls show a "margin" for a side that lost (e.g. Roll 345: "Failed — 242 yea to 177 nay (margin 65)"). Done criterion "no page states or implies a winner from counts" is NOT met until this line goes. | WP-9 |
| `site/src/pages/methods.astro:293-295` | "The dashboard headline — {N}% of the bills members introduced never got a floor vote": the homepage headline is gone (S-13), and the metric is "never reached a recorded roll-call vote" (voice votes are floor votes). | WP-13 |
| `site/src/lib/motions.ts` rule 3 comment and `docs/data-contract.md` motion-table section ("our vote records do not hold `majority_requirement`") | True of the committed records today; becomes false the night the field is filled. | WP-14 (flip with the first fill) |
| `site/src/lib/data.ts` `tierLabel` "Failed — recorded vote 242–177" | Counts beside the action line's own outcome; names no winner. OK. | — |
| `Compare.tsx:165` "higher attendance than {p}% of them" | Matches the data contract's percentile (share with a strictly lower value). OK. | — |
| `data.ts` `partyMajoritySide` (yea > nay per party) | The ratified party-majority rule (K-06), not an outcome. OK. | — |
| Attendance %, `DotStrip`, `Histogram`, `columns.ts`, `display.ts` | Shares of the member's own record with their method on `/methods`. No discrepancy found. | — |
| `slots/BillBlock.astro` odds line | Flag-on only (K-09: not built in v4). | — |

## Requests to other owners

- **WP-9:** remove "(margin N)" on `/v/` (above). Use `rollOutcome(rc)` (mark and label) and
  `thresholdSentence(rc)` / `tallyLine(rc.totals)` from `lib/v4/`; show the threshold
  marker only when `rc.requirement` is set; `vote_title` and `document_text` (Senate) name
  a nominee where present. No computed "needed" count exists yet.
- **WP-3, WP-4:** build `Story.outcome` with `rollOutcome()`, `Story.tally` with the counts
  and `Story.threshold_sentence` with `thresholdSentence()`; never a share or a winner.
- **WP-13:** the 97% wording on `/methods#floor-votes` (above); render the outcome table
  (`RESULT_DIRECTION`, `NEUTRAL_RESULTS`) and `DENOMINATOR_RULES` on `/methods` (§5.1 "every
  hand-written table is rendered in full").
- **WP-14:** register `vote-requirements` in `ingest/cli.py` and in the nightly right after
  `ingest vote-amendments` (it reads only unread rolls; the first run is about an hour,
  owner question Part 3 Q1); add `--cov=ingest.vote_requirements` to the ci.yml pytest
  line (it is at 100% branch); wire `test:outcomes` into CI; `test:vote-share` (PR #14)
  still passes but now checks nothing on the built pages (the sentence it checked is gone):
  fold its question into `test:outcomes` and retire it, and `prevailingShare` in
  `motions.ts` is then unused; flip the two "records do not hold `majority_requirement`"
  sentences with the first fill; a new Speaker election adds a new `result` string (the
  winner's surname) and fails `test:outcomes` by design until a person adds it to the table.

## Not done

- No `data/votes/` file carries the new fields yet (rule 5): the backfill (about 3,600
  requests, about 60 minutes) is over the one-hour line and was not started (owner question
  Part 3 Q1). Until it runs, no T-3 sentence appears in a production build.
- No computed "needed" count (§5.1 T-3): House Rule XV and Senate Rule XXII could not be read
  at their official sources on 2026-12-17 (both came back as unreadable PDFs), and the
  Constitution's "two thirds of that House" does not settle whether Present answers count
  (owner question Part 3 Q2).
- `/v/` "(margin N)" stays until WP-9 removes it (WP-9's file).
- The Senate's tie-breaking vote (`<tie_breaker>`) is not collected: 48-48 "Nomination
  Confirmed" shows the tally and the result with no word on the Vice President's vote.
  A candidate for a later package.
- Screenshots show the 19 locally-read rolls (so the T-3 line is visible on `/congress`);
  the committed data renders the same rows without it. The four `/v/` pages the spec names
  (a two-thirds failure 345, a simple passage 364, a cloture vote s-119-2-0309, a nomination
  s-118-1-0030) are unchanged by WP-2 and shot for the record.
