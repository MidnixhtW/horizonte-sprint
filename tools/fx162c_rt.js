/* fx162c runtime (s148 engagement package C, «Un solo rango + medir»): readable progress, stopping points, local measurement.
   C1  ☰ menu: one headline progress line, «🎖 <rango> · N FP» (the Parche rank + Fluidez Parche points). The other scales
       (📈 Puntaje Horizonte, «Etapa N / Etapa 3», 🧭 Brújula, días de plan) move into a collapsed «📊 Más detalles» row under it.
       Post-render pass keyed on stable ids and labels (#hoyBox, #scoreRow, .hide126, .h115); it re-reads the values the game
       already drew, so no score is computed twice. The exam-scale wording itself is fixed at build time by tools/fx162c.js.
   C2  A local-only event ring, st.tel162 (saved with the game's own save; nothing leaves the device: no network call anywhere):
       ev  ≤ 300 compact events [unixSec, code, ...]: s start (days away) · e end (seconds, last screen) · k campaign step (day, step)
           · c stop-card choice (go / stop) · w want-to answers (si|nose, fam|jue|nada|-)
       d   per-day answer counts {day: [all, cold, recent, help, luck]} for the last 60 played days
       sc  stop cards seen · la  last time the game was alive (closes a session that ended without a pagehide)
       «📊 Mis sesiones» in Ajustes shows days played in the last 7, the average gap, minutes per session, the share of answers
       from memory, the La Campaña day reached and the «¿Volverías mañana?» answers. A fresh save says «Sin datos todavía».
   C3  Every 3rd «Buen lugar para parar» card asks, optionally: «¿Volverías mañana? Sí / No sé», then «¿Qué te dio más ganas?
       La familia / Los juegos / Nada». B (or «Seguir jugando») skips; the card still opens on «Seguir jugando» (fx161a ring).
   No timers for the player, no chance, no network. */
