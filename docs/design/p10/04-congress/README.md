# P10 increment (d): In Congress, bills, roll calls, topics

Branch `p10-design`, worktree `../Civic-Ledger-p10`. Direction: **Newsroom**. Increments
(a), (b) and (c) approved by the owner (2026-12-01, 2026-12-02, 2026-12-02); (d) approved
2026-12-03 (see "Owner answers, 2026-12-03").

## For the owner (three minutes)

Four kinds of page changed: the full "In Congress" list (`/congress`), every bill page,
every roll-call page, and the topic pages (`/topics` and each policy-area and subject
page). No underlying value, tally, order, link address, feed or ratified sentence
changed.

**A roll call now says what happened first.** The big heading used to be "House Roll
#21"; the result sat under the chart. Now the heading is the result and the tally, for
example **"Passed — 211 yea to 205 nay"**, then the question word for word, then the
bill it was about, then (where the site's motion table covers the question) the same
"What this vote decided" line the member pages already use. The roll number, Congress,
session and date are a small line above the heading and a facts line below; none is
gone. The list of how each member voted is now one name per line with the party and
state beside it, plus a **"Find a member"** box (name, state code or full state name)
and a **"Position"** filter (Yea, Nay, Present, Not voting, the same names as today).
With JavaScript off, every name is still listed.

**A bill page leads with its title.** The title is the page heading; "Latest action"
is its own line under it; policy area, sponsor and subjects are a quieter block, label
above value on a phone. The action timeline is grouped by date: on a desktop the date
sits in a left column with a rule above each new date; on a phone the date sits above
its actions. The record's order is kept exactly; only neighbouring rows that share a
date are grouped.

**Your D4 ruling (keep both rows) is applied.** On `/b/hconres93-119`, the Senate and
the Library of Congress each record the same step. They are still two rows, but now
they sit under one date and each row starts with its source in bold ("Senate", "Library
of Congress"), so they read as two official records of one step, not a repeat. Nothing
is merged.

**The feed box on a phone** is the address at full width with "Open the feed" and
"Copy" beneath it. The address did not change; it still works with JavaScript off.

**`/congress`** keeps the date window and the count at the top. The six-rule
explanation of the order is now behind a closed "How this list is ordered" (same text,
one tap to open). The order is unchanged.

**Topics.** `/topics` has a search box over both lists, two buttons that jump to
"Policy areas" or "Legislative subject terms" with their counts, an A-to-Z jump for
the subject terms, and each topic on its own row with its bill count. On a topic page
each bill row now leads with the **bill's title** (the link), then the bill number and
date, then the latest action. The link rule is the same: a bill links to its page here
only if it has one; otherwise to congress.gov.

**Behind the flag (not public):** dashed outlines mark where later phases go: on a
bill page the summary, what else is bundled in, the stage tracker, what is left, the
odds, and "Follow this bill", all above the timeline; on `/congress` the upcoming
items; on a topic page "Follow this topic".

## Pages, files, and what changed

| Page | File | Change |
|---|---|---|
| `/congress` | `site/src/pages/congress/index.astro` | Newsroom title; window and count stay visible; the order explanation in a closed disclosure (text unchanged); flag-only "Upcoming items" outline; rows are `ActivityItem` (unchanged). |
| `/b/<bill>` | `site/src/pages/b/[bill].astro` | Title as the page heading; "Latest action" its own row; quieter label-over-value metadata; flag-only outlines above the timeline; timeline grouped by date with the source leading each row; feed URL full width with buttons below; recorded votes as rows. |
| `/v/<roll>` | `site/src/pages/v/[roll].astro` | Result and tally as the heading; question, bill and motion meaning under it; roll number, session and date secondary; chart and party rows restyled (counts beside each row, within-party caption kept); positions as a searchable, filterable list. |
| `/topics` | `site/src/pages/topics/index.astro` | Search over both lists; jump buttons with counts; A-to-Z jump for subject terms; one row per topic with its bill count. |
| topic pages | `site/src/components/TopicPage.astro` | Title-first rows; bill number and date secondary; action text at reading width; flag-only "Follow this topic" outline. |

Every style block on these pages is `<style is:global>` with a page prefix (`cg-`,
`bp-`/`bt-`, `rp-`, `tp-`, `tpp-`). Scoped styles would stamp an attribute on each
timeline `<li>`, and `scripts/check-action-rows.mjs` reads those exact tags. Not
touched: `actions.ts`, `motions.ts`, `atom.ts`, `topicFeed.ts`, any feed endpoint,
`/ms`, `data/`, `ingest/`, `curation/`, `tests/`.

## D4 and D5: reproduction and fix

### D4: rows that look like duplicates (`/b/hconres93-119`)

Reproduce on the old build: open `/b/hconres93-119`, scroll to "Action timeline". The
record has 18 rows. On 2026-11-19 it lists four: Senate "Failed of passage in Senate
by Yea-Nay Vote. 48 - 51…", Library of Congress "Failed of passage/not agreed to in
Senate: Failed of passage…", then Senate and Library of Congress rows for "Senate
Committee on Foreign Relations discharged, under the order of 11/9/26." (identical
words). On 2026-09-15 the House floor and the Library of Congress both record the
220–204 passage. Each row repeated its date and carried its source only as a small
"Source: …" line at the bottom, so the pairs read as the site printing a row twice.

Fix (owner ruling P10-Q5, 2026-12-01: keep both rows): every row is still printed,
in the record's order. A row that starts a new date prints the date (left column on a
desktop, above on a phone) with a rule; a following row with the same date prints no
visible date (a screen reader still hears it). Each row **starts** with its source name
in bold, then the time if recorded, then the official text, then the type and code.
`timelineRows()`, `repeatNote()`, the record's count in the header and SD-37's
byte-identical fold are untouched; `npm run test:action-rows` passes.

