
/* ===== Vector style: smooth, rounded art for the HD look. Retro (Settings) keeps the original pixel art. =====
   Every draw function below wraps the original: in Retro it simply calls through. Colors still come from the
   map theme, outfit, hat and pet data, so every item in the shop gets the new style automatically. */
(function(){
const PI2=Math.PI*2, INK="#1d1b22", REDUCED=matchMedia("(prefers-reduced-motion: reduce)");
const still=()=>REDUCED.matches;
/* color helpers: mix a hex color toward black (amt<0) or white (amt>0) */
function hexRGB(h){if(typeof h!=="string"||h[0]!=="#")return null;if(h.length===4)h="#"+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1,7),16);return[n>>16&255,n>>8&255,n&255]}
function shade(h,amt){const c=hexRGB(h);if(!c)return h;const t=amt<0?0:255,a=Math.abs(amt);return"rgb("+c.map(v=>Math.round(v+(t-v)*a)).join(",")+")"}
function soft(h){const c=hexRGB(h);if(!c)return h;const m=(c[0]+c[1]+c[2])/3;return m<18?"#26262e":m>247?"#f6f4ee":h}  /* no pure black / pure white */
/* drawing primitives in tile units: (u) is one of 16 units across a tile */
let OX=0,OY=0,U=1;
const X=v=>OX+v*U, Y=v=>OY+v*U;
function at(px,py,s){OX=px;OY=py;U=s}
function ell(x,y,rx,ry,col,rot){cx.fillStyle=col;cx.beginPath();cx.ellipse(X(x),Y(y),Math.max(.01,rx*U),Math.max(.01,ry*U),rot||0,0,PI2);cx.fill()}
function circ(x,y,r,col){ell(x,y,r,r,col)}
function rr(x,y,w,h,r,col){cx.fillStyle=col;cx.beginPath();cx.roundRect(X(x),Y(y),w*U,h*U,r*U);cx.fill()}
function line(pts,w,col,cap){cx.strokeStyle=col;cx.lineWidth=w*U;cx.lineCap=cap||"round";cx.lineJoin="round";cx.beginPath();pts.forEach(([x,y],i)=>i?cx.lineTo(X(x),Y(y)):cx.moveTo(X(x),Y(y)));cx.stroke()}
function poly(pts,col){cx.fillStyle=col;cx.beginPath();pts.forEach(([x,y],i)=>i?cx.lineTo(X(x),Y(y)):cx.moveTo(X(x),Y(y)));cx.closePath();cx.fill()}
function path(fn,col){cx.fillStyle=col;cx.beginPath();fn({m:(x,y)=>cx.moveTo(X(x),Y(y)),l:(x,y)=>cx.lineTo(X(x),Y(y)),q:(a,b,x,y)=>cx.quadraticCurveTo(X(a),Y(b),X(x),Y(y)),c:(a,b,c2,d,x,y)=>cx.bezierCurveTo(X(a),Y(b),X(c2),Y(d),X(x),Y(y)),a:(x,y,r,s0,s1,ccw)=>cx.arc(X(x),Y(y),r*U,s0,s1,ccw)});cx.closePath();cx.fill()}
function shadow(x,y,rx,ry,a){ell(x,y,rx,ry,"rgba(10,12,30,"+(a||.26)+")")}

/* ---------- hats: ~30 shape types, each drawn from (main color, accent color) ---------- */
const HATSHAPE={};
NEWHAT.forEach(([k,,,sh,c,c2])=>{HATSHAPE[k]=[sh,c,c2]});
Object.keys(HATC).forEach(k=>{const m=/^h2(\d)(\w+)$/.exec(k);if(m&&PAL[+m[1]])HATSHAPE[k]=[m[2],HATC[k],PAL[+m[1]][3]]});
Object.assign(HATSHAPE,{patrol:["ballcap",HATC.patrol,"#2c3624"],ball:["ballcap",HATC.ball,"#e8eef7"],beret:["beret",HATC.beret,"#c9a227"],goldberet:["beret",HATC.goldberet,"#fff2b0"],
 crown:["crown2",HATC.crown,"#b22234"],helmet:["helmet",HATC.helmet,"#2e3228"],wheel:["wheel",HATC.wheel,"#c9a227"],wedge:["wedge",HATC.wedge,"#c0c4cc"],boonie:["boonie",HATC.boonie,"#5e5a40"],
 beanie:["beanie",HATC.beanie,"#3a3d44"],headset:["headset",HATC.headset,"#1a1a1a"],firehat:["firehat",HATC.firehat,"#c9a227"],santa:["santa",HATC.santa,"#f6f4ee"],viking:["viking",HATC.viking,"#e8e0c8"]});
