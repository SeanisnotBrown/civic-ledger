# IMPLEMENTATIONv4.md — Civic Ledger redesign build spec

Adopted 2026-12-17 on branch `redesign-v4` (cut from origin/master `b7c0f8755`).
The guide for the site's user experience is `docs/design/2026-12-17-redesign-prompt.md`
("the prompt"). This file turns it into buildable work. `IMPLEMENTATIONv3.md` ("v3")
still governs the data work of Phases 3-9 and every ground rule this file does not
change.

**How to use it:** read §1 (who decided what) → §2 (what changed in v3) → find your
work package in §7 → read the rows of §3 it names → build → prove its done-criteria →
write its status note → open a PR into `redesign-v4`.

Facts in §3 were checked against the repository at `b7c0f8755` and against the live
official sources on 2026-12-17. Where something could not be verified it says so.

---

## §1 Authority

### 1.1 Owner direction (Sean, 2026-12-17, given in chat and relayed by the copilot)

| # | Ruling |
|---|---|
| OD-1 | `docs/design/2026-12-17-redesign-prompt.md` is the new guide for the site's user experience. **Where it conflicts with v3, the v3 §2 rulings, the Phase 10 rulings, or `MISSION.md`, the redesign prompt wins.** Named explicitly: the homepage order and the removal of the intro and state picker from the lead; the photographic rotating hero; semantic color on outcomes; the new palette and dark mode; the new primary navigation; younger readers as the primary audience. |
| OD-2 | **AI-written plain-English text publishes labeled as AI-written and not yet reviewed by a person.** Owner approval before publishing is no longer required; the label is. The `/methods` sentence saying nothing is written by an automated process changes in the same commit as the first AI text (rule 0). |
| OD-3 | **Merge to master and publish after the full gate passes** is allowed for this redesign. |
| OD-4 | Build model: Opus 5.5 builds what this file specifies. Several build sessions run in parallel, each in its own git worktree and branch. |

### 1.2 Copilot calls (2026-12-17; the copilot's, not Sean's; his to confirm or change)

| # | Copilot call |
|---|---|
| CC-1 | Photography: only official member portraits and public-domain U.S. government images, with source, licence and attribution stored beside each image, self-hosted. Where no qualifying image exists the hero uses a designed type-only layout. No AI-generated photographs, no stock. |
| CC-2 | Not overridden by the prompt, because the prompt asks for the same thing: nothing false or falsely framed (rule 0); no invented grades, weights, quotes, schedule items or motives (rules 5 and 6; prompt §10, §11, §14); existing URLs, feeds, data contracts, calculations and pipelines are preserved; secrets from `.env`; raw API responses cached. |
| CC-3 | Paid API spend: any single run expected over $10 is not started; it is written up as an owner question with the estimate. |

### 1.3 Order of authority

For the site's user experience: OD-1..4 → the prompt → this file → v3 where §2 below
says it stands → `MISSION.md` as amended 2026-12-17. For Phases 3-9 data work
(statements, grading, bill text, outreach, accounts): v3, unchanged, except rule 7 as
amended by OD-2 for plain-English text only (§6.1).

Architect defaults in this file (marked **default**) are neither owner rulings nor
copilot calls. Each is reversible and is listed in `owner-questions-2026-12-17.md`.

---

## §2 What changes in v3, and what stands

### 2.1 Superseded (24)

| # | v3 ruling (old) | Now (new) | Source |
|---|---|---|---|
| S-01 | "When the spec and this document pull in different directions, this document [MISSION] wins"; v3 is "the only spec" | For site UX the order in §1.3 applies; the prompt outranks both | OD-1 |
| S-02 | Rule 7: AI-written text is labeled and human-approved before it publishes | AI-written plain-English text publishes labeled "AI-written. Not yet reviewed by a person." No approval step | OD-2 |
| S-03 | §2 "AI content" row, §4.6, Phase 5 acceptance: label "AI summary, reviewed"; "never an unreviewed one" | The label is the §6.3 wording; unreviewed text publishes after the automatic guards in §6.4 | OD-2 |
| S-04 | Rule 3: one phase at a time (as applied to design work) | The redesign runs as parallel work packages (§7). Rule 3 still binds Phases 3-9 | OD-4 |
| S-05 | Rule 11: commit as `P<N>: <what>` | Redesign commits are `V4-WP<n>: <what>` (this commit: `V4: guide and build spec`) | OD-4 |
| S-06 | MISSION §2: two audiences, "it must not pick one over the other" | Primary audience: younger Americans, casual voters, people who find politics confusing or boring. Enthusiasts and researchers keep full depth (prompt §1) | OD-1 |
| S-07 | MISSION §6: the homepage "welcomes a newcomer and tells them what the site is and why it exists" | The homepage is a daily congressional briefing; the first screen delivers information (prompt §6) | OD-1 |
| S-08 | §4.1 and "Homepage order, final" (ruling 3, 2026-11-30), with the two earlier homepage-order rows: intro → lookup → In Congress → statistics | Prompt §6 order: A masthead and status · B hero · C Congress at a glance · D What just happened · E What's next · F Your representatives · G Accountability spotlight · H Recent history | OD-1 |
| S-09 | "Homepage headline" (H1 "Know what the people you vote for actually do.") and "Q-A answered" (intro shipped verbatim on the homepage) | Both leave the homepage. **Default:** kept verbatim as the lead of `/methods` (OQ-11) | OD-1 |
| S-10 | "Homepage entry point: find your representatives by state first" and P10-Q7 (the state dropdown is the one finder, in the hero) | Section F, lower on the page: state and district picker, remembered on the device; a compact "Find my representatives" action in the header | OD-1 |
| S-11 | Ruling 4 and P10-Q1: a public animated evidence demo in the hero | The hero is the rotating story banner. The evidence demo is not rendered (its file is left in place, unused) | OD-1 |
| S-12 | "In Congress order, revised" (ranked: failed roll calls first, ... nothing ordered by topic) and the row it revised | The feed is chronological with filters (prompt §6 D); lead stories follow the published rule R-LEAD (§5.2). Neither is ordered by party or topic | OD-1 |
| S-13 | "The 97% headline: keep, moved down into the stats area"; "the 97% fact is the only statistic left" | Off the homepage. Reworded to the metric it measures ("never reached a recorded roll-call vote") wherever it appears (prompt §13). **Default:** `/votes` and `/methods#floor-votes` (OQ-12) | OD-1 |
| S-14 | Ruling 6: primary navigation Members, Congress, Rankings, Methodology; nav label "Members" | Today, Congress, Politicians, Votes & Bills, Accountability, Search, plus "Find my representatives". Methodology, corrections, sources, privacy move to the footer and secondary navigation. Routes do not move (`/federal` stays) | OD-1 |
| S-15 | Ruling 6: Rankings gated behind the flag until Phase 4 grades exist | `/accountability` is public now and carries only validated measures (§3 G). Rankings of grades that do not exist stay gated on `/rankings` | OD-1 |
| S-16 | "Visual direction picked: Direction 1, Newsroom" (warm canvas, one accent, Inter + Source Serif 4) | The §4 design system (prompt §4 palette, light and dark, Source Serif 4 + Source Sans 3) | OD-1 |
| S-17 | Same row: "Vote positions and outcomes carry no color" | Outcomes carry semantic color plus a shape and a label (§4.4). Vote positions (yea, nay, present, not voting) still carry no hue: that half stands | OD-1 |
| S-18 | Ruling 8: the builder proposes two or three directions; this file mandates no hex value, font family or copy | The design system is decided in §4 | OD-1; the copilot's brief for this file asked for decisions, not options |
| S-19 | Ruling 10: six increments, the owner approves each from screenshots before the next starts | Parallel work packages; screenshots are produced for review after the fact, not as a gate | OD-3, OD-4 |
| S-20 | Ruling 1: nothing from the design branch merges to master without the owner's yes | Merge and publish after the full gate passes (§8.9) | OD-3 |
| S-21 | Ruling 11, first half: Phase 10 "changes presentation only" | The redesign changes structure, adds routes and adds data. The second half (no route, feed, query parameter or data contract lost) stands: K-03 | OD-1 |
| S-22 | §4.9: chamber statistics cut from the homepage | Section C, a time-windowed House and Senate scoreboard, returns. The cut of dataset count tiles stands | OD-1 |
| S-23 | "Verdict wording: factual count. No labels, no character words" | Statement-versus-action comparisons gain the prompt §11 assessment vocabulary (Consistent, Partially consistent, Inconsistent, Insufficient evidence). **Nothing publishes with a label until the owner ratifies the rule that assigns it (rule 5; OQ-7).** The member-level factual count stays | OD-1 |
| S-24 | Phase 10 conflict list item 20: WCAG 2.2 AA is "a design aim", not a requirement | WCAG 2.2 AA is a gate (axe tags in §8.5); LCP and CLS are asserted (§8.4) | OD-1 |

