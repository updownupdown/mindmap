// Today, Trails, Library, a realm, a concept's page, and Settings.
import { G, byName, fromSlug, slug } from './data.js';
import * as T from './trail.js';
import * as store from './store.js';
import { savedCount, saveAll, clearSaved, isSaved, credit, usage, prefetch } from './wiki.js';
import { esc, ICON, mark, dot, fmtDay, minutes, plural, toast, confirmSheet, sheet, closeSheet } from './ui.js';
import { navigate, checkForUpdate, APP_VERSION } from './main.js';
import { NOFONE, NOFONE_URL } from './nofone.js';

const color = (n) => G.realms[n.realm].color;
const head = (eyebrow, title, extra = '') => `<header class="page-head"><div class="head-row"><div class="brand">${mark(20)}<span>Mindmap</span></div><a class="icon-btn" href="#/settings" aria-label="Settings">${ICON.gear}</a></div>${eyebrow ? `<div class="eyebrow mt">${eyebrow}</div>` : ''}${title ? `<h1 class="title">${title}</h1>` : ''}${extra}</header>`;

// ---------- Today ----------
export function renderToday(main) {
  const s = store.get();
  const t = T.daily();
  const key = store.today();
  const lit = G.nodes.filter((n) => s.seen[n.title]).length;
  const read = G.nodes.filter((n) => s.read[n.title]).length;
  const streak = store.streak();
  const free = T.unfinished();
  const next = suggestion();

  let daily = '<div class="card pad"><p class="muted">No trail could be made today.</p></div>';
  if (t) {
    const from = byName(t.from), to = byName(t.to);
    const status = t.done ? (t.gaveUp ? 'Revealed' : `${T.steps(t)} steps · ${T.verdict(t)}`) : t.started ? `${T.steps(t)} step${T.steps(t) === 1 ? '' : 's'} so far` : `Par ${t.par}`;
    daily = `
    <a class="card daily" href="#/play/daily">
      <div class="row between"><span class="eyebrow">Today’s trail · ${esc(fmtDay(key, { weekday: 'short', month: 'short', day: 'numeric' }))}</span><span class="pill ${t.done && !t.gaveUp ? 'ok' : ''}">${esc(status)}</span></div>
      <div class="daily-ends">
        <div class="de" style="--c:${color(from)}"><span class="de-k">From</span><span class="de-t">${esc(from.title)}</span><span class="de-r">${dot(color(from))}${esc(G.realms[from.realm].name)}</span></div>
        <svg class="de-line" viewBox="0 0 120 24" aria-hidden="true"><path d="M2 12 C 30 2, 50 22, 70 12 S 105 4, 112 12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 4" stroke-linecap="round"/><path d="M107 7l6 5-6 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <div class="de to" style="--c:${color(to)}"><span class="de-k">To</span><span class="de-t">${esc(to.title)}</span><span class="de-r">${dot(color(to))}${esc(G.realms[to.realm].name)}</span></div>
      </div>
      <span class="btn ${t.done ? 'ghost' : 'primary'} full">${t.done ? 'See your route' : t.started ? 'Continue' : 'Start today’s trail'}</span>
    </a>`;
  }

  if (t && !t.done) prefetch(byName(T.here(t)?.title || t.from));
  if (!s.settings.introSeen) { store.update((x) => { x.settings.introSeen = 1; }); setTimeout(intro, 400); }
  main.innerHTML = `<div class="wrap">
    ${head('', '')}
    ${daily}
    <div class="stat-row mt">
      <div class="stat"><b>${streak}</b><span>day streak</span></div>
      <div class="stat"><b>${lit}</b><span>stars lit</span></div>
      <div class="stat"><b>${read}</b><span>read</span></div>
    </div>
    ${week()}
    ${free ? `<a class="card row-card mt" href="#/play/${encodeURIComponent(free.id)}">${ICON.trail}<span class="grow"><span class="rc-t">Unfinished trail</span><span class="rc-d">${esc(free.from)} → ${esc(free.to)} · ${T.steps(free)} steps</span></span>${ICON.next}</a>` : ''}
    <a class="card mini-map mt" href="#/map" aria-label="Open your map">${miniMap()}<span class="mm-cap"><span class="eyebrow light">Your map</span><span>${lit ? `${lit} of ${G.nodes.length} stars lit across ${G.realms.filter((r) => r.nodes.some((i) => s.seen[G.nodes[i].title])).length} realms` : `${G.nodes.length} stars in ${G.realms.length} realms, waiting to be lit`}</span></span></a>
    ${next ? `<section class="section"><h2 class="eyebrow">Something to read</h2>
      <a class="card concept-card" href="#/c/${slug(next.title)}" style="--c:${color(next)}">
        <span class="realm-tag">${dot(color(next))}${esc(G.realms[next.realm].name)}</span>
        <span class="cc-t">${esc(next.title)}</span>
        <span class="cc-d clamp-3">${esc(next.lead)}</span>
        <span class="cc-m">${minutes(next.words)} min read</span>
      </a></section>` : ''}
  </div>`;
}

