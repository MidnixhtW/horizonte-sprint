/* ---------- 50. Escenas vivas y nivelación, 2026-11-30 ----------
   From the user's immersion spec, kept inside their standing rules (ILR levels, Cartagena, no device voice, no new audio).
   1  Adaptive placement: starts at the bridge band (listening, pragmatic replies, forms), steps up into probes when strong
      and down into survival checks when not, then shows a summary with strengths and where you start.
      Placement marks everything below your level as known (lessons, scenes, stories, bosses), so the next step is your frontier.
      Any lesson can be marked known from its notes.
   2  Scenes: English hidden by default (Y or a button shows it), X replays the line, "¿Me lo repite más despacio?" replays it slower,
      a slip gets the reaction and you keep going (or try again), LB/RB step through the words for their meaning, and a quick
      note from the lesson behind the scene is one tap away.
   4  Ear warmup before verb lessons: a short many-voice listening round plus sound notes.
   5  HUD shows your input: lines, scenes and words absorbed. El Café runs the relaxed review. Battles are "Sparring / Clásico". */
const S50=(st.in48=st.in48||{});S50.known=S50.known||{};
const strip50=t=>String(t==null?"":t).replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim();
let sv50=0;const save50=()=>{clearTimeout(sv50);sv50=setTimeout(()=>{try{save()}catch(e){}},600)};

/* ---- 1. adaptive placement ---- */
const PB50={
 1:{form:["0","5A","1A","1B","19A","12C","24D"],resp:["cafe","f_air"],listen:["cafe","familia","f_air"]},
 2:{form:["18C","12B","12K","19D","19G","1C"],resp:["cafe","comoasi","restaurante","f_air","llamada"],listen:["comoasi","restaurante","llamada","familia"]},
 3:{form:["7A","7B","8B","9D","18A","18B"],resp:["c_almuerzo","f_mesa","f_dinner","misa"],listen:["c_almuerzo","f_dinner","misa","f_qurbono"]},
 4:{form:["14A","14B","14D","17B","17C","15B","15D","12G"],resp:["f_taxi","c_bazurto","c_lancha","f_sobremesa"],listen:["f_taxi","c_bazurto","c_lancha","f_sobremesa"]},
 5:{form:["17F","24B","24C","24E","11C","20C"],resp:["f_sobremesa","f_pascua"],listen:["f_sobremesa","f_pascua","f_qurbono"]}};
function rounds50(keys){const out=[];keys.forEach(k=>{const S=SCN[k];(S&&S.rounds||[]).forEach(r=>{if(r&&r.say)out.push({r,k,who:r.who||S.who||""})})});return shuffle(out)}
function mkForm50(lids,n){const pool=shuffle(ITEMS.filter(it=>lids.includes(it.lid)&&it.kind==="m"&&it.a&&it.wrong&&it.wrong.length>=3));return pool.slice(0,n).map(it=>({t:"form",q:strip50(it.q),opts:shuffle([{t:strip50(it.a),ok:true}].concat(it.wrong.slice(0,3).map(w=>({t:strip50(w),ok:false})))),it}))}
function mkResp50(keys,n){return rounds50(keys).filter(x=>x.r.ok&&x.r.wrong&&x.r.wrong.length>=2).slice(0,n).map(x=>({t:"resp",play:x.r.say,q:`${x.who?esc(x.who)+": ":""}«${esc(x.r.say)}»<br><span class="small muted">¿Qué contestas? · What do you say?</span>`,opts:shuffle([{t:x.r.ok,ok:true}].concat(x.r.wrong.slice(0,3).map(w=>({t:Array.isArray(w)?w[0]:w,ok:false}))))}))}
function mkListen50(keys,n){const all=rounds50(Object.keys(SCN)).filter(x=>x.r.en);return rounds50(keys).filter(x=>x.r.en&&VMAP[String(x.r.say).trim()]).slice(0,n).map(x=>{const ds=shuffle(all.filter(y=>y.r.en!==x.r.en)).slice(0,3).map(y=>({t:y.r.en,ok:false}));
  return{t:"listen",play:x.r.say,q:`🔊 Escucha y elige el significado · Listen, then pick the meaning<br><span class="small muted">(▶ to hear it again)</span>`,hideText:true,opts:shuffle([{t:x.r.en,ok:true}].concat(ds))}})}
