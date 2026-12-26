/* Map declutter: one next-step prompt, soft locks, the opening scene card, toasts that wait for the map. Names end in 171a.
   1  One next-step prompt on the map: fx169b's quest pill (#obj72). The header's #hudNext chip and the travel chip #navloc are hidden by CSS
      (both stay in the DOM: X still clicks #hudNext, B still clicks #navloc). The «🧭 Te llevo…» walking toast is dropped; while
      auto-walking, the quest pill's second line says «Te llevo · N pasos · B para». La Campaña's «Día N · Parte N: …»
      toast (the same step again) is dropped; a «Consejo: …» tip riding on it still shows.
   2  Locked places: the dead-grey dim over a locked building is drawn at a soft alpha (fx169b's small padlock stays); the next
      destination gets a gold pin above its roof. Presentation only: nothing unlocks.
   3  The opening with Emily (the .hzi-opt screen) is a centred scene card with her portrait; reply options are Spanish only.
   4  Next-step toasts never show over a full screen (#view): they wait and show when the map is back.
   5  «Más detalles» is gone from the ☰ menu (fx169c's dashboard and La escalera carry the details); HZdetalles162c opens La escalera. */
(function () {
  'use strict';
  if (window.HZ171aok) return;
  const D = document, $i = id => D.getElementById(id);
  const dbg171a = { dropped: 0, queued: 0, flushed: 0, hidden: 0, soft: 0, pins: 0, scene: 0, walk: '' };
  window.HZ171a = dbg171a;
  const inWorld171a = () => typeof mode !== 'undefined' && mode === 'world';
  const dlg171a = () => { try { return typeof dlgOpen !== 'undefined' && !!dlgOpen } catch (_) { return false } };
  const screen171a = () => !inWorld171a() || (D.body && D.body.classList.contains('hz-screen'));

  /* ---------- 1 + 4: toasts ---------- */
  const WALK171a = /^\s*🧭\s*Te llevo/;
  const NEXT171a = /Ahora háblale|Now talk to someone|Siguiente paso|Next step|toca X|Press X|^\s*(?:🗺\uFE0F?\s*)?Día \d+(?: · Parte \d+)?:/i;
  const DAY171a = /^\s*(?:🗺\uFE0F?\s*)?Día \d+(?: · Parte \d+)?:/;
  const Q171a = [];
  window.HZnextToast171a = NEXT171a;
  function wrapToast171a() {
    if (typeof toast !== 'function') return false; if (toast.__171a) return true;
    const t0 = toast;
    const w = function (m) {
      try {
        if (typeof m === 'string') {
          if (WALK171a.test(m)) { dbg171a.dropped++; return }
          /* La Campaña's «🗺 Día N · Parte N: … · 📍 place» walk toast repeats the quest pill: dropped (a «Consejo: …» riding on it still shows) */
          if (DAY171a.test(m)) { const i = m.indexOf('Consejo:'); if (i < 0) { dbg171a.dropped++; return } arguments[0] = m = m.slice(i) }
          if (NEXT171a.test(m) && screen171a()) { if (!Q171a.some(q => q[0] === m)) Q171a.push([].slice.call(arguments)); if (Q171a.length > 2) Q171a.shift(); dbg171a.queued++; return }
        }
      } catch (_) { }
      return t0.apply(this, arguments);
    };
    w.__171a = 1; toast = w; return true;
  }
  /* a next-step toast already on screen when a full screen opens: hide it and show it again on the map */
  let hid171a = [];
  function toastsOverScreen171a() {
    if (screen171a()) {
      for (const e of D.querySelectorAll('.toast,#toast126')) {
        if (e.classList.contains('hs171a') || !e.getClientRects().length) continue;
        const t = (e.innerText || '').trim(); if (!t || !NEXT171a.test(t)) continue;
        e.classList.add('hs171a'); hid171a.push(e); dbg171a.hidden++;
        if (!Q171a.some(q => q[0] === t) && !WALK171a.test(t)) { Q171a.push([t]); if (Q171a.length > 2) Q171a.shift() }
      }
    } else if (hid171a.length) { hid171a.forEach(e => e.classList.remove('hs171a')); hid171a = [] }
  }
  let calm171a = 0;
  function flush171a(t) {
    if (!Q171a.length) { calm171a = 0; return }
    if (screen171a() || dlg171a()) { calm171a = 0; return }
    if (!calm171a) { calm171a = t; return }
    if (t - calm171a < 700) return;
    const a = Q171a.shift(); calm171a = t; dbg171a.flushed++;
    try { toast.apply(window, a) } catch (_) { }
  }

  /* ---------- 1: the quest pill while walking ---------- */
  function walkPill171a() {
    const o = $i('obj72'); if (!o) return;
    const t72 = o.querySelector('.t72'); if (!t72) return;
    let n = -1; try { if (inWorld171a() && typeof autoWalk !== 'undefined' && autoWalk && typeof navPath !== 'undefined' && navPath && navPath.length) n = navPath.length } catch (_) { }
    let s = t72.querySelector('.wk171a');
    if (n < 0) { if (s) s.remove(); o.classList.remove('w171a'); dbg171a.walk = ''; return }
    const g = window.HZPS ? '○' : 'B', key = n + g;
    if (!s) { s = D.createElement('div'); s.className = 'wk171a hz-nogl'; t72.appendChild(s) }
    if (s.dataset.k !== key) {
      s.dataset.k = key;
      s.innerHTML = 'Te llevo · ' + n + (n === 1 ? ' paso' : ' pasos') + ' · <b class="gb171a">' + g + '</b> para<span class="en154"> · Walking there · ' + g + ' stops</span>';
    }
    o.classList.add('w171a'); dbg171a.walk = s.textContent;
  }

  /* ---------- 2: soft locks, a pin on the next destination ---------- */
  const P2D171a = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  const DIM171a = new Set();
  (function () { try { const k = D.createElement('canvas').getContext('2d'); ['rgba(24,14,8,.5)', 'rgba(12,15,23,.55)', 'rgba(12,15,23,.5)'].forEach(c => { k.fillStyle = '#000'; k.fillStyle = c; DIM171a.add(k.fillStyle) }) } catch (_) { } })();
  let inB171a = 0;
  if (P2D171a && !P2D171a.fillRect.__171a) {
    const f0 = P2D171a.fillRect;
    const f = function () {
      if (inB171a && DIM171a.has(this.fillStyle)) { const s0 = this.fillStyle; this.fillStyle = 'rgba(12,15,23,.16)'; try { dbg171a.soft++; return f0.apply(this, arguments) } finally { this.fillStyle = s0 } }
      return f0.apply(this, arguments);
    };
    f.__171a = 1; P2D171a.fillRect = f;
  }
  function goal171a() { try { const g = (window.HZgoal113 && HZgoal113()) || (window.HZgoal112 && HZgoal112()); return g && g.b || null } catch (_) { return null } }
  const SIDE171a = ['spire', 'desk', 'motor', 'orderly', 'hangar', 'bunker'];
  function locked171a(b) { try { if (window.bOpen && !window.bOpen(b)) return true; return SIDE171a.includes(b.id) && !(typeof st !== 'undefined' && st && st.toast) } catch (_) { return false } }
  let gid171a = null, gidT171a = -1e9, tok171a = null;
  function pin171a(g, px, py, W, s) {
    if (!tok171a) { const cs = getComputedStyle(D.documentElement), v = (k, f) => (cs.getPropertyValue(k) || '').trim() || f; tok171a = { gold: v('--gold', '#f0b429'), s0: v('--s0', '#0c0e14') } }
    const r = Math.max(8, Math.min(14, Math.round(3.6 * s))), x = px + W / 2, y = Math.max(r + 6, py - r * 1.4);
    g.save(); g.globalAlpha = 1;
    g.beginPath(); g.moveTo(x - r * .62, y + r * .55); g.lineTo(x + r * .62, y + r * .55); g.lineTo(x, y + r * 1.55); g.closePath(); g.fillStyle = tok171a.gold; g.fill(); g.lineWidth = 2; g.strokeStyle = tok171a.s0; g.stroke();
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = tok171a.gold; g.fill(); g.lineWidth = 2; g.strokeStyle = tok171a.s0; g.stroke();
    g.beginPath(); g.arc(x, y, r * .38, 0, Math.PI * 2); g.fillStyle = tok171a.s0; g.fill();
    g.restore(); dbg171a.pins++; dbg171a.pinB = gid171a;
  }
  function wrapDB171a() {
    if (typeof drawBuilding !== 'function') return false; if (drawBuilding.__171a) return true;
    const d0 = drawBuilding;
    const w = function (b, ox, oy, s) {
      inB171a++;
      try { return d0.apply(this, arguments) } finally {
        inB171a--;
        try {
          const now = performance.now(); if (now - gidT171a > 500) { gidT171a = now; gid171a = goal171a() }
          if (b && gid171a && b.id === gid171a && !(typeof st !== 'undefined' && st && st.nav) && !locked171a(b) && typeof cv !== 'undefined' && cx === cv.getContext('2d')) pin171a(cx, (b.x * T - ox) * s, (b.y * T - oy) * s, b.w * T * s, s);
        } catch (_) { }
      }
    };
    w.__171a = 1; w.__169b = drawBuilding.__169b; drawBuilding = w; return true;
  }

  /* ---------- 3: the opening scene card ---------- */
  function portrait171a() {
    try {
      if (typeof NPCS === 'undefined' || typeof PIXART === 'undefined') return '';
      const n = NPCS.find(x => x.n === 'Emily'); const k = n && 'p_' + n.id;
      if (!k || !PIXART[k]) return ''; if (typeof ok === 'function' && !ok(k)) return '';
      return PIXART[k];
    } catch (_) { return '' }
  }
  function scene171a() {
    const v = $i('view'); if (!v || v.hidden) return;
    const st0 = v.querySelector(':scope > .stack'); if (!st0 || st0.classList.contains('sc171a') || !st0.querySelector('.btn.hzi-opt')) return;
    st0.classList.add('sc171a'); dbg171a.scene++;
    const head = st0.querySelector(':scope > .row');
    if (head) {
      head.classList.add('hd171a');
      const src = portrait171a();
      if (src && !head.querySelector('.pt171a')) { const im = D.createElement('img'); im.className = 'pt171a'; im.alt = ''; im.src = src; head.insertBefore(im, head.firstChild); head.classList.add('hp171a') }
    }
  }

  /* ---------- 3b: the opening hands over to the route, not to a story offer ----------
     The base page's once-a-day El Director offer («¿Empezamos escuchando un cuento?», 9 s after load) used to land while the slower
     opening was still on screen, so it skipped itself. The scene card made the opening quick: the offer now popped up right as the
     player reached the barrio, on top of Emily's «Día 1» line and the route, and A (still pressed for the opening) took the story.
     Right after this session's opening (first 30 s on the map) that one story offer is dropped, as it was before; later days and
     sessions that start on the map are untouched.
     dirOffer is private to the base page (not on window), so the offer's own call site asks HZofferHold171a (fx171a.js anchor). */
  let arrive171a = 0;
  function arrived171a(t) { if (!arrive171a && dbg171a.scene > 0 && inWorld171a() && !dlg171a()) arrive171a = t || performance.now() }
  window.HZofferHold171a = function () {
    try {
      const fresh = dbg171a.scene > 0 && (!arrive171a || performance.now() - arrive171a < 30000);
      if (fresh) { dbg171a.offerHeld = (dbg171a.offerHeld || 0) + 1; return true }
    } catch (_) { }
    return false;
  };

  /* ---------- 5: «Más detalles» off the menu ---------- */
  function detalles171a() {
    if (!window.HZdetalles162c) return false; if (window.HZdetalles162c.__171a) return true;
    const f = function () { try { if (typeof window.HZescalera === 'function') return HZescalera() } catch (_) { } try { openScreen(renderMenu) } catch (_) { } };
    f.__171a = 1; window.HZdetalles162c = f; return true;
  }

  /* ---------- loop ---------- */
  /* the wrappers install once; the menu re-renders, so its «Más detalles» door is dropped whenever it appears */
  let wrapped171a = false;
  const wrap171a = () => { try { wrapped171a = [wrapToast171a(), wrapDB171a(), detalles171a()].every(Boolean) } catch (_) { } };
  function tick171a(t) {
    if (!wrapped171a) wrap171a();
    try { walkPill171a() } catch (_) { }
    try { toastsOverScreen171a(); flush171a(t) } catch (_) { }
    try { scene171a(); arrived171a(t) } catch (_) { }
    try { const b = $i('mdb162c'); if (b) b.remove() } catch (_) { }
    requestAnimationFrame(tick171a);
  }
  wrap171a();
  requestAnimationFrame(tick171a);
  window.HZ171aok = true;
})();
