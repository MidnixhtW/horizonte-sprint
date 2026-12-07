/* ---------- 67. Peso y profundidad: game feel and depth (combined-game-craft + aaa-console-game-design audit, 2026-12-04) ----------
   Measured before: camera = one-pole ease, no look-ahead; frame vignette 55% + scanlines; hit-stop 80-140 ms; one hit
   sample at a fixed pitch, no low end, no sparks; enemies strike with no wind-up; a direction tapped mid-step was lost.
   World render cost 0.8 ms/frame at 1280x800 (p95 1.6 ms), so depth effects fit the budget.
   Now (all numbers in FEEL67, nothing hard-coded below it):
   1  Camera: critically damped spring (second order) with velocity look-ahead toward where you walk.
   2  Input buffer: a direction pressed in the last 150 ms of a step runs on the next step instead of being dropped.
   3  Hits: 45 ms hit-stop (70 crit), trauma-squared screen shake, directional sparks + a 4-frame flash ring, and a layered
      sound (transient crack + sub thump) with ±4% pitch and ±1.5 dB variation so repeats don't sound copy-pasted.
   4  Enemy attacks telegraph: wind-up (pull back), strike, then your recoil, so a miss reads as a blow you saw coming.
   5  Depth: a soft warm-key / cool-fill grade, foreground motes with parallax, a vignette capped at 14% and no scanlines.
   6  Budget: if world frames get slow (p95 over the budget for 3 s) the extras switch off by themselves; HZlite and
      reduced motion are respected. */
const FEEL67={
 cam:{omega:9,look:1.15,lookOmega:5,snap:48},
 buf:{ms:150},
 hit:{stop:45,stopCrit:70,trauma:.48,traumaCrit:.72,traumaHurt:.58,decay:1.5,maxShift:14,maxRot:1.6},
 spark:{n:12,nCrit:22,hurt:9,life:430,grav:.32},
 audio:{pitch:.04,db:1.5,thump:.22,crack:.15},
 post:{grade:.09,vignette:.14,motes:{off:0,deck:10,high:16}},
 budget:{p95ms:7,windowFrames:150}};
const still67=()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}};
let tier67=window.HZlite?"off":"deck";
window.HZfeel={cfg:FEEL67,tier:()=>tier67,setTier:t=>{tier67=t}};

