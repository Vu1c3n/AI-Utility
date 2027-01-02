// Input, the order of things, messages and sound. Rules are in rules.js, pictures in scene.js.
import * as THREE from 'three';
import font from '@fontsource/kurale/files/kurale-latin-400-normal.woff2?inline';
import { DYES, EGGS, T, Work } from './rules.js';
import { build, H, shapes, target, W } from './scene.js';
import { LINES } from './lines.js';
import { cross, word } from './stitch.js';

const $ = (id) => document.getElementById(id), manual = new URLSearchParams(location.search).has('manual');
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ease = (x) => x * x * (3 - 2 * x);
const files = import.meta.glob('./assets/{sfx,voice}/*.mp3', { eager: true, query: '?inline', import: 'default' });
const RED = '#a3161c', DARK = '#23191a';
const tick = () => new Promise((r) => setTimeout(r, 0));

// ---- loading: a row of stitches grows as things really finish
let parts = 0; const total = 8 + 1 + Object.keys(files).length + 3;
const bar = $('bar').getContext('2d'); let sewn = 0;
function onPart() {
  parts++; const n = Math.floor((Math.min(1, parts / total) * 66 * 5));
  for (; sewn < n; sewn++) { const x = Math.floor(sewn / 5), y = sewn % 5, k = (x + (y < 3 ? y : 4 - y)) % 6; if (y === 0 || y === 4 || k === 2 || k === 3) cross(bar, x * 20, 25 + y * 20, 20, k === 3 && y && y < 4 ? DARK : RED); }
}

// ---- sound: recordings only
const A = { ctx: null, buf: {}, muted: false, loops: {} };
async function loadSound() {
  A.ctx = new (window.AudioContext || window.webkitAudioContext)(); A.out = A.ctx.createGain(); A.fx = A.ctx.createGain(); A.fx.connect(A.out); A.out.connect(A.ctx.destination);
  await Promise.all(Object.entries(files).map(async ([p, u]) => { const b = await (await fetch(u)).arrayBuffer(); A.buf[p.match(/([\w]+)\.mp3/)[1]] = await A.ctx.decodeAudioData(b); onPart(); }));
}
function play(n, { v = 1, r = 1, loop = false, voice = false } = {}) {
  const s = A.ctx.createBufferSource(), g = A.ctx.createGain(); s.buffer = A.buf[n]; s.playbackRate.value = r; s.loop = loop; g.gain.value = v; s.connect(g); g.connect(voice ? A.out : A.fx); s.start(); return { s, g };
}
const some = (n, k, o) => play(n + (1 + Math.floor(Math.random() * k)), { ...o, r: (o?.r || 1) * (0.94 + Math.random() * 0.12) });
function loopTo(n, v, r = 1) { const l = (A.loops[n] ||= play(n, { v: 0, loop: true })); l.g.gain.setTargetAtTime(v, A.ctx.currentTime, 0.05); l.s.playbackRate.setTargetAtTime(r, A.ctx.currentTime, 0.1); }
function mute(m) { A.muted = m; A.out.gain.value = m ? 0 : 1; $('mute').textContent = m ? 'Sound off' : 'Sound on'; try { localStorage.ktwMute = m ? 1 : ''; } catch {} }

// ---- speaking: one line at a time, voice and caption together
let line = null, lineEnd = 0; const said = new Set(), queue = [];
function say(id, once = true) { if (once && said.has(id)) return; said.add(id); queue.push(id); }
function hush() { queue.length = 0; line?.s.stop(); line = null; lineEnd = 0; $('say').style.opacity = 0; }
function talk() {
  if (now < lineEnd) return;
  if (!queue.length) { $('say').style.opacity = 0; A.fx.gain.setTargetAtTime(1, A.ctx.currentTime, 0.3); return; }
  const id = queue.shift(); line = play(id, { voice: true }); lineEnd = now + A.buf[id].duration + 0.7; $('say').textContent = LINES[id]; $('say').style.opacity = 1; A.fx.gain.setTargetAtTime(0.45, A.ctx.currentTime, 0.1);
}

