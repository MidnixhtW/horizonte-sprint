/* fx164f_rt (s164 package F: visual leftovers, small UX, economy). Runtime half of tools/fx164f.js.
   1. Economy: pesos earned outside a fight are cut to a tenth, pesos earned inside a fight to a half (so one clean wild fight pays
      about $30 and «≈ 2 peleas» for a $60 upgrade is true again). Shop prices are untouched. Balances already saved are never
      touched: only new income is scaled. The texts that announce a payout (toasts, scene end lines, «Ya casi», the 🎁 care package)
      show the scaled number, and «coins / monedas» read «pesos».
   2. Chance is never sold: the paid scratch cards, lotteries and mystery crates leave the BX shop lists.
   3. Street surprises: at most 3 per session and never two within 5 minutes (gate used by the suTick patch in fx164f.js).
   4. First walk: while the auto-walk runs, new toasts, the postcard card (#card116) and dialogs (lore popups such as Xolo,
      Abuela Carmen, secrets) wait in a queue and show one at a time after you arrive, so nothing breaks the walk or piles up.
   5. Campaign step end «¡Listo!»: a small result card (aciertos de este paso, Fluidez FP).
   All names end in 164f. No chance, no network. */
(function(){
if(window.HZ164fok)return;
const W164f=window;
/* ---------------- 1. economy ---------------- */
const inFight164f=()=>{try{return !!(typeof battle!=="undefined"&&battle&&(battle.active||E164f.end))}catch(_){return false}};
const E164f={end:0,div:10,fdiv:2};
function pay164f(n,fight){n=+n||0;if(n<=0)return n;return Math.max(1,Math.round(n/(fight?E164f.fdiv:E164f.div)))}
W164f.HZpay164f=n=>pay164f(n,false);
/* gainCash: every positive payout goes through here (quests, mandados, scenes, chests, level-up rewards, fights) */
function wrapCash164f(){if(typeof gainCash!=="function"||gainCash.__z164f)return;const f=gainCash;
  const g=function(n){if(!(n>0))return f.apply(this,arguments);const fi=inFight164f(),m=pay164f(n,fi);
    if(fi){try{const b=battle,d=n-m;if(b&&d>0&&(b.cash||0)>=d)b.cash-=d}catch(_){}}
    return f.call(this,m)};
  g.__z164f=1;gainCash=g;W164f.gainCash=g}
/* endBattle: its bonus payout runs after battle.active is cleared; count it as fight money */
function wrapEnd164f(){if(typeof endBattle!=="function"||endBattle.__z164f)return;const f=endBattle;
  const g=function(){E164f.end++;try{return f.apply(this,arguments)}finally{E164f.end--}};g.__z164f=1;endBattle=g;W164f.endBattle=g}
/* functions that add pesos straight to st.cash and return a text: take back the surplus, rewrite the text */
function takeBack164f(name,rewrite){const f=W164f[name];if(typeof f!=="function"||f.__z164f)return;
  const g=function(){let c0=0;try{c0=st.cash}catch(_){}const r=f.apply(this,arguments);
    try{const d=st.cash-c0;if(d>0){const m=pay164f(d,false);st.cash-=d-m;if(rewrite)return rewrite(r,d,m)}}catch(_){}return r};
  g.__z164f=1;W164f[name]=g;try{if(name==="supplyDrop")supplyDrop=g;if(name==="openCare")openCare=g}catch(_){}}
/* text: +$N / $N in pesos / N coins -> scaled number, one currency name */
/* a scaled number carries an invisible word joiner after «$», so no later pass scales it twice */
const MK164f="⁠",num164f=n=>+String(n).replace(/,/g,"");
const coins164f=t=>String(t).replace(/🪙\s*(\d[\d,]*)\s*(coins|monedas)/g,"+$$$1").replace(/(\d[\d,]*)\s*(coins|monedas)\b/g,"$1 pesos").replace(/\bcoins\b/g,"pesos").replace(/\bmonedas\b/g,"pesos");
const inPesos164f=t=>String(t).replace(/\$(\d[\d,]*) (in|en) pesos/g,(m,n)=>"+$"+MK164f+pay164f(num164f(n),false));
const scaleTxt164f=(t,fight)=>inPesos164f(String(t).replace(/(\+\s?\$)(\d[\d,]*)/g,(m,p,n)=>p+MK164f+pay164f(num164f(n),fight)));
const money164f=t=>{if(typeof t!=="string")return t;const s=coins164f(t);return inFight164f()?s:scaleTxt164f(s,false)};
function wrapPop164f(){if(typeof popText!=="function"||popText.__z164f)return;const f=popText;
  const g=function(t){const a=[...arguments];if(typeof t==="string"&&inFight164f())a[0]=scaleTxt164f(coins164f(t),true);return f.apply(this,a)};g.__z164f=1;popText=g;W164f.popText=g}
function wrapClose164f(){if(typeof soClose!=="function"||soClose.__z164f)return;const f=soClose;
  const g=function(){const r=f.apply(this,arguments);try{return r.map(x=>typeof x==="string"?scaleTxt164f(x,false):x)}catch(_){return r}};g.__z164f=1;soClose=g;W164f.soClose=g}
/* reward tables that only show a label (their payout runs through gainCash): scale the label once */
function labels164f(){try{for(const L of [typeof DUTY!=="undefined"?DUTY:null,typeof PASS!=="undefined"?PASS:null,typeof WHEEL!=="undefined"?WHEEL:null])if(L&&!L.__z164f){L.__z164f=1;L.forEach(x=>{if(x&&typeof x.t==="string")x.t=x.t.replace(/\$(\d[\d,]*)/g,(m,n)=>"$"+pay164f(+n.replace(/,/g,""),false))})}}catch(_){}}
/* scene end lines and other #view texts that announce «+$N» (not the fight result table, not the luck games: those are exact) */
const seen164f=new WeakMap();
function viewMoney164f(root){try{if(inFight164f())return;const v=root||document.getElementById("view");if(!v||v.querySelector("table.br,.su123"))return;
  /* only the texts that promise a payout from a literal (scene «Perfect. +$30.», mandado «(+$60)»); a «+$N» built from the real
     st.cash change is already exact and stays */
  const tw=document.createTreeWalker(v,NodeFilter.SHOW_TEXT);let n;while((n=tw.nextNode())){const t=n.nodeValue;if(!t||seen164f.get(n)===t)continue;
    let u=t;if(/Perfect[oa]?\.\s*\+\$\d|\(\+\$\d/.test(t))u=t.replace(/(Perfect[oa]?\.\s*\+\$|\(\+\$)(\d[\d,]*)/g,(m,p,x)=>p+MK164f+pay164f(num164f(x),false));
    if(/\bcoins\b|\bmonedas\b/.test(u))u=coins164f(u);seen164f.set(n,u);if(u!==t)n.nodeValue=u}}catch(_){}}
/* 2. chance is never sold: paid scratch cards, lotteries and mystery crates leave the shop */
const PAIDCHANCE164f=k=>/^(scratch|zscr|lotto|zlott|crate[pd]$)/.test(k);
function shop164f(){try{if(typeof BXSUP==="object"&&BXSUP){for(const k of Object.keys(BXSUP)){const it=BXSUP[k];if(PAIDCHANCE164f(k)||(it&&/scratch card|lottery|mystery crate/i.test(it.n||"")))delete BXSUP[k]}}
  if(typeof BMPOOL!=="undefined"&&Array.isArray(BMPOOL))for(let i=BMPOOL.length-1;i>=0;i--){const x=BMPOOL[i],k=String(x&&x.k||"").replace(/^x/,"");if(PAIDCHANCE164f(k)||/scratch card|lottery|mystery crate/i.test(x&&x.n||""))BMPOOL.splice(i,1)}}catch(_){}}
/* 3. street surprises: <= 3 a session, >= 5 minutes apart */
const SUR164f={n:0,t:-1e12};
W164f.HZsur164f=function(mark){const now=Date.now();if(mark){SUR164f.n++;SUR164f.t=now;return true}return SUR164f.n<3&&now-SUR164f.t>=300000};
/* ---------------- 4. first walk: one message at a time ---------------- */
const Q164f=[],LOG164f=[];let walkEnd164f=0,lastShow164f=0;
const walking164f=()=>{try{return typeof autoWalk!=="undefined"&&!!autoWalk&&typeof mode!=="undefined"&&mode==="world"}catch(_){return false}};
const dlgOn164f=()=>{try{return typeof dlgOpen!=="undefined"&&!!dlgOpen}catch(_){return false}};
function wrapToast164f(){if(typeof toast!=="function"||toast.__z164f)return;const f=toast;
  const g=function(m){const a=[...arguments];if(typeof m==="string"){a[0]=money164f(m);LOG164f.push(a[0]);if(LOG164f.length>20)LOG164f.shift()}
    if(walking164f()&&typeof a[0]==="string"&&!/^🧭/.test(a[0])){Q164f.push({k:"t",a,self:this,f});return}
    return f.apply(this,a)};g.__z164f=1;toast=g;W164f.toast=g}
function wrapDialog164f(){if(typeof dialog!=="function"||dialog.__z164f)return;const f=dialog;
  const g=function(){if(walking164f()){Q164f.push({k:"d",a:[...arguments],self:this,f});return}return f.apply(this,arguments)};g.__z164f=1;dialog=g;W164f.dialog=g}
/* the postcard card: hold it while walking, show it again after the walk */
function card164f(){try{const c=document.getElementById("card116");if(!c||c.__z164f)return;if(!walking164f())return;
    const html=c.innerHTML;c.remove();Q164f.push({k:"c",html})}catch(_){}}
function flush164f(){try{const w=walking164f();document.body.classList.toggle("aw164f",w);
    if(w){walkEnd164f=0;return}if(!walkEnd164f)walkEnd164f=Date.now();
    if(!Q164f.length||dlgOn164f()||Date.now()-walkEnd164f<600||Date.now()-lastShow164f<2600)return;
    if(document.getElementById("card116"))return;
    const x=Q164f.shift();lastShow164f=Date.now();
    if(x.k==="t")x.f.apply(x.self,x.a);
    else if(x.k==="d")x.f.apply(x.self,x.a);
    else if(x.k==="c"){const c=document.createElement("div");c.id="card116";c.__z164f=1;c.setAttribute("role","status");c.innerHTML=x.html;c.onclick=()=>c.remove();document.body.appendChild(c);setTimeout(()=>{if(c.isConnected)c.remove()},6000)}}catch(_){}}
/* ---------------- 5. campaign step end: a result card ---------------- */
const R164f={ok:0,n:0,fp0:null};
const fp164f=()=>{try{return window.HZparche122&&HZparche122.state?+HZparche122.state().fp||0:0}catch(_){return 0}};
function wrapRecord164f(){const f=W164f.record;if(typeof f!=="function"||f.__z164f)return;const g=function(id,ok){try{R164f.n++;if(ok)R164f.ok++}catch(_){}return f.apply(this,arguments)};g.__z164f=1;W164f.record=g;try{record=g}catch(_){}}
document.addEventListener("click",e=>{try{const b=e.target&&e.target.closest&&e.target.closest('#cpRoot [data-cp="open"],#cpRoot [data-cp="go"]');if(b){R164f.ok=0;R164f.n=0;R164f.fp0=fp164f()}}catch(_){}},true);
function listo164f(){try{const v=document.getElementById("view");if(!v)return;const r=v.querySelector("#cpRoot");if(!r||r.querySelector(".r164f"))return;
    const h=r.querySelector("h1,h2,.pix");if(!h||!/¡Listo!/.test(h.textContent))return;const w=r.querySelector(".win");if(!w||!w.querySelector('[data-cp="go"],[data-cp="home"]'))return;
    const top=w.firstElementChild;if(!top||!/✅/.test(top.textContent))return;
    const fp=fp164f(),d=R164f.fp0==null?0:fp-R164f.fp0;
    const c=document.createElement("div");c.className="r164f";
    c.innerHTML=(R164f.n?`<div class="k164f"><b>${R164f.ok} de ${R164f.n}</b><span>aciertos en este paso</span><span class="en154">right in this step</span></div>`:"")+
      `<div class="k164f"><b>${fp} FP${d>0?" · +"+d:""}</b><span>tu Fluidez Parche</span><span class="en154">your Fluidez Parche</span></div>`+
      `<div class="k164f"><b>✅</b><span>paso hecho</span><span class="en154">step done</span></div>`;
    top.after(c)}catch(_){}}
/* ---------------- wiring ---------------- */
const rw164f=(r,d,m)=>{const f=t=>String(t).replace(/(🪙\s*)?\$?(\d[\d,]*)\s*(coins|monedas|in pesos|en pesos)/,"+$"+MK164f+m);
  if(typeof r==="string")return f(r);if(r&&typeof r.t==="string")r.t=f(r.t);return r};
function wire164f(){wrapCash164f();wrapEnd164f();
  for(const k of ["supplyDrop","supplyDrop45","openCare","openCareR"])takeBack164f(k,rw164f);
  wrapPop164f();wrapClose164f();labels164f();shop164f();wrapToast164f();wrapDialog164f();wrapRecord164f()}
wire164f();setTimeout(wire164f,1500);setTimeout(wire164f,6000);
setInterval(flush164f,250);
try{new MutationObserver(()=>{card164f()}).observe(document.body,{childList:true})}catch(_){}
function startView164f(){const v=document.getElementById("view");if(!v)return setTimeout(startView164f,500);
  let t=0;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(()=>{viewMoney164f(v);listo164f()},60)}).observe(v,{childList:true,subtree:true,characterData:true})}
startView164f();
W164f.HZ164f={log:LOG164f,pay:pay164f,money:money164f,scaleTxt:scaleTxt164f,coins:coins164f,Q:Q164f,R:R164f,inFight:inFight164f,wire:wire164f,E:E164f};
W164f.HZ164fok=1;
})();
