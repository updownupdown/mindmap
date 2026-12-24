// Cantor's diagonal: build a number that's missing from any list.
import { panel } from './kit.js';
export default function diagonal(box, { color }) {
  const N = 7, $ = panel(box, `<div id="g" style="display:grid;gap:4px;font:600 19px ui-monospace,monospace"></div><button class="btn wide main" id="go"></button><button class="btn wide" id="re">Try another list</button><p class="note" id="n" style="min-height:4.2em"></p>`);
  let L, st; const row = () => Array.from({ length: N }, () => (Math.random() * 10) | 0), bump = (d) => (d + 1) % 10;
  function show() {
    const cell = (d, bg, fg) => `<span style="flex:1 1 0;min-width:0;max-width:31px;height:33px;display:grid;place-items:center;border-radius:8px;background:${bg};color:${fg}">${d}</span>`, line = (h, r, f) => `<div style="display:flex;gap:4px;align-items:center"><span style="width:30px;font:400 13px Outfit,sans-serif;color:#A9AFB3">${h}</span><span style="color:#A9AFB3">0.</span>${r.map(f).join('')}<span style="color:#A9AFB3">…</span></div>`;
    $('#g').innerHTML = L.map((r, i) => line(`${i + 1}.`, r, (d, j) => (st > 0 && i === j ? cell(d, color, '#0B0C0E') : cell(d, '#20262B', '#F3F1EC')))).join('') + (st > 1 ? `<div style="height:8px"></div>${line('new', L.map((r, i) => bump(r[i])), (d) => cell(d, '#F3F1EC', '#0B0C0E'))}` : '');
    $('#go').textContent = ['Mark the diagonal', 'Change every marked digit', 'Fine, add it to the list'][st]; $('#n').textContent = ['Suppose that this is a list of every number between 0 and 1. It goes on for ever, downwards and to the right.', 'The first digit of the first number, the second digit of the second, and so on.', 'Add one to each of them. The new number differs from the first in its first digit, from the second in its second, and from every number on the list somewhere.'][st];
  }
  $('#go').onclick = () => { if (st < 2) st++; else { L = [L.map((r, i) => bump(r[i])), ...L.slice(0, N - 1)]; st = 0; show(); $('#n').textContent = 'It’s at the top now. So is the list complete? Go through it again.'; return; } show(); };
  const fresh = () => { L = Array.from({ length: N }, row); st = 0; show(); }; $('#re').onclick = fresh; fresh();
}
