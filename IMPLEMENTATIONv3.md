# IMPLEMENTATIONv3.md — Civic Ledger build spec

Adopted 2026-10-07. Read `MISSION.md` first. This file is the only spec.
Older specs and plans are archived under `docs/archive/` and are not read
before work. Where this file and the code disagree, the code is the fact and
this file gets corrected, with a line in `STATUS.md`.

**How to use it:** find the current phase in `STATUS.md` → read that phase in
§5 → do its tasks → prove its acceptance → update `STATUS.md` → commit.

---

## §1 Ground rules (owner-ratified 2026-10-07)

| # | Rule | Consequence |
|---|---|---|
| 0 | **Never publish something false or falsely framed.** A true number in a false frame is false. Site copy that describes the system counts: copy flips in the same commit as the feature that makes it true. | Outranks every other rule. It is what lets the site call bad, bad. |
| 1 | **Ask the owner when unsure, in plain non-technical language.** Short questions, each option's consequence in one line, grouped so he answers in one pass. Always required for anything evaluative: what counts as good or poor, where a cutoff sits, how a grade is worded. | Builders never author a political judgment. |
| 2 | **Credentials and account setup are the owner's.** The builder stubs the step, lists the click in `STATUS.md` under "Owed by a human", and moves on. | No phase stalls silently on a dashboard click. |
| 3 | **One phase at a time.** A phase's acceptance must pass before the next starts. | No wandering. |
| 4 | **Raw API responses are cached to disk before parsing. Never hammer a government API.** Re-parse from `data/raw/` when the cached payload already has what is needed. | Free keys stay free; re-runs are free. |
| 5 | **Evaluative constants are ratified before they publish.** Every threshold, weight, grade cutoff, and grade label follows propose → owner picks → commit to `data/config/thresholds.yaml` with the reason and the date. | Nothing judgmental ships from an unratified number. |
| 6 | **The site states facts, never motive.** A grade says what was measured ("voted against 6 of 9 stated priorities"), never why ("doesn't care"). Benefit-of-the-doubt context is worded as fact (§4.5). The banned-words check is the mechanical edge of this rule. | Verdicts stay defensible. |
| 7 | **AI-written text is labeled and human-approved before it publishes** (§4.6). | Nothing wrong ships; readers are never misled about authorship. |
| 8 | **The site may collect and read the user data its features need.** The privacy page states plainly what is collected and how it is used. It makes no promises; it describes. | Features are never blocked by a privacy rule; the page is never false. |
| 9 | **Before every push run both gates:** `uv run ruff check .` and the full pytest line with `CI=true GITHUB_ACTIONS=true` (recorded in `STATUS.md`), then the site build and its `test:*` scripts. | A green local run is not evidence CI is green. |
| 10 | **Secrets come from `.env`.** Never hardcoded, never committed. | — |
| 11 | **Commit at every passing acceptance** with message `P<N>: <what>`. | History is readable. |
| 12 | **Update `STATUS.md` before ending any session.** Keep it under 50 lines; replace, do not append. | The next session starts cold in one minute. |
| 13 | **Ship partial value early.** A live, correct, incomplete site beats a complete unbuilt one. | The tiebreaker for what to build first. |

Environment facts (not rules): dev is Windows 11, CI is Ubuntu; stdout stays
ASCII; commands live in `pyproject.toml` and `site/package.json`.

**Rules removed on 2026-10-07 (do not reinstate):** the no-AI-in-the-publishing-path
rule and its CI guard; every rule that limited collecting user data; the
"never sell your data" promise (the owner withdrew the promise itself, not
just the sentence); the requirement to read the old progress and decision logs.

---

## §2 Decisions ratified 2026-10-07

Each row is the owner's choice. A builder applies it; a builder does not reopen it.

