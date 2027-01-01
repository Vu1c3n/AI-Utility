import * as THREE from 'three';
import { createScene, V, LEAN, L } from './scene.js';
import { createGame, readTaps } from './rules.js';
import { advise } from './advice.js';
import { T, NIGHT } from './tuning.js';
import { createAudio } from './audio.js';
import * as TXT from './words.js';
import { LINES, WHO } from './lines.js';
import { createTutor } from './tutor.js';
const $ = (id) => document.getElementById(id),
  canvas = $('c'),
  A = createAudio(),
  dev = new URLSearchParams(location.search + '&' + location.hash.slice(1));
// ---------- loading: a real measure of what has arrived, not a timer
const SHARE = { paint: 0.2, light: 0.08, models: 0.17, sound: 0.25, fog: 0.3 },
  STAGE = [
    [0, 'Opening the signal box'],
    [0.2, 'Lighting the stove'],
    [0.38, 'Oiling the levers'],
    [0.54, 'Tuning the bells'],
    [0.68, 'Letting the fog in'],
  ];
let loaded = 0;
const way = document.querySelector('.way');
function tick(what, part) {
  loaded = Math.min(1, loaded + (SHARE[what] ?? 1) * part);
  way.style.setProperty('--p', loaded);
  $('loadPct').textContent = Math.round(loaded * 100) + '%';
  $('load').setAttribute('aria-valuenow', Math.round(loaded * 100));
  $('loadWhat').textContent = STAGE.findLast((q) => loaded >= q[0] - 1e-6)[1];
  ['a', 'b', 'c'].forEach((q, i) => way.querySelector('.sig.' + q).classList.toggle('off', loaded > [0.02, 0.3, 0.6][i]));
}
function loadFailed(e) {
  way.classList.add('fail');
  $('loadWhat').textContent = `The game could not start: ${e.message}. Try another browser, or turn on hardware acceleration.`;
  $('loadPct').textContent = '';
  throw e;
}
const [S] = await Promise.all([
  createScene(canvas, tick).catch(loadFailed),
  A.load((n) => tick('sound', n)).catch(() => tick('sound', 1)),
]);
const { cam, parts: P } = S;
let g,
  mode = 'title',
  clock = 0,
  gentle = false,
  calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
  trains = new Map(),
  timers = [],
  lastAct = 0,
  heard = new Map(),
  tutor = null,
  ghost = null,
  voices = true,
  hover = '',
  lampT = 0,
  skyT = 0,
  speech = null,
  shake = 0;
const later = (s, f) => timers.push({ at: clock + s, f });
// ---------- people talking. One voice at a time; what your own hands caused may interrupt, the rest waits its turn
let waiting = null;
function speak(id, { now = false, how: extra = '' } = {}) {
  if (speech && !now) {
    waiting = { id, extra, at: clock };
    return;
  }
  const [w, text] = LINES[id],
    d = voices ? A.voice(id, w) : (A.hush(), 0);
  speech = { who: WHO[w], line: text, extra, until: clock + (d ? d + 0.45 : 1.6 + text.length * 0.052), hold: w === 'E', id };
  heard.set(id, (heard.get(id) || 0) + 1);
  paintSay(speech.who, text, extra);
}
const once = (id, n = 1, o) => (heard.get(id) || 0) < n && speak(id, o);
function paintSay(who, line, extra = '') {
  $('who').textContent = who || '';
  $('line').textContent = line || '';
  $('how').textContent = extra;
  $('say').classList.toggle('hide', !line);
}
let input = matchMedia('(pointer:coarse)').matches ? 'touch' : 'mouse';
addEventListener('pointerdown', (e) => (input = e.pointerType === 'touch' ? 'touch' : 'mouse'), true);
const done = { lever: 0, ring: 0, look: 0 };
function how(ad) {
  if (ad.do === 'lever' && done.lever < 4)
    return input === 'pad'
      ? 'Choose it with the direction pad, then hold A.'
      : input === 'keys'
        ? `Hold the ${ad.n} key.`
        : ad.to
          ? 'Hold the steel handle and drag it down, towards you.'
          : 'Hold the steel handle and drag it up, away from you.';
  if (ad.do === 'ring' && done.ring < 4)
    return input === 'pad'
      ? `Press the ${ad.side} shoulder button once for each dot.`
      : input === 'keys'
        ? `Press ${ad.side === 'left' ? 'Q' : 'P'} once for each dot.`
        : `${input === 'touch' ? 'Tap' : 'Click'} the brass button once for each dot.`;
  if ((ad.do === 'look' || ad.do === 'report' || ad.id === 'a_lamp') && done.look < 2)
    return input === 'keys'
      ? 'Hold the right arrow key.'
      : input === 'pad'
        ? 'Push the left stick right.'
        : 'Drag the view to the left, and hold it there.';
  return '';
}
// ---------- levers: weight, catch, over-centre drop
const LV = {};
for (let k = 1; k <= 7; k++)
  LV[k] = { k, p: 0, v: 0, side: 0, held: false, want: 0, sq: 0, block: null, jig: 0, t0: 0, auto: false };
const HEAVY = { 1: 1.25, 2: 1, 3: 1.1, 4: 0.85, 5: 1, 6: 1 };
function grab(k, auto) {
  if (mode !== 'play' || k > 6) {
    if (k === 7) {
      LV[7].jig = 0.6;
      A.play('squeeze', { gain: 0.4 });
      speak('l_spare', { now: true });
    }
    return;
  }
  const l = LV[k];
  if (l.held) return;
  l.held = true;
  l.auto = auto;
  l.want = l.p;
  l.block = g.blocked(k, 1 - l.side);
  l.t0 = clock;
  l.slow = null;
  lastAct = clock;
  A.play('squeeze', { gain: 0.5, pan: (k - 4) * 0.12 });
}
function which(k) {
  const e = $('which');
  e.hidden = !k;
  if (!k) return;
  const q = handleAt(k, 0);
  e.textContent = k;
  e.style.left = q.x + 'px';
  e.style.top = q.y - 84 + 'px';
}
function release(k) {
  const l = LV[k];
  if (!l.held) return;
  l.held = false;
  lastAct = clock;
  if (Math.abs(l.p - l.side) > 0.12 && !l.block) l.fell = true;
  if (l.block && !l.told && mode === 'play') locked(k, 1 - l.side, l.block);
  if (!l.block && mode === 'play')
    speak('e_hold', {
      now: true,
      how:
        input === 'mouse' || input === 'touch'
          ? `Keep hold, and swing lever ${k} all the way ${l.side ? 'up' : 'down'}.`
          : `Keep holding until lever ${k} is right over.`,
    });
}
const WHY = (k, to, b) =>
  b === 'train'
    ? 'A train is standing over the points. Nothing moves them now.'
    : b === 'block'
      ? 'Coldbrook has not given you a clear line. Ring his code on the right bell first.'
      : b === 'loop-full'
        ? 'There is already a train in the loop. Put levers 4 and 3 back to set the main line.'
        : b === 'goods-only'
          ? 'Passenger trains may not use the goods loop. Put levers 4 and 3 back to set the main line.'
          : to
            ? `Lever ${k} is locked. Pull lever ${b} first.`
            : `Lever ${k} is locked. Put lever ${b} back first.`;