function intro() {
  const el = sheet(`<div class="sheet-body"><h2 class="sheet-title">Welcome to Mindmap</h2>
    <p class="muted mt-s">A map of psychology, made of ${G.nodes.length} Wikipedia articles and the links between them.</p>
    <ul class="intro-steps">
      <li>${ICON.trail}<span><b>Follow a trail</b>Each day, get from one idea to another by following the articles’ own links, in as few steps as you can.</span></li>
      <li>${ICON.map}<span><b>Light up the map</b>Every article you meet becomes a star. Read one through and it shines.</span></li>
      <li>${ICON.book}<span><b>Read as you go</b>Any article opens in the app, with links to the rest of the map picked out in colour.</span></li>
    </ul>
    <button class="btn primary full mt" data-close>Start exploring</button></div>`, { label: 'Welcome to Mindmap' });
  return el;
}

/** A dim star with plenty of lit neighbours, rotating daily. */
function suggestion() {
  const s = store.get();
  // Unread articles of a comfortable length (about 3 to 20 minutes), not the broad overviews.
  const dark = G.nodes.filter((n) => !s.read[n.title] && n.words >= 600 && n.words <= 4600);
  if (!dark.length) return null;
  const score = (n) => n.in.filter((i) => s.seen[G.nodes[i].title]).length * 3 + n.in.length / 10 + (s.seen[n.title] ? 2 : 0);
  const top = dark.sort((a, b) => score(b) - score(a)).slice(0, 12);
  const day = Math.floor(Date.now() / 864e5);
  return top[day % top.length];
}

function week() {
  const s = store.get();
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const k = store.addDays(store.today(), -i);
    const t = s.daily[k];
    const st = t?.done ? (t.gaveUp ? 'gave' : T.steps(t) <= t.par ? 'par' : 'done') : t?.started ? 'part' : '';
    const label = `${fmtDay(k, { weekday: 'long', month: 'short', day: 'numeric' })}: ${st === 'par' ? 'on par' : st === 'done' ? 'done' : st === 'gave' ? 'revealed' : st === 'part' ? 'started' : 'not played'}`;
    days.push(`<li class="${st} ${i === 0 ? 'now' : ''}"><a href="#/play/daily-${k}" aria-label="${esc(label)}"><span class="wd" aria-hidden="true">${esc(fmtDay(k, { weekday: 'narrow' }))}</span><span class="wdot"></span></a></li>`);
  }
  return `<ol class="week" aria-label="This week’s trails">${days.join('')}</ol>`;
}

function miniMap() {
  const s = store.get();
  let h = '';
  for (const n of G.nodes) {
    const st = s.read[n.title] ? 'r' : s.seen[n.title] ? 's' : 'd';
    h += `<circle cx="${n.x}" cy="${n.y}" r="${st === 'r' ? 7 : st === 's' ? 5.5 : 3.4}" fill="${G.realms[n.realm].color}" opacity="${st === 'd' ? 0.28 : 1}"/>`;
  }
  const b = G.box;
  return `<svg class="mm-svg" viewBox="${b.x0 - 30} ${b.y0 - 30} ${b.x1 - b.x0 + 60} ${b.y1 - b.y0 + 60}" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${h}</svg>`;
}

