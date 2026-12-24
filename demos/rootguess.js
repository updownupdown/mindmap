// The famous trick from Quake III, one step at a time, done with the real bits.
import { panel } from './kit.js';
const MAGIC = 0x5f3759df;

export default function rootguess(box, { color, ink }) {
  const $ = panel(box, `<label class="slide"><span>Your number: <b id="l"></b></span><input type="range" id="s" min="1" max="1000" value="160"></label><div id="t" style="display:grid;gap:10px;margin:14px 0"></div><p class="note" id="n" aria-live="polite"></p>`);
  const view = new DataView(new ArrayBuffer(4));
  const bitsOf = (x) => { view.setFloat32(0, x); return view.getInt32(0); }, floatOf = (n) => { view.setInt32(0, n); return view.getFloat32(0); };
  const tell = (x) => x.toPrecision(5);
  const strip = (n) => { const s = (n >>> 0).toString(2).padStart(32, '0'); return `<span style="color:#A9AFB3">${s[0]}</span><span style="color:${ink}">${s.slice(1, 9)}</span><span>${s.slice(9)}</span>`; };
  function show() {
    const x = $('#s').value ** 2 / 10000, i = bitsOf(x), j = MAGIC - (i >> 1), guess = floatOf(j), better = guess * (1.5 - 0.5 * x * guess * guess), real = 1 / Math.sqrt(x), off = (v) => `${(Math.abs(v / real - 1) * 100).toFixed(2)}% off`;
    $('#l').textContent = tell(x);
    const row = (name, value, bits) => `<div style="padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.05)"><div style="display:flex;justify-content:space-between;gap:10px"><span>${name}</span><b style="color:${color}">${value}</b></div>${bits === undefined ? '' : `<div style="font-family:ui-monospace,monospace;font-size:clamp(9px,2.75vw,13px);margin-top:6px;white-space:nowrap;overflow:hidden">${strip(bits)}</div>`}</div>`;
    $('#t').innerHTML = row('The number, as stored', '', i) + row('Halve, take from the magic number', '', j) + row('Read that as a number again', tell(guess)) + row('Improve it once', tell(better)) + row('The true answer', tell(real));
    $('#n').textContent = `The first guess is ${off(guess)}. After one round of improving, it’s ${off(better)}. No root was ever taken.`;
  }
  $('#s').oninput = show; show();
}
