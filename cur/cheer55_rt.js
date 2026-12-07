/* ---------- 55. Celebración: Dre's S4 fixes, NPCs with their own voices at your level, small wins celebrated (2026-12-01) ----------
   1  One start per day everywhere: Siguiente paso runs ¿Te acuerdas? first, then Emily's story, then the route.
   2  Operación Puente only asks what you've actually met (8 questions at level 1), and skips itself if there's too little.
   3  "You seem tired" only after a real dip: 8+ answers in the last 20 minutes, under 55%. Lock-in popups only on the calm map.
   4  ¿Te acuerdas? tests your ear: wrong choices come from the same scene or speaker, and the speaker shows after you answer.
   5  Dicha (said) needs the 10-minute rule too: building a word right after a teach card counts as built, not said.
   6  After a miss, the coach shows the difference that mattered («conocerlo» vs «conocerte»); key words skip helper words.
   7  Review shows "6 listos" instead of a scary backlog count.
   8  Every NPC has a personality and speaks at your level (1 bilingual, 2 Spanish + meaning, 3 Spanish and use your words,
      4+ costeño, open questions). Example lines come from their own voice when it exists.
   9  NPCs celebrate small wins: catches, Dicha, finished scenes and stories, gist checks, sorting games, next-day answers,
      level-ups. A small card, never a popup in your way. */

/* ---- personalities ---- */
const PERS55={
  boone:{e:"💗",tu:1,th:["familia","casa","amor","mamá","papá"],g:[["¡Hola, mi amor!","Hi, love!"],"¡Hola, mi amor! ¿Cómo vas?","Amor, ¿qué más? Cuéntame de tu día.","¡Ey, mi vida! ¿Qué hubo pues? Échame el cuento."],c:["¡Eso, mi amor!","¡Así se hace, mi vida!","¡Qué orgullo, amor!"]},
  rivera:{e:"⚽",tu:1,th:["playa","fútbol","potrero","calor"],g:[["¿Qué más, mi llave?","What's up, bro?"],"¿Qué más, mi llave? ¿Todo bien?","¿Qué hubo, llave? ¿Todo bien o qué?","¡Ajá, mi llave! ¿Qué es la vaina hoy?"],c:["¡De una, llave!","¡Bacano, llave!","¡Eso es, mi llave!"]},
  okafor:{e:"🎩",tu:0,th:["respeto","trabajo","usted","señor"],g:[["Buenas, mijo.","Good afternoon, son."],"Buenas tardes, mijo. ¿Cómo está?","Buenas tardes, mijo. ¿Cómo le ha ido?","Siga, mijo, siga. ¿Cómo me le va?"],c:["Muy bien, mijo. Así es.","Bien dicho, mijo.","Eso, con respeto. Muy bien."]},
  marsh:{e:"☕",tu:0,th:["tinto","café","pesos","arepa","jugo","azúcar"],g:[["¡A la orden, mijo!","At your service, dear!"],"¡A la orden, mijo! ¿Qué le provoca?","¡A la orden! ¿Qué le provoca hoy, mijo?","¡Ay, mijo, a la orden! ¿Qué va a llevar, pues?"],c:["¡Eso sí es hablar, mijo!","¡Ajá! ¡Muy bien!","¡Qué bien habla ya!"]},
  hayes:{e:"🩺",tu:0,th:["cansado","bien","agua","calor"],g:[["Buenos días.","Good morning."],"Buenos días. ¿Cómo se siente?","Buenos días. ¿Cómo se siente hoy?","Buenas, buenas. ¿Cómo amaneció hoy?"],c:["Excelente. Así se fija en la memoria.","Muy bien. Eso ya es suyo.","Perfecto."]},
  ruiz:{e:"⛪",tu:0,th:["misa","iglesia","paz","gracias"],g:[["La paz, hijo.","Peace be with you, son."],"La paz, hijo. ¿Cómo está?","La paz del Señor, hijo. ¿Cómo va todo?","La paz, hijo. ¿Qué tal la semana, pues?"],c:["¡Gloria a Dios! Bien hecho, hijo.","Muy bien, hijo.","Dios le pague. ¡Qué bien!"]},
  tate:{e:"📚",tu:0,th:["escuela","palabra","usted","nombre"],g:[["¡Buenos días! ¿Listo?","Good morning! Ready?"],"¡Buenos días! ¿Listo para hoy?","¡Buenos días! ¿Qué aprendió ayer?","¡Buenas! A ver, cuénteme algo en español."],c:["¡Excelente! Eso se aprende usándolo.","¡Muy bien!","¡Eso! Ya lo tiene."]},
  bell:{e:"🍲",tu:0,th:["arroz","pescado","comida","familia","rico","sancocho"],g:[["¡Ay, mijo lindo!","Oh, sweet boy!"],"¡Ay, mijo lindo! ¿Ya comió?","¡Ay, mijo! ¿Ya comió? Siéntese, pues.","¡Ay, mijo lindo! Venga, venga, que hay sancocho."],c:["¡Qué orgullo, mijo!","¡Ay, qué lindo habla!","¡Bien, mijo, bien!"]},
  vega:{e:"🎶",tu:1,th:["música","champeta","fiesta","playa"],g:[["¡Primo! ¿Qué más?","Cousin! What's up?"],"¡Primo! ¿Qué más pues?","¡Ey, primo! ¿Qué hubo? ¿Todo bacano?","¡Ajá, primo! ¿Qué es lo que es?"],c:["¡Uy, primo, bacano!","¡Eso, primo!","¡Ajá! ¡Qué nota, primo!"]},
  vet:{e:"🁫",tu:1,th:["juego","dominó","mesa","número"],g:[["¡Sobrino! ¿Una partidita?","Nephew! A quick game?"],"¡Sobrino! ¿Una partidita de dominó?","¡Sobrino! ¿Qué más? ¿Jugamos una?","¡Ajá, sobrino! Siéntate que te voy a ganar."],c:["¡Capicúa! Así se juega, sobrino.","¡Eso, sobrino!","¡Ganaste esa, sobrino!"]},
  kennel:{e:"🐶",tu:1,th:["perro","gato","pequeño","feliz"],g:[["¡Hola! Mira estos perritos.","Hi! Look at these puppies."],"¡Hola! ¿Viste los perritos?","¡Hola! ¿Qué más? Los perritos te extrañaron.","¡Ey! ¿Qué más pues? Ven, mira este perrito."],c:["¡Qué chévere!","¡Eso!","¡Muy bien, qué chévere!"]},
  cook:{e:"🎖️",tu:0,th:["trabajo","misión","base","hora"],g:[["¡Firme! Buenos días.","Attention! Good morning."],"¡Firme! Buenos días. ¿Listo?","Buenos días. Reporte: ¿cómo va el español?","¡Firme! A ver, reporte en español."],c:["¡Misión cumplida, soldado!","¡Así se hace!","Bien. Objetivo asegurado."]}};
