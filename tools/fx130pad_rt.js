/* fx130pad runtime (s130): everything playable on the Steam Deck's own buttons, no touchpad or touchscreen.
   Works with the padrt patches in tools/fx130pad.js (they expose window.PD130pad and call PD130.world from the map branch).
   1 View tap on the map = HUD ring (✚ moves over the top-bar chips, Ⓐ opens, Ⓑ / View leave); View hold = controls help.
   2 Tip card 🎈 (#card116) closes with Ⓐ or Ⓑ on the map; keyboard key names in hints become Deck glyphs in pad mode.
   3 Clickable non-buttons (onclick divs/spans) become ring targets (role=button, tabindex=0); the dotted gloss words
     keep their own L1/R1 stepping (never the ring), with a glyph hint under the line.
   4 The first controller press also wakes the audio and asks for full screen (Deck only; a refusal is ignored).
   All top-level names start with pd130 / PD130. */
(function () {
  'use strict';
  if (typeof window === 'undefined') return;
  if (window.PD130) return;
  const D = typeof document !== 'undefined' ? document : null;
  const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
  const P = () => window.PD130pad || null;
  const gly = k => { try { const p = P(); return p && p.GLY ? p.GLY[k] : ''; } catch (_) { return ''; } };
  const padOn = () => !!(D && D.body && D.body.dataset && D.body.dataset.input === 'pad');
  const inWorld = () => { try { return typeof mode !== 'undefined' && mode === 'world'; } catch (_) { return false; } };
  const dlgUp = () => { try { return typeof dlgOpen !== 'undefined' && !!dlgOpen; } catch (_) { return false; } };

  /* ---------------- pure helpers (tested in tools/fx130pad_test.js) ---------------- */
  /* Spanish back words. «Volver a escuchar» and friends are replays, not back; «Listo…» / «Ya…» never match. */
  const pd130BK = /^\s*(?:[◀←⬅‹]\s*)?(?:volver(?!\s+a\s+(?:escuchar|o[ií]r|intentar|jugar|empezar|probar|preguntar|decir|leer|ver|tirar))|regresar|cerrar|salir|atr[aá]s)(?![a-zA-Z0-9áéíóúñÁÉÍÓÚÑ])/i;

  /* keyboard key names in visible hints -> Deck glyphs (pad mode only). {G} = glyph G. Specific phrases only, so the
     word «Shift» in «Shift over» (a work shift) or a Spanish «E» are never touched. */
  const pd130RULES = [
    [/Shift o RB para correr, E o LB para bailar, J para los tambores\./g, 'Mantén {RB} para correr, {LB} para bailar; los tambores, en {Menu} › 🎈 Para divertirse.'],
    [/Shift or RB runs, E or LB dances, J opens the drums\./g, 'Hold {RB} to run, {LB} dances; the drums are in {Menu} › 🎈 Para divertirse.'],
    [/se cierra sola · closes on its own/g, 'se cierra sola o con {B} · closes on its own or with {B}'],
    [/\b(?:pulsa|presiona|press|hit)\s+(?:Enter|Intro|Return)\b/gi, m => m.replace(/(?:Enter|Intro|Return)$/i, '{A}')],
    [/\b(?:pulsa|presiona|press|hit)\s+(?:Esc|Escape)\b/gi, m => m.replace(/(?:Esc|Escape)$/i, '{B}')],
    [/\b(?:pulsa|presiona|press|hold|mantén)\s+(?:Space|Espacio|the space bar)\b/gi, m => m.replace(/(?:Space|Espacio|the space bar)$/i, '{A}')],
    [/\((?:Enter|Intro)\)/g, '({A})'], [/\((?:Esc|Escape)\)/g, '({B})'],
    [/\bEsc(?= (?:back|closes|to go back|para volver|para cerrar|vuelve|cierra)\b)/g, '{B}'],
    [/\bEnter(?= (?:confirms|to confirm|para confirmar|confirma)\b)/g, '{A}'],
    [/\b(?:Teclas|teclas|Keys|keys) 1 (?:a|to|[–-]) 3\b/g, '{A} {B} {X}'],
    [/\b(?:Teclas|teclas|Keys|keys) 1 (?:a|to|[–-]) 4\b/g, '{A} {B} {X} {Y}'],
    [/\b1[–-]3 \/ a[–-]c\b/g, '{A} {B} {X}'],
    [/\ba\/b\/c\b/g, '{A}/{B}/{X}'],
    [/\bTab(?= (?:para cambiar|to switch|cambia)\b)/g, '{RB}'],
    [/\bShift(?= (?:to run|para correr)\b)/g, '{RB}']
  ];
  const pd130esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* returns null when no rule matches, else the HTML (escaped text with glyph chips) */
  function pd130swap(text, G) {
    let t = String(text), hit = false;
    for (const [rx, to] of pd130RULES) { rx.lastIndex = 0; if (rx.test(t)) { hit = true; rx.lastIndex = 0; t = t.replace(rx, to); } }
    if (!hit) return null;
    return pd130esc(t).replace(/\{(A|B|X|Y|LB|RB|LT|RT|Menu|View|LS|RS|DP)\}/g, (_, k) => (G && G(k)) || k);
  }

  /* View button: tap (< 450 ms) on the open map toggles the HUD ring, hold opens the controls help.
     s = {down, t0, world, done}; returns 'hud', 'help' or null. A press right after the help was open (it closed it) is ignored. */
  const pd130HOLD = 450;
  function pd130view(s, pressed, t, worldCtx, helpRecent) {
    if (pressed && !s.down) { s.down = true; s.t0 = t; s.world = !!worldCtx && !helpRecent; s.done = false; return null; }
    if (pressed && s.down) { if (s.world && !s.done && t - s.t0 >= pd130HOLD) { s.done = true; return 'help'; } return null; }
    if (!pressed && s.down) { s.down = false; const r = s.world && !s.done ? 'hud' : null; s.done = true; return r; }
    return null;
  }

  /* spatial pick among rects (same scoring as padrt's move): r = {x, y} centres; wraps left/right on a row */
  function pd130pick(list, cur, dir) {
    const v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir]; if (!v || !list.length) return null;
    if (!cur) return list[0];
    let best = null, bs = Infinity;
    for (const e of list) { if (e === cur) continue; const dx = e.x - cur.x, dy = e.y - cur.y, along = dx * v[0] + dy * v[1]; if (along <= 2) continue;
      const sc = along + Math.abs(dx * v[1] - dy * v[0]) * 2.2; if (sc < bs) { bs = sc; best = e; } }
    if (best || (dir !== 'left' && dir !== 'right')) return best;
    const others = list.filter(e => e !== cur); if (!others.length) return null;
    return others.reduce((a, b) => (dir === 'right' ? (b.x < a.x ? b : a) : (b.x > a.x ? b : a)));
  }

  const PD130 = window.PD130 = { hudOn: false, ateB: 0, fsTries: 0, _t: { pd130BK, pd130RULES, pd130swap, pd130view, pd130pick, HOLD: pd130HOLD } };
  window.PD130BK = pd130BK;
  if (!D || !D.head || !D.createElement) return;

  /* ---------------- CSS ---------------- */
  const css = D.createElement('style'); css.id = 'pd130css';
  css.textContent = `
#pd130hud{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:996;display:flex;gap:10px;align-items:center;padding:8px 14px;border-radius:8px;background:rgba(18,14,12,.92);border:2px solid #FFD23F;color:#F6EEDF;font:600 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;pointer-events:none;white-space:nowrap}
#pd130hud small{display:block;font-size:12px;font-weight:500;opacity:.8}
.pd130glh{font:600 13px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;opacity:.85;display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:4px 0}
.pd130glh small{font-size:12px;opacity:.8}
body:not([data-input=pad]) .pd130glh{display:none}
body[data-input=pad] [data-pd130b]{cursor:default}
body[data-input=pad] #card116 .x116{font-size:12px}
.pt130 .hz-b{font-size:12px;min-width:1.7em;height:1.7em}
`;
  D.head.appendChild(css);

  /* ---------------- 1. HUD ring ---------------- */
  const HUDX = '#view,#dpad,.hz-help,.hz-chips,#dlg,.o116,#card116,#pd130hud';
  function hudList() {
    const p = P(); if (!p) return [];
    return [...D.querySelectorAll('button,[role=button]')].filter(e => !e.closest(HUDX) && e.id !== 'aBtn' && e.id !== 'cv' && !e.disabled && !e.hidden && p.vis(e));
  }
  function banner(on) {
    let b = D.getElementById('pd130hud');
    if (!on) { if (b) b.remove(); return; }
    if (!b) { b = D.createElement('div'); b.id = 'pd130hud'; b.setAttribute('role', 'status'); D.body.appendChild(b); }
    b.innerHTML = `<span>🎮</span><span>Barra de arriba: ${gly('DP')} elegir · ${gly('A')} abrir · ${gly('B')} salir<small>Top bar: pick, open, leave</small></span>`;
  }
  function hudExit() { if (!PD130.hudOn) return; PD130.hudOn = false; banner(false); try { const p = P(); if (p) p.setFocus(null); } catch (_) {} }
  function hudEnter() {
    if (!inWorld() || dlgUp()) return false;
    const L = hudList(); if (!L.length) return false;
    PD130.hudOn = true; banner(true);
    const first = L.find(e => e.id === 'ai118chip') || L.find(e => e.id === 'cp124chip') || L[0];
    try { P().setFocus(first); } catch (_) {}
    return true;
  }
  let hudRep = 0;
  /* called by padrt's map branch every frame (patched in by fx130pad.js); true = the frame is handled here */
  PD130.world = function (down, dir, lastDir, t, stopWalk) {
    if (!PD130.hudOn) return false;
    const p = P(); if (!p || !inWorld() || dlgUp()) { hudExit(); return false; }
    try { stopWalk(); } catch (_) {}
    const L = hudList(); if (!L.length) { hudExit(); return false; }
    /* a button that has its own map job leaves the ring and does that job in the same frame */
    if ([2, 3, 6, 7, 9, 10].some(i => down(i))) { hudExit(); return false; }
    let f = p.focusEl; if (!f || L.indexOf(f) < 0) { f = L.find(e => e.id === 'ai118chip') || L[0]; p.setFocus(f); }
    if (dir && (dir !== lastDir || t > hudRep)) {
      hudRep = t + (dir !== lastDir ? 380 : 150);
      const pts = L.map(e => { const r = e.getBoundingClientRect(); return { e, x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      const cur = pts.find(q => q.e === f), nx = pd130pick(pts, cur, dir); if (nx) p.setFocus(nx.e);
    }
    if (down(0)) { const el = p.focusEl; hudExit(); if (el) try { el.click(); } catch (_) {} return true; }
    if (down(1)) { PD130.ateB = now(); hudExit(); return true; }
    return true;
  };

  /* ---------------- own loop: View tap/hold, tip card, first-press audio + full screen ---------------- */
  const vs = { down: false, t0: 0, world: false, done: true };
  let prevB = [], helpAt = -1e9, lastWake = -1e9;
  function full130() {
    try {
      if (D.fullscreenElement || !D.documentElement.requestFullscreen || PD130.fsTries >= 4) return;
      const UA = navigator.userAgent || '';
      const deck = window.HZDECK || /Steam ?Deck|SteamOS/i.test(UA) || (/Linux/i.test(navigator.platform || UA) && screen.width === 1280 && screen.height === 800);
      if (!deck) return;
      PD130.fsTries++;
      const p = D.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {});
    } catch (_) {}
  }
  function wake130() {
    try { if (typeof wake64 === 'function') wake64(); else if (typeof sndWake === 'function') sndWake(); } catch (_) {}
    try { if (typeof actx !== 'undefined' && actx && actx.state === 'suspended') { const r = actx.resume(); r && r.catch && r.catch(() => {}); } } catch (_) {}
    try { if (D.getElementById('sound64') && typeof unlock64 === 'function') unlock64(); } catch (_) {}
  }
  function loop() {
    try { step(now()); } catch (e) { if (!window.PD130err) window.PD130err = String(e && e.stack || e); }
    requestAnimationFrame(loop);
  }
  function step(t) {
    if (D.querySelector('.hz-help')) helpAt = t;
    const pad = window.HZpadM;
    if (!pad || !pad.buttons) { prevB = []; return; }
    const pr = i => !!(pad.buttons[i] && (pad.buttons[i].pressed || pad.buttons[i].value > .5));
    const cur = pad.buttons.map((_, i) => pr(i)), dn = i => cur[i] && !prevB[i];
    if (cur.some((v, i) => v && !prevB[i])) {
      if (t - lastWake > 800) { lastWake = t; wake130(); }
      full130();
    }
    /* View */
    const p = P();
    const worldCtx = !!p && inWorld() && !dlgUp() && !p.menuMode();
    const act = pd130view(vs, cur[8], t, worldCtx || PD130.hudOn, t - helpAt < 250);
    if (act === 'help') { hudExit(); try { p && p.openHelp(); } catch (_) {} }
    else if (act === 'hud') { if (PD130.hudOn) hudExit(); else hudEnter(); }
    /* tip card on the map: Ⓐ or Ⓑ closes it (Ⓐ still talks; Ⓑ does not also stop the gold trail) */
    if (inWorld() && (dn(0) || dn(1))) { const c = D.getElementById('card116'); if (c) { c.remove(); if (dn(1)) PD130.ateB = t; } }
    if (PD130.hudOn && (!inWorld() || dlgUp())) hudExit();
    prevB = cur;
  }
  requestAnimationFrame(loop);

  /* ---------------- 2 + 3: hint glyphs, ring targets, gloss hint (pad mode, debounced) ---------------- */
  const SKIP = '.pt130,.hz-pt,.opt,.q,#dlgTxt,script,style,textarea,input,.hz-chips,.hz-help,#pd130hud';
  let lastSet = '';
  function decorate() {
    if (!padOn() || !D.body) return;
    const set = (D.body.dataset.pad77 || '') + (window.HZDECK ? 'd' : '');
    if (set !== lastSet) { undecorate(); lastSet = set; }
    const w = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT), hits = []; let n;
    while ((n = w.nextNode())) { const v = n.nodeValue; if (!v || v.length < 3 || v.length > 600) continue; const pe = n.parentElement; if (!pe || pe.closest(SKIP)) continue;
      const h = pd130swap(v, gly); if (h !== null) hits.push([n, h]); }
    for (const [tn, h] of hits) { const s = D.createElement('span'); s.className = 'pt130'; s.dataset.kb = tn.nodeValue; s.innerHTML = h; tn.replaceWith(s); }
    ringTargets(); glossHint();
  }
  function undecorate() {
    D.querySelectorAll('.pt130').forEach(s => s.replaceWith(D.createTextNode(s.dataset.kb || '')));
    D.querySelectorAll('.pd130glh').forEach(e => e.remove());
  }
  /* non-button elements with an onclick handler: the ring can land on them and Ⓐ clicks them */
  const NOTRING = 'button,a,input,select,textarea,summary,.gl48,#dlg,#dlgEn,#card116,#cv,.hz-chips,.hz-help,#dpad,.o116>.p116';
  function ringTargets() {
    const all = D.body.getElementsByTagName('*'); const vw = innerWidth * innerHeight;
    for (let i = 0; i < all.length && i < 8000; i++) {
      const e = all[i]; if (typeof e.onclick !== 'function' || e.hasAttribute('data-pd130b') || e.hasAttribute('role') || e.hasAttribute('tabindex')) continue;
      if (e.matches(NOTRING) || e.closest(NOTRING)) continue;
      if (e.querySelector('button,[role=button],a[href]')) continue;
      /* s147: a clickable box with nothing in it (no words, no picture) is not a stop; it drew an empty gold hairline box */
      if (!(e.textContent || '').trim() && !e.querySelector('img,svg,canvas,i,picture') && getComputedStyle(e).backgroundImage === 'none') continue;
      const r = e.getBoundingClientRect(); if (r.width * r.height > vw * .6) continue;   /* backdrops */
      e.setAttribute('role', 'button'); e.setAttribute('tabindex', '0'); e.setAttribute('data-pd130b', '1');
    }
  }
  /* Conversación lines with dotted words: L1 / R1 step through them (section 50), shown under the line */
  function glossHint() {
    const v = D.getElementById('view'); if (!v || inWorld()) return;
    const ws = [...v.querySelectorAll('.gl48')].filter(e => e.offsetParent); const old = v.querySelector('.pd130glh');
    if (!ws.length) { if (old) old.remove(); return; }
    if (old) return;
    const q = ws[0].closest('.q') || ws[0].parentElement; if (!q) return;
    const d = D.createElement('div'); d.className = 'pd130glh'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = `${gly('LB')} ${gly('RB')} palabras con puntos <small>· step through the dotted words</small>`;
    q.insertAdjacentElement('afterend', d);
  }
  let dq = 0;
  const kick = () => { if (dq || !padOn()) return; dq = setTimeout(() => { dq = 0; try { decorate(); } catch (e) { if (!window.PD130err) window.PD130err = String(e && e.stack || e); } }, 120); };
  try { new MutationObserver(kick).observe(D.body || D.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['data-input', 'data-pad77'] }); } catch (_) {}
  let wasPad = false;
  setInterval(() => { const on = padOn(); if (on && !wasPad) kick(); if (!on && wasPad) { try { undecorate(); hudExit(); } catch (_) {} } wasPad = on; }, 300);
  /* the ring follows focus a screen sets in code (e.g. «▶ Seguir» after an answer), so Ⓐ presses what the screen chose */
  /* Deck readability: HUD button sub-lines (ui96 sets them to 10 px) up to the 12 px floor at 1280x800 */
  try { const st130 = D.createElement('style'); st130.textContent = 'html body:not(#z130) #world .hud #hudNext.btn > .hz-gl, html body:not(#z130) #world .hud #hudOrd.btn > .hz-gl, html body:not(#z130) #world .hud .btn > .hz-gl{font-size:12px!important}'; D.head.appendChild(st130); } catch (_) {}
  /* returns true when done (adopted or not adoptable), false to retry next frame (e.g. still fading in) */
  function pd130adopt(t) {
    try {
      const p = window.PD130pad;
      if (!p || !padOn() || PD130.hudOn || !t || t === p.focusEl || t === D.body) return true;
      if (!(t.matches && t.matches('button,[role=button],a[href],summary,select,input[type=checkbox]'))) return true;
      if (t.disabled || !t.isConnected || !t.getClientRects().length || t.closest('#dpad,.hz-help')) return true;
      /* s145: a scene end card / the stop card focuses its own secondary button (Libreta, Dilo de memoria, a 🔊 replay) from code.
         Never adopt that: the ring goes to the primary continue button (gold one, else the first plain one, else Volver al barrio),
         also when the Libreta closes and the card draws again. A button the player moved to with the D-pad is p.focusEl and returns above. */
      if (t.matches && t.matches('#lb108,#dl117,#nb48,[data-inf],#stop114 [data-k=hear]')) {
        const root = t.closest('#view,#stop114');
        if (root) {
          const sec = e => e.matches('#lb108,#dl117,#nb48,[data-inf],[data-k=hear]');
          const bs = [...root.querySelectorAll('button')].filter(e => e !== t && !e.disabled && !sec(e) && e.getClientRects().length);
          const pri = bs.find(e => /gold/.test(e.className)) || bs.find(e => !p.isBack(e)) || bs.find(e => e.hasAttribute('data-back')) || bs[0];
          if (pri) { if (!p.vis(pri)) pri.scrollIntoView({ block: 'nearest' }); if (p.vis(pri)) { p.setFocus(pri); return true; } return false; }
        }
      }
      /* a button the screen chose may sit below the fold at 1280x800: bring it into view first, or the pad layer drops it */
      if (!p.vis(t)) t.scrollIntoView({ block: 'nearest' });
      if (p.vis(t)) { p.setFocus(t); return true; }
      return false;
    } catch (_) { return true; }
  }
  /* focus events don't fire while the window itself is unfocused, so watch activeElement each frame,
     and keep trying for up to 0.8 s while a freshly rendered screen settles */
  let pd130ae = null, pd130until = 0;
  (function pd130aeLoop() {
    try {
      const ae = D.activeElement, t = now();
      if (ae !== pd130ae) { pd130ae = ae; pd130until = t + 800; }
      if (pd130until && t < pd130until) { if (pd130adopt(ae)) pd130until = 0; } else pd130until = 0;
    } catch (_) {}
    requestAnimationFrame(pd130aeLoop);
  })();
  window.PD130.decorate = decorate; window.PD130.hudList = hudList; window.PD130.hudEnter = hudEnter; window.PD130.hudExit = hudExit;
  window.PD130.state = () => ({ hudOn: PD130.hudOn, view: Object.assign({}, vs), fsTries: PD130.fsTries, fullscreen: !!D.fullscreenElement, swapped: D.querySelectorAll('.pt130').length, ring: D.querySelectorAll('[data-pd130b]').length, err: window.PD130err || null });
})();
/* s138: every new quiz round (scene bosses, #sr122 conversation bosses, tz quiz) puts the pad ring on its first option; before, it stayed on last round's spot */
(function () {
  if (typeof window === 'undefined' || window.PD130rd138) return; window.PD130rd138 = 1;
  let sig138 = '', q138 = 0;
  const SEL138 = 'button[data-co],button[data-c48],button[data-sr],button[data-sk]';
  function chk138() {
    q138 = 0;
    try {
      const p = window.PD130pad, v = document.getElementById('view'); if (!p || p.inputMode !== 'pad' || !v || v.hidden) return;
      const o = [...v.querySelectorAll(SEL138)].filter(b => b.getClientRects().length && !b.disabled);
      const s = o.map(b => (b.textContent || '').slice(0, 40)).join('|'); if (s === sig138) return; sig138 = s;
      if (!o.length || v.querySelector('button.ok,button.no,button.ok78,button.no78')) return;
      p.setFocus(o[0]);
    } catch (_) {}
  }
  try { new MutationObserver(() => { if (!q138) q138 = setTimeout(chk138, 60); }).observe(document.body, { childList: true, subtree: true }); } catch (_) {}
})();
