// A tiny Bloom filter: 24 switches, and each word turns on three of them.
import { panel } from './kit.js';
const M = 24, hash = (w) => [7, 31, 101].map((k) => { let h = k * 2654435761 >>> 0; for (const c of w) h = Math.imul(h ^ c.charCodeAt(0), 16777619 + k * 2) >>> 0; h ^= h >>> 15; return (h >>> 0) % M; });
const ADD = ['Ada', 'Bo', 'Cleo', 'Dev', 'Ezra', 'Fay'], ASK = ['Gus', 'Hana', 'Ivo', 'June', 'Kofi', 'Lena', 'Max', 'Nora', 'Otis', 'Pia'];
export default function bloom(box, { color, ink }) {
  const $ = panel(box, `
    <div id="s" style="display:grid;grid-template-columns:repeat(12,1fr);gap:5px"></div>
    <p style="margin:14px 0 6px">Add to the guest list</p><div class="chips" id="a">${ADD.map((n) => `<button class="chip" data-n="${n}">${n}</button>`).join('')}</div>
    <p style="margin:14px 0 6px">Ask about somebody</p><div class="chips" id="q">${[...ADD.slice(0, 2), ...ASK].map((n) => `<button class="chip" data-n="${n}">${n}</button>`).join('')}</div>
    <p class="note" id="n" style="min-height:3em">Everything’s off. Add a few guests.</p>`);
  const inn = new Set();
  function show(look = []) {
    const on = new Set([...inn].flatMap(hash));
    $('#s').innerHTML = Array.from({ length: M }, (_, i) => `<i style="aspect-ratio:1;border-radius:6px;background:${on.has(i) ? color : '#2A3036'};box-shadow:${look.includes(i) ? `0 0 0 2px ${ink}` : 'none'}"></i>`).join('');
    box.querySelectorAll('#a .chip').forEach((c) => c.setAttribute('aria-pressed', inn.has(c.dataset.n))); return on;
  }
  $('#a').onclick = (e) => { const n = e.target.dataset.n; if (!n) return; inn.add(n); show(hash(n)); $('#n').textContent = `${n} turned on the switches with a ring round them. The name itself isn’t kept anywhere.`; };
  $('#q').onclick = (e) => {
    const n = e.target.dataset.n; if (!n) return; const h = hash(n), on = show(h), yes = h.every((i) => on.has(i));
    $('#n').textContent = !yes ? `${n}? Definitely not. At least one of their switches is off.` : inn.has(n) ? `${n}? Probably. All of their switches are on. (And yes, you did add ${n}.)` : `${n}? Probably, it says. All of their switches are on. But you never added ${n}. Other people turned those on.`;
  };
  show();
}