PERS55.chepe={e:"☕",tu:0,th:["tinto","azúcar","llevar"],g:[["¡Tinto, tinto!","Coffee, coffee!"],"¡Tinto, tinto! ¿Qué le provoca?","¡Buenas! ¿Lo de siempre?","¡Ajá, mijo! ¿Tintico o qué?"],c:["¡Eso, mijo! ¡Así se pide!","¡Qué bien pedido!","¡Bien pedido, mijo!"]};
const NAME55={chepe:"Don Chepe"};
const P55=n=>PERS55[n&&n.id]||{e:"🙂",tu:1,th:[],g:[["¡Hola! ¿Qué más?","Hi! What's up?"],"¡Hola! ¿Qué más?","¿Qué más? ¿Cómo va todo?","¡Ajá! ¿Qué más pues?"],c:["¡Eso!","¡Muy bien!"]};
const pick55=a=>a[(Math.random()*a.length)|0];
const lvl55=()=>Math.max(1,Math.min(4,lv54()));
function greet55(n){const P=P55(n),L=lvl55(),g=P.g[L-1];return L===1?g[0]+" ("+g[1]+")":g}

/* voices: lines with their speaker, so NPCs use their own recordings */
let VW55=null;function voices55(){if(VW55)return VW55;VW55=[];const seen=new Set();try{Object.entries(SCN).forEach(([k,S])=>(S.rounds||[]).forEach(r=>{const es=String(r.say||"").trim();if(es&&r.en&&VMAP[es]&&!seen.has(es)){seen.add(es);VW55.push({es,en:r.en,who:String(r.who||S.who||""),k})}}))}catch(e){}return VW55}
const whoIs55=(n,who)=>{const a=nacc54(who),b=nacc54(n.n);return a&&(a.includes(b)||b.includes(a)||(n.id==="okafor"&&/papa de emily|baye/.test(a))||(n.id==="boone"&&/emily/.test(a)))};
example54=function(w,n){try{const P=voices55().filter(x=>x.es.length<90&&words52(x.es).includes(w));if(!P.length)return null;if(n){const own=P.filter(x=>whoIs55(n,x.who));if(own.length)return pick55(own);const safe=P.filter(x=>!nacc54(x.es).includes(nacc54(n.n)));if(safe.length)return pick55(safe)}return pick55(P)}catch(e){return null}};
/* target word: the NPC's own world first */
target54=function(lv,n){const td=td54(),ks=Object.keys(CZ.w).filter(w=>gl54(w)),th=(P55(n).th||[]).map(nacc54);
  if(lv>=3){const c=ks.filter(w=>CZ.w[w].c);if(c.length){const mine=c.filter(w=>th.includes(nacc54(w)));return pick55(mine.length?mine:c)}}
  const fresh=ks.filter(w=>{const o=CZ.w[w];return !o.c&&!Object.values(st.npc54).some(x=>x.w===w&&x.d===td)}).sort((a,b)=>(th.includes(nacc54(b))?100:0)+(CZ.w[b].n||0)-(th.includes(nacc54(a))?100:0)-(CZ.w[a].n||0));return fresh[0]||null};
