
/* ---------- 10. Dilo tú: build the sentence yourself ----------
   From A2 up, a scene you've already been taught comes back as sentence building: you see what they say, then put your answer
   together from word tiles with the controller. Two extra tiles come from the classic mistakes, so you have to notice the difference. */
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function distractors(r){const ok=r.ok.split(" ");const out=[];(r.wrong||[]).forEach(w=>{const ws=(w[0]||"").split(" ");const left=ok.slice();ws.forEach(x=>{const i=left.indexOf(x);if(i>=0)left.splice(i,1);else if(out.length<2&&!out.includes(x))out.push(x)})});return out}
let DT=null;
function diloTu(key){const S=SCN[key];const rs=S.ordered?S.rounds.slice(0,S.pick||S.rounds.length):shuf(S.rounds).slice(0,S.pick||S.rounds.length);
  DT={key,S,rs,i:0,right:0,built:[],tiles:[]};dtRound();openScreen(dtRender)}
function dtRound(){const r=DT.rs[DT.i];DT.built=[];DT.tiles=shuf([...r.ok.split(" "),...distractors(r)]).map((w,i)=>({w,i,used:false}));DT.checked=null}
function dtRender(){const r=DT.rs[DT.i];
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Dilo tú · ${esc(DT.S.title||"")}</h1>${backBtn("Leave")}</div>
   <div class="small muted">Say it yourself: build your answer from the tiles. ${DT.i+1} of ${DT.rs.length}.</div>
   <div class="win stack" style="gap:4px"><div class="small muted">${esc(r.who||"")}:</div><div>«${esc(r.say)}»</div><div class="small muted hz-en">${esc(r.en||"")}</div><button class="btn sm" id="dtSay" style="align-self:flex-start">🔊 Escuchar</button></div>
   <div class="win" style="min-height:54px;display:flex;flex-wrap:wrap;gap:6px;align-items:center" aria-label="Your sentence">${DT.built.length?DT.built.map(t=>`<span class="chip" style="font-size:15px">${esc(t.w)}</span>`).join(""):`<span class="small muted">Tu respuesta aparece aquí · Your answer shows here</span>`}</div>
   ${DT.checked?`<div class="win stack" style="gap:4px;border-color:${DT.checked.ok?"var(--good)":"var(--bad)"}"><b>${DT.checked.ok?"¡Eso es!":"Casi."}</b>${DT.checked.ok?"":`<div>${esc(r.ok)}</div>`}${r.why?`<div class="small" style="color:var(--gold)">${esc(r.why)}</div>`:""}</div>
    <button class="btn gold wide" id="dtNext">${DT.i+1<DT.rs.length?"Siguiente · Next":"Terminar · Finish"}</button>`
   :`<div style="display:flex;flex-wrap:wrap;gap:8px">${DT.tiles.map(t=>`<button class="btn" data-tile="${t.i}" ${t.used?"disabled":""} style="font-size:15px">${esc(t.w)}</button>`).join("")}</div>
    <div class="row" style="gap:8px"><button class="btn" id="dtUndo" ${DT.built.length?"":"disabled"}>⌫ Borrar</button><button class="btn gold" id="dtCheck" ${DT.built.length?"":"disabled"} style="flex:1">Comprobar · Check</button></div>`}</div>`;
  wireBack();document.getElementById("dtSay").onclick=()=>sayES(r.say);
  view.querySelectorAll("[data-tile]").forEach(b=>b.onclick=()=>{const t=DT.tiles[+b.dataset.tile];t.used=true;DT.built.push(t);dtRender()});
  const u=document.getElementById("dtUndo");if(u)u.onclick=()=>{const t=DT.built.pop();if(t)t.used=false;dtRender()};
  const c=document.getElementById("dtCheck");if(c)c.onclick=()=>{const ok=DT.built.map(t=>t.w).join(" ")===r.ok;DT.checked={ok};if(ok){DT.right++;sayES(r.ok)}dtRender()};
  const n=document.getElementById("dtNext");if(n)n.onclick=()=>{DT.i++;if(DT.i<DT.rs.length){dtRound();dtRender()}else dtDone()}}
function dtDone(){let msg="";try{msg=DT.S.done?DT.S.done(DT.right,DT.rs.length)||"":""}catch(e){}
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">${DT.right}/${DT.rs.length} dicho por ti</h1><div class="win">${esc(msg)}</div>
   <div class="small muted">You built ${DT.right} of ${DT.rs.length} answers yourself. Building beats picking: it's what you'll do at the family table.</div>
   <button class="btn gold wide" id="dtAgain">Otra vez · Again</button><button class="btn wide" id="dtBack">Volver · Back to the barrio</button></div>`;
  document.getElementById("dtAgain").onclick=()=>diloTu(DT.key);document.getElementById("dtBack").onclick=()=>{if(typeof toWorld==="function")toWorld();else renderMenu()}}
