// A Shepard-Risset glissando: nine sine waves an octave apart, gliding together under a fixed loudness curve.
export default function shepard(box, { color, ink }) {
  const PLAY = '<svg class="ic" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l12-7.500z" fill="currentColor"/></svg>', STOP = '<svg class="ic" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>';
  box.innerHTML = `
  <div class="demo">
    <canvas class="wide" role="img" aria-label="Nine notes gliding along a hill-shaped loudness curve"></canvas>
    <p class="ends"><span>Low</span><span>High</span></p>
    <button class="btn wide main" id="play"></button>
    <div class="chips"><button class="chip" id="dir">Falling</button><button class="chip" id="solo" aria-pressed="false">One layer</button></div>
    <p class="note">Each dot is a note. The higher it sits on the hill, the louder it is.</p>
  </div>`;
  const $ = (s) => box.querySelector(s), cv = $('canvas'), g = cv.getContext('2d'), N = 9, LOW = 27.5;
  let ctx = null, out, voices = [], on = false, at = 0, dir = 1, solo = false, timer = 0, raf = 0, last = 0;
  const loud = (u) => Math.pow(Math.sin(Math.PI * u), 2.6); // u runs from 0, the lowest pitch, to 1, the highest
  const spot = (i) => (((i + at) / N) % 1 + 1) % 1;
  function sound() {
    if (!ctx) return; const t = ctx.currentTime;
    voices.forEach((v, i) => {
      const u = spot(i), f = LOW * 2 ** (u * N), a = (!solo || i === 4) ? loud(u) * (solo ? 0.8 : 0.3) * Math.min(1, 500 / f + 0.25) : 0;
      if (v.u !== undefined && Math.abs(u - v.u) > 0.5) v.o.frequency.setValueAtTime(f, t); else v.o.frequency.setTargetAtTime(f, t, 0.02); // silent when it wraps
      v.g.gain.setTargetAtTime(a, t, solo ? 0.05 : 0.03); v.u = u;
    });
  }
  function draw() {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (!w) return; if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); const X = (u) => 10 + u * (w - 20), Y = (u) => h - 14 - loud(u) * (h - 40);
    g.beginPath(); g.moveTo(X(0), h - 14); for (let k = 0; k <= 80; k++) g.lineTo(X(k / 80), Y(k / 80)); g.lineTo(X(1), h - 14); g.closePath(); g.fillStyle = '#1D2125'; g.fill();
    for (let i = 0; i < N; i++) { const u = spot(i), l = loud(u), q = !solo || i === 4; g.globalAlpha = q ? 0.25 + 0.75 * l : 0.12; g.fillStyle = i === 4 ? ink : color; g.fillRect(X(u) - 1.5, Y(u), 3, h - 14 - Y(u)); g.beginPath(); g.arc(X(u), Y(u), 4 + 6 * l, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
  const step = () => { const t = performance.now(); at += dir * Math.min(0.2, (t - last) / 1000) / 7; last = t; sound(); }; // an octave every seven seconds
  const frame = () => { draw(); if (on) raf = requestAnimationFrame(frame); };
  function start() {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); voices = Array.from({ length: N }, () => { const o = ctx.createOscillator(), v = ctx.createGain(); v.gain.value = 0; o.connect(v).connect(out); o.start(); return { o, g: v }; }); }
    ctx.resume(); on = true; last = performance.now(); sound(); out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0.32, ctx.currentTime, 0.15); clearInterval(timer); timer = setInterval(step, 25); cancelAnimationFrame(raf); frame(); label();
  }
  function stop() { if (!on) return; on = false; out.gain.setTargetAtTime(0, ctx.currentTime, 0.06); setTimeout(() => { if (!on) { clearInterval(timer); ctx?.state === 'running' && ctx.suspend(); } }, 400); label(); }
  const label = () => { $('#play').innerHTML = on ? `${STOP}Stop` : `${PLAY}Play`; $('#dir').textContent = dir > 0 ? 'Make it fall' : 'Make it rise'; $('#solo').setAttribute('aria-pressed', String(solo)); };
  $('#play').onclick = () => (on ? stop() : start());
  $('#dir').onclick = () => { dir = -dir; label(); };
  $('#solo').onclick = () => { solo = !solo; label(); draw(); sound(); };
  const hide = () => { if (document.hidden) stop(); }; document.addEventListener('visibilitychange', hide);
  const ro = new ResizeObserver(draw); ro.observe(cv); label();
  return () => { ro.disconnect(); document.removeEventListener('visibilitychange', hide); clearInterval(timer); cancelAnimationFrame(raf); ctx?.close(); };
}
