# P10 increment (d): Congress, bills, roll calls, topics

You are the builder for Civic Ledger Phase 10 (design pass), increment (d). You start cold. One session, one increment.

**Start only if** the Phase 10 sentence on the Current-phase line of `STATUS.md` records the owner's yes on increment (c). If it does not, stop and say so.

## Standing rules (the same in all six prompts)

1. **Read first, in order:** `CLAUDE.md`, `MISSION.md`, `IMPLEMENTATIONv3.md` (§1; §2 including the rows dated 2026-11-30, the row recording the picked direction, and the 2026-10-07 rows on the "In Congress" order, tallies, and the motion table; §4.6; §5 Phase 10; §7 P10-Q1 to P10-Q7), `STATUS.md`. Then this file. Then `docs/design/2026-11-30-gpt-ui-review.md`, `docs/design/2026-10-08-sol-aesthetics-audit.md` (both input, neither ratified), and the READMEs of the earlier increments under `docs/design/p10/`.
2. **Branch `p10-design`, in the worktree `../Civic-Ledger-p10`** (a sibling folder of the main checkout). Work only there. Never switch, edit, or commit in another worktree. Do not rebase or merge. Do not push unless the owner or the copilot asks; if asked, run rule 9's full gate first (`STATUS.md`, "Before any data commit or push").
3. **Flag: `PUBLIC_FUTURE_SLOTS`**, read only through `site/src/lib/flags.ts`. Unset means off, and off is what the public gets. Anything for an unbuilt phase (4–9, 11) sits behind it, tagged `data-future-slot="<phase>"`. Never set it in a workflow, `site/wrangler.jsonc`, or a committed env file. A flag-on build goes to `site/dist-flag-on/`, never to `site/dist/`, and is for screenshots only.
4. **Presentation only.** No existing route, anchor (`id`), query parameter, feed, or data contract changes. Never touch: `data/`, `ingest/`, `curation/`, `tests/`, `docs/data-contract.md`, `site/src/pages/ms/**`, `site/src/components/MsVoteRow.astro`, any `feed.xml.ts`, `site/src/pages/events/**`, `site/src/lib/atom.ts`, `site/src/lib/actions.ts`, `site/src/lib/motions.ts`, `site/src/lib/topicFeed.ts`, or the thresholds in `site/lighthouserc.cjs`. If `git status` shows anything under `data/`, do not commit it and do not clean it.
5. **Ratified words are rendered, never retyped or reworded:** grade labels and bars (`data/grades/`, `data/config/thresholds.yaml`), the motion table, the SD-37 repeat note, the Q-B empty state, the homepage headline and intro, every §2 wording. The banned-words check scans `site/src` and `site/dist`; read the list in `ingest/checks/banned_words.py` before writing any copy.
6. **Nothing evaluative is yours to decide** (rule 1): what counts as good or poor, a cutoff, a weight, a grade word, a ranking label. Propose it in plain language with each option's consequence in one line, and wait.
7. **New visible copy is a proposal.** List every new or changed string in the increment README for the owner.
8. **Tests.** Keep the hooks the tests use (`#state-pick`, `[data-reps-panels]`, `#member-list`, `#mb-compare`, `button[data-act]`, `[data-activity-list]`, `[data-clamp]`, `[data-grade-label]`, `[data-chip]`, `[data-feed-url]`, `[data-copy-feed]`, `li[data-bill-id]`, and the visible strings the specs match, such as "Action timeline", "Track this bill", "Policy areas", and "Legislative subject terms"). Never delete or weaken an assertion. If a layout change makes a selector obsolete, you may change the selector, not what is asserted, and you list each such edit in the README. Add tests for new behavior.
9. **No new npm or Python dependency.** Playwright is already installed for screenshots (`site/scripts/p10-shoot.mjs`). Fonts are files: self-hosted, licence file committed beside them.
10. **Mobile-first.** Design the phone layout first; desktop is the wider version. Verify at 320, 390, 768, and 1440 px.
11. **Long jobs** (the checks take many minutes): stop a process only by a PID you started, never by name.
12. **When unsure, stop and ask the owner** in plain, non-technical language. Do not guess and do not speculate.

