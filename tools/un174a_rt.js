/* un174a runtime (s150 un-AI pass, step a: global chrome). See tools/un174a.js.
   HZun174a.tok(name) reads a shared --un-* token ("gold" -> "#e6b450"); tok() returns them all, for canvas drawing in un174b/c/d.
   Loads the two faces before the next canvas draw. No timers for the player, no chance, nothing leaves the page. */
(function(){
"use strict";
if(window.HZun174a)return;
const N174a=["bg","s1","s2","s3","line","line2","t1","t2","t3","gold","gold-ink","good","bad","r-ctl","r-card","r-panel","ease","fast","enter","ring","float","ui","disp"];
function tok174a(name){try{const cs=getComputedStyle(document.documentElement);
  if(name)return cs.getPropertyValue("--un-"+String(name).replace(/^--(un-)?/,"")).trim();
  const o={};for(const n of N174a)o[n]=cs.getPropertyValue("--un-"+n).trim();return o}catch(_){return name?"":{}}}
try{if(document.fonts)Promise.all(['16px "Pixelify Sans"','14px "Atkinson Hyperlegible"','bold 14px "Atkinson Hyperlegible"'].map(f=>document.fonts.load(f).catch(()=>0))).then(()=>{try{dispatchEvent(new Event("resize"))}catch(_){}})}catch(_){}
window.HZun174a={tok:tok174a,ok:1};
})();
