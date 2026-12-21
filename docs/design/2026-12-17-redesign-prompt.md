You are acting as a senior product designer, creative director,
frontend engineer, data visualization specialist and political
information architect.

Your assignment is to fundamentally redesign and implement
the user experience of Civic Ledger (civicledger.net).

This is a comprehensive product redesign. Every existing visual
and structural decision is open for reconsideration.

You have permission to replace the existing layout, navigation,
typography, colors, components, page structure, information
hierarchy and frontend architecture wherever justified.

Preserve existing functionality, legitimate data, historical
records, URLs, calculations and data pipelines unless a
demonstrable issue requires correction.

Do not simply produce recommendations or a design document.
Inspect the repository and implement the redesign.

============================================================
1. PRODUCT VISION
============================================================

Civic Ledger exists to make political accountability accessible
to ordinary Americans.

The platform should allow someone with absolutely no political
knowledge to understand what their elected officials actually
do, how they vote, what they accomplish and whether their actions
align with their public statements.

It should reduce dependence on politically motivated reporting,
misleading headlines, selective reporting and half-truths.

Every factual claim should be traceable to evidence.

Every politician should be evaluated using consistent,
transparent and politically neutral standards.

The primary audience includes younger Americans with short
attention spans, casual voters and people who ordinarily find
politics confusing, boring or overwhelming.

Political enthusiasts and researchers should still have access
to comprehensive underlying information.

The experience should work at three levels.

LEVEL 1 — 10 seconds
Understand today's most important developments.

LEVEL 2 — 60 seconds
Understand what happened, why it matters, what happens next
and how your representatives participated.

LEVEL 3 — Deep research
Access complete voting records, legislative history, original
documents, methodology, member comparisons and supporting evidence.

Design for all three without overwhelming the first two.

The platform has two equally important product pillars.

1. A daily congressional news and activity platform.
2. A politician accountability and grading platform.

These must be interconnected throughout the experience.

============================================================
2. CURRENT PRODUCT PROBLEMS
============================================================

Review the existing implementation before making changes.

The current live website has the following weaknesses.

- The homepage reads like an introduction to a database.
- The opening mission statement consumes valuable screen space.
- Users must read too much before discovering useful information.
- The beige background and repetitive typography feel dated.
- There is little photography or visual storytelling.
- The interface lacks personality, energy and visual hierarchy.
- The congressional activity feed resembles a government report.
- Official legislative wording dominates the reading experience.
- There is insufficient distinction between major national events
  and routine procedural activity.
- The member directory feels like a spreadsheet.
- Individual politician profiles require too much reading.
- Accountability grading is insufficiently prominent.
- Upcoming congressional activity is difficult to discover.
- There is little incentive to return every morning.
- The experience feels generic and AI-generated.

Existing routes include:

/
/congress
/federal
/m/[member]/[term]
/b/[bill]
/v/[vote]
/compare
/methods

Inspect all other existing routes and functionality as well.

Preserve existing deep links and valuable research functionality.

============================================================
3. CREATIVE DIRECTION
============================================================

Create a premium, modern, distinctive editorial identity.

Study the following products for inspiration.

- Apple News — photography, hierarchy and visual polish.
- Axios — concise explanations and efficient reading.
- Reuters — credibility and editorial restraint.
- Ground News — transparency and political context.
- ESPN — scoreboards, individual profiles and statistics.

Create an original Civic Ledger identity using these principles.
Do not clone any individual website.

The desired feeling is a sophisticated independent digital
news publication combined with a powerful political analytics
platform.

The website should feel professionally designed by an experienced
editorial design team.

Avoid recognizable AI-generated website aesthetics.

DO NOT USE:

- Generic SaaS landing page layouts.
- Oversized marketing slogans.
- Excessive rounded rectangles.
- Endless grids of identical cards.
- Purple and blue gradients.
- Glassmorphism.
- Floating decorative blobs.
- Excessive pill-shaped badges.
- Emoji as interface icons.
- Unnecessary borders around everything.
- Decorative statistics without meaningful context.
- Fake live indicators.
- Excessive whitespace that hides useful information.
- Generic stock photography unrelated to the story.
- Repeated explanations of the site's purpose.
- Giant call-to-action buttons everywhere.
- Patriotic flag backgrounds and political campaign aesthetics.