charla54=function(n){const who=n.n,P=P55(n),L=lvl55(),w=target54(L,n),tu=P.tu;
  if(!w)return [{who,t:greet55(n)+(L===1?" Play a story or a scene and I'll have words for you.":" Juega una escena y después hablamos.")}].map(x=>(x._c54=1,x));
  const g=gl54(w),ex=example54(w,n),out=[{who,t:greet55(n)}];st.npc54[n.id]={w,d:td54(),lv:L};save();
  if(L===1){out.push({who,t:"Te enseño una palabra (a word for you): «"+w+"» = "+g+"."});if(ex)out.push({who,t:"Escucha (listen): «"+ex.es+"» · "+ex.en,play:ex.es});out.push({who,t:"Mañana te pregunto, ¿listo? (I'll ask you tomorrow.)"})}
  else if(L===2){out.push({who,t:"Palabra del día: «"+w+"». Significa: "+g+"."});if(ex)out.push({who,t:"Escucha: «"+ex.es+"»",play:ex.es});out.push({who,t:tu?"Mañana te la pregunto.":"Mañana se la pregunto."})}
  else if(L===3){out.push({who,t:(tu?"Usa":"Use")+" «"+w+"» en una frase, en voz alta. "+(tu?"Yo te escucho.":"Yo le escucho.")});if(ex)out.push({who,t:"Por ejemplo: «"+ex.es+"»",play:ex.es});out.push({who,t:pick55(P.c)+" Así se aprende: hablando."})}
  else{out.push({who,t:(tu?"Oye, ¿y tú qué opinas? Dímelo":"¿Y usted qué opina? Dígamelo")+" en español, con «"+w+"». Sin miedo."});if(ex)out.push({who,t:"Como dicen aquí: «"+ex.es+"»",play:ex.es});out.push({who,t:pick55(P.c)})}
  out.forEach(x=>x._c54=1);return out};
/* next-day question opens with the NPC's own voice */
talkTo=(function(prev){return function(n){try{const Q=st.npc54&&st.npc54[n&&n.id];if(Q&&Q.w&&Q.d<td54()&&Q.asked!==td54()&&CZ.w[Q.w]&&!CZ.w[Q.w].c&&gl54(Q.w)&&!(typeof teachMap==="function"&&teachMap()[n.id])){
    const L=lvl55();dialog([{_c54:1,who:n.n,t:greet55(n)+(L===1?" ¿Te acuerdas de ayer? (Remember yesterday?)":(P55(n).tu?" ¿Te acuerdas de ayer?":" ¿Se acuerda de ayer?"))}],()=>openScreen(()=>ask54(n)));return}}catch(e){console.warn(e)}return prev.apply(this,arguments)}})(talkTo);

