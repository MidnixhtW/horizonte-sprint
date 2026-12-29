/* cv01 test: walking with the pad on the real page. The previous release is measured first with the same instruments,
   so every number has its "before".

   node tools/cv/cv01_test.js [page.html] [port]      default out/cv01.html, port 9501; SHOTS=folder for pictures */
const fs = require('fs'), path = require('path');
const { start, sleep, BASE, KEY } = require('./t.js');
const G = require('./gates.js');

/* one record per drawn frame while it is on: the time the map was drawn for, hero position with the part of the tile covered, step lock, tile, whether
   something covers the map, facing. step: what the step used as its end time. */
const REC = `(()=>{if(window.__rec)return 1;window.__rec={on:false,f:[],ends:[],t0:0};
(function rec(){const f=__rec.f;if(__rec.on&&(!f.length||f[f.length-1][0]!==animT))f.push([animT,P.x+P.fx,P.y+P.fy,stepping?1:0,P.x,P.y,dlgOpen||mode!=="world"||document.getElementById("hzr")?1:0,P.dir]);requestAnimationFrame(rec)})();
if(window.HZcv01){const e=HZcv01.end;HZcv01.end=function(at){if(__rec.on)__rec.ends.push(at);return e.apply(this,arguments)}}
return 1})()`;
const TOWN = `(()=>{if(window.__free)return 1;
window.__free=(x,y)=>x>1&&y>1&&x<MW-2&&y<MH-2&&!blocked(x,y)&&MAP[y][x]!=="D"&&MAP[y][x]!==",";
window.__wall=(x,y)=>blocked(x,y)&&!npcAt(x,y)&&MAP[y][x]!=="D";
window.__quiet=(x,y,r)=>!NPCS.some(n=>Math.abs(n.x-x)+Math.abs(n.y-y)<r);
/* a start tile with n free steps in a direction, the squares beside each diagonal step included */
window.__run=(dx,dy,n)=>{let best=null,far=-1;for(let y=2;y<MH-2;y++)for(let x=2;x<MW-2;x++){let ok=__free(x,y);for(let i=1;ok&&i<=n;i++){const X=x+dx*i,Y=y+dy*i;ok=__free(X,Y)&&(!dx||!dy||(__free(X-dx,Y)&&__free(X,Y-dy)))}
 if(!ok)continue;const d=Math.min(...NPCS.map(p=>Math.abs(p.x-(x+dx*n/2))+Math.abs(p.y-(y+dy*n/2))));if(d>far){far=d;best={x,y}}}return best};
return 1})()`;
const WALL = `(()=>{for(let y=3;y<MH-3;y++)for(let x=3;x<MW-3;x++)if(__free(x,y)&&__wall(x,y-1)&&__free(x+1,y)&&__quiet(x,y,5))return {x,y};return null})()`;
/* n+2 tiles in a row under a straight wall, no door in it */
const LONGWALL = n => `(()=>{for(let y=3;y<MH-3;y++)for(let x=${n}+3;x<MW-3;x++){let ok=true;for(let i=0;ok&&i<=${n}+1;i++)ok=__free(x-i,y)&&__wall(x-i,y-1);if(ok&&__quiet(x-${n / 2},y,5))return {x,y}}return null})()`;
const CORNER = `(()=>{for(let y=3;y<MH-3;y++)for(let x=3;x<MW-3;x++)if(__free(x,y)&&__wall(x,y-1)&&__wall(x-1,y)&&__quiet(x,y,5))return {x,y};return null})()`;

/* name, stick angle on screen (0 right, 90 up), grid step */
const EIGHT = [['right across', 0, 1, -1], ['street up-right', 26.6, 0, -1], ['straight up', 90, -1, -1], ['street up-left', 153.4, -1, 0],
  ['left across', 180, -1, 1], ['street down-left', 206.6, 0, 1], ['straight down', 270, 1, 1], ['street down-right', 333.4, 1, 0]];
const r1 = v => Math.round(v * 10) / 10;
const axes = (deg, m) => '__axes(' + (Math.cos(deg * Math.PI / 180) * m).toFixed(4) + ',' + (-Math.sin(deg * Math.PI / 180) * m).toFixed(4) + ')';
const screenX = f => (f[1] - f[2]) * 20, screenY = f => (f[1] + f[2]) * 10;
const worst = f => Math.max(0, ...f.slice(1).map((x, i) => x[0] - f[i][0])), hitched = f => worst(f) > 40;
const arrivals = f => { const a = []; for (let i = 1; i < f.length; i++) if (f[i][4] !== f[i - 1][4] || f[i][5] !== f[i - 1][5]) a.push(f[i]); return a };
const gaps = a => a.slice(1).map((v, i) => v - a[i]);
const times = f => arrivals(f).map(x => x[0]);
/* tiles a second between the second and the last tile reached, so the start is not counted */
const tps = f => { const a = times(f); return a.length > 3 ? (a.length - 2) * 1000 / (a[a.length - 1] - a[1]) : 0 };
/* share of frames in which the hero covers ground at the step's own speed, give or take a tenth */
function evenShare(f, dur) {
  const a = times(f); if (a.length < 4) return 0;
  let n = 0, ok = 0;
  for (let i = 1; i < f.length; i++) {
    if (f[i][0] <= a[0] || f[i][0] > a[a.length - 1]) continue;
    const v = (Math.abs(f[i][1] - f[i - 1][1]) + Math.abs(f[i][2] - f[i - 1][2])) / (f[i][0] - f[i - 1][0]) * dur;
    n++; if (Math.abs(v - 1) <= .1) ok++;
  }
  return n ? ok / n : 0;
}

/* Every place the page compares the held direction with something. A comparison with a fixed name, or a table looked up
   with it, would not know the four new directions. */