// ---------- Trails ----------
export function renderTrails(main) {
  const s = store.get();
  const st = T.stats();
  const free = T.unfinished();
  const past = [...Object.values(s.daily), ...s.trails].filter((t) => t.done && T.valid(t)).sort((a, b) => (b.ended || 0) - (a.ended || 0)).slice(0, 30);
  const realmOpts = G.realms.map((r) => `<option value="${r.index}">${esc(r.name)}</option>`).join('');
  main.innerHTML = `<div class="wrap">
    ${head('Trails', 'Find your way', '<p class="lede">Get from one idea to another by following the links in Wikipedia’s articles, in as few steps as you can.</p>')}
    ${free ? `<a class="card row-card" href="#/play/${encodeURIComponent(free.id)}">${ICON.trail}<span class="grow"><span class="rc-t">Continue your trail</span><span class="rc-d">${esc(free.from)} → ${esc(free.to)} · ${T.steps(free)} steps</span></span>${ICON.next}</a>` : ''}
    <section class="card pad mt">
      <h2 class="h2">New trail</h2>
      <div class="field mt-s"><span class="label" id="len-l">Length</span>
        <div class="seg" role="radiogroup" aria-labelledby="len-l">${[[3, 'Short'], [4, 'Medium'], [5, 'Long'], [6, 'Epic']].map(([v, l]) => `<button role="radio" data-par="${v}" aria-checked="${v === 4}">${l}<small>${v} links</small></button>`).join('')}</div>
      </div>
      <label class="field mt-s"><span class="label">Ending in</span>
        <select class="select" data-realm><option value="">Anywhere</option>${realmOpts}</select></label>
      <button class="btn primary full mt" data-go>${ICON.shuffle}Start a trail</button>
      <button class="btn ghost full mt-s" data-pick>${ICON.target}Choose both ends</button>
    </section>
    ${st.played ? `<div class="stat-row mt">
      <div class="stat"><b>${st.won}</b><span>completed</span></div>
      <div class="stat"><b>${st.won ? Math.round((100 * st.onPar) / st.won) : 0}%</b><span>on par</span></div>
      <div class="stat"><b>${st.won ? `+${st.avgOver.toFixed(1)}` : '–'}</b><span>over par, average</span></div>
    </div>` : ''}
    ${past.length ? `<section class="section"><h2 class="eyebrow">Recent trails</h2><ul class="list card">${past.map((t) => `<li><a class="li" href="#/play/${encodeURIComponent(t.id)}">
      <span class="grow"><span class="li-t">${esc(t.from)} → ${esc(t.to)}</span><span class="li-d">${t.kind === 'daily' ? `Daily · ${esc(fmtDay(t.date))}` : esc(new Date(t.ended).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))} · ${t.gaveUp ? 'revealed' : `${T.steps(t)} steps, par ${t.par}`}</span></span>
      <span class="pill ${!t.gaveUp && T.steps(t) <= t.par ? 'ok' : ''}">${esc(T.verdict(t))}</span></a></li>`).join('')}</ul></section>` : ''}
  </div>`;
  let par = 4;
  main.onclick = (e) => {
    const p = e.target.closest('[data-par]');
    if (p) { par = +p.dataset.par; main.querySelectorAll('[data-par]').forEach((b) => b.setAttribute('aria-checked', b === p)); return; }
    if (e.target.closest('[data-go]')) {
      const rv = main.querySelector('[data-realm]').value;
      const t = T.newFree({ par, realm: rv === '' ? null : +rv });
      if (t) navigate(`#/play/${encodeURIComponent(t.id)}`); else toast('No trail that long ends there. Try a shorter one.');
    }
    if (e.target.closest('[data-pick]')) pickEnds();
  };
}

