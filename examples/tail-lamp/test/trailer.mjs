// Records a trailer from the real game, frame by frame, with the game's own sound in perfect sync. Run: node test/trailer.mjs [fps] [w] [h] [preview]
// The trick: the page is given an OfflineAudioContext whose clock is the film's clock, so a slow machine cannot put sound and picture out of step.
import { chromium } from 'playwright';
import fs from 'fs';
import { spawn, execFileSync } from 'child_process';
const [, , FPS = 24, w = 1280, h = 720, preview = ''] = process.argv,
  LEN = 60,
  OUT = 'shots/film';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await p.addInitScript((LEN) => {
  window.VT = 0;
  // biome-ignore lint/complexity/useArrowFunction: called with new, so it cannot be an arrow function
  window.AudioContext = function () {
    const c = new OfflineAudioContext(2, 44100 * LEN, 44100);
    Object.defineProperty(c, 'currentTime', { get: () => window.VT });
    c.resume = c.suspend = async () => {};
    return (window.OFF = c);
  };
}, LEN);
await p.goto(new URL('../dist/index.html?manual=1', import.meta.url).href);
await p.waitForSelector('body[data-ready]', { timeout: 120000 });
const ff = spawn(
  'ffmpeg',
  [
    '-y',
    '-loglevel',
    'error',
    '-f',
    'image2pipe',
    '-framerate',
    String(FPS),
    '-c:v',
    'mjpeg',
    '-i',
    '-',
    '-c:v',
    'libx264',
    '-crf',
    '17',
    '-preset',
    'medium',
    '-pix_fmt',
    'yuv420p',
    `${OUT}/v.mp4`,
  ],
  { stdio: ['pipe', 'inherit', 'inherit'] },
);
let n = 0;
const J = (f) => p.evaluate(f);
// film `secs` seconds; acts = [[second, 'code'], ...] run on the way
const film = async (secs, acts = []) => {
  const N = Math.round(secs * FPS);
  acts = [...acts];
  for (let i = 0; i < N; i++) {
    while (acts[0] && acts[0][0] <= i / FPS) await J(acts.shift()[1]);
    const draw = !preview || i % +FPS === 0;
    await p.evaluate(
      ([dt, t, draw]) => {
        window.VT = t;
        TL.step(dt / 2, 2, draw);
      },
      [1 / FPS, n / FPS, draw],
    );
    if (draw) {
      const s = await p.screenshot({ type: 'jpeg', quality: 93, timeout: 120000 });
      if (preview) fs.writeFileSync(`${OUT}/p${String(Math.round(n / FPS)).padStart(2, '0')}.jpg`, s);
      else if (!ff.stdin.write(s)) await new Promise((r) => ff.stdin.once('drain', r));
    }
    n++;
  }
};
// work the box silently and unseen until `until` is true, answering every prompt as a good signalman would
const skip = async (until) => {
  await J('TL.A.ready=false');
  for (let i = 0; i < 4000; i++) {
    const done = await p.evaluate(`(()=>{ const T=id=>TL.g.trains.find(t=>t.id===id); return !!(${until}); })()`);
    if (done) break;
    const a = await J('(()=>{const a=TL.advise();return a&&{do:a.do,n:a.n,side:a.side,code:a.code,lamp:a.train?.lamp}})()');
    const st = (s) => p.evaluate((s) => TL.step(1 / 60, Math.round(s * 60), false), s);
    if (!a || a.do === 'wait') await st(0.1);
    else if (a.do === 'lever') {
      await p.evaluate((n) => TL.grab(n, true), a.n);
      await st(0.8);
      await p.evaluate((n) => TL.release(n), a.n);
      await st(0.3);
    } else if (a.do === 'phone') {
      await J('TL.g.answer()');
      await st(0.5);
    } else {
      const c = a.do === 'report' ? (a.lamp ? [2, 1] : [6]) : a.code,
        s = a.do === 'report' ? 'left' : a.side;
      for (const [q, k] of c.entries()) {
        if (q) await st(0.6);
        for (let j = 0; j < k; j++) {
          await p.evaluate((s) => TL.tap(s), s);
          await st(0.28);
        }
      }
      await st(1.9);
    }
  }
  await J('TL.A.ready=true');
};
const taps = (side, code, t = 0) => {
  const o = [];
  for (const [i, k] of code.entries()) {
    if (i) t += 0.32;
    for (let j = 0; j < k; j++) {
      o.push([t, `TL.tap('${side}')`]);
      t += 0.3;
    }
  }
  return o;
};
const pull = (k, t) => [
  [t, `TL.grab(${k},true)`],
  [t + 0.75, `TL.release(${k})`],
];
// ---- the film
await J('TL.A.start()');
await p.waitForFunction('TL.A.ready');
await p.addStyleTag({ content: '#menuBtn{display:none}#title>*{transition:opacity .6s}#title.film>*{opacity:0!important}' });
await J("document.getElementById('title').classList.add('film')");
await film(3.6); // the lamp, going away
await J("TL.A.play('switch',{gain:.9}); TL.begin(false)");
await film(1.2);
await skip("TL.g.trains[0].phase==='offered'||TL.g.offered");
await film(3.4); // light on, bell 3-1, the dots show it
await film(3.6, taps('left', [3, 1], 0.1));
await skip("TL.advise()?.do==='lever'");
await film(3.6, [...pull(4, 0.1), ...pull(2, 1.5)]); // answer, pull
await skip("T('A').x>-34&&T('A').phase!=='due'");
await film(6.2); // engine passes
await skip("T('A').x-T('A').len>2");
await film(3, [[0.1, 'TL.look(-1.08)']]);
await film(2.6, [[0, 'TL.look(0)'], ...taps('left', [2, 1], 0.4)]); // lamp seen, 2-1
await skip("T('E').enteredAt!=null&&T('E').x-T('E').len>-3");
await film(4.6, [[0.1, 'TL.look(-1.08)']]); // no lamp on this one

await J("TL.A.ready=false; location.hash=''");
await J(
  "(()=>{const t=document.getElementById('title');t.classList.remove('off','film');t.querySelectorAll('p,div,label').forEach(e=>e.style.display='none');document.getElementById('code').style.display='none';document.getElementById('say').style.display='none';document.getElementById('c').style.opacity=0;document.body.style.background='#000'})()",
);
await film(2.2);
const total = n / FPS;
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
const wav = await p.evaluate(async (total) => {
  const r = await OFF.startRendering(),
    N = Math.round(total * 44100),
    a = new Int16Array(N * 2);
  for (let c = 0; c < 2; c++) {
    const d = r.getChannelData(c);
    for (let i = 0; i < N; i++) a[i * 2 + c] = Math.max(-1, Math.min(1, d[i] * 1.3 * Math.min(1, (N - i) / 30000))) * 32767;
  }
  let s = '';
  const u = new Uint8Array(a.buffer);
  for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
  return btoa(s);
}, total);
fs.writeFileSync(`${OUT}/a.raw`, Buffer.from(wav, 'base64'));
await b.close();
if (!preview)
  execFileSync('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-i',
    `${OUT}/v.mp4`,
    '-f',
    's16le',
    '-ar',
    '44100',
    '-ac',
    '2',
    '-i',
    `${OUT}/a.raw`,
    '-c:v',
    'copy',
    '-af',
    'loudnorm=I=-17:TP=-1.5',
    '-c:a',
    'aac',
    '-b:a',
    '160k',
    '-shortest',
    '-movflags',
    '+faststart',
    `${OUT}/trailer.mp4`,
  ]);
console.log('seconds', total, 'frames', n);
