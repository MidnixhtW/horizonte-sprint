/* fx168f (s168 Dre fix loop 3, agent f). Late step after fx167e. Text and logic baked into the page before the chain (base game,
   fx126c, p122_campana) are fixed here by anchors; chain files (fx164*-fx167*) were edited in place (see out/dre166/f168_report.md).
   1  Wild fights on a fresh save: fx126c's foe themes add two questions after fx166b's chapter-0 / studied filter; until 8 items are
      studied the theme questions obey the same limit, and a foe whose theme has nothing that fits fights without its theme
      (tools/fx168f_rt.js HZtheme168f).
   2  Señorita Rina lives in Florida: the week-3 Giro «La mesa llena» and her arrival line at the family house are framed as her visit
      to Cartagena (as fx164b / fx167d frame «Comida y mesa»); the table is the family's lunch while she visits, so Baye (location never pinned
      that week) is not at it.
   3  The base street quiz «La suegra's practice round» is «Práctica con la señorita Rina» (Spanish first, she says she is visiting,
      no number she can't keep); the Spire event of the same name is «Ronda relámpago». Nothing says «suegra» any more.
   4  fx161b_test L5 fit (CSS, see below).
   Lines a recorded clip speaks are never changed (Rina's «¡Ay, mijo, llegaste!…» keeps its text and clip; the visit line comes before it).
   Every anchor goes through rep() and must match exactly once. Refuses to apply twice. Exports patch(s, rt).
   Usage: node tools/fx168f.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx168f" content="applied">';
/* 4  fx161b_test L5: a battle after a wrong pick on a conjugation card ran 849 px at ts2 (c:9A:0 «mezcla»; the copy before fx166 does
      the same, so no loop-1/2 text did it: the test draws a random card and loop 2's run drew this one). The card's prompt carries
      fx161c's Spanish frame + its English sub-line (up to 3 lines at ts2) and fx164a's answer box repeats that English
      (««mezcla»: mezclar, he / she / you formal…»). Once the answer box is up, at the large text sizes the prompt's English
      sub-line steps aside (the box says it); nothing else changes. */
