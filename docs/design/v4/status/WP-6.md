# WP-6 Your representatives, theme toggle, device storage (F): status note

Branch `v4-wp6-reps`, cut from `redesign-v4` at `63f64c305` (WP-1, 2, 3, 4, 5 merged).
Worktree `../Civic-Ledger-v4-wp6`. Session 2026-12-17. PR into `redesign-v4` (never
master).

## What shipped

**Section F** (`components/home/YourReps.astro`; root `id="your-representatives"`,
`data-home-section="F"`). A picker by state (`#state-pick`), then by House district
(`#district-pick`, shown only for states with more than one seat). For each member:
official portrait (225 px file; initials when the record has none), name linking to
`/m/<id>/1`, party, role and seat ("Senator · Texas", "Representative · Texas, District
7", "Delegate · District of Columbia, At-Large"), the attendance grade as a letter in a
square with its ratified label (`data-grade-label`) and the rate printed by
`display.ts rateBesideGrade`, the member's newest recorded position on a roll call that
resolved a measure (`motions.ts resolvesMeasure`, K-07) with the date, measure, question
verbatim, the result as an `OutcomeMark` (WP-2's `rollOutcome`) and a link to the roll
call, and "Full record". Delegates and the resident commissioner read "Not graded on
attendance: a delegate does not vote on final passage." (the profile pages' rule); a
set-aside member shows the ratified exception label. One credit line for the section:
"Official portraits: U.S. Government Publishing Office, public domain, via
unitedstates/images" (read from WP-3's `data/media/portraits.json`), with the record date.

- **Seats.** Districts come from every House seat held in the current Congress, so a seat
  with no member today still appears and says "No member holds Texas's District 18 seat
  in the record as of Dec 16, 2026." (3 such seats in the 2026-12-16 record: 438 House
  members for 435 + 6 non-voting seats). At-large seats read "At-Large";
  `myreps.ts seatLabel()` never prints "District 0" (tested on JS and no-JS pages).
- **Data.** One inline `<script type="application/json" data-reps-data>` built by
  `components/reps/build.ts`, in a compact wire form (`myreps.ts encodeReps/decodeReps`,
  round trip unit-tested): 53 KB raw, 13 KB gzipped on `/`. It also carries every current
  member's position on the 19 roll calls section D shows. Showing a choice makes no request
  except the portraits (e2e-tested).
- **No JavaScript.** The picker is hidden and every delegation is listed by state inside
  `<noscript>` (names linking to profiles, party, role, seat). With script on that list is
  inert text, so it costs no layout. WP-1's `lighthouse-fixes.spec.ts` invariants hold.

**Remembering the choice** (`lib/v4/myreps.ts`). "Remember on this device" writes
`civic-ledger:my-reps` = `{"state":"TX","district":7}` to localStorage; nothing is written
before that press. On return the section restores the choice. "Forget" deletes it and
resets the picker. A stored value is validated before use (`parseChoice`).

**Header** (`components/reps/HeaderReps.astro`, `header.ts`, `ThemeSwitch.astro`). The
"Find my representatives" link stays the action and the no-script path. Once a choice is
saved, a button takes its place and opens a panel: "Saved on this device", the choice in
words ("Texas, District 7"), "See your representatives", "Forget" (one click), "What is
stored". The panel names no member: the members' data is only on `/`. Escape and an
outside click close it.

**Appearance switch** (`lib/v4/theme.ts` toggle part, `ThemeSwitch.astro`). A header
button opens three choices: Match my device (default; nothing stored), Light, Dark. Light
or Dark writes `civic-ledger:theme`; Match my device deletes it. An inline snippet
(`THEME_BOOT`) applies a stored choice before the page paints; with nothing stored it does
nothing. Hidden without JavaScript, and under 360 px (no room in the bar; see requests).

**How your representatives voted** (`components/reps/island.ts`). Fills WP-4's
`[data-reps-vote="<roll>"]` mounts in roll-call stories: "Your senators · <State>" then
"Sen. <name> (<party>) voted Yes." per senator; on a House roll, for example on the
H.Res. 1696 story of Dec 15, "Your representative · Texas, District 7 / Rep. Lizzie
Fletcher (D) voted No." (as rendered from the record). With a state but no district on a House
roll: "Pick your district to see how your member of the House voted." With no choice every
mount stays hidden. On `/` it follows the picker live; elsewhere
`components/reps/RepsVoteData.astro` (for WP-4 and WP-9 to mount) uses the saved choice.

**Privacy** (`pages/privacy.astro`, `lib/storageDisclosure.ts`,
`components/reps/DeviceStorage.astro`, `tests/test_privacy_accuracy.py`), in this commit
(rule 0). New section `#on-this-device` "Kept in your browser, only if you choose": both
keys by their real names (`STORED_ON_DEVICE`, keys imported from the constants the code
uses), when each is written, what it is used for, how to delete it; that neither is part
of any request; that portraits are loaded from the host and appear in its logs; a live
readout of what this browser holds now and "Delete both". The "today" bullet now says the
site's servers keep nothing and two choices can be kept in the reader's own browser.
`/threat-model`'s "stores nothing in your browser" bullet is replaced (exception below).
The pytest now also fails if site code touches a localStorage key not in the list, or uses
cookies, sessionStorage or IndexedDB at all.

## Checks (2026-12-17)

Run in this worktree after the last code change (one heavy job at a time). Playwright ran
against a preview on port 4366 through an uncommitted copy of `playwright.config.ts` with
only the port changed (4321 is not used by this session); that copy was deleted.

| Check | Result |
|---|---|
| `cd site && npm run build` | `13417 page(s) built in 135.75s` · `Complete!` |
| `test:links` | `source-link check OK — 7335 vote+bill pages each cite their source_url; ...` |
| `test:file-count` | `file-count check OK — 17464 files, 2536 under the limit.` |
| `test:metrics-sections` | `OK — 10 metrics and 5 rankings, each with exactly one section.` |
| `test:grade-labels` | `OK — 5 page(s) scanned; every rendered grade label is a ratified string (6 allowed).` |
| `test:feed-ids` | `OK: 100991 entries across 2731 feed(s), no duplicate ids.` |
| `test:action-rows` | `OK: 22670 action rows across 1082 timeline(s) of 1083 bill page(s) ...` |
| `test:motions` | `OK` |
| `test:priorities` | `OK (640 member pages; 0 with a list, 640 showing the Q-B empty state)` |
| `test:senate-notice` | `no notice file, no line on any checked page.` |
| `test:ms-date` | `Mississippi data last updated Aug 12, 2026. (3 Mississippi page(s) checked)` |
| `test:flag-off` | `OK: 13435 HTML/script files, no future slot, no dev fixture, /accountability public, no gated route ...` |
| `test:contract` / `test:p10-contract` | `OK: 19 static routes, 25 page types, 76 anchors (3 retired), 7 feed patterns, 3 query-parameter pages, 26 npm script names` (`/#state-pick -> /#your-representatives` no longer prints "not built yet") |
| `test:outcomes` | `OK` |
| `test:media` | `OK: ... 618 portrait(s) ... match 618 file(s) ...; self-test caught 14 of 14.` |
| `test:schedule` | `OK: 154 item(s) ...; self-test caught 11 of 11 wrong items.` |
| `test:search`, `test:ai-labels` | `PENDING ... Nothing was checked` (WP-10, WP-12; not passes) |
| `test:vote-share` | `OK` |
| `uv run ruff check .` | `All checks passed!` |
| `uv run checks` | `ALL CHECKS PASSED` |
| `uv run pytest tests/test_privacy_accuracy.py` | `22 passed, 1 skipped` (the skip is the Phase 7 schema half, unchanged) |
| `CI=true npx playwright test` (full) | `454 passed, 5 failed, 1 skipped (1.6m)`. The 5: `mobile.spec.ts` 380px layout on `/congress`, `/federal`, `/topics`, `/topics/policy-area/health`, `/topics/subject/congressional-oversight`, each "Test timeout of 30000ms exceeded". Rerun alone, `mobile.spec.ts --workers=2`: `25 passed`. **Load timeouts, not real failures.** |
| `e2e/reps.spec.ts` (new, WP-6) | `17 passed` |

Coverage gap, named: `test:grade-labels` scans the built `index.html`, but section F's
grade labels are drawn by script from the data block, so that guard does not see them.
The guard for F is `reps.spec.ts` ("each card's grade and latest vote are the record's"),
which checks each label against `data/grades/attendance.json`; the labels themselves are
copied from that file at build time, never typed.

Not run, as instructed: the full pytest suite, Lighthouse. Homepage weight for the
Lighthouse run in CI: `dist/index.html` 357 KB raw (section F adds the 53 KB data block and
a 75 KB no-script list that is inert text with script on).

`e2e/reps.spec.ts` covers: order (F between E and G) and the anchor; TX shows exactly TX,
both senators, then the chosen district; VT At-Large with no district picker; DC delegate,
not graded; each card's grade label and latest-vote position against `data/grades/` and
`data/votes/`; portraits only from `/photos/`; Remember / restore / Forget; the header
panel and its Forget; **nothing leaves the device** (after picking and saving, the only
requests are same-origin portrait files with no query string); vote lines against
`data/votes/` for every roll-call story on `/`; vote lines hidden with no choice; Dark is
stored and set by the inline snippet on the next page, Match my device deletes it;
/privacy names both keys, reads them back and deletes both; axe (wcag2a/2aa/21aa/22aa) on
the filled section and open panels in light and dark; JavaScript off (every delegation,
no picker, no "District 0", no switch); `seatLabel`, `parseChoice`, and the wire-form
round trip.

## Screenshots

`docs/design/v4/wp-6/` (57 files). `npm run v4:shoot -- --wp 6 --pages /,/privacy`:
above the fold at 375, 430, 768, 1024, 1440, 1920 in light and dark, full page at 375 and
1440 light (home is capped at 6000 px, so section F is not in the full-page home shot).
States `v4:shoot` cannot set (localStorage, open panels), from
`docs/design/v4/wp-6/shoot-states.mjs` (`node shoot-states.mjs <site dir> <out dir> <port>`,
with a preview already running on that port) against the same build: `f-empty-*` and `f-filled-*` (375 and 1440, light and dark; saved TX-7),
`story-vote-line-*`, `header-reps-panel-*`, `header-theme-panel-*`, `header-<width>-light`
(every gate width; sideways overflow 0 at all of them), `privacy-device-375-*`. The tall
element shots show the sticky header and bottom bar stitched over the middle of the
section: a capture artifact, not the page.

Looked at and changed before reporting: at 320 px the bar overflowed by 35 px with the
switch, so the switch hides under 360 px (now 0); the card's link rows had uneven 32 px
gaps, now 44 px targets with no extra margin; the data block was 165 KB, now 53 KB.

## New visible strings

All non-evaluative. Fixed labels and sentences; every name, number, date, question and
result in between comes from the record.

Section F (`YourReps.astro`, `render.ts`, `picker.ts`):
- "Who represents you" (meta label) · "Your representatives" (heading)
- "Two senators for your state and one member of the House for your district: how often
  they vote, how they voted last, and their full record."
- "Your state" · "Pick a state…" · "Your House district" · "Pick a district…" ·
  "District <n>" · "At-Large"
- "Not sure which district you live in? The House looks it up from your address on its own
  site." (link to house.gov's "Find your representative")
- "Remember on this device" · "Saved on this device." · "Forget" · "Kept only in this
  browser, and only after you press the button." · "What is stored"
- "Pick your state to see your senators, then your district for your member of the House.
  Once you pick, each recorded vote under “What just happened” also shows how they voted."
- Screen-reader status: "Showing <state>[, District <n> | , At-Large]." · "This browser
  did not allow saving."
- Group heads "Senate" · "House"; role lines "Senator · <state>", "Representative ·
  <state>, District <n>", "Delegate · …", "Resident Commissioner · …"; party words
  "Democrat", "Republican", "Independent"
- "Attendance grade" (links to `/methods#grade-attendance`) · "Recorded a position on
  <rate> of eligible roll calls" · "Not graded on attendance: a delegate does not vote on
  final passage." (resident commissioner: "a resident commissioner") · "No attendance
  grade in the record."
- "Latest vote on a measure" · "Voted Yes" / "Voted No" / "Voted Present" / "Did not
  vote" · "The roll call" · "Full record" · "No recorded vote on a measure in the record."
- "Pick your district to see your member of the House. <State> has <n> House seats."
- "No member holds <State>'s <seat> seat in the record as of <date>."
- "Record as of <date>. Official portraits: U.S. Government Publishing Office, public
  domain, via unitedstates/images."
- Image alt: "Official portrait of <name>"

Vote lines (`render.ts voteLine`): "Your senators · <state>" · "Your representative ·
<state>, <seat>" · "<Sen.|Rep.|Del.|Res. Comm.> <name> (<party letter>) voted Yes." (No,
Present; "did not vote"; "has no recorded position on this roll call") · "Your
representative" + "Pick your district to see how your member of the House voted."

