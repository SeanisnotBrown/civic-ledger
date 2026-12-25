// Gate: test:outcomes (IMPLEMENTATIONv4.md §4.4, §8.7; WP-2).
//
// Asks four questions, all against the repo's own records, no invented roll call:
//   1. Is every recorded `result` in data/votes/ in the closed table of
//      src/lib/v4/outcome.ts? (A new string fails here until a person adds it.)
//   2. Does any roll call that the chamber recorded as NOT carried come out as
//      "passed"? In particular the rolls that failed with more Yeas than Nays (the
//      House Roll 345 defect): the outcome is read from the result, never the counts.
//   3. The prompt §13 regression set: simple majority, two-thirds, three-fifths, ties,
//      failed with majority support, procedural, cloture, Present, Not Voting, voice
//      votes, unanimous consent and different denominators, each on a real roll call
//      or bill action named below, with the outcome and T-2 / T-3 text it must get.
//   4. The built site: no "winning side" wording on any page; every story unit on the
//      front page (V5) prints its roll call's own Yes and No, the chamber's recorded
//      result, a threshold sentence only when the roll carries `requirement`, and the
//      "Needed:" marker exactly when the record states two-thirds or three-fifths.
//
// Run after `npm run build`: npm run test:outcomes
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { RESULT_DIRECTION, resultDirection, rollOutcome } from "../src/lib/v4/outcome.ts";
import { REQUIREMENT_WORDS, tallyLine, thresholdSentence } from "../src/lib/v4/requirements.ts";
import { resolvesMeasure } from "../src/lib/motions.ts";

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, "..", "..", "data");
const votesDir = join(dataDir, "votes");
const distDir = join(here, "..", "dist");

let failures = 0;
const fail = (msg) => { console.log(`FAIL: ${msg}`); failures++; };

const rolls = new Map();
for (const f of readdirSync(votesDir)) {
  if (!f.endsWith(".json")) continue;
  const rc = JSON.parse(readFileSync(join(votesDir, f), "utf8")).rollcall;
  rolls.set(rc.id, rc);
}

// --- 1. Every result is in the closed table ------------------------------------
const distinct = new Map();
for (const rc of rolls.values()) distinct.set(rc.result, (distinct.get(rc.result) ?? 0) + 1);
for (const [result, n] of distinct) {
  if (resultDirection(result) === null) {
    fail(`result "${result}" (${n} roll call(s)) is not in outcome.ts RESULT_DIRECTION`);
  }
}
const unused = Object.keys(RESULT_DIRECTION).filter((r) => !distinct.has(r));

// --- 2. No not-carried roll call comes out as passed ----------------------------
let notCarriedMoreYeas = 0;
let filled = 0;
for (const rc of rolls.values()) {
  const yea = Number(rc.totals?.yea ?? 0);
  const nay = Number(rc.totals?.nay ?? 0);
  const dir = resultDirection(rc.result);
  const out = rollOutcome(rc);
  if (dir === "not_carried" && yea > nay) notCarriedMoreYeas++;
  if (out?.kind === "passed" && dir !== "carried") fail(`${rc.id} (${rc.result}) marked passed`);
  if (out?.kind === "failed" && dir !== "not_carried") fail(`${rc.id} (${rc.result}) marked failed`);
  if ((out?.kind === "passed" || out?.kind === "failed") && !out.resolves_measure) {
    fail(`${rc.id}: a ${out.kind} mark on a question that does not resolve the measure`);
  }
  // A stored requirement must be one the sentences know, and must be the fraction
  // its own source text states.
  if (rc.requirement_source_text != null) filled++;
  if (rc.requirement != null) {
    if (!(rc.requirement in REQUIREMENT_WORDS)) fail(`${rc.id}: requirement "${rc.requirement}" has no words`);
    const src = rc.requirement_source_text ?? "";
    const ok = rc.chamber === "senate" ? src === rc.requirement : src.startsWith(`${rc.requirement} `);
    if (!ok) fail(`${rc.id}: requirement "${rc.requirement}" is not what its source says ("${src}")`);
  }
}