/* ---- 9. celebrations ---- */
document.head.insertAdjacentHTML("beforeend",`<style>#cheer55{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:60;max-width:min(460px,92vw);display:flex;gap:10px;align-items:center;padding:10px 14px;border-radius:14px;background:#1d2233;border:2px solid var(--gold);box-shadow:0 6px 24px rgba(0,0,0,.45);pointer-events:none;animation:ch55 .35s ease-out}
#cheer55 .e{font-size:26px}#cheer55 .w{font-size:12px;color:var(--gold);font-weight:700}#cheer55 .t{font-size:14px}@keyframes ch55{from{transform:translate(-50%,16px);opacity:0}to{transform:translate(-50%,0);opacity:1}}@media (prefers-reduced-motion:reduce){#cheer55{animation:none}}</style>`);
const NPCBY55=id=>{try{return NPCS.find(x=>x.id===id)||(NAME55[id]?{id,n:NAME55[id]}:null)}catch(e){return null}};
const CQ55=[];let cheerT55=0,cheerBusy55=false;
function cheer55(id,msg){const n=NPCBY55(id)||{id,n:"Emily"};CQ55.push({n,msg});if(CQ55.length>2)CQ55.shift();if(!cheerBusy55)nextCheer55()}
function nextCheer55(){const c=CQ55.shift();if(!c){cheerBusy55=false;return}cheerBusy55=true;cheerT55=Date.now();const P=P55(c.n),L=lvl55();const line=pick55(P.c);
  let el=document.getElementById("cheer55");if(el)el.remove();el=document.createElement("div");el.id="cheer55";el.className="hz-nogl";el.setAttribute("role","status");
  el.innerHTML=`<span class="e">${P.e}</span><span><div class="w">${esc(c.n.n)}</div><div class="t">${esc(line)}${L===1?' <span class="muted">('+esc(c.msg.en)+")</span>":""}${c.msg.es?" "+esc(c.msg.es):""}</div></span>`;
  document.body.appendChild(el);try{sfx.rank()}catch(e){}setTimeout(()=>{el.remove();setTimeout(nextCheer55,250)},3600)}
/* the cheer replaces the plain catch / said toast */
toast=(function(prev){return function(t){if(/^(✋ ¡Atrapada!|🗣️ ¡Dicha!)/.test(String(t))&&Date.now()-cheerT55<2500)return;return prev.apply(this,arguments)}})(toast);
const W55=ws=>ws.slice(0,2).map(w=>"«"+w+"»").join(", ");
const cmsg55=(es,en)=>{const L=lvl55();return L===1?{es:"",en}:{es,en}};
catch52=(function(prev){return function(ws,why){const before=new Set((ws||[]).filter(w=>CZ.w[w]&&CZ.w[w].c));const r=prev.apply(this,arguments);try{const got=(ws||[]).filter(w=>CZ.w[w]&&CZ.w[w].c===td54()&&!before.has(w));
    if(got.length){const who=CTX55.npc||"boone";cheer55(who,cmsg55(W55(got)+" ya es tuya.","you caught "+W55(got)+"!"))}}catch(e){}return r}})(catch52);
/* ---- 5. Dicha keeps the 10-minute rule ---- */
said52=(function(prev){return function(ws){const td=td54(),fresh=[],ok=[];(ws||[]).forEach(w=>(recent53(w)?fresh:ok).push(w));
  fresh.forEach(w=>{const o=W52(w);if(!o.s&&o.b!==td)o.b=td});if(fresh.length)save52();
  const before=new Set(ok.filter(w=>CZ.w[w]&&CZ.w[w].s));const r=ok.length?prev.call(this,ok):undefined;
  try{const said=ok.filter(w=>CZ.w[w]&&CZ.w[w].s===td&&!before.has(w));if(said.length)cheer55(CTX55.npc||"rivera",cmsg55("¡Lo dijiste tú! "+W55(said)+".","you said "+W55(said)+" yourself!"));
    else if(fresh.length&&!ok.length)setTimeout(()=>{try{toast("🧱 Built it! It was on a teach card minutes ago, so it counts as said on another day.")}catch(e){}},400)}catch(e){}return r}})(said52);
