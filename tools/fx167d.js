/* fx167d (s167 Dre fix loop 2, agent d: Spanish text and story logic). Late step after fx166c; runs before fx167e.
   Applies the Costeño advisor's rows (out/dre166/advisor_bc.md section A, the Paisa visitor, the strike bar; out/dre166/advisor_a.md
   rows owned by d) to text that is baked into the page (base game and modules built before the fx164 chain), plus story logic:
   1  Text rows: Paisa visitor (usted, «hermano», «hospedada»), Duván «¡Ay, qué…!», Doblaje «suelta la s» example taken from the line,
      the Mass «La paz sea contigo» distractor («Y con tu espíritu» is also right there, so it goes), campaign situations («Con permiso»,
      a reaction for «Gracias» / «Listo», «La señorita Rina»), the Sin red airport intro order, Detective / suerte / Confianza / Tierras /
      Ramiro / Abuela Carmen / «Menú» / strike bar lines, the «Estoy caliente» note Spanish first, Emily's day-1 line «empiezas con».
   2  Emily's count lines (fx118): one stat with one name («recuerdos de memoria»); 2 or fewer → the warm line with no number.
   3  Prayers and blessings never show in a «misses» list (day report and fight report): tools/fx167d_rt.js HZpray167d.
   4  «Visita de la suegra» → «Visita de la señorita Rina» (she lives in Florida and is visiting), with an English sub-line.
   5  ☰ Más: «Otro» (Truco del día) is a full-width row under the tip, in the D-pad's down path. fx166c's Spanish-first lines made
      Más page 2 taller, so the closed «Tu progreso» fold moved to the top of page 3; the pad scores a move as along + 2.2 x across,
      so Down from that full-width fold went to the full-width «Celebrar» and never to the small right-aligned «Otro»
      (fx152play_test B1). The fix holds for any page split and text size.
   Lines a recorded clip speaks are never changed (checked against the page's voice map; see out/dre166/d167_report.md).
   Every anchor goes through rep() and must match exactly once (repN: exactly n). Refuses to apply twice. Exports patch(s, rt).
   Usage: node tools/fx167d.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx167d" content="applied">';
const B = 'html body:not(#z167d):not(#y167d)';
const CSS = `<style id="fx167d">
/* ☰ Más · Truco del día: «Otro» is a full-width row under the tip, in the D-pad's down path from any full-width row above it
   (right-aligned, the pad's scoring sent Down past it to «Celebrar») */
${B} #view #tipBox>.row:has(>#tipNext){display:contents}
${B} #view #tipBox>.row>#tipNext{order:9;align-self:stretch;width:auto}
</style>`;

/* the Paisa visitor's own lines (p122_gente genConv), inserted into p122_gente's scope */
const PAISA = `
/* s167d (advisor): the Paisa visitor keeps «pues» and usted with a stranger and never says the coastal «mi llave» (the end card teaches
   that «mi llave» is the Costa's word): his own lines say «hermano» and use usted. Only his line [es, en]; the player's options stay. */
