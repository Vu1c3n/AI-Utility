import assert from 'node:assert';
import { createGame, readTaps, same } from '../src/rules.js';
import { T } from '../src/tuning.js';
const t = (n, f) => {
  f();
  console.log('ok', n);
};
t('a home signal needs the point lock', () => {
  const g = createGame();
  assert.equal(g.setLever(2, 1), 4);
  g.setLever(4, 1);
  assert.equal(g.setLever(2, 1), null);
});
t('points cannot move while locked', () => {
  const g = createGame();
  g.setLever(4, 1);
  assert.equal(g.setLever(3, 1), 4);
});
t('starter needs line clear', () => {
  const g = createGame();
  assert.equal(g.setLever(6, 1), 'block');
});
t('distant comes last', () => {
  const g = createGame();
  assert.equal(g.setLever(1, 1), 2);
});
t('taps: 3-1, 4, 2-1, slow and fast hands', () => {
  assert(same(readTaps([0, 0.3, 0.6, 1.3]), [3, 1]));
  assert(same(readTaps([0, 0.3, 0.6, 0.9]), [4]));
  assert(same(readTaps([0, 0.15, 0.5]), [2, 1]));
  assert(same(readTaps([0, 0.25, 0.55, 0.82]), [4]));
  assert(same(readTaps([0, 0.6, 1.2, 2.5]), [3, 1]));
  assert(same(readTaps([0, 0.25, 0.85]), [2, 1]));
  assert(same(readTaps([0, 0.2, 0.4, 0.6, 0.8, 1]), [6]));
});
t('wrong code is not accepted', () => {
  const g = createGame();
  while (!g.offered) g.tick(0.02);
  assert.equal(g.ring('left', [4]), 'wrong');
  assert.equal(g.ring('left', [3, 1]), 'ok');
});
t('same night at 30, 60 and 144 frames a second', () => {
  const r = [30, 60, 144].map((f) => {
    const g = createGame();
    let a = 0;
    while (g.t < 60) {
      g.tick(1 / f);
      if (g.offered && !a) {
        a = 1;
        g.ring('left', [3, 1]);
      }
    }
    return g.trains[0].x;
  });
  assert(Math.max(...r) - Math.min(...r) < 1.5, r.join());
});
t('a train never passes a signal at danger', () => {
  const g = createGame();
  let a = 0;
  while (g.t < 200) {
    g.tick(1 / 60);
    if (g.offered && !a) {
      a = 1;
      g.ring('left', [3, 1]);
    }
  }
  assert(g.trains[0].x <= T.HOME + 0.5);
});
t('locked levers can always be freed', () => {
  for (let s = 1; s < 400; s++) {
    let k = s;
    const R = () => (k = (k * 16807) % 2147483647) / 2147483647;
    const g = createGame();
    for (let i = 0; i < 200; i++) g.setLever(1 + Math.floor(R() * 6), R() < 0.5 ? 0 : 1);
    for (const n of [1, 2, 6, 5, 4, 3]) assert.equal(g.setLever(n, 0), null);
  }
});
t('"clear" is refused until the whole train has passed', () => {
  const g = createGame();
  let a = 0;
  while (!g.trains[0].enteredAt) {
    g.tick(1 / 60);
    if (g.offered && !a) {
      a = 1;
      g.ring('left', [3, 1]);
    }
  }
  assert.equal(g.ring('left', [2, 1]), 'early');
});
t('the last vehicle of a train in the loop is past the box, where it can be seen', () => {
  assert(T.LOOP_EXIT - g0().len > 12);
  function g0() {
    return createGame().trains[1];
  }
});
// ---- faults found by an outside reviewer; each stays fixed
const until = (g, f, max = 400) => {
  const t0 = g.t;
  while (!f() && g.t - t0 < max) g.tick(1 / 60);
  assert(f(), 'never happened');
};
const accept = (g, i) => {
  for (const n of [1, 2]) g.setLever(n, 0);
  until(g, () => g.offered === g.trains[i]);
  g.ring('left', T.KIND[g.offered.kind].code);
};
const through = (g, i) => {
  const t = g.trains[i];
  for (const n of [6, 5, 4, 3]) g.setLever(n, 0);
  g.setLever(4, 1);
  g.setLever(2, 1);
  until(g, () => g.right === 'normal');
  g.ring('right', T.KIND[t.kind].code);
  until(g, () => g.right === 'clear');
  g.setLever(6, 1);
  until(g, () => t.tailPastAt != null);
};
t('6 before the last vehicle is "not yet", never "nothing was wrong"', () => {
  const g = createGame();
  accept(g, 0);
  until(g, () => g.trains[0].enteredAt != null);
  assert.equal(g.ring('left', [6]), 'early');
  assert.equal(g.falseAlarms, 0);
});
t('one false alarm per train, and the third ends the shift', () => {
  const g = createGame();
  for (let i = 0; i < 3; i++) {
    accept(g, i);
    through(g, i);
    assert.equal(g.ring('left', [6]), 'false');
    if (i < 2) {
      assert.equal(g.ring('left', [6]), 'nothing');
      g.ring('left', [2, 1]);
    }
  }
  assert.equal(g.ending, 'relieved');
});
t('the loop takes one train, and only goods', () => {
  const g = createGame();
  accept(g, 0);
  g.setLever(3, 1);
  g.setLever(4, 1);
  assert.equal(g.setLever(2, 1), 'goods-only');
  g.setLever(4, 0);
  g.setLever(3, 0);
  through(g, 0);
  g.ring('left', [2, 1]);
  accept(g, 1);
  for (const n of [6, 4]) g.setLever(n, 0);
  until(g, () => !g.blocked(3, 1));
  g.setLever(3, 1);
  g.setLever(4, 1);
  assert.equal(g.setLever(2, 1), null);
  until(g, () => g.trains[1].phase === 'loop');
  g.ring('left', [2, 1]);
  accept(g, 2);
  assert.equal(g.setLever(2, 1), 'loop-full');
});
