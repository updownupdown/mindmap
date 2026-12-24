// The ship of Theseus: swap the planks one by one, and keep the old ones.
import { panel } from './kit.js';
export default function theseus(box, { ink }) {
  const N = 12, HULL = 'M18 40 H302 Q286 86 250 92 H78 Q40 88 18 40Z', NEW = ink, OLD = '#9A7B55';
  const ship = (id) => `<svg viewBox="0 0 320 100" role="img" aria-label="${id === 'a' ? 'The ship in the harbour' : 'The ship built from the old planks'}"><defs><clipPath id="hull-${id}"><path d="${HULL}"/></clipPath></defs><path d="M160 40 V4 M160 6 L214 30 H160" stroke="#C9CCCD" stroke-width="3" fill="#C9CCCD30" id="mast-${id}"/><path d="${HULL}" fill="#16191C" stroke="#2A2E32" stroke-width="2"/><g clip-path="url(#hull-${id})">${Array.from({ length: N }, (_, i) => `<rect data-p="${i}" x="${18 + i * 23.7}" y="38" width="22.200" height="56" fill="${OLD}"/>`).join('')}</g></svg>`;
  const $ = panel(box, `<p class="ends"><span>In the harbour</span><span id="c"></span></p>${ship('a')}<p class="ends"><span>In the old man’s shed</span></p>${ship('b')}
    <button class="btn wide" id="go">Replace a plank</button><p class="note" id="n"></p>`);
  const A = [...box.querySelectorAll('svg')[0].querySelectorAll('[data-p]')], B = [...box.querySelectorAll('svg')[1].querySelectorAll('[data-p]')], order = [5, 8, 2, 10, 0, 6, 3, 11, 7, 1, 9, 4];
  let k = 0;
  const SAY = ['Theseus’s own ship, with every plank original.', 'One plank changed. Surely it’s still the same ship.'];
  function show() {
    order.forEach((p, i) => { A[p].style.fill = i < k ? NEW : OLD; B[p].style.opacity = i < k ? 1 : 0; }); $('#mast-b').style.opacity = k === N ? 1 : 0;
    $('#c').textContent = `${N - k} of ${N} original`; $('#go').textContent = k === N ? 'Start again' : 'Replace a plank';
    $('#n').textContent = SAY[k] || (k < 6 ? 'Still the same ship? Say when.' : k === 6 ? 'Half and half. Did anything happen just then?' : k < N ? 'Mostly new wood now. The crew hasn’t noticed.' : 'Nothing is left of the first ship, and there’s a complete one in the shed. Which is Theseus’s?');
  }
  $('#go').onclick = () => { k = k === N ? 0 : k + 1; show(); }; show();
}
