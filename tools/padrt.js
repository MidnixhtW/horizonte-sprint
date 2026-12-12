
/* ================= XBOX / GAMEPAD SUPPORT =================
   The game watches which input you used last. Touch the controller and every hint switches to Xbox buttons;
   touch the keyboard, mouse or screen and it switches back.
   World:  L-stick/D-pad walk · A talk/enter · B skip dialogue · X Next move · Y Mandados · LB Power Drill · RB Warp · Menu · View = controls help
   Menus:  D-pad/L-stick move the gold ring · A press · B back · LB/RB switch tabs · LT/RT page up/down · R-stick scroll
   Battle: A/B/X/Y answer the matching option · D-pad reaches bets and items · LB Pista · RB Truco · LT Tinto · RT Xolo · View Run
           Strike bar: any face button or RT · Result: A next. Rumble on right and wrong answers. */
(() => {
  const css = document.createElement('style');
  css.textContent = `
.hz-pf{outline:3px solid #FFC93C!important;outline-offset:2px;box-shadow:0 0 0 6px rgba(255,201,60,.25)!important}
.hz-b{display:inline-flex;align-items:center;justify-content:center;min-width:1.55em;height:1.55em;padding:0 .32em;border-radius:999px;font:700 .78em/1 system-ui,-apple-system,"Segoe UI",sans-serif;color:#fff;background:#3A3F4B;border:1.5px solid rgba(255,255,255,.55);vertical-align:middle;box-sizing:border-box;letter-spacing:0;text-transform:none;white-space:nowrap}
.hz-b.a{background:#107C10}.hz-b.b{background:#C42B1C}.hz-b.x{background:#0067C0}.hz-b.y{background:#D4A800;color:#111}
.hz-b.sh{border-radius:6px;background:#2B2F38}
.hz-chips{position:fixed;inset:0;pointer-events:none;z-index:99990}
.hz-chip{position:fixed;transform:translate(-62%,-62%);font-size:15px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}
.hz-chip.hud145{transform:translate(0,-50%)}
.hz-legend{display:none;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:center;font:600 12px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ink,#eee);max-width:190px}
.hz-legend span{display:inline-flex;gap:4px;align-items:center;white-space:nowrap}
body[data-input=pad] #dpad{display:none!important}
body[data-input=pad] .wrap{padding-left:max(16px,3vw,env(safe-area-inset-left,0px));padding-right:max(16px,3vw,env(safe-area-inset-right,0px));padding-bottom:max(24px,3vh)}
body[data-input=pad] .btn,body[data-input=pad] .opt,body[data-input=pad] [role=tab]{min-height:44px}
body[data-input=pad] :focus-visible{outline:3px solid #FFC93C;outline-offset:2px}
body[data-input=pad] .hz-legend{display:flex}
body[data-input=pad] #aBtn.abtn{background:radial-gradient(circle at 35% 30%,#5BD45B,#107C10 60%,#0A4F0A)!important;box-shadow:0 6px 0 #063806,0 8px 20px rgba(16,124,16,.45)!important}
body[data-input=pad] .orbopt .orb{font-weight:700}
.hz-help{position:fixed;inset:0;z-index:99995;background:rgba(4,8,20,.82);display:flex;align-items:center;justify-content:center;padding:16px}
.hz-help .card{background:#141A2E;border:3px solid #FFC93C;border-radius:10px;padding:16px 18px;max-width:560px;width:100%;max-height:90vh;overflow:auto;color:#F3F4F8;font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
.hz-help h3{margin:0 0 4px;font-size:16px;color:#FFC93C}.hz-help h4{margin:12px 0 4px;font-size:13px;color:#9FB4FF;text-transform:uppercase;letter-spacing:.06em}
.hz-help table{border-collapse:collapse;width:100%}.hz-help td{padding:3px 6px;vertical-align:middle}.hz-help td:first-child{white-space:nowrap;width:1%}
`;
  document.head.appendChild(css);

  /* ---------- input mode ---------- */
  let inputMode = 'kb', padOn = false, lastPad = null;
  const B = (t, c) => `<span class="hz-b ${c || ''}">${t}</span>`;
  const GLY = { A: B('A', 'a'), B: B('B', 'b'), X: B('X', 'x'), Y: B('Y', 'y'), LB: B('LB', 'sh'), RB: B('RB', 'sh'), LT: B('LT', 'sh'), RT: B('RT', 'sh'), Menu: B('☰', 'sh'), View: B('View', 'sh'), LS: B('L', ''), RS: B('R', ''), DP: B('✚', '') };
  function setMode(m) {
    if (m === inputMode) return; inputMode = m; document.body.dataset.input = m;
    if (m === 'kb') { setFocus(null); undecorate(); chips.innerHTML = ''; closeHelp(); }
    else decorate();
  }
  addEventListener('keydown', e => { if (e.isTrusted) setMode('kb'); }, true);
  addEventListener('pointerdown', e => { if (e.isTrusted) setMode('kb'); }, true);
  addEventListener('touchstart', e => { if (e.isTrusted) setMode('kb'); }, { capture: true, passive: true });
  let mAcc = 0; addEventListener('mousemove', e => { if (!e.isTrusted || inputMode === 'kb') return; mAcc += Math.abs(e.movementX) + Math.abs(e.movementY); if (mAcc > 40) { mAcc = 0; setMode('kb'); } }, true);

  /* ---------- hint text: "Tap" becomes "Press A on" while the controller is active ---------- */
  const HINT = /\bTap\b|\bthen tap\b|Walk with the arrows|Use the arrow pad to walk/;
  const NOHINT = '.q,.opt,.opts,#dlg,.hz-pt,.hz-chips,.hz-help,.hz-gl,script,style,textarea,input';
  const escH = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function padText(t) {
    return escH(t).replace(/\bTap Retreat again\b/g, 'Press {View} again').replace(/\bTap when\b/g, 'Press {A} when').replace(/\bthen tap\b/g, 'then press {A} on').replace(/\bTap\b/g, 'Press {A} on')
      .replace(/Walk with the arrows/g, 'Walk with the left stick').replace(/Use the arrow pad to walk/g, 'Use the left stick to walk')
      .replace(/\{A\}/g, GLY.A).replace(/\{View\}/g, GLY.View);
  }
  let busy = false;
  function decorate() {
    if (inputMode !== 'pad' || busy) return; busy = true;
    try {
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), hits = []; let n;
      while ((n = w.nextNode())) { const p = n.parentElement; if (p && HINT.test(n.nodeValue) && !p.closest(NOHINT)) hits.push(n); }
      for (const t of hits) { const s = document.createElement('span'); s.className = 'hz-pt'; s.dataset.kb = t.nodeValue; s.innerHTML = padText(t.nodeValue); t.replaceWith(s); }
      /* battle options: A B X Y instead of A B C D, so the badge matches the face button that answers it */
      document.querySelectorAll('.opt.orbopt').forEach(o => { const orb = o.querySelector('.orb'), k = +o.dataset.k; if (orb && !orb.dataset.kb && k >= 0 && k < 4) { orb.dataset.kb = orb.textContent; orb.textContent = 'ABXY'[k]; } });
      if (!document.querySelector('.hz-legend')) { const d = document.getElementById('dpad'); if (d) { const L = document.createElement('div'); L.className = 'hz-legend';
        L.innerHTML = `<span>${GLY.LS} Walk</span><span>${GLY.A} Talk</span><span>${GLY.LB} Drill</span><span>${GLY.View} Controls</span>`; d.parentNode.insertBefore(L, d); } }
    } finally { busy = false; }
  }
  function undecorate() {
    busy = true;
    try {
      document.querySelectorAll('.hz-pt').forEach(s => s.replaceWith(document.createTextNode(s.dataset.kb)));
      document.querySelectorAll('.orb[data-kb]').forEach(o => { o.textContent = o.dataset.kb; delete o.dataset.kb; });
    } finally { busy = false; }
  }
  let dq = false;
  const mo = new MutationObserver(() => { if (inputMode !== 'pad' || busy || dq) return; dq = true; queueMicrotask(() => { dq = false; decorate(); }); });
  const watch = () => mo.observe(document.body, { childList: true, subtree: true, characterData: true }); if (document.body) watch(); else addEventListener('DOMContentLoaded', watch);

  /* ---------- floating button chips next to the controls they trigger ---------- */
  const chips = document.createElement('div'); chips.className = 'hz-chips'; chips.setAttribute('aria-hidden', 'true');
  const mount = () => document.body.appendChild(chips); if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);
  let chipKey = '';
  function drawChips(list) {
    const pos = list.map(([el, g]) => { const r = el.getBoundingClientRect(), hud = !!(el.closest && el.closest('#world .hud')); /* s145: a HUD chip sits in its own slot inside the pill (fx145ui pads the pill), never over the label */ return hud ? [Math.round(r.left) + 4, Math.round(r.top + r.height / 2), g, 1] : [Math.round(r.left), Math.round(r.top), g]; });
    const key = pos.map(p => p.join(',')).join('|'); if (key === chipKey) return; chipKey = key;
    chips.innerHTML = pos.map(([x, y, g, h]) => `<div class="hz-chip${h ? ' hud145' : ''}" style="left:${x}px;top:${y}px">${GLY[g]}</div>`).join('');
  }

  /* ---------- helpers ---------- */
  /* s145: a mashed second A / face button right after a new question renders can't answer blindly (150 ms) */
  const OPT145 = '.opt,[data-sk],[data-co],[data-c48],[data-sr]'; let q145 = 0;
  const fresh145 = () => performance.now() - q145 < 150;
  window.PD145fresh = fresh145; window.PD145opt = OPT145;
  /* menu quizzes: the pad answers with a synthetic el.click(); drop that click inside the window (real mouse clicks are trusted and pass) */
  document.addEventListener('click', e => { if (!e.isTrusted && fresh145() && e.target && e.target.closest && e.target.closest(OPT145)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  try { new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && ((n.matches && n.matches(OPT145)) || (n.querySelector && n.querySelector(OPT145)))) { q145 = performance.now(); return; } }).observe(document.documentElement, { childList: true, subtree: true }); } catch (_) {}
  let focusEl = null, prev = {}, lastDir = null, repeatAt = 0, worldDir = null, focusQ = null, runArm = 0, scrollT = 0;
  const vis = el => { if (!el || !document.contains(el)) return false; const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) return false;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || el.disabled) return false;
    const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + Math.min(r.height / 2, 20)));
    const top = document.elementFromPoint(x, y); return !!top && (top === el || el.contains(top) || top.contains(el) || !!top.closest('.hz-chips')); };
  const inBattle = () => typeof battle !== 'undefined' && battle && typeof mode !== 'undefined' && mode === 'battle';
  const qPhase = () => inBattle() && battle.phase === 'q';
  const curQ = () => inBattle() && battle.queue ? battle.queue[battle.i] : null;
  const cands = () => [...document.querySelectorAll('button,[role=button],a[href],summary,input[type=checkbox],select')]
    .filter(e => !e.closest('#dpad,.hz-help') && e.id !== 'aBtn' && !(qPhase() && e.classList.contains('opt')) && vis(e));
  const overlayUp = () => { const cv = document.getElementById('cv'); if (!cv) return true; const r = cv.getBoundingClientRect(); if (r.width < 4) return true;
    const cy = Math.max(r.top + 8, Math.min(r.top + r.height / 2, innerHeight - 8)), top = document.elementFromPoint(r.left + r.width / 2, cy); if (!top && r.top >= innerHeight) return false; return !(top && (top === cv || top.closest('#stage') || top.closest('.hz-chips'))); };
  const menuMode = () => (typeof mode === 'undefined' || mode !== 'world' || overlayUp()) && !(typeof dlgOpen !== 'undefined' && dlgOpen);
  function setFocus(el) { if (focusEl) { focusEl.classList.remove('hz-pf'); if (!el && document.activeElement === focusEl) focusEl.blur(); } focusEl = el; if (el) { el.classList.add('hz-pf'); try { el.focus({ preventScroll: true }); } catch (e) {} const r = el.getBoundingClientRect(); if (r.top < 8) scrollBy(0, r.top - 60); else if (r.bottom > innerHeight - 8) scrollBy(0, r.bottom - innerHeight + 60); } }
  const key = k => { for (const t of ['keydown', 'keyup']) document.dispatchEvent(new KeyboardEvent(t, { key: k, bubbles: true })); };
  const BACKRX = /^\s*(back|leave|close|later|cancel|done|run|retreat|exit|quit|no thanks|skip|×|✕)\b/i;
  const isBack = e => BACKRX.test(e.textContent || '') || /close|back/i.test(e.getAttribute('aria-label') || '');
  function firstFocus(all) { const list = all.filter(e => !isBack(e)); if (!list.length) return all[0];
    return list.find(e => e.classList.contains('opt')) || list.find(e => /^\s*(next|continue|ok|got it|fight|start|claim|collect|finish)\b/i.test(e.textContent || '')) || list.find(e => /gold/.test(e.className)) || list.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left)[0]; }
  function move(dir) {
    const list = cands().filter(e => !isBack(e) && !(inBattle() && e.id === 'run'));
    if (qPhase()) focusQ = curQ();
    const nudge = () => { if (dir === 'down' || dir === 'up') scroller().scrollBy({ top: (dir === 'down' ? 1 : -1) * Math.round(innerHeight * .4), behavior: 'smooth' }); };
    if (!list.length) { setFocus(null); nudge(); return; }
    if (!focusEl || !list.includes(focusEl)) { setFocus(firstFocus(list)); return; }
    const a = focusEl.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    const v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir];
    let best = null, bs = Infinity;
    for (const e of list) { if (e === focusEl) continue; const b = e.getBoundingClientRect(), dx = b.left + b.width / 2 - ax, dy = b.top + b.height / 2 - ay;
      const along = dx * v[0] + dy * v[1]; if (along <= 2) continue; const across = Math.abs(dx * v[1] - dy * v[0]); const sc = along + across * 2.2; if (sc < bs) { bs = sc; best = e; } }
    if (best) setFocus(best); else nudge();
  }
  const backBtn = () => cands().find(isBack);
  function back() { const b = backBtn(); if (b) { b.click(); return; } document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }
  function scroller() { for (let e = focusEl; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (/(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 4) return e; }
    const v = document.getElementById('view'); if (v && v.scrollHeight > v.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(v).overflowY)) return v; return document.scrollingElement; }
  /* s145: a long page without tabs (Más / Ajustes: 100+ stops) -- LB / RB jump to the first stop of the previous / next section heading */
  function sections145(step) {
    const v = document.getElementById('view'); if (!v || v.hidden || !v.getClientRects().length || v.querySelector('.gl48')) return false;
    if (Math.max(document.documentElement.scrollHeight, v.scrollHeight) < innerHeight * 1.6) return false;
    const hs = [...v.querySelectorAll('h1,h2,summary')].filter(h => h.getClientRects().length && !h.closest('.hz-help')); if (hs.length < 2) return false;
    const Y = e => e.getBoundingClientRect().top, fx = e => { for (; e && e !== document.body; e = e.parentElement) if (/^(fixed|sticky)$/.test(getComputedStyle(e).position)) return true; return false; };
    const ref = focusEl && document.contains(focusEl) && !fx(focusEl) ? focusEl : null;
    const all = [...v.querySelectorAll('button,[role=button],a[href],summary,input[type=checkbox],select')].filter(e => !e.disabled && e.getClientRects().length && !e.closest('.hz-help,#dpad') && !isBack(e) && !fx(e)).sort((p, q) => Y(p) - Y(q) || p.getBoundingClientRect().left - q.getBoundingClientRect().left);
    let i = -1; for (let k = 0; k < hs.length; k++) { if (Y(hs[k]) <= (ref ? Y(ref) + 4 : 80)) i = k; }
    const firstIn = k => all.find(e => Y(e) >= Y(hs[k]) - 4);
    let j = i + step; if (step < 0 && i >= 0 && ref && firstIn(i) && firstIn(i) !== ref) j = i;
    j = Math.max(0, Math.min(hs.length - 1, j));
    const el = firstIn(j); if (!el) return false;
    const sc = scroller(), dy = Y(hs[j]) - 70; try { sc.scrollBy({ top: dy, behavior: 'instant' }); } catch (_) { sc.scrollBy(0, dy); }
    setFocus(el); return true;
  }
  function tabs(step) { const t = [...document.querySelectorAll('[role=tab]')].filter(e => e.getClientRects().length && !e.disabled && !e.closest('.hz-help')); if (t.length < 2) return sections145(step);
    let i = t.findIndex(e => e.getAttribute('aria-selected') === 'true' || e.classList.contains('on')); i = (Math.max(0, i) + step + t.length) % t.length; t[i].click(); setFocus(null);
    /* s145: the tab scrolls to its section (data-sec); put the ring on that section's first stop, not on a floating button (the old auto-focus picked 🔊 Turn on sound) */
    const sec145 = t[i].dataset && t[i].dataset.sec && document.getElementById(t[i].dataset.sec);
    if (sec145) setTimeout(() => { try { const fx = e => { for (; e && e !== document.body; e = e.parentElement) if (/^(fixed|sticky)$/.test(getComputedStyle(e).position)) return true; return false; };
      const el = [...sec145.querySelectorAll('button,[role=button],a[href],summary,input[type=checkbox],select')].find(e => !e.disabled && e.getClientRects().length && !isBack(e) && !fx(e) && e.getAttribute('role') !== 'tab'); if (el) { el.scrollIntoView({ block: 'nearest' }); if (vis(el)) setFocus(el); } } catch (_) {} }, 420);
    return true; }
  const clickIf = el => { if (el && vis(el)) { el.click(); return true; } return false; };
  const item = k => clickIf(document.querySelector(`[data-it="${k}"]`));
  const warpBtn = () => [...document.querySelectorAll('button')].find(b => /^\s*Warp\b/i.test(b.textContent || '') && vis(b));
  function rumble(ms, strong, weak) { const a = lastPad && lastPad.vibrationActuator; if (!a || inputMode !== 'pad') return; try { const p = a.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: strong, weakMagnitude: weak }); p && p.catch && p.catch(() => {}); } catch (e) {} }
  if (typeof answer === 'function') { const _answer = answer; answer = function (k) { const r = _answer.apply(this, arguments); if (typeof battle !== 'undefined' && battle && battle.pick === k) battle.lastOk ? rumble(90, .15, .45) : rumble(260, .8, .5); return r; }; }

  /* ---------- controls help (View button) ---------- */
  let helpEl = null;
  function openHelp() {
    if (helpEl) return; helpEl = document.createElement('div'); helpEl.className = 'hz-help'; helpEl.setAttribute('role', 'dialog'); helpEl.setAttribute('aria-label', 'Controller controls');
    const row = (g, t) => `<tr><td>${g}</td><td>${t}</td></tr>`;
    helpEl.innerHTML = `<div class="card"><h3>Xbox controller</h3><div style="opacity:.75;font-size:12px">Use the keyboard or mouse any time and hints switch back. Press any button to close.</div>
<h4>On the map</h4><table>${row(GLY.LS + ' ' + GLY.DP, 'Walk')}${row(GLY.A, 'Talk, read signs, open doors')}${row(GLY.B, 'Skip through dialogue')}${row(GLY.X, 'Next move (gold trail)')}${row(GLY.Y, 'Mandados (errands)')}${row(GLY.LB, 'Power Drill')}${row(GLY.RB, 'Warp (once you own the teleporter)')}${row(GLY.Menu, 'Menu')}${row(GLY.View, 'This help')}</table>
<h4>Menus and lessons</h4><table>${row(GLY.LS + ' ' + GLY.DP, 'Move the gold ring')}${row(GLY.A, 'Press the ringed button')}${row(GLY.B, 'Back, Leave or Close')}${row(GLY.LB + ' ' + GLY.RB, 'Previous / next tab')}${row(GLY.LT + ' ' + GLY.RT, 'Page up / page down')}${row(GLY.RS, 'Scroll')}</table>
<h4>Battle</h4><table>${row(GLY.A + ' ' + GLY.B + ' ' + GLY.X + ' ' + GLY.Y, 'Answer the option with that letter')}${row(GLY.DP, 'Reach bets, partner and items, then ' + GLY.A)}${row(GLY.LB, 'Pista')}${row(GLY.RB, 'Truco')}${row(GLY.LT, 'Tinto')}${row(GLY.RT, 'Xolo')}${row(GLY.A + ' / ' + GLY.RT, 'Strike when the bar hits gold')}${row(GLY.A, 'Next question')}${row(GLY.View, 'Run (bosses ask twice)')}</table></div>`;
    document.body.appendChild(helpEl);
  }
  function closeHelp() { if (helpEl) { helpEl.remove(); helpEl = null; } }

  /* ---------- main loop ---------- */
  const press = (pad, i) => !!(pad.buttons[i] && (pad.buttons[i].pressed || pad.buttons[i].value > .5));
  /* D-pad first; then the left stick with a 0.3 radial deadzone (drift never moves you) and the stronger axis wins, so diagonals don't flicker */
  function dirOf(pad) {
    if (press(pad, 12)) return 'up'; if (press(pad, 13)) return 'down'; if (press(pad, 14)) return 'left'; if (press(pad, 15)) return 'right';
    const x = pad.axes[0] || 0, y = pad.axes[1] || 0; if (Math.hypot(x, y) < 0.3 || Math.max(Math.abs(x), Math.abs(y)) < 0.5) return null;
    return Math.abs(y) >= Math.abs(x) ? (y < 0 ? 'up' : 'down') : (x < 0 ? 'left' : 'right'); }
  function chipList(menu) {
    const L = []; const add = (el, g) => { if (el && vis(el)) L.push([el, g]); };
    if (helpEl) return L;
    if (!menu) { add(document.getElementById('nextBtn'), 'X'); add(document.getElementById('ordersBtn'), 'Y'); add(document.getElementById('menuBtn'), 'Menu'); add(document.getElementById('hRing'), 'LB'); add(warpBtn(), 'RB'); return L; }
    if (inBattle()) {
      add(document.getElementById('run'), 'View');
      if (battle.phase === 'q') { add(document.querySelector('[data-it=intel]'), 'LB'); add(document.querySelector('[data-it=hook]'), 'RB'); add(document.querySelector('[data-it=coffee]'), 'LT'); add(document.querySelector('[data-it=wingman]'), 'RT'); if (focusEl && focusQ === curQ()) add(focusEl, 'A'); }
      else if (focusEl) add(focusEl, 'A'); else add(document.getElementById('nq'), 'A');
      return L;
    }
    if (focusEl) add(focusEl, 'A');
    const bb = backBtn(); if (bb && bb !== focusEl) add(bb, 'B');
    const t = [...document.querySelectorAll('[role=tab]')].filter(vis); if (t.length > 1) { add(t[0], 'LB'); add(t[t.length - 1], 'RB'); }
    return L;
  }
  function tick(t) {
    try { step(t); } catch (e) { console.warn('gamepad', e); }
    requestAnimationFrame(tick);
  }
  function step(t) {
    /* any slot: browsers move controllers between slots on reconnect; prefer a connected, standard-mapped (Xbox layout) pad */
    const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(g => g && g.connected !== false) : [];
    const pad = pads.find(g => g.mapping === 'standard') || pads[0];
    if (pad) {
      lastPad = pad;
      const down = i => press(pad, i) && !prev[i];
      const any = pad.buttons.some((b, i) => press(pad, i)) || pad.axes.some(a => Math.abs(a) > .5);
      if (any) setMode('pad');
      const dir = dirOf(pad), menu = menuMode();
      if (helpEl) { if ([0, 1, 2, 3, 8, 9].some(down)) closeHelp(); }
      else if (menu) {
        if (worldDir) { if (typeof held !== 'undefined' && held === worldDir) held = null; worldDir = null; }
        if (dir && (dir !== lastDir || t > repeatAt)) { move(dir); repeatAt = t + (dir !== lastDir ? 380 : 140); }
        if (inBattle()) {
          const b = battle;
          if (b.phase === 'q') {
            const face = [0, 1, 2, 3].find(down);
            if (face !== undefined && !fresh145()) {
              if (face === 0 && focusEl && focusQ === curQ() && vis(focusEl)) { focusEl.click(); setFocus(null); focusQ = null; }
              else { const q = curQ(); if (q && q.opts && q.opts[face] && !(b.removed || []).includes(face)) answer(face); else if (q && q.recall) { const f = document.querySelector('#rcf button'); if (face === 0 && f) f.click(); } }
            }
            if (down(4)) item('intel'); if (down(5)) item('hook'); if (down(6)) item('coffee'); if (down(7)) item('wingman');
          } else if (b.phase === 'timing') { if ([0, 1, 2, 3, 7].some(down)) { b._hit && b._hit(); rumble(70, .5, .3); } }
          else if (down(0)) { if (focusEl && vis(focusEl)) focusEl.click(); else if (!clickIf(document.getElementById('nq'))) key('Enter'); setFocus(null); }
          if (down(8)) clickIf(document.getElementById('run'));
          if (down(9)) openHelp();
        } else {
          if (down(0)) { if (!focusEl || !vis(focusEl)) move('down'); if (focusEl) focusEl.click(); else { key('Enter'); key(' '); } }
          if (down(1)) back();
          if (down(4)) tabs(-1); if (down(5)) tabs(1);
          if (down(6) || down(7)) { const s = scroller(); s.scrollBy({ top: (down(7) ? 1 : -1) * Math.round(innerHeight * .75), behavior: 'smooth' }); }
          if (down(8)) openHelp();
          if (down(9)) { const mb = document.getElementById('menuBtn'); if (mb && vis(mb)) mb.click(); else back(); }
        }
      } else {
        if (focusEl) setFocus(null);
        if (dir !== worldDir) { if (typeof held !== 'undefined') { if (dir) { held = dir; autoWalk = false; if (!dlgOpen) tryMove(dir); } else if (held === worldDir) held = null; } worldDir = dir; }
        if (down(0)) interact();
        if (down(1) && dlgOpen) advanceDlg();
        if (down(2)) clickIf(document.getElementById('nextBtn'));
        if (down(3)) clickIf(document.getElementById('ordersBtn'));
        if (down(4)) clickIf(document.getElementById('hRing'));
        if (down(5)) { const w = warpBtn(); if (w) w.click(); else if (typeof toast === 'function') toast('No teleporter yet.'); }
        if (down(8)) openHelp();
        if (down(9)) clickIf(document.getElementById('menuBtn'));
      }
      const ry = pad.axes[3] || 0; if (Math.abs(ry) > 0.3 && !helpEl) { scroller().scrollTop += ry * 18; }
      if (helpEl && Math.abs(ry) > 0.3) helpEl.querySelector('.card').scrollTop += ry * 14;
      lastDir = dir; prev = {}; pad.buttons.forEach((b, i) => { prev[i] = press(pad, i); });
      if (inputMode === 'pad' && t > scrollT) { scrollT = t + 90; drawChips(chipList(menu)); }
    }
    if (inputMode !== 'pad' && chips.firstChild) { chips.innerHTML = ''; chipKey = ''; }
  }
  addEventListener('gamepadconnected', e => { if (!padOn && typeof toast === 'function') toast('Controller connected. Press View for the full button map.'); padOn = true; setMode('pad'); });
  addEventListener('gamepaddisconnected', () => { if (!(navigator.getGamepads && [...navigator.getGamepads()].some(Boolean))) setMode('kb'); });
  if (document.body) document.body.dataset.input = 'kb';
  requestAnimationFrame(tick);
})();
