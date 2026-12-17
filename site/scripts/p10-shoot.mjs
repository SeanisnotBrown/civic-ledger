#!/usr/bin/env node
// P10 screenshot tool (increment (a), docs/design/p10/prompts/01-shell.md Part 2 step 2).
//
// Serves a built site folder with `npm run preview`, drives Playwright's Chromium
// over a page list at the given widths, writes one PNG per page per width, and stops
// the preview server by the PID it started (never by name).
//
//   node scripts/p10-shoot.mjs --dist dist --out ../docs/design/p10/00-before \
//        --prefix before --widths 390,1440 --pages before
//
// Arguments
//   --dist     build folder to serve, relative to site/ (default: dist)
//   --out      output folder for the PNGs (created if missing)
//   --prefix   file prefix (default: shot); files are <prefix>-<slug>-<width>.png
//   --widths   comma list of viewport widths (default: 390,1440)
//   --pages    a preset name (before | after | p10-preview | header) or a comma list of paths
//   --max      max capture height in CSS px, so long pages stay small (default: 2400)
//   --clip     capture only the first N px (e.g. the header alone); overrides --max
//   (Before each capture the page is scrolled to the bottom and back, and the viewport is
//   set to the capture height, so rows drawn only when on screen are drawn.)
//   --port     preview port (default: 4329)
//   --settle   ms to wait after the scroll and before each capture, so a one-time
//              animation (the homepage evidence demo, about 3 s) is in its finished
//              frame when the picture is taken (default: 0)
//   --demo-frames  comma list of ms (e.g. 300,1050,1800,3100): instead of whole pages,
//              capture the homepage evidence demo alone at those points of its sequence.
//              The demo is scrolled on screen (which starts it), every animation in it is
//              paused and set to that time, then the figure is captured, so each frame is
//              exact and repeatable. Files are <prefix>-demo-<ms>ms-<width>.png.
//
// The page instances are derived from the committed data the way site/e2e/fixtures.ts
// derives them, so nobody is hand-picked and nothing rots. `derivePages()` is exported
// for scripts/check-p10-contract.mjs.
import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SITE = fileURLToPath(new URL("..", import.meta.url));
const DATA = path.join(SITE, "..", "data");

const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf-8"));
const jsonFiles = (dir) => fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort();

function firstByChamber(chamber) {
  const dir = path.join(DATA, "members");
  for (const f of jsonFiles(dir)) {
    const m = readJson(path.join(dir, f));
    if (m.chamber === chamber && m.jurisdiction === "us") return m.id;
  }
  throw new Error(`no ${chamber} member`);
}

function firstDelegateId() {
  const att = readJson(path.join(DATA, "rankings", "attendance.json"));
  return [...att.chambers.house.excluded_delegates].sort()[0];
}

function richVote(sub = "") {
  const base = sub ? path.join(DATA, sub) : DATA;
  const dir = path.join(base, "votes");
  for (const f of jsonFiles(dir)) {
    const v = readJson(path.join(dir, f));
    if (v.member_votes.length > 0 && v.rollcall.bill_id
        && fs.existsSync(path.join(base, "bills", `${v.rollcall.bill_id}.json`))) {
      return { roll: v.rollcall.id, bill: v.rollcall.bill_id };
    }
  }
  throw new Error("no representative vote");
}

function compareIds() {
  const grades = readJson(path.join(DATA, "grades", "attendance.json"));
  const by = { house: [], senate: [] };
  for (const id of Object.keys(grades.members)) {
    const p = path.join(DATA, "members", `${id}.json`);
    if (!fs.existsSync(p)) continue;
    const m = readJson(p);
    if (m.chamber === "house" || m.chamber === "senate") by[m.chamber].push(id);
  }
  return { a: by.house.sort()[0], b: by.senate.sort()[0] };
}

function topicPaths() {
  const idx = readJson(path.join(DATA, "topics", "index.json"));
  const pick = (list) =>
    [...list].sort((a, b) => b.bill_count - a.bill_count || a.slug.localeCompare(b.slug))[0];
  return {
    policyArea: `/topics/policy-area/${pick(idx.policy_areas).slug}`,
    subject: `/topics/subject/${pick(idx.subjects).slug}`,
  };
}

function firstMsMemberId() {
  const dir = path.join(DATA, "state", "ms", "members");
  return readJson(path.join(dir, jsonFiles(dir)[0])).id;
}

/** Named instances, derived as site/e2e/fixtures.ts derives them. */
export function derivePages() {
  const rv = richVote();
  const msv = richVote(path.join("state", "ms"));
  const cmp = compareIds();
  const t = topicPaths();
  return {
    home: "/",
    federal: "/federal",
    "member-house": `/m/${firstByChamber("house")}/1`,
    "member-senate": `/m/${firstByChamber("senate")}/1`,
    "member-delegate": `/m/${firstDelegateId()}/1`,
    compare: `/compare?m=${cmp.a}&m=${cmp.b}`,
    congress: "/congress",
    bill: `/b/${rv.bill}`,
    roll: `/v/${rv.roll}`,
    topics: "/topics",
    "topic-policy-area": t.policyArea,
    "topic-subject": t.subject,
    methods: "/methods",
    pairing: "/pairing",
    corrections: "/corrections",
    privacy: "/privacy",
    "not-found": "/p10-no-such-page",
    ms: "/ms",
    // Used by the contract baseline, not by the screenshot presets.
    "ms-member": `/ms/m/${firstMsMemberId()}/1`,
    "ms-bill": `/ms/b/${msv.bill}`,
    "ms-roll": `/ms/v/${msv.roll}`,
  };
}

