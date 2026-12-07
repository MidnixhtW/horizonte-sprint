/* Learn, don't memorize (2026-12-05). Runs after final73.js:  node tools/learn74.js [html]
   User: "Make me getting questions I missed double the money I receive as an incentive to learn the question.
          Also, be sure that the game productively helps you actually learn the Spanish, not just memorize answers."
   1. Comeback pay x2: a question you missed earlier, answered right later, pays double. Only on a spaced comeback
      (at least 10 minutes after the miss, and not a miss from this same fight), so it rewards memory, not echo.
      Main mode: the strike's cash is paid twice; La Clínica treatments pay $6 (double the $3 base).
      Las Tierras: the line pays twice its share of the fight's pesos, once per recovered miss.
   2. Comebacks are reshaped so the old option set can't be recalled by shape:
      main mode: a wound already healed once can come back as a mirror question;
      Las Tierras: Repetidor repeats get freshly drawn wrong replies.
   3. Las Tierras comebacks are asked by ear: the written line stays hidden until you answer (replay is free,
      "Ver texto" shows it any time, and nothing is lost for using it). Not when the coach's mood is low. */
const fs = require('fs'), path = require('path');
const f = path.resolve(process.argv[2] || path.join(__dirname, '../cur/emp.html'));
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) { console.error('learn74: expected ' + n + ' of: ' + a.slice(0, 100) + ' (found ' + c + ')'); process.exit(1) } s = s.split(a).join(b) };

/* ---------- main mode ---------- */
rep('function wound(id){const w=st.w[id]||{box:0,n:0,due:today()};w.box=Math.max(0,(w.box||0)-1);w.n++;w.due=today();st.w[id]=w}',
  'function wound(id){const w=st.w[id]||{box:0,n:0,due:today()};w.box=Math.max(0,(w.box||0)-1);w.n++;w.due=today();w.t=Date.now();st.w[id]=w}\n' +
  '/* a spaced comeback: the wound is due, it is at least 10 minutes old, and it was not missed in this battle */\n' +
  'function cbk74(id,it,b){const w=st.w[id];return!!(w&&w.due<=today()&&(!w.t||Date.now()-w.t>=6e5)&&!(b&&b.misses&&b.misses.includes(it)))}');
rep('const ok=k>=0&&q.opts[k].ok;b.pick=k;b.lastOk=ok;', 'const ok=k>=0&&q.opts[k].ok;b.pick=k;b.lastOk=ok;b.cbk=false;');
rep('if(b.mode==="medic"){if(ok){if(heal(id)){', 'if(b.mode==="medic"){if(ok){const cb74=cbk74(id,q.it,b);if(heal(id)){');
rep('}else{gainXP(8);b.xp+=8;popText("+8 XP")}}else wound(id);',
  '}else{gainXP(8);b.xp+=8;if(cb74){gainCash(6);b.cash+=6;popText("+8 XP · +$6 ×2")}else popText("+8 XP")}}else wound(id);');
rep('if(ok){b.correct++;b.combo++;b.maxCombo=Math.max(b.maxCombo,b.combo);sfx.ok(b.combo);if(st.w[id]&&b.mode!=="medic")heal(id);',
  'if(ok){b.correct++;b.combo++;b.maxCombo=Math.max(b.maxCombo,b.combo);sfx.ok(b.combo);if(st.w[id]&&b.mode!=="medic"){b.cbk=cbk74(id,q.it,b);heal(id)}');
rep('gainXP(xp);gainCash(cash+(mult>=2?3:0));',
  'gainXP(xp);gainCash(cash+(mult>=2?3:0));if(b.cbk){const cc74=cash+(mult>=2?3:0);gainCash(cc74);b.cash+=cc74;b.cbk=false;msg="¡LA APRENDISTE! $×2 · "+msg}');
/* a wound you've healed once comes back reshaped half the time, so the wording alone can't carry it */
rep('if(!noRecall&&!noMirror&&st.mirror!==false&&/11$/.test(st.hist[it.id]||"")&&Math.random()<.35)',
  'if(!noRecall&&!noMirror&&st.mirror!==false&&((/11$/.test(st.hist[it.id]||"")&&Math.random()<.35)||(st.w[it.id]&&(st.w[it.id].box||0)>=1&&Math.random()<.5)))');

/* ---------- Las Tierras ---------- */
rep('function rv72(q,ok,f){',
  '/* comeback lines: a miss marks the line; a right answer at least 10 minutes later (not a miss from this fight) pays x2 once */\n' +
  'function isCb74(f,q){const x=q&&q.voice&&co73().it[q.voice];return!!(x&&x.ms&&!q.eco73&&Date.now()-x.ms>=6e5&&!((f&&f.miss72)||[]).some(m=>m.voice===q.voice))}\n' +
  'function cb74(q,ok,f){const x=co73().it[q.voice];if(!x||!f)return;if(!ok){if(!x.ms)x.ms=Date.now();return}if(!isCb74(f,q))return;\n' +
  '  const v=Math.max(3,Math.round(f.pay/5))*2;delete x.ms;Z.pesos+=v;f.cb74=v}\n' +
  'const ear74=(f,q)=>!!(f&&q&&q.voice&&!f.locked&&f.tx74!==q&&mood73()!=="low"&&isCb74(f,q));\n' +
  'function rv72(q,ok,f){');
rep('fs73(q.voice,g);sv();', 'fs73(q.voice,g);cb74(q,ok,f);sv();');
rep('if(!q.eco73)rec(q.id,ok);rv72(q,ok,f);', 'f.cb74=0;if(!q.eco73)rec(q.id,ok);rv72(q,ok,f);');
rep('+(f.tbm73||""),why:q.why,auto:true};', '+(f.tbm73||"")+(f.cb74?" ¡La aprendiste! +"+f.cb74+" pesos ×2.":""),why:q.why,auto:true};');
rep('${chip73()}<div class="q">${E(q.q)}</div>',
  '${chip73()}${ear74(f,q)?`<div class="q tz74ear">🎧 <b>De oído</b> <span class="small muted">· you missed this one before. Catch it by sound.</span> <button class="btn sm" id="tz74t">Ver texto · show text</button></div>`:`<div class="q">${E(q.q)}</div>`}');
rep('const n=$t("#tzNext");if(n)n.onclick=()=>afterTurn();',
  'const n=$t("#tzNext");if(n)n.onclick=()=>afterTurn();{const t74=$t("#tz74t");if(t74)t74.onclick=()=>{if(F!==f||f.q!==q)return;f.tx74=q;const keep=f.t0;renderFight();f.t0=keep}}');
/* Repetidor repeats draw fresh wrong replies */
rep('return{q:"«"+x.say+"»",ctx:x.who,voice:x.say,', 'return{k74:x.k,en74:x.en,q:"«"+x.say+"»",ctx:x.who,voice:x.say,');
rep('const q0=o[(f.n73*7)%o.length];return Object.assign({},q0,{eco73:true,opts:sh(q0.opts.slice())})',
  'const q0=o[(f.n73*7)%o.length];let nq=q0;try{if(q0.k74)nq=qFromRound({k:q0.k74,who:q0.ctx,say:q0.voice,ok:q0.ans,en:q0.en74||""})}catch(e){}return Object.assign({},q0,{eco73:true,opts:sh(nq.opts.slice())})');
rep('window.TZdebug={co73,', 'window.TZdebug={isCb74,ear74,co73,');

fs.writeFileSync(f, s);
console.log('learn74 ok: comeback pay x2 (main + Tierras), reshaped comebacks, Tierras comebacks by ear, fresh Repetidor options');
