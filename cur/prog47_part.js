/* I. Tu progreso: one mission, one bar, can-do goals from your own life, weekly growth, and orders that follow your weak spot */
const ME47={goal:"Hablar con la familia de Emily en Cartagena y dar el brindis en la gran noche.",goalEN:"Talk with Emily's family in Cartagena and give the toast on the big night."};
const CAN47={
 1:{t:"Llegar a Cartagena",en:"Arrive in Cartagena",c:[["Saludar y presentarte a la familia","Greet the family and introduce yourself",["0","5A","1A","24D"]],["Pedir que te repitan","Ask them to repeat or slow down",["12K"]],["Decir qué hay y qué tienes","Say what there is and what you have",["1B"]],["Hablar de la familia","Talk about the family",["19A","5D"]],["Pedir a lo colombiano: «¿me regala...?»","Order the Colombian way",["12B","19E"]],["Decir la hora y hacer planes","Tell time and make plans",["19D","19G","1C"]],["Usted con Baye, tú con Fredo","Usted with Baye, tú with Fredo",["18C"]],["Contar tu día","Talk about your day",["9A","9B","9C","9E","1E","1F","12C"]],["Decir lo que te gusta","Say what you like",["5C","5B","5E","1D"]]]},
 2:{t:"El almuerzo en casa de la familia",en:"Lunch at the family's house",c:[["Moverte en la mesa: «¿me lo pasas?»","Handle the family table",["19F","18F","18A","18D"]],["Tu rutina con verbos reflexivos","Your routine",["9D"]],["Contar lo que hiciste ayer","Say what you did yesterday",["7A","7B","7C","7D","7E"]],["Describir cómo era antes","Describe how things used to be",["8A","8B","8C","8D","8E"]],["Seguir la Divina Liturgia y hablar de tu fe","Follow the Liturgy and talk about your faith",["22A","22B","22C","22D","22E","22F","22G"]],["Conversar con la familia de Emily","Talk with Emily's family",["19B","19C"]],["Por y para, saber y conocer","Por and para, saber and conocer",["18B","18E","9F","9G"]]]},
 3:{t:"Moverte por Cartagena y contar historias",en:"Get around Cartagena and tell stories",c:[["Moverte por Cartagena","Get around the city",["12E"]],["Contar una historia completa","Tell a whole story",["14A","14B","14C","14D","14E"]],["Hablar del futuro","Talk about the future",["15A","15C"]],["Pedir con cortesía y decir qué harías","Polite requests and what you would do",["15B","15D"]],["Deseos, dudas y consejos","Wishes, doubts and advice",["17A","17B","17C","17D","17E"]],["Entender el costeño de verdad","Understand real costeño speech",["12A","12D","12F","12G","12H","12I","12J"]]]},
 4:{t:"Tu trabajo y tu música",en:"Your work and your music",c:[["Hablar de tu trabajo en la base","Talk about your work at the base",["11A","11B","11C","11D","11E"]],["Hablar de tu música en el estudio","Talk about your music",["20A","20B","20C","20D","20E"]],["«Si yo fuera...»: hipótesis","If I were...: hypotheticals",["17F"]]]},
 5:{t:"Hablar como tú: el brindis",en:"Talk like yourself: the toast",c:[["Sonar natural: conectores y muletillas","Sound natural",["24B","24E"]],["Hablar como tú, a lo costeño","Talk like you, costeño style",["24A","24F","24C"]]]}};
const lsDone47=id=>(st.stars[id]||0)>0;
function canDo47(lv){const C=CAN47[lv];if(!C)return[];return C.c.map(([es,en,ids])=>{const v=ids.filter(id=>LBY[id]);const d=v.filter(lsDone47).length;return{es,en,d,n:v.length,ok:v.length>0&&d===v.length}})}
function steps47(lv){const ns=nodes().filter(n=>n.lv===lv);let d=0;ns.forEach(n=>{try{if(n.done())d++}catch(e){}});return{d,n:ns.length,ns}}
function known47(){let k=0;for(const id in(st.mem||{})){if(IBY[id]&&(P47(id)||0)>=.8)k++}return k}
function totalSteps47(){let d=0;nodes().forEach(n=>{try{if(n.done())d++}catch(e){}});return d}
function snap47(){const td=today();O47.snap=O47.snap||{};O47.snap[td]={steps:totalSteps47(),known:known47(),lock:Object.keys(O47.lk).filter(locked47).length,listen:Math.round(((st.ci&&st.ci.sec)||0)/60)};
  const ds=Object.keys(O47.snap).sort();if(ds.length>60)ds.slice(0,ds.length-60).forEach(d=>delete O47.snap[d]);save47()}
