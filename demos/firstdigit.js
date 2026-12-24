// First digits of different sets of numbers.
import { panel } from './kit.js';
const lead = (x) => +String(x).replace(/^[0.]+/, '')[0];
const SETS = {
  'Powers of 2': () => { let x = 1n; return Array.from({ length: 1000 }, () => { const d = +String(x)[0]; x *= 2n; return d; }); },
  Fibonacci: () => { let a = 1n, b = 1n; return Array.from({ length: 1000 }, () => { const d = +String(a)[0]; [a, b] = [b, a + b]; return d; }); },
  'Random products': () => Array.from({ length: 1000 }, () => { let p = 1; for (let i = 0; i < 5; i++) p *= 1 + Math.random() * 99; return lead(Math.floor(p)); }),
  'Heights in cm': () => Array.from({ length: 1000 }, () => { let s = 0; for (let i = 0; i < 12; i++) s += Math.random(); return lead(Math.round(170 + 10 * (s - 6))); }),
  Lottery: () => Array.from({ length: 1000 }, () => lead(100000 + ((Math.random() * 900000) | 0))),
};
const NOTE = { 'Powers of 2': '1, 2, 4, 8, 16, 32… the first thousand of them.', Fibonacci: '1, 1, 2, 3, 5, 8… Each is the sum of the two before.', 'Random products': 'Five random numbers from 1 to 100, multiplied together.', 'Heights in cm': 'People are nearly all between 100 and 200. No spread, no law.', Lottery: 'Six-digit tickets, all equally likely. No law here, either.' };
export default function firstdigit(box, { color, ink }) {
  const $ = panel(box, `<svg viewBox="0 0 320 186" role="img" aria-label="How often each first digit turns up"></svg><div class="chips" id="k">${Object.keys(SETS).map((k) => `<button class="chip" data-k="${k}">${k}</button>`).join('')}</div><p class="note" id="n"></p>`);
  function show(k) {
    const c = Array(10).fill(0); SETS[k]().forEach((d) => c[d]++); let s = ''; const y = (v) => 150 - v * 1.75 * (Math.max(...c) > 400 ? 0.75 : 1) * (Math.max(...c) > 800 ? 0.72 : 1);
    for (let d = 1; d <= 9; d++) { const p = c[d] / 10, x = 6 + (d - 1) * 35; s += `<rect x="${x}" y="${y(p)}" width="26" height="${150 - y(p)}" rx="5" fill="${color}"/><path d="M${x - 3} ${y(100 * Math.log10(1 + 1 / d))}h32" stroke="${ink}" stroke-width="2.5"/><text x="${x + 13}" y="${Math.min(y(p), y(100 * Math.log10(1 + 1 / d))) - 6}" text-anchor="middle" font-size="12" fill="#A9AFB3">${Math.round(p)}%</text><text x="${x + 13}" y="172" text-anchor="middle" font-size="16" font-weight="600" fill="#F3F1EC">${d}</text>`; }
    $('svg').innerHTML = s; $('#n').textContent = `${NOTE[k]} The lines show Benford’s law.`; box.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k));
  }
  $('#k').onclick = (e) => { if (e.target.dataset.k) show(e.target.dataset.k); }; show('Powers of 2');
}
