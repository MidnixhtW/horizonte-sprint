
/* ---------- 24. Your life in Cartagena: family, the toast, today's plan, missions, Emily's challenge, album and map ----------
   Family members each have a trust meter (confianza) that grows when you talk with them in Spanish, finish your daily plan,
   handle conversations well and complete real-life missions. Trust unlocks moments with each of them. At B1, with everyone
   at "Amigo de la casa" or higher, the route ends in the finale: your toast at the family dinner. */
const FAM=[["rina","Rina","👩"],["baye","Baye","👨"],["fredo","Fredo","👦"],["tari","Tari","🧑"],["tachi","Tachi","👵"]];
const FAMN={};FAM.forEach(f=>FAMN[f[0]]=f);
const TIERS=[[0,"Recién llegado"],[25,"Conocido"],[50,"Amigo de la casa"],[75,"De confianza"],[100,"De la familia"]];
const tierOf=v=>{let k=0;TIERS.forEach((t,i)=>{if(v>=t[0])k=i});return k};
const MOMENT={
 rina:[["Mijo, aquí siempre hay un plato para ti.","There's always a plate for you here."],["Ven, te enseño la receta de mi arroz con coco. Pero es secreta, ¿oíste?","Come, I'll teach you my coconut rice. But it's a secret, you hear?"],["¡Ay, mírenlo! Ya habla más que Baye.","Look at him! He talks more than Baye now."],["Tú ya eres de la casa.","You're part of this house now."]],
 baye:[["Bienvenido. Siéntate, que el dominó no se juega solo.","Welcome. Sit down, dominoes don't play themselves."],["Oye, tu español va mejorando. Se nota el esfuerzo.","Hey, your Spanish is improving. The effort shows."],["Con ese acento, te van a confundir con un costeño... ¡o con un gringo perdido!","With that accent they'll take you for a costeño... or a lost gringo!"],["Para mí, ya eres como un hijo.","To me, you're already like a son."]],
 fredo:[["¡Quiubo, cuñao! Bienvenido al combo.","What's up, bro! Welcome to the crew."],["Te reservé un puesto en el equipo del barrio.","I saved you a spot on the neighborhood team."],["¿Y qué, todavía estás «embarazado»?","So, still «pregnant»?"],["Tú eres mi hermano, mi llave.","You're my brother, buddy."]],
 tari:[["Oye, cuñado, tu español ya suena costeño. ¡Bacano!","Hey, your Spanish already sounds costeño. Cool!"],["Trabajo en ciberseguridad, cuñado. Si algún día te hackean, me llamas.","I work in cybersecurity. If you ever get hacked, call me."],["Tu acento todavía es chistoso, pero ya te entiendo todo.","Your accent is still funny, but I understand everything now."],["Cuida mucho a mi hermana, ¿oíste? Eres un buen tipo.","Take good care of my sister, okay? You're a good guy."]],
 tachi:[["Mucho gusto, mijo. Que Dios te bendiga.","Nice to meet you. God bless you."],["Tienes que venir a mi casa. Hago un mote de queso que te mueres.","You have to come over. I make a mote de queso to die for."],["Ajá, ¿y ya aprendiste a bailar? Porque en esta familia el que no baila, no come.","So, have you learned to dance? In this family, if you don't dance, you don't eat."],["Tú ya eres de la familia, mijo. Aquí te queremos.","You're family now. We love you here."]]};
