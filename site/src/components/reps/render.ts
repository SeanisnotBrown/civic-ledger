// Browser-side rendering for "Your representatives" (WP-6). Turns the page's inline
// RepsData (components/reps/build.ts) and the reader's choice into markup. Every value
// printed comes from that data; the only words added here are the fixed labels below,
// listed in docs/design/v4/status/WP-6.md. No request is made: the data is already in
// the page.
import { formatDate, formatMonthDay } from "../../lib/display";
import {
  PARTY_WORD, POS_PHRASE, decodeReps, membersFor, positionOn, roleWord, seatLabel, shortTitle,
  type PosCode, type RepsChoice, type RepsData, type RepsMember, type RepsWire,
} from "../../lib/v4/myreps";

/** The position in one word, for a list or a short mark beside a story (V5 S-7). */
export const POS_SHORT: Record<PosCode, string> = { Y: "Yes", N: "No", P: "Present", V: "Did not vote" };
/** The words on the closed list of story votes (V5; copilot-authored, not reviewed). */
export const VOTES_SUMMARY = "Their votes on these stories";
/** A story unit carries at most this many marks (direction S-7). */
export const STORY_MARKS_MAX = 3;

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s: string): string => s.replace(/[&<>"']/g, (c) => ESC[c]);

/** Read the inline data block once. */
let _data: RepsData | null | undefined;
export function pageData(): RepsData | null {
  if (_data !== undefined) return _data;
  const el = document.querySelector<HTMLScriptElement>("script[data-reps-data]");
  try {
    _data = el?.textContent ? decodeReps(JSON.parse(el.textContent) as RepsWire) : null;
  } catch {
    _data = null;
  }
  return _data;
}

function initials(name: string): string {
  const w = name.replace(/,?\s+(Jr\.|Sr\.|II|III|IV)$/i, "").split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] ?? "") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase();
}

/** The roll calls the page's story units show, each with the unit's own headline, read
 *  from the page so a row's link always carries the words the story above carries.
 *  One entry per roll call, in page order: the lead first. */
function pageStories(): { roll: string; headline: string }[] {
  const out: { roll: string; headline: string }[] = [];
  const seen = new Set<string>();
  for (const el of document.querySelectorAll<HTMLElement>("article[data-story][data-roll]")) {
    const roll = el.dataset.roll ?? "";
    if (!roll || seen.has(roll)) continue;
    const headline = el.querySelector("[data-story-headline]")?.textContent?.trim() ?? "";
    if (!headline) continue;
    seen.add(roll);
    out.push({ roll, headline });
  }
  return out;
}

/** How the chosen members voted on the stories above: one row per story, in the page's
 *  own order, each with the position of every chosen member of that roll call's chamber
 *  on whom the record holds one. Every story with a roll call, none left out. A story
 *  none of them voted on has no row: nothing is printed in place of a vote that is not
 *  there. */
function storyVotes(members: RepsMember[], data: RepsData): string {
  const rows: string[] = [];
  for (const s of pageStories()) {
    const r = data.rolls[s.roll];
    if (!r) continue;
    const marks = members
      .filter((m) => m.chamber === r.chamber)
      .map((m) => ({ m, pos: positionOn(data, s.roll, r.chamber, m.id) }))
      .filter((x) => x.pos);
    if (!marks.length) continue;
    rows.push(`<li class="rp-vote" data-roll="${esc(s.roll)}">`
      + `<span class="rp-vote-link"><a href="/v/${encodeURIComponent(s.roll)}">${esc(s.headline)}</a></span>`
      + `<span class="rp-marks">${marks.map((x) =>
        `<span class="rp-mark" data-member="${esc(x.m.id)}"><span class="rp-mark-who">${esc(x.m.name)}</span>`
        + `<span class="rp-pos rp-pos-${x.pos}">${esc(POS_SHORT[x.pos!])}</span></span>`).join("")}</span>`
      + `</li>`);
  }
  // Every story above already carries these marks beside it, so the list is closed
  // until asked for: the strip stays a strip.
  return rows.length
    ? `<details class="rp-votes-wrap"><summary>${esc(VOTES_SUMMARY)} <span class="rp-votes-n tabular-nums">(${rows.length})</span></summary><ul class="rp-votes">${rows.join("")}</ul></details>`
    : "";
}

function place(m: RepsMember, stateName: string): string {
  return m.chamber === "senate" ? stateName : `${stateName}, ${seatLabel(m.district)}`;
}

/** One member: a small portrait inset (direction S-4), who they are, and the attendance
 *  grade with its ratified label, on one line. */
function card(m: RepsMember, stateName: string): string {
  const href = `/m/${encodeURIComponent(m.id)}/1`;
  const photo = m.photo
    ? `<img src="${esc(m.photo)}" width="225" height="275" loading="lazy" decoding="async" alt="Official portrait of ${esc(m.name)}" />`
    : `<span class="rp-initials" aria-hidden="true">${esc(initials(m.name))}</span>`;
  let grade: string;
  if (m.grade && m.grade_label) {
    grade = `<span class="rp-letter rp-g-${esc(m.grade)}" aria-hidden="true">${esc(m.grade)}</span>`
      + `<a class="rp-grade-text" href="/methods#grade-attendance"><span data-grade-label>${esc(m.grade_label)}</span></a>`;
  } else if (m.delegate) {
    grade = `<span class="rp-grade-text rp-grade-none">Not graded on attendance: a ${esc(roleWord(m.chamber, m.state).toLowerCase())} does not vote on final passage.</span>`;
  } else if (m.grade_exception) {
    grade = `<span class="rp-grade-text rp-grade-none"><span data-grade-label>${esc(m.grade_exception)}</span></span>`;
  } else {
    grade = `<span class="rp-grade-text rp-grade-none">No attendance grade in the record.</span>`;
  }
  return `<li class="rp-card" data-member="${esc(m.id)}">`
    + `<a class="rp-photo" href="${href}" tabindex="-1" aria-hidden="true">${photo}</a>`
    + `<div class="rp-id">`
    + `<p class="ui-label rp-role">${esc(roleWord(m.chamber, m.state))} · ${esc(place(m, stateName))}</p>`
    + `<h3 class="rp-name"><a href="${href}">${esc(m.name)}</a></h3>`
    + `<p class="rp-party"><span class="rp-party-dot rp-party-${esc(m.party)}" aria-hidden="true"></span>${esc(PARTY_WORD[m.party] ?? m.party)}</p>`
    + `<p class="rp-grade">${grade}</p>`
    + `</div></li>`;
}

