
/* ===== Modern pixel-art engine =====
   The world renders at half resolution and the browser doubles every pixel, so everything shares one crisp pixel grid.
   Ground, props, gremlins and backgrounds are generated pixel art (snapped to a true grid with a limited palette);
   buildings are composed from the roof and plaster textures in each building's colors; characters keep their
   data-driven drawing (every outfit, hat and pet) and get a dark pixel outline. Settings > Art style switches between
   Pixel, Smooth (vector) and Retro (original). */
(function(){
if(!window.PIXART)return;
if(!st.artStyle)st.artStyle="pixel";
const PIX=()=>HD()&&st.artStyle==="pixel";
const IMG={};let ready=0;const names=Object.keys(PIXART);
names.forEach(k=>{const im=new Image();im.onload=()=>{ready++};im.src=PIXART[k];IMG[k]=im});
const ok=k=>IMG[k]&&IMG[k].complete&&IMG[k].naturalWidth>0;
const STILL=matchMedia("(prefers-reduced-motion: reduce)");
document.head.insertAdjacentHTML("beforeend",`<style>body.pixmode #cv{image-rendering:pixelated!important}body.pixmode .foe-spot canvas,body.pixmode canvas.pixsprite{image-rendering:pixelated!important}
 .arena.pixbg{background-size:cover!important;background-position:center 60%!important;image-rendering:pixelated}.arena.pixbg .arena-floor{opacity:0}</style>`);

/* ---------- half-resolution world canvas ---------- */
const _size=sizeCanvas;
sizeCanvas=function(){_size();document.body.classList.toggle("pixmode",PIX());if(!PIX())return;
  cv.width=Math.max(1,Math.round(cv.width/2));cv.height=Math.max(1,Math.round(cv.height/2));SC=SC/2;cx.imageSmoothingEnabled=false};
const refreshSize=()=>{sizeCanvas();BCACHE.clear()};

/* ---------- ground: textures span 2x2 tiles so the pattern doesn't repeat every tile ---------- */
const GROUND={".":"t_grass",S:"t_grass",C:"t_grass",T:"t_grass",F:"t_grass","#":"t_grass",",":"t_tall","=":"t_cobble","-":"t_dirt"};
const PROP={S:"s_sign",C:"s_cart",F:"s_flag"};
function sprite(k,px,py,S,wTiles,anchorBottom){const im=IMG[k];const w=S*wTiles,h=w*im.naturalHeight/im.naturalWidth;const x=Math.round(px+(S-w)/2),y=Math.round(anchorBottom?py+S-h:py+(S-h)/2);
  cx.drawImage(im,x,y,Math.round(w),Math.round(h))}
function shadowAt(px,py,S,wf){cx.fillStyle="rgba(10,14,30,.28)";cx.beginPath();cx.ellipse(px+S/2,py+S*.9,S*wf,S*.13,0,0,Math.PI*2);cx.fill()}
const _drawTile=drawTile;
drawTile=function(t,x,y,px,py,s){const g=GROUND[t];if(!PIX()||!g||!ok(g))return _drawTile(t,x,y,px,py,s);
  const S=T*s,im=IMG[g],half=im.naturalWidth/2,X=Math.floor(px),Y=Math.floor(py),W=Math.ceil(S)+1;
  cx.drawImage(im,(x&1)*half,(y&1)*half,half,half,X,Y,W,W);
  const M=MAPTH[st.theme.map]||MAPTH.day;if(st.theme.map&&st.theme.map!=="day"&&M.g){cx.save();cx.globalCompositeOperation="color";cx.globalAlpha=.55;cx.fillStyle=t==="="?M.road:t==="-"?M.path:t===","?M.tall:M.g;cx.fillRect(X,Y,W,W);cx.restore()}
  if(t==="#"&&ok("s_tree")){shadowAt(px,py,S,.42);sprite("s_tree",px,py-S*.12,S,1.08,true)}
  else if(t==="T"&&ok("s_chest")){const open=st.chests.includes((CHESTS.find(c=>c.x===x&&c.y===y)||{}).id);shadowAt(px,py,S,.34);cx.save();if(open)cx.globalAlpha=.55;sprite("s_chest",px,py,S,.82,true);cx.restore()}
  else if(PROP[t]&&ok(PROP[t])){shadowAt(px,py,S,.3);if(t==="C"&&!STILL.matches){const k=((animT||0)/900)%1;cx.fillStyle="rgba(255,255,255,"+(.45-k*.45).toFixed(2)+")";cx.fillRect(Math.round(px+S*.42),Math.round(py-S*.1-k*S*.3),Math.max(1,Math.round(S*.07)),Math.max(1,Math.round(S*.12)))}
    sprite(PROP[t],px,py,S,t==="F"?.95:.9,true)}};

/* ---------- buildings: textured plaster walls and clay roofs in each building's colors, real windows and doors ---------- */
const BCACHE=new Map();
function tinted(tex,col,mode,w,h){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.imageSmoothingEnabled=false;
  const im=IMG[tex],n=im.naturalWidth;for(let y=0;y<h;y+=n)for(let x=0;x<w;x+=n)g.drawImage(im,x,y);g.globalCompositeOperation=mode;g.fillStyle=col;g.fillRect(0,0,w,h);return c}
function composeBuilding(b,S){const W=Math.round(b.w*S),H=Math.round(b.h*S),c=document.createElement("canvas");c.width=W;c.height=H+Math.round(S*.4);const g=c.getContext("2d");g.imageSmoothingEnabled=false;
  const top=b.door==="top",wallH=Math.round(H*.46),roofH=H-wallH,wallY=top?0:roofH,roofY=top?wallH:0;
  /* whitewashed walls with a colored zócalo (base band) and trim in the building's color, as in Antioquia */
  g.drawImage(tinted("t_plaster","#fff6e8","multiply",W,wallH),0,wallY);
  const zh=Math.round(wallH*.26);g.drawImage(tinted("t_plaster",b.col,"multiply",W,zh),0,wallY+wallH-zh);
  g.fillStyle=b.col;g.fillRect(0,wallY,W,Math.max(1,Math.round(S*.07)));
  g.fillStyle="rgba(10,12,24,.2)";g.fillRect(0,wallY+wallH-Math.max(1,Math.round(S*.06)),W,Math.max(1,Math.round(S*.06)));
  /* terracotta roof nudged toward the building's roof color, with an eave line and a lit ridge */
  const rc=tinted("t_roof",b.roof,"color",W,roofH),rg=document.createElement("canvas");rg.width=W;rg.height=roofH;const rgg=rg.getContext("2d");rgg.imageSmoothingEnabled=false;
  for(let y=0;y<roofH;y+=IMG.t_roof.naturalWidth)for(let x=0;x<W;x+=IMG.t_roof.naturalWidth)rgg.drawImage(IMG.t_roof,x,y);rgg.globalAlpha=.4;rgg.drawImage(rc,0,0);
  g.drawImage(rg,0,roofY);
  g.fillStyle="rgba(255,240,210,.18)";g.fillRect(0,top?roofY+roofH-Math.max(1,Math.round(S*.08)):roofY,W,Math.max(1,Math.round(S*.08)));
  g.fillStyle="rgba(20,10,8,.45)";g.fillRect(0,top?roofY:roofY+roofH-Math.max(1,Math.round(S*.1)),W,Math.max(1,Math.round(S*.1)));
  /* windows and door */
  const dxT=b.dx-b.x,ww=S*.62,wh=ww*(IMG.s_window.naturalHeight/IMG.s_window.naturalWidth);
  for(let i=0;i<b.w;i++){if(i===dxT)continue;g.drawImage(IMG.s_window,Math.round(i*S+(S-ww)/2),Math.round(wallY+(wallH-wh)/2),Math.round(ww),Math.round(wh))}
  const dw=S*.8,dh=dw*(IMG.s_door.naturalHeight/IMG.s_door.naturalWidth);g.drawImage(IMG.s_door,Math.round(dxT*S+(S-dw)/2),Math.round(top?wallY+wallH*.04:wallY+wallH-dh),Math.round(dw),Math.round(Math.min(dh,wallH)));
  /* outline */
  g.strokeStyle="rgba(22,18,30,.9)";g.lineWidth=1;g.strokeRect(.5,.5,W-1,H-1);
  return c}
const _drawBuilding=drawBuilding;
drawBuilding=function(b,ox,oy,s){if(!PIX()||!ok("t_plaster")||!ok("t_roof")||!ok("s_window")||!ok("s_door"))return _drawBuilding(b,ox,oy,s);
  const S=T*s,key=b.id+":"+S.toFixed(3)+":"+b.col+b.roof;let c=BCACHE.get(key);if(!c){c=composeBuilding(b,S);BCACHE.set(key,c)}
  const px=Math.round((b.x*T-ox)*s),py=Math.round((b.y*T-oy)*s);
  cx.fillStyle="rgba(10,14,30,.3)";cx.fillRect(px+Math.round(S*.25),py+Math.round(S*.3),c.width,Math.round(b.h*S));
  cx.drawImage(c,px,py);
  if(isNight()){const top=b.door==="top",wallY=top?0:Math.round(b.h*S*.54);for(let i=0;i<b.w;i++){if(b.x+i===b.dx)continue;HDL.push([px+i*S+S/2,py+wallY+b.h*S*.23])}}
  /* name plate in pixel type */
  const fs=Math.max(6,Math.round(S*.26)),lab=b.n,en=HZGL.title(b.n);cx.font=`${fs}px "Press Start 2P", monospace`;cx.textAlign="center";cx.textBaseline="middle";
  const tw=Math.max(cx.measureText(lab).width,en?cx.measureText(en).width*.75:0)+fs*1.4,th=en?fs*3.1:fs*2;const cxm=px+b.w*S/2,ty=b.door==="top"?py+Math.round(b.h*S*.54)+2:py+2;
  cx.fillStyle="rgba(14,18,34,.85)";cx.fillRect(Math.round(cxm-tw/2),ty,Math.round(tw),Math.round(th));cx.fillStyle="#f6f4ee";cx.fillText(lab,Math.round(cxm),Math.round(ty+fs));
  if(en){cx.font=`${Math.max(5,Math.round(fs*.75))}px "Press Start 2P", monospace`;cx.fillStyle="#f2d998";cx.fillText(en,Math.round(cxm),Math.round(ty+fs*2.2))}
  if(b.chs.length&&b.chs.filter(c2=>ROUTE.includes(c2)).every(chDone)){cx.fillStyle="#f2b72f";cx.fillRect(px+b.w*S-Math.round(S*.4),py+Math.round(S*.1),Math.round(S*.28),Math.round(S*.28))}};

/* ---------- characters, pets: the existing drawing plus a 1px dark pixel outline ---------- */
const off=document.createElement("canvas"),og=off.getContext("2d"),sil=document.createElement("canvas"),sg=sil.getContext("2d");
function outlined(fn,px,py,s,pad){const S=T*s,P=Math.ceil(S*pad),w=Math.ceil(S+P*2),h=Math.ceil(S+P*2);
  if(off.width!==w||off.height!==h){off.width=sil.width=w;off.height=sil.height=h}og.clearRect(0,0,w,h);
  const o=cx;cx=og;try{fn(P,P)}finally{cx=o}
  sg.clearRect(0,0,w,h);sg.globalCompositeOperation="source-over";sg.drawImage(off,0,0);sg.globalCompositeOperation="source-in";sg.fillStyle="#1c1622";sg.fillRect(0,0,w,h);
  const X=Math.round(px-P),Y=Math.round(py-P);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b2])=>cx.drawImage(sil,X+a,Y+b2));cx.drawImage(off,X,Y)}