const TALK={
 rina:[[1,"¿Ya comiste, mijo?",["Todavía no. ¿Qué preparó?","Sí, ya comí mañana.","No como."]],[1,"¿Quieres un jugo de mango?",["Sí, por favor. ¡Gracias!","Sí, quiero ayer.","Jugo yo."]],[2,"¿Te gustó el sancocho?",["¡Me encantó! Estaba delicioso.","Sí, me gusta el sancocho ayer.","Está regular."]],[2,"Mijo, ¿me acompañas al mercado mañana?",["¡Claro! ¿A qué hora salimos?","Sí, te acompañé.","Mañana fui."]],[2,"¿Dormiste bien, mijo?",["Sí, dormí muy bien, gracias.","Sí, duermo bien ayer.","Dormir bien sí."]],[2,"¿Me pasas la sal, por favor?",["Claro, aquí tiene.","Sí, te pasé mañana.","Sal es aquí."]],[3,"Si quieres, te enseño a hacer arepas de huevo.",["¡Me encantaría! ¿Cuándo empezamos?","Sí, me enseñaste mañana.","Arepas no gusta."]],[3,"¿Qué es lo que más te gusta de Cartagena?",["La gente, la comida y el mar. Me siento en casa.","Me gusta que Cartagena.","Lo más es caliente."]],[4,"Ojalá que te quedes más tiempo esta vez.",["Ojalá que sí. Me encantaría quedarme más.","Ojalá que me quedo más.","Sí, me quedé más."]]],
 baye:[[1,"¿Qué más, mijo? ¿Cómo va el español?",["¡Cada día mejor, gracias a ustedes!","Va bien, gracias para preguntar.","Mi español es bueno ayer."]],[1,"¿Quieres una cerveza bien fría?",["Sí, gracias. ¡Con este calor!","Sí, quiero fría ayer.","Cerveza es."]],[2,"¿Vemos el partido de la Selección esta noche?",["¡De una! ¿A qué hora empieza?","Sí, lo vimos mañana.","No me gusta nada."]],[2,"¿Sabes jugar dominó?",["Un poquito. ¿Me enseña?","Sí, sé a jugar.","No sabo."]],[2,"¿Cómo te fue hoy?",["Me fue muy bien. Caminé por el Centro.","Me va bien mañana.","Bien fue."]],[2,"¿Quién ganó el partido?",["Ganó Colombia, dos a uno.","Gana Colombia ayer.","Partido ganó."]],[3,"Cuando yo era joven, Cartagena era muy diferente.",["¿De verdad? ¿Cómo era antes?","¿De verdad? ¿Cómo es antes?","Yo fui joven también."]],[3,"¿Te gusta el vallenato?",["Me gusta mucho, aunque todavía no entiendo todas las letras.","Me gusta mucho, pero no entiendo nada nunca.","Vallenato es gusta."]],[4,"Si necesitas algo, me dices, ¿listo?",["Listo, muchas gracias. Usted siempre me ayuda.","Listo, gracias. Tú siempre ayudaste.","Si necesito, digo."]]],
 fredo:[[1,"¿Qué más, cuñao? ¿Todo bien?",["¡Todo bien! ¿Y tú?","Todo bien ayer.","Bien todo es."]],[1,"¡Oye, cuñao! ¿Jugamos fútbol?",["¡De una! Pero seguro me ganas.","Sí, jugamos ayer mañana.","Fútbol no es bueno."]],[2,"¿Ya aprendiste a bailar champeta?",["Estoy practicando, pero todavía me falta.","Sí, bailé mañana.","Champeta es mal."]],[2,"¿Qué hiciste el fin de semana?",["Fui a la playa con Emily.","Voy a la playa la semana pasada.","Hago playa."]],[2,"¿Vamos a la playa el sábado?",["¡De una! ¿A qué hora nos vemos?","Sí, fuimos el sábado.","Playa vamos sábado."]],[2,"¿Cuál es tu comida colombiana favorita?",["Me encantan los patacones con queso.","Mi favorito es patacones ayer.","Comida favorita yo."]],[3,"Ayer te vi bailando. ¡No lo haces tan mal!",["¡Gracias! Estoy practicando todos los días.","Gracias, practiqué todos los días mañana.","Bailar no mal."]],[3,"¿Qué música escuchas en tu país?",["Un poco de todo, pero ahora escucho mucha champeta.","Escuché champeta mañana.","Música es mi país."]],[4,"Oye, ¿y tú sí sabes cocinar o solo comes?",["Jajaja, sé hacer patacones. ¡Algo es algo!","Sí, cociné mañana.","Comer solo."]]],
 tari:[[1,"¿Qué más, cuñado? ¿Vamos por una cerveza?",["¡De una! ¿A qué hora?","Sí, fuimos mañana.","Cerveza vamos es."]],[1,"Oye, ¿tú también estás en la Fuerza Aérea?",["¡Sí, igual que tú!","Sí, estuve mañana.","Fuerza Aérea es."]],[2,"¿Qué hiciste anoche?",["Salí a comer con Emily.","Salgo a comer ayer.","Anoche hago nada."]],[2,"¿Me ayudas con mi inglés para una entrevista?",["¡Claro! ¿Cuándo es la entrevista?","Sí, te ayudé mañana.","No sé inglés."]],[2,"¿Viste el partido del Junior?",["Sí, lo vi con Baye. ¡Qué partidazo!","Sí, lo veo ayer.","Partido vi es."]],[2,"¿Cuál es tu comida favorita de aquí?",["Me encanta el arroz con coco de Rina.","Me gusta arroz ayer.","Comida favorita es."]],[3,"¿Es verdad que en tu país hace frío?",["En algunas partes sí, y en invierno puede nevar.","Sí, hizo frío mañana.","Frío es país."]],[3,"¿Me acompañas al gimnasio mañana?",["Claro, pero ten paciencia conmigo.","Claro, te acompañé mañana.","Gimnasio sí ayer."]],[4,"Si me sale la certificación, me mandan a un curso de ciberseguridad.",["¡Qué bueno! Si te la dan, te ayudo con el inglés.","¡Qué bueno! Si te la darán, te ayudo.","Si saldrá la beca, viajo."]]],
 tachi:[[1,"¿Cómo amaneciste, mijo?",["Muy bien, gracias a Dios. ¿Y usted?","Amanecí ayer.","Bien, ¿y tú, señora?"]],[1,"¿Quieres café, mijo?",["Sí, por favor. ¡Gracias, Tachi!","Sí, quise café.","Café quiero tú."]],[2,"¿Vienes el domingo al almuerzo?",["¡Claro que sí! ¿Qué llevo?","Sí, vine el domingo.","Domingo no hay."]],[2,"Te traje unas cocadas. ¿Te gustan?",["¡Me encantan! Muchas gracias, Tachi.","Sí, me gusta las cocadas.","No, gracias, no me gustan nada."]],[2,"¿Ya conociste la iglesia de San Pedro Claver?",["Sí, fui la semana pasada. ¡Es muy bonita!","Sí, voy la semana pasada.","Iglesia es bonita mañana."]],[2,"¿Cómo está tu familia?",["Están bien, gracias. Le mandan saludos.","Está bien, gracias, te mandan saludos a tú.","Familia bien es."]],[3,"Cuando era joven, bailaba toda la noche.",["¡Seguro que bailaba muy bien!","¡Seguro que bailó muy bien siempre!","Yo bailo toda noche."]],[3,"Ven el domingo y te preparo un sancocho.",["Con mucho gusto. ¿Quiere que lleve algo?","Con mucho gusto. ¿Quieres que llevo algo?","Sancocho domingo sí."]],[4,"Que Dios te bendiga y te cuide, mijo.",["Amén, Tachi. Igualmente, cuídese mucho.","Amén. Igualmente, cuídate tú, señora.","Dios bendiga."]]]};
if(!st.fam)st.fam={rina:0,baye:0,fredo:0,tari:0,tachi:0,seen:{},talk:{}};
const subEN=en=>curFL()<=2?" ("+en+")":"";
function trust(id,n,why){const f=FAMN[id];if(!f)return;const v0=st.fam[id]||0,v=Math.max(0,Math.min(100,v0+n));st.fam[id]=v;const t0=tierOf(v0),t1=tierOf(v);save();
  if(t1>t0){st.fam.seen[id+t1]=0;setTimeout(()=>toast(f[2]+" "+f[1]+": "+TIERS[t1][1]+". New moment unlocked in Tu vida."),400)}else if(why)toast(f[2]+" "+f[1]+" +"+n+" confianza · "+why)}
function trustRandom(n,k,why){shuffle(FAM.map(f=>f[0])).slice(0,k).forEach(id=>trust(id,n,why))}
/* ---- Tu vida screen with tabs (LB / RB switch tabs) ---- */
let LIFE_TAB="fam";
const LTABS=[["fam","Familia"],["mis","Misiones"],["emi","Reto de Emily"],["alb","Álbum"],["map","Mapa"]];
function renderLife(){const tabs=`<div class="seg" role="tablist">${LTABS.map(([k,n])=>`<button role="tab" aria-selected="${LIFE_TAB===k}" class="${LIFE_TAB===k?"on":""}" data-lt="${k}">${n}</button>`).join("")}</div>`;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🏡 Tu vida en Cartagena</h1><button class="btn sm" id="lifeBack">Back</button></div>${tabs}<div id="lifeBody" class="stack"></div></div>`;
  document.getElementById("lifeBack").onclick=()=>openScreen(renderMenu);view.querySelectorAll("[data-lt]").forEach(b=>b.onclick=()=>{LIFE_TAB=b.dataset.lt;renderLife()});
  const body=document.getElementById("lifeBody");({fam:lifeFam,mis:lifeMis,emi:lifeEmi,alb:lifeAlb,map:lifeMap})[LIFE_TAB](body)}
window.HZlife=(t)=>{if(t)LIFE_TAB=t;openScreen(renderLife)};
function lifeFam(body){const td=today();
  body.innerHTML=`<div class="small muted">Talk with each of them once a day in Spanish. Trust also grows from your daily plan, conversations and real-life missions.</div>`+FAM.map(([id,n,ic])=>{const v=st.fam[id]||0,t=tierOf(v),talked=st.fam.talk[id]===td;
    const moments=MOMENT[id].slice(0,Math.max(0,t)).length;
    return `<div class="win stack" style="gap:4px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>${ic} ${n}</b><span class="chip ${t>=2?"good":""}">${TIERS[t][1]} · ${v}/100</span></div>
     <div class="bar" style="height:8px"><i style="width:${v}%;background:#e0457b"></i></div>
     <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm ${talked?"":(id===FAMLOW()?"gold":"")}" data-talk="${id}" ${talked?"disabled":""}>${talked?"Ya hablaron hoy ✓":"💬 Hablar con "+n+(id===FAMLOW()?" · sugerido":"")}</button>${moments?`<button class="btn sm" data-mom="${id}">⭐ Momentos (${moments})</button>`:""}</div></div>`}).join("");
  body.querySelectorAll("[data-talk]").forEach(b=>b.onclick=()=>openScreen(()=>talkScreen(b.dataset.talk)));
  body.querySelectorAll("[data-mom]").forEach(b=>b.onclick=()=>{const id=b.dataset.mom,f=FAMN[id],t=tierOf(st.fam[id]||0);dialog(MOMENT[id].slice(0,t).map(m=>({who:f[1],t:m[0]+subEN(m[1])})))})}