| Topic | Decision |
|---|---|
| Verdict wording | **Factual count.** "Voted against 6 of 9 stated priorities." No labels, no character words. |
| Left/right dot graph | **A vote is placed by which party's majority the member sided with:** with the Democratic majority only, with the Republican majority only, with both (bipartisan), or against both. Computed from the roll call's party totals. No outside score, no AI. |
| Grade categories | **Final five:** Consistency, Attendance, Effectiveness, Bipartisanship, Responsiveness. |
| Default weights | **Consistency 40 · Bipartisanship 20 · Attendance 15 · Effectiveness 15 · Responsiveness 10.** Readers can slide them. |
| Consistency timing | **Held until Phase 6** (benefit of the doubt) so no member is marked down for a compromise. Until then the overall grade is computed from the other four categories with the weights rescaled to 100, and the page says so. |
| Founding values kept | **Never publish something false or falsely framed** (rule 0). **Ship partial value early** (rule 13). |
| Grade cutoffs | **Fixed bars per category**, proposed by the builder from the real distribution, picked by the owner (rule 5). A member's grade never moves because of other members. |
| Contradiction vs compromise | A vote against a stated priority **counts as a contradiction unless the bill also contains something the member has a prior public statement against.** Then it is a compromise: shown with that evidence, not counted. |
| Odds of passage | **Historical rate by stage** ("of bills that reached this step, X% became law"), computed from the bill timelines, labeled as an estimate. Members' public stances adjust it once statements exist. |
| AI content | **Labeled ("AI summary, reviewed") and human-approved in the review dashboard before publishing.** |
| AI model | **A current Claude model, chosen per task by the builder, named in one config file (`data/config/ai.yaml`) with the prompt text versioned beside it.** |
| Outreach sender | **Automated, from a `civicledger.net` address, signed as the site.** Owner approves the template once. |
| Non-response window | **14 days.** |
| Statement sources (first release) | **All four:** official press releases (member .gov sites), floor speeches (Congressional Record), campaign issue pages from the most recent run, official social accounts. |
| Snapshots | **Every statement is archived** (Internet Archive capture). A statement whose capture dies is hidden until recaptured. **AMENDED 2026-10-09 (Phase 3 owner decision 8): capture happens after the pre-filter and the Haiku gate, before a statement enters the review queue — not at collection.** Dropped statements are never captured: capturing ceremonial text and office logistics would spend archive quota on material that can never publish. Nothing publishable is unarchived; only the TIMING moved. |
| Anti-echo tools | **All four, in this order:** top-3 agree / top-3 disagree across the aisle → laddered quiz → "Challenge my stance" → periodic drift check-in. |
| Earlier-scope features | **Keep:** PAC donation timeline beside votes; bill diff viewer. **Cut for now:** sample ballot builder; net-worth / portfolio tracking. |
| Fact-check methodology | **Its own phase after accounts and alerts** (Phase 9). |
| Request a state | **Yes, in the accounts/alerts phase** as one more subscription type. |
| Phase order | **As listed in §5.** |
| Homepage entry point | **"Find your representatives" by state first**; address lookup later. |
| The "97% never got a floor vote" headline | **Keep, moved down into the stats area.** |
| Motive rule | **Kept.** Benefit-of-the-doubt is worded as fact: "This bill also contained X. [Name] publicly opposed X on [date]." |
| Ground rules kept | Ask in plain language; human tasks stay the owner's; acceptance before next phase; raw cache first. |
| CI checks kept | Banned words; symmetry; grade-label guard; lint + full tests + build before push. |
| Never-sell | **Promise withdrawn.** The privacy page describes what is collected and how it is used, nothing more. |
| HUMAN-TASKS file | **Archived.** Live items moved to `STATUS.md`. |
| Homepage order (2026-10-07) | **Intro -> In Congress -> the representative finder -> statistics.** The finder is one dropdown, states alphabetical by name. The intro's third line ("Find your representatives below.") is not shipped - it would point past the Congress band. **ORDER SUPERSEDED 2026-11-30 (ruling 3, below): the lookup is second, ahead of In Congress.** |
| "In Congress" order (2026-10-07) | **One ranked list, consequence then contested** - not equal-weight buckets: (1) became law, (2) failed on the floor, (3) passed on a recorded roll call, closest tally first, (4) passed with no recorded vote, (5) placed on a calendar. Within a tier, newest first. Every key comes from the official record; **nothing is ordered by topic.** Shown to the reader on `/congress`. |
| Timeline page size (2026-10-07) | **50 rows per page as the reader sees it**, carried as 50-row chunks inside 300-row URLs with page numbers running across the whole record. 50 rows per URL would be 23,259 member pages and 35,580 files, past the 20,000 free-plan limit; the owner chose this over moving to Workers Paid now. |
| "In Congress" order, revised (2026-10-07, review 2) | **Recorded roll calls lead, then what became law.** (1) failed on a recorded roll call, (2) passed on a recorded roll call, closest tally first, (3) became law, (4) failed with no roll call in the record, (5) passed with no roll call in the record, (6) placed on a calendar. The owner gave the choice as "drop 'most consequential' from the copy OR put recorded roll-call votes above 'became law'" and left the pick to the builder; the builder picked the reorder, because a recorded vote is the only kind of action that puts members on the record by name. "Most consequential" is gone from the copy either way. Subject to the owner's reversal. |
| A tally may only be published as a measure's margin when the ROLL CALL RESOLVED THE MEASURE (2026-10-07) | A roll call joined to a passage or failure line must itself be a vote on the measure - passage, suspension, concurrence, a conference report, a veto override, or agreeing to a resolution - and never an amendment or a procedural motion on the same bill on the same day. Enforced by `resolvesMeasure()` in `site/src/lib/motions.ts`. Before the rule, s4668-119's passage line carried the 96-1 tally of an amendment voted the same day. |
| Procedural votes carry a plain-English meaning line (2026-10-07) | Every vote row states what a Yea and a Nay on that motion did, from a FIXED hand-written table (`site/src/lib/motions.ts`), first match wins, outer motion first, no line at all for a question the table does not cover, both sides always, and no threshold the record does not carry. Published in full at `/methods#motions` and gated by `npm run test:motions` (100% of 3,519 roll calls carry a line). |
| Homepage, revised (2026-10-07, review 2) | Hero fills the first screen with the state picker inside it; a row of three entry links (look up a politician, how grades work, where the data comes from); "In Congress" shows the top five compact, with "See everything"; the 97% fact is the only statistic left - the attendance distribution moved to `/federal`, above the grid each band filters. Nav label "Federal" -> "Members"; the ROUTE stays `/federal`. |
| Bill titles clamp to two lines (2026-10-07) | A title longer than two lines gets a "Show the full title" control, added by script only where the text actually overflows. Nothing is clamped server-side: with JavaScript off every title renders in full. |
| Homepage headline (2026-10-07, review 2) | **"Know what the people you vote for actually do."** The owner was offered four options and picked this one (option B). The full Q-A sentence - "Nobody should have to become an expert, or spend their life tracking politicians, to know what the people they vote for actually do." - sits immediately beneath it as the support line, set larger than the rest of the body copy, so his original wording is still published in full. One constant at the top of `site/src/pages/index.astro`. |
| The motion table, ratified in full (2026-10-07) | The owner read every line of `site/src/lib/motions.ts` and approved the table, amending one row: tabling now reads **"Tabling disposes of the matter without a vote on its merits - in practice, it kills it. A Yea kills it; a Nay keeps it alive."** The table's own rules are binding: fixed and hand-written (nothing generated, nothing from a model), first match wins, OUTER motion first, both sides always, no line at all for a question the table does not cover, no threshold the record does not carry (hence no number on cloture, which is three fifths for legislation and a simple majority for nominations), and what the motion does rather than why it was moved. 22 entries; 100% of 3,519 roll calls carry a line; gated by `npm run test:motions`; published for readers at `/methods#motions`, rendered from the module itself so the explanation cannot drift from the lines. |
| Per-position short lines on every vote row (2026-10-07) | Above the motion's explanation, each row states what THAT member did in one short clause - "Voted to kill it", "Voted to send it back to committee" - from a (yea, nay) pair written beside the motion's own entry, so the two cannot drift apart. Approved as shown. **Three deliberate silences:** a point of order (sustaining one runs in whichever direction the chair ruled, so no clause states what the member wanted done with the measure), the chamber's own proceedings (a Speaker election records a surname, not a yea/nay), and the positions "present" and absent (neither takes a direction; those rows already carry the member's stated reason or the exact string "No explanation on record."). |
| Which amendment a vote was on (2026-10-07) | House amendment rows render the **Clerk's own `amendment-author` line verbatim** ("Lawler of New York Part B Amendment No. 114"), because it already names both the sponsor and the amendment's printed number. `amendment-num` is stored but NOT displayed: it is a different number - the sequence within that measure's debate - and printing both would read as two different answers to one question. Filled by `uv run ingest vote-amendments` from the same Clerk XML each row already cites as "Official record"; 637 House rolls, one request a second. Both fields default to null, the D27 "not collected" sentinel, and a row with null renders no amendment line at all. |
| Q-B answered — when a priorities list shows (2026-10-07) | **5 approved statements covering at least 3 different topics.** Below that bar a member has NO "stated priorities" list: the page says plainly that there are not yet enough statements on record, and it does not imply the member has said nothing. The owner was offered four bars (3 / 5 / 10 / none with the count printed) and picked 5-with-spread so that no member is ever summarised from a single press release, accepting that in Phase 3 roughly the better-covered half of Congress gets a list and the rest waits. **Individual statements still publish below the bar**, as dated rows in the activity timeline with their source link and archive snapshot: the thing withheld is the inference, never the record. The bar gates the list only; it does not gate collection, review, or the timeline. One constant, checked by its own test. |
| Q-J answered — what counts as a "stated priority" (2026-10-09) | **Per statement (the AI flags it, the owner confirms in review):** a statement signals a priority when it either (a) explicitly ranks the issue ("my top priority", "I ran on this", "I'll fight for") or (b) makes a concrete commitment — a pledge to introduce, pass or block a specific thing. **Never** a passing mention, a reaction to news, ceremonial language, a co-signed group letter, or praise for someone else's work. **Per member (a fixed rule, no AI):** a topic + stance becomes a stated priority when ANY of — (1) it appears on the member's campaign issue page from their most recent run; (2) one approved statement signals it as a priority; (3) three approved statements share the same topic and stance, spread across at least 2 different calendar months. **Duration:** lasts the member's current term; resets when the next campaign's issue page replaces it. **Conflict:** if a member has approved statements on both sides of the same topic in the same term, NO priority is set on that topic and those statements show without a priority label. **Grading gate:** a stated priority affects a member's Consistency grade only when it is publicly shown — i.e. only when the member clears the Q-B bar. A member below Q-B is graded without Consistency, using the same rescale-to-100 rule as the "Consistency timing" row above, and the page says so. **No hidden priority ever moves a grade.** This also defines the `priority_signal` field for the Phase 3 task 4 categorizer prompt. **Q-B and Q-J are separate counts doing separate jobs, not two versions of one number:** Q-B's 5-statements-across-3-topics bar decides whether a member's priorities LIST appears at all, while Q-J rule 3's 3-statements-one-topic-and-stance-across-2-months decides whether a SINGLE topic earns the priority label. Both apply; a member can satisfy Q-J on a topic and still show no list because they are below Q-B — and by the grading gate above, that member's Consistency is not graded either. The numeric constants (3 statements, 2 calendar months) are committed to `data/config/thresholds.yaml` per rule 5. |
| Repo visibility (2026-10-13) | **Public.** Reverses D59. Reason: the private repo's 2,000 free Actions minutes ran out, which stopped the nightly and all CI. Public makes standard runners free, and lets readers check the code and the data contract the site already links to. Secret scan before the flip found no credential in any of the 208 commits (gitleaks 8.30.1 over `--log-opts="--all"` plus a full scan of all 108,921 blobs); the one gitleaks hit is a dummy string in a test. Restoring the public-repository claims and GitHub links that D59 stripped from `/privacy` and `/corrections` is a SEPARATE owner decision, still open. |
| Senate amendment sponsors are NOT published (2026-10-07) | A documented gap, not an omission. The Senate writes the amendment's designation into the question text itself ("On the Amendment S.Amdt. 316 to S.Con.Res. 7"), so the number is already on the row - but it names **no sponsor anywhere in its vote XML**. Publishing one would require a different congress.gov endpoint, which is new data and a separate decision. Until then Senate amendment rows name the amendment and not its sponsor, and nothing on the page implies the sponsor is unknown to the record. |
| Q-K answered — the categorizer precision launch bar (2026-10-23) | **Ratified as proposed** (copilot for the owner, 2026-10-22), recorded in `thresholds.yaml` `categorizer_precision`: precision over the AI's calls, on a held-out hand-labeled set of at least 50 rows — stance 0.90 (for/against calls), topic 0.90, priority_signal 0.90 (positive calls), specificity 0.80; proposition not scored; every field reported by party, and a D/R gap over 10 points stops for owner review; after launch a rolling precision over the last 50 blind review labels, and a field below its bar stops newly categorized statements from entering the publishable export (already-approved ones stay up). Caveat: on 60 rows one error is ~1.7 points and a 0.90 estimate is roughly +/- 8 points. **Publishing still needs** the labeled 60 to clear the bar with the categorizer prompt in use, and archive capture (task 3). Enforced by `curation/review.py::publish_gate`. Every statement is still hand-approved by the owner. |
| Phase 3 task 4-6 rulings (owner, 2026-10-23, on `docs/owner-questions-2026-10-23.md`) | (1) The categorizer's confidence word stays high / medium / low as written. (2) The prompt's topic hints stay. (3) **"Today I introduced a bill..." is NOT a priority signal**: only a pledge about the future (Q-J b) or explicit ranking language (Q-J a) counts; the bill already shows on the "do" side — `categorize_statement` v2. (4) The first-pass triage has NO precision bar; it is still reported. (5) The review log is git-ignored here PLUS backed up off-machine to a separate PRIVATE GitHub repo the owner creates; never committed to this public repo. (6) Reject asks why (takes no position / wrong member / broken text / other) — built after task 3 unblocks. (7) Stance mapping to the published record: for -> support, against -> oppose, mixed / none -> blank; specificity 1-3 carried unchanged. (8) The Q-B bar counts CURRENT-TERM approved statements only, the same window as the Q-J priorities. (9) No priorities list is shown until its wording (AES-14) is ratified; the honest empty state still shows. |
| Phase 10 pulled forward (owner, 2026-11-30, ruling 1) | **Phase 10 (design pass) runs now, in parallel with Phase 3,** on a new branch `p10-design` cut from origin/master (`d1b6711be`), not from `p3-categorize-queue`. Rule 3 (one phase at a time) stays in force; this is a recorded exception, not a change to the rule. Phase 3 continues on its own branches. After the open Phase 3 preview branches merge to master, `p10-design` rebases onto master and absorbs the conflicts. **Nothing from `p10-design` merges to master without the owner's yes.** |
| Design for the finished product (owner, 2026-11-30, ruling 2) | Phase 10 designs for the finished product, Phases 4 through 9 and 11 included: it builds the layout slots, navigation destinations, and component states those phases need, so the UI is not rebuilt when their data lands. **Every slot for an unbuilt phase is gated behind a single build-time feature flag, off by default. The public site shows only what is real today. No "Coming" labels on the live site.** Mechanism: §5 Phase 10. |
| Homepage order, final (owner, 2026-11-30, ruling 3) | **§4.1 as written: welcoming intro first, member lookup second, then In Congress this week and next, then statistics.** The ratified headline (row "Homepage headline", above) stays. **AES-08 is rejected.** AES-09 is open for the builder to propose. Supersedes the order in the row "Homepage order (2026-10-07)". |
| Hero evidence demo (owner, 2026-11-30, ruling 4) | The hero carries a **one-time animated evidence demo**: a public statement connecting to the named measure, the recorded vote, and the Consistency category on the five-category report card. **Until an owner-approved statement pairing exists, the demo uses a generic labeled illustration with no real names, quotes, votes, or scores.** |
| The say-vs-do category keeps its name (owner, 2026-11-30, ruling 5) | **Consistency.** Not renamed. It is the headline category and the most prominent one on the member page and the report card. |
| Primary navigation and Rankings (owner, 2026-11-30, ruling 6) | **Members, Congress, Rankings, Methodology.** Rankings is a new destination: filterable overall and per-category views with top and bottom performers, gated behind the flag until Phase 4 grades exist. Compare is reached from the member directory and member profiles, not from primary nav; the existing compare URL contract is preserved. The States tab stays hidden; `/ms` stays live and untouched as the first state. |
| Member-page dot graph (owner, 2026-11-30, ruling 7) | Uses the party-majority rule already ratified in the row "Left/right dot graph". **No new definition.** |
| Visual direction is picked, not mandated (owner, 2026-11-30, ruling 8) | The builder proposes **two or three directions before building anything.** One is ChatGPT's recommendation (warm neutral canvas, deep ink text, single accent, editorial/newsroom feel). The others draw on the opensecrets.org aesthetics-only reference and the Sol audit. The owner picks one. **No hex values, font families, or copy are mandated in this file**; they are the builder's proposal for the owner to approve, and the pick is recorded here when it is made. |
| Mobile-first (owner, 2026-11-30, ruling 9) | The phone layout is the primary design; desktop is the wider version. Verify at **320, 390, 768, and 1440** px. |
| Phase 10 increments (owner, 2026-11-30, ruling 10) | By page, in this order: **(a)** shared shell, nav, type scale, palette, and component library, built only as far as the homepage needs; **(b)** homepage; **(c)** member page and directory, including compare; **(d)** Congress, bills, roll calls, topics; **(e)** methodology, pairing, corrections, privacy, 404; **(f)** Rankings and the gated slots for Phases 4 through 9. Each increment ends with desktop and mobile screenshots of every changed page written to `docs/design/p10/<increment>/` and a `STATUS.md` update. **The owner approves from the screenshots before the next increment starts.** |
| Phase 10 changes presentation only (owner, 2026-11-30, ruling 11) | Every existing build check stays green on `p10-design`: banned words, symmetry, classification, integrity, grade-label guard, source-link trace, file-count, feed ids, action rows, Playwright e2e with axe at 380px, and Lighthouse at or above 0.90. **No existing route, anchor, query parameter, feed, or data contract changes.** |
| Outside review input (2026-11-30) | `docs/design/2026-11-30-gpt-ui-review.md` (ChatGPT, live site, with a draft implementation prompt) is input, not ratified. Where it conflicts with this file or the eleven rulings above, this file and the rulings win; each conflict is listed in §5 Phase 10. |
| P10-Q1 answered — the hero evidence demo is public (owner, 2026-12-01) | **The ruling-4 demo ships on the public homepage now, as a labeled illustration. It is NOT behind the flag** and carries no `data-future-slot` tag. Ruling 4 still binds it: a generic illustration, with no real names, quotes, votes, or scores. Rule 0 still binds it: its label makes plain that it is an illustration of how the site works, not a real record. The label's wording is the builder's proposal, approved by the owner at increment (b); this file does not fix it. This is the one public element of Phase 10 that depicts features not yet live, and the owner's exception to ruling 2's "no Coming labels". |
| P10-Q2 answered — today's "not graded yet" copy (owner, 2026-12-01) | **It moves behind the flag:** the four "Not yet graded" cards on the member page, the sentences saying five categories are planned and four more are listed below, and the homepage link note "what is not graded yet". Notes about gaps in today's record (the Q-B empty state, committees) and the ratified `/privacy` text stay public. |
| P10-Q3 answered — one switch (owner, 2026-12-01) | **One build-time switch, `PUBLIC_FUTURE_SLOTS`, for every future slot**, each slot tagged with its owning phase. Ruling 6's "Phase 4 flag" means this one switch. |
| P10-Q4 answered — `/ms` takes the new look (owner, 2026-12-01) | **Yes.** The `/ms` pages take the new shell and palette through the shared layout and tokens. No file under `site/src/pages/ms/` is edited. |
| P10-Q5 answered — one step, two official sources (owner, 2026-12-01) | **Keep both rows**, grouped under one date and each labeled with its source. No rule change: SD-37 still folds only byte-identical rows, and the page still matches its feed. |
| P10-Q6 answered — the AES-14 / AES-29 preview (owner, 2026-12-01) | **Decided from Phase 10's screenshots.** `p3-aes-14-29-preview` is input only; Phase 10 builds its own version and says where it differs. |
| P10-Q7 answered — homepage finder (owner, 2026-12-01) | **The state dropdown stays the one finder, as ratified.** Increment (b) also shows a version with a name search beside it, in screenshots only, for the owner to accept or reject. |
| Visual direction picked (owner, 2026-12-01) | **Direction 1, Newsroom** (`docs/design/p10/01-shell/directions.md`, mock `docs/design/p10/01-shell/directions/1-newsroom/`): light warm canvas, deep ink text, serif headlines, one interaction accent. **Vote positions and outcomes carry no color:** yea / nay / present / not voting and passed / failed / became law are told apart by shape and label only, as all three mocks show (this replaces today's green yea and red nay). Picked by the owner through the copilot. The values live in `site/src/styles/global.css`, not in this file. |

---

## §3 What the repository already has (audited 2026-10-07, read-only)

"Committed" is the last pushed state (`a5817e33c`). "On disk" includes the
running Congress 119 backfill. **Reuse all of this. Do not re-pull it.**

### 3.1 Data on hand

| Data | Committed | On disk | Serves |
|---|---|---|---|
| Members, House + Senate, 118th–119th | 639 | 639 | Member page header; roster; "find your reps" by state |
| Roll calls (party totals, question, result, class) | 3,519 (1,913 H / 1,606 S) | same | Vote record; attendance; left/right dot graph; bipartisan votes |
| Individual recorded votes | 982,167 | same | Vote record; attendance; consistency |
| Bill files (title, policy area, subjects, sponsor, cosponsors, CBO links) | 26,079 | 36,198 | Bills section; topics; effectiveness |
| Bill action timelines | 118th complete (19,308); 119th partial | 16,879 of ~19,441 for the 119th | Bill-process tracker; "this week"; events; odds by stage |
| Events (bill actions by month) | 119,645 in 46 months | regenerate after backfill | "This week in Congress"; alerts |
| Topics (official vocabulary) | 33 policy areas, 971 subjects | same | Topic subscriptions; timeline filters |
| Member legislation (sponsored / cosponsored, became-law flag) | 639 files; 38,893 sponsored | same | Bills introduced; effectiveness |
| Absences | 35,678; stated reason almost always empty; 1 candidate queued | same | Attendance; absence rows; responsiveness |
| Metrics already computed | attendance, sponsored, cosponsored, enacted rate, cosponsor enacted rate, cross-aisle support, cosponsor-to-vote gap, named-measure mismatch, yea/nay share, absence context | | Grade inputs |
| Rankings | 5 (attendance, sponsored, cosponsored, cross-aisle support, enacted rate) | | Grade context |
| Grades | Attendance only (A–F fixed bars, ratified 2026-08-13) | | Grading |
| Statements | **0.** Schema, curation app, and archive-capture tool exist. | | Consistency — **blocked until Phase 3** |
| Mississippi | 174 legislators, 1,725 roll calls, 905 bills, 144,007 votes | | States (back burner, untouched) |
| Raw API cache | ~282,000 files, gitignored | | Re-parse without refetch |

Pipeline, as built: `ingest → classify → checks → export`, nightly at 09:15 UTC,
auto-commit, Cloudflare Workers Builds deploys on push. Site is Astro static
with Preact islands. No server code exists yet.

### 3.2 Data each feature still needs

| Feature | Missing | Candidate source | Verified? |
|---|---|---|---|
| Consistency; say-vs-do | Statements | Member .gov press pages; Congressional Record via govinfo (client exists in `ingest/sources/govinfo.py`); campaign sites; official social accounts | Not verified |
| Member header | Photos | Bioguide (bioguide.congress.gov) or the unitedstates/images project | Not verified |
| Priorities & work | Committee assignments per member | unitedstates/congress-legislators `committee-membership-current.yaml`; congress.gov member endpoint | Not verified (only committee names on bill actions exist today) |
| Bio line | Years in office | Derivable from `terms` in member files | Exists |
| Bio line (low priority) | Election margin | FEC results; MIT Election Lab | Not verified |
| Bio line (low priority) | Education / background | Bioguide biography text | Not verified |
| "This week / next week" | Upcoming floor schedule | House: docs.house.gov / Majority Leader schedule; Senate: senate.gov floor schedule | Not verified |
| Bill page "what's left" | Stage model of the process | Derivable from action codes already stored | Exists, needs mapping |
| Benefit of the doubt | Bill text by section | congress.gov text endpoint; govinfo USLM | Not verified; CBO links exist |
| Responsiveness | Outreach log (sent, answered, status) | New table + sender (decided: site address) | Does not exist |
| Odds of passage | Pass rate by stage | Derivable from 26,000+ timelines | Exists, needs computing |
| Find your reps (address) | Address → district | Census Geocoder | Not verified; state-only needs nothing |
| Accounts / alerts | Users, email verifications, preferences, subscriptions, deliveries, channels, profiles | New D1 tables (designed, not built); Cloudflare Email Sending (needs Workers Paid) | Designed, unbuilt |
| PAC timeline (late) | Contributions | FEC API | Not verified |
| Bill diff (late) | Bill text versions | govinfo USLM XML | Not verified |

---

## §4 The product

### 4.1 Homepage
1. **Top:** welcoming. What the site is, why it exists, in a few plain lines. "Find your representatives": pick a state → its senators and House members. No stats, no jargon.
2. **Middle:** "In Congress this week and next." Upcoming votes · what passed · what died · urgent items. Each with a short AI summary (labeled, reviewed). Official legislative activity only, not outside news.
3. **Bottom:** statistics, including the "97% never got a floor vote" fact.

### 4.2 Member page
**Above the fold:** photo · name, party, state/district · **overall grade, large** · consistency verdict ("Voted against 6 of 9 stated priorities") · one fact line (years in office; margin and education later, low priority).

**Scroll 1 — Grades:** one card per category (§4.3) · weight sliders · **left/right dot graph** of every vote, placed by party-majority rule (§2).

**Scroll 2 — Priorities and work:** stated priorities, each with how they voted on it · committees · bills introduced, sponsored, cosponsored.

**Scroll 3 — Activity timeline:** newest first; votes, statements, bills, absences, outreach entries; filter by topic and by type.

### 4.3 Grading
| Category | Measures | Inputs |
|---|---|---|
| Consistency | Votes against stated priorities, net of compromises (§2) | Statements × votes |
| Attendance | Votes cast ÷ eligible | Roll calls, absences (built) |
| Effectiveness | Own bills that moved or became law | Legislation files, timelines |
| Bipartisanship | Cross-aisle cosponsors on own bills; votes with the other party's majority | Bills, roll calls (metrics exist) |
| Responsiveness | Share of requests for comment answered within 14 days | Outreach log |

- Five categories roll into **one overall grade** at the default weights (§2); readers slide the weights; defaults are visible to everyone.
- Every grade opens to its math: formula, inputs, denominator, covered-set size.
- Every published grade carries `formula_version`; inputs are retained so any past grade recomputes under any formula. Trends never skew on a formula change.
- Cutoffs are fixed bars per category, ratified (rule 5). Members with too little data show an exception label with the reason.

### 4.4 Statements (the "say" half)
Process: collect → AI categorizes (topic, stance, specificity) with a one-word confidence → human review dashboard → **owner approves one at a time** → publish with source link and archive snapshot.
Sources: press releases, Congressional Record floor speeches, campaign issue pages (most recent run), official social accounts. Every statement that survives both filters is archived before it reaches the review queue (owner decision 8, 2026-10-09).

### 4.5 Benefit of the doubt
When a vote contradicts a stated priority, the site shows, as fact: *"This bill also contained X. [Name] publicly opposed X on [date]."* The X comes from the bill's actual contents; the prior position comes from the member's own published statements. Nothing is invented. If the record does not support an explanation, none is shown.
The site sends a request for comment to the office (automated, site address). The date sent and the status are logged and shown. After 14 days with no reply, "No response" is recorded. Absences work the same way: show a trustworthy reason if one exists, otherwise ask the office and log the result. Both feed Responsiveness.

### 4.6 Bills and chamber activity
- AI-written bill summaries, labeled and reviewed. **The prompts are designed carefully and versioned**; their quality is the site's quality.
- Each bill page: what it does · what else is bundled in · where it stands · what is left before it becomes law · odds of passage (historical by stage, labeled estimate).
- "This week in Congress" on the homepage from the same data.

### 4.7 Accounts, topics, alerts
- Accounts (email + password) let a reader track their own views over time.
- Readers pick topics that matter to them (official vocabulary, e.g. "Firearms and explosives").
- Email alerts: every action on a bill in a subscribed topic, including members' public comments on it; on one specific bill, when scheduled for a vote or on the result.
- Each email: what happened · short bill explanation · a simple steps-done vs steps-left visual · the % odds · who to call based on the step left (passed the House → call your senators).
- "Request a state": one more subscription; emails when the state is added.
- Anti-echo tools (Phase 8): top-3 agree/disagree across the aisle → laddered quiz → challenge my stance → drift check-in.

### 4.8 Privacy
The site collects what its features need. The privacy page states plainly what is collected and how it is used. It makes no promises.

### 4.9 Cuts (applied in Phase 2)
Off the homepage: roll-calls-by-class panel, chamber bar chart, dataset count tiles. Hidden: threat-model page, build commit hash in the footer, States tab. No values lists, no "every fact links to its source" banners anywhere.

### 4.10 States
Back burner. Mississippi data stays untouched. Planned in Phase 11, after federal works the way the owner wants.

---

## §5 Phases

Format per phase: **Goal · Mission tie · Tasks · Acceptance · Out of scope · Open questions.**
Commit as `P<N>: <what>` at each passing acceptance.
Counts inside acceptance criteria (how many statements, bills, emails) are builder
proposals, not ratified numbers; the owner may change any of them when the phase starts.

### Phase 1 — Docs and rule reset
**Goal:** the repo's rules match §1, old process docs are out of the way, and CI stays green.
**Mission tie:** removes the rules that blocked the core (AI categorization, statements) and the reading load that ate sessions.
**Tasks:**
1. Delete the no-AI guard: `ingest/checks/no_llm.py`, its entry in `ingest/checks/run.py`, its assertions in `tests/test_bootstrap.py`, and the policy section in `CONTRIBUTING.md` (rewrite that file to point at `MISSION.md` and §1; keep the corrections and data-is-public-record sections).
2. **First, because pytest is red until it is done:** `tests/test_privacy_accuracy_v2_7.py` reads `IMPLEMENTATIONv2.md` from the repo root (lines ~221 and ~265), which is now archived. Repoint or rewrite those two tests. Then remove the never-sell sentences from `site/src/pages/privacy.astro` and `site/src/pages/threat-model.astro`, and the "collect as little as possible" line. Rewrite `/privacy` as a plain description: what is collected today (nothing beyond server logs at the host), what accounts will collect when they ship, how each item is used. Update the test to the new wording and rename it to drop the old increment name.
3. Repoint comments and docstrings that cite the archived spec or progress file at this file: `ingest/__init__.py`, `ingest/checks/banned_words.py`, `ingest/config.py`, `site/src/lib/storageDisclosure.ts`, `site/src/lib/topicFeed.ts`, and the privacy test from task 2. Also remove the "AI-classified statements: flag and stop" standing rule wherever it is quoted in code comments.
4. Confirm `docs/archive/2026-10-07-pre-v3/README.md` lists every moved file (the architect moved them; verify nothing live imports or links to them).
5. Update `STATUS.md`.
**Acceptance:** `uv run ruff check .` clean; full pytest line green; `uv run checks` passes with no `no_llm` line; `cd site && npm run build && npm run test:links` green; `grep -ri "never sold\|never sell" site/src` returns nothing.
**Out of scope:** any page layout change, any new data, any AI call.
**Open questions:** none.

### Phase 2 — Homepage and member page restructure (existing data only)
**Goal:** the homepage and member page have the §4.1 / §4.2 shape, built from data already on disk.
**Mission tie:** verdict first, welcoming to newcomers, stats out of the reader's face.
**Tasks:**
1. Homepage top: intro copy (owner approves the wording) + "find your representatives" by state (members grouped by state from `data/members/`).
2. Homepage middle: "In Congress this week and next" from `data/events/` — what passed, what died, upcoming where the record shows a scheduled action. No AI summary yet; verbatim action text with the bill title. Leave a clearly marked slot for the summary (Phase 5).
3. Homepage bottom: stats area with the 97% fact. Remove the by-class panel, chamber chart, and count tiles.
4. Member page above the fold: name/party/state/district, years in office from `terms`, attendance grade as the only grade for now with "more categories coming" stated plainly, photo slot (source task 6).
5. Member page scroll 1: left/right dot graph by the party-majority rule from `party_totals` + the member's vote. Grade cards for Attendance; placeholder cards for the other four stating "not yet graded" with what will be measured.
6. Photos: pull from Bioguide or the unitedstates/images project into `data/raw/` then `site/public/`; record the source and license in `docs/data-contract.md`. If neither source is usable, ask the owner.
7. Member page scroll 2: bills introduced / sponsored / cosponsored from `data/legislation/`. Committees: ingest `committee-membership-current.yaml` if it verifies; otherwise leave the section with "coming" and note the gap in `STATUS.md`.
8. Member page scroll 3: timeline of votes, bill actions on their bills, absences; filter by topic and type. **Built with policy area, not subject terms** (2026-10-07): 973 subject terms do not fit a usable control, and policy area is the same official vocabulary one level up. 50 rows a page (see §2).
9. Hide the threat-model page, the footer commit hash, and the States tab (keep routes alive; remove nav links). Remove values lists and source-link banners from copy.
**Acceptance:** build green; e2e (axe + 380px) green on `/`, a House member page, a Senate member page; `test:links`, `test:file-count`, `test:grade-labels` green; owner looks at `/` and one member page and says yes.
**Acceptance status (2026-10-07): PASSED.** Every mechanical criterion is green (build 13,115
pages; all seven `test:*`; 64 e2e; ruff; `verify-recompute`), and **the owner looked at `/` and
a member page and said yes** on 2026-10-07, after two rounds of fixes both ratified in §2.
Phase 3 may start. Lighthouse is still unverified locally (Windows temp-dir permission error)
and gates CI on push; nothing is pushed.
**Out of scope:** new grades, AI text, statements, accounts, visual redesign beyond layout.
**Open questions:** Q-A (homepage intro wording, owner writes or approves).

### Phase 3 — Statements pipeline
**Goal:** statements are collected, AI-categorized, reviewed, approved, archived, and shown on member pages.
**Mission tie:** this is the missing half of say-vs-do. Nothing else in the mission works without it.
**Tasks:**
1. `data/config/ai.yaml`: model id, prompt version, **effort** and max_tokens per task, plus the hard per-run dollar cap (owner decision 5 below). **Not `temperature`** — the current models reject sampling parameters with a 400; `effort` (low→max) is the knob (verified against the models doc 2026-10-09). Task keys this phase: `triage_statement` (`claude-haiku-5-5`, decision 3) and `categorize_statement` (`claude-opus-5-5` at effort `medium`; `claude-sonnet-5-5` at `high` is the fallback candidate for the task-4 bake-off). Phase 5 adds `summarize_bill`. Prompt TEXT lives in versioned files, not in the config; a test pins each file's hash to the `prompt_version` the config claims, so a prompt version is auditable. Add the Anthropic SDK to `pyproject.toml`. All AI calls go through one module, `ingest/ai.py`, that logs model, prompt version, and input hash per call.
2. Collectors, one per source, caching raw to `data/raw/`: (a) member press pages (member .gov sites; URL list in `data/config/statement-sources.yaml`, owner-maintained); (b) Congressional Record floor speeches via the existing govinfo client; (c) campaign issue pages (URL per member, owner-maintained); (d) official social accounts (platform access must be verified first; if unavailable, record that in `STATUS.md` and ship without it).
3. Archive capture (existing `ingest/sources/archive_org.py`) runs AFTER the pre-filter and the Haiku gate and BEFORE the review queue (owner decision 8, amending the §2 Snapshots row); dropped statements are never captured. A statement without a live capture does not publish.
4. Categorizer prompt: topic (official vocabulary), stance (**for / against / mixed / none** — `none` = the statement takes no position on an identifiable policy; `mixed` = genuinely competing positions, NEVER "unclear"), **proposition** (what the stance is about; null when stance is `none`), specificity, priority signal (**defined by Q-J, ratified 2026-10-09 — §2; the prompt implements that definition rather than inventing one**), confidence word. **Every remaining field definition is ratified HERE, at this task** — the ai.yaml output schema written at task 1 is marked provisional and carries no authority. Reference input: `docs/research/2026-10-09-categorizer-model-review.md` (outside model review, NOT ratified; the owner approves each item at this task). **Prompt written with care, tested against a held-out hand-labeled set of at least 50 statements before use; record precision in `docs/data-contract.md`.**
5. Review dashboard in the existing curation app: queue → AI suggestion + confidence → approve / edit / reject, one at a time. **A random 1 in 10 is shown BLIND** — no AI suggestion until the owner has entered his own label — so the review log yields a running precision number that owner judgment was not anchored to. Approved statements export to `data/statements/`.
6. Member page: "Stated priorities" list from approved statements; statements in the activity timeline.
7. **Aesthetics input this phase owns** — `docs/design/2026-10-08-sol-aesthetics-audit.md` (not ratified, owner approves before anything is applied): AES-14 (the stated-priorities panel and the "not collected yet" wording, as this phase is what fills them) and AES-29 (one action-row pattern, which statements join in the timeline). *(Cross-reference, 2026-11-30: Phase 10 now runs beside this phase on `p10-design` and re-checks both items on its pages; see Phase 10. Ownership and the owner's approval here are unchanged.)*
**Owner decisions, 2026-10-09 — collection window, filters, and spend.** The spec had no date range, no relevance
filter and no spend cap; these six close that gap. Mechanical and operational, not evaluative: what counts as a
good or poor statement is still ratified at task 4.
1. **Window: statements dated 2023-01-03 (start of the 118th) or later.** Campaign issue pages: most recent run
   only, as already ratified. Reason: vote data starts at the 118th, so an older statement has nothing to be
   compared against — collecting it would imply a say-vs-do comparison the record cannot support.
2. **Free rule-based pre-filter before ANY AI call.** Drops: ceremonial items (tributes, congratulations,
   condolences, honoring speeches), procedural floor remarks (**office logistics DROPPED as a rule, owner
   2026-10-22: those statements go to the triage gate, which judges substance, not category**), and duplicates of the same announcement across sources. **Every drop is logged with
   its reason** so the owner can audit what was filtered — a silent filter is a hidden editorial judgment.
3. **Triage gate: `claude-haiku-5-5` answers one question per surviving statement** — "does this take a position
   on a policy?" Only a yes reaches the Opus categorizer. Own `prompt_version` in `ai.yaml`, logged like every
   other call.
4. **Count before spend.** Collectors cache raw only. Before any AI call the run reports counts per source,
   per member, and after each filter step, plus estimated cost — then WAITS for the owner's approval.
   **Fairness check in the same report:** drop rates per party at EACH filter step (pre-filter, Haiku gate). If
   either step drops one party's statements at a noticeably higher rate the run flags it and stops for owner
   review. A filter that is even-handed on its face can still be uneven on real text — press offices write
   differently — and an uneven filter biases the stated-priorities list no matter how accurate the categorizer is
   (the §6 symmetry check cannot see it, because it measures what was KEPT).
5. **Hard per-run dollar cap in `ai.yaml`.** The run stops when it hits the cap; it does not finish the batch.
6. **First collection covers only the 40-member acceptance sample**, not all members.
7. **First-run categorizer cap: each member's newest 25 statements only.** The rest stay cached and
   uncategorized for later runs — collected, filtered and countable, just not yet labeled. Config value in
   `ai.yaml`. Keeps the first spend bounded and per-member even, so no prolific press office consumes the run.
8. **Archive timing (amends the §2 Snapshots row):** capture only statements that pass BOTH the pre-filter and
   the Haiku gate, before they enter the review queue. Dropped statements are never captured.
9. **Run cap stays at `per_run_cost_cap_usd: 5.00` as the default.** When the count-before-spend estimate
   exceeds the cap the run says so plainly and waits; the owner raises it for that run. The builder never raises
   it unasked. (Measured 2026-10-09 on four live calls: ~$0.0095-$0.014 per categorized statement, so a full
   first run at decision 7's ceiling estimates near $10-14 and WILL stop for approval. That is the flow working.)
10. **The 40-member pilot sample: equal by party, proportional by chamber.** 20 Democrats (16 House, 4 Senate)
   and 20 Republicans (16 House, 4 Senate), drawn at random within each of the four cells from members
   CURRENTLY serving in the 119th. **Eligibility is `Member.serving` AND presence in the live
   `legislators-current.yaml`.** `serving` alone is NOT enough and must not be used alone here: it means "the
   member's latest term overlapped the 119th", which stays true for someone who resigned or died mid-term, and
   is deliberately wall-clock-free for §6.3 determinism. Measured 2026-10-09: 555 records carry `serving=true`
   but the live roster holds 539 — the 16-member difference is exactly the mid-119th departures (deaths,
   resignations, members who left for administration posts). Upstream DOES shorten the departed member's term
   `end`, so the overlap test still passes; roster membership is the only signal that separates "served during
   the 119th" from "in office now". No new roster logic beyond this one set-membership check. **The seed is
   committed with the sample, together with the roster snapshot's `fetched_at`** — the roster is a live file, so
   the seed alone does not make the draw reproducible. **The 5 non-voting delegates and the Puerto Rico
   resident commissioner are also excluded from the pilot draw** (all 6 are House seats; detected with the
   existing `VOTING_STATES` set, no new logic): they are constitutionally barred from final-passage roll calls,
   so they have no full say-vs-do record to compare a statement against — the pilot's whole purpose. They remain
   fully covered everywhere else (D61 keeps them in the roster and in vote recomputation). Measured 2026-10-09,
   the House pool after this exclusion is 214 D / 218 R, so the 16-per-party cells still fill easily. No member
   is ever hand-picked. Reason: equal parties give task 4's fairness measurement an equal-n base on
   both sides, and 16:4 mirrors the real House:Senate ratio (435:100) so the §6 symmetry baseline established on
   this 40 stays comparable when collection widens to everyone. **Independents are NOT in the pilot draw** — a
   known gap, recorded in `STATUS.md`, to be covered when collection widens.

**Acceptance:** ≥ 100 approved statements across ≥ 20 members of both parties; categorizer precision reported; archive links live (`uv run archive-links`); symmetry check green; build + e2e green.
**Out of scope:** grading from statements (Phase 4); benefit of the doubt (Phase 6).
**Open questions:** Q-B and **Q-J CLOSED** (both ratified §2 — Q-J is the "stated priority" definition, answered 2026-10-09). **Q-K — the precision launch bar — ANSWERED 2026-10-23** (§2): ratified as proposed; publishing still needs the labeled set to clear it with the prompt in use, and archive capture. (These two were briefly mislabelled Q-E/Q-F on 2026-10-09; those ids were already taken by the Phase 7 alert-email and Phase 8 quiz-bank questions and are untouched.)

### Phase 4 — Grading: all categories, overall grade, sliders
**Goal:** five category grades and one overall grade on every member page, with sliders and the math one click away.
**Mission tie:** accountability with the formula shown.
**Tasks:**
1. Ratification sitting (rule 5): builder proposes fixed bars per category from the real distributions; owner picks; `thresholds.yaml` gains all five categories, the default weights (§2), and bumps `formula_version`.
2. `ingest/scoring.py`: Attendance (exists), Effectiveness, Bipartisanship, Responsiveness (shows "not yet measured" until Phase 6 produces an outreach log), overall grade. **Consistency is held until Phase 6** (§2): its card shows "graded once compromises can be told from contradictions," and the overall grade uses the other categories with weights rescaled to 100 and says so.
3. Grades export retains inputs per member per run so history recomputes under any formula.
4. Member page: five cards, overall grade large, consistency verdict line, weight sliders (client-side; defaults from config; "reset to defaults").
5. Methods page: one section per category with the formula and the ratified bars.
6. Symmetry: every member graded by the same `formula_version` or listed in the exceptions with a mechanical reason.
7. **Aesthetics input this phase owns** — `docs/design/2026-10-08-sol-aesthetics-audit.md` (not ratified, owner approves before anything is applied): AES-11 (phone rows expose the grade), AES-12 (quieter desktop table), AES-14 (the grade cards themselves, once they are no longer "not yet graded"), AES-15 (identity + grade as one header), AES-16 (fixed-width bars, not wrapping dots), AES-17 (member marker in the scatter), AES-24 (/methods section index, which gains five category sections here) and AES-30 (/compare identities beside measures). *(Cross-reference, 2026-11-30: Phase 10 now runs before this phase and takes up the layout half of these items on `p10-design`, with this phase's content in flag-gated slots; see Phase 10. This phase re-checks them once its grades exist.)*
**Acceptance:** `uv run verify-recompute` reproduces every grade; `test:grade-labels`, symmetry, build, e2e green; owner reviews three member pages (one from each party and one independent) and says yes.
**Out of scope:** trend charts over time (later), states.
**Open questions:** Q-C (bars per category, asked in task 1).

### Phase 5 — Bills: AI summaries, this-week, process tracker, odds
**Goal:** every bill page explains itself; the homepage reports the week; odds of passage are shown.
**Mission tie:** staying current on what is actually being worked on, passed, or killed.
**Tasks:**
1. Stage model: map action codes to stages (introduced → committee → floor → other chamber → to president → law / died). Record the mapping in `docs/data-contract.md`.
2. Odds by stage: historical share of bills reaching each stage that became law, by Congress; export to `data/config/odds.json`; label "estimate" on every surface.
3. Summary prompt: what it does · what else is bundled · plain language. Designed with care, versioned in `ai.yaml`, tested on 30 hand-checked bills. Output goes to the review dashboard; approved summaries export to `data/bills/`.
4. Bill page: summary (labeled "AI summary, reviewed"), bundle list, stage tracker visual, what is left, odds.
5. Homepage middle: AI summaries fill the Phase 2 slot; upcoming items from the floor schedule source if it verifies, otherwise from scheduled actions in the record.
6. **Aesthetics input this phase owns** — `docs/design/2026-10-08-sol-aesthetics-audit.md` (not ratified, owner approves before anything is applied): AES-18 (bill title vs metadata), AES-19 (action timeline structure), AES-21 (roll call leads with the result), AES-23 (individual positions list), AES-26 (topic browsing structure), AES-27 (scannable rows and results) and AES-28 (/congress ordering explanation behind a disclosure). *(Cross-reference, 2026-11-30: Phase 10 now runs before this phase and takes up the layout half of these items on `p10-design`, with this phase's content in flag-gated slots; see Phase 10. This phase re-checks them once its summaries, tracker and odds exist.)*
**Acceptance:** 100% of bills with a page have a reviewed summary or show "summary pending" (never an unreviewed one); build, links, e2e green; owner reads five summaries and says yes.
**Out of scope:** statements, accounts.
**Open questions:** Q-D (floor schedule source, verify before use).

### Phase 6 — Benefit of the doubt and office outreach
**Goal:** contradictions show their context; the site asks offices for comment and logs the answer.
**Mission tie:** context beats outrage; responsiveness becomes measurable.
**Tasks:**
1. Bill contents by section (text endpoint, verify) → bundle items with topics.
2. Compromise detector: contradiction + bundle item the member has an approved prior statement against → compromise record with both citations. Rendered as fact (§2 motive rule). Reviewed in the dashboard before publishing.
3. Outreach: template approved by the owner; sender `comment@civicledger.net` (needs Email Sending → Workers Paid, owed by a human); outreach table (member, subject, sent, replied, status); 14-day non-response job.
4. Member page: outreach entries in the timeline with dates and status; absences show the logged result.
5. Consistency goes live (contradictions net of compromises) and joins the overall grade at its full weight; Responsiveness goes live.
**Acceptance:** first 20 outreach emails sent and logged; at least one 14-day rollover recorded; grades recompute; build and e2e green.
**Out of scope:** accounts.
**Open questions:** none beyond the human-owed plan upgrade.

### Phase 7 — Accounts, topic subscriptions, email alerts
**Goal:** readers sign up, pick topics and bills, and get the §4.7 email.
**Mission tie:** nobody has to track the people they vote for by hand.
**Tasks:**
1. `worker/` with D1: users, email_verifications, preferences, subscriptions (bill / topic / member / state-request), deliveries, channels, profiles. Argon2id passwords, double opt-in, password reset, hard delete, Turnstile on writes.
2. Privacy page updated in the same commit the tables ship (description, not promise).
3. Alert job: reads the published events, matches subscriptions, renders the email (what happened · summary · steps visual · odds · who to call for the reader's state), sends via Cloudflare Email Sending, records deliveries, one-click unsubscribe.
4. "Request a state" subscription.
5. Caps: subscriptions per account, emails per user per day, global daily ceiling under the plan quota with an owner alert at 80%.
**Acceptance:** signup → verify → subscribe → receive one real alert, end to end; delete removes every row; e2e against `wrangler dev` green.
**Out of scope:** SMS and push; anti-echo tools.
**Open questions:** Q-E (alert email wording, owner approves the template).

### Phase 8 — Anti-echo-chamber tools
**Goal:** the four tools, in order: top-3 agree/disagree across the aisle → laddered quiz → challenge my stance → drift check-in.
**Mission tie:** pulls readers out of echo chambers with facts.
**Tasks:** one sub-phase per tool, each with its own acceptance; quiz question bank reviewed by the owner before use.
**Acceptance (per tool):** works for a signed-in reader; owner tries it and says yes.
**Out of scope:** fact-check.
**Open questions:** Q-F (quiz bank review).

### Phase 9 — Fact-check methodology
**Goal:** a written, published method for checking claims reported by the left and the right, reusing the statements pipeline and review dashboard.
**Mission tie:** no side is "right"; the method applies equally.
**Tasks:** proposal to the owner first; build only what he approves.
**Acceptance:** owner approves the method; first ten checks published.
**Out of scope:** everything else.
**Open questions:** Q-G (scope of the method).

### Phase 10 — Design pass (pulled forward 2026-11-30; runs beside Phase 3)
**Goal:** the site looks and reads like a well-made editorial or data-journalism site, on a phone first, and every page already has a place for what Phases 4–9 and 11 will add, so no page is rebuilt when their data lands.
**Mission tie:** simple and digestible, verdict first, built for a phone screen and a short attention span (MISSION §6).
**Authority:** the eleven owner rulings of 2026-11-30 (§2). This section applies them; a builder does not reopen them. Two inputs, neither ratified: `docs/design/2026-11-30-gpt-ui-review.md` (ChatGPT's review of the live site and its draft prompt) and `docs/design/2026-10-08-sol-aesthetics-audit.md` (AES-01 to AES-31).
**Prompts:** one per increment in `docs/design/p10/prompts/`. A session runs exactly one.

**Where it runs (ruling 1)**
- Branch `p10-design`, cut from origin/master `d1b6711be`, checked out in its own worktree, `../Civic-Ledger-p10` (a sibling of the main checkout). A Phase 10 session works only there. It never switches, edits, or commits in another worktree or on a Phase 3 branch.
- Phase 10 changes `site/`, `docs/design/p10/`, `STATUS.md`, `.github/workflows/ci.yml` (to add a check), and this file (to record an owner decision). It changes nothing under `data/`, `ingest/`, `curation/`, or `tests/`, and it does not change `docs/data-contract.md`.
- Rebase: after the open Phase 3 preview branches merge to master, `p10-design` rebases onto master and absorbs the conflicts. That is its own session, started on the owner's word; no increment session rebases or merges. As of 2026-11-30 two unmerged branches touch the same site files: `p3-aes-14-29-preview` (`ActionRow`, `ActivityItem`, `VoteRow`, `Layout`, the member page) and `site-public-repo-claims-preview` (`/corrections`, `/privacy`).
- Nothing from `p10-design` merges to master without the owner's yes.

**The flag (ruling 2)**
- One build-time switch: the environment variable `PUBLIC_FUTURE_SLOTS`. Set to `on`, the build includes the slots. Unset, or set to anything else, it does not. It is read in exactly one module, `site/src/lib/flags.ts`. It is never set in a workflow file, in `site/wrangler.jsonc`, or in a committed env file, so every deployed build is a flag-off build.
- Every slot for an unbuilt phase is wrapped by that module and tagged with the phase that owns it (`data-future-slot="<phase number>"`). The phase that ships the feature finds its slots by that tag and removes the guard in the same commit as the feature (rule 0).
- Flag off, the built site contains no slot markup, no gated page, no link to a gated page, and no label announcing a future feature (the public hero demo is an illustration of how the site works, not such a label: owner, 2026-12-01, row P10-Q1 in §2). `npm run test:flag-off` (new in increment (a), added to CI) proves it against the built output, and fails on a flag-on build.
- A flag-on build exists for screenshots and owner review only; it is never deployed. In it a slot shows real data where the data exists, and its no-data state otherwise. Filled states are shown on one flag-only preview page, with sample content plainly labeled as a sample and carrying no real member, bill, quote, vote, grade, or figure (the standard ruling 4 sets for the hero demo).
- Wording inside a slot is a placeholder until the owning phase ratifies it (rules 1 and 5). Phase 10 authors no cutoff, weight, grade label, or odds figure.

**Slots by phase** (layout position reserved, behind the flag, in the increment that owns the page; the component states that fill it are built in increment (f))

| Phase | Slot | Page | Position | Filled |
|---|---|---|---|---|
| 4 | Overall grade, large; the Consistency verdict line in the §2 factual-count form; the five-category report card with Consistency the most prominent (ruling 5); weight sliders with reset to defaults; each card opening to its math | Member page | (c) | (f) |
| 4 | Overall and per-category grades in rows and in compare | Directory, `/compare` | (c) | (f) |
| 4 | One section per category: formula and ratified bars | `/methods` | (e) | (f) |
| 4 | Rankings: overall and per-category, top and bottom performers, filterable (ruling 6) | New page | (a) nav item | (f) |
| 5 | Summary labeled "AI summary, reviewed", or "summary pending"; what else is bundled in; stage tracker; what is left; odds labeled an estimate (§2, §4.6) | Bill page | (d) | (f) |
| 5 | Summary on each row; upcoming items for "next week" (source is Q-D) | Homepage band, `/congress` | (b), (d) | (f) |
| 6 | The fixed context sentence under a vote against a stated priority (§2 motive rule, §4.5); outreach entries with date sent and status; the logged result on an absence | Member page, timeline | (c) | (f) |
| 7 | Account control in the header; sign-up, sign-in, reset, settings; follow a topic; follow a bill; **"Request a state" (§4.7), kept here as one more subscription** | Header, new pages, topic and bill pages | (a), (d) | (f) |
| 8 | "My Tools": entry points and result layouts for the four tools in the §2 order | New page | (a) nav item | (f) |
| 9 | A home for the fact-check method under Methodology (Phase 9 is proposal-first; only the place is reserved) | `/methods` | (e) | (f) |
| 11 | States nav item. `/ms` and `/states` keep their URLs; no file under `site/src/pages/ms/` is edited | Header | (a) | (f) |

The hero evidence demo (ruling 4) is the one exception to "filled in (f)": it is built whole in increment (b), because the hero cannot be approved without it. It depicts Consistency and the five-category card, which do not exist on the live site until Phases 4 and 6. **It is public, not gated** (owner, 2026-12-01, row P10-Q1 in §2): a generic labeled illustration under ruling 4, its label making plain that it shows how the site works and is not a real record (rule 0).

**Navigation (ruling 6)**
- Primary navigation: **Members** (`/federal`), **Congress** (`/congress`), **Rankings**, **Methodology** (`/methods`). The wordmark is the link home; the Home tab goes. Flag off, Rankings is not built and the nav shows three items.
- Compare is reached from the member directory and from member profiles. Its URL contract is unchanged: `/compare?m=<id>&m=<id>`, two to four members.
- Bill, roll-call, and topic pages belong to Congress; member and compare pages belong to Members.
- The header is designed once for the finished set (four primary items plus the Phase 7, 8 and 11 slots) so it does not change shape when they turn on.

**Visual direction (ruling 8)**
- Before any site code changes, increment (a) proposes two or three directions and stops for the owner's pick. Direction 1 is ChatGPT's recommendation: warm neutral canvas, deep ink text, a single accent, editorial/newsroom feel. The others draw on the owner's reference, opensecrets.org, and on the Sol audit.
- opensecrets.org is **aesthetics only**: look and feel (color, type, spacing, visual weight). Nothing is taken from its features, content, data, page structure, or subject focus. The builder lists the specific visual traits it would borrow.
- Each direction shows the same sample content at 390 and 1440 px, with its palette by job, its type choices and their licences, and its contrast figures. This file mandates no hex value, font family, or copy. The pick is recorded in §2 with its date before anything is built.
- Carried from the builder's 2026-10-07 research and AES-03 as input (a direction that departs from one says so in its proposal): each color has one job (interaction, grade, party, outcome), with passed, failed, and became law given distinct, labeled treatments; grade colors do not overlap party red and blue; no purple or indigo accent and no purple-to-blue gradient; not Inter as the only typeface; no gradient headlines, glowing blobs, everything in rounded cards with soft shadows, cards inside cards, three-column feature grids, emoji as icons, or generic dashboard look; strong typographic hierarchy; scroll-driven explanation for complex things. Study: Our World in Data, The Pudding, GovTrack.us.
- Fonts are self-hosted files under a licence that allows it; the site makes no third-party request.
- Corrected here because the code is the fact: since the owner's 2026-10-08 request the live theme is a neutral graphite dark ground with a near-white accent and self-hosted Inter at weights 400 and 500 (`site/src/styles/global.css`). The purple accent the earlier text of this phase described is already gone.

**Increments (ruling 10)**

| | Prompt | Pages | AES items re-checked | Review defects fixed | Screenshots |
|---|---|---|---|---|---|
| (a) | `01-shell.md` | Shell, nav, type scale, palette, component library, only as far as the homepage needs. Also: the flag, the two new checks, the screenshot tool. Starts with the visual-direction proposal and stops for the pick. | AES-01, 02, 03 (minus its lavender recommendation), 04, 05, 06, 07 | — | `docs/design/p10/01-shell/` |
| (b) | `02-homepage.md` | `/` | AES-08 (rejected; recorded, not built), AES-09 (builder proposes), AES-29 on the homepage rows | — | `docs/design/p10/02-homepage/` |
| (c) | `03-members.md` | `/federal`, `/m/<id>/<page>`, `/compare` | AES-10, 11, 12, 13, 14, 15, 16, 17, 30; AES-29 on the member timeline | D1, D2, D3, D6 | `docs/design/p10/03-members/` |
| (d) | `04-congress.md` | `/congress`, `/b/<bill>`, `/v/<roll>`, `/topics` and both topic page types | AES-18, 19, 20, 21, 22, 23, 26, 27, 28; AES-29 on `/congress` | D4, D5 | `docs/design/p10/04-congress/` |
| (e) | `05-reference-pages.md` | `/methods`, `/pairing`, `/corrections`, `/privacy`, 404 | AES-24, 25, 31 | — | `docs/design/p10/05-reference-pages/` |
| (f) | `06-rankings-and-slots.md` | Rankings; the component states for every slot above; the flag-only preview page | AES-01 to 07 on every gated surface; AES-14, 15, 30 in their filled states | — | `docs/design/p10/06-rankings-and-slots/` |

Every increment:
1. Starts only when `STATUS.md` records the owner's yes on the one before.
2. Is mobile-first (ruling 9): the phone layout is designed first and desktop is the wider version of it. Verified at 320, 390, 768, and 1440 px: no sideways scroll, nothing clipped, tap targets usable.
3. Changes presentation only (ruling 11). `npm run test:p10-contract` (new in increment (a)) compares the build with a baseline of routes, anchors, and feeds captured from the untouched `d1b6711be` build.
4. Renders ratified words from where they already live and does not retype or reword them: the §2 rows, `data/config/thresholds.yaml`, `data/grades/`, `site/src/lib/motions.ts`, the SD-37 repeat note, the Q-B empty state, the homepage headline and intro.
5. Treats new visible copy as a proposal: listed in the increment's README and approved by the owner from the screenshots (rule 1).
6. Ends with every check in ruling 11 green on a flag-off build; before and after screenshots of every changed page at 390 and 1440 px, with a README index, in its folder; the `STATUS.md` Current-phase line updated; and a commit `P10: (<letter>) <what>`. Then it stops. The owner approves from the screenshots.

**Defects from the 2026-11-30 review, folded in** (each reproduced on the live data before it is fixed)
- **D1 — full state name search returns nothing; the abbreviation works** (c). The directory's search text holds the member's name and the two-letter state only (`site/src/pages/federal/index.astro`). Searching a full state name ("Mississippi") must return that state's members, and the abbreviation must keep working.
- **D2 — adding a member to Compare clears the directory search** (c). Search text, filters, sort, and scroll position survive adding to and removing from Compare, and survive Back from a member page.
- **D3 — two 97% attendance rates show different letter grades with no visible cutoff** (c). Real case: `/compare?m=E000235&m=T000193` (97.01, grade B; 96.75, grade C; the ratified B bar is 97). Wherever a letter sits beside a rate, the reader can see why: the rate at a precision that separates it from the bar, and the bar itself, read from `data/grades/`, never typed in. No bar moves and no grade changes.
- **D4 — duplicate-looking timeline rows from two sources on a bill** (d). Real case: `/b/hconres93-119` (the Senate's row and the Library of Congress's row for the same step, worded differently). The ratified SD-37 rule folds only byte-identical rows, and its identity is shared with the feeds, so no rows are merged. **Owner, 2026-12-01 (row P10-Q5 in §2): keep both rows, grouped under one date and each labeled with its source.** No rule change.
- **D5 — the roll call leads with its roll number** (d; this is AES-21). The page leads with what the chamber decided and the tally; the roll number, session, and date become secondary.
- **D6 — the mobile table hides the grade** (c; this is AES-11). On a phone the grade is visible in every directory row without sideways scrolling; the desktop table stays.

The review's other observations fall under AES items already listed (search below the histogram is AES-10; the six ordering rules ahead of the first result is AES-28; the long list of names on a roll call is AES-23).

**AES items.** None is ratified by this amendment. Each increment reviews its items against the then-current site, builds its proposal, and the owner approves from the screenshots. AES-08 is rejected (ruling 3). AES-09 is open for the builder to propose (ruling 3). AES-03 is taken minus its lavender recommendation. AES-20, 22, and 25 were assigned to no phase before; they go to (d), (d), and (e). The items §5 assigns to Phases 3–5 stay theirs; Phase 10 now runs first, so it takes up their layout on existing data, and those phases re-check them on their own data. AES-14 and AES-29 also have an unmerged preview awaiting the owner on `p3-aes-14-29-preview`; Phase 10 reads it as input and builds its own version in the chosen direction, each README says where the two differ, and the owner decides from Phase 10's screenshots (owner, 2026-12-01, row P10-Q6 in §2).

**Where ChatGPT's draft conflicted with this file or the rulings, and what stands**
1. "Honesty" as the category name → **Consistency** (ruling 5; §2 "Grade categories").
2. Honesty defined as a statement conflicting with a vote "on the same measure" → Consistency keeps the §4.3 and Q-J definition: votes against stated priorities, net of compromises.
3. "Coming", "Insufficient evidence", and "Unavailable" states on exposed upcoming destinations → nothing unbuilt is exposed; slots sit behind the flag (ruling 2).
4. The evidence demo as its own homepage section → it sits in the hero, and the order is intro, lookup, In Congress, statistics (rulings 3 and 4).
5. Member search "by name or state" on the first screen → §2 keeps the finder as one state dropdown; the owner kept it (2026-12-01, row P10-Q7 in §2); increment (b) shows a name-search version in screenshots only, to accept or reject.
6. Homepage "stats and performers" with metric tiles and top and bottom lists → §2 keeps the 97% fact as the only homepage statistic; performers live on Rankings (ruling 6).
7. "This week, Next week, Passed, Died" as the structure of the band and of `/congress`, with the current order "as an option" → the §2 ranked order (revised 2026-10-07) stays the order; upcoming items wait on Q-D in a Phase 5 slot.
8. "Do not invent default weights or silently redistribute weight" → §2 already ratifies the default weights and the rescale-to-100 rule, and the page says so.
9. "Pass/fail cutoffs" → this file has fixed A–F bars per category (§2, `thresholds.yaml`); no pass/fail exists.
10. Its member page order, and "hover detail" on the categories → the §4.2 order stands; quick section links are a presentation proposal, and nothing is reachable by hover alone.
11. Phase 6 context labeled a "documented explanation" or "relevant context", and "No response as of [date]" → the fixed factual sentence of the §2 motive rule, and "No response" recorded after 14 days (§4.5).
12. A dot graph that distinguishes "observed alignment" from the Bipartisanship grade → the §2 party-majority rule, unchanged (ruling 7).
13. One recommended palette and type, with an optional dark evidence panel → one of two or three directions the owner picks from (ruling 8).
14. "Younger readers are a primary audience" → MISSION §2 names two audiences and picks neither over the other; no third is added.
15. A Phase 3 "evidence view" and a Stated priorities section → Phase 3 owns statement display, its wording, and its gates (owner rulings 2026-10-23); Phase 10 restyles only what Phase 3 has shipped.
16. "Reserve a separate States tab" and "build the shared state navigation and component structure" → the States tab stays hidden and `/ms` is untouched (ruling 6); Phase 11 is proposal-first. "Request a state" stays in the Phase 7 slot (§4.7).
17. "Sign in" and "My Tools" reserved in the visible navigation → reserved behind the flag only.
18. A fact-check method home with a "Coming" state → a gated place under Methodology; Phase 9 is proposal-first.
19. A likelihood-of-passage "forecast" → §2: the historical rate by stage, labeled an estimate, in a Phase 5 slot.
20. "Target WCAG 2.2 AA" as a requirement → a design aim; the gates are the existing axe run and Lighthouse at 0.90 (ruling 11).
21. Hand-off screenshots of five pages → every changed page, every increment, at 390 and 1440 px, verified at four widths (rulings 9 and 10).
22. One prompt for the whole pass → six increments, each approved before the next (ruling 10).

**Acceptance:** all six increments approved by the owner from their screenshots; every §6 check green on a flag-off build of `p10-design` after its rebase onto master, including e2e with axe and Lighthouse ≥ 0.90; `test:flag-off` and `test:p10-contract` green; the owner's yes to merge.
**Out of scope:** any feature of Phases 4–9 or 11 (no grade is computed, no AI text is written, no account, schedule source, or outreach is built); anything under `data/`, `ingest/`, or `curation/`; the alert email template (Q-E; it is not a site page); the PAC timeline and the bill diff viewer (§2 keeps them but §5 gives them no phase, so no slot is built); `/threat-model`, `/states`, and the `/ms` pages beyond inheriting the shared shell; Phase 3's statement wording, review gates, and `test:priorities` rules.
**Open questions:** Q-H (answered in part: opensecrets.org, aesthetics only; the rest is the direction pick in increment (a)). P10-Q1 to P10-Q7 answered 2026-12-01 (§2); the prompts follow those rulings.

### Phase 11 — States
**Goal:** a plan for adding states, starting from the Mississippi data already in the repo.
**Mission tie:** federal first, states over time.
**Tasks:** proposal to the owner; nothing built before he approves it.
**Open questions:** Q-I (which states first; "request a state" data informs this).

---

## §6 Engineering constants (carried, unchanged)

- Pipeline order `ingest → classify → checks → export`; nightly cron; auto-deploy on push.
- `data/` is the published record: deterministic JSON, sorted keys, `source_url` on every record, corrections are new commits (see `docs/correction-process.md`).
- Checks that can fail the build: banned words, symmetry, classification, integrity, grade-label guard, source-link trace, file-count, feed ids, action rows, e2e (axe + 380px), Lighthouse.
- Hosting: Cloudflare Workers static assets, 20,000-file limit on the free plan (17,005 used). Email sending needs the paid plan.
- `data/config/thresholds.yaml` is the only place an evaluative constant lives.

---

## §7 Open questions for the owner

| Id | Question | Blocks |
|---|---|---|
| Q-A | Homepage intro wording | **Answered 2026-10-07** (below) |
| Q-B | Minimum approved statements before a member's priorities list shows | **Answered 2026-10-07** (§2) |
| Q-C | Fixed bars for each of the four new categories | Phase 4 task 1 |
| Q-D | Which floor-schedule source to trust for "upcoming" | Phase 5 task 5 |
| Q-E | Alert email template wording | Phase 7 task 3 |
| Q-F | Quiz question bank review | Phase 8 |
| Q-G | Fact-check method scope | Phase 9 |
| Q-H | Owner's reference sites for design | **Answered in part 2026-10-07 / 2026-11-30:** opensecrets.org, aesthetics only; the rest is the direction pick in Phase 10 increment (a) |
| Q-I | Which states first | Phase 11 |
| Q-J | What counts as a "stated priority" | **Answered 2026-10-09** (§2) |
| Q-K | The precision launch bar — minimum measured categorizer precision before a categorized statement may publish | **Answered 2026-10-23** (§2) — ratified as proposed 2026-10-22, `thresholds.yaml` `categorizer_precision`. Publishing still needs the labeled 60 to clear it and archive.org keys. |
| P10-Q1 | Is the hero evidence demo public now, as a labeled illustration, or held behind the flag until the features it depicts are live? | **Answered 2026-12-01** (§2, row "P10-Q1 answered") |
| P10-Q2 | Does "no Coming labels" remove today's four "Not yet graded" cards and the "four more categories are planned" sentences from the public member page, and the homepage link note "what is not graded yet"? | **Answered 2026-12-01** (§2, row "P10-Q2 answered") |
| P10-Q3 | One switch for every future slot, or one switch per phase? | **Answered 2026-12-01** (§2, row "P10-Q3 answered") |
| P10-Q4 | Do the `/ms` pages take the new shell and palette, or keep today's look? | **Answered 2026-12-01** (§2, row "P10-Q4 answered") |
| P10-Q5 | A bill step recorded by two official sources in different words: keep both rows, grouped and labeled by source, or fold them into one? | **Answered 2026-12-01** (§2, row "P10-Q5 answered") |
| P10-Q6 | AES-14 and AES-29 have an unmerged preview on `p3-aes-14-29-preview`. Decide it first, or decide from Phase 10's screenshots? | **Answered 2026-12-01** (§2, row "P10-Q6 answered") |
| P10-Q7 | Does the homepage hero get a name search beside the state dropdown? | **Answered 2026-12-01** (§2, row "P10-Q7 answered") |

A phase may say "blocked on Q-N" in `STATUS.md` if the owner wants to answer later.

### Q-A answered - homepage intro (owner, 2026-10-07)

Phase 2 task 1 ships this text verbatim as the homepage intro:

> Nobody should have to become an expert, or spend their life tracking
> politicians, to know what the people they vote for actually do.
>
> So this site does the tracking. It is built from the official record - the
> votes, the bills, the attendance - and it is the same record for every member
> of every party.
>
> Find your representatives below.

**Amended 2026-10-07 (owner, at P2 review):** the third line, "Find your
representatives below.", is NOT shipped. The homepage order he set is intro -> In
Congress -> the representative finder -> statistics, so that sentence would point
past the Congress band rather than at the finder. The first two paragraphs ship
verbatim as above.

It deliberately claims neither say-vs-do nor an overall grade: statements land
in Phase 3 and the other four category grades in Phase 4, and rule 0 flips copy
in the same commit as the feature that makes it true. Revisit this wording at
each of those phases.
