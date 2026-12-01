# P10 increment (f): Rankings and the gated slots for Phases 4 through 9

You are the builder for Civic Ledger Phase 10 (design pass), increment (f), the last one. You start cold. One session, one increment. If it is too large for one session, stop at a passing point, commit, update `STATUS.md` with exactly what is left, and say so.

**Start only if** the Phase 10 sentence on the Current-phase line of `STATUS.md` records the owner's yes on increment (e). If it does not, stop and say so.

## Standing rules (the same in all six prompts)

1. **Read first, in order:** `CLAUDE.md`, `MISSION.md`, `IMPLEMENTATIONv3.md` (§1; §2 in full; §4; §5 Phases 4 to 9, 11, and 10; §7), `STATUS.md`. Then this file. Then `docs/design/2026-11-30-gpt-ui-review.md`, `docs/design/2026-10-08-sol-aesthetics-audit.md` (both input, neither ratified), and the READMEs of the earlier increments under `docs/design/p10/`.
2. **Branch `p10-design`, in the worktree `../Civic-Ledger-p10`** (a sibling folder of the main checkout). Work only there. Never switch, edit, or commit in another worktree. Do not rebase or merge. Do not push unless the owner or the copilot asks; if asked, run rule 9's full gate first (`STATUS.md`, "Before any data commit or push").
3. **Flag: `PUBLIC_FUTURE_SLOTS`**, read only through `site/src/lib/flags.ts`. Unset means off, and off is what the public gets. Anything for an unbuilt phase (4–9, 11) sits behind it, tagged `data-future-slot="<phase>"`. Never set it in a workflow, `site/wrangler.jsonc`, or a committed env file. A flag-on build goes to `site/dist-flag-on/`, never to `site/dist/`, and is for screenshots only.
4. **Presentation only.** No existing route, anchor (`id`), query parameter, feed, or data contract changes. Never touch: `data/`, `ingest/`, `curation/`, `tests/`, `docs/data-contract.md`, `site/src/pages/ms/**`, `site/src/components/MsVoteRow.astro`, any `feed.xml.ts`, `site/src/pages/events/**`, `site/src/lib/atom.ts`, `site/src/lib/actions.ts`, `site/src/lib/motions.ts`, `site/src/lib/topicFeed.ts`, or the thresholds in `site/lighthouserc.cjs`. If `git status` shows anything under `data/`, do not commit it and do not clean it.
5. **Ratified words are rendered, never retyped or reworded:** grade labels and bars (`data/grades/`, `data/config/thresholds.yaml`), the motion table, the SD-37 repeat note, the Q-B empty state, the homepage headline and intro, every §2 wording. The banned-words check scans `site/src` and `site/dist`, gated code included; read the list in `ingest/checks/banned_words.py` before writing any copy.
6. **Nothing evaluative is yours to decide** (rule 1): what counts as good or poor, a cutoff, a weight, a grade word, a ranking label. Propose it in plain language with each option's consequence in one line, and wait.
7. **New visible copy is a proposal.** List every new or changed string in the increment README for the owner.
8. **Tests.** Keep the hooks the tests use and the visible strings the specs match. Never delete or weaken an assertion. If a layout change makes a selector obsolete, you may change the selector, not what is asserted, and you list each such edit in the README. Add tests for new behavior.
9. **No new npm or Python dependency.** Playwright is already installed for screenshots (`site/scripts/p10-shoot.mjs`). Fonts are files: self-hosted, licence file committed beside them.
10. **Mobile-first.** Design the phone layout first; desktop is the wider version. Verify at 320, 390, 768, and 1440 px.
11. **Long jobs** (the checks take many minutes): stop a process only by a PID you started, never by name.
12. **When unsure, stop and ask the owner** in plain, non-technical language. Do not guess and do not speculate.

## The rule for this increment

**Everything you build here is behind the flag. A flag-off build must show the reader nothing new.** Confirm it: build flag-off before and after, and compare the HTML of the two `site/dist` trees. The only differences allowed are hashed asset file names and their contents.

You build **places and component states**, not features. No grade is computed, no summary is written, no account works, no schedule is fetched, no email is sent. Nothing here may look like a working feature that is not there.

