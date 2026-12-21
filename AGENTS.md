# AGENTS.md

Read, in this order, before any work:
1. `MISSION.md` — what the site is and why (amended 2026-12-17: audience and homepage). Before any action ask: does this serve the mission? If not, it does not happen.
2. The spec for your work. There are two, and they do not overlap:
   - **Redesign of the site's user experience** (branch `redesign-v4` and every `v4-wp*` branch): `IMPLEMENTATIONv4.md`, with its guide `docs/design/2026-12-17-redesign-prompt.md`.
   - **Data work of Phases 3-9**: `IMPLEMENTATIONv3.md`. §1 ground rules, §2 ratified decisions, §5 phases.
   The ground rules in `IMPLEMENTATIONv3.md` §1 bind both, except where `IMPLEMENTATIONv4.md` §2 lists a rule as superseded or amended.
3. `STATUS.md` — live state: current phase, whether a local data pull is running, what a human owes.

Rules (full text in `IMPLEMENTATIONv3.md` §1; changes in `IMPLEMENTATIONv4.md` §2):
- Ask the owner when unsure, in plain non-technical language, with each option's consequence in one line. Always for anything evaluative. Nothing evaluative publishes unratified. On the redesign, take the reversible default, write the question in `owner-questions-2026-12-17.md`, and keep going.
- Phases 3-9: one phase at a time. Redesign: one work package per session, in its own worktree and branch, editing only the paths that package owns (`IMPLEMENTATIONv4.md` §7.1).
- AI-written plain-English text publishes labeled "AI-written. Not yet reviewed by a person." (owner, 2026-12-17). Statement categories, grades and labels keep their v3 review gates.
- A dirty `git status` here is often a RUNNING local data pull. Read `STATUS.md` "Live facts" before touching anything under `data/`.
- Before pushing run both gates: `uv run ruff check .` and the full pytest line with `CI=true GITHUB_ACTIONS=true` from `STATUS.md`, then the site build and its `test:*` scripts.
- Commit at every passing acceptance: `P<N>: <what>` for phases, `V4-WP<n>: <what>` for redesign work packages.
- Update `STATUS.md` before ending any session. Under 50 lines; replace, never append. A redesign work-package session writes `docs/design/v4/status/WP-<n>.md` instead.
- Secrets come from `.env`. Never hardcode, never commit.

Do not read `docs/archive/` or `docs/decisions.md` unless a task sends you there.