function hatSpec(k){if(!k||k==="none"||!HATC[k])return null;return HATSHAPE[k]||["ballcap",HATC[k],shade(HATC[k],-.3)]}
function drawHat(spec,dir,b){if(!spec)return;const[sh,c0,c2]=spec,c=soft(c0),d=shade(c0,-.28),y=b,fx=dir==="left"?-1:dir==="right"?1:0;
  const dome=(r,col)=>path(p=>{p.m(8-r,4.6+y);p.a(8,4.6+y,r,Math.PI,0);p.l(8+r,4.9+y);p.l(8-r,4.9+y)},col);
  switch(sh){
   case"ballcap":dome(3.7,c);if(dir!=="up")ell(8+fx*3.2,4.9+y,dir==="down"?3.6:2.6,.9,d);circ(8,1.2+y,.5,soft(c2));break;
   case"beret":ell(7.6,2.6+y,4.3,1.9,c,-.12);circ(10.6,1.4+y,.55,soft(c2));break;
   case"helmet":case"pilot":dome(4.1,c);rr(3.9,3.6+y,8.2,1.3,.6,soft(c2));if(sh==="pilot"){line([[6.4,1.6+y],[6.4,3.2+y]],.5,d);line([[9.6,1.6+y],[9.6,3.2+y]],.5,d)}break;
   case"beanie":dome(3.8,c);rr(4.1,3.7+y,7.8,1.4,.7,soft(c2));circ(8,.6+y,.9,soft(c2));break;
   case"boonie":ell(8,4.3+y,5.6,1.2,d);dome(3.4,c);rr(4.7,3.2+y,6.6,.8,.4,soft(c2));break;
   case"wheel":rr(4,3+y,8,1.9,.7,soft(c2));ell(8,2.7+y,4.6,1.5,c);ell(8+fx*2,4.9+y,3.2,.7,INK);circ(8,2.6+y,.55,"#c9a227");break;
   case"wedge":path(p=>{p.m(4.5,4.2+y);p.q(8,.8+y,11.5,4.2+y)},c);circ(5.2,3.6+y,.4,soft(c2));break;
   case"cowboy":ell(8,4.2+y,6.4,1.3,d);path(p=>{p.m(5,4.3+y);p.c(5,-.2+y,11,-.2+y,11,4.3+y)},c);rr(5,3+y,6,.8,.3,soft(c2));break;
   case"tophat":ell(8,4.4+y,5,1,d);rr(5.3,-.6+y,5.4,5,.8,c);rr(5.3,2.6+y,5.4,.9,.2,soft(c2));break;
   case"chef":rr(5,2.6+y,6,2.2,.6,soft(c2));circ(6,1.4+y,1.8,soft("#ffffff"));circ(8,.8+y,2,soft("#ffffff"));circ(10,1.4+y,1.8,soft("#ffffff"));break;
   case"bandana":dome(3.7,c);if(dir!=="right")poly([[11.2,3.6+y],[13.4,2.8+y],[13,4.9+y]],c);circ(6.5,2.2+y,.45,soft(c2));circ(9.4,2.8+y,.45,soft(c2));break;
   case"goggles":dome(3.7,c);rr(4.1,3.4+y,7.8,1.1,.5,INK);if(dir!=="up"){circ(6.4,3.9+y,1.1,soft(c2));circ(9.6,3.9+y,1.1,soft(c2))}break;
   case"headset":line([[4.4,5.4+y],[4.6,2.2+y],[8,.9+y],[11.4,2.2+y],[11.6,5.4+y]],.8,soft(c2));rr(3.4,4.4+y,1.7,2.6,.8,c);rr(10.9,4.4+y,1.7,2.6,.8,c);if(dir!=="up")line([[11.8,6.6+y],[10.4,8.2+y]],.45,c);break;
   case"mohawk":path(p=>{p.m(6.6,3+y);p.q(8,-2+y,9.4,3+y)},c);path(p=>{p.m(7.2,1+y);p.q(8,-1.4+y,8.8,1+y)},soft(c2));break;
   case"party":poly([[5.4,3.4+y],[8,-2.4+y],[10.6,3.4+y]],c);line([[6.4,1.4+y],[9.6,1.4+y]],.5,soft(c2));circ(8,-2.4+y,.8,soft(c2));break;
   case"halo":cx.save();cx.strokeStyle=c;cx.lineWidth=.8*U;cx.beginPath();cx.ellipse(X(8),Y(-.4+y+Math.sin((animT||0)/500)*.3),3.4*U,1*U,0,0,PI2);cx.stroke();cx.restore();break;
   case"horns":path(p=>{p.m(4.6,3+y);p.q(3,0+y,4.4,-1+y);p.q(4.6,1.2+y,6,2.6+y)},c);path(p=>{p.m(11.4,3+y);p.q(13,0+y,11.6,-1+y);p.q(11.4,1.2+y,10,2.6+y)},c);break;
   case"wizard":ell(8,4.2+y,5.6,1.1,c);poly([[5,4+y],[8.6,-3+y],[11,4+y]],c);circ(8.4,.8+y,.6,soft(c2));break;
   case"antlers":[[-1,0],[1,0]].forEach(([sx])=>{line([[8+sx*2.6,3+y],[8+sx*4,-.4+y]],.7,c);line([[8+sx*3.4,.8+y],[8+sx*5,.2+y]],.6,c);line([[8+sx*3.8,-.2+y],[8+sx*3.4,-1.8+y]],.6,soft(c2))});break;
   case"pumpkin":ell(8,2.8+y,4.6,3,c);line([[8,-.4+y],[8.6,-1.2+y]],.7,"#3f6212");if(dir!=="up"){poly([[6,2.4+y],[7,1.6+y],[7.4,2.8+y]],INK);poly([[10,2.4+y],[9,1.6+y],[8.6,2.8+y]],INK)}break;
   case"crown2":poly([[4.8,3.6+y],[4.8,.6+y],[6.4,2+y],[8,0+y],[9.6,2+y],[11.2,.6+y],[11.2,3.6+y]],c);circ(8,2.4+y,.6,soft(c2));break;
   case"santa":path(p=>{p.m(4.4,4+y);p.q(7,-2+y,12.6,0+y);p.l(11.6,4+y)},c);rr(4,3.4+y,8,1.4,.7,soft(c2));circ(12.6,.2+y,.9,soft(c2));break;
   case"viking":dome(4,c);rr(4,3.4+y,8,1,.4,shade(c0,-.25));path(p=>{p.m(4.4,2.6+y);p.q(2,1+y,2.4,-1+y);p.q(3.6,.8+y,5.2,1.6+y)},soft(c2));path(p=>{p.m(11.6,2.6+y);p.q(14,1+y,13.6,-1+y);p.q(12.4,.8+y,10.8,1.6+y)},soft(c2));break;
   case"firehat":dome(4,c);ell(8,4.4+y,5.4,1,d);rr(7.3,.2+y,1.4,3.4,.6,soft(c2));break;
   default:dome(3.7,c)}}

/* ---------- hair styles for townspeople ---------- */
function drawHair(st_,col,dir,y){const c=soft(col),back=dir==="up";
  const cap=(r,lift)=>path(p=>{p.m(8-r,5.4+y);p.a(8,5.6+y,r,Math.PI*1.04,-Math.PI*.04);p.q(8,(lift||3.4)+y,8-r,5.4+y)},c);
  if(back){circ(8,5.4+y,3.6,c);if(st_==="bun")circ(8,1.8+y,1.4,c);if(st_==="braid")line([[8,8+y],[8,11.4+y]],1.1,c);if(st_==="long")rr(4.4,5+y,7.2,5.6,2.4,c);if(st_==="bald")circ(8,5.6+y,3.5,shade(col,.55));return}
  switch(st_){
   case"bald":ell(4.7,5.6+y,.7,1.1,c);ell(11.3,5.6+y,.7,1.1,c);break;
   case"fade":cap(3.6,3.9);break;
   case"curly":[[5,3.8],[6.4,2.6],[8,2.2],[9.6,2.6],[11,3.8]].forEach(([a,b])=>circ(a,b+y,1.5,c));break;
   case"bun":cap(3.7);circ(8,1.5+y,1.4,c);break;
   case"braid":cap(3.7);line([[dir==="left"?10.6:5.4,6+y],[dir==="left"?11.2:4.8,10.4+y]],1.1,c);break;
   case"long":cap(3.8);rr(4,4.6+y,1.6,5.6,.8,c);rr(10.4,4.6+y,1.6,5.6,.8,c);break;
   default:cap(3.7)}}

/* ---------- outfit patterns, drawn over the torso ---------- */
const UNIPAT={};
NEWUNI.forEach(r=>{UNIPAT[r[0]]=r[8]});
Object.keys(UNI).forEach(k=>{const m=/^u2\d(\w+)$/.exec(k);if(m)UNIPAT[k]=m[1]});
Object.assign(UNIPAT,{tee:"civ",bluetee:"civ",ocp:"civ",dcu:"civ",ghost:"civ",abu:"civ",mess:"suit",ussf:"civ",gold:"zip",ghillie:"dots",nightops:"stripe",parka:"zip",honor:"band",flight:"stripe2",
 pt:"stripe",blues:"suit",sweater:"stripe",passjk:"zip",coveralls:"zip",scrubs:"civ",sf:"vest",turnout:"stripe2",a2:"zip",dragon:"cape",astro:"badge"});
