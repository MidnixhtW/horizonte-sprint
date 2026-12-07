
/* ---------- 23. Guided route, thinking tracks (Language Transfer style) and listening (Dreaming Spanish style) ----------
   Ruta: one ordered path through everything at your level. X (Siguiente paso) always opens the next step.
   Pensar: build sentences step by step from what you already know (English look-alikes, a few key verbs). You think the
   answer, say it out loud, then check. Misses come back a few steps later.
   Escucha: short stories narrated in Spanish with pictures, at your level, then three questions in Spanish. Every minute you
   listen (in the game or outside it) counts toward a listening-hours roadmap. */
const LT=[
 {id:"lt1",lv:1,t:"Palabras que ya sabes: -al, -ible, -ante",intro:"Thousands of English words ending in -al, -ible and -ant are almost the same in Spanish. You already know them; you just say them the Spanish way. We'll build sentences from them one small step at a time. Think each answer, say it out loud, then check.",
  s:[["normal","normal","Words ending in -al usually stay the same. Stress the end: nor-MAL."],["It's normal","Es normal","Es = it is, for what something is."],["It's not normal","No es normal","No goes right before the verb."],["possible","posible","-ible stays -ible, with one s."],["It's possible","Es posible",""],["It's not possible","No es posible",""],["for me","para mí","Mí takes an accent after para."],["It's not possible for me","No es posible para mí",""],["important","importante","-ant often becomes -ante: importante, elegante."],["It's very important","Es muy importante","Muy = very."],["It's very important for me","Es muy importante para mí",""],["Is it possible?","¿Es posible?","A question can keep the same words; your voice rises at the end."],["Is it possible for Emily?","¿Es posible para Emily?",""],["It's normal; it's not important","Es normal; no es importante",""]]},
 {id:"lt2",lv:1,t:"Quiero, puedo, tengo que",intro:"Three verbs open almost every door: quiero (I want), puedo (I can), tengo que (I have to). After them, the next verb stays in its basic form. Many basic forms are just English plus -ar: visitar, practicar, preparar.",
  s:[["I want","Quiero",""],["to visit","visitar","Many -ar verbs are the English verb plus -ar."],["I want to visit","Quiero visitar","After quiero, the next verb stays basic."],["I want to visit Cartagena","Quiero visitar Cartagena",""],["to practice","practicar",""],["I want to practice Spanish","Quiero practicar español",""],["I can","Puedo",""],["I can't","No puedo",""],["I can't practice today","No puedo practicar hoy","Hoy = today."],["I have to","Tengo que","Tengo que + basic verb = I have to."],["I have to prepare the food","Tengo que preparar la comida",""],["Do you want to practice? (usted)","¿Quiere practicar?","With usted, use the same form as él and ella."],["Can you repeat it? (usted)","¿Puede repetirlo?","Lo can join the end of the basic verb."]]},
 {id:"lt3",lv:1,t:"-tion es -ción",intro:"English -tion is Spanish -ción, and those words are feminine: la. That one rule gives you hundreds of words today.",
  s:[["the nation","la nación","-tion becomes -ción, and it's la."],["the conversation","la conversación",""],["the information","la información",""],["I need","Necesito",""],["I need the information","Necesito la información",""],["the situation","la situación",""],["It's a difficult situation","Es una situación difícil","Describing words usually come after the noun."],["I have a reservation","Tengo una reservación","In Colombia you'll also hear una reserva."],["the celebration","la celebración",""],["The celebration is tonight","La celebración es esta noche","Events use es for when and where they happen."],["I want a conversation with Baye","Quiero una conversación con Baye",""]]},
 {id:"lt4",lv:2,t:"Ser y estar sin tablas",intro:"Spanish splits English \"to be\" in two. Don't memorize a table. Ask one question: is it what something is, or how or where it is right now?",
  s:[["I'm tired (right now)","Estoy cansado","A state right now: estar."],["I'm tall","Soy alto","What you are: ser."],["Emily is in Cartagena","Emily está en Cartagena","Where people and things are: estar."],["Emily is from Cartagena","Emily es de Cartagena","Where someone is from: ser."],["The food is ready","La comida está lista","Ready right now: estar."],["Colombian food is delicious (in general)","La comida colombiana es deliciosa","A general fact: ser."],["This soup is delicious (tasting it now)","Esta sopa está deliciosa","How it tastes right now: estar."],["We're at home","Estamos en la casa",""],["We're a family","Somos una familia",""],["Are you okay? (usted)","¿Está bien?",""],["It's hot today","Hace calor hoy","Weather uses hacer."],["I'm hot","Tengo calor","Your body feeling hot: tener calor."]]},
 {id:"lt5",lv:2,t:"El pasado con -é y -ó",intro:"For -ar verbs, \"I did\" ends in -é and \"he, she, you did\" ends in -ó. Lean on that last syllable. For -er and -ir verbs it's -í and -ió.",
  s:[["I visited","Visité","Stress the end: vi-si-TÉ."],["I visited Cartagena","Visité Cartagena",""],["Emily visited","Emily visitó",""],["I prepared the food","Preparé la comida",""],["Rina prepared the food","Rina preparó la comida",""],["Yesterday I talked with Baye","Ayer hablé con Baye",""],["Did you talk with Baye? (usted)","¿Habló con Baye?","Usted uses the same -ó form."],["I didn't talk with him","No hablé con él",""],["I ate","Comí","-er and -ir: -í for I."],["Fredo ate a lot","Fredo comió mucho","-ió for he or she."],["Last night we danced champeta","Anoche bailamos champeta","For nosotros, the past looks like the present; the time word tells you which."]]},
 {id:"lt6",lv:3,t:"Conectores para sonar fluido",intro:"Fluent speakers link ideas. Five small words do most of the work: porque, pero, entonces, aunque, cuando.",
  s:[["because","porque",""],["I'm learning Spanish because I love Emily","Estoy aprendiendo español porque quiero a Emily","Querer a alguien = to love someone."],["but","pero",""],["I want to go, but I can't","Quiero ir, pero no puedo",""],["so (therefore)","entonces",""],["It's raining, so we're staying home","Está lloviendo, entonces nos quedamos en la casa",""],["although","aunque",""],["Although it's hot, I want to walk","Aunque hace calor, quiero caminar",""],["When I arrive, I'm going to call you (tú)","Cuando llegue, te voy a llamar","Cuando about the future takes the subjunctive: llegue."],["The truth is that I'm tired","La verdad es que estoy cansado",""]]},
 {id:"lt7",lv:3,t:"Deseos y pedidos: el subjuntivo por intuición",intro:"When you want someone else to do something, the second verb flips its vowel: hablar → hable, comer → coma. Feel it, don't memorize it.",
  s:[["I want to eat","Quiero comer","Same person: basic form."],["I want you to eat (tú)","Quiero que comas","Another person: que + flipped vowel."],["I want you to eat more (tú)","Quiero que comas más",""],["I hope it's sunny","Ojalá haga sol","Ojalá always takes the subjunctive."],["I hope Emily comes","Ojalá venga Emily",""],["I need you to help me (usted)","Necesito que me ayude",""],["It's important that we arrive early","Es importante que lleguemos temprano",""],["I don't think it's possible","No creo que sea posible","No creo que → subjunctive."],["I think it's possible","Creo que es posible","Creo que (yes) → the normal form."]]},
 {id:"lt8",lv:4,t:"Sonar costeño",intro:"On the coast, final sounds soften or drop. You don't have to talk like this, but understanding it is half of a real conversation.",
  s:[["Where are you going? (costeño)","¿Pa' dónde vas?","Para shortens to pa'."],["I'm tired (costeño)","'Toy cansao","Estoy → 'toy, cansado → cansao."],["It's nothing (costeño)","No es na'","Nada → na'."],["Right? (costeño)","¿Verdá?","The final d drops."],["What's up, buddy? (costeño)","¿Qué más, mi llave?","Mi llave = my buddy."],["Wow! (costeño)","¡Erda!","A soft costeño exclamation."],["You, how are you? (usté)","¿Usté cómo está?","Usted → usté."],["More or less (costeño)","Má' o meno'","Final s drops: más → má', menos → meno'."],["Let's go to the beach (costeño)","Vamo' pa' la playa",""],["Yeah, okay","Ajá, listo","Ajá is everywhere on the coast."]]}];
