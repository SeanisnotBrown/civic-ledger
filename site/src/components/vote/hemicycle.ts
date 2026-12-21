// Seat geometry for the chamber diagram on a roll-call page (WP-9; prompt §12 "visual
// chamber breakdown"). Pure geometry: it places N dots in a half circle and hands them
// out, left to right, to groups in the order given. It knows nothing about votes; the
// page passes the recorded counts (rc.party_totals), so every dot is one recorded
// position and the diagram can never show more or fewer members than the record.
//
// Rows: the fewest concentric rows that hold N seats at an even spacing. Seats per row
// are proportional to the row's length. Seats are then ordered by angle, left to
// right, so each group fills a wedge of the half circle.

export interface Seat { x: number; y: number }
export interface Placed<G> { group: G; seats: Seat[] }

/** Width and height of the drawing in its own units (viewBox 0 0 W H). */
export const W = 200;
export const H = 104;
const CX = W / 2;
const CY = 100;
const OUTER = 96;
const INNER_FRAC = 0.36;

export function layout(n: number): { seats: Seat[]; r: number } {
  if (n <= 0) return { seats: [], r: 0 };
  const inner = OUTER * INNER_FRAC;
  let rows = 1;
  for (;;) {
    const d = (OUTER - inner) / rows;
    let cap = 0;
    for (let i = 0; i < rows; i++) cap += Math.floor((Math.PI * (inner + (i + 0.5) * d)) / d) + 1;
    if (cap >= n || rows > 40) break;
    rows++;
  }
  const d = (OUTER - inner) / rows;
  const radii = Array.from({ length: rows }, (_, i) => inner + (i + 0.5) * d);
  const total = radii.reduce((a, b) => a + b, 0);
  const per = radii.map((r) => Math.max(1, Math.round((n * r) / total)));
  // Put any rounding difference on the outer rows, one seat at a time.
  let diff = n - per.reduce((a, b) => a + b, 0);
  for (let i = rows - 1; diff !== 0; i = (i - 1 + rows) % rows) {
    if (diff > 0) { per[i]++; diff--; } else if (per[i] > 1) { per[i]--; diff++; }
  }
  const all: { x: number; y: number; a: number; r: number }[] = [];
  radii.forEach((r, i) => {
    const k = per[i];
    for (let j = 0; j < k; j++) {
      const a = k === 1 ? Math.PI / 2 : Math.PI - (Math.PI * j) / (k - 1);
      all.push({ x: CX + r * Math.cos(a), y: CY - r * Math.sin(a), a, r });
    }
  });
  // Left to right; on a tie, inner row first.
  all.sort((p, q) => (q.a - p.a) || (p.r - q.r));
  const r = Math.min(d * 0.42, 4.2);
  return { seats: all.map(({ x, y }) => ({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 })), r: Math.round(r * 100) / 100 };
}

/** Hand the seats out to the groups in order, `count` seats each. */
export function place<G>(groups: { group: G; count: number }[]): { placed: Placed<G>[]; r: number } {
  const n = groups.reduce((s, g) => s + Math.max(0, g.count), 0);
  const { seats, r } = layout(n);
  let at = 0;
  const placed = groups.map((g) => {
    const take = seats.slice(at, at + Math.max(0, g.count));
    at += take.length;
    return { group: g.group, seats: take };
  });
  return { placed, r };
}
