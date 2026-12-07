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
  const d=Math.min(2,window.devicePixelRatio||1),wide=document.body.classList.contains("deckwide")||document.body.classList.contains("nopad");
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
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),tohex=a=>"#"+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("");
const tint=(h,f)=>{if(!h||h[0]!=="#"||h.length<7)return h;const c=hx(h);return tohex(c.map(v=>f>0?v+(255-v)*f:v*(1+f)))};
/* hats as pixels on your 10-wide head; negative rows sit above the head */
const HCAT=k=>!k||k==="none"?null:/crown/.test(k)?"crown":/beret/.test(k)?"beret":/beanie|ushanka/.test(k)?"beanie":/boonie|cowboy|pirate/.test(k)?"brim":/helmet|kevlar|lid|firehat|viking/.test(k)?"helmet":/tophat|chefhat|wizard|santa|party|wedge/.test(k)?"tall":/headset|gamerset/.test(k)?"phones":/goggles|nvg/.test(k)?"goggles":["halo","horns","antlers","mohawk","bandana","pumpkin"].includes(k)?k:"cap";
const HCOL={patrol:"#3D4A2F",ball:"#1D3E8C",beret:"#7A1F2B",crown:"#E8B923",goldberet:"#C9A227",helmet:"#1A1A1A",wheel:"#1D3E8C",wedge:"#F4F1E8",boonie:"#8C7652",beanie:"#3A4A5A",headset:"#2a2a2a",firehat:"#C8102E",santa:"#C8102E",viking:"#9AA3B5",redcap:"#C8102E",blackcap:"#1A1A1A",sqcap:"#FCD116",pjberet:"#6B1F2B",tacpberet:"#1A1A1A",sfberet:"#1D4F9C",cctberet:"#B22234",srberet:"#7A8294",wheelw:"#F4F1E8",wheelg:"#1D3E8C",kevlar:"#3A3A3A",desertlid:"#E8C547",pilotlid:"#2E6FB0",goldlid:"#C9A227",redbeanie:"#C8102E",bluebeanie:"#1D4F9C",tanboonie:"#E8DCC0",woodboonie:"#C9B58A",cowboy:"#8B5A2B",tophat:"#151515",chefhat:"#F4F4F4",bandana:"#C8102E",goggles:"#2E8B9A",gamerset:"#00C2FF",mohawk:"#E02424",party:"#F472B6",halo:"#FFE066",horns:"#C8102E",wizard:"#5B3A8C",antlers:"#8B5A2B",pumpkin:"#F28C28",pcrown:"#D7DCE3",nvg:"#22C55E",piratehat:"#1A1A1A",ushanka:"#6B4A2A"};
function hatPix(k){const cat=HCAT(k);if(!cat)return[];const c=HCOL[k]||"#3D4A2F",d=tint(c,-.3),l=tint(c,.35),K=SP.K,o=[];const P=(x,y,col)=>o.push([x,y,col]);const row=(y,a,b,col)=>{for(let x=a;x<=b;x++)P(x,y,col)};
  switch(cat){
   case"cap":row(-1,2,7,K);row(0,1,8,c);row(1,1,8,c);P(3,0,l);row(2,1,8,d);row(3,0,9,d);break;
   case"beret":P(5,-2,K);row(-1,2,8,K);row(0,1,9,c);row(1,1,8,c);P(3,0,l);row(2,1,8,d);break;
   case"beanie":row(-2,3,6,K);row(-1,2,7,c);row(0,1,8,c);row(1,1,8,c);row(2,1,8,l);row(3,1,8,l);if(k==="ushanka"){P(0,3,c);P(0,4,c);P(9,3,c);P(9,4,c)}break;
   case"brim":row(-2,3,6,K);row(-1,2,7,c);row(0,2,7,c);row(1,2,7,c);row(2,2,7,k==="tanboonie"?"#1b1726":d);row(3,0,9,c);break;
   case"helmet":row(-2,3,6,K);row(-1,2,7,c);row(0,1,8,c);row(1,1,8,c);row(2,1,8,c);P(3,0,l);P(3,1,l);row(3,1,8,d);if(k==="viking"){P(0,-2,"#F2EAD3");P(0,-1,"#F2EAD3");P(9,-2,"#F2EAD3");P(9,-1,"#F2EAD3")}break;
   case"tall":row(-4,3,6,K);for(let y=-3;y<=1;y++)row(y,2,7,c);row(2,1,8,k==="santa"||k==="chefhat"?"#F4F4F4":d);if(k==="santa")P(7,-4,"#F4F4F4");if(k==="wizard")P(4,-1,"#FFE066");if(k==="party")P(5,-4,"#FFE066");break;
   case"crown":P(2,-2,c);P(4,-2,c);P(5,-2,c);P(7,-2,c);row(-1,2,7,c);row(0,2,7,d);P(4,-1,"#C8102E");break;
   case"phones":row(-1,2,7,c);P(1,0,c);P(8,0,c);for(let y=3;y<=5;y++){P(0,y,c);P(9,y,c)}break;
   case"goggles":row(5,1,8,d);P(2,5,l);P(3,5,l);P(6,5,l);P(7,5,l);break;
   case"halo":row(-3,2,7,c);P(1,-2,c);P(8,-2,c);break;
   case"horns":P(2,-2,c);P(2,-1,c);P(7,-2,c);P(7,-1,c);break;
   case"antlers":[[2,-4],[1,-3],[2,-3],[2,-2],[2,-1],[7,-4],[8,-3],[7,-3],[7,-2],[7,-1]].forEach(([x,y])=>P(x,y,c));break;
   case"mohawk":for(let y=-3;y<=1;y++){P(4,y,c);P(5,y,c)}break;
   case"bandana":row(1,1,8,c);row(2,1,8,d);P(9,2,c);break;
   case"pumpkin":for(let y=0;y<=8;y++)row(y,1,8,c);P(5,-1,"#3a6b2a");P(3,5,K);P(6,5,K);row(7,3,6,K);break}
  return o}
/* every outfit recolors your own figure; Empathik is its own figure */
function sprite(key,uni,hat){const id=key+"|"+(uni||"")+"|"+(hat||"");if(SPR[id])return SPR[id];const c=document.createElement("canvas");c.width=10;c.height=28;const g=c.getContext("2d");
  let map={};if(uni&&key.startsWith("me_")){const u=UNI[uni]||UNI.me;map={p:u.s,P:tint(u.s,.18),w:u.d,l:u.d,n:u.p,N:tint(u.p,-.25)}}
  GR[key].forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch===".")return;g.fillStyle=map[ch]||SP[ch];g.fillRect(x,y+4,1,1)}));
  if(hat&&key.startsWith("me_"))hatPix(hat).forEach(([x,y,col])=>{if(x<0||x>9||y<-4)return;g.fillStyle=col;g.fillRect(x,y+4,1,1)});
  return SPR[id]=c}
function drawPix(base,px,py,s,dir,world,uni,hat){const c=cx,now=performance.now();
  const v=dir==="up"?"b":dir==="left"||dir==="right"?"r":"f",im=sprite(base+"_"+v,uni,hat);
  const moving=world&&typeof P!=="undefined"&&P.moving,bob=moving?Math.floor(now/140)%2:0;
  const w=Math.round(10*s),h=Math.round(28*s),x=Math.round(px+8*s-w/2),y=Math.round(py+15.5*s-h-bob*s*.6);
  c.save();
  c.fillStyle="rgba(10,14,30,.3)";c.beginPath();c.ellipse(px+8*s,py+15.3*s,4.2*s,1.3*s,0,0,Math.PI*2);c.fill();
  c.imageSmoothingEnabled=false;
  if(dir==="left"){c.translate(x+w,y);c.scale(-1,1);c.drawImage(im,0,0,w,h)}else c.drawImage(im,x,y,w,h);
  c.restore()}
const _dp=drawPlayer;
drawPlayer=function(px,py,s,dir,frame){const u=(st.look&&st.look.uni)||"me",hat=st.look&&st.look.hat;
  const world=cx===cv.getContext("2d")&&typeof mode!=="undefined"&&mode==="world";
  if(cx!==cv.getContext("2d")&&cx.canvas){if(cx.canvas.id==="heroCv"&&!cx.canvas.dataset.tall){const c0=cx.canvas;c0.dataset.tall=1;c0.width=40;c0.height=112;c0.style.width="64px";c0.style.height="180px";c0.style.imageRendering="pixelated";cx.imageSmoothingEnabled=false}const C=cx.canvas,ep=u==="empathik",im=sprite(ep?"ep_f":"me_f",ep?null:(UNI[u]?u:"me"),ep?null:hat);const sc=Math.max(1,Math.min(C.height*.94/28,C.width*.9/10));const w=Math.round(10*sc),h=Math.round(28*sc),x=Math.round((C.width-w)/2),y=Math.round(C.height-h-sc*.4);
    cx.save();cx.fillStyle="rgba(10,14,30,.28)";cx.beginPath();cx.ellipse(C.width/2,C.height-sc*.9,w*.42,sc*1.1,0,0,Math.PI*2);cx.fill();cx.imageSmoothingEnabled=false;cx.drawImage(im,x,y,w,h);cx.restore();return}
  if(u==="empathik")return drawPix("ep",px,py,s,dir||"down",world,null,null);
  drawPix("me",px,py,s,dir||"down",world,UNI[u]?u:"me",hat)};
/* shop and locker previews: your figure in that outfit or cap, at its real proportions */
function lookPreviews(){view.querySelectorAll("canvas[data-look]").forEach(c=>{const k=c.dataset.look,L=LOOKS[k];if(!L)return;
  const uni=L.t==="uni"?k:(st.look.uni||"me"),hat=L.t==="hat"?k:st.look.hat,ep=uni==="empathik";
  c.width=72;c.height=72;const g=c.getContext("2d");g.clearRect(0,0,72,72);g.imageSmoothingEnabled=false;
  const im=sprite(ep?"ep_f":"me_f",ep?null:uni,ep?null:hat),sc=2.5,w=10*sc,h=28*sc;g.drawImage(im,Math.round((72-w)/2),72-h,w,h)})}
if(typeof shopPreviews==="function"){const _sp=shopPreviews;shopPreviews=function(){_sp.apply(this,arguments);try{lookPreviews()}catch(e){}}}
new MutationObserver(()=>{if(view.querySelector("canvas[data-look]"))requestAnimationFrame(()=>{try{lookPreviews()}catch(e){}})}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});
/* Emily: black hair in a low bun, red and white top with cream sleeves (her painted sprite and portrait are replaced in the file) */
if(typeof NLOOK!=="undefined")NLOOK.boone={s:"bun",h:"#121016",k:"#dcab88"};
const EMC=(NPCS.find(n=>n.id==="boone")||{}).c;
const _dpe=drawPerson;
drawPerson=function(px,py,s,shirt,dir,frame){if(!EMC||shirt!==EMC||cx!==cv.getContext("2d"))return _dpe.apply(this,arguments);
  const c=cx,im=sprite(dir==="up"?"em_b":"em_f"),w=Math.round(10*s),h=Math.round(28*s),x=Math.round(px+8*s-w/2),y=Math.round(py+15.5*s-h-(frame?s*.5:0));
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
  const n=ribbons(),fli=window.HZFL?HZFL():1,lv=LEVELS[fli-1],nx=LEVELS[fli]||null;
  box.innerHTML=`<div class="row" style="justify-content:space-between;align-items:baseline"><h2 class="pix" style="font-size:12px">Logros de fluidez ${n}/16</h2><span class="small muted">Fluency achievements</span></div>
   <div class="row" style="gap:10px;align-items:center"><span class="chip good">${lv[1]}</span><div><b>${lv[2]}</b><div class="small muted">${lv[3]}${nx?`. Next: ${nx[1]}, ${esc(nx[3].toLowerCase())}.`:"."}</div></div></div>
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
function sectionBar(){if(document.getElementById("secBar")||!document.getElementById("usBox"))return;if(window.HZGATE)HZGATE();
  const hs=[...view.querySelectorAll("h2")];
  const items=SECS.map(([t,m])=>{let el=null;if(m===null)el=view.firstElementChild;else if(typeof m==="string")el=view.querySelector(m);else{const h=hs.find(x=>m.test(x.textContent.trim()));el=h&&(h.closest(".win")||h)}return el?[t,el]:null}).filter(Boolean);
  const vis_=items.filter(([,el])=>el===view.firstElementChild||el.offsetParent!==null);items.length=0;items.push(...vis_);if(items.length<3)return;items.sort((a,b)=>a[1]===view.firstElementChild?-1:b[1]===view.firstElementChild?1:(a[1].compareDocumentPosition(b[1])&4?-1:1));items.forEach(([,el],i)=>{if(!el.id)el.id="hzsec"+i});
  const bar=document.createElement("div");bar.id="secBar";bar.setAttribute("role","tablist");bar.setAttribute("aria-label","Menu sections");
  bar.style.cssText="position:sticky;top:0;z-index:30;display:flex;gap:6px;flex-wrap:wrap;padding:6px 0 8px;background:var(--bg,#0B1020)";
  bar.innerHTML=items.map(([t,el],i)=>`<button class="btn sm" role="tab" aria-selected="${i===0}" data-sec="${el.id}">${t}</button>`).join("")+`<span class="small muted" style="align-self:center">LB / RB</span>`;
  const head=view.firstElementChild;head.insertAdjacentElement(head&&head.classList.contains("row")?"afterend":"beforebegin",bar);
  bar.querySelectorAll("[data-sec]").forEach(x=>x.onclick=()=>{bar.querySelectorAll("[data-sec]").forEach(y=>y.setAttribute("aria-selected",String(y===x)));
    const t=document.getElementById(x.dataset.sec);const sc=document.scrollingElement;if(!t||x===bar.querySelector("[data-sec]")){sc.scrollTop=0;return}
    sc.scrollTop+=t.getBoundingClientRect().top-bar.getBoundingClientRect().height-12})}
const _rm4=renderMenu;renderMenu=function(){_rm4.apply(this,arguments);try{sectionBar()}catch(e){console.warn(e)}};

/* ---------- 9. Progression engine ----------
   A short adaptive placement test finds your level (A1 to C1). The city, the chapters and the side systems open one level at a time,
   and people teach you a scene's key phrases the first time you meet them. You move up a level by beating most of the bosses at your level. */
const LVN=["","A1","A2","B1","B2","C1"],LVES=["","Primeros pasos","Ya te defiendes","Ya conversas","Hablas con soltura","Como en casa"],LVEN=["","First steps","You get by","You hold a conversation","You speak with ease","Like you're at home"];
const CHLV={0:1,9:1,1:1,5:1,7:2,8:2,18:2,19:2,22:2,13:3,14:3,15:3,17:3,12:3,11:4,20:4,24:5};
const NEED={1:3,2:4,3:4,4:2};   /* bosses at your level that move you up */
const BLV={bmt:1,heritage:1,mpf:1,hq:1,pme:2,eoc:2,fin:3,sq:4,gym:2,clinic:1,lib:2,orderly:2,bx:2,lounge:3,board:3,drill:3,studio:3,brief:3,comm:3,chapel:3,spire:4,desk:4,motor:4,hangar:4,bunker:4,
 ct_casa:1,ct_kiosco:1,ct_torre:1,ct_sdomingo:1,ct_catedral:1,ct_bovedas:2,ct_bazurto:2,ct_trinidad:2,ct_muelle:2,ct_parroquia:2,ct_claver:2,ct_sanjorge:2,ct_castillo:3,ct_popa:3};
if(!st.prog)st.prog={placed:0,asked:0,taught:{},seen:1};
function bossesAt(l){return Object.keys(CHLV).filter(c=>CHLV[c]===l&&chDone(+c)).length}
function curFL(){let fl=1;while(fl<5&&bossesAt(fl)>=NEED[fl])fl++;return Math.max(fl,st.prog.placed||0)}
window.HZFL=curFL;
const EARLY=["12B","12C","12K","18C","19D","24D"];
let chOpen=ch=>(CHLV[ch]||1)<=curFL();
const bLevel=b=>{if(!b)return 1;if(BLV[b.id])return BLV[b.id];const cs=(b.chs||[]).map(c=>CHLV[c]||1);return cs.length?Math.min(...cs):1};
window.bOpen=b=>bLevel(b)<=curFL();
const lockMsg=l=>`Se abre en ${LVN[l]}. Opens at ${LVN[l]}. You're ${LVN[curFL()]}: keep going with what's open now and this one comes to you.`;
const _ebP=enterBuilding;
enterBuilding=function(b){if(b&&!window.bOpen(b)){dialog([{who:b.n,t:lockMsg(bLevel(b))}]);return}return _ebP.apply(this,arguments)};
const _dbP=drawBuilding;
drawBuilding=function(b,ox,oy,s){_dbP.apply(this,arguments);if(window.bOpen(b))return;try{const px=(b.x*T-ox)*s,py=(b.y*T-oy)*s,W=b.w*T*s,H=b.h*T*s;cx.save();cx.fillStyle="rgba(12,15,23,.55)";cx.fillRect(px,py,W,H);
  const fs=Math.max(8,Math.round(5.5*s));cx.font=`${fs}px "Press Start 2P", monospace`;cx.textAlign="center";cx.textBaseline="middle";cx.fillStyle="#FCD116";cx.fillText("🔒 "+LVN[bLevel(b)],px+W/2,py+H/2);cx.restore()}catch(e){}};
if(typeof openBrief==="function"){const _ob=openBrief;openBrief=function(lid){const ch=LBY[lid]&&LBY[lid].ch;if(ch!=null&&!chOpen(ch)&&!EARLY.includes(lid)){toast(lockMsg(CHLV[ch]));return}return _ob.apply(this,arguments)}}
if(typeof startBoss==="function"){const _sb=startBoss;startBoss=function(ch){if(!chOpen(ch)){toast(lockMsg(CHLV[ch]));return}return _sb.apply(this,arguments)}}
/* lock lessons and bosses above your level inside a building */
function lockLessons(){view.querySelectorAll("[data-l],[data-boss]").forEach(x=>{const ch=x.dataset.boss!=null?+x.dataset.boss:(LBY[x.dataset.l]||{}).ch;if(ch==null||chOpen(ch)||x.dataset.lk||(x.dataset.l&&EARLY.includes(x.dataset.l)))return;
  x.dataset.lk=1;x.disabled=true;x.style.opacity=".45";x.insertAdjacentHTML("beforeend",`<span class="chip" style="margin-left:6px">🔒 ${LVN[CHLV[ch]]}</span>`)})}
new MutationObserver(()=>{try{lockLessons()}catch(e){}}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});

/* side systems open with your level */
const GATE={Mochila:2,Monedas:3,Insignias:3,Misiones:3};
const BTN_LV={relMenu:2,frBtn:2,sitBtn:2,domBtn:3,dexBtn:3,passBtn:3,secBtn:3};
window.HZGATE=function(){const fl=curFL();
  Object.entries(BTN_LV).forEach(([id,l])=>{const e=document.getElementById(id);if(e&&l>fl){const box=e.closest(".item")||e;box.style.display="none"}});
  const heads={Mochila:/^Rucksack/,Monedas:/^Challenge coins/,Insignias:/^Decorations/,Misiones:/^Quest log/};
  view.querySelectorAll("h2").forEach(h=>{const k=Object.keys(heads).find(k=>heads[k].test(h.textContent.trim()));if(k&&GATE[k]>fl){const w=h.closest(".win");if(w)w.style.display="none"}})};
const OPENS_AT=l=>BUILD.filter(b=>bLevel(b)===l).map(b=>b.n).slice(0,8);

/* the placement test: three questions per level, move up on two right, stop at the first level you don't pass */
const PT={on:false};
function ptPick(l,n){const chs=Object.keys(CHLV).filter(c=>CHLV[c]===l).map(Number);const pool=ITEMS.filter(it=>it.kind==="m"&&chs.includes(it.ch)&&it.a&&it.wrong&&it.wrong.length>=3);
  const out=[];const used=new Set();while(out.length<n&&used.size<pool.length){const it=pool[Math.floor(Math.random()*pool.length)];if(used.has(it.id))continue;used.add(it.id);out.push(it)}return out}
function startPlacement(){Object.assign(PT,{on:true,band:1,qs:ptPick(1,3),i:0,right:0,passed:0,total:0});openScreen(renderPT)}
function renderPT(){const it=PT.qs[PT.i];if(!it)return ptBand();
  const opts=[it.a,...it.wrong.slice(0,3)].map(t=>({t,ok:t===it.a})).sort(()=>Math.random()-.5);PT.opts=opts;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Prueba de nivel</h1><span class="chip">${LVN[PT.band]} · ${PT.i+1}/3</span></div>
   <div class="small muted">Placement test. No penalty for missing: it just finds your starting point. Pick "No sé" if you don't know.</div>
   <div class="slab">${esc(it.q)}</div><div class="opts">${opts.map((o,k)=>`<button class="opt" data-pt="${k}"><span class="k">${"ABXY"[k]}</span><span>${esc(o.t)}</span></button>`).join("")}</div>
   <button class="btn wide" data-pt="-1">No sé · I don't know</button></div>`;
  view.querySelectorAll("[data-pt]").forEach(x=>x.onclick=()=>{const k=+x.dataset.pt;PT.total++;if(k>=0&&PT.opts[k].ok)PT.right++;PT.i++;renderPT()})}
