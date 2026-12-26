/* fx176d runtime (s176, Dre playtest S9 fixes #4 honest marks and #5 pad hygiene). See tools/fx176d.js.
   One shared scope: every name here ends in 176d (the IIFE keeps them private). No chance, no player timers, nothing leaves the page.
   4  Honest marks
      ★ Lo dominas needs evidence on two different calendar days. A step may hold ★ only when one of these holds:
        - its right answers that count for La escalera (cold, audio, prod or context; never recent, help or luck) fall on 2+ days
          (st.rb169f.sp[i].days, written by fx169f's logger);
        - one of its items climbed to review stage 2+ on the honest ladder (stage 1 on one day, stage 2 on a later day, 20 h after);
        - one of its chunks reached stage 2+ in fx169d's chunk loop (st.ml169, same rule).
        A checkpoint step needs that evidence on 6 of the 9 steps of its Etapa. Same-day repeats never count.
        The cap (★ -> ✓ without the evidence) sits on every way a mark is read or kept:
        - HZesc91.stat (the v1 ladder, «kept>=5» gave ★ from answers given minutes ago; fx169f, fx169e and cr170's evolution gate read it);
        - HZescalera.mark (rb172a, fx169c and cr170 read it);
        - marks already saved in st.rb169f.mk (they go back to ✓ at boot and every few seconds);
        - mark sources added later through HZescalera.addMarkSource.
      No ✓ celebration on a miss: for 1.5 s after a miss the v1 ladder reads fx169e's last celebrated marks, so a rise is celebrated
      after the next right answer, never on the miss; a toast with ✓ asked for in that window is held and shown after the next right answer.
   5  Pad hygiene (one wrapper around navigator.getGamepads, so every pad loop in the page reads the same masked pad)
      a  A is ignored for 350 ms after a new question appears (new answer options or a new prompt); in the classic fight, where
         B / X / Y answer too, those are ignored as well. Nothing is shown; a press that started inside the window stays hidden until
         it is let go. Digits are left out of «new question» (a live number is not a new question), and at most 4 windows open in 3 s.
      b  The same for 400 ms when a reveal appears (the crate result, the evolution card, the Nivel-up card).
      c  On the ☰ menu the D-pad moves to the nearest control in the pressed direction (edge gap first, then overlap, then centre
         distance), so it works with any tiles other steps add. Nothing that way: the ring stays.
      d  On the ☰ menu Y opens La escalera (Y had no job there; LB / RB switch the menu's tabs). A <kbd class="key174b">Y</kbd> keycap
         sits on the La escalera card in pad mode. START + Y = 2 presses from the barrio. With the English setting «mantener»
         (hold Y to show English, on every screen) Y is not taken: a short tap opens La escalera, a hold still shows English.
      e  La Campaña or La escalera opened from the ☰ menu: B (or ◀ Volver) on its home screen goes back to the menu, not to the
         barrio, with the ring on the control it was on.
   API: window.HZfx176d (tests read it) */
