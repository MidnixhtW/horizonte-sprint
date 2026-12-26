/* fx93: coach honesty, drills and Dilo de memoria.
   1 Coach: an answer to an item first met under 20 minutes ago counts as recent (weight .5), never cold.
     Promotion also needs answers from 2 different days and 8 cold answers in the last 40.
   2 Recuerdas (kept) only counts an item answered right on a later day than it was first met.
   3 One name per scale: Nivel is fluency only; the XP level is Rango.
   4 No chance rewards: care packages and supply drops follow a fixed rotation.
   5 Drills: no item twice, no same prompt twice, and lines answered minutes ago sit out when there are enough others.
   6 Copy: clean-run end card, Spanish curt option, no «...» lines as distractors, English and a reason on a family-talk miss, gloss on ¡De una!.
   7 Deck: after an answer the Next button scrolls into view and takes focus; overlays focus their first button; toasts sit in the corner.
   8 🎙 Dilo de memoria: English prompt, say the Spanish out loud, reveal, rate yourself. Lines met on an earlier day count as production. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fx93-applied')) throw new Error('fx93 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('fx93: expected ' + n + ' of ' + a.slice(0, 80) + ', found ' + c); s = s.split(a).join(b); }

// ---- 1 coach ----
rep('kind=brHelp()?"help":(kind||"cold");',
    'kind=brHelp()?"help":(kind||"cold");const fs93=M.fs||(M.fs={}),now93=Date.now(),f93=fs93[id];if(!f93)fs93[id]=now93;if((kind==="cold"||kind==="audio")&&(!f93||now93-f93<12e5))kind="recent";');
rep('if(w>=.5){M.n++;M.log.push({L,ok:ok?1:0});', 'if(w>=.5){M.n++;M.log.push({L,ok:ok?1:0,d:today(),c:w>=1?1:0});');
rep('const ks=Object.keys(M.it);if(ks.length>1500)ks.slice(0,300).forEach(k=>delete M.it[k]);',
    'const ks=Object.keys(M.it);if(ks.length>1500)ks.slice(0,300).forEach(k=>delete M.it[k]);const kf=Object.keys(fs93);if(kf.length>3000)kf.slice(0,600).forEach(k=>delete fs93[k]);');
rep('return nL>=15&&brAcc(20)>=.8&&M.th>=BR_B0[L+1]?L+1:0}',
    'return nL>=15&&brAcc(20)>=.8&&M.th>=BR_B0[L+1]&&brDays93()>=2&&M.log.filter(r=>r.c).length>=8?L+1:0}\nfunction brDays93(){return new Set(br90().log.map(r=>r.d).filter(Boolean)).size}');
rep('if(fl<5&&v.n>2*fl&&!M.off[fl+1]', 'if(fl<5&&v.n>2*fl&&brReady()===fl+1&&!M.off[fl+1]');
// the ILR chip never shows more than the level you have proven (S2: chip said ILR 1 while Nivel said ILR 0+)
rep('const brILR=()=>{const M=br90();let l=0;for(let L=1;L<=5;L++)if(M.th>=BR_B0[L]+.85)l=L;return l};',
    'const brILR=()=>{const M=br90();let l=0;for(let L=1;L<=5;L++)if(M.th>=BR_B0[L]+.85)l=L;let f=1;try{f=curFL()||1}catch(_){}return Math.min(l,f)};');
// La escalera: a line you were shown seconds ago is not Usas, and Fluyes needs the same cold evidence as promotion
rep('nvEw(p==="t:"||p==="c:"||kind==="audio"?B.lis:p==="s:"||p==="n:"||p==="d:"||p==="f:"||kind==="prod"?B.use:B.rec,ok)}',
    'const T93=p==="t:"||p==="c:"||kind==="audio"?B.lis:p==="s:"||p==="n:"||p==="d:"||p==="f:"||kind==="prod"?(kind==="recent"?null:B.use):B.rec;if(T93)nvEw(T93,ok)}');
rep('return [[nvSeen(L),hi?40:15,',
    'const fl93=(()=>{try{const g=HZbr90.state().log||[];return g.filter(r=>r.c).length>=8&&new Set(g.map(r=>r.d).filter(Boolean)).size>=2}catch(_){return false}})();\n  return [[nvSeen(L),hi?40:15,');
rep('[0,0,th>=BR_B0[L]+(hi?.85:.25),th>=BR_B0[L]+(hi?.85:.25)?"sí":"todavía"]',
    '[0,0,fl93&&th>=BR_B0[L]+(hi?.85:.25),fl93&&th>=BR_B0[L]+(hi?.85:.25)?"sí":"todavía"]');
rep('if(!out.length)out.push("Sigue jugando: después de unas 30 respuestas te digo qué aprendí de ti. Keep playing; insights appear after about 30 answers.");',
    'if(!out.length)out.push("Todo va parejo por ahora. Nothing stands out yet: no weak skill, no repeat mix-ups. Insights show up here when a pattern does.");');

// ---- 2 Recuerdas ----
rep('||!m||m.h<2)continue;', '||!m||!m.k93)continue;');
rep('m.t=Date.now();st.mem[id]=m}', 'if(!m.f)m.f=m.t||Date.now();if(!ok)m.k93=0;else if(m.f<new Date().setHours(0,0,0,0))m.k93=1;m.t=Date.now();st.mem[id]=m}\nwindow.HZmemUp93=memUpdate;');

// ---- 3 names ----
rep('$("#hLv").textContent="LV"+lv', '$("#hLv").textContent="Rango "+lv');
rep('$59("#hzTopLv").textContent="LV"+lv', '$59("#hzTopLv").textContent="Rango "+lv');
rep('>LV1</span>', '>Rango 1</span>', 2);
rep('popText("LEVEL UP! LV"+l1,', 'popText("¡RANGO "+l1+"!",');
rep('toast("Level "+l1+" loot: "+r.t)', 'toast("Rango "+l1+": "+r.t)');
rep('toast("¡Nivel "+lvAfter+"! 🎉")', 'toast("¡Rango "+lvAfter+"! 🎉")');
rep('<div class="lbl">Level up</div>${insignia(r.s,72)}', '<div class="lbl">Subiste de nivel · Level up</div>${insignia(r.s,72)}');
rep('Nivel ${k+1} · ${h.toFixed(1)} h', 'Meta ${k+1} · ${h.toFixed(1)} h');

// ---- 4 no chance rewards: the live openCare and supplyDrop (s45) already rotate, so nothing to patch here ----

// ---- 5 drills ----
rep('function startDrill(kind,its0){const its=its0||drillItems(kind);', String.raw`/* one of each item and prompt; lines answered minutes ago sit out when there are enough others */
function drill93(kind,its){if(kind==="lo"||kind==="rv")return its;const seenT=new Set(),out=[];
  for(const it of its){const k=String(it.a||it.q||"").toLowerCase().replace(/<[^>]+>/g,"").replace(/[^a-z0-9áéíóúñü]+/g," ").trim();if(seenT.has(k))continue;seenT.add(k);out.push(it)}
  const now=Date.now(),old=w=>out.filter(it=>!(st.mem&&st.mem[it.id]&&now-st.mem[it.id].t<w));
  for(const w of [6e5,18e4]){const o=old(w);if(o.length>=5)return o}return out}