// ---- state
let S, w, paths, phase = 'load', n = 0, now = 0, paused = false, anim = null, melted = null, shelf = [], warned = false, stars = [];
const P = { x: 0, y: 0, down: false, mode: '', lon: 0, lat: 0, on: false, cell: -1, key: false }, keys = {};
let turnV = 0, leanV = 0, heating = 0, hintFor = 0, birdAt = 6;
const fill = (L, c) => { L.g.globalCompositeOperation = 'source-over'; L.g.globalAlpha = 1; L.g.fillStyle = c; L.g.fillRect(0, 0, W, H); L.t.needsUpdate = true; };
const wipe = (L) => { L.g.globalCompositeOperation = 'source-over'; L.g.clearRect(0, 0, W, H); L.t.needsUpdate = true; };

function drawMarks(hint = []) { // green channel: blinking shapes
  const { g, t } = S.marks; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  g.fillStyle = '#0f0'; hint.forEach((i) => g.fill(paths[i])); t.needsUpdate = true;
}
const blink = () => { if (n === 0 && phase === 'wax') drawMarks(w.missing()); hintFor = n === 0 && phase === 'wax' ? 1e9 : hintFor; };

function begin(k) {
  n = k; w = new Work(k); paths = shapes(w.egg); hush(); phase = 'wax'; $('say').style.visibility = ''; warned = false; anim = null; S.clearShelf(); S.candle.visible = true; S.dyes(w.egg); S.spin = 0; S.lean = 0; turnV = 0; S.egg.visible = true;
  fill(S.col, DYES.white); fill(S.next, DYES.white); wipe(S.wax); S.fineWax(w.egg); S.U.uLevel.value = -2; S.U.uGloss.value = 0; S.body.material.clearcoat = 0; hintFor = 0; drawMarks();
  const r = target(w.egg, paths), g = S.refEgg.material.map; g.image.getContext('2d').drawImage(r, 0, 0); g.needsUpdate = true;
  $('title').style.display = $('panel').style.display = $('end').style.display = $('pause').style.display = 'none'; $('top').style.display = 'flex'; paused = false; S.cam.zoom = 1; S.cam.updateProjectionMatrix();
  if (k === 0) { said.clear(); say('hello'); say('look'); blink(); } else say(k === 1 ? 'star' : 'belt');
}

function waxStamp(lon, lat, r, cell) {
  const g = S.wax.g; g.save(); if (cell >= 0) g.clip(paths[cell]); g.globalCompositeOperation = 'lighten'; g.globalAlpha = 1; S.bead(g, lon, lat, r * (0.94 + 0.06 * Math.sin(lon * 1.3 + lat * 2.1))); g.restore();
}
function drawWax(dt) {
  const c = clampToEgg(P.x, P.y), h = S.hit(c[0], c[1], S.body); if (!h) return;
  const lon = h.uv.x * 360 - 180; let lat = h.uv.y * 180 - 90;
  if (P.on && P.way) { const r = w.egg.cells[P.cell].p, mid = (r[0][1] + r.at(-1)[1]) / 2; if (Math.abs(lat - mid) < 12) lat = mid; } // a ring holds the tool
  if (!P.on) { P.on = true; P.lon = lon; P.lat = lat; P.cell = w.near(lon, lat); P.loose = P.cell < 0; }
  if (w.wax <= 0) { loopTo('draw', 0); if (n === 0) say('heat'); return; }
  const here = P.loose ? -1 : w.near(lon, lat); if (!P.loose && here >= 0) P.cell = here;
  let dl = lon - P.lon; if (dl > 180) dl -= 360; if (dl < -180) dl += 360;
  const done = w.line([P.lon, P.lat], [lon, lat], P.cell, dt), d = Math.hypot(dl * Math.cos((lat * Math.PI) / 180), lat - P.lat), k = Math.max(1, Math.ceil(d / 1.2)), thin = clamp(w.wax / 1.2, 0.45, 1);
  for (let i = 1; i <= k; i++) waxStamp(P.lon + (dl * i) / k, P.lat + ((lat - P.lat) * i) / k, T.brush * thin, P.cell);
  if (w.drip) { if (!P.dripped) { P.dripped = true; play('drip', { v: 0.9 }); if (n === 0) say('still'); } waxStamp(lon, lat, w.drip, -1); } else P.dripped = false;
  for (const i of done) { S.closeWax(paths[i], w.egg.cells[i].p); some('tick', 3, { v: 0.5, r: 1 + 0.25 * (w.egg.cells[i].c / 4) }); }
  if (done.length) { blink(); const left = w.missing().length; if (n === 0 && w.step === 0 && left <= 9) say('turn'); if (n === 0 && !left) say(w.step ? 'last' : 'dip'); }
  S.wax.t.needsUpdate = true; loopTo('draw', clamp(d / dt / 60, 0.08, 0.5), 0.85 + clamp(d / dt / 200, 0, 0.3)); P.lon = lon; P.lat = lat;
}
function lift() { P.on = false; P.way = 0; P.dripped = false; w?.lift(); if (A.loops.draw) loopTo('draw', 0); }

