// A working three-rotor Enigma: rotors I, II and III with reflector B.
import { panel } from './kit.js';
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', n = (c) => A.indexOf(c), R = [['EKMFLGDQVZNTOWYHXUSPAIBRCJ', 'Q'], ['AJDKSIRUXBLHWTMCQGZNPYFVOE', 'E'], ['BDFHJLCPRTXVZNYEIWGAKMUSQO', 'V']], U = 'YRUHQSLDPXNGOKMIEBFZCWVJAT';
export default function enigma(box, { color, ink }) {
  const $ = panel(box, `
    <div style="display:flex;justify-content:center;gap:10px;margin-bottom:12px" id="r"></div>
    <div id="k" style="display:grid;gap:6px">${['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML'].map((l) => `<div style="display:flex;justify-content:center;gap:5px">${[...l].map((c) => `<button data-c="${c}" style="flex:0 1 32px;height:40px;min-width:0;padding:0;border-radius:10px;border:1px solid #3A4147;background:#1A1F23;color:#F3F1EC;font:600 16px Outfit,sans-serif">${c}</button>`).join('')}</div>`).join('')}</div>
    <p style="margin:14px 0 0;font:600 17px/1.5 ui-monospace,monospace;min-height:3em;overflow-wrap:anywhere"><span id="i" style="color:#A9AFB3"></span><br><span id="o" style="color:${color}"></span></p>
    <button class="btn wide" id="re">Turn the rotors back to the start</button><p class="note" id="t"></p>`);
  let p = [0, 0, 0], inp = '', out = '', kept = '';
  const pass = (c, k, back) => { const w = R[k][0], x = (c + p[k]) % 26, y = back ? w.indexOf(A[x]) : n(w[x]); return (y - p[k] + 26) % 26; };
  function press(c) {
    if (A[p[1]] === R[1][1]) { p[0] = (p[0] + 1) % 26; p[1] = (p[1] + 1) % 26; } else if (A[p[2]] === R[2][1]) p[1] = (p[1] + 1) % 26; p[2] = (p[2] + 1) % 26;
    let x = n(c); for (const k of [2, 1, 0]) x = pass(x, k); x = n(U[x]); for (const k of [0, 1, 2]) x = pass(x, k, true); return A[x];
  }
  function show(lit) {
    $('#r').innerHTML = p.map((v) => `<span style="width:44px;padding:8px 0;border-radius:10px;background:#E9E6DE;color:#101315;text-align:center;font:600 22px Outfit,sans-serif">${A[v]}</span>`).join('');
    box.querySelectorAll('#k button').forEach((b) => { const on = b.dataset.c === lit; b.style.background = on ? ink : '#1A1F23'; b.style.color = on ? '#0B0C0E' : '#F3F1EC'; });
    $('#i').textContent = inp || 'Type something'; $('#o').textContent = out;
    $('#t').textContent = !inp ? (kept ? `Now type ${kept} and see what comes out.` : 'Press a key. The lit one is what it’s been turned into.') : inp.length < 3 ? 'The right-hand rotor turns at every press, so the code is never the same twice.' : 'Try the same letter again and again. It turns into all sorts of things, but never into itself.';
  }
  $('#k').onclick = (e) => { const c = e.target.dataset.c; if (!c || inp.length >= 36) return; const o = press(c); inp += c; out += o; show(o); };
  $('#re').onclick = () => { kept = out.slice(0, 12) || kept; p = [0, 0, 0]; inp = out = ''; show(); };
  show();
}
