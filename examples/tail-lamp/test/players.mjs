// Simulated players. Run: node test/players.mjs
import { createGame } from '../src/rules.js';
import { T, NIGHT } from '../src/tuning.js';
let seed = 1;
const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export function play(P, s) {
  seed = s * 7919 + 11;
  const ev = [];
  const g = createGame({ emit: (e) => ev.push(e) });
  let busy = 2,
    acts = 0;
  const loopGoods = P.loop ?? true;
  const ring = (side, code) => {
    acts++;
    if (R() < P.err) {
      g.ring(side, [1 + Math.floor(R() * 5)]);
      return 'x';
    }
    return g.ring(side, code);
  };
  const pull = (n, to) => {
    acts++;
    if (R() < P.err) {
      const m = 1 + Math.floor(R() * 6);
      g.setLever(m, 1 - g.lever[m]);
      return;
    }
    return g.setLever(n, to);
  };
  while (!g.ending && g.t < 1500) {
    g.tick(1 / 30);
    if (g.t < busy) continue;
    let did = true;
    const L = g.lever;
    if (P.random) {
      R() < 0.5
        ? g.setLever(1 + Math.floor(R() * 6), R() < 0.5 ? 1 : 0)
        : g.ring(R() < 0.5 ? 'left' : 'right', [[3, 1], [4], [3], [2, 1]][Math.floor(R() * 4)]);
      acts++;
    } else {
      const spent = [1, 2, 6, 5].find((n) => L[n] && g.used[n]);
      const passed = g.trains.find((t) => t.tailPastAt != null && !t.cleared);
      const near = g.trains.find((t) => ['accepted', 'running', 'home', 'starter'].includes(t.phase) && t.looped === undefined);
      const main = g.trains.find((t) => t.looped === false && t.phase !== 'away' && t.phase !== 'gone');
      const inloop = g.trains.find((t) => t.looped && ['running', 'loop'].includes(t.phase));
      const occupied = g.trains.some(
        (t) => t.looped === false && t.x < T.STARTER + 3 && ['running', 'starter'].includes(t.phase),
      );
      if (g.call && P.phone) g.answer();
      else if (passed) {
        if (!passed.lamp && R() < P.look) ring('left', [6]);
        else ring('left', [2, 1]);
      } else if (g.offered) {
        if (L[1]) pull(1, 0);
        else if (L[2]) pull(2, 0);
        else ring('left', T.KIND[g.offered.kind].code);
      } else if (spent) pull(spent, 0);
      else if (inloop && !near?.onward && !main && g.trains.find((t) => t.id === 'C').leftAt) {
        if (!inloop.onward && g.right === 'normal' && !g.onwardFor) ring('right', T.KIND[inloop.kind].code);
        else if (g.right === 'clear' && L[6]) pull(6, 0);
        else if (g.right === 'clear' && !L[5] && !L[6]) pull(5, 1);
        else did = false;
      } else if (near) {
        const wantLoop = near.kind === 'goods' && near.id === 'B' && loopGoods ? 1 : 0;
        if (!near.onward && !wantLoop && g.right === 'normal' && g.toOffer() === near && !g.onwardFor)
          ring('right', T.KIND[near.kind].code);
        else if (L[3] !== wantLoop) {
          if (L[2]) pull(2, 0);
          else if (L[4]) pull(4, 0);
          else pull(3, wantLoop);
        } else if (!L[4]) pull(4, 1);
        else if (!L[2]) pull(2, 1);
        else if (!wantLoop && L[5]) pull(5, 0);
        else if (!wantLoop && !L[6] && g.right === 'clear') pull(6, 1);
        else if (!wantLoop && !L[1] && L[6]) pull(1, 1);
        else did = false;
      } else if (main && !main.onward && g.right === 'normal' && !g.onwardFor) ring('right', T.KIND[main.kind].code);
      else if (main && g.right === 'clear' && L[5]) pull(5, 0);
      else if (main && g.right === 'clear' && !L[6]) pull(6, 1);
      else if (L[1] && !near) pull(1, 0);
      else if (L[2] && !near) pull(2, 0);
      else if (L[6] && !occupied) pull(6, 0);
      else if (L[5] && !inloop) pull(5, 0);
      else did = false;
    }
    busy = g.t + (did ? P.react * (0.7 + 0.6 * R()) : 0.2);
  }
  return {
    end: g.ending || 'timeout',
    t: g.t,
    acts,
    trust: g.edith.trust,
    late: g.trains.map((t) => g.minutesLate(t)),
    warned: ev.some((e) => e.type === 'call' && e.id === 'warning'),
    stops: ev.filter((e) => e.type === 'stopped' && e.at !== 'loop').length,
    loop: ev.some((e) => e.type === 'past-home' && e.looped),
  };
}
const players = {
  careful: { react: 1.5, err: 0.01, look: 1, phone: true },
  'careful, no loop': { react: 1.5, err: 0.01, look: 1, phone: true, loop: false },
  new: { react: 3.4, err: 0.12, look: 0.6, phone: true },
  careless: { react: 2, err: 0.05, look: 0, phone: false },
  slow: { react: 6, err: 0.05, look: 0.8, phone: true },
  masher: { react: 0.35, err: 0, look: 0, random: true },
};
for (const [k, P] of Object.entries(players)) {
  const rs = Array.from({ length: 300 }, (_, i) => play(P, i + 1));
  const c = {};
  rs.forEach((r) => (c[r.end] = (c[r.end] || 0) + 1));
  const av = (f) => (rs.reduce((a, r) => a + f(r), 0) / rs.length).toFixed(1);
  console.log(
    k.padEnd(18),
    JSON.stringify(c),
    'time',
    av((r) => r.t),
    's  actions',
    av((r) => r.acts),
    ' late',
    av((r) => r.late.reduce((a, b) => a + b, 0)),
    'min  red stops',
    av((r) => r.stops),
    ' trust',
    av((r) => r.trust),
    ' warned',
    av((r) => +r.warned),
    'perTrain',
    rs[0].late.join(','),
  );
}