Use an editorial grid, deliberate asymmetry, strong photographic
composition, subtle dividing lines, typography and spacing to
establish hierarchy.

Make the interface recognizable even without its logo.

============================================================
4. VISUAL DESIGN SYSTEM
============================================================

Suggested starting palette:

Primary ink        #101820
Secondary ink      #344054
Background         #FAFAF8
Surface            #FFFFFF
Deep navy          #102238
Accent             #006B66
Divider            #E1E5E8

Refine these colors if a stronger cohesive identity emerges.

Use restrained semantic colors for outcomes.

Passed — green
Failed — muted red
Scheduled — amber
Pending — neutral slate

Reserve traditional Republican and Democratic colors for
explicit party identification and party voting breakdowns.

Do not visually associate either political party with good
or bad performance.

Provide a professionally designed dark mode.

Typography:

Use a distinctive editorial headline font paired with a highly
readable modern sans-serif interface font.

Consider Newsreader or Source Serif 4 paired with Geist or
Source Sans 3.

Use tabular numerals for vote counts, grades and comparisons.

Create clear contrast between headlines, summaries, supporting
information and metadata.

Use responsive typography and a consistent spacing system.

Target a desktop content width around 1280–1440px.

Use the available screen space intelligently.

============================================================
5. PRIMARY NAVIGATION
============================================================

Redesign the header around the following structure.

CIVIC LEDGER

- Today
- Congress
- Politicians
- Votes & Bills
- Accountability
- Search

Include a prominent but compact Find My Representatives action.

Use a sticky header that becomes more compact while scrolling.

Include a global search experience supporting:

- Politician names
- States
- Congressional districts
- Bill names
- Bill numbers
- Policy topics
- Keywords
- Votes

Provide grouped autocomplete results where supported.

Move methodology, corrections, data sources, privacy and
technical documentation into secondary navigation and the
footer while retaining contextual links throughout the site.

Federal House and Senate remain the priority.

Maintain any existing state-level functionality and routes,
including Mississippi, but keep unfinished state-level products
out of primary navigation until they are ready.

============================================================
6. COMPLETELY REBUILD THE HOMEPAGE
============================================================

The homepage should function as a daily congressional briefing.

Remove the existing introductory paragraphs, large mission
statement and state selector from the lead position.

The first screen should immediately deliver useful information.

Build the homepage in the following editorial order.

------------------------------------------------------------
SECTION A — MASTHEAD AND DAILY STATUS
------------------------------------------------------------

Include:

- Civic Ledger branding.
- Current date.
- House session status.
- Senate session status.
- Last verified data update.
- Search.
- Navigation.

The status strip should communicate useful information without
becoming a noisy stock ticker.

Never display LIVE unless the underlying data supports it.

------------------------------------------------------------
SECTION B — CINEMATIC ROTATING HERO
------------------------------------------------------------

This is the primary visual feature of the homepage.

Build a wide, edge-to-edge photographic hero banner immediately
below the header.

Feature approximately four to six important developments.

Each slide should include:

- High-quality relevant editorial photography.
- Small category label.
- Strong, concise headline.
- One short explanatory sentence.
- Relevant vote result or legislative status.
- Publication or event date.
- A clear link to the full story or record.

Use photographic composition and subtle dark overlays to
maintain text readability.

Desktop target height of approximately 400–500px.

Adapt intelligently for mobile.

Implement:

- Automatic rotation approximately every 8 seconds.
- Smooth image crossfades.
- Subtle cinematic image movement.
- Elegant headline transitions.
- Visible progress indicators.
- Previous and next controls.
- Pause and resume.
- Swipe gestures.
- Keyboard navigation.
- Pause while hovered or focused.
- Respect for reduced-motion settings.

Avoid distracting animation.

The hero should feel like the opening of a premium news
application.

Include a compact related-headlines rail or numbered story
navigation that allows readers to see what else is featured
without waiting for rotation.

Do not allow the hero to consume the entire desktop viewport.

Readers should see the beginning of the next section.

Select lead stories through transparent editorial criteria
including recency, legislative consequence, public impact,
timeliness and significance.

Do not rank stories based on party advantage or outrage.

Use appropriately licensed images, official photographs,
public-domain material or approved editorial assets.

Store image attribution and licensing information.

Do not use AI-generated photographs that could falsely suggest
a real event occurred.

Provide professional fallback layouts when imagery is unavailable.

