/* fx159a (s145, Dre agent A: Las Tierras, El Director, bosses).
   1. Las Tierras fights: a reply that also answers the heard line is never offered as a wrong option. Before, «¿Qué le provoca?»
      offered «Un tinto, por favor. Gracias.» (the boss_0 answer) as a miss next to «¿Me regala un tinto, por favor?»; «¿Y de dónde es
      usted?» offered «Soy de Estados Unidos.»; «¿Cómo está hoy?» offered «Muy bien, gracias a Dios. ¿Y usted cómo está?»; «Que Dios lo
      bendiga» offered «Amén. Igualmente, tía.». Table of interchangeable question/answer kinds in fx159a_rt.js (HZalt159a).
   2. Region screen: «🌀 Ronda del barrio» is one wide button (Spanish first). Its small «Entrar» at the far right pulled the D-pad:
      from it, Up jumped to «Mapa» and Down from «Mapa» jumped back, so the region's places could not be reached on the pad.
   3. «Lo que se te escapó» (after a fight / boss) lays the missed lines out two per row; the boss win screen scrolled (895 px).
      Footer line and «Tu oído» texts Spanish first.
   4. Hub: the filled «Tu oído» card sits beside the rumour (col 3) instead of under it; the hub scrolled to 1013 px and the
      «Primero escucha» / «Ver» toggles were off screen.
   5. 💭 Recuerdo / 🔥 Reto: fx157c's three-column Director layout also hit the Recuerdo screen (class ai118), squeezing it into a
      357 px strip. B / X / Y now answer the option they label (B used to leave the screen and drop the recall).
   6. Sin red: «queda 1 turno»; the turn reveal and the result list fit 1280x800 at Large text (were 829 / 942 px).
   Exact-string anchors (each must match exactly once). Refuses to apply twice. Exports patch(s, rt) for the test. Run after fx158b. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx159a" content="applied">';
const B = 'html body:not(#z159a)';
const BB = 'html body:not(#z159a):not(#y159a):not(#x159a):not(#w159a)';
const CSS = `<style id="fx159a">
${BB} #view .stack.e108.ai118{columns:auto!important;column-count:auto!important;display:flex!important;flex-direction:column;max-width:860px;margin:0 auto}
${BB} #view #tz-root:has(> .tz-card > svg) > .tz72r + .tz-card{grid-column:3;gap:3px!important}
${BB} #view #tz-root:has(> .tz-card > svg) > .tz72r + .tz-card > .row{gap:6px!important;flex-wrap:nowrap!important;font-size:13px;line-height:1.3}
${BB} #view #tz-root:has(> .tz-card > svg) > .tz72r + .tz-card > .row > span:first-child{flex:1 1 auto!important;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${BB} #view #tz-root:has(> .tz-card > svg) > .tz72r + .tz-card > .row > .tz73bar{flex:0 0 64px!important}
${BB} #view #tz-root:has(> .tz-card > svg) > .tz72r + .tz-card > .row > b{flex:0 0 40px!important}
${B} #tz-root .tz-ronda159a .small{font-weight:400;opacity:.85}
${B} #tz-root .tz-ronda159a{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;text-align:left;padding:10px 14px}
${B} #tz-root .tz-ronda159a>b{font-size:var(--fs-md,16px)}
${B} #tz-root .dbf159a{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px}
${B} #tz-root .dbf159a>.row{flex-wrap:nowrap!important;min-width:0}
${B} #tz-root .dbf159a .small.muted{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
${BB} #sr122 .sr-row{align-items:center;gap:8px}
${BB} #sr122 .sr-row>.btn.sm{min-height:38px!important;padding-top:2px!important;padding-bottom:2px!important}
${B} #sr122 .sr159g{display:grid;grid-template-columns:1fr 1fr;gap:2px 16px}
${B} #sr122 .sr159g>.small{margin-top:2px!important;min-width:0}
${B} #sr122 .sr159b{display:flex;gap:10px}
${B} #sr122 .sr159b>.btn{flex:1 1 0;margin:0}
</style>`;
const EDITS = [
  /* 1 */
  ['const others=allOks().filter(([o,k])=>o!==x.ok&&k!==x.k).map(([o])=>o);',
   'const others=allOks().filter(([o,k])=>o!==x.ok&&k!==x.k&&!(window.HZalt159a&&HZalt159a(x.say,o))).map(([o])=>o);'],
  /* 2 */
  ['return `<div class="tz-card stack" style="gap:8px"><div class="row" style="justify-content:space-between;align-items:center"><div><b>🌀 Ronda del barrio</b><div class="small muted">A new neighbor every time, with their own way of talking. Lines are picked for you by how well you know them.${n?" Rondas ganadas: "+n+".":""}</div></div><button class="btn sm gold" id="tzRonda">Entrar</button></div></div>`}',
   'return `<button class="btn tz-card tz-ronda159a" id="tzRonda"><b>🌀 Ronda del barrio · Entrar</b><span class="small muted">Un vecino nuevo cada vez, con su propia forma de hablar.${n?" Rondas ganadas: "+n+".":""} · A new neighbour every time; lines picked by how well you know them.</span></button>`}'],
  /* 3 */
  ['<div><b>Lo que se te escapó</b><div class="small muted">What got past you. Hear each one again.</div></div>${m.map((q,i)=>`<div class="row" style="gap:8px;align-items:flex-start">',
   '<div><b>Lo que se te escapó</b><div class="small muted">Escúchalas otra vez · What got past you. Hear each one again.</div></div><div class="dbf159a">${m.map((q,i)=>`<div class="row" style="gap:8px;align-items:flex-start">'],
  ['<div class="small muted">They come back first in your next fights.</div>',
   '</div><div class="small muted">Vuelven primero en tus próximas peleas. · They come back first in your next fights.</div>'],
  ['<div class="small muted">Your ear. Answer a few lines in fights and this shows how much of each place you understand.</div>',
   '<div class="small muted">Responde unas frases en las peleas y aquí ves cuánto le entiendes a la gente de cada lugar. · Answer a few lines in fights to see how much of each place you understand.</div>'],
  ['<div class="small muted">Your ear: about how much of each place you\'d understand at full speed, estimated from your answers so far.</div>',
   '<div class="small muted">Cuánto entiendes a velocidad normal · at full speed</div>'],
  ['<div class="small muted">${solid} line${solid===1?"":"s"} solid (next review a week or more away)</div>',
   '<div class="small muted">${solid} ${solid===1?"frase dominada":"frases dominadas"} · solid lines</div>'],
  ['Primero oyes. Las respuestas salen cuando las pidas, así entiendes antes de ver opciones. El reloj espera.<span class="hz-gl" data-l96="1">Listen first. The replies stay hidden until you ask, so you work out the meaning before you see choices. The timer waits.</span>',
   'Las respuestas salen cuando las pidas: primero entiendes, luego escoges.<span class="hz-gl" data-l96="1">Replies stay hidden until you ask: understand first, then choose.</span>'],
  ['+10 vida, +3 daño. One more tinto every 6 levels.', '+10 vida, +3 daño, un tinto más cada 6 niveles · +10 health, +3 damage, one more tinto every 6 levels.'],
  ['style="font-size:54px;filter:drop-shadow(0 0 18px rgba(244,220,143,.7))">🔥</div>', 'style="font-size:40px;line-height:1;filter:drop-shadow(0 0 18px rgba(244,220,143,.7))">🔥</div>'],
  /* boss win: portrait beside the line (the stacked card + four missed lines scrolled to 863 px at Large text) */
  ['<div class="tz-card stack" style="text-align:center"><div style="font-size:56px">${f.art}</div>${say(r.boss.die)}</div>',
   '<div class="tz-card row" style="gap:16px;align-items:center;flex-wrap:nowrap"><div style="font-size:44px;line-height:1;flex:0 0 auto">${f.art}</div>${say(r.boss.die)}</div>'],
  ['"Another region\'s fog thins."', '"La niebla se despeja en otra región. · Another region\'s fog thins."'],
  ['You made it to the end of Las Tierras. Ciclo+ starts the map over with tougher enemies and more pesos. Your level, deck and records stay.',
   '¡Llegaste al final de Las Tierras! Con Ciclo+ el mapa vuelve a empezar, con rivales más duros y más pesos; tu nivel y tus récords no se pierden. · You made it to the end. Ciclo+ starts the map over with tougher rivals and more pesos; your level and records stay.'],
  ['Keys 1–4 or A B X Y answer; 🔊 replays, 🐢 plays it slower.', 'A B X Y (or keys 1–4) answer, LB hears it again; 🔊 replays, 🐢 plays it slower.'],
  /* 6 */
  ['quedan ${left} ${left===1?"turno":"turnos"}', '${left===1?"queda":"quedan"} ${left} ${left===1?"turno":"turnos"}'],
  ['${rows?`<div style="text-align:left"><div class="lbl">Para oír otra vez</div>${rows}</div>`:""}',
   '${rows?`<div style="text-align:left"><div class="lbl">Para oír otra vez</div><div class="sr159g">${rows}</div></div>`:""}'],
  ['<button class="btn gold wide" id="sr-again" data-myv="1">🔁 Otra vez</button><button class="btn wide" id="sr-list" data-myv="1">Jefes</button>',
   '<div class="sr159b"><button class="btn gold wide" id="sr-again" data-myv="1">🔁 Otra vez</button><button class="btn wide" id="sr-list" data-myv="1">Jefes</button></div>'],
];
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('fx159a: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 70));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx159a: runtime must not use chance');
  new Function(rt);
  if (s.includes('<style id="fx159a">')) throw new Error('fx159a already applied');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx159a: no </body>');
  return s.slice(0, i) + CSS + '\n<script id="fx159a_rt">\n' + rt + '\n</script>\n' + s.slice(i);
}
module.exports = { patch, CSS, EDITS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx159a already applied');
  if (!s.includes('<meta name="fx158b"')) throw new Error('fx159a: run after fx158b');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx159a_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx159a ok');
}