/* pick the exchange at or below your level you've seen least recently; from A2, every other talk you build the reply from word tiles */
function talkPick(id){const fl=curFL(),pool=TALK[id].map((x,i)=>[x,i]).filter(([x])=>x[0]<=Math.max(1,fl));if(!st.fam.used)st.fam.used={};const u=st.fam.used[id]=st.fam.used[id]||{};
  pool.sort((a,b)=>(u[a[1]]||0)-(u[b[1]]||0)||b[0][0]-a[0][0]);const [x,i]=pool[0];u[i]=Date.now();return{lv:x[0],q:x[1],a:x[2]}}
function talkScreen(id){const f=FAMN[id],T=talkPick(id),ex=[T.q,T.a];if(!st.fam.n)st.fam.n=0;st.fam.n++;
  if(curFL()>=2&&st.fam.n%2===0)return talkBuild(id,ex);
  const opts=shuffle(ex[1].map((t,i)=>({t,ok:i===0})));
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">${f[2]} ${f[1]}</h1><button class="btn sm" id="tkBack">Back</button></div>
   <div class="win" style="font-size:19px">«${esc(ex[0])}»</div><div class="small muted">Elige tu respuesta · Pick your answer</div>
   <div class="opts">${opts.map((o,i)=>`<button class="opt" data-tk="${i}"><span>${esc(o.t)}</span></button>`).join("")}</div></div>`;
  document.getElementById("tkBack").onclick=()=>HZlife("fam");try{sayES(ex[0])}catch(e){}
  view.querySelectorAll("[data-tk]").forEach(b=>b.onclick=()=>talkResult(id,ex,opts[+b.dataset.tk].ok,opts[+b.dataset.tk].t))}
function talkBuild(id,ex){const f=FAMN[id],good=ex[1][0].split(/\s+/),extra=shuffle(ex[1].slice(1).join(" ").split(/\s+/).filter(w=>!good.includes(w))).slice(0,2);
  const tiles=shuffle(good.concat(extra).map((w,i)=>({w,i})));const built=[];
  const draw=()=>{view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">${f[2]} ${f[1]}</h1><button class="btn sm" id="tkBack">Back</button></div>
    <div class="win" style="font-size:19px">«${esc(ex[0])}»</div><div class="small muted">Dilo tú: build your reply from the words · Build it yourself</div>
    <div class="win" style="min-height:44px;font-size:18px">${built.length?esc(built.map(t=>t.w).join(" ")):"<span class='muted'>· · ·</span>"}</div>
    <div class="row" style="gap:6px;flex-wrap:wrap">${tiles.map((t,k)=>built.includes(t)?"":`<button class="btn sm" data-tl="${k}">${esc(t.w)}</button>`).join("")}</div>
    <div class="row" style="gap:6px"><button class="btn sm" id="tlUndo">⌫ Borrar</button><button class="btn gold" id="tlOk" style="flex:1" ${built.length?"":"disabled"}>Listo · Done</button></div></div>`;
   document.getElementById("tkBack").onclick=()=>HZlife("fam");
   view.querySelectorAll("[data-tl]").forEach(b=>b.onclick=()=>{built.push(tiles[+b.dataset.tl]);draw()});
   document.getElementById("tlUndo").onclick=()=>{built.pop();draw()};
   document.getElementById("tlOk").onclick=()=>{const said=built.map(t=>t.w).join(" ");st.rub.e.push({l:Math.max(1,curFL()),k:0,ok:said===ex[1][0]?1:0,u:1,ms:0});talkResult(id,ex,said===ex[1][0],said,true)}};
  try{sayES(ex[0])}catch(e){}draw()}
