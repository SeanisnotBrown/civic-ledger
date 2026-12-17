# Owner questions, 2026-12-17 (data-accuracy review, branch `fix-vote-threshold-share`)

Written by the copilot during the §13 data-accuracy review. The homepage
headline below is owner-ratified wording, so nothing about it was changed. Every
figure here is computed from the repo's committed data as of 2026-12-16
(`data/manifest.json`), the same data civicledger.net shows today.

## Q1. The "97% never got a floor vote" headline says more than its note does (WAITS ON YOU; nothing changed)

The homepage says, large: **"97% of the bills members introduced never got a
floor vote."** The note under it says the count is **recorded roll-call votes
only**, and that bills "still advance by voice vote or unanimous consent, which
leave no roll call."

So the two agree only if "floor vote" means "recorded roll-call vote." A reader
who stops at the headline will read "floor vote" as any vote on the floor, and
for that reading the number is too high:

- 38,692 of the 39,767 bills counted have no roll call in our data (97.3%).
- 2,635 of those 38,692 do have the chamber's own "Passed/agreed to" or "Failed
  of passage/not agreed to" line in our bill-action record. A chamber took them
  up and decided them, by voice vote or unanimous consent.
- 274 of the 425 counted bills that became law never had a roll call. Each one
  passed both chambers, so the headline counts them as "never got a floor vote."
- Bills a chamber never decided at all (no roll call and no "Passed" or
  "Failed" line): 36,057 of 39,767, **91%** (90.7%).

Options:

- **A. Keep the headline as ratified.** Consequence: no change. The note still
  qualifies it, but someone reading only the big line comes away with a figure
  about 6 points higher than "never decided on the floor."
- **B. Change the headline's words to match the note, e.g. "...never got a
  recorded vote."** Consequence: the 97% stays, nothing is recounted, and the
  headline and note say the same thing. This is a wording change and needs your
  yes.
- **C. Count any floor decision, voice vote and unanimous consent included.**
  Consequence: the figure becomes about 91%. It needs a new count in the export
  and in the recompute check that guards it, plus a rewritten note.

Recommended: **B**, the smallest change that makes the headline true as written.
Until you answer, **A** stays in place (nothing changes).

## Q2. Two different "bills" totals on the homepage (FYI; nothing changed)

The headline note gives one total for sponsored bills and the "Dataset last
updated" line gives another. In the 2026-11-28 data they were 39,542 and 39,525.
Today they are 39,767 and 40,057. They count different things, refreshed by
different steps of the nightly:

- **Note (`counts.legislation.sponsored_bills`)**: distinct bills across every
  covered member's own sponsored-bills list (`data/legislation/`). Those lists
  refresh one member at a time, and members can be put off to a later night (431
  were on 2026-12-16).
- **Dataset line (`counts.bills`)**: one bill file per bill in `data/bills/`.
  These refresh on their own schedule, and a number with no action on the record
  gets no file (D104).

Today, 308 bill files (all sponsored by covered members, nearly all introduced
2026-12-02 to 12-15) are not yet on their sponsor's list. And 18 list entries
have no bill file, 11 of them low House numbers of the 119th (H.R. 2-19) that
the House reserves for its leadership and that have no action on the record. On 11-28 the gap ran the other way. Neither number is wrong. If you
want the two lines to match, that is a separate choice: one total for both, or a
few words saying what each one counts.
