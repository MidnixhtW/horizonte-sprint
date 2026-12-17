/* fx162a runtime (s148, package A «Sentir el acierto»: answer feel and fiero). Listens to HZbus only; reads st.p122 read-only.
   A1  Three feedback tiers on every right answer, from the "answer" event's kind (fx120 emits it for every HZbr90.ans call):
       cold / prod (from memory, or said aloud from memory)  → gold «¡De memoria!» stamp + 2-note chime + a short hit-stop flash
       recent / audio (seen minutes ago, or picked by ear)    → small «✔ Bien»
       help / context / anything else, and luck-game rounds (su:) → no stamp. A miss shows nothing new (the screen's own «Casi» stays).
       In battles the stamp shows without the chime (battles have their own sounds). body.rm147 or prefers-reduced-motion: no flash, no motion.
   A2  The gold stamp carries «Hoy: N de memoria»: today's count of from-memory answers. It lives in its own small localStorage key
       (hz162a_hoy, {d:day, n}), never in the save, so it is true across relaunches on the same day and starts again tomorrow (no streak).
   A3  Fiero: a full-width wood banner and a fanfare for a «Sin red» boss win and a Parche rank-up only. Once per event: a boss win shows
       once per rank and day (a replay of a boss beaten on an earlier day shows nothing new); a rank-up shows once (rank read from st.p122.rank).
       A boss win that also lifts the rank is one banner, not two; fx122's own rank-up dialog is folded into it. It starts focused on «¡De una!»;
       pad A or B (or Enter / Escape) closes it. It waits while the stop card (#stop114) is open; the stamp yields to the stop card and the banner.
   Names end in 162a (one shared global scope). No chance anywhere. */