// --- 3. The regression set (prompt §13) ------------------------------------------
// Each `requirement` is what the roll's official XML (its own `source_url`) stated
// when read on 2026-12-17 by `python -m ingest.vote_requirements --roll <id>`: the
// House <vote-type> or the Senate <majority_requirement>, in brackets. Once the
// nightly fills data/votes/, the stored value must equal it.
const R = (req, src) => ({ req, src });
const CASES = [
  // [case, roll id, requirement as read, expected mark, expected T-3, expected T-2]
  ["simple majority, passed", "h-119-2-0364", R(null, "YEA-AND-NAY"), "passed", null,
    "218 Yes · 205 No · 9 Not voting"],
  ["simple majority, passed, 1 Present", "h-118-1-0029", R(null, "YEA-AND-NAY"), "passed", null,
    "220 Yes · 210 No · 1 Present · 3 Not voting"],
  ["two-thirds (suspension), failed with more Yeas: the reported defect", "h-119-2-0345",
    R("2/3", "2/3 YEA-AND-NAY"), "failed",
    "More voted Yes than No, but this vote needed two-thirds and fell short.",
    "242 Yes · 177 No · 1 Present · 11 Not voting"],
  ["two-thirds (suspension), failed with more Yeas", "h-119-2-0362",
    R("2/3", "2/3 YEA-AND-NAY"), "failed",
    "More voted Yes than No, but this vote needed two-thirds and fell short.", null],
  ["two-thirds (suspension), passed", "h-119-2-0346", R("2/3", "2/3 YEA-AND-NAY"), "passed",
    "This vote needed two-thirds.", null],
  ["two-thirds (House veto override), failed with more Yeas", "h-118-1-0149",
    R("2/3", "2/3 YEA-AND-NAY"), "failed",
    "More voted Yes than No, but this vote needed two-thirds and fell short.", null],
  ["two-thirds (Senate veto override), sustained with more Yeas", "s-118-2-0005",
    R("2/3", "2/3"), "decided",
    "More voted Yes than No, but this vote needed two-thirds and fell short.", null],
  ["three-fifths (cloture), rejected with more Yeas", "s-118-1-0097", R("3/5", "3/5"), "decided",
    "More voted Yes than No, but this vote needed three-fifths and fell short.", null],
  ["cloture on a nomination, simple majority, agreed to", "s-118-1-0006", R("1/2", "1/2"), "decided",
    "This vote needed a simple majority.", null],
  ["different denominator: a passage vote held to three-fifths, defeated 52-46", "s-118-2-0142",
    R("3/5", "3/5"), "failed",
    "More voted Yes than No, but this vote needed three-fifths and fell short.", null],
  ["tie, House amendment, fails", "h-118-1-0311", R(null, "RECORDED VOTE"), "decided", null,
    "216 Yes · 216 No · 7 Not voting"],
  ["tie, Senate nomination, confirmed (the tally holds no tie-breaking vote)", "s-118-1-0030",
    R("1/2", "1/2"), "passed", "This vote needed a simple majority.", null],
  ["tie, Senate cloture on a nomination, agreed to", "s-118-1-0168", R("1/2", "1/2"), "decided",
    "This vote needed a simple majority.", null],
  ["tie, veto override, sustained", "s-118-1-0167", R("2/3", "2/3"), "decided",
    "This vote needed two-thirds.", null],
  ["Not Voting excluded: 47-46 with 7 not voting, veto sustained", "s-118-1-0242",
    R("2/3", "2/3"), "decided",
    "More voted Yes than No, but this vote needed two-thirds and fell short.",
    "47 Yes · 46 No · 7 Not voting"],
  ["procedural (previous question), agreed to", "h-118-1-0021", R(null, "YEA-AND-NAY"), "decided",
    null, null],
  ["point of order, with a Present vote", "s-118-2-0132", R("1/2", "1/2"), "decided",
    "This vote needed a simple majority.", "51 Yes · 48 No · 1 Present"],
  ["Present only: a quorum call recorded as Passed", "h-118-1-0520", R(null, "QUORUM"), "decided",
    null, "0 Yes · 0 No · 432 Present · 1 Not voting"],
  ["nomination: cloture on Philip Axt, agreed to", "s-119-2-0309", R("1/2", "1/2"), "decided",
    "This vote needed a simple majority.", null],
];

