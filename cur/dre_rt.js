/* ---------- 51. Pulido Dre: fixes from two zero-Spanish playtests, 2026-11-30 ----------
   Onboarding: the coffee-cart story and scene come first; the placement check is opt-in, stops after 3 "No sé", and the
   summary talks about what you can do instead of percentages. Teach before test: every relaxed check opens with a quick
   look at what it will ask. Review only uses what you have met, in plain English. Bosses need every line said right
   (free retries) and pay by first-try lines. The relaxed check gets combo and pop feedback. Sparring rooms stay at 10.
   Beginners hear Oído lines with English choices. Operaciones waits until you have a few steps done. Surprise drills,
   pop-quiz events and day-one event toasts are gone; the "done for today" card waits for a calm moment. Text, label and
   Deck layout polish. */
const D51=(st.in48=st.in48||{});
const strip51=t=>String(t==null?"":t).replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim();
const newbie51=()=>{try{return totalSteps47()<12}catch(e){return true}};

/* ---- layout and label polish ---- */
document.head.insertAdjacentHTML("beforeend",`<style>
.gl48 .hz-gl,.ci-line .hz-gl,.q .hz-gl,.lbl .hz-gl,.win.stack>.small.muted>.hz-gl{display:none!important}
.btn.gold .hz-gl,.btn.gold .small,.btn.gold .sub{color:#2b1d00!important;opacity:.9}
[data-c48],[data-ap],[data-o47]{font-size:16px!important;padding-top:10px!important;padding-bottom:10px!important}
@media (max-height:860px){canvas.scene-art{height:110px!important;width:100%!important;object-fit:cover}}
.chk51{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:10px;background:linear-gradient(90deg,rgba(74,217,145,.18),rgba(245,197,66,.12));border:1px solid rgba(245,197,66,.35)}
.chk51 .bar{flex:1;height:10px}.pick51ok{animation:ok51 .35s}.pick51no{animation:no51 .35s}
@keyframes ok51{0%{transform:scale(1)}50%{transform:scale(1.04)}100%{transform:scale(1)}}@keyframes no51{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
</style>`);
function hpHide51(){try{const h=document.getElementById("hHp");if(h&&h.parentElement)h.parentElement.style.display="none"}catch(e){}}hpHide51();
const _uh51=updHud;updHud=function(){const r=_uh51.apply(this,arguments);hpHide51();return r};

/* ---- no surprise drills, no pop-quiz events, no day-one event toast ---- */
try{alarmRed=function(){}}catch(e){}
try{EVENTS.forEach(e=>{if(e.id==="exercise")e.d="Chapter 17 and 18 questions earn double XP this week.";if(e.id==="uei")e.d="Señorita Rina is visiting. Boss rewards +50%."})}catch(e){}
const _toast51=toast;toast=function(t){try{if(/^Today in Horizonte:/.test(String(t))&&newbie51())return}catch(e){}return _toast51.apply(this,arguments)};

/* ---- "done for today" waits for a calm moment ---- */
const calm51=()=>{try{if(typeof battle!=="undefined"&&battle&&battle.active)return false;if(document.querySelector("[data-o47],[data-c48],[data-sk],[data-ap],.ci-line,#tGo,[data-pv51]"))return false;return true}catch(e){return true}};
const _dt51=doneToday45;doneToday45=function(){if(!calm51()){setTimeout(doneToday45,4000);return}return _dt51.apply(this,arguments)};

/* ---- glossary additions ---- */
Object.assign(CORE48,{sed:"thirst (tener sed = to be thirsty)",hambre:"hunger (tener hambre = to be hungry)",frío:"cold",caliente:"hot",negro:"black",blanco:"white",dulce:"sweet",azúcar:"sugar",leche:"milk",helado:"ice cream",mercado:"market",taxi:"taxi",aeropuerto:"airport",viaje:"trip",boda:"wedding",fiesta:"party",trabajo:"work, job",base:"base",música:"music",canción:"song",fe:"faith",dios:"God",gusto:"pleasure",mucho:"a lot, much",llevar:"to take (away), to carry",aquí:"here",mesero:"waiter",cuenta:"the check, the bill",cuñao:"brother-in-law (costeño cuñado)",cuñado:"brother-in-law",suegra:"mother-in-law",mañana:"tomorrow, morning",tarde:"afternoon, late",buenas:"hi (short for buenas tardes/noches)",tranquilo:"relax, calm",cansado:"tired",cansao:"tired (costeño cansado)",pa:"for, to (para)",toy:"I am (estoy)"});GL48=null;

