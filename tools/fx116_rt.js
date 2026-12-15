/* fx116: toys and action for fun on the world map. Everything is opt-in play, nothing is graded, nothing is random-for-reward.
   Research basis (game-eras-craft/references/fun-and-depth.md): toys before games (Wright), juice and feedback (Swink; Jonasson and Purho),
   competence and autonomy (SDT), curiosity gaps (Loewenstein) for hidden postcards, emergent little reactions (NPCs answer a dance, pigeons scatter).
   1 ⚽ ball + moving goalkeeper on the pitch near the start (kick by walking into it)
   2 🕊️ pigeon flocks that scatter when you run at them and drift back
   3 💃 E or LB: dance; nearby people cheer in Costeño, close pigeons bob along
   4 🏃 hold Shift or RB: run (faster steps, dust)
   5 📮 10 hidden postcards with a Cartagena fact each; all 10 throws a fiesta
   6 🥁 Tambores: drum pads (A S D F, tap, or LB RB LT RT), cumbia or champeta backing, and a copy-the-rhythm round
   7 🎆 a secret code sets off fireworks */
(function(){
"use strict";
if(window.HZ116ok)return;
const G=()=>{st.f116=st.f116||{};const g=st.f116;g.gol=g.gol||0;g.pal=g.pal||0;g.baile=g.baile||0;g.jam=g.jam||0;g.post=g.post||[];g.simon=g.simon||0;g.ataj=g.ataj||0;return g};
let saveT=0;const saveSoon=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{save()}catch(e){}},800)};
const RM=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const TS=16;
const solidAt=(x,y)=>{try{if(!MAP[y]||MAP[y][x]==null)return true;if(MAP[y][x]==="D")return true;return blocked(x,y)}catch(e){return true}};
const wallAt=(x,y)=>{try{if(!MAP[y]||MAP[y][x]==null)return true;const t=MAP[y][x];if(t==="D")return true;return blocked(x,y)&&!npcAt(x,y)}catch(e){return true}};
const npcOn=(x,y)=>{try{return npcAt(x,y)}catch(e){return null}};
const inWorld=()=>typeof mode!=="undefined"&&mode==="world";

/* ---------------- sound (synth only, follows the game's sound switch) ---------------- */
function A(){if(!st.sound)return null;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==="suspended")actx.resume();return actx}catch(e){return null}}
let NB=null;
function nbuf(a){if(NB)return NB;NB=a.createBuffer(1,a.sampleRate*1,a.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return NB}
function noise(dur,vol,ftype,freq,when,q){const a=A();if(!a)return;const t=a.currentTime+(when||0);const s=a.createBufferSource();s.buffer=nbuf(a);const f=a.createBiquadFilter();f.type=ftype||"bandpass";f.frequency.value=freq||1000;f.Q.value=q||1;const g=a.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);s.stop(t+dur+.02)}
function osc(f0,f1,dur,vol,type,when){const a=A();if(!a)return;const t=a.currentTime+(when||0);const o=a.createOscillator();o.type=type||"sine";o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=a.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.02)}
const DR={
  alegre(w){osc(230,150,.16,.32,"sine",w);noise(.05,.18,"bandpass",2400,w,2)},
  llamador(w){osc(120,70,.22,.42,"sine",w);noise(.03,.12,"lowpass",900,w)},
  maracas(w){noise(.07,.16,"highpass",6000,w);noise(.05,.1,"highpass",7000,(w||0)+.06)},
  palmas(w){noise(.03,.26,"bandpass",1500,w,1.4);noise(.04,.2,"bandpass",1300,(w||0)+.012,1.4)},
  kick(w){osc(110,42,.24,.5,"sine",w)},
  snare(w){noise(.12,.22,"bandpass",1800,w,.8);osc(190,150,.07,.12,"triangle",w)}
};
const SND={
  kick(){osc(150,55,.12,.32,"sine");noise(.03,.16,"bandpass",1200)},
  bonk(){osc(320,200,.06,.1,"square")},
  gol(){[523,659,784,1046,1318].forEach((f,i)=>osc(f,0,.16,.07,"square",i*.09));noise(1.3,.09,"bandpass",900,.1,.6)},
  ataja(){osc(300,140,.18,.12,"triangle");noise(.08,.14,"lowpass",700)},
  flap(){for(let i=0;i<6;i++)noise(.05,.07,"bandpass",900+i*60,i*.06,1.2);osc(430,380,.12,.05,"sine",.1);osc(420,370,.14,.05,"sine",.28)},
  spark(){[1568,2093,2637,3136].forEach((f,i)=>osc(f,0,.12,.05,"triangle",i*.07))},
  dance(){DR.llamador(0);DR.palmas(.18);DR.alegre(.27);DR.llamador(.36);DR.palmas(.54);DR.alegre(.63);DR.alegre(.72)},
  whistle(){osc(500,1700,.7,.04,"sine")},
  boom(){noise(.7,.3,"lowpass",420);osc(80,40,.4,.2,"sine")}
};

/* ---------------- particles (world px) ---------------- */
const PT=[];
function add(p){if(PT.length<420)PT.push(p)}
function floater(wx,wy,text,color,size){add({k:"text",x:wx,y:wy,vx:0,vy:-14,life:1.6,max:1.6,text,color:color||"#ffe08a",size:size||7})}
function confetti(wx,wy,n){const C=["#f2c230","#2f6fde","#d7263d","#3fb56b","#ff8fc7","#ffffff"];for(let i=0;i<(RM?Math.min(n,10):n);i++){const a=Math.random()*Math.PI*2,v=30+Math.random()*70;add({k:"conf",x:wx,y:wy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-50,g:120,life:1.4+Math.random(),max:2.4,color:C[i%C.length],r:Math.random()*6})}}
function dust(wx,wy){for(let i=0;i<3;i++)add({k:"dust",x:wx+(Math.random()*8-4),y:wy,vx:Math.random()*16-8,vy:-6-Math.random()*8,life:.45,max:.45})}
function stepP(dt){for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.life-=dt;if(p.life<=0){PT.splice(i,1);continue}if(p.g)p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k==="conf")p.r+=dt*8}}