const CI=__STORIES__;
const LTB={},CIB={};LT.forEach(x=>LTB[x.id]=x);CI.forEach(x=>CIB[x.id]=x);
if(!st.lt)st.lt={};if(!st.ci)st.ci={done:{},sec:0,ext:0};
/* listening time from voiced lines */
const _plHR=playLine;playLine=function(t){const r=_plHR.apply(this,arguments);try{if(r){const e=VMAP[(t||"").trim()];const d=e&&e[2]!=null?e[2]-e[1]:(t||"").length*.07;st.ci.sec+=Math.max(0,Math.min(30,d))}}catch(x){}return r};
/* ---- the route ---- */
const ICON={lesson:"📘",boss:"⚔️",lt:"🧠",ci:"🎧",pt:"🧭",gate:"🗣️"};
function routeNodes(){const out=[],used=new Set();const N=(o)=>out.push(o);
  const lessonNode=(lid,lv)=>{const l=LBY[lid];if(!l||used.has(lid))return;used.add(lid);N({k:"lesson",id:lid,lv,t:l.t,sub:"Lección "+lid,done:()=>lessonStars(lid)>0,go:()=>openBrief(lid)})};
  const extras=lv=>{const a=LT.filter(x=>x.lv===lv).map(x=>({k:"lt",id:x.id,lv,t:x.t,sub:"Pensar · thinking track",done:()=>!!st.lt[x.id],go:()=>ltStart(x.id)})),b=CI.filter(x=>x.lv===lv).map(x=>({k:"ci",id:x.id,lv,t:x.t,sub:"Escucha · story",done:()=>!!st.ci.done[x.id],go:()=>ciStart(x.id)}));const m=[];while(a.length||b.length){if(a.length)m.push(a.shift());if(b.length)m.push(b.shift())}return m};
  const order=ROUTE.concat(Object.keys(CHLV).map(Number).filter(c=>!ROUTE.includes(c)));
  for(let lv=1;lv<=5;lv++){const ex=extras(lv);
    if(lv===1){N({k:"pt",id:"pt",lv,t:"Prueba de nivel · Placement test",sub:"Finds where you start",done:()=>!!(st.prog.asked||st.prog.placed),go:()=>openScreen(placementIntro)});
      EARLY_T.forEach(([lid])=>{lessonNode(lid,1);if(lid==="12K"&&ex.length)N(ex.shift())});if(ex.length)N(ex.shift())}
    const chs=order.filter(c=>(CHLV[c]||1)===lv);
    chs.forEach((ch,ci)=>{L.filter(l=>l.ch===ch).forEach(l=>lessonNode(l.id,lv));
      if(typeof BOSS!=="undefined"&&BOSS[ch])N({k:"boss",id:"b"+ch,lv,t:BOSS[ch],sub:"Jefe · boss, chapter "+ch,done:()=>chDone(ch),go:()=>startBoss(ch)});
      if(ex.length&&(ci%2===1||ci===chs.length-1))N(ex.shift())});
    while(ex.length)N(ex.shift());
    if(lv<5)N({k:"gate",id:"g"+lv,lv,t:"Revisión de conversación "+LVN[lv]+" → "+LVN[lv+1],sub:"Bosses plus the three conversation checks",done:()=>curFL()>lv,go:()=>openScreen(renderMenu)})}
  return out}
