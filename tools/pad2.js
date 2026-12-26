/* Controller layer upgrade, applied to the padrt script inside the built page.
   Every connected pad is read and merged; raw Linux (xpad) layouts are converted to the standard layout;
   hat-switch D-pads on axes 6/7 count as D-pad buttons; 0.25 deadzones; auto-focus on every render;
   innermost-element spatial navigation with scrollIntoView; a double-click guard; Select = help and
   Start = menu everywhere (Start = Run inside a battle); X/Y replay Spanish and toggle English in battles;
   live controller info for the Settings pill. */
module.exports = function (s) {
  const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('pad2: ' + n + ' matches: ' + a.slice(0, 80)); s = s.replace(a, () => b); };

  /* 1. merged, normalized pad */
  rep("  function tick(t) {",
`  /* raw Linux xpad layout (Steam Deck / Xbox pads in some AppImage builds): 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 View, 7 Menu, 8 Guide, 9 L3, 10 R3;
     axes 0/1 left stick, 2 LT, 3/4 right stick, 5 RT, 6/7 hat D-pad */
  const NB = { pressed: false, value: 0 };
  function normPad(g) {
    const B = i => { const b = g.buttons[i]; return b ? { pressed: !!b.pressed, value: +b.value || 0 } : NB; };
    let btn = [], ax = [...g.axes].map(v => +v || 0);
    const raw = g.mapping !== 'standard' && g.buttons.length <= 11 && ax.length >= 6;
    if (raw) { const trg = v => { const x = (v + 1) / 2; return { pressed: x > .5, value: x }; };
      btn = [B(0), B(1), B(2), B(3), B(4), B(5), trg(ax[2]), trg(ax[5]), B(6), B(7), B(9), B(10), NB, NB, NB, NB, B(8)];
      ax = [ax[0], ax[1], ax[3], ax[4], 0, 0, ax[6] || 0, ax[7] || 0]; }
    else for (let i = 0; i < Math.max(17, g.buttons.length); i++) btn.push(B(i));
    /* hat-switch D-pads report on axes 6/7 (-1 left/up, +1 right/down) */
    if (ax.length >= 8) { const hx = ax[6], hy = ax[7], on = { pressed: true, value: 1 };
      if (hy < -.5) btn[12] = on; if (hy > .5) btn[13] = on; if (hx < -.5) btn[14] = on; if (hx > .5) btn[15] = on; }
    return { id: g.id, mapping: raw ? 'xpad' : (g.mapping || 'raw'), buttons: btn, axes: ax, vibrationActuator: g.vibrationActuator };
  }
  function mergePads(list) {
    const ns = list.map(normPad), n = Math.max(...ns.map(p => p.buttons.length)), na = Math.max(...ns.map(p => p.axes.length));
    const buttons = [], axes = [];
    for (let i = 0; i < n; i++) { let pr = false, v = 0; ns.forEach(p => { const b = p.buttons[i]; if (b) { pr = pr || b.pressed; v = Math.max(v, b.value); } }); buttons.push({ pressed: pr, value: v }); }
    for (let i = 0; i < na; i++) { let v = 0; ns.forEach(p => { const a = p.axes[i] || 0; if (Math.abs(a) > Math.abs(v)) v = a; }); axes.push(v); }
    const main = ns.find(p => p.vibrationActuator) || ns[0];
    return { id: ns[0].id, mapping: ns[0].mapping, count: ns.length, ids: ns.map(p => p.id), buttons, axes, vibrationActuator: main.vibrationActuator };
  }
  let afT = 0;
  function tick(t) {`);
  rep("    const pad = pads.find(g => g.mapping === 'standard') || pads[0];",
      "    const pad = pads.length ? mergePads(pads) : null; window.HZpadM = pad; window.HZpadInfo = pad ? { id: pad.id, ids: pad.ids, mapping: pad.mapping, count: pad.count, active: inputMode === 'pad' } : null;");

  /* 2. deadzones */
  rep("if (Math.hypot(x, y) < 0.42) return null;", "if (Math.hypot(x, y) < 0.25) return null;");
  rep("const ry = pad.axes[3] || 0; if (Math.abs(ry) > 0.3 && !helpEl && menu) { scroller().scrollTop += ry * 18; }",
      "const ry = pad.axes[3] || 0; if (Math.abs(ry) > 0.25 && !helpEl && menu) { scroller().scrollTop += ry * 18; }");
  rep("if (helpEl && Math.abs(ry) > 0.3)", "if (helpEl && Math.abs(ry) > 0.25)");

  /* 3. focusable set: tabs and tabindex items too; keep the innermost control so cards never swallow their buttons */
  rep("const cands = () => [...document.querySelectorAll('button,[role=button],a[href],summary,input[type=checkbox],select')]\n    .filter(e => !e.closest('#dpad,.hz-help') && e.id !== 'aBtn' && !(qPhase() && e.classList.contains('opt')) && vis(e));",
      "const cands = () => [...document.querySelectorAll('button,[role=button],[role=tab],a[href],summary,input[type=checkbox],select,[tabindex]:not([tabindex=\"-1\"])')]\n    .filter(e => !e.closest('#dpad,.hz-help') && e.id !== 'aBtn' && e.id !== 'cv' && !e.disabled && !e.hidden && !(qPhase() && e.classList.contains('opt')) && vis(e))\n    .filter((e, _, a) => e.tagName === 'BUTTON' || !a.some(o => o !== e && e.contains(o)));");

  /* 4. focus scrolls with scrollIntoView (scroll-margin keeps it clear of the HUD) */
  rep("try { el.focus({ preventScroll: true }); } catch (e) {} const r = el.getBoundingClientRect(); if (r.top < 8) scrollBy(0, r.top - 60); else if (r.bottom > innerHeight - 8) scrollBy(0, r.bottom - innerHeight + 60); }",
      "try { el.focus({ preventScroll: true }); } catch (e) {} try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {} }");
  rep("body[data-input=pad] :focus-visible{outline:3px solid #FFC93C;outline-offset:2px}",
      "body[data-input=pad] :focus-visible{outline:3px solid #FFC93C;outline-offset:2px}\nbody[data-input=pad] .hz-pf{scroll-margin:64px 0 72px}");

  /* 5. never a dead focus: whenever a screen, modal or battle turn renders, ring its first control */
  rep("        if (dir && (dir !== lastDir || t > repeatAt)) { move(dir);",
`        if (inputMode === 'pad' && t > afT && !(inBattle() && (battle.phase === 'q' || battle.phase === 'timing')) && (!focusEl || !vis(focusEl))) {
          afT = t + 120; const all = cands().filter(e => !(inBattle() && e.id === 'run')), l0 = all.filter(e => !isBack(e)), l = l0.length ? l0 : all; if (l.length) setFocus(firstFocus(l)); }
        if (dir && (dir !== lastDir || t > repeatAt)) { move(dir);`);

  /* 6. battle: Select = help, Start = Run; X/Y replay Spanish / toggle English after answering, L3/R3 while answering */
  rep("          if (down(8)) clickIf(document.getElementById('run'));\n          if (down(9)) openHelp();",
`          if (down(9)) clickIf(document.getElementById('run'));
          if (down(8)) openHelp();
          if (b.phase === 'q') { if (down(10) && window.HZx) HZx(); if (down(11) && window.HZy) HZy(); }
          else if (b.phase !== 'timing') { if (down(2) && window.HZx) HZx(); if (down(3) && window.HZy) HZy(); }
          if (b.phase === 'end' && down(1)) back();`);
  rep("else if (down(0)) { if (focusEl && vis(focusEl)) focusEl.click(); else if (!clickIf(document.getElementById('nq'))) key('Enter'); setFocus(null); }",
      "else if (down(0)) { if (focusEl && vis(focusEl)) focusEl.click(); else if (clickIf(document.getElementById('nq'))) {} else if (b.phase === 'end' && (move('down'), focusEl)) focusEl.click(); else key('Enter'); setFocus(null); }");
  /* a screen whose only button is a "Back..." button (end of a fight, empty lists) still gets the ring */
  rep("    const list = cands().filter(e => !isBack(e) && !(inBattle() && e.id === 'run'));",
      "    const all0 = cands().filter(e => !(inBattle() && e.id === 'run')), nb0 = all0.filter(e => !isBack(e)), list = nb0.length ? nb0 : all0;");
  rep("add(document.getElementById('run'), 'View');", "add(document.getElementById('run'), 'Menu');");
  rep("${row(GLY.View, 'Run (bosses ask twice)')}",
      "${row(GLY.X + ' ' + GLY.Y + ' after answering', 'Hear the Spanish again / show or hide English')}${row(GLY.LS + ' ' + GLY.RS + ' click', 'Same, while answering')}${row(GLY.Menu, 'Run (bosses ask twice)')}${row(GLY.View, 'This help')}");
  rep(".replace(/\\bTap Retreat again\\b/g, 'Press {View} again')", ".replace(/\\bTap Retreat again\\b/g, 'Press {M} again')");
  rep(".replace(/\\{View\\}/g, GLY.View);", ".replace(/\\{View\\}/g, GLY.View).replace(/\\{M\\}/g, GLY.Menu);");
  /* menus: Start toggles the main menu (opens it, or backs out of it) */
  rep("if (down(9)) { const mb = document.getElementById('menuBtn'); if (mb && vis(mb)) mb.click(); else back(); }",
      "if (down(9)) { const mb = document.getElementById('menuBtn'); if (mb && vis(mb)) mb.click(); else if (window.HZmenuOpen && HZmenuOpen()) back(); else if (typeof openScreen === 'function' && typeof renderMenu === 'function') openScreen(renderMenu); else back(); }");

  /* 7. one press, one action: a synthetic click repeated on the same control within 150 ms is dropped */
  rep("  /* ---------- controls help (View button) ---------- */",
`  let lastClk = null, lastClkT = 0;
  addEventListener('click', e => { if (e.isTrusted || inputMode !== 'pad') return; const now = performance.now();
    if (e.target === lastClk && now - lastClkT < 150) { e.preventDefault(); e.stopImmediatePropagation(); return; } lastClk = e.target; lastClkT = now; }, true);
  if (typeof advanceDlg === 'function') { const _adv = advanceDlg; let advT = 0; advanceDlg = function () { const now = performance.now(); if (now - advT < 90) return; advT = now; return _adv.apply(this, arguments); }; }

  /* ---------- controls help (View button) ---------- */`);

  /* 8. connect toast names the controller */
  rep("toast('Controller connected. Press View for the full button map.');",
      "toast('Control conectado: ' + padName(e.gamepad) + ' · Controller connected. ' + (window.HZPS ? 'Create' : 'View') + ': button map');");
  rep("  addEventListener('gamepadconnected', e => {",
`  function padName(g) { const id = (g && g.id) || ''; if (/28de/i.test(id)) return 'Steam Deck / Steam Input'; if (/054c|dualsense|dualshock|wireless controller/i.test(id)) return 'PlayStation controller';
    if (/045e|xbox|x-box|xinput/i.test(id)) return 'Xbox controller'; if (/057e|nintendo|pro controller/i.test(id)) return 'Nintendo controller'; return (id.replace(/\\s*\\(.*$/, '').trim() || 'Controller').slice(0, 40); }
  window.HZpadName = padName;
  addEventListener('gamepadconnected', e => {`);
  return s;
};
