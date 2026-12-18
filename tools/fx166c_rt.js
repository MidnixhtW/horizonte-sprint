/* fx166c runtime (s166 Dre round, agent c): see tools/fx166c.js. One shared scope: every top-level name ends in 166c; no chance, no timers for the player. */
(function(){
"use strict";
if(window.HZ166cok)return;
const V166c=()=>document.getElementById("view");
const spill166c=()=>{const de=document.scrollingElement||document.documentElement;return de.scrollHeight>innerHeight};
const sig166c=()=>{const b=document.body.classList;return (b.contains("ts1")?1:0)+(b.contains("ts2")?2:0)+":"+innerHeight};
const vis166c=e=>!!(e&&e.getClientRects().length);
function focus166c(b){try{if(window.PD130pad&&typeof PD130pad.setFocus==="function")PD130pad.setFocus(b);else b.focus()}catch(_){try{b.focus()}catch(__){}}}

/* 1  📋 Informe del día fits 800 px. The «Para oír otra vez» list grew by 30-110 px per miss (each with picture rows), so a day with
      misses ran to 1400-2100 px. While the page spills: the picture rows go, then the family lines, then the day's goal and the
      rescue-kit lines (both are on the day screen too), then the last entries fold into «+N más en tu Repaso» (they come back in
      Repaso anyway). At least one entry always shows. */
function fitRecap166c(){const r=document.querySelector("#view #cpRoot");if(!r)return;const L=[...r.querySelectorAll(".cpMiss")];if(!L.length){r.classList.remove("p166c","f166c");return}
  const nt=r.querySelector(".n166c"),s=sig166c()+":"+L.length+":"+(r.textContent.length-(nt?nt.textContent.length:0));
  /* the same page again: done, unless it still spills (a picture loaded late); a few re-tries per page, never a loop */
  if(r.dataset.f166c===s){if(!spill166c()||(r.__n166c=(r.__n166c||0)+1)>3)return}else r.__n166c=0;r.dataset.f166c=s;
  r.classList.remove("p166c","f166c");r.querySelectorAll(".h166c").forEach(e=>e.classList.remove("h166c"));if(nt)nt.remove();
  if(!spill166c())return;r.classList.add("p166c");if(!spill166c())return;r.classList.add("f166c");
  if(spill166c()){const l=[...r.querySelectorAll(".lbl")].find(e=>/Objetivo/.test(e.textContent)),box=l&&l.parentElement;if(box&&box!==r&&!box.querySelector(".cpMiss"))box.classList.add("h166c")}
  if(spill166c()){const k=[...r.querySelectorAll(".small")].find(e=>/🛟/.test(e.textContent)&&!e.querySelector(".cpMiss"));if(k)k.classList.add("h166c")}
  if(!spill166c())return;
  const note=document.createElement("div");note.className="small n166c";L[L.length-1].after(note);let n=0;
  for(let i=L.length-1;i>0&&spill166c();i--){L[i].classList.add("h166c");n++;note.innerHTML=`+${n} más en tu Repaso <span class="en154">${n} more in your Review</span>`}
  if(!n)note.remove()}
/* 2  A never lands on a silent card: «Para reconocer» cards with no recording do nothing on A, and the focus used to start on the first
      card (the press was eaten). After a render the focus moves to «▶ Seguir»; the D-pad can still reach the cards. */
let lastCards166c=null;
function cardFocus166c(){const r=document.querySelector("#view #cpRoot");if(!r)return;const cs=r.querySelector(".cpCards");if(!cs||cs===lastCards166c)return;lastCards166c=cs;
  const a=document.activeElement,nx=r.querySelector('[data-cp="next"]');
  if(nx&&vis166c(nx)&&a&&a.matches&&a.matches('.cpCard[data-cp="card"]')&&!/🔊/.test(a.textContent))focus166c(nx)}

/* 2a «¿Cómo te salió en voz alta?» (say aloud, then rate yourself): the ring started on «✅ Lo dije», the rating that marks the phrase
      as yours, and D-pad down does not leave that row (the three sit side by side), so one stray A rated «said it right». It now starts on
      «Más o menos» (a helped success, FSRS Hard, never owned); «Lo dije» is one press to the left. */
let lastRate166c=null;
function rateFocus166c(){const r=document.querySelector("#view #cpRoot");if(!r)return;const b=[...r.querySelectorAll('[data-cp="rate"]')].filter(vis166c);if(b.length<3){lastRate166c=null;return}
  const row=b[0].parentElement;if(row===lastRate166c)return;lastRate166c=row;const a=document.activeElement,mid=b.find(x=>x.dataset.v==="1");
  if(mid&&a&&a.dataset&&a.dataset.cp==="rate"&&a.dataset.v==="2")focus166c(mid)}

/* 2b 👂 Oído y yo after a pick printed the heard line twice (under the question and again in the answer box), so with the «why» and
      «Casi» lines the card ran to 813-860 px. The repeat (same «line» 🔊) is dropped; the first copy keeps its 🔊. */
function oidoDup166c(){const r=document.querySelector("#view #cpRoot");if(!r)return;let st=null;try{st=HZp122_campana_test.CP.step}catch(_){}if(st!=="oido")return;
  const N=e=>e.textContent.replace(/🔊/g,"").replace(/\s+/g," ").trim();const seen=new Set();
  [...r.querySelectorAll("div,p")].filter(e=>!e.querySelector("div,p")&&/^«.+»$/.test(N(e))).forEach(e=>{const k=N(e);if(seen.has(k)){if(!e.classList.contains("h166c"))e.classList.add("h166c")}else seen.add(k)});
  /* still over (Larger text, «Otra oportunidad»): the question's English line goes; the answer's «why» stays */
  if(spill166c()){const s=r.querySelector('.lbl[lang="es"]+.small.muted');if(s&&!s.classList.contains("h166c"))s.classList.add("h166c")}}

/* 2c One honest «owned» number. The day report's «⭐ N tuyas» counted a phrase as owned after ONE right pick on a later day, with no
      guess correction, so a player who pressed the first option for 30 days read «⭐ 63 tuyas» while his FP (guess-corrected, the
      headline) owned 26 and Emily said «0 recuerdos de memoria». The report now shows the smaller of its own count and the FP's owned
      total (the fix plan's honest-rank rule: owned = right from memory on a later day, guess-corrected). It never shows more than before. */
function fpOwn166c(){try{const s=window.HZparche122&&HZparche122.state&&HZparche122.state();if(!s||!s.pl)return null;let n=0;for(const k in s.pl)n+=Math.max(0,+s.pl[k].own||0);return Math.floor(n)}catch(_){return null}}
/* the ⭐ may already be a picture (pics76 turns emoji into <i class="em76">), so match the number before «tuyas» */
function ownRecap166c(){const r=document.querySelector("#view #cpRoot");if(!r)return;const e=[...r.querySelectorAll(".muted")].find(x=>/\d+\s*tuyas/.test(x.textContent)&&!x.querySelector(".muted"));if(!e||e.dataset.o166c)return;
  const m=e.innerHTML.match(/(\d+)(\s*tuyas)/);if(!m)return;const h=fpOwn166c();e.dataset.o166c="1";if(h==null||h>=+m[1])return;
  e.innerHTML=e.innerHTML.replace(/(\d+)(\s*tuyas)/,h+"$2")}

/* 3  One 30-day course. The old «Reto de 30 días» (30-Day Sprint) kept its own Day N/30 and a minutes bar next to La Campaña's
      Día N de 30, so the ☰ Hoy pane showed two different day counts. Its door now opens La Campaña and shows La Campaña's day. */
function campDay166c(){try{const t=window.HZcampana124&&HZcampana124.today();return t&&t.day?t.day:1}catch(_){return 1}}
function sprint166c(){const b=document.getElementById("sprintBtn");if(!b)return;const n=campDay166c(),k="cp"+n;
  if(b.dataset.c166c!==k){b.dataset.c166c=k;b.innerHTML=`🗺 La Campaña · Día ${n} de 30 <span class="en154">Your 30 days</span>`}
  if(!b.__c166c){b.__c166c=1;b.onclick=e=>{try{e&&e.stopPropagation&&e.stopPropagation()}catch(_){}try{HZcampana124()}catch(_){}}}}
/* ☰ Más · Resumen kept «Reto de 30 días · Faltan N días» from the old sprint clock: it now reads La Campaña's day */
function sprintRow166c(){const v=V166c();if(!v)return;v.querySelectorAll("span.lbl").forEach(l=>{if(l.textContent.trim()!=="Reto de 30 días")return;const x=l.nextElementSibling;if(!x||!/Faltan\s+\d+\s+d/.test(x.textContent))return;
  let done=false;try{const t=HZcampana124.today();done=!!(t&&t.day>=30&&t.done)}catch(_){}
  l.innerHTML=`La Campaña <span class="en154">Your 30 days</span>`;x.textContent=done?"30 de 30 ✓":"Día "+campDay166c()+" de 30"})}
if(typeof window.renderSprint==="function"&&!window.renderSprint.__c166c){const f166c=function(){try{return HZcampana124()}catch(_){}};f166c.__c166c=1;window.renderSprint=f166c}

/* 4  Ajustes and ☰ Más · progress lines were English only (11 in Ajustes, 8 in Más). Spanish first with the English as the en154 sub-line,
      through fx158c's own table (same mechanism, same Inglés setting). Exact text keys; a key the page no longer shows does nothing. */
/* s167: advisor wording (out/dre166/advisor_bc.md A17-A35) */
const ES166c={
 "Steam Deck: play in Gaming Mode with the \"Gamepad with Joystick Trackpad\" layout so Steam sends the real controller, not Desktop mouse emulation.":"Steam Deck: juega en Modo de juego con la plantilla «Gamepad with Joystick Trackpad», para que Steam mande el control real y no el mouse del escritorio.",
 "HD: lighting, shadows, time of day, and a modern interface. Retro: the original pixel handheld.":"HD: iluminación, sombras, hora del día y una interfaz moderna. Retro: la consola portátil de píxeles de siempre.",
 "Makes menus, questions and dialogue bigger.":"Agranda los menús, las preguntas y los diálogos.",
 "Relaxed gives 50% more time. Off removes the timer from every battle.":"Relajado te da un 50 % más de tiempo. Apagado quita el reloj de todas las peleas.",
 "Painted: a hand-painted body in your uniform colors (pixel art style only). Classic: the original drawing with every outfit detail.":"Pintado: un cuerpo pintado a mano con los colores de tu ropa (solo en estilo píxel). Clásico: el dibujo original con cada detalle de la ropa.",
 "Facts you've nailed twice sometimes come back flipped or as \"which is false\"":"Lo que ya acertaste dos veces puede volver al revés o como «¿cuál es falsa?».",
 "Export or restore your save. Do this before clearing your browser or switching devices.":"Saca una copia de tu partida o recupérala. Hazlo antes de borrar los datos del navegador o de cambiar de dispositivo.",
 "Recorded Colombian voices for the people you talk to.":"Voces colombianas grabadas para la gente con la que hablas.",
 "Plays a chime and a voice line and shows what is on.":"Suenan una campanita y una voz, y te muestra qué está prendido.",
 "Brings back words you're forgetting, adjusts difficulty, and suggests a change when you stall.":"Te trae las palabras que se te están olvidando, ajusta la dificultad y te propone un cambio cuando te estancas.",
 "Exit the game. Your progress is saved first.":"Salir del juego. Primero se guarda tu progreso.",
 "Get a chapter to 90% readiness to earn its coin and $100.":"Lleva un capítulo al 90 % para ganarte su moneda y $100.",
 "Emily and you":"Emily y tú",
 "Every answer gets you closer to Cartagena.":"Cada respuesta te acerca más a Cartagena.",
 "To move up: finish 90% of your route steps, take in enough Spanish lines, and pass the gist check.":"Para subir: termina el 90 % de los pasos de tu ruta, escucha suficientes frases en español y pasa el chequeo de comprensión.",
 "Progreso shows exactly where you are.":"Progreso te muestra exactamente por dónde vas.",
 "Can do: Greet people, say who you are, ask for help and repetition, use polite formulas.":"Ya puedes: saludar, decir quién eres, pedir ayuda y que te repitan, y usar frases de cortesía.",
 "Conversation comes from hours of Spanish you understand. Log listening you do outside the game too: podcasts, videos, calls with the family.":"La conversación sale de muchas horas de español que entiendes. Anota también lo que oyes fuera del juego: pódcasts, videos, llamadas con la familia.",
 "English has one «to be». Spanish has ser (what it is) and estar (how or where it is right now). Think about the situation, not the English.":"El inglés tiene un solo «to be». El español tiene ser (lo que algo es) y estar (cómo o dónde está en este momento). Piensa en la situación, no en el inglés."};
let es166ok=false;
function es166c(){if(es166ok)return;const T=window.HZfx158c&&HZfx158c.M;if(!T)return;for(const k in ES166c)if(!Object.prototype.hasOwnProperty.call(T,k))T[k]=[ES166c[k],k];es166ok=true;try{HZfx158c.pass()}catch(_){}}
window.HZes166c=ES166c;

let raf166c=0;
function run166c(){raf166c=0;try{fitRecap166c()}catch(_){}try{cardFocus166c()}catch(_){}try{rateFocus166c()}catch(_){}try{oidoDup166c()}catch(_){}try{ownRecap166c()}catch(_){}try{sprint166c()}catch(_){}try{sprintRow166c()}catch(_){}try{es166c()}catch(_){}}
function q166c(){if(!raf166c)raf166c=requestAnimationFrame(()=>setTimeout(run166c,0))}
function obs166c(){const v=V166c();if(!v)return;new MutationObserver(q166c).observe(v,{childList:true,subtree:true});
  new MutationObserver(q166c).observe(document.body,{attributes:true,attributeFilter:["class"]});addEventListener("resize",q166c);
  document.addEventListener("load",e=>{if(e.target&&e.target.tagName==="IMG"&&e.target.closest&&e.target.closest("#cpRoot"))q166c()},true)}
if(V166c())obs166c();else document.addEventListener("DOMContentLoaded",obs166c);
window.HZfit166c=run166c;
window.HZ166cok=1;
})();
