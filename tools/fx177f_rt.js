/* fx177f runtime (s177): La escalera v3, misión tick by Bayesian mastery + same-item delayed retention (out/briefs/fx177f.md).
   One shared scope: every top-level name ends in _177f / 177f. No chance, no timers for the player, nothing leaves the page.
   Save: st.rb172r.b177f only (additive; v3's st.rb172r.m is read, never rewritten, except e.ok which v3's own tick writes).

   Evidence (votes = spaced retrievals): for each misión, an answer is a VOTE when it is the first counted answer of that item on that
   calendar day AND the item's previous exposure was >= vh (6) hours ago (fx169f's last-asked time; unknown = an old item: counts).
   Counted = the kinds v3 already allows for the skill (oir: audio · ent: cold|audio · resp: prod), graded (>= 2 options), never
   recent / help / context / luck. Same-day repeats are dropped both ways: they show short-term memory, not mastery.

   Model: a vote is right with P = p(1-s) + (1-p)/opts (3PL-style: known guessing 1/opts, slip s = 0.1); p = the share of the misión's
   items the player retrieves from memory. Prior Beta(1,1). Exact posterior on a 101-point grid from c[opts] = [right, wrong].
   bar = v3's cc bar mapped to p: cc / (1 - s/(1-1/3))  (N1 .59 · N4-5 .65 · N6-8 .71 · N9-10 .76).
   A misión ticks when ALL hold:
     1  the posterior mean of p >= bar AND P(p >= bar - dz | votes) >= conf     (Wald-style indifference zone; dz .15, conf .9)
     2  vote rights on >= K distinct items, on >= D calendar days                (v3's K and D, on votes only)
     3  same-item delayed retention: one item right as a vote at t1 and right again as a vote at t2 with t2 - t1 >= gap_h AND that
        item's previous exposure >= ret_h (8 h) before t2 (spaced retrieval of the same item, not just practice on two days)
     4  v3's own rule still holds at that moment (n weighted rights, K, cc): a floor, so this can never tick where v3 would not.   Ticks stay permanent (v3 writes e.ok). Kill switch: ON_177f (build) and window.HZoff177f=1 (runtime: v3's rule decides again).
   ========================================================================================================== */
