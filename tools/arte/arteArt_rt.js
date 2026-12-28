//@@ core
/* ---- the cast: who is drawn with what ---- */
const CAST=window.HZArteCast||{ids:{},guest:{},cloth:{}},half=v=>Math.round(v*2)/2,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const calm=(()=>{try{return matchMedia("(prefers-reduced-motion: reduce)")}catch(_){return{matches:false}}})();
const saving=()=>!!window.HZhalf;
const guests=new Map(),looks=new Map(),walks=new Map(),shapes=new Map();
const seed=id=>{let h=2166136261;for(const c of String(id))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
/* somebody nobody painted: a townsperson without a name, in the colours of their own id; never another neighbour */
function person(id){
 const c=CAST.ids[id];if(c)return c;let q=guests.get(id);if(q)return q;
 const n=seed(id),u=CAST.guest;q={body:u.body,portrait:u.portrait,tall:.95+(n>>>9)%11/100,tint:{cloth:u.cloth,hue:n%360,soft:.5,skin:.62+(n>>>16)%44/100}};guests.set(id,q);return q
}
const hero=()=>person("hero");
/* opaque parts of a painting at quarter size: where the feet and the head are, and what it covers */
function shape(im,r){
 const w=Math.max(1,Math.round(r[2]/4)),h=Math.max(1,Math.round(r[3]/4)),o={w,h,a:null,feet:.5,head:.5};
 try{const v=document.createElement("canvas");v.width=w;v.height=h;const g=v.getContext("2d",{willReadFrequently:true});g.drawImage(im,r[0],r[1],r[2],r[3],0,0,w,h);const d=g.getImageData(0,0,w,h).data;o.a=new Uint8Array(w*h);
  for(let i=0;i<o.a.length;i++)o.a[i]=d[i*4+3]>110?1:0;
  const mid=(a,b)=>{let lo=w,hi=-1;for(let y=a;y<b;y++)for(let x=0;x<w;x++)if(o.a[y*w+x]){if(x<lo)lo=x;if(x>hi)hi=x}return hi<0?.5:(lo+hi+1)/2/w};
  o.feet=mid(Math.floor(h*.88),h);o.head=mid(0,Math.ceil(h*.24))
 }catch(_){}
 return o
}
function shapeOf(sheet,id,z){let m=shapes.get(sheet);if(!m)shapes.set(sheet,m=new Map());let s=m.get(id);if(!s)m.set(id,s=shape(z.im,z.r));return s}
/* one recolour per person, painted once: the cloth moves to another hue, the skin to another depth */
function repaint(z,tint){
 const [,,w,h]=z.r,v=document.createElement("canvas");v.width=w;v.height=h;const g=v.getContext("2d");g.drawImage(z.im,z.r[0],z.r[1],w,h,0,0,w,h);
 try{const p=g.getImageData(0,0,w,h),d=p.data,[lo,hi,top=1]=tint.cloth||[1,0],k=tint.skin||1,inside=x=>lo<=hi?x>=lo&&x<=hi:x>=lo||x<=hi;
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const R=d[i]/255,G=d[i+1]/255,B=d[i+2]/255,mx=Math.max(R,G,B),mn=Math.min(R,G,B),l=(mx+mn)/2,c=mx-mn;if(c<.06)continue;
   let u=mx===R?((G-B)/c+6)%6:mx===G?(B-R)/c+2:(R-G)/c+4;u*=60;const s=c/(1-Math.abs(2*l-1)||1);
   if(tint.cloth&&s>.18&&l<=top&&inside(u)){const C=(1-Math.abs(2*l-1))*s*(tint.soft||1),H=((tint.hue%360)+360)%360/60,X=C*(1-Math.abs(H%2-1)),m=l-C/2,q=H<1?[C,X,0]:H<2?[X,C,0]:H<3?[0,C,X]:H<4?[0,X,C]:H<5?[X,0,C]:[C,0,X];d[i]=(q[0]+m)*255;d[i+1]=(q[1]+m)*255;d[i+2]=(q[2]+m)*255}
   else if(k!==1&&u>=10&&u<=38&&s>.25&&l>.3&&l<.86){d[i]=Math.min(255,d[i]*(.35+.65*k));d[i+1]=Math.min(255,d[i+1]*(.2+.8*k));d[i+2]=Math.min(255,d[i+2]*(.2+.8*k))}
  }g.putImageData(p,0,0)}catch(_){}
 return {im:v,r:[0,0,w,h]}
}
/* figures are kept on small canvases of their own, scaled once with the good filter: no large atlas is touched while the town is drawn */
const TALL=118;
function figure(im,r,s,ax,foot,full){const k=TALL/full,v=document.createElement("canvas");v.width=Math.ceil(r[2]*k);v.height=Math.ceil(r[3]*k);const g=v.getContext("2d");g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(im,r[0],r[1],r[2],r[3],0,0,r[2]*k,r[3]*k);return {im:v,r:[0,0,v.width,v.height],s,ax:ax*k,foot:foot*k+v.height-r[3]*k,full:TALL}}
/* a painting ready to draw: image, rectangle, pivot under the feet */
function look(c,part){
 let m=looks.get(c);if(!m)looks.set(c,m={});if(m[part])return m[part];
 const ref=c[part];if(!ref)return null;const i=ref.indexOf(":"),sheet=ref.slice(0,i),id=ref.slice(i+1),z=get(sheet,id);
 if(!z)return c.spare?look(c.spare,part):null;
 const s=shapeOf(sheet,id,z),q=c.tint?repaint(z,c.tint):{im:z.im,r:z.r};
 return m[part]=part==="body"?figure(q.im,q.r,s,s.feet*z.r[2],0,z.r[3]):{im:q.im,r:q.r}
}
function walk(c){
 const sheet=c.walk;if(!sheet||!sheets[sheet])return null;let f=walks.get(sheet);if(f)return f;f=[];
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){const id=row+"_"+col,z=get(sheet,id);if(!z)return null;const s=shapeOf(sheet,id,z);f.push(figure(z.im,z.r,s,s.head*z.r[2],assets[sheet].foot||0,175))}
 walks.set(sheet,f);return f
}
/* ---- motion: steps follow the ground covered, not the clock ---- */
const moves=new Map(),ROW={right:0,down:1,up:2,left:3};let spoken=null;
const toward=(dx,dy,d)=>!dx&&!dy?d:Math.abs(dx)>Math.abs(dy)?dx>0?"right":"left":dy>0?"down":"up";
function motion(place,a,t,P){
 const id=a.player?"hero":a.comp?"with "+a.id:a.id;let all=moves.get(place);if(!all)moves.set(place,all=new Map());let m=all.get(id);
 if(!m||t<m.t||t-m.t>700||Math.abs(a.x-m.x)+Math.abs(a.y-m.y)>3){m={x:a.x,y:a.y,t,gone:0,last:-1e9,on:false,foot:0,amp:0,turn:0,dir:a.dir||"down",n:seed(id)%628/100};all.set(id,m)}
 const dt=Math.min(64,t-m.t);let dx=a.x-m.x,dy=a.y-m.y,d=Math.hypot(dx,dy);
 if(a.comp&&d>0){const go=Math.min(d,Math.max(4,d*5.5)*dt/1000);dx*=go/d;dy*=go/d;d=go}
 m.x+=dx;m.y+=dy;m.t=t;
 if(d>.0004){if(!m.on){m.on=true;m.foot^=1;m.gone=m.foot?1:3}m.gone+=d*2.3;m.last=t}else if(t-m.last>90)m.on=false;
 m.amp+=((m.on?1:0)-m.amp)*(1-Math.exp(-dt/55));if(m.amp<.01)m.amp=0;
 let dir=a.dir||"down";if(a.comp)dir=d>.0004?toward(dx,dy,m.dir):P&&!m.on?toward(P.x-m.x,P.y-m.y,m.dir):m.dir;
 else if(!a.player&&spoken===a.id&&P){if(Math.abs(P.x-a.x)+Math.abs(P.y-a.y)<=1.7)dir=toward(P.x-a.x,P.y-a.y,dir);else spoken=null}
 m.dir=dir;const side=dir==="down"||dir==="left"?-1:1;
 if(!m.turn||calm.matches)m.turn=side;else m.turn=clamp(m.turn+(side-m.turn>0?1:-1)*Math.min(Math.abs(side-m.turn),dt/60),-1,1);
 return m
}
function paint(g,z,px,py,h,flip=1,sx=1,sy=1,lean=0){const r=z.r,k=h/z.full;g.save();g.translate(px,py);if(lean)g.rotate(lean);g.scale(k*flip*sx,k*sy);g.drawImage(z.im,r[0],r[1],r[2],r[3],-z.ax,z.foot-r[3],r[2],r[3]);g.restore()}
/* ---- behind a wall or a tree: how much of the player is covered, and the outline that shows through ---- */
const COLS=6,ROWS=12,hid=new Uint8Array(COLS*ROWS),body={on:false,z:null,x:0,y:0,h:44,n:0,flip:1,show:0};let hiding=false;
function stand(z,x,y,h){body.on=true;body.z=z;body.x=x;body.y=y;body.h=h;body.n=0;hid.fill(0);const s=z.s;if(!s.a){body.n=COLS*ROWS;return}
 for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const o=s.a[Math.min(s.h-1,Math.floor((j+.5)/ROWS*s.h))*s.w+Math.min(s.w-1,Math.floor((i+.5)/COLS*s.w))];if(o)body.n++;else hid[j*COLS+i]=2}
}
/* share of the player under this painting; keep=false only asks */
function cover(z,s,x,y,w,h,flip,keep){
 const b=body,k=b.h/b.z.full,r=b.z.r;if(!s.a||!b.n)return 0;let c=0;
 for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const q=j*COLS+i;if(hid[q]===2)continue;let u=(b.x+((i+.5)/COLS*r[2]-b.z.ax)*k-x)/w,v=(b.y+((j+.5)/ROWS*r[3]-r[3]+b.z.foot)*k-y)/h;if(u<0||u>=1||v<0||v>=1)continue;if(flip)u=1-u-1e-6;
  if(s.a[Math.floor(v*s.h)*s.w+Math.floor(u*s.w)]){c++;if(keep)hid[q]=1}}
 return c/b.n
}
function hidden(){let c=0;for(let i=0;i<hid.length;i++)if(hid[i]===1)c++;return body.n?c/body.n:0}
const ghosts=new Map();
function ghost(z){let v=ghosts.get(z);if(v)return v;const p=5,[x,y,w,h]=z.r;v=document.createElement("canvas");v.width=w+p*2;v.height=h+p*2;const g=v.getContext("2d");
 for(let i=0;i<16;i++)g.drawImage(z.im,x,y,w,h,p+Math.cos(i*Math.PI/8)*3.4,p+Math.sin(i*Math.PI/8)*3.4,w,h);
 g.globalCompositeOperation="source-in";g.fillStyle="#fff0bd";g.fillRect(0,0,v.width,v.height);g.globalCompositeOperation="destination-out";g.drawImage(z.im,x,y,w,h,p,p,w,h);
 g.globalCompositeOperation="source-over";g.globalAlpha=.62;g.drawImage(z.im,x,y,w,h,p,p,w,h);ghosts.set(z,v);return v}
