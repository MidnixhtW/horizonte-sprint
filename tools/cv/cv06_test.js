/* cv06 on the real page.
   node tools/cv/cv06_test.js [page] [port]      SHOTS=folder for pictures
   A state that takes an hour to reach is set by script and the check says so. What is judged is done with the pad.
   The page under test has no cv05b, so the two grass sentences are never used in play here. Their squares are still
   checked on the live map, with the other rows, through HZcv06.table(true). */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { start, sleep, BASE, ROOT } = require('./t.js');
const A = 0, X = 2, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const NAMED = { plaza: 'La Plaza', iglesia: 'La Iglesia', tienda: 'La Tienda', taller: 'El Taller', muelle: 'El Muelle' };
const HUNT_LINE = 'Hay tres faroles por ahí: cerca de la plaza, de la iglesia y del taller. ¿Me ayudas a buscarlos?';
/* the part of town the five named buildings stand in, west of the second avenue */
const DISTRICT = [1, 1, 43, 33];

/* page side: every square a sentence can use, judged from the map and the building names alone */
const GEO = `(()=>{const t=HZcv06.table(true),K=HZcv06.K,bad=[],rows=[],named=${JSON.stringify(NAMED)},doors={};
const cheb=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
for(const b of BUILD)for(const k in named)if(b.n===named[k])doors[k]={x:b.dx,y:b.dy};
const open=(x,y)=>{const c=MAP[y]&&MAP[y][x];return !!c&&!solid(c)&&c!=="D"},N=[[1,0],[-1,0],[0,1],[0,-1]];
const whole=(x,y)=>{const s=N.map(([a,b])=>[x+a,y+b]).filter(([a,b])=>open(a,b));if(s.length<2)return false;const seen=new Set([s[0][1]*MW+s[0][0]]),q=[s[0]];
 for(let h=0;h<q.length;h++)for(const [a,b] of N){const X=q[h][0]+a,Y=q[h][1]+b,k=Y*MW+X;if(seen.has(k)||(X===x&&Y===y)||!open(X,Y))continue;seen.add(k);q.push([X,Y])}
 return s.every(([a,b])=>seen.has(b*MW+a))};
for(const id in t)for(const r of t[id]){const words=[r.a,r.b,r.grass].filter(Boolean);rows.push(r.k+":"+r.squares.length);
 words.forEach((w,i)=>{if(!doors[w])bad.push([r.k,"no building",w]);else if(!r.es.includes(w))bad.push([r.k,"the sentence does not name",w]);else if(r.doors[i].x!==doors[w].x||r.doors[i].y!==doors[w].y)bad.push([r.k,"wrong door for",w])});
 if(r.squares.length<2)bad.push([r.k,"fewer than two squares"]);
 for(const q of r.squares){const c=MAP[q.y][q.x];
  if(!findPath(q.x,q.y))bad.push([r.k,q,"the hero cannot reach it"]);
  if(!whole(q.x,q.y))bad.push([r.k,q,"a chest here cuts the street"]);
  if(doorAdj(q.x,q.y))bad.push([r.k,q,"at a door"]);
  if(r.grass){const g=doors[r.grass],d=cheb(q,g);if(c!==",")bad.push([r.k,q,"not grass",c]);
   for(const k in doors)if(k!==r.grass&&cheb(q,doors[k])<d)bad.push([r.k,q,"nearer to",k])}
  else{const a=doors[r.a],b=doors[r.b];if(c!==".")bad.push([r.k,q,"not open ground",c]);
   for(const d of [a,b]){const v=cheb(q,d);if(v<3||v>9)bad.push([r.k,q,"door distance",v])}
   if(q.x<Math.min(a.x,b.x)-K.grow||q.x>Math.max(a.x,b.x)+K.grow||q.y<Math.min(a.y,b.y)-K.grow||q.y>Math.max(a.y,b.y)+K.grow)bad.push([r.k,q,"outside the box"])}}}
return {rows,bad,grass:rows.filter(r=>/^monte/.test(r)).length,here:Object.values(HZcv06.table(false)).flat().map(r=>r.k)}})()`;

/* page side: two scripted searchers on the live grid, both starting beside Tío Jairo. Steps are squares walked.
   told     walks to the place the sentence names (half way between the two doors, or the named door and then its
            grass) and looks around it, nearest square first
   sweeps   did not listen: walks the district in lanes five squares apart, which with a sight of two misses
            nothing; eight ways of doing it, from each corner, along the rows and along the columns */
