/* ---------- 64. Sonido: never silently blocked (Steam Deck, 2026-12-01) ----------
   Browsers only allow sound after a tap, click or key press; controller buttons don't count. With a controller only,
   voices were refused and music stayed asleep with no sign of why. Now:
   - any key press or controller button also tries to wake the audio engine;
   - if the browser still blocks sound, a small "🔊 Turn on sound" bar appears; one tap (or A) unlocks it and replays
     the line you missed. In the AppImage (no gesture needed) the bar never shows. */
/* AppImage (Electron) on the Deck: Steam Game Mode can report the window as "hidden" while you play, and the base game
   paused the music/effects engine whenever the page was hidden and only woke it when visible, so sound stayed off for
   good. In the app the engine is never paused for visibility (Steam pauses the whole app when you leave it), and input
   wakes it whatever the page claims. */
const app64=/Electron/i.test(navigator.userAgent);
if(app64&&window.AudioContext){const sus64=AudioContext.prototype.suspend;AudioContext.prototype.suspend=function(){return Promise.resolve()};window.HZsus64=sus64}
let blocked64=null,bar64=null;
function wake64(){try{if(typeof actx==="undefined")return;if(!actx&&st.sound&&window.AudioContext)actx=new AudioContext();if(actx&&actx.state!=="running"&&actx.state!=="closed")actx.resume().catch(()=>{})}catch(e){}}
function unlock64(){wake64();const a=blocked64;blocked64=null;try{if(bar64){bar64.remove();bar64=null}}catch(e){}if(a){try{a.currentTime=a.currentTime;a.play().catch(()=>{})}catch(e){}}}
function showBar64(){if(bar64||!document.body)return;bar64=document.createElement("button");bar64.id="sound64";bar64.className="btn gold hz-nogl";bar64.textContent="🔊 Turn on sound · Activar sonido";
  bar64.style.cssText="position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:70;padding:12px 18px;font-size:16px;box-shadow:0 6px 24px rgba(0,0,0,.5)";
  bar64.onclick=e=>{e.stopPropagation();unlock64()};document.body.appendChild(bar64);try{bar64.focus({preventScroll:true})}catch(e){}}
const play64=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=function(){const el=this;const p=play64.apply(this,arguments);try{if(p&&p.catch)p.catch(err=>{if(err&&err.name==="NotAllowedError"){blocked64=el;showBar64()}})}catch(e){}return p};
["keydown","pointerdown","touchstart"].forEach(ev=>addEventListener(ev,()=>{wake64();if(bar64&&ev!=="keydown")unlock64()},{passive:true,capture:true}));
let pad64=false;(function poll64(){try{const pads=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];const any=pads.some(p=>p.buttons.some(b=>b.pressed));if(any&&!pad64)wake64();pad64=any}catch(e){}requestAnimationFrame(poll64)})();
setInterval(()=>{try{if((app64||!document.hidden)&&st.sound&&typeof actx!=="undefined"&&actx&&actx.state==="suspended"){wake64();setTimeout(()=>{try{if(actx.state==="suspended"&&!app64)showBar64()}catch(e){}},400)}}catch(e){}},5000);
window.HZ64ok=true;