function heldReaders() {
  const { lean } = G.fold(fs.readFileSync(BASE, 'utf8'));
  const code = G.scripts(lean).filter(b => !b.type || /javascript|module/.test(b.type)).map(b => b.code).join('\n');
  const out = { reads: 0, compared: [], bad: [], tables: [] };
  const re = /(?<![.\w$'"])held(?![\w$'":-])/g; let m;
  while ((m = re.exec(code))) {
    out.reads++;
    const before = code.slice(m.index - 40, m.index), after = code.slice(m.index + 4, m.index + 44);
    const right = /^\s*[!=]==?\s*([^\s)&|;]+)/.exec(after), left = /([^\s(&|;]+)\s*[!=]==?\s*$/.exec(before);
    const other = /typeof\s+$/.test(before) ? null : right ? right[1] : left ? left[1] : null;
    if (other) { out.compared.push(other); if (/^["'`]/.test(other)) out.bad.push(before + 'held' + after) }
    if (/\[\s*$/.test(before) && /^\s*\]/.test(after)) out.bad.push(before + 'held' + after);
  }
  /* tables keyed by the hero's facing: each needs the four street names, which is all P.dir ever holds */
  const dirRe = /(\{[^{}]*\}|[\w$]+)\[P\.dir\]/g;
  while ((m = dirRe.exec(code))) out.tables.push(m[1]);
  return out;
}

(async () => {
  const T = await start('cv01', 9501);
  const rec = { on: () => T.ev('__rec.f=[];__rec.ends=[];__rec.on=true;1'), off: () => T.J('(()=>{__rec.on=false;return {f:__rec.f,ends:__rec.ends,t0:__rec.t0}})()') };
  /* A walk is repeated only when the game itself got in the way (a passer-by's dialog, a screen) or the PC dropped
     frames, never for its numbers. */
  const walk = async (from, input, ms, dir) => {
    let d = null;
    for (let i = 0; i < 6; i++) {
      await T.idle(); await T.ready(); await T.place(from.x, from.y, dir || 'right'); await T.ev('__rum.length=0'); await rec.on();
      await T.ev('__rec.t0=performance.now();' + input + ';1'); await sleep(ms);
      d = await rec.off(); d.rum = await T.rumbles(); d.at = await T.J('({x:P.x,y:P.y,dir:P.dir,fx:P.fx,fy:P.fy,step:stepping})');
      const s = await T.state(); await T.idle(); await sleep(250);
      d.rest = await T.J('P.fx===0&&P.fy===0&&!stepping');
      if (s.mode === 'world' && !s.dlg && !s.hzr && !d.f.some(x => x[6])) { if (!hitched(d.f)) break; T.note('the PC dropped frames, measured again (' + Math.round(worst(d.f)) + ' ms)'); continue }
      T.note('the game interrupted a walk, measured again: ' + JSON.stringify(await T.J('(document.getElementById("dlg")||{}).innerText||""')).slice(0, 90));
    }
    return d;
  };
  const lean = d => Math.max(0, ...d.f.map(x => Math.hypot(x[1] - x[4], x[2] - x[5])));
  const bumpOf = (d, free) => {
    const off = d.f.filter(x => Math.hypot(x[1] - x[4], x[2] - x[5]) > .001), t = Math.min(off.length ? off[0][0] : 1e9, d.rum.length ? d.rum[0].t : 1e9);
    return { first: t - d.t0, lean: lean(d), rum: d.rum.length, back: off.length ? off[off.length - 1][0] - off[0][0] + 17 : 0, turned: d.at.dir === 'up', locked: d.f.some(x => x[3]), free };
  };
  const stepOf = (d, g) => { const first = d.f.find(x => x[1] !== d.f[0][1]); return { first: first ? first[0] - d.t0 : 999, onTile: !!d.rest, spread: Math.max(...g) - Math.min(...g), mean: g.reduce((x, y) => x + y, 0) / g.length, even: evenShare(d.f, 130), rum: d.rum.length } };
  /* feel out of 14: seven parts, 0 to 2 each */
  const total = p => [Object.values(p).reduce((a, b) => a + b, 0), p];
  const stepScore = m => total({ response: m.first <= 50 ? 2 : m.first <= 100 ? 1 : 0, clarity: m.onTile ? 2 : 0, impact: 1, rhythm: m.spread <= 2 ? 2 : m.spread < 40 ? 1 : 0, payoff: m.even >= .97 ? 2 : m.even >= .8 ? 1 : 0, 'dead time': m.mean - 130 <= 2 ? 2 : m.mean - 130 <= 15 ? 1 : 0, overload: m.rum === 0 ? 2 : 0 });
  const bumpScore = m => { const fed = m.rum > 0 || m.lean >= .08; return total({ response: !fed ? 0 : m.first <= 50 ? 2 : m.first <= 100 ? 1 : 0, clarity: m.lean >= .08 ? 2 : m.turned ? 1 : 0, impact: m.rum > 0 ? 2 : 0, rhythm: fed && m.back <= 150 ? 2 : 0, payoff: fed && m.free ? 2 : 0, 'dead time': m.locked ? 0 : 2, overload: m.rum <= 1 ? 2 : 0 }) };
  const show = (name, was, now) => T.note('feel, ' + name + ': before ' + was[0] + '/14, after ' + now[0] + '/14   ' + Object.keys(now[1]).map(k => k + ' ' + was[1][k] + '>' + now[1][k]).join(', '));
  const stepsRight = async () => { const x = await T.J('P.x'); await T.tap(15, 60); await sleep(260); return (await T.J('P.x')) === x + 1 };
  const auto = async () => { await T.J('(()=>{autoWalk=false;const n=NPCS.filter(p=>npcHere(p)).map(p=>({p,d:Math.abs(p.x-18)+Math.abs(p.y-23)})).filter(o=>o.d>=14&&o.d<=34).sort((a,b)=>b.d-a.d)[0].p;setNav({npc:n.id},n.n);nextMove();return n.id})()') };

  const autoSpeed = async () => {
    for (let i = 0; ; i++) {
      await T.idle(); await T.ready(); await T.place(18, 23, 'up'); await rec.on(); await auto(); await sleep(2200);
      const f = (await rec.off()).f;
      if (i === 5 || !hitched(f) && !f.some(x => x[6])) return tps(f);
    }
  };

  try {
    /* the page's own readers of the direction */
    const h = heldReaders();
    T.chk('the ' + h.compared.length + ' comparisons with the held direction (of ' + h.reads + ' reads) are with variables, never a fixed name', h.reads >= 30 && h.compared.length >= 6 && !h.bad.length, h);
    T.note('compared with: ' + [...new Set(h.compared)].join(', ') + '; tables read with the facing: ' + h.tables.length);
    T.chk('every table read with the hero\'s facing knows the four streets', h.tables.length >= 8 && h.tables.every(t => t[0] !== '{' || ['up', 'down', 'left', 'right'].every(k => t.includes(k + ':'))), h.tables);

    /* a page built before the last change to a source file would prove nothing about it */
    const built = fs.readFileSync(T.page, 'utf8'), src = n => fs.readFileSync(path.join(__dirname, n), 'utf8');
    T.chk('the page holds the shared files and cv01_rt.js as they are now', [src('core_rt.js'), require('./core_css.js'), src('cv01_rt.js')].every(t => built.includes(t)));

    /* the previous release */
    T.chk('previous release: a new player reaches the map', await T.fresh(BASE));
    await T.ev(REC); await T.ev(TOWN); await T.spy();
    const road = await T.J('__run(1,0,26)'), wall = await T.J(WALL);
    T.chk('a straight road and a wall to test on', !!road && !!wall, [road, wall]);
    const b1 = await walk(road, '__hold(15,1)', 3000), bg = gaps(times(b1.f)).slice(1, 20), bStep = stepOf(b1, bg);
    T.chk('previous release: a tile costs more than its 130 ms and the beat stutters (the instruments see the fault)', bg.length >= 15 && bStep.mean > 132 && bStep.even < .95, [bStep, bg.map(r1)]);
    const bBoth = tps((await walk(road, '__hold(1,1);__hold(5,1);__hold(15,1)', 1500)).f);
    const b45 = await walk(await T.J('__run(0,-1,8)'), axes(90, .6), 900);
    T.chk('previous release: a stick pushed straight up walks a street, 63 degrees off', b45.at.y < b45.f[0][5] && b45.at.x === b45.f[0][4], b45.at);
    const b3 = await walk(wall, '__hold(12,1)', 700, 'down'), bBump = bumpOf(b3, await stepsRight());
    T.chk('previous release: a wall gives nothing back', b3.rum.length === 0 && lean(b3) === 0, bBump);
    const bAuto = await autoSpeed();
    T.note('before: ms per tile ' + bg.map(Math.round).join(' ') + '; B and RB together ' + r1(bBoth) + ' tiles/s; auto-walk ' + r1(bAuto) + ' tiles/s');
    await T.idle(); await T.ready();
    await T.ev('st.xp=4200;st.cash=600;1');
    const oldSave = await T.saved(), old = JSON.parse(oldSave);

    /* this build, opened with that save */
    await T.load(T.page, { [KEY]: oldSave });
    T.chk('a save from the previous release reaches the map here', await T.toMap());
    const now = await T.J('st'), lost = Object.keys(old).filter(k => !(k in now));
    T.chk('nothing in the old save is dropped, level points and money kept', !lost.length && now.xp === 4200 && now.cash === 600, [lost, now.xp, now.cash]);
    await T.ev(REC); await T.ev(TOWN); await T.spy();

    /* even steps on the D-pad */
    let best = null;
    for (let i = 0; i < 4 && !(best && best.ok); i++) {
      const d = await walk(road, '__hold(15,1)', 3150), lg = gaps(d.ends).slice(1, 21), ag = gaps(times(d.f)).slice(1, 21);
      const m = { d, lg, ag, spread: ag.length ? Math.max(...ag) - Math.min(...ag) : 999, even: evenShare(d.f, 130) };
      m.ok = lg.length >= 20 && lg.every(v => Math.abs(v - 130) <= 9) && m.spread <= 17.5 && m.even >= .97;
      if (!best || m.ok) best = m;
    }
    T.chk('20 held steps: each is 130 ms give or take 9 on the game clock', best.lg.length >= 20 && best.lg.every(v => Math.abs(v - 130) <= 9), best.lg.map(r1));
    T.chk('20 held steps: on screen the longest and the shortest differ by one frame at most (17 ms)', best.ag.length >= 20 && best.spread <= 17.5, best.ag.map(r1));
    T.chk('the hero covers ground at one speed, also across tile edges (' + Math.round(best.even * 100) + '% of frames)', best.even >= .97, best.even);
    const nStep = stepOf(best.d, best.lg), walkT = tps(best.d.f);
    T.chk('the D-pad walks 7.4 to 7.9 tiles a second (' + r1(walkT) + ')', walkT >= 7.4 && walkT <= 7.9, walkT);
    for (const [b, dx, dy, name] of [[12, 0, -1, 'up'], [13, 0, 1, 'down'], [14, -1, 0, 'left'], [15, 1, 0, 'right']]) {
      const from = await T.J(`__run(${dx},${dy},6)`), d = await walk(from, `__hold(${b},1)`, 520, name === 'up' ? 'down' : 'up'), a = arrivals(d.f);
      T.chk('D-pad ' + name + ' still changes one coordinate by one tile a step', a.length >= 2 && a.every((x, i) => x[4] === from.x + dx * (i + 1) && x[5] === from.y + dy * (i + 1)) && d.at.dir === name, [from, a.map(x => [x[4], x[5]]), d.at.dir]);
    }

    /* the stick in eight directions */
    const art = G.cnt(built, 'TW=40,TH=20');
    T.chk('the painted town still draws a tile 40 by 20, which the angles rest on', art >= 1, art);
    const speeds = [];
    for (const [name, deg, dx, dy] of EIGHT) {
      const from = await T.J(`__run(${dx},${dy},7)`);
      if (!from) { T.chk('stick ' + name + ': there is open ground to test on', false); continue }
      const d = await walk(from, axes(deg, .6), dx && dy && dx !== dy ? 1500 : 860, 'up'), a = arrivals(d.f), p = a[0], q = a[a.length - 1];
      const ok = a.length >= 4 && a.every((x, i) => x[4] === from.x + dx * (i + 1) && x[5] === from.y + dy * (i + 1));
      const track = q && p ? (Math.atan2(-(screenY(q) - screenY(p)), screenX(q) - screenX(p)) * 180 / Math.PI + 360) % 360 : 999, off = Math.abs((track - deg + 540) % 360 - 180);
      const v = q && p ? Math.hypot(screenX(q) - screenX(p), screenY(q) - screenY(p)) / (q[0] - p[0]) * 1000 : 0; speeds.push(v);
      T.chk('stick at ' + deg + ' (' + name + '): the hero walks at ' + r1(track) + ' on screen', ok && off <= 8, [from, off, a.map(x => [x[4], x[5]])]);
      T.chk('   ' + (dx && dy ? 'the facing stays one of four' : 'only one coordinate changes and the facing is the street'), d.f.every(x => /^(up|down|left|right)$/.test(x[7])) && (dx && dy || a.every(x => dx ? x[5] === from.y : x[4] === from.x)), d.at);
    }
    const mean = speeds.reduce((a, b) => a + b, 0) / speeds.length;
    T.chk('one screen speed in all eight, within 10% (' + speeds.map(v => Math.round(v)).join(' ') + ')', speeds.length === 8 && speeds.every(v => Math.abs(v / mean - 1) <= .1), speeds);

    /* sector edges, read from the pad the way the map loop reads it */
    const dirs = await T.J(`(()=>{const pad={buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0]},say=(a,m)=>{pad.axes[0]=Math.cos(a*Math.PI/180)*m;pad.axes[1]=-Math.sin(a*Math.PI/180)*m;return HZcv01.dir(pad,"old")};
      const z=()=>say(0,0),o={};z();o.cold=[10,20,50,65].map(a=>{const v=say(a,1);z();return v});say(0,1);o.hold=[20,24].map(a=>say(a,1));o.past=say(27,1);o.back=[10,3].map(a=>say(a,1));o.home=say(0,1);z();
      o.dead=[say(0,.2),say(0,.25),say(0,.2),say(0,.17),say(0,.2)];z();HZcv.S().dz=.3;o.own=[say(0,.27),say(0,.31)];z();delete HZcv.S().dz;
      pad.buttons[12].pressed=true;o.dpad=say(0,1);pad.buttons[12].pressed=false;z();
      const c=document.createElement("div");c.id="s129card";document.body.appendChild(c);o.fish=[say(90,1),say(100,1)];c.remove();z();
      HZcv.S().stick=0;o.classic=[say(45.5,1),say(44.5,1),say(20,1)];z();o.classic2=[say(44.5,1),say(45.5,1),say(80,1)];o.classicRun=HZcv01.tilt(pad);z();delete HZcv.S().stick;return o})()`);
    T.chk('the nearest of the eight is taken from rest', JSON.stringify(dirs.cold) === '["upright","up","up","upleft"]', dirs);
    T.chk('a sector is kept 12 degrees past its edge, both ways', dirs.hold.every(v => v === 'upright') && dirs.past === 'up' && dirs.back.every(v => v === 'up') && dirs.home === 'upright', dirs);
    T.chk('dead zone: 0.24 to start, 0.18 to stop, and the save\'s own value when there is one', JSON.stringify(dirs.dead) === '[null,"upright","upright",null,null]' && JSON.stringify(dirs.own) === '[null,"upright"]', dirs);
    T.chk('the D-pad wins over the stick, and the fishing card gets four directions', dirs.dpad === 'old' && dirs.fish.every(v => v === 'up'), dirs);
    T.chk('«Clásica»: four ways, no flicker on the diagonal, no run', dirs.classic.join() === 'up,up,right' && dirs.classic2.join() === 'right,right,up' && dirs.classicRun === false, dirs);

    /* what a diagonal becomes, on every tile of the town, against the rules written out again */
    const rules = await T.J(`(()=>{const was=[P.x,P.y,P.dir,autoWalk];autoWalk=true;const o={tiles:0,diag:0,slide:0,none:0,bad:[]},V={upright:[1,-1,"up","right"],upleft:[-1,-1,"up","left"],downright:[1,1,"down","right"],downleft:[-1,1,"down","left"]},U={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
      const D=(x,y)=>MAP[y]&&MAP[y][x]==="D";
      for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){if(blocked(x,y)||D(x,y))continue;o.tiles++;for(const d in V){P.x=x;P.y=y;P.dir="down";const [dx,dy,a,b]=V[d],r=HZcv01.pick(d),fa=!blocked(x,y+dy),fb=!blocked(x+dx,y),open=fa&&fb&&!blocked(x+dx,y+dy)&&!D(x+dx,y+dy),bad=w=>o.bad.length<6&&o.bad.push([x,y,d,r,w]);
        if(open){o.diag++;if(r!==d)bad("open diagonal not taken")}
        else if(r===d)bad("closed diagonal taken");
        else if(r===null){o.none++;if(fa||fb)bad("stopped with a street open");if(npcAt(x,y+dy)||npcAt(x+dx,y))bad("person treated as a wall")}
        else if(r!==a&&r!==b)bad("not a part of the diagonal");
        else{const X=x+U[r][0],Y=y+U[r][1],other=r===a?b:a,OX=x+U[other][0],OY=y+U[other][1];
          if(blocked(X,Y)&&!npcAt(X,Y))bad("slid into a wall");o.slide++;
          if(D(X,Y)&&!blocked(OX,OY)&&!D(OX,OY))bad("took a door with a way past it")}}}
      P.x=was[0];P.y=was[1];P.dir=was[2];autoWalk=was[3];P.moving=false;return o})()`);
    T.chk('all ' + rules.tiles + ' tiles, four diagonals each: ' + rules.diag + ' go, ' + rules.slide + ' slide, ' + rules.none + ' stop, and none breaks a rule', rules.tiles > 1500 && rules.diag > 1000 && rules.slide > 100 && rules.none > 10 && !rules.bad.length, rules);

    /* sliding, a corner, a wall */
    const lw = await T.J(LONGWALL(5));
    const sl = await walk(lw, axes(90, .6), 760, 'down'), sa = arrivals(sl.f);
    T.chk('pushed up into a wall that runs along the street, the hero slides along it', sa.length >= 4 && sa.every((x, i) => x[5] === lw.y && x[4] === lw.x - i - 1) && !sl.rum.length, [lw, sa.map(x => [x[4], x[5]])]);
    const co = await T.J(CORNER), cb = await walk(co, axes(90, .6), 700, 'down');
    T.chk('pushed into a corner he stays, with one tick', cb.at.x === co.x && cb.at.y === co.y && cb.rum.length === 1 && lean(cb) >= .08, [co, cb.at, cb.rum, lean(cb)]);
    const w = await walk(wall, '__hold(12,1)', 700, 'down'), nBump = bumpOf(w, await stepsRight());
    T.chk('wall: one rumble of 40 ms or less for a held push', w.rum.length === 1 && w.rum[0].ms <= 40 && w.rum[0].t - w.t0 < 120, w.rum);
    T.chk('wall: a lean of about a tenth of a tile, back on the tile within 150 ms', nBump.lean >= .08 && nBump.lean <= .125 && nBump.back <= 150 && w.at.fx === 0 && w.at.fy === 0, nBump);
    T.chk('wall: the step lock is never taken and the next step works at once', !nBump.locked && !w.at.step && w.at.x === wall.x && w.at.y === wall.y && nBump.free, [nBump, w.at]);
    const rep = await T.J(`(async()=>{__rum.length=0;P.x=${wall.x};P.y=${wall.y};for(let i=0;i<20;i++){tryMove("up");await new Promise(r=>setTimeout(r,25))}const n=__rum.length;autoWalk=true;await new Promise(r=>setTimeout(r,300));const q=__rum.length;tryMove("up");autoWalk=false;return [n,__rum.length-q]})()`);
    T.chk('hammering the wall for half a second ticks twice, never while auto-walking', rep[0] === 2 && rep[1] === 0, rep);
    const s1 = stepScore(nStep), s0 = stepScore(bStep), u1 = bumpScore(nBump), u0 = bumpScore(bBump);
    show('one step', s0, s1); show('bump', u0, u1);
    T.chk('the feel score went up for both', s1[0] > s0[0] && u1[0] > u0[0], [s0, s1, u0, u1]);

    /* speed */
    await T.idle(); await T.ready(); await T.place(road.x, road.y, 'right'); await T.stick(.2, 0); await sleep(600);
    T.chk('a tilt of 0.20 does not move the hero', (await T.J('P.x')) === road.x && !(await T.J('stepping')));
    const street = m => axes(333.4, m);
    const v30 = tps((await walk(road, street(.3), 2600)).f), v10 = tps((await walk(road, street(1), 1900)).f), vB = tps((await walk(road, '__hold(1,1);__hold(15,1)', 1900)).f), vR = tps((await walk(road, '__hold(5,1);__hold(15,1)', 1900)).f);
    const vAll = tps((await walk(road, '__hold(1,1);__hold(5,1);' + street(1), 1900)).f), vD = tps((await walk(road, street(1) + ';__hold(15,1)', 2600)).f);
    T.chk('a tilt of 0.30 walks (' + r1(v30) + ')', v30 >= 7.4 && v30 <= 7.9, v30);
    T.chk('a full tilt runs at 11 to 12.5 tiles a second (' + r1(v10) + ')', v10 >= 11 && v10 <= 12.5, v10);
    T.chk('B and RB run at that same speed (' + r1(vB) + ', ' + r1(vR) + ')', [vB, vR].every(v => v >= 11 && v <= 12.5), [vB, vR]);
    T.chk('B, RB and a full tilt together stay at 12.5 or under (' + r1(vAll) + ', was ' + r1(bBoth) + ')', vAll >= 11 && vAll <= 12.5, vAll);
    T.chk('the D-pad always walks, even with the stick pushed (' + r1(vD) + ')', vD >= 7.4 && vD <= 7.9, vD);
    await T.idle(); await T.ready(); await T.place(road.x, road.y, 'right'); await T.ev('__rum.length=0;' + street(.6)); await sleep(300); await T.ev(axes(0, .6)); await sleep(60); await T.ev(street(.6)); await sleep(60); await T.stick(0, 0); await sleep(200);
    const stop = await T.J('P.x+","+P.y'); await sleep(700);
    T.chk('letting go stops the hero: no steps left over from sweeping the stick', stop === await T.J('P.x+","+P.y'), stop);

    /* X's walk, and what stops it */
    const aT = await autoSpeed();
    T.chk('the auto-walk goes at walking speed, at least 7.0 tiles a second (' + r1(aT) + ', was ' + r1(bAuto) + ')', aT >= 7 && aT <= 7.9 && await T.J('autoWalk'), aT);
    await T.tap(1); await sleep(350); const at1 = await T.J('[autoWalk,P.x,P.y]'); await sleep(400);
    T.chk('B stops it', at1[0] === false && JSON.stringify(at1) === JSON.stringify(await T.J('[autoWalk,P.x,P.y]')), at1);
    await T.place(18, 23, 'up'); await auto(); await sleep(400); const on = await T.J('autoWalk'); await T.ev(axes(0, .6)); await sleep(200); await T.stick(0, 0); await sleep(200);
    T.chk('the stick stops it too', on === true && (await T.J('autoWalk')) === false, on);

    /* people */
    await T.idle(); await T.ready();
    const who = await T.J(`(()=>{for(const n of NPCS){if(!npcHere(n)||!/^(boone|sarge|vet|rollins)$/.test(n.id)&&!n.lines)continue;const {x,y}=n;let ok=true;for(let i=1;ok&&i<=3;i++)ok=__free(x-i,y+i)&&__free(x-i+1,y+i)&&__free(x-i,y+i-1);if(ok&&!NPCS.some(o=>o!==n&&Math.abs(o.x-x)+Math.abs(o.y-y)<5))return {id:n.id,x,y}}return null})()`);
    T.chk('someone in the open to walk up to', !!who, who);
    if (who) {
      await T.place(who.x - 3, who.y + 3, 'down'); await T.ev(`NPCS.find(n=>n.id===${JSON.stringify(who.id)}).nt=performance.now()+20000;__rum.length=0;window.__talk=0;1`);
      await T.ev(axes(0, .6)); await sleep(1100); await T.stick(0, 0); await sleep(250);
      const near = await T.J(`(()=>{const f=facing(),n=npcAt(f.x,f.y);return {at:[P.x,P.y],dir:P.dir,id:n&&n.id,moving:P.moving}})()`);
      T.chk('the stick pointed straight at someone ends beside them, facing them', near.id === who.id && !near.moving, [who, near]);
      await T.ev(`__rum.length=0;window.__log=[];window.__tl=setInterval(()=>{const v=mode+(dlgOpen?' dlg':'')+(document.getElementById('hzr')?' hzr':'');if(__log[__log.length-1]!==v)__log.push(v)},16);1`);
      await T.tap(0); await sleep(900);
      const tick = await T.rumbles(), log = await T.J('(clearInterval(__tl),__log)');
      await T.shot('cv01_talk');
      T.chk('A talks to them, with one small tick', log.some(v => v !== 'world') && tick.length === 1 && tick[0].ms === 25, [who, near, log, tick]);
      T.note('after A: ' + log.join(' > '));
      await T.toMap();
    }

    /* Letting go of the stick: the hero keeps facing what he faced, unless a diagonal left him beside someone.
       One neighbour is borrowed for this and put back afterwards. */
    await T.ev(`window.__pal=NPCS.find(n=>n.id==="emily")||NPCS[0];window.__home=[__pal.x,__pal.y];
      window.__pad=(aim,m)=>({buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[Math.cos(aim*Math.PI/180)*m,-Math.sin(aim*Math.PI/180)*m,0,0]});
      window.__stand=(x,y)=>{__pal.x=x;__pal.y=y;__pal.nt=performance.now()+60000};
      /* one push that ends as the step d would, then the stick back in the middle */
      window.__push=(aim,d,face)=>{HZcv01.dir(__pad(aim,1),null);HZcv01.pick(d);P.dir=face;HZcv01.dir(__pad(0,0),null);return P.dir};1`);
    const sign = await T.J('(()=>{for(let y=3;y<MH-3;y++)for(let x=3;x<MW-3;x++)if(MAP[y][x]==="S"&&__free(x,y-1)&&__free(x-1,y-1)&&__quiet(x,y-1,3))return {x,y:y-1};return null})()');
    T.chk('a sign with room above it and beside it', !!sign, sign);
    if (sign) {
      await T.idle(); await T.ready(); await T.place(sign.x, sign.y, 'right'); await T.ev('__stand(P.x-1,P.y);1');
      await T.ev(axes(206.6, .6)); await sleep(500); const held = await T.J('P.dir'); await T.stick(0, 0); await sleep(350);
      const left = await T.J('({dir:P.dir,at:[P.x,P.y],beside:(npcAt(P.x-1,P.y)||{}).id===__pal.id})');
      T.chk('letting go in front of a sign keeps facing the sign, with someone standing beside', held === 'down' && left.dir === 'down' && left.beside && left.at[0] === sign.x && left.at[1] === sign.y, [sign, held, left]);
      const slant = await T.J('[__push(180,"downleft","down"),(()=>{const t=MAP[P.y+1][P.x];MAP[P.y+1][P.x]="#";const d=__push(180,"downleft","down");MAP[P.y+1][P.x]=t;return d})()]');
      T.chk('after a diagonal push too: he stays on a sign, and turns to the person when there is only a wall', slant[0] === 'down' && slant[1] === 'left', slant);
      await T.ev('window.__said=null;window.__dlg0=dialog;dialog=function(a){if(!__said)__said=a&&a[0]&&a[0].who;return __dlg0.apply(this,arguments)};P.dir="down";1');
      await T.tap(0); await sleep(500);
      T.chk('A reads the sign', (await T.J('__said')) === 'Sign', await T.J('__said'));
      await T.ev('dialog=__dlg0;1'); await T.toMap();
    }
    const lane = await T.J('(()=>{for(let y=4;y<MH-4;y++)for(let x=4;x<MW-9;x++){let ok=true;for(let i=0;ok&&i<=6;i++)ok=__free(x+i,y)&&__free(x+i,y-1);if(ok&&__quiet(x+3,y,7))return {x,y}}return null})()');
    T.chk('an open lane', !!lane, lane);
    if (lane) {
      await T.idle(); await T.ready(); await T.place(lane.x, lane.y, 'right');
      /* the stick is let go in mid-walk, with the person beside the tile where that step ends */
      await T.ev('(function w(){if(P.x<' + (lane.x + 2) + ')return requestAnimationFrame(w);__stand(P.x+(stepping?1:0),P.y-1);__axes(0,0)})();' + axes(333.4, .6) + ';1'); await sleep(1100);
      const st1 = await T.J('({x:P.x,y:P.y,dir:P.dir,beside:(npcAt(P.x,P.y-1)||{}).id===__pal.id})');
      T.chk('letting go after a street walk keeps the street\'s facing, with someone standing at the side', st1.dir === 'right' && st1.beside && st1.x >= lane.x + 2 && st1.y === lane.y, [lane, st1]);
      const by = await T.J('(()=>{__stand(P.x,P.y-1);return [__push(333.4,"right","right"),__push(0,"upright","right"),__push(90,"upright","right")]})()');
      T.chk('someone standing at his side: no turn after a street step, a turn after a diagonal aimed that way', by[0] === 'right' && by[2] === 'up', by);
    }
    await T.ev('__pal.x=__home[0];__pal.y=__home[1];__pal.nt=0;1');

    /* a door */
    const door = await T.J('(()=>{const b=BUILD.find(b=>b.door==="bottom"&&__free(b.dx,b.dy+1)&&__free(b.dx,b.dy+2)&&__quiet(b.dx,b.dy+1,4)&&(!window.bOpen||bOpen(b)));return b?{x:b.dx,y:b.dy,id:b.id}:null})()');
    await T.ev('window.__door=[];HZcv.on("door",b=>__door.push(b&&b.id));1');
    if (door) {
      const past = await walk({ x: door.x + 1, y: door.y + 1 }, axes(90, .6), 420, 'down');
      T.chk('sliding along a house does not fall into its door', !(await T.J('__door.length')) && past.at.y === door.y + 1 && past.at.x < door.x, [door, past.at]);
    }
    await T.idle(); await T.ready(); await T.place(door.x, door.y + 2, 'up'); await T.ev('__rum.length=0;' + axes(26.6, .6)); await sleep(700); await T.stick(0, 0); await sleep(400);
    const dr = await T.rumbles(), told = await T.J('__door');
    T.chk('the stick along the street enters it: a medium tick and one door event', told.length === 1 && told[0] === door.id && dr.length === 1 && dr[0].ms === 50 && dr[0].strong > 0, [door, told, dr]);
    T.chk('back on the map', await T.toMap());

    /* rooms */
    await T.ev('HZCasa.debug.enterRoom("casa_hogar");1'); await sleep(1300);
    await T.ev(`window.__rs=[];window.__fo=[];(function f(t){const r=HZCasa.debug.S().room,k=r?r.x+','+r.y:'';if(k&&(!__rs.length||__rs[__rs.length-1][1]!==k))__rs.push([t,k]);const e=document.querySelector('#hzr .hzr-focus'),id=e?e.dataset.hzr:'';if(!__fo.length||__fo[__fo.length-1][1]!==id)__fo.push([t,id]);requestAnimationFrame(f)})(0);1`); await sleep(200);
    let rg = [], rdir = 0;
    for (const d of [12, 14, 13, 15]) {
      await T.ev('__rs.splice(0,__rs.length-1);1'); await T.hold(d); await sleep(650); await T.release(d); await sleep(200);
      const s = await T.J('__rs'); if (s.length >= 4) { rg = gaps(s.map(x => x[0])); rdir = d; break }
    }
    T.chk('room: the second step follows the first within 150 ms (' + r1(rg[1] || 0) + ', was 316) and the rest keep up', rg.length >= 3 && rg.slice(1).every(v => v >= 100 && v <= 150), rg.map(r1));
    await T.ev('__rum.length=0'); await T.hold(rdir); await sleep(1500); await T.release(rdir); await sleep(150);
    const rr = await T.rumbles();
    T.chk('room: held against the wall it ticks once', rr.length === 1 && rr[0].ms <= 40, rr);
    await sleep(200); await T.ev('__rum.length=0'); await T.tap(rdir, 60); await sleep(300); await T.tap(rdir, 60); await sleep(200);
    T.chk('room: a new push ticks again', (await T.rumbles()).length === 2, await T.rumbles());
    await T.shot('cv01_room');
    await T.ev(`window.__kd=[];HZcv.keys("cv01test",{on:()=>true,dir:d=>{__kd.push(d);return true}});1`); const r0 = await T.J('HZCasa.debug.S().room'); await T.hold(rdir ^ 1); await sleep(300); await T.release(rdir ^ 1);
    T.chk('a page registered with HZcv.keys gets the direction first and the room does not', (await T.J('__kd.length')) >= 1 && JSON.stringify(r0) === JSON.stringify(await T.J('HZCasa.debug.S().room')), await T.J('__kd'));
    /* over the room picture, a page's list repeats like a menu and not like the hero's steps */
    const second = await T.J('(async()=>{__kd.length=0;const at=[];HZcv.keys("cv01test",{on:()=>true,dir:d=>{at.push(performance.now());return true}});const t0=performance.now();__hold(12,1);await new Promise(r=>setTimeout(r,1000));__hold(12,0);return {room:HZcv01.inRoom(),at:at.map(t=>Math.round(t-t0))}})()'), sg = gaps(second.at);
    T.chk('that page gets ' + second.at.length + ' moves in a one-second hold over the room, 310 ms then 120', second.room && second.at.length >= 5 && second.at.length <= 8 && sg[0] >= 290 && sg.slice(1).every(v => v >= 105), second);
    await T.ev('HZcv.keys("cv01test",null);1');
    T.chk('back on the map', await T.toMap());

    /* menus keep their own repeat; the three rows */
    await T.open('settings');
    const label = id => T.J(`(document.querySelector('#hzr [data-hzr="${id}-cv01"] b')||{}).textContent||''`);
    T.chk('Ajustes shows «Palanca: Libre», «Vibración: Normal» and «Efectos: Completos»', (await label('stick')) === 'Palanca: Libre' && (await label('rum')) === 'Vibración: Normal' && (await label('fx')) === 'Efectos: Completos', [await label('stick'), await label('rum'), await label('fx')]);
    await T.shot('cv01_ajustes'); await T.fits('Ajustes with the three rows'); await T.text12('Ajustes', '#hzr');
    await T.ev('__fo.splice(0,__fo.length-1);1'); await T.hold(13); await sleep(900); await T.release(13); await sleep(100);
    const fg = gaps((await T.J('__fo')).map(x => x[0]));
    T.chk('menus keep 310 ms before the second move and 120 after (' + fg.map(r1).join(' ') + ')', fg.length >= 4 && fg[1] >= 290 && fg[1] <= 350 && fg[2] >= 110 && fg[2] <= 160, fg);
    /* walks the focus to a row with the pad, the way it lies on screen, then presses A */
    const press = async id => {
      let ok = false;
      for (let i = 0; i < 20 && !ok; i++) {
        const go = await T.J(`(()=>{const f=document.querySelector('#hzr .hzr-focus'),t=document.querySelector('#hzr [data-hzr="${id}-cv01"]');if(!f||f===t)return f?0:13;const a=f.getBoundingClientRect(),b=t.getBoundingClientRect();return Math.abs(a.top-b.top)>20?(a.top<b.top?13:12):a.left<b.left?15:14})()`);
        if (!go) ok = true; else { await T.tap(go, 60); await sleep(60) }
      }
      await T.ev('__rum.length=0'); if (ok) { await T.tap(0); await sleep(450) }
      return ok;
    };
    const stored = async () => JSON.parse(await T.ev(`localStorage.getItem(${JSON.stringify(KEY)})`)).cv || {};
    T.chk('pad: «Palanca: Clásica», saved', await press('stick') && (await label('stick')) === 'Palanca: Clásica' && (await stored()).stick === 0, await stored());
    const p1 = await press('rum'), strong = await T.rumbles();
    T.chk('pad: «Vibración: Fuerte», felt at once, saved', p1 && (await label('rum')) === 'Vibración: Fuerte' && (await stored()).rum === 2 && strong.length === 1 && strong[0].weak >= .85, [await stored(), strong]);
    const p2 = await press('rum'), none = await T.rumbles();
    T.chk('pad: «Vibración: Apagada», and the pad is still', p2 && (await label('rum')) === 'Vibración: Apagada' && (await stored()).rum === 0 && !none.length, none);
    T.chk('pad: «Efectos: Suaves»', await press('fx') && (await label('fx')) === 'Efectos: Suaves' && (await stored()).fx === 0, await stored());
    T.chk('back on the map', await T.toMap());
    const q = await walk(wall, '__hold(12,1)', 600, 'down');
    T.chk('with both turned down a wall is silent and still', !q.rum.length && lean(q) === 0 && q.at.x === wall.x && q.at.y === wall.y, [q.rum, lean(q)]);
    const cl = await walk(await T.J('__run(0,-1,8)'), axes(90, 1), 1000), ca = arrivals(cl.f), clT = tps(cl.f);
    T.chk('«Clásica» walks the street, one coordinate, no run (' + r1(clT) + ')', ca.length >= 4 && ca.every(x => x[4] === cl.f[0][4]) && clT >= 7.4 && clT <= 7.9, [ca.map(x => [x[4], x[5]]), clT]);

    /* The quiz fight in the grass, answered with the pad on its first question: once right, on a streak and with a
       perfect strike, and in a second fight once wrong. A fight that something else on the map closed is played again. */
    const phase = () => T.J('mode!=="world"&&battle&&battle!==__old?battle.phase:""');
    const until = async want => { for (let i = 0; i < 80; i++) { if (await phase() === want) return true; await sleep(50) } return false };
    const fight = async (rum, right) => {
      await T.idle(); await T.ready();
      await T.ev('st.cv.rum=' + rum + ';window.__old=battle;__rum.length=0;window.__buzz=0;Navigator.prototype.vibrate=()=>{__buzz++;return true};wildEncounter();1');
      if (!await until('q')) return null;
      await sleep(500); if (await phase() !== 'q') return null;
      await T.tap(await T.J('(()=>{' + (right ? 'battle.combo=5;' : '') + 'return battle.queue[battle.i].opts.findIndex(o=>!!o.ok===' + right + ')})()'));
      if (!await until(right ? 'timing' : 'result')) return null;
      const o = { ok: await T.J('battle.lastOk') };
      if (right) {
        await T.ev('window.__s0=strike;strike=function(){strike=__s0;return __s0.call(this,.5)};1');
        await sleep(200); await T.tap(0); await sleep(400); o.strike = await T.J('battle&&battle.strikeMsg||""');
      } else await sleep(300);
      return Object.assign(o, { rum: await T.rumbles(), buzz: await T.J('__buzz') });
    };
    const grass = async rum => {
      const o = { seen: [], rum: [], buzz: 0 };
      for (const right of [true, false]) {
        let r = null;
        for (let i = 0; i < 4 && !r; i++) { r = await fight(rum, right); if (!r) T.note('a grass fight was cut short, played again: ' + JSON.stringify(await T.state()).slice(0, 160)); await T.toMap() }
        if (r) { o.seen.push(r.ok); o.rum.push(...r.rum); o.buzz += r.buzz; if (right) o.strike = r.strike }
      }
      return o;
    };
    const played = g => g.seen[0] === true && g.seen[1] === false && !!g.strike, felt = (g, ms) => g.rum.find(r => r.ms === ms);
    const gN = await grass(1), gF = await grass(2), g0 = await grass(0);
    T.note('grass fight, rumbles by setting: normal ' + gN.rum.map(r => r.ms + '@' + r1(r.strong)).join(' ') + '; strong ' + gF.rum.map(r => r.ms + '@' + r1(r.strong)).join(' ') + '; off ' + g0.rum.length);
    T.chk('grass fight, «Normal»: the right answer, the strike and the wrong answer are felt', played(gN) && [90, 60, 70, 260].every(ms => felt(gN, ms)) && felt(gN, 260).strong === .8, gN);
    T.chk('grass fight, «Fuerte»: the same moments, stronger', played(gF) && [90, 60, 70, 260].every(ms => felt(gF, ms)) && felt(gF, 260).strong === 1 && Math.abs(felt(gF, 90).weak - .675) < .01, gF);
    T.chk('grass fight, «Apagada»: one right and one wrong answer, and the pad gets no call at all', played(g0) && !g0.rum.length && g0.buzz === 0 && gN.buzz > 0, g0);
    await T.ev('st.cv.stick=1;st.cv.rum=1;st.cv.fx=1;1');
    /* after the first quiz answers either release shows its daily study reminder on the next start, and that writes two
       dates to the save. It counts as shown, so that the closing check sees only what this build does. */
    await T.ev('st.nudgeAt=Date.now();st.nudge62=today();1');
    T.chk('the map again for the closing checks', await T.toMap());
    await T.shot('cv01_map');
  } catch (e) { T.fail(e) }
  await T.finish();
})();
