# WP-9 Bill and vote pages: status note

Branch `v4-wp9-bills`, cut from `redesign-v4` at `d7a90081c` (WP-1, 2, 3, 4, 5 merged).
Worktree `../Civic-Ledger-v4-wp9`. Session 2026-12-17/18. PR into `redesign-v4` (never master).

## What shipped

**Stage model (Phase 5 task 1, §2.4), `site/src/lib/v4/stages.ts`.** A hand-written table
by measure type: bill (`hr`, `s`), joint resolution (`hjres`, `sjres`), proposed
constitutional amendment (`hjres`/`sjres` whose official title begins "Proposing an
amendment to the Constitution"; no President stage, Art. V), concurrent resolution
(`hconres`, `sconres`; no President), simple resolution (`hres`, `sres`; one chamber).
Each action line is classed by WP-4's `actionClass()` / `actionChamber()` (no second
classifier). States: done, failed, vetoed, "Not on record" (a later step is on record,
this one is not), "Not reached". No "died" stage. `MEASURE_FAMILIES` and `STAGE_RULES`
are exported for `/methods`. Recorded in `docs/data-contract.md` ("Where a measure
stands").

Coverage over all 1,083 bill pages (a `/tmp` script calling `billStages()` on
`getPagedBills()`; WP-9 owns no test path, see requests): every page with a collected
timeline (1,082 of 1,083) maps at least one stage; the one without a timeline gets no tracker. Furthest stage by family:

```
bill:        law 129 (127 became law, 2 vetoed + override failed) · president 2 · other 22
             · origin 498 (481 passed, 17 failed) · committee 7 · introduced 13
joint:       law 38 (26 became law, 12 vetoed + override failed) · other 3 · origin 30
             · committee 31 (discharged) · introduced 32
amendment:   origin 2 (both failed in the House)
concurrent:  other 7 · origin 21 · committee 3
simple:      origin 223 (206 agreed to, 17 not agreed to) · introduced 21
```

**T-4 "What happens next", `site/src/lib/v4/next-steps.ts`.** 16 fixed sentences keyed by
family and situation; silent after a failed vote, at the law stage, and when the second
chamber's line says neither "with an amendment" nor "without amendment". A measure from
an earlier Congress that did not finish gets the "Congress has ended" line. Rows set by
the Constitution cite Art. I §7 or Art. V (the transcript URL WP-2 verified). Over the
1,083 pages: 321 earlier-Congress, 246 passed origin, 206 simple agreed, 64 before
origin, 8 other-unchanged, 4 other-amended, 1 cleared, 1 presented, 6 + 5 + 2 + 14
concurrent and simple rows, 205 silent. `nextStepFor(bill, currentCongress)` is the
function WP-4 asked for.

**Bill page `/b/<id>`.** Top block, lead column and rail (§4.6): number and Congress;
measure type with its definition (Tooltip); title (official title, since `aiTextFor()`
is null; the plain-title + "View official wording" path is wired for WP-12); status line
with the §4.4 outcome mark and date; WP-12's `summary` and `why_it_matters` mounted
through `AiText` (render nothing until WP-12, the §3.2 "block absent" state); latest
action verbatim; "What happens next". Rail: sponsor with official portrait and its
credit line, cosponsors (count, list in a disclosure: shown for the first time),
policy area, subjects (in a disclosure), the official record. Then "Where it stands"
(the tracker: a list, vertical on a phone, one row from 768 px), recorded votes
(outcome mark from `rollOutcome`, T-2 tally, T-3 when carried), CBO estimates, the
action timeline and feed box unchanged in markup. Flag-on placeholders for the stage
tracker and "what is left" removed (filled for real); the summary, bundle, odds and
follow placeholders stay (flag-on only; `e2e-flag-on/slots.spec.ts` pins the summary).

**Vote page `/v/<id>`.** "(margin N)" removed (WP-2's audit defect: 92 roll calls showed a
margin for a side that lost). Result head with the §4.4 shape and colour from
`rollOutcome()`; "What was voted on" (the question verbatim); the Senate's `vote_title`
and the amendment number/sponsor when the record carries them; the bill with its measure
type; the ratified motion line; the count as four figures and the ink/hatch bar; the
requirement in words and T-3 only when `rc.requirement` is set (none today). Chamber
diagram: one dot per recorded position from `rc.party_totals`, grouped by party then
position, positions in ink and pattern only, party colour only on the band; its
equivalent is the visible party x position table beside it (totals row from
`rc.totals`). Searchable positions list unchanged in behaviour; "District 0" now reads
"At-Large". Other recorded votes on the same measure; a Sources section. An empty hidden
`<div data-reps-vote="<roll id>">` for WP-6's island. P10 styles moved into `vote.css`
on §4 tokens (WP-1's `POS_HEX` request: SplitBar is no longer used here).

## Checks

Run on this branch, 2026-12-17/18, one heavy job at a time, on the committed data.
Preview and Playwright on ports 4377, 4378 and 4379 (never 4321): Playwright through an
untracked copy of `playwright.config.ts` with only the port changed, deleted afterwards;
each server stopped by its own PID or by Playwright itself.

| Check | Result |
|---|---|
| `uv run ruff check .` | `All checks passed!` |
| `cd site && npm run build` | exit 0; `13417 page(s) built` |
| `uv run checks` | `ALL CHECKS PASSED`, exit 0 |
| `CI=true npx playwright test --workers=2` (full suite, pre-fix build) | `440 passed`, `3 failed`, `1 skipped`. Failures: a11y light and dark on `/v/h-118-1-0021` (axe `scrollable-region-focusable`: the party table's scroll wrapper on a phone; **real, mine, fixed**: the wrapper is now a focusable labeled region); a11y light on `/` (color-contrast 4.45 on `.fs-meta .ui-outcome-tint`, see below) |
| after the fix and a rebuild: `e2e/a11y.spec.ts` alone, `--workers=2` | `49 passed`, `1 failed` (a11y light `/congress`, same contrast finding). Every `/v/`, `/b/` and `/ms/` page passes in both themes |
| `/` and `/congress` a11y alone, `--workers=2` | `2 passed`, `2 failed` (light `/` and `/congress`) |
| `congress.spec`, `activity.spec`, `widths.spec`, `mobile.spec`, `feeds.spec` on the fixed build, `--workers=2` | `303 passed` |
| follow-up commit (timeline cascade, see below), rebuilt: `congress.spec`, `activity.spec`, `a11y.spec`, `--workers=2` | `82 passed`, `2 failed` (a11y light `/` and `/congress`, the same WP-4 contrast finding); every `/b/` and `/v/` page passes |
| attribution test: WP-4's `.fs` animation set to `none` locally (not committed, reverted), a11y `/` and `/congress` both themes | `4 passed` |
| `npx astro check` | 4 errors, all in files WP-9 does not own (`slots/CategoryCard.astro`, `ui/Button.astro`, `lib/data.ts` x2); none in WP-9's files |
| pytest | Not run: no file under `ingest/` or `tests/` changed. Full suite skipped per the brief (CI runs it) |
| Lighthouse | Not run, per the brief (CI runs it) |

The `/` and `/congress` contrast failure is not a load timeout and not WP-9's: axe reads
the feed's outcome label (`#1A7A3E` on its tint, 4.71) as `#217e44` / `#258147` (4.45)
while WP-4's `.fs { animation: fd-in ... }` fade-in is still running. WP-9's CSS has no
selector that matches those elements. Proven: with only `.fs { animation: none }` changed
locally, all four pass (row above); the change was reverted and is not in any commit.
Request to WP-4 below.

Follow-up commit (timeline cascade): the Action timeline rules (`.bt-list`, `.bt-list > li`,
`.bt-item`, ...) sat in `@layer components`, so Tailwind's `mt-2`, `divide-y` and `py-2` on
the pinned markup (`check-action-rows.mjs`) won and drew a rule under every action line.
They now sit unlayered at the end of `bill.css`; measured on `/b/hr1-119`: li border 0px,
padding 0px, list margin 16px (`--space-4`). `test:action-rows` still OK. Also: the family
tooltip wrapper is a `div` (a `p` cannot hold the tooltip's block markup); the chamber
diagram's figcaption is the figure's last child, with CSS `order` keeping the legend above
the table. Bill pages re-shot into `docs/design/v4/wp-9/`.

`test:*` (each `npm run -s test:<name>`; last line):

```
test:links (exit 0): source-link check OK — 7335 vote+bill pages each cite their source_url; 38974 tracked bill(s) with no recorded vote correctly have no page (SD-33 3(c)); 83390 topic-page row(s) across 1008 topic page(s) and 74047 bill entry/entries across 2731 feed(s) link by the same rule.
test:file-count (exit 0): file-count check OK — 17456 files, 2544 under the limit.
test:metrics-sections (exit 0): metrics-sections check OK — 10 metrics and 5 rankings, each with exactly one section.
test:grade-labels (exit 0): grade-labels check OK — 5 page(s) scanned; every rendered grade label is a ratified string (6 allowed).
test:feed-ids (exit 0): OK: 100991 entries across 2731 feed(s), no duplicate ids.
test:action-rows (exit 0): OK: 22670 action rows across 1082 timeline(s) of 1083 bill page(s), no action rendered twice; 10 row(s) carry the repeat note.
test:motions (exit 0): OK
test:priorities (exit 0): check-priorities: OK (640 member pages; 0 with a list, 640 showing the Q-B empty state)
test:senate-notice (exit 0): senate-notice: no notice file, no line on any checked page.
test:ms-date (exit 0): ms-date: Mississippi data last updated Aug 12, 2026. (3 Mississippi page(s) checked)
test:flag-off (exit 0): test:flag-off OK: 13428 HTML/script files, no future slot, no dev fixture, /accountability public, no gated route (...), no link to one
test:contract (exit 0): test:contract OK: 19 static routes, 25 page types, 76 anchors (3 retired), 7 feed patterns, 3 query-parameter pages, 26 npm script names
test:p10-contract (exit 0): same as test:contract
test:outcomes (exit 0): 41 distinct results, all mapped; 3622 roll calls, 92 not carried with more Yeas than Nays, none marked passed; 0 carry the requirement source; 21 regression cases; 13417 built pages without "winning side"; 0 roll-call lines, 0 with a threshold sentence / OK
test:media (exit 0): test:media OK: 0 landscape photograph(s) ...; 618 portrait(s) ... match 618 file(s) in public/photos/450 by size and hash; homepage hero: 6 slide(s), 6 image(s), each from a manifest with credit and licence
test:schedule (exit 0): test:schedule OK: 154 item(s) ...; Senate floor shows its empty state in every view; self-test caught 11 of 11 wrong items.
test:search, test:ai-labels (exit 0): PENDING (WP-10, WP-12). Nothing was checked.
test:vote-share (exit 0): OK
```

`test:links`, `test:action-rows`, `test:feed-ids` and `test:motions` pass unchanged (WP-9's
done criterion). Every chart has a text or table equivalent: the tracker is an ordered
list of text; the chamber drawing is `aria-hidden` beside a visible party x position
table; the count bar repeats the four printed figures.

Screenshots: `npm run v4:shoot -- --wp 9` wrote 126 files to `docs/design/v4/wp-9/`
(9 pages: bills hr11236-119 failed, hr1-119 became law, hres1009-118 simple, hjres1-119
proposed amendment, hconres14-119 concurrent; rolls 345 two-thirds failure, 364 simple
passage, s-119-2-0309 cloture, s-118-1-0030 nomination; 6 widths x 2 themes above the
fold, full page at 375 and 1440). They were taken before the table-focus fix, which does
not change how anything looks. Fixed after looking: subjects collapsed into a disclosure
(the rail ran far past the lead column), tracker steps top-aligned, the count figures on
one row at 375 px, the "No" legend key hatched like the dots.

## New visible copy (non-evaluative; for the owner to read)

Bill page:
- Measure types and their definitions (Tooltip), in `MEASURE_FAMILIES`: "Bill", "Joint
  resolution", "Proposed constitutional amendment", "Concurrent resolution", "Simple
  resolution", each with one or two sentences on how it moves.
- Status line: "Introduced", "Reported by committee", "Discharged from committee",
  "Passed the {House}", "Passed the House and the Senate", "Agreed to in the {House}",
  "Agreed to by the House and the Senate", "Failed in the {House}", "Not agreed to in the
  {House}", "Sent to the President", "Vetoed by the President", "Vetoed; the override vote
  failed in the {House}", "Became law".
- "What happens next" and the 16 sentences of `NEXT_STEPS` (next-steps.ts), with "Set by
  the U.S. Constitution, Article I, Section 7." / "... Article V." where they apply.
- Rail: "Sponsor", "Rep. · R · FL-13" (or "Sen.", "At-Large"), "Official portrait: U.S.
  Government Publishing Office. Public domain.", "Cosponsors", "None on the record.",
  "{n} cosponsors", "Subjects" / "{n} official subject terms", "— the text, every
  version, and the full history" after "Official record (congress.gov)".
- Tracker: "Where it stands"; stage names "Introduced", "Committee", "House", "Senate",
  "President", "Law"; words "In the {House}", "Reported", "Discharged", "Passed", "Agreed
  to", "Failed", "Not agreed to", "Sent to the President", "Vetoed", "Became law",
  "Override failed in {House}", "Not on record", "Not reached", "Latest step"; note "Each
  step is marked from the official action lines below. “Not on record” means a later step
  is on record and this one is not."
- Votes: "{n} recorded votes, most recent first. Each is the question the chamber voted
  on, in its own words, and its recorded result."; "How each member voted".

Vote page:
- "What was voted on"; "The {Senate}'s title for this vote:" and "Amendment:" (only when
  the record carries them); figure labels "Yes", "No", "Present", "Not voting";
  "Needed: {two-thirds}" and "(the official record: “…”)" (only with `requirement`).
- "How the {House} voted, by party"; legend "Yes", "No", "Present", "Not voting",
  "Democrats", "Independents", "Republicans"; "One dot per member's recorded position,
  grouped by party and then by position. The order is fixed; it is not where members
  sit."; table heads "Party", "Yes", "No", "Present", "Not voting", "Total", "All
  members".
- "Other recorded votes on {H.R. 1 (119th)}"; "Sources"; "The official roll call" "({host})
  — every member's recorded position, as the {House} published it."; "{bill} on
  congress.gov — the measure's text and full history."
- Seats: "At-Large" instead of "-0".
- Removed: "(margin N)", "Chamber split", "By party" and its caption.

## Paths edited, and any exception

All within WP-9's "Owns" list: `site/src/pages/b/[bill].astro`, `site/src/pages/v/[roll].astro`,
`site/src/components/bill/StageTrack.astro`, `site/src/components/vote/ChamberDiagram.astro`,
`RollList.astro`, `hemicycle.ts`, `site/src/lib/v4/stages.ts`, `next-steps.ts`,
`site/src/styles/pages/bill.css`, `vote.css`, `docs/data-contract.md` (new stage-mapping
section only). Exceptions: `owner-questions-2026-12-17.md` (CLAUDE.md sends questions
there, Part 6); this note and `docs/design/v4/wp-9/` (§7.1 rules 10 and 11). Not edited:
the `slots/` files (their props are used by the frozen `p10-preview` and by WP-4's
`/congress`), `ActionRow.astro`, `charts/SplitBar.astro` (WP-8's).

The brief named `docs/design/v4/wp-6/` and a `V4-WP6:` commit; §7.1 rules 10-11 say
`wp-<n>` and `V4-WP<n>`, so this package uses `wp-9` and `V4-WP9:`.

## Requests to other owners

- **WP-4:** render T-4 in `FeedStory.astro` with `nextStepFor(bill, currentCongress)` from
  `lib/v4/next-steps.ts` (null = say nothing).
- **WP-13:** render `MEASURE_FAMILIES`, `STAGE_RULES` (stages.ts) and `NEXT_STEPS`
  (next-steps.ts) on `/methods` (§5.1). An anchor such as `#stages` lets the tracker link
  to it; the tracker does not link today because no such anchor exists.
- **WP-2:** a positioned threshold mark on the vote bar needs a machine-readable
  denominator per rule (which positions count) in `DENOMINATOR_RULES`; until then the
  vote page prints the requirement in words only (owner question WP9-1).
- **WP-8:** `charts/SplitBar.astro` still carries P10 warm-gray literals (WP-1's request);
  `/v/` no longer uses it, the member page may.
- **WP-4:** axe fails light `/` and `/congress` on `.fs-meta .ui-outcome-tint` (4.45:1)
  while the `.fs` `fd-in` fade-in runs (proven: passes with that animation off); suggest no opacity in that animation, or axe after
  `animationend`.
- **WP-6:** `/v/<id>` carries `<div data-reps-vote="<roll id>" hidden>` for the "how your
  representatives voted" island, same shape as WP-4's.
- **WP-14:** WP-9 owns no test path. Add a unit spec for `billStages()` / `nextStep()`
  (e.g. `site/e2e/unit/stages.spec.ts`: hr11236-119 failed in the House and silent T-4;
  hr1-119 became law; hres1009-118 simple agreed; hjres1-119 amendment family) and the
  bill and vote pages to the a11y `PAGES` in both themes. The breadcrumb stays "Congress"
  because WP-4's `congress.spec.ts` pins it (owner question WP9-4).

## Not done

- No threshold mark drawn on the bar (WP9-1); no T-3 or "Needed" line shows in a build of
  the committed data, because no roll carries `requirement` yet (WP-2 backfill, Part 3 Q1).
- No nominee names: `vote_title` / `document_text` print when present; none are today.
- Plain title, "what it would change", "who could be affected": WP-12's AI text; absent.
- Pages for the 38,974 bills with no recorded vote: out of scope (§3.2), they link to
  congress.gov as before.
- Full pytest suite and Lighthouse not run here (the brief: the PR's CI runs both). No
  file under `ingest/` or `tests/` changed, so no pytest file applies.