function startDrill(kind,its0){const its=drill93(kind,its0||drillItems(kind));`);

// ---- 6 copy ----
rep('on the first try. The misses come back in your review, spaced out. Stars only',
    'on the first try. ${v.every(Boolean)?"Clean run. These lines come back in a few days so they stick.":"The misses come back in your review, spaced out."} Stars only');
rep('["Bye.",-1]', '["Ajá, chao.",-1]');
rep('x.a.length<160)', 'x.a.length<160&&!/\\.\\.\\.|…/.test(x.a))');
rep('id="rk">¡De una!</button>', 'id="rk">¡De una! <span class="small" style="opacity:.75">Let\'s go</span></button>');
rep('"Casi. A natural answer: «"+esc(ex[1][0])+"». They appreciate that you tried: +3 confianza"',
    '(window.HZtk93?HZtk93(ex,said):"Casi. A natural answer: «"+esc(ex[1][0])+"».")+" They appreciate that you tried: +3 confianza"');

rep('[["¡De una! · Let\'s go!","",', '[["¡De una!","Let\'s do it!",');
rep('function makeQ(it,noRecall,noMirror){', 'function makeQ(it,noRecall,noMirror){const q=makeQ93(it,noRecall,noMirror);try{if(q&&q.opts){const f=q.opts.filter(o=>o.ok||!/\\.\\.\\.|…/.test(o.t));if(f.length>=2)q.opts=f}}catch(_){}return q}\nfunction makeQ93(it,noRecall,noMirror){');

// ---- 7 Emily's dialog: focus survives the render, and A, B, C pick the matching reply ----
rep('try{view.querySelector("[data-hzi]").focus()}catch(e){}',
    'try{const f93=()=>{const b=view.querySelector("[data-hzi]");const a=document.activeElement;if(b&&!(a&&a.closest&&a.closest("button")))b.focus({preventScroll:true})};f93();setTimeout(f93,150);setTimeout(f93,450)}catch(e){}');

// ---- 7, 8 and the talk table: shared runtime code ----
const TK = {
 "¿Ya comiste, mijo?":["Have you eaten yet, son?","Not yet. What did you make?","Ya comí mañana mixes the past with tomorrow. Todavía no is the natural not yet."],
 "¿Quieres un jugo de mango?":["Do you want a mango juice?","Yes, please. Thank you!","Quiero ayer puts want with yesterday. Sí, por favor is the polite yes."],
 "¿Te gustó el sancocho?":["Did you like the sancocho?","I loved it! It was delicious.","She asked about the past, so answer in the past: me encantó, estaba."],
 "Mijo, ¿me acompañas al mercado mañana?":["Son, will you come with me to the market tomorrow?","Of course! What time do we leave?","It's about tomorrow, so te acompañé (past) and mañana fui don't fit."],
 "¿Dormiste bien, mijo?":["Did you sleep well, son?","Yes, I slept very well, thanks.","Dormiste is past, so answer with dormí."],
 "¿Me pasas la sal, por favor?":["Can you pass me the salt, please?","Sure, here you go.","Aquí tiene is what you say as you hand something over."],
 "Si quieres, te enseño a hacer arepas de huevo.":["If you want, I'll teach you to make egg arepas.","I'd love that! When do we start?","Me encantaría is the warm way to say yes to an offer."],
 "¿Qué es lo que más te gusta de Cartagena?":["What do you like most about Cartagena?","The people, the food and the sea. I feel at home.","Name what you like. Me siento en casa makes her day."],
 "Ojalá que te quedes más tiempo esta vez.":["I hope you stay longer this time.","I hope so. I'd love to stay longer.","After ojalá que the verb changes form: quede, never quedo."],
 "¿Qué más, mijo? ¿Cómo va el español?":["What's up, son? How's the Spanish going?","Better every day, thanks to you all!","Gracias para is a common slip. Thanks always takes por."],
 "¿Ya te tomaste una cerveza bien fría con ese calor?":["Have you had a nice cold beer yet, in that heat?","Yes, yesterday. In this heat!","Me tomo ayer mixes the present with yesterday. Con este calor is the natural add on."],
 "¿Vemos el partido de la Selección esta noche?":["Shall we watch the national team play tonight?","Let's do it! What time does it start?","¡De una! is the coastal yes, let's go. Lo vimos mañana mixes the past with tomorrow."],
 "¿Sabes jugar dominó?":["Do you know how to play dominoes?","A little. Will you teach me?","Saber takes no a before a verb, and the form is sé, never sabo."],
 "¿Cómo te fue hoy?":["How did today go?","It went really well. I walked around the old city.","Cómo te fue asks about the past: me fue, caminé."],
 "¿Quién ganó el partido?":["Who won the game?","Colombia won, two to one.","Ganó is past. The game is over."],
 "Cuando yo era joven, todo era muy diferente.":["When I was young, everything was very different.","Really? What was it like before?","He's describing the past, so ask with era: ¿cómo era?"],
 "¿Te gusta el vallenato?":["Do you like vallenato?","I like it a lot, though I don't understand all the lyrics yet.","Aunque todavía no is honest and natural. Nada nunca sounds odd."],
 "Si necesitas algo, me dices, ¿listo?":["If you need anything, just tell me, okay?","Okay, thank you so much. You always help me.","With Baye use usted, and siempre me ayuda stays in the present."],
 "¿Qué más, cuñao? ¿Todo bien?":["What's up, brother in law? All good?","All good! And you?","Turn the question back: ¿y tú?"],
 "¡Oye, cuñao! ¿Jugamos fútbol?":["Hey, brother in law! Want to play soccer?","Let's go! But you'll probably beat me.","¡De una! accepts. Jugamos ayer mañana mixes two times."],
 "¿Ya aprendiste a bailar champeta?":["Have you learned to dance champeta yet?","I'm practicing, but I still have a way to go.","Estoy practicando says it's in progress. Bailé mañana mixes the past with tomorrow."],
 "¿Qué hiciste el fin de semana?":["What did you do on the weekend?","I went to the beach with Emily.","Qué hiciste is past, so answer with fui."],
 "¿Vamos a la playa el sábado?":["Shall we go to the beach on Saturday?","Let's do it! What time do we meet?","It's a plan for Saturday, so fuimos (past) doesn't fit."],
 "¿Cuál es tu comida colombiana favorita?":["What's your favorite Colombian food?","I love patacones with cheese.","Me encantan matches a plural thing: los patacones."],
 "Ayer te vi bailando. ¡No lo haces tan mal!":["I saw you dancing yesterday. You're not that bad!","Thanks! I'm practicing every day.","Estoy practicando todos los días is the natural ongoing habit."],
 "¿Qué música escuchas en tu país?":["What music do you listen to back home?","A bit of everything, but now I listen to a lot of champeta.","Escucho in the present for a habit. Escuché mañana mixes times."],
 "Oye, ¿y tú sí sabes cocinar o solo comes?":["Hey, can you actually cook or do you just eat?","Haha, I can make patacones. It's something!","He's teasing. Laugh and answer with sé hacer. Algo es algo means better than nothing."],
 "¿Qué más, cuñado? ¿Vamos por una cerveza?":["What's up, brother in law? Shall we go for a beer?","Let's go! What time?","¡De una! accepts the plan. Fuimos mañana mixes the past with tomorrow."],
 "Oye, ¿tú también estás en la Fuerza Aérea?":["Hey, are you in the Air Force too?","Yes, same as you!","Igual que tú means same as you."],
 "¿Qué hiciste anoche?":["What did you do last night?","I went out to eat with Emily.","Anoche is past, so answer with salí."],
 "¿Me ayudas con mi inglés para una entrevista?":["Will you help me with my English for an interview?","Of course! When is the interview?","Say yes and ask a follow up. Te ayudé mañana mixes the past with tomorrow."],
 "¿Viste el partido del Junior?":["Did you see the Junior game?","Yes, I watched it with Baye. What a game!","Viste is past, so answer with lo vi."],
 "¿Cuál es tu comida favorita de aquí?":["What's your favorite food here?","I love Rina's coconut rice.","Me encanta plus the dish. Ayer doesn't belong."],
 "¿Es verdad que en tu país hace frío?":["Is it true it's cold where you're from?","In some places, yes, and in winter it can snow.","Hizo frío mañana mixes the past with tomorrow. Puede nevar keeps it general."],
 "¿Me acompañas al gimnasio mañana?":["Will you come to the gym with me tomorrow?","Sure, but be patient with me.","It's about tomorrow, so te acompañé (past) doesn't fit."],
 "Si me sale la certificación, me mandan a un curso de ciberseguridad.":["If I get the certification, they'll send me to a cybersecurity course.","Great! If they give it to you, I'll help you with the English.","After si use the present: si te la dan, never si te la darán."],
 "¿Cómo amaneciste, mijo?":["How did you wake up this morning, son?","Very well, thank God. And you?","Use usted with Tachi: ¿y usted?"],
 "¿Quieres café, mijo?":["Do you want coffee, son?","Yes, please. Thank you, Tachi!","Quise is past. She's offering now."],
 "¿Vienes el domingo al almuerzo?":["Are you coming to Sunday lunch?","Of course! What should I bring?","¿Qué llevo? is the polite guest question."],
 "Te traje unas cocadas. ¿Te gustan?":["I brought you some cocadas. Do you like them?","I love them! Thank you so much, Tachi.","Cocadas is plural, so me encantan or me gustan."],
 "¿Ya conociste la iglesia de San Pedro Claver?":["Have you visited the San Pedro Claver church yet?","Yes, I went last week. It's really beautiful!","La semana pasada is past, so fui."],
 "¿Cómo está tu familia?":["How's your family?","They're well, thanks. They send their regards.","The family here means they: están, le mandan saludos."],
 "Cuando era joven, bailaba toda la noche.":["When I was young, I danced all night.","I bet you danced really well!","A past habit uses bailaba, the same form she used."],
 "Ven el domingo y te preparo un sancocho.":["Come on Sunday and I'll make you a sancocho.","With pleasure. Do you want me to bring something?","With Tachi use usted, and after quiere que comes lleve."],
 "Que Dios te bendiga y te cuide, mijo.":["God bless you and keep you, son.","Amen, Tachi. Same to you, take good care.","Answer a blessing with amén, and cuídese for usted."]
};

/* the reason explains the natural answer, whichever wrong reply was picked */
const WHY = ["Ya comiste asks about something done. Todavía no is not yet, and asking what she made is warm.",
 "Sí, por favor accepts politely, and thanking her matters at Rina's table.",
 "She asked in the past, so answer in the past: me encantó, estaba.",
 "It's a plan for tomorrow. Say yes and ask when you leave.",
 "Dormiste is past, so answer with dormí.",
 "Aquí tiene is what you say as you hand something over.",
 "Me encantaría is the warm way to say yes to an offer.",
 "Name what you like. Me siento en casa makes her day.",
 "After ojalá que the verb changes form, and quedarme matches what she said.",
 "Gracias a ustedes thanks the whole family. Thanks takes por or a, never para.",
 "He asks about something done, so answer in the past: sí, ayer. Then add a natural comment: con este calor.",
 "¡De una! is the coastal yes, let's go. Then ask when it starts.",
 "Saber plus a verb takes no a: sé jugar. Asking him to teach you wins points.",
 "Cómo te fue asks about the past: me fue, caminé.",
 "Ganó is past. The game is over.",
 "He's describing the past, so ask with era: ¿cómo era?",
 "Aunque todavía no is honest and natural.",
 "With Baye use usted: usted siempre me ayuda.",
 "Turn the question back: ¿y tú?",
 "¡De una! accepts, and a little joke fits with Fredo.",
 "Estoy practicando says it's in progress, and todavía me falta is the honest not quite.",
 "Qué hiciste is past, so answer with fui.",
 "It's a plan for Saturday. Accept and ask when you meet.",
 "Me encantan matches a plural thing: los patacones.",
 "Estoy practicando todos los días is the natural ongoing habit.",
 "Escucho in the present for a habit.",
 "He's teasing. Laugh and answer with sé hacer. Algo es algo means better than nothing.",
 "¡De una! accepts the plan. Then ask the time.",
 "Igual que tú means same as you.",
 "Anoche is past, so answer with salí.",
 "Say yes and ask a follow up about the interview.",
 "Viste is past, so answer with lo vi.",
 "Me encanta plus the dish names your favorite.",
 "Puede nevar keeps it general and true.",
 "It's about tomorrow. Say yes and ask for patience: ten paciencia conmigo.",
 "After si use the present: si te la dan.",
 "Use usted with Tachi: ¿y usted?",
 "She's offering now. Accept with por favor and thank her.",
 "¿Qué llevo? is the polite guest question.",
 "Cocadas is plural, so me encantan.",
 "La semana pasada is past, so fui.",
 "The family here means they: están, le mandan saludos.",
 "A past habit uses bailaba, the same form she used.",
 "With Tachi use usted, and after quiere que comes lleve.",
 "Answer a blessing with amén, and cuídese for usted."];
if (WHY.length !== Object.keys(TK).length) throw new Error('fx93: WHY ' + WHY.length + ' vs TK ' + Object.keys(TK).length);
Object.keys(TK).forEach((k, i) => TK[k][2] = WHY[i]);

const CORE = String.raw`/* ---------- 93. Fixes ---------- */
const TK93=${JSON.stringify(TK)};
window.HZtk93=function(ex,said){const t=TK93[ex[0]],e=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  if(!t)return "Casi. A natural answer: «"+e(ex[1][0])+"».";
  return "Casi. <span class='small muted'>"+e(t[0])+"</span><br>A natural answer: «"+e(ex[1][0])+"» <span class='small muted'>"+e(t[1])+"</span>"+"<br><span class='small'>Why: "+e(t[2])+"</span><br>"};
/* Deck: the Next button comes into view after an answer, overlays take focus */
document.addEventListener("click",e=>{try{const t=e.target&&e.target.closest&&e.target.closest(".opt,.opts button,[data-tk],[data-co],[data-sk],[data-dl]");if(!t)return;
  setTimeout(()=>{const v=document.getElementById("view")||document.body,bs=[...v.querySelectorAll(".btn.gold:not([disabled])")].filter(b=>b.offsetParent);const b=bs[bs.length-1];if(!b){const o=[...v.querySelectorAll(".opt,[data-tk]")].find(x=>x.offsetParent&&!x.disabled),a0=document.activeElement;if(o&&!(a0&&a0.closest&&a0.closest("button")))o.focus({preventScroll:true});return}
    const r=b.getBoundingClientRect();if(r.bottom>innerHeight-8||r.top<0)b.scrollIntoView({block:"end",behavior:"smooth"});
    const a=document.activeElement;if(!a||!document.contains(a)||!(a.closest&&a.closest("button"))||a.closest(".opts,.opt"))b.focus({preventScroll:true})},160)}catch(_){}},true);
document.addEventListener("keydown",e=>{try{if(e.ctrlKey||e.altKey||e.metaKey)return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;
  const v=document.getElementById("view");if(!v)return;let os=[...v.querySelectorAll("[data-hzi]")];if(!os.length)os=[...v.querySelectorAll(".opts .opt,.opts [data-tk]")].filter(x=>x.offsetParent&&!x.disabled);if(!os.length)return;
  const k=e.key.toLowerCase(),i="abcd".indexOf(k);let b=null;if(i>=0&&k.length===1)b=os[i];else if((k==="enter"||k===" ")&&os[0].hasAttribute("data-hzi")&&!(a&&a.closest&&a.closest("button")))b=os[0];
  if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}}catch(_){}},true);