function why(k, to, b) {
  const c = typeof b === 'number' ? g.lever[b] : 0;
  if (to && typeof b === 'number')
    return c
      ? g.used[b]
        ? `Lever ${b}'s signal has dropped behind a train. Put it back and pull it again.`
        : `Lever ${k} is locked while lever ${b} is pulled. Put ${b} back first.`
      : WHY(k, 1, b);
  return WHY(k, to, b);
}
const LOCK = { train: 'l_train', block: 'l_block', 'loop-full': 'l_full', 'goods-only': 'l_goods' };
function locked(k, to, b) {
  if (tutor?.blocked(k)) return;
  speak(LOCK[b] || 'l_first', { now: true, how: typeof b === 'number' ? why(k, to, b) : '' });
}
function stepLever(l, dt) {
  const k = l.k,
    goal = 1 - l.side;
  l.sq += ((l.held ? 1 : 0) - l.sq) * Math.min(1, dt * 22);
  l.jig = Math.max(0, l.jig - dt * 2.2);
  if (l.held) {
    if (l.auto) l.want = l.side + (goal - l.side) * Math.min(1, (clock - l.t0) * 2.1);
    let want = l.want;
    if (l.block) {
      const lim = 0.035,
        d = (want - l.side) * (goal ? 1 : -1);
      if (d > lim) {
        if (!l.told) {
          l.told = true;
          A.play('thud', { gain: 0.9, pan: (k - 4) * 0.12 });
          l.jig = 0.5;
          if (typeof l.block === 'number') LV[l.block].jig = 1;
          locked(k, goal, l.block);
        }
        want = l.side + (goal ? lim : -lim);
      }
    }
    const prog = Math.abs(l.p - l.side),
      load = l.block ? 0 : HEAVY[k] * (prog < 0.1 ? 5 : 9 + 8 * prog) * (goal ? 1 : 0.55); // dead weight, then the wire tightens
    let f = Math.max(-75, Math.min(75, (want - l.p) * 210));
    f -= Math.sign(goal - 0.5) * (prog > 0.015 ? load : 0);
    l.v += (f - l.v * 15) * dt;
    l.p += l.v * dt;
    if (!l.block && prog > 0.1 && l.slow == null) l.slow = clock;
    if (prog < 0.08) l.slow = null;
    if (!l.block && prog > 0.12 && !l.drag) {
      l.drag = A.play('drag', { gain: 0.5, rate: 1 / HEAVY[k], pan: (k - 4) * 0.12 }) || true;
    }
    if (!l.block && Math.abs(l.p - goal) < 0.13) {
      // over the centre
      if (k === 1 && goal && clock - l.slow > (gentle ? 9 : 1.15) && !l.auto) {
        l.held = false;
        l.fell = true;
        l.v = -2;
        speak('e_drag', { now: true });
        A.play('back', { gain: 0.6 });
        return;
      }
      const b = g.setLever(k, goal);
      if (b) {
        l.block = b;
        return;
      }
      l.side = goal;
      l.held = false;
      l.v *= 0.4;
      l.ring = 0.06;
      A.play(goal ? 'home' : 'back', { gain: 1, rate: 1.06 / HEAVY[k], pan: (k - 4) * 0.12 });
      later(0.1, () => A.play('latch', { gain: 0.55, pan: (k - 4) * 0.12 }));
      done.lever++;
      kick(goal ? 1 : -0.6);
      if (navigator.vibrate) navigator.vibrate(18);
    }
  } else {
    l.told = false;
    l.drag = null;
    const d = l.side - l.p;
    l.v += (d * 130 - l.v * (l.fell ? 5 : 16)) * dt;
    l.p += l.v * dt;
    if (l.fell && Math.abs(d) < 0.04) {
      l.fell = false;
      A.play('back', { gain: 0.5, pan: (k - 4) * 0.12 });
      l.jig = 0.4;
      l.v *= -0.25;
    }
  }
  l.p = Math.max(-0.03, Math.min(1.03, l.p));
  const j = l.jig && !calm ? Math.sin(clock * 55) * 0.012 * l.jig : 0;
  P['lever' + k].rotation.x = LEAN.off + (LEAN.on - LEAN.off) * l.p + j;
  P['catch' + k].rotation.x = 0.11 * l.sq;
}
let kickV = 0,
  kickP = 0;