/* ---------------- reachable tiles, then places for toys ---------------- */
let R=null,FIELD=null,FLOCKS=[],SPOTS=[];
function reach(){const sx=P.x,sy=P.y,seen=new Uint8Array(MW*MH),q=[sx+sy*MW];seen[q[0]]=1;
  for(let h=0;h<q.length;h++){const i=q[h],x=i%MW,y=(i/MW)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=nx+ny*MW;if(seen[j])continue;const t=MAP[ny][nx];if(t==="D"||wallAt(nx,ny))continue;seen[j]=1;q.push(j)}}
  return seen}
const ok=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&R[x+y*MW]===1;
const hsh=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0};
function findField(){let best=null;
  for(let y=2;y<MH-3;y++)for(let x=2;x<MW-3;x++){let good=true;for(let j=-2;j<=2&&good;j++)for(let i=-2;i<=2;i++){if(!MAP[y+j]||MAP[y+j][x+i]!==","||!ok(x+i,y+j)){good=false;break}}
    if(!good)continue;const d=Math.abs(x-P.x)+Math.abs(y-P.y);if(!best||d<best.d)best={x,y,d}}
  if(!best)return null;let gx=best.x-2;while(gx-1>0&&[-1,0,1].every(j=>MAP[best.y+j][gx-1]===","))gx--;
  return {gx,gy:best.y,bx:gx+2,by:best.y}}
function pickFlocks(){const out=[];const far=(x,y,d)=>out.every(f=>Math.abs(f.ax-x)+Math.abs(f.ay-y)>=d);
  for(let y=1;y<MH-1;y+=2)for(let x=1;x<MW-1;x+=2){if(out.length>=16)break;const t=MAP[y][x];if(!".#=-:".includes(t))continue;
    let good=true;for(let j=-1;j<=1&&good;j++)for(let i=-1;i<=1;i++)if(!ok(x+i,y+j)||npcOn(x+i,y+j)){good=false;break}
    if(!good)continue;if(FIELD&&x>=FIELD.gx-3&&x<=FIELD.gx+6&&Math.abs(y-FIELD.gy)<4)continue;if(Math.abs(x-P.x)+Math.abs(y-P.y)<3)continue;
    if(hsh(x,y)%5)continue;if(!far(x,y,10))continue;out.push({ax:x,ay:y})}
  return out.map(f=>({ax:f.ax,ay:f.ay,state:"ground",t:0,birds:[0,1,2,3,4].map(i=>{const ox=f.ax*TS+(hsh(f.ax+i,f.ay)%28)-6,oy=f.ay*TS+(hsh(f.ax,f.ay+i)%22)-2;return {hx:ox,hy:oy,x:ox,y:oy,z:0,vx:0,vy:0,vz:0,face:i%2?1:-1,peck:Math.random()*3,hop:0}})}))}
/* postcards: by water, the fountain, the coffee carts, then quiet corners; spread out and reachable */
const CARDS=[
  ["Torre del Reloj","La Torre del Reloj es la puerta principal de la ciudad amurallada.","The Clock Tower is the main gate into the walled city."],
  ["Las murallas","Las murallas de Cartagena miden unos once kilómetros.","Cartagena's walls run about eleven kilometres."],
  ["Palenqueras","Las palenqueras venden fruta con vestidos de colores. Su tradición viene de San Basilio de Palenque.","Palenqueras sell fruit in bright dresses. Their tradition comes from San Basilio de Palenque."],
  ["San Basilio de Palenque","Palenque fue fundado por gente que escapó de la esclavitud. Allí todavía se habla palenquero.","Palenque was founded by people who escaped slavery. Palenquero is still spoken there."],
  ["Castillo San Felipe","El Castillo San Felipe de Barajas es la fortaleza más grande que España construyó en América.","San Felipe de Barajas is the largest fortress Spain built in the Americas."],
  ["Champeta","La champeta nació en Cartagena y Palenque, con guitarras y ritmos de África.","Champeta was born in Cartagena and Palenque, with African guitars and rhythms."],
  ["Arepa de huevo","La arepa de huevo se fríe, se abre, se le mete un huevo y se fríe otra vez.","An arepa de huevo is fried, opened, filled with an egg and fried again."],
  ["Getsemaní","Getsemaní es el barrio de los murales. En la Plaza de la Trinidad la gente se junta de noche.","Getsemaní is the mural neighbourhood. People gather in Plaza de la Trinidad at night."],
  ["¡Ajá!","En la costa, «ajá» sirve para casi todo: sí, ¿y qué?, ¿cómo así? y hola.","On the coast, «ajá» does nearly everything: yes, so what?, how come? and hello."],
  ["Gabo","Gabriel García Márquez vivió en Cartagena. La ciudad aparece en «El amor en los tiempos del cólera».","Gabriel García Márquez lived in Cartagena. The city is in «Love in the Time of Cholera»."]
];
function pickSpots(){const out=[];const far=(x,y,d)=>out.every(s=>Math.abs(s.x-x)+Math.abs(s.y-y)>=d);const nb=(x,y,ch)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>MAP[y+dy]&&MAP[y+dy][x+dx]===ch);
  const tiles=[];for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++)if(ok(x,y)&&MAP[y][x]!=="D"&&!nb(x,y,"D")&&!(x===P.x&&y===P.y))tiles.push([x,y,hsh(x*7,y*13)]);
  tiles.sort((a,b)=>a[2]-b[2]);
  const pass=(test,n,d)=>{for(const[x,y]of tiles){if(out.length>=n)return;if(test(x,y)&&far(x,y,d)&&!(FIELD&&x>=FIELD.gx-2&&x<=FIELD.gx+5&&Math.abs(y-FIELD.gy)<4))out.push({x,y})}};
  pass((x,y)=>nb(x,y,"~"),4,14);pass((x,y)=>nb(x,y,"F"),5,6);pass((x,y)=>nb(x,y,"C"),7,10);pass((x,y)=>nb(x,y,"S"),8,12);pass(()=>true,10,12);pass(()=>true,10,6);
  return out.slice(0,10).map((s,i)=>({x:s.x,y:s.y,id:i}))}
function setup(){if(R)return true;try{if(!inWorld()||typeof MAP==="undefined"||!MAP.length)return false;R=reach();FIELD=findField();
  if(FIELD){B.x=FIELD.bx;B.y=FIELD.by}FLOCKS=pickFlocks();SPOTS=pickSpots();return true}catch(e){R=null;return false}}

