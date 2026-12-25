// Party bars and the party tag, V5 (IMPLEMENTATIONv5.md §4.3; direction S-2, S-3).
//
// Two facts about one roll call, both read from its recorded per-party totals
// (data/votes/<roll>.json `rollcall.party_totals`), never from anything else:
//
//   share  a party's Yes votes as a whole percent of its Yes and No votes. Present and
//          Not Voting are not in the denominator.
//   tag    "Both parties" when most Democrats and most Republicans voted the same way,
//          "Parties split" when they voted opposite ways, nothing when either tied or
//          cast no Yes or No. The majority is the ratified party-majority rule (K-06;
//          lib/data.ts `partyMajoritySide`), restated here in the same words so that
//          this module imports nothing and the check scripts can load it with Node
//          (scripts/check-vote-share.mjs). e2e/unit/front.spec.ts holds the two rules
//          to each other on real roll calls.
//
// Independents are their own key in the record ("I"), never folded into a party: they
// have a share (shown on the vote page) and no part in the tag.
//
// Erasable TypeScript only, like outcome.ts.

export type PartyKey = "D" | "R" | "I";
export type PartyTag = "both" | "split";

/** What this module reads of a roll call. */
export interface PartyTotalsIn {
  party_totals?: Record<string, Record<string, number>> | null;
}

export interface PartyShare {
  party: PartyKey;
  yea: number;
  nay: number;
  /** Whole percent of Yes among Yes and No; 100 and 0 only when unanimous. */
  pct: number;
}

/** A party's Yes share on one roll call. Null when the roll carries no party totals
 *  (20 Speaker elections) or the party cast no Yes and no No.
 *
 *  Rounded half up to a whole percent. 100 is printed only when nobody in the party
 *  voted No and 0 only when nobody voted Yes: 199 Yes to 1 No rounds to 100, and
 *  "100% yes" would then be false, so it is held at 99 (and 1 at the other end). */
export function partyShare(rc: PartyTotalsIn, party: PartyKey): PartyShare | null {
  const t = rc.party_totals?.[party];
  if (!t) return null;
  const yea = Number(t.yea ?? 0);
  const nay = Number(t.nay ?? 0);
  const cast = yea + nay;
  if (!(cast > 0)) return null;
  let pct = Math.floor((100 * yea) / cast + 0.5);
  if (pct >= 100 && nay > 0) pct = 99;
  if (pct <= 0 && yea > 0) pct = 1;
  return { party, yea, nay, pct };
}

/** The side most of a party took, or null on a tie or with no totals: the K-06 rule. */
function majoritySide(rc: PartyTotalsIn, party: "D" | "R"): "yea" | "nay" | null {
  const t = rc.party_totals?.[party];
  if (!t) return null;
  const yea = Number(t.yea ?? 0);
  const nay = Number(t.nay ?? 0);
  if (yea === nay) return null;
  return yea > nay ? "yea" : "nay";
}

/** "both", "split", or null (a tie in either party, a party with no Yes or No, or no
 *  party totals). A fact about the two majorities; it carries no judgment. */
export function partyTag(rc: PartyTotalsIn): PartyTag | null {
  const d = majoritySide(rc, "D");
  const r = majoritySide(rc, "R");
  if (d === null || r === null) return null;
  return d === r ? "both" : "split";
}

// --- The words (IMPLEMENTATIONv5.md §5) -------------------------------------------------

export const PARTY_TAG_LABEL: Readonly<Record<PartyTag, string>> = {
  both: "Both parties",
  split: "Parties split",
};
export const PARTY_SHORT: Readonly<Record<PartyKey, string>> = { D: "Dem", R: "Rep", I: "Ind" };
export const PARTY_PLURAL: Readonly<Record<PartyKey, string>> = {
  D: "Democrats", R: "Republicans", I: "Independents",
};

/** "Dem 41% yes": the printed label of a bar. */
export function partyBarLabel(s: PartyShare): string {
  return `${PARTY_SHORT[s.party]} ${s.pct}% yes`;
}
/** "Democrats: 86 yes, 123 no": the exact counts, for the bar's title and its name. */
export function partyBarTitle(s: PartyShare): string {
  const n = (x: number) => x.toLocaleString("en-US");
  return `${PARTY_PLURAL[s.party]}: ${n(s.yea)} yes, ${n(s.nay)} no`;
}

// --- The rules as /methods prints them (rendered from here, never retyped) --------------

export const PARTY_BAR_RULE: readonly string[] = [
  "Each bar is the share of that party's members who voted yes, out of those who voted yes or no on that roll call.",
  "Members who voted present or did not vote are not counted.",
  "The figure is rounded to a whole percent and reads 100% or 0% only when every such member voted the same way.",
  "Independents are counted separately and appear on the vote page.",
];

export const PARTY_TAG_RULE: readonly string[] = [
  "“Both parties” means most Democrats and most Republicans who voted yes or no voted the same way.",
  "“Parties split” means they voted opposite ways.",
  "A vote in which either party tied, or cast no yes or no, has no tag.",
];
