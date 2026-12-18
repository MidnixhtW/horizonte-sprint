/* fx164e1 runtime (s164 «Hubs, daily flow, one score»). One shared scope: every top-level name ends in 164e1; no chance, no timers for the player.
   1  HZflow164: the ONE «Siguiente paso» source. Today's flow: ¿Te acuerdas? → 1 paso (La Campaña, else Tu ruta, after day 30 Las Tierras)
      → Repaso (size comes from the Repaso functions / fx164c, never hard-coded here) → 1 charla con la familia. window.HZstep / window.HZnext
      are the outermost wrappers and ask HZflow164; HUD, ☰ menu, Hoy, El Parche and La Campaña all show HZflow164.label().
   2  HZmenu164: the ☰ menu has one owner. renderMenu's 40+ older wrappers still run (their DOM is kept, hidden, in #o164); this pass then
      lays out 8 doors (Hoy, Mapa, Mis palabras, Mochila, Álbum de Cartagena, La Campaña, Ajustes, Más) and moves the old controls (same ids,
      same handlers) into those panes. New entries: HZmenu164.addEntry(pane,{id,es,en,go,rank}) instead of wrapping renderMenu.
   3  One headline score: Parche rank + FP. The XP «Subiste de nivel» overlay and the second 0-1000 «Puntaje Horizonte» are hidden.
   4  PFE leftovers: The Spire and La Aduana leave the map, the Lock-in plan card leaves Mandados, Operaciones folds into «Mis palabras».
   5  El Parche: one pager at most, advanced tiles open by rank (shown once, locked, with the rank that opens them), letter badges instead of emoji. */