/* ---------------- ball and keeper ---------------- */
const B={x:0,y:0,vx:0,vy:0,z:0,vz:0,roll:0,rest:0,lastKick:0,combo:0,resetAt:0};
const K={x:0,dir:1,speed:1.2,saveT:0};
function kick(dx,dy,power){const now=performance.now();if(now-B.lastKick<180)return;B.lastKick=now;const sp=power||6;B.vx=dx*sp;B.vy=dy*sp;B.vz=40;B.combo++;SND.kick();
  if(B.combo>=3)floater(B.x*TS+8,B.y*TS-4,B.combo+" toques","#ffffff",6);dust(B.x*TS+8,B.y*TS+12)}
function ballStep(dt,now){if(!FIELD)return;
  if(B.resetAt&&now>B.resetAt){B.resetAt=0;B.x=FIELD.bx;B.y=FIELD.by;B.vx=B.vy=0;B.combo=0;dust(B.x*TS+8,B.y*TS+12)}
  /* the player's foot: stepping into the ball, or standing on it */
  try{const d=DIRS[P.dir]||[0,0];const bx=Math.round(B.x),by=Math.round(B.y);const mv=P.fx||P.fy;
    if(!B.resetAt&&((mv&&P.x+d[0]===bx&&P.y+d[1]===by&&Math.abs(B.x-bx)<.45&&Math.abs(B.y-by)<.45)||(P.x===bx&&P.y===by))&&Math.hypot(B.vx,B.vy)<3)kick(d[0],d[1],running()?8.5:6.5)}catch(e){}
  if(B.resetAt)return;
  /* keeper slides across the goal mouth */
  K.x+=K.dir*K.speed*dt;if(K.x>1){K.x=1;K.dir=-1}if(K.x<-1){K.x=-1;K.dir=1}
  const sp=Math.hypot(B.vx,B.vy);
  if(sp<.15){B.vx=B.vy=0;B.combo=0;B.rest+=dt;if(B.rest>14&&Math.abs(B.x-FIELD.bx)+Math.abs(B.y-FIELD.by)>6){B.rest=0;B.resetAt=now+10}return}
  B.rest=0;const f=Math.exp(-1.15*dt);B.vx*=f;B.vy*=f;B.roll+=sp*dt;
  B.vz-=260*dt;B.z+=B.vz*dt;if(B.z<0){B.z=0;B.vz=Math.abs(B.vz)>30?-B.vz*.35:0}
  let nx=B.x+B.vx*dt,ny=B.y+B.vy*dt;
  /* goal line */
  const gl=FIELD.gx-.5;
  if(B.vx<0&&B.x>=gl&&nx<gl&&Math.abs(ny-FIELD.gy)<=1.45){
    if(Math.abs(ny-(FIELD.gy+K.x))<.5){B.vx=Math.abs(B.vx)*.7;B.vy+=(ny-(FIELD.gy+K.x))*3;nx=gl+.05;K.saveT=now+700;G().ataj++;saveSoon();SND.ataja();floater((FIELD.gx-.5)*TS+8,(FIELD.gy+K.x)*TS-6,"¡Atajó!","#9fd2ff",7)}
    else{B.x=gl-.3;B.y=ny;B.vx=B.vy=0;B.z=0;const g=G();g.gol++;saveSoon();SND.gol();confetti((FIELD.gx-1)*TS+8,FIELD.gy*TS+8,46);
      floater((FIELD.gx-.5)*TS+8,(FIELD.gy-1)*TS,"¡GOOOL!","#ffe08a",10);B.resetAt=now+1600;K.speed=Math.min(3,1.2+g.gol*.12);
      if(g.gol===1||g.gol%5===0)cheer(FIELD.gx,FIELD.gy,["¡Golazo!","¡Eso, mi llave!","¡Qué pierna!"]);return}}
  /* walls bounce, people kick it back */
  const tx=Math.round(nx),ty=Math.round(B.y);if(!(tx===P.x&&ty===P.y)&&solidAt(tx,ty)){const n=npcOn(tx,ty);B.vx=-B.vx*(n?1.1:.55);nx=B.x;if(n)bubble(n,["¡Toma!","¡Ahí va!","¡Pásala!"][(B.combo+tx)%3]);else SND.bonk()}
  const ux=Math.round(nx),uy=Math.round(ny);if(!(ux===P.x&&uy===P.y)&&solidAt(ux,uy)){const n=npcOn(ux,uy);B.vy=-B.vy*(n?1.1:.55);ny=B.y;if(n)bubble(n,["¡Toma!","¡Ahí va!","¡Pásala!"][(B.combo+uy)%3]);else SND.bonk()}
  B.x=nx;B.y=ny}

/* ---------------- people react ---------------- */
const BUB=new Map();
function bubble(n,text){BUB.set(n,{text,until:performance.now()+2000})}
function near(x,y,r){try{return NPCS.filter(n=>npcHere(n)&&Math.abs(n.x-x)+Math.abs(n.y-y)<=r)}catch(e){return []}}
function cheer(x,y,lines){near(x,y,6).slice(0,4).forEach((n,i)=>bubble(n,lines[i%lines.length]))}

/* ---------------- pigeons ---------------- */
function flockStep(f,dt,now,px,py){const cx=f.ax*TS+8,cy=f.ay*TS+8,dist=Math.hypot(px-cx,py-cy);
  if(f.state==="ground"){const bob=DN.on&&dist<4.5*TS;for(const b of f.birds){b.peck-=dt;if(b.peck<0)b.peck=1+Math.random()*2.5;
      b.hop=bob?Math.abs(Math.sin(now/140+b.hx))*3:0;if(Math.random()<dt*.5){b.face=-b.face;b.x=b.hx+(Math.random()*8-4)}}
    if(dist<(running()?3.4:2.6)*TS){f.state="fly";f.t=1.8;SND.flap();G().pal+=f.birds.length;saveSoon();
      for(const b of f.birds){const a=Math.atan2(b.y-py,b.x-px)+(Math.random()-.5)*.9,v=70+Math.random()*50;b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v*.6;b.vz=55+Math.random()*30;b.face=b.vx<0?-1:1}}}
  else if(f.state==="fly"){f.t-=dt;for(const b of f.birds){b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt}if(f.t<0){f.state="away";f.t=7+Math.random()*4}}
  else if(f.state==="away"){f.t-=dt;if(f.t<0&&dist>3.5*TS){f.state="land";f.t=1.6;for(const b of f.birds){b.sx=b.hx+(Math.random()<.5?-1:1)*120;b.sy=b.hy-40;b.face=b.sx<b.hx?1:-1}}}
  else if(f.state==="land"){f.t-=dt;const k=Math.max(0,f.t/1.6);for(const b of f.birds){b.x=b.hx+(b.sx-b.hx)*k;b.y=b.hy+(b.sy-b.hy)*k;b.z=90*k}if(f.t<0){f.state="ground";for(const b of f.birds){b.x=b.hx;b.y=b.hy;b.z=0}}}}