(function(){
"use strict";
if(window.HZ176dok)return;
const W176d=window,D176d=document;
const NOW176d=()=>performance.now();
const LOG176d=[];
const lg176d=o=>{o.at=Math.round(NOW176d());LOG176d.push(o);if(LOG176d.length>120)LOG176d.shift()};
const ST176d=()=>{try{return typeof st!=="undefined"&&st?st:null}catch(_){return null}};
function day176d(t){const d=new Date(t||Date.now()),z=n=>(n<10?"0":"")+n;return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())}

/* ======================= 4  honest marks ======================= */
function esc176d(){try{const E=W176d.HZesc91&&W176d.HZesc91.ESC;if(Array.isArray(E))return E}catch(_){}try{return typeof ESC!=="undefined"&&Array.isArray(ESC)?ESC:null}catch(_){return null}}
function ix176d(i){try{const X=W176d.HZesc91&&W176d.HZesc91.ixFull&&W176d.HZesc91.ixFull();if(X&&X[i])return X[i]}catch(_){}return {ids:[]}}
/* an item record climbed to stage 2+ on the honest ladder: stage 1 on day d1, a later stage on another day */
const itemOk176d=r=>!!(r&&(r.s|0)>=2&&r.d1&&r.tm&&day176d(r.tm)!==r.d1);
const EVC176d={t:0,m:{}};
function evStep176d(i){const s=ST176d(),R=s&&s.rb169f;if(!R)return false;const it=R.it||{},P=R.sp&&R.sp[String(i)];
  if(P&&P.days&&Object.keys(P.days).length>=2)return true;
  if(P&&P.ri)for(const id in P.ri)if(itemOk176d(it[id]))return true;
  const X=ix176d(i);for(const id of (X.ids||[]))if(itemOk176d(it["m:"+id]))return true;
  try{const E=esc176d(),re=E&&E[i]&&E[i][2],C=s.ml169&&s.ml169.c;if(re&&C)for(const k in C){const c=C[k];if(c&&(c.g|0)>=2){re.lastIndex=0;if(re.test(String(c.es||k).toLowerCase()))return true}}}catch(_){}
  return false}
function isCk176d(i){const E=esc176d();return !!(E&&E[i]&&!E[i][2])}
/* any step (0-based): a checkpoint needs the two-day evidence on 6 of the 9 steps of its Etapa */
function evAny176d(i){i=i|0;const t=NOW176d();if(t-EVC176d.t>1000){EVC176d.t=t;EVC176d.m={}}if(i in EVC176d.m)return EVC176d.m[i];let v;
  if(isCk176d(i)){const lo=Math.floor(i/10)*10;let n=0;for(let j=lo;j<lo+9;j++)if(!isCk176d(j)&&evStep176d(j))n++;v=n>=6}
  else v=evStep176d(i);
  EVC176d.m[i]=v;return v}
const cap176d=(i,m)=>{m=+m||0;return m>=3&&!evAny176d(i)?2:m};
const CAPN176d={n:0};

/* the last answer: a miss inside 1.5 s freezes the celebrated marks */
const ANS176d={ok:0,miss:0,held:[]};
const frozen176d=()=>ANS176d.miss>ANS176d.ok&&NOW176d()-ANS176d.miss<1500;
let toast0176d=null;
function mark176d(ok){if(!ok){ANS176d.miss=NOW176d();return}
  ANS176d.ok=NOW176d();if(!ANS176d.held.length)return;const H=ANS176d.held.splice(0),t0=Date.now();
  setTimeout(()=>{H.filter(h=>t0-h.t<120000).slice(-2).forEach((h,k)=>setTimeout(()=>{try{toast0176d&&toast0176d.call(W176d,h.s);lg176d({t:"shown",s:h.s.slice(0,60)})}catch(_){}},k*700))},900)}

/* HZesc91.stat: capped, and frozen at fx169e's last snapshot right after a miss */
const FR176d={n:0};
function wrapStat176d(){const X=W176d.HZesc91;if(!X||typeof X.stat!=="function")return false;if(X.stat.__176d)return true;const s0=X.stat;
  const f=function(i){const raw=+s0.apply(this,arguments)||0;let v=cap176d(i,raw);if(v<raw)CAPN176d.n++;
    if(frozen176d()){try{const S=W176d.HZjuice169e&&W176d.HZjuice169e.state,b=S&&S.esc&&S.esc.marks;if(b&&b[i]!=null&&v>(+b[i]||0)){v=+b[i]||0;FR176d.n++}}catch(_){}}
    return v};
  f.__176d=1;f.raw176d=s0;X.stat=f;lg176d({t:"stat"});return true}
/* HZescalera.mark: capped (rb172a, fx169c and cr170 read it) */
function wrapMark176d(){const E=W176d.HZescalera;if(!E||typeof E.mark!=="function")return false;if(E.mark.__176d)return true;const m0=E.mark;
  const f=function(n){const raw=+m0.apply(this,arguments)||0;return cap176d(Math.max(1,Math.min(40,+n||1))-1,raw)};f.__176d=1;f.raw176d=m0;E.mark=f;return true}
/* saved marks without the evidence go back to ✓ */
const CL176d={n:0,last:[]};
function clamp176d(){const s=ST176d(),R=s&&s.rb169f;if(!R||!Array.isArray(R.mk))return 0;let n=0;const L=[];
  for(let i=0;i<R.mk.length;i++)if((R.mk[i]|0)>=3&&!evAny176d(i)){R.mk[i]=2;n++;L.push(i+1)}
  if(n){CL176d.n+=n;CL176d.last=L;lg176d({t:"clamp",steps:L});try{const E=W176d.HZescalera;E&&E._t&&E._t.dirty&&E._t.dirty()}catch(_){}try{if(typeof save==="function")save()}catch(_){}}
  return n}
function wrapSrc176d(){const E=W176d.HZescalera;if(!E||typeof E.addMarkSource!=="function")return false;if(E.addMarkSource.__176d)return true;const a0=E.addMarkSource;
  const f=function(fn){if(typeof fn!=="function")return a0.apply(this,arguments);const g=function(i){let m=0;try{m=+fn.apply(this,arguments)||0}catch(_){m=0}return cap176d(i,m)};return a0.call(this,g)};
  f.__176d=1;E.addMarkSource=f;return true}
/* the answer logger and the right / wrong sounds tell us right from wrong (they run before the celebrations they cause) */
function wrapAns176d(){let ok=true;
  const B=W176d.HZbr90;if(B&&typeof B.ans==="function"){if(!B.ans.__176d){const a0=B.ans;const f=function(id,L,r){try{mark176d(!!r)}catch(_){}return a0.apply(this,arguments)};f.__176d=1;Object.keys(a0).forEach(k=>{try{f[k]=a0[k]}catch(_){}});B.ans=f}}else ok=false;
  try{if(typeof sfx!=="undefined"&&sfx&&sfx.__169e){if(!(sfx.ok&&sfx.ok.__176d)){const o0=sfx.ok;const f=function(){try{mark176d(true)}catch(_){}return o0.apply(this,arguments)};f.__176d=1;sfx.ok=f}
      if(!(sfx.no&&sfx.no.__176d)){const n0=sfx.no;const f=function(){try{mark176d(false)}catch(_){}return n0.apply(this,arguments)};f.__176d=1;sfx.no=f}}else ok=false}catch(_){ok=false}
  return ok}
/* a ✓ toast asked for right after a miss waits for the next right answer */
function wrapToast176d(){const t0=W176d.toast;if(typeof t0!=="function")return false;if(t0.__176d)return true;toast0176d=t0;
  const f=function(s){if(frozen176d()&&/✓/.test(String(s||""))){ANS176d.held.push({s:String(s),t:Date.now()});if(ANS176d.held.length>3)ANS176d.held.shift();lg176d({t:"held",s:String(s).slice(0,60)});return}
    return t0.apply(this,arguments)};
  f.__176d=1;W176d.toast=f;return true}

/* ======================= 5  pad hygiene ======================= */
const Q_MS176d=350,R_MS176d=400;
const OPT176d='.opt,[data-sk],[data-co],[data-c48],[data-sr],.crop,[data-cr="reply"],[data-cp="answer"]';
const PROMPT176d='.q,.crslab,.qq,.prompt';
const REV176d='.cr172z-res,.cr170evo,#nv169f';
const G176d={qUntil:0,rUntil:0,sig:"",revSeen:new WeakSet(),arms:[],held:{},swallowed:0,qn:0,rn:0,storm:0,yOpen:0,campBack:0};
const live176d=e=>e.isConnected&&!(e.closest&&e.closest("[hidden],.hz-help"));
/* no layout read here (this runs after every DOM change): text and the hidden attribute only. Digits are left out, so a live
   number inside an option or the prompt (pesos, a count) is not a new question */
const txt176d=(e,n)=>(e.textContent||"").replace(/\d+/g,"#").replace(/\s+/g," ").trim().slice(0,n);
function sig176d(){const L=D176d.querySelectorAll(OPT176d);if(!L.length)return "";let s="",n=0;
  for(const e of L){if(!live176d(e))continue;n++;s+=txt176d(e,48)+"|"}
  if(!n)return "";for(const p of D176d.querySelectorAll(PROMPT176d))if(live176d(p)){s+="#"+txt176d(p,80);break}return s}
/* a storm of changes never locks A: at most 4 new windows in 3 s (A is held back at most ~half of that time) */
function arm176d(t,ms,k){G176d.arms=G176d.arms.filter(x=>t-x<3000);if(G176d.arms.length>=4){G176d.storm++;return}G176d.arms.push(t);
  if(k==="q"){G176d.qUntil=Math.max(G176d.qUntil,t+ms);G176d.qn++}else{G176d.rUntil=Math.max(G176d.rUntil,t+ms);G176d.rn++}}
function scan176d(){const t=NOW176d(),s=sig176d();if(s&&s!==G176d.sig)arm176d(t,Q_MS176d,"q");G176d.sig=s;
  for(const e of D176d.querySelectorAll(REV176d)){if(!live176d(e)||G176d.revSeen.has(e))continue;G176d.revSeen.add(e);arm176d(t,R_MS176d,"r")}}
let scanQ176d=false;
function obs176d(){try{new MutationObserver(()=>{if(scanQ176d)return;scanQ176d=true;queueMicrotask(()=>{scanQ176d=false;try{scan176d()}catch(_){}})}).observe(D176d.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]})}catch(_){}}
function classicQ176d(){try{return typeof battle!=="undefined"&&battle&&typeof mode!=="undefined"&&mode==="battle"&&battle.phase==="q"}catch(_){return false}}
const shown176d=e=>{try{return !!e&&e.isConnected&&e.getClientRects().length>0}catch(_){return false}};
/* the ☰ menu: #m164 on screen, the pad in menu mode, no help card */
function menuShown176d(){const m=D176d.getElementById("m164");return !!(m&&shown176d(m)&&!m.closest("[hidden]"))}
function menuNav176d(){if(!menuShown176d()||D176d.querySelector(".hz-help"))return false;try{const P=W176d.PD130pad;if(P&&typeof P.menuMode==="function"&&!P.menuMode())return false}catch(_){}return true}
/* the La escalera card is on top (no overlay over it) */
function mainMenu176d(){if(!menuNav176d())return false;const c=D176d.getElementById("mt169c");if(!c||!shown176d(c))return false;
  const r=c.getBoundingClientRect(),x=Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),y=Math.min(innerHeight-1,Math.max(0,r.top+r.height/2));
  const top=D176d.elementFromPoint(x,y);return !!top&&(top===c||c.contains(top))}
