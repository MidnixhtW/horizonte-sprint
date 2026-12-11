/* fx119 (2026-12-10, s119, from the algorithms research: reports/Horizonte algorithms research (s119).md).
   Chance rewards stay random, but use a pseudo-random distribution (Warcraft III / Dota 2 PRD): each miss raises the chance by a
   constant C and a hit resets it, so the long-run rate equals the listed percentage while long droughts and freak streaks get rare.
   Applied to the 10% critical hit, the drill jackpot chest, Clover drops and Net Saver. The care package already has a pity timer.
   HZluck119() feeds the Director panel's "Suerte a la vista" section so the current odds are shown, never hidden.
   The Director upgrades from the same research (pacing cycle, priority barks, endowed progress, weekly slack goal, album)
   live in tools/fx118_rt.js. */
const fs=require('fs');const f='cur/emp.html';let s=fs.readFileSync(f,'utf8');
if(s.includes('id="fx119"'))throw new Error('fx119 already applied');
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error('fx119: count '+n+' for '+a.slice(0,70));s=s.replace(a,b)};
if(process.env.HZ_NOCHANCE!=='1'){
  rep('Math.random()<.25+.25*modLv("netsaver")','(window.HZprd?HZprd("netsaver",.25+.25*modLv("netsaver")):Math.random()<.25+.25*modLv("netsaver"))');
  rep('Math.random()<.05+.05*modLv("clover")','(window.HZprd?HZprd("clover",.05+.05*modLv("clover")):Math.random()<.05+.05*modLv("clover"))');
  rep('const r=Math.random(),chest=r<.07+.03*ml("chestluck")?200:r<.25?70:25,','const r=Math.random(),chest=(window.HZprd?HZprd("jackpot",.07+.03*ml("chestluck")):r<.07+.03*ml("chestluck"))?200:r<.25?70:25,');
}
/* fx128 (s128): Golpe crítico is a pure 10% roll on any right answer (no speed check) and pays double pesos, not +15 XP.
   In a main battle the strike that follows pays its pesos twice (fx128c reads b.crit119); elsewhere it pays a flat $8. */
rep("if(Math.random()<0.1){ if(typeof gainXP==='function') gainXP(15); toast('💥 CRITICAL HIT! +15 XP');",
  (process.env.HZ_NOCHANCE!=='1'?"if(window.HZprd?HZprd('crit',.1):Math.random()<0.1){":"if(Math.random()<0.1){")+" if(window.HZcrit119)HZcrit119();");
const rt=`(function(){
const CC={};
/* C for a target rate p: the average rate of a PRD with constant C is 1/E[N], E[N]=sum N*P(first hit at N) */
function rateOf(C){let e=0,surv=1;for(let n=1;n<=Math.ceil(1/C)+1;n++){const q=Math.min(1,C*n);e+=n*surv*q;surv*=1-q;if(surv<=0)break}return 1/e}
function cFor(p){p=Math.max(.001,Math.min(.95,p));const k=p.toFixed(4);if(CC[k])return CC[k];let lo=0,hi=p;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(rateOf(m)<p)lo=m;else hi=m}return CC[k]=(lo+hi)/2}
function S(){return st.prd119=st.prd119||{}}
window.HZprdChance=(key,p)=>Math.min(1,cFor(p)*((S()[key]||0)+1));
window.HZprd=function(key,p){const st0=S(),n=st0[key]||0,ch=Math.min(1,cFor(p)*(n+1)),hit=Math.random()<ch;st0[key]=hit?0:n+1;try{save()}catch(_){}return hit};
const pct=x=>Math.round(x*1000)/10+"%";
window.HZluck119=()=>{const out=[];const ml0=k=>{try{return (st.ml&&st.ml[k])||0}catch(_){return 0}};
  out.push({n:"💥 Golpe crítico (pesos x2)",v:"promedio 10% · ahora "+pct(HZprdChance("crit",.1))+", sube cada vez que no sale"});
  out.push({n:"🎁 Cofre jackpot del drill",v:"promedio 7% · ahora "+pct(HZprdChance("jackpot",.07))+", sube cada vez que no sale"});
  try{const pity=st.carePity||0;out.push({n:"📦 Paquete con rareza",v:"15% · seguro en "+Math.max(1,8-pity)+(8-pity===1?" paquete":" paquetes")})}catch(_){}
  return out};
/* Golpe crítico: double pesos. In a main battle the next strike pays its pesos twice; elsewhere a flat $8. */
window.HZcrit119=function(){let b=null;try{b=typeof battle!=="undefined"?battle:null}catch(_){}
  if(b&&b.active&&b.mode!=="medic"){b.crit119=true;toast("💥 ¡Golpe crítico! Pesos x2 · critical hit, double pesos");return}
  try{gainCash(8)}catch(_){}toast("💥 ¡Golpe crítico! +$8 · critical hit, bonus pesos")};
window.HZcritTake119=b=>{if(b&&b.crit119){b.crit119=false;return true}return false};
window.HZ119ok=true;
})();`;
new Function(rt);
const JS='<script id="fx119">\n'+rt+'\n</script>';
const i=s.lastIndexOf('</body>');if(i<0)throw new Error('no body');s=s.slice(0,i)+JS+'\n'+s.slice(i);
s=s.replace('</head>','<meta name="fx119" content="applied">\n</head>');
fs.writeFileSync(f,s);console.log('fx119 ok');