const CTX55={npc:null};
/* scenes and stories finished */
const SCNPC55={cafe:"chepe",b_bmt:"tate",comoasi:"vega",f_air:"cook",boss_0:"bell",restaurante:"marsh",familia:"bell"};
HZafter54("scnPost",(r0,args)=>{try{const s=args[0];if(!s)return;if(s.phase==="end"&&!s._ch55){s._ch55=1;const right=s.right||0,all=(s.rounds||[]).length;{const id=SCNPC55[s.key]||(/famil|almuerzo/i.test((s.S&&s.S.title)||"")?"bell":"boone");
      if(right>=Math.ceil(all*.6))cheer55(id,cmsg55("¡Conversación completa! "+right+" de "+all+" a la primera.","you got through a real conversation, "+right+" of "+all+" first try."));
      else cheer55(id,cmsg55("¡La terminaste! Cada conversación cuenta.","you finished a real conversation. Every one counts."))}}}catch(e){}});
if(typeof ciRender==="function"){ciRender=(function(prev){return function(){const r=prev.apply(this,arguments);try{const t=view.textContent;if(/You followed the story/.test(t)&&!view.querySelector("[data-ch55]")){const h=view.querySelector("h1");if(h)h.setAttribute("data-ch55","1");cheer55("bell",cmsg55("¡Entendiste el cuento entero!","you followed a whole story in Spanish!"))}}catch(e){}return r}})(ciRender)}
/* drills: ¿Te acuerdas?, gist check, sorting games, NPC questions; answers also feed the fatigue check */
const REC55=[];const rec55=ok=>{REC55.push({t:Date.now(),ok:!!ok});if(REC55.length>40)REC55.shift()};
drill47=(function(prev){return function(cfg){try{(cfg.rounds||[]).forEach(r=>{const o=r.on;r.on=ok=>{rec55(ok);if(o)o(ok)}});const title=String(cfg.title||""),d0=cfg.done;const m=title.match(/💬 (.+) te pregunta/);
    if(m){const n=NPCS.find(x=>esc(x.n)===m[1]);CTX55.npc=n?n.id:null}else if(/Te acuerdas/.test(title))CTX55.npc="boone";else CTX55.npc=null;
    cfg.done=pct=>{try{if(d0)d0(pct)}finally{try{
      if(/Chequeo de comprensión/.test(title)&&pct>=4/6)cheer55("tate",cmsg55("¡Pasaste el chequeo! Puro oído.","gist check passed, all by ear!"));
      else if(/sort them/.test(title)&&pct>=.7)cheer55("tate",cmsg55("¡Ya lo ve! La regla es suya.","you've got the rule!"));
      else if(/Te acuerdas/.test(title)&&pct>=.5)cheer55("boone",cmsg55("¡Te acuerdas de todo!","you remembered voices from another day!"));
      else if(m&&pct>=1){const n=NPCS.find(x=>esc(x.n)===m[1]);if(n&&!CZ.w[(st.npc54[n.id]||{}).w]?.c)cheer55(n.id,cmsg55("¡Te acordaste!","you remembered it from yesterday!"))}}catch(e){}CTX55.npc=null}}}catch(e){}return prev.apply(this,arguments)}})(drill47);
/* level-ups */
HZafter54("renderMenu",()=>{try{const fl=curFL();if(!st.lvSeen55)st.lvSeen55=fl;else if(fl>st.lvSeen55){st.lvSeen55=fl;save();cheer55("cook",cmsg55("¡Subiste a "+(LVN[fl]||"")+"! Misión cumplida.","level up: "+(LVN[fl]||"")+"!"))}}catch(e){}});

