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
sizeCanvas=function(){{const _s=document.getElementById("stage");const _k=[_s&&_s.clientWidth,innerHeight,_s&&Math.round(_s.getBoundingClientRect().top),zi,document.body.className,window.HZres||1].join("|");if(_k===window.HZszK&&SC>0&&cv.width>1)return;window.HZszK=_k}_sz.apply(this,arguments);
  const stg=document.getElementById("stage");const w=stg&&stg.clientWidth;if(!w)return;
  const d=Math.min(2,window.devicePixelRatio||1)*(window.HZres||1),wide=document.body.classList.contains("deckwide")||document.body.classList.contains("nopad");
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
 5:["Me gusta la arepa","You say what you like and get gender right.","A1","arepa"],
 7:["¿Qué hubo ayer?","You tell what happened yesterday.","A2","wave"],
 8:["Cuando era pelao","You describe how things used to be.","A2","palm"],
 14:["Echar el cuento","You tell a whole story, start to finish.","B1","book"],
 15:["Ahorita vemos","You talk about plans and what you would do.","B1","boat"],
 17:["Ojalá","You wish, doubt and ask with the subjunctive.","B1","star"],
 18:["Sin enredos","Pronouns and por or para without the tangles.","B1","knot"],
 19:["De la familia","You hold your own at the family table.","B1","house"],
 20:["Sabor costeño","You follow champeta and vallenato lines.","B1+","note"],
 22:["Con fe","You talk about faith with respect in Spanish.","B1+","cross"],
 11:["Sólido","The core grammar holds under pressure.","B1+","wall"],
 12:["Más costeño que el bollo","Colombian slang and the coast's accent.","B1+","flag"],
 24:["Cartagenero de corazón","You sound like yourself in costeño Spanish.","B1+","heart"]};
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
const LEVELS=[[0,"A1","Recién llegado","Just arrived"],[3,"A2","Ya te defiendes","You get by"],[6,"B1","Ya conversas","You hold a conversation"],[11,"B1+","Entiendes casi todo","You follow almost everything on familiar topics"],[16,"B1+","Como en casa","At home in everything the game teaches"]];
function fluencyPanel(){const h=[...view.querySelectorAll("h2")].find(e=>/^Medals \d+\/16$/.test(e.textContent.trim()));if(!h)return;const box=h.closest(".win");if(!box||box.dataset.flu)return;box.dataset.flu=1;
  const n=ribbons(),fli=window.HZFL?HZFL():1,lv=LEVELS[fli-1],nx=LEVELS[fli]||null;
  box.innerHTML=`<div class="row" style="justify-content:space-between;align-items:baseline"><h2 class="pix" style="font-size:12px">Logros de fluidez ${n}/16</h2><span class="small muted">Fluency achievements</span></div>
   <div class="row" style="gap:10px;align-items:center"><span class="chip good">${lv[1]}</span><div><b>${lv[2]}</b><div class="small muted">${lv[3]}${nx?`. Next: ${nx[1]}, ${esc(nx[3].toLowerCase())}.`:"."}</div></div></div>
   <div class="small muted">These levels measure what you understand and recognize. The game doesn't test free speaking, so your speaking level is likely lower. B2 and C1 need real conversation to show.</div>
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
const EARLY=["12B","12C","12K","18C","19A","19D","19E","19G","24D"];
const LATE={"17F":4};const lateOK=id=>!LATE[id]||curFL()>=LATE[id];
let chOpen=ch=>(CHLV[ch]||1)<=curFL();
const bLevel=b=>{if(!b)return 1;if(BLV[b.id])return BLV[b.id];const cs=(b.chs||[]).map(c=>CHLV[c]||1);return cs.length?Math.min(...cs):1};
window.bOpen=b=>bLevel(b)<=curFL();
const lockMsg=l=>`Se abre en ${LVN[l]}. Opens at ${LVN[l]}. You're ${LVN[curFL()]}: keep going with what's open now and this one comes to you.`;
const _ebP=enterBuilding;
enterBuilding=function(b){if(b&&!window.bOpen(b)){dialog([{who:b.n,t:lockMsg(bLevel(b))}]);return}return _ebP.apply(this,arguments)};
const _dbP=drawBuilding;
drawBuilding=function(b,ox,oy,s){_dbP.apply(this,arguments);return;if(window.bOpen(b))return;try{const px=(b.x*T-ox)*s,py=(b.y*T-oy)*s,W=b.w*T*s,H=b.h*T*s;cx.save();cx.fillStyle="rgba(12,15,23,.55)";cx.fillRect(px,py,W,H);
  const fs=Math.max(8,Math.round(5.5*s));cx.font=`${fs}px "Press Start 2P", monospace`;cx.textAlign="center";cx.textBaseline="middle";cx.fillStyle="#FCD116";cx.fillText("🔒 "+LVN[bLevel(b)],px+W/2,py+H/2);cx.restore()}catch(e){}};
if(typeof openBrief==="function"){const _ob=openBrief;openBrief=function(lid){const ch=LBY[lid]&&LBY[lid].ch;if(!lateOK(lid)){toast(lockMsg(LATE[lid]));return}if(ch!=null&&!chOpen(ch)&&!EARLY.includes(lid)){toast(lockMsg(CHLV[ch]));return}return _ob.apply(this,arguments)}}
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
  if(typeof dialog==="function"&&!dlgOpen)dialog([{who:"Emily",t:`¡Subiste a ${LVN[fl]}, amor! ${LVES[fl]}. You moved up to ${LVN[fl]}. New places and chapters just opened: ${OPENS_AT(fl).slice(0,4).join(", ")}. Busca los techos ${LVCOL[fl][1]}: look for the ${LVCOL[fl][1]} roofs, or open Barrios in the menu.`}])}}catch(e){}},2500);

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
function enMode(){const m=st.prog.en||"auto";return m==="on"?false:m==="off"?true:curFL()>=3}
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
  const lab=()=>({auto:"Auto (hides at B1)",on:"Always on",off:"Off"})[st.prog.en||"auto"];
  item.insertAdjacentHTML("beforebegin",`<div class="item"><div><span>Ayuda en inglés</span><div class="small muted">English help under Spanish lines. From B1 it hides; Y, L3 or a tap shows it.</div></div><button class="btn sm" id="enBtn">${lab()}</button></div>`);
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
  EVR("Señorita Rina","Esta noche prendemos las velitas. ¿Nos acompañas?","Tonight we light the little candles. Will you join us?","Sí, señora. ¿Dónde pongo las velas?",[["Sí, señora. ¿Dónde pongo los velas?","Vela is feminine: las velas."],["Sí, señora. ¿Dónde pone las velas?","You're asking where you put them: pongo."],["Sí, señora. ¿Dónde pongo las velitos?","Velita is feminine: velitas."]],"The Noche de Velitas on December 7 opens the Christmas season in Colombia."),
  EVR("Señorita Rina","En el andén, en fila, frente a la casa.","On the sidewalk, in a row, in front of the house.","Perfecto. Las pongo frente a la casa.",[["Perfecto. Los pongo frente a la casa.","Velas is feminine: las pongo."],["Perfecto. Las pongo frente de la casa.","In front of: frente a."],["Perfecto. Las pongo en frente la casa.","Use frente a, or enfrente de."]],"Object pronoun before the verb: las pongo.")]},
 {id:"novena",es:"Novena de Aguinaldos",en:"Christmas novena",a:new Date(y,11,16),b:new Date(y,11,24),rw:RW("look","novena"),rounds:[
  EVR("Fredo","Hoy rezamos la novena en la casa de Tía Tachi. Después hay natilla y buñuelos.","Today we pray the novena at Aunt Tachi's house. Afterwards there's natilla and buñuelos.","¡Qué rico! ¿Llevo algo?",[["¡Qué rica! ¿Llevo algo?","¡Qué rico! is the fixed phrase for tasty food."],["¡Qué rico! ¿Llevé algo?","You're asking about now: llevo."],["¡Qué rico! ¿Lleva algo?","You're asking about yourself: llevo."]],"«¿Llevo algo?» = Should I bring something? Always ask."),
  EVR("Fredo","Lleva las maracas. ¡Cantamos villancicos después de rezar!","Bring the maracas. We sing carols after praying!","Dale, yo llevo las maracas.",[["Dale, yo llevo los maracas.","Maraca is feminine: las maracas."],["Dale, yo lleva las maracas.","I bring: llevo."],["Dale, yo llevo las maraca.","More than one: maracas."]],"«Dale» = OK, sure. You'll hear it everywhere.")]},
 {id:"navidad",es:"Navidad y Año Nuevo",en:"Christmas and New Year",a:new Date(y,11,25),b:new Date(y+1,0,6),rw:RW("look","party"),rounds:[
  EVR("Baye","¡Feliz Navidad, mijo! ¿Cómo la pasaste?","Merry Christmas, son! How was it?","¡Feliz Navidad! La pasé muy bien con ustedes.",[["¡Feliz Navidad! Lo pasé muy bien con ustedes.","The phrase is pasarla bien: la pasé."],["¡Feliz Navidad! La pasé muy bien con vosotros.","Colombia uses ustedes, never vosotros."],["¡Feliz Navidad! La pasaba muy bien con ustedes.","One finished event: pasé."]],"«¿Cómo la pasaste?» = How was it? Answer with la pasé."),
  EVR("Baye","En Año Nuevo comemos doce uvas, una por cada deseo.","On New Year's we eat twelve grapes, one for each wish.","Entonces voy a pedir doce deseos.",[["Entonces voy pedir doce deseos.","Ir a + infinitive: voy a pedir."],["Entonces voy a pedir doce deseo.","Twelve of them: deseos."],["Entonces voy a pido doce deseos.","After voy a: the infinitive, pedir."]],"Ir a + infinitive talks about plans.")]},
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
/* audio clips sit in inert tags; each one is unpacked into a Blob URL the first time it plays, so the clips never sit in the script heap */
const VAUD=(()=>{const keys=new Set(__VAUD__),cache={};
  const url=f=>{if(cache[f])return cache[f];const el=document.querySelector('script[type="text/x-hz-audio"][data-f="'+f+'"]');if(!el)return undefined;if(el.dataset.src)return cache[f]=el.dataset.src;
    const b=atob(el.textContent.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);el.remove();return cache[f]=URL.createObjectURL(new Blob([u],{type:"audio/mpeg"}))};
  return new Proxy({},{get:(o,f)=>typeof f==="string"&&keys.has(f)?url(f):undefined,has:(o,f)=>keys.has(f),ownKeys:()=>[...keys],
    getOwnPropertyDescriptor:(o,f)=>keys.has(f)?{enumerable:true,configurable:true,writable:false,value:url(f)}:undefined})})(),VMAP=__VMAP__;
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
const EARLY_T=[["12K","Pedir que repitan · Asking people to repeat"],["12B","Pedir con cortesía · Ordering politely"],["18C","Usted y tú · Usted vs. tú"],["19A","La familia y la mesa · Family and the table"],["19D","Números, fechas y hora · Numbers, dates, time"],["19E","Comida y bebida · Food and drink"],["19G","Planes: horas y días · Making plans"],["24D","Palabras para preguntar · Question words"],["12C","Palabras de todos los días · Everyday words"]];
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
  if(s!==t){const M=window.HZcostOrig||(window.HZcostOrig={});M[s.trim()]=t.trim()}return s}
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
const itemOpen=it=>it&&lateOK(it.lid)&&(chOpen(it.ch)||EARLY.includes(it.lid));
const itemLv=it=>EARLY.includes(it.lid)?1:(LATE[it.lid]||CHLV[it.ch]||1);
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
    un=!!(q&&(q.recall||(hid&&!!esPart(q.q))||(window.HZrf&&HZrf())));if(b._lf===b.i)ms=0}}catch(e){}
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
    h+=rubRow(R.un.pass,"Unaided recall",R.un.n?pct(R.un.v)+" of "+R.un.n:"none yet","Goal "+pct(R.un.need)+" on at least "+R.un.minN,"Recall first (on from A2), hide English (Y), build with Dilo tú or word tiles");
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
    chs.forEach((ch,ci)=>{{const sx=ex.findIndex(x=>x.k==="ci");if(sx>=0)N(ex.splice(sx,1)[0])}L.filter(l=>l.ch===ch&&!LATE[l.id]).forEach(l=>lessonNode(l.id,lv));
      if(typeof BOSS!=="undefined"&&BOSS[ch])N({k:"boss",id:"b"+ch,lv,t:BOSS[ch],sub:"Jefe · boss, chapter "+ch,done:()=>chDone(ch),go:()=>startBoss(ch)});
      if(ex.length&&(ci%2===1||ci===chs.length-1))N(ex.shift())});
    L.filter(l=>LATE[l.id]===lv).forEach(l=>lessonNode(l.id,lv));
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

/* ---------- 24. Your life in Cartagena: family, the toast, today's plan, missions, Emily's challenge, album and map ----------
   Family members each have a trust meter (confianza) that grows when you talk with them in Spanish, finish your daily plan,
   handle conversations well and complete real-life missions. Trust unlocks moments with each of them. At B1, with everyone
   at "Amigo de la casa" or higher, the route ends in the finale: your toast at the family dinner. */
const FAM=[["rina","Rina","👩"],["baye","Baye","👨"],["fredo","Fredo","👦"],["tari","Tari","🧑"],["tachi","Tachi","👵"]];
const FAMN={};FAM.forEach(f=>FAMN[f[0]]=f);
const TIERS=[[0,"Recién llegado"],[25,"Conocido"],[50,"Amigo de la casa"],[75,"De confianza"],[100,"De la familia"]];
const tierOf=v=>{let k=0;TIERS.forEach((t,i)=>{if(v>=t[0])k=i});return k};
const MOMENT={
 rina:[["Mijo, aquí siempre hay un plato para ti.","There's always a plate for you here."],["Ven, te enseño la receta de mi arroz con coco. Pero es secreta, ¿oíste?","Come, I'll teach you my coconut rice. But it's a secret, you hear?"],["¡Ay, mírenlo! Ya habla más que Baye.","Look at him! He talks more than Baye now."],["Tú ya eres de la casa.","You're part of this house now."]],
 baye:[["Bienvenido. Siéntate, que el dominó no se juega solo.","Welcome. Sit down, dominoes don't play themselves."],["Oye, tu español va mejorando. Se nota el esfuerzo.","Hey, your Spanish is improving. The effort shows."],["Con ese acento, te van a confundir con un costeño... ¡o con un gringo perdido!","With that accent they'll take you for a costeño... or a lost gringo!"],["Para mí, ya eres como un hijo.","To me, you're already like a son."]],
 fredo:[["¡Quiubo, cuñao! Bienvenido al combo.","What's up, bro! Welcome to the crew."],["Te reservé un puesto en el equipo del barrio.","I saved you a spot on the neighborhood team."],["¿Y qué, todavía estás «embarazado»?","So, still «pregnant»?"],["Tú eres mi hermano, mi llave.","You're my brother, buddy."]],
 tari:[["Oye, cuñado, tu español ya suena costeño. ¡Bacano!","Hey, your Spanish already sounds costeño. Cool!"],["Trabajo en ciberseguridad, cuñado. Si algún día te hackean, me llamas.","I work in cybersecurity. If you ever get hacked, call me."],["Tu acento todavía es chistoso, pero ya te entiendo todo.","Your accent is still funny, but I understand everything now."],["Cuida mucho a mi hermana, ¿oíste? Eres un buen tipo.","Take good care of my sister, okay? You're a good guy."]],
 tachi:[["Mucho gusto, mijo. Que Dios te bendiga.","Nice to meet you. God bless you."],["Tienes que venir a mi casa. Hago un mote de queso que te mueres.","You have to come over. I make a mote de queso to die for."],["Ajá, ¿y ya aprendiste a bailar? Porque en esta familia el que no baila, no come.","So, have you learned to dance? In this family, if you don't dance, you don't eat."],["Tú ya eres de la familia, mijo. Aquí te queremos.","You're family now. We love you here."]]};
const TALK={
 rina:[[1,"¿Ya comiste, mijo?",["Todavía no. ¿Qué preparó?","Sí, ya comí mañana.","No como."]],[1,"¿Quieres un jugo de mango?",["Sí, por favor. ¡Gracias!","Sí, quiero ayer.","Jugo yo."]],[2,"¿Te gustó el sancocho?",["¡Me encantó! Estaba delicioso.","Sí, me gusta el sancocho ayer.","Está regular."]],[2,"Mijo, ¿me acompañas al mercado mañana?",["¡Claro! ¿A qué hora salimos?","Sí, te acompañé.","Mañana fui."]],[2,"¿Dormiste bien, mijo?",["Sí, dormí muy bien, gracias.","Sí, duermo bien ayer.","Dormir bien sí."]],[2,"¿Me pasas la sal, por favor?",["Claro, aquí tiene.","Sí, te pasé mañana.","Sal es aquí."]],[3,"Si quieres, te enseño a hacer arepas de huevo.",["¡Me encantaría! ¿Cuándo empezamos?","Sí, me enseñaste mañana.","Arepas no gusta."]],[3,"¿Qué es lo que más te gusta de Cartagena?",["La gente, la comida y el mar. Me siento en casa.","Me gusta que Cartagena.","Lo más es caliente."]],[4,"Ojalá que te quedes más tiempo esta vez.",["Ojalá que sí. Me encantaría quedarme más.","Ojalá que me quedo más.","Sí, me quedé más."]]],
 baye:[[1,"¿Qué más, mijo? ¿Cómo va el español?",["¡Cada día mejor, gracias a ustedes!","Va bien, gracias para preguntar.","Mi español es bueno ayer."]],[1,"¿Quieres una cerveza bien fría?",["Sí, gracias. ¡Con este calor!","Sí, quiero fría ayer.","Cerveza es."]],[2,"¿Vemos el partido de la Selección esta noche?",["¡De una! ¿A qué hora empieza?","Sí, lo vimos mañana.","No me gusta nada."]],[2,"¿Sabes jugar dominó?",["Un poquito. ¿Me enseña?","Sí, sé a jugar.","No sabo."]],[2,"¿Cómo te fue hoy?",["Me fue muy bien. Caminé por el Centro.","Me va bien mañana.","Bien fue."]],[2,"¿Quién ganó el partido?",["Ganó Colombia, dos a uno.","Gana Colombia ayer.","Partido ganó."]],[3,"Cuando yo era joven, Cartagena era muy diferente.",["¿De verdad? ¿Cómo era antes?","¿De verdad? ¿Cómo es antes?","Yo fui joven también."]],[3,"¿Te gusta el vallenato?",["Me gusta mucho, aunque todavía no entiendo todas las letras.","Me gusta mucho, pero no entiendo nada nunca.","Vallenato es gusta."]],[4,"Si necesitas algo, me dices, ¿listo?",["Listo, muchas gracias. Usted siempre me ayuda.","Listo, gracias. Tú siempre ayudaste.","Si necesito, digo."]]],
 fredo:[[1,"¿Qué más, cuñao? ¿Todo bien?",["¡Todo bien! ¿Y tú?","Todo bien ayer.","Bien todo es."]],[1,"¡Oye, cuñao! ¿Jugamos fútbol?",["¡De una! Pero seguro me ganas.","Sí, jugamos ayer mañana.","Fútbol no es bueno."]],[2,"¿Ya aprendiste a bailar champeta?",["Estoy practicando, pero todavía me falta.","Sí, bailé mañana.","Champeta es mal."]],[2,"¿Qué hiciste el fin de semana?",["Fui a la playa con Emily.","Voy a la playa la semana pasada.","Hago playa."]],[2,"¿Vamos a la playa el sábado?",["¡De una! ¿A qué hora nos vemos?","Sí, fuimos el sábado.","Playa vamos sábado."]],[2,"¿Cuál es tu comida colombiana favorita?",["Me encantan los patacones con queso.","Mi favorito es patacones ayer.","Comida favorita yo."]],[3,"Ayer te vi bailando. ¡No lo haces tan mal!",["¡Gracias! Estoy practicando todos los días.","Gracias, practiqué todos los días mañana.","Bailar no mal."]],[3,"¿Qué música escuchas en tu país?",["Un poco de todo, pero ahora escucho mucha champeta.","Escuché champeta mañana.","Música es mi país."]],[4,"Oye, ¿y tú sí sabes cocinar o solo comes?",["Jajaja, sé hacer patacones. ¡Algo es algo!","Sí, cociné mañana.","Comer solo."]]],
 tari:[[1,"¿Qué más, cuñado? ¿Vamos por una cerveza?",["¡De una! ¿A qué hora?","Sí, fuimos mañana.","Cerveza vamos es."]],[1,"Oye, ¿tú también estás en la Fuerza Aérea?",["¡Sí, igual que tú!","Sí, estuve mañana.","Fuerza Aérea es."]],[2,"¿Qué hiciste anoche?",["Salí a comer con Emily.","Salgo a comer ayer.","Anoche hago nada."]],[2,"¿Me ayudas con mi inglés para una entrevista?",["¡Claro! ¿Cuándo es la entrevista?","Sí, te ayudé mañana.","No sé inglés."]],[2,"¿Viste el partido del Junior?",["Sí, lo vi con Baye. ¡Qué partidazo!","Sí, lo veo ayer.","Partido vi es."]],[2,"¿Cuál es tu comida favorita de aquí?",["Me encanta el arroz con coco de Rina.","Me gusta arroz ayer.","Comida favorita es."]],[3,"¿Es verdad que en tu país hace frío?",["En algunas partes sí, y en invierno puede nevar.","Sí, hizo frío mañana.","Frío es país."]],[3,"¿Me acompañas al gimnasio mañana?",["Claro, pero ten paciencia conmigo.","Claro, te acompañé mañana.","Gimnasio sí ayer."]],[4,"Si me sale la certificación, me mandan a un curso de ciberseguridad.",["¡Qué bueno! Si te la dan, te ayudo con el inglés.","¡Qué bueno! Si te la darán, te ayudo.","Si saldrá la beca, viajo."]]],
 tachi:[[1,"¿Cómo amaneciste, mijo?",["Muy bien, gracias a Dios. ¿Y usted?","Amanecí ayer.","Bien, ¿y tú, señora?"]],[1,"¿Quieres café, mijo?",["Sí, por favor. ¡Gracias, Tachi!","Sí, quise café.","Café quiero tú."]],[2,"¿Vienes el domingo al almuerzo?",["¡Claro que sí! ¿Qué llevo?","Sí, vine el domingo.","Domingo no hay."]],[2,"Te traje unas cocadas. ¿Te gustan?",["¡Me encantan! Muchas gracias, Tachi.","Sí, me gusta las cocadas.","No, gracias, no me gustan nada."]],[2,"¿Ya conociste la iglesia de San Pedro Claver?",["Sí, fui la semana pasada. ¡Es muy bonita!","Sí, voy la semana pasada.","Iglesia es bonita mañana."]],[2,"¿Cómo está tu familia?",["Están bien, gracias. Le mandan saludos.","Está bien, gracias, te mandan saludos a tú.","Familia bien es."]],[3,"Cuando era joven, bailaba toda la noche.",["¡Seguro que bailaba muy bien!","¡Seguro que bailó muy bien siempre!","Yo bailo toda noche."]],[3,"Ven el domingo y te preparo un sancocho.",["Con mucho gusto. ¿Quiere que lleve algo?","Con mucho gusto. ¿Quieres que llevo algo?","Sancocho domingo sí."]],[4,"Que Dios te bendiga y te cuide, mijo.",["Amén, Tachi. Igualmente, cuídese mucho.","Amén. Igualmente, cuídate tú, señora.","Dios bendiga."]]]};
if(!st.fam)st.fam={rina:0,baye:0,fredo:0,tari:0,tachi:0,seen:{},talk:{}};
const subEN=en=>curFL()<=2?" ("+en+")":"";
function trust(id,n,why){const f=FAMN[id];if(!f)return;const v0=st.fam[id]||0,v=Math.max(0,Math.min(100,v0+n));st.fam[id]=v;const t0=tierOf(v0),t1=tierOf(v);save();
  if(t1>t0){st.fam.seen[id+t1]=0;setTimeout(()=>toast(f[2]+" "+f[1]+": "+TIERS[t1][1]+". New moment unlocked in Tu vida."),400)}else if(why)toast(f[2]+" "+f[1]+" +"+n+" confianza · "+why)}
function trustRandom(n,k,why){shuffle(FAM.map(f=>f[0])).slice(0,k).forEach(id=>trust(id,n,why))}
/* ---- Tu vida screen with tabs (LB / RB switch tabs) ---- */
let LIFE_TAB="fam";
const LTABS=[["fam","Familia"],["mis","Misiones"],["emi","Reto de Emily"],["alb","Álbum"],["map","Mapa"]];
function renderLife(){const tabs=`<div class="seg" role="tablist">${LTABS.map(([k,n])=>`<button role="tab" aria-selected="${LIFE_TAB===k}" class="${LIFE_TAB===k?"on":""}" data-lt="${k}">${n}</button>`).join("")}</div>`;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🏡 Tu vida en Cartagena</h1><button class="btn sm" id="lifeBack">Back</button></div>${tabs}<div id="lifeBody" class="stack"></div></div>`;
  document.getElementById("lifeBack").onclick=()=>openScreen(renderMenu);view.querySelectorAll("[data-lt]").forEach(b=>b.onclick=()=>{LIFE_TAB=b.dataset.lt;renderLife()});
  const body=document.getElementById("lifeBody");({fam:lifeFam,mis:lifeMis,emi:lifeEmi,alb:lifeAlb,map:lifeMap})[LIFE_TAB](body)}
window.HZlife=(t)=>{if(t)LIFE_TAB=t;openScreen(renderLife)};
function lifeFam(body){const td=today();
  body.innerHTML=`<div class="small muted">Talk with each of them once a day in Spanish. Trust also grows from your daily plan, conversations and real-life missions.</div>`+FAM.map(([id,n,ic])=>{const v=st.fam[id]||0,t=tierOf(v),talked=st.fam.talk[id]===td;
    const moments=MOMENT[id].slice(0,Math.max(0,t)).length;
    return `<div class="win stack" style="gap:4px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>${ic} ${n}</b><span class="chip ${t>=2?"good":""}">${TIERS[t][1]} · ${v}/100</span></div>
     <div class="bar" style="height:8px"><i style="width:${v}%;background:#e0457b"></i></div>
     <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm ${talked?"":(id===FAMLOW()?"gold":"")}" data-talk="${id}" ${talked?"disabled":""}>${talked?"Ya hablaron hoy ✓":"💬 Hablar con "+n+(id===FAMLOW()?" · sugerido":"")}</button>${moments?`<button class="btn sm" data-mom="${id}">⭐ Momentos (${moments})</button>`:""}</div></div>`}).join("");
  body.querySelectorAll("[data-talk]").forEach(b=>b.onclick=()=>openScreen(()=>talkScreen(b.dataset.talk)));
  body.querySelectorAll("[data-mom]").forEach(b=>b.onclick=()=>{const id=b.dataset.mom,f=FAMN[id],t=tierOf(st.fam[id]||0);dialog(MOMENT[id].slice(0,t).map(m=>({who:f[1],t:m[0]+subEN(m[1])})))})}
/* pick the exchange at or below your level you've seen least recently; from A2, every other talk you build the reply from word tiles */
function talkPick(id){const fl=curFL(),pool=TALK[id].map((x,i)=>[x,i]).filter(([x])=>x[0]<=Math.max(1,fl));if(!st.fam.used)st.fam.used={};const u=st.fam.used[id]=st.fam.used[id]||{};
  pool.sort((a,b)=>(u[a[1]]||0)-(u[b[1]]||0)||b[0][0]-a[0][0]);const [x,i]=pool[0];u[i]=Date.now();return{lv:x[0],q:x[1],a:x[2]}}
function talkScreen(id){const f=FAMN[id],T=talkPick(id),ex=[T.q,T.a];if(!st.fam.n)st.fam.n=0;st.fam.n++;
  if(curFL()>=2&&st.fam.n%2===0)return talkBuild(id,ex);
  const opts=shuffle(ex[1].map((t,i)=>({t,ok:i===0})));
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">${f[2]} ${f[1]}</h1><button class="btn sm" id="tkBack">Back</button></div>
   <div class="win" style="font-size:19px">«${esc(ex[0])}»</div><div class="small muted">Elige tu respuesta · Pick your answer</div>
   <div class="opts">${opts.map((o,i)=>`<button class="opt" data-tk="${i}"><span>${esc(o.t)}</span></button>`).join("")}</div></div>`;
  document.getElementById("tkBack").onclick=()=>HZlife("fam");try{sayES(ex[0])}catch(e){}
  view.querySelectorAll("[data-tk]").forEach(b=>b.onclick=()=>talkResult(id,ex,opts[+b.dataset.tk].ok,opts[+b.dataset.tk].t))}
function talkBuild(id,ex){const f=FAMN[id],good=ex[1][0].split(/\s+/),extra=shuffle(ex[1].slice(1).join(" ").split(/\s+/).filter(w=>!good.includes(w))).slice(0,2);
  const tiles=shuffle(good.concat(extra).map((w,i)=>({w,i})));const built=[];
  const draw=()=>{view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">${f[2]} ${f[1]}</h1><button class="btn sm" id="tkBack">Back</button></div>
    <div class="win" style="font-size:19px">«${esc(ex[0])}»</div><div class="small muted">Dilo tú: build your reply from the words · Build it yourself</div>
    <div class="win" style="min-height:44px;font-size:18px">${built.length?esc(built.map(t=>t.w).join(" ")):"<span class='muted'>· · ·</span>"}</div>
    <div class="row" style="gap:6px;flex-wrap:wrap">${tiles.map((t,k)=>built.includes(t)?"":`<button class="btn sm" data-tl="${k}">${esc(t.w)}</button>`).join("")}</div>
    <div class="row" style="gap:6px"><button class="btn sm" id="tlUndo">⌫ Borrar</button><button class="btn gold" id="tlOk" style="flex:1" ${built.length?"":"disabled"}>Listo · Done</button></div></div>`;
   document.getElementById("tkBack").onclick=()=>HZlife("fam");
   view.querySelectorAll("[data-tl]").forEach(b=>b.onclick=()=>{built.push(tiles[+b.dataset.tl]);draw()});
   document.getElementById("tlUndo").onclick=()=>{built.pop();draw()};
   document.getElementById("tlOk").onclick=()=>{const said=built.map(t=>t.w).join(" ");st.rub.e.push({l:Math.max(1,curFL()),k:0,ok:said===ex[1][0]?1:0,u:1,ms:0});talkResult(id,ex,said===ex[1][0],said,true)}};
  try{sayES(ex[0])}catch(e){}draw()}
function talkResult(id,ex,ok,said,built){const f=FAMN[id];{st.fam.talk[id]=today();const t0=tierOf(st.fam[id]||0);const o={ok,t:said};trust(id,o.ok?(built?10:8):3);if(o.ok)albAdd(o.t);
    const t1=tierOf(st.fam[id]||0),mom=t1>t0?MOMENT[id][t1-1]:null;
    view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:14px">${f[2]} ${f[1]} ${o.ok?"😊":"🙂"}</h1><div class="win">${o.ok?"¡Eso! That's exactly how you'd answer. +"+(built?10:8)+" confianza":"Casi. A natural answer: «"+esc(ex[1][0])+"». They appreciate that you tried: +3 confianza"}</div>
     ${mom?`<div class="win" style="border-color:#e0457b"><b>⭐ Nuevo momento</b><div style="margin-top:4px">«${esc(mom[0])}»</div><div class="small muted">${esc(mom[1])}</div></div>`:""}
     <button class="btn gold wide" id="tkDone">Back to the family</button></div>`;
    if(mom)try{sayES(mom[0])}catch(e){}document.getElementById("tkDone").onclick=()=>HZlife("fam")}}
/* ---- the toast (finale) ---- */
const TOAST=[["Empieza · Open",["Buenas noches a todos. Quiero decir unas palabras.","Hola gente, escuchen acá.","Buenas noches, yo quiero hablar a ustedes."],"Formal and warm. «Hablar a ustedes» isn't natural; «decir unas palabras» is the set phrase for a toast."],
 ["Agradece · Thank them",["Gracias por recibirme en su casa como a uno más de la familia.","Gracias para recibirme en su casa.","Gracias por me recibir en su casa."],"Gracias por (not para), and the pronoun joins the end of the verb: recibirme."],
 ["Rina y Baye",["Rina, Baye: gracias por su cariño y por tanta comida rica.","Rina, Baye: gracias para su cariño y para tanta comida.","Rina, Baye: gracias por tu cariño, señores."],"Two people with usted plural: su cariño. Gracias por again."],
 ["Tu historia · Your story",["Cuando llegué, no entendía nada. Hoy entiendo casi todo, y es gracias a ustedes.","Cuando llego, no entendí nada. Hoy entiendo todo por ustedes.","Cuando llegué, no entendí nada nunca, y hoy sí."],"Llegué (one moment, preterite) and no entendía (an ongoing state back then, imperfect)."],
 ["Emily",["Y Emily, gracias por tu paciencia y por enseñarme tu mundo.","Y Emily, gracias para tu paciencia.","Y Emily, gracias por su paciencia de tú."],"With Emily you use tú: tu paciencia, tu mundo."],
 ["El brindis · Raise your glass",["¡Salud por la familia!","¡Salud a familia!","¡Salud para el familia!"],"«¡Salud por...!» is the classic toast. Familia is feminine: la familia."]];
let TST=null;
function toastReady(){const fl=curFL(),low=FAM.filter(([id])=>(st.fam[id]||0)<50);return{ok:fl>=3&&!low.length,fl,low}}
function toastGo(){const r=toastReady();if(!r.ok){openScreen(()=>{view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🥂 El brindis</h1><button class="btn sm" id="tbB">Back</button></div>
   <div class="win">The family dinner is the finale. To give the toast you need to reach B1 and have everyone at «Amigo de la casa» (50) or higher.</div>
   <div class="win stack" style="gap:4px"><div>${r.fl>=3?"✅":"⬜"} Level B1 (you're ${LVN[r.fl]})</div>${FAM.map(([id,n,ic])=>`<div>${(st.fam[id]||0)>=50?"✅":"⬜"} ${ic} ${n}: ${st.fam[id]||0}/50</div>`).join("")}</div>
   <button class="btn gold wide" id="tbFam">🏡 Go to the family</button></div>`;document.getElementById("tbB").onclick=()=>openScreen(renderMenu);document.getElementById("tbFam").onclick=()=>HZlife("fam")});return}
  TST={i:0,miss:0,opts:null};openScreen(toastRender)}
function toastRender(){const T=TST;if(T.i>=TOAST.length)return toastSpeech();const p=TOAST[T.i];if(!T.opts||T.optsFor!==T.i){T.opts=shuffle(p[1].map((t,k)=>({t,ok:k===0})));T.optsFor=T.i;T.fb=null}
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">🥂 El brindis · ${T.i+1}/${TOAST.length}</h1><button class="btn sm" id="tbB">Back</button></div>
   <div class="small muted">Everyone is at the table. Glasses up. Build your toast one line at a time.</div><div class="win"><b>${esc(p[0])}</b></div>
   <div class="opts">${T.opts.map((o,k)=>`<button class="opt" data-to="${k}"><span>${esc(o.t)}</span></button>`).join("")}</div>${T.fb?`<div class="why no small">${esc(T.fb)}</div>`:""}</div>`;
  document.getElementById("tbB").onclick=()=>openScreen(renderMenu);
  view.querySelectorAll("[data-to]").forEach(b=>b.onclick=()=>{const o=T.opts[+b.dataset.to];if(o.ok){albAdd(o.t);try{sayES(o.t)}catch(e){}T.i++;T.fb=null;toastRender()}else{T.miss++;T.fb="Casi. "+p[2];toastRender()}})}
function toastSpeech(){const lines=TOAST.map(p=>p[1][0]);
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">🥂 Tu brindis</h1><div class="win stack" style="gap:6px;font-size:17px">${lines.map(l=>`<div>${esc(l)}</div>`).join("")}</div>
   <button class="btn" id="tbHear">🔊 Escuchar · Hear it</button><button class="btn gold wide" id="tbRaise">🥂 Levantar la copa · Raise your glass</button></div>`;
  document.getElementById("tbHear").onclick=()=>{let k=0;const nx=()=>{if(k<lines.length){try{sayES(lines[k++])}catch(e){}setTimeout(nx,2600)}};nx()};
  document.getElementById("tbRaise").onclick=()=>{toWorld();setTimeout(()=>dialog([{who:"Baye",t:"¡Erda, qué discurso! ¡Salud!"},{who:"Rina",t:"Ay, mijo, me hiciste llorar."},{who:"Fredo",t:"¿Y qué, ya no estás «embarazado»?"},{who:"Tachi",t:"¡Ese es de los nuestros!"},{who:"Tari",t:"¡Salud, cuñado! Eso merece otra ronda."},{who:"Emily",t:"Estoy muy orgullosa de ti."}],()=>openScreen(toastEnd)),300)}}
function toastEnd(){if(!st.toast){st.toast={d:today(),miss:TST?TST.miss:0};FAM.forEach(([id])=>trust(id,10));gainXP(300);gainCash(150);save();RN=null}try{sfx.rank()}catch(e){}
  view.innerHTML=`<div class="stack" style="text-align:center"><h1 class="pix" style="font-size:18px">🥂 ¡Lo lograste!</h1><div class="win">You gave a toast in Spanish at the family table, and they understood every word. That was the goal of Horizonte Sprint.<br><br><b>+300 XP · +$150 · +10 confianza with everyone</b></div>
   <div class="small muted">La historia sigue: B2 and C1 are open for real costeño fluency, and the family keeps talking.</div><button class="btn gold wide" id="teGo">Seguir · Keep going</button></div>`;
  document.getElementById("teGo").onclick=()=>openScreen(renderMenu)}
/* ---- conversations with consequences ---- */
const SIT={
 s1:{lv:2,t:"Regateo en Bazurto",who:"Vendedora",place:"bazurto",intro:"You need mangos for Rina. Get a fair price and leave the vendor smiling.",turns:[
  ["¡A la orden, mi amor! ¿Qué va a llevar?",[["Buenas. ¿A cómo tiene el mango?",2],["Mango. ¿Cuánto?",0],["Dame mango.",-1]]],
  ["A tres mil el kilo, fresquecito.",[["¿Me lo deja en dos mil quinientos si llevo dos kilos?",2],["Bueno, deme uno.",0],["¡Qué caro! Eso es un robo.",-1]]],
  ["Ay, usted sí sabe. Listo, se lo dejo así. ¿Algo más?",[["No, así está bien. ¡Muchas gracias, que le vaya bien!",2],["Nada más.",0],["No.",-1]]]],
  end:[["You paid full price and the vendor barely looked at you. Politeness first next time.","😐"],["Fair deal. The vendor nodded. Not bad at all.","🙂"],["Two kilos at a discount, and the vendor called you «mi rey». Rina will be proud.","😄"]],fam:"rina"},
 s3:{lv:2,t:"Se fue la luz",who:"Rina",place:"casa",intro:"A blackout hits the family house at night. Help out and keep the mood up.",turns:[
  ["¡Se fue la luz! Mijo, ¿me ayudas a buscar las velas?",[["¡Claro! ¿Dónde están?",2],["¿Velas?",0],["No veo nada, me voy a dormir.",-1]]],
  ["Creo que están en el cajón de la cocina, al lado de la nevera.",[["Ya las encontré. ¿Tiene fósforos?",2],["¿Qué es un cajón?",0],["No las encuentro, ya me rindo.",-1]]],
  ["Sin luz y sin aire... ¡vamos a la terraza a echar cuentos!",[["¡Buena idea! Yo llevo las sillas.",2],["Prefiero quedarme adentro.",0],["¡Qué aburrido!",-1]]]],
  end:[["You went to bed early. Everyone else told stories without you.","😐"],["You helped and hung out a while. A quiet, nice night.","🙂"],["Candles, chairs on the terrace, stories until the power came back. Best blackout ever.","😄"]],fam:"baye"},
 s2:{lv:3,t:"El taxista bravo",who:"Taxista",place:"manga",intro:"You gave the driver the wrong neighborhood. He's annoyed and stuck in traffic. Turn it around.",turns:[
  ["¡Erda, mi llave! Usted me dijo Manga, y esto es Crespo. ¿Ahora qué?",[["Qué pena con usted, señor, me equivoqué. ¿Me lleva a Manga? Le pago la diferencia.",2],["No sé.",0],["¡Usted no me entendió!",-1]]],
  ["Hmm. Con este trancón nos demoramos media hora.",[["Tranquilo, no tengo afán. ¿Y a usted cómo le va el día?",2],["Ok.",0],["¡Apúrese, pues!",-1]]],
  ["Ah, pues bien, gracias por preguntar. Ya casi llegamos.",[["Usted es muy amable. Que tenga buena tarde.",2],["Listo.",0],["Por fin.",-1]]]],
  end:[["You arrived, but the ride was tense and he charged extra.","😐"],["You got there with no drama.","🙂"],["By the end he was telling you his favorite places to eat in Manga. «Qué pena con usted» works wonders.","😄"]],fam:"tachi"}};
let SITS=null;
function sitStart(id){SITS={id,S:SIT[id],i:0,score:0,log:[]};openScreen(sitRender)}
function sitRender(){const C=SITS,S=C.S;if(C.i>=S.turns.length)return sitEnd();const tn=S.turns[C.i];if(!C.opts||C.optsFor!==C.i){C.opts=shuffle(tn[1].slice());C.optsFor=C.i}
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">🎭 ${esc(S.t)}</h1><button class="btn sm" id="siB">Back</button></div>
   ${C.i===0?`<div class="small muted">${esc(S.intro)}</div>`:""}${C.log.map(l=>`<div class="small muted">${esc(l)}</div>`).join("")}
   <div class="win"><b>${esc(S.who)}:</b> «${esc(tn[0])}»</div><div class="opts">${C.opts.map((o,k)=>`<button class="opt" data-so="${k}"><span>${esc(o[0])}</span></button>`).join("")}</div></div>`;
  document.getElementById("siB").onclick=()=>openScreen(renderRuta);try{sayES(tn[0])}catch(e){}
  view.querySelectorAll("[data-so]").forEach(b=>b.onclick=()=>{const o=C.opts[+b.dataset.so];C.score+=o[1];if(o[1]===2)albAdd(o[0]);C.log.push(S.who+": "+tn[0]+" → Tú: "+o[0]);st.rub.e.push({l:S.lv,k:0,ok:o[1]===2?1:0,u:1,ms:0});C.i++;sitRender()})}
function sitEnd(){const C=SITS,S=C.S,max=S.turns.length*2,k=C.score>=max-1?2:C.score>=Math.ceil(max/2)?1:0,e=S.end[k];
  if(!st.sit)st.sit={};const first=!st.sit[C.id];st.sit[C.id]=Math.max(st.sit[C.id]||0,k+1);if(k>=1){trust(S.fam,k===2?6:3);gainXP(k===2?40:20)}if(k>=1)mapAdd(S.place);save();RN=null;const nx=nextNode();
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:16px">${e[1]} ${esc(S.t)}</h1><div class="win">${esc(e[0])}</div>${k<1?`<div class="small muted">Try again: polite openers and «qué pena con usted» change how people treat you.</div>`:""}
   ${k>=1&&nx?`<button class="btn gold wide" id="siNext">Siguiente paso: ${esc(nx.t)}</button>`:`<button class="btn gold wide" id="siAgain">Intentar otra vez · Try again</button>`}<button class="btn wide" id="siBack">Back</button></div>`;
  const a=document.getElementById("siNext");if(a)a.onclick=()=>nx.go();const b=document.getElementById("siAgain");if(b)b.onclick=()=>sitStart(C.id);document.getElementById("siBack").onclick=()=>openScreen(renderRuta)}
/* situations and the toast join the route */
const _rNL=routeNodes;routeNodes=function(){const out=_rNL();const ins=(pred,node)=>{const i=out.findIndex(pred);if(i>=0)out.splice(i,0,node);else out.push(node)};
  const sn=id=>({k:"sit",id,lv:SIT[id].lv,t:SIT[id].t,sub:"Conversación · your words change the ending",done:()=>(st.sit&&st.sit[id]||0)>=2,go:()=>sitStart(id)});
  const lv2=out.filter(n=>n.lv===2),b2=lv2.find(n=>n.k==="boss");if(b2)out.splice(out.indexOf(b2)+1,0,sn("s1"));else ins(n=>n.id==="g2",sn("s1"));
  ins(n=>n.id==="g2",sn("s3"));const lv3=out.filter(n=>n.lv===3);const mid=lv3[Math.floor(lv3.length/2)];if(mid)out.splice(out.indexOf(mid),0,sn("s2"));
  ins(n=>n.id==="g3",{k:"toast",id:"toast",lv:3,t:"El brindis · The family toast",sub:"Finale · needs everyone at 50 confianza",done:()=>!!st.toast,go:()=>toastGo()});return out};
RN=null;ICON.sit="🎭";ICON.toast="🥂";
/* ---- today's plan (about 10 minutes) with a forgiving streak ---- */
const wkKey=d=>{const x=parseD(d);const day=(x.getDay()+6)%7;x.setDate(x.getDate()-day);return iso(x)};
const doneCount=()=>nodes().filter(n=>n.done()).length;
function hoyRoll(){const td=today();if(!st.hoy)st.hoy={d:null,base:0,streak:0,last:null,fz:{},cel:null};const H=st.hoy;if(H.d===td)return H;
  if(H.last&&H.last!==addDays(td,-1)&&H.streak>0){const gap=dayDiff(H.last,td)-1,wk=wkKey(td);if(gap===1&&!H.fz[wk]){H.fz[wk]=1;H.last=addDays(td,-1);setTimeout(()=>toast("Comodín usado: your streak survived yesterday. One per week."),1500)}else H.streak=0}
  H.d=td;H.base=doneCount();H.review=null;save();return H}
function hoyState(){const H=hoyRoll(),td=today();return{H,route:doneCount()>H.base,story:st.ci.day===td,review:H.review===td}}
function hoyCheck(){const s=hoyState(),H=s.H,td=today();if(s.route&&s.story&&s.review&&H.cel!==td){H.cel=td;H.last=td;H.streak=(H.streak||0)+1;gainXP(40);trustRandom(4,2);save();try{sfx.rank()}catch(e){}
  setTimeout(()=>toast("🎉 ¡Plan de hoy completo! Racha: "+H.streak+" día"+(H.streak===1?"":"s")+". +40 XP"),300)}}
setInterval(()=>{try{hoyCheck()}catch(e){}},4000);
function quickReview(){const seen=ITEMS.filter(it=>st.seen[it.id]&&(typeof itemOpen!=="function"||itemOpen(it)));const base=seen.length>=6?seen:ITEMS.filter(it=>itemOpen(it));
  const items=(window.adaptivePick?adaptivePick(base):shuffle(base)).slice(0,6);startBattle({mode:"train",title:"Repaso rápido · Quick review",items:shuffle(items),requeue:true,atk:2,safe:true,hoyR:true})}
const _ebH=endBattle;endBattle=function(){const b=battle;const r=_ebH.apply(this,arguments);try{if(b&&b.hoyR){st.hoy.review=today();save();hoyCheck()}}catch(e){}return r};
function hoyBox(){const s=hoyState(),H=s.H,wk=wkKey(today()),fz=H.fz[wk]?0:1;const row=(ok,t,id,lbl)=>`<div class="row" style="gap:8px;align-items:center"><span class="chip ${ok?"good":""}" style="min-width:26px;text-align:center">${ok?"✓":"·"}</span><span style="flex:1">${t}</span>${ok?"":`<button class="btn sm gold" id="${id}">${lbl}</button>`}</div>`;
  const all=s.route&&s.story&&s.review;
  return `<div class="win stack" id="hoyBox" style="gap:6px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>☀️ Hoy · Today (about 10 min)</b><span class="chip ${H.streak?"good":""}">🔥 Racha ${H.streak||0} · comodín ${fz}/1</span></div>
   ${row(s.route,"One step on your route","hoyR","Siguiente paso")}${row(s.story,"One story","hoyS","🎧 Escuchar")}${row(s.review,"3-minute review","hoyV","Repasar")}
   <div class="small muted">${all?"¡Listo por hoy! Anything more is a bonus.":"Miss a day and the comodín (one per week) keeps your streak alive."}</div>${toastLine()}</div>`}
/* the finale stays in view: level plus everyone's trust, right on the daily card */
function toastLine(){if(st.toast)return `<div class="small" style="border-top:1px solid var(--line,#33406a);padding-top:6px">🥂 El brindis ✓ · B2 and C1 are your road to real costeño fluency.</div>`;
  const fl=curFL();return `<div class="stack" style="gap:4px;border-top:1px solid var(--line,#33406a);padding-top:6px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b class="small">🥂 Camino al brindis · Road to the toast</b><span class="chip ${fl>=3?"good":""}">${fl>=3?"✓ ":""}${LVN[fl]} / B1</span></div>
   <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">${FAM.map(([id,n,ic])=>{const v=st.fam[id]||0;return `<div class="small" style="text-align:center">${ic} ${n}<div class="bar" style="height:6px;margin-top:2px"><i style="width:${Math.min(100,v/50*100)}%;background:${v>=50?"#3fb950":"#e0457b"}"></i></div></div>`}).join("")}</div></div>`}
const _rmL=renderMenu;renderMenu=function(){const r=_rmL.apply(this,arguments);try{const u=document.getElementById("usBox");if(u&&!document.getElementById("hoyBox")){u.insertAdjacentHTML("beforebegin",hoyBox()+`<button class="btn gold wide" id="lifeBtn">🏡 Tu vida en Cartagena · familia, misiones, reto de Emily, álbum, mapa</button>`);
   const g=(id,fn)=>{const e=document.getElementById(id);if(e)e.onclick=fn};g("hoyR",()=>HZnext());g("hoyV",quickReview);g("lifeBtn",()=>HZlife());
   g("hoyS",()=>{const nxt=CI.find(x=>x.lv<=curFL()&&!st.ci.done[x.id])||shuffle(CI.filter(x=>x.lv<=curFL()))[0];if(nxt)ciStart(nxt.id)})}
  const hb=document.getElementById("hrsBox");if(hb&&!document.getElementById("fastBtn")){const rows=hb.querySelectorAll(".row");const last=rows[rows.length-1];if(last){last.insertAdjacentHTML("beforeend",`<button class="btn sm" id="fastBtn">📈 Antes y ahora · replay an old story faster</button>`);document.getElementById("fastBtn").onclick=fastReplay}}}catch(e){console.warn(e)}return r};
/* story completion feeds today's plan, then-vs-now and the map */
const STMAP={ci3:"bocagrande",ci4:"bazurto",ci5:"muralla",ci10:"centro",ci18:"sanfelipe",ci20:"getsemani",ci21:"centenario",ci25:"rosario",ci27:"palenque",ci30:"sandiego",ci23:"pico",ci14:"bahia"};
if(!st.ci.first)st.ci.first={};if(!st.ci.best)st.ci.best={};
const _ciRL=ciRender;ciRender=function(){const C=CIS;if(C&&C.phase==="end"&&!C._logged){C._logged=1;const id=C.S.id;st.ci.day=today();if(st.ci.first[id]==null)st.ci.first[id]=C.right;C.prevBest=st.ci.best[id];st.ci.best[id]=Math.max(st.ci.best[id]||0,C.right);if(C.right>=2&&STMAP[id])mapAdd(STMAP[id]);save()}
  const r=_ciRL.apply(this,arguments);try{if(C&&C.phase==="end"){const id=C.S.id,f=st.ci.first[id];const w=view.querySelector(".win");if(w&&f!=null&&C.played>1||w&&f!=null&&f!==C.right)w.insertAdjacentHTML("afterend",`<div class="win small">📈 Antes y ahora · Then and now: first time ${f}/3 → today ${C.right}/3${C.fast?" at faster speed":""}</div>`);hoyCheck()}}catch(e){}return r};
/* faster re-listen of an old story: proof you've improved */
function fastReplay(){const old=CI.filter(x=>x.lv<curFL()&&st.ci.done[x.id]);const s=old.length?shuffle(old)[0]:null;if(!s){toast("Finish a story below your level first, then replay it faster here.");return}
  ciStart(s.id);CIS.fast=1;CIS.played=2;if(ciAud)ciAud.playbackRate=1.2}
/* ---- album of phrases you've used ---- */
if(!st.alb)st.alb={};
function albAdd(t){t=(t||"").trim();if(!t||st.alb[t])return;st.alb[t]=today();save()}
const _ltR=ltRender;ltRender=function(){const r=_ltR.apply(this,arguments);try{const ok=document.getElementById("ltOk");if(ok&&!ok._alb){ok._alb=1;const t=LTS.T.s[LTS.q[0]][1];const h=ok.onclick;ok.onclick=()=>{albAdd(t);h&&h()}}}catch(e){}return r};
const SLANG=["12A","12D","12G","12H","12K"];
const _ansA=answer;answer=function(k){const b=battle;let q=null;try{if(b&&b.phase==="q")q=b.queue[b.i]}catch(e){}const r=_ansA.apply(this,arguments);try{if(q&&b.pick===k&&b.lastOk&&q.it&&SLANG.includes(q.it.lid))albAdd(q.it.a)}catch(e){}return r};
const ALB_TOTAL=()=>LT.reduce((a,t)=>a+t.s.length,0)+ITEMS.filter(it=>SLANG.includes(it.lid)).length+Object.values(SIT).length*3+TOAST.length+FAM.length*3;
function lifeAlb(body){const keys=Object.keys(st.alb).sort((a,b)=>st.alb[b].localeCompare(st.alb[a]));
  body.innerHTML=`<div class="win"><b>📒 Álbum de frases · ${keys.length}/${ALB_TOTAL()}</b><div class="small muted">Every phrase you've produced yourself: thinking tracks you got right, slang you answered, lines from conversations and family talks.</div></div>
   ${keys.length?`<div class="stack" style="gap:4px">${keys.slice(0,80).map((k,i)=>`<button class="btn sm" data-ap="${i}" style="text-align:left;justify-content:flex-start">🔊 ${esc(k)}</button>`).join("")}</div>`:`<div class="small muted">Empty for now. Do a thinking track or talk with the family to start filling it.</div>`}`;
  body.querySelectorAll("[data-ap]").forEach(b=>b.onclick=()=>{try{sayES(keys[+b.dataset.ap])}catch(e){}})}
/* ---- map postcards ---- */
const PLACES=[["centro","Centro Histórico","🏛️","Los colores del Centro"],["getsemani","Getsemaní","🎨","Perdido en Getsemaní"],["bocagrande","Bocagrande","🏖️","Un día en la playa"],["bazurto","Mercado de Bazurto","🐟","El mercado de Bazurto or Regateo en Bazurto"],["muralla","La Muralla","🧱","La muralla al atardecer"],["sanfelipe","Castillo de San Felipe","🏰","El Castillo de San Felipe"],["centenario","Parque Centenario","🍧","El señor de los raspaos"],["rosario","Islas del Rosario","🏝️","Las Islas del Rosario"],["palenque","San Basilio de Palenque","🥁","San Basilio de Palenque"],["sandiego","San Diego","✍️","Gabo y Cartagena"],["pico","Un picó de champeta","🔊","La champeta"],["bahia","La bahía","🌊","El clima de Cartagena"],["manga","Manga","🚕","El taxista bravo"],["casa","La casa de la familia","🏠","Se fue la luz"],["mesa","La mesa del brindis","🥂","El brindis"]];
if(!st.map)st.map={};function mapAdd(k){if(!st.map[k]){st.map[k]=today();save();const p=PLACES.find(x=>x[0]===k);if(p)setTimeout(()=>toast("🗺️ New postcard: "+p[1]),900)}}
if(st.toast)mapAdd("mesa");
const _teM=toastEnd;toastEnd=function(){mapAdd("mesa");return _teM.apply(this,arguments)};
function lifeMap(body){const n=PLACES.filter(p=>st.map[p[0]]).length;
  body.innerHTML=`<div class="win"><b>🗺️ Mapa de Cartagena · ${n}/${PLACES.length}</b><div class="small muted">Each place uncovers when you finish its story or conversation.</div></div>
   <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${PLACES.map(p=>st.map[p[0]]?`<div class="win" style="text-align:center"><div style="font-size:30px">${p[2]}</div><b>${esc(p[1])}</b></div>`:`<div class="win" style="text-align:center;opacity:.55"><div style="font-size:30px">❔</div><div class="small">${esc(p[3])}</div></div>`).join("")}</div>`}
/* ---- surprise events in the city (at most one a day) ---- */
const EVS=[["tachi","📱 Tachi llama","¡Aló, mijo! ¿Vienes el domingo al almuerzo?",["¡Claro que sí, Tachi! ¿Qué llevo?","Sí, viene el domingo.","¿Domingo qué?"]],
 ["fredo","💬 Fredo te escribe","Oye, cuñao, ¿jugamos fútbol mañana en la tarde?",["¡De una! ¿A qué hora?","Sí, mañana jugué.","Fútbol mañana no es."]],
 ["baye","📺 Baye en la terraza","¿Viste el partido anoche? ¡Qué golazo!",["¡Sí, qué partidazo! ¿Usted lo vio completo?","Sí, voy a ver anoche.","¿Qué es golazo?"]],
 ["tari","💼 Tari y la entrevista","¿Me ayudas con mi inglés para una entrevista?",["¡Claro! ¿Cuándo es la entrevista?","Sí, te ayudé mañana.","No, gracias."]],
 ["rina","🍲 Rina en la cocina","Mijo, hice arroz con coco. ¿Quieres?",["¡Sí, por favor! Huele delicioso.","Sí, quise.","No me gusta el coco."]],
 ["tachi","🎉 Fiesta en la cuadra","¡Mijo, vente que hay fiesta en la cuadra! ¿Bailas?",["¡Vamos! Pero no me juzguen.","Bailé mañana.","No bailo nunca jamás."]]];
const _twE=toWorld;toWorld=function(){const r=_twE.apply(this,arguments);try{const td=today();if(!st.evd)st.evd={};if(st.evd.d!==td&&!st.evd.pend&&Math.random()<.3&&Object.keys(st.seen||{}).length>=5){st.evd.pend=1;
   setTimeout(()=>{st.evd.pend=0;if(typeof mode==="undefined"||mode!=="world"||dlgOpen)return;const ev=EVS[Math.floor(Math.random()*EVS.length)];st.evd.d=today();save();
    dialog([{who:FAMN[ev[0]][1],t:ev[2]}],()=>openScreen(()=>evScreen(ev)))},2500)}}catch(e){}return r};
function evScreen(ev){const opts=shuffle(ev[3].map((t,i)=>({t,ok:i===0})));const f=FAMN[ev[0]];
  view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:14px">${esc(ev[1])}</h1><div class="win">${f[2]} <b>${f[1]}:</b> «${esc(ev[2])}»</div><div class="opts">${opts.map((o,i)=>`<button class="opt" data-ev="${i}"><span>${esc(o.t)}</span></button>`).join("")}</div></div>`;
  try{sayES(ev[2])}catch(e){}view.querySelectorAll("[data-ev]").forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.ev];trust(ev[0],o.ok?6:2);if(o.ok)albAdd(o.t);gainXP(o.ok?15:5);
   view.innerHTML=`<div class="stack"><div class="win">${o.ok?"¡Perfecto! "+f[1]+" sonríe. +6 confianza":"Casi. Natural: «"+esc(ev[3][0])+"». +2 confianza for trying"}</div><button class="btn gold wide" id="evOk">Volver a la calle · Back to the city</button></div>`;
   document.getElementById("evOk").onclick=()=>toWorld()})}
/* ---- real-life missions (weekly) ---- */
const MIS=[[1,"Send Emily a voice note in Spanish: «Hola, amor. ¿Cómo estás?»","rina"],[1,"Say «buenos días» and «gracias» in Spanish to someone today.","tachi"],[1,"Put sticky notes with Spanish names on 5 things at home.","tari"],[1,"Listen to 15 minutes of Spanish (a podcast or video), then log it in Listening hours.","baye"],[1,"Practice your coffee order out loud: «¿Me regala un tinto, por favor?»","fredo"],
 [2,"Send Emily a 20-second voice note about your day in Spanish.","rina"],[2,"Ask someone in the family one question about their week.","tachi"],[2,"Write 5 sentences about your weekend in Spanish.","baye"],[2,"Switch your phone to Spanish for one day.","tari"],[2,"Watch a short video in Spanish with Spanish subtitles.","fredo"],
 [3,"Talk with a family member for 3 minutes in Spanish (call or voice notes).","tachi"],[3,"Tell Emily a short story from your childhood in Spanish.","rina"],[3,"Narrate what you're doing in Spanish while you cook a meal.","baye"],[3,"Look up the lyrics of a champeta or vallenato song and learn one line.","fredo"],[3,"Send a voice note using a costeño expression (¡erda!, mi llave, ajá).","tari"]];
function misWeek(){const wk=wkKey(today());if(!st.mis||st.mis.wk!==wk){const fl=curFL();const pool=MIS.map((m,i)=>[m,i]).filter(([m])=>m[0]<=Math.min(3,fl));const pick=shuffle(pool.filter(([m])=>m[0]===Math.min(3,fl))).concat(shuffle(pool)).filter((v,i,a)=>a.findIndex(x=>x[1]===v[1])===i).slice(0,3).map(x=>x[1]);st.mis={wk,list:pick,done:{}};save()}return st.mis}
function lifeMis(body){const M=misWeek();
  body.innerHTML=`<div class="win"><b>🌎 Misiones de la semana · ${Object.keys(M.done).length}/3</b><div class="small muted">Real Spanish, in real life. Honor system: tap «Lo hice» when you've done it. New missions every Monday.</div></div>`+
   M.list.map(i=>{const m=MIS[i],d=M.done[i],f=FAMN[m[2]];return `<div class="win stack" style="gap:6px"><div>${esc(m[1])}</div><div class="row" style="justify-content:space-between;gap:6px;flex-wrap:wrap"><span class="small muted">Reward: +30 XP · +6 confianza with ${f[2]} ${f[1]}</span>${d?`<span class="chip good">✓ Hecho</span>`:`<button class="btn sm gold" data-mi="${i}">Lo hice · I did it</button>`}</div></div>`}).join("");
  body.querySelectorAll("[data-mi]").forEach(b=>b.onclick=()=>{const i=+b.dataset.mi,m=MIS[i];M.done[i]=today();gainXP(30);trust(m[2],6,"misión");save();if(Object.keys(M.done).length===3){gainCash(60);setTimeout(()=>toast("🌎 ¡Todas las misiones de la semana! +$60"),600)}HZlife("mis")})}
/* ---- Emily's weekly challenge ---- */
function lifeEmi(body){const wk=wkKey(today());if(!st.emc||st.emc.wk!==wk)st.emc={wk,ph:st.emc&&st.emc.wk!==wk?[]:(st.emc?st.emc.ph:[]),ok:{},done:0};const E=st.emc;
  if(E.ph.length<5){body.innerHTML=`<div class="win"><b>💌 Reto de Emily</b><div class="small muted">Ask Emily for 5 Spanish phrases she wants you to learn this week. Type them here, practice them, then surprise her.</div></div>
    ${[0,1,2,3,4].map(i=>`<input type="text" id="emi${i}" placeholder="Frase ${i+1}" value="${esc(E.ph[i]||"")}" style="width:100%;padding:8px;font-size:16px">`).join("")}<button class="btn gold wide" id="emiSave">Guardar · Save</button>`;
   document.getElementById("emiSave").onclick=()=>{const ph=[0,1,2,3,4].map(i=>(document.getElementById("emi"+i).value||"").trim()).filter(Boolean);if(ph.length<5){toast("Add all 5 phrases first.");E.ph=ph;save();return}E.ph=ph;save();HZlife("emi")};return}
  const n=Object.keys(E.ok).length;
  body.innerHTML=`<div class="win"><b>💌 Reto de Emily · ${n}/5</b><div class="small muted">Listen, repeat out loud, and mark each one when you can say it without looking.</div></div>`+
   E.ph.map((p,i)=>`<div class="win row" style="gap:6px;justify-content:space-between;flex-wrap:wrap"><span style="flex:1;min-width:0">${esc(p)}</span><button class="btn sm" data-es="${i}">🔊</button>${E.ok[i]?`<span class="chip good">✓</span>`:`<button class="btn sm gold" data-eo="${i}">Ya me la sé</button>`}</div>`).join("")+
   (n===5?`<div class="win" style="border-color:#e0457b"><b>¡Sorpréndela!</b> Say all five to Emily today, out of nowhere.${E.done?"":" +50 XP"}</div>`:"")+`<button class="btn sm" id="emiNew">Cambiar frases · New phrases</button>`;
  body.querySelectorAll("[data-es]").forEach(b=>b.onclick=()=>{try{sayES(E.ph[+b.dataset.es])}catch(e){}});
  body.querySelectorAll("[data-eo]").forEach(b=>b.onclick=()=>{E.ok[+b.dataset.eo]=1;albAdd(E.ph[+b.dataset.eo]);if(Object.keys(E.ok).length===5&&!E.done){E.done=1;gainXP(50);try{sfx.rank()}catch(e){}}save();HZlife("emi")});
  document.getElementById("emiNew").onclick=()=>{E.ph=[];E.ok={};save();HZlife("emi")}}

/* ---------- 25. Review fixes: earned rewards, no stakes, one daily list, recall first, extras after the toast ---------- */
/* care packages: a known reward in a fixed rotation (no rolls); exclusive looks are earned by milestones */
const CARE_R=[["$80 in pesos",()=>{st.cash+=80}],["3 Capture nets",()=>{st.items.net+=3}],["2 Tintos and 1 Intel",()=>{st.items.coffee+=2;st.items.intel++}],["An arepa and a Xolo call",()=>{st.items.mre++;st.items.wingman++}],["$120 in pesos",()=>{st.cash+=120}],["A Master net",()=>{st.items.mnet++}]];
openCare=function(){st.careN=(st.careN||0)+1;const r=CARE_R[(st.careN-1)%CARE_R.length];r[1]();save();return{t:r[0]+". (Next: "+CARE_R[st.careN%CARE_R.length][0]+")"}};
const MILES=[["El brindis: give the family toast",()=>!!st.toast],["A 7-day Hoy streak",()=>(st.hoy&&st.hoy.streak||0)>=7],["Reach A2",()=>curFL()>=2],["Reach B1",()=>curFL()>=3],["50 phrases in your album",()=>Object.keys(st.alb||{}).length>=50],
 ["Everyone at «De confianza»",()=>FAM.every(([id])=>(st.fam[id]||0)>=75)],["Uncover the whole map",()=>PLACES.every(p=>st.map&&st.map[p[0]])],["Finish every story",()=>CI.every(x=>st.ci.done[x.id])],["Complete a Reto de Emily",()=>!!(st.emc&&st.emc.done)],
 ["All 3 missions in one week",()=>!!(st.mis&&Object.keys(st.mis.done).length>=3)],["Reach B2",()=>curFL()>=4],["A 30-day Hoy streak",()=>(st.hoy&&st.hoy.streak||0)>=30],["Reach C1",()=>curFL()>=5]];
const CRATES=Object.keys(LOOKS).filter(k=>LOOKS[k].crate);const crateMile=k=>MILES[CRATES.indexOf(k)%MILES.length];
window.HZcrateHow=k=>"Earn: "+crateMile(k)[0];
CRATES.forEach(k=>{if(LOOKS[k].d)LOOKS[k].d=LOOKS[k].d.replace(/Care package exclusive\.\s*/,"Earned look. ")});
setInterval(()=>{try{CRATES.forEach(k=>{if(st.look.own.includes(k))return;const m=crateMile(k);if(m[1]()){st.look.own.push(k);save();toast("👕 Earned: "+LOOKS[k].n+" ("+m[0]+"). It's in your Locker.")}})}catch(e){}},5000);
/* capture uses your first-try accuracy in that fight */
window.HZcapAcc=b=>{const fv=Object.values((b&&b.firstTry)||{});return fv.length?fv.filter(Boolean).length/fv.length:0};
/* confidence check: off by default (no stakes either way) */
if(st.betsDef==null){st.betsDef=1;st.bets=false;save()}
/* one streak: the Hoy streak; the old answer streak mirrors it */
touchStreak=function(){};
setInterval(()=>{try{if(st.streak&&st.hoy){st.streak.n=st.hoy.streak||0;st.streak.last=st.hoy.last||st.streak.last}}catch(e){}},3000);
/* Mandados becomes the optional extras screen */
const _roX=renderOrders;renderOrders=function(){const r=_roX.apply(this,arguments);try{const st0=view.querySelector(".stack");if(st0&&!document.getElementById("xtraNote"))st0.insertAdjacentHTML("afterbegin",`<div class="win small" id="xtraNote" style="border-color:#FFC93C">⭐ Extras · optional. Your daily plan is <b>Hoy</b> in the menu; everything here is a bonus, never a chore.</div>`)}catch(e){}return r};
/* side modes open after the toast */
const SIDE=["spire","desk","motor","orderly","hangar","bunker"];const sideLocked=b=>b&&SIDE.includes(b.id)&&!st.toast;
const _ebX=enterBuilding;enterBuilding=function(b){if(sideLocked(b)){dialog([{who:b.n,t:"Este es un extra. Se abre después del brindis con la familia. This one is an extra: it opens after the family toast. For now, follow Tu ruta (X)."}]);return}return _ebX.apply(this,arguments)};
const _dbX=drawBuilding;drawBuilding=function(b,ox,oy,s){_dbX.apply(this,arguments);if(!sideLocked(b)||!window.bOpen(b))return;try{const px=(b.x*T-ox)*s,py=(b.y*T-oy)*s,W=b.w*T*s,H=b.h*T*s;cx.save();cx.fillStyle="rgba(12,15,23,.5)";cx.fillRect(px,py,W,H);
  const fs=Math.max(8,Math.round(5.5*s));cx.font=`${fs}px "Press Start 2P", monospace`;cx.textAlign="center";cx.textBaseline="middle";cx.fillStyle="#FCD116";cx.fillText("🔒 EXTRA",px+W/2,py+H/2);cx.restore()}catch(e){}};
/* menu: Hoy and Tu vida first; the detailed progress cards fold into one section */
const _rmX=renderMenu;renderMenu=function(){const r=_rmX.apply(this,arguments);try{if(!document.getElementById("progFold")){const ids=["pathBox","rubBox","hrsBox"].map(i=>document.getElementById(i)).filter(Boolean);if(ids.length){
   const rb=document.getElementById("rutaBtn"),lb=document.getElementById("lifeBtn");if(rb&&lb)lb.insertAdjacentElement("afterend",rb);
   const d=document.createElement("details");d.id="progFold";d.className="win";d.innerHTML=`<summary style="cursor:pointer;font-weight:700">📊 Tu progreso · level checks, listening hours, placement</summary><div class="stack" style="gap:8px;margin-top:8px"></div>`;
   ids[0].insertAdjacentElement("beforebegin",d);const box=d.querySelector(".stack");ids.forEach(e=>box.appendChild(e));
   try{if(sessionStorage.getItem("hz_prog")==="1")d.open=true}catch(e){}d.addEventListener("toggle",()=>{try{sessionStorage.setItem("hz_prog",d.open?"1":"0")}catch(e){}})}}}catch(e){console.warn(e)}return r};
/* recall first: on by default from A2 (unless you turned it off), always on in boss fights; it counts as unaided recall */
function rfDefault(){try{if(!window.HZrf)return;if(localStorage.getItem("hz_recall")===null&&curFL()>=2)HZrf(true)}catch(e){}}
rfDefault();setInterval(rfDefault,5000);
const _sbX=startBoss;startBoss=function(){let prev=null;try{if(window.HZrf){prev=HZrf();HZrf(true)}}catch(e){}const r=_sbX.apply(this,arguments);try{if(battle&&battle.mode==="boss")battle._rfPrev=prev}catch(e){}return r};
const _ebB=endBattle;endBattle=function(){const b=battle;const r=_ebB.apply(this,arguments);try{if(b&&b.mode==="boss"&&b._rfPrev!=null&&window.HZrf){HZrf(b._rfPrev);b._rfPrev=null}}catch(e){}return r};

/* ---------- 26. Barrios by level: colored roofs, level tags, a legend and a travel menu ----------
   Every building keeps its place. Its roof gets the color of the level that opens it, with a small tag (A1, A2, B1, B2, C1),
   and the Barrios menu lists places grouped by level. Pick one with A and you walk there on the gold trail. */
const LVCOL={1:["#3fb950","verde"],2:["#4f8cff","azul"],3:["#e3b341","dorado"],4:["#a371f7","morado"],5:["#f85149","rojo"]};
const isExtra=b=>typeof SIDE!=="undefined"&&SIDE.includes(b.id);
const _dbC=drawBuilding;drawBuilding=function(b,ox,oy,s){_dbC.apply(this,arguments);try{if(cx!==cv.getContext("2d"))return;const l=bLevel(b),c=LVCOL[l]||LVCOL[1];
  const px=(b.x*T-ox)*s,py=(b.y*T-oy)*s,W=b.w*T*s;cx.save();cx.fillStyle=c[0];cx.fillRect(px,py,W,Math.max(2,2.2*s));
  const fs=Math.max(7,Math.round(4.2*s)),label=isExtra(b)&&!st.toast?"EX":LVN[l],tw=Math.max(fs*1.9,cx.measureText?0:0);cx.font=`${fs}px "Press Start 2P", monospace`;const w=cx.measureText(label).width+fs*.8,h=fs*1.5;
  cx.fillStyle="rgba(10,14,30,.85)";cx.fillRect(px+2*s,py+2.6*s,w,h);cx.strokeStyle=c[0];cx.lineWidth=Math.max(1,s*.5);cx.strokeRect(px+2*s,py+2.6*s,w,h);
  cx.fillStyle=c[0];cx.textAlign="left";cx.textBaseline="middle";cx.fillText(label,px+2*s+fs*.4,py+2.6*s+h/2+1);cx.restore()}catch(e){}};
/* legend under the map */
function barLegend(){const st0=document.getElementById("stage")||(cv&&cv.parentElement);if(!st0||document.getElementById("lvLegend"))return;const d=document.createElement("div");d.id="lvLegend";d.setAttribute("aria-label","Level colors");
  d.style.cssText="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;font:600 12px system-ui,sans-serif;padding:4px 6px;color:var(--ink,#eee)";
  d.innerHTML=[1,2,3,4,5].map(l=>`<span style="display:inline-flex;align-items:center;gap:4px"><i style="width:12px;height:12px;border-radius:3px;background:${LVCOL[l][0]};display:inline-block"></i>${LVN[l]}</span>`).join("")+`<span>EX = Extras, after the toast</span>`;
  st0.insertAdjacentElement("afterend",d)}
setTimeout(barLegend,1500);setInterval(barLegend,5000);
/* travel menu */
function renderBarrios(){const fl=curFL(),rows=[1,2,3,4,5].map(l=>({l,bs:BUILD.filter(b=>bLevel(b)===l&&!isExtra(b))})),ex=BUILD.filter(isExtra);
  const card=(b,open)=>`<button class="btn sm" data-bt="${b.id}" style="text-align:left;justify-content:flex-start" ${open?"":"disabled"}>${open?"📍":"🔒"} ${esc(b.n)}</button>`;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🗺️ Barrios por nivel</h1><button class="btn sm" id="brBack">Back</button></div>
   <div class="small muted">Places are grouped by the level that opens them; on the map their roofs carry the same color. Pick one and you'll walk there on the gold trail.</div>
   ${rows.map(({l,bs})=>`<div class="win stack" style="gap:6px;border-left:6px solid ${LVCOL[l][0]}"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>${LVN[l]} · ${esc(LVES[l])}</b><span class="chip ${l<=fl?"good":""}">${l<=fl?"Abierto · open":"Se abre en "+LVN[l]}</span></div>
     <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px">${bs.length?bs.map(b=>card(b,l<=fl)).join(""):`<div class="small muted">No new buildings here: at C1 the whole city talks to you at full speed, costeño and all.</div>`}</div></div>`).join("")}
   <div class="win stack" style="gap:6px;border-left:6px solid #9aa3b5"><div class="row" style="justify-content:space-between"><b>🥂 Extras</b><span class="chip ${st.toast?"good":""}">${st.toast?"Abierto · open":"After the family toast"}</span></div>
     <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px">${ex.map(b=>card(b,!!st.toast&&bLevel(b)<=fl)).join("")}</div></div></div>`;
  document.getElementById("brBack").onclick=()=>openScreen(renderMenu);
  view.querySelectorAll("[data-bt]").forEach(x=>x.onclick=()=>{const b=BUILD.find(y=>y.id===x.dataset.bt);if(!b)return;toWorld();setTimeout(()=>{setNav({b:b.id},b.n);if(st.nav){autoWalk=true;updHud();navRefresh();autoStep();toast("🗺️ Rumbo a "+b.n+". Walking there on the gold trail.")}},150)})}
window.HZbarrios=()=>openScreen(renderBarrios);
const _rmB=renderMenu;renderMenu=function(){const r=_rmB.apply(this,arguments);try{const lb=document.getElementById("lifeBtn");if(lb&&!document.getElementById("barBtn")){lb.insertAdjacentHTML("afterend",`<button class="btn wide" id="barBtn">🗺️ Barrios por nivel · travel by level</button>`);document.getElementById("barBtn").onclick=()=>openScreen(renderBarrios)}}catch(e){}return r};
/* the Mapa tab links here too */
const _lmB=lifeMap;lifeMap=function(body){_lmB(body);body.insertAdjacentHTML("beforeend",`<button class="btn wide" id="mapBar">🗺️ Barrios por nivel · travel by level</button>`);document.getElementById("mapBar").onclick=()=>openScreen(renderBarrios)};

/* ---------- 27. Real districts by level ----------
   Town (Horizonte): A1 south-west (next to the family's barrio), A2 north-west, B1 center, B2 east, extras on the bottom row.
   Cartagena keeps its real landmarks where they are; whole districts open together:
   A1 Manga (home and parish) · A2 Walled City, Getsemaní and Bazurto · B1 Bocagrande beach and the Castillo · B2 La Popa. */
Object.assign(BLV,{ct_casa:1,ct_parroquia:1,ct_catedral:2,ct_sdomingo:2,ct_torre:2,ct_bovedas:2,ct_claver:2,ct_trinidad:2,ct_sanjorge:2,ct_bazurto:2,ct_kiosco:3,ct_muelle:3,ct_castillo:3,ct_popa:4});
const ZONES={1:[[2,22],[9,17],[2,16],[9,22],[21,17]],2:[[2,2],[10,2],[2,8],[8,8],[20,2]],3:[[27,2],[37,2],[21,8],[28,8],[37,8],[27,17],[37,17],[27,22]],4:[[46,2],[46,8],[46,17]],x:[[3,28],[10,28],[20,28],[29,28]]};
const ZNAME={1:"BARRIO A1 · PRIMEROS PASOS",2:"BARRIO A2 · YA TE DEFIENDES",3:"CENTRO B1 · YA CONVERSAS",4:"ESTE B2 · HABLAS CON SOLTURA",x:"EXTRAS"};
(function relayout(){const town=BUILD.filter(b=>!b.ctg);if(town.length!==25)return;
  const lotOf={};town.forEach(b=>lotOf[b.x+","+b.y]={x:b.x,y:b.y,w:b.w,h:b.h,door:b.door,short:!!b.short});
  /* who stands near which building before the move */
  const centre=b=>[b.x+b.w/2,b.y+b.h/2];const follow=[];NPCS.forEach(n=>{if(/^ct_/.test(n.id))return;let best=null,bd=1e9;town.forEach(b=>{const c=centre(b),d=Math.hypot(n.x-c[0],n.y-c[1]);if(d<bd){bd=d;best=b}});if(best&&bd<=6)follow.push([n,best,n.x-best.x,n.y-best.y])});
  const zoneKey=b=>SIDE.includes(b.id)?"x":String(Math.min(4,bLevel(b)));const pools={};Object.keys(ZONES).forEach(k=>pools[k]=ZONES[k].map(p=>p.join(",")).filter(k2=>lotOf[k2]));
  const order=["x","1","2","3","4"],spill={x:["4","3"],1:["2","3"],2:["1","3"],3:["2","4"],4:["3","x"]};const plan=new Map();
  order.forEach(z=>{town.filter(b=>zoneKey(b)===z).sort((a,b)=>{const own=b2=>pools[z].includes(b2.x+","+b2.y)?0:1;return own(a)-own(b)}).forEach(b=>{let k=pools[z].includes(b.x+","+b.y)?b.x+","+b.y:pools[z][0];
    if(!k){for(const s of spill[z]){if(pools[s]&&pools[s].length){k=pools[s][0];break}}}if(!k)return;Object.keys(pools).forEach(p=>pools[p]=pools[p].filter(v=>v!==k));plan.set(b,k)})});
  if(plan.size!==25)return;plan.forEach((k,b)=>{const L=lotOf[k];Object.assign(b,{x:L.x,y:L.y,w:L.w,h:L.h,door:L.door});if(L.short)b.short=true;else delete b.short});
  follow.forEach(([n,b,dx,dy])=>{n.x=b.x+dx;n.y=b.y+dy});
  buildMap();
  const ok=(x,y)=>MAP[y]&&MAP[y][x]&&!solid(MAP[y][x])&&MAP[y][x]!=="D"&&MAP[y][x]!=="=";
  NPCS.forEach(n=>{if(ok(n.x,n.y)){n.hx=n.x;n.hy=n.y;return}for(let r=1;r<8;r++){for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(ok(n.x+dx,n.y+dy)){n.x+=dx;n.y+=dy;n.hx=n.x;n.hy=n.y;return}}}});
  if(MAP[P.y]&&solid(MAP[P.y][P.x])){P.x=16;P.y=24}
  /* signs now describe the zones */
  const names=z=>town.filter(b=>zoneKey(b)===z).map(b=>b.n).join(", ");
  SIGNS.forEach(s=>{if(s.x===19&&s.y===12)s.t="Al norte · North-west: "+ZNAME[2]+". "+names("2")+".";if(s.x===43&&s.y===12)s.t="Al este · East: "+ZNAME[4]+". "+names("4")+". Center: "+ZNAME[3]+".";
    if(/^MANGA\./.test(s.t))s.t="MANGA · A1. The family's house and their parish: your home neighborhood.";if(/^CIUDAD AMURALLADA\./.test(s.t))s.t="CIUDAD AMURALLADA · A2. The Catedral, Santo Domingo, Las Bóvedas, San Pedro Claver and the Torre del Reloj.";
    if(/^BOCAGRANDE\./.test(s.t))s.t="BOCAGRANDE · B1. Sand, sea, arepas de huevo and the boats to the islands.";if(/^LA POPA\./.test(s.t))s.t="LA POPA · B2. Climb to the convent for the best view of the city.";
    if(/^AVENIDA PEDRO DE HEREDIA/.test(s.t))s.t="AVENIDA PEDRO DE HEREDIA. East: Getsemaní (A2) and the Castillo (B1). South: Manga (A1), Bazurto (A2) and the beach (B1).";});
  SIGNS.push({x:16,y:16,t:"BARRIO A1 · PRIMEROS PASOS. La Escuelita, the Clinic and your first buildings, right next to the road to Manga and the family's house."},{x:43,y:16,t:ZNAME[3]+": "+names("3")+"."});
  buildMap();try{navRefresh()}catch(e){}})();
/* the place label shows the zone and its level */
const CTLV={"CIUDAD AMURALLADA":"A2","MANGA":"A1","BAZURTO":"A2","GETSEMANÍ":"A2","SAN FELIPE":"B1","BOCAGRANDE":"B1","LA POPA":"B2"};
const townZone=(x,y)=>{if(x>55||y>31)return null;if(y>=27)return"x";if(x>=46)return 4;if(x>=19&&x<44)return y>=15&&x<26&&y<=21?1:(y<13&&x<26?2:3);if(x<17)return y>=15?1:2;return null};
const _ulZ=updLoc;updLoc=function(){_ulZ.apply(this,arguments);try{const el=$("#loc");if(!el)return;const t=el.textContent;if(t==="HORIZONTE"){const z=townZone(P.x,P.y);if(z)el.textContent=ZNAME[z]}else if(CTLV[t])el.textContent=t+" · "+CTLV[t]}catch(e){}};

/* ---------- 28. Puntaje Horizonte and the level exams ----------
   Puntaje: one number from 0 to 1000 on the SIELE bands (A1 0–249, A2 250–399, B1 400–549, B2 550–699, C1 700–1000).
   Inside your band it rises with route progress, the three conversation checks and your level exam.
   Examen de nivel: a DELE-style check at your level in three parts (listening, reading, writing).
   Pass with 70% overall and at least 50% in every part; passing is now part of moving up. */
const BAND={1:[0,249],2:[250,399],3:[400,549],4:[550,699],5:[700,1000]};
if(!st.exam)st.exam={};if(!st.score)st.score={hist:{}};
const examPass=L=>!!(st.exam[L]&&st.exam[L].pass);
function puntaje(){const fl=curFL(),b=BAND[fl];const ns=nodes().filter(n=>n.lv===fl),route=ns.length?ns.filter(n=>n.done()).length/ns.length:1;
  let w=.5*route;if(fl<5){const R=rubric(fl),f=(m,k)=>Math.min(1,m.n/Math.max(1,m.minN))*Math.min(1,k);w+=.12*f(R.acc,R.acc.v/R.acc.need)+.12*f(R.un,R.un.v/R.un.need)+.08*f(R.sp,R.sp.v?R.sp.need/R.sp.v:0)+.18*(examPass(fl)?1:0)}else w+=.5*Math.min(1,CI.filter(x=>st.ci.done[x.id]).length/CI.length);
  return Math.round(b[0]+(b[1]-b[0])*Math.min(.99,w))}
function puntajeLog(){const td=today(),p=puntaje();st.score.hist[td]=p;const ks=Object.keys(st.score.hist).sort();if(ks.length>60)delete st.score.hist[ks[0]];save();return p}
function puntajeDelta(){const td=today(),ks=Object.keys(st.score.hist).filter(k=>k<td).sort();const prev=ks.length?st.score.hist[ks[ks.length-1]]:null,now=puntaje();return prev==null?0:now-prev}
function scoreBadge(){const p=puntajeLog(),d=puntajeDelta(),fl=curFL(),b=BAND[fl];
  return `<div class="row" id="scoreRow" style="justify-content:space-between;flex-wrap:wrap;gap:6px;align-items:center"><span><b style="font-size:20px">📈 ${p}</b> <span class="small muted">/ 1000 · Puntaje Horizonte</span></span><span class="chip">${LVN[fl]} band ${b[0]}–${b[1]}${d?` · ${d>0?"+":""}${d} hoy`:""}</span></div>
   <div class="small muted">Same scale and bands as the SIELE exam, so you'll know roughly where you'd land if you take it.</div>`}
/* ---- the exam ---- */
let EX=null;
const exPick=(a,n)=>shuffle(a.slice()).slice(0,n);
function examBuild(L){const story=exPick(CI.filter(x=>x.lv===L&&(x.id+".mp3") in VAUD),1)[0]||exPick(CI.filter(x=>x.lv<=L),1)[0];
  const rd=ITEMS.filter(it=>it.kind==="m"&&itemLv(it)===L);const rdES=rd.filter(it=>esPart(it.q));const reading=exPick(rdES.length>=4?rdES:rd,4);
  const wr=[];LT.filter(t=>t.lv<=L).forEach(t=>t.s.forEach(s=>{if(s[1].split(/\s+/).length>=3)wr.push([s[0],s[1]])}));const writing=exPick(wr,2);
    return{L,story,reading,writing,part:0,score:{lis:[0,0],rea:[0,0],wri:[0,0]},i:0}}
function examStart(L){EX=examBuild(L);openScreen(examRender)}
window.HZexam=L=>examStart(L||curFL());window.HZexState=()=>EX;
const PARTS=[["lis","🎧 Comprensión auditiva · Listening"],["rea","📖 Comprensión de lectura · Reading"],["wri","✍️ Expresión escrita · Writing"]];
function exHead(t){return `<div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">🎓 Examen ${LVN[EX.L]} · ${t}</h1><button class="btn sm" id="exQuit">Salir</button></div>`}
function exWire(){const q=document.getElementById("exQuit");if(q)q.onclick=()=>{exStopAll();openScreen(renderMenu)}}
let exAud=null;
function exStopAll(){try{exAud&&exAud.pause()}catch(e){}}
function examRender(){const E=EX;
  if(E.part===-1||E.part==null){}
  if(E.part===0&&E.i===0&&!E.started){view.innerHTML=`<div class="stack">${exHead("Inicio")}<div class="win">About 8 minutes, three parts, DELE style: listening, reading and writing. Pass with 70% overall and at least 50% in each part. You can retake it anytime.</div>
    <div class="win stack" style="gap:4px">${PARTS.map(p=>`<div>${p[1]}</div>`).join("")}</div><button class="btn gold wide" id="exGo">Empezar · Start</button></div>`;exWire();document.getElementById("exGo").onclick=()=>{E.started=1;examRender()};return}
  if(E.part>=PARTS.length)return examEnd();const part=PARTS[E.part][0];
  if(part==="lis"){const S=E.story;if(E.i===0){view.innerHTML=`<div class="stack">${exHead("Listening")}<div class="win">Listen to «${esc(S.t)}». No text this time: just your ears. Play it as many times as you like, then answer.</div>
      <div class="row" style="gap:8px"><button class="btn" id="exPlay">▶️ Escuchar · Play</button><button class="btn gold" id="exNext" style="flex:1">Preguntas · Questions</button></div></div>`;exWire();
     document.getElementById("exPlay").onclick=()=>{exStopAll();const src=VAUD[S.id+".mp3"];if(src){exAud=new Audio(src);exAud.play().catch(()=>{});exAud.ontimeupdate=()=>{}}else{S.s.forEach((l,k)=>setTimeout(()=>{try{sayES(l)}catch(e){}},k*2500))}};
     document.getElementById("exNext").onclick=()=>{exStopAll();E.i=1;examRender()};return}
    const qi=E.i-1;if(qi>=S.q.length){E.part++;E.i=0;return examRender()}const q=S.q[qi];if(!E.opts||E.optsFor!=="l"+qi){E.opts=shuffle(q[1].map((t,k)=>({t,ok:k===0})));E.optsFor="l"+qi}
    return exMC("Listening "+(qi+1)+"/"+S.q.length,q[0],E.opts,ok=>{E.score.lis[1]++;if(ok)E.score.lis[0]++;E.i++;examRender()})}
  if(part==="rea"){const qi=E.i;if(qi>=E.reading.length){E.part++;E.i=0;return examRender()}const it=E.reading[qi];if(!E.opts||E.optsFor!=="r"+qi){E.opts=shuffle([{t:it.a,ok:true}].concat(it.wrong.map(t=>({t,ok:false}))));E.optsFor="r"+qi}
    return exMC("Reading "+(qi+1)+"/"+E.reading.length,it.q,E.opts,ok=>{E.score.rea[1]++;if(ok)E.score.rea[0]++;E.i++;examRender()})}
  if(part==="wri"){const qi=E.i;if(qi>=E.writing.length){return examEnd()}const [en,es]=E.writing[qi];const good=es.split(/\s+/),extra=exPick(["que","de","el","la","por","para","muy","es","está"].filter(w=>!good.includes(w)),2);
    if(!E.tiles||E.tilesFor!==qi){E.tiles=shuffle(good.concat(extra).map((w,k)=>({w,k})));E.built=[];E.tilesFor=qi}
    view.innerHTML=`<div class="stack">${exHead("Writing "+(qi+1)+"/"+E.writing.length)}<div class="win">Write it in Spanish: <b>${esc(en)}</b></div>
     <div class="win" style="min-height:44px;font-size:18px">${E.built.length?esc(E.built.map(t=>t.w).join(" ")):"<span class='muted'>· · ·</span>"}</div>
     <div class="row" style="gap:6px;flex-wrap:wrap">${E.tiles.map((t,k)=>E.built.includes(t)?"":`<button class="btn sm" data-et="${k}">${esc(t.w)}</button>`).join("")}</div>
     <div class="row" style="gap:6px"><button class="btn sm" id="etUndo">⌫ Borrar</button><button class="btn gold" id="etOk" style="flex:1" ${E.built.length?"":"disabled"}>Listo · Done</button></div></div>`;exWire();
    view.querySelectorAll("[data-et]").forEach(b=>b.onclick=()=>{E.built.push(E.tiles[+b.dataset.et]);examRender()});document.getElementById("etUndo").onclick=()=>{E.built.pop();examRender()};
    document.getElementById("etOk").onclick=()=>{const ok=E.built.map(t=>t.w).join(" ")===es;E.score.wri[1]++;if(ok){E.score.wri[0]++;albAdd(es)}st.rub.e.push({l:E.L,k:0,ok:ok?1:0,u:1,ms:0});E.i++;E.tilesFor=null;examRender()};return}
}
function exMC(label,q,opts,cb){view.innerHTML=`<div class="stack">${exHead(label)}<div class="win" style="font-size:18px">${esc(q)}</div><div class="opts">${opts.map((o,k)=>`<button class="opt" data-eo="${k}"><span>${esc(o.t)}</span></button>`).join("")}</div></div>`;exWire();
  view.querySelectorAll("[data-eo]").forEach(b=>b.onclick=()=>cb(opts[+b.dataset.eo].ok))}
function examEnd(){const E=EX,S=E.score,pc=k=>S[k][1]?S[k][0]/S[k][1]:0;const parts=PARTS.map(p=>[p,pc(p[0])]);const tot=parts.reduce((a,x)=>a+x[1],0)/parts.length;const pass=tot>=.7&&parts.every(x=>x[1]>=.5);
  const prev=st.exam[E.L];st.exam[E.L]={d:today(),pass:pass||!!(prev&&prev.pass),best:Math.max(tot,prev?prev.best||0:0),last:{tot,parts:parts.map(x=>Math.round(x[1]*100))}};if(pass){gainXP(120);try{sfx.rank()}catch(e){}}save();RN=null;
  view.innerHTML=`<div class="stack">${pass?`<div class="win" style="text-align:center;border:3px double #FFC93C;padding:16px"><div class="pix" style="font-size:12px;color:#FFC93C">CERTIFICADO HORIZONTE</div><h1 class="pix" style="font-size:20px;margin:8px 0">Nivel ${LVN[E.L]}</h1><div>${esc(LVES[E.L])} · ${new Date().toLocaleDateString("es-CO",{day:"numeric",month:"long",year:"numeric"})}</div><div class="small muted" style="margin-top:6px">Listening, reading and writing. Puntaje ${puntaje()} / 1000.</div></div>`:`<h1 class="pix" style="font-size:16px">🎓 Examen ${LVN[E.L]}: casi</h1>`}
   <div class="win stack" style="gap:4px">${parts.map(([p,v])=>`<div class="row" style="justify-content:space-between"><span>${p[1]}</span><span class="chip ${v>=.5?"good":""}">${Math.round(v*100)}%</span></div>`).join("")}<div class="row" style="justify-content:space-between"><b>Total</b><b>${Math.round(tot*100)}%</b></div></div>
   <div class="small muted">${pass?"+120 XP. The exam now counts toward moving up a level, along with the bosses and the three checks.":"You need 70% overall and 50% in every part. Retake it anytime: each try draws new questions."}</div>
   <button class="btn gold wide" id="exDone">${pass?"¡Listo!":"Back"}</button>${pass?"":`<button class="btn wide" id="exAgain">Intentar otra vez · Retake</button>`}</div>`;
  document.getElementById("exDone").onclick=()=>openScreen(renderMenu);const a=document.getElementById("exAgain");if(a)a.onclick=()=>examStart(E.L)}
/* the exam is part of moving up (levels you already reached are kept) */
const _gateX=gateOK;gateOK=function(L){if(st.prog.gate[L])return true;if(!examPass(L))return false;return _gateX(L)};
/* route: an exam step before each level gate */
const _rNX=routeNodes;routeNodes=function(){const out=_rNX();[1,2,3,4].forEach(lv=>{const i=out.findIndex(n=>n.id==="g"+lv);const node={k:"exam",id:"x"+lv,lv,t:"Examen de nivel "+LVN[lv],sub:"Listening, reading, writing · 70% to pass",done:()=>examPass(lv)||curFL()>lv,go:()=>examStart(lv)};if(i>=0)out.splice(i,0,node);else out.push(node)});return out};
RN=null;ICON.exam="🎓";
/* score on the Hoy card; exam row on the level checks */
const _rmPX=renderMenu;renderMenu=function(){const r=_rmPX.apply(this,arguments);try{const h=document.getElementById("hoyBox");if(h&&!document.getElementById("scoreRow"))h.insertAdjacentHTML("afterbegin",scoreBadge());
  const rb=document.getElementById("rubBox"),fl=curFL();if(rb&&fl<5&&!document.getElementById("exRow")){const ok=examPass(fl);rb.insertAdjacentHTML("beforeend",`<div class="row" id="exRow" style="gap:8px;align-items:center"><span class="chip ${ok?"good":""}" style="min-width:26px;text-align:center">${ok?"✓":"·"}</span><div style="flex:1"><b>Examen de nivel ${LVN[fl]}</b> <span class="small">${st.exam[fl]&&st.exam[fl].best?"best "+Math.round(st.exam[fl].best*100)+"%":"not taken"}</span><div class="small muted">70% overall, 50% in each part</div></div><button class="btn sm gold" id="exTake">${ok?"Retake":"Take it"}</button></div>`);document.getElementById("exTake").onclick=()=>examStart(fl)}}catch(e){console.warn(e)}return r};

/* ---------- 29. Design critique fixes ----------
   1 Today block at the top of the menu · 2 route starts at your placed level · 3 capture bonuses lower the accuracy you need
   4 one suggested person in Tu vida · 5 route grouped by chapter · 6 battle twist shown once (page patch) */
/* 3: capture needs a share of first-try right answers; rarer gremlins need more, and every capture bonus lowers it */
window.HZcapNeed=b=>{try{const sp=SPECIES[b.foe.sp],base=RAR[sp.r].cap,acc=window.HZcapAcc?HZcapAcc(b):0;const bonus=Math.max(0,capChance(b)-base-acc*.15);
  return Math.max(.4,Math.min(.95,.75+(.5-base)*.3-bonus))}catch(e){return .75}};
/* 4: gold only on the person to talk to next */
function FAMLOW(){const td=today();const left=FAM.filter(([id])=>st.fam.talk[id]!==td);if(!left.length)return null;return left.sort((a,b)=>(st.fam[a[0]]||0)-(st.fam[b[0]]||0))[0][0]}
/* 2: steps below the level you were placed at count as passed for the route (they stay replayable) */
const placedLv=()=>Math.max(1,Math.min(curFL(),st.prog.placed||1));
nextNode=function(){const fl=curFL(),pl=placedLv();return nodes().find(n=>n.lv<=fl&&n.lv>=pl&&!n.done())||null};
/* 5: route grouped by chapter; finished chapters fold, the current one is open */
function routeGroups(list){const gs=[];let g=null;
  const chName=ch=>(ch===0?"Orientación":"Capítulo "+ch)+(typeof CHN!=="undefined"&&CHN[ch]?" · "+CHN[ch]:"");
  const keyOf=n=>{if(n.k==="pt")return["pt","Empieza aquí · Start here"];if(n.k==="lesson"){if(EARLY.includes(n.id))return["kit","Kit de supervivencia · Survival kit"];const l=LBY[n.id];return l?["ch"+l.ch,chName(l.ch)]:null}
    if(n.k==="boss"){const ch=+n.id.slice(1);return["ch"+ch,chName(ch)]}if(n.k==="exam"||n.k==="gate"||n.k==="toast")return["end","Cierre de nivel · Level finish"];return null};
  list.forEach(n=>{const k=keyOf(n);if(k&&(!g||g.key!==k[0])){g={key:k[0],name:k[1],ns:[]};gs.push(g)}if(!g){g={key:"misc",name:"Pasos · Steps",ns:[]};gs.push(g)}g.ns.push(n)});return gs}
renderRuta=function(){const fl=curFL(),ns=nodes(),cur=nextNode(),pl=placedLv();
  const lvls=[1,2,3,4,5].map(lv=>{const a=ns.filter(n=>n.lv===lv),d=a.filter(n=>n.done()).length;return{lv,a,d}});
  const nodeBtn=n=>{const isC=n===cur,dn=n.done();return `<button class="btn ${isC?"gold":""}" data-rn="${n.id}" style="text-align:left;justify-content:flex-start;${!dn&&!isC?"opacity:.6":""}">${dn?"✅":isC?"▶️":ICON[n.k]||"·"} ${esc(n.t)} <span class="small muted">· ${esc(n.sub)}</span></button>`};
  const lvBody=({lv,a})=>{if(lv>fl)return `<div class="small muted">Se abre en ${LVN[lv]} · Opens at ${LVN[lv]}.</div>`;if(lv<pl)return `<div class="small muted">Passed by your placement test. Everything here stays open to replay from the buildings.</div>`;if(lv<fl)return `<div class="small muted">Done. Replay anything from the buildings.</div>`;
    return routeGroups(a).map(g=>{const gd=g.ns.filter(n=>n.done()).length,hasCur=g.ns.includes(cur),all=gd===g.ns.length;
      return `<details class="win" ${hasCur||(!all&&!cur)?"open":""} style="padding:6px 10px"><summary style="cursor:pointer;font-weight:700">${all?"✅":hasCur?"▶️":"📁"} ${esc(g.name)} <span class="small muted">· ${gd}/${g.ns.length}</span></summary><div class="stack" style="gap:4px;margin-top:6px">${g.ns.map(nodeBtn).join("")}</div></details>`}).join("")};
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Tu ruta · Your route</h1>${backBtn("Back")}</div>
   <div class="win stack" style="gap:6px"><div class="small muted">One step at a time, in order. X opens the next step from anywhere.</div>
    ${cur?`<button class="btn gold wide" id="rgoNext">${ICON[cur.k]||"▶️"} Siguiente paso: ${esc(cur.t)}</button>`:`<div class="small">Everything open at ${LVN[fl]} is done.</div>`}</div>
   ${lvls.map(L=>`<div class="win stack" style="gap:6px;border-left:6px solid ${(typeof LVCOL!=="undefined"&&LVCOL[L.lv]?LVCOL[L.lv][0]:"#555")}"><div class="row" style="justify-content:space-between"><b>${LVN[L.lv]} · ${esc(LVES[L.lv])}</b><span class="chip ${L.d===L.a.length||L.lv<pl?"good":""}">${L.lv>fl?"🔒 ":""}${L.lv<pl&&L.d<L.a.length?"✓ placement":L.d+"/"+L.a.length}</span></div>${lvBody(L)}</div>`).join("")}</div>`;
  wireBack();const g=document.getElementById("rgoNext");if(g)g.onclick=()=>cur.go();
  view.querySelectorAll("[data-rn]").forEach(b=>b.onclick=()=>{const n=ns.find(x=>x.id===b.dataset.rn);if(!n)return;if(!n.done()&&n!==cur){toast("Primero: "+(cur?cur.t:"")+". Do the steps in order.");return}n.go()});
  const c=view.querySelector("details[open] .btn.gold");if(c)try{c.scrollIntoView({block:"center"})}catch(e){}};
/* 1: today's plan sits at the top of the menu; the older sections stay below, reachable with LB / RB */
const _rmTD=renderMenu;renderMenu=function(){const r=_rmTD.apply(this,arguments);try{if(!document.getElementById("todayTop")){const top=document.createElement("div");top.id="todayTop";top.className="stack";top.style.gap="8px";
   ["hoyBox","rutaBtn","lifeBtn","barBtn"].forEach(id=>{const e=document.getElementById(id);if(e)top.appendChild(e)});
   const rb=top.querySelector("#rutaBtn"),hb=top.querySelector("#hoyBox");if(rb&&hb)hb.insertAdjacentElement("afterend",rb);
   const row=document.createElement("div");row.style.cssText="display:grid;grid-template-columns:1fr 1fr;gap:8px";["lifeBtn","barBtn"].forEach(id=>{const e=top.querySelector("#"+id);if(e){e.classList.remove("wide");row.appendChild(e)}});top.appendChild(row);
   const bar=document.getElementById("secBar"),head=view.firstElementChild;(bar||head).insertAdjacentElement("afterend",top);
   const sec=document.querySelector("#secBar [data-sec]");if(sec)sec.textContent="Hoy";window.scrollTo(0,0);document.scrollingElement.scrollTop=0}}catch(e){console.warn(e)}return r};
window.HZlockLabel=b=>(typeof SIDE!=="undefined"&&SIDE.includes(b.id)&&!st.toast)?"🔒 Después del brindis":"🔒 Se abre en "+LVN[bLevel(b)];

/* ---------- 30. B2 and C1 content, and no device voice ever ----------
   Only recorded voices play. When a line has no recording, it stays silent (the text is always on screen). */
try{if(window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak=function(){};}}catch(e){}
/* thinking tracks for B2 and C1 (recorded) */
LT.push(
 {id:"lt9",lv:4,t:"Si tuviera... haría",intro:"To imagine, Spanish pairs two forms: si + the past subjunctive (tuviera, fuera, pudiera) and the conditional (iría, compraría, haría).",
  s:[["I would go to the beach","Iría a la playa","Conditional: the infinitive + -ía."],["If I had time","Si tuviera tiempo","Tuviera comes from tuvieron: drop -ron, add -ra."],["If I had time, I would go to the beach","Si tuviera tiempo, iría a la playa",""],["If I were rich, I would buy a house in Manga","Si fuera rico, compraría una casa en Manga","Fuera comes from fueron."],["If I could, I would stay longer","Si pudiera, me quedaría más tiempo",""],["What would you do? (tú)","¿Qué harías?","Hacer → haría."],["What would you do if you won the lottery?","¿Qué harías si ganaras la lotería?","Ganaras comes from ganaron."],["I would invite the whole family","Invitaría a toda la familia",""]]},
 {id:"lt10",lv:4,t:"Lo que dijo: contar lo que otros dicen",intro:"Retelling what someone said shifts the verb back one step: está → estaba, vendrá → vendría. Orders and requests take the subjunctive.",
  s:[["She says she's tired","Dice que está cansada",""],["She said she was tired","Dijo que estaba cansada","In the past report, está becomes estaba."],["Baye said he would come","Baye dijo que vendría","Vendrá becomes vendría."],["Rina told me to eat more","Rina me dijo que comiera más","A reported order takes the subjunctive."],["Emily asked me if I wanted coffee","Emily me preguntó si quería café",""],["Tachi asked me to call her","Tachi me pidió que la llamara","Pedir que + subjunctive."],["They told us it was going to rain","Nos dijeron que iba a llover",""],["He said he had already eaten","Dijo que ya había comido","Had eaten: había comido."]]},
 {id:"lt11",lv:5,t:"Conectores de altura",intro:"Advanced speakers steer a conversation with connectors. These four carry you from casual to formal.",
  s:[["however","sin embargo",""],["It's expensive; however, it's worth it","Es caro; sin embargo, vale la pena",""],["In fact, I've already been there twice","De hecho, ya he ido dos veces",""],["I mean, I don't really like it (casual)","O sea, no me gusta mucho","O sea is everywhere in casual speech."],["after all","al fin y al cabo",""],["After all, we're family","Al fin y al cabo, somos familia",""],["as long as","siempre y cuando","Siempre y cuando takes the subjunctive."],["I'll go, as long as you come with me","Voy, siempre y cuando vengas conmigo",""]]},
 {id:"lt12",lv:5,t:"Matices: a lo mejor, por si acaso, ojalá hubiera",intro:"Nuance is what makes Spanish sound native: maybes, just-in-cases and regrets.",
  s:[["maybe (casual)","a lo mejor","A lo mejor uses the normal present."],["Maybe it'll rain","A lo mejor llueve",""],["Bring an umbrella, just in case","Trae un paraguas, por si acaso",""],["I wish I had known","Ojalá lo hubiera sabido","Hubiera + participle for regrets."],["If I had known, I would have come","Si lo hubiera sabido, habría venido",""],["no matter what happens","pase lo que pase",""],["No matter what happens, I'll be there","Pase lo que pase, ahí voy a estar",""],["It's about time","Ya era hora",""]]});
LT.forEach(x=>LTB[x.id]=x);
/* family talks at B2 and C1 */
const TALK2={rina:[[4,"Si no hubieras venido a Cartagena, ¿qué estarías haciendo ahora?",["Seguramente estaría trabajando, pero no sería tan feliz.","Seguramente estoy trabajando, pero no soy feliz.","Si no venía, trabajaba."]],[5,"Dicen que el que aprende a cocinar con la suegra ya es de la familia. ¿Te animas?",["¡Me animo! Con tal de que usted me tenga paciencia.","Me animo, con tal de que usted me tiene paciencia.","Animo cocinar."]]],
 baye:[[4,"¿Qué es lo que más te ha costado del español?",["El subjuntivo, aunque ya lo uso sin pensarlo tanto.","El subjuntivo, aunque ya lo uso sin pienso.","Me costó todo mucho siempre."]],[5,"Cuando quieras te llevo a pescar a Bocachica, ¿te provoca?",["¡Claro que me provoca! Avíseme cuando vaya y me apunto.","Claro que me provoco.","Pescar no provoca."]]],
 fredo:[[4,"Si pudieras vivir en cualquier barrio de Cartagena, ¿cuál escogerías?",["Escogería Getsemaní, por la música y la gente.","Escogeré Getsemaní si puedo.","Getsemaní es."]],[5,"Erda, cuñao, ya hablas más costeño que yo. ¿Quién te enseñó?",["Ajá, ¿y quién más? ¡Tú y tu familia, mi llave!","Me enseñaste tú, pero no sé.","Nadie enseñó."]]],
 tari:[[4,"¿Me ayudarías a revisar mi hoja de vida en inglés?",["Con mucho gusto. Mándamela y la revisamos juntos.","Con mucho gusto, mándamela y la revisaremos ayer.","Hoja de vida inglés sí."]],[5,"¿Por qué te gusta tanto Cartagena?",["Porque aquí encontré una segunda familia, y eso no tiene precio.","Porque aquí encontraba una segunda familia.","Cartagena gusta."]]],
 tachi:[[4,"Ojalá que vengas para las fiestas de noviembre.",["Ojalá que sí. No me las perdería por nada.","Ojalá que vengo. No las pierdo.","Fiestas sí noviembre."]],[5,"Mijo, ya hablas como uno de los nuestros. ¿Qué te falta?",["Aprender a bailar como usted, Tachi. ¡Eso sí está difícil!","Aprender bailar como tú, señora.","Nada falta."]]]};
Object.keys(TALK2).forEach(id=>TALK[id].push(...TALK2[id]));
/* conversations at B2 and C1 */
Object.assign(SIT,{
 s4:{lv:4,t:"La consulta médica",who:"Médico",place:"centenario",intro:"You've had a fever since last night. Explain what's wrong clearly enough to get real help.",turns:[
  ["Buenas tardes. Cuénteme, ¿qué le pasa?",[["Desde anoche tengo fiebre y me duele mucho la cabeza.",2],["Estoy enfermo.",0],["Deme pastillas.",-1]]],
  ["¿Ha tomado algún medicamento?",[["Solo tomé acetaminofén anoche, pero no me ha bajado la fiebre.",2],["No sé.",0],["¿Para qué pregunta?",-1]]],
  ["Le voy a mandar unos exámenes. Si mañana sigue igual, vuelva.",[["Perfecto, doctor. ¿Debo hacer algo mientras tanto?",2],["Ok.",0],["Qué pereza.",-1]]]],
  end:[["You left with no instructions and a worse headache. Details matter at the doctor's.","😐"],["You got the exams ordered. Not bad.","🙂"],["The doctor explained everything and even gave you his WhatsApp for questions. Clear Spanish gets clear care.","😄"]],fam:"rina"},
 s5:{lv:4,t:"La reunión de vecinos",who:"Vecina",place:"pico",intro:"Tachi's building has a noise problem. Propose a fair fix and keep everyone on board.",turns:[
  ["Bueno, ¿alguien tiene una propuesta sobre el ruido?",[["Propongo que pongamos un horario para la música, así todos quedamos contentos.",2],["No sé, cualquier cosa.",0],["Que apaguen el picó y ya.",-1]]],
  ["Pero al del tercer piso no le va a gustar.",[["Podríamos invitarlo a poner música en la fiesta del edificio, para que no se sienta excluido.",2],["Mmm, puede ser.",0],["Que se aguante.",-1]]],
  ["Me parece bien. ¿Votamos?",[["Sí, votemos. Gracias a todos por escuchar.",2],["Bueno.",0],["Ya era hora.",-1]]]],
  end:[["The meeting ended in shouting. Nothing changed.","😐"],["A vote passed, more or less.","🙂"],["Your proposal won by a landslide, and the picó owner invited you to the party. Tachi is very proud.","😄"]],fam:"tachi"},
 s6:{lv:5,t:"Debate en la sobremesa",who:"Baye",place:"teatro",intro:"Baye wants to debate tourism at the table. Disagree respectfully and keep the warmth.",turns:[
  ["Yo digo que el turismo ha sido lo mejor que le ha pasado a Cartagena. ¿Tú qué piensas?",[["Entiendo su punto: ha traído empleo. Sin embargo, me preocupa que los barrios pierdan a sus vecinos.",2],["Sí, claro, lo que usted diga.",0],["Usted está equivocado.",-1]]],
  ["Pero sin turistas, ¿de qué vivirían muchas familias?",[["Tiene razón en eso. Quizás la clave sea que el turismo deje más beneficios a la gente local.",2],["No sé.",0],["Eso no es mi problema.",-1]]],
  ["Mira, al fin y al cabo, los dos queremos lo mejor para la ciudad.",[["Exacto. Y me encanta poder discutir esto con usted en español.",2],["Sí.",0],["Bueno, como sea.",-1]]]],
  end:[["The table went quiet. Too blunt for a sobremesa.","😐"],["A polite chat. Baye nodded.","🙂"],["Baye laughed, poured you a coffee and said you argue like a real cartagenero.","😄"]],fam:"baye"},
 s7:{lv:5,t:"Reclamo al arrendador",who:"Arrendador",place:"claustro",intro:"No hot water for a week. Make a firm, polite complaint by phone and get a date.",turns:[
  ["Aló, buenas. ¿En qué le puedo servir?",[["Buenas tardes. Le llamo porque desde hace una semana no hay agua caliente en el apartamento.",2],["Hola, problema con agua.",0],["¡No hay agua caliente!",-1]]],
  ["Ah, sí, es que el técnico está muy ocupado.",[["Entiendo, pero le agradecería que lo enviara antes del viernes, ya que pagamos puntualmente.",2],["Bueno, cuando pueda.",0],["Ese no es mi problema.",-1]]],
  ["Listo, le confirmo el jueves en la mañana.",[["Muchas gracias por su ayuda. Quedo pendiente el jueves.",2],["Ok.",0],["Por fin.",-1]]]],
  end:[["No date, no technician. Firm and polite works better than angry.","😐"],["You got a vague promise.","🙂"],["Thursday morning, confirmed in writing. «Le agradecería que...» is a superpower.","😄"]],fam:"tachi"}});
/* new postcards */
PLACES.push(["teatro","Teatro Adolfo Mejía","🎭","Debate en la sobremesa"],["claustro","Claustro de La Merced","📚","Reclamo al arrendador"]);
/* the C1 cultural district: two new places east of the city */
const C1B=[{id:"ct_teatro",n:"Teatro Adolfo Mejía",x:99,y:18,w:6,h:3,door:"top",col:"#7B2D26",roof:"#C9A227",ctg:true,chs:[],desc:"Theater, culture and big conversations.",c1:["s6","ci35","lt11"]},
 {id:"ct_claustro",n:"Claustro de La Merced",x:99,y:27,w:6,h:3,door:"bottom",col:"#E8DCC4",roof:"#7A4A2E",ctg:true,chs:[],desc:"University cloister: formal Spanish and long ideas.",c1:["s7","ci36","lt12","ci30"]}];
C1B.forEach(b=>{if(!BUILD.some(x=>x.id===b.id))BUILD.push(b)});Object.assign(BLV,{ct_teatro:5,ct_claustro:5});
SIGNS.push({x:97,y:24,t:"DISTRITO CULTURAL · C1. Teatro Adolfo Mejía and the Claustro de La Merced: debates, formal Spanish and stories for advanced learners."});
buildMap();try{navRefresh()}catch(e){}
function renderC1(b){const items=b.c1.map(k=>SIT[k]?{t:"🎭 "+SIT[k].t,done:(st.sit&&st.sit[k]||0)>=2,go:()=>sitStart(k)}:LTB[k]?{t:"🧠 "+LTB[k].t,done:!!st.lt[k],go:()=>ltStart(k)}:CIB[k]?{t:"🎧 "+CIB[k].t,done:!!st.ci.done[k],go:()=>ciStart(k)}:null).filter(Boolean);
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${esc(b.n)}</h1>${backBtn("Leave")}</div><div class="win">${esc(b.desc)}</div>
   <div class="stack" style="gap:6px">${items.map((x,i)=>`<button class="btn ${x.done?"":"gold"}" data-c1="${i}" style="text-align:left;justify-content:flex-start">${x.done?"✅":"▶️"} ${esc(x.t)}</button>`).join("")}</div></div>`;
  wireBack();view.querySelectorAll("[data-c1]").forEach(x=>x.onclick=()=>items[+x.dataset.c1].go())}
const _ebC1=enterBuilding;enterBuilding=function(b){if(b&&b.c1&&window.bOpen(b)){openScreen(()=>renderC1(b));return}return _ebC1.apply(this,arguments)};
const _ulC1=updLoc;updLoc=function(){_ulC1.apply(this,arguments);try{if(P.x>=97&&P.y>=16&&P.y<=33){const el=$("#loc");if(el&&!/TEATRO|CLAUSTRO/i.test(el.textContent))el.textContent="DISTRITO CULTURAL · C1"}}catch(e){}};
/* the new conversations join the route at B2 and C1 */
const _rN30=routeNodes;routeNodes=function(){const out=_rN30();const sn=id=>({k:"sit",id,lv:SIT[id].lv,t:SIT[id].t,sub:"Conversación · your words change the ending",done:()=>(st.sit&&st.sit[id]||0)>=2,go:()=>sitStart(id)});
  const put=(id,before)=>{const i=out.findIndex(n=>n.id===before);if(i>=0)out.splice(i,0,sn(id));else out.push(sn(id))};put("s4","x4");put("s5","x4");
  const last5=out.map((n,i)=>[n,i]).filter(([n])=>n.lv===5).pop();const at=last5?last5[1]+1:out.length;out.splice(at,0,sn("s6"),sn("s7"));return out};
RN=null;

/* ---------- 31. Recorded voices in dialogue boxes ----------
   Family moments, toast reactions and surprise events open in the dialogue box. Each line that has a recording plays it.
   The " (English)" helper text is ignored when looking the line up. */
const vKeyD=t=>{t=(t||"").trim();if(VMAP[t])return t;const s=t.replace(/\s*\([^()]*\)\s*$/,"").trim();if(VMAP[s])return s;const q=s.replace(/^«|»$/g,"").trim();return VMAP[q]?q:null};
const _dlgVD=dialog;dialog=function(lines,cb){try{if(Array.isArray(lines))lines=lines.map(l=>l&&l.t&&!l.vt?Object.assign({},l,{vt:vKeyD(l.t)}):l)}catch(e){}return _dlgVD.call(this,lines,cb)};
const _slVD=showLine;showLine=function(){const l=dq[0];const r=_slVD.apply(this,arguments);try{if(l&&st.prog.voice!==false){const k=l.vt||vKeyD(l.t);if(k)setTimeout(()=>playLine(k),200)}}catch(e){}return r};

/* ---------- 32. Deck checks ----------
   Recall-first is off for good (choices always show), and a small performance readout can be turned on in Settings or with F3.
   The readout shows frames per second, the slowest recent frame, which renderer drew the page, and memory. */
try{if(window.HZrf){HZrf(false);window.HZrf=()=>false}localStorage.setItem("hz_recall","0")}catch(e){}
const HZPF={on:false,el:null,n:0,t0:0,worst:0,fps:0,last:0,gl:null};
function pfRenderer(){if(HZPF.gl)return HZPF.gl;try{const c=document.createElement("canvas"),g=c.getContext("webgl")||c.getContext("experimental-webgl");
  if(!g)return HZPF.gl="no WebGL (software)";const d=g.getExtension("WEBGL_debug_renderer_info");HZPF.gl=d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)}catch(e){HZPF.gl="unknown"}return HZPF.gl}
function pfGpu(){const s=window.HZgpu;if(!s)return"browser";return["gpu_compositing","rasterization","webgl","video_decode"].map(k=>k.split("_")[0]+": "+(s[k]||"?")).join(" · ")}
function pfTick(t){if(!HZPF.on)return;const d=t-HZPF.last;HZPF.last=t;if(d<1000&&d>HZPF.worst)HZPF.worst=d;HZPF.n++;
  if(t-HZPF.t0>=1000){HZPF.fps=Math.round(HZPF.n*1000/(t-HZPF.t0));HZPF.n=0;HZPF.t0=t;const m=performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6)+" MB":"?";const r=pfRenderer(),sw=/swiftshader|llvmpipe|software/i.test(r);
    HZPF.el.innerHTML=`<b style="color:${HZPF.fps>=55?"#7dd87d":HZPF.fps>=40?"#ffd966":"#ff7a7a"}">${HZPF.fps} fps</b> · worst ${Math.round(HZPF.worst)} ms · ${m}<br><span style="color:${sw?"#ff7a7a":"#cfd6e6"}">${esc(r)}</span><br>${esc(pfGpu())}`;HZPF.worst=0}
  requestAnimationFrame(pfTick)}
function pfSet(on){HZPF.on=on;st.prog.perf=on;save();if(on){if(!HZPF.el){HZPF.el=document.createElement("div");HZPF.el.id="hzPerf";
    HZPF.el.style.cssText="position:fixed;left:6px;bottom:6px;z-index:99999;background:rgba(8,12,24,.85);color:#cfd6e6;font:11px/1.35 monospace;padding:5px 7px;border-radius:6px;pointer-events:none;max-width:60vw";HZPF.el.textContent="measuring…";document.body.appendChild(HZPF.el)}
    HZPF.t0=HZPF.last=performance.now();HZPF.n=0;requestAnimationFrame(pfTick)}else if(HZPF.el){HZPF.el.remove();HZPF.el=null}}
document.addEventListener("keydown",e=>{if(e.key==="F3"){e.preventDefault();pfSet(!HZPF.on)}});
/* hidden by request: off on every launch; F3 still toggles it for checks */
st.prog.perf=false;


/* ---------- 33. Learning director ----------
   Runs in the background and steers practice toward what helps you learn, using the memory model (recallP, half-life per word).
   1 Words you are about to forget come back inside normal battles (spacing, interleaving).
   2 Challenge follows your last 20 answers: a sure win first when it's going rough, harder words when it's easy.
   3 When one activity repeats or answers slip, Emily suggests a different kind of practice. You can say no.
   4 After two or more days away, a five-word warm-up of what faded most.
   5 A toast when a word locks in for a week; a break suggestion after 50 minutes. No guilt, no urgency, no chance. */
if(!st.dir)st.dir={rec:[],acts:[],on:true};
const DIR={sess0:Date.now(),lastNudge:0,breakShown:false,comebackDone:false,lastToWorld:0};
const dirOn=()=>st.dir.on!==false;
const dirAcc=n=>{const r=st.dir.rec.slice(-(n||20));return r.length<8?null:r.reduce((a,b)=>a+b,0)/r.length};
const dirZone=()=>{const a=dirAcc(20);return a==null?"flow":a<.65?"rough":a>.92?"easy":"flow"};
window.HZdir={zone:dirZone,acc:dirAcc,due:n=>dirDue(n||10).map(x=>x.id)};
/* words the model predicts you are losing (recall under 75%), weakest useful ones first */
function dirDue(n,skip){const now=Date.now(),out=[];const mem=st.mem||{};
  for(const id in mem){if(!IBY[id]||(skip&&skip.has(id)))continue;const p=window.recallP?recallP(id):null;if(p==null||p>=.75)continue;out.push({id,p})}
  out.sort((a,b)=>Math.abs(a.p-.55)-Math.abs(b.p-.55));return out.slice(0,n)}
function dirAct(k){st.dir.acts.push(k);if(st.dir.acts.length>12)st.dir.acts.shift()}
/* 1 + 2: shape the items of wild and training battles */
const _sbD=startBattle;startBattle=function(cfg){try{if(dirOn()&&cfg&&!cfg.queue&&Array.isArray(cfg.items)&&(cfg.mode==="wild"||cfg.mode==="train")&&!cfg.hoyR&&!cfg.ig){
    let items=cfg.items.slice();const have=new Set(items.map(it=>it&&it.id));const due=dirDue(cfg.mode==="wild"?2:2,have);let added=0;
    if(items.length>=3)due.forEach((d,k)=>{const it=IBY[d.id];if(!it)return;if(cfg.mode==="wild"){items[items.length-1-k]=it}else{items.splice(Math.min(items.length,3+k*3),0,it)}added++});
    const z=dirZone(),P=it=>(window.recallP&&recallP(it.id))||0;
    if(z==="rough"&&items.length>2){let bi=0;items.forEach((it,i)=>{if(P(it)>P(items[bi]))bi=i});const [b]=items.splice(bi,1);items.unshift(b)}
    if(z==="easy"&&items.length>2&&cfg.mode==="wild"){items.sort((a,b)=>P(a)-P(b))}
    cfg=Object.assign({},cfg,{items,dirAdded:added});if(added&&!st.dir.toldSpacing){st.dir.toldSpacing=1;setTimeout(()=>toast("🧠 Palabras que se te estaban olvidando vuelven en esta pelea. Words you were losing come back here."),900)}}
    dirAct("b:"+((cfg&&cfg.mode)||"?"))}catch(e){console.warn(e)}return _sbD.call(this,cfg)};
/* track every answer; a toast when a word's memory passes one week */
const _recD=record;record=function(id,ok){const h0=(st.mem&&st.mem[id]&&st.mem[id].h)||0;const r=_recD.apply(this,arguments);
  try{st.dir.rec.push(ok?1:0);if(st.dir.rec.length>40)st.dir.rec.shift();const h1=(st.mem&&st.mem[id]&&st.mem[id].h)||0;
    if(dirOn()&&h0<7&&h1>=7&&IBY[id]){const a=String(IBY[id].a||"").replace(/<[^>]+>/g,"").slice(0,40);if(a)setTimeout(()=>toast("🔒 «"+a+"» guardada por una semana · saved for a week"),400)}}catch(e){}return r};
const _ciD=ciStart;ciStart=function(){dirAct("ci");return _ciD.apply(this,arguments)};
const _ltD=ltStart;ltStart=function(){dirAct("lt");return _ltD.apply(this,arguments)};
const _sitD=sitStart;sitStart=function(){dirAct("sit");return _sitD.apply(this,arguments)};
const _tkD=talkScreen;talkScreen=function(){dirAct("talk");return _tkD.apply(this,arguments)};
/* 3: a different kind of practice when one repeats or answers slip */
function dirOptions(){const fl=curFL(),o=[];
  const story=CI.find(x=>x.lv<=fl&&!st.ci.done[x.id]&&VAUD&&(x.id+".mp3") in VAUD);if(story)o.push({k:"ci",t:"🎧 Escucha: "+story.t,sub:"A short story, just listening",go:()=>ciStart(story.id)});
  const fam=typeof FAMLOW==="function"?FAMLOW():null;if(fam&&FAMN[fam])o.push({k:"talk",t:"💬 Habla con "+FAMN[fam][1],sub:"Family talk, one quick exchange",go:()=>openScreen(()=>talkScreen(fam))});
  const lt=LT.find(x=>x.lv<=fl&&!st.lt[x.id]);if(lt)o.push({k:"lt",t:"🧩 Pensar: "+lt.t,sub:"Build sentences step by step",go:()=>ltStart(lt.id)});
  const sit=Object.keys(SIT).find(id=>SIT[id].lv<=fl&&(st.sit&&st.sit[id]||0)<2);if(sit)o.push({k:"sit",t:"🎭 "+SIT[sit].t,sub:"A real conversation; your words change the ending",go:()=>sitStart(sit)});
  return o}
function dirOffer(who,line,opts,why){if(!opts.length)return;DIR.lastNudge=Date.now();
  dialog([{who,t:line}],()=>openScreen(()=>{view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">¿Cambiamos? · Switch it up?</h1>${backBtn("Sigo aquí")}</div>
    <div class="small muted">${esc(why)}</div>${opts.map((o,i)=>`<button class="btn ${i===0?"gold":""} wide" data-dir="${i}" style="text-align:left;justify-content:flex-start">${esc(o.t)}<span class="small muted" style="margin-left:6px">· ${esc(o.sub)}</span></button>`).join("")}
    <button class="btn wide" id="dirNo">Sigo con lo mío · Keep doing my thing</button></div>`;
    wireBack();document.getElementById("dirNo").onclick=()=>toWorld();view.querySelectorAll("[data-dir]").forEach(b=>b.onclick=()=>opts[+b.dataset.dir].go())}))}
function dirCheck(){if(!dirOn()||typeof mode==="undefined"||mode!=="world"||dlgOpen)return;const now=Date.now();
  /* 5: break after 50 minutes of play, once */
  if(!DIR.breakShown&&now-DIR.sess0>50*60000){DIR.breakShown=true;dialog([{who:"Emily",t:"Llevas un buen rato. Un descanso de cinco minutos ayuda a que se te quede. (You've been at it a while. A five minute break helps it stick.)"}]);return}
  if(now-DIR.lastNudge<15*60000)return;
  const a=st.dir.acts.slice(-3),same=a.length===3&&a.every(x=>x===a[0]),acc10=dirAcc(10),slipping=acc10!=null&&acc10<.55;
  if(!same&&!slipping)return;const last=a[a.length-1]||"";
  const opts=dirOptions().filter(o=>!last.startsWith(o.k)).slice(0,3);
  if(slipping)dirOffer("Emily","Oye, se nota cansancio. ¿Probamos algo distinto un ratico? (You seem tired. Try something different for a bit?)",opts,"Your last answers dipped. A change of activity often helps more than pushing through.");
  else dirOffer("Emily","¿Y si cambiamos de plan? Tengo una idea. (How about a change of plan? I have an idea.)",opts,"Mixing kinds of practice helps the Spanish stick.")}
/* 4: comeback warm-up after two or more days away */
function dirComeback(){if(!dirOn()||DIR.comebackDone)return;DIR.comebackDone=true;const last=st.dir.lastPlay||0;st.dir.lastPlay=Date.now();save();
  if(!last||Date.now()-last<2*86400000)return;const due=dirDue(12).filter(d=>d.p<.6);if(due.length<4)return;
  const items=due.slice(0,5).map(d=>IBY[d.id]).filter(Boolean);
  setTimeout(()=>{if(mode!=="world"||dlgOpen)return;dirOffer("Emily","¡Volviste! ¿Calentamos con cinco palabras que se te estaban olvidando? (You're back! Warm up with five words you were losing?)",[{k:"warm",t:"🔥 Calentamiento: 5 palabras",sub:"About a minute, the words that faded most",go:()=>startBattle({mode:"train",title:"Calentamiento · Warm-up",items:shuffle(items),requeue:true,atk:2,safe:true,hoyR:true})}],"Words fade a little while you're away. One quick pass brings them back.")},2500)}
const _twD=toWorld;toWorld=function(){const r=_twD.apply(this,arguments);try{if(!DIR.comebackDone)dirComeback();else setTimeout(dirCheck,700)}catch(e){}return r};
setInterval(()=>{try{st.dir.lastPlay=Date.now()}catch(e){}},60000);
setTimeout(()=>{try{if(typeof mode!=="undefined"&&mode==="world")dirComeback()}catch(e){}},4000);
const _rmDR=renderMenu;renderMenu=function(){const r=_rmDR.apply(this,arguments);try{const vo=document.getElementById("voBtn");const item=vo&&vo.closest(".item");if(item&&!document.getElementById("dirBtn")){
  item.insertAdjacentHTML("afterend",`<div class="item"><div><span>Coach suggestions</span><div class="small muted">Brings back words you're forgetting, adjusts difficulty, and suggests a change when you stall.</div></div><button class="btn sm" id="dirBtn">${dirOn()?"On":"Off"}</button></div>`);
  document.getElementById("dirBtn").onclick=e=>{st.dir.on=!dirOn();save();e.currentTarget.textContent=dirOn()?"On":"Off"}}}catch(e){}return r};

/* ---------- 34. Performance governor ----------
   Watches frame times in the background and trades looks for smoothness only when it has to.
   It compares each frame with the screen's own refresh (the fastest 10% of frames), so a Deck frame-rate cap is not mistaken for lag.
   Tier 0 full · 1 lighter effects (no night lighting, snow, aurora, shadows, CSS motion) · 2 map at 75% resolution · 3 map at 60% and 30 fps.
   It steps down after two slow windows in a row and back up after 20 steady seconds. The tier it settles on is remembered for the next launch. */
const GOV={tier:0,frames:[],last:0,slow:0,good:0,cool:0};
const govCss=document.createElement("style");govCss.textContent="body.hz-lite *,body.hz-lite *::before,body.hz-lite *::after{transition:none!important;animation:none!important;box-shadow:none!important;text-shadow:none!important;filter:none!important;backdrop-filter:none!important}";document.head.appendChild(govCss);
function govApply(t,why){t=Math.max(0,Math.min(3,t));const prev=GOV.tier;GOV.tier=t;st.prog.gTier=t;
  window.HZlite=t>=1;document.body.classList.toggle("hz-lite",t>=1);
  const res=t>=3?.6:t>=2?.75:1;const resChanged=(window.HZres||1)!==res;window.HZres=res;window.HZhalf=t>=3;
  if(resChanged&&typeof sizeCanvas==="function"&&typeof mode!=="undefined"&&mode==="world")try{sizeCanvas()}catch(e){}
  if(why&&prev!==t)console.info("[governor] tier",prev,"→",t,why)}
window.HZgov={tier:()=>GOV.tier,set:t=>govApply(t,"manual")};
function govTick(now){requestAnimationFrame(govTick);const d=now-GOV.last;GOV.last=now;
  if(document.hidden||d>250||typeof mode==="undefined"||(mode!=="world"&&mode!=="battle"))return;GOV.frames.push(d);if(GOV.frames.length<120)return;
  const f=GOV.frames.sort((a,b)=>a-b);GOV.frames=[];const base=Math.max(6,f[Math.floor(f.length*.1)]),avg=f.reduce((a,b)=>a+b,0)/f.length,spikes=f.filter(x=>x>base*1.8).length/f.length;
  if(GOV.cool>0){GOV.cool--;return}
  if(avg>base*1.3||spikes>.08){GOV.good=0;if(++GOV.slow>=2&&GOV.tier<3){GOV.slow=0;GOV.cool=2;govApply(GOV.tier+1,"avg "+avg.toFixed(1)+"ms base "+base.toFixed(1)+"ms spikes "+Math.round(spikes*100)+"%")}}
  else if(avg<base*1.08&&spikes<.02){GOV.slow=0;if(++GOV.good>=10&&GOV.tier>0){GOV.good=0;GOV.cool=2;govApply(GOV.tier-1,"steady")}}
  else{GOV.slow=0;GOV.good=0}}
govApply(st.prog.gTier||0);requestAnimationFrame(t=>{GOV.last=t;requestAnimationFrame(govTick)});

/* ---------- 35. Pop quizzes at your level ----------
   Rina's surprise quiz, Profe Lucía's drill, the townspeople's quick questions and the side-mode quizzes all used to pick from
   any chapter. They now draw from what is open at your level, with due reviews mixed in, like the field monsters. */
const qlOpen=it=>it&&itemLv(it)<=curFL();
const qlPick=n=>{const p=(window.HZwildPool?HZwildPool(curFL()):[]).filter(qlOpen);const seen=p.filter(it=>st.seen[it.id]);return (seen.length>=n?seen:p).slice(0,n)};
igInspect=function(){const items=qlPick(3);if(items.length<3)return;sfx.enc();
  dialog([{who:"Señorita Rina",t:"¡Mijo! Surprise quiz from your future suegra. Three questions, right here on the street. Ace all three for $50."}],()=>{startBattle({mode:"wild",ig:true,title:"La suegra's pop quiz · "+LVN[curFL()],items,requeue:false,atk:5});battle.foe={n:"Señorita Rina",seed:4242,col:"#C0C4CC",boss:false};renderBattle()})};
const _alarmQ=alarmRed;alarmRed=function(){if((CHLV[17]||3)<=curFL())return _alarmQ.apply(this,arguments);
  const its=qlPick(2);if(its.length<2)return;held=null;P.moving=false;autoWalk=false;sfx.enc();
  dialog([{who:"Profe Lucía",t:"¡Simulacro sorpresa! Surprise drill, right here. Answer fast."}],()=>startBattle({mode:"wild",title:"Simulacro · "+LVN[curFL()],items:its,requeue:false,atk:6,qtime:12,foe:{n:"El Simulacro",seed:9177,col:"#DC2626",boss:false}}))};
const _npcQ=npcLesson;npcLesson=function(n,k){const fr=FRIENDS[n&&n.id];if(!fr||(CHLV[fr.ch]||1)<=curFL())return _npcQ.apply(this,arguments);
  const chs=Object.keys(CHLV).map(Number).filter(c=>CHLV[c]<=curFL()&&ITEMS.some(it=>it.ch===c));if(!chs.length)return _npcQ.apply(this,arguments);
  const keep=fr.ch;fr.ch=chs[(String(n.id).length*7+(k||0))%chs.length];try{return _npcQ.apply(this,arguments)}finally{fr.ch=keep}};
spPick=function(n,mode){const w3=weak3(),pool=spPool().filter(qlOpen);let src=pool;
  if(mode==="elite")src=pool.filter(i=>w3.includes(i.ch)||st.w[i.id]);if(mode==="boss")src=pool.filter(i=>w3.includes(i.ch)||st.w[i.id]||(st.hist[i.id]||"").endsWith("0"));if(src.length<n)src=pool;if(src.length<n)src=spPool();
  return src.map(i=>({i,w:(1.2-itemScore(i.id))+Math.random()})).sort((a,b)=>b.w-a.w).slice(0,n*3).map(x=>x.i).sort(()=>Math.random()-.5).slice(0,n)};

/* ---------- 36. Sound keeps working on the Deck ----------
   The audio engine only woke on a tap or a key. If the Deck's audio was not ready at launch, or the Steam overlay paused it,
   a controller-only player heard nothing for the rest of the session. A watchdog now resumes it, also on any controller press.
   A notice at launch says when a sound switch is off, and Settings has a Sound check. */
function sndWake(){try{if(typeof actx==="undefined")return;if(!actx&&st.sound){actx=new (window.AudioContext||window.webkitAudioContext)()}
  if(actx&&actx.state!=="running"&&!document.hidden&&st.sound){const p=actx.resume();p&&p.catch&&p.catch(()=>{})}}catch(e){}}
setInterval(sndWake,2000);
let sndPadPrev=false;(function sndPadTick(){try{const pads=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];const any=pads.some(p=>p.buttons.some(b=>b.pressed));if(any&&!sndPadPrev)sndWake();sndPadPrev=any}catch(e){}setTimeout(sndPadTick,250)})();
function sndState(){const off=[];if(!st.sound)off.push("Sound");if(st.sound&&st.music===false)off.push("Music");if(st.prog.voice===false)off.push("Voces");return off}
setTimeout(()=>{try{const off=sndState();if(off.length)toast("🔇 "+off.join(", ")+" "+(off.length>1?"are":"is")+" off. Turn "+(off.length>1?"them":"it")+" on in Menu › Settings.")}catch(e){}},5000);
function sndCheck(){sndWake();const out=[];const ctxS=typeof actx!=="undefined"&&actx?actx.state:"not started";
  try{if(typeof tone==="function"&&st.sound){tone(660,.12,"triangle",.08);setTimeout(()=>tone(880,.16,"triangle",.08),140)}}catch(e){}
  const voiceOk=st.prog.voice!==false&&window.HZplayLine?HZplayLine("Aló, buenas. ¿En qué le puedo servir?"):false;
  out.push("Sound: "+(st.sound?"on":"OFF"),"Music: "+(st.music===false?"OFF":"on"),"Voces: "+(st.prog.voice===false?"OFF":"on"),"Audio engine: "+ctxS,"Voice clip: "+(voiceOk?"playing":"not played"));
  return out}
const _rmSC=renderMenu;renderMenu=function(){const r=_rmSC.apply(this,arguments);try{const vo=document.getElementById("voBtn");const item=vo&&vo.closest(".item");if(item&&!document.getElementById("sndChk")){
  item.insertAdjacentHTML("afterend",`<div class="item"><div><span>Sound check</span><div class="small muted" id="sndChkOut">Plays a chime and a voice line and shows what is on.</div></div><button class="btn sm" id="sndChk">Test</button></div>`);
  document.getElementById("sndChk").onclick=()=>{const o=document.getElementById("sndChkOut");if(o)o.textContent=sndCheck().join(" · ")}}}catch(e){}return r};

/* ---------- 37. Controller: a quick B tap stops the gold trail ----------
   "Cancel navigation" was the one map control with no button. Holding B still runs; a tap under a quarter second,
   with no dialogue open and the trail active, cancels the trail. */
let ntDown=0,ntDlg=false;(function ntTick(){try{const pads=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];const p=pads.find(g=>g.mapping==="standard")||pads[0];
  const b=!!(p&&p.buttons[1]&&(p.buttons[1].pressed||p.buttons[1].value>.5)),now=performance.now();
  if(b&&!ntDown){ntDown=now;ntDlg=typeof dlgOpen!=="undefined"&&dlgOpen}
  else if(!b&&ntDown){const quick=now-ntDown<250;ntDown=0;
    if(quick&&!ntDlg&&typeof mode!=="undefined"&&mode==="world"&&!(typeof dlgOpen!=="undefined"&&dlgOpen)&&st.nav){const nl=document.getElementById("navloc");if(nl&&!nl.hidden)nl.click()}}}catch(e){}requestAnimationFrame(ntTick)})();
/* ---------- 38. Comprehensible input first ----------
   Understanding comes before drilling. 1 Every lesson opens with its Spanish in use (meaning beside it, recorded voice when there is one)
   before any rule. 2 On the route, a story at your level comes before each chapter's lessons (patched in routeNodes).
   3 Once a day the coach offers to start with a story; you can say no. */
function inLines(l){return (l.cards||[]).filter(c=>c&&typeof c[1]==="string"&&c[1].trim().split(/\s+/).length>=2&&c[1].length<=80).slice(0,5)}
const _obIN=openBrief;openBrief=function(lid){const b0=brief;const r=_obIN.apply(this,arguments);try{if(brief&&brief!==b0&&brief.l&&brief.l.id===lid&&brief.cards[0].k!=="in"){const ls=inLines(brief.l);if(ls.length>=3){brief.cards.unshift({k:"in",t:"",ls});renderBrief()}}}catch(e){console.warn(e)}return r};
const _rbIN=renderBrief;renderBrief=function(){const r=_rbIN.apply(this,arguments);try{const{cards,i}=brief,c=cards[i],win=view.querySelector(".win.intel");if(!win)return r;
  const lbl=win.children[0],body=win.children[1];
  if(c.k==="in"&&lbl&&body){lbl.textContent="Escucha primero · Spanish first";
    body.outerHTML=`<div class="stack hz-nogl" style="gap:10px"><div class="small muted">Read it for meaning before the rules. If you get the gist, that's the point.</div>${c.ls.map(([en,es],k)=>`<div class="row" style="align-items:flex-start;gap:8px">${VMAP[es.trim()]?`<button class="btn sm" data-inpl="${k}" aria-label="Play">▶</button>`:""}<div><div style="font-size:18px">${esc(es)}</div><div class="small muted hz-gl">${esc(en)}</div></div></div>`).join("")}</div>`;
    view.querySelectorAll("[data-inpl]").forEach(b=>b.onclick=()=>{try{playLine(c.ls[+b.dataset.inpl][1].trim())}catch(e){}})}
  else if(c.k==="pt"&&lbl){const f=cards.findIndex(x=>x.k==="pt"),n=cards.filter(x=>x.k==="pt").length;lbl.textContent=lbl.textContent.replace(/\(pista \d+ of \d+\)/,"(pista "+(i-f+1)+" of "+n+")")}}catch(e){console.warn(e)}return r};
/* 3: a story first, once a day */
function inStory(){const fl=curFL(),ok=x=>x.lv<=fl&&VAUD&&(x.id+".mp3") in VAUD;return CI.find(x=>ok(x)&&!st.ci.done[x.id])||CI.filter(ok).sort((a,b)=>b.lv-a.lv)[0]}
setTimeout(()=>{try{const today=new Date().toDateString();if(!dirOn()||st.ci.day===today||typeof mode==="undefined"||mode!=="world"||dlgOpen||Date.now()-DIR.lastNudge<60000)return;
  const S=inStory();if(!S)return;st.ci.day=today;save();
  dirOffer("Emily","¿Empezamos escuchando un cuento? Después practicamos. (Start with a story? We'll practice after.)",[{k:"ci",t:"🎧 Escucha: "+S.t,sub:"A short story at your level",go:()=>ciStart(S.id)}],"Hearing Spanish you can follow is how it sinks in. Stories first, drills after.")}catch(e){console.warn(e)}},9000);
/* ---------- 39. English fades from B1 ----------
   Schools aim for about 90% Spanish. The English help (section "Ayuda en inglés") now hides from level 3 (B1), was level 4.
   In dialogue there was no way to bring a hidden line back: now the line shows a small hint, and a tap or L3 (left stick click)
   shows the English for that line. A new line hides it again. */
document.head.insertAdjacentHTML("beforeend",`<style>
#dlgEn{position:relative}
body.hz-noen:not(.hz-showen) #dlgEn:not(:empty){display:block!important;color:transparent!important;cursor:pointer;min-height:14px}
body.hz-noen:not(.hz-showen) #dlgEn:not(:empty)::after{content:"English: L3 or tap";position:absolute;left:0;top:0;color:#9aa3b5;font-size:12px;opacity:.8}
</style>`);
const hzEnShow=()=>{const b=document.body;if(b.classList.contains("hz-noen"))b.classList.toggle("hz-showen")};
const _slEN=showLine;showLine=function(){try{document.body.classList.remove("hz-showen")}catch(e){}return _slEN.apply(this,arguments)};
document.addEventListener("click",e=>{const t=e.target&&e.target.closest&&e.target.closest("#dlgEn");if(t&&document.body.classList.contains("hz-noen")&&!document.body.classList.contains("hz-showen")){e.stopPropagation();e.preventDefault();hzEnShow()}},true);
{let was=false;setInterval(()=>{try{const ps=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];const p=ps[0];const now=!!(p&&p.buttons[10]&&p.buttons[10].pressed);
  if(now&&!was&&!(typeof battle!=="undefined"&&battle&&battle.active))hzEnShow();was=now}catch(e){}},90)}
/* ---------- 40. English for costeño lines ----------
   When a line was rewritten the costeño way, the English help is looked up with the standard Spanish it came from. */
try{if(window.HZGL&&!HZGL._cost){const _ln=HZGL.line;HZGL.line=function(t){const r=_ln.apply(this,arguments);if(r||!t)return r;const o=window.HZcostOrig&&HZcostOrig[String(t).trim()];return o?_ln.call(this,o):r};HZGL._cost=1}}catch(e){console.warn(e)}
/* ---------- 41. Vocabulary ramp ----------
   1 Before each story, its few new words ("Palabras nuevas") with meanings, so the story itself is about 95% familiar.
   2 Every word you meet (stories, dialogue, answers) is counted by word family in st.voc.
   3 When the coach picks a story and you've heard them all, it picks the one that brings back the most words you are
     still learning (met 1 to 5 times).
   4 The fluency panel shows words met and words that are solid, against the game's per-level targets. */
const VF_IRR={"ser":"ser","soy":"ser","eres":"ser","es":"ser","somos":"ser","son":"ser","era":"ser","eras":"ser","eramos":"ser","eran":"ser","fui":"ser","fuiste":"ser","fue":"ser","fuimos":"ser","fueron":"ser","sea":"ser","seas":"ser","sean":"ser","seamos":"ser","fuera":"ser","fueras":"ser","fueran":"ser","sido":"ser","siendo":"ser","sere":"ser","sera":"ser","seran":"ser","seria":"ser","serian":"ser","sé":"ser","ir":"ir","voy":"ir","vas":"ir","va":"ir","vamos":"ir","van":"ir","iba":"ir","ibas":"ir","ibamos":"ir","iban":"ir","vaya":"ir","vayas":"ir","vayan":"ir","vayamos":"ir","ido":"ir","yendo":"ir","ire":"ir","ira":"ir","iremos":"ir","iran":"ir","iria":"ir","ve":"ver","vete":"ir","vámonos":"ir","vamonos":"ir","estar":"estar","estoy":"estar","estas":"este","esta":"estar","estamos":"estar","estan":"estar","estaba":"estar","estabas":"estar","estabamos":"estar","estaban":"estar","estuve":"estar","estuvo":"estar","estuvimos":"estar","estuvieron":"estar","este":"este","esten":"estar","estado":"estar","estando":"estar","estare":"estar","estara":"estar","estaria":"estar","tener":"tener","tengo":"tener","tienes":"tener","tiene":"tener","tenemos":"tener","tienen":"tener","tenia":"tener","tenias":"tener","teniamos":"tener","tenian":"tener","tuve":"tener","tuvo":"tener","tuvimos":"tener","tuvieron":"tener","tenga":"tener","tengas":"tener","tengan":"tener","tuviera":"tener","tendre":"tener","tendra":"tener","tendria":"tener","ten":"tener","tenido":"tener","teniendo":"tener","hacer":"hacer","hago":"hacer","haces":"hacer","hace":"hacer","hacemos":"hacer","hacen":"hacer","hacia":"hacer","hacian":"hacer","hice":"hacer","hizo":"hacer","hicimos":"hacer","hicieron":"hacer","haga":"hacer","hagas":"hacer","hagan":"hacer","hiciera":"hacer","hare":"hacer","hara":"hacer","haria":"hacer","haz":"hacer","hecho":"hacer","haciendo":"hacer","poder":"poder","puedo":"poder","puedes":"poder","puede":"poder","podemos":"poder","pueden":"poder","podia":"poder","podian":"poder","pude":"poder","pudo":"poder","pudimos":"poder","pudieron":"poder","pueda":"poder","puedas":"poder","puedan":"poder","pudiera":"poder","podre":"poder","podra":"poder","podria":"poder","podido":"poder","pudiendo":"poder","querer":"querer","quiero":"querer","quieres":"querer","quiere":"querer","queremos":"querer","quieren":"querer","queria":"querer","querian":"querer","quise":"querer","quiso":"querer","quisimos":"querer","quisieron":"querer","quiera":"querer","quieras":"querer","quisiera":"querer","querre":"querer","querra":"querer","querria":"querer","querido":"querer","decir":"decir","digo":"decir","dices":"decir","dice":"decir","decimos":"decir","dicen":"decir","decia":"decir","decian":"decir","dije":"decir","dijo":"decir","dijimos":"decir","dijeron":"decir","diga":"decir","digas":"decir","digan":"decir","dijera":"decir","dire":"decir","dira":"decir","diria":"decir","di":"dar","dime":"decir","dicho":"decir","diciendo":"decir","saber":"saber","se":"el_pron","sabes":"saber","sabe":"saber","sabemos":"saber","saben":"saber","sabia":"saber","sabian":"saber","supe":"saber","supo":"saber","supimos":"saber","supieron":"saber","sepa":"saber","sepas":"saber","sepan":"saber","supiera":"saber","sabre":"saber","sabra":"saber","sabria":"saber","sabido":"saber","venir":"venir","vengo":"venir","vienes":"venir","viene":"venir","venimos":"venir","vienen":"venir","venia":"venir","venian":"venir","vine":"venir","vino":"venir","vinimos":"venir","vinieron":"venir","venga":"venir","vengas":"venir","vengan":"venir","viniera":"venir","vendre":"venir","vendra":"venir","vendria":"venir","ven":"ver","venido":"venir","viniendo":"venir","ver":"ver","veo":"ver","ves":"ver","vemos":"ver","veia":"ver","veian":"ver","vi":"ver","vio":"ver","vimos":"ver","vieron":"ver","vea":"ver","veas":"ver","vean":"ver","viera":"ver","vere":"ver","vera":"ver","veria":"ver","visto":"ver","viendo":"ver","dar":"dar","doy":"dar","das":"dar","da":"dar","damos":"dar","dan":"dar","daba":"dar","daban":"dar","dio":"dar","dimos":"dar","dieron":"dar","de":"dar","des":"dar","den":"dar","diera":"dar","dare":"dar","dara":"dar","daria":"dar","dado":"dar","dando":"dar","haber":"haber","he":"haber","has":"haber","ha":"haber","hemos":"haber","han":"haber","habia":"haber","habian":"haber","hubo":"haber","hubiera":"haber","haya":"haber","hayas":"haber","hayan":"haber","habra":"haber","habria":"haber","hay":"haber","poner":"poner","pongo":"poner","pones":"poner","pone":"poner","ponemos":"poner","ponen":"poner","ponia":"poner","puse":"poner","puso":"poner","pusimos":"poner","pusieron":"poner","ponga":"poner","pongas":"poner","pongan":"poner","pon":"poner","puesto":"poner","pondre":"poner","pondra":"poner","pondria":"poner","salir":"salir","salgo":"salir","sales":"salir","sale":"salir","salimos":"salir","salen":"salir","salia":"salir","sali":"salir","salio":"salir","salieron":"salir","salga":"salir","salgas":"salir","salgan":"salir","sal":"salir","saldre":"salir","saldra":"salir","saldria":"salir","oir":"oir","oigo":"oir","oyes":"oir","oye":"oir","oimos":"oir","oyen":"oir","oia":"oir","oi":"oir","oyo":"oir","oyeron":"oir","oiga":"oir","oigan":"oir","oyendo":"oir","traer":"traer","traigo":"traer","traes":"traer","trae":"traer","traemos":"traer","traen":"traer","traia":"traer","traje":"traer","trajo":"traer","trajimos":"traer","trajeron":"traer","traiga":"traer","traigan":"traer","trayendo":"traer","dormir":"dormir","duermo":"dormir","duermes":"dormir","duerme":"dormir","dormimos":"dormir","duermen":"dormir","dormia":"dormir","dormi":"dormir","durmio":"dormir","durmieron":"dormir","duerma":"dormir","durmiendo":"dormir","pedir":"pedir","pido":"pedir","pides":"pedir","pide":"pedir","pedimos":"pedir","piden":"pedir","pedia":"pedir","pedi":"pedir","pidio":"pedir","pidieron":"pedir","pida":"pedir","pidan":"pedir","pidiendo":"pedir","seguir":"seguir","sigo":"seguir","sigues":"seguir","sigue":"seguir","seguimos":"seguir","siguen":"seguir","seguia":"seguir","segui":"seguir","siguio":"seguir","siguieron":"seguir","siga":"seguir","sigan":"seguir","siguiendo":"seguir","sentir":"sentir","siento":"sentir","sientes":"sentir","siente":"sentir","sentimos":"sentir","sienten":"sentir","sentia":"sentir","senti":"sentir","sintio":"sentir","sintieron":"sentir","sienta":"sentir","sintiendo":"sentir","volver":"volver","vuelvo":"volver","vuelves":"volver","vuelve":"volver","volvemos":"volver","vuelven":"volver","volvia":"volver","volvi":"volver","volvio":"volver","volvieron":"volver","vuelva":"volver","vuelvan":"volver","vuelto":"volver","jugar":"jugar","juego":"jugar","juegas":"jugar","juega":"jugar","jugamos":"jugar","juegan":"jugar","jugaba":"jugar","jugue":"jugar","jugo":"jugar","jugaron":"jugar","juegue":"jugar","empezar":"empezar","empiezo":"empezar","empiezas":"empezar","empieza":"empezar","empezamos":"empezar","empiezan":"empezar","empezaba":"empezar","empece":"empezar","empezo":"empezar","empezaron":"empezar","empiece":"empezar","pensar":"pensar","pienso":"pensar","piensas":"pensar","piensa":"pensar","pensamos":"pensar","piensan":"pensar","pensaba":"pensar","pense":"pensar","penso":"pensar","piense":"pensar","encontrar":"encontrar","encuentro":"encontrar","encuentras":"encontrar","encuentra":"encontrar","encontramos":"encontrar","encuentran":"encontrar","encontre":"encontrar","encontro":"encontrar","encuentre":"encontrar","contar":"contar","cuento":"contar","cuentas":"contar","cuenta":"contar","contamos":"contar","cuentan":"contar","conte":"contar","conto":"contar","cuente":"contar","costar":"costar","cuesta":"costar","cuestan":"costar","costo":"costar","costaba":"costar","llover":"llover","llueve":"llover","llovio":"llover","llovia":"llover","llueva":"llover","morir":"morir","muero":"morir","muere":"morir","murio":"morir","murieron":"morir","muerto":"morir","reir":"reir","rio":"reir","rieron":"reir","rie":"reir","rien":"reir","reirse":"reir","riendo":"reir","riendose":"reir","rei":"reir","conocer":"conocer","conozco":"conocer","conoces":"conocer","conoce":"conocer","conocemos":"conocer","conocen":"conocer","conocia":"conocer","conoci":"conocer","conocio":"conocer","conozca":"conocer","el":"el","la":"el","los":"el","las":"el","lo":"el","un":"un","una":"un","unos":"un","unas":"un","uno":"un","yo":"yo","me":"yo","mi":"yo","mis":"yo","mio":"yo","mia":"yo","conmigo":"yo","tu":"tu","tus":"tu","te":"tu","ti":"tu","contigo":"tu","tuyo":"tu","tuya":"tu","el_pron":"el_pron","ella":"el_pron","ellos":"el_pron","ellas":"el_pron","le":"el_pron","les":"el_pron","su":"el_pron","sus":"el_pron","nosotros":"nosotros","nosotras":"nosotros","nos":"nosotros","nuestro":"nosotros","nuestra":"nosotros","nuestros":"nosotros","nuestras":"nosotros","usted":"usted","ustedes":"usted","esto":"este","estos":"este","ese":"este","esa":"este","esos":"este","esas":"este","eso":"este","aquel":"este","aquella":"este"},VF_SUF=["ariamos","eriamos","iriamos","abamos","aremos","eremos","iremos","asteis","isteis","iamos","ieron","iendo","yendo","mente","aron","aban","aste","iste","ando","ados","idas","idos","adas","amos","emos","imos","aria","eria","iria","ian","aba","ias","ara","era","ira","ado","ido","ada","ida","ia","ar","er","ir","an","en","as","es","os","io","a","e","o","e","i","o","s"];
const vfStrip=w=>w.normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function vfam(w){w=String(w).toLowerCase();const b=vfStrip(w);if(VF_IRR[b]||VF_IRR[w])return VF_IRR[b]||VF_IRR[w];
  {const e=b.replace(/(ar|er|ir|ando|iendo)((me|te|se|lo|la|le|nos)(lo|la|los|las)?|los|las|les)$/,"$1");if(e!==b&&e.length>=4)return vfam(e)}
  if(/ces$/.test(b)&&b.length>4)return b.slice(0,-3)+"z";
  for(const x of VF_SUF)if(b.endsWith(x)&&b.length-x.length>=3)return b.slice(0,-x.length).replace(/qu$/,"c").replace(/gu$/,"g").replace(/z$/,"c");return b}
const vtok=t=>String(t||"").match(/[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+/g)||[];
if(!st.voc)st.voc={};
function vMeet(text,w){try{const seen=new Set();vtok(text).forEach(t=>{const f=vfam(t);if(f.length<2||seen.has(f))return;seen.add(f);st.voc[f]=(st.voc[f]||0)+(w||1)})}catch(e){}}
/* 1: palabras nuevas before the story */
const _ciV=ciStart;ciStart=function(id){const S=CIB[id];if(!S||!S.nw||!S.nw.length||ciStart._go){ciStart._go=false;try{vMeet(S&&S.s.join(" "))}catch(e){}return _ciV.apply(this,arguments)}
  const fresh=S.nw.filter(p=>(st.voc[vfam(vtok(p[0]).slice(-1)[0]||"")]||0)<3);
  openScreen(()=>{view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">🎧 ${esc(S.t)}</h1>${backBtn("Back")}</div>
    <div class="win stack" style="gap:8px"><div class="lbl" style="color:var(--gold)">Palabras nuevas · New words</div>
    <div class="small muted">${fresh.length?"These are the only new words in this story. The rest you already know.":"You've met all of these before. Quick look, then listen."}</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px 14px">${S.nw.map(p=>`<div><div style="font-size:18px">${esc(p[0])}</div><div class="small muted">${esc(p[1])}</div></div>`).join("")}</div></div>
    <button class="btn gold wide" id="nwGo">▶ Escuchar el cuento · Listen</button></div>`;
    wireBack();const g=document.getElementById("nwGo");g.onclick=()=>{S.nw.forEach(p=>vMeet(p[0]));ciStart._go=true;ciStart(id)};try{g.focus()}catch(e){}})};
/* 2: count words met in dialogue and in answers */
const _slV=showLine;showLine=function(){try{const l=dq&&dq[0];if(l&&l.t)vMeet(l.t)}catch(e){}return _slV.apply(this,arguments)};
const _recV=record;record=function(id,ok){try{const it=IBY[id];if(it&&ok)vMeet(String(it.a||"").replace(/<[^>]+>/g,""))}catch(e){}return _recV.apply(this,arguments)};
/* 3: when every story at your level is done, recycle the one with the most words still being learned */
inStory=function(){const fl=curFL(),ok=x=>x.lv<=fl&&VAUD&&(x.id+".mp3") in VAUD;const fresh=CI.find(x=>ok(x)&&!st.ci.done[x.id]);if(fresh)return fresh;
  let best=null,bs=-1;CI.filter(ok).forEach(x=>{const fs=new Set(vtok(x.s.join(" ")).map(vfam));let n=0;fs.forEach(f=>{const c=st.voc[f]||0;if(c>=1&&c<=5)n++});if(n>bs){bs=n;best=x}});return best};
/* 4: words met against the game's targets */
const VTARGET=[[1,500,"A1"],[2,1000,"A2"],[3,1500,"B1"]];
const _fpV=fluencyPanel;fluencyPanel=function(){const r=_fpV.apply(this,arguments);try{const box=view.querySelector("[data-flu]");if(box&&!box.querySelector("#vocStat")){
  const all=Object.values(st.voc||{}),met=all.filter(c=>c>=1).length,solid=all.filter(c=>c>=6).length,fl=Math.min(3,curFL()),t=VTARGET[fl-1];
  box.insertAdjacentHTML("beforeend",`<div id="vocStat" class="small" style="margin-top:6px"><b>Palabras:</b> ${met} met · ${solid} solid (heard 6+ times). Game target for ${t[2]}: about ${t[1]} solid.</div>`)}}catch(e){}return r};
/* ---------- 42. Review fixes, round 2 (game-design review, 2026-11-30) ----------
   1 Battle screen fills the Deck's 1280x800 display: taller scene, taller answer buttons, bigger type.
   2 The first minute is a playable greeting with Emily (see 42b below).
   3 Fewer meters on screen and Cartagena-world names for the Air Force study-tool leftovers (42c).
   4 A scene comes after each chapter's lessons on the route, and tile building starts at A1 (42d). */
document.head.insertAdjacentHTML("beforeend",`<style>
@media (min-width:1000px) and (min-height:680px){
 body.deckwide .stack.bt>.acc-tools{break-before:column}
 body.deckwide .bt .arena{height:calc(100vh - 250px)!important;min-height:318px}
 body.deckwide .bt #qtxt{font-size:23px!important;line-height:1.3;padding-top:14px;padding-bottom:14px}
 body.deckwide .bt .opt.orbopt{min-height:calc((100vh - 360px) / 4)!important}
 body.deckwide .bt .opt.orbopt>span:last-child{font-size:21px!important}
 body.deckwide .bt .cmds .btn{min-height:52px;font-size:14px}
 body.deckwide .bt .cmds .btn .hz-gl{font-size:12px!important}
 body.deckwide .bt .expl{font-size:15px}
 body.deckwide .stack.bt:has(.expl) .opt.orbopt{min-height:56px!important}
 body.deckwide .stack.bt:has(.expl) .opt.orbopt>span:last-child{font-size:18px!important}
 body.deckwide .stack.bt:has(.expl) #qtxt{font-size:19px!important;padding-top:8px;padding-bottom:8px}
}
.hzi-line{font-size:24px;font-weight:700;line-height:1.35}
body #view .btn.hzi-opt,body.hd #view .btn.hzi-opt{text-align:left!important;justify-content:flex-start!important;font-size:20px!important;min-height:60px;text-transform:none!important;letter-spacing:0!important;font-family:inherit!important}
body #view .btn.hzi-opt .small{text-transform:none!important;font-size:14px!important}
.hzi-line+.hz-gl,.win .hz-gl.small{font-size:15px!important}
.hzi-keys{display:flex;gap:16px;flex-wrap:wrap;opacity:.85}
</style>`);
/* 42b. The opening: Emily greets you, you answer, she reacts. Spanish first, English underneath, your choice matters. */
window.HZintro=function(){const days=dayDiff(today(),TEST);
  const E={hi:"¡Hola, mi amor! ¿Cómo estás?",good:"¡Muy bien! Ya suenas como un costeño.",ok:"¡Qué bueno! Y pregúntame a mí también: ¿y tú?",retry:"Te pregunté cómo estás. Dime: bien, ¿y tú?",fly:"Ya casi volamos a Cartagena. ¿Estás listo?",yes:"¡Así me gusta!",calm:"Tranquilo, mi familia te va a querer. Vamos a practicar juntos.",go:"Mi familia habla español. ¿Empezamos?"};
  const EN={hi:"Hi, love! How are you?",good:"Great! You already sound like a costeño.",ok:"Good! And ask me too: «¿y tú?»",retry:"I asked how you are. Say: «bien, ¿y tú?»",fly:"We fly to Cartagena soon"+(days>0?" ("+days+" days)":"")+". Ready?",yes:"That's what I like to hear!",calm:"Relax, my family is going to love you. We'll practice together.",go:"My family speaks Spanish. Shall we start?"};
  const say=k=>{try{playLine(E[k])}catch(e){}};let tries=0;
  const screen=(lines,opts)=>openScreen(()=>{view.innerHTML=`<div class="stack" style="max-width:860px;margin:0 auto;gap:14px">
     <div class="row" style="gap:10px;align-items:center"><span style="font-size:34px">👩🏻</span><b style="font-size:18px">Emily</b></div>
     ${lines.map(k=>`<div class="win stack" style="gap:6px"><div class="hzi-line">${esc(E[k])}</div><div class="small muted hz-gl">${esc(EN[k])}</div></div>`).join("")}
     <div class="stack" style="gap:8px">${opts.map((o,i)=>`<button class="btn wide hzi-opt" data-hzi="${i}"><span class="chip" style="margin-right:10px">${"ABC"[i]}</span>${esc(o[0])}<span class="small muted" style="margin-left:10px">${esc(o[1]||"")}</span></button>`).join("")}</div>
     <div class="small muted hzi-keys"><span>✚ caminar · walk</span><span>A hablar · talk</span><span>X siguiente paso · next step</span><span>☰ menú</span></div></div>`;
    view.querySelectorAll("[data-hzi]").forEach(b=>b.onclick=()=>opts[+b.dataset.hzi][2]());try{view.querySelector("[data-hzi]").focus()}catch(e){}
    say(lines[lines.length-1])});
  const s1=()=>screen(["hi"],[["¡Bien! ¿Y tú?","I'm good! And you?",()=>{gainXP&&gainXP(10);s2("good")}],["Bien, gracias.","Good, thanks.",()=>s2("ok")],["Hola, Emily.","Hi, Emily.",()=>{if(tries++<1)screen(["retry"],[["¡Bien! ¿Y tú?","I'm good! And you?",()=>s2("good")],["Bien, gracias.","Good, thanks.",()=>s2("ok")]]);else s2("ok")}]]);
  const s2=r=>screen([r,"fly"],[["¡Claro que sí!","Of course!",()=>s3("yes")],["Un poquito nervioso.","A little nervous.",()=>s3("calm")]]);
  const s3=r=>screen([r,"go"],[["¡De una! · Let's go!","",()=>{toWorld();setTimeout(()=>{try{window.HZnext&&HZnext()}catch(e){}},500)}]]);
  s1()};
if(window.HZintroPending){window.HZintroPending=false;setTimeout(()=>HZintro(),300)}
/* 42c. Fewer meters up front: rank, level, HP, pesos, the score and streak counters fold behind one button. */
const _rmR42=renderMenu;renderMenu=function(){const r=_rmR42.apply(this,arguments);try{if(!document.getElementById("statsTog")){
  const sec=document.getElementById("hzsec0");const hb=document.getElementById("hoyBox");if(sec&&hb){
   const moving=[];if(hb.children[0]&&/Puntaje/.test(hb.children[0].textContent)){moving.push(hb.children[0]);if(hb.children[1]&&/SIELE/.test(hb.children[1].textContent))moving.push(hb.children[1])}
   [...sec.querySelectorAll(":scope > .win")].forEach(w=>{const t=w.textContent;if(/HP \d+\/\d+|Hot streak|HOT STREAK/i.test(t)&&!/Vuelo a Cartagena/.test(t))moving.push(w)});
   const wk=document.getElementById("weekBtn");if(wk)moving.push(wk);
   const head=sec.firstElementChild;const tog=document.createElement("button");tog.className="btn wide";tog.id="statsTog";tog.textContent="📊 Estadísticas · rank, level, HP, pesos, score";
   const box=document.createElement("div");box.id="statsBox";box.className="stack";box.hidden=!st.ui||!st.ui.stats;moving.forEach(m=>box.appendChild(m));
   head.insertAdjacentElement("afterend",tog);tog.insertAdjacentElement("afterend",box);
   tog.onclick=()=>{box.hidden=!box.hidden;st.ui=st.ui||{};st.ui.stats=!box.hidden;save()}}}}catch(e){console.warn(e)}return r};
/* 42d. Each chapter's building scene sits on the route in the middle of the chapter's lessons, before the boss: Spanish used for something real, and a change of pace. */
ICON.scene="🎭";
const _rnR42=routeNodes;routeNodes=function(){const out=_rnR42();try{const used=new Set();
  for(let i=0;i<out.length;i++){const n=out[i];if(n.k!=="boss")continue;const ch=+String(n.id).slice(1);
    const b=BUILD.find(b=>(b.chs||[]).includes(ch)&&SCN["b_"+b.id]&&!used.has(b.id));if(!b)continue;used.add(b.id);const key="b_"+b.id;
    let j=i;while(j>0&&out[j-1].k==="lesson")j--;const pos=(i-j)>=2?j+Math.ceil((i-j)/2):i;
    out.splice(pos,0,{k:"scene",id:key,lv:n.lv,t:SCN[key].title,sub:"Escena · a real conversation in "+b.n,done:()=>!!(st.prog&&st.prog.taught&&st.prog.taught[key]),go:()=>startScene(key)});i++}}catch(e){console.warn(e)}return out};
RN=null;
/* ---------- 43. Bosses are conversations ----------
   Each chapter boss is now a real conversation with someone from Emily's world that needs that chapter's Spanish.
   Five exchanges (three at A1); beat it with at most one miss. Stars, XP, pesos and the medal work as before.
   The boss creature stays as the flavor: talk well and it fades. The old quiz fight is still there as the Elite rematch. */
const BOSSCV={
0:{who:"Señorita Rina",tag:"rina",title:"Conociendo a la señorita Rina",rounds:[
 ["¡Bienvenido! Tú debes ser el novio de Emily.","Welcome! You must be Emily's boyfriend.","Mucho gusto, señorita Rina. Soy el novio de Emily.",[["Gusto mucho, señorita.","Word order: «mucho gusto»."],["Me llamo es novio de Emily.","«Me llamo» takes your name. For who you are, use «soy»."],["Hola, Rina, ¿qué más?","Too casual for a first meeting. Use «señorita Rina» and «mucho gusto»."]],"First meetings: «mucho gusto» and her title."],
 ["¿Cómo estás? ¿Cansado del viaje?","How are you? Tired from the trip?","Un poco cansado, pero bien. ¿Y usted?",[["Un poco cansado, pero bien. ¿Y tú?","With Señorita Rina use usted: «¿y usted?»"],["Soy un poco cansado.","Tired is a state: «estoy cansado», or just «un poco cansado»."],["Bueno, bueno.","Answer, then ask her back."]],"Answer, then ask back: «¿y usted?»"],
 ["¿Y de dónde eres?","And where are you from?","Soy de Estados Unidos.",[["Estoy de Estados Unidos.","Where you're from uses ser: «soy de»."],["Soy en Estados Unidos.","From is «de»: «soy de»."],["De Estados Unidos eres.","For yourself: «soy de Estados Unidos»."]],"Origin: «soy de…»."],
 ["¿Quieres un tinto o un jugo?","Do you want a coffee or a juice?","Un tinto, por favor. Gracias.",[["Dame tinto.","«Dame» sounds bossy with a host. Add «por favor»."],["Sí.","She asked which one. Choose: «un tinto» or «un jugo»."],["Un tinto, de nada.","«De nada» answers «gracias». Say «gracias»."]],"Choose, and add «por favor»."],
 ["Bueno, mijo, siéntate. Esta es tu casa.","Well, son, sit down. Make yourself at home.","¡Muchas gracias, señorita Rina! Muy amable.",[["De nada.","«De nada» answers a thank you. Here you thank her."],["Adiós.","You just arrived. Thank her."],["Sí, es mi casa.","«Esta es tu casa» means make yourself at home. Just thank her."]],"«Muy amable» means very kind of you."]]},
9:{who:"Fredo",tag:"fredo",title:"Un día con Fredo",rounds:[
 ["Oye, ¿a qué hora te levantas?","Hey, what time do you get up?","Me levanto a las seis.",[["Levanto a las seis.","It's reflexive: «me levanto»."],["Me levanta a las seis.","For yo: «me levanto»."],["Me levanté a las seis.","He asked about every day: present, «me levanto»."]],"Daily routine: present tense."],
 ["¿Y qué haces en el trabajo?","And what do you do at work?","Trabajo con computadoras y ayudo a la gente.",[["Trabaja con computadoras.","For yo, -ar verbs end in -o: «trabajo»."],["Trabajar con computadoras.","Conjugate it: «trabajo»."],["Hago trabajo computadoras.","Say «trabajo con computadoras»."]],"Yo: -o."],
 ["Yo juego fútbol los sábados. ¿Tú juegas?","I play soccer on Saturdays. Do you play?","No juego mucho, pero corro todos los días.",[["No jugo mucho.","Jugar changes u to ue: «juego»."],["No juega mucho.","For yo: «juego»."],["No jugando mucho.","Use the present: «no juego»."]],"Jugar: juego, juegas, juega."],
 ["¿Qué comes en el desayuno?","What do you eat for breakfast?","Como huevos y tomo café.",[["Comí huevos.","Every day: present, «como»."],["Come huevos.","For yo: «como»."],["Yo comer huevos.","Conjugate: «como»."]],"Comer: como."],
 ["¿Vienes al partido conmigo el domingo?","Coming to the game with me on Sunday?","¡Claro! ¿A qué hora salimos?",[["¡Claro! ¿A qué hora salemos?","Salir with nosotros: «salimos»."],["Sí, vengo contigo ayer.","Sunday is ahead, so no «ayer»."],["Claro, ¿salir a qué hora?","Conjugate: «¿a qué hora salimos?»"]],"Nosotros: -imos for -ir verbs."]]},
1:{who:"Tía Tachi",tag:"tachi",title:"La tía Tachi te conoce",rounds:[
 ["¡Hola, mijo! ¿Cómo estás hoy?","Hi, dear! How are you today?","Estoy muy bien, gracias. ¿Y usted?",[["Soy muy bien.","How you are today uses estar: «estoy»."],["Estoy muy bueno.","For how you feel, use «bien»."],["Está muy bien.","For yo: «estoy»."]],"How you feel: estar."],
 ["Emily dice que eres muy simpático. ¿Cómo eres tú?","Emily says you're very nice. What are you like?","Soy tranquilo y un poco tímido.",[["Estoy tranquilo y tímido.","Personality uses ser: «soy»."],["Soy tranquila.","For a man: «tranquilo»."],["Hay tranquilo.","«Hay» means there is. Use «soy»."]],"What someone is like: ser."],
 ["¿Y dónde está Emily?","And where is Emily?","Está en la cocina con su mamá.",[["Es en la cocina.","Location uses estar: «está»."],["Hay en la cocina.","«Hay» needs a thing after it. Say «está en la cocina»."],["Estoy en la cocina.","She asked about Emily: «está»."]],"Where something is: estar."],
 ["¿Hay una tienda cerca de aquí?","Is there a store near here?","Sí, hay una tienda en la esquina.",[["Sí, está una tienda en la esquina.","To say something exists: «hay»."],["Sí, es una tienda en la esquina.","«Hay una tienda»."],["Sí, hay la tienda en la esquina.","After hay: «una», not «la»."]],"There is, there are: hay."],
 ["¿Tú eres de aquí o estás de visita?","Are you from here or visiting?","No soy de aquí. Estoy de visita con Emily.",[["No estoy de aquí. Soy de visita.","Origin is ser, visiting is estar."],["No soy de aquí. Soy de visita.","«Estar de visita»."],["No es de aquí.","For yo: «soy»."]],"Ser for origin, estar for visiting."]]},
5:{who:"Tari",tag:"tari",title:"Tari y los gustos",rounds:[
 ["¿Te gusta la comida de aquí?","Do you like the food here?","Sí, me encanta. ¡Me encanta el arroz con coco!",[["Sí, yo gusto mucho.","Gustar works backwards: «me gusta»."],["Sí, me encanta la arroz con coco.","Arroz is masculine: «el arroz»."],["Sí, me encantan el arroz.","One thing: «me encanta»."]],"Me gusta, me encanta + the thing."],
 ["¿Y te gustan las arepas de huevo?","And do you like egg arepas?","¡Sí, me gustan mucho!",[["¡Sí, me gusta mucho las arepas!","Plural things: «me gustan»."],["¡Sí, les gustan!","For you: «me gustan»."],["¡Sí, me gustan los arepas!","Arepas is feminine: «las arepas»."]],"Plural things: me gustan."],
 ["A mí me gusta la champeta. ¿Qué música te gusta a ti?","I like champeta. What music do you like?","A mí me gusta el vallenato.",[["A mí me gusto el vallenato.","The thing liked is the subject: «me gusta»."],["Yo me gusta el vallenato.","Say «a mí me gusta»."],["A mí me gusta la vallenato.","Vallenato is masculine: «el vallenato»."]],"A mí me gusta…"],
 ["Mi hermana Emily es muy linda, ¿no?","My sister Emily is really pretty, right?","Sí, es muy linda y muy inteligente.",[["Sí, es muy lindo.","For Emily: «linda»."],["Sí, es muy linda e inteligenta.","«Inteligente» is the same for both."],["Sí, son muy linda.","One person: «es»."]],"Adjectives match the person."],
 ["¿Y qué no te gusta de Cartagena?","And what don't you like about Cartagena?","No me gusta el calor del mediodía.",[["No gusto el calor.","«No me gusta»."],["No me gustan el calor.","One thing: «me gusta»."],["Me no gusta el calor.","«No» goes first: «no me gusta»."]],"No + me gusta."]]},
7:{who:"Emily",tag:"emily",title:"Emily quiere saber de tu día",rounds:[
 ["¿Qué hiciste ayer, amor?","What did you do yesterday, love?","Ayer trabajé y después fui al gimnasio.",[["Ayer trabajo y voy al gimnasio.","Ayer needs the past: «trabajé», «fui»."],["Ayer trabajaba y iba.","A finished day: «trabajé, fui»."],["Ayer trabajé y después fue al gimnasio.","For yo: «fui»."]],"Ayer: preterite."],
 ["¿Comiste algo rico?","Did you eat something good?","Sí, comí arepas con queso.",[["Sí, comé arepas.","-er verbs: «comí»."],["Sí, como arepas.","She asked about yesterday: «comí»."],["Sí, comió arepas.","For yo: «comí»."]],"Yo: -é, -í."],
 ["¿Hablaste con tu mamá?","Did you talk to your mom?","Sí, hablé con ella por la noche.",[["Sí, hablo con ella anoche.","Past: «hablé»."],["Sí, habló con ella.","Yo: «hablé», with the accent."],["Sí, hablé con él.","Your mom: «con ella»."]],"Hablé, with the accent on the e."],
 ["¿Y a qué hora te dormiste?","And what time did you fall asleep?","Me dormí a las once.",[["Me dormé a las once.","Dormir with yo: «me dormí»."],["Me durmió a las once.","«Durmió» is él. Yo: «me dormí»."],["Dormí me a las once.","«Me» goes first: «me dormí»."]],"Me dormí."],
 ["¿Viste el mensaje que te mandé?","Did you see the message I sent you?","Sí, lo vi y te contesté.",[["Sí, lo veí.","Ver with yo: «vi», no accent."],["Sí, la vi.","Mensaje is masculine: «lo vi»."],["Sí, lo veo ayer.","Past: «lo vi»."]],"Ver: vi, viste, vio."]]},
8:{who:"Baye",tag:"baye",title:"Baye te pregunta por tu niñez",rounds:[
 ["Cuando eras niño, ¿dónde vivías?","When you were a kid, where did you live?","Cuando era niño, vivía en una ciudad pequeña.",[["Cuando fui niño, viví en una ciudad pequeña.","Childhood background: «era, vivía»."],["Cuando era niño, vivo en una ciudad pequeña.","Back then: «vivía»."],["Cuando estaba niño, vivía allí.","Age and identity: «era niño»."]],"Back then: imperfect."],
 ["¿Qué hacías los fines de semana?","What did you do on weekends?","Jugaba béisbol con mis amigos.",[["Jugué béisbol con mis amigos.","Something you used to do: «jugaba»."],["Juego béisbol.","Back then: «jugaba»."],["Jugaban béisbol.","For yo: «jugaba»."]],"Used to: -aba, -ía."],
 ["¿Y tu papá trabajaba mucho?","And did your dad work a lot?","Sí, trabajaba todos los días.",[["Sí, trabajó todos los días.","A habit: «trabajaba»."],["Sí, trabajaría todos los días.","That's 'would work'. A past habit: «trabajaba»."],["Sí, trabaja todos los días.","Back then: «trabajaba»."]],"Habits in the past: imperfect."],
 ["Yo de joven era muy tímido. ¿Tú también?","When I was young I was very shy. You too?","No, yo era muy hablador.",[["No, yo fui muy hablador.","Describing how you were: «era»."],["No, yo estaba muy hablador.","Personality: ser, «era»."],["No, yo eras muy hablador.","For yo: «era»."]],"How someone was: era."],
 ["¿Qué comida te gustaba de niño?","What food did you like as a kid?","Me gustaba mucho la pizza.",[["Me gustó mucho la pizza.","Liking over a long time: «me gustaba»."],["Me gustaban mucho la pizza.","One thing: «gustaba»."],["Yo gustaba la pizza.","«Me gustaba»."]],"Me gustaba."]]},
14:{who:"Tari",tag:"tari",title:"Tari quiere la historia completa",rounds:[
 ["Cuéntame, ¿cómo conociste a mi hermana?","Tell me, how did you meet my sister?","La conocí en una fiesta de unos amigos.",[["La conocía en una fiesta.","The moment you met: «la conocí»."],["Le conocí en una fiesta.","Direct object, a woman: «la»."],["La conozco en una fiesta.","A past story: «la conocí»."]],"One moment: preterite."],
 ["¿Y cómo era la fiesta?","And what was the party like?","Era grande y había mucha música.",[["Fue grande y hubo mucha música.","Describing the scene: «era, había»."],["Es grande y hay mucha música.","Past: «era, había»."],["Estaba grande.","Size uses ser: «era grande»."]],"The scene: imperfect."],
 ["¿Qué hacía Emily cuando la viste?","What was Emily doing when you saw her?","Estaba bailando con sus amigas cuando la vi.",[["Bailó con sus amigas cuando la veía.","Background «estaba bailando», interruption «la vi»."],["Estaba bailando cuando la veía.","The moment you saw her: «la vi»."],["Está bailando cuando la vi.","Past background: «estaba bailando»."]],"Was doing (imperfect) when (preterite)."],
 ["¿Y qué le dijiste?","And what did you say to her?","Le dije: «¿Quieres bailar conmigo?»",[["Le decía: «¿Quieres bailar?»","One thing you said: «le dije»."],["La dije: «¿Quieres bailar?»","Said to her: «le dije»."],["Le dijé: «¿Quieres bailar?»","«Dije» has no accent."]],"Le dije."],
 ["¿Y ella qué hizo?","And what did she do?","Se rió y me dijo que sí.",[["Se reía y me decía que sí.","One reaction: «se rió, me dijo»."],["Se ríe y me dice que sí.","Past: «se rió, me dijo»."],["Se rió y me dije que sí.","She said: «me dijo»."]],"The events: preterite."]]},
15:{who:"Señorita Rina",tag:"rina",title:"Planes con la señorita Rina",rounds:[
 ["¿Qué van a hacer ustedes mañana?","What are you two going to do tomorrow?","Mañana vamos a ir a la playa con Fredo.",[["Mañana vamos ir a la playa.","Ir a needs the «a»: «vamos a ir»."],["Mañana fuimos a la playa.","Tomorrow: «vamos a ir»."],["Mañana van a ir a la playa.","We: «vamos»."]],"Ir a + infinitive."],
 ["¿Y cuándo volverán a Cartagena?","And when will you come back to Cartagena?","Volveremos en diciembre, si Dios quiere.",[["Volviremos en diciembre.","Future of volver: «volveremos»."],["Volveríamos en diciembre.","That's 'would'. For a plan: «volveremos»."],["Volvimos en diciembre.","That's the past: «volveremos»."]],"Future: -emos."],
 ["Si pudieras, ¿vivirías en Cartagena?","If you could, would you live in Cartagena?","Sí, me encantaría vivir aquí.",[["Sí, me encantará vivir aquí.","A what-if: conditional «me encantaría»."],["Sí, me encantó vivir aquí.","That's the past. «Me encantaría»."],["Sí, viviría aquí cuando puedo.","Keep it to «me encantaría vivir aquí»."]],"What if: -ría."],
 ["¿Me ayudarías a cocinar el domingo?","Would you help me cook on Sunday?","¡Claro! Con mucho gusto la ayudaría.",[["¡Claro! Con mucho gusto lo ayudaría.","She's a woman: «la ayudaría»."],["¡Claro! Con mucho gusto la ayudo ayer.","Ayer is the past. «La ayudaría»."],["¡Claro! Con mucho gusto ayudaría a ella.","Use the pronoun: «la ayudaría»."]],"La ayudaría."],
 ["¿Qué harás cuando llegues a tu casa?","What will you do when you get home?","Llamaré a mi mamá y le contaré todo.",[["Llamo a mi mamá ayer.","A future plan: «llamaré»."],["Llamaré a mi mamá y la contaré todo.","Contar algo a alguien: «le contaré»."],["Llamaría a mi mamá y le contaré todo.","Keep one time frame: «llamaré… le contaré»."]],"Future: -é."]]},
17:{who:"Emily",tag:"emily",title:"Emily y los deseos",rounds:[
 ["Quiero que mi familia te conozca bien. ¿Qué esperas tú?","I want my family to get to know you. What do you hope?","Espero que les caiga bien.",[["Espero que les caigo bien.","After «espero que»: subjunctive «caiga»."],["Espero les caer bien.","«Espero que les caiga bien»."],["Espero que les caiga mal.","Correct grammar, wrong hope!"]],"Espero que + subjunctive."],
 ["Mi papá quiere que vayas a pescar con él.","My dad wants you to go fishing with him.","¡Qué bueno! Ojalá que haga buen tiempo.",[["Ojalá que hace buen tiempo.","Ojalá takes the subjunctive: «haga»."],["Ojalá que hará buen tiempo.","«Ojalá que haga»."],["Ojalá hacer buen tiempo.","«Ojalá que haga buen tiempo»."]],"Ojalá + subjunctive."],
 ["¿Qué me recomiendas para la cena?","What do you recommend for dinner?","Te recomiendo que hagas el arroz con coco de tu mamá.",[["Te recomiendo que haces el arroz.","Recommending: subjunctive «hagas»."],["Te recomiendo que harás el arroz.","«Que hagas»."],["Te recomiendo hacer que el arroz.","Keep it: «te recomiendo que hagas»."]],"Recomendar que + subjunctive."],
 ["No creo que Fredo llegue a tiempo.","I don't think Fredo will be on time.","Yo tampoco creo que llegue. Siempre llega tarde.",[["Yo tampoco creo que llega.","After «no creo que»: «llegue»."],["Yo tampoco creo que llegará.","«No creo que llegue»."],["Yo también creo que llegue.","Agreeing with a negative: «yo tampoco»."]],"No creo que + subjunctive."],
 ["Cuando lleguemos a Cartagena, ¿qué quieres hacer primero?","When we get to Cartagena, what do you want to do first?","Cuando lleguemos, quiero ver el mar.",[["Cuando llegamos, quiero ver el mar.","A future «cuando»: subjunctive «lleguemos»."],["Cuando llegaremos, quiero ver el mar.","«Cuando lleguemos»."],["Cuando lleguemos, quiera ver el mar.","The main verb is normal: «quiero»."]],"Cuando + subjunctive for the future."]]},
18:{who:"Tía Tachi",tag:"tachi",title:"El regalo para la señorita Rina",rounds:[
 ["¿Para quién es ese regalo?","Who is that gift for?","Es para la señorita Rina.",[["Es por la señorita Rina.","The person it's for: «para»."],["Es a la señorita Rina.","«Es para…»."],["Es para él.","Rina: «para ella», or her name."]],"For someone: para."],
 ["¿Ya se lo diste?","Did you give it to her yet?","No, todavía no se lo he dado.",[["No, todavía no le lo he dado.","Le + lo becomes «se lo»."],["No, todavía no lo se he dado.","Order: «se lo he dado»."],["No, todavía no se la he dado.","Regalo is masculine: «se lo»."]],"Se lo."],
 ["¿Cuánto pagaste por él?","How much did you pay for it?","Pagué cincuenta mil pesos por él.",[["Pagué cincuenta mil pesos para él.","A price paid: «por»."],["Pagué cincuenta mil por ella.","Regalo: «por él»."],["Pagó cincuenta mil por él.","You paid: «pagué»."]],"A price: por."],
 ["¿Y las flores? ¿Las compraste tú?","And the flowers? Did you buy them?","Sí, las compré esta mañana.",[["Sí, les compré.","Direct object, feminine plural: «las»."],["Sí, los compré.","Flores is feminine: «las»."],["Sí, compré las.","The pronoun goes first: «las compré»."]],"Las compré."],
 ["Gracias por todo, mijo. Eres un amor.","Thanks for everything, dear. You're a sweetheart.","Gracias a usted por recibirme.",[["Gracias a usted para recibirme.","Thanks for: «por»."],["Gracias a ti para todo.","«Por», and use usted with Tachi."],["Gracias a usted por recibirle.","Receiving me: «recibirme»."]],"Gracias por…"]]},
19:{who:"Señorita Rina",tag:"rina",title:"La familia de Emily",rounds:[
 ["¿Ya conoces a todos los hermanos de Emily?","Have you met all of Emily's brothers?","Sí, conozco a Fredo y a Tari.",[["Sí, sé a Fredo y a Tari.","People: «conozco a»."],["Sí, conozco Fredo y Tari.","The personal a: «a Fredo y a Tari»."],["Sí, conoce a Fredo y a Tari.","Yo: «conozco»."]],"Conocer a + person."],
 ["Tari es el mayor. ¿Cuántos años crees que tiene?","Tari is the oldest. How old do you think he is?","Creo que tiene veintitrés años.",[["Creo que es veintitrés años.","Age uses tener: «tiene veintitrés años»."],["Creo que tiene veinte y tres años.","Write it as one word: «veintitrés»."],["Creo que tienes veintitrés años.","Tari: «tiene»."]],"Age: tener … años."],
 ["¿Y quién en la familia cocina más rico?","And who in the family cooks the best?","¡La tía Tachi, claro!",[["¡El tía Tachi!","Tía is feminine: «la tía»."],["¡La tío Tachi!","«Tía»."],["¡Las tía Tachi!","One aunt: «la tía»."]],"La tía."],
 ["La fiesta es el sábado a las siete. ¿Vienes?","The party is Saturday at seven. Are you coming?","Sí, el sábado a las siete estoy aquí.",[["Sí, en el sábado a las siete.","No «en» with days: «el sábado»."],["Sí, el sábado a la siete.","For hours: «a las siete»."],["Sí, los sábados a las siete.","This Saturday: «el sábado»."]],"El sábado, a las siete."],
 ["Bienvenido a la familia, mijo.","Welcome to the family, son.","Gracias, señorita Rina. Me siento en casa.",[["Gracias. Me sienta en casa.","Yo: «me siento»."],["Gracias. Estoy en casa mía.","Say how you feel: «me siento en casa»."],["De nada, señorita Rina.","Thank her: «gracias»."]],"Me siento en casa."]]},
20:{who:"Fredo",tag:"fredo",title:"Fredo y tu música",rounds:[
 ["Emily dice que haces música. ¿Qué tipo de música haces?","Emily says you make music. What kind?","Hago canciones con ritmos tranquilos.",[["Hace canciones.","Yo: «hago»."],["Hago canciónes.","Plural: «canciones», no accent."],["Hacía canciones mañana.","Present: «hago»."]],"Hacer: hago."],
 ["¿Cuánto tiempo llevas haciendo música?","How long have you been making music?","Llevo varios años haciendo música.",[["Llevo varios años hacer música.","Llevar + time + gerund: «haciendo»."],["Estoy varios años haciendo música.","Use «llevo»."],["Llevo varios años hecho música.","The gerund: «haciendo»."]],"Llevo + time + -ndo."],
 ["¿Me enseñas a grabar una canción?","Will you teach me to record a song?","¡Claro! Te enseño este fin de semana.",[["¡Claro! Me enseño este fin de semana.","Teaching him: «te enseño»."],["¡Claro! Te enseñé este fin de semana.","A plan: present «te enseño»."],["¡Claro! Le enseño a ti.","With Fredo: «te enseño»."]],"Te enseño."],
 ["¿Qué sientes cuando cantas?","What do you feel when you sing?","Me siento libre y feliz.",[["Me sento libre.","Sentir: «me siento»."],["Siento me libre.","«Me siento»."],["Me siento libres.","One person: «libre»."]],"Me siento + how."],
 ["¿Tocamos algo juntos esta noche?","Shall we play something together tonight?","¡Hágale! Tú tocas la guitarra y yo canto.",[["¡Hágale! Tú juegas la guitarra.","Instruments: «tocar»."],["¡Hágale! Tú tocas la guitarra y yo canta.","Yo: «canto»."],["¡Hágale! Tú tocaste la guitarra.","Tonight: «tocas»."]],"Tocar for instruments."]]},
22:{who:"Tía Tachi",tag:"tachi",title:"Un domingo con la tía Tachi",rounds:[
 ["El domingo vamos a misa. ¿Quieres venir con nosotros?","On Sunday we're going to Mass. Want to come with us?","Sí, me gustaría ir con ustedes.",[["Sí, me gustaría ir con vosotros.","In Colombia: «ustedes»."],["Sí, me gustaría fui con ustedes.","«Me gustaría ir»."],["Sí, me gusto ir con ustedes.","«Me gustaría»."]],"Me gustaría + infinitive."],
 ["¿Tú también vas a la iglesia en tu país?","Do you go to church in your country too?","Sí, voy a una iglesia ortodoxa.",[["Sí, voy al iglesia.","Iglesia is feminine: «a la» or «a una iglesia»."],["Sí, voy a una iglesia ortodoxo.","Agreement: «ortodoxa»."],["Sí, fui a una iglesia mañana.","A habit: «voy»."]],"Ir a + place."],
 ["Antes de comer damos gracias. ¿Quieres hacer la oración?","Before eating we give thanks. Want to say the prayer?","Con gusto. Bendice, Señor, estos alimentos.",[["Con gusto. Bendices, Señor, estos alimentos.","Speaking to God: the command «bendice»."],["Con gusto. Bendice, Señor, estas alimentos.","Alimentos is masculine: «estos»."],["Con gusto. Bendecir, Señor, estos alimentos.","Use the command: «bendice»."]],"Bendice, Señor…"],
 ["Que Dios te bendiga, mijo.","God bless you, dear.","Amén. Igualmente, tía.",[["Amén. Igualmente, tío.","Tachi is your tía."],["De nada, tía.","Answer a blessing: «amén, igualmente»."],["Gracias a Dios te bendiga.","Answer: «Amén. Igualmente»."]],"Amén, igualmente."],
 ["¿Qué significa la fe para ti?","What does faith mean to you?","Para mí, la fe es paz y esperanza.",[["Por mí, la fe es paz.","An opinion: «para mí»."],["Para mí, la fe está paz.","A definition: «es»."],["Para mi, la fe es paz.","«Mí» takes an accent after para."]],"Para mí…"]]},
11:{who:"Tari",tag:"tari",title:"Tari y la Fuerza Aérea",rounds:[
 ["Cuñado, ¿qué haces exactamente en la Fuerza Aérea?","Bro, what exactly do you do in the Air Force?","Trabajo con computadoras y redes.",[["Trabaja con computadoras y redes.","Yo: «trabajo»."],["Estoy trabajo con computadoras.","«Trabajo» alone, or «estoy trabajando»."],["Trabajo con computadoras ayer.","A present habit, no «ayer»."]],"Trabajo con…"],
 ["¿Y a qué hora empiezas tu turno?","And what time does your shift start?","Empiezo a las siete de la mañana.",[["Empezo a las siete.","Empezar: «empiezo»."],["Empiezo a la siete.","«A las siete»."],["Empiezo a las siete de la noche de la mañana.","Pick one: «de la mañana»."]],"Empezar: empiezo."],
 ["Si se cae la red, ¿qué haces primero?","If the network goes down, what do you do first?","Primero reviso los cables y reinicio el sistema.",[["Primero revisé los cables.","A general routine: present «reviso»."],["Primero reviso las cables.","Cables is masculine: «los cables»."],["Primero reviso los cables y reinicio la sistema.","Sistema is masculine: «el sistema»."]],"Primero…, y…"],
 ["¿Te gusta tu trabajo?","Do you like your job?","Sí, me gusta porque aprendo algo nuevo cada día.",[["Sí, me gusta porque aprendo algo nuevo cada días.","«Cada día», singular."],["Sí, me gusto.","«Me gusta»."],["Sí, me gusta porque aprendí algo nuevo cada día.","Every day: present «aprendo»."]],"Cada día + present."],
 ["Si algún día necesito ayuda con una entrevista, ¿me ayudas?","If I ever need help with an interview, will you help me?","¡Claro, cuñado! Para eso estamos.",[["¡Claro, cuñado! Por eso estamos.","The phrase is «para eso estamos»."],["¡Claro! Te ayudé.","Future help: «te ayudo»."],["¡Claro, cuñada!","Tari is your cuñado."]],"Para eso estamos."]]},
12:{who:"Fredo",tag:"fredo",title:"Fredo y el costeño",rounds:[
 ["¿Qué más, mi llave?","What's up, buddy?","¡Bien, mi llave! ¿Y tú qué?",[["¿Qué más? Más nada.","Answer how you are: «bien, ¿y tú?»"],["Muy bien, señor Fredo, gracias.","Too formal with Fredo. Say «bien, mi llave»."],["¿Qué más qué?","«¿Qué más?» means what's up. Answer it."]],"¿Qué más? = what's up."],
 ["La fiesta de anoche estuvo bacana, ¿cierto?","Last night's party was great, right?","¡Sí, estuvo muy bacana!",[["¡Sí, estuvo muy bacano!","Fiesta is feminine: «bacana»."],["¡Sí, está muy bacana!","It was last night: «estuvo»."],["¡Sí, bacana estuvo fue!","Say «estuvo muy bacana»."]],"Bacano, bacana = great."],
 ["¿Me prestas tu cargador? Porfa.","Can I borrow your charger? Please.","¡Dale, toma!",[["¡Dale, tome!","With Fredo use tú: «toma»."],["¡Dale, tomas!","A command: «toma»."],["¡Dale, prestar!","«¡Dale, toma!»"]],"¡Dale! = sure, go ahead."],
 ["Uy, se fue la luz. ¡Qué vaina!","Ugh, the power went out. What a pain!","¡Ajá! ¿Y ahora qué hacemos?",[["¿Qué vaina? ¿Dónde está la vaina?","«¡Qué vaina!» means what a pain. React to it."],["¡Qué bacano!","A blackout isn't great."],["¡Ajá! ¿Y ahora qué hacimos?","Hacer with nosotros: «hacemos»."]],"¡Qué vaina! = what a pain."],
 ["Ya hablas como un costeño, ¿oíste?","You already talk like a costeño, you hear?","¡Erda! Gracias, mi llave.",[["¡Erda! Gracias, mi llavo.","«Mi llave»."],["Sí, oí.","«¿Oíste?» is just a tag. Thank him."],["De nada, mi llave.","He complimented you: «gracias»."]],"¡Erda! = wow!"]]},
24:{who:"Emily",tag:"emily",title:"Emily: háblame como tú",rounds:[
 ["Cuéntame tu día, pero con detalles.","Tell me about your day, with details.","Primero desayuné, luego trabajé y al final fui a correr.",[["Primero desayuno, luego trabajé y fui a correr.","Keep one time frame: «desayuné, trabajé, fui»."],["Primero desayuné, primero trabajé, primero corrí.","Use connectors: «luego», «al final»."],["Desayuné trabajé fui correr.","Link it: «primero…, luego…, al final…»."]],"Primero, luego, al final."],
 ["¿Y por qué fuiste a correr tan tarde?","And why did you go running so late?","Porque estaba cansado, pero quería despejarme.",[["Por qué estaba cansado.","Answering why: «porque», one word, no accent."],["Porque estuve cansado, pero quise.","Background feelings: «estaba», «quería»."],["Porque cansado.","Make it a sentence: «porque estaba cansado»."]],"Porque…, pero…"],
 ["¿Qué piensas de vivir aquí un tiempo?","What do you think about living here for a while?","Por un lado me encanta; por otro lado, extrañaría a mi familia.",[["Por un lado me encanta; por otro lado, extraño a mi familia ayer.","A what-if: «extrañaría»."],["Por un lado me encanta; por otra mano, extrañaría a mi familia.","«Por otro lado»."],["Me encanta; sin embargo, me encanta.","«Sin embargo» brings a contrast."]],"Por un lado…, por otro lado…"],
 ["¿Entonces qué hacemos?","So what do we do?","Bueno, la verdad es que lo podemos pensar con calma.",[["Bueno, la verdad es que lo podemos pensamos.","After «podemos»: the infinitive «pensar»."],["Bueno, la mentira es que lo podemos pensar.","The filler is «la verdad es que»."],["Bueno, la verdad es lo podemos pensar.","«La verdad es que»."]],"La verdad es que…"],
 ["Me encanta hablar contigo en español.","I love talking with you in Spanish.","A mí también. O sea, todavía me equivoco, pero cada día hablo mejor.",[["A mí tampoco.","She said she loves it. Agree: «a mí también»."],["Yo también me encanta.","«A mí también»."],["A mí también. O sea, hablo más bueno.","«Mejor», not «más bueno»."]],"O sea… = I mean…"]]}
};
window.HZbossCV=BOSSCV;
/* scene data, one per boss */
Object.entries(BOSSCV).forEach(([ch,B])=>{const key="boss_"+ch;
  SCN[key]={theme:"family",who:B.who,title:"⚔️ "+(BOSS[ch]||"Jefe")+" · "+B.title,pick:B.rounds.length,ordered:true,boss:+ch,
    rounds:B.rounds.map(r=>({who:B.who,say:r[0],en:r[1],ok:r[2],wrong:r[3],why:r[4]})),
    done:(right,n)=>{const miss=n-right,pass=right>=Math.max(1,n-1);if(!pass)return "Casi. "+(BOSS[ch]||"El jefe")+" sigue ahí: you need "+(n-1)+" of "+n+". Try again; nothing is lost.";
      const stars=miss===0?3:2,first=!st.boss[ch];if(stars>(st.boss[ch]||0))st.boss[ch]=stars;gainXP(150);gainCash(first?150:40);try{st.day.wins++}catch(e){}RN=null;
      return (first?"¡Lo lograste! "+(BOSS[ch]||"El jefe")+" se desvaneció. You earned this chapter's medal.":"¡Otra vez! "+(BOSS[ch]||"El jefe")+" no tiene nada que hacer.")}}});
/* the boss is the conversation; the quiz fight stays as the Elite rematch */
const _sbR43=startBoss;startBoss=function(ch,force){if(!BOSSCV[ch])return _sbR43.apply(this,arguments);
  st.prog=st.prog||{};st.prog.taught=st.prog.taught||{};st.prog.taught["boss_"+ch]=1;window._hzMCQ=true;
  const B=BOSSCV[ch];dialog([{who:BOSS[ch]||"Jefe",t:(B.who+" quiere hablar contigo. Habla bien y "+(BOSS[ch]||"el jefe")+" desaparece. ("+B.who+" wants to talk with you. Speak well and the boss fades.)")}],()=>{window._hzMCQ=true;startScene("boss_"+ch)})};
/* ---------- 44. Progression, military style ----------
   Levels follow the ILR scale the US government uses (DLPT, OPI): 0+ memorized phrases, 1 survival, 1+ predictable
   conversations, 2 limited working proficiency, 2+ most work needs. The game can't run an OPI, so these are targets.
   1 The shop is open from day one, and every boss you beat opens two places in Cartagena (no single wall at the next level).
   2 One visible level: the top bar shows your ILR level; XP is your rank.
   3 Lighter 0+: reflexives and look-alike verbs move up to 1; a training session is 10 questions, the rest return by spacing.
   4 (route variety lives in section 42d: the chapter scene sits mid-chapter) */
LVES[1]="Frases de memoria";LVEN[1]="Memorized phrases";LVES[2]="Me defiendo";LVEN[2]="Survival: needs and courtesy";
LVES[3]="Conversación sencilla";LVEN[3]="Predictable conversations";LVES[4]="Uso diario y de trabajo";LVEN[4]="Limited working proficiency";
LVES[5]="Casi como en casa";LVEN[5]="Most work and social needs";
/* 1. unlocks */
const UNL44=["ct_torre","ct_kiosco","ct_bazurto","ct_sdomingo","ct_catedral","ct_bovedas","ct_muelle","ct_trinidad","ct_claver","ct_sanjorge","ct_castillo","lib","lounge","ct_popa","board","drill","studio","brief","comm","chapel","ct_teatro","ct_claustro"];
const bossCount44=()=>Object.keys(st.boss||{}).filter(k=>st.boss[k]).length;
const unlocked44=()=>new Set(["bx"].concat(UNL44.slice(0,bossCount44()*2)));
const _bo44=window.bOpen;window.bOpen=b=>{if(b&&unlocked44().has(b.id))return true;return _bo44(b)};
try{if(typeof bOpen!=="undefined")bOpen=window.bOpen}catch(e){}
/* tell the player what each boss opened */
if(!st.prog.unlSeen)st.prog.unlSeen=0;
setInterval(()=>{try{const n=Math.min(UNL44.length,bossCount44()*2);if(n>st.prog.unlSeen&&typeof mode!=="undefined"&&mode==="world"&&!dlgOpen){const fresh=UNL44.slice(st.prog.unlSeen,n).map(id=>(BUILD.find(b=>b.id===id)||{}).n).filter(Boolean);st.prog.unlSeen=n;save();if(fresh.length)toast("🔓 Se abrió · Now open: "+fresh.join(", "))}}catch(e){}},2000);
/* 2. the top bar shows the ILR level */
const _uh44=updHud;updHud=function(){const r=_uh44.apply(this,arguments);try{const e=document.getElementById("hLv");if(e)e.textContent=LVN[curFL()]||"ILR 0+"}catch(e){}return r};
/* 3. lighter first level and shorter sessions */
LATE["9D"]=2;LATE["9F"]=2;LATE["9G"]=2;
const _st44=startTraining;startTraining=function(lid){const its=ITEMS.filter(x=>x.lid===lid);if(its.length<=12)return _st44.apply(this,arguments);
  const P=it=>(window.recallP&&recallP(it.id))||0,seen=it=>!!(st.seen&&st.seen[it.id]);
  const pick=its.slice().sort((a,b)=>(seen(a)-seen(b))||(P(a)-P(b))||(Math.random()-.5)).slice(0,10);
  stopSpeak();startBattle({mode:"train",lid,ch:LBY[lid].ch,title:"Salón "+lid,items:shuffle(pick),requeue:true,atk:0,safe:true})};
RN=null;
/* ---------- 45. Healthy engagement (design review, 2026-11-30) ----------
   1 No chance-based rewards: lotteries and scratch cards are gone, care packages and crates give fixed rewards in a set
     order, and drops come from playing well. Special passes are earned, never sold.
   2 Spaced review: the Repaso pulls the phrases your memory model says are fading (recall under 80%), weakest first.
   3 Confianza: scenes and boss conversations with a family member build their trust, and each trust tier unlocks a
     voiced story about that person.
   4 A clear "done for today": finishing the daily plan shows what you said today and tells you to stop.
   5 "Ya lo digo": the phrase album, grouped by situation, now also fills from scenes and Dilo tú. */

/* 45a. Shop and rewards without chance */
const _bad45=(k,v)=>/lott|scratch|zscr/i.test(k)||/lottery|scratch|jackpot/i.test((v.n||"")+" "+(v.d||""))||/special pass|streak/i.test((v.n||"")+" "+(v.d||""));
[BOOSTS,BXSUP].forEach(o=>Object.keys(o).forEach(k=>{const v=o[k];if(_bad45(k,v)){delete o[k];return}
  if(/mystery crate/i.test(v.n||"")){v.n=v.n.replace(/mystery crate/i,"Locker crate");v.d=(v.d||"").replace(/random care package drops/i,"care packages").replace(/rare drops?/gi,m=>/s$/.test(m)?"Locker looks":"Locker look")}}));
try{for(let i=BMPOOL.length-1;i>=0;i--){const o=BMPOOL[i];if(_bad45(o.k||"",o)||(/^d/.test(o.k||"")&&!BOOSTS[o.k.slice(1)]&&!BXSUP[o.k.slice(1)]&&/black market/.test(o.n||"")))BMPOOL.splice(i,1)}}catch(e){}
try{Object.defineProperty(ITEMDEF,"pass",{enumerable:false})}catch(e){}
/* care packages: a Locker look every 4th package (in a set order), otherwise a fixed rotation of supplies */
const CARE45=[()=>{st.items.coffee+=2;st.items.intel++;return"2 Tinto and 1 Pista."},()=>{st.cash+=100;return"$100 in pesos."},()=>{st.items.mre++;st.items.wingman++;return"An arepa and a Xolo call."},()=>{st.items.net+=4;return"4 Capture nets."}];
openCare=function(){st.careN45=(st.careN45||0)+1;const ex=Object.keys(LOOKS).filter(k=>LOOKS[k].crate&&!st.look.own.includes(k));
  if((st.carePity>=7||st.careN45%4===0)&&ex.length){st.carePity=0;const k=ex[0];st.look.own.push(k);return{rare:true,t:"Locker look: "+LOOKS[k].n+"! It's in your Locker."}}
  st.carePity=0;return{t:CARE45[st.careN45%4]()}};
/* supply drops come after a 95%+ battle (build step) and rotate through a fixed list */
supplyDrop=function(){st.sd45=(st.sd45||0)+1;return[()=>{st.cash+=80;return"$80 in pesos"},()=>{st.items.intel+=2;st.items.wingman++;return"2 Pistas and a Xolo call"},()=>{st.items.mnet++;return"a Master net"},()=>"a care package: "+openCare().t][st.sd45%4]()};

/* 45b. Spaced review: what your memory model says is fading comes back first */
function due45(){const out=[];const seen=new Set();
  Object.keys(st.mem||{}).forEach(id=>{const it=IBY[id];if(!it||(typeof itemOpen==="function"&&!itemOpen(it)))return;const p=recallP(id);if(p!=null&&p<.8){out.push([it,p]);seen.add(id)}});
  Object.keys(st.w||{}).forEach(id=>{const it=IBY[id],w=st.w[id];if(!it||seen.has(id)||!w||!w.due||w.due>today())return;out.push([it,recallP(id)||0])});
  return out.sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
window.HZdue=()=>due45().length;
quickReview=function(){const due=due45();let items=due.slice(0,10);
  if(items.length<6){const have=new Set(items.map(i=>i.id));const extra=Object.keys(st.mem||{}).map(id=>IBY[id]).filter(it=>it&&!have.has(it.id)&&(typeof itemOpen!=="function"||itemOpen(it))).sort((a,b)=>(recallP(a.id)||0)-(recallP(b.id)||0));items=items.concat(extra.slice(0,6-items.length))}
  if(items.length<3){const base=ITEMS.filter(it=>typeof itemOpen!=="function"||itemOpen(it));items=items.concat(shuffle(base).slice(0,6-items.length))}
  startBattle({mode:"train",title:"Repaso · "+(due.length?due.length+" para hoy":"práctica"),items:shuffle(items),requeue:true,atk:2,safe:true,hoyR:true,rep45:true})};
const _eb45=endBattle;endBattle=function(){const b=battle;const r=_eb45.apply(this,arguments);try{if(b&&b.rep45){const h=view.querySelector("h1");if(h&&!/Knocked/i.test(h.textContent))h.textContent="Repaso listo · Review done"}}catch(e){}return r};
const _ebn45=endButtons;endButtons=function(b,ko){if(b&&b.rep45&&!ko)return `<button class="btn gold wide" data-act="world">Listo · Done</button>`;return _ebn45.apply(this,arguments)};

/* 45c. Confianza: scenes and boss conversations with a family member build trust; each tier unlocks a voiced story */
const MEM45={"rina":[["Cuando Emily era pequeña, siempre comía arroz con coco. Todos los domingos. Hoy todavía es su plato favorito.","When Emily was little, she always ate coconut rice. Every Sunday. It's still her favorite dish."],["Yo aprendí a cocinar con mi mamá, en una cocina muy pequeña. No teníamos mucho, pero siempre había comida para todos. Eso te lo voy a enseñar a ti también.","I learned to cook with my mom, in a tiny kitchen. We didn't have much, but there was always food for everyone. I'm going to teach you that too."],["El día que Emily me habló de ti, estaba muy nerviosa. Me dijo: mami, él está aprendiendo español por mí. Ahí supe que eras un buen muchacho.","The day Emily told me about you, she was very nervous. She said: Mom, he's learning Spanish for me. That's when I knew you were a good young man."],["Mijo, cuando llegaste no entendías nada y te reías de todo. Ahora hablas conmigo de verdad. Eso vale más que cualquier regalo. Aquí tienes tu casa, cuando quieras.","When you arrived you didn't understand anything and laughed at everything. Now you really talk with me. That's worth more than any gift. This is your home, whenever you want."]],"baye":[["Yo juego dominó con mis amigos todos los viernes, en la esquina. Es la mejor parte de la semana.","I play dominoes with my friends every Friday, on the corner. It's the best part of the week."],["Cuando yo tenía tu edad, trabajaba en el puerto. Era duro, pero ahí aprendí a hablar con todo el mundo.","When I was your age, I worked at the port. It was hard, but that's where I learned to talk with everybody."],["A Emily le enseñé a montar bicicleta en el malecón. Se cayó mil veces, pero nunca lloró. Es terca, igualita a mí.","I taught Emily to ride a bike on the boardwalk. She fell a thousand times, but she never cried. She's stubborn, just like me."],["Mijo, yo no hablo mucho, pero te lo digo claro: te ganaste mi respeto. Cuida a mi hija, y aquí siempre vas a tener un amigo.","I don't talk much, but I'll say it plainly: you earned my respect. Take care of my daughter, and you'll always have a friend here."]],"fredo":[["Yo juego fútbol todos los días después del colegio. Soy delantero. ¡Y soy el más rápido del barrio!","I play soccer every day after school. I'm a forward. And I'm the fastest in the neighborhood!"],["Mi sueño es jugar en el Junior. Mi mamá dice que primero tengo que terminar el colegio. Ajá, eso también.","My dream is to play for Junior. My mom says I have to finish school first. Yeah, that too."],["Cuando Emily se fue a estudiar, la casa quedó muy callada. Ahora que vienes con ella, todo es más alegre otra vez.","When Emily left to study, the house got really quiet. Now that you come with her, everything is happier again."],["Cuñao, al principio pensé que eras otro gringo más. Pero te esforzaste, aprendiste, y ahora hasta bailas champeta. Para mí ya eres como un hermano.","At first I thought you were just another gringo. But you worked hard, you learned, and now you even dance champeta. To me you're like a brother now."]],"tari":[["Yo trabajo en la Fuerza Aérea, en ciberseguridad. Todo el día estoy frente a un computador, pero me gusta mucho.","I work in the Air Force, in cybersecurity. I'm in front of a computer all day, but I really like it."],["Cuando era niño, desarmaba todos los radios de la casa. Mi mamá se ponía brava, pero así aprendí cómo funcionan las cosas.","When I was a kid, I took apart every radio in the house. My mom got mad, but that's how I learned how things work."],["Emily y yo peleábamos por todo cuando éramos pequeños: el control remoto, la última arepa, todo. Ahora es mi mejor amiga.","Emily and I fought about everything when we were little: the remote, the last arepa, everything. Now she's my best friend."],["Cuñado, tú y yo tenemos algo en común: servimos a nuestros países y queremos a la misma persona, mi hermana. Cuenta conmigo siempre.","You and I have something in common: we serve our countries and we love the same person, my sister. You can always count on me."]],"tachi":[["Yo vivo cerca de la playa, en una casa azul. Por las tardes me siento en la terraza a ver pasar la gente.","I live near the beach, in a blue house. In the afternoons I sit on the porch and watch people go by."],["Los domingos voy a misa temprano y después preparo el almuerzo para la familia. La casa se llena de gente y de música.","On Sundays I go to early Mass and then make lunch for the family. The house fills up with people and music."],["Cuando yo era joven, ganaba todos los concursos de baile del barrio. Si quieres, te enseño mis pasos secretos.","When I was young, I won every dance contest in the neighborhood. If you want, I'll teach you my secret moves."],["Mijo, en esta familia nos queremos con ruido, con comida y con baile. Tú aprendiste nuestra lengua y nuestras costumbres. Ya eres uno de los nuestros.","In this family we love each other with noise, food and dancing. You learned our language and our ways. You're one of us now."]]};
const famOf45=t=>{t=String(t||"").toLowerCase();return /rina/.test(t)?"rina":/baye/.test(t)?"baye":/fredo/.test(t)?"fredo":/\btari\b/.test(t)?"tari":/tachi/.test(t)?"tachi":null};
const _tr45=trust;trust=function(id,n){const v0=st.fam[id]||0,t0=tierOf(v0);const r=_tr45.apply(this,arguments);try{const v1=st.fam[id]||0,t1=tierOf(v1),td=today();
  if(!st.hoy)st.hoy={};if(st.hoy.tgd!==td){st.hoy.tgd=td;st.hoy.tg={}}st.hoy.tg[id]=(st.hoy.tg[id]||0)+(v1-v0);
  if(t1>t0&&MEM45[id]&&MEM45[id][t1-1]){st.fam.story=st.fam.story||{};st.fam.story[id]=t1;setTimeout(()=>toast("📖 "+FAMN[id][1]+" te contó una historia. Escúchala en Tu vida → Familia."),2600)}save()}catch(e){}return r};
const wrapDone45=S=>{if(!S||S._t45||typeof S.done!=="function")return;const d=S.done;S.done=function(r,n){try{const id=famOf45(S.who||(S.rounds&&S.rounds[0]&&S.rounds[0].who));if(id&&n)trust(id,r>=n?6:r>=n-1?4:2,"conversación")}catch(e){}return d.apply(this,arguments)};S._t45=1};
let key45=null;const _ss45=window.startScene;window.startScene=startScene=function(key){key45=key;const r=_ss45.apply(this,arguments);try{wrapDone45(SCN[key]);if(typeof DT!=="undefined"&&DT&&DT.key===key)wrapDone45(DT.S)}catch(e){}return r};
function storyScreen45(id){const f=FAMN[id],t=tierOf(st.fam[id]||0),list=(MEM45[id]||[]).slice(0,t);
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">📖 ${f[2]} ${f[1]} · Historias</h1><button class="btn sm" id="stBack">Back</button></div>
   <div class="small muted">One story per trust level. Listen first, then read.</div>
   ${list.map((s,i)=>`<div class="win stack" style="gap:6px"><div class="row" style="justify-content:space-between"><span class="chip">${esc(TIERS[i+1][1])}</span><button class="btn sm gold" data-sp="${i}">🔊 Escuchar</button></div><div style="font-size:18px;line-height:1.45">${esc(s[0])}</div><div class="small muted hz-gl">${esc(s[1])}</div></div>`).join("")}
   ${t<4?`<div class="small muted">Next story at ${esc(TIERS[t+1][1])} (${TIERS[t+1][0]} confianza).</div>`:""}</div>`;
  document.getElementById("stBack").onclick=()=>HZlife("fam");view.querySelectorAll("[data-sp]").forEach(b=>b.onclick=()=>{try{sayES(list[+b.dataset.sp][0])}catch(e){}});
  try{view.querySelector("[data-sp]").focus()}catch(e){}if(st.fam.story)delete st.fam.story[id];save();if(list.length)try{sayES(list[list.length-1][0])}catch(e){}}
const _lf45=lifeFam;lifeFam=function(body){_lf45(body);try{FAM.forEach(([id])=>{const t=tierOf(st.fam[id]||0);if(!t)return;const btn=body.querySelector(`[data-talk="${id}"]`);if(!btn)return;
  const b=document.createElement("button");b.className="btn sm"+(st.fam.story&&st.fam.story[id]?" gold":"");b.textContent="📖 Historias ("+t+")"+(st.fam.story&&st.fam.story[id]?" · nueva":"");b.onclick=()=>openScreen(()=>storyScreen45(id));btn.parentNode.appendChild(b)})}catch(e){console.warn(e)}};

/* 45d. "Ya lo digo": phrases you produced, grouped by where you'd use them */
const PL45={cafe:"En el café",family:"Con la familia",classroom:"En clase",plaza:"En la plaza",office:"En la oficina",studio:"En el estudio",church:"En la iglesia",clinic:"En la clínica",airport:"En el aeropuerto",taxi:"En el taxi",street:"En la calle",travel:"De viaje"};
if(!st.albP)st.albP={};
let IDX45=null;const placeOf45=t=>{if(!IDX45){IDX45={};try{Object.values(SCN).forEach(S=>(S.rounds||[]).forEach(r=>{if(r.ok&&!IDX45[r.ok])IDX45[r.ok]=PL45[S.theme]||"Conversaciones"}))}catch(e){}
  try{Object.values(TALK).forEach(a=>a.forEach(x=>{IDX45[x[2][0]]="Con la familia"}))}catch(e){}try{TOAST.forEach(p=>{IDX45[p[1][0]]="El brindis"})}catch(e){}try{LT.forEach(T=>T.s.forEach(x=>{IDX45[x[1]]="Pensar en español"}))}catch(e){}}
  return IDX45[t]||"Otras frases"};
const _al45=albAdd;albAdd=function(t,place){_al45(t);try{t=(t||"").trim();if(t&&!st.albP[t]){st.albP[t]=place||placeOf45(t);save()}}catch(e){}};
/* a right pick in a scene plays sfx.ok (the scene code is private): find the round on screen and file its answer */
try{const _ok45=sfx.ok;sfx.ok=function(){try{const S=key45&&SCN[key45];if(S&&S.rounds&&view&&view.textContent&&!view.querySelector(".bt")){const tx=view.textContent;const R=S.rounds.find(r=>r.say&&r.ok&&tx.includes(r.say));if(R)albAdd(R.ok,PL45[S.theme]||"Conversaciones")}}catch(e){}return _ok45.apply(this,arguments)}}catch(e){}
const _dtr45=dtRender;dtRender=function(){const r=_dtr45.apply(this,arguments);try{if(DT&&DT.checked&&DT.checked.ok){const R=DT.rs[DT.i];if(R&&R.ok)albAdd(R.ok,PL45[DT.S.theme]||"Conversaciones")}}catch(e){}return r};
try{const a=LTABS.find(x=>x[0]==="alb");if(a)a[1]="Ya lo digo"}catch(e){}
lifeAlb=function(body){const keys=Object.keys(st.alb),td=today(),groups={};keys.forEach(k=>{const p=st.albP[k]||placeOf45(k);(groups[p]=groups[p]||[]).push(k)});
  const nToday=keys.filter(k=>st.alb[k]===td).length,order=Object.keys(groups).sort((a,b)=>groups[b].length-groups[a].length);let n=0;const flat=[];
  body.innerHTML=`<div class="win stack" style="gap:4px"><b>🗣️ Ya lo puedo decir · ${keys.length} frase${keys.length===1?"":"s"}</b><div class="small muted">Every phrase you've said yourself in a scene, Dilo tú, a family talk or a thinking track${nToday?", "+nToday+" of them today":""}. Tap one to hear it.</div></div>
   ${keys.length?order.map(p=>`<div class="win stack" style="gap:4px"><div class="row" style="justify-content:space-between"><b>${esc(p)}</b><span class="chip">${groups[p].length}</span></div>${groups[p].sort((a,b)=>st.alb[b].localeCompare(st.alb[a])).slice(0,30).map(k=>{flat.push(k);return `<button class="btn sm" data-ap="${n++}" style="text-align:left;justify-content:flex-start;text-transform:none;letter-spacing:0">${st.alb[k]===td?"🆕":"🔊"} ${esc(k)}</button>`}).join("")}</div>`).join(""):`<div class="small muted">Empty for now. Finish a scene or talk with the family to start filling it.</div>`}`;
  body.querySelectorAll("[data-ap]").forEach(b=>b.onclick=()=>{try{sayES(flat[+b.dataset.ap])}catch(e){}})};

/* 45e. Done for today: the plan's end says what you did, then tells you to stop */
const _hb45=hoyBox;hoyBox=function(){let h=_hb45.apply(this,arguments);try{const n=due45().length;h=h.replace("3-minute review","Repaso espaciado"+(n?" · "+n+" para hoy":" · todo al día"))}catch(e){}return h};
hoyCheck=function(){const s=hoyState(),H=s.H,td=today();if(s.route&&s.story&&s.review&&H.cel!==td){H.cel=td;H.last=td;H.streak=(H.streak||0)+1;gainXP(40);trustRandom(4,2);save();try{sfx.rank()}catch(e){}setTimeout(doneToday45,500)}};
function doneToday45(){const td=today(),H=st.hoy,said=Object.keys(st.alb||{}).filter(k=>st.alb[k]===td),tg=H.tgd===td?H.tg||{}:{};
  const tomorrow=Object.keys(st.mem||{}).filter(id=>{const m=st.mem[id];return m&&IBY[id]&&Math.pow(2,-((Date.now()+864e5-m.t)/864e5)/m.h)<.8}).length;
  const d=document.createElement("div");d.className="overlay";d.innerHTML=`<div class="win stack" style="max-width:560px;width:100%;gap:10px">
   <h2 class="pix" style="font-size:15px">☀️ ¡Listo por hoy!</h2>
   <div>Racha: <b>${H.streak} día${H.streak===1?"":"s"}</b>. That's today's plan done.</div>
   ${said.length?`<div class="stack" style="gap:4px"><div class="small muted">Hoy dijiste · You said today:</div>${said.slice(0,6).map(t=>`<div>«${esc(t)}»</div>`).join("")}</div>`:""}
   ${Object.keys(tg).filter(k=>tg[k]>0).length?`<div class="small">Confianza hoy: ${Object.keys(tg).filter(k=>tg[k]>0).map(k=>esc(FAMN[k]?FAMN[k][1]:k)+" +"+tg[k]).join(" · ")}</div>`:""}
   <div class="small muted">Mañana te esperan ${tomorrow} frases en el Repaso. Stopping here is the plan: your memory does its work overnight. Anything more today is a bonus.</div>
   <div class="row" style="gap:8px"><button class="btn gold" id="dt45a" style="flex:1">Hasta mañana</button><button class="btn" id="dt45b" style="flex:1">Seguir un rato (bonus)</button></div></div>`;
  document.body.appendChild(d);const a=d.querySelector("#dt45a");a.onclick=()=>{d.remove();try{toWorld()}catch(e){}};d.querySelector("#dt45b").onclick=()=>d.remove();try{a.focus()}catch(e){}}
window.HZdoneToday=doneToday45;
window.HZ45ok=true; /* the section ran to the end (checked by tests) */

/* ---------- 46. Ritmo (attention) and Tu entrenador (learner model), 2026-11-30 ----------
   Builds on the learning director (33) and the memory model (st.mem).
   A  Learner model: every battle answer records its skill (comprender, decir, usar), its lesson, how fast it came
      compared with your own usual speed, and which wrong answer you picked. From that it knows your weak lessons,
      the pairs you mix up, and the phrases you know but still have to think about (not automatic yet).
   B  Tu entrenador: a screen that shows what the game learned about you, plus a 10-question "a tu medida" session
      built from it: weak lessons, mix-ups and slow-but-right phrases. Fluency here means right AND automatic.
   C  Ritmo: watches the last answers. Too easy (right and fast) brings the hardest questions forward and opens a
      speed challenge with a fixed XP reward; too hard (misses piling up) brings a sure one forward; rushing (fast
      misses) gets a calm reminder; a long silence gets a check-in. Nothing random, nothing lost. */
if(!st.lm)st.lm={les:{},sk:{},conf:{},rt:{},slow:{},day:{},rush:0};
const LM46=st.lm;
const SK46={comp:"Comprender · understand",decir:"Decir · say it",usar:"Usar · use it right"};
const skill46=q=>{const t=String(q&&q.q||"");if(/«[^»]+»[^?]*mean|significa/i.test(t))return"comp";if(/say it in spanish|how do you say|cómo se dice|:\s*$/i.test(t))return"decir";return"usar"};
const ew46=(o,k,v,a)=>{o[k]=o[k]==null?v:+(o[k]*(1-a)+v*a).toFixed(3)};
let sv46=0;const save46=()=>{clearTimeout(sv46);sv46=setTimeout(()=>{try{save()}catch(e){}},1200)};
const strip46=t=>String(t||"").replace(/<[^>]+>/g,"").trim();

/* A. learn from every answer */
let q46={b:null,i:-1,t:0};
const _rb46=renderBattle;renderBattle=function(){const r=_rb46.apply(this,arguments);try{const b=battle;if(b&&b.phase==="q"&&(q46.b!==b||q46.i!==b.i)){q46={b,i:b.i,t:performance.now()};idle46(b,b.i)}}catch(e){}return r};
function learn46(q,ok,sec,pick){const it=q.it,id=it.id,sk=skill46(q),td=today(),s=Math.max(.4,Math.min(60,sec));
  const K=LM46.sk[sk]||(LM46.sk[sk]={n:0});K.n++;ew46(K,"acc",ok?1:0,.08);const ratio=s/(K.rt||s);if(ok)ew46(K,"rt",s,.1);
  const Ls=LM46.les[it.lid]||(LM46.les[it.lid]={n:0});Ls.n++;ew46(Ls,"acc",ok?1:0,.25);
  if(ok){ew46(LM46.rt,id,ratio,.5);if(LM46.rt[id]>1.35)LM46.slow[id]=1;else delete LM46.slow[id]}
  else{const p=q.opts&&q.opts[pick],c=q.opts&&q.opts.find(o=>o.ok);if(p&&c){const key=id+"\u0001"+strip46(p.t);const o=LM46.conf[key]||(LM46.conf[key]={n:0,id,c:strip46(c.t),p:strip46(p.t)});o.n++;o.d=td;
      const ks=Object.keys(LM46.conf);if(ks.length>80){ks.sort((a,b)=>LM46.conf[a].n-LM46.conf[b].n).slice(0,ks.length-80).forEach(k=>delete LM46.conf[k])}}
    if(s<1.6)LM46.rush=(LM46.rush||0)+1}
  const D=LM46.day[td]||(LM46.day[td]={n:0,ok:0,fast:0});D.n++;if(ok)D.ok++;if(ok&&ratio<.85)D.fast++;
  const ds=Object.keys(LM46.day).sort();if(ds.length>30)ds.slice(0,ds.length-30).forEach(d=>delete LM46.day[d]);
  save46();return{sk,ratio,s}}
const _an46=answer;answer=function(k){const b=battle;let q=null,i0=-1;try{if(b&&b.phase==="q"){q=b.queue[b.i];i0=b.i}}catch(e){}
  const t0=(q46.b===b&&q46.i===i0)?q46.t:null;const r=_an46.apply(this,arguments);
  try{if(q&&q.it&&!q.recall&&b.phase!=="q"&&t0!=null){const ok=b.pick===k&&b.lastOk!=null?!!b.lastOk:!!(q.opts&&q.opts[k]&&q.opts[k].ok);
    const L=learn46(q,ok,(performance.now()-t0)/1000,k);attend46(b,q,ok,L)}}catch(e){console.warn(e)}return r};

/* C. Ritmo: keep the challenge where your attention lives */
const R46={win:[],esc:0,de:0,rushT:0,ch:null};
const P46=q=>{try{return(q&&q.it&&recallP(q.it.id))??.5}catch(e){return .5}};
function bring46(b,pickFn){const n=b.i+1;if(n>=b.queue.length-1)return false;let best=-1,bv=null;for(let j=n;j<b.queue.length;j++){const v=pickFn(b.queue[j]);if(v!=null&&(bv==null||v>bv)){bv=v;best=j}}
  if(best>n){const [x]=b.queue.splice(best,1);b.queue.splice(n,0,x);return true}return false}
function attend46(b,q,ok,L){if(typeof dirOn==="function"&&!dirOn())return;const now=Date.now(),W=R46.win;W.push({ok,ratio:L.ratio,s:L.s});if(W.length>8)W.shift();
  /* speed challenge in progress */
  if(R46.ch){if(now>R46.ch.end){R46.ch=null}else if(ok&&L.s<5){if(++R46.ch.n>=3){R46.ch=null;gainXP(30);try{sfx.rank()}catch(e){}toast("⚡ ¡Reto cumplido! 3 seguidas y rápidas: +30 XP")}}else R46.ch.n=0}
  const last=k=>W.slice(-k);
  /* too easy: six right in a row, faster than your usual */
  const l6=last(6);if(l6.length===6&&l6.every(x=>x.ok)&&(l6.reduce((a,x)=>a+x.ratio,0)/6<.8||l6.reduce((a,x)=>a+x.s,0)/6<3)&&now-R46.esc>90000){R46.esc=now;
    const moved=bring46(b,x=>1-P46(x)+(skill46(x)==="decir"?.3:0));if(!R46.ch)R46.ch={n:0,end:now+120000};
    toast("⚡ Vas volando. "+(moved?"Lo más difícil va primero. ":"")+"Reto: 3 seguidas en menos de 5 s = +30 XP");return}
  /* too hard: three misses in the last five */
  const l5=last(5);if(l5.filter(x=>!x.ok).length>=3&&now-R46.de>60000){R46.de=now;W.length=0;const moved=bring46(b,x=>P46(x));
    toast(moved?"Tranquilo. Ahora una que ya dominas, y seguimos. (Easy one next.)":"Tranquilo. Lee despacio; los errores también enseñan.");return}
  /* rushing: two fast misses */
  const l4=last(4);if(l4.filter(x=>!x.ok&&x.s<1.6).length>=2&&now-R46.rushT>180000){R46.rushT=now;toast("🐢 Más despacio: lee la pregunta completa. Rushing hides what you know.")}}
function idle46(b,i){setTimeout(()=>{try{if(battle===b&&b.active&&b.i===i&&b.phase==="q"&&!b._idle46&&typeof mode!=="undefined"&&mode==="battle"){b._idle46=1;toast("¿Sigues ahí? Sin afán: piénsalo, o Run para un descanso.")}}catch(e){}},45000)}

/* B. Tu entrenador */
function fluency46(){let seen=0,known=0,auto=0;for(const id in (st.mem||{})){if(!IBY[id])continue;seen++;const p=recallP(id);if(p!=null&&p>=.8){known++;const r=LM46.rt[id];if(r!=null&&r<1)auto++}}return{seen,known,auto}}
function weakLes46(n){return Object.entries(LM46.les).filter(([lid,o])=>o.n>=4&&LBY[lid]&&o.acc<.85).sort((a,b)=>a[1].acc-b[1].acc).slice(0,n)}
function confs46(n){return Object.values(LM46.conf).filter(o=>o.n>=2&&IBY[o.id]).sort((a,b)=>b.n-a.n).slice(0,n)}
function slow46(n){return Object.keys(LM46.slow).filter(id=>IBY[id]).sort((a,b)=>(LM46.rt[b]||0)-(LM46.rt[a]||0)).slice(0,n)}
function insights46(){const out=[],sk=LM46.sk,A=k=>sk[k]&&sk[k].n>=10?sk[k].acc:null;
  const c=A("comp"),d=A("decir"),u=A("usar");
  if(c!=null&&d!=null&&c-d>.12)out.push("Entiendes más de lo que dices: «decir» va "+Math.round((c-d)*100)+" puntos detrás. Your sessions now lean toward saying it.");
  if(d!=null&&c!=null&&d-c>.12)out.push("Dices bien, pero al escuchar o leer se te escapan cosas. More stories will help: they're in the Hoy plan.");
  if(u!=null&&u<.7)out.push("Las reglas de uso (ser/estar, tú/usted, tiempos) son tu punto flojo ahora. The mix-ups below show exactly which.");
  if((LM46.rush||0)>=6)out.push("Cuando fallas rápido, casi siempre es por afán. Slowing down a second wins you points.");
  const f=fluency46();if(f.known>=10)out.push("De "+f.known+" frases que ya sabes, "+f.auto+" te salen en automático. Fluency is that second number.");
  if(!out.length)out.push("Sigue jugando: después de unas 30 respuestas te digo qué aprendí de ti. Keep playing; insights appear after about 30 answers.");
  return out}
function coachItems46(){const pick=[],have=new Set(),add=it=>{if(it&&!have.has(it.id)&&(typeof itemOpen!=="function"||itemOpen(it))){have.add(it.id);pick.push(it)}};
  weakLes46(2).forEach(([lid])=>ITEMS.filter(x=>x.lid===lid).sort((a,b)=>(recallP(a.id)??0)-(recallP(b.id)??0)).slice(0,2).forEach(add));
  confs46(3).forEach(o=>add(IBY[o.id]));slow46(3).forEach(id=>add(IBY[id]));
  if(pick.length<10)Object.keys(st.mem||{}).map(id=>IBY[id]).filter(Boolean).sort((a,b)=>(recallP(a.id)??0)-(recallP(b.id)??0)).forEach(it=>{if(pick.length<10)add(it)});
  return pick.slice(0,10)}
function coachRun46(){const items=coachItems46();if(items.length<4){toast("Juega un poco más y armo tu práctica. Play a bit more first.");return}
  startBattle({mode:"train",title:"A tu medida · Made for you",items:shuffle(items),requeue:true,atk:2,safe:true,coach46:true})}
window.HZcoach=()=>openScreen(coachScreen46);
function coachScreen46(){const sk=LM46.sk,f=fluency46(),days=[];for(let i=13;i>=0;i--){const d=addDays(today(),-i);days.push([d,LM46.day[d]])}
  const bar=(v,col)=>`<div class="bar" style="height:8px"><i style="width:${Math.round((v||0)*100)}%;background:${col}"></i></div>`;
  const cf=confs46(4),wl=weakLes46(3),sl=slow46(5);
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🧠 Tu entrenador</h1>${backBtn("Back")}</div>
   <div class="small muted">What the game has learned from your answers. It uses this to pick your practice.</div>
   <div class="win stack" style="gap:6px"><b>Lo que aprendí de ti</b>${insights46().map(t=>`<div>• ${esc(t)}</div>`).join("")}</div>
   <div class="win stack" style="gap:8px"><b>Tus habilidades · Skills</b>${Object.keys(SK46).map(k=>{const o=sk[k];return `<div class="stack" style="gap:3px"><div class="row" style="justify-content:space-between"><span>${SK46[k]}</span><span class="small muted">${o&&o.n>=5?Math.round(o.acc*100)+"% · "+o.rt.toFixed(1)+" s":"aún sin datos"}</span></div>${bar(o&&o.n>=5?o.acc:0,"#4ad991")}</div>`}).join("")}</div>
   <div class="win stack" style="gap:6px"><b>Fluidez · right and automatic</b><div>Sabes <b>${f.known}</b> frases · <b>${f.auto}</b> te salen en automático (de ${f.seen} vistas).</div>
    <div class="row" style="gap:3px;align-items:flex-end;height:46px">${days.map(([d,o])=>`<div title="${d}" style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%"><div style="height:${o&&o.n?Math.round(o.ok/o.n*40):2}px;background:${o&&o.n?"#4ad991":"rgba(255,255,255,.12)"};border-radius:2px"></div><div style="height:${o&&o.n?Math.round(o.fast/o.n*40):0}px;background:#f5c542;border-radius:2px;margin-top:1px"></div></div>`).join("")}</div>
    <div class="small muted">Last 14 days: green = % right, gold = % right and fast for you.</div></div>
   ${cf.length?`<div class="win stack" style="gap:6px"><b>Lo que confundes · Your mix-ups</b>${cf.map(o=>`<div class="stack" style="gap:2px"><div>«${esc(o.p)}» cuando era «${esc(o.c)}» <span class="chip">×${o.n}</span></div><div class="small muted">${esc(strip46(IBY[o.id].why||""))}</div></div>`).join("")}</div>`:""}
   ${wl.length?`<div class="win stack" style="gap:6px"><b>Lecciones flojas · Weak lessons</b>${wl.map(([lid,o])=>`<div class="row" style="justify-content:space-between;gap:8px"><span>${esc(LBY[lid].t)} · ${Math.round(o.acc*100)}%</span><button class="btn sm" data-wl="${esc(lid)}">Practicar</button></div>`).join("")}</div>`:""}
   ${sl.length?`<div class="win stack" style="gap:4px"><b>Casi automáticas · Right, but slow</b><div class="small muted">You get these right but still have to think. Speed comes from seeing them again.</div>${sl.map(id=>`<div class="small">• ${esc(strip46(IBY[id].q))} → ${esc(strip46(IBY[id].a))}</div>`).join("")}</div>`:""}
   <button class="btn gold wide" id="co46">🎯 Práctica a tu medida (10 preguntas)</button></div>`;
  wireBack();document.getElementById("co46").onclick=coachRun46;view.querySelectorAll("[data-wl]").forEach(b=>b.onclick=()=>startTraining(b.dataset.wl));try{document.getElementById("co46").focus()}catch(e){}}
const _ebn46=endButtons;endButtons=function(b,ko){if(b&&b.coach46&&!ko)return `<button class="btn gold wide" id="co46b">🧠 Ver mi entrenador</button><button class="btn wide" data-act="world">Listo · Done</button>`;return _ebn46.apply(this,arguments)};
const _eb46=endBattle;endBattle=function(){const b=battle;const r=_eb46.apply(this,arguments);try{if(b&&b.coach46){const h=view.querySelector("h1");if(h&&!/Knocked/i.test(h.textContent))h.textContent="Práctica a tu medida lista";const c=document.getElementById("co46b");if(c)c.onclick=()=>openScreen(coachScreen46)}}catch(e){}return r};
/* the coach sits in the Hoy box: a bonus row and a link */
const _hb46=hoyBox;hoyBox=function(){let h=_hb46.apply(this,arguments);try{const n=Object.values(LM46.sk).reduce((a,o)=>a+o.n,0);const row=`<div class="row" style="gap:8px;align-items:center;margin-top:2px"><span class="chip" style="min-width:26px;text-align:center">🧠</span><span style="flex:1">${n>=30?"Bonus: práctica a tu medida":"Tu entrenador (learns as you play)"}</span><button class="btn sm" id="hoyK46">${n>=30?"Ver":"Ver"}</button>${n>=30?`<button class="btn sm" id="hoyC46">Practicar</button>`:""}</div>`;
  const k=h.lastIndexOf("</div>");if(k>0)h=h.slice(0,k)+row+h.slice(k)}catch(e){}return h};
const _rm46=renderMenu;renderMenu=function(){const r=_rm46.apply(this,arguments);try{const a=document.getElementById("hoyK46");if(a)a.onclick=()=>openScreen(coachScreen46);const c=document.getElementById("hoyC46");if(c)c.onclick=coachRun46}catch(e){}return r};
window.HZ46ok=true;

/* ---------- 47. Operaciones: rapid fluency, military method, 2026-11-30 ----------
   Built from the military-language-ops skill (evidence grades in its research.md).
   A  Informe (after-action review, grade A): after each battle, your own misses with the reason, then a re-run while the answer is fresh.
   B  Equipo (spacing made visible): three phrases you carry; durability is your recall, Repaso repairs it, using them pays.
   C  Aseguradas (overlearning, grade B): a known phrase locks after two more right answers on later days.
   D  Operación Puente (DLI Bridge lessons, grade B): every 5 rooms cleared opens a review-only op, interleaved.
   E  Oído costeño (many-voice listening, grade A): hear a recorded voice, pick what was said, rotating speakers.
   F  Patrones (DLI Lesson 1 drill): statement, then the yes/no question, then the open question.
   G  Campaña de 30 días: phases from the DLI order and the user's 30-day plan, daily orders, and field ops for real conversations.
   Nothing random is sold or wagered; every drill is chosen, never sprung. Recorded voices only, never the device voice. */
if(!st.ops)st.ops={};const O47=st.ops;
O47.gear=O47.gear||[];O47.lk=O47.lk||{};O47.br=O47.br||0;O47.ear=O47.ear||{v:{},ln:{}};O47.log=O47.log||{};O47.field=O47.field||[];O47.pat=O47.pat||{};
if(!O47.start)O47.start=today();
let sv47=0;const save47=()=>{clearTimeout(sv47);sv47=setTimeout(()=>{try{save()}catch(e){}},800)};
const strip47=t=>String(t==null?"":t).replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim();
const P47=id=>{try{const p=recallP(id);return p==null?null:p}catch(e){return null}};
const open47=it=>it&&(typeof itemOpen!=="function"||itemOpen(it));
function log47(k,n){const td=today(),D=O47.log[td]||(O47.log[td]={});D[k]=(D[k]||0)+(n||1);const ds=Object.keys(O47.log).sort();if(ds.length>45)ds.slice(0,ds.length-45).forEach(d=>delete O47.log[d]);save47()}
const day47=()=>O47.log[today()]||{};
const bar47=(v,col)=>`<div class="bar" style="height:8px"><i style="width:${Math.round(Math.max(0,Math.min(1,v||0))*100)}%;background:${col}"></i></div>`;
const pcol47=p=>p==null?"#888":p>=.8?"#4ad991":p>=.6?"#f5c542":"#ff6b6b";

/* C. Aseguradas: overlearning. Known (recall 80%+) and right again on a later day, twice, locks the phrase. */
const locked47=id=>!!(O47.lk[id]&&O47.lk[id].n>=2);
const _rec47=record;record=function(id,ok){let p0=null;try{if(IBY[id])p0=P47(id)}catch(e){}const r=_rec47.apply(this,arguments);
  try{if(IBY[id]){const td=today(),k=O47.lk[id]||{n:0,d:""};
    if(ok&&p0!=null&&p0>=.8&&k.d!==td){k.n++;k.d=td;O47.lk[id]=k;if(k.n===2){log47("lock");setTimeout(()=>toast("🔒 Asegurada: «"+es47(IBY[id]).slice(0,40)+"». Overlearned, it will fade slower."),400)}}
    else if(!ok&&O47.lk[id]){k.n=Math.max(0,k.n-1);O47.lk[id]=k}
    if(ok&&O47.gear.includes(id)&&typeof battle!=="undefined"&&battle&&battle.active&&!battle._gear47){battle._gear47=1;gainXP(5);setTimeout(()=>toast("🛡️ Usaste tu equipo: +5 XP"),300)}
    save47()}}catch(e){console.warn(e)}return r};

/* A. Informe: log each first attempt, then a debrief on the result screen */
const _an47=answer;answer=function(k){const b=battle;let q=null;try{if(b&&b.phase==="q")q=b.queue[b.i]}catch(e){}
  const r=_an47.apply(this,arguments);
  try{if(q&&q.it&&b&&b.phase!=="q"){const id=q.it.id;b.aar47=b.aar47||{};if(!(id in b.aar47)){const ok=!!b.lastOk,right=(q.opts||[]).find(o=>o.ok);
    b.aar47[id]={ok,sk:typeof skill46==="function"?skill46(q):"usar",q:strip47(q.q),pick:q.recall?(ok?"":"(no salió)"):strip47(q.opts&&q.opts[k]&&q.opts[k].t),right:strip47(right&&right.t),why:strip47(q.why||q.it.why||"")}}}}catch(e){console.warn(e)}return r};
const SKN47={comp:"Comprender",decir:"Decir",usar:"Usar"};
function aarHTML47(b){const L0=Object.entries(b.aar47||{});if(L0.length<3)return"";const ok=L0.filter(([,x])=>x.ok).length,miss=L0.filter(([,x])=>!x.ok);
  const sk={};L0.forEach(([,x])=>{const o=sk[x.sk]||(sk[x.sk]={n:0,ok:0});o.n++;if(x.ok)o.ok++});
  const goal=b.mode==="boss"?"Sostener la conversación: "+b.title:b.lid&&LBY[b.lid]?"Dominar «"+LBY[b.lid].t+"»":b.title;
  const lockT=(day47().lock||0);
  return `<div class="win stack" id="aar47" style="gap:8px;text-align:left"><b>📋 Informe · After-action review</b>
   <div><span class="muted small">Objetivo</span><br>${esc(goal)}</div>
   <div><span class="muted small">Resultado</span><br>${ok} de ${L0.length} a la primera (${Math.round(ok/L0.length*100)}%) ${Object.entries(sk).map(([k,o])=>`<span class="chip ${o.ok===o.n?"good":""}">${SKN47[k]||k} ${o.ok}/${o.n}</span>`).join(" ")}</div>
   ${miss.length?`<div class="stack" style="gap:6px"><span class="muted small">Por qué · what went wrong</span>${miss.slice(0,5).map(([,x])=>`<div class="stack" style="gap:2px;border-left:3px solid #ff6b6b;padding-left:8px"><div>${esc(x.q)}</div>${x.pick?`<div class="small">Elegiste: <s>${esc(x.pick)}</s></div>`:""}<div class="small">Era: <b>${esc(x.right)}</b></div>${x.why?`<div class="small muted">${esc(x.why)}</div>`:""}</div>`).join("")}</div>`:""}
   <div><span class="muted small">Siguiente</span><br>${miss.length?"Estas vuelven en tu Repaso. Repetirlas ahora, con la respuesta fresca, las fija mejor.":"Sin fallos. Next: speed (Ritmo) or an Operación Puente."}${lockT?` · 🔒 ${lockT} aseguradas hoy`:""}</div>
   ${miss.length?`<button class="btn gold wide" id="aarGo47">🔁 Repetir los fallos ahora (${miss.length})</button>`:""}</div>`}
function aarRun47(b){const its=Object.keys(b.aar47||{}).filter(id=>!b.aar47[id].ok).map(id=>IBY[id]).filter(Boolean);if(!its.length)return;log47("aar");
  startBattle({mode:"train",title:"Repaso del informe",items:shuffle(its),requeue:true,atk:2,safe:true,ops47:"aar"})}
function aarInject47(b){try{if(!b||!b.aar47||document.getElementById("aar47"))return;const h=view.querySelector("h1");if(!h)return;const html=aarHTML47(b);if(!html)return;
  const anchor=h.parentElement&&h.parentElement.querySelector("p.muted")||h;anchor.insertAdjacentHTML("afterend",html);const g=document.getElementById("aarGo47");if(g)g.onclick=()=>aarRun47(b)}catch(e){console.warn(e)}}

/* end of battle: debrief, plus the ops modes' own buttons and rewards */
const _ebn47=endButtons;endButtons=function(b,ko){if(b&&b.ops47&&!ko)return `<button class="btn gold wide" id="ops47b">🎖️ Volver a Operaciones</button><button class="btn wide" data-act="world">Listo · Done</button>`;return _ebn47.apply(this,arguments)};
const _eb47=endBattle;endBattle=function(){const b=battle;const r=_eb47.apply(this,arguments);
  try{if(b){if(b.ops47&&st.stars&&"undefined" in st.stars)delete st.stars["undefined"];
      if(b.ops47&&!(st.hp<=0)){const fv=Object.values(b.firstTry||{}),acc=fv.length?fv.filter(Boolean).length/fv.length:0;
        if(b.ops47==="bridge"&&acc>=.7&&b.brN>O47.br){O47.br=b.brN;gainXP(60);log47("bridge");setTimeout(()=>toast("🌉 Operación Puente "+b.brN+" cumplida: +60 XP"),300)}
        if(b.ops47==="gear")log47("repair");
        const h=view.querySelector("h1");if(h&&!/Knocked/i.test(h.textContent))h.textContent=b.ops47==="bridge"?(acc>=.7?"Puente cruzado":"Puente: casi. 70% abre el siguiente"):b.ops47==="gear"?"Equipo reparado":"Fallos repasados"}
      const fix=()=>{aarInject47(b);const c=document.getElementById("ops47b");if(c)c.onclick=()=>openScreen(opsScreen47)};fix();
      if(typeof screen==="function"){const sc=screen;screen=function(){const x=sc.apply(this,arguments);fix();return x}}save47()}}catch(e){console.warn(e)}return r};

/* B. Equipo */
const es47=it=>{const m=String(it.q||"").match(/«([^»]+)»/);return strip47(m&&!/[a-z]{3,} [a-z]{3,}.*mean/i.test(m[1])?m[1]:it.a)};
const wc47=it=>es47(it).split(/s+/).length;
const gearItems47=()=>O47.gear.map(id=>IBY[id]).filter(Boolean);
function gearCands47(){return Object.keys(st.mem||{}).map(id=>IBY[id]).filter(it=>it&&open47(it)&&!O47.gear.includes(it.id)&&es47(it).length<=60&&(P47(it.id)||0)>=.8)
  .sort((a,b)=>(wc47(b)>1?1:0)-(wc47(a)>1?1:0)||(locked47(b.id)?1:0)-(locked47(a.id)?1:0)||(P47(b.id)||0)-(P47(a.id)||0)).slice(0,12)}
function gearAuto47(){if(O47.gear.length)return;gearCands47().slice(0,3).forEach(it=>O47.gear.push(it.id))}
const gearWorst47=()=>{const g=gearItems47();return g.length?Math.min(...g.map(it=>P47(it.id)??0)):null};
function gearRepair47(){const g=gearItems47(),have=new Set(g.map(x=>x.id));const extra=Object.keys(st.mem||{}).map(id=>IBY[id]).filter(it=>it&&open47(it)&&!have.has(it.id)).sort((a,b)=>(P47(a.id)??0)-(P47(b.id)??0)).slice(0,Math.max(0,8-g.length));
  const its=g.concat(extra);if(its.length<3){toast("Aprende unas frases más primero. Learn a few more phrases first.");return}startBattle({mode:"train",title:"Reparar equipo",items:shuffle(its),requeue:true,atk:2,safe:true,ops47:"gear"})}
function gearScreen47(){gearAuto47();const g=gearItems47(),c=gearCands47();
  const row=(it,inSlot)=>{const p=P47(it.id);return `<div class="stack" style="gap:3px"><div class="row" style="justify-content:space-between;gap:8px"><span style="flex:1"><b>${esc(es47(it))}</b><br><span class="small muted">${esc(strip47(it.q)).slice(0,70)}</span></span>${locked47(it.id)?`<span class="chip good">🔒</span>`:""}<button class="btn sm" data-${inSlot?"un":"eq"}47="${esc(it.id)}">${inSlot?"Quitar":"Equipar"}</button></div>${bar47(p,pcol47(p))}<div class="small muted">Durabilidad ${p==null?"?":Math.round(p*100)+"%"}</div></div>`};
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🎒 Tu equipo</h1>${backBtn("Back")}</div>
   <div class="small muted">Three phrases you carry. Durability is how likely you are to remember each one right now, so it wears down with time. Repaso repairs it. Using an equipped phrase right in a battle pays +5 XP.</div>
   <div class="win stack" style="gap:10px"><b>Equipado (${g.length}/3)</b>${g.length?g.map(it=>row(it,true)).join(""):`<div class="muted">Vacío. Equip a phrase you already know below.</div>`}
    ${g.length?`<button class="btn gold wide" id="rep47">🔧 Reparar equipo</button>`:""}</div>
   <div class="win stack" style="gap:10px"><b>Frases que ya sabes</b>${c.length?c.map(it=>row(it,false)).join(""):`<div class="muted">When a phrase reaches 80% recall it shows up here.</div>`}</div>
   <button class="btn wide" id="ops47g">🎖️ Operaciones</button></div>`;
  wireBack();const rp=document.getElementById("rep47");if(rp)rp.onclick=gearRepair47;document.getElementById("ops47g").onclick=()=>openScreen(opsScreen47);
  view.querySelectorAll("[data-eq47]").forEach(x=>x.onclick=()=>{if(O47.gear.length>=3){toast("Quita una primero. Remove one first.");return}O47.gear.push(x.dataset.eq47);save47();gearScreen47()});
  view.querySelectorAll("[data-un47]").forEach(x=>x.onclick=()=>{O47.gear=O47.gear.filter(id=>id!==x.dataset.un47);O47.gearOff=1;save47();gearScreen47()})}

/* D. Operación Puente */
const cleared47=()=>L.filter(l=>(st.stars[l.id]||0)>=1&&ITEMS.some(it=>it.lid===l.id));
const brAvail47=()=>Math.floor(cleared47().length/5)>O47.br;
function bridgeRun47(){const ls=cleared47();if(Math.floor(ls.length/5)<=O47.br){toast("Despeja 5 salas para abrir el próximo Puente. Clear 5 rooms first.");return}
  const n=O47.br+1,per={},out=[];const pool=ITEMS.filter(it=>open47(it)&&ls.some(l=>l.id===it.lid)).sort((a,b)=>(P47(a.id)??.5)-(P47(b.id)??.5));
  for(const it of pool){if(out.length>=12)break;if((per[it.lid]||0)>=2)continue;per[it.lid]=(per[it.lid]||0)+1;out.push(it)}
  startBattle({mode:"train",title:"Operación Puente "+n+" · solo repaso",items:shuffle(out),requeue:true,atk:3,safe:true,ops47:"bridge",brN:n})}

/* drill runner for Oído and Patrones */
function drill47(cfg){const D={i:0,ok:0,res:[]};const R=cfg.rounds;
  const draw=()=>{if(D.i>=R.length)return done();const r=R[D.i];
    view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">${esc(cfg.title)}</h1><span class="chip">${D.i+1}/${R.length}</span></div>
     ${r.pre?`<div class="small muted">${r.pre}</div>`:""}${r.play?`<button class="btn wide" id="pl47">🔊 Escuchar otra vez</button>`:""}
     <div class="win"><b>${r.q}</b></div><div class="stack" style="gap:6px" id="op47">${r.opts.map((o,j)=>`<button class="btn wide" data-o47="${j}" style="text-align:left;text-transform:none">${esc(o.t)}</button>`).join("")}</div>
     <div id="fb47"></div><button class="btn sm" id="qt47">Salir · Quit</button></div>`;
    const pl=()=>{try{playLine(r.play)}catch(e){}};if(r.play){setTimeout(pl,250);document.getElementById("pl47").onclick=pl}
    document.getElementById("qt47").onclick=()=>openScreen(opsScreen47);
    const bs=[...view.querySelectorAll("[data-o47]")];try{bs[0].focus()}catch(e){}
    bs.forEach(x=>x.onclick=()=>{if(D.lock)return;D.lock=1;const j=+x.dataset.o47,ok=!!r.opts[j].ok;if(ok)D.ok++;D.res.push(ok);try{(ok?sfx.ok:sfx.bad)()}catch(e){}
      bs.forEach((y,m)=>{y.disabled=true;if(r.opts[m].ok)y.style.borderColor="#4ad991";else if(m===j)y.style.borderColor="#ff6b6b"});
      try{r.on&&r.on(ok)}catch(e){}
      document.getElementById("fb47").innerHTML=`<div class="win stack" style="gap:4px;border-color:${ok?"#4ad991":"#ff6b6b"}!important"><b>${ok?"¡Eso!":"Casi."}</b>${r.why?`<div class="small">${r.why}</div>`:""}<button class="btn gold wide" id="nx47">Siguiente</button></div>`;
      const nx=document.getElementById("nx47");nx.onclick=()=>{D.lock=0;D.i++;draw()};try{nx.focus()}catch(e){}})};
  const done=()=>{const pct=R.length?D.ok/R.length:0;const xp=pct>=.7?(cfg.xp||20):0;if(xp)gainXP(xp);try{cfg.done&&cfg.done(pct)}catch(e){}save47();
    view.innerHTML=`<div class="stack" style="text-align:center"><h1 class="pix" style="font-size:15px">${esc(cfg.title)}</h1><div style="font-size:22px">${D.ok} / ${R.length}</div>
     <div class="muted">${xp?"+"+xp+" XP. ":"70% earns the XP. "}${cfg.after?cfg.after(pct):""}</div>
     <button class="btn gold wide" id="ag47">Otra ronda</button><button class="btn wide" id="bk47">🎖️ Operaciones</button></div>`;
    document.getElementById("ag47").onclick=cfg.again;document.getElementById("bk47").onclick=()=>openScreen(opsScreen47);try{document.getElementById("ag47").focus()}catch(e){}};
  openScreen(draw)}

/* E. Oído costeño */
const VL47=([["¿Ya comiste, mijo?","rina","lwdhRScZZDhJwqDafsVP"],["¿Quieres un jugo de mango?","rina","lwdhRScZZDhJwqDafsVP"],["¿Te gustó el sancocho?","rina","lwdhRScZZDhJwqDafsVP"],["Mijo, ¿me acompañas al mercado mañana?","rina","lwdhRScZZDhJwqDafsVP"],["¿Dormiste bien, mijo?","rina","lwdhRScZZDhJwqDafsVP"],["¿Me pasas la sal, por favor?","rina","lwdhRScZZDhJwqDafsVP"],["Si quieres, te enseño a hacer arepas de huevo.","rina","lwdhRScZZDhJwqDafsVP"],["¿Qué es lo que más te gusta de Cartagena?","rina","lwdhRScZZDhJwqDafsVP"],["Ojalá que te quedes más tiempo esta vez.","rina","lwdhRScZZDhJwqDafsVP"],["Si no hubieras venido a Cartagena, ¿qué estarías haciendo ahora?","rina","lwdhRScZZDhJwqDafsVP"],["Dicen que el que aprende a cocinar con la suegra ya es de la familia. ¿Te animas?","rina","lwdhRScZZDhJwqDafsVP"],["Mijo, aquí siempre hay un plato para ti.","rina","lwdhRScZZDhJwqDafsVP"],["Ven, te enseño la receta de mi arroz con coco. Pero es secreta, ¿oíste?","rina","lwdhRScZZDhJwqDafsVP"],["¡Ay, mírenlo! Ya habla más que Baye.","rina","lwdhRScZZDhJwqDafsVP"],["Tú ya eres de la casa.","rina","lwdhRScZZDhJwqDafsVP"],["Mijo, hice arroz con coco. ¿Quieres?","rina","lwdhRScZZDhJwqDafsVP"],["Ay, mijo, me hiciste llorar.","rina","lwdhRScZZDhJwqDafsVP"],["¡Se fue la luz! Mijo, ¿me ayudas a buscar las velas?","rina","lwdhRScZZDhJwqDafsVP"],["Creo que están en el cajón de la cocina, al lado de la nevera.","rina","lwdhRScZZDhJwqDafsVP"],["Sin luz y sin aire... ¡vamos a la terraza a echar cuentos!","rina","lwdhRScZZDhJwqDafsVP"],["¿Qué más, mijo? ¿Cómo va el español?","baye","XcXHoiygRdQvgfZ3z16a"],["¿Quieres una cerveza bien fría?","baye","XcXHoiygRdQvgfZ3z16a"],["¿Vemos el partido de la Selección esta noche?","baye","XcXHoiygRdQvgfZ3z16a"],["¿Sabes jugar dominó?","baye","XcXHoiygRdQvgfZ3z16a"],["¿Cómo te fue hoy?","baye","XcXHoiygRdQvgfZ3z16a"],["¿Quién ganó el partido?","baye","XcXHoiygRdQvgfZ3z16a"],["Cuando yo era joven, Cartagena era muy diferente.","baye","XcXHoiygRdQvgfZ3z16a"],["¿Te gusta el vallenato?","baye","XcXHoiygRdQvgfZ3z16a"],["Si necesitas algo, me dices, ¿listo?","baye","XcXHoiygRdQvgfZ3z16a"],["¿Qué es lo que más te ha costado del español?","baye","XcXHoiygRdQvgfZ3z16a"],["Cuando quieras te llevo a pescar a Bocachica, ¿te provoca?","baye","XcXHoiygRdQvgfZ3z16a"],["Bienvenido. Siéntate, que el dominó no se juega solo.","baye","XcXHoiygRdQvgfZ3z16a"],["Oye, tu español va mejorando. Se nota el esfuerzo.","baye","XcXHoiygRdQvgfZ3z16a"],["Con ese acento, te van a confundir con un costeño... ¡o con un gringo perdido!","baye","XcXHoiygRdQvgfZ3z16a"],["Para mí, ya eres como un hijo.","baye","XcXHoiygRdQvgfZ3z16a"],["¿Viste el partido anoche? ¡Qué golazo!","baye","XcXHoiygRdQvgfZ3z16a"],["¡Erda, qué discurso! ¡Salud!","baye","XcXHoiygRdQvgfZ3z16a"],["Yo digo que el turismo ha sido lo mejor que le ha pasado a Cartagena. ¿Tú qué piensas?","baye","XcXHoiygRdQvgfZ3z16a"],["Pero sin turistas, ¿de qué vivirían muchas familias?","baye","XcXHoiygRdQvgfZ3z16a"],["Mira, al fin y al cabo, los dos queremos lo mejor para la ciudad.","baye","XcXHoiygRdQvgfZ3z16a"],["¿Qué más, cuñao? ¿Todo bien?","fredo","MFczlrjgpEos5t8Rwlto"],["¡Oye, cuñao! ¿Jugamos fútbol?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Ya aprendiste a bailar champeta?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Qué hiciste el fin de semana?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Vamos a la playa el sábado?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Cuál es tu comida colombiana favorita?","fredo","MFczlrjgpEos5t8Rwlto"],["Ayer te vi bailando. ¡No lo haces tan mal!","fredo","MFczlrjgpEos5t8Rwlto"],["¿Qué música escuchas en tu país?","fredo","MFczlrjgpEos5t8Rwlto"],["Oye, ¿y tú sí sabes cocinar o solo comes?","fredo","MFczlrjgpEos5t8Rwlto"],["Si pudieras vivir en cualquier barrio de Cartagena, ¿cuál escogerías?","fredo","MFczlrjgpEos5t8Rwlto"],["Erda, cuñao, ya hablas más costeño que yo. ¿Quién te enseñó?","fredo","MFczlrjgpEos5t8Rwlto"],["¡Quiubo, cuñao! Bienvenido al combo.","fredo","MFczlrjgpEos5t8Rwlto"],["Te reservé un puesto en el equipo del barrio.","fredo","MFczlrjgpEos5t8Rwlto"],["¿Y qué, todavía estás «embarazado»?","fredo","MFczlrjgpEos5t8Rwlto"],["Tú eres mi hermano, mi llave.","fredo","MFczlrjgpEos5t8Rwlto"],["Oye, cuñao, ¿jugamos fútbol mañana en la tarde?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Y qué, ya no estás «embarazado»?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Qué más, cuñado? ¿Vamos por una cerveza?","tari","LAVrBh3I6l6Gchfdid84"],["¿Trabajas o estudias?","tari","LAVrBh3I6l6Gchfdid84"],["¿Qué hiciste anoche?","tari","LAVrBh3I6l6Gchfdid84"],["¿Me ayudas con mi inglés para una entrevista?","tari","LAVrBh3I6l6Gchfdid84"],["¿Viste el partido del Junior?","tari","LAVrBh3I6l6Gchfdid84"],["¿Cuál es tu comida favorita de aquí?","tari","LAVrBh3I6l6Gchfdid84"],["¿Es verdad que en tu país hace frío?","tari","LAVrBh3I6l6Gchfdid84"],["¿Me acompañas al gimnasio mañana?","tari","LAVrBh3I6l6Gchfdid84"],["Si me sale la beca, quiero hacer una maestría afuera.","tari","LAVrBh3I6l6Gchfdid84"],["¿Me ayudarías a revisar mi hoja de vida en inglés?","tari","LAVrBh3I6l6Gchfdid84"],["¿Por qué te gusta tanto Cartagena?","tari","LAVrBh3I6l6Gchfdid84"],["Oye, cuñado, tu español ya suena costeño. ¡Bacano!","tari","LAVrBh3I6l6Gchfdid84"],["Tu acento todavía es chistoso, pero ya te entiendo todo.","tari","LAVrBh3I6l6Gchfdid84"],["Cuida mucho a mi hermana, ¿oíste? Eres un buen tipo.","tari","LAVrBh3I6l6Gchfdid84"],["¡Salud, cuñado! Eso merece otra ronda.","tari","LAVrBh3I6l6Gchfdid84"],["¿Cómo amaneciste, mijo?","tachi","aYQAm4rWuigkeuRA5i92"],["¿Quieres café, mijo?","tachi","aYQAm4rWuigkeuRA5i92"],["¿Vienes el domingo al almuerzo?","tachi","aYQAm4rWuigkeuRA5i92"],["Te traje unas cocadas. ¿Te gustan?","tachi","aYQAm4rWuigkeuRA5i92"],["¿Ya conociste la iglesia de San Pedro Claver?","tachi","aYQAm4rWuigkeuRA5i92"],["¿Cómo está tu familia?","tachi","aYQAm4rWuigkeuRA5i92"],["Cuando era joven, bailaba toda la noche.","tachi","aYQAm4rWuigkeuRA5i92"],["Ven el domingo y te preparo un sancocho.","tachi","aYQAm4rWuigkeuRA5i92"],["Que Dios te bendiga y te cuide, mijo.","tachi","aYQAm4rWuigkeuRA5i92"],["Ojalá que vengas para las fiestas de noviembre.","tachi","aYQAm4rWuigkeuRA5i92"],["Mijo, ya hablas como uno de los nuestros. ¿Qué te falta?","tachi","aYQAm4rWuigkeuRA5i92"],["Mucho gusto, mijo. Que Dios te bendiga.","tachi","aYQAm4rWuigkeuRA5i92"],["Tienes que venir a mi casa. Hago un mote de queso que te mueres.","tachi","aYQAm4rWuigkeuRA5i92"],["Ajá, ¿y ya aprendiste a bailar? Porque en esta familia el que no baila, no come.","tachi","aYQAm4rWuigkeuRA5i92"],["Tú ya eres de la familia, mijo. Aquí te queremos.","tachi","aYQAm4rWuigkeuRA5i92"],["¡Aló, mijo! ¿Vienes el domingo al almuerzo?","tachi","aYQAm4rWuigkeuRA5i92"],["¡Mijo, vente que hay fiesta en la cuadra! ¿Bailas?","tachi","aYQAm4rWuigkeuRA5i92"],["¡Ese es de los nuestros!","tachi","aYQAm4rWuigkeuRA5i92"],["Estoy muy orgullosa de ti.","claudia","heUagVbSyc7SphaYWFT3"],["Bueno, ¿alguien tiene una propuesta sobre el ruido?","claudia","heUagVbSyc7SphaYWFT3"],["Pero al del tercer piso no le va a gustar.","claudia","heUagVbSyc7SphaYWFT3"],["Me parece bien. ¿Votamos?","claudia","heUagVbSyc7SphaYWFT3"],["¡A la orden, mi amor! ¿Qué va a llevar?","mechi","dryRqjCZ4tHBu41j2zXc"],["A tres mil el kilo, fresquecito.","mechi","dryRqjCZ4tHBu41j2zXc"],["Ay, usted sí sabe. Listo, se lo dejo así. ¿Algo más?","mechi","dryRqjCZ4tHBu41j2zXc"],["¡Erda, mi llave! Usted me dijo Manga, y esto es Crespo. ¿Ahora qué?","taxi","SsO7anq9lnFq4QW8bfch"],["Hmm. Con este trancón nos demoramos media hora.","taxi","SsO7anq9lnFq4QW8bfch"],["Ah, pues bien, gracias por preguntar. Ya casi llegamos.","taxi","SsO7anq9lnFq4QW8bfch"],["Buenas tardes. Cuénteme, ¿qué le pasa?","doc","Y11rBAl8on4Ba9ZpY3DY"],["¿Ha tomado algún medicamento?","doc","Y11rBAl8on4Ba9ZpY3DY"],["Le voy a mandar unos exámenes. Si mañana sigue igual, vuelva.","doc","Y11rBAl8on4Ba9ZpY3DY"],["Aló, buenas. ¿En qué le puedo servir?","santi","LBlBnlBeVRIAjOTOgMk7"],["Ah, sí, es que el técnico está muy ocupado.","santi","LBlBnlBeVRIAjOTOgMk7"],["Listo, le confirmo el jueves en la mañana.","santi","LBlBnlBeVRIAjOTOgMk7"],["Amor, el domingo vamos a la Qurbono con mi mamá. ¿Vienes?","emily","Y11rBAl8on4Ba9ZpY3DY"],["Este año tu Pascua y la de mi familia caen en fechas distintas.","emily","Y11rBAl8on4Ba9ZpY3DY"],["Oye, ¿tú también estás en la Fuerza Aérea?","tari","LAVrBh3I6l6Gchfdid84"],["Si me sale la certificación, me mandan a un curso de ciberseguridad.","tari","LAVrBh3I6l6Gchfdid84"],["Trabajo en ciberseguridad, cuñado. Si algún día te hackean, me llamas.","tari","LAVrBh3I6l6Gchfdid84"],["¡Hola, mi amor! ¿Cómo estás?","emily","Y11rBAl8on4Ba9ZpY3DY"],["¡Muy bien! Ya suenas como un costeño.","emily","Y11rBAl8on4Ba9ZpY3DY"],["¡Qué bueno! Y pregúntame a mí también: ¿y tú?","emily","Y11rBAl8on4Ba9ZpY3DY"],["Te pregunté cómo estás. Dime: bien, ¿y tú?","emily","Y11rBAl8on4Ba9ZpY3DY"],["Ya casi volamos a Cartagena. ¿Estás listo?","emily","Y11rBAl8on4Ba9ZpY3DY"],["¡Así me gusta!","emily","Y11rBAl8on4Ba9ZpY3DY"],["Tranquilo, mi familia te va a querer. Vamos a practicar juntos.","emily","Y11rBAl8on4Ba9ZpY3DY"],["Mi familia habla español. ¿Empezamos?","emily","Y11rBAl8on4Ba9ZpY3DY"],["¡Bienvenido! Tú debes ser el novio de Emily.","rina","lwdhRScZZDhJwqDafsVP"],["¿Cómo estás? ¿Cansado del viaje?","rina","lwdhRScZZDhJwqDafsVP"],["¿Y de dónde eres?","rina","lwdhRScZZDhJwqDafsVP"],["¿Quieres un tinto o un jugo?","rina","lwdhRScZZDhJwqDafsVP"],["Bueno, mijo, siéntate. Esta es tu casa.","rina","lwdhRScZZDhJwqDafsVP"],["¿Qué van a hacer ustedes mañana?","rina","lwdhRScZZDhJwqDafsVP"],["¿Y cuándo volverán a Cartagena?","rina","lwdhRScZZDhJwqDafsVP"],["Si pudieras, ¿vivirías en Cartagena?","rina","lwdhRScZZDhJwqDafsVP"],["¿Me ayudarías a cocinar el domingo?","rina","lwdhRScZZDhJwqDafsVP"],["¿Qué harás cuando llegues a tu casa?","rina","lwdhRScZZDhJwqDafsVP"],["¿Ya conoces a todos los hermanos de Emily?","rina","lwdhRScZZDhJwqDafsVP"],["Tari es el mayor. ¿Cuántos años crees que tiene?","rina","lwdhRScZZDhJwqDafsVP"],["¿Y quién en la familia cocina más rico?","rina","lwdhRScZZDhJwqDafsVP"],["La fiesta es el sábado a las siete. ¿Vienes?","rina","lwdhRScZZDhJwqDafsVP"],["Bienvenido a la familia, mijo.","rina","lwdhRScZZDhJwqDafsVP"],["¡Hola, mijo! ¿Cómo estás hoy?","tachi","aYQAm4rWuigkeuRA5i92"],["Emily dice que eres muy simpático. ¿Cómo eres tú?","tachi","aYQAm4rWuigkeuRA5i92"],["¿Y dónde está Emily?","tachi","aYQAm4rWuigkeuRA5i92"],["¿Hay una tienda cerca de aquí?","tachi","aYQAm4rWuigkeuRA5i92"],["¿Tú eres de aquí o estás de visita?","tachi","aYQAm4rWuigkeuRA5i92"],["¿Para quién es ese regalo?","tachi","aYQAm4rWuigkeuRA5i92"],["¿Ya se lo diste?","tachi","aYQAm4rWuigkeuRA5i92"],["¿Cuánto pagaste por él?","tachi","aYQAm4rWuigkeuRA5i92"],["¿Y las flores? ¿Las compraste tú?","tachi","aYQAm4rWuigkeuRA5i92"],["Gracias por todo, mijo. Eres un amor.","tachi","aYQAm4rWuigkeuRA5i92"],["El domingo vamos a misa. ¿Quieres venir con nosotros?","tachi","aYQAm4rWuigkeuRA5i92"],["¿Tú también vas a la iglesia en tu país?","tachi","aYQAm4rWuigkeuRA5i92"],["Antes de comer damos gracias. ¿Quieres hacer la oración?","tachi","aYQAm4rWuigkeuRA5i92"],["Que Dios te bendiga, mijo.","tachi","aYQAm4rWuigkeuRA5i92"],["¿Qué significa la fe para ti?","tachi","aYQAm4rWuigkeuRA5i92"],["¿Te gusta la comida de aquí?","tari","LAVrBh3I6l6Gchfdid84"],["¿Y te gustan las arepas de huevo?","tari","LAVrBh3I6l6Gchfdid84"],["A mí me gusta la champeta. ¿Qué música te gusta a ti?","tari","LAVrBh3I6l6Gchfdid84"],["Mi hermana Emily es muy linda, ¿no?","tari","LAVrBh3I6l6Gchfdid84"],["¿Y qué no te gusta de Cartagena?","tari","LAVrBh3I6l6Gchfdid84"],["Cuñado, ¿qué haces exactamente en la Fuerza Aérea?","tari","LAVrBh3I6l6Gchfdid84"],["¿Y a qué hora empiezas tu turno?","tari","LAVrBh3I6l6Gchfdid84"],["Si se cae la red, ¿qué haces primero?","tari","LAVrBh3I6l6Gchfdid84"],["¿Te gusta tu trabajo?","tari","LAVrBh3I6l6Gchfdid84"],["Si algún día necesito ayuda con una entrevista, ¿me ayudas?","tari","LAVrBh3I6l6Gchfdid84"],["Cuéntame, ¿cómo conociste a mi hermana?","tari","LAVrBh3I6l6Gchfdid84"],["¿Y cómo era la fiesta?","tari","LAVrBh3I6l6Gchfdid84"],["¿Qué hacía Emily cuando la viste?","tari","LAVrBh3I6l6Gchfdid84"],["¿Y qué le dijiste?","tari","LAVrBh3I6l6Gchfdid84"],["¿Y ella qué hizo?","tari","LAVrBh3I6l6Gchfdid84"],["¿Qué hiciste ayer, amor?","emily","Y11rBAl8on4Ba9ZpY3DY"],["¿Comiste algo rico?","emily","Y11rBAl8on4Ba9ZpY3DY"],["¿Hablaste con tu mamá?","emily","Y11rBAl8on4Ba9ZpY3DY"],["¿Y a qué hora te dormiste?","emily","Y11rBAl8on4Ba9ZpY3DY"],["¿Viste el mensaje que te mandé?","emily","Y11rBAl8on4Ba9ZpY3DY"],["Quiero que mi familia te conozca bien. ¿Qué esperas tú?","emily","Y11rBAl8on4Ba9ZpY3DY"],["Mi papá quiere que vayas a pescar con él.","emily","Y11rBAl8on4Ba9ZpY3DY"],["¿Qué me recomiendas para la cena?","emily","Y11rBAl8on4Ba9ZpY3DY"],["No creo que Fredo llegue a tiempo.","emily","Y11rBAl8on4Ba9ZpY3DY"],["Cuando lleguemos a Cartagena, ¿qué quieres hacer primero?","emily","Y11rBAl8on4Ba9ZpY3DY"],["Cuéntame tu día, pero con detalles.","emily","Y11rBAl8on4Ba9ZpY3DY"],["¿Y por qué fuiste a correr tan tarde?","emily","Y11rBAl8on4Ba9ZpY3DY"],["¿Qué piensas de vivir aquí un tiempo?","emily","Y11rBAl8on4Ba9ZpY3DY"],["¿Entonces qué hacemos?","emily","Y11rBAl8on4Ba9ZpY3DY"],["Me encanta hablar contigo en español.","emily","Y11rBAl8on4Ba9ZpY3DY"],["Cuando eras niño, ¿dónde vivías?","baye","XcXHoiygRdQvgfZ3z16a"],["¿Qué hacías los fines de semana?","baye","XcXHoiygRdQvgfZ3z16a"],["¿Y tu papá trabajaba mucho?","baye","XcXHoiygRdQvgfZ3z16a"],["Yo de joven era muy tímido. ¿Tú también?","baye","XcXHoiygRdQvgfZ3z16a"],["¿Qué comida te gustaba de niño?","baye","XcXHoiygRdQvgfZ3z16a"],["Oye, ¿a qué hora te levantas?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Y qué haces en el trabajo?","fredo","MFczlrjgpEos5t8Rwlto"],["Yo juego fútbol los sábados. ¿Tú juegas?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Qué comes en el desayuno?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Vienes al partido conmigo el domingo?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Qué más, mi llave?","fredo","MFczlrjgpEos5t8Rwlto"],["La fiesta de anoche estuvo bacana, ¿cierto?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Me prestas tu cargador? Porfa.","fredo","MFczlrjgpEos5t8Rwlto"],["Uy, se fue la luz. ¡Qué vaina!","fredo","MFczlrjgpEos5t8Rwlto"],["Ya hablas como un costeño, ¿oíste?","fredo","MFczlrjgpEos5t8Rwlto"],["Emily dice que haces música. ¿Qué tipo de música haces?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Cuánto tiempo llevas haciendo música?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Me enseñas a grabar una canción?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Qué sientes cuando cantas?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Tocamos algo juntos esta noche?","fredo","MFczlrjgpEos5t8Rwlto"],["¿Y qué comieron?","","Y4HwpMNrBWN5dFKi5Lw8"],["¿Le gustó el viaje?","","Y4HwpMNrBWN5dFKi5Lw8"],["¡Bienvenido a la Divina Liturgia!","","Y4HwpMNrBWN5dFKi5Lw8"],["¿Quiere quedarse para el café?","","Y4HwpMNrBWN5dFKi5Lw8"],["Emily me contó que ustedes se van a casar.","","Y4HwpMNrBWN5dFKi5Lw8"],["El Señor esté con ustedes.","","Y4HwpMNrBWN5dFKi5Lw8"],["Palabra del Señor.","","Y4HwpMNrBWN5dFKi5Lw8"],["El Cuerpo de Cristo.","","Y4HwpMNrBWN5dFKi5Lw8"],["Pueden ir en paz.","","Y4HwpMNrBWN5dFKi5Lw8"],["¡Bienvenido! ¿Usted es el novio de Emily?","","Y4HwpMNrBWN5dFKi5Lw8"],["Buenas tardes, hijo. ¿En qué le puedo servir?","","Y4HwpMNrBWN5dFKi5Lw8"],["Con mucho gusto. Usted no es de aquí, ¿cierto?","","Y4HwpMNrBWN5dFKi5Lw8"],["Bienvenido. San Pedro Claver sirvió aquí a los esclavizados durante cuarenta años.","","Y4HwpMNrBWN5dFKi5Lw8"],["¡Quiubo, mi llave! ¿Todo bien o qué?","","MFczlrjgpEos5t8Rwlto"],["Mañana hay partido del Real Cartagena. ¿Vamos?","","MFczlrjgpEos5t8Rwlto"],["Uy, qué pena, se me olvidó la plata.","","MFczlrjgpEos5t8Rwlto"],["¿Listo para grabar?","","MFczlrjgpEos5t8Rwlto"],["Repita el coro una vez más, pero más suave.","","MFczlrjgpEos5t8Rwlto"],["¿Qué le parece la mezcla?","","MFczlrjgpEos5t8Rwlto"],["¿Y qué tal le parece Cartagena?","","MFczlrjgpEos5t8Rwlto"],["Ajá, mi llave, ¿mañana vamo' pa' Bocagrande y depué' pa' donde lo' pelao', o qué?","","MFczlrjgpEos5t8Rwlto"],["¡Eche! Que si mañana vamos pa' la playa con los pelaos.","","MFczlrjgpEos5t8Rwlto"],["Los pelaos son los muchachos, los amigos. ¿Sí me entiendes?","","MFczlrjgpEos5t8Rwlto"],["¿Cómo así que no conoces el Castillo de San Felipe?","","MFczlrjgpEos5t8Rwlto"],["Ey, ¿después jugamos dominó con mi papá?","","MFczlrjgpEos5t8Rwlto"],["Oye, ¿por qué te persignas al revés?","","MFczlrjgpEos5t8Rwlto"],["¡Ey, mi llave! Esta noche hay música aquí en la plaza. ¿Te vienes?","","MFczlrjgpEos5t8Rwlto"],["Como a las nueve, pero aquí todo empieza tarde, ajá.","","MFczlrjgpEos5t8Rwlto"],["Hoy rezamos la novena en la casa de Tía Tachi. Después hay natilla y buñuelos.","","MFczlrjgpEos5t8Rwlto"],["Lleva las maracas. ¡Cantamos villancicos después de rezar!","","MFczlrjgpEos5t8Rwlto"],["Necesito que firme aquí, por favor.","","heUagVbSyc7SphaYWFT3"],["Espero que todo salga bien con el matrimonio.","","heUagVbSyc7SphaYWFT3"],["Es importante que traiga la cédula la próxima vez.","","heUagVbSyc7SphaYWFT3"],["Buenas tardes. ¿Cuál es el motivo de su viaje?","","heUagVbSyc7SphaYWFT3"],["¿Cuánto tiempo se va a quedar?","","heUagVbSyc7SphaYWFT3"],["¿Y dónde se va a hospedar?","","heUagVbSyc7SphaYWFT3"],["¿Qué le pasa? ¿Qué le duele?","","Y11rBAl8on4Ba9ZpY3DY"],["¿Tiene fiebre?","","Y11rBAl8on4Ba9ZpY3DY"],["Tómese esta pastilla cada ocho horas.","","Y11rBAl8on4Ba9ZpY3DY"],["Palabra de Dios.","","Y11rBAl8on4Ba9ZpY3DY"],["Amor, el domingo vamos a la Qurbono con mis papás. ¿Vienes?","","Y11rBAl8on4Ba9ZpY3DY"],["Habibi, mi abuela decía que la mesa une a la familia.","","Y11rBAl8on4Ba9ZpY3DY"],["Este año tu Pascua y la de mis papás caen en fechas distintas.","","Y11rBAl8on4Ba9ZpY3DY"],["Amor, ¿me ayudas a explicarle a mi mamá qué es ser catecúmena?","","Y11rBAl8on4Ba9ZpY3DY"],["Esta catedral se empezó a construir en el siglo dieciséis. ¿Quiere saber algo más?","","Y11rBAl8on4Ba9ZpY3DY"],["A las diez. Y después, el café de la esquina es buenísimo.","","Y11rBAl8on4Ba9ZpY3DY"],["Aquí están los restos de San Pedro Claver, bajo el altar.","","Y11rBAl8on4Ba9ZpY3DY"],["Claro que sí. Pase con calma, que aquí nadie tiene prisa.","","Y11rBAl8on4Ba9ZpY3DY"],["El nueve de septiembre celebramos a San Pedro Claver, el santo de Cartagena.","","Y11rBAl8on4Ba9ZpY3DY"],["Recibía a los esclavizados en el puerto y los cuidaba.","","Y11rBAl8on4Ba9ZpY3DY"],["¿Para dónde lo llevo, mi amigo?","","SsO7anq9lnFq4QW8bfch"],["¿Primera vez en Cartagena?","","SsO7anq9lnFq4QW8bfch"],["Ya llegamos. Son veinte mil pesos.","","SsO7anq9lnFq4QW8bfch"],["Buenas tardes. ¿Ya saben qué van a pedir?","","SsO7anq9lnFq4QW8bfch"],["¿Y para tomar?","","SsO7anq9lnFq4QW8bfch"],["¿Todo bien con la comida?","","SsO7anq9lnFq4QW8bfch"],["¿Desea incluir el servicio voluntario?","","SsO7anq9lnFq4QW8bfch"],["¡Islas, islas! ¿Pa' las Islas del Rosario, mi llave?","","SsO7anq9lnFq4QW8bfch"],["Sale a las nueve del Muelle de la Bodeguita. Son ochenta mil, ida y vuelta.","","SsO7anq9lnFq4QW8bfch"],["Sí, almuerzo típico: pescado frito, arroz con coco y patacón.","","SsO7anq9lnFq4QW8bfch"],["Mijo, ¿y cuál es la diferencia entre ustedes los ortodoxos y nosotros?","","SsO7anq9lnFq4QW8bfch"],["Buenas, ¿mesa para cuántos?","","SsO7anq9lnFq4QW8bfch"],["¿Y qué les provoca?","","SsO7anq9lnFq4QW8bfch"],["¡Arepa de huevo calientica! ¿Cuántas le doy?","","SsO7anq9lnFq4QW8bfch"],["Ocho mil las dos. ¿Le pongo ají?","","SsO7anq9lnFq4QW8bfch"],["¡Tinto, tinto! ¿Le sirvo uno?","","SsO7anq9lnFq4QW8bfch"],["¿Pa' dónde vas, mi llave? Te llevo.","","SsO7anq9lnFq4QW8bfch"],["¡Agua de coco fría! ¿Le abro uno?","","SsO7anq9lnFq4QW8bfch"],["Este mural es de una palenquera. ¿Te gusta?","","SsO7anq9lnFq4QW8bfch"],["Hoy salió buena la pesca: pargo y mojarra.","","SsO7anq9lnFq4QW8bfch"],["Sombrero vueltiao, original de Tuchín. ¿Se lo mide?","","SsO7anq9lnFq4QW8bfch"],["¡Eche! ¿Tú bailas champeta o qué?","","SsO7anq9lnFq4QW8bfch"],["¡Quien lo vive es quien lo goza! ¿Vamos pa'l Carnaval de Barranquilla?","","SsO7anq9lnFq4QW8bfch"],["Llévate ropa vieja. ¡Te van a echar maicena!","","SsO7anq9lnFq4QW8bfch"],["Mañana sacamos a la Virgen del Carmen en lancha por la bahía.","","SsO7anq9lnFq4QW8bfch"],["Claro. Salimos a las seis de la mañana, no llegues tarde.","","SsO7anq9lnFq4QW8bfch"],["¡Por fin lo conocemos! Emily nos ha contado todo.","","lwdhRScZZDhJwqDafsVP"],["¿Y entonces, cuándo es la boda?","","lwdhRScZZDhJwqDafsVP"],["¡Ay, por fin lo conozco! Venga, mijo, deme un abrazo.","","lwdhRScZZDhJwqDafsVP"],["¿Y usted a qué se dedica?","","lwdhRScZZDhJwqDafsVP"],["¿Le sirvo más arroz?","","lwdhRScZZDhJwqDafsVP"],["Bueno, mijo, ya está en su casa.","","lwdhRScZZDhJwqDafsVP"],["La paz sea contigo.","","lwdhRScZZDhJwqDafsVP"],["¿Aló? ¿Hablo con el novio de Emily?","","lwdhRScZZDhJwqDafsVP"],["Bien, gracias a Dios. Mijo, se está cortando la llamada.","","lwdhRScZZDhJwqDafsVP"],["Sí, ya. Le cuento: el domingo hacemos sancocho y queremos que vengan.","","lwdhRScZZDhJwqDafsVP"],["A la una. ¿Me hace un favor? Dígale a Emily que me llame.","","lwdhRScZZDhJwqDafsVP"],["Bueno, mijo, chao pues, que esté bien.","","lwdhRScZZDhJwqDafsVP"],["Tres mil cada uno, mi vida.","","lwdhRScZZDhJwqDafsVP"],["Bueno, a usted se los dejo en doce mil los cinco.","","lwdhRScZZDhJwqDafsVP"],["¡Ay, mijo, bienvenido! Siéntate, estás en tu casa.","","lwdhRScZZDhJwqDafsVP"],["¡Ajá! ¿Y tú no tienes calor con esa camisa?","","lwdhRScZZDhJwqDafsVP"],["Escucha, mijo: ahora cantan el Trisagio en siríaco, «Qadishat Aloho».","","lwdhRScZZDhJwqDafsVP"],["Mijo, ¿nos bendices la mesa?","","lwdhRScZZDhJwqDafsVP"],["Prueba el quibbe, que es receta de mi abuela libanesa.","","lwdhRScZZDhJwqDafsVP"],["¡Al-Masih qam! Así decimos en el Líbano. ¿Cómo lo dicen ustedes?","","lwdhRScZZDhJwqDafsVP"],["Emily dice que ustedes hablan mucho de la theosis. ¿Qué es eso?","","lwdhRScZZDhJwqDafsVP"],["Estas bóvedas eran depósitos y hoy son tiendas de artesanías. ¿Busca algo?","","lwdhRScZZDhJwqDafsVP"],["Esta mochila wayuu está tejida a mano. Cuesta ciento veinte mil.","","lwdhRScZZDhJwqDafsVP"],["¿Me compra una fruta, mi vida? Están dulcecitas.","","lwdhRScZZDhJwqDafsVP"],["¡Ay, tú eres el novio de Emily! ¿Cómo está la familia?","","lwdhRScZZDhJwqDafsVP"],["¡Llegaron las fiestas de noviembre! ¿Vas a ver el desfile?","","lwdhRScZZDhJwqDafsVP"],["Ponte algo con los colores de Cartagena: rojo, amarillo y verde.","","lwdhRScZZDhJwqDafsVP"],["Esta noche prendemos las velitas. ¿Nos acompañas?","","lwdhRScZZDhJwqDafsVP"],["En el andén, en fila, frente a la casa.","","lwdhRScZZDhJwqDafsVP"],["¡Un brindis por los novios!","","XcXHoiygRdQvgfZ3z16a"],["Mijo, ¿te gusta la posta negra?","","XcXHoiygRdQvgfZ3z16a"],["¿Vas a comulgar, mijo?","","XcXHoiygRdQvgfZ3z16a"],["Bueno, aquí lo importante es que todos rezamos al mismo Dios.","","XcXHoiygRdQvgfZ3z16a"],["Bienvenido a la Ciudad Amurallada. ¿Le puedo ayudar en algo?","","XcXHoiygRdQvgfZ3z16a"],["Siga derecho tres cuadras y luego a la izquierda.","","XcXHoiygRdQvgfZ3z16a"],["El castillo lo construyeron los españoles para defender la ciudad de los piratas.","","XcXHoiygRdQvgfZ3z16a"],["Lo empezaron hace casi quinientos años. ¿Quiere entrar a los túneles?","","XcXHoiygRdQvgfZ3z16a"],["Desde aquí se ve toda la ciudad. ¿Es su primera vez en La Popa?","","XcXHoiygRdQvgfZ3z16a"],["Que Dios lo bendiga en su viaje.","","XcXHoiygRdQvgfZ3z16a"],["¿Un tour por la ciudad amurallada? Le explico toda la historia.","","XcXHoiygRdQvgfZ3z16a"],["¡Feliz Navidad, mijo! ¿Cómo la pasaste?","","XcXHoiygRdQvgfZ3z16a"],["En Año Nuevo comemos doce uvas, una por cada deseo.","","XcXHoiygRdQvgfZ3z16a"],["En la Qurbono rezamos algunas partes en siríaco, muy cerca de la lengua de Jesús.","","qqab7XtemzUr6wYwGSrQ"],["Respetamos tu camino ortodoxo. En esta casa siempre eres bienvenido.","","qqab7XtemzUr6wYwGSrQ"],["Esta semana es Semana Santa. El domingo celebramos la Resurrección.","","qqab7XtemzUr6wYwGSrQ"],["Claro que sí. Aquí siempre eres bienvenido.","","qqab7XtemzUr6wYwGSrQ"],["¡Gloria a Dios! Bienvenido a San Jorge. ¿Habla español, hermano?","","BkyWsgIYNaGfKkrc5JgH"],["En Pascha decimos: «¡Cristo ha resucitado!». ¿Y qué se responde?","","BkyWsgIYNaGfKkrc5JgH"],["Antes de irte, ¿quieres que bendiga una cuerda de oración para ti?","","BkyWsgIYNaGfKkrc5JgH"],["¡Cristo ha resucitado!","","BkyWsgIYNaGfKkrc5JgH"],["Después de la liturgia compartimos huevos rojos. ¿Quieres uno?","","BkyWsgIYNaGfKkrc5JgH"]]).filter(x=>VMAP[x[0]]);
const WHO47={rina:"Señorita Rina",baye:"Baye",fredo:"Fredo",tari:"Tari",tachi:"Tachi",emily:"Emily",claudia:"Claudia",mechi:"Mechi",taxi:"Taxista",doc:"Doctor",santi:"Santi"};
const TIPS47=["En la Costa la s final se suaviza o se pierde: «ehto», «lo' pelao'». Si no oyes la s, el resto de la frase te dice si es plural.","La d entre vocales se cae: «cansao», «pescao», «to'».","«Pa'» es para: «pa' la playa», «pa'lante».","A veces la r suena como l: «puelta» por puerta.","Cada voz suena distinta. Understanding many voices is what carries over to the street."];
const words47=t=>new Set(t.toLowerCase().replace(/[¿?¡!.,;:«»"]/g,"").split(/\s+/).filter(w=>w.length>2));
function earRounds47(n){const byV={};VL47.forEach(x=>{(byV[x[2]]=byV[x[2]]||[]).push(x)});const vs=shuffle(Object.keys(byV));if(!vs.length)return[];
  const out=[];let k=0,guard=0;while(out.length<n&&guard++<200){const v=vs[k++%vs.length];const ls=byV[v].slice().sort((a,b)=>((O47.ear.ln[a[0]]||0)-(O47.ear.ln[b[0]]||0))||Math.random()-.5);
    const t=ls.find(x=>!out.some(o=>o.play===x[0]));if(!t)continue;const w=words47(t[0]);
    const ds=shuffle(VL47.filter(x=>x[0]!==t[0]).map(x=>{let s=0;words47(x[0]).forEach(y=>{if(w.has(y))s+=2});return{x,s:s-Math.abs(x[0].length-t[0].length)/12}}).sort((a,b)=>b.s-a.s).slice(0,6)).slice(0,2).map(o=>o.x[0]);
    const who=WHO47[t[1]]||"Voz de Cartagena";
    out.push({play:t[0],pre:"🎙️ "+esc(who)+" · "+esc(pick(TIPS47)),q:"¿Qué dijo? · What did you hear?",opts:shuffle([{t:t[0],ok:true}].concat(ds.map(d=>({t:d,ok:false})))),
      why:"Dijo: «"+esc(t[0])+"»",on:ok=>{const V=O47.ear.v[t[2]]||(O47.ear.v[t[2]]={n:0,ok:0,who:t[1]});V.n++;if(ok)V.ok++;O47.ear.ln[t[0]]=(O47.ear.ln[t[0]]||0)+(ok?1:0)}})}
  return out}
function earRun47(){if(st.prog&&st.prog.voice===false){toast("Turn voices on in Settings first. Las voces están apagadas.");return}const R=earRounds47(8);if(R.length<4){toast("No hay suficientes voces grabadas.");return}
  log47("ear");drill47({title:"👂 Oído costeño",rounds:R,xp:20,again:earRun47,after:()=>{const vs=Object.values(O47.ear.v).filter(v=>v.n>=3);return vs.length?"Voces: "+vs.map(v=>(WHO47[v.who]||"Voz")+" "+Math.round(v.ok/v.n*100)+"%").join(" · "):""}})}

/* F. Patrones: statement → yes/no question → open question */
const PAT47=[
 ["La señorita Rina tiene hambre.","Señorita Rina is hungry.","¿La señorita Rina tiene hambre?",["¿La señorita Rina tienes hambre?","¿La señorita Rina tiene hambrienta?"],"¿Quién tiene hambre?",["¿Qué tiene hambre?","¿Dónde tiene hambre?"],"Tener hambre = to be hungry. Quién asks for a person."],
 ["Fredo va a la playa mañana.","Fredo is going to the beach tomorrow.","¿Fredo va a la playa mañana?",["¿Fredo vas a la playa mañana?","¿Fredo ir a la playa mañana?"],"¿Adónde va Fredo mañana?",["¿Qué va Fredo mañana?","¿Cuánto va Fredo mañana?"],"Ir: va for él. Adónde (a dónde) asks where to."],
 ["Tachi quiere un tinto.","Tachi wants a black coffee.","¿Tachi quiere un tinto?",["¿Tachi quiero un tinto?","¿Tachi quiere una tinto?"],"¿Qué quiere Tachi?",["¿Quién quiere Tachi?","¿Cómo quiere Tachi?"],"Querer: e→ie, quiere. Qué asks for a thing. Tinto is el, it's coffee."],
 ["Baye está en el mercado de Bazurto.","Baye is at Bazurto market.","¿Baye está en el mercado de Bazurto?",["¿Baye es en el mercado de Bazurto?","¿Baye estás en el mercado de Bazurto?"],"¿Dónde está Baye?",["¿Adónde está Baye?","¿Cuál está Baye?"],"Location uses estar. Dónde = where something is; adónde = where to."],
 ["Tari tiene veintitrés años.","Tari is twenty-three.","¿Tari tiene veintitrés años?",["¿Tari es veintitrés años?","¿Tari tienen veintitrés años?"],"¿Cuántos años tiene Tari?",["¿Cuántas años tiene Tari?","¿Qué años tiene Tari?"],"Age uses tener. Años is masculine: cuántos."],
 ["Ustedes van al centro a las cinco.","You all are going downtown at five.","¿Ustedes van al centro a las cinco?",["¿Vosotros vais al centro a las cinco?","¿Ustedes va al centro a las cinco?"],"¿A qué hora van ustedes al centro?",["¿Qué hora van ustedes al centro?","¿Cuándo hora van ustedes al centro?"],"Colombia uses ustedes, never vosotros. A qué hora asks what time."],
 ["Emily puede venir el sábado.","Emily can come on Saturday.","¿Emily puede venir el sábado?",["¿Emily puedo venir el sábado?","¿Emily pode venir el sábado?"],"¿Cuándo puede venir Emily?",["¿Cuánto puede venir Emily?","¿Cuál puede venir Emily?"],"Poder: o→ue, puede. Cuándo asks when."],
 ["El taxi cuesta quince mil pesos.","The taxi costs fifteen thousand pesos.","¿El taxi cuesta quince mil pesos?",["¿El taxi costa quince mil pesos?","¿El taxi cuestan quince mil pesos?"],"¿Cuánto cuesta el taxi?",["¿Cuánta cuesta el taxi?","¿Qué cuesta el taxi cuánto?"],"Costar: o→ue, cuesta. Cuánto asks how much."],
 ["Nosotros vamos a ver el partido del Real Cartagena.","We're going to watch the Real Cartagena game.","¿Ustedes van a ver el partido del Real Cartagena?",["¿Ustedes vamos a ver el partido del Real Cartagena?","¿Ustedes van a viendo el partido del Real Cartagena?"],"¿Qué van a ver ustedes?",["¿Quién van a ver ustedes?","¿Cuál van a ver ustedes?"],"Asking them, nosotros becomes ustedes: van. Ir a + infinitive = going to."],
 ["La señorita Rina necesita ayuda en la cocina.","Señorita Rina needs help in the kitchen.","¿La señorita Rina necesita ayuda en la cocina?",["¿La señorita Rina necesitas ayuda en la cocina?","¿La señorita Rina necesita a ayuda en la cocina?"],"¿Qué necesita la señorita Rina?",["¿Quién necesita la señorita Rina?","¿Cuánta necesita la señorita Rina?"],"Necesitar + noun, no a. Qué asks for a thing."],
 ["Hace mucho calor en Getsemaní.","It's very hot in Getsemaní.","¿Hace mucho calor en Getsemaní?",["¿Está mucho calor en Getsemaní?","¿Es mucho calor en Getsemaní?"],"¿Qué tiempo hace en Getsemaní?",["¿Cómo tiempo hace en Getsemaní?","¿Cuál tiempo está en Getsemaní?"],"Weather uses hacer: hace calor. Qué tiempo hace = what's the weather like."],
 ["Tachi vive cerca de la Torre del Reloj.","Tachi lives near the Clock Tower.","¿Tachi vive cerca de la Torre del Reloj?",["¿Tachi viva cerca de la Torre del Reloj?","¿Tachi vives cerca de la Torre del Reloj?"],"¿Dónde vive Tachi?",["¿Adónde vive Tachi?","¿Quién vive Tachi?"],"Vivir: vive for ella. Dónde asks where someone is or lives."]];
function patRun47(){const sets=shuffle(PAT47.map((x,i)=>[x,i])).sort((a,b)=>(O47.pat[a[1]]||0)-(O47.pat[b[1]]||0)).slice(0,4);const R=[];
  sets.forEach(([p,i])=>{const pre=`«${esc(p[0])}»<br><span class="small">${esc(p[1])}</span>`;
    R.push({pre,q:"1 · Pregunta de sí o no · Make it a yes/no question",opts:shuffle([{t:p[2],ok:true}].concat(p[3].map(t=>({t,ok:false})))),why:esc(p[6])});
    R.push({pre,q:"2 · Pregunta abierta · Ask for the missing information",opts:shuffle([{t:p[4],ok:true}].concat(p[5].map(t=>({t,ok:false})))),why:esc(p[6]),on:ok=>{if(ok)O47.pat[i]=(O47.pat[i]||0)+1}})});
  log47("pat");drill47({title:"🔁 Patrones",rounds:R,xp:20,again:patRun47,after:()=>"Say each question out loud before you pick. That turns recognition into speech."})}

/* G. Campaña de 30 días */
const PH47=[
 {n:"Fase 1 · Estructura y supervivencia",d:"Days 1 to 10. Present tense, ser and estar, tener, hay, ir a + infinitive (DLI Lessons 1 to 6). Hear it first, then drill.",o:[["Un paso en tu ruta","route"],["Oído costeño: una ronda","ear"],["Patrones: una ronda","pat"]]},
 {n:"Fase 2 · Conversación y escucha",d:"Days 11 to 20. Pasts and time (DLI Lessons 16 to 19). Catch the key nouns and verbs; don't translate every word.",o:[["Un paso en tu ruta","route"],["Una historia","story"],["Oído costeño: una ronda","ear"]]},
 {n:"Fase 3 · Hablar y retener",d:"Days 21 to 30 and after. Commands, subjunctive and conditional to understand when you hear them; review every day so early gains stick.",o:[["Un paso en tu ruta","route"],["Repaso de 3 minutos","review"],["Equipo al 80% o más","gear"],["Operación de campo (opcional)","field"]]}];
const cday47=()=>Math.max(1,dayDiff(O47.start,today())+1);
const phase47=()=>cday47()<=10?0:cday47()<=20?1:2;
function orderDone47(k){const D=day47(),td=today();try{if(k==="route")return typeof hoyState==="function"&&hoyState().route;if(k==="story")return st.ci&&st.ci.day===td;if(k==="review")return typeof hoyState==="function"&&hoyState().review;
  if(k==="gear"){const w=gearWorst47();return w!=null&&w>=.8}if(k==="field")return O47.field.some(f=>f.d===td);return (D[k]||0)>=1}catch(e){return false}}
const FIELD47=[["talk","Hablé 5+ minutos en español con alguien","Talked 5+ minutes in Spanish with someone"],["group","Fui a un grupo de conversación","Went to a conversation group"],["family","Llamada o mensaje de voz con la familia","Call or voice message with the family"]];
function field47(k){const td=today(),first=!O47.field.some(f=>f.d===td);O47.field.push({d:td,k});if(O47.field.length>200)O47.field.shift();if(first){gainXP(25);toast("🗺️ Operación de campo registrada: +25 XP")}else toast("🗺️ Registrada.");save47();opsScreen47()}

/* hub */
window.HZops=()=>openScreen(opsScreen47);
function opsScreen47(){gearAuto47();const d=cday47(),P=PH47[phase47()],lk=Object.keys(O47.lk).filter(id=>locked47(id)&&IBY[id]).length,w=gearWorst47(),cl=cleared47().length;
  const ord=P.o.map(([t,k])=>{const ok=orderDone47(k);return `<div class="row" style="gap:8px;align-items:center"><span class="chip ${ok?"good":""}" style="min-width:26px;text-align:center">${ok?"✓":"·"}</span><span>${esc(t)}</span></div>`}).join("");
  const fieldN=O47.field.length;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🎖️ Operaciones</h1>${backBtn("Back")}</div>
   <div class="win stack" style="gap:6px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>Campaña · Día ${d>30?"30+":d} de 30</b><span class="chip">${esc(P.n)}</span></div>${bar47(Math.min(30,d)/30,"#f5c542")}
    <div class="small muted">${esc(P.d)}</div><b class="small">Órdenes de hoy</b>${ord}
    ${d>30?`<div class="small">Campaña completa. Day 30 means ready for survival situations. Fluency is hundreds of hours more, and you keep going in Fase 3.</div><button class="btn sm" id="rs47">Nueva campaña</button>`:""}</div>
   ${(()=>{try{const n=nextNode();return n?`<button class="btn gold wide" id="nx47h">▶️ Siguiente paso: ${esc(n.t)}</button>`:""}catch(e){return ""}})()}<div class="win stack" style="gap:8px"><b>Entrenamiento</b>
    <button class="btn wide" id="ear47">👂 Oído costeño · many voices</button>
    <button class="btn wide" id="pat47">🔁 Patrones · statement to questions</button>
    <button class="btn wide" id="br47" ${brAvail47()?"":"disabled"}>🌉 Operación Puente ${O47.br+1} ${brAvail47()?"· lista":"· "+cl+"/"+((O47.br+1)*5)+" salas"}</button>
    <button class="btn wide" id="gr47">🎒 Tu equipo ${w==null?"":"· "+Math.round(w*100)+"% mín."}</button>
    ${typeof coachScreen46==="function"?`<button class="btn wide" id="co47">🧠 Tu entrenador</button>`:""}</div>
   <div class="win stack" style="gap:6px"><b>🗺️ Operación de campo</b><div class="small muted">The game can't replace real conversations. Log one when it happens (honor system): a conversation group near you, a call with the family, a chat with a Spanish speaker. +25 XP once a day.</div>
    ${FIELD47.map(([k,es,en])=>`<button class="btn wide" data-f47="${k}" style="text-align:left;text-transform:none">${esc(es)}<br><span class="small muted">${esc(en)}</span></button>`).join("")}
    <div class="small muted">Registradas: ${fieldN}</div></div>
   <div class="win stack" style="gap:4px"><b>Estado</b><div class="small">🔒 Aseguradas: <b>${lk}</b> (overlearned phrases fade slower) · 🌉 Puentes: <b>${O47.br}</b> · 📋 Informes repasados hoy: <b>${day47().aar||0}</b></div></div></div>`;
  wireBack();const on=(id,f)=>{const e=document.getElementById(id);if(e)e.onclick=f};
  on("ear47",earRun47);on("nx47h",()=>HZnext());on("pat47",patRun47);on("br47",bridgeRun47);on("gr47",()=>openScreen(gearScreen47));on("co47",()=>openScreen(coachScreen46));
  on("rs47",()=>{O47.start=today();save47();opsScreen47()});view.querySelectorAll("[data-f47]").forEach(b=>b.onclick=()=>field47(b.dataset.f47));
  try{document.getElementById("ear47").focus()}catch(e){}}

/* the hub sits in the Hoy box */
const _hb47=hoyBox;hoyBox=function(){let h=_hb47.apply(this,arguments);try{const d=cday47(),br=brAvail47(),w=gearWorst47();
  const note=br?"🌉 Puente listo":w!=null&&w<.6?"🎒 Equipo desgastado":PH47[phase47()].n.split(" · ")[1];
  const row=`<div class="row" style="gap:8px;align-items:center;margin-top:2px"><span class="chip" style="min-width:26px;text-align:center">🎖️</span><span style="flex:1">Operaciones · Día ${d>30?"30+":d}/30 · ${esc(note)}</span><button class="btn sm ${br?"gold":""}" id="hoyO47">Abrir</button></div>`;
  const k=h.lastIndexOf("</div>");if(k>0)h=h.slice(0,k)+row+h.slice(k)}catch(e){}return h};
const _rm47=renderMenu;renderMenu=function(){const r=_rm47.apply(this,arguments);try{const a=document.getElementById("hoyO47");if(a)a.onclick=()=>openScreen(opsScreen47)}catch(e){}return r};
/* H. Una sola ruta: the route follows the DLI order, survival lessons sit where you can use them, a Bridge op every 5 lessons,
   chapter bosses after the chapter's last lesson, and wild battles only use what you have already learned. */
const ORD47={1:["0","5A","1A","24D","1B","12K","9A","19A","5D","5B","12B","19D","1C","1E","19G","18C","9B","19E","9C","12C","1F","5C","5E","9E","1D"],
 /* ILR 1: reflexives and pronouns, then the preterite, then the imperfect (DLI 8 to 18); family and faith lessons spread between them */
 2:["9D","18A","19F","18F","22A","18D","18B","9G","19C","22B","7A","7B","7E","9F","22D","7C","7D","19B","18E","22E","8A","8C","8B","8D","22F","8E","22C","22G"],
 /* ILR 1+: preterite vs imperfect, future, subjunctive, conditional (DLI 19 to 33); Cartagena lessons between them */
 3:["12E","14A","14B","12A","14D","12D","14E","15C","15A","12F","12G","17A","17B","12H","17E","17C","12I","17D","15B","12J","15D","14C"],
 4:["11A","20A","11B","20B","11D","20D","11C","20C","11E","20E","17F"],
 5:["24A","24E","24B","24F","24C"]};
try{ICON.bridge="🌉"}catch(e){}
function reroute47(src){const out=[];let seen=0,brN=0;
  for(let lv=1;lv<=5;lv++){const A=src.filter(n=>n.lv===lv);if(!A.length)continue;
    const ls=A.filter(n=>n.k==="lesson"),order=(ORD47[lv]||[]).map(id=>ls.find(n=>n.id===id)).filter(Boolean);ls.forEach(n=>{if(!order.includes(n))order.push(n)});
    const anch={},head=[],tail=[],ex=[];let last=null;
    A.forEach(n=>{if(n.k==="lesson"){last=n.id;return}if(n.k==="gate"||n.k==="exam"||n.k==="toast"){tail.push(n);return}if(n.k==="pt"){head.push(n);return}if(n.k==="ci"||n.k==="lt"){ex.push(n);return}
      const m=/^b(\d+)$/.exec(n.id||"");if(n.k==="boss"&&m){const chl=order.filter(x=>LBY[x.id]&&LBY[x.id].ch===+m[1]);const key=chl.length?chl[chl.length-1].id:last;if(key==null)head.push(n);else(anch[key]=anch[key]||[]).push(n);return}
      if(last==null)head.push(n);else(anch[last]=anch[last]||[]).push(n)});
    head.forEach(n=>out.push(n));
    let li=0;const exN=ex.length;order.forEach(n=>{out.push(n);(anch[n.id]||[]).forEach(x=>out.push(x));seen++;li++;while(ex.length&&exN-ex.length<Math.round(li*exN/(order.length+1)))out.push(ex.shift());
      if(seen%5===0){const k=++brN,L0=lv;out.push({k:"bridge",id:"br"+k,lv,t:"Operación Puente "+k,sub:"Solo repaso · review only, the DLI way",done:()=>O47.br>=k||(st.prog&&(st.prog.placed||0)>L0),go:()=>bridgeRun47()})}});
    ex.forEach(n=>out.push(n));tail.sort((a,b)=>(a.k==="gate")-(b.k==="gate")).forEach(n=>out.push(n))}
  return out}
const _rn47=routeNodes;routeNodes=function(){const src=_rn47.apply(this,arguments);try{return reroute47(src)}catch(e){console.warn(e);return src}};RN=null;
/* the route screen says why this step matters and where you are */
const _rr47=renderRuta;renderRuta=function(){const r=_rr47.apply(this,arguments);try{const cur=nextNode(),g=document.getElementById("rgoNext");if(cur&&g){const ns=nodes().filter(n=>n.lv===cur.lv),k=ns.indexOf(cur)+1;
    const why=cur.k==="lesson"&&LBY[cur.id]&&LBY[cur.id].hook?LBY[cur.id].hook:cur.k==="bridge"?"Review only: five lessons mixed together, so you have to recognize which rule applies. 70% opens the next stretch.":cur.k==="boss"?"A conversation that uses the whole chapter. Beat it to move on.":"";
    g.insertAdjacentHTML("afterend",`<div class="small">Paso ${k} de ${ns.length} en ${esc(LVN[cur.lv])}${why?" · 🎯 "+esc(strip47(why)):""}</div>`)}}catch(e){}return r};
/* wild battles: only what you have learned, plus what is due */
const _wp47=wildPool;wildPool=function(fl){try{const n=(typeof WILDN!=="undefined"&&WILDN[fl])||4;const open=ITEMS.filter(itemOpen);
    const known=open.filter(it=>(st.stars[it.lid]||0)>0||(st.seen[it.id]&&(st.seen[it.id].r||0)>0));
    if(known.length>=n){const due=(typeof dueWounds==="function"?dueWounds():[]).map(id=>IBY[id]).filter(it=>it&&itemOpen(it));const pk=a=>window.adaptivePick?adaptivePick(a):shuffle(a);
      return shuffle(due).slice(0,2).concat(pk(known)).filter((v,i,a)=>v&&a.indexOf(v)===i).slice(0,n)}}catch(e){}return _wp47.apply(this,arguments)};
window.HZwildPool=wildPool;
window.HZroute47=()=>nodes().map(n=>[n.lv,n.k,n.id,n.t]);

/* I. Tu progreso: one mission, one bar, can-do goals from your own life, weekly growth, and orders that follow your weak spot */
const ME47={goal:"Hablar con la familia de Emily en Cartagena y dar el brindis en la gran noche.",goalEN:"Talk with Emily's family in Cartagena and give the toast on the big night."};
const CAN47={
 1:{t:"Llegar a Cartagena",en:"Arrive in Cartagena",c:[["Saludar y presentarte a la familia","Greet the family and introduce yourself",["0","5A","1A","24D"]],["Pedir que te repitan","Ask them to repeat or slow down",["12K"]],["Decir qué hay y qué tienes","Say what there is and what you have",["1B"]],["Hablar de la familia","Talk about the family",["19A","5D"]],["Pedir a lo colombiano: «¿me regala...?»","Order the Colombian way",["12B","19E"]],["Decir la hora y hacer planes","Tell time and make plans",["19D","19G","1C"]],["Usted con Baye, tú con Fredo","Usted with Baye, tú with Fredo",["18C"]],["Contar tu día","Talk about your day",["9A","9B","9C","9E","1E","1F","12C"]],["Decir lo que te gusta","Say what you like",["5C","5B","5E","1D"]]]},
 2:{t:"El almuerzo en casa de la familia",en:"Lunch at the family's house",c:[["Moverte en la mesa: «¿me lo pasas?»","Handle the family table",["19F","18F","18A","18D"]],["Tu rutina con verbos reflexivos","Your routine",["9D"]],["Contar lo que hiciste ayer","Say what you did yesterday",["7A","7B","7C","7D","7E"]],["Describir cómo era antes","Describe how things used to be",["8A","8B","8C","8D","8E"]],["Seguir la Divina Liturgia y hablar de tu fe","Follow the Liturgy and talk about your faith",["22A","22B","22C","22D","22E","22F","22G"]],["Conversar con la familia de Emily","Talk with Emily's family",["19B","19C"]],["Por y para, saber y conocer","Por and para, saber and conocer",["18B","18E","9F","9G"]]]},
 3:{t:"Moverte por Cartagena y contar historias",en:"Get around Cartagena and tell stories",c:[["Moverte por Cartagena","Get around the city",["12E"]],["Contar una historia completa","Tell a whole story",["14A","14B","14C","14D","14E"]],["Hablar del futuro","Talk about the future",["15A","15C"]],["Pedir con cortesía y decir qué harías","Polite requests and what you would do",["15B","15D"]],["Deseos, dudas y consejos","Wishes, doubts and advice",["17A","17B","17C","17D","17E"]],["Entender el costeño de verdad","Understand real costeño speech",["12A","12D","12F","12G","12H","12I","12J"]]]},
 4:{t:"Tu trabajo y tu música",en:"Your work and your music",c:[["Hablar de tu trabajo en la base","Talk about your work at the base",["11A","11B","11C","11D","11E"]],["Hablar de tu música en el estudio","Talk about your music",["20A","20B","20C","20D","20E"]],["«Si yo fuera...»: hipótesis","If I were...: hypotheticals",["17F"]]]},
 5:{t:"Hablar como tú: el brindis",en:"Talk like yourself: the toast",c:[["Sonar natural: conectores y muletillas","Sound natural",["24B","24E"]],["Hablar como tú, a lo costeño","Talk like you, costeño style",["24A","24F","24C"]]]}};
const lsDone47=id=>(st.stars[id]||0)>0;
function canDo47(lv){const C=CAN47[lv];if(!C)return[];return C.c.map(([es,en,ids])=>{const v=ids.filter(id=>LBY[id]);const d=v.filter(lsDone47).length;return{es,en,d,n:v.length,ok:v.length>0&&d===v.length}})}
function steps47(lv){const ns=nodes().filter(n=>n.lv===lv);let d=0;ns.forEach(n=>{try{if(n.done())d++}catch(e){}});return{d,n:ns.length,ns}}
function known47(){let k=0;for(const id in(st.mem||{})){if(IBY[id]&&(P47(id)||0)>=.8)k++}return k}
function totalSteps47(){let d=0;nodes().forEach(n=>{try{if(n.done())d++}catch(e){}});return d}
function snap47(){const td=today();O47.snap=O47.snap||{};O47.snap[td]={steps:totalSteps47(),known:known47(),lock:Object.keys(O47.lk).filter(locked47).length,listen:Math.round(((st.ci&&st.ci.sec)||0)/60)};
  const ds=Object.keys(O47.snap).sort();if(ds.length>60)ds.slice(0,ds.length-60).forEach(d=>delete O47.snap[d]);save47()}
function ago47(n){const ds=Object.keys(O47.snap||{}).sort(),lim=addDays(today(),-n);let b=null;ds.forEach(d=>{if(d<=lim)b=d});return b?O47.snap[b]:(ds.length?O47.snap[ds[0]]:null)}
function milestone47(lv){const {ns}=steps47(lv);const nx=nextNode();if(!nx)return null;const i=ns.indexOf(nx);if(i<0)return null;
  for(let j=i;j<ns.length;j++){const n=ns[j];if(n.k==="bridge"||n.k==="boss"||n.k==="exam"||n.k==="gate")return{n,away:j-i}}return null}
function weak47(){try{const sk=LM46.sk,c=["comp","decir","usar"].filter(k=>sk[k]&&sk[k].n>=10);if(!c.length)return null;return c.sort((a,b)=>sk[a].acc-sk[b].acc)[0]}catch(e){return null}}
const WEAKO47={comp:["Oído costeño: una ronda · tu punto flojo: comprender","ear"],decir:["Patrones: una ronda · tu punto flojo: decir","pat"],usar:["Práctica a tu medida · tu punto flojo: usar","coach"]};
/* daily orders: the second order follows your weakest skill once the game knows it */
PH47.forEach(P=>{P.o0=P.o.slice()});
function orders47(){const P=PH47[phase47()],w=weak47(),o=P.o0.slice();if(w&&WEAKO47[w]){const i=o.findIndex(x=>x[1]==="ear"||x[1]==="pat"||x[1]==="story");if(i>=0)o[i]=WEAKO47[w]}return o}
if(typeof coachRun46==="function"){const _cr47=coachRun46;coachRun46=function(){log47("coach");return _cr47.apply(this,arguments)}}
const _ops47=opsScreen47;opsScreen47=function(){PH47.forEach(P=>{P.o=P.o0});PH47[phase47()].o=orders47();return _ops47.apply(this,arguments)};
window.HZops=()=>openScreen(opsScreen47);
/* the progress screen */
function levelHow47(fl){try{if(fl>=5)return "Top level in the game. Keep the toast sharp and talk with people for real.";const have=bossesAt(fl),need=NEED[fl];
  return `Para subir a ${esc(LVN[fl+1])}: vence ${need} jefes de este nivel (${Math.min(have,need)}/${need}) y aprueba el examen de nivel.<br><span class="muted">To move up: beat ${need} bosses at this level and pass the level exam.</span>`}catch(e){return ""}}
function progScreen47(){snap47();const fl=curFL(),S=steps47(fl),C=CAN47[fl]||{t:"",en:"",c:[]},cd=canDo47(fl),ms=milestone47(fl),nx=nextNode();
  const now=O47.snap[today()],wk=ago47(7),days=typeof TEST!=="undefined"?dayDiff(today(),TEST):0;
  const pace=wk&&now&&wk!==now?Math.max(0,now.steps-wk.steps):0,left=S.n-S.d,eta=pace>0?Math.ceil(left/(pace/7)):null;
  const delta=(k,lbl,en)=>`<div class="row" style="justify-content:space-between"><span>${lbl}<br><span class="small muted">${en}</span></span><b>${now[k]}${wk&&wk!==now?` <span class="small" style="color:${now[k]-wk[k]>0?"#4ad991":"inherit"}">${now[k]-wk[k]>=0?"+":""}${now[k]-wk[k]}</span>`:""}</b></div>`;
  view.innerHTML=`<div class="stack hz-nogl"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">📈 Tu progreso</h1>${backBtn("Back")}</div>
   <div class="win stack" style="gap:4px;border-color:var(--gold)!important"><b>🎯 Tu misión</b><div>${esc(ME47.goal)}</div><div class="small muted">${esc(ME47.goalEN)}</div>${days>0?`<div class="small">✈️ Faltan ${days} días para Cartagena · ${days} days to Cartagena</div>`:""}</div>
   <div class="win stack" style="gap:6px"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>${esc(LVN[fl])} · ${esc(C.t)}</b><span class="chip">${S.d}/${S.n} pasos</span></div><div class="small muted">${esc(C.en)}</div>
    ${bar47(S.n?S.d/S.n:0,"#f5c542")}
    ${ms?`<div class="small">Próximo hito · next milestone: ${ICON[ms.n.k]||"⭐"} ${esc(ms.n.t)}${ms.away>0?` en ${ms.away} paso${ms.away>1?"s":""}`:" · ahora"}</div>`:""}
    <div class="small">${eta?`A tu ritmo (${pace} pasos esta semana), terminas este nivel en unos ${eta} días. <span class="muted">At your pace you finish this level in about ${eta} days.</span>`:"Haz unos pasos esta semana y te digo cuándo terminas este nivel. <span class=\"muted\">A few steps this week and I can estimate when you finish this level.</span>"}</div>
    <div class="small">${levelHow47(fl)}</div>
    ${nx?`<button class="btn gold wide" id="pg47n">▶️ Siguiente paso: ${esc(nx.t)}</button>`:""}</div>
   <div class="win stack" style="gap:6px"><b>Lo que ya puedes hacer · What you can do</b>
    ${cd.map(x=>`<div class="row" style="gap:8px;align-items:center"><span class="chip ${x.ok?"good":""}" style="min-width:34px;text-align:center">${x.ok?"✓":x.d?x.d+"/"+x.n:"·"}</span><span style="flex:1">${esc(x.es)}<br><span class="small muted">${esc(x.en)}</span></span></div>`).join("")}</div>
   <div class="win stack" style="gap:6px"><b>Tu crecimiento · Your growth this week</b>${now?delta("known","Frases que sabes","Phrases you know (80%+ recall)")+delta("lock","Aseguradas","Overlearned phrases")+delta("listen","Minutos escuchando","Minutes of listening")+delta("steps","Pasos de la ruta","Route steps done"):""}
    ${!wk||wk===now?`<div class="small muted">From tomorrow on, each number shows how much it grew compared with a week earlier.</div>`:""}</div>
   <div class="win stack" style="gap:4px"><b>Todos los niveles · All levels</b>${[1,2,3,4,5].map(lv=>{const c=canDo47(lv),d=c.filter(x=>x.ok).length;return `<div class="row" style="justify-content:space-between"><span>${lv<fl?"✅":lv===fl?"▶️":"🔒"} ${esc(LVN[lv])} · ${esc((CAN47[lv]||{}).t||"")}<br><span class="small muted">${esc((CAN47[lv]||{}).en||"")}</span></span><span class="small muted">${d}/${c.length}</span></div>`}).join("")}</div>
   <button class="btn wide" id="pg47o">🎖️ Operaciones</button></div>`;
  wireBack();const g=document.getElementById("pg47n");if(g)g.onclick=()=>HZnext();document.getElementById("pg47o").onclick=()=>openScreen(opsScreen47);try{(g||document.getElementById("pg47o")).focus()}catch(e){}}
window.HZprog=()=>openScreen(progScreen47);
/* the mission card leads the menu: level bar, next milestone, one button forward */
function card47(){try{const fl=curFL(),S=steps47(fl),ms=milestone47(fl),nx=nextNode(),C=CAN47[fl]||{t:"",en:""};
  return `<div class="win stack hz-nogl" id="prog47" style="gap:6px;border-color:var(--gold)!important"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><span><b>🎯 ${esc(LVN[fl])} · ${esc(C.t)}</b><br><span class="small muted">${esc(C.en)}</span></span><span class="chip">${S.d}/${S.n} pasos</span></div>
   ${bar47(S.n?S.d/S.n:0,"#f5c542")}<div class="small">${ms?`Próximo hito: ${ICON[ms.n.k]||"⭐"} ${esc(ms.n.t)}${ms.away>0?` · en ${ms.away} paso${ms.away>1?"s":""}`:" · ahora"}`:"Todo listo en este nivel · everything at this level is done."}</div>
   <div class="row" style="gap:6px">${nx?`<button class="btn gold" style="flex:1" id="pc47n">▶️ ${esc(nx.t)}</button>`:""}<button class="btn sm" id="pc47p">📈 Progreso</button></div></div>`}catch(e){return ""}}
const _hb47b=hoyBox;hoyBox=function(){return card47()+_hb47b.apply(this,arguments)};
const _rm47b=renderMenu;renderMenu=function(){const r=_rm47b.apply(this,arguments);try{const a=document.getElementById("pc47n");if(a)a.onclick=()=>HZnext();const b=document.getElementById("pc47p");if(b)b.onclick=()=>openScreen(progScreen47);snap47()}catch(e){}return r};

window.HZ47ok=true;

})();
