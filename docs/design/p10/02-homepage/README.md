# P10 increment (b): homepage

Branch `p10-design`, worktree `../Civic-Ledger-p10`. Direction: **Newsroom**. Increment (a)
approved by the owner 2026-12-01.

## For the owner (two minutes)

The homepage now reads in your order: **the welcome, then "Start with your state", then
In Congress, then the 97% fact.** The headline and the two intro paragraphs are word for
word what you approved.

Beside the welcome on a computer (below the state picker on a phone) is the **evidence
demo** you asked for: four numbered steps, *what they said in public → the bill it
named → how they voted on it → where it counts: Consistency, one of five categories*.
It is drawn with blank bars, not words: no name, quote, vote or grade. A small
"Illustration" tag and one sentence say so. It plays once when it comes on screen (the
numbers fill in one by one, a line joins each step to the next, and a bar lands on
Consistency), about three seconds, and never repeats. A reader who has asked their
phone for less motion, or who has JavaScript off, sees the finished picture straight
away. Every word is readable the whole time.

The three equal boxes under the picker are now **one prominent link ("Look up a
politician") and two quiet text links** ("How grades work", "Where the data comes
from"). The words "and what is not graded yet" are gone from the public page (your
P10-Q2 ruling); they show only in the review build.

**In Congress** rows now all read the same way: the outcome (a filled box for "Became
law", an outlined box for "Passed", a dashed box for "Failed", no box for "Placed on a
calendar", all in black, no color), the date, the bill's title in bold, the government's
own action text, then the links. The order of the rows is untouched. `/congress` uses
the same row, so it changed too.

What to open:

| | Phone (390 px) | Desktop (1440 px) |
|---|---|---|
| Homepage, demo finished | [after](after-home-390.png) · [before](../00-before/before-home-390.png) | [after](after-home-1440.png) · [before](../00-before/before-home-1440.png) |
| The demo playing (four moments) | [0.3 s](demo-300ms-390.png) · [1.05 s](demo-1050ms-390.png) · [1.8 s](demo-1800ms-390.png) · [3.1 s](demo-3100ms-390.png) | [0.3 s](demo-300ms-1440.png) · [1.05 s](demo-1050ms-1440.png) · [1.8 s](demo-1800ms-1440.png) · [3.1 s](demo-3100ms-1440.png) |
| `/congress` (its rows changed) | [after](after-congress-390.png) · [before](../00-before/before-congress-390.png) | [after](after-congress-1440.png) · [before](../00-before/before-congress-1440.png) |
| Review build: Phase 5 outlines, name search, demo with a "B" | [home](flag-on-home-390.png) · [congress](flag-on-congress-390.png) | [home](flag-on-home-1440.png) · [congress](flag-on-congress-1440.png) |
| Review build: the redrawn account icon, header at 320 px | [320](flag-on-header-320.png) | — |

The homepage is shown whole (the review build's phone page is cropped at 3,800 px, just
above the footer); `/congress` is cropped to its first 2,400 px (1,800 px in the review
build). All 17 PNGs are reduced to 256 colors (1.1 MB in total).

**The yes/no:** does this homepage go ahead, so increment (c), members, can start?
The open choices are listed at the end.

## Pages, files, and what changed

| Page(s) | File | What changed |
|---|---|---|
| `/` | `site/src/pages/index.astro` | Rebuilt in the order intro → lookup → In Congress → statistics. Hero is two columns from 1024 px (intro, finder, entry links left; demo right), one column on a phone (demo after the entry links). No panels: rules and spacing (AES-02). Finder uses the (a) `Select` component; `#state-pick`, `[data-reps]`, `[data-reps-select]`, `[data-reps-panels]` and the `<noscript>` override kept. Party dots and borders on tokens (step 7). Entry links per AES-09 (below). Band and statistic restyled; every sentence unchanged. Review build only: the name-search alternative and the demo's "B". |
| `/` | `site/src/components/home/EvidenceDemo.astro` (new) | The demo. Public, no flag, no slot tag, no grade-label hook. |
| `/`, `/congress` | `site/src/components/ActivityItem.astro` | AES-29 row: status and date → title → official action text → roll-call margin line → bill link. Outcome marks ink only, by shape. Phase 5 "Summary" outline on each row, review build only. |
| `/`, `/congress`, header (review build) | `site/src/styles/global.css` | Homepage, demo and row styles (all on (a)'s tokens); the account mark redrawn (below). |
| — | `site/scripts/p10-shoot.mjs` | `--settle <ms>` (wait before each capture, so the demo is finished) and `--demo-frames <ms,...>` (the demo alone at exact points of its sequence, by pausing its animations). |
| — | `site/e2e/home.spec.ts` (new), `site/e2e/widths.spec.ts` | Tests (below). |

Not touched: `site/src/components/ActionRow.astro` (the member timeline row belongs to
(c)), `Layout.astro`, every other page.

### The account mark (carried over from (a))

Owner, 2026-12-01: redraw the review-build account icon so it no longer reads as a bell
at 320 px, as an icon with no extra width. Done in `global.css` (`.shell-person`): the
head (y 0.5–7.5 px) and shoulders (from y 10 px) are now two separate shapes with a clear
gap, in the same 16 px box. `Layout.astro` was not edited. It shows only in the review
build's header (see `flag-on-home-390.png`).

### The demo: how it moves, and the polish

The finished frame is the default style, so JavaScript-off and reduced-motion readers get
it with no script at all. A five-line inline script, run before first paint, sets the
decorative marks to their start position (it never hides text), then starts the sequence
when a quarter of the figure is on screen, once. Only colors and `transform` animate, so
nothing moves on the page (Lighthouse layout shift: 0).

Polish since the first half: each step number used to fade through gray on gray while
its circle filled. The circle now fills smoothly and the number switches from black to
white in one step at the halfway point, so it is readable throughout.

### The screenshot timing fix

`p10-shoot.mjs` scrolls each page before capturing, which starts the demo, so the first
captures caught it mid-sequence. `after-home` is now taken with `--settle 4000` (the
sequence is about 3 s) and checked to be the finished frame; the four demo frames are
taken with `--demo-frames 300,1050,1800,3100`, which pauses every animation at that time,
so each frame is exact and repeatable.

## Four-width result (320, 390, 768, 1440 px, flag off)

| Check | 320 | 390 | 768 | 1440 |
|---|---|---|---|---|
| `/`: no sideways scroll (`widths.spec.ts`, page list) | pass | pass | pass | pass |
| `/`: hero, demo, finder, entry links, band and statistic inside the viewport; nothing clipped in the demo or the band (`widths.spec.ts`, new) | pass | pass | pass | pass |
| `/congress`: no sideways scroll | pass | pass | pass | pass |
| Header holds on one row | pass | pass | pass | pass |

Tap targets: the state picker is 48 px tall; delegation links, the entry links and the
nav are 44 px or more; the "Show the full title" control is unchanged from today
(it lives in `Layout.astro`, outside this increment).

## Every new or changed visible string (proposals)

| Where | String | Public? |
|---|---|---|
| Demo tag | "Illustration" | yes |
| Demo caption (the label, rule 0) | "How the site works. No real member, statement, vote or grade is shown." | yes |
| Demo steps | "What they said in public"; "The bill it named"; "How they voted on it"; "Where it counts: Consistency, one of five categories" | yes |
| Demo card | "Consistency", "Attendance", "Effectiveness", "Bipartisanship", "Responsiveness" (the §4.3 category names, Consistency first and largest, ruling 5) | yes |
| Entry links | "How grades work · The fixed cutoffs" (was "The fixed cutoffs, and what is not graded yet"; that clause is now review build only, P10-Q2) | yes |
| Entry links | "Look up a politician" and its note, "Where the data comes from" and its note: unchanged wording, new layout | yes |
| Entry links, screen readers only | "Other ways in" (the name of the link group) | yes |
| Review build | ", and what is not graded yet" | flag only |
| Review build, name search | "Or search by name"; "A member's name" (placeholder); "Search" | flag only |
| Review build, demo card | "B" in the Consistency place | flag only |
| Review build, Phase 5 outlines | "Summary" (each row), "Next week" (after the band); placeholders until Phase 5 | flag only |

Unchanged: the headline, both intro paragraphs, "Start with your state", "Pick a state…",
the members-in-office line, "In Congress", the date line, "Recorded votes first…", every
row's outcome label and action text, the margin sentence, "See everything in this
window…", the 97% sentence and note, the dataset line. The banned-words check passes.

## Tests

- **No existing assertion or selector was changed.** Every hook is kept: `#state-pick`,
  `[data-reps]`, `[data-reps-select]`, `[data-reps-panels]`, `[data-clamp]` and the
  expand control (its wording, "Show the full title" / "Show less", is unchanged).
- **New `site/e2e/home.spec.ts`:** page order in the DOM (intro, lookup, In Congress,
  statistics); no statistic above the lookup; the demo is in the flag-off build with no
  slot tag and no grade-label hook, its label and every step's words visible at load; it
  plays once and nothing loops; with reduced motion it shows the finished frame with no
  animation; with JavaScript off it shows the finished frame, label included; the band
  has at most five rows, each with an outcome mark, action text and a record link.
  The reduced-motion test uses `page.emulateMedia`: `test.use({ reducedMotion })` did
  not reach the page's `matchMedia` under this project's phone profile (a test-tool
  quirk, not a site defect).
- **`site/e2e/widths.spec.ts`:** `/` was already in its page list. Added: the hero, the
  demo, the finder, the entry links, the band and the statistic each fit the viewport at
  320, 390, 768 and 1440 px, and nothing inside the demo or the band is clipped sideways.

## AES items

| Item | Result |
|---|---|
| **AES-08** Hero around the state selector | **Rejected by the owner (ruling 3); not built.** The picker stays below the intro text. |
| **AES-09** Demote the three shortcut cards | **Proposal built:** one prominent link ("Look up a politician", under a heavy rule, larger, with its note) and two quiet text links with short notes. Before: three equal bordered cards in a row ([before](../00-before/before-home-1440.png)); after: [after](after-home-1440.png). Link targets unchanged (`/federal`, `/methods#grades`, `/methods#sources`). **Open point:** "Look up a politician" and the finder's existing "search every member by name →" both go to `/federal`, a few lines apart. |
| **AES-29** One action-row pattern (homepage and `/congress`) | **Built**, see below. |

### AES-29: how this row differs from the `p3-aes-14-29-preview` row

Input read: `docs/design/2026-11-26-aes-14-29-preview.md` on `p3-aes-14-29-preview`. No
code copied. Same order (status and date, title, action text, links). Differences:

1. **The expand control keeps its wording.** The preview renamed the control under
   clamped action text to "Show the full action"; this row keeps "Show the full title"
   under both the title and the action text (the prompt's step 5: keep the control's
   behavior and wording). The preview's point stands, though: under the action text the
   word "title" is not accurate. That fix lives in `Layout.astro`, outside (b)'s files.
2. **Outcome marks carry no color**, by shape: filled (became law), outlined (passed),
   dashed (failed), no box (placed on a calendar). The preview used the old accent chip.
3. **Type:** the title is 17 px bold (the preview: 15 px medium); action text 15 px.
4. **Scope:** homepage and `/congress` only. The preview also changed the member
   timeline rows (`VoteRow`, `ActionRow`) and added bill titles to action rows; those
   belong to (c) and are not done here.
5. **Phase 5 place:** a "Summary" outline on each row, review build only.

## Acceptance (flag-off build, from the worktree root)

Run 2026-12-01, 14:54–16:05, on a fresh flag-off build of this commit's site code.

| # | Item | Result |
|---|---|---|
| 1 | `uv run ruff check .` | **Pass** |
| 2 | `cd site && npm run build` | **Pass**: 13,193 pages, the same count as (a) |
| 3 | `uv run checks` | **Pass**: banned words, symmetry, classification (3,535 rolls), integrity (10/10 House, 10/10 Senate verified against the official XML), ms; "ALL CHECKS PASSED" |
| 4 | `test:links`, `file-count`, `metrics-sections`, `grade-labels`, `feed-ids`, `action-rows`, `motions`, `priorities`, `senate-notice`, `ms-date`, `flag-off`, `p10-contract` | **All 12 pass** (file count 16,571, 3,429 under the limit; contract: 15 routes, 21 page types, 70 anchors, 7 feed patterns) |
| 5 | `npx playwright test` | **Pass**: 180 passed, 1 skipped (the existing data-dependent skip). Includes axe and 380 px on every fixture page, the state-picker specs with JavaScript on and off, `home.spec.ts` and `widths.spec.ts` |
| 6 | `npm run test:lighthouse` | **Pass**, bar unchanged at 0.90. **`/`: performance 1.00 / 1.00 / 1.00, accessibility 1.00 / 1.00 / 1.00** (largest paint 1.66 s, blocking time 0 ms, layout shift 0): **margin 0.10 with the demo public.** Thinnest page is still `/federal` (performance 0.91 / 0.91 / 0.92, untouched here); `/federal` and `/methods` accessibility 0.96 as before; every other page 1.00 / 1.00 |
| 7 | `uv run pytest -q` on the five site-reading test files | **Pass**: 176 passed, 1 skipped |
| 8 | Flag-on build into `site/dist-flag-on` | **Pass**: 13,195 pages. `/` shows the Phase 5 outlines (a "Summary" outline on each of the 5 rows and "Next week" after the band; `/congress` has one per row, 85), the name search and the demo's "B". Axe and the 380 px check are clean on the flag-on `/` and `/congress`. `test:flag-off` pointed at it **fails** (26,392 findings), as required. On the flag-off build, the demo's reduced-motion and JavaScript-off states are checked (`home.spec.ts`) and axe is clean (item 5) |

## Open questions for the owner

1. **The demo label.** Built: "Illustration · How the site works. No real member,
   statement, vote or grade is shown." Alternative: "Illustration · How the site is built
   to work. No real member, statement, vote or grade is shown."
   - Keep it: short, and matches the mock you picked; it describes Consistency, which is
     not live yet, in the present tense.
   - Use the alternative: says plainly the feature is on its way, at the cost of three words.
2. **The demo card: with or without a generic mark.** Public build: without (empty dashed
   places). Review build: with a "B" in the Consistency place (`flag-on-home-*.png`).
   - Without: nothing on it can be read as anyone's grade.
   - With: shows what the card will hold, but a letter beside "Consistency" can read as
     a real verdict even with the label.
3. **AES-09, the entry links.**
   - Accept the proposal: the member lookup is the one prominent way in; the reference
     pages stay one tap away as text links.
   - Keep three equal cards: no change from today, the audit's point is left open.
4. **The two links to `/federal`.**
   - Keep both: two ways to reach the same list, a little repetitive.
   - Drop "Or search every member by name →" under the picker: less repetition; the
     members-in-office count line stays.
   - Drop the "Look up a politician" link: the picker line carries the name search; the
     entry links become just the two quiet ones.
5. **The name-search alternative** (P10-Q7; review build, `flag-on-home-*.png`).
   - Reject (as ratified): the state dropdown stays the one finder; nothing changes.
   - Accept: a reader can type a name right on the homepage (it opens `/federal` already
     filtered); the finder is no longer one dropdown, so the §2 row changes.
6. **The AES-29 row** (homepage and `/congress`).
   - Apply: every row reads status, date, title, official text, links; (c) and (d) carry
     it to the member timeline and bill pages.
   - Change: say what to move.
   - Reject: rows go back to today's layout in the new colors.

## Owner answers, 2026-12-02

Sean, 2026-12-02 ~12:45 CT, through the copilot. **(b) approved.** All six open choices
as built, except choice 4:

1. Demo label: kept, "Illustration · How the site works. No real member, statement, vote
   or grade is shown."
2. Demo card: no grade mark in the public build; the "B" stays review build only.
3. AES-09: accepted (one prominent link, two quiet text links).
4. The two links to `/federal`: the picker line's "Or search every member by name →" link
   is **dropped**. "Look up a politician" stays, and so does the members-in-office count
   line, which now reads "<N> members currently in office."
5. Name-search alternative: rejected, as ratified (P10-Q7). It stays in the review build
   only.
6. AES-29 row: applied. Increments (c) and (d) carry it to the member timeline and bill
   pages.

The one string change: "Or search every member by name →" removed from the homepage
(`site/src/pages/index.astro`, the `home-serving` paragraph). `after-home-390.png` and
`after-home-1440.png` are retaken to show it.
