# WP-7 Politician directory and compare: status note

Branch `v4-wp7-directory`, cut from `redesign-v4` at `63f64c305` (WP-1, 2, 3, 4, 5 merged).
Worktree `../Civic-Ledger-v4-wp7`. Session 2026-12-17. PR into `redesign-v4` (never master).

## What shipped

**/federal, the directory** (`pages/federal/index.astro`, `components/MemberBrowser.tsx`):
- **Two views over one set of rows** (prompt §8). Cards are the default and the
  JavaScript-off view. The table is `?view=table`. The view is one attribute on `<html>`
  (`data-pd-view`), set by a one-line inline script before first paint. Hydration never
  removes it, so a shared table link does not flash the cards (a MutationObserver test
  pins this). The stylesheet lays the same static rows out either way;
  nothing renders twice and the island still never owns the rows (D73, D78).
- **Card:** official portrait (225x275, `loading="lazy"`, explicit size, `alt=""` beside
  the name link) or initials for the 22 members with no portrait. Then name, party dot,
  seat, chamber, "Former member · served until <date>", the grade square, attendance rate
  with its count, and "Last recorded vote <date>". A compare button sits at the foot and
  set aside at the corner. The portrait credit is printed once under the list, read from
  `data/media/portraits.json` (WP-3's manifest, through `media.ts`).
- **New filters, as added URL parameters:** `state` (a select of the 56 states and
  territories), `status` (`current`/`former`), `congress` (`118`/`119`). `sort=last` sorts
  by the date of the last recorded vote. The existing `chamber`, `grade`, `party`, `q` and
  `sort` keep their names and values. On a phone, In office, Congress and Attendance grade
  sit behind "More filters", which opens itself when a link sets one of them.
- **Share:** "Copy link to this view" (clipboard, with a fallback); "Clear filters".
- **No intro paragraph:** the H1 is now "Politicians" (the nav label), followed by one
  meta line, then search and filters. The intro's delegate fact moved beside the grade
  bars and into "What each column counts" (two new entries: Last vote, Non-voting
  delegates, Current and former).
- **At-Large:** `components/directory/seat.ts` `seatCode()` prints "AK At-Large", never
  "AK-0". It is used by /federal, the /compare picker and the compare cards. The search
  text also carries the seat, so "GA-3" finds Georgia's 3rd.
- **P10 fixes kept:** D1 (full state name in the search text), D2 (Back restores search,
  filters, sort, picks and place; the new filters join the restore), D3 (bars printed
  beside the list), D6 (phone rows show name, grade and attendance; "Show every measure").
- Current/former uses `holdsSeatAsOf()` (538 current, 102 former on the Dec 16 record).
  The Congress filter uses term overlap with each Congress's January 3 to January 3 span.
  Both definitions are printed under the list.

**/compare** (`pages/compare.astro`, `components/Compare.tsx`): breadcrumb and H1
"Compare politicians", a two-line intro instead of three, portraits or initials on each
summary with the credit line, the At-Large seat, and "Copy link to this comparison".
`?m=` is unchanged (same ids, same order, same cap of four).

**Styles** (`styles/pages/politicians.css`): the two page `<style is:global>` blocks moved
here. Every class was renamed from `fd-` to `pd-`, because WP-4's feed uses the same
`fd-chip`/`fd-controls`/`fd-status` names globally and this file loads on every page. The
`#mb-compare` lift above the phone bottom navigation moved here from `bridge.css`.

## Files edited, and the one exception
All in WP-7's §7.3 list (`federal/index.astro`, `MemberBrowser.tsx`, `Compare.tsx`,
`compare.astro`, `politicians.css`, `components/directory/**`, `members.spec.ts`,
`compare.spec.ts`), plus:
- `site/src/styles/bridge.css` (WP-1's): one rule deleted. The file's own header says each
  rule's named owner "moves it into its own file and deletes it here", and WP-1's status
  note requests it of WP-7.
- `owner-questions-2026-12-17.md`: Part 7 appended (the task's instruction).

Not changed (owned, no change needed): `columns.ts`, `pairing.astro`,
`charts/Histogram.astro`, `charts/BandLegend.astro`, `slots/GradeRowCell.astro`,
`slots/CompareGrades.astro`.

## Checks (2026-12-17, this worktree)
- `cd site && npm run build`: `13417 page(s) built`, Complete.
- `test:links` OK · `test:file-count` OK, 17455 files, 2545 under the limit ·
  `test:metrics-sections` OK · `test:grade-labels` OK, 5 pages · `test:feed-ids` OK ·
  `test:action-rows` OK · `test:motions` OK · `test:priorities` OK · `test:senate-notice` OK ·
  `test:ms-date` OK · `test:flag-off` OK · `test:contract` / `test:p10-contract` OK, 3
  query-parameter pages · `test:outcomes` OK · `test:media` OK · `test:schedule` OK ·
  `test:vote-share` OK · `test:search` and `test:ai-labels` PENDING (WP-10, WP-12 files).
- `uv run ruff check .`: All checks passed! · `uv run checks`: ALL CHECKS PASSED.
- Pytest: no file under `ingest/` or `tests/` changed, so no pytest file applies.
- `CI=true npx playwright test` (full suite; port 4377 through an uncommitted config
  override, deleted afterwards): **448 passed, 4 failed, 1 skipped**. The failures, each
  rerun alone with `--workers=2`:
  - `members.spec` "cards by default..." (hydration wait under load) and `mobile.spec`
    380px `/congress`, `/federal` (30 s test timeout): **load timeouts**. They pass alone
    (members + compare + drilldown: 32 passed; members + mobile + a11y: 97 passed).
  - `a11y (light): /federal` ("Target page, context or browser has been closed" under the
    full run): **load**. Alone, both themes pass in 27.9 s.
  - Seen once in the reruns, `a11y (light): /` color-contrast on `.ui-outcome-tint`
    (`#217e44` on `#e7f3ea`, 4.45): **real, but not WP-7's**. Axe samples the feed story
    while WP-4's `.fs { animation: fd-in }` fade is still running; `#217e44` is the
    token `#1a7a3e` at about 0.97 opacity over the canvas (every channel gives 0.031),
    about three-quarters of the way through the 240 ms `fd-in`. It fails about 3 times in 4 when repeated
    alone and passed in both full runs. No WP-7 rule touches the homepage.
- Lighthouse: **not run** (the session's instruction). The /federal ≥ 0.90 criterion is
  therefore unverified. Budget measures taken: one set of rows; lazy portraits with
  explicit size; `content-visibility: auto` with a card-sized `contain-intrinsic-size`;
  no per-row control in the static HTML. Cost: about 2,000 more elements (14,042 now;
  three per row), and the page is 1.15 MB raw, 121 KB gzipped.

After review, a second commit stopped hydration from dropping `data-pd-view` (no flash on
`?view=table`) and placed the metric lines full width in the JavaScript-off card view.
Rebuilt: `13417 page(s) built`; `test:grade-labels`, `test:flag-off` and `test:contract`
OK. `members`, `compare`, `drilldown`, `mobile` and `widths` specs with `--workers=2`:
**294 passed**.

## Screenshots
`docs/design/v4/wp-7/`: `/federal` (cards), `/federal?view=table`, `/compare?m=A000055&m=A000382`.
Each is shot at 375, 430, 768, 1024, 1440 and 1920 px in light and dark, plus the full
page at 375 and 1440 in light. The full-page shots show blank space below the first
screens because `content-visibility: auto` leaves unrendered rows empty in a capture
that does not scroll. Every row renders when scrolled to. `federal-att-dist-*` shows the
foot of the page (definitions, chart, topics line).

## New visible strings
Politicians · "640 members of the House and Senate in the 118th–119th Congresses · 538 in
office on Dec 16, 2026" · Search by name, state or district · "e.g. Smith, Ohio, OH or
GA-3" · State · All states · View · Cards · Table · In office · All · Current · Former ·
Congress · Both · 118th 2023–2024 · 119th 2025–2026 · More filters · "More filters (N on)" ·
Fewer filters · Clear filters · Copy link to this view · Link copied. · "Copy did not work
here; the address bar holds this view's link." · Sort by · Last vote · "Former member ·
served until <date>" · "<seat> · House/Senate" · attendance · "Last recorded vote <date>" ·
No recorded vote · Compare (card button) · "Non-voting delegates are listed but not
graded on attendance: they cannot vote on final passage." · "Portraits (618 of 640
members): official photographs, U.S. Government Publishing Office. Public domain. Source:
unitedstates/images. Members without a portrait in that collection show their initials." ·
the three definitions: Last vote, Non-voting delegates, Current and former · "AK At-Large" ·
/compare: Politicians / Compare · Compare politicians · "Two to four members side by side.
Every measure is drawn on one shared axis with its range stated; attendance is measured
within each member's own chamber." · Copy link to this comparison · "Portraits: official
photographs, U.S. Government Publishing Office. Public domain. Source: unitedstates/images." ·
"the politician directory" (noscript link text). Nothing evaluative; no new grade, cutoff
or label.

## Requests to other owners
- **WP-14:** add the `/federal` parameters `state`, `status`, `congress`, `view` to the
  final contract baseline (`check-contract.mjs` already reads them from
  `MemberBrowser.tsx`). Run Lighthouse on `/federal` and `/compare` before merge. Keep
  `/federal` in the a11y run's slowest set (about 14k nodes now).
- **WP-4:** `home-feed.css` `.fs { animation: fd-in }` makes `a11y (light): /` fail
  intermittently: axe reads the outcome label as `#217e44`, which is `#1a7a3e` at about
  0.97 opacity, three-quarters of the way through the fade. Either drop the fade on load, or
  start it only on filter changes.
- **WP-8:** the member breadcrumb still says "Members" (WP-1's note). The directory is now
  "Politicians". `drilldown.spec.ts` passes unchanged against the card view.
- **WP-13:** the 404 page and `reference.spec.ts:147` still call `/federal` "Members".
  `threat-model.astro:34` says "On the members explorer"; it is now "the politician
  directory".
- **WP-1:** `bridge.css` holds only WP-13's rule now.

## Not done
- Policy-area filter: not offered. Policy area is not a member attribute in the record
  (§3.2 §8).
- Lighthouse not run (above). Address lookup is not part of this package.
- "Recent activity" is the date of the last recorded vote only (owner question WP7-4).
- Owner questions: `owner-questions-2026-12-17.md` Part 7 (WP7-1 to WP7-4), each with
  the default taken.
