/* fx130pad (2026-12-11, s130): the whole game on the Steam Deck's own buttons (no touchpad, no touchscreen).
   Last build step (after fx129s). Two parts:
   1. exact-anchor patches on the built page (each anchor must be there exactly once, or the build stops):
      - padrt: Ⓑ knows Spanish back buttons («◀ Volver», «Volver al barrio», Regresar, Cerrar, Salir, Atrás) and [data-back];
        answer options ([data-sk] [data-co] [data-c48] .opt) never count as back; «Listo…» / «Ya…» never match
      - padrt: auto-focus prefers real buttons over clickable divs the runtime turns into ring targets
      - padrt: exposes window.PD130pad (setFocus, vis, cands, isBack, back, move, menuMode, openHelp, GLY, focusEl)
      - padrt map branch: PD130.world() runs first (HUD ring); View no longer opens the help on press there
        (the runtime opens it on a 450 ms hold; a tap opens the HUD ring)
      - padrt chips: 🧭 El Director shows View, the gold-trail label shows Ⓑ; in the HUD ring only Ⓐ on the ringed chip
      - controls help: map rows for View tap / hold and the tip card; LB/RB row names the dotted words
      - section 37 (B tap stops the trail): not when that B closed the tip card or left the HUD ring
      - section 16: LT / RT on the map no longer also zoom (they open La Campaña / El Parche since fx126)
   2. injects tools/fx130pad_rt.js before </body>.
   Refuses to apply twice. Exports patch(s, rt) so tools/fx130pad_test.js can run it in memory.
   Usage: node tools/fx130pad.js [page.html] (default cur/emp.html). */
const fs = require('fs');
const path = require('path');

