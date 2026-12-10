# P10 increment (f): Rankings and the gated slots, built 2026-12-03, APPROVED 2026-12-10

Status, 2026-12-10: **approved by the owner**, with one change (R8, below). Answers are in
"Owner answers 2026-12-10". Earlier status, 2026-12-03: **built and accepted.** All twelve acceptance items of
`docs/design/p10/prompts/06-rankings-and-slots.md` pass (results in "Acceptance (part 3)").
Built in three turns: Rankings and the Phase 4 and 11 slots; the Phase 5 to 9 slots, the
gated pages, `/p10-preview` and `slots.md`; then the acceptance, the screenshots and this
README.

Every choice marked **YOUR CALL** below was a proposal; the owner's answers of 2026-12-10
are recorded next. The hand-off for Phases 4 to 9 and 11 is [`slots.md`](slots.md).

## Owner answers 2026-12-10

Sean, 2026-12-10 (asked through the copilot):

- **Increment (f) is approved as built**, with the R8 change below.
- **R8 = changed: exception members under Not ranked.** A member who carries a grade
  exception label (today `B001328` and `W000832`, "Too few votes to grade") is left out of
  the Highest, Lowest and All lists and is listed under that chamber's "Not ranked" list
  with their exception label. Everyone else keeps exactly the rank the ranking file gives:
  nothing is renumbered, re-tied or re-cut (rank 1 stays rank 1, even with fewer people in
  it), and the edge-tie rule (R2) applies to the members who remain. The page reads the
  exception from `data/grades/attendance.json`; no member id is written in the code. The
  file's rank is not shown beside the label (the member page already shows it).
- **R1 to R7, S1 to S8 and the `/methods` section ids (`#grade-consistency` and the rest):
  accepted as built.**
- The strings listed in this README stay placeholders until the phase that owns each
  ratifies them (unchanged).

What changed in the build: `pages/rankings/[...slug].astro` (the exception rule),
`e2e-flag-on/rankings.spec.ts` (a new assertion for R8; the edge-tie assertion now counts
the members who remain). Rankings screenshots retaken: `flag-on-rankings-*`,
`-filtered-*`, `-rk-overall-*`.

## For the owner, in plain words

- **Rankings page (`/rankings`).** One page with six views: Overall, then the five
  categories in your order. Only Attendance has data today, so only that view has
  lists. The other five say plainly that there is no grade yet. You can narrow the
  lists by chamber, party and state, all on the one page.
- **The House and the Senate are always ranked separately.** Ranks and ties come
  straight from the published ranking file. A filter hides rows. It never changes
  anyone's rank.
- **The report card on the member page** now has its pieces: the overall grade (none
  yet), the Consistency count line (none yet), five category cards with Consistency
  first and largest, and the weight sliders. Attendance is the one real card, and it
  opens to its math.
- **Directory, Compare and Methodology** each got their Phase 4 piece in the place
  saved for it. Each shows its "no grade yet" state.
- **Bills, accounts, My Tools and the fact-check method (part 2)** now have their places
  built: the bill summary, stage tracker and odds; "Coming up" on the homepage and
  Congress page; the request-for-comment and absence lines on member pages; the
  sign-in button, the account pages and the follow buttons; the four tools; an empty
  fact-check method page. Every one shows its empty or "layout only" state.
- **Every state is on one review page (`/p10-preview`)**, filled with labeled samples.
  No real member, bill, quote, vote, grade or figure appears there.
- **None of this is on the public site.** It all appears only in the review build. The
  public build was checked file by file against the one from before this work: no
  page changed.

## The slots, by phase

Each is behind the one switch `PUBLIC_FUTURE_SLOTS`, tagged `data-future-slot="<phase>"`.
Files, properties and release steps for every row are in [`slots.md`](slots.md).

| Phase | What is in place | Where it sits |
|---|---|---|
| 4 | Overall grade, Consistency count line, five category cards that open to their math, weight sliders, directory cell, compare rows, one methodology section per category, the Rankings page | member page, `/federal`, `/compare`, `/methods`, `/rankings` |
| 5 | Bill summary ("AI summary, reviewed" / "summary pending"), bundled items, stage tracker, what is left, odds as an estimate, upcoming items | bill page, homepage, `/congress` |
| 6 | Context sentence, request-for-comment entry, logged absence result | member timeline |
| 7 | Account control (signed out and in), follow a topic or a bill, six account pages, subscriptions with "Request a state" | header, topic pages, bill page, `/account/*` |
| 8 | My Tools: four tools in the §2 order, each with an entry point and a result layout | `/tools`, header |
| 9 | Fact-check method page in the article template, no method text | `/methods/fact-check`, pointer on `/methods` |
| 11 | States nav item to the existing `/states` (built in (a); nothing under `/ms` or `/states` edited) | header |