function yFree176d(){const v=D176d.getElementById("view");if(!v)return true;for(const e of v.querySelectorAll("[data-pady]"))if(shown176d(e))return false;return true}
let mmT176d=0,mmV176d=false;
const mainMenuC176d=()=>{const t=NOW176d();if(t-mmT176d>100){mmT176d=t;mmV176d=mainMenu176d()&&yFree176d()}return mmV176d};
/* the English setting «mantener»: holding Y shows the English lines on every screen (the ☰ menu too). Then Y on the menu is
   left alone and only a short tap opens La escalera; a hold keeps showing English */
const enHold176d=()=>{try{return localStorage.getItem("hz_en72")==="mantener"}catch(_){return false}};
let enT176d=0,enV176d=false;
const enHoldC176d=()=>{const t=NOW176d();if(t-enT176d>500){enT176d=t;enV176d=enHold176d()}return enV176d};
function want176d(i){const t=NOW176d();
  if(i===0)return t<G176d.qUntil||t<G176d.rUntil;
  if(i>=1&&i<=3&&t<G176d.qUntil&&classicQ176d())return true;
  if(i===3&&mainMenuC176d()&&!enHoldC176d())return true;
  return false}
/* the wrapper: masked buttons read as released; a press caught by a mask stays hidden until it is let go */
const OFF176d={pressed:false,touched:false,value:0};
let real176d=null;try{if(navigator.getGamepads)real176d=navigator.getGamepads.bind(navigator)}catch(_){}
const pads176d=()=>{try{return real176d?(real176d()||[]):[]}catch(_){return []}};
const pr176d=b=>!!(b&&(b.pressed||b.value>.5));
function maskOf176d(g){let m=null;for(const i of [0,1,2,3]){const b=g.buttons[i],k=g.index+":"+i;
    if(!pr176d(b)){delete G176d.held[k];continue}
    if(G176d.held[k]||want176d(i)){if(!G176d.held[k]){G176d.held[k]=1;G176d.swallowed++;lg176d({t:"swallow",b:i})}(m||(m={}))[i]=1}}
  return m}