function talkResult(id,ex,ok,said,built){const f=FAMN[id];{st.fam.talk[id]=today();const t0=tierOf(st.fam[id]||0);const o={ok,t:said};trust(id,o.ok?(built?10:8):3);if(o.ok)albAdd(o.t);
    const t1=tierOf(st.fam[id]||0),mom=t1>t0?MOMENT[id][t1-1]:null;
    view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:14px">${f[2]} ${f[1]} ${o.ok?"😊":"🙂"}</h1><div class="win">${o.ok?"¡Eso! That's exactly how you'd answer. +"+(built?10:8)+" confianza":"Casi. A natural answer: «"+esc(ex[1][0])+"». They appreciate that you tried: +3 confianza"}</div>
     ${mom?`<div class="win" style="border-color:#e0457b"><b>⭐ Nuevo momento</b><div style="margin-top:4px">«${esc(mom[0])}»</div><div class="small muted">${esc(mom[1])}</div></div>`:""}
     <button class="btn gold wide" id="tkDone">Back to the family</button></div>`;
    if(mom)try{sayES(mom[0])}catch(e){}document.getElementById("tkDone").onclick=()=>HZlife("fam")}}
/* ---- the toast (finale) ---- */
const TOAST=[["Empieza · Open",["Buenas noches a todos. Quiero decir unas palabras.","Hola gente, escuchen acá.","Buenas noches, yo quiero hablar a ustedes."],"Formal and warm. «Hablar a ustedes» isn't natural; «decir unas palabras» is the set phrase for a toast."],
 ["Agradece · Thank them",["Gracias por recibirme en su casa como a uno más de la familia.","Gracias para recibirme en su casa.","Gracias por me recibir en su casa."],"Gracias por (not para), and the pronoun joins the end of the verb: recibirme."],
 ["Rina y Baye",["Rina, Baye: gracias por su cariño y por tanta comida rica.","Rina, Baye: gracias para su cariño y para tanta comida.","Rina, Baye: gracias por tu cariño, señores."],"Two people with usted plural: su cariño. Gracias por again."],
 ["Tu historia · Your story",["Cuando llegué, no entendía nada. Hoy entiendo casi todo, y es gracias a ustedes.","Cuando llego, no entendí nada. Hoy entiendo todo por ustedes.","Cuando llegué, no entendí nada nunca, y hoy sí."],"Llegué (one moment, preterite) and no entendía (an ongoing state back then, imperfect)."],
 ["Emily",["Y Emily, gracias por tu paciencia y por enseñarme tu mundo.","Y Emily, gracias para tu paciencia.","Y Emily, gracias por su paciencia de tú."],"With Emily you use tú: tu paciencia, tu mundo."],
 ["El brindis · Raise your glass",["¡Salud por la familia!","¡Salud a familia!","¡Salud para el familia!"],"«¡Salud por...!» is the classic toast. Familia is feminine: la familia."]];
let TST=null;
function toastReady(){const fl=curFL(),low=FAM.filter(([id])=>(st.fam[id]||0)<50);return{ok:fl>=3&&!low.length,fl,low}}
function toastGo(){const r=toastReady();if(!r.ok){openScreen(()=>{view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🥂 El brindis</h1><button class="btn sm" id="tbB">Back</button></div>
   <div class="win">The family dinner is the finale. To give the toast you need to reach B1 and have everyone at «Amigo de la casa» (50) or higher.</div>
   <div class="win stack" style="gap:4px"><div>${r.fl>=3?"✅":"⬜"} Level B1 (you're ${LVN[r.fl]})</div>${FAM.map(([id,n,ic])=>`<div>${(st.fam[id]||0)>=50?"✅":"⬜"} ${ic} ${n}: ${st.fam[id]||0}/50</div>`).join("")}</div>
   <button class="btn gold wide" id="tbFam">🏡 Go to the family</button></div>`;document.getElementById("tbB").onclick=()=>openScreen(renderMenu);document.getElementById("tbFam").onclick=()=>HZlife("fam")});return}
  TST={i:0,miss:0,opts:null};openScreen(toastRender)}
function toastRender(){const T=TST;if(T.i>=TOAST.length)return toastSpeech();const p=TOAST[T.i];if(!T.opts||T.optsFor!==T.i){T.opts=shuffle(p[1].map((t,k)=>({t,ok:k===0})));T.optsFor=T.i;T.fb=null}
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">🥂 El brindis · ${T.i+1}/${TOAST.length}</h1><button class="btn sm" id="tbB">Back</button></div>
   <div class="small muted">Everyone is at the table. Glasses up. Build your toast one line at a time.</div><div class="win"><b>${esc(p[0])}</b></div>
   <div class="opts">${T.opts.map((o,k)=>`<button class="opt" data-to="${k}"><span>${esc(o.t)}</span></button>`).join("")}</div>${T.fb?`<div class="why no small">${esc(T.fb)}</div>`:""}</div>`;
  document.getElementById("tbB").onclick=()=>openScreen(renderMenu);
  view.querySelectorAll("[data-to]").forEach(b=>b.onclick=()=>{const o=T.opts[+b.dataset.to];if(o.ok){albAdd(o.t);try{sayES(o.t)}catch(e){}T.i++;T.fb=null;toastRender()}else{T.miss++;T.fb="Casi. "+p[2];toastRender()}})}
function toastSpeech(){const lines=TOAST.map(p=>p[1][0]);
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">🥂 Tu brindis</h1><div class="win stack" style="gap:6px;font-size:17px">${lines.map(l=>`<div>${esc(l)}</div>`).join("")}</div>
   <button class="btn" id="tbHear">🔊 Escuchar · Hear it</button><button class="btn gold wide" id="tbRaise">🥂 Levantar la copa · Raise your glass</button></div>`;
  document.getElementById("tbHear").onclick=()=>{let k=0;const nx=()=>{if(k<lines.length){try{sayES(lines[k++])}catch(e){}setTimeout(nx,2600)}};nx()};
  document.getElementById("tbRaise").onclick=()=>{toWorld();setTimeout(()=>dialog([{who:"Baye",t:"¡Erda, qué discurso! ¡Salud!"},{who:"Rina",t:"Ay, mijo, me hiciste llorar."},{who:"Fredo",t:"¿Y qué, ya no estás «embarazado»?"},{who:"Tachi",t:"¡Ese es de los nuestros!"},{who:"Tari",t:"¡Salud, cuñado! Eso merece otra ronda."},{who:"Emily",t:"Estoy muy orgullosa de ti."}],()=>openScreen(toastEnd)),300)}}
function toastEnd(){if(!st.toast){st.toast={d:today(),miss:TST?TST.miss:0};FAM.forEach(([id])=>trust(id,10));gainXP(300);gainCash(150);save();RN=null}try{sfx.rank()}catch(e){}
  view.innerHTML=`<div class="stack" style="text-align:center"><h1 class="pix" style="font-size:18px">🥂 ¡Lo lograste!</h1><div class="win">You gave a toast in Spanish at the family table, and they understood every word. That was the goal of Horizonte Sprint.<br><br><b>+300 XP · +$150 · +10 confianza with everyone</b></div>
   <div class="small muted">La historia sigue: B2 and C1 are open for real costeño fluency, and the family keeps talking.</div><button class="btn gold wide" id="teGo">Seguir · Keep going</button></div>`;
  document.getElementById("teGo").onclick=()=>openScreen(renderMenu)}