(function(){
if(window.HZ162aok)return;
const E162a=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const day162a=()=>{try{return today()}catch(_){return new Date().toISOString().slice(0,10)}};
const calm162a=()=>{try{return document.body.classList.contains("rm147")||!!(typeof st!=="undefined"&&st&&st.lessMotion147)||matchMedia("(prefers-reduced-motion: reduce)").matches}catch(_){return false}};
const tone162a=(f,d,ty,v,w)=>{try{if(typeof tone==="function")tone(f,d,ty,v,w)}catch(_){}};
const inBattle162a=()=>{try{return typeof mode!=="undefined"&&mode==="battle"}catch(_){return false}};
const blocked162a=()=>!!(document.getElementById("stop114")||document.getElementById("fi162a"));

/* ---------- A1: kind → tier ---------- */
function tier162a(e){if(!e||!e.ok)return "none";const id=String(e.id||"");
  if(/^su:/.test(id))return "none";   /* rounds inside the luck games: the stamp is for learning wins, never for chance */
  const k=e.kind||"cold";
  if(k==="cold"||k==="prod")return "gold";
  if(k==="recent"||k==="audio")return "ok";
  return "none"}

/* ---------- A2: today's from-memory count ---------- */
const KEY162a="hz162a_hoy";let mem162a=null;
function hoyGet162a(){const d=day162a();if(!mem162a){try{mem162a=JSON.parse(localStorage.getItem(KEY162a)||"null")}catch(_){mem162a=null}}
  if(!mem162a||mem162a.d!==d||!(mem162a.n>=0))mem162a={d,n:0};return mem162a}
function hoyAdd162a(){const h=hoyGet162a();h.n++;try{localStorage.setItem(KEY162a,JSON.stringify(h))}catch(_){}return h.n}

/* ---------- the stamp layer (above #view, under the stop card and every dialog) ---------- */
let st162a=null,tm162a=0,fl162a=null;
function layer162a(){if(st162a&&document.body.contains(st162a))return st162a;st162a=document.createElement("div");st162a.id="st162a";st162a.setAttribute("aria-live","polite");
  st162a.setAttribute("role","status");document.body.appendChild(st162a);return st162a}
function flash162a(){if(calm162a())return;try{if(!fl162a||!document.body.contains(fl162a)){fl162a=document.createElement("div");fl162a.id="fl162a";document.body.appendChild(fl162a)}
  fl162a.classList.remove("on162a");void fl162a.offsetWidth;fl162a.classList.add("on162a")}catch(_){}}
function chime162a(){tone162a(1318,.09,"triangle",.06,.12);tone162a(1976,.18,"triangle",.05,.21)}
function stamp162a(t,n){const L=layer162a();clearTimeout(tm162a);
  L.className=(t==="gold"?"g162a":"k162a")+(calm162a()?" calm162a":"");
  L.innerHTML=t==="gold"
    ?`<div class="in162a"><b class="h162a">⭐ ¡De memoria!</b><span class="n162a">Hoy: ${n} de memoria</span><span class="en154">From memory · ${n} today</span></div>`
    :`<div class="in162a"><b class="h162a">✔ Bien</b></div>`;
  L.hidden=false;void L.offsetWidth;L.classList.add("on162a");
  tm162a=setTimeout(()=>{L.classList.remove("on162a");tm162a=setTimeout(()=>{L.hidden=true},220)},t==="gold"?1500:900)}
function hide162a(){clearTimeout(tm162a);if(st162a){st162a.classList.remove("on162a");st162a.hidden=true}}
const S162a={last:null};
function onAns162a(e){try{const t=tier162a(e);S162a.last={id:e&&e.id,kind:e&&e.kind,ok:!!(e&&e.ok),tier:t};
  if(t!=="none"&&blocked162a()){hide162a();if(t==="gold")hoyAdd162a()}
  else if(t==="gold"){const n=hoyAdd162a();stamp162a("gold",n);if(!inBattle162a()){chime162a();flash162a()}}
  else if(t==="ok")stamp162a("ok",0)
  setTimeout(rankCheck162a,60)}catch(_){}}

/* ---------- A3: fiero banner ---------- */
const RKF162a=()=>{try{return(window.HZparche122&&HZparche122.RK)||null}catch(_){return null}};
const BOSSF162a=()=>{try{return(window.HZparche122&&HZparche122.BOSS)||null}catch(_){return null}};
const rankNow162a=()=>{try{return(st&&st.p122&&+st.p122.rank)||0}catch(_){return 0}};
let rank162a=-1;const seenBoss162a={};const Q162a=[];let open162a=null;
function fanfare162a(){[523,659,784].forEach(f=>tone162a(f,.42,"triangle",.05,.85));tone162a(1046,.7,"triangle",.07,1.15);tone162a(1568,.5,"triangle",.04,1.3)}
function bannerHTML162a(ev){const RK=RKF162a()||[],BS=BOSSF162a()||[];let h="";
  if(ev.boss){h+=`<div class="kk162a">⚔ Sin red · Jefe de rango ${ev.boss}</div>
    <h1 class="pix t162a" id="fi162aT">¡Superaste «${E162a(BS[ev.boss]||"el jefe")}»!</h1><div class="en154">You beat the rank boss.</div>`;
    if(!ev.rank&&ev.later)h+=`<div class="s162a">🎖 Para subir de rango, gánalo otra vez otro día.</div><div class="en154">For the rank, win it again on another day.</div>`}
  if(ev.rank&&RK[ev.rank]){const R=RK[ev.rank];
    h+=`${ev.boss?"":`<div class="kk162a">🎖 El Parche</div>`}<${ev.boss?"div":"h1"} class="${ev.boss?"r162a":"pix t162a"}" ${ev.boss?"":'id="fi162aT"'}>🎖 ¡Subiste de rango! <b>${E162a(R[0])}</b></${ev.boss?"div":"h1"}>
    <div class="en154">Rank up: ${E162a(R[1])}</div><div class="s162a">${E162a(R[3])}</div><div class="en154">${E162a(R[4])}</div>
    <div class="s162a">Emily: «¡Eche, mi amor! ¡Ya eres “${E162a(R[0])}”!»</div><div class="en154">“Wow, love! You're ‘${E162a(R[1])}’ now!”</div>`}
  else if(ev.boss)h+=`<div class="s162a">Emily: «¡Eso, mi amor! ¡Le cogiste el hilo sin subtítulos!»</div><div class="en154">“That's it, love! You followed it with no subtitles!”</div>`;
  return h}
function show162a(ev){if(open162a){Object.assign(open162a.ev,{boss:open162a.ev.boss||ev.boss,rank:Math.max(open162a.ev.rank||0,ev.rank||0),later:ev.later||open162a.ev.later});
    const b=open162a.el.querySelector(".b162a");if(b)b.innerHTML=bannerHTML162a(open162a.ev);return}
  if(document.getElementById("stop114")){Q162a.push(ev);return}
  hide162a();const old=document.getElementById("p122up");if(old&&ev.rank)old.remove();   /* fx122's rank-up dialog folds into this one */
  const prev=document.activeElement;const d=document.createElement("div");d.id="fi162a";d.className="fi162a"+(calm162a()?" calm162a":"");
  d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-labelledby","fi162aT");
  d.innerHTML=`<div class="bd162a"><div class="b162a">${bannerHTML162a(ev)}</div><button class="btn gold" id="fi162aOk" type="button">¡De una! <span class="pa162a" aria-hidden="true">A</span></button></div>`;
  document.body.appendChild(d);open162a={el:d,ev,t0:performance.now(),prev,pa:0,pb:0,was:{}};
  const ok=d.querySelector("#fi162aOk");ok.onclick=close162a;setTimeout(()=>{try{ok.focus()}catch(_){}},40);
  fanfare162a()}
function close162a(){const o=open162a;if(!o)return;open162a=null;try{o.el.remove()}catch(_){}
  try{if(o.prev&&document.body.contains(o.prev)&&o.prev.focus)o.prev.focus()}catch(_){}
  if(Q162a.length)setTimeout(()=>show162a(Q162a.shift()),250)}
/* rank-up: a rise in st.p122.rank (fx122 emits no rank-up event). The first read is the baseline. */
function rankCheck162a(){const r=rankNow162a();if(rank162a<0){rank162a=r;return}
  if(r>rank162a){rank162a=r;setTimeout(()=>show162a({rank:r}),120)}}
function onBoss162a(e){try{if(!e||!e.rank||!e.won||e.practice)return;const r=+e.rank,k=r+":"+day162a();
  rankCheck162a();   /* fx122's onBoss ran first: a rank this win unlocked is already in st.p122.rank (folded in by show162a) */
  if(seenBoss162a[k])return;seenBoss162a[k]=1;
  let bx=null;try{bx=st.p122.bossx||null}catch(_){}
  const wonBefore=bx&&bx.won&&bx.won[r]&&bx.won[r]<day162a();
  if(wonBefore&&rankNow162a()>=r)return;   /* a replay of a boss beaten on an earlier day, rank already held: the end screen is enough */
  let later=false;try{const s=window.HZparche122&&HZparche122.state();later=!!(s&&s.rank<r&&s.bossReady.indexOf(r)>=0)}catch(_){}
  setTimeout(()=>show162a({boss:r,later}),150)}catch(_){}}

/* pad: A or B (on release, after a short guard) closes the banner; the stop card's own ring is left alone */
function pad162a(){try{const o=open162a;if(o&&!document.getElementById("stop114")){const g=(navigator.getGamepads?[...navigator.getGamepads()]:[]).find(p=>p&&p.connected);
    if(g){const pr=i=>!!(g.buttons[i]&&g.buttons[i].pressed),now={a:pr(0),b:pr(1)},was=o.was;o.was=now;
      if(performance.now()-o.t0>450){if(now.a&&!was.a)o.pa=1;if(now.b&&!was.b)o.pb=1}
      if((o.pa&&was.a&&!now.a)||(o.pb&&was.b&&!now.b))close162a()}}
  if(!open162a&&Q162a.length&&!document.getElementById("stop114"))show162a(Q162a.shift())}catch(_){}
  requestAnimationFrame(pad162a)}
requestAnimationFrame(pad162a);
document.addEventListener("keydown",e=>{if(!open162a)return;const k=e.key;
  if(k==="Escape"||k==="Enter"||k===" "){e.preventDefault();e.stopImmediatePropagation();if(performance.now()-open162a.t0>250)close162a();return}
  if(k==="Tab"){e.preventDefault();try{open162a.el.querySelector("#fi162aOk").focus()}catch(_){}}else e.stopImmediatePropagation()},true);
/* the map's A (talk to a neighbour) does nothing while the banner is up */
try{if(typeof interact==="function"&&!interact.__z162a){const in0=interact;interact=function(){if(document.getElementById("fi162a"))return;return in0.apply(this,arguments)};interact.__z162a=1}}catch(_){}

const hook162a=()=>{if(!window.HZbus||!HZbus.on)return setTimeout(hook162a,400);
  HZbus.on("answer",onAns162a);HZbus.on("p122boss",onBoss162a);HZbus.on("p122",()=>setTimeout(rankCheck162a,60))};
hook162a();
setTimeout(rankCheck162a,200);setInterval(()=>{try{rankCheck162a()}catch(_){}},1500);
window.HZtier162a=tier162a;window.HZfiero162a=show162a;
window.HZ162a={state:()=>({last:S162a.last,hoy:hoyGet162a().n,rank:rank162a,open:!!open162a,queued:Q162a.length,stamp:st162a&&!st162a.hidden?st162a.className:null})};
window.HZ162aok=true;
})();
