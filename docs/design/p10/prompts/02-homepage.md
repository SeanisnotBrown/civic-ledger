# P10 increment (b): homepage

You are the builder for Civic Ledger Phase 10 (design pass), increment (b). You start cold. One session, one increment.

**Start only if** the Phase 10 sentence on the Current-phase line of `STATUS.md` records the owner's yes on increment (a). If it does not, stop and say so.

## Standing rules (the same in all six prompts)

1. **Read first, in order:** `CLAUDE.md`, `MISSION.md`, `IMPLEMENTATIONv3.md` (§1; §2 including the rows dated 2026-11-30 and the row recording the picked direction; §4.1; §5 Phase 10; the §2 rows dated 2026-12-01, which answer §7 P10-Q1 to P10-Q7), `STATUS.md`. Then this file. Then `docs/design/2026-11-30-gpt-ui-review.md`, `docs/design/2026-10-08-sol-aesthetics-audit.md` (both input, neither ratified), and `docs/design/p10/01-shell/README.md`.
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

**May touch:** `site/src/pages/index.astro`; `site/src/components/ActivityItem.astro` and `site/src/components/ActionRow.astro` (the row pattern; `/congress` uses the same row, so it is a changed page here); new files under `site/src/components/home/`; `site/src/components/ui/**` and `site/src/styles/global.css` (additions the homepage needs); `site/e2e/**` (additions, and the widths list); `docs/design/p10/02-homepage/**`; `STATUS.md`.
**May not touch:** any other page. `/congress` itself is increment (d).

The order is the owner's (ruling 3; §4.1): **welcoming intro, then member lookup, then In Congress this week and next, then statistics.**

1. **Intro.** The headline is the `HEADLINE` constant, unchanged. The two intro paragraphs ship verbatim. No statistics and no jargon above the lookup. AES-08 is rejected: do not re-compose the hero around the state picker, and do not move the picker above the intro text.
2. **Member lookup, second.** The finder stays one dropdown of states, alphabetical by name (§2). With JavaScript off, every delegation still shows. Keep `#state-pick`, `[data-reps]`, `[data-reps-select]`, and `[data-reps-panels]`.
   - **P10-Q7 (owner, 2026-12-01):** the dropdown stays the one finder. Build that. Also show one alternative with a name search beside the dropdown, as screenshots from a flag-on build only, for the owner to accept or reject.
3. **Hero evidence demo** (ruling 4). A one-time animation: a public statement connects to the named measure, to the recorded vote, to the Consistency category on the five-category report card. Consistency is the category's name; do not rename it.
   - **Generic labeled illustration only.** No real name, quote, vote, or score, and nothing that reads as one. Its label makes plain that it is an illustration of how the site works, not a real record (rule 0); the label's wording is your proposal for the owner's approval. It never uses the `[data-grade-label]` hook. Whether the illustrated card shows any generic letter or number is also your proposal: show it with and without, and let the owner choose.
   - It plays once and never loops. With reduced motion requested, it shows the finished state with no movement. Every word and link in it is in the page and readable before any animation runs, and with JavaScript off. No layout shift. CSS and plain script only.
   - **Public, not behind the flag** (owner, 2026-12-01, P10-Q1): it ships in the flag-off build, carries no `data-future-slot`, and is designed into the hero as the public sees it. With reduced motion and with JavaScript off it shows its finished frame, label included.
4. **Entry links** (AES-09, open for you to propose). Today three equal cards follow the hero. Propose their treatment; the audit suggests one prominent lookup link and two quiet text links. Show the current treatment and your proposal side by side in the README. The link targets (`/federal`, `/methods#grades`, `/methods#sources`) do not change.
   - The middle card's note ends "and what is not graded yet". The owner ruled (2026-12-01, P10-Q2) that this note moves behind the flag; propose the public note that replaces it.