## What this increment builds

**May touch:** `site/src/pages/congress/index.astro`, `site/src/pages/b/[bill].astro`, `site/src/pages/v/[roll].astro`, `site/src/pages/topics/index.astro`, `site/src/pages/topics/policy-area/[slug].astro`, `site/src/pages/topics/subject/[slug].astro`, `site/src/components/TopicPage.astro`, `site/src/components/ActivityItem.astro`, `site/src/components/ActionRow.astro`, `site/src/components/Badge.astro`, `site/src/components/charts/**`, `site/src/lib/display.ts` (how a value is displayed, never what it is), `site/src/lib/data.ts` (additive read helpers only), `site/src/components/ui/**`, `site/src/styles/global.css` (additions), `site/e2e/**` (additions), `docs/design/p10/04-congress/**`, `STATUS.md`.
**May not touch:** any feed endpoint, `actions.ts`, `atom.ts`, `motions.ts`, `topicFeed.ts`, the `/ms` pages, any other page.

Reproduce each defect on the current build before fixing it, and write the steps in the README.

### In Congress (`/congress`)

1. **The order is ratified and does not change** (§2, revised 2026-10-07): one ranked list, recorded roll calls first. Do not regroup it into this week / next week / passed / died.
2. **AES-28:** the date window and the count stay visible; the explanation of the order moves into a closed disclosure, its text unchanged.
3. **AES-29:** the same action row the homepage uses.
4. Reserve, behind the flag, the Phase 5 positions: a summary line on each row, and upcoming items. Outlines only.

### Bill page (`/b/<bill>`)

1. **AES-18:** the title has full heading prominence; the latest action is its own row; metadata is quieter; on a phone, labels sit above values.
2. **AES-19:** the action timeline is grouped by date: a date gutter and rule on desktop, the date above the action on a phone. The action text is primary and verbatim; codes and sources are secondary. **Keep the record's order.** Group only neighbouring rows that share a date; never re-sort.
3. **D4: rows that look like duplicates.** Real case: `/b/hconres93-119`. The Senate and the Library of Congress each record the same step in different words. That is two rows in the official record.
   - **Default (P10-Q5): keep both rows.** Present them so they read as two official records of one step: under one date, each labeled with its source.
   - **Do not merge them.** The ratified rule (SD-37, `site/src/lib/actions.ts`) folds only byte-identical rows, and its identity is shared with the feeds and `data/events`. `timelineRows()` and `repeatNote()` stay as they are; the header keeps the record's own count; `npm run test:action-rows` stays green.
   - If the owner later wants them folded, that is a rule change and a separate task.
4. **AES-20:** the feed controls on a phone: the feed URL at full width, the buttons below it. "Track this bill" keeps working with JavaScript off, and the feed URL does not change.
5. The link to the official record and the roll-call links stay (`npm run test:links`).
6. Reserve, behind the flag, outlines only: the Phase 5 positions (summary, what else is bundled in, the stage tracker, what is left, the odds) and the Phase 7 position (follow this bill). The bill page leads with them when they exist, so place them above the timeline.

### Roll call (`/v/<roll>`)

1. **D5 / AES-21: lead with the result.** What the chamber decided and the tally come first, above the chart. The bill is tied to the question. The roll number, session, and date become secondary; they stay on the page.
2. The motion's meaning line is rendered from `motions.ts`, verbatim, where the table covers the question, and not at all where it does not. A tally is shown as a measure's margin only under the existing `resolvesMeasure()` rule.
3. **AES-22:** exact counts beside every party row; the within-party scale is labeled.
4. **AES-23:** individual positions as a list with full names, a search field, and a position filter, so a reader finds their member. Present and Not voting stay distinct from Nay, with the position names the page uses today. Hundreds of names: keep the page fast, and keep every name in the page with JavaScript off.

