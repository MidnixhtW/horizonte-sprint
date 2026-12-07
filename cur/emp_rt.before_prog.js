/* ===== Bigger map with zoom, the Empathik look, Emily and you, and Steam Deck without touch =====
   1. The map is drawn larger by default (15 tiles across instead of 21) and zooms in five steps:
      right stick up or down, + and - on the keyboard, or the Screen size buttons in the menu. Click the right stick to reset.
   2. Your figure (from the photo: short curls, mustache, black polo) is the default; Empathik (paper bag, red tee, prayer rope)
      is an alternate skin (your music persona) under Outfits and hats. Emily's sprite and portrait are redrawn from the photo.
   3. A photo of Emily and you on the menu and on the fridge at the family's house.
   4. Steam Deck: the typed-number answer gets an on-screen number pad the gold ring can reach, so nothing needs the touchscreen. */
(function(){
const PHOTO="__PHOTO__";
const RM=matchMedia("(prefers-reduced-motion: reduce)");
const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

/* ---------- 1. zoom ---------- */
const ZL=[21,18,15,13,11],ZN=["Far","Wide","Normal","Close","Closest"];
let zi=Math.max(0,Math.min(ZL.length-1,parseInt(lsGet("hz_zoom","2"),10)||0));
const _sz=sizeCanvas;
sizeCanvas=function(){_sz.apply(this,arguments);
  const stg=document.getElementById("stage");const w=stg&&stg.clientWidth;if(!w)return;
  const d=Math.min(2,window.devicePixelRatio||1),wide=document.body.classList.contains("deckwide");
  let vw,vh,tile;
  if(wide){const avail=Math.max(120,innerHeight-stg.getBoundingClientRect().top-10);tile=Math.min(Math.floor(w/ZL[zi]),Math.floor(avail/7));vw=Math.ceil(w/tile);vh=Math.max(1,Math.floor(avail/tile))}
  else{vw=Math.max(7,VW+[4,2,0,-2,-4][zi]);tile=Math.floor(w/vw);const h=Math.min(Math.floor(innerHeight*.62),tile*13);vh=Math.max(7,Math.floor(h/tile))}
  VW=vw;VH=vh;dpr=d;
  cv.style.height=(tile*VH)+"px";cv.width=Math.round(w*d);cv.height=Math.round(tile*VH*d);SC=(tile*d)/T;
  if(document.body.classList.contains("pixmode")){cv.width=Math.max(1,Math.round(cv.width/2));cv.height=Math.max(1,Math.round(cv.height/2));SC=SC/2}
  cx.imageSmoothingEnabled=false;
  if(wide&&document.scrollingElement)document.scrollingElement.scrollTop=0};
function setZoom(i,quiet){i=Math.max(0,Math.min(ZL.length-1,i));if(i===zi&&quiet)return;zi=i;lsSet("hz_zoom",String(zi));
  window.dispatchEvent(new Event("resize"));if(typeof mode!=="undefined"&&mode==="world")sizeCanvas();
  if(!quiet&&typeof toast==="function")toast("Map size: "+ZN[zi]+" ("+(zi+1)+"/"+ZL.length+")");
  const z=document.getElementById("zoomLbl");if(z)z.textContent=ZN[zi]}
window.HZZOOM={step:n=>setZoom(zi+n),reset:()=>setZoom(2),get:()=>zi};
document.addEventListener("keydown",e=>{if(typeof mode==="undefined"||mode!=="world")return;const t=e.target;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"))return;
  if(e.key==="+"||e.key==="="){e.preventDefault();setZoom(zi+1)}else if(e.key==="-"||e.key==="_"){e.preventDefault();setZoom(zi-1)}});

/* ---------- 2. your figure and Empathik, pixel sprites in the game's painted size ---------- */
const {PAL:SP,G:GR}=__GRIDS__;
LOOKS.me={n:"Tú (polo negro)",t:"uni",price:0,d:"You: short curls, mustache, black polo with white tipping."};
LOOKS.empathik={n:"Empathik",t:"uni",price:0,d:"Paper bag with eye holes, red tee with navy sleeves, prayer rope in hand."};
UNI.me={s:"#1c1e26",p:"#2a3040",d:"#ecebef"};UNI.empathik={s:"#b4432e",p:"#1C2536",d:"#7e2c20"};
if(st.look){["me","empathik"].forEach(k=>{if(!st.look.own.includes(k))st.look.own.push(k)});if(!st.meGiven){st.meGiven=1;st.look.uni="me";try{save()}catch(e){}}}
const SPR={};
function sprite(key){if(SPR[key])return SPR[key];const c=document.createElement("canvas");c.width=10;c.height=24;const g=c.getContext("2d");
  GR[key].forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch===".")return;g.fillStyle=SP[ch];g.fillRect(x,y,1,1)}));return SPR[key]=c}