(function(){
"use strict";
const ON_177f=true;
const CF_177f={s:.1,conf:.9,a0:1,b0:1,dz:.15,mb:1,vh:6,ret_h:8,grid:101,cc_g:1/3,togo_max:12,pips_max:8};
function bar_177f(cc,cf){cf=cf||CF_177f;return Math.min(.95,Math.max(.3,(+cc||.5)/(1-cf.s/(1-cf.cc_g))))}
/* ---------------- pure core (node-testable) ---------------- */
const LG_177f=[];(function(){const N=CF_177f.grid;for(let i=0;i<N;i++)LG_177f.push((i+.5)/N)})();
const LT_177f={};
function lt_177f(g,s){const k=g+"|"+s;if(LT_177f[k])return LT_177f[k];const a=[],b=[];
  LG_177f.forEach(p=>{const pc=p*(1-s)+(1-p)/g;a.push(Math.log(pc));b.push(Math.log(1-pc))});return LT_177f[k]={a,b}}
/* log posterior (unnormalised) on the grid from c = {opts: [right, wrong]} */
const PRI_177f={};
function ll_177f(c,cf){const s=cf.s,pk=cf.a0+"|"+cf.b0,P0=PRI_177f[pk]||(PRI_177f[pk]=LG_177f.map(p=>(cf.a0-1)*Math.log(p)+(cf.b0-1)*Math.log(1-p))),L=P0.slice();
  for(const g in c){const x=c[g];if(!x||!(x[0]||x[1]))continue;const T=lt_177f(Math.max(2,+g||3),s);for(let i=0;i<L.length;i++)L[i]+=x[0]*T.a[i]+x[1]*T.b[i]}return L}
function pr_177f(L,bar){let mx=-1e300,Z=0,A=0,M=0;for(let i=0;i<L.length;i++)if(L[i]>mx)mx=L[i];
  for(let i=0;i<L.length;i++){const w=Math.exp(L[i]-mx),p=LG_177f[i];Z+=w;M+=w*p;if(p>=bar)A+=w}return {P:A/Z,mean:M/Z}}
function post_177f(c,bar,cf){cf=cf||CF_177f;return pr_177f(ll_177f(c,cf),bar)}
function E0_177f(){return {c:{},it:{},dd:{},nr:0,nv:0,ret:0}}
function add_177f(C,g,ok,w){const z=C[g]||(C[g]=[0,0]);z[ok?0:1]=+(z[ok?0:1]+w).toFixed(4)}
/* one answer for one misión. E: the misión's evidence; x: last-exposure map (may be {}); a: {id,ok,opts,t,td,elig,prev}; q: {gap} (hours) */
function rec_177f(E,x,a,q,cf){cf=cf||CF_177f;const id=a.id,prev=Math.max(+a.prev||0,+x[id]||0);let r="exp";
  if(a.elig){const I=E.it[id]||(E.it[id]={f:0,d:""});
    /* a vote is a spaced retrieval: first of the day for this item AND its previous exposure >= vh hours ago (or unknown: an old item) */
    if(I.d!==a.td&&!(prev>0&&a.t-prev<cf.vh*36e5)){I.d=a.td;r="vote";add_177f(E.c,String(Math.max(2,Math.min(6,+a.opts||3))),!!a.ok,1);E.nv=(E.nv||0)+1;
      if(a.ok){E.nr=(E.nr||0)+1;E.dd[a.td]=1;
        if(!I.f)I.f=a.t;else if(!E.ret&&a.t-I.f>=(+q.gap||20)*36e5&&prev>0&&a.t-prev>=cf.ret_h*36e5){E.ret=a.t;E.retI=id}}}
    else r="dup"}
  x[id]=Math.max(+x[id]||0,a.t);return r}
/* posterior + rights-to-go, memoised per evidence object (votes change a few times a day; La escalera reads it often). Not saved. */
const MEMO_177f=typeof WeakMap!=="undefined"?new WeakMap():null;
function pt_177f(E,bar,cf){const key=JSON.stringify(E.c)+"|"+bar+"|"+cf.s+"|"+cf.conf+"|"+cf.a0+"|"+cf.b0+"|"+cf.dz+"|"+cf.mb,h=MEMO_177f&&MEMO_177f.get(E);if(h&&h.key===key)return h;
  /* tick test (Wald-style indifference zone): best estimate at the bar AND conf sure the player is no lower than bar - dz */
  const lo=Math.max(.05,bar-cf.dz),ok_=X=>X.P>=cf.conf&&X.mean>=bar*cf.mb;
  const L=ll_177f(E.c,cf),P=pr_177f(L,lo),postOK=ok_(P);let togo=0;
  /* rights to go: the fewest further first-try rights (3 options, on items not voted yet) that would reach conf */
  if(!postOK){const T=lt_177f(3,cf.s);while(togo<cf.togo_max){for(let i=0;i<L.length;i++)L[i]+=T.a[i];togo++;if(ok_(pr_177f(L,lo)))break}}
  const o={key,P,postOK,togo};if(MEMO_177f)MEMO_177f.set(E,o);return o}
/* the decision for one misión: q = {cc, k(K), days} */
function dec_177f(E,q,cf){cf=cf||CF_177f;E=E||E0_177f();const bar=bar_177f(q.cc,cf),T=pt_177f(E,bar,cf),P=T.P,postOK=T.postOK,togo=T.togo;
  const nIt=Object.keys(E.it).filter(k=>E.it[k].f).length,nD=Object.keys(E.dd).length,retOK=!!E.ret;
  const nr=E.nr||0,nDisp=Math.max(1,Math.min(cf.pips_max,nr+togo)),rDisp=postOK?Math.min(nr,cf.pips_max):Math.min(nr,cf.pips_max-1,nDisp-1);
  return {bar,P:P.P,mean:P.mean,postOK,nIt,nD,retOK,togo,nr,nDisp,rDisp:Math.max(0,rDisp)}}
/* predictive P(right) on an answer with this many options (for the sim's prediction-error check) */
function pred_177f(E,opts,cf){cf=cf||CF_177f;const m=post_177f((E||E0_177f()).c,.5,cf).mean,o=Math.max(2,+opts||3);return m*(1-cf.s)+(1-m)/o}
const CORE_177f={CF:CF_177f,bar:bar_177f,post:post_177f,E0:E0_177f,rec:rec_177f,dec:dec_177f,pred:pred_177f,ON:ON_177f};
if(typeof module!=="undefined"&&module.exports)module.exports=CORE_177f;
if(typeof window==="undefined")return;
window.HZcore177f=CORE_177f;
if(window.HZ177fok||!ON_177f)return;

/* ---------------- the page ---------------- */
const now_177f=()=>Date.now();
function day_177f(t){const d=new Date(t||now_177f()),z=n=>(n<10?"0":"")+n;return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())}
const RB_177f=()=>window.HZrub172&&HZrub172._t;
function S_177f(){const T=RB_177f();if(!T||typeof st==="undefined"||!st)return null;const R=T.S();if(!R)return null;
  const B=R.b177f||(R.b177f={v:1,m:{},mig:0});B.m=B.m||{};if(!B.mig)mig_177f(R,B);return B}
/* old saves: v3's last-12 window seeds the votes at half weight (it may hold same-day repeats), items keep their right at v3's last right
   time (so the same-item retention check still needs a fresh, later delayed right), the days carry over. Nothing of v3 is changed. */
function mig_177f(R,B){B.mig=1;let n=0;try{Object.keys(R.m||{}).forEach(id=>{const e=R.m[id];if(!e||B.m[id]||(!(e.w||[]).length&&!Object.keys(e.it||{}).length))return;const E=E0_177f();
    let r=0,w=0;(e.w||[]).forEach(z=>{add_177f(E.c,String(Math.max(2,Math.min(6,+z[1]||3))),!!z[0],.5);if(z[0])r++;else w++});
    Object.keys(e.it||{}).forEach(k=>{E.it[k]={f:+e.tl||+e.t1||0,d:""}});Object.keys(e.d||{}).forEach(d=>{E.dd[d]=1});
    E.nr=Math.min(Math.floor(+e.r||0),r);E.nv=r+w;E.mg=1;B.m[id]=E;n++})}catch(_){}B.migN=n}
/* reads never create a save entry (only a vote does, in log_177f): one shared empty record stands in */
const EMPTY_177f=E0_177f();
function EV_177f(id){const B=S_177f();if(!B)return null;return B.m[id]||EMPTY_177f}
/* misiones an answer maps to (the same mapping v3's HZans172r uses) */
let STM_177f=null;
function stm_177f(){if(STM_177f)return STM_177f;const T=RB_177f();if(!T)return [];const A=[];for(let i=0;i<40;i++)A[i]=[];
  (T.MIS||[]).forEach(m=>(m.steps||[]).forEach(s=>{if(A[s-1])A[s-1].push(m)}));STM_177f=A;return A}
function mis_177f(id,k,steps0,rec){const T=RB_177f(),A=stm_177f(),ms=[];const add=m=>{if(ms.indexOf(m)<0)ms.push(m)};
  (steps0||[]).forEach(i=>(A[i]||[]).forEach(add));
  const cm=id.match(/^cr:([^:]+)/);if(cm){try{const sp=((window.CR170DATA||{}).species||[]).find(s=>s.id===cm[1]);if(sp&&sp.step)(A[sp.step-1]||[]).forEach(add)}catch(_){}}
  if(k==="prod"&&rec&&rec.l)(T.MIS||[]).forEach(m=>{if(m.skill==="resp"&&m.nivel===rec.l)add(m)});return ms}
function wrap_177f(){const o=window.HZans172r;if(typeof o!=="function"||o.__177f)return !!o;
  const nw=function(id,k,ok,opts,t,td,steps0,rec){let r;try{r=o.apply(this,arguments)}finally{try{log_177f(id,k,ok,opts,t,td,steps0,rec)}catch(_){}}return r};
  nw.__177f=1;window.HZans172r=nw;return true}
function log_177f(id,k,ok,opts,t,td,steps0,rec){const B=S_177f();if(!B||id==null)return;id=String(id);t=t||now_177f();td=td||day_177f(t);opts=+opts||3;
  const T=RB_177f(),RU=((window.HZrub172&&HZrub172.table)||{}).rules||{};
  const never=(RU.never_counts||["recent","help","context","luck"]).indexOf(k)>=0,graded=opts>=(RU.min_opts||2);
  /* the item's previous exposure: fx169f's last-asked time, read before fx169f updates it for this answer */
  const prev=rec&&+rec.la||0,ms=mis_177f(id,k,steps0,rec);let vote=false;
  ms.forEach(m=>{const al=(RU.skills||{})[m.skill]||[],elig=!never&&graded&&al.indexOf(k)>=0;if(!elig)return;const q=T.need(m.id)||{};
    const E=B.m[m.id]||(B.m[m.id]=E0_177f());if(rec_177f(E,{},{id,ok:!!ok,opts,t,td,elig,prev},{gap:q.gap})==="vote")vote=true});
  if(vote)try{T.dirty()}catch(_){}}
/* v3's eval_172r hands its result here (anchor in rb172a's runtime) */
window.HZev177f=function(X){if(window.HZoff177f||!X||!X.m||!X.q)return X;const E=EV_177f(X.m.id);if(!E)return X;
  const q=X.q,d=dec_177f(E,{cc:q.cc,k:X.K,days:q.days});
  /* v3's own decision is an explicit floor (today AND raw), not only an implied one */
  const today=!!X.today&&d.postOK&&d.nIt>=X.K,raw=today&&!!X.raw&&d.nD>=q.days&&d.retOK;
  X.v3_177f={today:X.today,raw:X.raw,nIt:X.nIt,nD:X.nD,gapOk:X.gapOk,n:q.n};
  X.today=today;X.raw=raw;X.nIt=d.nIt;X.gapOk=d.retOK;
  X.nD=d.retOK?d.nD:Math.min(d.nD,Math.max(0,q.days-1));
  q.n=d.nDisp;X.pr177f=X.e&&X.e.ok?d.nDisp:d.rDisp;X.p177f=+d.P.toFixed(3);X.d177f=d;return X};
window.HZ177f={on:()=>!window.HZoff177f,S:S_177f,ev:EV_177f,dec:id=>{const T=RB_177f();const x=T&&T.eval(id);return x&&x.d177f},core:CORE_177f,_wrap:wrap_177f};
function boot_177f(){if(!wrap_177f()||!RB_177f())return setTimeout(boot_177f,400);try{S_177f();RB_177f().dirty()}catch(_){}}
boot_177f();
window.HZ177fok=1;
})();
