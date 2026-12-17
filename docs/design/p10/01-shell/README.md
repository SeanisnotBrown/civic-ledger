# P10 increment (a): shell, nav, tokens, components

Branch `p10-design`, worktree `../Civic-Ledger-p10`. Direction: **1 Newsroom**, picked by
the owner on 2026-12-01 (IMPLEMENTATIONv3.md §2, row "Visual direction picked").

## For the owner (two minutes)

Every page now wears the Newsroom look: a warm paper background, near-black text, serif
headlines, and one dark teal color for everything you can click. The header is new on
every page: the "Civic Ledger" name is the link home (the Home tab is gone), and the
menu reads **Members · Congress · Methodology**. The section you are in is underlined.
On a phone the header is the name plus a **Menu** button, on one row even at 320 px.
The footer says exactly what it said before.

The pages themselves are not redesigned yet: they get their turn in increments (b) to
(e). They only took the new colors and headline font, and they still read cleanly (the
accessibility check passes on every test page). A few leftovers are listed below.

Behind the switch that only review builds turn on (`PUBLIC_FUTURE_SLOTS`), and never on
the public site: a **Rankings** menu item and page title, the reserved places for
**States**, **My Tools** and **Sign in**, and a page that shows every building block.

What to open:

| | Phone (390 px) | Desktop (1440 px) |
|---|---|---|
| Homepage | [after](after-home-390.png) · [before](../00-before/before-home-390.png) | [after](after-home-1440.png) · [before](../00-before/before-home-1440.png) |
| Members (`/federal`) | [after](after-federal-390.png) · [before](../00-before/before-federal-390.png) | [after](after-federal-1440.png) · [before](../00-before/before-federal-1440.png) |
| A House member | [after](after-member-house-390.png) · [before](../00-before/before-member-house-390.png) | [after](after-member-house-1440.png) · [before](../00-before/before-member-house-1440.png) |
| `/congress` | [after](after-congress-390.png) · [before](../00-before/before-congress-390.png) | [after](after-congress-1440.png) · [before](../00-before/before-congress-1440.png) |
| A bill | [after](after-bill-390.png) · [before](../00-before/before-bill-390.png) | [after](after-bill-1440.png) · [before](../00-before/before-bill-1440.png) |
| A roll call | [after](after-roll-390.png) · [before](../00-before/before-roll-390.png) | [after](after-roll-1440.png) · [before](../00-before/before-roll-1440.png) |
| `/methods` | [after](after-methods-390.png) · [before](../00-before/before-methods-390.png) | [after](after-methods-1440.png) · [before](../00-before/before-methods-1440.png) |
| `/ms` | [after](after-ms-390.png) · [before](../00-before/before-ms-390.png) | [after](after-ms-1440.png) · [before](../00-before/before-ms-1440.png) |
| Header alone, review build (320 / 390 / 768 / 1440) | [320](flag-on-header-320.png) · [390](flag-on-header-390.png) | [768](flag-on-header-768.png) · [1440](flag-on-header-1440.png) |
| Building blocks (`/p10-preview`, review build) | [390](flag-on-p10-preview-390.png) | [1440](flag-on-p10-preview-1440.png) |

Long `after-` pages are cropped to their first 2,400 px (phone) or 1,800 px (desktop); the building-blocks page is shown whole. All PNGs are reduced to 256 colors to keep the public repository small (22 files, 1.4 MB).

**The one yes/no:** does this shell (header, menu, colors, type, building blocks) go
ahead, so increment (b), the homepage, can start?

## Pages, files, and what changed