const _ssD=startScene;
startScene=function(key){const S=window.SCN&&SCN[key];
  if(!window._hzMCQ&&S&&st.prog&&st.prog.taught[key]&&curFL()>=2&&S.rounds&&S.rounds.length&&S.rounds[0].ok&&S.rounds[0].say){diloTu(key);return true}
  window._hzMCQ=false;return _ssD.apply(this,arguments)};

/* ---------- 11. Growth: the helpers come off as your Spanish grows ----------
   A1: longer timers, softer hits, English under everything, and people walk you through new scenes.
   A2: a little less time and help; new scenes show the tip but not the answer.  B1: people just talk to you.
   B2 and up: English hides until you ask "¿Qué dijo?", speech is closer to real speed, and at C1 the timers are tighter. */
const LVFX={1:{time:5,def:2},2:{time:3,def:1},3:{},4:{},5:{time:-2}};
const _fxG=fx;fx=function(){const o=_fxG.apply(this,arguments);const f=LVFX[curFL()]||{};Object.entries(f).forEach(([a,v])=>o[a]=(o[a]||0)+v);return o};
const ENSET=new Set();Object.values(SCN).forEach(S=>(S.rounds||[]).forEach(r=>{if(r.en)ENSET.add(r.en.trim())}));
document.head.insertAdjacentHTML("beforeend",`<style>body.hz-noen .hz-gl,body.hz-noen .hz-en{display:none!important}body.hz-noen.hz-showen .hz-gl,body.hz-noen.hz-showen .hz-en{display:revert!important}</style>`);
function enMode(){const m=st.prog.en||"auto";return m==="on"?false:m==="off"?true:curFL()>=4}
function tagEnglish(){document.body.classList.toggle("hz-noen",enMode());
  view.querySelectorAll(".small.muted:not(.hz-en)").forEach(e=>{if(ENSET.has(e.textContent.trim()))e.classList.add("hz-en")});
  if(enMode()&&view.querySelector(".hz-en")&&!document.getElementById("whatSaid")){const h=view.querySelector(".hz-en");h.insertAdjacentHTML("afterend",`<button class="btn sm" id="whatSaid" style="align-self:flex-start">¿Qué dijo? · Show English</button>`);
    document.getElementById("whatSaid").onclick=e=>{document.body.classList.add("hz-showen");e.currentTarget.remove()}}}