------------------------------------------------------------
SECTION C — CONGRESS AT A GLANCE
------------------------------------------------------------

Create a compact visual congressional scoreboard.

House and Senate should be distinguishable at a glance.

Example information:

HOUSE
- Session status
- Votes held
- Measures passed
- Measures that failed
- Next scheduled meeting

SENATE
- Session status
- Votes held
- Measures passed
- Measures that failed
- Next scheduled meeting

Allow Today, This Week and Last Week views.

Clearly identify the covered time period.

Use meaningful visualizations, compact statistics and subtle
animations when data changes.

Avoid six oversized dashboard cards.

Each figure should link to the underlying filtered records.

------------------------------------------------------------
SECTION D — WHAT JUST HAPPENED
------------------------------------------------------------

Build a modern editorial news feed.

Organize developments into a chronological timeline with
filters for:

- All
- House
- Senate
- Passed
- Failed
- Major votes
- Nominations
- Procedural actions

Provide quick historical views:

- Today
- Yesterday
- Last 7 days
- Last 30 days
- Custom dates

Every story should answer:

1. What happened?
2. Why does it matter?
3. What happens next?
4. How did my representatives vote?
5. Where is the evidence?

Use a mix of featured stories, compact headline rows,
photography and vote visualizations.

Do not present every event with identical visual importance.

Group multiple actions relating to the same legislation into
a developing story where appropriate.

Allow users to expand the timeline of previous developments.

Separate substantive legislation from procedural activity
without concealing procedural votes.

------------------------------------------------------------
SECTION E — WHAT'S NEXT
------------------------------------------------------------

Build a visually distinct upcoming congressional agenda.

Create Today, Tomorrow, This Week and Next Week views.

Show separate House and Senate schedules.

Include where available:

- Scheduled floor votes.
- Bills expected for consideration.
- Committee hearings.
- Confirmation hearings.
- Nomination votes.
- Congressional recesses.
- Legislative deadlines.
- Major scheduled debates.

Each item should contain:

- Date and time with timezone.
- Chamber or committee.
- Plain-English title.
- Brief description.
- Schedule status.
- Source link.
- Related legislation and politicians.

Distinguish clearly between:

- Confirmed
- Tentative
- Expected
- Postponed
- Canceled

Do not represent an expected vote as a confirmed event.

Investigate authoritative House and Senate scheduling sources.

If this data pipeline does not exist, design and implement
the necessary ingestion architecture where feasible.

If unavailable, build the component with a truthful empty state
and document the exact integration still required.

Never fabricate upcoming congressional activity.

------------------------------------------------------------
SECTION F — YOUR REPRESENTATIVES
------------------------------------------------------------

Create a personalized section that encourages immediate
engagement.

Allow users to identify their representatives by state and
district, or through a reliable address-based lookup if available.

Do not assume ZIP codes always identify a single district.

Display:

- Official headshot.
- Name.
- Party.
- State and district.
- Chamber.
- Published accountability grades.
- Attendance.
- Most recent important vote.
- Link to full profile.

Allow visitors to remember their selection locally without
requiring account creation.

Provide a compact way to access this information from the header
and from individual stories.

------------------------------------------------------------
SECTION G — ACCOUNTABILITY SPOTLIGHT
------------------------------------------------------------

Make political accountability a signature feature of Civic Ledger.

Include evidence-backed highlights such as:

- Statements versus subsequent votes.
- Campaign commitments versus documented actions.
- Attendance records.
- Legislative effectiveness.
- Changes in voting behavior.
- Bipartisan cooperation.
- Missed major votes.
- Sponsorship and legislative outcomes.

Only publish categories supported by validated data and
approved methodology.

Every highlight must include the evidence, relevant dates,
context and a link to the complete record.

Avoid cherry-picking and politically loaded descriptions.

------------------------------------------------------------
SECTION H — RECENT HISTORY
------------------------------------------------------------

Create an interactive congressional history experience.

Allow readers to navigate recent days and weeks.

Highlight:

- Major bills introduced.
- Measures passed by each chamber.
- Measures enacted into law.
- Failed legislative efforts.
- Presidential vetoes.
- Significant amendments.
- Important confirmation outcomes.

Use a timeline or compact visual calendar.

Allow users to follow the progression of a particular bill
from introduction through its latest verified status.

============================================================
7. REWRITE THE INFORMATION PRESENTATION
============================================================