if(real176d){try{navigator.getGamepads=function(){const r=pads176d();let any=false;const o=[];
  for(let n=0;n<r.length;n++){const g=r[n];if(!g||!g.buttons){o.push(g);continue}const m=maskOf176d(g);if(!m){o.push(g);continue}any=true;
    const b=[];for(let k=0;k<g.buttons.length;k++)b.push(m[k]?OFF176d:g.buttons[k]);
    o.push({id:g.id,index:g.index,connected:g.connected,mapping:g.mapping,timestamp:g.timestamp,axes:g.axes,buttons:b,vibrationActuator:g.vibrationActuator,hapticActuators:g.hapticActuators})}
  return any?o:r}}catch(_){}}

/* c  the menu's D-pad: the pad module moves first, then the ring is put on the nearest control the pressed way from where it was */
const NAV176d={last:null,fixes:0,stays:0,prevY:false,yAt:0,yMenu:false,menuId:""};
const Y_TAP176d=350;
function dirReal176d(){for(const g of pads176d()){if(!g||!g.buttons)continue;const B=i=>pr176d(g.buttons[i]);let d=null;
    if(B(12))d="up";else if(B(13))d="down";else if(B(14))d="left";else if(B(15))d="right";
    else{const x=(g.axes&&g.axes[0])||0,y=(g.axes&&g.axes[1])||0;if(Math.hypot(x,y)>=.25)d=Math.abs(y)>=Math.abs(x)?(y<0?"up":"down"):(x<0?"left":"right")}
    if(d)return d}
  return null}
