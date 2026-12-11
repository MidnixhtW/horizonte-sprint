(function(){
/* fx125 (s125): La Campaña is the spine of the HUD. 🗺 Día N is the big gold chip, leftmost; 🎖 / 🧭 / 🧑‍🤝‍🧑 / 🎲 are small muted side chips.
   Side-quest interruptions are held by p122_gente / p122_suerte until today's campaign day is done (see held125 there); this file styles the chips,
   keeps 🗺 leftmost and says once, when the day finishes, that the barrio is open. No timers for the player, no penalties. */
const css=()=>{if(document.getElementById("fx125css"))return;const s=document.createElement("style");s.id="fx125css";
 s.textContent=`#cp124chip.pri125{font-size:1.15em;font-weight:bold;padding:5px 12px;color:#2a1c00;background:var(--gold,#e8b84a);border-color:var(--gold,#e8b84a)}
#cp124chip.pri125:focus-visible{outline:2px solid #fff;outline-offset:2px}
.chip.sec125,#ai118chip,#p122chip,#gn123chip,#suChip{font-size:.78em;padding:2px 7px;opacity:.78;background:rgba(255,255,255,.08);color:inherit;border-color:rgba(255,255,255,.18);font-weight:normal}
.chip.sec125:hover,.chip.sec125:focus-visible,#ai118chip:hover,#ai118chip:focus-visible{opacity:1}`;document.head.appendChild(s)};
const IDS=["p122chip","ai118chip","gn123chip","suChip","hCash"];
function order(){try{const c=document.getElementById("cp124chip");if(!c||!c.parentNode)return;const P=c.parentNode;
  const first=IDS.map(i=>document.getElementById(i)).filter(e=>e&&e.parentNode===P).sort((a,b)=>(a.compareDocumentPosition(b)&4)?-1:1)[0];
  if(first&&first!==c&&(c.compareDocumentPosition(first)&2))P.insertBefore(c,first)}catch(_){}}
function cheer(){try{if(typeof mode==="undefined"||mode!=="world")return;const t=window.HZcampana124&&HZcampana124.today&&HZcampana124.today();if(!t)return;
  const p=st.p125=st.p125||{};
  if(!t.done){if(p.w!==t.day){p.w=t.day;save()}return}
  if(p.w===t.day&&p.a!==t.day){p.a=t.day;save();toast("¡Día "+t.day+" listo! Ya puedes salir al barrio: 🎲 suerte, 🧑‍🤝‍🧑 gente y más.")}}catch(_){}}
function tick(){try{css();order();cheer()}catch(_){}}
try{setInterval(tick,2000);setTimeout(tick,800)}catch(_){}
window.HZ125ok=true;
})();
