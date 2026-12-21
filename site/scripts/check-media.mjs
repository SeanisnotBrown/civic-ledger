#!/usr/bin/env node
// npm run test:media  (IMPLEMENTATIONv4.md §8.7, §5.2 image rule; WP-3). Run after
// `npm run build`.
//
// Copilot call CC-1: only official member portraits and public-domain U.S. government
// images, self-hosted, each with its source, licence and credit stored beside it and
// shown to the reader. This check fails when:
//   1. data/media/images.json (landscape photographs) has an entry missing a field, a
//      width under 1920 px, a file that is not there, or a hash that does not match;
//   2. any file under site/public/media/ has no entry in images.json;
//   3. data/media/portraits.json lacks its source, licence or credit, or any file
//      under site/public/photos/450/ is not listed with its own measured size and
//      SHA-256 (or a listed file is missing);
//   4. on the built homepage, an image in the hero is not a manifest entry, has no
//      width, height or alt, sits in a slide without its credit and licence, or the
//      eager image is not the first one (exactly one eager image, with
//      fetchpriority="high"; every other hero image lazy);
//   5. a hero slide has no official source link (congress.gov, house.gov, senate.gov);
//   6. the built homepage carries a development fixture, or the words "LIVE" or
//      "in session" in sections A or B.
// A self-test feeds the validators known-bad input and fails if any slips through.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const SITE = fileURLToPath(new URL("..", import.meta.url));
const ROOT = path.join(SITE, "..");
const PUBLIC = path.join(SITE, "public");
const DIST = path.join(SITE, "dist");
const IMAGES = path.join(ROOT, "data", "media", "images.json");
const PORTRAITS = path.join(ROOT, "data", "media", "portraits.json");

const problems = [];
const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

/** (width, height) from a JPEG's start-of-frame marker, or null. */
export function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 4 <= buf.length) {
    if (buf[i] !== 0xff) return null;
    const m = buf[i + 1];
    if (m === 0xff) { i += 1; continue; }
    if (m === 0x01 || (m >= 0xd0 && m <= 0xd8)) { i += 2; continue; }
    const len = buf.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      if (i + 9 > buf.length) return null;
      return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
    }
    i += 2 + len;
  }
  return null;
}

const LANDSCAPE_FIELDS = ["id", "file", "width", "height", "alt", "depicts", "source_url", "source_publisher", "licence", "credit", "verified_on", "verified_by", "sha256"];

/** Problems with one images.json entry; `exists` and `hashOf` are injectable for the self-test. */
export function landscapeProblems(e, { exists, hashOf }) {
  const out = [];
  const id = e?.id ?? "(no id)";
  for (const f of LANDSCAPE_FIELDS) {
    const v = e?.[f];
    if (v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0)) out.push(`${id}: missing ${f}`);
  }
  if (typeof e?.file === "string" && !/^\/media\/[a-z0-9-]+\.(jpg|jpeg|webp|avif)$/.test(e.file)) out.push(`${id}: file must be /media/<name>.<jpg|webp|avif>`);
  if (Number.isInteger(e?.width) && e.width < 1920) out.push(`${id}: ${e.width} px wide, under the 1920 px the rule requires`);
  if (typeof e?.source_url === "string" && !e.source_url.startsWith("https://")) out.push(`${id}: source_url is not https`);
  for (const d of e?.depicts ?? []) if (!["house", "senate", "president"].includes(d)) out.push(`${id}: depicts "${d}" is not a place the rule knows`);
  if (typeof e?.verified_on === "string" && !/^\d{4}-\d{2}-\d{2}$/.test(e.verified_on)) out.push(`${id}: verified_on is not a date`);
  if (typeof e?.file === "string" && e.sha256) {
    if (!exists(e.file)) out.push(`${id}: ${e.file} is not in site/public`);
    else if (hashOf(e.file) !== e.sha256) out.push(`${id}: ${e.file} does not match its sha256`);
  }
  return out;
}

/** Problems with the portraits manifest's set-level fields. */
export function portraitSetProblems(doc) {
  const out = [];
  for (const f of ["source_project", "source_url_pattern", "original_source", "licence", "credit"]) {
    if (!doc?.[f]) out.push(`portraits.json: missing ${f}`);
  }
  if (doc && /stock|getty|shutterstock|ai-generated/i.test(`${doc.source_project} ${doc.credit}`)) out.push("portraits.json: source is not an official one");
  return out;
}

