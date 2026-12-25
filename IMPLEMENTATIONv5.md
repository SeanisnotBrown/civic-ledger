# IMPLEMENTATIONv5.md — Civic Ledger news layout build spec

Adopted 2026-12-24 on branch `redesign-v5` (cut from origin/master `a968b9c0e`).
The guide is `docs/design/2026-12-24-news-layout-direction.md` ("the direction").
This file turns it into buildable work. `IMPLEMENTATIONv4.md` ("v4") and the
2026-12-17 prompt still govern everything the direction does not mention;
`IMPLEMENTATIONv3.md` ("v3") still governs the data work of Phases 3-9.

**How to use it:** read §1 (who decided what) → §2 (what changes in v4, and the test
table §2.4) → §3 (what the data can and cannot give) → §4 (how the page is built) →
your work package in §6 → build → prove its done criteria → write its status note.

Facts in §2.4 and §3 were checked against the repository at `a968b9c0e` on
2026-12-24. Where a figure comes from a survey script rather than the site's own
code, it says "survey figure".

No site code was changed by the commit that adds this file.

---

## §1 Authority

### 1.1 Owner direction (Sean, his words or his approval)

| # | Owner direction | Source |
|---|---|---|
| O-1 | A new layout and design that is more digestible; easier for young people; shows the truth without making politics a second job | direction §1 item 1 |
| O-2 | No mission statement. A modern news-like layout. Data visualized so the reader sees the story | direction §1 item 2 |
| O-3 | Laid out like Ground News or other news sites | direction §1 item 3 |
| O-4 | The phone sketch is approved ("Yes this is good"). "Make all the decisions but implement these changes. Landing page should look like a Fox News or CNN. Keep away from too many words or AI slop design." | direction §1 item 4, §3 |
| O-5 | The published V4 homepage is rejected (2026-12-21) | `STATUS.md` as of 2026-12-22 |

He has not seen a built page. He approved a sketch, not a specification.

### 1.2 Copilot calls (copilot-authored, not reviewed by Sean; his to confirm or change)

Every line of the direction's §4 to §8: L-1 to L-7 (layout), S-1 to S-7 (the story
unit), K-1 to K-5 (look), P-1 to P-4 (other pages) and the process list. This file
cites them by those ids and does not restate them.

### 1.3 Architect defaults (this file's; neither owner rulings nor copilot calls)

Where the direction is silent, or two of its lines disagree, and the code does not
answer, this file takes the reversible default and marks it **AD-n**. All are listed
in §7 and, in plain language, in `owner-questions-2026-12-24.md`.

### 1.4 Order of authority, reader-facing work on `redesign-v5`

O-1..O-5 and the approved sketch → the direction's copilot calls → the 2026-12-17
prompt and v4, where the direction is silent → v3, where v4 §2 says it stands →
`MISSION.md` as amended 2026-12-24. Architect defaults rank below all of these.
Rule 0 (nothing false or falsely framed) is not ranked: it binds every line.

Phases 3-9 data work: v3, unchanged.

---

## §2 What changes in v4, and what stands

### 2.1 Superseded

| # | v4 (old) | Now | Source |
|---|---|---|---|
| V-01 | S-08: homepage order A to H | Section links · lead package (lead, top stories, latest) · bands (Became law, Failed, Parties split, Both parties) · closing line · Coming up · Your representatives (§4.1) | O-4, L-1, L-2 |
| V-02 | §5.2: the rotating hero, its rail, the navy hero band | No hero and no carousel. The lead is one story unit | O-4, L-3, K-3, K-5 |
| V-03 | §5.2 R-LEAD: six tiers, 7 days widened to 14, six slides | L-5: five tiers, a fixed 14 days, as read in §4.2 | L-5 |
| V-04 | §3.2 A: the status strip on the homepage | Off the homepage; mounted on `/congress` (AD-8) | L-3 |
| V-05 | S-22: "Congress at a glance" on the homepage; §3.2 H: the recent-history calendar on the homepage | Both off the homepage; both mounted on `/congress` (AD-8) | L-3 |
| V-06 | §3.2 D: the feed with filter and date tabs on the homepage | Story units chosen by §4.2. The feed and its controls stay on `/congress` | L-3, L-4 |
| V-07 | S-14: Accountability in the primary navigation | Five destinations: Today, Congress, Politicians, Votes & Bills, Search. Accountability keeps its route and a footer link | L-6 |
| V-08 | §4.5: Source Serif 4 on display, H1 and H2 | Source Sans 3 at 700 on every headline and section head. Source Serif 4 on the wordmark only | K-1 |
| V-09 | §4.1: light `--canvas` `#FAFAF8` | Light `--canvas` `#FFFFFF`, site-wide (AD-18) | K-2 |
| V-10 | §5.2 image rule (a): a sponsor or nominee portrait in the lead | No image in any story unit in this run (AD-27). Portraits stay in Your representatives and on member pages | S-4, O-5 |

### 2.2 Amended

| # | v4 | Amendment |
|---|---|---|
| VA-1 | §7.1 rules 1, 10, 11: a worktree and branch per package, parallel sessions, PRs into `redesign-v4` | One branch, `redesign-v5`, in the main checkout, one session at a time, no worktrees (direction §8). No PR until WP-4, which opens one draft PR so CI runs (`ci.yml` runs on pull requests and on pushes to master only) |
| VA-2 | OD-3: merge to master after the full gate | Does not cover `redesign-v5`. Nothing merges to master until Sean says so (direction §8; question A) |
| VA-3 | A-03: package status notes under `docs/design/v4/status/` | `docs/design/v5/status/WP-<n>.md`. Only WP-4 edits `STATUS.md` |
| VA-4 | §8.8: "every hero slide and feed story carries an official source link" | Every story unit links to the site's page for that record, and that page carries the official link (`test:links`, unchanged). A unit with no built page links to the official source itself. Rows on `/congress` keep "Official record" (AD-9) |
| VA-5 | A-01: gate widths and six screenshot widths | Gate widths unchanged. V5 screenshots: 375, 768, 1440 |

### 2.3 Stands (do not reopen)

Every row of v4 §2.3 (K-01 to K-16). Named because V5 leans on them: K-01 rule 0;
K-03 no route, feed, query parameter, data contract or calculation lost; K-06 the
party-majority rule; K-07 the motion table and `resolvesMeasure()`; K-08 the member
URL scheme; K-12 no values lists or trust banners; K-13 no third-party request.
Also standing: v4 §4.2 dark palette, §4.3 party and grade colors, §4.4 outcome
marks, §4.6 except what K-2 and K-5 tighten, CC-1 photography, OD-2 (no AI text is
produced in this run: S-6, P-4), A-02 truthful empty states.

### 2.4 Gates, tests and checks that pin the changed content

No assertion is dropped. Each row names the statement that replaces it and the
package that makes the change, in the same commit as the page change (v4 §8.8).
"Unchanged" means the file is not edited and must still pass.

**Site check scripts (`site/scripts/`)**

