// Playing a trail: you stand on one article and choose which of its links to follow.
import { G, byName, slug, shortestPath } from './data.js';
import * as T from './trail.js';
import * as store from './store.js';
import { esc, ICON, dot, sheet, closeSheet, toast, sparkle, fmtDay, confirmSheet, reducedMotion } from './ui.js';
import { navigate } from './main.js';
import { prefetch } from './wiki.js';

const realmColor = (n) => G.realms[n.realm].color;

export function renderPlay(main, { id }) {
  const t = T.find(id);
  if (!t || !T.valid(t)) {
    main.innerHTML = `<div class="wrap"><div class="page-head"><a class="back" href="#/">${ICON.back}Today</a></div><div class="empty"><p>That trail isn’t here any more.</p><a class="btn primary mt" href="#/trails">Start a new trail</a></div></div>`;
    return;
  }
  T.start(t);
  let filter = '';

  const draw = (anim = '') => {
    if (t.done) { drawDone(main, t); return; }
    const cur = T.here(t);
    const to = byName(t.to);
    const from = byName(t.from);
    const h = store.get().settings.hints === 'off' ? null : T.hint(t);
    const showAway = store.get().settings.hints === 'distance';
    const outs = cur.out.map((j) => G.nodes[j]);
    const f = filter.trim().toLowerCase();
    const shown = f ? outs.filter((n) => n.title.toLowerCase().includes(f) || n.desc.toLowerCase().includes(f)) : outs;
    const visited = new Set(t.path);
    // Links come in the order they first appear in the article; label where each group starts.
    const where = new Map(cur.out.map((j, i) => [j, i < cur.inLead ? 0 : i < cur.beforeSeeAlso ? 1 : 2]));
    const labels = ['In the summary', 'Further in the article', 'See also'];
    let lastGroup = -1;
    const groupHead = (n) => {
      if (f) return '';
      const g = where.get(n.id);
      if (g === lastGroup) return '';
      lastGroup = g;
      const count = g === 0 ? cur.inLead : g === 1 ? cur.beforeSeeAlso - cur.inLead : cur.out.length - cur.beforeSeeAlso;
      return `<li class="group" aria-hidden="true">${labels[g]} <span>${count}</span></li>`;
    };
    main.innerHTML = `
    <div class="wrap play">
      <div class="page-head head-row">
        <a class="back" href="${t.kind === 'daily' ? '#/' : '#/trails'}">${ICON.back}${t.kind === 'daily' ? 'Today' : 'Trails'}</a>
        <div class="eyebrow">${t.kind === 'daily' ? `Today’s trail · ${esc(fmtDay(t.date))}` : 'Free trail'}</div>
        <button class="icon-btn" data-act="menu" aria-label="Trail options">${ICON.more}</button>
      </div>

      <div class="ends">
        <button class="end from" data-act="about" data-id="${from.id}">
          <span class="eyebrow">From</span><span class="end-t">${esc(from.title)}</span>
        </button>
        <span class="end-arrow" aria-hidden="true">${ICON.arrow}</span>
        <button class="end to" data-act="about" data-id="${to.id}" style="--c:${realmColor(to)}">
          <span class="eyebrow">To</span><span class="end-t">${esc(to.title)}</span>
        </button>
      </div>

      <div class="trail-meta">
        <ol class="crumbs" aria-label="Your route so far">${t.path.map((p, i) => { const n = byName(p); return `<li class="${i === t.path.length - 1 ? 'on' : ''}" style="--c:${realmColor(n)}" title="${esc(p)}"><span class="sr">${esc(p)}</span></li>`; }).join('')}</ol>
        <div class="score"><span><b>${T.steps(t)}</b> step${T.steps(t) === 1 ? '' : 's'}</span><span class="sep"></span><span>par <b>${t.par}</b></span></div>
      </div>

      <article class="card here ${anim}" aria-live="polite">
        <div class="here-top">
          <span class="realm-tag" style="--c:${realmColor(cur)}">${dot(realmColor(cur))}${esc(G.realms[cur.realm].name)}</span>
          ${h ? `<span class="hint ${h.kind}">${esc(h.text)}${showAway && h.away > 0 ? ` · ${h.away} away` : ''}</span>` : ''}
        </div>
        <h1 class="here-t">${esc(cur.title)}</h1>
        ${cur.desc ? `<p class="here-d">${esc(cur.desc)}</p>` : ''}
        <p class="here-lead clamp" data-act="more">${esc(cur.lead)}</p>
        <div class="row gap-s mt-s">
          <a class="btn sm ghost" href="#/read/${slug(cur.title)}?trail=${encodeURIComponent(t.id)}">${ICON.book}Read the article</a>
          <button class="btn sm ghost" data-act="map">${ICON.map}Map</button>
        </div>
      </article>

      <div class="links-head">
        <h2 class="eyebrow">Links from here · ${outs.length}</h2>
        ${outs.length > 8 ? `<label class="filter">${ICON.search}<span class="sr">Filter links</span><input type="search" placeholder="Filter" value="${esc(filter)}" autocomplete="off" enterkeyhint="search"></label>` : ''}
      </div>
      ${outs.length ? '' : `<div class="empty small"><p>This article links to nothing else on the map. Step back to try another way.</p></div>`}
      <ul class="links" role="list">
        ${shown.map((n) => `${groupHead(n)}<li><button class="link ${visited.has(n.title) ? 'visited' : ''} ${n.title === t.to ? 'is-target' : ''}" data-step="${n.id}">
          ${dot(realmColor(n))}
          <span class="link-t"><span class="link-n">${esc(n.title)}</span>${n.desc ? `<span class="link-d">${esc(n.desc)}</span>` : ''}</span>
          ${visited.has(n.title) ? '<span class="tag">visited</span>' : ''}
          ${n.title === t.to ? `<span class="tag target">${ICON.target}</span>` : ICON.next}
        </button></li>`).join('')}
        ${f && !shown.length ? `<li class="muted small pad-s">No links match “${esc(filter)}”.</li>` : ''}
      </ul>

      <div class="play-foot">
        <button class="btn ghost grow" data-act="back" ${t.path.length < 2 ? 'disabled' : ''}>${ICON.undo}Step back <span class="muted">(+1)</span></button>
      </div>
    </div>`;
    const input = main.querySelector('.filter input');
    if (input) {
      input.addEventListener('input', () => {
        filter = input.value;
        const pos = input.selectionStart;
        draw();
        const again = main.querySelector('.filter input');
        again.focus(); again.setSelectionRange(pos, pos);
      });
    }
    // Have the current article ready for when the reader opens it.
    prefetch(cur);
  };

  main.onclick = async (e) => {
    const b = e.target.closest('[data-step],[data-act]');
    if (!b) return;
    if (b.dataset.step) {
      const n = G.nodes[+b.dataset.step];
      const r = T.step(t, n.id);
      filter = '';
      if (r.won) { draw(); return; }
      draw(reducedMotion() ? '' : 'enter');
      window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
      if (r.lit) { sparkle(main.querySelector('.crumbs li.on'), realmColor(n)); }
      return;
    }
    const act = b.dataset.act;
    if (act === 'back') { if (T.back(t)) { draw(reducedMotion() ? '' : 'enter'); } }
    else if (act === 'more') b.classList.toggle('clamp');
    else if (act === 'about') aboutSheet(G.nodes[+b.dataset.id]);
    else if (act === 'map') navigate(`#/map?trail=${encodeURIComponent(t.id)}`);
    else if (act === 'menu') {
      const el = sheet(`<div class="sheet-body"><h2 class="sheet-title">Trail options</h2>
        <div class="seg mt" role="radiogroup" aria-label="Hints">${[['direction', 'Warmer or colder'], ['distance', 'Show distance'], ['off', 'No hints']].map(([v, l]) => `<button role="radio" aria-checked="${store.get().settings.hints === v}" data-hint="${v}">${l}</button>`).join('')}</div>
        <p class="muted small mt-s">Hints compare each article with the one before: are you closer to the target or not?</p>
        <button class="btn danger-ghost full mt" data-give>${ICON.flag}Give up and show a shortest route</button></div>`, { label: 'Trail options' });
      el.addEventListener('click', async (ev) => {
        const hb = ev.target.closest('[data-hint]');
        if (hb) { store.update((s) => { s.settings.hints = hb.dataset.hint; }); closeSheet(); draw(); return; }
        if (ev.target.closest('[data-give]')) {
          closeSheet();
          if (await confirmSheet('Give up this trail?', t.kind === 'daily' ? 'You’ll see a shortest route. Today won’t count towards your streak.' : 'You’ll see a shortest route.', 'Give up', { danger: true })) { T.giveUp(t); draw(); }
        }
      });
    }
  };
  draw();
}

