
/* ---------- 36. Sound keeps working on the Deck ----------
   The audio engine only woke on a tap or a key. If the Deck's audio was not ready at launch, or the Steam overlay paused it,
   a controller-only player heard nothing for the rest of the session. A watchdog now resumes it, also on any controller press.
   A notice at launch says when a sound switch is off, and Settings has a Sound check. */
function sndWake(){try{if(typeof actx==="undefined")return;if(!actx&&st.sound){actx=new (window.AudioContext||window.webkitAudioContext)()}
  if(actx&&actx.state!=="running"&&!document.hidden&&st.sound){const p=actx.resume();p&&p.catch&&p.catch(()=>{})}}catch(e){}}
setInterval(sndWake,2000);
let sndPadPrev=false;(function sndPadTick(){try{const pads=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];const any=pads.some(p=>p.buttons.some(b=>b.pressed));if(any&&!sndPadPrev)sndWake();sndPadPrev=any}catch(e){}setTimeout(sndPadTick,250)})();
function sndState(){const off=[];if(!st.sound)off.push("Sound");if(st.sound&&st.music===false)off.push("Music");if(st.prog.voice===false)off.push("Voces");return off}
setTimeout(()=>{try{const off=sndState();if(off.length)toast("🔇 "+off.join(", ")+" "+(off.length>1?"are":"is")+" off. Turn "+(off.length>1?"them":"it")+" on in Menu › Settings.")}catch(e){}},5000);
function sndCheck(){sndWake();const out=[];const ctxS=typeof actx!=="undefined"&&actx?actx.state:"not started";
  try{if(typeof tone==="function"&&st.sound){tone(660,.12,"triangle",.08);setTimeout(()=>tone(880,.16,"triangle",.08),140)}}catch(e){}
  const voiceOk=st.prog.voice!==false&&window.HZplayLine?HZplayLine("Aló, buenas. ¿En qué le puedo servir?"):false;
  out.push("Sound: "+(st.sound?"on":"OFF"),"Music: "+(st.music===false?"OFF":"on"),"Voces: "+(st.prog.voice===false?"OFF":"on"),"Audio engine: "+ctxS,"Voice clip: "+(voiceOk?"playing":"not played"));
  return out}
const _rmSC=renderMenu;renderMenu=function(){const r=_rmSC.apply(this,arguments);try{const vo=document.getElementById("voBtn");const item=vo&&vo.closest(".item");if(item&&!document.getElementById("sndChk")){
  item.insertAdjacentHTML("afterend",`<div class="item"><div><span>Sound check</span><div class="small muted" id="sndChkOut">Plays a chime and a voice line and shows what is on.</div></div><button class="btn sm" id="sndChk">Test</button></div>`);
  document.getElementById("sndChk").onclick=()=>{const o=document.getElementById("sndChkOut");if(o)o.textContent=sndCheck().join(" · ")}}}catch(e){}return r};