5. **In Congress.** The top five rows, compact, in the ratified order from `recentChamberActivity` (do not reorder, regroup, or re-bucket), with "See everything" to `/congress`. Apply one action-row pattern (AES-29): status and date, then the title, then the official action text verbatim, then the record links. Keep `[data-clamp]` and the expand control's behavior and wording.
   - An unmerged preview of AES-29 is on `p3-aes-14-29-preview`. Read `git show p3-aes-14-29-preview:docs/design/2026-11-26-aes-14-29-preview.md` as input. Do not copy its code. Say in the README where your row differs from it. The owner decides AES-29 from your screenshots (2026-12-01, P10-Q6).
   - Reserve, behind the flag, the Phase 5 positions: a summary line on each row, and the upcoming ("next week") items. Empty outlines only; increment (f) fills them.
6. **Statistics, last.** The 97% fact stays the only statistic on the page, with its figures read from the manifest as now. No top or bottom performers and no count tiles here; performers live on Rankings.
7. Move the page's inline color values (the party colors, the border values) onto the tokens from increment (a).
8. Tests to add: the page order (intro, lookup, In Congress, statistics) in the DOM; the demo is present in the flag-off build with its label visible before any animation runs and with JavaScript off, and carries no `data-future-slot`; the hero and band hold at 320, 390, 768, and 1440 px (add `/` to the widths spec).

### Acceptance (flag-off build, from the worktree root)

1. `uv run ruff check .`
2. `cd site && npm run build`
3. From the root: `uv run checks` (banned words, symmetry, classification, integrity; it scans the fresh `site/dist` and takes many minutes)
4. In `site/`: `npm run test:links`, `test:file-count`, `test:metrics-sections`, `test:grade-labels`, `test:feed-ids`, `test:action-rows`, `test:motions`, `test:priorities`, `test:senate-notice`, `test:ms-date`, `test:flag-off`, `test:p10-contract`
5. `npx playwright test` (axe and the 380 px layout check on every fixture page, the homepage state-picker specs with JavaScript on and off, the widths spec)
6. `npm run test:lighthouse`: performance and accessibility at or above 0.90. Never lower the bar. `/` has had almost no margin, and the demo is now in the public build: it must not pull the flag-off homepage under 0.90 (measure it, and state the margin in the README). If Lighthouse cannot run on this machine, write "Lighthouse not verified locally" in the README and in `STATUS.md`; it then gates in CI.
7. `uv run pytest -q tests/test_privacy_accuracy.py tests/test_bootstrap.py tests/test_bill_actions_model_v2_11.py tests/test_events_v2_11.py tests/test_press_render.py`
8. A flag-on build (`PUBLIC_FUTURE_SLOTS=on npx astro build --outDir dist-flag-on`) succeeds and shows the Phase 5 outlines; axe is clean on the flag-on homepage. On the flag-off build, the demo's reduced-motion and JavaScript-off states are checked and axe is clean.

### Screenshots: `docs/design/p10/02-homepage/`

- Flag off, 390 and 1440 px: `after-home` (the demo in its finished state), three or four frames of the demo's animation, `after-congress` (its rows changed). "Before" is `docs/design/p10/00-before/`.
- Flag on, 390 and 1440 px: the Phase 5 outlines; the optional name-search alternative.
- `README.md`: a plain-language summary for the owner first; then what changed; the four-width result; every new or changed string (the demo's label, any entry-link wording); every test edit; AES-08 (rejected, not built), AES-09 (your proposal), AES-29 (result, and how it differs from the preview); anything you stopped on.
- Keep each PNG small. The repository is public and keeps these forever.

### Commit and status

- Commit: `P10: (b) homepage`.
- `STATUS.md`: replace only the Phase 10 sentence at the start of the Current-phase line (everything before `**Phase 3`) with:
  `**Phase 10 — Design pass (branch `p10-design`, worktree `../Civic-Ledger-p10`).** Direction: <name>. (a) approved <date>. Increment (b) homepage built <date>, gates <green / what is not>, screenshots in `docs/design/p10/02-homepage/`, WAITING for the owner's yes. Next after his yes: `docs/design/p10/prompts/03-members.md`. Nothing merges to master without the owner's yes.`
- **Stop.** End your reply with: what the owner should open, the yes/no you need, and the open questions (AES-09, the demo label, the demo card with or without a generic mark, the name-search alternative), each option's consequence in one line.