const P = [
  ['isBack Spanish',
    "const isBack = e => !(e.matches && e.matches('.opt,[data-next],[role=tab],#exitBtn,#tzMap')) && BACKRX.test(btxt77(e)) || /close|back/i.test(e.getAttribute('aria-label') || '');",
    "const isBack = e => !(e.matches && e.matches('.opt,[data-next],[role=tab],#exitBtn,#tzMap,[data-sk],[data-co],[data-c48]')) && (BACKRX.test(btxt77(e)) || (window.PD130BK && PD130BK.test(btxt77(e))) || !!(e.hasAttribute && e.hasAttribute('data-back'))) || /close|back/i.test(e.getAttribute('aria-label') || '');"],
  ['firstFocus real buttons first',
    'function firstFocus(all) { const list = all.filter(e => !isBack(e)); if (!list.length) return all[0];',
    'function firstFocus(all) { const l0130 = all.filter(e => !isBack(e) && (e.id !== \'sound64\' || all.length < 2)), l1130 = l0130.filter(e => !(e.dataset && e.dataset.pd130b)), list = l1130.length ? l1130 : l0130; /* s141: a scene end card with only Libreta left lands on Volver al barrio */ const bk141 = l1130.length || !all.some(e => e.id === \'lb108\') ? null : [...document.querySelectorAll(\'#view [data-back]\')].find(vis); if (bk141) return bk141; if (!list.length) return all[0];'],
  ['firstFocus Spanish continue',
    "list.find(e => /^\\s*(next|continue|ok|got it|fight|start|claim|collect|finish)\\b/i.test(e.textContent || ''))",
    "list.find(e => /^\\s*[▶►]?\\s*(next|continue|ok|got it|fight|start|claim|collect|finish|seguir|continuar|siguiente|listo|vamos|empezar)\\b/i.test(e.textContent || ''))"],
  ['expose PD130pad',
    '  /* ---------- controls help (View button) ---------- */',
    '  window.PD130pad = { setFocus, vis, cands, isBack, back, move, menuMode, openHelp: () => openHelp(), closeHelp: () => closeHelp(), GLY, get focusEl() { return focusEl; }, get inputMode() { return inputMode; } };\n  /* ---------- controls help (View button) ---------- */'],
  ['map hook',
    '      } else {\n        if (focusEl) setFocus(null);\n        if (dir !== worldDir)',
    "      } else if (window.PD130 && PD130.world && PD130.world(down, dir, lastDir, t, () => { if (worldDir) { if (typeof held !== 'undefined' && held === worldDir) held = null; worldDir = null; } })) {\n        /* fx130: HUD ring on the map */\n      } else {\n        if (focusEl) setFocus(null);\n        if (dir !== worldDir)"],
  ['map View',
    "        if (down(8)) openHelp();\n        if (down(9)) clickIf(document.getElementById('menuBtn'));",
    "        if (down(8) && !window.PD130) openHelp();\n        if (down(9)) { const mb130 = document.getElementById('menuBtn'); if (!clickIf(mb130) && mb130) mb130.click(); }"],
  ['map chips',
    "if (!menu) { add(document.getElementById('hudNext'), 'X');",
    "if (!menu && window.PD130 && PD130.hudOn) { if (focusEl) add(focusEl, 'A'); return L; }\n    if (!menu) { add(document.getElementById('ai118chip'), 'View'); add(document.getElementById('navloc'), 'B'); add(document.getElementById('hudNext'), 'X');"],
  ['help map rows',
    "${row(GLY.View, 'This help')}${row(GLY.RS, 'Map size: push up or down, click to reset')}${row(GLY.LT + ' ' + GLY.RT, 'Zoom out / in')}",
    "${row(GLY.View + ' toque', 'Barra de arriba: el anillo recorre 🧭 🗺 🎖 y los demás botones (' + GLY.DP + ' mover, ' + GLY.A + ' abrir, ' + GLY.B + ' salir) · top bar ring')}${row(GLY.View + ' mantener', 'Esta ayuda · this help (hold)')}${row(GLY.A + ' ' + GLY.B, 'Cierra la tarjeta 🎈 · closes the tip card')}${row(GLY.RS, 'Map size: push up or down, click to reset')}"],
  ['help LB/RB row',
    "${row(GLY.LB + ' ' + GLY.RB, 'Previous / next tab')}",
    "${row(GLY.LB + ' ' + GLY.RB, 'Pestaña anterior / siguiente · previous / next tab; en una Conversación: las palabras con puntos · dotted words')}"],
  ['B tap keeps the trail',
    'if(quick&&!ntDlg&&typeof mode!=="undefined"&&mode==="world"',
    'if(quick&&!ntDlg&&!(window.PD130&&now-(PD130.ateB||0)<900)&&typeof mode!=="undefined"&&mode==="world"'],
  ['X resumes the walk after a dialogue',
    "        if (down(2)) { const e = document.getElementById('hudNext'); e && e.click(); }",
    "        if (down(2)) { if (dlgOpen) { advanceDlg(); setTimeout(() => { try { if (mode === 'world' && !dlgOpen) { if (autoWalk) autoStep(); else { const e = document.getElementById('hudNext'); e && e.click(); } } } catch (_) {} }, 120); } else { const e = document.getElementById('hudNext'); e && e.click(); } }"],
  ['edge: back list (s135)',
    "if (!focusEl || !list.includes(focusEl)) { setFocus(firstFocus(list)); return; }",
    "const edge135 = cands().filter(e => !list.includes(e) && !(e.matches && e.matches('.opt,[data-sk],[data-co],[data-c48],[data-next]')) && (isBack(e) || (inBattle() && e.id === 'run'))); /* s135: Salir / Volver / Huir reachable by the D-pad, never the first focus */\n    if (!focusEl || !(list.includes(focusEl) || edge135.includes(focusEl))) { setFocus(firstFocus(list)); return; }"],
  ['edge: back picked (s135)',
    'for (const e of list) { if (e === focusEl) continue; const b = e.getBoundingClientRect(), dx',
    'for (const e of list.concat(edge135)) { if (e === focusEl) continue; const b = e.getBoundingClientRect(), dx'],
  ['LT/RT no zoom',
    'if(dn(6)&&window.HZZOOM)HZZOOM.step(-1);if(dn(7)&&window.HZZOOM)HZZOOM.step(1)',
    '/* fx130: LT / RT open La Campaña / El Parche (fx126); zoom stays on the right stick */']
];

function count(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n; }

function patch(s, rt) {
  if (s.includes('<script id="fx130pad">') || s.includes('window.PD130pad =')) throw new Error('fx130pad already applied');
  for (const [name, a] of P) { const n = count(s, a); if (n !== 1) throw new Error('fx130pad: anchor «' + name + '» found ' + n + ' times (want 1): ' + a.slice(0, 90)); }
  for (const [, a, b] of P) { const i = s.indexOf(a); s = s.slice(0, i) + b + s.slice(i + a.length); }
  if (/<\/script/i.test(rt)) throw new Error('fx130pad: runtime contains a closing script tag');
  new Function(rt);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx130pad: no </body>');
  s = s.slice(0, i) + '<script id="fx130pad">\n' + rt + '\n</script>\n' + s.slice(i);
  s = s.replace('</head>', '<meta name="fx130pad" content="applied">\n</head>');
  return s;
}
module.exports = { patch, PATCHES: P };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const rt = fs.readFileSync(path.join(__dirname, 'fx130pad_rt.js'), 'utf8');
  let s = fs.readFileSync(f, 'utf8');
  s = patch(s, rt);
  fs.writeFileSync(f, s); console.log('fx130pad ok (' + P.length + ' patches)');
}
