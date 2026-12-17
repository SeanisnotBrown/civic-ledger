#!/usr/bin/env node
// npm run test:p10-contract  (P10 increment (a); IMPLEMENTATIONv3.md §2 ruling 11)
//
// Phase 10 changes presentation only: no existing route, anchor, query parameter, or
// feed may disappear. This compares the build in site/dist with a baseline captured
// ONCE from the untouched build (docs/design/p10/contract-baseline.json) and fails when
// anything in the baseline is missing. Additions are allowed.
//
//   node scripts/check-p10-contract.mjs                 check site/dist
//   node scripts/check-p10-contract.mjs --dist <dir>    check another build folder
//   node scripts/check-p10-contract.mjs --write         (re)write the baseline from site/dist
//
// What the baseline holds:
//   - static_routes: every route whose source file has no [param] (pages and endpoints);
//   - page_types: one representative instance per page type (each static page, and each
//     [param] page type, its instance derived as site/e2e/fixtures.ts derives it) and the
//     anchor ids on it. Ids generated per record are EXCLUDED by EXCLUDED_ID (below):
//     they change with the data, not with the design;
//   - feeds: every feed and data-endpoint path pattern, its representative instance, and
//     how many files matched it (a drop in that count fails);
//   - query_params: the parameters /federal and /compare read from the URL.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { derivePages } from "./p10-shoot.mjs";

const SITE = fileURLToPath(new URL("..", import.meta.url));
const SRC_PAGES = path.join(SITE, "src", "pages");
const BASELINE = path.join(SITE, "..", "docs", "design", "p10", "contract-baseline.json");

// Per-record ids: a member's bioguide id (the /federal row anchors, e.g. A000055), a
// Mississippi member id, and any id that carries a digit run of 3 or more (vote,
// bill, and date-keyed ids). Stated here so the baseline never pins data.
const EXCLUDED_ID = /^(?:[A-Z]\d{6}|ms-[a-z0-9-]+|.*\d{3,}.*)$/;
const EXCLUDED_ID_TEXT =
  "bioguide-style ids (one capital letter and six digits), ids starting 'ms-', and any id containing a run of three or more digits";

// Feed and data-endpoint patterns (their sources are the *.xml.ts / *.json.ts endpoints).
const FEED_RE = /\.(xml|json)$/;

function args() {
  const a = process.argv.slice(2);
  const i = a.indexOf("--dist");
  return { write: a.includes("--write"), dist: path.resolve(SITE, i >= 0 ? a[i + 1] : "dist") };
}

/** Every route file under src/pages, as a route pattern ("/m/[member]/[page]"). */
function routePatterns() {
  const out = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      if (!/\.(astro|ts|md)$/.test(e.name) || e.name.startsWith("_")) continue;
      let r = "/" + path.relative(SRC_PAGES, p).split(path.sep).join("/");
      r = r.replace(/\.(astro|md)$/, "").replace(/\.ts$/, "");
      r = r.replace(/\/index$/, "") || "/";
      out.push(r);
    }
  };
  walk(SRC_PAGES);
  return out.sort();
}

/** The dist file that serves a concrete route path. */
function distFile(dist, route) {
  const clean = route.split("?")[0];
  if (FEED_RE.test(clean)) return path.join(dist, clean);
  if (clean === "/") return path.join(dist, "index.html");
  if (clean === "/404") return path.join(dist, "404.html");
  return path.join(dist, clean, "index.html");
}

function idsIn(file) {
  const html = fs.readFileSync(file, "utf-8");
  const ids = new Set();
  for (const m of html.matchAll(/\sid="([^"]+)"/g)) if (!EXCLUDED_ID.test(m[1])) ids.add(m[1]);
  return [...ids].sort();
}

/** Count the dist files matching a [param] pattern ("/m/[member]/feed.xml"). */
function countMatching(dist, pattern) {
  const parts = pattern.split("/").filter(Boolean);
  let n = 0;
  const walk = (dir, i) => {
    if (i === parts.length - 1) {
      const last = parts[i];
      if (last.includes("[")) {
        const re = new RegExp("^" + last.replace(/\[[^\]]+\]/g, "[^/]+").replace(/\./g, "\\.") + "$");
        for (const e of fs.readdirSync(dir)) if (re.test(e) && fs.statSync(path.join(dir, e)).isFile()) n++;
      } else if (fs.existsSync(path.join(dir, last))) n++;
      return;
    }
    const seg = parts[i];
    if (seg.includes("[")) {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) walk(path.join(dir, e.name), i + 1);
    } else if (fs.existsSync(path.join(dir, seg))) walk(path.join(dir, seg), i + 1);
  };
  walk(dist, 0);
  return n;
}

/** Query parameters read with URLSearchParams .get/.getAll/.has in the given sources. */
function paramsRead(files) {
  const out = new Set();
  for (const f of files) {
    const src = fs.readFileSync(path.join(SITE, f), "utf-8");
    for (const m of src.matchAll(/\.(?:get|getAll|has)\(\s*"([a-z_]+)"\s*\)/g)) out.add(m[1]);
  }
  return [...out].sort();
}

const PARAM_SOURCES = {
  "/federal": ["src/pages/federal/index.astro", "src/components/MemberBrowser.tsx"],
  "/compare": ["src/pages/compare.astro", "src/components/Compare.tsx"],
};