const inWorld=()=>cx===cv.getContext("2d");
const _dp=drawPlayer,_dpe=drawPerson,_dpet=drawPet;
/* Painted player: one generated body per skin tone (front, back, side) in neutral gray clothes. The gray shirt and
   trousers are recolored to the current uniform, and the hat is lifted from the classic drawing (render with and
   without the hat, keep the pixels that differ) and placed on the painted head. Settings > Player look switches back. */
const PCACHE=new Map();
function hatPixels(dir){const lk=st.look;if(!lk.hat||lk.hat==="none")return[];const c=document.createElement("canvas");c.width=c.height=18;const g=c.getContext("2d");
  const grab=()=>{g.clearRect(0,0,18,18);const o=cx;cx=g;try{_dp(1,1,1,dir,0)}finally{cx=o}return g.getImageData(0,0,18,18).data};
  const on=grab();const h0=lk.hat;lk.hat="none";let off;try{off=grab()}finally{lk.hat=h0}
  const sh=SKINS[lk.skin]||SKINS[3],sr=[1,3,5].map(i=>parseInt(sh.slice(i,i+2),16)),out=[];
  for(let y=0;y<18;y++)for(let x=0;x<18;x++){const i=(y*18+x)*4;if(on[i+3]<200)continue;
    if(on[i]===off[i]&&on[i+1]===off[i+1]&&on[i+2]===off[i+2]&&on[i+3]===off[i+3])continue;
    /* skip skin and skin shading (the classic face shows where hair was) */
    const hc=typeof HATC==="object"&&HATC[lk.hat],hr=hc?[1,3,5].map(j=>parseInt(hc.slice(j,j+2),16)):null;
    const nearHat=hr&&Math.hypot(on[i]-hr[0],on[i+1]-hr[1],on[i+2]-hr[2])<60;
    if(!nearHat&&Math.hypot(on[i]-sr[0],on[i+1]-sr[1],on[i+2]-sr[2])<70)continue;
    const hex="#"+[on[i],on[i+1],on[i+2]].map(v=>v.toString(16).padStart(2,"0")).join("");out.push([x-1,y-1,hex])}
  return out}