/* ---- conversations with consequences ---- */
const SIT={
 s1:{lv:2,t:"Regateo en Bazurto",who:"Vendedora",place:"bazurto",intro:"You need mangos for Rina. Get a fair price and leave the vendor smiling.",turns:[
  ["¡A la orden, mi amor! ¿Qué va a llevar?",[["Buenas. ¿A cómo tiene el mango?",2],["Mango. ¿Cuánto?",0],["Dame mango.",-1]]],
  ["A tres mil el kilo, fresquecito.",[["¿Me lo deja en dos mil quinientos si llevo dos kilos?",2],["Bueno, deme uno.",0],["¡Qué caro! Eso es un robo.",-1]]],
  ["Ay, usted sí sabe. Listo, se lo dejo así. ¿Algo más?",[["No, así está bien. ¡Muchas gracias, que le vaya bien!",2],["Nada más.",0],["No.",-1]]]],
  end:[["You paid full price and the vendor barely looked at you. Politeness first next time.","😐"],["Fair deal. The vendor nodded. Not bad at all.","🙂"],["Two kilos at a discount, and the vendor called you «mi rey». Rina will be proud.","😄"]],fam:"rina"},
 s3:{lv:2,t:"Se fue la luz",who:"Rina",place:"casa",intro:"A blackout hits the family house at night. Help out and keep the mood up.",turns:[
  ["¡Se fue la luz! Mijo, ¿me ayudas a buscar las velas?",[["¡Claro! ¿Dónde están?",2],["¿Velas?",0],["No veo nada, me voy a dormir.",-1]]],
  ["Creo que están en el cajón de la cocina, al lado de la nevera.",[["Ya las encontré. ¿Tiene fósforos?",2],["¿Qué es un cajón?",0],["No las encuentro, ya me rindo.",-1]]],
  ["Sin luz y sin aire... ¡vamos a la terraza a echar cuentos!",[["¡Buena idea! Yo llevo las sillas.",2],["Prefiero quedarme adentro.",0],["¡Qué aburrido!",-1]]]],
  end:[["You went to bed early. Everyone else told stories without you.","😐"],["You helped and hung out a while. A quiet, nice night.","🙂"],["Candles, chairs on the terrace, stories until the power came back. Best blackout ever.","😄"]],fam:"baye"},
 s2:{lv:3,t:"El taxista bravo",who:"Taxista",place:"manga",intro:"You gave the driver the wrong neighborhood. He's annoyed and stuck in traffic. Turn it around.",turns:[
  ["¡Erda, mi llave! Usted me dijo Manga, y esto es Crespo. ¿Ahora qué?",[["Qué pena con usted, señor, me equivoqué. ¿Me lleva a Manga? Le pago la diferencia.",2],["No sé.",0],["¡Usted no me entendió!",-1]]],
  ["Hmm. Con este trancón nos demoramos media hora.",[["Tranquilo, no tengo afán. ¿Y a usted cómo le va el día?",2],["Ok.",0],["¡Apúrese, pues!",-1]]],
  ["Ah, pues bien, gracias por preguntar. Ya casi llegamos.",[["Usted es muy amable. Que tenga buena tarde.",2],["Listo.",0],["Por fin.",-1]]]],
  end:[["You arrived, but the ride was tense and he charged extra.","😐"],["You got there with no drama.","🙂"],["By the end he was telling you his favorite places to eat in Manga. «Qué pena con usted» works wonders.","😄"]],fam:"tachi"}};
let SITS=null;
function sitStart(id){SITS={id,S:SIT[id],i:0,score:0,log:[]};openScreen(sitRender)}
function sitRender(){const C=SITS,S=C.S;if(C.i>=S.turns.length)return sitEnd();const tn=S.turns[C.i];if(!C.opts||C.optsFor!==C.i){C.opts=shuffle(tn[1].slice());C.optsFor=C.i}
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">🎭 ${esc(S.t)}</h1><button class="btn sm" id="siB">Back</button></div>
   ${C.i===0?`<div class="small muted">${esc(S.intro)}</div>`:""}${C.log.map(l=>`<div class="small muted">${esc(l)}</div>`).join("")}
   <div class="win"><b>${esc(S.who)}:</b> «${esc(tn[0])}»</div><div class="opts">${C.opts.map((o,k)=>`<button class="opt" data-so="${k}"><span>${esc(o[0])}</span></button>`).join("")}</div></div>`;
  document.getElementById("siB").onclick=()=>openScreen(renderRuta);try{sayES(tn[0])}catch(e){}
  view.querySelectorAll("[data-so]").forEach(b=>b.onclick=()=>{const o=C.opts[+b.dataset.so];C.score+=o[1];if(o[1]===2)albAdd(o[0]);C.log.push(S.who+": "+tn[0]+" → Tú: "+o[0]);st.rub.e.push({l:S.lv,k:0,ok:o[1]===2?1:0,u:1,ms:0});C.i++;sitRender()})}
function sitEnd(){const C=SITS,S=C.S,max=S.turns.length*2,k=C.score>=max-1?2:C.score>=Math.ceil(max/2)?1:0,e=S.end[k];
  if(!st.sit)st.sit={};const first=!st.sit[C.id];st.sit[C.id]=Math.max(st.sit[C.id]||0,k+1);if(k>=1){trust(S.fam,k===2?6:3);gainXP(k===2?40:20)}if(k>=1)mapAdd(S.place);save();RN=null;const nx=nextNode();
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:16px">${e[1]} ${esc(S.t)}</h1><div class="win">${esc(e[0])}</div>${k<1?`<div class="small muted">Try again: polite openers and «qué pena con usted» change how people treat you.</div>`:""}
   ${k>=1&&nx?`<button class="btn gold wide" id="siNext">Siguiente paso: ${esc(nx.t)}</button>`:`<button class="btn gold wide" id="siAgain">Intentar otra vez · Try again</button>`}<button class="btn wide" id="siBack">Back</button></div>`;
  const a=document.getElementById("siNext");if(a)a.onclick=()=>nx.go();const b=document.getElementById("siAgain");if(b)b.onclick=()=>sitStart(C.id);document.getElementById("siBack").onclick=()=>openScreen(renderRuta)}
/* situations and the toast join the route */
const _rNL=routeNodes;routeNodes=function(){const out=_rNL();const ins=(pred,node)=>{const i=out.findIndex(pred);if(i>=0)out.splice(i,0,node);else out.push(node)};
  const sn=id=>({k:"sit",id,lv:SIT[id].lv,t:SIT[id].t,sub:"Conversación · your words change the ending",done:()=>(st.sit&&st.sit[id]||0)>=2,go:()=>sitStart(id)});
  const lv2=out.filter(n=>n.lv===2),b2=lv2.find(n=>n.k==="boss");if(b2)out.splice(out.indexOf(b2)+1,0,sn("s1"));else ins(n=>n.id==="g2",sn("s1"));
  ins(n=>n.id==="g2",sn("s3"));const lv3=out.filter(n=>n.lv===3);const mid=lv3[Math.floor(lv3.length/2)];if(mid)out.splice(out.indexOf(mid),0,sn("s2"));
  ins(n=>n.id==="g3",{k:"toast",id:"toast",lv:3,t:"El brindis · The family toast",sub:"Finale · needs everyone at 50 confianza",done:()=>!!st.toast,go:()=>toastGo()});return out};
RN=null;ICON.sit="🎭";ICON.toast="🥂";
/* ---- today's plan (about 10 minutes) with a forgiving streak ---- */
const wkKey=d=>{const x=parseD(d);const day=(x.getDay()+6)%7;x.setDate(x.getDate()-day);return iso(x)};
const doneCount=()=>nodes().filter(n=>n.done()).length;
function hoyRoll(){const td=today();if(!st.hoy)st.hoy={d:null,base:0,streak:0,last:null,fz:{},cel:null};const H=st.hoy;if(H.d===td)return H;
  if(H.last&&H.last!==addDays(td,-1)&&H.streak>0){const gap=dayDiff(H.last,td)-1,wk=wkKey(td);if(gap===1&&!H.fz[wk]){H.fz[wk]=1;H.last=addDays(td,-1);setTimeout(()=>toast("Comodín usado: your streak survived yesterday. One per week."),1500)}else H.streak=0}
  H.d=td;H.base=doneCount();H.review=null;save();return H}
