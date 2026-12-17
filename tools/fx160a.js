/* fx160a (s146, Dre agent A: walking the barrio to every action-encounter door, the encounters, Conversación, the exam, family talk, Cazapalabras).
   1. Pad (fx160a_rt.js): B / X / Y pick the option whose face-button chip they match in the action encounters. B used to leave the kiosco mid-beat.
   2. The world objective card (#obj72, «Día 1 · Parte 1…») no longer sits over the first half second of every encounter screen (it hid the goal line).
   3. Encounter revisit on a later day ("think first"):
      a. a beat with no spoken line (the kiosco payment) showed only «💭 Piensa qué le contestas» with nothing to answer: its narration now stays;
      b. the welcome-back line and its English («Two arepas again…») came right before «¿Cuántas le doy?», yet the pick counted as a cold recall:
         the first beat after a welcome-back line is logged as "recent";
      c. that first beat scrolled at Large / Larger text (803 / 895 px, option X off screen): the welcome-back picture row hides at Large and
         Larger text and the other pictures shrink.
   4. Conversación (HZsit88): answers picked with the English line on screen count as "help", not "cold" (fx160a_rt.js HZk160a); the reveal
      («Así suena natural» + Seguir) fit at Larger text (834-873 px, Seguir off screen); «Un tinto en el Centenario» intro, endings and the
      two footer lines are Spanish first.
   5. Exam: intro and listening text Spanish first; the pad starts on «▶️ Escuchar».
   6. «… te enseña» (people teach you first, before a family talk): Spanish labels (dice / Puedes contestar), fits at Larger text (869 px).
   7. Friends page (Baye and neighbours): two columns, no scrolling (1192 px before).
   8. Cazapalabras fits at Larger text (826 px, «Tu progreso» off screen).
   9. Text: Las Bóvedas «wove this woven shoulder bag (mochila)» → «make each…»; the blessing's end says in English what you prayed.
   Exact-string anchors (each must match exactly once). Refuses to apply twice. Exports patch(s, rt) for the test. Run after fx159b. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx160a" content="applied">';
const B = 'html body:not(#z160a)';
const BL = 'html body:is(.ts1,.ts2):not(#z160a)';
const CSS = `<style id="fx160a">
${B}.hz-screen #obj72{display:none!important}
${BL} #view .e108 .win > .mem112 .ln76{display:none!important}
${B} #view .e108 .win:has(> .mem112) .pc76{width:46px!important;height:46px!important}
${B} #view .e108 .win:has(> .mem112) .ln76{margin-top:2px!important;gap:8px!important}
${BL} #view .e108 .win:has(> .mem112){gap:6px!important}
${BL} #view .e108 .win:has(> .mem112) > .q108 > .btn.sm{min-height:40px!important;padding-top:2px!important;padding-bottom:2px!important}
${BL} #view > .stack:has(#siRc,[data-so]) > .small.muted{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
${BL} #view > .stack:has(#siRc) .pc76{width:44px!important;height:44px!important}
${BL} #view > .stack:has(#siRc) .ln76{margin-top:2px!important}
${BL} #view > .stack:has(#siRc) > .win.stack{gap:4px!important}
${BL} #view #siRc{min-height:52px!important;padding-top:6px!important;padding-bottom:6px!important}
${BL} #view > .stack:has(> #tGo) .pc76{width:46px!important;height:46px!important}
${BL} #view > .stack:has(> #tGo) .ln76{margin-top:2px!important}
${BL} #view > .stack:has(> #tGo) > .win.stack{flex-direction:row!important;flex-wrap:wrap;align-content:flex-start;gap:4px 8px!important}
${BL} #view > .stack:has(> #tGo) > .win.stack > *{flex:1 1 100%;min-width:0}
${BL} #view > .stack:has(> #tGo) > .win.stack > button.btn.sm{flex:0 1 auto;min-height:44px!important;padding-top:2px!important;padding-bottom:2px!important}
${BL} #view #tGo{min-height:56px!important;padding-top:6px!important;padding-bottom:6px!important}
${B} #view .fr160a{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}
${B} #view .fr160a > div{display:flex;flex-direction:column;gap:10px;min-width:0}
${B} #view .fr160a .win{margin:0!important}
${B} #view .fr160aR .win:last-child{display:grid!important;grid-template-columns:1fr 1fr;gap:4px 12px!important}
${B} #view .fr160aR .win:last-child > .lbl{grid-column:1/-1}
${B} #view .fr160aR .win:last-child > .item{padding:4px 0!important;margin:0!important;min-height:0!important;gap:6px;border:0!important;align-items:center}
${BL} #view .fr160aR .win:last-child > .item .chip{padding:0 6px!important}
${BL} #view .fr160a .hz-gl{font-size:13px!important}
${BL} #view .fr160aL .win{gap:4px!important}
${BL} #view .fr160aL .win > *{margin-top:0!important;margin-bottom:0!important}
html body.ts2:not(#z160a) #view .fr160aL .win:last-child .hz-gl{display:none!important}
${BL} #view .fr160aL .win .btn{min-height:44px!important;padding-top:4px!important;padding-bottom:4px!important}
${BL} #view .fr160a .win{padding-top:8px!important;padding-bottom:8px!important}
${BL} #view .fr160a .win p, ${BL} #view .fr160a .win .small{margin-top:2px!important;margin-bottom:2px!important}
html body.ts2:not(#z160a) #view > .stack:has(#cz52p) > .row:first-child + .small.muted{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
html body.ts2:not(#z160a) #view #cz52p{min-height:46px!important;padding-top:4px!important;padding-bottom:4px!important}
${BL} #view > .stack:has(> #siBack){display:grid!important;grid-template-columns:1fr 1fr;gap:8px 10px!important}
${BL} #view > .stack:has(> #siBack) > *{grid-column:1/-1;margin:0!important}
${BL} #view > .stack:has(> #siBack) > #siBack, ${BL} #view > .stack:has(> #siBack) > #siAgain, ${BL} #view > .stack:has(> #siBack) > #siNext{grid-column:auto;min-height:52px!important;padding-top:4px!important;padding-bottom:4px!important}
${BL} #view > .stack:has(> #siBack) .pc76{width:40px!important;height:40px!important}
${BL} #view > .stack:has(> #siBack) .ln76{margin-top:2px!important;gap:6px!important}
${BL} #view > .stack:has(> #siBack) .rc88p{min-height:36px!important;min-width:40px!important;padding:0 6px!important;vertical-align:middle}
${BL} #view > .stack:has(> #siBack) > .small.muted{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
${BL} #view > .stack:has(#siRc) > .win:not(.stack){padding-top:8px!important;padding-bottom:8px!important}
${BL} #view > .stack:has(#siRc) .rc88p{min-height:36px!important;min-width:40px!important;padding:0 6px!important;vertical-align:middle}
</style>`;
const SIT0 = [
  ['intro:"Parque del Centenario, your first morning out alone. Buy a tinto from the vendor, and if she talks too fast, ask her to slow down."',
   'intro:"Parque del Centenario, tu primera mañana solo. Cómprale un tinto a la vendedora y, si habla muy rápido, pídele que te hable más despacio. · Your first morning out alone: buy a tinto, and if she talks too fast, ask her to slow down."'],
  ['[["You got a coffee, but she had to guess most of what you meant.","😐"],["Tinto in hand and you know where the bathroom is. Survival mode: on.","🙂"],["Tinto, price, bathroom, and a «que le vaya bien» on the way out. She says she\'ll save you a cup tomorrow.","😄"]]',
   '[["Te tomaste el tinto, pero ella tuvo que adivinar casi todo lo que querías decir. · You got your tinto, but she had to guess most of what you meant.","😐"],["Tinto en la mano y ya sabes dónde queda el baño. ¡Sobreviviste! · Tinto in hand and you know where the bathroom is. Survival mode: on.","🙂"],["Tinto, precio, baño y un «que le vaya bien» al despedirte. Dice que mañana te guarda un tintico. · Tinto, price, bathroom and a «que le vaya bien» on the way out. She\'ll save you a cup tomorrow.","😄"]]'],
];
const EDITS = [
  /* 3a, 3b */
  ['${think&&r.phase==="q"?"":`<p class="nar108 hz-nogl">${r.nh}</p>`}', '${think&&r.phase==="q"&&b.say?"":`<p class="nar108 hz-nogl">${r.nh}</p>`}'],
  ['const kind117=r.cold&&ws.some(', 'const kind117=r.cold&&!(r.i===0&&r.mem&&!r.mem.at)&&ws.some('],
  /* 4 */
  ['HZbr90.ans("s:"+tn[0],S.lv||1,o[1]===2,"cold",C.opts.length)', 'HZbr90.ans("s:"+tn[0],S.lv||1,o[1]===2,(window.HZk160a?HZk160a():"cold"),C.opts.length)'],
  ['<div class="small muted">They are in your album and come back in review.</div>', '<div class="small muted">Quedan en tu álbum y vuelven en el repaso. · They\'re saved in your album and come back in review.</div>'],
  ['Try again: polite openers and «qué pena con usted» change how people treat you.', 'Inténtalo otra vez: saludar bien y decir «qué pena con usted» cambia cómo te trata la gente. · Try again: polite openers and «qué pena con usted» change how people treat you.'],
  ...SIT0,
  /* 5 */
  ['About 8 minutes, three parts, DELE style: listening, reading and picking how to say it. Pass with 70% overall and at least 50% in each part. You can retake it anytime.',
   'Unos 8 minutos, tres partes, estilo DELE: escuchar, leer y escoger cómo decirlo. Pasas con 70 % en total y al menos 50 % en cada parte. Lo puedes repetir cuando quieras. · About 8 minutes, three parts: listening, reading and picking how to say it. Pass with 70% overall and 50% in each part; retake it anytime.'],
  ['Listen to «${esc(S.t)}». No text this time: just your ears. Play it as many times as you like, then answer.',
   'Escucha «${esc(S.t)}». Esta vez no hay texto: solo tus oídos. Ponlo las veces que quieras y luego contesta. · No text this time: play it as often as you like, then answer.'],
  ['document.getElementById("exNext").onclick=()=>{exStopAll();E.i=1;examRender()};return}', 'document.getElementById("exNext").onclick=()=>{exStopAll();E.i=1;examRender()};try{window.HZexf160a&&HZexf160a()}catch(e){}return}'],
  /* 6 */
  ['${esc(who)} teaches you first. Listen, say each line out loud, then try it for real.', 'Escucha, repite cada frase en voz alta y luego inténtalo de verdad. · Listen, say each line out loud, then try it for real.'],
  ['${esc(r.who||who)} says:</div>', '${esc(r.who||who)} dice:</div>'],
  ['<b>You can answer:</b>', '<b>Puedes contestar:</b>'],
  ['Think of your answer, then try it for real.</div>', 'Piensa tu respuesta y luego inténtalo de verdad. · Think of your answer, then try it for real.</div>'],
  /* 9 */
  ['"nar":"Wayuu women from La Guajira wove this {mochila} by hand.', '"nar":"Wayuu women from La Guajira make each {mochila} by hand.'],
  ['"end":"Everyone answers Amén.', '"end":"You prayed: O Christ God, bless the food and drink of your servants, for You are holy. Everyone answers Amén.'],
];
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('fx160a: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 70));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx160a: runtime must not use chance');
  new Function(rt);
  if (s.includes('<style id="fx160a">')) throw new Error('fx160a already applied');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx160a: no </body>');
  return s.slice(0, i) + CSS + '\n<script id="fx160a_rt">\n' + rt + '\n</script>\n' + s.slice(i);
}
module.exports = { patch, CSS, EDITS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx160a already applied');
  if (!s.includes('<style id="fx159b">') && !s.includes('<meta name="fx159b"')) throw new Error('fx160a: run after fx159b');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx160a_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx160a ok');
}
