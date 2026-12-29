// Draws the map lines used behind the site's margins: node scripts/atlas/contours.mjs [out dir]
// The heights come from a field that repeats every 600px, so a line that leaves one side of the tile comes back in at the
// same point on the other side. The first tile (27 Dec 2026) did not repeat, and its lines stopped dead at 600 and 1,200px.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.argv[2] ?? 'public/images/atlas';
const SIZE = 600;
const CELLS = 60;
const STEP = SIZE / CELLS;
// Hills and hollows: x, y, height, spread. Chosen by eye; wrapped distances make the field repeat.
const HILLS = [
  [95, 120, 1.0, 78], [225, 60, 0.5, 60], [340, 220, 1.1, 90], [470, 130, 0.55, 64], [545, 330, 0.9, 76],
  [185, 370, 0.95, 74], [60, 500, 0.5, 60], [320, 520, 1.0, 82], [505, 540, 0.6, 64],
];
const wrap = (d) => { const m = ((d % SIZE) + SIZE) % SIZE; return Math.min(m, SIZE - m); };
const height = (x, y) => HILLS.reduce((sum, [hx, hy, a, s]) => sum + a * Math.exp(-(wrap(x - hx) ** 2 + wrap(y - hy) ** 2) / (2 * s * s)), 0);
const grid = Array.from({ length: CELLS + 1 }, (_, j) => Array.from({ length: CELLS + 1 }, (_, i) => height((i % CELLS) * STEP, (j % CELLS) * STEP)));

const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01;

/** Marching squares for one height, then the short pieces joined end to end. */
function linesAt(level) {
  const pieces = [];
  for (let j = 0; j < CELLS; j += 1) for (let i = 0; i < CELLS; i += 1) {
    const [a, b, c, d] = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
    const cut = (p, q) => (level - p) / (q - p);
    const crossings = [];
    if (a > level !== b > level) crossings.push([(i + cut(a, b)) * STEP, j * STEP]);
    if (b > level !== c > level) crossings.push([(i + 1) * STEP, (j + cut(b, c)) * STEP]);
    if (c > level !== d > level) crossings.push([(i + 1 - cut(c, d)) * STEP, (j + 1) * STEP]);
    if (d > level !== a > level) crossings.push([i * STEP, (j + 1 - cut(d, a)) * STEP]);
    for (let k = 0; k + 1 < crossings.length; k += 2) pieces.push([crossings[k], crossings[k + 1]]);
  }
  const key = ([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`;
  const ends = new Map();
  pieces.forEach((piece, n) => piece.forEach((point) => ends.set(key(point), [...(ends.get(key(point)) ?? []), n])));
  const used = new Set();
  const lines = [];
  const walk = (line) => {
    for (;;) {
      const tip = line[line.length - 1];
      const next = (ends.get(key(tip)) ?? []).find((n) => !used.has(n));
      if (next === undefined) return line;
      used.add(next);
      const [p, q] = pieces[next];
      line.push(key(p) === key(tip) ? q : p);
    }
  };
  // Lines that leave the tile start at its edge; whatever is left afterwards is a closed ring.
  const order = pieces.map((_, n) => n).sort((m, n) => Number(open(n)) - Number(open(m)));
  function open(n) { return pieces[n].some((point) => ends.get(key(point)).length === 1); }
  for (const n of order) {
    if (used.has(n)) continue;
    used.add(n);
    const [p, q] = pieces[n];
    const start = ends.get(key(p)).length === 1 ? [p, q] : [q, p];
    lines.push(walk(start));
  }
  // Tiny rings go; a short piece that leaves the tile stays, because its other half is on the next one.
  return lines.filter((line) => line.length > 14 || !same(line[0], line.at(-1)));
}

/** Rounds the corners that marching squares leaves at a pass between two hills. The ends of an open line do not move. */
function smooth(line) {
  const ring = same(line[0], line.at(-1));
  let points = ring ? line.slice(0, -1) : line;
  for (let turn = 0; turn < 4; turn += 1) {
    points = points.map((p, n) => {
      if (!ring && (n === 0 || n === points.length - 1)) return p;
      const [a, b] = [points[(n + points.length - 1) % points.length], points[(n + 1) % points.length]];
      return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
    });
  }
  return ring ? [...points, points[0]] : points;
}

const r = (value) => String(Math.round(value * 10) / 10);
/** Every other point, joined by curves; the two ends stay exact so that neighbouring tiles meet. */
function path(line) {
  const closed = same(line[0], line.at(-1));
  const points = line.filter((_, n) => n === 0 || n === line.length - 1 || n % 2 === 0);
  if (closed) {
    points.pop();
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const first = mid(points.at(-1), points[0]);
    return `M${r(first[0])} ${r(first[1])}${points.map((p, n) => { const m = mid(p, points[(n + 1) % points.length]); return `Q${r(p[0])} ${r(p[1])} ${r(m[0])} ${r(m[1])}`; }).join('')}Z`;
  }
  let d = `M${r(points[0][0])} ${r(points[0][1])}`;
  for (let n = 1; n < points.length - 1; n += 1) {
    const last = n === points.length - 2;
    const [x, y] = last ? points[n + 1] : [(points[n][0] + points[n + 1][0]) / 2, (points[n][1] + points[n + 1][1]) / 2];
    d += `Q${r(points[n][0])} ${r(points[n][1])} ${r(x)} ${r(y)}`;
  }
  return d;
}

const levels = [0.2, 0.34, 0.48, 0.62, 0.76, 0.9, 1.04];
const thin = levels.filter((_, n) => n % 3 !== 1).flatMap(linesAt).map(smooth).map(path).join('');
const thick = levels.filter((_, n) => n % 3 === 1).flatMap(linesAt).map(smooth).map(path).join('');
const svg = (stroke) => `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}" fill="none" ${stroke}><path stroke-width="1.1" d="${thin}"/><path stroke-width="1.8" d="${thick}"/></svg>\n`;
writeFileSync(join(OUT, 'contours.svg'), svg('stroke="#1E4D3B"'));
writeFileSync(join(OUT, 'contours-forest.svg'), svg('stroke="#fffdf8" stroke-opacity="0.06"'));
console.log(`${thin.length + thick.length} characters of lines in each file`);
