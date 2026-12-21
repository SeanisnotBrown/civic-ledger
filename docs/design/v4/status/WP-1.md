# WP-1 Foundation: status note

Branch `v4-wp1-foundation`, cut from `redesign-v4` at `ab3132c1a`. Worktree
`../Civic-Ledger-v4-wp1`. Session 2026-12-17. PR into `redesign-v4` (never master).

## What shipped

**Tokens and styles** (`site/src/styles/`). `global.css` is now only the ordered list of
imports; its 2,020 lines moved, verbatim, into:

| File | Holds | Owner after merge |
|---|---|---|
| `tokens.css` | §4 palette light and dark (media query and `:root[data-theme]`), party, grade, outcome colours; every P10 token name (`--color-*`, Tailwind `neutral-*`) re-pointed at them; spacing, type, width, motion scales | WP-1 |
| `base.css` | Source Sans 3 and Source Serif 4 `@font-face`; element defaults; 2 px focus ring; tabular figures; anchor offset under the sticky header; reduced motion | WP-1 |
| `shell.css` | masthead, menus, bottom navigation, footer | WP-1 |
| `ui.css` | the `components/ui/` primitives (P10 rules plus the article template, restyled: 2 px corners, §4.5 type roles, sans figures) and the new primitives | WP-1 |
| `pages/congress.css` | the P10 action-row rules (`.cl-act`, used by `ActivityItem` on `/congress`), verbatim | WP-4 |
| `pages/reference.css` | the P10 corrections and methodology rules, verbatim | WP-13 |
| `pages/slots.css` | the P10 flag-only slot, rankings and preview rules, verbatim | unlisted, so WP-14 |
| `pages/home-legacy.css` | the P10 homepage rules (`.home-*`, evidence demo `.ev-*`), verbatim, now unused | unlisted, so WP-14 (remove once proven unused) |
| `pages/<family>.css` x13 | one-line placeholders: home-hero (WP-3), home-feed (WP-4), schedule (WP-5), reps (WP-6), politicians (WP-7), profile (WP-8), bill and vote (WP-9), search, votes, topics (WP-10), accountability (WP-11), ai-text (WP-12) | named in each file |
| `bridge.css` | two shell-caused fixes inside files WP-1 does not own, each naming its owner (below) | WP-1 |

Every existing page takes the new palette in both themes through the re-pointed tokens;
no page-level layout was rewritten, and no file under `site/src/pages/ms/` changed.

**Fonts** (`site/public/fonts/`): `source-sans-3-latin.woff2` (28.9 KB) and
`source-sans-3-latin-ext.woff2` (60.1 KB), variable 400-700, from Google Fonts' build of
Adobe's Source Sans 3 (headers checked: `wOF2`); licence `OFL-sourcesans3.txt` (SIL OFL
1.1, from adobe-fonts/source-sans). Preloads: Source Sans 3 Latin and Source Serif 4
(two, §4.5). The Inter preload and `@font-face` are gone; Inter's files stay on disk for
WP-14.

**Shell** (`components/Layout.astro`, `components/shell/`): `Header.astro` (sticky navy
masthead with an accent ledger rule; 52 px phone, 64 px from 768 px, 48 px in view after
80 px of scroll, done with a transform so nothing below moves), `BottomNav.astro` (Today,
Congress, Politicians, Search, under 768 px, page reserves its height), `Footer.astro`
(navy; the P10 date lines word for word; sections and secondary links), `Mark.astro`
(the ledger mark). Navigation is defined once in `lib/v4/nav.ts` (S-14). The phone menu
is a `<details>` disclosure: every destination works with JavaScript off. Flag-only
hooks kept for the frozen flag-on suite (`.shell-wide [data-future-slot]`, the account
control). Mount points in their owners' folders: `components/search/HeaderSearch.astro`
(WP-10; a GET form to `/search`, shown from 1280 px) and
`components/reps/HeaderReps.astro` (WP-6; a link to `/#your-representatives`).