function drawPix(base,px,py,s,dir,world){const c=cx,now=performance.now(),calm=RM.matches;
  const v=dir==="up"?"b":dir==="left"||dir==="right"?"r":"f",im=sprite(base+"_"+v);
  const moving=world&&typeof P!=="undefined"&&P.moving,bob=moving?Math.floor(now/140)%2:0;
  const w=Math.round(10*s),h=Math.round(24*s),x=Math.round(px+8*s-w/2),y=Math.round(py+15.5*s-h-bob*s*.6);
  c.save();
  c.fillStyle="rgba(10,14,30,.3)";c.beginPath();c.ellipse(px+8*s,py+15.3*s,4.2*s,1.3*s,0,0,Math.PI*2);c.fill();
  c.imageSmoothingEnabled=false;
  if(dir==="left"){c.translate(x+w,y);c.scale(-1,1);c.drawImage(im,0,0,w,h)}else c.drawImage(im,x,y,w,h);
  c.restore()}
const _dp=drawPlayer;
drawPlayer=function(px,py,s,dir,frame){const u=st.look&&st.look.uni;if(u!=="me"&&u!=="empathik")return _dp.apply(this,arguments);
  const world=cx===cv.getContext("2d")&&typeof mode!=="undefined"&&mode==="world";
  drawPix(u==="me"?"me":"ep",px,py,s,dir||"down",world)};
/* Emily: black hair in a low bun, red and white top with cream sleeves (her painted sprite and portrait are replaced in the file) */
if(typeof NLOOK!=="undefined")NLOOK.boone={s:"bun",h:"#121016",k:"#dcab88"};
const EMC=(NPCS.find(n=>n.id==="boone")||{}).c;
const _dpe=drawPerson;
drawPerson=function(px,py,s,shirt,dir,frame){if(!EMC||shirt!==EMC||cx!==cv.getContext("2d"))return _dpe.apply(this,arguments);
  const c=cx,im=sprite(dir==="up"?"em_b":"em_f"),w=Math.round(10*s),h=Math.round(24*s),x=Math.round(px+8*s-w/2),y=Math.round(py+15.5*s-h-(frame?s*.5:0));
  c.save();c.fillStyle="rgba(10,14,30,.3)";c.beginPath();c.ellipse(px+8*s,py+15.3*s,4.2*s,1.3*s,0,0,Math.PI*2);c.fill();c.imageSmoothingEnabled=false;
  if(dir==="left"){c.translate(x+w,y);c.scale(-1,1);c.drawImage(im,0,0,w,h)}else c.drawImage(im,x,y,w,h);c.restore()};

/* ---------- 3. Emily and you ---------- */
window.HZPHOTO=`<figure class="win" style="margin:0;display:flex;gap:14px;align-items:center"><img src="${PHOTO}" alt="Emily and you" style="width:120px;height:120px;object-fit:cover;border-radius:4px;border:5px solid #F3EAD8;box-shadow:0 3px 10px rgba(0,0,0,.45);transform:rotate(-2.5deg);flex:none">
 <figcaption class="stack" style="gap:3px"><div>En la nevera hay una foto de Emily y tú.</div><div class="small muted">On the fridge there's a photo of Emily and you.</div>
 <div style="margin-top:4px">Tachi la pegó con un imán de Cartagena.</div><div class="small muted">Tachi stuck it up with a Cartagena magnet.</div></figcaption></figure>`;
const _rm=renderMenu;
renderMenu=function(){_rm.apply(this,arguments);if(document.getElementById("usBox"))return;
  const anchor=document.getElementById("exploreBox")||document.getElementById("faithBox")||document.getElementById("lockerBtn");if(!anchor)return;
  anchor.insertAdjacentHTML("beforebegin",`<div class="win" id="usBox" style="display:flex;gap:14px;align-items:center">
   <div style="display:flex;gap:4px;flex:none"><img src="__PBOONE__" alt="Emily" style="width:64px;height:61px;image-rendering:pixelated"><img src="__PME__" alt="You" style="width:64px;height:61px;image-rendering:pixelated"></div>
   <div class="stack" style="gap:3px;flex:1"><b>Emily y tú</b><div class="small muted">Emily and you</div><div class="small">Cada respuesta te acerca a Cartagena.</div><div class="small muted">Every answer gets you closer to Cartagena.</div></div>
   <div class="stack" style="gap:4px;align-items:center;flex:none"><span class="lbl">Map size</span><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm" id="zOut" aria-label="Map smaller">−</button><span class="small" id="zoomLbl" style="min-width:58px;text-align:center">${ZN[zi]}</span><button class="btn sm" id="zIn" aria-label="Map bigger">+</button></div></div></div>`);
    document.getElementById("zOut").onclick=()=>setZoom(zi-1);document.getElementById("zIn").onclick=()=>setZoom(zi+1)};