function geo176d(from,dir,list){if(!from)return null;const a=from.getBoundingClientRect(),acx=(a.left+a.right)/2,acy=(a.top+a.bottom)/2,TOL=12;let best=null,bs=Infinity;
  for(const e of list){if(e===from)continue;const b=e.getBoundingClientRect();if(b.width<4||b.height<4)continue;const bcx=(b.left+b.right)/2,bcy=(b.top+b.bottom)/2;let gap,ov,cd;
    if(dir==="up"){if(bcy>=acy-1)continue;gap=a.top-b.bottom;ov=Math.min(a.right,b.right)-Math.max(a.left,b.left);cd=Math.abs(bcx-acx)}
    else if(dir==="down"){if(bcy<=acy+1)continue;gap=b.top-a.bottom;ov=Math.min(a.right,b.right)-Math.max(a.left,b.left);cd=Math.abs(bcx-acx)}
    else if(dir==="left"){if(bcx>=acx-1)continue;gap=a.left-b.right;ov=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);cd=Math.abs(bcy-acy)}
    else{if(bcx<=acx+1)continue;gap=b.left-a.right;ov=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);cd=Math.abs(bcy-acy)}
    if(gap<-TOL)continue;const sc=Math.max(0,gap)+2*Math.max(0,-ov)+.25*cd;if(sc<bs){bs=sc;best=e}}
  return best}
/* the pad module only ever moves the ring the pressed way (centre to centre); any other focus change is left alone */
function along176d(a,b,dir){const p=a.getBoundingClientRect(),q=b.getBoundingClientRect(),dx=(q.left+q.right-p.left-p.right)/2,dy=(q.top+q.bottom-p.top-p.bottom)/2;
  return (dir==="up"?-dy:dir==="down"?dy:dir==="left"?-dx:dx)>2}
function menuList176d(P){let L=[];try{L=P.cands()}catch(_){L=[]}const v=D176d.getElementById("view");return L.filter(e=>v&&v.contains(e)&&!e.disabled)}
/* a menu control's key survives a re-render: its id, or else its text */
const ctlKey176d=e=>e.id?"#"+e.id:"t:"+(e.textContent||"").replace(/\s+/g," ").trim().slice(0,40);
function ctlFind176d(k){const m=D176d.getElementById("m164");if(!k||!m)return null;if(k[0]==="#"){const e=D176d.getElementById(k.slice(1));return e&&m.contains(e)?e:null}
  for(const e of m.querySelectorAll("button,[role=button],[tabindex]"))if(shown176d(e)&&ctlKey176d(e)===k)return e;return null}