**Primitives** (`components/ui/`): `MetaLabel`, `OutcomeMark` (five shapes, colour, and
a printed label; never colour alone), `Tally` (the T-2 line plus an optional ink-and-
pattern bar), `Tooltip` (a `<details>` toggletip). `Badge.astro` restyled (squared, no
pill).

**Homepage**: `pages/index.astro` is the A-H composition of eight stubs in
`components/home/` (StatusStrip, Hero: WP-3; Scoreboard, WhatJustHappened,
RecentHistory: WP-4; WhatsNext: WP-5; YourReps: WP-6; AccountabilitySpotlight: WP-11),
each rendering nothing. A production build of this branch shows the header, an empty
homepage body and the footer (copilot call; why WP-1 merges into `redesign-v4` only).

**Route shells**, each with a truthful one-line state, passed to their owners:
`/search` (WP-10; finds members by name through `/federal?q=`, works without
JavaScript), `/votes` (WP-10), `/accountability` (WP-11), `/congress/upcoming` (WP-5;
the §3.2 E empty state with the two official links of §3.3).

**Contracts and stubs** (`lib/v4/`): `contracts.ts` (`Outcome`, `Story`,
`ScheduleItem`, `AiTextRecord`, `SearchEntry`), `nav.ts`, `theme.ts` (system theme;
toggle contract for WP-6; stores nothing); stubs returning nothing: `outcome.ts` (WP-2),
`aitext.ts` and `disclosure.ts` (WP-12), `schedule.ts` (WP-5), `myreps.ts` (WP-6);
`components/ai/AiText.astro` stub (WP-12).

**Tooling and gates** (§8):
- `test:contract` (`scripts/check-contract.mjs`) with `docs/design/v4/contract-baseline.json`
  = the P10 baseline + `/search`, `/votes`, `/accountability`, `/congress/upcoming` +
  `/search?q` + the 26 registered npm script names. `test:p10-contract` is an alias (CI
  calls that name). Three homepage anchors are retired through `retired_anchors`, printed
  on every run: `/#state-pick` -> `/#your-representatives` (WP-6), `/#week-h` ->
  `/#what-just-happened` (WP-4), `/#stats-h` -> `/methods#floor-votes`. The P10 file and
  `check-p10-contract.mjs` are left in place.
- Registered names `test:outcomes` (WP-2), `test:media` (WP-3), `test:schedule` (WP-5),
  `test:search` (WP-10), `test:ai-labels` (WP-12): each runs its owner's script once it
  exists; until then it prints **PENDING ... Nothing was checked** and exits 0, and
  `test:contract` lists every pending one on every run. They are not passes.
- `test:flag-off`: adds no `data-dev-fixture` in a production build; `/accountability`
  built and not gated; `/rankings` still gated.
- `e2e/widths.spec.ts`: widths 320, 375, 430, 768, 1024, 1440, 1920; new navigation,
  active states, the six destinations resolve, phone menu, bottom navigation, sticky and
  compact header. `e2e/a11y.spec.ts`: tags `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`,
  every page in light and dark. `e2e/fixtures.ts`: the four new routes join `PAGES`.
  `e2e/lighthouse-fixes.spec.ts`: see "Changed tests" below.
- `lighthouserc.cjs`: 14 URLs (adds `/congress`, `/congress/upcoming`, `/votes`,
  `/accountability`, `/search`); `assertMatrix`: performance and accessibility >= 0.90
  everywhere (unchanged), CLS <= 0.1 everywhere (error), LCP <= 2,500 ms on `/` (error)
  and elsewhere (warn), TBT <= 200 ms (warn).
- `npm run v4:shoot -- --wp <n>` (`scripts/v4-shoot.mjs`).
- `docs/design/v4/tokens-contrast.md`: 60 pairs, both themes, **no failing pair**.

## Checks

Run on this branch, 2026-12-17, in the order of §7.1 rule 9 (each pass/fail line as printed).