Header: "My representatives" (button name once saved) · "Saved on this device" · "See
your representatives" · "Forget" · "Kept only in this browser." · "What is stored" ·
"Appearance" · "Match my device" · "Light" · "Dark" · "Light or Dark is kept in this
browser so the next page opens the same way. Match my device removes it."

/privacy: the `#on-this-device` section as committed (heading "Kept in your browser, only
if you choose"; the two `STORED_ON_DEVICE` descriptions; the portraits-and-logs paragraph;
"In this browser right now" · "Not stored" · "Delete both" · "Deleted. Neither item is
stored in this browser now."); the changed "today" bullet. /threat-model: the replaced
bullet ("This site's own code sets no cookies. It keeps two things in your browser's local
storage, each only after you ask it to, and neither is sent with any request:" + the
list).

## Exceptions to owned paths

- `site/src/pages/threat-model.astro` (WP-13's): one bullet replaced and one import added.
  It said "This site's own code stores nothing in your browser — no cookies, no saved
  data." That is false the moment this branch ships. Required by K-01 (rule 0: copy flips
  in the same commit as the feature), §8.9 ("Pytest tests that pin site copy
  (`test_privacy_accuracy.py` ...) change in the commit that changes the copy") and the
  pytest's own one-list-two-pages rule. It now says the code sets no cookies and renders
  `STORED_ON_DEVICE`. Restyling is WP-13's.
- `owner-questions-2026-12-17.md`: Part 6 added (rule 1; the brief directs questions there).
- `components/reps/build.ts` is a build-time selector placed in WP-6's component folder
  rather than a new `lib/v4/` file: `lib/v4/myreps.ts` is imported by browser scripts and
  must not import `data.ts` (file system).

## Requests to other owners

- **WP-1 (Layout, shell):** (1) move `THEME_BOOT` (exported by `lib/v4/theme.ts`) into
  `<head>` in `Layout.astro` as `<script is:inline set:html={THEME_BOOT} />` so a stored
  theme applies before the masthead paints; then WP-6 drops its copy from
  `ThemeSwitch.astro`. (2) Add an "Appearance" entry to the phone menu (`shell-drop`) for
  widths under 360 px, where the bar has no room for the switch (the bar overflowed by
  35 px at 320 with it). WP-6 can supply a component. (3) The `meta theme-color` tags
  follow the system setting only; with a forced theme the phone's browser bar keeps the
  system colour (both are navy; low impact).
- **WP-4 (/congress, /congress/<month>):** mount
  `<RepsVoteData rollIds={...the page's story roll ids...} />` once per page so the
  `[data-reps-vote]` lines appear there too. Never on `/` (section F ships the data).
- **WP-9 (/v/<roll>):** add `<div data-reps-vote={rc.id} hidden></div>` near the tally and
  mount `<RepsVoteData rollIds={[rc.id]} />`, so a vote page says how the reader's own
  members voted.
- **WP-13 (/methods, /threat-model):** restyle the replaced storage bullet on
  `/threat-model`; optionally say on `/methods` that "Latest vote on a measure" is the
  newest roll call `resolvesMeasure()` accepts.
- **WP-14:** remove the unlayered `[data-reps-panels] > [data-state] {display:none}` in
  `styles/pages/home-legacy.css` with that file; `reps.css` overrides it meanwhile (its
  last rule says why). Add to the final contract baseline: anchor `on-this-device` on
  `/privacy`; anchor `your-representatives` on `/` is now built.

## Not done, and flags

- The switch is not offered under 360 px (WP-1 request; owner question WP6-6).
- `/congress`, `/congress/<month>` and `/v/<roll>` show no vote lines until WP-4 and WP-9
  mount `RepsVoteData` (requests above). On `/` they work for every roll-call story.
- The header panel names no members on pages other than `/` (their data is only on `/`);
  it shows the saved state and district in words.
- The titles "Del." and "Res. Comm." and the words "Delegate" and "Resident
  Commissioner" come from a hand-written table in `lib/v4/myreps.ts` (by state code, like
  `STATE_NAME`), not from the record, which marks all six only as delegates.
- No address lookup (OQ-10); the picker links to house.gov's own lookup instead (WP6-5).
- "Latest vote on a measure" is, on the 2026-12-16 record, the same roll call for 99 of
  100 senators and for all 432 voting House members (each card shows the member's own
  position on it). Owner question WP6-3 offers the alternatives.
- Sherrod Brown's newest measure-resolving vote is from the 118th Congress (his current
  term starts 2026-12-15 in the record); his card prints that date as recorded.
- Lighthouse not run (instruction); the homepage grew by about 130 KB raw / 25 KB gzipped.
- Owner questions WP6-1 to WP6-6 in `owner-questions-2026-12-17.md` Part 6, each with the
  default taken.
