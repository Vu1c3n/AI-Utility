// The whole railway, with no graphics and no sound. Same code runs in the game and in the tests.
import { T, NIGHT } from './tuning.js';
export const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
export const codeText = (c) => c.join(' pause ');

export function trainLength(t) {
  return t.kind === 'goods' ? 9.6 + t.cars * 6.4 + (t.lamp ? 7.3 : 0) : 9.6 + t.cars * 18.2;
}

export function createGame({ night = NIGHT, emit = () => {} } = {}) {
  const g = {
    t: 0,
    lever: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
    used: {},
    left: 'normal',
    right: 'normal', // block instruments: normal | clear | train
    trains: night.map((n) => ({ ...n, phase: 'due', x: -9999, v: 0, len: trainLength(n), late: 0 })),
    next: 0,
    offerAt: night[0].gap,
    offered: null,
    held: null,
    onwardFor: null,
    onwardAt: null,
    rightClearAt: null,
    edith: { trust: 0, seen: [], lastPrompt: null },
    call: null,
    callQueue: [],
    ending: null,
    endAt: null,
    log: [],
    overrun: null,
    falseAlarms: 0,
  };
  const say = (type, d = {}) => emit({ type, t: g.t, ...d });
  const live = () => g.trains.filter((t) => ['running', 'home', 'loop', 'starter'].includes(t.phase));
  const tail = (t) => t.x - t.len;
  // a track is taken until the last vehicle has left it
  const inLoop = () => g.trains.some((t) => t.looped === true && t.phase !== 'gone' && tail(t) < T.LOOP_EXIT);
  const coming = () => g.trains.find((t) => ['accepted', 'running', 'home'].includes(t.phase) && t.looped === undefined);

  // ---- interlocking: returns null when free, or the lever (or reason) that holds it
  g.blocked = (n, to) => {
    const L = g.lever;
    const on = live().some((t) => t.x > T.TRACK_LOCK[0] && tail(t) < T.TRACK_LOCK[1]);
    if (to) {
      // pulling
      if (n === 1) return !g.arm(2) ? 2 : !g.arm(6) ? 6 : L[3] ? 3 : null;
      if (n === 2) {
        if (!L[4]) return 4;
        if (L[3] && inLoop()) return 'loop-full';
        const c = coming();
        if (L[3] && c && c.kind !== 'goods') return 'goods-only'; // passenger trains may not use a goods loop
        return null;
      }
      if (n === 3) return L[4] ? 4 : on ? 'train' : null;
      if (n === 4) return on ? 'train' : null;
      if (n === 5) return L[6] ? 6 : g.right !== 'clear' ? 'block' : null;
      if (n === 6) return L[5] ? 5 : g.right !== 'clear' ? 'block' : null;
    } else {
      // putting back
      if (n === 2 || n === 6) return L[1] ? 1 : null;
      if (n === 3) return L[4] ? 4 : on ? 'train' : null;
      if (n === 4) return L[2] ? 2 : on ? 'train' : null;
    }
    return null;
  };
  // what a signal shows: a pulled signal drops back to danger behind each train until its lever is put back and pulled again
  g.arm = (n) => (g.lever[n] && !g.used[n] ? 1 : 0);
  const spend = (...ns) => {
    for (const n of ns)
      if (g.lever[n]) {
        g.used[n] = true;
        say('arm-dropped', { n });
      }
  };
  g.setLever = (n, to) => {
    if (g.lever[n] === to) return null;
    const b = g.blocked(n, to);
    if (b) {
      say('locked', { n, by: b });
      return b;
    }
    g.lever[n] = to;
    g.used[n] = false;
    say('lever', { n, to });
    return null;
  };

  // ---- bells. side: 'left' = Harrow Moor (Edith), 'right' = Coldbrook
  g.ring = (side, code) => {
    say('rang', { side, code });
    if (g.ending) return 'over';
    if (side === 'left') {
      if (same(code, T.CODE_DANGER)) return danger();
      if (same(code, T.CODE_CLEAR)) return clearLeft();
      if (g.offered) {
        if (!same(code, T.KIND[g.offered.kind].code)) {
          say('misheard', { side, want: T.KIND[g.offered.kind].code });
          return 'wrong';
        }
        if (g.lever[1] || g.lever[2]) {
          say('restore', { n: g.lever[1] ? 1 : 2 });
          return 'restore';
        }
        const t = g.offered;
        g.offered = null;
        t.phase = 'accepted';
        t.acceptedAt = g.t;
        t.departAt = g.t + T.DEPART_DELAY;
        t.late += Math.max(0, g.t - t.offeredAt - 9);
        g.left = 'clear';
        say('accepted', { train: t });
        return 'ok';
      }
      // a train has gone by and a report is due: this was an attempt at it, not a stray ring
      const due = g.trains.some((t) => t.enteredAt != null && !t.cleared && tail(t) > T.CLEAR_TAIL);
      say('misheard', { side, want: due ? T.CODE_CLEAR : null });
      return 'nothing';
    }
    const t = g.toOffer();
    if (!t) {
      say('misheard', { side });
      return 'nothing';
    }
    if (!same(code, T.KIND[t.kind].code)) {
      say('misheard', { side, want: T.KIND[t.kind].code });
      return 'wrong';
    }
    if (g.right !== 'normal') {
      say('busy', { side });
      return 'busy';
    }
    g.onwardFor = t;
    g.onwardAt = g.t + T.ACCEPT_DELAY;
    return 'ok';
  };
  // which train would be offered to Coldbrook next: one waiting in the loop goes only when nothing nearer needs the main line
  g.toOffer = () => {
    if (g.onwardFor) return null;
    const c = g.trains.filter((t) => ['accepted', 'running', 'home', 'starter', 'loop'].includes(t.phase) && !t.onward);
    const main = c.find((t) => t.phase !== 'loop' && !t.looped);
    return main || c[0] || null;
  };
  function clearLeft() {
    const t = g.trains.find((t) => t.enteredAt != null && !t.cleared);
    if (!t || !(tail(t) > T.CLEAR_TAIL)) {
      say('misheard', { side: 'left', early: !!t, want: !t && g.offered ? T.KIND[g.offered.kind].code : null });
      return 'early';
    }
    t.cleared = true;
    t.sent = 'clear';
    g.left = 'normal';
    const wait = g.t - t.tailPastAt;
    g.edith.trust += wait < T.PROMPT ? 1 : wait > T.SLOW ? -1 : 0;
    g.edith.lastPrompt = wait;
    g.edith.seen.push({ train: t.id, wait });
    scheduleNext();
    say('cleared', { train: t, wait });
    if (t.id === 'A') g.callQueue.push({ at: g.t + 2.5, id: 'hello' });
    return 'ok';
  }
  // 6 beats. Only ever called wrong when a whole train, lamp and all, has gone by; three of those and you are relieved.
  function danger() {
    if (g.trains.some((t) => t.hitRisk)) {
      say('too-late');
      return 'late';
    }
    const missing = g.trains.find((t) => t.tailPastAt != null && !t.lamp);
    if (missing) {
      missing.sent = 'danger';
      g.left = 'train';
      g.expressMoving = g.trains.some((t) => t.enteredAt > missing.enteredAt);
      end(missing.cleared ? 'late-save' : 'saved');
      return 'ok';
    }
    const t = g.trains.find((t) => t.enteredAt != null && !t.cleared);
    if (t && t.tailPastAt == null) {
      say('not-yet', { train: t });
      return 'early';
    }
    if (t && !t.doubted) {
      t.doubted = true;
      g.falseAlarms++;
      g.edith.trust -= 1;
      t.late += 14;
      say('false-alarm', { train: t, count: g.falseAlarms });
      if (g.falseAlarms >= 3) end('relieved');
      return 'false';
    }
    say('misheard', { side: 'left', want: g.offered ? T.KIND[g.offered.kind].code : t ? T.CODE_CLEAR : null });
    return 'nothing';
  }
  function scheduleNext() {
    g.next++;
    const n = g.trains[g.next];
    if (n) g.offerAt = g.t + n.gap;
    else g.offerAt = null;
  }
  function end(kind) {
    if (g.ending) return;
    g.ending = kind;
    g.endAt = g.t;
    g.offered = null;
    say('ending', { kind });
  }

  // ---- telephone
  g.answer = () => {
    if (!g.call || g.call.answered) return null;
    g.call.answered = true;
    say('call-answered', { id: g.call.id, trust: g.edith.trust });
    const c = g.call;
    g.call = null;
    if (c.id === 'warning') g.edith.told = true;
    if (g.offerAt != null) g.offerAt = Math.max(g.offerAt, g.t + 12); // she cannot ring the bell while she is talking to you
    return c;
  };

  // ---- time
  g.tick = (dt) => {
    g.t += dt;
    const L = {};
    for (let n = 1; n <= 6; n++) L[n] = g.arm(n);
    if (!g.ending && g.offerAt != null && g.t >= g.offerAt && !g.offered && g.left === 'normal') {
      const t = g.trains[g.next];
      // a train timed to follow another is not sent while that one is still waiting here, or has only just gone ahead (but never holds the night up for more than a minute)
      const lead = t?.after && g.trains.find((o) => o.id === t.after),
        notYet = lead && g.t < g.offerAt + 60 && (!lead.leftAt || (g.rightClearAt ?? 0) - g.t > 32);
      if (t && t.phase === 'due' && !notYet) {
        t.phase = 'offered';
        t.offeredAt = g.t;
        g.offered = t;
        g.reAt = g.t + 11;
        g.offerAt = null;
        say('offer', { train: t });
      }
    }
    if (g.offered && g.t > g.reAt) {
      g.reAt = g.t + 13;
      say('offer', { train: g.offered, again: true });
    }
    if (g.onwardAt != null && g.t >= g.onwardAt) {
      g.onwardAt = null;
      g.onwardFor.onward = true;
      g.onwardFor = null;
      g.right = 'clear';
      say('onward', {});
    }
    if (g.rightClearAt != null && g.t >= g.rightClearAt) {
      g.rightClearAt = null;
      g.right = 'normal';
      say('right-clear', {});
    }
    if (g.callQueue[0] && !g.call && g.t >= g.callQueue[0].at) {
      g.call = { ...g.callQueue.shift(), since: g.t };
      say('call', { id: g.call.id });
    }
    if (g.call && g.t - g.call.since > 24) {
      say('call-missed', { id: g.call.id });
      g.call = null;
    }

    for (const t of g.trains) {
      const K = T.KIND[t.kind];
      if (t.phase === 'accepted' && g.t >= t.departAt) {
        t.phase = 'running';
        t.x = T.HOME - K.speed * T.APPROACH;
        t.v = K.speed;
        t.enteredAt = g.t;
        g.left = 'train';
        say('entering', { train: t });
        if (!t.lamp && g.edith.trust >= 2) g.callQueue.push({ at: g.t + 9, id: 'warning' });
      }
      if (!['running', 'home', 'loop', 'starter', 'away'].includes(t.phase)) continue;
      const ahead = g.trains.find(
        (o) => o.id !== 'E' && g.trains.some((z) => z.id === 'E' && z.tailPastAt && !z.lamp) && o.id === 'F',
      );
      // where must it stop?
      let stop = Infinity;
      if (t.x < T.HOME + 1 && !L[2]) stop = T.HOME;
      else if (t.looped === undefined && t.x >= T.HOME + 1) {
        /* route fixed when it passes the home signal */
      }
      if (t.x > T.HOME + 1 && t.looped === undefined) {
        t.looped = !!L[3];
        spend(1, 2);
        say('past-home', { train: t, looped: t.looped });
      }
      if (t.looped === true && t.x < T.LOOP_EXIT + 1 && !L[5]) stop = Math.min(stop, T.LOOP_EXIT);
      if (t.looped === false && t.x < T.STARTER + 1 && !L[6]) stop = Math.min(stop, T.STARTER);
      if (t.hitRisk) stop = Math.min(stop, t.stopAt);
      const sight = T.HOME - K.speed * 9; // the distant signal, where a driver first learns what is ahead
      if (t.toldAt == null && t.x > sight) {
        t.toldAt = g.t;
        t.caution = !L[1];
        say('distant', { train: t, caution: t.caution });
      }
      let vmax = K.speed;
      if (t.caution && t.x < T.HOME && !(L[2] && t.x > T.HOME - 60)) vmax = K.speed * 0.5;
      if (t.looped || (L[3] && t.x > T.HOME - 90 && t.x < T.LOOP_EXIT && t.looped !== false)) vmax = Math.min(vmax, 7);
      if (t.phase === 'away') vmax = K.speed;
      const brake = K.accel * 1.5,
        d = stop - t.x,
        vStop = d === Infinity ? 99 : Math.sqrt(Math.max(0, 2 * brake * Math.max(0, d - 0.3)));
      const want = Math.min(vmax, vStop);
      t.v += Math.max(-brake * 1.25 * dt, Math.min(K.accel * dt, want - t.v));
      if (t.v < 0.05 && d < 1) t.v = 0;
      const x0 = t.x;
      t.x += t.v * dt;
      if (t.v === 0 && stop < Infinity && !t.hitRisk) {
        if (!t.waiting) {
          t.waiting = true;
          t.phase = stop === T.HOME ? 'home' : stop === T.LOOP_EXIT ? 'loop' : 'starter';
          say('stopped', { train: t, at: t.phase });
        }
        if (t.phase !== 'loop' || g.trains.some((o) => o !== t && o.leftAt && o.enteredAt > t.enteredAt)) t.late += dt;
      } // waiting in the loop is free until the train it waited for has gone
      else if (t.waiting && t.v > 0.1) {
        t.waiting = false;
        t.phase = t.x > T.STARTER ? 'away' : 'running';
        say('started', { train: t });
      }
      if (t.caution && t.x < T.HOME) t.late += dt * 0.35;
      const out = t.looped ? T.LOOP_EXIT : T.STARTER;
      if (x0 <= out + 2 && t.x > out + 2) {
        for (const o of g.trains)
          if (o !== t && o.phase !== 'away' && o.phase !== 'gone') o.onward = false; /* one Line Clear moves one train */
        g.right = 'train';
        g.rightClearAt = g.t + K.onward;
        t.phase = 'away';
        t.leftAt = g.t;
        spend(t.looped ? 5 : 6);
        say('leaving', { train: t });
      }
      if (t.tailPastAt == null && tail(t) > T.CLEAR_TAIL) {
        t.tailPastAt = g.t;
        say('tail', { train: t });
      }
      if (t.phase === 'away' && t.x > 900) {
        t.phase = 'gone';
      }
      if (t.id === 'F' && !t.hitRisk && t.x > T.HOME - K.speed * 17) {
        const e = g.trains.find((o) => !o.lamp && o.tailPastAt != null);
        if (e) {
          t.hitRisk = true;
          t.stopAt = T.HOME - K.speed * 8;
          say('emergency', { train: t });
        }
      }
      if (t.hitRisk && t.v < 0.05) {
        t.v = 0;
        end('near-miss');
      }
    }
    // a whole shift with nothing wrong (used by other nights)
    if (!g.ending && g.trains.every((t) => t.cleared) && g.trains.every((t) => ['gone', 'away'].includes(t.phase))) end('quiet');
  };
  g.tail = tail;
  g.minutesLate = (t) => Math.floor(t.late / T.MINUTE);
  return g;
}

// Turn taps into a code. taps = times in seconds. The pause is judged against the player's own rhythm, so slow and fast hands both work.
export function readTaps(taps) {
  const n = taps.length;
  if (!n) return [];
  const gaps = taps.slice(1).map((t, i) => t - taps[i]);
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  if (n === 3 || n === 4) return gaps[n - 2] > 1.35 * mean(gaps.slice(0, -1)) ? [n - 1, 1] : [n];
  return [n];
}