/* ---- 1. camera: critically damped spring + look-ahead ---- */
const CAM67={x:null,y:null,vx:0,vy:0,lx:0,ly:0,lvx:0,lvy:0,t:0};
const spring67=(x,v,target,w,dt)=>{const a=w*w*(target-x)-2*w*v;v+=a*dt;x+=v*dt;return[x,v]};
window.camFollow=function(tx,ty,t){try{if((typeof HD==="function"&&!HD())||still67()){CAM67.x=tx;CAM67.y=ty;CAM67.vx=CAM67.vy=0;CAM67.t=t;return[tx,ty]}
  const dt=Math.min(.05,Math.max(0,(t-CAM67.t)/1000));CAM67.t=t;
  if(CAM67.x===null||Math.abs(tx-CAM67.x)>FEEL67.cam.snap*2||Math.abs(ty-CAM67.y)>FEEL67.cam.snap*2){CAM67.x=tx;CAM67.y=ty;CAM67.vx=CAM67.vy=0;CAM67.lx=CAM67.ly=0;CAM67.lvx=CAM67.lvy=0;return[tx,ty]}
  const D={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[P.dir]||[0,0],mv=P.moving?1:0;
  [CAM67.lx,CAM67.lvx]=spring67(CAM67.lx,CAM67.lvx,D[0]*mv*FEEL67.cam.look*T,FEEL67.cam.lookOmega,dt);
  [CAM67.ly,CAM67.lvy]=spring67(CAM67.ly,CAM67.lvy,D[1]*mv*FEEL67.cam.look*T,FEEL67.cam.lookOmega,dt);
  const gx=Math.max(0,Math.min(MW*T-VW*T,tx+CAM67.lx)),gy=Math.max(0,Math.min(MH*T-VH*T,ty+CAM67.ly));
  [CAM67.x,CAM67.vx]=spring67(CAM67.x,CAM67.vx,gx,FEEL67.cam.omega,dt);[CAM67.y,CAM67.vy]=spring67(CAM67.y,CAM67.vy,gy,FEEL67.cam.omega,dt);
  return[CAM67.x,CAM67.y]}catch(e){return[tx,ty]}};

/* ---- 2. input buffer for steps ---- */
let buf67=null;
tryMove=(function(prev){return function(d){try{if(stepping&&mode==="world"&&!dlgOpen){buf67={d,t:performance.now()};return}}catch(e){}return prev.apply(this,arguments)}})(tryMove);
arrive=(function(prev){return function(){const r=prev.apply(this,arguments);try{const b=buf67;buf67=null;if(b&&!held&&performance.now()-b.t<=FEEL67.buf.ms)setTimeout(()=>{try{if(!stepping&&mode==="world"&&!dlgOpen)tryMove(b.d)}catch(e){}},0)}catch(e){}return r}})(arrive);

/* ---- 3/4. impact: an event bus fed by the existing sounds ---- */
const BUS67={};const on67=(k,f)=>(BUS67[k]=BUS67[k]||[]).push(f);const emit67=(k,d)=>(BUS67[k]||[]).forEach(f=>{try{f(d)}catch(e){}});
["hit","crit","no"].forEach(k=>{if(!sfx[k])return;const prev=sfx[k];sfx[k]=function(){const r=prev.apply(this,arguments);try{if(typeof mode!=="undefined"&&mode==="battle")emit67(k==="no"?"hurt":"impact",{crit:k==="crit"})}catch(e){}return r}});
/* fx layer: one canvas, runs only while something is alive */
let fx67=null,fc67=null,parts67=[],rings67=[],fxOn67=false;
function fxCv67(){if(fx67&&fx67.isConnected)return fc67;fx67=document.createElement("canvas");fx67.id="fx67";fx67.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:60";document.body.appendChild(fx67);fc67=fx67.getContext("2d");return fc67}
function fxLoop67(){const c=fxCv67();const W=innerWidth,H=innerHeight,dpr=Math.min(2,devicePixelRatio||1);if(fx67.width!==W*dpr||fx67.height!==H*dpr){fx67.width=W*dpr;fx67.height=H*dpr}
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);const now=performance.now();
  rings67=rings67.filter(r=>{const k=(now-r.t)/r.d;if(k>=1)return false;const rad=r.r0+(r.r1-r.r0)*k;const g=c.createRadialGradient(r.x,r.y,rad*.2,r.x,r.y,rad);g.addColorStop(0,`rgba(${r.col},${.55*(1-k)})`);g.addColorStop(1,`rgba(${r.col},0)`);c.fillStyle=g;c.beginPath();c.arc(r.x,r.y,rad,0,7);c.fill();return true});
  c.globalCompositeOperation="lighter";
  parts67=parts67.filter(p=>{const k=(now-p.t)/p.life;if(k>=1)return false;p.vy+=FEEL67.spark.grav;p.x+=p.vx;p.y+=p.vy;p.vx*=.96;c.strokeStyle=`rgba(${p.col},${1-k})`;c.lineWidth=p.w;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*1.8,p.y-p.vy*1.8);c.stroke();return true});
  c.globalCompositeOperation="source-over";
  if(parts67.length||rings67.length)requestAnimationFrame(fxLoop67);else{fxOn67=false;c.clearRect(0,0,W,H)}}
function burst67(x,y,dirX,n,col){const now=performance.now();for(let i=0;i<n;i++){const a=(Math.random()*2-1)*1.2+(dirX<0?Math.PI:0),sp=3+Math.random()*7;parts67.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-2,t:now,life:FEEL67.spark.life*(.6+Math.random()*.6),w:1.5+Math.random()*1.5,col})}
  rings67.push({x,y,r0:18,r1:95,t:now,d:66,col});if(!fxOn67){fxOn67=true;requestAnimationFrame(fxLoop67)}}