- **On a real page**, in a flag-on build, a slot shows real data where real data exists today, and its no-data state otherwise.
- **Filled states** appear only on the flag-only preview page (`/p10-preview`), with sample content that is plainly labeled as a sample and carries no real member, bill, quote, vote, grade, or figure.
- **No evaluative constant lives in site code.** A weight, a bar, a grade label, or an odds figure reaches a component as a property. The owning phase wires it to `data/config/thresholds.yaml` or its own data. Sample values exist only in the preview page's labeled sample data.
- **Slot wording is placeholder** until the owning phase ratifies it. Where §2 already fixes a form, use that form: the factual count ("Voted against N of M stated priorities"), the context sentence of the motive rule, "AI summary, reviewed", "summary pending", "No response", odds "labeled as an estimate".
- Forms are inert: no submission, no success message, no stored value.

**May touch:** new pages for the gated routes; new files under `site/src/components/slots/`; `site/src/components/ui/**`; `site/src/lib/flags.ts` (the gated-route list); the pages and components of increments (b) to (e), only to put a slot component into a position already reserved there; `site/src/components/Layout.astro` (the reserved header positions only); `site/scripts/check-flag-off.mjs`; a second Playwright config and spec folder for the flag-on build, outside `site/e2e/`; `site/src/styles/global.css` (additions); `docs/design/p10/06-rankings-and-slots/**`; `STATUS.md`.

## What this increment builds

### 1. Rankings (ruling 6)

A new page at `/rankings`, replacing the stub from increment (a). Flag only until Phase 4 grades exist.

1. Views: **overall**, and one per grade category (Consistency, Attendance, Effectiveness, Bipartisanship, Responsiveness), each with **top and bottom performers**, filterable.
2. In a flag-on build today: the Attendance view is real, from `data/grades/attendance.json` and `data/rankings/attendance.json`. The overall view and the other four are in their no-data state. The five metric rankings in `data/rankings/` are measures, not grade categories; do not present one as a category.
3. Carry the rules the data already follows: attendance is ranked within a chamber, never across chambers; non-voting delegates and members under a ratified exception are not ranked, and say why with the label from the data; rank and ties come from the ranking file, never from a new tie-break.
4. One page, filtered in the browser. No page per filter (the file-count limit).
5. **Yours to propose, the owner's to approve:** how many members "top" and "bottom" show; the wording of those two headings; which filters (chamber, party, state). Put each in the README with each option's consequence in one line.
6. The nav item appears only with the flag on.

### 2. Fill the reserved slots

For each row of the "Slots by phase" table in `IMPLEMENTATIONv3.md` §5 Phase 10, build the component and its states, and place it in the position its page increment reserved.

| Phase | Component states to build |
|---|---|
| 4 | Report card: overall grade large; five categories with **Consistency the most prominent**; the verdict line in the factual-count form; each card opening to its math (formula, inputs, denominator, covered-set size); not-graded and exception states; the note that the overall grade is computed from fewer categories with weights rescaled to 100. Weight sliders: published default against the reader's weights, reset to defaults. The same grades as a directory row and as compare rows. One section per category on `/methods`. |
| 5 | Bill page: summary labeled "AI summary, reviewed"; "summary pending"; what else is bundled in; the stage tracker over the §5 Phase 5 stages (introduced, committee, floor, other chamber, to president, law or died); what is left; odds labeled an estimate. Homepage and `/congress`: a summary line on a row; upcoming items. |
| 6 | The context sentence under a vote against a stated priority, in the §2 motive-rule form, with both citations; an outreach entry (sent with its date, answered, "No response"); the logged result on an absence. |
| 7 | Header account control, signed out and signed in. Pages: sign up, verify notice, sign in, reset, settings with delete, and a subscriptions list covering topics, single bills, and **"Request a state"** (§4.7). Follow-a-topic and follow-a-bill controls. |
| 8 | "My Tools": an entry point and a result layout for each of the four tools, in the §2 order: top-3 agree and top-3 disagree across the aisle; the laddered quiz; challenge my stance; the drift check-in. |
| 9 | A page under Methodology for the fact-check method, in the article template, with no method text. |
| 11 | The States nav item, pointing at the existing `/states`. Nothing under `/ms` or `/states` is edited. |

