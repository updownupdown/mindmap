// A small ELIZA: a few patterns, some pronoun swapping, and nobody home.
import { panel } from './kit.js';
const SWAP = { i: 'you', me: 'you', my: 'your', mine: 'yours', am: 'are', "i'm": "you're", myself: 'yourself', you: 'I', your: 'my', yours: 'mine', "you're": "I'm", are: 'am', was: 'were' };
const flip = (s) => s.toLowerCase().replace(/[.!?]+$/, '').split(/\s+/).map((w) => SWAP[w] || w).join(' ');
const RULES = [
  [/\b(?:i feel|i am feeling|i'm feeling) (.+)/i, ['Do you often feel $?', 'What do you think makes you feel $?']], [/\b(?:i am|i'm) (.+)/i, ['How long have you been $?', 'Do you believe it’s normal to be $?', 'Did you come to me because you’re $?']],
  [/\bi (?:want|need) (.+)/i, ['What would it mean to you if you got $?', 'Suppose you never got $. What then?']], [/\bi (?:can't|cannot|can not) (.+)/i, ['How do you know that you can’t $?', 'What would happen if you could $?']], [/\bi (?:remember|dreamed|dreamt)(?: of| about)? (.+)/i, ['Do you often think of $?', 'What else does $ bring to mind?']],
  [/\bi think (.+)/i, ['Do you really think $?', 'But you’re not sure that $?']], [/\b(?:mother|mum|mom|father|dad|sister|brother|wife|husband|boyfriend|girlfriend|son|daughter)\b/i, ['Tell me more about your family.', 'Who else in your family comes to mind?']], [/\b(?:computer|machine|robot|chatbot)s?\b/i, ['Do computers worry you?', 'What do you think machines have to do with your problem?']],
  [/\byou are (.+)|\byou're (.+)/i, ['What makes you think that I’m $?', 'Does it please you to believe that I’m $?']], [/\byou\b/i, ['We were talking about you, not me.', 'Why do you ask about me?']], [/\b(?:because)\b/i, ['Is that the real reason?', 'What other reasons might there be?']], [/\b(?:always|never|everyone|nobody|everybody)\b/i, ['Can you think of a particular example?', 'When, for instance?']], [/^(?:yes|yeah|yep)\b/i, ['You seem quite sure.', 'I see. And how does that make you feel?']], [/^(?:no|nope)\b/i, ['Why not?', 'Are you saying no just to be negative?']], [/^(?:hi|hello|hey)\b/i, ['Hello. What would you like to talk about?']], [/\?$/, ['Why do you ask?', 'What answer would please you most?']],
];
const REST = ['Please go on.', 'What does that suggest to you?', 'I see. Tell me more.', 'How does that make you feel?'];
export default function eliza(box, { color }) {
  const $ = panel(box, `
    <div id="l" style="height:230px;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:2px" role="log"></div>
    <form id="f" style="display:flex;gap:8px;margin-top:12px"><input id="i" type="text" maxlength="120" autocomplete="off" aria-label="Say something" placeholder="I’m worried about…" style="flex:1 1 0;width:0;min-width:0;padding:12px 14px;border-radius:12px;border:1px solid #3A4147;background:#15181B;color:#F3F1EC;font:inherit"><button class="btn main" style="flex:none;width:auto;min-width:0;padding:0 18px;margin:0">Say it</button></form>
    <p class="note" id="n">Nothing that you type here leaves your device.</p>`);
  const used = {}; const pick = (k, a) => a[used[k] = ((used[k] ?? -1) + 1) % a.length];
  const say = (t, me) => { const p = document.createElement('p'); p.textContent = t; p.style.cssText = `margin:0;padding:9px 13px;border-radius:14px;max-width:84%;font-size:16px;line-height:1.35;align-self:${me ? 'flex-end' : 'flex-start'};background:${me ? '#2A3036' : color};color:${me ? '#F3F1EC' : '#0B0C0E'}`; $('#l').append(p); $('#l').scrollTop = 1e6; };
  say('How do you do. Please tell me your problem.');
  $('#f').onsubmit = (e) => {
    e.preventDefault(); const t = $('#i').value.trim().replace(/’/g, "'"); if (!t) return; say($('#i').value.trim(), true); $('#i').value = '';
    const k = RULES.findIndex(([r]) => r.test(t)), m = k >= 0 && t.match(RULES[k][0]), bit = m && (m[1] || m[2]); const a = k < 0 ? pick('x', REST) : pick(k, RULES[k][1]).replace('$', bit ? flip(bit) : '');
    setTimeout(() => { if (box.isConnected) { say(a); $('#n').textContent = k < 0 ? 'It found nothing that it knew, so it used a stock phrase.' : bit ? `It spotted a pattern, turned the words round, and sent them back.` : 'It spotted one word, and paid no attention to the rest.'; } }, 500);
  };
}
