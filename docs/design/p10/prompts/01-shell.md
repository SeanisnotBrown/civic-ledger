# P10 increment (a): visual direction, then shell, nav, type scale, palette, components

You are the builder for Civic Ledger Phase 10 (design pass), increment (a). You start cold. This increment has two parts and **stops between them for the owner's pick**. One session does Part 1 or Part 2, not both.

- **Part 1** proposes two or three visual directions. It changes no site code.
- **Part 2** builds the shared shell in the direction the owner picked, only as far as the homepage needs.

Which part is yours: read the Phase 10 sentence on the Current-phase line of `STATUS.md`. If it says the owner's pick is recorded, do Part 2. Otherwise do Part 1.

## Standing rules (the same in all six prompts)

1. **Read first, in order:** `CLAUDE.md`, `MISSION.md`, `IMPLEMENTATIONv3.md` (§1; §2 including the rows dated 2026-11-30; §5 Phase 10; the §2 rows dated 2026-12-01, which answer §7 P10-Q1 to P10-Q7), `STATUS.md`. Then this file. Then `docs/design/2026-11-30-gpt-ui-review.md` and `docs/design/2026-10-08-sol-aesthetics-audit.md`; both are input, neither is ratified.
2. **Branch `p10-design`, in the worktree `../Civic-Ledger-p10`** (a sibling folder of the main checkout). Work only there. Never switch, edit, or commit in another worktree. Do not rebase or merge. Do not push unless the owner or the copilot asks; if asked, run rule 9's full gate first (`STATUS.md`, "Before any data commit or push").
3. **Flag: `PUBLIC_FUTURE_SLOTS`.** Unset means off, and off is what the public gets. Anything for an unbuilt phase (4–9, 11) sits behind it, tagged `data-future-slot="<phase>"`. Never set it in a workflow, `site/wrangler.jsonc`, or a committed env file. A flag-on build goes to `site/dist-flag-on/`, never to `site/dist/`, and is for screenshots only.
4. **Presentation only.** No existing route, anchor (`id`), query parameter, feed, or data contract changes. Never touch: `data/`, `ingest/`, `curation/`, `tests/`, `docs/data-contract.md`, `site/src/pages/ms/**`, `site/src/components/MsVoteRow.astro`, any `feed.xml.ts`, `site/src/pages/events/**`, `site/src/lib/atom.ts`, `site/src/lib/actions.ts`, `site/src/lib/motions.ts`, `site/src/lib/topicFeed.ts`, or the thresholds in `site/lighthouserc.cjs`. If `git status` shows anything under `data/`, do not commit it and do not clean it.
5. **Ratified words are rendered, never retyped or reworded:** grade labels and bars (`data/grades/`, `data/config/thresholds.yaml`), the motion table, the SD-37 repeat note, the Q-B empty state, the homepage headline and intro, every §2 wording. The banned-words check scans `site/src` and `site/dist`; read the list in `ingest/checks/banned_words.py` before writing any copy.
6. **Nothing evaluative is yours to decide** (rule 1): what counts as good or poor, a cutoff, a weight, a grade word, a ranking label. Propose it in plain language with each option's consequence in one line, and wait.
7. **New visible copy is a proposal.** List every new or changed string in the increment README for the owner.
8. **Tests.** Keep the hooks the tests use (`#state-pick`, `[data-reps-panels]`, `#member-list`, `#mb-compare`, `button[data-act]`, `[data-activity-list]`, `[data-clamp]`, `[data-grade-label]`, `[data-chip]`, and the visible strings the specs match). Never delete or weaken an assertion. If a layout change makes a selector obsolete, you may change the selector, not what is asserted, and you list each such edit in the README. Add tests for new behavior.
9. **No new npm or Python dependency.** Playwright is already installed for screenshots. Fonts are files: self-hosted, licence file committed beside them.
10. **Mobile-first.** Design the phone layout first; desktop is the wider version. Verify at 320, 390, 768, and 1440 px.
11. **Long jobs** (the checks take many minutes): stop a process only by a PID you started, never by name.
12. **When unsure, stop and ask the owner** in plain, non-technical language. Do not guess and do not speculate.

