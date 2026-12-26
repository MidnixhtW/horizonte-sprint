/* fx177b runtime (s177 algorithm upgrade b): ONE memory model per item, FSRS-6.
   The shared card store st.fs120 (one card per item key, fx120) stays the only source of "how well do I know this" and "is it due":
   1  FSRS-6 (Ye et al., open-spaced-repetition; 21 weights, defaults from py-fsrs 6 / fsrs-rs) replaces FSRS-4.5 inside fx120's
      Rof / ivl / review (three anchors in tools/fx177b.js delegate to HZ6R177b / HZ6I177b / HZ6V177b):
      - same-day reviews (< 1 day since the last one) use the short-term term S·e^(w17·(G−3+w18))·S^(−w19), floored at 1 for a right
        answer, so massed rights inside one session can't stretch stability, and a second or third miss on the same day is
        not counted as a new lapse;
      - a miss on a later day is capped by S/e^(w17·w18) (FSRS-6), and the stability update uses the difficulty before the answer
        (reference order);
      - the forgetting curve's decay is a weight (w20) instead of the fixed −0.5.
   2  Per-player weights: a compact review log (st.fs177b.L, at most 3000 answers) is fitted once a day when it holds >= 400 answers
      (and >= 100 scored later-day answers). Deterministic: MAP fit of 8 weights (w0-w3 first-day stability, w8 growth, w11 lapse,
      w15 Hard, w20 decay) in log space with a Gaussian prior on the defaults (sigma 1 for w0-w3, 0.5 for the rest), Adam on central
      differences, chance-corrected likelihood p = g + (1 − g)·R (g = 1/options; 0 when said aloud), scored only on answers given
      half a day or more after the card's last review (seconds after a line was shown is working memory, not the card).
      Accepted only if it beats the defaults on the newest 20 % of answers (held out) and does not over-predict right answers
      there by more than the defaults do (never more flattering). Help answers (gloss on screen) never enter the likelihood; luck
      answers never touch a card at all.
   3  One due rule: La escalera's «Repaso de hoy» and its «Para repasar» leaf read the same FSRS card as Repaso / Siguiente paso
      (R below the recall target), instead of the escalera's own half-life. The old fields (st.mem, st.rb169f.it h/s/nx, st.ml169,
      e108 per-word h) are never rewritten here and keep feeding what they fed (step marks stay with their owners, marks only go up).
      HZmem177b.view(id) gives read-only views (R, due, the half-life h50, a ladder stage computed from S) for anyone who wants them.
   Recall targets: 0.9 for production cards (said aloud: pb:, p|, cpa:), the shared target (HZret164, 0.85) for recognition.
   Kill switch: ON177b = false leaves every hook undefined, so fx120 runs FSRS-4.5 exactly as before on the same cards.
   No chance, no timers for the player, nothing leaves the page. Saves: st.fs177b is new (additive); old cards load as they are
   (S keeps its meaning: days until recall falls to 90 %). Every top-level name ends in 177b. */