function ptBand(){if(PT.right>=2){PT.passed=PT.band;if(PT.band<5){PT.band++;PT.qs=ptPick(PT.band,3);PT.i=0;PT.right=0;return renderPT()}}ptDone()}
function ptDone(){PT.on=false;const lv=Math.min(5,Math.max(1,PT.passed+1));st.prog.placed=lv;st.prog.asked=1;save();const fl=curFL();
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">Tu nivel: ${LVN[fl]}</h1>
   <div class="win stack" style="gap:4px"><b>${LVES[fl]}</b><div class="small muted">${LVEN[fl]}. You answered ${PT.total} questions.</div></div>
   <div class="win stack" style="gap:4px"><div class="lbl">Open for you now</div><div class="small">Everything up to ${LVN[fl]}: the chapters at your level, the family's house, and these places in Cartagena.</div>
    <div class="small muted">${esc(BUILD.filter(b=>b.ctg&&bLevel(b)<=fl).map(b=>b.n).join(", "))}</div></div>
   ${fl<5?`<div class="win stack" style="gap:4px"><div class="lbl">Opens at ${LVN[fl+1]}</div><div class="small muted">${esc(OPENS_AT(fl+1).join(", "))}</div><div class="small">Beat ${NEED[fl]} bosses at your level to move up.</div></div>`:""}
   <button class="btn gold wide" id="ptGo">¡Vamos! · Let's go</button></div>`;
  document.getElementById("ptGo").onclick=()=>{st.prog.lastFL=fl;save();if(typeof toWorld==="function")toWorld();else renderMenu()}}
function placementIntro(){view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">¿Cuánto español sabes?</h1>
   <div class="small muted">How much Spanish do you know? A short test finds your level, then the game starts you there and opens up as you improve.</div>
   <button class="btn gold wide" id="ptStart">Hacer la prueba<div class="small muted">Take the test, about 3 minutes</div></button>
   <button class="btn wide" id="ptZero">Empiezo de cero<div class="small muted">Start from the beginning at A1</div></button></div>`;
  document.getElementById("ptStart").onclick=startPlacement;
  document.getElementById("ptZero").onclick=()=>{st.prog.placed=1;st.prog.asked=1;st.prog.lastFL=curFL();save();toast("Empezamos en A1. We start at A1.");if(typeof toWorld==="function")toWorld()}}
window.HZPLACE=()=>openScreen(placementIntro);
const ptWait=setInterval(()=>{if(st.prog.asked){clearInterval(ptWait);return}if(typeof mode!=="undefined"&&mode==="world"&&!(typeof dlgOpen!=="undefined"&&dlgOpen)&&!document.querySelector(".hz-help")){clearInterval(ptWait);openScreen(placementIntro)}},1000);

/* people teach you first: the first time you meet a scene, the person walks you through its key phrases */
const _ss=startScene;
startScene=function(key){const S=window.SCN&&SCN[key];
  if(S&&!st.prog.taught[key]&&curFL()>=3&&S.rounds&&S.rounds[0]&&S.rounds[0].ok){st.prog.taught[key]=1;save()}
  if(!S||st.prog.taught[key]||!S.rounds||!S.rounds.length||!S.rounds[0].ok||arguments[1]==="taught")return _ss.apply(this,arguments);
  const args=[...arguments],rs=(S.ordered?S.rounds:S.rounds).slice(0,Math.min(3,S.pick||S.rounds.length)),who=(rs[0].who||S.title||"").trim();
  openScreen(()=>{view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${esc(who)} te enseña</h1>${backBtn("Later")}</div>
    <div class="small muted">${esc(who)} teaches you first. Listen, say each line out loud, then try it for real.</div>
    ${rs.map((r,i)=>`<div class="win stack" style="gap:4px"><div class="small muted">${esc(r.who||who)} says:</div><div>«${esc(r.say)}»</div><div class="small muted">${esc(r.en||"")}</div>
      ${curFL()<2?`<div style="margin-top:4px"><b>You can answer:</b> ${esc(r.ok)}</div>`:`<div class="small muted" style="margin-top:4px">Think of your answer, then try it for real.</div>`}${r.why?`<div class="small" style="color:var(--gold)">${esc(r.why)}</div>`:""}
      <button class="btn sm" data-say="${i}">🔊 Escuchar</button></div>`).join("")}
    <button class="btn gold wide" id="tGo">Ahora tú · Your turn</button></div>`;
   wireBack();view.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>{const r=rs[+b.dataset.say];if(!(curFL()<2&&window.HZplaySeq&&HZplaySeq([r.say,r.ok])))sayES(r.say)});
   document.getElementById("tGo").onclick=()=>{st.prog.taught[key]=1;save();_ss.apply(window,args)}});
  return true};