| # | Check | Pins today | V5 | WP |
|---|---|---|---|---|
| G-01 | `test:media`, `check-media.mjs:88-128` `heroProblems()` | Fails with "no hero section (section.hero)". Inside the hero and section A: no "LIVE" or "in session"; no dev fixture; exactly one eager image; every image in the manifest; `hero-none` when empty; every slide has `a[data-official-source]`; `hero-credit` | Renamed `frontProblems()`. Over `main` of `/`: no "LIVE" or "in session"; no `data-dev-fixture`; no `<img>` outside `[data-home-section="F"]` (AD-27), and every image inside it is in the portrait manifest with width, height, alt and `loading="lazy"`; `[data-front-empty]` present exactly when no story unit is; every `[data-story]` has exactly one of `a[data-record]` (a built `/v/` or `/b/` page) or `a[data-official-source]` (congress.gov, house.gov, senate.gov). The manifest half (lines 162-201) is unchanged | 1 |
| G-02 | `test:schedule`, `check-schedule.mjs:122-131`, 46, 200-202 | Section `data-home-section="E"` on `/` and its markers | Unchanged. The restyled band keeps `data-home-section="E"`, `data-schedule-*`, `ui-outcome-label`, `sch-item-title` and the stale line | 1 |
| G-03 | `test:senate-notice`, `check-senate-notice.mjs:51` | The outage line twice on `/` (status strip and footer) when `data/quality/senate-outage.json` exists; the file is absent today | Unchanged. The homepage's second copy moves from `StatusStrip.astro:61` to the front notice line (§4.1, AD-14) | 1 |
| G-04 | `test:outcomes`, `check-outcomes.mjs:179-209` | No "winning side" anywhere. Page half scans `<li class="cl-act` rows on `/` and `/congress`; no page emits one, so it checks nothing today | "Winning side" scan unchanged. Page half retargeted to `[data-story][data-roll]` on both pages: `data-yea` and `data-nay` on `[data-plate]` and its printed numerals equal that roll's `totals`; the outcome label equals `rollOutcome(rc).label`, or the bill status label when `data-outcome-source="bill"`; `[data-threshold]` equals `thresholdSentence(rc)`; `[data-requirement]` is present exactly when `rc.requirement` is "2/3" or "3/5" | 1 |
| G-05 | `test:vote-share`, `check-vote-share.mjs:106-138` | Fails if either page is missing; the same empty `cl-act` scan | Part 1 unchanged. Page half retargeted: every `[data-party-bar]` `data-pct` equals `partyShare()` (§4.3) recomputed from that roll's `party_totals`; every `[data-party-tag]` equals `partyTag()`; no unit prints a share of the whole chamber | 1 |
| G-06 | `test:grade-labels` (`index.html` scanned) | Every `data-grade-label` text is a ratified label | Unchanged. Your representatives keeps the marker | 1 |
| G-07 | `test:priorities` | `data-priorities-*` markers on member page 1 | Unchanged. P-2 keeps the panel and its markers | 3 |
| G-08 | `test:ms-date` | Footer strings "Data last updated", "Federal data last updated" | Unchanged. A footer restyle keeps both strings | 1 |
| G-09 | `test:flag-off` (lines 47-49) | `/accountability` is built and public | Unchanged | — |
| G-10 | `test:metrics-sections` | `data-metric` and `data-ranking` sections on `/methods` equal the data | Unchanged. The four new `/methods` sections carry neither attribute | 1 |
| G-11 | `test:contract` (alias `test:p10-contract`), `docs/design/v4/contract-baseline.json` | Routes, feeds, query parameters, script names, anchors. On `/` only `main` is live. Member page: `activity`, `cmte-h`, `dist-h`, `f-kind`, `f-topic`, `grades`, `main`, `prio-h`, `sides-h`, `work` | Nothing removed. WP-4 adds by hand: `/` `top`, `whats-next`, `your-representatives`; `/methods` `lead-stories`, `routine-items`, `party-bars`, `party-tag`; `/congress` `feed`, `months`; member page `key-votes`. The retired entry `week-h` gets `replacement` `/#top`, `replacement_owner` `V5-WP1` and the reason extended with "V5 direction L-3". Band ids are not added: a band with no story is not rendered | 4 |
| G-12 | `test:file-count` | 20,000 limit, warning at 18,000; 18,195 files on 2026-12-21 | Unchanged. V5 adds no route | 4 |
| G-13 | `test:links`, `test:feed-ids`, `test:action-rows`, `test:motions`, `test:search`, `test:ai-labels` | Not homepage content (`search` and `ai-labels` print PENDING) | Unchanged | — |

**Playwright (`site/e2e/`; one project, Pixel 5)**

