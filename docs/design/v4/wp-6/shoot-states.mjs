// WP-6 state screenshots that v4:shoot cannot set (localStorage, open panels).
// Usage: node shoot-f.mjs <siteDir> <outDir> <port>   (preview must already be running)
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";

const [siteDir, outDir, port] = process.argv.slice(2);
const require = createRequire(path.join(siteDir, "package.json"));
const { chromium } = require("@playwright/test");
const base = `http://localhost:${port}`;
fs.mkdirSync(outDir, { recursive: true });
const KEY = "civic-ledger:my-reps";
const H = { 320: 720, 375: 812, 430: 932, 768: 1024, 1024: 1366, 1440: 900, 1920: 1080 };

const browser = await chromium.launch();
async function ctx(w, theme) {
  const c = await browser.newContext({ viewport: { width: w, height: H[w] }, colorScheme: theme, deviceScaleFactor: 1 });
  return c;
}
async function shot(page, name) {
  await page.screenshot({ path: path.join(outDir, name) });
  console.log(name);
}
async function el(page, sel, name) {
  await page.locator(sel).first().screenshot({ path: path.join(outDir, name) });
  console.log(name);
}

for (const theme of ["light", "dark"]) {
  for (const w of [375, 1440]) {
    // Section F, empty.
    let c = await ctx(w, theme); let p = await c.newPage();
    await p.goto(base + "/", { waitUntil: "networkidle" });
    await el(p, "#your-representatives", `f-empty-${w}-${theme}.png`);
    // Section F, filled (saved TX-7).
    await p.evaluate((k) => localStorage.setItem(k, JSON.stringify({ state: "TX", district: 7 })), KEY);
    await p.reload({ waitUntil: "networkidle" });
    await p.locator("#your-representatives").scrollIntoViewIfNeeded();
    await p.evaluate(() => Promise.all([...document.querySelectorAll("#your-representatives img")].map((i) => { i.loading = "eager"; return i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }); })));
    await el(p, "#your-representatives", `f-filled-${w}-${theme}.png`);
    // A story with the vote line.
    const story = p.locator("[data-story]:has([data-reps-vote]:not([hidden]))").first();
    if (await story.count()) { await story.scrollIntoViewIfNeeded(); await story.screenshot({ path: path.join(outDir, `story-vote-line-${w}-${theme}.png`) }); console.log("story"); }
    // Header panel (saved) open.
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.locator("[data-reps-hdr-btn]").click();
    await shot(p, `header-reps-panel-${w}-${theme}.png`);
    await p.keyboard.press("Escape");
    await p.locator("[data-theme-toggle]").click();
    await shot(p, `header-theme-panel-${w}-${theme}.png`);
    await c.close();
  }
}
// Header with nothing saved, every gate width, light (fit check).
for (const w of [320, 375, 430, 768, 1024, 1440, 1920]) {
  const c = await ctx(w, "light"); const p = await c.newPage();
  await p.goto(base + "/privacy", { waitUntil: "networkidle" });
  await p.locator("header").first().screenshot({ path: path.join(outDir, `header-${w}-light.png`) });
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(`header-${w} overflow=${over}`);
  await c.close();
}
// /privacy with both items stored, the device section.
for (const theme of ["light", "dark"]) {
  const c = await ctx(375, theme); const p = await c.newPage();
  await p.goto(base + "/privacy", { waitUntil: "networkidle" });
  await p.evaluate((k) => { localStorage.setItem(k, JSON.stringify({ state: "TX", district: 7 })); localStorage.setItem("civic-ledger:theme", "dark"); }, KEY);
  await p.reload({ waitUntil: "networkidle" });
  await el(p, "#on-this-device", `privacy-device-375-${theme}.png`);
  await c.close();
}
await browser.close();
