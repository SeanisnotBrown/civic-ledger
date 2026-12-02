# P10 increment (c): member directory, member page, compare

Branch `p10-design`, worktree `../Civic-Ledger-p10`. Direction: **Newsroom**. Increments
(a) and (b) approved by the owner (2026-12-01, 2026-12-02).

## For the owner (three minutes)

Three pages changed: the members list (`/federal`), every member page, and `/compare`.
No underlying value, grade, bar, link address or ratified sentence changed.

**The members list** now reads top to bottom: the title, then search and filters, then
the list, then the attendance chart (moved from the top to the bottom, its explanation
now behind "How to read this chart"). On a phone each row shows the name and seat on the
left and **the grade and attendance on the right**, with nothing cut off; the other
measures open for the whole list with one button, "Show every measure". Four fixes you
asked for:

- **Typing a state's full name works.** "Ohio" or "Mississippi" now finds that state's
  members (before: nothing). "OH" still works.
- **Your place is kept.** Adding someone to Compare, removing them, or opening a member
  and pressing Back keeps your search, filters, sort, Compare picks and scroll position.
- **A letter beside a rate now explains itself.** Ezell (97.01%, B) and Thompson
  (96.75%, C) both used to read "97%". Now they read **97% and 96.8%**, and a line under
  the list says where each grade's bar is ("**B** 97% to under 99%, **C** 95% to under
  97%…"), read from the grading data, with the link to how attendance is graded. The rule
  is: show the fewest decimals that keep the printed rate on the same side of the bar as
  the letter. Most members still show a whole number.
- **The grade shows on a phone** (it used to sit off the right edge).

**The member page** opens with one header: photo, name, party and seat, years in office,
"Compare with someone" and "Official record", and beside it (below it on a phone) the
Attendance grade: the letter, the rate, the label, the eligible-vote count, the rank, and
"Grade B covers 97% to under 99%. How attendance is graded". Three links under the header
jump to Grades, Priorities and work, and Activity. Per your P10-Q2 ruling, the four "Not
yet graded" cards and the "five categories are planned" sentences no longer show on the
public page (they are kept in the code, shown only in the review build). The stated
priorities box keeps every sentence; only its styling changed. The member's marker in the
attendance chart is a stronger black line with the name boxed above the dots, not on them.
Every timeline row (votes, bill actions, statements) now reads the same way: how they
voted and the date, then the title, then the official text, then the record links.

**Compare** stacks one summary per member on a phone (it used to squeeze them side by side
and scroll sideways at 320 px). Each measure lists every member's name beside their value.

**Two choices for you** (pictures below):

1. **The vote graph: dots or bars (AES-16).** Today's graph draws one dot per 10 votes,
   which wrap onto many lines for a long-serving member. The proposal draws four bars of
   the same width scale with the same counts and percentages. Both are shown together
   in the review build.
2. **The planned-categories layout (AES-14).** The overnight preview from 2026-11-26
   folded the planned categories and the priorities box into two closed bars after the
   bills. This increment does something different (details under "How this differs from
   the preview"): flag off, the planned categories are simply not on the public page (your
   P10-Q2), and the priorities box stays where it was, restyled.

What to open:

| | Phone (390 px) | Desktop (1440 px) |
|---|---|---|
| Members list | [after](after-federal-390.png) · [before](../00-before/before-federal-390.png) | [after](after-federal-1440.png) · [before](../00-before/before-federal-1440.png) |
| Members list, searched "mississippi" | [after](after-federal-q-mississippi-390.png) | [after](after-federal-q-mississippi-1440.png) |
| House member | [after](after-m-A000055-1-390.png) · [before](../00-before/before-member-house-390.png) | [after](after-m-A000055-1-1440.png) · [before](../00-before/before-member-house-1440.png) |
| Senate member | [after](after-m-A000382-1-390.png) · [before](../00-before/before-member-senate-390.png) | [after](after-m-A000382-1-1440.png) · [before](../00-before/before-member-senate-1440.png) |
| Delegate | [after](after-m-G000582-1-390.png) · [before](../00-before/before-member-delegate-390.png) | [after](after-m-G000582-1-1440.png) · [before](../00-before/before-member-delegate-1440.png) |
| Second timeline page | [after](after-m-A000055-2-390.png) | [after](after-m-A000055-2-1440.png) |
| Compare, Ezell and Thompson | [after](after-compare-m-E000235-m-T000193-390.png) · [before](../00-before/before-compare-390.png) | [after](after-compare-m-E000235-m-T000193-1440.png) · [before](../00-before/before-compare-1440.png) |
| Review build (outlines for Phases 4 and 6) | [member](flag-on-m-A000055-1-390.png) · [list](flag-on-federal-390.png) · [compare](flag-on-compare-m-E000235-m-T000193-390.png) | [member](flag-on-m-A000055-1-1440.png) · [list](flag-on-federal-1440.png) · [compare](flag-on-compare-m-E000235-m-T000193-1440.png) |
| The vote graph, both forms | [dots and bars](dot-graph-both-390.png) | [dots and bars](dot-graph-both-1440.png) |