const PRESETS = {
  // The live-today "before" set: every page the six increments will change.
  before: ["home", "federal", "member-house", "member-senate", "member-delegate", "compare",
    "congress", "bill", "roll", "topics", "topic-policy-area", "topic-subject", "methods",
    "pairing", "corrections", "privacy", "not-found", "ms"],
  // Increment (a) "after" set (flag off).
  after: ["home", "federal", "member-house", "congress", "bill", "roll", "methods", "ms"],
};

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) out[a.slice(2)] = argv[i + 1]?.startsWith("--") ? "true" : argv[++i];
  }
  return out;
}

function resolvePages(spec) {
  const named = derivePages();
  if (PRESETS[spec]) return PRESETS[spec].map((k) => ({ slug: k, url: named[k] }));
  if (spec === "p10-preview") return [{ slug: "p10-preview", url: "/p10-preview" }];
  if (spec === "header") return [{ slug: "header", url: "/" }];
  return spec.split(",").map((s) => s.trim()).filter(Boolean).map((u0) => {
    let u = u0;
    if (named[u]) return { slug: u, url: named[u] };
    if (!u.startsWith("/")) u = "/" + u; // a bare path name ("p10-preview", "rankings")
    const slug = u.replace(/^\/+/, "").replace(/[^a-z0-9]+/gi, "-").replace(/-+$/, "") || "home";
    return { slug, url: u };
  });
}

async function waitFor(url, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const r = await fetch(url);
      if (r.status < 500) return;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`preview did not answer at ${url}`);
}

/** Stop the preview by the PID this script started, with its child tree. */
function stopByPid(child) {
  if (!child || child.exitCode !== null) return;
  try {
    if (process.platform === "win32") {
      execFileSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    } else {
      process.kill(-child.pid, "SIGTERM");
    }
  } catch { /* already gone */ }
}

/** The homepage evidence demo at fixed points of its one-time sequence. */
async function shootDemoFrames(page, base, outDir, prefix, w, frames) {
  const out = [];
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const demo = page.locator("[data-ev-demo]");
  await demo.scrollIntoViewIfNeeded();
  // The demo's own script sets data-ev="play" once it is on screen.
  await page.waitForFunction(
    () => document.querySelector("[data-ev-demo]")?.getAttribute("data-ev") === "play");
  for (const t of frames) {
    await demo.evaluate((el, ms) => {
      for (const a of el.getAnimations({ subtree: true })) {
        a.pause();
        a.currentTime = ms; // measured from the animation's start, delay included
      }
    }, t);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))));
    const file = path.join(outDir, `${prefix}-demo-${t}ms-${w}.png`);
    await demo.screenshot({ path: file });
    out.push(file);
    console.log(`${path.relative(process.cwd(), file)}  (demo at ${t} ms)`);
  }
  return out;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const dist = args.dist ?? "dist";
  const outDir = path.resolve(process.cwd(), args.out ?? "p10-shots");
  const prefix = args.prefix ?? "shot";
  const widths = (args.widths ?? "390,1440").split(",").map(Number);
  const pages = resolvePages(args.pages ?? "before");
  const maxH = Number(args.max ?? 2400);
  const clipH = args.clip ? Number(args.clip) : null;
  const port = Number(args.port ?? 4329);
  const settle = Number(args.settle ?? 0);
  const demoFrames = args["demo-frames"]
    ? args["demo-frames"].split(",").map(Number).filter((x) => Number.isFinite(x))
    : null;

  if (!fs.existsSync(path.join(SITE, dist, "index.html"))) {
    throw new Error(`no build at site/${dist}`);
  }
  fs.mkdirSync(outDir, { recursive: true });

  const child = spawn("npm", ["run", "preview", "--", "--port", String(port), "--outDir", dist],
    { cwd: SITE, shell: process.platform === "win32", detached: process.platform !== "win32",
      stdio: "ignore" });
  console.log(`preview started, PID ${child.pid} (serving site/${dist})`);
  const stop = () => stopByPid(child);
  process.on("SIGINT", () => { stop(); process.exit(130); });

  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launch();
  const written = [];
  try {
    const base = `http://localhost:${port}`;
    await waitFor(base + "/", 120_000);
    for (const w of widths) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      if (demoFrames) {
        written.push(...await shootDemoFrames(page, base, outDir, prefix, w, demoFrames));
        await ctx.close();
        continue;
      }
      for (const p of pages) {
        await page.goto(base + p.url, { waitUntil: "networkidle" });
        await page.evaluate(() => document.fonts.ready);
        const full = await page.evaluate(() => document.documentElement.scrollHeight);
        const h = clipH ?? Math.min(full, maxH);
        const file = path.join(outDir, `${prefix}-${p.slug}-${w}.png`);
        // Lazily drawn content (the /federal rows use `content-visibility: auto`, so
        // Chromium skips painting any row that is off screen): scroll to the bottom and
        // back so anything loaded on scroll has loaded, then make the viewport as tall as
        // the capture, so every row inside it is on screen when the picture is taken.
        await page.evaluate(async () => {
          const step = Math.max(400, Math.floor(window.innerHeight * 0.9));
          for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
            window.scrollTo(0, y);
            await new Promise((r) => requestAnimationFrame(() => r(null)));
          }
          window.scrollTo(0, 0);
        });
        await page.setViewportSize({ width: w, height: h });
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))));
        if (settle > 0) await page.waitForTimeout(settle);
        await page.screenshot({ path: file, clip: { x: 0, y: 0, width: w, height: h } });
        await page.setViewportSize({ width: w, height: 900 });
        written.push(file);
        console.log(`${path.relative(process.cwd(), file)}  (${p.url}, ${h}px of ${full})`);
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
    stop();
    console.log(`preview stopped (PID ${child.pid})`);
  }
  console.log(`${written.length} screenshots`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
