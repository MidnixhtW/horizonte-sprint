/* ---------- 62. Calma: one popup governor (2026-12-01) ----------
   The user found the popups annoying (measured: ~23 in 43 s of play). Now:
   - Noise toasts are dropped: combo counts, "two in a row missed", comeback bonuses, raw XP numbers, input nags,
     NPC practice nags, happy hour, mood/drama gossip, hot-streak breaks.
   - Toasts that arrive within ~1.5 s are merged into one line (a level-up's "Nivel 2 · $100 loot · new places").
   - At least 4 s between toasts, at most 3 waiting; the oldest low-value one is dropped first.
   - Floating "¡Eso!" pops are gone (the screen already says it); big pops like LEVEL UP stay, at most one per 3 s.
   - One celebration card per minute (level-ups and story chapters always get through).
   - The lock-in nudge box shows at most once a day. */
const DROP62=/^(Combo x\d|Combo roto|Two in a row missed|¡Remontada!|\+\d+ XP\b|📖 Input bajo|💬 [^:]+: Hoy practicamos|HAPPY HOUR|Hot streak|Nice run|🎭 |Tip: |Saved to Practice Corner|Day \d+ streak)/i;
const SHORT62=t=>String(t).replace(/^¡?Nivel (\d+)! ?🎉$/,"🎉 Nivel $1").replace(/^Level (\d+) loot: /,"").replace(/^New in the barrio: /,"").replace(/ just opened\.$/," abrieron").replace(/\.$/,"");
const BATCH62=[];let bT62=0,lastT62=0;const OUT62=[];let outBusy62=false;
toast=(function(prev){
  function flushOut(){const t=OUT62.shift();if(t==null){outBusy62=false;return}outBusy62=true;const wait=Math.max(0,4000-(Date.now()-lastT62));setTimeout(()=>{lastT62=Date.now();try{prev.call(null,t)}catch(e){}setTimeout(flushOut,50)},wait)}
  function flushBatch(){const items=BATCH62.splice(0);if(!items.length)return;let t;if(items.length===1)t=items[0];else{const lvl=items.find(x=>/Nivel \d+/.test(x));const parts=(lvl?[lvl].concat(items.filter(x=>x!==lvl)):items).map(SHORT62);t=parts.slice(0,3).join(" · ")+(parts.length>3?" · …":"")}
    if(OUT62.includes(t))return;OUT62.push(t);while(OUT62.length>3)OUT62.shift();if(!outBusy62)flushOut()}
  return function(t){t=String(t==null?"":t).trim();if(!t||DROP62.test(t))return;if(BATCH62.includes(t))return;BATCH62.push(t);clearTimeout(bT62);bT62=setTimeout(flushBatch,1500)}})(toast);
if(typeof popText==="function"){popText=(function(prev){let last=0;return function(t){const s=String(t||"");if(/^(¡Eso!|Nice!|Hit!|RESISTIDO|GOAL DONE)$/i.test(s.trim()))return;if(Date.now()-last<3000)return;last=Date.now();return prev.apply(this,arguments)}})(popText)}
cheer55=(function(prev){let last=0;return function(id,msg){const t=msg&&(msg.en||msg.es)||"";const big=/level up|Subiste|chapter|barrio opens|se abre/i.test(t+(msg&&msg.es||""));if(!big&&Date.now()-last<60000)return;last=Date.now();return prev.apply(this,arguments)}})(cheer55);
if(typeof mxNudge==="function"){mxNudge=(function(prev){return function(){if(st.nudge62===today())return;const had=!!document.querySelector(".nudge");const r=prev.apply(this,arguments);if(!had&&document.querySelector(".nudge")){st.nudge62=today();try{save()}catch(e){}}return r}})(mxNudge)}
window.HZ62ok=true;