/* screens: arrow keys move between buttons, and a fresh question focuses its first answer */
const vb93=()=>{const v=document.getElementById("view");return v?[...v.querySelectorAll("button")].filter(b=>b.offsetParent&&!b.disabled):[]};
document.addEventListener("keydown",e=>{try{if(e.ctrlKey||e.altKey||e.metaKey)return;if(!/^Arrow(Up|Down|Left|Right)$/.test(e.key))return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;
  const bs=vb93();if(!bs.length)return;const i=bs.indexOf(a),d=/Up|Left/.test(e.key)?-1:1;const p=bs.findIndex(b=>b.matches(".opt,[data-hzi],[data-tk],[data-dl],.btn.gold"));const n=i<0?(p>=0?p:0):Math.max(0,Math.min(bs.length-1,i+d));
  e.preventDefault();e.stopImmediatePropagation();bs[n].focus();bs[n].scrollIntoView({block:"nearest"})}catch(_){}},true);
{let t93=0;const fo93=()=>{try{const a=document.activeElement;if(a&&a.closest&&a.closest("button,input,select,textarea"))return;const v=document.getElementById("view");if(!v)return;
  const o=[...v.querySelectorAll(".opt,[data-hzi],[data-tk],[data-dl]")].find(x=>x.offsetParent&&!x.disabled);if(o)o.focus({preventScroll:true})}catch(_){}};
 const vw=document.getElementById("view");if(vw)new MutationObserver(()=>{clearTimeout(t93);t93=setTimeout(fo93,140)}).observe(vw,{childList:true})}
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType===1&&n.classList&&n.classList.contains("overlay"))setTimeout(()=>{try{if(!n.contains(document.activeElement)){const b=n.querySelector("button.gold,button");if(b)b.focus({preventScroll:true})}}catch(_){}},60)}}).observe(document.body,{childList:true});
{const st93=document.createElement("style");st93.textContent=".toast{left:auto!important;right:16px!important;transform:none!important;max-width:min(380px,calc(100% - 32px))!important;bottom:16px!important;top:auto!important}";document.head.appendChild(st93)}
/* 🎙 Dilo de memoria: production from memory, no typing and no tiles */
const DL93={q:[],i:0,show:0,got:[],prod:0};
const dlDay93=()=>new Date().setHours(0,0,0,0);
const dlOk93=it=>it&&it.kind==="c"&&it.a&&it.a.length<70&&!/^(yes|no)\b/i.test(it.a)&&!/\.\.\.|…/.test(it.a+it.q)&&!/[«»]/.test(it.q)&&/[a-z]/i.test(it.q);
const dlOld93=()=>ITEMS.filter(it=>{const m=st.mem&&st.mem[it.id];return dlOk93(it)&&m&&(m.f||m.t)<dlDay93()});
function dlStart93(){const old=dlOld93(),fresh=ITEMS.filter(it=>dlOk93(it)&&st.seen&&st.seen[it.id]&&!old.includes(it));
  const prod=old.length>=3,pool=prod?old:fresh;if(pool.length<3){toast("🎙 Dilo de memoria needs a few lines you've met. Play a lesson or a story first.");return}
  const mem=st.mem||{};const its=pool.slice().sort((a,b)=>((mem[a.id]||{}).t||0)-((mem[b.id]||{}).t||0)).slice(0,12);
  Object.assign(DL93,{q:shuffle(its).slice(0,6),i:0,show:0,got:[],prod:prod?1:0});openScreen(dlRender93)}
