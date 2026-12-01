# P10 increment (c): member directory, member page, compare

You are the builder for Civic Ledger Phase 10 (design pass), increment (c). You start cold. One session, one increment.

**Start only if** the Phase 10 sentence on the Current-phase line of `STATUS.md` records the owner's yes on increment (b). If it does not, stop and say so.

## Standing rules (the same in all six prompts)

1. **Read first, in order:** `CLAUDE.md`, `MISSION.md`, `IMPLEMENTATIONv3.md` (§1; §2 including the rows dated 2026-11-30 and the row recording the picked direction; §4.2 and §4.3; §5 Phase 10; the §2 rows dated 2026-12-01, which answer §7 P10-Q1 to P10-Q7), `STATUS.md`. Then this file. Then `docs/design/2026-11-30-gpt-ui-review.md`, `docs/design/2026-10-08-sol-aesthetics-audit.md` (both input, neither ratified), and the READMEs in `docs/design/p10/01-shell/` and `docs/design/p10/02-homepage/`.
2. **Branch `p10-design`, in the worktree `../Civic-Ledger-p10`** (a sibling folder of the main checkout). Work only there. Never switch, edit, or commit in another worktree. Do not rebase or merge. Do not push unless the owner or the copilot asks; if asked, run rule 9's full gate first (`STATUS.md`, "Before any data commit or push").
3. **Flag: `PUBLIC_FUTURE_SLOTS`**, read only through `site/src/lib/flags.ts`. Unset means off, and off is what the public gets. Anything for an unbuilt phase (4–9, 11) sits behind it, tagged `data-future-slot="<phase>"`. Never set it in a workflow, `site/wrangler.jsonc`, or a committed env file. A flag-on build goes to `site/dist-flag-on/`, never to `site/dist/`, and is for screenshots only.
4. **Presentation only.** No existing route, anchor (`id`), query parameter, feed, or data contract changes. Never touch: `data/`, `ingest/`, `curation/`, `tests/`, `docs/data-contract.md`, `site/src/pages/ms/**`, `site/src/components/MsVoteRow.astro`, any `feed.xml.ts`, `site/src/pages/events/**`, `site/src/lib/atom.ts`, `site/src/lib/actions.ts`, `site/src/lib/motions.ts`, `site/src/lib/topicFeed.ts`, or the thresholds in `site/lighthouserc.cjs`. If `git status` shows anything under `data/`, do not commit it and do not clean it.
5. **Ratified words are rendered, never retyped or reworded:** grade labels and bars (`data/grades/`, `data/config/thresholds.yaml`), the motion table, the SD-37 repeat note, the Q-B empty state, the homepage headline and intro, every §2 wording. The banned-words check scans `site/src` and `site/dist`; read the list in `ingest/checks/banned_words.py` before writing any copy.
6. **Nothing evaluative is yours to decide** (rule 1): what counts as good or poor, a cutoff, a weight, a grade word, a ranking label. Propose it in plain language with each option's consequence in one line, and wait.
7. **New visible copy is a proposal.** List every new or changed string in the increment README for the owner.
8. **Tests.** Keep the hooks the tests use (`#state-pick`, `[data-reps-panels]`, `#member-list`, `#mb-compare`, `button[data-act]`, `[data-activity-list]`, `[data-clamp]`, `[data-grade-label]`, `[data-chip]`, and the visible strings the specs match). Never delete or weaken an assertion. If a layout change makes a selector obsolete, you may change the selector, not what is asserted, and you list each such edit in the README. Add tests for new behavior.
9. **No new npm or Python dependency.** Playwright is already installed for screenshots (`site/scripts/p10-shoot.mjs`). Fonts are files: self-hosted, licence file committed beside them.
10. **Mobile-first.** Design the phone layout first; desktop is the wider version. Verify at 320, 390, 768, and 1440 px.
11. **Long jobs** (the checks take many minutes): stop a process only by a PID you started, never by name.
12. **When unsure, stop and ask the owner** in plain, non-technical language. Do not guess and do not speculate.

## What this increment builds

**May touch:** `site/src/pages/federal/index.astro`, `site/src/components/MemberBrowser.tsx`, `site/src/pages/m/[member]/[page].astro`, `site/src/pages/compare.astro`, `site/src/components/Compare.tsx`, `site/src/components/MemberStats.astro`, `site/src/components/VoteRow.astro`, `site/src/components/ActionRow.astro`, `site/src/components/StatementCard.astro` (styling only, no wording), `site/src/components/Badge.astro`, `site/src/components/charts/**`, `site/src/lib/columns.ts` and `site/src/lib/display.ts` (how a value is displayed, never what it is), `site/src/lib/data.ts` (additive read helpers only), `site/src/components/ui/**`, `site/src/styles/global.css` (additions), `site/e2e/**` (additions), `docs/design/p10/03-members/**`, `STATUS.md`.
**May not touch:** the member feed, the `/ms` pages, any other page.