function drawPattern(pat,u,sk){const d=soft(u.d||"#ccc"),e=soft(u.e||u.d||"#ccc");
  switch(pat){
   case"stripe":rr(4.6,10.6,6.8,1.1,.3,d);break;
   case"stripe2":rr(4.6,9.9,6.8,.8,.3,d);rr(4.6,11.7,6.8,.8,.3,d);break;
   case"zip":line([[8,8.8],[8,13]],.45,d);rr(9.2,10.2,1.4,1,.3,e);break;
   case"vest":path(p=>{p.m(4.6,9);p.l(7.2,9);p.l(7.2,13.2);p.l(4.6,13.2)},d);path(p=>{p.m(8.8,9);p.l(11.4,9);p.l(11.4,13.2);p.l(8.8,13.2)},d);circ(6,11,.35,e);break;
   case"suit":poly([[6.4,8.6],[8,11],[9.6,8.6]],soft("#ffffff"));poly([[7.6,9.6],[8.4,9.6],[8.3,12.2],[8,12.7],[7.7,12.2]],e);line([[6.1,8.8],[7.6,11.6]],.6,d);line([[9.9,8.8],[8.4,11.6]],.6,d);break;
   case"armor":circ(5,9.2,1.3,d);circ(11,9.2,1.3,d);rr(6,10.4,4,2.2,.8,e);break;
   case"cape":break;
   case"dots":[[5.6,10],[8.4,10.8],[10.4,9.6],[6.4,12.2],[10,12.4]].forEach(([a,b],i)=>circ(a,b,.55,i%2?e:d));break;
   case"camo":[[5.6,10,1.2,.7],[9.4,12,1.4,.7],[10.4,9.6,.8,.6],[6.6,12.2,.9,.5]].forEach(([a,b,rx,ry],i)=>ell(a,b,rx,ry,i%2?e:d));break;
   case"sash":line([[5,9],[11,13]],1.1,d);break;
   case"badge":circ(9.6,10.4,.8,d);circ(9.6,10.4,.35,e);rr(4.6,12.2,6.8,.6,.3,e);break;
   case"band":rr(4.6,9.2,6.8,.7,.3,d);rr(4.6,12.2,6.8,.7,.3,d);break;
   case"civ":poly([[7,8.6],[8,9.6],[9,8.6]],sk);break;
   default:poly([[7,8.6],[8,9.6],[9,8.6]],d)}}

/* ---------- people ---------- */
/* walk: -1 standing; otherwise a 0..1 phase of the stride */
function person(px,py,s,o){at(px,py,s);const dir=o.dir||"down",t=animT||0;
  const ph=o.walk>=0?o.walk*PI2:0,sw=o.walk>=0?Math.sin(ph):0,lift=o.walk>=0?Math.abs(Math.sin(ph))*.55:0;
  const breath=o.walk>=0||still()?0:Math.sin(t/650+(o.seed||0))*.22,b=-lift+breath;
  const side=dir==="left"||dir==="right",fx=dir==="left"?-1:1;
  shadow(8,15.3,4.4,1.4);
  if(o.pat==="cape"){path(p=>{p.m(5,8.8+b);p.l(11,8.8+b);p.q(12.4,13+b,11.6,14.4);p.l(4.4,14.4);p.q(3.6,13+b,5,8.8+b)},soft(o.u.d))}
  const pants=soft(o.pants),shoe="#2a2a33";
  /* legs */
  const leg=(x,off,up)=>{line([[x,12.4+b],[x+off,14.4-up]],2,pants);ell(x+off+(side?fx*.35:0),14.9-up,1.15,.7,shoe)};
  if(side){leg(8,-sw*1.5*fx,0);leg(8,sw*1.5*fx,0)}
  else{leg(6.6,0,Math.max(0,sw)*.8);leg(9.4,0,Math.max(0,-sw)*.8)}
  /* arms behind torso for side view */
  const sleeve=o.short?o.skin:soft(o.shirt),hand=o.skin;
  const arm=(sx,ex,ey)=>{line([[sx,9.6+b],[ex,ey+b]],1.6,sleeve);if(o.short)line([[sx,9.4+b],[sx+(ex-sx)*.35,9.4+b+(ey-9.4)*.35]],1.7,soft(o.shirt));circ(ex,ey+b+.2,.8,hand)};
  if(side)arm(8-fx*.4,8-fx*.4-sw*1.6*fx,12.4);
  /* torso */
  rr(4.6,8.4+b,6.8,5,2.2,soft(o.shirt));
  cx.save();cx.beginPath();cx.roundRect(X(4.6),Y(8.4+b),6.8*U,5*U,2.2*U);cx.clip();rr(4.6,11.8+b,6.8,2,0,shade(o.shirt,-.12));OY+=b*U;drawPattern(o.pat,o.u||{},o.skin);OY-=b*U;cx.restore();
  rr(4.6,12.6+b,6.8,.9,.4,shade(o.pants,-.15));
  if(side)arm(8+fx*.4,8+fx*.4+sw*1.6*fx,12.4);
  else{arm(4.9,4.1-sw*.5,12.3+sw*.3);arm(11.1,11.9+sw*.5,12.3-sw*.3)}
  /* head */
  circ(8,5.6+b,3.55,o.skin);
  if(dir!=="up"){const ex=dir==="left"?-1.3:dir==="right"?1.3:0;
    if(side)ell(8+ex+fx*.2,5.9+b,.42,.62,INK);else{ell(6.7,5.9+b,.42,.62,INK);ell(9.3,5.9+b,.42,.62,INK)}
    ell(side?8+ex*1.6:6.2,7+b,.7,.38,"rgba(240,110,110,.28)");if(!side)ell(9.8,7+b,.7,.38,"rgba(240,110,110,.28)");}
  if(o.hair)drawHair(o.hair.s,o.hair.h,dir,b);
  if(o.hat)drawHat(o.hat,dir,b)}

const _drawPerson=drawPerson,_drawPlayer=drawPlayer,_drawPet=drawPet,_drawTile=drawTile,_drawBuilding=drawBuilding,_drawVehicle=drawVehicle,_drawMonster=drawMonster,_shopPreviews=shopPreviews,_renderMotor=renderMotor;
window.VWALK=-1;
drawPerson=function(px,py,s,shirt,dir,frame,hat,skin="#8D5524",lk){if(!HD())return _drawPerson(px,py,s,shirt,dir,frame,hat,skin,lk);
  const w=VWALK;VWALK=-1;
  person(px,py,s,{shirt,pants:shade(shirt,-.35),skin,dir,walk:w,seed:px*.013,hair:lk?{s:lk.s,h:lk.h}:{s:"short",h:"#1A1A1A"},hat:hat?["ballcap","#3D4A2F","#2c3624"]:null,pat:"plain",u:{d:shade(shirt,.25)}})};
