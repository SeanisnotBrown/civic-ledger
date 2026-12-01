# P10 increment (a), Part 1: three visual directions

Proposals only. No site code changed. Every hex value, font, and new string here is
the builder's proposal for the owner's pick (IMPLEMENTATIONv3.md §2, ruling 8).

## For the owner (two minutes)

Three looks for the whole site. Each mock shows the same things: the header, the
homepage top with the illustration, one In Congress row, Robert B. Aderholt's member
header and directory row (picked by the test fixtures, not by hand), the grade,
party and outcome labels, the buttons, and a paragraph of text.

| | Phone (390 px) | Desktop (1440 px) |
|---|---|---|
| **1 Newsroom.** Light, warm paper, serif headlines, dark teal for everything you can click. | [phone](directions/1-newsroom/1-newsroom-390.png) | [desktop](directions/1-newsroom/1-newsroom-1440.png) |
| **2 Civic White.** White page, black buttons, gray bands, one plain typeface. Closest to opensecrets.org. | [phone](directions/2-civic-white/2-civic-white-390.png) | [desktop](directions/2-civic-white/2-civic-white-1440.png) |
| **3 Graphite Ledger.** Dark, like today, with stronger headings and typewriter-style numbers. | [phone](directions/3-graphite-ledger/3-graphite-ledger-390.png) | [desktop](directions/3-graphite-ledger/3-graphite-ledger-1440.png) |

Open a mock in a browser: `directions/<n>-<name>/index.html` (resize the window to see the phone layout).

The rules are the same in all three:
- Each color has one job. Grade colors run green to brown and never use red or
  blue, so a grade never looks like a party. Party colors are used only for party.
- "Passed", "Failed" and "Became law", and Yea / Nay / Present / Not voting, use no
  color. They are told apart by filled, outlined or dashed shapes plus their words.
  **Today's site colors yea green and nay red; this changes that.**
- On a phone the header is the wordmark plus a "Menu" button, so it never wraps to two rows.
- On a phone the directory row shows the grade and attendance without sideways scrolling.

**Question: which direction should the site take?**
1. **Newsroom.** The biggest change from today; adds one 21 KB font file.
2. **Civic White.** Closest to opensecrets.org; total font weight goes down about 22 KB. With no accent color, links stand out by underline alone.
3. **Graphite Ledger.** The smallest change for people who already use the site (it stays dark); adds 29 KB of font files.
4. **A mix** (for example, 2's page with 1's serif headlines). Costs one more round of mocks before anything is built.

Builder's lean: **1**. It is the clearest match for the "editorial / data-journalism" goal in §5 Phase 10, and its serif headlines do the most for AES-01. Pick **2** if you care most about speed headroom: the homepage has very little room left above the 0.90 Lighthouse bar.

---

## Where the content comes from

- **Headline and both intro paragraphs**, the finder label, "Pick a state…", and the "539 members…" line: verbatim from `site/src/pages/index.astro` / civicledger.net.
- **Member and vote:** `site/e2e/fixtures.ts` gives House member `A000055` (Robert B. Aderholt) and roll call `h-118-1-0021` on bill `hres5-118`.
- **Member header:** verbatim from civicledger.net/m/A000055/1 on 2026-12-01. Two things are left out on purpose. The paragraph about the categories that are not graded yet moves behind the flag (owner, 2026-12-01, P10-Q2). The portrait is not copied, and a neutral box stands in for it.
- **Directory row:** the values in civicledger.net/federal's own row for A000055.
- **In Congress row:** roll 21 is a "previous question" vote, which does not decide a bill, so the site's row rule (`recentChamberActivity`) would never build a row from it. The row shown is the one that rule builds for the same bill: the "Passed/agreed to in House" action on 2023-01-09, whose deciding vote is roll 23 (220–213, 50.8%). Its title, action text, label and margin line come from `data/events/2023-01.json`, `data/bills/hres5-118.json` and `data/votes/h-118-1-0023.json`, in the component's own format. The live band does not show it, because Jan 2023 is outside its 14-day window.
- **Grade labels:** `data/config/thresholds.yaml`. **Party words:** the member page ("Democrat") and roll-call page ("Democrats"). **Outcome labels:** the five `tierLabel` forms in `site/src/lib/data.ts`. Only the 220–213 tally is real; the other labels carry no number. **Vote positions:** `POSITION_LABEL` in `site/src/lib/display.ts`.
- **Prose paragraph:** verbatim from civicledger.net/federal.
- Small gray notes in monospace type are notes on the mock itself, not proposed site copy.