function paintedPlayerCanvas(view,sk,dir){const lk=st.look,key=["pl",view,sk,lk.uni,lk.hat,dir].join("|");if(PCACHE.has(key))return PCACHE.get(key);
  const im=IMG["pl_"+view+sk],w=im.naturalWidth,h=im.naturalHeight;const c=document.createElement("canvas");c.width=w;c.height=h+4;const g=c.getContext("2d");
  g.drawImage(im,0,4);const d=g.getImageData(0,0,w,h+4),p=d.data;const u=UNI[lk.uni]||UNI.ocp;
  const rgb=hx=>[1,3,5].map(i=>parseInt(hx.slice(i,i+2),16));const top=rgb(u.s),bot=rgb(u.p);
  const gray=i=>{const r=p[i],gg=p[i+1],b=p[i+2];const mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),l=(r+gg+b)/3;return p[i+3]>128&&mx-mn<20&&l>62&&l<222};
  const split=4+Math.round(h*.6);let sT=0,nT=0,sB=0,nB=0;
  for(let y=0;y<h+4;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(!gray(i))continue;const l=(p[i]+p[i+1]+p[i+2])/3;if(y<split){sT+=l;nT++}else{sB+=l;nB++}}
  const mT=nT?sT/nT:150,mB=nB?sB/nB:110;
  for(let y=0;y<h+4;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(!gray(i))continue;const l=(p[i]+p[i+1]+p[i+2])/3;const base=y<split?top:bot,f=Math.max(.5,Math.min(1.45,l/(y<split?mT:mB)));
    p[i]=Math.min(255,base[0]*f);p[i+1]=Math.min(255,base[1]*f);p[i+2]=Math.min(255,base[2]*f)}
  g.putImageData(d,0,0);
  /* hat: classic head is 6px wide centered on x=8 with its top at y=3; the painted head is about 1.3x larger */
  const hp=hatPixels(dir==="left"?"right":dir);if(hp.length){const k=1.3,cxh=w/2,cyh=4+3.6;
    hp.forEach(([x,y,col])=>{g.fillStyle=col;g.fillRect(Math.round(cxh+(x+.5-8)*k-k/2),Math.round(cyh+(y+.5-6)*k-k/2),Math.ceil(k),Math.ceil(k))})}
  if(PCACHE.size>40)PCACHE.clear();PCACHE.set(key,c);return c}
