# P10 increment (e): methodology, pairing, corrections, privacy, 404

Branch `p10-design`, worktree `../Civic-Ledger-p10`. Direction: **Newsroom**. Increments
(a) to (d) approved by the owner (the last one on 2026-12-03); (e) approved 2026-12-03 (see
"Owner answers, 2026-12-03"). Built 2026-12-03.

## For the owner (three minutes)

Five pages changed in layout and type. **No sentence changed on any of them.** I compared
the text of each page, before and after, word for word (details under "Item 8" below).

- **Methodology (`/methods`)** now has a **section index** ("On this page"). On a phone it
  is one closed line you tap to open; on a desktop it is a column that stays beside the
  text as you scroll. Every section and every item under Metrics, Rankings and Grades is
  in it, and every link that other pages already use to reach this page (`#grades`,
  `#grade-attendance`, `#motions`, `#party-majority`, `#mississippi` and the rest) still
  works. The grade panel and the motion table were restyled to match the rest of the site.
  The grade names and the cutoffs are read from the ratified files, as before.
- **Pairing, Corrections, Privacy and the 404 page** now share **one article layout**: the
  same title size, the same spacing between sections, the same bullet indent, lines kept
  to a comfortable reading width, and a thin rule above the closing note where a page has
  one. The text is larger and easier to read than before (17 px, was 14 to 16 px).
- **The sideways scroll on `/methods` at 390 px (AES-25) is already gone on the live
  site.** It was fixed on 2026-10-08. I checked it first and could not reproduce it, so I
  kept that layout, restyled it, and added tests that keep it from coming back.
- Not public: when the review flag is on, the page shows dashed outlines for the four
  grade categories that have no grade yet, and one for the future fact-check method.
  The public build has none of them.

**What I need from you:** a yes or no on (e), and your answer on the three wording
questions at the bottom.

## What changed, page by page

| Page | File | Change |
|---|---|---|
| `/methods` | `site/src/pages/methods.astro` | Page title and intro on the shared title component. A two-level section index built from the headings that exist (`components/ui/SectionIndex.astro`): a native disclosure on a phone, a sticky column from 1024 px. Section headings use the shared section head. The grade panel is a list: one row per band (label and count, range, bar), stacked on a phone and in four columns from 640 px; the set-aside list is one row per member (two columns from 768 px). Body text 16 px at about 68 characters a line. The motion table keeps its two columns and wraps on a phone. Ids added for the index: `#metrics`, `#rankings`, `#source-list`, `#vote-categories`. Every id that existed is kept. Flag-only: one outline group for the four grade categories without a file yet (Phase 4) and one outline for the fact-check method (Phase 9), each with a matching index entry. |
| `/pairing` | `site/src/pages/pairing.astro` | Shared article layout; sections under the shared section head; intro in the lead style; closing "See also" note under a rule. |
| `/corrections` | `site/src/pages/corrections.astro` | Shared article layout. The log is a list of rows (date and commit on a small line, the subject under it); it is empty today, so only the empty-state sentence shows. |
| `/privacy` | `site/src/pages/privacy.astro` | Shared article layout; the storage list is still rendered from `lib/storageDisclosure.ts`; the link to the threat model sits under the closing rule. |
| 404 | `site/src/pages/404.astro` | Shared article layout; same sentence and same three links. After the owner's answer (below) the second link reads "Members" instead of "federal members"; nothing else changed. |

Also: `components/ui/Article.astro` (new, the shared template), `components/ui/SectionIndex.astro`
(new), `styles/global.css` (additions only: `ui-article*`, `ui-log*`, `mx-*`), and
`e2e/reference.spec.ts` (new). Not touched: `threat-model.astro`, `states/index.astro`,
`storageDisclosure.ts`, `BandLegend.astro`, the contract baseline, anything under `data/`,
`ingest/`, `curation/`, `tests/`.

## AES items, item by item