function ago47(n){const ds=Object.keys(O47.snap||{}).sort(),lim=addDays(today(),-n);let b=null;ds.forEach(d=>{if(d<=lim)b=d});return b?O47.snap[b]:(ds.length?O47.snap[ds[0]]:null)}
function milestone47(lv){const {ns}=steps47(lv);const nx=nextNode();if(!nx)return null;const i=ns.indexOf(nx);if(i<0)return null;
  for(let j=i;j<ns.length;j++){const n=ns[j];if(n.k==="bridge"||n.k==="boss"||n.k==="exam"||n.k==="gate")return{n,away:j-i}}return null}
function weak47(){try{const sk=LM46.sk,c=["comp","decir","usar"].filter(k=>sk[k]&&sk[k].n>=10);if(!c.length)return null;return c.sort((a,b)=>sk[a].acc-sk[b].acc)[0]}catch(e){return null}}
const WEAKO47={comp:["Oído costeño: una ronda · tu punto flojo: comprender","ear"],decir:["Patrones: una ronda · tu punto flojo: decir","pat"],usar:["Práctica a tu medida · tu punto flojo: usar","coach"]};
/* daily orders: the second order follows your weakest skill once the game knows it */
PH47.forEach(P=>{P.o0=P.o.slice()});
function orders47(){const P=PH47[phase47()],w=weak47(),o=P.o0.slice();if(w&&WEAKO47[w]){const i=o.findIndex(x=>x[1]==="ear"||x[1]==="pat"||x[1]==="story");if(i>=0)o[i]=WEAKO47[w]}return o}
if(typeof coachRun46==="function"){const _cr47=coachRun46;coachRun46=function(){log47("coach");return _cr47.apply(this,arguments)}}
const _ops47=opsScreen47;opsScreen47=function(){PH47.forEach(P=>{P.o=P.o0});PH47[phase47()].o=orders47();return _ops47.apply(this,arguments)};
window.HZops=()=>openScreen(opsScreen47);
/* the progress screen */
function levelHow47(fl){try{if(fl>=5)return "Top level in the game. Keep the toast sharp and talk with people for real.";const have=bossesAt(fl),need=NEED[fl];
  return `Para subir a ${esc(LVN[fl+1])}: vence ${need} jefes de este nivel (${Math.min(have,need)}/${need}) y aprueba el examen de nivel.<br><span class="muted">To move up: beat ${need} bosses at this level and pass the level exam.</span>`}catch(e){return ""}}