/* ---------- 4. Steam Deck: number pad for typed-number answers ---------- */
function padFor(form){if(form.dataset.numpad)return;const inp=form.querySelector("#rci");if(!inp)return;form.dataset.numpad=1;
  const g=document.createElement("div");g.className="numpad";g.setAttribute("aria-label","Number pad");
  g.style.cssText="display:grid;grid-template-columns:repeat(4,1fr);gap:6px";
  ["7","8","9","⌫","4","5","6","0","1","2","3","."].forEach(k=>{const b=document.createElement("button");b.type="button";b.className="btn";b.textContent=k;
    b.setAttribute("aria-label",k==="⌫"?"Delete":"Type "+k);
    b.onclick=()=>{inp.value=k==="⌫"?inp.value.slice(0,-1):inp.value+k;inp.dispatchEvent(new Event("input",{bubbles:true}))};g.appendChild(b)});
  inp.insertAdjacentElement("afterend",g);inp.setAttribute("inputmode","none")}
const scan=()=>{const f=document.getElementById("rcf");if(f)padFor(f)};
new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan();

/* ---------- 5. Exit game, at the end of Settings ----------
   Press twice (no pop-up, so the controller can do it). In the Steam Deck app this closes the window and quits. */
const _rm2=renderMenu;
renderMenu=function(){_rm2.apply(this,arguments);
  const bk=document.getElementById("bkp");const item=bk&&bk.closest(".item");
  if(item&&!document.getElementById("exitBtn")){item.insertAdjacentHTML("afterend",`<div class="item"><div><span>Salir del juego</span><div class="small muted">Exit the game. Your progress is saved first.</div></div><button class="btn sm" id="exitBtn">Salir</button></div>`);
    let armed=0;document.getElementById("exitBtn").onclick=e=>{const b=e.currentTarget;
      if(Date.now()-armed>3000){armed=Date.now();b.textContent="Press again to quit";setTimeout(()=>{if(Date.now()-armed>=3000)b.textContent="Salir"},3100);return}
      try{save()}catch(_){}try{if(document.fullscreenElement)document.exitFullscreen()}catch(_){}
      window.close();setTimeout(()=>{b.textContent="Salir";if(typeof toast==="function")toast("Saved. Close this browser tab to finish exiting.")},500)}}
  fluencyPanel()};

/* ---------- 6. Logros de fluidez: Colombian achievements in place of the military-style ribbons ----------
   Each chapter boss still earns one; the badge is the Colombian tricolor with an emblem, and the name says what you can now do. */
const FLU={
 0:["¡Quiubo!","You can greet people and introduce yourself.","A1","hat"],
 9:["Tinto en mano","You can talk about your day in the present.","A1","cup"],
 1:["Bacano","You describe people and places with ser, estar and hay.","A1","sun"],
 5:["Me gusta la arepa","You say what you like and get gender right.","A2","arepa"],
 7:["¿Qué hubo ayer?","You tell what happened yesterday.","A2","wave"],
 8:["Cuando era pelao","You describe how things used to be.","A2","palm"],
 14:["Echar el cuento","You tell a whole story, start to finish.","B1","book"],
 15:["Ahorita vemos","You talk about plans and what you would do.","B1","boat"],
 17:["Ojalá","You wish, doubt and ask with the subjunctive.","B1","star"],
 18:["Sin enredos","Pronouns and por or para without the tangles.","B1","knot"],
 19:["De la familia","You hold your own at the family table.","B1","house"],
 20:["Sabor costeño","You follow champeta and vallenato lines.","B2","note"],
 22:["Con fe","You talk about faith with respect in Spanish.","B2","cross"],
 11:["Sólido","The core grammar holds under pressure.","B2","wall"],
 12:["Más costeño que el bollo","Colombian slang and the coast's accent.","B2","flag"],
 24:["Cartagenero de corazón","You sound like yourself in costeño Spanish.","C1","heart"]};