## What part 1 built

| Phase | Component | File | Placed in | State in a flag-on build today |
|---|---|---|---|---|
| 4 | Rankings page | `site/src/pages/rankings/[...slug].astro` | `/rankings` (stub from (a)) | Attendance real; Overall + 4 categories no-data |
| 4 | Overall grade, large | `site/src/components/slots/OverallGrade.astro` | member page `mp-slot-overall` | no-data |
| 4 | Verdict line, §2 factual count | `site/src/components/slots/VerdictLine.astro` | member page `mp-slot-verdict` | no-data |
| 4 | Category card (graded / exception / held / none; opens to its math) | `site/src/components/slots/CategoryCard.astro` | member page `mp-cats` + the Consistency lead slot | Consistency held; Attendance real with math; other 3 none |
| 4 | Weight sliders + reset (inert) | `site/src/components/slots/WeightSliders.astro` | member page `mp-slot-sliders` | no-data (no defaults in `thresholds.yaml`) |
| 4 | Directory row cell | `site/src/components/slots/GradeRowCell.astro` | `/federal` `c-p4` column | no-data ("—") |
| 4 | Compare rows | `site/src/components/slots/CompareGrades.astro` | `/compare`, the two reserved slots (overall; categories) | no-data |
| 4 | One section per category on `/methods` | `site/src/components/slots/MethodsCategory.astro` | `/methods` Grades section (the (e) slot); index items now link to them | no-data |
| 4 | Shared category names and measure lines | `site/src/components/slots/categories.ts` | imported by the above | — |
| 11 | States nav item → `/states` | `site/src/components/Layout.astro` (built in (a)) | header, wide nav and menu | verified present in the flag-on build; nothing edited |

Other edits: `site/src/components/ui/SectionIndex.astro` (a reserved index item may carry a
link), `site/src/styles/global.css` (additions only: `.sl-*`, `.rk-*`).

Every component takes its grade words, counts, weights and bars as **properties**. No
weight, bar, grade label or odds figure is written in site code. Sample values will exist
only on `/p10-preview` (part 2).

### The rescale-to-100 note
`OverallGrade` shows "Computed from N of 5 categories (…), with their weights rescaled
to add up to 100." whenever it is given a grade computed from fewer than five
categories (§2 "Consistency timing"). No real page shows it today, because no overall
grade exists and the note would be false (rule 0). It will appear filled on
`/p10-preview`.

### The Attendance card on the member page
- **Flag off (public): unchanged.** The page keeps its "Graded above" card.
- **Flag on:** the same place shows the new card with the real grade.
  - It has a "Show the math" disclosure: formula, inputs (votes cast, votes eligible),
    denominator, and the covered set (members graded, formula version).
  - A delegate's card shows the existing delegate sentence. A member under another
    exception shows the ratified exception label.

## What part 2 built

All files are under `site/src/`. The full per-slot table, with properties and release
steps, is in [`slots.md`](slots.md).

| Phase | Component | File | Placed in | State in a flag-on build today |
|---|---|---|---|---|
| 5 | Bill summary ("AI summary, reviewed" / "summary pending"), full and one-line | `components/slots/BillSummary.astro` | bill page; `components/ActivityItem.astro` (homepage band, `/congress` rows) | summary pending |
| 5 | What else is bundled in / What is left / Odds of passage | `components/slots/BillBlock.astro` | bill page | no data |
| 5 | Stage tracker | `components/slots/StageTracker.astro` (stage names in `slots/phase5.ts`) | bill page | no data |
| 5 | Upcoming items | `components/slots/UpcomingItems.astro` | homepage ("Next week"), `/congress` ("Coming up") | no data |
| 6 | Context sentence (§2 form, two citations) | `components/slots/ContextSentence.astro` | `components/VoteRow.astro` | renders nothing on a real page (§4.5); a review marker on the flag-on rows only |
| 6 | Request-for-comment entry | `components/slots/OutreachEntry.astro` | member timeline, first row | no data |
| 6 | Logged absence result | `components/slots/AbsenceResult.astro` | `VoteRow.astro` absence rows | no data |
| 7 | Header account control (signed out / signed in) | `components/slots/AccountControl.astro` | `components/Layout.astro` | signed out, "Sign in" |
| 7 | Follow a topic / a bill | `components/slots/FollowControl.astro` | `components/TopicPage.astro`, bill page | signed out |
| 7 | Six account pages | `pages/account/<name>/[...slug].astro` with `slots/InertField.astro`, `slots/InertNotice.astro`, `slots/SubscriptionList.astro` | new gated routes | layout only |
| 8 | My Tools page, four tools in §2 order | `pages/tools/[...slug].astro`, `slots/ToolCard.astro`, `slots/tools.ts` | new gated route; header "My Tools" now links to it | entry points, "No result yet." |
| 9 | Fact-check method page, article template, no method text | `pages/methods/fact-check/[...slug].astro` | new gated route; `/methods` Phase 9 place points to it | "The method is not written yet." |
| all | Every state of every component, parts 1 and 2 | `pages/p10-preview/[...slug].astro` | `/p10-preview`, grouped by phase | labeled samples |