## Pages, files, and what changed

All paths under `site/src/` unless noted. Every file is on the prompt's "May touch" list.

| Page | Files | Change |
|---|---|---|
| `/federal` | `pages/federal/index.astro`, `components/MemberBrowser.tsx`, `lib/columns.ts`, `components/charts/Histogram.astro`, `components/charts/BandLegend.astro` | AES-10 order; D6 phone rows (CSS grid over the same 639 rows, one list-level toggle, all measures with JavaScript off); AES-12 quieter table; AES-13 histogram; D1 search text; D2 saved view; D3 rate and bars line; flag-on "Overall" column outline. |
| `/m/<id>/<page>` | `pages/m/[member]/[page].astro`, `components/VoteRow.astro`, `components/ActionRow.astro`, `components/StatementCard.astro` (styling only), `components/charts/DotStrip.astro`, `components/charts/PartySideGraph.astro`, new `components/charts/PartySideBars.astro` | AES-15 header; D3; section links; P10-Q2 guard; Phase 4 outlines (overall grade, Consistency verdict, five-category card with Consistency first, weight sliders); priorities restyle; AES-16 both forms (review build only); AES-17; AES-29 row pattern; Phase 6 outlines (context sentence, outreach entry, logged absence result). |
| `/compare` | `pages/compare.astro`, `components/Compare.tsx` | AES-30 stacked summaries and per-measure blocks; D3 (bars passed in the data blob); Phase 4 outlines. |
| shared | `lib/display.ts`, `styles/global.css` | D3 rule (`rateBesideGrade`, `gradeRange`) in one place; the (a) "bridge" rules for the old explorer and compare colours removed (no longer used). |

Nothing under `data/`, `ingest/`, `curation/`, `tests/`, the Mississippi pages, the feeds,
`atom.ts`, `actions.ts`, `motions.ts`, `topicFeed.ts`, or the Lighthouse thresholds. No new
dependency. Every route, anchor, query parameter and feed is unchanged
(`test:p10-contract` green).

## The four defects

### D1: full state names

- **Reproduced** on the (b) build: `/federal`, type "ohio" → 0 rows; "mississippi" → 0
  rows. Cause: each row's search text was the name plus the two-letter code.
- **Fix:** the row's `data-search` adds the full name from `lib/states.ts`
  (`STATE_NAME`). No other change to search.
- **Test** (`e2e/members.spec.ts`, "D1"): for Ohio and Mississippi, the full name shows
  exactly the rows whose printed seat is in that state, and the code still finds every
  one of them.
- **Known limit, not changed:** search matches anywhere in the text, so "Virginia" also
  finds West Virginia and "Kansas" finds Arkansas. Same as names today ("Ann" finds
  "Joanna").

### D2: search kept across Compare and Back

- **Tried, did not reproduce as described:** on the (b) build I typed a search, picked a
  chamber, sorted, added a member to Compare, removed them, opened Compare and came
  Back, and typed before the list was ready. The search text and filters survived every
  time (they are already in the address).
- **What did reproduce:** coming Back from a member page lost the **scroll position**
  (1,231 px → 967 px: the list rebuilt under the reader) and **the Compare picks** (all
  cleared).
- **Fix** (`MemberBrowser.tsx`): the list stores the picks, set-asides, the "Show every
  measure" choice and the row at the top of the screen in this page's own browser-history
  entry (`history.state`), when the picks change, when scrolling stops, and when the page
  is left. On Back it re-applies them, then scrolls that row back to the same place,
  re-measuring for a few frames (rows off screen have an estimated height until drawn).
  Nothing is stored on the device beyond the browser's own history entry, and nothing is
  added to the address.
- **Tests** ("D2"): add and remove keep search, chamber, sort, row count and scroll (±2
  px); Back from a member page restores search, party filter, sort, the Compare pick, and
  the row's position (±40 px).

### D3: why a grade is the grade

- **Reproduced:** `/compare?m=E000235&m=T000193` showed "97%" B and "97%" C; the same on
  both member headers and both directory rows.