const EMB={
 hat:'<path d="M23 11h14M26 11c0-3 2-5 4-5s4 2 4 5" fill="none" stroke="#1b1726" stroke-width="1.4"/><path d="M27 8h6" stroke="#1b1726" stroke-width=".8"/>',
 cup:'<path d="M26 6h7v4a3.5 3.5 0 0 1-7 0z" fill="#6B3E1F"/><path d="M33 7h1.5a1.5 1.5 0 0 1 0 3H33" fill="none" stroke="#6B3E1F" stroke-width="1"/>',
 sun:'<circle cx="30" cy="9" r="3" fill="#F2A900"/><path d="M30 3v2M30 13v2M24 9h2M34 9h2M26 5l1.4 1.4M32.6 11.6L34 13M26 13l1.4-1.4M32.6 6.4L34 5" stroke="#F2A900" stroke-width="1"/>',
 arepa:'<ellipse cx="30" cy="9" rx="5" ry="3.6" fill="#E8C27A"/><path d="M27 8l1 1M31 7l1 1M29 11l1 1" stroke="#B88A3E" stroke-width=".9"/>',
 wave:'<path d="M24 10c2-3 4 3 6 0s4 3 6 0" fill="none" stroke="#1D6FB8" stroke-width="1.6"/>',
 palm:'<path d="M30 15V8" stroke="#6B4A2A" stroke-width="1.2"/><path d="M30 8c-3-2-5-1-6 1M30 8c3-2 5-1 6 1M30 8c-1-2-3-3-4-3M30 8c1-2 3-3 4-3" fill="none" stroke="#1E7B3A" stroke-width="1.2"/>',
 book:'<path d="M24.5 5.5h5v8h-5zM30.5 5.5h5v8h-5z" fill="#fff" stroke="#1b1726" stroke-width=".9"/>',
 boat:'<path d="M24 11h12l-2 3h-8z" fill="#B03A2E"/><path d="M30 4v7M30 4l4 6h-4" fill="#fff" stroke="#1b1726" stroke-width=".7"/>',
 star:'<path d="M30 3.5l1.7 3.6 3.9.5-2.9 2.7.7 3.9-3.4-1.9-3.4 1.9.7-3.9-2.9-2.7 3.9-.5z" fill="#F2A900"/>',
 knot:'<path d="M25 9c3-5 7 5 10 0M25 9c3 5 7-5 10 0" fill="none" stroke="#1D3E8C" stroke-width="1.4"/>',
 house:'<path d="M25 9l5-4 5 4v5h-10z" fill="#F7C59F" stroke="#1b1726" stroke-width=".8"/><path d="M29 14v-3h2v3" fill="#C0392B"/>',
 note:'<path d="M28 13V5l6-1v8" fill="none" stroke="#1b1726" stroke-width="1.2"/><circle cx="27" cy="13" r="1.6" fill="#1b1726"/><circle cx="33" cy="12" r="1.6" fill="#1b1726"/>',
 cross:'<path d="M30 3.5v11M26.5 7h7M27.5 11.5l5-1" stroke="#C9A227" stroke-width="1.4"/>',
 wall:'<path d="M24 14V8h2V6h2v2h4V6h2v2h2v6z" fill="#D9B98A" stroke="#1b1726" stroke-width=".7"/><path d="M29 14v-3h2v3" fill="#1b1726"/>',
 flag:'<path d="M25 5h10v2.5H25z" fill="#FCD116"/><path d="M25 7.5h10v1.8H25z" fill="#003893"/><path d="M25 9.3h10v1.8H25z" fill="#CE1126"/><path d="M25 5v9" stroke="#1b1726" stroke-width=".8"/>',
 heart:'<path d="M30 14s-5-3-5-6a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 3-5 6-5 6z" fill="#CE1126"/>'};
ribbonSVG=function(ch,w=60,h=18){const f=FLU[ch]||FLU[0];
  return `<svg width="${w}" height="${h}" viewBox="0 0 60 18" aria-hidden="true"><rect width="60" height="9" fill="#FCD116"/><rect y="9" width="60" height="4.5" fill="#003893"/><rect y="13.5" width="60" height="4.5" fill="#CE1126"/>
   <circle cx="30" cy="9" r="7.6" fill="#FFF8E7" stroke="#1b1726" stroke-width=".8"/>${EMB[f[3]]||""}</svg>`};
const LEVELS=[[0,"A1","Recién llegado","Just arrived"],[3,"A2","Ya te defiendes","You get by"],[6,"B1","Ya conversas","You hold a conversation"],[11,"B2","Hablas con soltura","You speak with ease"],[16,"C1","Como en casa","Like you're at home"]];
function fluencyPanel(){const h=[...view.querySelectorAll("h2")].find(e=>/^Medals \d+\/16$/.test(e.textContent.trim()));if(!h)return;const box=h.closest(".win");if(!box||box.dataset.flu)return;box.dataset.flu=1;
  const n=ribbons(),lv=[...LEVELS].reverse().find(l=>n>=l[0]),nx=LEVELS.find(l=>l[0]>n);
  box.innerHTML=`<div class="row" style="justify-content:space-between;align-items:baseline"><h2 class="pix" style="font-size:12px">Logros de fluidez ${n}/16</h2><span class="small muted">Fluency achievements</span></div>
   <div class="row" style="gap:10px;align-items:center"><span class="chip good">${lv[1]}</span><div><b>${lv[2]}</b><div class="small muted">${lv[3]}${nx?`. ${nx[0]-n} more to ${nx[1]}, ${esc(nx[3].toLowerCase())}.`:"."}</div></div></div>
   <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px">${ROUTE.map(c=>{const f=FLU[c]||FLU[0],on=chDone(c);
    return `<div tabindex="0" class="row" style="gap:8px;align-items:center;flex-wrap:nowrap;opacity:${on?1:.45}" aria-label="${esc(f[0])}, ${f[2]}, ${on?"earned":"locked"}. ${esc(f[1])}"><div style="flex:none;width:64px">${ribbonSVG(c,64,20)}</div>
     <div style="min-width:0"><div style="font-weight:700">${esc(f[0])} <span class="small muted">${f[2]}</span></div><div class="small muted">${on?esc(f[1]):"Beat "+esc(BOSS[c]||"the boss")+" in "+esc(CHN[c]||"this chapter")+"."}</div></div></div>`}).join("")}</div>`}