/* ---- 1. one start per day, and Emily's story never gets lost ---- */
firePend54=function(){if(!PEND54||I48.ta!==td54())return;if((typeof dlgOpen!=="undefined"&&dlgOpen)||(typeof mode!=="undefined"&&mode!=="world")){setTimeout(firePend54,1500);return}const a=PEND54;PEND54=null;try{dirOffer.apply(null,a)}catch(e){}};
const _nx55=window.HZnext;window.HZnext=function(){try{if(I48.ta!==td54()&&recallLines53().length)return recallRun53();if(PEND54&&I48.ta===td54()){toWorld();setTimeout(firePend54,500);return}}catch(e){}return _nx55.apply(this,arguments)};
/* ---- 3. tired only after a real dip; nudges only on the calm map ---- */
const slip55=()=>{const now=Date.now(),r=REC55.filter(x=>now-x.t<20*60000);return r.length>=8&&r.filter(x=>x.ok).length/r.length<.55};
record=(function(prev){return function(id,ok){try{rec55(ok)}catch(e){}return prev.apply(this,arguments)}})(record);
HZafter54("scnPost",(r0,args)=>{try{const s=args[0];if(s&&s.phase==="a"&&s.pick!=null){const r=s.rounds[s.i];if(r&&!r._r55){r._r55=1;rec55(r.opts[s.pick].ok)}}}catch(e){}});
dirOffer=(function(prev){return function(who,line){if(/se nota cansancio/.test(String(line||""))&&!slip55())return;return prev.apply(this,arguments)}})(dirOffer);
if(typeof mxNudge==="function"){mxNudge=(function(prev){return function(){if((typeof mode!=="undefined"&&mode!=="world")||(typeof dlgOpen!=="undefined"&&dlgOpen))return;const r=prev.apply(this,arguments);
  try{const b=document.querySelector(".nudge .small");if(b)b.textContent=b.textContent.replace(/^\d+\/\d+ locked in\. /,"")}catch(e){}return r}})(mxNudge)}
/* ---- 2. Operación Puente only asks what you've met ---- */
bridgeRun47=function(){const ls=cleared47();if(Math.floor(ls.length/5)<=O47.br){toast("Despeja 5 salas para abrir el próximo Puente. Clear 5 rooms first.");return}const n=O47.br+1,per={},out=[],cap=lv54()<=1?8:12;
  const pool=ITEMS.filter(it=>open47(it)&&ls.some(l=>l.id===it.lid)&&st.seen[it.id]).sort((a,b)=>(P47(a.id)??.5)-(P47(b.id)??.5));
  for(const it of pool){if(out.length>=cap)break;if((per[it.lid]||0)>=2)continue;per[it.lid]=(per[it.lid]||0)+1;out.push(it)}
  if(out.length<4){O47.br=n;try{save47()}catch(e){save()}RN=null;toast("🌉 Puente "+n+": nothing to review yet, so it's cleared. On to the next step.");return window.HZnext()}
  startBattle({mode:"train",title:"Operación Puente "+n+" · solo repaso",items:shuffle(out),requeue:true,atk:3,safe:true,ops47:"bridge",brN:n})};
/* ---- 7. review count ---- */
HZafter54("hoyBox",h=>{try{return h.replace(/Repaso espaciado · (\d+) para hoy/,(m,k)=>"Repaso · "+Math.min(6,+k)+" listos"+(+k>6?" (el resto, otro día)":""))}catch(e){}});

/* ---- 4. ¿Te acuerdas? tests the ear ---- */
function recallLines55(){const td=td54(),out=[];Object.keys((st.in48&&st.in48.scn)||{}).forEach(k=>{const S=SCN[k];(S&&S.rounds||[]).forEach(r=>{const say=String(r.say||"").trim();if(!say||!r.en||!VMAP[say])return;
  const ws=words52(say);if(ws.some(w=>{const o=CZ.w[w];return o&&o.f<td&&!o.c}))out.push({es:say,en:r.en,who:String(r.who||S.who||""),k,title:S.title||""})})});return shuffle(out)}
function dist55(x){const V=voices55().filter(y=>y.en!==x.en&&y.es!==x.es),same=shuffle(V.filter(y=>y.k===x.k)),who=shuffle(V.filter(y=>y.k!==x.k&&nacc54(y.who)===nacc54(x.who))),rest=shuffle(V.filter(y=>y.k!==x.k&&nacc54(y.who)!==nacc54(x.who)));
  const out=[],seen=new Set([x.en]);for(const y of same.slice(0,2).concat(who.slice(0,2),rest)){if(out.length>=3)break;if(!seen.has(y.en)){seen.add(y.en);out.push(y.en)}}return out}
