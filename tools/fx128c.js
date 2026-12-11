/* fx128c (2026-12-11, s128): combos pause instead of resetting, finishers, no miss time cuts, no loss-framed streaks.
   Runs after fx126c (last base-game patch). Exact-string reps with count checks on the built page, then a small runtime.
   User rules: no worse outcome for a miss, no loss-framed streaks, no time cut on a miss, chance rewards in coins only,
   Spanish first with small English sub-lines.
   1. Main battle: a miss keeps combo and overdrive (pops «⏸ combo en pausa»). Every 5th in a row is a finisher:
      x1.5 strike with a rotating Costeño shout and the crit sound (window.HZfin128, also used by fx98, drills,
      lightning and flight). The Golpe crítico from fx119 (b.crit119) pays the strike's pesos twice.
   2. Items that "saved" a combo now add to it: Neblina gives +1 combo on use, Second Wind starts each battle at x2 (Mk II x3 ...),
      Scout Sense gives +1 combo per right scout.
   3. Lightning round and Telaraña (flight) no longer cut time on a miss; their combos pause too. Lightning's
      multiplier is capped at x5 since it no longer resets.
   4. Global AAA combo (st.combo) and the hot streak (st.hot) pause on a miss. The AAA combo pays +20 XP on every 5th
      in a row instead of a growing per-answer bonus (it would grow forever now).
   5. Streaks: touchStreak and the AAA daily counter never reset on a gap, no Special pass / freeze path, check-in text says
      «días de plan», Special passes leave the shops and any held passes are swapped for $60 each, Momentum is a flat
      $45 per level after each drill, drill days count without resetting.
   Usage: node tools/fx128c.js [path]   (default cur/emp.html) */
