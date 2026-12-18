/* fx164a (s164 «Una sola vida»): one HP rule for every fight (barrio, wild, bosses, Las Tierras), from the s164 reviews
   (Dre S8 HP 1-2 + bugs 2-4/8; Game and fun F2, F3, F10; UI F5, F6, F7, F9; Spanish learning F4, F9; algorithms F11).
   Build-time edits (exact anchors, each must match once):
     1  hidden full heals go: the level-up heal in gainXP (HP no longer jumps mid-fight), the kiosco scene's done() heal, the lesson
        room's «HP restored» meal, the Café clinic's silent heal on render, the café tile's silent heal, startElite's automatic heal.
        Kept on purpose: church candle, relic heals (Cuerda, Huevo), bought or carried items (Tinto, Arepa, Puesto de salud, Jugo de
        lulo, Field hospital pro), the hamaca rest at home (once a day), the boss prep screen where you pick a Tinto / Arepa / the
        doctor, Las Tierras' Sitio de Gracia, and the knockout itself (back at 70 %, a retry starts full).
     2  a miss in a real fight goes through HZmiss164a: one shield pool («Escudo») and then HP (tools/fx164a_rt.js).
     3  the question counter never grows after a miss (HZctr164a); a re-asked miss says «Repaso de un fallo».
     4  Las Tierras: a miss costs vida and breaks the combo (no free hit on the foe); 0 vida ends the fight at the Sitio de Gracia,
        this fight pays no pesos; the intro no longer says «Nunca pierdes vida ni pesos».
     5  honest copy: «Los errores aquí no cuestan nada» and «Fallar aquí no le duele a nadie» go (HP can drain there).
     6  the gear-text translator falls back to the new Spanish lines (HZgd164a / HZfx164a) for the sidegrade gear.
   Runtime tools/fx164a_rt.js + CSS. Refuses to apply twice. Exports patch(s, rt) for the test.
   Usage: node tools/fx164a.js [page.html]   (default cur/emp.html). Runs after fx164c. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx164a" content="applied">';
const B = 'html body:not(#z164a):not(#y164a):not(#x164a)';
const CSS = `<style id="fx164a">
/* one warm Vida bar; the squad card's own HP bar and number go (HP shows once) */
${B} #view .bt>.row #hp163a .t163a>i{background:#e3a23f}
${B} #view .bt>.row #hp163a.low163a .t163a>i{background:#c8553d}
${B} #view .bt>.row #hp163a .ag163a{color:#f4dc8f}
${B} #view .bt>.row #hp163a .dm164a{font-size:15px;font-weight:700;color:#ffb4a2;white-space:nowrap;flex:0 0 auto}
${B} #view .bt .hcard.active .fbar.hpg{display:none!important}
/* answers: one fixed 2x2 layout in both phases, rows at least 44 px */
${B} #view>.stack.bt>.opts{display:grid!important;grid-template-columns:1fr 1fr;gap:6px!important}
${B}:not(#w164a) #view>.stack.bt.stack>.opts>.opt,${B}:not(#w164a) #view>.stack.bt.stack:has(>.why)>.opts>.opt{min-height:44px!important}
/* the foe's hint: English on the same line, so the left column fits at Large text */
${B} #view>.stack.bt>.twist-note .hz-gl{display:inline;margin-left:6px}
/* the short miss panel */
${B} #view .bt .why.no .r164a{color:#f4dc8f}
${B} #view .bt .why.no .y164a{margin-top:4px;font-size:14px}
/* the inner-voice bubble: warm, and quiet while the miss panel shows */
${B} #view .s132v{border-color:#6b4a2b!important;border-left-color:#d08a3a!important;background:rgba(43,29,18,.55)!important}
${B} #view .s132v .s132vt>b{color:#f4dc8f!important}
${B} #view .s132v .s132vt{line-height:1.25}
${B} #view .s132v .s132vt>.en154{display:block;font-size:12px;line-height:1.2;margin:0}
${B}:not(#w164a) #view .bt .s132v{padding:2px 8px!important}
${B} #view>.stack.bt:has(>.why.no) .s132v,${B} #view>.stack.bt:has(>.why.no)>.twist-note{display:none!important}
/* foe name and element tag on a dark plate (contrast over the arena art) */
${B} #view .bt .foe-spot .fname{background:rgba(28,18,10,.9);color:#fff3dc;padding:2px 8px;border-radius:4px}
${B} #view .bt .foe-spot .fname .hz-el{background:#1c120a;padding:1px 6px;border-radius:3px}
/* Las Tierras: «Casi» only for a near miss */
${B} #tz-root .opt.no::after,${B} #tz-root .opt.hk-no::after{content:"✗ No es esa"}
${B} #tz-root .opt.no.near164a::after,${B} #tz-root .opt.hk-no.near164a::after{content:"✗ Casi"}
/* the knockout screen */
${B} #view .ko164a{margin:0}
@media (prefers-reduced-motion: reduce){${B} #view .bt>.row #hp163a .t163a>i{transition:none}}
</style>`;
const TZ_INTRO_OLD = '<p style="margin:0">Si no le atinas, igual golpeas y oyes cómo lo dice la gente. Nunca pierdes vida ni pesos.<span class="hz-gl" data-l96="1">If you miss, you still hit and you hear how people say it. You never lose health or pesos.</span></p>';
const TZ_INTRO_ES = 'Si fallas, pierdes vida y se corta la racha, pero oyes cómo lo dice la gente. Sin vida, despiertas en el Sitio de Gracia: tus pesos de antes y lo que aprendiste se quedan.';
const TZ_INTRO_EN = 'If you miss, you lose health and your streak, but you hear how people say it. Out of health, you wake at the Site of Grace: your earlier pesos and what you learned stay.';
const TZ_DIE_ES = 'Te quedaste sin vida. Despiertas en el último Sitio de Gracia con la vida llena. Lo que aprendiste cuenta; esta pelea no paga pesos.';
const TZ_DIE_EN = 'Out of health. You wake at the last Site of Grace at full health. What you learned counts; this fight pays no pesos.';
const BARK_ES = 'Aquí uno aprende equivocándose, mijo.', BARK_EN = 'Here you learn by getting it wrong.';
const VOICE_ES = 'Respira. Equivocarse también enseña.', VOICE_EN = 'Breathe. Mistakes teach too.';
const EDITS = [
  /* 1. hidden heals */
  ['if(l1>l0){st.hp=Math.min(maxHP(),st.hp+(l1-l0)*3+5);', 'if(l1>l0){/* fx164a: no level-up heal */'],
  ['done(right,n){st.hp=maxHP();if(right===n){st.items.coffee++;gainXP(15);', 'done(right,n){if(right===n){st.items.coffee++;gainXP(15);'],
  ['title="Room cleared";st.hp=maxHP();msg=Math.round(acc*100)+"% right on the first try. You grab a corrientazo after: HP restored."',
   'title="Room cleared";msg=Math.round(acc*100)+"% right on the first try. You grab a corrientazo after."'],
  ['[/^(\\d+)% right on the first try\\. You grab a corrientazo after: HP restored\\.$/,m=>m[1]+"% bien a la primera. Después te comes un corrientazo: vida completa."]',
   '[/^(\\d+)% right on the first try\\. You grab a corrientazo after\\.$/,m=>m[1]+"% bien a la primera. Después te comes un corrientazo."]'],
  ['const all=Object.keys(st.w).filter(id=>IBY[id]);if(st.hp<maxHP()){st.hp=maxHP();save()}', 'const all=Object.keys(st.w).filter(id=>IBY[id]);'],
  ['if(t==="C"){if(window.startScene&&startScene("cafe"))return;st.hp=maxHP();save();updHud();', 'if(t==="C"){if(window.startScene&&startScene("cafe"))return;save();updHud();'],
  ['function startElite(ch){if(st.hp<maxHP()*.5){st.hp=maxHP();toast("Dra. Valencia patched you up for the Elite fight.")}', 'function startElite(ch){'],
  /* 2. one shield pool, then HP */
  ['const gf=fx();if(b.shield&&b.atk){', 'const gf=fx();if(b.atk&&!b.safe&&window.HZmiss164a){HZmiss164a(b,gf)}else if(b.shield&&b.atk){'],
  /* 3. the counter */
  ['"PREGUNTA "+Math.min(b.i+1,b.queue.length)+" / "+b.queue.length', '(window.HZctr164a?HZctr164a(b):"PREGUNTA "+Math.min(b.i+1,b.queue.length)+" / "+b.queue.length)'],
  /* 4. Las Tierras */
  ['function answer(k){const f=F;if(!f||f.locked)return;', 'function answer(k){const f=F;if(!f||f.locked)return;if(f.pz164a==null)f.pz164a=Z.pesos;'],
  ['else{const d=Math.round(dmgBase()*(1+Math.min(.5,f.combo*.1))*(.9+Math.random()*.2));f.hp-=d;sv();emit("impact",{crit:false});setTimeout(()=>window.HZhit84&&HZhit84(true,d,false),0);popText("-"+d,"#fff");',
   'else{const d=window.HZtzMiss164a?HZtzMiss164a(f,Z,maxHp()):0;f.combo=0;sv();emit("impact",{crit:false});setTimeout(()=>window.HZhit84&&HZhit84(false,d,false),0);popText(d?"-"+d+" vida":"🛡️","#ffb4a2");'],
  ['f.log={ok:false,soft:true,h:(k<0?"Se acabó el tiempo, pero igual golpeas por "+d+".":"Golpeas por "+d+".")+" Así lo dice la gente: «"+q.ans+"»",why:q.why};',
   'f.log={ok:false,soft:true,h:(k<0?"Se acabó el tiempo. ":"")+"Pierdes "+d+" de vida y se corta la racha. Así lo dice la gente: «"+q.ans+"»",why:q.why};'],
  ['{const foe=$t("#tzFoe");if(foe)foe.classList.add("hit")}\n    if(f.hp<=0)f.pend73=()=>phaseOrWin();else if(f.boss&&f.phase<f.phases&&f.hp<=f.max*(1-f.phase/f.phases))f.pend73=()=>phaseUp();',
   'if(Z.hp<=0){f.dead=true;f.pend73=()=>die()}'],
  ['const lost=0;Z.hp=maxHp();Z.fl=flaskMax();sv();', 'const lost=0;if(f.pz164a!=null&&Z.pesos>f.pz164a)Z.pesos=f.pz164a;Z.hp=maxHp();Z.fl=flaskMax();sv();'],
  ['say(["Despiertas en el último Sitio de Gracia. Tus pesos siguen contigo.","You wake at the last Site of Grace. Your pesos are still with you."])',
   'say(["' + TZ_DIE_ES + '","' + TZ_DIE_EN + '"])'],
  ['page("Has muerto",', 'page("Sin vida",'],
  ['banner("HAS MUERTO");', 'banner("SIN VIDA");'],
  [TZ_INTRO_OLD, '<p style="margin:0">' + TZ_INTRO_ES + '<span class="hz-gl" data-l96="1">' + TZ_INTRO_EN + '</span></p>'],
  /* 5. honest copy */
  ['["Los errores aquí no cuestan nada, mijo.","Mistakes cost nothing here."]', '["' + BARK_ES + '","' + BARK_EN + '"]'],
  ['es:"Respira. Fallar aquí no le duele a nadie.",en:"Breathe. Missing here hurts no one."', 'es:"' + VOICE_ES + '",en:"' + VOICE_EN + '"'],
  /* 6. gear text fallbacks */
  ['var gd=gearD159c(t);if(gd)return [gd,t];', 'var gd=gearD159c(t)||(window.HZgd164a?HZgd164a(t):null);if(gd)return [gd,t];'],
  ['var f=fx159c(t);if(f&&f!==t)return [f,t];', 'var f=fx159c(t)||(window.HZfx164a?HZfx164a(t):null);if(f&&f!==t)return [f,t];'],
];
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('fx164a: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 90));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx164a: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx164a: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx164a: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes('<style id="fx164a">') || s.includes(MARK)) throw new Error('fx164a already applied');
  if (!s.includes('<style id="fx163a">')) throw new Error('fx164a: run after fx163a');
  for (const [a, b, n] of EDITS) s = rep(s, a, b, n);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx164a: no </body>');
  return s.slice(0, i) + CSS + '\n<script id="fx164a_rt">\n' + rt + '\n</script>\n' + s.slice(i);
}
module.exports = { patch, CSS, EDITS, MARK, TZ_INTRO_ES, TZ_INTRO_EN, TZ_DIE_ES, TZ_DIE_EN, BARK_ES, BARK_EN, VOICE_ES, VOICE_EN };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx164a already applied');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx164a_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx164a ok');
}
