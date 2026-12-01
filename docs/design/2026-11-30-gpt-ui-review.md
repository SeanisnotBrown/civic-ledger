# Outside UI/UX review and draft design-pass prompt (ChatGPT, 2026-11-30)

**Source:** ChatGPT with browser control, reviewing the live site at civicledger.net on 2026-11-30, after being told the 11-phase plan. Not ratified. The owner's rulings below override anything in the ChatGPT text that conflicts.

## Owner rulings, 2026-11-30 (override the draft below)

1. Phase 10 pulled forward. Runs on branch `p10-design` cut from origin/master. Rule 3 stays; this is a recorded exception. Rebase onto master after the open Phase 3 preview branches merge. No merge to master without the owner's yes.
2. Design for the finished product (phases 4-9, 11). Slots for unbuilt phases are gated behind one build-time flag, off by default. No "Coming" labels on the public site.
3. Homepage order is spec section 4.1: intro, then lookup, then In Congress, then stats. Ratified headline stays. AES-08 rejected; AES-09 open for the executor to propose.
4. Hero evidence demo: statement -> named measure -> recorded vote -> Consistency on the five-category card. Generic labeled illustration until an owner-approved pairing exists. No invented names, quotes, votes, or scores.
5. Category name stays **Consistency** (not "Honesty"). It is the headline category.
6. Primary nav: Members, Congress, Rankings, Methodology. Rankings is new, gated until Phase 4 grades exist. Compare lives in the directory and on profiles only; existing compare URL preserved. States tab hidden; `/ms` untouched.
7. Dot graph axis: party-majority rule already in section 2. No new definition.
8. Visual direction: executor proposes 2-3 directions (ChatGPT's newsroom direction is one; opensecrets.org aesthetics-only and the Sol audit inform the others). Owner picks before any build. No hex, font, or copy mandated in the spec.
9. Mobile-first. Verify 320, 390, 768, 1440.
10. Increments by page: (a) shell, nav, type scale, palette, components; (b) homepage; (c) member page, directory, compare; (d) Congress, bills, roll calls, topics; (e) methodology, pairing, corrections, privacy, 404; (f) Rankings and gated slots for phases 4-9. Each ends with desktop and mobile screenshots in `docs/design/p10/<increment>/` and a STATUS.md update. Owner approves from screenshots before the next increment.
11. All existing build checks stay green. No route, anchor, query parameter, feed, or data contract changes.

---

## ChatGPT text, verbatim

Sean, the redesign should lead with the **overall report card**, make **Honesty** its most prominent category, and let readers open the evidence behind any judgment. Attendance is the first live result in that design. The Phase 10 work can happen now while statements, formulas, and later features ship in the order you laid out.

### Revised UI/UX review

| Surface | What the Phase 3 snapshot gets in the way of | What I'd change |
|---|---|---|
| **Homepage** | The headline makes the case for tracking Congress, but the first screen never shows what Civic Ledger does with the record. Name search is a small link under the state picker. | Give lookup equal billing with the introduction. Use the open space for a short animated example that connects a statement and vote to the **Honesty** category on a five-category report card. Follow it with current House and Senate reporting, then stats and rankings. |
| **Members directory and Compare** | The attendance histogram pushes search down. `Mississippi` returned no results while `MS` worked. Adding a member to Compare cleared my search. On a phone, the grade was mostly offscreen in the wide table. | Put lookup and results first. Keep filters and comparison selections intact. Give mobile results readable cards. Build Compare around the overall grade and the five categories, with the inputs behind each result available. |
| **Member profile** | Mike Ezell's attendance card gets the strongest placement, followed by a grid dominated by **Not yet graded** cards. I had to scroll past committees and bill lists to reach Activity. | Put the photo, overall grade, Honesty result, and one-sentence verdict up top. Give the five categories compact detail controls and make **Stated priorities** and **Timeline** reachable from the first screen. A verdict should lead directly to the evidence, including a verified objection to another provision when one exists. |
| **Congress, bills, and roll calls** | **In Congress** makes readers get through six ordering rules before the first result. The H.Con.Res. 93 timeline repeats events from different sources. **Senate Roll #269** has a useful tally but leads with its roll number and makes readers scan a long list of names. | Surface **This week, Next week, Passed, and Died** for both chambers. On a bill, lead with what it does, where it stands, and what comes next. On a roll call, lead with what the chamber decided and let visitors find their member's vote. |
| **Grades and methodology** | Compare showed Ezell and Thompson with different letter grades beside the same rounded **97%**. The published cutoff explains the difference, but the interface hides it. The statement-pairing rules sit deep in member activity. | Put **How this was graded** beside the grade. Show the precision, cutoff, and evidence needed to explain it. Show when a reader's weights differ from the published default. Give the Phase 9 fact-check method a clear home in Methodology. |
| **Accounts, tools, and states** | The live navigation gives upcoming features no obvious home. The homepage state picker I tested was a federal delegation lookup. | Reserve a home for account controls and **My Tools**. Treat `/ms`, which you identified as the existing Mississippi section, as the first state implementation. Preserve its direct access and keep the **States** tab hidden until the federal release is ready. |

My recommendation is a clean editorial layout with warm neutrals, deep ink text, and one distinctive accent. Let the homepage carry the strongest motion. On record pages, the hierarchy should do the work: **verdict -> why -> source**. The scope below follows your updated 11-phase plan.

### Ready-to-paste Claude prompt (ChatGPT draft; superseded by the Phase 10 increment prompts Fable writes)

```text
Implement the Civic Ledger design pass in the existing repository. This is Phase 10 pulled forward while Phase 3 is underway. Phases 1 and 2 are complete. Design for the finished product and preserve the planned release order. Wire features and data that exist today. For upcoming work, implement the layout, navigation destination where appropriate, and reusable component states so each phase can launch without redesigning the site. Do not deploy.

PRODUCT AND AUDIENCE

Civic Ledger helps people vet members of Congress on what they say versus what they do. It also helps readers keep up with what the House and Senate are voting on, passing, and killing. Make the experience useful to someone who knows almost nothing about politics and to someone who follows Congress closely. Younger readers are a primary audience. Put the answer or action first, give the essential numbers next, and make supporting evidence and technical detail easy to reach.

Federal House and Senate are the main product. Mississippi already exists at /ms and is the first state implementation. Preserve it and its existing routes, data, and functionality. Reserve a separate States tab and keep it hidden until the owner enables it after federal is ready. Design the state structure to support adding states one at a time. Do not mix state legislators into federal results.

Before editing, inventory routes and aliases, anchors, query parameters, member and bill data, grade logic, approvals, search, filters, pagination, comparison state, official source links, feeds, and the /ms section. Preserve existing data, routes, links, feeds, and functionality as you change the presentation. Use the repository's existing stack and build conventions.

Use real inputs or clearly labeled states for Coming, Insufficient evidence, and Unavailable, as applicable. Never present a placeholder as a real grade, match, forecast, schedule, or fact check. Use approved definitions and cutoffs where available. Leave missing formulas, weights, cutoffs, data requirements, and prediction or matching rules for their designated phase.

VISUAL DIRECTION AND NAVIGATION

Recommend a modern editorial palette with a warm neutral canvas, deep ink text, a single strong accent, and an optional dark evidence panel. Recommend a distinctive display typeface and highly legible UI typography with tabular figures. Keep palette, type choices, and homepage copy easy for the owner to change. Do not mandate hex values, font families, or final headline wording. Use typography and spacing to establish hierarchy. Avoid a generic dashboard aesthetic and omit any values or principles section.

Use the wordmark for Home. Give Members, Congress, Rankings, and Methodology clear primary destinations. Put Compare in the member directory and on profiles, retaining the existing comparison URL. Give Congress visible House, Senate, and Topics destinations, and use contextual breadcrumbs for bills and roll calls. Reserve Sign in and account controls for Phase 7 and a My Tools destination for Phase 8. If you expose an upcoming destination, give it an honest Coming state with a usable return path. Keep the States tab hidden until release. On mobile, keep member search and a labeled menu easy to reach.

HOMEPAGE

1. Welcome and lookup. Use short, editable copy that explains what Civic Ledger is, why a voter would use it, and what they can do immediately. Give the first screen a clear member search by name or state, a federal delegation picker, and a route to current congressional activity. Keep the introduction welcoming and free of stats panels.

2. Evidence demo. Create a one-time animated sequence showing a public statement connecting to the same named measure, the actual vote, and the Honesty category on a five-category report card. Make clear that Honesty is the headline category and the overall grade draws on five categories. Use an owner-approved example where available. Otherwise use a labeled illustration with generic content and no invented quotes, vote positions, or scores. Keep all labels and links readable throughout. Link to the statement and vote rules.

3. Congress now. Below the intro, show House and Senate activity for This week and Next week, plus Passed and Died. Lead with measure, chamber, action, and date. Separate a scheduled vote from a recorded outcome. Distinguish chamber passage, enactment, a failed procedural vote, and a measure that failed. Link to the bill and roll call when available. Use published schedules and documented actions. Show a specific status where a schedule or classification is unavailable.

4. Stats and performers. Put compact metrics and top/bottom performers below the congressional reporting. Each metric must link to a filterable results list with the applicable period and population. Reserve overall and category ranking slots. Populate them only when the relevant grades and ranking rules are available. Omit dataset-size and coverage-stat panels from the homepage.

PHASE 3 - STATEMENTS AND STATED PRIORITIES

Build an evidence view for individually owner-approved, hand-curated statements. Show the verbatim quote, date, original and archived sources where available, the same named measure, the roll-call question and stage, the member's recorded position, and the official vote source. Preserve existing pairing rules and approval gates. Make evidence items directly linkable.

Give Stated priorities its own profile section. Show what the member publicly says matters most, supported by campaign issue pages and repeated statements. Keep the sources visible. Distinguish broad priorities from statements tied to a specific measure. Preserve the existing review and display rules and show a useful empty state when coverage is thin.

PHASE 4 - GRADES, MEMBER PROFILES, AND COMPARISON

Build the overall grade and five category grades into one report card:
- Honesty / Say vs. Do. The headline category. Show how often a documented public position conflicts with a vote on the same measure under the approved formula.
- Attendance. Show recorded participation and missed votes, with a reason when a trustworthy source provides one.
- Bipartisanship. Show the approved measures of working with the other party and how the formula rewards or penalizes the behavior it measures.
- Effectiveness. Show legislative output under the approved formula.
- Responsiveness. Show whether the office answers requests for comment under the approved formula.

Put the formula, pass/fail cutoffs, inputs, time window, and evidence coverage within reach of each grade. Apply the same standard across parties. Give direct, evidence-backed verdicts when a result supports one. Never assert motive. Label Attendance as the only live category today. Reserve prominent overall and Honesty slots with clear availability states. Do not compute an overall grade from attendance alone.

Design working weight sliders when the approved scoring model supports them. Show the current weights, label Published default versus Your weights, offer Reset to default, and make the resulting grade traceable to its inputs. Use the approved treatment of missing categories. Do not invent default weights or silently redistribute weight when a category is unavailable.

Build the member page in this order:
1. Photo, name, large overall grade, and short verdict before the first scroll. Make Honesty prominent in this same area. Provide How this was graded and Compare.
2. District, chamber, party, and time in office.
3. Five category results with quick hover detail, equivalent keyboard and tap access, and a click-through to the formula and evidence.
4. Historical dot graph showing where votes land relative to party majorities. Label the time window, legend, counts, and exclusions. Provide a text equivalent. Distinguish observed alignment from the Bipartisanship grade.
5. Stated priorities with sources.
6. Committees, sponsored bills, and cosponsored bills.
7. Newest-first timeline of votes, statements, and other public actions. Keep its current filters, pagination, full titles, vote explanations, and source links. Add section links near the top so readers can jump directly to the timeline or evidence.

In the directory, put lookup and filters above charts. Make full state names and abbreviations work. Preserve search, filter, scroll, and selection state when adding to Compare or returning from a record. Make mobile results readable without horizontal swiping. Keep the existing two-to-four-member Compare flow and URL format. Align category rows, show comparable scales and denominators, and display enough precision or cutoff context to explain different grades near a boundary. Give Rankings filterable overall and category views with top and bottom performers where data supports them.

PHASE 5 - LEGISLATION

Give Congress the same week, next week, passed, and died structure as the homepage. Make House and Senate easy to navigate. Preserve the existing activity ordering as an option, and put official wording and source links within reach of each item. Make Topics discoverable and searchable while preserving official classifications, detail routes, and feeds.

On bills, lead with the title, labeled AI-written plain-language summary, status, and next known step. Tie each summary to the source text and version used. Preserve the official text and full source history. Provide a stage tracker with completed and remaining steps appropriate to the measure. Add a clearly labeled likelihood-of-passage slot with an as-of date and method link when an approved forecast exists. Keep the stage tracker and forecast distinct. Use a coming state for unsupported summaries or forecasts.

On roll calls, lead with the measure, what the chamber voted on, outcome, and tally. Keep the official question, motion type, chamber, date, roll number, party breakdowns, and source. Add member lookup and useful filters to the individual positions. Keep Present and Not voting distinct from Nay.

PHASE 6 - BENEFIT OF THE DOUBT

Place context beside the statement and vote. If the member publicly opposed another provision in the relevant bill version, show that provision and the sourced objection. Label it as a documented explanation if the member gave it as their reason. Otherwise show it as relevant context without claiming it caused the vote. If their office was asked for comment, show when it was asked and the documented response or "No response as of [date]." Keep no outreach on record distinct from outreach with no reply. Carry material context into any shareable verdict or evidence card.

PHASE 7 - ACCOUNTS AND ALERTS

Design email/password registration, sign-in, password recovery, and account settings. Include topic selection and controls to follow a single bill through passage. Design simple email alerts for actions on matching bills and for members' public comments, with direct links to the record and clear notification and unsubscribe controls. Preserve anonymous browsing and existing public feeds. Return users to the relevant bill or topic after sign-in.

Wire supported functionality to existing infrastructure. If authentication, subscriptions, or delivery are not ready, leave clear component states and integration points for Phase 7. Never show a successful sign-in, follow, or alert for an unsupported action. Write the Privacy page around what is actually collected and how it is used. Clearly label future practices when described.

PHASE 8 - ANTI-ECHO-CHAMBER TOOLS

Reserve My Tools layouts for:
- Across-the-aisle matches showing the members in the other party with whom a user would agree most and disagree most.
- A laddered issue quiz with follow-up questions that capture reasons behind positions and a results view showing where the user lands.
- A Challenge my stance tab that tests a user's position against sourced factual evidence.
- A recurring drift check-in and a view showing how the user's positions shift over time.

Create the entry points, result structures, and coming states. Use approved scoring, matching, and evidence rules when available. Do not produce matches or inferred positions without the inputs and rules they require.

PHASE 9 - FACT-CHECK METHOD

Create a clearly linked home under Methodology for the published process used to check claims from the left and the right. Give it a Coming state until the owner-approved method exists. Preserve existing grade, source, and statement-pairing explanations and deep links. Put the appropriate explanation beside the relevant judgment, not only in the footer.

PHASE 11 - STATES

Keep /ms working as the first state section. Build the shared state navigation and component structure so the owner can add states one at a time. Label jurisdiction and coverage on individual state pages. Keep the public States tab hidden until the owner enables it.

MOBILE, ACCESSIBILITY, AND PERFORMANCE

Verify at 320, 390, 768, and 1440 px. Keep the profile's identity, overall grade, and verdict prominent on phones. Use vertical member cards and metric-by-metric comparisons with the member name beside each value. Ensure search, sliders, disclosures, filters, and menus work with touch and keyboard. Target WCAG 2.2 AA. Use readable focus states, labeled controls, text equivalents for charts, and status labels alongside color. Honor reduced motion. Keep core content and links available before animations run. Avoid looping motion, scroll hijacking, oversized assets, and loading the full record dataset on the homepage.

VERIFY AND HAND OFF

Run the project's build, lint, and tests. Verify existing routes and anchors, /ms direct access with States hidden, feeds, statement approvals, official records, comparison URLs, and browser Back behavior. Specifically test full state-name versus abbreviation search, adding to Compare without losing results, an attendance comparison across the 97% cutoff, and a profile with no overall grade or approved statements. Test anonymous access and only exercise supported account or alert flows in a test environment. Capture desktop and mobile views of Home, Members, a profile, Congress, and a bill. Finish with what shipped, what you verified, and a phase-by-phase list of slots awaiting data, approved rules, or integrations.
```