new MutationObserver(()=>{document.body.classList.remove("hz-showen");try{tagEnglish()}catch(e){}}).observe(document.getElementById("view")||document.body,{childList:true});
const RATE={1:.8,2:.88,3:.95,4:1,5:1.05};
sayES=function(t){try{if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="es-CO";u.rate=RATE[curFL()]||.95;
  const vs=speechSynthesis.getVoices();const v=vs.find(v=>/es[-_]CO/i.test(v.lang))||vs.find(v=>/es[-_](419|MX|US)/i.test(v.lang))||vs.find(v=>/^es/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}};
if(typeof say==="function")say=sayES;window.sayES=sayES;
const _rmG=renderMenu;
renderMenu=function(){_rmG.apply(this,arguments);const ex=document.getElementById("exitBtn");const item=ex&&ex.closest(".item");if(!item||document.getElementById("enBtn"))return;
  const lab=()=>({auto:"Auto (hides at B2)",on:"Always on",off:"Off"})[st.prog.en||"auto"];
  item.insertAdjacentHTML("beforebegin",`<div class="item"><div><span>Ayuda en inglés</span><div class="small muted">English help under Spanish lines.</div></div><button class="btn sm" id="enBtn">${lab()}</button></div>`);
  document.getElementById("enBtn").onclick=e=>{const o=["auto","on","off"];st.prog.en=o[(o.indexOf(st.prog.en||"auto")+1)%3];save();e.currentTarget.textContent=lab();tagEnglish()}};

/* ---------- 12. Seasons and festivals in Cartagena ----------
   Dry season (verano, December to April) and rainy season (invierno, May to November) follow the real calendar. Rainy days bring
   an aguacero over the map and +10% XP for studying; breezy dry days pay +$2 per right answer. Festivals arrive on their real dates,
   each with a short scene and a goal that earns an outfit or relic. Pascha follows the Orthodox calendar and Semana Santa the
   Western one, so in some years you get both. */
const DAYMS=864e5,dkey=d=>d.toISOString().slice(0,10);
function wEaster(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
function oEaster(y){const a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,mo=Math.floor((d+e+114)/31),da=((d+e+114)%31)+1;const j=new Date(y,mo-1,da);j.setDate(j.getDate()+13);return j}
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
LOOKS.velitas={n:"Guayabera de Velitas",t:"uni",price:0,d:"White linen with candle gold. Noche de Velitas gift."};UNI.velitas={s:"#F4F1E8",p:"#C2A878",d:"#E8B923"};
LOOKS.novena={n:"Suéter de novena",t:"uni",price:0,d:"Red and green for the nine nights. Novena gift."};UNI.novena={s:"#B22234",p:"#1E2A4A",d:"#2E8B57"};
LOOKS.pascua={n:"Camisa blanca de fiesta",t:"uni",price:0,d:"Crisp white for the feast. Semana Santa gift."};UNI.pascua={s:"#FFFFFF",p:"#2a3040",d:"#C8102E"};
RELICS.huevo={n:"Huevo rojo de Pascha",en:"Red Pascha egg",d:"Your first right answer in every battle heals 10 HP.",how:"A gift during Pascha."};
const RW=(t,k)=>({t,k});
const EVR=(who,say,en,ok,wrong,why)=>({who,say,en,ok,wrong,why});
function eventsFor(y){const we=wEaster(y),oe=oEaster(y),ash=addD(we,-46);return[
 {id:"indep",es:"Fiestas de la Independencia",en:"Independence festival",a:new Date(y,10,1),b:new Date(y,10,15),rw:RW("look","tanboonie"),rounds:[
  EVR("Vecina del barrio","¡Llegaron las fiestas de noviembre! ¿Vas a ver el desfile?","The November festival is here! Are you going to see the parade?","¡Claro! ¿A qué hora empieza el desfile?",[["¡Claro! ¿A qué hora empiezan el desfile?","One parade: empieza."],["¡Claro! ¿Qué hora empieza el desfile?","At what time: ¿a qué hora…?"],["¡Claro! ¿A qué hora empieza la desfile?","Desfile is masculine: el desfile."]],"Cartagena celebrates its independence of November 11, 1811 with parades and music."),
  EVR("Vecina del barrio","Ponte algo con los colores de Cartagena: rojo, amarillo y verde.","Wear something in Cartagena's colors: red, yellow and green.","Listo, me pongo la camiseta amarilla.",[["Listo, me pone la camiseta amarilla.","You put it on: me pongo."],["Listo, me pongo la camiseta amarillo.","Camiseta is feminine: amarilla."],["Listo, me pongo el camiseta amarilla.","Camiseta is feminine: la camiseta."]],"Ponerse = to put on clothes: me pongo, te pones.")]},
 {id:"velitas",es:"Noche de Velitas",en:"Night of the Little Candles",a:new Date(y,11,7),b:new Date(y,11,8),rw:RW("look","velitas"),rounds:[
  EVR("Doña Rina","Esta noche prendemos las velitas. ¿Nos acompañas?","Tonight we light the little candles. Will you join us?","Sí, señora. ¿Dónde pongo las velas?",[["Sí, señora. ¿Dónde pongo los velas?","Vela is feminine: las velas."],["Sí, señora. ¿Dónde pone las velas?","You're asking where you put them: pongo."],["Sí, señora. ¿Dónde pongo las velitos?","Velita is feminine: velitas."]],"The Noche de Velitas on December 7 opens the Christmas season in Colombia."),
  EVR("Doña Rina","En el andén, en fila, frente a la casa.","On the sidewalk, in a row, in front of the house.","Perfecto. Las pongo frente a la casa.",[["Perfecto. Los pongo frente a la casa.","Velas is feminine: las pongo."],["Perfecto. Las pongo frente de la casa.","In front of: frente a."],["Perfecto. Las pongo en frente la casa.","Use frente a, or enfrente de."]],"Object pronoun before the verb: las pongo.")]},
 {id:"novena",es:"Novena de Aguinaldos",en:"Christmas novena",a:new Date(y,11,16),b:new Date(y,11,24),rw:RW("look","novena"),rounds:[
  EVR("Fredo","Hoy rezamos la novena en la casa de Tía Tachi. Después hay natilla y buñuelos.","Today we pray the novena at Aunt Tachi's house. Afterwards there's natilla and buñuelos.","¡Qué rico! ¿Llevo algo?",[["¡Qué rica! ¿Llevo algo?","¡Qué rico! is the fixed phrase for tasty food."],["¡Qué rico! ¿Llevé algo?","You're asking about now: llevo."],["¡Qué rico! ¿Lleva algo?","You're asking about yourself: llevo."]],"«¿Llevo algo?» = Should I bring something? Always ask."),
  EVR("Fredo","Lleva las maracas. ¡Cantamos villancicos después de rezar!","Bring the maracas. We sing carols after praying!","Dale, yo llevo las maracas.",[["Dale, yo llevo los maracas.","Maraca is feminine: las maracas."],["Dale, yo lleva las maracas.","I bring: llevo."],["Dale, yo llevo las maraca.","More than one: maracas."]],"«Dale» = OK, sure. You'll hear it everywhere.")]},
 {id:"navidad",es:"Navidad y Año Nuevo",en:"Christmas and New Year",a:new Date(y,11,25),b:new Date(y+1,0,6),rw:RW("look","party"),rounds:[
  EVR("Don Baye","¡Feliz Navidad, mijo! ¿Cómo la pasaste?","Merry Christmas, son! How was it?","¡Feliz Navidad! La pasé muy bien con ustedes.",[["¡Feliz Navidad! Lo pasé muy bien con ustedes.","The phrase is pasarla bien: la pasé."],["¡Feliz Navidad! La pasé muy bien con vosotros.","Colombia uses ustedes, never vosotros."],["¡Feliz Navidad! La pasaba muy bien con ustedes.","One finished event: pasé."]],"«¿Cómo la pasaste?» = How was it? Answer with la pasé."),
  EVR("Don Baye","En Año Nuevo comemos doce uvas, una por cada deseo.","On New Year's we eat twelve grapes, one for each wish.","Entonces voy a pedir doce deseos.",[["Entonces voy pedir doce deseos.","Ir a + infinitive: voy a pedir."],["Entonces voy a pedir doce deseo.","Twelve of them: deseos."],["Entonces voy a pido doce deseos.","After voy a: the infinitive, pedir."]],"Ir a + infinitive talks about plans.")]},
 {id:"carnaval",es:"Carnaval de Barranquilla",en:"Barranquilla Carnival",a:addD(ash,-4),b:addD(ash,-1),rw:RW("look","ghillie"),rounds:[
  EVR("Tío del barrio","¡Quien lo vive es quien lo goza! ¿Vamos pa'l Carnaval de Barranquilla?","Those who live it are the ones who enjoy it! Shall we go to the Barranquilla Carnival?","¡De una! ¿Nos vamos en bus?",[["¡De uno! ¿Nos vamos en bus?","The slang is fixed: ¡de una!"],["¡De una! ¿Nos vamos por bus?","By bus: en bus."],["¡De una! ¿Nos vemos en bus?","Going somewhere: nos vamos."]],"«Quien lo vive es quien lo goza» is the Carnival's motto."),
  EVR("Tío del barrio","Llévate ropa vieja. ¡Te van a echar maicena!","Bring old clothes. They're going to throw cornstarch at you!","Jaja, gracias por avisarme.",[["Jaja, gracias para avisarme.","Thanks for something: por."],["Jaja, gracias por avisándome.","After por: the infinitive, avisarme."],["Jaja, gracias por me avisar.","The pronoun attaches: avisarme."]],"Maicena fights are part of Carnival.")]},
 {id:"semanasanta",es:"Semana Santa",en:"Holy Week",a:addD(we,-7),b:we,rw:RW("look","pascua"),rounds:[
  EVR("Abuna Charbel","Esta semana es Semana Santa. El domingo celebramos la Resurrección.","This week is Holy Week. On Sunday we celebrate the Resurrection.","¿Puedo acompañar a la familia a la celebración?",[["¿Puedo acompañar la familia a la celebración?","People after acompañar take «a»: a la familia."],["¿Puedo acompaño a la familia a la celebración?","After puedo: the infinitive, acompañar."],["¿Puede acompañar a la familia a la celebración?","Asking about yourself: puedo."]],"Personal «a» before people: acompañar a la familia."),
  EVR("Abuna Charbel","Claro que sí. Aquí siempre eres bienvenido.","Of course. You're always welcome here.","Gracias, abuna. Nos vemos el domingo.",[["Gracias, abuna. Nos vimos el domingo.","Sunday is ahead: nos vemos."],["Gracias, abuna. Nos vemos en el domingo.","Days take el, without en: el domingo."],["Gracias, abuna. Nos vemos el domingos.","One Sunday: el domingo."]],"Days of the week take el without en.")]},
 {id:"pascha",es:"Pascha ortodoxa",en:"Orthodox Pascha",a:addD(oe,-7),b:addD(oe,6),rw:RW("relic","huevo"),rounds:[
  EVR("Padre Nectario","¡Cristo ha resucitado!","Christ is risen!","¡En verdad ha resucitado!",[["¡En verdad ha resucitada!","Cristo is masculine: resucitado."],["¡En verdad he resucitado!","He means I have. Christ has: ha."],["¡En verdad a resucitado!","Ha, from haber, keeps its h."]],"The Paschal greeting, answered the same in every Orthodox church."),
  EVR("Padre Nectario","Después de la liturgia compartimos huevos rojos. ¿Quieres uno?","After the liturgy we share red eggs. Would you like one?","Sí, padre. ¿Por qué son rojos?",[["Sí, padre. ¿Porque son rojos?","Asking why: ¿por qué?, two words with an accent."],["Sí, padre. ¿Por qué son rojas?","Huevos is masculine: rojos."],["Sí, padre. ¿Por qué están rojos?","Color as a trait: son rojos."]],"¿Por qué? asks why. Porque answers because.")]},
 {id:"carmen",es:"Virgen del Carmen",en:"Our Lady of Mount Carmel",a:new Date(y,6,14),b:new Date(y,6,17),rw:RW("relic","carmen"),rounds:[
  EVR("Pescador","Mañana sacamos a la Virgen del Carmen en lancha por la bahía.","Tomorrow we take the Virgen del Carmen out by boat across the bay.","¡Qué bonito! ¿Puedo ir con ustedes?",[["¡Qué bonitos! ¿Puedo ir con ustedes?","The plan is one thing: bonito."],["¡Qué bonito! ¿Puedo ir con vosotros?","Colombia uses ustedes."],["¡Qué bonito! ¿Puedo voy con ustedes?","After puedo: the infinitive, ir."]],"The Virgen del Carmen is patroness of drivers and fishermen in Colombia."),
  EVR("Pescador","Claro. Salimos a las seis de la mañana, no llegues tarde.","Sure. We leave at six in the morning, don't be late.","Tranquilo, llego a las cinco y media.",[["Tranquilo, llegué a las cinco y media.","Tomorrow is ahead: llego."],["Tranquilo, llego a los cinco y media.","Hours are feminine: a las cinco."],["Tranquilo, llego en las cinco y media.","Clock times take «a»."]],"Present tense for a fixed plan: llego a las cinco.")]},
 {id:"claver",es:"Fiesta de San Pedro Claver",en:"Saint Peter Claver's feast",a:new Date(y,8,7),b:new Date(y,8,10),rw:RW("relic","claver"),rounds:[
  EVR("La guía","El nueve de septiembre celebramos a San Pedro Claver, el santo de Cartagena.","On September 9 we celebrate Saint Peter Claver, Cartagena's saint.","¿Qué hacía él aquí en Cartagena?",[["¿Qué hacían él aquí en Cartagena?","One person: hacía."],["¿Que hacía él aquí en Cartagena?","A question needs the accent: ¿qué?"],["¿Qué hacía el aquí en Cartagena?","The pronoun takes an accent: él."]],"Imperfect for what someone used to do: hacía."),
  EVR("La guía","Recibía a los esclavizados en el puerto y los cuidaba.","He met the enslaved at the port and cared for them.","Qué historia tan importante. Gracias por contármela.",[["Qué historia tan importante. Gracias por contármelo.","Historia is feminine: contármela."],["Qué historia tanto importante. Gracias por contármela.","Before an adjective: tan."],["Qué historia tan importante. Gracias por me la contar.","Pronouns attach: contármela."]],"Pronouns attach to infinitives: contármela.")]}]}
function allEvents(){const y=new Date().getFullYear();return[...eventsFor(y-1),...eventsFor(y),...eventsFor(y+1)].map(e=>({...e,b:addD(e.b,1)}))}
const todayD=()=>{const d=new Date();d.setHours(12,0,0,0);return d};
function activeEvent(){const t=todayD();return allEvents().find(e=>t>=e.a&&t<e.b)||null}
function nextEvent(){const t=todayD();return allEvents().filter(e=>e.a>t).sort((a,b)=>a.a-b.a)[0]}
const evKey=e=>e.id+e.a.getFullYear();
function seasonNow(){const m=new Date().getMonth();return m===11||m<=3?{id:"verano",es:"Verano",en:"Dry season",day:"brisa",dayEs:"Brisa",dayEn:"a breezy day: +$2 per right answer"}:{id:"invierno",es:"Invierno",en:"Rainy season",day:"aguacero",dayEs:"Aguacero",dayEn:"a downpour: +10% XP while you study"}}
const special=()=>{const d=new Date(),h=(d.getFullYear()*372+d.getMonth()*31+d.getDate())*2654435761>>>0;return h%3===0};
const _fxS=fx;fx=function(){const o=_fxS.apply(this,arguments);if(special()){if(seasonNow().id==="invierno")o.xp=(o.xp||0)+.1;else o.find=(o.find||0)+2}return o};
if(!st.season)st.season={};
Object.assign(SCN,Object.fromEntries(allEvents().map(e=>["ev_"+e.id,{theme:"plaza",who:"",title:e.es,pick:e.rounds.length,ordered:true,rounds:e.rounds,done(r,n){gainXP(15*r);const k=evKey(activeEvent()||e);const g=st.season[k]=st.season[k]||{ans:0};if(r>=n-1)g.scene=1;save();checkEvent();return r===n?"¡Así se celebra! +"+15*r+" XP.":"Good. Come back and try it again."}}])));
function giveReward(e){const r=e.rw;if(r.t==="look"){if(!st.look.own.includes(r.k))st.look.own.push(r.k);return(LOOKS[r.k]||{}).n||r.k}if(!st.relics.own.includes(r.k))st.relics.own.push(r.k);return RELICS[r.k].n}
function checkEvent(){const e=activeEvent();if(!e)return;const g=st.season[evKey(e)];if(!g||g.done||!g.scene||g.ans<25)return;g.done=1;const name=giveReward(e);save();
  if(typeof dialog==="function")dialog([{who:"Emily",t:`¡Celebraste ${e.es}! You earned: ${name}. Find it in your outfits or the Relicario.`}])}
const _recS=record;record=function(id,ok){const r=_recS.apply(this,arguments);if(ok){const e=activeEvent();if(e){const k=evKey(e);const g=st.season[k]=st.season[k]||{ans:0};g.ans++;if(g.ans===25)checkEvent()}}return r};
const _ansE=answer;answer=function(k){const b=battle;let ok=false;if(b&&b.phase==="q"){const q=b.queue[b.i];ok=k>=0&&!!(q&&q.opts&&q.opts[k]&&q.opts[k].ok)}const r=_ansE.apply(this,arguments);
  if(ok&&b&&relicOn("huevo")&&!b._egg){b._egg=1;st.hp=Math.min(maxHP(),st.hp+10);setTimeout(()=>popText("+10 HP","var(--good)"),150)}return r};
/* rain over the map on aguacero days */
document.head.insertAdjacentHTML("beforeend",`<style>#hzRain{position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(105deg,transparent 46%,rgba(170,200,255,.35) 47%,transparent 48%);background-size:22px 46px;animation:hzrain .45s linear infinite;z-index:3}@keyframes hzrain{to{background-position:-10px 46px}}@media (prefers-reduced-motion: reduce){#hzRain{animation:none;opacity:.5}}</style>`);
function rainTick(){const stg=document.getElementById("stage");if(!stg)return;const want=special()&&seasonNow().id==="invierno"&&typeof mode!=="undefined"&&mode==="world";let r=document.getElementById("hzRain");
  if(want&&!r){if(getComputedStyle(stg).position==="static")stg.style.position="relative";stg.insertAdjacentHTML("beforeend",'<div id="hzRain" aria-hidden="true"></div>')}else if(!want&&r)r.remove()}
setInterval(rainTick,1500);
const fmt=d=>d.toLocaleDateString("es-CO",{day:"numeric",month:"long"});
const _rmS=renderMenu;
renderMenu=function(){_rmS.apply(this,arguments);const p=document.getElementById("pathBox")||document.getElementById("usBox");if(!p||document.getElementById("seasonBox"))return;
  const s=seasonNow(),e=activeEvent(),nx=nextEvent(),g=e?(st.season[evKey(e)]||{ans:0}):null;
  p.insertAdjacentHTML("afterend",`<div class="win stack" id="seasonBox" style="gap:6px"><div class="row" style="justify-content:space-between"><b>Temporada: ${s.es}</b><span class="small muted">${s.en}</span></div>
   <div class="small">${special()?`Hoy: <b>${s.dayEs}</b>, ${s.dayEn}.`:`Hoy: un día normal. Watch for ${s.dayEs.toLowerCase()} days.`}</div>
   ${e?`<div class="win stack" style="gap:4px;border-color:var(--gold)"><div class="row" style="justify-content:space-between"><b>${esc(e.es)}</b><span class="small muted">${esc(e.en)}, until ${fmt(addD(e.b,-1))}</span></div>
     <div class="small">${g.done?"Celebrated. Reward earned.":`Goals: ${g.scene?"✓":"·"} the festival scene · ${Math.min(g.ans,25)}/25 right answers. Reward: ${esc(e.rw.t==="look"?(LOOKS[e.rw.k]||{}).n:RELICS[e.rw.k].n)}.`}</div>
     <button class="btn gold sm" id="evGo">Celebrar · Join in</button></div>`:`<div class="small muted">Próximo: ${esc(nx.es)} (${esc(nx.en)}), ${fmt(nx.a)}.</div>`}</div>`);
  const b=document.getElementById("evGo");if(b)b.onclick=()=>startScene("ev_"+e.id)};
window.HZSEASON={activeEvent,nextEvent,seasonNow,allEvents,special};
