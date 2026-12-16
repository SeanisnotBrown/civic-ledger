# The Record party gap: the copilot's call (2026-12-16)

**Copilot call** under Sean's 2026-12-15 grant (Sean away). No filter, prompt, threshold or
config changed. No AI was called, $0. Sources: `docs/research/2026-10-23-triage-party-gap.md`
(the five options) and `docs/research/2026-11-26-triage-party-gap-v2.md` (branch
`p3-party-gap-v2`, `b42c60f41`: the numbers below).

## The gap, in one paragraph

On Congressional Record items, the first-pass triage (v2) keeps 80.9% of Democrats' statements
(1,411 of 1,745) and 68.7% of Republicans' (814 of 1,185): a 12.2-point gap. The run's
fairness stop fires because R statements are dropped 1.64 times as often as D statements (the
stop is at 1.5 times). Press releases are even (D 73.4%, R 75.5%). The gap is not on the House
floor (81.1% vs 81.5%). It sits in Senate floor speech (83.6% vs 55.8%) and Extensions of
Remarks (64.7% vs 5.8%; one R member has 39 of R's 86 there). Only 4 senators per party
are behind the Senate rows, so the 12.2 is loose: resampling members gives +0.8 to +23.5.

## The call

1. **Option 5 now: report the Record and press separately, and Extensions apart from floor
   speech.** It costs nothing and moves no statement, rate or dollar. It shows the gap where it
   lives instead of as one Record number. This is a reporting choice only. Whatever is
   reported, **the fairness stop still fires**, and the copilot does not accept it on Sean's
   behalf.
2. **Option 2, if it is done before Sean is back, would be AI-labeled.** Option 2 is a
   hand-labeled sample of Senate-floor and Extensions Record rows, to learn whether v2's extra
   R rejections there are right. With Sean away, the only labeler is the copilot: a Claude
   session judging a Claude model's triage. That is not an independent check (the same
   concern as rule R3). Its result could tell Sean where to look. It could not settle the
   flag, and any such sample must be marked `COPILOT-REVIEWED`, never `OWNER-REVIEWED`.
   Sizes from the v2 doc: on 20 rows a share is good to about ±22 points, on 50 rows ±14, on
   100 rows ±10. Not started.
3. **Option 4 skipped.** Dropping the honorific Record sub-classes before any AI narrows the
   gap from 12.2 to 8.7 points. The stop still fires (1.58 times), the categorizer set moves
   by only 4 to 7 statements, and it is a filter change, which needs Sean's ratification.
4. **Options 1 and 3** add nothing now. Option 3, the breakdown on the real v2 verdicts, is
   already done (the v2 doc). Option 1, relying on the 60-row checks, cannot settle a
   Record-only gap: set 2 holds 6 D and 6 R Record rows.

## What this means for a real (non-preview) categorizer run

Two things block it, and both are Sean's. (a) The Record fairness stop: the copilot does not
accept a fairness flag on his behalf. (b) Q-K: on the copilot's own set-2 labels it fails
(`priority_signal` 56% against 90%) with four D/R gap flags
(`docs/research/2026-12-16-set-2-copilot-review.md`), and only owner-reviewed labels can
satisfy it. Nothing categorized publishes until both clear. AI spend this turn: $0.00 of the
$50 trip cap.