Reproduce each defect on the current build before fixing it, and write the steps in the README. If one does not reproduce, say so with the steps you tried, and add its regression test anyway.

### Member directory (`/federal`)

1. **Order (AES-10):** title, then search and the essential filters, then results, then the distribution chart with its explanation behind a disclosure. The chart stays on this page (ratified); only its position moves. The grade-band deep links (`/federal?grade=A&sort=grade`) keep working.
2. **D6 / AES-11: the grade shows on a phone.** At 320 and 390 px every row shows the name and seat on the left and the grade and attendance on the right, with no sideways scroll; secondary measures open on demand. The desktop table stays. This is the heaviest page on the site: re-lay the same rows with CSS, do not render a second copy of 637 rows, and keep the per-row controls injected on hydration as they are.
3. **AES-12:** a quieter desktop table. The strongest weight goes to name, grade, and attendance; the compare and set-aside controls sit in their own cells.
4. **AES-13:** the histogram on a phone: fewer permanent labels and a compact legend. Same bins, same scale.
5. **D1: full state names search.** Today a row's search text is the member's name plus the two-letter state, so "Mississippi" finds nothing. Add the state's full name from `site/src/lib/states.ts`. Test: a full state name returns that state's members, and the abbreviation still works.
6. **D2: adding to Compare keeps the search.** Search text, filters, sort, and scroll position survive adding a member to Compare, removing one, and coming Back from a member page. Test each.
7. **Contract:** the query parameters `chamber`, `party`, `grade`, `q`, and `sort` keep their names, values, and behavior. Compare is reached from here ("Compare selected") and from a profile, not from the nav.
8. Reserve, behind the flag, the Phase 4 position for overall and per-category grades in a row. Empty outline only.

### Member page (`/m/<id>/<page>`)

The order is §4.2 and does not change: above the fold, then Grades, then Priorities and work, then the Activity timeline.

1. **Header (AES-15):** photo, name, party, state and district, years in office, and the Attendance grade as one balanced header: the letter, the rate, the eligible-vote count, and the rank together. The grade is named for what it measures, as now. The label comes from `[data-grade-label]`.
2. **D3: show why a grade is the grade.** Real case: Ezell at 97.01 is a B and Thompson at 96.75 is a C, and both read "97%". Wherever a letter sits beside a rate (this header, the directory, compare), show the rate at a precision that separates it from the bar, and the bar itself, read from `data/grades/`, never typed in, with the link to `/methods#grade-attendance`. No bar moves and no grade changes. Put the display rule in one place.
3. **Reserved Phase 4 positions, behind the flag, outlines only:** the overall grade, large, above the fold; the Consistency verdict line; the five-category report card with **Consistency the most prominent category** (ruling 5); the weight sliders. Increment (f) fills them.
4. **P10-Q2 (owner, 2026-12-01):** the four "Not yet graded" cards, and the two sentences that say five categories are planned and four more are listed below, move behind the flag as part of that Phase 4 slot. Flag off, the Grades section shows what is graded today. Do not delete their wording from the source; guard it.
5. **Stated priorities panel:** Phase 3 owns it. Keep every sentence and every `data-priorities-*` hook exactly; `npm run test:priorities` stays green. Restyle only. An unmerged preview of AES-14 is on `p3-aes-14-29-preview`; read `git show p3-aes-14-29-preview:docs/design/2026-11-26-aes-14-29-preview.md` as input, do not copy its code, and say in the README where your layout differs. The owner decides AES-14 from your screenshots (2026-12-01, P10-Q6).
6. **Dot graph (ruling 7):** it uses the party-majority rule already in §2. No new definition, and the link to `/methods#party-majority` stays. AES-16 proposes fixed-width bars in place of wrapping dots: show the current form and the proposed form side by side, same counts and percentages, and let the owner choose.
7. **AES-17:** the member's marker in the attendance scatter: responsive ticks, a stronger marker, a label that does not sit on the dense region.
8. **Section links** near the top to Grades, Priorities and work, and Activity, using the ids that exist.
9. **Timeline (AES-29):** one row pattern for vote rows, bill-action rows, and statement rows: status and date, then the title, then the official text, then the record links. Keep, exactly: the per-position short line and the motion's meaning line (both ratified, from `motions.ts`), the amendment author line, the string "No explanation on record.", the topic and type filters, the 50-row chunks inside 300-row URLs, the page numbers, and the title clamp.
10. **Reserved Phase 6 positions, behind the flag, outlines only:** the context sentence under a vote; an outreach entry in the timeline; the logged result on an absence.
11. Keep "Compare with someone" (`/compare?m=<id>`), the official-record link, and the "No longer serving." note.