### Topics (`/topics`, policy-area pages, subject pages)

1. **AES-26:** a search over topics; an alphabet jump for the subject terms; a clear split between the 33 policy areas and the subject terms. The government's labels are shown exactly. No new page is created per search or filter (the file-count limit).
2. **AES-27:** scannable rows. On results, the title is primary and the bill number and date secondary; action text at a readable width.
3. The link rule stays: a bill is linked only when it has a page here, as `TopicPage.astro` does now. The topic feeds do not change.
4. Reserve, behind the flag, the Phase 7 position: follow this topic. Outline only.

### Acceptance (flag-off build, from the worktree root)

1. `uv run ruff check .`
2. `cd site && npm run build`
3. From the root: `uv run checks` (banned words, symmetry, classification, integrity; it scans the fresh `site/dist` and takes many minutes)
4. In `site/`: `npm run test:links`, `test:file-count`, `test:metrics-sections`, `test:grade-labels`, `test:feed-ids`, `test:action-rows`, `test:motions`, `test:priorities`, `test:senate-notice`, `test:ms-date`, `test:flag-off`, `test:p10-contract`
5. `npx playwright test`: every existing spec (the bill action timeline, the feeds, topic pages, axe, 380 px), your new tests (the roll call leads with the result; a member can be found by name on a roll call; `/b/hconres93-119` shows each source's row once, labeled; topic search), and the widths spec with `/congress`, a bill, a roll call, `/topics`, one policy-area page, and one subject page.
6. `npm run test:lighthouse`: performance and accessibility at or above 0.90 on the bill and roll-call pages it lists. Never lower the bar. If Lighthouse cannot run on this machine, write "Lighthouse not verified locally" in the README and in `STATUS.md`; it then gates in CI.
7. `uv run pytest -q tests/test_privacy_accuracy.py tests/test_bootstrap.py tests/test_bill_actions_model_v2_11.py tests/test_events_v2_11.py tests/test_press_render.py`
8. A flag-on build (`PUBLIC_FUTURE_SLOTS=on npx astro build --outDir dist-flag-on`) succeeds, shows the reserved outlines, and is axe-clean on the four page types.

### Screenshots: `docs/design/p10/04-congress/`

- Flag off, 390 and 1440 px, `after-` prefix: `/congress`; the bill `hconres93-119` and the bill the fixtures derive; the roll call the fixtures derive and one Senate roll call; `/topics`; one policy-area page; one subject page. "Before" is `docs/design/p10/00-before/`.
- Flag on, 390 and 1440 px: `/congress`, a bill, and a topic page with the reserved outlines.
- `README.md`: a plain-language summary for the owner first; then what changed per page; the reproduction and fix for D4 and D5; the four-width result; every new or changed string; every test edit; AES-18 to AES-23 and AES-26 to AES-29, item by item; anything you stopped on.
- Keep each PNG small. The repository is public and keeps these forever.

### Commit and status

- Commit: `P10: (d) Congress, bills, roll calls, topics`.
- `STATUS.md`: replace only the Phase 10 sentence at the start of the Current-phase line (everything before `**Phase 3`) with:
  `**Phase 10 — Design pass (branch `p10-design`, worktree `../Civic-Ledger-p10`).** Direction: <name>. (a)–(c) approved. Increment (d) Congress built <date>, gates <green / what is not>, screenshots in `docs/design/p10/04-congress/`, WAITING for the owner's yes. Next after his yes: `docs/design/p10/prompts/05-reference-pages.md`. Nothing merges to master without the owner's yes.`
- **Stop.** End your reply with: what the owner should open, the yes/no you need, and the open questions (P10-Q5, any new wording), each option's consequence in one line.