| # | Test | Pins today | V5 | WP |
|---|---|---|---|---|
| E-01 | `home.spec.ts:29-36` | Sections sorted A to H; C, D, H present; `#what-just-happened` is D | `[data-home-section]` values on `/` in this order: `lead`, then any of `became-law`, `failed`, `parties-split`, `both-parties`, then `rest`, `E`, `F`. `lead`, `E` and `F` always present. `#top` is `lead` | 1 |
| E-02 | `home.spec.ts:43-54` | Old intro, evidence demo, `#week-h`, `#stats-h`, 97% all absent; `#state-pick` absent or in F | Kept as written. Added: no `section.hero`, no `[data-hero-slide]`, no section A, C, D or H on `/` | 1 |
| E-03 | `home.spec.ts:60-92` | 18 scoreboard figures, each href a filtered `/congress` URL whose count matches; no session words in C | Same assertions with `page.goto("/congress")` | 1 |
| E-04 | `home.spec.ts:100-111` | Every homepage story has one "Official record" link to an official host | Every `[data-story]` on `/` has exactly one record link (G-01); a `/v/` or `/b/` target answers 200. The "Official record" assertion continues on `/congress` (`congress.spec.ts:169-183`) | 1 |
| E-05 | `home.spec.ts:113-138` | `.fs-tally` equals `tallyLine()`; `[data-threshold]` equals `thresholdSentence()`; no "winning side" | Plate numerals equal the roll's yea and nay; `[data-threshold]` unchanged; no "winning side" in `main` | 1 |
| E-06 | `home.spec.ts:140-154` | Feed filter buttons on `/` | Same assertions on `/congress` `#feed`, counting `[data-story]:not([hidden])` | 1 |
| E-07 | `home.spec.ts:156-163` | Reduced motion: no running animation under the first story | Same, on `#top [data-story]` | 1 |
| E-08 | `home.spec.ts:166-178` | JavaScript off: controls hidden, all stories visible, three scoreboard panels | On `/`: every story unit visible, every section link's target exists. On `/congress`: the three old assertions | 1 |
| E-09 | `home.spec.ts:182-199` | Calendar in H: no "major" or "significant"; every link's anchor exists | Same assertions on `/congress` | 1 |
| E-10 | `hero.spec.ts:14-18` | First two sections are A, B | First section on `/` is `lead`; `nav[data-section-links]` precedes it | 1 |
| E-11 | `hero.spec.ts:20-32` | Strip: House, Senate, "last recorded vote", "Record updated"; no "LIVE", no "in session" | The strip assertions run on `/congress`. On `/`: `main` has no "LIVE" and no "in session"; the footer contains "Data last updated" | 1 |
| E-12 | `hero.spec.ts:34-44` | One to six slides, each with an official source link | Exactly one `[data-slot="lead"] [data-story]`, or `[data-front-empty]`; at most three in `[data-slot="secondary"]`; at most eight `[data-latest]` rows, dates newest first | 1 |
| E-13 | `hero.spec.ts:46-56` | At 320 px the hero controls are 44 x 44 and fit | At 320 px every section link and `#state-pick` is at least 44 px tall and inside the viewport | 1 |
| E-14 | `hero.spec.ts:58-66` | First hero image eager, the rest lazy | No `<img>` in `main` outside `[data-home-section="F"]` | 1 |
| E-15 | `hero.spec.ts:68-153` | Next, previous, go-to, arrow keys, 8 s rotation, pause, focus pause, swipe | One statement: nothing on `/` changes without input. The text of `main` and the count of `[data-story]` are equal at load and 9 s later; no `[data-playing]`, no `[data-hero-controls]` | 1 |
| E-16 | `hero.spec.ts:155-178` | Reduced motion: paused. JavaScript off: all slides visible | Covered by E-07 and E-08 | 1 |
| E-17 | `hero.spec.ts:180-196` | The section after the hero starts in view at 1440x900 and 375x812 (crashes without `section.hero`) | K-3. At 375x812 the bottoms of the header, the section links, the lead's plate, headline and both party bars are above `812 - 56` (the bottom navigation). At 1440x900 the lead's bars, the first two secondary units and the first five `[data-latest]` rows are above 900. A count the record does not supply is skipped by reading `data-count` on the slot | 1 |
| E-18 | `hero.spec.ts:199-307` | Eight pure tests of `selectLeadStories` (R-LEAD), `isCleared`, `actionLine` | Tests of `isCleared` and `actionLine` stay, in the renamed `front.spec.ts`. The R-LEAD cases move to `e2e/unit/front.spec.ts` against `selectFront()` with L-5's expectations: tier order, fixed 14 days, one story per measure, newest two nominations, untitled stories kept out of lead and secondary, party, sponsor, topic and closeness unused | 1 |
| E-19 | `reps.spec.ts:44-52` | F directly after E; `#your-representatives` is F; empty state visible | Unchanged | 1 |
| E-20 | `reps.spec.ts:83-103` | `.rp-vote-link a` to `/v/`, `.rp-pos` position words, `.rp-vote-q` equals the question, grade label, credit, photo src | Unchanged except `.rp-vote-q`: each row's link text equals the headline of the story unit on the page for that roll, and there is one row per story unit in the member's chamber, newest first, at most eight (§4.5) | 1 |
| E-21 | `reps.spec.ts:166-189` | `[data-reps-vote]` mounts on `/` print `"<name> ("` and a position phrase; none visible without a choice | Each filled mount holds at most three marks, each matching `^<last name>: (Yes\|No\|Present\|Did not vote)$`, only for members of the roll's chamber; none visible without a choice | 1 |
| E-22 | `reps.spec.ts` other tests; `lighthouse-fixes.spec.ts:27-60` | Picker, At-Large, storage, header panel, theme, axe, JavaScript off; `#state-pick` in F | Unchanged | 1 |
| E-23 | `widths.spec.ts:71` | `/accountability` lights "Accountability" | `/accountability` joins the "nav lights nothing" list (line 84) | 1 |
| E-24 | `widths.spec.ts:92-100` | Six primary hrefs, each 200 | Five: `/`, `/congress`, `/federal`, `/votes`, `/search`, each 200. Added: the footer on `/` has `a[href="/accountability"]` reading "Accountability", and it answers 200 | 1 |
| E-25 | `widths.spec.ts:103-112` | Phone menu: six primary labels; five secondary labels | Five primary labels. Secondary: "Methodology", "Data sources", "How these stories are chosen", "Corrections", "Privacy", "Activity feed (Atom)" | 1 |
| E-26 | `widths.spec.ts:24-54, 117-172` | No sideways scroll; header 64, 48 and 52 px; bottom navigation labels; every `[data-home-section]` inside the width | Unchanged (AD-19: header heights stand) | 1 |
| E-27 | `a11y.spec.ts`, `mobile.spec.ts` (`fixtures.ts` `PAGES`) | axe in light and dark, 380 px, on every page | Unchanged; must pass with the white canvas and the new type | 1, 4 |
| E-28 | `congress.spec.ts:169-264` | Count line, day order, "Official record", filters, `?chamber=&show=&from=&to=`, months index, month pages | Unchanged in what they assert. Added: visible text of `main` on `/congress` never holds four or more PN numbers in a row; a nomination batch row reads "{Chamber} confirmed {n} nominations" and `n` equals the `[data-story]` rows inside it | 2 |
| E-29 | `members.spec.ts:152-273`, `drilldown.spec.ts:43`, `serving-note.spec.ts`, `lighthouse-fixes.spec.ts:63-145` | Grade block classes, "On this page", row order, party-side bars, "Record summary", "No longer serving.", clamp behaviour | Unchanged. Added: `#key-votes` holds at most ten story rows, newest first, each roll measure-resolving; the party mark appears exactly when §4.6 says | 3 |
| E-30 | `e2e-flag-on/` (not in CI) | Header future slots; member page slot cards | Unchanged; run in WP-4 | 4 |

**Other gates**

| # | Gate | V5 | WP |
|---|---|---|---|
| X-01 | Lighthouse, `site/lighthouserc.cjs`: 14 URLs; performance and accessibility 0.90; CLS 0.1; LCP 2,500 ms on `/` | URL list and every threshold unchanged. `ci.yml` notes `/` and `/m/A000055/1` have almost no margin: WP-1 and WP-3 each run their one URL before reporting done | 1, 3, 4 |
| X-02 | Banned words (`uv run checks`; `tests/test_bootstrap.py`): `data/`, `site/src/`, `site/dist/` | Unchanged. New copy and code comments avoid the list. Root `.md` files and `docs/**` are not scanned | all |
| X-03 | `tests/test_privacy_accuracy.py:412-447` | Unchanged. S-7 reads `REPS_STORAGE_KEY`; no new key, cookie or session storage. `storageDisclosure.ts:98` names "Remember on this device" in "Your representatives" on the front page: both names stay | 1 |
| X-04 | Other pytest copy tests (`test_public_repo_claims.py`, `test_bootstrap.py`) | None pins homepage, navigation or `/congress` content. No change expected; if one is needed, same commit, assertion replaced | 4 |
| X-05 | `.github/workflows/ci.yml` | No step changes: every script name stays. v4's unfinished wiring (`test:schedule`, `test:media`, the flag-on suite) is still v4 WP-14's, and V5 keeps those checks green so it can be done | 4 |
| X-06 | Full gate (`STATUS.md` "Before any data commit or push") | Unchanged sequence; WP-4 only | 4 |

---

## §3 Data check

### 3.1 What each element of the direction rests on

| Element | Provided today by | State |
|---|---|---|
| Per-party totals on a roll call (S-2) | `data/votes/<roll>.json` `rollcall.party_totals`, keys `D`, `R`, `I`, each `{yea, nay, present, not_voting}`; type `RollCall.party_totals` in `site/src/lib/data.ts` | Present. Independents are their own key, never folded into a party. Survey figure: `party_totals` is null on 20 rolls (Speaker elections): those show no bars and no tag. **No selector computes a party's share: WP-1 writes `partyShare()`** |
| Party majority (S-3, P-2) | `partyMajoritySide(rc, "D" \| "R")`, `data.ts` (K-06): null on a tie or no totals | Present. **No tag selector exists: WP-1 writes `partyTag()`** |
| `resolvesMeasure` (L-4, S-5) | `resolvesMeasure(question)`, `site/src/lib/motions.ts:336`; `rollOutcome(rc)`, `site/src/lib/v4/outcome.ts` | Present |
| Stories, one per measure per day | `feedDays(from, to)` → `FeedStory[]`, `site/src/lib/v4/feed.ts` (`lead_kind`, `tier`, `major`, `is_nomination`, `headline`, `tally`, `roll_id`, `href`, `source_url`) | Present; V5 builds on it (AD-1) |
| Record date | `recordDate()`, `feed.ts:142`: 2026-12-23 today | Present. The hero used the manifest date (2026-12-24); V5 uses `recordDate()` only |
| Became law, veto | `actionClass()`, `feed.ts:80`: type `BecameLaw` or "Became Public Law"; "Vetoed by President" | Present |
| Veto override | Roll `vote_class === "veto_override"` or `motionMeaning().kind === "veto_override"`; results "Veto Overridden", "Veto Sustained" (Senate), "Passed", "Failed" (House) | Present. The mark differs by chamber today (`STATUS.md`, `/v/s-119-2-0316`): a copilot call to revisit, not changed by V5 |
| Stage track (S-4 b) | `billStages(bill)`, `site/src/lib/v4/stages.ts:181`; `components/bill/StageTrack.astro` | **Wrong for many bills today: §3.2. Usable after FIX-1** |
| Vote requirement (S-4 a, S-6) | `RollCall.requirement`; `thresholdSentence()`, `site/src/lib/v4/requirements.ts:100` | **Not available: 0 of 3,672 roll calls carry a value** (58 carry `null`, the rest no key). The backfill has never run (`owner-questions-2026-12-17.md` Part 3 Q1). The marker and T-3 are absent on every story |
| Schedule (L-2) | `getSchedule()`, `site/src/lib/v4/schedule.ts`, reads `data/schedule/latest.json` | Present but frozen: read 2026-12-17T21:34Z, 77 items, none starting after 2026-12-24. The band shows its stale line and its empty states. Not a V5 defect |
| Reps storage (S-7) | `site/src/lib/v4/myreps.ts`: key `civic-ledger:my-reps`, value `{state, district}`; positions reach the page only through `repsData(rollIds)` in `site/src/components/reps/build.ts`; mounts `[data-reps-vote="<roll>"]` filled by `reps/island.ts` | Present. Nothing new is stored. WP-1 passes the roll ids of the story units on the page |
| Official short title (S-6) | `Bill.title_official` only (congress.gov `title`: the short title when one exists, else the long title). `HEADLINE_TITLE_MAX = 90`: a longer title is replaced by the measure number | **Partly available.** Survey figure: 14 of the 32 measures with a deciding vote or a new law in Dec 10-23 have no short title. No plain title exists (`aiTextFor()` returns null) |
| Nominee names | `vote_title`, `document_text` | **Not available** (null everywhere). A nomination headline is a PN number |
| Chamber diagram (S-4 c) | `components/vote/ChamberDiagram.astro` | Present. Not used on the front page in this run: the tally plate is the visual; the diagram stays on the vote page |
| Member's position on a roll call (P-2) | `getMemberVotes(memberId)`, `data.ts` | Present |