/* ---- lesson 0 for someone starting from zero ---- */
try{const l=LBY["0"];if(l){l.hook="You're learning Colombian Spanish to talk with Emily's family, your coworkers and your church. Every place in the barrio teaches something you'll actually use. Anything you miss comes back later. No stress, no grades.";
  l.pts=(l.pts||[]).filter(p=>!/vosotros|tilde|Accents matter|Every verb lesson/i.test(p));l.trap="Use usted with Señorita Rina and Baye until they tell you otherwise."}}catch(e){}
/* easy recorded lines first: lesson 0 and level 1 get short lines only */
const _vf51=voicedFor49;voicedFor49=function(lid,n){try{const lvl1=lid==="0"||(HZroute47().find(x=>x[2]===lid)||[9])[0]===1;if(lvl1){const T=targets49(lid),pool=voicedPool49().filter(x=>x.es.split(/\s+/).length<=7);
    const easy=lid==="0"?pool.filter(x=>/^(hola|buenas|bienvenid|mucho gusto|gracias|¡hola|¡buenas|¡bienvenid)/i.test(x.es.replace(/^[¡¿«]+/,""))):pool;
    const sc=easy.map(x=>{let s=0;x.w.forEach(w=>{if(T.has(w))s++});return{x,s}}).filter(o=>lid==="0"||o.s>0).sort((a,b)=>b.s-a.s||a.x.es.length-b.x.es.length).slice(0,n);
    return sc.map(o=>[o.x.en,o.x.es])}}catch(e){}return _vf51.apply(this,arguments)};
/* the notes' last card no longer promises a fight */
const _rb51=renderBrief;renderBrief=function(){const r=_rb51.apply(this,arguments);try{const w=view.querySelector(".win.intel");if(w){const lb=w.querySelector(".lbl");if(lb&&/before the fight/.test(lb.textContent))lb.textContent=lb.textContent.replace("(before the fight)","(antes de practicar · before you practice)");
    const tw=document.createTreeWalker(w,NodeFilter.SHOW_TEXT);let x;while(x=tw.nextNode()){if(/gremlins? (are|is) waiting/i.test(x.nodeValue))x.nodeValue=x.nodeValue.replace(/\d+\s+gremlins? (are|is) waiting[^.]*\.?/i,"Next: a quick look, then a relaxed check. No HP.")}}}catch(e){}return r};

