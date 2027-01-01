// Every sound is a real recording (see CREDITS.md). This file only places them in the room, follows the trains and plays the voices.
const files = {
  ...import.meta.glob('./assets/snd/*.mp3', { eager: true, query: '?url', import: 'default' }),
  ...import.meta.glob('./assets/voice/*.mp3', { eager: true, query: '?url', import: 'default' }),
};
const name = (k) => (k.includes('/voice/') ? 'v:' : '') + k.split('/').pop().slice(0, -4);
export function createAudio() {
  let ctx, out, sfx, amb, room, tr, speaking;
  const buf = {};
  let vol = 0.85,
    begun = false;
  const A = { ready: false, log: [], said: [] };

  // called from the loading screen: everything is decoded before the night begins
  A.load = async (tick = () => {}) => {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    await Promise.all(
      Object.entries(files).map(async ([k, u]) => {
        buf[name(k)] = await ctx.decodeAudioData(await (await fetch(u)).arrayBuffer());
        tick(1 / Object.keys(files).length);
      }),
    );
  };
  // called from the first click, because browsers keep sound off until then
  A.start = async () => {
    ctx.resume();
    if (begun) return;
    begun = true;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    out = gain(vol);
    out.connect(comp).connect(ctx.destination);
    sfx = gain(1, out);
    amb = gain(1, out);
    // a small boarded room with glass on three sides: a short bright echo on everything that happens inside it
    const n = Math.floor(ctx.sampleRate * 0.55),
      ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp((-i / ctx.sampleRate) * 11) * (i < 500 ? i / 500 : 1);
    }
    const cv = ctx.createConvolver();
    cv.buffer = ir;
    room = gain(0.34);
    room.connect(cv).connect(out);
    bed('wind', 0.16);
    bed('clock', 0.05, 0.55);
    bed('fire', 0.1, -0.6);
    tr = { p: ctx.createStereoPanner(), g: gain(0), lp: ctx.createBiquadFilter(), next: 0, beat: 0, hiss: 0 };
    tr.lp.type = 'lowpass';
    tr.lp.frequency.value = 900;
    tr.lp.connect(tr.g).connect(tr.p).connect(amb);
    tr.steam = track('steam', 0);
    tr.wheels = track('wheels', 0);
    A.ready = true;
  };
  const gain = (v, to) => {
    const g = ctx.createGain();
    g.gain.value = v;
    if (to) g.connect(to);
    return g;
  };
  const pan = (v, to) => {
    const p = ctx.createStereoPanner();
    p.pan.value = v;
    p.connect(to);
    return p;
  };
  function source(n, rate, to, loop = false, when = 0, off = 0) {
    const s = ctx.createBufferSource();
    s.buffer = buf[n];
    s.loop = loop;
    s.playbackRate.value = rate;
    s.connect(to);
    s.start(ctx.currentTime + when, off);
    return s;
  }
  const bed = (n, g, p = 0) => source(n, 1, gain(g, pan(p, amb)), true, 0, 0);
  const track = (n, g) => {
    const e = gain(g, tr.lp);
    return { e, s: source(n, 1, e, true) };
  };
  A.volume = (v) => {
    vol = v;
    if (out) out.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
  };
  // wander: small random change of pitch, so no two pulls or taps are the same
  A.play = (n, { gain: g = 1, rate = 1, pan: p = 0, when = 0, wander = 0.07, echo = 1 } = {}) => {
    A.log.push(n);
    if (!A.ready || !buf[n]) return;
    const e = gain(g, pan(p, sfx));
    if (echo) e.connect(room);
    return source(n, rate * (1 + (Math.random() - 0.5) * wander), e, false, when);
  };
  // two bells a player can tell apart with eyes shut: a bright dome on the left, a deeper gong on the right
  A.bell = (side, when = 0, g = 1) => {
    A.play(side === 'left' ? 'bellL' : 'bellR', { gain: 0.55 * g, pan: side === 'left' ? -0.55 : 0.55, when, wander: 0.006 });
  };
  A.whistle = (p = 0, dur = 1.1, g = 0.5) => {
    A.log.push('whistle');
    if (!A.ready) return;
    const e = gain(0, pan(p, amb)),
      t = ctx.currentTime;
    e.connect(room);
    for (const r of dur > 2 ? [0, 1.9] : [0]) {
      e.gain.setTargetAtTime(g, t + r, 0.05);
      e.gain.setTargetAtTime(0, t + r + Math.min(dur, 1.7), 0.12);
      source('whistle', 1, e, false, r);
    }
  };
  // ---- voices. Walter sits behind your left shoulder; Edith comes down a telephone wire
  A.length = (id) => buf['v:' + id]?.duration || 0;
  A.hush = () => {
    if (!speaking) return;
    speaking.g.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
    speaking.s.stop(ctx.currentTime + 0.25);
    speaking = null;
    amb.gain.setTargetAtTime(1, ctx.currentTime, 0.4);
  };
  A.voice = (id, who) => {
    A.said.push(id);
    if (!A.ready || !buf['v:' + id]) return 0;
    A.hush();
    const t = ctx.currentTime,
      d = A.length(id);
    let to;
    if (who === 'E') {
      const hp = ctx.createBiquadFilter(),
        lp = ctx.createBiquadFilter(),
        sh = ctx.createWaveShaper();
      hp.type = 'highpass';
      hp.frequency.value = 420;
      hp.Q.value = 1.1;
      lp.type = 'lowpass';
      lp.frequency.value = 2900;
      sh.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh(((i - 128) / 128) * 3.2) * 0.62);
      hp.connect(sh)
        .connect(lp)
        .connect(gain(1, pan(-0.45, out)));
      to = hp;
    } else {
      to = gain(1, pan(-0.34, out));
      to.connect(gain(0.55, room));
    }
    const g = gain(who === 'E' ? 1.5 : 1.25, to),
      s = source('v:' + id, 1, g);
    speaking = { s, g };
    amb.gain.setTargetAtTime(0.5, t, 0.15); // the night steps back while someone talks
    s.onended = () => {
      if (speaking?.s === s) {
        speaking = null;
        amb.gain.setTargetAtTime(1, ctx.currentTime, 0.5);
      }
    };
    return d;
  };
  // ---- trains. nearest = metres to the closest part, x = where the middle is, v = speed, clacks = wheels crossing the joint outside, pulling = engine working
  A.train = (nearest, x, v, clacks, pulling) => {
    if (!A.ready) return;
    const t = ctx.currentTime,
      n = Math.min(1, 15 / Math.max(10, nearest)),
      go = Math.min(1, v / 18);
    tr.g.gain.setTargetAtTime(nearest > 400 ? 0 : 0.15 + 0.95 * n, t, 0.15);
    tr.lp.frequency.setTargetAtTime(420 + 9500 * n * n, t, 0.2);
    tr.p.pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, x / 45)), t, 0.1);
    tr.steam.e.gain.setTargetAtTime(nearest > 400 ? 0 : 0.9 * n * (0.15 + 0.85 * go), t, 0.25);
    tr.steam.s.playbackRate.setTargetAtTime(0.82 + 0.3 * go, t, 0.3);
    tr.wheels.e.gain.setTargetAtTime(nearest > 400 ? 0 : 1.1 * n * go, t, 0.25);
    tr.wheels.s.playbackRate.setTargetAtTime(0.7 + 0.5 * go, t, 0.3);
    if (nearest > 400) return;
    // one beat of exhaust each quarter turn of a 1.4 m wheel, the heavy one first
    if (v > 0.3 && t > tr.next) {
      tr.next = t + Math.max(0.105, 1.1 / v);
      const k = tr.beat++ % 4;
      source(
        'chuff',
        (0.92 + 0.1 * go) * (1 + (Math.random() - 0.5) * 0.08),
        gain((pulling ? 1 : 0.35) * (k ? 0.5 : 0.72) * (1 - 0.35 * go), tr.lp),
      );
    }
    if (v < 0.1 && t > tr.hiss) {
      tr.hiss = t + 2.5 + Math.random() * 3;
      source('hiss', 0.8 + Math.random() * 0.2, gain(0.35, tr.lp));
    }
    for (let i = 0; i < clacks; i++)
      source('joint', 0.94 + 0.12 * go + Math.random() * 0.05, gain(1.1 * n, tr.lp), false, i * 0.05);
  };
  A.stop = () => ctx?.suspend();
  A.resume = () => begun && ctx.resume();
  return A;
}
