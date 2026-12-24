// Flip a coin until it lands heads. The prize doubles every time it doesn't.
import { panel } from './kit.js';

export default function doubling(box, { ink }) {
  const $ = panel(box, `<div id="f" style="display:flex;gap:6px;flex-wrap:wrap;min-height:38px"></div><p class="big" id="b" aria-live="polite">What would you pay to play?</p>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"><button class="btn main" data-n="1">Play once</button><button class="btn" data-n="100">100 games</button><button class="btn" data-n="10000">10,000</button></div>
    <p class="note" id="n" style="min-height:4.2em;margin-top:14px">Heads at once pays $2. One tail first, $4. Two tails, $8. And so on, without a limit.</p>`);
  let games = 0, won = 0, top = 0; const money = (v) => `$${v.toLocaleString('en-CA')}`;
  const play = () => { let tails = 0; while (Math.random() < 0.5) tails++; const prize = 2 ** (tails + 1); games++; won += prize; top = Math.max(top, prize); return [tails, prize]; };
  box.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => {
    const n = Number(b.dataset.n); let last; for (let i = 0; i < n; i++) last = play();
    $('#f').innerHTML = n > 1 ? '' : [...Array(last[0]).fill('T'), 'H'].map((c) => `<span style="width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:600;color:#15181B;background:${c === 'H' ? ink : '#9AA2A8'}">${c}</span>`).join('');
    $('#b').innerHTML = n > 1 ? `<b>${money(Math.round((won / games) * 100) / 100)}</b> <span>a game, on average</span>` : `<b>${money(last[1])}</b> <span>this time</span>`;
    $('#n').textContent = `After ${games.toLocaleString('en-CA')} ${games === 1 ? 'game' : 'games'}, you’ve had ${money(won)} in all. ${games > 1 ? `Your best single game paid ${money(top)}, which is ${Math.round((top / won) * 100)}% of everything.` : ''}`;
  }; });
}
