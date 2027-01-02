// Plays every egg as different people, without graphics. The lazy ones must fail.
import { EGGS, T, Work } from './src/rules.js';
const mid = (c) => { const n = c.p.length; return [c.p.reduce((s, q) => s + q[0], 0) / n, c.p.reduce((s, q) => s + q[1], 0) / n]; };
function paint(w, i, { speed = 45, wait = 0, skip = 0 } = {}) {
  if (Math.random() < skip) return 0;
  const c = w.egg.cells[i], ring = c.p.length > 100, m = mid(c); let t = 0;
  const path = ring ? [...Array(91)].map((_, k) => [-180 + k * 4, m[1]]) : [...c.p, ...c.p].map((q, k) => { const f = k < c.p.length ? 0.72 : 0.3; return [m[0] + (q[0] - m[0]) * f, m[1] + (q[1] - m[1]) * f]; });
  let a = path[0];
  if (wait) for (let k = 0; k < wait * 30; k++) { w.line(a, a, i, 1 / 30); t += 1 / 30; }
  for (const q of path.slice(1)) {
    const d = Math.hypot((q[0] - a[0]) * Math.cos((m[1] * Math.PI) / 180), q[1] - a[1]), n = Math.max(1, Math.ceil((d / speed) * 30)), s = a;
    for (let k = 1; k <= n; k++) { const b = [s[0] + ((q[0] - s[0]) * k) / n, s[1] + ((q[1] - s[1]) * k) / n]; if (w.wax <= 0) { w.wax = T.wax; t += 2; } w.line(a, b, i, 1 / 30); a = b; t += 1 / 30; }
    if (w.closed[i] >= 0) break;
  }
  w.lift(); return t + 0.6;
}
const people = {
  careful: (w, t) => { do { for (const i of w.missing()) t.s += paint(w, i); t.s += 4; } while (w.dip()); },
  hurried: (w, t) => { do { for (const i of w.missing()) t.s += paint(w, i, { speed: 90, skip: 0.06 }); t.s += 4; } while (w.dip()); },
  'stops too long': (w, t) => { do { for (const i of w.missing()) t.s += paint(w, i, { wait: 1.6 }); t.s += 4; } while (w.dip()); },
  'only dips': (w) => { while (w.dip()); },
  'waxes everything first': (w) => { w.egg.cells.forEach((_, i) => paint(w, i)); while (w.dip()); },
  'first color only': (w) => { w.missing().forEach((i) => paint(w, i)); while (w.dip()); },
};
let bad = 0;
EGGS.forEach((e, n) => {
  const flat = new Work(n); flat.of.forEach((p, i) => { if (p.length < 8) { bad++; console.log('shape too small', e.name, i, p.length); } });
  for (const [who, play] of Object.entries(people)) {
    const w = new Work(n), t = { s: 0 }; play(w, t); const j = w.judge();
    console.log(`${e.name.padEnd(5)} ${String(e.cells.length).padStart(2)} ${who.padEnd(23)} score ${j.score.toFixed(2)} stars ${j.stars} drips ${j.drips} ${t.s ? Math.round(t.s) + ' s' : ''}`);
    if (who === 'careful' && j.stars < 3) bad++;
    if (/only|first/.test(who) && j.stars > 0) bad++;
  }
});
console.log(bad ? 'FAIL ' + bad : 'OK'); process.exit(bad ? 1 : 0);
