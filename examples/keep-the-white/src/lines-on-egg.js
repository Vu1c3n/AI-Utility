// Fine lines and dots that are waxed on before you start, as on real eggs. They stay white through every dye.
import { at, EGGS } from './rules.js';

const ray = (f, b, d1, d2, lat = 0) => { const p = []; for (let k = 0; k <= 12; k++) p.push(at(f, lat, b, d1 + ((d2 - d1) * k) / 12)); return p; };
const zigzag = (lat, h, n) => [...Array(n * 2 + 1)].map((_, k) => [-180 + (180 * k) / n, lat + (k % 2 ? h : -h)]);
const net = (lon, lat, w, h) => { // crossed lines inside a diamond: the sieve pattern
  const out = []; for (const t of [-0.5, 0, 0.5]) { const s = 1 - Math.abs(t); out.push([[lon + w * (t - s / 2), lat + (h * (t + s / 2))], [lon + w * (t + s / 2), lat + h * (t - s / 2)]], [[lon + w * (t - s / 2), lat - h * (t + s / 2)], [lon + w * (t + s / 2), lat - h * (t - s / 2)]]); } return out;
};
export function fine(egg) {
  const lines = egg.cells.flatMap((c) => (c.p.length > 150 ? [c.p.slice(0, c.p.length / 2), c.p.slice(c.p.length / 2)] : [[...c.p, c.p[0]]])), dots = [], n = EGGS.indexOf(egg);
  if (n === 0) for (const f of [0, 180]) {
    for (let i = 0; i < 6; i++) { dots.push(at(f, 0, i * 60 + 30, 25), at(f, 0, i * 60 + 30, 32), at(f, 0, i * 60 + 30, 38.5)); lines.push(ray(f, i * 60 + 30, 11, 20)); }
    for (const s of [-28, 0, 28]) lines.push(...net(f + 90, s, 13 / Math.cos((s * Math.PI) / 180), 9.6));
  }
  if (n === 0) lines.push(zigzag(61, 2.2, 22), zigzag(-61, 2.2, 22));
  if (n === 1) for (const f of [0, 180]) for (let i = 0; i < 8; i++) { if (i % 2) lines.push(ray(f, i * 45, 5, 40)); lines.push(ray(f, i * 45 + 22.5, 27, 52)); dots.push(at(f, 0, i * 45, 48), at(f, 0, i * 45, 53)); }
  if (n === 1) lines.push(zigzag(70, 2, 14), zigzag(-70, 2, 14));
  if (n === 2) { for (let i = 0; i < 6; i++) lines.push(...net(i * 60, 0, 19, 9.6)); for (let i = 0; i < 8; i++) for (const s of [1, -1]) dots.push([i * 45 + 22.5, 44 * s], [i * 45 + 22.5, 39 * s]); lines.push(zigzag(62, 2.2, 18), zigzag(-62, 2.2, 18)); }
  return { lines, dots };
}