const SIM = `(()=>{
const ok=(x,y)=>{const t=MAP[y]&&MAP[y][x];return !!t&&!solid(t)&&t!=="D"},N=[[1,0],[-1,0],[0,1],[0,-1]];
const cheb=(a,b)=>Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));
function dist(from){const d=new Map([[from[1]*MW+from[0],0]]),q=[from];for(let h=0;h<q.length;h++){const [x,y]=q[h],v=d.get(y*MW+x);for(const [a,b] of N){const k=(y+b)*MW+x+a;if(d.has(k)||!ok(x+a,y+b))continue;d.set(k,v+1);q.push([x+a,y+b])}}return d}
function path(from,to){const prev=new Map([[from[1]*MW+from[0],-1]]),q=[from];for(let h=0;h<q.length;h++){const [x,y]=q[h];if(x===to[0]&&y===to[1]){const out=[];let k=y*MW+x;while(prev.get(k)!==-1){out.unshift([k%MW,Math.floor(k/MW)]);k=prev.get(k)}return out}for(const [a,b] of N){const k=(y+b)*MW+x+a;if(prev.has(k)||!ok(x+a,y+b))continue;prev.set(k,y*MW+x);q.push([x+a,y+b])}}return null}
function snap(p,r){let best=null,bd=1e9;for(let y=p[1]-r;y<=p[1]+r;y++)for(let x=p[0]-r;x<=p[0]+r;x++){if(!ok(x,y))continue;const d=(x-p[0])*(x-p[0])+(y-p[1])*(y-p[1]);if(d<bd){bd=d;best=[x,y]}}return best}
function run(from,points,L,sight,nearest){let at=from,steps=0;const left=points.slice();if(cheb(at,L)<=sight)return {steps,found:true};
 while(left.length){let i=0;if(nearest){const d=dist(at);let bd=1e9;left.forEach((p,j)=>{const v=d.get(p[1]*MW+p[0]);if(v!==undefined&&v<bd){bd=v;i=j}});if(bd===1e9)break}
  const way=path(at,left.splice(i,1)[0]);if(!way)continue;
  for(const s of way){at=s;steps++;if(cheb(at,L)<=sight)return {steps,found:true}}}
 return {steps,found:false}}
const then=(a,b)=>({steps:a.steps+b.steps,found:b.found});
window.__sim=function(L,row,box){const K=HZcv06.K,sight=K.near,j=NPCS.find(n=>n.id==="vet"),from=snap([j.hx==null?j.x:j.hx,(j.hy==null?j.y:j.hy)+1],2);
 const doors=row.doors.map(d=>[d.x,d.y]);let told;
 if(row.grass){const g=doors[0],front=snap(g,2),all=Object.values(${JSON.stringify(NAMED)}).map(n=>{const b=BUILD.find(b=>b.n===n);return [b.dx,b.dy]}),grass=[];
  for(let y=g[1]-K.far;y<=g[1]+K.far;y++)for(let x=g[0]-K.far;x<=g[0]+K.far;x++){if(!MAP[y]||MAP[y][x]!==",")continue;const d=cheb([x,y],g);if(d>K.far||all.some(o=>cheb([x,y],o)<d))continue;grass.push([x,y])}
  const a=run(from,[front],L,sight,false);told=a.found?a:then(a,run(front,grass,L,sight,true))}
 else{const mid=[Math.round((doors[0][0]+doors[1][0])/2),Math.round((doors[0][1]+doors[1][1])/2)],c=snap(mid,3),near=[];
  for(let y=mid[1]-3;y<=mid[1]+3;y++)for(let x=mid[0]-3;x<=mid[0]+3;x++)if(ok(x,y))near.push([x,y]);
  const a=run(from,[c],L,sight,false);told=a.found?a:then(a,run(c,near,L,sight,true))}
 const [x0,y0,x1,y1]=box,xs=[],ys=[],sweeps=[];for(let x=x0+2;x<=x1;x+=5)xs.push(x);for(let y=y0+2;y<=y1;y+=5)ys.push(y);
 for(const rows of [true,false])for(const fx of [false,true])for(const fy of [false,true]){
  const XS=fx?xs.slice().reverse():xs,YS=fy?ys.slice().reverse():ys,pts=[];
  if(rows)YS.forEach((y,i)=>{(i%2?XS.slice().reverse():XS).forEach(x=>{const p=snap([x,y],2);if(p)pts.push(p)})});
  else XS.forEach((x,i)=>{(i%2?YS.slice().reverse():YS).forEach(y=>{const p=snap([x,y],2);if(p)pts.push(p)})});
  sweeps.push(run(from,pts,L,sight,false))}
 const n=sweeps.map(s=>s.steps);
 return {told:told.steps,toldFound:told.found,missed:sweeps.filter(s=>!s.found).length,mean:Math.round(n.reduce((a,b)=>a+b,0)/n.length),min:Math.min(...n),max:Math.max(...n)}};
return 1})()`;