const fs = require('fs');
const F = process.argv[2] || 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('<script id="fx128c">')) throw new Error('fx128c already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('fx128c: expected ' + n + ' of ' + JSON.stringify(a.slice(0, 90)) + ', found ' + c); s = s.split(a).join(b); }
/* replace from a unique start anchor through the first end anchor after it */
function between(a, z, b) { const c = s.split(a).length - 1; if (c !== 1) throw new Error('fx128c: expected 1 of ' + JSON.stringify(a.slice(0, 90)) + ', found ' + c);
  const i = s.indexOf(a), j = s.indexOf(z, i + a.length); if (j < 0 || j - i > 3000) throw new Error('fx128c: end anchor not near ' + JSON.stringify(z.slice(0, 60)));
  s = s.slice(0, i) + b + s.slice(j + z.length); }
const PAUSE = '⏸ combo en pausa · combo paused';

/* ---------- 1. main battle ---------- */
rep('b.wrong++;if(b.swFree){b.swFree=false;setTimeout(()=>popText("MIST VEIL","var(--sky)"),150)}else if((b.swUsed||0)<modLv("secondwind")&&b.mode!=="medic"){b.swUsed=(b.swUsed||0)+1;setTimeout(()=>popText("SECOND WIND","var(--sky)"),150)}else{b.combo=0;b.od=0}sfx.no();',
  'b.wrong++;b.swFree=false;if(b.mode!=="medic"&&((b.combo||0)>0||(b.od||0)>0))setTimeout(()=>popText("' + PAUSE + '","var(--sky)"),150);sfx.no();');
rep('sfx.hit();const lv=level(st.xp);const base=b.mode==="boss"?',
  'if(b.mode!=="medic"&&(b.combo||0)>0&&b.combo%5===0){mult*=1.5;msg=(window.HZfin128?HZfin128():"¡Bacano!")+" "+msg}sfx.hit();const lv=level(st.xp);const base=b.mode==="boss"?');
rep('b.xp+=xp;b.cash+=cash+(mult>=2?3:0);gainXP(xp);gainCash(cash+(mult>=2?3:0));',
  'b.xp+=xp;b.cash+=cash+(mult>=2?3:0);gainXP(xp);gainCash(cash+(mult>=2?3:0));if(window.HZcritTake119&&HZcritTake119(b)){const cc128=cash+(mult>=2?3:0);gainCash(cc128);b.cash+=cc128;msg="💥 ¡Golpe crítico! Pesos x2 · "+msg}');

/* ---------- 2. combo savers add to the combo ---------- */
rep('case"mist":b.shield=true;b.swFree=true;break;',
  'case"mist":b.shield=true;b.combo=(b.combo||0)+1;b.maxCombo=Math.max(b.maxCombo||0,b.combo);break;');
rep('{k:"mist",n:"Neblina",d:"Your next wrong answer does no damage and keeps your combo."}',
  '{k:"mist",n:"Neblina",d:"Tu próximo error no te hace daño y tu combo sube +1 de una. · Your next miss does no damage, and your combo gets +1 now."}');
rep('battle=Object.assign({i:0,correct:0,wrong:0,combo:0,maxCombo:0,',
  'battle=Object.assign({i:0,correct:0,wrong:0,combo:cfg&&cfg.mode!=="medic"&&modLv("secondwind")?Math.min(6,1+modLv("secondwind")):0,maxCombo:0,');
rep('secondwind:{n:"Second Wind",price:400,d:"Your first miss in each battle doesn\'t break your combo or overdrive."}',
  'secondwind:{n:"Second Wind",price:400,d:"Cada batalla empieza con combo x2. · Every battle starts at combo x2."}');
rep('secondwind:["2 misses forgiven per battle","3 misses forgiven per battle"]',
  'secondwind:["empieza en x3 · starts at x3","empieza en x4 · starts at x4"]');
rep('["secondwind","4 misses forgiven per battle","5 misses forgiven per battle"]',
  '["secondwind","empieza en x5 · starts at x5","empieza en x6 · starts at x6"]');
rep('${(b.swUsed||0)<modLv("secondwind")&&b.mode!=="medic"?"<br>2º ALIENTO x"+(modLv("secondwind")-(b.swUsed||0)):""}', '');
/* drills: Scout Sense adds a combo step; every miss now keeps the combo; finisher every 5th */
rep('lv=>"Scout misses keep your combo, and scouts pay +"+2*lv+" XP"',
  'lv=>"Los scouts dan +"+2*lv+" XP y +1 combo · Scouts pay +"+2*lv+" XP and +1 combo"');
rep('if(ok){drl.ok++;drl.combo=(drl.combo||0)+1;drl.best=Math.max(drl.best||0,drl.combo);',
  'if(ok){drl.ok++;drl.combo=(drl.combo||0)+1+(e.fresh&&ml("scoutluck")?1:0);drl.best=Math.max(drl.best||0,drl.combo);if(drl.combo%5===0&&window.HZfin128)HZfin128();');
rep('else{sfx.no();if(!(e.fresh&&ml("scoutluck")))drl.combo=0;',
  'else{sfx.no();if(drl.combo>0)popText("' + PAUSE + '","var(--sky)");');

/* ---------- 3. lightning round and Telaraña flight: no time cut on a miss ---------- */
rep('if(ok){lt.combo++;lt.right++;const mm=1+Math.floor(lt.combo/3);lt.score+=10*mm;sfx.ok(lt.combo);popText("+"+10*mm,"var(--good)")}else{lt.combo=0;lt.wrong++;lt.t-=5;sfx.no();popText("-5s","var(--bad)");',
  'if(ok){lt.combo++;lt.right++;const mm=1+Math.min(4,Math.floor(lt.combo/3));lt.score+=10*mm;sfx.ok(lt.combo);popText("+"+10*mm,"var(--good)");if(lt.combo%5===0&&window.HZfin128){HZfin128();lt.score+=10*mm}}else{lt.wrong++;sfx.no();if(lt.combo>0)popText("' + PAUSE + '","var(--sky)");');
rep('const q=lt.q[lt.i%lt.q.length],m=1+Math.floor(lt.combo/3);', 'const q=lt.q[lt.i%lt.q.length],m=1+Math.min(4,Math.floor(lt.combo/3));');
rep('<div class="small muted">Right: +10 times your combo. Wrong: minus 5 seconds, and you see the answer. Every 3 in a row raises the combo.</div>',
  '<div class="small muted">Acierto: +10 × tu combo. Error: ves la respuesta y el combo queda en pausa. Cada 3 aciertos seguidos sube el combo (hasta x5); cada 5 seguidos, ¡remate!<span class="hz-gl" data-l96="1">Right: +10 × your combo. Miss: you see the answer and the combo pauses. Every 3 in a row raises it (up to x5); every 5 in a row is a finisher.</span></div>');
rep('Combos multiply your score; a miss costs 5 seconds and shows you the answer.',
  'Combos multiply your score; a miss shows you the answer, pauses the combo and costs no time.');
rep('if(ok){w.combo++;const g=Math.round(', 'if(ok){w.combo++;if(w.combo%5===0&&window.HZfin128)HZfin128();const g=Math.round(');
rep('else{w.combo=0;w.t-=3;snd("no");', 'else{snd("no");if(w.combo>0)popText("' + PAUSE + '","#3fd8e8");');

/* ---------- 4. global combo and hot streak pause ---------- */
rep('if(st.combo.n>=3){ const bonus=5*(st.combo.n-2);', 'if(st.combo.n%5===0){ const bonus=20;');
rep('} else { if(st.combo.n>=5) toast("Combo roto en x"+st.combo.n); st.combo.n=0; }', '} else { /* fx128c: a miss pauses the combo */ }');
between('else{if(modOn("freeze")&&(st.hot||0)>0', 'st.hot=0}}', 'else{/* fx128c: a miss pauses the hot streak */}}');

/* ---------- 5. streaks: count days, never reset ---------- */
between('if(last===addDays(t,-1))st.streak.n=(st.streak.n||0)+1;', 'else st.streak.n=1;st.streak.last=t}', 'st.streak.n=(st.streak.n||0)+1;st.streak.last=t}');
rep('toast("Checked in, streak day "+(st.streak.n||1)+": "+d.t+"!")', 'toast("✅ ¡Día marcado! Días de plan: "+(st.streak.n||0)+" · "+d.t+" · checked in")');
rep('" more answers to check in (streak day "+(st.streak.n||1)+")"', '" more answers to check in (plan days: "+(st.streak.n||0)+")"');
rep('Answer ${DUTY_N} questions a day to claim. Rewards grow every day of your streak (${st.streak.n||0} so far). Miss a day and it resets, unless you carry a Special pass (you have ${st.items.pass}).',
  'Contesta ${DUTY_N} preguntas al día para cobrar el premio. El premio crece con tus días de plan (${st.streak.n||0}), y esos días nunca se pierden.<span class="hz-gl" data-l96="1">Answer ${DUTY_N} a day to claim. The reward grows with your plan days, and they never reset.</span>');
rep('{t:"$60 + Special pass",f:()=>{gainCash(60);st.items.pass++}}', '{t:"$90",f:()=>gainCash(90)}');
rep('{t:"Special pass",w:8,f:()=>{st.items.pass++}}', '{t:"$60",w:8,f:()=>gainCash(60)}');
rep('pass:{n:"Special pass",d:"Saves your daily streak if you miss one day. Used automatically",price:60}',
  'pass:{n:"Pase especial",d:"Ya no hace falta: tus días de plan nunca se pierden. Se cambia por $60. · Not needed: plan days never reset. Swapped for $60.",price:60}');
rep('pass2:{n:"Special pass 2-pack",d:"2 streak savers.",price:110,f:addI("pass",2)},', '');
rep('pass5:{n:"Special pass 5-pack",d:"5 streak savers.",price:260,f:addI("pass",5)},', '');
rep(',\n {k:"pass2",n:"Two special passes",d:"Streak insurance for two missed days.",price:100,f:()=>{st.items.pass+=2}}];', '];');
rep('BXSUP.warp = {n:"Fast-Pass Key Ring", d:"Five Special passes. Each one saves your daily streak if you miss a day.", price:350, f:()=>{st.items.pass=(st.items.pass||0)+5}};',
  '/* fx128c: the Special pass key ring is gone, plan days never reset */');
/* AAA daily counter */
between('if(st.daily.last===yest){ st.daily.streak=(st.daily.streak||0)+1; }', '} else { st.daily.streak=1; }',
  'st.daily.streak=(st.daily.streak||0)+1; /* fx128c: counts days played, never resets */');
rep('toast("7-day streak! +$100 y confeti");', 'toast("📅 ¡"+r+" días de práctica! +$100 · "+r+" practice days");');
rep('toast(r+"-day streak! +$25");', 'toast("📅 "+r+" días de práctica · +$25 · "+r+" practice days");');
rep('toast("Day "+r+" streak. ¡Vamos!");', '');
rep('toast("30-day streak badge unlocked!");', 'toast("🏅 ¡30 días de práctica! Insignia nueva · 30 practice days badge");');
rep('if(st.daily.lastFreeze!==t && st.daily.streak>0 && st.daily.streak%7===0){', 'if(false){ /* fx128c: no streak freezes, days never reset */');
/* Momentum and drill days */
rep('["momentum","Momentum",350,lv=>"$"+15*lv+" per drill-streak day after each drill (up to 5 days)"]',
  '["momentum","Momentum",350,lv=>"$"+45*lv+" después de cada Drill · after each drill"]');
rep('st.drills.streak=st.drills.d===addDays(today(),-1)?st.drills.streak+1:1;', 'st.drills.streak=(st.drills.streak||0)+1;');
rep('if(ml("momentum"))gainCash(15*ml("momentum")*Math.min(5,st.drills.streak));', 'if(ml("momentum"))gainCash(45*ml("momentum"));');
rep('<span>Drill streak</span><b>${st.drills.streak} day(s)</b>', '<span>Días de Drill<span class="hz-gl" data-l96="1">Drill days</span></span><b>${st.drills.streak}</b>');

/* ---------- runtime: finisher and pass swap ---------- */
const rt = `(function(){
const SH128=[["¡Eche, qué nota!","man, how cool!"],["¡Eso, mi llave!","that's it, buddy!"],["¡Uy, qué nivel!","whoa, top level!"],["¡Bacano!","awesome!"],["¡Ajá, eso es!","yes, that's it!"]];
const RM128=()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(_){return false}};
/* finisher: every 5th in a row. Returns the shout so a strike can put it in its message. */
window.HZfin128=function(){let n=0;try{n=st.fin128=(st.fin128||0)+1}catch(_){n=Math.floor(Math.random()*5)+1}const sh=SH128[(n-1)%SH128.length];
  try{sfx.crit&&sfx.crit()}catch(_){}
  try{const d=document.createElement("div");d.className="fin128"+(RM128()?" rm":"");d.setAttribute("role","status");d.innerHTML='<b></b><small></small>';d.querySelector("b").textContent=sh[0];d.querySelector("small").textContent="¡Remate! · finisher · "+sh[1];document.body.appendChild(d);setTimeout(()=>d.remove(),1100)}catch(_){}
  try{if(!RM128()){const w=document.querySelector(".wrap");if(w){w.classList.remove("shake");void w.offsetWidth;w.classList.add("shake")}}}catch(_){}
  return sh[0]};
document.head.insertAdjacentHTML("beforeend",'<style>.fin128{position:fixed;left:50%;top:34%;transform:translate(-50%,-50%);z-index:120;pointer-events:none;text-align:center;animation:fin128 1.05s cubic-bezier(.2,.9,.3,1) forwards}.fin128 b{display:block;font-size:40px;line-height:1.1;color:#FFC93C;text-shadow:0 3px 0 #7a3a00,0 0 18px rgba(255,201,60,.6)}.fin128 small{display:block;font-size:13px;color:#fff;opacity:.85;margin-top:4px;text-shadow:0 1px 2px #000}.fin128.rm{animation:none;opacity:1}@keyframes fin128{0%{transform:translate(-50%,-50%) scale(.4);opacity:0}18%{transform:translate(-50%,-50%) scale(1.15);opacity:1}30%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{transform:translate(-50%,-60%) scale(1);opacity:0}}</style>');
/* Special passes are gone: swap any held ones for pesos */
setTimeout(function(){try{const n=(st.items&&st.items.pass)||0;if(n>0){st.items.pass=0;gainCash(60*n);save();toast("🎟️ Tus "+n+" pases especiales se cambiaron por $"+60*n+". Tus días de plan nunca se pierden. · Passes swapped for pesos")}}catch(e){console.warn(e)}},4000);
window.HZ128cok=true;
})();`;
new Function(rt);
const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx128c: no </body>');
s = s.slice(0, i) + '<script id="fx128c">\n' + rt + '\n</script>\n' + s.slice(i);
s = s.replace('</head>', '<meta name="fx128c" content="applied">\n</head>');
fs.writeFileSync(F, s);
console.log('fx128c ok');
