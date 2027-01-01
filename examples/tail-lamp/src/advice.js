// What a good signaller would do next. Used for hints in the game, and by the tests to prove the hints alone can finish the night.
import { T } from './tuning.js';
const say = (c) => c.join(', pause, ');
export function advise(g) {
  const L = g.lever,
    put = (n) => ({ do: 'lever', n, to: 0, text: `Put lever ${n} back. Its signal has dropped behind the train.` });
  if (g.ending) return null;
  const passed = g.trains.find((t) => t.tailPastAt != null && !t.cleared);
  if (passed)
    return {
      do: 'report',
      side: 'left',
      train: passed,
      text: 'Look right, at the last vehicle. Red lamp: ring Harrow Moor 2, pause, 1. No lamp: ring 6.',
    };
  if (g.call) return { do: 'phone', text: 'The telephone is ringing. It sits at the left end of the shelf.' };
  if (g.offered) {
    for (const n of [1, 2])
      if (L[n]) return { do: 'lever', n, to: 0, text: `Put lever ${n} back before you accept another train.` };
    const c = T.KIND[g.offered.kind].code;
    return {
      do: 'ring',
      side: 'left',
      code: c,
      text: `Harrow Moor offers a train. Ring the same back on the left bell: ${say(c)}.`,
    };
  }
  const spent = [1, 2, 6, 5].find((n) => L[n] && g.used[n]);
  if (spent) return put(spent);
  const near = g.trains.find((t) => ['accepted', 'running', 'home'].includes(t.phase) && t.looped === undefined);
  const main = g.trains.find((t) => t.looped === false && ['running', 'starter'].includes(t.phase));
  const inloop = g.trains.find((t) => t.looped && ['running', 'loop'].includes(t.phase));
  const offer = (t) => ({
    do: 'ring',
    side: 'right',
    code: T.KIND[t.kind].code,
    text: `Ask Coldbrook for a clear line. Ring the right bell: ${say(T.KIND[t.kind].code)}.`,
  });
  const wait = (text) => ({ do: 'wait', text });
  const express = g.trains.find((t) => t.id === 'C');
  if (inloop && inloop.phase === 'loop' && express.leftAt && !near?.onward && !main) {
    if (g.right === 'normal' && !inloop.onward && !g.onwardFor) return offer(inloop);
    if (g.right === 'clear' && L[6]) return put(6);
    if (g.right === 'clear' && !L[5])
      return { do: 'lever', n: 5, to: 1, text: 'Pull red lever 5 to let the goods out of the loop.' };
    return wait('Coldbrook still has the express. Wait for his 2, pause, 1.');
  }
  if (near) {
    const loop = near.id === 'B' ? 1 : 0;
    if (L[3] !== loop) {
      if (L[2]) return { do: 'lever', n: 2, to: 0, text: 'Put lever 2 back so the points can move.' };
      if (L[4]) return { do: 'lever', n: 4, to: 0, text: 'Put blue lever 4 back to free the points.' };
      return {
        do: 'lever',
        n: 3,
        to: loop,
        text: loop
          ? 'This goods is slow and an express is due behind it. Pull black lever 3 to send it into the loop.'
          : 'Put black lever 3 back to set the straight line.',
      };
    }
    if (!L[4])
      return { do: 'lever', n: 4, to: 1, text: 'Pull blue lever 4. It bolts the points so they cannot move under a train.' };
    if (!L[2]) return { do: 'lever', n: 2, to: 1, text: 'Pull red lever 2, the home signal.' };
    if (loop) return wait('The goods will stop in the loop. Look right, along it, for the red lamp on its last vehicle.');
    if (!near.onward && g.right === 'normal' && !g.onwardFor && g.toOffer() === near) return offer(near);
    if (L[5] && !inloop) return { do: 'lever', n: 5, to: 0, text: 'Put lever 5 back.' };
    if (g.right === 'clear' && !L[6] && !L[5])
      return { do: 'lever', n: 6, to: 1, text: 'Coldbrook is clear. Pull red lever 6, the starter.' };
    if (L[6] && !L[1])
      return {
        do: 'lever',
        n: 1,
        to: 1,
        text: 'Pull yellow lever 1 in one quick swing. It tells the driver the whole way is clear.',
      };
    return wait(
      g.right === 'train' ? 'Coldbrook still has a train. Wait for his 2, pause, 1.' : 'All set. Look left for the train.',
    );
  }
  if (main) {
    if (!main.onward && g.right === 'normal' && !g.onwardFor) return offer(main);
    if (g.right === 'clear' && L[5]) return { do: 'lever', n: 5, to: 0, text: 'Put lever 5 back.' };
    if (g.right === 'clear' && !L[6]) return { do: 'lever', n: 6, to: 1, text: 'Pull red lever 6 to let the train go.' };
    return wait('Look right for the red lamp on its last vehicle.');
  }
  if (L[2]) return { do: 'lever', n: 2, to: 0, text: 'Put lever 2 back.' };
  return wait('Nothing due yet. Listen for the left bell.');
}