function through(g,dt){
 const want=body.on&&hidden()>.3?1:0;body.show=calm.matches?want:body.show+(want-body.show)*(1-Math.exp(-dt/60));if(body.show<.02||!body.on)return;
 const z=body.z,k=body.h/z.full,v=ghost(z);g.save();g.globalAlpha=body.show;g.beginPath();g.ellipse(body.x,body.y,10,4.5,0,0,Math.PI*2);g.strokeStyle="#fff0bd";g.lineWidth=1.2;g.stroke();g.drawImage(v,body.x-(z.ax+5)*k,body.y-(z.r[3]-z.foot+5)*k,v.width*k,v.height*k);g.restore()
}
/* walls and leaves thin out while somebody stands behind them, and close again softly */
const thin=new Map();
function fade(key,on,dt,to){let v=thin.get(key);if(v==null){if(!on)return 1;v=1}const w=on?to:1;v=calm.matches?w:v+(w-v)*(1-Math.exp(-dt/70));if(!on&&v>.985){thin.delete(key);return 1}thin.set(key,v);return v}
/* ---- drawing order. A tile sorts by x+y, but a house is longer than a tile: whoever is past its south or east wall is in front ---- */
const pool=[],line=[];let used=0,mark=0;
function add(kind,d,x,y,w,h,l,t,r,b){const q=pool[used]||(pool[used]={});used++;q.kind=kind;q.d=d;q.x=x;q.y=y;q.x1=x+w;q.y1=y+h;q.l=l;q.t=t;q.r=r;q.b=b;q.big=w>1||h>1;q.seen=0;q.o=q.m=null;q.a=1;q.s="";return q}
const E=.12;
function after(a,b){const f=a.x>=b.x1-E||a.y>=b.y1-E,k=b.x>=a.x1-E||b.y>=a.y1-E;return f!==k?f:a.d>b.d}
let emit=null;
function visit(q,early){q.seen=mark;const all=early||q.big;for(let i=0;i<used;i++){const o=line[i];if(o.seen===mark||(!all&&!o.big)||o.l>=q.r||o.r<=q.l||o.t>=q.b||o.b<=q.t)continue;if(after(q,o))visit(o,true)}emit(q)}
function paintAll(fn){mark++;line.length=used;for(let i=0;i<used;i++)line[i]=pool[i];line.sort((a,b)=>a.d-b.d);emit=fn;for(let i=0;i<used;i++)if(line[i].seen!==mark)visit(line[i],false);emit=null}
/* where an actor stands on screen; the player rides on the unrounded camera so the figure never trembles against it */
const at=[0,0];
function spot(cam,x,y,free){if(free&&cam.fx!=null){at[0]=half(cam.fx+(x-y)*HW);at[1]=half(cam.fy+(x+y+1)*HH)}else{at[0]=half(cam.x+(x-y)*HW);at[1]=half(cam.y+(x+y+1)*HH)}return at}
//@@ character
function character(g,cam,a,t,m=null){
 const c=a.player?hero():person(a.id);m=m||motion("solo",a,t,null);spot(cam,m.x,m.y,a.player||a.comp);const px=at[0],py=at[1],f=walk(c);
 let h=a.player?44:40*(c.tall||1),z,flip=1,sx=1,sy=1,lean=0,bob=0;
 // In the diamond grid, +x is SE, +y SW, -y NE and -x NW.
 if(f)z=f[(ROW[m.dir]??0)*4+(m.on?Math.floor(m.gone)%4:0)];
 else{z=look(c,"body");flip=m.turn;flip=Math.abs(flip)<.2?.2*(Math.sign(flip)||1):flip}
 if(!z){A.character(g,cam,m.x,m.y,a,t);return}
 if(!calm.matches){
  if(!f&&m.amp){const s=Math.sin(m.gone*Math.PI/2),up=Math.abs(s);bob=-up*1.5*m.amp;if(!saving()){const land=(1-up)*(1-up)*m.amp;sy=1-.05*land;sx=1+.035*land;lean=(s*.032+.03*Math.sign(m.turn))*m.amp}}
  if(!saving()){const b=(1-m.amp)*Math.sin(t/620+m.n);sy*=1+.011*b;sx*=1-.004*b}
 }
 shadow(g,px,py+1,Math.min(17,z.r[2]*h/z.full*.52),4.4,.38);
 if(a.player){g.beginPath();g.ellipse(px,py,10,4.5,0,0,Math.PI*2);g.strokeStyle="#e8bf75a0";g.lineWidth=.9;g.stroke();stand(z,px,py,h)}
 paint(g,z,px,py+bob,h,flip,sx,sy,lean)
}
//@@ building
function houseId(b){return buildings[b.id]||["house","townhouse","culture","workshop"][hash(b.x,b.y)%4]}
/* the houses are painted flatter than the tile grid: standing on the south corner their base would cover the tiles along both walls, so they sit back on their own paving */
const back=b=>Math.max(4,4.8*Math.max(b.w,b.h)-8),HB=[0,0,0,0];
function houseBox(cam,b,id){const x=cam.x+(b.x+b.w/2-b.y-b.h/2)*HW,foot=half(cam.y+(b.x+b.w+b.y+b.h)*HH-back(b)),w=(b.w+b.h)*HW*.97,h=Math.min(w*ratio("exterior",id),id==="church"?154:id==="townhouse"||id==="culture"?152:137);HB[0]=x-w/2;HB[1]=foot-h;HB[2]=w;HB[3]=h;return HB}
function building(g,cam,b,near,t,seen=near?.54:1){
 const id=houseId(b),[x,y,w,h]=houseBox(cam,b,id),[px,py]=pt(cam,b.x+b.w/2,b.y+b.h/2);
 shadow(g,px+6,py+5-back(b)*.6,w*.52,Math.max(12,(b.w+b.h)*HH*.33),.42);
 g.save();g.globalAlpha=seen;
 if(!draw(g,"exterior",id,x,y,w,h,b.door==="top")){
   const z=29;A.box(g,cam,b.x,b.y,b.w,b.h,z,"#c3a58a",0,"#705642");
 }g.restore();
 // The real entry tile stays clear regardless of artwork perspective.
 if(near){let p=pt(cam,b.dx+.5,b.dy+.5);ellipse(g,p[0],p[1],7,3,"#e8ce8bc2")}
}
const treeSize={tree:[66,70],palm:[45,72],bush:[35,28],planter:[42,29],streetlamp:[18,53]};
function tree(g,cam,x,y,t,kind,seen=1){
 const [px,py]=pt(cam,x+.5,y+.5),[w,h]=treeSize[kind]||treeSize.tree;g.save();g.globalAlpha=Math.min(1,seen*1.4);shadow(g,px,py,Math.max(11,w*.27),5,.34);g.globalAlpha=seen;spriteAt(g,"details",kind,px,py,w,h);g.restore()
}
//@@ ambiance
const veils=new Map();
function veil(key,w,h,fn){let v=veils.get(key);if(!v||v.width!==Math.ceil(w)||v.height!==Math.ceil(h)){v=document.createElement("canvas");v.width=Math.ceil(w);v.height=Math.ceil(h);fn(v.getContext("2d"));veils.set(key,v)}return v}
function ambiance(g,w,h,t,night=false){
 g.drawImage(veil(night?"night":"day",w,h,c=>{const vign=c.createRadialGradient(w*.48,h*.38,Math.min(w,h)*.17,w*.5,h*.5,Math.max(w,h)*.75);vign.addColorStop(0,"#00000000");vign.addColorStop(1,night?"#0c1b34a5":"#1c14175c");c.fillStyle=vign;c.fillRect(0,0,w,h)}),0,0,w,h);
 if(!night&&!saving()&&!calm.matches){for(let i=0;i<11;i++){let x=(i*73+Math.sin(t*.0008+i)*21)%w,y=(i*37+t*.008)%h;ellipse(g,x<0?x+w:x,y,.6,.6,"#f7dca65a")}}
}
//@@ shadow
let blot=null;
function shadow(g,x,y,rx,ry,a=.24){
 if(!blot){blot=document.createElement("canvas");blot.width=blot.height=128;const c=blot.getContext("2d"),r=c.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,"rgba(23,19,16,1)");r.addColorStop(.58,"rgba(25,22,17,.6)");r.addColorStop(1,"rgba(23,19,16,0)");c.fillStyle=r;c.fillRect(0,0,128,128)}
 const o=g.globalAlpha;g.globalAlpha=o*a;g.drawImage(blot,x-rx,y-ry,rx*2,ry*2);g.globalAlpha=o
}
//@@ roomjobs
 used=0;hiding=false;const placeId=roomState.title||"room",P=actors.find(a=>a.player),gap=Math.min(64,Math.max(0,t-(roomT||0)));roomT=t;body.on=false;
 for(const o of objects){if(["rug","door","fishspot"].includes(o.type))continue;const ow=o.w||1,oh=o.h||1,cx=cam.x+(o.x+ow/2-o.y-oh/2)*HW,foot=cam.y+(o.x+ow+o.y+oh)*HH,sw=(ow+oh)*HW*.6+8;add("prop",o.x+o.y+(ow+oh)/2,o.x,o.y,ow,oh,cx-sw,foot-58,cx+sw,foot+6).o=o}
 for(const a of actors){if(state?.friend&&a.id===state.friend&&!roomState.actors.some(z=>z.id===a.id))a.comp=true;const m=motion(placeId,a,t,P);spot(cam,m.x,m.y);const q=add("actor",m.x+m.y+1,m.x+.2,m.y+.2,.6,.6,at[0]-20,at[1]-50,at[0]+20,at[1]+5);q.o=a;q.m=m}
 paintAll(q=>{if(q.kind==="actor")return character(g,cam,q.o,t,q.m);hiding=body.on;prop(g,cam,q.o,t);hiding=false});
 through(g,gap);
