// Images for the homepage hero, V4 (IMPLEMENTATIONv4.md §5.2 image rule, §3.5, §4.6;
// WP-3). Copilot call CC-1: only official member portraits and public-domain U.S.
// government images, self-hosted, each with its source, licence and credit stored
// beside it and shown to the reader. No stock, no press photographs, no AI images.
//
// A slide picks, in this order:
//   (a) portrait   the story names one member (a measure's sponsor) and
//                  data/media/portraits.json lists that member's 450 file, large
//                  enough for the panel at 1.25x, with a hash that matches the file
//                  on disk (written by `python -m ingest.photos --size 450x550`);
//   (b) landscape  data/media/images.json lists a photograph with a verified source,
//                  licence and credit, at least 1920 px wide, that depicts where the
//                  action happened. The file holds none today (§3.5; OQ-1);
//   (c) type-only  otherwise: display type on navy with the tally as the graphic.
// Nothing else is ever shown: no generic photograph stands in for a missing one.
//
// `npm run test:media` (scripts/check-media.mjs) checks the manifests, the files and
// every image the built homepage uses.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

/** Where an action happened, for matching a landscape photograph to a story. */
export type Place = "house" | "senate" | "president";

/** The panel shows a portrait at most this wide (CSS px). With a 1.25x floor on
 *  pixel density (§5.2 (a)), a file must be at least 1.25 times as wide. */
export const PORTRAIT_PANEL_MAX_CSS = 288;
export const PORTRAIT_MIN_DENSITY = 1.25;
export const LANDSCAPE_MIN_WIDTH = 1920;

export interface HeroImage {
  kind: "portrait" | "landscape";
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Printed beside the image. */
  credit: string;
  licence: string;
  /** Where the image comes from (a page a reader can open), and its link text. */
  source_url: string;
  source_label: string;
  /** True only for the development fixture (never in a production build). */
  fixture?: boolean;
  /** A WebP copy of the same pixels, offered beside `src` (scripts/portraits-webp.mjs). */
  webp?: string;
}

export interface PortraitEntry { file: string; width: number; height: number; sha256: string }
export interface PortraitManifest {
  size: string;
  source_project: string;
  source_url_pattern: string;
  original_source: string;
  licence: string;
  credit: string;
  portraits: Record<string, PortraitEntry>;
}

export interface LandscapeEntry {
  id: string;
  /** Path under site/public, e.g. "/media/house-chamber.jpg". */
  file: string;
  width: number;
  height: number;
  alt: string;
  depicts: Place[];
  source_url: string;
  source_publisher: string;
  licence: string;
  credit: string;
  /** YYYY-MM-DD the source and licence were checked, and by whom. */
  verified_on: string;
  verified_by: string;
  sha256: string;
}
export interface ImagesManifest { images: LandscapeEntry[] }

function findDataDir(): string {
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 8; i++) {
    if (fs.existsSync(path.join(dir, "data", "manifest.json"))) return path.join(dir, "data");
    const up = path.dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return path.resolve(process.cwd(), "..", "data");
}
const DATA_DIR = findDataDir();
const PUBLIC_DIR = path.join(DATA_DIR, "..", "site", "public");

function readJson<T>(file: string): T | null {
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf-8")) as T) : null;
}

let _portraits: PortraitManifest | null | undefined;
export function portraitManifest(): PortraitManifest | null {
  if (_portraits === undefined) _portraits = readJson<PortraitManifest>(path.join(DATA_DIR, "media", "portraits.json"));
  return _portraits;
}

let _images: ImagesManifest | null | undefined;
export function imagesManifest(): ImagesManifest {
  if (_images === undefined) _images = readJson<ImagesManifest>(path.join(DATA_DIR, "media", "images.json"));
  return _images ?? { images: [] };
}