## Part 1: propose the visual direction (no site code)

**May touch:** `docs/design/p10/01-shell/**`, `STATUS.md`. Nothing under `site/`.

1. Look at the current site at 390 and 1440 px (a local build, or civicledger.net). Read AES-01 to AES-07 in the Sol audit and the recommendation paragraph in the ChatGPT review.
2. Study opensecrets.org for **look and feel only** (color, type, spacing, visual weight). Take nothing from its features, content, data, page structure, or subject focus. Write down the specific visual traits you would borrow. Do not commit its screenshots or assets.
3. Build two or three directions:
   - **Direction 1** is ChatGPT's recommendation: warm neutral canvas, deep ink text, a single accent, editorial/newsroom feel.
   - **The others** draw on opensecrets.org and on the Sol audit. What they are is your proposal.
4. Show each direction as one self-contained static mock at `docs/design/p10/01-shell/directions/<n>-<name>/index.html` (plain HTML and CSS, not part of the site build), and capture it at 390 and 1440 px to PNG in the same folder. Every direction shows the **same** content:
   - the header with the finished navigation (wordmark, Members, Congress, Rankings, Methodology), phone and desktop;
   - the homepage hero: the ratified headline and the two intro paragraphs, copied verbatim from `site/src/pages/index.astro`, the state dropdown, and a static frame of the hero evidence demo in its finished state (public, owner 2026-12-01: a generic illustration with no real name, quote, vote, or score, and a label saying it shows how the site works; the label wording is your proposal);
   - one In Congress row and one member header with its Attendance grade, copied verbatim from the current build. Use the members and the vote that `site/e2e/fixtures.ts` derives, so nobody is hand-picked;
   - one directory row as a phone row and as a desktop row;
   - the A–F grade marks, the D/R/I party marks, and the passed / failed / became-law labels as the site words them today;
   - primary, secondary, selected, and link states; a paragraph of prose at 65–75 characters a line.
   Use real records copied from the build or plainly generic text. Never an invented grade, vote, or quote for a real person.
5. Write `docs/design/p10/01-shell/directions.md`. Top: a plain-language summary the owner can read in two minutes, with the screenshots linked side by side, and one question: which direction, with each option's consequence in one line. Then, per direction:
   - its palette **by job** (canvas, surface, text, secondary text, rule, interaction, grades A–F, parties, outcomes, vote positions) with the contrast ratio of each text color on its ground;
   - its type choices, each font's licence, and the weight of the font files it would add;
   - the traits it borrows and from where; light or dark;
   - where it departs from the inputs carried in §5 Phase 10 "Visual direction" (one job per color; grade colors that do not overlap party red and blue; no purple or indigo; the avoid list).
   Hex values, font families, and copy in this file are your proposal. The spec mandates none.
6. Commit: `P10: (a) visual-direction proposals`.
7. `STATUS.md`: replace only the Phase 10 sentence at the start of the Current-phase line (everything before `**Phase 3`) with:
   `**Phase 10 — Design pass (branch `p10-design`, worktree `../Civic-Ledger-p10`).** Increment (a): visual directions proposed <date>, WAITING for the owner's pick (`docs/design/p10/01-shell/directions.md`). Next after the pick: Part 2 of `docs/design/p10/prompts/01-shell.md`. Nothing merges to master without the owner's yes.`
8. **Stop.** End your reply with the pick question for the owner.

## Part 2: build the shell (after the owner's pick)

**May touch:** `site/src/styles/global.css`, `site/src/components/Layout.astro`, new files under `site/src/components/ui/`, new `site/src/lib/flags.ts`, new gated pages for `/rankings` and `/p10-preview`, `site/public/fonts/**`, new `site/scripts/check-flag-off.mjs`, `site/scripts/check-p10-contract.mjs`, `site/scripts/p10-shoot.mjs`, `site/package.json` (scripts only), `.gitignore`, new `site/e2e/widths.spec.ts`, `.github/workflows/ci.yml` (two new steps), `docs/design/p10/**`, `IMPLEMENTATIONv3.md` (one §2 row recording the pick), `STATUS.md`.
**May not touch:** any other page or component. The homepage is increment (b).

