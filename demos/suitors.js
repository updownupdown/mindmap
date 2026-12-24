// Ten offers, one at a time, and no going back.
import { panel } from './kit.js';
const N = 10;
export default function suitors(box, { color, ink }) {
  const $ = panel(box, `<div id="c" style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px"></div><p class="note" id="n" style="min-height:2.8em"></p><div id="b" style="display:grid;gap:10px"></div><div class="ends"><span id="y"></span></div><button class="btn wide" id="many">Let the 37% rule play 1,000 times</button><p class="note" id="m"></p>`);
  let v, i, took, won = 0, played = 0;
  const deal = () => { const base = 10 ** (1 + Math.random() * 4); return Array.from({ length: N }, () => Math.max(1, Math.round(base * Math.random() ** 1.4 * 9))); };
  const fresh = () => { do v = deal(); while (new Set(v).size < N); i = 0; took = null; show(); };
  function show() {
    const top = Math.max(...v), soFar = Math.max(...v.slice(0, i + 1)), over = took !== null;
    $('#c').innerHTML = v.map((x, k) => { const seen = over || k <= i; return `<span style="height:54px;display:grid;place-items:center;border-radius:12px;font:600 15px Outfit,sans-serif;border:2px solid ${over && k === took ? ink : 'transparent'};background:${over && x === top ? color : seen ? (k === i && !over ? '#3A4147' : '#22282C') : '#15181B'};color:${over && x === top ? '#0B0C0E' : seen ? '#F3F1EC' : '#5B646B'};opacity:${!over && k < i ? 0.55 : 1}">${seen ? `$${x >= 10000 ? `${Math.round(x / 1000)}k` : x}` : k + 1}</span>`; }).join('');
    $('#n').textContent = over ? (v[took] === top ? 'That was the best of the ten.' : `No. The best was $${top.toLocaleString('en-CA')}.`) : `Offer ${i + 1} of ${N} for your old car: $${v[i].toLocaleString('en-CA')}. ${i && v[i] === soFar ? 'It’s the best so far.' : i ? 'You’ve seen better.' : 'Is that good? You can’t tell yet.'}`;
    $('#b').innerHTML = over ? '<button class="btn wide main" data-a="new">Another car</button>' : `<button class="btn wide main" data-a="take">Take it</button>${i < N - 1 ? '<button class="btn wide" data-a="next">Turn it down for good</button>' : ''}`;
    $('#y').textContent = played ? `You’ve picked the best ${won} time${won === 1 ? '' : 's'} out of ${played}.` : '';
  }
  $('#b').onclick = (e) => { const a = e.target.dataset.a; if (a === 'new') fresh(); if (a === 'next') { i++; show(); } if (a === 'take') { took = i; played++; if (v[i] === Math.max(...v)) won++; show(); } };
  $('#many').onclick = () => { let k = 0; for (let t = 0; t < 1000; t++) { const a = Array.from({ length: N }, Math.random), ref = Math.max(...a.slice(0, 3)), j = a.findIndex((x, q) => q >= 3 && x > ref), p = j < 0 ? N - 1 : j; if (a[p] === Math.max(...a)) k++; } $('#m').textContent = `It turned down the first three every time, and then took the first one that beat them. It got the best offer ${k} times out of 1,000.`; };
  fresh();
}