recallRun53=function(){const L=recallLines55().slice(0,6);if(!L.length){toast("Nothing from earlier days yet. Play today, and tomorrow some voices come back.");return}I48.ta=td54();save52();
  const R=L.map(x=>({play:x.es,pre:"☕ ¿Te acuerdas? A voice from an earlier day. Listen (replay as much as you like), no tapping: just get the gist.",q:"¿Qué dijo? · What did they say?",
    opts:shuffle([{t:x.en,ok:true}].concat(dist55(x).map(t=>({t,ok:false})))),why:"«"+esc(x.es)+"» · "+esc(x.who||"")+(x.title?", "+esc(x.title):""),on:ok=>{if(ok){const ws=words52(x.es);catch52(ws);sure54(ws)}}}));
  drill47({title:"☕ ¿Te acuerdas?",rounds:R,xp:10,again:()=>{if(PEND54){toWorld();setTimeout(firePend54,600)}else _nx55()},againLabel:PEND54?"🎧 Emily's story is next":"▶️ Siguiente paso",noOps:true})};
window.HZrecuerda=recallRun53;

/* ---- 6. the coach points at the difference that mattered; key words skip helpers ---- */
const HELP55=new Set("ha he has han hay es son soy eres está están estoy estás era fue va voy vas van muy pero como cómo qué que cuando donde dónde le lo la les los nos me te se mi tu su un una al del por para con sin y o ya".split(" "));
key54=function(say){const ws=words52(say).filter(w=>!w.includes(" ")&&w.length>2&&!HELP55.has(w)&&gl54(w));ws.sort((a,b)=>{const A=CZ.w[a]||{},B=CZ.w[b]||{};return(A.c?1:0)-(B.c?1:0)||(A.n||0)-(B.n||0)});return ws[0]||null};
function diff55(x,y){const cl=w=>w.replace(/[¿¡.,!?«»]/g,"");const a=x.split(/\s+/).map(cl).filter(Boolean),b=y.split(/\s+/).map(cl).filter(Boolean),A=a.map(nacc54),B=b.map(nacc54);
  const T=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)T[i][j]=A[i]===B[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
  const oa=[],ob=[];let i=0,j=0;while(i<a.length&&j<b.length){if(A[i]===B[j]){i++;j++}else if(T[i+1][j]>=T[i][j+1])oa.push(a[i++]);else ob.push(b[j++])}while(i<a.length)oa.push(a[i++]);while(j<b.length)ob.push(b[j++]);return[oa,ob]}
const tok55=t=>nacc54(t).replace(/[^a-zñ ]+/g," ").split(/\s+/).filter(Boolean);
HZafter54("scnPost",(r0,args)=>{try{const s=args[0];if(!s||s.phase!=="a"||s.pick==null)return;const r=s.rounds[s.i];const rc=document.getElementById("rc54");if(!r||!rc||r.opts[s.pick].ok)return;
  const okT=String(r.ok||(r.opts.find(o=>o.ok)||{}).t||""),bad=String(r.opts[s.pick].t||"");const [onlyA,onlyB]=diff55(okT,bad);
  const who=r.who||(s.S&&s.S.who)||"",L=lv54();let diff="";if(onlyA.length&&onlyA.length<=3)diff=" 👀 "+(L<=2?"The difference (la diferencia)":"Fíjate")+": «"+esc(onlyA.join(" "))+"»"+(onlyB.length&&onlyB.length<=3?" vs «"+esc(onlyB.join(" "))+"»":"")+".";
  rc.innerHTML="🐢 "+esc(who)+" "+(L<=2?"te lo repite más despacio (says it again, slower).":"te lo repite más despacio.")+diff}catch(e){}});
/* tutor labels in Spanish from level 3 */
HZafter54("teachLines",L=>{try{if(!L||lvl55()<3)return;L.forEach(l=>{l.t=String(l.t).replace(/^The question: /,"La pregunta: ").replace(/^The answer: /,"La respuesta: ").replace(/^Why: /,"¿Por qué? ").replace(/^How to remember it: /,"Para recordarlo: ")});return L}catch(e){}});
window.HZcheer=cheer55;window.HZ55ok=true;
