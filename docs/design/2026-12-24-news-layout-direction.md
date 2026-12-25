# News layout direction (2026-12-24)

Guide for the site's reader-facing layout and look. Where it conflicts with docs/design/2026-12-17-redesign-prompt.md or IMPLEMENTATIONv4.md, this document wins (owner direction, 2026-12-24). Everything it does not mention stands: rule 0, the data contracts, every "Stands" row in IMPLEMENTATIONv4.md section 2.3, and the gates.

## 1. Owner direction (Sean, 2026-12-24, in chat with the copilot; his words)

1. "Figure out a new layout and design for the site that is more digestible. I want this to be a site that makes it easier to get young people engaged in politics and to show the truth and not have to force people to make politics a second job to understand the truth."
2. "I don't want a cringe mission statement. I wanted a modern news like layout. I want data visualized so they can see a story and not have to think about what they read."
3. "Think like how ground news or other news websites layout looks."
4. Shown the phone sketch in section 3, he said: "Yes this is good." Then: "Make all the decisions but implement these changes. Landing page should look like a Fox News or CNN. Keep away from too many words or AI slop design."
5. 2026-12-21: he rejects the published V4 homepage (STATUS.md FIRST ACTION 1 lists the specifics).
6. 2026-12-24 19:42 CT, answering two questions from the copilot in one message: "Yes merge and push. And yes spend the money." The first question was: when the full test gate passes, merge to master and publish to civicledger.net, or hold it on the branch until he has seen screenshots. His answer to it: "Yes merge and push."
7. The same message, 2026-12-24 19:42 CT. The second question was: spend about 3 dollars of paid API use (the repo's estimate, not measured) on AI-written plain headlines for the recent bills. His answer to it: "And yes spend the money."

Not decided by Sean: every detail in sections 4 to 8. Those are copilot calls (copilot-authored, not reviewed by Sean). He has not seen a built page.

Added 2026-12-24 after items 6 and 7: two points in sections 4 to 8 are now his and are marked where they sit: AI plain titles are produced in this run (S-6, P-4), and redesign-v5 merges to master and publishes after the full gate passes (section 8). Everything else in sections 4 to 8 is still a copilot call.

## 2. What was wrong (copilot's review of the live site, 2026-12-24)

- Lead stories were bill numbers ("H.R. 2846", "H.J.Res. 223") and Smithsonian board appointments. The Epstein Files Transparency Act II veto override (Senate 98-1, Dec 17) was not among the six.
- The page speaks the record's language: "is presented to the President", "Official action:", PN numbers.
- Routine items get the same size as contested votes: card after card with the same layout.
- The first screen is a mostly empty dark slab with a small portrait.
- Member page: one grade, then 2,400 rows. /accountability: two sentences.

## 3. The approved sketch (OWNER: "Yes this is good")

Phone front page, top to bottom:

1. Slim masthead: wordmark, search, a reps/account icon. No status sentence.
2. One row of section links: Top, Became law, Failed, Parties split, My reps.
3. Lead story:
   - a visual block where a news site puts its photo: a very large tally ("98-1"), a one-line caption ("Senate vote to override the veto"), an outcome label ("Became law");
   - meta line: chamber, date, and a tag, "Both parties" or "Parties split";
   - a headline of about ten words;
   - two party bars: "Dem [bar] 100% yes", "Rep [bar] 98% yes".
4. "Top stories": rows. Each row: meta line with tag, headline, a small square thumbnail holding the tally and the outcome word ("213-208", "Passed"), then the two party bars.
   Rows in the sketch, all from this site's own vote pages: H.Con.Res. 126 (Dec 10, passed 213-208; Dem 100% yes, Rep 2% yes); H.R. 11236 (Dec 9, failed 242-177, two thirds needed; Dem 41%, Rep 74%); S. 4668 (Dec 15, passed 218-205; Dem 12%, Rep 90%). Lead: H.R. 185, Senate roll 316 (98-1; Dem 100%, Rep 98%).
5. A strip: "See how your own reps voted on every story" with a control to pick a state.

No intro, no mission statement, no paragraph anywhere on the page.

## 4. Layout (COPILOT CALLS)

L-1. The homepage is a news front page in the manner of CNN, Fox News and Ground News: dense, headline-led, sectioned. From 1024 px the lead package has three columns: the lead story in the center (about 6 of 12 columns), two or three secondary stories with thumbnails on the right, and on the left "Latest", a text-only, newest-first list of 6 to 8 headlines with dates. On a phone the order is lead, secondary, latest.
L-2. Below the lead package: section bands, each with a ruled heading, one feature story and 3 or 4 compact rows (4 across on desktop). Bands: "Became law", "Failed", "Parties split", "Both parties". Then "Coming up" (the existing schedule data restyled; its truthful empty state stays). Then "Your representatives" (the existing component restyled into the story language: for each chosen member, how they voted on the stories above). A band with no qualifying story in the window is not rendered.
L-3. Off the homepage (files and routes stay; K-03): the rotating hero and its story rail, the status-strip sentence, "Congress at a glance", the feed filter tabs and date tabs, the recent-history calendar, and "How these stories are chosen" in the lead area (it moves to the footer and /methods). The scoreboard, filters and calendar stay on /congress.
L-4. Routine items. A story card is used only for an event with a recorded roll call that resolved the measure, or a became-law, veto or veto-override event. Everything else in the window (voice votes, unanimous consent, nominations beyond the newest two, namings) is one line at the end, "Everything else on the record this week" with the count, linking to /congress. The rule is mechanical (resolvesMeasure() and the event types); it does not judge importance. It is published on /methods beside the lead rule.
L-5. Lead order (replaces the R-LEAD default; still a default). Window: the last 14 days of the record. Tier 1: became law, vetoed, or a veto-override roll call, where the measure had at least one recorded roll call at any stage. Tier 2: failed on a recorded roll call that resolved the measure. Tier 3: passed a chamber on a recorded roll call that resolved the measure. Tier 4: cleared both chambers or became law with no recorded vote. Tier 5: a nomination roll call. Newest first inside a tier, then bill id. One story per measure. A story whose headline would be a bare bill number (no official short title, no plain title) is not used in the lead or secondary slots while a titled story is available. Not used: party, sponsor, topic, vote closeness.
L-6. Primary navigation: Today, Congress, Politicians, Votes & Bills, Search, plus the reps action. Accountability leaves the primary navigation until that page has content; its route and a footer link stay.
L-7. The phone bottom navigation stays.

## 5. The story unit (COPILOT CALLS)

S-1. One unit everywhere (homepage, /congress, member key votes): meta line (chamber, date, tag), headline, visual, party bars, optional "your reps" line. No body text. At most 30 words per unit, numbers not counted. Nothing on the homepage is longer than one sentence.
S-2. Party bar. One row per party. Value = that party's yea / (yea + nay) on that roll call, as a whole percent. Label "Dem 41% yes". The fill uses --party-d, --party-r, --party-i (party identification, the allowed use in v4 section 4.3); the rest is a neutral track. Cards show Democrats and Republicans; independents appear in the detail view and on the vote page. The printed label carries the meaning, never the color alone. Exact counts are available on tap or hover and on the vote page. The denominator rule is printed on /methods.
S-3. Tag. "Both parties" when the majority of Democrats and the majority of Republicans voted the same way; "Parties split" when their majorities voted opposite ways; no tag on a tie or when a party cast no yea or nay. Majority is the existing party-majority rule (K-06). The tag is a fact, with no adjective.
S-4. Visual slot, in this order: (a) a tally plate: large tabular numerals ("242-177") with the outcome mark and label, and the two-thirds or three-fifths marker only where the record carries the requirement; (b) on a became-law, veto or override lead: the bill's stage track under the tally; (c) on desktop the lead may use the existing chamber diagram as its large visual if it reads well at that size. Portraits are a small inset only (64 px at most) with the name, never the main visual. No stock, no AI image, no landscape photo (none is licensed; CC-1 stands).
S-5. Outcome marks keep the v4 section 4.4 shapes, labels and the resolvesMeasure rule.
S-6. Headlines are template text in this run: the official short title plus the event phrase (T-1), and the threshold sentence (T-3) where the requirement is recorded. A headline never drops who a measure covers (v4 section 9 item 6). The headlines in the copilot's sketch were illustrations and do not ship. [Superseded 2026-12-24 19:42 CT by section 1 item 7; left for the record:] AI plain titles are not produced in this run: paid API spend waits for Sean.
    OWNER, 2026-12-24 (section 1 item 7): AI plain titles are produced in this run. Where one exists for a measure the headline uses it, labeled "AI-written. Not yet reviewed by a person." (IMPLEMENTATIONv4.md section 6); where none exists the headline is the template text above. He approved about 3 dollars for one run; how it is run is in IMPLEMENTATIONv5.md (copilot call).
S-7. "Your reps" line, when the reader has picked a state: up to three short "Last name: Yes" marks, from the existing device storage. Nothing new is stored.

## 6. Look (COPILOT CALLS)

K-1. Headlines and section heads: Source Sans 3 at weight 700 with tight leading. Source Serif 4 stays for the wordmark only. No new font file.
K-2. Light theme: a white page, ink headlines, hairline rules, square blocks, no card borders, no shadows, no pill shapes. Section links are text with an underline for the current one.
K-3. Masthead: one slim navy band with the wordmark and navigation. No hero band. At 375x812 the first screen shows the masthead, the section links, the lead visual, the headline and the party bars. At 1440x900 it shows the lead, at least two secondary stories and five latest headlines.
K-4. The dark theme keeps working and is checked in screenshots.
K-5. Never: gradients, glass, a grid of identical rounded boxes, emoji, decorative icons, large empty bands, centered marketing headings, a welcome line, explanatory sentences under section titles, count-up animation, a carousel.

## 7. Other pages (COPILOT CALLS)

P-1. /congress: the same story rows; it keeps its filters. Routine items are compact one-line rows grouped by day. Nominations are batched ("Senate confirmed N nominations", expandable); a raw list of PN numbers is never body text.
P-2. Member page top: portrait, name, party, state and district; the attendance grade block unchanged in meaning; then the measured facts the page already carries, shown as large figures with plain labels and their existing methods; then "Key votes": the member's position on the newest 10 measure-resolving roll calls, as story rows with party bars, and the factual mark "Voted against most of their party" where the position differs from their party's majority (K-06). The paged timeline, committees, bills and priorities stay below with unchanged URLs.
P-3. Directory, bill and vote pages inherit the type and the story rows where they list votes. No restructure in this run.
P-4. Out of scope in this run: plain-language issue groupings (the topics page promises the official vocabulary unrenamed; that is Sean's call), AI text [superseded 2026-12-24 19:42 CT by section 1 item 7 for AI text about measures, which is now in this run; left for the record], the accountability spotlight, search, statements, grades, any data pipeline change, any new dependency.

## 8. Process (COPILOT CALLS)

- Branch redesign-v5 from origin/master, in the main checkout, one session at a time. Reasons: this PC had about 3 GB of free memory on 2026-12-24, and Sean wants one folder per project in 00active (2026-12-23). No worktrees.
- Commits "V5-WP<n>: <what>". Status notes in docs/design/v5/status/WP-<n>.md. Screenshots in docs/design/v5/wp-<n>/.
- [Superseded 2026-12-24 19:42 CT by section 1 item 6; left for the record:] Nothing merges to master until Sean says so.
- OWNER, 2026-12-24 (section 1 item 6): redesign-v5 merges to master and publishes after the full gate passes.
- Owner questions go to owner-questions-2026-12-24.md, each with the default taken and its consequence in one plain line.