| Page(s) | File | What changed |
|---|---|---|
| Every page | `site/src/components/Layout.astro` | New header: serif wordmark is the home link; Home tab removed; nav Members (`/federal`), Congress (`/congress`), Rankings (`/rankings`, flag only), Methodology (`/methods`) with `aria-current` and an underline; bill, roll-call and topic pages light Congress (they lit Members before); member, compare and `/pairing` pages light Members. Flag-only places for States (Phase 11), My Tools (Phase 8) and the account control (Phase 7). Phone menu is a `<details>` disclosure (works with JavaScript off). Header no longer sticky. Second font preload (Source Serif 4). Footer restyled; every line and its wording unchanged. Skip link, `#main`, the feed `<link rel="alternate">` and the title-clamp script unchanged. |
| Every page | `site/src/styles/global.css` | Newsroom tokens by job; every existing token name and the `neutral` ramp re-pointed to the light palette; one spacing scale, one type scale, two widths; h1/h2 in the serif; the shell and `ui-*` classes; a four-rule **bridge** block (below). |
| Every page | `site/public/fonts/source-serif-4-600-latin.woff2`, `OFL-sourceserif4.txt` | Self-hosted Source Serif 4 600 (21 KB, SIL OFL 1.1, licence beside it). |
| `/rankings` (flag only) | `site/src/pages/rankings/[...slug].astro` | Title in the shell, nothing else. No file in a flag-off build. |
| `/p10-preview` (flag only) | `site/src/pages/p10-preview/[...slug].astro` | Every building block with labeled sample content. No file in a flag-off build. |
| — | `site/src/components/ui/*.astro` (12) | PageTitle, SectionHead, Prose, Button, Select, SearchField, LinkRow (the action row), Stat, Section, Divider, Disclosure, FutureSlot. `LinkRow`, not `ActionRow`: `components/ActionRow.astro` is the bill-action row pinned by `test:action-rows`. |
| — | `site/src/lib/flags.ts` | The only reader of `PUBLIC_FUTURE_SLOTS`; `FUTURE_SLOTS_ON`, `showFutureSlot(phase)`, `GATED_ROUTES`, `gatedPaths()`. |
| — | `site/scripts/check-flag-off.mjs` (`npm run test:flag-off`) | Fails if any HTML or script carries `data-future-slot`, a gated route is built, or a page links to one. |
| — | `site/scripts/check-p10-contract.mjs` (`npm run test:p10-contract`), `docs/design/p10/contract-baseline.json` | Baseline from the untouched build: 15 static routes, 21 page types with 70 anchor ids, 7 feed patterns with counts, and the query parameters `/federal` (chamber, grade, party, q, sort) and `/compare` (m) read. Ids made per record are excluded by a stated pattern (bioguide-style ids, `ms-` ids, any id with a run of 3+ digits). |
| — | `site/scripts/p10-shoot.mjs` (`npm run p10:shoot`) | Screenshot tool (preview server stopped by its own PID). |
| — | `docs/design/p10/00-before/` | The "before" set for all six increments: 18 pages × 390/1440, from the untouched build. |
| — | `site/e2e/widths.spec.ts` | New (see Tests). |
| — | `.github/workflows/ci.yml`, `site/package.json`, `.gitignore`, `IMPLEMENTATIONv3.md` | Two CI steps; three scripts; `site/dist-flag-on/` ignored; the §2 pick row. |

### The bridge block (`global.css`, end of file)

Four overrides for dark-theme literals inside files this increment may not edit. Each
is deleted by the increment that redesigns its page, with the literal it covers:

1. `#member-list .mc`: `/federal` metric figures were near-white text → ink. (c)
2. `border-[rgba(233,233,237,0.16|0.28)]`: `/federal` and `/compare` control borders → `rule-strong`. (c)
3. `bg-[rgba(230,230,230,0.15)]`: selected chip ground → teal tint. (c)
4. `bg-[rgba(233,233,237,0.35)]`: `/compare` threshold tick → secondary ink. (c)

### Leftovers on pages not yet redesigned (no edit allowed in (a))

- **Pastel hex literals for dark ground**, hard-coded in page files: grade and party dots
  and chart bars (`/federal` histogram and band chips, member grade card and dot strip,
  `/methods` grade bars, homepage party dots, `PartySideGraph`, `/compare`), and the
  roll-call page's **green / red / gold position dots** (`/v/`). They read, but look
  washed out on the light canvas, and the roll-call dots still use color for position.
  Fixed in (b), (c), (d) and (e) with their pages. The `DotStrip` focus line on member
  pages is near-white (`#ebebeb`) and nearly invisible: (c).