drawPlayer=function(px,py,s,dir,frame){if(!HD())return _drawPlayer(px,py,s,dir,frame);
  const lk=st.look,u=UNI[lk.uni]||UNI.ocp,sk=SKINS[lk.skin]||SKINS[3];
  const inWorld=cx===cv.getContext("2d")&&mode==="world";
  const walk=inWorld&&P.moving&&!vehRide()&&!still()?((animT||0)/(vehDur()*2))%1:-1;
  const hs=hatSpec(lk.hat);
  person(px,py,s,{shirt:u.s,pants:u.p||shade(u.s,-.3),skin:sk,dir,walk,hair:hs?null:{s:"short",h:"#1A1A1A"},hat:hs,pat:UNIPAT[lk.uni]||"plain",u,short:UNIPAT[lk.uni]==="civ"})};

/* ---------- pets (face right) ---------- */
const PETV={
 dog:(c,h)=>{ell(7,11-h,4.6,2.6,c[0]);ell(7,10-h,3,1,shade(c[0],.12));line([[2.6,9.6-h],[1.6,7.6-h]],1.1,c[0]);
   [4.6,6.4,8.4,10].forEach((x,i)=>line([[x,12.4-h],[x,14.6]],1.2,i%2?shade(c[0],-.2):c[0]));circ(11.6,8.4-h,2.6,c[0]);ell(13.8,9.2-h,1.4,1,shade(c[0],.15));
   circ(14.9,8.9-h,.45,INK);ell(10.6,6.6-h,.9,1.6,c[1],-.4);circ(12.2,7.8-h,.4,INK);rr(9.4,10-h,1.2,1.4,.4,soft(c[2]))},
 cat:(c,h)=>{ell(7.4,11.6,4,2.2,c[0]);path(p=>{p.m(3.6,11);p.q(1,9+h*.5,2.2,5.6+h)},c[0]);line([[3.6,11],[2.2,7+h]],1,c[0]);
   [5,9.4].forEach(x=>line([[x,12.8],[x,14.6]],1.1,shade(c[0],-.15)));circ(11.6,9,2.5,c[0]);poly([[9.6,7.6],[10,5],[11.6,6.8]],c[0]);poly([[12,6.8],[13.4,5],[13.6,7.8]],c[0]);
   ell(12.6,9.2,.45,.6,soft(c[2]));line([[13.6,10],[15.4,9.6]],.25,shade(c[0],-.4));[6.2,8.2].forEach(x=>line([[x,10],[x,12.6]],.6,shade(c[1],0)))},
 bird:(c,h)=>{const w=h*1.2;ell(7.6,10,3.6,3,c[0]);path(p=>{p.m(5,9);p.q(2,8-w,1.6,11);p.q(4,11.4,6.4,10.6)},c[1]);circ(11,6.8,2.4,c[0]);poly([[13,6.4],[15.2,7],[13,7.8]],"#f2b72f");
   circ(11.6,6.2,.45,INK);ell(7.4,11,1.8,1,soft(c[2]));line([[7,12.8],[6.6,14.6]],.5,"#f2b72f");line([[8.6,12.8],[9,14.6]],.5,"#f2b72f")},
 owl:(c,h)=>{ell(8,9.6,3.6,4.4,c[0]);poly([[4.8,5.6],[5.6,3.6],[6.6,5.2]],c[1]);poly([[11.2,5.6],[10.4,3.6],[9.4,5.2]],c[1]);circ(6.6,7.6,1.4,soft("#ffffff"));circ(9.4,7.6,1.4,soft("#ffffff"));
   circ(6.8,7.7,.6,INK);circ(9.2,7.7,.6,INK);poly([[7.5,9],[8.5,9],[8,10]],soft(c[2]));ell(4.4,10.6+h*.4,.9,2.4,c[1]);ell(11.6,10.6+h*.4,.9,2.4,c[1]);ell(8,12,2,1.4,shade(c[0],.18))},
 bunny:(c,h)=>{ell(7,11.4-h,3.8,2.6,c[0]);circ(3.4,10.4-h,1,soft("#ffffff"));circ(11.4,8.6-h,2.4,c[0]);ell(10.6,4.4-h,.8,2.6,c[0],-.15);ell(12.4,4.4-h,.8,2.6,c[0],.15);
   ell(12.4,4.6-h,.35,1.6,soft(c[2]),.15);circ(12.4,8.2-h,.45,INK);circ(13.7,9.2-h,.35,"#e58aa8");ell(5.6,13.6,1.2,.6,shade(c[0],-.15));ell(9.2,13.6,1.2,.6,shade(c[0],-.15))},
 turtle:(c,h)=>{ell(12.6,10.6-h*.4,1.6,1.3,c[0]);circ(13.4,10.2-h*.4,.35,INK);[5,10].forEach(x=>ell(x,12.8,1.2,.9,c[0]));path(p=>{p.m(3.6,12);p.q(3.6,6.6,8,6.6);p.q(12.4,6.6,12.4,12)},soft(c[2]));
   [[6,9.6],[8,8.4],[10,9.6]].forEach(([a,b])=>circ(a,b,.9,shade(c[2],-.2)))},
 fox:(c,h)=>{path(p=>{p.m(4,10.4-h);p.q(-.4,9-h,.6,6.6-h);p.q(2.6,8-h,4.4,9.4-h)},c[0]);circ(.9,7-h,.8,soft(c[2]));ell(7.4,11-h,4.2,2.4,c[0]);ell(7.4,12-h,3,1,soft(c[2]));
   [[4.6,1],[6.4,0],[8.6,1],[10.2,0]].forEach(([x,bk])=>line([[x,12.4-h],[x,14.6]],1.3,bk?shade(c[0],-.25):c[0]));ell(7.4,12-h,3,1,soft(c[2]));circ(11.8,8.6-h,2.4,c[0]);poly([[10.4,7],[10.8,4.4],[12.2,6.4]].map(([a,b])=>[a,b-h]),c[0]);poly([[12.4,6.4],[13.8,4.6],[13.8,7.4]].map(([a,b])=>[a,b-h]),c[0]);
   poly([[13.4,8.4-h],[15.6,9.2-h],[13.4,10-h]],c[0]);circ(15.4,9.2-h,.35,INK);circ(12.6,8-h,.4,INK)},
 bot:(c,h)=>{rr(3.4,12,9.2,2.8,1.4,"#33343c");[5,8,11].forEach(x=>circ(x,13.4,.7,"#5b5d68"));rr(4.6,7.6,6.8,4.6,1.6,soft(c[0]));rr(5.8,4.4,4.4,3.4,1.4,soft(c[1]));
   circ(8,6,.8,soft(c[2]));line([[11.4,9],[13.6,7.4-h]],.6,"#8d909c");circ(13.8,7.2-h,.6,"#8d909c");rr(6,9,4,1,.4,shade(c[0],-.25))},
 drone:(c,h)=>{const y=-h*.8;shadow(8,14.4,3,.8,.18);rr(5.6,7+y,4.8,2.4,1.2,soft(c[0]));line([[5.6,7.4+y],[2.6,6+y]],.6,soft(c[1]));line([[10.4,7.4+y],[13.4,6+y]],.6,soft(c[1]));
   const sp=(animT||0)/40;[2.6,13.4].forEach(x=>ell(x,5.6+y,2.2*Math.abs(Math.cos(sp)),.45,soft(c[2])));circ(8,9.6+y,.6,"#ff4b55")},
 dragon:(c,h)=>{path(p=>{p.m(4.4,10);p.q(.6,10.4,.4,8)},c[0]);line([[4.4,10.4],[.8,9.4]],1,c[0]);path(p=>{p.m(6,9);p.q(4,3+h,8.6,4.6+h);p.q(8,7,9,9)},soft(c[1]));
   ell(7.6,10.8,3.6,2.4,c[0]);[5.6,9.6].forEach(x=>ell(x,13.2,1.1,.9,shade(c[0],-.2)));circ(11.6,7.6,2.3,c[0]);poly([[10.6,5.8],[11,3.8],[11.8,5.6]],soft(c[2]));poly([[12.2,5.6],[13.2,4],[13.2,6.2]],soft(c[2]));
   circ(12.4,7.2,.4,INK);ell(13.8,8.4,1.2,.8,c[0]);circ(15.2,8.4,.5,"#ff8a2a")},
 slime:(c,h)=>{const sq=h*.8;path(p=>{p.m(3.4,14);p.q(3,8-sq,8,7.6-sq);p.q(13,8-sq,12.6,14)},c[0]);ell(8,14,4.6,.8,shade(c[0],-.2));ell(6,9.8-sq,1.2,.7,"rgba(255,255,255,.45)");
   ell(6.6,11.4,.45,.65,INK);ell(9.4,11.4,.45,.65,INK)},
 ghost:(c,h)=>{const y=Math.sin((animT||0)/420)*.6;path(p=>{p.m(4.4,13+y);p.l(4.4,8+y);p.a(8,8+y,3.6,Math.PI,0);p.l(11.6,13+y);p.q(10.7,12+y,9.8,13+y);p.q(8.9,12+y,8,13+y);p.q(7.1,12+y,6.2,13+y);p.q(5.3,12+y,4.4,13+y)},soft(c[0]));
   ell(6.8,8.6+y,.55,.9,soft(c[2]));ell(9.2,8.6+y,.55,.9,soft(c[2]))},
 hamster:(c,h)=>{ell(8,11.6-h*.5,3.6,3,c[0]);ell(8,12.6-h*.5,2.2,1.6,soft(c[2]));circ(5.4,8.8-h*.5,.9,c[1]);circ(10.6,8.8-h*.5,.9,c[1]);ell(9.6,10.6-h*.5,.4,.55,INK);ell(6.4,10.6-h*.5,.4,.55,INK);circ(8,11.6-h*.5,.35,"#e58aa8")},
 penguin:(c,h)=>{ell(8,9.8,3.4,4.6,c[0]);ell(8,10.6,2.3,3.4,soft(c[1]));ell(4.6,10.4+h*.5,.8,2.4,c[0],.3);ell(11.4,10.4+h*.5,.8,2.4,c[0],-.3);circ(9,6.8,.4,INK);
   poly([[9.6,7.4],[11.6,7.8],[9.6,8.2]],soft(c[2]));ell(6.6,14.4,1.1,.5,soft(c[2]));ell(9.4,14.4,1.1,.5,soft(c[2]))},
 frog:(c,h)=>{ell(8,11.6-h,4.4,2.6,c[0]);circ(5.8,8.6-h,1.4,c[0]);circ(10.2,8.6-h,1.4,c[0]);circ(5.8,8.4-h,.6,INK);circ(10.2,8.4-h,.6,INK);
   line([[6.4,11.6-h],[8,12.4-h],[9.6,11.6-h]],.4,shade(c[0],-.35));ell(3.6,13.6,1.4,.7,c[0]);ell(12.4,13.6,1.4,.7,c[0]);ell(8,13.4,3,.6,shade(c[1],0))},
 snake:(c,h)=>{line([[2.4,12.8],[5,12],[7.6,12.8-h*.4],[10.4,12],[12.6,10.8-h*.6]],1.8,c[0]);[[4,12.3],[7.2,12.6],[10,12.1]].forEach(([a,b])=>circ(a,b,.45,soft(c[1])));
   ell(13.4,10.4-h*.6,1.7,1.2,c[0]);circ(14,10-h*.6,.35,INK);line([[15,10.6-h*.6],[16,10.8-h*.6]],.25,soft(c[2]))},
 bear:(c,h)=>{ell(7.4,10.6,4.8,3,c[0]);[4.6,6.8,8.8,10.6].forEach(x=>rr(x-.9,12.2,1.8,2.6,.8,shade(c[0],-.2)));circ(12,7.4,2.8,c[0]);circ(10.4,5,1,c[0]);circ(13.8,5.2,1,c[0]);
   ell(14,8.2,1.3,.9,soft(c[2]));circ(14.8,8,.4,INK);circ(12.6,6.8,.4,INK)},
 goose:(c,h)=>{ell(7,11,3.8,2.4,c[0]);line([[9.6,10],[10.6,6+h*.4],[11,4+h*.4]],1.4,"#26262e");circ(11.2,4+h*.4,1.4,"#26262e");rr(10.4,4.8+h*.4,1.4,.8,.3,"#f6f4ee");
   poly([[12.4,3.8+h*.4],[14,4.3+h*.4],[12.4,4.8+h*.4]],"#3a3a40");line([[6,13],[6,14.8]],.5,"#3a3a40");line([[8,13],[8,14.8]],.5,"#3a3a40")}};