function pickEnds() {
  const chosen = { from: null, to: null };
  const el = sheet(`<div class="sheet-body"><h2 class="sheet-title">Choose both ends</h2>
    <div class="pick-slot mt-s" data-slot="from"><span class="eyebrow">From</span><span class="ps-v muted">Any article</span></div>
    <div class="pick-slot" data-slot="to"><span class="eyebrow">To</span><span class="ps-v muted">Any article</span></div>
    <label class="filter big mt-s">${ICON.search}<span class="sr">Search articles</span><input type="search" placeholder="Search the map" autocomplete="off" data-q autofocus></label>
    <ul class="pick-list" data-res></ul>
    <button class="btn primary full mt" data-start disabled>Start</button></div>`, { label: 'Choose both ends' });
  let slot = 'from';
  const q = el.querySelector('[data-q]'), res = el.querySelector('[data-res]'), go = el.querySelector('[data-start]');
  const paint = () => {
    el.querySelectorAll('.pick-slot').forEach((p) => { p.classList.toggle('on', p.dataset.slot === slot); const n = chosen[p.dataset.slot]; p.querySelector('.ps-v').innerHTML = n ? `${dot(color(n))}${esc(n.title)}` : '<span class="muted">Any article</span>'; });
    go.disabled = !chosen.from || !chosen.to || chosen.from === chosen.to;
    const hits = search(q.value).slice(0, 30);
    res.innerHTML = hits.map((n) => `<li><button data-pick="${n.id}">${dot(color(n))}<span class="grow"><span class="li-t">${esc(n.title)}</span><span class="li-d">${esc(n.desc)}</span></span></button></li>`).join('') || '<li class="muted small pad-s">Nothing matches.</li>';
  };
  el.addEventListener('click', (e) => {
    const sl = e.target.closest('[data-slot]');
    if (sl) { slot = sl.dataset.slot; paint(); q.focus(); return; }
    const p = e.target.closest('[data-pick]');
    if (p) { chosen[slot] = G.nodes[+p.dataset.pick]; slot = slot === 'from' ? 'to' : 'from'; q.value = ''; paint(); return; }
    if (e.target.closest('[data-start]')) {
      const from = chosen.from, to = chosen.to;
      const d = T.dist({ to: to.title })?.[from.id];
      if (d == null || d < 0) { toast('There’s no way from the first to the second along the map’s links.'); return; }
      const t = T.newFree({ par: d, from: from.id, to: to.id });
      closeSheet(true);
      if (t) navigate(`#/play/${encodeURIComponent(t.id)}`);
    }
  });
  q.addEventListener('input', paint);
  paint();
}

// ---------- Search ----------
const fold = (x) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[–—-]/g, ' ');
const leadFold = new Map();
const foldedLead = (n) => { if (!leadFold.has(n.id)) leadFold.set(n.id, fold(n.lead)); return leadFold.get(n.id); };
export function search(text) {
  const q = fold(text.trim());
  if (!q) return [...G.nodes].sort((a, b) => b.in.length - a.in.length);
  const words = q.split(/\s+/);
  const scored = [];
  for (const n of G.nodes) {
    const t = fold(n.title), d = fold(n.desc);
    let sc = 0;
    if (t === q) sc += 100;
    if (t.startsWith(q)) sc += 40;
    if (words.every((w) => t.includes(w))) sc += 20;
    else if (words.every((w) => t.includes(w) || d.includes(w))) sc += 8;
    else if (q.length > 3 && words.every((w) => foldedLead(n).includes(w))) sc += 2;
    else continue;
    scored.push([sc + n.in.length / 50, n]);
  }
  return scored.sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}

