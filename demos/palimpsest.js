// A scraped page under two kinds of light.
import { panel, pen, sized } from './kit.js';
const PRAYER = ['Κύριε ἐλέησον', 'Χριστὲ ἐλέησον', 'Κύριε ἐλέησον', 'ἐλέησόν με ὁ Θεός', 'κατὰ τὸ μέγα', 'ἔλεός σου'];
const LOST = ['Ἀρχιμήδους', 'περὶ τῶν μηχανικῶν', 'θεωρημάτων πρὸς', 'Ἐρατοσθένην', 'ἔφοδος'];

export default function palimpsest(box) {
  const $ = panel(box, `<canvas id="c" class="square" role="img" aria-label="A sheet of parchment with dark writing, and older writing across it"></canvas>
    <label class="slide"><span class="note">Change the light</span><input type="range" id="s" min="0" max="100" value="0"></label>
    <div class="ends note"><span>daylight</span><span>ultraviolet</span></div>
    <p class="note" id="n" style="min-height:5.6em" aria-live="polite"></p>`);
  const slider = $('#s');
  function draw() {
    const [g, w, h] = pen($('#c')), k = slider.value / 100, mix = (a, b) => Math.round(a + (b - a) * k);
    const rise = Math.min(1, k * 1.7), lost = (a, b) => Math.round(a + (b - a) * rise);
    g.fillStyle = `rgb(${mix(214, 48)},${mix(190, 62)},${mix(146, 120)})`; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2);
    g.font = `${w * 0.074}px Georgia, serif`; g.fillStyle = `rgba(${lost(120, 214)},${lost(84, 232)},${lost(40, 255)},${0.13 + rise * 0.82})`;
    LOST.forEach((s, i) => g.fillText(s, 0, (i - 2) * h * 0.165)); g.restore();
    g.font = `${w * 0.082}px Georgia, serif`; g.fillStyle = `rgba(${mix(52, 30)},${mix(32, 34)},${mix(18, 70)},${0.95 - k * 0.55})`;
    PRAYER.forEach((s, i) => g.fillText(s, w / 2, h * (0.13 + i * 0.148)));
  }
  function show() {
    const v = Number(slider.value);
    $('#n').textContent = v < 25 ? 'A page from a prayer book. “Lord, have mercy”, it says. If you look closely, there’s a brownish shadow running across it.' : v < 70 ? 'Something’s coming up. The lines run from bottom to top.' : 'Turn your head to the left. It’s a title: “Archimedes’ Method of Mechanical Theorems, for Eratosthenes”.';
    draw();
  }
  slider.oninput = show; show();
  return sized($('#c'), draw);
}