const PAISA167d=[["Huele a fritanga desde aquí. ¿Te provoca {c}?","Huele a fritanga desde acá. ¿Le provoca {c}?"],["Do you feel like {c}?","Feel like {c}?"],
 ["Tengo hambre, mi llave. ¿Tú ya probaste {c}?","Tengo hambre, parce. ¿Usted ya probó {c}?"],["I'm hungry, buddy.","I'm hungry, man."],["Well buddy,","Well, man,"],
 ["Hi there! Do you know where to eat well around here?","Hey, man! Know where to get good food around here?"],["Hey buddy, you came back!","Hey, man, you came back!"],
 /* s168 (advisor_167 rows 4-5): he uses the Paisa word for buddy on purpose (his end card says the Costa says «mi llave») and usted throughout:
    the heat, directions, prices, the return greeting, his goodbye. No coastal «¡Eche!», «Ajá», «mi vale» from him. */
 ["¡Eche, qué calor! Yo creo","¡Uy, qué calor! Yo creo"],["Ay, mi vale, con este solazo hasta","Uy, con este solazo, parce, hasta"],["My friend, in this blazing sun","Man, in this blazing sun"],
 ["¿Y tú qué haces para aguantar este calor?","¿Y usted qué hace pa' aguantar este calor?"],["¿Tú te la aguantas?","¿Usted se la aguanta?"],["¿no te parece?","¿no le parece?"],
 ["Si vas al mercado de Bazurto, coge una buseta y bájate donde veas mucha gente, ¿me entiendes?","Si va pa' Bazurto, coja una buseta y bájese donde vea mucha gente, ¿sí me entiende?"],
 ["Si buscas la muralla, sigue derecho y dobla a la derecha en la plaza, ¿entendiste?","Si busca la muralla, siga derecho y voltee a la derecha en la plaza, ¿sí me entendió?"],
 ["Llévate una gorra.","Llévese una gorra."],["Si te pierdes, pregunta por el Parque de Bolívar, todos saben","Si se pierde, pregunte por el Parque de Bolívar, todo el mundo sabe"],
 ["¿Quieres que te acompañe hasta la esquina?","¿Quiere que lo acompañe hasta la esquina?"],["Listo, entonces a la orden. Y si no lo encuentras, ¡me pegas un grito!","Listo, pues. Y si no lo encuentra, ¡me pega un grito!"],
 ["Mi llave, todo está carísimo:","Parce, todo está carísimo:"],["Buddy, everything is so expensive","Man, everything is so expensive"],["Ajá, ¿y tú cuánto pagaste por esa gorra?","Oiga, ¿y usted cuánto pagó por esa gorra?"],
 ["¡Ajá, mi llave, volviste!","¡Ey, parce, volvió!"],["¡Eche, mira quién apareció!","¡Uy, mire quién apareció!"],["¡Qué alegría verte otra vez!","¡Qué alegría verlo otra vez!"],
 ["te oí decir","le oí decir"],["que ya eres «","que ya es «"],["que ya resolviste","que ya resolvió"],["que ya dibujaste","que ya dibujó"],["Ya le ganaste","Ya le ganó"],["Sigue practicando, que vas muy bien.","Siga practicando, que va muy bien."],
 ["¡Que Dios te acompañe!","¡Que Dios lo acompañe!"],["Oye, me tocó ir a trabajar.","Oiga, me tocó irme."],["Hey, I have to go to work.","Hey, I've got to go."]];
