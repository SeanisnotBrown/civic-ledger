// Captures each mock at 390 and 1440 px (full page, 1x) and checks for sideways
// scroll at 320, 390, 768 and 1440 px. Uses the Playwright the site already has.
// Run from anywhere: node shoot.mjs
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DIRECTIONS } from "./tokens.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const REPO = path.resolve(ROOT, "../../../../..");
const { chromium } = await import(pathToFileURL(path.join(REPO, "site/node_modules/playwright/index.mjs")).href);

const browser = await chromium.launch();
let bad = 0;
for (const d of DIRECTIONS) {
  const url = pathToFileURL(path.join(ROOT, d.slug, "index.html")).href;
  for (const w of [320, 390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    const ok = sw <= cw;
    if (!ok) bad++;
    console.log(`${d.slug} @${w}: scrollWidth ${sw} / clientWidth ${cw} ${ok ? "ok" : "SIDEWAYS SCROLL"}`);
    if (w === 390 || w === 1440) {
      await page.screenshot({ path: path.join(ROOT, d.slug, `${d.slug}-${w}.png`), fullPage: true });
    }
    await page.close();
  }
}
await browser.close();
process.exit(bad ? 1 : 0);
