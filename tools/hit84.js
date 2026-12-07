/* hit84: one shared hit effect for every fight mode (main battles, the Spire, Las Tierras).
   Right answer: the foe flashes white and is knocked back a few pixels (stepped, pixel-style), and a damage number
   pops up over the foe (gold and bigger on a crit). Wrong answer: a red pulse on the arena edge and a red number near you.
   Reduced motion: flash and number only, no knockback or travel.
   Each mode calls window.HZhit84(ok, amount, crit) after it has redrawn the fight, so the effect lands on the new DOM
   (Las Tierras used to add its .hit class and then redraw, which erased it). The old centre popText stays as it was. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('hit84-applied')) throw new Error('hit84 already applied');
function rep(a, b) { const c = s.split(a).length - 1; if (c !== 1) throw new Error('hit84: expected 1 of ' + JSON.stringify(a.slice(0, 80)) + ', found ' + c); s = s.replace(a, b); }

// main battle: right, then wrong
rep('setTimeout(()=>ar.classList.remove("hitstop"),mult>=2?140:80)}}',
    'setTimeout(()=>ar.classList.remove("hitstop"),mult>=2?140:80)}setTimeout(()=>window.HZhit84&&HZhit84(true,dmg,mult>=2),0)}');
rep('setTimeout(()=>popText("-"+dmg+" HP","var(--bad)"),50);const w=$(".wrap");',
    'setTimeout(()=>popText("-"+dmg+" HP","var(--bad)"),50);setTimeout(()=>window.HZhit84&&HZhit84(false,dmg,false),0);const w=$(".wrap");');
// Spire (renders synchronously)
rep('if(ar&&ok)setTimeout(()=>ar.classList.remove("hitstop"),90)}',
    'if(ar&&ok)setTimeout(()=>ar.classList.remove("hitstop"),90);if(window.HZhit84)HZhit84(ok,+((F.last||"").match(/\\d+/)||[0])[0],/CRIT/.test(F.last||""))}');
// Las Tierras
rep('f.hp-=d;emit("impact",{crit});', 'f.hp-=d;emit("impact",{crit});setTimeout(()=>window.HZhit84&&HZhit84(true,d,crit),0);');
rep('Z.hp-=d;sv();snd("no");emit("hurt");', 'Z.hp-=d;sv();snd("no");emit("hurt");setTimeout(()=>window.HZhit84&&HZhit84(false,d,false),0);');

const css = `<style id="hit84">
.hit84{animation:hit84 .3s steps(6) both}
@keyframes hit84{0%{filter:brightness(3) saturate(0)}25%{transform:translateX(7px);filter:brightness(2.2)}60%{transform:translateX(-2px);filter:brightness(1.3)}100%{transform:none;filter:none}}
.hurt84{animation:hurt84 .45s ease-out}
@keyframes hurt84{0%{box-shadow:inset 0 0 0 4px #ef5350,inset 0 0 60px rgba(239,83,80,.6)}100%{box-shadow:inset 0 0 0 0 rgba(239,83,80,0)}}
.dmg84{position:absolute;z-index:70;pointer-events:none;transform:translate(-50%,-50%);font:900 26px/1 var(--f-pix,system-ui),system-ui,sans-serif;color:#fff;text-shadow:0 2px 0 #000,0 0 8px rgba(0,0,0,.7);animation:dmg84 .8s cubic-bezier(.2,.9,.3,1) forwards}
.dmg84.crit{color:#f4dc8f;font-size:34px}
.dmg84.bad{color:#ff6b68}
@keyframes dmg84{0%{opacity:0;transform:translate(-50%,-30%) scale(.6)}15%{opacity:1;transform:translate(-50%,-60%) scale(1.15)}100%{opacity:0;transform:translate(-50%,-170%) scale(1)}}
@media (prefers-reduced-motion:reduce){.hit84{animation:hitrm84 .3s steps(3)}@keyframes hitrm84{0%{filter:brightness(3)}100%{filter:none}}.dmg84{animation:dmgrm84 .8s forwards}@keyframes dmgrm84{0%,70%{opacity:1}100%{opacity:0}}}
</style>
<script id="hit84js">window.HZhit84=function(ok,n,crit){try{
  var tz=document.getElementById('tz-fight');
  var box=tz||document.querySelector('#view .arena');if(!box)return;
  var foe=tz?(tz.querySelector('#tzFoe .art')||tz.querySelector('#tzFoe')):(box.querySelector('#foeCv')||box.querySelector('.foe-spot canvas')||box.querySelector('.foe-spot'));
  var me=tz?null:(box.querySelector('#heroCv')||null);
  var again=function(el,c,ms){el.classList.remove(c);void el.offsetWidth;el.classList.add(c);setTimeout(function(){el.classList.remove(c)},ms)};
  if(ok&&foe)again(foe,'hit84',320);
  if(!ok)again(box,'hurt84',460);
  n=Math.round(+n||0);if(n<=0)return;
  var host=ok?(foe||box):(me||box),r=host.getBoundingClientRect(),b=box.getBoundingClientRect();if(!r.width)r=b;
  if(getComputedStyle(box).position==='static')box.style.position='relative';
  var d=document.createElement('div');d.className='dmg84'+(ok?'':' bad')+(crit&&ok?' crit':'');d.setAttribute('aria-hidden','true');
  d.textContent=(ok?'':'-')+n;d.style.left=Math.round(r.left-b.left+box.clientLeft*0+r.width/2)+'px';d.style.top=Math.round(r.top-b.top+r.height*(ok?.35:.6))+'px';
  box.appendChild(d);setTimeout(function(){d.remove()},850);
}catch(e){}};</script><meta name="hz-hit" content="hit84-applied">`;
rep('</head>', css + '</head>');
fs.writeFileSync(F, s);
console.log('hit84 ok');
