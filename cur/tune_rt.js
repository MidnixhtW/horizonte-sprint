/* ---------- 49. Afinación: fixes from the learner audit, 2026-11-30 ----------
   1  Real voices only: lines without a recording stay silent (no device voice). Every lesson's "Escucha primero" card now
      leads with recorded scene lines that use that lesson's words, so lessons start with listening, not reading.
   4  One Repaso: the Hoy review pulls everything due (spaced memory, El Café echoes, worn gear, words you tapped, mix-ups)
      into one relaxed session; right answers also clear echoes.
   5  Question fixes: two-answer blanks get a hint, bare "___. (estar)" sentences get a complement, odd sentences fixed,
      and generated wrong answers that are obviously unrelated get swapped for ones from the same lesson.
   6  Family: Señorita Rina and Baye are never shown sharing a home.
   7  Placement starts with greetings, ser/estar and question words.
   8  Lesson labels say Reconocer / Usar / Producir instead of "Level A/B/C". */
const strip49=t=>String(t==null?"":t).replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim();
const nrm49=w=>String(w||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-zñ ]/g," ");

/* ---- 1. no device voice ---- */
sayES=function(t){try{playLine(String(t||"").trim())}catch(e){}};window.sayES=sayES;try{if(typeof say==="function")say=sayES}catch(e){}

/* ---- 1 + 3. voiced Escucha primero for every lesson ---- */
const STOP49=new Set("el la los las un una unos unas de del al a en y o que se lo le me te mi tu su es no si por para con muy mas ya yo tu el ella usted nosotros ustedes ellos hay pero como esta este eso esto".split(" "));
let VL49=null;function voicedPool49(){if(VL49)return VL49;VL49=[];const seen=new Set();
  try{Object.values(SCN).forEach(S=>(S.rounds||[]).forEach(r=>{const es=String(r.say||"").trim();if(es&&r.en&&VMAP[es]&&!seen.has(es)&&es.length<=110){seen.add(es);VL49.push({es,en:r.en,w:new Set(nrm49(es).split(/\s+/).filter(x=>x.length>1&&!STOP49.has(x)))})}}))}catch(e){}
  return VL49}
const LT49={};function targets49(lid){if(LT49[lid])return LT49[lid];const T=new Set();const add=t=>nrm49(t).split(/\s+/).forEach(w=>{if(w.length>2&&!STOP49.has(w))T.add(w)});
  ITEMS.filter(it=>it.lid===lid).forEach(it=>{const q=strip49(it.q),a=strip49(it.a);const m=q.match(/«([^»]+)»/);if(m)add(m[1]);if(/[áéíóúñ¿¡]|^(el|la|los|las|un|una|yo|tú|me|te|se)\b/i.test(a)||/How do you say|Say it in Spanish|___/i.test(q))add(a)});
  ((LBY[lid]&&LBY[lid].cards)||[]).forEach(c=>{if(c&&typeof c[1]==="string")add(c[1])});return LT49[lid]=T}
function voicedFor49(lid,n){const T=targets49(lid);if(!T.size)return[];return voicedPool49().map(x=>{let s=0;x.w.forEach(w=>{if(T.has(w))s++});return{x,s}}).filter(o=>o.s>0).sort((a,b)=>b.s-a.s||a.x.es.length-b.x.es.length).slice(0,n).map(o=>[o.x.en,o.x.es])}
const _ob49=openBrief;openBrief=function(lid){const r=_ob49.apply(this,arguments);try{if(brief&&brief.l&&brief.l.id===lid&&!brief._v49){brief._v49=1;const v=voicedFor49(lid,3);
    if(v.length){if(brief.cards[0]&&brief.cards[0].k==="in"){const have=new Set(brief.cards[0].ls.map(x=>x[1]));brief.cards[0].ls=v.concat(brief.cards[0].ls.filter(x=>!v.some(y=>y[1]===x[1]))).slice(0,5)}
      else brief.cards.unshift({k:"in",t:"",ls:v});brief.i=0;renderBrief()}}}catch(e){console.warn(e)}return r};
