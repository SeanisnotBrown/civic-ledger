# Owner questions, 2026-12-17

Two sessions wrote questions on this date. Both sets are kept here in full; neither
replaces the other. Part 1's OQ-12 and Part 2's Q1 are about the same homepage "97%" line.

- Part 1: redesign (branch `redesign-v4`), OQ-1 to OQ-12.
- Part 2: data-accuracy review (branch `fix-vote-threshold-share`, merged to master as PR #14), Q1 and Q2.

---

## Part 1. Owner questions, 2026-12-17 (redesign, branch `redesign-v4`)

Written by the architect session while writing `IMPLEMENTATIONv4.md`. Nobody is
waiting on these: each has a default that was taken and can be undone. Answer in
any order; a one-letter reply per question is enough.

Sean's direction of 2026-12-17 (the redesign prompt wins; AI text publishes
labeled and unreviewed; merge after the full gate; parallel build sessions) is
recorded in `IMPLEMENTATIONv4.md` §1 and is not reopened here.

---

### Needs your eye first

#### OQ-7. The "Consistent / Partially consistent / Inconsistent" labels have no rule yet
The redesign prompt wants each statement-versus-vote comparison to carry one of four
labels. Nothing says what earns each label, and the site has zero statements today.
- **A (default taken).** Build the component, show it only in review builds. No label
  reaches the public until you approve the rule that assigns it. *Nothing judgmental
  ships from a rule nobody approved.*
- B. I propose a rule from the first real statements and you pick. *Same outcome, later,
  with examples in front of you.*
- C. Publish with "Insufficient evidence" as the only label until a rule exists. *The
  feature appears sooner but says almost nothing.*

#### OQ-6. Nobody is watching the place readers report mistakes
AI-written summaries will go live without a person reading them first. Each one gets a
"Report a problem" link. Today that link leads to the GitHub issue list, which
`STATUS.md` says nobody watches.
- **A (default taken).** Ship the link as is. *Readers can report; nobody will see it
  until someone looks.*
- B. You turn on email notifications for that issue list. *Reports reach you; one
  setting, no build work.*
- C. A reporting email address at civicledger.net. *Easier for readers; needs the paid
  email setup you have not bought.*

Recommended: B. It is the one question here where the default leaves a real gap.

#### OQ-8. Does "AI text publishes unreviewed" also cover the statement categories?
Your new rule is about plain-English text (headlines, summaries). Phase 3 has a
different AI job: deciding what stance a politician's statement takes. That one still
waits on your review of the 60 labels and the party-gap decision.
- **A (default taken).** No. Statement categories keep every review gate they have.
  *The say-versus-do half stays as careful as you set it.*
- B. Yes, publish AI statement categories with the same "not reviewed" label. *Statements
  appear on the site now; a wrong stance on a named politician would be live with only a
  label on it, and the fairness flags you have not ruled on would be bypassed.*

---

### Money

#### OQ-4. How many bills get an AI summary
Estimated cost is about 6 cents a bill (not yet measured). The standing rule is that no
run over $10 starts without you.
- **A (default taken).** Only bills with floor action in the last 30 days that have a
  page (53 today, about $3), then new ones as they come. *The homepage and current bill
  pages are covered; older bill pages show no summary.*
- B. All 1,052 bill pages, about $59. *Every bill page has a summary; this alone passes
  your $50 trip cap.*
- C. A cheaper model for the older bills. *A fraction of the cost (not yet estimated);
  more mistakes on text no person reads first.*

#### OQ-5. AI summaries in the nightly run
The nightly runs on GitHub with no API key, so it cannot write summaries.
- **A (default taken).** A build session runs the summaries by hand. *New bills wait for
  a session; no unattended spending.*
- B. You add the API key as a repository secret and set a monthly ceiling. *New bills get
  summaries every night; spending happens without anyone watching, up to the ceiling.*

#### OQ-10. Every bill, or only bills that were voted on
Only 1,052 of 40,057 bills have a page here; the rest link out to congress.gov. The free
hosting plan allows 20,000 files and the redesign brings the site to about 17,400.
- **A (default taken).** Keep it. *Stories about bills with no recorded vote link to
  congress.gov.*
- B. Move to the paid hosting plan (100,000 files). *Every bill can have a page; a
  monthly bill.*