/* Spanish voice: ask for Colombian Spanish, then any Spanish voice */
function sayES(t){try{if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="es-CO";u.rate=.92;
  const vs=speechSynthesis.getVoices();const v=vs.find(v=>/es[-_]CO/i.test(v.lang))||vs.find(v=>/es[-_](419|MX|US)/i.test(v.lang))||vs.find(v=>/^es/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
if(typeof say==="function")say=sayES;window.sayES=sayES;

/* your path: level, what's next, and a toast when a new level opens */
const _rmP=renderMenu;
renderMenu=function(){_rmP.apply(this,arguments);const u=document.getElementById("usBox");if(!u||document.getElementById("pathBox"))return;const fl=curFL(),need=NEED[fl],have=bossesAt(fl);
  u.insertAdjacentHTML("afterend",`<div class="win stack" id="pathBox" style="gap:6px"><div class="row" style="justify-content:space-between"><b>Tu camino · Your path</b><span class="chip good">${LVN[fl]} · ${LVES[fl]}</span></div>
   ${fl<5?`<div class="small">Next: ${LVN[fl+1]}. Beat ${need} bosses at ${LVN[fl]} (${Math.min(have,need)}/${need}).</div><div class="bar" style="height:10px"><i style="width:${Math.min(100,have/need*100)}%;background:var(--gold)"></i></div>
    <div class="small muted">Opens at ${LVN[fl+1]}: ${esc(OPENS_AT(fl+1).join(", "))}</div>`:`<div class="small">Everything is open.</div>`}
   <button class="btn sm" id="ptAgain">${st.prog.placed?"Repetir la prueba de nivel · Retake the placement test":"Hacer la prueba de nivel · Take the placement test"}</button></div>`);
  document.getElementById("ptAgain").onclick=()=>openScreen(placementIntro)};
setInterval(()=>{try{const fl=curFL();if(st.prog.lastFL==null){st.prog.lastFL=fl;return}if(fl>st.prog.lastFL){st.prog.lastFL=fl;save();
  if(typeof dialog==="function"&&!dlgOpen)dialog([{who:"Emily",t:`¡Subiste a ${LVN[fl]}, amor! ${LVES[fl]}. You moved up to ${LVN[fl]}. New places and chapters just opened: ${OPENS_AT(fl).slice(0,4).join(", ")}.`}])}}catch(e){}},2500);

/* ---------- 10. Dilo tú: build the sentence yourself ----------
   From A2 up, a scene you've already been taught comes back as sentence building: you see what they say, then put your answer
   together from word tiles with the controller. Two extra tiles come from the classic mistakes, so you have to notice the difference. */
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function distractors(r){const ok=r.ok.split(" ");const out=[];(r.wrong||[]).forEach(w=>{const ws=(w[0]||"").split(" ");const left=ok.slice();ws.forEach(x=>{const i=left.indexOf(x);if(i>=0)left.splice(i,1);else if(out.length<2&&!out.includes(x))out.push(x)})});return out}
let DT=null;
function diloTu(key){const S=SCN[key];const rs=S.ordered?S.rounds.slice(0,S.pick||S.rounds.length):shuf(S.rounds).slice(0,S.pick||S.rounds.length);
  DT={key,S,rs,i:0,right:0,built:[],tiles:[]};dtRound();openScreen(dtRender)}
function dtRound(){const r=DT.rs[DT.i];DT.built=[];DT.tiles=shuf([...r.ok.split(" "),...distractors(r)]).map((w,i)=>({w,i,used:false}));DT.checked=null}
function dtRender(){const r=DT.rs[DT.i];
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Dilo tú · ${esc(DT.S.title||"")}</h1>${backBtn("Leave")}</div>
   <div class="small muted">Say it yourself: build your answer from the tiles. ${DT.i+1} of ${DT.rs.length}.</div>
   <div class="win stack" style="gap:4px"><div class="small muted">${esc(r.who||"")}:</div><div>«${esc(r.say)}»</div><div class="small muted hz-en">${esc(r.en||"")}</div><button class="btn sm" id="dtSay" style="align-self:flex-start">🔊 Escuchar</button></div>
   <div class="win" style="min-height:54px;display:flex;flex-wrap:wrap;gap:6px;align-items:center" aria-label="Your sentence">${DT.built.length?DT.built.map(t=>`<span class="chip" style="font-size:15px;text-transform:none">${esc(t.w)}</span>`).join(""):`<span class="small muted">Tu respuesta aparece aquí · Your answer shows here</span>`}</div>
   ${DT.checked?`<div class="win stack" style="gap:4px;border-color:${DT.checked.ok?"var(--good)":"var(--bad)"}"><b>${DT.checked.ok?"¡Eso es!":"Casi."}</b>${DT.checked.ok?"":`<div>${esc(r.ok)}</div>`}${r.why?`<div class="small" style="color:var(--gold)">${esc(r.why)}</div>`:""}</div>
    <button class="btn gold wide" id="dtNext">${DT.i+1<DT.rs.length?"Siguiente · Next":"Terminar · Finish"}</button>`
   :`<div style="display:flex;flex-wrap:wrap;gap:8px">${DT.tiles.map(t=>`<button class="btn" data-tile="${t.i}" ${t.used?"disabled":""} style="font-size:15px;text-transform:none">${esc(t.w)}</button>`).join("")}</div>
    <div class="row" style="gap:8px"><button class="btn" id="dtUndo" ${DT.built.length?"":"disabled"}>⌫ Borrar</button><button class="btn gold" id="dtCheck" ${DT.built.length?"":"disabled"} style="flex:1">Comprobar · Check</button></div>`}</div>`;
  wireBack();document.getElementById("dtSay").onclick=()=>sayES(r.say);
  view.querySelectorAll("[data-tile]").forEach(b=>b.onclick=()=>{const t=DT.tiles[+b.dataset.tile];t.used=true;DT.built.push(t);dtRender()});
  const u=document.getElementById("dtUndo");if(u)u.onclick=()=>{const t=DT.built.pop();if(t)t.used=false;dtRender()};
  const c=document.getElementById("dtCheck");if(c)c.onclick=()=>{const ok=DT.built.map(t=>t.w).join(" ")===r.ok;DT.checked={ok};if(ok){DT.right++;sayES(r.ok)}dtRender()};
  const n=document.getElementById("dtNext");if(n)n.onclick=()=>{DT.i++;if(DT.i<DT.rs.length){dtRound();dtRender()}else dtDone()}}
function dtDone(){let msg="";try{msg=DT.S.done?DT.S.done(DT.right,DT.rs.length)||"":""}catch(e){}
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">${DT.right}/${DT.rs.length} dicho por ti</h1><div class="win">${esc(msg)}</div>
   <div class="small muted">You built ${DT.right} of ${DT.rs.length} answers yourself. Building beats picking: it's what you'll do at the family table.</div>
   <button class="btn gold wide" id="dtAgain">Otra vez · Again</button><button class="btn wide" id="dtBack">Volver · Back to the barrio</button></div>`;
  document.getElementById("dtAgain").onclick=()=>diloTu(DT.key);document.getElementById("dtBack").onclick=()=>{if(typeof toWorld==="function")toWorld();else renderMenu()}}
const _ssD=startScene;
startScene=function(key){const S=window.SCN&&SCN[key];
  if(!window._hzMCQ&&S&&st.prog&&st.prog.taught[key]&&curFL()>=2&&S.rounds&&S.rounds.length&&S.rounds[0].ok&&S.rounds[0].say){diloTu(key);return true}
  window._hzMCQ=false;return _ssD.apply(this,arguments)};

/* ---------- 11. Growth: the helpers come off as your Spanish grows ----------
   A1: longer timers, softer hits, English under everything, and people walk you through new scenes.
   A2: a little less time and help; new scenes show the tip but not the answer.  B1: people just talk to you.
   B2 and up: English hides until you ask "¿Qué dijo?", speech is closer to real speed, and at C1 the timers are tighter. */
const LVFX={1:{time:5,def:2},2:{time:3,def:1},3:{},4:{},5:{time:-2}};
const _fxG=fx;fx=function(){const o=_fxG.apply(this,arguments);const f=LVFX[curFL()]||{};Object.entries(f).forEach(([a,v])=>o[a]=(o[a]||0)+v);return o};
const ENSET=new Set();Object.values(SCN).forEach(S=>(S.rounds||[]).forEach(r=>{if(r.en)ENSET.add(r.en.trim())}));
document.head.insertAdjacentHTML("beforeend",`<style>body.hz-noen .hz-gl,body.hz-noen .hz-en{display:none!important}body.hz-noen.hz-showen .hz-gl,body.hz-noen.hz-showen .hz-en{display:revert!important}</style>`);
function enMode(){const m=st.prog.en||"auto";return m==="on"?false:m==="off"?true:curFL()>=4}
function tagEnglish(){document.body.classList.toggle("hz-noen",enMode());
  view.querySelectorAll(".small.muted:not(.hz-en)").forEach(e=>{if(ENSET.has(e.textContent.trim()))e.classList.add("hz-en")});
  if(enMode()&&view.querySelector(".hz-en")&&!document.getElementById("whatSaid")){const h=view.querySelector(".hz-en");h.insertAdjacentHTML("afterend",`<button class="btn sm" id="whatSaid" style="align-self:flex-start">¿Qué dijo? · Show English</button>`);
    document.getElementById("whatSaid").onclick=e=>{document.body.classList.add("hz-showen");e.currentTarget.remove()}}}
new MutationObserver(()=>{document.body.classList.remove("hz-showen");try{tagEnglish()}catch(e){}}).observe(document.getElementById("view")||document.body,{childList:true});
const RATE={1:.8,2:.88,3:.95,4:1,5:1.05};
sayES=function(t){try{if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="es-CO";u.rate=RATE[curFL()]||.95;
  const vs=speechSynthesis.getVoices();const v=vs.find(v=>/es[-_]CO/i.test(v.lang))||vs.find(v=>/es[-_](419|MX|US)/i.test(v.lang))||vs.find(v=>/^es/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}};
if(typeof say==="function")say=sayES;window.sayES=sayES;
const _rmG=renderMenu;
renderMenu=function(){_rmG.apply(this,arguments);const ex=document.getElementById("exitBtn");const item=ex&&ex.closest(".item");if(!item||document.getElementById("enBtn"))return;
  const lab=()=>({auto:"Auto (hides at B2)",on:"Always on",off:"Off"})[st.prog.en||"auto"];
  item.insertAdjacentHTML("beforebegin",`<div class="item"><div><span>Ayuda en inglés</span><div class="small muted">English help under Spanish lines.</div></div><button class="btn sm" id="enBtn">${lab()}</button></div>`);
  document.getElementById("enBtn").onclick=e=>{const o=["auto","on","off"];st.prog.en=o[(o.indexOf(st.prog.en||"auto")+1)%3];save();e.currentTarget.textContent=lab();tagEnglish()}};

/* ---------- 12. Seasons and festivals in Cartagena ----------
   Dry season (verano, December to April) and rainy season (invierno, May to November) follow the real calendar. Rainy days bring
   an aguacero over the map and +10% XP for studying; breezy dry days pay +$2 per right answer. Festivals arrive on their real dates,
   each with a short scene and a goal that earns an outfit or relic. Pascha follows the Orthodox calendar and Semana Santa the
   Western one, so in some years you get both. */
const DAYMS=864e5,dkey=d=>d.toISOString().slice(0,10);
function wEaster(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
function oEaster(y){const a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,mo=Math.floor((d+e+114)/31),da=((d+e+114)%31)+1;const j=new Date(y,mo-1,da);j.setDate(j.getDate()+13);return j}
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
LOOKS.velitas={n:"Guayabera de Velitas",t:"uni",price:0,d:"White linen with candle gold. Noche de Velitas gift."};UNI.velitas={s:"#F4F1E8",p:"#C2A878",d:"#E8B923"};
LOOKS.novena={n:"Suéter de novena",t:"uni",price:0,d:"Red and green for the nine nights. Novena gift."};UNI.novena={s:"#B22234",p:"#1E2A4A",d:"#2E8B57"};
LOOKS.pascua={n:"Camisa blanca de fiesta",t:"uni",price:0,d:"Crisp white for the feast. Semana Santa gift."};UNI.pascua={s:"#FFFFFF",p:"#2a3040",d:"#C8102E"};
RELICS.huevo={n:"Huevo rojo de Pascha",en:"Red Pascha egg",d:"Your first right answer in every battle heals 10 HP.",how:"A gift during Pascha."};
const RW=(t,k)=>({t,k});
const EVR=(who,say,en,ok,wrong,why)=>({who,say,en,ok,wrong,why});
function eventsFor(y){const we=wEaster(y),oe=oEaster(y),ash=addD(we,-46);return[
 {id:"indep",es:"Fiestas de la Independencia",en:"Independence festival",a:new Date(y,10,1),b:new Date(y,10,15),rw:RW("look","tanboonie"),rounds:[
  EVR("Vecina del barrio","¡Llegaron las fiestas de noviembre! ¿Vas a ver el desfile?","The November festival is here! Are you going to see the parade?","¡Claro! ¿A qué hora empieza el desfile?",[["¡Claro! ¿A qué hora empiezan el desfile?","One parade: empieza."],["¡Claro! ¿Qué hora empieza el desfile?","At what time: ¿a qué hora…?"],["¡Claro! ¿A qué hora empieza la desfile?","Desfile is masculine: el desfile."]],"Cartagena celebrates its independence of November 11, 1811 with parades and music."),
  EVR("Vecina del barrio","Ponte algo con los colores de Cartagena: rojo, amarillo y verde.","Wear something in Cartagena's colors: red, yellow and green.","Listo, me pongo la camiseta amarilla.",[["Listo, me pone la camiseta amarilla.","You put it on: me pongo."],["Listo, me pongo la camiseta amarillo.","Camiseta is feminine: amarilla."],["Listo, me pongo el camiseta amarilla.","Camiseta is feminine: la camiseta."]],"Ponerse = to put on clothes: me pongo, te pones.")]},
 {id:"velitas",es:"Noche de Velitas",en:"Night of the Little Candles",a:new Date(y,11,7),b:new Date(y,11,8),rw:RW("look","velitas"),rounds:[
  EVR("Doña Rina","Esta noche prendemos las velitas. ¿Nos acompañas?","Tonight we light the little candles. Will you join us?","Sí, señora. ¿Dónde pongo las velas?",[["Sí, señora. ¿Dónde pongo los velas?","Vela is feminine: las velas."],["Sí, señora. ¿Dónde pone las velas?","You're asking where you put them: pongo."],["Sí, señora. ¿Dónde pongo las velitos?","Velita is feminine: velitas."]],"The Noche de Velitas on December 7 opens the Christmas season in Colombia."),
  EVR("Doña Rina","En el andén, en fila, frente a la casa.","On the sidewalk, in a row, in front of the house.","Perfecto. Las pongo frente a la casa.",[["Perfecto. Los pongo frente a la casa.","Velas is feminine: las pongo."],["Perfecto. Las pongo frente de la casa.","In front of: frente a."],["Perfecto. Las pongo en frente la casa.","Use frente a, or enfrente de."]],"Object pronoun before the verb: las pongo.")]},
 {id:"novena",es:"Novena de Aguinaldos",en:"Christmas novena",a:new Date(y,11,16),b:new Date(y,11,24),rw:RW("look","novena"),rounds:[
  EVR("Fredo","Hoy rezamos la novena en la casa de Tía Tachi. Después hay natilla y buñuelos.","Today we pray the novena at Aunt Tachi's house. Afterwards there's natilla and buñuelos.","¡Qué rico! ¿Llevo algo?",[["¡Qué rica! ¿Llevo algo?","¡Qué rico! is the fixed phrase for tasty food."],["¡Qué rico! ¿Llevé algo?","You're asking about now: llevo."],["¡Qué rico! ¿Lleva algo?","You're asking about yourself: llevo."]],"«¿Llevo algo?» = Should I bring something? Always ask."),
  EVR("Fredo","Lleva las maracas. ¡Cantamos villancicos después de rezar!","Bring the maracas. We sing carols after praying!","Dale, yo llevo las maracas.",[["Dale, yo llevo los maracas.","Maraca is feminine: las maracas."],["Dale, yo lleva las maracas.","I bring: llevo."],["Dale, yo llevo las maraca.","More than one: maracas."]],"«Dale» = OK, sure. You'll hear it everywhere.")]},
 {id:"navidad",es:"Navidad y Año Nuevo",en:"Christmas and New Year",a:new Date(y,11,25),b:new Date(y+1,0,6),rw:RW("look","party"),rounds:[
  EVR("Don Baye","¡Feliz Navidad, mijo! ¿Cómo la pasaste?","Merry Christmas, son! How was it?","¡Feliz Navidad! La pasé muy bien con ustedes.",[["¡Feliz Navidad! Lo pasé muy bien con ustedes.","The phrase is pasarla bien: la pasé."],["¡Feliz Navidad! La pasé muy bien con vosotros.","Colombia uses ustedes, never vosotros."],["¡Feliz Navidad! La pasaba muy bien con ustedes.","One finished event: pasé."]],"«¿Cómo la pasaste?» = How was it? Answer with la pasé."),
  EVR("Don Baye","En Año Nuevo comemos doce uvas, una por cada deseo.","On New Year's we eat twelve grapes, one for each wish.","Entonces voy a pedir doce deseos.",[["Entonces voy pedir doce deseos.","Ir a + infinitive: voy a pedir."],["Entonces voy a pedir doce deseo.","Twelve of them: deseos."],["Entonces voy a pido doce deseos.","After voy a: the infinitive, pedir."]],"Ir a + infinitive talks about plans.")]},
 {id:"carnaval",es:"Carnaval de Barranquilla",en:"Barranquilla Carnival",a:addD(ash,-4),b:addD(ash,-1),rw:RW("look","ghillie"),rounds:[
  EVR("Tío del barrio","¡Quien lo vive es quien lo goza! ¿Vamos pa'l Carnaval de Barranquilla?","Those who live it are the ones who enjoy it! Shall we go to the Barranquilla Carnival?","¡De una! ¿Nos vamos en bus?",[["¡De uno! ¿Nos vamos en bus?","The slang is fixed: ¡de una!"],["¡De una! ¿Nos vamos por bus?","By bus: en bus."],["¡De una! ¿Nos vemos en bus?","Going somewhere: nos vamos."]],"«Quien lo vive es quien lo goza» is the Carnival's motto."),
  EVR("Tío del barrio","Llévate ropa vieja. ¡Te van a echar maicena!","Bring old clothes. They're going to throw cornstarch at you!","Jaja, gracias por avisarme.",[["Jaja, gracias para avisarme.","Thanks for something: por."],["Jaja, gracias por avisándome.","After por: the infinitive, avisarme."],["Jaja, gracias por me avisar.","The pronoun attaches: avisarme."]],"Maicena fights are part of Carnival.")]},
 {id:"semanasanta",es:"Semana Santa",en:"Holy Week",a:addD(we,-7),b:we,rw:RW("look","pascua"),rounds:[
  EVR("Abuna Charbel","Esta semana es Semana Santa. El domingo celebramos la Resurrección.","This week is Holy Week. On Sunday we celebrate the Resurrection.","¿Puedo acompañar a la familia a la celebración?",[["¿Puedo acompañar la familia a la celebración?","People after acompañar take «a»: a la familia."],["¿Puedo acompaño a la familia a la celebración?","After puedo: the infinitive, acompañar."],["¿Puede acompañar a la familia a la celebración?","Asking about yourself: puedo."]],"Personal «a» before people: acompañar a la familia."),
  EVR("Abuna Charbel","Claro que sí. Aquí siempre eres bienvenido.","Of course. You're always welcome here.","Gracias, abuna. Nos vemos el domingo.",[["Gracias, abuna. Nos vimos el domingo.","Sunday is ahead: nos vemos."],["Gracias, abuna. Nos vemos en el domingo.","Days take el, without en: el domingo."],["Gracias, abuna. Nos vemos el domingos.","One Sunday: el domingo."]],"Days of the week take el without en.")]},
 {id:"pascha",es:"Pascha ortodoxa",en:"Orthodox Pascha",a:addD(oe,-7),b:addD(oe,6),rw:RW("relic","huevo"),rounds:[
  EVR("Padre Nectario","¡Cristo ha resucitado!","Christ is risen!","¡En verdad ha resucitado!",[["¡En verdad ha resucitada!","Cristo is masculine: resucitado."],["¡En verdad he resucitado!","He means I have. Christ has: ha."],["¡En verdad a resucitado!","Ha, from haber, keeps its h."]],"The Paschal greeting, answered the same in every Orthodox church."),
  EVR("Padre Nectario","Después de la liturgia compartimos huevos rojos. ¿Quieres uno?","After the liturgy we share red eggs. Would you like one?","Sí, padre. ¿Por qué son rojos?",[["Sí, padre. ¿Porque son rojos?","Asking why: ¿por qué?, two words with an accent."],["Sí, padre. ¿Por qué son rojas?","Huevos is masculine: rojos."],["Sí, padre. ¿Por qué están rojos?","Color as a trait: son rojos."]],"¿Por qué? asks why. Porque answers because.")]},
 {id:"carmen",es:"Virgen del Carmen",en:"Our Lady of Mount Carmel",a:new Date(y,6,14),b:new Date(y,6,17),rw:RW("relic","carmen"),rounds:[
  EVR("Pescador","Mañana sacamos a la Virgen del Carmen en lancha por la bahía.","Tomorrow we take the Virgen del Carmen out by boat across the bay.","¡Qué bonito! ¿Puedo ir con ustedes?",[["¡Qué bonitos! ¿Puedo ir con ustedes?","The plan is one thing: bonito."],["¡Qué bonito! ¿Puedo ir con vosotros?","Colombia uses ustedes."],["¡Qué bonito! ¿Puedo voy con ustedes?","After puedo: the infinitive, ir."]],"The Virgen del Carmen is patroness of drivers and fishermen in Colombia."),
  EVR("Pescador","Claro. Salimos a las seis de la mañana, no llegues tarde.","Sure. We leave at six in the morning, don't be late.","Tranquilo, llego a las cinco y media.",[["Tranquilo, llegué a las cinco y media.","Tomorrow is ahead: llego."],["Tranquilo, llego a los cinco y media.","Hours are feminine: a las cinco."],["Tranquilo, llego en las cinco y media.","Clock times take «a»."]],"Present tense for a fixed plan: llego a las cinco.")]},
 {id:"claver",es:"Fiesta de San Pedro Claver",en:"Saint Peter Claver's feast",a:new Date(y,8,7),b:new Date(y,8,10),rw:RW("relic","claver"),rounds:[
  EVR("La guía","El nueve de septiembre celebramos a San Pedro Claver, el santo de Cartagena.","On September 9 we celebrate Saint Peter Claver, Cartagena's saint.","¿Qué hacía él aquí en Cartagena?",[["¿Qué hacían él aquí en Cartagena?","One person: hacía."],["¿Que hacía él aquí en Cartagena?","A question needs the accent: ¿qué?"],["¿Qué hacía el aquí en Cartagena?","The pronoun takes an accent: él."]],"Imperfect for what someone used to do: hacía."),
  EVR("La guía","Recibía a los esclavizados en el puerto y los cuidaba.","He met the enslaved at the port and cared for them.","Qué historia tan importante. Gracias por contármela.",[["Qué historia tan importante. Gracias por contármelo.","Historia is feminine: contármela."],["Qué historia tanto importante. Gracias por contármela.","Before an adjective: tan."],["Qué historia tan importante. Gracias por me la contar.","Pronouns attach: contármela."]],"Pronouns attach to infinitives: contármela.")]}]}
function allEvents(){const y=new Date().getFullYear();return[...eventsFor(y-1),...eventsFor(y),...eventsFor(y+1)].map(e=>({...e,b:addD(e.b,1)}))}
const todayD=()=>{const d=new Date();d.setHours(12,0,0,0);return d};
function activeEvent(){const t=todayD();return allEvents().find(e=>t>=e.a&&t<e.b)||null}
function nextEvent(){const t=todayD();return allEvents().filter(e=>e.a>t).sort((a,b)=>a.a-b.a)[0]}
const evKey=e=>e.id+e.a.getFullYear();
function seasonNow(){const m=new Date().getMonth();return m===11||m<=3?{id:"verano",es:"Verano",en:"Dry season",day:"brisa",dayEs:"Brisa",dayEn:"a breezy day: +$2 per right answer"}:{id:"invierno",es:"Invierno",en:"Rainy season",day:"aguacero",dayEs:"Aguacero",dayEn:"a downpour: +10% XP while you study"}}
const special=()=>{const d=new Date(),h=(d.getFullYear()*372+d.getMonth()*31+d.getDate())*2654435761>>>0;return h%3===0};
const _fxS=fx;fx=function(){const o=_fxS.apply(this,arguments);if(special()){if(seasonNow().id==="invierno")o.xp=(o.xp||0)+.1;else o.find=(o.find||0)+2}return o};
if(!st.season)st.season={};
Object.assign(SCN,Object.fromEntries(allEvents().map(e=>["ev_"+e.id,{theme:"plaza",who:"",title:e.es,pick:e.rounds.length,ordered:true,rounds:e.rounds,done(r,n){gainXP(15*r);const k=evKey(activeEvent()||e);const g=st.season[k]=st.season[k]||{ans:0};if(r>=n-1)g.scene=1;save();checkEvent();return r===n?"¡Así se celebra! +"+15*r+" XP.":"Good. Come back and try it again."}}])));
function giveReward(e){const r=e.rw;if(r.t==="look"){if(!st.look.own.includes(r.k))st.look.own.push(r.k);return(LOOKS[r.k]||{}).n||r.k}if(!st.relics.own.includes(r.k))st.relics.own.push(r.k);return RELICS[r.k].n}
function checkEvent(){const e=activeEvent();if(!e)return;const g=st.season[evKey(e)];if(!g||g.done||!g.scene||g.ans<25)return;g.done=1;const name=giveReward(e);save();
  if(typeof dialog==="function")dialog([{who:"Emily",t:`¡Celebraste ${e.es}! You earned: ${name}. Find it in your outfits or the Relicario.`}])}
const _recS=record;record=function(id,ok){const r=_recS.apply(this,arguments);if(ok){const e=activeEvent();if(e){const k=evKey(e);const g=st.season[k]=st.season[k]||{ans:0};g.ans++;if(g.ans===25)checkEvent()}}return r};
const _ansE=answer;answer=function(k){const b=battle;let ok=false;if(b&&b.phase==="q"){const q=b.queue[b.i];ok=k>=0&&!!(q&&q.opts&&q.opts[k]&&q.opts[k].ok)}const r=_ansE.apply(this,arguments);
  if(ok&&b&&relicOn("huevo")&&!b._egg){b._egg=1;st.hp=Math.min(maxHP(),st.hp+10);setTimeout(()=>popText("+10 HP","var(--good)"),150)}return r};
/* rain over the map on aguacero days */
document.head.insertAdjacentHTML("beforeend",`<style>#hzRain{position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(105deg,transparent 46%,rgba(170,200,255,.35) 47%,transparent 48%);background-size:22px 46px;animation:hzrain .45s linear infinite;z-index:3}@keyframes hzrain{to{background-position:-10px 46px}}@media (prefers-reduced-motion: reduce){#hzRain{animation:none;opacity:.5}}</style>`);
function rainTick(){const stg=document.getElementById("stage");if(!stg)return;const want=special()&&seasonNow().id==="invierno"&&typeof mode!=="undefined"&&mode==="world";let r=document.getElementById("hzRain");
  if(want&&!r){if(getComputedStyle(stg).position==="static")stg.style.position="relative";stg.insertAdjacentHTML("beforeend",'<div id="hzRain" aria-hidden="true"></div>')}else if(!want&&r)r.remove()}
setInterval(rainTick,1500);
const fmt=d=>d.toLocaleDateString("es-CO",{day:"numeric",month:"long"});
const _rmS=renderMenu;
renderMenu=function(){_rmS.apply(this,arguments);const p=document.getElementById("pathBox")||document.getElementById("usBox");if(!p||document.getElementById("seasonBox"))return;
  const s=seasonNow(),e=activeEvent(),nx=nextEvent(),g=e?(st.season[evKey(e)]||{ans:0}):null;
  p.insertAdjacentHTML("afterend",`<div class="win stack" id="seasonBox" style="gap:6px"><div class="row" style="justify-content:space-between"><b>Temporada: ${s.es}</b><span class="small muted">${s.en}</span></div>
   <div class="small">${special()?`Hoy: <b>${s.dayEs}</b>, ${s.dayEn}.`:`Hoy: un día normal. Watch for ${s.dayEs.toLowerCase()} days.`}</div>
   ${e?`<div class="win stack" style="gap:4px;border-color:var(--gold)"><div class="row" style="justify-content:space-between"><b>${esc(e.es)}</b><span class="small muted">${esc(e.en)}, until ${fmt(addD(e.b,-1))}</span></div>
     <div class="small">${g.done?"Celebrated. Reward earned.":`Goals: ${g.scene?"✓":"·"} the festival scene · ${Math.min(g.ans,25)}/25 right answers. Reward: ${esc(e.rw.t==="look"?(LOOKS[e.rw.k]||{}).n:RELICS[e.rw.k].n)}.`}</div>
     <button class="btn gold sm" id="evGo">Celebrar · Join in</button></div>`:`<div class="small muted">Próximo: ${esc(nx.es)} (${esc(nx.en)}), ${fmt(nx.a)}.</div>`}</div>`);
  const b=document.getElementById("evGo");if(b)b.onclick=()=>startScene("ev_"+e.id)};
window.HZSEASON={activeEvent,nextEvent,seasonNow,allEvents,special};

/* ---------- 13. Voces de Cartagena: recorded lines (ElevenLabs v4, Colombian and costeño voices) ----------
   Every line people say to you in a scene has a real recording. It plays on its own when the line appears, and 🔊 Escuchar
   uses it too. Lines without a recording fall back to the device's Spanish voice. Settings has an on/off switch. */
const VAUD=__VAUD__,VMAP=__VMAP__;
const vEls={};let vStop=null,vLast="";
function vEl(f){if(!vEls[f]){const a=new Audio(VAUD[f]);a.preload="auto";vEls[f]=a}return vEls[f]}
function playLine(t){const e=VMAP[(t||"").trim()];if(!e||st.prog.voice===false)return false;try{speechSynthesis&&speechSynthesis.cancel()}catch(_){}
  Object.values(vEls).forEach(a=>{try{a.pause()}catch(_){}});clearTimeout(vStop);const a=vEl(e[0]);
  const go=()=>{try{const rt=window.HZrate?HZrate():1;a.playbackRate=rt;a.currentTime=Math.max(0,e[1]);const p=a.play();p&&p.catch&&p.catch(()=>{});if(e[2]!=null)vStop=setTimeout(()=>a.pause(),Math.max(200,(e[2]-Math.max(0,e[1]))*1000/rt+120))}catch(_){}};
  if(a.readyState>=1)go();else a.addEventListener("loadedmetadata",go,{once:true});return true}
window.HZplayLine=playLine;
const _sayV=sayES;sayES=function(t){if(playLine(t))return;return _sayV.apply(this,arguments)};
if(typeof say==="function")say=sayES;window.sayES=sayES;
/* play each new line as it appears on screen */
new MutationObserver(()=>{if(st.prog.voice===false)return;const el=[...view.querySelectorAll("div")].find(d=>d.children.length===0&&/^«[\s\S]+»$/.test(d.textContent.trim()));
  if(!el){vLast="";return}const t=el.textContent.trim().slice(1,-1);if(t===vLast)return;vLast=t;if(VMAP[t])setTimeout(()=>playLine(t),250)}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});
const _rmV=renderMenu;
renderMenu=function(){_rmV.apply(this,arguments);const en=document.getElementById("enBtn");const item=en&&en.closest(".item");if(!item||document.getElementById("voBtn"))return;
  const lab=()=>st.prog.voice===false?"Off":"On";
  item.insertAdjacentHTML("beforebegin",`<div class="item"><div><span>Voces de Cartagena</span><div class="small muted">Recorded Colombian voices for the people you talk to.</div></div><button class="btn sm" id="voBtn">${lab()}</button></div>`);
  document.getElementById("voBtn").onclick=e=>{st.prog.voice=st.prog.voice===false;save();e.currentTarget.textContent=lab()}};

/* ---------- 14. Your own voice (Empa's Voice) for your answers ----------
   Your answers in every scene are recorded in your cloned voice. You hear yourself say the right answer when you pick it,
   when you build it in Dilo tú, and after their line on a teaching screen. */
const MINE=new Set(__VMINE__);
function lineLen(t){const e=VMAP[(t||"").trim()];if(!e)return 0;if(e[2]!=null)return (e[2]-Math.max(0,e[1]))/(window.HZrate?HZrate():1);const a=vEl(e[0]);return isFinite(a.duration)?a.duration:2.5}
function playSeq(lines){lines=lines.filter(t=>VMAP[(t||"").trim()]);if(!lines.length)return false;let d=0;lines.forEach((t,i)=>{setTimeout(()=>playLine(t),d*1000);d+=lineLen(t)+.45});return true}
window.HZplaySeq=playSeq;
/* in a scene, clicking the option that holds a recorded answer of yours plays it (only right answers are recorded) */
new MutationObserver(()=>{view.querySelectorAll("button:not([data-myv])").forEach(b=>{b.dataset.myv=1;const spans=[...b.querySelectorAll("span,div")].map(x=>x.textContent.trim());const t=[b.textContent.trim(),...spans].find(x=>MINE.has(x));
  if(t)b.addEventListener("click",()=>setTimeout(()=>playLine(t),120))})}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});

/* ---------- 15. Full-screen HUD actions, X and Y in menus, Delete Save, Subject Hub with Test Out ---------- */
/* Next move and Mandados live in the top HUD now that the touch pad is gone everywhere */
(function hudActions(){const mb=document.getElementById("menuBtn");if(!mb||document.getElementById("hudNext"))return;
  mb.insertAdjacentHTML("beforebegin",`<button class="btn sm gold" id="hudNext" title="Next move (X, or N)">Next move</button><button class="btn sm" id="hudOrd" title="Mandados (Y, or M)">Mandados</button>`);
  document.getElementById("hudNext").onclick=()=>{const b=document.getElementById("nextBtn");b&&b.click()};
  document.getElementById("hudOrd").onclick=()=>{const b=document.getElementById("ordersBtn");b&&b.click()}})();
document.addEventListener("keydown",e=>{if(typeof mode==="undefined"||mode!=="world"||e.ctrlKey||e.altKey||e.metaKey)return;const t=e.target;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"))return;
  if(e.key==="n"||e.key==="N"){e.preventDefault();document.getElementById("hudNext").click()}else if(e.key==="m"||e.key==="M"){e.preventDefault();document.getElementById("hudOrd").click()}});
/* X replays the Spanish on screen; Y shows or hides the English */
document.head.insertAdjacentHTML("beforeend",`<style>body.hz-hideen .hz-gl,body.hz-hideen .hz-en{display:none!important}</style>`);
window.HZx=function(){const card=document.querySelector(".hz-pf")&&document.querySelector(".hz-pf").closest("[data-subj]");if(card){testOut(card.dataset.subj);return}
  const el=[...view.querySelectorAll("div")].find(d=>d.children.length===0&&/^«[\s\S]+»$/.test(d.textContent.trim()));if(el){sayES(el.textContent.trim().slice(1,-1));return}
  const q=view.querySelector(".slab");if(q)sayES(q.textContent.trim())};
window.HZy=function(){const b=document.body;if(b.classList.contains("hz-noen"))b.classList.toggle("hz-showen");else b.classList.toggle("hz-hideen")};

/* Delete Save: two steps, controller-friendly, then a fresh start at A1 */
function resetModal(step){const old=document.getElementById("hzReset");if(old)old.remove();if(!step)return;
  document.body.insertAdjacentHTML("beforeend",`<div id="hzReset" role="dialog" aria-modal="true" style="position:fixed;inset:0;z-index:9000;background:rgba(5,8,16,.82);display:grid;place-items:center">
   <div class="win stack" style="max-width:460px;gap:10px;padding:18px"><h2 class="pix" style="font-size:13px">${step===1?"¿Seguro? · Are you sure?":"Último paso · Last step"}</h2>
   <div>${step===1?"This deletes your progress: levels, items, relics, family trust and achievements. Your settings like map size stay.":"Press Confirm Reset to wipe the save and start over at the placement test. This can't be undone."}</div>
   <div class="row" style="gap:8px"><button class="btn" id="rsNo" aria-label="Close">Cancelar · Cancel</button><button class="btn ${step===1?"gold":""}" id="rsYes" style="${step===2?"background:var(--bad);color:#fff":""}">${step===1?"Sí, borrar · Yes, delete":"Confirm Reset"}</button></div></div></div>`);
  document.getElementById("rsNo").onclick=()=>resetModal(0);document.getElementById("rsYes").onclick=()=>{if(step===1)return resetModal(2);
    try{save=()=>{}}catch(_){}const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^horizonte/i.test(k))keys.push(k)}keys.forEach(k=>localStorage.removeItem(k));
    try{Storage.prototype.setItem=function(){}}catch(_){}location.reload()};setTimeout(()=>{const n=document.getElementById("rsNo");n&&n.focus()},50)}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.getElementById("hzReset")){e.preventDefault();resetModal(0)}},true);

