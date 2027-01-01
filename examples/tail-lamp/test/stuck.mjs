import { createGame } from '../src/rules.js';
import fs from 'fs';
const src = fs
  .readFileSync(new URL('./players.mjs', import.meta.url), 'utf8')
  .split('const players')[0]
  .replace('return { end:', 'globalThis.G = g; globalThis.EV = ev; return { end:')
  .replaceAll("'../src/", "'" + new URL('../src/', import.meta.url).href);
fs.writeFileSync('/tmp/p.mjs', src);
const { play } = await import('/tmp/p.mjs');
const why = {};
for (const P of [
  { react: 3.4, err: 0.12, look: 0.6, phone: true },
  { react: 2, err: 0.05, look: 0 },
  { react: 6, err: 0.05, look: 0.8, phone: true },
])
  for (let i = 1; i <= 300; i++) {
    const r = play(P, i);
    if (r.end === 'timeout') {
      const k = JSON.stringify({
        L: Object.values(G.lever).join(''),
        l: G.left,
        r: G.right,
        tr: G.trains
          .map((t) => t.id + ':' + t.phase + (t.onward ? '+' : '') + (t.cleared ? 'c' : '') + (t.looped ? 'L' : ''))
          .join(' '),
        off: G.offered?.id,
      });
      why[k] = (why[k] || 0) + 1;
    }
  }
console.log(
  Object.entries(why)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10),
);
