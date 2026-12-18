# WP-5 Schedule ingest and What's next (E): status note

Branch `v4-wp5-schedule`, cut from `redesign-v4` at `b35d29871` (after WP-1 and the master
sync). Worktree `../Civic-Ledger-v4-wp5`. Session 2026-12-17. PR into `redesign-v4` (never
master).

## What shipped

**Ingest** (`uv run python -m ingest.schedule`; `--schema` writes the schema). Four
institutional sources (§3.3 rows 1-5, OQ-3 default A), each body cached raw under
`data/raw/` before parsing, one request per second per host, through `ingest/cache.py`:

| Module | Source | Gives |
|---|---|---|
| `ingest/sources/house_floor.py` | Clerk: weekly list XML; floor log XML | Expected floor items (no day, no time); the last legislative day's convening line, next-meeting time and verbatim "adjourn to meet" order |
| `ingest/sources/senate_schedule.py` | Senate: `{year}_schedule.xml`; `hearings.xml` | Tentative non-session periods; Senate hearings (no status field) |
| `ingest/sources/committee_meetings.py` | congress.gov `committee-meeting` API (key from `.env`, header only) | House and Senate meetings with `meetingStatus` |
| `ingest/schedule.py` | all four | §3.3 status mapping, Eastern time, the Senate join, the window, quarantine, output |

Facts found while building, not in §3.3:
- A week with no House list answers **HTTP 200 with an HTML "File Not Found" page**; the
  body is sniffed and the week recorded `not_published`, not an error.
- The congress.gov list filters on **update date, not meeting date** (a Dec 10-17 list held
  a Sep 15 hearing). The run reads 30 days of updates (OQ WP5-4) and keeps meetings whose
  own date is in the window; a detail is re-read only when it changed after the cached copy.
- A Senate meeting's congress.gov `eventId` equals its `identifier` in `hearings.xml`
  (338973 in both). That is the join: one item, status from congress.gov; a hearing
  congress.gov does not list is Tentative.
- The Clerk's floor log carries the next meeting as a field
  (`next-legislative-day-convenes="20261221T09:00"`), not only in free text. Stored as
  `next_convenes_at`; the verbatim order is kept beside it.
- This Python has no time-zone database; the US Eastern rule is written out (no dependency
  added). congress.gov times are UTC; the Clerk and Senate write Eastern with no offset.

A source that cannot be read stops the run and nothing is written. A banned word in an
item's text quarantines it (counted, left out). A congress.gov status outside the table is
left out and listed. Nothing is inferred or promoted.

**Data** (new tree, owned, committed): `data/schedule/latest.json`, `2026-W51.json`,
`2026-W52.json` from the run of 2026-12-17 21:34 UTC: 77 items (55 House Expected floor
items for the week of Dec 14; 8 House and 13 Senate committee meetings, 1 of them
Tentative; 1 Senate non-session period, Dec 21-31). House list for the week of Dec 21: not
published at read time. Quarantined 0, unmapped 0. Floor log: Dec 17, convened 9:00 a.m.
Schema `data/schema/schedule.schema.json`. **These files go stale**: until WP-14 puts the
step in the nightly, the pages say so 36 hours after the read (below).

**Site.**
- `lib/v4/schedule.ts`: reads `latest.json` (walks up to `data/`, because a production
  build moves the module into a chunk at another depth); views; dates; the §3.3 rule table
  (`STATUS_RULES`); `convenedLine()` for WP-3.
- `components/schedule/`: `ScheduleItemRow` (T-8 line: mark + label, day/time only when the
  source gives one, title, committee/measure, source link, "read Dec 17"),
  `ChamberColumn` (periods, floor, committees, each with its empty state),
  `ScheduleViews` (four views, House and Senate side by side; script adds tabs, the
  relative words and the reader-clock stale line; with JavaScript off the views stack).
- `components/home/WhatsNext.astro`: section E (`data-home-section="E"`, `id="whats-next"`),
  four rows per block, link to the full schedule.
- `pages/congress/upcoming.astro`: every item; the sources as last read; the status table
  rendered from `STATUS_RULES`. With no `latest.json` both keep the §3.2 E sentence and
  the official links.
- `styles/pages/schedule.css`: tokens only; both themes.

