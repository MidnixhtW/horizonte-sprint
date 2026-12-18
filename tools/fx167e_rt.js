/* fx167e runtime (s167 Dre fix loop 2, agent e: learning loop and flow). One shared scope: every top-level name ends in 167e,
   all inside one IIFE. No chance (seeded hashes only), no player timers, no typing, no mic, recorded clips only.
   1  HZwb167e: after 3 or more days away, Emily greets you warmly on the map and the flow's first step «¿Te acuerdas?» really runs:
      3-4 phrases from last time, audio first (text hidden), pick what you heard from Spanish options. Never a word about the gap.
   2  HZrepSize167e (also window.HZrepasoSize164, the hook fx164e1 asks): the flow says how long La Campaña's Repaso is.
   3  La Tienda / Mandados D-pad: Up and Down move to the nearest control above / below on screen (Up from «Charlar» reaches the
      item grid, Down never sticks on «◀», Up from «Jugar» reaches «Mándaselo»); Down at the bottom wraps to the first item.
   4  Pensar (Don Abel): the opening is Spanish first, English as a small sub-line.
   5  Daily Op: Spanish-first prompts (fx160b's frames), Spanish labels, «no do-overs» is gone and leaving keeps your place.
   6  Advisor row 70: the Daily Op note «El saludo costeño de siempre…» reads «Un saludo muy de la Costa…». */
