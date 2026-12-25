# V5 token contrast table (WP-1)

Computed 2026-12-24 from the values in `site/src/styles/tokens.css` (light: the first
`:root` block; dark: `:root[data-theme="dark"]`, which the `prefers-color-scheme: dark`
block repeats). Ratios are WCAG 2 contrast ratios (relative luminance, sRGB).

V5 changes two things in the tokens:

- light `--canvas` is `#ffffff` (was `#fafaf8`; direction K-2, `IMPLEMENTATIONv5.md` V-09);
- a new token, `--plate`, the ground of a story unit's tally plate: `#f1f3f2` in light
  (the same value as `--sunk`) and `#1a2633` in dark (the same value as `--raised`,
  one step above the page so a plate keeps its edge).

Every other value is V4's, and `docs/design/v4/tokens-contrast.md` still holds for the
pairs it lists: a pair on the light canvas now has the ratio that file gives for the
same pair on `--surface`, which was already `#ffffff`.

This table adds the pairs the V5 story unit introduced. On a plate the tally, the
caption and the outcome word are ink; the outcome's colour is carried by its small
mark alone, so a mark is held to the 3:1 a meaningful graphic needs, and red and blue
are left to the party bars. The done-criterion (`IMPLEMENTATIONv5.md` §4.7) is: no
text pair under 4.5:1, no control boundary or meaningful graphic under 3:1.
**No failing pair: 38 pairs, both themes.**

### Light

| Foreground | Background | Use | Ratio | Needs | Pass |
|---|---|---|---|---|---|
| `--ink` #101820 | `--canvas` #ffffff | headlines, body, outcome words off a plate | 17.89 | 4.5 | yes |
| `--ink-2` #344054 | `--canvas` #ffffff | captions, secondary text | 10.46 | 4.5 | yes |
| `--ink-3` #5a6472 | `--canvas` #ffffff | meta line, dates | 6.00 | 4.5 | yes |
| `--accent` #006b66 | `--canvas` #ffffff | links, focus ring | 6.37 | 4.5 | yes |
| `--rule-strong` #8691a0 | `--canvas` #ffffff | control borders | 3.20 | 3.0 | yes |
| `--ink` #101820 | `--plate` #f1f3f2 | tally and outcome word on a plate | 16.06 | 4.5 | yes |
| `--ink-2` #344054 | `--plate` #f1f3f2 | caption and stage words on a plate | 9.39 | 4.5 | yes |
| `--ink-3` #5a6472 | `--plate` #f1f3f2 | a stage not reached, on a plate | 5.38 | 3.0 | yes |
| `--passed` #1a7a3e | `--plate` #f1f3f2 | passed mark on a plate | 4.83 | 3.0 | yes |
| `--failed` #a8433b | `--plate` #f1f3f2 | failed mark on a plate | 5.34 | 3.0 | yes |
| `--decided` #344054 | `--plate` #f1f3f2 | neutral mark on a plate | 9.39 | 3.0 | yes |
| `--passed` #1a7a3e | `--canvas` #ffffff | passed mark in the Latest list | 5.39 | 3.0 | yes |
| `--failed` #a8433b | `--canvas` #ffffff | failed mark in the Latest list | 5.95 | 3.0 | yes |
| `--party-d` #2c59a6 | `--track` #e6eaed | Democratic bar fill on its track | 5.62 | 3.0 | yes |
| `--party-r` #b02a45 | `--track` #e6eaed | Republican bar fill on its track | 5.32 | 3.0 | yes |
| `--party-i` #6a6862 | `--track` #e6eaed | Independent bar fill on its track | 4.60 | 3.0 | yes |
| `--party-d` #2c59a6 | `--canvas` #ffffff | Democratic bar fill on the page | 6.80 | 3.0 | yes |
| `--party-r` #b02a45 | `--canvas` #ffffff | Republican bar fill on the page | 6.44 | 3.0 | yes |
| `--on-navy` #ffffff | `--navy` #102238 | masthead, footer | 16.06 | 4.5 | yes |

### Dark

| Foreground | Background | Use | Ratio | Needs | Pass |
|---|---|---|---|---|---|
| `--ink` #e8ecef | `--canvas` #0b121a | headlines, body, outcome words off a plate | 15.84 | 4.5 | yes |
| `--ink-2` #b6c0cb | `--canvas` #0b121a | captions, secondary text | 10.21 | 4.5 | yes |
| `--ink-3` #93a0ae | `--canvas` #0b121a | meta line, dates | 7.06 | 4.5 | yes |
| `--accent` #4fc4bc | `--canvas` #0b121a | links, focus ring | 8.92 | 4.5 | yes |
| `--rule-strong` #64748a | `--canvas` #0b121a | control borders | 3.95 | 3.0 | yes |
| `--ink` #e8ecef | `--plate` #1a2633 | tally and outcome word on a plate | 12.91 | 4.5 | yes |
| `--ink-2` #b6c0cb | `--plate` #1a2633 | caption and stage words on a plate | 8.32 | 4.5 | yes |
| `--ink-3` #93a0ae | `--plate` #1a2633 | a stage not reached, on a plate | 5.76 | 3.0 | yes |
| `--passed` #58c383 | `--plate` #1a2633 | passed mark on a plate | 6.98 | 3.0 | yes |
| `--failed` #f08c84 | `--plate` #1a2633 | failed mark on a plate | 6.42 | 3.0 | yes |
| `--decided` #b6c0cb | `--plate` #1a2633 | neutral mark on a plate | 8.32 | 3.0 | yes |
| `--passed` #58c383 | `--canvas` #0b121a | passed mark in the Latest list | 8.56 | 3.0 | yes |
| `--failed` #f08c84 | `--canvas` #0b121a | failed mark in the Latest list | 7.88 | 3.0 | yes |
| `--party-d` #86abf0 | `--track` #1f2c3a | Democratic bar fill on its track | 6.15 | 3.0 | yes |
| `--party-r` #f2909f | `--track` #1f2c3a | Republican bar fill on its track | 6.26 | 3.0 | yes |
| `--party-i` #aeaca6 | `--track` #1f2c3a | Independent bar fill on its track | 6.25 | 3.0 | yes |
| `--party-d` #86abf0 | `--canvas` #0b121a | Democratic bar fill on the page | 8.15 | 3.0 | yes |
| `--party-r` #f2909f | `--canvas` #0b121a | Republican bar fill on the page | 8.30 | 3.0 | yes |
| `--on-navy` #e8ecef | `--navy` #0a1626 | masthead, footer | 15.29 | 4.5 | yes |

Decorative by design and carrying no information on their own: the `--rule` hairlines
between stories, and the unfilled part of a bar's `--track` (the printed "41% yes"
beside every bar carries the figure).
