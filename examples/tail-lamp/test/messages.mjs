// Checks sound and words after pausing, restarting and being interrupted. Run: node test/messages.mjs
import assert from 'node:assert';
import { chromium } from 'playwright';
const b = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--autoplay-policy=no-user-gesture-required',
  ],
});
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.addInitScript(() => {
  const C = window.AudioContext;
  window.AudioContext = function () {
    return (window.CTX = new C());
  };
});
await p.goto(new URL('../dist/index.html?manual=1', import.meta.url).href);
await p.waitForSelector('body[data-ready]', { timeout: 120000 });
const step = (s) => p.evaluate((n) => TL.step(1 / 60, n, false), Math.round(s * 60));
const line = () =>
  p.evaluate(() => `${document.getElementById('who').textContent}|${document.getElementById('line').textContent}`);
const state = async () => (await p.waitForTimeout(300), p.evaluate(() => CTX.state));
await p.click('#startAlone');
await p.waitForFunction('window.TL.A.ready');
await step(1);
await p.click('#menuBtn');
assert.equal(await state(), 'suspended');
await p.click('#resume');
assert.equal(await state(), 'running');
await p.click('#menuBtn');
await p.click('#again');
assert.equal(await state(), 'running');
console.log('ok sound after pause, resume and restart');
await p.evaluate(() => TL.skip((g) => (g.callQueue.push({ at: g.t, id: 'hello' }), (g.offerAt = g.t + 1))));
await step(0.2);
await p.evaluate(() => TL.skip((g) => g.answer()));
for (let t = 0; t < 10; t++) {
  assert.match(await line(), /^Edith/, `cut off after ${t} s: ${await line()}`);
  await step(1);
}
console.log('ok Edith finishes her sentence');
for (const [n, want] of [
  [4, /halfway/],
  [1, /locked/],
]) {
  const a = await p.evaluate((n) => TL.handleAt(n, 0), n);
  await p.mouse.click(a.x, a.y);
  await step(0.1);
  assert.match(await line(), want);
}
console.log('ok a click on a free or a locked lever says what to do');
await b.close();
