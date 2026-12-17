#!/usr/bin/env node
// npm run test:contract   (IMPLEMENTATIONv4.md §8.1; K-03, K-15)
// npm run test:p10-contract is an alias of this check (the old name stays, §8.1).
//
// No route, feed, query parameter or data contract may be lost. This compares the build
// in site/dist with docs/design/v4/contract-baseline.json, which is the P10 baseline
// (docs/design/p10/contract-baseline.json, left in place) plus what V4 adds. It fails
// when anything in the baseline is missing. Additions are allowed.
//
//   - Routes, feeds and query parameters can never be removed.
//   - An anchor may be retired only through a `retired_anchors` entry naming the page,
//     the id, the package, the reason and the replacement. Every retirement is printed
//     on every run, with whether its replacement exists yet.
//   - The registered npm script names (`scripts` in the baseline) must all still exist
//     in site/package.json (K-15: no check is dropped by deleting its name).
//
//   node scripts/check-contract.mjs                 check site/dist
//   node scripts/check-contract.mjs --dist <dir>    check another build folder
//   node scripts/check-contract.mjs --add           add new routes, new pages with their
//                                                   anchors, new feeds and new script
//                                                   names from the current build (never
//                                                   removes anything)
//
// Pending checks. A check another package will write is registered now, so no later
// package has to edit package.json (WP-1 owns it):
//   node scripts/check-contract.mjs --run check-outcomes.mjs --owner WP-2 --name test:outcomes
// runs scripts/check-outcomes.mjs when it exists and passes its exit code through. When
// it does not exist yet it prints "PENDING" with the owner and exits 0: NOTHING WAS
// CHECKED, and the contract check lists every pending one on every run.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SITE = fileURLToPath(new URL("..", import.meta.url));
const SRC_PAGES = path.join(SITE, "src", "pages");
const P10_BASELINE = path.join(SITE, "..", "docs", "design", "p10", "contract-baseline.json");
const BASELINE = path.join(SITE, "..", "docs", "design", "v4", "contract-baseline.json");
const PKG = path.join(SITE, "package.json");

// Gated routes (lib/flags.ts GATED_ROUTES): never in the contract, never built flag-off.
const GATED = ["/rankings", "/p10-preview", "/account", "/tools", "/methods/fact-check"];
const FEED_RE = /\.(xml|json)$/;

function args() {
  const a = process.argv.slice(2);
  const val = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  return {
    add: a.includes("--add"),
    dist: path.resolve(SITE, val("--dist") ?? "dist"),
    run: val("--run"), owner: val("--owner"), name: val("--name"),
  };
}

// ---- pending-check runner ----
function runPending({ run, owner, name }) {
  const file = path.join(SITE, "scripts", run);
  if (!fs.existsSync(file)) {
    console.log(`${name ?? run}: PENDING. scripts/${run} is not built yet (owner ${owner ?? "?"}). Nothing was checked.`);
    process.exit(0);
  }
  const r = spawnSync(process.execPath, [file], { cwd: SITE, stdio: "inherit" });
  process.exit(r.status ?? 1);
}

// ---- build inspection (as scripts/check-p10-contract.mjs) ----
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
  return out.filter((r) => !GATED.some((g) => r === g || r.startsWith(g + "/"))).sort();
}

function distFile(dist, route) {
  const clean = route.split("?")[0];
  if (FEED_RE.test(clean)) return path.join(dist, clean);
  if (clean === "/") return path.join(dist, "index.html");
  if (clean === "/404") return path.join(dist, "404.html");
  return path.join(dist, clean, "index.html");
}

function idsIn(file, excluded) {
  const html = fs.readFileSync(file, "utf-8");
  const ids = new Set();
  for (const m of html.matchAll(/\sid="([^"]+)"/g)) if (!excluded.test(m[1])) ids.add(m[1]);
  return [...ids].sort();
}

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

function paramsRead(files) {
  const out = new Set();
  for (const f of files) {
    const p = path.join(SITE, f);
    if (!fs.existsSync(p)) continue;
    const src = fs.readFileSync(p, "utf-8");
    for (const m of src.matchAll(/\.(?:get|getAll|has)\(\s*"([a-z_]+)"\s*\)/g)) out.add(m[1]);
  }
  return [...out].sort();
}

function pkgScripts() {
  return Object.keys(JSON.parse(fs.readFileSync(PKG, "utf-8")).scripts ?? {}).sort();
}