/* Subject Hub: pick a topic, Learn it, or Test Out of it (85% or better) */
const SUBJ=[
 {id:"core",es:"Gramática y verbos",en:"Core Grammar & Verbs",chs:[0,9,1,5,7,8,14,15,17,18,11]},
 {id:"costa",es:"Habla colombiana y costeña",en:"Colombian & Costeño Talk",chs:[12,24]},
 {id:"familia",es:"Familia y sobremesa",en:"Family & Table",chs:[19]},
 {id:"fe",es:"Fe y liturgia",en:"Faith & Liturgy",chs:[22]},
 {id:"trabajo",es:"Trabajo, turno y estudio",en:"Work, Shift & Studio",chs:[20,13]}];
if(!st.prog.testOut)st.prog.testOut={};
const subjOf=ch=>SUBJ.find(s=>s.chs.includes(ch));
const testedCh=ch=>{const s=subjOf(ch);return!!(s&&st.prog.testOut[s.id])};
/* a tested-out subject counts as beaten for leveling and opens its chapters right away */
const _bossesAt=bossesAt;bossesAt=function(l){return Object.keys(CHLV).filter(c=>CHLV[c]===l&&(chDone(+c)||testedCh(+c))).length};
const _chOpenS=chOpen;chOpen=ch=>_chOpenS(ch)||testedCh(ch);
const subjItems=s=>ITEMS.filter(it=>it.kind==="m"&&s.chs.includes(it.ch)&&it.a&&it.wrong&&it.wrong.length>=3);
const subjProg=s=>{const done=s.chs.filter(c=>chDone(c)).length;return{done,total:s.chs.length,mastered:!!st.prog.testOut[s.id]||done===s.chs.length}};
let hubFilter="all";
function renderHub(){const rows=SUBJ.filter(s=>{const p=subjProg(s);return hubFilter==="all"||(hubFilter==="mastered"?p.mastered:!p.mastered)});
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Temas · Subjects</h1>${backBtn("Back")}</div>
   <div class="row" role="tablist" aria-label="Filter" style="gap:6px">${[["all","Todos · All"],["progress","En progreso · In progress"],["mastered","Dominados · Mastered"]].map(([k,t])=>`<button class="btn sm ${hubFilter===k?"gold":""}" role="tab" aria-selected="${hubFilter===k}" data-hf="${k}">${t}</button>`).join("")}<span class="small muted" style="align-self:center">LB / RB</span></div>
   <div class="small muted">A: Learn the next lesson. X: Test Out (12 mixed questions, 85% to pass).</div>
   ${rows.map(s=>{const p=subjProg(s),t=st.prog.testOut[s.id];return `<div class="win stack" data-subj="${s.id}" style="gap:6px"><div class="row" style="justify-content:space-between"><div><b>${s.es}</b><div class="small muted">${s.en}</div></div><span class="chip ${p.mastered?"good":""}">${t?"Tested out":p.mastered?"Mastered":p.done+"/"+p.total+" chapters"}</span></div>
     <div class="row" style="gap:8px"><button class="btn gold" data-learn="${s.id}" style="flex:1">Aprender · Learn</button><button class="btn" data-test="${s.id}" style="flex:1">Test Out</button></div></div>`}).join("")||`<div class="small muted">Nothing here yet.</div>`}</div>`;
  wireBack();view.querySelectorAll("[data-hf]").forEach(b=>b.onclick=()=>{hubFilter=b.dataset.hf;renderHub()});
  view.querySelectorAll("[data-learn]").forEach(b=>b.onclick=()=>learn(b.dataset.learn));view.querySelectorAll("[data-test]").forEach(b=>b.onclick=()=>testOut(b.dataset.test))}
window.renderHub=renderHub;
function learn(id){const s=SUBJ.find(x=>x.id===id);const ch=s.chs.find(c=>chOpen(c)&&!chDone(c));
  if(ch==null){toast(s.chs.some(c=>!chOpen(c))?"The next chapter here opens at your next level, or Test Out to skip ahead.":"You've finished this subject. Test Out any time to review.");return}
  const ls=Object.values(LBY).filter(l=>l.ch===ch);if(ls.length&&typeof openBrief==="function")openBrief(ls[0].id)}
let TO=null;
function testOut(id){const s=SUBJ.find(x=>x.id===id),pool=subjItems(s);if(pool.length<6){toast("Not enough questions in this subject yet.");return}
  const byCh={};pool.forEach(it=>(byCh[it.ch]=byCh[it.ch]||[]).push(it));const qs=[];const chs=Object.keys(byCh);let i=0;
  while(qs.length<12&&i<200){const c=chs[i%chs.length],arr=byCh[c];const it=arr[Math.floor(Math.random()*arr.length)];if(!qs.includes(it))qs.push(it);i++}
  TO={s,qs,i:0,right:0,miss:[]};openScreen(toRender)}
function toRender(){const it=TO.qs[TO.i];if(!it)return toDone();const opts=[it.a,...it.wrong.slice(0,3)].map(t=>({t,ok:t===it.a})).sort(()=>Math.random()-.5);TO.opts=opts;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Test Out · ${TO.s.es}</h1><span class="chip">${TO.i+1}/${TO.qs.length}</span></div>
   <div class="slab">${esc(it.q)}</div><div class="opts">${opts.map((o,k)=>`<button class="opt" data-to="${k}"><span class="k">${"ABXY"[k]}</span><span>${esc(o.t)}</span></button>`).join("")}</div>
   <button class="btn wide" data-to="-1">No sé · I don't know</button></div>`;
  view.querySelectorAll("[data-to]").forEach(b=>b.onclick=()=>{const k=+b.dataset.to,ok=k>=0&&TO.opts[k].ok;if(ok)TO.right++;else{TO.miss.push(it);try{wound(it.id)}catch(_){}}TO.i++;toRender()})}