const kick = (a) => {
  if (!calm) kickV += a * 0.05;
};
// ---------- bells
const PL = { left: { taps: [], key: 0, ham: 0, play: [] }, right: { taps: [], key: 0, ham: 0, play: [] } };
function tap(side) {
  if (mode !== 'play') return;
  const b = PL[side];
  b.taps.push(clock);
  b.key = 1;
  lastAct = clock;
  A.play('tap', { gain: 0.8, pan: side === 'left' ? -0.5 : 0.5 });
  A.bell(side, 0.03, 0.34);
}
// which codes make sense on this bell right now
function wanted(side) {
  const ad = tutor ? tutor.want : mode === 'play' ? advise(g) : null;
  if (ad?.side !== side) return [];
  return ad.do === 'report' ? [T.CODE_CLEAR, T.CODE_DANGER] : ad.do === 'ring' ? [ad.code] : [];
}
const sum = (c) => c.reduce((a, b) => a + b, 0);
const endWait = (b, side) => {
  const n = b.taps.length,
    w = wanted(side);
  if (w.length === 1 && n === sum(w[0])) return 0.34;
  if (w.length === 2 && n === 6) return 0.34;
  if (n < 2) return 1.6;
  const m = (b.taps[n - 1] - b.taps[0]) / (n - 1);
  return Math.max(1.2, Math.min(2.2, m * 2.6));
};
// Taps to code. The right number of rings is enough: an uneven hand is not a wrong answer.
function heardAs(b, side) {
  const hit = wanted(side).find((c) => sum(c) === b.taps.length);
  return hit || readTaps(b.taps);
}
function ringOut(side, code, means = '', gain = 1) {
  let t = 0;
  PL[side].heard = { code, means, n: 0, until: 1e9 };
  for (const n of code) {
    for (let i = 0; i < n; i++) {
      PL[side].play.push({ at: clock + t, gain });
      t += 0.38;
    }
    t += 0.55;
  }
  return t;
}
function stepBells(dt) {
  for (const side of ['left', 'right']) {
    const b = PL[side],
      s = side === 'left' ? 'L' : 'R';
    while (b.play[0] && clock >= b.play[0].at) {
      const e = b.play.shift();
      A.bell(side, 0, e.gain);
      b.ham = 1;
      if (b.heard) {
        b.heard.n++;
        b.heard.until = clock + 1.7;
      }
    }
    if (b.taps.length && clock - b.taps[b.taps.length - 1] > endWait(b, side)) {
      const c = heardAs(b, side),
        want = wanted(side),
        good = want.some((w) => w.join() === c.join());
      b.flash = { good, until: clock + (good ? 0.8 : 0.9), code: good ? c : want[0], n: b.taps.length };
      b.taps = [];
      b.heard = null;
      if (good) done.ring++;
      if (!tutor?.ring(side, c)) g.ring(side, c);
    }
    b.key = Math.max(0, b.key - dt * 9);
    b.ham = Math.max(0, b.ham - dt * 7);
    P['tap' + s].position.z = P.home['tap' + s].z - 0.017 * b.key;
    P['hammer' + s].rotation.z = -0.55 * (1 - b.ham) * 0 + 0.32 * b.ham * 1;
    const d = P['dome' + s];
    d.rotation.z = calm ? 0 : Math.sin(clock * 90) * 0.02 * b.ham;
  }
}
// ---------- the code strip: shows each ring you hear as a dot, then shows the dots to ring, beating time until you start
const beats = (code) => {
  const o = [];
  let t = 0;
  for (const n of code) {
    for (let i = 0; i < n; i++, t += 0.42) o.push(t);
    t += 0.55;
  }
  return o;
};
const dots = (code) => code.map((n) => '<i></i>'.repeat(n)).join('<i class=gap></i>');
let strip = { key: '', t0: 0 };
function stepCode() {
  let side,
    head,
    rows,
    lit = 0,
    cls = '',
    due = '',
    b;
  for (const q of ['left', 'right']) {
    const h = PL[q].heard;
    if (h && (PL[q].play.length || clock < h.until)) {
      [side, head, rows, lit] = [q, `${NAME[q]} rings <small>${h.means}</small>`, [{ code: h.code }], h.n];
    } else if (h) PL[q].heard = null;
  }
  for (const q of ['left', 'right'])
    if (PL[q].flash) {
      if (clock > PL[q].flash.until) PL[q].flash = null;
      else {
        const f = PL[q].flash;
        if (!f.code) continue;
        [side, head, rows, lit, cls] = [
          q,
          f.good ? 'That’s it' : 'Try again',
          [{ code: f.code }],
          f.good ? 9 : f.n,
          f.good ? 'good' : 'bad',
        ];
      }
    }
  const ad = mode !== 'play' || g.ending ? null : tutor ? tutor.want : advise(g);
  if (ad && (ad.do === 'ring' || ad.do === 'report')) {
    b = PL[ad.side];
    if (!side || b.taps.length) {
      side = ad.side;
      due = ad.side;
      lit = b.taps.length;
      cls = '';
      head = ad.do === 'report' ? `Tell ${NAME[side]}` : `Ring ${NAME[side]}`;
      if (input === 'keys') head += ` <small>${side === 'left' ? 'Q' : 'P'} key</small>`;
      rows =
        ad.do === 'report'
          ? [
              { code: T.CODE_CLEAR, name: 'Red lamp seen' },
              { code: T.CODE_DANGER, name: 'No lamp', red: 1 },
            ]
          : [{ code: ad.code }];
    }
  }
  const e = $('code');
  e.classList.toggle('hide', !side || mode !== 'play');
  let beat = -1;
  if (side && mode === 'play') {
    const key = side + head + JSON.stringify(rows);
    if (key !== strip.key) {
      strip = { key, t0: clock };
      e.innerHTML = `<p>${head}</p>${rows.map((q) => `<div class="row${q.red ? ' red' : ''}">${q.name ? `<span>${q.name}</span>` : ''}${dots(q.code)}</div>`).join('')}`;
      strip.w = e.offsetWidth;
    }
    e.classList.toggle('good', cls === 'good');
    e.classList.toggle('bad', cls === 'bad');
    if (due && !lit && rows.length === 1) {
      const o = beats(rows[0].code),
        u = (clock - strip.t0) % (o[o.length - 1] + 1.9);
      beat = o.findIndex((q) => u >= q && u < q + 0.24);
      if (beat >= 0 && beat !== strip.beat) PL[due].key = 0.85;
      strip.beat = beat;
    }
    for (const row of e.querySelectorAll('.row'))
      [...row.querySelectorAll('i:not(.gap)')].forEach((d, i) => {
        d.classList.toggle('on', i < lit);
        d.classList.toggle('beat', i === beat);
      });
    const q = project(V(side === 'left' ? -L.TX : L.TX, L.SY - 0.22, L.TZ - 0.085)),
      w = strip.w / 2 + 8,
      behind = side === 'left' && yaw < -0.55 ? 0 : side === 'right' && yaw > 0.55 ? innerWidth : q.x, // looking away: keep it at the edge nearest the button
      x = Math.max(w, Math.min(innerWidth - w, behind));
    e.style.left = x + 'px';
    e.style.top = (behind === q.x ? q.y + 12 : innerHeight * 0.16) + 'px';
    e.classList.toggle('away', behind !== q.x);
    e.style.setProperty('--tip', Math.max(-w + 26, Math.min(w - 26, q.x - x)) + 'px');
  }
  // the thing that needs your hand catches the light
  for (const q of ['left', 'right']) {
    const m = S.call[q === 'left' ? 'tapL' : 'tapR'];
    m.emissiveIntensity = due === q ? (beat >= 0 || lit ? 1.1 : 0.28) : hover === q ? 0.3 : 0;
  }
  const show = ad?.do === 'lever' && (tutor || shown);
  for (let k = 1; k <= 7; k++)
    S.call['lever' + k].emissiveIntensity =
      show && ad.n === k && !LV[k].held ? 0.16 + 0.12 * Math.sin(clock * 5) : hover === 'lever' + k ? 0.07 : 0;
}
// ---------- what the railway tells us
const NAME = { left: 'Harrow Moor', right: 'Coldbrook' };
function on(e) {
  const t = e.train,
    K = t && T.KIND[t.kind];
  if (e.type === 'offer') ringOut('left', K.code, `“Will you take ${t.kind === 'express' ? 'an' : 'a'} ${K.name}?”`);
  if (e.type === 'onward') {
    const o = g.trains.find((x) => x.onward && !['gone', 'away'].includes(x.phase)) || g.trains[0];
    later(0.1, () => ringOut('right', T.KIND[o.kind].code, '“Yes, line clear”'));
    later(1.6, () => once('e_ahead'));
  }
  if (e.type === 'entering') {
    ringOut('left', [2], '“Train on its way”');
    later(0.9, () => once('e_way'));
  }
  if (e.type === 'right-clear') {
    ringOut('right', [2, 1], '“Train has reached me”');
    later(1.6, () => once('e_reached'));
  }
  if (e.type === 'cleared') {
    if (t.id === 'D') speak('e_sleep');
    else if (e.wait >= T.PROMPT) speak('e_slow');
    else once('e_quick');
  }
  if (e.type === 'not-yet') speak('e_notyet', { now: true });
  if (e.type === 'too-late') speak('e_toolate', { now: true });
  if (e.type === 'misheard') speak(e.early ? 'e_early' : e.want ? 'e_wrong' : 'e_nothing', { now: true });
  if (e.type === 'busy') speak('e_busy', { now: true });
  if (e.type === 'restore') {
    LV[e.n].jig = 1;
    speak('e_restore', { now: true, how: `Put lever ${e.n} back first.` });
  }
  if (e.type === 'stopped') {
    if (e.at !== 'loop') later(0.5, () => A.whistle(e.at === 'home' ? -0.8 : 0.7));
    later(1.2, () => speak('e_' + e.at));
  }
  if (e.type === 'lever' && [1, 2, 5, 6].includes(e.n))
    later(0.42, () => A.play('arm', { gain: 0.55, pan: e.n < 3 ? -0.7 : 0.7 }));
  if (e.type === 'arm-dropped') A.play('arm', { gain: 0.4, pan: e.n < 3 ? -0.7 : 0.7 });
  if (e.type === 'false-alarm') speak('e_false' + e.count, { now: true });
  if (e.type === 'call') {
    S.phoneRing = clock;
    for (let i = 0; i < 7; i++) later(i * 3.4, () => g.call && (A.phone = A.play('phone', { gain: 0.5, pan: -0.6, wander: 0 })));
  }
  if (e.type === 'call-answered') {
    quiet();
    A.play('lift', { gain: 0.8, pan: -0.6 });
    speak(e.id, { now: true });
    S.phoneUp = speech.until;
  }
  if (e.type === 'emergency') {
    A.whistle(-0.9, 2.6, 0.8);
    shake = calm ? 0 : 1;
    later(1.2, () => speak('e_brakes', { now: true }));
  }
  if (e.type === 'ending') finish(e.kind);
}
function quiet() {
  try {
    A.phone?.stop();
  } catch {}
  A.phone = null;
}
function finish(kind) {
  if (speech) speech.hold = false;
  waiting = null;
  let wait = 3.5;
  if (kind === 'saved' || kind === 'late-save') {
    ringOut('left', [6], '“Everything stopped”');
    later(2.6, () => speak('x_saved', { now: true }));
    wait = 6.4;
  } else if (kind === 'near-miss') {
    later(1.5, () => speak('x_near', { now: true }));
    wait = 5.5;
  }
  skyT = 1;
  later(wait, showBook);
}
function showBook() {
  mode = 'over';
  const tb = document.querySelector('#book tbody');
  tb.innerHTML = '';
  const kinds = { local: 'Local passenger', express: 'Express', goods: 'Goods' };
  for (const t of g.trains) {
    const r = tb.insertRow(),
      m = g.minutesLate(t);
    const c = [
      kinds[t.kind],
      t.time,
      t.phase === 'due' || t.phase === 'offered' ? 'held' : m ? m + ' min' : 'right time',
      t.sent === 'danger' ? '6, no lamp' : t.cleared ? '2, 1' + (t.lamp ? '' : ', no lamp!') : '',
    ];
    c.forEach((x) => (r.insertCell().textContent = x));
  }
  const late = g.trains.reduce((a, t) => a + g.minutesLate(t), 0);
  $('verdict').innerHTML = '';
  const b = document.createElement('b'),
    p = document.createElement('p');
  b.textContent = TXT.END[g.ending].title;
  p.textContent = TXT.END[g.ending].text(g.edith.trust, late, g.falseAlarms, { told: g.edith.told, moving: g.expressMoving });
  $('verdict').append(b, p);
  $('book').hidden = false;
  $('menuBtn').hidden = true;
  paintSay('', '');
  speech = null;
  if (voices && g.ending === 'saved' && g.edith.trust >= 1) later(0.8, () => A.voice('thanks', 'E'));
  $('retry').focus();
}
// ---------- start, pause, retry
function begin(soft, teach = false) {
  gentle = soft;
  $('gentle').checked = soft;
  for (const m of trains.values()) {
    S.out.remove(m.g);
    if (m.tail) S.out.remove(m.tail);
    S.out.remove(m.headG);
  }
  trains.clear();
  timers = [];
  for (let k = 1; k <= 7; k++) Object.assign(LV[k], { p: 0, v: 0, side: 0, held: false });
  for (const b of Object.values(PL)) {
    b.taps = [];
    b.play = [];
    b.heard = b.flash = null;
  }
  g = createGame({ emit: on });
  heard.clear();
  tutor = ghost = null;
  if (teach) {
    g.offerAt = Infinity; // Edith sends nothing until the handover is done
    ghost = {
      id: 'G',
      kind: 'local',
      cars: 3,
      lamp: true,
      phase: 'away',
      x: 92,
      v: 0.7,
      len: 64.2,
      looped: false,
      enteredAt: 0,
      tailPastAt: 0,
      go: false,
    };
    ghost.leave = () => ghost && (ghost.go = true);
    tutor = createTutor({
      say: (id, now) => speak(id, { now }),
      busy: () => !!speech,
      lever: (n) => !!g.lever[n],
      looked: () => yaw < -0.75,
      ringOut: (side, c) => ringOut(side, c, '“Thank you”'),
      ghost,
    });
  }
  $('skipBtn').hidden = !teach;
  mode = 'play';
  yawGoal = 0;
  lampT = 1;
  skyT = 0;
  lastAct = clock;
  speech = waiting = null;
  S.phoneUp = 0;
  quiet();
  A.hush();
  A.resume();
  $('book').hidden = true;
  $('title').classList.add('off');
  $('title').inert = true;
  $('menuBtn').hidden = false;
  paintSay('', '');
  canvas.focus();
}
const startGame = (teach) => {
  A.start().then(() => A.play('switch', { gain: 0.9 }));
  begin($('gentleT').checked, teach);
};
$('start').onclick = () => startGame(true);
$('startAlone').onclick = () => startGame(false);
$('skipBtn').onclick = () => {
  tutor?.stop();
  A.hush();
  speech = waiting = null;
  canvas.focus();
};
$('retry').onclick = () => begin(gentle);
$('retryGentle').onclick = () => begin(true);
function pause() {
  if (mode !== 'play') return;
  mode = 'pause';
  for (let k = 1; k < 7; k++) release(k);
  A.stop();
  $('menu').showModal();
}
function unpause() {
  if (mode === 'pause') {
    mode = 'play';
    A.resume();
  }
}
$('menuBtn').onclick = pause;
$('phoneBtn').onclick = () => {
  g.answer();
  lastAct = clock;
  canvas.focus();
};
$('menu').addEventListener('close', unpause);
const shutMenu = () => {
  $('menu').close();
  unpause(); // now, not when the browser gets round to its close event
  canvas.focus();
};
$('resume').onclick = shutMenu;
$('again').onclick = () => {
  $('menu').close();
  begin(gentle);
};
$('vol').oninput = (e) => A.volume(e.target.value / 100);
$('voices').onchange = (e) => {
  voices = e.target.checked;
  if (!voices) A.hush();
};
$('gentle').onchange = (e) => (gentle = e.target.checked);
$('calm').checked = calm;
$('calm').onchange = (e) => (calm = e.target.checked);
document.addEventListener('visibilitychange', () => document.hidden && pause());
$('menuBtn').hidden = true;
// ---------- pointer: levers, bells, telephone, or look
const ray = new THREE.Raycaster(),
  hits = [];
