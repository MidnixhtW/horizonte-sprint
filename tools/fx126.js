/* fx126 (2026-12-10, s126): visual craft, UX and pad fixes from the s125 reviews (Visual craft, UX and accessibility, Game design).
   Last build step (after fx125). Two parts:
   1. small source patches on the built page (soft: a patch whose anchor is gone is reported and skipped, never half-applied)
      - level/district ladder renamed «Etapa 1..5» so it no longer reuses the Parche rank names; family trust starts at «De visita»
      - padrt: A acts only on a visibly focused control (adopts the real focused element first), LT/RT on the map open La Campaña / El Parche
   2. injects tools/fx126_rt.js (CSS + JS layered on top of everything) before </body>.
   Refuses to apply twice. Exports patch(s) so a test page can reuse it. */
const fs = require('fs');

function patch(s, log = console.log) {
  const soft = (name, a, b, all) => {
    const n = s.split(a).length - 1;
    if (n === 0) { log('fx126: skip ' + name + ' (anchor not found)'); return; }
    if (n > 1 && !all) { log('fx126: skip ' + name + ' (' + n + ' matches)'); return; }
    s = s.split(a).join(b);
  };
  /* 1. ladders: content/district levels are «Etapa N», never a Parche rank name */
  soft('LVN', 'const LVN=["","Recién llegado","Mi llave","Costeño adoptivo","Mamador de gallo","Hijo de La Heroica"]',
    'const LVN=["","Etapa 1","Etapa 2","Etapa 3","Etapa 4","Etapa 5"]');
  soft('TIERS', 'const TIERS=[[0,"Recién llegado"],[25,"Conocido"]', 'const TIERS=[[0,"De visita"],[25,"Conocido"]');
  soft('VTARGET', 'const VTARGET=[[1,500,"Recién llegado"],[2,1000,"Mi llave"],[3,1500,"Costeño adoptivo"]]',
    'const VTARGET=[[1,500,"Etapa 1"],[2,1000,"Etapa 2"],[3,1500,"Etapa 3"]]');
  {
    const i = s.indexOf('const CTLV={');
    if (i < 0) log('fx126: skip CTLV (anchor not found)');
    else {
      const j = s.indexOf('}', i);
      const MAP = { 'Recién llegado': 'Etapa 1', 'Mi llave': 'Etapa 2', 'Costeño adoptivo': 'Etapa 3', 'Mamador de gallo': 'Etapa 4', 'Hijo de La Heroica': 'Etapa 5' };
      const body = s.slice(i, j + 1).replace(/:"(Recién llegado|Mi llave|Costeño adoptivo|Mamador de gallo|Hijo de La Heroica)"/g, (m, n) => ':"' + MAP[n] + '"');
      s = s.slice(0, i) + body + s.slice(j + 1);
    }
  }
  soft('sign text', '(Mi llave) and the Castillo (Costeño adoptivo). South: Manga (Recién llegado), Bazurto (Mi llave) and the beach (Costeño adoptivo).',
    '(Etapa 2) and the Castillo (Etapa 3). South: Manga (Etapa 1), Bazurto (Etapa 2) and the beach (Etapa 3).');
  soft('reach Mi llave', '["Reach Mi llave",()=>curFL()>=2],["Reach Costeño adoptivo",()=>curFL()>=3]', '["Reach Etapa 2",()=>curFL()>=2],["Reach Etapa 3",()=>curFL()>=3]');
  soft('toast road', '${LVN[fl]} / Costeño adoptivo</span>', '${LVN[fl]} / Etapa 3</span>');
  soft('level line', 'Level Costeño adoptivo (you\'re ${LVN[r.fl]})', 'Etapa 3 (you\'re ${LVN[r.fl]})');

  /* 2. padrt (built from tools/padrt.js + pad2 + deck77) */
  soft('pad adopt', '  function move(dir) {\n',
    '  function adopt126() { const a = document.activeElement; if (!a || a === document.body || a.id === \'view\' || (focusEl && vis(focusEl) && focusEl === a)) return; if (a.matches && a.matches(\'button,[role=button],a[href],summary,select,[role=tab]\') && !a.disabled && vis(a) && !a.closest(\'#dpad,.hz-help\')) setFocus(a); }\n  function move(dir) { adopt126();\n');
  soft('pad A ring first', "else { if (!focusEl || !vis(focusEl)) move('down'); if (focusEl) focusEl.click(); else { key('Enter'); key(' '); } } }",
    "else { if (!focusEl || !vis(focusEl)) adopt126(); if (focusEl && vis(focusEl)) focusEl.click(); else { move('down'); if (!focusEl) { key('Enter'); key(' '); } } } }");
  soft('pad LT/RT hubs', "        if (down(9)) clickIf(document.getElementById('menuBtn'));\n        if (down(10)) clickIf(document.getElementById('tzBtn'));",
    "        if (down(9)) clickIf(document.getElementById('menuBtn'));\n        if (down(6)) { const c = document.getElementById('cp124chip'); if (c) c.click(); }\n        if (down(7)) { const c = document.getElementById('p122chip'); if (c) c.click(); }\n        if (down(10)) clickIf(document.getElementById('tzBtn'));");
  /* map pad: LB dances and RB (held) runs (fx116 reads them too), so they no longer also open a Power Drill / try to warp;
     the Power Drill stays on the HUD ring and in the Menu, Warp stays on its button. LT / RT open La Campaña / El Parche. */
  soft('pad LB/RB clash', "        if (down(4)) clickIf(document.getElementById('hRing'));\n        if (down(5)) { const w = warpBtn(); if (w) w.click(); else if (typeof toast === 'function') toast('No teleporter yet.'); }\n",
    "        /* fx126: LB = dance, RB held = run (fx116) */\n");
  soft('pad help LB', "${row(GLY.LB, 'Power Drill')}", "${row(GLY.LB, 'Bailar · dance')}${row(GLY.RB + ' hold', 'Correr · run')}${row(GLY.LT, '🗺 La Campaña')}${row(GLY.RT, '🎖 El Parche')}");
  soft('pad help RB', "${row(GLY.RB, 'Warp (once you own the teleporter)')}", '');
  soft('pad chips LB/RB', "add(document.getElementById('hRing'), 'LB'); add(warpBtn(), 'RB');", "add(document.getElementById('cp124chip'), 'LT'); add(document.getElementById('p122chip'), 'RT');");
  soft('pad legend', '${GLY.LB} Drill', '${GLY.LB} Bailar');
  soft('pad help English line', '(in dialogue, from Costeño adoptivo)', '(in dialogue, from Etapa 3)');
  /* old XP levels said «Rango N» next to the Parche rank; s128: the XP number is gone too (Parche ranks and FP replaced XP).
     A hidden XP level-up keeps only what is useful: the loot («+$118») and what opened in the barrio, in Spanish. */
  soft('xp pop', 'popText("¡RANGO "+l1+"!","var(--sky)")', 'popText("🎉","var(--sky)")');
  soft('xp toast', 'toast("Rango "+l1+": "+r.t)', 'toast("🎁 "+String(r.t).replace(/^\\$(\\d+) in pesos\\.?$/,"+$$$1"))');
  soft('xp toast 2', 'toast("¡Rango "+lvAfter+"! 🎉");', '');
  soft('barrio opens toast', 'toast("New in the barrio: "+opened.map(b=>b.n).join(" and ")+" just opened.")',
    'toast("🎉 ¡Nuevo en el barrio! "+opened.map(b=>b.n).join(" y ")+(opened.length>1?" abrieron":" abrió"))');
  return s;
}
module.exports = { patch };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('<script id="fx126">')) throw new Error('fx126 already applied');
  const rt = fs.readFileSync('tools/fx126_rt.js', 'utf8'); new Function(rt);
  s = patch(s);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx126: no </body>');
  s = s.slice(0, i) + '<script id="fx126">\n' + rt + '\n</script>\n' + s.slice(i);
  s = s.replace('</head>', '<meta name="fx126" content="applied">\n</head>');
  fs.writeFileSync(f, s); console.log('fx126 ok');
}
