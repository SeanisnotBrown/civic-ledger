// Your representatives, V4 (IMPLEMENTATIONv4.md §3.2 F, §7.3 WP-6; prompt §6 F).
//
// This module holds what both the build and the reader's browser need: the saved choice
// (read, save, forget), the seat wording, and the shape of the data the page ships.
// It is imported by browser scripts, so it must not import anything that reads the file
// system. The build-time selector that fills the data is components/reps/build.ts.
//
// THE SAVED CHOICE. A state and, for a state with more than one House seat, a district.
// Stored in the browser's localStorage under REPS_STORAGE_KEY only when the reader
// presses "Remember on this device"; "Forget" deletes it (one click). It is read by the
// page's own script and is not put into any request. Listed on /privacy
// (lib/storageDisclosure.ts STORED_ON_DEVICE; tests/test_privacy_accuracy.py).
//
// SEATS. A House seat is a district number in the record; the record writes an
// at-large seat (a state or territory with one seat) as district 0. The site never
// prints "District 0": seatLabel() says "At-Large" (§3.2 F; prompt §13).

export interface RepsChoice {
  /** Two-letter state code. */
  state: string;
  /** House district number; null for a state's at-large seat or when not chosen. */
  district: number | null;
}

/** The localStorage key for the saved choice. Listed on /privacy. */
export const REPS_STORAGE_KEY = "civic-ledger:my-reps";

const STATE_CODE = /^[A-Z]{2}$/;

/** A stored value, checked. Anything else (edited by hand, an old shape) reads as no
 *  choice rather than as a wrong one. */
export function parseChoice(raw: string | null): RepsChoice | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<RepsChoice>;
    if (!v || typeof v.state !== "string" || !STATE_CODE.test(v.state)) return null;
    const d = v.district;
    if (d !== null && d !== undefined && !(Number.isInteger(d) && (d as number) >= 0 && (d as number) < 100)) return null;
    return { state: v.state, district: d ?? null };
  } catch {
    return null;
  }
}

/** The reader's saved choice, or null (nothing saved, or storage blocked). */
export function savedChoice(): RepsChoice | null {
  try {
    return parseChoice(window.localStorage.getItem(REPS_STORAGE_KEY));
  } catch {
    return null;
  }
}

/** Store the choice (the reader pressed "Remember on this device"). */
export function saveChoice(c: RepsChoice): boolean {
  try {
    window.localStorage.setItem(REPS_STORAGE_KEY, JSON.stringify({ state: c.state, district: c.district }));
    return true;
  } catch {
    return false;
  }
}

/** Delete the stored choice (the reader pressed "Forget"). */
export function forgetChoice(): void {
  try {
    window.localStorage.removeItem(REPS_STORAGE_KEY);
  } catch {
    /* storage blocked: nothing was stored */
  }
}

/** Event fired on window when the choice changes on this page (picked, saved, forgotten),
 *  so the header panel and the vote lines follow without a reload. */
export const REPS_EVENT = "cl:reps-choice";
export interface RepsEventDetail { choice: RepsChoice | null; saved: boolean }

// --- Wording --------------------------------------------------------------------------

/** Territories and the federal district: their House member is a delegate (Puerto Rico:
 *  a resident commissioner) and they have no senators. */
const DELEGATE_TITLE: Record<string, string> = {
  DC: "Del.", GU: "Del.", VI: "Del.", AS: "Del.", MP: "Del.", PR: "Res. Comm.",
};

/** "District 7", or "At-Large" for the one-seat states and territories. Never
 *  "District 0". */
export function seatLabel(district: number | null | undefined): string {
  return district === null || district === undefined || district === 0 ? "At-Large" : `District ${district}`;
}

/** The short title used before a surname in a vote line: "Sen.", "Rep.", "Del.". */
export function shortTitle(chamber: "house" | "senate", state: string): string {
  if (chamber === "senate") return "Sen.";
  return DELEGATE_TITLE[state] ?? "Rep.";
}

