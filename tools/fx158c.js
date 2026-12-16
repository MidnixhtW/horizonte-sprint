/* fx158c (s144, Dre agent C): the ☰ menu, Ajustes, Copia de seguridad and the menu side screens.
   1. runtime tools/fx158c_rt.js: Spanish-first labels (English as a small sub-line the Inglés setting can hide), Ajustes values
      in Spanish (Sí / No, Grande, …), the backup code as a two-line preview that never scrolls, a doubled sub-line removed.
   2. CSS below (prefix html body:not(#z158c)): backup preview box, readable «Next step» sub-line on the Hoy card.
   3. Source text: the first-run «text size» tip toast is Spanish-first and names the Spanish setting. Every anchor must match exactly once.
   Exact-string inject before </body>. Refuses to apply twice. Exports patch(s, rt) for a test. Run after fx157c. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx158c" content="applied">';
const B = 'html body:not(#z158c)';
const CSS = `<style id="fx158c">
${B} #view textarea.z158cbk{overflow:hidden!important;resize:none!important;height:auto!important;max-height:3.2em;white-space:pre-wrap;word-break:break-all;line-height:1.3!important;padding:4px 8px!important;cursor:default}
${B} #view .z158cnote{margin-top:-2px}
/* Esta semana: the two short lists sit side by side and the empty chart is shorter, so the screen fits at Large and Larger text */
${B} #view>.stack:has(>.win>[aria-label^="Answers per day"]){display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px!important;align-items:start}
${B} #view>.stack:has(>.win>[aria-label^="Answers per day"])>:nth-child(-n+3){grid-column:1/-1}
${B} #view>.stack>.win>[aria-label^="Answers per day"]{height:72px!important}
html body.ts1:not(#z158c) #view>.stack>.win>[aria-label^="Answers per day"],html body.ts2:not(#z158c) #view>.stack>.win>[aria-label^="Answers per day"]{height:52px!important}
html body.ts2:not(#z158c) #view>.stack:has(>.win>[aria-label^="Answers per day"])>.win{padding-top:8px!important;padding-bottom:8px!important}
/* La Pandilla: its own LB / RB / B chips doubled the pad hints the game already floats on the tabs and Volver, and the RB chip
   inside the gold Barriodex button stretched into a full-width dark bar */
${B} #view .p129tabs>.p129pad,${B} #view #p129bk>.p129pad,${B} #view #p129dex>.p129pad{display:none!important}
/* «Siguiente paso» on the Hoy card is a gold-outlined dark button, but the gold-button rule painted its English line dark brown on dark brown */
${B} #view #hoyR.btn.gold .hz-gl,${B} #view #hoyR.btn.gold .en154,${B} #view #hoyR.btn.gold .small{color:#e4d3b8!important;opacity:1!important}
</style>`;
/* [old, new]: base text the runtime can't reach (a toast) */
const SRC = [
  ["toast('Tip: text size can be enlarged in Menu → Text size. Try \"Large\" on Deck.')",
   "toast('Consejo: agranda la letra en ☰ Más → Ajustes → Tamaño de letra (Grande se lee bien en la Deck). · Tip: bigger text in Ajustes → Tamaño de letra.')"],
  /* Dominó con Tío Jairo (☰ Más → Dominó): Spanish first; the how-to line glosses the table words */
  ['You ${D.score.me}<br>Jairo ${D.score.ai}<br><span class="muted">to ${TARGET}</span>', 'Tú ${D.score.me}<br>Jairo ${D.score.ai}<br><span class="muted">a ${TARGET} puntos</span>'],
  ['Jairo has ${D.ai.length} tiles', 'Jairo tiene ${D.ai.length} fichas'],
  ['Pile: ${D.pile.length}', 'Montón: ${D.pile.length}'],
  ['The table is empty.', 'La mesa está vacía.'],
  ['` Open ends: <b>${e[0]}</b> and <b>${e[1]}</b>.`', '` Puntas: <b>${e[0]}</b> y <b>${e[1]}</b>.`'],
  ['Left end (${e[0]})', 'Punta izquierda (${e[0]})'],
  ['Right end (${e[1]})', 'Punta derecha (${e[1]})'],
  ['Jairo is thinking...', 'Jairo está pensando...'],
  ['D.msg=starter==="me"?"You start. Play any tile.":"Jairo starts."', 'D.msg=starter==="me"?"Sales tú. Pon cualquier ficha.":"Sale Jairo."'],
  ['D.msg="Jairo passes"+(drew?" after drawing "+drew:"")+"."', 'D.msg="Jairo pasa"+(drew?" después de robar "+drew:"")+"."'],
  ['D.msg=drew?"Jairo drew "+drew+", then played "+o.t.a+"|"+o.t.b+".":"Jairo played "+o.t.a+"|"+o.t.b+"."', 'D.msg=drew?"Jairo robó "+drew+" y jugó "+o.t.a+"|"+o.t.b+".":"Jairo jugó "+o.t.a+"|"+o.t.b+"."'],
  ['D.msg="¡Tranque! Tied at "+m+" points each. Nobody scores."', 'D.msg="¡Tranque! Empate a "+m+" puntos. Nadie anota."'],
  ['D.msg=(winner==="me"?"You win the hand: ":"Jairo wins the hand: ")+pts+" points"+(cap?" (with a 20-point capicúa bonus)":"")+"."', 'D.msg=(winner==="me"?"Ganas la mano: ":"Jairo gana la mano: ")+pts+" puntos"+(cap?" (con 20 de bono por capicúa)":"")+"."'],
  ['"¡Ganó la partida!":"Jairo wins the match"', '"¡Ganaste la partida!":"Jairo ganó la partida"'],
  ["How to play: match a tile to an open end. Can't play? Robar (draw) until you can, or say ¡Paso! when the pile is empty. First to empty their hand wins the hand and scores the points left in the other hand. Win with a tile that fits both ends for a capicúa bonus.",
   "Cómo se juega: pon una ficha que pegue en una punta. ¿No puedes? Roba del montón, o di ¡Paso! si ya no quedan. Gana la mano quien se quede sin fichas. Si tu última ficha pega en las dos puntas: ¡capicúa! · How to play: match a tile to an open end (punta). Can't? Robar = draw from the pile (montón), ¡Paso! = pass. First to empty their hand wins; a last tile that fits both ends is a capicúa bonus."],
];
function rep(s, a, b) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error('fx158c: anchor found ' + n + ' times, expected 1: ' + a.slice(0, 60));
  return s.replace(a, () => b);
}
function patch(s, rt) {
  if (s.includes(MARK)) throw new Error('fx158c already applied');
  if (/Math\.random/.test(rt)) throw new Error('fx158c: runtime must not use chance');
  new Function(rt);
  for (const [a, b] of SRC) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx158c: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx158c_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, CSS, rep };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (!s.includes('<meta name="fx157c"')) throw new Error('fx158c: run after fx157c');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx158c_rt.js'), 'utf8'));
  fs.writeFileSync(f, s); console.log('fx158c ok');
}