The current website uses too many words.

Adopt the following default content limits.

- Headlines approximately 6–14 words.
- Story summaries approximately 20–40 words.
- Why it matters approximately 30 words.
- What happens next approximately 25 words.
- Maximum three key takeaways in compact views.

These are editorial targets, not permission to remove context
necessary for accuracy.

Use plain English understandable by a teenager.

Explain congressional terminology when encountered through
tooltips, expandable explanations and contextual definitions.

Keep original government wording accessible behind a
View official wording control.

EXAMPLE FROM THE EXISTING WEBSITE

Current presentation:

"Failed of passage/not agreed to in House On motion to
suspend the rules and pass the bill Failed by the Yeas
and Nays: (2/3 required): 242 - 177, 1 Present."

Preferred presentation:

HOUSE · DEC 9, 2026

Congressional stock trading ban falls short in House vote

242 YES     177 NO     1 PRESENT

The bill received majority support but failed to reach the
two-thirds threshold required under the procedure used.

[How your representative voted] [Official record]

Provide a visual threshold marker where appropriate.

Only include additional claims about the bill's effects after
verifying the actual legislative text.

Do not transform a failed motion into a claim that a bill
is permanently dead.

============================================================
8. POLITICIAN DIRECTORY REDESIGN
============================================================

Transform the directory into a visually engaging politician
discovery experience.

Support both a visual browsing view and a detailed table view.

The default visual view should include:

- Official portrait.
- Name.
- Party.
- State and district.
- Chamber.
- Verified grades.
- Attendance.
- Recent activity.
- Compare action.

Implement filters for existing supported data including:

- State.
- Chamber.
- Party.
- Current and former members.
- Grade.
- Attendance.
- Congressional term.
- Policy area where supported.

Provide sorting and shareable filter URLs.

Retain detailed table functionality for advanced users.

Replace generic introductory paragraphs with immediately useful
search and filtering tools.

Use At-Large instead of District 0 where appropriate.

============================================================
9. INDIVIDUAL POLITICIAN PROFILES
============================================================

Redesign politician profiles with the visual clarity of a
professional sports statistics profile.

The top section should immediately communicate:

- Official portrait.
- Name.
- Party.
- State and district.
- Chamber.
- Time in office.
- Current status.
- Published grades.
- Attendance.
- Compare action.
- Official source links.

Create intuitive navigation:

- Overview
- Report Card
- Voting Record
- Statements vs Actions
- Legislation
- Attendance
- Committees
- Timeline

Only expose functional sections with meaningful data.

The overview should prioritize:

- Most recent consequential votes.
- Major legislative activity.
- Published performance metrics.
- Significant accountability findings.
- Recent changes.

Use charts, compact visual breakdowns and timelines.

Make it possible to understand a politician's record without
reading several paragraphs.

Maintain access to all underlying data.

============================================================
10. GRADING AND ACCOUNTABILITY SYSTEM
============================================================

Grading politicians is a core product requirement.

Do not remove or minimize this functionality.

The live website currently grades attendance.

Preserve its existing approved calculation unless a verified
calculation error is discovered.

Design a scalable report-card interface capable of supporting
future dimensions including:

- Attendance.
- Legislative effectiveness.
- Statement-to-action consistency.
- Transparency.
- Bipartisan cooperation.
- Committee participation.
- Verified ethics and disclosure compliance.

These future categories require separately approved methodology.

Do not invent grades, weights, artificial ratings or overall
scores to fill empty spaces.

Clearly distinguish:

- Measured facts.
- Calculated grades.
- Editorial judgments.
- Insufficient evidence.
- Unavailable data.

Do not display an attendance grade as an overall performance
grade.

Every published grade must expose:

- Exact calculation.
- Covered dates.
- Data sources.
- Thresholds.
- Exclusions.
- Sample size.
- Relevant limitations.

Build support for an overall grade once a defensible methodology
has been approved.

Never grade politicians based on ideological agreement with the
site owner or the reader.

============================================================
11. STATEMENTS VERSUS ACTIONS
============================================================

This should eventually become one of the platform's strongest
differentiating features.

Design an evidence comparison component.

WHAT THEY SAID

- Exact sourced quotation.
- Date.
- Original source.
- Relevant context.

WHAT THEY DID

- Actual vote, sponsorship or documented action.
- Date.
- Relevant legislative text.
- Official source.

