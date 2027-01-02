// The egg without any graphics: shapes, wax, dyes and judging. Angles in degrees.
export const T = {
  brush: 3.4, // radius of a wax line
  fill: 0.62, // a shape this covered closes by itself
  snap: 3, // a press this close to a shape counts as on it
  wax: 9, // seconds of drawing in a full tool
  heat: 0.8, // seconds in the flame to fill it
  still: 0.6, // seconds without moving before a drip starts
  dripGrow: 7, // drip radius per second
  dripMax: 10,
  slow: 6, // slower than this (degrees per second) counts as still
  pass: 0.8, stars: [0.8, 0.9, 0.975], ground: 0.3, // ground = share of the score for the uncovered background
};
export const DYES = { white: '#f4ecdc', yellow: '#f2b61c', orange: '#e0641a', red: '#b5121b', black: '#1d1413' };

const R = Math.PI / 180;
export const vec = (lon, lat) => [Math.cos(lat * R) * Math.sin(lon * R), Math.sin(lat * R), Math.cos(lat * R) * Math.cos(lon * R)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const gap = (a, b) => Math.acos(Math.min(1, Math.max(-1, dot(a, b)))) / R;
// Point at a bearing and distance from a center, so round motifs stay round on the egg.
export const at = (lon, lat, bearing, d) => {
  // An egg is taller than a ball, so motifs are squeezed a little in height to look round on it.
  const X = d * Math.sin(bearing * R), Y = d * Math.cos(bearing * R) * 0.8, a = lat * R, b = Math.atan2(X, Y), c = Math.hypot(X, Y) * R;
  const y = Math.asin(Math.sin(a) * Math.cos(c) + Math.cos(a) * Math.sin(c) * Math.cos(b));
  const x = Math.atan2(Math.sin(b) * Math.sin(c) * Math.cos(a), Math.cos(c) - Math.sin(a) * Math.sin(y));
  return [lon + x / R, y / R];
};
const poly = (lon, lat, pts, step = 4) => {
  const out = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(p[1] - q[1], (p[0] - q[0]) * 0.4) / step));
    // straight lines in the motif's own plane
    const P = [Math.sin(p[0] * R) * p[1], Math.cos(p[0] * R) * p[1]], Q = [Math.sin(q[0] * R) * q[1], Math.cos(q[0] * R) * q[1]];
    for (let k = 0; k < n; k++) {
      const x = P[0] + ((Q[0] - P[0]) * k) / n, y = P[1] + ((Q[1] - P[1]) * k) / n;
      out.push(at(lon, lat, Math.atan2(x, y) / R, Math.hypot(x, y)));
    }
  });
  return out;
};
const ring = (lat, h) => {
  const p = [];
  for (let x = -180; x <= 180; x += 4) p.push([x, lat + h / 2]);
  for (let x = 180; x >= -180; x -= 4) p.push([x, lat - h / 2]);
  return p;
};
const tooth = (lon, w, a, b) => { // triangle standing on latitude a, point at b
  const p = [];
  for (let k = 0; k <= 4; k++) p.push([lon - w / 2 + (w * k) / 4, a]);
  for (let k = 1; k <= 4; k++) p.push([lon + w / 2 - (w * k) / 8, a + ((b - a) * k) / 4]);
  for (let k = 1; k < 4; k++) p.push([lon - (w * k) / 8, b + ((a - b) * k) / 4]);
  return p;
};
const petal = (b, r1, r2, w) => { const p = []; for (let k = 0; k < 36; k++) { const t = k / 36, s = t < 0.5 ? t * 2 : 2 - t * 2, q = s ** 1.15 * Math.sqrt(1 - s ** 7) * 1.12; p.push([b + (t < 0.5 ? -1 : 1) * w * q, r1 + (r2 - r1) * s]); } return p; };

function sun() {
  const c = [];
  for (const f of [0, 180]) {
    c.push({ c: 1, p: poly(f, 0, [...Array(24)].map((_, i) => [i * 15, 9])) });
    for (let i = 0; i < 6; i++) c.push({ c: 0, p: poly(f, 0, petal(i * 60, 12, 42, 15)) });
    for (const s of [-28, 0, 28]) c.push({ c: 1, p: poly(f + 90, s, [[0, 11], [90, 12], [180, 11], [270, 12]]) });
  }
  c.push({ c: 0, p: ring(53, 6) }, { c: 0, p: ring(-53, 6) });
  return c;
}
function star() {
  const c = [];
  for (const f of [0, 180]) {
    for (let i = 0; i < 8; i++) {
      const b = i * 45;
      c.push({ c: i % 2, p: poly(f, 0, [[b, 2], [b - 20, 21], [b, 43], [b + 20, 21]]) });
      c.push({ c: 2, p: poly(f, 0, [[b + 22.5, 25], [b + 9, 42], [b + 22.5, 54], [b + 36, 42]]) });
    }
  }
  c.push({ c: 1, p: ring(62, 6) }, { c: 1, p: ring(-62, 6) });
  return c;
}
function belt() {
  const c = [];
  for (let i = 0; i < 6; i++) {
    c.push({ c: 1, p: poly(i * 60, 0, [[0, 12], [90, 19], [180, 12], [270, 19]]) });
    c.push({ c: 0, p: tooth(i * 60 + 30, 30, 14, 4) }, { c: 2, p: tooth(i * 60 + 30, 30, -14, -4) });
  }
  c.push({ c: 3, p: ring(18.5, 5) }, { c: 3, p: ring(-18.5, 5) });
  for (let i = 0; i < 8; i++) c.push({ c: i % 2 ? 1 : 0, p: tooth(i * 45, 38, 24, 48) }, { c: i % 2 ? 0 : 2, p: tooth(i * 45, 38, -24, -48) });
  c.push({ c: 2, p: ring(54, 6) }, { c: 2, p: ring(-54, 6) });
  return c;
}
export const EGGS = [
  { name: 'Sun', dyes: ['white', 'yellow', 'red'], cells: sun() },
  { name: 'Star', dyes: ['white', 'yellow', 'red', 'black'], cells: star() },
  { name: 'Belt', dyes: ['white', 'yellow', 'orange', 'red', 'black'], cells: belt() },
];

