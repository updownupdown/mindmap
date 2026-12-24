// The five places where a small thing can keep pace with the Sun and a planet.
import { panel, pen, loop } from './kit.js';
// The planet is much too heavy here, so that the picture is easy to see. The motion is worked out in a view that turns along.
const M = 0.02, SUN = -M, PLANET = 1 - M, TRAIL = 260;
const pull = (x, y) => { const a = Math.hypot(x - SUN, y) ** 3, b = Math.hypot(x - PLANET, y) ** 3; return [x - ((1 - M) * (x - SUN)) / a - (M * (x - PLANET)) / b, y - ((1 - M) * y) / a - (M * y) / b]; };
/** Finds a balance point on the line through both bodies, between two places. */
function onLine(a, b) { for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (Math.sign(pull(m, 0)[0]) === Math.sign(pull(a, 0)[0])) a = m; else b = m; } return [(a + b) / 2, 0]; }
const POINTS = [onLine(0.5, PLANET - 0.02), onLine(PLANET + 0.02, 1.6), onLine(-1.6, -0.5), [0.5 - M, Math.sqrt(3) / 2], [0.5 - M, -Math.sqrt(3) / 2]];
const NOTES = ['L1, between the two. A telescope that watches the Sun has a clear view here. The probe can’t stay without steering: a nudge, and it drifts off.', 'L2, behind the planet. This is where the James Webb telescope circles. It isn’t stable either, so it needs a puff of its engines now and then.', 'L3, behind the Sun. The home of the hidden twin Earth in old science fiction. It’s not stable, so nothing would stay there.', 'L4, ahead of the planet. The probe is nudged, and it only wanders round the point. Here, things can stay for billions of years.', 'L5, following the planet. Stable, like L4. Jupiter has thousands of known asteroids in these two places.'];

export default function saddle(box, { ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:auto;aspect-ratio:1" role="img" aria-label="The Sun, a planet and five marked points"></canvas><div class="chips" id="k">${POINTS.map((_, i) => `<button class="chip" data-i="${i}" aria-pressed="false">L${i + 1}</button>`).join('')}</div>
    <p class="note" id="n" style="min-height:5.6em" aria-live="polite">Put a probe on one of the points, a tiny bit off the mark. The view turns along with the planet.</p>`);
  let probe = null, trail = [], which = -1;
  $('#k').onclick = (e) => { if (!e.target.dataset.i) return; which = Number(e.target.dataset.i); const [x, y] = POINTS[which]; probe = [x + (which < 3 ? 0.003 : 0.012), y, 0, 0]; trail = []; $('#n').textContent = NOTES[which]; $('#k').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === which)); };
  return loop($('#c'), (dt) => {
    const [g, w] = pen($('#c')), s = w / 3, see = (x, y) => [w / 2 + x * s, w / 2 - y * s];
    if (probe) for (let i = 0; i < 12; i++) { const d = (dt * 2.6) / 12, [x, y, u, v] = probe, [ax, ay] = pull(x, y), mu = u + (ax + 2 * v) * d * 0.5, mv = v + (ay - 2 * u) * d * 0.5, [bx, by] = pull(x + u * d * 0.5, y + v * d * 0.5); probe = [x + mu * d, y + mv * d, u + (bx + 2 * mv) * d, v + (by - 2 * mu) * d]; }
    if (probe && (Math.hypot(probe[0], probe[1]) > 2 || Math.hypot(probe[0] - PLANET, probe[1]) < 0.03 || Math.hypot(probe[0], probe[1]) < 0.12)) probe = null;
    g.fillStyle = '#0B1018'; g.beginPath(); g.roundRect(0, 0, w, w, 14); g.fill(); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1; g.beginPath(); g.arc(...see(0, 0), PLANET * s, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.1)'; [3, 4].forEach((i) => { g.beginPath(); g.moveTo(...see(SUN, 0)); g.lineTo(...see(...POINTS[i])); g.lineTo(...see(PLANET, 0)); g.stroke(); });
    g.fillStyle = '#F6C453'; g.beginPath(); g.arc(...see(SUN, 0), 15, 0, 7); g.fill(); g.fillStyle = '#5E9BE0'; g.beginPath(); g.arc(...see(PLANET, 0), 7, 0, 7); g.fill(); g.font = '12px sans-serif'; g.textAlign = 'center';
    POINTS.forEach(([x, y], i) => { const [px, py] = see(x, y); g.strokeStyle = i === which ? ink : '#9AA5AD'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px - 4, py - 4); g.lineTo(px + 4, py + 4); g.moveTo(px + 4, py - 4); g.lineTo(px - 4, py + 4); g.stroke(); g.fillStyle = '#C9CDD0'; g.fillText(`L${i + 1}`, px + (i === 0 ? -4 : i === 1 ? 6 : 0), py - 11); });
    if (probe) { trail.push([probe[0], probe[1]]); if (trail.length > TRAIL) trail.shift(); g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); trail.forEach((p) => g.lineTo(...see(...p))); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(...see(probe[0], probe[1]), 4, 0, 7); g.fill(); }
  });
}