let RN=null;const nodes=()=>RN||(RN=routeNodes());
function nextNode(){const fl=curFL();return nodes().find(n=>n.lv<=fl&&!n.done())||null}
window.HZnext=function(){const n=nextNode();if(!n){toast("¡Todo listo en tu nivel! Everything at your level is done.");return}if(n.k==="boss"&&!(typeof mode!=="undefined"&&mode==="screen"&&screen===renderRuta)){openScreen(renderRuta);return}n.go()};
function renderRuta(){const fl=curFL(),ns=nodes(),cur=nextNode();
  const lvls=[1,2,3,4,5].map(lv=>{const a=ns.filter(n=>n.lv===lv),d=a.filter(n=>n.done()).length;return{lv,a,d}});
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Tu ruta · Your route</h1>${backBtn("Back")}</div>
   <div class="win stack" style="gap:6px"><div class="small muted">One step at a time, in order. X opens the next step from anywhere.</div>
    ${cur?`<button class="btn gold wide" id="rgoNext">${ICON[cur.k]} Siguiente paso: ${esc(cur.t)}</button>`:`<div class="small">Everything open at ${LVN[fl]} is done.</div>`}</div>
   ${lvls.map(({lv,a,d})=>`<div class="win stack" style="gap:4px"><div class="row" style="justify-content:space-between"><b>${LVN[lv]} · ${LVES[lv]}</b><span class="chip ${d===a.length?"good":""}">${lv>fl?"🔒 ":""}${d}/${a.length}</span></div>
     ${lv===fl?a.map(n=>{const isC=n===cur,dn=n.done();return `<button class="btn ${isC?"gold":""}" data-rn="${n.id}" style="text-align:left;justify-content:flex-start;${!dn&&!isC?"opacity:.6":""}">${dn?"✅":isC?"▶️":ICON[n.k]} ${esc(n.t)} <span class="small muted">· ${esc(n.sub)}</span></button>`}).join(""):`<div class="small muted">${lv<fl?"Done or passed. Replay anything from the buildings.":"Opens at "+LVN[lv]+"."}</div>`}</div>`).join("")}</div>`;
  wireBack();const g=document.getElementById("rgoNext");if(g)g.onclick=()=>cur.go();
  view.querySelectorAll("[data-rn]").forEach(b=>b.onclick=()=>{const n=ns.find(x=>x.id===b.dataset.rn);if(!n)return;if(!n.done()&&n!==cur){toast("Primero: "+(cur?cur.t:"")+". Do the steps in order.");return}n.go()})}
window.HZruta=()=>openScreen(renderRuta);
/* X / N and the HUD button open the next step */
{const h=document.getElementById("hudNext");if(h){h.textContent="Siguiente paso";h.title="Next step on your route (X, or N)";h.onclick=()=>HZnext()}}
/* ---- Pensar ---- */
let LTS=null;
function ltStart(id){const T=LTB[id];LTS={T,q:T.s.map((_,i)=>i),i:0,shown:false,right:0,tries:0,intro:true,miss:{}};openScreen(ltRender)}
function ltRender(){const S=LTS,T=S.T;if(S.intro){view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">🧠 Pensar · ${esc(T.t)}</h1>${backBtn("Back")}</div>
   <div class="win">${esc(T.intro)}</div><div class="small muted">How it works: read the English, build the Spanish in your head, say it out loud, then check. Don't worry about mistakes; misses come back.</div>
   <button class="btn gold wide" id="ltGo">Empezar · Start</button></div>`;wireBack();document.getElementById("ltGo").onclick=()=>{S.intro=false;ltRender()};return}
  if(!S.q.length)return ltDone();const st0=T.s[S.q[0]];const n=T.s.length,left=new Set(S.q).size;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><span class="chip">🧠 ${n-left+1}/${n}</span>${backBtn("Back")}</div>
   <div class="win stack" style="gap:8px;text-align:center"><div class="lbl">¿Cómo dirías...? · How would you say...?</div><div style="font-size:22px;font-weight:700">${esc(st0[0])}</div>
   ${S.shown?`<div style="font-size:24px;color:var(--gold);font-weight:700">${esc(st0[1])}</div>${st0[2]?`<div class="small">${esc(st0[2])}</div>`:""}`:`<div class="small muted">Piénsalo y dilo en voz alta · Think it, say it out loud</div>`}</div>
   ${S.shown?`<div class="row" style="gap:8px"><button class="btn gold" id="ltOk" style="flex:1">Lo dije bien · I got it</button><button class="btn" id="ltNo" style="flex:1">Todavía no · Not yet</button><button class="btn sm" id="ltSay">🔊</button></div>`:`<button class="btn gold wide" id="ltShow">Mostrar · Show</button>`}</div>`;
  wireBack();
  const sh=document.getElementById("ltShow");if(sh)sh.onclick=()=>{S.shown=true;try{sayES(st0[1])}catch(e){}ltRender()};
  const say=document.getElementById("ltSay");if(say)say.onclick=()=>sayES(st0[1]);
  const mark=ok=>{const k=S.q.shift();S.tries++;if(ok){if(!S.miss[k])S.right++}else{S.miss[k]=1;S.q.splice(Math.min(3,S.q.length),0,k)}
    st.rub.e.push({l:T.lv,k:0,ok:ok?1:0,u:1,ms:0});S.shown=false;save();ltRender()};
  const ok=document.getElementById("ltOk");if(ok)ok.onclick=()=>mark(true);const no=document.getElementById("ltNo");if(no)no.onclick=()=>mark(false)}
function ltDone(){const S=LTS,T=S.T;st.lt[T.id]=1;gainXP(30);save();RN=null;const nx=nextNode();
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">🧠 ¡Listo! ${S.right}/${T.s.length} a la primera</h1><div class="win">You built ${T.s.length} Spanish sentences in your head from things you already knew. That's the thinking method: understand the pattern, then use it. +30 XP</div>
   ${nx?`<button class="btn gold wide" id="ltNext">Siguiente paso: ${esc(nx.t)}</button>`:""}<button class="btn wide" id="ltBack">Back</button></div>`;
  const a=document.getElementById("ltNext");if(a)a.onclick=()=>nx.go();document.getElementById("ltBack").onclick=()=>openScreen(renderRuta)}