//@@ ground
/* the ground does not move: eight by eight tiles are painted once and reused until the map under them changes */
const SIDE=8,plots=new Map();let frameNo=0;
function plot(map,x0,y0,sum,c){
 const v=c?.v||document.createElement("canvas");v.width=(SIDE*2*HW+4)*2;v.height=(SIDE*2*HH+4)*2;const g=v.getContext("2d"),cam={x:SIDE*HW+2-(x0-y0)*HW,y:2-(x0+y0)*HH};g.setTransform(2,0,0,2,0,0);
 for(let y=y0;y<Math.min(map.length,y0+SIDE);y++)for(let x=x0;x<Math.min(map[y].length,x0+SIDE);x++)floorTile(g,cam,x,y,materialFor(map[y][x],x,y),0);
 return {v,sum,at:0}
}
function ground(g,cam,w,h,map,px,py,rad){
 frameNo++;let made=0;
 for(let y0=Math.max(0,Math.floor((py-rad)/SIDE)*SIDE);y0<Math.min(map.length,py+rad);y0+=SIDE)for(let x0=Math.max(0,Math.floor((px-rad)/SIDE)*SIDE);x0<Math.min(map[y0].length,px+rad);x0+=SIDE){
  const left=cam.x+(x0-y0-SIDE)*HW,top=cam.y+(x0+y0)*HH;if(left>w||left+SIDE*2*HW<0||top>h||top+SIDE*2*HH<0)continue;
  let sum=7;for(let y=y0;y<Math.min(map.length,y0+SIDE);y++){const row=map[y];for(let x=x0;x<Math.min(row.length,x0+SIDE);x++)sum=Math.imul(sum,31)+row[x].charCodeAt(0)|0}
  const key=y0*1024+x0;let c=plots.get(key);
  if(!c||c.sum!==sum){if(made>=2&&frameNo>1){for(let y=y0;y<Math.min(map.length,y0+SIDE);y++)for(let x=x0;x<Math.min(map[y].length,x0+SIDE);x++)floorTile(g,cam,x,y,materialFor(map[y][x],x,y),0);continue}made++;c=plot(map,x0,y0,sum,c);plots.set(key,c)}
  c.at=frameNo;g.drawImage(c.v,left-2,top-2,SIDE*2*HW+4,SIDE*2*HH+4)
 }
 if(plots.size>44){let old=null,k=0;for(const [q,c] of plots)if(!old||c.at<old.at){old=c;k=q}plots.delete(k)}
}
//@@ world
let camSmooth=null,camT=0,roomT=0;
function world(g,w,h,map,builds,npcs,player,opts={},t=0){
 if(!get("terrain","grass")||!get("exterior","cafe")||!get("characters","emily"))return A.world(g,w,h,map,builds,npcs,player,opts,t);
 const gap=Math.min(64,Math.max(0,t-camT));camT=t;
 let next={x:w*.5-(player.x-player.y)*HW,y:h*.55-(player.x+player.y)*HH};
 if(!camSmooth||calm.matches||Math.hypot(next.x-camSmooth.x,next.y-camSmooth.y)>130)camSmooth=next;else{const k=1-Math.exp(-gap/31);camSmooth.x+=(next.x-camSmooth.x)*k;camSmooth.y+=(next.y-camSmooth.y)*k}
 const cam={x:half(camSmooth.x),y:half(camSmooth.y),fx:camSmooth.x,fy:camSmooth.y};
 g.fillStyle="#486b5c";g.fillRect(0,0,w,h);const rad=Math.ceil((w/HW+h/HH)/2)+4,px=Math.round(player.x),py=Math.round(player.y);used=0;body.on=false;
 ground(g,cam,w,h,map,px,py,rad);
 for(let y=Math.max(0,py-rad);y<Math.min(map.length,py+rad);y++){const row=map[y];for(let x=Math.max(0,px-rad);x<Math.min(row.length,px+rad);x++){
   const v=row[x];if(v!=="#"&&v!=="."&&v!=="-"&&v!=="S"&&v!=="C"&&v!=="T"&&v!=="F")continue;
   const a=cam.x+(x-y)*HW,b=cam.y+(x+y+1)*HH;if(a< -90||a>w+90||b< -145||b>h+80)continue;let kind="",near=1;
   if(v==="#")kind=hash(x,y)%3===0?"palm":"tree";
   else if(v==="."){if(hash(x,y,6)%29!==0)continue;kind=hash(x,y)%2?"bush":"planter";near=clamp(Math.hypot(x-player.x,y-player.y)-.8,0,1);if(!near)continue}
   else if(v==="-"){if(hash(x,y,12)%31!==0)continue;kind="streetlamp"}
   if(kind){const s=treeSize[kind],q=add("tree",x+y+1,x,y,1,1,a-s[0]/2,b-s[1],a+s[0]/2,b+2);q.s=kind;q.a=near}
   else{const q=add("thing",x+y+1,x,y,1,1,a-22,b-50,a+22,b+12);q.s=v==="S"?"sign":v==="C"?"cart":v==="T"?"chest":"lamp"}
 }}
 for(const b of builds){const q=houseBox(cam,b,houseId(b));if(q[0]>w+20||q[0]+q[2]< -20||q[1]>h+20||q[1]+q[3]< -20)continue;add("house",b.x+b.y+(b.w+b.h)/2,b.x,b.y,b.w,b.h,q[0],q[1],q[0]+q[2],q[1]+q[3]).o=b}
 if(opts.path)for(const [x,y] of opts.path.slice(0,35)){let [a,b]=pt(cam,x+.5,y+.5);ellipse(g,a,b,2.4,1.35,"#ffe4a9c5")}
 for(let i=0,n=npcs.length+2;i<n;i++){const a=i<npcs.length?npcs[i]:i===npcs.length?player:opts.companion;if(!a)continue;const sx=cam.x+(a.x-a.y)*HW,sy=cam.y+(a.x+a.y)*HH;if(sx< -75||sx>w+75||sy< -50||sy>h+75)continue;
  if(a===opts.companion)a.comp=true;const m=motion("world",a,t,player);spot(cam,m.x,m.y,a.player||a.comp);const q=add("actor",m.x+m.y+1,m.x+.2,m.y+.2,.6,.6,at[0]-22,at[1]-54,at[0]+22,at[1]+5);q.o=a;q.m=m}
 paintAll(q=>{
  if(q.kind==="actor")return character(g,cam,q.o,t,q.m);
  if(q.kind==="thing"){hiding=body.on;things.x=q.x;things.y=q.y;things.type=q.s;prop(g,cam,things,t);hiding=false;return}
  const tr=q.kind==="tree",id=tr?q.s:houseId(q.o),sheet=tr?"details":"exterior";let on=false;
  if(body.on&&q.l<body.x+16&&q.r>body.x-16&&q.t<body.y&&q.b>body.y-body.h){const z=get(sheet,id);if(z)on=cover(z,shapeOf(sheet,id,z),q.l,q.t,q.r-q.l,q.b-q.t-(tr?2:0),!tr&&q.o.door==="top",true)>.12}
  const key=tr?q.y*1024+q.x:q.o.id||q.o;if(tr)tree(g,cam,q.x,q.y,t,id,q.a*fade(key,on,gap,.53));else building(g,cam,q.o,on,t,fade(key,on,gap,.54))
 });
 if(opts.night||opts.dusk){g.fillStyle=opts.night?"#17294457":"#a7613320";g.fillRect(0,0,w,h)}
 if(opts.rain){g.strokeStyle="#e0eff349";g.lineWidth=.7;g.beginPath();for(let i=0;i<47;i++){let x=(i*113+t*.055)%w,y=(i*71+t*.19)%h;g.moveTo(x,y);g.lineTo(x-4,y+12)}g.stroke()}
 ambiance(g,w,h,t,opts.night);through(g,gap);
//@@ portrait
const things={x:0,y:0,type:""};
function portrait(canvas,id){if(!canvas)return false;const c=!id||id==="player"?hero():person(id),g=canvas.getContext("2d"),w=canvas.width,h=canvas.height;g.clearRect(0,0,w,h);if(canvas.dataset?.flat!=="true"){let gr=g.createRadialGradient(w/2,h*.35,0,w/2,h*.5,w*.7);gr.addColorStop(0,"#5e765c");gr.addColorStop(1,"#172e34");g.fillStyle=gr;g.fillRect(0,0,w,h)}
 const z=look(c,"portrait")||look(c,"body");if(!z)return false;const r=z.r,k=Math.min(h*.98/r[3],w*1.12/r[2]);g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.drawImage(z.im,r[0],r[1],r[2],r[3],w/2-r[2]*k/2,h-r[3]*k,r[2]*k,r[3]*k);return true}
/* whoever is spoken to turns to the player and stays turned until the player leaves */
function face(n){const id=typeof n==="string"?n:n?.id;if(!id)return;spoken=id;try{const p=typeof n==="string"?null:n;if(p&&typeof P!=="undefined"&&mode==="world"){p.dir=toward(P.x-p.x,P.y-p.y,p.dir||"down");p.nt=performance.now()+6000}}catch(_){}}
function forget(){looks.clear();walks.clear();shapes.clear();ghosts.clear();plots.clear();tiles.clear()}
try{const oldTalkTo=talkTo;talkTo=function(n){face(n);return oldTalkTo.apply(this,arguments)}}catch(e){console.warn("Arte talk",e)}
