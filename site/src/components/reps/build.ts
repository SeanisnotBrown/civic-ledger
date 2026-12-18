// Build-time selector for "Your representatives" (IMPLEMENTATIONv4.md §3.2 F; WP-6).
// Reads the record through lib/data.ts and returns the RepsData the page ships as one
// inline JSON block (lib/v4/myreps.ts defines the shape). Server-side only: it reads
// the file system, so no browser script imports it.
//
// Every field is copied from the record or computed by a rule already published:
//   members     who holds a federal seat on the record date (data.ts holdsSeatAsOf),
//               the same set as /federal's serving view and the P10 picker
//   seats       every House seat a member held in the current Congress, so a seat with
//               no member today is still listed and says so (3 such seats on
//               2026-12-16) rather than vanishing from the picker
//   grade       the attendance grade and its ratified label (data/grades/), or the
//               ratified exception label; delegates are not graded (as on /m/ pages)
//   rate        the attendance rate printed beside the grade by the one display rule
//               (display.ts rateBesideGrade)
//   latest      the member's newest recorded position on a roll call that resolved a
//               measure (motions.ts resolvesMeasure, K-07: the same rule outcome marks
//               use), with the result in the chamber's words
//   votes       positions on the roll calls the page's stories show, one letter each
import {
  getAllVotes, getDelegationsByState, getGrades, getManifest, getMemberGrade, getMemberVotes,
  getMembers, memberPhotoUrl, type RollCall, type VoteFile,
} from "../../lib/data";
import { billLabel, rateBesideGrade } from "../../lib/display";
import { resolvesMeasure } from "../../lib/motions";
import { rollOutcome } from "../../lib/v4/outcome";
import { STATE_NAME } from "../../lib/states";
import {
  POS_CODE, encodeReps, type PosCode, type RepsData, type RepsMember, type RepsRoll, type RepsState,
} from "../../lib/v4/myreps";

/** First day of the Congress in session on `asOf` (Congresses begin Jan 3 of odd years). */
function congressStart(asOf: string): string {
  const y = Number(asOf.slice(0, 4));
  return `${y % 2 === 1 ? y : y - 1}-01-03`;
}

function rollEntry(rc: RollCall): RepsRoll {
  const k = rollOutcome(rc)?.kind ?? null;
  return {
    id: rc.id,
    chamber: rc.chamber,
    date: rc.date.slice(0, 10),
    label: rc.bill_id ? billLabel(rc.bill_id) : null,
    question: rc.question,
    result: rc.result,
    kind: k === "passed" || k === "failed" || k === "decided" ? k : null,
  };
}

let _voteIndex: Map<string, VoteFile> | null = null;
function voteFile(id: string): VoteFile | undefined {
  if (!_voteIndex) _voteIndex = new Map(getAllVotes().map((v) => [v.rollcall.id, v]));
  return _voteIndex.get(id);
}

let _base: Omit<RepsData, "votes"> | null = null;

/** States, members and the rolls their cards cite. Memoized. */
export function repsBase(): Omit<RepsData, "votes"> {
  if (_base) return _base;
  const asOf = getManifest().generated_at.slice(0, 10);
  const start = congressStart(asOf);
  const bands = getGrades().attendance?.bands ?? [];
  const gradedValue = getGrades().attendance?.members ?? {};

  // Seats held in the current Congress, by state (includes seats with no member today).
  const seats = new Map<string, Set<number>>();
  for (const m of getMembers()) {
    // m.district is the member's House district only while their record is a House
    // record; a member who moved to the Senate carries no district, so is skipped.
    if (m.jurisdiction !== "us" || m.chamber !== "house") continue;
    const sat = m.terms.some((t) => t.chamber === "house" && (t.end_projected || t.end > start) && t.start <= asOf);
    if (!sat) continue;
    let s = seats.get(m.state);
    if (!s) { s = new Set(); seats.set(m.state, s); }
    s.add(m.district ?? 0);
  }

  const rolls: Record<string, RepsRoll> = {};
  const members: RepsMember[] = [];
  const states: RepsState[] = [];
  for (const d of getDelegationsByState()) {
    states.push({
      code: d.state,
      name: STATE_NAME[d.state] ?? d.state,
      seats: [...(seats.get(d.state) ?? new Set<number>())].sort((a, b) => a - b),
    });
    for (const m of [...d.senate, ...d.house]) {
      const g = getMemberGrade(m.id);
      const delegate = g?.exception === "delegate";
      const value = gradedValue[m.id]?.value;
      const latestRow = getMemberVotes(m.id).find((r) => resolvesMeasure(r.rollcall.question));
      if (latestRow && !rolls[latestRow.rollcall.id]) rolls[latestRow.rollcall.id] = rollEntry(latestRow.rollcall);
      members.push({
        id: m.id,
        name: m.name,
        party: m.party,
        chamber: m.chamber,
        state: m.state,
        district: m.chamber === "house" ? (m.district ?? 0) : null,
        photo: memberPhotoUrl(m.id),
        grade: g?.grade ?? null,
        grade_label: g?.label ?? null,
        grade_exception: !delegate && g?.exception ? (g.exceptionLabel ?? null) : null,
        delegate,
        rate: g?.grade && typeof value === "number" ? rateBesideGrade(value, bands) : null,
        latest: latestRow ? { roll: latestRow.rollcall.id, pos: POS_CODE[latestRow.position] } : null,
      });
    }
  }
  _base = { as_of: asOf, states, members, rolls };
  return _base;
}

/** The full block for a page: the base plus positions on `rollIds`. A roll id not in
 *  the record is skipped. Positions are for current seat holders only. */
export function repsData(rollIds: Iterable<string>, opts: { cards?: boolean } = {}): RepsData {
  const full = repsBase();
  // Without cards (vote lines only), each member keeps what a vote line prints.
  const base = opts.cards === false
    ? {
        ...full,
        rolls: {},
        members: full.members.map((m) => ({
          ...m, photo: null, grade: null, grade_label: null, grade_exception: null, rate: null, latest: null,
        })),
      }
    : full;
  const order = {
    house: base.members.filter((m) => m.chamber === "house").map((m) => m.id),
    senate: base.members.filter((m) => m.chamber === "senate").map((m) => m.id),
  };
  const rolls: Record<string, string> = {};
  const cited: Record<string, RepsRoll> = { ...base.rolls };
  for (const id of new Set(rollIds)) {
    const v = voteFile(id);
    if (!v || v.rollcall.jurisdiction !== "us") continue;
    const ch = v.rollcall.chamber;
    const pos = new Map(v.member_votes.map((mv) => [mv.member_id, POS_CODE[mv.position]]));
    rolls[id] = order[ch].map((mid) => (pos.get(mid) ?? "-") as PosCode | "-").join("");
    if (!cited[id]) cited[id] = rollEntry(v.rollcall);
  }
  return { ...base, rolls: cited, votes: { ...order, rolls } };
}

/** Serialize for an inline <script type="application/json">: "<" escaped so no value
 *  can close the element. */
export function inlineJson(d: RepsData): string {
  return JSON.stringify(encodeReps(d)).replace(/</g, "\\u003c");
}
