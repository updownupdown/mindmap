// Hamming (15,11): spoil any one square and four yes-or-no questions find it again.
import { panel, dice } from './kit.js';
const Q = [[1, 'columns 2 and 4', (i) => i & 1], [2, 'columns 3 and 4', (i) => i & 2], [4, 'rows 2 and 4', (i) => i & 4], [8, 'rows 3 and 4', (i) => i & 8]];
export default function hamming(box, { color, ink }) {
  const $ = panel(box, `
    <div id="g" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:250px;margin:0 auto"></div>
    <p class="note" id="n" style="min-height:3em"></p><div id="q" style="display:grid;gap:6px;margin:4px 0 0"></div>
    <button class="btn wide main" id="go">Find it</button><button class="btn wide" id="new">New message</button>`);
  let b, bad = 0, hunt = 0, r = dice(9);
  function fresh() { b = Array.from({ length: 16 }, () => (r() < 0.5 ? 1 : 0)); b[0] = 0; for (const [k, , f] of Q) { b[k] = 0; b[k] = b.reduce((s, v, i) => s + (f(i) ? v : 0), 0) % 2; } bad = 0; hunt = 0; show(); }
  const odd = (f) => b.reduce((s, v, i) => s + (f(i) ? v : 0), 0) % 2;
  function show() {
    const left = Array.from({ length: 16 }, (_, i) => i).filter((i) => i && Q.slice(0, hunt).every(([, , f]) => !!f(i) === !!odd(f)));
    $('#g').innerHTML = b.map((v, i) => { const chk = [1, 2, 4, 8].includes(i), dim = hunt && !left.includes(i); return `<button data-i="${i}" ${i ? '' : 'disabled'} aria-label="Square ${i}, ${v}" style="aspect-ratio:1;border-radius:14px;border:2px solid ${chk ? ink : 'transparent'};background:${i ? (v ? color : '#2A3036') : 'transparent'};color:${v ? '#0B0C0E' : '#F3F1EC'};font:600 22px Outfit,sans-serif;opacity:${dim ? 0.22 : 1};transition:opacity .3s">${i ? v : ''}</button>`; }).join('');
    $('#q').innerHTML = Q.slice(0, hunt).map(([, t, f]) => `<span style="font-size:15px;color:#A9AFB3">Is the count of ones in ${t} even? <b style="color:#F3F1EC">${odd(f) ? 'No, so it’s in there.' : 'Yes, so it isn’t.'}</b></span>`).join('');
    $('#n').textContent = !bad ? 'Eleven squares hold a message. The four with a border are the checks. Tap any square to spoil it.' : hunt < 4 ? 'Spoiled. The machine doesn’t know where. It can only ask.' : left.length ? 'Only one square fits all four answers. Flip it back, and the message is whole.' : 'All four checks are fine.';
    $('#go').textContent = hunt < 4 ? (hunt ? 'Next question' : 'Find it') : 'Mend it'; $('#go').disabled = !bad; $('#go').style.opacity = bad ? 1 : 0.4;
  }
  $('#g').onclick = (e) => { const i = +e.target.closest('button')?.dataset.i; if (!i || bad) return; b[i] ^= 1; bad = i; show(); };
  $('#go').onclick = () => { if (!bad) return; if (hunt < 4) hunt++; else { b[Q.reduce((s, [k, , f]) => s + (odd(f) ? k : 0), 0)] ^= 1; bad = 0; hunt = 0; } show(); };
  $('#new').onclick = fresh; fresh();
}