/* ---- plain-English prompts for verb forms, and real explanations where an item had none ---- */
const PRON51={"yo":"I","tú":"you (friend)","él/ella/usted":"he / she / you (formal)","nosotros":"we","ellos/ustedes":"they / you all"};
const TENSE51={"present":"now or usually","preterite":"done, in the past","imperfect":"used to / was ...ing","future":"will","conditional":"would","present subjunctive":"that... (wish or doubt)","imperfect subjunctive":"if... / that... (past wish)"};
ITEMS.forEach(it=>{const q=String(it.q||"");const m=q.match(/^([a-záéíóúñ]+):\s*([^,]+),\s*([a-z ]+)\?$/i);
  if(m&&PRON51[m[2].trim()]&&TENSE51[m[3].trim()]){const g=(()=>{try{const x=gloss48(m[1]);return x?x.g.replace(/^[^:]+:\s*/,""):""}catch(e){return""}})();it.q=`${m[1]}${g?" ("+g+")":""} → ${PRON51[m[2].trim()]}, ${TENSE51[m[3].trim()]}`}
  if(!it.why){const s=strip51(it.q),a=strip51(it.a);let w=s.match(/«([^»]+)»\s*(means|mean)/i)||s.match(/What does «([^»]+)» mean/i);if(w)it.why=`«${w[1]}» = ${a}.`;else{w=s.match(/How do you say "([^"]+)"/i);if(w)it.why=`"${w[1]}" = «${a}».`}}});

/* ---- teach before test: a quick look at what the check will ask ---- */
function pair51(it){const q=strip51(it.q),a=strip51(it.a);let m=q.match(/«([^»]+)»\s*(means|mean)/i)||q.match(/What does «([^»]+)» mean/i);if(m)return[m[1],a];m=q.match(/How do you say "([^"]+)"/i);if(m)return[a,m[1]];
  if(/___/.test(q))return[q.replace(/\s*\([^)]*\)\s*$/,"").replace("___",a),""];if(/[«¿¡áéíóúñ]/.test(a))return[a,q.replace(/[:?]\s*$/,"")];return[a,q]}
const _ck51=check48;check48=function(lid){const its=ITEMS.filter(it=>it.lid===lid);if(!its.length)return _ck51.apply(this,arguments);
  const l=LBY[lid],taught=new Set();try{(l.cards||[]).forEach(c=>{if(c){taught.add(strip51(c[1]).toLowerCase());taught.add(strip51(c[0]).toLowerCase())}})}catch(e){}
  const isT=it=>{const p=pair51(it);return taught.has(strip51(it.a).toLowerCase())||taught.has(p[0].toLowerCase())};
  const sc0=it=>(isT(it)?-2:0)+(st.seen[it.id]?1:0)+((typeof recallP==="function"&&recallP(it.id))||0);
  const pick8=shuffle(its).sort((a,b)=>sc0(a)-sc0(b)).slice(0,8);const Q=pick8.map(it=>{let q=null;try{q=makeQ(it,true,true)}catch(e){}return q&&q.opts&&q.opts.length>1?q:null}).filter(Boolean);
  if(Q.length<3)return _ck51.apply(this,arguments);const C={lid,Q,i:0,first:{},again:new Set()};try{stopSpeak()}catch(e){}
  const pairs=[];const seen=new Set();Q.forEach(q=>{const p=pair51(q.it);if(!seen.has(p[0])){seen.add(p[0]);pairs.push(p)}});
  openScreen(()=>{view.innerHTML=`<div class="stack" data-pv51="1"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">👀 Mira primero · Quick look</h1><span class="chip">${esc(l.t)}</span></div>
     <div class="small muted">Here's everything the practice will ask about. Read it, play what has a voice, then go. Nothing here is graded.</div>
     <div class="win stack hz-nogl" style="gap:8px">${pairs.map(([es,en],k)=>`<div class="row" style="gap:8px;align-items:flex-start">${VMAP[es.trim()]?`<button class="btn sm" data-pv51p="${k}">▶</button>`:""}<div><div style="font-size:17px" lang="es">${esc(es)}</div>${en?`<div class="small muted">${esc(en)}</div>`:""}</div></div>`).join("")}</div>
     <button class="btn gold wide" id="pv51go">✍️ Listo, a practicar · Let's practice</button><button class="btn wide" data-back>Back to the barrio</button></div>`;
    wireBack();view.querySelectorAll("[data-pv51p]").forEach(b=>b.onclick=()=>{try{playLine(pairs[+b.dataset.pv51p][0].trim())}catch(e){}});
    const g=document.getElementById("pv51go");g.onclick=()=>openScreen(()=>chkDraw48(C));try{g.focus()}catch(e){}})};

/* ---- the relaxed check gets some game feel: combo, progress bar, pop ---- */
let combo51=0;const _cd51=chkDraw48;chkDraw48=function(C){const r=_cd51.apply(this,arguments);try{if(!C.Q[C.i])return r;const h=view.querySelector("h1");if(!h||document.getElementById("chk51"))return r;
    const p=Math.min(1,C.i/C.Q.length);h.parentElement.insertAdjacentHTML("afterend",`<div class="chk51" id="chk51"><span>${combo51>=2?"🔥 "+combo51:"⚡"}</span><div class="bar"><i style="width:${Math.round(p*100)}%;background:#4ad991"></i></div><span class="small">${C.i}/${C.Q.length}</span></div>`);
    const q=C.Q[C.i];view.querySelectorAll("[data-c48]").forEach(b=>b.addEventListener("click",()=>{const ok=!!(q.opts[+b.dataset.c48]||{}).ok;b.classList.add(ok?"pick51ok":"pick51no");if(ok){combo51++;try{popText(combo51>=3?"¡Eso! 🔥×"+combo51:"¡Eso!","#4ad991")}catch(e){}}else combo51=0}))}catch(e){}return r};

/* ---- review only what you've met ---- */
const met51=it=>it&&((st.seen[it.id]&&((st.seen[it.id].r||0)+(st.seen[it.id].w||0))>0)||(st.stars[it.lid]||0)>0);
quickReview=function(){let items=dueAll49().filter(met51).slice(0,12);
  if(items.length<4){const pool=ITEMS.filter(it=>met51(it)&&!items.includes(it));(window.adaptivePick?adaptivePick(pool):shuffle(pool)).forEach(it=>{if(items.length<6)items.push(it)})}
  if(items.length<3){openScreen(()=>{view.innerHTML=`<div class="stack" style="text-align:center"><h1 class="pix" style="font-size:15px">Nada que repasar todavía</h1><p class="muted" style="margin:0">Nothing to review yet. Review only brings back things you've already met, so play a step first.</p><button class="btn gold wide" id="nr51">▶️ Siguiente paso</button><button class="btn wide" data-back>Back to the barrio</button></div>`;wireBack();document.getElementById("nr51").onclick=()=>HZnext()});return}
  const Q=items.map(it=>{try{const q=makeQ(it,true,true);return q&&q.opts&&q.opts.length>1?q:null}catch(e){return null}}).filter(Boolean);
  const C={Q,i:0,first:{},again:new Set(),title:"Repaso · lo que ya conoces",heal:true,onEnd:revEnd49};try{stopSpeak()}catch(e){}openScreen(()=>chkDraw48(C))};
window.HZrepaso=quickReview;

/* ---- bosses: every line said right to win (free retries); rewards follow first-try lines ---- */
const _post51=window.HZscnPost;window.HZscnPost=function(s,again){const r0=_post51?_post51.apply(this,arguments):undefined;try{
    if(s&&/^boss_/.test(s.key||"")&&s.phase==="a"){const r=s.rounds[s.i];if(r&&r.opts&&s.pick!=null&&!r.opts[s.pick].ok){const n=document.getElementById("scn"),rt=document.getElementById("rt50");if(rt)rt.remove();
        if(n){n.textContent="🔁 Otra vez · say it right to win";n.onclick=()=>{s.phase="q";s.pick=null;r.opts=null;again()}}}}
    if(s&&s.phase==="end"){const tw=document.createTreeWalker(view,NodeFilter.SHOW_TEXT);let x;while(x=tw.nextNode()){if(/HP (fully )?restored\.?\s*/.test(x.nodeValue))x.nodeValue=x.nodeValue.replace(/HP (fully )?restored\.?\s*/g,"")}}}catch(e){console.warn(e)}return r0};
try{Object.keys(SCN).filter(k=>/^boss_\d+$/.test(k)).forEach(k=>{const S=SCN[k],d1=S.done,ch=+k.slice(5);S.done=(right,n)=>{const prev=st.boss[ch]||0,x0=st.xp,c0=st.cash;const msg=d1(right,n);const f=.4+.6*Math.max(0,Math.min(1,right/n));
    st.xp=x0+Math.round((st.xp-x0)*f);st.cash=c0+Math.round((st.cash-c0)*f);const stars=right===n?3:right>=n-1?2:1;st.boss[ch]=Math.max(prev,stars);save();return msg.replace(/ You worked through the misses: that's how it sticks\./,"")+` First try: ${right} of ${n}.`}})}catch(e){}

/* ---- Sparring stays at 10 questions ---- */
const _sb51=startBattle;startBattle=function(cfg){try{if(cfg&&cfg.mode==="train"&&cfg.lid&&!cfg.ops47&&!cfg.coach46&&!cfg.hoyR){cfg.requeue=false;if(cfg.items&&cfg.items.length>10)cfg.items=cfg.items.slice(0,10)}}catch(e){}return _sb51.apply(this,arguments)};

/* ---- Oído for beginners: recorded scene lines with English choices ---- */
const _er51=earRounds47;earRounds47=function(n){let beg=true;try{beg=curFL()<=1&&linesTotal48()<150}catch(e){}if(!beg)return _er51.apply(this,arguments);
  const pool=shuffle(voicedPool49().filter(x=>x.es.split(/\s+/).length<=9));const out=[];const all=voicedPool49();
  pool.slice(0,n).forEach(x=>{const ds=shuffle(all.filter(y=>y.en!==x.en)).slice(0,3).map(y=>({t:y.en,ok:false}));
    out.push({play:x.es,pre:"🎙️ Escucha la idea general; no tienes que entender cada palabra. · Get the gist, not every word.",q:"¿Qué dijo? · What did they say?",opts:shuffle([{t:x.en,ok:true}].concat(ds)),why:"«"+esc(x.es)+"»"})});return out};

/* ---- route: the coffee cart is the front door; Operaciones waits ---- */
const _rn51=routeNodes;routeNodes=function(){const out=_rn51.apply(this,arguments);try{const pi=out.findIndex(n=>n.k==="pt");const take=id=>{const i=out.findIndex(n=>n.id===id);return i>=0?out.splice(i,1)[0]:null};
    const a=take("ci1"),b=take("sc48_cafe");const at=pi>=0?pi+1:0;[a,b].filter(Boolean).reverse().forEach(n=>{n.lv=1;out.splice(at,0,n)})}catch(e){console.warn(e)}return out};RN=null;
try{PH47[0].d="Days 1 to 10. The basics: who you are, what you have, where things are, what you're going to do. Hear it first, then practice.";PH47[1].d="Days 11 to 20. Yesterday and how things used to be. Catch the key words; you don't need every word.";PH47[2].d="Days 21 to 30 and after. Wishes, plans and polite requests. Understand them when you hear them, and review a little every day."}catch(e){}
const _hb51=hoyBox;hoyBox=function(){let h=_hb51.apply(this,arguments);try{if(newbie51())h=h.replace(/<div class="row"[^>]*>(?:(?!<div class="row").)*?id="hoyO47"[^]*?<\/div>/,"")}catch(e){}return h};
const _rm51=renderMenu;renderMenu=function(){const r=_rm51.apply(this,arguments);try{const rb=document.getElementById("rutaBtn");if(rb){rb.classList.remove("gold");rb.firstChild&&(rb.innerHTML="🧭 Tu ruta · all the steps")}}catch(e){}return r};

/* ---- placement: opt-in, stops after 3 "No sé", and a summary without percentages ---- */
placementIntro=function(){view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">¿Cuánto español sabes?</h1><div class="small muted">How much Spanish do you know? Pick one. No test unless you want it.</div>
   <button class="btn gold wide" id="pi51a" style="text-transform:none">🌱 Nada todavía · I'm brand new<br><span class="small">Start at the beginning, with a story and a coffee</span></button>
   <button class="btn wide" id="pi51b" style="text-transform:none">🙂 Un poquito · I know a little<br><span class="small">A short check that skips what you know</span></button>
   <button class="btn wide" id="pi51c" style="text-transform:none">💪 Bastante · I know a lot<br><span class="small">Same check, it climbs fast if you do</span></button></div>`;
  document.getElementById("pi51a").onclick=()=>{st.prog.asked=1;st.prog.placed=Math.max(st.prog.placed||0,1);save();toast("Empezamos desde cero. Fresh save, new game.");RN=null;const t0=Date.now();setTimeout(()=>{HZnext();setTimeout(()=>{try{if(typeof mode!=="undefined"&&mode==="world"&&!((window._hzOpen51||0)>=t0))HZnext()}catch(e){}},900)},350)};
  document.getElementById("pi51b").onclick=()=>startPlacement();document.getElementById("pi51c").onclick=()=>startPlacement();try{document.getElementById("pi51a").focus()}catch(e){}};
const _ad51=apDraw50;apDraw50=function(){const r=_ad51.apply(this,arguments);try{view.querySelectorAll("[data-ap]").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.ap==="-1"){AP.ns=(AP.ns||0)+1;if(AP.ns>=3&&AP.i<AP.qs.length){AP.forceEnd=true;AP.i=AP.qs.length}}else AP.ns=0},true))}catch(e){}return r};
const _ab51=apBand50;apBand50=function(){if(AP.forceEnd){AP.forceEnd=false;if(AP.first){AP.passed=0}return apDone50()}return _ab51.apply(this,arguments)};
const _ap51=apDone50;apDone50=function(){const r=_ap51.apply(this,arguments);try{const box=[...view.querySelectorAll(".win")].find(w=>/puntos fuertes/.test(w.textContent));if(box){const T=AP.tot,any=Object.values(T).some(v=>v[0]>0);
    const word=k=>T[k][1]?(T[k][0]/T[k][1]>=.7?"strong":T[k][0]>0?"getting there":"new to you"):"not checked";
    box.innerHTML=any?`<b>Lo que notamos · What we noticed</b><div class="small">Listening: ${word("listen")} · Replying in context: ${word("resp")} · Grammar forms: ${word("form")}</div>`:`<b>Nueva partida · New game</b><div class="small">You're starting fresh. Everything here is built to be learned by playing, no studying first.</div>`}}catch(e){}return r};

/* ---- story screens: honest new-word text, listening in minutes ---- */
const _cs51=ciStart;ciStart=function(){window._hzOpen51=Date.now();const r=_cs51.apply(this,arguments);try{const tw=document.createTreeWalker(view,NodeFilter.SHOW_TEXT);let x;while(x=tw.nextNode()){if(/The rest you already know\./.test(x.nodeValue))x.nodeValue=x.nodeValue.replace("The rest you already know.","Pictures and the voice carry the rest. Tap any dotted word.")}}catch(e){}return r};
const _cr51=ciRender;ciRender=function(){const r=_cr51.apply(this,arguments);try{const tw=document.createTreeWalker(view,NodeFilter.SHOW_TEXT);let x;while(x=tw.nextNode()){const m=x.nodeValue.match(/Listening so far: ([\d.]+) h/);if(m){const min=Math.round(((st.ci&&st.ci.sec)||0)/60);x.nodeValue=x.nodeValue.replace(m[0],"Listening so far: "+(min<60?min+" min":(min/60).toFixed(1)+" h"))}}}catch(e){}return r};
window.HZ51ok=true;