Do these in order.

1. **Record the pick.** Add one row to `IMPLEMENTATIONv3.md` §2: `Visual direction picked (owner, <date>)`, naming the direction and pointing at `directions.md`. Values live in `global.css`, not in the spec.
2. **Capture the baseline before any site change.** `uv sync` at the root; in `site/`, `npm ci` then `npm run build`.
   - Write `site/scripts/p10-shoot.mjs` (Playwright against `npm run preview`; arguments for the build folder, output folder, file prefix, widths, and page list; it stops the preview server by the PID it started).
   - Write the live-today "before" set once, for every page the six increments will change, at 390 and 1440 px, to `docs/design/p10/00-before/`: `/`, `/federal`, a House and a Senate member page, a delegate's member page, `/compare` with two members, `/congress`, a bill, a roll call, `/topics`, one policy-area page, one subject page, `/methods`, `/pairing`, `/corrections`, `/privacy`, the 404 page, `/ms`. Derive the instances the way `site/e2e/fixtures.ts` does. Later increments use this folder as their "before".
   - Write `site/scripts/check-p10-contract.mjs` and its baseline `docs/design/p10/contract-baseline.json` from this untouched build: every static route; for each page type one representative instance and the anchor ids on it; every feed path pattern; the query parameters `/federal` and `/compare` read. Ids generated per record are excluded by a stated pattern. The check fails when a baseline route, anchor, or feed is missing. Add it as `npm run test:p10-contract`.
3. **The flag.** `site/src/lib/flags.ts` is the only reader of `PUBLIC_FUTURE_SLOTS`. It exports the on/off value, a helper that takes the owning phase number, and the list of gated routes. Add a small wrapper component that renders its content only when the flag is on and stamps `data-future-slot="<phase>"`. A gated page must leave **no file** in a flag-off build (in Astro, a route whose `getStaticPaths` returns nothing when the flag is off, or an equivalent).
4. **`npm run test:flag-off`** (`site/scripts/check-flag-off.mjs`): on `site/dist`, fail if any HTML or script carries `data-future-slot`, if any gated route exists, or if any page links to one. The hero evidence demo is public (owner, 2026-12-01) and is not gated: it carries no `data-future-slot` and the check does not look for it. It therefore fails on a flag-on build. Add `site/dist-flag-on/` to the root `.gitignore`.
5. **Tokens** in `global.css`, named by job, in the picked direction. One job per color: interaction, grade, party, outcome, vote position (AES-03, minus its lavender recommendation). Grade colors do not overlap party red and blue. Keep the existing token names and the `neutral` remap working, so pages not yet redesigned stay readable and axe-clean until their increment.
6. **Type scale, spacing, widths** (AES-01, AES-04, AES-07): one scale for page titles, section heads, body, and metadata; small uppercase only for metadata; secondary text at a readable size and contrast on a phone; prose at 65–75 characters a line with a wider region for tables and charts; one spacing scale. Self-host any new font with its licence file; preload only what the first screen needs.
7. **Shell** (`Layout.astro`; AES-02, AES-05, AES-06):
   - Header: the wordmark is the link home, and the Home tab goes. Primary navigation is Members (`/federal`), Congress (`/congress`), Rankings (`/rankings`, flag only), Methodology (`/methods`), with a clear active state and `aria-current`. Bill, roll-call, and topic pages light Congress; member and compare pages light Members.
   - Design the header once for the finished set: reserve flag-only positions for the account control (Phase 7), My Tools (Phase 8), and States (Phase 11). At 320 px it must hold all of them without wrapping into a second row.
   - Controls: primary, secondary, selected, and link treatments; tap targets about 44 px on a phone.
   - Keep exactly: the skip link, `#main`, the feed `<link rel="alternate">`, every footer line and its wording (data date, the Mississippi line, the Senate notice line, Methodology · Corrections · Privacy), and the title-clamp script's behavior, including its single-layout structure.
