/* fx163a runtime (s149 «Vida en juego»): RPG stakes come back to real fights.
   Section 48 (Inmersión) had switched HP off everywhere: st.hp never dropped, the HP bar was hidden, so the church relics
   that heal or shield HP and the church candle did nothing. tools/fx163a.js removes that override at build time; this file:
   1  HZdmg163a(b,gf): a miss in a real fight (boss, elite, wild, mirror; never a safe practice drill) costs a share of max HP:
      boss 30 %, elite 35 %, others 18 % (enraged bosses x1.25), less the gear's flat «menos de daño» and elemental resistance.
      A fresh player (27 HP, starter gear def 2) loses 6 per boss miss: survives 4, the 5th ends the fight.
      The foe's «¡Te ataca!» panel (fx98) counts too: a wrong reply there is a miss and costs the same (Escudo / Escapulario
      del Carmen block it first).
   2  The wood-panel «Vida» bar in the battle top bar (Spanish label, en154 sub-line), kept in step after every answer and heal.
   3  At 0 HP the fight ends softly: «Te quedaste sin vida», nothing is lost (FP, rank, items, pesos, learning all stay),
      only this fight and its prize. «Reintentar» starts the same fight again (A), «Volver» leaves.
   4  Vela de cera de abejas: no timer. On the first question of every fight its light rules out one wrong answer.
   5  HZcandle163a(h0,h1): the church candle shows how much life came back.
   No timers for the player, no chance, no network. */
