/* Game feel: sounds, pops, the flow meter, step celebrations and screen slides.
   One shared scope: every top-level name ends in 169e. No chance, no timers for the player, nothing leaves the page.
   1  SFX: the base game's `sfx` object (tone() square blips, gated by st.sound) is extended in place, not duplicated:
      tick (focus moved by D-pad / stick / arrows), confirm and back (a button pressed), ok = a soft chime that climbs a
      pentatonic step with each right answer in a row on the same screen, no = a soft low thud, win = a short fanfare.
      Everything goes through the game's own AudioContext (actx) and stays silent when st.sound is off.
   2  A right answer floats +$N next to the right choice when it really paid pesos (no XP, no FP), and the right choice pulses.
   3  A wrong answer gives the picked choice a micro shake (transform only). Both are off under prefers-reduced-motion.
   4  Flow meter: right answers in a row on one screen heat the card's gold edge and show «Ritmo ×N». A miss only cools it.
   5  La escalera: when a step mark rises (👀 Visto, ✓ Lo entiendes, ★ Lo dominas) or the Nivel letter goes up (Nivel 1B → 1C),
      a short celebration names the new mark. window.HZjuice169e.mark() lets the chunk loop do the same.
   6  «Repetir fallos» at the end of a scene (the lines you missed, again, no extra pay). Fights already have their own calm review.
      The scene's end line drops «+N XP»; the pesos it paid float up.
   7  Screens slide in over 180 ms. */
(function(){
"use strict";
if(window.HZ169eok)return;
const D169e=document;
const RM169e=()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(_){return false}};
const ST169e=()=>{try{return typeof st!=="undefined"?st:null}catch(_){return null}};
const V169e=()=>D169e.getElementById("view");

/* ---------------- 1  sound ---------------- */
function ac169e(){const s=ST169e();if(!s||!s.sound)return null;
  try{if(typeof actx!=="undefined"){if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();if(actx.state==="suspended")actx.resume();return actx}}catch(_){}
  return null}
/* one voice: an oscillator with a quick attack and an exponential tail; f1 slides the pitch */
function vo169e(f0,f1,dur,vol,type,when){const a=ac169e();if(!a)return;try{const t=a.currentTime+(when||0),o=a.createOscillator(),g=a.createGain();
  o.type=type||"sine";o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.03)}catch(_){}}
const PENTA169e=[0,2,4,7,9,12,14,16,19,21];
const SND169e={
  tick(){vo169e(1320,0,.03,.018,"sine")},
  confirm(){vo169e(620,880,.07,.035,"triangle")},
  back(){vo169e(560,392,.08,.03,"triangle")},
  chime(n){const k=PENTA169e[Math.max(0,Math.min(PENTA169e.length-1,(n||1)-1))],f=523.25*Math.pow(2,k/12);
    vo169e(f,0,.32,.055,"sine");vo169e(f*2,0,.22,.018,"sine",.012);vo169e(f*1.5,0,.26,.02,"triangle",.07)},
  thud(){vo169e(190,70,.18,.07,"sine");vo169e(95,60,.14,.03,"triangle",.01)},
  fanfare(){[523.25,659.25,783.99].forEach((f,i)=>vo169e(f,0,.16,.045,"triangle",i*.1));vo169e(1046.5,0,.5,.05,"triangle",.3);vo169e(523.25,0,.55,.03,"sine",.3)},
  rise(){[659.25,880,1174.66].forEach((f,i)=>vo169e(f,0,.2,.04,"sine",i*.08))}
};

/* ---------------- state ---------------- */
const S169e={streak:0,key:"",lastAns:0,lastWin:0,cash0:null,bcash0:0,lastClick:null,lastNav:0,lastTick:0,esc:null,escT:0,celQ:[],celOn:false};
function scrKey169e(){const v=V169e();if(!v)return "";try{if(typeof mode!=="undefined"&&mode==="world")return "world"}catch(_){}
  const h=v.querySelector("h1");return (h?h.textContent:"")||(v.firstElementChild?v.firstElementChild.className:"")}

/* ---------------- extend sfx ---------------- */
function wrapSfx169e(){if(typeof sfx==="undefined"||!sfx||sfx.__169e)return false;
    sfx.ok=function(c){S169e.lastAns=Date.now();S169e.streak++;SND169e.chime(Math.max(S169e.streak,1));setTimeout(()=>{try{onRight169e()}catch(_){}},200)};
  sfx.no=function(){S169e.lastAns=Date.now();S169e.streak=0;SND169e.thud();try{navigator.vibrate&&navigator.vibrate(40)}catch(_){}setTimeout(()=>{try{onWrong169e()}catch(_){}},60)};
  sfx.win=function(){S169e.lastWin=Date.now();SND169e.fanfare()};
  sfx.tick=SND169e.tick;sfx.confirm=SND169e.confirm;sfx.back=SND169e.back;sfx.fanfare=SND169e.fanfare;
  sfx.__169e=1;return true}

