# Slots hand-off (P10 increment (f))

Phases 4 to 9 and 11 read this file instead of redesigning their pages. Every slot is
built and placed. Each one is behind the one switch `PUBLIC_FUTURE_SLOTS` (read only in
`site/src/lib/flags.ts`) and tagged `data-future-slot="<phase>"`. Find a phase's slots
with:

```
grep -rn 'phase={N}\|showFutureSlot(N)\|data-future-slot="N"\|phase: N' site/src
```

Every state of every component, filled with labeled samples, is on `/p10-preview`. Build
with `PUBLIC_FUTURE_SLOTS=on npx astro build --outDir dist-flag-on` to see it.

Wording inside a slot is a **placeholder** until the owning phase ratifies it (rules 1
and 5), except the §2 forms the components already use:

- "Voted against N of M stated priorities."
- "This bill also contained X. [Name] publicly opposed X on [date]."
- "AI summary, reviewed"
- "summary pending"
- "No response"
- odds "of bills that reached this step, X% became law", labeled "An estimate"

No weight, bar, grade label or odds figure is written in site code. Each arrives as a
property, and the owning phase wires it to `data/config/thresholds.yaml` or its own data.

## How to release a slot (every phase)

Do all of this **in the same commit as the feature** (rule 0):

1. **Wire the properties** listed in the table to the phase's data. Never type a value
   into the component.
2. **Remove the guard.**
   - `<FutureSlot phase={N} class="…"><X …/></FutureSlot>` becomes `<div class="…"><X …/></div>`.
     Use `<X …/>` alone where the wrapper class is unused.
   - A `showFutureSlot(N)` condition is deleted with the branch it hid. In the member
     page's `mp-cats`, the `p4 ? <CategoryCard/> : <old card>` choice keeps only
     `CategoryCard`.
   - In `Layout.astro`, drop `showTools`, `showAccount` or `showStates` and the
     `data-future-slot` / `tag` attribute on that item.
3. **For a gated page:**
   - Remove its path from `GATED_ROUTES` in `lib/flags.ts` and from `GATED` in
     `scripts/check-flag-off.mjs`.
   - Replace `getStaticPaths() { return gatedPaths(); }` with a normal page: rename
     `[...slug].astro` to `index.astro` and delete `getStaticPaths`.
   - Remove its `InertNotice`.
   - Count the new files against the file-count limit (`npm run test:file-count`).
4. **Flip the copy that describes the system** in the same commit:
   - `/methods`
   - the member-page notes `mp-att-note` and `mp-intro`
   - `/privacy` for Phase 7 (§5 Phase 7 task 2)
5. **Test:**
   - Run `npm run test:flag-off` on a flag-off build. It must still pass: no other slot
     leaked.
   - Run `npm run test:p10-contract`. A new public route or anchor is an addition, which
     the baseline allows.
   - Move the slot's assertions from `site/e2e-flag-on/` into `site/e2e/`.
   - For a grade, keep `data-grade-label` on every ratified label: `ratified` defaults
     to true. Pass `ratified={false}` only for samples.

## One row per slot

All files are under `site/src/`. "Tag" is the `data-future-slot` value.

