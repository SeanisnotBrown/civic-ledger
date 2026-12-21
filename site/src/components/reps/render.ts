// Browser-side rendering for "Your representatives" (WP-6). Turns the page's inline
// RepsData (components/reps/build.ts) and the reader's choice into markup. Every value
// printed comes from that data; the only words added here are the fixed labels below,
// listed in docs/design/v4/status/WP-6.md. No request is made: the data is already in
// the page.
import { formatDate, formatMonthDay } from "../../lib/display";
import {
  PARTY_WORD, POS_PHRASE, decodeReps, membersFor, positionOn, roleWord, seatLabel, shortTitle,
  type RepsChoice, type RepsData, type RepsMember, type RepsRoll, type RepsWire,
} from "../../lib/v4/myreps";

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

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function initials(name: string): string {
  const w = name.replace(/,?\s+(Jr\.|Sr\.|II|III|IV)$/i, "").split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] ?? "") + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase();
}

const SHAPE: Record<string, string> = {
  passed: '<circle cx="6" cy="6" r="5" fill="currentColor" />',
  failed: '<circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6" /><line x1="2.6" y1="9.4" x2="9.4" y2="2.6" stroke="currentColor" stroke-width="1.6" />',
  decided: '<rect x="1.4" y="1.4" width="9.2" height="9.2" fill="none" stroke="currentColor" stroke-width="1.6" />',
};

/** The same markup as components/ui/OutcomeMark.astro: a shape and the chamber's words. */
function outcomeMark(r: RepsRoll): string {
  if (!r.kind) return `<span class="rp-result">${esc(r.result)}</span>`;
  return `<span class="ui-outcome ui-outcome-${r.kind}" data-outcome="${r.kind}"><svg class="ui-outcome-shape" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">${SHAPE[r.kind]}</svg><span class="ui-outcome-label">${esc(r.result)}</span></span>`;
}

function place(m: RepsMember, stateName: string): string {
  return m.chamber === "senate" ? stateName : `${stateName}, ${seatLabel(m.district)}`;
}

function card(m: RepsMember, data: RepsData, stateName: string): string {
  const href = `/m/${encodeURIComponent(m.id)}/1`;
  const photo = m.photo
    ? `<img src="${esc(m.photo)}" width="225" height="275" loading="lazy" decoding="async" alt="Official portrait of ${esc(m.name)}" />`
    : `<span class="rp-initials" aria-hidden="true">${esc(initials(m.name))}</span>`;
  let grade: string;
  if (m.grade && m.grade_label) {
    grade = `<span class="rp-letter rp-g-${esc(m.grade)}" aria-hidden="true">${esc(m.grade)}</span>`
      + `<span class="rp-grade-text"><span data-grade-label>${esc(m.grade_label)}</span>`
      + (m.rate ? `<span class="rp-rate">Recorded a position on <span class="tabular-nums">${esc(m.rate)}</span> of eligible roll calls</span>` : "")
      + `</span>`;
  } else if (m.delegate) {
    grade = `<span class="rp-grade-text rp-grade-none">Not graded on attendance: a ${esc(roleWord(m.chamber, m.state).toLowerCase())} does not vote on final passage.</span>`;
  } else if (m.grade_exception) {
    grade = `<span class="rp-grade-text rp-grade-none"><span data-grade-label>${esc(m.grade_exception)}</span></span>`;
  } else {
    grade = `<span class="rp-grade-text rp-grade-none">No attendance grade in the record.</span>`;
  }
  const r = m.latest ? data.rolls[m.latest.roll] : null;
  const latest = r && m.latest
    ? `<p class="rp-vote-meta"><time datetime="${esc(r.date)}">${esc(formatDate(r.date))}</time>${r.label ? ` · ${esc(r.label)}` : ""}</p>`
      + `<p class="rp-vote-q">${esc(r.question)}</p>`
      + `<p class="rp-vote-out">${outcomeMark(r)} <span class="rp-pos rp-pos-${m.latest.pos}">${esc(capital(POS_PHRASE[m.latest.pos]))}</span></p>`
      + `<p class="rp-vote-link"><a class="ui-link" href="/v/${encodeURIComponent(r.id)}">The roll call</a></p>`
    : `<p class="rp-vote-q rp-grade-none">No recorded vote on a measure in the record.</p>`;
  return `<li class="rp-card" data-member="${esc(m.id)}">`
    + `<a class="rp-photo" href="${href}" tabindex="-1" aria-hidden="true">${photo}</a>`
    + `<div class="rp-body">`
    + `<p class="ui-label rp-role">${esc(roleWord(m.chamber, m.state))} · ${esc(place(m, stateName))}</p>`
    + `<h4 class="rp-name"><a href="${href}">${esc(m.name)}</a></h4>`
    + `<p class="rp-party"><span class="rp-party-dot rp-party-${esc(m.party)}" aria-hidden="true"></span>${esc(PARTY_WORD[m.party] ?? m.party)}</p>`
    + `<dl class="rp-facts">`
    + `<div class="rp-fact"><dt class="ui-label"><a href="/methods#grade-attendance">Attendance grade</a></dt><dd class="rp-grade">${grade}</dd></div>`
    + `<div class="rp-fact"><dt class="ui-label">Latest vote on a measure</dt><dd>${latest}</dd></div>`
    + `</dl>`
    + `<p class="rp-profile"><a class="ui-link" href="${href}">Full record</a></p>`
    + `</div></li>`;
}

/** The panel for a choice: senators, then the House seat (or the prompt to pick one). */
export function statePanel(data: RepsData, c: RepsChoice): string {
  const st = data.states.find((s) => s.code === c.state);
  if (!st) return "";
  const { senate, house, seatChosen } = membersFor(data, c);
  const asOf = formatDate(data.as_of);
  let out = `<div data-state="${esc(st.code)}" class="rp-state">`;
  if (senate.length) {
    out += `<div class="rp-group"><h3 class="rp-group-h">Senate</h3><ul class="rp-list">${senate.map((m) => card(m, data, st.name)).join("")}</ul></div>`;
  }
  out += `<div class="rp-group"><h3 class="rp-group-h">House</h3>`;
  if (!seatChosen) {
    out += `<p class="rp-empty">Pick your district to see your member of the House. ${esc(st.name)} has ${st.seats.length} House seats.</p>`;
  } else if (house.length) {
    out += `<ul class="rp-list">${house.map((m) => card(m, data, st.name)).join("")}</ul>`;
  } else {
    const seat = st.seats.length === 1 ? st.seats[0] : c.district;
    out += `<p class="rp-empty">No member holds ${esc(st.name)}'s ${esc(seatLabel(seat))} seat in the record as of ${esc(asOf)}.</p>`;
  }
  out += `</div></div>`;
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

/** "Saved on this device: Texas, District 7". */
export function choiceWords(data: RepsData | null, c: RepsChoice, names: Record<string, string>): string {
  const name = data?.states.find((s) => s.code === c.state)?.name ?? names[c.state] ?? c.state;
  const st = data?.states.find((s) => s.code === c.state);
  if (st && st.seats.length === 1) return `${name}, ${seatLabel(st.seats[0])}`;
  return c.district === null ? name : `${name}, ${seatLabel(c.district)}`;
}

export { formatMonthDay };