// ---------- Library ----------
export function renderLibrary(main, { query }) {
  const s = store.get();
  const q0 = query.get('q') || '';
  main.innerHTML = `<div class="wrap">
    ${head('Library', 'Psychology, mapped', `<p class="lede">${G.nodes.length} Wikipedia articles in ${G.realms.length} realms, from memory and perception to therapy and the people who started it all.</p>`)}
    <label class="filter big">${ICON.search}<span class="sr">Search the library</span><input type="search" placeholder="Search articles" value="${esc(q0)}" autocomplete="off" enterkeyhint="search" data-q></label>
    <div data-out></div>
  </div>`;
  const out = main.querySelector('[data-out]');
  const input = main.querySelector('[data-q]');
  const paint = () => {
    const q = input.value;
    if (q.trim()) {
      const hits = search(q).slice(0, 60);
      out.innerHTML = hits.length ? `<ul class="list card mt">${hits.map((n) => conceptLi(n, s)).join('')}</ul>` : `<div class="empty small"><p>Nothing on the map matches “${esc(q)}”.</p></div>`;
    } else {
      out.innerHTML = `<div class="realm-grid mt">${G.realms.map((r) => {
        const lit = r.nodes.filter((i) => s.seen[G.nodes[i].title]).length;
        const rd = r.nodes.filter((i) => s.read[G.nodes[i].title]).length;
        return `<a class="card realm-card" href="#/realm/${r.id}" style="--c:${r.color}">
          <span class="rc-bar"></span>
          <span class="rc-name">${esc(r.name)}</span>
          <span class="rc-blurb">${esc(r.blurb)}</span>
          <span class="meter" aria-label="${lit} of ${r.nodes.length} lit"><i style="width:${(100 * lit) / r.nodes.length}%"></i><i class="rd" style="width:${(100 * rd) / r.nodes.length}%"></i></span>
          <span class="rc-n">${lit}/${r.nodes.length} lit${rd ? ` · ${rd} read` : ''}</span>
        </a>`;
      }).join('')}</div>`;
    }
  };
  let tm = 0;
  input.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => { history.replaceState(null, '', `#/library${input.value ? `?q=${encodeURIComponent(input.value)}` : ''}`); paint(); }, 90); });
  paint();
}

function conceptLi(n, s) {
  const st = s.read[n.title] ? 'read' : s.seen[n.title] ? 'seen' : '';
  return `<li><a class="li" href="#/c/${slug(n.title)}">${dot(color(n), st ? 'lit' : 'dim')}<span class="grow"><span class="li-t">${esc(n.title)}</span><span class="li-d">${esc(n.desc || G.realms[n.realm].name)}</span></span>${st === 'read' ? `<span class="tag ok">${ICON.check}read</span>` : ''}</a></li>`;
}

export function renderRealm(main, { id, query }) {
  const r = G.realms.find((x) => x.id === id);
  if (!r) { navigate('#/library'); return; }
  const s = store.get();
  const sort = query.get('sort') || 'linked';
  const nodes = r.nodes.map((i) => G.nodes[i]);
  if (sort === 'az') nodes.sort((a, b) => a.title.localeCompare(b.title));
  else if (sort === 'unread') nodes.sort((a, b) => (!!s.read[a.title] - !!s.read[b.title]) || b.in.length - a.in.length);
  else nodes.sort((a, b) => b.in.length - a.in.length);
  const lit = nodes.filter((n) => s.seen[n.title]).length, rd = nodes.filter((n) => s.read[n.title]).length;
  main.innerHTML = `<div class="wrap" style="--c:${r.color}">
    <div class="page-head"><a class="back" href="#/library">${ICON.back}Library</a>
      <div class="eyebrow mt" style="color:${r.color}">Realm</div><h1 class="title">${esc(r.name)}</h1><p class="lede">${esc(r.blurb)}</p></div>
    <span class="meter big" aria-label="${lit} of ${nodes.length} lit"><i style="width:${(100 * lit) / nodes.length}%"></i><i class="rd" style="width:${(100 * rd) / nodes.length}%"></i></span>
    <p class="muted small mt-s">${lit} of ${nodes.length} lit · ${rd} read</p>
    <div class="row gap mt">
      <button class="btn primary grow" data-trail>${ICON.trail}Trail into this realm</button>
      <a class="btn ghost grow" href="#/map?realm=${r.id}">${ICON.map}On the map</a>
    </div>
    <div class="row between mt">
      <h2 class="eyebrow">${nodes.length} articles</h2>
      <div class="seg small" role="radiogroup" aria-label="Order">${[['linked', 'Most linked'], ['unread', 'Unread'], ['az', 'A–Z']].map(([v, l]) => `<button role="radio" aria-checked="${sort === v}" data-sort="${v}">${l}</button>`).join('')}</div>
    </div>
    <ul class="list card mt-s">${nodes.map((n) => conceptLi(n, s)).join('')}</ul>
  </div>`;
  main.onclick = (e) => {
    const so = e.target.closest('[data-sort]');
    if (so) { navigate(`#/realm/${r.id}?sort=${so.dataset.sort}`, true); return; }
    if (e.target.closest('[data-trail]')) {
      const t = T.newFree({ par: 4, realm: r.index });
      if (t) navigate(`#/play/${encodeURIComponent(t.id)}`); else toast('No trail could be made into this realm.');
    }
  };
}

