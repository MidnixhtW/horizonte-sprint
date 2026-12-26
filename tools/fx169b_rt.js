/* Map and HUD: unlabelled buildings, one place pill, one header, touch pad off on key/pad input, camera lean.
   1  Buildings carry no stamped text: while drawBuilding runs, its name plates, Etapa roof tags and «Se abre en …» banners are not
      painted (fillText / the plate fills are muted on the real 2D context, sign101 is a no-op); the art, the dim on a locked place and
      the Etapa colour strip stay. A locked place gets one small padlock badge instead.
   2  One floating pill names the place you stand next to (or, with nothing near, the next destination when it is on screen).
   3  The top HUD is one airy header: Nivel + level name + the current escalera step (from HZnivel / HZesc91), the campaign day chip
      and the next-step chip. No FP chip, no inline button badges.
   4  The yellow day card (#obj72) is the top-left quest pill «Siguiente: …» with its X glyph (CSS in fx169b.js).
   5  The Etapa legend leaves the map and sits in the Barrios screen header.
   6  Touch D-pad and A button hide on key / pad input (and under pointer:fine, CSS).
   7  The camera leans a little toward the next destination so the current place and the next one share the screen. */
(function () {
  const D = document, $i = id => D.getElementById(id);
  const inWorld169b = () => typeof mode !== 'undefined' && mode === 'world';
  const dlgUp169b = () => { try { if (typeof dlgOpen !== 'undefined' && dlgOpen) return true; const d = $i('dlg'); return !!(d && !d.hidden && d.getClientRects().length && getComputedStyle(d).display !== 'none') } catch (_) { return false } };
  const stats169b = { hushed: 0, locks: 0, pill: '', pillKind: '', head: '', wraps: 0, cam: [0, 0] };
  window.HZ169b = stats169b;

  /* ---------- tokens for the canvas (CSS custom properties, with fallbacks) ---------- */
  let tok169b = null, tokT169b = 0;
  function tokens169b() {
    const now = performance.now(); if (tok169b && now - tokT169b < 2000) return tok169b; tokT169b = now;
    const cs = getComputedStyle(D.documentElement), g = (k, f) => (cs.getPropertyValue(k) || '').trim() || f;
    tok169b = { glass: g('--glass', 'rgba(15,18,26,.82)'), line2: g('--line2', 'rgba(255,255,255,.16)'), ink: g('--ink', '#e9edf5'), ink2: g('--ink2', '#aab3c5'), s0: g('--s0', '#0c0e14') };
    return tok169b;
  }

  /* ---------- 6. touch controls off on key or pad input ---------- */
  function touchOff169b() { if (D.body && !D.body.classList.contains('kb169b')) { D.body.classList.add('kb169b'); requestAnimationFrame(() => { try { if (inWorld169b() && typeof sizeCanvas === 'function') sizeCanvas() } catch (_) { } }) } }
  addEventListener('keydown', touchOff169b, true);
  addEventListener('gamepadconnected', touchOff169b);
  function padSeen169b() { try { const g = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of g || []) if (p && p.connected) return true } catch (_) { } return false }

  /* ---------- 1. buildings: no stamped labels, a padlock on locked places ---------- */
  const PLATE169b = new Set();
  (function () { try { const k = D.createElement('canvas').getContext('2d'); ['rgba(10,14,30,.85)', 'rgba(14,18,34,.85)', 'rgba(14,18,34,.9)', 'rgba(14,18,34,.78)'].forEach(c => { k.fillStyle = '#000'; k.fillStyle = c; PLATE169b.add(k.fillStyle) }) } catch (_) { } })();
  const P2D169b = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  function hush169b(g) {
    let tag = false; const noop = function () { stats169b.hushed++ };
    g.fillText = noop; g.strokeText = noop;
    g.fillRect = function () { if (PLATE169b.has(this.fillStyle)) { tag = true; stats169b.hushed++; return } return P2D169b.fillRect.apply(this, arguments) };
    g.strokeRect = function () { if (tag) { tag = false; return } return P2D169b.strokeRect.apply(this, arguments) };
    g.fill = function () { if (PLATE169b.has(this.fillStyle)) { stats169b.hushed++; return } return P2D169b.fill.apply(this, arguments) };
  }
  function unhush169b(g) { delete g.fillText; delete g.strokeText; delete g.fillRect; delete g.strokeRect; delete g.fill }
  const SIDE169b = ['spire', 'desk', 'motor', 'orderly', 'hangar', 'bunker'];
  const locked169b = b => { try { if (window.bOpen && !window.bOpen(b)) return true; return SIDE169b.includes(b.id) && !(typeof st !== 'undefined' && st && st.toast) } catch (_) { return false } };
  const RECT169b = new Map();
  function lockBadge169b(g, px, py, W, H, s) {
    const k = tokens169b(), r = Math.max(10, Math.min(18, Math.round(4.2 * s))), x = px + W / 2, y = py + H / 2;
    g.save(); g.globalAlpha = 1;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = k.glass; P2D169b.fill.call(g); g.lineWidth = 1; g.strokeStyle = k.line2; g.stroke();
    const bw = r * .92, bh = r * .66, bx = x - bw / 2, by = y - bh * .18;
    g.beginPath(); g.lineWidth = Math.max(1.5, r * .16); g.strokeStyle = k.ink; g.arc(x, by, bw * .3, Math.PI, 0); g.stroke();
    g.fillStyle = k.ink; P2D169b.fillRect.call(g, Math.round(bx), Math.round(by), Math.round(bw), Math.round(bh));
    g.fillStyle = k.s0; P2D169b.fillRect.call(g, Math.round(x - 1), Math.round(by + bh * .3), 2, Math.max(2, Math.round(bh * .38)));
    g.restore(); stats169b.locks++;
  }
  function wrapDB169b() {
    if (typeof drawBuilding !== 'function' || drawBuilding.__169b) return;
    const d0 = drawBuilding;
    const w = function (b, ox, oy, s) {
      let g = null, sg; try { g = cx; sg = window.HZsign101; hush169b(g); window.HZsign101 = function () { } } catch (_) { g = null }
      try { return d0.apply(this, arguments) } finally {
        if (g) { unhush169b(g); window.HZsign101 = sg }
        try {
          const px = (b.x * T - ox) * s, py = (b.y * T - oy) * s, W = b.w * T * s, H = b.h * T * s;
          const main = typeof cv !== 'undefined' && g === cv.getContext('2d');
          if (main) RECT169b.set(b.id, { b, x: px, y: py, w: W, h: H, t: performance.now() });
          if (g && locked169b(b)) lockBadge169b(g, px, py, W, H, s);
        } catch (_) { }
      }
    };
    w.__169b = 1; drawBuilding = w; stats169b.wraps++;
  }

  /* ---------- 7. the camera leans toward the next destination ---------- */
  const OFF169b = { x: 0, y: 0 };
  function goalB169b() {
    try { const g = (window.HZgoal113 && HZgoal113()) || (window.HZgoal112 && HZgoal112()); if (!g || !g.b || typeof BUILD === 'undefined') return null; return BUILD.find(b => b.id === g.b) || null } catch (_) { return null }
  }
  function wrapCam169b() {
    const c0 = window.camFollow; if (typeof c0 !== 'function' || c0.__169b) return;
    const w = function (tx, ty, t) {
      let ax = 0, ay = 0;
      try {
        const g = goalB169b();
        if (g && typeof VW === 'number' && typeof VH === 'number') {
          const vw = VW * T, vh = VH * T, dx = (g.x + g.w / 2) * T - (tx + vw / 2), dy = (g.y + g.h / 2) * T - (ty + vh / 2);
          if (Math.abs(dx) < vw * 1.5 && Math.abs(dy) < vh * 1.5) { ax = Math.max(-vw * .2, Math.min(vw * .2, dx * .3)); ay = Math.max(-vh * .2, Math.min(vh * .2, dy * .3)) }
        }
      } catch (_) { }
      OFF169b.x += (ax - OFF169b.x) * .04; OFF169b.y += (ay - OFF169b.y) * .04; stats169b.cam = [Math.round(OFF169b.x), Math.round(OFF169b.y)];
      let nx = tx + OFF169b.x, ny = ty + OFF169b.y;
      try { if (typeof MW === 'number' && typeof VW === 'number') { nx = Math.max(0, Math.min(MW * T - VW * T, nx)); ny = Math.max(0, Math.min(MH * T - VH * T, ny)) } } catch (_) { }
      return c0.call(this, nx, ny, t);
    };
    w.__169b = 1; window.camFollow = w;
  }

  /* ---------- 2. one floating place pill ---------- */
  const esc169b = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function pillEl169b() {
    let p = $i('pill169b'); if (p) return p; const st0 = $i('stage'); if (!st0) return null;
    p = D.createElement('div'); p.id = 'pill169b'; p.hidden = true; p.setAttribute('aria-hidden', 'true'); st0.appendChild(p); return p;
  }
  function nearB169b() {
    if (typeof P === 'undefined' || !P) return null; const now = performance.now(); let best = null;
    for (const r of RECT169b.values()) {
      if (now - r.t > 400) continue; const b = r.b;
      const dx = Math.max(b.x - P.x, 0, P.x - (b.x + b.w - 1)), dy = Math.max(b.y - P.y, 0, P.y - (b.y + b.h - 1)), d = Math.max(dx, dy);
      if (d <= 2 && (!best || d < best.d)) best = { r, d };
    }
    return best && best.r;
  }
  let pillKey169b = '', place169b = '';
  function pill169b() {
    const p = pillEl169b(); if (!p) return;
    const off = () => { if (!p.hidden) p.hidden = true; place169b = ''; stats169b.pill = ''; stats169b.pillKind = '' };
    if (!inWorld169b() || dlgUp169b() || D.body.classList.contains('hz-screen')) return off();
    let r = nearB169b(), kind = 'near';
    if (!r) { const g = goalB169b(), gr = g && RECT169b.get(g.id); if (gr && performance.now() - gr.t < 400) { r = gr; kind = 'goal' } }
    if (!r) return off();
    const c = typeof cv !== 'undefined' ? cv : null; if (!c || !c.width) return off();
    const k = c.clientWidth / c.width, cxp = c.offsetLeft + (r.x + r.w / 2) * k, top = c.offsetTop + r.y * k;
    if (cxp < -40 || cxp > c.offsetLeft + c.clientWidth + 40) return off();
    const b = r.b, lk = locked169b(b), en = (window.HZGL && HZGL.title) ? HZGL.title(b.n) : '';
    let note = '';
    if (lk) { try { note = (window.HZlockLabel ? HZlockLabel(b) : '').replace(/^🔒\s*/, '') } catch (_) { } }
    const key = kind + '|' + b.id + '|' + lk + '|' + note;
    if (key !== pillKey169b) {
      pillKey169b = key;
      p.className = 'hz-nogl ' + (lk ? 'lk169b ' : '') + (kind === 'goal' ? 'goal169b' : 'near169b');
      p.innerHTML = '<b class="n169b">' + (kind === 'goal' ? '<i class="dot169b"></i>' : '') + (lk ? '<i class="pl169b" aria-hidden="true"></i>' : '') + esc169b(b.n) + (lk && note ? '<span class="st169b"> · ' + esc169b(note) + '</span>' : '') + '</b>'
        + '<span class="en154 e169b">' + esc169b([en && en !== b.n ? en : '', lk ? 'locked for now' : '', kind === 'goal' ? 'next stop' : ''].filter(Boolean).join(' · ')) + '</span>';
    }
    const place = key + '|' + Math.round(cxp) + '|' + Math.round(top) + '|' + c.clientWidth + '|' + D.body.className + '|' + Math.floor(performance.now() / 500);
    if (place === place169b && !p.hidden) { stats169b.pill = b.id; stats169b.pillKind = kind; return }
    place169b = place;
    if (p.hidden) p.hidden = false;
    const pw = p.offsetWidth || 160, ph = p.offsetHeight || 40, sw = (p.parentElement || c).clientWidth;
    const L = Math.max(pw / 2 + 8, Math.min(sw - pw / 2 - 8, cxp));
    let T0 = top - 8, below = false; if (T0 - ph < 8) { T0 = Math.max(8, top + 8); below = true }
    p.style.left = Math.round(L) + 'px'; p.style.top = Math.round(T0) + 'px'; p.classList.toggle('bl169b', below);
    if (!below) { const pr = p.getBoundingClientRect(), hit = ['obj72', 'navloc'].some(id => { const e = $i(id); if (!e || !e.getClientRects().length) return false; const q = e.getBoundingClientRect(); return pr.left < q.right && pr.right > q.left && pr.top < q.bottom && pr.bottom > q.top });
      if (hit) { p.style.top = Math.round(Math.max(8, top + 8)) + 'px'; p.classList.add('bl169b') } }
    stats169b.pill = b.id; stats169b.pillKind = kind;
  }

  /* ---------- 3. the header: Nivel + level name + escalera step ---------- */
  const LVNAME169b = ['', ['Primeros pasos', 'First steps'], ['Ya te defiendes', 'You get by'], ['Ya conversas', 'You hold a conversation'], ['Hablas con soltura', 'You speak with ease'], ['Como en casa', "Like you're at home"]];
  function stepOf169b() {
    try {
      const E = window.HZesc91; if (!E || typeof E.next !== 'function') return null; const i = E.next(); if (!(i >= 0)) return null;
      const N = typeof window.HZescNames169b === 'function' ? HZescNames169b() : null; const n = N && N[i];
      return { i, es: n ? n[0] : '', en: n ? n[1] : '' };
    } catch (_) { return null }
  }
  function head169b() {
    const hud = D.querySelector('#world .hud'); if (!hud) return;
    let h = $i('nv169b');
    if (!h) { h = D.createElement('button'); h.id = 'nv169b'; h.type = 'button'; h.className = 'nv169b hz-nogl'; h.title = 'La escalera · tu nivel'; h.onclick = () => { try { if (window.HZescalera) HZescalera() } catch (_) { } }; hud.insertBefore(h, hud.firstChild) }
    let v = null; try { v = window.HZnivel ? HZnivel() : null } catch (_) { v = null }
    if (!v || !v.label) { h.hidden = true; return }
    h.hidden = false;
    const L = v.L || Math.ceil((v.n || 1) / 2), nm = v.name ? [v.name, v.nameEn || v.en || ''] : (LVNAME169b[L] || LVNAME169b[1]);
    const sp = stepOf169b();
    const key = v.label + '|' + nm[0] + '|' + (sp ? sp.i + sp.es : '-');
    if (key === stats169b.head) return; stats169b.head = key;
    h.innerHTML = '<span class="lv169b">' + esc169b(v.label) + '</span><span class="col169b"><b>' + esc169b(nm[0]) + '</b><span class="en154">' + esc169b(nm[1]) + '</span></span>'
      + (sp ? '<span class="sep169b" aria-hidden="true"></span><span class="col169b stp169b"><b>Peldaño ' + (sp.i + 1) + (sp.es ? ' · ' + esc169b(sp.es) : '') + '</b><span class="en154">Step ' + (sp.i + 1) + (sp.en ? ': ' + esc169b(sp.en) : '') + '</span></span>' : '');
    h.setAttribute('aria-label', v.label + ', ' + nm[0] + (sp ? ', peldaño ' + (sp.i + 1) + (sp.es ? ', ' + sp.es : '') : '') + '. Abre La escalera.');
  }

  /* ---------- 5. the Etapa legend in the Barrios screen ---------- */
  function legend169b() {
    const v = $i('view'); if (!v || v.hidden || !$i('brBack') || $i('lg169b')) return;
    const src = $i('lvLegend'), h1 = v.querySelector('.stack>.row h1'); if (!h1) return;
    const d = D.createElement('div'); d.id = 'lg169b'; d.className = 'lg169b'; d.setAttribute('aria-label', 'Colores de las Etapas en el mapa');
    if (src) { d.innerHTML = src.innerHTML; d.querySelectorAll('[style]').forEach(e => { if (e.tagName !== 'I') e.removeAttribute('style') }) }
    h1.insertAdjacentElement('afterend', d);
  }

  /* ---------- 6b. the map takes the space the pad and the legend left ---------- */
  function wrapSize169b() {
    if (typeof sizeCanvas !== 'function' || sizeCanvas.__169b) return;
    const s0 = sizeCanvas;
    const w = function () {
      const r = s0.apply(this, arguments);
      try {
        const stg = $i('stage'), b = D.body; if (!stg || !cv || !(b.classList.contains('nopad') || b.classList.contains('deckwide')) || typeof VH !== 'number' || !VH) return r;
        const H = parseFloat(cv.style.height) || 0, avail = Math.floor(innerHeight - stg.getBoundingClientRect().top - 10), tile = H / VH;
        if (H > 0 && tile > 0 && avail - H > 4 && avail - H < tile * 1.5) {
          const k = cv.height / H; cv.style.height = avail + 'px'; cv.height = Math.round(avail * k); VH = Math.ceil(avail / tile); stats169b.grow = avail - H;
        }
      } catch (_) { }
      return r;
    };
    w.__169b = 1; sizeCanvas = w;
  }
  function hudVar169b() {
    try { const h = D.querySelector('#world .hud'); if (!h || !h.getClientRects().length) return; const v = Math.round(h.getBoundingClientRect().bottom) + 12 + 'px';
      if (D.documentElement.style.getPropertyValue('--hud169b') !== v) D.documentElement.style.setProperty('--hud169b', v) } catch (_) { }
  }
  addEventListener('resize', () => { hudVar169b() });

  /* ---------- loop ---------- */
  let last169b = 0, sized169b = false;
  function tick169b(t) {
    try { wrapDB169b(); wrapCam169b(); wrapSize169b() } catch (_) { }
    try { pill169b() } catch (_) { }
    if (t - last169b > 1500) { last169b = t; try { head169b(); hudVar169b() } catch (_) { } try { if (padSeen169b() || (D.body && D.body.dataset.input === 'pad')) touchOff169b() } catch (_) { }
      if (!sized169b && inWorld169b()) { sized169b = true; try { window.HZszK = ''; sizeCanvas() } catch (_) { } } }
    requestAnimationFrame(tick169b);
  }
  requestAnimationFrame(tick169b);
  try { new MutationObserver(() => { try { legend169b() } catch (_) { } }).observe($i('view') || D.body, { childList: true }) } catch (_) { }
  try { wrapDB169b(); wrapCam169b(); wrapSize169b() } catch (_) { }
  window.HZ169bok = true;
})();