const hit = (w, h, d, name, parent, pos) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false }));
  m.userData.name = name;
  m.position.copy(pos);
  parent.add(m);
  hits.push(m);
};
for (let k = 1; k <= 7; k++) hit(0.19, 0.84, 0.14, 'lever' + k, P['lever' + k], new THREE.Vector3(0, 1.4, 0));
for (const s of [-1, 1]) {
  hit(0.34, 0.36, 0.3, s < 0 ? 'left' : 'right', S.prop, V(s * L.BX, L.SY, L.SZ + 0.14));
  hit(0.24, 0.2, 0.12, s < 0 ? 'left' : 'right', S.prop, V(s * L.TX, L.SY - 0.24, L.TZ));
}
hit(0.3, 0.3, 0.3, 'phone', S.prop, V(-1.06, L.SY, L.SZ + 0.1));
const project = (v) => {
  const q = v.clone().project(cam);
  return { x: ((q.x + 1) / 2) * innerWidth, y: ((1 - q.y) / 2) * innerHeight };
};
function pick(e) {
  ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), cam);
  const n = ray.intersectObjects(hits, false).map((h) => h.object.userData.name);
  if (n[0] && !n[0].startsWith('lever')) return n[0];
  // levers: whichever handle is nearest the finger, so one pulled towards you never hides its neighbour
  let best = null,
    bd = 1e9;
  for (let k = 1; k <= 7; k++) {
    const at = (h) => {
        const a = P['lever' + k].rotation.x;
        return project(new THREE.Vector3(L.LX[k - 1], L.PIV + h * Math.cos(a), h * Math.sin(a)));
      },
      a = at(1.76),
      b = at(1.0),
      dx = b.x - a.x,
      dy = b.y - a.y,
      u = Math.max(0, Math.min(1, ((e.clientX - a.x) * dx + (e.clientY - a.y) * dy) / (dx * dx + dy * dy))),
      d = Math.hypot(e.clientX - a.x - dx * u, e.clientY - a.y - dy * u);
    if (d < bd) {
      bd = d;
      best = k;
    }
  }
  return bd < Math.max(24, innerHeight * 0.035) ? 'lever' + best : n[0];
}
const handleAt = (k, p) => {
  const a = LEAN.off + (LEAN.on - LEAN.off) * p;
  return project(new THREE.Vector3(L.LX[k - 1], L.PIV + 1.62 * Math.cos(a), 1.62 * Math.sin(a)));
};
const ptr = new Map();
let yaw = 0,
  yawGoal = 0,
  keyLook = 0,
  padLook = 0;
