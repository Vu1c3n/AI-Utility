// Plays whole shifts through real input events only (no calls into the rules). Run: node test/playtest.mjs [mouse|keys|touch|pad] [w] [h] [look|nolook]
import { chromium } from 'playwright';
const [, , how = 'mouse', w = 1280, h = 720, eye = 'look'] = process.argv;
const touch = how === 'touch';
const b = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: touch, isMobile: touch });
const p = await ctx.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto(new URL('../dist/index.html?manual=1', import.meta.url).href);
await p.waitForSelector('body[data-ready]', { timeout: 120000 });
const step = (s, n = Math.round(s * 60)) => p.evaluate((n) => TL.step(1 / 60, n, false), n);
const cdp = touch && (await ctx.newCDPSession(p));
const id = 1;
const P = {
  down: async (x, y) =>
    touch
      ? cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id }] })
      : (await p.mouse.move(x, y), await p.mouse.down()),
  move: (x, y) =>
    touch ? cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y, id }] }) : p.mouse.move(x, y),
  up: () => (touch ? cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) : p.mouse.up()),
};
if (how === 'pad')
  await p.evaluate(() => {
    window.PAD = { buttons: Array.from({ length: 17 }, () => ({ pressed: false })), axes: [0, 0, 0, 0] };
    navigator.getGamepads = () => [window.PAD];
  });
const btn = async (i, hold = 0.05) => {
  await p.evaluate((i) => (PAD.buttons[i].pressed = true), i);
  await step(hold);
  await p.evaluate((i) => (PAD.buttons[i].pressed = false), i);
  await step(0.05);
};
let sel = 2;
const tapEl = async (s) => (touch ? p.tap(s) : p.click(s));
if (how === 'pad') {
  await btn(0);
  await p.waitForFunction(() => TL.mode === 'play', null, { timeout: 60000 });
  await step(0.5);
  await btn(9);
  const m = await p.evaluate(() => TL.mode);
  await btn(0);
  await p.waitForFunction(() => TL.mode === 'play', null, { timeout: 5000 }).catch(() => {});
  if (m !== 'pause' || (await p.evaluate(() => TL.mode)) !== 'play') errs.push('pad could not pause and resume');
} else await tapEl('#start');
await p.waitForFunction(() => TL.mode === 'play', null, { timeout: 60000 });
await step(1.2);
let acts = 0,
  saw = [],
  taught = [];
const lever = async (n, to) => {
  acts++;
  if (how === 'pad') {
    while (sel !== n) {
      await btn(n > sel ? 15 : 14);
      sel += Math.sign(n - sel);
    }
    await btn(0, 0.9);
    await step(0.25);
    return;
  }
  if (how === 'keys') {
    await p.keyboard.down(String(n));
    await step(0.9);
    await p.keyboard.up(String(n));
    await step(0.25);
    return;
  }
  const a = await p.evaluate(([n]) => TL.handleAt(n, TL.LV[n].p), [n]),
    z = await p.evaluate(([n, to]) => TL.handleAt(n, to), [n, to]);
  await P.down(a.x, a.y + 4);
  const d = z.y - a.y,
    far = Math.sign(d) * Math.max(Math.abs(d) * 1.25, 150);
  for (let i = 1; i <= 8; i++) {
    await P.move(a.x + ((z.x - a.x) * i) / 8, a.y + 4 + (far * i) / 8);
    await step(0.05);
  }
  await step(0.5);
  await P.up();
  await step(0.3);
};
const ring = async (side, code) => {
  acts++;
  const q = await p.evaluate((s) => TL.bellAt(s), side);
  for (const [i, n] of code.entries()) {
    if (i) await step(0.55);
    for (let k = 0; k < n; k++) {
      if (how === 'pad') await btn(side === 'left' ? 4 : 5, 0.03);
      else if (how === 'keys') await p.keyboard.press(side === 'left' ? 'q' : 'p');
      else {
        await P.down(q.x, q.y);
        await P.up();
      }
      await step(0.28);
    }
  }
  await step(1.9);
};
const look = async (dir) => {
  if (how === 'pad') {
    await p.evaluate((d) => (PAD.axes[0] = d), dir);
    await step(0.9);
    return;
  }
  if (how === 'keys') {
    await p.keyboard.down(dir > 0 ? 'ArrowRight' : 'ArrowLeft');
    await step(0.9);
  } else {
    const y = h * 0.47;
    const x = w * 0.5 + (dir > 0 ? 1 : -1) * w * 0.45;
    await P.down(x, y);
    for (let i = 1; i <= 6; i++) {
      await P.move(x - (dir * w * 0.85 * i) / 6, y);
      await step(0.05);
    }
    await step(0.6);
  }
};
const unlook = async () => {
  if (how === 'pad') {
    await p.evaluate(() => (PAD.axes[0] = 0));
    await step(0.7);
    return;
  }
  if (how === 'keys') {
    await p.keyboard.up('ArrowRight');
    await p.keyboard.up('ArrowLeft');
  } else await P.up();
  await step(0.7);
};
// is the lamp really on screen? measured from the drawn scene, like an eye would
const lampSeen = () =>
  p.evaluate(() => {
    const t = TL.g.trains.find((t) => t.tailPastAt != null && !t.cleared);
    if (!t) return null;
    const c = TL.S.cam;
    for (const s of TL.S.out.children)
      if (s.isSprite && s.visible && s.material.color.getHex() === 0xff1c0c && s.material.opacity > 0.12) {
        const q = s.position.clone().project(c);
        if (Math.abs(q.x) < 0.97 && Math.abs(q.y) < 0.97 && q.z < 1)
          return { o: +s.material.opacity.toFixed(2), x: +q.x.toFixed(2) };
      }
    return false;
  });