Done-line evidence: no item without source, status and fetch date (`test:schedule`, data
and every rendered row); "Confirmed" only by the §3.3 mapping (`itemProblems()` plus an
11-case self-test that must fail); an Expected House item prints no day or time (checked
on every rendered row); the Senate floor view is the empty state in every view; a stale
fetch says so (build-time line when older than 36 h, and a script that reveals it on the
reader's clock).

## Checks (2026-12-17, this branch)

| Check | Result |
|---|---|
| `uv run ruff check .` | `All checks passed!` |
| WP-5 pytest with branch coverage | `69 passed`; `ingest.schedule`, `ingest.sources.{house_floor,senate_schedule,committee_meetings}` 100% statements and branches |
| full CI pytest line + the four WP-5 modules, `CI=true GITHUB_ACTIONS=true` | `1611 passed, 16 skipped in 1585.21s (0:26:25)`; `Required test coverage of 100% reached. Total coverage: 100.00%`; exit 0 (the CI line with the four WP-5 `--cov=` targets added) |
| `cd site && npm run build` | `13369 page(s) built`, exit 0 |
| `uv run checks` | `ALL CHECKS PASSED` (banned words now also scan `data/schedule/`) |
| `npx playwright test` | `392 passed, 8 failed, 1 skipped`: 6 are `e2e/home.spec.ts` (known red until WP-4); 2 were `mobile.spec.ts` 30 s timeouts (`/topics`, `/congress`, pages WP-5 does not touch) under load from a second build session; `npx playwright test e2e/mobile.spec.ts` alone: `25 passed` |
| `npm run test:lighthouse` | `Checking assertions against 14 URL(s), 42 total run(s)`, `All results processed!`, exit 0 (includes `/` and `/congress/upcoming`) |

Order: build, every `test:*`, `uv run checks`, Playwright, Lighthouse and pytest ran on the
final code except one change made after them (section E's "full schedule" link is now
omitted when no schedule is ingested; the rendered page with data is unchanged). After
that change: build exit 0, `test:schedule`, `test:contract`, `test:flag-off`, `test:links`
re-run and OK.

`test:*` (last line each):

```
test:links OK — 7335 vote+bill pages each cite their source_url; ...
test:file-count OK — 16787 files, 3213 under the limit.
test:metrics-sections OK — 10 metrics and 5 rankings, each with exactly one section.
test:grade-labels OK — 5 page(s) scanned; every rendered grade label is a ratified string (6 allowed).
test:feed-ids OK: 100991 entries across 2731 feed(s), no duplicate ids.
test:action-rows OK: 22670 action rows across 1082 timeline(s) of 1083 bill page(s) ...
test:motions OK
test:priorities OK (640 member pages; 0 with a list, 640 showing the Q-B empty state)
test:senate-notice: no notice file, no line on any checked page.
test:ms-date: Mississippi data last updated Aug 12, 2026. (3 Mississippi page(s) checked)
test:flag-off OK: 13376 HTML/script files, no future slot, no dev fixture, ...
test:contract OK: 19 static routes, 25 page types, 76 anchors (3 retired), 7 feed patterns, 3 query-parameter pages, 26 npm script names
test:p10-contract OK: (same)
test:outcomes PENDING (WP-2)   test:media PENDING (WP-3)   test:search PENDING (WP-10)   test:ai-labels PENDING (WP-12)
test:schedule OK: 154 item(s) across data/schedule/ follow the §3.3 mapping with source, status and fetch date; 99 rendered row(s) on / and /congress/upcoming match; Senate floor shows its empty state in every view; self-test caught 11 of 11 wrong items.
test:vote-share OK
```

`test:schedule` was seen to bite: the first build rendered the "no schedule" state while
data existed (the path bug above) and it failed with 81 problems.

## Screenshots

`docs/design/v4/wp-5/`: `npm run v4:shoot -- --wp 5 --pages /,/congress/upcoming` (every
width, light and dark, full page at 375 and 1440), plus section E crops: with data, each
view, the stale line (reader clock +3 days), and the no-schedule state (dev server with
`data/schedule/` moved aside for the shot and put back). Files: 28 from `v4:shoot` (`home-*`, `congress-upcoming-*`), `section-e-{day0,day1,week0,week1}-{1440,375}-{light,dark}.jpg`, `section-e-stale-1440-light.jpg`, `section-e-noscript-1440-light.jpg`, `section-e-no-schedule-1440-light.jpg`, `congress-upcoming-no-schedule-1440-light.jpg`. Section E sits below sections A-D, which are still empty stubs (WP-3, WP-4), so on `/` it is near the top today.

Reviewed and changed after looking: week labels shortened to "Dec 14 – 20"; the unpublished-list sentence reworded; schedule links styled as links; heading levels follow the page outline on `/congress/upcoming`; the "full schedule" link hidden when nothing is ingested (it pointed at a page with no items). The no-schedule upcoming-page shot predates that last change, which affects only the homepage link.

## New visible copy (non-evaluative; for the owner to read)

- Section E: "Coming up", "What's next", "The full schedule, with every item".
- "From the official House and Senate schedules, read Dec 17. Each item links to its source."
- Stale: "These schedules were last read on Dec 17, more than 36 hours ago. They may have
  changed since; check the source linked on each item."
- Floor log: "House met Dec 17, convened 9:00 a.m. ET." + the Clerk's order quoted +
  "Clerk of the House, floor log for Dec 17 · read Dec 17".
- View labels: "Thu, Dec 17", "Week of Dec 14"; the script prefixes "Today", "Tomorrow",
  "This week", "Next week" only when true for the reader ("This week · Dec 14 – 20").
- Blocks: "House", "Senate", "Floor", "Committees"; "N more on the House list";
  "N more House committee meetings".
- Item line: status words "Confirmed", "Expected", "Tentative", "Postponed", "Canceled";
  "Rescheduled"; "May be considered the week of Dec 14"; "11:00 a.m. ET"; "Related:";
  "read Dec 17"; publishers "Clerk of the House", "U.S. Senate", "Library of Congress
  (congress.gov)". Status text stored for an unmatched Senate hearing: "The Senate's
  hearings list carries no status". Default period title when the Senate gives none:
  "Expected non-legislative period".
- Empty states: "Civic Ledger has found no official list of measures scheduled for the
  Senate floor that it can read. The Senate posts its floor activity here: Senate floor
  activity." · "No House floor list for the week of Dec 21 had been published when Civic
  Ledger last read the Clerk's site (Dec 17). The Clerk posts it here: House floor, this
  week." · "The House list for the week of Dec 14 names 55 measures that may be considered.
  It gives no day or time. See the week's list." · "No items in the official list for this
  period." · no data: the §3.2 E sentence (unchanged from WP-1's shell).
- `/congress/upcoming`: "Upcoming in Congress"; "What the House and Senate have published
  as coming next, from their official schedules."; "Sources, as last read" (each source,
  publisher, read date, "N items in this period" / "no list published for this period");
  "The machine-readable addresses above are the files Civic Ledger reads. The Senate
  publishes no list of measures scheduled for its floor in a form Civic Ledger has found it
  can read, so no Senate floor item appears here."; "How each status is assigned" with
  "Each status is the source's own word, mapped once. Nothing is moved up: an item a
  source calls expected is never shown as confirmed." and the seven-row table.