const LEGACYPET={rex:["dog",["#8B5A2B","#2B2B2B","#1D3E8C"]],whiskers:["cat",["#E8913A","#C06A20","#2a2a33"]],goose:["goose",["#8C7B6A","#6B5A4A","#1A1A1A"]],
 falcon:["bird",["#6B5A4A","#8C7B6A","#d8c8b0"]],eagle:["bird",["#4A2E1A","#5A3A22","#f6f4ee"]],bot:["bot",["#C9A227","#3A3F4A","#FF3B3B"]],raven:["bird",["#26262e","#232733","#3a3f4a"]]};
drawPet=function(k,px,py,s,t){if(!HD())return _drawPet(k,px,py,s,t);const P0=PETS[k];let spec=P0&&P0.tpl&&PETV[P0.tpl]?[P0.tpl,P0.c]:LEGACYPET[k];
  if(!spec||!PETV[spec[0]])return _drawPet(k,px,py,s,t);
  at(px,py,s);if(spec[0]!=="drone"&&spec[0]!=="ghost")shadow(8,15,4,1.2,.22);
  const hop=still()?0:Math.abs(Math.sin((t||0)/300*Math.PI/2))*.9;
  PETV[spec[0]](spec[1].map(soft),hop)};

/* ---------- world tiles ---------- */
const FLOWERS=["#f9a8d4","#fde68a","#f6f4ee","#c4b5fd"];
drawTile=function(t,x,y,px,py,s){if(!HD())return _drawTile(t,x,y,px,py,s);
  at(px,py,s);const M=MAPTH[st.theme.map]||MAPTH.day,h=hash(x,y),tm=animT||0;
  const base=c=>{cx.fillStyle=c;cx.fillRect(Math.floor(px),Math.floor(py),Math.ceil(16*s)+1,Math.ceil(16*s)+1)};
  if(t==="."||t==="S"||t==="C"||t==="T"||t==="F"||t==="#"){base(M.g);
    if(h%3===0)ell(2+h%11,3+(h>>4)%10,2.6,1.2,M.g2);
    if(h%4===1){const a=2+(h>>6)%11,b=4+(h>>9)%9;line([[a,b+1.2],[a-.6,b-.4]],.5,M.g3);line([[a,b+1.2],[a+.7,b-.2]],.5,M.g3)}
    if(t==="."&&h%17===3){const a=3+(h>>3)%10,b=3+(h>>7)%10,fc=FLOWERS[(h>>11)%FLOWERS.length];[0,1.6,3.2,4.8].forEach(k=>circ(a+Math.cos(k)*.7,b+Math.sin(k)*.7,.55,fc));circ(a,b,.4,"#f2b72f")}}
  if(t===","){base(M.tall);for(let i=0;i<3;i++){const bx=2.5+((h>>(i*5))%11),by=7+((h>>(i*3+2))%6),sw=still()?0:Math.sin(tm/700+x*.9+y*.6+i)*.8;
    [-1.2,0,1.2].forEach((o,j)=>{cx.fillStyle=j===1?M.blade:shade(M.blade,-.15);cx.beginPath();cx.moveTo(X(bx+o-.5),Y(by+3));cx.quadraticCurveTo(X(bx+o+sw*.5),Y(by),X(bx+o*1.6+sw),Y(by-3.2+Math.abs(o)*.6));cx.quadraticCurveTo(X(bx+o+sw*.5+.3),Y(by),X(bx+o+.5),Y(by+3));cx.fill()})}}
  if(t==="="){base(M.road);if((x===17||x===18)&&y!==13&&y!==14){if(y%2===0)rr(x===17?14.6:-.6,3.6,2,6.8,1,M.line)}else if(y===13||y===14){if(x%2===0)rr(3.6,y===13?14.6:-.6,6.8,2,1,M.line)}
    if(h%7===2)circ(3+h%10,3+(h>>5)%10,.5,shade(M.road,.08))}
  if(t==="-"){base(M.path);[[0,0],[1,1]].forEach((_,i)=>{const a=2+((h>>(i*6))%12),b=2+((h>>(i*6+3))%12);ell(a,b,1,.7,M.path2)});rr(0,-.2,16,1,.5,shade(M.path,-.06))}
  if(t==="#"){shadow(9.4,15,6.4,2,.24);rr(6.8,9.4,2.4,6.2,1.1,soft(M.trunk));circ(5.2,8,4.2,M.t1);circ(10.8,8,4.2,M.t1);circ(8,4.8,4.8,M.t1);
    circ(6.4,4.4,2.4,M.t2);circ(9.2,3.2,1.2,shade(M.t2,.2))}
  if(t==="S"){shadow(8,15.2,3,.9);rr(7.1,8,1.8,7.4,.8,"#7a5636");rr(2,2.6,12,7.2,1.8,"#e2d3ad");rr(2,8.4,12,1.4,.7,"#c4b48c");line([[4.4,5],[11.6,5]],.8,"#7a5636");line([[4.4,7],[9.6,7]],.8,"#7a5636")}
  if(t==="C"){shadow(8,15.3,5.6,1.1);rr(2.6,4.4,10.8,9,2,"#b8402f");rr(4.4,6,7.2,3.6,1.2,"#2a2a33");rr(2.6,10.4,10.8,1.4,.6,"#f1ece2");circ(5,14,1.4,"#2a2a33");circ(11,14,1.4,"#2a2a33");
    rr(2,2.6,12,2.2,1,"#f2b72f");if(!still()){const k=(tm/900)%1;ell(8,1.6-k*2,.9,1.2,"rgba(255,255,255,"+(.5-k*.5).toFixed(2)+")")}}
  if(t==="T"){const open=st.chests.includes((CHESTS.find(c=>c.x===x&&c.y===y)||{}).id);shadow(8,15,6,1.1);
    if(open){rr(2,8.4,12,6.4,1.6,"#6b4e36");rr(2.6,3.6,10.8,3.6,1.6,"#5a4232");rr(3,9.6,10,1.6,.6,"#3a2e24")}
    else{rr(2,7,12,7.8,1.8,"#9a6534");path(p=>{p.m(2,9);p.q(2,4.6,8,4.6);p.q(14,4.6,14,9)},"#b97b3e");rr(2,8.6,12,1,.4,"#6e4422");rr(6.8,8,2.4,3,.8,"#f2b72f")}}
  if(t==="F"){shadow(8,15.3,2.4,.8);rr(7.2,.4,1.4,15.2,.7,"#c9ccd3");circ(7.9,.6,.9,"#e8c547");const wv=still()?0:tm/400;
    const flag=(y0,h0,col)=>path(p=>{p.m(8.6,y0);for(let i=0;i<=4;i++)p.l(8.6+i*1.6,y0+Math.sin(wv+i*.9)*.5);for(let i=4;i>=0;i--)p.l(8.6+i*1.6,y0+h0+Math.sin(wv+i*.9)*.5)},col);
    flag(1.2,4.6,"#B22234");flag(2.3,1.1,"#f6f4ee");path(p=>{p.m(8.6,1.2);p.l(11.8,1.2+Math.sin(wv+1.8)*.5);p.l(11.8,3.4+Math.sin(wv+1.8)*.5);p.l(8.6,3.4)},"#3C3B6E")}
};

