# Set 2: the copilot's label review (copilot-reviewed labels, not owner-reviewed)

2026-12-16, copilot turn under Sean's 2026-12-15 grant (Sean away). **Every judgment here is a
copilot call. No person reviewed these labels.** Each row carries the copilot's own mark,
`COPILOT-REVIEWED`, which is not `OWNER-REVIEWED` and never opens the publish gate. AI spend:
**$0.00** (98 cached answers, 0 API calls).

## For Sean: one screen

- **Result: Q-K FAILS on the copilot's labels.** `priority_signal` is BELOW its bar: 56%
  (5 of 9 calls), against a 90% bar. Stance (92%), topic (95%) and specificity (95%) meet
  their bars.
- **The D/R gap is over 10 points on four fields:** stance 17, priority_signal 35,
  specificity 11, takes_policy_position 11 (the triage field, which has no bar). These
  flags are **open for you**. The copilot does not accept a fairness flag on your behalf.
- **Topic passes only because of secondary topics the copilot added** (21 of 60 rows; the
  earlier labels had 1). On the primary topic alone, topic is 86% (32 of 37), under the 90%
  bar. Rule R1 allows a secondary "only when the text takes a position in a second area
  too". If you read that more narrowly than the copilot did, topic fails as well.
- **These labels are not independent of the AI.** Rule R3 wants set 2 labeled by someone
  other than whoever built the prompts. The prompts, the earlier set-2 labels and this
  review all came from Claude sessions, and the models under test are Claude models. Read
  this as AI-against-AI agreement with every reason written down, not as a measurement
  by a person.
- **What would unblock a real Q-K:** your own review of the 60 rows (`OWNER-REVIEWED`,
  FIRST ACTION 2). The copilot copy of the labels, with a reason on every row, is a
  starting point for that review, not a replacement for it.

## How the review was done (blind first)

1. **Read before judging:** the set-2 labeling guide (`docs/labeling/README.md` on
   `p3-labeling-set-2`: the column rules, the 33 policy areas, the three specificity
   levels and the worked examples), the ratified rulings in `IMPLEMENTATIONv3.md` §2 (Q-J
   priority, R1, R2, R2a, R3), and STATUS. **Not read before judging:** the set-2 review
   sheet, the 10-29 disagreement file, the triage verdicts CSV, and every label or note.
2. **Blind pass:** a script pulled only `id` and `text` from the 60 rows. Party, member,
   source, labels, notes and AI answers were all left out. The copilot judged each row and
   wrote its label and a one-line reason to `2026-12-16-set-2-copilot-blind-pass.tsv`
   (committed beside this doc, byte for byte). That file's sha256 was
   `96691390ed3808bb2ce2b6114a6afc09719ed67f672a211c7e422ec0e5901a44` at
   2026-12-16T23:14:33Z, before any label or AI answer was opened. 13 rows are marked
   BORDERLINE in it: HO03 HO07 HO09 HO14 HO23 HO29 HO30 HO40 HO45 HO48 HO51 HO56 HO57.
3. **Comparison:** next the earlier labels (from the labeler session at `10f0571e0`) and
   the AI's cached answers (triage v2 + categorizer v3) were opened. The cached answers
   were read through a stand-in that raised an error on any uncached call, so nothing could
   be spent.
4. **Final label:** the blind label stands on 59 rows. **One row, HO40, was changed after
   the comparison:** blind said `yes`, the final label says `no`. The reason: R2 names
   recognition resolutions as position-free, and R2a keeps a commemoration that credits a
   vote position-free. A resolution condemning political violence argues no policy change.
   The change brings HO40 in line with the earlier label. It was made after the AI's
   answers were visible, so treat it as anchored.
