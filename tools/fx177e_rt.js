/* ===== fx177e: guess-aware FSRS grading for multiple-choice answers (s177, algorithm upgrade).
   Before: fx120's answer hook graded every right answer from memory (cold, audio, context) FSRS Good (3), whatever the number
   of options. A lucky 1-in-3 guess was scheduled like real recall: S = 3.71 d on a new card, about 6 days before it came back.
   After: a right pick from k options is evidence, not proof. P(known | right) = q = R / (R + (1 − R)/k), with R the card's FSRS
   retrievability at answer time (0.5 for a card the model has never seen). The card takes the FSRS update in expectation over
   the two hidden outcomes, recalled (Good) and guessed (a failed retrieval the answer feedback re-taught, FSRS Again):
     S' = q·S_Good + (1 − q)·S_Again,   D' = q·D_Good + (1 − q)·D_Again,   n + 1, lapses unchanged (a right answer is no lapse).
   That is the posterior-mean (least-squares) estimate of the next stability. tools/fx177e_test.js measured it against the old
   grade, a Good/Hard threshold at q ≥ 0.9, a collapse that matches the mixture's recall curve at RET, and a two-hypothesis filter.
   Unchanged: misses (Again), helped / first-sight answers (Hard), self-rated said-aloud production with no options (Good).
   A "prod" answer that comes with 2+ options is a pick, so it is guess-corrected too (picking from options is never production).
   Production never shares a card with recognition: a prod answer on a recognition key gets its own «pr:» card.
   Honest by construction: S' ≤ S_Good and D' ≥ D_Good, so an estimate can only get more careful, never more flattering.
   Kill switch: ON177e = false (or st.g177e.off = 1) restores the old grade exactly. No chance, no network, no new card fields. ===== */
(function(){
const ON177e=true;                      /* kill switch */
const R_NEW177e=.5, RET0177e=.85;
const FA177e=19/81, DE177e=-.5, DAY177e=864e5;
const Rof177e=(t,S)=>S>0?Math.pow(1+FA177e*Math.max(0,t)/S,DE177e):0;
const fac177e=r=>(Math.pow(r,1/DE177e)-1)/FA177e;   /* days to reach r, per day of S */
/* posterior that a right pick was real recall */
function post177e(R,k){k=+k||3;if(k<2)return 1;R=Math.max(0,Math.min(1,R==null?R_NEW177e:R));const g=(1-R)/k;return R+g>0?R/(R+g):0}
/* alternative collapse (measured, not shipped): one card whose recall curve crosses RET on the same day as the mixture's */
function mixR177e(cG,cA,q,ret){const m=t=>q*Rof177e(t,cG.S)+(1-q)*Rof177e(t,cA.S);let lo=0,hi=cG.S*fac177e(ret);
  for(let i=0;i<48;i++){const mid=(lo+hi)/2;if(m(mid)>ret)lo=mid;else hi=mid}
  return Math.max(Math.min(cA.S,cG.S),Math.min(cG.S,lo/fac177e(ret)))}
/* the grade itself: pure. Returns the new card, or null to keep the caller's own review (old behaviour). */
function grade177e(c0,g,now,kind,opts,review,o){o=o||{};if(o.off||g!==3||typeof review!=="function")return null;
  const k=+opts||0;if(kind==="prod"&&k<2)return null;       /* self-rated, no options: no guessing */
  const kk=k>=2?k:3,R=c0&&c0.S?Rof177e((now-c0.t)/DAY177e,c0.S):R_NEW177e,q=post177e(R,kk);
  const cG=review(c0,3,now);if(q>=.9999)return Object.assign(cG,{q:1});
  const cA=review(c0,1,now),S=o.collapse==="R"?mixR177e(cG,cA,q,o.ret||RET0177e):q*cG.S+(1-q)*cA.S;
  return{D:+(q*cG.D+(1-q)*cA.D).toFixed(3),S:+Math.min(cG.S,S).toFixed(4),t:cG.t,n:cG.n,l:cG.l,q:+q.toFixed(3)}}
/* production never shares a card with recognition */
const PRODK177e=/^(p\||pb:|cpa:|pr:)/;
function key177e(k,kind,opts){if(!k||kind!=="prod"||(+opts||0)>=2||PRODK177e.test(k))return k;return ("pr:"+k).slice(0,120)}
const CORE177e={post:post177e,grade:grade177e,key:key177e,R:Rof177e,ON:ON177e,R_NEW:R_NEW177e};
if(typeof window==="undefined"){if(typeof module!=="undefined")module.exports=CORE177e;return}
/* ---------- in the page ---------- */
const G177e=()=>{const s=(typeof st!=="undefined"&&st)||null;if(!s)return{};if(!s.g177e||typeof s.g177e!=="object")s.g177e={v:1,n:0,good:0,soft:0,pr:0,since:Date.now()};return s.g177e};
try{G177e()}catch(_){}                 /* additive save field: old saves get it with defaults, nothing else changes */
const off177e=()=>{if(!ON177e)return true;try{return !!G177e().off}catch(_){return false}};
window.HZgrade177e=function(c0,g,now,kind,opts,review){if(off177e())return null;try{
  const c=grade177e(c0,g,now,kind,opts,review);if(!c)return null;
  const G=G177e();G.n=(G.n|0)+1;if(c.q>=.9999)G.good=(G.good|0)+1;else G.soft=(G.soft|0)+1;
  window.HZlastQ177e=c.q;delete c.q;return c}catch(_){return null}};
window.HZkey177e=function(k,kind,opts){if(off177e())return k;try{const k2=key177e(k,kind,opts);if(k2!==k){const G=G177e();G.pr=(G.pr|0)+1}return k2}catch(_){return k}};
window.HZ177e=Object.assign({state:G177e,off:off177e},CORE177e);
})();