/* ---------- buildings: clay-tile roofs, arched doors, flower boxes ---------- */
drawBuilding=function(b,ox,oy,s){if(!HD())return _drawBuilding(b,ox,oy,s);
  const px=(b.x*T-ox)*s,py=(b.y*T-oy)*s,Wu=b.w*T,Hu=b.h*T;at(px,py,s);
  shadow(Wu/2+3,Hu+.6,Wu/2+2,3.2,.28);
  rr(0,2,Wu,Hu-2,2.4,soft(b.col));
  rr(0,Hu-3,Wu,3,1.2,shade(b.col,-.18));
  const roof=soft(b.roof);rr(-1.2,0,Wu+2.4,7,2.6,roof);
  for(let i=-1;i<Wu+1;i+=3.2)path(p=>{p.m(i,6.4);p.a(i+1.6,6.4,1.6,Math.PI,0,true)},shade(b.roof,-.18));
  rr(-1.2,0,Wu+2.4,1.6,1,shade(b.roof,.14));
  const lit=isNight();
  for(let i=0;i<b.w;i++){if(b.x+i===b.dx)continue;const wy=(b.door==="bottom"?17.5:Hu-15),wx=i*T+3.6;
    rr(wx-.6,wy-.6,10,8.2,1.6,shade(b.col,.35));rr(wx,wy,8.8,7,1.2,lit?"#ffd98a":"#a9cde9");line([[wx+4.4,wy],[wx+4.4,wy+7]],.6,shade(b.col,.35));
    if(!lit)rr(wx+.8,wy+.8,2.2,1,.4,"rgba(255,255,255,.55)");
    rr(wx-.8,wy+7.2,10.4,1.4,.6,"#7a5636");[1.4,3.4,5.6,7.6].forEach((k,j)=>circ(wx+k+.4,wy+7,.8,FLOWERS[(i+j)%FLOWERS.length]));
    if(lit)HDL.push([X(wx+4.4),Y(wy+3.5)])}
  const dx=(b.dx-b.x)*T,dy=(b.dy-b.y)*T+(b.door==="bottom"?3.4:0);
  path(p=>{p.m(dx+3,dy+12.6);p.l(dx+3,dy+4);p.a(dx+8,dy+4,5,Math.PI,0);p.l(dx+13,dy+12.6)},"#4a2f1c");
  line([[dx+8,dy+.6],[dx+8,dy+12.6]],.4,"#3a2414");circ(dx+10.6,dy+8,.6,"#f2b72f");
  const fs=Math.max(8,Math.round(7.2*s));cx.font=`700 ${fs}px "Chakra Petch", sans-serif`;cx.textAlign="center";cx.textBaseline="middle";
  /* name plate: a dark pill behind the label keeps it readable on any roof color (contrast, WCAG 1.4.3) */
  const lab=b.n,en=HZGL.title(b.n),f2=Math.max(7,Math.round(fs*.78));
  const w1=cx.measureText(lab).width;cx.font=`600 ${f2}px system-ui, sans-serif`;const w2=en?cx.measureText(en).width:0;
  const pw=Math.max(w1,w2)/U+5,ph=en?12.4:7.4;rr(Wu/2-pw/2,-.4,pw,ph,3.2,"rgba(14,18,34,.78)");
  cx.font=`700 ${fs}px "Chakra Petch", sans-serif`;cx.fillStyle="#f6f4ee";cx.fillText(lab,X(Wu/2),Y(3.4));
  if(en){cx.font=`600 ${f2}px system-ui, sans-serif`;cx.fillStyle="#f2d998";cx.fillText(en,X(Wu/2),Y(8.8))}
  if(b.chs.length&&b.chs.filter(c=>ROUTE.includes(c)).every(chDone)){circ(Wu-5,11,3.2,"#f2b72f");line([[Wu-6.5,11],[Wu-5.3,12.2],[Wu-3.4,9.8]],.9,"#1c1302")}};

