# P10 increment (f): Rankings and the gated slots — DRAFT (part 1 of 3, acceptance pending)

Status, 2026-12-03: **part 1 built** (Rankings, the Phase 4 slots, the Phase 11 check).
Part 2 builds the Phase 5–9 slots, the gated pages, `/p10-preview` and `slots.md`.
Part 3 runs the full acceptance, takes the screenshots and finishes this README.
Nothing here is approved. Every choice marked **YOUR CALL** is a proposal.

## For the owner, in plain words

- **Rankings page (`/rankings`).** One page with six views: Overall, then the five
  categories in your order. Only Attendance has data today, so only that view has
  lists. The other five say plainly that there is no grade yet. You can narrow the
  lists by chamber, party and state, all on the one page.
- **The House and the Senate are always ranked separately.** Ranks and ties come
  straight from the published ranking file. A filter hides rows. It never changes
  anyone's rank.
- **The report card on the member page** now has its pieces: the overall grade (none
  yet), the Consistency count line (none yet), five category cards with Consistency
  first and largest, and the weight sliders. Attendance is the one real card, and it
  opens to its math.
- **Directory, Compare and Methodology** each got their Phase 4 piece in the place
  saved for it. Each shows its "no grade yet" state.
- **None of this is on the public site.** It all appears only in the review build. The
  public build was checked file by file against the one from before this work: no
  page changed.

## What part 1 built

| Phase | Component | File | Placed in | State in a flag-on build today |
|---|---|---|---|---|
| 4 | Rankings page | `site/src/pages/rankings/[...slug].astro` | `/rankings` (stub from (a)) | Attendance real; Overall + 4 categories no-data |
| 4 | Overall grade, large | `site/src/components/slots/OverallGrade.astro` | member page `mp-slot-overall` | no-data |
| 4 | Verdict line, §2 factual count | `site/src/components/slots/VerdictLine.astro` | member page `mp-slot-verdict` | no-data |
| 4 | Category card (graded / exception / held / none; opens to its math) | `site/src/components/slots/CategoryCard.astro` | member page `mp-cats` + the Consistency lead slot | Consistency held; Attendance real with math; other 3 none |
| 4 | Weight sliders + reset (inert) | `site/src/components/slots/WeightSliders.astro` | member page `mp-slot-sliders` | no-data (no defaults in `thresholds.yaml`) |
| 4 | Directory row cell | `site/src/components/slots/GradeRowCell.astro` | `/federal` `c-p4` column | no-data ("—") |
| 4 | Compare rows | `site/src/components/slots/CompareGrades.astro` | `/compare`, the two reserved slots (overall; categories) | no-data |
| 4 | One section per category on `/methods` | `site/src/components/slots/MethodsCategory.astro` | `/methods` Grades section (the (e) slot); index items now link to them | no-data |
| 4 | Shared category names and measure lines | `site/src/components/slots/categories.ts` | imported by the above | — |
| 11 | States nav item → `/states` | `site/src/components/Layout.astro` (built in (a)) | header, wide nav and menu | verified present in the flag-on build; nothing edited |

Other edits: `site/src/components/ui/SectionIndex.astro` (a reserved index item may carry a
link), `site/src/styles/global.css` (additions only: `.sl-*`, `.rk-*`).

Every component takes its grade words, counts, weights and bars as **properties**. No
weight, bar, grade label or odds figure is written in site code. Sample values will exist
only on `/p10-preview` (part 2).

### The rescale-to-100 note
`OverallGrade` shows "Computed from N of 5 categories (…), with their weights rescaled
to add up to 100." whenever it is given a grade computed from fewer than five
categories (§2 "Consistency timing"). No real page shows it today, because no overall
grade exists and the note would be false (rule 0). It will appear filled on
`/p10-preview`.

### The Attendance card on the member page
- **Flag off (public): unchanged.** The page keeps its "Graded above" card.
- **Flag on:** the same place shows the new card with the real grade.
  - It has a "Show the math" disclosure: formula, inputs (votes cast, votes eligible),
    denominator, and the covered set (members graded, formula version).
  - A delegate's card shows the existing delegate sentence. A member under another
    exception shows the ratified exception label.