Same question, smaller: looking up representatives by street address would send the
reader's address to the Census Bureau's lookup service. Default taken: not built; the
reader picks a state and district.

---

### How the site chooses

#### OQ-2. What leads the homepage
The hero needs a rule for which stories lead. The rule is published on the methodology
page.
- **A (default taken).** Became law first; then vetoes and override votes; then bills
  that cleared both chambers; then bills that failed a recorded vote; then bills that
  passed one chamber; then nominations. Newest first inside each group. *Finished
  business leads.*
- B. Your earlier order: failed recorded votes first. *Close fights lead; a new law can
  sit third.*
- C. Newest first, nothing else. *Simplest; a routine vote can outrank a new law.*

The prompt also asks for "public impact". The record has no measure of that, so it is
not used, and the methodology page will say so.

#### OQ-9. Who appears in the accountability spotlight
- **A (default taken).** A fixed rotation, one measure a day (attendance, bills enacted,
  cross-party support, and so on); the three highest and three lowest in each chamber,
  with the numbers. *Mechanical and even-handed; the lowest three are named on the
  homepage.*
- B. No names on the homepage, only a link to the full rankings. *Nobody is singled out;
  the section is thinner.*
- C. You pick each highlight. *Editorial control; needs you every time.*

#### OQ-3. Where the schedule comes from
Checked today: the House Clerk publishes a weekly list of bills that "may be considered"
(no day or time); the Senate publishes its hearings and its expected days off; the
Library of Congress publishes committee meetings with a status. **No official source
lists bills scheduled for the Senate floor in a form a program can read.**
- **A (default taken).** Official institutional sources only. *House floor items show as
  "expected this week" with no time; the Senate floor list says plainly that we do not
  carry one.*
- B. Add the House Majority Leader's daily schedule. *Adds meeting times and "first
  votes expected"; it is a party leadership office, and would be labeled that way.*

---

### Pictures and words

#### OQ-1. Photographs for the hero
The only images confirmed safe to use are the official member portraits, and the
largest is about 675 pixels wide. A photograph stretched across the whole hero is not
possible with those.
- **A (default taken).** Portrait beside the headline when a story is about one person;
  otherwise a designed type-only slide. *Honest and sharp; less "cinematic" than the
  prompt pictures.*
- B. You name government photo sources you are comfortable with (Architect of the
  Capitol, Library of Congress, White House). A session checks each picture's rights
  statement and stores it. *Real wide photographs; slower, and each picture needs its
  own check. The Architect of the Capitol's terms page could not be loaded today.*

#### OQ-11. The old headline and introduction
"Know what the people you vote for actually do." and the two paragraphs under it leave
the homepage.
- **A (default taken).** They open the methodology page, word for word. *Your words stay
  on the site, once.*
- B. Remove them. *Shorter methodology page.*
- C. The headline stays as a small line under the site name. *Still on every page; the
  prompt asks for no slogans.*

#### OQ-12. The "97%" line
The prompt is right that the headline says "never got a floor vote" while the number
counts recorded roll-call votes only.
- **A (default taken).** Off the homepage; kept on the Votes & Bills page and the
  methodology page as "never reached a recorded roll-call vote". *Accurate, less
  prominent.*
- B. Keep it on the homepage with the corrected wording. *More prominent; the prompt
  asks for no stand-alone statistics there.*

---

### One thing that is not a question

The sentence on the live site that says a share of votes was "on the winning side" is
false for 88 recorded votes that failed despite a majority, including the stock-trading
bill of December 9. A two-file fix is described in `IMPLEMENTATIONv4.md` §7.2. A
worktree for it already exists (`Civic-Ledger-votemath`); this session did not touch it.
It should go out ahead of the redesign.

---

## Part 2. Owner questions, 2026-12-17 (data-accuracy review, branch `fix-vote-threshold-share`)

Written by the copilot during the §13 data-accuracy review. The homepage
headline below is owner-ratified wording, so nothing about it was changed. Every
figure here is computed from the repo's committed data as of 2026-12-16
(`data/manifest.json`), the same data civicledger.net shows today.

### Q1. The "97% never got a floor vote" headline says more than its note does (WAITS ON YOU; nothing changed)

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

### Q2. Two different "bills" totals on the homepage (FYI; nothing changed)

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

## Part 3. Owner questions, 2026-12-17 (WP-2, outcomes and vote thresholds, branch `v4-wp2-outcomes`)