/* ---------------- dance, run ---------------- */
const DN={on:false,until:0,dir0:"down",next:0,i:0};
const ORDER=["down","left","up","right"];
function dance(){if(!inWorld()||dlgOpen||stepping||DN.on||document.querySelector(".o116"))return false;
  DN.on=true;DN.until=performance.now()+1500;DN.dir0=P.dir;DN.i=0;DN.next=0;SND.dance();const g=G();g.baile++;saveSoon();
  const L=["¡Eso!","¡Ajá!","¡Wepajé!","¡Qué nota!","¡Eche, qué paso!","¡Dale, dale!"];near(P.x,P.y,4).slice(0,3).forEach((n,i)=>bubble(n,L[(g.baile+i)%L.length]));return true}
function danceStep(now){if(!DN.on)return;if(P.fx||P.fy||!inWorld()){DN.on=false;return}
  if(now>DN.until){DN.on=false;P.dir=DN.dir0;return}
  if(now>DN.next){DN.next=now+150;P.dir=ORDER[DN.i++%4];if(DN.i%2)add({k:"text",x:P.x*TS+8+(DN.i%4<2?-9:9),y:P.y*TS-2,vx:(DN.i%4<2?-8:8),vy:-22,life:1,max:1,text:DN.i%3?"♪":"♫",color:["#ffe08a","#ff8fc7","#9fd2ff"][DN.i%3],size:8})}}
let shiftRun=false,padRun=false;const running=()=>shiftRun||padRun;
window.HZrun116=d=>running()&&inWorld()&&typeof d==="number"?Math.round(d*.58):d;

/* ---------------- postcards ---------------- */
let lastTile="";
function spotCheck(){const k=P.x+","+P.y;if(k===lastTile)return;lastTile=k;const g=G();if(running())dust(P.x*TS+8,P.y*TS+14);
  const s=SPOTS.find(s=>s.x===P.x&&s.y===P.y&&!g.post.includes(s.id));if(!s)return;g.post.push(s.id);saveSoon();SND.spark();confetti(P.x*TS+8,P.y*TS,18);
  const c=CARDS[s.id];card(`<div class="t116">📮 Postal ${g.post.length}/10 · ${esc116(c[0])}</div><div class="es116">${esc116(c[1])}</div><div class="en116">${esc116(c[2])}</div>`,9000);
  if(g.post.length===10)setTimeout(()=>{fiesta();card(`<div class="t116">🎉 ¡Las 10 postales!</div><div class="es116">Ya conoces la ciudad. ¡Fiesta en Cartagena!</div><div class="en116">You found every postcard. Party in Cartagena!</div>`,7000)},1800)}
const esc116=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let cardT=0;
function card(html,ms){let c=document.getElementById("card116");if(!c){c=document.createElement("div");c.id="card116";c.setAttribute("role","status");c.onclick=()=>c.remove();document.body.appendChild(c)}
  c.innerHTML=html+`<div class="x116">se cierra sola · closes on its own</div>`;clearTimeout(cardT);cardT=setTimeout(()=>{const d=document.getElementById("card116");if(d)d.remove()},ms||6000)}

/* ---------------- fireworks ---------------- */
let FW=0;
function fiesta(){FW=performance.now()+7000;cheer(P.x,P.y,["¡Feliz fiesta!","¡Qué belleza!","¡Wepa!"])}
const RK=[];
function fwStep(dt,now,camX,camY,W,H,s){if(now<FW&&(!RK.last||now-RK.last>380)){RK.last=now;const x=camX+(W/s)*(.15+Math.random()*.7);RK.push({x,y:camY+H/s,vy:-(150+Math.random()*60),top:camY+(H/s)*(.28+Math.random()*.25),c:["#ffd23f","#ff5d8f","#5ad2ff","#8aff80","#ffffff"][RK.length%5]});SND.whistle()}
  for(let i=RK.length-1;i>=0;i--){const r=RK[i];r.y+=r.vy*dt;add({k:"spark",x:r.x,y:r.y,vx:0,vy:10,life:.25,max:.25,color:"#ffd9a0"});
    if(r.y<=r.top){RK.splice(i,1);SND.boom();const N=RM?16:44;for(let j=0;j<N;j++){const a=j/N*Math.PI*2,v=45+Math.random()*45;add({k:"spark",big:1,x:r.x,y:r.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:36,life:1.2+Math.random()*.5,max:1.7,color:r.c})}add({k:"flash",x:r.x,y:r.y,vx:0,vy:0,life:.25,max:.25})}}}

/* ---------------- drawing ---------------- */
function rect(cx,x,y,w,h,c,s){cx.fillStyle=c;cx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)))}
function drawGoal(cx,camX,camY,s,now){const L=((FIELD.gx-1)*TS+4-camX)*s,Rr=((FIELD.gx-.5)*TS+8-camX)*s,top=((FIELD.gy-1.5)*TS+8-camY)*s,bot=((FIELD.gy+1.5)*TS+8-camY)*s;
  cx.save();cx.strokeStyle="rgba(255,255,255,.35)";cx.lineWidth=Math.max(1,s*.5);cx.beginPath();for(let x=L;x<=Rr;x+=3*s){cx.moveTo(x,top);cx.lineTo(x,bot)}for(let y=top;y<=bot;y+=3*s){cx.moveTo(L,y);cx.lineTo(Rr,y)}cx.stroke();
  cx.fillStyle="#f4f1ea";cx.fillRect(Rr-s,top,2*s,bot-top);cx.fillRect(L-s,top,Rr-L+2*s,2*s);cx.fillRect(L-s,bot-2*s,Rr-L+2*s,2*s);cx.fillRect(L-s,top,1.5*s,bot-top);cx.restore();
  /* keeper: yellow shirt, gloves up when the ball is close */
  const kx=((FIELD.gx-.25)*TS+8-camX)*s,ky=((FIELD.gy+K.x)*TS+6-camY)*s,close=Math.abs(B.x-FIELD.gx)<2.5||now<K.saveT;
  rect(cx,kx-3*s,ky+6*s,6,1.2,"rgba(0,0,0,.25)",s);rect(cx,kx-2*s,ky+2*s,1.5,4,"#2b2b2b",s);rect(cx,kx+.5*s,ky+2*s,1.5,4,"#2b2b2b",s);
  rect(cx,kx-3*s,ky-4*s,6,6,"#f2c230",s);rect(cx,kx-3*s,ky-1*s,6,1,"#2f6fde",s);rect(cx,kx-2*s,ky-8*s,4,4,"#6b4423",s);rect(cx,kx-2*s,ky-9*s,4,1.5,"#1d1410",s);
  const gy=close?ky-8*s:ky-3*s;rect(cx,kx-5*s,gy,2,2,"#ffffff",s);rect(cx,kx+3*s,gy,2,2,"#ffffff",s)}