const box = () => { const c = S.screen(S.egg.position), e = S.screen(new THREE.Vector3(1.0, S.HOME.y, 0)); return { x: c[0], y: c[1], rx: e[0] - c[0], ry: (e[0] - c[0]) * 1.3 }; };
function clampToEgg(x, y) { if (S.hit(x, y, S.body)) return [x, y]; const b = box(), dx = (x - b.x) / b.rx, dy = (y - b.y) / b.ry, l = Math.hypot(dx, dy); return l < 0.95 ? [x, y] : [b.x + (dx / l) * 0.95 * b.rx, b.y + (dy / l) * 0.95 * b.ry]; }

function dip() {
  if (phase !== 'wax' || paused) return;
  if (n === 0 && !warned && w.missing().length) { warned = true; hush(); say('missing', false); blink(); return; }
  warned = false; lift(); phase = 'dip'; hush(); const j = S.jars[w.step].position, big = S.jars[w.step].scale.x; fill(S.next, DYES[w.egg.dyes[w.step + 1]]); const keep = w.egg;
  S.next.g.globalCompositeOperation = 'source-over'; hintFor = 0; drawMarks(); some('cloth', 3, { v: 0.6 });
  const over = new THREE.Vector3(j.x, 4.6 * big, j.z), low = new THREE.Vector3(j.x, 1.5 * big, j.z); let wet = false, out = false;
  anim = { t: 0, d: 3.5, f(t) {
    const e = S.egg, a = clamp(t / 1, 0, 1), b = clamp((t - 1) / 0.55, 0, 1), c = clamp((t - 2) / 0.6, 0, 1), d = clamp((t - 2.6) / 0.9, 0, 1), lift1 = Math.sin(a * Math.PI) * 0.8, lift2 = Math.sin(d * Math.PI) * 0.6;
    if (t < 1) { e.position.lerpVectors(S.HOME, over, ease(a)); e.position.y += lift1; } else if (t < 2) e.position.lerpVectors(over, low, ease(b)); else if (t < 2.6) e.position.lerpVectors(low, over, ease(c)); else { e.position.lerpVectors(over, S.HOME, ease(d)); e.position.y += lift2; }
    e.scale.setScalar(1 - 0.17 * big * (t < 1 ? ease(a) : t < 2.6 ? 1 : 1 - ease(d))); S.U.uLevel.value = t < 1 ? -1.2 : -1.2 + 2.6 * clamp((t - 1.1) / 0.6, 0, 1);
    if (t > 1.15 && !wet) { wet = true; some('splash', 3, { v: 0.7, r: 0.85 }); } if (t > 2.1 && !out) { out = true; play('pour', { v: 0.45, r: 1.2 }); }
  }, end() {
    // Wax keeps what is under it: the new dye goes everywhere else.
    const t = document.createElement('canvas'); t.width = W; t.height = H; const g = t.getContext('2d'); g.fillStyle = DYES[keep.dyes[w.step + 1]]; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out'; g.drawImage(S.wax.c, 0, 0);
    S.col.g.drawImage(t, 0, 0); S.col.t.needsUpdate = true; S.U.uLevel.value = -2; S.egg.position.copy(S.HOME); S.egg.scale.setScalar(1);
    if (w.dip()) { phase = 'wax'; if (n === 0) { say('yellow'); blink(); } } else { phase = 'melt'; melted = new Set(); say('melt', n === 0); play('match', { v: 0.6 }); }
  } };
}