(function(){
if(window.HZ163aok)return;
const E163a=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const MH163a=()=>{try{return Math.max(1,maxHP())}catch(_){return 27}};
const B163a=()=>{try{return typeof battle!=="undefined"?battle:null}catch(_){return null}};
const real163a=b=>!!(b&&!b.safe&&(b.atk|0)>0&&b.mode!=="medic"&&b.mode!=="train");
/* ---------- 1. damage ---------- */
window.HZdmg163a=function(b,gf){gf=gf||{};const mh=MH163a();
  const share=b.mode==="boss"?(b.elite?.35:.3):.18;
  let d=Math.round(mh*share*(b.enraged?1.25:1));
  let el=1;try{if(typeof elemGuard==="function")el=elemGuard()}catch(_){}
  d=Math.round(d*(1-Math.min(.6,gf.res||0))*el)-(gf.def|0);
  return Math.max(1,d)};
/* ---------- 1b. gear that used to add boss-timer seconds (timers are gone) ----------
   «Aguante» (stamina): the old time stat (Radio de taxista 2, Chaleco salvavidas 2, Pocket Hourglass 5, perk Calma 1 each)
   is a pool of extra life per real fight that soaks damage before your HP, capped at AGMAX163a so fights never go trivial.
   Pito de árbitro: once per fight it stops the first hit that gets through.  Brújula: see vela163a (3rd question). */
const AGMAX163a=8;window.HZagmax163a=AGMAX163a;
const gearOn163a=k=>{try{return Object.values((st.gear&&st.gear.eq)||{}).includes(k)}catch(_){return false}};
window.HZag163a=()=>{let t=0;try{t=fx().time|0}catch(_){}return Math.max(0,Math.min(AGMAX163a,t))};
window.HZtake163a=function(b,d){d=Math.max(0,d|0);if(!b||!d)return d;
  if(gearOn163a("whistle")&&!b._pito163a){b._pito163a=1;setTimeout(()=>{try{toast("🟨 ¡Pitazo! El Pito de árbitro paró ese golpe. · The referee's whistle stopped that hit.")}catch(_){}},250);return 0}
  const a=Math.min(b.ag163a|0,d);if(a>0){b.ag163a-=a;d-=a;setTimeout(()=>{try{popText("🛡️ Aguante -"+a,"var(--sky)")}catch(_){}},120)}
  return d};
/* ---------- 2. the Vida bar ---------- */
function bar163a(){const b=B163a(),v=document.getElementById("view");if(!v)return;let el=document.getElementById("hp163a");
  if(!real163a(b)||!v.querySelector(".bt")||b.phase==="end"){if(el)el.remove();return}
  const mh=MH163a(),hp=Math.max(0,Math.min(mh,st.hp|0)),p=Math.round(hp/mh*100);
  if(!el||!v.contains(el)){const row=v.querySelector(".bt>.row");if(!row)return;el=document.createElement("div");el.id="hp163a";
    el.setAttribute("role","progressbar");el.setAttribute("aria-label","Vida · Health");el.setAttribute("aria-valuemin","0");
    el.innerHTML=`<div class="l163a"><b>❤️ Vida</b><span class="en154">Health</span></div><div class="t163a"><i></i></div><b class="n163a"></b><b class="ag163a" title="Aguante · Stamina"></b>`;
    const run=row.querySelector("#run");if(run&&run.nextSibling)row.insertBefore(el,run.nextSibling);else row.appendChild(el)}
  el.setAttribute("aria-valuemax",String(mh));el.setAttribute("aria-valuenow",String(hp));
  el.classList.toggle("low163a",hp/mh<.3);el.querySelector(".t163a>i").style.width=p+"%";el.querySelector(".n163a").textContent=hp+"/"+mh;
  const ag=el.querySelector(".ag163a");ag.style.display=(b.agMax163a|0)>0?"":"none";ag.textContent="🛡️ "+(b.ag163a|0);
  /* the small squad card says the same number */
  const hn=v.querySelector(".hcard.active .hn");if(hn&&/\d+\/\d+/.test(hn.textContent))hn.textContent=hn.textContent.replace(/\d+\/\d+/,hp+"/"+mh);
  const hb=v.querySelector(".hcard.active .fbar[aria-label='Your health']");if(hb){hb.setAttribute("aria-valuenow",String(hp));const i=hb.querySelector("i");if(i)i.style.width=p+"%"}}
window.HZbar163a=bar163a;
/* ---------- 4. the candle's light (before the question is drawn) ---------- */
/* Vela (relic): first question of the fight. Brújula (charm): once per fight, from the 3rd question (b.i >= 2). */
function cut163a(b){const q=b.queue&&b.queue[b.i];if(!q||q.recall||!Array.isArray(q.opts)||q.opts.length<3)return false;b.removed=Array.isArray(b.removed)?b.removed:[];
  const w=q.opts.map((o,k)=>o&&!o.ok&&!b.removed.includes(k)?k:-1).filter(k=>k>=0);if(w.length<2)return false;
  b.removed.push(w[(b.i*7+String(q.q||"").length)%w.length]);return true}
function vela163a(b){try{if(!b||b.phase!=="q"||!real163a(b))return;
  if(!b._vela163a&&st.relics&&Array.isArray(st.relics.on)&&st.relics.on.includes("vela")&&cut163a(b)){b._vela163a=1;b._velaPop163a=1;return}
  if(!b._bru163a&&b.i>=2&&!(b.A98&&b.A98.pick==null)&&gearOn163a("compass")&&cut163a(b)){b._bru163a=1;b._bruPop163a=1}}catch(_){}}
if(typeof renderBattle==="function"){const f=renderBattle;renderBattle=function(){const b=B163a();vela163a(b);const r=f.apply(this,arguments);
  try{bar163a();if(b&&b._velaPop163a){b._velaPop163a=0;setTimeout(()=>{try{popText("🕯️ Una opción menos","var(--gold)");toast("🕯️ La vela te descarta una respuesta mala. · The candle rules out one wrong answer.")}catch(_){}},200)}
  if(b&&b._bruPop163a){b._bruPop163a=0;setTimeout(()=>{try{popText("🧭 Una opción menos","var(--gold)");toast("🧭 La Brújula te descarta una respuesta mala. · The compass rules out one wrong answer.")}catch(_){}},200)}}catch(_){}return r};renderBattle.__fx163a=1}
if(typeof answer==="function"){const f=answer;answer=function(){const r=f.apply(this,arguments);try{bar163a()}catch(_){}setTimeout(()=>{try{bar163a()}catch(_){}},400);return r}}
/* the foe's attack panel (fx98): a wrong reply is a hit */
function hit163a(b){if(b.shield){b.shield=false;setTimeout(()=>{try{popText("🛡️ Escudo","var(--sky)")}catch(_){}},50);return 0}
  if(st.relics&&Array.isArray(st.relics.on)&&st.relics.on.includes("carmen")&&!b._carmen){b._carmen=1;setTimeout(()=>{try{toast("Escapulario del Carmen: that miss cost no HP.")}catch(_){}},300);return 0}
  let gf={};try{gf=fx()}catch(_){}const d=window.HZtake163a(b,window.HZdmg163a(b,gf));if(!d){try{save()}catch(_){}return 0}st.hp=Math.max(0,(st.hp|0)-d);
  if(st.hp<=0&&st.boost&&st.boost.revive>0){st.boost.revive--;st.hp=Math.ceil(MH163a()/2)}
  if(st.hp<=0)b.over=true;
  setTimeout(()=>{try{popText("-"+d+" vida","var(--bad)");const w=document.querySelector(".wrap");if(w){w.classList.remove("shake");void w.offsetWidth;w.classList.add("shake")}}catch(_){}},50);
  try{save()}catch(_){}return d}
window.HZhit163a=hit163a;
document.addEventListener("click",e=>{try{const t=e.target&&e.target.closest&&e.target.closest("[data-a98],#a98go");if(!t)return;const b=B163a();if(!b||!b.active||!real163a(b))return;
  if(t.id==="a98go"){if((st.hp|0)<=0){e.preventDefault();e.stopImmediatePropagation();b.A98=null;endBattle()}return}
  const A=b.A98;if(!A||A.pick!=null)return;const o=A.o&&A.o[+t.dataset.a98];if(!o||o.ok)return;
  setTimeout(()=>{try{if(A.pick!=null&&!A.o[A.pick].ok){hit163a(b);bar163a()}}catch(_){}},0)}catch(_){}},true);
/* ---------- 3. soft end at 0 HP ---------- */
const clone163a=c=>{const o=Object.assign({},c||{});if(Array.isArray(o.items))o.items=o.items.slice();return o};
if(typeof startBattle==="function"){const f=startBattle;startBattle=function(cfg){const c0=clone163a(cfg);const r=f.apply(this,arguments);try{const b=B163a();if(b&&b.active){b._cfg163a=c0;if(real163a(b)){b.ag163a=b.agMax163a=window.HZag163a();bar163a()}}}catch(_){}return r}}
function koScreen163a(b,later){const v=document.getElementById("view");if(!v)return;
  const h=v.querySelector("h1");if(later&&!(h&&h.classList.contains("h163a")))return;   /* the player already left the screen */
  if(h){h.innerHTML=`Te quedaste sin vida<span class="en154">Out of health</span>`;h.classList.add("h163a")}
  const p=v.querySelector(".stack>p.muted");const mh=MH163a();
  const msg=`<b>No pierdes nada:</b> tu FP, tu rango, tus objetos y tus pesos siguen igual. Solo se va esta pelea y su premio. Vuelves con ${Math.max(0,st.hp|0)}/${mh} de vida.<span class="en154">You lose nothing: FP, rank, items and pesos stay. Only this fight and its prize. You're back at ${Math.max(0,st.hp|0)}/${mh} HP.</span>`;
  if(p)p.innerHTML=msg;else if(h)h.insertAdjacentHTML("afterend",`<p class="muted" style="margin:0">${msg}</p>`);
  const foc=()=>{const x=document.getElementById("re163a");if(x&&document.activeElement!==x)try{x.focus({preventScroll:true})}catch(_){}};
  const box=[...v.querySelectorAll(".stack")].reverse().find(s=>s.querySelector("[data-act]"));if(!box)return;if(box.querySelector("#re163a")){foc();return}
  box.querySelectorAll(".btn.gold").forEach(x=>x.classList.remove("gold"));
  const bt=document.createElement("button");bt.className="btn gold wide";bt.id="re163a";
  bt.innerHTML=`Reintentar la pelea<span class="en154">Try the fight again</span>`;
  bt.onclick=()=>{const c=clone163a(b._cfg163a);if(!b._cfg163a){try{toWorld()}catch(_){}return}try{startBattle(c)}catch(e){try{toWorld()}catch(_){}}};
  box.insertBefore(bt,box.firstChild);try{bt.focus({preventScroll:true})}catch(_){}}
if(typeof endBattle==="function"){const f=endBattle;endBattle=function(){const b=B163a();let ko=false;try{ko=!!(b&&b.active&&real163a(b)&&st.hp<=0)}catch(_){}
  const r=f.apply(this,arguments);try{const el=document.getElementById("hp163a");if(el)el.remove();if(ko){b.ko163a=1;koScreen163a(b);[60,250,600].forEach(t=>setTimeout(()=>{try{if(b.ko163a&&!(battle&&battle.active))koScreen163a(b,true)}catch(_){}},t))}}catch(e){}return r}}
/* ---------- 5. the church candle ---------- */
window.HZcandle163a=function(h0,h1){try{const mh=MH163a(),add=Math.max(0,(h1|0)-(h0|0));
  toast("🕯️ Encendiste una vela. Vida llena: "+h1+"/"+mh+(add?" (+"+add+")":"")+". · You lit a candle. Full HP.");
  popText(add?"+"+add+" vida":"Vida llena","var(--good)");
  const c=document.getElementById("candle");if(c&&!c.querySelector(".c163a"))c.insertAdjacentHTML("beforeend",`<span class="c163a">❤️ Vida ${h1}/${mh}${add?" (+"+add+")":""}</span>`);
  try{if(typeof updHud==="function")updHud()}catch(_){}}catch(_){}};
window.HZ163aok=1;
})();