function drawBall(cx,camX,camY,s){const bx=(B.x*TS+8-camX)*s,by=(B.y*TS+10-camY)*s,r=3*s;
  cx.fillStyle="rgba(0,0,0,.28)";cx.beginPath();cx.ellipse(bx,by+r*.9,r*(1-Math.min(.5,B.z/60)),r*.45,0,0,7);cx.fill();
  const y=by-B.z*s;cx.fillStyle="#fbfbf6";cx.beginPath();cx.arc(bx,y,r,0,7);cx.fill();cx.strokeStyle="#2a2a2a";cx.lineWidth=Math.max(1,s*.5);cx.stroke();
  cx.fillStyle="#2a2a2a";const a=B.roll*2.2;for(let i=0;i<2;i++){const t=a+i*Math.PI;const ox=Math.cos(t)*r*.45,oy=Math.sin(t)*r*.3;if(Math.sin(t)>-0.2)cx.fillRect(Math.round(bx+ox-s),Math.round(y+oy-s),Math.ceil(2*s),Math.ceil(2*s))}}
function drawBird(cx,b,camX,camY,s,now,flying){const x=(b.x-camX)*s,gy=(b.y-camY)*s,y=gy-(b.z+(b.hop||0))*s,f=b.face;
  if(b.z>2){cx.fillStyle="rgba(0,0,0,.2)";cx.fillRect(Math.round(x-2*s),Math.round(gy+2*s),Math.round(4*s),Math.round(s))}
  rect(cx,x-2.5*s,y-1*s,5,3,"#8d939c",s);rect(cx,x-1.5*s,y,3,1.5,"#a7adb5",s);
  const hx=f>0?x+1.5*s:x-3.5*s,peck=!flying&&b.peck<.35;rect(cx,hx,y-(peck?0:2)*s,2,2,"#5d6470",s);rect(cx,hx+(f>0?2:-1)*s,y-(peck?-1:1)*s,1,1,"#e6b85c",s);rect(cx,x+(f>0?0:-1)*s,y-.2*s,1,1,"#5f8f6a",s);
  if(flying){const up=Math.sin(now/45+b.hx)>0;rect(cx,x-2.5*s,y+(up?-3:1)*s,2,2,"#6f757e",s);rect(cx,x+.5*s,y+(up?-3:1)*s,2,2,"#6f757e",s)}
  else rect(cx,x-.5*s,y+2*s,1,1,"#d98a8a",s)}
function drawSpot(cx,sp,camX,camY,s,now){const ph=(now/1000+sp.id*.37)%2.4;if(ph>.9)return;const k=Math.sin(ph/.9*Math.PI);const x=(sp.x*TS+8-camX)*s,y=(sp.y*TS+6-camY)*s;
  cx.fillStyle=`rgba(255,240,170,${(.85*k).toFixed(3)})`;const a=(2+3*k)*s;cx.fillRect(Math.round(x-s*.5),Math.round(y-a),Math.ceil(s),Math.round(a*2));cx.fillRect(Math.round(x-a),Math.round(y-s*.5),Math.round(a*2),Math.ceil(s))}
function drawText(cx,x,y,t,color,px){cx.font=`bold ${Math.round(px)}px system-ui,sans-serif`;cx.textAlign="center";cx.lineWidth=Math.max(2,px/4);cx.strokeStyle="rgba(20,12,8,.85)";cx.strokeText(t,x,y);cx.fillStyle=color;cx.fillText(t,x,y)}
function drawP(cx,camX,camY,s){for(const p of PT){const x=(p.x-camX)*s,y=(p.y-camY)*s,a=Math.max(0,Math.min(1,p.life/p.max*1.4));cx.globalAlpha=a;
    if(p.k==="dust"){cx.fillStyle="#d8c7a0";cx.beginPath();cx.arc(x,y,(1.5+(1-a)*2)*s,0,7);cx.fill()}
    else if(p.k==="conf"){cx.fillStyle=p.color;cx.save();cx.translate(x,y);cx.rotate(p.r);cx.fillRect(-1.5*s,-.7*s,3*s,1.4*s);cx.restore()}
    else if(p.k==="spark"){const z=p.big?2.4:1.4;cx.fillStyle=p.color;cx.fillRect(Math.round(x-s*z/2),Math.round(y-s*z/2),Math.ceil(z*s),Math.ceil(z*s));if(p.big){cx.globalAlpha=a*.35;cx.fillRect(Math.round(x-s*z),Math.round(y-s*z),Math.ceil(2*z*s),Math.ceil(2*z*s))}}
    else if(p.k==="flash"){cx.fillStyle="rgba(255,245,210,.5)";cx.beginPath();cx.arc(x,y,(1-a)*30*s+6*s,0,7);cx.fill()}
    else if(p.k==="text")drawText(cx,x,y,p.text,p.color,p.size*s)}
  cx.globalAlpha=1}
