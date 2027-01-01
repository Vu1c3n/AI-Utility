import * as THREE from 'three';
import { createScene, V, LEAN, L } from './scene.js';
import { createGame, readTaps } from './rules.js';
import { advise } from './advice.js';
import { T, NIGHT } from './tuning.js';
import { createAudio } from './audio.js';
import * as TXT from './words.js';
const $ = (id) => document.getElementById(id),
  canvas = $('c'),
  A = createAudio(),
  dev = new URLSearchParams(location.search + '&' + location.hash.slice(1));
const S = await createScene(canvas);
const { cam, parts: P } = S;
let g,
  mode = 'title',
  clock = 0,
  gentle = false,
  calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
  trains = new Map(),
  timers = [],
  lastAct = 0,
  hintShown = '',
  learned = new Set(),
  lampT = 0,
  skyT = 0,
  speech = null,
  shake = 0;
const later = (s, f) => timers.push({ at: clock + s, f });
// ---------- words on screen: speech waits its turn and hints never cover it
let waiting = null;
// what the railway reports waits until a person has finished talking; answers to your own hands (now = true) do not
function say(who, line, secs = 5, now = false) {
  if (speech?.hold && !now) {
    waiting = { who, line, secs };
    return;
  }
  speech = { who, line, until: clock + secs };
  paintSay(who, line);
}
function paintSay(who, line) {
  $('who').textContent = who || '';
  $('line').textContent = line || '';
  $('say').classList.toggle('hide', !line);
}
let input = matchMedia('(pointer:coarse)').matches ? 'touch' : 'mouse';
addEventListener('pointerdown', (e) => (input = e.pointerType === 'touch' ? 'touch' : 'mouse'), true);
const done = { lever: 0, ring: 0, look: 0 };
function how(ad) {
  if (ad.do === 'lever' && done.lever < 2)
    return input === 'pad'
      ? ' Choose it with the direction pad and hold A.'
      : input === 'keys'
        ? ` Hold the ${ad.n} key.`
        : ad.to
          ? ' Hold the handle and drag it down, towards you.'
          : ' Hold the handle and drag it up, away from you.';
  if (ad.do === 'ring' && done.ring < 2)
    return input === 'pad'
      ? ' Use the shoulder buttons.'
      : input === 'keys'
        ? ` Press ${ad.side === 'left' ? 'Q' : 'P'} in that rhythm.`
        : ` ${input === 'touch' ? 'Tap' : 'Click'} it in that rhythm.`;
  if (/^Look right/.test(ad.text) && done.look < 2)
    return input === 'keys'
      ? ' Hold the right arrow key.'
      : input === 'pad'
        ? ' Push the left stick right.'
        : ' Drag the view left and hold.';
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
      say('', 'Lever 7 is spare. It works nothing. The duster keeps damp hands off the steel.', 3.5);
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
  if (l.block && !l.told && mode === 'play') say('', why(k, 1 - l.side, l.block), 4.5, true);
  if (!l.block && mode === 'play')
    say(
      '',
      input === 'mouse' || input === 'touch'
        ? `Keep hold, and swing lever ${k} all the way ${l.side ? 'up' : 'down'}.`
        : `Keep holding until lever ${k} is right over.`,
      3,
      true,
    );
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
          A.play('thud', { gain: 0.6, pan: (k - 4) * 0.12 });
          l.jig = 0.5;
          if (typeof l.block === 'number') LV[l.block].jig = 1;
          say('', why(k, goal, l.block), 4.5, true);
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
      l.drag = A.play('drag', { gain: 0.35, rate: 0.9 / HEAVY[k], pan: (k - 4) * 0.12 }) || true;
    }
    if (!l.block && Math.abs(l.p - goal) < 0.13) {
      // over the centre
      if (k === 1 && goal && clock - l.slow > (gentle ? 9 : 1.15) && !l.auto) {
        l.held = false;
        l.fell = true;
        l.v = -2;
        say('', 'Too slow. A thousand yards of wire dragged it back. Pull lever 1 in one quick swing.', 4.5);
        A.play('clang', { gain: 0.5 });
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
      A.play('home', { gain: 1, rate: 1 / HEAVY[k], pan: (k - 4) * 0.12 });
      later(0.06, () => A.play('latch', { gain: 0.8, pan: (k - 4) * 0.12 }));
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
      A.play('clang', { gain: 0.55, pan: (k - 4) * 0.12 });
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
  A.play('tap', { gain: 0.5, pan: side === 'left' ? -0.5 : 0.5 });
  A.bell(side, 0.02, 0.16);
  drawTaps(side);
}
const endWait = (b) => {
  const n = b.taps.length;
  if (n < 2) return 1.25;
  const m = (b.taps[n - 1] - b.taps[0]) / (n - 1);
  return Math.max(1.15, Math.min(2, m * 2.5));
};
function drawTaps(side) {
  const b = PL[side],
    e = $('taps');
  if (!b.taps.length) {
    if (e.dataset.side === side) e.innerHTML = '';
    return;
  }
  e.dataset.side = side;
  const c = readTaps(b.taps);
  e.innerHTML = c.map((n) => '<i></i>'.repeat(n)).join('<i class=p></i>');
  const q = project(V(side === 'left' ? -L.BX : L.BX, L.SY - 0.2, L.SZ - 0.13));
  e.style.left = q.x + 'px';
  e.style.top = q.y + 14 + 'px';
}
function ringOut(side, code, gain = 1) {
  let t = 0;
  for (const n of code) {
    for (let i = 0; i < n; i++) {
      PL[side].play.push({ at: clock + t, gain });
      t += 0.34;
    }
    t += 0.62;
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
    }
    if (b.taps.length && clock - b.taps[b.taps.length - 1] > endWait(b)) {
      const c = readTaps(b.taps);
      b.taps = [];
      drawTaps(side);
      if (['ok'].includes(g.ring(side, c))) done.ring++;
    }
    b.key = Math.max(0, b.key - dt * 9);
    b.ham = Math.max(0, b.ham - dt * 7);
    P['tap' + s].position.z = P.home['tap' + s].z - 0.012 * b.key;
    P['hammer' + s].rotation.z = -0.55 * (1 - b.ham) * 0 + 0.32 * b.ham * 1;
    const d = P['dome' + s];
    d.rotation.z = calm ? 0 : Math.sin(clock * 90) * 0.02 * b.ham;
  }
}
// ---------- what the railway tells us
const NAME = { left: 'Harrow Moor', right: 'Coldbrook' };
function on(e) {
  const t = e.train,
    K = t && T.KIND[t.kind],
    code = K && K.code.join(', pause, ');
  if (e.type === 'offer') {
    const d = ringOut('left', K.code);
    say(
      'Harrow Moor rings',
      `${code}. ${K.name[0].toUpperCase() + K.name.slice(1)}${e.again ? ', still waiting for your answer' : ''}.`,
      d + 4,
    );
  }
  if (e.type === 'accepted') {
    say('', `You have accepted the ${K.name}.`, 2.4);
  }
  if (e.type === 'onward') {
    later(0.1, () =>
      ringOut(
        'right',
        g.trains.find((x) => x.onward && x.phase !== 'gone' && x.phase !== 'away')?.code ||
          T.KIND[(g.trains.find((x) => x.onward && !['gone', 'away'].includes(x.phase)) || g.trains[0]).kind].code,
      ),
    );
    say('Coldbrook rings', 'the same back. The line ahead is clear.', 3.5);
  }
  if (e.type === 'entering') {
    ringOut('left', [2]);
    say('Harrow Moor rings', `2. The ${K.name} is on its way to you.`, 4);
  }
  if (e.type === 'right-clear') {
    ringOut('right', [2, 1]);
    say('Coldbrook rings', '2, pause, 1. The train has reached him, lamp and all.', 4);
  }
  if (e.type === 'cleared')
    say(
      '',
      e.wait < T.PROMPT ? 'Quickly reported. Harrow Moor can send the next.' : 'Reported. Harrow Moor has been waiting on you.',
      3,
    );
  if (e.type === 'not-yet') say('Wait', 'until you have seen the last vehicle. Then ring 2, pause, 1 or 6.', 4.5, true);
  if (e.type === 'too-late') say('Too late.', 'The express is already on the move.', 4, true);
  if (e.type === 'misheard')
    say(
      e.side === 'left' ? 'Harrow Moor' : 'Coldbrook',
      e.early
        ? 'rings nothing back. The train has not cleared you yet.'
        : e.want
          ? `did not understand. The code is ${e.want.join(', pause, ')}.`
          : 'rings nothing back. There is nothing to answer.',
      4,
      true,
    );
  if (e.type === 'busy') say('Coldbrook', 'will not take it. His section still has a train in it.', 4);
  if (e.type === 'restore') {
    LV[e.n].jig = 1;
    say('', `Put lever ${e.n} back first. You cannot accept a train with your signals already clear.`, 4.5);
  }
  if (e.type === 'stopped' && e.at !== 'loop') {
    later(0.5, () => A.whistle(e.at === 'home' ? -0.8 : 0.7));
    say(
      '',
      e.at === 'home' ? `The ${K.name} is standing at your home signal, whistling.` : `The ${K.name} is held at your starter.`,
      4,
    );
  }
  if (e.type === 'stopped' && e.at === 'loop') say('', 'The goods is tucked into the loop. The main line is free.', 4);
  if (e.type === 'arm-dropped') {
  }
  if (e.type === 'false-alarm')
    say(
      'Harrow Moor',
      [
        'stops everything and looks. That train had its lamp. Now ring 2, pause, 1.',
        'stops everything again. That train had its lamp too. Once more and the inspector will send a relief.',
        'does not ring back. The telephone goes instead, and it is the inspector.',
      ][e.count - 1],
      6,
      true,
    );
  if (e.type === 'call') {
    S.phoneRing = clock;
    A.phone = A.play('phone', { gain: 0.5, pan: -0.6 });
    later(4.4, () => g.call && (A.phone = A.play('phone', { gain: 0.5, pan: -0.6 })));
    later(9, () => g.call && (A.phone = A.play('phone', { gain: 0.5, pan: -0.6 })));
    say('Telephone', 'at the left end of the shelf.', 4);
  }
  if (e.type === 'call-answered') {
    quiet();
    S.phoneUp = clock + 9;
    say('Edith, at Harrow Moor', TXT.CALL[e.id], 12, true);
    speech.hold = true;
  }
  if (e.type === 'call-missed') say('', 'The telephone stops.', 2.5);
  if (e.type === 'emergency') {
    A.whistle(-0.9, 2.6, 0.2);
    shake = calm ? 0 : 1;
    say('', 'A long whistle in the fog, and brakes.', 6);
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
  const wait = kind === 'near-miss' ? 4.5 : 3.5;
  if (kind === 'saved' || kind === 'late-save') {
    ringOut('left', [6]);
    say('Harrow Moor rings', '6 back. Everything stops.', 4);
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
  $('retry').focus();
}
// ---------- start, pause, retry
function begin(soft) {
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
  }
  g = createGame({ emit: on });
  mode = 'play';
  yawGoal = 0;
  lampT = 1;
  skyT = 0;
  lastAct = clock;
  speech = waiting = null;
  S.phoneUp = 0;
  quiet();
  A.resume();
  $('book').hidden = true;
  $('title').classList.add('off');
  $('title').inert = true;
  $('menuBtn').hidden = false;
  paintSay('', '');
  canvas.focus();
}
const startGame = (soft) => {
  A.start().then(() => A.play('switch', { gain: 0.9 }));
  begin(soft);
};
$('start').onclick = () => startGame(false);
$('startGentle').onclick = () => startGame(true);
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
$('resume').onclick = () => $('menu').close();
$('again').onclick = () => {
  $('menu').close();
  begin(gentle);
};
$('vol').oninput = (e) => A.volume(e.target.value / 100);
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
for (const s of [-1, 1]) hit(0.34, 0.36, 0.3, s < 0 ? 'left' : 'right', S.prop, V(s * L.BX, L.SY, L.SZ + 0.14));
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
      if (back) $('menu').close();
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
  if (PL[$('taps').dataset.side]?.taps.length) drawTaps($('taps').dataset.side);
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
  if (g)
    for (const t of g.trains) {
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
  A.train(near, vx, vv, click);
  S.lights.stove.intensity = 1.5 + (calm ? 0 : Math.sin(clock * 7) * 0.12 + Math.sin(clock * 17) * 0.08);
  // hints: the first two trains are talked through; after that only if you stop, or on a gentle shift
  if (mode === 'play') {
    if (speech && clock > speech.until) {
      speech = null;
      paintSay('', '');
      if (waiting) {
        const w = waiting;
        waiting = null;
        say(w.who, w.line, w.secs);
      }
    }
    const ad = advise(g),
      fresh = g.next < 2 || gentle,
      idle = clock - lastAct > (ad?.do === 'wait' ? 7 : 11);
    if (!speech) {
      const t = ad && (fresh || idle || ad.do === 'phone') ? ad.text + how(ad) : '';
      if (t !== $('line').textContent) paintSay('', t);
    }
    if (ad && (fresh || idle)) {
      if (ad.do === 'lever' && clock % 2.4 < dt && !LV[ad.n].held) LV[ad.n].jig = 0.45;
      if (ad.do === 'ring' && clock % 2.4 < dt) PL[ad.side].key = 0.8;
    }
  }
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
if (!manual) requestAnimationFrame(loop);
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
    info: () => S.r.info.render,
    project,
    handleAt,
    bellAt: (s) => project(V(s === 'left' ? -L.BX : L.BX, L.SY, L.SZ + 0.1)),
  };
document.body.dataset.ready = '1';