function toDone(){const n=TO.qs.length,pct=Math.round(TO.right/n*100),pass=pct>=85,s=TO.s;
  if(pass&&!st.prog.testOut[s.id]){st.prog.testOut[s.id]=1;gainXP(100);if(typeof gainCash==="function")gainCash(50)}save();
  const weak=[...new Set(TO.miss.map(it=>(LBY[it.lid]||{}).t).filter(Boolean))];
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">${pct}% · ${pass?"¡Superado! Tested out":"Todavía no · Not yet"}</h1>
   <div class="win stack" style="gap:4px">${pass?`<div>${esc(s.en)} is marked Tested Out: +100 XP and $50. Its chapters are open now and count toward your next level.</div>`:`<div>You need 85% to test out. You got ${TO.right} of ${n}.</div>`}
    ${TO.miss.length?`<div class="small muted">Your misses went to the Clinic for spaced review${pass?", so nothing is lost":""}.</div>`:""}</div>
   ${weak.length?`<div class="win stack" style="gap:4px"><div class="lbl">Work on</div>${weak.map(w=>`<div class="small">· ${esc(w)}</div>`).join("")}</div>`:""}
   ${TO.miss.length?`<button class="btn gold wide" id="toFix">Practicar lo que fallé · Drill just my misses (${TO.miss.length})</button>`:""}
   <button class="btn wide" id="toHub">Volver a Temas · Back to Subjects</button></div>`;
  const f=document.getElementById("toFix");if(f)f.onclick=()=>startBattle({mode:"train",title:"Repaso: "+s.es,items:shuffle(TO.miss.slice()),requeue:true,atk:2,safe:true});
  document.getElementById("toHub").onclick=()=>openScreen(renderHub)}
const _rmH=renderMenu;
renderMenu=function(){_rmH.apply(this,arguments);const p=document.getElementById("pathBox");if(!p||document.getElementById("hubBtn"))return;
  p.insertAdjacentHTML("beforeend",`<button class="btn gold sm" id="hubBtn">Temas · Subjects (Learn or Test Out)</button>`);document.getElementById("hubBtn").onclick=()=>openScreen(renderHub);
  const ex=document.getElementById("exitBtn"),it=ex&&ex.closest(".item");if(it&&!document.getElementById("delSave")){it.insertAdjacentHTML("beforebegin",`<div class="item"><div><span>Borrar partida · Delete Save</span><div class="small muted">Start over from the placement test. Asks twice.</div></div><button class="btn sm" id="delSave" style="border-color:var(--bad);color:var(--bad)">Start Over</button></div>`);
    document.getElementById("delSave").onclick=()=>resetModal(1)}};

/* ---------- 16. Controller conventions from other games, and Steam Deck Verified rules ----------
   Run: hold B (classic RPG), or click the left stick to lock running on (most modern games), or hold Shift.
   Dialogue: hold A or B to speed through text.  World: LT zooms out, RT zooms in (right stick and R3 still work).
   Glyphs: Xbox and Steam Deck share A, B, X, Y; a PlayStation controller switches the prompts to its own symbols.
   Text: Valve asks for no character under 9 px at 1280x800, so small labels grow on full screen.
   Typing: any text box gets an on-screen keyboard the controller can drive, so nothing needs the touchscreen. */
document.head.insertAdjacentHTML("beforeend",`<style>
html body.nopad.hd .btn.sm,html body.nopad.hd .lbl,html body.nopad.hd .chip,html body.nopad.hd .ptag,html body.nopad.hd .pqty,html body.nopad.hd .ribbonname,html body.nopad.hd .small,html body.nopad.hd .muted,html body.nopad.hd .hz-b{font-size:13px!important}
html body.nopad.hd .hz-gl{font-size:12px!important}
html body.nopad .btn.sm,html body.nopad .lbl,html body.nopad .chip,html body.nopad .ptag,html body.nopad .pqty,html body.nopad .ribbonname,html body.nopad .small,html body.nopad .muted,html body.nopad .hz-b{font-size:13px!important}
html body.nopad .hz-gl{font-size:12px!important}
html body.nopad #world .hud .lbl,html body.nopad #world .loc,html body.nopad #world .hud span,html body.nopad #world .hud .chip{font-size:13px!important}
#hzOSK{position:fixed;inset:0;z-index:9500;background:rgba(5,8,16,.55);display:flex;align-items:flex-end}#hzOSK>.stack{width:100%;background:rgba(8,12,24,.97);border-top:2px solid var(--line,#334);padding:10px 12px 14px}
#hzOSK .k{min-width:46px;font-size:17px;text-transform:none}
#hzOSK .wide{min-width:180px}
</style>`);
/* PlayStation glyphs when a Sony pad is in use */
setInterval(()=>{try{const p=[...(navigator.getGamepads?navigator.getGamepads():[])].find(g=>g&&g.connected!==false);window.HZPS=!!(p&&/054c|dualsense|dualshock|wireless controller|playstation|ps[45]/i.test(p.id))}catch(e){}},1000);
/* running */
const VEHS=()=>typeof VEH!=="undefined"?Object.values(VEH):[];
let running=false,runLock=false,shiftRun=false;
function setRun(on){if(on===running)return;running=on;VEHS().forEach(v=>{if(!v||typeof v.dur!=="number")return;if(on&&v._b==null){v._b=v.dur;v.dur=Math.max(60,v.dur*.55)}else if(!on&&v._b!=null){v.dur=v._b;delete v._b}})}
addEventListener("keydown",e=>{if(e.key==="Shift")shiftRun=true});addEventListener("keyup",e=>{if(e.key==="Shift")shiftRun=false});
addEventListener("blur",()=>{shiftRun=false});
/* the controller loop for these extras (padrt keeps doing everything else) */
let prevB={},holdAt=0,ffAt=0;
function extrasTick(t){try{const pads=navigator.getGamepads?[...navigator.getGamepads()].filter(g=>g&&g.connected!==false):[];const pad=window.HZpadM||pads.find(g=>g.mapping==="standard")||pads[0];
  const pr=i=>!!(pad&&pad.buttons[i]&&(pad.buttons[i].pressed||pad.buttons[i].value>.5)),dn=i=>pr(i)&&!prevB[i];
  const inWorld=typeof mode!=="undefined"&&mode==="world"&&!(typeof dlgOpen!=="undefined"&&dlgOpen)&&!document.getElementById("hzOSK");
  if(pad&&inWorld){if(dn(10)){runLock=!runLock;if(typeof toast==="function")toast(runLock?"Correr: on. Click the left stick again to walk.":"Caminar: walking.")}
    if(dn(6)&&window.HZZOOM)HZZOOM.step(-1);if(dn(7)&&window.HZZOOM)HZZOOM.step(1)}
  setRun(inWorld&&(runLock||shiftRun||pr(1)));
  /* hold A or B to fast-forward dialogue */
  if(typeof dlgOpen!=="undefined"&&dlgOpen&&(pr(0)||pr(1))){if(!holdAt)holdAt=t;else if(t-holdAt>380&&t>ffAt){ffAt=t+110;try{advanceDlg()}catch(e){}}}else holdAt=0;
  prevB={};if(pad)pad.buttons.forEach((b,i)=>{prevB[i]=pr(i)})}catch(e){}requestAnimationFrame(extrasTick)}
requestAnimationFrame(extrasTick);
/* on-screen keyboard for text boxes */
const OSK_ROWS=["1 2 3 4 5 6 7 8 9 0","q w e r t y u i o p","a s d f g h j k l ñ","z x c v b n m , . ?","á é í ó ú ü ¿ ¡ ! '"];
let oskTarget=null,oskCaps=false;
function oskOpen(el){oskTarget=el;oskRender();}
function oskClose(){const o=document.getElementById("hzOSK");if(o)o.remove();if(oskTarget)oskTarget.dispatchEvent(new Event("change",{bubbles:true}));oskTarget=null}
function oskType(ch){const el=oskTarget;if(!el)return;if(ch==="⌫")el.value=el.value.slice(0,-1);else el.value+=ch;el.dispatchEvent(new Event("input",{bubbles:true}));const p=document.getElementById("oskPrev");if(p)p.textContent=el.value.slice(-60)||" "}
function oskRender(){let o=document.getElementById("hzOSK");if(!o){o=document.createElement("div");o.id="hzOSK";o.setAttribute("role","dialog");o.setAttribute("aria-label","On-screen keyboard");document.body.appendChild(o)}
  const cap=c=>oskCaps?c.toUpperCase():c;
  o.innerHTML=`<div class="stack" style="gap:6px"><div class="win" id="oskPrev" style="min-height:32px;font-size:17px">${esc((oskTarget&&oskTarget.value||"").slice(-60))||" "}</div>
   ${OSK_ROWS.map(r=>`<div class="row" style="gap:5px;justify-content:center;flex-wrap:nowrap">${r.split(" ").map(c=>`<button class="btn k" data-ok="${esc(cap(c))}">${esc(cap(c))}</button>`).join("")}</div>`).join("")}
   <div class="row" style="gap:6px;justify-content:center"><button class="btn k" id="oskCaps">⇧ ${oskCaps?"abc":"ABC"}</button><button class="btn k wide" data-ok=" ">Espacio · Space</button><button class="btn k" data-ok="⌫">⌫</button><button class="btn gold k" id="oskDone" aria-label="Close">Listo · Done</button></div></div>`;
  o.querySelectorAll("[data-ok]").forEach(b=>b.onclick=()=>oskType(b.dataset.ok));
  document.getElementById("oskCaps").onclick=()=>{oskCaps=!oskCaps;oskRender()};document.getElementById("oskDone").onclick=oskClose}
new MutationObserver(()=>{document.querySelectorAll('#view textarea:not([readonly]),#view input[type=text],#view input:not([type])').forEach(el=>{if(el.id==="rci"||el.dataset.osk)return;el.dataset.osk=1;
  const b=document.createElement("button");b.type="button";b.className="btn sm";b.textContent="⌨ Escribir con el control · Type with controller";b.onclick=()=>oskOpen(el);el.insertAdjacentElement("afterend",b)})}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});

/* ---------- 17. Learning from English: tips, cognate bridges, false friends, shadowing, survival kit ---------- */
const TIPS=[
 ["Sufijos puente","-tion is -ción, -ty is -dad, -ly is -mente, -ous is -oso. One rule unlocks hundreds of words you already know."],
 ["Falsos amigos","Embarazada is pregnant, not embarrassed. Éxito is success, not exit. When a word looks too easy, check it."],
 ["Vocales puras","Spanish has five short, clean vowels. Say «a e i o u» crisp, never sliding like English «oh-oo». It fixes half your accent."],
 ["Sombra (shadowing)","Play a line, then say it with the speaker, same speed and melody. It trains fluency and rhythm faster than reading."],
 ["Bloques, no palabras","Learn whole chunks: «¿me regala…?», «con mucho gusto», «qué pena con usted». Fluent speakers glue chunks, they don't build word by word."],
 ["No traduzcas","English has one «to be». Spanish has ser (what it is) and estar (how or where it is right now). Think about the situation, not the English."],
 ["Usted primero","In Cartagena, start with usted for elders and strangers. Wait for «tutéame» before switching to tú."],
 ["Repaso espaciado","Misses come back in the Clinic on later days on purpose. Remembering after a gap is what moves a word into long-term memory."],
 ["Narra tu día","While you walk or drive, describe what you're doing in simple Spanish: «Estoy manejando. Voy a la base.» Tiny, daily output beats rare long sessions."],
 ["Úsalo hoy","Text Emily one sentence with something you learned today. Using a phrase with a real person makes it stick."],
 ["La -s costeña","Costeños soften or drop a final -s: «¿cómo estás?» sounds like «¿cómo ehtá?». Listen for it, but say the -s yourself until it feels natural."],
 ["Cognados de fe","Church words are often cognates: liturgia, resurrección, bendición, comunión. Your faith vocabulary is already half there."],
 ["Errores = datos","A miss isn't failure. It shows the game exactly what to bring back. Guessing «No sé» is better than a lucky guess."],
 ["Escucha primero","Before reading the English, listen to the line once. Your ear has to catch up to your eyes."]];
const dayIdx=()=>{const d=new Date();return (d.getFullYear()*372+d.getMonth()*31+d.getDate())%TIPS.length};
/* survival lessons that live in later chapters but belong at A1 */
const EARLY_T=[["12K","Pedir que repitan · Asking people to repeat"],["12B","Pedir con cortesía · Ordering politely"],["18C","Usted y tú · Usted vs. tú"],["19D","Números, fechas y hora · Numbers, dates, time"],["24D","Palabras para preguntar · Question words"],["12C","Palabras de todos los días · Everyday words"]];
/* bridges: cognate rules and false friends */
const BR=[
 ["nation","nación",["natión","nacion","naciona"],"-tion → -ción, with an accent."],
 ["information","información",["informatión","informacion","informasión"],"-tion → -ción."],
 ["city","ciudad",["citidad","ciudado","citad"],"-ty → -dad."],
 ["university","universidad",["universitad","universidá","universito"],"-ty → -dad."],
 ["possible","posible",["possible","posibel","posiblo"],"Spanish rarely doubles an s."],
 ["finally","finalmente",["finalmento","finaly","finalamente"],"-ly → -mente."],
 ["famous","famoso",["famouso","famoz","famosio"],"-ous → -oso."],
 ["artist","artista",["artisto","artiste","artistica"],"-ist → -ista, same word for men and women."],
 ["to organize","organizar",["organizer","organisar","organizir"],"-ize → -izar."],
 ["different","diferente",["diferento","deferente","differente"],"-ent → -ente, one f."],
 ["important","importante",["importanto","importent","importand"],"-ant → -ante."],
 ["television","televisión",["televition","televisíon","telefisión"],"-sion → -sión."]];
const FF=[
 ["embarazada","pregnant",["embarrassed","ashamed","tired"]],["éxito","success",["exit","excitement","effort"]],["librería","bookstore",["library","bookshelf","notebook"]],
 ["actualmente","currently",["actually","exactly","recently"]],["realizar","to carry out",["to realize","to remember","to relax"]],["asistir","to attend",["to assist","to insist","to resist"]],
 ["constipado","has a cold",["constipated","confused","stuck"]],["molestar","to bother",["to molest","to mock","to move"]],["recordar","to remember",["to record","to reward","to report"]],["carpeta","folder",["carpet","car park","curtain"]]];
let BQ=null;
function bridges(){const qs=shuf([...shuf(BR).slice(0,6).map(b=>({q:`¿Cómo se dice «${b[0]}» en español?`,a:b[1],w:b[2],why:b[3]})),...shuf(FF).slice(0,4).map(f=>({q:`«${f[0]}» means…`,a:f[1],w:f[2],why:"Falso amigo: it looks like English but means something else."}))]);
  BQ={qs,i:0,right:0,last:null};openScreen(brRender)}
function brRender(){const q=BQ.qs[BQ.i];if(!q)return brDone();const opts=shuf([q.a,...q.w]);BQ.opts=opts;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Puentes del inglés · English bridges</h1><span class="chip">${BQ.i+1}/${BQ.qs.length}</span></div>
   ${BQ.last?`<div class="win small" style="border-color:${BQ.last.ok?"var(--good)":"var(--bad)"}">${BQ.last.ok?"¡Eso es!":"Era: "+esc(BQ.last.a)+"."} ${esc(BQ.last.why)}</div>`:`<div class="small muted">Your English is a head start: most long words follow a few rules. Watch out for false friends.</div>`}
   <div class="slab">${esc(q.q)}</div><div class="opts">${opts.map((o,k)=>`<button class="opt" data-br="${k}"><span class="k">${"ABXY"[k]}</span><span>${esc(o)}</span></button>`).join("")}</div></div>`;
  view.querySelectorAll("[data-br]").forEach(b=>b.onclick=()=>{const ok=BQ.opts[+b.dataset.br]===q.a;if(ok)BQ.right++;BQ.last={ok,a:q.a,why:q.why};BQ.i++;brRender()})}
function brDone(){gainXP(5*BQ.right);save();view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">${BQ.right}/${BQ.qs.length} puentes</h1><div class="win">${BQ.last?`${BQ.last.ok?"¡Eso es!":"Era: "+esc(BQ.last.a)+"."} ${esc(BQ.last.why)}`:""}</div>
  <div class="small muted">+${5*BQ.right} XP. Every new round mixes different words, so play it again any time.</div><button class="btn gold wide" id="brAgain">Otra ronda · Another round</button><button class="btn wide" id="brBack">Volver · Back</button></div>`;
  document.getElementById("brAgain").onclick=bridges;document.getElementById("brBack").onclick=()=>openScreen(renderHub)}
window.HZbridges=bridges;
/* shadowing: the line plays three times with room to repeat it out loud */
function shadow(t){if(!VMAP[(t||"").trim()]){sayES(t);return}const L=lineLen(t);[0,1,2].forEach(i=>setTimeout(()=>playLine(t),i*(L*2+1.1)*1000));toast("Sombra: say it with the speaker, three times.")}
window.HZshadow=shadow;
new MutationObserver(()=>{view.querySelectorAll("[data-say]:not([data-sh]),#dtSay:not([data-sh])").forEach(b=>{b.dataset.sh=1;const sb=document.createElement("button");sb.className="btn sm";sb.style.alignSelf="flex-start";sb.textContent="🎙 Sombra ×3 · Shadow";
  sb.onclick=()=>{const card=b.closest(".win");const line=card&&[...card.querySelectorAll("div")].find(d=>d.children.length===0&&/^«[\s\S]+»$/.test(d.textContent.trim()));if(line)shadow(line.textContent.trim().slice(1,-1))};b.insertAdjacentElement("afterend",sb)})}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});
/* menu: tip of the day, survival kit while you're new, and the bridges drill in Subjects */
const _rmT=renderMenu;
renderMenu=function(){_rmT.apply(this,arguments);const p=document.getElementById("pathBox");if(!p||document.getElementById("tipBox"))return;const t=TIPS[dayIdx()];
  p.insertAdjacentHTML("afterend",`<div class="win stack" id="tipBox" style="gap:4px"><div class="row" style="justify-content:space-between"><b>Truco del día · ${esc(t[0])}</b><button class="btn sm" id="tipNext">Otro · Next tip</button></div><div class="small" id="tipTxt">${esc(t[1])}</div></div>`);
  let ti=dayIdx();document.getElementById("tipNext").onclick=()=>{ti=(ti+1)%TIPS.length;document.querySelector("#tipBox b").textContent="Truco del día · "+TIPS[ti][0];document.getElementById("tipTxt").textContent=TIPS[ti][1]};
  if(curFL()<=2&&!document.getElementById("kitBox")){p.insertAdjacentHTML("beforeend",`<div class="stack" id="kitBox" style="gap:4px;margin-top:6px"><div class="lbl">Kit de supervivencia · Survival kit</div><div class="small muted">Five short lessons every beginner needs first, open now.</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px">${EARLY_T.filter(([l])=>LBY[l]).map(([l,n])=>`<button class="btn sm" data-kit="${l}" style="text-align:left">${esc(n)}</button>`).join("")}</div></div>`);
    p.querySelectorAll("[data-kit]").forEach(b=>b.onclick=()=>openBrief(b.dataset.kit))}};
