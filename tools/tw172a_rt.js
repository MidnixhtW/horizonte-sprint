/* tw172a runtime (s172, surprises and twists on El monte de La Popa). Data: data/twists172.json, injected before this script as
   window.TW172DATA by tools/tw172a.js. One shared scope: every top-level name ends in 172a.
   It hooks the creature core ONLY through its public API (window.HZcr170: fight, route, state, core, _t.act) and the DOM it renders
   (a MutationObserver on #view / body and capture-phase clicks), because cr170a/b are being rewritten (one partner, «Tu llave»).
   No anchors in cr170 code. Seeded chance only (mulberry32 + FNV-1a, no unseeded rolls), no timers, nothing leaves the page.
   Save: st.tw172a (its own key; a miss never takes away pesos, creatures, items or learning progress).

   Twists (each is ≤1 new mechanic, telegraphed one turn ahead, and the Spanish line IS the action):
   1 Colores de feria: a seeded 1-in-12 wild foe in fair colours (cosmetic, +$12, the catch is a feria variant).
   2 Giros en la pelea (wild, 35%, one per fight): ¡Aguacero! / ¡Se fue la luz! / ¡Llegó el picó! (react with the right line: shelter,
     dazzle, ×3 hit) or «llamó a su parche» (a second wild creature joins). Seño Yolanda's Reto: she changes the price mid-fight.
   3 Visitas en el camino (after a wild win, 40%): a lost Paisa tourist, an old chest with a riddle, a tintera (free tinto).
   4 El sendero escondido: Don Eusebio under the mango tree; talk to him three times, solve his riddle, the next fight is the Hicotea.
   5 La noche: once the route is cleared, from 18:00 to 5:59 the next fight is a Caimancito, a young Hombre Caimán from the caño (once a night until caught; harder catch).
   6 El Pelao vuelve: after the route is cleared and 2 more wins, he comes back with an evolved Tití; low on Vida he «se pone serio»;
     beat him and he becomes your ally: one hint per fight (X).
   7 Crecer distinto: at its first evolution, a creature whose hits landed 6+ times on one other type can grow into that type (choice).
   8 Secretos del monte: the Barriodex counts the five secrets and shows silhouettes of the two secret creatures. */