function paisa167d(c,v){const w=v.slice();if(!c||c.pers!=="paisa")return w;for(let i=0;i<2;i++){let s=String(w[i]);PAISA167d.forEach(([a,b])=>{s=s.split(a).join(b)});if(i===0)s=s.replace(/\\bmi llave\\b/g,"parce").replace(/¿Te provoca\\b/g,"¿Le provoca");w[i]=s}return w}`;

/* [old, new] : each old must occur exactly once */
const EDITS = [
  /* ---- p122_gente: the Paisa visitor (b1, b3, b5, b9), Duván (b10) ---- */
  ['const CLOSE_W="A warm goodbye keeps the door open.";', 'const CLOSE_W="A warm goodbye keeps the door open.";' + PAISA],
  ['const vs=T.t[i].map(v=>{const vv=v.slice();', 'const vs=T.t[i].map(v=>{const vv=paisa167d(c,v);'],
  ['const cl=pick(R,CLOSE),cv=cl.slice();', 'const cl=pick(R,CLOSE),cv=paisa167d(c,cl);'],
  ['c.home?c.home+" (hospedado en "+c.barrio+")":c.barrio]', 'c.home?c.home+" ("+(c.f?"hospedada":"hospedado")+" en "+c.barrio+")":c.barrio]'],
  ['["Ay, ¡qué sonrisa tan bonita! Perdona', '["¡Ay, qué sonrisa tan bonita! Perdona'],
  ['const ov=pick(R,P.o);', 'const ov=paisa167d(c,pick(R,P.o));'],
  ['const v=mkVariant(R,[`${gr[0]}', 'const v=mkVariant(R,paisa167d(c,[`${gr[0]}'],
  ['"¿Nos conocemos? No tengo ni idea de quién es usted."],sl,', '"¿Nos conocemos? No tengo ni idea de quién es usted."]),sl,'],
  /* s168 (advisor_167 row 5): a tourist keeps to his own topics (all usted above) and never speaks a vendor's rows: on «la comida» and
     «el precio» only the first turn (his own hunger, his own prices); turns 2-3 are the stall talking («¿Lo quiere con todo?», «Si compras dos…») */
  ['const topId=R()<0.7?pick(R,P.top):pick(R,TKEYS),T=TOPICS[topId],k=1+Math.floor(R()*3);',
   'const topId=R()<0.7||c.pers==="paisa"?pick(R,P.top):pick(R,TKEYS),T=TOPICS[topId],k=((x,v)=>v?1:x)(1+Math.floor(R()*3),c.pers==="paisa"&&(topId==="comida"||topId==="precio"));'],
  /* ---- p122_dub: the «suelta la s» note quotes the line itself (b41) ---- */
  ['const x=m[(n||0)%m.length];return[x[1],x[2]]}',
   'const x=m[(n||0)%m.length];if(x===NOTES[0]){const ex167d=String(line).replace(/s(?=[\\s,.;:!?¿¡»]|$)/gi,"\'");return["Más costeño: suelta la s final: «"+ex167d+"»",x[2]]}return[x[1],x[2]]}   /* s167d */'],
  /* ---- the Mass sign of peace (fx98 fight pool reads it): «Y con tu espíritu» is a real answer there too (b18) ---- */
  ['["Y con tu espíritu.","That answers the priest. To your neighbor: «Y contigo también» or «La paz»."]',
   '["De nada.","That answers «gracias». To your neighbor: «Y contigo también» or «La paz»."]'],
  /* ---- p122_campana: situations (c B rows), the day report ---- */
  ['react:["Tu primo te cuenta algo. ¿Cómo reaccionas?","Your cousin tells you something. React."]',
   'react:["Fredo te cuenta algo increíble. ¿Cómo reaccionas?","Fredo tells you something wild. How do you react?"]'],
  ['const SITPH={"¿Me repite, por favor?":["Rina te dice algo y no lo oíste bien.","Rina says something and you didn\'t hear it well."],',
   'const SITPH={"¿Me repite, por favor?":["La señorita Rina te dice algo y no la oíste bien.","Miss Rina says something and you didn\'t hear her well."],\n' +
   ' /* s167d advisor: a moment that fits the answer */\n' +
   ' "Con permiso.":["Vas a pasar por delante de alguien mayor de la familia. ¿Qué dices?","You need to get past an older relative. What do you say?"],\n' +
   ' "Gracias.":["Te sirven un jugo bien frío. ¿Qué dices?","They pour you an ice-cold juice. What do you say?"],\n' +
   ' "Listo.":["Baye te dice: «Nos vemos a las ocho». ¿Qué le contestas?","Baye says: «See you at eight». What do you answer?"],'],
  /* s168 advisor_167 row 1: name each cousin */
  ['Treinta días. Hablaste con Rina, Tachi, los primos y Baye.', 'Treinta días. Hablaste con la señorita Rina, la tía Tachi, Fredo, Tari y Baye.'],
  ['log=R.log||[],ok=log.filter(x=>x.ok).length,miss=log.filter(x=>!x.ok).slice(0,8)',
   'log=(R.log||[]).filter(x=>x.ok||!(window.HZpray167d&&HZpray167d(x))),ok=log.filter(x=>x.ok).length,miss=log.filter(x=>!x.ok).slice(0,8)'],
  ['return dialog([{who,t:g[0]}],openIt)', 'return dialog([{who,t:g[0]+(g[1]?" ("+g[1]+")":"")}],openIt)'],
  /* ---- the fight report (aar47): prayers are not misses ---- */
  ['function aarHTML47(b){const L0=Object.entries(b.aar47||{});', 'function aarHTML47(b){const L0=Object.entries(b.aar47||{}).filter(([,x])=>x.ok||!(window.HZpray167d&&HZpray167d(x)));'],
  ['function aarRun47(b){const its=Object.keys(b.aar47||{}).filter(id=>!b.aar47[id].ok)',
   'window.HZaar167d=aarHTML47;   /* s167d test hook */\nfunction aarRun47(b){const its=Object.keys(b.aar47||{}).filter(id=>!b.aar47[id].ok&&!(window.HZpray167d&&HZpray167d(b.aar47[id])))'],
  /* ---- fx118: Emily's count lines, the Recuerdo moment, day 1 ---- */
  ['dialog([{who:"Emily",t:m===30?', 'dialog([{who:"Emily",t:window.HZmile167d?HZmile167d(m,a,rk):m===30?'],
  ['Sellos de recuerdo: ${a.stamps} · de memoria (en frío): ${a.cold}', 'Sellos de recuerdo: ${a.stamps} · frases de memoria: ${a.cold}'],   /* s168 advisor_167 row 3: one name, «frases de memoria» */
  ['casa:"del almuerzo en casa de Rina"', 'casa:"del almuerzo en la casa de la familia"'],
  ['"Hoy en La Campaña empiezas por: "', '"Hoy en La Campaña empiezas con "'],
  /* ---- base game ---- */
  ['{id:"uei",n:"Visita de la suegra",', '{id:"uei",n:"Visita de la señorita Rina",'],
  ['"Visita de la suegra":"Mother-in-law visit"', '"Visita de la señorita Rina":"Miss Rina is visiting (Emily\'s mom)"'],
  ['<b>Today in the barrio: ${esc(evNow().n)}</b>', '<b>Today in the barrio: ${esc(evNow().n)}</b>${evNow().id==="uei"?\'<div class="en154">Miss Rina is visiting (Emily&#39;s mom)</div>\':""}'],
  ['es:"Yo tengo una lista de nombres. Cada vez que aprendes, tacho uno. Faltan muchos, mijo.",en:"I keep a list of names. Every time you learn, I cross one out. Many are left, dear."',
   'es:"Yo tengo una lista de nombres. Cada vez que te aprendes uno, lo tacho. Faltan muchos, mijo.",en:"I have a list of names. Every time you learn one, I cross it off. Lots to go, dear."'],
  ['$("#menuBtn").textContent=passReady()?"Menu ("+passReady()+")":"Menu";', '$("#menuBtn").textContent=passReady()?"Menú ("+passReady()+")":"Menú";'],
  ['«Estoy caliente» about yourself sounds like \\"I\'m turned on\\" (or \\"I\'m mad\\"). For the heat, say «tengo calor».',
   'Para el clima se dice «tengo calor». «Estoy caliente» suena a otra cosa (y en Colombia también a «estar bravo»). · For the weather, say «tengo calor». «Estoy caliente» means something else (in Colombia it can also mean angry).'],
  ['page("Bienvenido a la costa, forastero",', 'page("Bienvenido a la Costa, forastero",'],
  /* señorita Rina lives in Florida: the lunch is at the family house (advisor_a 14/48) */
  ['c_almuerzo:mk("family","Almuerzo en casa de Señorita Rina",', 'c_almuerzo:mk("family","Almuerzo en la casa de la familia",'],
  ['"Almuerzo en casa de Señorita Rina":"Lunch at Señorita Rina\'s house"', '"Almuerzo en la casa de la familia":"Lunch at the family house"'],
  /* ---- p122_boss (Sin red 1 intro, in the order it happens), p122_det, p122_suerte ---- */
  ['fun:"Recién aterrizas: migración, el taxi y el primer tinto. Hace un calor tremendo y nadie habla despacio.",funEn:"You just landed: immigration, the taxi and your first coffee.',
   'fun:"Acabas de aterrizar: el primer tinto, migración y el taxi. Hace un calor tremendo y nadie habla despacio.",funEn:"You just landed: first tinto, immigration, the taxi.'],
  ['"Buenas. ¿Me regala un tinto, por favor?":"Morning. Can I get a coffee, please?"', '"Buenas. ¿Me regala un tinto, por favor?":"Hi. Can I get a coffee, please?"'],
  ['<div class="small muted">Coins only, no real money. Every game is played in Spanish; a miss never costs learning progress.</div>',
   '<div class="small muted">Here you win luck by understanding. Pick your game! (Coins only, no real money.) Every game is played in Spanish; a miss never costs learning progress.</div>'],
  /* ---- fx158b strike bar, fx129f Confianza, fx129b Ramiro ---- */
  ['¡Golpe! Pulsa cuando quieras: en el dorado pega más</div><span class="hz-gl" data-l96="1" style="text-align:center">Strike! No rush, press any time: gold hits harder</span>',
   '¡Golpe! Dale cuando quieras: en la zona dorada pega más duro.</div><span class="hz-gl" data-l96="1" style="text-align:center">Strike! No rush, hit it any time: the gold zone hits harder.</span>'],
  ['Every time you practise with someone in the family', 'Every time you practice with someone in the family'],
  ['bark:["¡Paseo en coche por la ciudad amurallada! Lucero y yo lo llevamos.",', 'bark:["¡Paseo en coche por la Ciudad Amurallada! Lucero y yo lo llevamos.",'],
];
/* [old, new, n] : old must occur exactly n times */
const EDITS_N = [
  ['Remember ${E(c.E.title)}? ${E(b.who)} said…', 'Remember ${E(window.HZrcEn167d?HZrcEn167d(c):c.E.title)}? ${E(b.who)} said…', 2],
];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx167d: anchor not found: ' + a.slice(0, 80));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx167d: anchor matches more than once: ' + a.slice(0, 80));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function repN(s, a, b, n) {
  const k = s.split(a).length - 1; if (k !== n) throw new Error('fx167d: anchor found ' + k + ' times, expected ' + n + ': ' + a.slice(0, 80));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt) || /Math\.random/.test(PAISA)) throw new Error('fx167d: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx167d: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx167d: runtime contains a closing script tag');
  new Function(rt); new Function(PAISA);
  if (s.includes(MARK) || s.includes('<style id="fx167d">') || s.includes('paisa167d(')) throw new Error('fx167d already applied');
  if (!s.includes('<script id="fx166c_rt">')) throw new Error('fx167d: run after fx166c');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  for (const [a, b, n] of EDITS_N) s = repN(s, a, b, n);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx167d: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx167d_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, CSS, MARK, EDITS, EDITS_N, PAISA };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx167d already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx167d_rt.js'), 'utf8')));
  console.log('fx167d ok');
}