function progScreen47(){snap47();const fl=curFL(),S=steps47(fl),C=CAN47[fl]||{t:"",en:"",c:[]},cd=canDo47(fl),ms=milestone47(fl),nx=nextNode();
  const now=O47.snap[today()],wk=ago47(7),days=typeof TEST!=="undefined"?dayDiff(today(),TEST):0;
  const pace=wk&&now&&wk!==now?Math.max(0,now.steps-wk.steps):0,left=S.n-S.d,eta=pace>0?Math.ceil(left/(pace/7)):null;
  const delta=(k,lbl,en)=>`<div class="row" style="justify-content:space-between"><span>${lbl}<br><span class="small muted">${en}</span></span><b>${now[k]}${wk&&wk!==now?` <span class="small" style="color:${now[k]-wk[k]>0?"#4ad991":"inherit"}">${now[k]-wk[k]>=0?"+":""}${now[k]-wk[k]}</span>`:""}</b></div>`;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">📈 Tu progreso</h1>${backBtn("Back")}</div>
   <div class="win stack" style="gap:4px;border-color:var(--gold)!important"><b>🎯 Tu misión</b><div>${esc(ME47.goal)}</div><div class="small muted">${esc(ME47.goalEN)}</div>${days>0?`<div class="small">✈️ Faltan ${days} días para Cartagena · ${days} days to Cartagena</div>`:""}</div>
   <div class="win stack" style="gap:6px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>${esc(LVN[fl])} · ${esc(C.t)}</b><span class="chip">${S.d}/${S.n} pasos</span></div><div class="small muted">${esc(C.en)}</div>
    ${bar47(S.n?S.d/S.n:0,"#f5c542")}
    ${ms?`<div class="small">Próximo hito · next milestone: ${ICON[ms.n.k]||"⭐"} ${esc(ms.n.t)}${ms.away>0?` en ${ms.away} paso${ms.away>1?"s":""}`:" · ahora"}</div>`:""}
    <div class="small">${eta?`A tu ritmo (${pace} pasos esta semana), terminas este nivel en unos ${eta} días. <span class="muted">At your pace you finish this level in about ${eta} days.</span>`:"Haz unos pasos esta semana y te digo cuándo terminas este nivel. <span class=\"muted\">A few steps this week and I can estimate when you finish this level.</span>"}</div>
    <div class="small">${levelHow47(fl)}</div>
    ${nx?`<button class="btn gold wide" id="pg47n">▶️ Siguiente paso: ${esc(nx.t)}</button>`:""}</div>
   <div class="win stack" style="gap:6px"><b>Lo que ya puedes hacer · What you can do</b>
    ${cd.map(x=>`<div class="row" style="gap:8px;align-items:center"><span class="chip ${x.ok?"good":""}" style="min-width:34px;text-align:center">${x.ok?"✓":x.d?x.d+"/"+x.n:"·"}</span><span style="flex:1">${esc(x.es)}<br><span class="small muted">${esc(x.en)}</span></span></div>`).join("")}</div>
   <div class="win stack" style="gap:6px"><b>Tu crecimiento · Your growth this week</b>${now?delta("known","Frases que sabes","Phrases you know (80%+ recall)")+delta("lock","Aseguradas","Overlearned phrases")+delta("listen","Minutos escuchando","Minutes of listening")+delta("steps","Pasos de la ruta","Route steps done"):""}
    ${!wk||wk===now?`<div class="small muted">From tomorrow on, each number shows how much it grew compared with a week earlier.</div>`:""}</div>
   <div class="win stack" style="gap:4px"><b>Todos los niveles · All levels</b>${[1,2,3,4,5].map(lv=>{const c=canDo47(lv),d=c.filter(x=>x.ok).length;return `<div class="row" style="justify-content:space-between"><span>${lv<fl?"✅":lv===fl?"▶️":"🔒"} ${esc(LVN[lv])} · ${esc((CAN47[lv]||{}).t||"")}<br><span class="small muted">${esc((CAN47[lv]||{}).en||"")}</span></span><span class="small muted">${d}/${c.length}</span></div>`}).join("")}</div>
   <button class="btn wide" id="pg47o">🎖️ Operaciones</button></div>`;
  wireBack();const g=document.getElementById("pg47n");if(g)g.onclick=()=>HZnext();document.getElementById("pg47o").onclick=()=>openScreen(opsScreen47);try{(g||document.getElementById("pg47o")).focus()}catch(e){}}
window.HZprog=()=>openScreen(progScreen47);
/* the mission card leads the menu: level bar, next milestone, one button forward */
function card47(){try{const fl=curFL(),S=steps47(fl),ms=milestone47(fl),nx=nextNode(),C=CAN47[fl]||{t:"",en:""};
  return `<div class="win stack" id="prog47" style="gap:6px;border-color:var(--gold)!important"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><span><b>🎯 ${esc(LVN[fl])} · ${esc(C.t)}</b><br><span class="small muted">${esc(C.en)}</span></span><span class="chip">${S.d}/${S.n} pasos</span></div>
   ${bar47(S.n?S.d/S.n:0,"#f5c542")}<div class="small">${ms?`Próximo hito: ${ICON[ms.n.k]||"⭐"} ${esc(ms.n.t)}${ms.away>0?` · en ${ms.away} paso${ms.away>1?"s":""}`:" · ahora"}`:"Todo listo en este nivel · everything at this level is done."}</div>
   <div class="row" style="gap:6px">${nx?`<button class="btn gold" style="flex:1" id="pc47n">▶️ ${esc(nx.t)}</button>`:""}<button class="btn sm" id="pc47p">📈 Progreso</button></div></div>`}catch(e){return ""}}
const _hb47b=hoyBox;hoyBox=function(){return card47()+_hb47b.apply(this,arguments)};
const _rm47b=renderMenu;renderMenu=function(){const r=_rm47b.apply(this,arguments);try{const a=document.getElementById("pc47n");if(a)a.onclick=()=>HZnext();const b=document.getElementById("pc47p");if(b)b.onclick=()=>openScreen(progScreen47);snap47()}catch(e){}return r};