function dlRender93(){const e=DL93.q[DL93.i];if(!e)return dlEnd93();
  view.innerHTML='<div class="stack"><div class="row" style="justify-content:space-between"><span class="lbl">🎙 Dilo de memoria · '+(DL93.i+1)+'/'+DL93.q.length+'</span><button class="btn sm" id="dlBack">Salir · Quit</button></div>'
   +'<div class="small muted">'+(DL93.prod?"Lines you met on an earlier day. Say the Spanish out loud, then look.":"These are from today. Saying them now is good practice. Tomorrow they count as real recall.")+'</div>'
   +'<div class="win" style="font-size:22px;text-align:center">'+esc(e.q)+'</div>'
   +(DL93.show?'<div class="win" style="font-size:22px;text-align:center;border-color:var(--gold)">«'+esc(e.a)+'»</div><div class="small muted" style="text-align:center">¿Cómo te fue? · How did it go?</div>'
     +'<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn gold" style="flex:1" data-dl="2">✅ Lo dije · I said it</button><button class="btn" style="flex:1" data-dl="1">🟡 Casi · Close</button><button class="btn" style="flex:1" data-dl="0">💭 No me salió · It didn\'t come</button></div>'
     :'<div class="small muted" style="text-align:center">Dilo en voz alta. Say it out loud first.</div><button class="btn gold wide" id="dlShow">👁 Mostrar · Show me</button>')+'</div>';
  document.getElementById("dlBack").onclick=()=>{DL93.q=[];toWorld()};
  const sh=document.getElementById("dlShow");if(sh){sh.onclick=()=>{DL93.show=1;dlRender93();try{sayES(e.a)}catch(_){}};sh.focus();setTimeout(()=>{try{if(document.contains(sh))sh.focus({preventScroll:true})}catch(_){}},200)}
  view.querySelectorAll("[data-dl]").forEach(b=>b.onclick=()=>{const v=+b.dataset.dl,ok=v===2,m=st.mem&&st.mem[e.id],earlier=m&&(m.f||m.t)<dlDay93();
    try{HZbr90.ans("p:"+e.id,HZbr90.lvOf(e.id),ok,earlier?"prod":"recent",0)}catch(_){}try{window.HZmemUp93(e.id,ok)}catch(_){}
    DL93.got.push([e,v]);DL93.i++;DL93.show=0;save();dlRender93()});
  const g=view.querySelector("[data-dl='2']");if(g){g.focus();setTimeout(()=>{try{if(document.contains(g))g.focus({preventScroll:true})}catch(_){}},200)}}