- **AES-24 (section index): done.** Built from the headings that exist: Grades (and each
  category), Metrics (and each metric), Bills and floor votes, What a vote decided, Where
  the data comes from, Whose majority a member sided with, Rankings & percentiles (and each
  ranking), Sources, Vote categories, Mississippi. The labels are read from the same
  constants and data as the headings, so the index cannot name a section the page lacks.
  Sticky beside the text from 1024 px; an expandable list on a phone. It works with
  JavaScript off (a native disclosure).
- **AES-25 (grade-band panel on a phone): did not reproduce; nothing to fix, restyled and
  guarded.** See the next section.
- **AES-31 (article template): done.** One component, `Article.astro`, with the shared
  title (`PageTitle`), subsection heads (`SectionHead`), the same spacing between
  sections, one list indent, prose capped at 68 characters a line, and a footer divider
  above the closing note. `/pairing` and `/privacy` have a closing note and so a divider;
  `/corrections` and the 404 have none, so no divider is drawn there (a rule with nothing
  under it would double the page footer's own rule).

## AES-25: how I checked, and what I changed

The prompt says that at 390 px the grade-band panel scrolls sideways today. On the build I
started from (`b8fdc2872`, flag off, `site/dist`) it does not.

How I checked, before changing anything: a throwaway script (in `%TEMP%`, outside the
repository, using the installed Playwright) opened `/methods`, `/pairing`, `/corrections`,
`/privacy` and the 404 page at **320, 390, 768 and 1440 px** and compared the page's
`scrollWidth` with its `clientWidth`, also listing any element whose right edge passed the
viewport. Result: **all 20 combinations fit exactly** (for example `/methods` at 390 px:
scrollWidth 390, clientWidth 390; no element past the edge).

Why: the stacked layout was already in the page. `git log` shows commit `348c7f365`
("P2.1: phone layout fixes from the Sol audit", 2026-10-08) added it, and that commit is
part of the `d1b6711be` baseline this branch started from. The old comment in
`methods.astro` says so ("AES-25: no horizontal scroller").

What I changed for it: **nothing was broken, so nothing was fixed.** I kept the stacked
behaviour (label and count on the first line, the range under them, the bar beneath, four
columns from 640 px), moved it from Tailwind arbitrary classes to named classes, and added
tests that fail if it ever scrolls sideways: no band row, set-aside list, or motion table
may scroll sideways at 320 or 390 px; a band stacks in that order at 390 px; each band
shows its ratified label from `data/grades/attendance.json` (one row per band). One side
effect to know about: the set-aside rows are now 44 px tall. `STATUS.md` had carried
`/methods` Lighthouse accessibility at 0.96 because of small member links in this table
(target size); on 2026-12-03 it measures 1.00 (median of 3, every run 1.00).

## Four-width result (320, 390, 768, 1440 px, flag off)

`e2e/widths.spec.ts` already listed `/methods`, `/pairing`, `/corrections`, `/privacy` and
the 404 page (`/p10-no-such-page`); all pass at all four widths, with no sideways scroll
and the header on one row. The scratch script above gave the same answer for those five at
the four widths on the final build, and `e2e/reference.spec.ts` adds the stricter
checks inside `/methods` (band rows, set-aside list and motion table at 320 and 390 px).

## Item 8: no sentence changed

Two checks, both on 2026-12-03:

1. **Rendered text.** I saved the visible text of the five built pages before the work
   and compared it after, one text node at a time. `/pairing`, `/corrections`,
   `/privacy` and the 404 page are **identical** (18, 10, 31 and 8 text nodes).
   `/methods` is **identical** (244 text nodes) once the new index block is left out; the
   index is new copy and is listed below.
2. **`git diff -U0` on the five page files**, with markup and comments stripped, comparing
   the words in removed lines with the words in added lines: for `/pairing`,
   `/corrections`, `/privacy` and the 404 page no word appears in a removed line that is
   not in an added line; the added words are only comments and import lines. For
   `/methods` the removed-only words are the section headings (they moved into one
   constant that both the page and the index read, text identical) and words from an old
   code comment. One line, the motion table's fallback sentence, had its `“` and
   `”` escapes turned into literal quotes by my editor; I put the escapes back, so
   the line matches the original.

## Every new or changed visible string (proposals)

None is evaluative. All are proposals until you approve them.

- **"On this page"**: the label on the phone index button and the accessible name of the
  desktop index. New.
- **Index entries** are the existing headings and the existing metric, ranking and grade
  names, unchanged. (Where a heading is "Rankings & percentiles", the index says the
  same.)
- **Flag-on only, placeholders until the owning phase ratifies its own wording:**
  "Consistency", "Effectiveness", "Bipartisanship", "Responsiveness" (the four grade
  categories without a file, from the ratified list of five) and "Fact-check method"
  (Phase 9). None is in the public build.
- **Applied on the owner's answer (2026-12-03):** the 404 page said "the federal members"
  where the navigation says "Members"; the second link now reads "Members" (see below).
- **Proposal, not applied (owner: fix later, outside Phase 10):** a label for the motion-table row that shows `table_reconsider`
  today: "Motion to table a motion to reconsider".

## Tests

All additions; no assertion deleted or weakened; no existing selector changed.

- New `site/e2e/reference.spec.ts` (17 tests):
  - Every anchor the baseline records for `/methods` is still on the page, once.
  - The sticky index (1440 px) links to each section anchor, and a click lands on it.
  - The phone index starts closed, opens, and links to each section anchor; it also opens
    with JavaScript off.
  - Every link in the index points at an id that exists.
  - At 320 and 390 px no band row, set-aside list or motion table scrolls sideways; a
    band stacks label and count, then range, then bar; the bands carry the ratified
    labels from `data/grades/attendance.json`, one row per band.
  - `/pairing`, `/corrections`, `/privacy` and the 404 page each have one H1 and the
    shared article template with prose no wider than the reading measure; `/pairing` and
    `/privacy` show the divider before the closing note; `/privacy` keeps its link to
    `/threat-model`; the 404 keeps its three links.
- `e2e/widths.spec.ts` needed no edit (the five pages were already in it).

## Acceptance (flag-off build, from the worktree root; all 2026-12-03)

1. `uv run ruff check .`: **pass** ("All checks passed!").
2. `cd site && npm run build`: **pass**, 13,193 pages, flag off, fresh build.
3. `uv run checks`: **pass** ("ALL CHECKS PASSED"): banned_words OK; symmetry OK (vote
   coverage complete, House and Senate); classification OK (3,535 rolls, "other" rate
   0.1132%, limit 5%); integrity OK (Tier-3 guard, disclosure guard, 10/10 House and 10/10
   Senate rolls cross-checked); ms OK (1,725 rolls recompute).
4. In `site/`, all twelve **pass**: `test:links` (7,237 vote and bill pages cite their
   source; 83,288 topic-page rows follow the link rule), `test:file-count` (16,575 files,
   limit 20,000), `test:metrics-sections` (10 metrics, 5 rankings), `test:grade-labels`
   (5 pages scanned, every label ratified), `test:feed-ids` (100,381 entries, no
   duplicates), `test:action-rows` (22,125 rows, none rendered twice), `test:motions`
   (OK), `test:priorities` (OK), `test:senate-notice` (OK), `test:ms-date` (OK),
   `test:flag-off` (13,200 files, no future slot, no gated route), `test:p10-contract`
   (15 routes, 21 page types, 70 anchors, 7 feed patterns; no `/methods` anchor missing).
5. `npx playwright test` (the whole suite): **246 passed, 1 skipped** (the existing
   serving-note case). That is the 222 of the previous increment, plus the 7 breadcrumb
   tests from (d)'s close, plus the 17 new tests in `e2e/reference.spec.ts`. The widths
   spec passes for `/methods`, `/pairing`, `/corrections`, `/privacy` and the 404 page at
   320, 390, 768 and 1440 px.
6. `npm run test:lighthouse`: **pass**, every URL at or above 0.90 (median of 3,
   performance / accessibility): **`/methods` 1.00 / 1.00** (it was 0.96 for
   accessibility; see AES-25 above), `/` 1.00 / 1.00, `/federal` 0.99 / 1.00, `/states`
   1.00 / 1.00, `/m/A000055/1` 1.00 / 1.00, `/v/h-118-1-0021` 1.00 / 1.00, `/b/hres5-118`
   1.00 / 1.00, `/ms` 1.00 / 1.00, `/ms/m/ms-12068/1` 1.00 / 1.00. The bar was not
   changed.
7. The five pytest files with `CI=true GITHUB_ACTIONS=true`
   (`test_privacy_accuracy.py`, `test_bootstrap.py`, `test_bill_actions_model_v2_11.py`,
   `test_events_v2_11.py`, `test_press_render.py`): **pass**, 176 passed, 1 skipped, 18 min
   49 s. `test_privacy_accuracy.py` was also run alone, after the last `/privacy` edit:
   16 passed, 1 skipped.
8. `git diff` on the five pages shows no changed sentence: see "Item 8" above.
9. Flag-on build (`PUBLIC_FUTURE_SLOTS=on npx astro build --outDir dist-flag-on`, the old
   output replaced): **pass**, 13,195 pages. `/methods` shows the two reserved positions:
   Phase 4 (one group of four outlines, "Consistency", "Effectiveness", "Bipartisanship",
   "Responsiveness", with four matching entries in the index) and Phase 9 (one outline,
   "Fact-check method", with one index entry); the flag-off build has none of them. axe
   (WCAG 2 A/AA): **0 violations** on `/methods`, `/pairing`, `/corrections`, `/privacy`
   and the 404 page, at a Pixel 5 viewport and at 1440 px. It ran with a throwaway script in
   `%TEMP%` (outside the repository) that uses the installed Playwright and
   `@axe-core/playwright` and applies the same WCAG 2 A/AA scan as
   `site/e2e/a11y.spec.ts`; no dependency was added.

## Screenshots

22 PNGs in this folder, each reduced to 256 colors (1.1 MB in total), taken 2026-12-03 from
the final build. Long pages are cut to their first 2,400 px (phone) or 1,800 px
(desktop). "Before" pictures are in `../00-before/` (`before-methods-*`, `before-pairing-*`,
`before-corrections-*`, `before-privacy-*`, `before-not-found-*`). The whole-page pictures
come from `site/scripts/p10-shoot.mjs`; the section pictures (grade panel, motion table,
open phone index, flag-on outlines) come from a throwaway script in `%TEMP%` that drives
the same preview server.

| Page | 390 px | 1440 px |
|---|---|---|
| `/methods`, top | [after](after-methods-390.png) | [after](after-methods-1440.png) |
| `/methods`, the grade-band panel | [after](after-methods-grade-panel-390.png) | [after](after-methods-grade-panel-1440.png) |
| `/methods`, the motion table | [after](after-methods-motion-table-390.png) | [after](after-methods-motion-table-1440.png) |
| `/methods`, the index open on a phone | [after](after-methods-index-open-390.png) | (the desktop index is in the top picture) |
| `/pairing` | [after](after-pairing-390.png) | [after](after-pairing-1440.png) |
| `/corrections` | [after](after-corrections-390.png) | [after](after-corrections-1440.png) |
| `/privacy` | [after](after-privacy-390.png) | [after](after-privacy-1440.png) |
| 404 | [after](after-404-390.png) | [after](after-404-1440.png) |
| Review build (flag on), `/methods` top | [flag-on](flag-on-methods-390.png) | [flag-on](flag-on-methods-1440.png) |
| Review build, the Phase 4 outlines | [flag-on](flag-on-methods-phase4-390.png) | [flag-on](flag-on-methods-phase4-1440.png) |
| Review build, the Phase 9 outline | [flag-on](flag-on-methods-phase9-390.png) | [flag-on](flag-on-methods-phase9-1440.png) |
| Review build, the index open on a phone | [flag-on](flag-on-methods-index-open-390.png) | |

The flag-on pictures are for review only (the flag-on build is never deployed).
`/corrections` shows the empty-state sentence because the log is empty today, so the log
rows are not pictured.

## Stopped on

Nothing blocks (e). One thing seen in the pictures and not changed (it is a word, and
every sentence on these pages stays as it was): the first row of the motion table on
`/methods` is labelled `table_reconsider`, the internal key, because the page's label list
has no entry for it. It was the same on the live site before this increment (it is in the
"before" text). Raised as question 3.

## Owner answers, 2026-12-03

Sean, about 14:30 CT, through the copilot (his own picks):

1. **Increment (e), the reference pages: YES.**
2. **"On this page" (the /methods index heading): APPROVED as written.**
3. **The 404: change "the federal members" to "Members"**, so it matches the navigation.
   This is the only sentence change in (e), and it is on the 404 page only. Built the same
   day in `site/src/pages/404.astro`:
   - Before: `That page isn’t here. Try the home page, the federal members, or the methodology.`
   - After: `That page isn’t here. Try the home page, the Members, or the methodology.`
   - Only the words inside the second link changed; the link (`/federal`), the other two
     links and the rest of the sentence are exactly as before. "Members" is capitalised
     because it is the navigation's own label; no article or other word needed to change.
4. **The motion table row that shows the internal key `table_reconsider`: fix later,
   outside Phase 10.** `motions.ts` and the motion table were not touched. Carried in
   `STATUS.md`. My proposed label, **not ratified**: "Motion to table a motion to
   reconsider".

**Test edit.** One expected string, no assertion weakened: in `site/e2e/reference.spec.ts`,
the test "the 404 keeps its three links" looked for the link text "federal members"; it now
looks for "Members" (the same link, `/federal`, still must be on the page exactly once).
No other test, check or script matched the old 404 text (searched `site/e2e`,
`site/scripts`, `tests`, `ingest` and the contract baseline).

**Screenshots retaken (flag off, 256 colors, same options):** `after-404-390.png` and
`after-404-1440.png`. The "Item 8" result above (no sentence changed) was true when it was
run; the 404 change above is the owner's and is the only difference since.

**Checks after the change (2026-12-03, flag-off rebuild):** `uv run ruff check .` clean; build 13,193 pages;
`test:links`, `test:flag-off`, `test:p10-contract` (70 anchors, none missing) and
`test:file-count` (16,575 files) pass; `npx playwright test e2e/reference.spec.ts
e2e/widths.spec.ts` 134 passed (no other spec touches the 404). The rendered text of the five
pages, compared with the original, differs in exactly one text node: the 404's "federal
members" became "Members". The full acceptance list of the previous section was not re-run;
the change is one word inside one link and the build above is otherwise unchanged.

## Open questions for the owner (all answered 2026-12-03; see above)

1. **The new wording: "On this page", and the flag-only outline names above. Approve as
   written, or change a line?**
   - Approve: "On this page" goes public when (e) merges; the outline names stay hidden.
   - Change: name the line and the words; each is a one-line edit.
2. **The 404 says "federal members" where the navigation says "Members". Change it?**
   - Change to "Members": the two agree; it is one word on a published page.
   - Leave: nothing changes, and the 404 keeps its old wording.
3. **The motion table's first row shows `table_reconsider` where every other row has a
   plain name. Give it one?** My proposal: "Motion to table a motion to reconsider",
   matching the style of the other rows.
   - Add the label: the row reads like the rest; it is one new label on a published page,
     and the owner approves the words.
   - Leave: the row keeps showing the internal key, as it does on the live site today.
