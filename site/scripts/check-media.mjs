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
//   4. on the built homepage (V5, IMPLEMENTATIONv5.md §2.4 G-01; AD-27: a story is a
//      headline and its numbers, never a picture), main holds an image outside "Your
//      representatives" (data-home-section="F"), or an image inside it is not a
//      portrait-manifest entry or lacks its width, height, alt or loading="lazy";
//   5. a story unit does not have exactly one record link: this site's page for the
//      record (a built /v/ or /b/ page) or the official source (congress.gov,
//      house.gov, senate.gov); or the front page has neither a story unit nor its
//      dated empty line, or has both;
//   6. the built homepage carries a development fixture, or the words "LIVE" or
//      "in session" anywhere in main.
// Until 2026-12-24 items 4 to 6 checked the rotating hero (one eager image, a credit
// in every slide, an official source link per slide). The hero left the homepage by
// owner direction (L-3); each of those is replaced by the statement above about the
// page that took its place.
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

const OFFICIAL_HOST = /^https:\/\/([a-z0-9-]+\.)*(congress|house|senate)\.gov\//;
const attr = (tag, n) => new RegExp(`\\s${n}="([^"]*)"`).exec(tag)?.[1] ?? null;
/** True when an opening tag carries the attribute, with or without a value. */
const has = (tag, n) => new RegExp(`\\s${n}(?=[\\s=>/])`).test(tag);

/** The parts of the built homepage this check reads: main, "Your representatives"
 *  inside it, and the story units (each from its <article> tag to </article>). */
export function frontParts(html) {
  const mStart = html.indexOf("<main");
  const mEnd = html.indexOf("</main>", mStart);
  const main = mStart < 0 || mEnd < 0 ? null : html.slice(mStart, mEnd);
  if (main === null) return { main: null, reps: "", outside: "", units: [] };
  const fAt = main.search(/<section\b[^>]*\sdata-home-section="F"/);
  const fEnd = fAt < 0 ? -1 : main.indexOf("</section>", fAt);
  const reps = fAt < 0 ? "" : main.slice(fAt, fEnd < 0 ? undefined : fEnd);
  const outside = fAt < 0 ? main : main.slice(0, fAt) + (fEnd < 0 ? "" : main.slice(fEnd));
  const units = main.split(/(?=<article\b)/)
    .filter((s) => s.startsWith("<article") && has(s.slice(0, s.indexOf(">") + 1), "data-story"))
    .map((s) => s.slice(0, s.indexOf("</article>") < 0 ? undefined : s.indexOf("</article>")));
  return { main, reps, outside, units };
}

/** Problems with the built homepage (V5; was heroProblems() until 2026-12-24).
 *  `allowed` is the set of manifest image files; `built(href)` says whether a /v/ or
 *  /b/ page is in the build. Both are injectable for the self-test. */
