// Slide the colours apart, and see which part your eye takes for the thing.
import { panel, pen, sized } from './kit.js';

export default function between(box) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:250px" role="img" aria-label="A picture that can be seen as a vase or as two faces"></canvas><label class="slide"><span id="l"></span><input type="range" id="s" min="0" max="100" value="50" aria-label="Which part looks solid"></label>`);
  // The profile of a face, from forehead to neck: how far it reaches towards the middle, at each height.
  const FACE = [[0, 0.62], [0.1, 0.6], [0.2, 0.56], [0.29, 0.52], [0.335, 0.56], [0.36, 0.55], [0.46, 0.33], [0.485, 0.31], [0.505, 0.35], [0.525, 0.44], [0.55, 0.43], [0.575, 0.37], [0.6, 0.38], [0.615, 0.43], [0.64, 0.38], [0.665, 0.39], [0.685, 0.46], [0.71, 0.45], [0.75, 0.39], [0.785, 0.41], [0.815, 0.52], [0.85, 0.7], [0.92, 0.75], [1, 0.72]];
  function draw() {
    const [g, w, h] = pen($('#c')), v = $('#s').value / 100, x = (s, d) => w / 2 + s * d * 118, blend = (a, b, t) => `rgb(${a.map((p, i) => Math.round(p + (b[i] - p) * t))})`; const vase = Math.max(0, 1 - v * 2), faces = Math.max(0, v * 2 - 1);
    g.save(); g.beginPath(); g.roundRect(0, 0, w, h, 14); g.clip(); g.fillStyle = blend([22, 26, 32], [196, 150, 122], faces); g.fillRect(0, 0, w, h); g.fillStyle = blend([238, 232, 218], [22, 26, 32], faces); g.beginPath(); FACE.forEach(([y, d]) => g.lineTo(x(-1, d), y * h)); [...FACE].reverse().forEach(([y, d]) => g.lineTo(x(1, d), y * h)); g.fill();
    if (vase) { g.clip(); g.globalAlpha = vase * 0.75; const shine = g.createLinearGradient(x(-1, 0.75), 0, x(1, 0.75), 0); shine.addColorStop(0, '#6E5A3A'); shine.addColorStop(0.35, '#F5E3BC'); shine.addColorStop(1, '#5A4527'); g.fillStyle = shine; g.fillRect(0, 0, w, h); g.fillStyle = '#7A3B34'; [[0.12, 5], [0.17, 2], [0.88, 5]].forEach(([y, t]) => g.fillRect(0, y * h, w, t)); }
    g.restore(); if (faces) { g.globalAlpha = faces; g.fillStyle = '#15181B'; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(x(s, 0.76), h * 0.36, 6, 3.5, 0, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#4A3428'; g.beginPath(); g.moveTo(x(s, 0.66), h * 0.305); g.quadraticCurveTo(x(s, 0.78), h * 0.275, x(s, 0.9), h * 0.31); g.stroke(); }); g.globalAlpha = 1; }
    $('#l').textContent = v < 0.35 ? 'A vase, on a dark ground' : v > 0.65 ? 'Two faces, on a dark ground' : 'Vase or faces? Drag to help your eye.';
  }
  $('#s').oninput = draw; draw(); return sized($('#c'), draw);
}
