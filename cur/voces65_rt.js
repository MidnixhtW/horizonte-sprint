/* ---------- 65. Voces: no silent speech buttons (2026-12-01) ----------
   The user found speech exercises with no voice. Measured: 79 of 232 "your answer" lines and 2 stage directions have
   no recording, and the device voice is off on purpose, so their buttons played nothing. Also the teach card's
   🔊 Escuchar did nothing at all from level 2 up (it only played below level 2). Now:
   - 🔊 Escuchar on teach cards plays the recorded lines on the card at every level (the person's line, plus your
     answer when the card shows it and it's recorded);
   - a hear button whose lines have no recording turns into a dimmed "🔇 sin grabación" label instead of a dead button;
   - 🎙 Sombra only appears on lines that have a recording. */
const voiced65=t=>{try{return !!VMAP[String(t||"").trim()]}catch(e){return false}};
function cardLines65(card){const out=[];if(!card)return out;
  const q=[...card.querySelectorAll("div")].find(d=>d.children.length===0&&/^«[\s\S]+»$/.test(d.textContent.trim()));if(q)out.push(q.textContent.trim().slice(1,-1).trim());
  const a=[...card.querySelectorAll("div")].find(d=>{const b=d.querySelector("b");return b&&/You can answer/i.test(b.textContent)});
  if(a){const c=a.cloneNode(true);c.querySelectorAll(".hz-gl,b").forEach(x=>x.remove());const t=c.textContent.trim();if(t)out.push(t)}
  return out}
function mute65(b){b.disabled=true;b.dataset.v65="mute";b.textContent="🔇 Sin grabación · no recording yet";b.classList.add("hz-nogl");b.style.opacity=".55";b.title="This line has no recorded voice yet."}
function scan65(){try{
  view.querySelectorAll("[data-say]:not([data-v65]),#dtSay:not([data-v65])").forEach(b=>{const ls=cardLines65(b.closest(".win"));const vs=ls.filter(voiced65);
    if(!vs.length){mute65(b);return}b.dataset.v65=b.hasAttribute("data-say")?"seq":"ok"});
  view.querySelectorAll("button:not([data-v65s])").forEach(b=>{if(!/^\s*🎙\s*Sombra/.test(b.textContent))return;b.dataset.v65s=1;const ls=cardLines65(b.closest(".win"));if(!ls.length||!voiced65(ls[0]))b.remove()})
}catch(e){}}
new MutationObserver(()=>setTimeout(scan65,0)).observe(view,{childList:true,subtree:true});
/* teach card: play what's recorded at every level (the old handler only played below level 2) */
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-say][data-v65="seq"]');if(!b)return;e.stopPropagation();e.preventDefault();
  try{const vs=cardLines65(b.closest(".win")).filter(voiced65);if(vs.length&&window.HZplaySeq)HZplaySeq(vs)}catch(x){}},true);
window.HZvoiced=voiced65;
window.HZ65ok=true;