function hoyState(){const H=hoyRoll(),td=today();return{H,route:doneCount()>H.base,story:st.ci.day===td,review:H.review===td}}
function hoyCheck(){const s=hoyState(),H=s.H,td=today();if(s.route&&s.story&&s.review&&H.cel!==td){H.cel=td;H.last=td;H.streak=(H.streak||0)+1;gainXP(40);trustRandom(4,2);save();try{sfx.rank()}catch(e){}
  setTimeout(()=>toast("🎉 ¡Plan de hoy completo! Racha: "+H.streak+" día"+(H.streak===1?"":"s")+". +40 XP"),300)}}
setInterval(()=>{try{hoyCheck()}catch(e){}},4000);
function quickReview(){const seen=ITEMS.filter(it=>st.seen[it.id]&&(typeof itemOpen!=="function"||itemOpen(it)));const base=seen.length>=6?seen:ITEMS.filter(it=>itemOpen(it));
  const items=(window.adaptivePick?adaptivePick(base):shuffle(base)).slice(0,6);startBattle({mode:"train",title:"Repaso rápido · Quick review",items:shuffle(items),requeue:true,atk:2,safe:true,hoyR:true})}
const _ebH=endBattle;endBattle=function(){const b=battle;const r=_ebH.apply(this,arguments);try{if(b&&b.hoyR){st.hoy.review=today();save();hoyCheck()}}catch(e){}return r};
function hoyBox(){const s=hoyState(),H=s.H,wk=wkKey(today()),fz=H.fz[wk]?0:1;const row=(ok,t,id,lbl)=>`<div class="row" style="gap:8px;align-items:center"><span class="chip ${ok?"good":""}" style="min-width:26px;text-align:center">${ok?"✓":"·"}</span><span style="flex:1">${t}</span>${ok?"":`<button class="btn sm gold" id="${id}">${lbl}</button>`}</div>`;
  const all=s.route&&s.story&&s.review;
  return `<div class="win stack" id="hoyBox" style="gap:6px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>☀️ Hoy · Today (about 10 min)</b><span class="chip ${H.streak?"good":""}">🔥 Racha ${H.streak||0} · comodín ${fz}/1</span></div>
   ${row(s.route,"One step on your route","hoyR","Siguiente paso")}${row(s.story,"One story","hoyS","🎧 Escuchar")}${row(s.review,"3-minute review","hoyV","Repasar")}
   <div class="small muted">${all?"¡Listo por hoy! Anything more is a bonus.":"Miss a day and the comodín (one per week) keeps your streak alive."}</div>${toastLine()}</div>`}