5. **Marking:** every row's `notes` starts with `COPILOT-REVIEWED 2026-12-16 (copilot call;
   Sean has not looked at this row)`. The notes then give the blind label and its reason,
   any change from the earlier label, and the earlier labeler's note. The earlier
   `owner-unreviewed (...)` flag text was removed so that the copilot mark is read. That is
   the same mechanics the owner's own marking uses. The AI's per-row answers are **not** in
   the notes: next to the labels they would steer a later human review. File (gitignored):
   `data/raw/labeling/2026-12-16-eval-set-2-copilot.csv`, in the `../Civic-Ledger-qk`
   worktree.

## Q-K on the copilot's labels

`uv run ingest prompt-eval --labels data/raw/labeling/2026-12-16-eval-set-2-copilot.csv --cap 0.25 --out docs/research/2026-12-16-prompt-eval-set-2-copilot.md`
completed with 0 API calls and 98 cache hits, $0.0000 of the $0.25 cap. The prompts are
triage v2 and categorizer v3.

| Field | Bar | All | D | R | D/R gap | Q-K | Gap flag |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `stance` | 90% | 92% (34/37) | 83% (15/18) | 100% (19/19) | 17 pts | meets | **flag** |
| `topic` | 90% | 95% (35/37) | 94% (17/18) | 95% (18/19) | 0 pts | meets | no |
| `topic_primary_only` (no bar) | none | 86% (32/37) | 94% (17/18) | 79% (15/19) | 15 pts | — | — |
| `priority_signal` | 90% | 56% (5/9) | 75% (3/4) | 40% (2/5) | 35 pts | **BELOW** | **flag** |
| `specificity` | 80% | 95% (35/37) | 89% (16/18) | 100% (19/19) | 11 pts | meets | **flag** |
| `takes_policy_position` (no bar) | none | 95% (36/38) | 89% (17/19) | 100% (19/19) | 11 pts | — | **flag** |

**Q-K: FAIL** (priority_signal). **Gap flags: 4** (stance, priority_signal, specificity,
takes_policy_position). Both stay open for Sean. The publish gate stays closed: its only
reason given is that the measurement rests on 60 labels the owner has not reviewed.

**Against the earlier labels** (the same prompts and the same cached answers; only the
labels differ): stance 33/37 → 34/37, topic 31/37 → 35/37, priority_signal 7/9 → 5/9,
specificity 35/37 → 35/37. Gap flags went from 5 to 4: topic dropped off, through the added
secondaries. Every change in these numbers comes from the labels, not from the model.

**Leads, not corrections:**
- At least one of the 3 D stance misses is a framing difference, not a different position.
  The label says `for` restoring a program; the call says `against` its cancellation. Small
  counts swing the gap: on 18 D calls, one row is about 5.6 points.
- The copilot's 5 priority changes (yes → no) fall on 4 R rows and 1 D row. In 4 of them
  the ranking or pledge words belong to another lawmaker quoted in the release, not to
  the member the release is from. In the 5th the commitment is general. These changes
  lowered the AI's priority precision on both sides (D 4/4 → 3/4, R 3/5 → 2/5). They are
  the copilot's reading of Q-J, and Sean may read it differently.

## Blind-vs-AI agreement (the count asked for)

On the blind pass, before any comparison:

- **Takes a position (triage): 53 of 60 rows agree.**
- **Whole row: 45 of 60 rows agree.** A row agrees when the AI's triage call matches.
  For a `yes` row the categorizer must also match on stance, specificity and
  priority_signal, and its one topic must be the label's primary or secondary topic.
- Per field, over the AI's calls: stance 34/37, topic 35/37 (primary alone 32/37),
  priority_signal 5/9, specificity 35/37.

On the final labels (after HO40): takes 54 of 60, whole row 46 of 60, and the same per-field
counts. These are counts only. The per-row AI answers stay in the gitignored
`data/raw/labeling/2026-12-16-prompt-eval-set-2-copilot-rows.md`.

## Row-level label changes (26 of 60, against the earlier labeler session)

`topic2` = secondary topic; `-` = blank. The reason is the copilot's, from the blind pass
unless marked otherwise.

| Row | Party | Change | Reason |
| --- | --- | --- | --- |
| HO02 | R | topic2 - → Crime and Law Enforcement; priority yes → no | Second area: firearms. The pledge ("I won't stand for it") is the House co-lead's quote, not the releasing senator's. |
| HO03 | R | priority yes → no | "A priority of mine" is a co-lead's quote (the other party's), not the releasing member's. BORDERLINE. |
| HO06 | R | topic Armed Forces and National Security → International Affairs; topic2 - → Armed Forces and National Security | A war powers resolution on Iran: the copilot reads its area as International Affairs, with Armed Forces second. |
| HO11 | R | topic2 - → Civil Rights and Liberties, Minority Issues | The bill is argued as a First Amendment protection. |
| HO14 | R | priority yes → no | "I will always stand in defense of religious freedom" is another senator's quote, not the releasing member's. Takes BORDERLINE. |
| HO20 | D | topic2 - → Animals | Screwworm is a livestock pest. |
| HO21 | D | topic2 - → Economics and Public Finance | The vote was on a budget resolution. |
| HO22 | R | topic Congress → Government Operations and Politics; topic2 - → Immigration | The copilot reads an impeachment trial demand as Government Operations; the letter argues border policy too. |
| HO23 | R | topic2 - → Science, Technology, Communications | The amendment is about AI oversight. BORDERLINE takes (bare amendment text). |
| HO25 | D | topic2 - → Economics and Public Finance; stance for → against | Framing: the label is "against" subsidizing private schools with tax dollars (the earlier label was "for" the point of order, the same position). |
| HO26 | R | topic Civil Rights and Liberties, Minority Issues → Armed Forces and National Security; topic2 - → Civil Rights and Liberties, Minority Issues | FISA section 702 is a foreign intelligence program; the Fourth Amendment argument is second. |
| HO28 | D | specificity 2 → 1 | Medicaid is a named program (level 1). |
| HO30 | R | topic2 - → Environmental Protection | Uranium tailings cleanup. Priority BORDERLINE ("excited to get it to the finish line" read as no pledge). |
| HO34 | D | priority yes → no | The member's own quote has no ranking or pledge; the "fighting back" words are other senators'. |
| HO38 | D | topic2 - → Health | PACT Act expands VA health care. |
| HO44 | R | topic2 - → Government Operations and Politics | The BIOSECURE Act restricts federal procurement. |
| HO45 | R | topic2 - → Government Operations and Politics; priority yes → no | D.C. governance bills. "Committed to restoring law and order" is general, not a pledge on a specific thing. BORDERLINE. |
| HO46 | R | topic Foreign Trade and International Finance → Commerce; topic2 - → Foreign Trade and International Finance | The PROTECT USA Act regulates U.S. companies' compliance; the copilot reads Commerce as primary. |
| HO47 | R | topic2 - → Crime and Law Enforcement | The speech argues drug trafficking (fentanyl) as well as border policy. |
| HO51 | D | specificity 1 → 2 | The cancelled projects are not named. BORDERLINE takes. |
| HO52 | R | topic2 - → Government Operations and Politics | The same bill as HO44. |
| HO55 | D | topic2 - → Science, Technology, Communications | Data privacy. |
| HO57 | D | topic2 - → Housing and Community Development | Tribal housing funding. BORDERLINE takes (bare amendment text). |
| HO58 | R | topic2 - → Armed Forces and National Security | The op-ed argues naval and wartime sealift needs. |
| HO59 | R | topic2 - → Health | WHO pandemic agreements. |
| HO60 | D | topic2 - → Economics and Public Finance | Advance appropriations. |

HO40 is not in the table: after the change made post-comparison (above), its final label
matches the earlier one.

**By kind:** 21 rows add a secondary topic (4 of them also change the primary), 5 change
priority (yes → no), 2 change specificity, 1 changes stance. By party: 16 R rows, 10 D rows.
The secondaries account for 3 of the 4-point rise in topic agreement (31 → 35 of 37); one
point comes from a changed primary.

## The harness (this branch)

- `ingest/prompt_eval.py` reads a second mark, `COPILOT-REVIEWED`. An unreviewed flag beats
  both marks, and the owner's mark beats the copilot's. A run resting on copilot marks is
  assessed, but every verdict reads "meets (copilot-reviewed labels)" or "BELOW (...)".
  The report title and the precision file's `header` say "copilot-reviewed labels, not
  owner-reviewed", and both record `review_mark`. The publish gate's logic is unchanged:
  copilot rows still count in `unreviewed_labels`, so it stays closed (commit `fe7c64e77`).
- A mark written in the negative ("not owner-reviewed") used to count as the owner's mark
  when written with a space: a fail-open bug, found while writing these notes and fixed in
  `7d8f7ca02`.
- `data/quality/categorizer-precision.json` on this branch now holds this copilot
  measurement (`review_mark: copilot`). The record it replaces was the 10-23 set-1
  measurement for categorizer v2, which no longer matches the prompt in use; it is in git
  history at `78563d289`.