const B = 'html body:not(#z168f):not(#y168f)';
const CSS = `<style id="fx168f">
${B}:is(.ts1,.ts2) #view .bt:has(>.why) #qtxt .en154.s161c{display:none}
</style>`;
const VISIT = 'La señorita Rina vino de visita desde la Florida: hoy almuerza con ustedes en la casa de la familia. (Miss Rina is visiting from Florida: today she has lunch with you at the family house.)';
const QUIZ_ES = '¡Mijo! Como estoy de visita, te tengo un quiz sorpresa: tres preguntas, aquí mismo en la calle. Si aciertas las tres, te ganas un premio.';
const QUIZ_EN = 'Son! Since I\'m visiting, I\'ve got a surprise quiz for you: three questions, right here on the street. Get all three right and you win a prize.';
const QUIZ_OLD = '¡Mijo! Surprise quiz from your future suegra. Three questions, right here on the street. Ace all three for $50.';
/* [old, new] : each old must occur exactly once */
const EDITS = [
  /* ---- 1 fx126c: the foe's theme questions on a fresh save ---- */
  ['  let extra=[];if(T.bank)extra=bank(T.bank).slice(0,2);else if(T.chs)extra=byCh(T.chs).slice(0,2);',
   '  let extra=[];if(T.bank)extra=bank(T.bank);else if(T.chs)extra=byCh(T.chs);if(window.HZtheme168f)extra=HZtheme168f(extra);extra=extra.slice(0,2);   /* s168f */\n' +
   '  if((T.bank||T.chs)&&!extra.length){b.twist=null;renderBattle();return}'],
  /* ---- 2 p122_campana: «La mesa llena» is her visit ---- */
  ['"Hoy está toda la familia en la mesa y todos te hablan. Tienes tres ❤: cada «casi» te cuesta uno. Si llegas al final con uno, ganas la mesa."',
   '"La señorita Rina vino de visita desde la Florida y hoy almuerzan todos en la casa de la familia. Todos te hablan. Tienes tres ❤: cada «casi» te cuesta uno. Si llegas al final con uno, ganas la mesa."'],
  ['"The whole family is at the table and everyone talks to you. You have three ❤; each miss costs one. Reach the end with one left and you win the table."',
   '"Miss Rina is visiting from Florida, and today everyone has lunch at the family house. Everyone talks to you. You have three ❤; each miss costs one. Reach the end with one left and you win the table."'],
  ['T=famTurns162(n,null,4,salt);const met=(D()?D().trees:[]).filter(t=>t.day<=n&&t.curveballs.length);',
   'T=famTurns162(n,["rina","tachi","cousins","emily","fredo","tari"],4,salt);const met=(D()?D().trees:[]).filter(t=>t.day<=n&&t.curveballs.some(c=>c.who!=="baye"));   /* s168f: Baye is not at the table during the Rina visit */'],
  ['if(met.length){const t=met[(n+(salt||0))%met.length],j=(n+(salt||0))%t.curveballs.length;',
   'if(met.length){const t=met[(n+(salt||0))%met.length],cj168f=t.curveballs.map((c,i)=>i).filter(i=>t.curveballs[i].who!=="baye"),j=cj168f[(n+(salt||0))%cj168f.length];'],
  ['if(g==="mesa")return who("rina");', 'if(g==="mesa")return {b:"ct_casa",place:"🏠 Visita de la señorita Rina"};   /* s168f */'],
  /* her arrival line at the family house: the visit is said first, then her recorded line plays */
  ['{play([g[0]]);return dialog([{who,t:g[0]+(g[1]?" ("+g[1]+")":"")}],openIt)}',
   '{const ln168f={who,t:g[0]+(g[1]?" ("+g[1]+")":"")};if(k==="rina")return dialog([{who:"🏠 Visita",t:' + JSON.stringify(VISIT) + '}],()=>{play([g[0]]);dialog([ln168f],openIt)});play([g[0]]);return dialog([ln168f],openIt)}'],
  /* ---- 3 base game: the street quiz and the Spire event ---- */
  ['"La suegra\'s practice round":"Mother-in-law\'s practice round"', '"Práctica con la señorita Rina":"Practice round with Miss Rina","Ronda relámpago":"Lightning round"'],
  ['"Perfecto. La suegra is impressed.":"Perfect. The mother-in-law is impressed.","La suegra noticed. Your misses went to El Café.":"The mother-in-law noticed. Your misses went to El Café."',
   '"Perfecto. La señorita Rina is impressed.":"Perfect. Miss Rina is impressed.","Perfecto. La señorita Rina quedó encantada.":"Perfect. Miss Rina is impressed.","La señorita Rina noticed. Your misses went to El Café.":"Miss Rina noticed. Your misses went to El Café."'],
  [JSON.stringify(QUIZ_OLD) + ':"Son! Surprise quiz from your future mother-in-law. Three questions, right here on the street. Ace all three for $50."',
   JSON.stringify(QUIZ_ES) + ':' + JSON.stringify(QUIZ_EN)],
  ['msg="Perfecto. La suegra is impressed."}else{title="Practice round: casi";msg="La suegra noticed. Your misses went to El Café."}',
   'msg="Perfecto. La señorita Rina is impressed."}else{title="Practice round: casi";msg="La señorita Rina noticed. Your misses went to El Café."}'],
  ['sp.ev={t:"La suegra\'s practice round",', 'sp.ev={t:"Ronda relámpago",'],
  ['mini("La suegra\'s practice round",3,', 'mini("Ronda relámpago",3,'],
  ['dialog([{who:"Señorita Rina",t:' + JSON.stringify(QUIZ_OLD) + '}]', 'dialog([{who:"Señorita Rina",t:' + JSON.stringify(QUIZ_ES) + '}]'],
  ['title:"La suegra\'s practice round · "+LVN[curFL()]', 'title:"Práctica con la señorita Rina · "+LVN[curFL()]'],
  [' "Perfecto. La suegra is impressed.":"Perfecto. La suegra quedó encantada.",', ' "Perfecto. La señorita Rina is impressed.":"Perfecto. La señorita Rina quedó encantada.",'],
  [' "La suegra noticed. Your misses went to El Café.":"Lo que fallaste se fue a El Café para repasarlo.",', ' "La señorita Rina noticed. Your misses went to El Café.":"Lo que fallaste se fue a El Café para repasarlo.",'],
];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx168f: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx168f: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx168f: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx168f: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx168f: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes(MARK) || s.includes('<script id="fx168f_rt">') || s.includes('<style id="fx168f">')) throw new Error('fx168f already applied');
  if (!s.includes('<script id="fx167e_rt">')) throw new Error('fx168f: run after fx167e');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx168f: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx168f_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, MARK, CSS, EDITS, VISIT, QUIZ_ES, QUIZ_EN };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx168f already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx168f_rt.js'), 'utf8')));
  console.log('fx168f ok');
}