function fileMatches(file: string, sha256: string): boolean {
  const abs = path.join(PUBLIC_DIR, file.replace(/^\//, ""));
  if (!fs.existsSync(abs)) return false;
  return crypto.createHash("sha256").update(fs.readFileSync(abs)).digest("hex") === sha256;
}

/** Rule (a): the member's 450 portrait, or null. */
export function portraitFor(memberId: string, name: string): HeroImage | null {
  const m = portraitManifest();
  const e = m?.portraits[memberId];
  if (!m || !e) return null;
  if (e.width < PORTRAIT_PANEL_MAX_CSS * PORTRAIT_MIN_DENSITY) return null;
  if (!fileMatches(e.file, e.sha256)) return null;
  // Named by the JPEG's hash, so a copy made from an older JPEG is never offered.
  const webp = `/photos/450-webp/${memberId}-${e.sha256.slice(0, 8)}.webp`;
  return {
    kind: "portrait",
    src: e.file,
    webp: fs.existsSync(path.join(PUBLIC_DIR, webp.slice(1))) ? webp : undefined,
    width: e.width,
    height: e.height,
    alt: `Official portrait of ${name}`,
    // Printed: "Official portrait: U.S. Government Publishing Office. Public domain.
    // Source: unitedstates/images" (the full credit line is m.credit).
    credit: m.original_source,
    licence: "Public domain",
    source_url: m.source_project,
    source_label: m.source_project.replace(/^https:\/\/github\.com\//, ""),
  };
}

/** Rule (b): a verified landscape photograph of the place, or null. */
export function landscapeFor(place: Place | null): HeroImage | null {
  if (!place) return null;
  for (const e of imagesManifest().images) {
    if (!e.depicts.includes(place)) continue;
    if (e.width < LANDSCAPE_MIN_WIDTH) continue;
    if (!e.source_url || !e.licence || !e.credit || !e.alt || !e.verified_on) continue;
    if (!fileMatches(e.file, e.sha256)) continue;
    return {
      kind: "landscape", src: e.file, width: e.width, height: e.height,
      alt: e.alt, credit: e.credit, licence: e.licence, source_url: e.source_url,
      source_label: e.source_publisher,
    };
  }
  return null;
}

/** The image for a slide by rules (a), (b), (c); null is the type-only slide. */
export function heroImage(story: {
  portrait_member: string | null;
  sponsor: { name: string } | null;
  place: Place | null;
}): HeroImage | null {
  if (story.portrait_member && story.sponsor) {
    const p = portraitFor(story.portrait_member, story.sponsor.name);
    if (p) return p;
  }
  return landscapeFor(story.place);
}

// --- Development fixture -------------------------------------------------------------
//
// No qualifying landscape photograph exists (§3.5), and the live hero may hold no
// type-only slide, so the three layouts cannot all be seen on real data. In `astro dev`
// started with HERO_FIXTURE=kinds, and only there, slide 2 shows this test card in the
// landscape layout and slide 3 drops its portrait to show the type-only layout. Both
// slides carry data-dev-fixture; `npm run test:flag-off` fails a production build that
// contains one. The card is drawn, not photographed, and says what it is.

export function heroFixtureMode(): boolean {
  return Boolean(import.meta.env?.DEV) && process.env.HERO_FIXTURE === "kinds";
}

const FIXTURE_SVG =
  `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">` +
  `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b5578"/>` +
  `<stop offset="1" stop-color="#1b3150"/></linearGradient></defs>` +
  `<rect width="1920" height="1080" fill="url(#g)"/>` +
  `<g stroke="#5ccfc7" stroke-opacity=".35" stroke-width="2">` +
  Array.from({ length: 13 }, (_, i) => `<line x1="${i * 160}" y1="0" x2="${i * 160}" y2="1080"/>`).join("") +
  Array.from({ length: 7 }, (_, i) => `<line x1="0" y1="${i * 180}" x2="1920" y2="${i * 180}"/>`).join("") +
  `</g><text x="1880" y="1040" text-anchor="end" font-family="sans-serif" font-size="40" fill="#c5ceda">` +
  `Development fixture: test card, not a photograph</text></svg>`;

export const FIXTURE_LANDSCAPE: HeroImage = {
  kind: "landscape",
  src: `data:image/svg+xml,${encodeURIComponent(FIXTURE_SVG)}`,
  width: 1920,
  height: 1080,
  alt: "Development test card standing in for a landscape photograph",
  credit: "Development fixture. Not published.",
  licence: "Not applicable",
  source_url: "/methods",
  source_label: "none",
  fixture: true,
};
