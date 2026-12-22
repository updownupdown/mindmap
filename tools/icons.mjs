// Draws the logo and every app icon with the app's own glass: node tools/icons.mjs
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = new URL('..', import.meta.url);
const TIME = Number(process.argv[2]) || 110; // which moment of the light to keep
const OUT = process.argv[3] || new URL('icons/', ROOT).pathname;
// name, size, half the width of the picture in the logo's own units, gap between pebbles, and whether the ground shows
const ICONS = [
  ['icon-512', 512, 72, 1.7, true], ['icon-192', 192, 72, 2, true], ['apple-touch-icon', 180, 74, 2, true],
  ['maskable-512', 512, 90, 1.7, true], ['favicon-64', 64, 65, 3.2, false], ['mark', 216, 65, 2.4, false],
];
const TYPES = { html: 'text/html', js: 'text/javascript', json: 'application/json' };
const server = createServer(async (q, r) => {
  if (q.url === '/') { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><title>Icons</title>'); return; }
  try { const b = await readFile(new URL(`.${q.url}`, ROOT)); r.setHeader('content-type', TYPES[q.url.split('.').pop()] || 'application/octet-stream'); r.end(b); } catch { r.statusCode = 404; r.end(); }
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [name, size, room, gap, ground] of ICONS) {
  const pebbles = JSON.parse(execFileSync('python3', ['tools/icons.py', String(gap)], { cwd: ROOT }));
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const url = await page.evaluate(async ([list, size, room, ground, time]) => {
    const { D } = await import('/app/data.js'), { glass } = await import('/app/glass.js');
    D.pearls = list.map((p, i) => ({ ...p, i })); D.w = D.h = 1;
    await glass.load(); glass.level.fill(1); glass.fine = 4;
    const big = document.createElement('canvas'); big.width = big.height = Math.max(1024, size * 2);
    glass.render(big, { x: -room, y: -room, z: big.width / 2 / room }, big.width, big.width, time, { bare: true });
    if (!ground) glass.cutOut(big, { x: -room, y: -room, z: big.width / 2 / room });
    let from = big; // halve until close, so small sizes stay smooth
    while (from.width / 2 >= size) { const c = document.createElement('canvas'); c.width = c.height = from.width / 2; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(from, 0, 0, c.width, c.width); from = c; }
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(from, 0, 0, size, size);
    return c.toDataURL('image/png');
  }, [pebbles, size, room, ground, TIME]);
  await writeFile(`${OUT}/${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
  await page.close();
}
await browser.close(); server.close();