### D5: the roll call buries its result (`/v/h-118-1-0021`, `/v/s-118-1-0035`)

Reproduce on the old build: open `/v/h-118-1-0021`. The heading is "House Roll #21";
under it the question and the session line; the result ("Passed — 211 yea to 205 nay
(margin 6)") is a small line **under** the chamber chart. Same on the Senate roll
`/v/s-118-1-0035` ("Senate Roll #35"; "Joint Resolution Passed — 50 yea to 46 nay"
under the chart).

Fix: the heading is the result and this question's tally; "(margin N)" sits under it
as before (it is this question's margin, the same words as before; the page still makes
no claim about a bill's margin, so `resolvesMeasure()` is not needed). The question
follows verbatim, then the bill link and title, then the motion meaning from
`motions.ts` verbatim where the table covers the question (no line where it does not).
"House · Roll #21 · Jan 9, 2023" is the small line above the heading; Congress,
session, date, vote class and "Official record ↗" are the facts line below.

## Four-width result (320, 390, 768, 1440 px, flag off)

`e2e/widths.spec.ts` passes at all four widths (no sideways scroll, no clipped text) for
`/congress`, the fixture bill `/b/hres5-118`, `/b/hconres93-119` (added), the fixture
roll `/v/h-118-1-0021`, the Senate roll `/v/s-118-1-0035` (added), `/topics`, a
policy-area page and a subject page.

## Every new or changed visible string (proposals)

None is evaluative. All are proposals until you approve them.

**Roll call**
- Small line above the heading: "House · Roll #21 · Jan 9, 2023" (parts existed; the
  combined form is new).
- Heading: "Passed — 211 yea to 205 nay" (the existing result line, moved up).
- "What this vote decided: … how these are written" (the member page's existing
  wording, now also on the roll call).
- Section heading "Chamber split" (was a small label; same words).
- "Find a member" (search label), "Name or state" (placeholder), "Position" (filter
  label), "All positions" (first option), "12 of 434 members" (count while filtering).
- Beside each name: party and seat, e.g. "R · GA-3" (from the member record).

**Bill page**
- "Latest action", "Policy area", "Sponsor", "Subjects": colons dropped; the words
  are unchanged.
- Timeline rows: the source name leads each row; the old "Source:" word is gone.
- Flag-on only: "Summary (AI summary, reviewed, or summary pending)", "What else is
  bundled in", "Stage tracker", "What is left before it becomes law", "Odds of passage
  (an estimate)", "Follow this bill".

**`/congress`**
- "How this list is ordered" is now the disclosure's button (was a heading; same words).
- Flag-on only: "Upcoming items".

**Topics**
- "Search topics" (label), "e.g. Health, Firearms, Veterans" (placeholder),
  "12 of 4,321 topics" (count while searching), "No topic matches that search."
- Jump buttons "Policy areas" and "Legislative subject terms" with their counts.
- Hover text on each count: "Bills with this term".
- Screen-reader names: "The two lists" (jump buttons), "Subject terms by first letter"
  (A-to-Z).
- Topic page rows: the link text is now the bill's title (was the bill number); the
  number is shown beside the date.
- Flag-on only: "Follow this topic".

## Tests

All additions; no assertion deleted or weakened; no existing selector changed.

- New `site/e2e/congress.spec.ts`:
  - D5, on the fixture House roll and a Senate roll: the heading starts with the
    result and contains "X yea to Y nay", not "Roll #"; the small line has "Roll #N";
    heading above question above chart; question verbatim; bill link present.
  - AES-23: a member's name narrows the list to them; "Mississippi" finds exactly the
    Mississippi members; the position filter gives the exact Nay and Not voting counts
    and nothing else; with JavaScript off every name is in the page and the controls
    are hidden.
  - D4 on `/b/hconres93-119`: one row per stored action, each led by its own source
    and carrying its text; one date start per run of same-date neighbours, every row
    keeps its date; the multi-source day is one group.
  - AES-20 at 390 px: feed address full width, "Open the feed" below it.
  - AES-28: the order explanation is closed, labelled "How this list is ordered", six
    rules inside, opens on tap.
  - AES-26: "health" narrows both lists to matching terms and keeps the Health policy
    area; a no-match message; the "V" jump lands on subject terms starting with V; with
    JavaScript off both full lists are in the page.
  - One fix while writing it: the heading check is a pattern matched against raw text,
    so it allows the template's leading whitespace (`^\s*Passed`); the result must
    still be the first words.
- `site/e2e/fixtures.ts`: new `senateRoll()` (first Senate roll with a bill, yeas, nays
  and member positions; today `s-118-1-0035`).
- `site/e2e/widths.spec.ts`: adds `/b/hconres93-119` and the Senate roll.

## AES items

- **AES-18 (bill header):** done. Title is the page heading at full size; "Latest
  action" its own row with its date; policy area, sponsor, subjects in a quieter block,
  label above value on a phone, a label column from 768 px.
- **AES-19 (timeline by date):** done. Date column and rule on desktop, date above on a
  phone; action text first and verbatim; type, code and source secondary (source leads
  as a small label, per D4); record order kept; only neighbours grouped.
- **AES-20 (feed controls on a phone):** done. The old page already put the address on
  its own row on a phone (`order-first basis-full`); now the address is full width at
  every size with "Open the feed" and "Copy" below. Works with JavaScript off; URL
  unchanged.
- **AES-21 (roll call leads with the result):** done; see D5.
- **AES-22 (party rows):** done. Exact counts beside every party row; the existing
  "Each bar shows how that party's own members voted — a share within the party, not of
  the chamber" caption labels the scale.
- **AES-23 (find a member):** done. One name per line with party and seat, search by
  name or state, a position filter; Present and Not voting stay separate from Nay with
  today's names; every name is in the page with JavaScript off. Lighthouse on the
  largest roll call (`/v/h-118-2-0001`, 433 names) is 1.00 performance.
- **AES-26 (topic search, A-to-Z, split):** done. No page is created per search.
- **AES-27 (scannable topic rows):** done. Title first, number and date second, action
  text at reading width.
- **AES-28 (`/congress` window and count):** done.
- **AES-29 (one action row):** done. `/congress` already used the homepage's
  `ActivityItem`; the bill timeline and the roll call's recorded votes now use the same
  pattern (date, then the official words, then the source and links).
- **The vote graph (bars, owner 2026-12-02):** the member vote graph is not on any (d)
  page, so nothing to change here.

## Acceptance (flag-off build, from the worktree root)

**Status: every item green, finished 2026-12-03.** The owner stopped the first session at
2026-12-02 16:21 CT with items 3, 7, 8 and the screenshots left; they were run on
2026-12-03 against the same code (HEAD `6c416f3b7`, no site file changed since). Each
figure carries the date it was measured. Items 1, 2, 4 and 5 are the 2026-12-02 runs on the
final code; the flag-off site was rebuilt on 2026-12-03 (13,193 pages, exit 0) before the
2026-12-03 runs.

1. `uv run ruff check .`: **pass** ("All checks passed!"), 2026-12-02, on the final code.
2. `cd site && npm run build`: **pass** (13,193 pages), 2026-12-02 and again 2026-12-03.
3. `uv run checks`: **pass, 2026-12-03** ("ALL CHECKS PASSED"): banned_words OK (no
   partisan-lean framing in scanned trees); symmetry OK (vote coverage complete, House and
   Senate); classification OK (3,535 rolls, "other" rate 0.1132%, limit 5%); integrity OK
   (Tier-3 guard, disclosure guard, 10/10 House and 10/10 Senate rolls cross-checked
   against the official XML); ms OK (1,725 rolls recompute).
4. In `site/`, all twelve **pass** on the final build (2026-12-02): `test:links` (7,237 vote and bill
   pages cite their source; 83,288 topic-page rows follow the link rule),
   `test:file-count` (16,575 files, limit 20,000), `test:metrics-sections`,
   `test:grade-labels`, `test:feed-ids` (100,381 entries, no duplicates),
   `test:action-rows` (22,125 rows across 1,051 timelines, none rendered twice, 7 repeat
   notes), `test:motions`, `test:priorities`, `test:senate-notice`, `test:ms-date`,
   `test:flag-off`, `test:p10-contract` (15 routes, 21 page types, 70 anchors, 7 feed
   patterns).
5. `npx playwright test`: **222 passed, 1 skipped** on the final build (the skip is the
   existing serving-note case). Includes every test in `congress.spec.ts` and the widths
   spec with the (d) pages.
6. `npm run test:lighthouse` (flag-off build, includes the final roll-call search change):
   **pass, 2026-12-03**, every configured URL at or above 0.90 (median of 3, performance /
   accessibility): `/b/hres5-118` **1.00 / 1.00**, `/v/h-118-1-0021` **1.00 / 1.00**; `/`,
   `/states`, `/m/A000055/1`, `/ms`, `/ms/m/ms-12068/1` 1.00 / 1.00; `/federal` 0.99 / 1.00;
   `/methods` 1.00 / 0.96 (carried, not this increment). The (d) pages outside the
   configured list were measured separately on 2026-12-03 with `lhci collect`, one run
   each, all **1.00 / 1.00**: `/v/h-118-2-0001` (the 433-name roll call, the largest),
   `/v/s-118-1-0035`, `/b/hconres93-119`, `/b/hr2670-118` (largest bill page), `/congress`,
   `/topics`, `/topics/policy-area/health`, `/topics/subject/house-of-representatives`.
7. The five pytest files (`CI=true GITHUB_ACTIONS=true`, `tests/test_privacy_accuracy.py`,
   `test_bootstrap.py`, `test_bill_actions_model_v2_11.py`, `test_events_v2_11.py`,
   `test_press_render.py`): **pass, 2026-12-03**, 176 passed, 1 skipped, 18 min 9 s.
8. Flag-on build (`PUBLIC_FUTURE_SLOTS=on npx astro build --outDir dist-flag-on`):
   **pass, 2026-12-03** (13,195 pages; the old `dist-flag-on` was replaced). The reserved
   outlines are present flag-on and absent flag-off: `/congress` carries 86 phase-5 marks
   (one per row) and one phase-7; `/b/hconres93-119` 5 phase-5 and 2 phase-7; each topic
   page 2 phase-7 ("Follow this topic"); a flag-off build has none of them. axe (WCAG 2 A/AA):
   **0 violations** on `/congress`, `/b/hconres93-119`, `/b/hres5-118`, `/v/h-118-1-0021`,
   `/v/s-118-1-0035`, `/topics`, `/topics/policy-area/health` and
   `/topics/subject/house-of-representatives`, at a Pixel 5 viewport and at 1440 px. It ran
   with a throwaway script in `%TEMP%` (outside the repository) that uses the installed
   Playwright and `@axe-core/playwright` and applies the same WCAG 2 A/AA scan as
   `site/e2e/a11y.spec.ts`; no dependency was added.
9. Screenshots: **taken 2026-12-03**, 22 PNGs (see "Screenshots" below).

## Stopped on

- Nothing blocks (d). The 2026-12-02 wrap-up left items 3, 7, 8 and the screenshots; all
  four were finished on 2026-12-03 with no code change.
- One gap found and fixed during acceptance on 2026-12-02: the roll-call search said "Name
  or state" but matched only the two-letter code; it now also matches the full state name
  (the same `STATE_NAME` list `/federal` uses), with a test. Like member search, it matches
  inside words ("Virginia" also finds West Virginia).
- Seen in the screenshots, not changed (the prompt forbids fixing outside (d)'s brief):
  the bill, roll-call and topic pages still show the old breadcrumb "Members / Bill",
  "Members / Roll call", "Members / Topics". The text is unchanged from before this
  increment (`d1b6711be`), but §5 Phase 10 puts these pages under Congress, so "Members"
  may now be the wrong parent. Raised as question 3 below; the owner answered 2026-12-03
  and the crumb now reads "Congress" (see "Owner answers, 2026-12-03").
- The earlier preview servers on ports 4321 and 4329 are gone (the PC restarted on
  2026-12-03). Every server started during acceptance and screenshots was stopped by its own PID.

## Screenshots

22 PNGs in this folder, 390 and 1440 px, each reduced to 256 colors (1.9 MB in total). Tall
pages are cut to their first 2,400 px (phone) or 1,800 px (desktop), so the roll-call member
list and the topic lists show only their top. "Before" pictures are in `../00-before/`
(`before-congress-*`, `before-bill-*`, `before-roll-*`, `before-topics-*`,
`before-topic-policy-area-*`, `before-topic-subject-*`).

| Page | 390 px | 1440 px |
|---|---|---|
| `/congress` | [after](after-congress-390.png) | [after](after-congress-1440.png) |
| Bill `hconres93-119` (D4: both sources, one date) | [after](after-b-hconres93-119-390.png) | [after](after-b-hconres93-119-1440.png) |
| Bill `hres5-118` (the fixtures' bill) | [after](after-b-hres5-118-390.png) | [after](after-b-hres5-118-1440.png) |
| Roll call `h-118-1-0021` (the fixtures' House roll; D5) | [after](after-v-h-118-1-0021-390.png) | [after](after-v-h-118-1-0021-1440.png) |
| Senate roll call `s-118-1-0035` | [after](after-v-s-118-1-0035-390.png) | [after](after-v-s-118-1-0035-1440.png) |
| `/topics` | [after](after-topics-390.png) | [after](after-topics-1440.png) |
| Policy area, Health | [after](after-topics-policy-area-health-390.png) | [after](after-topics-policy-area-health-1440.png) |
| Subject, Congressional oversight | [after](after-topics-subject-congressional-oversight-390.png) | [after](after-topics-subject-congressional-oversight-1440.png) |
| Review build (flag on), `/congress` | [flag-on](flag-on-congress-390.png) | [flag-on](flag-on-congress-1440.png) |
| Review build (flag on), bill `hconres93-119` | [flag-on](flag-on-b-hconres93-119-390.png) | [flag-on](flag-on-b-hconres93-119-1440.png) |
| Review build (flag on), Health topic page | [flag-on](flag-on-topics-policy-area-health-390.png) | [flag-on](flag-on-topics-policy-area-health-1440.png) |

The flag-on pictures come from `site/dist-flag-on` and are for review only; they show the
dashed outlines (Summary on each `/congress` row and "Upcoming items"; summary, bundled
items, stage tracker, what is left, odds and "Follow this bill" on the bill; "Follow this
topic" on the topic page). Flag-on pictures also show the future header items (Rankings,
States, My Tools, Sign in) from increment (a).

## Owner answers, 2026-12-03

Sean, about 12:30 CT, through the copilot (his own picks):

1. **Increment (d) Congress, bills, roll calls, topics: YES.**
2. **The new (d) wording: APPROVED as written** (every string listed under "Every new or
   changed visible string").
3. **Topic page rows: the bill's TITLE stays the link**, as built.
4. **Breadcrumb on bill, roll-call and topic pages: "Members" becomes "Congress",
   linking `/congress`.** Built the same day:
   - `site/src/pages/b/[bill].astro`: "Congress / Bill".
   - `site/src/pages/v/[roll].astro`: "Congress / Roll call".
   - `site/src/pages/topics/index.astro`: "Congress / Topics".
   - `site/src/components/TopicPage.astro` (both the policy-area and the subject pages):
     "Congress / Topics / Policy area" or "Congress / Topics / Subject term".
   - Nothing else on those pages changed. Member and compare pages keep "Members";
     `/congress` keeps "Home / In Congress".

**Dependency check (before the change).** No spec, no script and nothing in
`docs/design/p10/contract-baseline.json` reads the breadcrumb text or its link:
`test:p10-contract` compares routes, page types and `id` anchors, and `test:links` checks
source and topic-row links. The "Members" strings in `e2e/widths.spec.ts` are the
navigation-highlight cases (a member page lights Members, these pages light Congress) and
did not change.

**Test edits.** One addition and no edit to any existing test:
- `site/e2e/congress.spec.ts`: new block "breadcrumb: these pages start at Congress", seven
  tests (a bill, `/b/hconres93-119`, a House roll call, a Senate roll call, `/topics`, a
  policy-area page, a subject page). Each asserts the first crumb link reads "Congress",
  points at `/congress`, and that no "Members" link is in the crumb. The import line gains
  `topicPaths` (already exported by `fixtures.ts`).

**Screenshots retaken (flag off, 390 and 1440 px, same options, 256 colors):** the 14
`after-` pictures of the bills, both roll calls, `/topics`, the policy-area page and the
subject page. `after-congress-*` is unchanged (its crumb is "Home"). The three flag-on
pictures of the bill and the topic page were not retaken and still show the old "Members"
crumb; they are review pictures of the reserved outlines only.

**Checks after the change (2026-12-03, flag-off rebuild, 13,193 pages):** `test:links`,
`test:flag-off`, `test:p10-contract` (15 routes, 21 page types, 70 anchors, 7 feed
patterns) and `test:file-count` (16,575 files) pass; `npx playwright test e2e/congress.spec.ts
e2e/widths.spec.ts` 136 passed (the seven new tests included); `npm run test:lighthouse`
passed, every URL at or above 0.90 (`/v/h-118-1-0021` and `/b/hres5-118` 1.00 / 1.00,
`/federal` 0.99 / 1.00, `/methods` 1.00 / 0.96 as before, the rest 1.00 / 1.00);
`uv run ruff check .` clean.

## Open questions for the owner (all answered, 2026-12-03; see above)

1. **The new wording above: approve as written, or change any line?**
   - Approve: it goes public when this increment merges.
   - Change: name the line and the words; it is a one-line edit each.
2. **Topic page rows: the bill's title as the link (this build), or the bill number as
   before?**
   - Title: easier to scan; the number is still beside the date.
   - Number: the old look; the title sits under it unlinked.
3. **The breadcrumb on bill, roll-call and topic pages reads "Members / …" (unchanged
   text). Should it say "Congress" instead?**
   - Change to "Congress" (linking `/congress`): matches the navigation, where these pages
     belong to Congress. It is a small copy and link edit on three page
     files, done only on your yes.
   - Leave: no change now; the reader who arrives from a member page still sees where
     they came from, but a reader who came from In Congress is pointed at Members.