const _rh=renderHub;window.renderHub=renderHub=function(){_rh.apply(this,arguments);const f=view.querySelector(".small.muted");if(!f||document.getElementById("brCard"))return;
  f.insertAdjacentHTML("afterend",`<div class="win stack" id="brCard" style="gap:6px"><div><b>Puentes del inglés</b><div class="small muted">English bridges: cognate rules and false friends. Great on day one.</div></div><button class="btn gold" id="brGo">Practicar · Practice</button></div>`);document.getElementById("brGo").onclick=bridges};

/* ---------- 18. Every character the same size ----------
   Painted townspeople are scaled to one standard height (24 pixels, the same as you and Emily). The eleven characters that never
   had a painted sprite (Don Gustavo and the Cartagena street characters) get pixel figures built on the same 10x24 frame. */
[["ct_pescador","#3E6E8D"],["ct_guia","#C9A228"],["ct_vecina","#C0567B"]].forEach(([id,c])=>{const n=NPCS.find(x=>x.id===id);if(n)n.c=c});
const GEN={
 hale:{g:"m",shirt:"#5A3A22",skin:"#F3D3B5",hair:"#E8E8E8",bald:1,stache:1},
 ct_palenquera:{g:"f",shirt:"#E0457B",skin:"#6B432C",hair:"#1b1416"},
 ct_tintero:{g:"m",shirt:"#7A4A2B",skin:"#A0703A",hair:"#1b1416",hat:"blackcap"},
 ct_moto:{g:"m",shirt:"#2B3A55",skin:"#8a5a3c",hair:"#1b1416",hat:"helmet"},
 ct_coco:{g:"m",shirt:"#2E8B57",skin:"#A0703A",hair:"#1b1416",hat:"woodboonie"},
 ct_guia:{g:"m",shirt:"#C9A228",skin:"#C68E5E",hair:"#2b1d14",hat:"tanboonie"},
 ct_muralista:{g:"f",shirt:"#9B59B6",skin:"#8D5524",hair:"#2b1d14"},
 ct_pescador:{g:"m",shirt:"#3E6E8D",skin:"#6B432C",hair:"#1b1416",hat:"boonie",stache:1},
 ct_sombrerero:{g:"m",shirt:"#F2E6C9",skin:"#A0703A",hair:"#1b1416",hat:"tanboonie"},
 ct_champeta:{g:"m",shirt:"#E67E22",skin:"#4a2f1f",hair:"#141016"},
 ct_vecina:{g:"f",shirt:"#C0567B",skin:"#D8A47F",hair:"#2b1d14"}};
const GENC={};Object.entries(GEN).forEach(([id,o])=>{const n=NPCS.find(x=>x.id===id);if(n)GENC[n.c]=o});
const GSPR={};
function genSprite(o,view){const key=JSON.stringify(o)+view;if(GSPR[key])return GSPR[key];
  const grid=o.g==="f"?GR[view==="b"?"em_b":"em_f"]:GR["me_"+view];const sh=o.shirt,sk=o.skin,hr=o.hair;
  const map=o.g==="f"?{r:sh,R:tint(sh,.35),c:tint(sh,.55),e:sk,E:tint(sk,-.15),b:hr,B:tint(hr,.25),d:"#23212a"}
   :{p:sh,P:tint(sh,.18),w:tint(sh,-.3),l:tint(sh,.3),s:sk,S:tint(sk,-.2),m:o.stache?(o.bald?"#d8d8d8":"#221814"):sk,h:o.bald?sk:hr,H:o.bald?tint(sk,.15):tint(hr,.2)};
  const c=document.createElement("canvas");c.width=10;c.height=28;const g=c.getContext("2d");
  grid.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch===".")return;g.fillStyle=map[ch]||SP[ch];g.fillRect(x,y+4,1,1)}));
  if(o.hat&&o.g==="m")hatPix(o.hat).forEach(([x,y,col])=>{if(x<0||x>9||y<-4)return;g.fillStyle=col;g.fillRect(x,y+4,1,1)});
  return GSPR[key]=c}
const _dpG=drawPerson;
drawPerson=function(px,py,s,shirt,dir,frame){const o=GENC[shirt];if(!o||cx!==cv.getContext("2d"))return _dpG.apply(this,arguments);
  const v=dir==="up"?"b":(dir==="left"||dir==="right")&&o.g==="m"?"r":"f",im=genSprite(o,v);const c=cx,w=Math.round(10*s),h=Math.round(28*s),x=Math.round(px+8*s-w/2),y=Math.round(py+15.5*s-h-(frame?s*.5:0));
  c.save();c.fillStyle="rgba(10,14,30,.3)";c.beginPath();c.ellipse(px+8*s,py+15.3*s,4.2*s,1.3*s,0,0,Math.PI*2);c.fill();c.imageSmoothingEnabled=false;
  if(dir==="left"&&v==="r"){c.translate(x+w,y);c.scale(-1,1);c.drawImage(im,0,0,w,h)}else c.drawImage(im,x,y,w,h);c.restore()};

/* ---------- 19. People adapt to your Spanish ----------
   A1: conversations are short (up to 3 turns), you get 3 choices instead of 4, and recorded voices play a little slower.
   A2: full conversations, 4 choices, voices close to normal.
   B1: people start using everyday coastal shortcuts (pa').
   B2 and C1: they talk like real costeños (usté, 'tá, cansao, verdá, na', má'); the standard Spanish is in the help line (Y, or ¿Qué dijo?).
   Street characters also comment on your level the first time they see you at each new level. */
const NOTL="(?<![A-Za-zÁÉÍÓÚáéíóúÑñÜü])",NOTR="(?![A-Za-zÁÉÍÓÚáéíóúÑñÜü])";
const W=(w)=>new RegExp(NOTL+w+NOTR,"g");
function costeno(t,fl){if(fl<2||!t)return t;let s=t.replace(W("para"),"pa'").replace(W("Para"),"Pa'");
  if(fl>=3){s=s.replace(W("usted"),"usté").replace(W("Usted"),"Usté").replace(W("está"),"'tá").replace(W("Está"),"'Tá").replace(W("nada"),"na'").replace(W("más"),"má'").replace(W("pues"),"pue'")
    .replace(W("verdad"),"verdá").replace(W("Verdad"),"Verdá").replace(W("todo"),"to'o").replace(/([A-Za-zñáéíóú]{3,})ado(?![A-Za-zñáéíóú])/g,"$1ao")}
  return s}
window.HZcosteno=costeno;
const ORIG={};
function adaptScene(key){const S0=ORIG[key]||(ORIG[key]=SCN[key]);if(!S0||!S0.rounds||!S0.rounds.length||!S0.rounds[0].ok)return;const fl=curFL();
  let rounds=S0.rounds.map(r=>{const r2=Object.assign({},r);if(fl<=1&&r.wrong&&r.wrong.length>2)r2.wrong=r.wrong.slice(0,2);
    if(r.say){const t=costeno(r.say,fl);if(t!==r.say){r2.say=t;if(VMAP[r.say])VMAP[t]=VMAP[r.say];r2.en="Estándar: «"+r.say+"» · "+(r.en||"");ENSET.add(r2.en.trim())}}return r2});
  if(fl<=1&&rounds.length>3)rounds=rounds.slice(0,3);
  const S=Object.assign({},S0,{rounds});if(fl<=1&&!S.ordered)S.pick=Math.min(S.pick||rounds.length,3);SCN[key]=S}
const _ssL=startScene;startScene=function(key){try{adaptScene(key)}catch(e){}return _ssL.apply(this,arguments)};
/* recorded voices: slower for beginners */
window.HZrate=()=>({1:.86,2:.93,3:1,4:1,5:1.04})[curFL()]||1;
/* dialogue: level remarks from street characters, costeño speech at high levels */
const LVL={1:["Tranquilo, te hablo despacito.","Easy, I'll talk slowly."],2:["Vas bien. Ahora te hablo normal, ¿listo?","You're doing well. I'll talk normally now, OK?"],
 3:["¡Ey, ya te defiendes en español!","Hey, you get by in Spanish now!"],4:["¡Erda, ya hablas como uno de aquí!","Wow, you already talk like someone from here!"],5:["¡Ajá, mi llave! ¿Seguro que no eres costeño?","Ha, buddy! Are you sure you're not from the coast?"]};
const ENCN=new Set(NPCS.filter(n=>/^ct_/.test(n.id)).map(n=>n.n));
const looksES=t=>/[¿¡ñáéíóú]/.test(t)&&!/\b(the|you|your|and|this|with|that|is|are|to)\b/i.test(t);
if(!st.prog.npcLv)st.prog.npcLv={};
const _dlgL=dialog;dialog=function(lines,cb){try{const fl=curFL();if(Array.isArray(lines)&&lines.length){
  lines=lines.map(l=>l&&l.t&&l.who&&looksES(l.t)?Object.assign({},l,{t:costeno(l.t,fl)}):l);
  const who=lines[0]&&lines[0].who;if(who&&ENCN.has(who)&&st.prog.npcLv[who]!==fl){st.prog.npcLv[who]=fl;const v=LVL[fl];lines=[{who,t:v[0]+(fl<=2?" ("+v[1]+")":"")},...lines]}}}catch(e){}
  return _dlgL.call(this,lines,cb)};

/* ---------- 20. Field monsters test at your level ----------
   Questions come only from lessons open at your level (plus the survival kit). About 60% are from your current level
   and the rest review earlier levels. Beginners face fewer questions and weaker, more common monsters; higher levels
   bring longer fights, harder hits and rarer monsters. */
const WILDN={1:3,2:4,3:4,4:5,5:5},WILDATK={1:3,2:4,3:5,4:6,5:7};
const WILDRAR={1:{C:1,U:.15},2:{C:1,U:1,R:.2},3:{C:1,U:1,R:1,E:.3},4:{C:.7,U:1,R:1.3,E:.8},5:{C:.5,U:1,R:1.5,E:1.4}};
const itemOpen=it=>it&&(chOpen(it.ch)||EARLY.includes(it.lid));
const itemLv=it=>EARLY.includes(it.lid)?1:(CHLV[it.ch]||1);
function wildPool(fl){const open=ITEMS.filter(itemOpen);const seen=it=>st.seen[it.id]||st.stars[it.lid];
  const tier=a=>{const s=a.filter(seen);return s.length>=6?s:a};
  const cur=tier(open.filter(it=>itemLv(it)===fl)),low=tier(open.filter(it=>itemLv(it)<fl));
  const pick=a=>window.adaptivePick?adaptivePick(a):shuffle(a);
  const n=WILDN[fl]||4,nCur=low.length?Math.ceil(n*.6):n;
  const due=(typeof dueWounds==="function"?dueWounds():[]).map(id=>IBY[id]).filter(itemOpen);
  const out=shuffle(due).slice(0,fl<=1?1:2).concat(pick(cur).slice(0,nCur),pick(low),pick(cur)).filter((v,i,a)=>v&&a.indexOf(v)===i).slice(0,n);
  return out.length?out:shuffle(open).slice(0,n)}
window.HZwildPool=wildPool;
const _rollS=rollSpecies;
rollSpecies=function(){const w=WILDRAR[curFL()];if(!w)return _rollS();const f=featuredSp();
  const ws=SPECIES.map((s,i)=>i===GOLD_SP?0:RAR[s.r].w*(w[s.r]||0)*(i===f?3:1));const tot=ws.reduce((a,b)=>a+b,0);if(!tot)return _rollS();
  let r=Math.random()*tot;for(let i=0;i<ws.length;i++){if((r-=ws[i])<0)return i}return 0};
wildEncounter=function(){sfx.enc();const fl=curFL(),pool=wildPool(fl);
  const flash=document.createElement("div");flash.className="overlay";flash.style.background="#FFFFFF";flash.style.transition="opacity .4s";document.body.appendChild(flash);setTimeout(()=>{flash.style.opacity=0},80);setTimeout(()=>flash.remove(),500);
  const gold=Math.random()<.08*(1+modLv("treasure"));
  setTimeout(()=>{startBattle({mode:"wild",title:(gold?"¡Duende Dorado!":"El potrero")+" · "+LVN[fl],items:pool,requeue:false,atk:WILDATK[fl]||4,golden:gold,wildLv:fl});
    if(gold){battle.foe={n:"Golden Gremlin",seed:777,col:"#FFC93C",boss:false,sp:GOLD_SP};renderBattle();sfx.rank();toast("¡Un Duende Dorado! Triple pesos if you beat it.")}},220)};

/* ---------- 21. Controller status in Settings ----------
   A small pill under Settings names the controller the game sees and whether gamepad mode is on, with a Steam Deck setup tip. */
window.HZmenuOpen=()=>typeof mode!=="undefined"&&mode==="screen"&&typeof screen!=="undefined"&&screen===renderMenu;
document.head.insertAdjacentHTML("beforeend",`<style>#hzPadPill{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:2px 0 6px}#hzPadPill .pp{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:13px;font-weight:600;border:2px solid var(--line,#33406a);background:rgba(255,255,255,.04)}#hzPadPill .pp.on{border-color:#2ea043;color:#7ee787}#hzPadPill .pp .dot{width:8px;height:8px;border-radius:50%;background:#8b93a7}#hzPadPill .pp.on .dot{background:#3fb950}</style>`);
function padPillHTML(){const i=window.HZpadInfo,on=!!(i&&i.active),nm=i?(window.HZpadName?HZpadName(i):i.id):"";
  const head=i?`<span class="pp ${on?"on":""}"><span class="dot"></span>🎮 ${esc(nm)}${i.count>1?" +"+(i.count-1):""} · ${on?"Gamepad Active":"Connected (press any button)"}</span><span class="small muted">${esc(i.mapping==="standard"?"Standard layout":i.mapping==="xpad"?"Linux layout, auto-mapped":"Raw layout")}</span>`
   :`<span class="pp"><span class="dot"></span>🎮 No controller yet · press any button on it</span>`;
  return head+`<div class="small muted" style="flex-basis:100%">Steam Deck: play in Gaming Mode with the "Gamepad with Joystick Trackpad" layout so Steam sends the real controller, not Desktop mouse emulation.</div>`}
function padPill(){if(!window.HZmenuOpen())return;const h=[...view.querySelectorAll("h2")].find(x=>x.textContent.trim()==="Settings");if(!h)return;
  let p=document.getElementById("hzPadPill");if(!p){p=document.createElement("div");p.id="hzPadPill";h.insertAdjacentElement("afterend",p)}
  const html=padPillHTML();if(p.dataset.h!==html){p.dataset.h=html;p.innerHTML=html}}
const _rmPP=renderMenu;renderMenu=function(){const r=_rmPP.apply(this,arguments);try{padPill()}catch(e){}return r};
setInterval(()=>{try{padPill()}catch(e){}},1000);
/* X / L3 in battle: speak the Spanish side once (the question while answering; after answering, the answer if the question is English) */
const ESRX=/[¿¡ñáéíóúü]|\b(el|la|los|las|un|una|que|de|en|es|está|estoy|soy|yo|tú|usted|por|para|con|me|te|se|muy|qué|cómo|dónde)\b/i;
const ENW=/\b(the|you|your|what|which|how|is|are|does|do|say|says|asks|best|answer|right|now|when|was|were|it|to|and|of|in|a|an)\b/i;
function esPart(t){t=t||"";const qs=t.match(/«[^»]+»/g);if(qs)return qs.map(x=>x.slice(1,-1)).join(" ");return ESRX.test(t)&&!ENW.test(t)?t:""}
const _hzx=window.HZx;window.HZx=function(){try{if(typeof battle!=="undefined"&&battle&&battle.active&&typeof mode!=="undefined"&&mode==="battle"){
  const q=battle.queue&&battle.queue[battle.i],it=q&&q.it;const qt=(q&&q.q)||(it&&it.q)||"",at=(it&&it.a)||"";
  const t=esPart(qt)||(battle.phase!=="q"?esPart(at)||at:"")||qt;if(t){sayES(t);return}}}catch(e){}return _hzx.apply(this,arguments)};

/* ---------- 22. Conversation rubric (CEFR + ACTFL) ----------
   Every battle answer and every Dilo tú build is logged with three things: right or wrong, whether it was unaided
   (Recall first, English hidden, or built yourself) and how fast it came.
   Moving up a level now takes the bosses AND three checks at your level: 85% accuracy, unaided recall, and speed.
   Levels you already reached are never taken away. */