for (let i = 0; i < 2500; i++) {
  if (acts > 160) {
    errs.push('gave up after 160 actions');
    break;
  }
  const a = await p.evaluate(() => {
    const w = TL.tutor && TL.tutor.want;
    if (TL.tutor) return w ? { ...w, tutor: TL.tutor.name || 'back' } : { do: 'wait', tutor: TL.tutor.name };
    const a = TL.advise();
    return TL.mode === 'over'
      ? { do: 'over' }
      : a && {
          do: a.do,
          n: a.n,
          to: a.to,
          side: a.side,
          code: a.code,
          lamp: a.train?.lamp,
          id: a.train?.id,
          looped: a.train?.looped,
        };
  });
  if (!a) {
    await step(0.5);
    continue;
  }
  if (a.do === 'over') break;
  if (a.tutor && !taught.includes(a.tutor)) taught.push(a.tutor);
  if (a.do === 'look') {
    await look(1);
    await step(0.6);
    await unlook();
    continue;
  }
  if (a.do === 'wait') await step(0.25);
  else if (a.do === 'lever') await lever(a.n, a.to);
  else if (a.do === 'ring') await ring(a.side, a.code);
  else if (a.do === 'phone') {
    acts++;
    if (how === 'pad') await btn(3);
    else if (how === 'keys') await p.keyboard.press('t');
    else {
      const q = await p.evaluate(() => {
        const v = TL.S.parts.phone.position.clone();
        return TL.project(v);
      });
      if (q.x > 10 && q.x < w - 10) {
        await P.down(q.x, q.y);
        await P.up();
      } else await tapEl('#phoneBtn');
    }
    await step(0.4);
  } else if (a.do === 'report') {
    let s = true;
    if (eye === 'look') {
      await look(1);
      s = null;
      for (let k = 0; k < 8 && !s; k++) {
        s = await lampSeen();
        await step(0.15);
      }
      await unlook();
    }
    saw.push(a.id + ':' + (s ? 'lamp ' + JSON.stringify(s) : 'none'));
    await ring('left', s ? [2, 1] : [6]);
  }
}
const r = await p.evaluate(() => ({
  end: TL.g.ending,
  t: Math.round(TL.g.t),
  late: TL.g.trains.map((t) => TL.g.minutesLate(t)),
  fa: TL.g.falseAlarms,
  trust: TL.g.edith.trust,
  mode: TL.mode,
}));
// can every control be hit with a thumb?
const sizes = await p.evaluate(() => {
  const c = TL.handleAt;
  return {
    leverGap: Math.round(c(2, 0).x - c(1, 0).x),
    bell: Math.round(TL.bellAt('right').x - TL.bellAt('left').x),
    inView: [TL.bellAt('left').x, TL.bellAt('right').x, c(1, 0).x, c(6, 0).x, c(1, 1).x, c(6, 1).x].every(
      (x) => x > 0 && x < innerWidth,
    ),
  };
});
console.log(
  `${how} ${w}x${h} ${eye}:`,
  JSON.stringify(r),
  'actions',
  acts,
  '\n   taught',
  taught.join(' '),
  '\n   saw',
  saw.join(' | '),
  '\n   sizes',
  JSON.stringify(sizes),
  errs.length ? 'ERRORS ' + errs.slice(0, 3) : 'no errors',
);
await b.close();