/* pesos an answer really paid: the wallet (and a fight's purse, paid out at its end) is read when the choice is pressed and again
   just after the chime */
function bat169e(){try{return typeof battle!=="undefined"&&battle&&battle.active?battle:null}catch(_){return null}}
function cashMark169e(){const s=ST169e();S169e.cash0=s?+s.cash||0:null;const b=bat169e();S169e.bcash0=b?+b.cash||0:0;S169e.cashT=Date.now()}
function cashPaid169e(){const s=ST169e();if(!s||S169e.cash0==null||Date.now()-S169e.cashT>3000)return 0;const b=bat169e();
  const d=((+s.cash||0)-S169e.cash0)+(b?(+b.cash||0)-S169e.bcash0:0);S169e.cash0=null;return d>0?Math.round(d):0}

/* ---------------- 2/3  popups, pulse, shake ---------------- */
function rectOf169e(el){try{const r=el.getBoundingClientRect();return r.width||r.height?r:null}catch(_){return null}}
function findAns169e(ok){const v=V169e();if(!v)return null;
  const sel=ok?".opt.ok,.hk-ok,.opt.good,.opt.right":".opt.no,.hk-no,.opt.bad,.opt.wrong";
  const all=[...v.querySelectorAll(sel)].filter(e=>e.getClientRects().length);return all[all.length-1]||null}
function anim169e(el,cls){if(!el||RM169e())return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);setTimeout(()=>{try{el.classList.remove(cls)}catch(_){}},450)}
function float169e(txt,r){const d=D169e.createElement("div");d.className="pop169e";d.setAttribute("aria-hidden","true");d.textContent=txt;
  const x=r?Math.min(innerWidth-60,r.right-24):innerWidth/2,y=r?Math.max(8,r.top-6):innerHeight*.3;d.style.left=Math.round(x)+"px";d.style.top=Math.round(y)+"px";
  D169e.body.appendChild(d);setTimeout(()=>d.remove(),950);return d}
function onRight169e(){const el=findAns169e(true);anim169e(el,"pu169e");
  const cash=cashPaid169e();const r=(el&&rectOf169e(el))||S169e.lastClick;
  if(cash>0)float169e("+$"+cash,r);
  heat169e();escCheck169e()}
function onWrong169e(){S169e.cash0=null;const v=V169e();const el=findAns169e(false)||(v&&v.querySelector(".why.no,.opts"))||card169e();anim169e(el,"sh169e");heat169e();escCheck169e()}

/* ---------------- 4  flow meter ---------------- */
function card169e(){const v=V169e();if(!v)return null;const o=v.querySelector(".opts");if(!o)return null;return o.closest(".win")||o}
function heat169e(){const v=V169e(),n=S169e.streak,h=n>=2?Math.min(1,(n-1)/4):0;D169e.body.style.setProperty("--heat169e",h.toFixed(2));
  D169e.querySelectorAll(".heat169e").forEach(e=>e.classList.remove("heat169e"));
  let m=D169e.getElementById("flow169e");const c=n>=2&&v&&v.offsetParent!==null?card169e():null,r=c&&rectOf169e(c);
  if(!r){if(m)m.hidden=true;D169e.body.classList.remove("hot169e");return}
  c.classList.add("heat169e");D169e.body.classList.add("hot169e");
  if(!m){m=D169e.createElement("div");m.id="flow169e";m.setAttribute("aria-hidden","true");m.innerHTML='<span class="t169e"></span><i class="tr169e"><b></b></i>';D169e.body.appendChild(m)}
  m.hidden=false;m.querySelector(".t169e").textContent="Ritmo ×"+n;m.querySelector("b").style.width=Math.round(h*100)+"%";m.title="Ritmo: "+n+" seguidas · flow: "+n+" in a row";
  const top=r.top>=14?r.top-11:r.top+4;m.style.top=Math.round(top)+"px";m.style.right=Math.max(8,Math.round(innerWidth-r.right+12))+"px"}