const STG={0:["Etapa 0","A0 → A1","Novice-Low → Novice-Mid","Greet people, say who you are, ask for help and repetition, use polite formulas."],
 1:["Etapa 1","A1 Functional","Novice-Mid → Novice-High","Handle daily needs: order food and coffee, prices and time, family words, with memorized chunks."],
 2:["Etapa 2","A2 Conversation starter","Intermediate-Low","Ask and answer simple questions; talk about routines, plans and past events; ask people to repeat."],
 3:["Etapa 3","B1 Everyday conversation","Intermediate-Mid → High","Keep an everyday chat going across past, present and future; explain why; recover when stuck."],
 4:["Etapa 4","B2 Fluent costeño","Advanced-Low → Mid","Follow natural-speed coastal Spanish and talk about most topics with ease."],
 5:["Etapa 5","C1 Like you're at home","Advanced-High","Follow and join anything at the family table."]};
const RGATE={1:{acc:.85,un:.75,unN:15,ms:12000},2:{acc:.85,un:.75,unN:20,ms:10000},3:{acc:.85,un:.85,unN:25,ms:8000},4:{acc:.85,un:.85,unN:25,ms:7000}};
if(!st.rub)st.rub={e:[]};if(!st.prog.gate)st.prog.gate={};
if(st.prog.gateFloor==null){st.prog.gateFloor=Math.max(st.prog.lastFL||0,curFL());save()}
function rubLog(it,ok,un,ms){if(!it)return;st.rub.e.push({l:itemLv(it),k:EARLY.includes(it.lid)?1:0,ok:ok?1:0,u:un?1:0,ms:ms>0&&ms<60000?Math.round(ms):0});if(st.rub.e.length>500)st.rub.e.splice(0,st.rub.e.length-500);rubC=null}
let rubC=null;
function rubric(L){if(!rubC||rubC.n!==st.rub.e.length)rubC={n:st.rub.e.length,r:{}};if(rubC.r[L])return rubC.r[L];const g=RGATE[L]||RGATE[4],E=st.rub.e;
  const at=E.filter(e=>e.l===L).slice(-40),acc=at.length?at.filter(e=>e.ok).length/at.length:0;
  const un=E.filter(e=>e.u&&e.l<=L).slice(-Math.max(30,g.unN)),unv=un.length?un.filter(e=>e.ok).length/un.length:0;
  const sp=E.filter(e=>e.l===L&&e.ok&&e.ms&&!e.u).slice(-30).map(e=>e.ms).sort((a,b)=>a-b),med=sp.length?sp[Math.floor(sp.length/2)]:0;
  const r={acc:{v:acc,n:at.length,need:g.acc,minN:20,pass:at.length>=20&&acc>=g.acc},un:{v:unv,n:un.length,need:g.un,minN:g.unN,pass:un.length>=g.unN&&unv>=g.un},
   sp:{v:med,n:sp.length,need:g.ms,minN:10,pass:sp.length>=10&&med<=g.ms}};r.pass=r.acc.pass&&r.un.pass&&r.sp.pass;return rubC.r[L]=r}
function entry(){const E=st.rub.e.filter(e=>e.k).slice(-30);const v=E.length?E.filter(e=>e.ok).length/E.length:0;return{v,n:E.length,pass:E.length>=15&&v>=.85}}
function gateOK(L){if(st.prog.gate[L])return true;if(rubric(L).pass){st.prog.gate[L]=1;save();return true}return false}
const _curFLg=curFL;
curFL=function(){let fl=1;while(fl<5&&bossesAt(fl)>=NEED[fl]&&gateOK(fl))fl++;return Math.max(fl,st.prog.placed||0,st.prog.gateFloor||0)};
window.HZFL=curFL;window.HZrubric=rubric;
/* log battle answers */
const _ansR=answer;answer=function(k){const b=battle;let q=null,ms=0,un=false;try{if(b&&b.phase==="q"&&b.mode!=="medic"){q=b.queue[b.i];ms=b.qShown?Date.now()-b.qShown:0;
    const hid=document.body.classList.contains("hz-hideen")||(document.body.classList.contains("hz-noen")&&!document.body.classList.contains("hz-showen"));
    un=!!(q&&(q.recall||(hid&&!!esPart(q.q))));if(b._lf===b.i)ms=0}}catch(e){}
  const r=_ansR.apply(this,arguments);try{if(q&&b.pick===k)rubLog(q.it,b.lastOk,un,un?0:ms)}catch(e){}return r};
/* log Dilo tú builds as unaided */
const _dtDone=dtDone;dtDone=function(){try{const lv=Math.max(1,curFL()),n=DT.rs.length;for(let i=0;i<n;i++)st.rub.e.push({l:lv,k:0,ok:i<DT.right?1:0,u:1,ms:0});rubC=null;save()}catch(e){}return _dtDone.apply(this,arguments)};
/* listen-first: at A2 and up, some Spanish prompts play their audio as the question appears (text stays visible) */
const LFP={2:.3,3:.4,4:.5,5:.5};
function lfReveal(){const b=battle;if(!b||b._lf!==b.i||b._lfShown)return;b._lfShown=true;clearTimeout(b._lfT);const s=view.querySelector(".slab.hz-lf");if(s)s.classList.remove("hz-lf")}
const _rbLF=renderBattle;renderBattle=function(){const r=_rbLF.apply(this,arguments);try{const b=battle,fl=curFL();
  if(b&&b.active&&b.phase==="q"&&b.mode!=="medic"){const q=b.queue[b.i];
    if(b._lfDone!==b.i){b._lfDone=b.i;b._lfShown=false;if(fl>=2&&q&&!q.recall&&esPart(q.q)&&Math.random()<(LFP[fl]||0)){b._lf=b.i;b._lfShown=true;sayES(esPart(q.q))}}
    }}catch(e){}return r};
const _hzyLF=window.HZy;window.HZy=function(){const b=typeof battle!=="undefined"&&battle;if(b&&b._lf===b.i&&!b._lfShown&&b.phase==="q"){lfReveal();return}return _hzyLF.apply(this,arguments)};
/* readiness card in the menu */
const pct=v=>Math.round(v*100)+"%";
function rubRow(ok,label,val,need,how){return `<div class="row" style="gap:8px;align-items:flex-start"><span class="chip ${ok?"good":""}" style="min-width:26px;text-align:center">${ok?"✓":"·"}</span><div style="flex:1;min-width:0"><b>${label}</b> <span class="small">${val}</span><div class="small muted">${need}${how?" · "+how:""}</div></div></div>`}
const _rmR=renderMenu;renderMenu=function(){const r=_rmR.apply(this,arguments);try{const p=document.getElementById("pathBox");if(p&&!document.getElementById("rubBox")){
  const fl=curFL(),en=entry(),stg=fl===1&&!en.pass?0:fl,S=STG[stg],g=RGATE[fl],R=fl<5?rubric(fl):null,have=bossesAt(fl),need=NEED[fl];
  let h=`<div class="win stack" id="rubBox" style="gap:6px"><div class="row" style="justify-content:space-between;gap:6px;flex-wrap:wrap"><b>Conversación · ${S[0]}</b><span class="chip">${S[1]} · ACTFL ${S[2]}</span></div><div class="small">Can do: ${S[3]}</div>`;
  if(fl===1)h+=rubRow(en.pass,"Entrada (A0 → A1): survival kit",en.n?pct(en.v)+" of "+en.n:"not started","Goal 85% on at least 15 survival-kit answers","");
  if(R){h+=`<div class="small" style="margin-top:2px">To reach ${LVN[fl+1]}: ${Math.min(have,need)}/${need} bosses${st.prog.gate[fl]?" · checks passed ✓":" and these three checks"}</div>`;
    if(!st.prog.gate[fl]){h+=rubRow(R.acc.pass,"Accuracy at "+LVN[fl],R.acc.n?pct(R.acc.v)+" of last "+R.acc.n:"no answers yet","Goal 85% over at least 20 answers","");
    h+=rubRow(R.un.pass,"Unaided recall",R.un.n?pct(R.un.v)+" of "+R.un.n:"none yet","Goal "+pct(R.un.need)+" on at least "+R.un.minN,"Turn on Recall first in a battle, hide English (Y), build with Dilo tú");
    h+=rubRow(R.sp.pass,"Speed",R.sp.n?(R.sp.v/1000).toFixed(1)+" s typical":"no data yet","Goal "+(g.ms/1000)+" s or less on right answers","Stuck? Use a repair phrase, then answer")}}
  else h+=`<div class="small">Top level. Keep the streak alive at the family table.</div>`;
  p.insertAdjacentHTML("afterend",h+`</div>`)}}catch(e){}return r};

/* ---------- 23. Guided route, thinking tracks (Language Transfer style) and listening (Dreaming Spanish style) ----------
   Ruta: one ordered path through everything at your level. X (Siguiente paso) always opens the next step.
   Pensar: build sentences step by step from what you already know (English look-alikes, a few key verbs). You think the
   answer, say it out loud, then check. Misses come back a few steps later.
   Escucha: short stories narrated in Spanish with pictures, at your level, then three questions in Spanish. Every minute you
   listen (in the game or outside it) counts toward a listening-hours roadmap. */
const LT=[
 {id:"lt1",lv:1,t:"Palabras que ya sabes: -al, -ible, -ante",intro:"Thousands of English words ending in -al, -ible and -ant are almost the same in Spanish. You already know them; you just say them the Spanish way. We'll build sentences from them one small step at a time. Think each answer, say it out loud, then check.",
  s:[["normal","normal","Words ending in -al usually stay the same. Stress the end: nor-MAL."],["It's normal","Es normal","Es = it is, for what something is."],["It's not normal","No es normal","No goes right before the verb."],["possible","posible","-ible stays -ible, with one s."],["It's possible","Es posible",""],["It's not possible","No es posible",""],["for me","para mí","Mí takes an accent after para."],["It's not possible for me","No es posible para mí",""],["important","importante","-ant often becomes -ante: importante, elegante."],["It's very important","Es muy importante","Muy = very."],["It's very important for me","Es muy importante para mí",""],["Is it possible?","¿Es posible?","A question can keep the same words; your voice rises at the end."],["Is it possible for Emily?","¿Es posible para Emily?",""],["It's normal; it's not important","Es normal; no es importante",""]]},
 {id:"lt2",lv:1,t:"Quiero, puedo, tengo que",intro:"Three verbs open almost every door: quiero (I want), puedo (I can), tengo que (I have to). After them, the next verb stays in its basic form. Many basic forms are just English plus -ar: visitar, practicar, preparar.",
  s:[["I want","Quiero",""],["to visit","visitar","Many -ar verbs are the English verb plus -ar."],["I want to visit","Quiero visitar","After quiero, the next verb stays basic."],["I want to visit Cartagena","Quiero visitar Cartagena",""],["to practice","practicar",""],["I want to practice Spanish","Quiero practicar español",""],["I can","Puedo",""],["I can't","No puedo",""],["I can't practice today","No puedo practicar hoy","Hoy = today."],["I have to","Tengo que","Tengo que + basic verb = I have to."],["I have to prepare the food","Tengo que preparar la comida",""],["Do you want to practice? (usted)","¿Quiere practicar?","With usted, use the same form as él and ella."],["Can you repeat it? (usted)","¿Puede repetirlo?","Lo can join the end of the basic verb."]]},
 {id:"lt3",lv:1,t:"-tion es -ción",intro:"English -tion is Spanish -ción, and those words are feminine: la. That one rule gives you hundreds of words today.",
  s:[["the nation","la nación","-tion becomes -ción, and it's la."],["the conversation","la conversación",""],["the information","la información",""],["I need","Necesito",""],["I need the information","Necesito la información",""],["the situation","la situación",""],["It's a difficult situation","Es una situación difícil","Describing words usually come after the noun."],["I have a reservation","Tengo una reservación","In Colombia you'll also hear una reserva."],["the celebration","la celebración",""],["The celebration is tonight","La celebración es esta noche","Events use es for when and where they happen."],["I want a conversation with Baye","Quiero una conversación con Baye",""]]},
 {id:"lt4",lv:2,t:"Ser y estar sin tablas",intro:"Spanish splits English \"to be\" in two. Don't memorize a table. Ask one question: is it what something is, or how or where it is right now?",
  s:[["I'm tired (right now)","Estoy cansado","A state right now: estar."],["I'm tall","Soy alto","What you are: ser."],["Emily is in Cartagena","Emily está en Cartagena","Where people and things are: estar."],["Emily is from Cartagena","Emily es de Cartagena","Where someone is from: ser."],["The food is ready","La comida está lista","Ready right now: estar."],["Colombian food is delicious (in general)","La comida colombiana es deliciosa","A general fact: ser."],["This soup is delicious (tasting it now)","Esta sopa está deliciosa","How it tastes right now: estar."],["We're at home","Estamos en la casa",""],["We're a family","Somos una familia",""],["Are you okay? (usted)","¿Está bien?",""],["It's hot today","Hace calor hoy","Weather uses hacer."],["I'm hot","Tengo calor","Your body feeling hot: tener calor."]]},
 {id:"lt5",lv:2,t:"El pasado con -é y -ó",intro:"For -ar verbs, \"I did\" ends in -é and \"he, she, you did\" ends in -ó. Lean on that last syllable. For -er and -ir verbs it's -í and -ió.",
  s:[["I visited","Visité","Stress the end: vi-si-TÉ."],["I visited Cartagena","Visité Cartagena",""],["Emily visited","Emily visitó",""],["I prepared the food","Preparé la comida",""],["Rina prepared the food","Rina preparó la comida",""],["Yesterday I talked with Baye","Ayer hablé con Baye",""],["Did you talk with Baye? (usted)","¿Habló con Baye?","Usted uses the same -ó form."],["I didn't talk with him","No hablé con él",""],["I ate","Comí","-er and -ir: -í for I."],["Fredo ate a lot","Fredo comió mucho","-ió for he or she."],["Last night we danced champeta","Anoche bailamos champeta","For nosotros, the past looks like the present; the time word tells you which."]]},
 {id:"lt6",lv:3,t:"Conectores para sonar fluido",intro:"Fluent speakers link ideas. Five small words do most of the work: porque, pero, entonces, aunque, cuando.",
  s:[["because","porque",""],["I'm learning Spanish because I love Emily","Estoy aprendiendo español porque quiero a Emily","Querer a alguien = to love someone."],["but","pero",""],["I want to go, but I can't","Quiero ir, pero no puedo",""],["so (therefore)","entonces",""],["It's raining, so we're staying home","Está lloviendo, entonces nos quedamos en la casa",""],["although","aunque",""],["Although it's hot, I want to walk","Aunque hace calor, quiero caminar",""],["When I arrive, I'm going to call you (tú)","Cuando llegue, te voy a llamar","Cuando about the future takes the subjunctive: llegue."],["The truth is that I'm tired","La verdad es que estoy cansado",""]]},
 {id:"lt7",lv:3,t:"Deseos y pedidos: el subjuntivo por intuición",intro:"When you want someone else to do something, the second verb flips its vowel: hablar → hable, comer → coma. Feel it, don't memorize it.",
  s:[["I want to eat","Quiero comer","Same person: basic form."],["I want you to eat (tú)","Quiero que comas","Another person: que + flipped vowel."],["I want you to eat more (tú)","Quiero que comas más",""],["I hope it's sunny","Ojalá haga sol","Ojalá always takes the subjunctive."],["I hope Emily comes","Ojalá venga Emily",""],["I need you to help me (usted)","Necesito que me ayude",""],["It's important that we arrive early","Es importante que lleguemos temprano",""],["I don't think it's possible","No creo que sea posible","No creo que → subjunctive."],["I think it's possible","Creo que es posible","Creo que (yes) → the normal form."]]},
 {id:"lt8",lv:4,t:"Sonar costeño",intro:"On the coast, final sounds soften or drop. You don't have to talk like this, but understanding it is half of a real conversation.",
  s:[["Where are you going? (costeño)","¿Pa' dónde vas?","Para shortens to pa'."],["I'm tired (costeño)","'Toy cansao","Estoy → 'toy, cansado → cansao."],["It's nothing (costeño)","No es na'","Nada → na'."],["Right? (costeño)","¿Verdá?","The final d drops."],["What's up, buddy? (costeño)","¿Qué más, mi llave?","Mi llave = my buddy."],["Wow! (costeño)","¡Erda!","A soft costeño exclamation."],["You, how are you? (usté)","¿Usté cómo está?","Usted → usté."],["More or less (costeño)","Má' o meno'","Final s drops: más → má', menos → meno'."],["Let's go to the beach (costeño)","Vamo' pa' la playa",""],["Yeah, okay","Ajá, listo","Ajá is everywhere on the coast."]]}];