/* ---------- 7. Churches, priests and relics ----------
   Four churches in Cartagena: the Catedral (Catholic, Padre Andrés), Iglesia de San Pedro Claver (Catholic),
   the family's Parroquia maronita (Abuna Charbel) and a small Capilla ortodoxa San Jorge in Getsemaní (Padre Nectario; the chapel is
   made up for the game). Each priest is a short Spanish conversation; finish it well the first time and he gives you a relic.
   Relics are accessories: wear two at a time in the Relicario. Each one changes a rule of the game; none is random. */
const R=(who,say,en,ok,wrong,why)=>({who,say,en,ok,wrong,why});
const RELICS={
 komboskini:{n:"Cuerda de oración",en:"Prayer rope",d:"Every 3 right answers in a row restore 5 HP.",how:"A gift from Padre Nectario at the Capilla ortodoxa San Jorge."},
 rosario:{n:"Rosario",en:"Rosary",d:"Every 10 right answers give you a free Pista.",how:"A gift from Padre Andrés at the Catedral."},
 cedro:{n:"Cruz de cedro del Líbano",en:"Cedar of Lebanon cross",d:"+15% XP from everything you learn.",how:"A gift from Abuna Charbel at the Parroquia maronita."},
 carmen:{n:"Escapulario del Carmen",en:"Brown scapular",d:"Once per battle, your first wrong answer costs no HP.",price:250,shop:"ct_catedral"},
 claver:{n:"Medalla de San Pedro Claver",en:"Saint Peter Claver medal",d:"+$2 for every right answer.",price:200,shop:"ct_claver"},
 jorge:{n:"Ícono de San Jorge",en:"Icon of Saint George",d:"+20% strike damage and a wider critical zone.",price:350,shop:"ct_sanjorge"},
 vela:{n:"Vela de cera de abejas",en:"Beeswax candle",d:"+3 seconds on every boss timer.",price:150,shop:"ct_sanjorge"},
 charbel:{n:"Estampa de San Charbel",en:"Saint Charbel holy card",d:"After a miss, your next right answer pays +10 XP. Mistakes turn into progress.",price:180,shop:"ct_parroquia"}};
if(!st.relics)st.relics={own:[],on:[],cand:{},met:{}};
const RFX={cedro:{xp:.15},claver:{find:2},jorge:{atk:.2,crit:.03},vela:{time:3}};
const relicOn=k=>st.relics.on.includes(k);
const _fx=fx;fx=function(){const o=_fx.apply(this,arguments);st.relics.on.forEach(k=>{const f=RFX[k];if(f)Object.entries(f).forEach(([a,v])=>o[a]=(o[a]||0)+v)});return o};
const _ans=answer;
answer=function(k){const b=battle;let ok=null,pre=null;
  if(b&&b.phase==="q"){const q=b.queue[b.i];ok=k>=0&&!!(q&&q.opts&&q.opts[k]&&q.opts[k].ok);
    if(!ok&&relicOn("carmen")&&!b._carmen&&b.atk&&b.mode!=="medic"){b._carmen=1;pre=b.shield;b.shield=true;setTimeout(()=>toast("Escapulario del Carmen: that miss cost no HP."),300)}}
  const r=_ans.apply(this,arguments);
  if(ok===null||!b||b.mode==="medic")return r;
  if(ok){b._run=(b._run||0)+1;st.relics.rights=(st.relics.rights||0)+1;
    if(relicOn("komboskini")&&b._run%3===0&&st.hp<maxHP()){st.hp=Math.min(maxHP(),st.hp+5);setTimeout(()=>popText("+5 HP","var(--good)"),120)}
    if(relicOn("rosario")&&st.relics.rights%10===0){st.items.intel=(st.items.intel||0)+1;setTimeout(()=>toast("Rosario: ten right answers. +1 Pista."),200)}
    if(relicOn("charbel")&&b._missed){b._missed=0;gainXP(10);b.xp=(b.xp||0)+10;setTimeout(()=>popText("+10 XP","var(--gold)"),220)}}
  else{b._run=0;b._missed=1}
  try{save()}catch(_){}return r};

/* the priests' conversations */
const pr=(title,gift,rounds)=>({theme:"church",who:"",title,pick:rounds.length,ordered:true,rounds,done(r,n){gainXP(10*r);
  if(r>=n-1&&gift&&!st.relics.own.includes(gift)){st.relics.own.push(gift);if(st.relics.on.length<2)st.relics.on.push(gift);save();
    return "He gives you a "+RELICS[gift].n+" ("+RELICS[gift].en.toLowerCase()+"). It's in your Relicario and already on."}
  return r===n?"Muy bien. Go in peace.":"Good. Come back and talk again any day."}});