function band50(b,size){const P=PB50[b];if(size>=6){return shuffle(mkListen50(P.listen,2).concat(mkResp50(P.resp,2)).concat(mkForm50(P.form,2)))}return shuffle(mkListen50(P.listen,1).concat(mkResp50(P.resp,1)).concat(mkForm50(P.form,2)))}
const AP={};window.HZAP=AP;
startPlacement=function(){Object.assign(AP,{band:2,qs:band50(2,6),i:0,right:0,res:{},tot:{listen:[0,0],resp:[0,0],form:[0,0]},passed:0,first:true,stepDown:false,n:0});openScreen(apDraw50)};
function apDraw50(){const q=AP.qs[AP.i];if(!q)return apBand50();const nm={listen:"Escuchar",resp:"Responder",form:"Formas"}[q.t];
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">🧭 Nivelación · ${esc(nm)}</h1><span class="chip">${AP.n+1}</span></div>
   <div class="small muted">Adaptive check: it moves up when you're strong and down when you're not, so it stays short. No penalty; pick «No sé» if you don't know.</div>
   ${q.play?`<button class="btn wide" id="ap50p">▶ Escuchar otra vez</button>`:""}<div class="win"><b>${q.q}</b></div>
   <div class="stack" style="gap:6px">${q.opts.map((o,j)=>`<button class="btn wide" data-ap="${j}" style="text-align:left;text-transform:none">${esc(o.t)}</button>`).join("")}<button class="btn wide" data-ap="-1" style="text-transform:none">No sé · I don't know</button></div></div>`;
  const pl=()=>{try{playLine(String(q.play).trim())}catch(e){}};if(q.play){setTimeout(pl,300);document.getElementById("ap50p").onclick=pl}
  const bs=[...view.querySelectorAll("[data-ap]")];try{bs[0].focus()}catch(e){}
  bs.forEach(b=>b.onclick=()=>{const j=+b.dataset.ap,ok=j>=0&&!!q.opts[j].ok;AP.tot[q.t][1]++;if(ok){AP.tot[q.t][0]++;AP.right++}AP.i++;AP.n++;apDraw50()})}
function apBand50(){const n=AP.qs.length,r=AP.right,b=AP.band;
  if(AP.first){AP.first=false;if(r>=5){AP.passed=2;return apNext50(3)}if(r>=3){AP.passed=1;return apDone50()}AP.stepDown=true;return apNext50(1,true)}
  if(AP.stepDown){AP.passed=r>=3?1:0;return apDone50()}
  if(r>=3){AP.passed=b;if(b<5)return apNext50(b+1)}return apDone50()}
function apNext50(b,down){AP.band=b;AP.qs=band50(b,4);AP.i=0;AP.right=0;if(!AP.qs.length)return apDone50();apDraw50()}
const SURV50=["0","5A","1A","24D","1B"];
function markKnown50(P,surv){let n=0;try{const ns=nodes();ns.forEach(x=>{if(x.lv<P||(surv&&x.k==="lesson"&&SURV50.includes(x.id))){try{
      if(x.k==="lesson"){if(!(st.stars[x.id]>0)){st.stars[x.id]=1;n++}S50.known[x.id]=1}
      else if(x.k==="scene"){const key=String(x.id).replace(/^sc48_/,"");(st.in48.scn=st.in48.scn||{})[key]=1;st.prog.taught=st.prog.taught||{};st.prog.taught[key]=1}else if(x.k==="sit"){st.sit=st.sit||{};st.sit[x.id]=Math.max(2,st.sit[x.id]||0)}
      else if(x.k==="ci"){st.ci.done[x.id]=1}else if(x.k==="lt"){st.lt[x.id]=st.lt[x.id]||1}
      else if(x.k==="boss"){const m=/^b(\d+)$/.exec(x.id);if(m&&!(st.boss[+m[1]]>0))st.boss[+m[1]]=1}}catch(e){}}})}catch(e){console.warn(e)}return n}
