# P10 increment (b): homepage — DRAFT (acceptance pending)

Branch `p10-design`, worktree `../Civic-Ledger-p10`. Direction: Newsroom. Increment (a)
approved by the owner 2026-12-01.

This README is a stub from the first half of (b) (steps 1-8 built, quick checks run).
The owner summary, screenshots, four-width table, full string list, AES-08/09/29
write-up and acceptance results are added in the second half.

## Carried over from (a): the account mark

Owner, 2026-12-01: redraw the flag-only account icon so it no longer reads as a bell
at 320 px; it stays an icon with no extra width. Done in `site/src/styles/global.css`
(`.shell-person`): the head (y 0.5-7.5 px) and shoulders (from y 10 px) are now two
separate shapes with a clear gap, in the same 16 px box. `Layout.astro` was not edited.
Flag-only: it shows in the review build's header, never on the public site.

## Test edits so far

- New `site/e2e/home.spec.ts`: page order in the DOM (intro, lookup, In Congress,
  statistics); no statistic above the lookup; the demo is present in the flag-off build,
  carries no slot tag and no grade-label hook, and its label and words are visible at
  load; it plays once and no animation loops; with reduced motion and with JavaScript
  off it shows its finished frame, label included; the band shows at most five rows,
  each with status, action text and a record link.
- `site/e2e/widths.spec.ts`: `/` was already in its page list; added a check that the
  hero, the demo, the lookup, the entry links, the band and the statistic fit the
  viewport at 320, 390, 768 and 1440 px, with nothing clipped inside the demo or band.
- No existing assertion or selector was changed.