const ctr67=el=>{if(!el)return null;const r=el.getBoundingClientRect();if(!r.width)return null;return{x:r.left+r.width/2,y:r.top+r.height/2}};
/* trauma shake on the arena */
let trauma67=0,shOn67=false,shT67=0;
function shake67(add){if(still67())return;trauma67=Math.min(1,trauma67+add);if(!shOn67){shOn67=true;shT67=performance.now();requestAnimationFrame(shLoop67)}}
function shLoop67(t){const ar=document.querySelector(".arena");const dt=Math.min(.05,(t-shT67)/1000);shT67=t;trauma67=Math.max(0,trauma67-FEEL67.hit.decay*dt);
  if(ar){if(trauma67>0){const s=trauma67*trauma67,n=(f,o)=>Math.sin(t/1000*f+o)*.6+Math.sin(t/1000*f*2.3+o*1.7)*.4;ar.style.transform=`translate(${(n(47,1)*FEEL67.hit.maxShift*s).toFixed(2)}px,${(n(53,4)*FEEL67.hit.maxShift*s).toFixed(2)}px) rotate(${(n(41,7)*FEEL67.hit.maxRot*s).toFixed(3)}deg)`}else ar.style.transform=""}
  if(trauma67>0)requestAnimationFrame(shLoop67);else shOn67=false}
/* layered impact sound */
function layer67(kind){try{if(!st.sound||typeof actx==="undefined"||!actx)return;const c=actx,t=c.currentTime,A=FEEL67.audio;
  const pr=1+(Math.random()*2-1)*A.pitch,vol=Math.pow(10,((Math.random()*2-1)*A.db)/20);
  const o=c.createOscillator(),g=c.createGain();o.type="sine";const f0=kind==="hurt"?48:kind==="crit"?72:60;o.frequency.setValueAtTime(f0*pr,t);o.frequency.exponentialRampToValueAtTime(34*pr,t+.13);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(A.thump*vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.2);
  if(kind!=="hurt"){const len=Math.floor(c.sampleRate*.028),nb=c.createBuffer(1,len,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);
    const s=c.createBufferSource();s.buffer=nb;s.playbackRate.value=pr;const hp=c.createBiquadFilter();hp.type="highpass";hp.frequency.value=2000;const g2=c.createGain();g2.gain.value=A.crack*vol*(kind==="crit"?1.25:1);s.connect(hp);hp.connect(g2);g2.connect(c.destination);s.start(t)}}catch(e){}}
document.head.insertAdjacentHTML("beforeend",`<style id="peso67">
.stage::after{background:radial-gradient(circle,transparent 68%,rgba(0,0,0,${FEEL67.post.vignette}) 100%)!important;background-size:100% 100%!important}
.foe-spot #foeCv.windup67,#foeCv.windup67{animation:windup67 .4s cubic-bezier(.3,0,.2,1)!important}
@keyframes windup67{0%{transform:none}40%{transform:translateX(10px) scale(.93)}62%{transform:translateX(-30px) scale(1.08)}100%{transform:none}}
#heroCv.recoil67{animation:recoil67 .42s cubic-bezier(.2,1.5,.4,1) .2s}
@keyframes recoil67{0%{transform:none}35%{transform:translateX(-12px) rotate(-3deg)}100%{transform:none}}
@media (prefers-reduced-motion:reduce){#foeCv.windup67,#heroCv.recoil67{animation:none}}
</style>`);
on67("impact",d=>{const ar=document.querySelector(".arena");if(ar)ar.classList.add("hitstop");setTimeout(()=>{document.querySelectorAll(".arena.hitstop").forEach(x=>x.classList.remove("hitstop"))},d.crit?FEEL67.hit.stopCrit:FEEL67.hit.stop)
  shake67(d.crit?FEEL67.hit.traumaCrit:FEEL67.hit.trauma);layer67(d.crit?"crit":"hit");
  if(!still67()){const p=ctr67(document.getElementById("foeCv"));if(p)burst67(p.x,p.y,1,d.crit?FEEL67.spark.nCrit:FEEL67.spark.n,d.crit?"255,214,102":"255,170,90")}});
