/* zz179base: late step, runs right before zz180scrub. Rewrites leftovers of the base page (out/pre77.html) that no other step owns.
   Every anchor is changed through rep() exactly once; the step refuses a second apply.
   1 console tags that carried build ids: "peso67: frames slow", "dash70", "cont72", "HZafter " (the messages stay, only the tag changes)
   2 the wheel button «Spinning...» becomes «Girando…»
   3 the lesson preview and the placement chooser (both still reachable: startTraining -> check48, and «Repetir la prueba de nivel»)
     lose their emoji leads, and their English halves read plainly; the preview's back button reads Spanish first (Volver al barrio)
   4 the controller-connected toast reads Spanish first («Control conectado: <pad>») with the English after « · »
   5 no «XP» to the player in the base strings no later step owns (XP_EDITS below: HUD bar title, daily goal toast, hot streak pop,
     boost line, backup and save texts, partner line, toasts and result lines that showed +N XP)
   Not here: window.claude and the two print-only console lines (zz180scrub removes them), the dead «Dilo tú» word-tile button
   (its branch is switched off with &&false, so it never draws).
   Usage: node tools/zz179base.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const MARK = '<meta name="zz179base" content="applied">';
const EDITS = [
  ['console.warn("peso67: frames slow (p95 "', 'console.warn("frames slow (p95 "'],
  ['console.warn("dash70",e)', 'console.warn("dash",e)'],
  ['console.warn("cont72",e)', 'console.warn("cont",e)'],
  ['console.warn("HZafter "+name,e)', 'console.warn("after "+name,e)'],
  ['id="whok" disabled>Spinning...</button>', 'id="whok" disabled>Girando…</button>'],
  ['<h1 class="pix" style="font-size:14px">👀 Mira primero · Quick look</h1>', '<h1 class="pix" style="font-size:14px">Mira primero · Quick look</h1>'],
  ['id="pv51go">✍️ Listo, a practicar · Let\'s practice</button><button class="btn wide" data-back>Back to the barrio</button>',
   'id="pv51go">Listo, a practicar<span class="hz-gl" data-l96="1" data-src="Listo, a practicar">Ready, let\'s practice</span></button><button class="btn wide" data-back>Volver al barrio<span class="hz-gl" data-l96="1" data-src="Volver al barrio">Back to the barrio</span></button>'],
  ['id="pi51a" style="text-transform:none">🌱 Nada todavía · I\'m brand new<br>', 'id="pi51a" style="text-transform:none">Nada todavía · New to it<br>'],
  ['id="pi51b" style="text-transform:none">🙂 Un poquito · I know a little<br>', 'id="pi51b" style="text-transform:none">Un poquito · A little<br>'],
  ['id="pi51c" style="text-transform:none">💪 Bastante · I know a lot<br>', 'id="pi51c" style="text-transform:none">Bastante · A lot<br>'],
  ["toast('🎮 ' + padName(e.gamepad) + ' · Gamepad Active. Press ' + (window.HZPS ? 'Create' : 'View') + ' for the button map.');",
   "toast('Control conectado: ' + padName(e.gamepad) + ' · Controller connected');"],
];
/* 5 no «XP» shown to the player: base strings that no later step rewrites. Popups keep +$ only; descriptions drop the XP clause
   or say points/progress. Internal names (st.xp, gainXP, b.xp) stay. Strings a later step translates or rewrites are left to it
   (fx126c strikeMsg, dz172a final card, fx158c pass screen, fx160b mods and Madrugada, fx159c/fx164a/fx132pets item lines). */
