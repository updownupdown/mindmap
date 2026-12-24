// The light behind the page someone is reading: the colours of the pearl, rippling very faintly in the
// dark. It's drawn small and stretched, which keeps it soft and costs next to nothing.
import { D, HUE } from './data.js';
import { glass, Clock } from './glass.js';
import { still } from './ui.js';

let box, cv, clock, tone = null, warm = 0, want = 0;
const GRAIN = 5; // screen points for each pixel drawn

export const aura = {
  start(el, page) {
    box = el; box.innerHTML = '<canvas></canvas>'; cv = box.firstChild;
    clock = new Clock((t) => {
      const w = Math.ceil(box.clientWidth / GRAIN), h = Math.ceil(box.clientHeight / GRAIN);
      if (!w || !h || !tone) return;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      warm += (want - warm) * 0.05;
      glass.aura(cv, tone, { t, warm, scroll: page.scrollTop, unit: GRAIN });
    });
    page.addEventListener('scroll', () => clock.wake(), { passive: true });
    new ResizeObserver(() => clock.wake()).observe(box);
  },
  /** Takes on a pearl's two colours. Once it's collected, the light is a little warmer. */
  set(p, got) {
    p ||= D.pearls[0];
    document.documentElement.style.setProperty('--glow', HUE[p.a]);
    tone = [HUE[p.a], HUE[p.b]]; want = got ? 1 : 0; if (still()) warm = want;
    clock.wake();
  },
  run(on) { clock.run(on); },
};
