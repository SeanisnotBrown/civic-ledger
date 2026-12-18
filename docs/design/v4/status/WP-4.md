# WP-4 Scoreboard, feed, recent history, /congress: status note

Branch `v4-wp4-feed`, cut from `redesign-v4` at `579579c7c` (WP-1 and WP-2 merged).
Worktree `../Civic-Ledger-v4-wp4`. Session 2026-12-17. PR into `redesign-v4` (never master).

## Follow-up 2026-12-17: /congress page weight and layout shift

PR #20's CI (`site-and-checks`, Lighthouse mobile) failed on `/congress`: performance
**0.82** (gate 0.90), cumulative layout shift **0.22** (gate 0.10), total blocking time
304 ms (warning). Every other URL passed. Fixed on this branch, after `origin/redesign-v4`
(`63f64c305`, WP-3 merged) fast-forwarded into it; WP-6 is not on `redesign-v4` yet.

- **Window:** `/congress` holds the record's latest 7 days (`congressWindow()` in
  `feed.ts`; Dec 10–16 today, 160 stories), says so in a new line under the window
  sentence, and links to the month page holding the days before and to `#months`. The
  30-day window key is gone; filters, periods, date form, story order and every ratified
  line are unchanged. Page HTML **1,025,350 → 274,287 bytes** (gzip 86,195 → 28,327).
- **Links that pointed past the window:** `feedHref()` sends a figure whose dates start
  before the 7 days to `/congress/<month of its last day>` with the same parameters. Month
  pages now read `?chamber=&show=&from=&to=`. A range crossing a page's edge (a week that
  starts in the month before) is cut to the page's own dates; the status line prints the
  dates shown, and a line says "Dates before {date} are on the {Month} page." with the
  link. A range wholly outside the page opens the page that holds it. Owner question
  Part 4 Q5 (default taken).
- **Layout shift:** measured in Chromium (layout-shift entries, 412 px, CPU x4): the whole
  controls block (chips, periods, date form, status) was `hidden` until the feed script
  ran, then appeared above the list and pushed the first day out of view (0.221). A
  one-line inline script after the controls now shows them while the page is parsed,
  before anything below is painted; with JavaScript off they stay hidden as before. What
  remains is the status line filling in (0.015). No `content-visibility`.
- **Lighthouse, `/congress`, this machine, same config and assertions as
  `lighthouserc.cjs` (served on port 4361, not 4321):** before (base `63f64c305`, 3 runs)
  performance 0.88 / 0.88 / 0.87, CLS 0.220, TBT 98 ms; after (3 runs) performance
  **1.00 / 1.00 / 1.00**, CLS **0.015**, TBT 0 ms, LCP 1,655 ms, accessibility 0.98.
  All 14 URLs: every one passes except `/` (below).
- **`/` fails locally on the base too, and passes on CI:** median performance 0.87 on base
  `63f64c305`, 0.79 on this branch (both builds give 0.79 or 0.87 per run). Observed LCP
  is 0.3 s; only the simulated LCP is high (4.0 or 5.6 s), and a run lands on 5.6 s when
  `feed-client.js` is requested before the four 146–180 KB `/photos/450/*.jpg` hero images
  (WP-3). Not changed here; see Requests.
- Screenshots re-shot: `congress-{375,1440}-light.jpg`, `congress-full-{375,1440}.jpg`.

## What shipped

**Selectors** (`site/src/lib/v4/`):
- `feed.ts`: one selector over bill actions (`data/events/`) and roll calls
  (`data/votes/`). A **story is one measure on one day**: every action line and roll call
  on the same bill that day; a roll call with no bill is its own story, except that a
  cloture vote and the vote on the same nomination number on one day are one story.
  Roll calls join a bill only by bill and day (the `resolvingRoll()` rule of
  `lib/data.ts`). Outcome, tally and threshold come only from WP-2's `rollOutcome()`,
  `tallyLine()`, `thresholdSentence()`; T-3 prints under a passage or failure only when the
  roll's recorded direction agrees with the story (the `marginOf()` check). Nothing reads
  the counts to name a winner; no "% on the winning side" exists.
  - Order: days newest first; within a day by the R-LEAD tier (§5.2), then weight, then
    bill or roll id. No party, sponsor, topic or closeness.
  - Weights (mechanical): **featured** = an R-LEAD tier (became law; veto or override
    vote; cleared both chambers; failed / passed a chamber on a roll call that resolved
    the measure; a nomination decided on a roll call); **standard** = passed or failed
    with no roll call in the record; **compact** = procedural votes and other floor steps.
  - Introductions and committee lines are not stories; they are counted per day.
  - Exported for WP-13's `/methods` (§5.1 "every hand-written table"): `ACTION_RULES`,
    `EVENT_PHRASES` (T-1), the weight rule in the file header.
  - Every window is measured back from the record date (newest action line or roll call,
    Dec 16 today), never the build clock.