/* ---- Escucha ---- */
let CIS=null,ciAud=null;
function ciStop(){if(ciAud){try{ciAud.pause()}catch(e){}}}
function ciStart(id){ciStop();const S=CIB[id];CIS={S,phase:"listen",text:st.ci.text!==false,qi:0,right:0,last:0};
  const src=VAUD[id+".mp3"];ciAud=src?new Audio(src):null;if(ciAud){ciAud.playbackRate=window.HZrate?HZrate():1;
    ciAud.addEventListener("timeupdate",()=>{const t=ciAud.currentTime;if(t>CIS.last&&t-CIS.last<2)st.ci.sec+=t-CIS.last;CIS.last=t;ciHL()});
    ciAud.addEventListener("ended",()=>{save();const b=document.getElementById("ciPlay");if(b)b.textContent="▶️ Otra vez · Again"})}
  openScreen(ciRender);if(ciAud)ciAud.play().catch(()=>{})}
function ciHL(){if(!ciAud||!CIS||!ciAud.duration)return;const S=CIS.S;let k=0;if(S.seg&&S.seg.length===S.s.length){const t=ciAud.currentTime;for(let i=0;i<S.seg.length;i++)if(S.seg[i][0]<=t+.05)k=i}else{const lens=S.s.map(x=>x.length),tot=lens.reduce((a,b)=>a+b,0);let acc=0;const f=ciAud.currentTime/ciAud.duration*tot;for(;k<lens.length;k++){acc+=lens[k];if(acc>=f)break}}
  view.querySelectorAll("[data-cs]").forEach(e=>e.classList.toggle("ci-on",+e.dataset.cs===k))}