/* page side: a walk of len squares that ends beside lantern id and starts at least four squares from it */
const WAY = (id, len) => `(()=>{const p=st.vida.spots[${JSON.stringify(id)}],N=[[1,0],[-1,0],[0,1],[0,-1]];
const free=(x,y)=>{const c=MAP[y]&&MAP[y][x];return !!c&&!solid(c)&&c!=="D"&&c!==","&&!doorAdj(x,y)&&!NPCS.some(n=>Math.abs(n.x-x)+Math.abs(n.y-y)<2)&&!(x===p.x&&y===p.y)};
const d=new Map(),q=[],prev=new Map();for(const [a,b] of N)if(free(p.x+a,p.y+b)){d.set((p.y+b)*MW+p.x+a,1);q.push([p.x+a,p.y+b])}
for(let h=0;h<q.length;h++){const [x,y]=q[h],v=d.get(y*MW+x);if(v>=${len})continue;for(const [a,b] of N){const k=(y+b)*MW+x+a;if(d.has(k)||!free(x+a,y+b))continue;d.set(k,v+1);prev.set(k,y*MW+x);q.push([x+a,y+b])}}
let far=null;for(const [k,v] of d)if(v===${len}&&Math.max(Math.abs(k%MW-p.x),Math.abs(Math.floor(k/MW)-p.y))>=4){far=k;break}
if(far===null)return null;const way=[];for(let k=far;k!==undefined;k=prev.get(k))way.push([k%MW,Math.floor(k/MW)]);return {spot:[p.x,p.y],way}})()`;
/* page side: a free square beside lantern id and the way to face it from there */
const BESIDE = id => `(()=>{const p=st.vida.spots[${JSON.stringify(id)}];for(const [a,b,dir] of [[1,0,"left"],[-1,0,"right"],[0,1,"up"],[0,-1,"down"]]){const x=p.x+a,y=p.y+b,c=MAP[y]&&MAP[y][x];if(c&&!solid(c)&&c!=="D"&&!NPCS.some(n=>n.x===x&&n.y===y))return [x,y,dir]}return null})()`;
const LAMP = id => `(()=>{const p=st.vida.spots[${JSON.stringify(id)}];return {at:p?[p.x,p.y]:null,chest:CHESTS.some(c=>c.id==="vida_${id}"),tile:p&&MAP[p.y]?MAP[p.y][p.x]:""}})()`;
/* page side: every sentence the build asks the voice for, and every banner as it is put on the page */
const SPY = `(()=>{if(window.__said)return 1;window.__said=[];window.__banners=[];const s0=HZcv.say;HZcv.say=function(t){__said.push(String(t));return s0.apply(this,arguments)};
new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.nodeType===1&&n.classList.contains("toast")&&!n.__seen){n.__seen=1;__banners.push(n.textContent)}}).observe(document.body,{childList:true,subtree:true});return 1})()`;
/* page side: a free square near Tío Jairo that is at least six squares from every lantern of the hunt */
const AWAY = `(()=>{const j=NPCS.find(n=>n.id==="vet"),s=st.vida.spots,far=(x,y)=>["hunt1","hunt2","hunt3"].every(k=>Math.max(Math.abs(s[k].x-x),Math.abs(s[k].y-y))>=6),ok=(x,y)=>{const c=MAP[y]&&MAP[y][x];return !!c&&!solid(c)&&c!=="D"&&c!==","&&!doorAdj(x,y)&&!NPCS.some(n=>Math.abs(n.x-x)+Math.abs(n.y-y)<2)};
for(let r=2;r<9;r++)for(let y=j.y-r;y<=j.y+r;y++)for(let x=j.x-r;x<=j.x+r;x++)if(ok(x,y)&&far(x,y)&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>ok(x+a,y+b)&&far(x+a,y+b)))return [x,y];return null})()`;
const BAR = `(()=>{const b=document.getElementById("hzcvBar"),s=n=>b&&b.querySelector("[data-slot="+n+"]"),box=e=>{if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]};
const g=s("goal"),c=s("clue"),p=s("prompt"),k=c&&c.querySelector(".sena06");
return {goal:g?g.innerText.trim():"",clue:c?c.innerText.trim():"",lang:k?k.getAttribute("lang")||"":"",on:document.body.classList.contains("hzcv06-on"),
 x:getComputedStyle(document.getElementById("hudNext"),"::after").content.replace(/"/g,""),
 hud:document.querySelector("#world .hud").getBoundingClientRect().height,boxes:{goal:box(g),clue:box(c),prompt:box(p)},
 px:k?[k].concat([...k.querySelectorAll("*")]).map(e=>parseFloat(getComputedStyle(e).fontSize)):[]}})()`;

