// npm run test:schedule  (IMPLEMENTATIONv4.md §3.3, §8.7; WP-5). Run after `npm run build`.
//
// The schedule must never show more than its sources say. This check holds three things:
//
//   1. The data (data/schedule/*.json): every item has a source URL, a publisher, a fetch
//      date and one of the five statuses, and each status is the §3.3 mapping of the
//      source's own words: the House weekly list is Expected with no day or time;
//      congress.gov Scheduled/Rescheduled is Confirmed (Rescheduled noted),
//      Postponed/Canceled stay as such; a Senate hearings.xml item (no status field) is
//      Tentative; a Senate non-session period is Tentative. No Senate floor item exists.
//   2. The built pages (dist/index.html section E, dist/congress/upcoming/index.html):
//      every rendered item carries its status label, its source link and its fetch date,
//      and the label matches the data; an Expected House item prints no day or time; the
//      Senate floor view is the truthful empty state in every view; the full page lists
//      every item; no relative word ("Today", "This week" ...) is printed by the build;
//      a schedule older than 36 hours at build time shows the stale line.
//   3. A self-test: a set of deliberately wrong items must each fail check 1, so the check
//      is known to bite. The set lives only in this file and is never published.
//
// With no data/schedule/latest.json the pages must show the §3.2 E empty state with the
// official links, and nothing else is checked.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE = fileURLToPath(new URL("..", import.meta.url));
const DATA = path.join(SITE, "..", "data", "schedule");
const DIST = path.join(SITE, "dist");
const STALE_HOURS = 36;

const STATUSES = new Set(["confirmed", "expected", "tentative", "postponed", "canceled"]);
const LABEL = { confirmed: "Confirmed", expected: "Expected", tentative: "Tentative", postponed: "Postponed", canceled: "Canceled" };
// §3.3: congress.gov meetingStatus -> [status, note]
const COMMITTEE = {
  Scheduled: ["confirmed", null],
  Rescheduled: ["confirmed", "Rescheduled"],
  Postponed: ["postponed", null],
  Canceled: ["canceled", null],
  Cancelled: ["canceled", null],
};
const PUB = {
  clerk: "Clerk of the House",
  senate: "U.S. Senate",
  loc: "Library of Congress (congress.gov)",
};
const RELATIVE = ["Today", "Tomorrow", "This week", "Next week", "Yesterday", "Last week"];

