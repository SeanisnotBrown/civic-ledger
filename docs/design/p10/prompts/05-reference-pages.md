# P10 increment (e): methodology, pairing, corrections, privacy, 404

You are the builder for Civic Ledger Phase 10 (design pass), increment (e). You start cold. One session, one increment.

**Start only if** the Phase 10 sentence on the Current-phase line of `STATUS.md` records the owner's yes on increment (d). If it does not, stop and say so.

## Standing rules (the same in all six prompts)

1. **Read first, in order:** `CLAUDE.md`, `MISSION.md`, `IMPLEMENTATIONv3.md` (§1; §2 including the rows dated 2026-11-30 and the row recording the picked direction; §4.3 and §4.8; §5 Phase 10; the §2 rows dated 2026-12-01, which answer §7 P10-Q1 to P10-Q7), `STATUS.md`. Then this file. Then `docs/design/2026-11-30-gpt-ui-review.md`, `docs/design/2026-10-08-sol-aesthetics-audit.md` (both input, neither ratified), and the READMEs of the earlier increments under `docs/design/p10/`.
2. **Branch `p10-design`, in the worktree `../Civic-Ledger-p10`** (a sibling folder of the main checkout). Work only there. Never switch, edit, or commit in another worktree. Do not rebase or merge. Do not push unless the owner or the copilot asks; if asked, run rule 9's full gate first (`STATUS.md`, "Before any data commit or push").
3. **Flag: `PUBLIC_FUTURE_SLOTS`**, read only through `site/src/lib/flags.ts`. Unset means off, and off is what the public gets. Anything for an unbuilt phase (4–9, 11) sits behind it, tagged `data-future-slot="<phase>"`. Never set it in a workflow, `site/wrangler.jsonc`, or a committed env file. A flag-on build goes to `site/dist-flag-on/`, never to `site/dist/`, and is for screenshots only.
4. **Presentation only.** No existing route, anchor (`id`), query parameter, feed, or data contract changes. Never touch: `data/`, `ingest/`, `curation/`, `tests/`, `docs/data-contract.md`, `site/src/pages/ms/**`, `site/src/components/MsVoteRow.astro`, any `feed.xml.ts`, `site/src/pages/events/**`, `site/src/lib/atom.ts`, `site/src/lib/actions.ts`, `site/src/lib/motions.ts`, `site/src/lib/topicFeed.ts`, or the thresholds in `site/lighthouserc.cjs`. If `git status` shows anything under `data/`, do not commit it and do not clean it.
5. **Ratified words are rendered, never retyped or reworded:** grade labels and bars (`data/grades/`, `data/config/thresholds.yaml`), the motion table, the SD-37 repeat note, the Q-B empty state, the homepage headline and intro, every §2 wording. The banned-words check scans `site/src` and `site/dist`; read the list in `ingest/checks/banned_words.py` before writing any copy.
6. **Nothing evaluative is yours to decide** (rule 1): what counts as good or poor, a cutoff, a weight, a grade word, a ranking label. Propose it in plain language with each option's consequence in one line, and wait.
7. **New visible copy is a proposal.** List every new or changed string in the increment README for the owner.
8. **Tests.** Keep the hooks the tests use and the visible strings the specs match. Never delete or weaken an assertion. If a layout change makes a selector obsolete, you may change the selector, not what is asserted, and you list each such edit in the README. Add tests for new behavior.
9. **No new npm or Python dependency.** Playwright is already installed for screenshots (`site/scripts/p10-shoot.mjs`). Fonts are files: self-hosted, licence file committed beside them.
10. **Mobile-first.** Design the phone layout first; desktop is the wider version. Verify at 320, 390, 768, and 1440 px.
11. **Long jobs** (the checks take many minutes): stop a process only by a PID you started, never by name.
12. **When unsure, stop and ask the owner** in plain, non-technical language. Do not guess and do not speculate.

## What this increment builds

**May touch:** `site/src/pages/methods.astro`, `site/src/pages/pairing.astro`, `site/src/pages/corrections.astro`, `site/src/pages/privacy.astro`, `site/src/pages/404.astro`, `site/src/components/charts/BandLegend.astro`, `site/src/components/ui/**`, `site/src/styles/global.css` (additions), `site/e2e/**` (additions), `docs/design/p10/05-reference-pages/**`, `STATUS.md`.
**May not touch:** `site/src/pages/threat-model.astro` and `site/src/pages/states/index.astro` (hidden pages; they inherit the shell and nothing else), `site/src/lib/storageDisclosure.ts`, any other page.

**This increment changes layout and type, not words.** These pages are the site's published method and its legal and correction text. Every sentence stays as written. One unmerged branch, `site-public-repo-claims-preview`, holds wording changes to `/corrections` and `/privacy`; leave the wording alone so the later rebase conflicts on layout only.

### Methodology (`/methods`)