## New or changed visible copy (proposals)

| Where | String |
|---|---|
| Hero illustration, label | "Illustration" |
| Hero illustration, caption | "How the site works. No real member, statement, vote or grade is shown." |
| Illustration steps | "What they said in public" · "The bill it named" · "How they voted on it" · "Where it counts: Consistency, one of five categories" |
| Phone header | "Menu" |
| Phone directory row | Uses today's column names as inline labels: "Cross-aisle", "Yea share", "Sponsored", "Cosponsored", "Became law" |

The illustration shows no letter grade, quote, name or vote: the skeleton bars and dashed empty boxes stand in for them (ruling 4). Its wording is approved at increment (b).

## What is borrowed, and from where

**opensecrets.org (look and feel only; nothing else taken).** The traits noted on 2026-12-01:
1. A white canvas with near-black text (`#191919` / `#171717`) and a mid-gray secondary (`#5c5c5c`–`#6d6d6d`).
2. Solid black primary buttons beside outlined secondary buttons, with 6 px corners.
3. Light-gray bands for the footer and quiet areas (`#f4f4f4`), and a pale sage hero ground with a faint square grid.
4. Small uppercase labels set inside light pill-shaped tags.
5. A single sans-serif face at weight 500–600, large headings (40 px) with tight letter-spacing, and generous white space.
6. Hairline 1 px rules (`#e1e1e1`).
7. Party shown as a colored dot inside a pale tinted pill.

Direction 2 takes 1–7. Direction 1 takes 2 (in its accent color), 5's spacing and 6. Direction 3 takes 2's shapes and 6. No opensecrets screenshot or asset is committed.

**Sol audit (AES-01–07).** All three directions use one type scale (titles 31–32 px on a phone and 44–48 px on desktop; section heads 23–24 / 28–30 px; small uppercase only for metadata labels), secondary text at 13 px minimum for denominators and labels and 14 px for sentences, with contrast 5.6:1 or better on every ground, and one 4-8-12-16-24-32-48-64 px spacing scale. Panels appear only for the illustration (AES-02). Primary, secondary, selected and link controls are visibly different, and every control is at least 44 px tall (AES-05). The wordmark is the home link, the active item gets an underline, and there is a deliberate phone header (AES-06). Prose runs about 68 characters a line, with tables wider (AES-07). Direction 3 also keeps the audit's premise of a dark, restrained site. Each color has one job (AES-03), and its lavender recommendation is not taken.

**ChatGPT review.** Direction 1 is its recommendation: warm neutral canvas, deep ink, one accent, editorial feel. Its optional "dark evidence panel" is not used.

---

## Direction 1: Newsroom (light)

A warm paper canvas, near-black ink, and a dark teal accent used only for things you can click. Serif headlines and a serif wordmark sit under a black rule at the top, like a newspaper masthead. Every section head sits under a 2 px ink rule.

**Palette by job**

| Job | Value |
|---|---|
| Canvas | `#f6f2ea` |
| Surface (fields, raised rows) | `#fffcf6` |
| Illustration ground | `#efe9dd` |
| Text | `#1c1a17` |
| Secondary text | `#57524a` |
| Rule | `#d6cfc1` (strong rule for control borders `#a79f90`) |
| Interaction: links, primary button, selected, focus | `#0b5c66`; text on it `#ffffff`; tint for the open-menu item `#e1eeee` |
| Grades A / B / C / D / F (letter `#ffffff`) | `#2f6b3c` / `#5f7a1c` / `#8a6d06` / `#b4530f` / `#4f3b33` |
| Parties D / R / I | `#2c59a6` / `#b02a45` / `#72706c` |
| Outcomes and vote positions | ink `#1c1a17` only: filled, outlined, dashed, half-filled, dotted |