let auto49="";const _rb49=renderBrief;renderBrief=function(){const r=_rb49.apply(this,arguments);try{const c=brief&&brief.cards[brief.i];
    const rd=document.getElementById("rd");if(rd&&!(c&&VMAP[String(c.t||"").trim()]))rd.remove();
    if(c&&c.k==="in"){const first=(c.ls||[]).find(x=>VMAP[x[1].trim()]);const key=brief.l.id+"|"+brief.i;if(first&&auto49!==key){auto49=key;setTimeout(()=>{try{playLine(first[1].trim())}catch(e){}},350)}
      const body=view.querySelector(".win.intel .stack");if(body&&!document.getElementById("vn49")&&(c.ls||[]).some(x=>VMAP[x[1].trim()]))body.insertAdjacentHTML("afterbegin",`<div class="small" id="vn49">🔊 Real voices from Cartagena. Listen first, then read.</div>`)}}catch(e){}return r};

/* ---- 4. one Repaso ---- */
function dueAll49(){const out=[],have=new Set(),add=it=>{if(it&&!have.has(it.id)&&(typeof itemOpen!=="function"||itemOpen(it))){have.add(it.id);out.push(it)}};
  try{(typeof dueWounds==="function"?dueWounds():[]).forEach(id=>add(IBY[id]))}catch(e){}
  try{Object.keys(st.mem||{}).filter(id=>IBY[id]).map(id=>[id,recallP(id)]).filter(([,p])=>p!=null&&p<.8).sort((a,b)=>a[1]-b[1]).forEach(([id])=>add(IBY[id]))}catch(e){}
  try{(st.ops&&st.ops.gear||[]).filter(id=>IBY[id]&&(recallP(id)||0)<.8).forEach(id=>add(IBY[id]))}catch(e){}
  try{const td=today(),y=addDays(td,-1);Object.values(st.in48&&st.in48.tap||{}).filter(t=>t.it&&(t.d===td||t.d===y)).forEach(t=>add(IBY[t.it]))}catch(e){}
  try{Object.values(st.lm&&st.lm.conf||{}).filter(o=>o.n>=2).forEach(o=>add(IBY[o.id]))}catch(e){}
  return out}
quickReview=function(){let items=dueAll49().slice(0,12);if(items.length<4){const seen=ITEMS.filter(it=>st.seen[it.id]&&(typeof itemOpen!=="function"||itemOpen(it)));const base=seen.length>=6?seen:ITEMS.filter(it=>itemOpen(it));
    (window.adaptivePick?adaptivePick(base):shuffle(base)).forEach(it=>{if(items.length<6&&!items.includes(it))items.push(it)})}
  const Q=items.map(it=>{try{const q=makeQ(it,true,true);return q&&q.opts&&q.opts.length>1?q:null}catch(e){return null}}).filter(Boolean);if(!Q.length){toast("Nada pendiente hoy. Nothing due today.");return}
  const C={Q,i:0,first:{},again:new Set(),title:"Repaso · todo lo que toca hoy",heal:true,onEnd:revEnd49};try{stopSpeak()}catch(e){}openScreen(()=>chkDraw48(C))};
function revEnd49(C){const v=Object.values(C.first),ok=v.filter(Boolean).length;try{st.hoy.review=today();hoyCheck()}catch(e){}gainXP(10+ok*2);save();
  const left=dueAll49().length;
  view.innerHTML=`<div class="stack" style="text-align:center"><h1 class="pix" style="font-size:16px;color:var(--gold)">Repaso hecho</h1><p class="muted" style="margin:0">${ok} of ${v.length} on the first try. Right answers push each item further out; misses come back sooner.${left?` ${left} more are due if you want another round.`:" Nothing else is due today."}</p>
   ${left?`<button class="btn wide" id="rv49">🔁 Otra ronda · another round</button>`:""}<button class="btn gold wide" id="nx49">▶️ Siguiente paso</button><button class="btn wide" data-back>Back to the barrio</button></div>`;
  wireBack();const a=document.getElementById("rv49");if(a)a.onclick=quickReview;document.getElementById("nx49").onclick=()=>HZnext();try{document.getElementById("nx49").focus()}catch(e){}}