function paintedPlayer(px,py,s,dir,frame){const lk=st.look,sk=Math.max(0,Math.min(4,lk.skin|0));const view=dir==="up"?"b":dir==="left"||dir==="right"?"r":"f";
  if(!ok("pl_"+view+sk))return false;const c=paintedPlayerCanvas(view,sk,dir);const k=s/1.5,w=Math.round(c.width*k),h=Math.round(c.height*k);
  const x=Math.round(px+8*s-w/2),y=Math.round(py+15.6*s-h-(frame?k:0));
  cx.fillStyle="rgba(10,14,30,.3)";cx.beginPath();cx.ellipse(px+8*s,py+15.5*s,4*s/1.5*1.6,1.6*s/1.5*1.4,0,0,Math.PI*2);cx.fill();
  if(dir==="left"){cx.save();cx.translate(x+w,y);cx.scale(-1,1);cx.drawImage(c,0,0,w,h);cx.restore()}else cx.drawImage(c,x,y,w,h);return true}
drawPlayer=function(px,py,s,dir,frame){if(!PIX()||!inWorld())return _dp(px,py,s,dir,frame);if(st.playerArt!=="classic"&&paintedPlayer(px,py,s,dir,frame))return;outlined((x,y)=>_dp(x,y,s,dir,frame),px,py,s,.35)};
drawPerson=function(px,py,s,...a){if(!PIX()||!inWorld())return _dpe(px,py,s,...a);const w=window.VWALK;outlined((x,y)=>{window.VWALK=w;_dpe(x,y,s,...a)},px,py,s,.35)};
drawPet=function(k,px,py,s,t){if(!PIX()||!inWorld())return _dpet(k,px,py,s,t);outlined((x,y)=>_dpet(k,x,y,s,t),px,py,s,.35)};

