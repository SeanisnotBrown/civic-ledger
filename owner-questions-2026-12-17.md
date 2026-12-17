# Owner questions, 2026-12-17 (redesign, branch `redesign-v4`)

Written by the architect session while writing `IMPLEMENTATIONv4.md`. Nobody is
waiting on these: each has a default that was taken and can be undone. Answer in
any order; a one-letter reply per question is enough.

Sean's direction of 2026-12-17 (the redesign prompt wins; AI text publishes
labeled and unreviewed; merge after the full gate; parallel build sessions) is
recorded in `IMPLEMENTATIONv4.md` §1 and is not reopened here.

---

## Needs your eye first

### OQ-7. The "Consistent / Partially consistent / Inconsistent" labels have no rule yet
The redesign prompt wants each statement-versus-vote comparison to carry one of four
labels. Nothing says what earns each label, and the site has zero statements today.
- **A (default taken).** Build the component, show it only in review builds. No label
  reaches the public until you approve the rule that assigns it. *Nothing judgmental
  ships from a rule nobody approved.*
- B. I propose a rule from the first real statements and you pick. *Same outcome, later,
  with examples in front of you.*
- C. Publish with "Insufficient evidence" as the only label until a rule exists. *The
  feature appears sooner but says almost nothing.*

### OQ-6. Nobody is watching the place readers report mistakes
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

### OQ-8. Does "AI text publishes unreviewed" also cover the statement categories?
Your new rule is about plain-English text (headlines, summaries). Phase 3 has a
different AI job: deciding what stance a politician's statement takes. That one still
waits on your review of the 60 labels and the party-gap decision.
- **A (default taken).** No. Statement categories keep every review gate they have.
  *The say-versus-do half stays as careful as you set it.*
- B. Yes, publish AI statement categories with the same "not reviewed" label. *Statements
  appear on the site now; a wrong stance on a named politician would be live with only a
  label on it, and the fairness flags you have not ruled on would be bypassed.*

---

## Money

### OQ-4. How many bills get an AI summary
Estimated cost is about 6 cents a bill (not yet measured). The standing rule is that no
run over $10 starts without you.
- **A (default taken).** Only bills with floor action in the last 30 days that have a
  page (53 today, about $3), then new ones as they come. *The homepage and current bill
  pages are covered; older bill pages show no summary.*
- B. All 1,052 bill pages, about $59. *Every bill page has a summary; this alone passes
  your $50 trip cap.*
- C. A cheaper model for the older bills. *A fraction of the cost (not yet estimated);
  more mistakes on text no person reads first.*

### OQ-5. AI summaries in the nightly run
The nightly runs on GitHub with no API key, so it cannot write summaries.
- **A (default taken).** A build session runs the summaries by hand. *New bills wait for
  a session; no unattended spending.*
- B. You add the API key as a repository secret and set a monthly ceiling. *New bills get
  summaries every night; spending happens without anyone watching, up to the ceiling.*

### OQ-10. Every bill, or only bills that were voted on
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

## How the site chooses

### OQ-2. What leads the homepage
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

### OQ-9. Who appears in the accountability spotlight
- **A (default taken).** A fixed rotation, one measure a day (attendance, bills enacted,
  cross-party support, and so on); the three highest and three lowest in each chamber,
  with the numbers. *Mechanical and even-handed; the lowest three are named on the
  homepage.*
- B. No names on the homepage, only a link to the full rankings. *Nobody is singled out;
  the section is thinner.*
- C. You pick each highlight. *Editorial control; needs you every time.*

### OQ-3. Where the schedule comes from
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

## Pictures and words

### OQ-1. Photographs for the hero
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

### OQ-11. The old headline and introduction
"Know what the people you vote for actually do." and the two paragraphs under it leave
the homepage.
- **A (default taken).** They open the methodology page, word for word. *Your words stay
  on the site, once.*
- B. Remove them. *Shorter methodology page.*
- C. The headline stays as a small line under the site name. *Still on every page; the
  prompt asks for no slogans.*

### OQ-12. The "97%" line
The prompt is right that the headline says "never got a floor vote" while the number
counts recorded roll-call votes only.
- **A (default taken).** Off the homepage; kept on the Votes & Bills page and the
  methodology page as "never reached a recorded roll-call vote". *Accurate, less
  prominent.*
- B. Keep it on the homepage with the corrected wording. *More prominent; the prompt
  asks for no stand-alone statistics there.*

---

## One thing that is not a question

The sentence on the live site that says a share of votes was "on the winning side" is
false for 88 recorded votes that failed despite a majority, including the stock-trading
bill of December 9. A two-file fix is described in `IMPLEMENTATIONv4.md` §7.2. A
worktree for it already exists (`Civic-Ledger-votemath`); this session did not touch it.
It should go out ahead of the redesign.
