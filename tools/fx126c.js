/* fx126c (2026-12-10, s126): battle, Las Tierras and copy fixes from the s125 UX and game-design reviews.
   Runs after fx126 (last build step). Exact-string reps with count checks on the built page, then injects tools/fx126c_rt.js.
   1. Battle timer: never starts when timers are off; a timeout never counts as a miss (the bar just ends). Insomnio's twist
      no longer sets a 12 s limit (it re-asks misses instead). Twist notes are Spanish-first with an English sub-line.
   2. Las Tierras: every reply deals the same hit, a miss never costs Vida (spoken and written recast instead); replies that are
      a fuller or shorter form of the answer count («Soy de Estados Unidos.»); no corpse-run pesos (old stains are refunded);
      no damage bonus for not replaying audio; intro cut to Spanish-first lines; map nodes on arrow keys / d-pad (runtime).
   3. Spanish-first: battle chrome and result screen (runtime HZtt126 for titles/messages), Casa de la familia.
      Day-1 wild battles skip stem-changing conjugation cards until Etapa 2 or the stem-changer lesson.
   4. Back: Escape/B leaves the battle result; data-back on the result's map buttons and on Tu vida's back.
   5. Copy: "1 steps", "Bazurto or Regateo", <html lang="es">, no suegra peso fine.
   6. Auto-walk to an NPC: on arrival the player faces them and the talk opens.
   Refuses to apply twice. Exports patch(s) so a test can run it in memory. */
const fs = require('fs');

