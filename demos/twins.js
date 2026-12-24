// One twin travels, and the other stays.
import { panel } from './kit.js';
const V = [0.0000259, 0.1, 0.5, 0.8, 0.866, 0.9, 0.95, 0.98, 0.99, 0.995, 0.999, 0.9999];
export default function twins(box, { color, ink }) {
  const $ = panel(box, `<svg viewBox="0 0 320 124" role="img" aria-label="Two bars that show how much each twin has aged"></svg><label class="slide"><span>Her speed <b id="v"></b></span><input type="range" min="0" max="${V.length - 1}" step="1" value="5" aria-label="Speed of the travelling twin"></label><p class="note" id="n"></p>`);
  function show() {
    const v = V[+$('input').value], t = 40 * Math.sqrt(1 - v * v), gap = 40 - t, f = 296 / 40, y = Math.floor(t), mo = Math.round((t - y) * 12);
    $('svg').innerHTML = `<text x="4" y="20" font-size="14.5" fill="#A9AFB3">He stays at home</text><rect x="4" y="28" width="${40 * f}" height="22" rx="7" fill="#8C979E"/><text x="292" y="44" text-anchor="end" font-size="14.5" font-weight="600" fill="#0B0C0E">40 years</text><text x="4" y="78" font-size="14.5" fill="#A9AFB3">She travels</text><rect x="4" y="86" width="${Math.max(4, t * f)}" height="22" rx="7" fill="${color}"/><text x="${Math.min(296, Math.max(12, t * f + 12))}" y="102" ${t * f > 200 ? 'text-anchor="end"' : ''} font-size="14.5" font-weight="600" fill="${t * f > 200 ? '#0B0C0E' : ink}">${gap < 0.01 ? '40 years' : mo === 12 ? `${y + 1} years` : `${y ? `${y} year${y === 1 ? '' : 's'}` : ''}${mo ? `${y ? ', ' : ''}${mo} month${mo === 1 ? '' : 's'}` : ''}`}</text>`;
    $('#v').textContent = v < 0.01 ? 'like the Space Station' : `${+(v * 100).toFixed(2)}% of light`; $('#n').textContent = v < 0.01 ? `At nearly eight kilometres a second, she’s about ${(gap * 365.25 * 86400).toFixed(1)} seconds younger after 40 years.` : v < 0.3 ? 'Even at a tenth of the speed of light, it’s only a couple of months.' : `When she steps out, he’s 40 years older, and she isn’t. To her, nothing about the trip seemed slow.`;
  }
  $('input').oninput = show; show();
}