### Compare (`/compare`)

1. **Contract:** `/compare?m=<id>&m=<id>`, two to four members, the URL updating as members are added and removed, the JavaScript-off pointer to `/federal`. Unchanged.
2. **AES-30:** on a phone, compact identity and grade summaries, with the member's name repeated beside each value. No side-by-side narrow columns.
3. **D3** applies here first: `/compare?m=E000235&m=T000193` must make the B and the C explicable on sight. The island prints only strings from the data blob; pass the bars in the blob.
4. The site does not rank attendance across chambers, and a delegate's vote measures are suppressed, not blank-graded. Both stay, with their wording.
5. Reserve, behind the flag, the Phase 4 rows for the overall grade and the five categories. Outlines only.

### Acceptance (flag-off build, from the worktree root)

1. `uv run ruff check .`
2. `cd site && npm run build`
3. From the root: `uv run checks` (banned words, symmetry, classification, integrity; it scans the fresh `site/dist` and takes many minutes)
4. In `site/`: `npm run test:links`, `test:file-count`, `test:metrics-sections`, `test:grade-labels`, `test:feed-ids`, `test:action-rows`, `test:motions`, `test:priorities`, `test:senate-notice`, `test:ms-date`, `test:flag-off`, `test:p10-contract`
5. `npx playwright test`: every existing spec (drilldown, compare, the member timeline with JavaScript on and off, serving note, axe, 380 px), your new tests for D1, D2, D3, and D6, and the widths spec with `/federal`, a House, a Senate, and a delegate member page, and `/compare` with two members added.
6. `npm run test:lighthouse`: performance and accessibility at or above 0.90. Never lower the bar. `/federal` is the heaviest page and one member page has had almost no margin; measure both. If Lighthouse cannot run on this machine, write "Lighthouse not verified locally" in the README and in `STATUS.md`; it then gates in CI.
7. `uv run pytest -q tests/test_privacy_accuracy.py tests/test_bootstrap.py tests/test_bill_actions_model_v2_11.py tests/test_events_v2_11.py tests/test_press_render.py`
8. A flag-on build (`PUBLIC_FUTURE_SLOTS=on npx astro build --outDir dist-flag-on`) succeeds, shows the reserved outlines, and is axe-clean on the three page types.

### Screenshots: `docs/design/p10/03-members/`

- Flag off, 390 and 1440 px, `after-` prefix: `/federal` (default, and filtered by a full state name); a House, a Senate, and a delegate member page; a second timeline page; `/compare` with the Ezell and Thompson pair. "Before" is `docs/design/p10/00-before/`.
- Flag on, 390 and 1440 px: a member page, `/federal`, and `/compare` with the reserved outlines.
- The dot graph in both forms, for the owner's choice.
- `README.md`: a plain-language summary for the owner first; then what changed per page; the reproduction and fix for D1, D2, D3, D6; the four-width result; every new or changed string; every test edit; AES-10 to AES-17, AES-29, AES-30, item by item; how your priorities panel and rows differ from the preview; anything you stopped on.
- Keep each PNG small. The repository is public and keeps these forever.

### Commit and status

- Commit: `P10: (c) member directory, member page, compare`.
- `STATUS.md`: replace only the Phase 10 sentence at the start of the Current-phase line (everything before `**Phase 3`) with:
  `**Phase 10 — Design pass (branch `p10-design`, worktree `../Civic-Ledger-p10`).** Direction: <name>. (a), (b) approved. Increment (c) members built <date>, gates <green / what is not>, screenshots in `docs/design/p10/03-members/`, WAITING for the owner's yes. Next after his yes: `docs/design/p10/prompts/04-congress.md`. Nothing merges to master without the owner's yes.`
- **Stop.** End your reply with: what the owner should open, the yes/no you need, and the open questions (AES-14 against the preview, the dot-graph form, any new wording), each option's consequence in one line.