### 2.2 Amended (4)

| # | v3 ruling | Amendment |
|---|---|---|
| A-01 | Ruling 9: verify at 320, 390, 768, 1440 px | Mobile-first stands. Gate widths: 320, 375, 430, 768, 1024, 1440, 1920. Screenshots at the six prompt §19 widths, light and dark |
| A-02 | Ruling 2: the public site shows only what is real; no "Coming" labels; unbuilt slots behind one flag | Stands, with one addition: where the prompt asks for a truthful empty state (What's Next, prompt §6 E), the section is public and says what the record holds today. An empty state states a fact about the record; it never announces a future feature |
| A-03 | Rule 12: update `STATUS.md` before ending any session | A work-package session writes `docs/design/v4/status/WP-<n>.md` instead (parallel sessions cannot all edit one 50-line file). Only WP-14 and non-v4 sessions edit `STATUS.md` |
| A-04 | "Bill titles clamp to two lines" with "Show the full title" | Where a plain title exists (§6), the official title sits behind "View official wording" (prompt §7). Where the official title is the display title, the clamp stands |

### 2.3 Stands (do not reopen)

| # | Ruling | Note for the redesign |
|---|---|---|
| K-01 | Rule 0: never publish something false or falsely framed; copy flips in the same commit as the feature | Binds every template, every AI text, every empty state |
| K-02 | Rules 1, 2, 4, 5, 6, 8, 9, 10, 13 | Rule 1 for anything evaluative; rule 5 (no unratified threshold, weight, grade or label rule publishes); rule 6 (facts, never motive); rule 8 (the privacy page describes what is stored, §7 WP-6) |
| K-03 | No existing route, feed, query parameter, data contract, calculation or pipeline is lost (ruling 11 second half; CC-2) | Enforced by `test:contract` (§8.1) |
| K-04 | Grade categories (final five), default weights, Consistency timing, fixed cutoffs, the attendance bars ratified 2026-08-13 | The prompt's extra dimensions (transparency, committee participation, ethics) "require separately approved methodology": not built |
| K-05 | Contradiction vs compromise; the motive rule; Q-B; Q-J; Q-K; the Phase 3 rulings of 2026-10-23; per-statement owner approval | OD-2 does not reach statement categories (**default**, OQ-8) |
| K-06 | Left/right placement by the party-majority rule (ruling 7); bars, not dots (2026-12-02) | Restyled only |
| K-07 | The motion table, its per-position lines and its three silences; "a tally is a measure's margin only when the roll call resolved the measure"; the Clerk's amendment line verbatim; Senate amendment sponsors not published | This is the site's plain-language source for procedure. Rendered from `site/src/lib/motions.ts`, never retyped |
| K-08 | Timeline page size and the `/m/<id>/<page>` URL scheme | URL contract |
| K-09 | Odds of passage: historical rate by stage, labeled an estimate (Phase 5) | Not built in v4; no odds figure appears |
| K-10 | P10-Q2 (planned-category copy stays off the public page), P10-Q3 (one switch, `PUBLIC_FUTURE_SLOTS`), P10-Q4 (`/ms` takes the shared look; no file under `site/src/pages/ms/` is edited), P10-Q5 (two official sources, two rows) | `test:flag-off` stays (§8.2) |
| K-11 | The category keeps the name Consistency (ruling 5) | The profile section is titled "Statements vs actions" (prompt §9); the graded category is still Consistency |
| K-12 | Hidden: States tab, `/threat-model` link, build commit in the footer. No values lists, no "every fact links to its source" banners | The prompt bans repeated explanations of the site's purpose too |
| K-13 | Fonts self-hosted; the site makes no third-party request | Applies to images, search and schedule data as well |
| K-14 | AI model named per task in `data/config/ai.yaml`, prompt text versioned beside it, every call through `ingest/ai.py`, per-run cap `5.00` raised only by the owner | §6 |
| K-15 | CI checks kept: banned words, symmetry, classification, integrity, grade-label guard, source-link trace, file count, feed ids, action rows, e2e with axe, Lighthouse at or above 0.90 | §8 says how each changes |
| K-16 | Repo is public; never-sell promise withdrawn; statement sources; snapshots; outreach; anti-echo order; phase order of 3-9 and 11 | Untouched |

### 2.4 Overlap with Phase 5

v4 takes over the presentation half of Phase 5: the bill page layout, the homepage
feed, plain-English summaries (as amended by OD-2) and upcoming items (Q-D, §3.3).
Phase 5 keeps: odds by stage (task 2) and anything needing bill text by section. The
stage model (task 1) is built by WP-9 as a hand-written table and recorded in
`docs/data-contract.md`.

---

## §3 Data availability

Checked in the repo at `b7c0f8755` (manifest `generated_at` 2026-12-16T22:35:12Z).

### 3.1 What exists

| Data | Count | Where | Notes |
|---|---|---|---|
| Members, 118th-119th | 640 (557 `serving`) | `data/members/` | chamber, state, district, party, terms, ids. 16 records carry `district: 0` |
| Portraits | 618 of 640 | `site/public/photos/{bioguide}.jpg` | 225x275 only. Source unitedstates/images (GPO photographs; the project records GPO's assurance they are public domain; its own files CC0). The source also offers `450x550` and `original` (typically 675x825) |
| Roll calls | 3,622 (1,963 House, 1,659 Senate) | `data/votes/` | question, result (the chamber's own word), totals, party totals, `vote_class`, bill link, official `source_url`. Latest: House 2026-12-15, Senate 2026-12-16 |
| Individual recorded votes | 1,009,084 | `data/votes/` | per member per roll call |
| Bills | 40,057 | `data/bills/` | official title, type, policy area, subjects, sponsor, cosponsors, actions with time and source system, CBO links. **Only 1,052 have a `/b/` page** (those that reached a recorded vote) |
| Bill events | 174,323 in 48 months (2023-01 to 2026-12) | `data/events/`, published at `/events/<month>.json` | types IntroReferral, Floor, Committee, Calendars, President, BecameLaw, Discharge, ResolvingDifferences |
| Topics | 33 policy areas, 974 subjects | `data/topics/` | official vocabulary |
| Committees | seats for 531 members | `data/committees/membership.json` | current assignments only; no hearings, no meetings |
| Legislation per member | 640 files | `data/legislation/` | sponsored, cosponsored, became-law flag |
| Absences | 37,052 | `data/absences/` | stated reason almost always empty |
| Metrics and rankings | 5 rankings | `data/metrics.json`, `data/rankings/` | attendance, sponsored, cosponsored, cross-aisle support, enacted rate; each with its method on `/methods` |
| Grades | attendance only: 630 graded, 10 exceptions | `data/grades/attendance.json` | bars A 99, B 97, C 95, D 90; `min_eligible` 50; `formula_version` 1 |
| Statements | **0** | `data/statements/` | `data/priorities.json` has no members; `list_wording_ratified: false` |
| AI text | none | — | `ingest/ai.py` and `data/config/ai.yaml` exist for statement triage and categorizing only |
| Schedule, hearings, session status | none | — | §3.3 |
| Vote threshold | **no field** | — | §3.4 |
| Bill text, bill summaries | none | — | only titles, subjects and action lines |
| Nominee names | none | — | a nomination roll call's `question` reads "On the Nomination PN1272-4" |
| Reader storage | none | — | no `localStorage`, `sessionStorage` or cookie is used anywhere in `site/src` |
| Site search | per page only | `/federal` (`q`), `/v/<roll>` list, `/topics` | no global search, no index |

Hosting limit: 20,000 files on the current Workers plan; the last recorded build is
16,575 files; the check warns at 18,000.

### 3.2 Homepage sections A-H and pages (prompt §6, §8-§12)

"Empty state" is the default copy; a session may tighten the wording but not the claim.

| Section | Real data today | Missing | Truthful empty state / rule |
|---|---|---|---|
| **A** Masthead and daily status | Record date (`manifest.generated_at`); date of the last recorded vote per chamber; branding, navigation | **Session status** for either chamber (nothing ingested; the site builds nightly and cannot know "in session now"). Search (WP-10) | Never "LIVE", never "in session". The strip reads: "House · last recorded vote Dec 15" · "Senate · last recorded vote Dec 16" · "Record updated Dec 16". If WP-5's House floor log lands: "House met Dec 17, convened 9:00 a.m." as a dated fact |
| **B** Rotating hero | Stories built from events + roll calls (outcome, tally, date, source link); portrait of a named member | Plain-English headlines (§6); any landscape photograph with a verified licence (§3.5); an image manifest | Headline falls back to template T-1 (§5.1). No qualifying image: the type-only slide. Fewer than 4 stories in 7 days: widen to 14 days; still fewer: show what exists, no padding |
| **C** Congress at a glance | Per chamber and period: recorded votes held, measures passed, measures failed (from roll calls and action codes) | Session status; next scheduled meeting | Those two rows are omitted, not shown blank. Periods are labeled with their dates. The word "Today" appears only when the reader's date equals the record date (set by script; the built page prints the date) |
| **D** What just happened | Chronological events; filters House, Senate, Passed, Failed, Major votes (`vote_class` passage or veto override, measure-resolving), Nominations, Procedural; history back to 2023-01 through the existing `/events/<month>.json`; "what happened"; evidence link; how any member voted on a roll call | "Why it matters" and "what it would change" (need a source text, §6); "what happens next" (WP-9 table); nominee names (§3.4) | A missing line is absent, never filler. Voice votes and unanimous consent show the official action line and "No recorded vote: there is no roll call for this step." "How your representatives voted" shows only on roll-call stories |
| **E** What's next | **Nothing** | All of it; sources in §3.3 | "Civic Ledger does not carry the House and Senate schedules yet. The chambers publish them here:" + the official links. After WP-5: real items by source with the source's own status; a chamber or view with no item says "No items in the official list for this period." |
| **F** Your representatives | Delegation by state; district; portrait or initials; party; chamber; attendance grade and rate; most recent measure-resolving vote and the member's position; profile link | Address lookup (the Census geocoder is unverified and would send a reader's address to a third party; not built, OQ-10). Remembering a choice (new, WP-6) | Picker by state, then district for House members. At-large seats read "At-Large", never "District 0". Members with no grade show the ratified exception label from `data/grades/` |
| **G** Accountability spotlight | Attendance grades; attendance rate; sponsored, enacted and enacted-rate measures; cross-aisle support; missed measure-resolving votes (absences x `vote_class`) | Statements versus votes and campaign commitments (0 statements); changes in voting behavior (no metric); any second grade | Only measures with a method on `/methods` appear, each labeled as a measured fact or a calculated grade, with dates, covered-set size and a link to the full ranking. Selection is mechanical (R-SPOT, §5.3). Absent categories are not shown |
| **H** Recent history | By day: bills introduced, passed by each chamber, became law, failed, vetoes and override votes, amendment votes, nomination votes; a bill's full action history | "Major" and "significant" (the record carries no such mark); nominee names | Counts and rows per day in a compact calendar; no item is called major. Amendment votes are "recorded amendment votes" |
| **§8** Directory | Portrait, name, party, state, district, chamber, attendance grade and rate, compare; filters chamber, party, grade, text search, sort (URL parameters `chamber`, `grade`, `party`, `q`, `sort` are a contract) | A state filter control, current/former filter, term filter (data exists; controls do not); "policy area" (not a member attribute in the record: not offered); recent activity per row (derivable: date of last recorded vote) | Card view and table view over the same rows. New filters add URL parameters; none is renamed |
| **§9** Profile | Portrait, identity, time in office, serving status, attendance grade, compare, official record link, committees (current members only), sponsored and cosponsored bills, party-side bars, paged timeline | Statements vs actions (0 statements); any grade beyond attendance; "recent changes" (no metric) | Section navigation lists only sections with data. Former members show no committee section. The page URL stays `/m/<id>/<page>`; anchors `grades`, `work`, `activity` stay |
| **§10** Report card | Attendance: formula, covered dates, source, bars, exclusions, sample size | Every other dimension; an overall grade | Attendance is labeled "Attendance grade", never an overall grade. Measured facts (rankings) sit beside it labeled as facts. Future dimensions stay behind the flag (K-10) |
| **§11** Statements vs actions | The statement schema, `StatementCard`, the priorities file (empty) | Statements; the label-assignment rule (OQ-7) | Component built and shown only in a flag-on build with labeled sample content. Public pages keep the Q-B empty state |
| **§12** Bill page | Official title, number, type, latest action, sponsor, cosponsors, recorded votes, CBO links, link to the text on congress.gov, full action timeline | Plain title, "what it would change", "who could be affected" (§6); stage model (WP-9); the text itself; pages for 39,005 bills with no recorded vote | Bills without a page link to congress.gov as today. No summary: the block is absent. Progress shows only stages the table maps; an unmapped action leaves the tracker at the last mapped stage |
| **§12** Vote page | Question with the ratified plain-meaning line, result, yea / nay / present / not voting, party breakdown, every member's position, searchable list, related bill, official roll call link | **Required threshold** (§3.4); a visual chamber diagram (new); nominee names | No threshold marker until the field is ingested. The result always comes from the recorded `result`, never from comparing counts |

### 3.3 Floor and committee schedule (v3 Q-D)

Fetched 2026-12-17. "Verified" means the URL loaded and showed what is described.

| Source | Publisher | Covers | Machine-readable | Verified | Carries |
|---|---|---|---|---|---|
| `docs.house.gov/floor/` | Clerk of the House (content from the Majority Leader and the Committee on Rules, per the page) | House floor, the coming week | `https://docs.house.gov/floor/Download.aspx?file=/billsthisweek/YYYYMMDD/YYYYMMDD.xml` | Yes, week of 2026-12-14 | `<floorschedule week-date>`; three `category` types, each worded "Items that may be considered ..."; per item `legis-num`, `floor-text`, added/updated stamps. **No day or time of consideration.** Some `legis-num` values are placeholders ("S. ____") |
| `clerk.house.gov/floor/YYYYMMDD.xml` | Clerk of the House | House floor, actions already taken | Yes | Yes, 2026-12-17 | `legislative_day`, timed `floor_action` entries, the convening line; the next meeting only in free text ("adjourn to meet at 9:00 a.m. on Monday ...") |
| `senate.gov/legislative/2026_schedule.xml` | U.S. Senate | Days the Senate expects **not** to be in session | Yes | Yes | Titled "Tentative 2026 Legislative Schedule"; `beginDate`, `endDate`, `action` |
| `senate.gov/general/committee_schedules/hearings.xml` | U.S. Senate | Senate committee hearings | Yes | Yes | `committee`, `sub_cmte`, `type`, ISO date and time, `room`, `matter`. **No status field**, no bill or witness fields |
| `api.congress.gov/v3/committee-meeting/{congress}/{chamber}` | Library of Congress | House and Senate committee meetings | Yes (JSON, needs the API key already in `.env`) | Documentation only; no call was made | `meetingStatus` (Scheduled, Canceled, Postponed, Rescheduled), `date`, `type`, `title`, committees, related bills and nominations, witnesses |
| `senate.gov/legislative/floor_activity_pail.htm` | U.S. Senate | Today's convening time and yesterday's summary | **No** | Yes | No scheduled measures |
| `docs.house.gov/Committee/Default.aspx` | Clerk of the House | House committee calendar, weekly | No (ASP.NET postbacks) | Yes | Use the congress.gov API instead |
| `house.gov/legislative-activity` | house.gov | A calendar grid | No | Yes | Showed "There is no legislative activity available at this time." Not a source |
| `majorityleader.gov/schedule/` | The Majority Leader's office (a leadership office, not the institution) | House daily plan with meeting times and "first and last votes expected" | No | Yes | Wording such as "Legislation that may be considered", "Postponed Suspension". Mixed past and future entries on one page |

**Default (OQ-3):** institutional sources only, rows 1-5. The Majority Leader's page is
not ingested. **No verified official machine-readable list of measures scheduled for the
Senate floor exists**; that view keeps a truthful empty state with the Senate's link.

Status mapping, fixed (the prompt's five words; nothing is promoted):

| Source says | Site status | Shown as |
|---|---|---|
| House weekly list, any category | **Expected** | "May be considered this week" (the source's phrase). No day, no time |
| Committee meeting `Scheduled` | **Confirmed** | date and time with "ET" |
| Committee meeting `Rescheduled` | **Confirmed** | with "Rescheduled" beside it |
| Committee meeting `Postponed` / `Canceled` | **Postponed** / **Canceled** | kept in the list, struck through, never removed silently |
| Senate hearings XML (no status field) | **Confirmed** only when the same meeting is `Scheduled` in the congress.gov API; otherwise **Tentative** | |
| Senate non-session period | **Tentative** | "State work period, Dec 21 - Dec 31 (tentative)" |

Ingestion needed (WP-5): four fetchers through `ingest/cache.py` (raw cached first,
rule 4), one request per second, output `data/schedule/<iso-week>.json` plus
`data/schedule/latest.json`, each item `{id, chamber, kind, title_official, bill_ids,
committee, starts_at, status, status_source_text, source_url, source_publisher,
fetched_at}`; schema in `data/schema/`; a nightly step after `ingest bills`. Every item
shows its `fetched_at` date, because a schedule read last night can be stale by morning.

### 3.4 Vote thresholds and nominee names (prompt §13)

- The stored roll call has **no requirement field**. `site/src/lib/data.ts` `marginOf()`
  takes `Math.max(yea, nay)` and `ActivityItem.astro:57` prints it as "on the winning
  side". **88 of 3,622 roll calls failed with more yeas than nays**; none passed with
  more nays than yeas. H.R. 11236 (roll 345, 242-177, failed) is one of the 88.
- The official files carry what is needed, verified 2026-12-17:
  House `clerk.house.gov/evs/2026/roll345.xml` has `<vote-type>2/3 YEA-AND-NAY</vote-type>`
  (roll 364, a simple-majority passage, has `YEA-AND-NAY`). Senate
  `vote_119_2_00309.xml` has `<majority_requirement>1/2</majority_requirement>`,
  `<vote_title>Motion to Invoke Cloture: Philip Axt to be U.S. District Judge ...</vote_title>`
  and `<vote_document_text>` with the nominee and office.
- Neither parser reads those elements today (`ingest/sources/clerk_house.py`,
  `ingest/sources/senate_xml.py`). The House action line sometimes carries the
  requirement in words ("(2/3 required)"); the Senate's does not.
- WP-2 adds `requirement`, `vote_title` and `document_text` to the roll call (null =
  not collected, the existing sentinel), filled from the cached XML the row already
  cites, the way `ingest vote-amendments` fills amendment fields.

### 3.5 Photography

- Verified: unitedstates/images portraits (GPO, public domain per the project's record)
  at 225x275, 450x550 and `original` (typically 675x825).
- **Not verified:** any landscape image source. The Architect of the Capitol's terms page
  returned 404 on 2026-12-17; usa.gov's copyright page describes government works and
  their exceptions but does not itself state the public-domain rule.
- Consequence: the largest verified image is about 675 px wide. **A full-bleed
  photograph across a 1440 px hero is not possible with qualifying images today.** §5.2
  designs for that. Adding a landscape source is OQ-1.

---

## §4 Design system (decisions)

Tokens live in `site/src/styles/tokens.css` (WP-1). Contrast figures are WCAG 2 ratios
computed for this file; WP-1 re-computes them in a committed table and fails its own
done-criteria on any text pair under 4.5:1 or any control boundary under 3:1.

### 4.1 Palette, light

| Token | Value | Job | Contrast |
|---|---|---|---|
| `--canvas` | `#FAFAF8` | page ground | — |
| `--surface` | `#FFFFFF` | raised rows, fields | — |
| `--sunk` | `#F1F3F2` | quiet panels, table stripes | — |
| `--ink` | `#101820` | text | 17.12 canvas · 17.89 surface · 16.06 sunk |
| `--ink-2` | `#344054` | secondary text | 10.01 · 10.46 · 9.39 |
| `--ink-3` | `#5A6472` | metadata | 5.74 · 6.00 · 5.38 |
| `--navy` | `#102238` | masthead band, hero ground, footer | white on it 16.06; `#C5CEDA` 10.10; `#5CCFC7` (links on navy) 8.57 |
| `--accent` | `#006B66` | links, primary and selected controls, focus ring | 6.10 · 6.37 · 5.72; white on it 6.37; on tint `#E3F1F0` 5.50 |
| `--rule` | `#E1E5E8` | hairlines (decorative) | 1.21 |
| `--rule-strong` | `#8691A0` | control borders, on canvas and surface only | 3.06 · 3.20 |

### 4.2 Palette, dark

Follows `prefers-color-scheme`; a manual toggle arrives with WP-6 (it stores a choice,
so it ships with its privacy line). Tokens under `:root[data-theme="dark"]` and the
media query.

| Token | Value | Contrast (canvas · surface · raised) |
|---|---|---|
| `--canvas` | `#0B121A` | — |
| `--surface` | `#121C27` | — |
| `--raised` | `#1A2633` | — |
| `--ink` | `#E8ECEF` | 15.84 · 14.48 · 12.91 |
| `--ink-2` | `#B6C0CB` | 10.21 · 9.33 · 8.32 |
| `--ink-3` | `#93A0AE` | 7.06 · 6.45 · 5.76 |
| `--navy` | `#0A1626` | ink on it 15.29 |
| `--accent` | `#4FC4BC` | 8.92 · 8.15 · 7.27; `#06211F` on it 8.00 |
| `--rule` | `#243242` | decorative |
| `--rule-strong` | `#64748A` | 3.95 · 3.61 · 3.22 |

### 4.3 Party and grade colors

| Token | Light | Dark | Rule |
|---|---|---|---|
| `--party-d` | `#2C59A6` (6.51 canvas; white on it 6.80) | `#86ABF0` (8.15) | Party identification and party vote breakdowns only. Never beside a grade as its color, never on an outcome |
| `--party-r` | `#B02A45` (6.16; 6.44) | `#F2909F` (8.30) | same |
| `--party-i` | `#6A6862` (5.33; 5.57) | `#AEACA6` (8.29) | same |
| `--grade-a..f` | `#2F6B3C` `#5F7A1C` `#8A6D06` `#B4530F` `#4F3B33`, white letter 6.38 / 4.90 / 4.92 / 5.02 / 10.47 | `#6FBF82` `#A9C25A` `#D9B84A` `#EE9A5C` `#C3A79B`, letter `#0B121A` 8.47 / 9.46 / 9.77 / 8.44 / 8.35 | The owner-approved P10 ramp is kept in light: green to umber, never red or blue, so a grade never reads as a party. A grade is always a letter in a square with its label; the square shape separates it from an outcome mark |

### 4.4 Outcome colors

Color is never the only signal: every outcome carries a shape and a printed label.

| Outcome | Shape | Light (text on canvas; on its tint) | Dark (on canvas; on its tint) | Applies to |
|---|---|---|---|---|
| Passed | filled circle | `#1A7A3E` 5.16; on `#E6F3EA` 4.71; white on fill 5.39 | `#58C383` 8.56; on `#12301F` 6.50 | results the table in `outcome.ts` maps to passed: "Passed", "Agreed to", "Bill Passed", "Nomination Confirmed", "Became law" ... |
| Failed | hollow circle with a slash | `#A8433B` 5.69; on `#F8E9E7` 5.04; white on fill 5.95 | `#F08C84` 7.88; on `#3A1C1A` 6.46 | "Failed", "... Rejected", "... Defeated" ... |
| Scheduled | diamond | text `#8A5A00` 5.67; on `#FBF0D9` 5.24; fill `#E0A021` only with `--ink` on it (7.86) and a `#8A5A00` edge | `#F0B84D` 10.46; on `#33270E` 8.12 | schedule items Confirmed or Expected |
| Pending | dashed circle | `#5A6472` 5.74; on `#ECEFF2` 5.20 | `#9AA7B5` 7.68; on `#1E2935` 6.02 | Tentative items; measures awaiting the next step |
| Decided (neutral) | square outline | `--ink-2` | `--ink-2` | results that are neither: "Veto Sustained", points of order, rulings of the chair, Speaker elections. Shown in the chamber's own words |

`site/src/lib/v4/outcome.ts` holds one closed table from the chamber's exact `result`
string to an outcome. `test:outcomes` fails the build on any `result` in `data/votes/`
the table does not list (41 distinct strings today). Nothing infers an outcome from
the counts.

**The mark describes the question that was voted on, and the label names that
question.** Green or red is used only when the roll call resolved the measure itself
(the existing `resolvesMeasure()` rule, K-07) or a nomination. A procedural question
("Motion to Table Agreed to", "Cloture Motion Rejected", "Motion to Proceed Agreed to")
takes the neutral Decided mark and the chamber's own words, because "agreed to" on a
motion to table means the underlying matter was set aside: a green mark there would
read as the bill passing.

Vote positions keep ink and pattern only (S-17): in a tally bar yea is solid ink, nay
is a hatched ink tint, present and not voting are outlined.

### 4.5 Type

| Role | Family | Phone | From 1024 px | Weight |
|---|---|---|---|---|
| Display (hero headline) | Source Serif 4 | 28/32 | 44/48 | 600 |
| H1 | Source Serif 4 | 26/30 | 36/42 | 600 |
| H2 | Source Serif 4 | 21/26 | 26/32 | 600 |
| H3 | Source Sans 3 | 17/22 | 19/24 | 600 |
| Lead | Source Sans 3 | 17/26 | 19/28 | 400 |
| Body | Source Sans 3 | 16/24 | 16/24 | 400 |
| Small | Source Sans 3 | 14/20 | 14/20 | 400 |
| Meta label | Source Sans 3 | 12/16, uppercase, 0.06em | same | 600 |
| Figure (tallies, grades) | Source Sans 3, `font-variant-numeric: tabular-nums lining-nums` | 28/32 | 40/44 | 600 |

- Source Serif 4 is already self-hosted (weight 600, Latin). WP-1 adds Source Sans 3 as
  one variable woff2 per subset (Latin, Latin-ext), weights 400-700, and removes the
  Inter preload. Both are SIL OFL 1.1; the licence text ships beside the files in
  `site/public/fonts/`. Inter's files stay on disk until WP-14 confirms nothing loads them.
- Two preloads at most: Source Sans 3 Latin and Source Serif 4. `font-display: swap`.
- Every count, tally, percentage, grade and date column uses tabular figures.

### 4.6 Space, grid, shape, motion

| Item | Decision |
|---|---|
| Spacing scale | 4, 8, 12, 16, 24, 32, 48, 64, 96 px (`--space-1` .. `--space-9`) |
| Content width | 1320 px maximum; gutters 16 px under 768, 24 px to 1279, 32 px from 1280 |
| Grid | 4 columns under 768, 8 to 1023, 12 from 1024. Editorial asymmetry: lead column 7-8 of 12, rail 4-5 |
| Breakpoints | 480, 768, 1024, 1280, 1600 |
| Corners | 2 px on controls and inputs; 0 on story blocks, hero and tables; no pill badges |
| Separation | hairline rules and space, not boxes; a border only where a control needs its boundary |
| Header | sticky; 64 px, 48 px after 80 px of scroll; phone 52 px |
| Phone bottom navigation | Today, Congress, Politicians, Search; under 768 px; 56 px plus the safe-area inset; the page reserves the same space so nothing sits under it |
| Tap targets | 44 x 44 CSS px minimum; 24 x 24 is the WCAG 2.2 floor and is never the design |
| Focus | 2 px `--accent` ring with a 2 px offset, on every interactive element, both themes |
| Motion | `--dur-ui` 180 ms, `--dur-ui-slow` 240 ms, `--dur-editorial` 560 ms, easing `cubic-bezier(.2,.7,.2,1)`; hero interval 8000 ms. No scroll hijack, no parallax, no count-up, no skeleton unless a fetch is really pending |
| Reduced motion | under `prefers-reduced-motion: reduce` the hero does not auto-rotate, images do not move, transitions are instant; nothing is reachable only through animation |
| Images | AVIF with WebP fallback, explicit width and height, `loading="lazy"` except the first hero image (`fetchpriority="high"`); no carousel image is preloaded |

---

## §5 Rules for stories, the hero and the spotlight

### 5.1 Deterministic text (templates from the record; no model involved)

| # | Text | Built from | Example |
|---|---|---|---|
| T-1 | Fallback headline | official short title + an event phrase from a fixed table keyed by outcome | "Banning Congressional, Presidential and Judicial Stock Trading Act fails in House vote" |
| T-2 | Tally line | `totals` | "242 Yes · 177 No · 1 Present" |
| T-3 | Threshold sentence | `requirement` (WP-2) and the recorded `result` | "A majority voted yes, but this vote needed two-thirds and fell short." Printed only when the record carries the requirement. A computed "needed" count appears only for a requirement whose denominator rule is listed, with its citation, in `site/src/lib/v4/requirements.ts`; the session verifies each citation at its official source before adding the row |
| T-4 | What happens next | a hand-written table keyed by the mapped stage (WP-9), silent where it has no row | "Passed the House. It goes to the Senate." A failed motion is never described as the bill being dead (prompt §7) |
| T-5 | How a representative voted | the member's position on that roll call | "Rep. Adams voted Yes." |
| T-6 | Motion meaning and per-position lines | `site/src/lib/motions.ts` (ratified, K-07) | unchanged |
| T-7 | Scoreboard, calendar and status-strip labels | counts by chamber and period | "House · 16 recorded votes · Dec 7 - Dec 13" |
| T-8 | Schedule item line | §3.3 fields and status mapping | "Expected · May be considered this week · H.R. 3307" |
| T-9 | Glossary definitions and tooltips | a hand-written file, `site/src/content/glossary.md` (the banned-words allowlist already names this path) | one or two sentences per term |

Every hand-written table is rendered in full on `/methods` from the module itself.

### 5.2 The hero and R-LEAD (lead-story rule, **default**, OQ-2)

Candidates: measure-resolving floor events in the last 7 days of the record (14 if
fewer than four). One story per measure. Order:

1. Became law.
2. A veto, or a veto-override roll call (either result).
3. Cleared both chambers (presented to the President, or differences resolved).
4. Failed on a recorded roll call that resolved the measure.
5. Passed a chamber on a recorded roll call that resolved the measure.
6. A nomination confirmed or rejected on a recorded roll call.

Within a tier: newest first, then the bill id. At most six slides, at most two
nominations. **Not used:** party, sponsor, topic, vote closeness as a proxy for
controversy, or "public impact" — the record carries no measure of impact, and
`/methods#lead-stories` says so in those words.

Hero layout, decided:

- An edge-to-edge `--navy` band, 400-500 px tall from 1024 px, shorter on a phone, with
  the start of section C visible beneath it at 1440x900 and 375x812.
- Each slide: meta label (chamber · outcome mark), headline, one sentence (T-3 or the
  outcome in a sentence), tally or status, date, one link to the full record.
- **Image rule.** (a) A story about one named person (a nomination, or a measure whose
  slide names its sponsor) uses that member's official portrait in a side panel no
  wider than its 450x550 file allows at 1.25x, captioned with the name and role.
  (b) A landscape photograph is used only when `data/media/images.json` holds one with
  a verified source, licence and credit, at least 1920 px wide, that depicts the
  chamber or office where the action happened. None exists today. (c) Otherwise the
  **type-only slide**: display type on navy with the tally as the graphic. No generic
  Capitol stock, no AI image.
- Behavior: 8 s rotation; crossfade; previous, next and a visible pause/resume button;
  numbered story rail that works without waiting; swipe; arrow keys when focused;
  pauses on hover and on focus; no auto-rotation under reduced motion. With JavaScript
  off, all slides render as a stacked list.
- Any slide showing AI text carries the §6.3 label in its meta line.

### 5.3 R-SPOT (accountability spotlight rule, **default**, OQ-9)

One measure per day, rotating in a fixed order through the measures that have a method
on `/methods` (attendance grade, enacted rate, cross-aisle support, sponsored,
cosponsored). For that measure the spotlight shows the three highest and three lowest
ranked serving members of each chamber, with the value, the covered-set size, the dates
covered and a link to the full ranking. No member is hand-picked, the same rule applies
to every party, and the words are the measure's name and value only.

---

## §6 AI-written text

### 6.1 Scope of OD-2

OD-2 covers **plain-English text about measures**: the three fields in §6.2. It does
not cover statement triage or categories (v3 Phase 3, K-05), grades, assessment labels,
or anything in §5.1.

### 6.2 What is AI-written

| Field | Limit | Written from | Used on |
|---|---|---|---|
| `plain_title` | 10 words | official title + the CRS summary | headlines (joined to a T-1 event phrase), bill page, feed rows |
| `summary` — what the measure would do | 20-40 words | the CRS summary | feed, hero sentence, bill page |
| `why_it_matters` — who or what it applies to | 30 words | the CRS summary | feed, bill page |

Source text: the Congressional Research Service summary from the congress.gov bill
endpoint (`.../bill/{congress}/{type}/{number}/summaries`; the API documentation
describes these as "written by CRS legislative analysts"). The path and the item fields
are documented but were not called on 2026-12-17: WP-12 confirms them with one cached
call before building on them. **A measure with no CRS summary gets no AI text at all**
and renders from §5.1. The CRS summary itself is shown beside the AI text behind "View
official wording", attributed to CRS. Bill text is not used in v4.

### 6.3 Label

Every element carrying AI text is wrapped by `site/src/components/ai/AiText.astro`,
which stamps `data-ai-text` and prints, adjacent and visible:

> AI-written. Not yet reviewed by a person.

with a link to `/methods#ai-text` and a "Report a problem" link (today that leads to an
issue list nobody watches: OQ-6). The wording changes
only by owner decision. If a person later reviews an item, that is a separate label and
a separate owner decision; nothing in v4 writes "reviewed".

### 6.4 Production

1. `ingest/bill_summaries.py` fetches CRS summaries into `data/raw/` (cached first), one
   request per second.
2. `ingest/ai_text.py` builds the request and calls **only** through `ingest/ai.py`:
   input hash, raw response cached under `data/raw/anthropic/`, one audit line per call
   in `data/quality/ai-calls/` (hashes, tokens, cost; never text or key), per-run cap.
3. Tasks in `data/config/ai.yaml`, prompt files under `ingest/prompts/`, each pinned by
   `prompt_sha256`: `summarize_measure` (`claude-opus-5-5`, effort `medium`) and
   `check_measure_text` (`claude-sonnet-5-5`, effort `medium`). No `temperature`. The
   session confirms model ids and prices against the current model documentation
   before the first call, as `ai.yaml` records was done on 2026-10-09.
4. Guards, all automatic, all before anything is written to the published tree:
   schema and length; the banned-words list; every number in the output appears in the
   source text; `check_measure_text` reads the source and the output and must return
   every sentence as supported. Any failure: nothing is published for that measure, it
   renders from §5.1, and the failure is counted in the run report.
5. Output: `data/ai-text/bills/<bill_id>.json` — the three fields, `model`,
   `prompt_version`, `input_sha256`, `source_url` of the CRS summary, its version date,
   `generated_at`, `status: "ai_unreviewed"`. Schema in `data/schema/`. This tree is not
   recomputable, so `verify-recompute` does not cover it; an integrity check does
   (every file validates; every `input_sha256` matches the current source, else the
   file is stale and is not rendered).
6. **Count before spend** (v3 Phase 3 decision 4 pattern): the run prints how many
   measures, the estimated cost, and stops if the estimate passes the `ai.yaml` cap or
   $10 (CC-3).

Estimate, unmeasured: about $0.06 per measure for both calls at the `ai.yaml` prices.
First run scope (**default**, OQ-4): measures with a floor outcome in the last 30 days
that have a bill page — 53 on 2026-12-17, about $3. All 1,052 bill pages would be about
$59: over $10, not started. AI text is not part of the nightly until the owner adds the
API key as a repository secret and sets a ceiling (OQ-5); until then a session runs it
by hand. Sean's standing $50 trip cap (`STATUS.md`) counts every run.

### 6.5 Disclosure and corrections

- `/methods` gains `#ai-text`: what is AI-written, from what source, which model and
  prompt version, the guards, the label, and how to report a problem. Its lead sentence
  ("nothing is written, summarized, or characterized by an automated process") is
  replaced **in the same commit that publishes the first `data/ai-text/` file** (rule 0,
  OD-2). Both strings live in `site/src/lib/v4/disclosure.ts` so one commit flips them.
- `test:ai-labels` (§8.7) fails the build if AI text and the disclosure disagree in
  either direction.
- Withdrawal: `data/ai-text/withdrawn.json` lists `{bill_id, field, date, reason}`; a
  withdrawn field renders from §5.1. Each withdrawal is a `correction:` commit, so it
  appears on `/corrections` through the existing `uv run corrections`.
- A regenerated text replaces the file; history is git. Official records and Civic
  Ledger text are always visually distinct: official wording is quoted and attributed,
  AI text is labeled, template text is neither.

---

## §7 Work packages

### 7.1 Rules for every package

1. **Worktree and branch.** `../Civic-Ledger-v4-wp<n>`, branch `v4-wp<n>-<slug>`, cut
   from `redesign-v4` after WP-1 has merged into it (WP-1 itself cuts from `redesign-v4`
   now). A session works only in its own worktree. It never switches, edits, stashes or
   commits in another worktree, and never removes one.
2. **Ownership.** A session edits only the paths its package owns. WP-1 creates every
   shared file, including stubs for the others; after WP-1 merges, each file has exactly
   one owner. A needed change in someone else's file is written in the status note as a
   request, not made.
3. **Frozen files** (no package edits them unless listed as its owner):
   `site/src/lib/data.ts`, `site/src/lib/display.ts`, `site/src/lib/motions.ts`,
   `site/src/lib/flags.ts`, `site/package.json`, `site/astro.config.mjs`,
   `ingest/cli.py`, `ingest/sources/congress_gov.py`, `ingest/ai.py`,
   `.github/workflows/*`, `STATUS.md`, `MISSION.md`, `CLAUDE.md`, `AGENTS.md`, both
   spec files, everything under `site/src/pages/ms/`, `data/config/thresholds.yaml`,
   every existing feed and data endpoint (`site/src/pages/**/feed.xml.ts`,
   `site/src/pages/events/**`) with `site/src/lib/atom.ts`, `topicFeed.ts` and
   `actions.ts`, the gated pages (`account/`, `tools/`, `rankings/`, `p10-preview/`)
   and the `e2e-flag-on/` suite. **Any path no package lists is WP-14's and is frozen
   for everyone else.**
4. **New code goes in new files:** selectors in `site/src/lib/v4/<name>.ts` (importing
   from `data.ts`), components in the package's own folder, styles in the package's own
   file under `site/src/styles/pages/`. New ingest modules run as
   `uv run python -m ingest.<module>`; WP-14 registers them in `ingest/cli.py` and the
   nightly.
5. **Data.** `data/raw/` is in the main checkout only and is gitignored; never copy,
   move or delete it. A package commits **new** data trees it owns. It never commits
   regenerated files under `data/votes/`, `data/bills/`, `data/events/`, `data/members/`
   or any tree the nightly writes: the code and schema merge, and the nightly (or WP-14)
   regenerates. Site code treats a missing new field as "not collected".
6. **No new npm or Python dependency** without a line in the status note saying why the
   platform could not do it. Fonts and images are files, not dependencies.
7. **Fixtures.** Sample content exists only in dev and flag-on builds, wrapped in
   `data-dev-fixture`; `test:flag-off` fails a production build that contains one.
8. **Copy.** New visible wording is non-evaluative, and listed in the status note for
   the owner to read afterwards. Anything evaluative (a cutoff, a label rule, a
   judgment word) stops and goes to `owner-questions-2026-12-17.md` (rule 1).
9. **Checks before the PR:** `uv run ruff check .`; the pytest line from
   `.github/workflows/ci.yml` with `CI=true GITHUB_ACTIONS=true`; `cd site && npm run build`; `uv run checks`; every `test:*`; `npx
   playwright test`; `npm run test:lighthouse`. One full gate at a time on the machine.
   Stop processes only by a PID the session started.
10. **Screenshots.** `npm run v4:shoot` writes to `docs/design/v4/wp-<n>/`: every changed
    page above the fold at 375, 430, 768, 1024, 1440 and 1920 px in light and dark, and
    the full page at 375 and 1440 in light. The session looks at them and fixes what
    reads as a generic dashboard before it reports done (prompt §19).
11. **Finish.** Status note `docs/design/v4/status/WP-<n>.md` (what shipped, checks with
    their output, new copy, requests to other owners, what is not done), commit
    `V4-WP<n>: <what>`, push, PR into `redesign-v4`. Never into master.

### 7.2 HOTFIX-1 (not a work package; may run today)

The "winning side" sentence is false on the live site for failed supermajority votes
(§3.4). Minimal fix on a branch from master: `ActivityItem.astro` prints the tally and
drops the "winning side" claim; `marginOf` keeps `sharePct` only for the existing sort.
Files: `site/src/components/ActivityItem.astro`, `site/src/lib/data.ts` (that function
only), one e2e assertion. A worktree for it already exists
(`../Civic-Ledger-votemath`, branch `fix-vote-threshold-share`, no commits); this file
does not direct that worktree. WP-2 then builds the full outcome model.

### 7.3 The packages

**WP-1 — Foundation.** *Every other package rebases onto this.*
- Scope: tokens (§4), base and shell styles, the split of `global.css` into
  `tokens.css`, `base.css`, `shell.css` and one file per page family (existing rules
  moved verbatim into their page file, not restyled); fonts; `Layout.astro` with the
  new header (wordmark, primary navigation of S-14, search field shell, "Find my
  representatives" mount point linking to `/#your-representatives`), sticky compact
  behavior, phone bottom navigation, footer with the secondary links; the `ui/`
  primitives restyled plus `OutcomeMark`, `Tally`, `MetaLabel`, `Tooltip`; dark theme
  by media query; `index.astro` rewritten as a composition of eight section components
  (stubs that render nothing) so no later package edits it; `/search` page shell with a
  no-script fallback; contracts in `site/src/lib/v4/contracts.ts` (types `Story`,
  `Outcome`, `ScheduleItem`, `AiTextRecord`, `SearchEntry`) and stub modules
  `outcome.ts`, `aitext.ts`, `schedule.ts`, `disclosure.ts`, `myreps.ts` returning
  "nothing" until their owners replace them; `components/ai/AiText.astro` stub; the
  test tooling of §8 (`v4:shoot`, `test:contract`, width and theme coverage, registered
  script names).
- Owns: `site/src/styles/**`; `site/src/components/Layout.astro`;
  `site/src/components/shell/**`; `site/src/components/ui/**`;
  `site/src/components/Badge.astro`; `site/public/fonts/**`; `site/src/pages/index.astro`;
  `site/src/pages/404.astro`; `site/src/lib/v4/contracts.ts`, `nav.ts`, `theme.ts`;
  `site/package.json`; `site/playwright.config.ts`; `site/lighthouserc.cjs`;
  `site/e2e/widths.spec.ts`, `a11y.spec.ts`, `mobile.spec.ts`, `fixtures.ts`,
  `lighthouse-fixes.spec.ts`;
  `site/scripts/v4-shoot.mjs`, `check-contract.mjs`, `check-flag-off.mjs`;
  `docs/design/v4/contract-baseline.json`; `docs/design/v4/tokens-contrast.md`.
  After merge, each stub passes to the owner named below.
- Done: every existing page renders in the new shell and tokens in both themes with no
  page-level layout rewritten; header fits one row at 320 px; no sideways scroll at any
  gate width; the navigation's six destinations resolve (new routes exist as shells
  with a truthful one-line state); `/ms` pages take the new look with no file under
  `pages/ms/` changed; the contrast table has no failing pair.
- Checks: rule 9 in full; `test:contract` with the v4 baseline; axe in both themes.
- Screenshots: `/`, `/federal`, one member page, `/congress`, one bill, one roll call,
  `/methods`, `/ms`, `/search`, 404.

**WP-2 — Outcomes, thresholds, vote math.**
- Scope: §3.4 ingestion (`requirement`, `vote_title`, `document_text`) from cached XML;
  the closed result table and `test:outcomes`; `requirements.ts` with cited denominator
  rules; T-2 and T-3; replacement of the margin logic; the prompt §13 regression set
  (simple majority, two-thirds, three-fifths, ties, failed with majority support,
  procedural, cloture, present votes, not voting, voice votes, unanimous consent,
  different denominators) against real roll calls named in the test; an audit of every
  other percentage and headline on the site, findings in the status note.
- Owns: `ingest/vote_requirements.py`; `ingest/sources/clerk_house.py`,
  `ingest/sources/senate_xml.py`; `ingest/models.py` (roll call fields only);
  `data/schema/` roll call schema; `tests/test_vote_requirements.py`;
  `docs/data-contract.md` (votes section); `site/src/lib/v4/outcome.ts`,
  `requirements.ts`; `site/src/lib/data.ts` (`RollCall`, `ActivityMargin`, `marginOf`
  only); `site/src/components/ActivityItem.astro`; `site/scripts/check-outcomes.mjs`;
  `site/e2e/unit/outcome.spec.ts`.
- Done: no page states or implies a winner from counts; all 88 failed-with-majority
  roll calls render as failed with no "winning side" wording; every `result` string is
  mapped; a roll call with no `requirement` shows no threshold.
- Checks: rule 9; pytest coverage for the new parser branches.
- Screenshots: a two-thirds failure, a simple passage, a cloture vote, a nomination.

**WP-3 — Masthead status and hero (A, B).**
- Scope: status strip; R-LEAD in code and on `/methods#lead-stories` (text handed to
  WP-13 as a request); hero per §5.2 with all three slide kinds; the media manifest and
  `test:media`; 450x550 portraits fetched by the existing polite fetcher.
- Owns: `site/src/components/home/StatusStrip.astro`, `Hero*.{astro,tsx}`;
  `site/src/lib/v4/stories.ts`, `media.ts`; `site/src/styles/pages/home-hero.css`;
  `data/media/**`; `site/public/media/**`; `site/public/photos/450/**`;
  `ingest/photos.py`; `docs/data-contract.md` (photographs section);
  `site/scripts/check-media.mjs`; `site/e2e/hero.spec.ts`.
- Done: hero works by keyboard, swipe, pause and with JavaScript off; no auto-rotation
  under reduced motion; first slide image is the only eager image; no image without a
  manifest entry; the next section is visible at 1440x900 and 375x812; Lighthouse on
  `/` at or above 0.90 with CLS under 0.1.
- Screenshots: `/` at all widths, each slide kind, reduced-motion and no-script states.

**WP-4 — Scoreboard, feed, recent history, `/congress` (C, D, H).**
- Scope: section C with period views; the chronological feed with filters, featured /
  standard / compact weights, stories grouped by measure with an expandable timeline,
  procedural activity separated but present; history views over `/events/<month>.json`;
  section H calendar; `/congress` as the full feed and `/congress/<month>` pages (48).
- Owns: `site/src/components/home/Scoreboard.astro`, `WhatJustHappened.astro`,
  `RecentHistory.astro`; `site/src/components/feed/**`; `site/src/lib/v4/feed.ts`,
  `scoreboard.ts`; `site/src/pages/congress/**` except `upcoming`;
  `site/src/styles/pages/home-feed.css`, `congress.css`; `site/e2e/activity.spec.ts`,
  `congress.spec.ts`, `home.spec.ts`.
- Done: every figure links to the filtered records behind it; every story has an
  official source link; anchor `cg-upcoming` still exists; the feed works without
  JavaScript for the default window.
- Screenshots: `/` sections C, D, H; `/congress`; one month page.

**WP-5 — Schedule ingest and What's next (E).**
- Scope: §3.3 in full; section E with Today, Tomorrow, This week, Next week and separate
  chambers; `/congress/upcoming`; the House floor log's convening line and the verbatim
  "adjourn to meet" sentence, attributed; `test:schedule`.
- Owns: `ingest/schedule.py`; `ingest/sources/house_floor.py`, `senate_schedule.py`,
  `committee_meetings.py`; `data/schedule/**`; schedule schema; `tests/test_schedule*.py`;
  `site/src/lib/v4/schedule.ts`; `site/src/components/home/WhatsNext.astro`;
  `site/src/components/schedule/**`; `site/src/pages/congress/upcoming.astro`;
  `site/src/styles/pages/schedule.css`; `site/scripts/check-schedule.mjs`;
  `docs/data-contract.md` (schedule section).
- Done: no item without source, status and fetch date; "Confirmed" only by the §3.3
  mapping; an Expected House item shows no day or time; the Senate floor view is the
  truthful empty state; a stale fetch (older than 36 hours) says so.
- Screenshots: section E with data and in each empty state; `/congress/upcoming`.

**WP-6 — Your representatives, theme toggle, device storage (F).**
- Scope: picker by state and district; At-Large wording; the saved choice in
  `localStorage`; header action panel; "how your representatives voted" on roll-call
  stories (a small island the feed and vote page mount); the manual light/dark toggle;
  the `/privacy` disclosure of both stored items in the same commit.
- Owns: `site/src/components/home/YourReps.astro`; `site/src/components/reps/**`;
  `site/src/lib/v4/myreps.ts`, `theme.ts` (toggle part, passed from WP-1);
  `site/src/pages/privacy.astro`; `site/src/lib/storageDisclosure.ts`;
  `tests/test_privacy_accuracy.py`; `site/src/styles/pages/reps.css`;
  `site/e2e/reps.spec.ts`.
- Done: works with no account; clearing is one click; nothing leaves the device;
  `/privacy` names both keys and what each is for; "District 0" appears nowhere.
- Screenshots: section F empty and filled; the header panel; `/privacy`.

**WP-7 — Politician directory and compare (§8).**
- Scope: card view and table view; new filters (state, current/former, term) as added
  URL parameters; share links; search and filters first, no intro paragraphs; the
  P10 fixes D1, D2, D3, D6 kept working.
- Owns: `site/src/pages/federal/index.astro`; `site/src/lib/columns.ts`;
  `site/src/components/MemberBrowser.tsx`,
  `Compare.tsx`, `charts/Histogram.astro`, `charts/BandLegend.astro`,
  `slots/GradeRowCell.astro`, `slots/CompareGrades.astro`;
  `site/src/components/directory/**`; `site/src/pages/compare.astro`,
  `pairing.astro`; `site/src/styles/pages/politicians.css`;
  `site/e2e/members.spec.ts`, `compare.spec.ts`.
- Done: parameters `chamber`, `grade`, `party`, `q`, `sort` and `/compare?m=` behave as
  before; the page stays the Lighthouse target it is today at or above 0.90.

**WP-8 — Profile, report card, statements vs actions (§9-§11).**
- Scope: the profile header; section navigation limited to sections with data; overview
  of recent measure-resolving votes; report card per §3.2 §10; the §11 comparison
  component in a flag-on build only.
- Owns: `site/src/pages/m/**`; `site/src/components/MemberStats.astro`, `VoteRow.astro`,
  `StatementCard.astro`, `charts/DotStrip.astro`, `charts/PartySideBars.astro`,
  `charts/SplitBar.astro`; `site/src/components/profile/**`; the `slots/` files for
  category cards, overall grade, verdict line, weight sliders, context sentence,
  outreach and absence; `site/src/styles/pages/profile.css`;
  `site/e2e/drilldown.spec.ts`, `serving-note.spec.ts`.
- Done: a reader gets identity, status, the attendance grade and the latest votes
  without scrolling past one screen on a phone; `test:grade-labels` and
  `test:priorities` pass unchanged; the attendance grade is never presented as overall.

**WP-9 — Bill and vote pages (§12).**
- Scope: bill page top block; the stage table and tracker by measure type; T-4; vote
  page with threshold marker (when WP-2's field exists), chamber diagram with an
  equivalent table, party breakdown, searchable positions.
- Owns: `site/src/pages/b/**`, `v/**`; `site/src/components/ActionRow.astro`;
  `site/src/components/bill/**`, `vote/**`; `slots/BillBlock.astro`,
  `BillSummary.astro`, `StageTracker.astro`, `UpcomingItems.astro`, `phase5.ts`;
  `site/src/lib/v4/stages.ts`, `next-steps.ts`; `site/src/styles/pages/bill.css`,
  `vote.css`; `docs/data-contract.md` (stage mapping section).
- Done: `test:links`, `test:action-rows`, `test:feed-ids`, `test:motions` pass
  unchanged; every chart has a text or table equivalent.

**WP-10 — Search, Votes & Bills index, topics.**
- Scope: a build-time index (members, states, districts, the 1,052 paged bills, bill
  numbers, topics, roll calls), fetched on first focus; grouped autocomplete; all-bill
  title search through shards of at most 20 files loaded on request; bills without a
  page link to congress.gov; `/votes` and `/votes/<month>` (48); topic pages restyled.
- Owns: `site/src/pages/search/**`, `votes/**`, `topics/**`;
  `site/src/components/search/**`, `TopicPage.astro`; `site/src/lib/v4/search.ts`;
  `site/src/styles/pages/search.css`, `votes.css`, `topics.css`;
  `site/scripts/check-search.mjs`; `site/e2e/search.spec.ts`.
- Done: every index entry resolves to a built page or an official URL; the header field
  costs nothing until focused; topic feed counts unchanged (33 and 974).

**WP-11 — Accountability (G).**
- Scope: `/accountability` with one tab per validated measure; R-SPOT; section G;
  facts and grades labeled apart.
- Owns: `site/src/pages/accountability/**`;
  `site/src/components/home/AccountabilitySpotlight.astro`;
  `site/src/components/accountability/**`; `slots/RankingList.astro`;
  `site/src/lib/v4/accountability.ts`; `site/src/styles/pages/accountability.css`.
- Done: every figure equals `data/rankings/` and `data/grades/`; `/rankings` stays
  gated and unbuilt in a flag-off build; symmetry check unchanged.

**WP-12 — AI text.**
- Scope: §6 in full, through the first run of §6.4.
- Owns: `ingest/bill_summaries.py`, `ingest/ai_text.py`; `ingest/prompts/summarize_measure/**`,
  `check_measure_text/**`; `data/config/ai.yaml` (the two new tasks);
  `data/ai-text/**`; its schema; `tests/test_ai_text*.py`;
  `site/src/lib/v4/aitext.ts`, `disclosure.ts`; `site/src/components/ai/**`;
  `site/scripts/check-ai-labels.mjs`.
- Done: the count-before-spend report is in the status note; spend is in the ledger; no
  AI text renders without the label; the `/methods` sentence flips in the commit that
  adds the first file; a withdrawn field falls back.

**WP-13 — Reference pages.**
- Scope: `/methods` restructured into section partials with a section index, reading
  its lead and AI section from `disclosure.ts`; new sections for lead stories,
  outcomes, schedule sources, the spotlight rule; the S-09 text as its lead; the 97%
  wording of S-13; `/corrections`, `/states`, `/threat-model` restyled.
- Owns: `site/src/pages/methods.astro`, `methods/**`, `corrections.astro`,
  `states/**`, `threat-model.astro`; `site/src/components/methods/**`,
  `slots/MethodsCategory.astro`; `site/src/content/glossary.md`;
  `site/src/styles/pages/reference.css`; `tests/test_public_repo_claims.py`;
  `site/e2e/reference.spec.ts`.
- Done: every anchor in the contract baseline still exists; `test:metrics-sections`
  passes unchanged.

**WP-14 — Integration, gates, release.**
- Scope: merge order (WP-1; then 2, 5, 12; then the rest); register ingest modules and
  nightly steps; wire the new checks into CI; final contract baseline; the whole-site
  screenshot set; the full gate; `STATUS.md`; the PR from `redesign-v4` to master and
  the merge once the gate and CI are green (OD-3).
- Owns: `ingest/cli.py`; `.github/workflows/**`; `STATUS.md`; `docs/design/v4/release/**`;
  the final `docs/design/v4/contract-baseline.json`; removal of files proven unused.
- Done: §8.9.

File budget: about 800 new files (portraits 618, month pages 96, search and index about
25, media about 40, others about 20), about 17,400 of 20,000, under the 18,000 warning.
A package that would pass 18,000 stops and reports.

---

## §8 Gates: what changes and how

No gate is deleted. Each change below keeps the question the gate was asking.

| # | Gate | Today | Change |
|---|---|---|---|
| 8.1 | `test:p10-contract` | Fails when any route, anchor, feed or query parameter in the P10 baseline is missing | Renamed `test:contract`; the old script name stays as an alias. New baseline `docs/design/v4/contract-baseline.json` = the P10 baseline plus the v4 routes (the P10 file is left in place). **Routes, feeds and query parameters can never be removed.** An anchor may be retired only through a `retired_anchors` entry naming the package, the reason and the replacement; the check prints every retirement on every run |
| 8.2 | `test:flag-off` | No future slot, gated route or link to one in the deployed build | Unchanged list. Adds: no `data-dev-fixture` in a production build; `/accountability` is public and is not in the gated list, `/rankings` still is |
| 8.3 | Banned words (`uv run checks`) | Scans `data/**`, `site/src/**`, `site/dist/**` | List and scope unchanged, so `data/ai-text/` and `data/schedule/` are scanned automatically. The AI guard applies the same list before writing. A hit in official upstream text quarantines that item; the scan is not narrowed |
| 8.4 | Lighthouse | Mobile performance and accessibility at or above 0.90 on nine URLs | 0.90 stays and is never lowered. URL list adds `/congress`, `/congress/upcoming`, `/votes`, `/accountability`, `/search`. New assertions: CLS at most 0.1 on every URL (error); LCP at most 2,500 ms on `/` (error), elsewhere (warn); total blocking time at most 200 ms (warn) as the lab stand-in for INP, which a lab run cannot measure |
| 8.5 | axe (`e2e/a11y.spec.ts`) | Tags `wcag2a`, `wcag2aa`, light only | Adds `wcag21aa` and `wcag22aa`; every page runs in light and in dark; new routes join `PAGES`. Hero tests: pause control, keyboard, focus pause, reduced motion |
| 8.6 | Widths and mobile | 320, 390, 768, 1440; 380 px mobile run | 320, 375, 430, 768, 1024, 1440, 1920; the 380 px run stays |
| 8.7 | New site checks | — | `test:outcomes` (every `result` mapped; no winner claimed from counts); `test:ai-labels` (every `data-ai-text` has the label; every string from `data/ai-text/` in the build sits inside one; AI text present ⇔ `/methods#ai-text` present and the old sentence absent); `test:schedule` (§3.3 mapping, source and fetch date on every item); `test:media` (every image under `public/media/` has source, licence, credit and alt text in the manifest); `test:search` (entries resolve); unit specs under `site/e2e/unit/` |
| 8.8 | Existing site checks | `test:links`, `file-count`, `metrics-sections`, `grade-labels`, `feed-ids`, `action-rows`, `motions`, `priorities`, `senate-notice`, `ms-date` | Kept. `test:links` extends to stories: every hero slide and feed story carries an official source link. A selector a check depends on is changed in the check and the page in one commit, with the assertion kept |
| 8.9 | Full gate before master | `STATUS.md` "Before any data commit or push" | Same sequence plus the 8.7 checks. Pytest tests that pin site copy (`test_privacy_accuracy.py`, `test_public_repo_claims.py`, `test_bootstrap.py`) change in the commit that changes the copy, each assertion replaced by the new true statement, never dropped. New pure ingest modules join the 100%-branch coverage list. `verify-recompute` is unchanged; the non-recomputable trees (`ai-text`, `schedule`, `media`) are covered by schema and integrity checks, and `/methods` says which is which |

---

## §9 What the prompt gets wrong about the current site

Recorded so no session builds on a false premise.

1. It lists the member route as `/m/[member]/[term]`. The route is `/m/[member]/[page]`:
   a page number of the paged timeline, not a term.
2. "Upcoming congressional activity is difficult to discover." There is none to
   discover: no schedule data exists and the only slot for it is behind the flag.
3. Sections A and C assume session status and a next meeting time are available. No
   source for either is ingested, and a nightly static build cannot state "in session".
4. It refers to "published grades". One grade is published: attendance.
5. §12 treats the bill page as general. Only 1,052 of 40,057 bills have a page.
6. Its sample headline, "Congressional stock trading ban falls short in House vote",
   narrows the bill: the official title is "Banning Congressional, Presidential and
   Judicial Stock Trading Act". A plain title must not drop who a measure covers.
7. A full-bleed photographic hero presumes qualifying landscape photographs. None with
   a verified licence is on hand (§3.5).

It is right about: the "winning side" error (and it is wider than one roll call: 88);
the 97% headline being broader than its metric; "District 0"; and the `/methods`
sentence that must change before AI text ships.

---

## §10 Open questions

All in `owner-questions-2026-12-17.md`, each with the default taken. None blocks a
package from starting.