Object.assign(SCN,{
 p_andres:pr("Padre Andrés","rosario",[
  R("Padre Andrés","Buenas tardes, hijo. ¿En qué le puedo servir?","Good afternoon, son. How can I help you?","Buenas tardes, padre. ¿Me da la bendición?",[["Buenas tardes, padre. ¿Me das la bendición?","With a priest, stay with usted: ¿me da…?"],["Buenos tardes, padre. ¿Me da la bendición?","Tardes is feminine: buenas tardes."],["Buenas tardes, padre. ¿Me da el bendición?","Bendición is feminine: la bendición."]],"In Colombia people ask a priest, and their elders, for la bendición."),
  R("Padre Andrés","Con mucho gusto. Usted no es de aquí, ¿cierto?","Gladly. You're not from here, right?","No, padre. Soy ortodoxo, y la familia de mi novia es maronita.",[["No, padre. Estoy ortodoxo, y la familia de mi novia es maronita.","Who you are takes ser: soy ortodoxo."],["No, padre. Soy ortodoxo, y el familia de mi novia es maronita.","Familia is feminine: la familia."],["No, padre. Soy ortodoxo, y la familia de mi novia están maronita.","Identity takes ser, and familia is singular: es."]],"Ser for identity and belonging."),
  R("Padre Andrés","Bienvenido. San Pedro Claver sirvió aquí a los esclavizados durante cuarenta años.","Welcome. Saint Peter Claver served the enslaved here for forty years.","No lo sabía. Gracias por contarme su historia.",[["No lo supe. Gracias por contarme su historia.","Not knowing, as a state: sabía."],["No lo sabía. Gracias para contarme su historia.","Thanks for something: gracias por."],["No la sabía. Gracias por contarme su historia.","Lo stands for the fact: no lo sabía."]],"«No lo sabía» = I didn't know that.")]),
 p_claver:pr("Iglesia de San Pedro Claver",null,[
  R("La guía","Aquí están los restos de San Pedro Claver, bajo el altar.","Saint Peter Claver's remains are here, under the altar.","¿Puedo acercarme a rezar un momento?",[["¿Puedo acercar a rezar un momento?","Acercarse is reflexive: acercarme."],["¿Puedo acercarme para rezo un momento?","After a or para: the infinitive, rezar."],["¿Pude acercarme a rezar un momento?","Asking now: ¿puedo…?"]],"«¿Puedo + infinitive?» asks permission politely."),
  R("La guía","Claro que sí. Pase con calma, que aquí nadie tiene prisa.","Of course. Take your time, nobody's in a hurry here.","Muchas gracias. Es un lugar muy tranquilo.",[["Muchas gracias. Está un lugar muy tranquilo.","Saying what something is: es un lugar."],["Muchas gracias. Es una lugar muy tranquilo.","Lugar is masculine: un lugar."],["Muchas gracias. Es un lugar muy tranquila.","Lugar is masculine: tranquilo."]],"Ser + noun for what a place is.")]),
 p_charbel:pr("Abuna Charbel","cedro",[
  R("Abuna Charbel","¡Bienvenido! Tú eres el novio de Emily, ¿verdad? La familia habla mucho de ti.","Welcome! You're Emily's boyfriend, right? The family talks about you a lot.","Sí, abuna. Mucho gusto. Emily me ha contado mucho de usted.",[["Sí, abuna. Mucho gusto. Emily me ha contada mucho de usted.","With haber the participle stays -o: contado."],["Sí, abuna. Mucho gusto. Emily me ha contado mucho de tú.","After de: usted, or ti. Never tú."],["Sí, abuna. Mucha gusto. Emily me ha contado mucho de usted.","Gusto is masculine: mucho gusto."]],"Abuna, «our father», is how Maronites address their priest, even in Spanish."),
  R("Abuna Charbel","En la Qurbono rezamos algunas partes en siríaco, muy cerca de la lengua de Jesús.","In the Qurbono we pray some parts in Syriac, very close to the language Jesus spoke.","Me encantaría escuchar eso algún domingo.",[["Me encantaría escuchando eso algún domingo.","After encantaría: the infinitive, escuchar."],["Me encantaría escuchar eso algún domingos.","Algún is singular: algún domingo."],["Me encantara escuchar eso algún domingo.","I'd love: encantaría."]],"«Me encantaría + infinitive» = I'd love to."),
  R("Abuna Charbel","Respetamos tu camino ortodoxo. En esta casa siempre eres bienvenido.","We respect your Orthodox path. In this house you're always welcome.","Gracias, abuna. Eso significa mucho para mí.",[["Gracias, abuna. Eso significa mucho por mí.","For me: para mí."],["Gracias, abuna. Eso significa mucho para mi.","As a pronoun, mí takes the accent."],["Gracias, abuna. Eso significan mucho para mí.","Eso is singular: significa."]],"«Para mí», with the accent, is «for me».")]),
 p_nectario:pr("Padre Nectario","komboskini",[
  R("Padre Nectario","¡Gloria a Dios! Bienvenido a San Jorge. ¿Habla español, hermano?","Glory to God! Welcome to Saint George. Do you speak Spanish, brother?","Sí, padre, un poco. Estoy aprendiendo por mi novia y su familia.",[["Sí, padre, un poco. Soy aprendiendo por mi novia y su familia.","In progress takes estar: estoy aprendiendo."],["Sí, padre, una poca. Estoy aprendiendo por mi novia y su familia.","A little: un poco."],["Sí, padre, un poco. Estoy aprendo por mi novia y su familia.","Estar + gerund: aprendiendo."]],"Estoy aprendiendo = I'm learning, right now."),
  R("Padre Nectario","En Pascha decimos: «¡Cristo ha resucitado!». ¿Y qué se responde?","At Pascha we say: «Christ is risen!». And what's the reply?","¡En verdad ha resucitado!",[["¡En verdad ha resucitada!","Cristo is masculine: resucitado."],["¡En verdad he resucitado!","He means I have. Christ has: ha."],["¡En verdad a resucitado!","Ha, from haber, keeps its h."]],"The Paschal greeting and its answer, the same in every Orthodox church."),
  R("Padre Nectario","Antes de irte, ¿quieres que bendiga una cuerda de oración para ti?","Before you go, would you like me to bless a prayer rope for you?","Sí, padre, se lo agradezco mucho.",[["Sí, padre, se la agradezco mucho.","Lo stands for the favor: se lo agradezco."],["Sí, padre, te lo agradezco mucho.","With a priest, usted: se lo agradezco."],["Sí, padre, se lo agradesco mucho.","It's spelled agradezco."]],"«Se lo agradezco» = I really appreciate it, said formally.")])});

