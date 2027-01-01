// Recorded CC0 metal and wood for the levers; bells, steam, whistle and wind are made here from physics-like recipes.
const files = import.meta.glob('./assets/snd/*.mp3', { eager: true, query: '?url', import: 'default' });
export function createAudio() {
  let ctx, out, sfx, amb, noiseBuf, train, windG;
  const buf = {};
  let vol = 0.8;
  const A = { ready: false, log: [] };
  A.start = async () => {
    if (ctx) {
      ctx.resume();
      return;
    }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    out = ctx.createGain();
    out.gain.value = vol;
    out.connect(comp).connect(ctx.destination);
    sfx = ctx.createGain();
    sfx.connect(out);
    amb = ctx.createGain();
    amb.connect(out);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    await Promise.all(
      Object.entries(files).map(async ([k, u]) => {
        const b = await (await fetch(u)).arrayBuffer();
        buf[k.split('/').pop().slice(0, -4)] = await ctx.decodeAudioData(b);
      }),
    );
    windG = loop(260, 0.5, 0.05);
    loop(95, 0.7, 0.05, 'lowpass');
    A.ready = true;
    trainBus();
    if (buf.clock) {
      const s = ctx.createBufferSource();
      s.buffer = buf.clock;
      s.loop = true;
      const g = ctx.createGain();
      g.gain.value = 0.05;
      s.connect(g).connect(amb);
      s.start();
    }
  };
  function noise(t, dur, f, q, g, type = 'bandpass', to = sfx) {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    const b = ctx.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    const e = ctx.createGain();
    e.gain.setValueAtTime(0, t);
    e.gain.linearRampToValueAtTime(g, t + 0.012);
    e.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    s.connect(b).connect(e).connect(to);
    s.start(t, Math.random());
    s.stop(t + dur + 0.05);
    return b;
  }
  function loop(f, q, g, type = 'bandpass') {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    const b = ctx.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    const e = ctx.createGain();
    e.gain.value = g;
    const l = ctx.createOscillator(),
      lg = ctx.createGain();
    l.frequency.value = 0.07;
    lg.gain.value = g * 0.5;
    l.connect(lg).connect(e.gain);
    l.start();
    s.connect(b).connect(e).connect(amb);
    s.start();
    return e;
  }
  A.volume = (v) => {
    vol = v;
    if (out) out.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
  };
  A.play = (n, { gain = 1, rate = 1, pan = 0, when = 0 } = {}) => {
    A.log.push(n);
    if (!A.ready || !buf[n]) return;
    const s = ctx.createBufferSource();
    s.buffer = buf[n];
    s.playbackRate.value = rate * (1 + (Math.random() - 0.5) * 0.1);
    const g = ctx.createGain();
    g.gain.value = gain;
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    s.connect(g).connect(p).connect(sfx);
    s.start(ctx.currentTime + when);
    return s;
  };
  // two bells a player can tell apart with eyes shut: a round brass dome, and a flatter steel one
  A.bell = (side, when = 0, gain = 1) => {
    A.log.push('bell-' + side);
    if (!A.ready) return;
    const t = ctx.currentTime + when,
      base = side === 'left' ? 1180 : 760,
      parts =
        side === 'left'
          ? [
              [1, 1, 1.5],
              [2.76, 0.5, 0.8],
              [5.4, 0.25, 0.35],
              [0.5, 0.12, 1.8],
            ]
          : [
              [1, 1, 0.8],
              [2.2, 0.6, 0.5],
              [3.9, 0.35, 0.3],
              [6.1, 0.2, 0.15],
            ];
    const p = ctx.createStereoPanner();
    p.pan.value = side === 'left' ? -0.5 : 0.5;
    p.connect(sfx);
    for (const [r, a, d] of parts) {
      const o = ctx.createOscillator();
      o.frequency.value = base * r * (1 + (Math.random() - 0.5) * 0.002);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.2 * a * gain, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0004, t + d);
      o.connect(g).connect(p);
      o.start(t);
      o.stop(t + d + 0.05);
    }
    noise(t, 0.03, 4200, 1, 0.25 * gain, 'bandpass', p);
  };
  A.whistle = (pan = 0, dur = 1.1, gain = 0.12) => {
    A.log.push('whistle');
    if (!A.ready) return;
    const t = ctx.currentTime,
      p = ctx.createStereoPanner();
    p.pan.value = pan;
    p.connect(sfx);
    for (const f of [652, 786, 1046]) {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f * 0.94, t);
      o.frequency.linearRampToValueAtTime(f, t + 0.12);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.07);
      g.gain.setValueAtTime(gain, t + dur - 0.15);
      g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(g).connect(p);
      o.start(t);
      o.stop(t + dur);
    }
    noise(t, dur, 2400, 0.8, gain * 0.7, 'bandpass', p);
  };
  function trainBus() {
    const p = ctx.createStereoPanner(),
      g = ctx.createGain();
    g.gain.value = 0;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    lp.connect(g).connect(p).connect(amb);
    const r = ctx.createBufferSource();
    r.buffer = noiseBuf;
    r.loop = true;
    const rb = ctx.createBiquadFilter();
    rb.type = 'lowpass';
    rb.frequency.value = 130;
    const rg = ctx.createGain();
    rg.gain.value = 0.5;
    r.connect(rb).connect(rg).connect(lp);
    r.start();
    train = { p, g, lp, rg, next: 0, beat: 0 };
  }
  // nearest = metres to the closest part of the train, x = where its engine is
  A.train = (nearest, x, v, clicks) => {
    if (!A.ready) return;
    const t = ctx.currentTime;
    const n = Math.min(1, 14 / Math.max(10, nearest));
    train.g.gain.setTargetAtTime(v < 0.1 ? n * 0.05 : n * 0.95, t, 0.15);
    train.lp.frequency.setTargetAtTime(350 + 5200 * n * n, t, 0.2);
    train.p.pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, x / 45)), t, 0.1);
    train.rg.gain.setTargetAtTime(Math.min(0.8, v / 22), t, 0.2);
    if (v > 0.3 && t > train.next) {
      train.next = t + Math.max(0.07, 1.1 / v);
      const s = train.beat++ % 4 === 0 ? 1 : 0.72;
      noise(t, Math.min(0.22, 0.9 / v + 0.05), 420 + Math.random() * 80, 0.9, 0.55 * s, 'bandpass', train.lp);
    }
    for (let i = 0; i < clicks; i++) {
      noise(t + i * 0.07, 0.05, 1500, 2, 0.5 * n, 'bandpass', train.lp);
      noise(t + i * 0.07, 0.09, 210, 2, 0.9 * n, 'bandpass', train.lp);
    }
  };
  A.stop = () => ctx && ctx.suspend();
  A.resume = () => ctx && ctx.resume();
  return A;
}