/** The seat a member holds, in words: "Senator", "Representative", "Delegate",
 *  "Resident Commissioner". */
export function roleWord(chamber: "house" | "senate", state: string): string {
  if (chamber === "senate") return "Senator";
  if (state === "PR") return "Resident Commissioner";
  return DELEGATE_TITLE[state] ? "Delegate" : "Representative";
}

export const PARTY_WORD: Record<string, string> = { D: "Democrat", R: "Republican", I: "Independent" };

/** One-letter position codes used in the shipped data, and the words a vote line prints.
 *  The words match the tally line (lib/v4/requirements.ts T-2: "Yes", "No"). */
export type PosCode = "Y" | "N" | "P" | "V";
export const POS_CODE: Record<string, PosCode> = { yea: "Y", nay: "N", present: "P", not_voting: "V" };
export const POS_PHRASE: Record<PosCode, string> = {
  Y: "voted Yes",
  N: "voted No",
  P: "voted Present",
  V: "did not vote",
};

// --- The data the page ships (built by components/reps/build.ts) ----------------------

/** A roll call a member card or a vote line refers to. */
export interface RepsRoll {
  id: string;
  chamber: "house" | "senate";
  date: string;
  /** The measure's label ("H.R. 1234"), or null. */
  label: string | null;
  /** The question, verbatim from the record. */
  question: string;
  /** The recorded result, in the chamber's words. */
  result: string;
  /** Outcome kind (lib/v4/outcome.ts), or null when the result is not mapped. */
  kind: "passed" | "failed" | "decided" | null;
}

export interface RepsMember {
  id: string;
  name: string;
  party: string;
  chamber: "house" | "senate";
  state: string;
  /** House district as recorded (0 = at-large); null for senators. */
  district: number | null;
  /** The official portrait, or null (the card shows initials). */
  photo: string | null;
  /** Attendance grade letter and its ratified label, when graded. */
  grade: string | null;
  grade_label: string | null;
  /** The ratified exception label when set aside (not for delegates). */
  grade_exception: string | null;
  /** True for a non-voting delegate or resident commissioner (not graded). */
  delegate: boolean;
  /** Attendance rate as printed beside the grade ("97.5%"), or null. */
  rate: string | null;
  /** The newest roll call that resolved a measure, and the member's position on it. */
  latest: { roll: string; pos: PosCode } | null;
}

export interface RepsState {
  code: string;
  name: string;
  /** House seats in the record for the current Congress, ascending; [0] for at-large. */
  seats: number[];
}

export interface RepsData {
  /** The record date (data/manifest.json), ISO. */
  as_of: string;
  states: RepsState[];
  members: RepsMember[];
  rolls: Record<string, RepsRoll>;
  /** Positions on the roll calls the page's stories show: member ids in a fixed order
   *  per chamber, and one PosCode per member per roll ("-" = no recorded position). */
  votes: { house: string[]; senate: string[]; rolls: Record<string, string> };
}

/** The members a choice points at: the state's senators, and the House member for the
 *  chosen seat (the only one for an at-large state). */
export function membersFor(data: Pick<RepsData, "members" | "states">, c: RepsChoice): {
  senate: RepsMember[]; house: RepsMember[]; seatChosen: boolean;
} {
  const inState = data.members.filter((m) => m.state === c.state);
  const st = data.states.find((s) => s.code === c.state);
  const atLarge = !!st && st.seats.length === 1;
  const seat = atLarge ? st!.seats[0] : c.district;
  return {
    senate: inState.filter((m) => m.chamber === "senate"),
    house: seat === null ? [] : inState.filter((m) => m.chamber === "house" && (m.district ?? 0) === seat),
    seatChosen: seat !== null,
  };
}

/** A member's position on a roll call from the shipped vote strings, or null. */
export function positionOn(data: Pick<RepsData, "votes">, rollId: string, chamber: "house" | "senate", memberId: string): PosCode | null {
  const s = data.votes.rolls[rollId];
  if (!s) return null;
  const i = data.votes[chamber].indexOf(memberId);
  if (i < 0) return null;
  const ch = s[i];
  return ch === "Y" || ch === "N" || ch === "P" || ch === "V" ? ch : null;
}