const XP_EDITS = [
  ['<div class="bar xp" title="XP">', '<div class="bar xp" title="Progreso · Progress">'],
  ['"Keep earning XP. Next level: "', '"Keep going. Next level: "'],
  ['toast("Daily goal complete: "+m.t+". +$"+m.cash+", +"+m.xp+" XP")', 'toast("Meta del día cumplida: "+m.t+". +$"+m.cash+" · Daily goal complete")'],
  ['popText("HOT STREAK "+st.hot+"! XP x"+hotMult(),"var(--bad)")', 'popText("Racha de "+st.hot+" · Hot streak","var(--bad)")'],
  ['t.push("2x XP for "+b.xp+" answers")', 't.push("Progreso x2: "+b.xp+" respuestas · 2x progress")'],
  ['${st.xp} XP, $${st.cash}', '${st.xp} points, $${st.cash}'],
  ['"Replace my progress with this save ("+d.xp+" XP, "+when+")"', '"Replace my progress with this save ("+d.xp+" points, "+when+")"'],
  ['replace your current progress ("+st.xp+" XP).', 'replace your current progress ("+st.xp+" points).'],
  ['partnerLine=SPECIES[pp].n+(l1>l0?" leveled up to Lv "+l1+"! Stronger strikes"+(skillUses(pp)>1?", "+skillUses(pp)+" skill uses per battle":"")+".":" gained partner XP ("+(l1>=10?"max level":pxpToNext(pp)+" more win"+(pxpToNext(pp)>1?"s":"")+" to Lv "+(l1+1))+").");',
   'partnerLine=SPECIES[pp].n+(l1>l0?" sube a Lv "+l1+": pega más duro"+(skillUses(pp)>1?" y usa su habilidad "+skillUses(pp)+" veces por pelea":"")+" · Lv up, stronger strikes.":" va creciendo: "+(l1>=10?"nivel máximo · max level.":(pxpToNext(pp)>1?"le faltan "+pxpToNext(pp)+" victorias":"le falta 1 victoria")+" para Lv "+(l1+1)+" · "+pxpToNext(pp)+" more win"+(pxpToNext(pp)>1?"s":"")+" to Lv "+(l1+1)+"."));'],
  ['${PETS[pet].fx.block?"Guard":PETS[pet].fx.find?"+$"+PETS[pet].fx.find:PETS[pet].fx.xp?"+XP":"Ally"}', '${PETS[pet].fx.block?"Escudo":PETS[pet].fx.find?"+$"+PETS[pet].fx.find:PETS[pet].fx.xp?"+Progreso":"Aliado"}'],
  [' Only the numbers count, not the units. +6 XP if you nail it.', ' Only the numbers count, not the units.'],
  ['It will show first next time.${first?" +15 XP.":""}', 'It will show first next time.'],
  ['Payout: $${pay} pesos and ${6*Q.right} XP.', 'Payout: $${pay} pesos.'],
  ['key points covered &middot; +${B.xp} XP</div>', 'key points covered</div>'],
  ['+$${pay} &middot; +${5*S.ok} XP</div>', '+$${pay}</div>'],
  ['" in Cartagena). +25 XP"', '" in Cartagena)."'],
  ['dayEn:"a downpour: +10% XP while you study"', 'dayEn:"a downpour: +10% progress while you study"'],
  ['"¡Así se celebra! +"+15*r+" XP."', '"¡Así se celebra!"'],
  ['is marked Tested Out: +100 XP and $50.', 'is marked Tested Out: +$50.'],
  ['<div class="small muted">+${5*BQ.right} XP. Every new round', '<div class="small muted">Every new round'],
  ['then use it. +30 XP</div>', 'then use it.</div>'],
  ['You followed the story in Spanish. +25 XP"', 'You followed the story in Spanish."'],
  ['Reward: +30 XP · +6 confianza with', 'Reward: +6 confianza with'],
  ['out of nowhere.${E.done?"":" +50 XP"}</div>', 'out of nowhere.</div>'],
  ['${pass?"+120 XP. The exam now counts', '${pass?"The exam now counts'],
  [' Repaso repairs it. Using an equipped phrase right in a battle pays +5 XP.</div>', ' Repaso repairs it.</div>'],
  ['${xp?"+"+xp+" XP. ":"70% earns the XP. "}', '${xp?"":"Con el 70 % te llevas el premio · 70% earns the reward. "}'],
  ['.replace("70% earns the XP. ","+20 XP. ")', '.replace("Con el 70 % te llevas el premio · 70% earns the reward. ","Bien hecho · Well done. ")'],
  ['.replace("70% earns the XP. ","+"+x+" XP for finishing. ")', '.replace("Con el 70 % te llevas el premio · 70% earns the reward. ","Terminaste · Finished. ")'],
  [' a chat with a Spanish speaker. +25 XP once a day.</div>', ' a chat with a Spanish speaker.</div>'],
  ['const dx=st.xp-x0;if(dx>0)s.msg+=" +"+dx+" XP.";save()}', 'const dx=st.xp-x0;save()}'],
  ['e.d="Chapter 17 and 18 questions earn double XP this week."', 'e.d="Chapter 17 and 18 questions pay double this week."'],
  ['d:"Chapter 17 and 18 questions earn double XP. Surprise', 'd:"Chapter 17 and 18 questions pay double. Surprise'],
  ['¡Perfecto! +25 XP</p>', '¡Perfecto!</p>'],
  ['<div>+${f.pay} pesos · +${f.xpw} XP</div>', '<div>+${f.pay} pesos</div>'],
  ['toast("⚡ ¡Reto cumplido! 3 seguidas y rápidas: +30 XP")', 'toast("⚡ ¡Reto cumplido! 3 seguidas y rápidas")'],
  ['"Reto: 3 seguidas en menos de 5 s = +30 XP"', '"Reto: 3 seguidas en menos de 5 s"'],
  ['toast("🛡️ Usaste tu equipo: +5 XP")', 'toast("🛡️ Usaste tu equipo · Gear used")'],
  ['" cumplida: +60 XP")', '" cumplida")'],
  ['toast("🗺️ Operación de campo registrada: +25 XP")', 'toast("🗺️ Operación de campo registrada")'],
  ['toast("¡Reto completo! +$"+c.reward+" +20 XP")', 'toast("¡Reto completo! +$"+c.reward)'],
  ['popText("Healed! +$"+10*cp)}else{gainXP(8);b.xp+=8;if(cb74){gainCash(6);b.cash+=6;popText("+8 XP · +$6 ×2")}else popText("+8 XP")}', 'popText("Curado +$"+10*cp)}else{gainXP(8);b.xp+=8;if(cb74){gainCash(6);b.cash+=6;popText("+$6 ×2")}else popText("Bien")}'],
  ['setTimeout(()=>popText("+10 XP","var(--gold)"),220)', 'setTimeout(()=>popText("San Charbel","var(--gold)"),220)'],
  ['got=[dx>0?"+"+dx+" XP":"",dc>0?"+"+dc+" COP":""]', 'got=[dc>0?"+"+dc+" COP":""]'],
  [' while sleep still has them fresh. Bonus XP.`', ' while sleep still has them fresh.`'],
  ['return "Pass XP";', 'return "Pase";'],
  ['||/Bonus XP|Carta/.test(n))return "XP";', '||/Bonus XP|Carta/.test(n))return "Puntos";'],
];
EDITS.push(...XP_EDITS);
const count = (s, a) => { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n };
function rep(s, a, b) {
  const n = count(s, a);
  if (n !== 1) throw new Error('zz179base: anchor found ' + n + ' times, expected 1: ' + a.slice(0, 70));
  const i = s.indexOf(a);
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s) {
  if (s.includes(MARK)) throw new Error('zz179base already applied');
  if (!s.includes('</head>')) throw new Error('zz179base: no </head>');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  return s.replace('</head>', () => MARK + '\n</head>');
}
module.exports = { patch, EDITS, XP_EDITS, MARK };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  fs.writeFileSync(f, patch(fs.readFileSync(f, 'utf8')));
  console.log('zz179base ok (' + EDITS.length + ' base edits)');
}