window.HZrepaso=quickReview;

/* ---- 5. question fixes ---- */
const FIX49=[[/^Ustedes ___ muy amables\.$/,"Ustedes ___ muy amables. (ser)"],[/^¿___ ayudarme, por favor\?$/,"¿___ ayudarme, por favor? (a Emily, tú)"],[/^Con más dinero, (\w+) ___ español con sus papás\. \(hablar\)$/,"Con más tiempo, $1 ___ más español en casa. (hablar)"]];
ITEMS.forEach(it=>{let q=String(it.q||"");FIX49.forEach(([re,to])=>{if(re.test(q))q=q.replace(re,to)});
  q=q.replace(/___\.\s*\(estar\)$/," ___ en casa. (estar)").replace(/\s{2,}/g," ").replace(/___\.\s*\(ser\)$/,"___ parte del grupo. (ser)");it.q=q});
const _mq49=makeQ;makeQ=function(it){const q=_mq49.apply(this,arguments);try{if(q&&it&&it.kind==="c"&&q.opts&&q.opts.length>2&&!q.recall){const A=q.opts.find(o=>o.ok);if(!A)return q;const aw=new Set(nrm49(A.t).split(/\s+/).filter(Boolean)),la=strip49(A.t).length;
    const bad=o=>{const ow=nrm49(o.t).split(/\s+/).filter(Boolean);const sh=ow.some(w=>aw.has(w));const lr=strip49(o.t).length/Math.max(1,la);return !o.ok&&!sh&&(lr>2||lr<.5)};
    const used=new Set(q.opts.map(o=>strip49(o.t)));const pool=shuffle(ITEMS.filter(x=>x.lid===it.lid&&x.id!==it.id&&x.kind==="c").map(x=>strip49(x.a)).filter(t=>{const lr=t.length/Math.max(1,la);return !used.has(t)&&lr>=.6&&lr<=1.6}));
    q.opts.forEach(o=>{if(bad(o)&&pool.length){const t=pool.shift();used.add(t);o.t=t}})}}catch(e){}return q};

/* ---- 6. family: no shared home for Señorita Rina and Baye ---- */
const FAM49=[["Ayer cenamos en la casa de sus papás.","Ayer cenamos en la casa de su mamá."],["Yesterday we had dinner at her parents' house.","Yesterday we had dinner at her mom's house."]];
const fam49=t=>{let s=String(t==null?"":t);FAM49.forEach(([a,b])=>{s=s.split(a).join(b)});return s};
ITEMS.forEach(it=>{it.q=fam49(it.q);it.a=fam49(it.a);if(it.wrong)it.wrong=it.wrong.map(fam49);if(it.why)it.why=fam49(it.why)});
try{if(SCN.parents)SCN.parents.title="Almuerzo con la familia de Emily"}catch(e){}

/* ---- 7. placement starts at the beginning ---- */
const PT1_49=["0","5A","1A","24D","1B","12K","19A","12B","19D","9A"];
const _pp49=ptPick;ptPick=function(l,n){if(l===1){const pool=shuffle(ITEMS.filter(it=>PT1_49.includes(it.lid)&&it.kind==="m"&&it.a&&it.wrong&&it.wrong.length>=3));if(pool.length>=n)return pool.slice(0,n)}return _pp49.apply(this,arguments)};

/* ---- 8. lesson labels ---- */
try{LV.A="Reconocer · Recognize";LV.B="Usar · Use";LV.C="Producir · Produce"}catch(e){}
window.HZ49ok=true;
