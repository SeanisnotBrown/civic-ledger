# Owner questions, 2026-12-24 (V5, news layout, branch `redesign-v5`)

Written by the architect session while writing `IMPLEMENTATIONv5.md`. Nobody is
waiting on these. Each has a default that was taken and can be undone. Answer in any
order; one letter per question is enough.

What is yours and is not reopened here: a news front page, data drawn so the reader
sees the story, no mission statement, the phone sketch you approved, "make all the
decisions". Everything below is a copilot call or an architect default. You have not
seen a built page yet.

**Answered so far (2026-12-24 19:42 CT, "Yes merge and push. And yes spend the
money."): A and B.** Still open: H, I, C, D, J, E, F, K, G, and the builder's M and N
at the end.

---

## Needs your eye first

### A. Publish when it is built, or hold it for you to look at? — ANSWERED
**Your answer, 2026-12-24 19:42 CT: "Yes merge and push."** (A2.) The new look merges
and goes live once every check passes, at the end of the last work package. You will
first see it on civicledger.net, not in screenshots.
- A1 (the default before you answered). Hold. *The live site keeps the look you
  rejected until you look at screenshots.*
- **A2 (your answer).** Publish as soon as every check passes. *The new look goes
  live without you seeing it first.*

### H. A mistake on the live site today, found while checking the data
For some months the official record has worded "passed" three different ways, and the
site only recognises one of them. So today the page for the Epstein Files
Transparency Act II shows the House step as "Not on record", although the House
passed it 419 to 4, and the "passed" counts on the homepage run low. In Dec 10 to
Dec 23, 117 passage lines are not being read.
- **H1 (default taken).** The fix is built first on the new branch and goes live with
  the rest, when the new look is published (your answer to A). *The mistake stays
  live until then.*
- H2. Publish that one fix on its own as soon as it is built and checked.
  *The live site is corrected in a day or so; nothing about the look changes.*

Recommended: H2. It is the one item here where waiting keeps something wrong in public.

### B. About 3 dollars for plain titles on recent bills — ANSWERED
**Your answer, 2026-12-24 19:42 CT: "And yes spend the money."** (B2.) One run, about
3 dollars by the site's own estimate, which was never measured. What that does and
does not cover (copilot calls, yours to change):
- The run first prints how many bills and the estimated cost. If the estimate is
  over 5 dollars it does not start, and the number comes back to you.
- It covers bills with a floor result in the last 30 days that have a page here.
  A bill with no official summary to write from gets no AI title and keeps its number.
- Nothing after this one run is approved: no second run, no nightly AI.

Many bills have no short name, only a sentence-long official title. Of the 32
measures with a deciding vote or a new law in the last two weeks, 14 are like that,
so their headline is a number: "H.Con.Res. 126 agreed to in House vote". That one is
the Iran war-powers vote from your sketch. A paid AI run could write a short plain
title for each, labeled as AI-written.
- B1 (the default before you answered). Not spent. *Those stories show the bill
  number, and the page keeps them out of the top slots when a named bill is available.*
- **B2 (your answer).** Spend about 3 dollars on the recent bills. *The front page
  reads like news; the titles carry the "AI-written. Not yet reviewed by a person."
  label.*

### I. "It needed two thirds"
Your sketch showed "two thirds needed" on the stock-trading vote (242 yes, 177 no,
failed). The site has not collected that fact for any vote yet. Five votes in the
last two weeks failed with more yes than no.
- **I1 (default taken). Nothing runs.** *Those votes show "Failed" with no reason
  beside the numbers.*
- I2. Collect it for the last two weeks only. *About a minute, no cost; recent
  stories get the note.*
- I3. Collect it for every vote. *About an hour of this computer, no cost.*

---

## How the front page chooses

### C. Which story goes first
The order: became law or vetoed (with a recorded vote somewhere along the way), then
failed on a recorded vote, then passed on a recorded vote, then became law with no
recorded vote, then the newest two nominations. Newest first inside each. A story
whose only name is a number does not get the top slots while a named one is
available. Party, sponsor, topic and how close a vote was are never used.
- **C1 (default taken).** That order.
- C2. Newest first, whatever it is. *Simpler; a routine vote can lead the page.*

One detail in it: 170 bills were sent to the President in the last two weeks with no
recorded vote at any stage. They do not get a story each. They are counted in the
closing line.

### D. What gets a story at all
Only a recorded vote that decided a bill, or a bill becoming law or being vetoed.
Everything else (voice votes, procedural votes, nominations after the newest two)
is one line at the bottom with a count and a link.
- **D1 (default taken).** That rule, plus two things I added:
  - House votes on "the rule for debating a bill" are left out. They are party-line
    procedure and their only name is a number. *Five of the 35 deciding votes in the
    last two weeks.*
  - The bottom line gives the dates instead of saying "this week", because the count
    covers 14 days. *"Everything else on the record, Dec 10 to Dec 23: 512 items"
    (the number is an example).*
- D2. Take the rule exactly as first written. *Those five rule votes appear as
  stories; the line says "this week".*

### J. Where the things that left the front page went
The status line, the "Congress at a glance" numbers and the calendar are off the
front page.
- **J1 (default taken).** They moved to the Congress page. *Nothing the site knew is
  lost; the Congress page gets longer.*
- J2. Take them off the site. *Cleaner Congress page; those numbers are gone.*

---

## Look and words

### E. "Accountability" out of the top menu
That page is two sentences today.
- **E1 (default taken).** Out of the top menu; the page and a footer link stay.
- E2. Keep it in the top menu. *A main link that leads to almost nothing.*

### F. Headlines, and a white page
- **F1 (default taken).** Bold sans-serif headlines on every page and a plain white
  background; the serif stays only in the "Civic Ledger" name. *Reads like CNN or Fox.*
- F2. Keep serif headlines and the warm off-white. *Closer to a newspaper.*

### K. The words "Key votes" on a politician's page
The list is their newest ten deciding votes. "Key" can sound like someone picked the
important ones.
- **K1 (default taken).** "Key votes".
- K2. "Latest deciding votes". *Longer, and says exactly what it is.*

### G. Plain-language issue groups ("Health", "Money", "War")
The topics page uses the official vocabulary and promises not to rename it.
- **G1 (default taken).** Not built.
- G2. I propose a short list of plain groups for you to pick from. *Stories could be
  sorted by issue; the names would be yours to approve.*

---

## Smaller calls, listed so you can see them (all defaults, all easy to undo)

- **"99%", never a false "100%".** A party bar reads 100% or 0% only when every
  member of that party voted the same way. 199 to 1 prints 99%.
- **Front-page stories link to our own vote page**, which carries the official link.
  The "Official record" link is one tap in, not on every story. The Congress page
  keeps it on every row.
- **No photos on stories.** The numbers are the picture. Portraits stay in "Your
  representatives" and on politicians' pages.
- **The AI summary sentence shows on the lead story only.** Other stories get the AI
  title and its label, not the summary.
- **A story appears once as a card.** The "Latest" list is by date and can repeat one.
- **"Became law" on the lead** comes from the bill's status. The Senate's own word
  for that vote was "Veto Overridden".
- **One vote confirming many nominees** is headed by the count ("Senate confirms 40
  nominations", as an example), not by the first number in the list.
- **If the Senate site blocks us again**, one line above the lead says so.
- **If nothing was decided in two weeks**, the lead says so in one dated line.
- **"Voted against most of their party"** uses the party the member belonged to on
  the day of the vote, and is shown only for Democrats and Republicans.
- **The schedule section keeps its honest "we could not find a list" lines**, even
  though they are longer than one sentence.
- **Two stories from your sketch will look different on the built page.** The
  stock-trading vote (Dec 9) is now older than two weeks. The college-sports bill
  shows its newer Senate vote (71 to 27, both parties) rather than the House vote.

---

## Builder calls made while building the front page (WP-1, 2026-12-24)

Made by the build session, not by you and not by the copilot. Each is the default
that was taken; each can be undone. None needs an answer before the next package.

### M. "Needed: two-thirds" now shows, without the data run in question I
The House's own action line already says "(2/3 required)" for these votes, so the
front page reads it from there. It prints only on a vote that failed although more
voted yes than no, which is the one place a reader needs it.
- **M1 (default taken).** Show it from the official action line. *Five failed votes
  on today's page explain themselves; no data was fetched or changed.*
- M2. Hide it until the full collection in question I has run. *"217-206 Failed"
  shows with no reason beside it.*

### N. Where "See how your own reps voted" sits
Your sketch has that strip straight after the top stories. The written plan had it at
the bottom of the page.
- **N1 (default taken).** Follow your sketch: right after the top stories. *A reader
  meets it on the second screen.*
- N2. Put it at the bottom, after "Coming up". *Few phone readers will reach it.*

### O. Smaller builder calls, listed so you can see them
- **Headlines say "passes House", not "passes House in recorded vote".** Every
  front-page story is a recorded vote with its numbers beside it.
- **Outcome words are black; only the small mark is green or red.** Red and blue are
  left to the party bars, so "Failed" in red never sits beside a red Republican bar.
- **Every vote box is the same grey.** No pink or green boxes.
- **A band's biggest story must have a real name.** A story headed by a bill number
  is never drawn large. A band with only one or two stories shows them side by side.
- **The path of a bill on the lead story** (Introduced, House, Senate, Vetoed, Law)
  leaves out a step the record does not hold, and puts the last step in bold.
- **Your reps' names are printed in full** ("John Cornyn: Yes"). The record has no
  separate last-name field, and guessing one would be wrong for some members.
- **After you pick a state** the strip shows your members and their attendance
  grades, and a closed list "Their votes on these stories". Each story above already
  shows their votes beside it.
- **"Latest" shows six headlines on a phone** and eight on a wider screen.
- **"Coming up" shows one week, not four tabs,** with each "no list" note cut to one
  sentence that makes the same claim. The schedule itself was last read on Dec 17 and
  is nearly empty; that is a data matter, not part of this package.
- **A story with no recorded vote** says "No recorded vote" in its box where the
  numbers would be.
- **The header's "Find my representatives" is an outlined button,** not a filled one.
- **Headings on every page are now the bold sans-serif,** not only on the front page.
  That meant a one-line font change in the style files of the other pages.