function patch(s) {
  const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('fx126c: count ' + c + ' (want ' + n + ') for ' + a.slice(0, 80)); s = s.split(a).join(b); };
  const between = (a, z, b) => { const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('fx126c: start anchor ' + a.slice(0, 60));
    const j = s.indexOf(z, i); if (j < 0) throw new Error('fx126c: end anchor ' + z.slice(0, 60)); s = s.slice(0, i) + b + s.slice(j + z.length); };

  /* ---------- 1. battle timer ---------- */
  rep('function startQTimer(){clearTimers();const b=battle;b.qt0=Date.now();timerId=setInterval(()=>{if(!battle||battle.phase!=="q"){clearTimers();return}const rem=b.qtime-(Date.now()-b.qt0)/1000;const e=$("#qt");if(e)e.style.width=Math.max(0,rem/b.qtime*100)+"%";if(rem<=0){clearTimers();answer(-1)}},100)}',
    'function startQTimer(){clearTimers();const b=battle;if(!b)return;const drop=()=>{const e0=$("#qt");if(e0&&e0.parentElement)e0.parentElement.remove()};if(st.timerMode==="off"||!(b.qtime>0)){b.qtime=0;drop();return}b.qt0=Date.now();timerId=setInterval(()=>{if(!battle||battle!==b||battle.phase!=="q"||!(b.qtime>0)){clearTimers();return}const rem=b.qtime-(Date.now()-b.qt0)/1000;const e=$("#qt");if(e)e.style.width=Math.max(0,rem/b.qtime*100)+"%";if(rem<=0){clearTimers();b.qtime=0;drop();toast("Se acabó el reloj, pero no cuenta como fallo. Responde con calma. · Time is up, but it is not a miss. Take your time.")}},100)}');
  const TW = {
    'Chisme': ['El Chisme riega el cuento: lo que falles vuelve más tarde en la pelea.', 'Chisme spreads gossip: every question you miss comes back later in the fight.'],
    'Bug de Red': ['El Bug de Red va lento: las respuestas cargan una por una. Piensa la tuya primero.', 'Bug de Red lags: answers load one at a time, so think of yours first.'],
    'Insomnio': ['El Insomnio no te deja dormir: lo que falles te lo vuelve a preguntar. Sin reloj.', 'Insomnio keeps you up: whatever you miss, it asks again. No timer.'],
    'Trancón': ['El Trancón es lento pero duro: tiene la mitad más de vida.', 'Trancón is a traffic jam: slow but tough, with half again the health.'],
    'Murciélago Mañana': ['El Murciélago Mañana vuela por el tiempo: preguntas en pasado.', 'Murciélago Mañana flies through time: past-tense questions.'],
    'Falso Amigo': ['El Falso Amigo miente: ojo con palabras que parecen inglés y no lo son.', "Falso Amigo lies: watch for words that look English but aren't."],
    'Excusa': ['La Excusa siempre tiene una razón: preguntas en presente.', 'Excusa always has a reason: present-tense questions.'],
    'La Duda': ['La Duda no se decide: ¿ser o estar?', "La Duda can't decide: ser or estar?"],
    'Neblina': ['La Neblina trae niebla: las opciones se esconden hasta que digas tu respuesta en la cabeza.', "Neblina brings fog: the choices stay hidden until you've said your answer in your head."],
    'Duende Spanglish': ['El Duende Spanglish mezcla idiomas: preguntas de jerga colombiana.', 'Duende Spanglish mixes languages: Colombian slang questions.'],
    'Tilde Perdida': ['La Tilde Perdida se roba los acentos: una rayita cambia el sentido.', 'Tilde Perdida steals accents: one little mark changes the meaning.'],
    'Hidra del Subjuntivo': ['La Hidra del Subjuntivo: preguntas en subjuntivo, y lo que falles vuelve.', 'Hidra del Subjuntivo: subjunctive questions, and every miss comes back.']
  };
  for (const k of Object.keys(TW)) {
    const m = s.match(new RegExp('\\n "' + k + '":\\{d:"([^"]*)"'));
    if (!m) throw new Error('fx126c: twist ' + k);
    rep('\n "' + k + '":{d:"' + m[1] + '"', '\n "' + k + '":{d:' + JSON.stringify(TW[k]));
  }
  rep('"Insomnio":{d:' + JSON.stringify(TW.Insomnio) + ',f:b=>{b.qtime=b.qtime||12}}', '"Insomnio":{d:' + JSON.stringify(TW.Insomnio) + ',f:b=>{b.requeue=true}}');
  rep('slab.insertAdjacentHTML("beforebegin",`<div class="twist-note">${esc(b.twist.d)}</div>`)',
    'slab.insertAdjacentHTML("beforebegin",`<div class="twist-note hz-nogl">${Array.isArray(b.twist.d)?esc(b.twist.d[0])+\'<span class="hz-gl" data-l96="1">\'+esc(b.twist.d[1])+\'</span>\':esc(b.twist.d)}</div>`)');
  /* twist extras (e.g. Excusa's present-tense pair) obey the Day-1 stem-changer gate too */
  rep('extra.forEach((it,j)=>{b.items.push(it);', 'if(window.HZstem126)extra=HZstem126(extra,false);extra.forEach((it,j)=>{b.items.push(it);');

  /* ---------- 3. battle chrome, Spanish-first ---------- */
  rep('<button class="btn sm" id="run">${b.mode==="boss"?"Retreat":b.mode==="medic"?"Leave":"Run"}</button>',
    '<button class="btn sm" id="run">${b.mode==="boss"?\'Retirarse<span class="hz-gl" data-l96="1">Retreat</span>\':b.mode==="medic"?\'Salir<span class="hz-gl" data-l96="1">Leave</span>\':\'Huir<span class="hz-gl" data-l96="1">Run</span>\'}</button>');
  rep('const counter=b.mode==="boss"?"BOSS HP "+Math.max(0,b.foeHP):b.mode==="medic"?(b.queue.length-b.i)+" WOUNDS LEFT":"QUESTION "+Math.min(b.i+1,b.queue.length)+" / "+b.queue.length;',
    'const counter=b.mode==="boss"?"VIDA DEL JEFE "+Math.max(0,b.foeHP):b.mode==="medic"?"QUEDAN "+(b.queue.length-b.i)+" HERIDAS":"PREGUNTA "+Math.min(b.i+1,b.queue.length)+" / "+b.queue.length;');
  rep('${b.enraged?`<small>ENRAGED</small>`:""}', '${b.enraged?`<small>FURIOSO</small>`:""}');
  rep('<div class="hn">You ${st.hp}/${mh}</div>', '<div class="hn">Tú ${st.hp}/${mh}</div>');
  rep('${od>=odMax()?"OVERDRIVE<br>READY":od>=odMax()-1?"OVERDRIVE<br>1 TO GO":"Racha "+od+"/"+odMax()}${(b.swUsed||0)<modLv("secondwind")&&b.mode!=="medic"?"<br>2ND WIND x"',
    '${od>=odMax()?"A TOPE<br>¡LISTO!":od>=odMax()-1?"A TOPE<br>FALTA 1":"Racha "+od+"/"+odMax()}${(b.swUsed||0)<modLv("secondwind")&&b.mode!=="medic"?"<br>2º ALIENTO x"');
  rep('<span class="lbl">How sure?</span>${[["s","Sure"],["t","Think so"],["g","Guess"]].map(([k,t])=>`<button class="bet ${(b.conf||"t")===k?"on":""}" data-bet="${k}" role="radio" aria-checked="${(b.conf||"t")===k}">${t}</button>`).join("")}',
    '<span class="lbl" title="How sure?">¿Qué tan seguro?</span>${[["s","Seguro","Sure"],["t","Creo que sí","Think so"],["g","Adivino","Guess"]].map(([k,t,en])=>`<button class="bet ${(b.conf||"t")===k?"on":""}" data-bet="${k}" role="radio" aria-checked="${(b.conf||"t")===k}" title="${en}">${t}<span class="hz-gl" data-l96="1">${en}</span></button>`).join("")}');
  rep('<button class="btn sm" id="bfocus">Focus (-1 OD): remove a wrong answer</button><span class="small muted">Spend overdrive for a clearer read.</span>',
    '<button class="btn sm" id="bfocus">Enfocar (-1 racha): quita una opción mala<span class="hz-gl" data-l96="1">Focus: remove a wrong answer</span></button><span class="small muted">Gasta racha para ver más claro.<span class="hz-gl" data-l96="1">Spend your streak for a clearer read.</span></span>');
  rep('<div class="lbl" style="color:var(--gold);text-align:center">Strike! Tap when the bar hits gold</div>',
    '<div class="lbl" style="color:var(--gold);text-align:center">¡Golpe! Pulsa cuando la barra llegue al dorado</div><span class="hz-gl" data-l96="1" style="text-align:center">Strike! Press when the bar hits gold</span>');
  rep('<b>${b.lastOk?b.strikeMsg||"Hit!":b.pick===-1?"Time\'s up!":"Almost. Good catch."}</b> ${explainHTML(q,b.pick)||((b.lastOk?"":"Answer: "+esc(q.opts.find(o=>o.ok).t)+". ")+esc(q.why||""))}${b.betMsg?`<div class="small" style="margin-top:6px;color:${b.lastOk?"var(--gold)":"var(--bad)"}"><b>${esc(b.betMsg)}</b></div>`:""}',
    '<b>${(window.HZtt126||esc)(b.lastOk?b.strikeMsg||"Hit!":b.pick===-1?"Time\'s up!":"Almost. Good catch.")}</b> ${explainHTML(q,b.pick)||((b.lastOk?"":"Respuesta: "+esc(q.opts.find(o=>o.ok).t)+". ")+esc(q.why||""))}${b.betMsg?`<div class="small" style="margin-top:6px;color:${b.lastOk?"var(--gold)":"var(--sky)"}"><b>${(window.HZtt126||esc)(b.betMsg)}</b></div>`:""}');
  rep('<div class="small muted" style="margin-top:6px">Truco: ${esc(LBY[q.it.lid].mn)}</div>`:""}${!b.lastOk?`<div class="small" style="margin-top:6px;color:var(--sky)"><b>Comeback:</b> This one will come back in El Café or training so you can lock it in.</div>`:""}',
    '<div class="small muted" style="margin-top:6px">Truco: ${esc(LBY[q.it.lid].mn)}</div>`:""}${!b.lastOk?`<div class="small" style="margin-top:6px;color:var(--sky)"><b>Vuelve luego:</b> esta sale otra vez en El Café o en el entrenamiento para que la fijes.<span class="hz-gl" data-l96="1">Comeback: this one comes back in El Café or training so you can lock it in.</span></div>`:""}');
  rep('${par!=null?"Swap partner":"Pick a partner"} (${Object.keys(st.dex).length} caught)', '${par!=null?"Cambiar compañero":"Escoger compañero"} (${Object.keys(st.dex).length} atrapados)');
  rep('${esc(SPECIES[par].n)}: ${esc(SKILL[par].n)} (${skillUses(par)-(b.skillUsed||0)} left)', '${esc(SPECIES[par].n)}: ${esc(SKILL[par].n)} (quedan ${skillUses(par)-(b.skillUsed||0)})');
  /* strike messages */
  rep('msg="CRITICAL!"', 'msg="¡CRÍTICO!"');
  rep('mult=1.5;msg="Great hit!"', 'mult=1.5;msg="¡Buen golpe!"');
  rep('mult=1.1;msg="Hit!"', 'mult=1.1;msg="¡Golpe!"');
  rep('msg="Glancing hit."', 'msg="Golpe de refilón."');
  rep('msg="TRIPLE BITE!"', 'msg="¡TRIPLE MORDIDA!"');
  rep('msg="QUICK DRAW! "+msg', 'msg="¡RAPIDITO! "+msg');
  rep('msg="COMEBACK! "+msg', 'msg="¡REMONTADA! "+msg');
  rep('b.strikeMsg=msg+" "+dmg+" damage"+(pb?" (+"+pb+" from "+SPECIES[st.partner].n+")":"")+". +"+xp+" XP";',
    'b.strikeMsg=msg+" "+dmg+" de daño"+(pb?" (+"+pb+" de "+SPECIES[st.partner].n+")":"")+". +"+xp+" XP";');
  rep('setTimeout(()=>popText(b.foe.n+" is ENRAGED!","var(--bad)"),500)', 'setTimeout(()=>popText("¡"+b.foe.n+" se puso furioso!","var(--bad)"),500)');
  /* result screen */
  rep('<h1 class="pix" style="font-size:16px;color:${ko?"var(--bad)":"var(--gold)"}">${esc(title)}</h1>', '<h1 class="pix" style="font-size:16px;color:${ko?"var(--bad)":"var(--gold)"}">${(window.HZtt126||esc)(title)}</h1>');
  rep('${msg?`<p class="muted" style="margin:0">${esc(msg)}</p>`:""}\n   ${dropLine?', '${msg?`<p class="muted" style="margin:0">${(window.HZtt126||esc)(msg)}</p>`:""}\n   ${dropLine?');
  rep('<b style="color:var(--gold)">Partner:</b> ${esc(partnerLine)}', '<b style="color:var(--gold)">Compañero:</b> ${esc(partnerLine)}');
  rep('<div class="lbl" style="color:var(--sky)">So close</div><ul style="margin:6px 0 0;padding-left:18px">${close.map(c=>`<li>${esc(c)}</li>`).join("")}</ul>',
    '<div class="lbl" style="color:var(--sky)">Ya casi</div><span class="hz-gl" data-l96="1">So close</span><ul style="margin:6px 0 0;padding-left:18px">${close.map(c=>`<li>${(window.HZtt126||esc)(c)}</li>`).join("")}</ul>');
  rep('<tr><td>Best combo</td><td>${b.maxCombo}</td></tr><tr><td>Critical hits</td><td>${b.crits}</td></tr>${drop?`<tr><td>Dropped</td>',
    '<tr><td>Mejor combo</td><td>${b.maxCombo}</td></tr><tr><td>Golpes críticos</td><td>${b.crits}</td></tr>${drop?`<tr><td>Te cayó</td>');
  rep('<h2 class="pix" style="font-size:12px">New echoes</h2>', '<h2 class="pix" style="font-size:12px">Ecos nuevos</h2><span class="hz-gl" data-l96="1">New echoes: misses to review</span>');
  rep('else{title="Practice round: casi";if(st.rep.int<30)st.cash=Math.max(0,st.cash-25);msg=', 'else{title="Practice round: casi";msg=');
  /* end buttons: Spanish labels; map exits carry data-back so Escape / B leave the result screen */
  rep('`<button class="btn gold wide" data-act="next">Next room: ${esc(ls[k+1].t)}</button>`:`<button class="btn gold wide" data-act="boss">Fight ${esc(BOSS[b.ch])}</button>`',
    '`<button class="btn gold wide" data-act="next">Siguiente sala: ${esc(ls[k+1].t)}</button>`:`<button class="btn gold wide" data-act="boss">Pelear con ${esc(BOSS[b.ch])}</button>`');
  rep('${b.foeHP<=0?"Fight again for 3 stars":"Rematch"}', '${b.foeHP<=0?"Pelear otra vez por 3 estrellas":"Revancha"}');
  rep('data-act="again">Another Mirror Match</button>', 'data-act="again">Otro duelo de espejo</button>');
  rep('<b>${esc(sp.n)}</b> is stunned. ', '<b>${esc(sp.n)}</b> quedó aturdido. ');
  rep('` &middot; caught ${st.dex[b.foe.sp]}x`:` &middot; <span style="color:var(--gold)">not in your Dex yet</span>`', '` &middot; atrapado ${st.dex[b.foe.sp]}x`:` &middot; <span style="color:var(--gold)">aún no está en tu Dex</span>`');
  rep('<div class="muted">You catch it if ${Math.round((window.HZcapNeed?HZcapNeed(b):.75)*100)}% or more of your first tries were right; capture bonuses lower that bar. You got ${Math.round((window.HZcapAcc?HZcapAcc(b):0)*100)}%.</div>',
    '<div class="muted">Lo atrapas si acertaste a la primera el ${Math.round((window.HZcapNeed?HZcapNeed(b):.75)*100)}% o más; los bonos de captura bajan esa marca. Sacaste ${Math.round((window.HZcapAcc?HZcapAcc(b):0)*100)}%.</div>');
  rep('data-act="mcap">Master net, never misses (x${st.items.mnet})</button>', 'data-act="mcap">Red maestra, nunca falla (x${st.items.mnet})</button>');
  rep('${st.items.net?"Throw a capture net (x"+st.items.net+")":"No capture nets left. La Tienda sells them"}', '${st.items.net?"Lanzar una red (x"+st.items.net+")":"No te quedan redes. La Tienda las vende"}');
  rep('<button class="btn wide" data-act="world">Let it go</button>', '<button class="btn wide" data-act="world" data-back>Let it go</button>');
  rep('<button class="btn wide" data-act="world">Back to the barrio</button>', '<button class="btn wide" data-act="world" data-back>Back to the barrio</button>', 2);
  rep('return `<button class="btn gold wide" data-act="world">Back to the range</button>`}', 'return `<button class="btn gold wide" data-act="world" data-back>Back to the range</button>`}');
  /* Escape / B on the result screen (no Huir button there): take the screen's exit */
  rep('if(run){run.click();return true}return false}', 'if(run){run.click();return true}const ex=view.querySelector("[data-back]:not([disabled]),[data-act=world],[data-act=bld],[data-act=clinic],[data-act=lib]");if(ex&&ex.offsetParent){ex.click();return true}return false}');

  /* Day-1 wild battles: no stem-changing conjugation cards before Etapa 2 or the stem-changer lesson */
  rep('const _wp47=wildPool;wildPool=function(fl){try{',
    'function stem126(out,fill){if(!Array.isArray(out))return out;try{if(typeof curFL==="function"&&curFL()>=2)return out}catch(e){}\n' +
    '  const RX=/\\b(pierd|piens|quier|vuelv|duerm|encuentr|cuent|jueg|pid|sirv|repit|cierr|empiez|entiend|recuerd|prefier|sient|muev|almuerz)/i;\n' +
    '  const bad=it=>{if(!it)return false;if(st.stars&&(st.stars[it.lid]||0)>0)return false;const L=(typeof LBY!=="undefined"&&LBY[it.lid])||{};if(/stem/i.test(L.t||""))return true;return /→|present\\?|, present\\b|now or usually/i.test(String(it.q||""))&&RX.test(String(it.a||""))};\n' +
    '  const keep=out.filter(it=>!bad(it));if(keep.length===out.length||fill===false)return keep;\n' +
    '  try{const pool=shuffle(ITEMS.filter(it=>itemOpen(it)&&!bad(it)&&!keep.includes(it)));while(keep.length<out.length&&pool.length)keep.push(pool.shift())}catch(e){}return keep.length?keep:out}\n' +
    'window.HZstem126=stem126;\n' +
    'const _wp47=wildPool;wildPool=function(fl){const r=_wp47b.apply(this,arguments);try{return stem126(r)}catch(e){return r}};const _wp47b=function(fl){try{');

  /* ---------- Casa de la familia, Spanish-first ---------- */
  rep('const opts=[["c_almuerzo","Lunch with the family"],["f_mesa","Blessing the table"],["f_sobremesa","A faith question at the table"],["f_pascua","Pascha in two calendars"]];',
    'const opts=[["c_almuerzo","Almuerzo con la familia","Lunch with the family"],["f_mesa","Bendecir la mesa","Blessing the table"],["f_sobremesa","Una pregunta de fe en la mesa","A faith question at the table"],["f_pascua","La Pascua en dos calendarios","Pascha in two calendars"]];');
  rep('view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Casa de la familia</h1>${backBtn("Leave")}</div>${window.HZPHOTO||""}\n   <div class="win stack" style="gap:6px"><div class="row" style="justify-content:space-between"><b>Family trust</b><span class="pix" style="color:var(--gold)">${st.trust}/100</span></div>${bar(st.trust)}\n    <div class="small muted">Grows with right answers in the coast, family and faith chapters (up to 12 a day) and with every family scene. Next: ${nextMile()}.</div></div>\n   <div class="win stack" style="gap:6px"><div class="lbl">What\'s happening at the house</div>${opts.map(([k,n])=>`<button class="btn wide" data-fh="${k}">${n}</button>`).join("")}</div>\n   ${seen.length?`<div class="win stack small" style="gap:4px"><div class="lbl">Moments so far</div>',
    'view.innerHTML=`<div class="stack hz-nogl"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Casa de la familia</h1>${backBtn("Leave")}</div>${window.HZPHOTO||""}\n   <div class="win stack" style="gap:6px"><div class="row" style="justify-content:space-between"><b>Confianza de la familia<span class="hz-gl" data-l96="1">Family trust</span></b><span class="pix" style="color:var(--gold)">${st.trust}/100</span></div>${bar(st.trust)}\n    <div class="small muted">Crece con cada respuesta buena de la costa, la familia y la fe (hasta 12 al día) y con cada escena en familia. Siguiente: ${nextMile()}.<span class="hz-gl" data-l96="1">Grows with right answers in the coast, family and faith chapters (up to 12 a day) and with every family scene.</span></div></div>\n   <div class="win stack" style="gap:6px"><div class="lbl">¿Qué pasa en la casa?</div><span class="hz-gl" data-l96="1">What\'s happening at the house</span>${opts.map(([k,n,en])=>`<button class="btn wide" data-fh="${k}">${n}<span class="hz-gl" data-l96="1">${en}</span></button>`).join("")}</div>\n   ${seen.length?`<div class="win stack small" style="gap:4px"><div class="lbl">Momentos hasta ahora</div><span class="hz-gl" data-l96="1">Moments so far</span>');
  rep('return m?m[0]+" ("+m[1]+")":"complete"}', 'return m?m[0]+" ("+m[1]+")":"completa"}');

  /* ---------- 4. Tu vida: ◀ carries data-back (Escape / B return to the Menu) ---------- */
  rep('<button class="btn sm" id="lifeBack">Back</button>', '<button class="btn sm" id="lifeBack" data-back>Volver<span class="hz-gl" data-l96="1">Back</span></button>');

  /* ---------- 2. Las Tierras ---------- */
  rep('function answer(k){const f=F;if(!f||f.locked)return;stopT();f.locked=true;const q=f.q,pk=k>=0?q.opts[k]:null,isP=!!(q.prec&&pk===q.prec),ok=k>=0&&(pk===q.ans||isP);f.pick=k;',
    '/* fx126c: a reply that is the answer with a piece left off (or added) fits too; a miss gets the same hit plus a recast */\n' +
    'function fit126(a,b){const n=x=>String(x||"").toLowerCase().replace(/[¿?¡!.,;:«»"]/g," ").replace(/\\s+/g," ").trim();a=n(a);b=n(b);if(!a||!b)return false;if(a===b)return true;const s=a.length<b.length?a:b,l=a.length<b.length?b:a;return s.split(" ").length>=3&&l.startsWith(s+" ")}\n' +
    'function recast126(f,q){try{if(q.voice)hl72(kw72(q.voice),"ok")}catch(e){}const rc=dur72(q.ans)>0,fb=view.querySelector("#tz-root .tz-fb");\n' +
    '  if(fb&&!fb.querySelector("#tz72x")){const b=document.createElement("button");b.className="btn sm";b.id="tz72x";b.style.marginTop="8px";b.innerHTML=rc?\'🔁 Oír la respuesta <span class="small muted">· hear the reply (X)</span>\':\'🔁 Oír otra vez <span class="small muted">· hear it again (X)</span>\';b.onclick=()=>rc?play72(q.ans):play72(q.voice,slow72());fb.appendChild(b)}\n' +
    '  setTimeout(()=>{if(F===f&&f.q===q&&f.locked&&onScr("tz-fight")){if(rc)play72(q.ans);else if(q.voice)play72(q.voice,slow72())}},300)}\n' +
    'function answer(k){const f=F;if(!f||f.locked)return;stopT();f.locked=true;const q=f.q,pk=k>=0?q.opts[k]:null,isP=!!(q.prec&&pk===q.prec),fit=k>=0&&!isP&&pk!==q.ans&&fit126(pk,q.ans),ok=k>=0&&(pk===q.ans||isP||fit);f.pick=k;f.fit126=fit;if(fit)q.fit126=pk;');
  rep('const cl72=!!(q.voice&&!f.rep72);if(cl72)d*=1.15;d*=tb73(f,q,cl72);', 'const cl72=!!(q.voice&&!f.rep72);d*=tb73(f,q,true);');
  rep('"Golpeas por "+d+"."+(cl72?" Oído limpio, sin repetir: +15%.":"")+(f.tbm73||"")', '"Golpeas por "+d+"."+(f.fit126?" ✅ También vale.":"")+(f.tbm73||"")');
  between('else{f.combo=0;const d=Math.round(f.atk*(.9+Math.random()*.2)*(f.phase>=2?1.15:1));Z.hp-=d;', 'renderFight();miss72(f,q)}}',
    'else{const d=Math.round(dmgBase()*(1+Math.min(.5,f.combo*.1))*(.9+Math.random()*.2));f.hp-=d;sv();emit("impact",{crit:false});setTimeout(()=>window.HZhit84&&HZhit84(true,d,false),0);popText("-"+d,"#fff");\n' +
    '    f.log={ok:false,soft:true,h:(k<0?"Se acabó el tiempo, pero igual golpeas por "+d+".":"Golpeas por "+d+".")+" Así lo dice la gente: «"+q.ans+"»",why:q.why};\n' +
    '    {const foe=$t("#tzFoe");if(foe)foe.classList.add("hit")}\n' +
    '    if(f.hp<=0)f.pend73=()=>phaseOrWin();else if(f.boss&&f.phase<f.phases&&f.hp<=f.max*(1-f.phase/f.phases))f.pend73=()=>phaseUp();\n' +
    '    renderFight();recast126(f,q)}}');
  rep('<div class="tz-fb ${f.log.ok?"ok":"no"}">', '<div class="tz-fb ${f.log.ok||f.log.soft?"ok":"no"}">');
  rep('${f.log.ok?"Seguir · Continue":"Volver a la pelea · Back to the fight"}', 'Seguir · Continue');
  rep('if(t===q.ans||(q.prec&&t===q.prec))b.classList.add("ok")', 'if(t===q.ans||(q.prec&&t===q.prec)||(q.fit126&&t===q.fit126))b.classList.add("ok")');
  /* no corpse run: an old save's dropped pesos come straight back */
  rep('function renderHub(){if(F&&F.hp<=0&&!F.dead)return phaseOrWin();if(!Z.intro)return renderIntro();',
    'function renderHub(){if(F&&F.hp<=0&&!F.dead)return phaseOrWin();if(Z.stain){Z.pesos+=Z.stain.p||0;Z.stain=null;sv()}if(!Z.intro)return renderIntro();');
  rep('${nb}/7 jefes derrotados · Tap a region to travel</div>', '${nb}/7 jefes derrotados · Escoge un lugar para viajar<span class="hz-gl" data-l96="1">Pick a place to travel (arrows or d-pad, then A)</span></div>');
  rep('<div class="small muted">No attack timer in fights. On by default. Turn it off for a faster, harder fight.</div>',
    '<div class="small muted">Sin reloj en las peleas. Viene encendido. Apágalo si quieres golpes críticos por rapidez.<span class="hz-gl" data-l96="1">No attack timer in fights. On by default. Turn it off for speed crits.</span></div>');
  rep('<div class="small muted">Listen first. The replies stay hidden until you ask for them, so you work out the meaning before you see choices. The timer waits.</div>',
    '<div class="small muted">Primero oyes. Las respuestas salen cuando las pidas, así entiendes antes de ver opciones. El reloj espera.<span class="hz-gl" data-l96="1">Listen first. The replies stay hidden until you ask, so you work out the meaning before you see choices. The timer waits.</span></div>');
  rep('<div class="small muted">See the intro again.</div>', '<div class="small muted">Ver la intro otra vez.<span class="hz-gl" data-l96="1">See the intro again.</span></div>');
  rep('toast("La niebla lo cubre. Beat "+r.need.map(k=>RBY[k].boss.n).join(r.all?" and ":" or ")+" first.")', 'toast("La niebla lo cubre. Primero vence a "+r.need.map(k=>RBY[k].boss.n).join(r.all?" y ":" o ")+". · Beat them first.")');
  between('<p style="margin:0">Travel the coast from Getsemaní to Santa Marta.', 'Modo tranquilo (no timer) is on; turn it off on the map screen for crits.</p></div>',
    '<p style="margin:0">Viaja por la costa, de Getsemaní a Santa Marta. La gente te habla en español: <b>entiende y escoge la respuesta, ese es tu golpe.</b><span class="hz-gl" data-l96="1">Travel the coast from Getsemaní to Santa Marta. People talk to you in Spanish: understand them and pick the reply, that is your attack.</span></p>\n' +
    '  <p style="margin:0">Si no le atinas, igual golpeas y oyes cómo lo dice la gente. Nunca pierdes vida ni pesos.<span class="hz-gl" data-l96="1">If you miss, you still hit and you hear how people say it. You never lose health or pesos.</span></p>\n' +
    '  <p style="margin:0">En cada <b>Sitio de Gracia</b> descansas y subes de nivel con tus <b>pesos</b>. El séptimo jefe te espera en <b>La Gran Sobremesa</b>, en Manga.<span class="hz-gl" data-l96="1">At each Sitio de Gracia you rest and level up with your pesos. The seventh boss waits at La Gran Sobremesa in Manga.</span></p>\n' +
    '  <p class="small muted" style="margin:0"><span class="kb77">Teclas 1 a 4 para responder.</span><span class="pad77">A B X Y para responder, L1 para oír otra vez.</span> 🔊 repite, 🐢 más despacio.<span class="hz-gl" data-l96="1">Keys 1–4 or A B X Y answer; 🔊 replays, 🐢 plays it slower.</span></p></div>');

  /* ---------- 5. copy ---------- */
  rep('nl.textContent="> "+st.nav.label+(navPath?" · "+navPath.length+" steps":"")', 'nl.textContent="> "+st.nav.label+(navPath?" · "+(navPath.length?navPath.length+(navPath.length===1?" paso":" pasos"):"ya llegaste"):"")');
  rep('"El mercado de Bazurto or Regateo en Bazurto"', '"Regateo en Bazurto"');
  rep('<!doctype html><html lang="en">', '<!doctype html><html lang="es">');

  /* ---------- 6. auto-walk to an NPC: face them on arrival and open the talk ---------- */
  rep('if(!p||blockedT(p[0],p[1])){autoWalk=false;updHud();if(p||!navPath)toast(',
    'if(!p&&navPath&&!navPath.length){const tg=navTarget(st.nav);if(tg&&Math.abs(tg.x-P.x)+Math.abs(tg.y-P.y)===1&&MAP[tg.y][tg.x]!=="D"){P.dir=tg.x>P.x?"right":tg.x<P.x?"left":tg.y>P.y?"down":"up";autoWalk=false;updHud();\n' +
    '    setTimeout(()=>{try{if(mode==="world"&&!dlgOpen){if(npcAt(tg.x,tg.y))interact();else toast("Ya llegaste · pulsa A · You\'re here, press A")}}catch(e){}},120);return}}\n' +
    '  if(!p||blockedT(p[0],p[1])){autoWalk=false;updHud();if(p||!navPath)toast(');
  return s;
}
module.exports = { patch };

if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('<script id="fx126c">')) throw new Error('fx126c already applied');
  const rt = fs.readFileSync('tools/fx126c_rt.js', 'utf8'); new Function(rt);
  s = patch(s);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx126c: no </body>');
  s = s.slice(0, i) + '<script id="fx126c">\n' + rt + '\n</script>\n' + s.slice(i);
  s = s.replace('</head>', '<meta name="fx126c" content="applied">\n</head>');
  fs.writeFileSync(f, s); console.log('fx126c ok');
}