for (const [label, id, read, mark, t3, t2] of CASES) {
  const rc = rolls.get(id);
  if (!rc) { fail(`${label}: ${id} is not in data/votes/`); continue; }
  if (rc.requirement_source_text != null &&
      (rc.requirement_source_text !== read.src || (rc.requirement ?? null) !== read.req)) {
    fail(`${label}: ${id} stores ${rc.requirement} ("${rc.requirement_source_text}"), read ${read.req} ("${read.src}")`);
  }
  const withReq = { ...rc, requirement: read.req };
  const got = rollOutcome(withReq)?.kind ?? null;
  if (got !== mark) fail(`${label}: ${id} (${rc.result}) mark ${got}, expected ${mark}`);
  const s = thresholdSentence(withReq);
  if (s !== t3) fail(`${label}: ${id} T-3 ${JSON.stringify(s)}, expected ${JSON.stringify(t3)}`);
  if (t2 !== null) {
    const line = tallyLine(rc.totals);
    if (line !== t2) fail(`${label}: ${id} T-2 "${line}", expected "${t2}"`);
  }
}

// Voice votes and unanimous consent: no roll call, so nothing to attach. The same
// join lib/data.ts uses (same bill, same day, a question that resolves the measure)
// must find nothing for these real actions.
const NO_ROLL = [
  ["voice vote (House, suspension)", "s1157-119", "2026-11-30", "2026-11"],
  ["unanimous consent (Senate resolution)", "sres972-119", "2026-11-30", "2026-11"],
];
for (const [label, billId, date, month] of NO_ROLL) {
  const ev = JSON.parse(readFileSync(join(dataDir, "events", `${month}.json`), "utf8")).events
    .find((e) => e.bill_id === billId && e.date === date && /voice vote|unanimous consent/i.test(e.text ?? ""));
  if (!ev) { fail(`${label}: no ${billId} action on ${date} in data/events/${month}.json`); continue; }
  const joined = [...rolls.values()].filter(
    (rc) => rc.bill_id === billId && rc.date.slice(0, 10) === date && resolvesMeasure(rc.question),
  );
  if (joined.length) fail(`${label}: ${billId} on ${date} joins roll(s) ${joined.map((r) => r.id)}`);
}

// --- 4. The built pages ---------------------------------------------------------
let htmlFiles = 0;
let marginLines = 0;
let thresholdLines = 0;
let frontUnits = 0;
let frontPlates = 0;
let frontThresholds = 0;
let frontMarkers = 0;

/** An attribute's value on an opening tag, or null. */
const attr = (tag, n) => (new RegExp(`\\s${n}="([^"]*)"`).exec(tag) ?? [])[1] ?? null;
/** True when an opening tag carries the attribute, with or without a value. */
const hasAttr = (tag, n) => new RegExp(`\\s${n}(?=[\\s=>/])`).test(tag);
const ENTITY = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
/** The text the pattern's first group captures (any tags inside it dropped, entities
 *  decoded, spaces collapsed), or null when the pattern is not there. */
const textOf = (html, re) => {
  const m = re.exec(html);
  if (!m) return null;
  return m[1].replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot|#39);/g, (e) => ENTITY[e]).replace(/\s+/g, " ").trim();
};