/* the finale stays in view: level plus everyone's trust, right on the daily card */
function toastLine(){if(st.toast)return `<div class="small" style="border-top:1px solid var(--line,#33406a);padding-top:6px">🥂 El brindis ✓ · B2 and C1 are your road to real costeño fluency.</div>`;
  const fl=curFL();return `<div class="stack" style="gap:4px;border-top:1px solid var(--line,#33406a);padding-top:6px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b class="small">🥂 Camino al brindis · Road to the toast</b><span class="chip ${fl>=3?"good":""}">${fl>=3?"✓ ":""}${LVN[fl]} / B1</span></div>
   <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">${FAM.map(([id,n,ic])=>{const v=st.fam[id]||0;return `<div class="small" style="text-align:center">${ic} ${n}<div class="bar" style="height:6px;margin-top:2px"><i style="width:${Math.min(100,v/50*100)}%;background:${v>=50?"#3fb950":"#e0457b"}"></i></div></div>`}).join("")}</div></div>`}
const _rmL=renderMenu;renderMenu=function(){const r=_rmL.apply(this,arguments);try{const u=document.getElementById("usBox");if(u&&!document.getElementById("hoyBox")){u.insertAdjacentHTML("beforebegin",hoyBox()+`<button class="btn gold wide" id="lifeBtn">🏡 Tu vida en Cartagena · familia, misiones, reto de Emily, álbum, mapa</button>`);
   const g=(id,fn)=>{const e=document.getElementById(id);if(e)e.onclick=fn};g("hoyR",()=>HZnext());g("hoyV",quickReview);g("lifeBtn",()=>HZlife());
   g("hoyS",()=>{const nxt=CI.find(x=>x.lv<=curFL()&&!st.ci.done[x.id])||shuffle(CI.filter(x=>x.lv<=curFL()))[0];if(nxt)ciStart(nxt.id)})}
  const hb=document.getElementById("hrsBox");if(hb&&!document.getElementById("fastBtn")){const rows=hb.querySelectorAll(".row");const last=rows[rows.length-1];if(last){last.insertAdjacentHTML("beforeend",`<button class="btn sm" id="fastBtn">📈 Antes y ahora · replay an old story faster</button>`);document.getElementById("fastBtn").onclick=fastReplay}}}catch(e){console.warn(e)}return r};
/* story completion feeds today's plan, then-vs-now and the map */
const STMAP={ci3:"bocagrande",ci4:"bazurto",ci5:"muralla",ci10:"centro",ci18:"sanfelipe",ci20:"getsemani",ci21:"centenario",ci25:"rosario",ci27:"palenque",ci30:"sandiego",ci23:"pico",ci14:"bahia"};
if(!st.ci.first)st.ci.first={};if(!st.ci.best)st.ci.best={};
const _ciRL=ciRender;ciRender=function(){const C=CIS;if(C&&C.phase==="end"&&!C._logged){C._logged=1;const id=C.S.id;st.ci.day=today();if(st.ci.first[id]==null)st.ci.first[id]=C.right;C.prevBest=st.ci.best[id];st.ci.best[id]=Math.max(st.ci.best[id]||0,C.right);if(C.right>=2&&STMAP[id])mapAdd(STMAP[id]);save()}
  const r=_ciRL.apply(this,arguments);try{if(C&&C.phase==="end"){const id=C.S.id,f=st.ci.first[id];const w=view.querySelector(".win");if(w&&f!=null&&C.played>1||w&&f!=null&&f!==C.right)w.insertAdjacentHTML("afterend",`<div class="win small">📈 Antes y ahora · Then and now: first time ${f}/3 → today ${C.right}/3${C.fast?" at faster speed":""}</div>`);hoyCheck()}}catch(e){}return r};
/* faster re-listen of an old story: proof you've improved */
function fastReplay(){const old=CI.filter(x=>x.lv<curFL()&&st.ci.done[x.id]);const s=old.length?shuffle(old)[0]:null;if(!s){toast("Finish a story below your level first, then replay it faster here.");return}
  ciStart(s.id);CIS.fast=1;CIS.played=2;if(ciAud)ciAud.playbackRate=1.2}
/* ---- album of phrases you've used ---- */
if(!st.alb)st.alb={};
function albAdd(t){t=(t||"").trim();if(!t||st.alb[t])return;st.alb[t]=today();save()}
const _ltR=ltRender;ltRender=function(){const r=_ltR.apply(this,arguments);try{const ok=document.getElementById("ltOk");if(ok&&!ok._alb){ok._alb=1;const t=LTS.T.s[LTS.q[0]][1];const h=ok.onclick;ok.onclick=()=>{albAdd(t);h&&h()}}}catch(e){}return r};
const SLANG=["12A","12D","12G","12H","12K"];
const _ansA=answer;answer=function(k){const b=battle;let q=null;try{if(b&&b.phase==="q")q=b.queue[b.i]}catch(e){}const r=_ansA.apply(this,arguments);try{if(q&&b.pick===k&&b.lastOk&&q.it&&SLANG.includes(q.it.lid))albAdd(q.it.a)}catch(e){}return r};
const ALB_TOTAL=()=>LT.reduce((a,t)=>a+t.s.length,0)+ITEMS.filter(it=>SLANG.includes(it.lid)).length+Object.values(SIT).length*3+TOAST.length+FAM.length*3;
function lifeAlb(body){const keys=Object.keys(st.alb).sort((a,b)=>st.alb[b].localeCompare(st.alb[a]));
  body.innerHTML=`<div class="win"><b>📒 Álbum de frases · ${keys.length}/${ALB_TOTAL()}</b><div class="small muted">Every phrase you've produced yourself: thinking tracks you got right, slang you answered, lines from conversations and family talks.</div></div>
   ${keys.length?`<div class="stack" style="gap:4px">${keys.slice(0,80).map((k,i)=>`<button class="btn sm" data-ap="${i}" style="text-align:left;justify-content:flex-start">🔊 ${esc(k)}</button>`).join("")}</div>`:`<div class="small muted">Empty for now. Do a thinking track or talk with the family to start filling it.</div>`}`;
  body.querySelectorAll("[data-ap]").forEach(b=>b.onclick=()=>{try{sayES(keys[+b.dataset.ap])}catch(e){}})}
/* ---- map postcards ---- */
const PLACES=[["centro","Centro Histórico","🏛️","Los colores del Centro"],["getsemani","Getsemaní","🎨","Perdido en Getsemaní"],["bocagrande","Bocagrande","🏖️","Un día en la playa"],["bazurto","Mercado de Bazurto","🐟","El mercado de Bazurto or Regateo en Bazurto"],["muralla","La Muralla","🧱","La muralla al atardecer"],["sanfelipe","Castillo de San Felipe","🏰","El Castillo de San Felipe"],["centenario","Parque Centenario","🍧","El señor de los raspaos"],["rosario","Islas del Rosario","🏝️","Las Islas del Rosario"],["palenque","San Basilio de Palenque","🥁","San Basilio de Palenque"],["sandiego","San Diego","✍️","Gabo y Cartagena"],["pico","Un picó de champeta","🔊","La champeta"],["bahia","La bahía","🌊","El clima de Cartagena"],["manga","Manga","🚕","El taxista bravo"],["casa","La casa de la familia","🏠","Se fue la luz"],["mesa","La mesa del brindis","🥂","El brindis"]];
if(!st.map)st.map={};function mapAdd(k){if(!st.map[k]){st.map[k]=today();save();const p=PLACES.find(x=>x[0]===k);if(p)setTimeout(()=>toast("🗺️ New postcard: "+p[1]),900)}}
if(st.toast)mapAdd("mesa");
const _teM=toastEnd;toastEnd=function(){mapAdd("mesa");return _teM.apply(this,arguments)};
function lifeMap(body){const n=PLACES.filter(p=>st.map[p[0]]).length;
  body.innerHTML=`<div class="win"><b>🗺️ Mapa de Cartagena · ${n}/${PLACES.length}</b><div class="small muted">Each place uncovers when you finish its story or conversation.</div></div>
   <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${PLACES.map(p=>st.map[p[0]]?`<div class="win" style="text-align:center"><div style="font-size:30px">${p[2]}</div><b>${esc(p[1])}</b></div>`:`<div class="win" style="text-align:center;opacity:.55"><div style="font-size:30px">❔</div><div class="small">${esc(p[3])}</div></div>`).join("")}</div>`}
/* ---- surprise events in the city (at most one a day) ---- */
const EVS=[["tachi","📱 Tachi llama","¡Aló, mijo! ¿Vienes el domingo al almuerzo?",["¡Claro que sí, Tachi! ¿Qué llevo?","Sí, viene el domingo.","¿Domingo qué?"]],
 ["fredo","💬 Fredo te escribe","Oye, cuñao, ¿jugamos fútbol mañana en la tarde?",["¡De una! ¿A qué hora?","Sí, mañana jugué.","Fútbol mañana no es."]],
 ["baye","📺 Baye en la terraza","¿Viste el partido anoche? ¡Qué golazo!",["¡Sí, qué partidazo! ¿Usted lo vio completo?","Sí, voy a ver anoche.","¿Qué es golazo?"]],
 ["tari","💼 Tari y la entrevista","¿Me ayudas con mi inglés para una entrevista?",["¡Claro! ¿Cuándo es la entrevista?","Sí, te ayudé mañana.","No, gracias."]],
 ["rina","🍲 Rina en la cocina","Mijo, hice arroz con coco. ¿Quieres?",["¡Sí, por favor! Huele delicioso.","Sí, quise.","No me gusta el coco."]],
 ["tachi","🎉 Fiesta en la cuadra","¡Mijo, vente que hay fiesta en la cuadra! ¿Bailas?",["¡Vamos! Pero no me juzguen.","Bailé mañana.","No bailo nunca jamás."]]];
const _twE=toWorld;toWorld=function(){const r=_twE.apply(this,arguments);try{const td=today();if(!st.evd)st.evd={};if(st.evd.d!==td&&!st.evd.pend&&Math.random()<.3&&Object.keys(st.seen||{}).length>=5){st.evd.pend=1;
   setTimeout(()=>{st.evd.pend=0;if(typeof mode==="undefined"||mode!=="world"||dlgOpen)return;const ev=EVS[Math.floor(Math.random()*EVS.length)];st.evd.d=today();save();
    dialog([{who:FAMN[ev[0]][1],t:ev[2]}],()=>openScreen(()=>evScreen(ev)))},2500)}}catch(e){}return r};
function evScreen(ev){const opts=shuffle(ev[3].map((t,i)=>({t,ok:i===0})));const f=FAMN[ev[0]];
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:14px">${esc(ev[1])}</h1><div class="win">${f[2]} <b>${f[1]}:</b> «${esc(ev[2])}»</div><div class="opts">${opts.map((o,i)=>`<button class="opt" data-ev="${i}"><span>${esc(o.t)}</span></button>`).join("")}</div></div>`;
  try{sayES(ev[2])}catch(e){}view.querySelectorAll("[data-ev]").forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.ev];trust(ev[0],o.ok?6:2);if(o.ok)albAdd(o.t);gainXP(o.ok?15:5);
   view.innerHTML=`<div class="stack"><div class="win">${o.ok?"¡Perfecto! "+f[1]+" sonríe. +6 confianza":"Casi. Natural: «"+esc(ev[3][0])+"». +2 confianza for trying"}</div><button class="btn gold wide" id="evOk">Volver a la calle · Back to the city</button></div>`;
   document.getElementById("evOk").onclick=()=>toWorld()})}
