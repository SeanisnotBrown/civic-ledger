# WP-3 Masthead status and hero (A and B): status note

Branch `v4-wp3-hero`, cut from `redesign-v4` after WP-1, WP-2 and WP-5. Worktree
`../Civic-Ledger-v4-wp3`. Session 2026-12-17. PR into `redesign-v4` (never master).

## What shipped

**A. Status strip** (`components/home/StatusStrip.astro`). The reader's date (set in the
browser, hidden with JavaScript off); "House last recorded vote Dec 15" and "Senate last
recorded vote Dec 16", each linking the roll call; WP-5's `convenedLine()` ("House met
Dec 17, convened 9:00 a.m. ET", linked to the Clerk's floor log); "Record updated Dec 16,
2026"; the Senate outage line when `getSenateOutage()` is set. No LIVE, no "in session".
Phone: one flowing paragraph. From 768: one row.

**R-LEAD** (`lib/v4/stories.ts`, pure `selectLeadStories()` plus the `leadStories()`
loader). Window: 7 days ending on the record date, widened to 14 if fewer than 4 stories.
Tiers, first that applies: 1 became law; 2 veto or veto-override vote; 3 presented to the
President, or both chambers cleared it (`CLEARED_LINES`); 4 failed on a measure-resolving
roll call; 5 passed on one; 6 nomination. One story per measure, at its highest tier;
newest first, then bill id. At most 6 slides and 2 nominations. Outcomes come from WP-2's
`rollOutcome()` / `thresholdSentence()`; counts never pick a winner. Today (Dec 10-16, 18
qualified): H.R. 1520 and the Muhammad Ali American Boxing Revival Act became law; three
Senate bills passed both chambers by unanimous consent; H.Res. 1696 failed in the House.

**B. Hero** (`components/home/Hero.astro`, `styles/pages/home-hero.css`). Full-bleed navy
band, crossfade carousel: 8 s rotation; pause button; pause on hover, focus and hidden
tab; arrow keys; swipe; rail of numbered stories with a progress line. Reduced motion:
starts paused, no animation. JavaScript off: every slide stacked, no controls. Three slide
kinds: **portrait** (sponsor's 450x550 official portrait), **landscape** (from
`data/media/images.json`, empty today), **type-only** (figures as the graphic). The first
slide's image is the only eager one (`fetchpriority="high"`). "How these stories are
chosen" opens the rule in place, rendered from the same constants the code uses.

**Media.** `ingest/photos.py --size 450x550` fetched 618 of 640 portraits (22 not
published upstream, 0 failed) into `site/public/photos/450/` and wrote
`data/media/portraits.json` (file, width, height, sha256, source, licence, credit). It also
fixed `__main__`, which ignored `--size`. No 225 file changed. `test:media`
(`scripts/check-media.mjs`) checks both manifests against the files and the built hero.

## Checks (2026-12-17)

- `npm run build`: 13369 pages, exit 0.
- `test:*` (18 run, all exit 0; `test:lighthouse` not run, per the brief):
  `test:media OK: 0 landscape photograph(s) and 0 file(s) under public/media; 618
  portrait(s) ... match 618 file(s) ...; homepage hero: 6 slide(s), 6 image(s), each from a
  manifest with credit and licence, one eager; every slide links its official record;
  self-test caught 14 of 14.` `test:search` and `test:ai-labels` print PENDING (WP-10, WP-12).
- `uv run ruff check .`: All checks passed.
- `uv run checks`: ALL CHECKS PASSED (banned-words, symmetry, classification, integrity
  10/10 House and 10/10 Senate cross-checks, ms).
- `npx playwright test`: 423 passed, 9 failed, 1 skipped. The 9 failures:
  - 6 are in `home.spec.ts`, red until WP-4 rewrites it, as expected.
  - 3 are in `mobile.spec.ts`: a timeout and `write UNKNOWN` under load, on a different
    set of pages each run. Run alone, `mobile.spec.ts` gives 25 passed.
  - `hero.spec.ts` and `a11y.spec.ts` pass.
- Run note: port 4321 was held by a server this session did not start, serving another
  build. The suite was run with a temporary config pointed at this worktree's preview
  (4339). That config is not committed.
- No pytest file covers `ingest/photos.py`, and `tests/` is not WP-3's.

Fixed from the first Playwright run:
- axe failed the slide-1 contrast because the text faded in on load. The entrance
  animation now runs only on a slide change.
- axe failed the credit link, told apart by colour only. Links inside a sentence are now
  underlined.

Phone fold, measured: at 375x812 the hero ends at 683 px and the next section starts
about 707 px (limit 732: 812 minus the 56 px bottom bar minus 24). At 320x640 the hero runs
past the fold.

## New visible strings

- Strip: "last recorded vote {date}", "Record updated {date}".
- Headline phrases (`EVENT_PHRASES`): "{t} becomes law", "{t} passes both chambers",
  "{t} fails in {c} vote", "{t} is agreed to in {c}", "{c} confirms nomination {t}", plus
  veto, override, concur and conference variants.
- Outcome labels: "Became law", "Passed both chambers", "Vetoed".
- Slide: "Official action:" + the quoted official action; "Signed by President."; "No
  recorded vote: there is no roll call for this step."; "Sponsor"; "Official portrait:
  U.S. Government Publishing Office. Public domain. Source: unitedstates/images"; "Full
  record"; "Official record: {Clerk of the House | U.S. Senate | congress.gov}".
- Rule: "How these stories are chosen"; "By a fixed rule, from the official record of
  {from} to {to}. Each measure appears once, under the first of these that applies, and
  newest first within each:"; tier names; "At most 6 stories and 2 nominations."
- Empty state: "No measure was resolved on the floor of the House or Senate in the {n} days
  of the record ending {date}."
- Accessible names: "Lead stories", "Pause rotation", "Resume rotation", "Previous story",
  "Next story".

## Images

All 618 are official member portraits from the U.S. Government Publishing Office, public
domain, via the unitedstates/images project. Today's hero uses 5: C001039 (twice),
J000311, P000595, B001299, L000575. No landscape photograph, and so no type-only slide
today: every lead story has a sponsor portrait. No AI, stock or press image.

## Exceptions to owned paths

- `owner-questions-2026-12-17.md`: Part 5 (WP3-1 to WP3-4), as the rules require.
- `docs/design/v4/status/WP-3.md` and `docs/design/v4/wp-3/` (35 screenshots), per §7.1.

## Requests to other owners

- **WP-13**: put the rule at `/methods#lead-stories`, rendered from `LEAD_TIERS`,
  `CLEARED_LINES`, `EVENT_PHRASES` and `LEAD_NOT_USED` in `lib/v4/stories.ts`.
- **WP-14**: add `ingest photos --size 450x550` to the nightly; wire `test:media` into CI;
  `photos.py` has no tests.
- **WP-12**: wrap the hero's AI text in `AiText` once it exists (today there is none).
- **WP-1**: `contracts.ts` `Story` is extended locally as `LeadStory`; fold it in if useful.
- **WP-4**: `recentChamberActivity` in `data.ts` still references `sharePct`.

## Not done, and flags

- Landscape photographs (OQ-1): the manifest and the slide kind exist; there are no images.
- No AVIF or WebP copies: there is no image library, and adding one would be a new dependency.
- The portraits add 96 MB to the repository and the deploy.
- Lighthouse not run (the brief said not to). WP-14 owns the 0.90 / CLS gate.