**Contrast (WCAG ratio; text needs 4.5, marks 3.0). No failures.**

| Pair | Ratio |
|---|---|
| Text on canvas / surface | 15.55 / 16.95 |
| Secondary text on canvas / surface / illustration ground | 6.94 / 7.56 / 6.41 |
| Link on canvas / surface | 6.87 / 7.49 |
| White on accent (primary, selected) | 7.67 |
| White letter on grade A / B / C / D / F | 6.38 / 4.90 / 4.92 / 5.02 / 10.47 |
| Grade fill vs canvas A / B / C / D / F | 5.72 / 4.39 / 4.40 / 4.49 / 9.38 |
| Party mark vs canvas D / R / I | 6.09 / 5.76 / 4.43 |
| Ink (outcomes, positions) on canvas | 15.55 |

Color distance (CIEDE2000; about 20 or more reads as a different color at a glance), checked over 23 pairs (each grade against each party, and the accent against every grade and party). The closest pair is grade F vs party I at 19.9. The accent against party D blue is 21.2.

**Type**

| Role | Font | Licence | Added bytes |
|---|---|---|---|
| Headlines, wordmark, In Congress titles | Source Serif 4, weight 600 | SIL OFL 1.1 (Adobe) | 21.0 KB (latin) |
| Body, UI, figures (tabular) | Inter 400/500 | SIL OFL 1.1, already self-hosted | 0 |

First-screen fonts: Inter 48 KB + Source Serif 21 KB, both preloaded. That is 21 KB more than today.

**Where it departs from the §5 Phase 10 inputs.** Outcomes get distinct, labelled treatments, but no color of their own (ink fill, outline, dashed outline). The teal accent sits about 21 apart from party blue, which is distinct but the nearest call in this direction. Nothing else departs: no purple, no gradient, Inter is not the only face, and no rounded-card grid.

## Direction 2: Civic White (light)

White page, black ink, solid black primary buttons and outlined secondary ones, light-gray pill labels, and a pale sage hero band with a faint grid. One typeface throughout: Public Sans, the typeface of the U.S. Web Design System. Party shows as a colored dot in a tinted pill.

**Palette by job**

| Job | Value |
|---|---|
| Canvas | `#ffffff` |
| Surface / bands | `#f4f4f4`; pill labels `#efefef` |
| Hero ground | `#e6edeb` with a 48 px grid at 5% ink |
| Text | `#191919` |
| Secondary text | `#5c5c5c` |
| Rule | `#e1e1e1` (control borders `#9a9a9a`) |
| Interaction: links, primary, selected, focus | ink `#191919` (links underlined); text on it `#ffffff` |
| Grades A / B / C / D / F (letter `#ffffff`) | `#2e6e45` / `#617c1f` / `#8b6c07` / `#b4560f` / `#503d35` |
| Parties D / R / I | `#315ebc` / `#b22c4a` / `#646a71`, on tints `#e8f0ff` / `#fbeaec` / `#efefef` |
| Outcomes and vote positions | ink `#191919` only |

**Contrast. No failures.**

| Pair | Ratio |
|---|---|
| Text on canvas / surface | 17.58 / 15.99 |
| Secondary text on canvas / surface / sage hero band | 6.69 / 6.08 / 5.63 |
| Link (ink) on canvas / surface | 17.58 / 15.99 |
| White on black (primary, selected) | 17.58 |
| White letter on grade A / B / C / D / F | 6.12 / 4.76 / 4.95 / 4.91 / 10.19 |
| Party mark vs canvas D / R / I | 6.07 / 6.26 / 5.47 |
| Party text on its tint D / R / I | 5.30 / 5.39 / 4.75 |
| Ink on canvas | 17.58 |

