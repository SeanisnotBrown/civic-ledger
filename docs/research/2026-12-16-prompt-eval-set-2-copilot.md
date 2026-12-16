# Prompt evaluation — Precision on 60 statements (copilot-reviewed labels, not owner-reviewed)

Generated 2026-12-16 23:23 UTC by `uv run ingest prompt-eval`. Labels: `data/raw/labeling/2026-12-16-eval-set-2-copilot.csv`.

- Review mark: **copilot** (0 `OWNER-REVIEWED`, 60 `COPILOT-REVIEWED`, 0 neither)
- Triage: `claude-haiku-5-5`, prompt `v2` (sha256 `02263e150711`), effort `medium`
- Categorizer: `claude-opus-5-5`, prompt `v3` (sha256 `2b4352e05ff1`), effort `medium`
- Q-K bar: RATIFIED 2026-10-23 (proposed by copilot for owner 2026-10-22)

**Copilot-reviewed labels, not owner-reviewed.** 60 of 60 labels carry only the copilot's `COPILOT-REVIEWED` mark: the copilot's judgment, not a person's. The bars below are assessed against those labels and say so. The publish gate stays closed: it accepts only labels the owner marked `OWNER-REVIEWED`.

## Precision by field

Precision = the share of the AI's calls on a field that the label agrees with. `proposition` is never scored (owner ruling 2026-10-22). `topic` counts the AI's one topic correct when it is the label's primary or secondary topic (owner ruling R1, 2026-10-23); `topic_primary_only` scores the same calls against the primary alone, for information: it has no bar and is never a D/R gap flag.

| Field | Bar | All | D | R | D/R gap | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `stance` | 90% | 92% (34/37) | 83% (15/18) | 100% (19/19) | 17 pts | meets (copilot-reviewed labels) |
| `topic` | 90% | 95% (35/37) | 94% (17/18) | 95% (18/19) | 0 pts | meets (copilot-reviewed labels) |
| `topic_primary_only` | none | 86% (32/37) | 94% (17/18) | 79% (15/19) | 15 pts | no bar |
| `priority_signal` | 90% | 56% (5/9) | 75% (3/4) | 40% (2/5) | 35 pts | BELOW (copilot-reviewed labels) |
| `specificity` | 80% | 95% (35/37) | 89% (16/18) | 100% (19/19) | 11 pts | meets (copilot-reviewed labels) |
| `takes_policy_position` | none | 95% (36/38) | 89% (17/19) | 100% (19/19) | 11 pts | no bar |

**D/R gap flag (copilot-reviewed labels, not owner-reviewed):** the gap passes 10 points on `stance`, `priority_signal`, `specificity`, `takes_policy_position`. A fairness flag is the owner's to accept or reject; the copilot never accepts one on his behalf.

## Counts

| | |
| --- | --- |
| Labeled rows scored | 60 |
| Rows skipped as not yet labeled | 0 |
| Rows whose label is not owner-reviewed | 60 |
| ... of which copilot-reviewed (`COPILOT-REVIEWED`) | 60 |
| Rows with no answer (refusal or malformed) | 0 |
| Label said yes, triage said no (missed; not a precision error) | 4 |
| Categorizer `mixed` stance calls (outside the for/against bar) | 0 |
| How the run ended | `complete` |
| API calls (cache hits are free) | 0 (98 cache hits) |
| Spent | $0.0000 of a $0.25 run cap |

Per-row agreement marks are NOT in this report: next to the owner's public labels they would give away the model's answer for each statement (counts, never answers). They are in the gitignored `data/raw/labeling/2026-12-16-prompt-eval-set-2-copilot-rows.md`.
