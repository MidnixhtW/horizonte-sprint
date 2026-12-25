/* fx169f (s169 overhaul, package f): La escalera is the headline progress again, scored by rubric v2 (out/briefs/rubric169.md).
   Late step after fx169a..e. Runtime and API documentation: tools/fx169f_rt.js. Data table: tools/fx169f_rubric.json
   (rubric v2 section 5, loaded as window.HZrubric169f before the runtime).
   1  esc91 (base page): its internals are exposed on HZesc91 (v1 level, step index, stories, drills); nvNow / escNext defer to
      the v2 level and the escalera order, so the Brújula card and the Hoy row show Nivel + letter.
   2  fx122 (base): the Parche rank is derived from the Nivel (rank r = Nivel 1,2,3,4,5,6,8,10; rank 1 = Nivel 2), the boss offer is
      the level-up check (all seven proofs met), the HUD rank / FP chip shows the Nivel, the hub's FP / pillars / ranks boxes become
      the headline, the seven proofs and the next check. fx122's own rank-up dialogs give way to the Nivel celebration.
   3  Every other player-facing rank / FP line: El Director (fx118), the menu headline (fx162c), the boss banner (fx162a), the Sin red
      list (p122_boss), the KO note (fx163a), the FP-adjust toast (fx164c), the campaign step card (fx164f), the rank locks (fx164e1),
      the campaign chip (fx126), Emily's milestones (fx167d) and the campaign tease (p122_campana).
   4  «Siguiente paso» (fx164e1's flow): the «1 paso» slot is the next escalera step (before day 30's Semana libre).
   Every anchor goes through rep() and must match exactly once. Refuses to apply twice. Exports patch(s, rt, data).
   Usage: node tools/fx169f.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx169f" content="applied">';
const B = 'html body:not(#z169f):not(#y169f)';
const CSS = `<style id="fx169f">
${B} .tr169f{height:7px;border-radius:999px;background:var(--s3,#262d3d);overflow:hidden}
${B} .tr169f>i{display:block;height:100%;border-radius:999px;background:var(--gold,#f0b429)}
${B} .pr169f{display:flex;flex-wrap:wrap;gap:6px}
${B} .pr169f .chip{font-size:13px;line-height:1.3}
${B} .esc169f{gap:10px}
${B} .esc169f .nbr169f{display:flex;flex-wrap:wrap;gap:6px}
${B} .esc169f .go169f{gap:8px;flex-wrap:wrap;align-items:center}
${B} .esc169f .sg169f{display:grid;grid-template-columns:1fr 1fr;gap:8px}
${B} .esc169f .nb169f{min-width:44px}
${B} .esc169f .nb169f.on169f{border-color:var(--gold,#f0b429);box-shadow:inset 0 0 0 1px var(--gold,#f0b429)}
${B} .esc169f .st169f{gap:8px;align-items:center;padding:4px 6px;border-radius:var(--r2,8px)}
${B} .esc169f .st169f.cur169f{box-shadow:inset 0 0 0 1px var(--gold,#f0b429)}
${B} .esc169f .tx169f{flex:1;min-width:0}
${B} .esc169f .mk169f{min-width:34px;text-align:center}
${B} .esc169f .en154{display:block;font-size:12px}
${B}.ts2 .esc169f .st169f .en154{display:none}
${B}.ts2 .esc169f .hd169f .en154{display:none}
@media (prefers-reduced-motion:reduce){${B} .tr169f>i{transition:none}}
</style>`;
const BOSS_HEAD_OLD = 'Jefes de rango: solo audio, sin red. Perder no cuesta nada.${c?` · FP ${H(c.fp)}`:""}</div><div class="small muted hz-nogl">Rank-up bosses: audio only, no safety net. Losing costs nothing.</div>';
const BOSS_HEAD_NEW = 'Jefes de nivel: solo audio, sin red. Cuando tienes las siete pruebas de tu nivel, ganarle al jefe te sube de nivel. Perder no cuesta nada.</div><div class="small muted hz-nogl">Level-up bosses: audio only, no safety net. With all seven proofs of your level, a win takes you up a level. Losing costs nothing.</div>';
/* [old, new]: each old must occur exactly once */
const EDITS = [
  /* ---- 1 esc91 (base page) ---- */
  ['window.HZesc91={stat:escStat,next:escNext,',
   'window.HZesc91={nvNow0:()=>nvNow0(),crit0:n=>nvCrit(n),ixFull:()=>escIx(),ESC:ESC,story:i=>escStory(i),drill:i=>escDrill(i),ciStart:id=>ciStart(id),drillIts:its=>startDrill("ch",its),stat:escStat,next:escNext,'],
  ['function nvNow(){const fl=curFL();', 'function nvNow(){if(window.HZnv169f){try{return HZnv169f()}catch(_){}}return nvNow0()}function nvNow0(){const fl=curFL();'],
  ['function escNext(){const v=nvNow();', 'function escNext(){if(window.HZnext169f){try{return HZnext169f()}catch(_){}}const v=nvNow();'],
  ['sp.innerHTML="🧭 "+nvLabel(v)+" · "+LVN[v.L]+" · La Brújula"', 'sp.innerHTML="🪜 "+(window.HZlabel169f?HZlabel169f():nvLabel(v)+" · "+LVN[v.L])+" · La Brújula"'],
  ['\'+nvLabel(v)+\' <span class="small muted">· \'+LVN[v.L]+\'</span></b>', '\'+(window.HZlabel169f?HZlabel169f(1):nvLabel(v)+\' <span class="small muted">· \'+LVN[v.L]+\'</span>\')+\'</b>'],
  ['sp.innerHTML=(window.HZparche122?(()=>{const P=HZparche122.state();return "🎖 "+HZparche122.RK[P.rank][0]+" · "+P.fp+" FP"})():"🧭 "+(il?LVN[il]:"Turista"))+" · 🧭 "+brFI()+"/100";',
   'sp.innerHTML=window.HZlabel169f?"🪜 "+HZlabel169f():(window.HZparche122?(()=>{const P=HZparche122.state();return "🎖 "+HZparche122.RK[P.rank][0]+" · "+P.fp+" FP"})():"🧭 "+(il?LVN[il]:"Turista"))+" · 🧭 "+brFI()+"/100";'],
  /* ---- 2 fx122 (base page) ---- */
  ['const earned=r;r=Math.max(r,p.rank);', 'try{if(window.HZrankOf169f)r=HZrankOf169f()}catch(_){}const earned=r;r=Math.max(r,p.rank);'],
  ['const ready=[];{const n=r+1;', 'const ready=[];if(window.HZbossReady169f){try{HZbossReady169f().forEach(n=>ready.push(n))}catch(_){}}else{const n=r+1;'],
  ['function celebrate(was,r){', 'function celebrate(was,r){if(window.HZnv169f)return;'],
  ['function renamed(r){', 'function renamed(r){if(window.HZnv169f)return;'],
  ['function hud(s){s=s||state();', 'function hud(s){if(window.HZhud169f){try{return HZhud169f()}catch(_){}}s=s||state();'],
  ['const q=x=>view.querySelector(x);q("#p122bk").onclick=()=>toWorld();', 'try{window.HZhubFix169f&&HZhubFix169f(view.querySelector(".p122")||view)}catch(_){}const q=x=>view.querySelector(x);q("#p122bk").onclick=()=>toWorld();'],
  ['toast("🎖 Emily: «¡Ya puedes retar a "+BOSS[s.bossReady[0]]+"! Toca 🎖.» · A rank boss is open: tap 🎖.")',
   'toast("🪜 Emily: «¡Tienes las siete pruebas! Reta a "+BOSS[s.bossReady[0]]+" y subes de nivel. Toca 🪜.» · Level-up check open: tap 🪜.")'],
  /* ---- 3 the other rank / FP lines ---- */
  ['if(s.fp<p.fp164&&p.fpN164!==td164()){', 'if(!window.HZnv169f&&s.fp<p.fp164&&p.fpN164!==td164()){'],
  ['<div><b>🎖 ${E(rkName(rankNow()))}</b> <span class="muted">· ${fpNow()} FP · tu rango del Parche · your Parche rank</span></div>',
   '<div><b>🪜 ${E(window.HZlabel169f?HZlabel169f():rkName(rankNow()))}</b> <span class="muted">· tu nivel en La escalera · your level on La escalera</span></div>'],
  ['" · se gana con tu rango: «"+rkName(r)+"» (earned at the Parche rank "+rkName(r)+"; it\'s waiting for you)"',
   '" · se gana al llegar a «"+rkName(r)+"» (earned at "+rkName(r)+" on La escalera; it\'s waiting for you)"'],
  ['Vehículos de la familia · earned with your Parche rank', 'Vehículos de la familia · earned with your level'],
  ['const rk=rkName(rankNow());dialog([{who:"Emily"', 'const rk=window.HZlabel169f?HZlabel169f():rkName(rankNow());dialog([{who:"Emily"'],
  ['Ya eres «"+rkName(REQ[k])+"»: ya puedes usar «"+VEH[k].n+"». (You earned it with your Spanish! You reached the rank "+rkName(REQ[k])+": the "',
   'Ya llegaste a «"+rkName(REQ[k])+"»: ya puedes usar «"+VEH[k].n+"». (You earned it with your Spanish! You reached "+rkName(REQ[k])+": the "'],
  ['Hoy eres «"+rk+"». Ya recordaste', 'Hoy vas en «"+rk+"». Ya recordaste'],
  ['Vas bien. Hoy eres «"+rk+"».', 'Vas bien. Hoy vas en «"+rk+"».'],
  ['frases recordadas de memoria y eres «"+rk+"».', 'frases recordadas de memoria y vas en «"+rk+"».'],
  ['<div class="kk162a">⚔ Sin red · Jefe de rango ${ev.boss}</div>', '<div class="kk162a">⚔ Sin red · Prueba de nivel</div>'],
  ['You beat the rank boss.', 'You beat the level-up boss.'],
  ['🎖 Para subir de rango, gánalo otra vez otro día.</div><div class="en154">For the rank, win it again on another day.</div>',
   '🪜 Para subir de nivel, mira lo que falta en La escalera.</div><div class="en154">To level up, see what is left on La escalera.</div>'],
  ['`<div class="kk162a">🎖 El Parche</div>`', '`<div class="kk162a">🪜 La escalera</div>`'],
  ['🎖 ¡Subiste de rango! <b>', '🪜 ¡Subiste de nivel! <b>'],
  ['<div class="en154">Rank up: ${E162a(R[1])}</div>', '<div class="en154">Level up: ${E162a(R[1])}</div>'],
  ['¡Ya eres “${E162a(R[0])}”!»</div><div class="en154">“Wow, love! You\'re ‘${E162a(R[1])}’ now!”</div>',
   '¡Ya llegaste a “${E162a(R[0])}”!»</div><div class="en154">“Wow, love! You made it to ‘${E162a(R[1])}’!”</div>'],
  ['const headH=`<span class="h162c"><b>🎖 ', 'const headH=window.HZheadH169f?HZheadH169f():`<span class="h162c"><b>🎖 '],
  ['Tu progreso real es el rango 🎖. Esto es para los curiosos.<span class="en154">Your real progress is the 🎖 rank.',
   'Tu progreso real es tu nivel en La escalera 🪜. Esto es para los curiosos.<span class="en154">Your real progress is your level on La escalera.'],
  ['tu FP, tu rango, tus objetos y tus pesos siguen igual', 'tu nivel, tus objetos y tus pesos siguen igual'],
  ['You lose nothing: FP, rank, items and pesos stay.', 'You lose nothing: your level, items and pesos stay.'],
  ['<div class="k164f"><b>${fp} FP${d>0?" · +"+d:""}</b><span>tu Fluidez Parche</span><span class="en154">your Fluidez Parche</span></div>',
   '<div class="k164f"><b>${window.HZlabel169f?HZlabel169f():""}</b><span>tu nivel en La escalera</span><span class="en154">your level on La escalera</span></div>'],
  ['"Opens at rank "+rankName164e1(e.rank)', '"Opens at "+rankName164e1(e.rank)'],
  ['<b>Se abren con tu rango</b> <span class="en154">Open with your rank</span><div>${', '<b>Se abren con tu nivel</b> <span class="en154">Open with your level</span><div>${'],
  ['<b>Se abren con tu rango</b> <span class="en154">Open with your rank</span><div class="lkr164">', '<b>Se abren con tu nivel</b> <span class="en154">Open with your level</span><div class="lkr164">'],
  ['return n>0?"🔒 Faltan "+n+" FP":"🔒 FP listos: mira en 🎖 lo que falta"}', 'return window.HZbossLock169f?HZbossLock169f(r):n>0?"🔒 Faltan "+n+" FP":"🔒 FP listos: mira en 🎖 lo que falta"}'],
  [BOSS_HEAD_OLD, BOSS_HEAD_NEW],
  ['🥊 Práctica: conoce la pelea · no cuenta para el rango</button><div class="small muted hz-nogl">Sparring: 4 turns to learn the format. It never counts for your rank.</div>',
   '🥊 Práctica: conoce la pelea · no cuenta para subir de nivel</button><div class="small muted hz-nogl">Sparring: 4 turns to learn the format. It never counts for a level-up.</div>'],
  ['No cuenta para el rango: ya conoces la pelea.</div><div class="small muted hz-nogl">Sparring done. It doesn\'t count for rank; now you know the format.</div>',
   'No cuenta para subir de nivel: ya conoces la pelea.</div><div class="small muted hz-nogl">Sparring done. It doesn\'t count for a level-up; now you know the format.</div>'],
  ['Subes a <b>${H(RANKS[f.rank])}</b>.</div><div class="small muted hz-nogl">You beat the rank ${f.rank} boss.</div>',
   'Subes a <b>${H(window.HZbossTo169f?HZbossTo169f(f.rank):RANKS[f.rank])}</b>.</div><div class="small muted hz-nogl">You beat the level-up boss.</div>'],
  ['function rankName(){try{const P=window.HZparche122', 'function rankName(){if(window.HZlabel169f)try{return HZlabel169f()}catch(_){}try{const P=window.HZparche122'],
  ['tus rangos, los jefes Sin red', 'tu nivel en La escalera, los jefes Sin red'],
  ['your ranks, the Sin red bosses', 'your level on La escalera, the Sin red bosses'],
  /* ---- 4 «Siguiente paso» follows the escalera ---- */
  ['const paso={k:"paso",n:2,es:pes,en:pen,done:pasoDone};', 'let paso={k:"paso",n:2,es:pes,en:pen,done:pasoDone};try{if(window.HZpaso169f)paso=HZpaso169f(paso)||paso}catch(_){}'],
  ['if(k==="paso"){if(post30164e1())', 'if(k==="paso"){try{if(window.HZpasoGo169f&&HZpasoGo169f())return}catch(_){}if(post30164e1())'],
];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx169f: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx169f: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt, data) {
  if (/Math\.random/.test(rt)) throw new Error('fx169f: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx169f: runtime must stay local');
  if (/<\/script/i.test(rt) || /<\/script/i.test(data)) throw new Error('fx169f: runtime contains a closing script tag');
  new Function(rt); const D = JSON.parse(data);
  if (D.version !== 2 || D.levels.length !== 10 || D.steps.length !== 40 || D.proofs.length !== 7 || D.marks.length !== 4) throw new Error('fx169f: rubric table is not v2');
  if (s.includes(MARK) || s.includes('<script id="fx169f_rt">') || s.includes('<style id="fx169f">')) throw new Error('fx169f already applied');
  if (!s.includes('<script id="fx168f_rt">')) throw new Error('fx169f: run after fx168f');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx169f: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx169f_rt">\nwindow.HZrubric169f=' + JSON.stringify(D) + ';\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, MARK, CSS, EDITS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx169f already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx169f_rt.js'), 'utf8'), fs.readFileSync(path.join(__dirname, 'fx169f_rubric.json'), 'utf8')));
  console.log('fx169f ok: ' + EDITS.length + ' anchors');
}
