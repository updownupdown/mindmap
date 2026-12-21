// The in-app reader: one Wikipedia article, pruned to its prose, with the links that lead to
// other articles on the map picked out in their realm's colour. During a trail, tapping one of
// those links follows it.
import { G, fromSlug, slug } from './data.js';
import * as T from './trail.js';
import * as store from './store.js';
import { article, credit, wikiUrl } from './wiki.js';
import { esc, ICON, dot, minutes, toast, sparkle, sheet, closeSheet } from './ui.js';
import { navigate } from './main.js';

export function renderReader(main, { slug: s, query }) {
  const n = fromSlug(s);
  if (!n) { main.innerHTML = `<div class="wrap"><div class="empty"><p>That article isn’t on the map.</p><a class="btn ghost mt" href="#/library">Library</a></div></div>`; return; }
  const trail = query.get('trail') ? T.find(query.get('trail')) : null;
  const inTrail = trail && !trail.done && T.here(trail)?.id === n.id;
  const realm = G.realms[n.realm];
  const backHref = inTrail ? `#/play/${encodeURIComponent(trail.id)}` : `#/c/${slug(n.title)}`;
  store.markSeen(n.title);

  main.innerHTML = `
  <div class="reader" style="--c:${realm.color}">
    <div class="read-bar">
      <a class="icon-btn" href="${backHref}" aria-label="Back">${ICON.back}</a>
      <div class="read-bar-t">${esc(n.title)}</div>
      <button class="icon-btn" data-links aria-label="Links to the map in this article" hidden>${ICON.map}</button>
      <div class="read-progress" aria-hidden="true"><i></i></div>
    </div>
    <div class="wrap">
      ${inTrail ? `<div class="trail-banner">${ICON.target}<span>Trail to <b>${esc(trail.to)}</b>. Tap a coloured link to follow it.</span></div>` : ''}
      <header class="read-head">
        <span class="realm-tag">${dot(realm.color)}${esc(realm.name)}</span>
        <h1 class="read-title">${esc(n.title)}</h1>
        ${n.desc ? `<p class="read-desc">${esc(n.desc)}</p>` : ''}
        <p class="read-meta">${minutes(n.words)} min read · ${n.out.length} links to the map</p>
      </header>
      ${n.thumb ? `<img class="read-pic" src="${esc(n.thumb)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}
      <div class="prose" id="body"><p>${esc(n.lead)}</p><div class="skeleton"><i></i><i></i><i></i><i></i></div></div>
      <div id="tail"></div>
    </div>
  </div>`;

  const body = main.querySelector('#body');
  const tail = main.querySelector('#tail');
  const bar = main.querySelector('.read-progress i');
  let marked = !!store.get().read[n.title];

  const onScroll = () => {
    const el = document.documentElement;
    const max = el.scrollHeight - el.clientHeight;
    const p = max > 0 ? Math.min(1, el.scrollTop / max) : 1;
    bar.style.transform = `scaleX(${p})`;
    if (!marked && p > 0.85 && body.dataset.loaded) markRead();
  };
  const markRead = () => {
    if (marked) return;
    marked = true;
    if (store.markRead(n.title)) toast(`${n.title} is now lit on your map`);
    const btn = tail.querySelector('[data-read]');
    if (btn) { btn.outerHTML = `<p class="read-done">${ICON.check}Read</p>`; }
  };
  addEventListener('scroll', onScroll, { passive: true });

  article(n).then((a) => {
    if (!main.isConnected) return;
    body.dataset.loaded = '1';
    const sec = a.sections.map((x) => `<details class="fold"${a.sections.length <= 3 ? ' open' : ''}><summary><span>${esc(x.h)}</span>${x.n ? `<span class="fold-n">${x.n} map link${x.n > 1 ? 's' : ''}</span>` : ''}</summary><div class="fold-body">${x.html}</div></details>`).join('');
    body.innerHTML = `<div class="lead-text">${a.lead}</div>${a.sections.length > 3 ? '<div class="row end-row"><button class="text-btn" data-all>Open all sections</button></div>' : ''}${sec}`;
    // In a trail, the target stands out wherever it is linked, and places already visited fade.
    if (inTrail) {
      const visited = new Set(trail.path);
      body.querySelectorAll('a.cl').forEach((a) => {
        const m = G.nodes[+a.dataset.id];
        if (m.title === trail.to) { a.classList.add('is-target'); a.closest('details')?.setAttribute('open', ''); }
        else if (visited.has(m.title)) a.classList.add('visited');
      });
    }
    main.querySelector('[data-links]').hidden = !body.querySelector('a.cl');
    tail.innerHTML = `
      ${marked ? `<p class="read-done">${ICON.check}Read</p>` : `<button class="btn primary full" data-read>${ICON.check}Mark as read</button>`}
      <p class="credit">${credit(n.title)}</p>
      <a class="btn ghost full mt-s" href="${esc(wikiUrl(n.title))}" target="_blank" rel="noopener">${ICON.external}Open on Wikipedia</a>`;
    onScroll();
  }).catch(() => {
    if (!main.isConnected) return;
    body.querySelector('.skeleton')?.remove();
    body.insertAdjacentHTML('beforeend', `<div class="empty small"><p>${navigator.onLine ? 'Wikipedia didn’t answer just now.' : 'You’re offline, and this article isn’t saved on this device yet.'}</p><button class="btn ghost mt-s" data-retry>Try again</button></div>`);
    tail.innerHTML = `<p class="credit">${credit(n.title)}</p>`;
  });

  const linksSheet = () => {
    const seen = new Map();
    body.querySelectorAll('a.cl').forEach((a) => {
      const id = +a.dataset.id;
      if (seen.has(id)) return;
      const sec = a.closest('details')?.querySelector('summary span')?.textContent || 'Summary';
      seen.set(id, sec);
    });
    let last = '';
    const rows = [...seen.entries()].map(([id, sec]) => {
      const m = G.nodes[id];
      const head = sec !== last ? `<li class="group">${esc(sec)}</li>` : '';
      last = sec;
      const tgt = inTrail && m.title === trail.to;
      const been = inTrail && trail.path.includes(m.title);
      return `${head}<li><button class="li ${tgt ? 'is-target' : ''} ${been ? 'visited' : ''}" data-go="${id}">${dot(G.realms[m.realm].color)}<span class="grow"><span class="li-t">${esc(m.title)}</span><span class="li-d">${esc(m.desc)}</span></span>${tgt ? `<span class="tag target">target</span>` : been ? '<span class="tag">visited</span>' : ''}</button></li>`;
    }).join('');
    const el = sheet(`<div class="sheet-body"><h2 class="sheet-title">Links to the map</h2><p class="muted small">${seen.size} in this article, in reading order.${inTrail ? ' Tap one to follow it.' : ''}</p><ul class="pick-list sheet-links">${rows}</ul></div>`, { label: 'Links to the map' });
    el.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-go]');
      if (!b) return;
      const target = G.nodes[+b.dataset.go];
      closeSheet(true);
      if (inTrail) { T.step(trail, target.id); navigate(`#/play/${encodeURIComponent(trail.id)}`); }
      else navigate(`#/c/${slug(target.title)}`);
    });
  };

  main.onclick = (e) => {
    if (e.target.closest('[data-links]')) { linksSheet(); return; }
    if (e.target.closest('[data-retry]')) { renderReader(main, { slug: s, query }); return; }
    if (e.target.closest('[data-read]')) { markRead(); return; }
    if (e.target.closest('[data-all]')) { const open = !body.querySelector('details.fold:not([open])'); body.querySelectorAll('details.fold').forEach((d) => { d.open = !open; }); e.target.closest('[data-all]').textContent = open ? 'Open all sections' : 'Close all sections'; return; }
    const a = e.target.closest('a.cl');
    if (a && inTrail) {
      e.preventDefault();
      const target = G.nodes[+a.dataset.id];
      const r = T.step(trail, target.id);
      if (r.lit) sparkle(a, G.realms[target.realm].color);
      setTimeout(() => navigate(`#/play/${encodeURIComponent(trail.id)}`), r.lit ? 260 : 0);
    }
  };
  return () => removeEventListener('scroll', onScroll);
}
