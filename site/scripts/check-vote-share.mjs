// Gate: the "N% of the yea/nay votes cast were on the winning side" sentence
// names the side that PREVAILED, read from the chamber's recorded result, never
// the side with more votes.
//
// Why: House Roll 345 of 2026 (H.R. 11236, a motion to suspend the rules, which
// needs two thirds) drew 242 Yea to 177 Nay and FAILED. The homepage said "57.8%
// of the yea/nay votes cast were on the winning side" -- the larger count's share.
// The Nay side won, with 42.2%.
//
// Two parts, both against the repo's own data, no fabricated roll calls:
//   1. prevailingShare() (src/lib/motions.ts) on real roll calls, one per case:
//      simple majority, two thirds (suspension, veto override), three fifths
//      (cloture), ties, a failed vote with majority support, a procedural vote,
//      Present and Not Voting members, and results that name no side.
//   2. The built pages (dist/index.html, dist/congress/index.html): every share
//      sentence matches its roll's prevailing side and agrees with the row's own
//      Passed/Failed label, and no row without a roll call (voice vote, unanimous
//      consent) carries a share. On the front page (V5) the shares a story unit prints
//      are its party bars: each equals that party's Yes out of its Yes and No on the
//      unit's roll call, the party tag equals the two party majorities compared, and
//      no unit prints a share of the whole chamber.
//
// Run after `npm run build`: npm run test:vote-share
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { prevailingShare, resolvesMeasure } from "../src/lib/motions.ts";
import { partyBarLabel, partyShare, partyTag } from "../src/lib/v5/party.ts";

const here = dirname(fileURLToPath(import.meta.url));
const votesDir = join(here, "..", "..", "data", "votes");
const distDir = join(here, "..", "dist");

let failures = 0;
const fail = (msg) => { console.log(`FAIL: ${msg}`); failures++; };

const roll = (id) => {
  const p = join(votesDir, `${id}.json`);
  if (!existsSync(p)) return null;
  return JSON.parse(readFileSync(p, "utf8")).rollcall;
};

// --- 1. Real roll calls ------------------------------------------------------
// [case, roll id, expected side (null = no share), expected share, resolvesMeasure]
// Every number here is from the committed record; the comment gives the tally.
const CASES = [
  // Simple majority, passed. 220 Yea, 210 Nay, 1 Present.
  ["simple majority, passed", "h-118-1-0029", "yea", 51.2, true],
  // Two thirds, suspension, FAILED with more Yeas: the reported defect.
  // 242 Yea, 177 Nay, 1 Present, 11 Not Voting. Was published as 57.8%.
  ["two thirds (suspension), failed with more Yeas", "h-119-2-0345", "nay", 42.2, true],
  // The other live row with the same defect: 220 Yea, 202 Nay, failed.
  ["two thirds (suspension), failed with more Yeas", "h-119-2-0362", "nay", 47.9, true],
  // Two thirds, suspension, passed: 296 Yea, 126 Nay.
  ["two thirds (suspension), passed", "h-119-2-0346", "yea", 70.1, true],
  // Two thirds, House veto override, failed: 219 Yea, 200 Nay.
  ["two thirds (veto override, House), failed", "h-118-1-0149", "nay", 47.7, true],
  // Two thirds, Senate veto override, "Veto Sustained": 54 Yea, 45 Nay.
  ["two thirds (veto override, Senate), sustained", "s-118-2-0005", "nay", 45.5, true],
  // Three fifths, cloture rejected with more Yeas: 57 Yea, 42 Nay. Cloture
  // never resolves a measure, so it never reaches the activity list.
  ["three fifths (cloture), rejected with more Yeas", "s-118-1-0097", "nay", 42.4, false],
  // Cloture agreed to: 54 Yea, 43 Nay.
  ["cloture, agreed to", "s-118-1-0006", "yea", 55.7, false],
  // Failed with majority support on a passage question: S. 4072, 52 Yea, 46 Nay,
  // "Bill Defeated" (the threshold came from the Senate's own agreement, which
  // our record does not carry; the recorded result does).
  ["failed with majority support (passage)", "s-118-2-0142", "nay", 46.9, true],
  // Tie, House: 216 Yea, 216 Nay, amendment fails.
  ["tie, House, fails", "h-118-1-0311", "nay", 50.0, false],
  // Tie, Senate, the Vice President breaks it (not in the tally): 48-48 confirmed.
  ["tie, Senate, confirmed on the Vice President's vote", "s-118-1-0030", "yea", 50.0, false],
  // Tie on a veto override: 50-50, veto sustained.
  ["tie, veto override, sustained", "s-118-1-0167", "nay", 50.0, true],
  // Not Voting members do not count: 47 Yea, 46 Nay, 7 Not Voting, veto sustained.
  // The smaller count prevails.
  ["not voting excluded, smaller count prevails", "s-118-1-0242", "nay", 49.5, true],
  // Procedural: ordering the previous question, 211 Yea, 205 Nay. It has a
  // prevailing side but never resolves a measure.
  ["procedural (previous question)", "h-118-1-0021", "yea", 50.7, false],
  // No side in the result table: a point of order "Well Taken".
  ["result names no side (point of order)", "s-118-2-0132", null, null, false],
  // No Yea or Nay cast at all: a quorum call, 0-0 with every member Present.
  ["no yea/nay cast (call of the house)", "h-118-1-0520", null, null, false],
];

