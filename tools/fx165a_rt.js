/* fx165a runtime (s165): see tools/fx165a.js */
(function(){
/* 1  menu panes keep their own pager. fx157b's fit takes the old pager down with destroy(true) and then, since the paged pane fits,
   sets #view.__hz157r to null; fx164e1 noticed and paged again on its next pass: a loop. A pane pager now ignores destroy(true)
   while its pane is open, and #view.__hz157r reports the open pane's pager (LB / RB and tests read it). */
function pane165a(){const m=document.querySelector("#view>#m164"),p=m&&m.querySelector(":scope>.p164.on");return p&&p.dataset.p!=="top"?p:null}
const P0=window.HZpage157;
if(typeof P0==="function"){
  window.HZpage157=function(el,sel,o){const h=P0.apply(this,arguments);
    if(h&&o&&typeof o.key==="string"&&/^p164(?!e1$)/.test(o.key)){const d=h.destroy;
      h.destroy=function(z){if(z===true&&el.isConnected&&el.parentElement&&el.parentElement.classList.contains("on"))return;return d.apply(this,arguments)}}
    return h};
}
function hook165a(){const v=document.getElementById("view");if(!v||v.__fx165a)return;v.__fx165a=1;let s=v.__hz157r;
  Object.defineProperty(v,"__hz157r",{configurable:true,get(){const p=pane165a(),b=p&&p.querySelector(":scope>.b164");if(b&&b.__hz157&&b.__hz157.pages>1)return b;return s},set(x){s=x}})}
hook165a();if(!document.getElementById("view"))document.addEventListener("DOMContentLoaded",hook165a);
/* 2  fit guards, measured after each render (no scroll at 1280x800, any text size):
   - the fight report (#aar47, win or knockout): its «Por qué» list grows by ~120 px per miss; while the page spills, the last
     entries fold into one line «+N más en tu Repaso» (they are queued for Repaso anyway). At least one entry always shows.
   - a battle turn: the foe's attack card (A98) + the Enfocar row + the streak card could pass 800 px. While it spills: the streak
     card goes (the arena keeps «xN COMBO»), then the voice bubble, then the Enfocar row while an attack card is up. */
function sig165a(){const b=document.body.classList;return (b.contains("ts1")?1:0)+(b.contains("ts2")?2:0)+":"+innerHeight}
function spill165a(){const de=document.scrollingElement||document.documentElement;return de.scrollHeight>innerHeight+0}
function fitAar165a(){const a=document.getElementById("aar47");if(!a||!a.getClientRects().length)return;const nt=a.querySelector(".n165a"),s=sig165a()+":"+(a.textContent.length-(nt?nt.textContent.length:0));
  if(a.dataset.f165a===s)return;a.dataset.f165a=s;
  a.querySelectorAll(".h165a").forEach(e=>e.classList.remove("h165a"));const old=a.querySelector(".n165a");if(old)old.remove();
  if(!spill165a())return;
  const box=[...a.children].find(x=>x.classList.contains("stack")&&[...x.children].some(c=>c.tagName==="DIV"&&c.classList.contains("stack")));
  if(!box)return;const L=[...box.children].filter(c=>c.tagName==="DIV"&&c.classList.contains("stack"));if(L.length<2)return;
  const note=document.createElement("div");note.className="small n165a";L[L.length-1].after(note);let n=0;
  for(let i=L.length-1;i>0&&spill165a();i--){L[i].classList.add("h165a");n++;note.innerHTML=`+${n} más en tu Repaso <span class="en154">${n} more in your Review</span>`}
  if(!n)note.remove()}
function fitBt165a(){const v=document.getElementById("view"),bt=v&&v.querySelector(":scope>.stack.bt");if(!bt)return;const s=sig165a()+":"+bt.children.length+":"+(bt.querySelector(":scope>.atk98")?1:0);
  if(bt.dataset.f165a===s)return;bt.dataset.f165a=s;bt.classList.remove("f165a1","f165a2","f165a3");
  if(!spill165a())return;bt.classList.add("f165a1");if(!spill165a())return;bt.classList.add("f165a2");if(!spill165a())return;bt.classList.add("f165a3")}
/* s174: an open menu pane whose pager was laid out before late inserts / font metrics settled (Ajustes: 4 pages, 1120 px, for up to a
   second under load) re-lays its pager at once (same key keeps the page), once per content state, instead of waiting for fx164e1's 800 ms pass */
function fitPane165a(){const p=pane165a(),b=p&&p.querySelector(":scope>.b164"),h=b&&b.__hz157;if(!h||h._inLayout||!spill165a())return;
  const s=sig165a()+":"+h.pages+":"+b.childElementCount+":"+b.textContent.length;if(b.dataset.f165p===s)return;b.dataset.f165p=s;try{h.refresh()}catch(_){}}
let raf165a=0;function fit165a(){raf165a=0;try{fitAar165a()}catch(_){}try{fitBt165a()}catch(_){}try{fitPane165a()}catch(_){}}
function q165a(){if(!raf165a)raf165a=requestAnimationFrame(()=>setTimeout(fit165a,0))}
function obs165a(){const v=document.getElementById("view");if(!v)return;new MutationObserver(q165a).observe(v,{childList:true,subtree:true});
  new MutationObserver(q165a).observe(document.body,{attributes:true,attributeFilter:["class"]});addEventListener("resize",q165a);
  try{new ResizeObserver(q165a).observe(v)}catch(_){}}
if(document.getElementById("view"))obs165a();else document.addEventListener("DOMContentLoaded",obs165a);
window.HZfit165a=fit165a;
window.HZ165aok=1;
})();