function melt(dt) {
  const c = clampToEgg(P.x, P.y), h = S.hit(c[0], c[1], S.body); loopTo('heat', h ? 0.3 : 0); if (!h) return;
  const lon = h.uv.x * 360 - 180, lat = h.uv.y * 180 - 90, g = S.wax.g; g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#fff';
  for (const [r, a] of [[32, 0.12], [25, 0.3], [18, 0.7]]) { g.globalAlpha = Math.min(1, a * dt * 22); S.stamp(g, lon, lat, r); } S.wax.t.needsUpdate = true;
  for (const p of (melted.list ||= w.pts.filter((s) => s.wax >= 0))) { const a = Math.sin((lat * Math.PI) / 180) * p.v[1] + Math.cos((lat * Math.PI) / 180) * (Math.sin((lon * Math.PI) / 180) * p.v[0] + Math.cos((lon * Math.PI) / 180) * p.v[2]); if (a > Math.cos(0.4)) { p.heat = (p.heat || 0) + dt; if (p.heat > 0.12) melted.add(p); } }
  if (melted.size >= melted.list.length * 0.84) judge();
}
function judge() {
  phase = 'judge'; loopTo('heat', 0); hush(); const r = w.judge(); stars[n] = r.stars; anim = { t: 0, d: 1.2, f(t) { const g = S.wax.g; g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.12; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); S.wax.t.needsUpdate = true; S.U.uGloss.value = t / 1.2; S.body.material.clearcoat = (t / 1.2) * 0.9; }, end() {
    wipe(S.wax); const g = $('stars').getContext('2d'); g.clearRect(0, 0, 300, 92); for (let k = 0; k < 3; k++) for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) { const a = Math.abs(x), b = Math.abs(y); if ((Math.max(a, b) <= 3 || a + b <= 4) && a !== b && a * b !== 0 || a + b === 4 && a * b === 0 || a + b === 0) cross(g, 14 + k * 100 + (x + 4) * 9, 5 + (y + 4) * 9, 9, k < r.stars ? RED : '#cfc4ae'); }
    const ok = w.egg.cells.length - r.wrong.length; $('how').textContent = `${ok} of ${w.egg.cells.length} shapes right. ${r.drips ? r.drips + (r.drips > 1 ? ' drips.' : ' drip.') : 'No drips.'}${r.wrong.length ? ' The mistakes are blinking.' : ''}`;
    drawMarks(r.wrong); hintFor = now + 5; $('panel').style.display = 'flex'; $('top').style.display = 'none'; if (S.narrow) $('say').style.visibility = 'hidden'; $('nextEgg').style.display = r.stars ? '' : 'none'; $('nextEgg').textContent = n === 2 ? 'Show all three' : 'Next egg'; play('chime', { v: 0.6, r: r.stars ? 1 : 0.8 }); say(r.stars > 1 ? 'good' : r.stars ? 'okay' : 'bad', false);
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(S.col.c, 0, 0); shelf[n] = c; (r.stars ? $('nextEgg') : $('again')).focus({ preventScroll: true });
  } };
}
function finish() { phase = 'end'; hush(); $('say').style.visibility = ''; $('panel').style.display = 'none'; S.shelf(shelf); S.candle.visible = false; S.spin = 0; say('end', false); const s = stars.reduce((a, b) => a + b, 0); $('endText').textContent = `Three eggs finished. ${s} of 9 stars.`; $('end').style.display = 'flex'; $('top').style.display = 'flex'; play('chime', { v: 0.6 }); }
function title() { phase = 'title'; $('title').style.display = 'flex'; }