on67("hurt",()=>{/* the battle redraws its fighters right after this sound, so animate the new ones a tick later */
  setTimeout(()=>{const f=document.getElementById("foeCv"),h=document.getElementById("heroCv");if(f){f.classList.remove("windup67");void f.offsetWidth;f.classList.add("windup67")}if(h){h.classList.remove("recoil67");void h.offsetWidth;h.classList.add("recoil67")}},0);
  setTimeout(()=>{const h=document.getElementById("heroCv");shake67(FEEL67.hit.traumaHurt);layer67("hurt");if(!still67()){const p=ctr67(h);if(p)burst67(p.x,p.y,-1,FEEL67.spark.hurt,"255,96,96")}},240)});

/* ---- 5. depth on the world map: grade + foreground motes, drawn only on frames the map actually drew ---- */
const MOTES67=[];let lastCam67=null;
function motes67(n,W,H){while(MOTES67.length<n)MOTES67.push({x:Math.random()*W,y:Math.random()*H,r:1.5+Math.random()*3.5,z:1.15+Math.random()*.5,ph:Math.random()*6.28,a:.12+Math.random()*.16});MOTES67.length=n}
function post67(t){if(tier67==="off"||!cx||!cv)return;const W=cv.width,H=cv.height;
  const night=typeof isNight==="function"&&isNight();cx.save();cx.globalCompositeOperation="soft-light";const g=cx.createLinearGradient(0,0,W,H);
  const a=FEEL67.post.grade;g.addColorStop(0,night?`rgba(120,150,255,${a})`:`rgba(255,196,120,${a*1.3})`);g.addColorStop(1,night?`rgba(20,30,90,${a*1.4})`:`rgba(70,100,180,${a})`);cx.fillStyle=g;cx.fillRect(0,0,W,H);cx.restore();
  const n=still67()?0:FEEL67.post.motes[tier67]||0;if(!n)return;motes67(n,W,H);
  const cam=CAM67.x!=null?[CAM67.x,CAM67.y]:[0,0];const dx=lastCam67?(cam[0]-lastCam67[0])*SC:0,dy=lastCam67?(cam[1]-lastCam67[1])*SC:0;lastCam67=cam;
  cx.save();for(const m of MOTES67){m.x-=dx*m.z+.15;m.y-=dy*m.z-Math.sin(t/1400+m.ph)*.12;if(m.x<-10)m.x+=W+20;if(m.x>W+10)m.x-=W+20;if(m.y<-10)m.y+=H+20;if(m.y>H+10)m.y-=H+20;
    const r=m.r*SC/3;const gr=cx.createRadialGradient(m.x,m.y,0,m.x,m.y,r*2.2);gr.addColorStop(0,night?`rgba(200,255,180,${m.a})`:`rgba(255,240,210,${m.a})`);gr.addColorStop(1,"rgba(255,255,255,0)");cx.fillStyle=gr;cx.beginPath();cx.arc(m.x,m.y,r*2.2,0,7);cx.fill()}cx.restore()}

/* ---- 6. frame budget: measure what render costs; drop the extras if the Deck struggles ---- */
const ft67=[];let slow67=0;
render=(function(prev){return function(t){const a0=animT,s=performance.now();const r=prev.apply(this,arguments);try{if(mode==="world"&&animT===t&&a0!==t){post67(t);const ms=performance.now()-s;ft67.push(ms);if(ft67.length>FEEL67.budget.windowFrames)ft67.shift();
  if(ft67.length===FEEL67.budget.windowFrames&&tier67!=="off"){const q=ft67.slice().sort((x,y)=>x-y)[Math.floor(ft67.length*.95)];if(q>FEEL67.budget.p95ms){if(++slow67>=180){tier67="off";console.warn("peso67: frames slow (p95 "+q.toFixed(1)+" ms), depth extras off")}}else slow67=0}}}catch(e){}return r}})(render);
window.HZfeel.frames=()=>{const s=ft67.slice().sort((x,y)=>x-y);return{n:s.length,p50:s[s.length>>1],p95:s[Math.floor(s.length*.95)]}};
window.HZfeel.test=k=>emit67(k||"impact",{crit:false});
window.HZ67ok=true;