const inside = (p, x, y) => {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) r = !r;
  return r;
};
export function cellAt(egg, lon, lat) {
  for (let i = 0; i < egg.cells.length; i++) for (const o of [-360, 0, 360]) if (inside(egg.cells[i].p, lon + o, lat)) return i;
  return -1;
}

export class Work {
  constructor(n) {
    this.egg = EGGS[n]; this.step = 0; this.wax = T.wax; this.drips = 0; this.stillFor = 0; this.drip = 0; this.pts = [];
    this.of = this.egg.cells.map(() => []); this.closed = this.egg.cells.map(() => -1);
    for (let lat = -84; lat <= 84; lat += 2) {
      const n2 = Math.max(6, Math.round(180 * Math.cos(lat * R)));
      for (let k = 0; k < n2; k++) {
        const lon = -180 + (360 * k) / n2, s = { v: vec(lon, lat), cell: cellAt(this.egg, lon, lat), wax: -1, color: 0 };
        this.pts.push(s); if (s.cell >= 0) this.of[s.cell].push(s);
      }
    }
  }
  near(lon, lat) { // the shape under, or just beside, this point
    let i = cellAt(this.egg, lon, lat); if (i >= 0) return i;
    for (let a = 0; a < 360; a += 45) { const q = at(lon, lat, a, T.snap); i = cellAt(this.egg, q[0], q[1]); if (i >= 0) return i; }
    return -1;
  }
  // One bit of line. cell -1 means loose wax that covers anything. Returns shapes that closed.
  line(a, b, cell, dt) {
    if (this.wax <= 0) return [];
    this.wax = Math.max(0, this.wax - dt);
    const va = vec(...a), vb = vec(...b), moved = gap(va, vb);
    if (dt > 0 && moved / dt < T.slow) this.stillFor += dt; else { this.stillFor = 0; this.drip = 0; }
    const n = Math.max(1, Math.ceil(moved / 1.5)), hit = new Set();
    for (let k = 0; k <= n; k++) {
      const m = va.map((x, i) => x + ((vb[i] - x) * k) / n), l = Math.hypot(...m), c = m.map((x) => x / l);
      for (const s of this.pts) if (s.wax < 0 && (cell < 0 || s.cell === cell) && gap(s.v, c) <= T.brush) { s.wax = this.step; if (s.cell >= 0) hit.add(s.cell); }
    }
    if (this.stillFor > T.still) {
      if (!this.drip) { this.drips++; this.drip = T.brush; }
      this.drip = Math.min(T.dripMax, this.drip + T.dripGrow * dt);
      for (const s of this.pts) if (s.wax < 0 && gap(s.v, vb) <= this.drip) s.wax = this.step;
    }
    const done = [];
    for (const i of hit) if (this.closed[i] < 0 && this.covered(i) >= T.fill) { this.closed[i] = this.step; this.of[i].forEach((s) => { if (s.wax < 0) s.wax = this.step; }); done.push(i); }
    return done;
  }
  lift() { this.stillFor = 0; this.drip = 0; }
  covered(i) { const p = this.of[i]; return p.filter((s) => s.wax >= 0).length / p.length; }
  missing() { return this.egg.cells.map((c, i) => (c.c === this.step && this.covered(i) < T.fill ? i : -1)).filter((i) => i >= 0); }
  get more() { return this.step < this.egg.dyes.length - 1; }
  dip() { this.step++; for (const s of this.pts) if (s.wax < 0) s.color = this.step; this.lift(); return this.more; }
  cellOk(i) { const p = this.of[i]; return p.filter((s) => s.color === this.egg.cells[i].c).length / p.length >= 0.75; }
  judge() {
    const last = this.egg.dyes.length - 1, bg = this.pts.filter((s) => s.cell < 0), wrong = this.egg.cells.map((_, i) => i).filter((i) => !this.cellOk(i));
    const score = (1 - wrong.length / this.egg.cells.length) * (1 - T.ground) + (bg.filter((s) => s.color === last).length / bg.length) * T.ground;
    return { score, wrong, stars: T.stars.filter((x) => score >= x).length, drips: this.drips };
  }
}