- **Fix:** one rule in `lib/display.ts`: `rateBesideGrade(value, bars)` prints the fewest
  decimals (0 to 3) that keep the printed rate in the same grade as the letter;
  `gradeRange(grade, bars)` writes that grade's range. The bars come from
  `data/grades/attendance.json` (`bands`), never typed. Used by the directory cell
  (`columns.ts`, which also feeds compare), the member header, and compare.
  Ezell now reads 97%, Thompson 96.8%.
- **Tests** ("D3", pair found from the data by `gradeBoundaryPair()` in
  `e2e/fixtures.ts`, so it never goes stale): on compare, both member headers and the
  directory row, the printed rate falls under the letter shown, the two rates differ,
  and "Grade X covers …" plus the `/methods#grade-attendance` link are present.

### D6: the grade on a phone

- **Reproduced:** at 390 px the explorer was a sideways-scrolling table; the Grade column
  started past the right edge (see `../00-before/before-federal-390.png`).
- **Fix:** below 768 px the same rows are re-laid with CSS grid: name and seat left,
  grade and attendance right, secondary measures hidden until "Show every measure"
  (one button for the whole list, not per row). The compare and set-aside buttons keep
  their reserved gutters, so hydration adds no layout shift. No second copy of the rows.
  With JavaScript off, a phone shows every measure.
- **Tests** ("D6"): at 320 and 390 px, name, grade and attendance sit inside the screen
  for the first 12 rows, and no sideways scroll; the button shows and hides the other
  measures; JavaScript off shows them all.

## Four-width result (320, 390, 768, 1440 px, flag off)