| Check | Result |
|---|---|
| `uv run ruff check .` | `All checks passed!` |
| `cd site && npm run build` | completes; 13,369 pages built |
| `uv run checks` | `ALL CHECKS PASSED` (classification, integrity, ms), exit 0 |
| `npx playwright test` | `394 passed`, `6 failed`, `1 skipped`: the 6 are all `e2e/home.spec.ts` (WP-4's file, asserting the P10 homepage OD-1 removes; see "Not done") |
| `npm run test:lighthouse` | `Checking assertions against 14 URL(s), 42 total run(s)` then `All results processed!`, exit 0, no assertion failed or warned |
| full pytest line from `ci.yml` (`CI=true GITHUB_ACTIONS=true`) | `1542 passed, 16 skipped in 1286.89s`; `Required test coverage of 100% reached. Total coverage: 100.00%`; exit 0. Run because `docs/design/v4/` (outside `site/`) changed |

`test:*` (each `npm run -s test:<name>`; last line):

```
test:links (exit 0): source-link check OK — 7335 vote+bill pages each cite their source_url; 38974 tracked bill(s) with no recorded vote correctly have no page (SD-33 3(c)); 83390 topic-page row(s) across 1008 topic page(s) and 74047 bill entry/entries across 2731 feed(s) link by the same rule.
test:file-count (exit 0): file-count check OK — 16787 files, 3213 under the limit.
test:metrics-sections (exit 0): metrics-sections check OK — 10 metrics and 5 rankings, each with exactly one section.
test:grade-labels (exit 0): grade-labels check OK — 5 page(s) scanned; every rendered grade label is a ratified string (6 allowed).
test:feed-ids (exit 0): OK: 100991 entries across 2731 feed(s), no duplicate ids.
test:action-rows (exit 0): OK: 22670 action rows across 1082 timeline(s) of 1083 bill page(s), no action rendered twice; 10 row(s) carry the repeat note.
test:motions (exit 0): OK
test:priorities (exit 0): check-priorities: OK (640 member pages; 0 with a list, 640 showing the Q-B empty state)
test:senate-notice (exit 0): senate-notice: no notice file, no line on any checked page.
test:ms-date (exit 0): ms-date: Mississippi data last updated Aug 12, 2026. (3 Mississippi page(s) checked)
test:flag-off (exit 0): test:flag-off OK: 13376 HTML/script files, no future slot, no dev fixture, /accountability public, no gated route (/rankings, /p10-preview, /account/sign-up, /account/verify, /account/sign-in, /account/reset, /account/settings, /account/subscriptions, /tools, /methods/fact-check), no link to one
test:contract (exit 0): test:contract OK: 19 static routes, 25 page types, 76 anchors (3 retired), 7 feed patterns, 3 query-parameter pages, 26 npm script names
test:p10-contract (exit 0): test:contract OK: 19 static routes, 25 page types, 76 anchors (3 retired), 7 feed patterns, 3 query-parameter pages, 26 npm script names
test:outcomes (exit 0): test:outcomes: PENDING. scripts/check-outcomes.mjs is not built yet (owner WP-2). Nothing was checked.
test:media (exit 0): test:media: PENDING. scripts/check-media.mjs is not built yet (owner WP-3). Nothing was checked.
test:schedule (exit 0): test:schedule: PENDING. scripts/check-schedule.mjs is not built yet (owner WP-5). Nothing was checked.
test:search (exit 0): test:search: PENDING. scripts/check-search.mjs is not built yet (owner WP-10). Nothing was checked.
test:ai-labels (exit 0): test:ai-labels: PENDING. scripts/check-ai-labels.mjs is not built yet (owner WP-12). Nothing was checked.
```

The five `PENDING` lines are registrations, not passes: nothing was checked.

## New visible copy (non-evaluative; for the owner to read)

- Navigation (owner's labels, S-14): Today, Congress, Politicians, Votes & Bills,
  Accountability, Search; "Find my representatives"; "Menu".
- Footer: headings "Sections", "About the record"; links "Methodology", "Data sources",
  "Corrections", "Privacy", "Activity feed (Atom)". Date lines unchanged.
- Bottom navigation: Today, Congress, Politicians, Search. Header search placeholder
  "Search".
- `/search`: "Search", "Search here finds members of Congress by name.", field label
  "Name of a senator or representative", button "Search", "Votes and bills are listed by
  date on Congress and by subject on Topics."
- `/votes`: "Votes & Bills", "Every recorded vote, and every bill that reached one, has
  its own page. They are listed by date on Congress and by subject on Topics."
- `/accountability`: "Accountability", "Each measure Civic Ledger publishes for members
  of Congress, and how it is calculated, is on the methodology page. Each member's own
  figures are on their page under Politicians."
- `/congress/upcoming`: "Upcoming in Congress", the §3.2 E sentence verbatim ("Civic
  Ledger does not carry the House and Senate schedules yet. The chambers publish them
  here:"), "House floor, this week" (Clerk of the House), "Senate floor activity" (U.S.
  Senate).
- Tally words (T-2): "Yes", "No", "Present", "Not voting".
- Homepage: title "Civic Ledger"; a visually hidden H1 "Civic Ledger".
- Removed from the homepage by owner direction: the headline and intro (S-09), the state
  picker (S-10), the evidence demo (S-11), the In Congress band (S-12), the 97% statistic
  and the dataset line (S-13).

## Paths edited outside WP-1's "Owns" list, and why

Every one below is a file WP-1's Scope or Done line requires but the Owns line does not
list. Each is new (no existing file outside the list was edited), holds a stub or a
shell only, and passes to the owner named after merge.

- `site/src/components/home/*.astro` (8 stubs): Scope, "`index.astro` rewritten as a
  composition of eight section components (stubs that render nothing)". Owners WP-3,
  WP-4, WP-5, WP-6, WP-11.
- `site/src/lib/v4/outcome.ts`, `aitext.ts`, `schedule.ts`, `disclosure.ts`,
  `myreps.ts`; `site/src/components/ai/AiText.astro`: Scope, "stub modules ...
  returning nothing until their owners replace them". Owners WP-2, WP-12, WP-5, WP-12,
  WP-6, WP-12.
- `site/src/components/search/HeaderSearch.astro` (WP-10) and
  `site/src/components/reps/HeaderReps.astro` (WP-6): Scope, "search field shell" and
  "Find my representatives mount point". Put in the owners' folders so neither has to
  edit `shell/`.
- `site/src/pages/search/index.astro` (WP-10): Scope, "`/search` page shell with a
  no-script fallback".
- `site/src/pages/votes/index.astro` (WP-10), `site/src/pages/accountability/index.astro`
  (WP-11), `site/src/pages/congress/upcoming.astro` (WP-5): Done, "the navigation's six
  destinations resolve (new routes exist as shells with a truthful one-line state)".
  `/congress/upcoming` is not one of the six; §8.4 puts it in the Lighthouse URL list
  (`lighthouserc.cjs`, WP-1's), so it must exist for that gate to run. Nothing links to
  it yet. WP-5 replaces it.
- `docs/design/v4/status/WP-1.md` (this note) and `docs/design/v4/wp-1/` (screenshots):
  required by §7.1 rules 10 and 11.
- Not edited: `site/e2e/home.spec.ts` (WP-4), see "Not done".
## Changed tests (each assertion replaced by the new truth, none dropped silently)

- `widths.spec.ts`: P10 nav labels replaced by the S-14 ones; "hero, demo and band fit"
  (P10 homepage parts that no longer exist) replaced by "bottom navigation and homepage
  sections" (every `[data-home-section]` that renders fits the viewport; the bottom bar
  shows under 768 px and the page reserves its height).
- `lighthouse-fixes.spec.ts`: the two homepage state-picker tests now assert the
  invariants for any delegation list on `/` (inside section F; hidden until a pick; all
  shown with JavaScript off). Until WP-6 ships section F there is no list and they hold
  trivially. "Picking TX shows exactly TX" moved to WP-6 (request below).
- `a11y.spec.ts`: more tags, both themes. No page removed.

## Requests to other owners

- **WP-4: `site/e2e/home.spec.ts` fails by design on this branch (6 tests).** It asserts
  the P10 homepage that OD-1 removes (intro, `#state-pick`, evidence demo, the In
  Congress band, the 97% statistic). WP-1 did not edit it (WP-4 owns it). Rewrite it for
  the A-H order (`[data-home-section]`, A to H) and sections C, D and H; keep one
  assertion that the intro, the lead picker, the demo and the 97% line are absent
  (S-09 to S-13). Section D's root carries `id="what-just-happened"`, the replacement for
  the retired `#week-h`. The `/congress` breadcrumb reads "Home"; the nav now says
  "Today".
- **WP-6:** section F's root carries `id="your-representatives"` (the header and phone
  menu link to `/#your-representatives`; it dangles until then) and
  `data-home-section="F"`. Move the "pick TX shows exactly TX" behavior into
  `reps.spec.ts`. Fill `components/reps/HeaderReps.astro` (keep the link as the no-script
  path) and the toggle half of `lib/v4/theme.ts` (`data-theme` on `<html>`;
  tokens.css already honours it). The P10 rule hiding `[data-reps-panels] > [data-state]`
  before paint is in `styles/pages/home-legacy.css`; copy what you need into `reps.css`.
- **WP-3:** if `data/quality/senate-outage.json` ever exists, `test:senate-notice` wants
  the line twice on `/` (footer and the P10 "Dataset last updated" spot, now gone). The
  footer still prints it; the status strip should carry the second one, or the check
  changes in the same commit. Section A/B roots: `data-home-section="A"` / `"B"`.
- **WP-7:** move the `#mb-compare` lift from `styles/bridge.css` into `politicians.css`
  (the phone bottom navigation covered the pinned compare link; drilldown test caught
  it). Page title "Members explorer" vs nav label "Politicians".
- **WP-8:** member breadcrumb reads "Members"; the nav says "Politicians".
- **WP-9:** `v/[roll].astro` `POS_HEX` and `charts/SplitBar.astro` use P10 warm-gray
  literals that do not follow dark mode (they pass axe, but read heavy on the dark
  canvas); use tokens. Bill and roll-call breadcrumbs read "Congress"; these pages now
  light "Votes & Bills".
- **WP-13:** move the `.mx-index-wide` sticky offset from `bridge.css` into
  `reference.css`. The 404 says "the Members" (kept verbatim because
  `reference.spec.ts:147`, yours, pins it); change both to "Politicians" in one commit.
- **WP-2, WP-3, WP-5, WP-10, WP-12:** your `test:*` names are registered and print
  PENDING until `scripts/check-<name>.mjs` exists; creating the file switches them on,
  no `package.json` edit needed.
- **WP-14:** wire `test:contract`, the five new `test:*` and the flag-on suite into CI;
  remove `styles/pages/home-legacy.css`, `components/home/EvidenceDemo.astro` and the
  Inter font files once proven unused; final contract baseline (WP-1 did not pin new
  anchors on existing pages, e.g. `/topics#subjects-*`).

## Not done

- `site/e2e/home.spec.ts` is red (6 tests) by design until WP-4 rewrites it; see the
  WP-4 request. This branch is not master-ready, which is why it merges into
  `redesign-v4`.
- The homepage body is empty in a production build: the eight sections are stubs for
  WP-3 to WP-6 and WP-11.
- `/#your-representatives` (header, phone menu) and `/#what-just-happened` are
  dangling until WP-6 and WP-4 build those sections; `test:contract` prints both as
  "replacement not built yet" on every run.
- From 1280 px on `/search`, no navigation item is marked current: the Search item is
  replaced there by the search field. A visual current state for the field is WP-10's
  call.
- No theme toggle (WP-6), no AI text (WP-12), no outcome marks in use yet (WP-2).
