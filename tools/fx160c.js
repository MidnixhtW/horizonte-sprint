/* fx160c (s146, Dre agent C): the later-day game, the luck games, Doblaje's empty state and «La gente».
   1. Chance is never sold (La suerte costeña, tools/p122_suerte.js): El chance and Raspa y gana keep 3 a day but the extra tries are
      free (they cost 5 coins each); Dominó loses its coin stakes: Baye puts up a $10 prize for 3 games a day, a loss costs nothing,
      and the screen is «Dominó con Baye». Baye's taunts get small English sub-lines (en154) from tools/fx160c_rt.js.
   2. Doblaje on a fresh save was a dead end: the empty booth now has «🎬 Vamos: <first scene not played>» (opens the scene; A is focused).
   3. «Tu gente» read like developer notes («gente generada al azar con una mezcla de rasgos…», «Receta», «Función», «al azar · random»):
      plain Spanish-first labels, still marking every generated neighbour with 🎲.
   4. Libreta: the stage legend and the two empty lines were English only; now Spanish first with an en154 sub-line.
   5. CSS (prefix html body:not(#z160c)): the Repaso / quick-check answers (#chk51 frame, button[data-c48]) were 12 px text in 52 px
      bars, and the answered state (with a word picture) ran to 849 / 863 px tall at default / Larger text; answers are 16 px and sit
      2 x 2, the answered state is compact, so the screen fits 1280x800 at all three sizes.
   Every anchor matches exactly once (the Dominó title: exactly 5, all in p122_suerte). Refuses to apply twice. Run after fx159b
   (never writes the old mic glyph). Spanish checked by the costeño advisor (s146).
   Usage: node tools/fx160c.js [page.html]   Exports patch(s, rt) for tools/fx160c_test.js. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx160c" content="applied">';
const B = 'html body:not(#z160c)', BIG = 'html body:is(.ts1,.ts2):not(#z160c)', R = '#view>.stack:has(>#chk51)';
const CSS = `<style id="fx160c">
/* Repaso / quick check: readable answers, the four answers 2 x 2 so the answered state (with its picture) fits 800 px at every text size */
${B} ${R} button.btn.wide[data-c48]{font-size:16px!important;line-height:1.25!important;min-height:44px!important;padding:8px 14px!important}
${B} ${R}{gap:8px!important}
${B} ${R}>.stack:has(>button[data-c48]){display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px!important}
${B} ${R}>.stack:has(>button[data-c48])>button{margin:0!important}
/* once answered: the «relaxed check» line has done its job, the word and its picture sit on one row, a slimmer Siguiente */
${B} ${R}:has(#cf48>.win)>.small.muted{display:none!important}
${B} ${R} #cf48>.win{padding-top:8px!important;padding-bottom:8px!important;gap:4px!important}
${B} ${R} #cf48 .rc88{display:flex!important;align-items:center;gap:4px 12px;flex-wrap:wrap}
${B} ${R} #cf48 #cn48{min-height:0!important;padding-top:6px!important;padding-bottom:6px!important}
${BIG} ${R}>.win{padding-top:8px!important;padding-bottom:8px!important}
/* Doblaje: the new «Vamos» button in the empty booth */
${B} #dj122 #dj160c{margin-top:4px}
</style>`;
const DOM_T = '🁫 Dominó con apuesta"', DOM_N = 5;
const SRC = [
  /* ---- 1. chance never sold ---- */
  ['const KEYS="abcd",CH_COST=5,CH_MAX=3,CH_ONE=12,CH_JP=300,CH_P1=.18,CH_PJ=.01,SC_COST=5,SC_P=.22,SC_MAX=3,DM_TIERS=[0,5,10,20],',
   'const KEYS="abcd",CH_COST=0,CH_MAX=3,CH_ONE=12,CH_JP=300,CH_P1=.18,CH_PJ=.01,SC_COST=0,SC_P=.22,SC_MAX=3,DM_TIERS=[0,10],'],
  ['left>0?" · otro cuesta $"+CH_COST:', 'left>0?(left>1?" · los otros también son gratis":" · el otro también es gratis"):'],
  ['"🎟 Otro chance · $"+CH_COST', '"🎟 Otro chance gratis"'],
  ['" · otra cuesta $"+SC_COST+"."', '(left>1?" · las otras también son gratis.":" · la otra también es gratis.")'],
  ['"🪙 Tarjeta · $"+SC_COST', '"🪙 Otra tarjeta gratis"'],
  /* dominó: Baye pays the prize, a loss costs nothing, 3 prize games a day */
  ['function dmStart(tier){const stake=DM_TIERS[tier]||0;if(stake>cash())return{err:"cash"};if(stake)suCash(-stake);',
   'function dmStart(tier){const stake=(DM_TIERS[tier]||0)&&window.HZdmTake160c&&HZdmTake160c()?DM_TIERS[tier]:0;'],
  ['if(win&&g.stake)suCash(g.stake*2);d.dmN++;if(win)d.dmW++;d.dmNet+=win?g.stake:-g.stake;',
   'if(win&&g.stake)suCash(g.stake);d.dmN++;if(win)d.dmW++;d.dmNet+=win?g.stake:0;'],
  ['suSave();return{win,delta:win?g.stake:-g.stake}}', 'suSave();return{win,delta:win?g.stake:0}}'],
  ['<p>«Ven, mijo, juguemos una partida. ¿Cuánto apuestas?»</p><div class="small muted">Dominoes with Baye: answer his taunts (in usted). Tiles are pure luck; betting is your choice only.</div>',
   '<p>«Ven, mijo, echemos una partida. Si me ganas, te doy unas moneditas.»</p><div class="small muted en154">Dominoes with Baye: answer his teasing (in usted). Win and Baye pays a small prize; lose and you pay nothing.</div>'],
  ['${DM_TIERS.map((s,i)=>`<button class="opt" data-t="${i}"${s>cash()?" disabled":""}><span class="k">${KEYS[i].toUpperCase()}</span><span class="c108">${s?"Apuesta "+i+": $"+s:"Amistoso: sin monedas"}</span></button>`).join("")}',
   '${DM_TIERS.map((s,i)=>{const L=window.HZdmLeft160c?HZdmLeft160c():0,no=s&&!(L>0);return `<button class="opt" data-t="${i}"${no?" disabled":""}><span class="k">${KEYS[i].toUpperCase()}</span><span class="c108">${s?(no?"Por hoy a Baye no le quedan moneditas. Mañana sí.":"Por el premio de Baye: $"+s+" · quedan "+L+" hoy"):"Amistoso: sin premio"}</span></button>`}).join("")}'],
  ['Gana quien junte ${DM_WIN} fichas de ${DM_TURNS}. Cada ficha es pura suerte (50/50), aciertes o no: ${pct(dmP())} de ganar la partida.',
   'Gana el primero que se lleve ${DM_WIN} de ${DM_TURNS} rondas. Es pura suerte (50/50): no depende de si respondes bien (${pct(dmP())} de ganar la partida). Si pierdes, no pagas nada.'],
  ['suBindOpts(DM_TIERS.length,i=>{if(DM_TIERS[i]>cash())return;', 'suBindOpts(DM_TIERS.length,i=>{if(DM_TIERS[i]&&!(window.HZdmLeft160c&&HZdmLeft160c()>0))return;'],
  ['${g.stake?" · apuesta $"+g.stake:""}', '${g.stake?" · premio $"+g.stake:""}'],
  ['<div class="small muted">Baye is teasing you. Pick your reply.</div>',
   '<div class="small muted en154">${suE((window.HZdmEn160c||{})[x.t]||"Baye is teasing you.")} · Pick your reply.</div>'],
  ['const r=g.res,from=cash()-(r.win?g.stake*2:0);', 'const r=g.res,from=cash()-(r.win?g.stake:0);'],
  ['${r.win?"+$"+g.stake:"-$"+g.stake} → $<span id="su123coins">${cash()}</span></p>',
   '${r.win?"+$"+g.stake+" → $<span id=\\"su123coins\\">"+cash()+"</span>":"<span style=\\"font-size:15px\\">Esta vez no hubo premio, pero no perdiste nada.</span>"}</p>'],
  /* ---- 2. Doblaje empty booth: a way to the first scene ---- */
  ['y sus líneas llegan a la cabina. · Finish a neighbourhood scene and its lines come to the booth.</p>`}',
   'y sus líneas llegan a la cabina. · Finish a neighbourhood scene and its lines come to the booth.</p>${window.HZdjGoBtn160c?HZdjGoBtn160c():""}`}'],
  ['if(!all.length)djFocus("#djx")}', 'if(!all.length)djFocus(document.getElementById("dj160c")?"#dj160c":"#djx")}'],
  /* ---- 3. Tu gente: plain labels ---- */
  ['const legend=`<div class="small hz-nogl" lang="es"><b>🎲</b> = gente generada al azar con una mezcla de rasgos (nombre, oficio, personalidad, manía, look) · <b>⭐</b> = personajes de la historia (Emily, Rina, Baye…)<div class="muted">🎲 = randomly generated from a mix of traits (name, job, personality, quirk, look) · ⭐ = story cast</div></div>`;',
   'const legend=`<div class="small hz-nogl" lang="es"><b>🎲</b> = vecinos con los que te cruzas en la calle; cada uno es distinto · <b>⭐</b> = Emily, su familia y la gente de la historia<div class="muted en154">🎲 = neighbours you run into on the street, each one different · ⭐ = Emily, her family and the story cast</div></div>`;'],
  ['🎲 Gente del barrio · al azar <span class="small muted">· random</span>', '🎲 Del barrio'],   /* one short tag for anyone (Nayibe, Dayana, don Toño): the legend on «Tu gente» says what 🎲 means */
  ['<b>Receta:</b>', '<b>Quién es:</b>'],
  ['Recipe: job · personality · barrio', 'Who: job · personality · barrio'],
  ['<b>Función:</b>', '<b>Lo que hace por ti:</b>'],
  ['gnfn small">Función: ', 'gnfn small">Lo que hace por ti: '],
  /* ---- 4. Libreta: Spanish first ---- */
  ['<div class="small muted">🌱 seen once · 🔎 seen again · ✋ you picked it right · ⭐ right 3 times, on 2 different days. ×N counts the right picks that used the word.</div>',
   '<div class="small">🌱 la viste una vez · 🔎 la viste otra vez · ✋ la escogiste bien · ⭐ bien 3 veces, en 2 días distintos. ×N = las veces que la usaste bien.<div class="small muted en154">🌱 seen once · 🔎 seen again · ✋ picked right · ⭐ right 3 times on 2 different days · ×N = times you used it right</div></div>'],
  ['`<p class="small muted">Nothing yet. Visit the beach kiosco.</p>`',
   '`<p class="small muted">Todavía nada. Date una vuelta por el kiosco de la playa.<span class="en154"> · Nothing yet. Swing by the beach kiosco.</span></p>`'],
  ['`<p class="small muted">Nothing yet. Little sparkles hide near the places you visit.</p>`',
   '`<p class="small muted">Todavía nada. Hay brillitos escondidos cerca de los sitios que visitas.<span class="en154"> · Nothing yet. Little sparkles hide near the places you visit.</span></p>`']
];
function rep(s, a, b) {
  const k = s.split(a).length - 1;
  if (k !== 1) throw new Error('fx160c: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 70));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx160c: runtime must not use chance');
  if (/<\/script/i.test(rt)) throw new Error('fx160c: runtime contains a closing script tag');
  if (/\u{1F399}/u.test(rt + CSS + JSON.stringify(SRC))) throw new Error('fx160c: never write the old mic glyph');
  new Function(rt);
  if (s.includes('<style id="fx160c">') || s.includes(MARK)) throw new Error('fx160c already applied');
  for (const [a, b] of SRC) s = rep(s, a, b);
  const k = s.split(DOM_T).length - 1;
  if (k !== DOM_N) throw new Error('fx160c: Dominó title matched ' + k + 'x (want ' + DOM_N + ')');
  s = s.split(DOM_T).join('🁫 Dominó con Baye"');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx160c: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx160c_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, CSS, SRC };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx160c_rt.js'), 'utf8')));
  console.log('fx160c ok');
}