ASSESSMENT

- Consistent
- Partially consistent
- Inconsistent
- Insufficient evidence

Require a defensible relationship between the statement and
the action.

Consider amendments, procedural votes, bundled legislation,
timing and changes in circumstances.

Never automatically label a politician a liar based on a
single vote.

Do not populate this feature with fabricated quotations,
unverified assertions or speculative conclusions.

============================================================
12. BILL AND VOTE PAGES
============================================================

Redesign these pages around public understanding.

The top of a bill page should communicate:

- Plain-English title.
- Official bill number.
- Current status.
- What the bill would change.
- Who could be affected.
- Latest action.
- What happens next.
- Sponsors.
- Relevant votes.
- Original text.

Create a legislative progress visualization appropriate to
the actual type of measure.

Distinguish between bills, resolutions, amendments and
nominations.

Vote pages should include:

- What was actually being voted on.
- Final result.
- Required threshold.
- Yes, No, Present and Not Voting counts.
- Visual chamber breakdown.
- Party breakdown.
- Individual member votes.
- Searchable voting list.
- Related legislation.
- Official roll-call source.

Make interactive voting visualizations accessible with
equivalent text and tabular data.

============================================================
13. CRITICAL DATA ACCURACY REVIEW
============================================================

Audit the current presentation logic for factual errors before
reusing it in the redesigned experience.

A specific existing issue was identified on the live site.

H.R. 11236 (119th Congress)
House Roll Call 345
December 9, 2026
242 Yea
177 Nay
1 Present
Two-thirds required
Result — Failed

The homepage states that 57.8% of the yea/nay votes were
on the winning side.

This is incorrect because the larger voting group did not
achieve the required threshold.

Investigate the underlying calculation and all shared
presentation components.

Do not assume the numerically larger group won.

Add regression tests covering:

- Simple majority votes.
- Two-thirds requirements.
- Three-fifths requirements.
- Tied votes.
- Failed motions with majority support.
- Procedural votes.
- Cloture.
- Present votes.
- Abstentions and nonparticipation.
- Voice votes.
- Unanimous consent.
- Different denominator requirements.

Use authoritative recorded outcomes and verified procedural
rules.

Also review the homepage claim that 97% of bills never received
a floor vote.

The supporting explanation refers to recorded roll-call votes.
Ensure the headline accurately reflects that narrower metric.

Audit other headlines, percentages and generated descriptions
for similar discrepancies.

============================================================
14. EDITORIAL INTEGRITY
============================================================

The existing methodology page states that nothing is written,
summarized or characterized by an automated process.

A new plain-English news experience may require changes to
that commitment.

Do not silently introduce AI-generated reporting while retaining
the existing disclosure.

Prefer deterministic descriptions generated from validated
structured data where possible.

For more complex summaries, build an editorial workflow
supporting source attribution, review and corrections.

Clearly disclose the actual process used.

Every story must distinguish official records from Civic Ledger
summaries and interpretations.

Provide accessible links to primary sources.

Never invent:

- Headlines presented as factual events.
- Vote counts.
- Legislative effects.
- Quotes.
- Scheduled activities.
- Reasons for a politician's behavior.
- Public sentiment.
- Grades.
- Trending metrics.

Use neutral language.

Avoid emotionally manipulative headlines, outrage-based
engagement and unsupported predictions.

Make corrections visible and traceable.

============================================================
15. ANIMATION AND INTERACTION
============================================================

Motion should be a deliberate part of the product identity.

Implement polished interactions including:

- Cinematic hero transitions.
- Smooth navigation transitions.
- Subtle headline reveals.
- Animated vote breakdowns.
- Animated threshold markers.
- Smooth filter transitions.
- Interactive legislative timelines.
- Expandable story details.
- Responsive hover feedback.
- Subtle state changes when new verified data arrives.
- Skeleton loading states where genuinely necessary.

Use restrained timing.

Typical interface interactions should take 150–250ms.

Larger editorial transitions should take approximately
400–700ms.

Prefer CSS and existing project capabilities.

Use a lightweight motion library only if justified.

Do not animate everything on every scroll.

Avoid scroll hijacking, excessive parallax, fake loading,
unnecessary count-up effects and distracting movement.

Respect prefers-reduced-motion.

Ensure all information remains available without animation.

============================================================
16. MOBILE-FIRST EXPERIENCE
============================================================