// What a vote needed, for the "Needed:" marker: the rule of src/lib/v5/front.ts
// requirementOf(), restated here because that module cannot be loaded by Node (its
// imports carry no file extension). First the roll call's own `requirement` when it is
// two-thirds or three-fifths. When the roll call carries none at all, the bill's own
// action line for this roll call (tied by the record's rollcall_id, never by matching
// numbers) when that line says "(2/3 required)" or "(3/5 required)".
const STATED_REQUIREMENT = /\((2\/3|3\/5) required\)/;
const billCache = new Map();
const readBill = (id) => {
  if (!billCache.has(id)) {
    const p = join(dataDir, "bills", `${id}.json`);
    billCache.set(id, existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null);
  }
  return billCache.get(id);
};
function requirementOf(rc) {
  const own = rc.requirement ?? null;
  if (own === "2/3" || own === "3/5") return own;
  if (own) return null; // the record says something else ("1/2"): no marker
  const bill = rc.bill_id ? readBill(rc.bill_id) : null;
  for (const a of bill?.actions ?? []) {
    if (a.rollcall_id !== rc.id) continue;
    const m = STATED_REQUIREMENT.exec(a.text ?? "");
    if (m) return m[1];
  }
  return null;
}

// Does the record hold a became-law or veto line for this bill on this day? The same
// two tests src/lib/v4/feed.ts actionClass() applies, on data/events/<month>.json.
const eventsCache = new Map();
function billActionOn(billId, day, kind) {
  if (!billId || !/^\d{4}-\d{2}-\d{2}$/.test(day ?? "")) return false;
  const month = day.slice(0, 7);
  if (!eventsCache.has(month)) {
    const p = join(dataDir, "events", `${month}.json`);
    eventsCache.set(month, existsSync(p) ? JSON.parse(readFileSync(p, "utf8")).events : []);
  }
  return eventsCache.get(month).some((e) => e.bill_id === billId && e.date === day && (
    kind === "became_law"
      ? e.type === "BecameLaw" || /^Became Public Law/i.test(e.text ?? "")
      : /^Vetoed by President/i.test(e.text ?? "")));
}