export function frontProblems(html, { allowed, built }) {
  const out = [];
  const { main, reps, outside, units } = frontParts(html);
  if (main === null) return ["index.html: no <main>"];
  const noScript = (s) => s.replace(/<script[\s\S]*?<\/script>/g, "");
  const text = noScript(main).replace(/<[^>]+>/g, " ");
  if (/\bLIVE\b/.test(text)) out.push('the homepage says "LIVE"');
  if (/\bin session\b/i.test(text)) out.push('the homepage says "in session"');
  if (/data-dev-fixture/.test(html)) out.push("index.html carries a development fixture");

  // AD-27: no image stands in for a story. Portraits live in "Your representatives".
  for (const t of noScript(outside).matchAll(/<img\b[^>]*>/g)) {
    out.push(`homepage: image ${attr(t[0], "src")} outside "Your representatives"`);
  }
  for (const m of noScript(reps).matchAll(/<img\b[^>]*>/g)) {
    const t = m[0];
    const src = attr(t, "src");
    if (!src || !allowed.has(src)) out.push(`your representatives: image ${src} has no portrait-manifest entry`);
    if (!attr(t, "width") || !attr(t, "height")) out.push(`your representatives: image ${src} has no width/height`);
    if (!attr(t, "alt")) out.push(`your representatives: image ${src} has no alt text`);
    if (attr(t, "loading") !== "lazy") out.push(`your representatives: image ${src} is not loading="lazy"`);
  }

  // The dated empty line stands in for the stories, and only then.
  const empty = /\sdata-front-empty(?=[\s=>])/.test(main);
  if (!units.length && !empty) out.push("homepage: no story unit and no empty-state line");
  if (units.length && empty) out.push("homepage: the empty-state line is shown beside story units");

  units.forEach((u, i) => {
    const id = attr(u.slice(0, u.indexOf(">") + 1), "data-story-id") ?? `unit ${i + 1}`;
    const links = [...u.matchAll(/<a\b[^>]*>/g)].map((m) => m[0])
      .filter((t) => has(t, "data-record") || has(t, "data-official-source"));
    if (links.length !== 1) { out.push(`story ${id}: ${links.length} record links, want exactly 1`); return; }
    const t = links[0];
    const href = attr(t, "href") ?? "";
    if (has(t, "data-record") && has(t, "data-official-source")) out.push(`story ${id}: one link marked both ways`);
    else if (has(t, "data-record")) {
      if (!/^\/(v|b)\/[^/"?#]+$/.test(href)) out.push(`story ${id}: record link ${href} is not a /v/ or /b/ page`);
      else if (!built(href)) out.push(`story ${id}: record link ${href} is not a built page`);
    } else if (!OFFICIAL_HOST.test(href)) out.push(`story ${id}: ${href} is not an official source link`);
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
  // The front page: a lead with one unit, then "Your representatives" with `reps` in it.
  const unit = (link, extra = "") => `<article class="su" data-story data-story-id="2026-12-17--b-x">${extra}<h2>${link}</h2></article>`;
  const front = (lead, reps = "") => `<main><div data-home><section id="top" data-home-section="lead">${lead}</section><section id="your-representatives" data-home-section="F" data-reps>${reps}</section></div></main>`;
  const record = '<a href="/v/h-1" data-record data-story-headline>x</a>';
  const official = '<a href="https://www.congress.gov/bill/1" rel="nofollow" data-official-source data-story-headline>x</a>';
  const portrait = '<img src="/photos/450/A.jpg" width="1" height="1" alt="a" loading="lazy">';
  const deps = { allowed: new Set(["/photos/450/A.jpg"]), built: (href) => href === "/v/h-1" };
  const bad = (html) => frontProblems(html, deps).length > 0;
  caught.push(!bad(front(unit(record))));
  caught.push(!bad(front(unit(official), portrait)));
  caught.push(!bad(front("<p data-front-empty>x</p>")));
  caught.push(bad(front(unit(record, portrait))));                                  // an image in a story unit
  caught.push(bad(front(unit(record), '<img src="/stock.jpg" width="1" height="1" alt="a" loading="lazy">')));
  caught.push(bad(front(unit(record), '<img src="/photos/450/A.jpg" width="1" height="1" alt="a" loading="eager">')));
  caught.push(bad(front(unit(record), '<img src="/photos/450/A.jpg" width="1" height="1" alt="" loading="lazy">')));
  caught.push(bad(front(unit(record), '<img src="/photos/450/A.jpg" alt="a" loading="lazy">')));
  caught.push(bad(front(unit("<a href=\"/b/x\">x</a>"))));                           // no record link
  caught.push(bad(front(unit(record + official))));                                 // two record links
  caught.push(bad(front(unit('<a href="/v/h-2" data-record>x</a>'))));               // a page that is not built
  caught.push(bad(front(unit('<a href="/congress" data-record>x</a>'))));            // not a /v/ or /b/ page
  caught.push(bad(front(unit('<a href="https://example.com/x" data-official-source>x</a>'))));
  caught.push(bad(front("")));                                                      // neither a story nor the empty line
  caught.push(bad(front(unit(record) + "<p data-front-empty>x</p>")));              // both
  caught.push(bad(front(unit(record) + "<p>LIVE</p>")));
  caught.push(bad(front(unit(record), "<p>The House is in session</p>")));
  caught.push(bad(front(unit(record)).replace("data-home>", "data-home data-dev-fixture>")));
  caught.push(bad("<body><p>no main</p></body>"));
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
let frontImgs = 0;
let units = 0;
if (!fs.existsSync(index)) problems.push("dist/index.html: not built (run npm run build first)");
else {
  const html = fs.readFileSync(index, "utf-8");
  // "Your representatives" may show official portraits only: the portrait manifest.
  const allowed = new Set(Object.values(portraits).map((e) => e.file));
  // A /v/<roll> or /b/<bill> page is built as a folder with its index.html.
  const built = (href) => fs.existsSync(path.join(DIST, href.replace(/^\//, ""), "index.html"))
    || fs.existsSync(path.join(DIST, `${href.replace(/^\//, "")}.html`));
  problems.push(...frontProblems(html, { allowed, built }));
  const parts = frontParts(html);
  frontImgs = (parts.reps.replace(/<script[\s\S]*?<\/script>/g, "").match(/<img\b/g) ?? []).length;
  units = parts.units.length;
}

if (problems.length) {
  console.error("test:media FAILED:");
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(
  `test:media OK: ${images.length} landscape photograph(s) and ${mediaFiles.length} file(s) under public/media; ` +
  `${Object.keys(portraits).length} portrait(s) in data/media/portraits.json match ${files450.length} file(s) in public/photos/450 by size and hash; ` +
  `homepage: ${units} story unit(s), none with an image; ${frontImgs} image(s) in "Your representatives", each from the portrait manifest; ` +
  `every story unit has one record link (a built page or the official source); self-test caught ${selfTest}.`,
);