const CI=__STORIES__;
const LTB={},CIB={};LT.forEach(x=>LTB[x.id]=x);CI.forEach(x=>CIB[x.id]=x);
if(!st.lt)st.lt={};if(!st.ci)st.ci={done:{},sec:0,ext:0};
/* listening time from voiced lines */
const _plHR=playLine;playLine=function(t){const r=_plHR.apply(this,arguments);try{if(r){const e=VMAP[(t||"").trim()];const d=e&&e[2]!=null?e[2]-e[1]:(t||"").length*.07;st.ci.sec+=Math.max(0,Math.min(30,d))}}catch(x){}return r};
/* ---- the route ---- */
const ICON={lesson:"📘",boss:"⚔️",lt:"🧠",ci:"🎧",pt:"🧭",gate:"🗣️"};
function routeNodes(){const out=[],used=new Set();const N=(o)=>out.push(o);
  const lessonNode=(lid,lv)=>{const l=LBY[lid];if(!l||used.has(lid))return;used.add(lid);N({k:"lesson",id:lid,lv,t:l.t,sub:"Lección "+lid,done:()=>lessonStars(lid)>0,go:()=>openBrief(lid)})};
  const extras=lv=>{const a=LT.filter(x=>x.lv===lv).map(x=>({k:"lt",id:x.id,lv,t:x.t,sub:"Pensar · thinking track",done:()=>!!st.lt[x.id],go:()=>ltStart(x.id)})),b=CI.filter(x=>x.lv===lv).map(x=>({k:"ci",id:x.id,lv,t:x.t,sub:"Escucha · story",done:()=>!!st.ci.done[x.id],go:()=>ciStart(x.id)}));const m=[];while(a.length||b.length){if(a.length)m.push(a.shift());if(b.length)m.push(b.shift())}return m};
  const order=ROUTE.concat(Object.keys(CHLV).map(Number).filter(c=>!ROUTE.includes(c)));
  for(let lv=1;lv<=5;lv++){const ex=extras(lv);
    if(lv===1){N({k:"pt",id:"pt",lv,t:"Prueba de nivel · Placement test",sub:"Finds where you start",done:()=>!!(st.prog.asked||st.prog.placed),go:()=>openScreen(placementIntro)});
      EARLY_T.forEach(([lid])=>{lessonNode(lid,1);if(lid==="12K"&&ex.length)N(ex.shift())});if(ex.length)N(ex.shift())}
    const chs=order.filter(c=>(CHLV[c]||1)===lv);
    chs.forEach((ch,ci)=>{L.filter(l=>l.ch===ch).forEach(l=>lessonNode(l.id,lv));
      if(typeof BOSS!=="undefined"&&BOSS[ch])N({k:"boss",id:"b"+ch,lv,t:BOSS[ch],sub:"Jefe · boss, chapter "+ch,done:()=>chDone(ch),go:()=>startBoss(ch)});
      if(ex.length&&(ci%2===1||ci===chs.length-1))N(ex.shift())});
    while(ex.length)N(ex.shift());
    if(lv<5)N({k:"gate",id:"g"+lv,lv,t:"Revisión de conversación "+LVN[lv]+" → "+LVN[lv+1],sub:"Bosses plus the three conversation checks",done:()=>curFL()>lv,go:()=>openScreen(renderMenu)})}
  return out}
let RN=null;const nodes=()=>RN||(RN=routeNodes());
function nextNode(){const fl=curFL();return nodes().find(n=>n.lv<=fl&&!n.done())||null}
window.HZnext=function(){const n=nextNode();if(!n){toast("¡Todo listo en tu nivel! Everything at your level is done.");return}if(n.k==="boss"&&!(typeof mode!=="undefined"&&mode==="screen"&&screen===renderRuta)){openScreen(renderRuta);return}n.go()};
function renderRuta(){const fl=curFL(),ns=nodes(),cur=nextNode();
  const lvls=[1,2,3,4,5].map(lv=>{const a=ns.filter(n=>n.lv===lv),d=a.filter(n=>n.done()).length;return{lv,a,d}});
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Tu ruta · Your route</h1>${backBtn("Back")}</div>
   <div class="win stack" style="gap:6px"><div class="small muted">One step at a time, in order. X opens the next step from anywhere.</div>
    ${cur?`<button class="btn gold wide" id="rgoNext">${ICON[cur.k]} Siguiente paso: ${esc(cur.t)}</button>`:`<div class="small">Everything open at ${LVN[fl]} is done.</div>`}</div>
   ${lvls.map(({lv,a,d})=>`<div class="win stack" style="gap:4px"><div class="row" style="justify-content:space-between"><b>${LVN[lv]} · ${LVES[lv]}</b><span class="chip ${d===a.length?"good":""}">${lv>fl?"🔒 ":""}${d}/${a.length}</span></div>
     ${lv===fl?a.map(n=>{const isC=n===cur,dn=n.done();return `<button class="btn ${isC?"gold":""}" data-rn="${n.id}" style="text-align:left;justify-content:flex-start;${!dn&&!isC?"opacity:.6":""}">${dn?"✅":isC?"▶️":ICON[n.k]} ${esc(n.t)} <span class="small muted">· ${esc(n.sub)}</span></button>`}).join(""):`<div class="small muted">${lv<fl?"Done or passed. Replay anything from the buildings.":"Opens at "+LVN[lv]+"."}</div>`}</div>`).join("")}</div>`;
  wireBack();const g=document.getElementById("rgoNext");if(g)g.onclick=()=>cur.go();
  view.querySelectorAll("[data-rn]").forEach(b=>b.onclick=()=>{const n=ns.find(x=>x.id===b.dataset.rn);if(!n)return;if(!n.done()&&n!==cur){toast("Primero: "+(cur?cur.t:"")+". Do the steps in order.");return}n.go()})}
window.HZruta=()=>openScreen(renderRuta);
/* X / N and the HUD button open the next step */
{const h=document.getElementById("hudNext");if(h){h.textContent="Siguiente paso";h.title="Next step on your route (X, or N)";h.onclick=()=>HZnext()}}
/* ---- Pensar ---- */
let LTS=null;
function ltStart(id){const T=LTB[id];LTS={T,q:T.s.map((_,i)=>i),i:0,shown:false,right:0,tries:0,intro:true,miss:{}};openScreen(ltRender)}
function ltRender(){const S=LTS,T=S.T;if(S.intro){view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">🧠 Pensar · ${esc(T.t)}</h1>${backBtn("Back")}</div>
   <div class="win">${esc(T.intro)}</div><div class="small muted">How it works: read the English, build the Spanish in your head, say it out loud, then check. Don't worry about mistakes; misses come back.</div>
   <button class="btn gold wide" id="ltGo">Empezar · Start</button></div>`;wireBack();document.getElementById("ltGo").onclick=()=>{S.intro=false;ltRender()};return}
  if(!S.q.length)return ltDone();const st0=T.s[S.q[0]];const n=T.s.length,left=new Set(S.q).size;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><span class="chip">🧠 ${n-left+1}/${n}</span>${backBtn("Back")}</div>
   <div class="win stack" style="gap:8px;text-align:center"><div class="lbl">¿Cómo dirías...? · How would you say...?</div><div style="font-size:22px;font-weight:700">${esc(st0[0])}</div>
   ${S.shown?`<div style="font-size:24px;color:var(--gold);font-weight:700">${esc(st0[1])}</div>${st0[2]?`<div class="small">${esc(st0[2])}</div>`:""}`:`<div class="small muted">Piénsalo y dilo en voz alta · Think it, say it out loud</div>`}</div>
   ${S.shown?`<div class="row" style="gap:8px"><button class="btn gold" id="ltOk" style="flex:1">Lo dije bien · I got it</button><button class="btn" id="ltNo" style="flex:1">Todavía no · Not yet</button><button class="btn sm" id="ltSay">🔊</button></div>`:`<button class="btn gold wide" id="ltShow">Mostrar · Show</button>`}</div>`;
  wireBack();
  const sh=document.getElementById("ltShow");if(sh)sh.onclick=()=>{S.shown=true;try{sayES(st0[1])}catch(e){}ltRender()};
  const say=document.getElementById("ltSay");if(say)say.onclick=()=>sayES(st0[1]);
  const mark=ok=>{const k=S.q.shift();S.tries++;if(ok){if(!S.miss[k])S.right++}else{S.miss[k]=1;S.q.splice(Math.min(3,S.q.length),0,k)}
    st.rub.e.push({l:T.lv,k:0,ok:ok?1:0,u:1,ms:0});S.shown=false;save();ltRender()};
  const ok=document.getElementById("ltOk");if(ok)ok.onclick=()=>mark(true);const no=document.getElementById("ltNo");if(no)no.onclick=()=>mark(false)}
function ltDone(){const S=LTS,T=S.T;st.lt[T.id]=1;gainXP(30);save();RN=null;const nx=nextNode();
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">🧠 ¡Listo! ${S.right}/${T.s.length} a la primera</h1><div class="win">You built ${T.s.length} Spanish sentences in your head from things you already knew. That's the thinking method: understand the pattern, then use it. +30 XP</div>
   ${nx?`<button class="btn gold wide" id="ltNext">Siguiente paso: ${esc(nx.t)}</button>`:""}<button class="btn wide" id="ltBack">Back</button></div>`;
  const a=document.getElementById("ltNext");if(a)a.onclick=()=>nx.go();document.getElementById("ltBack").onclick=()=>openScreen(renderRuta)}
/* ---- Escucha ---- */
let CIS=null,ciAud=null;
function ciStop(){if(ciAud){try{ciAud.pause()}catch(e){}}}
function ciStart(id){ciStop();const S=CIB[id];CIS={S,phase:"listen",text:st.ci.text!==false,qi:0,right:0,last:0};
  const src=VAUD[id+".mp3"];ciAud=src?new Audio(src):null;if(ciAud){ciAud.playbackRate=window.HZrate?HZrate():1;
    ciAud.addEventListener("timeupdate",()=>{const t=ciAud.currentTime;if(t>CIS.last&&t-CIS.last<2)st.ci.sec+=t-CIS.last;CIS.last=t;ciHL()});
    ciAud.addEventListener("ended",()=>{save();const b=document.getElementById("ciPlay");if(b)b.textContent="▶️ Otra vez · Again"})}
  openScreen(ciRender);if(ciAud)ciAud.play().catch(()=>{})}
function ciHL(){if(!ciAud||!CIS||!ciAud.duration)return;const S=CIS.S;let k=0;if(S.seg&&S.seg.length===S.s.length){const t=ciAud.currentTime;for(let i=0;i<S.seg.length;i++)if(S.seg[i][0]<=t+.05)k=i}else{const lens=S.s.map(x=>x.length),tot=lens.reduce((a,b)=>a+b,0);let acc=0;const f=ciAud.currentTime/ciAud.duration*tot;for(;k<lens.length;k++){acc+=lens[k];if(acc>=f)break}}
  view.querySelectorAll("[data-cs]").forEach(e=>e.classList.toggle("ci-on",+e.dataset.cs===k))}
document.head.insertAdjacentHTML("beforeend",`<style>.ci-line{display:flex;gap:10px;align-items:flex-start;padding:4px 6px;border-radius:6px}.ci-line .pic{font-size:22px;min-width:30px;text-align:center}.ci-on{background:rgba(255,201,60,.16);outline:2px solid rgba(255,201,60,.5)}</style>`);
function ciRender(){const C=CIS,S=C.S;
  if(C.phase==="listen"){view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">🎧 ${esc(S.t)}</h1>${backBtn("Back")}</div>
    <div class="small muted">Escucha sin traducir. Mira los dibujos y sigue la idea; no tienes que entender cada palabra. · Listen without translating. Follow the pictures and the gist.</div>
    <div class="win stack" style="gap:2px">${S.s.map((x,i)=>`<div class="ci-line" data-cs="${i}"><span class="pic">${S.pics[i]||"·"}</span><span>${C.text?esc(x):"<span class='muted'>· · ·</span>"}</span></div>`).join("")}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" id="ciPlay">⏯️ Pausa / Play</button><button class="btn" id="ciTxt">Texto: ${C.text?"sí":"no"}</button><button class="btn gold" id="ciQ" style="flex:1">Preguntas · Questions</button></div>
    ${ciAud?"":`<div class="small muted">No recording for this story yet; read it, then answer.</div>`}</div>`;
    wireBack();document.getElementById("ciPlay").onclick=()=>{if(!ciAud)return;if(ciAud.paused){if(ciAud.ended)ciAud.currentTime=0;ciAud.play().catch(()=>{})}else ciAud.pause()};
    document.getElementById("ciTxt").onclick=()=>{C.text=!C.text;st.ci.text=C.text;save();ciRender();ciHL()};
    document.getElementById("ciQ").onclick=()=>{ciStop();C.phase="q";C.qi=0;C.right=0;C.picked=null;ciRender()};return}
  if(C.phase==="q"){const q=S.q[C.qi];if(!C.opts||C.optsFor!==C.qi){C.opts=shuffle(q[1].map((t,i)=>({t,ok:i===0})));C.optsFor=C.qi}
    view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><span class="chip">🎧 ${C.qi+1}/${S.q.length}</span>${backBtn("Back")}</div>
     <div class="win" style="font-size:19px;font-weight:700">${esc(q[0])}</div>
     <div class="opts">${C.opts.map((o,i)=>`<button class="opt ${C.picked!=null?(o.ok?"ok":i===C.picked?"no":""):""}" data-co="${i}" ${C.picked!=null?"disabled":""}><span>${esc(o.t)}</span></button>`).join("")}</div>
     ${C.picked!=null?`<button class="btn gold wide" id="ciNx">${C.qi+1<S.q.length?"Siguiente · Next":"Terminar · Finish"}</button>`:""}</div>`;
    wireBack();view.querySelectorAll("[data-co]").forEach(b=>b.onclick=()=>{C.picked=+b.dataset.co;if(C.opts[C.picked].ok)C.right++;ciRender()});
    const nx=document.getElementById("ciNx");if(nx)nx.onclick=()=>{C.picked=null;C.qi++;if(C.qi>=S.q.length)C.phase="end";ciRender()};return}
  const pass=C.right>=2;if(pass){st.ci.done[S.id]=1;gainXP(25);RN=null}save();const nn=nextNode();
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">🎧 ${C.right}/${S.q.length}</h1><div class="win">${pass?"¡Bien! You followed the story in Spanish. +25 XP":"Escúchala otra vez. Listen once more: the second time always makes more sense."}</div>
   <div class="small muted">Horas de escucha · Listening so far: ${ciHours().toFixed(1)} h</div>
   ${pass&&nn?`<button class="btn gold wide" id="ciNext">Siguiente paso: ${esc(nn.t)}</button>`:`<button class="btn gold wide" id="ciAgain">Escuchar otra vez · Listen again</button>`}<button class="btn wide" id="ciBack">Back</button></div>`;
  const a=document.getElementById("ciNext");if(a)a.onclick=()=>nn.go();const b=document.getElementById("ciAgain");if(b)b.onclick=()=>ciStart(S.id);document.getElementById("ciBack").onclick=()=>openScreen(renderRuta)}
const _osCIR=openScreen;openScreen=function(fn){if(fn!==ciRender)ciStop();return _osCIR.apply(this,arguments)};
/* ---- listening-hours roadmap (levels follow the Dreaming Spanish roadmap) ---- */
const HRS=[[0,"Empezando · Just starting"],[50,"Palabras sueltas · You catch single words"],[150,"Historias sencillas · You follow simple stories with pictures"],[300,"Videos para aprendices · You follow learner videos"],[600,"Nativos despacio · You follow slow native speech"],[1000,"Conversación diaria · Comfortable with daily conversation"],[1500,"Casi todo · You understand almost everything"]];
const ciHours=()=>(st.ci.sec||0)/3600+(st.ci.ext||0)/60;
function hoursBox(){const h=ciHours();let k=0;while(k<HRS.length-1&&h>=HRS[k+1][0])k++;const nx=HRS[k+1];const pc=nx?Math.min(100,(h-HRS[k][0])/(nx[0]-HRS[k][0])*100):100;
  const nxt=CI.find(x=>x.lv<=curFL()&&!st.ci.done[x.id])||CI.filter(x=>x.lv<=curFL()).slice(-1)[0];
  return `<div class="win stack" id="hrsBox" style="gap:6px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>Horas de escucha · Listening hours</b><span class="chip">Nivel ${k+1} · ${h.toFixed(1)} h</span></div>
   <div class="small">${esc(HRS[k][1])}</div>${nx?`<div class="bar" style="height:10px"><i style="width:${pc}%;background:var(--sky,#7FB2FF)"></i></div><div class="small muted">Next: ${nx[0]} h · ${esc(nx[1])}</div>`:""}
   <div class="small muted">Conversation comes from hours of Spanish you understand. Log listening you do outside the game too: podcasts, videos, calls with the family.</div>
   <div class="row" style="gap:6px;flex-wrap:wrap">${nxt?`<button class="btn sm gold" id="hrsStory">🎧 ${esc(nxt.t)}</button>`:""}<button class="btn sm" data-hx="15">+15 min</button><button class="btn sm" data-hx="30">+30 min</button><button class="btn sm" data-hx="60">+1 h</button></div></div>`}
const _rmGR=renderMenu;renderMenu=function(){const r=_rmGR.apply(this,arguments);try{const p=document.getElementById("pathBox");if(p&&!document.getElementById("rutaBtn")){const cur=nextNode();
   p.insertAdjacentHTML("afterbegin",`<button class="btn gold wide" id="rutaBtn">🧭 Tu ruta · ${cur?"Siguiente paso: "+esc(cur.t):"All done at your level"}</button>`);document.getElementById("rutaBtn").onclick=()=>openScreen(renderRuta)}
  const anchor=document.getElementById("rubBox")||p;if(anchor&&!document.getElementById("hrsBox")){anchor.insertAdjacentHTML("afterend",hoursBox());wireHrs()}}catch(e){console.warn(e)}return r};
function wireHrs(){const s=document.getElementById("hrsStory");if(s)s.onclick=()=>{const nxt=CI.find(x=>x.lv<=curFL()&&!st.ci.done[x.id])||CI.filter(x=>x.lv<=curFL()).slice(-1)[0];if(nxt)ciStart(nxt.id)};
  view.querySelectorAll("[data-hx]").forEach(b=>b.onclick=()=>{st.ci.ext=(st.ci.ext||0)+(+b.dataset.hx);save();toast("+"+b.dataset.hx+" min logged. ¡Bien!");const hb=document.getElementById("hrsBox");if(hb){hb.outerHTML=hoursBox();wireHrs()}})}
})();