function drawBubbles(cx,camX,camY,s,now){for(const[n,b]of BUB){if(now>b.until||!npcHere(n)){BUB.delete(n);continue}const x=(n.x*TS+8-camX)*s,y=(n.y*TS-8-camY)*s;
    cx.font=`bold ${Math.round(6*s)}px system-ui,sans-serif`;const w=cx.measureText(b.text).width+6*s,h=9*s;cx.fillStyle="rgba(255,250,235,.95)";cx.strokeStyle="#5a3d28";cx.lineWidth=Math.max(1,s*.6);
    cx.beginPath();cx.roundRect?cx.roundRect(x-w/2,y-h,w,h,2*s):cx.rect(x-w/2,y-h,w,h);cx.fill();cx.stroke();cx.beginPath();cx.moveTo(x-2*s,y);cx.lineTo(x,y+3*s);cx.lineTo(x+2*s,y);cx.fill();
    cx.fillStyle="#2a1d14";cx.textAlign="center";cx.textBaseline="middle";cx.fillText(b.text,x,y-h/2+.5*s);cx.textBaseline="alphabetic"}}

/* ---------------- the frame hook ---------------- */
let last=0,lbWas=false,FR=0;
const _m=window.HZmap112;
window.HZmap112=function(cx,camX,camY,s,t,T){if(_m)try{_m.apply(this,arguments)}catch(e){}
  try{FR++;if(!inWorld()||!setup())return;const now=performance.now(),dt=Math.min(.05,last?(now-last)/1000:.016);last=now;
    pad();danceStep(now);spotCheck();ballStep(dt,now);const px=(P.x+(P.fx||0))*TS+8,py=(P.y+(P.fy||0))*TS+8,W=cx.canvas.width,H=cx.canvas.height;
    for(const f of FLOCKS)if(Math.abs(f.ax*TS-px)<40*TS&&Math.abs(f.ay*TS-py)<30*TS)flockStep(f,dt,now,px,py);
    fwStep(dt,now,camX,camY,W,H,s);stepP(dt);
    const vis=(wx,wy,m)=>{const x=(wx-camX)*s,y=(wy-camY)*s;return x>-m&&y>-m&&x<W+m&&y<H+m};
    const g=G();for(const sp of SPOTS)if(!g.post.includes(sp.id)&&vis(sp.x*TS,sp.y*TS,60))drawSpot(cx,sp,camX,camY,s,now);
    if(FIELD&&vis(FIELD.gx*TS,FIELD.gy*TS,300))drawGoal(cx,camX,camY,s,now);
    for(const f of FLOCKS){if(f.state==="away")continue;for(const b of f.birds)if(vis(b.x,b.y-b.z,40))drawBird(cx,b,camX,camY,s,now,f.state!=="ground")}
    if(FIELD&&vis(B.x*TS,B.y*TS,60))drawBall(cx,camX,camY,s);
    drawP(cx,camX,camY,s);drawBubbles(cx,camX,camY,s,now)}catch(e){if(!window.HZ116err)window.HZ116err=String(e&&e.stack||e)}};

/* ---------------- input ---------------- */
function pad(){try{const ps=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];const p=window.HZpadM||ps[0];if(!p)return;
  padRun=!!(p.buttons[5]&&p.buttons[5].pressed);const lb=!!(p.buttons[4]&&p.buttons[4].pressed);if(lb&&!lbWas&&!document.querySelector(".o116"))dance();lbWas=lb}catch(e){}}
const KON=["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];let kon=0;
const typing=e=>/input|textarea|select/i.test((e.target&&e.target.tagName)||"");
addEventListener("keydown",e=>{if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.length===1?e.key.toLowerCase():e.key;kon=(k===KON[kon])?kon+1:(k===KON[0]?1:0);if(kon===KON.length){kon=0;if(inWorld()){fiesta();SND.spark()}}
  if(document.querySelector(".o116"))return;
  if(e.key==="Shift")shiftRun=true;
  if(!inWorld()||e.repeat)return;
  if(k==="e"){if(dance())e.preventDefault()}
  else if(k==="j"&&!dlgOpen){e.preventDefault();jam()}});
addEventListener("keyup",e=>{if(e.key==="Shift")shiftRun=false});
addEventListener("blur",()=>{shiftRun=false});

/* ---------------- overlays: Para divertirse hub and Tambores ---------------- */
function inert116(on){try{document.querySelectorAll(".hud").forEach(h=>{if(on){h.setAttribute("inert","");h.dataset.i116="1"}else if(h.dataset.i116){h.removeAttribute("inert");delete h.dataset.i116}})}catch(_){}}
function overlay(id,html){close116();inert116(true);const o=document.createElement("div");o.className="o116";o.id=id;o.innerHTML=`<div class="p116" role="dialog" aria-modal="true">${html}</div>`;
  o.addEventListener("pointerdown",e=>{if(e.target===o)close116()});document.body.appendChild(o);const b=o.querySelector("button");if(b)b.focus();return o}
function close116(){stopLoop();SIM.on=false;inert116(false);document.querySelectorAll(".o116").forEach(o=>o.remove())}
addEventListener("keydown",e=>{const o=document.querySelector(".o116");if(!o)return;
  if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();close116();return}
  if(e.key==="Tab"||e.key==="Enter"||e.key===" ")return;
  const k=e.key.toLowerCase(),i="asdf".indexOf(k),j="jkl;".indexOf(k);if(o.id==="jam116"&&!e.repeat&&(i>=0||j>=0))hit(i>=0?i:j);
  e.stopImmediatePropagation();if(i>=0||j>=0)e.preventDefault()},true);