(function(){
"use strict";
const W172a=typeof window!=="undefined"?window:globalThis;
if(W172a.HZtw172a)return;
const D172a=W172a.TW172DATA||{events:{},visitors:{},lines:{},branches:{},secret_species:[],art:{}};

/* ===================================== pure core (no page) ===================================== */
function rng172a(seed){let a=(seed>>>0)||1;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function seed172a(parts){let h=2166136261;for(const c of parts.join(":"))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h||1}
const EVK172a=["aguacero","luz","pico","parche"];
/* the fight's twist plan: wild only, 35%, the kind by the same seeded stream; it telegraphs after the first answer and fires on the second */
function plan172a(seed,kind,force){if(force&&force.ev)return{k:force.ev,at:1,done:0};if(kind!=="wild")return null;const r=rng172a(seed);
  if(r()>=(D172a.event_chance||.35))return null;return{k:EVK172a[Math.floor(r()*EVK172a.length)],at:1,done:0}}
function feria172a(seed,kind,force){if(force&&force.feria!=null)return !!force.feria;if(kind!=="wild")return false;const r=rng172a((seed^0x5bd1e995)>>>0);return r()<(D172a.feria_chance||1/12)}
const night172a=h=>{h=h|0;return h>=18||h<6};
const VIS172a=["paisa","cofre","tintera"];
function visit172a(seed){const r=rng172a((seed^0x27d4eb2d)>>>0);if(r()>=(D172a.visit_chance||.4))return null;return VIS172a[Math.floor(r()*VIS172a.length)]}
function shuffle172a(a,seed){const o=a.slice(),r=rng172a(seed);for(let i=o.length-1;i>0;i--){const j=Math.floor(r()*(i+1));const x=o[i];o[i]=o[j];o[j]=x}return o}
/* the branch is offered when the partner's hits landed branch_need+ times on creatures of the branch's type */
function brOK172a(id,ty){const B=(D172a.branches||{})[id];return !!B&&((ty||{})[B.type]|0)>=(D172a.branch_need||6)}
/* the special fight the route's main button leads to (priority: the stone path, El Pelao's return, the night spirit) */
function special172a(o){if(o.path===1&&!o.ownHic)return "hicotea";if(o.cleared&&!o.ally&&(o.rv|0)>=(D172a.rival2_after||2))return "rival2";
  if(o.cleared&&night172a(o.hour)&&o.noche!==o.day&&!o.ownRet)return "noche";return null}
function evQ172a(k,seed){const Q=(D172a.events||{})[k];if(!Q||!Q.q)return null;
  return{q:Q.q[0],opts:shuffle172a(Q.opts.map((t,i)=>({t,ok:i===0})),seed),id:null,kind:"cold",why:Q.q[1],ev172:k}}
const CORE172a={rng:rng172a,seed:seed172a,plan:plan172a,feria:feria172a,night:night172a,visit:visit172a,shuffle:shuffle172a,brOK:brOK172a,special:special172a,evQ:evQ172a,data:D172a};
W172a.TW172core=CORE172a;
if(typeof document==="undefined"||!document.getElementById){W172a.HZtw172a={core:CORE172a};return}

/* ===================================== the page ===================================== */
const E172a=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const gl172a=en=>en?`<span class="en154 cren">${E172a(en)}</span>`:"";
const L172a=k=>(D172a.lines||{})[k]||[k,""];
const sub172a=(s,m)=>String(s).replace(/\{(\w)\}/g,(_,k)=>m[k]!=null?m[k]:"");
const CR172a=()=>W172a.HZcr170||null;
const ST172a=()=>{const H=CR172a();try{return H&&H.state?H.state():null}catch(_){return null}};
const K172a=()=>{const H=CR172a();return H&&H.core||null};
const save172a=()=>{try{save()}catch(_){}};
const day172a=()=>{try{return today()}catch(_){const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}};
const toast172a=t=>{try{toast(t)}catch(_){}};
const pop172a=(t,c)=>{try{popText(t,c)}catch(_){}};
const cash172a=n=>{try{gainCash(n)}catch(_){try{st.cash=(st.cash|0)+n}catch(__){}}};
const sfx172a=k=>{try{if(typeof sfx!=="undefined"&&sfx&&typeof sfx[k]==="function")sfx[k](1)}catch(_){}};
/* lines with no clip stay text; recorded clips (the voice map) play */
const NEEDS172a=[];
function say172a(t){let ok=false;try{if(W172a.HZvoiced&&W172a.HZvoiced(t)&&typeof W172a.HZplaySeq==="function")ok=W172a.HZplaySeq([t])!==false}catch(_){}
  if(!ok&&t&&NEEDS172a.indexOf(t)<0)NEEDS172a.push(t);return ok}
const TW172a={force:null,fvisit:null,hour:null,ctx:null,flash:"",launch:null,last:null};
const hour172a=()=>TW172a.hour!=null?TW172a.hour:new Date().getHours();
function sv172a(){if(typeof st==="undefined"||!st)return null;const t=st.tw172a||(st.tw172a={v:1,ty:{},visit:null,eus:0,path:0,rv:0,ally:0,noche:"",tinto:0,sec:{},br:{}});
  t.ty=t.ty||{};t.sec=t.sec||{};t.br=t.br||{};return t}
function cr172a(){try{return st.cr170||null}catch(_){return null}}
const line172a=(l,who)=>`<span lang="es">${who?`<b>${E172a(who)}:</b> `:""}«${E172a(l[0])}»</span>${gl172a(l[1])}`;

/* ---------- the two secret creatures: data, art, SPECIES rows (after cr170a's starters, so saved indices stay put) ---------- */
function species172a(){const K=K172a();if(!K||!K.sp)return false;let ok=true;
  (D172a.secret_species||[]).forEach(x=>{const s=K.sp[x.id];if(s&&!s.__tw172a){Object.assign(s,x.add);Object.defineProperty(s,"__tw172a",{value:1})}});
  try{if(typeof SPECIES==="undefined"||!SPECIES.__cr170a)return false;
    (D172a.secret_species||[]).forEach(x=>{const s=K.sp[x.id];if(!s)return;if(SPECIES.findIndex(y=>y&&y.n===s.forms[0])>=0)return;SPECIES.push({n:s.forms[0],r:s.r,col:x.col||"#8fd46a",cr170:x.id});
      if(typeof SKILL!=="undefined"&&Array.isArray(SKILL)){const t=s.truco||["Truco",""];SKILL.push({k:s.skill||"remove1",n:t[0],d:t[1]})}})}catch(_){ok=false}
  /* a creature that grew the other way keeps its branch names and type (the species row is the save's own line) */
  const t=sv172a();if(t)Object.keys(t.br).forEach(id=>{if(t.br[id]===1)applyBr172a(id)});
  return ok}
function applyBr172a(id){const K=K172a(),B=(D172a.branches||{})[id];if(!K||!B)return;const s=K.sp[id];if(!s||s.__br172a)return;
  Object.defineProperty(s,"__br172a",{value:{type:s.type,forms:s.forms.slice()}});s.type=B.type;s.forms=[s.forms[0]].concat(B.forms)}
/* pixel art for the secret creatures: cr170a's canvases have data-cr170; ours are painted after each render */
function paint172a(root){(root||document).querySelectorAll("canvas[data-cr170]").forEach(c=>{const A=(D172a.art||{})[c.dataset.cr170];if(!A)return;
  const sig=c.width+"x"+c.height+":"+(c.dataset.f||1);if(c.__tw172a===sig)return;c.__tw172a=sig;const g=c.getContext("2d"),W=c.width,H=c.height,f=Math.max(1,Math.min(3,+c.dataset.f||1)),flip=c.dataset.flip==="1";
  const pal=Object.assign({},A.pal[0],f>=2?A.pal[1]:{},f>=3?A.pal[2]:{});const sc=Math.floor(Math.min(W,H)/16)||1,ox=Math.floor((W-16*sc)/2),oy=Math.floor((H-16*sc)/2);
  g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);A.px.forEach((row,y)=>{for(let x=0;x<16;x++){const ch=row[x];if(ch==="."||!pal[ch])continue;g.fillStyle=pal[ch];g.fillRect(ox+(flip?15-x:x)*sc,oy+y*sc,sc,sc)}});
  if(f>=3){const[cx,cy]=A.crown;g.fillStyle="#ffd34d";[[0,1],[1,1],[2,1],[3,1],[4,1],[0,0],[2,0],[4,0]].forEach(([dx,dy])=>g.fillRect(ox+(flip?15-(cx+dx):cx+dx)*sc,oy+(cy+dy)*sc,sc,sc))}})}

/* ---------- special fights: launched through HZcr170.fight with the route's data swapped for one call ---------- */
function pend172a(){const t=sv172a(),c=cr172a();if(!t||!c||!c.starter)return null;const r=(c.routes||{}).monte_popa||{};const own=c.own||{};
  return special172a({path:t.path,ownHic:!!own.hicotea,cleared:!!r.cleared,ally:t.ally,rv:t.rv,hour:hour172a(),noche:t.noche,day:day172a(),ownRet:!!own.caimancito})}
function leadLv172a(){try{const H=CR172a(),c=cr172a();const id=(H.partner&&H.partner())||(c.team||[])[0];return id?(H._t.lv(id)|0):1}catch(_){return 1}}
function launch172a(k){const H=CR172a(),K=K172a();if(!H||!K)return false;const D=K.data,R=D.routes.monte_popa,c=cr172a(),t=sv172a();
  if(k==="rival2"){const key=R.boss,old=D.trainers[key];D.trainers[key]=D172a.rival2;TW172a.launch="rival2";try{H.fight("rival")}finally{D.trainers[key]=old;TW172a.lctx=(ST172a()||{}).ctx}return true}
  const sp=k==="noche"?"caimancito":"hicotea",base=k==="noche"?5:4,L=Math.max(base,leadLv172a()-2);const old=R.table;R.table=[{sp,w:1,lv:[L,L]}];c.seen=c.seen||{};c.seen[sp]=1;
  if(k==="noche"){t.noche=day172a();save172a()}TW172a.launch=k;try{H.fight("wild")}finally{R.table=old;TW172a.lctx=(ST172a()||{}).ctx}return true}

/* ---------- a fight starts: plan its twist (seeded per fight) ---------- */
function start172a(){const A=ST172a();if(!A||!A.S||!A.ctx)return;const C=A.ctx,S=A.S,c=cr172a(),t=sv172a();if(!t)return;
  let sk=TW172a.lctx===C?TW172a.launch:null;TW172a.launch=null;TW172a.lctx=null;const L=TW172a.last,sig=JSON.stringify(S.foes.map(f=>[f.id,f.lv]));
  /* a retry («Reintentar» after a loss) reuses the same foes: keep the special and the feria colours */
  const retry=!sk&&!!L&&!!L.lost&&L.kind===C.kind&&L.sig===sig;if(retry)sk=L.sk;
  const F=TW172a.force||{};TW172a.force=null;const rt=((c&&c.routes)||{}).monte_popa||{},early=!(rt.n>=1||rt.cleared)&&!F.ev&&F.feria==null;const sd=seed172a([day172a(),(c&&c.seq)|0,"tw172a",C.kind,sk||""]);
  C.tw={sk:sk||null,ev:sk?(F.ev?plan172a(0,"wild",F):null):early?null:plan172a(sd,C.kind,F),feria:retry?L.feria:(sk||early)?false:feria172a(sd,C.kind,F),hint:0,serio:0,price:0,ended:0,
    pre:C.kind==="leader"?1:0};
  TW172a.last={kind:C.kind,sig,sk:C.tw.sk,feria:C.tw.feria,lost:0};
  if(C.tw.feria){t.sec.feria=1;TW172a.flash=line172a(L172a("feria_in"));say172a(L172a("feria_in")[0])}
  if(sk==="noche"){TW172a.flash=line172a(L172a("noche_in"))}
  if(sk==="hicotea"){TW172a.flash=line172a(L172a("hic_in"))}
  TW172a.ctx=C;save172a()}

/* ---------- capture-phase clicks: the twist acts just before cr170a's own handler ---------- */
function onClick172a(e){const b=e.target&&e.target.closest&&e.target.closest("#cr170root [data-cr]");if(!b||b.disabled)return;const a=b.dataset.cr,A=ST172a();if(!A)return;
  if(a==="fight"&&b.dataset.k==="wild"&&A.scr==="route"){const k=pend172a();if(k){e.stopImmediatePropagation();e.preventDefault();launch172a(k)}return}
  const S=A.S,C=A.ctx;if(!S||!C||!C.tw||A.scr!=="battle")return;const t=sv172a();
  if(a==="frase"&&(S.phase==="choose"||(S.phase==="resolve"&&S.nextFoe==null))){
    /* El Pelao se pone serio: his last creature, once hurt, digs in (shown as «firme» on its card).
       s172i: was «at 40% Vida or less», but the one-buddy kits (Racha, Firma, rarity Fuerza) take a last creature from ~55% to 0 in one hit,
       so the twist never fired; «hurt at all» fires on the next turn after its first hit, every time */
    if(C.tw.sk==="rival2"&&!C.tw.serio){const al=S.foes.filter(x=>x.hp>0),Fo=S.foes[S.f];if(al.length===1&&Fo===al[0]&&Fo.hp>0&&Fo.hp<Fo.max){C.tw.serio=1;Fo.guard=1;Fo.truco=true;
      TW172a.flash=line172a(L172a("pelao_serio"),"El Pelao");say172a(L172a("pelao_serio")[0])}}
    const k=due172a(S,C);if(!k)return;const H=CR172a();if(!H||!H._t||typeof H._t.act!=="function")return;
    e.stopImmediatePropagation();e.preventDefault();
    if(S.phase==="resolve")H._t.act({t:"next"});
    const q=evQ172a(k,seed172a([day172a(),S.turn,k]));if(k==="precio")C.tw.price=1;else C.tw.ev.done=1;C.msg="";H._t.act({t:"frase",q});return}
  if(a==="pick"&&S.phase==="ask"&&S.q){const k=+b.dataset.k,o=S.q.opts[k];if(!o||S.removed.includes(k))return;const Fo=S.foes[S.f];
    if(o.ok&&t&&Fo){t.ty[Fo.type]=(t.ty[Fo.type]|0)+1}
    const ev=S.q.ev172;
    if(ev){const R=D172a.events[ev];if(o.ok){
        if(ev==="aguacero")S.esc+=S.D;else if(ev==="luz"&&Fo&&Fo.hp>0)Fo.hp=Math.max(0,Fo.hp-Math.max(1,Math.round(Fo.max*.25)));else if(ev==="pico")S.od=S.odMax;
        else if(ev==="precio"){if(Fo)Fo.guard=0;S.od=Math.min(S.odMax,(S.od|0)+2)}
        TW172a.flash=`<span class="crcombo">${E172a(R.win[0])}</span>${gl172a(R.win[1])} <b>${E172a(R.fx[0])}</b>${gl172a(R.fx[1])}`;say172a(R.win[0]);sfx172a("crit")}
      else TW172a.flash=`${E172a(R.miss[0])}${gl172a(R.miss[1])}`}
    /* «llamó a su parche»: on the second answer a second wild creature joins (telegraphed after the first) */
    const E=C.tw.ev;if(E&&E.k==="parche"&&!E.done&&S.mode==="wild"&&S.turn>=E.at&&Fo&&Fo.hp>0)parche172a(S,Fo);
    save172a();return}
  if(a==="tinto"&&t&&t.tinto>0&&!S.catch.tinto){t.tinto--;cash172a(5);save172a()}}
function due172a(S,C){if(C.kind==="leader"&&!C.tw.price&&S.turn>=1)return "precio";const E=C.tw.ev;if(!E||E.done||E.k==="parche"||S.turn<E.at)return null;return E.k}
function parche172a(S,Fo){const K=K172a(),C=ST172a().ctx,c=cr172a();C.tw.ev.done=1;const R=K.data.routes.monte_popa;let next=1;try{next=CR172a()._t.next()}catch(_){}
  const rows=K.spawnable(R,next,c.seen||{}).filter(r=>r.sp!==Fo.id);if(!rows.length)return;const r=rng172a(seed172a([day172a(),c.seq|0,"parche"]));const row=rows[Math.floor(r()*rows.length)];
  const s=K.sp[row.sp],lv=row.lv[0],mx=K.foeMax(lv,s);S.foes.push({id:row.sp,lv,form:1,type:s.type,fam:s.fam,hp:mx,max:mx,truco:true,swapped:false,guard:0,lastAct:null});c.seen[row.sp]=1;
  const A=D172a.events.parche.arrive,X=s0=>K.sp[s0].forms[0];TW172a.flash=`<b lang="es">${E172a(sub172a(A[0],{X:X(Fo.id),Y:X(row.sp)}))}</b>${gl172a(sub172a(A[1],{X:X(Fo.id),Y:X(row.sp)}))} <span class="crsm">${E172a(D172a.events.parche.fx[0])}</span>`}

/* ---------- the pad: X in the question asks El Pelao for his hint (cr170a's X does nothing there) ---------- */
function hint172a(){const A=ST172a(),t=sv172a();if(!A||!A.S||!A.ctx||!A.ctx.tw||!t||!t.ally)return false;const S=A.S,C=A.ctx;if(S.phase!=="ask"||C.tw.hint||!S.q)return false;
  const w=S.q.opts.map((o,i)=>o.ok||S.removed.includes(i)?-1:i).filter(i=>i>=0);if(w.length<2)return false;const r=rng172a(seed172a([day172a(),S.turn,"hint"]));const k=w[Math.floor(r()*w.length)];
  S.removed.push(k);C.tw.hint=1;const L=L172a("pelao_hint");say172a(L[0]);
  const b=document.querySelector('#cr170root [data-cr="pick"][data-k="'+k+'"]');if(b){b.disabled=true;b.classList.add("gone")}const h=document.getElementById("tw172aHint");if(h)h.outerHTML=`<div class="crmsg tw172a" id="tw172aHint">${line172a(L,"El Pelao")}</div>`;
  try{const f=document.querySelector('#cr170root [data-cr="pick"]:not([disabled])');if(f)f.focus({preventScroll:true})}catch(_){}return true}
/* re-wrap whenever another step wraps HZx on top of ours (cr170a wraps once, ~1.5 s after load) */
function hookX172a(){const x0=W172a.HZx;if(typeof x0!=="function"||x0.__tw172a)return;const X=function(){try{if(hint172a())return}catch(_){}return typeof x0==="function"?x0.apply(this,arguments):undefined};
  X.__tw172a=1;if(x0.__z170a)X.__z170a=1;W172a.HZx=X}

/* ---------- after each render: banners, colours, the end of a fight, visitors ---------- */
function post172a(){const A=ST172a(),R=document.getElementById("cr170root");if(!A||!R)return;paint172a(R);hookX172a();
  if(A.scr==="battle"&&A.S&&A.ctx){if(A.ctx!==TW172a.ctx)start172a();const S=A.S,C=A.ctx,tw=C.tw;if(!tw)return;
    const foe=R.querySelector("#crFoe");if(foe&&tw.feria&&!foe.classList.contains("fer172a"))foe.classList.add("fer172a");
    const info=R.querySelector(".crfoeinfo");if(info&&tw.feria&&!info.querySelector(".crfer172a")){const n=info.querySelector(".crnm");if(n)n.insertAdjacentHTML("beforeend",` <span class="crfer172a">feria</span>`)}
    /* the telegraph, one turn ahead */
    const tele=tele172a(S,C);const old=R.querySelector(".crtele.tw172a");if(old&&(!tele||old.dataset.k!==tele.k))old.remove();
    if(tele&&info&&!info.querySelector(".crtele.tw172a"))info.insertAdjacentHTML("beforeend",`<div class="crtele tw172a" role="status" data-k="${tele.k}">${tele.h}</div>`);
    const ar=R.querySelector("#crArena");if(ar)ar.classList.toggle("luz172a",S.phase==="ask"&&!!S.q&&S.q.ev172==="luz");
    const slab=R.querySelector(".crpanel .crslab");if(slab&&S.phase==="ask"&&S.q&&S.q.ev172)slab.classList.add("ev172a");
    const P=R.querySelector("#crPanel");
    if(P&&TW172a.flash&&S.phase!=="ask"){P.insertAdjacentHTML("afterbegin",`<div class="crmsg tw172a">${TW172a.flash}</div>`);TW172a.flash=""}
    const t=sv172a();if(P&&t&&t.ally&&!tw.hint&&S.phase==="ask"&&!P.querySelector("#tw172aHint")){const w=S.q.opts.filter((o,i)=>!o.ok&&!S.removed.includes(i)).length;
      if(w>=2)P.insertAdjacentHTML("beforeend",`<button class="btn tw172a" id="tw172aHint" type="button"><span class="crk" aria-hidden="true">X</span> Pista del Pelao${gl172a("El Pelao rules out one")}</button>`);const hb=P.querySelector("#tw172aHint");if(hb&&hb.tagName==="BUTTON")hb.onclick=()=>hint172a()}
    if(P&&t&&t.tinto>0&&S.phase==="odds"&&!S.catch.tinto){const tb=P.querySelector('[data-cr="tinto"]');if(tb&&!tb.__tw172a){tb.__tw172a=1;tb.disabled=false;tb.insertAdjacentHTML("beforeend",` <span class="crsm">· gratis</span>`)}}
    if(A.ui&&A.ui.wobbling)return;
    if(["win","caught","flee","lose","ran"].indexOf(S.phase)>=0&&!tw.ended){tw.ended=1;const h=end172a(S,C);if(h&&P)P.insertAdjacentHTML("afterbegin",`<div class="crmsg tw172a end">${h}</div>`)}
    else if(tw.endH&&P&&!P.querySelector(".crmsg.tw172a.end")&&["win","caught","flee"].indexOf(S.phase)>=0)P.insertAdjacentHTML("afterbegin",`<div class="crmsg tw172a end">${tw.endH}</div>`);
    return}
  if(A.scr==="route"){const k=pend172a(),b=R.querySelector('[data-cr="fight"][data-k="wild"]');
    if(b&&k&&b.dataset.tw172a!==k){b.dataset.tw172a=k;const l=L172a("route_"+(k==="hicotea"?"hic":k));b.innerHTML=`<span class="crk" aria-hidden="true">A</span> ${E172a(l[0])}${gl172a(l[1])}`;b.classList.add("tw172a")}
    if(!document.getElementById("tw172aDlg"))visitShow172a();return}
  if(A.scr==="team"&&A.tab==="dex"){const c=cr172a(),t=sv172a();
    R.querySelectorAll(".crgrid.dex canvas[data-cr170]").forEach(cv=>{const o=c&&c.own&&c.own[cv.dataset.cr170];if(o&&(o.variant|0)>0)cv.classList.add("fer172a")});
    const s=R.querySelector(".crgrid.dex + .crsm, .crgrid.dex ~ .crsm");if(s&&t&&!s.querySelector(".tw172asec")){const n=["feria","noche","hic","pelao","branch"].filter(k=>t.sec[k]).length;const l=L172a("secrets");
      s.insertAdjacentHTML("afterbegin",`<b class="tw172asec">${E172a(l[0])}: ${n} de 5</b> · `);
      /* s172i: the two secret creatures as small icons in this line (a silhouette until seen), not as two more dex cards:
         a third row of cards pushed the Barriodex past 800 px at ts2 once the cards carry kits */
      const b=s.querySelector(".tw172asec");(D172a.secret_species||[]).forEach(x=>{const cv=R.querySelector(`.crgrid.dex canvas[data-cr170="${x.id}"]`);if(!cv)return;
        const card=cv.closest(".crcard"),seen=!cv.classList.contains("sil");cv.classList.add("ic172a");if(!seen)cv.classList.add("sil172a");b.appendChild(document.createTextNode(" "));b.appendChild(cv);
        if(seen){const nm=card&&card.querySelector(".crcn b");if(nm)b.appendChild(document.createTextNode(" "+(nm.childNodes[0]?nm.childNodes[0].textContent.trim():"")))}
        if(card)card.remove()})}}}
function tele172a(S,C){const tw=C.tw;
  if(C.kind==="leader"&&!tw.price&&S.turn>=1&&S.phase!=="ask"){const P=D172a.events.precio;return{k:"precio",h:`<span class="crsm">${E172a(P.who[0])}…</span> ${line172a(P.tele)}`}}
  const E=tw.ev;if(!E||E.done||S.turn<E.at||S.phase==="ask"||["choose","resolve"].indexOf(S.phase)<0)return null;const T=D172a.events[E.k];
  if(E.k==="parche"){const K=K172a(),nm=K.sp[S.foes[S.f].id].forms[0];return{k:E.k,h:`<span lang="es">${E172a(sub172a(T.tele[0],{X:nm}))}</span>${gl172a(sub172a(T.tele[1],{X:nm}))}`}}
  return{k:E.k,h:`<span lang="es">${E172a(T.tele[0])}</span>${gl172a(T.tele[1])}`}}
/* the end of a fight: rewards, secrets, El Pelao's return counter, the next visitor */
function end172a(S,C){const t=sv172a(),c=cr172a();if(!t||!c)return "";if(TW172a.last)TW172a.last.lost=S.phase==="lose"?1:0;const tw=C.tw;let h="";const won=S.phase==="win"||S.phase==="caught";const r=(c.routes||{}).monte_popa||{};
  if(won){
    if(tw.feria){const p=D172a.feria_pay||12;cash172a(p);h+=`<span class="crsm">+$${p} · colores de feria</span> `;if(S.phase==="caught"){const o=c.own[S.foes[S.f].id];if(o&&!(o.variant|0))o.variant=1}}
    if(S.foes.length>1&&C.kind==="wild"&&S.phase==="win"){const p=D172a.parche_pay||10;cash172a(p);h+=`<span class="crsm">+$${p} · le ganaste al parche</span> `}
    if(tw.sk==="noche"&&S.phase==="caught"){t.sec.noche=1;h+=line172a(L172a("noche_win"))}
    if(tw.sk==="hicotea"&&S.phase==="caught"){t.path=2;t.sec.hic=1}
    if(tw.sk==="rival2"&&S.phase==="win"){t.ally=1;t.sec.pelao=1;h+=line172a(L172a("ally"))}
    if(C.kind==="wild"&&!tw.sk){if(r.cleared)t.rv=(t.rv|0)+1;
      /* visitors and Don Eusebio wait until the route is cleared: the first run stays the plain loop */
      if(!t.visit&&r.cleared){if(t.path===0)t.visit={id:"eusebio",talk:t.eus|0};
        else{const v=TW172a.fvisit||visit172a(seed172a([day172a(),c.seq|0,"visit"]));TW172a.fvisit=null;if(v)t.visit={id:v}}}}}
  if(S.phase==="flee"&&tw.sk==="noche")h+=line172a(L172a("noche_flee"));
  tw.endH=h;save172a();return h}

/* ---------- visitors on the route (one pending at a time; a miss loses nothing) ---------- */
function visitShow172a(){const t=sv172a();if(!t||!t.visit||TW172a.snooze)return;const V=(D172a.visitors||{})[t.visit.id];if(!V){t.visit=null;return}
  const d=document.createElement("div");d.className="overlay tw172adlg";d.id="tw172aDlg";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label",V.who[0]);
  document.body.appendChild(d);visitDraw172a(d);
  /* the route screen focuses its own button after it paints: take first focus back on the next frame */
  try{requestAnimationFrame(()=>{const f=d.isConnected&&d.querySelector(".btn");if(f&&!d.contains(document.activeElement))f.focus({preventScroll:true})})}catch(_){}}
function visitDraw172a(d){const t=sv172a(),v=t.visit,V=D172a.visitors[v.id];let h=`<div class="twbox172a"><span class="crlbl">${E172a(V.who[0])}${gl172a(V.who[1])}</span>`;
  const btn=(k,lab,en,gold,x)=>`<button class="btn wide${gold?" gold":""}" type="button" data-tw="${k}"${x||""}>${gold?'<span class="crk" aria-hidden="true">A</span> ':""}${E172a(lab)}${gl172a(en)}</button>`;
  /* s172i: «Luego» on every visitor before it is answered; aria-label «… back» lets the pad router's B press it (padrt isBack) */
  const later=()=>btn("later","Luego","Later",0,' aria-label="Luego (Later, back)"');
  if(v.id==="eusebio"&&(v.talk|0)<2&&!v.res){const l=V.talk[v.talk|0];h+=`<div class="crslab" lang="es">«${E172a(l[0])}»${gl172a(l[1])}</div><div class="cracts">${btn("talk","Seguir hablando","Keep talking",1)}${later()}</div>`}
  else if(!v.res){const o=shuffle172a(V.opts.map((x,i)=>({t:x,i})),seed172a([day172a(),v.id,v.n|0]));
    h+=`<div class="crslab" lang="es">«${E172a(V.line[0])}»${gl172a(V.line[1])}</div><div class="cracts">${o.map(x=>`<button class="btn wide" type="button" data-tw="ans" data-k="${x.i}" lang="es">${E172a(x.t)}</button>`).join("")}${later()}</div>`}
  else{const ok=v.res==="ok",l=ok?V.win:V.miss;h+=`<div class="crmsg ${ok?"ok":"no"}">${line172a(l)}</div>`;
    if(ok&&V.pay)h+=`<span class="crsm">+$${V.pay}</span>`;if(ok&&V.tinto)h+=`<span class="crsm">${E172a(L172a("tinto_gift")[0])}${gl172a(L172a("tinto_gift")[1])}</span>`;
    if(!ok)h+=`<div class="crteach170b" lang="es"><span class="crlbl">${E172a(L172a("miss_label")[0])}${gl172a(L172a("miss_label")[1])}</span> <b>«${E172a(V.opts[0])}»</b></div>`;
    h+=`<div class="cracts">${!ok&&V.retry?btn("again","Otra vez","Try again",1):""}${btn("close","Seguir",ok?"Back to the hill":"Never mind, keep going",ok||!V.retry)}</div>`}
  d.innerHTML=h+`</div>`;d.querySelectorAll("[data-tw]").forEach(b=>b.onclick=()=>visitAct172a(d,b));
  try{const f=d.querySelector(".btn");if(f)f.focus({preventScroll:true})}catch(_){}}
function visitAct172a(d,b){const t=sv172a(),v=t.visit;if(!v)return d.remove();const V=D172a.visitors[v.id],a=b.dataset.tw;
  if(a==="talk"){v.talk=(v.talk|0)+1;t.eus=v.talk;if(v.talk===2)t.sec.eus=1;save172a();say172a((V.talk[v.talk]||V.line)[0]);return visitDraw172a(d)}
  if(a==="later"){if(v.id==="eusebio")t.eus=v.talk|0;t.visit=null;save172a();return d.remove()}
  if(a==="ans"){const ok=+b.dataset.k===0;v.res=ok?"ok":"no";say172a((ok?V.win:V.miss)[0]);
    if(ok){if(V.pay)cash172a(V.pay);if(V.tinto)t.tinto=(t.tinto|0)+V.tinto;if(v.id==="eusebio")t.path=1;sfx172a("ok");try{if(typeof updHud==="function")updHud()}catch(_){}}else sfx172a("no");
    save172a();return visitDraw172a(d)}
  if(a==="again"){v.res=null;v.n=(v.n|0)+1;save172a();return visitDraw172a(d)}
  if(a==="close"){t.visit=null;save172a();d.remove();const R=document.getElementById("cr170root");if(R){const b2=R.querySelector('[data-cr="fight"]');if(b2)try{b2.focus({preventScroll:true})}catch(_){}post172a()}}}

/* ---------- growing the other way: a choice before cr170a's evolution card (first evolution only) ---------- */
function evo172a(ov){const cv=ov.querySelector("canvas[data-cr170]");if(!cv||ov.__tw172a)return;ov.__tw172a=1;const id=cv.dataset.cr170,f=+cv.dataset.f||1,t=sv172a(),K=K172a();
  if(!t||!K||f!==2||t.br[id]!=null||!brOK172a(id,t.ty))return;const B=D172a.branches[id],s=K.sp[id],T=(K.data.type_ui||{})[B.type]||[B.type,B.type];
  const q=L172a("branch_q"),w=L172a("branch_why"),nm=s.forms[0];
  const d=document.createElement("div");d.className="overlay tw172adlg";d.id="tw172aBr";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");
  d.innerHTML=`<div class="twbox172a"><span class="crlbl" lang="es">${E172a(sub172a(q[0],{X:nm}))}${gl172a(sub172a(q[1],{X:nm}))}</span><span class="crsm" lang="es">${E172a(sub172a(w[0],{T:T[0]}))}${gl172a(sub172a(w[1],{T:T[1]}))}</span>
    <div class="cracts"><button class="btn wide" type="button" data-b="0">${E172a(s.forms[1])} · ${E172a(((K.data.type_ui||{})[s.type]||[s.type])[0])}${gl172a("The usual way")}</button>
    <button class="btn wide gold" type="button" data-b="1"><span class="crk" aria-hidden="true">A</span> ${E172a(B.forms[0])} · ${E172a(T[0])}${gl172a("Grow into "+T[1])}</button></div></div>`;
  document.body.appendChild(d);d.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{const v=+b.dataset.b;t.br[id]=v;if(v===1)t.sec.branch=1;save172a();
    if(v===1){applyBr172a(id);const n=ov.querySelector(".crevn");if(n)n.textContent=B.forms[0];ov.querySelectorAll("span").forEach(sp=>{if(sp.textContent.indexOf(s.__br172a.forms[1])>=0&&!sp.children.length)sp.textContent=sp.textContent.split(s.__br172a.forms[1]).join(B.forms[0])})}
    d.remove();try{const ok=ov.querySelector("button");if(ok)ok.focus({preventScroll:true})}catch(_){}});
  try{d.querySelector('[data-b="1"]').focus({preventScroll:true})}catch(_){}}

/* ---------- boot ---------- */
let q172a=0;
function obs172a(){const v=document.getElementById("view");if(!v||obs172a.on)return;obs172a.on=1;
  new MutationObserver(()=>{if(q172a)return;q172a=1;Promise.resolve().then(()=>{q172a=0;try{post172a()}catch(e){try{console.warn("tw172a",e)}catch(_){}}})}).observe(v,{childList:true,subtree:true});
  new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1&&n.classList&&n.classList.contains("cr170evo"))try{evo172a(n)}catch(_){}}))}).observe(document.body,{childList:true})}
function boot172a(){if(!CR172a())return;species172a();hookX172a();obs172a();if(!boot172a.c){boot172a.c=1;document.addEventListener("click",onClick172a,true);
  /* s172i: Escape (keyboard, and the pad router's fallback for B) skips an open visitor card, same as «Luego» */
  document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;const d=document.getElementById("tw172aDlg"),b=d&&d.querySelector('[data-tw="later"],[data-tw="close"]');if(b){e.stopImmediatePropagation();e.preventDefault();b.click()}},true)}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot172a);else boot172a();
addEventListener("load",()=>{boot172a();Promise.resolve().then(boot172a)});
W172a.HZtw172a={core:CORE172a,state:()=>TW172a,sv:sv172a,pending:pend172a,launch:launch172a,hint:hint172a,needs:()=>NEEDS172a.slice(),
  force:o=>{TW172a.force=o||null},visit:id=>{TW172a.fvisit=id||null},setHour:h=>{TW172a.hour=h==null?null:h|0},boot:boot172a,post:post172a};
})();
