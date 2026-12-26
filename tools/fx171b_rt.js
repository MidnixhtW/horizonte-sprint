/* Menu next-step card, slate map bubbles, one route goal. Names end in 171b.
   1  ☰ menu: on the Aprender tab the lesson card (#lc169c) is hidden and its step is a sub-line of #cont72 («La escalera · Paso N: …»).
   2  HZbark171b / HZbub171b draw the map's speech bubbles in the dark-slate look (called from the base page's drawing code).
   3  route171b(): where X's route goes (HZflow164's next step → La Campaña's place). While it differs from the scene goal, HZgoal112 /
      HZgoal113 return nothing and HZgoalOff171b() hides the orange arrow; the route target gets a gold pin or a gold edge arrow, and
      the quest pill names it. No chance, nothing leaves the page. */
(function () {
  'use strict';
  if (window.HZ171bok) return;
  const D = document, $i = id => D.getElementById(id);
  const stat171b = { merged: 0, bark: 0, bub: 0, pin: 0, edge: 0, off: 0, route: null };
  window.HZ171b = stat171b;
  const E171b = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let tok171b = null;
  function tok() {
    if (!tok171b) {
      const cs = getComputedStyle(D.documentElement), v = (k, f) => (cs.getPropertyValue(k) || '').trim() || f;
      tok171b = { gold: v('--gold', '#f0b429'), s0: v('--s0', '#0c0e14') };
    }
    return tok171b;
  }
  /* canvas pixels per CSS pixel (text sizes stay >= 12 CSS px) */
  function k171b(cx) { try { const r = cx.canvas.getBoundingClientRect(); return r.width ? cx.canvas.width / r.width : 1 } catch (_) { return 1 } }
  const SLATE171b = 'rgba(28,34,48,.96)', LINE171b = 'rgba(233,237,245,.22)', INK171b = '#e9edf5', INK2171b = '#aab3c5';
  const FONT171b = '"Chakra Petch", system-ui, sans-serif';

  /* ---------- 2: slate speech bubbles ---------- */
  function rr171b(cx, x, y, w, h, r) { cx.beginPath(); if (cx.roundRect) cx.roundRect(x, y, w, h, r); else cx.rect(x, y, w, h) }
  window.HZbark171b = function (cx, n, x, y, s, W, t) {
    const k = k171b(cx), f0 = Math.round(Math.max(12 * k, 2.8 * s)), f1 = Math.round(Math.max(14 * k, 3.6 * s)), f2 = Math.round(Math.max(12 * k, 2.9 * s));
    const name = String((n && (n.n || n.name)) || '').split(' · ')[0], es = String(t && t[0] || ''), en = String(t && t[1] || '');
    cx.textAlign = 'center'; cx.textBaseline = 'alphabetic';
    cx.font = `700 ${f0}px ${FONT171b}`; const w0 = name ? cx.measureText(name).width : 0;
    cx.font = `700 ${f1}px ${FONT171b}`; const w1 = cx.measureText(es).width;
    cx.font = `500 ${f2}px ${FONT171b}`; const w2 = en ? cx.measureText(en).width : 0;
    const pad = Math.round(10 * k), gap = Math.round(4 * k);
    const h = pad * 2 + (name ? f0 + gap : 0) + f1 + (en ? gap + f2 : 0);
    const w = Math.min(W - 16, Math.max(w0, w1, w2) + pad * 2.4);
    const bx = Math.max(8, Math.min(W - 8 - w, x - w / 2)), by = Math.max(8, y - 22 * s - h), tx = Math.max(bx + 12, Math.min(bx + w - 12, x));
    cx.fillStyle = SLATE171b; cx.strokeStyle = LINE171b; cx.lineWidth = Math.max(1, Math.round(k));
    rr171b(cx, bx, by, w, h, Math.round(8 * k)); cx.fill(); cx.stroke();
    const tl = Math.round(6 * k); cx.beginPath(); cx.moveTo(tx - tl, by + h - 1); cx.lineTo(tx, by + h + tl); cx.lineTo(tx + tl, by + h - 1); cx.closePath(); cx.fill();
    let yy = by + pad;
    if (name) { cx.fillStyle = tok().gold; cx.font = `700 ${f0}px ${FONT171b}`; yy += f0; cx.fillText(name, bx + w / 2, yy - Math.round(f0 * .15)); yy += gap }
    cx.fillStyle = INK171b; cx.font = `700 ${f1}px ${FONT171b}`; yy += f1; cx.fillText(es, bx + w / 2, yy - Math.round(f1 * .15));
    if (en) { yy += gap; cx.fillStyle = INK2171b; cx.font = `500 ${f2}px ${FONT171b}`; yy += f2; cx.fillText(en, bx + w / 2, yy - Math.round(f2 * .15)) }
    stat171b.bark++; const lb = stat171b.lastBark;
    if (!lb || lb.name !== name || lb.es !== es || lb.f1 !== f1 / k) stat171b.lastBark = { name, es, f0: f0 / k, f1: f1 / k, f2: f2 / k };
  };
  window.HZbub171b = function (cx, n, x, y, s, text) {
    const k = k171b(cx), f = Math.round(Math.max(14 * k, 4 * s));
    cx.save(); cx.font = `700 ${f}px ${FONT171b}`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    const pad = Math.round(8 * k), w = cx.measureText(text).width + pad * 2, h = f + pad * 1.4;
    cx.fillStyle = SLATE171b; cx.strokeStyle = LINE171b; cx.lineWidth = Math.max(1, Math.round(k));
    rr171b(cx, x - w / 2, y - h, w, h, Math.round(6 * k)); cx.fill(); cx.stroke();
    const tl = Math.round(5 * k); cx.beginPath(); cx.moveTo(x - tl, y - 1); cx.lineTo(x, y + tl); cx.lineTo(x + tl, y - 1); cx.closePath(); cx.fill();
    cx.fillStyle = INK171b; cx.fillText(text, x, y - h / 2 + 1); cx.restore();
    stat171b.bub++; const lu = stat171b.lastBub; if (!lu || lu.text !== text || lu.f !== f / k) stat171b.lastBub = { text, f: f / k };
  };

  /* ---------- 3: one goal, the route's ---------- */
  let rt171b = null, rtT171b = -1e9;
  function route171b() {
    const now = performance.now(); if (now - rtT171b < 300) return rt171b; rtT171b = now; rt171b = null;
    try {
      const F = window.HZflow164; if (!F || typeof F.next !== 'function') return null;
      const nx = F.next(); if (!nx || nx.k !== 'paso') return null;
      if (F.post30 && F.post30()) return null;
      const X = window.HZp122_campana_test; if (!X || typeof X.pending !== 'function' || typeof X.locOf !== 'function') return null;
      const p = X.pending(); if (!p) return null;
      const l = X.locOf(p.n, p.s); if (!l || !(l.npc || l.b)) return null;
      const place = String(l.place || '').replace(/^[^A-Za-zÁÉÍÓÚÑáéíóúñ¿¡]+/, '').trim();
      rt171b = l.npc ? { npc: l.npc, place } : { b: l.b, place };
    } catch (_) { rt171b = null }
    stat171b.route = rt171b; return rt171b;
  }
  let g112raw171b = null;
  function off171b(g) { const r = route171b(); if (!r) return false; if (r.npc) return true; return !!(g && g.b && g.b !== r.b) }
  window.HZgoalOff171b = function () { try { const g = g112raw171b ? g112raw171b() : null; const o = !!g && off171b(g); if (o) stat171b.off++; return o } catch (_) { return false } };
  function wrapGoal171b() {
    const g0 = window.HZgoal112; if (typeof g0 !== 'function' || g0.__171b) return;
    g112raw171b = g0;
    const w = function () { const g = g0.apply(this, arguments); try { if (g && off171b(g)) return null } catch (_) { } return g };
    w.__171b = 1; window.HZgoal112 = w;
  }
  window.HZroute171b = () => route171b();

  /* the gold pin over the route target (or a gold edge arrow when it is off screen) */
  function pinAt171b(g, x, y, r) {
    const T0 = tok();
    g.save(); g.globalAlpha = 1;
    g.beginPath(); g.moveTo(x - r * .62, y + r * .55); g.lineTo(x + r * .62, y + r * .55); g.lineTo(x, y + r * 1.55); g.closePath(); g.fillStyle = T0.gold; g.fill(); g.lineWidth = 2; g.strokeStyle = T0.s0; g.stroke();
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = T0.gold; g.fill(); g.lineWidth = 2; g.strokeStyle = T0.s0; g.stroke();
    g.beginPath(); g.arc(x, y, r * .38, 0, Math.PI * 2); g.fillStyle = T0.s0; g.fill(); g.restore();
  }
  function routeDraw171b(cx, camX, camY, s, t, T) {
    try {
      if (typeof mode !== 'undefined' && mode !== 'world') return;
      if (typeof st !== 'undefined' && st && st.nav) return;
      const r = route171b(); if (!r) return;
      /* the route and the scene goal agree on a building: it is already pinned */
      if (r.b && g112raw171b) { const g = g112raw171b(); if (g && g.b === r.b) return }
      let wx, wy;
      if (r.npc) { const n = typeof NPCS !== 'undefined' && NPCS.find(q => q && q.id === r.npc); if (!n || n.x == null) return; wx = (n.x * T - camX + 8) * s; wy = (n.y * T - camY - 10) * s }
      else { const b = typeof BUILD !== 'undefined' && BUILD.find(q => q.id === r.b); if (!b) return; wx = (b.x * T - camX + b.w * T / 2) * s; wy = (b.y * T - camY) * s - 6 * s }
      const W = cx.canvas.width, H = cx.canvas.height, rad = Math.max(8, Math.min(14, Math.round(3.6 * s)));
      const bob = Math.sin(t / 220) * 1.5 * s;
      if (wx > 0 && wx < W && wy > rad * 2 && wy < H) { pinAt171b(cx, wx, Math.max(rad + 6, wy - rad * 1.6 + bob), rad); stat171b.pin++; return }
      const ang = Math.atan2(wy - H / 2, wx - W / 2), m = 14 * s;
      const ex = Math.max(m, Math.min(W - m, W / 2 + Math.cos(ang) * W)), ey = Math.max(m * 2, Math.min(H - m, H / 2 + Math.sin(ang) * H));
      const T0 = tok(); cx.save(); cx.translate(ex, ey); cx.rotate(ang); cx.fillStyle = T0.gold; cx.strokeStyle = T0.s0; cx.lineWidth = Math.max(1, s / 2);
      /* a notched arrowhead: it reads as pointing at the target at any angle */ cx.beginPath(); cx.moveTo(11 * s, 0); cx.lineTo(-6 * s, -6.5 * s); cx.lineTo(-2 * s, 0); cx.lineTo(-6 * s, 6.5 * s); cx.closePath(); cx.fill(); cx.stroke(); cx.restore(); stat171b.edge++;
      const le = stat171b.lastEdge, rx = Math.round(ex), ry = Math.round(ey), qx = Math.round(wx), qy = Math.round(wy);
      if (!le || le.ex !== rx || le.ey !== ry || le.wx !== qx || le.wy !== qy) stat171b.lastEdge = { ex: rx, ey: ry, wx: qx, wy: qy };
    } catch (_) { }
  }
  function wrapMap171b() {
    const m0 = window.HZmap112; if (typeof m0 !== 'function' || m0.__171b) return;
    const w = function (cx, camX, camY, s, t, T) { const r = m0.apply(this, arguments); routeDraw171b(cx, camX, camY, s, t, T); return r };
    w.__171b = 1; window.HZmap112 = w;
  }
  /* the quest pill names where X takes you */
  function pill171b() {
    const o = $i('obj72'); if (!o) return; const t72 = o.querySelector('.t72'); if (!t72) return;
    const r = route171b(); let e = t72.querySelector('.to171b');
    if (!r || !r.place) { if (e) e.remove(); return }
    const key = (r.npc || r.b) + '|' + r.place;
    if (!e) { e = D.createElement('span'); e.className = 'to171b hz-nogl' }
    const b = t72.querySelector(':scope > b');
    if (b && e.previousElementSibling !== b) b.after(e); else if (!b && !e.isConnected) t72.insertBefore(e, t72.firstChild);
    if (e.dataset.k !== key) { e.dataset.k = key; e.innerHTML = '<i class="pn171b" aria-hidden="true"></i>' + E171b(r.place) + '<span class="en154"> · X takes you here</span>' }
  }

  /* ---------- 1: one next-step card on the ☰ menu ---------- */
  function menu171b() {
    const d = D.querySelector('#m164 .d169c'); if (!d) return;
    const lc = d.querySelector('#lc169c'), ct = D.querySelector('#m164 #cont72'); if (!lc || !ct) return;
    const tab = (window.HZhub169c && HZhub169c.tab && HZhub169c.tab()) || lc.dataset.tab || 'learn';
    let sub = ct.querySelector('.lad171b');
    if (tab !== 'learn') { lc.classList.remove('mg171b'); if (sub) sub.remove(); return }
    if (!lc.classList.contains('mg171b')) { lc.classList.add('mg171b'); stat171b.merged++ }
    const ck = (lc.querySelector('.ck169c') || {}).textContent || '', cn = ((lc.querySelector('.cn169c') || {}).textContent || '').trim();
    const en = ((lc.querySelector(':scope .cx169c > .en154') || {}).textContent || '').trim();
    const m = ck.match(/Próximo paso · (\d+)/);
    const s72 = ((ct.querySelector('.s72') || {}).textContent || '');
    let es, eng;
    if (m) { es = 'La escalera · Paso ' + m[1] + ': ' + cn; eng = en ? 'Ladder step ' + m[1] + ': ' + en : '' }
    else { es = 'La escalera · ' + ck.trim(); eng = '' }
    /* the gold card already names this ladder step (after day 30 / when the flow's step is the ladder's): no repeat */
    if (cn && s72.indexOf(cn) >= 0) { if (sub) sub.remove(); return }
    const key = es + '|' + eng;
    if (!sub) { sub = D.createElement('span'); sub.className = 'lad171b'; ct.appendChild(sub) }
    if (sub.dataset.k !== key) { sub.dataset.k = key; sub.innerHTML = E171b(es) + (eng ? '<span class="en154"> · ' + E171b(eng) + '</span>' : '') }
    /* the hidden card's button never keeps the focus */
    const a = D.activeElement; if (a && a.id === 'ca169c') { try { if (window.PD130pad && PD130pad.setFocus) PD130pad.setFocus(ct); else ct.focus({ preventScroll: true }) } catch (_) { } }
    /* openScreen's late hook focuses #view 60 ms after the screen opens and can take the ring from #cont72; for the first second
       of a fresh menu the ring goes back to #cont72 (later clicks on the screen are left alone) */
    if (!ct.dataset.t171b) ct.dataset.t171b = String(performance.now());
    else if ((!a || a === D.body || a.id === 'view') && performance.now() - +ct.dataset.t171b < 1000) { try { if (window.PD130pad && PD130pad.setFocus) PD130pad.setFocus(ct); else ct.focus({ preventScroll: true }) } catch (_) { } }
  }

  /* A on an Etapa track puts the ring on the lesson card's button (fx169c); while that card is folded in, the ring goes to #cont72 */
  D.addEventListener('click', e => {
    try {
      const t = e.target && e.target.closest && e.target.closest('#m164 [data-et169c]'); if (!t) return;
      setTimeout(() => { try { const lc = $i('lc169c'), ct = D.querySelector('#m164 #cont72'); if (!lc || !ct || !lc.classList.contains('mg171b')) return; const a = D.activeElement; if (!a || a === D.body || a === t || a.id === 'ca169c') { if (window.PD130pad && PD130pad.setFocus) PD130pad.setFocus(ct); else ct.focus({ preventScroll: true }) } } catch (_) { } }, 0);
    } catch (_) { }
  }, true);

  /* ---------- loop ---------- */
  function tick171b() {
    try { wrapGoal171b(); wrapMap171b() } catch (_) { }
    try { pill171b() } catch (_) { }
    try { menu171b() } catch (_) { }
    requestAnimationFrame(tick171b);
  }
  try { wrapGoal171b(); wrapMap171b() } catch (_) { }
  requestAnimationFrame(tick171b);
  window.HZ171bok = true;
})();