/* ---------- rides ---------- */
drawVehicle=function(k,px,py,s,dir,t,layer){if(!HD())return _drawVehicle(k,px,py,s,dir,t,layer);if(!k||k==="walk")return;
  cx.save();if(dir==="left"){cx.translate(px+16*s,0);cx.scale(-1,1);px=0}at(px,py,s);const spin=still()?0:(t||0)/90;
  const wheel=(x,y,r)=>{circ(x,y,r,"#2a2a33");circ(x,y,r*.45,"#9aa3b5")};
  if(layer==="under"){
   if(k==="skate"){rr(1.6,14.6,12.8,1.2,.6,"#c46a1c");circ(3.6,16.2,.8,"#2a2a33");circ(12.4,16.2,.8,"#2a2a33")}
   if(k==="bike"){wheel(2.4,14,2.2);wheel(13.6,14,2.2);line([[2.4,14],[6.6,10.4],[11.6,10.4],[13.6,14]],.7,"#b22234");line([[6.6,10.4],[8,14]],.6,"#b22234");circ(1.6,10.6,1.2,"#c9a227")}
   if(k==="scooter"){rr(2,14.6,11,1.2,.6,"#38bdf8");circ(3,16,.9,"#2a2a33");circ(12.4,16,.9,"#2a2a33")}
   if(k==="segway"){rr(4,14.8,8,1,.5,"#2a2a33");wheel(2.6,14.6,1.6);wheel(13.4,14.6,1.6)}
   if(k==="golf"||k==="tug"){wheel(2.6,15.4,1.6);wheel(13.4,15.4,1.6)}
   if(k==="moto"){wheel(2.4,14,2.2);wheel(13.6,14,2.2)}
   if(k==="hover"||k==="jetpack")shadow(8,16.4,4.6,.9,.22);
   if(k==="jetpack"&&dir!=="down"){rr(4.6,8,6.8,5.4,1.6,"#4b5563")}}
  else{
   if(k==="scooter"){line([[12.6,15],[12.6,7]],.7,"#9aa3b5");line([[11.2,7],[14,7]],.7,"#2a2a33")}
   if(k==="segway"){line([[8,15],[8,9]],.8,"#6b7280");line([[5.6,8.6],[10.4,8.6]],.8,"#2a2a33")}
   if(k==="golf"){rr(-.4,-.2,16.8,1.4,.7,"#2e7d32");line([[.2,.6],[.2,10]],.6,"#9aa3b5");line([[15.8,.6],[15.8,10]],.6,"#9aa3b5");rr(-.4,10,16.8,4.4,1.6,"#f1ece2");rr(-.4,11,16.8,.8,.3,"#2e7d32");circ(14.6,9.6,.7,"#fde68a")}
   if(k==="tug"){rr(-.4,10,16.8,4.4,1.6,"#e8c547");rr(-.4,11,16.8,.8,.3,"#2a2a33");line([[14,10],[14,6]],.6,"#555");if(!still())ell(14,5.2-(t/400%1)*1.5,.6,.8,"rgba(160,160,160,.5)")}
   if(k==="moto"){rr(2.6,10.6,10.8,3.4,1.6,"#b22234");rr(3.6,10.6,3.6,1.2,.5,"#f1ece2");line([[12,8],[13.6,8.2],[13.4,11]],.7,"#9aa3b5")}
   if(k==="hover"){rr(1.6,15.6,12.8,1.4,.7,"#7c3aed");rr(3,16.8,10,.7,.35,Math.floor(spin)%2?"#c4b5fd":"#a78bfa")}
   if(k==="jetpack"){if(dir==="down"){rr(3.6,9,1.4,3.6,.6,"#4b5563");rr(11,9,1.4,3.6,.6,"#4b5563")}
     const fl=still()?1:1+Math.sin(spin*3)*.3;[[5.6],[10.4]].forEach(([x])=>{ell(x,16.6+fl*.6,.9,1.4*fl,"#f97316");ell(x,16.2+fl*.4,.5,.8*fl,"#fde68a")})}}
  cx.restore()};