/* ---------------- 5  La escalera celebrations ---------------- */
const MK169e=[["· Por delante","ahead of you"],["👀 Visto","you've seen it"],["✓ Lo entiendes","you understand it"],["★ Lo dominas","you own it"]];
const LVN169e=[["Primeros pasos","First steps"],["Ya te defiendes","You get by"],["Ya conversas","You hold a conversation"],["Hablas con soltura","You speak with ease"],["Como en casa","Right at home"]];
function escSnap169e(){try{if(typeof window.HZnivel!=="function")return null;const v=HZnivel();const marks=[];
  if(window.HZesc91&&typeof HZesc91.stat==="function"){let len=40;try{if(typeof ESC!=="undefined"&&ESC.length)len=ESC.length}catch(_){}for(let i=0;i<len;i++){let m=0;try{m=+HZesc91.stat(i)||0}catch(_){}marks.push(m)}}
  return {n:+v.n||1,sub:+v.sub||0,label:String(v.label||""),marks}}catch(_){return null}}
function stepName169e(i){try{if(typeof ESC!=="undefined"&&ESC[i])return [String(ESC[i][0]),String(ESC[i][1]||"").split(":")[0]]}catch(_){}return ["Paso "+(i+1),"Step "+(i+1)]}
function escCheck169e(){clearTimeout(S169e.escT);S169e.escT=setTimeout(()=>{try{const now=escSnap169e();if(!now)return;const was=S169e.esc;S169e.esc=now;if(!was)return;
    if(now.n*10+now.sub>was.n*10+was.sub){const L=LVN169e[Math.max(0,Math.min(4,Math.ceil(now.n/2)-1))];
      celebrate169e(now.label.replace(/^Nivel\s*/,"Nivel "),L[0],L[1],true)}
    now.marks.forEach((m,i)=>{const p=was.marks[i]||0;if(m>p){const k=MK169e[m]||MK169e[0],nm=stepName169e(i);celebrate169e(k[0],nm[0],"Step "+(i+1)+": "+k[1],m>=2)}})}catch(_){}},300)}
function celebrate169e(head,es,en,big){S169e.celQ.push({head,es,en,big});if(S169e.celQ.length>4)S169e.celQ.splice(1,S169e.celQ.length-4);if(!S169e.celOn)nextCel169e()}
function nextCel169e(){const c=S169e.celQ.shift();if(!c){S169e.celOn=false;return}S169e.celOn=true;
  const d=D169e.createElement("div");d.className="cel169e"+(c.big?" big169e":"");d.setAttribute("role","status");d.setAttribute("aria-live","polite");
  d.innerHTML='<b></b><span class="es169e" lang="es"></span><span class="en154"></span>';d.querySelector("b").textContent=c.head;d.querySelector(".es169e").textContent=c.es;d.querySelector(".en154").textContent=c.en;
  D169e.body.appendChild(d);if(c.big)SND169e.rise();setTimeout(()=>{d.remove();nextCel169e()},c.big?1900:1400)}

/* ---------------- 6  Repetir fallos ---------------- */
const RF_ES169e="🔁 Repetir fallos",RF_EN169e="Replay misses";
function rfBtn169e(n,id,cls){return `<button class="btn ${cls||"wide"}" id="${id}" type="button">${RF_ES169e} (${n})<span class="en154">${RF_EN169e}</span></button>`}
function scnPost169e(s,again){if(!s||!s.rounds)return;S169e.sc=s;const r=s.rounds[s.i];
  if(s.phase==="a"&&r&&r.opts&&s.pick!=null&&!r.opts[s.pick].ok){(s._miss169e=s._miss169e||[]).includes(r)||s._miss169e.push(r)}
  if(s.phase==="q"&&s.i===0&&s._c169e==null){const t=ST169e();s._c169e=t?+t.cash||0:0}
  if(s.phase!=="end")return;
  const v0=V169e();
  /* XP stays hidden: the end line keeps its pesos and drops «+N XP» */
  if(v0)[...v0.querySelectorAll(".win p")].forEach(p=>{const t=p.textContent,u=t.replace(/\s*\+\d+ XP( and| y)?\s*/g," ").replace(/\s+\./g,".").replace(/\.{2,}/g,".").replace(/\s{2,}/g," ").trim();if(u!==t.trim())p.textContent=u});
  if(!s._fan169e){s._fan169e=1;if(Date.now()-S169e.lastWin>1500)SND169e.fanfare();
    const t=ST169e(),d=t&&s._c169e!=null?(+t.cash||0)-s._c169e:0;s._c169e=null;const c=v0&&v0.querySelector(".win.stack");if(d>0)float169e("+$"+Math.round(d),c&&rectOf169e(c))}
  const miss=s._miss169e||[],v=V169e();if(!miss.length||!v||D169e.getElementById("rf169e"))return;
  const card=v.querySelector(".win.stack")||v.querySelector(".win"),bk=card&&card.querySelector("[data-back]");if(!card)return;
  (bk||card.lastElementChild||card).insertAdjacentHTML(bk?"beforebegin":"afterend",rfBtn169e(miss.length,"rf169e","wide"));
  D169e.getElementById("rf169e").onclick=()=>{const S0=s.S,rs=miss.slice();rs.forEach(x=>{x.opts=null});
    const S1=Object.create(S0);S1.done=function(right,n){return right===n?"¡Ahora sí! Ya te salen todas. (Now you've got them all.)":"Vas mejor. Esas vuelven en el repaso. (Getting there. Those come back in review.)"};
    s.S=S1;s.rounds=rs;s.i=0;s.right=0;s.pick=null;s.phase="q";s._miss169e=[];s._fan169e=0;s._rep169e=(s._rep169e||0)+1;S169e.streak=0;again()}}