(function(){
"use strict";
const ON177b=true;
const DAY177b=864e5,MIN177b=6e4;
const W6_177b=[0.212,1.2931,2.3065,8.2956,6.4133,0.8334,3.0194,0.001,1.8722,0.1666,0.796,1.4835,0.0614,0.2629,1.6483,0.6014,1.8729,0.5425,0.0912,0.0658,0.1542];
const LO177b=[.001,.001,.001,.001,1,.001,.001,.001,0,0,.001,.001,.001,.001,0,0,1,0,0,0,.1];
const HI177b=[100,100,100,100,10,4,4,.75,4.5,.8,3.5,5,.25,.9,4,1,6,2,2,.8,.8];
const FIT177b=[0,1,2,3,8,11,15,20];
const SMIN177b=.001,SMAX177b=36500,LOGMAX177b=3000,NFIT177b=400;
const cl177b=(x,a,b)=>Math.max(a,Math.min(b,x));

/* ---------------- FSRS-6 (pure) ---------------- */
function model177b(w){w=(w&&w.length===21)?w:W6_177b;const DEC=-w[20],FAC=Math.pow(.9,1/DEC)-1,SF=Math.exp(w[17]*w[18]);
  const R=(t,S)=>S>0?Math.pow(1+FAC*Math.max(0,t)/S,DEC):0;
  const ivl=(S,r)=>S/FAC*(Math.pow(r,1/DEC)-1);
  const d0=g=>w[4]-Math.exp(w[5]*(g-1))+1;
  /* c: {D,S,t,n,l,...} or null; g 1 Again, 2 Hard, 3 Good, 4 Easy; returns a new card (other fields of c are kept) */
  function review(c,g,now){g=cl177b(g|0,1,4);
    if(!c||!(c.S>0))return Object.assign({},c||{},{D:+cl177b(d0(g),1,10).toFixed(3),S:+Math.max(SMIN177b,w[g-1]).toFixed(4),t:now,n:1,l:g===1?1:0,v:6});
    const e=Math.max(0,(now-(+c.t||now))/DAY177b),r=R(e,c.S);let D=+c.D;if(!(D>=1&&D<=10))D=5;
    let D2=D+(-w[6]*(g-3))*(10-D)/9;D2=cl177b(w[7]*d0(4)+(1-w[7])*D2,1,10);
    let S;const sd=e<1;
    if(sd){let inc=Math.exp(w[17]*(g-3+w[18]))*Math.pow(c.S,-w[19]);if(g>=2)inc=Math.max(inc,1);S=c.S*inc}
    else if(g===1){S=Math.min(w[11]*Math.pow(D,-w[12])*(Math.pow(c.S+1,w[13])-1)*Math.exp((1-r)*w[14]),c.S/SF)}
    else{const hp=g===2?w[15]:1,eb=g===4?w[16]:1;S=c.S*(1+Math.exp(w[8])*(11-D)*Math.pow(c.S,-w[9])*(Math.exp((1-r)*w[10])-1)*hp*eb)}
    S=cl177b(S,SMIN177b,SMAX177b);
    return Object.assign({},c,{D:+D2.toFixed(3),S:+S.toFixed(4),t:now,n:(c.n||0)+1,l:(c.l||0)+(g===1&&!sd?1:0),v:6})}
  return {w,R,ivl,review,d0,DEC,FAC}}

/* chance-corrected probability of a right answer: options o (0 = said aloud, no guessing) */
const pc177b=(r,o)=>{const g=o>=2?1/o:0;return g+(1-g)*r};

/* ---------------- the review log -> sequences (pure) ---------------- */
/* entry: [keyIndex, tMinutes, grade 1-4, options (0 = production), kind code 0 memory / 1 recent / 2 help, start]
   start: 0 = the card's first review; [S,D,tMinutes] = the card's state before this review (it existed before the log); absent = continuation */
function seqs177b(L){const by=new Map();for(const e of (L||[])){if(!Array.isArray(e)||e.length<5)continue;const k=e[0];let a=by.get(k);
    if(!a){if(e[5]===undefined)continue;a=[];by.set(k,a)}a.push(e)}return [...by.values()]}
/* events: every graded prediction the replay makes with weights w (help answers are replayed but never scored): [p, y, t, elapsedDays] */
function events177b(S,w){const M=model177b(w),out=[];for(const q of S){let c=null;const f=q[0][5];if(Array.isArray(f))c={S:f[0],D:f[1],t:f[2]*MIN177b,n:2,l:0};
    for(const e of q){const t=e[1]*MIN177b;if(c&&c.S>0&&e[4]!==2){const r=M.R((t-c.t)/DAY177b,c.S);out.push([pc177b(r,e[3]),e[2]>1?1:0,t,(t-c.t)/DAY177b])}c=M.review(c,e[2],t)}}
  return out}
/* only memory across a gap is scored: an answer seconds after the line was shown measures working memory, not the card */
const MINE177b=.5;
function nll177b(S,w,from,to,minE){const M=model177b(w);minE=minE==null?MINE177b:minE;let s=0,n=0,sp=0,so=0;for(const q of S){let c=null;const f=q[0][5];if(Array.isArray(f))c={S:f[0],D:f[1],t:f[2]*MIN177b,n:2,l:0};
    for(const e of q){const t=e[1]*MIN177b;if(c&&c.S>0&&e[4]!==2&&t>=from&&t<to&&(t-c.t)/DAY177b>=minE){const p=cl177b(pc177b(M.R((t-c.t)/DAY177b,c.S),e[3]),1e-4,1-1e-4),y=e[2]>1?1:0;
        s-=y?Math.log(p):Math.log(1-p);n++;sp+=p;so+=y}c=M.review(c,e[2],t)}}
  return {s,n,mp:n?sp/n:0,mo:n?so/n:0}}
/* the same replay without objects (the fit calls it a few hundred times); must equal nll177b (checked in the test) */
function prep177b(S){return S.map(q=>{const f=q[0][5],n=q.length,T=new Float64Array(n),G=new Int8Array(n),O=new Int8Array(n),K=new Int8Array(n);
  q.forEach((e,j)=>{T[j]=e[1]*MIN177b;G[j]=e[2];O[j]=e[3];K[j]=e[4]});return {pre:Array.isArray(f)?[f[0],f[1],f[2]*MIN177b]:null,T,G,O,K,n}})}
function nllFast177b(Q,w,from,to,minE){minE=minE==null?MINE177b:minE;const DEC=-w[20],FAC=Math.pow(.9,1/DEC)-1,SF=Math.exp(w[17]*w[18]),D04=w[4]-Math.exp(w[5]*3)+1,E8=Math.exp(w[8]);
  let s=0,n=0,sp=0,so=0;
  for(const q of Q){let has=false,S=0,D=5,t=0;if(q.pre){has=q.pre[0]>0;S=q.pre[0];D=+q.pre[1];if(!(D>=1&&D<=10))D=5;t=q.pre[2]}
    for(let j=0;j<q.n;j++){const tt=q.T[j],g=q.G[j];
      if(!has){S=Math.max(SMIN177b,w[g-1]);D=cl177b(w[4]-Math.exp(w[5]*(g-1))+1,1,10);D=+D.toFixed(3);S=+S.toFixed(4);t=tt;has=true;continue}
      const e=Math.max(0,(tt-t)/DAY177b),r=Math.pow(1+FAC*e/S,DEC);
      if(q.K[j]!==2&&tt>=from&&tt<to&&e>=minE){const o=q.O[j],gg=o>=2?1/o:0;let p=gg+(1-gg)*r;p=p<1e-4?1e-4:p>1-1e-4?1-1e-4:p;const y=g>1?1:0;s-=y?Math.log(p):Math.log(1-p);n++;sp+=p;so+=y}
      let D2=D+(-w[6]*(g-3))*(10-D)/9;D2=cl177b(w[7]*D04+(1-w[7])*D2,1,10);let S2;
      if(e<1){let inc=Math.exp(w[17]*(g-3+w[18]))*Math.pow(S,-w[19]);if(g>=2&&inc<1)inc=1;S2=S*inc}
      else if(g===1)S2=Math.min(w[11]*Math.pow(D,-w[12])*(Math.pow(S+1,w[13])-1)*Math.exp((1-r)*w[14]),S/SF);
      else S2=S*(1+E8*(11-D)*Math.pow(S,-w[9])*(Math.exp((1-r)*w[10])-1)*(g===2?w[15]:1)*(g===4?w[16]:1));
      S=+cl177b(S2,SMIN177b,SMAX177b).toFixed(4);D=+D2.toFixed(3);t=tt}}
  return {s,n,mp:n?sp/n:0,mo:n?so/n:0}}
/* deterministic MAP fit; returns {ok, w, why, n, val:{n, ll0, ll1, mp0, mp1, mo}} */
function fit177b(L,opts){opts=opts||{};const w0=(opts.w0||W6_177b).slice(),S=seqs177b(L),Q=prep177b(S);
  const ev=events177b(S,w0).filter(x=>x[3]>=MINE177b).map(x=>x[2]).sort((a,b)=>a-b);const n=ev.length,nL=(L||[]).length;
  /* gate: 400 logged answers (the spec) and at least 100 scored later-day answers, so the newest 20 % holdout has 20 or more */
  if(nL<(opts.min||NFIT177b)||n<100)return {ok:false,why:"few",n,nL,w:w0};
  const cut=ev[Math.floor(n*.8)],INF=Infinity,SIG=opts.sigma||.5,IT=opts.iter||40,LR=opts.lr||.06,H=.01;
  const th0=FIT177b.map(i=>Math.log(w0[i]));
  const wOf=th=>{const w=w0.slice();FIT177b.forEach((i,j)=>{w[i]=cl177b(Math.exp(th[j]),Math.max(LO177b[i],1e-4),HI177b[i])});return w};
  /* prior: first-day stabilities w0-w3 are the most game-specific (FSRS's own optimizer pretrains them freely): sigma 1; others 0.5 */
  const SG=FIT177b.map(i=>i<4?2*SIG:SIG);
  const obj=th=>{let p=0;th.forEach((x,j)=>{p+=(x-th0[j])*(x-th0[j])/(2*SG[j]*SG[j])});return nllFast177b(Q,wOf(th),-INF,cut).s+p};
  let th=th0.slice();const m=th.map(()=>0),v=th.map(()=>0);
  for(let it=1;it<=IT;it++){const gr=th.map((_,j)=>{const a=th.slice(),b=th.slice();a[j]+=H;b[j]-=H;return (obj(a)-obj(b))/(2*H)});
    gr.forEach((gj,j)=>{m[j]=.9*m[j]+.1*gj;v[j]=.999*v[j]+.001*gj*gj;const mh=m[j]/(1-Math.pow(.9,it)),vh=v[j]/(1-Math.pow(.999,it));th[j]-=LR*mh/(Math.sqrt(vh)+1e-8)})}
  const w1=wOf(th),a=nllFast177b(Q,w0,cut,INF),b=nllFast177b(Q,w1,cut,INF);
  const val={n:a.n,ll0:+(a.s/Math.max(1,a.n)).toFixed(4),ll1:+(b.s/Math.max(1,b.n)).toFixed(4),mp0:+a.mp.toFixed(3),mp1:+b.mp.toFixed(3),mo:+a.mo.toFixed(3)};
  if(a.n<20)return {ok:false,why:"holdout",n,w:w0,val};
  if(!(b.s/b.n<a.s/a.n-.002))return {ok:false,why:"no gain",n,w:w0,val};
  if(b.mp-b.mo>Math.max(.02,a.mp-a.mo))return {ok:false,why:"flatters",n,w:w0,val};
  return {ok:true,n,w:w1.map(x=>+x.toFixed(4)),val}}

/* ---------------- item keys and recall targets (mirror of fx120's keyOf in the page) ---------------- */
const keyOf177b=id=>{id=String(id);if(id.startsWith("m:"))return id.slice(2);if(id.startsWith("p:"))return "p|"+id.slice(2);if(id.startsWith("l:"))return "l|"+id.slice(2,120);
  let m=id.match(/^e117:([a-z]+):(\d+)/);if(m)return "pb:"+m[1]+":"+m[2];m=id.match(/^(?:e108|ai118):([a-z]+):(\d+)/);if(m)return "b:"+m[1]+":"+m[2];m=id.match(/^dj:([a-z]+):(\d+)/);if(m)return "pb:"+m[1]+":"+m[2];return /^(hk|dt|bc|sr|cp|cpa|t):/.test(id)?id.slice(0,120):null};
const prodKey177b=k=>/^(pb:|p\||cpa:)/.test(String(k||""));
const IVL177b=[1,1,4,7,14,60,180];
/* a ladder stage computed from the card (read-only view; never written to st.rb169f): the highest rung whose interval the item
   would still pass at the recall target */
function stageOfS177b(M,S,ret){if(!(S>0))return 0;const d=M.ivl(S,ret);let s=1;for(let i=1;i<IVL177b.length;i++)if(d>=IVL177b[i])s=i;return s}

const core177b={ON:ON177b,W6:W6_177b,LO:LO177b,HI:HI177b,FIT:FIT177b,model:model177b,pc:pc177b,seqs:seqs177b,events:events177b,nll:nll177b,nllFast:nllFast177b,prep:prep177b,MINE:MINE177b,fit:fit177b,
  keyOf:keyOf177b,prodKey:prodKey177b,stageOfS:stageOfS177b,IVL:IVL177b,LOGMAX:LOGMAX177b,NFIT:NFIT177b};
if(typeof module!=="undefined"&&module&&module.exports)module.exports=core177b;
if(typeof window==="undefined")return;
window.HZ177bcore=core177b;
if(!ON177b){window.HZ177b={on:false};return}
if(window.HZ177bok)return;

/* ---------------- in the page ---------------- */
const S177b=()=>{if(typeof st==="undefined"||!st)return null;let X=st.fs177b;if(!X||typeof X!=="object")X=st.fs177b={v:1,KL:[],L:[],w:null,fit:null};
  if(!Array.isArray(X.KL))X.KL=[];if(!Array.isArray(X.L))X.L=[];if(X.w&&!(Array.isArray(X.w)&&X.w.length===21&&X.w.every(x=>isFinite(x))))X.w=null;return X};
let M177b=model177b(null),KI177b=null;
function useW177b(){const X=S177b();M177b=model177b(X&&X.w)}
const ret177b=k=>prodKey177b(k)?.9:(()=>{try{return window.HZret164?+HZret164():.85}catch(_){return .85}})();
const card177b=k=>{try{const F=st.fs120;return k&&F&&F[k]&&F[k].S>0?F[k]:null}catch(_){return null}};
function kidx177b(X,k){if(!KI177b||KI177b.n!==X.KL.length){KI177b=new Map();X.KL.forEach((x,i)=>KI177b.set(x,i));KI177b.n=X.KL.length}
  let i=KI177b.get(k);if(i==null){i=X.KL.length;X.KL.push(k);KI177b.set(k,i);KI177b.n=X.KL.length}return i}
function trim177b(X){if(X.L.length<=LOGMAX177b)return;X.L.splice(0,X.L.length-Math.round(LOGMAX177b*.8));
  const used=new Map(),KL=[];X.L.forEach(e=>{let j=used.get(e[0]);if(j==null){j=KL.length;used.set(e[0],j);KL.push(X.KL[e[0]])}e[0]=j});X.KL=KL;KI177b=null}
let since177b=0;
function log177b(k,g,now,kind,opts,c0){const X=S177b();if(!X||!k)return;const ki=kidx177b(X,k),kc=kind==="help"?2:kind==="recent"?1:0,o=kind==="prod"?0:Math.max(2,+opts||3);
  const e=[ki,Math.round(now/MIN177b),g|0,o,kc];
  if(!X.L.some(x=>x[0]===ki))e.push(c0&&c0.S>0?[+(+c0.S).toFixed(4),+(+c0.D||5).toFixed(3),Math.round((+c0.t||now)/MIN177b)]:0);
  X.L.push(e);trim177b(X);if(++since177b>=100){since177b=0;setTimeout(maybeFit177b,4000)}}
/* the fit runs at most once per calendar day, when the page is idle */
const day177b=t=>{const d=new Date(t||Date.now()),z=n=>(n<10?"0":"")+n;return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())};
let busy177b=false;
function maybeFit177b(){const X=S177b();if(!X||busy177b)return;const td=day177b();if(X.fit&&X.fit.d===td)return;if(X.L.length<NFIT177b)return;
  busy177b=true;const run=()=>{try{const r=fit177b(X.L,{});X.fit={d:td,ok:r.ok,why:r.why||"",n:r.n,val:r.val||null};if(r.ok){X.w=r.w;useW177b()}try{if(typeof save==="function")save()}catch(_){}}catch(_){}busy177b=false};
  if(window.requestIdleCallback)requestIdleCallback(run,{timeout:20000});else setTimeout(run,50)}

/* the hooks fx120 and fx169f call (anchors in tools/fx177b.js) */
window.HZ6R177b=(t,S)=>M177b.R(t,S);
window.HZ6I177b=(S,r)=>M177b.ivl(S,r);
window.HZ6V177b=(c,g,now)=>M177b.review(c,g,now);
window.HZskip177b=kind=>kind==="luck";
window.HZlog177b=log177b;
/* La escalera: recall and due from the item's FSRS card; an item without a card keeps the escalera's own half-life rule */
window.HZp177b=(id,rec,t)=>{const c=card177b(keyOf177b(id));if(c)return M177b.R(((t||Date.now())-c.t)/DAY177b,c.S);
  if(!rec||!rec.tl)return 1;return Math.pow(2,-((t||Date.now())-rec.tl)/DAY177b/Math.max(.5,rec.h||1))};
window.HZdue177b=(id,rec,t)=>{const k=keyOf177b(id),c=card177b(k);if(c)return M177b.R(((t||Date.now())-c.t)/DAY177b,c.S)<ret177b(k);return ((rec&&rec.nx)||0)<=(t||Date.now())};
/* coach73 / fx164c grade through HZfsrs120.grade: log those answers too */
function wrapGrade177b(){const F=window.HZfsrs120;if(!F||!F.grade||F.grade.__177b)return;const g0=F.grade;
  const w=function(k,g){let c0=null;try{c0=F.card(k)}catch(_){}const c=g0.apply(this,arguments);try{log177b(k,g,Date.now(),"cold",3,c0)}catch(_){}return c};w.__177b=1;F.grade=w}
window.HZmem177b={on:true,
  view:id=>{const k=keyOf177b(id)||String(id),c=card177b(k);if(!c)return null;const now=Date.now(),R=M177b.R((now-c.t)/DAY177b,c.S),ret=ret177b(k);
    return {key:k,R:+R.toFixed(3),S:c.S,D:c.D,ret,due:R<ret,dueAt:Math.round(c.t+M177b.ivl(c.S,ret)*DAY177b),h50:+M177b.ivl(c.S,.5).toFixed(2),stage:stageOfS177b(M177b,c.S,ret),prod:prodKey177b(k)}},
  ret:ret177b,w:()=>M177b.w.slice(),fit:()=>{const X=S177b();return X&&X.fit},log:()=>{const X=S177b();return X?X.L.length:0},refit:()=>{const X=S177b();if(X)X.fit=null;maybeFit177b()},core:core177b};
function boot177b(){if(!S177b())return setTimeout(boot177b,500);useW177b();wrapGrade177b();setTimeout(()=>{wrapGrade177b();maybeFit177b()},8000)}
boot177b();
window.HZ177bok=1;
})();
