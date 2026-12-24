// A hundred people guess coin tosses. Praise the best ten, and test them again.
import { panel } from './kit.js';
export default function retest(box, { color, ink }) {
  const $ = panel(box, `<svg viewBox="0 0 320 170" role="img" aria-label="Scores of a hundred people, stacked as dots"></svg><button class="btn wide main" id="go"></button><p class="note" id="n" style="min-height:4.2em"></p>`);
  let P, stage = 0; const toss = () => { let s = 0; for (let i = 0; i < 10; i++) s += Math.random() < 0.5; return s; }, avg = (a) => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
  function show() {
    const h = Array(11).fill(0); let s = ''; [...P].sort((a, b) => a.g.length - b.g.length).forEach((p) => { const k = h[p.v]++; s += `<circle cx="${20 + p.v * 28}" cy="${138 - k * 5.4}" r="${p.g ? 4.6 : 3}" fill="${p.g === 'top' ? color : p.g === 'low' ? '#FF7A6B' : '#5B646B'}"/>`; });
    for (let i = 0; i <= 10; i++) s += `<text x="${20 + i * 28}" y="160" text-anchor="middle" font-size="13" fill="#A9AFB3">${i}</text>`; $('svg').innerHTML = s;
  }
  function step() {
    if (stage === 0) { P = Array.from({ length: 100 }, () => ({ v: toss(), g: '' })); $('#go').textContent = 'Pick the best ten and the worst ten'; $('#n').textContent = 'A hundred people have each guessed ten coin tosses. This is how many they got right.'; }
    if (stage === 1) { const o = [...P].sort((a, b) => b.v - a.v); o.slice(0, 10).forEach((p) => { p.g = 'top'; }); o.slice(-10).forEach((p) => { p.g = 'low'; }); $('#go').textContent = 'Test everyone again'; $('#n').textContent = `The best ten averaged ${avg(P.filter((p) => p.g === 'top').map((p) => p.v))}, so they get a medal. The worst ten averaged ${avg(P.filter((p) => p.g === 'low').map((p) => p.v))}, and they get shouted at.`; }
    if (stage === 2) { P.forEach((p) => { p.v = toss(); }); $('#go').textContent = 'Start with new people'; $('#n').textContent = `The medal winners fell to ${avg(P.filter((p) => p.g === 'top').map((p) => p.v))}. The ones who were shouted at rose to ${avg(P.filter((p) => p.g === 'low').map((p) => p.v))}. Does shouting work? They were coins.`; }
    show(); stage = (stage + 1) % 3;
  }
  $('#go').onclick = step; step();
}