/* ---------- gremlins: the generated creature for each species ---------- */
const _dm=drawMonster;
drawMonster=function(c,seed,color,boss){if(!PIX())return _dm(c,seed,color,boss);
  let i=SPECIES.findIndex((_,k)=>spSeed(k)===seed);if(i<0)i=Math.abs(Math.floor((seed-3)/7))%12;const k="g"+i;if(!ok(k))return _dm(c,seed,color,boss);
  const g=c.getContext("2d"),W=c.width,H=c.height,im=IMG[k];g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;
  const sc=Math.min(W/im.naturalWidth,H/im.naturalHeight)*(boss?.98:.9),w=im.naturalWidth*sc,h=im.naturalHeight*sc;
  g.drawImage(im,Math.round((W-w)/2),Math.round(H-h-H*.02),Math.round(w),Math.round(h));
  if(boss){g.save();g.globalCompositeOperation="source-atop";g.fillStyle=color;g.globalAlpha=.25;g.fillRect(0,0,W,H);g.restore();
    const cw=W*.3,x0=W/2-cw/2,y0=Math.max(2,H-h-H*.02-H*.1);g.fillStyle="#f2b72f";g.beginPath();g.moveTo(x0,y0+H*.1);g.lineTo(x0,y0);g.lineTo(x0+cw*.25,y0+H*.05);g.lineTo(x0+cw*.5,y0-H*.02);g.lineTo(x0+cw*.75,y0+H*.05);g.lineTo(x0+cw,y0);g.lineTo(x0+cw,y0+H*.1);g.closePath();g.fill();g.strokeStyle="#1c1622";g.lineWidth=Math.max(1,W/96);g.stroke()}
  c.style.imageRendering="pixelated"};