Route names for the new gated pages are your proposal. Record them in `flags.ts` and the README. They are not a public contract until the owning phase ships.

### 3. The preview page and the hand-off

1. `/p10-preview` shows every component in every state, grouped by phase, each sample labeled.
2. Write `docs/design/p10/06-rankings-and-slots/slots.md`: one row per slot with its phase, page, file, tag, states, the properties it takes, and the exact steps the owning phase takes to release it. This is what Phases 4 to 9 and 11 read instead of redesigning.
3. Re-check AES-01 to AES-07 on every gated surface, and AES-14, AES-15, and AES-30 in their filled states.

### Acceptance (from the worktree root)

**Flag off:**
1. `uv run ruff check .`
2. `cd site && npm run build`
3. The flag-off HTML matches the HTML from before this increment, apart from hashed asset file names. State the comparison in the README.
4. From the root: `uv run checks` (banned words, symmetry, classification, integrity; it scans the fresh `site/dist` and takes many minutes)
5. In `site/`: `npm run test:links`, `test:file-count`, `test:metrics-sections`, `test:grade-labels`, `test:feed-ids`, `test:action-rows`, `test:motions`, `test:priorities`, `test:senate-notice`, `test:ms-date`, `test:flag-off`, `test:p10-contract`
6. `npx playwright test` (every existing spec and the widths spec)
7. `npm run test:lighthouse`: performance and accessibility at or above 0.90. Never lower the bar. If Lighthouse cannot run on this machine, write "Lighthouse not verified locally" in the README and in `STATUS.md`; it then gates in CI.
8. `uv run pytest -q tests/test_privacy_accuracy.py tests/test_bootstrap.py tests/test_bill_actions_model_v2_11.py tests/test_events_v2_11.py tests/test_press_render.py`

**Flag on** (`PUBLIC_FUTURE_SLOTS=on npx astro build --outDir dist-flag-on`):
9. The build succeeds; `test:flag-off` pointed at it fails, naming every gated route.
10. The flag-on Playwright run: axe (WCAG 2 A and AA) and no sideways scroll at 320, 390, 768, and 1440 px on `/rankings`, `/p10-preview`, every new gated page, and a member page, a bill page, and the homepage with their slots.
11. The banned-words list finds nothing in `site/dist-flag-on/` (the standard check does not scan that folder; run the same patterns over it).
12. No slot shows a real member, bill, or figure beside sample content, and every sample is labeled.

### Screenshots: `docs/design/p10/06-rankings-and-slots/`

- Flag on, 390 and 1440 px: `/rankings` (the Attendance view, the overall no-data view, filtered); a member page, the directory, `/compare`, a bill, `/congress`, the homepage, a topic page, and `/methods` with their slots in the no-data state; every new gated page; `/p10-preview`, one capture per phase; the header at all four widths.
- Flag off, 390 and 1440 px: the homepage and a member page, to show nothing changed.
- `README.md`: a plain-language summary for the owner first; then the slot list by phase; the flag-off comparison; the four-width result; every proposed string and every choice that is the owner's (Rankings counts, headings, filters; route names); every test edit; the AES re-check; anything you stopped on.
- Keep each PNG small. The repository is public and keeps these forever.

### Commit and status

- Commit: `P10: (f) Rankings and gated slots for Phases 4-9`.
- `STATUS.md`: replace only the Phase 10 sentence at the start of the Current-phase line (everything before `**Phase 3`) with:
  `**Phase 10 — Design pass (branch `p10-design`, worktree `../Civic-Ledger-p10`).** Direction: <name>. (a)–(e) approved. Increment (f) Rankings and slots built <date>, gates <green / what is not>, screenshots in `docs/design/p10/06-rankings-and-slots/`, hand-off in `slots.md`, WAITING for the owner's yes. After his yes: rebase onto master once the Phase 3 preview branches have merged (its own session, on his word), full gate, then his yes to merge. Nothing merges to master without the owner's yes.`
- **Stop.** End your reply with: what the owner should open, the yes/no you need, and the choices that are his, each option's consequence in one line.