/** The panel for a choice: the members (senators, then the House seat or the prompt to
 *  pick one), then one list of how they voted on the stories above. */
export function statePanel(data: RepsData, c: RepsChoice): string {
  const st = data.states.find((s) => s.code === c.state);
  if (!st) return "";
  const { senate, house, seatChosen } = membersFor(data, c);
  const asOf = formatDate(data.as_of);
  const members = [...senate, ...(seatChosen ? house : [])];
  let out = `<div data-state="${esc(st.code)}" class="rp-state">`;
  if (members.length) out += `<ul class="rp-list rp-members">${members.map((m) => card(m, st.name)).join("")}</ul>`;
  if (!seatChosen) {
    out += `<p class="rp-seat">Pick your district to see your member of the House. ${esc(st.name)} has ${st.seats.length} House seats.</p>`;
  } else if (!house.length) {
    const seat = st.seats.length === 1 ? st.seats[0] : c.district;
    out += `<p class="rp-seat">No member holds ${esc(st.name)}'s ${esc(seatLabel(seat))} seat in the record as of ${esc(asOf)}.</p>`;
  }
  out += storyVotes(members, data);
  out += `</div>`;
  return out;
}

/** "How your representatives voted" for one roll call, or "" when the reader's choice
 *  has nobody in that chamber (or no choice). */
export function voteLine(data: RepsData, rollId: string, c: RepsChoice | null): string {
  if (!c) return "";
  const r = data.rolls[rollId];
  if (!r) return "";
  const st = data.states.find((s) => s.code === c.state);
  if (!st) return "";
  const { senate, house, seatChosen } = membersFor(data, c);
  const who = r.chamber === "senate" ? senate : house;
  if (r.chamber === "house" && !seatChosen) {
    return `<p class="rp-vl-h ui-label">Your representative</p><p class="rp-vl-none"><a class="ui-link" href="/#your-representatives">Pick your district</a> to see how your member of the House voted.</p>`;
  }
  if (!who.length) return "";
  const items = who.map((m) => {
    const p = positionOn(data, rollId, r.chamber, m.id);
    const what = p ? POS_PHRASE[p] : "has no recorded position on this roll call";
    return `<li><a href="/m/${encodeURIComponent(m.id)}/1">${esc(shortTitle(m.chamber, m.state))} ${esc(m.name)}</a> <span class="rp-vl-party">(${esc(m.party)})</span> <span class="rp-pos${p ? ` rp-pos-${p}` : ""}">${esc(what)}</span>.</li>`;
  }).join("");
  const h = r.chamber === "senate" ? `Your senators · ${esc(st.name)}` : `Your representative · ${esc(st.name)}, ${esc(seatLabel(who[0].district))}`;
  return `<p class="rp-vl-h ui-label">${h}</p><ul class="rp-vl-list">${items}</ul>`;
}

/** Up to three short marks for one roll call, "<name>: Yes" (direction S-7), for the
 *  reader's members of that chamber, or "" (no choice, nobody of theirs in that chamber,
 *  a House roll call before a district is chosen, or no recorded position).
 *
 *  The name is the member's name as the record has it. The record holds no separate
 *  surname field, and taking the last word would be wrong for a compound surname, so
 *  the direction's "Last name" is the full name here (builder call, WP-1 status note). */
export function voteMarks(data: RepsData, rollId: string, c: RepsChoice | null): string {
  if (!c) return "";
  const r = data.rolls[rollId];
  if (!r) return "";
  const { senate, house, seatChosen } = membersFor(data, c);
  if (r.chamber === "house" && !seatChosen) return "";
  const who = (r.chamber === "senate" ? senate : house).slice(0, STORY_MARKS_MAX);
  return who.map((m) => {
    const p = positionOn(data, rollId, r.chamber, m.id);
    return p
      ? `<span class="su-reps-mark" data-member="${esc(m.id)}"><span class="su-reps-who">${esc(m.name)}:</span> <span class="rp-pos rp-pos-${p}">${esc(POS_SHORT[p])}</span></span>`
      : "";
  }).join("");
}

/** "Saved on this device: Texas, District 7". */
export function choiceWords(data: RepsData | null, c: RepsChoice, names: Record<string, string>): string {
  const name = data?.states.find((s) => s.code === c.state)?.name ?? names[c.state] ?? c.state;
  const st = data?.states.find((s) => s.code === c.state);
  if (st && st.seats.length === 1) return `${name}, ${seatLabel(st.seats[0])}`;
  return c.district === null ? name : `${name}, ${seatLabel(c.district)}`;
}

export { formatMonthDay };