function aboutSheet(n) {
  sheet(`<div class="sheet-body">
    <span class="realm-tag" style="--c:${G.realms[n.realm].color}">${dot(G.realms[n.realm].color)}${esc(G.realms[n.realm].name)}</span>
    <h2 class="sheet-title mt-s">${esc(n.title)}</h2>
    ${n.desc ? `<p class="muted">${esc(n.desc)}</p>` : ''}
    <p class="mt-s">${esc(n.lead)}</p>
    <div class="row gap mt"><button class="btn ghost grow" data-close>Close</button></div></div>`, { label: n.title });
}

function drawDone(main, t) {
  const route = t.path.map(byName);
  const best = shortestPath(byName(t.from).id, byName(t.to).id)?.map((i) => G.nodes[i]) || [];
  const s = T.steps(t);
  const perfect = !t.gaveUp && s <= t.par;
  const title = t.gaveUp ? 'Here’s a shortest route' : perfect ? 'On par. A perfect trail.' : 'Trail complete';
  const sub = t.gaveUp ? `From ${t.from} to ${t.to} in ${t.par} links.` : perfect ? 'You found a shortest way through.' : `You made it in ${s}. The shortest way takes ${t.par}.`;
  const showBest = t.gaveUp || s > t.par;
  const streak = t.kind === 'daily' && !t.gaveUp ? store.streak() : 0;
  main.innerHTML = `
  <div class="wrap play done">
    <div class="page-head head-row">
      <a class="back" href="${t.kind === 'daily' ? '#/' : '#/trails'}">${ICON.back}${t.kind === 'daily' ? 'Today' : 'Trails'}</a>
      <div class="eyebrow">${t.kind === 'daily' ? `Today’s trail · ${esc(fmtDay(t.date))}` : 'Free trail'}</div>
      <span style="width:40px"></span>
    </div>
    <section class="card pad win ${t.gaveUp ? 'gave' : ''}">
      <div class="win-mark" aria-hidden="true">${t.gaveUp ? ICON.flag : ICON.star}</div>
      <h1 class="title sm">${esc(title)}</h1>
      <p class="muted">${esc(sub)}</p>
      ${t.gaveUp ? '' : `<div class="stat-grid mt">
        <div><b>${s}</b><span>steps</span></div><div><b>${t.par}</b><span>par</span></div>
        <div><b>${t.lit.length}</b><span>newly lit</span></div>
        ${t.kind === 'daily' ? `<div><b>${streak}</b><span>day streak</span></div>` : ''}
      </div>`}
    </section>
    ${t.gaveUp ? '' : `<section class="section"><h2 class="eyebrow">Your route${t.back ? ` · ${t.back} step${t.back > 1 ? 's' : ''} back` : ''}</h2>${routeList(route)}</section>`}
    ${showBest ? `<section class="section"><h2 class="eyebrow">${t.gaveUp ? 'Route' : 'A shortest route'}</h2>${routeList(best)}</section>` : ''}
    <div class="row gap mt wrap-row">
      <a class="btn ghost grow" href="#/map?trail=${encodeURIComponent(t.id)}">${ICON.map}See it on the map</a>
      ${t.gaveUp ? '' : `<button class="btn ghost grow" data-share>${ICON.share}Share</button>`}
    </div>
    <a class="btn primary full mt" href="#/trails">${t.kind === 'daily' ? 'Try a free trail' : 'Another trail'}</a>
  </div>`;
  main.onclick = async (e) => {
    if (!e.target.closest('[data-share]')) return;
    const text = `Mindmap${t.kind === 'daily' ? ` · ${fmtDay(t.date)}` : ''}\n${t.from} → ${t.to}\n${s} steps, par ${t.par}\n${route.map((n) => n.title).join(' › ')}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); toast('Copied to the clipboard'); }
    } catch { /* closed the share sheet */ }
  };
  if (!t.gaveUp && !reducedMotion()) setTimeout(() => burst(main.querySelector('.win-mark')), 120);
}

function routeList(nodes) {
  return `<ol class="route">${nodes.map((n, i) => `<li style="--c:${G.realms[n.realm].color}"><a href="#/c/${slug(n.title)}"><span class="route-dot"></span><span><span class="route-n">${esc(n.title)}</span>${i === 0 ? '<span class="tag">start</span>' : i === nodes.length - 1 ? '<span class="tag target">target</span>' : ''}<span class="route-d">${esc(n.desc)}</span></span></a></li>`).join('')}</ol>`;
}

function burst(el) {
  if (!el) return;
  const colors = G.realms.map((r) => r.color);
  for (let k = 0; k < 3; k++) setTimeout(() => sparkle(el, colors[(Math.random() * colors.length) | 0]), k * 140);
}