for (const [label, id, side, pct, resolves] of CASES) {
  const rc = roll(id);
  if (!rc) { fail(`${label}: ${id} is not in data/votes/`); continue; }
  const t = rc.totals ?? {};
  const got = prevailingShare(Number(t.yea ?? 0), Number(t.nay ?? 0), rc.result);
  const gotSide = got?.side ?? null;
  const gotPct = got?.sharePct ?? null;
  if (gotSide !== side || gotPct !== pct) {
    fail(`${label}: ${id} (${rc.result}, ${t.yea}-${t.nay}) -> ${gotSide} ${gotPct}, expected ${side} ${pct}`);
  }
  if (resolvesMeasure(rc.question) !== resolves) {
    fail(`${label}: ${id} resolvesMeasure("${rc.question}") is ${!resolves}, expected ${resolves}`);
  }
}

// Present votes are not in the denominator: roll 345 with Present counted would
// be 177 / 420 = 42.1, not 42.2.
{
  const rc = roll("h-119-2-0345");
  if (rc && Number(rc.totals?.present ?? 0) !== 1) fail("h-119-2-0345 no longer records 1 Present");
}

// --- 2. The built pages --------------------------------------------------------
const SHARE = /([0-9.]+)% of the yea\/nay votes cast were on the winning side[^<]*<a href="\/v\/([^"]+)"/;
const PAGES = ["index.html", join("congress", "index.html")];
let sentences = 0;
let rowsChecked = 0;
let frontUnits = 0;
let frontBars = 0;
let frontTags = 0;
const attr = (tag, n) => (new RegExp(`\\s${n}="([^"]*)"`).exec(tag) ?? [])[1] ?? null;
const hasAttr = (tag, n) => new RegExp(`\\s${n}(?=[\\s=>/])`).test(tag);
const plain = (s) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

// The front page (V5, IMPLEMENTATIONv5.md §2.4 G-05, §4.3): every story unit, from
// <article ... data-story ... data-story-id="..."> to </article>. The share sentence
// this gate was written for is gone from the page; what a unit prints about shares now
// is one bar per party, and each is held to the roll call's own per-party totals:
//   - a bar for Democrats and one for Republicans, each only when that party cast a
//     Yes or a No; its data-pct, data-yea, data-nay and printed label are partyShare()
//     (src/lib/v5/party.ts) recomputed from data/votes/<roll>.json;
//   - the tag ("Both parties", "Parties split") is partyTag() of the same roll call,
//     and is absent when that is null;
//   - no unit prints a share of the whole chamber: outside its party bars a unit
//     holds no percent at all. (A unit that carries AI-written text, data-ai-text, is
//     held only to the old sentence's absence there: an AI summary may quote a percent
//     from a bill, and v4 §6 has its own guards for that text.)
function checkFrontUnits(page, html) {
  for (const chunk of html.split(/(?=<article\b)/)) {
    if (!chunk.startsWith("<article")) continue;
    const open = chunk.slice(0, chunk.indexOf(">") + 1);
    if (!hasAttr(open, "data-story") || attr(open, "data-story-id") === null) continue;
    const end = chunk.indexOf("</article>");
    const unit = end < 0 ? chunk : chunk.slice(0, end);
    const id = attr(open, "data-story-id");
    const rollId = attr(open, "data-roll");
    const where = `dist/${page}: story ${id}`;
    frontUnits++;

    const bars = [...unit.matchAll(/<p\b[^>]*\sdata-party-bar="([^"]*)"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => ({
      tag: m[0].slice(0, m[0].indexOf(">") + 1),
      party: m[1],
      name: plain((m[2].match(/<span class="su-bar-party"[^>]*>([\s\S]*?)<\/span>/) ?? [])[1] ?? ""),
      pct: plain((m[2].match(/<span class="su-bar-pct[^"]*"[^>]*>([\s\S]*?)<\/span>/) ?? [])[1] ?? ""),
    }));
    const tags = [...unit.matchAll(/\sdata-party-tag="([^"]*)"/g)].map((m) => m[1]);

    const rest = unit.replace(/<p\b[^>]*\sdata-party-bar="[^"]*"[^>]*>[\s\S]*?<\/p>/g, " ");
    if (SHARE.test(unit) || /% of the (yea\/nay )?votes/i.test(plain(rest))) fail(`${where} prints a share of the votes cast`);
    else if (!/\sdata-ai-text(?=[\s=>])/.test(unit) && plain(rest).includes("%")) {
      fail(`${where} prints a percent outside its party bars`);
    }

    if (!rollId) {
      if (bars.length) fail(`${where}: ${bars.length} party bar(s) with no roll call`);
      if (tags.length) fail(`${where}: a party tag with no roll call`);
      continue;
    }
    const rc = roll(rollId);
    if (!rc) { fail(`${where}: shows ${rollId}, not in data/votes/`); continue; }

    const want = ["D", "R"].map((p) => partyShare(rc, p)).filter((s) => s !== null);
    if (bars.map((b) => b.party).join(",") !== want.map((s) => s.party).join(",")) {
      fail(`${where}: bars for [${bars.map((b) => b.party)}], ${rollId} has a Yes or No from [${want.map((s) => s.party)}]`);
      continue;
    }
    bars.forEach((b, i) => {
      const s = want[i];
      frontBars++;
      if (attr(b.tag, "data-pct") !== String(s.pct)) {
        fail(`${where}: ${b.party} bar ${attr(b.tag, "data-pct")}%, ${rollId} is ${s.yea} yes to ${s.nay} no: ${s.pct}%`);
      }
      if (attr(b.tag, "data-yea") !== String(s.yea) || attr(b.tag, "data-nay") !== String(s.nay)) {
        fail(`${where}: ${b.party} bar counts ${attr(b.tag, "data-yea")}-${attr(b.tag, "data-nay")}, ${rollId} has ${s.yea}-${s.nay}`);
      }
      if (`${b.name} ${b.pct}` !== partyBarLabel(s)) fail(`${where}: ${b.party} bar prints "${b.name} ${b.pct}", expected "${partyBarLabel(s)}"`);
    });

    const wantTag = partyTag(rc);
    if (tags.length > 1) fail(`${where}: ${tags.length} party tags`);
    if ((tags[0] ?? null) !== wantTag) fail(`${where}: tag ${JSON.stringify(tags[0] ?? null)}, ${rollId} gives ${JSON.stringify(wantTag)}`);
    if (tags.length) frontTags++;
  }
}