(function(){
"use strict";
if(window.HZ164e1ok)return;
const E164e1=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const td164e1=()=>{try{return today()}catch(_){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}};
const V164e1=()=>document.getElementById("view");
const inScr164e1=()=>{try{return typeof mode!=="undefined"&&mode==="screen"}catch(_){return false}};
const sv164e1=()=>{try{save()}catch(_){}};

/* ================= 1. the daily flow ================= */
const prevStep164e1=window.HZstep,prevNext164e1=window.HZnext;
const camp164e1=()=>{try{return window.HZcampana124&&HZcampana124.today?HZcampana124.today():null}catch(_){return null}};
const OPT164e1={tarjeta:1,minimo:1,mision:1};
function campCounts164e1(){let rep=0,step=0;try{const d=st.p122&&st.p122.campana&&st.p122.campana.days||{};for(const n in d){const s=d[n]&&d[n].st||{};for(const k in s){if(!s[k])continue;if(k==="repaso")rep++;else if(!OPT164e1[k])step++}}}catch(_){}return{rep,step}}
/* s167: the campaign step of day n finished today (the last one), for the ticked «1 paso» label; names as in p122_campana's STEP */
const SN164e1={oido:["Oído y yo","Ear training"],escucha:["Escucha","Listen"],frases:["Frases nuevas","New phrases"],arbol:["Árbol","Conversation tree"],historia:["Tu historia","Your story"],llamada:["Llamada","Phone call"],finale:["El brindis y la despedida","The toast and the goodbye"],gbarrio:["De vuelta en el barrio","Twist: back in the barrio"],gmesa:["La mesa llena","Twist: the full table"],gensayo:["Ensayo para Italia","Twist: rehearsal for Italy"]};
function doneStep164e1(n){try{const s=st.p122.campana.days[n].st||{},t=td164e1();let k=null;for(const x in s)if(s[x]===t&&SN164e1[x])k=x;return k?{k,es:SN164e1[k][0],en:SN164e1[k][1]}:null}catch(_){return null}}
function tzScore164e1(){try{const Z=window.TZdebug&&TZdebug.Z;if(!Z||!Z.intro)return 0;let n=Object.keys(Z.beat||{}).length;for(const k in(Z.ft72||{}))n+=(Z.ft72[k]||[]).length;for(const k in(Z.clr||{}))n+=+Z.clr[k]||0;return n}catch(_){return 0}}
function prog164e1(){const c=campCounts164e1();let rt=0,en=0;try{rt=window.HZroute72?(HZroute72()||{}).done||0:0}catch(_){}try{en=st.e108&&st.e108.done?Object.keys(st.e108.done).length:0}catch(_){}return{rep:c.rep,step:c.step,rt,en,tz:tzScore164e1()}}
function S164e1(){const d=td164e1();let f=st.flow164;if(!f||f.d!==d){f=st.flow164={d,b:prog164e1()};sv164e1()}return f}
function post30164e1(){const T=camp164e1();return !!(T&&T.day>=30&&T.done)}
const famDone164e1=()=>{try{const t=st.fam&&st.fam.talk||{},d=td164e1();return Object.keys(t).some(k=>t[k]===d)}catch(_){return false}};
function famNext164e1(){try{const d=td164e1(),L=[["rina","Rina"],["baye","Baye"],["fredo","Fredo"],["tari","Tari"],["tachi","Tachi"]].filter(([id])=>!(st.fam.talk&&st.fam.talk[id]===d));L.sort((a,b)=>(st.fam[a[0]]||0)-(st.fam[b[0]]||0));return L.length?L[0][1]:""}catch(_){return ""}}
function recState164e1(){try{if(window.HZwb167e&&HZwb167e.todo())return"todo";   /* s167: after 3+ days away the welcome-back «¿Te acuerdas?» runs (fx167e) */
  if(st.in48&&st.in48.ta===td164e1())return"done";const s=window.HZstep72&&HZstep72();if(s&&s.k==="recall")return"todo"}catch(_){}return"none"}
/* Repaso size: fx164c makes it adaptive; ask its functions, never hard-code a number here */
function repSize164e1(){try{for(const f of[window.HZrepasoSize164,window.HZrepasoSize164c,window.HZrepSize164]){if(typeof f==="function"){const n=+f();if(n>0)return n}}
  const c=window.HZnewCap164;const v=typeof c==="function"?c():c;if(v&&typeof v==="object"){const n=+(v.repaso||v.rep||v.review);if(n>0)return n}}catch(_){}return 0}
function fw164e1(){try{const B=window.HZ164b;if(B&&typeof B.fw==="function"){const f=B.fw();return f&&f.tid?f:null}}catch(_){}return null}
function campPending164e1(){const T=camp164e1();if(!T||T.done||T.part===3||!T.step)return null;return T}
function items164e1(){const f=S164e1(),b=f.b,p=prog164e1(),T=campPending164e1(),p30=post30164e1();
  const rs=recState164e1();
  const rec={k:"rec",n:1,es:"¿Te acuerdas?",en:"Voices from earlier days, about 1 minute",done:rs!=="todo",skip:rs==="none"};
  /* after day 30 the «1 paso» slot is the Semana libre talk (fx164b): one family talk a day; Las Tierras is the bonus once it is done */
  const fw=p30?fw164e1():null;
  /* s167: while a La Campaña day is pending, «1 paso» is a campaign step: only a campaign step finished today ticks it (a route
     step or a town scene no longer ticks «✓ Día 1: Frases nuevas»), and once ticked it names the step that was done */
  const pasoDone=fw?fw.done:T?p.step>b.step:(p.step>b.step||p.rt>b.rt||p.en>b.en||(p30&&p.tz>b.tz));
  let pes,pen;const dn164e1=pasoDone&&T?doneStep164e1(T.day):null;
  if(fw){pes="Semana libre: charla de hoy"+(fw.tt?" · "+fw.tt:"");pen="Free week: today's family talk"}
  else if(p30){pes="Las Tierras de la Costa";pen="After your 30 days: the open coast"}
  else if(dn164e1){pes="Día "+T.day+": "+dn164e1.es;pen="La Campaña · "+dn164e1.en}
  else if(T&&T.step&&T.step.k!=="repaso"){pes="Día "+T.day+": "+T.step.es;pen="La Campaña · "+T.step.en}
  else{let s=null;try{s=prevStep164e1&&prevStep164e1()}catch(_){}if(s&&(s.k==="recall"||s.k==="cp124"))s=null;pes=s?String(s.es).replace(/^🗺\s*/,""):"Un paso de tu ruta";pen=s?s.en:"One step on your route"}
  const paso={k:"paso",n:2,es:pes,en:pen,done:pasoDone};
  const rsz=repSize164e1();
  const rep={k:"rep",n:3,es:"Repaso"+(rsz?" · "+rsz+" frases":""),en:"Review what's due today",done:(st.hoy&&st.hoy.review===td164e1())||p.rep>b.rep};
  /* s167: nothing due (HZdue()===0) and no campaign Repaso today: Repaso is skipped, never a «Nada que repasar» dead end */
  try{if(!rep.done&&!(T&&T.step&&T.step.k==="repaso")&&typeof window.HZdue==="function"&&+HZdue()===0){rep.skip=true;rep.en="Nothing due today"}}catch(_){}
  const fn=famNext164e1();
  const fam={k:"fam",n:4,es:"Charla con la familia"+(fn&&!famDone164e1()?": "+fn:""),en:"Talk with the family once today",done:famDone164e1()||!!(fw&&fw.done)};
  return [rec,paso,rep,fam]}
function next164e1(){const L=items164e1();const it=L.find(x=>!x.done&&!x.skip);if(it)return it;
  /* everything for today is done: more is a bonus. After day 30 the bonus is Las Tierras; before, La Campaña keeps going */
  if(post30164e1())return{k:"tz",n:0,es:"Hoy está hecho · Las Tierras de la Costa",en:"Today is done; more on the coast if you want",done:false};
  const T=campPending164e1();if(T&&T.step)return{k:"more",n:0,es:"Hoy está hecho · sigue: "+T.step.es,en:"Today is done; keep going if you want",done:false};
  let s=null;try{s=prevStep164e1&&prevStep164e1()}catch(_){}
  return{k:"more",n:0,es:"Hoy está hecho"+(s&&s.es&&s.k!=="done"?" · sigue: "+String(s.es).replace(/^🗺\s*/,""):""),en:"Today is done. Anything more is a bonus",done:false}}
function openTz164e1(){try{if(typeof toWorld==="function"&&inScr164e1())toWorld()}catch(_){}setTimeout(()=>{try{if(typeof tzOpen==="function")return tzOpen();const b=document.getElementById("tzBtn");if(b&&b.onclick)b.onclick()}catch(_){}},60)}
function go164e1(k){const T=campPending164e1();
  if(k==="rec"){try{if(window.HZwb167e&&HZwb167e.todo())return HZwb167e.run()}catch(_){}   /* s167: the welcome-back recall */
    try{if(window.HZrecuerda)return HZrecuerda()}catch(_){}return prevNext164e1&&prevNext164e1()}
  if(k==="paso"){if(post30164e1()){const f=fw164e1();if(f&&!f.done){try{if(window.HZcampana124)return HZcampana124(30)}catch(_){}}return openTz164e1()}return prevNext164e1&&prevNext164e1()}
  if(k==="rep"){if(T&&T.step&&T.step.k==="repaso")return prevNext164e1&&prevNext164e1();try{if(window.HZrepaso)return HZrepaso()}catch(_){}return}
  if(k==="fam"){try{return HZlife("fam")}catch(_){return}}
  if(k==="tz")return openTz164e1();
  return prevNext164e1&&prevNext164e1()}
window.HZflow164={items:items164e1,next:next164e1,go:k=>go164e1(k||next164e1().k),
  label(){const n=next164e1();return{es:n.es,en:n.en,k:n.k,n:n.n}},
  count(){const L=items164e1().filter(x=>!x.skip);return{done:L.filter(x=>x.done).length,total:L.length}},
  base:()=>S164e1().b,prog:prog164e1,repSize:repSize164e1,post30:post30164e1};
window.HZstep=function(){try{const n=next164e1();return{k:"f164:"+n.k,es:n.es,en:n.en}}catch(_){return prevStep164e1?prevStep164e1.apply(this,arguments):{k:"?",es:"Siguiente paso",en:"Next step"}}};
window.HZnext=function(){try{return go164e1(next164e1().k)}catch(e){return prevNext164e1&&prevNext164e1.apply(this,arguments)}};
window.HZnext.__f164=1;

/* ================= 2. the ☰ menu: one owner, 8 doors ================= */
const PANES164e1=[
 ["hoy","Hoy","Today: your four steps","H"],["mapa","Mapa","Map, places, Las Tierras","M"],["pal","Mis palabras","Repaso, words, ear drills","P"],
 ["moch","Mochila","Relics, workshop, locker, pets","Mo"],["alb","Álbum de Cartagena","Display case, 1985 guide, Dex, album","Á"],
 ["camp","La Campaña","Your 30 days","C"],["aj","Ajustes","Settings","Aj"],["mas","Más","Everything else","+"]];
const byText164e1=(root,re)=>root?[...root.querySelectorAll("button")].find(b=>re.test(b.textContent.trim())):null;
const ENT164e1={hoy:[],mapa:[],pal:[],moch:[],alb:[],aj:[],mas:[]};
let want164e1=null,cur164e1="top",busy164e1=false,from164e1=null,back164e1=null;
const ops0164e1=window.HZops;
/* what goes where: [pane, finder] ; finder returns an element of the old menu (moved, ids and handlers kept) */
function plan164e1(o){const id=x=>o.querySelector("#"+x);const hub=o.querySelector("#hub126");
  return {
   hoy:[byText164e1(hub,/El Parche/),byText164e1(hub,/El Director/),id("rutaBtn"),id("lifeBtn"),id("sprintBtn"),id("sitBtn"),byText164e1(id("extraMenuBtns"),/^Charla/),byText164e1(id("extraMenuBtns"),/^Cultura/),id("weekBtn")],
   mapa:[id("barBtn"),id("tzMenuBtn"),id("hist59"),id("exploreBox")],
   pal:[id("cz52m"),byText164e1(id("extraMenuBtns"),/^Libreta/),byText164e1(id("extraMenuBtns"),/^Palabras que ya sé/),byText164e1(id("extraMenuBtns"),/^Gramática/),byText164e1(id("visualMenuBtns"),/^Tarjetas/),byText164e1(id("visualMenuBtns"),/^Mapa de palabras/),id("hubBtn"),byText164e1(id("extraMenuBtns"),/^Tu progreso/),byText164e1(id("visualMenuBtns"),/^Progreso en dibujos/)],
   moch:[id("relMenu"),id("s132pthub"),id("lockerBtn"),id("s132shhub"),id("p129menu"),id("frBtn"),id("passBtn")],
   alb:[id("s129hub"),id("b129menu"),id("dexBtn"),id("secBtn"),id("domBtn"),id("hzsec1")],
   aj:[id("hzsec3")],
   mas:[id("mdb162c"),id("fun116"),id("hzsec0")]}}
function mkBtn164e1(cls,es,en,on,idv){const b=document.createElement("button");b.type="button";b.className=cls;if(idv)b.id=idv;b.innerHTML=`<span class="s164">${E164e1(es)}</span>${en?`<span class="en154">${E164e1(en)}</span>`:""}`;b.onclick=on;return b}
function flowCard164e1(){const L=items164e1(),nx=next164e1(),w=document.createElement("div");w.className="fc164 win";w.id="fc164";
  w.innerHTML=`<div class="fh164"><b>Tu día</b><span class="en154">Today, in this order</span></div>`+L.map(x=>`<div class="fr164${x.done?" ok164":""}${x.k===nx.k?" now164":""}"><span class="fn164">${x.done?"✓":x.skip?"–":x.n}</span><span class="ft164"><span>${E164e1(x.es)}</span><span class="en154">${E164e1(x.skip?(x.k==="rec"?"Nothing to recall yet":x.en):x.en)}</span></span>${x.done||x.skip?"":`<button type="button" class="btn sm${x.k===nx.k?" gold":""}" data-f164="${x.k}">Ir</button>`}</div>`).join("");
  w.querySelectorAll("[data-f164]").forEach(b=>b.onclick=()=>go164e1(b.dataset.f164));return w}
function strip164e1(L){return L.map(x=>`<span class="st164${x.done?" ok164":""}${x.skip?" sk164":""}">${x.done?"✓":x.n} ${E164e1(x.es.split(":")[0].split(" · ")[0])}</span>`).join("")}
function rankOf164e1(){try{const s=HZparche122.state();return s.rank}catch(_){return 0}}
function rankName164e1(r){try{return HZparche122.RK[r][0]}catch(_){return"Rango "+r}}
function setBack164e1(){const m=document.getElementById("m164");if(!m)return;m.querySelectorAll(".p164").forEach(p=>{const b=p.querySelector(":scope>.ph164 .bk164");if(b){if(p.classList.contains("on"))b.setAttribute("data-back","");else b.removeAttribute("data-back")}})}
function show164e1(g,focusId){const m=document.getElementById("m164");if(!m)return;if(g==="camp"){try{return HZcampana124()}catch(_){return}}
  const prev=cur164e1;cur164e1=g;m.querySelectorAll(".p164").forEach(p=>p.classList.toggle("on",p.dataset.p===g));setBack164e1();
  try{const v=V164e1();if(v&&v.__hz157r&&v.__hz157r.__hz157)v.__hz157r.__hz157.destroy()}catch(_){}
  const pane=m.querySelector('.p164[data-p="'+g+'"]');let f=focusId?document.getElementById(focusId):null;
  if(!f&&g==="top"&&prev!=="top")f=m.querySelector('[data-pane164="'+prev+'"]');
  /* s165: B from a pane can also rebuild the whole menu (screen back): the ring still goes to the door you came from */
  if(g==="top"&&prev!=="top")back164e1={k:prev,t:performance.now()};
  else if(!f&&g==="top"&&back164e1&&performance.now()-back164e1.t<2500)f=m.querySelector('[data-pane164="'+back164e1.k+'"]');
  if(!f&&pane)f=g==="top"?pane.querySelector("#cont72")||pane.querySelector("button"):[...pane.querySelectorAll("button")].find(b=>b.getClientRects().length&&!b.disabled&&!b.classList.contains("bk164"))||pane.querySelector("button");
  m.querySelectorAll(".b164").forEach(b=>{if(b.__hz157)try{b.__hz157.destroy()}catch(_){}});
  setTimeout(()=>{try{if(f)f.focus({preventScroll:true});window.scrollTo(0,0);if(pane&&g!=="top")page164e1(pane)}catch(_){}},30);
  /* s165: back from a pane the ring must stay on that pane's door; the pad router's focus memory sometimes puts it back on «Siguiente paso» */
  if(g==="top"&&f&&f.dataset&&f.dataset.pane164)[200,500].forEach(ms=>setTimeout(()=>{try{const a=document.activeElement;if(cur164e1==="top"&&f.isConnected&&(!a||a===document.body||a.id==="cont72")&&!padHeld165c()&&performance.now()-fk165c>500)f.focus({preventScroll:true})}catch(_){}},ms))}
/* one pager per pane, only when the pane is taller than the screen; LB / RB turn its pages (no tabs on these screens) */
function page164e1(p){try{const b=p&&p.querySelector(":scope>.b164");if(!b||!window.HZpage157||!p.classList.contains("on"))return;if(b.__hz157)b.__hz157.destroy();
  const de=document.scrollingElement||document.documentElement;if(de.scrollHeight<=innerHeight+1)return;
  const h=HZpage157(b,":scope>button,:scope>.lk164,:scope>.fc164,:scope>div:not([id^=hzsec]):not(.lk164):not(.fc164),:scope>details,:scope>[id^=hzsec]>*",{key:"p164"+p.dataset.p,bottom:innerHeight-8});
  const v=V164e1();if(v&&h&&h.pages>1)v.__hz157r=b}catch(_){}}
function menu164e1(){const v=V164e1();if(!v||busy164e1)return;const top=v.querySelector("#todayTop");if(!top||v.querySelector("#m164"))return;
  busy164e1=true;try{
  const keep=cur164e1;const g0=want164e1||keep;want164e1=null;
  const o=document.createElement("div");o.id="o164";o.hidden=true;[...v.childNodes].forEach(n=>o.appendChild(n));
  const sb=o.querySelector("#secBar");if(sb)sb.remove();o.querySelectorAll("[role=tab]").forEach(t=>t.removeAttribute("role"));
  const m=document.createElement("div");m.id="m164";m.className="stack";
  /* top pane */
  const tp=document.createElement("div");tp.className="p164";tp.dataset.p="top";
  const head=document.createElement("div");head.className="ph164 row";head.innerHTML=`<h1 class="pix">Menú</h1>`;
  const hd=o.querySelector("#hd162c");if(hd)head.appendChild(hd);
  const bk=mkBtn164e1("btn sm bk164","Volver al barrio","Back to the barrio",()=>{try{toWorld()}catch(_){}});head.appendChild(bk);tp.appendChild(head);
  let ct=o.querySelector("#cont72");if(!ct){ct=document.createElement("button");ct.id="cont72";ct.className="btn gold wide hz-nogl";}
  const nx=next164e1();ct.className="btn gold wide hz-nogl c164";ct.innerHTML=`<span class="k72">Siguiente paso · ${window.HZPS?"□":"X"}</span><span class="s72">${E164e1(nx.es)}</span><span class="en154">${E164e1(nx.en)}</span>`;ct.onclick=()=>{try{HZnext()}catch(_){}};tp.appendChild(ct);
  const strip=document.createElement("div");strip.className="sr164";strip.id="sr164";strip.innerHTML=strip164e1(items164e1());tp.appendChild(strip);
  const grid=document.createElement("div");grid.className="g164";
  /* door text is the Spanish name only; the glyph and the English sub-line are drawn from data attributes (pad A / tests read «Ajustes») */
  PANES164e1.forEach(([k,es,en,gl])=>{const b=document.createElement("button");b.type="button";b.className="btn t164 hz-nogl";b.dataset.pane164=k;b.dataset.gl=gl;b.dataset.en=en;
    b.innerHTML=`<span class="s164">${E164e1(es)}</span>`;b.onclick=()=>show164e1(k);grid.appendChild(b)});
  tp.appendChild(grid);m.appendChild(tp);
  /* panes */
  const P=plan164e1(o);
  PANES164e1.forEach(([k,es,en])=>{if(k==="camp")return;const p=document.createElement("div");p.className="p164";p.dataset.p=k;
    const ph=document.createElement("div");ph.className="ph164 row";ph.innerHTML=`<h1 class="pix">${E164e1(es)}<span class="en154">${E164e1(en)}</span></h1>`;
    ph.appendChild(mkBtn164e1("btn sm bk164","Menú","Back",()=>show164e1("top")));p.appendChild(ph);
    const body=document.createElement("div");body.className="b164"+(k==="aj"||k==="mas"||k==="mapa"||k==="alb"?" bw164":"");
    if(k==="hoy")body.appendChild(flowCard164e1());
    if(k==="pal"){body.appendChild(mkBtn164e1("btn","Repaso","Review what's due",()=>{try{HZrepaso()}catch(_){}},"rp164"));
      body.appendChild(mkBtn164e1("btn","Oído fino","Hear the small differences",()=>{try{const b=document.getElementById("hoyEar56");if(b)b.click()}catch(_){}},"oe164"));
      if(window.HZoidoC)body.appendChild(mkBtn164e1("btn","Oído costeño","The coastal ear",()=>{try{HZoidoC()}catch(_){}},"oc164"));
      if(ops0164e1)body.appendChild(mkBtn164e1("btn","Prácticas: patrones, puente, entrenador","Pattern, bridge and coach drills",()=>{try{ops0164e1()}catch(_){}},"op164"))}
    if(k==="mapa"){body.appendChild(mkBtn164e1("btn","Volver al barrio","Walk the map",()=>{try{toWorld()}catch(_){}},"mw164"));
      body.appendChild(mkBtn164e1("btn","Viajar","Travel to a place",()=>{try{openScreen(renderTeleport)}catch(_){}},"tp164"))}
    if(k==="alb")body.appendChild(mkBtn164e1("btn","Álbum de fotos","Your memory album",()=>{try{HZlife("alb")}catch(_){}},"al164"));
    if(k==="hoy"){const ob=document.getElementById("ordersBtn");if(ob)body.appendChild(mkBtn164e1("btn","Mandados","",()=>{try{document.getElementById("ordersBtn").click()}catch(_){}},"md164"))}
    (ENT164e1[k]||[]).forEach(e=>{try{if(e.rank&&rankOf164e1()<e.rank){const b=mkBtn164e1("btn lk164","🔒 "+e.es,"Opens at rank "+rankName164e1(e.rank),()=>{},e.id);b.disabled=true;body.appendChild(b)}else body.appendChild(mkBtn164e1("btn",e.es,e.en,e.go,e.id))}catch(_){}});
    p.appendChild(body);m.appendChild(p)});
  v.appendChild(m);v.appendChild(o);from164e1=v;claim164e1(m,o);
  /* rows of a moved section that the old menu hid behind «Más» / tabs show in their pane */
  show164e1(g0);
  }catch(e){window.HZ164e1err=String(e&&e.stack||e)}finally{busy164e1=false}}
/* move the old menu's controls into their pane (same element: id and handlers kept). Older passes sometimes rebuild a control a moment
   later: the fresh one is claimed and the stale copy dropped. Controls the level gate (HZGATE) still hides stay hidden and are listed once,
   locked, with the Parche rank that opens them at the latest. Secondary tiles that fx115 hid only to shorten the old menu show again. */
const GLV164e1={relMenu:2,frBtn:2,sitBtn:2,domBtn:3,dexBtn:3,passBtn:3,secBtn:3};
const UNHIDE164e1=/^(sprintBtn|sitBtn|lockerBtn|barBtn|hist59|relMenu|frBtn|domBtn|dexBtn|passBtn|secBtn)$/;
const RKFOR164e1=l=>l<=1?0:l===2?3:l===3?5:l===4?6:7;
const LBL164e1={relMenu:"Relicario",frBtn:"Amigos",sitBtn:"Situaciones reales",domBtn:"Dominó",dexBtn:"Dex",passBtn:"Pase",secBtn:"Secretos"};
function claim164e1(m,o){const P=plan164e1(o);let fl=1;try{fl=curFL()}catch(_){}
  for(const k in P){const body=m.querySelector('.p164[data-p="'+k+'"]>.b164');if(!body)continue;const lock=[];
    P[k].forEach(el=>{if(!el||m.contains(el))return;if(el.id){const old=m.querySelector("#"+el.id);if(old)old.remove()}
      el.classList.remove("h115","hz157off","gold");const gl=GLV164e1[el.id];
      if(gl&&gl>fl){lock.push(el.id);el.style.display="none"}else if(el.id&&UNHIDE164e1.test(el.id)&&el.style.display==="none")el.style.display="";
      body.appendChild(el)});
    if(lock.length){let d=body.querySelector(":scope>.lk164");if(!d){d=document.createElement("div");d.className="lk164 small";body.appendChild(d)}
      const have=new Set((d.dataset.ids||"").split(",").filter(Boolean));lock.forEach(i=>have.add(i));d.dataset.ids=[...have].join(",");
      d.innerHTML=`<b>Se abren con tu rango</b> <span class="en154">Open with your rank</span><div>${[...have].map(i=>`<span class="chip">🔒 ${E164e1(LBL164e1[i]||i)} · ${E164e1(rankName164e1(RKFOR164e1(GLV164e1[i])))}</span>`).join(" ")}</div>`}}}
/* late inserts by older wrappers (setTimeout passes) land straight in #view: keep them in the hidden old menu */
function tidy164e1(){const v=V164e1();if(!v)return;const m=v.querySelector(":scope>#m164"),o=v.querySelector(":scope>#o164");if(!m||!o)return;
  [...v.children].forEach(c=>{if(c!==m&&c!==o&&!c.classList.contains("hz157bar"))o.appendChild(c)});
  const sb=o.querySelector("#secBar");if(sb)sb.remove();
  const hd=o.querySelector("#hd162c"),h=m.querySelector('.p164[data-p="top"]>.ph164');if(hd&&h){const old=h.querySelector("#hd162c");if(old&&old!==hd)old.remove();h.insertBefore(hd,h.querySelector(".bk164"))}
  const ct=o.querySelector("#cont72");if(ct){const mine=m.querySelector("#cont72");if(mine&&mine!==ct)ct.remove()}
  claim164e1(m,o);let fl=1;try{fl=curFL()}catch(_){}
  m.querySelectorAll(".b164 [id]").forEach(e=>{if(!UNHIDE164e1.test(e.id))return;e.classList.add("u164");e.classList.toggle("gx164",(GLV164e1[e.id]||0)>fl)});
  const cp=m.querySelector(".p164.on");if(cp&&cp.dataset.p!=="top"){const b=cp.querySelector(":scope>.b164");if(b&&!b.__hz157)page164e1(cp)}}
if(typeof renderMenu==="function"){const rm164e1=renderMenu;renderMenu=function renderMenu164e1(){const r=rm164e1.apply(this,arguments);try{menu164e1()}catch(_){}[60,350,800].forEach(ms=>setTimeout(()=>{try{menu164e1();tidy164e1()}catch(_){}},ms));return r};renderMenu.__z164e1=1;window.renderMenu=renderMenu}
window.HZmenu164={
  open(g){want164e1=g||"top";try{openScreen(renderMenu)}catch(_){}},
  show:show164e1,
  addEntry(pane,e){if(!ENT164e1[pane])throw new Error("HZmenu164: no pane "+pane);ENT164e1[pane].push(e)},
  panes:()=>PANES164e1.map(p=>p[0]),
  current:()=>cur164e1,
  /* who owns what (s164): one owner each; older wrappers that remain are listed in reports/fx164e1 */
  owners:{renderMenu:"fx164e1 menu164e1 (outermost; older wrappers fill the hidden #o164)",HZstep:"fx164e1 HZflow164",HZnext:"fx164e1 HZflow164",answer:"HZbus 'answer' event (subscribe, do not wrap)",record:"HZbus 'answer' event"},
  on(ev,fn){try{return HZbus.on(ev,fn)}catch(_){}}};
/* Operaciones folds into «Mis palabras» */
window.HZops=()=>window.HZmenu164.open("pal");

/* ================= 3. one headline score ================= */
try{if(typeof rankUp==="function"){rankUp=function rankUp164e1(){try{updHud()}catch(_){}}}}catch(_){}
function score164e1(root){if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const hit=[];
  while(n=w.nextNode()){if(/Puntaje Horizonte|Subiste de nivel · XP/.test(n.textContent))hit.push(n.parentElement)}
  hit.forEach(p=>{const b=p&&(p.closest(".row,.item,.win,li,.overlay")||p);if(b&&!b.classList.contains("x164e1")&&!b.querySelector("#m164,#hd162c"))b.classList.add("x164e1")})}

/* ================= 4. PFE leftovers ================= */
function pfe164e1(){try{if(typeof BUILD==="undefined"||typeof MAP==="undefined")return;
  for(const id of["spire","desk"]){const i=BUILD.findIndex(b=>b.id===id);if(i<0)continue;const b=BUILD[i];
    for(let x=b.x;x<b.x+b.w;x++)for(let y=b.y;y<b.y+b.h;y++)if(MAP[y]&&(MAP[y][x]==="B"||MAP[y][x]==="D"))MAP[y][x]=".";
    if(b.dx!=null&&MAP[b.dy]&&MAP[b.dy][b.dx]==="D")MAP[b.dy][b.dx]=".";BUILD.splice(i,1)}}catch(_){}}
pfe164e1();
try{if(typeof mxCard==="function"){mxCard=function mxCard164e1(){return ""}}}catch(_){}

/* ================= 5. El Parche hub: rank-gated advanced tiles, one pager, letter badges ================= */
const GATE164e1={det:1,sketch:1,dub:2,suerte:2,pandilla:2,boss:1};
function gate164e1(){try{(window.HZparcheMods||[]).forEach(m=>{const r=GATE164e1[m.id];if(!r||m.__g164)return;m.__g164=1;const av=m.available;
  m.available=function(){if(rankOf164e1()<Math.max(r,m.rank||0))return false;return av?av.apply(this,arguments):true};m.lock164=()=>rankOf164e1()<Math.max(r,m.rank||0)?Math.max(r,m.rank||0):0})}catch(_){}}
gate164e1();setTimeout(gate164e1,1500);
function parche164e1(v){const root=v.querySelector(".stack.p122");if(!root)return false;
  /* s165: late reflows (fonts, a text-size switch) change the height without a DOM change: look again a moment later */
  if(!root.__rc164e1){root.__rc164e1=1;[400,1200].forEach(ms=>setTimeout(sched164e1,ms));try{document.fonts&&document.fonts.ready.then(()=>sched164e1())}catch(_){}}
  const camp=root.querySelector("#p122camp");if(camp&&!camp.__f164){camp.__f164=1;const n=next164e1();camp.innerHTML=`<span class="k72">Siguiente paso · ${window.HZPS?"□":"X"}</span> <b>${E164e1(n.es)}</b><span class="en154">${E164e1(n.en)}</span>`;camp.onclick=e=>{e.stopPropagation();try{HZnext()}catch(_){}}}
  const h1=root.querySelector("h1");if(h1&&/^🎖\s*/.test(h1.textContent))h1.textContent=h1.textContent.replace(/^🎖\s*/,"");
  /* the ranks ladder, the campaign phrase chips and the street extras repeat other screens: off the hub */
  root.querySelectorAll(".win,details").forEach(w=>{const t=w.textContent;if(/Los rangos/.test(t)&&!/Próximo rango/.test(t))w.classList.add("x164e1");else if(w.tagName==="DETAILS"&&/Extras de la calle/.test(t))w.classList.add("x164e1");else if(/^\s*🗓?\s*Día \d+ de 30/.test(t)&&w.querySelector(".chip")&&!w.querySelector("button"))w.classList.add("x164e1")});
  /* locked advanced tiles: shown once, together, with the rank that opens each */
  const mods=window.HZparcheMods||[];const locked=[];
  root.querySelectorAll("[data-mod]").forEach(b=>{const m=mods.find(x=>x.id===b.dataset.mod);if(!m)return;
    const k=b.querySelector(".k");if(k&&/\p{Extended_Pictographic}/u.test(k.textContent)){k.textContent=String(m.es||"?").replace(/^(La|El|Los|Las)\s+/,"").charAt(0).toUpperCase();k.classList.add("gl164")}
    if(m.lock164&&m.lock164()){locked.push([m,m.lock164()]);b.classList.add("x164e1");b.style.setProperty("display","none","important")}});
  const opts=root.querySelector("[data-mod]:not(#p122camp)");const host=opts&&opts.closest(".opts");
  if(host&&locked.length&&!root.querySelector("#lk164")){const d=document.createElement("div");d.id="lk164";d.className="small lk164";
    /* s165: one compact line grouped by rank (six chips took the module box's room at Larger text) */
    const byR={};locked.forEach(([m,r])=>{(byR[r]=byR[r]||[]).push(m.es)});
    d.innerHTML=`<b>Se abren con tu rango</b> <span class="en154">Open with your rank</span><div class="lkr164">🔒 ${Object.keys(byR).sort((a,b)=>a-b).map(r=>`<b>${E164e1(rankName164e1(+r))}:</b> ${byR[r].map(E164e1).join(", ")}`).join(" · ")}</div>`;host.insertAdjacentElement("afterend",d)}
  /* one pager per screen: take every pager down, then page the module list only if the hub still spills */
  root.querySelectorAll(".x164e1").forEach(e=>{if(e.style.getPropertyValue("display")!=="none")e.style.setProperty("display","none","important")});
  /* s165: at Larger text fx159b owns the hub layout (.z159hub: a compact grid that shows every open module and hides pager bars). A pager
     here would page the modules behind a hidden bar: take ours down and leave the layout to fx159b */
  if(root.classList.contains("z159hub")){if(!host)return true;
    /* the rank-lock line goes under «Próximo rango» (it is about ranks, and that box has room) so the module grid keeps its rows */
    const lk=root.querySelector("#lk164"),nxb=root.querySelector(".z159nx");if(lk&&nxb&&lk.parentElement!==nxb){nxb.appendChild(lk);host.__z165c=""}
    /* fx159b pages its grid once, sometimes before the locked tiles are hidden (13 tiles then, 7 now): measure again once per text size
       with every open module showing, and page only if the hub still spills (that bar is shown by the fx164e1 CSS) */
    const tk=(document.body.classList.contains("ts1")?"1":"")+(document.body.classList.contains("ts2")?"2":"")+"|"+locked.length;
    if(host.__z165c===tk)return true;host.__z165c=tk;
    try{if(host.__hz157)host.__hz157.destroy()}catch(_){}host.querySelectorAll(":scope>.hz157off").forEach(e=>e.classList.remove("hz157off"));root.querySelectorAll(".z159mods .hz157bar").forEach(b=>b.remove());
    const de1=document.scrollingElement||document.documentElement;
    if(de1.scrollHeight>innerHeight+1&&window.HZpage157){try{HZpage157(host,":scope>button:not(.x164e1)",{key:"z159mods",bottom:innerHeight-12})}catch(_){}}
    return true}
  const de0=document.scrollingElement||document.documentElement,bars=root.querySelectorAll(".hz157bar");
  if(!bars.length&&de0.scrollHeight<=innerHeight+1)return true;
  /* s165: our pager is up: keep it (rebuilding it would throw the player back to page 1 after every RB) */
  if(bars.length===1&&host&&host.__hz157&&host.__hz157.key==="p164e1")return true;
  root.querySelectorAll(".hz157bar").forEach(b=>b.remove());root.querySelectorAll("*").forEach(e=>{if(e.__hz157)try{e.__hz157.destroy()}catch(_){}});root.querySelectorAll(".hz157off").forEach(e=>e.classList.remove("hz157off"));
  const de=document.scrollingElement||document.documentElement;
  if(host&&de.scrollHeight>innerHeight+1&&window.HZpage157){try{HZpage157(host,":scope>button:not(.x164e1)",{key:"p164e1",bottom:innerHeight-12})}catch(_){}}
  return true}

/* ================= 6. HUD, Hoy, La Campaña, Operaciones: the same next step ================= */
function hud164e1(){try{const n=next164e1(),c=window.HZflow164.count();const h=document.getElementById("hudNext");
  if(h){if(!h.__f164){h.__f164=1;h.onclick=e=>{e.preventDefault();e.stopPropagation();try{HZnext()}catch(_){}}}
    const key=n.es+"|"+c.done;if(h.dataset.f164!==key){h.dataset.f164=key;h.innerHTML=`<span class="s164">Siguiente paso · ${c.done}/${c.total}</span><span class="en154 hn164">${E164e1(n.es)}</span>`}}
  const ai=document.getElementById("ai118chip");if(ai)ai.classList.add("x164e1")}catch(_){}}
function camp164v(v){const r=v.querySelector("#cpRoot");if(!r||r.querySelector("#cpn164"))return;let home=false;try{home=HZp122_campana_test.CP.scr==="home"}catch(_){}if(!home)return;
  const n=next164e1();const d=document.createElement("div");d.id="cpn164";d.className="small cpn164";d.innerHTML=`<b>Siguiente paso de hoy:</b> ${E164e1(n.es)} <span class="en154">${E164e1(n.en)}</span>`;
  const h=r.querySelector("h1");if(h&&h.parentElement)h.parentElement.insertAdjacentElement("afterend",d);else r.prepend(d)}
function ops164v(v){const h=v.querySelector("h1");if(!h||!/Operaciones/.test(h.textContent))return;h.textContent="Prácticas";const nx=v.querySelector("#nx47h");if(nx)nx.classList.add("x164e1");
  [...v.querySelectorAll("button")].filter(b=>/^(Campaña · Día|Órdenes de hoy)/.test(b.textContent.trim())).forEach(b=>b.classList.add("x164e1"))}
let rv164e1=0;
function pass164e1(){rv164e1=0;const v=V164e1();if(!v)return;if(!v.querySelector("#m164,#todayTop")&&!busy164e1){cur164e1="top";back164e1=null}try{if(v.querySelector("#todayTop")&&!v.querySelector("#m164"))menu164e1();tidy164e1()}catch(_){}
  try{parche164e1(v)}catch(_){}try{camp164v(v)}catch(_){}try{ops164v(v)}catch(_){}try{score164e1(v)}catch(_){}
  try{document.querySelectorAll("body>.overlay#rkov").forEach(o=>o.remove())}catch(_){}
  try{const m=v.querySelector("#m164");if(m){const s=m.querySelector("#sr164");const h=strip164e1(items164e1());if(s&&s.innerHTML!==h)s.innerHTML=h}}catch(_){}}
function sched164e1(){if(rv164e1)return;rv164e1=requestAnimationFrame(()=>pass164e1())}
function start164e1(){const v=V164e1();if(!v){setTimeout(start164e1,400);return}
  new MutationObserver(ms=>{if(busy164e1)return;sched164e1()}).observe(v,{childList:true,subtree:true});
  let ts164e1="";const tsOf164e1=()=>(document.body.classList.contains("ts1")?"1":"")+(document.body.classList.contains("ts2")?"2":"");
  new MutationObserver(ms=>{const t=tsOf164e1();if(ms.some(m=>m.type==="childList")||t!==ts164e1){ts164e1=t;sched164e1()}}).observe(document.body,{childList:true,attributes:true,attributeFilter:["class"]});
  setInterval(hud164e1,1500);hud164e1();pass164e1()}
start164e1();

/* s165: the Friends page must open on «Volver al barrio» (fx160a). Under load the pad router's focus restore can land on a gift after
   fx160a's last check (800 ms), and A would give the favourite away. For 3 s after the page opens, a focus that lands on a gift or the
   paid coffee without any pad button or key held goes back to «Volver al barrio». A player who moves there on purpose is not touched. */
let fr165c=0,fk165c=0;
document.addEventListener("keydown",()=>{fk165c=performance.now()},true);
function padHeld165c(){try{const g=navigator.getGamepads&&navigator.getGamepads();for(const p of g||[])if(p&&p.buttons&&p.buttons.some(b=>b&&b.pressed))return true}catch(_){}return false}
document.addEventListener("focusin",e=>{try{const t=e.target;if(!t||!t.matches||!t.matches("[data-gift],#frc"))return;const x=document.getElementById("frx");if(!x)return;
  if(!fr165c||!x.__f165c){x.__f165c=1;fr165c=performance.now()}
  const now=performance.now();if(now-fr165c>3000||now-fk165c<400||padHeld165c())return;setTimeout(()=>{try{if(document.activeElement===t&&x.isConnected)x.focus({preventScroll:true})}catch(_){}},0)}catch(_){}},true);
new MutationObserver(()=>{const x=document.getElementById("frx");if(x&&!x.__f165c){x.__f165c=1;fr165c=performance.now()}}).observe(document.getElementById("view")||document.body,{childList:true});

/* the help overlay recap counts route steps the one way Tu ruta does */
window.HZ164e1ok=true;
})();