- **Small uppercase labels now in the serif** where a page used an `h2` for a label
  (e.g. `/federal`'s "Attendance, every graded member"): the global h1/h2 serif rule.
  The pages own those sizes until their increments.
- **`/ms` House bar** on the chamber split is `#e6e6e6` on the cream canvas (faint). The
  count is printed beside it and in its legend, and axe passes, so `/ms` stays readable
  without editing its files (P10-Q4). Phase 11 owns any change.
- **Legacy page sizes** (11–12 px metadata, 28 px filter buttons) stay until their
  increments (AES-04, AES-05 below).

### The `/federal` capture quirk, and its fix

`/federal`'s rows use `content-visibility: auto`, so Chromium does not paint a row until
it is on screen. A full-page capture therefore showed blank rows below the first screen.
**The `00-before` `/federal` captures (390 and 1440) have that gap**: the rows below the
first screen are empty. They were taken from the untouched build, which is gone, so they
are kept as they are. `p10-shoot.mjs` now scrolls each page to the bottom and back and
sets the viewport to the capture height before the picture, so every row inside the
crop is drawn; the `after-` set uses it.

## Four-width result

Flag off (`npx playwright test e2e/widths.spec.ts`, and a one-off sweep of every page
in the `00-before` list):

| Page | 320 | 390 | 768 | 1440 |
|---|---|---|---|---|
| Every fixture page in `site/e2e/fixtures.ts` except `/compare` (home, `/congress`, `/federal`, `/topics`, both topic pages, `/states`, House, Senate and delegate member pages, a roll call, a bill, `/methods`, `/corrections`, `/privacy`, `/pairing`, `/ms` and its member, roll-call and bill pages) and the 404 page | pass | pass | pass | pass |
| `/compare?m=A000055&m=A000382` (two members) | **overflows** (337 px wide: the two member cards sit side by side) | pass | pass | pass |
| Header bar, one row | pass | pass | pass | pass |

`/compare` is left out of the widths spec and goes to increment (c), which owns that page.

Flag on (review build, `dist-flag-on`): the header holds on one row at 320, 390, 768 and
1440 px with Rankings, States, My Tools and the account place all shown (the widths
spec's header test, run against the flag-on build; see the header screenshots).

## Every new or changed visible string (proposals)

| Where | String | Public? |
|---|---|---|
| Header, phone | "Menu" | yes |
| Header | "Congress" (new nav item; the label is ruling 6's) | yes |
| Header | "Home" tab removed (the wordmark is the link home) | yes |
| Header | "Rankings" (ruling 6) | flag only |
| Header | "States", "My Tools", "Sign in" (placeholders until Phases 11, 8, 7 ratify them) | flag only |
| `/rankings` | "Rankings"; page title "Rankings — Civic Ledger" | flag only |
| `/p10-preview` | Page title "Component preview (sample content) — Civic Ledger"; "Review page · sample content only · not part of the public site"; "Page title · sample"; "Sample page title in the serif"; the sample lead, prose, notes and labels ("Section head", "Links and buttons", "Primary", "Secondary", "Selected", "Not selected", "Link treatment", "Select and search", "Sample select", "Pick an option…", "Option one", "Option two", "Sample search", "Type a name", "Action row", "First/Second/Third sample link" and notes, "Statistic block", "00%" and its sample sentences, "Dividers", "Disclosure", two sample questions and answers, "Reserved slot", "Reserved · sample") | flag only |

No footer line, page heading, or ratified wording changed. The banned-words check passes.

## Tests

- **No existing test was edited.** No selector changed; every hook the tests use is
  untouched (`#state-pick`, `[data-reps-panels]`, `#member-list`, `#mb-compare`,
  `button[data-act]`, `[data-activity-list]`, `[data-clamp]`, `[data-grade-label]`,
  `[data-chip]`).
- **New `site/e2e/widths.spec.ts`:** no sideways scroll at 320, 390, 768, 1440 px on every
  fixture page except `/compare` (below) plus the 404 page; the header bar is one row
  (≤ 72 px tall, within the viewport) at all four widths; the wordmark links home and
  there is no Home tab; the active item (`aria-current`) is right on eight pages; the
  phone menu opens and lists Members, Congress, Methodology.
- **New checks:** `npm run test:flag-off`, `npm run test:p10-contract`, in CI after the
  Lighthouse step. Because they sit after Lighthouse, **a Lighthouse failure in CI hides
  their result** (the job stops first).
- **The local gate script `data/raw/gates.ps1`** (main worktree, gitignored, not edited
  here) needs the same two lines: `npm run test:flag-off` and `npm run test:p10-contract`.

## AES-01 to AES-07

| Item | Result in (a) |
|---|---|
| **AES-01 Title hierarchy** | **Done in the shell and the building blocks; pages follow in (b)–(e).** One scale: page title 32 px phone / 44 px desktop, section head 24 / 28, lead 18, body 16, secondary sentences 14, metadata 13 (tokens in `global.css`; `PageTitle`, `SectionHead`). Small uppercase is used only for metadata labels in the new components. Every page's h1/h2 is now in the serif; each page keeps its own sizes until its increment. |
| **AES-02 Fewer panels** | **Shell and building blocks done**: the header, footer and every component use rules and spacing, not boxed cards (the one outline is the reserved-slot marker, flag only). Pages keep their panels until (b) and (c). |
| **AES-03 One job per color** (minus lavender) | **Done in the tokens**: interaction teal; grades green→brown, never red or blue; party D/R/I; outcomes and vote positions ink only (owner, 2026-12-01). No purple. The old `pos-*` names now hold ink and warm grays. **Leftover:** page files with hard-coded colors (grade/party dots, chart bars, the roll-call page's green/red position dots) keep them until (b)–(d). |
| **AES-04 Readable secondary text** | **Done for color**: every secondary text shade is ≥ 5.17:1 on canvas (the workhorse `neutral-500` is 6.94:1). Sizes in the new components are 13–14 px minimum. Pages still set 10–12 px in places until (c)–(e). |
| **AES-05 Buttons vs selections vs links** | **Done in the building blocks**: primary (teal fill), secondary (outline), selected (teal fill, `aria-pressed`), link (underline); 44 px tall. Nav items, the phone menu button and footer links are 44 px targets. Page controls (28 px filter chips on `/federal`) are (c)'s. |
| **AES-06 Wordmark + active nav** | **Done**: serif wordmark (21 px phone, 24 px desktop) is the home link; the active item has a 3 px teal underline (desktop) or a teal bar and tint (phone menu) plus `aria-current`; the phone header is one row at 320 px (wordmark + Menu, plus the account place when the flag is on). |
| **AES-07 Reading widths + spacing** | **Done in the tokens and building blocks**: prose measure 68 ch (`Prose`, `Section width="prose"`), page width 1180 px for tables and charts, one spacing scale (4, 8, 12, 16, 24, 32, 48, 64 px). Pages adopt them in their increments. |

## Acceptance (flag-off build, from the worktree root)

Run 2026-12-01, 12:00–13:12, on a fresh flag-off build of this commit's site code.

| # | Item | Result |
|---|---|---|
| 1 | `uv run ruff check .` | **Pass** (all checks passed) |
| 2 | `cd site && npm run build` | **Pass**: 13,193 pages, the same count as the untouched build |
| 3 | `uv run checks` | **Pass**: banned words, symmetry, classification (3,535 rolls), integrity (10/10 House, 10/10 Senate rolls verified against the official XML), ms; "ALL CHECKS PASSED" (21 min) |
| 4 | `test:links`, `file-count`, `metrics-sections`, `grade-labels`, `feed-ids`, `action-rows`, `motions`, `priorities`, `senate-notice`, `ms-date`, `flag-off`, `p10-contract` | **All 12 pass** (file count 16,571, 3,429 under the limit; contract: 15 routes, 21 page types, 70 anchors, 7 feed patterns, query parameters present) |
| 5 | `npx playwright test` (axe + 380 px on every fixture page, plus the widths spec) | **Pass**: 169 passed, 1 skipped (an existing data-dependent `test.skip`) |
| 6 | `npm run test:lighthouse` | **Pass**, bar unchanged at 0.90. Measured locally with the new font: performance 1.00 on every listed page except `/federal` (0.90 / 0.91 / 0.92 over three runs, median 0.91: **the thinnest margin**); accessibility 1.00 everywhere except `/federal` and `/methods` (0.96). `/` and the member page `/m/A000055/1`, the two pages that used to sit on the bar, score 1.00 / 1.00. |
| 7 | `uv run pytest -q` on the five site-reading test files | **Pass**: 176 passed, 1 skipped (18 min) |
| 8 | Flag-on build into `site/dist-flag-on` | **Pass**: 13,195 pages (adds `/rankings`, `/p10-preview`); Rankings, States, My Tools and the account place show in the header; `test:flag-off` pointed at it **fails** (exit 1, 26,392 findings), as required |
| 9 | Header holds at 320, 390, 768, 1440 px | **Pass**, flag off (widths spec in item 5) and flag on (the same header test run against a preview of `dist-flag-on`) |

## Stopped on / open for the owner

- **The account icon reads as a bell at 320 px** (flag only; the person mark is drawn
  with two CSS gradients and the head merges into the shoulders). Proposal, not decided:
  (1) draw the person with a 2 px gap between head and shoulders; or (2) show the word
  "Sign in" at every width and drop the mark (costs about 50 px on a 320 px phone, still
  one row). Either way the wording is a placeholder until Phase 7.
- Nothing else stopped this increment. No `/ms` file was edited, and `/ms` reads cleanly.
