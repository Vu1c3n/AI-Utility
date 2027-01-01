// Plays the handover badly on purpose. Run: node test/tutor.mjs
import { chromium } from 'playwright';
const b = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.goto(new URL('../dist/index.html?manual=1', import.meta.url).href);
await p.waitForSelector('body[data-ready]', { timeout: 120000 });
const step = (s) => p.evaluate((n) => TL.step(1 / 60, n, false), Math.round(s * 60));
const ok = (c, t) => {
  console.log(c ? 'ok' : 'FAIL', t);
  if (!c) process.exitCode = 1;
};
const name = () => p.evaluate(() => TL.tutor?.name ?? null);
const until = async (n, max = 90) => {
  for (let i = 0; i < max * 4 && (await name()) !== n; i++) await step(0.25);
  return (await name()) === n;
};
const key = async (k, s = 0.9) => {
  await p.keyboard.down(k);
  await step(s);
  await p.keyboard.up(k);
  await step(0.3);
};
const ring = async (k, n) => {
  for (let i = 0; i < n; i++) {
    await p.keyboard.press(k);
    await step(0.3);
  }
  await step(3);
};
await p.click('#start');
await p.waitForFunction(() => TL.mode === 'play', null, { timeout: 60000 });
ok(await until('t_look'), 'Walter starts by asking you to look');
for (const k of ['1', '2', '3', '5', '6', '4']) await key(k);
await ring('q', 5);
await ring('p', 3);
await step(30);
ok((await name()) === 't_look', 'pulling and ringing at random does not skip or break the step');
ok(await p.evaluate(() => TL.mode === 'play' && !TL.g.ending && !TL.g.offered), 'nothing in the real night has started');
const said = await p.evaluate(() => TL.A.said.length);
ok(said >= 2, 'he asks again when you do nothing (' + said + ' lines so far)');
for (const k of ['6', '5', '2', '1', '3', '4']) if (await p.evaluate((k) => TL.g.lever[k], k)) await key(k);
await p.keyboard.down('ArrowRight');
await step(1.5);
await p.keyboard.up('ArrowRight');
ok(await until('t_bell'), 'looking moves it on');
await step(8);
await ring('q', 5);
ok((await name()) === 't_bell', 'a wrong number of rings does not pass');
await step(8);
await p.click('#menuBtn');
ok((await p.evaluate(() => TL.mode)) === 'pause', 'it can be paused');
await p.click('#resume');
ok((await name()) === 't_bell', 'and goes on where it was');
await ring('q', 3);

ok(await until('t_try', 60), 'three unevenly timed rings are accepted');
await p.click('#skipBtn');
await step(1);
ok((await name()) === null, 'it can be skipped halfway');
let offered = false;
for (let i = 0; i < 160 && !offered; i++) {
  await step(0.25);
  offered = await p.evaluate(() => !!TL.g.offered);
}
ok(offered, 'the first real train is offered after skipping');
await p.click('#menuBtn');
await p.click('#again');
await p.waitForFunction(() => TL.mode === 'play');
await step(1);
ok((await name()) === null, 'starting the shift again does not repeat the lesson');
ok(!errs.length, 'no page errors ' + errs.join(' | '));
await b.close();
