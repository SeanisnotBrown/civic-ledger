// Prints, per direction, the WCAG contrast of every text color on its ground and the
// CIEDE2000 distance between colors that must not be confused (grade vs party, and
// the interaction color vs both). Run: node check.mjs  (no dependencies)
import { DIRECTIONS } from "./tokens.mjs";

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = (h) => { const [r, g, b] = hex(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

function lab(h) {
  const [r, g, b] = hex(h).map(lin);
  const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047;
  const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
// CIEDE2000 (Sharma et al. 2005).
export function dE(h1, h2) {
  const [L1, a1, b1] = lab(h1), [L2, a2, b2] = lab(h2);
  const rad = Math.PI / 180, deg = 180 / Math.PI;
  const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cb = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)));
  const ap1 = a1 * (1 + G), ap2 = a2 * (1 + G);
  const Cp1 = Math.hypot(ap1, b1), Cp2 = Math.hypot(ap2, b2);
  const hp = (a, b) => { const h = Math.atan2(b, a) * deg; return h < 0 ? h + 360 : h; };
  const hp1 = hp(ap1, b1), hp2 = hp(ap2, b2);
  const dL = L2 - L1, dC = Cp2 - Cp1;
  let dh = hp2 - hp1; if (Cp1 * Cp2 === 0) dh = 0; else if (dh > 180) dh -= 360; else if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(Cp1 * Cp2) * Math.sin((dh / 2) * rad);
  const Lb = (L1 + L2) / 2, Cpb = (Cp1 + Cp2) / 2;
  let hb = hp1 + hp2; if (Cp1 * Cp2 !== 0) { if (Math.abs(hp1 - hp2) > 180) hb += hp1 + hp2 < 360 ? 360 : -360; hb /= 2; }
  const T = 1 - 0.17 * Math.cos((hb - 30) * rad) + 0.24 * Math.cos(2 * hb * rad) + 0.32 * Math.cos((3 * hb + 6) * rad) - 0.2 * Math.cos((4 * hb - 63) * rad);
  const Sl = 1 + (0.015 * (Lb - 50) ** 2) / Math.sqrt(20 + (Lb - 50) ** 2), Sc = 1 + 0.045 * Cpb, Sh = 1 + 0.015 * Cpb * T;
  const Rt = -2 * Math.sqrt(Cpb ** 7 / (Cpb ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hb - 275) / 25) ** 2)) * rad);
  return Math.sqrt((dL / Sl) ** 2 + (dC / Sc) ** 2 + (dH / Sh) ** 2 + Rt * (dC / Sc) * (dH / Sh));
}

const f2 = (x) => x.toFixed(2);
const out = [];
for (const d of DIRECTIONS) {
  const c = d.c;
  out.push(`\n### ${d.n} ${d.name} — contrast (WCAG ratio; text needs 4.5, marks and large letters 3.0)`);
  const rows = [
    ["Text on canvas", c.text, c.canvas, 4.5],
    ["Text on surface", c.text, c.surface, 4.5],
    ["Secondary text on canvas", c.text2, c.canvas, 4.5],
    ["Secondary text on surface", c.text2, c.surface, 4.5],
    ["Secondary text on hero / illustration ground", c.text2, c.demoGround, 4.5],
    ["Interaction (link) on canvas", c.accent, c.canvas, 4.5],
    ["Interaction (link) on surface", c.accent, c.surface, 4.5],
    ["Text on interaction fill (primary / selected)", c.accentText, c.accent, 4.5],
    ...["A", "B", "C", "D", "F"].map((g) => [`Grade ${g} letter on its fill`, c.gText, c["g" + g], 4.5]),
    ...["A", "B", "C", "D", "F"].map((g) => [`Grade ${g} fill against canvas (mark)`, c["g" + g], c.canvas, 3]),
    ...["D", "R", "I"].map((p) => [`Party ${p} mark against canvas`, c["p" + p], c.canvas, 3]),
    ...(c.pDTint ? ["D", "R", "I"].map((p) => [`Party ${p} text on its tint chip`, c["p" + p], c["p" + p + "Tint"], 4.5]) : []),
    ["Outcome / position ink on canvas", c.ink, c.canvas, 4.5],
    ["Rule against canvas (decorative, no minimum)", c.rule, c.canvas, 0],
  ];
  out.push("| Pair | Fore | Ground | Ratio | Needs |", "|---|---|---|---|---|");
  let fails = 0;
  for (const [name, fg, bg, need] of rows) {
    const r = contrast(fg, bg); const ok = r >= need; if (!ok) fails++;
    out.push(`| ${name} | \`${fg}\` | \`${bg}\` | ${f2(r)}${ok ? "" : " FAIL"} | ${need || "—"} |`);
  }
  out.push(`\n${d.name} — color distance (CIEDE2000; 20+ reads as a different color at a glance)`);
  const pairs = [];
  for (const g of ["A", "B", "C", "D", "F"]) for (const p of ["D", "R"]) pairs.push([`grade ${g} vs party ${p}`, c["g" + g], c["p" + p]]);
  if (d.n === 1) for (const k of ["gA", "gB", "gC", "gD", "gF", "pD", "pR", "pI"]) pairs.push([`interaction vs ${k}`, c.accent, c[k]]);
  for (const g of ["A", "B", "C", "D", "F"]) pairs.push([`grade ${g} vs party I`, c["g" + g], c.pI]);
  let min = Infinity, minName = "";
  for (const [name, a, b] of pairs) { const e = dE(a, b); if (e < min) { min = e; minName = name; } }
  out.push(`| Pairs checked | Closest pair | dE2000 |`, `|---|---|---|`, `| ${pairs.length} | ${minName} | ${f2(min)} |`);
  out.push(`Contrast failures: ${fails}`);
}
console.log(out.join("\n"));
