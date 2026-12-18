/* fx163a (s149 «Vida en juego»): RPG stakes come back to real fights.
   Section 48 (Inmersión, tools/addimmerse.js + cur/immerse_rt.js) switched HP off for every battle: it put st.hp back after each
   answer, forced cfg.safe=true (HP floor 1 + hidden HP bar) and qtime=0. That silently broke four church relics (Cuerda de oración,
   Escapulario del Carmen, Huevo rojo de Pascha, Vela de cera de abejas) and made the church candle a no-op.
   Build-time edits (exact anchors, each must match once):
     1. drop section 48's HP restore on answer(); its startBattle hook keeps qtime=0 (default timers stay banned) but no longer forces safe.
     2. the miss damage in answer() comes from HZdmg163a (a share of max HP, tools/fx163a_rt.js) and never applies in safe drills.
     3. Vela de cera de abejas loses its +3 s boss timer (timers are banned); its new effect lives in the runtime. Description +
        Spanish-first table entry rewritten.
     4. Escapulario del Carmen only fires in real fights; Huevo rojo de Pascha heals only when you are hurt (description and
        Spanish table entry match).
     5. the church candle reports how much life came back (HZcandle163a).
     6. timer gear gets real effects (no opt-in timer mode exists: section 48 forces qtime=0, so no item may mention a timer):
        the old time stat becomes «aguante» (stamina: extra life per fight that soaks damage first, capped at 8): Radio de taxista +2,
        Chaleco salvavidas +2, Pocket Hourglass +5, perk Calma +1. Pito de árbitro: stops the first hit that gets through, once per
        fight. Brújula: once per fight, from the 3rd question, rules out one wrong answer. The fluency-level timer seconds (LVFX) go.
   Runtime tools/fx163a_rt.js: damage, the wood-panel «Vida» bar, soft KO with «Reintentar», the Vela effect, candle feedback.
   Refuses to apply twice. Exports patch(s, rt) for the test.
   Usage: node tools/fx163a.js [page.html]   (default cur/emp.html). Run after fx162c. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx163a" content="applied">';
const B = 'html body:not(#z163a)';
const CSS = `<style id="fx163a">
${B} #view .bt>.row #hp163a{display:flex;align-items:center;gap:10px;margin:0 auto;padding:5px 12px;min-width:0;max-width:440px;flex:0 1 440px;background:#5a3d28;border:2px solid #2e1d12;border-radius:var(--r-sm,4px);box-shadow:inset 0 2px 0 rgba(255,255,255,.12),inset 0 -2px 0 rgba(0,0,0,.25);color:#f6e7c8}
${B} #view .bt>.row #hp163a .l163a{display:flex;flex-direction:column;line-height:1.1;flex:0 0 auto}
${B} #view .bt>.row #hp163a .l163a>b{font-size:15px;color:#f4dc8f}
${B} #view .bt>.row #hp163a .l163a>.en154{margin-top:0;font-size:12px}
${B} #view .bt>.row #hp163a .t163a{flex:1 1 auto;min-width:90px;height:14px;background:#2e1d12;border:2px solid #1c120a;border-radius:3px;overflow:hidden}
${B} #view .bt>.row #hp163a .t163a>i{display:block;height:100%;background:#4caf50;transition:width .25s ease-out}
${B} #view .bt>.row #hp163a.low163a .t163a>i{background:#d9534f}
${B} #view .bt>.row #hp163a .n163a{font-size:16px;white-space:nowrap;font-variant-numeric:tabular-nums;flex:0 0 auto}
${B} #view .bt>.row #hp163a .ag163a{color:#9fd3ff;white-space:nowrap;font-size:15px;flex:0 0 auto}
${B} #view #candle .c163a{display:block;margin-top:4px;font-size:14px;color:var(--good,#4caf50)}
/* the boss's inner-voice bubble (fx132spice «💭 Corazón: …» + «Callar») sits under the answer deck: its full-size Callar button
   made it 89 px tall at Large text and pushed a boss fight 11-26 px past 800 once the top HUD shows (after onboarding) */