// ---- --add: grow the baseline from the current build, never shrink it ----
function add(dist, base) {
  const excluded = new RegExp(base.excluded_id_pattern);
  const added = [];
  for (const r of routePatterns()) {
    if (r.includes("[")) {
      if (!base.page_types[r] && !FEED_RE.test(r)) console.log(`note: no instance for new [param] route ${r}; add it by hand`);
      continue;
    }
    if (FEED_RE.test(r)) {
      if (!base.feeds.some((f) => f.pattern === r)) { base.feeds.push({ pattern: r, instance: r, count: 1 }); added.push(`feed ${r}`); }
      continue;
    }
    if (!base.static_routes.includes(r)) { base.static_routes.push(r); added.push(`route ${r}`); }
    const f = distFile(dist, r);
    if (!fs.existsSync(f)) continue;
    const now = idsIn(f, excluded);
    if (!base.page_types[r]) { base.page_types[r] = { instance: r, anchors: now }; added.push(`page ${r} (${now.length} anchors)`); continue; }
    // Anchors on a page already in the baseline are not added here: which of them are
    // stable is a call for the final baseline (WP-14), not for each package.
  }
  base.static_routes.sort();
  for (const pt of Object.values(base.page_types)) pt.anchors.sort();
  for (const s of pkgScripts()) if (!base.scripts.includes(s)) { base.scripts.push(s); added.push(`script ${s}`); }
  base.scripts.sort();
  return added;
}

// ---- check ----
function check(dist, base) {
  const fails = [];
  const excluded = new RegExp(base.excluded_id_pattern);
  const retired = new Map(base.retired_anchors.map((r) => [`${r.page}#${r.id}`, r]));
  for (const r of base.static_routes) if (!fs.existsSync(distFile(dist, r))) fails.push(`route missing: ${r}`);
  for (const [type, { instance, anchors }] of Object.entries(base.page_types)) {
    const f = distFile(dist, instance);
    if (!fs.existsSync(f)) { fails.push(`page missing: ${instance} (${type})`); continue; }
    const now = new Set(idsIn(f, excluded));
    for (const id of anchors) {
      if (now.has(id)) continue;
      if (retired.has(`${type}#${id}`)) continue;
      fails.push(`anchor missing: ${instance}#${id} (${type})`);
    }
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
  const scripts = new Set(pkgScripts());
  for (const s of base.scripts) if (!scripts.has(s)) fails.push(`npm script removed: ${s}`);
  return fails;
}

function printRetirements(dist, base) {
  const excluded = new RegExp(base.excluded_id_pattern);
  for (const r of base.retired_anchors) {
    const [rp, rid] = r.replacement.split("#");
    const f = distFile(dist, rp || "/");
    const has = fs.existsSync(f) && idsIn(f, excluded).includes(rid);
    console.log(`retired: ${r.page}#${r.id} by ${r.package} (${r.reason}) -> ${r.replacement}` +
      (has ? "" : `  [replacement not built yet; owner ${r.replacement_owner}]`));
  }
}

function printPending() {
  const pkg = JSON.parse(fs.readFileSync(PKG, "utf-8")).scripts ?? {};
  for (const [name, cmd] of Object.entries(pkg)) {
    const m = /--run (\S+) --owner (\S+)/.exec(cmd);
    if (m && !fs.existsSync(path.join(SITE, "scripts", m[1]))) console.log(`pending: ${name} (scripts/${m[1]}, owner ${m[2]}) checks nothing yet`);
  }
}

const a = args();
if (a.run) runPending(a);
const dist = a.dist;
if (!fs.existsSync(path.join(dist, "index.html"))) {
  console.error(`FAIL: no build at ${dist} (run npm run build first)`);
  process.exit(1);
}
if (a.add) {
  const base = fs.existsSync(BASELINE)
    ? JSON.parse(fs.readFileSync(BASELINE, "utf-8"))
    : { ...JSON.parse(fs.readFileSync(P10_BASELINE, "utf-8")), retired_anchors: [], scripts: [] };
  const added = add(dist, base);
  fs.writeFileSync(BASELINE, JSON.stringify(base, null, 2) + "\n");
  for (const x of added) console.log(`added: ${x}`);
  console.log(`wrote ${path.relative(process.cwd(), BASELINE)} (${added.length} addition(s); nothing removed)`);
  process.exit(0);
}
const base = JSON.parse(fs.readFileSync(BASELINE, "utf-8"));
printRetirements(dist, base);
printPending();
const fails = check(dist, base);
if (fails.length) {
  for (const f of fails) console.error(`FAIL: ${f}`);
  console.error(`test:contract: ${fails.length} contract item(s) missing from ${path.relative(SITE, dist) || "."}`);
  process.exit(1);
}
const nAnchors = Object.values(base.page_types).reduce((s, p) => s + p.anchors.length, 0);
console.log(`test:contract OK: ${base.static_routes.length} static routes, ${Object.keys(base.page_types).length} page types, ` +
  `${nAnchors} anchors (${base.retired_anchors.length} retired), ${base.feeds.length} feed patterns, ` +
  `${Object.keys(base.query_params).length} query-parameter pages, ${base.scripts.length} npm script names`);