8. **Component library**, in `site/src/components/ui/`, only what the homepage needs: page title and section head, prose block, link and button treatments, select and search field, the action row, a statistic block, a divider/section container, a disclosure, and the empty outline that marks a reserved future slot. Show each on a flag-only preview page at `/p10-preview`.
9. **Rankings stub:** a flag-only page at `/rankings` with its title in the shell and nothing else. Increment (f) builds it.
10. **`site/e2e/widths.spec.ts`:** no sideways scroll at 320, 390, 768, and 1440 px, over a page list that starts here and grows each increment. Add a page only when it passes; if a page not yet redesigned overflows at 320, record it in the README for its own increment.
11. **CI:** add `test:flag-off` and `test:p10-contract` as steps after the other `test:*` steps in `.github/workflows/ci.yml`. Tell the owner, in your reply, that the local gate script needs the same two lines.

### Acceptance (flag-off build, from the worktree root)

1. `uv run ruff check .`
2. `cd site && npm run build`
3. From the root: `uv run checks` (banned words, symmetry, classification, integrity; it scans the fresh `site/dist` and takes many minutes)
4. In `site/`: `npm run test:links`, `test:file-count`, `test:metrics-sections`, `test:grade-labels`, `test:feed-ids`, `test:action-rows`, `test:motions`, `test:priorities`, `test:senate-notice`, `test:ms-date`, `test:flag-off`, `test:p10-contract`
5. `npx playwright test` (axe and the 380 px layout check on every fixture page, plus the widths spec)
6. `npm run test:lighthouse`: performance and accessibility at or above 0.90 on every listed page. Never lower the bar. `/` and one member page have had almost no margin, so measure after adding fonts. If Lighthouse cannot run on this machine, write "Lighthouse not verified locally" in the README and in `STATUS.md`; it then gates in CI.
7. `uv run pytest -q tests/test_privacy_accuracy.py tests/test_bootstrap.py tests/test_bill_actions_model_v2_11.py tests/test_events_v2_11.py tests/test_press_render.py` (the pytest files that read site source)
8. A flag-on build (`PUBLIC_FUTURE_SLOTS=on npx astro build --outDir dist-flag-on`) succeeds, shows Rankings in the nav, and **fails** `test:flag-off` when the check is pointed at it.
9. The header holds at 320, 390, 768, and 1440 px, flag off and flag on.

### Screenshots: `docs/design/p10/01-shell/`

- Flag off, 390 and 1440 px, `after-` prefix: `/`, `/federal`, a House member page, `/congress`, a bill, a roll call, `/methods`, `/ms`. The shell and tokens change every page, so these show that pages not yet redesigned still read cleanly.
- Flag on: the header alone at 320, 390, 768, and 1440 px; `/p10-preview` at 390 and 1440 px.
- `README.md`: a plain-language summary for the owner first; then page, file, and what changed; the four-width result; every new or changed string; every test edit; the AES-01 to AES-07 result, item by item; anything you stopped on.
- Keep each PNG small (crop very long pages to the changed region plus the first screens). The repository is public and keeps these forever.

### Commit and status

- Commit: `P10: (a) shell, nav, tokens, components`.
- `STATUS.md`: replace only the Phase 10 sentence at the start of the Current-phase line (everything before `**Phase 3`) with:
  `**Phase 10 — Design pass (branch `p10-design`, worktree `../Civic-Ledger-p10`).** Direction: <name>, picked <date>. Increment (a) shell built <date>, gates <green / what is not>, screenshots in `docs/design/p10/01-shell/`, WAITING for the owner's yes. Next after his yes: `docs/design/p10/prompts/02-homepage.md`. Nothing merges to master without the owner's yes.`
- **Stop.** End your reply with: what the owner should open, the one yes/no you need, and any question, each option's consequence in one line.

### Owner rulings in force (2026-12-01, §2)

- **P10-Q3:** one switch, `PUBLIC_FUTURE_SLOTS`, for every future slot; each slot tagged with its phase. Ruling 6's "Phase 4 flag" is this switch.
- **P10-Q4:** the `/ms` pages take the new shell and palette; no `/ms` file is edited. If a `/ms` page cannot stay readable and axe-clean without editing its files, stop and ask.
