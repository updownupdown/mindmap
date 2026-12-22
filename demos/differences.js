// The difference engine: work out a column of values by adding, and never multiplying.
import { panel } from './kit.js';
export default function differences(box, { ink }) {
  const $ = panel(box, `
    <div style="overflow:hidden;border-radius:12px"><table style="width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:17px"><thead><tr style="color:var(--muted);font-size:14px;text-align:right"><th style="font-weight:500;text-align:left;padding:4px 8px">x</th><th style="font-weight:500;padding:4px 8px">x² + x + 41</th><th style="font-weight:500;padding:4px 8px">1st difference</th><th style="font-weight:500;padding:4px 8px">2nd</th></tr></thead><tbody></tbody></table></div>
    <button class="btn wide" id="crank">Turn the crank</button>
    <div class="chips"><button class="chip" id="ten">Ten turns</button><button class="chip" id="again">Start again</button></div>
    <p class="note" id="n"></p>`);
  let x, v, d;
  const cell = (t, hot, left) => `<td style="padding:5px 8px;text-align:${left ? 'left' : 'right'};${hot ? `color:${ink};font-weight:600` : ''}">${t}</td>`;
  const row = (hot) => { const tr = document.createElement('tr'); tr.style.borderTop = '1px solid var(--edge)'; tr.innerHTML = cell(x, 0, 1) + cell(v.toLocaleString('en-CA'), hot) + cell(d, hot) + cell(2); $('tbody').append(tr); while ($('tbody').children.length > 6) $('tbody').firstChild.remove(); };
  const start = () => { $('tbody').innerHTML = ''; x = 0; v = 41; d = 2; row(); $('#n').textContent = 'Three starting numbers are set by hand: 41, 2 and 2.'; };
  const turn = () => { const a = v, b = d; v += d; d += 2; x++; row(true); $('#n').textContent = `${a.toLocaleString('en-CA')} + ${b} = ${v.toLocaleString('en-CA')}, then ${b} + 2 = ${d}. Two sums, and the next answer is ready.`; };
  $('#crank').onclick = turn; $('#ten').onclick = () => { for (let i = 0; i < 10; i++) turn(); }; $('#again').onclick = start; start();
}