/* ---------- painted backgrounds for battles and conversation scenes ---------- */
const BG_BY_BUILDING={bmt:"bg_classroom",heritage:"bg_plaza",hq:"bg_family",mpf:"bg_office",pme:"bg_classroom",fin:"bg_plaza",orderly:"bg_cafe",sq:"bg_studio",gym:"bg_church",
 eoc:"bg_office",desk:"bg_office",drill:"bg_classroom",studio:"bg_studio",brief:"bg_classroom",comm:"bg_exam",bunker:"bg_warehouse",chapel:"bg_church",hangar:"bg_warehouse",
 board:"bg_exam",spire:"bg_spire",clinic:"bg_clinic",lounge:"bg_family",lib:"bg_classroom",bx:"bg_plaza",motor:"bg_street"};
const BG_BY_THEME={family:"bg_family",cafe:"bg_cafe",church:"bg_church",studio:"bg_studio",plaza:"bg_plaza",travel:"bg_cafetal",taxi:"bg_street",street:"bg_street",clinic:"bg_clinic",
 base:"bg_studio",office:"bg_office",classroom:"bg_classroom",airport:"bg_airport",warehouse:"bg_warehouse",spire:"bg_spire",exam:"bg_exam"};
function battleBg(){const b=battle;if(!b)return"bg_cafetal";if(b.mode==="wild")return b.ig?"bg_street":"bg_cafetal";if(b.mode==="medic")return"bg_clinic";if(b.mode==="mirror")return"bg_exam";
  if(b.mode==="boss"){const bl=BUILD.find(x=>x.chs&&x.chs.includes(b.ch));return(bl&&BG_BY_BUILDING[bl.id])||"bg_plaza"}
  if(typeof curB!=="undefined"&&curB)return BG_BY_BUILDING[curB.id]||"bg_plaza";return"bg_plaza"}
new MutationObserver(()=>{if(!PIX())return;const a=view.querySelector(".arena:not(.pixbg):not(.amini)");
  if(a&&(st.arena||"classic")==="classic"){const spire=!!view.querySelector("#spFoe"),k=spire?"bg_spire":typeof battle!=="undefined"&&battle?battleBg():"";if(k&&ok(k)){a.classList.add("pixbg");a.style.backgroundImage=`url(${PIXART[k]})`}}
  /* rooms without an arena get the painting as a header banner */
  const h1=view.querySelector(".stack > .row h1");if(h1&&!view.querySelector("canvas.scene-art")){const BANNER={"Bodega 13":"warehouse","El Examen":"exam"};const th=BANNER[h1.textContent.trim().split(/\s*[\r\n·]/)[0].trim()];
    if(th){h1.closest(".row").insertAdjacentHTML("afterend",`<canvas class="scene-art" data-theme="${th}" width="560" height="176"></canvas>`);window.paintScenes()}}
}).observe(view,{childList:true,subtree:true});
const _paint=window.paintScenes;
window.paintScenes=function(){if(!PIX())return _paint&&_paint();view.querySelectorAll("canvas.scene-art").forEach(c=>{const k=BG_BY_THEME[c.dataset.theme]||"bg_plaza";if(!ok(k))return;
  const g=c.getContext("2d"),im=IMG[k],W=c.width,H=c.height,sh=im.naturalWidth*H/W;g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);
  g.drawImage(im,0,Math.max(0,(im.naturalHeight-sh)*.55),im.naturalWidth,sh,0,0,W,H);c.classList.add("pixsprite")})};

