// Count the words on this page, or in any text, and compare them with Zipf's law.
import { panel } from './kit.js';
export default function wordcount(box, { color, ink, page }) {
  const own = [...(page || document).querySelectorAll('p, li, h2')].filter((e) => !box.contains(e)).map((e) => e.textContent).join(' ');
  const $ = panel(box, `<svg viewBox="0 0 320 212" role="img" aria-label="The commonest words, as bars"></svg><p class="note" id="n"></p><textarea id="t" rows="3" placeholder="Paste some text of your own here" aria-label="Your own text" style="width:100%;box-sizing:border-box;margin-top:12px;background:#15181B;color:#F3F1EC;border:1px solid #3A4147;border-radius:12px;padding:10px;font:inherit"></textarea>`);
  function show(text, mine) {
    const words = text.toLowerCase().replace(/’/g, "'").match(/\p{L}+('\p{L}+)*/gu) || [], c = new Map(); words.forEach((w) => c.set(w, (c.get(w) || 0) + 1)); const top = [...c].sort((a, b) => b[1] - a[1]).slice(0, 10); if (!top.length) return;
    const m = top[0][1], esc = (s) => s.slice(0, 11); $('svg').innerHTML = top.map(([w, n], i) => { const y = 4 + i * 21, z = m / (i + 1); return `<text x="86" y="${y + 13}" text-anchor="end" font-size="14" fill="#F3F1EC">${esc(w)}</text><rect x="94" y="${y}" width="${190 * n / m}" height="16" rx="4" fill="${color}"/><path d="M${94 + 190 * z / m} ${y - 2}v20" stroke="${ink}" stroke-width="2.5"/><text x="${100 + 190 * Math.max(n, z) / m}" y="${y + 13}" font-size="12.5" fill="#A9AFB3">${n}</text>`; }).join('');
    const once = [...c.values()].filter((v) => v === 1).length; $('#n').textContent = `${mine ? 'Your text' : 'This page'} has ${words.length} words, but only ${c.size} different ones. ${once} of them come up just once. The lines show a half, a third, a quarter, and so on.`;
  }
  $('#t').oninput = (e) => show(e.target.value.trim() || own, !!e.target.value.trim()); show(own, false);
}
