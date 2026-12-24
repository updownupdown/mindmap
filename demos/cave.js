// The cave with a magic door: test Peggy until you believe her.
import { panel } from './kit.js';
export default function cave(box, { color }) {
  const $ = panel(box, `
    <svg viewBox="0 0 320 190" role="img" aria-label="A ring-shaped tunnel with a door at the far end and two ways in, left and right"><path d="M160 176V150M160 150C70 150 40 116 40 82C40 40 96 22 160 22C224 22 280 40 280 82C280 116 250 150 160 150" fill="none" stroke="#3A4147" stroke-width="30" stroke-linecap="round"/><rect x="154" y="4" width="12" height="36" rx="3" fill="#C98F3E"/><text x="160" y="58" text-anchor="middle" font-size="13" fill="#A9AFB3">locked door</text><text x="40" y="88" text-anchor="middle" font-size="16" fill="#F3F1EC" id="L">A</text><text x="280" y="88" text-anchor="middle" font-size="16" fill="#F3F1EC">B</text><circle id="p" cx="160" cy="112" r="11" fill="${color}" style="transition:all .5s"/><text x="160" y="184" text-anchor="middle" font-size="13" fill="#F3F1EC">you</text></svg>
    <div class="chips" id="w"><button class="chip" data-w="1">Peggy knows the word</button><button class="chip" data-w="0">Peggy’s bluffing</button></div>
    <button class="btn wide main" id="A">Come out at A!</button><button class="btn wide" id="B">Come out at B!</button><p class="note" id="n" style="min-height:4.2em"></p>`);
  let knows = true, ok = 0, busy = 0;
  const reset = () => { ok = 0; box.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', (c.dataset.w === '1') === knows)); $('#n').textContent = 'She’s gone in, and you didn’t see which way. Call out a side.'; put(160, 112, 0); };
  const put = (x, y, o) => { $('#p').setAttribute('cx', x); $('#p').setAttribute('cy', y); $('#p').style.opacity = o; };
  function call(s) {
    if (busy) return; const went = Math.random() < 0.5 ? 'A' : 'B', good = knows || went === s, out = good ? s : went; if (good) ok++;
    put(out === 'A' ? 78 : 242, 146, 1); busy = setTimeout(() => { busy = 0; if (box.isConnected) put(160, 112, 0); }, 1100);
    $('#n').textContent = good ? `Out she comes at ${s}. That’s ${ok} in a row. If she were bluffing, the chance of that would be 1 in ${(2 ** ok).toLocaleString('en-CA')}.` : `She came out at ${out}, the wrong side. So she can’t open the door. She’d got away with it ${ok} time${ok === 1 ? '' : 's'} before that.`; if (!good) ok = 0;
  }
  $('#A').onclick = () => call('A'); $('#B').onclick = () => call('B'); $('#w').onclick = (e) => { if (e.target.dataset.w) { knows = e.target.dataset.w === '1'; reset(); } };
  reset(); return () => clearTimeout(busy);
}
