// Six English words, said by a machine as they may have sounded in 1400, 1600 and now.
import { panel, audio } from './kit.js';
// The two lowest resonances of the mouth for each vowel, in hertz. They're most of what makes a vowel what it is.
const F = { i: [280, 2250], e: [390, 2050], ɛ: [560, 1800], æ: [690, 1650], a: [780, 1350], ɔ: [560, 850], o: [400, 760], u: [310, 800], ə: [500, 1450], ɪ: [390, 1950], ʊ: [420, 1000] };
const WORDS = [
  ['bite', ['i', 'i'], ['ə', 'i'], ['a', 'ɪ'], 'beet', 'buh-eet', 'bite'],
  ['meet', ['e', 'e'], ['i', 'i'], ['i', 'i'], 'close to “mate”', 'meet', 'meet'],
  ['mate', ['a', 'a'], ['ɛ', 'ɛ'], ['e', 'ɪ'], 'maht, drawn out', 'met, drawn out', 'mate'],
  ['out', ['u', 'u'], ['ə', 'u'], ['a', 'ʊ'], 'oot', 'uh-oot', 'out'],
  ['boot', ['o', 'o'], ['u', 'u'], ['u', 'u'], 'close to “boat”', 'boot', 'boot'],
  ['boat', ['ɔ', 'ɔ'], ['o', 'o'], ['o', 'ʊ'], 'bawt', 'bote', 'boat'],
];
const YEARS = ['1400', '1600', 'Now'];

export default function vowels(box) {
  const $ = panel(box, `<div class="chips" id="k">${WORDS.map(([w], i) => `<button class="chip" data-i="${i}" aria-pressed="false">${w}</button>`).join('')}</div>
    <div id="y" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px"></div>
    <p class="note">Tap a year to hear the vowel, without the letters around it. It’s a machine’s voice, so it’s only roughly right.</p>`);
  const sound = audio(0.5); let word = 0;
  function say([from, to]) {
    const c = sound.open(), t = c.currentTime + 0.03, len = 0.75, voice = c.createOscillator(), all = c.createGain(); voice.type = 'sawtooth';
    voice.frequency.setValueAtTime(128, t); voice.frequency.linearRampToValueAtTime(104, t + len);
    all.gain.setValueAtTime(0, t); all.gain.linearRampToValueAtTime(1, t + 0.05); all.gain.setValueAtTime(1, t + len - 0.15); all.gain.linearRampToValueAtTime(0, t + len); all.connect(sound.out);
    const paths = [[0, 1, 90], [1, 0.5, 110], [2, 0.16, 170]];
    for (const [n, loud, wide] of paths) {
      const f = c.createBiquadFilter(), v = c.createGain(), a = n < 2 ? F[from][n] : 2800, b = n < 2 ? F[to][n] : 2800; f.type = 'bandpass'; v.gain.value = loud * 1.5;
      f.frequency.setValueAtTime(a, t); f.frequency.setValueAtTime(a, t + len * 0.3); f.frequency.linearRampToValueAtTime(b, t + len * 0.75); f.Q.value = a / wide; voice.connect(f).connect(v).connect(all);
    }
    voice.start(t); voice.stop(t + len + 0.05);
  }
  function show() {
    $('#y').innerHTML = YEARS.map((y, i) => `<button class="btn" data-y="${i}" style="display:block;height:auto;padding:12px 6px;text-align:center;line-height:1.35"><b>${y}</b><br><small style="color:#C9CDD0">${WORDS[word][4 + i]}</small></button>`).join('');
    $('#k').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === word));
  }
  $('#k').onclick = (e) => { if (e.target.dataset.i) { word = Number(e.target.dataset.i); show(); } };
  $('#y').onclick = (e) => { const b = e.target.closest('[data-y]'); if (b) say(WORDS[word][1 + Number(b.dataset.y)]); };
  show(); return () => sound.close();
}
