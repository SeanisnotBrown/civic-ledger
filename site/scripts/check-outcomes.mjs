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
//   4. The built site: no "winning side" wording on any page; every roll-call line on
//      the activity lists prints the roll's own tally, and a threshold sentence only
//      when the roll carries `requirement`.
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
  `${htmlFiles} built pages without "winning side"; ${marginLines} roll-call lines, ${thresholdLines} with a threshold sentence`,
);
if (failures) {
  console.log(`\n${failures} failure(s).`);
  process.exit(1);
}
console.log("OK");