/** Problems with one item under the §3.3 mapping; [] when it holds. */
export function itemProblems(item) {
  const p = [];
  const id = item?.id ?? "(no id)";
  if (!item?.id) p.push("no id");
  if (!/^https:\/\//.test(item?.source_url ?? "")) p.push("no https source_url");
  if (!item?.source_publisher) p.push("no source_publisher");
  if (Number.isNaN(Date.parse(item?.fetched_at ?? ""))) p.push("no fetched_at");
  if (!STATUSES.has(item?.status)) p.push(`status "${item?.status}" is not one of the five`);
  if (!item?.status_source_text) p.push("no status_source_text");
  if (!item?.title_official) p.push("no title_official");
  if (item?.chamber === "senate" && item?.kind === "floor") p.push("a Senate floor item: no source for one exists");
  if (item?.kind === "floor") {
    if (item.chamber !== "house") p.push("floor item not from the House list");
    if (item.status !== "expected") p.push(`House list item is ${item.status}, must be expected`);
    if (item.starts_at !== null) p.push("House list item carries a day or time the source does not give");
    if (item.source_publisher !== PUB.clerk) p.push("House list item not attributed to the Clerk");
  } else if (item?.kind === "committee") {
    if (item.source_publisher === PUB.loc) {
      const m = COMMITTEE[item.status_source_text];
      if (!m) p.push(`congress.gov status "${item.status_source_text}" is outside the table`);
      else {
        if (item.status !== m[0]) p.push(`congress.gov "${item.status_source_text}" shown as ${item.status}, must be ${m[0]}`);
        if ((item.status_note ?? null) !== m[1]) p.push(`status_note must be ${m[1]}`);
      }
    } else if (item.source_publisher === PUB.senate) {
      if (item.chamber !== "senate") p.push("a Senate hearings item outside the Senate");
      if (item.status !== "tentative") p.push(`Senate hearings.xml item (no status field) shown as ${item.status}, must be tentative`);
    } else {
      p.push(`committee item from an unknown publisher "${item.source_publisher}"`);
    }
  } else if (item?.kind === "non_session") {
    if (item.chamber !== "senate" || item.source_publisher !== PUB.senate) p.push("non-session period not from the Senate schedule");
    if (item.status !== "tentative") p.push(`non-session period shown as ${item.status}, must be tentative`);
    if (!item.ends_on) p.push("non-session period with no end date");
  } else {
    p.push(`unknown kind "${item?.kind}"`);
  }
  return p.map((m) => `${id}: ${m}`);
}

// ---- 3. self-test: each of these must fail ----
const GOOD = {
  id: "x", chamber: "house", kind: "floor", title_official: "T", bill_ids: [], committee: null,
  starts_at: null, status: "expected", status_source_text: "May be considered this week",
  source_url: "https://docs.house.gov/floor/", source_publisher: PUB.clerk,
  fetched_at: "2026-12-17T21:00:00+00:00", week_of: "2026-12-14",
};
const BAD = [
  { ...GOOD, status: "confirmed" },
  { ...GOOD, starts_at: "2026-12-17T10:00:00-05:00" },
  { ...GOOD, source_url: "" },
  { ...GOOD, fetched_at: "" },
  { ...GOOD, chamber: "senate" },
  { ...GOOD, kind: "committee", source_publisher: PUB.loc, status_source_text: "Postponed", status: "confirmed" },
  { ...GOOD, kind: "committee", source_publisher: PUB.loc, status_source_text: "Rescheduled", status: "confirmed" },
  { ...GOOD, kind: "committee", source_publisher: PUB.loc, status_source_text: "Tentative", status: "tentative" },
  { ...GOOD, kind: "committee", chamber: "senate", source_publisher: PUB.senate, status_source_text: "x", status: "confirmed" },
  { ...GOOD, kind: "non_session", chamber: "senate", source_publisher: PUB.senate, status: "confirmed", ends_on: "2026-12-31" },
  { ...GOOD, status: "live" },
];

let failures = 0;
const fail = (msg) => { console.log(`FAIL: ${msg}`); failures++; };

if (itemProblems(GOOD).length) fail(`self-test: a valid item was rejected: ${itemProblems(GOOD).join("; ")}`);
BAD.forEach((b, i) => { if (itemProblems(b).length === 0) fail(`self-test: wrong item ${i} was not caught`); });

// ---- the pages ----
const read = (rel) => {
  const f = path.join(DIST, rel);
  if (!fs.existsSync(f)) { fail(`dist/${rel} is missing (run npm run build first)`); return ""; }
  return fs.readFileSync(f, "utf-8");
};
const home = read("index.html");
const upcoming = read(path.join("congress", "upcoming", "index.html"));
const sectionE = (() => {
  const start = home.indexOf('data-home-section="E"');
  if (start < 0) return "";
  const end = home.indexOf("data-home-section=", start + 25);
  return home.slice(start, end < 0 ? undefined : end);
})();
if (!sectionE) fail('homepage has no section E (data-home-section="E")');

const latestFile = path.join(DATA, "latest.json");
let checkedItems = 0;
let renderedRows = 0;

if (!fs.existsSync(latestFile)) {
  for (const [name, html] of [["/", sectionE], ["/congress/upcoming", upcoming]]) {
    if (!html.includes('data-schedule-empty="no-schedule"')) fail(`${name}: no schedule data, but the empty state is missing`);
    for (const href of ["https://docs.house.gov/floor/", "https://www.senate.gov/legislative/floor_activity_pail.htm"]) {
      if (!html.includes(`href="${href}"`)) fail(`${name}: empty state lacks the official link ${href}`);
    }
  }
} else {
  // ---- 1. the data ----
  const files = fs.readdirSync(DATA).filter((f) => f.endsWith(".json"));
  let latest = null;
  for (const f of files) {
    const doc = JSON.parse(fs.readFileSync(path.join(DATA, f), "utf-8"));
    if (f === "latest.json") latest = doc;
    if (!Array.isArray(doc.items)) { fail(`data/schedule/${f}: no items array`); continue; }
    if (Number.isNaN(Date.parse(doc.fetched_at ?? ""))) fail(`data/schedule/${f}: no fetched_at`);
    for (const item of doc.items) {
      checkedItems++;
      for (const m of itemProblems(item)) fail(`data/schedule/${f}: ${m}`);
    }
  }
  const byId = new Map(latest.items.map((i) => [i.id, i]));

  // ---- 2. the built pages ----
  for (const [name, html, full] of [["/", sectionE, false], ["/congress/upcoming", upcoming, true]]) {
    const rows = html.split(/<li\b/).slice(1).filter((chunk) => /^[^>]*data-schedule-item=/.test(chunk));
    const seen = new Set();
    for (const raw of rows) {
      renderedRows++;
      const row = raw.slice(0, raw.indexOf("</li>"));
      const id = row.match(/data-schedule-item="([^"]+)"/)?.[1];
      const item = byId.get(id);
      if (!item) { fail(`${name}: rendered item ${id} is not in data/schedule/latest.json`); continue; }
      seen.add(id);
      const label = row.match(/class="ui-outcome-label"[^>]*>([^<]*)</)?.[1];
      if (label !== LABEL[item.status]) fail(`${name}: ${id} shows "${label}", data says ${item.status}`);
      const src = row.match(/<a [^>]*href="([^"]+)"[^>]*data-schedule-source/)?.[1] ?? row.match(/data-schedule-source[^>]*href="([^"]+)"/)?.[1];
      if (src?.replaceAll("&amp;", "&") !== item.source_url) fail(`${name}: ${id} source link ${src} != ${item.source_url}`);
      const fetched = row.match(/data-schedule-fetched="([^"]+)"/)?.[1];
      if (fetched !== item.fetched_at) fail(`${name}: ${id} has no fetch date beside it`);
      if (!/>read [A-Z][a-z]{2} \d{1,2}</.test(row)) fail(`${name}: ${id} does not print its read date`);
      if (item.kind === "floor") {
        const meta = row.slice(0, row.indexOf("sch-item-title"));
        if (/\b\d{1,2}:\d{2} [ap]\.m\./.test(meta)) fail(`${name}: Expected House item ${id} prints a time`);
        if (/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun), /.test(meta)) fail(`${name}: Expected House item ${id} prints a day`);
      }
      if (item.status === "postponed" || item.status === "canceled") {
        if (!/<s>/.test(row)) fail(`${name}: ${id} is ${item.status} but not struck through`);
      }
    }
    if (full) {
      for (const id of byId.keys()) if (!seen.has(id)) fail(`${name}: item ${id} is in the data but not on the full page`);
    }
    const views = (html.match(/data-schedule-view="/g) ?? []).length;
    const senateEmpty = (html.match(/data-schedule-empty="senate-floor"/g) ?? []).length;
    if (views === 0) fail(`${name}: no schedule views rendered`);
    if (senateEmpty !== views) fail(`${name}: Senate floor empty state in ${senateEmpty} of ${views} views`);
    for (const m of html.matchAll(/data-schedule-label[^>]*>([^<]*)</g)) {
      const text = m[1].trim();
      if (RELATIVE.some((w) => text.startsWith(w))) fail(`${name}: the build printed the relative label "${text}"`);
    }
    // Stale at build time: the line must be visible.
    const builtAt = fs.statSync(path.join(DIST, name === "/" ? "index.html" : path.join("congress", "upcoming", "index.html"))).mtimeMs;
    const age = (builtAt - Date.parse(latest.fetched_at)) / 3600_000;
    const staleTag = html.match(/<p[^>]*data-schedule-stale[^>]*>/)?.[0] ?? "";
    if (!staleTag) fail(`${name}: no stale line rendered`);
    else if (age > STALE_HOURS && /\shidden(\s|>|=)/.test(staleTag)) fail(`${name}: schedule read ${age.toFixed(0)} h before the build, stale line hidden`);
  }
}

if (failures) {
  console.log(`test:schedule FAILED: ${failures} problem(s).`);
  process.exit(1);
}
console.log(
  fs.existsSync(latestFile)
    ? `test:schedule OK: ${checkedItems} item(s) across data/schedule/ follow the §3.3 mapping with source, status and fetch date; ${renderedRows} rendered row(s) on / and /congress/upcoming match; Senate floor shows its empty state in every view; self-test caught ${BAD.length} of ${BAD.length} wrong items.`
    : `test:schedule OK: no schedule ingested; both pages show the empty state with the official links; self-test caught ${BAD.length} of ${BAD.length} wrong items.`,
);