function hub(){const g=G();const list=CARDS.map((c,i)=>g.post.includes(i)?`<button class="btn sm pc116" data-p="${i}">📮 ${esc116(c[0])}</button>`:`<span class="pc116 off">❔</span>`).join("");
  overlay("hub116",`<h2>🎈 Para divertirse <small>· Just for fun</small></h2>
  <div class="st116"><div>⚽ <b>${g.gol}</b> goles<small>goals</small></div><div>🧤 <b>${g.ataj}</b> atajadas<small>saves by the keeper</small></div><div>🕊️ <b>${g.pal}</b> palomas<small>pigeons scattered</small></div><div>💃 <b>${g.baile}</b> bailes<small>dances</small></div><div>🥁 <b>${g.jam}</b> golpes<small>drum hits</small></div><div>🔁 <b>${g.simon}</b> mejor ronda<small>best copy round</small></div></div>
  <div class="t116">📮 Postales ${g.post.length}/10 <small>· hidden postcards, look for a twinkle on the map</small></div><div class="pcs116">${list}</div><div id="pcv116"></div>
  <div class="t116">🎮 En el mapa <small>· on the map</small></div>
  <ul class="ks116"><li><b>Shift</b> o <b>RB</b>: correr · run</li><li><b>E</b> o <b>LB</b>: bailar · dance</li><li><b>J</b>: tambores · drums</li><li>⚽ Camina contra el balón en la cancha cerca del inicio. · Walk into the ball on the pitch near the start.</li><li>🕊️ Corre hacia las palomas. · Run at the pigeons.</li></ul>
  <div class="row116"><button class="btn gold" data-a="jam">🥁 Tambores <small>· Drum jam</small></button><button class="btn" data-a="x" data-back="1" aria-label="Cerrar · Close">Cerrar <small>· Close</small></button></div>`).addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.a==="x")close116();else if(b.dataset.a==="jam")jam();else if(b.dataset.p!=null){const c=CARDS[+b.dataset.p];document.getElementById("pcv116").innerHTML=`<div class="es116">${esc116(c[1])}</div><div class="en116">${esc116(c[2])}</div>`}})}
const PADS=[["🪘","Tambor alegre","A","alegre"],["🥁","Llamador","S","llamador"],["🎶","Maracas","D","maracas"],["👏","Palmas","F","palmas"]];
function jam(){overlay("jam116",`<h2>🥁 Tambores <small>· Drum jam</small></h2>
  <div class="sub116">Toca con A S D F, con el dedo o con LB RB LT RT. · Play with A S D F, a tap, or LB RB LT RT.</div>
  <div class="pads116">${PADS.map((p,i)=>`<button class="pad116" data-i="${i}"><span class="e">${p[0]}</span><span class="n">${p[1]}</span><span class="k">${p[2]}</span></button>`).join("")}</div>
  <div class="row116"><span class="lab116">Ritmo · backing:</span><button class="btn sm" data-r="off">Nada</button><button class="btn sm" data-r="cumbia">Cumbia</button><button class="btn sm" data-r="champeta">Champeta</button></div>
  <div class="row116"><button class="btn sm" data-a="sim">🔁 Repite el ritmo <small>· copy me</small></button><span id="sim116" class="lab116"></span></div>
  <div class="row116"><button class="btn" data-a="hub" aria-label="Volver · Back">🎈 Volver</button><button class="btn" data-a="x" data-back="1" aria-label="Cerrar · Close">Cerrar <small>· Close</small></button></div>`);
  const jamAct116=(e,fromClick)=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.i!=null){e.preventDefault();hit(+b.dataset.i)}else if(b.dataset.r){startLoop(b.dataset.r)}else if(b.dataset.a==="sim")simStart();else if(b.dataset.a==="hub")hub();else if(b.dataset.a==="x")close116()};
  const jo116=document.getElementById("jam116");jo116.addEventListener("pointerdown",e=>jamAct116(e));jo116.addEventListener("click",e=>{if(e.detail===0)jamAct116(e)});   /* s154: the pad A button and Enter send a click with detail 0 (a mouse or touch click is already handled on pointerdown) */
  jamPad()}
function flash(i,cls){const b=document.querySelector(`#jam116 .pad116[data-i="${i}"]`);if(!b)return;b.classList.remove(cls||"on");void b.offsetWidth;b.classList.add(cls||"on")}
function hit(i){DR[PADS[i][3]](0);flash(i);const g=G();g.jam++;saveSoon();if(SIM.on&&SIM.listen)simHit(i)}
let jamPadT=0;function jamPad(){clearInterval(jamPadT);const was=[0,0,0,0];jamPadT=setInterval(()=>{if(!document.getElementById("jam116")){clearInterval(jamPadT);return}
  try{const ps=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];const p=window.HZpadM||ps[0];if(!p)return;[4,5,6,7].forEach((bi,i)=>{const on=!!(p.buttons[bi]&&(p.buttons[bi].pressed||p.buttons[bi].value>.5));if(on&&!was[i])hit(i);was[i]=on})}catch(e){}},16)}
/* backing loops: 16 steps a bar */
const LOOPS={cumbia:{bpm:94,t:{llamador:[2,6,10,14],maracas:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],kick:[0,8]}},
  champeta:{bpm:112,t:{kick:[0,3,8,11],snare:[4,12],maracas:[0,2,4,6,8,10,12,14],palmas:[6,14]}}};
let LP=null;
function startLoop(name){stopLoop();const L=LOOPS[name];document.querySelectorAll("#jam116 [data-r]").forEach(b=>b.classList.toggle("gold",b.dataset.r===name||(name==="off"&&b.dataset.r==="off")));if(!L)return;const a=A();if(!a)return;
  const step=60/L.bpm/4;let n=0,next=a.currentTime+.06;LP=setInterval(()=>{if(!document.getElementById("jam116")){stopLoop();return}while(next<a.currentTime+.12){const k=n%16;for(const[ins,arr]of Object.entries(L.t))if(arr.includes(k)){const w=next-a.currentTime;if(ins==="maracas"){if(k%4===0)DR.maracas(w);else noise(.04,.07,"highpass",6500,w)}else DR[ins](w)}next+=step;n++}},25)}
function stopLoop(){if(LP){clearInterval(LP);LP=null}}
/* copy-the-rhythm: no fail state, a miss replays the same pattern */
const SIM={on:false,seq:[],pos:0,listen:false};
function simLabel(t){const e=document.getElementById("sim116");if(e)e.textContent=t}
function simStart(){stopLoop();SIM.on=true;SIM.seq=[0,1,0];for(let i=0;i<0;i++);SIM.seq=[(G().jam)%4,(G().jam+1)%4,(G().jam+3)%4];simPlay()}
function simPlay(){SIM.listen=false;SIM.pos=0;simLabel(`Escucha · listen (${SIM.seq.length})`);SIM.seq.forEach((i,k)=>setTimeout(()=>{if(!SIM.on)return;DR[PADS[i][3]](0);flash(i,"cue")},450+k*430));
  setTimeout(()=>{if(!SIM.on)return;SIM.listen=true;simLabel(`Tu turno · your turn (${SIM.seq.length})`)},450+SIM.seq.length*430)}