## Flag-off comparison (acceptance item 3)

- **Baseline:** a flag-off build of HEAD `bde355d41`, made before any edit.
  - Manifest: `%TEMP%\p10f\dist-before.json` (script `%TEMP%\p10f\manifest.mjs`).
  - It lists every file in `site/dist` with a SHA-256 of its content.
  - Hashed asset names (`/_astro/<name>.<hash>.<ext>`) are normalized in paths and
    inside file content.
- **After the part 1 edits** (final build, see below):
  - 16,575 files before and 16,575 after.
  - **One difference:** the content of the shared stylesheet `_astro/_slug_.[hash].css`,
    which carries the additions to `global.css`. That is allowed: it is a hashed asset's
    content.
  - **Zero other differences:** every HTML, XML, JSON and script file is byte-identical
    once the asset name is normalized.
- **Problem found and fixed on the way:** a code comment placed between two elements
  in `/methods` added one space to the public HTML. It moved into the frontmatter; the
  page is now identical.

## YOUR CALL — Rankings (proposals, not decided)

| # | Question | Built as (proposal) | Other options, each with its consequence |
|---|---|---|---|
| R1 | How many members each list shows | **10**, plus everyone tied with the 10th | 5: shorter lists, more ties cut off at the edge (shown in full anyway) · 20: fuller picture, twice as long on a phone · whole list: no top/bottom at all, 512 House rows |
| R2 | A tie across the cut-off | **Keep everyone who shares the edge rank** (the House "highest" list shows 16 today: 16 members tie at rank 1) | Cut at exactly 10, by name: a new tie-break the data does not make (not recommended) · show 10 and add "and 6 more share rank 1": shorter, but hides names |
| R3 | The two list headings | **"Highest attendance" / "Lowest attendance"** (per view: "Highest <category>") | "Top 10" / "Bottom 10": shorter, and the count moves into the heading · "Best" / "Worst": an evaluative word, needs your ratification · "Most votes cast" / "Fewest votes cast": exact for Attendance only |
| R4 | Filters | **Chamber** (both side by side by default, or one), **party**, **state** | Drop state: simpler, but no "my state's members" view · add "serving now": hides former members (see R7) |
| R5 | Default view | **Attendance** while it is the only one with data | Overall: the page opens on an empty state until Phase 4 ships |
| R6 | The bottom list's order | **Lowest first** (rank 512, then 511…) | Rank order (503…512): the lowest name sits at the end of the list |
| R7 | Former members | **Shown, as the ranking file ranks them** (the file covers the 118th–119th Congresses; the Senate's lowest today is a member who is no longer serving) | Add a "serving now" filter: one more control · leave former members out: needs a rule the data does not have yet |
| R8 | Two members ranked by the file but under a grade exception (`B001328`, `W000832`: "Too few votes to grade", both rank 1 at 100%) | **Shown at the rank the file gives, with "Too few votes to grade" beside the name** (the member page already shows each of them as "1st of 512 in the House" beside that label) | Leave them out of the lists but list them under "Not ranked" with their rank: matches "exceptions are not ranked" more strictly · leave them out entirely: the lists hide two people the file ranks |

**Not ranked.** Each chamber ends with a "Not ranked" list: the 8 House delegates
("Non-voting delegate", the same words as the reason list on `/methods`) and one
senator with no eligible record ("Too few votes to grade", the data's exception label).
A disclosure under the lists shows the ranking file's own methodology text, word for
word. That text explains the chamber rule, the ties, and why delegates are not ranked
on attendance.

## Every new visible string (placeholders until the owning phase ratifies)

**`/rankings`** (flag-only page):

- Lead: "Members ranked on each grade, always within their own chamber. Pick a view, then narrow the list by chamber, party or state."
- View buttons: the §2 names, plus "Overall".
- Filter labels and first options: "Chamber", "Party", "State", "Both, ranked separately", "All parties", "All states". Party names: "Democrat", "Republican", "Independent".
- Filter note: "A filter narrows the list. It never changes a rank: each member keeps their rank in their whole chamber."
- Attendance note: "Ranked by the share of eligible recorded votes cast, within each chamber. Members with the same figure share a rank and are listed by name."
- Counts: "N ranked members" before any filter is applied; "N ranked members match" / "1 ranked member matches" after.
- Row and list labels: "tied", "All, by rank", "Not ranked", "No ranked member matches these filters."
- Disclosure: "How this ranking works, and who is not ranked".
- Empty states: "No overall grade yet, so there is no overall ranking." and "No <Category> grades yet, so there is no <Category> ranking."

**Report card** (member page, flag on):

- "Overall grade" and "No overall grade yet."
- "Consistency" and "No count yet."
- The filled line is §2's: "Voted against N of M stated priorities."
- Card states: "Held", "Not yet graded" (kept from (c)), "Not graded".
- Consistency held note: "Not graded until the site can tell a compromise from a vote against a stated priority, so no member is marked down for a compromise."
  - §5 Phase 4's wording uses a word on the banned list, so it cannot be rendered.
- Card links: "Open the formula" (kept from (c)) and "<Category> on the methodology page".
- Math disclosure: "Show the math", "Formula", "Inputs", "Denominator", "Covered set".
- Attendance math:
  - "Recorded votes cast, divided by the recorded votes they were eligible for, as a percentage."
  - "N recorded votes cast", "N recorded votes they were eligible for", "N eligible recorded votes".
  - "N members graded on attendance (formula version V)".
- Sliders:
  - "Weights" and "Slide to set your own weight for each category. The published default stays shown beside it."
  - "Yours N", "Default N", "Your total N", "Reset to defaults".
  - No-data: "No published default weights yet, so there is nothing to adjust."
- Rescale note: "Computed from N of 5 categories (…), with their weights rescaled to add up to 100."

**Directory:** "—" with "No overall grade yet" for screen readers.

**Compare:**

- "Overall grade, side by side", "Categories, side by side", "Overall grade".
- "Not yet graded".
- "Attendance, the one graded category, is compared above."

**`/methods`:**

- Sections: "Consistency", "Effectiveness", "Bipartisanship" and "Responsiveness", each with its measure line (kept from (c)).
- No-data lines: "No formula published yet." and "No grade bars ratified yet."
- New section ids, flag-on only: `#grade-consistency`, `#grade-effectiveness`, `#grade-bipartisanship`, `#grade-responsiveness` (the `#grade-attendance` pattern). **YOUR CALL**, with route names in part 2.

## Quick checks, part 1 (2026-12-03)

The README's part-3 edit replaces this section with the full acceptance.

- `uv run ruff check .`: All checks passed!
- Flag-off `npm run build`: 13,193 pages; manifest comparison as above.
- `test:flag-off`: OK, 13,200 files. `test:p10-contract`: OK, 70 anchors. `test:grade-labels`: OK. `test:metrics-sections`: OK.
- Flag-on build to `site/dist-flag-on`: 13,195 pages. `check-flag-off --dist dist-flag-on` fails, as designed.
- `npx playwright test e2e/widths.spec.ts`: 117 passed.
- Scratch sanity on the flag-on build, not a committed test:
  - axe WCAG 2 A and AA: 0 violations at 390 and 1440 px on `/rankings`, three member pages (graded, min-service exception, delegate), `/federal`, `/compare` and `/methods`.
  - No sideways scroll at 320, 390, 768 or 1440 px on the same pages.
  - Rankings filters, view switching and the JavaScript-off fallback (all six views stacked, filters hidden) behave as described.

## Test edits

None. No existing assertion or selector changed. Tests for the new behavior go in the
flag-on Playwright config and spec folder (acceptance item 10), in part 2 or 3.

## Still open

- **R1 to R8**, the strings above, and the `/methods` section ids.
- **Default weights.** §2 ratifies 40/20/15/15/10, but they are not in
  `data/config/thresholds.yaml`, so no real page passes them (rule 5, §6). Phase 4
  writes them there.
- The member-page overall slot keeps its reserved 120 px height from (c), so its
  no-data state leaves space under one line. Part 3's screenshots show it.
