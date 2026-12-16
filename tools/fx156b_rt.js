/* fx156b runtime (s143, Dre answer-choice audit): one last pass over every makeQ question so the options stay fair.
   fx155 made the section-61 language filter keep an item's own wrong list, which fixed «iremos» but let the English glosses that
   many vocab cards carry in their wrong list through («la cena» next to «lunch», «abuelo» next to «cousin»). This pass, outermost:
   1. a Spanish answer never sits next to an English option (word lists built once from ITEMS: English prompts vs Spanish answers);
   2. an item's own same-shape Spanish wrong answers come back if an inner wrapper swapped them out («ve» keeps «vemos»);
   3. borrowed distractors match the answer's shape: word count (±0 for 1-2 words, ±2 longer) and question form;
   4. no two options are the same after case and punctuation;
   refills come from other answers in the same lesson, then the same chapter, in a fixed order (no chance in here). */
(function(){
const W156b=t=>String(t||"").toLowerCase().match(/[a-zñáéíóúü']+/g)||[];
const N156b=t=>String(t||"").toLowerCase().replace(/[«»"“”'.,;:!¡?¿()…\-]+/g," ").replace(/\s+/g," ").trim();
const STOP156b=new Set("the an is are was were you your my he she it we they what which where when how who do does did to of and or in on at for with this that have has be not can will would yes i i'm it's don't please hello hi thanks juice chair table window day year daughter brother sister aunt uncle cousin icon".split(" "));
const enQ156b=t=>{if(/[¿¡]/.test(t))return false;const ws=W156b(t);let e=0;ws.forEach(w=>{if(STOP156b.has(w))e++});return e>=1&&e/ws.length>=.2};
let EN156b=null,ES156b=null;
function lists156b(){if(EN156b)return;EN156b=new Set();ES156b=new Set();const add=(m,t)=>W156b(t).forEach(w=>m.add(w));
  (window.ITEMS||ITEMS).forEach(it=>{const q=String(it.q||""),a=String(it.a||"");
    if(/___/.test(q)&&!enQ156b(q))add(ES156b,q.replace(/\([^)]*\)/g," "));if(!enQ156b(a)&&(enQ156b(q)||/___/.test(q)||/[áéíóúñ¿¡]/i.test(a)))add(ES156b,a);
    if(it.why)W156b(String(it.why).replace(/«[^»]*»|"[^"]*"|“[^”]*”|\([^)]*\)/g," ")).forEach(w=>{if(!/(ar|er|ir)$/.test(w))EN156b.add(w)});if(enQ156b(q))add(EN156b,q.replace(/'[^']*'|"[^"]*"|«[^»]*»|\([^)]*\)|\S+\s*→/g," "))})}
function isEn156b(t){t=String(t||"");const t2=t.replace(/\([^)]*\)|«[^»]*»/g," ");if(W156b(t2).length)t=t2;if(/[áéíóúñ¿¡]/i.test(t))return false;const ws=W156b(t);if(!ws.length)return false;lists156b();
  let e=0;ws.forEach(w=>{if(STOP156b.has(w)||(!ES156b.has(w)&&(EN156b.has(w)||/th|sh|ck|gh|wh|w|k|oo|ou|y[^aeiou]|[^aeiouynlrsdzj]$/.test(w))))e++});return e/ws.length>=.5}
const wc156b=t=>String(t||"").replace(/[«»"“”]/g," ").trim().split(/\s+/).filter(Boolean).length;
const qf156b=t=>/[¿?]/.test(String(t||""));
/* borrowed lines: ±a third of the words past 2 words (at least 1), ±1 for short answers, exact for a short fill-in blank; own wrong lines: ±2 / ±1, any form */
const fits156b=(t,A,own,blank)=>{const a=wc156b(A),d=Math.abs(wc156b(t)-a);return d<=(a>2?Math.max(1,Math.floor(a/3)):(blank&&!own)?0:1)&&(own||qf156b(t)===qf156b(A))};
const h156b=s=>{let h=7;s=String(s);for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h>>>0};
function pool156b(it,A,have){const out=[];const lid=it.lid,ch=it.ch|0;
  (window.ITEMS||ITEMS).forEach(x=>{if(!x||x.off||x.id===it.id)return;const t=String(x.a||"").trim();if(!t||t.length>60||/\.\.\.|…/.test(t))return;
    const n=N156b(t);if(!n||have.has(n)||/^(yes|no)$/i.test(t)||isEn156b(t)||!fits156b(t,A,false,/___/.test(it.q||"")))return;
    out.push({t,s:(x.lid===lid?0:x.ch===ch?100:200+Math.abs((x.ch|0)-ch))+Math.abs(wc156b(t)-wc156b(A))*150,k:h156b(it.id+"|"+t)})});
  out.sort((p,q)=>p.s-q.s||p.k-q.k);const seen=new Set();return out.filter(o=>{const n=N156b(o.t);if(seen.has(n))return false;seen.add(n);return true}).map(o=>o.t)}
function fix156b(it,q){if(!q||!it||!Array.isArray(q.opts)||q.recall||q.mirror||q.opts.length<2)return q;
  const A=q.opts.find(o=>o&&o.ok);if(!A||isEn156b(A.t))return q;const blank=/___/.test(String(it.q||q.q||""));const nA=N156b(A.t);
  const ownL=[].concat(it.wrong||[]).filter(w=>w&&!/\.\.\.|…/.test(w)&&N156b(w)!==nA);const own=new Set(ownL.map(N156b));
  if(q.opts.length<3&&q.opts.some(o=>/^(yes|no|sí|si)$/i.test(String(o.t||"").trim())))return q;const want=Math.max(3,q.opts.length);let keep=[],weak=[],changed=false;const have=new Set([nA]);
  q.opts.forEach(o=>{if(o===A)return;const n=N156b(o.t);
    if(!n||have.has(n)||isEn156b(o.t)){changed=true;return}
    have.add(n);if(!own.has(n)&&!fits156b(o.t,A.t,false,blank))weak.push(o);else keep.push(o)});
  /* own same-shape Spanish wrongs first (an inner wrapper may have swapped them for a borrowed line) */
  ownL.forEach(w=>{const n=N156b(w);if(have.has(n)||isEn156b(w)||!fits156b(w,A.t,true,blank))return;
    if(keep.length+weak.length>=want-1){let d=weak.pop();if(!d){const bi=keep.findIndex(o=>!own.has(N156b(o.t)));if(bi<0)return;d=keep.splice(bi,1)[0]}have.delete(N156b(d.t))}
    have.add(n);keep.push({t:w,ok:false});changed=true});
  let need=want-1-keep.length;if(!weak.length&&need<=0&&!changed)return q;
  const pool=pool156b(it,A.t,have);
  while(need>0&&pool.length){const t=pool.shift();have.add(N156b(t));keep.push({t,ok:false});need--;changed=true}
  while(need>0&&weak.length){keep.push(weak.shift());need--}
  if(!changed)return q;const opts=[A].concat(keep).slice(0,want);if(opts.length<3)return q;
  q.opts=shuffle(opts.map(o=>Object.assign({},o,{ok:o===A})));q.fx156b=1;return q}
/* Mirror questions flip a fact: their options are the lesson's prompts, mostly English («Emily is thirsty: Emily tiene sed.»).
   Keep a mirror only when every option is Spanish, with a Spanish-first header; otherwise ask the item the normal way. */
let MQ156b=null;
function mirror156b(q){if(!q||!q.mirror||!Array.isArray(q.opts))return q;
  if(!MQ156b){MQ156b=new Set();(window.ITEMS||ITEMS).forEach(x=>{if(x&&x.q)MQ156b.add(String(x.q).replace(/\s*[?:]\s*$/,""))})}
  /* every option must still be a lesson prompt (the section-61 filter refills mirrors with plain answers) and Spanish on both sides of «:» */
  const fals=/^MIRROR: Three of these are true/.test(String(q.q||""));
  const okOpt=o=>{const t=String(o.t||"");if(t.split(/[.:;!?]\s+/).some(isEn156b))return false;if(!fals)return MQ156b.has(t.replace(/\s*[?:]\s*$/,""))&&!isEn156b(t);
    const i=t.lastIndexOf(": ");if(i<0)return false;const p=t.slice(0,i);return MQ156b.has(p)&&!isEn156b(p)&&!isEn156b(t.slice(i+2))};
  if(!q.opts.every(okOpt))return null;
  const m=String(q.q||"").match(/^MIRROR: Which question has this answer\? “([\s\S]*)”$/);
  if(m)q.q="Espejo: ¿Qué pregunta tiene esta respuesta? «"+m[1]+"» · Mirror: which question has this answer?";
  else if(/^MIRROR: Three of these are true/.test(String(q.q||"")))q.q="Espejo: tres son ciertas. ¿Cuál es falsa? · Mirror: three are true. Which one is false?";
  return q}
try{const prev156b=makeQ;makeQ=function(it,noRecall,noMirror){let q=prev156b.apply(this,arguments);
  try{if(q&&q.mirror){const m=mirror156b(q);if(m)return m;q=prev156b.call(this,it,noRecall,true)}return fix156b(it,q)}catch(e){return q}}}catch(e){}
/* exam «¿Cómo lo dices?»: the two wrong sentences are the closest in shape (question form, then word count) among a shuffled pool,
   never the same sentence again with other punctuation */
function near156b(pool,es,n){const nE=N156b(es),seen=new Set([nE]),out=[];
  (pool||[]).map((t,i)=>({t,i,s:(qf156b(t)!==qf156b(es)?100:0)+Math.abs(wc156b(t)-wc156b(es))})).sort((p,q)=>p.s-q.s||p.i-q.i)
    .forEach(o=>{const k=N156b(o.t);if(out.length<n&&k&&!seen.has(k)){seen.add(k);out.push(o.t)}});return out}
window.HZfx156b={fix:fix156b,near:near156b,mirror:mirror156b,isEn:isEn156b,pool:pool156b};
})();