Other part-2 edits:
- `lib/flags.ts` and `scripts/check-flag-off.mjs`: the eight new gated routes.
- `slots/routes.ts`: the route names, in one place.
- `slots/CompareGrades.astro`, `BillSummary`, `StageTracker`, `BillBlock`: a `uid`
  property, so two samples on the preview never share an id.
- `slots/MethodsCategory.astro`: a bar's lower bound may be a placeholder string, so the
  preview's sample cutoffs read "00" and never look like a proposed cutoff.
- `slots/categories.ts`: the `RankRow` type; `pages/rankings/[...slug].astro` now draws
  its lists with `slots/RankingList.astro`, the same component the preview shows.
- `styles/global.css`: additions only (`.sl-*`, `.pv-*`, `.rk-name`), plus three
  part-1 label sizes raised from 12 to 13 px (AES-04, below).
- New flag-on test suite: `site/playwright.flag-on.config.ts`, `site/e2e-flag-on/`.

**Forms are inert.** No page has a `<form>`. Every action button is `disabled`. Each
account page and the My Tools page opens with "**Layout only.** … Nothing on this page
is sent or stored." The fields can be typed in, but nothing reads them.

## Flag-off comparison (acceptance item 3)

- **Baseline:** a flag-off build of HEAD `bde355d41`, made before any edit.
  - Manifest: `%TEMP%\p10f\dist-before.json` (script `%TEMP%\p10f\manifest.mjs`).
  - It lists every file in `site/dist` with a SHA-256 of its content.
  - Hashed asset names (`/_astro/<name>.<hash>.<ext>`) are normalized in paths and
    inside file content.
- **After the part 1 edits** (final build, see below):
  - 16,575 files before and 16,575 after.
  - **One difference:** the content of the shared stylesheet `_astro/_slug_.[hash].css`,
    which carries the additions to `global.css`. That is allowed: it is a hashed asset's
    content.
  - **Zero other differences:** every HTML, XML, JSON and script file is byte-identical
    once the asset name is normalized.
- **Problem found and fixed on the way:** a code comment placed between two elements
  in `/methods` added one space to the public HTML. It moved into the frontmatter; the
  page is now identical.
- **After the part 2 edits** (build after the last source edit, same baseline and
  script):
  - 16,575 files before and 16,575 after.
  - **One difference:** the content of `_astro/_slug_.[hash].css` again (the part 2
    additions to `global.css`). Allowed.
  - **Zero other differences.** Every placement, the header's new links, the eight new
    pages and the preview changed nothing in the public build.
  - How this held: no `<style>` block in any slot component (all CSS in `global.css`);
    each reserved outline was replaced by exactly one `FutureSlot`; no code comment
    between elements.
- **Fresh build in part 3** (from an emptied `dist`, after the last source edit): 16,575 files before and 16,575 after; the one difference is again the content of `_astro/_slug_.[hash].css`; 0 other differences.

## Rankings choices (answered 2026-12-10: R1 to R7 accepted as built; R8 changed)

The "Built as (proposal)" column below is the 2026-12-03 text. R8's row is superseded by
the owner's answer above.

