#!/usr/bin/env node
// npm run v4:shoot  (IMPLEMENTATIONv4.md §7.1 rule 10; prompt §19)
//
// Serves a built site folder with `npm run preview`, drives Playwright's Chromium, and
// writes, for each page:
//   - above the fold at 375, 430, 768, 1024, 1440 and 1920 px, in light and in dark;
//   - the full page at 375 and 1440 px, light (capped at --max px tall).
// Then it stops the preview server by the PID it started (never by name).
//
//   npm run v4:shoot -- --wp 1                       WP-1's page set -> docs/design/v4/wp-1/
//   npm run v4:shoot -- --wp 3 --pages /,/congress   any paths, or named pages (below)
//
// Arguments
//   --wp       work package number; output goes to docs/design/v4/wp-<n>/ (required
//              unless --out is given)
//   --out      output folder instead (created if missing)
//   --pages    a preset (wp1) or a comma list of named pages / paths (default: wp1)
//   --widths   comma list (default: 375,430,768,1024,1440,1920)
//   --full     comma list of widths for the full-page light shot (default: 375,1440)
//   --themes   comma list of light,dark (default: both)
//   --max      cap for a full-page shot, CSS px (default: 6000)
//   --dist     build folder to serve, relative to site/ (default: dist)
//   --port     preview port (default: 4331)
//
// Files are JPEG (quality 80) to keep the repository small: <slug>-<width>-<theme>.jpg
// and <slug>-full-<width>.jpg.
//
// derivePagesV4() adds the V4 routes to P10's derivePages() (scripts/p10-shoot.mjs,
// which derives every instance from committed data so nothing is hand-picked and
// nothing rots); scripts/check-contract.mjs imports it.
import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { derivePages } from "./p10-shoot.mjs";

const SITE = fileURLToPath(new URL("..", import.meta.url));

/** Named pages: P10's set plus the V4 routes. */
export function derivePagesV4() {
  return {
    ...derivePages(),
    search: "/search",
    votes: "/votes",
    accountability: "/accountability",
    "congress-upcoming": "/congress/upcoming",
  };
}

// §7.3 WP-1 "Screenshots": /, /federal, one member page, /congress, one bill, one roll
// call, /methods, /ms, /search, 404.
const PRESETS = {
  wp1: ["home", "federal", "member-house", "congress", "bill", "roll", "methods", "ms", "search", "not-found"],
};

// Viewport heights for "above the fold": common devices at each width.
const FOLD = { 320: 640, 375: 812, 390: 844, 430: 932, 768: 1024, 1024: 768, 1280: 800, 1440: 900, 1920: 1080 };

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) out[a.slice(2)] = argv[i + 1]?.startsWith("--") ? "true" : argv[++i];
  }
  return out;
}

function resolvePages(spec) {
  const named = derivePagesV4();
  if (PRESETS[spec]) return PRESETS[spec].map((k) => ({ slug: k, url: named[k] }));
  return spec.split(",").map((s) => s.trim()).filter(Boolean).map((u0) => {
    if (named[u0]) return { slug: u0, url: named[u0] };
    const u = u0.startsWith("/") ? u0 : "/" + u0;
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

async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.wp && !args.out) throw new Error("give --wp <n> or --out <dir>");
  const outDir = path.resolve(SITE, args.out ?? path.join("..", "docs", "design", "v4", `wp-${args.wp}`));
  const dist = args.dist ?? "dist";
  const pages = resolvePages(args.pages ?? "wp1");
  const widths = (args.widths ?? "375,430,768,1024,1440,1920").split(",").map(Number);
  const fullWidths = (args.full ?? "375,1440").split(",").filter(Boolean).map(Number);
  const themes = (args.themes ?? "light,dark").split(",");
  const maxH = Number(args.max ?? 6000);
  const port = Number(args.port ?? 4331);

  if (!fs.existsSync(path.join(SITE, dist, "index.html"))) throw new Error(`no build at site/${dist}`);
  fs.mkdirSync(outDir, { recursive: true });

  const child = spawn("npm", ["run", "preview", "--", "--port", String(port), "--outDir", dist],
    { cwd: SITE, shell: process.platform === "win32", detached: process.platform !== "win32", stdio: "ignore" });
  console.log(`preview started, PID ${child.pid} (serving site/${dist})`);
  const stop = () => stopByPid(child);
  process.on("SIGINT", () => { stop(); process.exit(130); });

  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launch();
  let n = 0;
  try {
    const base = `http://localhost:${port}`;
    await waitFor(base + "/", 120_000);
    for (const theme of themes) {
      for (const w of widths) {
        const h = FOLD[w] ?? 900;
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme, deviceScaleFactor: 1 });
        const page = await ctx.newPage();
        for (const { slug, url } of pages) {
          await page.goto(base + url, { waitUntil: "networkidle" });
          await settle(page);
          const file = path.join(outDir, `${slug}-${w}-${theme}.jpg`);
          await page.screenshot({ path: file, type: "jpeg", quality: 80 });
          n++;
        }
        await ctx.close();
      }
    }
    for (const w of fullWidths) {
      const ctx = await browser.newContext({ viewport: { width: w, height: FOLD[w] ?? 900 }, colorScheme: "light", deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      for (const { slug, url } of pages) {
        await page.goto(base + url, { waitUntil: "networkidle" });
        // Scroll to the bottom and back so rows drawn only when on screen are drawn.
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await page.evaluate(() => window.scrollTo(0, 0));
        await settle(page);
        const full = await page.evaluate(() => document.documentElement.scrollHeight);
        const file = path.join(outDir, `${slug}-full-${w}.jpg`);
        await page.screenshot({ path: file, type: "jpeg", quality: 80, fullPage: true,
          clip: full > maxH ? { x: 0, y: 0, width: w, height: maxH } : undefined });
        if (full > maxH) console.log(`${slug} at ${w}px is ${full}px tall; captured the first ${maxH}px`);
        n++;
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
    stop();
  }
  console.log(`v4:shoot wrote ${n} screenshots to ${path.relative(process.cwd(), outDir)}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