// --- The wire form: what the page actually ships ----------------------------------------
// RepsData with repeated keys is about 160 KB for 538 members; the homepage is a phone
// page with an LCP gate (§8.4). The wire form is the same facts as positional arrays,
// grade labels once, the portrait path and vote order implied. decodeReps() restores
// RepsData exactly; e2e/reps.spec.ts checks the round trip against the record.

type WireMember = [
  id: string, name: string, party: string, chamber: "h" | "s", state: string,
  district: number, photo: 0 | 1, grade: string, rate: string,
  flag: 0 | 1 | 2, latestRoll: string, pos: PosCode | "",
];
type WireRoll = [chamber: "h" | "s", date: string, label: string, question: string, result: string, kind: string];

export interface RepsWire {
  v: 1;
  as_of: string;
  /** Grade letter -> ratified label; "x" -> the ratified exception label. */
  labels: Record<string, string>;
  states: [code: string, name: string, seats: number[]][];
  m: WireMember[];
  rolls: Record<string, WireRoll>;
  /** Roll id -> one PosCode (or "-") per member of that chamber, in `m` order. */
  votes: Record<string, string>;
}

const photoPath = (id: string) => `/photos/${id}.jpg`;

export function encodeReps(d: RepsData): RepsWire {
  const labels: Record<string, string> = {};
  const m: WireMember[] = d.members.map((x) => {
    if (x.grade && x.grade_label) labels[x.grade] = x.grade_label;
    if (x.grade_exception) labels.x = x.grade_exception;
    if (x.photo !== null && x.photo !== photoPath(x.id)) throw new Error(`unexpected portrait path ${x.photo}`);
    return [
      x.id, x.name, x.party, x.chamber === "house" ? "h" : "s", x.state,
      x.district ?? -1, x.photo ? 1 : 0, x.grade ?? "", x.rate ?? "",
      x.delegate ? 1 : x.grade_exception ? 2 : 0, x.latest?.roll ?? "", x.latest?.pos ?? "",
    ];
  });
  const rolls: Record<string, WireRoll> = {};
  for (const [id, r] of Object.entries(d.rolls)) {
    rolls[id] = [r.chamber === "house" ? "h" : "s", r.date, r.label ?? "", r.question, r.result, r.kind ?? ""];
  }
  return {
    v: 1, as_of: d.as_of, labels,
    states: d.states.map((s) => [s.code, s.name, s.seats]),
    m, rolls, votes: d.votes.rolls,
  };
}

export function decodeReps(w: RepsWire): RepsData {
  const members: RepsMember[] = w.m.map(([id, name, party, ch, state, district, photo, grade, rate, flag, roll, pos]) => ({
    id, name, party, chamber: ch === "h" ? "house" : "senate", state,
    district: district < 0 ? null : district,
    photo: photo ? photoPath(id) : null,
    grade: grade || null,
    grade_label: grade ? (w.labels[grade] ?? null) : null,
    grade_exception: flag === 2 ? (w.labels.x ?? null) : null,
    delegate: flag === 1,
    rate: rate || null,
    latest: roll && pos ? { roll, pos } : null,
  }));
  const rolls: Record<string, RepsRoll> = {};
  for (const [id, [ch, date, label, question, result, kind]] of Object.entries(w.rolls)) {
    rolls[id] = {
      id, chamber: ch === "h" ? "house" : "senate", date, label: label || null, question, result,
      kind: kind === "passed" || kind === "failed" || kind === "decided" ? kind : null,
    };
  }
  return {
    as_of: w.as_of,
    states: w.states.map(([code, name, seats]) => ({ code, name, seats })),
    members,
    rolls,
    votes: {
      house: members.filter((x) => x.chamber === "house").map((x) => x.id),
      senate: members.filter((x) => x.chamber === "senate").map((x) => x.id),
      rolls: w.votes,
    },
  };
}
