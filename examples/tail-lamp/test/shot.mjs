import { chromium } from 'playwright';
import fs from 'fs';
const [, , out = 'a', w = 1280, h = 720, script = ''] = process.argv;
const b = await chromium
  .launch({
    executablePath: '/opt/pw-browsers/chromium',
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  .catch(() =>
    chromium.launch({
      executablePath: '/usr/bin/google-chrome',
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    }),
  );
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on(
  'console',
  (m) =>
    ['error', 'warning'].includes(m.type()) &&
    !/GPU stall|GL Driver/.test(m.text()) &&
    console.log(m.type(), m.text().slice(0, 300)),
);
p.on('pageerror', (e) => console.log('PAGEERROR', e.message, e.stack?.split('\n')[1]?.slice(-120)));
await p.goto(new URL('../dist/index.html?manual=1', import.meta.url).href);
await p.waitForSelector('body[data-ready]', { timeout: 120000 });
const snap = async (n) => {
  await p.evaluate(() => TL.step(0));
  await p.screenshot({ path: `shots/${out}_${n}.png`, timeout: 120000 });
};
const t0 = Date.now();
await new Function(
  'p',
  'snap',
  'return (async()=>{' +
    (script ||
      "await p.evaluate(()=>TL.step(.05,10,false)); await snap('title'); await p.evaluate(()=>{TL.begin(false);TL.step(.05,40,false)}); await snap('play'); console.log(JSON.stringify(await p.evaluate(()=>({calls:TL.info().calls,tris:TL.info().triangles}))))") +
    '})()',
)(p, snap);
console.log('ms', Date.now() - t0);
await b.close();