## Paths edited outside WP-5's "Owns" list

- `owner-questions-2026-12-17.md`: Part 4, WP5-1 to WP5-4, each with its default taken
  (CLAUDE.md and the session brief send questions there).
- `docs/design/v4/status/WP-5.md`, `docs/design/v4/wp-5/`: §7.1 rules 10 and 11.
- `data/schema/schedule.schema.json`: "schedule schema" is owned; it is not written by
  `ingest/export.py` (WP-14's), so `test_schedule.py` pins it instead.

## Requests to other owners

- **WP-14:** register `python -m ingest.schedule` in `ingest/cli.py` and the nightly after
  `ingest bills` (needs `CONGRESS_API_KEY`, already a secret; about 5 min the first night,
  under a minute after); add to the CI coverage line
  `--cov=ingest.schedule --cov=ingest.sources.house_floor --cov=ingest.sources.senate_schedule --cov=ingest.sources.committee_meetings`
  (100% today); wire `test:schedule` into CI after the build; optionally add
  `("schedule", ScheduleFile)` to `export._SCHEMAS` (then drop the pin in
  `test_schedule.py`). Until the nightly runs it, the committed schedule shows the stale
  line from Dec 19.
- **WP-3:** the status strip's "House met Dec 17, convened 9:00 a.m." is
  `convenedLine(getSchedule()?.house_floor_log ?? null)` from `lib/v4/schedule.ts`;
  `house_floor_log.next_convenes_at` is the next meeting as a dated fact from the Clerk.
- **WP-4:** the scoreboard's "next scheduled meeting" (§3.2 C) can read the same
  `house_floor_log.next_convenes_at` for the House; the Senate has no source (omit the row).
- **WP-13:** `/methods` schedule-sources section: render `STATUS_RULES` from
  `lib/v4/schedule.ts` (as `/congress/upcoming#statuses` does) and say the tree is not
  recomputable, covered by schema and `test:schedule`.
- **WP-1:** `contracts.ts` `ScheduleItem` is unchanged; the extra optional fields live in
  `ScheduleRecord` in `lib/v4/schedule.ts`. If you prefer them in the contract, they are
  listed in `docs/data-contract.md`.

## Not done

- The nightly step and CI wiring (WP-14, above). Without them the data stays as read on
  Dec 17 and the pages show the stale line.
- The Majority Leader's daily schedule (OQ-3 B) is not ingested.
- No "plain-English title" or description for schedule items: only the official wording
  (AI text is WP-12's and covers measures, not schedule items).
- Related politicians per item: no source carries them.
- No e2e spec for the tabs (WP-5 owns no spec file); `test:schedule` covers the built
  HTML, and the tab script was checked by hand in the screenshots.