/* ---- real-life missions (weekly) ---- */
const MIS=[[1,"Send Emily a voice note in Spanish: «Hola, amor. ¿Cómo estás?»","rina"],[1,"Say «buenos días» and «gracias» in Spanish to someone today.","tachi"],[1,"Put sticky notes with Spanish names on 5 things at home.","tari"],[1,"Listen to 15 minutes of Spanish (a podcast or video), then log it in Listening hours.","baye"],[1,"Practice your coffee order out loud: «¿Me regala un tinto, por favor?»","fredo"],
 [2,"Send Emily a 20-second voice note about your day in Spanish.","rina"],[2,"Ask someone in the family one question about their week.","tachi"],[2,"Write 5 sentences about your weekend in Spanish.","baye"],[2,"Switch your phone to Spanish for one day.","tari"],[2,"Watch a short video in Spanish with Spanish subtitles.","fredo"],
 [3,"Talk with a family member for 3 minutes in Spanish (call or voice notes).","tachi"],[3,"Tell Emily a short story from your childhood in Spanish.","rina"],[3,"Narrate what you're doing in Spanish while you cook a meal.","baye"],[3,"Look up the lyrics of a champeta or vallenato song and learn one line.","fredo"],[3,"Send a voice note using a costeño expression (¡erda!, mi llave, ajá).","tari"]];
function misWeek(){const wk=wkKey(today());if(!st.mis||st.mis.wk!==wk){const fl=curFL();const pool=MIS.map((m,i)=>[m,i]).filter(([m])=>m[0]<=Math.min(3,fl));const pick=shuffle(pool.filter(([m])=>m[0]===Math.min(3,fl))).concat(shuffle(pool)).filter((v,i,a)=>a.findIndex(x=>x[1]===v[1])===i).slice(0,3).map(x=>x[1]);st.mis={wk,list:pick,done:{}};save()}return st.mis}
function lifeMis(body){const M=misWeek();
  body.innerHTML=`<div class="win"><b>🌎 Misiones de la semana · ${Object.keys(M.done).length}/3</b><div class="small muted">Real Spanish, in real life. Honor system: tap «Lo hice» when you've done it. New missions every Monday.</div></div>`+
   M.list.map(i=>{const m=MIS[i],d=M.done[i],f=FAMN[m[2]];return `<div class="win stack" style="gap:6px"><div>${esc(m[1])}</div><div class="row" style="justify-content:space-between;gap:6px;flex-wrap:wrap"><span class="small muted">Reward: +30 XP · +6 confianza with ${f[2]} ${f[1]}</span>${d?`<span class="chip good">✓ Hecho</span>`:`<button class="btn sm gold" data-mi="${i}">Lo hice · I did it</button>`}</div></div>`}).join("");
  body.querySelectorAll("[data-mi]").forEach(b=>b.onclick=()=>{const i=+b.dataset.mi,m=MIS[i];M.done[i]=today();gainXP(30);trust(m[2],6,"misión");save();if(Object.keys(M.done).length===3){gainCash(60);setTimeout(()=>toast("🌎 ¡Todas las misiones de la semana! +$60"),600)}HZlife("mis")})}
/* ---- Emily's weekly challenge ---- */
function lifeEmi(body){const wk=wkKey(today());if(!st.emc||st.emc.wk!==wk)st.emc={wk,ph:st.emc&&st.emc.wk!==wk?[]:(st.emc?st.emc.ph:[]),ok:{},done:0};const E=st.emc;
  if(E.ph.length<5){body.innerHTML=`<div class="win"><b>💌 Reto de Emily</b><div class="small muted">Ask Emily for 5 Spanish phrases she wants you to learn this week. Type them here, practice them, then surprise her.</div></div>
    ${[0,1,2,3,4].map(i=>`<input type="text" id="emi${i}" placeholder="Frase ${i+1}" value="${esc(E.ph[i]||"")}" style="width:100%;padding:8px;font-size:16px">`).join("")}<button class="btn gold wide" id="emiSave">Guardar · Save</button>`;
   document.getElementById("emiSave").onclick=()=>{const ph=[0,1,2,3,4].map(i=>(document.getElementById("emi"+i).value||"").trim()).filter(Boolean);if(ph.length<5){toast("Add all 5 phrases first.");E.ph=ph;save();return}E.ph=ph;save();HZlife("emi")};return}
  const n=Object.keys(E.ok).length;
  body.innerHTML=`<div class="win"><b>💌 Reto de Emily · ${n}/5</b><div class="small muted">Listen, repeat out loud, and mark each one when you can say it without looking.</div></div>`+
   E.ph.map((p,i)=>`<div class="win row" style="gap:6px;justify-content:space-between;flex-wrap:wrap"><span style="flex:1;min-width:0">${esc(p)}</span><button class="btn sm" data-es="${i}">🔊</button>${E.ok[i]?`<span class="chip good">✓</span>`:`<button class="btn sm gold" data-eo="${i}">Ya me la sé</button>`}</div>`).join("")+
   (n===5?`<div class="win" style="border-color:#e0457b"><b>¡Sorpréndela!</b> Say all five to Emily today, out of nowhere.${E.done?"":" +50 XP"}</div>`:"")+`<button class="btn sm" id="emiNew">Cambiar frases · New phrases</button>`;
  body.querySelectorAll("[data-es]").forEach(b=>b.onclick=()=>{try{sayES(E.ph[+b.dataset.es])}catch(e){}});
  body.querySelectorAll("[data-eo]").forEach(b=>b.onclick=()=>{E.ok[+b.dataset.eo]=1;albAdd(E.ph[+b.dataset.eo]);if(Object.keys(E.ok).length===5&&!E.done){E.done=1;gainXP(50);try{sfx.rank()}catch(e){}}save();HZlife("emi")});
  document.getElementById("emiNew").onclick=()=>{E.ph=[];E.ok={};save();HZlife("emi")}}