function apDone50(){const P=Math.min(5,Math.max(1,AP.passed>=2?AP.passed:1)),surv=AP.passed>=1;st.prog.placed=P;st.prog.asked=1;if((S50.floor||1)<P)S50.floor=P;
  const n=markKnown50(P,surv);RN=null;try{FC48.v=null}catch(e){}save();const fl=curFL(),T=AP.tot,pc=k=>T[k][1]?Math.round(T[k][0]/T[k][1]*100)+"%":"·";
  const nx=nodes().filter(x=>x.lv<=fl&&!x.done()).slice(0,3);
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">🧭 Empiezas en ${esc(LVN[fl])}</h1>
   <div class="win stack" style="gap:4px"><b>${esc(LVES[fl])}</b><div class="small muted">${esc(LVEN[fl])}. ${AP.n} questions.${n?` ${n} lessons below your level are marked as known.`:""}</div></div>
   <div class="win stack" style="gap:4px"><b>Tus puntos fuertes · Strengths</b><div class="row" style="justify-content:space-between"><span>Escuchar · listening</span><b>${pc("listen")}</b></div><div class="row" style="justify-content:space-between"><span>Responder · replying in context</span><b>${pc("resp")}</b></div><div class="row" style="justify-content:space-between"><span>Formas · grammar forms</span><b>${pc("form")}</b></div></div>
   <div class="win stack" style="gap:4px"><b>Lo que sigue · What's next</b>${nx.map(x=>`<div class="small">${ICON[x.k]||"⭐"} ${esc(x.t)}</div>`).join("")}</div>
   <button class="btn gold wide" id="ap50n">▶️ Empezar · Start</button><button class="btn wide" data-back>Back to the barrio</button></div>`;
  wireBack();document.getElementById("ap50n").onclick=()=>HZnext();try{document.getElementById("ap50n").focus()}catch(e){}}
window.HZplace=()=>startPlacement();

/* ---- 1b. mark a lesson as known, and the ear warmup, from the lesson notes ---- */
const EARCH50=new Set([9,7,8,14,15,17]);
const SOUND50=["Las vocales son cortas y puras: a, e, i, o, u, siempre igual. · Vowels are short and never glide.","La tilde marca la sílaba fuerte: habló (she spoke) no es hablo (I speak). · The accent mark shows the stressed syllable.","En la Costa: «'toy cansao» = estoy cansado; «¿pa' dónde vas?» = ¿para dónde vas? · Coastal speech drops sounds."];
const _rb50=renderBrief;renderBrief=function(){const r=_rb50.apply(this,arguments);try{const l=brief&&brief.l;if(!l||document.getElementById("mk50"))return r;const bk=document.getElementById("bk");if(!bk)return r;
    const ear=EARCH50.has(l.ch)&&typeof earRounds47==="function";
    bk.insertAdjacentHTML("afterend",`<button class="btn sm" id="mk50" style="text-transform:none">${(st.stars[l.id]||0)>0?"✓ Ya la sabes":"✓ Ya lo sé · Mark as known"}</button>${ear?`<button class="btn sm" id="ear50" style="text-transform:none">👂 Calentamiento</button>`:""}`);
    document.getElementById("mk50").onclick=()=>{if(!(st.stars[l.id]>0))st.stars[l.id]=1;S50.known[l.id]=1;save();toast("✓ «"+l.t+"» marcada como sabida. Marked as known.");HZnext()};
    const e=document.getElementById("ear50");if(e)e.onclick=()=>{const R=earRounds47(4);if(R.length<2){toast("No hay voces suficientes.");return}R[0].pre=SOUND50.map(esc).join("<br>")+"<br>"+R[0].pre;drill47({title:"👂 Oído y sonidos",rounds:R,xp:10,again:()=>openBrief(l.id),againLabel:"📘 Volver a la lección",noOps:true})}}catch(x){console.warn(x)}return r};

/* ---- 2. scenes: English toggle, X replay, slower repeat, keep going, LB/RB words, quick note ---- */
if(S50.en==null)S50.en=false;
document.head.insertAdjacentHTML("beforeend",`<style>.en50h{display:none!important}.gl50on{outline:2px solid #f5c542;border-radius:3px;background:rgba(245,197,66,.2)}</style>`);
const SCLS50={};try{Object.entries(LSCN48).forEach(([lid,k])=>{SCLS50[k]=lid})}catch(e){}
function curLine50(){const q=view.querySelector('.q[lang="es"]');return q?q.textContent.trim().replace(/^«|»$/g,""):null}
function slow50(t){if(!t)return;const o=window.HZrate;window.HZrate=()=>.72;try{playLine(t)}catch(e){}setTimeout(()=>{window.HZrate=o},1500)}
const _post48=window.HZscnPost;window.HZscnPost=function(s,again){const r0=_post48?_post48.apply(this,arguments):undefined;try{if(!s||s.phase==="end")return r0;const q=view.querySelector('.q[lang="es"]');if(!q)return r0;
    const en=q.nextElementSibling;if(en&&en.classList.contains("small")&&!en.id){en.classList.add("en50");en.classList.toggle("en50h",!S50.en)}
    if(!document.getElementById("tools50")){q.insertAdjacentHTML("afterend",`<div class="row" id="tools50" style="gap:6px;flex-wrap:wrap"><button class="btn sm" id="slow50" style="text-transform:none">🐢 ¿Me lo repite más despacio?</button><button class="btn sm" id="en50" style="text-transform:none">${S50.en?"Ocultar inglés (Y)":"Inglés (Y)"}</button>${SCLS50[s.key]&&LBY[SCLS50[s.key]]?`<button class="btn sm" id="nt50" style="text-transform:none">📓 Nota rápida</button>`:""}</div><div id="ntb50" class="win small stack" style="gap:4px" hidden></div>`)}
    document.getElementById("slow50").onclick=()=>slow50(curLine50());document.getElementById("en50").onclick=()=>window.HZy();
    const nt=document.getElementById("nt50");if(nt)nt.onclick=()=>{const l=LBY[SCLS50[s.key]],b=document.getElementById("ntb50");b.innerHTML=`<b>${esc(l.t)}</b>${l.hook?`<div>${esc(strip50(l.hook))}</div>`:""}${l.mn?`<div>💡 ${esc(strip50(l.mn))}</div>`:""}${l.trap?`<div class="muted">⚠️ ${esc(strip50(l.trap))}</div>`:""}`;b.hidden=!b.hidden};
    /* a slip: show the reaction, then keep going (or try again) */
    const r=s.rounds[s.i],n=document.getElementById("scn");if(s.phase==="a"&&r&&r.opts&&s.pick!=null&&!r.opts[s.pick].ok&&n&&!document.getElementById("rt50")){
      n.textContent=(s.i+1<s.rounds.length?"Seguir · Keep going":"Terminar · Finish");n.onclick=()=>{s.i++;s.phase="q";s.pick=null;if(s.i>=s.rounds.length){s.phase="end";const x0=st.xp,c0=st.cash;s.msg=S50.sceneDone?s.msg:(s.S.done?s.S.done(s.right,s.rounds.length):"");const dx=st.xp-x0;if(dx>0)s.msg+=" +"+dx+" XP.";save()}again()};
      n.insertAdjacentHTML("afterend",`<button class="btn wide" id="rt50">🔁 Otra vez · try that line again</button>`);document.getElementById("rt50").onclick=()=>{s.phase="q";s.pick=null;r.opts=null;again()}}
    gl50i=-1}catch(e){console.warn(e)}return r0};
const _hy50=window.HZy;window.HZy=function(){if(view.querySelector(".en50")){S50.en=!S50.en;save50();view.querySelectorAll(".en50").forEach(e=>e.classList.toggle("en50h",!S50.en));const b=document.getElementById("en50");if(b)b.textContent=S50.en?"Ocultar inglés (Y)":"Inglés (Y)";return}return _hy50&&_hy50.apply(this,arguments)};
const _hx50=window.HZx;window.HZx=function(){const t=curLine50();if(t&&VMAP[t]){try{playLine(t)}catch(e){}return}const fl=view.querySelector("[data-inpl]");if(fl){fl.click();return}return _hx50&&_hx50.apply(this,arguments)};
/* LB / RB (or [ and ]) step through the dotted words */
let gl50i=-1,gl50p=[false,false];
function glStep50(d){const ws=[...view.querySelectorAll(".gl48")].filter(e=>e.offsetParent);if(!ws.length)return false;ws.forEach(e=>e.classList.remove("gl50on"));gl50i=(gl50i+d+ws.length)%ws.length;const w=ws[gl50i];w.classList.add("gl50on");try{w.scrollIntoView({block:"nearest"})}catch(e){}w.click();return true}
setInterval(()=>{try{if(typeof mode==="undefined"||mode==="world"||!view.querySelector(".gl48"))return;const p=(navigator.getGamepads&&[...navigator.getGamepads()].find(Boolean));if(!p)return;
  [4,5].forEach((b,k)=>{const on=!!(p.buttons[b]&&p.buttons[b].pressed);if(on&&!gl50p[k])glStep50(k?1:-1);gl50p[k]=on})}catch(e){}},90);
addEventListener("keydown",e=>{if((e.key==="["||e.key==="]")&&view.querySelector(".gl48")){if(glStep50(e.key==="]"?1:-1))e.preventDefault()}});

/* ---- 5. HUD input numbers, El Café as relaxed review ---- */
function absorbed50(){const tapped=Object.keys((st.in48&&st.in48.tap)||{});let n=0;for(const f in(st.voc||{})){if(st.voc[f]>=3&&!tapped.some(t=>t.startsWith(f)))n++}return n}
function hudIn50(){try{let e=document.getElementById("hIn50");const c=document.getElementById("hCash");if(!e&&c){c.insertAdjacentHTML("beforebegin",`<span id="hIn50" class="small" title="Spanish lines taken in · scenes lived · words absorbed" style="margin-right:6px"></span>`);e=document.getElementById("hIn50")}
  if(e)e.textContent="📜 "+(typeof linesTotal48==="function"?linesTotal48():0)+" · 🎬 "+Object.keys((st.in48&&st.in48.scn)||{}).length+" · 🧠 "+absorbed50()}catch(x){}}
const _uh50=updHud;updHud=function(){const r=_uh50.apply(this,arguments);hudIn50();return r};setTimeout(hudIn50,1500);
try{startClinic=function(){quickReview()}}catch(e){}
try{const _ps50=progScreen47;progScreen47=function(){const r=_ps50.apply(this,arguments);try{const box=[...view.querySelectorAll(".win")].find(w=>/Tu inmersión/.test(w.textContent));if(box)box.insertAdjacentHTML("beforeend",`<div class="row" style="justify-content:space-between"><span>Palabras absorbidas<br><span class="small muted">Words met 3+ times without looking them up</span></span><b>${absorbed50()}</b></div><button class="btn wide" id="rp50" style="text-transform:none">🧭 Repetir la nivelación · retake the adaptive check</button>`);const b=document.getElementById("rp50");if(b)b.onclick=()=>startPlacement()}catch(e){}return r}}catch(e){}
window.HZ50ok=true;
