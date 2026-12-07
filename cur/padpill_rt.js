
/* ---------- 21. Controller status in Settings ----------
   A small pill under Settings names the controller the game sees and whether gamepad mode is on, with a Steam Deck setup tip. */
window.HZmenuOpen=()=>typeof mode!=="undefined"&&mode==="screen"&&typeof screen!=="undefined"&&screen===renderMenu;
document.head.insertAdjacentHTML("beforeend",`<style>#hzPadPill{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:2px 0 6px}#hzPadPill .pp{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:13px;font-weight:600;border:2px solid var(--line,#33406a);background:rgba(255,255,255,.04)}#hzPadPill .pp.on{border-color:#2ea043;color:#7ee787}#hzPadPill .pp .dot{width:8px;height:8px;border-radius:50%;background:#8b93a7}#hzPadPill .pp.on .dot{background:#3fb950}</style>`);
function padPillHTML(){const i=window.HZpadInfo,on=!!(i&&i.active),nm=i?(window.HZpadName?HZpadName(i):i.id):"";
  const head=i?`<span class="pp ${on?"on":""}"><span class="dot"></span>🎮 ${esc(nm)}${i.count>1?" +"+(i.count-1):""} · ${on?"Gamepad Active":"Connected (press any button)"}</span><span class="small muted">${esc(i.mapping==="standard"?"Standard layout":i.mapping==="xpad"?"Linux layout, auto-mapped":"Raw layout")}</span>`
   :`<span class="pp"><span class="dot"></span>🎮 No controller yet · press any button on it</span>`;
  return head+`<div class="small muted" style="flex-basis:100%">Steam Deck: play in Gaming Mode with the "Gamepad with Joystick Trackpad" layout so Steam sends the real controller, not Desktop mouse emulation.</div>`}
function padPill(){if(!window.HZmenuOpen())return;const h=[...view.querySelectorAll("h2")].find(x=>x.textContent.trim()==="Settings");if(!h)return;
  let p=document.getElementById("hzPadPill");if(!p){p=document.createElement("div");p.id="hzPadPill";h.insertAdjacentElement("afterend",p)}
  const html=padPillHTML();if(p.dataset.h!==html){p.dataset.h=html;p.innerHTML=html}}
const _rmPP=renderMenu;renderMenu=function(){const r=_rmPP.apply(this,arguments);try{padPill()}catch(e){}return r};
setInterval(()=>{try{padPill()}catch(e){}},1000);
/* X / L3 in battle: speak the Spanish side once (the question while answering; after answering, the answer if the question is English) */
const ESRX=/[¿¡ñáéíóúü]|\b(el|la|los|las|un|una|que|de|en|es|está|estoy|soy|yo|tú|usted|por|para|con|me|te|se|muy|qué|cómo|dónde)\b/i;
const _hzx=window.HZx;window.HZx=function(){try{if(typeof battle!=="undefined"&&battle&&battle.active&&typeof mode!=="undefined"&&mode==="battle"){
  const q=battle.queue&&battle.queue[battle.i],it=q&&q.it;const qt=(q&&q.q)||(it&&it.q)||"",at=(it&&it.a)||"";
  const t=ESRX.test(qt)||battle.phase==="q"||!at?qt:at;if(t){sayES(t);return}}}catch(e){}return _hzx.apply(this,arguments)};