// ---------- A concept ----------
export function renderConcept(main, { slug: sl }) {
  const n = fromSlug(sl);
  if (!n) { main.innerHTML = `<div class="wrap"><div class="page-head"><a class="back" href="#/library">${ICON.back}Library</a></div><div class="empty"><p>That article isn’t on the map.</p></div></div>`; return; }
  const s = store.get();
  const r = G.realms[n.realm];
  const isNew = store.markSeen(n.title);
  const outs = n.out.map((i) => G.nodes[i]);
  const ins = n.in.map((i) => G.nodes[i]).filter((m) => !n.out.includes(m.id));
  const chip = (m) => `<a class="cchip" href="#/c/${slug(m.title)}" style="--c:${color(m)}">${dot(color(m), s.seen[m.title] ? 'lit' : 'dim')}${esc(m.title)}</a>`;
  main.innerHTML = `<div class="wrap concept" style="--c:${r.color}">
    <div class="page-head"><button class="back" data-back>${ICON.back}Back</button></div>
    <a class="realm-tag" href="#/realm/${r.id}">${dot(r.color)}${esc(r.name)}</a>
    <h1 class="title">${esc(n.title)}</h1>
    ${n.desc ? `<p class="lede">${esc(n.desc)}</p>` : ''}
    ${n.thumb ? `<img class="concept-pic" src="${esc(n.thumb)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}
    <p class="concept-lead">${esc(n.lead)}</p>
    <div class="row gap mt">
      <a class="btn primary grow" href="#/read/${slug(n.title)}">${ICON.book}Read · ${minutes(n.words)} min</a>
      <button class="btn ghost" data-trail aria-label="Start a trail to here">${ICON.trail}Trail here</button>
      <a class="btn ghost icon-only" href="#/map?c=${encodeURIComponent(n.title.replace(/ /g, '_'))}" aria-label="Show on the map">${ICON.map}</a>
    </div>
    ${NOFONE[n.title] ? `<a class="card row-card nofone mt" href="${NOFONE_URL}#/x/${encodeURIComponent(NOFONE[n.title][0][0])}" target="_blank" rel="noopener">${ICON.flask}<span class="grow"><span class="rc-t">Try it on yourself</span><span class="rc-d">${esc(NOFONE[n.title].map((x) => x[1]).join(' · '))} in N of One</span></span>${ICON.external}</a>` : ''}
    <p class="muted small mt-s" data-saved>${s.read[n.title] ? 'Read' : isNew ? 'Newly lit on your map' : 'Lit on your map'}</p>
    ${outs.length ? `<section class="section"><h2 class="eyebrow">Links to · ${outs.length}</h2><div class="chips">${outs.map(chip).join('')}</div></section>` : ''}
    ${ins.length ? `<section class="section"><h2 class="eyebrow">Also linked from · ${ins.length}</h2><div class="chips">${ins.map(chip).join('')}</div></section>` : ''}
    <p class="credit mt">${credit(n.title)}</p>
  </div>`;
  isSaved(n).then((yes) => { if (yes && main.isConnected) { const el = main.querySelector('[data-saved]'); if (el) el.textContent += ' · Saved for offline reading'; } });
  main.onclick = (e) => {
    if (e.target.closest('[data-back]')) { if (history.length > 1) history.back(); else navigate('#/library'); return; }
    if (e.target.closest('[data-trail]')) {
      const t = T.newFree({ par: 4, to: n.id });
      if (t) navigate(`#/play/${encodeURIComponent(t.id)}`); else toast('No trail leads here yet.');
    }
  };
}