- `scoreboard.ts`: section C counts per chamber and period (the record's latest day, its
  Monday-to-Sunday week, the week before): recorded votes, distinct measures passed,
  distinct measures failed, from the same stories as the feed; `feedHref()`; section H
  counts per day and week for the last four calendar weeks (`HISTORY_ROWS`).

**Components** (`site/src/components/feed/`, `home/`):
- `home/Scoreboard.astro` (C, `data-home-section="C"`): a two-row box score (House,
  Senate) x three figures, period tabs; the votes figure carries a per-day bar strip;
  passed / failed figures carry the §4.4 outcome shapes. **Every figure links** to
  `/congress?chamber=&show=&from=&to=#feed`, whose status line counts exactly the same
  records (e2e asserts equality for all 18). Since 2026-12-17 a figure whose dates start
  before /congress's 7 days opens `/congress/<month>` with the same parameters instead. Session status and next meeting are
  omitted, not blank (§3.2 C). With JavaScript off all three periods show, stacked.
- `home/WhatJustHappened.astro` (D, `id="what-just-happened"`, `data-home-section="D"`):
  the last 7 days of the record (default window), rendered in full so it works without
  JavaScript. Filters All, House, Senate, Passed, Failed, Major votes, Nominations,
  Procedural; periods: the latest record day, the day before, Last 7 days, then a link to
  Pick a month (/congress#months). (The "Last 30 days" link was removed 2026-12-17.)
- `home/RecentHistory.astro` (H, `data-home-section="H"`): a Monday-to-Sunday calendar of
  the last four weeks (each day with any record links to `/congress/<month>#d-<date>`)
  and the same counts by week, each figure linked.
- `feed/Feed.astro`, `FeedStory.astro`, `HistoryCalendar.astro`, `feed-client.ts`
  (progressive enhancement; reads URL parameters on `/congress`; swaps in Today /
  Yesterday / This week / Last week only when the reader's clock makes them true).
- A story answers prompt §6 D's five questions where the record allows: what happened
  (T-1 headline, outcome mark in the chamber's words, the official line quoted and
  attributed with date and source, the roll call's own question, T-2 tally with the ink
  bar, T-3 when the record carries it, the ratified motion meaning); why it matters
  (`<AiText field="summary">`, renders nothing until WP-12); what happens next (absent:
  WP-9's T-4 table does not exist yet); how my representatives voted ("How each member
  voted" opens the roll call; an empty `[data-reps-vote]` mount for WP-6); where is the
  evidence ("Official record", on every story). Featured stories expand to the day's
  other lines and up to 4 earlier steps from the bill's action timeline, then link to the
  full history.

**Pages**:
- `/congress` (`pages/congress/index.astro`): the full feed, the record's latest 7 days
  (since 2026-12-17; it was 30 days and 654 stories, and failed the Lighthouse gate), filters, periods, a date-range form, URL parameters `chamber`,
  `show`, `from`, `to`; every month linked under `#months`; a link to `/congress/upcoming`.
  The Phase 5 slot line with `id="cg-upcoming"` is kept verbatim (flag-on build only, as
  before). Breadcrumb now "Today / Congress".
- `/congress/<YYYY-MM>` (`pages/congress/[month].astro`): 48 pages, 2023-01 to 2026-12;
  month calendar, every day newest first with `#d-YYYY-MM-DD`, the measures introduced
  each day in a closed list, previous / next month.
- Styles: `styles/pages/home-feed.css` (C, D, H, the feed); `styles/pages/congress.css`
  (the page; the old inline `<style is:global>` block moved here; the P10 `.cl-act` rules
  are kept for `ActivityItem.astro`, now unused, WP-2's file).

## Checks

Run on the final tree (2026-12-17), one heavy job at a time.

- `cd site && npm run build`: exit 0, `13417 page(s) built` (13,369 before + 48 month pages).
- `npm run test:*`, every script, exit 0:
  - `test:links` OK; `test:file-count` `16839 files, 3161 under the limit`;
    `test:metrics-sections`, `test:grade-labels`, `test:feed-ids`, `test:action-rows`,
    `test:motions`, `test:priorities`, `test:senate-notice`, `test:ms-date` OK;
    `test:flag-off` `13428 HTML/script files ...` OK.
  - `test:contract` / `test:p10-contract`: `19 static routes, 25 page types, 76 anchors
    (3 retired), 7 feed patterns, 3 query-parameter pages, 26 npm script names` OK;
    `/#what-just-happened` no longer reports "replacement not built yet".
  - `test:outcomes` OK but **vacuous**: `0 roll-call lines, 0 with a threshold sentence`.
    It parses the retired `cl-act` rows; the new stories carry `.fs-tally[data-roll]` and
    `[data-threshold]`. home.spec.ts checks those against WP-2's functions instead.
    Request below (WP-2 / WP-14) to re-point the script.
  - `test:vote-share` OK, also vacuous (`0 activity rows`) for the same reason.
  - `test:media`, `test:schedule`, `test:search`, `test:ai-labels`: PENDING (their
    packages have not shipped).
- `uv run ruff check .`: `All checks passed!`
- `uv run checks`: `ALL CHECKS PASSED`, exit 0.
- `CI=true npx playwright test` (full, default workers): `7 failed, 1 skipped, 413 passed
  (1.7m)`. All seven were 30 s timeouts under full parallel load: five `mobile.spec`
  380px layouts (/topics, /congress, two topic pages, /federal), `members.spec` D2 Back,
  and `home.spec` "every figure links..." (a `page.goto` of the 1 MB /congress page). WP-2 and
  WP-5 reported the same mobile pattern.
  - That home test loads /congress up to 18 times, so it now has `test.setTimeout(180_000)`.
    Its equality assertion is unchanged.
  - Rerun alone, `CI=true npx playwright test e2e/home.spec.ts e2e/mobile.spec.ts
    e2e/members.spec.ts --workers=2`: `49 passed (36.1s)`.
  - Earlier rerun on the same build, `e2e/a11y.spec.ts e2e/congress.spec.ts e2e/home.spec.ts`:
    `86 passed (47.9s)`, which covers axe in light and dark on /, /congress and /congress/2026-12.
- pytest: not run. Nothing under `ingest/` or `tests/` changed. Full suite and Lighthouse
  were left to the PR's GitHub checks, as instructed.

### Checks, follow-up (2026-12-17, on the final tree)

- `cd site && npm run build`: exit 0, `13417 page(s) built`.
- Every `test:*` but `e2e` and `lighthouse` (run separately), exit 0: `test:file-count`
  `17457 files, 2543 under the limit`; `test:contract` / `test:p10-contract` `19 static
  routes, 25 page types, 76 anchors (3 retired), 7 feed patterns, 3 query-parameter pages,
  26 npm script names`; `test:flag-off` `13428 HTML/script files` OK; `test:media` OK;
  `test:schedule` OK (`154 item(s) ... 99 rendered row(s)`); `test:links`,
  `test:metrics-sections`, `test:grade-labels`, `test:feed-ids`, `test:action-rows`,
  `test:motions`, `test:priorities`, `test:senate-notice`, `test:ms-date`, `test:outcomes`,
  `test:vote-share` OK; `test:search`, `test:ai-labels` PENDING.
- Lighthouse: the numbers above (`lhci autorun` with the repo's config, server on 4361).
- `uv run ruff check .`: `All checks passed!`; `uv run checks`: `ALL CHECKS PASSED`.
- `CI=true npx playwright test --workers=2`: `1 skipped, 443 passed (2.1m)`, none failed.
  Changed: `home.spec.ts` "every figure links..." accepts `/congress/<month>?` links and
  adds the counts of a split week's two pages; `congress.spec.ts` adds "the page holds 7
  days, says so, and a range reaching earlier is cut and linked".

## Changed tests (every assertion replaced by the new truth; none dropped silently)

`site/e2e/home.spec.ts` (7 old tests, all on the removed P10 homepage):

| Old test | Replaced by |
|---|---|
| "the four parts are in that order in the DOM" (intro, lookup, In Congress, statistics) | "sections present are in A-H order, and C, D and H render" (+ `#what-just-happened` is section D) |
| "no statistic sits above the lookup" (passed vacuously since WP-1) | "every figure links to the filtered records, and the view counts the same" (all 18 scoreboard figures) and "session status and next meeting are omitted, never shown blank" |
| "the hero evidence demo is present, public, and labeled" | "no intro headline, lead picker, evidence demo, ranked band or 97% statistic" (S-09 to S-13) |
| "plays once to its finished frame and stays there" (demo) | folded into the absence test above; the motion question moved to "with reduced motion nothing animates" (section D) |
| "the demo with reduced motion shows the finished frame" | "with reduced motion nothing animates" (every animation in a story has duration 0) |
| "with JavaScript off: the demo shows its finished frame" | "D shows its default window in full and hides the controls; C shows every period" (JavaScript off) |
| "the In Congress band shows at most five rows, each with status, title or text, and a record link" | "every story carries a headline and an official source link" and "a roll-call story's tally and threshold come from its own roll call" (T-2 equals `tallyLine()` of the cited roll; T-3 equals `thresholdSentence()` or is absent; no "winning side") |
| (new) | "filters narrow the list and say how many remain"; section H "each linked day resolves to its anchor on the month page" and no "major" / "significant" |

`site/e2e/congress.spec.ts`: the AES-28 test asserted the superseded ranked-order
disclosure (`details.cg-order`, 6 rules). Replaced by "the window and count lead; days
run newest first; each story cites its source" (asserts `details.cg-order` is gone).
Added: URL parameters apply a figure's view; JavaScript off shows every story; every
month page linked and Upcoming reachable; `/congress/<month>`: calendar anchors resolve,
first month links forward only, axe (wcag2a/2aa/21aa/22aa) light and dark on the latest
month page. All other tests in the file unchanged. `site/e2e/activity.spec.ts`: unchanged.

## New visible copy (non-evaluative; for the owner to read)

Every count and date below is filled from the record at build time.

- **Section C:** "Congress at a glance"; tabs "{Dec 16}", "Week of {Dec 14}", "Week of
  {Dec 7}" (relabelled "Today" / "Yesterday" / "This week" / "Last week" only when true);
  "Latest day in the record", "Calendar week of the latest record", "The week before",
  "(record through {Dec 16})"; columns "Recorded votes", "Measures passed", "Measures
  failed"; rows "House", "Senate"; "Counted from the official record through {Dec 16}. A
  measure counts as passed or failed when the chamber's action line or a recorded vote on
  the measure itself says so; votes on motions and other procedural questions count only
  as recorded votes."; link "Every floor action, newest first"; figure labels for screen
  readers ("{9} recorded votes in the House, {Dec 14 – Dec 16}").
- **Section D and the feed:** "What just happened"; "{Dec 10 – Dec 16}, newest first, from
  the official record"; chips "All", "House", "Senate", "Passed", "Failed", "Major votes",
  "Nominations", "Procedural"; "{Dec 16}", "{Dec 15}", "Last 7 days",
  "Pick a month"; "From", "To", "Show these dates"; status "{n} stories, {range}." / "{n}
  recorded votes in the House, {range}." (also "measures passed", "measures failed",
  "measures became law", "veto or veto-override stories", "recorded amendment votes",
  "recorded votes on nominations"); "Show everything"; "Nothing in the record matches this
  view."; "No floor action or recorded vote is in the record for these dates."; day heads
  "{Monday} {Dec 15, 2026}"; group heads "Decided without a recorded vote", "Procedural
  votes and other floor steps"; "{12} more measures passed or failed without a recorded
  vote this day"; "Floor steps on {13} other measures"; "{71} bills and resolutions
  introduced"; "Every floor action and recorded vote of the last 7 days" (was "... last 30
  days" until 2026-12-17); when a figure's dates reach past the page, "Dates before {Dec
  10} are on the {December 2026} page." / "Dates after {Nov 30} are on the {December 2026}
  page." (the month name is the link).
- **Story:** chamber labels "House", "Senate", "President"; outcome labels (action lines)
  "Became law", "Passed", "Agreed to", "Failed", "Not agreed to", "Presented to President",
  "Vetoed", "Agreed to other chamber's text", "Placed on a calendar" (roll calls print the
  chamber's own result); T-1 phrases: "becomes law", "is vetoed by the President", "faces a
  veto-override vote in the {chamber}", "is presented to the President", "clears both
  chambers", "fails in {chamber} vote", "passes {chamber} in recorded vote", "passes
  {chamber}", "fails in {chamber}", resolutions "agreed to in {chamber} vote", "rejected in
  {chamber} vote", "agreed to in {chamber}", "not agreed to in {chamber}"; ": procedural
  vote in the {chamber}", ": floor action in the {chamber}"; "{Senate} confirms nomination
  {PN1478}", "{Senate} rejects nomination {PN}", "{Senate} procedural vote on nomination
  {PN}", "{House} vote: {question}"; "Recorded vote {question}"; "What the question
  decides" (followed by the ratified motions.ts line); "No recorded vote: there is no roll
  call for this step." (§3.2 D wording); source line "{source}, {date}"; links "How each
  member voted", "Official record", "Bill page", "Bill on congress.gov", "Every step";
  "{n} more lines this day · {n} earlier steps"; "The full action history on the bill
  page" / "on the bill's congress.gov page".
- **Section H:** "Recent history"; "{Nov 23 – Dec 16}, by day and by week"; "Week of
  {date}"; rows "Bills and resolutions introduced", "Recorded votes", "Passed the House",
  "Passed the Senate", "Became law", "Failed", "Vetoes and veto-override votes", "Recorded
  amendment votes", "Recorded votes on nominations"; key "recorded votes", "measures passed
  a chamber", "measures failed", "laws enacted"; cell text "{n} law(s)"; cell labels for
  screen readers ("{Monday}, {Dec 15, 2026}: {9} recorded votes, ... {n} floor stories";
  "after the latest date in the record"); "Every month in the record since January 2023".
- **/congress:** title "Congress"; breadcrumb "Today / Congress"; "Floor actions and
  recorded votes, {Dec 10, 2026} – {Dec 16, 2026}: {n} stories, one per measure per day,
  newest first. Each quotes the official record and links to it."; "This page holds the
  latest 7 days of the record. Days before {Dec 10, 2026} are on the {December 2026} page
  and the other month pages, back to January 2023."; "Earlier months"; "What
  the chambers have scheduled"; "Every month in the record"; month names.
- **/congress/<month>:** "{December 2026}"; breadcrumb "Today / Congress / {December
  2026}"; "{n} stories from the official record, one per measure per day, newest day
  first."; "← {November 2026}", "{month} →", "Last 7 days →" (was "Last 30 days →").
- **Removed:** "In Congress" (page title and heading), the window sentence "Every bill
  action recorded ... in the government's own wording", "How this list is ordered" and its
  six rules and note (S-12), "← Back to the homepage".

## Paths edited, and any exception

All within WP-4's "Owns" list: `site/src/components/home/Scoreboard.astro`,
`WhatJustHappened.astro`, `RecentHistory.astro`; `site/src/components/feed/**` (new);
`site/src/lib/v4/feed.ts`, `scoreboard.ts` (new); `site/src/pages/congress/index.astro`,
`[month].astro` (new; `upcoming.astro` untouched); `site/src/styles/pages/home-feed.css`,
`congress.css`; `site/e2e/home.spec.ts`, `congress.spec.ts`.
Exceptions: `owner-questions-2026-12-17.md` (Part 4; CLAUDE.md sends questions there);
this note and `docs/design/v4/wp-4/` (§7.1 rules 10 and 11). Nothing under `ingest/`,
`tests/` or `data/` changed, so no pytest file covers this package's changes and none
was run. No npm or Python dependency added (`npm ci` installed the existing lock file in
this worktree).

## Screenshots (`docs/design/v4/wp-4/`)

- `v4:shoot` (`--pages home,congress,/congress/2026-12`): `home-*`, `congress-*`,
  `congress-2026-12-*` above the fold at 375, 430, 768, 1024, 1440, 1920 in light and dark,
  full page at 375 and 1440 (capped at 6,000 px by the tool). Sections A and B are still
  WP-3's empty stubs, so section C sits under the header.
- Section crops: `section-{C,D,H}-{375,1440}-{light,dark}.jpg`;
  `section-D-filter-failed-1440-light.jpg`; `section-C-noscript-375-light.jpg`;
  `congress-figure-view-1440-light.jpg` (a scoreboard figure opened on /congress; it is
  the latest-day House figure, 0, and the view says "0 recorded votes in the House").
- Fixed after looking: the feed ran one narrow column with half the 1440 px page empty
  (now: a day's first featured story runs wide, the rest two abreast from 1280 px;
  decided-without-a-vote rows two abreast from 1024); the scoreboard spread three figures
  across empty width (now an 8/4 lead-and-rail with the note in the rail); days below the
  fold rendered blank in full-page captures (`content-visibility` removed; see Not done
  below); a tally under "presented to the President" did not say which vote it
  counted (every featured tally now prints its roll call's question, verbatim); the
  "Week of Last week" header; a day with only presented-to-President lines was not
  linked in the calendar.

## Requests to other owners

- **WP-2 / WP-14:** `test:outcomes` step 4 and `test:vote-share` parse `<li class="cl-act">`
  rows on `dist/index.html` and `dist/congress/index.html`; those rows are gone, so both
  now print "0 roll-call lines" / "0 activity rows" (they check nothing on the built
  pages). Re-point them at `.fs-tally[data-roll]` (attribute `data-tally` = T-2) and
  `[data-threshold]` inside the same `[data-story]`; `site/e2e/home.spec.ts` holds the same
  invariant meanwhile. `ActivityItem.astro` and `recentChamberActivity()` are now unused
  by any page (WP-14: remove once proven unused, with the `.cl-act` rules in
  `congress.css`).
- **WP-14:** add to the final contract baseline: anchor `what-just-happened` on `/`;
  anchors `feed` and `months` on `/congress`; the page type `/congress/[month]`
  (instance `/congress/2026-12`, anchor `feed`; its `d-YYYY-MM-DD` anchors fall under the
  digit exclusion); the `/congress` parameters `chamber`, `show`, `from`, `to`; add one month page to `e2e/fixtures.ts` `PAGES`
  (WP-1's) so axe and the width runs cover it (congress.spec.ts runs axe on it meanwhile).
  After WP-5 merges, the scoreboard can add the House's next meeting from
  `house_floor_log.next_convenes_at` (WP-5's request); the Senate has no source, so its row
  stays omitted.
- **WP-6:** roll-call stories carry an empty, hidden `<div data-reps-vote="<roll id>">`
  inside `[data-story]` for the "how your representatives voted" island.
- **WP-9:** T-4 "what happens next" has a place in `FeedStory.astro` after the official
  line; export a function keyed by bill and stage and WP-4 (or WP-14) renders it.
- **WP-3:** T-1 phrases live in `feed.ts` `EVENT_PHRASES`; the hero should import them
  rather than keep a second table, so a headline reads the same in the hero and the feed.
- **WP-3 (2026-12-17):** on this machine `/` scores 0.79–0.87 for performance (simulated
  LCP 4.0–5.6 s; observed 0.3 s) on both `redesign-v4` and this branch, while CI passes
  it. The four hero portraits at `/photos/450/` are 146–180 KB each and are requested at
  load; they are the largest part of the simulated time (not tested here).
- **WP-14 (2026-12-17):** `/congress` now holds 7 days; month pages carry the rest and
  read the same URL parameters. Add a month page to `lighthouserc.cjs` (a full month is
  near 1 MB of HTML).
- **WP-13:** render `ACTION_RULES`, `EVENT_PHRASES` and the weight and order rules (header
  of `feed.ts`) on `/methods`; say that "Major votes" means a passage or veto-override
  roll call that resolved the measure (§3.2 D).

## Not done

- Month pages are not in the Lighthouse URL list. `/congress/2026-12` is 872 KB of HTML
  (74 KB gzipped) and a full 31-day month is larger; they get the same layout-shift fix
  but were not measured. WP-14: consider adding one month page to `lighthouserc.cjs`.
- No "Major votes" tooltip next to the chip; the definition is in `feed.ts` and goes to
  `/methods` (WP-13 request).
- "Why it matters", "what happens next" and nominee names are absent: they need WP-12's AI
  text, WP-9's stage table and WP-2's `vote_title` backfill. When `vote_title` exists the
  story prints it verbatim already.
- Session status and next meeting (C) are omitted; see the WP-14 request.
- A figure of 0 still links to its (empty) view, which says so.