/* ---------- gremlins: the same seeded shape, melted into a smooth blob ---------- */
drawMonster=function(c,seed,color,boss){if(!HD())return _drawMonster(c,seed,color,boss);
  const g=c.getContext("2d"),n=boss?12:9,R=rng(seed*2654435761),W=c.width,H=c.height,px=W/(n+2);g.clearRect(0,0,W,H);
  const grid=[];for(let y=0;y<n;y++){grid[y]=[];for(let x=0;x<Math.ceil(n/2);x++){const edge=y===0||y===n-1;grid[y][x]=R()<(edge?.3:.62)}}
  const on=(x,y)=>y>=0&&y<n&&x>=0&&x<n&&grid[y][x<Math.ceil(n/2)?x:n-1-x];
  const m=document.createElement("canvas");m.width=W;m.height=H;const mg=m.getContext("2d");mg.filter=`blur(${(px*.6).toFixed(1)}px)`;mg.fillStyle="#000";
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(on(x,y)){mg.beginPath();mg.arc((x+1.5)*px,(y+1.5)*px,px*.7,0,PI2);mg.fill();if(on(x+1,y))mg.fillRect((x+1.5)*px,(y+1.5-.45)*px,px,px*.9);if(on(x,y+1))mg.fillRect((x+1.5-.45)*px,(y+1.5)*px,px*.9,px)}
  const id=mg.getImageData(0,0,W,H),d=id.data;for(let i=3;i<d.length;i+=4){const a=d[i];d[i]=a<96?0:a>150?255:Math.round((a-96)/54*255)}
  const body=document.createElement("canvas");body.width=W;body.height=H;const bg=body.getContext("2d");bg.putImageData(id,0,0);bg.globalCompositeOperation="source-in";bg.fillStyle=soft(color);bg.fillRect(0,0,W,H);
  const rim=document.createElement("canvas");rim.width=W;rim.height=H;const rg=rim.getContext("2d");rg.putImageData(id,0,0);rg.globalCompositeOperation="source-in";rg.fillStyle=shade(color,-.5);rg.fillRect(0,0,W,H);
  const o=Math.max(1,W/64);[[o,0],[-o,0],[0,o],[0,-o]].forEach(([a,b2])=>g.drawImage(rim,a,b2));g.drawImage(body,0,0);
  g.save();g.globalCompositeOperation="source-atop";g.fillStyle=shade(color,-.22);g.beginPath();g.ellipse(W/2,H*.95,W*.55,H*.32,0,0,PI2);g.fill();
  g.fillStyle="rgba(255,255,255,.22)";g.beginPath();g.ellipse(W*.38,H*.3,W*.16,H*.09,-.5,0,PI2);g.fill();g.restore();
  const ey=Math.floor(n*.35),lx=(Math.floor(n/2)-2+1.6)*px,rx2=(Math.ceil(n/2)+1.6)*px,eyY=(ey+1.6)*px,er=px*.78;
  [lx,rx2].forEach(x=>{g.fillStyle="#f6f4ee";g.beginPath();g.ellipse(x,eyY,er,er*1.1,0,0,PI2);g.fill();g.fillStyle=INK;g.beginPath();g.arc(x+er*.15,eyY+er*.2,er*.5,0,PI2);g.fill();g.fillStyle="#f6f4ee";g.beginPath();g.arc(x+er*.32,eyY,er*.16,0,PI2);g.fill()});
  g.strokeStyle=shade(color,-.55);g.lineWidth=Math.max(1,px*.22);g.lineCap="round";g.beginPath();g.arc(W/2,eyY+er*1.5,px*.6,.2*Math.PI,.8*Math.PI);g.stroke();
  if(boss){g.fillStyle="#f2b72f";g.beginPath();const cxm=W/2,w=px*3.4,y0=px*1.4;g.moveTo(cxm-w/2,y0);g.lineTo(cxm-w/2,y0-px);g.lineTo(cxm-w/4,y0-px*.4);g.lineTo(cxm,y0-px*1.3);g.lineTo(cxm+w/4,y0-px*.4);g.lineTo(cxm+w/2,y0-px);g.lineTo(cxm+w/2,y0);g.closePath();g.fill();
    g.fillStyle="#b22234";g.beginPath();g.arc(cxm,y0-px*.35,px*.28,0,PI2);g.fill()}
  c.style.imageRendering="auto"};

/* ---------- shop and garage previews: draw at 4x so the vector art stays crisp ---------- */
shopPreviews=function(){if(!HD())return _shopPreviews();
  view.querySelectorAll("[data-look]").forEach(c=>{const k=c.dataset.look,L0=LOOKS[k];c.width=c.height=72;const g=c.getContext("2d");const o=cx,keep={uni:st.look.uni,hat:st.look.hat};cx=g;st.look[L0.t]=k;try{drawPlayer(4,4,4,"down",0)}finally{cx=o;st.look.uni=keep.uni;st.look.hat=keep.hat}});
  view.querySelectorAll("[data-petp]").forEach(c=>{c.width=c.height=72;const g=c.getContext("2d");const o=cx;cx=g;try{drawPet(c.dataset.petp,4,4,4,0)}finally{cx=o}})};
renderMotor=function(){_renderMotor.apply(this,arguments);if(!HD())return;
  view.querySelectorAll("[data-veh]").forEach(c=>{const k=c.dataset.veh;c.width=80;c.height=88;const g=c.getContext("2d");const o=cx;cx=g;const L=k==="jetpack"?3:k==="hover"?1:0;
    try{drawVehicle(k,8,12,4,"right",0,"under");drawPlayer(8,12-L*4,4,"right",0);drawVehicle(k,8,12-L*4,4,"right",0,"over")}finally{cx=o}})};

/* ---------- smooth camera: follows with a short ease instead of snapping ---------- */
const CAM={x:null,y:null,t:0};
window.camFollow=function(tx,ty,t){if(!HD()||still()){CAM.x=tx;CAM.y=ty;CAM.t=t;return[tx,ty]}
  const dt=Math.min(64,Math.max(0,t-CAM.t));CAM.t=t;
  if(CAM.x===null||Math.abs(tx-CAM.x)>48||Math.abs(ty-CAM.y)>48){CAM.x=tx;CAM.y=ty}
  const k=1-Math.exp(-dt/70);CAM.x+=(tx-CAM.x)*k;CAM.y+=(ty-CAM.y)*k;return[CAM.x,CAM.y]};
})();