// ---------- Settings ----------
let saving = null;
export function renderSettings(main) {
  const s = store.get();
  main.innerHTML = `<div class="wrap">
    <div class="page-head"><button class="back" data-back>${ICON.back}Back</button><h1 class="title">Settings</h1></div>
    <section class="card pad">
      <h2 class="h2">Hints on trails</h2>
      <div class="seg mt-s" role="radiogroup" aria-label="Hints">${[['direction', 'Warmer or colder'], ['distance', 'Show distance'], ['off', 'No hints']].map(([v, l]) => `<button role="radio" aria-checked="${s.settings.hints === v}" data-hint="${v}">${l}</button>`).join('')}</div>
      <p class="muted small mt-s">After each step, a hint says whether you got closer to the target.</p>
    </section>
    <section class="card pad mt">
      <h2 class="h2">Offline reading</h2>
      <p class="muted small mt-s">Trails, the map and each article’s summary always work offline. Full articles are saved as you open them, or all at once here.</p>
      <div class="meter big mt"><i data-bar style="width:0%"></i></div>
      <p class="small mt-s" data-saved>Counting saved articles…</p>
      <div class="row gap mt-s"><button class="btn primary grow" data-save>${ICON.download}Save all articles</button><button class="btn ghost" data-clear>Delete saved</button></div>
    </section>
    <section class="card pad mt">
      <h2 class="h2">The app</h2>
      <p class="muted small mt-s">Version ${esc(APP_VERSION)}. Map built ${esc(G.built)} from ${G.nodes.length} Wikipedia articles.</p>
      <button class="btn ghost full mt-s" data-update>Check for updates</button>
      <button class="btn danger-ghost full mt-s" data-reset>Reset all progress</button>
    </section>
    <section class="section small muted about">
      <p>Mindmap is a curated map of psychology on Wikipedia. Each article’s links to other articles on the map are read from the article itself, so a trail always follows links you could tap on Wikipedia.</p>
      <p class="mt-s">Article text and summaries come from <a href="https://en.wikipedia.org/" target="_blank" rel="noopener">Wikipedia</a> and are available under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Everything you do stays on this device.</p>
    </section>
  </div>`;
  const bar = main.querySelector('[data-bar]'), label = main.querySelector('[data-saved]'), btn = main.querySelector('[data-save]');
  const show = async (done, total) => {
    bar.style.width = `${(100 * done) / total}%`;
    label.textContent = `${done} of ${total} articles saved on this device`;
    const b = await usage();
    if (b && main.isConnected) label.textContent = `${done} of ${total} articles saved · ${(b / 1048576).toFixed(b > 1e7 ? 0 : 1)} MB used`;
  };
  savedCount().then((c) => main.isConnected && show(c, G.nodes.length));
  if (saving) { btn.textContent = 'Stop saving'; saving.onProgress = (d, t) => main.isConnected && show(d, t); }
  main.onclick = async (e) => {
    const hb = e.target.closest('[data-hint]');
    if (hb) { store.update((x) => { x.settings.hints = hb.dataset.hint; }); main.querySelectorAll('[data-hint]').forEach((b) => b.setAttribute('aria-checked', b === hb)); return; }
    if (e.target.closest('[data-back]')) { if (history.length > 1) history.back(); else navigate('#/'); return; }
    if (e.target.closest('[data-save]')) {
      if (saving) { saving.ctl.abort(); return; }
      if (!navigator.onLine) { toast('You’re offline. Connect to save articles.'); return; }
      const ctl = new AbortController();
      saving = { ctl, onProgress: show };
      btn.textContent = 'Stop saving';
      const r = await saveAll((d, t) => saving?.onProgress?.(d, t), ctl.signal).catch((err) => ({ error: err }));
      saving = null;
      if (main.isConnected) btn.innerHTML = `${ICON.download}Save all articles`;
      toast(r.error ? r.error.message : r.aborted ? 'Stopped saving' : r.failed ? `Saved, except ${plural(r.failed, 'article')} Wikipedia didn’t send` : 'Every article is saved for offline reading');
      return;
    }
    if (e.target.closest('[data-clear]')) {
      if (await confirmSheet('Delete saved articles?', 'Articles will download again when you open them.', 'Delete', { danger: true })) { await clearSaved(); show(0, G.nodes.length); toast('Saved articles deleted'); }
      return;
    }
    if (e.target.closest('[data-update]')) { checkForUpdate(true); return; }
    if (e.target.closest('[data-reset]')) {
      if (await confirmSheet('Reset all progress?', 'Your lit stars, reading and trail history will be erased from this device. This can’t be undone.', 'Reset', { danger: true })) { store.reset(); toast('Progress reset'); navigate('#/'); }
    }
  };
}