function yDown176d(){for(const g of pads176d())if(g&&g.buttons&&pr176d(g.buttons[3]))return true;return false}
function navTick176d(){const P=W176d.PD130pad;if(!P)return;let f=null;try{f=P.focusEl}catch(_){return}
  const y=yDown176d();
  if(menuShown176d()){const dir=dirReal176d(),L=NAV176d.last,v=D176d.getElementById("view");
    /* L hidden means a pager just turned the page: the pad's landing spot is the right one */
    if(dir&&f&&L&&f!==L&&L.isConnected&&L.getClientRects().length&&v&&v.contains(L)&&v.contains(f)&&menuNav176d()&&along176d(L,f,dir)){
      const b=geo176d(L,dir,menuList176d(P));
      if(b&&b!==f){try{P.setFocus(b)}catch(_){}NAV176d.fixes++;lg176d({t:"nav",dir,from:(L.id||(L.textContent||"").trim()).slice(0,24),to:(b.id||(b.textContent||"").trim()).slice(0,24),pad:(f.id||(f.textContent||"").trim()).slice(0,24)})}
      else if(!b&&(dir==="up"||dir==="down")){try{P.setFocus(L)}catch(_){}NAV176d.stays++;lg176d({t:"stay",dir})}}
    /* nothing strictly beside it: keep the pad's own sideways move, so no direction is dead */
    /* d  Y on the menu opens La escalera: on the press, or with «mantener» on a short tap (a hold shows English instead) */
    const t=NOW176d();if(y&&!NAV176d.prevY){NAV176d.yAt=t;NAV176d.yMenu=mainMenu176d()&&yFree176d()}
    const go=enHoldC176d()?(!y&&NAV176d.prevY&&NAV176d.yMenu&&t-NAV176d.yAt<Y_TAP176d&&mainMenu176d()&&yFree176d()):(y&&!NAV176d.prevY&&NAV176d.yMenu);
    if(go){NAV176d.yMenu=false;const c=D176d.getElementById("mt169c");if(c){G176d.yOpen++;lg176d({t:"y-escalera",tap:enHoldC176d()});try{c.click()}catch(_){}}}
    /* the control the ring was on, so B from La escalera / La Campaña puts it back there */
    try{const m=D176d.getElementById("m164");if(f&&m&&m.contains(f))NAV176d.menuId=ctlKey176d(f)}catch(_){}}
  else if(!y)NAV176d.yMenu=false;
  NAV176d.prevY=y;
  try{NAV176d.last=P.focusEl}catch(_){NAV176d.last=null}}

/* d  the Y keycap on the La escalera card (shown in pad mode only) */
function key176d(){const c=D176d.getElementById("mt169c");if(!c)return;const g=c.querySelector(".go169c")||c;if(g.querySelector("kbd.y176d"))return;
  const k=D176d.createElement("kbd");k.className="key174b y176d";k.textContent="Y";k.setAttribute("aria-hidden","true");g.appendChild(k)}
function css176d(){if(D176d.getElementById("fx176d_css"))return;const s=D176d.createElement("style");s.id="fx176d_css";
  s.textContent='body:not([data-input=pad]) kbd.y176d{display:none!important}#mt169c kbd.y176d{margin-left:6px}';
  (D176d.head||D176d.documentElement).appendChild(s)}

/* e  La Campaña (and La escalera, which Y now opens from the menu) opened from the ☰ menu: back from its home screen returns to the
   menu, with the ring on the control it was on */
const CAMP176d={from:"",on:false,pend:"",menuSeen:-1e9,fr:0,menuFr:-99,key:""};
const ESCF176d={from:"",on:false,key:""};
function cp176d(){try{return W176d.HZp122_campana_test&&W176d.HZp122_campana_test.CP||null}catch(_){return null}}
function campShown176d(){const r=D176d.querySelector("#view #cpRoot");return !!(r&&shown176d(r))}
function escShown176d(){const r=D176d.querySelector("#view .esc169f");return !!(r&&shown176d(r))}
/* a screen appearing within 3 frames of the menu being on screen = opened from the menu (frames, not ms: opening La Campaña can
   block the main thread for most of a second); La Campaña's own screens all keep #cpRoot, La escalera's keep .esc169f */
function fromTick176d(S,c,m,nm){if(c&&!S.on){const k=CAMP176d.fr-CAMP176d.menuFr;S.from=k<=3?"menu":"";S.key=S.from?NAV176d.menuId:"";lg176d({t:nm+"-in",from:S.from,frames:k,gap:Math.round(NOW176d()-CAMP176d.menuSeen)})}
  if(!c&&!m)S.from="";S.on=c}