if (!existsSync(distDir)) {
  fail("dist/ missing -- run npm run build first");
} else {
  const walk = (dir) => {
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (ent.name.endsWith(".html")) {
        htmlFiles++;
        if (/winning side/i.test(readFileSync(p, "utf8"))) fail(`dist: "winning side" in ${p.slice(distDir.length + 1)}`);
      }
    }
  };
  walk(distDir);

  // The front page (V5, IMPLEMENTATIONv5.md §2.4 G-04, §4.4): every story unit. A unit
  // is <article ... data-story ... data-story-id="..."> to </article>; its numbers sit
  // on [data-plate]. For each unit that shows a roll call (data-roll):
  //   - data-yea / data-nay and the printed numerals are that roll's totals;
  //   - the outcome label is the chamber's recorded result (rollOutcome), or, for a law
  //     or a veto (data-outcome-source="bill"), the bill's own action that day;
  //   - the threshold sentence is thresholdSentence(rc), under the agreement rule the
  //     old activity rows had (a passage or failure story only when the recorded
  //     direction agrees), and never beside a law or a veto;
  //   - the "Needed:" marker is there exactly when the record states two-thirds or
  //     three-fifths (requirementOf below).
  // A unit with no roll call has no numerals, no threshold and no marker, and says so.
  {
    const page = "index.html";
    const p = join(distDir, page);
    if (existsSync(p)) {
      const html = readFileSync(p, "utf8").replace(/\s+/g, " ");
      for (const chunk of html.split(/(?=<article\b)/)) {
        if (!chunk.startsWith("<article")) continue;
        const open = chunk.slice(0, chunk.indexOf(">") + 1);
        if (!hasAttr(open, "data-story") || attr(open, "data-story-id") === null) continue;
        const end = chunk.indexOf("</article>");
        const unit = end < 0 ? chunk : chunk.slice(0, end);
        const id = attr(open, "data-story-id");
        const kind = attr(open, "data-story-kind");
        const day = attr(open, "data-date");
        const rollId = attr(open, "data-roll");
        const where = `dist/${page}: story ${id}`;
        frontUnits++;

        const plate = (unit.match(/<div\b[^>]*\sdata-plate(?=[\s=>])[^>]*>/) ?? [])[0] ?? null;
        if (!plate) { fail(`${where} has no plate`); continue; }
        const source = attr(plate, "data-outcome-source");
        const label = textOf(unit, /<span class="ui-outcome-label"[^>]*>([^<]*)<\/span>/);
        const yeaText = textOf(unit, /<span\b[^>]*\sdata-plate-yea(?=[\s=>])[^>]*>([^<]*)<\/span>/);
        const nayText = textOf(unit, /<span\b[^>]*\sdata-plate-nay(?=[\s=>])[^>]*>([^<]*)<\/span>/);
        const shown = textOf(unit, /<p\b[^>]*\sdata-threshold(?=[\s=>])[^>]*>([\s\S]*?)<\/p>/);
        const marker = textOf(unit, /<p\b[^>]*\sdata-requirement(?=[\s=>])[^>]*>([\s\S]*?)<\/p>/);
        const noRoll = /\sdata-no-roll(?=[\s=>])/.test(unit);

        if (source !== "roll" && source !== "bill") fail(`${where}: data-outcome-source "${source}"`);
        if (source === "bill") {
          // A law or a veto: the label is the bill's own action, and the record holds
          // that action line for this bill on this day.
          const want = { became_law: "Became law", vetoed: "Vetoed" }[kind] ?? null;
          if (want === null) fail(`${where}: a "${kind}" story takes its label from the bill`);
          else if (label !== want) fail(`${where}: label "${label}", expected "${want}"`);
          const billId = (/^\d{4}-\d{2}-\d{2}--b-(.+)$/.exec(id ?? "") ?? [])[1] ?? null;
          if (want !== null && !billActionOn(billId, day, kind)) {
            fail(`${where}: no ${kind === "became_law" ? "became-law" : "veto"} line for ${billId} on ${day} in data/events/`);
          }
        }

        if (!rollId) {
          if (source !== "bill") fail(`${where}: no roll call, but the label is a roll call's`);
          if (attr(plate, "data-yea") !== null || attr(plate, "data-nay") !== null || yeaText !== null || nayText !== null) {
            fail(`${where}: numerals with no roll call`);
          }
          if (!noRoll) fail(`${where}: no roll call and no "no recorded vote" line`);
          if (shown !== null) fail(`${where}: a threshold sentence with no roll call`);
          if (marker !== null) fail(`${where}: a requirement marker with no roll call`);
          continue;
        }
        const rc = rolls.get(rollId);
        if (!rc) { fail(`${where}: shows ${rollId}, not in data/votes/`); continue; }
        frontPlates++;
        if (noRoll) fail(`${where}: shows ${rollId} and says there is no roll call`);
        const yea = String(Number(rc.totals?.yea ?? 0));
        const nay = String(Number(rc.totals?.nay ?? 0));
        if (attr(plate, "data-yea") !== yea || attr(plate, "data-nay") !== nay) {
          fail(`${where}: plate ${attr(plate, "data-yea")}-${attr(plate, "data-nay")}, ${rollId} is ${yea}-${nay}`);
        }
        if (yeaText !== yea || nayText !== nay) fail(`${where}: prints ${yeaText}-${nayText}, ${rollId} is ${yea}-${nay}`);

        if (source === "roll") {
          const want = rollOutcome(rc)?.label ?? null;
          if (want === null || label !== want) fail(`${where}: label "${label}", ${rollId} recorded "${rc.result}"`);
        }

        let wantThreshold = null;
        if (source === "roll") {
          const dir = resultDirection(rc.result);
          const agrees = kind === "roll_passed" ? dir === "carried" : kind === "roll_failed" ? dir === "not_carried" : true;
          if (agrees) wantThreshold = thresholdSentence(rc);
        }
        if (shown !== wantThreshold) fail(`${where}: ${rollId} threshold ${JSON.stringify(shown)}, expected ${JSON.stringify(wantThreshold)}`);
        if (shown) frontThresholds++;

        // Printed only where it explains the result: a roll-call story whose vote did
        // not carry although more voted Yes than No.
        const fellShort = source === "roll" && resultDirection(rc.result) === "not_carried"
          && Number(rc.totals?.yea ?? 0) > Number(rc.totals?.nay ?? 0);
        const req = fellShort ? requirementOf(rc) : null;
        const wantMarker = req ? `Needed: ${REQUIREMENT_WORDS[req]}` : null;
        if (marker !== wantMarker) fail(`${where}: ${rollId} requirement marker ${JSON.stringify(marker)}, expected ${JSON.stringify(wantMarker)}`);
        if (marker) frontMarkers++;
      }
    }
  }

  // The old activity rows (<li class="cl-act">). No page emits such a row, so this scan
  // checks nothing today. It is kept as it was: /congress still renders the V4 feed
  // stories in V5-WP1, and V5-WP2 retargets this scan to the story rows of /congress.
  for (const page of ["index.html", join("congress", "index.html")]) {
    const p = join(distDir, page);
    if (!existsSync(p)) continue;
    const html = readFileSync(p, "utf8").replace(/\s+/g, " ");
    for (const item of html.split(/<li class="cl-act[ "]/).slice(1)) {
      const body = item.split("</li>")[0];
      const label = (body.match(/<span class="cl-outcome[^"]*"[^>]*>([^<]*)<\/span>/) ?? [])[1] ?? "";
      const m = body.match(/<p class="cl-act-margin"[^>]*data-roll="([^"]+)"/);
      if (!/recorded vote/.test(label)) {
        if (m) fail(`dist/${page}: "${label}" row (no roll call) carries a tally line`);
        continue;
      }
      if (!m) { fail(`dist/${page}: "${label}" row has no tally line`); continue; }
      marginLines++;
      const rc = rolls.get(m[1]);
      if (!rc) { fail(`dist/${page}: tally links ${m[1]}, not in data/votes/`); continue; }
      const tally = (body.match(/<span[^>]*data-tally[^>]*>([^<]*)<\/span>/) ?? [])[1] ?? "";
      if (tally.trim() !== tallyLine(rc.totals)) fail(`dist/${page}: ${rc.id} tally "${tally}"`);
      const shown = (body.match(/<span data-threshold>([^<]*)<\/span>/) ?? [])[1] ?? null;
      const agrees = resultDirection(rc.result) === (label.startsWith("Passed") ? "carried" : "not_carried");
      const want = agrees ? thresholdSentence(rc) : null;
      if (shown !== want) fail(`dist/${page}: ${rc.id} threshold ${JSON.stringify(shown)}, expected ${JSON.stringify(want)}`);
      if (shown) thresholdLines++;
    }
  }
}

console.log(
  `test:outcomes: ${distinct.size} distinct results, all mapped${unused.length ? ` (${unused.length} table row(s) unused: ${unused.join(", ")})` : ""}; ` +
  `${rolls.size} roll calls, ${notCarriedMoreYeas} not carried with more Yeas than Nays, none marked passed; ` +
  `${filled} carry the requirement source; ${CASES.length + NO_ROLL.length} regression cases; ` +
  `${htmlFiles} built pages without "winning side"; ${marginLines} roll-call lines, ${thresholdLines} with a threshold sentence; ` +
  `front page: ${frontUnits} story unit(s), ${frontPlates} with a roll call's tally, ${frontThresholds} with a threshold sentence, ${frontMarkers} with a requirement marker`,
);
if (failures) {
  console.log(`\n${failures} failure(s).`);
  process.exit(1);
}
console.log("OK");