/* the church screens */
const CH={
 ct_catedral:{trad:"Católica",es:"La catedral de Cartagena, con más de cuatrocientos años.",en:"Cartagena's cathedral, more than four hundred years old.",priest:["p_andres","Hablar con el Padre Andrés","Talk with Padre Andrés"],extra:[["lt_catedral","Hablar con la guía","Talk with the guide"]]},
 ct_claver:{trad:"Católica",es:"Aquí descansa San Pedro Claver, que sirvió a los esclavizados del puerto.",en:"Saint Peter Claver rests here; he served the enslaved people of the port.",priest:["p_claver","Hablar con la guía","Talk with the guide"]},
 ct_parroquia:{trad:"Maronita",es:"La parroquia de la familia. Emily creció aquí.",en:"The family's parish. Emily grew up here.",priest:["p_charbel","Hablar con Abuna Charbel","Talk with Abuna Charbel"],extra:[["f_qurbono","Ir a la Qurbono","Go to the Qurbono"]]},
 ct_sanjorge:{trad:"Ortodoxa",es:"Una capilla pequeña con íconos y olor a incienso.",en:"A small chapel with icons and the smell of incense.",priest:["p_nectario","Hablar con el Padre Nectario","Talk with Padre Nectario"]}};
function renderChurch(b){const c=CH[b.id],d=new Date().toDateString(),lit=st.relics.cand[b.id]===d,shop=Object.entries(RELICS).filter(([,r])=>r.shop===b.id);
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${esc(b.n)}</h1>${backBtn("Leave")}</div>
   <div class="win stack" style="gap:3px"><span class="chip">${c.trad}</span><div>${esc(c.es)}</div><div class="small muted">${esc(c.en)}</div></div>
   <div class="win stack" style="gap:6px">${[c.priest,...(c.extra||[])].map(([k,es,en])=>`<button class="btn wide" data-cs="${k}">${es}<div class="small muted">${en}</div></button>`).join("")}
    <button class="btn wide" id="candle" ${lit?"disabled":""}>${lit?"Tu vela sigue encendida":"Encender una vela"}<div class="small muted">${lit?"Your candle is still burning. Come back tomorrow.":"Light a candle: rest and recover all your HP, once a day here."}</div></button></div>
   ${shop.length?`<div class="win stack" style="gap:6px"><div class="lbl">Tienda de la iglesia</div>${shop.map(([k,r])=>`<div class="item"><div><b>${esc(r.n)}</b> <span class="small muted">${esc(r.en)}</span><div class="small">${esc(r.d)}</div></div>${st.relics.own.includes(k)?`<span class="chip good">Yours</span>`:`<button class="btn sm gold" data-buy="${k}" ${st.cash>=r.price?"":"disabled"}>$${r.price}</button>`}</div>`).join("")}</div>`:""}
   <button class="btn wide" id="relBtn">Relicario (${st.relics.own.length})</button></div>`;
  wireBack();view.querySelectorAll("[data-cs]").forEach(x=>x.onclick=()=>startScene(x.dataset.cs));
  document.getElementById("candle").onclick=()=>{st.relics.cand[b.id]=d;st.hp=maxHP();save();toast("Encendiste una vela. You lit a candle. HP restored.");renderChurch(b)};
  view.querySelectorAll("[data-buy]").forEach(x=>x.onclick=()=>{const k=x.dataset.buy,r=RELICS[k];if(st.cash<r.price)return;st.cash-=r.price;st.relics.own.push(k);if(st.relics.on.length<2)st.relics.on.push(k);save();toast(r.n+" is yours."+(relicOn(k)?" It's on.":" Wear it in the Relicario."));renderChurch(b)});
  document.getElementById("relBtn").onclick=()=>openScreen(renderRelics)}
function renderRelics(){view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Relicario</h1>${backBtn("Back")}</div>
   <div class="small muted">Wear up to two. Each one changes a rule of the game while you wear it.</div>
   <div class="win stack" style="gap:0">${Object.entries(RELICS).map(([k,r])=>{const own=st.relics.own.includes(k),on=relicOn(k);
    return `<div class="item"><div style="min-width:0"><b>${esc(r.n)}</b> <span class="small muted">${esc(r.en)}</span><div class="small">${esc(r.d)}</div>${own?"":`<div class="small muted">${esc(r.how||("Sold at "+((BUILD.find(x=>x.id===r.shop)||{}).n||"a church")+", $"+r.price+"."))}</div>`}</div>
     ${own?`<button class="btn sm ${on?"":"gold"}" data-wear="${k}">${on?"Take off":"Wear"}</button>`:`<span class="chip">Locked</span>`}</div>`}).join("")}</div></div>`;
  wireBack();view.querySelectorAll("[data-wear]").forEach(x=>x.onclick=()=>{const k=x.dataset.wear,o=st.relics.on;
    if(o.includes(k))o.splice(o.indexOf(k),1);else{if(o.length>=2){toast("You can wear two. Take one off first.");return}o.push(k)}save();renderRelics()})}