// ---- every frame
function step(dt) {
  if (paused) return; now += dt; talk(); const b = box();
  if (now > birdAt) { birdAt = now + 9 + Math.random() * 12; some('bird', 3, { v: 0.16 }); }
  if (anim) { anim.t += dt; anim.f(Math.min(anim.t, anim.d)); if (anim.t >= anim.d) { const e = anim.end; anim = null; e(); } }
  if (phase === 'title' || phase === 'end' || phase === 'judge') { if (phase === 'judge' && !w.egg.cells.some((_, i) => !w.cellOk(i))) { const front = Math.round(S.spin / Math.PI) * Math.PI; S.spin += (front + 0.22 * Math.sin(now * 0.7) - S.spin) * Math.min(1, dt * 2); S.lean *= 0.97; } else S.spin += dt * 0.45; S.extra.forEach((g, i) => { g.children[0].rotation.y = Math.sin(S.spin * 0.9 - i * 0.4) * 0.55; }); if (phase !== 'judge') S.lean *= 0.97; }
  const play2 = phase === 'wax' || phase === 'melt';
  if (play2) {
    const kx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), ky = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
    if (kx || ky) { const v = b.rx * 1.1 * dt; if (!P.key) { P.key = true; [P.x, P.y] = clampToEgg(P.x, P.y); } P.x += kx * v; P.y += ky * v; [P.x, P.y] = clampToEgg(P.x, P.y); }
    let t = ((keys.d ? 1 : 0) - (keys.a ? 1 : 0)) * 1.5, l = ((keys.s ? 1 : 0) - (keys.w ? 1 : 0)) * 0.8; const using = (P.down && P.mode === 'egg') || keys[' '];
    // Working near the edge turns the egg toward you, so a ring can be drawn in one go.
    if (using) { const ny = (P.y - b.y) / b.ry, nx = (P.x - b.x) / (b.rx * Math.max(0.3, Math.sqrt(Math.max(0, 1 - ny * ny)))); const ring = phase === 'wax' && P.on && P.cell >= 0 && w.closed[P.cell] < 0 && w.egg.cells[P.cell].p.length > 150; if (ring) t -= (P.way ||= nx < 0 ? -1 : 1) * (0.9 + 0.7 * Math.min(1, Math.abs(nx))); else { P.way = 0; if (Math.abs(nx) > 0.62) t -= Math.sign(nx) * (Math.min(1, Math.abs(nx)) - 0.62) * 3.2; } if (!ring && Math.abs(ny) > 0.86) l -= Math.sign(ny) * (Math.min(1, Math.abs(ny)) - 0.86) * 3; }
    if (phase === 'melt' && !anim) { t = t * 0.5 + (using ? 1.0 : 0.25); if (!P.down || P.mode === 'egg') S.lean *= Math.exp(-dt * 1.5); l *= 0.3; } // the egg rolls in your fingers over the flame
    turnV += (t - turnV) * Math.min(1, dt * 9); leanV += (l - leanV) * Math.min(1, dt * 9); S.spin += turnV * dt; S.lean = clamp(S.lean - leanV * dt, -0.75, 0.75);
    S.pose();
    if (using && !anim) (phase === 'wax' ? drawWax : melt)(dt); else if (P.on) lift(); if (!using && A.loops.heat && phase === 'melt') loopTo('heat', 0);
    const hot = phase === 'wax' && ((P.down && P.mode === 'heat') || keys.h);
    if (hot && w.wax < T.wax) { if (!heating) play('match', { v: 0.35, r: 1.2 }); heating += dt; loopTo('heat', 0.35); w.wax = Math.min(T.wax, w.wax + (T.wax / T.heat) * dt); } else if (phase === 'wax') { if (heating) loopTo('heat', 0); heating = 0; }
  }
  S.flame.material.uniforms.big.value = heating ? 0.5 : 0; S.U.uHint.value = now < hintFor && !anim && (phase === 'wax' || phase === 'judge') ? 0.16 + 0.16 * Math.sin(now * 4.5) : 0;
  hands(b);
}
function hands(b) {
  const show = phase === 'wax' || phase === 'melt', h = show && S.hit(...(P.mode === 'egg' && P.down ? clampToEgg(P.x, P.y) : [P.x, P.y]), S.body); S.tool.visible = phase === 'wax' && !anim; const flat = S.narrow ? 0.55 : 1;
  if (phase === 'melt') { // the candle itself is in your hand now
    const p = S.onPlane(P.x, P.y, 1.5); S.candle.userData.home ||= { p: S.candle.position.clone(), s: S.candle.scale.x }; const k = flat * 0.6; S.candle.rotation.z = -0.5; S.candle.position.set(p.x + 0.1 - 0.82 * k, p.y - 1.5 * k, 1.5); S.candle.scale.setScalar(k);
  } else if (S.candle.userData.home) { S.candle.position.copy(S.candle.userData.home.p); S.candle.scale.setScalar(S.candle.userData.home.s); S.candle.rotation.z = 0; S.candle.userData.home = null; }
  if (S.tool.visible) {
    const f = heating || (P.down && P.mode === 'heat'); let p, d;
    if (f) { p = S.candle.position.clone().add(new THREE.Vector3(0, 1.62 * S.candle.scale.x, 0.02)); d = new THREE.Vector3(0.1, 1, 0.2).normalize(); } else if (h) { const m = h.face.normal.clone().transformDirection(S.body.matrixWorld); p = h.point.clone().addScaledVector(m, P.on ? 0.012 : 0.16); d = m.clone().multiplyScalar(0.45).add(new THREE.Vector3(-0.12, 0.9, 0.3)); const open = d.dot(m) / d.length(); if (open < 0.32) d.addScaledVector(m, 0.55 - open); d.normalize(); } else { p = S.onPlane(P.x, P.y, 0.9); d = new THREE.Vector3(-0.12, 0.95, 0.3).normalize(); }
    S.tool.scale.setScalar(flat); S.hold(p, d);
  }
  if (w) $('heat').style.setProperty('--v', w.wax / T.wax);
  const tag = (el, on, v, dy) => { el.style.display = on ? 'block' : 'none'; if (on) { const q = S.screen(v), half = el.offsetWidth / 2 + 8; el.style.left = clamp(q[0], half, innerWidth - half) + 'px'; const c = $('say').getBoundingClientRect(), under = $('say').style.opacity === '1' && parseFloat(el.style.left) - half < c.right && parseFloat(el.style.left) + half > c.left, low = (under ? c.top : innerHeight) - el.offsetHeight - 8; el.style.top = clamp(q[1] + dy, 8, low) + 'px'; } };
  const wx = phase === 'wax' && !anim; if (wx) { const d = w.egg.dyes[w.step + 1]; $('dip').textContent = 'Dip: ' + d; const j = S.jars[w.step]; S.narrow ? tag($('dip'), true, j.position.clone().add(new THREE.Vector3(0, 2.8 * j.scale.x, 0)), -60) : tag($('dip'), true, j.position.clone().add(new THREE.Vector3(0, 1.05 * j.scale.x, 1.1 * j.scale.x)), -23); } else tag($('dip'), false);
  $('heat').classList.toggle('low', w ? w.wax < T.wax * 0.3 : false); tag($('heat'), wx, S.candle.position.clone().add(new THREE.Vector3(0, 0, 0.86 * S.candle.scale.x)), 4);
  S.jars.forEach((j, i) => { j.userData.pulse.value = wx && i === w.step ? 1 + Math.sin(now * 2.4) : 0; });
}