canvas.addEventListener('pointerdown', (e) => {
  if (mode !== 'play') return;
  canvas.focus();
  const n = pick(e);
  canvas.setPointerCapture(e.pointerId);
  if (n?.startsWith('lever')) {
    const k = +n[5];
    grab(k, false);
    if (e.pointerType === 'touch') which(k);
    const a = handleAt(k, 0),
      b = handleAt(k, 1),
      d = { x: b.x - a.x, y: b.y - a.y },
      len = Math.max(110, Math.hypot(d.x, d.y)) * 0.9,
      u = Math.hypot(d.x, d.y);
    ptr.set(e.pointerId, { k, x: e.clientX, y: e.clientY, p0: LV[k].p, ux: (d.x / u) * 0.5, uy: 1, len });
  } else if (n === 'left' || n === 'right') tap(n);
  else if (n === 'phone') {
    if (g.answer()) lastAct = clock;
  } else ptr.set(e.pointerId, { look: true, x: e.clientX, y0: yawGoal });
});
canvas.addEventListener('pointermove', (e) => {
  const p = ptr.get(e.pointerId);
  if (!p) {
    if (e.pointerType === 'mouse' && mode === 'play') {
      const n = pick(e);
      hover = n || '';
      canvas.style.cursor = n ? (n.startsWith('lever') ? 'grab' : 'pointer') : 'ew-resize';
    }
    return;
  }
  if (p.look) {
    yawGoal = Math.max(-1.08, Math.min(1.08, p.y0 + ((e.clientX - p.x) / innerWidth) * (innerWidth < 700 ? 2.6 : 2.2)));
    return;
  }
  if (p.k <= 6) LV[p.k].want = p.p0 + ((e.clientX - p.x) * p.ux * 0.3 + (e.clientY - p.y) * p.uy) / p.len;
});
const up = (e) => {
  const p = ptr.get(e.pointerId);
  if (!p) return;
  ptr.delete(e.pointerId);
  if (p.look) {
    p.look = false;
    yawGoal = 0;
  } else {
    which(0);
    release(p.k);
  }
};
canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', up);
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (/^(Digit|Numpad|Key[QPT]|Arrow)/.test(e.code)) input = 'keys';
  if (e.code === 'Escape' || e.code === 'Pause') {
    if (mode === 'play') {
      e.preventDefault();
      pause();
    }
    return;
  }
  if (mode !== 'play') return;
  const d = /^(Digit|Numpad)([1-7])$/.exec(e.code);
  if (d) grab(+d[2], true);
  else if (e.code === 'KeyQ') tap('left');
  else if (e.code === 'KeyP') tap('right');
  else if (e.code === 'KeyT') g.answer();
  else if (e.code === 'ArrowLeft') keyLook = 1;
  else if (e.code === 'ArrowRight') keyLook = -1;
});
addEventListener('keyup', (e) => {
  const d = /^(Digit|Numpad)([1-7])$/.exec(e.code);
  if (d) release(+d[2]);
  if ((e.code === 'ArrowLeft' && keyLook > 0) || (e.code === 'ArrowRight' && keyLook < 0)) keyLook = 0;
});
addEventListener('blur', () => {
  keyLook = 0;
  for (let k = 1; k < 7; k++) release(k);
});
const pad = { sel: 2, b: [] };
function stepPad() {
  const q = [...(navigator.getGamepads?.() || [])].find(Boolean);
  if (!q) return;
  const b = q.buttons.map((x) => x.pressed),
    dn = (i) => b[i] && !pad.b[i];
  if (b.some(Boolean)) input = 'pad';
  if (mode !== 'play') {
    // menus: direction pad moves between controls, A presses, B or Start goes back
    const box = mode === 'title' ? $('title') : mode === 'pause' ? $('menu') : mode === 'over' ? $('book') : null,
      el = box ? [...box.querySelectorAll('button,input')] : [];
    if (el.length) {
      let i = el.indexOf(document.activeElement);
      if (dn(13) || (dn(15) && el[i]?.type !== 'range')) i++;
      if (dn(12) || (dn(14) && el[i]?.type !== 'range')) i--;
      i = Math.max(0, Math.min(el.length - 1, i));
      if (el[i]?.type === 'range' && (dn(14) || dn(15))) {
        el[i].value = +el[i].value + (dn(15) ? 10 : -10);
        el[i].oninput?.({ target: el[i] });
      }
      if (b.some(Boolean)) el[i].focus({ focusVisible: true });
      const press = dn(0),
        back = mode === 'pause' && (dn(1) || dn(9));
      pad.b = b;
      if (back) shutMenu();
      else if (press) el[i].click();
      return;
    }
    pad.b = b;
    return;
  }
  if (dn(4)) tap('left');
  if (dn(5)) tap('right');
  if (dn(3)) g.answer();
  if (dn(14)) {
    pad.sel = Math.max(1, pad.sel - 1);
    LV[pad.sel].jig = 0.5;
  }
  if (dn(15)) {
    pad.sel = Math.min(6, pad.sel + 1);
    LV[pad.sel].jig = 0.5;
  }
  if (dn(0)) grab(pad.sel, true);
  if (!b[0] && pad.b[0]) release(pad.sel);
  if (dn(9)) pause();
  padLook = Math.abs(q.axes[0]) > 0.25 ? -q.axes[0] : 0;
  pad.b = b;
}
// ---------- each frame
const Cb = new THREE.Vector3(),
  base = V(0, -1.32, 1.66);