function simHit(i){if(i!==SIM.seq[SIM.pos]){SIM.listen=false;simLabel("¡Casi! Otra vez · almost, again");setTimeout(()=>SIM.on&&simPlay(),900);return}
  SIM.pos++;if(SIM.pos<SIM.seq.length)return;SIM.listen=false;const g=G();if(SIM.seq.length>g.simon){g.simon=SIM.seq.length;saveSoon()}
  simLabel(`¡Bien! ${SIM.seq.length} golpes · nice`);SIM.seq.push((SIM.seq[SIM.seq.length-1]+1+(SIM.seq.length*7)%3)%4);setTimeout(()=>SIM.on&&simPlay(),900)}

/* ---------------- menu entry under Más, and the first-time tip ---------------- */
function menu116(){const v=document.getElementById("view");if(!v)return;let b=document.getElementById("fun116");
  if(!b){const ref=document.getElementById("lockerBtn")||document.getElementById("sitBtn")||document.getElementById("sprintBtn");if(!ref||!v.contains(ref))return;
    b=document.createElement("button");b.id="fun116";b.className=ref.className.replace(/\bgold\b/,"");b.innerHTML=`🎈 Para divertirse<small style="display:block;opacity:.8">Just for fun: tambores, postales, goles</small>`;b.onclick=e=>{e.preventDefault();hub()};ref.insertAdjacentElement("afterend",b)}
  const more=document.getElementById("more48");const open=!more||/^\s*➖/.test(more.textContent);b.style.display=open?"":"none"}
let tipDone=false;
function tip(){if(tipDone||!inWorld())return;const g=G();tipDone=true;if(g.tip)return;g.tip=1;saveSoon();
  setTimeout(()=>card(`<div class="t116">🎈 Nuevo en el mapa · New on the map</div><div class="es116">Shift o RB para correr, E o LB para bailar, J para los tambores. Hay un balón en la cancha y 10 postales escondidas.</div><div class="en116">Shift or RB runs, E or LB dances, J opens the drums. There's a ball on the pitch and 10 hidden postcards.</div>`,11000),2500)}
const mo=new MutationObserver(()=>{requestAnimationFrame(menu116)});
function boot(){const v=document.getElementById("view");if(v)mo.observe(v,{childList:true,subtree:true});menu116();setInterval(()=>{menu116();tip()},900)}
if(document.readyState==="loading")addEventListener("DOMContentLoaded",boot);else boot();

const css=document.createElement("style");css.id="css116";css.textContent=`
#card116{position:fixed;left:16px;bottom:96px;z-index:60;max-width:min(420px,calc(100vw - 32px));background:#2a1d14;color:#f5e6c8;border:3px solid #5a3d28;outline:1px solid #c9a24a;outline-offset:-6px;border-radius:var(--r-sm,4px);padding:14px 16px;box-shadow:0 8px 24px rgba(0,0,0,.45);cursor:pointer;font-size:15px;line-height:1.4}
#card116 .t116{font-weight:700;margin-bottom:4px}#card116 .es116{font-weight:600}#card116 .en116{opacity:.75;font-size:13px;margin-top:2px}#card116 .x116{opacity:.75;font-size:12px;margin-top:8px}
.o116{position:fixed;inset:0;z-index:70;background:rgba(10,6,4,.6);display:flex;align-items:center;justify-content:center;padding:16px}
.o116 .p116{background:#2a1d14;color:#f5e6c8;border:3px solid #5a3d28;outline:1px solid #c9a24a;outline-offset:-6px;border-radius:var(--r-sm,4px);padding:20px 22px;width:min(620px,100%);max-height:calc(100vh - 32px);overflow:auto;box-shadow:0 12px 32px rgba(0,0,0,.5)}
.o116 h2{margin:0 0 10px;font-size:22px}.o116 h2 small,.o116 .t116 small,.o116 .btn small{opacity:.7;font-weight:400;font-size:.8em}
.o116 .t116{font-weight:700;margin:14px 0 6px}.o116 .sub116,.o116 .lab116{opacity:.8;font-size:13px}
.st116{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.st116>div{background:#3a281b;border:1px solid #5a3d28;border-radius:var(--r-sm,4px);padding:8px 10px;font-size:14px}.st116 b{font-size:18px;color:#ffe08a}.st116 small{display:block;opacity:.6;font-size:12px}
.pcs116{display:flex;flex-wrap:wrap;gap:6px}.pc116.off{display:inline-flex;align-items:center;justify-content:center;width:40px;height:34px;background:#3a281b;border:1px dashed #5a3d28;border-radius:var(--r-sm,4px);opacity:.6}
#pcv116{margin-top:8px}#pcv116 .es116{font-weight:600}#pcv116 .en116{opacity:.75;font-size:13px}
.ks116{margin:0;padding-left:18px;font-size:14px;line-height:1.6}
.row116{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:14px}
.pads116{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px}
.pad116{display:flex;flex-direction:column;align-items:center;gap:4px;padding:16px 6px;background:#5a3d28;color:#f5e6c8;border:2px solid #7a5638;border-bottom-width:5px;border-radius:var(--r-sm,4px);cursor:pointer;touch-action:manipulation;font:inherit}
.pad116 .e{font-size:34px;line-height:1}.pad116 .n{font-weight:700;font-size:13px}.pad116 .k{font-size:12px;opacity:.6;border:1px solid #7a5638;border-radius:2px;padding:0 5px}
.pad116.on{animation:hit116 .18s ease-out}.pad116.cue{animation:cue116 .36s ease-out}
@keyframes hit116{0%{transform:translateY(3px) scale(.96);background:#e9b23c;color:#2a1d14}100%{transform:none}}
@keyframes cue116{0%{box-shadow:0 0 0 4px #9fd2ff;background:#3f6d8f}100%{box-shadow:none}}
@media (prefers-reduced-motion:reduce){.pad116.on,.pad116.cue{animation-duration:.01s}}
@media (max-width:520px){.st116{grid-template-columns:repeat(2,1fr)}.pads116{grid-template-columns:repeat(2,1fr)}}`;
document.head.appendChild(css);
window.HZ116={B,K,DN,PT,get FIELD(){return FIELD},get FLOCKS(){return FLOCKS},get SPOTS(){return SPOTS},kick,dance,jam,hub,fiesta,hit,simStart,SIM,running:()=>running(),frames:()=>FR,setRun:v=>{shiftRun=!!v},G};
window.HZ116ok=true;
})();