`e2e/widths.spec.ts` passes at all four widths for `/federal`, the House, Senate and
delegate member pages, and `/compare` bare and with two members. One fix was needed on
the way: at 320 px the member header was 6 px too wide (photo plus the "Compare with
someone" button); under 400 px the photo is now 72 × 88 px and the button label may wrap.

## Every new or changed visible string (proposals)

None of these is evaluative; each is a label, a pointer or a range read from data. All
are proposals until you approve them.

**Members list**
- Search placeholder: "e.g. Smith, Ohio or OH" (was "e.g. Smith or OH").
- Phone button: "Show every measure" / "Show fewer measures".
- Line under the controls: "Attendance grade bars:" then each grade and its range, e.g.
  "**B** 97% to under 99%", then the links "How attendance is graded" and "The chart of
  every graded member".
- Range forms (made by `gradeRange` from the data): "99% or higher", "97% to under 99%",
  "under 90%".
- Disclosure title: "How to read this chart".
- Chart explanation: "filter the list **above**" (was "below"; the chart moved under the
  list).
- Chart description for screen readers: "Attendance of N graded members, in 20 ranges of
  2.5 points from 50% to 100%, plus one bar for exactly 100%. The counts by grade are
  listed below the chart."

**Member page**
- "Grade B covers 97% to under 99%." followed by the link "How attendance is graded".
- Section links (screen-reader name "On this page"): "Grades", "Priorities and work",
  "Activity" (the existing section headings).

**Compare**
- "Grade B covers 97% to under 99%." and "How attendance is graded", as above.

**Review build only (flag on; never on the public site)**
- Outline labels: "Overall" (list column), "Overall grade", "Consistency verdict",
  "Weight sliders", "Context sentence", "Logged result on this absence", "Outreach entry:
  date sent, status", "Overall grade, each member", "Five categories, each member
  (Consistency first)".
- Graph labels: "Review build · today's form (dots)" and "Review build · proposed form
  (AES-16, fixed-width bars, same counts)".

## Tests

Added:
- `e2e/members.spec.ts` (new): D1 (2), D2 (2), D3 (2), D6 (4), section links, the vote
  row order, and "flag off, no planned-category copy and no outline on the member page".
- `e2e/fixtures.ts`: `gradeBoundaryPair()`, two members on either side of a grade bar at
  the same whole percent, with the bars, from `data/grades/attendance.json`.

Edited:
- `e2e/widths.spec.ts`: `WIDTH_PAGES` now includes `/compare` (bare) and `/compare` with
  two members (`compareIds()`), replacing the increment (a) exclusion of `/compare`. Its
  comment updated. No assertion changed.

No existing assertion was removed or weakened, and no selector in an existing spec had to
change: every hook the prompt lists is still there (`#member-list`, `#mb-compare`,
`button[data-act]`, `[data-chip]`, `[data-activity-list]`, `[data-clamp]`,
`[data-grade-label]`, `data-priorities-*`, and the visible strings the specs match).

## AES items

- **AES-10** (directory order): done. Title, search and filters, results, then the chart
  with its explanation behind a disclosure. `/federal?grade=A&sort=grade` still works
  (drilldown spec).
- **AES-11** (phone rows): done, see D6.
- **AES-12** (quieter desktop table): done. Name, grade letter (in its grade colour
  square) and attendance carry the weight; other measures lighter; compare and set-aside
  in their own cells.
- **AES-13** (histogram on a phone): done. Under 640 px the bar counts and minor ticks
  hide (50, 90 and 100 stay); the legend is two compact columns with 44 px links. Same
  bins and scale.
- **AES-14** (planned items after the record): see "How this differs from the preview".
  Your call.
- **AES-15** (balanced header): done.
- **AES-16** (bars instead of wrapping dots): both forms built; the public site keeps the
  dots until you choose. The bars use the same counts, percentages, labels and the
  `/methods#party-majority` link.
- **AES-17** (attendance marker): done. A 22 px label band above the dots, a 3 px ink
  marker, the name boxed in the band (never on the dense region), lighter dots, minor
  ticks hidden on a phone.
- **AES-29** (one row pattern): done on vote, bill-action and statement rows. Kept
  exactly: the per-position line and the motion meaning line, the amendment author line,
  "No explanation on record.", both filters, 50-row chunks inside 300-row pages, the page
  numbers, the title clamp.
- **AES-30** (compare on a phone): done. Summaries stack; each measure repeats every
  member's name beside the value; no sideways scroll at 320 px.

## How this differs from the `p3-aes-14-29-preview`

- **Planned categories:** the preview folded them into a closed "Not yet graded" bar after
  the bills. Here, per your P10-Q2 ruling, they are off the public page and appear only
  in the review build, as outlines, with Consistency the most prominent (ruling 5).
- **Stated priorities:** the preview moved the box into a closed bar after the bills and
  dropped its heading. Here it stays in place under "Priorities and work", open, with its
  heading (`#prio-h`) and every sentence; only the styling changed.
- **Bill-action rows:** the preview added each bill's official title, which repeated long
  titles on consecutive rows. Here the title line is the bill's label (e.g. "H.R. 1013
  (119th)") linked to the bill; no official title added. Say if you want the title.
- **"Show the full title":** unchanged wording and look (the preview recoloured it and
  added "Show the full action" on the home page band, which is not in this increment).

## Acceptance (flag-off build, from the worktree root)

All on the final build (2026-12-02), flag off unless noted.

1. `uv run ruff check .`: **pass** ("All checks passed!").
2. `cd site && npm run build`: **pass** (13,193 pages).
3. `uv run checks` on the fresh `site/dist`: **pass** ("ALL CHECKS PASSED").
4. In `site/`, all twelve **pass**: `test:links` (7,237 vote and bill pages cite their
   source), `test:file-count` (16,574 files, limit 20,000), `test:metrics-sections`,
   `test:grade-labels`, `test:feed-ids` (100,381 entries, no duplicates),
   `test:action-rows`, `test:motions` (3,555 of 3,555), `test:priorities` (639 member
   pages, all showing the empty state), `test:senate-notice`, `test:ms-date`,
   `test:flag-off` (no outline, no gated route), `test:p10-contract` (15 routes, 21 page
   types, 70 anchors, 7 feed patterns, `/federal` and `/compare` parameters).
5. `npx playwright test`: **201 passed, 1 skipped** (the existing serving-note case that
   needs a projected-end appointee; none in this dataset). Includes the new D1, D2, D3
   and D6 tests and the widths spec with `/federal`, House, Senate and delegate member
   pages, and `/compare` with two members.
6. `npm run test:lighthouse`: **pass**, every configured URL at or above 0.90 (median of
   3 runs, performance / accessibility): `/` 1.00 / 1.00; `/federal` 0.99 / 0.96 on the
   first run, then **0.99 / 1.00** after the fix below; `/m/A000055/1` 1.00 / 1.00;
   `/states`, `/v/…`, `/b/…`, `/ms`, `/ms/m/…` 1.00 / 1.00; `/methods` 1.00 / 0.96.
   Heaviest member pages, measured separately with `lhci collect` (the two largest
   `dist/m/*/1/index.html`, about 540 KB each): `/m/K000388/1` **1.00 / 1.00**,
   `/m/E000071/1` **1.00 / 1.00**. The one fix: the two links in the new grade-bars line
   on `/federal` were too close together as tap targets; each is now a 32 px tall target.
   `/methods` (0.96, small member links in its table) is not in this increment; carried.
   These are local figures; CI runners are slower, so `/federal` may score lower there.
7. The five pytest files: **176 passed, 1 skipped**.
8. Flag-on build (`PUBLIC_FUTURE_SLOTS=on npx astro build --outDir dist-flag-on`):
   **pass**. Outlines present (`/federal` 647, each member page 19, `/compare` 9) and
   **axe-clean (WCAG 2 A/AA, 0 violations)** on `/federal`, the House, Senate and
   delegate member pages, and `/compare` with two members, at 390 and 1440 px, served
   from `dist-flag-on` on its own port.

## Stopped on

Nothing. Two notes on this machine:
- Preview servers were left listening on port 4321 (PID 34216) and port 4329 (PID 32868).
  4321 is most likely the leftover child of a preview I started and stopped by its
  wrapper PID; 4329 I could not attribute. I left both running; both serve `site/dist` from disk, so the tests and flag-off shots used the current
  build. The first flag-on screenshots came out flag-off because port 4329 was taken;
  they were deleted and retaken on port 4331.
- `/methods` accessibility 0.96 (see item 6) is carried to its increment.

## Open questions for the owner

1. **AES-14: accept this layout, or the preview's closed bars?**
   - This layout: planned categories stay off the public page; priorities stay open in place.
   - The preview's: priorities move into a closed bar after the bills; one more increment of work.
2. **The vote graph: dots (today) or bars (AES-16)?**
   - Dots: no change on the public site.
   - Bars: the review-build bars replace the dots everywhere; same numbers.
3. **The new wording above: approve as written, or change any line?**
   - Approve: it goes public when this increment merges.
   - Change: name the line and the words; it is a one-line edit each.

## Owner answers, 2026-12-02

Sean, about 15:15 CT, through the copilot:

1. **Increment (c): YES.**
2. **AES-14: this increment's layout.** The planned categories stay off the public page and
   the priorities box stays open in place. The `p3-aes-14-29-preview` closed-bar layout is
   not used.
3. **Vote graph (AES-16): BARS.** The fixed-width bars replace the dots on the public site,
   with the same counts, percentages and party-majority rule, and the
   `/methods#party-majority` link stays.
4. **New (c) wording: approved as written** (the list under "Every new or changed visible
   string").

What changed for the bars (commit `P10: (c) owner answers 2026-12-02, vote graph bars`):

- `site/src/components/charts/PartySideBars.astro` is now the public graph on every member
  page (flag off and on). It carries the explanatory note and "The full rule" link that
  the dot graph had. The note drops only the dot-specific clause "One dot is 10 votes;";
  it now begins "The exact count is beside each line." Every other word is unchanged.
- `site/src/components/charts/PartySideGraph.astro` (the dots) is deleted: nothing else on
  the site used it.
- `site/src/pages/m/[member]/[page].astro`: the review-build side-by-side comparison and
  its two labels ("Review build · today's form (dots)", "Review build · proposed form
  (AES-16, fixed-width bars, same counts)") are removed, with the now-unused review
  switch.
- Test added to `site/e2e/members.spec.ts`: "the vote graph is four bars whose counts add
  up to the placed votes". On the House member page it checks four bars in the order
  Democratic majority only, both, Republican majority only, against both; each printed
  count and share is `count · count/placed`; each bar is drawn to that share; the four
  counts add up to the placed votes stated in the note; "The full rule" links to
  `/methods#party-majority`; no "One dot is" and no "Review build" text. No existing
  assertion changed. The bars now carry `data-party-sides`, `data-side` and `data-count`
  hooks for the test.
- Screenshots retaken (flag off, 390 and 1440 px): `after-m-A000055-1-*.png` (House) and
  `after-m-A000382-1-*.png` (Senate). The review-build pictures `dot-graph-both-*.png`
  and `flag-on-m-A000055-1-*.png` still show the two forms side by side, as the owner saw
  them when choosing; they are kept as the record of the choice.
- Not asked separately: the bill-action rows stay as built (bill label, no official
  title).
- Checks on the rebuilt flag-off site: ruff pass; banned-words OK; `test:links`,
  `test:flag-off`, `test:p10-contract`, `test:grade-labels`, `test:metrics-sections` pass;
  Playwright `members`, `widths`, `a11y` and `mobile` specs 165 passed; Lighthouse
  `/m/A000055/1` performance 1.00, accessibility 1.00 (median of 3, local).