let click = 0,
  puffT = 0;
function needle(o, a, dt) {
  o.userData.a = (o.userData.a ?? 0) + (a - (o.userData.a ?? 0)) * Math.min(1, dt * 9);
  o.rotation.z = o.userData.a + (calm ? 0 : Math.sin(clock * 31) * 0.004);
}
function frame(dt) {
  clock += dt;
  for (let i = timers.length - 1; i >= 0; i--) if (timers[i] && clock >= timers[i].at) timers.splice(i, 1)[0].f();
  if (mode === 'play' && g) {
    const slow = gentle ? 0.8 : 1;
    let left = dt * slow;
    while (left > 0) {
      const h = Math.min(left, 1 / 60);
      g.tick(h);
      left -= h;
    }
  }
  if (mode === 'title') titleTrain(dt);
  stepPad();
  for (let k = 1; k <= 7; k++) {
    let d = dt;
    while (d > 0) {
      stepLever(LV[k], Math.min(d, 1 / 120));
      d -= 1 / 120;
    }
  }
  stepBells(dt);
  // light: lamp warms up like a filament, dawn comes at the end
  const a = S.lamp + (lampT - S.lamp) * Math.min(1, dt * (lampT ? 5 : 8));
  S.dawn = (S.dawn || 0) + (skyT - (S.dawn || 0)) * Math.min(1, dt * 0.5);
  if (Math.abs(a - S.lamp) > 0.002 || Math.abs((S.dawnSet ?? -1) - S.dawn) > 0.01) {
    S.skyColor.setRGB(0.03 + 0.5 * S.dawn, 0.042 + 0.43 * S.dawn, 0.062 + 0.42 * S.dawn);
    const was = S.lamp;
    S.setLight(Math.abs(lampT - a) < 0.004 ? lampT : a);
    S.dawnSet = S.dawn;
    if (was < 0.5 !== S.lamp < 0.5 || S.lamp === lampT) S.reflect();
  }
  const D = S.dawn,
    fogN = g
      ? (S.fogNow = (S.fogNow ?? 0) + ((g.trains[Math.min(5, g.next)]?.fog ?? 0.8) - (S.fogNow ?? 0)) * Math.min(1, dt * 0.12))
      : 0.25;
  S.out.fog.density = 0.0085 + 0.0125 * fogN;
  S.fogC.setRGB(0.019 + 0.2 * D, 0.027 + 0.2 * D, 0.041 + 0.22 * D);
  S.mist.forEach((m, i) => {
    m.material.color.copy(S.fogC).multiplyScalar(1.12 + 0.1 * i);
    m.material.opacity = Math.min(1, 0.55 + 0.45 * fogN);
  });
  S.lights.hemi.intensity = 0.95 + 2 * D;
  S.lights.moon.intensity = 0.3 + 0.6 * D;
  // camera: one body, leaning to look, pushed a little by each lever
  const look = keyLook || padLook;
  if (mode === 'play' && yaw < -0.8 && yawGoal + keyLook + padLook < -0.5 && !S.looked) {
    S.looked = true;
    done.look++;
  }
  if (yaw > -0.1) S.looked = false;
  const goal = look ? look * 1.05 : yawGoal;
  yaw += (goal - yaw) * Math.min(1, dt * 7);
  kickV += (-kickP * 160 - kickV * 14) * dt;
  kickP += kickV * dt;
  shake = Math.max(0, shake - dt * 0.8);
  let pull = 0;
  for (let k = 1; k < 7; k++) if (LV[k].held && !LV[k].block) pull = Math.max(pull, Math.abs(LV[k].p - LV[k].side));
  const br = calm ? 0 : Math.sin(clock * 0.9) * 0.004;
  cam.position
    .copy(base)
    .add(Cb.set(0, 0, S.back || 0))
    .add(Cb.set(-Math.sin(yaw) * 0.42, br + kickP * 0.4, (1 - Math.cos(yaw)) * -0.9 + pull * 0.05 - kickP * 0.3));
  cam.rotation.set(
    THREE.MathUtils.degToRad(
      -12.2 +
        (cam.aspect < 1 ? -3 : 0) -
        (S.tilt = (S.tilt ?? 1) + ((mode === 'title' ? 1 : 0) - (S.tilt ?? 1)) * Math.min(1, dt * 4)) *
          (cam.aspect < 1 ? 17 : 7) +
        Math.abs(yaw) * 8,
    ) +
      kickP * 0.25 +
      (shake ? Math.sin(clock * 47) * 0.006 * shake : 0),
    yaw,
    0,
    'YXZ',
  );
  cam.updateMatrixWorld();
  // instruments
  if (g) {
    const A3 = { normal: 0, clear: 0.916, train: -0.916 };
    needle(P.needleL, A3[g.left], dt);
    needle(P.needleR, A3[g.right], dt);
    const l1 = LV[1];
    needle(P.needleD, g.arm(1) ? -0.9 : l1.p > 0.25 && l1.p < 0.9 ? 0 : 0.9, dt);
  }
  const ringing = g?.call && (clock - S.phoneRing) % 4.5 < 2.2;
  P.phone.position.copy(P.home.phone);
  P.phone.rotation.set(0, 0, 0);
  if (ringing && !calm) P.phone.rotation.z = Math.sin(clock * 70) * 0.035;
  if (S.phoneUp > clock) {
    P.phone.position.y += 0.09;
    P.phone.position.z += 0.1;
    P.phone.rotation.z = 0.5;
  }
  P.duster.rotation.x = LEAN.off + (LV[7].jig ? Math.sin(clock * 30) * 0.02 * LV[7].jig : 0);
  P.duster.rotation.z = calm ? 0 : Math.sin(clock * 0.7) * 0.004;
  const pb = $('phoneBtn'),
    wantPb = mode === 'play' && !!g?.call;
  if (pb.hidden === wantPb) pb.hidden = !wantPb;
  // signals and trains
  const dens = S.out.fog.density,
    haze = (pos, k = 1) => Math.exp(-cam.position.distanceTo(pos) * dens * 0.95) * k;
  for (const n of [2, 5, 6]) {
    const s = S.signals[n],
      on = g ? g.arm(n) : 0;
    s.v = (s.v || 0) + ((on - s.a) * 60 - (s.v || 0) * 7) * dt;
    s.a += s.v * dt;
    s.arm.rotation.z = -0.83 * s.a;
    s.glow.material.color.set(s.a > 0.6 ? 0x38ffa0 : 0xff2412);
    s.glow.material.opacity = haze(s.glow.position, 0.95);
    s.glow.scale.setScalar(1.6 + 130 * dens);
  }
  let near = 999,
    vx = 0,
    vv = 0;
  S.lights.head.intensity = S.lights.red.intensity = S.lights.cab.intensity = 0;
  const dots = { near: 0, home: 0, main: 0, loop: 0, away: 0 };
  click = 0;
  if (ghost) {
    ghost.v = Math.min(ghost.go ? 11 : 0.7, ghost.v + 0.7 * dt);
    ghost.x += ghost.v * dt;
  }
  let pulling = false;
  if (g)
    for (const t of ghost ? [...g.trains, ghost] : g.trains) {
      const vis = ['running', 'home', 'loop', 'starter', 'away'].includes(t.phase) && t.x > -240 && t.x - t.len < 200;
      let m = trains.get(t.id);
      if (!vis) {
        if (m) {
          S.out.remove(m.g, m.headG);
          if (m.tail) S.out.remove(m.tail);
          trains.delete(t.id);
        }
      } else {
        if (!m) trains.set(t.id, (m = { ...S.makeTrain(t), lx: t.x }));
        S.placeTrain(m, t.x, !!t.looped || (!!g.lever[3] && t.looped === undefined));
        const last = m.v[m.v.length - 1];
        m.headG.position.copy(V(t.x + 0.3, S.laneY(t.x, t.looped) - 0.75, L.RAIL + 1.47));
        m.headG.material.opacity = haze(m.headG.position, t.x < 6 ? 0.9 : Math.max(0, 0.9 - (t.x - 6) * 0.12));
        m.headG.scale.setScalar(3 + 170 * dens);
        if (m.tail) {
          m.tail.position.copy(V(last.end + 0.25, last.y - 0.72, L.RAIL + 1.66));
          const behind = Math.max(0, Math.min(1, (last.end + 3) / 9));
          m.tail.material.opacity = haze(m.tail.position, 1) * (0.12 + 0.88 * behind);
          m.tail.scale.setScalar(1.7 + 120 * dens);
        }
        const a0 = t.x - t.len,
          d = a0 <= 0 && t.x >= 0 ? 10 : 10 + Math.min(Math.abs(t.x), Math.abs(a0));
        if (d < near) {
          near = d;
          vx = (Math.max(-60, t.x) + Math.max(-60, a0)) / 2;
          vv = t.v;
          pulling = t.phase === 'away' || t.v < T.KIND[t.kind].speed * 0.93;
          for (const c of m.v)
            for (const o of [2, c.len - 3])
              if (
                Math.floor((c.end + c.len - o) / 18.3) !== Math.floor((c.end + c.len - o - t.x + m.lx) / 18.3) &&
                Math.abs(c.end) < 60
              )
                click++;
          S.lights.head.position.copy(V(t.x + 2, L.YM - 0.5, L.RAIL + 1.7));
          S.lights.head.intensity = t.x < 70 ? 34 : 0;
          if (m.tail) {
            S.lights.red.position.copy(V(last.end - 0.6, last.y - 0.7, L.RAIL + 1.5));
            S.lights.red.color.setRGB(1, 0.06, 0.03);
            S.lights.red.intensity = 9;
          } else if (!t.lamp) {
            // no lamp: the bare end catches what light there is, so 'not there' never looks like 'cannot see'
            S.lights.red.position.copy(V(last.end - 3.4, last.y - 2.2, L.RAIL + 2.6));
            S.lights.red.color.setRGB(0.75, 0.8, 1);
            S.lights.red.intensity = 16;
          }
          S.lights.cab.position.copy(V(t.x - 6.6, last.y, L.RAIL + 2.2));
          S.lights.cab.intensity = 5;
        }
        m.puff = (m.puff || 0) + dt * (t.v > 0.3 ? 2.2 + t.v * 0.22 : 0.9);
        if (m.puff > 1 && t.x < 110) {
          m.puff = 0;
          const s = S.puffs.find((s) => !s.visible);
          if (s) {
            s.visible = true;
            s.position.copy(V(t.x - 1, S.laneY(t.x - 1, t.looped), L.RAIL + 3.5));
            s.userData = { life: 1, vy: 1.7, vx: t.v * 0.35, s: 0.9 };
            s.material.rotation = Math.random() * 6;
          }
        }
        m.lx = t.x;
      }
      if (['running', 'home'].includes(t.phase) && t.x < T.HOME - 1)
        t.phase === 'home' || t.x > T.HOME - 60 ? (dots.home = 1) : (dots.near = 1);
      if (
        t.enteredAt != null &&
        t.x >= T.HOME - 1 &&
        t.x - t.len < (t.looped ? T.LOOP_EXIT : T.STARTER) + 12 &&
        t.phase !== 'gone'
      )
        dots[t.looped && t.x - t.len < 76 ? 'loop' : 'main'] = 1;
      if (t.phase === 'away' && t.x > (t.looped ? T.LOOP_EXIT : T.STARTER) && t.x < 420) dots.away = 1;
    }
  for (const k in dots) {
    const m = S.dots[k].material;
    m.emissiveIntensity += ((dots[k] ? 3.2 : 0) - m.emissiveIntensity) * Math.min(1, dt * 10);
  }
  for (const s of S.puffs)
    if (s.visible) {
      const u = s.userData;
      u.life -= dt * 0.36;
      if (u.life <= 0) {
        s.visible = false;
        continue;
      }
      u.vx *= 1 - dt * 0.9;
      s.position.x += (u.vx - 0.3) * dt;
      s.position.y += u.vy * dt;
      u.vy *= 1 - dt * 0.5;
      s.scale.setScalar(0.9 + (1 - u.life) * 5.5);
      const lit = Math.max(0, 1 - Math.abs(s.position.x) / 16) * 0.25 * S.lamp;
      s.material.color.setRGB(0.07 + lit + 0.5 * D, 0.08 + lit * 0.8 + 0.5 * D, 0.1 + lit * 0.55 + 0.5 * D);
      s.material.opacity = Math.min(1, u.life * 1.5) * 0.8 * Math.exp(-Math.hypot(s.position.x, 10) * dens * 0.6);
    }
  A.train(near, vx, vv, click, pulling);
  S.lights.stove.intensity = 1.5 + (calm ? 0 : Math.sin(clock * 7) * 0.12 + Math.sin(clock * 17) * 0.08);
  if (mode === 'play') stepTalk(dt);
  stepCode();
}
// ---------- Walter: talks you through the first train, then only says what is new, and steps in when you stop
let now = { id: '', t0: 0, said: false },
  shown = false;
