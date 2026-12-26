/* fx177c runtime (wild creature levels follow your buddy; no more «Ganaste sin pelear»). Injected by tools/fx177c.js before </body>.
   One shared scope: every top-level name ends in 177c. Seeded chance only (the fight's own seeded rng), no timers, nothing leaves the page.

   Before (cr170a + cr170b): each spawn row of El monte de La Popa had a fixed level band (tucán 2-3, cangrejo 2-4, tití 3-4, falso /
   trancón 3-5, tilde 4-5), rolled uniformly and blind to the partner. repel170a skipped the fight when wildLv < partnerLv-3 and
   repelWin170a gave the partner experience and a route pip with no question at all: 25% of wild encounters at partner Nv 6, 65% at
   Nv 7, 91% at Nv 8, 100% at Nv 9-10.

   Now:
   1  Partner-anchored level, bounded (the open-route «rubber band»): foeLv = clamp(partnerLv + U{-2..+1}, floor, floor + 8), floor =
      the route's lv[0] (2). The roll uses the fight's seeded rng right after the species pick (species weights, the gate and cr170b's
      «unowned first» stay as they were: the route keeps its identity through its species). Special fights that swap the route table
      for one call (tw172a's hicotea / caimancito) keep their own level.
   2  The auto-win is gone: when cr170a's repel rule would still fire (a foe more than 3 below the partner from any other source, or the
      dormant form-3 repel switch), it becomes a «pelea rápida»: a real one-question fight. The foe has 1 Vida (bar full, so the catch
      odds are not cut): one right Frase wins it, with the normal win (experience, route pip, pesos). A miss is a normal miss (the one
      Vida rule) and the fight goes on; nothing is ever lost.
   Nothing is stored for the level: it is computed. st.cr170.lv177c = {v:1, n, q} only counts scaled fights and quick fights (additive,
   defaults filled the first time a wild fight starts, a migration never removes a field). Kill switch: ON177c = false restores the fixed bands and the auto-win.
   Pure core: window.HZfx177c.core (band, roll, wild, quickS, repelOld, mig) runs without a page (tools/fx177c_test.js). */
(function(){
"use strict";
const W177c=typeof window!=="undefined"?window:globalThis;
if(W177c.HZfx177c)return;
const ON177c=true;
const TUNE177c={lo:-2,hi:1,span:8,floor:2,quick:true};

/* ===================== pure core ===================== */
const clamp177c=(x,a,b)=>Math.max(a,Math.min(b,x));
/* the band a partner at level P meets on a route with this floor: [lowest, highest] */
function band177c(P,floor,o){o=o||TUNE177c;const f=(floor|0)||o.floor;return[clamp177c((P|0)+o.lo,f,f+o.span),clamp177c((P|0)+o.hi,f,f+o.span)]}
/* one seeded level: P + U{lo..hi}, clamped to [floor, floor + span] */
function roll177c(P,floor,rng,o){o=o||TUNE177c;const f=(floor|0)||o.floor;const d=o.lo+Math.floor(rng()*(o.hi-o.lo+1));return clamp177c((P|0)+d,f,f+o.span)}
/* cr170a's repel rule, unchanged (repel170a): a foe more than 3 below the partner, or an owned form-3 species with the switch on */
const repelOld177c=(wildLv,leadLv,form3,on)=>wildLv<leadLv-3||!!(form3&&on);
/* a spawn {sp, lv, ...} -> the same spawn at the partner-anchored level. c = {on, P, floor, table, table0}: a swapped table
   (table !== table0, a special fight) or no partner keeps the spawn as it is */
function wild177c(w,c,rng){if(!w||!c||!c.on||typeof rng!=="function")return w;if(c.table0&&c.table!==c.table0)return w;if(!((c.P|0)>=1))return w;
  return Object.assign({},w,{lv:roll177c(c.P,c.floor,rng),lv0:w.lv,s177c:1})}
/* a «pelea rápida»: the wild foe has 1 Vida of 1 (one right answer downs it; the bar reads full, so the catch odds see an unhurt foe) */
function quickS177c(S){if(!S||!Array.isArray(S.foes)||!S.foes[0])return S;const F=S.foes[0];F.hp=1;F.max=1;S.q177c=1;return S}
/* additive save fields: st.cr170.lv177c = {v:1, n (scaled wild fights), q (quick fights)}; never removes or rewrites anything else */
function mig177c(s){if(!s||typeof s!=="object")return s;const L=s.lv177c;if(!L||typeof L!=="object"||Array.isArray(L))s.lv177c={v:1,n:0,q:0};
  else{if(!(L.v>=1))L.v=1;L.n=Math.max(0,L.n|0);L.q=Math.max(0,L.q|0)}return s}
const CORE177c={on:ON177c,tune:TUNE177c,band:band177c,roll:roll177c,repelOld:repelOld177c,wild:wild177c,quickS:quickS177c,mig:mig177c};

/* ===================== the page ===================== */
const K177c=()=>W177c.CR170core||null;
/* the route's own table, captured once at load (tw172a swaps it for one call during a special fight, then puts it back) */
const T0177c=(()=>{try{const K=K177c();return K&&K.data&&K.data.routes&&K.data.routes.monte_popa?K.data.routes.monte_popa.table:null}catch(_){return null}})();
const sv177c=()=>{try{return(typeof st!=="undefined"&&st&&st.cr170)?mig177c(st.cr170):null}catch(_){return null}};
const E177c=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const gl177c=en=>`<span class="en154 cren">${E177c(en)}</span>`;
/* called by cr170a's fight170a("wild") right after the species pick (tools/fx177c.js edit 1) */
function wildPage177c(w,R,P,rng){if(!ON177c||!w||!R)return w;const s=sv177c();
  const w2=wild177c(w,{on:true,P:P|0,floor:(Array.isArray(R.lv)?R.lv[0]:0)|0,table:R.table,table0:T0177c},rng);
  if(w2&&w2.s177c&&s)s.lv177c.n++;return w2}
/* called when a fight starts with a foe that cr170a would have skipped (edit 3) */
function quickPage177c(S){if(!ON177c||!TUNE177c.quick)return S;const s=sv177c();if(s)s.lv177c.q++;return quickS177c(S)}
const introQ177c=msg=>`<b lang="es">Pelea rápida: este se va con una sola frase bien dicha.</b>${gl177c("Quick fight: one right line sends it off.")} `+(msg||"");
W177c.HZfx177c={on:()=>ON177c,quickOn:()=>!!(ON177c&&TUNE177c.quick),wild:wildPage177c,quick:quickPage177c,introQ:introQ177c,core:CORE177c,table0:()=>T0177c};
})();
