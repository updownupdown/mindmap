// Drake's equation as five sliders.
import { panel } from './kit.js';
const Q = [['Stars with a planet that might do', [1, 2, 5, 10, 20, 40], 3, (v) => `${v}%`, 0.01], ['Of those, where life begins', [1e-10, 1e-8, 1e-6, 1e-4, 0.01, 1, 10, 50, 100], 5, null, 0.01], ['Of those, where something builds a radio', [1e-6, 1e-4, 0.01, 0.1, 1, 10, 100], 4, null, 0.01], ['How long they stay on the air', [100, 1000, 1e4, 1e5, 1e6, 1e8], 2, (v) => `${v >= 1e6 ? `${v / 1e6} million` : v.toLocaleString('en-CA')} years`, 1e-10]];
const pct = (v) => (v >= 0.01 ? `${v}%` : `1 in ${Math.round(100 / v).toLocaleString('en-CA')}`);
export default function drake(box) {
  const $ = panel(box, `${Q.map(([t, a, d], i) => `<label class="slide"><span>${t} <b id="q${i}"></b></span><input type="range" data-i="${i}" min="0" max="${a.length - 1}" step="1" value="${d}" aria-label="${t}"></label>`).join('')}<p class="big"><b id="k"></b> <span id="w"></span></p><p class="note">This starts with 200 billion stars in our galaxy, which is about ten billion years old.</p>`);
  function show() { let n = 2e11; Q.forEach(([, a, , f, u], i) => { const v = a[+$(`[data-i="${i}"]`).value]; $(`#q${i}`).textContent = (f || pct)(v); n *= v * u; }); $('#k').textContent = n >= 1.5 ? (n >= 1e6 ? `${(n / 1e6).toPrecision(2) * 1} million` : Math.round(+n.toPrecision(2)).toLocaleString('en-CA')) : 'Nobody'; $('#w').textContent = n >= 1.5 ? 'civilizations on the air right now' : 'but us, most likely'; }
  box.oninput = show; show(); return () => { box.oninput = null; };
}