The closest grade/party pair (15 checked) is grade F vs party I at 20.1.

**Type**

| Role | Font | Licence | Bytes |
|---|---|---|---|
| Everything, 400 to 700 (one variable file), tabular figures | Public Sans | SIL OFL 1.1 (USWDS) | 26.2 KB latin. It replaces Inter, so the first screen loads 22 KB less. |

**Where it departs.** There is no accent color: interaction is ink. That still gives it one job, but links are told apart by their underline, not by color. Outcomes use no color, as in direction 1. The illustration sits in one rounded 12 px panel with a hairline border and no shadow, the one rounded panel on the page.

## Direction 3: Graphite Ledger (dark)

Today's graphite ground, refined. Headings are bigger and clearly ranked. Figures, dates, bill numbers and metadata labels are set in IBM Plex Mono, like the columns of a ledger. Interaction is near-white: links are underlined, and the primary and selected states are white fills. There is a small square mark before the wordmark.

**Palette by job**

| Job | Value |
|---|---|
| Canvas | `#121315` |
| Surface | `#1b1c1f` |
| Text | `#ececec` |
| Secondary text | `#b4b5b9` |
| Rule | `#34353a` (control borders `#5d5f66`) |
| Interaction | `#f2f2f2`; text on it `#121315` |
| Grades A / B / C / D / F (letter `#121315`) | `#79c393` / `#bccb62` / `#e2c055` / `#ee9147` / `#a7826d` |
| Parties D / R / I | `#7397ea` / `#f0657f` / `#9aa1a9` |
| Outcomes and vote positions | ink `#ececec` only |

**Contrast. No failures.**

| Pair | Ratio |
|---|---|
| Text on canvas / surface | 15.74 / 14.42 |
| Secondary text on canvas / surface / illustration ground (`#18191c`) | 9.07 / 8.32 / 8.58 |
| Link on canvas / surface | 16.60 / 15.22 |
| Dark text on white fill (primary, selected) | 16.60 |
| Dark letter on grade A / B / C / D / F | 8.89 / 10.50 / 10.54 / 7.77 / 5.36 |
| Party mark vs canvas D / R / I | 6.50 / 6.08 / 7.12 |
| Ink on canvas | 15.74 |

The closest grade/party pair (15 checked) is grade F vs party I at 21.3. Today's site uses the same color for grade C and party I (`#c9b06a`), and a grade F close to party red. Both are fixed here.

**Type**

| Role | Font | Licence | Added bytes |
|---|---|---|---|
| Headings, body, UI | Inter 400/500 | SIL OFL 1.1, already self-hosted | 0 |
| Figures, dates, bill numbers, metadata labels | IBM Plex Mono 400 and 500 | SIL OFL 1.1 (IBM; Reserved Font Name "Plex") | 14.3 + 14.6 = 28.9 KB (latin) |

Licence note for Part 2: the mock's Plex Mono files are Google Fonts subsets. If this direction is picked, the site should take the latin woff2 from IBM's own Plex release instead, so the files stay inside the OFL's Reserved Font Name clause.

**Where it departs.** It is dark, where the §5 study sites (Our World in Data, The Pudding, GovTrack) are light. Interaction is near-white, not a hue, as today. Outcomes use no color.

---

## Files

- `directions/<n>-<name>/index.html`: the mocks (plain HTML and CSS, not part of the site build), each with its two PNGs.
- `directions/fonts/`: the font files the mocks load, with each family's `OFL-*.txt`. They are shared by all three mocks. Inter is loaded from `site/public/fonts/`.
- `directions/_tools/`: `tokens.mjs` (palettes), `build.mjs` (writes all three mocks from one content skeleton, so the content cannot drift), `check.mjs` (contrast and color distance; prints the tables above), and `shoot.mjs` (the PNGs and the sideways-scroll check).
- Sideways-scroll check, 2026-12-01: all three mocks pass at 320, 390, 768 and 1440 px.
