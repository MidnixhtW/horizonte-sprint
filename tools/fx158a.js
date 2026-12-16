/* fx158a (s144, Dre agent A: fresh save, first ten minutes, La Campaña, scenes, Libreta, Cazapalabras).
   1. First-minutes toasts (old FTUE) Spanish first with an English sub-line.
   2. Escucha: after «No le entendí» shows the English, «Le entendí» goes away so A lands on ▶ Siguiente; «Lo cogí» -> «Le entendí»
      (costeño advisor: «lo cogí» reads "I grabbed it"); «¿Qué diría?» -> «¿Qué significa?»; the miss line «Casi. Era esta; vas bien.»
   3. Árbol: a reply that also fits the question (advisor table in fx158a_rt.js) is never offered as a wrong option; curveballs pass their index.
   4. Bendición: Tía Tachi (not Baye) passes the first plate at señorita Rina's table (rule: never Rina and Baye sharing a home).
   5. «Mango jugo» English-order slip; Libreta «Empty.» -> «Vacía · Empty.»
   6. Cazapalabras: no story-line emoji on words (every word of a story line got that line's picture: «🍲 dios», «🐠 tan», «⏰ porque»);
      intro and «no catches yet» Spanish first.
   6b. Tu historia: «Ya la dije» comes before the English toggle, so A on a recall line is «Ya la dije», not English (help).
   6c. Lancha and Bóvedas narration no longer spells out the answer (nueve / ochenta mil; derecho / izquierda) before the pick (advisor).
   7. «Remember it» aids go through HZmem158a (fx158a_rt.js): no “"..."” doubled quotes, no yo-form «Lesson hook» on a tú/ellos item,
      no letter link on a word cut at an accent («canci»).
   8. CSS: the top HUD never runs past 1280 px (info chips shrink with an ellipsis, buttons keep their size): on Día 1 «Parte 1» pushed
      Mandados and Menú off screen and made the page scroll sideways; campaign buttons that carry their own «· english» sub-line don't get
      a second auto-gloss («▶ Siguiente · next / Next»).
   Exact-string anchors (each must match exactly once). Refuses to apply twice. Exports patch(s, rt) for the test. Run after fx157c. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx158a" content="applied">';
const B = 'html body:not(#z158a)';
const CSS = `<style id="fx158a">
${B} .hud.win{min-width:0}
${B} .hud.win>.row{flex-wrap:nowrap!important;min-width:0;flex:1 1 auto}
${B} .hud.win>.row>.chip{min-width:0;flex:0 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${B} .hud.win>.row>.btn{flex:0 0 auto}
${B} #view button[data-cp]:has(>span.small)>.hz-gl[data-l96]{display:none}
</style>`;
const EDITS = [
  ['toast("Good move. Now talk to someone nearby.")', 'toast("¡Eso! Ahora háblale a alguien. · Now talk to someone nearby.")'],
  ['toast("Nice chat. Now answer one question to earn your first reward.")', 'toast("¡Buena charla! Ahora acierta una respuesta y te llevas tu primer premio. · Now get one answer right for your first reward.")'],
  ['toast("Starter bonus: +$25 and +20 XP. You\'re ready!")', 'toast("Premio de bienvenida: +$25 y +20 XP. ¡Listo! · Starter bonus. You\'re ready!")'],
  ['<button class="btn gold" data-cp="got">👍 Lo cogí <span class="small">· got it</span></button><button class="btn" data-cp="nogot">${CP.gloss?"▶ Siguiente":"🤔 No lo cogí"}',
   '${CP.gloss?"":`<button class="btn gold" data-cp="got">👍 Le entendí <span class="small">· got it</span></button>`}<button class="btn${CP.gloss?" gold":""}" data-cp="nogot">${CP.gloss?"▶ Siguiente":"🤔 No le entendí"}'],
  ['"Lo cogiste todo."', '"Le entendiste todo."'],
  ['👆 ¿Qué diría?', '👆 ¿Qué significa?'],
  ['Casi. Esta es, y seguimos igual.', 'Casi. Era esta; vas bien.'],
  ['function distract(right,tid,n,qi){n=n||2;const bad=new Set(right.map(NORM)),t=tid&&treeBy(tid),same=[];',
   'function distract(right,tid,n,qi){n=n||2;const bad=new Set(right.map(NORM)),t=tid&&treeBy(tid),same=[];try{(window.HZok158a?HZok158a(tid,qi):[]).forEach(x=>bad.add(NORM(clean(x))))}catch(_){}'],
  ['opts:mkOpts(right,distract([right.es],cb._t)),', 'opts:mkOpts(right,distract([right.es],cb._t,2,"cb"+k)),'],
  ['Everyone answers Amén. Baye passes you the first {plato}.', 'Everyone answers Amén. Tía Tachi passes you the first {plato}.'],
  ['`<p class="small muted">Empty.</p>`', '`<p class="small muted">Vacía · Empty.</p>`'],
  ['const emo56=w=>EMO56[w]||storyEmo56()[w]||"";', 'const emo56=w=>EMO56[w]||"";'],
  ["Every word you meet lands here. It only moves up when you show you know it: catch it by getting it right on a later day without looking it up, then say it yourself in Dilo tú. Look it up again later and it slips back. No grades, just what's really yours.",
   "Aquí cae cada palabra que oyes. Sube cuando demuestres que es tuya: la atrapas si otro día la aciertas sin buscarla, y luego otro día la dices tú (🎙 Sombra o 🧠 Pensar). Si la vuelves a buscar, baja. <span class=\"hz-nogl\">· Every word you meet lands here; it moves up only when you get it right on a later day without looking, then say it yourself. Look it up again and it slips back.</span>"],
  ['`<div class="win small">No catches yet. A catch happens when a word you met on an earlier day comes back and you get it right without tapping it.</div>`',
   '`<div class="win small">Todavía no has atrapado ninguna. Pasa cuando una palabra de otro día vuelve y la aciertas sin buscarla. <span class="muted">· No catches yet: a word from an earlier day comes back and you get it right without tapping it.</span></div>`'],
  ['  return out}\nfunction memHTML(it,pickT){', '  return window.HZmem158a?HZmem158a(out,it):out}\nfunction memHTML(it,pickT){'],
  ['Elige una carta para oírla.', 'Escoge una carta para oírla.'],
  ['<div class="row" style="gap:6px">${enBtn()}</div><div class="pix" style="font-size:14px">💭 Dila en voz alta, de memoria</div><button class="btn gold wide" data-cp="show">👁 Ya la dije · mostrar</button>',
   '<div class="pix" style="font-size:14px">💭 Dila en voz alta, de memoria</div><button class="btn gold wide" data-cp="show">👁 Ya la dije · mostrar</button><div class="row" style="gap:6px">${enBtn()}</div>'],
  ['The {lancha} leaves at {nueve} in the morning. {ochenta mil} pesos, there and back.', 'The lanchero tells you when the {lancha} leaves and what it costs, there and back.'],
  ['He points {derecho}, holds up three fingers, then turns his hand to the {izquierda}.', 'He points the way and counts the blocks on his fingers.'],
];
const TWICE = [['Mango {jugo} tonight.', 'Fresh {jugo} tonight.', 2]];
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('fx158a: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 70));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx158a: runtime must not use chance');
  new Function(rt);
  if (s.includes('<style id="fx158a">')) throw new Error('fx158a already applied');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  for (const [a, b, n] of TWICE) s = rep(s, a, b, n);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx158a: no </body>');
  return s.slice(0, i) + CSS + '\n<script id="fx158a_rt">\n' + rt + '\n</script>\n' + s.slice(i);
}
module.exports = { patch, CSS, EDITS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx158a already applied');
  if (!s.includes('<meta name="fx157c"')) throw new Error('fx158a: run after fx157c');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx158a_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx158a ok');
}