(async () => {
  const T = await start('cv06', 9564), C = T.C, K = T.KEY;
  const until = async (expr, ms) => { const t0 = Date.now(); do { if (await T.J(expr)) return Date.now() - t0; await sleep(80) } while (Date.now() - t0 < (ms || 5000)); return -1 };
  /* the map with nothing in front of it, after the offers the game makes a couple of seconds into a new state */
  const calm = async () => { await sleep(2600); await T.ready(); await sleep(400); const ok = await T.ready(); await T.ev('try{if(st.nav)clearNav()}catch(e){}autoWalk=false;1'); return ok };
  const vida = js => T.ev(`(()=>{const d=HZVida.debug.S();${js};try{updHud()}catch(e){}return 1})()`);
  const errors = n => T.chk('no page errors ' + n, !C.exc.length, C.exc);
  const purse = () => T.J('({cash:st.cash,xp:st.xp})');
  const gain = (a, b) => ({ cash: b.cash - a.cash, xp: b.xp - a.xp });
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const lamp = id => T.J(LAMP(id)), bar = () => T.J(BAR), sena = () => T.J('HZcv06.state()');
  const toasts = () => T.J('[...document.querySelectorAll(".toast")].map(t=>{const r=t.getBoundingClientRect();return {t:t.textContent,notes:t.children.length>0,mid:Math.round(r.left+r.width/2),top:Math.round(r.top),px:parseFloat(getComputedStyle(t).fontSize)}})');
  /* A on what the hero faces, then what it paid. The game adds a part of the pay a moment later, so both pages wait alike. */
  const press = async done => { const p0 = await purse(); await T.tap(A); await until(done, 3000); await sleep(1500); return gain(p0, await purse()) };

  const BTN = { '1,0': RIGHT, '-1,0': LEFT, '0,1': DOWN, '0,-1': UP }, DIR = { '1,0': 'right', '-1,0': 'left', '0,1': 'down', '0,-1': 'up' };
  const stepTo = async (x, y) => {
    for (let i = 0; i < 3; i++) {
      const p = await T.J('[P.x,P.y]');
      if (p[0] === x && p[1] === y) return true;
      await T.tap(BTN[(x - p[0]) + ',' + (y - p[1])]);
      if (await until(`P.x===${x}&&P.y===${y}&&!stepping`, 1300) >= 0) return true;
    }
    return false;
  };
  /* script: the hero is put at the far end of a short walk. Pad: every step of it, then a turn to the lantern.
     Answers what was seen after each step: how far the lantern was, whether its chest stood, how often the pad shook. */
  const approach = async id => {
    for (const len of [6, 7, 8, 5]) {
      const w = await T.J(WAY(id, len));
      if (!w) continue;
      await T.place(w.way[0][0], w.way[0][1], 'down');
      await T.spy(); await T.ev('__banners.length=0;1');
      const seen = []; let ok = true;
      for (let i = 1; i < w.way.length && ok; i++) {
        ok = await stepTo(w.way[i][0], w.way[i][1]); await sleep(120);
        const l = await lamp(id);
        seen.push({ far: Math.max(Math.abs(w.way[i][0] - w.spot[0]), Math.abs(w.way[i][1] - w.spot[1])), chest: l.chest, shakes: (await T.rumbles()).length });
      }
      if (!ok) continue;
      const last = w.way[w.way.length - 1], d = (w.spot[0] - last[0]) + ',' + (w.spot[1] - last[1]);
      for (let i = 0; i < 3 && await T.J('P.dir') !== DIR[d]; i++) { await T.tap(BTN[d]); await sleep(250) }
      return { seen, spot: w.spot, facing: await T.J('P.dir') === DIR[d] && await T.J(`P.x===${last[0]}&&P.y===${last[1]}`) };
    }
    return null;
  };
  /* the lantern comes into view on the first step that is within two squares, and the pad says nothing before that */
  const fair = r => !!r && r.facing && r.seen.length > 1 && r.seen[0].far > 2 && r.seen.every((s, i) => s.far > 2 ? !s.chest && !s.shakes : s.chest && (r.seen[i - 1].far <= 2 || s.shakes > 0));

  let solo = '';
  try {
    /* ---- the previous release: what a lantern pays, and a save with a hunt under way ---- */
    T.chk('the previous release reaches the map', await T.fresh(BASE));
    await calm();
    const old = { pay: {} };
    const take = async (id, done) => {
      const s = await T.J(BESIDE(id));
      await T.place(s[0], s[1], s[2]);
      const g = await press(done);
      await T.ready();
      return g;
    };
    const FOUND = n => `(!st.vida.side&&${n}===3)||(!!st.vida.side&&st.vida.side.found.length===${n})`;
    await vida('d.step=3;d.started=true;HZVida.debug.ensureSpots()');
    const oldStory = await lamp('lantern');
    old.pay.lantern = await take('lantern', 'st.vida.step===4');
    T.chk('there the story lantern is a chest on the map from the start, and A on it pays', oldStory.chest && oldStory.tile === 'T' && old.pay.lantern.cash > 0 && await T.J('st.vida.step') === 4, { oldStory, pay: old.pay.lantern });
    await calm();
    await vida('d.step=HZVida.debug.QUESTS_V.length;d.side=null;d.activity=null');
    await T.ev('HZVida.debug.pickSide("hunt");1'); await sleep(900); await T.ready();
    old.nav = await T.J('st.nav'); old.spots = await T.J('st.vida.spots');
    T.chk('the watch can fail: there the hunt starts with a drawn path to the first lantern', !!old.nav && old.nav.vidaSpot === 'hunt1', old.nav);
    await T.ev('autoWalk=false;1');
    const oldSave = await T.saved();
    await T.ev('try{clearNav()}catch(e){}1');
    for (const [i, id] of ['hunt1', 'hunt2', 'hunt3'].entries()) old.pay[id] = await take(id, FOUND(i + 1));
    T.note('paid on the previous release: ' + JSON.stringify(old.pay));
    T.chk('there each lantern pays', ['hunt1', 'hunt2', 'hunt3'].every(id => old.pay[id].cash > 0), old.pay);

    /* ---- the page ---- */
    T.chk('a fresh save reaches the map', await T.fresh());
    await calm(); await T.ev(SPY); await T.ev(SIM);
    const first = await sena();
    T.chk('the four lanterns have a square and a sentence, and none is a chest on the map', ['lantern', 'hunt1', 'hunt2', 'hunt3'].every(id => first.sena.p[id] && first.sena.r[id]) && await T.J('!CHESTS.some(c=>/^vida_/.test(c.id))'), first);

    /* ---- the table on the live map ---- */
    const geo = await T.J(GEO);
    T.note('rows and squares: ' + geo.rows.join('  '));
    T.chk('every square of every sentence: 3 to 9 squares from each named door and in the box between them (2 squares of margin), or grass with the named building nearest; reachable; never cutting a street', geo.rows.length === 6 && !geo.bad.length, geo.bad.slice(0, 12));
    T.chk('both grass sentences have squares on this map, and without cv05b neither is used', geo.grass === 2 && await T.J('!HZcv.has("cv05b")') && geo.here.length === 4 &&!geo.here.some(k => /^monte/.test(k)), geo);
    const days = await T.J(`(()=>{const o=[];for(let d=1;d<=12;d++){const p=HZcv06.plan(d,false),q=HZcv06.plan(d,true);o.push([Object.values(p).map(v=>v?v.x+","+v.y+MAP[v.y][v.x]:"none"),Object.values(q).map(v=>v?v.k:"none")])}return o})()`);
    const sets = days.map(d => d[0].join(' '));
    T.chk('twelve days: four different open squares each day, never grass, and no two days in a row alike', sets.every(s => !/none|,\d+,|[^.\d, ]/.test(s) && new Set(s.split(' ')).size === 4) && sets.every((s, i) => !i || s !== sets[i - 1]) && new Set(sets).size >= 3, sets);
    T.chk('with the grass rows allowed they take their turn: each grass sentence on some days, the street sentence on the others', ['monte_plaza', 'monte_taller', 'plaza_iglesia', 'taller_muelle'].every(k => days.some(d => d[1].includes(k))), days.map(d => d[1].join(' ')));

    /* ---- two searchers, every square of every row ---- */
    const tab = await T.J('HZcv06.table(true)'), sims = [];
    for (const id in tab) for (const r of tab[id]) for (const q of r.squares) sims.push(Object.assign({ k: r.k, at: q.x + ',' + q.y }, await T.J(`__sim([${q.x},${q.y}],${JSON.stringify(r)},${JSON.stringify(DISTRICT)})`)));
    const byRow = {};
    for (const s of sims) { const b = byRow[s.k] = byRow[s.k] || { told: 0, mean: 1e9, min: 1e9, worst: 1e9, lucky: 1e9 }; b.told = Math.max(b.told, s.told); b.mean = Math.min(b.mean, s.mean); b.worst = Math.min(b.worst, s.mean / Math.max(1, s.told)); b.lucky = Math.min(b.lucky, s.min / Math.max(1, s.told)) }
    for (const k in byRow) T.note(k + ': told walks at most ' + byRow[k].told + ' steps; the sweep averages at least ' + byRow[k].mean + ' (' + byRow[k].worst.toFixed(1) + ' times as many at worst; its luckiest start ' + byRow[k].lucky.toFixed(1) + ' times)');
    T.chk('the one who understood finds every lantern, and the sweep misses none', sims.every(s => s.toldFound && !s.missed), sims.filter(s => !s.toldFound || s.missed));
    T.chk('ignoring the sentence costs at least three times the steps on average, for every square of every row', sims.every(s => s.mean >= 3 * Math.max(1, s.told)), sims.filter(s => s.mean < 3 * Math.max(1, s.told)));

    /* ---- the story: a person goal still walks on one X, then Jairo says where ---- */
    await vida('d.step=2;d.started=true');
    await calm();
    const j0 = await T.J('[P.x,P.y]');
    await T.tap(X);
    const walked = await until('!!st.nav&&st.nav.npc==="vet"&&(autoWalk||P.x!==' + j0[0] + '||P.y!==' + j0[1] + ')', 2500);
    T.chk('script: story step 2. One X walks to Tío Jairo, as before', walked >= 0, await T.J('({nav:st.nav,walk:autoWalk})'));
    const LINE = '!!document.querySelector("#hzr .vida-line")';
    await until(LINE + '||(!autoWalk&&!stepping&&(()=>{const n=NPCS.find(n=>n.id==="vet");return Math.abs(n.x-P.x)+Math.abs(n.y-P.y)===1})())', 15000);
    await sleep(400);
    if (!(await T.J(LINE))) { await T.tap(A); await until(LINE, 2500) }
    if (!(await T.J(LINE))) { T.note('script: Jairo was not reached on foot, his talk is opened directly'); await T.ev('toWorld();HZVida.talkInside("vet");1'); await sleep(900) }
    await sleep(500);
    const said = await T.J('(document.querySelector("#hzr .vida-line")||{innerText:""}).innerText');
    const plan1 = await T.J('HZcv06.state().sena');
    T.chk('Jairo names the place the lantern is in, and no longer the café and the Casa de la Cultura', /El farol está entre la plaza y la iglesia\./.test(said) && !/cafetería|Cultura/.test(said) && plan1.r.lantern === 'farol', said);
    await T.shot('cv06_jairo'); await T.fits('Jairo\'s line');
    await T.tap(A);
    if (await until('st.vida.step===3', 3000) < 0) { T.note('script: the first reply is clicked'); await T.ev('document.querySelector(\'#hzr [data-hzr="choice0"]\').click();1'); await until('st.vida.step===3', 3000) }
    await calm();

    const clueEs = 'El farol está entre la plaza y la iglesia.';
    let b = await bar(), l = await lamp('lantern');
    T.chk('the lantern chapter: the bar carries the Spanish sentence, the button reads Seña, and no chest stands on the map', await T.J('st.vida.step') === 3 && b.goal.includes(clueEs) && b.on && b.x === 'Seña · X' && /Mantén/.test(b.clue) && !l.chest && l.tile === '.', { b, l });
    await T.shot('cv06_clue');
    const hud0 = b.hud;
    await sleep(3000); await T.ev('__said.length=0;__banners.length=0;1');
    const at0 = await T.J('[P.x,P.y]');
    await T.tap(X); await sleep(700);
    let s = await T.J('({nav:st.nav,walk:!!autoWalk,at:[P.x,P.y],said:__said.slice(),banners:__banners.slice(),n:HZcv06.state().sena.n})'), ts = await toasts();
    const mine1 = ts.find(t => t.t === 'Tío Jairo: «' + clueEs + '»');
    T.chk('X draws no path and walks nowhere: it says the sentence again', !s.nav && !s.walk && same(s.at, at0) && same(s.said, [clueEs]) && same(s.banners, ['Tío Jairo: «' + clueEs + '»']) && s.n.lantern === 0, s);
    T.chk('as a banner under the strip, in Spanish only, 15 px or more', !!mine1 && !mine1.notes && Math.abs(mine1.mid - 640) < 12 && mine1.top > hud0 && mine1.top < hud0 + 60 && mine1.px >= 15, ts);
    await T.shot('cv06_said');
    T.note('Jairo\'s clue has a clip on this page: ' + await T.J(`HZcv.voiced(${JSON.stringify(clueEs)})`) + ' (false until it is recorded; the sentence then stands as text)');
    T.chk('the line Jairo opens the hunt with keeps its clip', await T.J(`HZcv.voiced(${JSON.stringify(HUNT_LINE)})`));
    await sleep(600); await T.tap(X); await sleep(500);
    T.chk('and X says it again', (await T.J('__said.length')) === 2 && !(await T.J('st.nav')), await T.J('__said'));
    await T.tap(X, 900); await sleep(400);
    b = await bar(); s = await sena();
    T.chk('holding X shows the English on the bar and the search counts as helped', b.lang === 'en' && b.clue === 'The lantern is between the plaza and the church.' && s.sena.h.lantern === 1 && !(await T.J('st.nav')) && b.hud === hud0, { b, h: s.sena.h });
    await T.shot('cv06_english');
    await T.fits('the map with the clue');

    let r = await approach('lantern');
    T.note('the walk to the story lantern: ' + JSON.stringify(r && r.seen));
    const shakes = await T.rumbles(), told = await T.J('__banners.slice()');
    T.chk('pad: nothing shows and nothing shakes until the hero is two squares away; there the chest appears', fair(r), r);
    T.chk('with a purr of 60 ms at .5 and .6 and a banner', shakes.some(v => v.ms === 60 && v.strong === .5 && Math.abs(v.weak - .6) < .01) && told.includes('¡Ahí está el farol!'), { shakes, told });
    await T.shot('cv06_in_sight');
    b = await bar();
    await T.tap(X);
    T.chk('in sight the button reads Ruta again and X walks to it', b.x === 'Ruta · X' && !b.on && await until('!!st.nav&&st.nav.vidaSpot==="lantern"', 2000) >= 0, { b, nav: await T.J('st.nav') });
    await sleep(500); await T.ev('try{clearNav()}catch(e){}autoWalk=false;1');
    await T.spy();
    let got = await press('st.vida.step===4'), mem = await T.J('st.vida.mem.cv06_farol||null');
    l = await lamp('lantern');
    T.chk('A on the lantern pays exactly what it paid: ' + JSON.stringify(old.pay.lantern), same(got, old.pay.lantern) && await T.J('st.vida.step') === 4, { got, was: old.pay.lantern });
    T.chk('the record is told once, as helped; the chest is gone and the pad gives its large tick', !!mem && mem.heard === 1 && mem.right === 1 && mem.helped === 1 && mem.cold === 0 && !l.chest && l.tile === '.' && (await T.rumbles()).some(v => v.ms === 120), { mem, l, shakes: await T.rumbles() });
    await T.shot('cv06_found');
    await calm(); errors('in the story chapter');

    /* ---- the daily hunt ---- */
    await vida('d.step=HZVida.debug.QUESTS_V.length;d.side=null;d.activity=null');
    await T.ev('__said.length=0;1');
    await T.ev('HZVida.debug.pickSide("hunt");1'); await sleep(900); await T.ready();
    const h1 = await T.J('HZcv06.plan(st.vida.day,false).hunt1');
    b = await bar(); s = await T.J('({nav:st.nav,said:__said.slice(),side:st.vida.side,chests:CHESTS.filter(c=>/^vida_/.test(c.id)).length})');
    T.chk('script: the story is over and «Faroles extraviados» is taken. No path: the bar and Jairo give the first sentence, and no lantern is on the map', !s.nav && s.side && s.side.id === 'hunt' && b.goal.includes(h1.es) && same(s.said, [h1.es]) && s.chests === 0 && b.x === 'Seña · X', { b, s, h1 });
    await T.ev('HZVida.talkInside("vet");1'); await sleep(900);
    const opens = await T.J('(document.querySelector("#hzr .vida-line")||{innerText:""}).innerText');
    T.chk('Jairo still opens with the three places, which stay true', opens.includes('cerca de la plaza, de la iglesia y del taller'), opens);
    await T.ready(); await calm();

    /* the first lantern of the hunt lies beside the story one, where the hero still stands */
    const far = await T.J(AWAY);
    await T.place(far[0], far[1], 'down');
    T.note('script: the hero is put at ' + far + ', six squares or more from every lantern');
    await T.ev('HZcv.S().sena.n.hunt1=149;delete HZcv.S().sena.h.hunt1;1');
    const here = await T.J('[P.x,P.y]'), next = await T.J(`(()=>{for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=P.x+a,y=P.y+b,c=MAP[y][x];if(c&&!solid(c)&&c!=="D"&&c!==","&&!doorAdj(x,y)&&!NPCS.some(n=>n.x===x&&n.y===y))return [x,y]}return null})()`);
    const moved = await stepTo(next[0], next[1]);
    s = await sena(); b = await bar();
    T.chk('script: 149 steps searched. One more step on the pad makes 150 and the bar is still Spanish only', moved && s.sena.n.hunt1 === 150 && !s.sena.h.hunt1 && b.lang !== 'en', { moved, here, n: s.sena.n, b });
    await T.tap(X); await sleep(600);
    s = await sena(); b = await bar();
    T.chk('after 150 steps X adds the English by itself, and still draws no path', s.sena.h.hunt1 === 1 && b.lang === 'en' && b.clue === 'There\'s one between the plaza and the church.' && !(await T.J('st.nav')), { h: s.sena.h, b });
    await T.ev('HZcv.S().sena.n.hunt1=299;1');
    const back = await stepTo(here[0], here[1]);
    await T.tap(X);
    const drawn = await until('!!st.nav&&st.nav.vidaSpot==="hunt1"', 2500);
    l = await lamp('hunt1');
    T.chk('script: 299 steps. One more and X draws the path again, with the lantern on the map', back && drawn >= 0 && l.chest && l.tile === 'T', { back, nav: await T.J('st.nav'), l });
    const there = await until('!autoWalk&&!stepping&&(p=>Math.abs(p.x-P.x)+Math.abs(p.y-P.y)===1)(st.vida.spots.hunt1)', 25000);
    if (there < 0) { T.note('script: the walk did not end beside the lantern, the hero is put there'); const q = await T.J(BESIDE('hunt1')); await T.ev('try{clearNav()}catch(e){}autoWalk=false;1'); await T.place(q[0], q[1], q[2]) }
    await sleep(500);
    const face = await T.J('(p=>({x:P.x+({left:-1,right:1}[P.dir]||0)===p.x,y:P.y+({up:-1,down:1}[P.dir]||0)===p.y}))(st.vida.spots.hunt1)');
    T.chk('X walked the hero to the lantern and turned him to it', there >= 0 && face.x && face.y, { there, face });
    got = await press(FOUND(1)); mem = await T.J('st.vida.mem.cv06_plaza_iglesia||null');
    T.chk('the path came back at no loss of pay: ' + JSON.stringify(old.pay.hunt1) + ', and the record says helped', same(got, old.pay.hunt1) && !!mem && mem.helped === 1 && mem.cold === 0, { got, was: old.pay.hunt1, mem });
    await T.ready();

    for (const id of ['hunt2', 'hunt3']) {
      await sleep(3000); await T.ready();
      const want = await T.J(`HZcv06.plan(st.vida.day,false).${id}`), key = 'cv06_' + want.k;
      b = await bar(); l = await lamp(id);
      const hidden = b.goal.includes(want.es) && b.x === 'Seña · X' && !l.chest && l.tile === '.' && same(l.at, [want.x, want.y]);
      r = await approach(id);
      T.note('the walk to ' + id + ': ' + JSON.stringify(r && r.seen));
      got = await press(FOUND(id === 'hunt2' ? 2 : 3)); mem = await T.J(`st.vida.mem[${JSON.stringify(key)}]||null`);
      T.chk(id + ' «' + want.es + '»: hidden, found on foot from two squares, pays ' + JSON.stringify(old.pay[id]) + ', recorded as understood without help', hidden && fair(r) && same(got, old.pay[id]) && !!mem && mem.cold === 1 && mem.helped === 0, { hidden, b: b.goal, l, r, got, was: old.pay[id], mem });
      if (id === 'hunt3') await T.shot('cv06_hunt_done');
      await T.ready();
    }
    await calm();
    s = await T.J('({side:st.vida.side,done:st.vida.sideDay.hunt===st.vida.day,chests:CHESTS.filter(c=>/^vida_/.test(c.id)).length,tiles:["hunt1","hunt2","hunt3"].map(k=>MAP[st.vida.spots[k].y][st.vida.spots[k].x]).join("")})');
    T.chk('the hunt is done for the day and the three chests are off the map', !s.side && s.done && s.chests === 0 && s.tiles === '...', s);

    /* a square that hides a lantern nobody is looking for is plain ground */
    const q2 = await T.J(BESIDE('hunt2')), sp2 = await T.J('st.vida.spots.hunt2');
    await T.place(q2[0], q2[1], q2[2]); await sleep(3000); await T.ev('__banners.length=0;1');
    await T.tap(A); await sleep(600);
    const plain = await T.J('({toasts:__banners.slice(),dlg:!!dlgOpen,mode,spot:st.vida.spots.hunt2})');
    const onIt = await stepTo(sp2.x, sp2.y);
    T.chk('A on a hidden lantern says nothing, and the hero walks over the square', !plain.toasts.some(t => /Farol/.test(t)) && same(plain.spot, sp2) && onIt, { plain, onIt });
    await T.ready();

    /* ---- the next day ---- */
    const day0 = await T.J('({day:st.vida.day,spots:st.vida.spots})');
    await T.ev('HZVida.debug.advanceTime(1440);updHud();1'); await sleep(500); await T.ready();
    const day1 = await T.J('({day:st.vida.day,spots:st.vida.spots,plan:HZcv06.plan(st.vida.day,false),chests:CHESTS.filter(c=>/^vida_/.test(c.id)).length})');
    T.chk('script: a day passes. The lanterns lie somewhere else, where that day\'s plan puts them, still hidden', day1.day === day0.day + 1 && !same(day0.spots, day1.spots) && ['lantern', 'hunt1', 'hunt2', 'hunt3'].every(id => day1.spots[id].x === day1.plan[id].x && day1.spots[id].y === day1.plan[id].y) && day1.chests === 0, { day0, day1 });

    /* ---- the bar with its longest text, at the three text sizes ---- */
    const size = async ts => { await T.ev(`document.body.classList.remove("ts1","ts2");${ts ? 'document.body.classList.add("' + ts + '");' : ''}updHud();1`); await sleep(500) };
    const plainHud = {};
    for (const ts of ['', 'ts1', 'ts2']) { await size(ts); plainHud[ts] = (await bar()).hud }
    await size('');
    await T.ev('HZVida.debug.pickSide("hunt");1'); await sleep(900); await T.ready(); await calm();
    await T.ev('(()=>{const d=HZVida.debug.S(),c=HZcv.S().sena;d.side.found=["hunt1","hunt2"];c.r.hunt3="monte_taller";c.h.hunt3=1;updHud();return 1})()');
    const sizes = [];
    for (const ts of ['', 'ts1', 'ts2']) {
      await size(ts);
      const m = await bar(), f = await T.fit();
      sizes.push({ ts, goal: m.goal, clue: m.clue, hud: m.hud, boxes: m.boxes, px: m.px, fit: f.w <= 1281 && f.h <= 801 && !f.scrollers.length && !f.off.length });
      if (!ts) await T.shot('cv06_longest');
    }
    await T.ev('document.body.classList.remove("ts1","ts2");HZcv.S().sena.h.hunt3=0;delete HZcv.S().sena.h.hunt3;updHud();1'); await sleep(300);
    const hint = await bar();
    const line = m => m.boxes.goal && m.boxes.clue && m.boxes.prompt && m.boxes.goal[3] - m.boxes.goal[1] < 26 && m.boxes.clue[3] - m.boxes.clue[1] < 26 && m.boxes.goal[2] <= m.boxes.clue[0] && m.boxes.clue[2] <= m.boxes.prompt[0] && m.boxes.prompt[2] <= 1280;
    T.chk('script: the longest sentence with its English and the Frases prompt. One line each, no overlap, the strip as tall as with no clue on it (' + Object.values(plainHud).join(', ') + ' px), text 15 px or more, at all three text sizes', sizes.every(m => m.goal.includes('Hay uno en el monte, al lado del taller.') && m.clue === 'There\'s one in the tall grass, beside the workshop.' && line(m) && m.hud === plainHud[m.ts] && m.fit && m.px.length && m.px.every(v => v >= 15)), sizes);
    T.chk('the hold hint is one line of 15 px too', line(hint) && /Mantén/.test(hint.clue) && hint.px.every(v => v >= 15) && hint.hud === plainHud[''], hint);
    await T.ev('HZcv.S().sena.r.hunt3=HZcv06.plan(st.vida.day,false).hunt3.k;updHud();1');
    await T.fits('the map'); await T.text12('the map');
    errors('on the page');
    const mine = await T.saved();

    /* ---- alone: the shared helpers, cv04 and this build ---- */
    solo = path.join(ROOT, 'out', 'cv06_solo.html');
    cp.execFileSync(process.execPath, [path.join(__dirname, 'chain.js'), '--only', 'cv04,cv06', solo], { stdio: 'ignore' });
    T.chk('alone with cv04: a fresh save reaches the map', await T.fresh(solo));
    await calm(); await T.ev(SPY);
    await vida('d.step=3;d.started=true;HZVida.debug.ensureSpots()'); await calm();
    b = await bar(); l = await lamp('lantern');
    await T.tap(X); await sleep(700);
    s = await T.J('({nav:st.nav,said:__said.slice(),marks:[...document.querySelectorAll(\'meta[content="applied"]\')].map(m=>m.name).filter(n=>/^cv/.test(n)).join(" ")})');
    T.chk('alone (' + s.marks + '): the sentence on the bar, no chest, and X sets no path', s.marks === 'cv00 cv04 cv06' && b.goal.includes(clueEs) && !l.chest && !s.nav && same(s.said, [clueEs]), { b, l, s });
    r = await approach('lantern');
    got = await press('st.vida.step===4');
    T.chk('alone: found from two squares on foot, and A pays the same', fair(r) && same(got, old.pay.lantern), { r, got });
    await T.fits('the map, alone'); errors('alone');

    /* ---- saves, both ways ---- */
    await T.load(T.page, { [K]: oldSave });
    const navNow = await T.J('st.nav');
    await calm();
    const o0 = JSON.parse(oldSave), o1 = await T.J('st');
    const o = await T.J('({plan:HZcv06.plan(st.vida.day,false),chests:CHESTS.filter(c=>/^vida_/.test(c.id)).length,was:' + JSON.stringify(Object.values(old.spots)) + '.map(p=>MAP[p.y][p.x]).join(""),goal:HZcv06.state().goal})');
    T.chk('a save from the previous release with a hunt under way and a path drawn opens here: same step, money and keys, the path dropped, the lanterns moved and hidden', !C.exc.length && o1.vida.step === o0.vida.step && o1.cash === o0.cash && Object.keys(o0).every(k => k in o1) && o0.nav.vidaSpot === 'hunt1' && !navNow && o.chests === 0 && o.was === '....' && o.goal === 'hunt1' && ['lantern', 'hunt1', 'hunt2', 'hunt3'].every(id => o1.vida.spots[id].x === o.plan[id].x && o1.vida.spots[id].y === o.plan[id].y), { exc: C.exc, nav: [o0.nav, navNow], o, spots: o1.vida.spots });
    await T.load(BASE, { [K]: mine }); await sleep(2500);
    const m0 = JSON.parse(mine), m1 = await T.J('st'), kept = JSON.parse(await T.saved());
    /* the previous release adds ab120 by itself the first time it reads it */
    const lost = Object.keys(m0).filter(k => !(k in m1)), added = Object.keys(kept).filter(k => !(k in m0));
    T.chk('the save made here opens in the previous release with its ' + Object.keys(m0).length + ' top-level keys and its lantern data kept', !lost.length && added.every(k => k === 'ab120') && same(kept.cv, m0.cv), { lost, added, was: Object.keys(m0).length, now: Object.keys(kept).length });
    const inOld = await T.J('({chests:CHESTS.filter(c=>/^vida_/.test(c.id)).length,tiles:Object.values(st.vida.spots).map(p=>MAP[p.y][p.x]).join(""),mem:Object.keys(st.vida.mem).filter(k=>/^cv06_/.test(k)).length})');
    T.chk('there the four lanterns stand as chests again and the four new memory rows do no harm', !C.exc.length && inOld.chests === 4 && inOld.tiles === 'TTTT' && inOld.mem === 4, { exc: C.exc, inOld });
  } catch (e) { T.fail(e) }
  if (solo) try { fs.unlinkSync(solo) } catch (_) {}
  await T.finish({ skipFit: true, skipText: true, base: false });
})();