for (const page of PAGES) {
  const p = join(distDir, page);
  if (!existsSync(p)) { fail(`dist/${page} missing -- run npm run build first`); continue; }
  const html = readFileSync(p, "utf8").replace(/\s+/g, " ");
  if (page === "index.html") checkFrontUnits(page, html);
  // The old activity rows (<li class="cl-act">) and their share sentence. No page emits
  // such a row, so this scan checks nothing today. It is kept as it was: /congress
  // still renders the V4 feed stories in V5-WP1, and V5-WP2 retargets this scan to the
  // story rows of /congress.
  const items = html.split(/<li class="cl-act[ "]/).slice(1);
  for (const item of items) {
    const body = item.split("</li>")[0];
    const label = (body.match(/<span class="cl-outcome[^"]*"[^>]*>([^<]*)<\/span>/) ?? [])[1] ?? "";
    const m = body.match(SHARE);
    rowsChecked++;
    if (!/recorded vote/.test(label)) {
      // No roll call behind this row: became law, voice vote, unanimous consent,
      // placed on a calendar. No share may be shown.
      if (m) fail(`dist/${page}: "${label}" row carries a share sentence`);
      continue;
    }
    if (!m) continue; // the record did not say which side prevailed: no sentence
    sentences++;
    const [, pctText, id] = m;
    const rc = roll(id);
    if (!rc) { fail(`dist/${page}: share links to ${id}, not in data/votes/`); continue; }
    const got = prevailingShare(Number(rc.totals?.yea ?? 0), Number(rc.totals?.nay ?? 0), rc.result);
    if (!got) { fail(`dist/${page}: ${id} (${rc.result}) shows a share but names no side`); continue; }
    if (Number(pctText) !== got.sharePct) {
      fail(`dist/${page}: ${id} shows ${pctText}%, the prevailing (${got.side}) side holds ${got.sharePct}%`);
    }
    const want = label.startsWith("Failed") ? "nay" : label.startsWith("Passed") ? "yea" : null;
    if (got.side !== want) fail(`dist/${page}: ${id} row "${label}" but the record says ${got.side} prevailed`);
  }
}
console.log(
  `vote-share: ${CASES.length} real roll calls checked; ${rowsChecked} activity rows, ${sentences} share sentences on the built pages; ` +
  `front page: ${frontUnits} story unit(s), ${frontBars} party bar(s) and ${frontTags} party tag(s) match their roll calls`,
);

if (failures) {
  console.log(`\n${failures} failure(s).`);
  process.exit(1);
}
console.log("OK");