| Phase | Page | File (component → placed in) | Tag | States | Properties |
|---|---|---|---|---|---|
| 4 | Member page, header | `components/slots/OverallGrade.astro` → `pages/m/[member]/[page].astro` (`mp-slot-overall`) | 4 | filled; filled from fewer than 5 categories (adds the §2 rescale-to-100 note); no data | `grade: {letter,label} \| null`, `from: string[]` (category names used), `of: number` (5), `ratified` |
| 4 | Member page, header | `slots/VerdictLine.astro` → member page (`mp-slot-verdict`) | 4 | filled (§2 factual count); no data | `against: number \| null`, `of: number \| null` |
| 4 | Member page, Grades | `slots/CategoryCard.astro` → member page (`mp-slot-cat` ×4 + the Attendance card in `mp-cats`, flag-on branch) | 4 | graded (opens to its math); exception; held; none; `lead` = Consistency, the most prominent (ruling 5) | `category` (from `slots/categories.ts`), `state: CardState` (graded: `grade`, `figure`, `math {formula, inputs[], denominator, covered}`; exception: `label`, `figure`; held: `note`), `lead`, `level`, `href`, `ratified` |
| 4 | Member page, Grades | `slots/WeightSliders.astro` → member page (`mp-slot-sliders`) | 4 | defaults given (sliders + reset, inert, no storage); no data | `id`, `categories`, `defaults: Record<key, number> \| null`: **wire to `thresholds.yaml`** (the §2 weights are not there yet) |
| 4 | `/federal` | `slots/GradeRowCell.astro` → `pages/federal/index.astro` (`c-p4` cell; header "Overall" outline stays) | 4 | filled; no data | `grade \| null`, `ratified` |
| 4 | `/compare` | `slots/CompareGrades.astro` → `pages/compare.astro` (two slots: `part="overall"`, `part="categories"`) | 4 | filled (member name beside each grade, AES-30); no data | `part`, `categories`, `members: {name, overall, cats}[] \| null` (the island picks members in the browser: wire through its data blob), `skip`, `uid`, `ratified` |
| 4 | `/methods` | `slots/MethodsCategory.astro` → `pages/methods.astro` (Grades section, one per category without a grade file; ids `#grade-<key>`); index items via `ui/SectionIndex.astro` | 4 | formula + bars; no data | `category`, `formula: string \| null`, `bars: {grade,label,min}[] \| null` (`min` is a number from the grades export; a string only for the preview's "00" placeholders), `ratified` |
| 4 | `/rankings` (gated page) | `pages/rankings/[...slug].astro`, lists via `slots/RankingList.astro`; nav item in `components/Layout.astro` | 4 | per view: lists (top/bottom or all), not ranked; no data | page reads `data/rankings/<category>.json` and `data/grades/<category>.json`; `RankingList`: `heading`, `rows: RankRow[]`, `ratified`. Counts, headings, filters: owner's call (README R1-R8) |
| 5 | Bill page | `slots/BillSummary.astro` → `pages/b/[bill].astro` | 5 | "AI summary, reviewed" + text; "summary pending" | `summary: string \| null` (approved summaries only), `uid` |
| 5 | Homepage band, `/congress` rows | `slots/BillSummary.astro` (`compact`) → `components/ActivityItem.astro` (`cl-act-slot`) | 5 | same, one line | `summary`, `compact` |
| 5 | Bill page | `slots/BillBlock.astro` `kind="bundle"` → bill page | 5 | items; no data | `items: {text, topic?}[] \| null` |
| 5 | Bill page | `slots/StageTracker.astro` → bill page | 5 | at a stage; became law; died; no data | `reached: number \| null` (index into `slots/phase5.ts` STAGES), `end: "law" \| "died" \| null`, `uid` |
| 5 | Bill page | `slots/BillBlock.astro` `kind="left"` → bill page | 5 | steps; ended; no data | `steps: string[] \| null`, `ended` |
| 5 | Bill page | `slots/BillBlock.astro` `kind="odds"` → bill page | 5 | estimate (§2 form); no data | `pct` (from `data/config/odds.json`), `step` |
| 5 | Homepage band ("Next week"), `/congress` | `slots/UpcomingItems.astro` → `pages/index.astro` (`home-band-slot`), `pages/congress/index.astro` (`cg-slot`) | 5 | items; no data | `items: {date, chamber, what, bill, href?}[] \| null` (source: Q-D), `heading`, `id` |
| 6 | Member timeline, a vote against a stated priority | `slots/ContextSentence.astro` → `components/VoteRow.astro` (`slotContext`) | 6 | the §2 sentence with both citations; none: **renders nothing** (§4.5); `markEmpty` shows a review marker in flag-on builds only | `context: {item, name, date, billCite, statementCite} \| null`, `markEmpty` (**drop it on release** and pass `slotContext` per row) |
| 6 | Member timeline | `slots/OutreachEntry.astro` → member page (first `tl-row`) | 6 | sent; answered; "No response"; no data | `entry: {subject, sent, status, answered?, replyHref?} \| null` (one row per outreach-table entry on release) |
| 6 | Member timeline, absence rows | `slots/AbsenceResult.astro` → `VoteRow.astro` (`slotAbsence`) | 6 | reason on record; office asked; "No response"; no data | `result: {kind:"reason",…} \| {kind:"asked",sent} \| {kind:"no_response",sent} \| null` |
| 7 | Header, every page | `slots/AccountControl.astro` → `Layout.astro` | 7 | signed out ("Sign in"); signed in (initials, "Account") | `state`, `initials`, `tag`, `current` |
| 7 | Topic pages, bill page | `slots/FollowControl.astro` → `components/TopicPage.astro` (`tpp-slot`), bill page | 7 | signed out (link to sign in); not following; following (inert) | `what: "topic" \| "bill"`, `state` |
| 7 | `/account/sign-up`, `/verify`, `/sign-in`, `/reset`, `/settings` (with delete), `/subscriptions` (gated pages) | `pages/account/<name>/[...slug].astro`; fields `slots/InertField.astro`; list `slots/SubscriptionList.astro`; notice `slots/InertNotice.astro`; paths `slots/routes.ts` | 7 | layout only (inert: no `<form>`, every action disabled) | `SubscriptionList`: `uid`, `topics`, `bills`, `states` (each `[] \| null`), `requestable: string[]` ("Request a state", §4.7) |
| 8 | `/tools` (gated page); header "My Tools" | `pages/tools/[...slug].astro`; `slots/ToolCard.astro`; names and order `slots/tools.ts` (§2 order); nav item in `Layout.astro` | 8 | entry point (start disabled) + result (filled per tool; no data) | `n`, `tool`, `result: {tool:"aisle"…} \| {tool:"quiz"…} \| {tool:"challenge"…} \| {tool:"drift"…} \| null` |
| 9 | `/methods/fact-check` (gated page); `/methods` pointer `#fact-check` | `pages/methods/fact-check/[...slug].astro` (article template); pointer in `pages/methods.astro`; index item via `SectionIndex` | 9 | the place only: title and "not written yet", no method text | none (Phase 9 writes the page after the owner approves the method) |
| 11 | Header | `components/Layout.astro` (`showStates`, the States item → `/states`; built in (a)) | 11 | the nav item | none. Nothing under `pages/ms/` or `/states` is edited |

The (a) component preview (`pages/p10-preview/[...slug].astro`) is review-only. Delete it,
and its entry in `GATED_ROUTES` and `check-flag-off.mjs`, when Phase 10 merges, or keep
it gated. It is never deployed.