### Q1. Filling in "what each vote needed" for every past vote takes about an hour (NOT STARTED; default taken)

The site can now say "More voted Yes than No, but this vote needed two-thirds and
fell short." It only says it for a vote once the vote's official record has been read
again, and so far only 19 votes have been read (as a test, and not saved).

- Reading all 3,622 votes means about 3,600 requests to clerk.house.gov and
  senate.gov at one a second: **about 60 minutes**, no AI, $0. That is over the
  one-hour line for a single run, so it was not started.
- **Default taken:** nothing runs now. Once WP-14 adds the step to the nightly, each
  night reads only votes not read before, so the first night after that is the long
  one (about an hour) and every night after is a few seconds.
- **A:** let the first nightly do it (the default). Consequence: one slow night.
- **B:** a person runs `uv run python -m ingest.vote_requirements` once by hand on
  the main checkout. Consequence: an hour of one computer's time; the nightly then
  stays fast.

### Q2. No "it needed 280 votes" number yet (FYI; default taken)

The sentence says a vote needed two-thirds, not how many votes that was. The number
depends on who counts (everyone voting Yes or No, or also those answering Present, or
every senator sworn in), and the rule books could not be read on 2026-12-17 to settle
it (the House and Senate rule books came back as PDFs that could not be read). Default:
no number is shown until each rule is checked against its official text.

---

## Part 4. Schedule defaults (WP-5, branch `v4-wp5-schedule`)

Written by the WP-5 build session. Nobody is waiting: each default is in place and can be
undone. None changes a fact; they decide how a fact is worded or shown.

#### WP5-1. A Senate hearing the Library of Congress does not list
The Senate's own hearings list has no "confirmed" or "canceled" field. When the Library of
Congress also lists the hearing, its status is used. When it does not (today: one hearing,
the Helsinki Commission on Dec 17), the hearing is shown as **Tentative**, with the line
"The Senate's hearings list carries no status".
- **A (default taken).** Tentative, with that line. *Never claims more than the source says.*
- B. Leave such hearings off. *Shorter list; a real hearing the Senate announced goes missing.*

#### WP5-2. Postponed and canceled meetings
They stay in the list, struck through, with the word "Postponed" or "Canceled" beside a
plain grey square (the "neither passed nor failed" mark).
- **A (default taken).** As described. *Nothing disappears silently; grey reads as "off".*
- B. A red mark instead. *Stands out more; red elsewhere on the site means "failed".*

#### WP5-3. The House "this week" list on the Today and Tomorrow views
The House list gives no day, so its measures appear only under "This week"; the Today and
Tomorrow views say how many measures the week's list names and that it gives no day.
- **A (default taken).** As described. *Never implies a bill comes up on a given day.*
- B. Also list them under Today. *Fuller-looking day view; suggests timing nobody published.*

#### WP5-4. How far back the committee-meeting list is read
The Library of Congress list can only be searched by when a meeting was last updated, not
by when it is held. The run reads the last 30 days of updates (about 260 meetings, about
5 minutes the first night, under a minute after).
- **A (default taken).** 30 days. *A meeting announced more than 30 days ahead and never
  updated since would be missed; how often that happens has not been measured.*
- B. 90 days. *Safer; about three times the first-night reading time.*

---

## Part 4. Owner questions, 2026-12-17 (WP-4, scoreboard, feed, recent history, branch `v4-wp4-feed`)

Every default below is reversible and already built. None is evaluative in the rule-1
sense (no cutoff, grade or label), but each decides what a reader sees first, so each
is yours to change.

### Q1. Which stories get the big treatment in "What just happened" (default taken)

Stories come in three sizes. **Default:** the big ones are exactly the lead-story list
(OQ-2): became law; a veto or veto-override vote; cleared both chambers; failed or
passed a chamber on a recorded vote on the measure itself; a nomination decided on a
recorded vote. Medium: a measure passed or failed with no recorded vote (voice vote,
unanimous consent). Small: procedural votes and other floor steps.
- **A (default):** as above. Consequence: a bill passed by unanimous consent is never
  big, even if it later becomes law (it becomes big that day).
- **B:** tell us a different rule. Consequence: one table in `site/src/lib/v4/feed.ts`
  changes; nothing else.

### Q2. How much of the feed the homepage shows (default taken)