function dlEnd93(){const n=DL93.got.filter(x=>x[1]===2).length;
  view.innerHTML='<div class="stack"><h1 class="pix" style="font-size:14px">🎙 '+n+' de '+DL93.got.length+' de memoria</h1>'
   +'<div class="small muted">'+(DL93.prod?"Said from memory a day or more after you met them. That's the skill you'll use at the table.":"Good practice. Come back tomorrow and these count as real recall.")+'</div>'
   +'<div class="win stack" style="gap:4px">'+DL93.got.map(([e,v])=>'<div class="row" style="gap:8px"><span>'+(v===2?"✅":v===1?"🟡":"💭")+'</span><span>«'+esc(e.a)+'»</span><span class="small muted">'+esc(e.q)+'</span></div>').join("")+'</div>'
   +'<div class="row" style="gap:8px"><button class="btn gold" style="flex:1" id="dlAgain">Otra ronda · Another round</button><button class="btn" style="flex:1" id="dlDone">Listo · Done</button></div></div>';
  document.getElementById("dlAgain").onclick=dlStart93;document.getElementById("dlDone").onclick=()=>toWorld();document.getElementById("dlAgain").focus()}
function dilo93Btn(){const k=dlOld93().length;return k>=3?'<button class="btn wide" id="dilo93b">🎙 Dilo de memoria · Say it from memory ('+Math.min(6,k)+')</button>'
  :'<div class="small muted">🎙 Dilo de memoria: lines you meet today come back here tomorrow, to say from memory.</div>'}