/* ---------- Settings: art style ---------- */
const STYLES={pixel:"Pixel",smooth:"Smooth"};
const _rm=renderMenu;
renderMenu=function(){_rm.apply(this,arguments);const lb=$("#lookBtn");if(!lb||st.retro)return;
  lb.closest(".item").insertAdjacentHTML("afterend",`<div class="item"><div><span>Art style</span><div class="small muted">Pixel: hand-painted pixel art. Smooth: clean vector shapes.</div></div><button class="btn sm" id="artBtn">${STYLES[st.artStyle]||"Pixel"}</button></div>`);
  $("#artBtn").onclick=()=>{st.artStyle=st.artStyle==="pixel"?"smooth":"pixel";save();refreshSize();renderMenu()}};

if(typeof applyLook==="function"){const a0=applyLook;applyLook=function(){a0.apply(this,arguments);refreshSize()}}
/* ---------- named NPCs: painted sprites on the map and a portrait above the dialogue box ----------
   The NPC loop passes each NPC's look object (NLOOK[id]), which names it; NPCs without one get the default skin
   "#A0703A" and are matched by shirt color. The player and anyone else keep their own drawing. */
const LKID=new Map(Object.entries(typeof NLOOK==="object"?NLOOK:{}).map(([id,v])=>[v,id]));
const NOLOOK={};NPCS.forEach(n=>{if(!LKID.has(NLOOK[n.id]))NOLOOK[n.c]=n.id});
const npcAt=(shirt,skin,lk)=>{const id=lk?LKID.get(lk):skin==="#A0703A"?NOLOOK[shirt]:null;if(!id)return null;const n=NPCS.find(x=>x.id===id);return n&&n.c===shirt?id:null};
const _dpNpc=drawPerson;
drawPerson=function(px,py,s,shirt,dir,frame,...rest){const id=PIX()&&inWorld()?npcAt(shirt,rest[1],rest[2]):null;
  if(id&&ok("n_"+id)){
    const im=IMG["n_"+id],w=Math.round(im.naturalWidth*s),h=Math.round(im.naturalHeight*s),x=Math.round(px+8*s-w/2),y=Math.round(py+15.5*s-h-(frame?s*.5:0));
    cx.fillStyle="rgba(10,14,30,.3)";cx.beginPath();cx.ellipse(px+8*s,py+15.4*s,5*s,1.6*s,0,0,Math.PI*2);cx.fill();
    if(dir==="left"){cx.save();cx.translate(x+w,y);cx.scale(-1,1);cx.drawImage(im,0,0,w,h);cx.restore()}else cx.drawImage(im,x,y,w,h);return}
  return _dpNpc(px,py,s,shirt,dir,frame,...rest)};
{const who=document.getElementById("dlgWho"),dlg=document.getElementById("dlg");
 if(who&&dlg){document.head.insertAdjacentHTML("beforeend",`<style>.dlg-port{position:absolute;left:10px;bottom:calc(100% + 4px);height:104px;image-rendering:pixelated;pointer-events:none;filter:drop-shadow(0 3px 0 rgba(0,0,0,.45))}</style>`);
  const img=document.createElement("img");img.className="dlg-port";img.alt="";img.hidden=true;dlg.appendChild(img);
  const BYLEN=NPCS.slice().sort((a,b)=>b.n.length-a.n.length);
  const sync=()=>{const name=(who.textContent||"").trim();const n=BYLEN.find(x=>name.startsWith(x.n));const k=n&&"p_"+n.id;
    if(PIX()&&k&&ok(k)){img.src=PIXART[k];img.hidden=false}else img.hidden=true};
  new MutationObserver(sync).observe(who,{childList:true,characterData:true,subtree:true})}}

/* first sizing once the art has loaded */
const waitArt=setInterval(()=>{if(ready>=names.length){clearInterval(waitArt);refreshSize()}},100);
})();

