
/* ===== Steam Deck and polish: landscape layout, save files, weekly progress, music and sound, painted-scale player ===== */
(function(){
const DAY=864e5;

/* ---------- 1. Landscape layout (Steam Deck 1280x800 and wide windows) ----------
   The map fills the left of the screen, the controls sit in a column on the right, and menus get a wider column. */
const WIDE=matchMedia("(min-width: 980px) and (min-aspect-ratio: 7/5)");
document.head.insertAdjacentHTML("beforeend",`<style>
body.deckwide .wrap{max-width:none!important;padding-block:8px 8px!important}
body.deckwide .wrap:has(#world[hidden]){max-width:880px!important}
body.deckwide #world:not([hidden]){display:grid!important;grid-template-columns:minmax(0,1fr) 240px;grid-template-areas:"hud hud" "stage pad";gap:10px;align-items:start}
body.deckwide #world .hud{grid-area:hud}
body.deckwide #world .stage{grid-area:stage}
/* battles: arena on the left, question and answers on the right, so nothing needs scrolling on an 800px-tall screen */
body.deckwide .wrap:has(#view > :first-child > .arena ~ .opts){max-width:1260px!important}
body.deckwide #view > :first-child:has(> .arena ~ .opts){display:block!important;columns:2;column-gap:20px}
body.deckwide #view > :first-child:has(> .arena ~ .opts) > *{break-inside:avoid;margin-bottom:12px}
body.deckwide #view > :first-child:has(> .arena ~ .opts) > .arena + :not(.deck),
body.deckwide #view > :first-child:has(> .arena ~ .opts) > .arena + .deck + *{break-before:column}
body.deckwide #world #dlg{position:absolute!important;left:12px!important;right:12px!important;bottom:12px!important;margin:0!important;max-width:none!important}
body.deckwide #world .pad{grid-area:pad;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:20px;align-self:stretch}
body.deckwide #world .pad .mid{width:100%;display:flex;flex-direction:column;gap:8px}
body.deckwide #world .pad .mid .btn{width:100%}
</style>`);
const isWide=()=>WIDE.matches;
const _size=sizeCanvas;
sizeCanvas=function(){document.body.classList.toggle("deckwide",isWide());_size();if(!isWide())return;
  const stg=document.getElementById("stage");const w=stg.clientWidth;if(!w)return;
  const d=Math.min(2,window.devicePixelRatio||1);VW=w>=1100?21:w>=900?19:17;const tile=Math.floor(w/VW);
  const avail=innerHeight-stg.getBoundingClientRect().top-14;VH=Math.max(7,Math.floor(avail/tile));
  cv.style.height=(tile*VH)+"px";cv.width=Math.round(w*d);cv.height=Math.round(tile*VH*d);SC=(tile*d)/T;dpr=d;
  if(document.body.classList.contains("pixmode")){cv.width=Math.max(1,Math.round(cv.width/2));cv.height=Math.max(1,Math.round(cv.height/2));SC=SC/2}
  cx.imageSmoothingEnabled=false};
WIDE.addEventListener("change",()=>{if(mode==="world")sizeCanvas()});
document.body.classList.toggle("deckwide",isWide());

/* ---------- 2. Painted-scale player: NPC sprites are about 1.5 tiles tall, so the player matches in pixel mode ---------- */
const _dpl=drawPlayer;
drawPlayer=function(px,py,s,dir,frame){if(document.body.classList.contains("pixmode")&&cx===cv.getContext("2d"))return _dpl(px-4*s,py-8*s,s*1.5,dir,frame);return _dpl(px,py,s,dir,frame)};

/* ---------- 3. Daily log for the weekly progress screen ---------- */
if(!st.dlog)st.dlog={};if(!st.dlogStart)st.dlogStart=today();
const _rec=record;
record=function(id,ok){const h0=(st.mem&&st.mem[id]&&st.mem[id].h)||0;_rec(id,ok);const h1=(st.mem&&st.mem[id]&&st.mem[id].h)||0;
  const d=today(),e=st.dlog[d]||(st.dlog[d]={a:0,r:0,lk:0});e.a++;if(ok)e.r++;if(h0<7&&h1>=7)e.lk++;
  const keys=Object.keys(st.dlog).sort();while(keys.length>90)delete st.dlog[keys.shift()]};
const itemText=id=>{const it=IBY[id];if(!it)return null;const q=String(it.q||"").replace(/<[^>]+>/g,"");const a=String(it.a||"").replace(/<[^>]+>/g,"");return{q,a}};
const fmtDays=h=>h>=60?Math.round(h/30)+" months":h>=14?Math.round(h/7)+" weeks":Math.round(h)+" days";

function renderWeek(){const now=Date.now(),mem=st.mem||{};
  const ids=Object.keys(mem).filter(id=>IBY[id]);
  const lockedWeek=ids.filter(id=>mem[id].h>=7&&now-mem[id].t<7*DAY);
  const lockedAll=ids.filter(id=>mem[id].h>=7).length;
  const days=[];for(let i=6;i>=0;i--){const d=addDays(today(),-i);const e=st.dlog[d]||{a:0,r:0,lk:0};days.push({d,...e})}
  const ans=days.reduce((s,x)=>s+x.a,0),right=days.reduce((s,x)=>s+x.r,0),maxA=Math.max(10,...days.map(x=>x.a));
  const strong=lockedWeek.slice().sort((a,b)=>mem[b].h-mem[a].h).slice(0,5);
  const fading=ids.filter(id=>mem[id].h<7).map(id=>[id,window.recallP?recallP(id):1]).filter(x=>x[1]!=null&&x[1]<.75).sort((a,b)=>a[1]-b[1]).slice(0,5);
  const wd=d=>new Date(d+"T12:00:00").toLocaleDateString("en-US",{weekday:"short"});
  const row=(id,right)=>{const t=itemText(id);return t?`<div class="item"><div style="min-width:0"><b>${esc(t.q)}</b><div class="small muted">${esc(t.a)}</div></div><span class="chip ${right?"good":""}" style="white-space:nowrap">${right}</span></div>`:""};
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">This week</h1>${backBtn()}</div>
   <div class="win stack" style="text-align:center;gap:4px"><div class="pix" style="font-size:28px;color:var(--gold)">${lockedWeek.length}</div><div>${lockedWeek.length===1?"question":"questions"} locked in during the last 7 days</div>
    <div class="small muted">Locked in means you practiced it this week and you'd still remember it a week from now. ${lockedAll} locked in all time.</div></div>
   <div class="win stack"><div class="row" style="justify-content:space-between"><h2 class="pix" style="font-size:12px">Answers per day</h2><span class="small muted">${ans} answered, ${ans?Math.round(right/ans*100):0}% right</span></div>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-items:end;height:120px" role="img" aria-label="Answers per day for the last 7 days: ${days.map(x=>wd(x.d)+" "+x.a).join(", ")}">
     ${days.map(x=>`<div style="display:flex;flex-direction:column;justify-content:flex-end;height:100%"><div title="${x.a} answered, ${x.r} right" style="height:${Math.round(x.a/maxA*100)}%;min-height:${x.a?3:0}px;background:var(--line);border-radius:3px 3px 0 0;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden"><div style="height:${x.a?Math.round(x.r/x.a*100):0}%;background:var(--good)"></div></div></div>`).join("")}</div>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;text-align:center" class="small muted">${days.map(x=>`<div>${wd(x.d)}<div style="color:var(--ink)">${x.a}</div></div>`).join("")}</div>
    <div class="small muted">Green is right answers. Days before ${esc(new Date(st.dlogStart+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"}))} weren't tracked.</div></div>
   <div class="win stack" style="gap:0"><h2 class="pix" style="font-size:12px;margin-bottom:6px">Strongest this week</h2>${strong.length?strong.map(id=>row(id,fmtDays(mem[id].h))).join(""):`<div class="small muted">Nothing locked in yet this week. A question locks in after a few right answers spread over different days.</div>`}</div>
   <div class="win stack" style="gap:0"><h2 class="pix" style="font-size:12px;margin-bottom:6px">Fading soon</h2>${fading.length?fading.map(([id,p])=>row(id,Math.round(p*100)+"% recall")).join("")+`<button class="btn gold wide" id="wkClinic" style="margin-top:10px">Practice at the Clinic</button>`:`<div class="small muted">Nothing is fading right now.</div>`}</div>
  </div>`;
  wireBack();const c=document.getElementById("wkClinic");if(c)c.onclick=()=>openScreen(renderClinic)}
window.renderWeek=renderWeek;

/* ---------- 4. Save file export and import on the Backup screen ---------- */
async function saveFile(name,blob,okMsg){let dl=null;try{dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null}catch(e){}
  if(dl){try{await dl.save({filename:name,data:blob});toast(okMsg)}catch(e){toast(e&&e.code==="declined"?"Download canceled.":"Downloads aren't available here. Use Copy save code instead.")}return}
  try{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();toast(okMsg)}catch(e){toast("Downloads aren't available here. Use Copy save code instead.")}}
const _bk=renderBackup;
renderBackup=function(){_bk.apply(this,arguments);const first=view.querySelector(".stack > .win");if(!first)return;
  first.insertAdjacentHTML("beforebegin",`<div class="win stack small"><div><b>Save file.</b> Download your progress as a small file, then load it on any device. Keep a copy somewhere safe, like a USB stick or your email.</div>
   <button class="btn gold wide" id="bkfile">Download save file</button><button class="btn wide" id="bkpick">Load save file</button><input type="file" id="bkinput" accept=".json,.txt,application/json" hidden></div>`);
  document.getElementById("bkfile").onclick=()=>{save();const name="horizonte-save-"+today()+".json";saveFile(name,new Blob([JSON.stringify(st)],{type:"application/json"}),"Saved "+name+".")};
  const inp=document.getElementById("bkinput");document.getElementById("bkpick").onclick=()=>inp.click();
  inp.onchange=async()=>{const f=inp.files&&inp.files[0];inp.value="";if(!f)return;let d;try{d=JSON.parse(await f.text())}catch(e){toast("That file isn't a Horizonte save.");return}
    if(!d||typeof d!=="object"||d.xp==null||!d.seen){toast("That file isn't a Horizonte save.");return}
    const when=d.savedAt?new Date(d.savedAt).toLocaleDateString():"an unknown date";pending=d;
    const pick=document.getElementById("bkpick");pick.textContent="Replace my progress with this save ("+d.xp+" XP, "+when+")";pick.classList.add("gold");
    pick.onclick=()=>{try{localStorage.setItem(KEY,JSON.stringify(pending))}catch(e){toast("Couldn't write the save on this device.");return}location.reload()};
    toast("Save file loaded. Press the gold button to replace your current progress ("+st.xp+" XP).");pick.focus()}};
let pending=null;

/* ---------- 5. Music and sound effects ----------
   Generated clips replace the synth beeps for the big moments; footsteps and dialogue blips stay synth because they repeat constantly.
   Music: a relaxed town loop and a cumbia battle loop, crossfaded at the loop point and between tracks. */
const A=window.HZAUDIO||{};
if(st.music==null)st.music=true;if(st.musicVol==null)st.musicVol=.5;
const ctx=()=>{try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();return actx}catch(e){return null}};
const BUF={},LOADING={};
function load(k){if(BUF[k]||LOADING[k]||!A[k])return LOADING[k];const c=ctx();if(!c)return null;
  LOADING[k]=fetch(A[k]).then(r=>r.arrayBuffer()).then(b=>c.decodeAudioData(b)).then(buf=>{BUF[k]=buf;return buf}).catch(()=>null);return LOADING[k]}
let sfxBus=null,musBus=null;
function buses(){const c=ctx();if(!c)return null;if(!sfxBus){sfxBus=c.createGain();sfxBus.gain.value=.55;sfxBus.connect(c.destination);musBus=c.createGain();musBus.gain.value=st.musicVol*.6;musBus.connect(c.destination)}return c}
function play(k,rate=1,vol=1){const c=buses();if(!c||!BUF[k])return false;if(c.state==="suspended")c.resume();const s=c.createBufferSource(),g=c.createGain();s.buffer=BUF[k];s.playbackRate.value=rate;g.gain.value=vol;s.connect(g);g.connect(sfxBus);s.start();return true}
const SAMPLED=["ok","no","hit","crit","win","rank","enc","cash"];
SAMPLED.forEach(k=>{const old=sfx[k];if(!old)return;
  sfx[k]=function(c){if(!st.sound)return;if(k==="no"){try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}}
    const rate=k==="ok"?1+Math.min(c||0,8)*.03:1;if(BUF[k]&&play(k,rate)){if(k==="win"||k==="rank")duck(2.2);return}load(k);return old.apply(this,arguments)}});
/* music */
let cur=null,curName=null,loopTimer=null;const XF=3;
function duck(sec){const c=actx;if(!c||!musBus)return;const t=c.currentTime,v=st.musicVol*.6;musBus.gain.cancelScheduledValues(t);musBus.gain.setValueAtTime(musBus.gain.value,t);musBus.gain.linearRampToValueAtTime(v*.25,t+.15);musBus.gain.setValueAtTime(v*.25,t+sec);musBus.gain.linearRampToValueAtTime(v,t+sec+.8)}
function startTrack(name,fadeIn){const c=buses();const buf=BUF[name];if(!c||!buf)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=buf;s.connect(g);g.connect(musBus);
  const t=c.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+fadeIn);s.start(t,.05);const node={s,g};
  clearTimeout(loopTimer);const len=Math.max(4,buf.duration-.05-XF);loopTimer=setTimeout(()=>{if(curName===name){const old=cur;startTrack(name,XF);fadeOut(old,XF)}},len*1000);cur=node;curName=name}
function fadeOut(node,sec){if(!node||!actx)return;const t=actx.currentTime;try{node.g.gain.cancelScheduledValues(t);node.g.gain.setValueAtTime(node.g.gain.value,t);node.g.gain.linearRampToValueAtTime(0,t+sec);node.s.stop(t+sec+.05)}catch(e){}}
function wantTrack(){if(!st.music||!st.sound||document.hidden)return null;return(typeof mode!=="undefined"&&mode==="battle")?"battle":"town"}
async function tickMusic(){const want=wantTrack();if(want===curName)return;
  if(!want){clearTimeout(loopTimer);fadeOut(cur,.6);cur=null;curName=null;return}
  const c=ctx();if(!c||c.state!=="running")return;await load(want);if(wantTrack()!==want||curName===want)return;
  const old=cur;startTrack(want,old?1.2:2);fadeOut(old,1.2)}
setInterval(tickMusic,400);
/* browsers start audio only after a tap or key; Electron on the Deck starts right away */
const wake=()=>{const c=ctx();if(c&&c.state==="suspended")c.resume();if(st.music){load("town");load("battle")}SAMPLED.forEach(load)};
["pointerdown","keydown"].forEach(ev=>addEventListener(ev,wake,{passive:true}));
document.addEventListener("visibilitychange",()=>{if(!actx)return;if(document.hidden)actx.suspend();else actx.resume()});
setTimeout(()=>{if(actx||st.sound)wake()},1500);

/* ---------- 6. Friends: painted portraits on the list and the friend page ---------- */
const portrait=(id,size,alt)=>{const k="p_"+id;if(!window.PIXART||!PIXART[k])return null;const img=new Image();img.src=PIXART[k];img.alt=alt||"";
  img.style.cssText=`width:${size}px;height:${size}px;object-fit:cover;object-position:top;image-rendering:pixelated;background:var(--panel2);border-radius:6px;flex:none`;return img};
if(typeof renderFriend==="function"){const _rf=renderFriend;renderFriend=function(){_rf.apply(this,arguments);const n=typeof frNow!=="undefined"&&frNow;const c=document.getElementById("frcv");
  const img=n&&c&&portrait(n.id,80,n.n);if(img)c.replaceWith(img)}}
if(typeof renderFriends==="function"){const _rfs=renderFriends;renderFriends=function(){_rfs.apply(this,arguments);
  view.querySelectorAll("[data-find]").forEach(b=>{const n=NPCS.find(x=>x.id===b.dataset.find);const row=b.closest(".item");const info=row&&row.firstElementChild;const img=n&&portrait(n.id,44,"");
    if(!img||!info)return;const wrap=document.createElement("div");wrap.style.cssText="display:flex;gap:10px;align-items:center;min-width:0";info.replaceWith(wrap);wrap.append(img,info)})}}

/* ---------- 7. Menu: This week button, Music settings ---------- */
const _menu=renderMenu;
renderMenu=function(){_menu.apply(this,arguments);const lb=document.getElementById("lockerBtn");
  if(lb){const now=Date.now(),mem=st.mem||{};const n=Object.keys(mem).filter(id=>IBY[id]&&mem[id].h>=7&&now-mem[id].t<7*DAY).length;
    lb.insertAdjacentHTML("beforebegin",`<button class="btn wide" id="weekBtn">This week: ${n} locked in</button>`);document.getElementById("weekBtn").onclick=()=>openScreen(renderWeek)}
  const snd=document.getElementById("snd");const item=snd&&snd.closest(".item");
  if(item){item.insertAdjacentHTML("afterend",`<div class="item"><div><span>Music</span><div class="small muted">Town and battle themes</div></div><div class="row"><button class="btn sm" id="musVol" aria-label="Music volume">${Math.round(st.musicVol*100)}%</button><button class="btn sm" id="musOn">${st.music?"On":"Off"}</button></div></div>`);
    document.getElementById("musVol").closest(".item").insertAdjacentHTML("afterend",`<div class="item"><div><span>Player look</span><div class="small muted">Painted: a hand-painted body in your uniform colors (pixel art style only). Classic: the original drawing with every outfit detail.</div></div><button class="btn sm" id="plArt">${st.playerArt==="classic"?"Classic":"Painted"}</button></div>`);
    document.getElementById("plArt").onclick=()=>{st.playerArt=st.playerArt==="classic"?"painted":"classic";save();renderMenu()};
    document.getElementById("musOn").onclick=()=>{st.music=!st.music;save();wake();renderMenu()};
    document.getElementById("musVol").onclick=()=>{const v=[.25,.5,.75,1];st.musicVol=v[(v.indexOf(st.musicVol)+1)%v.length];save();if(musBus&&actx)musBus.gain.setTargetAtTime(st.musicVol*.6,actx.currentTime,.05);renderMenu()}}};
})();