**Default:** the homepage shows the last 7 days of the record. Each day shows every big
story, every recorded procedural vote, and the first 4 measures decided without a
recorded vote (in bill-number order); the rest of that day is one link ("12 more
measures passed or failed without a recorded vote this day", "Floor steps on 13 other
measures"). The full list, 30 days, is on `/congress`.
- **A (default):** as above. Consequence: on a busy Senate day most unanimous-consent
  passages are one click away.
- **B:** show all of them on the homepage. Consequence: a much longer homepage.

### Q3. Weeks run Monday to Sunday (default taken)

"This week" and "Last week" on the scoreboard and the weeks in Recent history are
calendar weeks, Monday to Sunday (the House's weekly floor list uses the same week).
The labels print dates ("Week of Dec 14"); the words "This week", "Last week", "Today"
and "Yesterday" appear only when the reader's own date makes them true.
- **A (default):** Monday to Sunday. **B:** Sunday to Saturday. Consequence: only the
  boundaries move.

### Q4. A story is one measure on one day (FYI; default taken)

If a bill has a procedural vote on Monday and passes on Wednesday, it is two stories, on
Monday and Wednesday; Wednesday's lists the earlier steps under "earlier steps".
Grouping a whole week into one story would change the story depending on which days the
reader picked, so it was not done.

### Q5. /congress holds the latest 7 days; earlier days are on the month pages (default taken, 2026-12-17)

With 30 days, /congress was 1 MB of HTML and scored 0.82 for performance on the mobile
Lighthouse check, under the 0.90 bar you set. It now holds the latest 7 days and says
so, with a link to the month pages. A homepage figure for earlier dates (last week's
counts, the older weeks under "Recent history") now opens the month page that holds them,
filtered the same way. When a week starts in one month and ends in the next, the page
shows its own month's days and links to the other month's page for the rest.
- **A (default taken):** 7 days on /congress. *Fast page; older days take one more click.*
- B: 14 days (this week and last week). *Last week's counts open /congress itself;
  about twice the page weight; not yet measured against the bar.*

---

## Part 5. Lead stories and the hero (WP-3, branch `v4-wp3-hero`)

Written by the WP-3 build session. Nobody is waiting: each default is in place and can be
undone. None changes a fact; they decide which facts lead and how they are shown. The
rule itself (OQ-2, default A) is unchanged.

#### WP3-1. Which week counts as "the last 7 days"
The rule picks stories from "the last 7 days of the record". The record has two dates:
the night the data was last updated (Dec 16 today), and the newest bill action in it
(Dec 15 today; the Senate's last vote was Dec 16).
- **A (default taken).** The 7 days ending on the date the data was last updated, the
  same date the top strip prints as "Record updated". *The strip and the hero agree;
  today that is Dec 10-16: 2 new laws, 3 bills that passed both chambers, 1 failed vote.*
- B. The 7 days ending on the newest bill action. *Today that is Dec 9-15, which holds 8
  new laws (6 signed on Dec 9), so all six slides would be "became law".*

#### WP3-2. Whose photograph appears
The only photographs cleared for use are official member portraits. A bill story can
show the bill's sponsor.
- **A (default taken).** Every bill story names its sponsor and shows their official
  portrait beside the headline, captioned "Sponsor" with name, party and state.
  Nominations and members with no portrait get the type-only slide. *Same rule for every
  bill and every party; a face sits beside a failure as well as a success. Today five of
  the six sponsors are Republicans and one is a Democrat; the rule does not look at who
  sponsored a measure.*
- B. Portraits only on finished business (became law, passed both chambers); vote
  results are type-only. *Fewer faces next to failed votes; the rule is no longer the
  same for every story.*
- C. No portraits at all; every slide type-only. *Nobody is singled out; the hero has no
  photography.*

#### WP3-3. House "rules" count as measures
A House "rule" is a resolution that sets the terms for debating another bill ("Providing
for consideration of..."). The site's approved motion table counts the vote on one as a
vote on a measure, so a rule that fails on a recorded vote is a lead-story candidate
(tier 4). Today none of the six slides is one: three rules failed in the window, and
they rank after the six shown.
- **A (default taken).** Included, as the motion table already decides. *A failed rule
  can lead the homepage; it usually means the majority could not bring a bill up.*
- B. Leave rules out of the hero. *Only bills and standalone resolutions lead; a
  notable floor defeat for the majority goes unmentioned there.*

#### WP3-4. Headline wording
Headlines are built from a fixed table, never written per story: "{title} becomes law",
"{title} is vetoed", "{title} goes to the President", "{title} passes both chambers",
"{title} fails in House vote", "{title} passes Senate", "{title} is agreed to in House"
(resolutions), "Senate confirms nomination PN1478", and the veto-override and
conference-report lines in `site/src/lib/v4/stories.ts`. A title over 90 characters is
replaced by the bill number in the headline, and the full title is printed under it.
- **A (default taken).** As listed. *Plain, present tense, newspaper style.*
- B. You reword any line. *Each change is one line in one table.*

## Part 6. Your representatives, the light/dark switch, and what is kept on your device (WP-6, branch `v4-wp6-reps`)

Written by the WP-6 build session. Nobody is waiting: each default is in place and can be
undone in one small change. None of these decides what counts as good or bad; they decide
what the "Your representatives" section shows and what the site keeps in a reader's
browser.

#### WP6-1. What the site keeps in your browser
Two things, each only when the reader presses a button, each deletable in one click, both
listed on /privacy by their real names, with a live readout and a "Delete both" button.
- **A (default taken).** The state and district (`civic-ledger:my-reps`, after "Remember
  on this device") and the Light or Dark choice (`civic-ledger:theme`, after picking one).
  *Nothing else; no cookies; neither value is put into any request.*
- B. Keep the light/dark choice only for the current visit (nothing stored). *One fewer
  stored item; a reader who wants dark has to pick it again on every visit.*

#### WP6-2. Portraits reveal which members were looked at
Showing your representatives loads their official portraits from this site, so
Cloudflare's logs record which portraits a browser asked for (as they record any page
opened). With a saved choice this happens on every visit to the front page. /privacy says
so in plain words.
- **A (default taken).** Show the portraits, and say so on /privacy. *The section looks
  like the rest of the site; a log line shows which members' photos were loaded.*
- B. Show initials instead of portraits when the choice comes from storage (portraits
  only after a fresh pick). *No repeated pattern in the logs; a returning reader sees
  initials.*

#### WP6-3. "Most recent vote" means the newest vote on a measure
The card shows the member's newest recorded position on a roll call that decided a
measure itself (the approved motion table's rule, the same one the green and red marks
use). Procedural votes and nomination votes are skipped.
- **A (default taken).** Newest vote that decided a measure. *Today that is the same roll
  call for 99 of 100 senators (the Dec 11 motion to concur on H.R. 1520) and for all 432
  voting House members (Dec 15, S. 4668): it shows each member's own position on it.*
- B. Newest vote of any kind, procedural included. *Always the latest, often a cloture
  or "previous question" vote that means little on its own.*
- C. Newest vote that decided a measure or a nomination. *Senate cards would often show
  a confirmation.*

#### WP6-4. Delegates' grade line
Non-voting delegates and Puerto Rico's resident commissioner are not graded on
attendance (the existing rule). Their card says "Not graded on attendance: a delegate
does not vote on final passage." rather than the general "Too few votes to grade", which
would be wrong for them. The wording follows the sentence already on their profile pages.
- **A (default taken).** As written.
- B. You reword it.

#### WP6-5. "Not sure of your district?" link
Address lookup is not built (OQ-10 in Part 1: it would send a reader's address to a third
party). The picker instead links to the House's own "Find your representative" page,
labelled as the House's site.
- **A (default taken).** Link to house.gov. *Readers who do not know their district can
  find it; the address goes to the House, not to Civic Ledger.*
- B. No link. *Readers who do not know their district are stuck.*

#### WP6-6. The light/dark switch on the smallest phones
At widths under 360 px (older small phones) the header has no room for a third button, so
the switch is hidden there; the page follows the phone's own setting, and a stored choice
still applies.
- **A (default taken).** Hidden under 360 px; WP-1 asked to add an "Appearance" entry to
  the phone menu. *Smallest phones cannot change it until then.*
- B. Shrink the header buttons below 44 px. *Below the site's own tap-target size.*

## Part 7. The politician directory (WP-7, branch `v4-wp7-directory`)

Written by the WP-7 build session. Nobody is waiting: each default is in place and can be
undone in one file. None changes a fact or a grade; they decide how the list is shown and
what the new filters mean.

#### WP7-1. Which view opens first
The directory now has a card view (portrait, name, seat, grade, attendance, last vote) and
the existing table. Both show the same members; a link with `?view=table` opens the table.
- **A (default taken).** Cards open first, and a page without JavaScript shows cards.
  *A newcomer sees faces and one grade per person; the full table is one tap away.*
- B. The table opens first, as before. *Every measure is visible at once on a computer;
  on a phone the first screen is denser and has no portraits.*

#### WP7-2. Who counts as a "current" member
The record keeps a `serving` flag that, by its own definition, still includes members
whose terms ended during the Congress (it counts 557). The new filter uses the rule
"Your representatives" already uses.
- **A (default taken).** Current means one of the member's terms covers the record's own
  date (Dec 16 today): 538 current, 102 former. A former member's card reads "Former member
  · served until <the end date of their last term on the record>". *Matches who holds a seat
  today; the definition is printed under the list.*
- B. Use the `serving` flag. *557 current; members who resigned or died mid-term would
  show as current.*

#### WP7-3. What the "Congress" filter means
- **A (default taken).** A member is listed under the 118th (2023-2024) or 119th
  (2025-2026) Congress when any of their terms overlaps those two years (each Congress runs
  January 3 to January 3). *Mechanical: a member who served one week counts; no minimum.*
- B. Only members who cast at least one recorded vote in that Congress. *Excludes members
  sworn in too late to vote; needs a per-Congress vote count the record has but the page
  does not carry today.*

#### WP7-4. "Recent activity" on each card
The prompt asks for recent activity per member. The record does not mark any vote as
important, so the card prints one fact: the date of the member's last recorded roll-call
vote ("Last recorded vote Dec 15, 2026"), and "No recorded vote" when there is none. The
list can be sorted by it.
- **A (default taken).** As described. *Factual; says nothing about what the vote was.*
- B. Also name the last measure the member voted on. *More useful, but the last roll call
  is often a procedural motion, which can read as more important than it was.*

## Part 8. Bill and vote pages (WP-9, branch `v4-wp9-bills`)

Written by the WP-9 build session. Nobody is waiting: each default is in place and can be
undone. None changes a fact.

#### WP9-1. The "needed" mark on a vote's bar
The design asks for a mark on the vote bar showing where the line to pass sits (for
example two-thirds). Where that mark goes depends on who is counted: everyone voting Yes
or No, or Present answers too. The official rule texts that settle it could not be read
on 2026-12-17 (your Part 3 Q2).
- **A (default taken).** No mark on the bar. When the record says what a vote needed, the
  page prints it in words ("Needed: two-thirds") with the sentence "More voted Yes than
  No, but this vote needed two-thirds and fell short." *Nothing drawn that could be off by
  a few votes.* Today no vote shows even the words: the field is not filled yet (Part 3 Q1).
- B. Draw the mark at two-thirds of Yes plus No. *Matches the House suspension rule as it
  is usually described; wrong if Present answers count.*

#### WP9-2. "What happens next" sentences on bill pages
Fixed sentences keyed by where the measure stands, for example "Passed the House. It goes
to the Senate." and, for anything from the 118th Congress that did not finish, "The 118th
Congress has ended. Measures do not carry over: to move again, it would have to be
introduced in a new Congress." After a failed vote the page says nothing about what comes
next. The full list is in `site/src/lib/v4/next-steps.ts`.
- **A (default taken).** As written. *Process facts only; no prediction, nothing after a
  failed vote.*
- B. After a failed vote, add "A failed vote does not end a measure by itself." *Answers
  the reader's question; it is a general statement, not about this measure.*

#### WP9-3. Order of parties in the chamber drawing
The drawing on each vote page puts one dot per member in a half circle, grouped by party.
- **A (default taken).** Alphabetical: Democrats on the left, Independents, Republicans on
  the right, with a note that it is not a seating chart. *Happens to match the usual
  left/right picture.*
- B. Largest party first. *Order changes from vote to vote and Congress to Congress.*

#### WP9-4. Breadcrumb on bill and vote pages
The new top menu calls these pages "Votes & Bills"; the line above the title still starts
"Congress" (your answer of 2026-12-03, pinned by a test WP-9 does not own).
- **A (default taken).** Keep "Congress". *Matches your earlier answer.*
- B. Change to "Votes & Bills". *Matches the menu; the test changes in the same commit.*
