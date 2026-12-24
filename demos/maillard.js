// Browning: how hot the surface gets decides what happens to it.
import { panel } from './kit.js';
export default function maillard(box) {
  const $ = panel(box, `
    <svg viewBox="0 0 320 150" role="img" aria-label="A slice of bread that changes colour with heat"><path id="b" d="M70 60 C52 14 122 10 160 16 C198 10 268 14 250 60 V122 Q250 138 234 138 H86 Q70 138 70 122Z" stroke-width="9"/><g id="sm" fill="none" stroke="#7C8790" stroke-width="3" stroke-linecap="round" opacity="0"><path d="M120 14 q-10 -8 0 -16 M160 10 q-10 -8 0 -16 M200 14 q-10 -8 0 -16"/></g></svg>
    <label class="slide"><span>Surface <b id="t"></b></span><input type="range" min="60" max="240" step="5" value="100" aria-label="Surface temperature in degrees Celsius"></label>
    <p class="note" id="n"></p>`);
  const STOPS = [[60, 246, 233, 205], [110, 245, 229, 196], [140, 233, 200, 140], [160, 205, 146, 78], [180, 158, 95, 42], [200, 98, 55, 28], [220, 46, 29, 22], [240, 20, 16, 15]];
  const at = (t) => { let i = 0; while (i < STOPS.length - 2 && t > STOPS[i + 1][0]) i++; const a = STOPS[i], b = STOPS[i + 1], k = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map((n) => Math.round(a[n] + (b[n] - a[n]) * k)); };
  function show() {
    const t = +$('input').value, c = at(t), d = at(Math.min(240, t + 14)); $('#t').textContent = `${t}°C`;
    $('#b').setAttribute('fill', `rgb(${c})`); $('#b').setAttribute('stroke', `rgb(${d})`); $('#sm').setAttribute('opacity', t > 205 ? Math.min(1, (t - 205) / 20) : 0);
    $('#n').textContent = t < 100 ? 'Warm bread. Hardly anything is happening yet.' : t <= 110 ? 'Stuck at the boiling point. As long as the surface is wet, it can’t get much hotter than this.' : t < 140 ? 'The surface has dried out. The reaction is beginning to pick up speed.' : t < 165 ? 'Browning fast. Hundreds of new smells are being made, nutty, malty and roasted.' : t < 190 ? 'Deep brown. Sugars are breaking down by themselves now too, and that’s caramelization.' : t < 210 ? 'Bitter notes are taking over.' : 'Burnt. What’s left is mostly carbon.';
  }
  $('input').oninput = show; show();
}
