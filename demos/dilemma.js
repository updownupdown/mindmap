// The prisoner's dilemma, played ten times against one of four strategies.
import { panel } from './kit.js';
export default function dilemma(box, { color, ink }) {
  const ROUNDS = 10, WHO = {
    copy: ['Copycat', 'Starts by sharing, then copies whatever you did last.', (h) => (h.length ? h[h.length - 1][0] : 1)],
    grab: ['Taker', 'Grabs every time.', () => 0],
    kind: ['Saint', 'Shares every time, whatever you do.', () => 1],
    hurt: ['Grudger', 'Shares until you grab once. Then never again.', (h) => (h.some((r) => !r[0]) ? 0 : 1)],
  };
  const $ = panel(box, `
    <div class="chips" id="who">${Object.entries(WHO).map(([k, v]) => `<button class="chip" data-w="${k}">${v[0]}</button>`).join('')}</div>
    <p class="note" id="about" style="min-height:0"></p>
    <svg viewBox="0 0 320 74" role="img" aria-label="The moves so far"><g font-size="13" fill="#A9AFB3"><text x="0" y="24">You</text><text x="0" y="60">Them</text></g><g id="m"></g></svg>
    <p class="big"><b id="sc"></b> <span id="s"></span></p>
    <div style="display:flex;gap:10px"><button class="btn" id="share" style="flex:1">Share</button><button class="btn" id="grab" style="flex:1">Grab</button></div>
    <p class="note"><i class="key" style="background:${ink}"></i>share <i class="key" style="background:#6B7177"></i>grab. Both share: 3 points each. Both grab: 1 each. If only one grabs, they get 5 and the other gets nothing.</p>`);
  let who = 'copy', h = [];
  const pts = (a, b) => (a && b ? 3 : a ? 0 : b ? 5 : 1);
  function show() {
    const me = h.reduce((s, [a, b]) => s + pts(a, b), 0), it = h.reduce((s, [a, b]) => s + pts(b, a), 0), done = h.length === ROUNDS;
    $('#m').innerHTML = Array.from({ length: ROUNDS }, (_, i) => [0, 1].map((r) => `<rect x="${44 + i * 27.6}" y="${8 + r * 36}" width="23" height="23" rx="7" fill="${h[i] ? (h[i][r] ? ink : '#6B7177') : '#1D2125'}"/>`).join('')).join('');
    box.querySelectorAll('[data-w]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.w === who))); $('#about').textContent = WHO[who][1];
    $('#sc').textContent = `${me} to ${it}`;
    $('#s').textContent = done ? (me >= 28 && it >= 28 ? 'You trusted each other, and both did well.' : me > 30 ? 'A good haul for you. They won’t be playing again.' : me === it ? 'A draw, and a poor one. Sharing all the way pays 30 each.' : me > it ? 'You won, and still got less than 30.' : 'You lost by being generous to the wrong person.') : h.length ? `Round ${h.length + 1} of ${ROUNDS}` : 'Ten rounds. Your move.';
    $('#share').textContent = done ? 'Play again' : 'Share'; $('#grab').hidden = done;
  }
  const play = (a) => { h.push([a, WHO[who][2](h)]); show(); };
  $('#share').onclick = () => { if (h.length === ROUNDS) { h = []; show(); } else play(1); }; $('#grab').onclick = () => play(0);
  box.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { who = b.dataset.w; h = []; show(); }; });
  show();
}