document.head.insertAdjacentHTML("beforeend",`<style>.ci-line{display:flex;gap:10px;align-items:flex-start;padding:4px 6px;border-radius:6px}.ci-line .pic{font-size:22px;min-width:30px;text-align:center}.ci-on{background:rgba(255,201,60,.16);outline:2px solid rgba(255,201,60,.5)}</style>`);
function ciRender(){const C=CIS,S=C.S;
  if(C.phase==="listen"){view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">🎧 ${esc(S.t)}</h1>${backBtn("Back")}</div>
    <div class="small muted">Escucha sin traducir. Mira los dibujos y sigue la idea; no tienes que entender cada palabra. · Listen without translating. Follow the pictures and the gist.</div>
    <div class="win stack" style="gap:2px">${S.s.map((x,i)=>`<div class="ci-line" data-cs="${i}"><span class="pic">${S.pics[i]||"·"}</span><span>${C.text?esc(x):"<span class='muted'>· · ·</span>"}</span></div>`).join("")}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" id="ciPlay">⏯️ Pausa / Play</button><button class="btn" id="ciTxt">Texto: ${C.text?"sí":"no"}</button><button class="btn gold" id="ciQ" style="flex:1">Preguntas · Questions</button></div>
    ${ciAud?"":`<div class="small muted">No recording for this story yet; read it, then answer.</div>`}</div>`;
    wireBack();document.getElementById("ciPlay").onclick=()=>{if(!ciAud)return;if(ciAud.paused){if(ciAud.ended)ciAud.currentTime=0;ciAud.play().catch(()=>{})}else ciAud.pause()};
    document.getElementById("ciTxt").onclick=()=>{C.text=!C.text;st.ci.text=C.text;save();ciRender();ciHL()};
    document.getElementById("ciQ").onclick=()=>{ciStop();C.phase="q";C.qi=0;C.right=0;C.picked=null;ciRender()};return}
  if(C.phase==="q"){const q=S.q[C.qi];if(!C.opts||C.optsFor!==C.qi){C.opts=shuffle(q[1].map((t,i)=>({t,ok:i===0})));C.optsFor=C.qi}
    view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><span class="chip">🎧 ${C.qi+1}/${S.q.length}</span>${backBtn("Back")}</div>
     <div class="win" style="font-size:19px;font-weight:700">${esc(q[0])}</div>
     <div class="opts">${C.opts.map((o,i)=>`<button class="opt ${C.picked!=null?(o.ok?"ok":i===C.picked?"no":""):""}" data-co="${i}" ${C.picked!=null?"disabled":""}><span>${esc(o.t)}</span></button>`).join("")}</div>
     ${C.picked!=null?`<button class="btn gold wide" id="ciNx">${C.qi+1<S.q.length?"Siguiente · Next":"Terminar · Finish"}</button>`:""}</div>`;
    wireBack();view.querySelectorAll("[data-co]").forEach(b=>b.onclick=()=>{C.picked=+b.dataset.co;if(C.opts[C.picked].ok)C.right++;ciRender()});
    const nx=document.getElementById("ciNx");if(nx)nx.onclick=()=>{C.picked=null;C.qi++;if(C.qi>=S.q.length)C.phase="end";ciRender()};return}
  const pass=C.right>=2;if(pass){st.ci.done[S.id]=1;gainXP(25);RN=null}save();const nn=nextNode();
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">🎧 ${C.right}/${S.q.length}</h1><div class="win">${pass?"¡Bien! You followed the story in Spanish. +25 XP":"Escúchala otra vez. Listen once more: the second time always makes more sense."}</div>
   <div class="small muted">Horas de escucha · Listening so far: ${ciHours().toFixed(1)} h</div>
   ${pass&&nn?`<button class="btn gold wide" id="ciNext">Siguiente paso: ${esc(nn.t)}</button>`:`<button class="btn gold wide" id="ciAgain">Escuchar otra vez · Listen again</button>`}<button class="btn wide" id="ciBack">Back</button></div>`;
  const a=document.getElementById("ciNext");if(a)a.onclick=()=>nn.go();const b=document.getElementById("ciAgain");if(b)b.onclick=()=>ciStart(S.id);document.getElementById("ciBack").onclick=()=>openScreen(renderRuta)}
const _osCIR=openScreen;openScreen=function(fn){if(fn!==ciRender)ciStop();return _osCIR.apply(this,arguments)};
/* ---- listening-hours roadmap (levels follow the Dreaming Spanish roadmap) ---- */
const HRS=[[0,"Empezando · Just starting"],[50,"Palabras sueltas · You catch single words"],[150,"Historias sencillas · You follow simple stories with pictures"],[300,"Videos para aprendices · You follow learner videos"],[600,"Nativos despacio · You follow slow native speech"],[1000,"Conversación diaria · Comfortable with daily conversation"],[1500,"Casi todo · You understand almost everything"]];
const ciHours=()=>(st.ci.sec||0)/3600+(st.ci.ext||0)/60;
function hoursBox(){const h=ciHours();let k=0;while(k<HRS.length-1&&h>=HRS[k+1][0])k++;const nx=HRS[k+1];const pc=nx?Math.min(100,(h-HRS[k][0])/(nx[0]-HRS[k][0])*100):100;
  const nxt=CI.find(x=>x.lv<=curFL()&&!st.ci.done[x.id])||CI.filter(x=>x.lv<=curFL()).slice(-1)[0];
  return `<div class="win stack" id="hrsBox" style="gap:6px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>Horas de escucha · Listening hours</b><span class="chip">Nivel ${k+1} · ${h.toFixed(1)} h</span></div>
   <div class="small">${esc(HRS[k][1])}</div>${nx?`<div class="bar" style="height:10px"><i style="width:${pc}%;background:var(--sky,#7FB2FF)"></i></div><div class="small muted">Next: ${nx[0]} h · ${esc(nx[1])}</div>`:""}
   <div class="small muted">Conversation comes from hours of Spanish you understand. Log listening you do outside the game too: podcasts, videos, calls with the family.</div>
   <div class="row" style="gap:6px;flex-wrap:wrap">${nxt?`<button class="btn sm gold" id="hrsStory">🎧 ${esc(nxt.t)}</button>`:""}<button class="btn sm" data-hx="15">+15 min</button><button class="btn sm" data-hx="30">+30 min</button><button class="btn sm" data-hx="60">+1 h</button></div></div>`}
const _rmGR=renderMenu;renderMenu=function(){const r=_rmGR.apply(this,arguments);try{const p=document.getElementById("pathBox");if(p&&!document.getElementById("rutaBtn")){const cur=nextNode();
   p.insertAdjacentHTML("afterbegin",`<button class="btn gold wide" id="rutaBtn">🧭 Tu ruta · ${cur?"Siguiente paso: "+esc(cur.t):"All done at your level"}</button>`);document.getElementById("rutaBtn").onclick=()=>openScreen(renderRuta)}
  const anchor=document.getElementById("rubBox")||p;if(anchor&&!document.getElementById("hrsBox")){anchor.insertAdjacentHTML("afterend",hoursBox());wireHrs()}}catch(e){console.warn(e)}return r};
function wireHrs(){const s=document.getElementById("hrsStory");if(s)s.onclick=()=>{const nxt=CI.find(x=>x.lv<=curFL()&&!st.ci.done[x.id])||CI.filter(x=>x.lv<=curFL()).slice(-1)[0];if(nxt)ciStart(nxt.id)};
  view.querySelectorAll("[data-hx]").forEach(b=>b.onclick=()=>{st.ci.ext=(st.ci.ext||0)+(+b.dataset.hx);save();toast("+"+b.dataset.hx+" min logged. ¡Bien!");const hb=document.getElementById("hrsBox");if(hb){hb.outerHTML=hoursBox();wireHrs()}})}