Mobile should receive equal or greater design attention than
desktop.

Build an experience that feels like a premium news application.

Include:

- Swipeable featured stories.
- Compact headlines.
- Readable vote graphics.
- Touch-friendly controls.
- Sticky contextual navigation where appropriate.
- Fast access to representatives.
- Convenient search.
- Expandable supporting information.
- Responsive tables.
- Shareable story links.
- Optional locally saved stories.

Consider compact bottom navigation for:

Today | Congress | Politicians | Search

Ensure it does not obstruct content.

Test common phone widths, tablets, foldable devices and desktop
layouts.

============================================================
17. PERFORMANCE AND ACCESSIBILITY
============================================================

Target:

- LCP below 2.5 seconds.
- CLS below 0.1.
- INP below 200ms.
- WCAG 2.2 AA accessibility.
- Excellent mobile performance.

Optimize the first hero image.

Use responsive AVIF or WebP where supported.

Avoid preloading all carousel photographs.

Lazy-load noncritical photography and visualizations.

Maintain semantic HTML, keyboard navigation, focus indicators,
screen reader compatibility and sufficient contrast.

Maintain server-rendered or statically generated content
where supported by the current architecture.

Preserve SEO and shareable URLs.

Implement appropriate structured data and social sharing
previews using genuine content.

============================================================
18. IMPLEMENTATION PROCESS
============================================================

Before implementing:

1. Inspect the complete repository and existing documentation.
2. Identify the framework, routes and component architecture.
3. Inspect data sources, database schemas and ingestion pipelines.
4. Review existing development roadmaps.
5. Identify unfinished functionality and planned capabilities.
6. Determine what real data is available for each new component.
7. Document any factual errors or architectural limitations.

Then implement the redesign in logical phases.

PHASE 1
Design system, typography, navigation and page structure.

PHASE 2
Homepage, photographic hero, congressional scoreboard and
editorial feed.

PHASE 3
Upcoming agenda and historical activity experience.

PHASE 4
Politician directory, profiles and comparison experience.

PHASE 5
Bill pages, vote pages and interactive visualizations.

PHASE 6
Accountability report cards and statements-versus-actions
architecture.

PHASE 7
Mobile refinement, accessibility, performance and testing.

Do not stop after creating a plan.

Continue implementing all feasible phases.

Do not destroy or replace existing data pipelines simply because
the frontend is being redesigned.

Use reusable components and consistent design tokens.

Where real data is unavailable, use clearly identified
development fixtures restricted to development environments.

Never ship fabricated content to production.

============================================================
19. VISUAL QUALITY CONTROL
============================================================

Run the application locally.

Use browser automation or available browser inspection tools
to visually inspect the implementation.

Capture and review screenshots at minimum at:

- 375px mobile
- 430px mobile
- 768px tablet
- 1024px
- 1440px desktop
- 1920px desktop

Evaluate both light and dark modes.

Review:

- Homepage above the fold.
- Hero slide transitions.
- Headline readability.
- Image cropping.
- Information hierarchy.
- Navigation.
- Congressional activity.
- Politician directory.
- Politician profiles.
- Vote pages.
- Bill pages.
- Empty states.
- Loading states.
- Long names and legislation titles.

Do not assume a successful build means a successful design.

Critically evaluate the screenshots.

If the result still looks like a generic AI-generated dashboard,
redesign the problematic components before declaring completion.

============================================================
20. ACCEPTANCE CRITERIA
============================================================

A first-time visitor must be able to answer these questions
quickly.

- What happened in Congress today?
- What happened recently?
- What legislation passed?
- What failed?
- What is coming up?
- Why does it matter?
- Who represents me?
- How did they vote?
- How are they performing?
- Can I verify what I am reading?

The homepage should be interesting enough to become a daily
destination.

The accountability experience should be useful enough to
consult before voting in an election.

The research experience should be comprehensive enough to
verify every published conclusion.

Deliver a final summary containing:

- Changes implemented.
- Screenshots of redesigned pages.
- Bugs and factual errors corrected.
- Data integrations completed.
- Remaining unavailable data.
- Tests performed.
- Performance and accessibility results.
- Remaining product roadmap dependencies.

The final product should feel distinctive, credible, visually
engaging, fast and exceptionally easy to understand.

Civic Ledger should become the place people visit to find out
what their government actually did and what the people they
elected are doing on their behalf.