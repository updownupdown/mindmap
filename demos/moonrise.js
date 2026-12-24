// The Moon is drawn the same size all the way up.
import { panel, pen, sized } from './kit.js';

export default function moonrise(box) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:330px" role="img" aria-label="The Moon over a row of hills and houses"></canvas><label class="slide"><span>Height of the Moon</span><input type="range" id="s" min="0" max="100" value="0" aria-label="Height of the Moon"></label>
    <div class="chips"><button class="chip" id="land" aria-pressed="true">Landscape</button><button class="chip" id="both" aria-pressed="false">Both at once</button></div><p class="note" id="n" style="min-height:4.2em" aria-live="polite"></p>`);
  const on = (b) => $(b).getAttribute('aria-pressed') === 'true';
  function draw() {
    const [g, w, h] = pen($('#c')), ground = h * 0.8, r = 15, low = ground - 22, high = 30, sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#070B14'); sky.addColorStop(0.8, '#26304A'); sky.addColorStop(1, '#26304A'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const moon = (y) => { g.fillStyle = '#F2E8C9'; g.beginPath(); g.arc(w / 2, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(160,145,110,.35)'; [[-5, -4, 4], [4, 1, 5], [-3, 6, 3]].forEach(([a, b, c]) => { g.beginPath(); g.arc(w / 2 + a, y + b, c, 0, 7); g.fill(); }); };
    if (on('#both')) { moon(low); moon(high); } else moon(low + (high - low) * ($('#s').value / 100));
    if (!on('#land')) return;
    g.fillStyle = '#161D2C'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 4) g.lineTo(x, ground - 4 - 5 * Math.sin(x / 41) - 4 * Math.sin(x / 17 + 1)); g.lineTo(w, h); g.fill();
    g.fillStyle = '#0E131E'; g.fillRect(0, ground + 8, w, h);
    // A road that runs off to the horizon, with trees and houses that get smaller.
    g.fillStyle = '#1D2433'; g.beginPath(); g.moveTo(w / 2 - 2, ground + 4); g.lineTo(w / 2 + 2, ground + 4); g.lineTo(w / 2 + 60, h); g.lineTo(w / 2 - 60, h); g.fill();
    for (let i = 0; i < 9; i++) { const k = 1 / (1 + (8 - i) * 0.75), y = ground + 6 + (h - ground) * k * 0.7; [-1, 1].forEach((side) => { const x = w / 2 + side * (8 + k * w * 0.42), t = 6 + 46 * k; g.fillStyle = '#080B12'; if (i % 3 === 1) { g.fillRect(x - t * 0.35, y - t * 0.45, t * 0.7, t * 0.45); g.beginPath(); g.moveTo(x - t * 0.45, y - t * 0.45); g.lineTo(x, y - t * 0.85); g.lineTo(x + t * 0.45, y - t * 0.45); g.fill(); g.fillStyle = '#E3B65C'; g.fillRect(x - t * 0.08, y - t * 0.3, t * 0.14, t * 0.14); } else { g.fillRect(x - t * 0.03, y - t * 0.3, t * 0.06, t * 0.3); g.beginPath(); g.ellipse(x, y - t * 0.55, t * 0.2, t * 0.38, 0, 0, 7); g.fill(); } }); }
  }
  const tell = () => { $('#n').textContent = on('#both') ? 'Same size, to the pixel. On a small screen the effect’s weaker than outdoors, and not everybody sees it here.' : 'Move the Moon up. It’s drawn the same size all the way. Does it look that way?'; };
  ['#land', '#both'].forEach((b) => { $(b).onclick = () => { $(b).setAttribute('aria-pressed', !on(b)); tell(); draw(); }; });
  $('#s').oninput = () => { if (on('#both')) { $('#both').setAttribute('aria-pressed', 'false'); tell(); } draw(); }; tell(); draw(); return sized($('#c'), draw);
}
