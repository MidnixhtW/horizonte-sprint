
/* ===== RPG review fixes: gremlins that test grammar, NPCs that remember, the Medellín finale,
   visible gear, perk choices on level-up, and accessibility settings ===== */
(function(){
if(!st.flags)st.flags={lunch:"",taxi:0,lastTaxi:"",scenes:0,said:{}};
if(!st.perks)st.perks={};if(!st.textSize)st.textSize=0;if(!st.timerMode)st.timerMode="normal";

/* ---------- 1. Each gremlin species tests something different ---------- */
const BANKS={
 fa:[["«Embarazada» means…","pregnant",["embarrassed","busy","angry"],"«Embarazada» is pregnant. Embarrassed is «me da pena» or «avergonzado»."],
  ["«Éxito» means…","success",["exit","excited","exact"],"Éxito is success. An exit is «la salida»."],
  ["«Carpeta» means…","folder",["carpet","pet carrier","scarf"],"A carpeta is a folder. A carpet is «la alfombra»."],
  ["«Ropa» means…","clothes",["rope","wardrobe","roof"],"Ropa is clothes. Rope is «la cuerda»."],
  ["«Librería» means…","bookstore",["library","freedom","bookshelf"],"A librería sells books. A library is «la biblioteca»."],
  ["«Realizar» means…","to carry out",["to realize","to relax","to reveal"],"Realizar is to carry out. To realize something is «darse cuenta»."],
  ["«Actual» means…","current",["actual","accurate","active"],"Actual is current. Actually is «en realidad»."],
  ["«Colegio» in Colombia means…","school",["college","colleague","collection"],"Colegio is school. College is «la universidad»."]],
 ti:[["___ eres mi mejor amigo.","Tú",["Tu","Te","Tus"],"«Tú» with a tilde is the pronoun you. «Tu» without it means your."],
  ["Ese regalo es para ___.","mí",["mi","me","yo"],"After a preposition the pronoun is «mí», with a tilde. «Mi» means my."],
  ["¿Quieres ___ café?","más",["mas","mes","mis"],"«Más» with a tilde means more."],
  ["La mamá de Emily ___ en la cocina.","está",["esta","ésta","estas"],"«Está» is the verb (she is). «Esta» means this."],
  ["No ___ dónde vive.","sé",["se","sí","si"],"«Sé» with a tilde is I know. «Se» is a pronoun."],
  ["___ es el papá de Emily.","Él",["El","Le","Lo"],"«Él» with a tilde means he. «El» is the article the."],
  ["¿Me regala un ___ de manzanilla?","té",["te","tú","tu"],"«Té» with a tilde is tea. «Te» is a pronoun."],
  ["___, señora, con mucho gusto.","Sí",["Si","Se","Sé"],"«Sí» with a tilde means yes. «Si» means if."]]};
Object.entries(BANKS).forEach(([k,rows])=>rows.forEach(([q,a,w,why],i)=>{const id="x:"+k+":"+i;if(!IBY[id])IBY[id]={id,lid:"",ch:undefined,kind:"m",q,a,wrong:w,why}}));
const bank=k=>shuffle(BANKS[k].map((_,i)=>IBY["x:"+k+":"+i]));
const byCh=chs=>{const all=ITEMS.filter(it=>chs.includes(it.ch)&&it.kind==="m");const seen=all.filter(it=>st.seen[it.id]);return shuffle(seen.length>=3?seen:all)};
/* twist: what the species does, how it reads to the player */
const TWIST={
 "Chisme":{d:"Chisme spreads gossip: every question you miss comes back later in the fight.",f:b=>{b.requeue=true}},
 "Bug de Red":{d:"Bug de Red lags: answers load one at a time, so think of yours first.",cls:"tw-stagger"},
 "Insomnio":{d:"Insomnio keeps you up: answer within 12 seconds.",f:b=>{b.qtime=b.qtime||12}},
 "Trancón":{d:"Trancón is a traffic jam: slow but tough, with half again the health.",f:b=>{b.foeHP=b.foeMax=Math.round(b.foeMax*1.5)}},
 "Murciélago Mañana":{d:"Murciélago Mañana flies through time: past-tense questions.",chs:[7,14,15]},
 "Falso Amigo":{d:"Falso Amigo lies: watch for words that look English but aren't.",bank:"fa"},
 "Excusa":{d:"Excusa always has a reason: present-tense questions.",chs:[8,9,11]},
 "La Duda":{d:"La Duda can't decide: ser or estar?",chs:[1,24]},
 "Neblina":{d:"Neblina brings fog: the choices stay hidden until you've said your answer in your head.",cls:"tw-fog"},
 "Duende Spanglish":{d:"Duende Spanglish mixes languages: Colombian slang questions.",chs:[12]},
 "Tilde Perdida":{d:"Tilde Perdida steals accents: one little mark changes the meaning.",bank:"ti"},
 "Hidra del Subjuntivo":{d:"Hidra del Subjuntivo: subjunctive questions, and every miss comes back.",chs:[17,18],f:b=>{b.requeue=true}}};
const _startBattle=startBattle;
startBattle=function(cfg){_startBattle(cfg);const b=battle;if(!b||b.mode!=="wild"||b.ig||!b.foe)return;
  const T=TWIST[SPECIES[b.foe.sp]&&SPECIES[b.foe.sp].n];if(!T)return;b.twist=T;
  let extra=[];if(T.bank)extra=bank(T.bank).slice(0,2);else if(T.chs)extra=byCh(T.chs).slice(0,2);
  extra.forEach((it,j)=>{b.items.push(it);b.queue.splice(Math.min(b.queue.length,1+j*2),0,makeQ(it,true))});
  if(T.f)T.f(b);if(T.d)setTimeout(()=>toast(T.d),300);renderBattle()};
/* show the twist above the question, and apply fog or staggered answers */
const style=document.createElement("style");style.textContent=`.twist-note{font:600 13px var(--f-head);color:var(--gold);padding:6px 10px;border-radius:10px;background:rgba(242,183,47,.12);border:1px solid rgba(242,183,47,.3)}
.tw-stagger .opt{animation:twIn .35s ease-out both}.tw-stagger .opt:nth-child(2){animation-delay:.5s}.tw-stagger .opt:nth-child(3){animation-delay:1s}.tw-stagger .opt:nth-child(4){animation-delay:1.5s}
@keyframes twIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){.tw-stagger .opt{animation:none}}
body.ts1 #view,body.ts1 #dlg{zoom:1.12}body.ts2 #view,body.ts2 #dlg{zoom:1.25}`;document.head.appendChild(style);
new MutationObserver(()=>{const b=battle;if(!b||!b.active||!b.twist)return;const slab=view.querySelector(".slab");if(!slab||view.querySelector(".twist-note"))return;
  slab.insertAdjacentHTML("beforebegin",`<div class="twist-note">${esc(b.twist.d)}</div>`);const opts=view.querySelector(".opts");if(!opts||b.phase!=="q")return;
  if(b.twist.cls==="tw-stagger")opts.classList.add("tw-stagger");
  if(b.twist.cls==="tw-fog"&&view.querySelector(".opts button.opt")&&!view.querySelector("#fogShow")){opts.style.visibility="hidden";opts.insertAdjacentHTML("beforebegin",`<button type="button" class="btn wide" id="fogShow">Clear the fog</button>`);const f=view.querySelector("#fogShow");f.onclick=()=>{opts.style.visibility="";f.remove()}}
}).observe(view,{childList:true,subtree:true});

/* ---------- 2. NPCs remember what you did ---------- */
const _ss=window.startScene;
window.startScene=function(key,extra){const S=SCN[key];if(S&&!S._mem){const d=S.done;S.done=function(r,n){
    if(key==="parents")st.flags.lunch=r===n?"perfect":"ok";if(key==="taxi"&&r===n){st.flags.taxi++;st.flags.lastTaxi=(S.title||"").replace(/^Rumbo a /,"")}if(key.startsWith("b_"))st.flags.scenes++;return d.call(this,r,n)};S._mem=1}
  return _ss(key,extra)};
const rep=k=>(st.rep&&st.rep[k])!=null?st.rep[k]:50;
const MEMORY={
 boone:()=>st.flags.lunch==="perfect"?"Mi mamá no para de hablar de ti. ¡Le encantaste!":st.flags.lunch==="ok"?"Mi papá dice que vas mejorando. ¡Ánimo, amor!":st.flags.scenes>=5?"Te escuché hablando con todo el barrio. ¡Qué orgullo!":"",
 ruiz:()=>rep("int")>=70?"Me contaron que usted es un hombre honesto. Eso vale más que el oro.":rep("int")<=30?"Hijo, la honestidad abre puertas. Piénselo.":"",
 marsh:()=>rep("int")>=70?"¡Usted sí es honrado, mijo! Aquí siempre tiene crédito.":rep("int")<=30?"Mmm… cuente bien el cambio, mijo.":"",
 rivera:()=>rep("wing")>=70?"¡Vos sí sos buen parcero! Siempre estás pendiente.":rep("wing")<=30?"Ey, parce, ¿y vos dónde andabas? Te perdiste.":"",
 okafor:()=>rep("lead")>=70?"Se le nota el liderazgo, mijo. La gente lo sigue.":"",
 bell:()=>st.flags.scenes>=5?"Ya habla como un paisa, mijo. ¡Dios me lo bendiga!":"",
 hayes:()=>st.day.heal>0?"Vi que hoy curó heridas. Así se hace.":"",
 rollins:()=>st.flags.taxi>=3&&st.flags.lastTaxi?"¡Mi cliente favorito! ¿Otra vez para "+st.flags.lastTaxi+"?":""};
let MEMQ=null;
const _dialog=dialog;
dialog=function(lines,cb){if(MEMQ&&lines&&lines[0]&&lines[0].who===MEMQ.who)lines=[MEMQ,...lines];MEMQ=null;return _dialog(lines,cb)};
const _talkTo=talkTo;
talkTo=function(n){const said=st.flags.said||(st.flags.said={});const f=n&&MEMORY[n.id];const line=f&&said[n.id]!==today()?f():"";
  if(line){said[n.id]=today();save();if(n.id==="rollins"){_dialog([{who:n.n,t:line}],()=>_talkTo(n));return}MEMQ={who:n.n,t:line}}
  if(n&&n.id==="boone"&&finaleOpen()&&!st.finaleDone){MEMQ=null;_dialog([{who:"Emily",t:"¡Amor, llegó el día! Tenemos los pasajes para Medellín. ¿Listo para conocer a toda la familia?"}],startFinale);return}
  return _talkTo(n)};

/* ---------- 3. The Medellín finale ---------- */
const R=(who,say,en,ok,wrong,why)=>({who,say,en,ok,wrong,why});
SCN.f_air={theme:"airport",title:"Aeropuerto José María Córdova",pick:3,ordered:true,rounds:[
 R("Migración","Buenas tardes. ¿Cuál es el motivo de su viaje?","Good afternoon. What's the purpose of your trip?","Vengo a visitar a la familia de mi novia.",[["Vengo a visitar la familia de mi novia.","People you visit take the personal «a»: visitar a la familia."],["Vengo por visitar a la familia de mi novia.","Purpose after venir uses «a», not «por»."],["Vengo a visitando a la familia de mi novia.","After «vengo a» use the infinitive: visitar."]],"Venir a + infinitive, with the personal «a» before people."),
 R("Migración","¿Cuánto tiempo se va a quedar?","How long will you stay?","Me voy a quedar dos semanas.",[["Me voy a quedarme dos semanas.","Use the pronoun once: me voy a quedar, or voy a quedarme."],["Voy a quedar dos semanas.","To stay somewhere is quedarse: me voy a quedar."],["Me voy a quedar dos semana.","Two weeks is plural: semanas."]],"Quedarse with one pronoun, placed before «voy» or attached to «quedar»."),
 R("Migración","¿Y dónde se va a hospedar?","And where will you be staying?","En la casa de mis suegros, en Laureles.",[["En la casa de mis suegros, a Laureles.","Location takes «en»."],["Por la casa de mis suegros, en Laureles.","«Por» means around. You're staying in the house: en."],["En el casa de mis suegros, en Laureles.","Casa is feminine: la casa."]],"En for where you stay.")]};
SCN.f_taxi={theme:"taxi",title:"Taxi a Laureles",pick:3,ordered:true,rounds:[
 R("El taxista","¿Para dónde lo llevo, mi amigo?","Where can I take you, my friend?","A Laureles, por favor. Aquí tiene la dirección.",[["A Laureles, por favor. Aquí tienes la dirección.","Use usted with a taxi driver: aquí tiene."],["En Laureles, por favor. Aquí tiene la dirección.","A destination takes «a»."],["Lléveme por Laureles, por favor.","«Por» means through. You want to go to Laureles: a."]],"«A» for the destination, usted with the driver."),
 R("El taxista","¿Primera vez en Medellín?","First time in Medellín?","Sí, es mi primera vez. ¡Qué ciudad tan bonita!",[["Sí, es mi primero vez. ¡Qué ciudad tan bonita!","Vez is feminine: primera vez."],["Sí, estoy mi primera vez. ¡Qué ciudad tan bonita!","It's «es mi primera vez»."],["Sí, es mi primera vez. ¡Qué ciudad tan bonito!","Ciudad is feminine: bonita."]],"Agreement: primera vez, ciudad bonita."),
 R("El taxista","Ya llegamos. Son ochenta mil pesos.","We're here. That's eighty thousand pesos.","Listo, aquí tiene. Quédese con el cambio.",[["Listo, aquí tiene. Quédate con el cambio.","With usted the command is «quédese»."],["Listo, aquí tiene. Quédase con el cambio.","The usted command is «quédese»."],["Listo, aquí tiene. Quede con el cambio.","Keep the reflexive pronoun: quédese."]],"Usted commands: quédese con el cambio.")]};
SCN.f_dinner={theme:"family",title:"La cena familiar",pick:3,ordered:true,rounds:[
 R("Tía Tachi","¡Por fin lo conocemos! Emily nos ha contado todo.","We finally meet you! Emily has told us everything.","¡Qué alegría conocerlos! Me han hablado mucho de ustedes.",[["¡Qué alegría conoceros! Me han hablado mucho de ustedes.","«Conoceros» is Spain's vosotros. In Colombia: conocerlos."],["¡Qué alegre conocerlos! Me han hablado mucho de ustedes.","The phrase uses the noun: ¡qué alegría!"],["¡Qué alegría conocerlos! Me han hablado mucho de vosotros.","Colombia uses ustedes, not vosotros."]],"Ustedes and «conocerlos» for the whole family."),
 R("El papá de Emily","¡Un brindis por los novios!","A toast to the couple!","¡Salud! Gracias por recibirme como uno más de la familia.",[["¡Salud! Gracias para recibirme como uno más de la familia.","Thanks for something uses «por»."],["¡Salud! Gracias por me recibir como uno más de la familia.","The pronoun attaches to the infinitive: recibirme."],["¡Salud! Gracias por recibirme como uno más del familia.","Familia is feminine: de la familia."]],"Gracias por + infinitive with the pronoun attached."),
 R("Doña Rina","¿Y cuándo es la boda, pues?","So when's the wedding?","Si Dios quiere, el próximo año. ¡Ya están todos invitados!",[["Si Dios quiera, el próximo año. ¡Ya están todos invitados!","After «si» use the present indicative: quiere."],["Si Dios quiere, el próximo año. ¡Ya están todo invitados!","Everyone, plural: todos."],["Si Dios quiere, el próximo año. ¡Ya son todos invitados!","Being invited is a state here: están invitados."]],"«Si Dios quiere», and estar for the state of being invited.")]};
["f_air","f_taxi","f_dinner"].forEach(k=>{SCN[k].done=function(r,n){gainXP(15*r);return r===n?"Perfect.":"Close enough. Emily squeezes your hand."}});
const bestExam=()=>Math.max(0,...(st.boards||[]).map(x=>x.s||x.score||x.pct||0));
window.finaleOpen=()=>bestExam()>=90||dayDiff(today(),TEST)<=0;
function startFinale(){startScene("f_air",{after:()=>startScene("f_taxi",{after:()=>startScene("f_dinner",{after:renderEnding,afterLabel:"Continue"}),afterLabel:"Continue"}),afterLabel:"Take a taxi"})}
function renderEnding(){st.finaleDone=today();save();confetti();sfx.win();const strong=Object.values(st.mem||{}).filter(m=>m.h>=7).length,r=RANKS[rankIdx(st.xp)];
  openScreen(()=>{view.innerHTML=`<div class="stack" style="text-align:center"><canvas class="scene-art" data-theme="travel" width="560" height="176"></canvas>
   <h1 class="pix" style="font-size:20px;color:var(--gold)">Bienvenido a la familia</h1>
   <p style="margin:0">You got through the airport, the taxi and dinner with the whole family, all in Spanish.</p>
   <div class="win" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"><div><div class="lbl">Rank</div><div class="pix">${esc(r.n)}</div></div><div><div class="lbl">Long-term words</div><div class="pix">${strong}</div></div><div><div class="lbl">Conversations</div><div class="pix">${st.flags.scenes}</div></div></div>
   <p class="muted small" style="margin:0">The barrio is still here. Keep your words fresh in the Clinic and the potrero.</p><button class="btn gold wide" data-back>Keep practicing</button></div>`;if(window.paintScenes)paintScenes();wireBack()})}
let finaleToldDay="";
setInterval(()=>{if(finaleOpen()&&!st.finaleDone&&finaleToldDay!==today()&&mode==="world"){finaleToldDay=today();toast("Emily has news about Medellín. Go talk to her.")}},5000);

/* ---------- 4a. Equipped gear shows on your character ---------- */
const _drawPlayer=drawPlayer;
drawPlayer=function(px,py,s,dir,frame){_drawPlayer(px,py,s,dir,frame);if(!HD()||!st.gear||!st.gear.eq)return;const eq=st.gear.eq,g=k=>GEAR[k];
  const X=v=>px+v*s,Y=v=>py+v*s,col=k=>RARITY(g(k).price)[1];
  cx.save();
  if(eq.armor&&g(eq.armor)){cx.fillStyle=col(eq.armor);cx.globalAlpha=.85;cx.beginPath();cx.roundRect(X(4.7),Y(8.9),1.7*s,3.6*s,.6*s);cx.roundRect(X(9.6),Y(8.9),1.7*s,3.6*s,.6*s);cx.fill();cx.globalAlpha=1}
  if(eq.charm&&g(eq.charm)&&dir!=="up"){cx.fillStyle=col(eq.charm);cx.beginPath();cx.arc(X(8),Y(9.7),.75*s,0,7);cx.fill();cx.fillStyle="rgba(255,255,255,.7)";cx.beginPath();cx.arc(X(7.8),Y(9.5),.25*s,0,7);cx.fill()}
  if(eq.weapon&&g(eq.weapon)){const hx=dir==="left"?3.4:12.4;cx.translate(X(hx),Y(11.6));cx.rotate(dir==="left"?.5:-.5);cx.fillStyle="#3a3a42";cx.fillRect(-.35*s,-.2*s,.7*s,2.6*s);cx.fillStyle=col(eq.weapon);cx.fillRect(-.55*s,-2.6*s,1.1*s,2.5*s)}
  cx.restore()};

/* ---------- 4b. Each level up: choose one of two perks ---------- */
const PERKS={xp:{n:"Estudioso",d:"+3% XP",fx:{xp:.03}},cash:{n:"Ahorrador",d:"+4% pesos",fx:{cash:.04}},atk:{n:"Lengua afilada",d:"+4% strike damage",fx:{atk:.04}},
 def:{n:"Paciencia",d:"Take 1 less damage per hit",fx:{def:1}},crit:{n:"Buen acento",d:"A slightly wider critical zone",fx:{crit:.01}},time:{n:"Calma",d:"+1 second on timed questions",fx:{time:1}},cap:{n:"Buen ojo",d:"+4% gremlin capture chance",fx:{cap:.04}}};
const _fx=fx;
fx=function(){const o=_fx.apply(this,arguments);Object.entries(st.perks||{}).forEach(([k,n])=>{const P=PERKS[k];if(P)Object.entries(P.fx).forEach(([f,v])=>{o[f]=(o[f]||0)+v*n})});return o};
if(st.perkPending==null)st.perkPending=0;
let lv0=level(st.xp);
const _gainXP=gainXP;
gainXP=function(n){_gainXP(n);const lv=level(st.xp);if(lv>lv0){st.perkPending+=lv-lv0;lv0=lv;save();setTimeout(offerPerk,2600)}};
function offerPerk(){if(!st.perkPending||document.getElementById("perkov"))return;if(document.querySelector(".overlay")){setTimeout(offerPerk,1500);return}
  const two=shuffle(Object.keys(PERKS)).slice(0,2),d=document.createElement("div");d.className="overlay";d.id="perkov";
  d.innerHTML=`<div class="win stack" style="max-width:360px;text-align:center"><div class="lbl">Level ${level(st.xp)}</div><h2 class="pix" style="font-size:15px">Choose a perk</h2>
   ${two.map(k=>`<button class="btn wide" data-perk="${k}"><b>${esc(PERKS[k].n)}</b><br><span class="small">${esc(PERKS[k].d)}${st.perks[k]?" (you have "+st.perks[k]+")":""}</span></button>`).join("")}</div>`;
  document.body.appendChild(d);d.querySelectorAll("[data-perk]").forEach(b=>b.onclick=()=>{const k=b.dataset.perk;st.perks[k]=(st.perks[k]||0)+1;st.perkPending--;save();d.remove();sfx.rank();toast("Perk: "+PERKS[k].n+". "+PERKS[k].d+".");if(st.perkPending)setTimeout(offerPerk,400)});d.querySelector("button").focus()}
setTimeout(offerPerk,4000);

/* ---------- 5. Settings: art style, text size, battle timer ---------- */
const applyText=()=>{document.body.classList.toggle("ts1",st.textSize===1);document.body.classList.toggle("ts2",st.textSize===2)};applyText();
const _sb2=startBattle;
startBattle=function(cfg){_sb2(cfg);const b=battle;if(!b)return;if(st.timerMode==="relaxed"&&b.qtime)b.qtime=Math.round(b.qtime*1.5);if(st.timerMode==="off")b.qtime=0};
const TS=["Normal","Large","Larger"],TM={normal:"Normal",relaxed:"Relaxed",off:"Off"};
const _renderMenu=renderMenu;
renderMenu=function(){_renderMenu.apply(this,arguments);const lb=$("#lookBtn");if(!lb)return;const item=lb.closest(".item");
  item.insertAdjacentHTML("afterend",`<div class="item"><div><span>Text size</span><div class="small muted">Makes menus, questions and dialogue bigger.</div></div><button class="btn sm" id="tsBtn">${TS[st.textSize]}</button></div>
   <div class="item"><div><span>Battle timer</span><div class="small muted">Relaxed gives 50% more time. Off removes the timer from every battle.</div></div><button class="btn sm" id="tmBtn">${TM[st.timerMode]}</button></div>`);
  $("#tsBtn").onclick=()=>{st.textSize=(st.textSize+1)%3;applyText();save();renderMenu()};
  $("#tmBtn").onclick=()=>{st.timerMode=st.timerMode==="normal"?"relaxed":st.timerMode==="relaxed"?"off":"normal";save();renderMenu()}};
})();