1. **AES-24: a section index** built from the headings that exist: sticky beside the text on desktop, an expandable list on a phone.
2. **Every anchor stays:** `#grades`, `#grade-attendance`, `#floor-votes`, `#motions`, `#sources`, `#party-majority`, `#mississippi`, each `#metric-<key>` and `#ranking-<key>`, and every other id on the page. Other pages and the homepage link to them. `npm run test:p10-contract` checks this.
3. **AES-25: the grade-band panel on a phone.** At 390 px today it scrolls sideways. Stack grade, bar, and count per row with the bar beneath; one row per member in the set-aside list. The bars and labels are read from `data/grades/`, never typed in.
4. The motion table is rendered from `motions.ts` itself, and the page's metric sections match the metric-key set. `npm run test:motions` and `npm run test:metrics-sections` stay green.
5. The grade sections are already generated one per file in `data/grades/` (`#grade-<category>`), so a new category appears when Phase 4 adds its file. Reserve, behind the flag, outlines only: the Phase 4 position for the four categories that have no file yet (in the page and in the index) and the Phase 9 position (a home for the fact-check method). Phase 9 is proposal-first; reserve the place and write nothing about the method.

### Pairing, corrections, privacy (`/pairing`, `/corrections`, `/privacy`)

1. **AES-31: one article template** for all three: the shared title scale, subsection spacing, list indentation, prose at 65–75 characters a line, a footer divider.
2. `/privacy` is pinned by `tests/test_privacy_accuracy.py`, phrase by phrase, including its link to `/threat-model`. Its section on what accounts will collect was ratified in Phase 1 and stays. Run that test file after every edit to the page.
3. `/pairing` is where the statement-pairing rules live. Keep its wording; the template makes it readable.

### 404

Restyle in the shell. Its links go to the home page, the member directory, and the methodology. If you want to change its wording (it says "federal members" where the nav says "Members"), that is a proposal for the README, not a change.

### Acceptance (flag-off build, from the worktree root)

1. `uv run ruff check .`
2. `cd site && npm run build`
3. From the root: `uv run checks` (banned words, symmetry, classification, integrity; it scans the fresh `site/dist` and takes many minutes)
4. In `site/`: `npm run test:links`, `test:file-count`, `test:metrics-sections`, `test:grade-labels`, `test:feed-ids`, `test:action-rows`, `test:motions`, `test:priorities`, `test:senate-notice`, `test:ms-date`, `test:flag-off`, `test:p10-contract`
5. `npx playwright test`: every existing spec, a new test that every `/methods` anchor in the baseline still resolves and the index links to each, and the widths spec with `/methods`, `/pairing`, `/corrections`, `/privacy`, and the 404 page.
6. `npm run test:lighthouse`: performance and accessibility at or above 0.90, `/methods` included. Never lower the bar. If Lighthouse cannot run on this machine, write "Lighthouse not verified locally" in the README and in `STATUS.md`; it then gates in CI.
7. `uv run pytest -q tests/test_privacy_accuracy.py tests/test_bootstrap.py tests/test_bill_actions_model_v2_11.py tests/test_events_v2_11.py tests/test_press_render.py`
8. `git diff` on the five pages shows no changed sentence. Say so in the README, or list each one you propose.
9. A flag-on build (`PUBLIC_FUTURE_SLOTS=on npx astro build --outDir dist-flag-on`) succeeds, shows the two reserved outlines on `/methods`, and is axe-clean there.

### Screenshots: `docs/design/p10/05-reference-pages/`

- Flag off, 390 and 1440 px, `after-` prefix: `/methods` (top, the grade-band panel, the motion table, the index open on a phone), `/pairing`, `/corrections`, `/privacy`, the 404 page. "Before" is `docs/design/p10/00-before/`.
- Flag on, 390 and 1440 px: `/methods` with the reserved outlines.
- `README.md`: a plain-language summary for the owner first; then what changed per page; the four-width result; any proposed wording; every test edit; AES-24, AES-25, AES-31, item by item; anything you stopped on.
- Keep each PNG small. The repository is public and keeps these forever.

### Commit and status

- Commit: `P10: (e) methodology, pairing, corrections, privacy, 404`.
- `STATUS.md`: replace only the Phase 10 sentence at the start of the Current-phase line (everything before `**Phase 3`) with:
  `**Phase 10 — Design pass (branch `p10-design`, worktree `../Civic-Ledger-p10`).** Direction: <name>. (a)–(d) approved. Increment (e) reference pages built <date>, gates <green / what is not>, screenshots in `docs/design/p10/05-reference-pages/`, WAITING for the owner's yes. Next after his yes: `docs/design/p10/prompts/06-rankings-and-slots.md`. Nothing merges to master without the owner's yes.`
- **Stop.** End your reply with: what the owner should open, the yes/no you need, and any question, each option's consequence in one line.