/* fights already end with «Repetir los fallos con calma»: nothing is added there */

/* ---------------- 7  screen changes: slide in, reset the flow ---------------- */
function onView169e(){const v=V169e();if(!v)return;const k=scrKey169e();if(Date.now()-S169e.lastAns>250)cashMark169e();
  if(k!==S169e.key){const fresh=S169e.key!=="";S169e.key=k;S169e.streak=0;if(fresh&&!RM169e()&&k!=="world"){const f=v.firstElementChild;if(f){f.classList.add("in169e");setTimeout(()=>{try{f.classList.remove("in169e")}catch(_){}},260)}}}
  requestAnimationFrame(()=>{try{heat169e()}catch(_){}})}

/* ---------------- input: tick on a moved focus, confirm on a press ---------------- */
function navNow169e(){S169e.lastNav=Date.now()}
D169e.addEventListener("keydown",e=>{if(/^(Arrow|Tab$)/.test(e.key)||/^[wasd]$/i.test(e.key))navNow169e()},true);
D169e.addEventListener("focusin",e=>{const t=e.target;if(!t||!t.closest||!t.closest("button,[role=button],.opt,a,[tabindex]"))return;const n=Date.now();
  if(n-S169e.lastNav<220&&n-S169e.lastTick>45){S169e.lastTick=n;SND169e.tick()}},true);
D169e.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("button,[role=button]");if(!b||b.disabled)return;const r=rectOf169e(b);if(r)S169e.lastClick=r;cashMark169e();
  const t0=Date.now(),back=b.hasAttribute("data-back")||/^(back|leave|close|volver|salir|cerrar)\b/i.test((b.textContent||"").trim());
  setTimeout(()=>{if(S169e.lastAns>=t0||S169e.lastWin>=t0)return;back?SND169e.back():SND169e.confirm()},0)},true);
/* the pad poll runs only while a pad is connected */
let pad169e=0,pl169e=0;function padLoop169e(){let ps=[];try{ps=navigator.getGamepads?[...navigator.getGamepads()].filter(p=>p&&p.connected!==false):[]}catch(_){}
  if(!ps.length){pl169e=0;pad169e=0;return}
  try{let m=0;ps.forEach(p=>{[12,13,14,15].forEach((i,j)=>{if(p.buttons[i]&&p.buttons[i].pressed)m|=1<<j});if(Math.abs(p.axes[0]||0)>.5||Math.abs(p.axes[1]||0)>.5)m|=16});
  if(m&&m!==pad169e)navNow169e();pad169e=m}catch(_){}requestAnimationFrame(padLoop169e)}
function padStart169e(){if(!pl169e){pl169e=1;requestAnimationFrame(padLoop169e)}}
addEventListener("gamepadconnected",padStart169e);padStart169e();

/* ---------------- boot ---------------- */
function boot169e(){wrapSfx169e();
  const prev=window.HZscnPost;window.HZscnPost=function(s,again){const r0=prev?prev.apply(this,arguments):undefined;try{scnPost169e(s,again)}catch(e){console.warn("juice",e)}return r0};
  const v=V169e();if(v)new MutationObserver(onView169e).observe(v,{childList:true});
  addEventListener("resize",()=>{try{heat169e()}catch(_){}});
  setTimeout(()=>{S169e.esc=escSnap169e()},1500)}
window.HZjuice169e={snd:SND169e,state:S169e,pop:float169e,celebrate:celebrate169e,
  /* call mark(es, stage) when a chunk's mark rises (stage 0-3 = Por delante, Visto, Lo entiendes, Lo dominas) */
  mark(es,stage){const k=MK169e[Math.max(0,Math.min(3,+stage||0))];celebrate169e(k[0],String(es||""),k[1],(+stage||0)>=2)},
  esc:escSnap169e,check:escCheck169e};
if(D169e.readyState==="loading")D169e.addEventListener("DOMContentLoaded",boot169e);else boot169e();
window.HZ169eok=1;
})();