// ---- input
function down(e) {
  if (paused) return; P.key = false; P.x = e.clientX; P.y = e.clientY; if (phase !== 'wax' && phase !== 'melt') return; if (anim) return; P.down = true; e.target.setPointerCapture?.(e.pointerId);
  const c = S.screen(S.candle.position.clone().add(new THREE.Vector3(0, 1.1 * S.candle.scale.x, 0))), r = Math.max(46, box().rx * 0.5 * S.candle.scale.x);
  if (S.hit(P.x, P.y, S.body)) P.mode = 'egg'; else if (phase === 'wax' && Math.abs(P.x - c[0]) < r * 0.8 && Math.abs(P.y - c[1]) < r * 1.6) P.mode = 'heat'; else if (phase === 'wax' && S.hit(P.x, P.y, S.jars[w.step])) { P.mode = 'jar'; P.down = false; dip(); } else { P.mode = 'turn'; some('cloth', 3, { v: 0.2 }); }
}
function move(e) { const dx = e.clientX - P.x, dy = e.clientY - P.y; P.x = e.clientX; P.y = e.clientY; if (dx || dy) P.key = false; if (P.down && P.mode === 'turn' && S) { const k = 1 / box().rx; S.spin += dx * k; S.lean = clamp(S.lean + dy * k * 0.7, -0.75, 0.75); } }
function up() { P.down = false; P.mode = ''; if (w) lift(); }
function pause(p) { if (phase === 'load' || phase === 'title' || phase === 'end') return; paused = p; $('pause').style.display = p ? 'flex' : 'none'; if (p) { up(); for (const k in keys) keys[k] = false; A.ctx.suspend(); $('resume').focus({ preventScroll: true }); } else { document.activeElement?.blur(); A.ctx.resume(); } }
function wire() {
  const v = $('view'); v.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', () => !manual && pause(true)); document.addEventListener('visibilitychange', () => document.hidden && pause(true));
  addEventListener('keydown', (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k === 'Escape' || k === 'p') return pause(!paused); if (k === 'm') return mute(!A.muted); if (e.target.tagName === 'BUTTON' && (k === 'Enter' || k === ' ')) return; if (/^Arrow| /.test(k)) e.preventDefault(); if (k === 'Enter' && !e.repeat) return dip(); if (k === ' ' && !keys[' ']) { P.key = true; if (S) [P.x, P.y] = clampToEgg(P.x, P.y); } keys[k] = true; });
  addEventListener('keyup', (e) => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; }); addEventListener('resize', () => { S.candle.userData.home = null; S.resize(); });
  const on = (id, f) => $(id).addEventListener('click', (e) => { e.currentTarget.blur(); if (A.ctx.state !== 'running' && id !== 'stop') A.ctx.resume(); f(); });
  on('go', () => { some('cloth', 3); begin(0); }); on('dip', dip); on('mute', () => mute(!A.muted)); on('stop', () => pause(true)); on('resume', () => pause(false)); on('restart', () => { pause(false); begin(n); }); on('again', () => begin(n)); on('nextEgg', () => (n === 2 ? finish() : begin(n + 1))); on('more', () => { shelf = []; stars = []; begin(0); });
  const hb = $('heat'); hb.addEventListener('pointerdown', (e) => { e.preventDefault(); P.down = true; P.mode = 'heat'; }); 
}