window.HZdilo=dlStart93;
document.addEventListener("click",e=>{if(e.target&&e.target.closest&&e.target.closest("#dilo93b"))dlStart93()});
`;
rep("+(M.sup?'<div class=\"small\">Modo calma", "+dilo93Btn()+(M.sup?'<div class=\"small\">Modo calma");
rep('const ptWait=setInterval(', CORE + 'const ptWait=setInterval(');
// ---- base section headers: feature names only (the "/* ---------- NN. " prefix stays for tools/sect.js) ----
const HDR93 = {
  23: ['Guided route, thinking tracks (Language Transfer style) and listening (Dreaming Spanish style)', 'Guided route, thinking tracks and listening'],
  42: ['Review fixes, round 2 (game-design review, 2026-11-30)', 'Fixes, round 2'],
  45: ['Healthy engagement (design review, 2026-11-30)', 'Healthy engagement'],
  46: ['Ritmo (attention) and Tu entrenador (learner model), 2026-11-30', 'Ritmo (attention) and Tu entrenador (learner model)'],
  47: ['Operaciones: rapid fluency, military method, 2026-11-30', 'Operaciones: rapid fluency'],
  48: ['Inmersión: the hybrid, 2026-11-30', 'Inmersión'],
  50: ['Escenas vivas y nivelación, 2026-11-30', 'Escenas vivas y nivelación'],
  51: ['Pulido Dre: fixes from two zero-Spanish playtests, 2026-11-30', 'Onboarding'],
  52: ['Cazapalabras: honest word collection, catch moments, phrase glosses, 2026-11-30', 'Cazapalabras: word collection, catch moments, phrase glosses'],
  53: ["Honestidad: fixes from Dre's S2 (next-day) playtest, 2026-11-30", 'Honestidad: the next day'],
  54: ["Compañeros: Dre's S3 fixes, a calm level gate, NPCs that teach at your level, one hook registry (2026-12-01)", 'Compañeros: a calm level gate, NPCs that teach at your level, one hook registry'],
  55: ["Celebración: Dre's S4 fixes, NPCs with their own voices at your level, small wins celebrated (2026-12-01)", 'Celebración: NPC voices at your level, small wins celebrated'],
  56: ['Método: fixes from the Palteca audit (2026-12-01)', 'Método'],
  57: ["Pulido Método: fixes from Dre's S1 on the Método build (2026-12-01)", 'Pulido Método'],
  58: ["Lo bueno: the good parts of the other developer's 2026-12-01 pass, kept on top of section 57", 'Lo bueno: on top of section 57'],
  59: ["Aventura: the user's handheld-RPG spec (2026-12-01)", 'Aventura: the handheld RPG layer'],
  60: ['HUD compacto: the map HUD is one slim bar (2026-12-01)', 'HUD compacto: the map HUD is one slim bar'],
  61: ['Promesas: Dre S4 and the second Palteca audit (2026-12-01)', 'Promesas'],
  62: ['Calma: one popup governor (2026-12-01)', 'Calma: one popup governor'],
  63: ['Atrás: Back works everywhere, nothing hides under the top HUD (Steam Deck, 2026-12-01)', 'Atrás: Back works everywhere, nothing hides under the top HUD'],
  64: ['Sonido: never silently blocked (Steam Deck, 2026-12-01)', 'Sonido: never silently blocked'],
  65: ['Voces: no silent speech buttons (2026-12-01)', 'Voces: no silent speech buttons'],
  67: ['Peso y profundidad: game feel and depth (combined-game-craft + aaa-console-game-design audit, 2026-12-04)', 'Peso y profundidad: game feel and depth'],
  72: ['Ruta y sonido (2026-12-04, research roadmap steps 1 and 5, runtime half)', 'Ruta y sonido (runtime half)']};
// ---- 9 family facts in the base talk data ----
// Baye is never placed anywhere: in Tu vida his talk is a video call, and his lines that put him in person get new words (text only:
// the new words have no clip, and tools/p122_boss.js MUTE122b keeps the old clips from playing anywhere until they are re-recorded).
rep('[1,"¿Quieres una cerveza bien fría?",["Sí, gracias. ¡Con este calor!","Sí, quiero fría ayer.","Cerveza es."]]',
    '[1,"¿Ya te tomaste una cerveza bien fría con ese calor?",["Sí, ayer. ¡Con este calor!","Sí, me tomo ayer.","Cerveza es."]]');
rep('[3,"Cuando yo era joven, Cartagena era muy diferente.",[', '[3,"Cuando yo era joven, todo era muy diferente.",[');
rep('[5,"Cuando quieras te llevo a pescar a Bocachica, ¿te provoca?",["¡Claro que me provoca! Avíseme cuando vaya y me apunto.","Claro que me provoco.","Pescar no provoca."]]',
    '[5,"Tari dice que te va a llevar a pescar a Bocachica. ¿Te provoca?",["¡Claro que me provoca! Ya le dije a Tari que me apunto.","Claro que me provoco.","Pescar no provoca."]]');
rep('["Bienvenido. Siéntate, que el dominó no se juega solo.","Welcome. Sit down, dominoes don\'t play themselves."]',
    '["¡Eso, mijo! Prende la cámara, que el dominó no se juega solo.","That\'s it, son! Turn your camera on, dominoes don\'t play themselves."]');
rep('"💬 Hablar con "+n', '(id==="baye"?"📱 Videollamada con ":"💬 Hablar con ")+n');
rep('document.getElementById("tkBack").onclick=()=>HZlife("fam");try{sayES(ex[0])}catch(e){}',
    'if(id==="baye")try{const w93=view.querySelector(".win");if(w93)w93.insertAdjacentHTML("beforebegin",\'<div class="small muted">📱 Por videollamada · On a video call</div>\')}catch(e){}\n  document.getElementById("tkBack").onclick=()=>HZlife("fam");try{sayES(ex[0])}catch(e){}');
// the Oído costeño ear drill (VL47 rows: text, who, voice) drops the two clips that MUTE122b silences and tools/fx164b.js does not
// remove: Emily's old «mis papás» Pascua line (its re-recorded «mi familia» row stays) and «¡Al-Masih qam!» (Tía Tachi's words in Rina's voice)
rep('["Este año tu Pascua y la de mis papás caen en fechas distintas.","","Y11rBAl8on4Ba9ZpY3DY"],', '');
rep('["¡Al-Masih qam! Así decimos en el Líbano. ¿Cómo lo dicen ustedes?","","lwdhRScZZDhJwqDafsVP"],', '');
// the speaker label follows the recorded voice: these four lines play in señorita Rina's voice and suit her (f_mesa, f_dinner, the
// c_almuerzo «camisa» line, which the lunch encounter already gives to her, and the familia «¿a qué se dedica?» question)
rep('R("Tía Tachi","Prueba el quibbe, que es receta de mi abuela libanesa."', 'R("Señorita Rina","Prueba el quibbe, que es receta de mi abuela libanesa."');
rep('R("Tía Tachi","¡Por fin lo conocemos! Emily nos ha contado todo."', 'R("Señorita Rina","¡Por fin lo conocemos! Emily nos ha contado todo."');
rep('R("Tía Tachi","¡Ajá! ¿Y tú no tienes calor con esa camisa?"', 'R("Señorita Rina","¡Ajá! ¿Y tú no tienes calor con esa camisa?"');
rep('{who:"Tía Tachi",say:"¿Y usted a qué se dedica?"', '{who:"Señorita Rina",say:"¿Y usted a qué se dedica?"');
for (const n of Object.keys(HDR93)) rep('/* ---------- ' + n + '. ' + HDR93[n][0] + ' ----------', '/* ---------- ' + n + '. ' + HDR93[n][1] + ' ----------');
rep('</head>', '<meta name="fx93-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('fx93 ok', s.length);
