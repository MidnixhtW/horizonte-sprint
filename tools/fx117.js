/* fx117 (2026-12-10, s117 from Dre's S7 playtest and the S7 craft review; user said "fix all").
   Encounter fixes live in tools/e108_rt.js and tools/e108.json (fx108), stop-card fixes in tools/fx114.js. This step adds:
   1. One next goal: the Siguiente paso HUD button, X and N, and the injected "Siguiente paso" buttons all go through HZnext
      (the map goal while one is waiting). A later Deck patch had rebound them to open Tu ruta.
   2. Fewer popups after a scene: a story beat's "📜 Historia" line is folded into the speaker's line (one press instead of two),
      and story dialogue and the rank-up card wait until the stopping card and any screen are closed.
   3. Game coins read as 🪙 so they are not mistaken for pesos (👛).
   4. The coach's accuracy proof says it is a recent-weighted average (it is an exponential average, so it is not right/total).
   5. The Siguiente paso pill sits at the bottom of the map so it never covers a goal marker near the top.
   6. Emily's once-a-day story offer waits until no map goal is waiting; coin rewards no longer say "pesos". */
const fs=require('fs');const f='cur/emp.html';let s=fs.readFileSync(f,'utf8');
if(s.includes('id="fx117"'))throw new Error('fx117 already applied');
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error('fx117: count '+n+' for '+a.slice(0,60));s=s.replace(a,b)};
rep('const pct=o=>o.n?Math.round(o.a*100)+"% de "+o.n:"0";','const pct=o=>o.n?"≈"+Math.round(o.a*100)+"% reciente · de "+o.n:"0";');
/* game coins were announced as "pesos"; pesos are the story wallet (👛) */
rep('return"$"+n+" in pesos"}','return"🪙 "+n+" coins"}');
/* Emily's once-a-day story offer waits while a map goal is the next step (dirOffer is private, so this patches the call site) */
rep('const S=inStory();if(!S)return;st.ci.day=today;save();','const S=inStory();if(!S)return;if(window.HZgoal112&&HZgoal112())return;st.ci.day=today;save();');
rep('return"$100 in pesos."}','return"🪙 100 coins."}');
rep('return"$80 in pesos"}','return"🪙 80 coins"}');
const rt=`(function(){
/* 1. one next goal for every Siguiente paso control */
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("#hudNext,[data-hz-next-fixed]");if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();try{window.HZnext&&HZnext()}catch(_){}},true);
/* 2. popups wait their turn; Historia folds into the line before it */
const busy117=()=>!!document.getElementById("stop114")||(typeof mode!=="undefined"&&mode!=="world");
try{const dg=dialog;dialog=function(lines,cb){
  if(document.getElementById("stop114")){setTimeout(()=>dialog(lines,cb),700);return}
  try{if(Array.isArray(lines)&&lines.length===2&&lines[0]&&lines[1]&&/Historia/.test(lines[1].who||""))lines=[{who:lines[0].who,t:lines[0].t+"  📜 "+lines[1].t}]}catch(_){}
  return dg.call(this,lines,cb)}}catch(e){}
try{const rk=rankUp;rankUp=function(){if(busy117()||(typeof dlgOpen!=="undefined"&&dlgOpen)){setTimeout(rankUp,1200);return}return rk.apply(this,arguments)}}catch(e){}
/* 3. game coins are 🪙, pesos stay 👛 */
const coin=()=>{try{const c=document.getElementById("hCash");if(c&&/^\\$\\d+$/.test(c.textContent.trim())){c.textContent="🪙 "+c.textContent.trim().slice(1);c.title="Monedas del juego · game coins (not pesos)"}
  document.querySelectorAll("[role=status] span,[role=status] div").forEach(x=>{if(x.children.length===0&&/^\\$\\d+$/.test(x.textContent.trim()))x.textContent="🪙 "+x.textContent.trim().slice(1)})}catch(e){}};
try{const uh=updHud;updHud=function(){const r=uh.apply(this,arguments);coin();return r}}catch(e){}
setInterval(coin,1000);coin();
window.HZ117ok=true;
})();`;
new Function(rt);
const CSS='<style id="fx117css">body.w72 #obj72{top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 56px)!important}.find117{bottom:120px!important}</style>';
const JS='<script id="fx117">\n'+rt+'\n</script>';
const i=s.lastIndexOf('</body>');if(i<0)throw new Error('no body');s=s.slice(0,i)+CSS+'\n'+JS+'\n'+s.slice(i);
s=s.replace('</head>','<meta name="fx117" content="applied">\n</head>');
fs.writeFileSync(f,s);console.log('fx117 ok');