(function(){
if(window.HZ162cok)return;
const E162c=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const MAXEV162c=300,MAXD162c=60,GAP162c=30*60;   /* a break longer than 30 min starts a new session */
const now162c=()=>Math.round(Date.now()/1000);
const day162c=()=>{try{return today()}catch(_){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}};
const ddiff162c=(a,b)=>{try{return dayDiff(a,b)}catch(_){return Math.round((Date.parse(b)-Date.parse(a))/864e5)}};
const save162c=()=>{try{save()}catch(_){}};
/* ---------- C2: the ring ---------- */
function T162c(){if(typeof st!=="object"||!st)return null;let t=st.tel162;
  if(!t||typeof t!=="object"||Array.isArray(t))t=st.tel162={v:1,ev:[],d:{},sc:0,la:0};
  if(!Array.isArray(t.ev))t.ev=[];if(!t.d||typeof t.d!=="object"||Array.isArray(t.d))t.d={};
  if(typeof t.sc!=="number")t.sc=0;if(typeof t.la!=="number")t.la=0;return t}
function log162c(code,...a){const t=T162c();if(!t)return;t.ev.push([now162c(),code,...a]);if(t.ev.length>MAXEV162c)t.ev.splice(0,t.ev.length-MAXEV162c)}
function dayRow162c(){const t=T162c();if(!t)return null;const k=day162c();let r=t.d[k];if(!Array.isArray(r))r=t.d[k]=[0,0,0,0,0];
  const ks=Object.keys(t.d);if(ks.length>MAXD162c){ks.sort();ks.slice(0,ks.length-MAXD162c).forEach(x=>delete t.d[x])}return r}
const alive162c=()=>{const t=T162c();if(t)t.la=now162c()};
let sess162c=null;   /* {t0} while a session is open */
function lastScr162c(){try{if(typeof mode!=="undefined"&&mode!=="screen")return String(mode);const n=(typeof screen==="function"&&screen.name)||"";return /^renderMenu/.test(n)?"menu":(n.replace(/^render/,"").slice(0,16)||"screen")}catch(_){return "?"}}
function start162c(){const t=T162c();if(!t)return;
  /* a session that ended without pagehide (crash, killed tab): close it at the last moment the game was alive */
  const lastS=[...t.ev].reverse().find(e=>e[1]==="s"||e[1]==="e");if(lastS&&lastS[1]==="s"&&t.la>lastS[0])t.ev.push([t.la,"e",Math.max(0,t.la-lastS[0]),"?"]);
  const prevEnd=t.la||0,away=prevEnd?Math.max(0,ddiff162c(isoOf162c(new Date(prevEnd*1000)),day162c())):-1;   /* -1: first session on this save */
  sess162c={t0:now162c()};log162c("s",away);alive162c()}
const isoOf162c=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function end162c(){if(!sess162c)return;const t=now162c();log162c("e",Math.max(0,t-sess162c.t0),lastScr162c());alive162c();sess162c=null}
/* pagehide / hidden: record before the game's own flush (capture listeners run first), so the flush saves it */
let hid162c=0;
document.addEventListener("visibilitychange",()=>{try{
  if(document.visibilityState==="hidden"){hid162c=now162c();end162c()}
  else if(!sess162c){const t=T162c();const last=t&&t.ev[t.ev.length-1];
    if(last&&last[1]==="e"&&hid162c&&now162c()-hid162c<GAP162c){t.ev.pop();sess162c={t0:now162c()-(last[2]||0)};alive162c()}   /* a short break continues the session */
    else start162c()}}catch(_){}},true);
addEventListener("pagehide",()=>{try{end162c()}catch(_){}},true);
setInterval(()=>{try{if(sess162c&&document.visibilityState!=="hidden")alive162c()}catch(_){}},60000);   /* bookkeeping only, never shown as a timer */
function bus162c(){if(!window.HZbus)return setTimeout(bus162c,500);
  HZbus.on("answer",e=>{try{const r=dayRow162c();if(!r)return;const k=String(e&&e.kind||"");const id=String(e&&e.id||"");
    r[0]++;if(/^su:/.test(id)||k==="luck")r[4]++;else if(k==="cold"||k==="prod")r[1]++;else if(k==="recent"||k==="audio")r[2]++;else if(k==="help")r[3]++;alive162c()}catch(_){}});
  HZbus.on("camp125",e=>{try{if(e&&e.step)log162c("k",+e.day||0,String(e.step).slice(0,12))}catch(_){}})}
bus162c();
/* ---------- C2: «📊 Mis sesiones» ---------- */
function stats162c(){const t=T162c()||{ev:[],d:{}};const ev=t.ev;
  const ss=ev.filter(e=>e[1]==="s"),es=ev.filter(e=>e[1]==="e");
  const td=day162c(),last7=new Set();
  ss.forEach(e=>{const k=isoOf162c(new Date(e[0]*1000));if(ddiff162c(k,td)<7&&ddiff162c(k,td)>=0)last7.add(k)});
  Object.keys(t.d).forEach(k=>{if(t.d[k][0]>0&&ddiff162c(k,td)<7&&ddiff162c(k,td)>=0)last7.add(k)});
  const st0=ss.map(e=>e[0]).slice(-21);const gaps=[];for(let i=1;i<st0.length;i++)gaps.push(st0[i]-st0[i-1]);
  const durs=es.map(e=>e[2]).filter(x=>x>=0).slice(-10);
  let all=0,cold=0;Object.keys(t.d).forEach(k=>{if(ddiff162c(k,td)<7){const r=t.d[k];all+=r[0]-(r[4]||0);cold+=r[1]}});
  let camp=0;try{const c=st.p122&&st.p122.campana;if(c&&c.days)for(const k in c.days)if(c.days[k]&&c.days[k].done)camp=Math.max(camp,+k)}catch(_){}
  const w=ev.filter(e=>e[1]==="w"),yes=w.filter(e=>e[2]==="si").length,why={};w.forEach(e=>{if(e[3]&&e[3]!=="-")why[e[3]]=(why[e[3]]||0)+1});
  return{sessions:ss.length,ended:es.length,days7:last7.size,gap:gaps.length?gaps.reduce((a,b)=>a+b,0)/gaps.length:null,
    mins:durs.length?durs.reduce((a,b)=>a+b,0)/durs.length/60:null,all,cold,camp,want:w.length,yes,why,n:ev.length}}
const fmtGap162c=s=>s==null?"—":s<3600?Math.max(1,Math.round(s/60))+" min":s<86400*1.5?(Math.round(s/360)/10).toString().replace(".",",")+" h":(Math.round(s/8640)/10).toString().replace(".",",")+" días";
const WHY162c={fam:"La familia",jue:"Los juegos",nada:"Nada"};
function render162c(){const v=document.getElementById("view");if(!v)return;const S=stats162c();
  const empty=S.ended===0&&S.all===0&&S.want===0;
  const row=(es,en,val)=>`<div class="item r162c"><div><span>${es}<span class="en154">${en}</span></span></div><b class="v162c">${val}</b></div>`;
  const top=Object.keys(S.why).sort((a,b)=>S.why[b]-S.why[a])[0];
  v.innerHTML=`<div class="stack ms162c"><div class="row" style="justify-content:space-between;align-items:center"><h2 class="pix" style="margin:0">📊 Mis sesiones<span class="en154">My sessions</span></h2>
   <button class="btn sm" id="msb162c" data-back>Volver al menú<span class="en154">Back to the menu</span></button></div>
   <div class="win ${empty?"stack":"g162c"}">${empty?`<div><b>Sin datos todavía.</b><span class="en154">No data yet.</span></div><div class="small muted">Juega un rato y vuelve: aquí vas a ver tus propios números.<span class="en154">Play a while and come back: your own numbers show up here.</span></div>`:
    row("Días que jugaste (últimos 7)","Days you played (last 7)",S.days7+" de 7")+
    row("Pausa promedio entre sesiones","Average break between sessions",fmtGap162c(S.gap))+
    row("Minutos por sesión (promedio)","Minutes per session (average)",S.mins==null?"—":Math.max(1,Math.round(S.mins))+" min")+
    row("Respuestas de memoria (7 días)","Answers from memory (7 days)",S.all?Math.round(100*S.cold/S.all)+" % · "+S.cold+" de "+S.all:"—")+
    row("Vas en La Campaña","Where you are in La Campaña",S.camp?"Día "+S.camp+" de 30":"—")+
    row("¿Vuelves mañana?","Coming back tomorrow?",S.want?"Sí "+S.yes+" de "+S.want+(top?" · "+WHY162c[top]:""):"—")}</div>
   <div class="small muted">Todo esto se queda en este dispositivo: nada se sube a internet.<span class="en154">All of this stays on this device. Nothing goes online.</span></div></div>`;
  const b=v.querySelector("#msb162c");b.onclick=()=>{try{openScreen(renderMenu)}catch(_){}};setTimeout(()=>{try{b.focus({preventScroll:true})}catch(_){}},160)}
window.HZdetalles162c=()=>{try{openScreen(renderDet162c)}catch(_){}};
window.HZsesiones162c=()=>{try{openScreen(render162c)}catch(_){}};
/* ---------- C1: one headline progress line in the ☰ menu ---------- */
let det162c={};
function renderDet162c(){const v=document.getElementById("view");if(!v)return;const D=det162c||{};
  const line=(es,en,val,extra)=>`<div class="item l162c"><div><span>${es}<span class="en154">${en}</span></span>${extra||""}</div><b class="v162c">${val}</b></div>`;
  v.innerHTML=`<div class="stack ms162c hz-nogl"><div class="row" style="justify-content:space-between;align-items:center"><h2 class="pix" style="margin:0">📊 Más detalles<span class="en154">More details</span></h2>
   <button class="btn sm" id="mdk162c" data-back>Volver al menú<span class="en154">Back to the menu</span></button></div>
   <div class="small muted">Tu progreso real es el rango 🎖. Esto es para los curiosos.<span class="en154">Your real progress is the 🎖 rank. This is for the curious.</span></div>
   <div class="win g162c">`+
    (D.pts!=null?line("📈 Puntaje Horizonte","Horizonte score",E162c(D.pts)+" / 1000",`<div class="small muted">Escala propia del juego: no es el SIELE ni ningún otro examen oficial.<span class="en154">The game's own scale, not the SIELE or any official exam.</span></div>`):"")+
    (D.etapa?line("🥂 Camino al brindis","Road to the toast",E162c(D.etapa)):"")+
    (D.brj!=null?line("🧭 Brújula","Compass: your coach's estimate",E162c(D.brj)+"/100",D.brjGo?`<button class="btn sm" id="brb162c">Ver la Brújula<span class="en154">See the compass</span></button>`:""):"")+
    (D.plan!=null?line("📅 Días del plan","Plan days",E162c(D.plan)):"")+`</div></div>`;
  const k=v.querySelector("#mdk162c");k.onclick=()=>{try{openScreen(renderMenu)}catch(_){}};
  const bb=v.querySelector("#brb162c");if(bb)bb.onclick=()=>{try{D.brjGo.call(bb)}catch(_){}};
  setTimeout(()=>{try{k.focus({preventScroll:true})}catch(_){}},160)}
const num162c=(t,re)=>{const m=String(t||"").match(re);return m?m[1]:null};
function menu162c(){try{const hb=document.getElementById("hoyBox");if(!hb)return;
  const P=window.HZparche122&&HZparche122.state?HZparche122.state():null,RK=window.HZparche122&&HZparche122.RK;
  /* read the secondary values from what the game drew (hidden or not), then hide those copies; runs again 300 ms later because
     the Spanish-first text passes and fx115 finish after the render */
  const sr=document.getElementById("scoreRow");const pts=sr?num162c(sr.querySelector("b")&&sr.querySelector("b").textContent,/(\d+)/):null;
  if(sr){sr.classList.add("x162c");const nx=sr.nextElementSibling;if(nx&&/SIELE/.test(nx.textContent))nx.classList.add("x162c")}
  let etapa=null;hb.querySelectorAll(".chip").forEach(c=>{const m=c.textContent.trim().match(/^(?:Etapa|Stage) (\d+) \/ (?:Etapa |Stage )?(\d+)$/);if(m){etapa="Etapa "+m[1]+" / Etapa "+m[2];c.classList.add("x162c")}});
  const brjBtn=document.getElementById("hoyK46"),brjRow=brjBtn&&brjBtn.closest("#hoyBox > .row");let brj=null;
  if(brjRow){brj=num162c(brjRow.textContent,/(\d+)\s*\/\s*100/);brjRow.classList.add("x162c")}
  const plan=num162c((hb.querySelector(".hide126")||{}).textContent,/(\d+)\s*(?:días de plan|plan days)/);
  const rk=P&&RK?RK[P.rank]:null,nx=P&&RK?RK[P.rank+1]:null,fp=P?Math.round(P.fp):0;
  const headH=`<span class="h162c"><b>🎖 ${E162c(rk?rk[0]:"Turista")} · ${fp} FP</b><span class="en154">${E162c(rk?rk[1]:"Tourist")} · your rank (Fluidez Parche, 0-1000)</span>`+
    (nx?`<span class="small muted">Próximo rango: ${E162c(nx[0])} · desde ${nx[2]} FP<span class="en154">Next rank: ${E162c(nx[1])}, at ${nx[2]} FP</span></span>`:"")+`</span>`;
  /* «📊 Más detalles» opens its own small screen (always fits, B goes back to the menu); the values are the ones read above */
  det162c={pts,etapa,brj,plan,brjGo:brjBtn&&typeof brjBtn.onclick==="function"?brjBtn.onclick:null};
  let head=hb.querySelector("#hd162c");
  if(!head){head=document.createElement("div");head.id="hd162c";head.className="hz-nogl";
    head.innerHTML=`<span class="h162c"></span><button class="btn sm" id="mdb162c">📊 Más detalles<span class="en154">More details</span></button>`;
    const first=hb.firstElementChild;if(first)first.after(head);else hb.prepend(head);
    head.querySelector("#mdb162c").onclick=e=>{e.preventDefault();try{openScreen(renderDet162c)}catch(_){}}}
  const hs=head.querySelector(".h162c");if(hs.dataset.h!==headH){const n=document.createElement("span");n.className="h162c";n.innerHTML=headH.replace(/^<span class="h162c">|<\/span>$/g,"");n.dataset.h=headH;hs.replaceWith(n)}
  ajustes162c()}catch(e){window.HZ162cErr=String(e&&e.stack||e)}}
function ajustes162c(){const a=document.getElementById("hzsec3");if(!a||a.querySelector("#ms162c"))return;
  const it=document.createElement("div");it.className="item";
  it.innerHTML=`<div><span>📊 Mis sesiones<span class="en154">My sessions</span></span><div class="small muted">Solo en este dispositivo · on this device only</div></div><button class="btn sm" id="ms162c">Ver<span class="en154">See</span></button>`;
  const h=a.querySelector(":scope > h2");if(h&&h.nextSibling)a.insertBefore(it,h.nextSibling);else a.appendChild(it);
  it.querySelector("#ms162c").onclick=()=>window.HZsesiones162c()}
function wrapMenu162c(){try{if(typeof renderMenu!=="function"||renderMenu.__z162c)return;const rm=renderMenu;
  renderMenu=function renderMenu162c(){const r=rm.apply(this,arguments);menu162c();setTimeout(menu162c,300);return r};renderMenu.__z162c=1}catch(_){}}
wrapMenu162c();
/* ---------- C3: stop card: log the choice, ask on every 3rd card ---------- */
const Q1_162c=`<div class="q162c" data-q="1"><div><b>¿Vuelves mañana?</b> <span class="small muted">(opcional)</span><span class="en154">Coming back tomorrow? (optional)</span></div>
  <div class="qr162c"><button class="btn sm" data-k="q162c" data-pd130b="1" data-v="si">Sí<span class="en154">Yes</span></button><button class="btn sm" data-k="q162c" data-pd130b="1" data-v="nose">No sé<span class="en154">Not sure</span></button></div></div>`;
const Q2_162c=`<div><b>¿Qué te gustó más?</b><span class="en154">What did you like most?</span></div>
  <div class="qr162c"><button class="btn sm" data-k="q162c" data-pd130b="1" data-v="fam">La familia<span class="en154">The family</span></button><button class="btn sm" data-k="q162c" data-pd130b="1" data-v="jue">Los juegos<span class="en154">The games</span></button><button class="btn sm" data-k="q162c" data-pd130b="1" data-v="nada">Nada<span class="en154">Nothing</span></button></div>`;
/* on the pad the card is driven by fx161a's ring (class f161a). The question buttons carry data-pd130b, like fx161a's «Guardar y parar»
   and 🔊, so the shared pad layer (pd130) never moves DOM focus onto them: its own D-pad focus would fight the ring and A would
   click «Seguir jugando». No DOM focus moves on the pad; on mouse / keyboard the focus follows the question. */
const pad162c=had=>!!had||document.body.dataset.input==="pad";
/* Two pad layers drive the stop card: fx161a's ring (list order, clicks on the release of A) and, when Emily's box is closed, the shared
   pad layer pd130 (spatial D-pad on DOM focus, clicks on the press). While a question is on the card, DOM focus follows the ring every
   frame so both pick the same button; the click guard in card162c drops the second click of the same A. */
function sync162c(d,sec){const f=()=>{if(!d.isConnected||!sec.isConnected)return;
  if(document.body.dataset.input==="pad"){const r=d.querySelector("button.f161a");if(r&&document.activeElement!==r){try{const P=window.PD130pad;if(P&&P.setFocus)P.setFocus(r);else r.focus({preventScroll:true})}catch(_){}}}
  requestAnimationFrame(f)};requestAnimationFrame(f)}
function card162c(d){if(!d||d.__z162c)return;d.__z162c=1;const t=T162c();if(!t)return;t.sc++;
  /* one A = one click. With Emily's box closed, pd130 clicks on the press and fx161a on the release: «Guardar y parar» then had its
     «Guardado ✓» card closed at once by the release (seen in s147 too), and an answer here would also pick the next question's button */
  const G={t:-1e9};d.addEventListener("click",e=>{const n=performance.now();if(n-G.t<450){e.stopImmediatePropagation();e.preventDefault();return}G.t=n},true);
  d.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button");if(!b||b.closest(".q162c"))return;
    if(b.dataset.k==="go"||b.dataset.k==="stop"){log162c("c",b.dataset.k);if(b.dataset.k==="go")save162c()}},true);
  if(t.sc%3!==0){save162c();return}
  const inn=d.querySelector(".in114"),row=inn&&inn.querySelector(".row114");if(!row)return;
  const q=document.createElement("div");q.className="q162c";q.innerHTML=Q1_162c;const sec=q.firstElementChild;inn.insertBefore(sec,row);sync162c(d,sec);
  let a1=null,t1=0;
  sec.addEventListener("click",e=>{const b=e.target.closest("button");e.stopPropagation();if(!b)return;
    /* the pad layer clicks on the press and fx161a's ring again on the release: one answer per A */
    if(performance.now()-t1<450)return;t1=performance.now();
    const L=[...d.querySelectorAll("button")].filter(x=>!x.disabled&&x.getClientRects().length),slot=L.indexOf(b),had=b.classList.contains("f161a");
    if(sec.dataset.q==="1"){a1=b.dataset.v;sec.dataset.q="2";sec.innerHTML=Q2_162c;
      /* keep the pad cursor on the same slot (fx161a's ring index stays valid): «Sí» lands on «La familia», «No sé» on «Los juegos» */
      const L2=[...d.querySelectorAll("button")].filter(x=>!x.disabled&&x.getClientRects().length),nb=L2[slot];
      if(nb){if(had)nb.classList.add("f161a");if(!pad162c(had))try{nb.focus({preventScroll:true})}catch(_){}}}
    else{log162c("w",a1||"-",b.dataset.v||"-");save162c();sec.dataset.q="3";
      sec.innerHTML=`<div><b>¡Gracias!</b> Queda guardado solo en este dispositivo.<span class="en154">Thanks! Saved on this device only.</span></div>`;
      const go=d.querySelector('button[data-k="go"]');if(go&&!pad162c(had))try{go.focus({preventScroll:true})}catch(_){}}});
  /* fx114 focuses the first button at 50 ms: on mouse / keyboard keep it on «Seguir jugando», not on «Sí» */
  setTimeout(()=>{try{const a=document.activeElement;if(a&&sec.contains(a)){const go=d.querySelector('button[data-k="go"]');if(go)go.focus({preventScroll:true})}}catch(_){}},90);
  save162c()}
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.id==="stop114")try{card162c(n)}catch(_){}}).observe(document.body,{childList:true});
/* ---------- boot ---------- */
start162c();
window.HZtel162c={log:log162c,stats:stats162c,T:T162c,start:start162c,end:end162c,menu:menu162c};
window.HZ162cok=true;
})();