window.renderRelics=renderRelics;
CH.ct_catedral&&BUILD.forEach(b=>{if(CH[b.id])b.church=1});
const _eb2=enterBuilding;
enterBuilding=function(b){if(!b||!CH[b.id])return _eb2.apply(this,arguments);const sc=b.scene;b.scene=null;try{_eb2.apply(this,arguments)}finally{b.scene=sc}openScreen(()=>renderChurch(b))};
const _rm3=renderMenu;
renderMenu=function(){_rm3.apply(this,arguments);const u=document.getElementById("usBox");if(!u||document.getElementById("relMenu"))return;
  u.insertAdjacentHTML("afterend",`<button class="btn wide" id="relMenu">Relicario: ${st.relics.on.length?st.relics.on.map(k=>esc(RELICS[k].n)).join(" + "):"nothing worn"}<div class="small muted">Relics from Cartagena's churches. Each one changes a rule of the game.</div></button>`);
  document.getElementById("relMenu").onclick=()=>openScreen(renderRelics)};

/* ---------- 8. Status menu section bar: LB and RB jump between sections, so the long menu needs no manual scrolling ---------- */
const SECS=[["Inicio",null],["Cartagena","#exploreBox"],["Logros",/^Logros/],["Monedas",/^Challenge coins/],["Insignias",/^Decorations/],["Mochila",/^Rucksack/],["Misiones",/^Quest log/],["Ajustes",/^Settings/]];
function sectionBar(){if(document.getElementById("secBar")||!document.getElementById("usBox"))return;
  const hs=[...view.querySelectorAll("h2")];
  const items=SECS.map(([t,m])=>{let el=null;if(m===null)el=view.firstElementChild;else if(typeof m==="string")el=view.querySelector(m);else{const h=hs.find(x=>m.test(x.textContent.trim()));el=h&&(h.closest(".win")||h)}return el?[t,el]:null}).filter(Boolean);
  if(items.length<3)return;items.sort((a,b)=>a[1]===view.firstElementChild?-1:b[1]===view.firstElementChild?1:(a[1].compareDocumentPosition(b[1])&4?-1:1));items.forEach(([,el],i)=>{if(!el.id)el.id="hzsec"+i});
  const bar=document.createElement("div");bar.id="secBar";bar.setAttribute("role","tablist");bar.setAttribute("aria-label","Menu sections");
  bar.style.cssText="position:sticky;top:0;z-index:30;display:flex;gap:6px;flex-wrap:wrap;padding:6px 0 8px;background:var(--bg,#0B1020)";
  bar.innerHTML=items.map(([t,el],i)=>`<button class="btn sm" role="tab" aria-selected="${i===0}" data-sec="${el.id}">${t}</button>`).join("")+`<span class="small muted" style="align-self:center">LB / RB</span>`;
  const head=view.firstElementChild;head.insertAdjacentElement(head&&head.classList.contains("row")?"afterend":"beforebegin",bar);
  bar.querySelectorAll("[data-sec]").forEach(x=>x.onclick=()=>{bar.querySelectorAll("[data-sec]").forEach(y=>y.setAttribute("aria-selected",String(y===x)));
    const t=document.getElementById(x.dataset.sec);const sc=document.scrollingElement;if(!t||x===bar.querySelector("[data-sec]")){sc.scrollTop=0;return}
    sc.scrollTop+=t.getBoundingClientRect().top-bar.getBoundingClientRect().height-12})}
const _rm4=renderMenu;renderMenu=function(){_rm4.apply(this,arguments);try{sectionBar()}catch(e){console.warn(e)}};
})();