function campTick176d(){const m=menuShown176d();CAMP176d.fr++;if(m){CAMP176d.menuSeen=NOW176d();CAMP176d.menuFr=CAMP176d.fr}
  fromTick176d(CAMP176d,campShown176d(),m,"camp");fromTick176d(ESCF176d,escShown176d(),m,"esc")}
function homeBack176d(){const C=cp176d();return campShown176d()&&CAMP176d.from==="menu"&&!!C&&C.scr==="home"}
const escBack176d=()=>escShown176d()&&ESCF176d.from==="menu"&&!D176d.querySelector(".hz-help");
/* window capture runs before the button's own onclick (and before the page's keydown listeners) */
const pend176d=w=>{CAMP176d.pend=w;setTimeout(()=>{CAMP176d.pend=""},0)};
W176d.addEventListener("click",e=>{try{const t=e.target&&e.target.closest;if(!t)return;
  if(e.target.closest('#cpBack,[data-cp="back"]')&&homeBack176d())pend176d("camp");else if(e.target.closest("#esc169fBk")&&escBack176d())pend176d("esc")}catch(_){}},true);
W176d.addEventListener("keydown",e=>{try{if(e.key!=="Escape")return;if(homeBack176d())pend176d("camp");else if(escBack176d())pend176d("esc")}catch(_){}},true);
/* put the ring back on the menu control it was on (after the menu module has placed its own first focus) */
function refocus176d(k){if(!k)return;let n=0;const go=()=>{n++;if(dirReal176d())return;try{const P=W176d.PD130pad,e=ctlFind176d(k);if(P&&e&&menuShown176d()){if(P.focusEl!==e)P.setFocus(e);if(n<3)setTimeout(go,120);return}}catch(_){}if(n<6)setTimeout(go,120)};requestAnimationFrame(()=>requestAnimationFrame(go))}
/* their «back» calls toWorld(): when they were opened from the menu, open the menu instead */
function wrapWorld176d(){const t0=W176d.toWorld;if(typeof t0!=="function")return false;if(t0.__176d)return true;
  const f=function(){const w=CAMP176d.pend;if(w&&typeof openScreen==="function"&&typeof renderMenu==="function"){CAMP176d.pend="";const S=w==="camp"?CAMP176d:ESCF176d,k=S.key;S.from="";
      if(w==="camp")try{D176d.body.classList.remove("cp124on")}catch(_){}G176d.campBack++;lg176d({t:w+"-menu",key:k});try{openScreen(renderMenu);refocus176d(k);return}catch(_){}}
    return t0.apply(this,arguments)};
  f.__176d=1;f.raw176d=t0;W176d.toWorld=f;return true}

(function loop176d(){try{navTick176d();campTick176d();key176d()}catch(_){}requestAnimationFrame(loop176d)})();

/* ======================= boot: install, then keep the wrappers in place ======================= */
const OK176d={stat:false,mark:false,src:false,ans:false,toast:false,world:false,boot:0};
function inst176d(){OK176d.stat=wrapStat176d();OK176d.mark=wrapMark176d();OK176d.src=wrapSrc176d();OK176d.ans=wrapAns176d();OK176d.toast=wrapToast176d();OK176d.world=wrapWorld176d()}
function boot176d(){css176d();obs176d();inst176d();clamp176d();scan176d();OK176d.boot=1;
  let n=0;const tick=()=>{try{inst176d();clamp176d()}catch(_){}n++;setTimeout(tick,n<20?500:3000)};setTimeout(tick,500)}
if(D176d.readyState==="loading")D176d.addEventListener("DOMContentLoaded",boot176d);else setTimeout(boot176d,0);
W176d.HZfx176d={ev:evAny176d,evStep:evStep176d,cap:cap176d,clamp:clamp176d,frozen:frozen176d,
  guard:()=>({q:Math.max(0,Math.round(G176d.qUntil-NOW176d())),r:Math.max(0,Math.round(G176d.rUntil-NOW176d())),sw:G176d.swallowed,qn:G176d.qn,rn:G176d.rn,storm:G176d.storm,y:G176d.yOpen,camp:G176d.campBack}),
  geo:geo176d,log:LOG176d,nav:NAV176d,ans:ANS176d,ok:OK176d,cl:CL176d,fr:FR176d,capn:CAPN176d,camp:CAMP176d,escf:ESCF176d,scan:scan176d,want:want176d};
W176d.HZ176dok=1;
})();