function stepTalk(dt) {
  if (speech && clock > speech.until) {
    speech = null;
    paintSay('', '');
    if (waiting && clock - waiting.at < 5) speak(waiting.id, { how: waiting.extra });
    waiting = null;
  }
  if (tutor) {
    tutor.step(dt);
    if (!tutor.active) {
      tutor = null;
      $('skipBtn').hidden = true;
      g.offerAt = g.t + 2.5;
      for (const b of Object.values(PL)) b.taps = [];
      return;
    }
    const w = tutor.want;
    if (w && tutor.name) paintSay(WHO.W, speech?.line || LINES[tutor.name][1], how(w));
    else if (w && !speech) paintSay('', how(w));
    if (w?.do === 'lever' && !speech && clock % 2.4 < dt && !LV[w.n].held) LV[w.n].jig = 0.45;
    return;
  }
  const ad = advise(g),
    asleep = g.next > 3,
    idle = clock - lastAct > (ad?.do === 'wait' ? 8 : asleep ? 12 : 9);
  shown = !!ad && (g.next < 2 || gentle || idle || ad.do === 'phone');
  if (!ad) return;
  if (ad.id !== now.id) now = { id: ad.id, t0: clock, said: false };
  if (!speech) {
    const ringing = PL.left.play.length || PL.right.play.length,
      fresh = !heard.has(ad.id),
      talk = ad.do === 'wait' ? fresh && g.next < 3 : g.next === 0 || gentle || (fresh && !asleep) || idle;
    if (talk && !now.said && !ringing && clock - now.t0 > 0.5) {
      now.said = true;
      now.at = clock;
      speak(ad.id, { how: how(ad) });
    } else if (now.said && idle && ad.do !== 'wait' && clock - now.at > 15) now.said = false;
    else {
      const t = shown ? ad.text : '';
      if (t !== $('line').textContent || (t && how(ad) !== $('how').textContent)) paintSay(t ? WHO.W : '', t, t ? how(ad) : '');
    }
  }
  if (ad.do === 'lever' && shown && clock % 2.4 < dt && !LV[ad.n].held) LV[ad.n].jig = 0.45;
}
// title: the last coach of a train going away, its red lamp the only light
g = createGame();
{
  const t = g.trains[0];
  Object.assign(t, { phase: 'away', x: 100, v: 0, looped: false, enteredAt: 1, tailPastAt: 1 });
  yaw = yawGoal = -1.08;
}
function titleTrain(dt) {
  const t = g.trains[0];
  t.v = calm ? 0 : 1.1;
  t.x += t.v * dt;
  if (t.x > 190) t.x = 100;
}
const resize = () => S.size(innerWidth, innerHeight);
addEventListener('resize', resize);
resize();
let last = performance.now(),
  fps = [],
  manual = dev.has('manual');
