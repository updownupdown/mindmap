// The constellation map: every article is a star, grouped by realm. Stars you have met glow,
// stars you have read shine brightest, and the links between lit stars draw your constellations.
import { G, byName, slug } from './data.js';
import * as T from './trail.js';
import * as store from './store.js';
import { esc, ICON, dot, sheet, closeSheet, reducedMotion } from './ui.js';
import { navigate } from './main.js';

const NS = 'http://www.w3.org/2000/svg';
let cam = null; // kept between visits, so the map opens where you left it

export function renderMap(main, { query }) {
  const s = store.get();
  const trail = query.get('trail') ? T.find(query.get('trail')) : null;
  const focusNode = query.get('c') ? byName(decodeURIComponent(query.get('c')).replace(/_/g, ' ')) : null;
  const focusRealm = query.get('realm') ? G.realms.find((r) => r.id === query.get('realm')) : null;
  const lit = G.nodes.filter((n) => s.seen[n.title]).length;
  const read = G.nodes.filter((n) => s.read[n.title]).length;

  main.innerHTML = `
  <div class="mapview">
    <svg class="sky" aria-label="Map of ${G.nodes.length} psychology articles in ${G.realms.length} realms" role="img">
      <defs>
        <radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      </defs>
      <g class="dust" aria-hidden="true"></g>
      <g class="cam"><g class="patches"></g><g class="edges"></g><g class="route"></g><g class="stars"></g><g class="labels"></g></g>
    </svg>
    <div class="map-top">
      <div>
        <div class="eyebrow light">${trail ? (trail.kind === 'daily' ? 'Today’s trail' : 'Trail') : 'Your map'}</div>
        <div class="map-count">${trail ? `${esc(trail.from)} → ${esc(trail.to)}` : `<b>${lit}</b> of ${G.nodes.length} lit · <b>${read}</b> read`}</div>
      </div>
      <div class="map-tools">
        ${trail ? `<a class="map-btn" href="#/play/${encodeURIComponent(trail.id)}" aria-label="Back to the trail">${ICON.back}</a>` : ''}
        <button class="map-btn" data-z="in" aria-label="Zoom in">${ICON.plus}</button>
        <button class="map-btn" data-z="out" aria-label="Zoom out">${ICON.minus}</button>
        <button class="map-btn" data-z="fit" aria-label="Show the whole map">${ICON.locate}</button>
      </div>
    </div>
    <div class="realm-chips" role="toolbar" aria-label="Realms">
      <button class="chip ${focusRealm ? '' : 'on'}" data-realm="">All</button>
      ${G.realms.map((r) => { const k = r.nodes.filter((i) => s.seen[G.nodes[i].title]).length; return `<button class="chip ${focusRealm === r ? 'on' : ''}" data-realm="${r.id}">${dot(r.color)}${esc(r.name)} <span class="chip-n">${k}/${r.nodes.length}</span></button>`; }).join('')}
    </div>
  </div>`;

  const svg = main.querySelector('.sky');
  const g = main.querySelector('.cam');
  const gStars = g.querySelector('.stars'), gEdges = g.querySelector('.edges'), gLabels = g.querySelector('.labels'), gRoute = g.querySelector('.route');
  let W = 0, H = 0;
  let realmSel = focusRealm ? focusRealm.index : -1;
  let selected = focusNode ? focusNode.id : -1;

  // ----- Stars -----
  const route = trail ? trail.path.map(byName).filter(Boolean) : [];
  const onRoute = new Set(route.map((n) => n.id));
  const stars = G.nodes.map((n) => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', n.x); c.setAttribute('cy', n.y);
    const state = s.read[n.title] ? 'read' : s.seen[n.title] ? 'seen' : 'dark';
    c.setAttribute('class', `star ${state}`);
    c.style.setProperty('--c', G.realms[n.realm].color);
    if (state === 'read' && !reducedMotion() && (n.id % 5 === 0)) c.style.animationDelay = `${(n.id * 0.37) % 4}s`;
    gStars.append(c);
    return { n, c, state };
  });
  // Glow behind read stars.
  const glows = stars.filter((x) => x.state === 'read').map((x) => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', x.n.x); c.setAttribute('cy', x.n.y); c.setAttribute('fill', 'url(#glow)'); c.setAttribute('class', 'halo');
    c.style.color = G.realms[x.n.realm].color;
    gStars.prepend(c);
    return c;
  });

  // ----- Constellation lines between lit stars -----
  const isLit = (n) => !!(s.seen[n.title]);
  let edgeHtml = '';
  for (const n of G.nodes) {
    if (!isLit(n)) continue;
    for (const j of n.out) {
      const m = G.nodes[j];
      if (!isLit(m) || (m.out.includes(n.id) && m.id < n.id)) continue;
      edgeHtml += `<line x1="${n.x}" y1="${n.y}" x2="${m.x}" y2="${m.y}" stroke="${G.realms[n.realm].color}" class="${n.realm === m.realm ? 'in' : 'across'}" data-a="${n.id}" data-b="${m.id}" vector-effect="non-scaling-stroke"/>`;
    }
  }
  gEdges.innerHTML = edgeHtml;

  // ----- A trail's route -----
  if (route.length) {
    const to = byName(trail.to), from = byName(trail.from);
    gRoute.innerHTML = `
      ${route.length > 1 ? `<polyline points="${route.map((n) => `${n.x},${n.y}`).join(' ')}" class="route-line" vector-effect="non-scaling-stroke"/>` : ''}
      <circle cx="${from.x}" cy="${from.y}" class="route-end" r="9" vector-effect="non-scaling-stroke"/>
      <circle cx="${to.x}" cy="${to.y}" class="route-target" r="9" vector-effect="non-scaling-stroke"/>`;
  }

  // ----- Soft patches of colour behind each realm -----
  const gPatch = g.querySelector('.patches');
  gPatch.innerHTML = G.realms.map((r) => {
    const rad = Math.max(...r.nodes.map((i) => Math.hypot(G.nodes[i].x - r.cx, G.nodes[i].y - r.cy))) + 18;
    return `<circle cx="${r.cx.toFixed(1)}" cy="${r.cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="url(#patch-${r.index})" data-r="${r.index}"/>`;
  }).join('');
  svg.querySelector('defs').insertAdjacentHTML('beforeend', G.realms.map((r) => `<radialGradient id="patch-${r.index}"><stop offset="0" stop-color="${r.color}" stop-opacity=".16"/><stop offset=".7" stop-color="${r.color}" stop-opacity=".07"/><stop offset="1" stop-color="${r.color}" stop-opacity="0"/></radialGradient>`).join(''));

  // ----- Labels -----
  const realmLabels = G.realms.map((r) => {
    const t = document.createElementNS(NS, 'text');
    t.setAttribute('x', r.cx); t.setAttribute('y', r.cy);
    t.setAttribute('class', 'realm-label');
    t.textContent = r.name;
    gLabels.append(t);
    return t;
  });
  let nodeLabels = [];

  // ----- Camera -----
  const measure = () => { const b = svg.getBoundingClientRect(); W = b.width; H = b.height; };
  measure();
  const whole = () => ({ x0: G.box.x0 - 30, y0: G.box.y0 - 30, x1: G.box.x1 + 30, y1: G.box.y1 + 30 });
  const fitView = (box = whole(), pad = 0.96) => {
    const k = Math.min(W / (box.x1 - box.x0), (H - 150) / (box.y1 - box.y0)) * pad;
    return { k, x: W / 2 - ((box.x0 + box.x1) / 2) * k, y: (H + 30) / 2 - ((box.y0 + box.y1) / 2) * k };
  };
  const boxOf = (ids) => {
    const xs = ids.map((i) => G.nodes[i].x), ys = ids.map((i) => G.nodes[i].y);
    const pad = 40;
    return { x0: Math.min(...xs) - pad, y0: Math.min(...ys) - pad, x1: Math.max(...xs) + pad, y1: Math.max(...ys) + pad };
  };
  let view;
  if (route.length) view = fitView(boxOf([...route.map((n) => n.id), byName(trail.to).id]), 0.85);
  else if (focusNode) { const b = boxOf([focusNode.id, ...focusNode.out]); view = fitView(b, 0.8); }
  else if (focusRealm) view = fitView(boxOf(focusRealm.nodes), 0.9);
  else view = cam && cam.w === W ? { ...cam } : fitView();
  const minK = () => fitView().k * 0.6;
  const maxK = () => fitView().k * 14;

  let raf = 0;
  const apply = () => {
    g.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${view.k})`);
    cam = { ...view, w: W };
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(sizes);
  };
  const base = () => fitView().k;
  function sizes() {
    const k = view.k, zoom = k / base();
    const grow = Math.pow(zoom, 0.55);
    for (const x of stars) {
      const r = (x.state === 'read' ? 4.6 : x.state === 'seen' ? 3.6 : 2.4) * grow / k * (x.n.id === selected ? 1.6 : 1) * (onRoute.has(x.n.id) ? 1.3 : 1);
      x.c.setAttribute('r', r.toFixed(2));
      x.c.classList.toggle('dim', realmSel >= 0 && x.n.realm !== realmSel);
      x.c.classList.toggle('sel', x.n.id === selected);
    }
    glows.forEach((c) => c.setAttribute('r', (18 * grow / k).toFixed(2)));
    for (const c of gPatch.children) c.style.opacity = realmSel >= 0 && +c.dataset.r !== realmSel ? 0.25 : 1;
    // Realm names: largest realms first; a name that would overlap one already placed waits
    // until you zoom in far enough for both to fit.
    const placed = [];
    const order = G.realms.map((r, i) => i).sort((a, b) => (a === realmSel ? -1 : b === realmSel ? 1 : G.realms[b].nodes.length - G.realms[a].nodes.length));
    for (const i of order) {
      const t = realmLabels[i], r = G.realms[i];
      t.setAttribute('font-size', (13.5 / k).toFixed(2));
      const w = r.name.length * 13.5 * 0.56, h = 18;
      // Keep a name on screen when its realm sits at the edge.
      const x = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, r.cx * k + view.x)), y = r.cy * k + view.y;
      t.setAttribute('x', ((x - view.x) / k).toFixed(1));
      const box = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
      const clash = placed.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]);
      if (!clash) placed.push(box);
      t.style.opacity = zoom > 3.2 || clash ? 0 : realmSel >= 0 && i !== realmSel ? 0.25 : 1;
    }
    // Edge styles only change with the selection, not with every frame of a pan or zoom.
    if (edgeKey !== `${selected}/${realmSel}`) {
      edgeKey = `${selected}/${realmSel}`;
      // A selected star shows all its links, lit or not.
      gEdges.querySelectorAll('line.temp').forEach((l) => l.remove());
      if (selected >= 0) {
        const n = G.nodes[selected];
        let h = '';
        for (const j of n.out) {
          const m = G.nodes[j];
          if (isLit(n) && isLit(m)) continue;
          h += `<line x1="${n.x}" y1="${n.y}" x2="${m.x}" y2="${m.y}" stroke="${G.realms[n.realm].color}" class="temp hot" data-a="${n.id}" data-b="${m.id}" vector-effect="non-scaling-stroke"/>`;
        }
        gEdges.insertAdjacentHTML('beforeend', h);
      }
      for (const l of gEdges.children) {
        const a = +l.dataset.a, b = +l.dataset.b;
        l.classList.toggle('hot', a === selected || b === selected);
        l.classList.toggle('dim', realmSel >= 0 && G.nodes[a].realm !== realmSel && G.nodes[b].realm !== realmSel);
      }
    }
    clearTimeout(labelTimer);
    labelTimer = setTimeout(() => drawNodeLabels(zoom), pts.size ? 140 : 0);
  }
  let edgeKey = '', labelTimer = 0;
  function drawNodeLabels(zoom) {
    nodeLabels.forEach((t) => t.remove());
    nodeLabels = [];
    const want = new Set();
    if (selected >= 0) want.add(selected);
    route.forEach((n) => want.add(n.id));
    if (trail) want.add(byName(trail.to).id);
    if (zoom > 2.2) {
      const x0 = -view.x / view.k, y0 = -view.y / view.k, x1 = x0 + W / view.k, y1 = y0 + H / view.k;
      const inView = G.nodes.filter((n) => n.x > x0 && n.x < x1 && n.y > y0 && n.y < y1);
      if (inView.length < 70) inView.forEach((n) => want.add(n.id));
      else inView.filter((n) => s.seen[n.title]).slice(0, 70).forEach((n) => want.add(n.id));
    }
    for (const id of want) {
      const n = G.nodes[id];
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', n.x); t.setAttribute('y', n.y - 7 / view.k * Math.pow(view.k / base(), 0.55));
      t.setAttribute('font-size', (11.5 / view.k).toFixed(2));
      t.setAttribute('class', `node-label ${s.seen[n.title] ? '' : 'faint'} ${id === selected ? 'sel' : ''}`);
      t.textContent = n.title.length > 34 ? n.title.slice(0, 32) + '…' : n.title;
      gLabels.append(t);
      nodeLabels.push(t);
    }
  }
  const clampK = (k) => Math.max(minK(), Math.min(maxK(), k));
  const zoomAt = (px, py, f) => {
    const k = clampK(view.k * f);
    view.x = px - ((px - view.x) * k) / view.k;
    view.y = py - ((py - view.y) * k) / view.k;
    view.k = k;
    apply();
  };
  let anim = 0;
  const flyTo = (to) => {
    cancelAnimationFrame(anim);
    if (reducedMotion()) { view = to; apply(); return; }
    const from = { ...view }, t0 = performance.now(), dur = 420;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      view = { k: from.k + (to.k - from.k) * e, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e };
      apply();
      if (p < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  };

  // Background dust: fixed, decorative.
  const dust = main.querySelector('.dust');
  let dh = '';
  for (let i = 0; i < 90; i++) { const x = (i * 73.7) % 100, y = (i * 41.3 + (i % 7) * 13) % 100; dh += `<circle cx="${x}%" cy="${y}%" r="${(i % 3) * 0.35 + 0.4}"/>`; }
  dust.innerHTML = dh;

  // ----- Input -----
  const pts = new Map();
  let moved = 0, pinch = null;
  const local = (e) => { const b = svg.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  svg.addEventListener('pointerdown', (e) => {
    svg.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, local(e));
    moved = 0;
    cancelAnimationFrame(anim);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), k: view.k, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], x: view.x, y: view.y }; }
  });
  svg.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const prev = pts.get(e.pointerId), cur = local(e);
    pts.set(e.pointerId, cur);
    if (pts.size === 1) {
      view.x += cur[0] - prev[0]; view.y += cur[1] - prev[1];
      moved += Math.abs(cur[0] - prev[0]) + Math.abs(cur[1] - prev[1]);
      apply();
    } else if (pts.size === 2 && pinch) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const k = clampK(pinch.k * (d / pinch.d));
      view.x = mid[0] - ((pinch.mid[0] - pinch.x) * k) / pinch.k;
      view.y = mid[1] - ((pinch.mid[1] - pinch.y) * k) / pinch.k;
      view.k = k;
      moved += 20;
      apply();
    }
  });
  const end = (e) => {
    if (!pts.has(e.pointerId)) return;
    const p = pts.get(e.pointerId);
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 0 && moved < 8 && e.type === 'pointerup') tap(p);
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  svg.addEventListener('wheel', (e) => { e.preventDefault(); const [x, y] = local(e); zoomAt(x, y, Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
  svg.setAttribute('tabindex', '0');
  svg.addEventListener('keydown', (e) => {
    const step = 60;
    const moves = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (moves[e.key]) { view.x += moves[e.key][0]; view.y += moves[e.key][1]; apply(); e.preventDefault(); }
    else if (e.key === '+' || e.key === '=') { zoomAt(W / 2, H / 2, 1.4); e.preventDefault(); }
    else if (e.key === '-') { zoomAt(W / 2, H / 2, 1 / 1.4); e.preventDefault(); }
  });
  svg.addEventListener('dblclick', (e) => { const [x, y] = local(e); zoomAt(x, y, 2); });

  function tap([px, py]) {
    const mx = (px - view.x) / view.k, my = (py - view.y) / view.k;
    let best = -1, bd = Infinity;
    for (const n of G.nodes) {
      const d = (n.x - mx) ** 2 + (n.y - my) ** 2;
      if (d < bd) { bd = d; best = n.id; }
    }
    const radius = 22 / view.k;
    if (best < 0 || bd > radius * radius) { selected = -1; sizes(); return; }
    selected = best;
    sizes();
    nodeSheet(G.nodes[best]);
  }

  main.querySelector('.map-tools').addEventListener('click', (e) => {
    const z = e.target.closest('[data-z]')?.dataset.z;
    if (!z) return;
    if (z === 'fit') { realmSel = -1; markChip(''); flyTo(fitView()); return; }
    zoomAt(W / 2, H / 2, z === 'in' ? 1.6 : 1 / 1.6);
  });
  const markChip = (id) => main.querySelectorAll('.realm-chips .chip').forEach((c) => c.classList.toggle('on', c.dataset.realm === id));
  main.querySelector('.realm-chips').addEventListener('click', (e) => {
    const c = e.target.closest('[data-realm]');
    if (!c) return;
    const r = G.realms.find((x) => x.id === c.dataset.realm);
    realmSel = r ? r.index : -1;
    markChip(c.dataset.realm);
    flyTo(r ? fitView(boxOf(r.nodes), 0.9) : fitView());
  });
  const onResize = () => { const old = W; measure(); if (Math.abs(old - W) > 2) { view = fitView(); } apply(); };
  addEventListener('resize', onResize);

  apply();
  if (focusNode) setTimeout(() => nodeSheet(focusNode), 250);
  return () => { clearTimeout(labelTimer); removeEventListener('resize', onResize); cancelAnimationFrame(anim); cancelAnimationFrame(raf); closeSheet(true); };
}

function nodeSheet(n) {
  const s = store.get();
  const r = G.realms[n.realm];
  const state = s.read[n.title] ? 'Read' : s.seen[n.title] ? 'Lit' : 'Not visited yet';
  const el = sheet(`<div class="sheet-body">
    <div class="row between"><span class="realm-tag">${dot(r.color)}${esc(r.name)}</span><span class="muted small">${state}</span></div>
    <h2 class="sheet-title mt-s">${esc(n.title)}</h2>
    ${n.desc ? `<p class="muted">${esc(n.desc)}</p>` : ''}
    <p class="mt-s clamp-4">${esc(n.lead)}</p>
    <p class="muted small mt-s">${n.out.length} links out · linked from ${n.in.length}</p>
    <div class="row gap mt">
      <a class="btn ghost grow" href="#/c/${slug(n.title)}">Open</a>
      <a class="btn ghost grow" href="#/read/${slug(n.title)}">${ICON.book}Read</a>
      <button class="btn primary grow" data-trail>${ICON.trail}Trail here</button>
    </div></div>`, { label: n.title });
  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-trail]')) {
      const t = T.newFree({ par: 4, to: n.id });
      closeSheet(true);
      if (t) navigate(`#/play/${encodeURIComponent(t.id)}`);
    } else if (e.target.closest('a')) closeSheet(true);
  });
}