/** Problems with the hero markup of the built homepage. */
export function heroProblems(html, { allowed }) {
  const out = [];
  const start = html.indexOf('<section class="hero"');
  if (start < 0) return ["index.html: no hero section (section.hero)"];
  const end = html.indexOf("</section>", start);
  const hero = html.slice(start, end);
  const a = html.indexOf('data-home-section="A"');
  const aEnd = a < 0 ? -1 : html.indexOf("</section>", a);
  const ab = (a < 0 ? "" : html.slice(a, aEnd)) + hero;
  const text = ab.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
  if (/\bLIVE\b/.test(text)) out.push('sections A-B say "LIVE"');
  if (/\bin session\b/i.test(text)) out.push('sections A-B say "in session"');
  if (/data-dev-fixture/.test(html)) out.push("index.html carries a development fixture");

  const imgs = [...hero.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  const attr = (tag, n) => new RegExp(`\\s${n}="([^"]*)"`).exec(tag)?.[1] ?? null;
  const eager = imgs.filter((t) => attr(t, "loading") === "eager");
  if (imgs.length && eager.length !== 1) out.push(`hero: ${eager.length} eager images, want exactly 1`);
  if (imgs.length && attr(imgs[0], "loading") !== "eager") out.push("hero: the first image is not the eager one");
  if (eager.length === 1 && attr(eager[0], "fetchpriority") !== "high") out.push('hero: the eager image lacks fetchpriority="high"');
  for (const t of imgs) {
    const src = attr(t, "src");
    if (!src || !allowed.has(src)) out.push(`hero: image ${src} has no manifest entry`);
    if (!attr(t, "width") || !attr(t, "height")) out.push(`hero: image ${src} has no width/height`);
    if (!attr(t, "alt")) out.push(`hero: image ${src} has no alt text`);
    const l = attr(t, "loading");
    if (l !== "eager" && l !== "lazy") out.push(`hero: image ${src} has no loading attribute`);
  }

  const slides = hero.split(/<article\b/).slice(1);
  if (!slides.length && !/class="hero-none"/.test(hero)) out.push("hero: no slides and no empty-state line");
  slides.forEach((s, i) => {
    const src = /<a[^>]*href="(https:\/\/[^"]+)"[^>]*data-official-source/.exec(s)?.[1]
      ?? /<a[^>]*data-official-source[^>]*href="(https:\/\/[^"]+)"/.exec(s)?.[1];
    if (!src || !/^https:\/\/([a-z0-9-]+\.)*(congress|house|senate)\.gov\//.test(src)) out.push(`hero slide ${i + 1}: no official source link`);
    if (/<img\b/.test(s)) {
      if (!/class="hero-credit"/.test(s)) out.push(`hero slide ${i + 1}: image without a credit line`);
      if (!/Public domain|licen[cs]e/i.test(s)) out.push(`hero slide ${i + 1}: image without its licence`);
    }
  });
  return out;
}

// ---- self-test: each validator must catch known-bad input -------------------------
{
  const caught = [];
  const ok = { exists: () => true, hashOf: () => "a".repeat(64) };
  const good = { id: "x", file: "/media/x.jpg", width: 2400, height: 1200, alt: "The House chamber", depicts: ["house"], source_url: "https://www.aoc.gov/x", source_publisher: "Architect of the Capitol", licence: "Public domain", credit: "Architect of the Capitol", verified_on: "2026-12-17", verified_by: "a person", sha256: "a".repeat(64) };
  caught.push(landscapeProblems(good, ok).length === 0);
  caught.push(landscapeProblems({ ...good, licence: "" }, ok).length > 0);
  caught.push(landscapeProblems({ ...good, width: 1200 }, ok).length > 0);
  caught.push(landscapeProblems({ ...good, source_url: "http://x" }, ok).length > 0);
  caught.push(landscapeProblems(good, { exists: () => false, hashOf: () => "" }).length > 0);
  caught.push(landscapeProblems(good, { exists: () => true, hashOf: () => "b".repeat(64) }).length > 0);
  caught.push(portraitSetProblems({ source_project: "x" }).length > 0);
  const slide = (img) => `<section class="hero"><article>${img}<a href="https://www.congress.gov/bill/1" data-official-source>s</a><span class="hero-credit">Public domain</span></article></section>`;
  const allowed = new Set(["/photos/450/A.jpg"]);
  caught.push(heroProblems(slide('<img src="/photos/450/A.jpg" width="1" height="1" alt="a" loading="eager" fetchpriority="high">'), { allowed }).length === 0);
  caught.push(heroProblems(slide('<img src="/stock.jpg" width="1" height="1" alt="a" loading="eager" fetchpriority="high">'), { allowed }).length > 0);
  caught.push(heroProblems(slide('<img src="/photos/450/A.jpg" width="1" height="1" alt="a" loading="lazy">'), { allowed }).length > 0);
  caught.push(heroProblems(slide('<img src="/photos/450/A.jpg" width="1" height="1" alt="" loading="eager" fetchpriority="high">'), { allowed }).length > 0);
  caught.push(heroProblems('<section class="hero"><article><a href="/b/x">x</a></article></section>', { allowed }).length > 0);
  caught.push(heroProblems('<section data-home-section="A">LIVE</section><section class="hero"><p class="hero-none">x</p></section>', { allowed }).length > 0);
  caught.push(heroProblems('<section class="hero" data-dev-fixture><p class="hero-none">x</p></section>', { allowed }).length > 0);
  const missed = caught.filter((c) => !c).length;
  if (missed) problems.push(`self-test: ${missed} of ${caught.length} cases not handled as expected`);
  var selfTest = `${caught.length - missed} of ${caught.length}`;
}