function loop(n) {
  const dt = Math.min(0.1, (n - last) / 1000);
  last = n;
  if (mode !== 'pause') frame(dt);
  else stepPad();
  S.render();
  if (dev.has('stats')) {
    fps.push(dt);
    if (fps.length > 60) fps.shift();
    $('stats').hidden = false;
    const i = S.r.info.render;
    $('stats').textContent =
      `${(fps.length / fps.reduce((a, b) => a + b, 0)).toFixed(0)} fps, ${i.calls} draw calls, ${(i.triangles / 1000).toFixed(0)}k triangles`;
  }
  requestAnimationFrame(loop);
}
// for tests and for recording: step time by hand
if (dev.has('manual') || dev.has('test'))
  window.TL = {
    get g() {
      return g;
    },
    get mode() {
      return mode;
    },
    S,
    A,
    LV,
    PL,
    T,
    begin,
    tap,
    grab,
    release,
    advise: () => advise(g),
    step: (dt, n = 1, draw = true) => {
      for (let i = 0; i < n; i++) mode === 'pause' ? stepPad() : frame(dt);
      if (draw) S.render();
      else {
        S.prop.updateMatrixWorld();
        cam.updateMatrixWorld();
      }
    },
    look: (y) => (yawGoal = y),
    skip: (f) => f(g),
    finish,
    get tutor() {
      return tutor;
    },
    speech: () => speech,
    info: () => S.r.info.render,
    project,
    handleAt,
    bellAt: (s) => project(V(s === 'left' ? -L.TX : L.TX, L.SY - 0.25, L.TZ)),
  };
await S.warmUp((n) => tick('fog', n));
setTimeout(() => $('load').classList.add('done'), 250);
setTimeout(() => $('load').remove(), 1100);
if (!manual) requestAnimationFrame(loop);
document.body.dataset.ready = '1';
$('start').focus();
