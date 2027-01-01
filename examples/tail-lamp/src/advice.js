// What a good signaller would do next. Used for Walter's hints, and by the tests to prove the hints alone can finish the night.
import { T } from './tuning.js';
import { LINES } from './lines.js';
const mk = (id, o) => ({ id, text: LINES[id][1], ...o });
const lever = (id, n, to) => mk(id, { do: 'lever', n, to });
const wait = (id) => mk(id, { do: 'wait' });
export function advise(g) {
  const L = g.lever;
  if (g.ending) return null;
  const passed = g.trains.find((t) => t.tailPastAt != null && !t.cleared);
  if (passed) return mk('a_report', { do: 'report', side: 'left', train: passed });
  if (g.call) return mk('a_phone', { do: 'phone' });
  if (g.offered) {
    for (const n of [1, 2]) if (L[n]) return lever('a_back' + n, n, 0);
    const k = g.offered.kind;
    return mk('a_ans_' + k, { do: 'ring', side: 'left', code: T.KIND[k].code });
  }
  const spent = [1, 2, 6, 5].find((n) => L[n] && g.used[n]);
  if (spent) return lever('a_drop' + spent, spent, 0);
  const near = g.trains.find((t) => ['accepted', 'running', 'home'].includes(t.phase) && t.looped === undefined);
  const main = g.trains.find((t) => t.looped === false && ['running', 'starter'].includes(t.phase));
  const inloop = g.trains.find((t) => t.looped && ['running', 'loop'].includes(t.phase));
  const ask = (t) => mk('a_ask_' + t.kind, { do: 'ring', side: 'right', code: T.KIND[t.kind].code });
  const express = g.trains.find((t) => t.id === 'C');
  if (inloop && inloop.phase === 'loop' && express.leftAt && !near?.onward && !main) {
    if (g.right === 'normal' && !inloop.onward && !g.onwardFor) return ask(inloop);
    if (g.right === 'clear' && L[6]) return lever('a_drop6', 6, 0);
    if (g.right === 'clear' && !L[5]) return lever('a_out', 5, 1);
    return wait('a_hold');
  }
  if (near) {
    const loop = near.id === 'B' ? 1 : 0;
    if (L[3] !== loop) {
      if (L[2]) return lever('a_free2', 2, 0);
      if (L[4]) return lever('a_free4', 4, 0);
      return lever(loop ? 'a_loop' : 'a_main', 3, loop);
    }
    if (!L[4]) return lever('a_bolt', 4, 1);
    if (!L[2]) return lever('a_home', 2, 1);
    if (loop) return wait('a_inloop');
    if (!near.onward && g.right === 'normal' && !g.onwardFor && g.toOffer() === near) return ask(near);
    if (L[5] && !inloop) return lever('a_five', 5, 0);
    if (g.right === 'clear' && !L[6] && !L[5]) return lever('a_start', 6, 1);
    if (L[6] && !L[1]) return lever('a_dist', 1, 1);
    return wait(g.right === 'train' ? 'a_ahead' : 'a_set');
  }
  if (main) {
    if (!main.onward && g.right === 'normal' && !g.onwardFor) return ask(main);
    if (g.right === 'clear' && L[5]) return lever('a_five', 5, 0);
    if (g.right === 'clear' && !L[6]) return lever('a_go', 6, 1);
    return wait('a_lamp');
  }
  if (L[2]) return lever('a_two', 2, 0);
  return wait('a_none');
}