function capture(dist) {
  const named = derivePages();
  const patterns = routePatterns().filter((r) => !/^\/(rankings|p10-preview)(\/|$)/.test(r)); // flag-only, never in the contract
  const statics = patterns.filter((r) => !r.includes("["));
  const dynamics = patterns.filter((r) => r.includes("["));

  // One representative instance per [param] type.
  const houseMember = named["member-house"].split("/")[2];
  const instanceFor = {
    "/m/[member]/[page]": named["member-house"],
    "/b/[bill]": named.bill,
    "/v/[roll]": named.roll,
    "/ms/m/[member]/[page]": named["ms-member"],
    "/ms/b/[bill]": named["ms-bill"],
    "/ms/v/[roll]": named["ms-roll"],
    "/topics/policy-area/[slug]": named["topic-policy-area"],
    "/topics/subject/[slug]": named["topic-subject"],
    "/m/[member]/feed.xml": `/m/${houseMember}/feed.xml`,
    "/b/[bill]/feed.xml": `${named.bill}/feed.xml`,
    "/topics/policy-area/[slug]/feed.xml": `${named["topic-policy-area"]}/feed.xml`,
    "/topics/subject/[slug]/feed.xml": `${named["topic-subject"]}/feed.xml`,
  };
  const months = fs.readdirSync(path.join(dist, "events")).filter((f) => /^\d{4}-\d{2}\.json$/.test(f)).sort();
  instanceFor["/events/[month].json"] = `/events/${months[0]}`;

  const page_types = {};
  for (const r of statics.filter((r) => !FEED_RE.test(r))) {
    page_types[r] = { instance: r, anchors: idsIn(distFile(dist, r)) };
  }
  for (const r of dynamics.filter((r) => !FEED_RE.test(r))) {
    const inst = instanceFor[r];
    if (!inst) throw new Error(`no representative instance for ${r}`);
    page_types[r] = { instance: inst, anchors: idsIn(distFile(dist, inst)) };
  }
  // /compare is a static page; its anchors are recorded with the two-member query too.
  page_types["/compare"].instance = named.compare;

  const feeds = patterns.filter((r) => FEED_RE.test(r)).map((r) => ({
    pattern: r,
    instance: r.includes("[") ? instanceFor[r] : r,
    count: r.includes("[") ? countMatching(dist, r) : 1,
  }));

  const query_params = Object.fromEntries(
    Object.entries(PARAM_SOURCES).map(([page, files]) => [page, { sources: files, params: paramsRead(files) }]));

  return {
    note: "P10 contract baseline. Captured from the untouched build (site code of d1b6711be, branch p10-design at dbb495b0c) by scripts/check-p10-contract.mjs --write. Do not regenerate after a site change.",
    excluded_ids: EXCLUDED_ID_TEXT,
    excluded_id_pattern: EXCLUDED_ID.source,
    static_routes: statics,
    page_types,
    feeds,
    query_params,
  };
}

function check(dist, base) {
  const fails = [];
  for (const r of base.static_routes) {
    if (!fs.existsSync(distFile(dist, r))) fails.push(`route missing: ${r}`);
  }
  for (const [type, { instance, anchors }] of Object.entries(base.page_types)) {
    const f = distFile(dist, instance);
    if (!fs.existsSync(f)) { fails.push(`page missing: ${instance} (${type})`); continue; }
    const now = new Set(idsIn(f));
    for (const id of anchors) if (!now.has(id)) fails.push(`anchor missing: ${instance}#${id} (${type})`);
  }
  for (const { pattern, instance, count } of base.feeds) {
    if (!fs.existsSync(distFile(dist, instance))) fails.push(`feed missing: ${instance} (${pattern})`);
    if (pattern.includes("[")) {
      const n = countMatching(dist, pattern);
      if (n < count) fails.push(`feed count dropped: ${pattern} ${count} -> ${n}`);
    }
  }
  for (const [page, { sources, params }] of Object.entries(base.query_params)) {
    const now = new Set(paramsRead(sources));
    for (const p of params) if (!now.has(p)) fails.push(`query parameter no longer read: ${page}?${p}`);
  }
  return fails;
}

const { write, dist } = args();
if (!fs.existsSync(path.join(dist, "index.html"))) {
  console.error(`FAIL: no build at ${dist} (run npm run build first)`);
  process.exit(1);
}
if (write) {
  const base = capture(dist);
  fs.writeFileSync(BASELINE, JSON.stringify(base, null, 2) + "\n");
  const nAnchors = Object.values(base.page_types).reduce((s, p) => s + p.anchors.length, 0);
  console.log(`wrote ${path.relative(process.cwd(), BASELINE)}: ${base.static_routes.length} static routes, ` +
    `${Object.keys(base.page_types).length} page types, ${nAnchors} anchors, ${base.feeds.length} feed patterns`);
  process.exit(0);
}
const base = JSON.parse(fs.readFileSync(BASELINE, "utf-8"));
const fails = check(dist, base);
if (fails.length) {
  for (const f of fails) console.error(`FAIL: ${f}`);
  console.error(`test:p10-contract: ${fails.length} contract item(s) missing from ${path.relative(SITE, dist) || "."}`);
  process.exit(1);
}
const nAnchors = Object.values(base.page_types).reduce((s, p) => s + p.anchors.length, 0);
console.log(`test:p10-contract OK: ${base.static_routes.length} static routes, ${Object.keys(base.page_types).length} page types, ` +
  `${nAnchors} anchors, ${base.feeds.length} feed patterns, query parameters of /federal and /compare all present`);