### 3.2 FIX-1: passage lines the site does not read (found 2026-12-24; live on master)

`actionClass()` reads a line as a passage only when it begins "Passed/agreed to in
House" or "... in Senate". The Library of Congress now writes the same action
(codes 8000 and 17000) three ways. In `data/events/2026-12.json`, Dec 10-23:

| Code | Begins | Lines | Read as passed |
|---|---|---|---|
| 8000 | "Passed/agreed to in House" | 13 | yes |
| 8000 | "Passed House" | 47 | **no** |
| 8000 | "Agreed to in House" | 1 | **no** |
| 17000 | "Passed/agreed to in Senate" | 105 | yes |
| 17000 | "Passed Senate" | 62 | **no** |
| 17000 | "Agreed to in Senate" | 7 | **no** |

All 117 unread lines are Library of Congress lines, and for those `actionChamber()`
finds no chamber either (it looks for "in House" or "in Senate").
Effects, read from the code: `billStages()` sets no House stage for `hr185-119`
(its line is "Passed House: On motion to suspend the rules and pass the bill, as
amended ... (Roll no. 333)"); the live page `/b/hr185-119/` prints "Not on record";
a measure passed by voice vote under the new wording is missing from `passed_in`,
so the scoreboard's "passed" counts and the feed's passage stories run low.

Fix, WP-1's first commit, on its own so it can be taken to master alone (question H):
`actionClass()` and `actionChamber()` also accept `action_code` 8000 and 17000 as
passed and 9000 and 18000 as failed, in the House and Senate respectively, with
the wording rules kept as the fallback; `ACTION_RULES` and `STAGE_RULES` text
follow in the same commit. "Passed House over veto" (32000) and "Passed Senate over
veto" (34000) are not passage and stay as they are. Proof: a unit spec with
`hr185-119` (House stage done, "Passed", 2026-12-01) and one voice-vote line of
each new wording; the builder reports the scoreboard figures before and after.

### 3.3 The four sketch stories against the data

Every figure in the sketch matches the record. Percent is yea / (yea + nay).

| Story | Roll | Record | Sketch | Match |
|---|---|---|---|---|
| H.R. 185 (lead) | `s-119-2-0316`, Senate, 2026-12-17, "On Overriding the Veto H.R. 185" → "Veto Overridden" | 98-1; D 45-0 (100%); R 51-1 (98.08%); I 2-0 | 98-1, Dem 100%, Rep 98%, Dec 17 | yes |
| H.Con.Res. 126 | `h-119-2-0354`, House, 2026-12-10, "On Agreeing to the Resolution" → "Passed" | 213-208; D 209-0 (100%); R 4-207 (1.90%) | 213-208, Dem 100%, Rep 2% | yes |
| H.R. 11236 | `h-119-2-0345`, House, 2026-12-09, "On Motion to Suspend the Rules and Pass" → "Failed" | 242-177; D 86-123 (41.15%); R 155-54 (74.16%) | 242-177, Dem 41%, Rep 74%, Dec 9 | yes |
| S. 4668 | `h-119-2-0364`, House, 2026-12-15, "On Passage" → "Passed" | 218-205; D 26-184 (12.38%); R 191-21 (90.09%) | 218-205, Dem 12%, Rep 90%, Dec 15 | yes |

What will still differ on a built page, and why:

1. **"Became law" on the lead is the bill's status, not the roll's result.** `hr185-119`
   has a `BecameLaw` line dated 2026-12-17 ("Became Public Law No: 119-164."); the
   Senate roll's own result is "Veto Overridden". §4.4 says which label the plate
   prints. Title in the data: "Epstein Files Transparency Act II".
2. **"Two thirds needed" cannot be shown** for H.R. 11236 or any vote (§3.1). The
   words exist only inside the House action line "(2/3 required)". A vote that failed
   with more yes than no prints "Failed" and no reason; five such House votes fall in
   Dec 10-23 (survey figure). Question I.
3. **H.R. 11236 (Dec 9) is outside the window** that ends on the record date
   2026-12-23 (Dec 10 to Dec 23). It is not on the page today.
4. **S. 4668 shows a different vote.** One story per measure, newest first, selects
   the Senate vote of 2026-12-20 (`s-119-2-0333`, motion to concur, "Motion Agreed
   to", 71-27; D 24-21, 53%; R 46-5, 90%), tagged "Both parties", not the House vote
   in the sketch.
5. **H.Con.Res. 126 has no short title** (its only title is 144 characters): its
   headline is the number, so L-5 keeps it out of the lead and top-stories slots.
6. The sketch's percents follow round half up (1.90% → 2%). §4.3 keeps that and adds
   one guard.

### 3.4 What the window holds today (survey figures, Dec 10-23)

77 roll calls; 35 resolve a measure, across 31 measures (20 tagged Both parties,
15 Parties split); 5 of the 35 are House special rules ("Providing for
consideration of ..."), which the site classes procedural; 17 nomination roll
calls, one of which names about 100 PN numbers in its question; 3 bills became law,
one with no roll call at any stage; 198 bills were presented to the President, 170
of them with no roll call at any stage. Congress is in recess to Dec 31: the window
empties a day at a time, so the empty states in §4.1 will be seen.

---

## §4 How the page is built

### 4.1 Homepage structure and markup contract

`site/src/pages/index.astro` renders, in order, inside `<div class="home" data-home>`:

| # | Block | Markup | Rendered when |
|---|---|---|---|
| 1 | Outage notice (AD-14) | `p[data-front-notice]`: `senateOutageLine(outage)` | `getSenateOutage()` is set |
| 2 | Section links | `nav[data-section-links][aria-label="Sections"]`: `#top`, `#became-law`, `#failed`, `#parties-split`, `#your-representatives` | Always; a link is rendered only when its target is (AD-11). `aria-current="true"` on Top |
| 3 | Lead package | `section#top[data-home-section="lead"]` with `[data-slot="lead"]`, `[data-slot="secondary"]` (heading "Top stories"), `[data-slot="latest"]` (heading "Latest", `ol > li[data-latest]` with a `time` and a linked headline); each slot carries `data-count` | Always. No candidate: `p[data-front-empty]` (§5) in place of the three slots |
| 4 | Bands | `section#<id>[data-home-section="<id>"]`, ids `became-law`, `failed`, `parties-split`, `both-parties`: a ruled heading, one feature unit, up to four compact units | The band has at least one story |
| 5 | Closing line | `p[data-home-section="rest"]`: one link to `/congress` (§5) | The count is above zero |
| 6 | Coming up | `section#whats-next[data-home-section="E"]`: `WhatsNext.astro` restyled | Always |
| 7 | Your representatives | `section#your-representatives[data-home-section="F"]`: `YourReps.astro` restyled | Always |

`E` and `F` keep their v4 values because `check-schedule.mjs` and `reps.spec.ts`
address them by those values (AD-24).

Off the page, files left in place and unused by `/`: `home/StatusStrip.astro`,
`Hero.astro`, `Scoreboard.astro`, `WhatJustHappened.astro`, `RecentHistory.astro`,
`AccountabilitySpotlight.astro`, `EvidenceDemo.astro`, `lib/v4/stories.ts`
(`selectLeadStories`), `styles/pages/home-hero.css`. Nothing is deleted in this run.
`StatusStrip`, `Scoreboard` and `RecentHistory` are mounted unchanged on
`/congress` by WP-1 (AD-8) and restyled by WP-2.

### 4.2 Story selection (L-4 and L-5 as built) — `site/src/lib/v5/front.ts`, `selectFront()`

Pure function over `feedDays()` output, tested in `e2e/unit/front.spec.ts`.

1. **Window.** `to = recordDate()`, `from = to - 13 days`: 14 days, inclusive. Never
   widened, never measured from the build clock.
2. **Candidates** (a `FeedStory` that gets a story unit), by tier:

   | Tier | Direction | `FeedStory` test |
   |---|---|---|
   | 1 | Became law, vetoed, or a veto-override roll call, where the measure had a recorded roll call at any stage | `lead_kind` is `became_law`, `vetoed` or `veto_override`, and `getVotesForBill(bill_id)` is not empty |
   | 2 | Failed on a recorded roll call that resolved the measure | `lead_kind === "roll_failed"` and `major` |
   | 3 | Passed a chamber on a recorded roll call that resolved the measure | `lead_kind === "roll_passed"` and `major` |
   | 4 | Became law (or vetoed) with no recorded vote | `lead_kind` is `became_law` or `vetoed`, and the measure has no roll call |
   | 5 | A nomination roll call | the feed's `tier === 6` (a vote on the nomination itself); the newest two only (L-4) |

   - **AD-3.** `major` is the feed's existing flag: the roll call is class `passage`
     or `veto_override`. It keeps House special rules off the front page. Read
     literally, L-4 would give each of them a story unit headed by a resolution number.
   - **AD-2.** L-5 puts "cleared both chambers" in tier 4; L-4 gives a story unit only
     to a deciding roll call or a became-law, veto or override event. They disagree
     about a measure sent to the President with no roll call (170 in the window
     today). Default: it is routine and is counted in the closing line. One that had
     a deciding roll call is already tier 3.
3. **One story per measure.** Key `bill_id`, else the story's `key`. Keep the lowest
   tier, then the newest date.
4. **Order.** Tier, then date newest first, then key (L-5).
5. **Titled** means the bill has a `title_official` of at most `HEADLINE_TITLE_MAX`
   characters. A headline built from a bill number, a PN number or a question alone is
   untitled (AD-12).
6. **Slots.** Lead: the first titled candidate, else the first. Secondary: the next
   three, titled ones first; an untitled story fills a slot only when no titled one is
   left (AD-5). Latest: every candidate, newest first, the first eight; it may name a
   story that also has a unit (AD-4).
7. **Bands.** Candidates not in the lead or secondary slots, each placed in the first
   band it fits: Became law (`lead_kind === "became_law"`), Failed (tier 2), Parties
   split (tag `split`), Both parties (tag `both`). Inside a band, the order of step 4;
   the first is the feature; at most five are shown. A candidate that fits no band
   appears in Latest only (AD-4).
8. **Closing count.** Every `FeedStory` in the window minus the candidates kept
   after step 3 (AD-7).

### 4.3 Party bars and tag — `site/src/lib/v5/party.ts`

- `partyShare(rc, party)` → `{ pct, yea, nay } | null`. Null when `party_totals` is
  null or the party cast no yea and no nay. `pct = round half up (100 * yea / (yea +
  nay))`, then **AD-6:** 100 is printed only when `nay === 0` and 0 only when
  `yea === 0`; otherwise the value is held at 99 or 1. Survey figure: without the
  guard, 112 party results in the 119th Congress would print 100% with someone
  voting no, and 25 would print 0% with someone voting yes.
- `partyTag(rc)` → `"both" | "split" | null` from `partyMajoritySide(rc, "D")` and
  `(rc, "R")`: equal → `both`; opposite → `split`; either null → null (S-3).
- A null share renders no bar for that party; a null tag renders nothing.
- Fill `--party-d`, `--party-r` (and `--party-i` on the vote page) on a `--track`
  ground; the printed label carries the meaning.

### 4.4 The story unit — `site/src/components/story/`

One component, three sizes (`lead`, `row`, `compact`), used on `/`, `/congress` and
the member page.

```
article[data-story][data-story-kind][data-date][data-chamber][data-roll?]
  .story-meta      chamber · date · [data-party-tag="both|split"]
  heading > a[data-record] | a[data-official-source]     the headline
  [data-plate][data-yea][data-nay][data-outcome-source="roll|bill"]
      numerals "{yea}-{nay}"   OutcomeMark + label   [data-requirement]?   [data-plate-caption]?
  StageTrack                 lead size only; became-law, vetoed and override stories
  [data-party-bar="D"][data-pct][data-yea][data-nay]     "Dem 41% yes"
  [data-party-bar="R"]...                                "Rep 74% yes"
  [data-threshold]?          T-3, only when the record carries the requirement
  [data-reps-vote="<roll>"]  S-7 mount, empty until a state is chosen
```

- **Headline.** The `FeedStory.headline` (T-1, `feed.ts` `headlineFor()`), so one
  event reads the same on `/` and `/congress`. Two changes, both in `feed.ts`
  (AD-21, AD-13): a veto-override story takes the hero's existing phrases by result
  ("{Chamber} votes to override veto of {title}", "Veto of {title} stands after
  {Chamber} vote") in place of "faces a veto-override vote in the {chamber}"; a
  nomination question naming more than one PN number reads "{Chamber} confirms {n}
  nominations". An untitled story prints its headline alone: the long official title
  is one tap away on the bill page (S-1; AD-25).
- **Plate.** For a roll-call story, that roll: `data-outcome-source="roll"`, label
  `rollOutcome(rc).label` (the chamber's own word, S-5). For a became-law or vetoed
  story: `data-outcome-source="bill"`, label and mark from `billStages(bill).status`
  ("Became law"), numerals from the story's own roll when it has one, else from the
  measure's newest measure-resolving roll call on any date, with a caption (§5) that
  names the chamber and, when the day differs, the date (AD-10). A tier 4 story has
  no numerals and no bars: mark, label and the existing line "No recorded vote: there
  is no roll call for this step."
- **Requirement marker.** "Needed: two-thirds" or "Needed: three-fifths", the words
  the vote page prints, only when `rc.requirement` is "2/3" or "3/5". Absent today.
- **Exact counts.** In each bar's `title` and accessible name; the unit's link goes
  to the vote page, which has the party table (S-2).
- **Record link.** `a[data-record]` to `story.href` when it is a built `/v/` or `/b/`
  page; otherwise `a[data-official-source]` to `story.source_url` (AD-9).
- **Words.** At most 30 per unit, numbers not counted (S-1); the unit spec counts them.
- **No image** (AD-27).

### 4.5 Coming up and Your representatives

- **Coming up.** `WhatsNext.astro` and `components/schedule/**` restyled to the band
  language: ruled heading "Coming up", no sentence under it. Every marker in G-02
  stays. The empty-state lines stay verbatim (L-2, A-02), although some run past one
  sentence (AD-20).
- **Your representatives.** Empty state: the sketch's strip, "See how your own reps
  voted on every story", with `#state-pick`. After a choice, each member's card keeps
  its facts and their markers (name and link, party, chamber or district, portrait at
  most 64 px with its credit, attendance grade with `data-grade-label`, "Remember on
  this device"), and in place of "latest vote" lists that member's position on each
  story unit above that has a roll call in their chamber, newest first, at most eight:
  headline link to the vote page, then Yes, No, Present or Did not vote (AD-26).
  `repsData()` receives the roll ids of the units on the page.
- **S-7 line.** `reps/render.ts` gains a short form for `[data-reps-vote]` mounts on
  story units: up to three marks "{Last name}: {position}", members of the roll's
  chamber only.

### 4.6 Member page key votes — `site/src/lib/v5/keyvotes.ts`

Page 1 only. The member's newest ten roll calls, by date, for which
`resolvesMeasure(question)` is true and the member has a recorded position, as
`row` units with the member's position. The mark "Voted against most of their party"
is printed when the position is yea or nay and differs from
`partyMajoritySide(rc, party)`, where `party` is the party of the member's term in
force on the roll call's date and is `D` or `R` (AD-17). No mark for Independents,
for present or not voting, or on a party tie.

### 4.7 Look

K-1 to K-5 as written. Decisions the builder does not have to make:

- `base.css` `h1, h2`: `--font-sans`, weight 700, tight leading. The wordmark keeps
  `--font-serif` (`shell.css`). Both preloads stay.
- `tokens.css` light `--canvas: #ffffff` (AD-18); dark unchanged. WP-1 recomputes
  the contrast table into `docs/design/v5/tokens-contrast.md` and fails its own done
  criteria on any text pair under 4.5:1 or control boundary under 3:1.
- Header: the existing navy bar, heights unchanged (64, 48 compact, 52 phone), phone
  Menu kept (AD-19). No band under it.
- Story blocks: no border, no shadow, no radius, no tinted card. Hairline `--rule`
  between units. Outcome tints (v4 §4.4) may sit behind a plate.
- K-5 is a checklist for the screenshot review (§6.1 rule 10).

---

## §5 Visible strings this run adds or changes

All copilot-authored, not reviewed by Sean, unless marked OWNER (his approved
sketch). None is evaluative. `{n}` is a number; dates print as "Dec 17".

| Where | String | Note |
|---|---|---|
| Section links | Top · Became law · Failed · Parties split · My reps | OWNER (sketch) |
| Lead package headings | Top stories · Latest | "Top stories" OWNER (sketch) |
| Band headings | Became law · Failed · Parties split · Both parties · Coming up · Your representatives | "Coming up" replaces the heading "What's next" |
| Tag | Both parties · Parties split | OWNER (sketch) |
| Party bar label | Dem {n}% yes · Rep {n}% yes · Ind {n}% yes | OWNER (sketch) for Dem and Rep; Ind on the vote page only |
| Party bar title | Democrats: {yea} yes, {nay} no · Republicans: ... · Independents: ... | |
| Plate caption | {Chamber} vote to override the veto · {Chamber} vote · either followed by ", {date}" when the vote was on another day | first is OWNER (sketch) |
| Requirement marker | Needed: two-thirds · Needed: three-fifths | existing vote-page words |
| No roll call | No recorded vote: there is no roll call for this step. | existing |
| Headline, veto override | {Chamber} votes to override veto of {title} · Veto of {title} stands after {Chamber} vote | existing hero phrases, now also in the feed |
| Headline, several nominations in one vote | {Chamber} confirms {n} nominations · {Chamber} rejects {n} nominations | new |
| Closing line | Everything else on the record, {from} to {to}: {n} items | AD-7: the direction's "this week" would be false for a 14-day count |
| Empty front page | No recorded vote, new law or veto in the record from {from} to {to}. | AD-16 |
| Reps strip | See how your own reps voted on every story | OWNER (sketch) |
| Reps mark on a story | {Last name}: Yes · No · Present · Did not vote | |
| Footer, "Sections" | Accountability | kept in the footer; gone from the header and the phone menu |
| Footer and phone menu, secondary | How these stories are chosen → `/methods#lead-stories` | moved from the hero |
| `/congress` | {Chamber} confirmed {n} nominations | direction P-1 |
| Member page | Key votes · Voted against most of their party | direction P-2; question K |

`/methods`, four new sections under one group heading "The front page", rendered from
constants exported by `lib/v5/` (never retyped in the page):

- **`#lead-stories` — How the front page is ordered.** "The front page is built by a
  fixed rule from the last 14 days of the official record. Each measure appears once,
  under the first of these that applies, newest first within each: (1) It became law,
  was vetoed, or had a vote to override a veto, and had a recorded roll call at some
  stage. (2) It failed on a recorded roll call that resolved the measure. (3) It
  passed a chamber on a recorded roll call that resolved the measure. (4) It became
  law or was vetoed with no recorded vote. (5) A nomination was confirmed or rejected
  on a recorded roll call; the newest two. A measure with no short official title is
  not placed first or among the top stories while one with a title is available.
  Party, sponsor, topic, how close a vote was, and "public impact" are not used. The
  record carries no measure of impact."
- **`#routine-items` — What gets a story.** "A story is shown for a recorded vote on
  passing a measure or overriding a veto, when that vote resolved the measure, and
  for a measure that became law or was vetoed. A vote on the rule for debating
  another bill is a procedural vote and gets no story. Everything else in the same 14 days, including voice votes, unanimous
  consent, procedural votes and nominations after the newest two, is counted in one
  line that links to the Congress page. The rule does not judge importance."
- **`#party-bars` — The party bars.** "Each bar is the share of that party's members
  who voted yes, out of those who voted yes or no on that roll call. Members who
  voted present or did not vote are not counted. The figure is rounded to a whole
  percent and reads 100% or 0% only when every such member voted the same way.
  Independents are counted separately and appear on the vote page."
- **`#party-tag` — "Both parties" and "Parties split".** ""Both parties" means most
  Democrats and most Republicans who voted yes or no voted the same way. "Parties
  split" means they voted opposite ways. A vote in which either party tied, or cast no
  yes or no, has no tag." followed by a link to `#party-majority`.

---

## §6 Work packages

Built in this order, one session at a time: WP-1 → WP-2 → WP-3 → WP-4. A package
starts only after the previous status note says done.

### 6.1 Rules for every package

1. **Where.** Branch `redesign-v5`, the main checkout, no worktree. At the start:
   read `STATUS.md` "Live facts"; `git status` must show nothing but
   `PREVIEW-HOW-TO.txt` (untracked on purpose); `git fetch`, fast-forward only.
   Do not merge master into the branch; WP-4 does that once.
2. **Paths.** Edit only the paths your package lists. Frozen for every package:
   `data/**`, `ingest/**`, `.github/**`, `site/package.json`, `site/astro.config.mjs`,
   `site/src/pages/ms/**`, every feed and events endpoint, `site/src/lib/flags.ts`,
   `motions.ts`, `lib/v4/outcome.ts`, `MISSION.md`, `CLAUDE.md`, `AGENTS.md`, the
   spec files and the direction. `STATUS.md` is WP-4's.
3. **New code in new files:** `site/src/lib/v5/`, `site/src/components/story/`,
   `site/src/components/front/`, `site/src/components/profile/`,
   `site/src/styles/pages/front.css` and `story.css`. A component that leaves a page
   stays on disk.
4. **Not in this run** (P-4, guardrails): data changes, ingest runs, paid API calls,
   AI text, a new dependency, a new npm script name, a new route, search, statements,
   grades, the accountability spotlight, topic renaming.
5. **Copy.** Only the strings in §5. A further string must be non-evaluative and is
   listed in the status note as copilot-authored, not reviewed by Sean. Anything
   evaluative stops and goes to `owner-questions-2026-12-24.md`.
6. **Tests move with the page.** A selector or string a check reads changes in the
   check in the same commit, with the replacement named in §2.4. If §2.4 is wrong
   about a test, fix the test to the true statement and say so in the status note.
7. **This machine.** One heavy command at a time (build, Playwright, Lighthouse,
   pytest). Playwright with `--workers=2`. Stop a process only by a PID you started;
   a preview server started from Git Bash leaves a `node` child: stop that PID too.
8. **Fast check set** (WP-1 to WP-3), in this order:
   1. `cd site && npm run build`
   2. Each `test:*` script in `site/package.json` except `test:e2e` and
      `test:lighthouse`.
   3. `uv run pytest -q tests/test_bootstrap.py tests/test_privacy_accuracy.py tests/test_public_repo_claims.py`
      (banned words over `site/src` and `site/dist`, withdrawn claims, device storage).
   4. `npx playwright test <the package's specs> --workers=2`.
   5. The package's one Lighthouse URL, where named:
      `npx lhci autorun --collect.url=<url>`. If the override is not honoured, say so
      and leave Lighthouse to WP-4.
   Not in the fast set, WP-4 only: `uv run checks`, `verify-recompute`, the full
   pytest line, the whole Playwright suite, the flag-on suite, Lighthouse on all 14 URLs.
9. **Screenshots.** The existing script, no new one:
   `npm run v4:shoot -- --out <repo>/docs/design/v5/wp-<n> --pages <paths> --widths 375,768,1440 --full 375,1440`
   gives each page above the fold at 375, 768 and 1440 in light and dark, and the
   full page at 375 and 1440 in light. Check where `--out` resolves on the first run;
   the files belong in `docs/design/v5/wp-<n>/`.
10. **Look before you report.** Open the screenshots and check them against the
    direction §3 to §6: the sketch's order on the phone; K-3's first screen; no
    paragraph and nothing longer than a sentence outside Coming up's empty states; no
    card border, shadow, pill or rounded box; no empty band; no hero slab; routine
    items not at story size; party labels readable without color; the dark theme
    reads as the same page. Fix what misses, shoot again, and list in the status note
    what you fixed and anything you could not.
11. **Finish.** Status note `docs/design/v5/status/WP-<n>.md`: what shipped; each done
    criterion with its evidence; each check with the tail of its output; strings added;
    every place the build departs from this file and why; what is not done. Commit
    `V5-WP<n>: <what>`, push `redesign-v5`. No merge. No PR before WP-4.

### 6.2 WP-1 — Foundation, story components and the homepage

**Owns (new):** `site/src/lib/v5/**`; `site/src/components/story/**`,
`components/front/**`; `site/src/styles/pages/front.css`, `story.css`;
`site/e2e/front.spec.ts` (from `hero.spec.ts`, `git mv`), `site/e2e/unit/front.spec.ts`;
`docs/design/v5/tokens-contrast.md`.
**Edits:** `site/src/pages/index.astro`; `site/src/styles/tokens.css`, `base.css`,
`shell.css`; `site/src/lib/v4/nav.ts`; `site/src/components/shell/Footer.astro`;
`site/src/components/home/WhatsNext.astro`, `components/schedule/**`,
`styles/pages/schedule.css`; `components/home/YourReps.astro`, `components/reps/**`,
`styles/pages/reps.css`; `site/src/pages/methods.astro`;
`site/src/pages/congress/index.astro` (only to mount the three moved components);
`site/src/lib/v4/feed.ts` (`actionClass`, `actionChamber`, `ACTION_RULES`, the two
headline changes of §4.4) and `stages.ts` (`STAGE_RULES` wording);
`site/e2e/home.spec.ts`, `reps.spec.ts`, `widths.spec.ts`, `congress.spec.ts` (the
tests moved in by E-03, E-06, E-08, E-09, E-11); `site/scripts/check-media.mjs`,
`check-outcomes.mjs`, `check-vote-share.mjs`.

**Steps**
1. FIX-1 (§3.2), committed alone: `V5-WP1: passage lines read by action code (FIX-1)`.
2. `lib/v5/party.ts` and its unit tests on real rolls: `s-119-2-0316`, `h-119-2-0354`,
   `h-119-2-0345`, `h-119-2-0364`, `s-119-2-0333`, one roll where a share would round
   to 100 with a nay, one party tie, one roll with null `party_totals`.
3. `lib/v5/front.ts` `selectFront()` (§4.2) and its unit tests (E-18).
4. The story unit (§4.4) in its three sizes.
5. The homepage (§4.1), with the outage notice, section links, empty state and closing line.
6. Look (§4.7): tokens, type, navigation (V-07), footer links, contrast table.
7. Mount `StatusStrip`, `Scoreboard`, `RecentHistory` on `/congress`, unchanged.
8. Coming up and Your representatives (§4.5), with the S-7 marks.
9. `/methods`: the four sections of §5, in the section index.
10. Tests and scripts: rows G-01 to G-06, G-08, G-10, E-01 to E-27, X-02, X-03.
11. Screenshots and review (rules 9, 10).

**Done, with the evidence to report**
- The front page on the current record: which story is the lead, the secondary
  stories, the latest list, each band's stories, the closing count. Paste the list.
- K-3 holds at 375x812 and 1440x900 (E-17 output and the two screenshots).
- No hero, no carousel, no status sentence, no paragraph on `/` (E-02, E-15).
- Every party percent and tag on the page equals the recomputed value (G-05 output);
  every plate equals its roll (G-04 output).
- FIX-1: `hr185-119` House stage reads "Passed"; scoreboard "passed" figures before
  and after.
- Navigation: five destinations; `/accountability` answers 200 and is in the footer.
- Light and dark pass axe on every page (E-27); the contrast table has no failing pair.
- The four `/methods` sections exist with their ids.
- Lighthouse on `/`: performance and accessibility at or above 0.90, CLS at most 0.1,
  LCP at most 2,500 ms.

**Playwright specs:** `front`, `home`, `reps`, `widths`, `a11y`, `mobile`,
`lighthouse-fixes`, `congress`, `unit/`.
**Screenshots:** `/`, `/congress`, `/methods`, one member page, one bill, one roll
call, `/federal` (the type and canvas change reach every page). Also `/` with a state
chosen, and `/` in the empty state if the record gives one.

### 6.3 WP-2 — `/congress`

**Owns:** `site/src/pages/congress/index.astro`, `[month].astro`;
`site/src/components/feed/**`; `components/home/StatusStrip.astro`, `Scoreboard.astro`,
`RecentHistory.astro` (restyle only); `site/src/styles/pages/congress.css`,
`home-feed.css`, and the `.home-a*` rules of `home-hero.css`;
`site/src/components/vote/RollList.astro` (step 5);
`site/e2e/congress.spec.ts`, `activity.spec.ts`. Not `congress/upcoming.astro`.

**Steps**
1. Stories that qualify under §4.2 step 2 render as the story unit (`row` size) with
   the "Official record" link kept.
2. Everything else renders as compact rows grouped by day, one line when closed:
   headline, the chamber's own outcome word, "Official record". The official action
   line stays available behind the row's existing disclosure and is never printed in
   full by default.
3. Nominations: on one day in one chamber, two or more confirmed nominations
   (architect default for the threshold) collapse into one `<details>` row,
   "{Chamber} confirmed {n} nominations", each nomination a `[data-story]` row inside
   it. A list of PN numbers is never visible body text.
4. The strip, scoreboard and calendar restyled to the same language, their figures,
   links and markers unchanged.
5. P-3, the other places that list votes: `site/src/components/vote/RollList.astro`
   (the bill page's recorded votes, `b/[bill].astro:265`, and the vote page's other
   votes on the measure, `v/[roll].astro:243`) takes the story unit's `compact` size,
   with party bars. That component and its own rules in `styles/pages/bill.css` and
   `vote.css` only; nothing else on the bill, vote or directory pages is restructured.
6. Tests: E-28; the tests WP-1 moved here still pass; the bill-page tests in
   `congress.spec.ts` pass as written.

**Done:** every filter, `?chamber=&show=&from=&to=`, `#feed`, `#months`, the day
anchors and the month pages behave as before (congress.spec in full); the count line
still states the number of stories; a routine item is never the size of a story
unit; the PN test passes; with JavaScript off every row is visible; 48 month pages
build and the file count has not risen.
**Playwright specs:** `congress`, `activity`, `home`, `front`, `feeds`.
**Screenshots:** `/congress`, the latest month page, `/congress/upcoming`.

### 6.4 WP-3 — Member page top and key votes

**Owns:** `site/src/pages/m/[member]/[page].astro`;
`site/src/components/MemberStats.astro`; `components/profile/**`;
`site/src/styles/pages/profile.css`; `site/src/lib/v5/keyvotes.ts`;
`site/e2e/members.spec.ts`, `drilldown.spec.ts`, `serving-note.spec.ts`,
`lighthouse-fixes.spec.ts` (member half).

**Steps**
1. Top of page 1 in P-2's order: portrait, name, party, state and district; the
   attendance grade block, unchanged in meaning and markers (`.mp-letter`,
   `.mp-rate`, `.mp-bar`, `data-grade-label`); the measured facts the page already
   computes (attendance percentile, cross-aisle support, yea and nay share, sponsored
   and cosponsored, became law) as large figures with their existing labels and
   links to their methods. No new metric.
2. "Key votes", `section#key-votes` (§4.6), linked from "On this page".
3. Everything below unchanged: timeline, filters, committees, bills, priorities.
4. Tests: E-29, G-07.

**Done:** the ten baseline anchors exist; "Record summary", "No longer serving." and
the priorities markers are intact; page 2 and later are unchanged; the mark matches
§4.6 on a sampled member of each party and on an Independent (none shown);
Lighthouse on `/m/A000055/1` at or above 0.90 with CLS at most 0.1.
**Playwright specs:** `members`, `drilldown`, `serving-note`, `lighthouse-fixes`, `compare`.
**Screenshots:** a House member, a senator, a delegate, a departed member, page 2.

### 6.5 WP-4 — Integration

**Owns:** `docs/design/v4/contract-baseline.json`; `site/lighthouserc.cjs` and
`site/e2e/fixtures.ts`, `a11y.spec.ts`, `mobile.spec.ts`, `e2e-flag-on/**` if a fix
is needed; `docs/design/v5/release/**`; `STATUS.md`.

**Steps**
1. Merge `origin/master` into `redesign-v5` (the nightly's data).
2. Walk §2.4 row by row and write, for each, the test or check that now carries the
   statement. A row with no carrier is fixed before going on.
3. Contract baseline (G-11). Directory, bill and vote pages (P-3): confirm in the
   screenshots that they took the type and the white canvas; no restructure.
4. The full gate, as one script in one background task, every step with
   `CI=true GITHUB_ACTIONS=true`: `STATUS.md` "Before any data commit or push", plus
   the flag-on suite.
5. Whole-site screenshots into `docs/design/v5/release/`: every named page of
   `v4:shoot`, widths 375, 768, 1440, light and dark; the rule 10 review once more
   across pages.
6. `STATUS.md`: V5 state, what Sean owes, under 50 lines, replace not append.
7. Push. A push to this branch does not start CI, so open one **draft** PR from
   `redesign-v5` to master, titled "V5 news layout (do not merge: waits for Sean)",
   and wait for its run to finish green. **No merge to master** (question A).

**Done:** the gate's log; CI run id; the row-by-row table from step 2; the baseline
diff; the screenshot folder; the list of open questions with their defaults still
standing.

---

## §7 Open questions and architect defaults

All in `owner-questions-2026-12-24.md` in plain language, each with the default
taken. None blocks a package.

| # | Question | Default taken |
|---|---|---|
| A | Merge to master and publish, or hold for his look | Hold |
| B | About 3 dollars of paid API use for AI plain titles on recent bills | Not spent; untitled stories show the bill number |
| C | The lead order L-5, with AD-2, AD-5, AD-12 | As §4.2 |
| D | The routine rule L-4, with AD-3, AD-7 | As §4.2 |
| E | Accountability out of the primary navigation | Out; route and footer link kept |
| F | Sans headlines, and the white page (AD-18) | Source Sans 3 at 700; white canvas site-wide |
| G | Plain-language issue groupings | Not built |
| H | FIX-1: publish the passage-line fix alone | Built first on `redesign-v5`; waits with the rest |
| I | The "needed two thirds" note: run the fill-in | Not run; no note |
| J | Where the strip, scoreboard and calendar went (AD-8) | `/congress` |
| K | The label "Key votes" for a rule that is "the newest ten" | "Key votes", as the direction says |
| L | Smaller defaults, listed for a look | AD-4, 6, 9, 10, 11, 13, 14, 16, 17, 19, 20, 21, 24, 25, 26, 27 |

| AD | Default | Where |
|---|---|---|
| 1 | Stories come from the feed's `FeedStory`; the window ends on `recordDate()` | §3.1, §4.2 |
| 2 | Sent to the President with no roll call: routine | §4.2 |
| 3 | A roll-call story needs a `passage` or `veto_override` class roll | §4.2 |
| 4 | A unit is not repeated between the lead package and the bands; first band that fits; five per band; Latest may repeat | §4.2 |
| 5 | Three secondary stories at most | §4.2 |
| 6 | 100% and 0% only when unanimous within the party | §4.3 |
| 7 | The closing line prints the dates, not "this week" | §5 |
| 8 | Status strip, scoreboard and calendar move to `/congress` | §4.1 |
| 9 | No "Official record" link in a unit on `/`; one tap in | §2.2 VA-4 |
| 10 | A became-law plate uses the measure's newest deciding roll call, captioned | §4.4 |
| 11 | Five section links as sketched; none for an absent band; none for Both parties | §4.1 |
| 12 | PN-number and question-only headlines count as untitled | §4.2 |
| 13 | One vote on several nominations is headed by their count | §4.4 |
| 14 | The outage notice is one line above the lead, only during an outage | §4.1 |
| 16 | The empty front page prints one dated line | §5 |
| 17 | "Their party" is the party of the term in force; D and R only | §4.6 |
| 18 | White light canvas site-wide | §4.7 |
| 19 | Header heights and the phone Menu stand | §4.7 |
| 20 | Coming up's empty-state lines stay verbatim | §4.5 |
| 21 | Veto-override headlines say the result | §4.4 |
| 24 | Sections E and F keep their v4 values | §4.1 |
| 25 | An untitled story prints no official title under its headline | §4.4 |
| 26 | A representative's card lists their votes on the stories above, at most eight | §4.5 |
| 27 | No image in a story unit | §2.1 V-10 |

(AD-15, AD-22 and AD-23 were folded into V-07, rule 9 and FIX-1.)