${B}:not(#y163a) #view .bt .s132v{padding:4px 10px!important;align-items:center!important}
${B}:not(#y163a) #view .bt .s132v .s132vx{min-height:0!important;height:auto!important;padding:4px 12px!important;line-height:1.2!important}
@media (prefers-reduced-motion: reduce){${B} #view .bt>.row #hp163a .t163a>i{transition:none}}
</style>`;
const VELA_EN_OLD = '+3 seconds on every boss timer.';
const VELA_EN = 'On the first question of every fight, its light rules out one wrong answer.';
const VELA_ES = 'En la primera pregunta de cada pelea, su luz te descarta una respuesta mala.';
const HUEVO_EN_OLD = 'Your first right answer in every battle heals 10 HP.';
const HUEVO_EN = 'Once per fight, your first right answer while hurt heals 10 HP.';
const HUEVO_ES = 'Una vez por pelea, tu primer acierto estando herido te cura 10 de vida.';
/* timer gear, new effects: [English source text, Spanish] */
const TX = {
  whistle: ['Once per fight, the whistle stops the first hit that gets through.', 'Una vez por pelea, el pito para el primer golpe que te llega.'],
  lmr: ['+25% damage, +2 stamina. Calls in backup.', '+25% de daño, +2 de aguante. Pide refuerzos.'],
  lpu: ['2 less damage, +2 stamina.', '2 menos de daño recibido, +2 de aguante.'],
  compass: ['Once per fight, from the 3rd question on, it rules out one wrong answer.', 'Una vez por pelea, desde la tercera pregunta, te descarta una respuesta mala.'],
  hourglass: ['+5 stamina: soaks 5 damage in every fight before your HP.', '+5 de aguante: en cada pelea aguanta 5 de daño antes que tu vida.'],
  calma: ['+1 stamina in every fight', '+1 de aguante en cada pelea'],
};
const DMG_OLD = 'else if(b.atk){const dmg=Math.max(1,Math.round((b.atk+1-gf.def)*(1-Math.min(.6,gf.res||0))*(typeof elemGuard==="function"?elemGuard():1)));';
const EDITS = [
  /* 1. section 48 no longer undoes HP loss or forces every fight to be safe (qtime stays 0: timers stay banned) */
  ['const _an48=answer;answer=function(k){const b=battle,hp0=st.hp;const r=_an48.apply(this,arguments);try{if(b&&st.hp<hp0)st.hp=hp0}catch(e){}return r};',
   '/* fx163a: misses cost HP again in real fights (section 48 HP restore removed) */'],
  ['startBattle=function(cfg){try{if(cfg){cfg.qtime=0;cfg.safe=true}}catch(e){}', 'startBattle=function(cfg){try{if(cfg){cfg.qtime=0}}catch(e){}'],
  /* 2. damage = a share of max HP; safe practice drills never cost HP */
  [DMG_OLD, 'else if(b.atk&&!b.safe){const dmg=window.HZdmg163a?HZtake163a(b,HZdmg163a(b,gf)):Math.max(1,Math.round((b.atk+1-gf.def)*(1-Math.min(.6,gf.res||0))*(typeof elemGuard==="function"?elemGuard():1)));'],
  /* 3. Vela: no timer */
  [',jorge:{atk:.2,crit:.03},vela:{time:3}};', ',jorge:{atk:.2,crit:.03}};'],
  ['d:"' + VELA_EN_OLD + '",price:150,shop:"ct_sanjorge"', 'd:"' + VELA_EN + '",price:150,shop:"ct_sanjorge"'],
  ['"' + VELA_EN_OLD + '":["+3 segundos en el reloj de cada jefe.","' + VELA_EN_OLD + '"],',
   '"' + VELA_EN + '":["' + VELA_ES + '","' + VELA_EN + '"],\n"' + HUEVO_EN + '":["' + HUEVO_ES + '","' + HUEVO_EN + '"],'],
  /* 4. Carmen only in real fights; Huevo only heals when hurt */
  ['if(!ok&&relicOn("carmen")&&!b._carmen&&b.atk&&b.mode!=="medic")', 'if(!ok&&relicOn("carmen")&&!b._carmen&&b.atk&&!b.safe&&b.mode!=="medic")'],
  ['RELICS.huevo={n:"Huevo rojo de Pascha",en:"Red Pascha egg",d:"' + HUEVO_EN_OLD + '"', 'RELICS.huevo={n:"Huevo rojo de Pascha",en:"Red Pascha egg",d:"' + HUEVO_EN + '"'],
  ['if(ok&&b&&relicOn("huevo")&&!b._egg){', 'if(ok&&b&&relicOn("huevo")&&!b._egg&&!b.safe&&b.mode!=="medic"&&st.hp<maxHP()){'],
  /* 6. gear that added boss-timer seconds (timers are off for good, so those seconds did nothing) */
  ['setTimeout(()=>popText("-"+dmg+" HP","var(--bad)"),50)', 'setTimeout(()=>popText(dmg?"-"+dmg+" HP":"🛡️ ¡Aguantaste!",dmg?"var(--bad)":"var(--sky)"),50)'],
  ['d:"Boss questions get 5 extra seconds.",el:"fire",fx:{time:5}}', 'd:"' + TX.whistle[0] + '",el:"fire",fx:{}}'],
  ['"Boss questions get 5 extra seconds.":"Las preguntas de jefe tienen 5 segundos más."', '"' + TX.whistle[0] + '":"' + TX.whistle[1] + '"'],
  ['{atk:.25,time:2},"+25% damage, +2s boss timers. Calls in backup."]', '{atk:.25,time:2},"' + TX.lmr[0] + '"]'],
  ['"+25% damage, +2s boss timers. Calls in backup.":"+25% de daño, +2 s en el reloj de los jefes. Pide refuerzos."', '"' + TX.lmr[0] + '":"' + TX.lmr[1] + '"'],
  ['{def:2,time:2},"2 less damage, +2s boss timers."]', '{def:2,time:2},"' + TX.lpu[0] + '"]'],
  ['"2 less damage, +2s boss timers.":"2 menos de daño recibido, +2 s en el reloj de los jefes."', '"' + TX.lpu[0] + '":"' + TX.lpu[1] + '"'],
  ['["compass","Brújula","charm",240,{time:3},"+3s boss timers."]', '["compass","Brújula","charm",240,{},"' + TX.compass[0] + '"]'],
  ['"+3s boss timers.":"+3 s en el reloj de los jefes."', '"' + TX.compass[0] + '":"' + TX.compass[1] + '"'],
  ['["hourglass","Pocket Hourglass","charm",500,{time:5},"+5s boss timers."]', '["hourglass","Pocket Hourglass","charm",500,{time:5},"' + TX.hourglass[0] + '"]'],
  ['"+5s boss timers.":"+5 s en el reloj de los jefes."', '"' + TX.hourglass[0] + '":"' + TX.hourglass[1] + '"'],
  ['if(f.time)t.push("+"+f.time+"s on boss timers")', 'if(f.time)t.push("+"+f.time+" stamina")'],
  ['[/^\\+(\\d+)s on boss timers$/,"+$1 s en el reloj de los jefes"],[/^\\+-(\\d+)s on boss timers$/,"-$1 s en el reloj de los jefes"]',
   '[/^\\+(\\d+) stamina$/,"+$1 de aguante"],[/^\\+-(\\d+) stamina$/,"-$1 de aguante"]'],
  ['time:{n:"Calma",d:"+1 second on timed questions",fx:{time:1}}', 'time:{n:"Calma",d:"' + TX.calma[1] + ' · ' + TX.calma[0] + '",fx:{time:1}}'],
  /* the fluency level no longer hands out (or takes away) timer seconds, so «aguante» comes only from gear and perks */
  ['const LVFX={1:{time:5,def:2},2:{time:3,def:1},3:{},4:{},5:{time:-2}};', 'const LVFX={1:{def:2},2:{def:1},3:{},4:{},5:{}};'],
  /* 5. candle feedback */
  ['st.relics.cand[b.id]=d;st.hp=maxHP();save();toast("Encendiste una vela. You lit a candle. HP restored.");renderChurch(b)}',
   'st.relics.cand[b.id]=d;const h0=st.hp;st.hp=maxHP();save();renderChurch(b);if(window.HZcandle163a)HZcandle163a(h0,st.hp);else toast("Encendiste una vela. You lit a candle. HP restored.")}'],
];
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('fx163a: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 80));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx163a: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx163a: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx163a: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes('<style id="fx163a">') || s.includes(MARK)) throw new Error('fx163a already applied');
  for (const [a, b, n] of EDITS) s = rep(s, a, b, n);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx163a: no </body>');
  return s.slice(0, i) + CSS + '\n<script id="fx163a_rt">\n' + rt + '\n</script>\n' + s.slice(i);
}
module.exports = { patch, CSS, EDITS, TX, VELA_EN, VELA_ES, HUEVO_EN, HUEVO_ES };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx163a already applied');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx163a_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx163a ok');
}
