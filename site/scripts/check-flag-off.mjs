#!/usr/bin/env node
// npm run test:flag-off  (P10 increment (a); IMPLEMENTATIONv3.md §5 Phase 10 "The flag")
//
// Proves a build is a FLAG-OFF build, the only kind that is ever deployed: no HTML or
// script carries a future slot (data-future-slot), no gated route was built, and no
// page links to one. It therefore FAILS on a flag-on build, by design:
//
//   node scripts/check-flag-off.mjs                       checks site/dist
//   node scripts/check-flag-off.mjs --dist dist-flag-on   must fail
//
// V4 (IMPLEMENTATIONv4.md §8.2, §7.1 rule 7): the same list, plus
//   - no `data-dev-fixture` anywhere in the build: sample content exists only in dev
//     and flag-on builds;
//   - /accountability is public (S-15): it is built and is not in the gated list, while
//     /rankings still is gated.
//
// The gated paths are the ones site/src/lib/flags.ts exports as GATED_ROUTES. They are
// repeated here (not imported) so this check reads only the built output; a test below
// fails if the two lists ever drift.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE = fileURLToPath(new URL("..", import.meta.url));
const GATED = [
  "/rankings", "/p10-preview",
  // P10 (f): the gated pages of Phases 7, 8 and 9 (proposed names; see lib/flags.ts).
  "/account/sign-up", "/account/verify", "/account/sign-in", "/account/reset",
  "/account/settings", "/account/subscriptions", "/tools", "/methods/fact-check",
];

const a = process.argv.slice(2);
const i = a.indexOf("--dist");
const dist = path.resolve(SITE, i >= 0 ? a[i + 1] : "dist");
if (!fs.existsSync(path.join(dist, "index.html"))) {
  console.error(`FAIL: no build at ${dist}`);
  process.exit(1);
}

// Drift guard: every path flags.ts gates is listed here.
const flagsSrc = fs.readFileSync(path.join(SITE, "src", "lib", "flags.ts"), "utf-8");
const declared = [...flagsSrc.matchAll(/path:\s*"([^"]+)"/g)].map((m) => m[1]);
const fails = [];
for (const p of declared) if (!GATED.includes(p)) fails.push(`flags.ts gates ${p}, which this check does not know`);

// /accountability is public (S-15); /rankings stays gated.
if (GATED.includes("/accountability") || declared.includes("/accountability")) fails.push("/accountability must not be gated (S-15)");
if (!GATED.includes("/rankings")) fails.push("/rankings must stay gated (S-15)");
if (!fs.existsSync(path.join(dist, "accountability", "index.html"))) fails.push("/accountability is not built (S-15: it is public)");

for (const g of GATED) {
  const dir = path.join(dist, g.slice(1));
  if (fs.existsSync(dir) || fs.existsSync(dir + ".html")) fails.push(`gated route built: ${g}`);
}

const linkRe = new RegExp(`href=["'](?:https?://[^"']*)?(${GATED.map((g) => g.replace("/", "\/")).join("|")})(?:[/?#"'])`);
let files = 0;
const walk = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!/\.(html|js|mjs)$/.test(e.name)) continue;
    files++;
    const text = fs.readFileSync(p, "utf-8");
    const rel = path.relative(dist, p).split(path.sep).join("/");
    if (text.includes("data-future-slot")) fails.push(`${rel}: carries data-future-slot`);
    if (text.includes("data-dev-fixture")) fails.push(`${rel}: carries data-dev-fixture (sample content)`);
    const m = e.name.endsWith(".html") ? linkRe.exec(text) : null;
    if (m) fails.push(`${rel}: links to gated route ${m[1]}`);
  }
};
walk(dist);

if (fails.length) {
  const shown = fails.slice(0, 25);
  for (const f of shown) console.error(`FAIL: ${f}`);
  if (fails.length > shown.length) console.error(`... and ${fails.length - shown.length} more`);
  console.error(`test:flag-off: ${fails.length} problem(s) in ${path.relative(SITE, dist)}: this is not a flag-off build`);
  process.exit(1);
}
console.log(`test:flag-off OK: ${files} HTML/script files, no future slot, no dev fixture, /accountability public, no gated route (${GATED.join(", ")}), no link to one`);