| # | Question | Built as (proposal) | Other options, each with its consequence |
|---|---|---|---|
| R1 | How many members each list shows | **10**, plus everyone tied with the 10th | 5: shorter lists, more ties cut off at the edge (shown in full anyway) · 20: fuller picture, twice as long on a phone · whole list: no top/bottom at all, 512 House rows |
| R2 | A tie across the cut-off | **Keep everyone who shares the edge rank** (the House "highest" list shows 16 today: 16 members tie at rank 1) | Cut at exactly 10, by name: a new tie-break the data does not make (not recommended) · show 10 and add "and 6 more share rank 1": shorter, but hides names |
| R3 | The two list headings | **"Highest attendance" / "Lowest attendance"** (per view: "Highest <category>") | "Top 10" / "Bottom 10": shorter, and the count moves into the heading · "Best" / "Worst": an evaluative word, needs your ratification · "Most votes cast" / "Fewest votes cast": exact for Attendance only |
| R4 | Filters | **Chamber** (both side by side by default, or one), **party**, **state** | Drop state: simpler, but no "my state's members" view · add "serving now": hides former members (see R7) |
| R5 | Default view | **Attendance** while it is the only one with data | Overall: the page opens on an empty state until Phase 4 ships |
| R6 | The bottom list's order | **Lowest first** (rank 512, then 511…) | Rank order (503…512): the lowest name sits at the end of the list |
| R7 | Former members | **Shown, as the ranking file ranks them** (the file covers the 118th–119th Congresses; the Senate's lowest today is a member who is no longer serving) | Add a "serving now" filter: one more control · leave former members out: needs a rule the data does not have yet |
| R8 | Two members ranked by the file but under a grade exception (`B001328`, `W000832`: "Too few votes to grade", both rank 1 at 100%) | **CHANGED by the owner, 2026-12-10: exception members under "Not ranked".** They are out of the lists and listed under "Not ranked" with "Too few votes to grade"; everyone else's rank is untouched. (Was: shown at the rank the file gives, with the label beside the name.) | (Alternatives, not chosen: leave them in the lists with the label · leave them out entirely) |

**Not ranked.** Each chamber ends with a "Not ranked" list: the 8 House delegates
("Non-voting delegate", the same words as the reason list on `/methods`), the two House
members under a grade exception (R8, since 2026-12-10) and one senator with no eligible
record (both "Too few votes to grade", the data's exception label).
A disclosure under the lists shows the ranking file's own methodology text, word for
word. That text explains the chamber rule, the ties, and why delegates are not ranked
on attendance.

## Part 2 choices (answered 2026-12-10: S1 to S8 accepted as built)

| # | Question | Built as (proposal) | Other options, each with its consequence |
|---|---|---|---|
| S1 | Names of the new review-only pages | `/account/sign-up`, `/account/verify`, `/account/sign-in`, `/account/reset`, `/account/settings`, `/account/subscriptions`, `/tools`, `/methods/fact-check`; the `/methods` pointer is `#fact-check` | `/signup`, `/login` at the top level: shorter, but six account pages spread across the site's top level · `/my-tools`: matches the menu words, longer. All names sit in `lib/flags.ts` and `slots/routes.ts`, so a rename is one edit each |
| S2 | Which places "Request a state" lists | **Every state, DC and the territories, minus Mississippi** (already covered) | States only: shorter list, but DC and territory readers cannot ask · states and DC only: same, minus the territories |
| S3 | The "layout only" notice on account and tool pages | "**Layout only.** Accounts do not exist yet. Nothing on this page is sent or stored." (tools: "The tools do not exist yet.") | No notice: the pages look live but do nothing (not recommended) · a banner across the whole page: louder, more space |
| S4 | What the follow buttons promise | Bill: "Email when it is scheduled for a vote, and the result." Topic: "Email when any bill on it moves." | Say nothing until Phase 7 decides the emails: shorter, but the reader does not know what following does |
| S5 | My Tools words | Lead "Four tools that put your own views next to the record, so you see where you and the other side actually differ." and one placeholder line per tool (below) | Leave the descriptions empty until Phase 8: the page shows only four names and "Start" |
| S6 | Account pages' look | **Article template** (one reading column), headings one step below a section head (17 px), because each page is a short form | Full section heads (24/28 px serif): matches long pages, but a two-field form gets a large heading per field group |
| S7 | Buttons on the layout-only pages | **Look like the finished buttons** but are `disabled` (cannot be clicked or reached by Tab), so the page shows the final look | Grey them out: clearer that they do nothing, but the screenshot no longer shows the real design |
| S8 | Bill stage names | "Introduced", "Committee", "Floor vote", "Other chamber", "To the president", then "Became law" or "Died" | Phase 5 may split or merge stages from its own data; the list lives in `slots/phase5.ts` |

**Built as the spec says, not a choice:** when a vote has no context sentence, a real
page shows nothing (§4.5). The flag-on build marks those rows with "Context sentence:
none on record for this vote." so a reviewer can see the place; `markEmpty` is dropped
on release (see `slots.md`).

## Every new visible string (placeholders until the owning phase ratifies)

**`/rankings`** (flag-only page):

- Lead: "Members ranked on each grade, always within their own chamber. Pick a view, then narrow the list by chamber, party or state."
- View buttons: the §2 names, plus "Overall".
- Filter labels and first options: "Chamber", "Party", "State", "Both, ranked separately", "All parties", "All states". Party names: "Democrat", "Republican", "Independent".
- Filter note: "A filter narrows the list. It never changes a rank: each member keeps their rank in their whole chamber."
- Attendance note: "Ranked by the share of eligible recorded votes cast, within each chamber. Members with the same figure share a rank and are listed by name."
- Counts: "N ranked members" before any filter is applied; "N ranked members match" / "1 ranked member matches" after.
- Row and list labels: "tied", "All, by rank", "Not ranked", "No ranked member matches these filters."
- Disclosure: "How this ranking works, and who is not ranked".
- Empty states: "No overall grade yet, so there is no overall ranking." and "No <Category> grades yet, so there is no <Category> ranking."

**Report card** (member page, flag on):

- "Overall grade" and "No overall grade yet."
- "Consistency" and "No count yet."
- The filled line is §2's: "Voted against N of M stated priorities."
- Card states: "Held", "Not yet graded" (kept from (c)), "Not graded".
- Consistency held note: "Not graded until the site can tell a compromise from a vote against a stated priority, so no member is marked down for a compromise."
  - §5 Phase 4's wording uses a word on the banned list, so it cannot be rendered.
- Card links: "Open the formula" (kept from (c)) and "<Category> on the methodology page".
- Math disclosure: "Show the math", "Formula", "Inputs", "Denominator", "Covered set".
- Attendance math:
  - "Recorded votes cast, divided by the recorded votes they were eligible for, as a percentage."
  - "N recorded votes cast", "N recorded votes they were eligible for", "N eligible recorded votes".
  - "N members graded on attendance (formula version V)".
- Sliders:
  - "Weights" and "Slide to set your own weight for each category. The published default stays shown beside it."
  - "Yours N", "Default N", "Your total N", "Reset to defaults".
  - No-data: "No published default weights yet, so there is nothing to adjust."
- Rescale note: "Computed from N of 5 categories (…), with their weights rescaled to add up to 100."

**Directory:** "—" with "No overall grade yet" for screen readers.

**Compare:**

- "Overall grade, side by side", "Categories, side by side", "Overall grade".
- "Not yet graded".
- "Attendance, the one graded category, is compared above."

**`/methods`:**

- Sections: "Consistency", "Effectiveness", "Bipartisanship" and "Responsiveness", each with its measure line (kept from (c)).
- No-data lines: "No formula published yet." and "No grade bars ratified yet."
- New section ids, flag-on only: `#grade-consistency`, `#grade-effectiveness`, `#grade-bipartisanship`, `#grade-responsiveness` (the `#grade-attendance` pattern). **Accepted as built, 2026-12-10**, with the route names (S1).

### Part 2 strings

The §2 fixed forms are used as written: "AI summary, reviewed", "summary pending",
"No response", the context sentence "This bill also contained X. [Name] publicly
opposed X on [date].", and the odds line labeled "An estimate": "Of bills that reached
this step (step), X% became law."

**Bills (Phase 5):**

- Headings: "What it does", "What else is bundled in", "Where it stands", "What is left before it becomes law", "Odds of passage", "Coming up" (`/congress`), "Next week" (homepage).
- Stage words: "done", "current step", "not reached"; end row "Became law or died" until known.
- No-data lines: "Nothing listed yet.", "Stage not worked out yet.", "Not worked out yet.", "Nothing: the process has ended for this bill.", "No estimate yet.", "No upcoming items yet."

**Member timeline (Phase 6):**

- "Request for comment"; "Sent X. No reply yet."; "Answered X. Read the reply"; "No requests for comment on record."
- "Logged result"; "Office asked X. No reply yet."; "No result logged for this absence."
- Review marker, flag-on only: "Context sentence: none on record for this vote."

**Accounts and following (Phase 7):**

- Header: "Sign in"; signed in: the initials and "Account".
- Follow: "Sign in to follow this topic/bill", "Follow this topic/bill", "Following", "Stop following", and the two notes in S4.
- Page titles: "Create an account", "Check your email", "Sign in", "Reset your password", "Account settings", "What you follow".
- Leads: "An account lets you follow topics and bills and get an email when they move." · "We sent a link to the address you gave. Open it to confirm the address and finish creating your account." · "Enter the email address on your account. We will send a link to set a new password."
- Fields: "Email", "Password", "New email address", "Current password", "New password".
- Buttons: "Create account", "Send the link again", "Sign in", "Send a reset link", "Change email", "Change password", "Delete my account", "Sign out", "Withdraw", "Request this state".
- Links: "Already have an account? Sign in", "No account yet? Create one", "Forgot your password?", "Wrong address? Start again", "Back to sign in", "Topics, bills and state requests", "Account settings".
- Settings: "What you follow", "Email", "Password", "Delete your account", "This removes your account and everything stored with it: your email address, what you follow, and your tool results. It cannot be undone."
- Subscriptions: "Topics", "Single bills", "Request a state", "Get one email when the site adds a state's legislature.", "State", "Choose a state…", "You follow no topics.", "You follow no single bills.", "You have requested no state."
- Notice: S3.

**My Tools (Phase 8):**

- Names (§2): "Top 3 across the aisle", "Laddered quiz", "Challenge my stance", "Drift check-in".
- Descriptions: "The three members of the other party you agree with most on recorded votes, and the three you agree with least." · "Questions that start broad and narrow step by step, from a general view to specific bills." · "Pick a position you hold and see the strongest recorded arguments and votes on the other side." · "Every so often, answer the same questions again and see what has changed since last time."
- "Start", "Your result", "No result yet.", "Agree with most", "Agree with least", "Your answer:", "Your stance:", "Since …", "Then:", "Now:".

**Fact-check method (Phase 9):** title "Fact-check method", "The method is not written yet.", "Back to the methodology"; on `/methods`: "The fact-check method has its own page".

**`/p10-preview`:** every value is a sample and says so ("Sample Member A", "Sample label for grade B", "00"). The sliders' sample defaults are 20 each and are labeled "equal weights, not the published ones". Sample grade cutoffs read "00", so none looks like a proposed cutoff. Nothing on the preview carries `data-grade-label`.

## AES re-check (part 2)

AES-01 to AES-07 on every gated surface; AES-14, AES-15 and AES-30 in their filled
states on `/p10-preview`. Checked on scratch screenshots at 390 and 1440 px of the bill
page, `/tools`, `/account/settings` and each preview section; part 3 takes the
committed set.

| Item | Result |
|---|---|
| AES-01 Title hierarchy | Every new page title is `PageTitle`; `/p10-preview` phase groups use `SectionHead`. Blocks inside a page use one smaller sans head (17 px). Account pages: see S6. |
| AES-02 Fewer panels | Rules and spacing only. The one box is the dashed "Layout only" notice, which leaves with the feature. |
| AES-03 One job per color | Stage marks, odds and outcomes in ink. Teal only on things you act on (links, buttons, "Following", the account control and its initials). Grade colors appear only on grade letters (preview samples). Exception: the preview's own state labels are teal as a review marker; they leave with the page. |
| AES-04 Readable secondary text | Secondary sentences 14 px, labels 13 px. **Fixed in this part:** six uppercase labels from (f) were 12 px (three from part 1: `.sl-k`, the math list terms, `.rk-h4`; three from part 2: `.sl-tag`, `.sl-ladder-level`, `.pv-state`) and the initials 11 px. All now use the 13 px label size; the initials circle grew from 24 to 28 px to fit. Flag-on only. |
| AES-05 Buttons vs selections vs links | Primary, secondary, selected ("Following") and link-style buttons from (a), 44 px tall. Disabled buttons are `disabled`: no click, no Tab stop. See S7. |
| AES-06 Wordmark + active nav | On `/tools`, "My Tools" has the teal underline and `aria-current="page"`. On an account page the account control takes `aria-current` and a teal border. |
| AES-07 Reading widths | Account and fact-check pages use the article template (68 ch). `/tools` uses the page width for its two-column card grid; each text line stays inside the measure. |
| AES-14 Planned items after the record | Unchanged on real pages: the Phase 5–7 places fill (d)'s and (c)'s reserved positions one for one. On the preview, a category card moves from planned (held, none) to graded with the same card and no layout change. |
| AES-15 Balanced header | Filled only on the preview: the large overall grade with its label, then the Consistency count line. On the member page the overall place keeps its reserved height (see "Still open"). |
| AES-30 Compare on a phone | Filled compare rows on the preview stack at 390 px: each member's name sits beside each grade, three members per measure, no sideways scroll. |

## Acceptance (part 3, 2026-12-03)

Every item of `docs/design/p10/prompts/06-rankings-and-slots.md` was run on fresh builds
made after the last source edit (HEAD `e50ee5494`, no file under `site/src` changed
afterwards). Logs are in `%TEMP%\p10f`.

**Flag off**

| # | Item | Result |
|---|---|---|
| 1 | `uv run ruff check .` | All checks passed |
| 2 | `cd site && npm run build` | 13,193 pages, built from an emptied `dist` |
| 3 | Fresh manifest against the baseline (`dist-before.json`, HEAD `bde355d41`) | 16,575 files before, 16,575 after. One allowed difference: the content of `_astro/_slug_.[hash].css` (the `global.css` additions). **0 other differences.** Only hashed asset names and their contents differ. |
| 4 | `uv run checks` | ALL CHECKS PASSED: banned words, symmetry, classification, integrity (10/10 House and 10/10 Senate rolls cross-checked), ms. About 20 min. |
| 5 | The twelve `test:*` scripts | All OK: links, file-count (16,575 of 20,000), metrics-sections, grade-labels, feed-ids, action-rows, motions, priorities, senate-notice, ms-date, flag-off (13,200 files; none of the 10 gated routes, no link to one), p10-contract (70 anchors) |
| 6 | `npx playwright test` (all of `site/e2e`, widths spec included) | 246 passed, 1 skipped. The skip is an existing data-conditional `test.skip` in a spec this increment did not touch. |
| 7 | `npm run test:lighthouse` (3 runs per page, bar 0.90, not lowered) | Exit 0. Median performance / accessibility: `/` 1.00 / 1.00 · `/federal` 0.99 / 1.00 · `/states` 1.00 / 1.00 · `/m/A000055/1` 1.00 / 1.00 · `/v/h-118-1-0021` 1.00 / 1.00 · `/b/hres5-118` 1.00 / 1.00 · `/methods` 1.00 / 1.00 · `/ms` 1.00 / 1.00 · `/ms/m/ms-12068/1` 1.00 / 1.00. The lowest single run was 0.99. |
| 8 | The five pytest files, `CI=true GITHUB_ACTIONS=true` | 176 passed, 1 skipped (17 min 53 s) |

**Flag on** (`PUBLIC_FUTURE_SLOTS=on npx astro build --outDir dist-flag-on`, from an emptied folder)

| # | Item | Result |
|---|---|---|
| 9 | Build; `test:flag-off` pointed at it | 13,203 pages. The check **fails** (26,416 problems) and names every gated route: `/rankings`, `/p10-preview`, `/account/sign-up`, `/account/verify`, `/account/sign-in`, `/account/reset`, `/account/settings`, `/account/subscriptions`, `/tools`, `/methods/fact-check`. |
| 10 | `npx playwright test -c playwright.flag-on.config.ts` | 94 passed. axe (WCAG 2 A and AA) and no sideways scroll at 320, 390, 768 and 1440 px on all 10 gated routes plus `/`, `/congress`, a bill, two member pages, `/federal`, `/compare`, `/methods` and a topic page. |
| 11 | The banned-words patterns over every file in `site/dist-flag-on/` | 16,585 files in the folder. **13,265** are text files of the types the real check reads (13,203 `.html`, 48 `.json`, 7 `.js`, 5 `.css`, 2 `.txt`); I also scanned all 2,699 `.xml` feeds. **0 hits** with the real check's whole-word patterns. A plain-substring pass found 9 non-hits, all "Auxiliary" or "Domiciliary" inside real bill titles. 618 `.jpg` and 3 `.woff2` files are binary. |
| 12 | No real member, bill or figure beside sample content; every sample labeled | See below. |

### How item 12 was checked

1. **On `/p10-preview`** (a script over the built HTML):
   - 0 of the 638 member names, and 0 of their 473 distinct last names, appear. 0 bill numbers. 0 links to a member, bill or roll page.
   - 0 `data-grade-label` stamps, so no sample is dressed as a ratified grade word.
   - The page opens with "Every value below is a sample." All 29 state labels name what they show (sample, no data, or the state itself).
   - Every figure on the page, listed: `00` (29 times: the placeholder for any value, including the grade cutoffs and the odds), `20` (the equal sample weights), `100`, `2 of 7` (the sample count), `4 of 5`, stage and heading numbers, and two fixed texts kept from earlier increments ("within 14 days", "44 pixels"). None is a real figure.
2. **On the rest of the site** (13,202 other built pages): 0 contain any sample-content word ("Sample Member", "Sample label", and so on).
3. **One real page of each slot type, with JavaScript off** (the text inside every `data-future-slot`): the homepage, `/congress`, a bill, two member pages, `/federal`, `/compare`, `/methods`, a topic page, `/rankings`, `/tools`, the fact-check page and three account pages.
   - Each shows a no-data state ("summary pending", "No upcoming items yet.", "No overall grade yet.", "Not yet graded", "No requests for comment on record.", "The method is not written yet.", "Layout only.") or real data that exists today (the Attendance card, the Rankings lists).
   - None shows sample text.
4. **Pictures:** the 60 screenshots below were looked at as well.

### Four-width result

At 320, 390, 768 and 1440 px, every gated page, the preview and the pages that carry slots pass axe (WCAG 2 A and AA) and do not scroll sideways (item 10, above). The header with the sign-in control and the My Tools and States items is one row at all four widths (`flag-on-header-320.png` to `-1440.png`). The default suite's `e2e/widths.spec.ts` ran inside item 6 (flag off).

## Screenshots

60 PNGs in this folder, each reduced to 256 colors (3.2 MB in total), taken from `site/scripts/p10-shoot.mjs` (`--max 2400` at 390 px and `1800` at 1440 px, `--settle 3500`) and, for the two views it cannot reach, a small scratch script. The preview groups are shown whole, not cropped.

- **Flag on, 390 and 1440 px (`flag-on-<page>-<width>.png`):**
  - Rankings: the Attendance view (`rankings`), the overall no-data view (`rankings-rk-overall`), filtered to Republicans in Texas (`rankings-filtered`)
  - `member-house`, `federal`, `compare`, `bill`, `congress`, `home`, `topic-policy-area`, `methods`
  - the six account pages, `tools`, `methods-fact-check`
  - `p10-preview-p4`, `-p5`, `-p6`, `-p7`, `-p8`, `-p9`, `-p11` (one per phase)
- **Header at 320, 390, 768 and 1440 px:** `flag-on-header-<width>.png`.
- **Flag off, 390 and 1440 px:** `flag-off-home-<width>.png` and `flag-off-member-house-<width>.png`. They show no sign-in control, no Rankings, States or My Tools item, and no report-card slot.

## What I stopped on

Nothing. No item failed, no fix was needed in part 3, and no file outside the May-touch list was edited. Part 2 changed part 1's flag-on-only label sizes (three labels, 12 px to 13 px) and made the preview's sample cutoffs read "00"; both are described above.

## Test edits

None. No existing assertion or selector changed, in any of the three turns. The default suite (`site/e2e/`) was not edited and ran unchanged (246 passed).

New, part 2: the flag-on suite (acceptance item 10), outside `site/e2e/` so the default
suite keeps testing the public build.
- Run: `npx playwright test -c playwright.flag-on.config.ts` after a flag-on build to
  `site/dist-flag-on`. It serves on port 4330.
- `e2e-flag-on/slots.spec.ts`:
  - axe (WCAG 2 A and AA) and no sideways scroll at 320, 390, 768 and 1440 px on every
    gated route (read from `flags.ts`) and nine pages that carry slots;
  - `test:flag-off` pointed at the flag-on build fails and names every gated route;
  - account and tools pages say "Layout only.", have no `<form>` and no live button;
  - the fact-check page has no method text;
  - the preview labels its samples and stamps no `data-grade-label`;
  - the header's Phase 7, 8 and 11 places; the member report card; the bill summary tag.
- `e2e-flag-on/rankings.spec.ts`: default view, every rank equals the file's before and
  after a filter, ties at the edge kept, delegates not ranked, JavaScript off.
- On release, a phase moves its assertions into `site/e2e/` (`slots.md`, step 5).

## Still open

- The strings above stay placeholders until their owning phase ratifies them. (R1 to R7, S1 to S8 and the `/methods` section ids: accepted as built; R8: changed. See "Owner answers 2026-12-10".)
- **Default weights.** §2 ratifies 40/20/15/15/10, but they are not in
  `data/config/thresholds.yaml`, so no real page passes them (rule 5, §6). Phase 4
  writes them there.
- The member-page overall slot keeps its reserved 120 px height from (c), so its
  no-data state leaves space under one line (visible in `flag-on-member-house-390.png`).

## Closing, for the owner

**Open these first:** `flag-on-rankings-390.png`, `flag-on-member-house-390.png`, `flag-on-bill-390.png`, `flag-on-tools-1440.png` and `flag-on-p10-preview-p5-390.png`, in this folder. Then the three tables of choices below.

**Answered 2026-12-10:** (f) approved as built; R1 to R7, S1 to S8 and the `/methods` section ids accepted as built; R8 changed (exception members under "Not ranked"). See "Owner answers 2026-12-10" at the top. The text above this line is the 2026-12-03 hand-off, kept as written.