(async () => {
  const f = new FontFace('Kurale', `url(${font})`); document.fonts.add(f); await f.load(); onPart(); await tick();
  const t = word('KEEP THE WHITE'), g = $('name').getContext('2d'), s = Math.floor(1280 / (t.w + 2)); $('name').height = s * 9; for (const [x, y] of t.cells) cross(g, (x + 1) * s, (y + 1) * s, s, RED);
  await loadSound(); $('what').textContent = 'Lighting the candle'; await tick();
  S = await build($('view'), onPart); paths = shapes(EGGS[1]); fill(S.col, DYES.white); S.col.g.drawImage(target(EGGS[1], paths), 0, 0); wipe(S.wax); S.U.uGloss.value = 1; S.body.material.clearcoat = 0.9; fill(S.marks, '#000'); S.refEgg.material.map.image.getContext('2d').drawImage(target(EGGS[0], shapes(EGGS[0])), 0, 0); S.refEgg.material.map.needsUpdate = true; S.dyes(EGGS[2]); onPart(); await tick();
  P.x = innerWidth * 0.7; P.y = innerHeight * 0.5; S.tool.visible = false; S.draw(0); onPart(); await tick(); S.draw(0); onPart(); wire(); try { if (localStorage.ktwMute) mute(true); } catch {}
  title(); $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 650);
  if (manual) { window.K = { at(lon, lat) { const a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180, r = Math.cos(a) * (1 - 0.12 * Math.sin(a)); S.body.rotation.y = S.spin; S.tilt.rotation.x = S.lean; S.scene.updateMatrixWorld(); return S.screen(S.body.localToWorld(new THREE.Vector3(r * Math.sin(b), 1.32 * Math.sin(a), r * Math.cos(b)))); }, step(dt, k = 1, draw = true) { for (let i = 0; i < k; i++) step(dt); if (draw) S.draw(now); }, get s() { return { phase, n, step: w?.step, missing: w?.missing(), wax: w?.wax, anim: !!anim, spin: S.spin, lean: S.lean, drips: w?.drips, line: $('say').textContent, stars }; }, S, box, get w() { return w; } }; window.K.cost = () => { S.gl.info.autoReset = true; S.draw(now); const i = S.gl.info; return { calls: i.render.calls, triangles: i.render.triangles, textures: i.memory.textures }; }; S.draw(0); return; }
  // Slow graphics card: draw fewer pixels until it runs smoothly.
  let slow = 0, seen = 0, cut = 0; const pace = (ms) => { if (document.hidden || paused || ms > 400) return; slow += ms; if (++seen < 80) return; if (slow / seen > 23 && cut < 4) { cut++; S.gl.setPixelRatio(S.gl.getPixelRatio() * 0.8); S.gl.setSize(innerWidth, innerHeight, false); } slow = seen = 0; };
  let last = performance.now(); const frame = (t2) => { const dt = Math.min(0.05, (t2 - last) / 1000); pace(t2 - last); last = t2; step(dt); if (!paused) S.draw(now); requestAnimationFrame(frame); }; requestAnimationFrame(frame);
})().catch((e) => { $('what').textContent = 'It could not start: ' + e.message; console.error(e); });