(function(){
"use strict";
if(window.HZ167e)return;window.HZ167e=1;
const E167e=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const td167e=()=>{try{return today()}catch(_){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}};
const sv167e=()=>{try{save()}catch(_){}};
const V167e=()=>document.getElementById("view");
const VM167e=()=>{try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return window.HZvm88||{}};
function h167e(s){s=String(s);let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function sh167e(a,seed){let h=h167e(seed)||1;a=a.slice();for(let i=a.length-1;i>0;i--){h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;const j=h%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const dd167e=(a,b)=>Math.round((Date.parse(b+"T12:00:00")-Date.parse(a+"T12:00:00"))/864e5);

/* ================= 1. welcome back ================= */
const WARM167e="¡Qué alegría verte, mi amor! Vamos suave: primero un «¿Te acuerdas?» cortico y después seguimos. (So good to see you, love! Let's ease in: a short «¿Te acuerdas?» first, then we carry on. X starts it.)";
const WARM0167e="¡Qué alegría verte, mi amor! Vamos suave, sin afán. (So good to see you, love! Let's take it easy, no rush.)";
/* the last day the game was open, read before fx118's loop moves st.ai118.lastSeen to today */
function last167e(){try{const t=td167e(),a=st.ai118||{};let p=a.lastSeen&&a.lastSeen<t?a.lastSeen:"";
    if(!p){const ks=Object.keys(a.days||{}).filter(k=>k<t).sort();p=ks[ks.length-1]||""}
    if(!p&&st.flow164&&st.flow164.d&&st.flow164.d<t)p=st.flow164.d;return p}catch(_){return ""}}
function init167e(){try{const t=td167e(),p=last167e(),gap=p?dd167e(p,t):0,w=st.wb167e;
    if(gap>=3&&!(w&&w.d===t)){st.wb167e={d:t,gap,done:0,greet:0};
      /* one welcome, not two: fx118's «La última vez…» card stands down today (its three phrases are this recall) */
      try{st.ai118=st.ai118||{};st.ai118.ret162=t}catch(_){}sv167e()}}catch(_){}}
init167e();
/* what you heard last time: voiced phrases you met before today, then the family's voiced questions from the trees of days you
   already played (La Campaña's trees are fully voiced). {id, es (shown), raw (clip key), en} */
const fixR167e=s=>String(s==null?"":s).replace(/se[ñn]ora(\s+Rina)/g,"señorita$1");
function heard167e(){const out=[],vm=VM167e(),t=td167e(),seen=new Set();
  try{const C=window.HZcampana124;(C&&C.recent?C.recent(10)||[]:[]).forEach(p=>{if(p&&p.voiced&&p.raw&&vm[p.raw]&&!seen.has(p.raw)){seen.add(p.raw);out.push({id:"cp:"+p.id,es:p.es,raw:p.raw,en:p.en})}})}catch(_){}
  try{const M=window.HZmi124,D=(st.p122&&st.p122.campana&&st.p122.campana.days)||{};
    const met=n=>{const r=D[n];if(!r||!r.st)return false;return Object.keys(r.st).some(k=>typeof r.st[k]==="string"&&r.st[k]<t)};
    ((M&&M.trees)||[]).filter(T=>T&&met(T.day)).sort((a,b)=>b.day-a.day).forEach(T=>(T.questions||[]).forEach((q,i)=>{const raw=String(q.es||"").trim();
      if(!raw||/^\(/.test(raw)||!vm[raw]||seen.has(raw))return;seen.add(raw);out.push({id:"wb167e:"+T.id+"."+i,es:fixR167e(raw),raw,en:fixR167e(q.en||"")})}))}catch(_){}
  return out}
function items167e(){return heard167e().slice(0,4)}
function pending167e(){const w=st.wb167e;return !!(w&&w.d===td167e()&&!w.done)}
function todo167e(){return pending167e()&&items167e().length>=2}
let WB167e=null;
/* wrong options of the same kind as the line (a family question among family questions, a phrase among phrases) and of similar
   length, so «the one that sounds like the family» or «the longest» never gives it away: only the ear does */
function pool167e(p){const vm=VM167e(),out=[];
  if(/^cp:/.test(p.id)){try{(window.HZcampana124.recent(30)||[]).forEach(x=>out.push(x.es))}catch(_){}return out}
  try{((window.HZmi124&&HZmi124.trees)||[]).forEach(T=>(T.questions||[]).forEach(q=>{const raw=String(q.es||"").trim();if(raw&&!/^\(/.test(raw)&&vm[raw])out.push(fixR167e(raw))}))}catch(_){}return out}
const wc167e=t=>String(t).trim().split(/\s+/).length;
function opts167e(p,i){const pool=pool167e(p),n=wc167e(p.es);
  const seen=new Set([p.es]),ds=[];for(const t of sh167e(pool,p.id+":"+td167e()+":"+i).sort((a,b)=>Math.min(3,Math.abs(wc167e(a)-n))-Math.min(3,Math.abs(wc167e(b)-n)))){if(!t||seen.has(t)||/[\[(]/.test(t))continue;seen.add(t);ds.push(t);if(ds.length>=2)break}
  if(ds.length<2)return null;return sh167e([{t:p.es,ok:true}].concat(ds.map(t=>({t,ok:false}))),"o"+p.id+td167e())}
function run167e(){const L=items167e();if(L.length<2){try{if(st.wb167e)st.wb167e.done=1;sv167e()}catch(_){}try{return window.HZrecuerda&&HZrecuerda()}catch(_){return}}
  const R=L.map((p,i)=>({p,o:opts167e(p,i)})).filter(x=>x.o);if(R.length<2){try{st.wb167e.done=1;sv167e()}catch(_){}try{return window.HZrecuerda&&HZrecuerda()}catch(_){return}}
  WB167e={R,i:0,pick:null,ok:0,t0:0};try{openScreen(render167e)}catch(_){render167e()}}
function play167e(t){try{if(t&&VM167e()[t])window.HZplaySeq([t])}catch(_){}}
function finish167e(){try{if(st.wb167e)st.wb167e.done=1;if(st.in48)st.in48.ta=td167e();sv167e()}catch(_){}}
function render167e(){const v=V167e(),W=WB167e;if(!v||!W)return;
  if(W.i>=W.R.length){finish167e();
    v.innerHTML=`<div class="stack e108 hz-nogl" id="wb167e"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">☕ ¿Te acuerdas?</h1><button class="btn sm" id="wbx167e" data-back="1" aria-label="Volver · Back">◀ Volver</button></div>
     <div class="win stack"><div><b>Emily:</b> <span lang="es">¡Eso! Lo de la última vez sigue ahí. ${W.ok>=Math.ceil(W.R.length/2)?"Se te quedó.":"Con un repasito más, se te queda."}</span><span class="en154">That's it! What you met last time is still there.${W.ok>=Math.ceil(W.R.length/2)?" It stuck.":" One more little review and it'll stick."}</span></div><!-- s168 advisor_167 row 11 -->
     <div class="small">✔ ${W.ok} de ${W.R.length} <span class="en154">right</span></div>
     <button class="btn gold wide" id="wbgo167e">▶ Siguiente paso<span class="en154">Next step</span></button></div></div>`;
    const go=()=>{WB167e=null;try{toWorld()}catch(_){}setTimeout(()=>{try{window.HZnext&&HZnext()}catch(_){}},80)};
    document.getElementById("wbgo167e").onclick=go;document.getElementById("wbx167e").onclick=()=>{WB167e=null;try{toWorld()}catch(_){}};
    setTimeout(()=>{try{document.getElementById("wbgo167e").focus({preventScroll:true})}catch(_){}},60);return}
  const x=W.R[W.i],P=W.pick;
  const opts=x.o.map((o,j)=>{let c="";if(P!=null){if(o.ok)c=" ok";else if(j===P)c=" no"}return `<button class="opt${c}" data-wb167e="${j}" ${P!=null?"disabled":""}><span class="c108" lang="es">${E167e(o.t)}</span></button>`}).join("");
  const fb=P==null?"":`<div class="why ${x.o[P].ok?"ok":"no"}"><b>${x.o[P].ok?"✔ ¡Eso!":"Casi. Era esta:"}</b> <span lang="es">«${E167e(x.p.es)}»</span><span class="en154">${E167e(x.p.en)}${x.o[P].ok?"":" · same progress, it comes back"}</span></div>
     <button class="btn gold wide" id="wbn167e">${W.i+1<W.R.length?"Siguiente ▶":"Ver cómo te fue ▶"}</button>`;
  v.innerHTML=`<div class="stack e108 hz-nogl" id="wb167e"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">☕ ¿Te acuerdas? · ${W.i+1}/${W.R.length}</h1><button class="btn sm" id="wbx167e" data-back="1" aria-label="Volver · Back">◀ Volver</button></div>
   <div class="win stack no76"><div lang="es">Una frase de la última vez. Escucha y escoge lo que oíste.<span class="en154">A line from last time. Listen and pick what you heard.</span></div>
   ${P==null?`<div class="sr-hid" style="text-align:center">🔊 · · · · ·</div>`:""}<button class="btn sm" id="wbp167e" aria-label="Oír otra vez">🔊 Otra vez</button>
   <div class="opts">${opts}</div>${fb}</div></div>`;
  v.querySelectorAll("[data-wb167e]").forEach(b=>b.onclick=()=>pick167e(+b.dataset.wb167e));
  document.getElementById("wbp167e").onclick=()=>play167e(x.p.raw);
  const n=document.getElementById("wbn167e");if(n)n.onclick=()=>{W.i++;W.pick=null;render167e()};
  document.getElementById("wbx167e").onclick=()=>{if(W.i>0||W.pick!=null)finish167e();WB167e=null;try{toWorld()}catch(_){}};
  if(P==null){W.t0=Date.now();setTimeout(()=>play167e(x.p.raw),250)}
  setTimeout(()=>{try{const f=n||v.querySelector("[data-wb167e]:not([disabled])");f&&f.focus({preventScroll:true})}catch(_){}},60)}
function pick167e(j){const W=WB167e;if(!W||W.pick!=null)return;const x=W.R[W.i],o=x.o[j];if(!o)return;W.pick=j;const ok=!!o.ok;if(ok)W.ok++;
  const ms=W.t0?Date.now()-W.t0:null;
  try{window.HZbr90&&HZbr90.ans(x.p.id,1,ok,"audio",x.o.length)}catch(_){}
  try{window.HZbus&&HZbus.emit("p122",{mod:"wb167e",pillar:"oido",ok,ms,chunk:x.p.raw,dialect:"costeno",said:false})}catch(_){}
  try{ok?sfx.ok(1):sfx.tap()}catch(_){}if(W.i===0){try{if(st.wb167e)st.wb167e.ans=1;sv167e()}catch(_){}}
  render167e();setTimeout(()=>play167e(x.p.raw),200)}
window.HZwb167e={todo:todo167e,run:run167e,pending:pending167e,items:items167e,last:last167e,state:()=>st.wb167e||null,warm:WARM167e};
/* Emily's first line on the map today starts warm (her day line follows) */
try{if(typeof dialog==="function"){dialog=(function(prev){return function(lines,cb){try{const w=st.wb167e;
    if(w&&pending167e()&&!w.greet&&Array.isArray(lines)&&lines[0]&&lines[0].who==="Emily"&&typeof mode!=="undefined"&&mode==="world"){w.greet=1;sv167e();lines=[{who:"Emily",t:todo167e()?WARM167e:WARM0167e}].concat(lines)}}catch(_){}
    return prev.call(this,lines,cb)}})(dialog)}}catch(_){}
/* if Emily's day line already played today, she still says hello once the barrio is calm */
(function greetLater167e(n){setTimeout(()=>{try{const w=st.wb167e;if(!w||!pending167e()||w.greet)return;
  const calm=typeof mode!=="undefined"&&mode==="world"&&!(typeof dlgOpen!=="undefined"&&dlgOpen)&&V167e()&&V167e().hidden;
  if(calm&&st.ai118&&st.ai118.brief===td167e()){dialog([{who:"Emily",t:todo167e()?WARM167e:WARM0167e}]);return}}catch(_){}if(n>0)greetLater167e(n-1)},3000)})(20);

/* ================= 2. the flow says how long La Campaña's Repaso is ================= */
window.HZrepSize167e=function(){try{const C=window.HZcampana124,T=C&&C.today&&C.today();if(T&&T.step&&T.step.k==="repaso"){
    const P=window.HZp122_campana_test&&HZp122_campana_test.repasoPlan;return P?P(T.day).length:(+T.due||0)}}catch(_){}return 0};
if(typeof window.HZrepasoSize164!=="function")window.HZrepasoSize164=window.HZrepSize167e;

/* ================= 3. La Tienda / Mandados D-pad ================= */
function shopView167e(v){return !!(v&&!v.hidden&&(v.querySelector("#s132shRoot")||v.querySelector("#s153Root")||v.querySelector("#s153Mand")))}
function vis167e(e){if(!e||e.disabled)return false;const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<=0||r.top>=innerHeight)return false;
  try{const cs=getComputedStyle(e);if(cs.visibility==="hidden"||cs.display==="none")return false}catch(_){}return true}
function nav167e(v,cur,dir){const L=[...v.querySelectorAll("button,[tabindex]:not([tabindex='-1'])")].filter(vis167e);if(!L.length)return null;
  if(!cur||L.indexOf(cur)<0)return L.find(b=>!b.matches("[data-back],[data-s132a=back],[data-s153a=back]"))||L[0];
  const c=cur.getBoundingClientRect(),cy=(c.top+c.bottom)/2,cx=(c.left+c.right)/2;
  const cand=L.filter(b=>{if(b===cur)return false;const r=b.getBoundingClientRect(),y=(r.top+r.bottom)/2;return dir<0?(r.bottom<=c.top+6&&y<cy-8):(r.top>=c.bottom-6&&y>cy+8)});
  /* the nearest row first (within 12 px), then the closest one sideways */
  const gap=b=>{const r=b.getBoundingClientRect();return dir<0?Math.max(0,c.top-r.bottom):Math.max(0,r.top-c.bottom)};
  const side=b=>{const r=b.getBoundingClientRect();return Math.max(0,r.left-c.right,c.left-r.right)*4+Math.abs((r.left+r.right)/2-cx)};
  if(cand.length){const g0=Math.min(...cand.map(gap));return cand.filter(b=>gap(b)<=g0+12).sort((a,b)=>side(a)-side(b))[0]}
  if(dir>0)return v.querySelector(".s132shcard:not([disabled])")&&vis167e(v.querySelector(".s132shcard:not([disabled])"))?v.querySelector(".s132shcard:not([disabled])"):L.find(b=>!b.matches("[data-back],[data-s132a=back],[data-s153a=back]"))||null;
  return null}
/* the pad router moves the ring first (its own nearest-in-direction pick) and then asks HZsc77 in the same frame (HZsc77 is asked
   every frame): on these screens the move is redone from where the ring was on the frame before, with the row-first rule above */
let pre167e=null;   /* the ring as it was on the last frame without a D-pad press */
/* other steps wrap HZsc77 after load (fx164b's face-button layer): this one is re-asserted as the outermost wrapper */
function padHook167e(){try{const prev=window.HZsc77;if(prev&&prev.__167e)return;
  const w=function(down,fe,setFocus){try{const u=down(12),d=down(13);if(!u&&!d){pre167e=document.activeElement}else{const v=V167e();if(shopView167e(v)){
      const now=document.activeElement,from=pre167e&&pre167e.isConnected&&vis167e(pre167e)?pre167e:now;
      /* «Charlar» alone on the last page of a long stall: Up turns back a page and lands on the last item, not on the vendor tabs */
      if(u&&from&&from.matches&&from.matches('[data-s132a="talk"],[data-s132a="sellv"]')&&v.querySelector(".s132shgrid")&&![...v.querySelectorAll(".s132shcard")].some(vis167e)){
        const pv=[...v.querySelectorAll("button")].find(b=>vis167e(b)&&/^◀/.test(b.textContent.trim()));
        if(pv){pv.click();setTimeout(()=>{try{const cs=[...V167e().querySelectorAll(".s132shcard")].filter(vis167e),t=cs[cs.length-1];if(t){if(typeof setFocus==="function")setFocus(t);else t.focus({preventScroll:true})}}catch(_){}},140);return true}}
      const t=nav167e(v,from,u?-1:1);if(t===now)return true;if(t){if(typeof setFocus==="function")setFocus(t);else t.focus({preventScroll:true});try{t.scrollIntoView({block:"nearest"})}catch(_){}return true}}}}catch(_){}
    return prev?prev.apply(this,arguments):false};w.__167e=1;window.HZsc77=w}catch(_){}}
padHook167e();[800,2500,6000].forEach(ms=>setTimeout(padHook167e,ms));

/* ================= 4. Pensar: Spanish-first opening ================= */
const LT167e={lt1:"Miles de palabras del inglés que terminan en -al, -ible y -ant son casi iguales en español. Ya te las sabes: solo hay que decirlas con sonido de español. Vamos a armar frases con ellas, pasito a pasito. Piensa cada respuesta, dila en voz alta y después mira.",
 lt2:"Tres verbos abren casi todas las puertas: quiero, puedo y tengo que. Después de ellos, el otro verbo va tal cual, sin cambiarlo. Muchos son la palabra en inglés más -ar: visitar, practicar, preparar.",
 lt3:"El -tion del inglés es -ción en español, y esas palabras son femeninas: la canción, la estación. Con esa sola regla hoy te ganas cientos de palabras.",
 lt4:"El español parte el «to be» del inglés en dos. No te aprendas una tabla. Hazte una sola pregunta: ¿es lo que algo es, o cómo o dónde está ahorita?",
 lt5:"Con los verbos en -ar, el «yo» del pasado termina en -é (hablé) y «él, ella o usted» en -ó (habló). Apóyate en esa última sílaba. Con -er e -ir es -í y -ió.",
 lt6:"Los que hablan con soltura unen las ideas. Cinco palabritas hacen casi todo el trabajo: porque, pero, entonces, aunque, cuando.",
 lt7:"Cuando quieres que otra persona haga algo, el segundo verbo cambia de vocal: hablar → hable, comer → coma. Siéntelo, no te lo aprendas de memoria.",
 lt8:"En la Costa, los sonidos del final se suavizan o se caen. No tienes que hablar así, pero entenderlo es la mitad de una charla de verdad.",
 lt9:"Para imaginar, el español junta dos formas: si + tuviera, fuera, pudiera, y después iría, compraría, haría.",
 lt10:"Cuando cuentas lo que alguien dijo, el verbo da un paso atrás: está → estaba, vendrá → vendría. Las órdenes y los pedidos llevan subjuntivo.",
 lt11:"Los que hablan muy bien llevan la charla con conectores. Estos cuatro te pasan de lo casual a lo formal.",
 lt12:"Los matices hacen que tu español suene natural: los «a lo mejor», los «por si acaso» y los «ojalá hubiera»."};
/* s168 advisor_167 rows 6-9, 12, 14: the Pensar openings and the «how it works» line, as the advisor wrote them */
const HOW167e=["Así funciona: lee la frase en inglés, ármala en español en tu cabeza, dila en voz alta y después mira. Tranquilo con los errores: esas frases vuelven después pa' repasar.","How it works: read the English, build the Spanish in your head, say it out loud, then check. Don't worry about mistakes: those lines come back later for review."];
/* Pensar lives in a closed scope: its opening is found on screen by its title (🧠 Pensar · <title> with the «Empezar» button) */
const LTT167e={"Palabras que ya sabes: -al, -ible, -ante":"lt1","Quiero, puedo, tengo que":"lt2","-tion es -ción":"lt3","Ser y estar sin tablas":"lt4","El pasado con -é y -ó":"lt5",
 "Conectores para sonar fluido":"lt6","Deseos y pedidos: el subjuntivo por intuición":"lt7","Sonar costeño":"lt8","Si tuviera... haría":"lt9","Lo que dijo: contar lo que otros dicen":"lt10",
 "Conectores de altura":"lt11","Matices: a lo mejor, por si acaso, ojalá hubiera":"lt12"};
function ltDress167e(){try{const v=V167e();if(!v||v.hidden||!document.getElementById("ltGo"))return;const h=v.querySelector("h1");if(!h)return;
    const tt=h.textContent.replace(/^\s*(🧠\s*)?Pensar\s*·\s*/,"").trim(),es=LT167e[LTT167e[tt]];
    const w=v.querySelector(".stack>.win");if(w&&es&&!w.__167e){const en=w.textContent.trim();w.__167e=1;w.innerHTML=`<span lang="es">${E167e(es)}</span><span class="en154">${E167e(en)}</span>`}
    const m=[...v.querySelectorAll(".small.muted")].find(x=>/^How it works/.test(x.textContent.trim()));if(m){m.innerHTML=`<span lang="es">${E167e(HOW167e[0])}</span><span class="en154">${E167e(HOW167e[1])}</span>`;m.classList.remove("muted")}}catch(_){}}

/* ================= 5. Daily Op: Spanish first, and your place is kept ================= */
const DOPMSG167e={"Correct.":["¡Eso!","Correct."],"Not quite.":["Casi.","Not quite."]};
function dopFrame167e(it){try{const q=String(it.q||"");let m=q.match(/^What does «(.+)» mean\?$/);if(m)return {es:"¿Qué quiere decir «"+m[1]+"»?",en:"What does «"+m[1]+"» mean?",t:""};
    const f=window.HZq160b?HZq160b(it,null):null;if(f&&f.t)f.t=String(f.t).replace(/^«"(.*)"»$/,"«$1»");return f||null}catch(_){return null}}
function dopDress167e(){try{const v=V167e();if(!v||typeof dopRun==="undefined")return;
    /* s168 advisor_167 row 10: «Reto del día», not «Op» */
    const lb=v.querySelector(".stack>.row .lbl");if(lb&&/^Daily Op #/.test(lb.textContent))lb.textContent=lb.textContent.replace(/^Daily Op #/,"Reto del día #");
    const h1=v.querySelector("h1.pix");if(h1&&/^Daily Op #/.test(h1.textContent))h1.textContent=h1.textContent.replace(/^Daily Op #/,"Reto del día #");
    const sl=v.querySelector(".slab");if(sl&&dopRun&&dopRun.qs&&!sl.__167e){const q=dopRun.qs[dopRun.i],f=q&&dopFrame167e(q.it);
      if(f){sl.__167e=1;sl.innerHTML=`<span class="f160b">${E167e(f.es)}</span>${f.en?`<span class="en154">${E167e(f.en)}</span>`:""}${f.t?`<span class="t160b hz-nogl${f.tq?" tq160b":""}">${E167e(f.t)}</span>`:""}`}}
    [...v.querySelectorAll(".small.muted")].forEach(x=>{if(/^One shot per day/.test(x.textContent.trim()))x.innerHTML=`<span lang="es">Cinco preguntas, las mismas todo el día. Si sales, sigues donde ibas.</span><span class="en154">Five questions, the same all day. If you leave, you pick up where you left off.</span>`});
    const b=v.querySelector(".why>b");if(b&&DOPMSG167e[b.textContent.trim()]){const r=DOPMSG167e[b.textContent.trim()];b.textContent=r[0]}
    const n=document.getElementById("dopn");if(n&&!n.__167e){n.__167e=1;const last=/See results/.test(n.textContent);n.innerHTML=(last?"Ver resultado ▶":"Siguiente ▶")+`<span class="en154">${last?"See results":"Next"}</span>`}
    const sh=document.getElementById("dopsh");if(sh&&!sh.__167e){sh.__167e=1;sh.innerHTML=`Copiar mi resultado<span class="en154">Copy my result</span>`}
    const p=v.querySelector("p.muted");if(p&&/today/.test(p.textContent)&&st.dop){const D=st.dop,k=(D.res||[]).filter(Boolean).length;p.innerHTML=`<span lang="es">${k}/5 hoy. Mañana sale otro reto.</span><span class="en154">${k}/5 today · a new one tomorrow</span>`}
  }catch(_){}}
function dopKeep167e(){try{const D=st.dop;if(!D)return;if(typeof dopRun!=="undefined"&&dopRun){D.run167e={d:td167e(),res:dopRun.res.slice(),i:dopRun.i,ans:dopRun.ans==null?null:dopRun.ans};sv167e()}
    else if(D.d===td167e()&&D.run167e){delete D.run167e;sv167e()}}catch(_){}}
try{if(typeof renderDailyOp==="function"){renderDailyOp=(function(prev){return function(){
    try{const D=st.dop,R=D&&D.run167e,t=td167e();
      if(typeof dopRun!=="undefined"&&!dopRun&&D&&D.d!==t&&R&&R.d===t&&Array.isArray(R.res)&&R.res.length){prev.apply(this,arguments);   /* rebuild today's five (deterministic), then go back to your place */
        if(dopRun){dopRun.res=R.res.slice(0,5);const n=dopRun.res.length;
          if(R.ans!=null&&R.i===n-1){dopRun.i=R.i;dopRun.ans=R.ans}else{dopRun.i=Math.min(4,n);dopRun.ans=n>=5?R.ans||0:null}}}}catch(_){}
    const r=prev.apply(this,arguments);dopKeep167e();dopDress167e();return r}})(renderDailyOp)}}catch(_){}

/* ================= 6. advisor row 70 (text only, no clip) ================= */
const SW167e=[["El saludo costeño de siempre. Respondes: «Aquí, tranquilo».","Un saludo muy de la Costa. Respondes: «Aquí, tranquilo»."]];
function swap167e(root){try{if(!root)return;const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=tw.nextNode())){const s=n.nodeValue;if(!s||s.indexOf("costeño de siempre")<0)continue;
    for(const [a,b] of SW167e)if(s.indexOf(a)>=0)n.nodeValue=s.split(a).join(b)}}catch(_){}}
try{const v=V167e();if(v){let q167e=0;new MutationObserver(()=>{if(q167e)return;q167e=1;Promise.resolve().then(()=>{q167e=0;swap167e(V167e());ltDress167e();padHook167e()})}).observe(v,{childList:true,subtree:true})}}catch(_){}

window.HZfx167e_test={h167e,sh167e,nav167e,opts:opts167e,pool:pool167e,shopView167e,dopFrame167e,LT167e,SW167e,init:init167e,dd:dd167e};
})();
