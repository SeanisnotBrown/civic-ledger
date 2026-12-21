// WebP copies of the 450x550 official portraits, for the homepage hero (V4 WP-6, under
// the §8.4 Lighthouse gate; WP-3 owns the hero and the portrait set).
//
//   node scripts/portraits-webp.mjs        (from site/; run after `ingest photos --size 450x550`)
//
// Why: the hero stacks its slides and crossfades them, so every slide's portrait is in
// the viewport and is fetched at load. The 450 JPEGs from unitedstates/images are
// 146-184 KB each; five of them were most of the simulated LCP on "/". The same pixels
// as WebP at quality 75 are 10-16 KB.
//
// Each copy is named <id>-<first 8 hex of the JPEG's SHA-256>.webp, using the hash
// data/media/portraits.json records. lib/v4/media.ts offers a copy only when that exact
// file exists, so a re-fetched JPEG (new hash) is never shown through a stale copy: the
// page falls back to the JPEG until this script is run again. Copies whose name no
// longer matches the manifest are deleted. The JPEG stays the <img src> (test:media
// checks it); the WebP is a <source> beside it.
//
// Encoder: sharp, which is already installed as Astro's own image dependency. It is not
// added to package.json and the site build does not import it: only this script does.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

export const WEBP_DIR = "photos/450-webp";
export const WEBP_QUALITY = 75;

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, "..");
const manifestPath = path.resolve(site, "..", "data", "media", "portraits.json");
const outDir = path.join(site, "public", WEBP_DIR);

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
fs.mkdirSync(outDir, { recursive: true });

const wanted = new Set();
let written = 0;
let kept = 0;
let jpegBytes = 0;
let webpBytes = 0;
for (const [id, e] of Object.entries(manifest.portraits)) {
  const jpg = path.join(site, "public", e.file.replace(/^\//, ""));
  if (!fs.existsSync(jpg)) continue;
  const body = fs.readFileSync(jpg);
  if (crypto.createHash("sha256").update(body).digest("hex") !== e.sha256) {
    console.warn(`skip ${id}: ${e.file} does not match its hash in portraits.json`);
    continue;
  }
  const name = `${id}-${e.sha256.slice(0, 8)}.webp`;
  wanted.add(name);
  const out = path.join(outDir, name);
  jpegBytes += body.length;
  if (fs.existsSync(out)) {
    kept++;
  } else {
    fs.writeFileSync(out, await sharp(body).webp({ quality: WEBP_QUALITY }).toBuffer());
    written++;
  }
  webpBytes += fs.statSync(out).size;
}
let removed = 0;
for (const f of fs.readdirSync(outDir)) {
  if (!wanted.has(f)) {
    fs.unlinkSync(path.join(outDir, f));
    removed++;
  }
}
console.log(
  `${wanted.size} WebP portrait(s) in public/${WEBP_DIR}: ${written} written, ${kept} already current, ${removed} removed; ` +
    `${(jpegBytes / 1048576).toFixed(1)} MB of JPEG -> ${(webpBytes / 1048576).toFixed(1)} MB of WebP.`,
);
