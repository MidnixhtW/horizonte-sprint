/* arteArt_test: unit checks of tools/arte/arteArt.js, then the built page in headless Edge (fresh profile):
   cast (everybody their own body and portrait, an unknown id is nobody we know), the player can be found on every sampled tile, front and back of
   houses, steady camera, steps by distance, breath and its switches, turning to the speaker, companion, repainted ground, draw time, rooms, talk.
   Usage: node tools/arte/arteArt_test.js [page.html] [port]   (default port 9411). SHOTS=<dir> also writes art_*.png */
const fs = require('fs'), path = require('path'), A = require('./arteArt.js');
let bad = 0, good = 0;
const check = (n, p, i) => { p ? good++ : bad++; console.log((p ? '  ok   ' : '  FAIL ') + n + (i === undefined ? '' : ' (' + (typeof i === 'string' ? i : JSON.stringify(i)).slice(0, 900) + ')')) };
const thr = f => { try { f(); return '' } catch (e) { return e.message } };
const end = () => { console.log('\narteArt_test: ' + good + ' ok, ' + bad + ' fail'); process.exit(bad ? 1 : 0) };
(async () => {
  /* ---- units ---- */
  const conf = JSON.parse(fs.readFileSync(path.join(__dirname, 'art', 'cast.json'), 'utf8')), have = A.sheets(path.join(__dirname, 'art'));
  const base = { characters: { rects: {} }, portraits: { rects: {} }, direction: { rects: { '0_0': [0, 0, 1, 1] } } };
  for (const k of 'hero emily andres carmen rosa padre valencia jairo valentina camilo lucia baye'.split(' ')) base.characters.rects[k] = base.portraits.rects[k] = [0, 0, 1, 1];
  const all = A.cast(conf, Object.assign({}, base, have)), none = A.cast(conf, base), one = A.cast(conf, Object.assign({}, base, have.npcA ? { npcA: have.npcA } : {}));
  const key = c => c.body + JSON.stringify(c.tint || 0), dup = C => { const m = {}; Object.entries(C.cast.ids).forEach(([id, c]) => (m[key(c)] = m[key(c)] || []).push(id)); return Object.values(m).filter(x => x.length > 1).map(x => x.join('=')) };
  check('U1 with the sheets nobody shares a body (the two bus helpers may)', dup(all).every(x => x === 'st98_0=st98_6'), dup(all));
  check('U2 without any sheet the stand-ins still differ', !dup(none).length && none.missing.length > 40, { standins: none.missing.length, dup: dup(none) });
  check('U3 a body without its portrait: both come from the stand-in', !have.npcA || (one.cast.ids.lee.body === 'characters:carmen' && one.cast.ids.lee.portrait === 'portraits:carmen'));
  check('U4 the stand-ins never borrow the player, Emily or Baye', Object.values(none.cast.ids).filter(c => c.tint).every(c => !/hero|emily|baye/.test(c.body)) && !/hero|emily|baye/.test(none.cast.guest.body));
  const file = process.argv[2]; if (!file) return end();
  let src = fs.readFileSync(file, 'utf8'); const plain = !src.includes('Object.assign(window.HZArteAssets,'); check('U5 refuses a second run', /already applied/.test(thr(() => A.patch(src)))); src = null;
  /* ---- page ---- */
  const { launch, sleep } = require(path.join(__dirname, '..', 'cdp150.js')), C = await launch(+process.argv[3] || 9411);
  const J = async js => { const r = await C.ev(js, 120000); try { return JSON.parse(r) } catch (e) { return { bad: String(r).slice(0, 600) } } };
  const shot = async n => { if (!process.env.SHOTS) return; const r = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(process.env.SHOTS, n + '.png'), Buffer.from(r.result.data, 'base64')) };
  const calm = v => C.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: v ? 'reduce' : 'no-preference' }] });
  const free = () => C.ev('(async()=>{if(mode!=="world")toWorld();for(let i=0;i<60&&(mode!=="world"||dlgOpen);i++){if(dlgOpen)advanceDlg();else if(mode!=="world")toWorld();await new Promise(r=>setTimeout(r,60))}held=null;autoWalk=false;return mode+!!dlgOpen})()');
  const stand = async (x, y, d) => { await free(); await C.ev(`P.x=${x};P.y=${y};P.fx=P.fy=0;P.dir="${d}"`); await sleep(900) };
  try {
    await C.load(file, {}); await sleep(3500); await free();
    const miss = await J('JSON.stringify(HZArte.missing())'); check('P0 every sheet loads', Array.isArray(miss) && !miss.length, miss);
    await C.ev(`window.TT=(()=>{const D=HZArte.debug,o=document.createElement("canvas");o.width=1280;o.height=710;const g=o.getContext("2d",{willReadFrequently:true});let now=performance.now()+1e6;
      const W=(p,q={})=>{g.setTransform(2,0,0,2,0,0);now+=q.dt||16;return HZArte.world(g,640,355,q.map||MAP,q.builds||BUILD,q.people||[],Object.assign({player:true,dir:"down"},p),q.opts||{},now)};
      const px=(x,y,w,h)=>g.getImageData(Math.round(x),Math.round(y),w,h).data;
      const hash=d=>{let h=7;for(let i=0;i<d.length;i++)h=Math.imul(h,31)+d[i]|0;return h};
      const fig=id=>{const v=document.createElement("canvas");v.width=160;v.height=160;const c=v.getContext("2d"),z=D.look(D.person(id),"body");c.drawImage(z.im,0,0);return hash(c.getImageData(0,0,160,160).data)};
      const face=id=>{const v=document.createElement("canvas");v.width=v.height=200;v.dataset.flat="true";HZArte.portrait(v,id);return hash(v.getContext("2d").getImageData(0,0,200,200).data)};
      const flat=(w=40,h=40)=>Array.from({length:h},()=>Array(w).fill("="));
      return {D,o,g,W,px,hash,fig,face,flat}})();true`);
    /* cast */
    const cast = await J('JSON.stringify((()=>{const id=NPCS.map(n=>n.id),miss=id.filter(i=>!HZArteCast.ids[i]),same=f=>{const m={};id.concat("hero").forEach(i=>(m[f(i)]=m[f(i)]||[]).push(i));return Object.values(m).filter(x=>x.length>1).map(x=>x.join("="))};return {n:id.length,miss,body:same(TT.fig),face:same(TT.face)}})())');
    check('P1 everybody on the map is in the cast, with a body and a portrait of their own', cast.n >= 55 && !cast.miss.length && [...cast.body, ...cast.face].every(x => x === 'st98_0=st98_6'), cast);
    const guest = await J('JSON.stringify((()=>{const known=new Set(NPCS.map(n=>TT.fig(n.id)).concat(TT.fig("hero"))),kf=new Set(NPCS.map(n=>TT.face(n.id)).concat(TT.face("hero")));const q=["nobody_1","nobody_2","xyz"];return {body:q.map(i=>known.has(TT.fig(i))),face:q.map(i=>kf.has(TT.face(i))),differ:new Set(q.map(TT.fig)).size,again:TT.fig("xyz")===TT.fig("xyz")}})())');
    check('P2 an unknown id is a stranger: not a neighbour, not the player, the same every time', guest.body && !guest.body.includes(true) && !guest.face.includes(true) && guest.differ === 3 && guest.again, guest);
    /* found everywhere: the figure turned two ways must change enough pixels wherever the player can stand */
    const find = await J(`JSON.stringify((()=>{const see=(x,y,q)=>{for(let i=0;i<9;i++)TT.W({x,y,dir:"right"},{...q,dt:50});const s=TT.D.state(),[a,b]=s.at,A1=TT.px(a*2-40,b*2-92,80,96);for(let i=0;i<3;i++)TT.W({x,y,dir:"up"},{...q,dt:50});const B1=TT.px(a*2-40,b*2-92,80,96);let n=0;for(let i=0;i<A1.length;i+=4)if(Math.abs(A1[i]-B1[i])+Math.abs(A1[i+1]-B1[i+1])+Math.abs(A1[i+2]-B1[i+2])>40)n++;return {n,h:s.hidden,s:s.show}};
      const open=see(20,20,{map:TT.flat(),builds:[]}).n,out=[],wall="#BSCTFW~";let k=0,seen=0,lo=1e9,hid=0;
      for(let y=1;y<MAP.length-1;y++)for(let x=1;x<MAP[y].length-1;x++){if(wall.includes(MAP[y][x]))continue;const next=[[0,1],[1,0],[1,1],[2,1],[1,2],[2,2]].some(([a,b])=>"#BD".includes((MAP[y+b]||[])[x+a]||"."));if(k++%(next?3:23))continue;seen++;const r=see(x,y,{});if(r.h>.3){hid++;if(r.s<.9)out.push([x,y,"no outline"])}lo=Math.min(lo,r.n/open);if(r.n<open*.4)out.push([x,y,+(r.n/open).toFixed(2)])}
      const q=see(22,20,{});return {open,tiles:seen,hid,lowest:+lo.toFixed(2),out:out.slice(0,12),bad:out.length,at22:{share:+(q.n/open).toFixed(2),hidden:q.h}}})())`);
    check('P3 the player can be seen on every sampled tile (outline when covered)', find.bad === 0 && find.hid > 20, find);
    check('P4 beside La Alcaldía (22,20) the player stands in front of the wall', !!find.at22 && find.at22.hidden === 0 && find.at22.share > .9, find.at22);
    const sides = await J(`JSON.stringify((()=>{const map=TT.flat(30,30),out=[];let n=0,north=0;for(const [w,h] of [[4,3],[5,3],[6,4],[7,4],[8,3]])for(const id of ["mpf","orderly","fin","gym","casa_hogar"]){const b={id,x:10,y:10,w,h,dx:12,dy:10,door:"top"};const at=(x,y)=>{TT.W({x,y},{map,builds:[b],dt:50});return TT.D.state().hidden};
      for(let x=10;x<10+w;x++){n++;if(at(x,10+h)>0)out.push([id,w,h,"south",x])}for(let y=10;y<10+h;y++){n++;if(at(10+w,y)>0)out.push([id,w,h,"east",y])}
      for(let k=0;k<1;k+=.25){n++;if(at(10+k,10+h)>0)out.push("walking south")}if(at(10+(w>>1),9)>.3)north++}return {n,out,north}})())`);
    check('P5 south and east of a house nobody is covered; north of it they are behind', !!sides.out && !sides.out.length && sides.north >= 20, sides);
    /* camera */
    const cam = await J(`JSON.stringify((()=>{const map=TT.flat();let worst=0,flips=0;for(const [dx,dy,dir] of [[1,0,"right"],[0,1,"down"],[0,-1,"up"],[-1,0,"left"]]){let x=20,y=20,l=null,ps=0;TT.W({x:3,y:3},{map,builds:[]});for(let i=0;i<70;i++){x+=dx*.0813;y+=dy*.0813;TT.W({x,y,dir},{map,builds:[]});const [a,b]=TT.D.state().at;if(l&&i>25){const d=a-l[0];worst=Math.max(worst,Math.abs(d),Math.abs(b-l[1]));if(d&&ps&&Math.sign(d)!==ps)flips++;if(d)ps=Math.sign(d)}l=[a,b]}}return {worst,flips}})())`);
    check('P6 walking steadily, the figure does not tremble on screen (half a unit at most)', cam.worst <= .5 && cam.flips === 0, cam);
    /* steps and breath */
    const still = `(()=>{const map=TT.flat(),q={map,builds:[],people:[{id:"cook",x:21,y:19,dir:"down"},{id:"boone",x:18,y:20,dir:"right"}]},v=[];for(let i=0;i<40;i++)TT.W({x:20,y:20},{...q,dt:60});for(let i=0;i<8;i++){for(let k=0;k<4;k++)TT.W({x:20,y:20},{...q,dt:60});v.push(TT.hash(TT.px(400,200,480,400)))}return new Set(v).size})()`;
    const noMotes = 'window.__e=CanvasRenderingContext2D.prototype.ellipse;CanvasRenderingContext2D.prototype.ellipse=function(x,y,a){return a===.6?undefined:__e.apply(this,arguments)};true';
    await C.ev(noMotes); const breath = await C.ev(still); await C.ev('window.HZhalf=true'); const eco = await C.ev(still); await C.ev('window.HZhalf=false'); await calm(true); const quiet = await C.ev(still); await calm(false); await C.ev('CanvasRenderingContext2D.prototype.ellipse=__e;true');
    check('P7 people breathe; not with Eco or reduced motion', breath > 3 && eco === 1 && quiet === 1, { breath, eco, quiet });
    const step = await J(`JSON.stringify((()=>{const map=TT.flat(),r={};for(const id of ["cook","boone"]){const v=new Set();let x=15;const go=()=>TT.W({x:20,y:20},{map,builds:[],people:[{id,x,y:19,dir:"right"}]}),m=()=>TT.D.state().moves.get("world").get(id);for(let i=0;i<40;i++){x+=.05;go();v.add(Math.floor(m().gone)%4)}const g=m().gone;for(let i=0;i<40;i++)go();r[id]={frames:v.size,stops:m().gone===g&&m().amp===0&&!m().on}}return r})())`);
    check('P8 steps follow the distance and stop with it', ['cook', 'boone'].every(k => step[k] && step[k].frames === 4 && step[k].stops), step);
    const comp = await J(`JSON.stringify((()=>{const map=TT.flat(),c={id:"boone",x:15,y:20,dir:"right"};let l=null,worst=0,moved=0;for(let i=0;i<150;i++){if(i%12===0&&i<96)c.x++;TT.W({x:c.x+1,y:20,dir:"right"},{map,builds:[],opts:{companion:c}});const m=TT.D.state().moves.get("world").get("with boone");if(l!=null){worst=Math.max(worst,Math.abs(m.x-l));moved+=Math.abs(m.x-l)}l=m.x}return {worst:+worst.toFixed(3),moved:+moved.toFixed(2),end:c.x-l}})())`);
    check('P9 the companion walks from tile to tile instead of jumping', comp.worst < .25 && comp.moved > 6 && Math.abs(comp.end) < .01, comp);
    const soil = await J('JSON.stringify((()=>{const map=TT.flat(),b={map,builds:[]};TT.W({x:20,y:20},b);TT.W({x:20,y:20},b);const a=TT.hash(TT.px(200,100,200,200));for(let y=0;y<40;y++)for(let x=0;x<40;x++)map[y][x]=".";for(let i=0;i<20;i++)TT.W({x:20,y:20},b);return {changed:a!==TT.hash(TT.px(200,100,200,200))}})())');
    check('P10 the kept ground follows a changed map', soil.changed);
    /* the real loop */
    await free();
    const talk = await J(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),out=[],real=NPCS.find(n=>n.id==="brooks");held=null;autoWalk=false;for(const [dx,dy,d,want] of [[-1,0,"right","left"],[1,0,"left","right"],[0,-1,"down","up"],[0,1,"up","down"]]){
      if(mode!=="world")toWorld();for(let i=0;i<40&&dlgOpen;i++){advanceDlg();await w(40)}let s=null;for(let y=14;y<40&&!s;y++)for(let x=3;x<50&&!s;x++)if([[0,0],[dx,dy]].every(([a,b])=>MAP[y+b]&&MAP[y+b][x+a]==="."&&!npcAt(x+a,y+b)))s=[x,y];
      real.x=s[0];real.y=s[1];real.mt=null;real.dir="down";P.x=s[0]+dx;P.y=s[1]+dy;P.fx=P.fy=0;P.dir=d;interact();out.push(real.dir===want)}return JSON.stringify(out)})()`);
    check('P11 whoever is spoken to turns to the player, from all four sides', Array.isArray(talk) && talk.length === 4 && talk.every(Boolean), talk);
    await free();
    const speed = await J(`(async()=>{const q=(a,p)=>+a.sort((x,y)=>x-y)[Math.floor(a.length*p)].toFixed(2),r=[];for(const [x,y] of [[17,25],[22,20],[70,36],[78,31]]){P.x=x;P.y=y;P.fx=P.fy=0;await new Promise(r=>setTimeout(r,700));const a=[];for(let i=0;i<80;i++){const s=performance.now();HZCasa.debug.drawWorld(s);a.push(performance.now()-s);if(i%8===0)await new Promise(requestAnimationFrame)}r.push([q(a,.5),q(a,.95)])}return JSON.stringify(r)})()`);
    check('P12 drawing the town takes under 6 ms (median)', Array.isArray(speed) && speed.every(s => s[0] < 6), speed);
    if (process.env.SHOTS) { await stand(22, 20, 'down'); await shot('art_2220'); await stand(13, 26, 'right'); await shot('art_behind'); await stand(74, 31, 'down'); await shot('art_cartagena') }
    /* rooms */
    await C.ev('HZCasa.debug.S().friend="boone";HZCasa.debug.enterRoom("motor")'); await sleep(700);
    for (const d of ['left', 'left', 'left', 'up', 'up', 'left']) { await C.ev('HZCasa.moveRoom("' + d + '")'); await sleep(170) } await sleep(500); await shot('art_room');
    const room = await J(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),D=HZCasa.debug;D.enterRoom("bx");await w(400);const c=D.current(),a=c.room.actors[0];let s=null;for(const q of [[-1,0,"right"],[1,0,"left"],[0,1,"up"],[0,-1,"down"]])if(!s&&!D.solidRoom(a.x+q[0],a.y+q[1]))s=q;c.x=c.fx=a.x+s[0];c.y=c.fy=a.y+s[1];c.dir=s[2];await w(200);await __press(0,90);await w(500);return JSON.stringify({id:a.id,spoken:HZArte.debug.state().spoken,mode,pic:!!document.querySelector("canvas.arte-portrait")})})()`);
    check('P13 in a room too, with the portrait up', !!room.id && room.spoken === room.id && room.pic, room);
    await sleep(500); await shot('art_talk');
    await C.ev('HZCasa.debug.openChat("boone")'); await sleep(700); await shot('art_talk_emily');
    if (process.env.SHOTS && !plain) {
      /* everybody with the page's own drawing code */
      await C.ev(`(()=>{const v=document.createElement("canvas");v.id="sheetT";v.width=1280;v.height=800;v.style.cssText="position:fixed;inset:0;z-index:2147483000;width:1280px;height:800px";document.body.appendChild(v);const g=v.getContext("2d");g.fillStyle="#3d5b50";g.fillRect(0,0,1280,800);g.setTransform(2,0,0,2,0,0);["hero"].concat(NPCS.map(n=>n.id),["nobody_1","nobody_2","xyz"]).forEach((id,i)=>{const x=22+i%16*39.5,y=62+Math.floor(i/16)*76;HZArte.debug.character(g,{x:x,y:y-10},{id,x:0,y:0,dir:"right",player:id==="hero"},performance.now());g.fillStyle="#fff";g.font="5px sans-serif";g.textAlign="center";g.fillText((NPCS.find(n=>n.id===id)||{n:id}).n.replace(/ · .*/,"").slice(0,16),x,y+10)})})()`); await shot('art_cast');
      await C.ev(`(()=>{const g=sheetT.getContext("2d");g.setTransform(1,0,0,1,0,0);g.fillStyle="#3d5b50";g.fillRect(0,0,1280,800);["hero"].concat(NPCS.map(n=>n.id),["nobody_1"]).forEach((id,i)=>{const c=document.createElement("canvas");c.width=c.height=122;HZArte.portrait(c,id);g.drawImage(c,8+i%10*127,6+Math.floor(i/10)*113,113,110)})})()`); await shot('art_portraits');
      await C.ev(`(()=>{const g=sheetT.getContext("2d");g.setTransform(1,0,0,1,0,0);g.fillStyle="#3d5b50";g.fillRect(0,0,1280,800);g.setTransform(4,0,0,4,0,0);let t=performance.now()+5e6;const o=document.createElement("canvas").getContext("2d");[["hero","right"],["hero","up"],["boone","down"],["cook","right"]].forEach(([id,dir],r)=>{let x=0;for(let i=0;i<9;i++)for(let k=0;k<4;k++){t+=16;x+=.0545;const d={right:[x,0],up:[0,-x],down:[0,x]}[dir],a={id,x:d[0],y:d[1],dir,player:id==="hero"};if(k<3)HZArte.debug.character(o,{x:0,y:0},a,t);else HZArte.debug.character(g,{x:i*34+20-(d[0]-d[1])*20,y:46+r*49-(d[0]+d[1]+1)*10},a,t)}})})()`); await shot('art_steps');
    }
    check('P14 no exceptions', !C.exc.length && !C.cons.length, C.exc.concat(C.cons));
  } finally { C.close(); await sleep(2500) }
  end();
})().catch(e => { console.error(e); process.exit(1) });
