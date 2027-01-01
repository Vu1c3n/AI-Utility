// The handover. No pop-ups and no pausing: Walter talks, the real levers and bells answer, and each step waits for your hands.
// Each step: line = what he says, until = when it is done, want = what the player should do (used to light the right thing, and by the tests).
export function createTutor({ say, busy, lever, looked, ringOut, sound, ghost }) {
  let i = -1,
    t = 0,
    nag = 0,
    flag = {};
  const steps = [
    { line: 't_hello', until: () => true },
    { line: 't_look', want: { do: 'look' }, again: 't_look2', until: () => flag.looked },
    { line: 't_lamp', until: () => true, out: () => ghost.leave() },
    { line: 't_bell', want: { do: 'ring', side: 'left', code: [2, 1] }, until: () => flag.rung },
    { enter: () => ringOut('left', [2, 1]), wait: 1.9, until: () => true },
    { line: 't_bellok', until: () => true },
    { line: 't_six', until: () => true },
    { line: 't_try', want: { do: 'lever', n: 2, to: 1 }, until: () => flag.blocked },
    { line: 't_locked', until: () => true },
    { line: 't_four', want: { do: 'lever', n: 4, to: 1 }, until: () => lever(4) },
    { line: 't_two', want: { do: 'lever', n: 2, to: 1 }, until: () => lever(2), quick: true },
    { wait: 0.9, until: () => true },
    { line: 't_arm', until: () => true },
    { line: 't_back', want: { do: 'lever', n: 2, to: 0 }, until: () => !lever(2), quick: true },
    { want: { do: 'lever', n: 4, to: 0 }, until: () => !lever(4) },
    { line: 't_done', until: () => true, quick: true },
  ];
  const T = {
    active: true,
    get want() {
      const s = steps[i];
      return (s?.want && !s.until() && s.want) || null; // done already: stop pointing at it, even while he is still talking
    },
    get name() {
      return steps[i]?.line || '';
    },
    // a bell was rung: true if Walter dealt with it
    ring(side, code) {
      if (!T.active) return false;
      const w = T.want;
      if (w?.do === 'ring' && side === w.side) {
        if (code.join() === w.code.join()) flag.rung = true;
        else say('t_bell2', true);
      }
      return true;
    },
    blocked(n) {
      if (T.want?.do === 'lever' && n === 2 && steps[i].line === 't_try') {
        flag.blocked = true;
        return true;
      }
      return false;
    },
    stop() {
      T.active = false;
      ghost.leave();
    },
    step(dt) {
      if (!T.active) return;
      t += dt;
      const s = steps[i];
      if (looked()) flag.looked = true; // a glance counts, even in the middle of his sentence
      // talk first, unless the player is already ahead of him
      const spoken = !busy() && t > (s?.wait ?? 0.35);
      if (!s || (s.until() && (spoken || (s.want && s.quick)))) {
        s?.out?.();
        i++;
        t = nag = 0;
        flag = {};
        const n = steps[i];
        if (!n) return T.stop();
        n.enter?.();
        if (n.line) say(n.line, true);
        return;
      }
      if (s.want && !busy()) {
        nag += dt;
        if (nag > 9) {
          nag = 0;
          if (s.again || s.line) say(s.again || s.line, true);
        }
      }
    },
  };
  return T;
}