// ---- 1-2: landscape photographs -------------------------------------------------
const publicExists = (f) => fs.existsSync(path.join(PUBLIC, f.replace(/^\//, "")));
const publicHash = (f) => sha(fs.readFileSync(path.join(PUBLIC, f.replace(/^\//, ""))));
let images = [];
if (!fs.existsSync(IMAGES)) problems.push("data/media/images.json is missing");
else {
  const doc = JSON.parse(fs.readFileSync(IMAGES, "utf-8"));
  if (!Array.isArray(doc.images)) problems.push("images.json: images is not a list");
  images = doc.images ?? [];
  for (const e of images) problems.push(...landscapeProblems(e, { exists: publicExists, hashOf: publicHash }));
}
const mediaDir = path.join(PUBLIC, "media");
let mediaFiles = [];
if (fs.existsSync(mediaDir)) {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) =>
    x.isDirectory() ? walk(path.join(d, x.name)) : [path.join(d, x.name)]);
  mediaFiles = walk(mediaDir).map((f) => "/" + path.relative(PUBLIC, f).split(path.sep).join("/"));
  const listed = new Set(images.map((e) => e.file));
  for (const f of mediaFiles) if (!listed.has(f)) problems.push(`${f}: no entry in data/media/images.json (source, licence, credit, alt)`);
}

// ---- 3: portraits -----------------------------------------------------------------
const p450 = path.join(PUBLIC, "photos", "450");
const files450 = fs.existsSync(p450) ? fs.readdirSync(p450).filter((f) => !f.startsWith(".")) : [];
let portraits = {};
if (!fs.existsSync(PORTRAITS)) {
  if (files450.length) problems.push("site/public/photos/450/ has files but data/media/portraits.json is missing");
} else {
  const doc = JSON.parse(fs.readFileSync(PORTRAITS, "utf-8"));
  problems.push(...portraitSetProblems(doc));
  portraits = doc.portraits ?? {};
  for (const [id, e] of Object.entries(portraits)) {
    const abs = path.join(p450, `${id}.jpg`);
    if (e.file !== `/photos/450/${id}.jpg`) { problems.push(`portraits.json ${id}: file ${e.file}`); continue; }
    if (!fs.existsSync(abs)) { problems.push(`portraits.json ${id}: ${e.file} is missing`); continue; }
    const buf = fs.readFileSync(abs);
    if (sha(buf) !== e.sha256) problems.push(`portraits.json ${id}: sha256 does not match the file`);
    const dims = jpegSize(buf);
    if (!dims || dims[0] !== e.width || dims[1] !== e.height) problems.push(`portraits.json ${id}: listed ${e.width}x${e.height}, file is ${dims?.join("x")}`);
  }
}
for (const f of files450) {
  const id = f.replace(/\.jpg$/, "");
  if (!f.endsWith(".jpg") || !portraits[id]) problems.push(`/photos/450/${f}: no entry in data/media/portraits.json`);
}

// ---- 4-6: the built homepage -------------------------------------------------------
const index = path.join(DIST, "index.html");
let heroImgs = 0;
let slides = 0;
if (!fs.existsSync(index)) problems.push("dist/index.html: not built (run npm run build first)");
else {
  const html = fs.readFileSync(index, "utf-8");
  const allowed = new Set([...images.map((e) => e.file), ...Object.values(portraits).map((e) => e.file)]);
  problems.push(...heroProblems(html, { allowed }));
  const start = html.indexOf('<section class="hero"');
  const hero = start < 0 ? "" : html.slice(start, html.indexOf("</section>", start));
  heroImgs = (hero.match(/<img\b/g) ?? []).length;
  slides = (hero.match(/<article\b/g) ?? []).length;
}

if (problems.length) {
  console.error("test:media FAILED:");
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(
  `test:media OK: ${images.length} landscape photograph(s) and ${mediaFiles.length} file(s) under public/media; ` +
  `${Object.keys(portraits).length} portrait(s) in data/media/portraits.json match ${files450.length} file(s) in public/photos/450 by size and hash; ` +
  `homepage hero: ${slides} slide(s), ${heroImgs} image(s), each from a manifest with credit and licence, one eager; ` +
  `every slide links its official record; self-test caught ${selfTest}.`,
);
