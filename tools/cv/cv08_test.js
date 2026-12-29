/* cv08 on the real page.
   node tools/cv/cv08_test.js [page] [port]      LOOP=600 for the ten-minute heap loop (default 120 seconds),
                                                 SOLO=0 to skip the page that holds only cv00 and cv08
   Frames are faked for the governor: the page's frame clock is driven by the test at a chosen gap, with a callback
   that burns a chosen time as work. A state that cannot be reached by hand in a test (a sleeping machine, a hidden
   window) is set by script and the check says so. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { start, sleep, BASE, ROOT, KEY } = require('./t.js');
const G = require('./gates.js');
const A = 0, LB = 4, DOWN = 13;
const LOOP = +process.env.LOOP || 120;

/* before the page's own scripts: long tasks, decoded audio, writes of the save, and a frame clock the test can drive */
const WATCH = `(()=>{window.__lt=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())__lt.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({entryTypes:['longtask']})}catch(e){}
window.__dec=0;window.__decN=[];try{const d0=AudioContext.prototype.decodeAudioData;AudioContext.prototype.decodeAudioData=function(){const at=[typeof mode==="undefined"?"":mode,document.readyState,Math.round(performance.now())],p=d0.apply(this,arguments);p.then(b=>{__dec+=b.length*b.numberOfChannels*4;__decN.push([Math.round(b.duration)].concat(at))},()=>{});return p}}catch(e){}
window.__writes=0;const s0=Storage.prototype.setItem;Storage.prototype.setItem=function(k){if(k===${JSON.stringify(KEY)})__writes++;return s0.apply(this,arguments)};
const ra=window.requestAnimationFrame.bind(window),ca=window.cancelAnimationFrame.bind(window),ch=new MessageChannel();
const F=window.__F={on:false,gap:16.7,mix:0,mixGap:0,t:0,t0:0,n:0,q:[]};
window.requestAnimationFrame=f=>{if(!F.on)return ra(f);F.q.push(f);return 0};
window.cancelAnimationFrame=i=>ca(i);
function pump(){if(!F.on)return;if(!F.q.length){setTimeout(pump,1);return}const a=F.q;F.q=[];F.n++;F.t+=F.mix&&F.n%5<F.mix?F.mixGap:F.gap;for(const f of a){try{f(F.t)}catch(e){}}ch.port2.postMessage(0)}
ch.port1.onmessage=pump;
F.start=(gap,mix,mixGap)=>{F.gap=gap;F.mix=mix||0;F.mixGap=mixGap||0;F.n=0;F.t=F.t0=performance.now();F.on=true;ch.port2.postMessage(0)};
F.stop=()=>{F.on=false;const a=F.q;F.q=[];for(const f of a)ra(f)};
})()`;

/* the app's side of the page, as the page sees it */
const HOST = `window.__mirror=[];window.HZhost={v:1,save:null,on(f){window.__hostCb=f},mirror(t){__mirror.push(String(t))},keep(){},lost(){},erased(){},saved(){},ready(){},heard(){}};`;

/* after the page has loaded: a callback that burns time inside every frame, a loop that counts its own frames */
const TOOLS = `(()=>{if(window.__busy)return 1;window.__busyMs=0;window.__busy=function b(){requestAnimationFrame(b);const m=window.__busyMs;if(m>0){const a=performance.now();while(performance.now()-a<m);}};__busy();
window.__loopN=0;(function l(){requestAnimationFrame(l);__loopN++})();
window.__wait=ms=>new Promise(r=>setTimeout(r,ms));
window.__vol=()=>{const s=HZcv08.state();return s.amb?s.amb.real/(s.amb.want||1):-1};
window.__host=t=>window.dispatchEvent(new CustomEvent('hz:host',{detail:{type:t}}));
window.__gov=()=>({tier:HZgov.tier(),saved:st.prog.gTier,w:document.getElementById('cv').width,lite:document.body.classList.contains('hz-lite'),res:window.HZres||1,half:!!window.HZhalf,win:HZcv08.state().window,frames:HZcv08.gov.frames.length,mode:mode});
window.__reset=t=>{const g=HZcv08.gov;HZgov.set(t);g.frames=[];g.slow=0;g.good=0;g.cool=0};window.__rm=matchMedia("(prefers-reduced-motion: reduce)");
window.__line=()=>{const k=Object.keys(window.HZvm88||{});return k.find(t=>{try{const d=HZvdur72(t);return d>2.5&&d<6}catch(e){return false}})||k[0]};
return 1})()`;

const POS = '({x:P.x,y:P.y,held:held,paused:HZcv08.paused()})';
/* the pad as the game reads it */
const PADSEEN = '(()=>{const p=[...navigator.getGamepads()].find(Boolean);return p?{axes:p.axes.reduce((a,v)=>a+Math.abs(v),0),down:p.buttons.some(b=>b.pressed)}:{axes:-1,down:false}})()';
const FIGHT = '((document.getElementById("hzr")||{}).innerText||"").slice(0,400)';
const SOUND = `({ctx:typeof actx!=='undefined'&&actx?actx.state:'',voices:HZcv08.state().voices,amb:HZcv08.state().amb,bar:!!document.getElementById('sound64'),paused:HZcv08.paused(),why:HZcv08.state().why,stats:HZcv08.state().stats})`;

(async () => {
  const T = await start('cv08', 9508), C = T.C;
  const added = [];
  const before = async src => added.push((await C.send('Page.addScriptToEvaluateOnNewDocument', { source: src })).result.identifier);
  const clear = async () => { while (added.length) await C.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: added.pop() }) };
  const tools = () => T.ev(TOOLS);
  /* frames per second seen by the queue and by one loop, over ms */
  const rate = async ms => { const a = await T.J('[HZcv08.state().frames,__loopN]'); await sleep(ms); const b = await T.J('[HZcv08.state().frames,__loopN]'); return [(b[0] - a[0]) * 1000 / ms, (b[1] - a[1]) * 1000 / ms] };

  /* one governor case: gap in ms, work burnt per frame, simulated seconds; stops early when the tier moves if asked */
  const run = async (gap, busy, o) => {
    o = o || {};
    await T.ready();
    await T.ev(`__reset(${o.tier || 0});__busyMs=${busy};__F.start(${gap},${o.mix || 0},${o.mixGap || 0});1`);
    const from = o.tier || 0, t0 = Date.now();
    let g = null, sim = 0;
    for (;;) {
      await sleep(400);
      g = await T.J('__gov()'); sim = await T.J('(__F.t-__F.t0)/1000');
      if (sim >= (o.secs || 60) || (o.until && g.tier !== from) || Date.now() - t0 > 240000) break;
    }
    await T.ev('__F.stop();__busyMs=0;1');
    g.sim = Math.round(sim); g.real = Math.round((Date.now() - t0) / 1000);
    return g;
  };

  try {
    /* ---- without a browser ---- */
    const rt = fs.readFileSync(path.join(__dirname, 'cv08_rt.js'), 'utf8'), step = require('./cv08.js');
    let parses = true; try { new vm.Script(rt) } catch (e) { parses = e.message }
    T.chk('the runtime parses', parses === true, parses);
    T.chk('the runtime holds no banned call, and names the device voice on three lines at most', !G.banned(rt, 'cv08_rt.js').length && rt.split('\n').filter(l => /\bspeechSynthesis\b/.test(l)).length <= 3, G.banned(rt, 'cv08_rt.js'));
    const lean = G.fold(fs.readFileSync(BASE, 'utf8')).lean;
    const counts = step.anchors.map(a => G.cnt(lean, a));
    T.chk('each of the ' + step.anchors.length + ' anchors is in the previous release exactly once', counts.every(n => n === 1), counts);
    T.chk('the governor no longer holds its fixed 25 ms and 18.5 ms tests', (() => { let h = lean; for (const [, a, b] of [[0, step.anchors[1], 'x'], [0, step.anchors[2], 'x']]) h = h.replace(a, b); return !/avg>25\|\|/.test(h) && !/avg<18\.5&&/.test(h) })());

    /* ---- a save made in the previous release ---- */
    await T.fresh(BASE);
    const oldSave = await T.saved(), old = JSON.parse(oldSave);
    T.chk('the previous release gives a save with no cv data to start from', !('cv' in old) && Object.keys(old).length > 20, Object.keys(old).length);

    /* ---- a new game: the governor ---- */
    await before(WATCH);
    await T.load();
    const tier0 = await T.J('({tier:HZgov.tier(),saved:st.prog.gTier})');
    /* the map canvas is as wide as the screen once the map has no frame (cv03b); with the frame it is 1266 */
    const FULL = await T.J('HZcv.has("cv03b")') ? 1280 : 1266;
    T.chk('a fresh save reaches the map', await T.toMap());
    await tools();
    const boot = await T.J('({dec:__dec,decN:__decN,tier:HZgov.tier(),cv:st.cv,gov:!!HZcv08.gov,bar:typeof HZcv08.bar,sel:getComputedStyle(document.body).userSelect,selIn:getComputedStyle(document.getElementById("cv")).userSelect,state:HZcv08.state()})');
    T.note('new game at the map: ' + (boot.dec / 1048576).toFixed(1) + ' MB of audio decoded, tier ' + boot.tier + ', work ' + boot.state.work.toFixed(1) + ' ms, decoded [seconds, mode, page state, ms] ' + JSON.stringify(boot.decN));
    /* the opening of a new game is not a story screen, so the town track is its music and is decoded for it */
    T.chk('a new game decodes the short effects and the town track its opening plays, not the fight music (62 MB before, 51 now)', boot.dec > 0 && boot.dec <= 52 * 1048576 && !boot.decN.some(d => d[0] >= 25 && d[0] <= 40), boot.decN);
    T.chk('a new game starts at tier 0, the stored-tier repair is marked done, the page handed over its governor record and its sound button', tier0.tier === 0 && tier0.saved === 0 && boot.cv && boot.cv.govFix === 1 && boot.gov && boot.bar === 'function', { tier0, boot });
    T.chk('text cannot be selected: user-select is none on the page and on the map', boot.sel === 'none' && boot.selIn === 'none', boot);
    const drag = await T.J('(()=>{const e=new Event("dragstart",{bubbles:true,cancelable:true});document.getElementById("cv").dispatchEvent(e);return e.defaultPrevented})()');
    T.chk('a drag that starts on the map is refused', drag === true, drag);
    await T.tap(DOWN); await sleep(300);
    const cur = await T.J('({input:document.body.dataset.input,body:getComputedStyle(document.body).cursor,map:getComputedStyle(document.getElementById("cv")).cursor})');
    T.chk('after a pad press the pointer is hidden', cur.input === 'pad' && cur.body === 'none' && cur.map === 'none', cur);
    const cur2 = await T.J('(()=>{const was=document.body.dataset.input;document.body.dataset.input="keys";const c=getComputedStyle(document.body).cursor;document.body.dataset.input=was;return c})()');
    T.chk('with any other input the pointer is left as it was (state set by script)', cur2 !== 'none', cur2);
    await T.ready();

    await T.ev('__reset(0);1'); await sleep(2600);
    const real = await T.J('__gov()');
    T.chk('real frames on the map: a window is judged against the 16.7 ms of the display, with its work measured', !!real.win && real.win.cap === 16.7 && real.win.work > 0 && real.win.avg > 15 && real.w === FULL, real);
    T.note('that window: ' + JSON.stringify(real.win));

    let g = await run(33.3, 3);
    T.chk('30 fps limit (33.3 ms, 3 ms of work) for 60 s: tier 0, canvas ' + FULL + ' wide, limit read as 33.3', g.sim >= 60 && g.tier === 0 && g.w === FULL && g.saved === 0 && g.win.cap === 33.3 && !g.win.slow, g);
    g = await run(25, 3);
    T.chk('40 fps limit (25 ms, 3 ms of work) for 60 s: tier 0, limit read as 25', g.sim >= 60 && g.tier === 0 && g.w === FULL && g.win.cap === 25 && !g.win.slow, g);
    g = await run(22.2, 3);
    T.chk('45 fps limit (22.2 ms, 3 ms of work) for 60 s: tier 0, limit read as 22.2', g.sim >= 60 && g.tier === 0 && g.win.cap === 22.2 && !g.win.slow, g);
    g = await run(40, 30, { until: true });
    T.chk('40 ms frames with 30 ms of work step down', g.tier === 1 && g.win.slow && g.win.work > 25, g);
    g = await run(40, 3, { until: true });
    T.chk('40 ms frames with 3 ms of work step down on the gap alone', g.tier === 1 && g.win.slow && g.win.work < g.win.cap * .6 && g.win.avg > g.win.cap * 1.15, g);
    g = await run(16.7, 3, { until: true, mix: 2, mixGap: 50 });
    T.chk('16.7 ms frames with 40% of them at 50 ms step down', g.tier === 1 && g.win.slow && g.win.cap === 16.7, g);
    g = await run(33.3, 25, { until: true });
    T.chk('33.3 ms frames with 25 ms of work step down', g.tier === 1 && g.win.slow && g.win.work > 20 && g.win.avg < g.win.cap * 1.15, g);
    g = await run(33.3, 3, { tier: 1 });
    T.chk('after a step down, 60 s of 33.3 ms frames with 3 ms of work climb back to tier 0', g.tier === 0 && g.win.good, g);

    /* a hole in the frames with nothing said first: the machine slept */
    await T.ready();
    const w0 = await T.J(SOUND);
    await T.ev('__reset(0);__F.start(16.7);1'); await sleep(1500);
    await T.ev('__F.t+=3000;1'); await sleep(1500);
    await T.ev('__F.stop();1'); await sleep(900);
    const w1 = await T.J(SOUND);
    T.chk('a 3 second hole in the frames is taken as a wake: counted once, the sound context running, the ambience playing', w1.stats.wakes === w0.stats.wakes + 1 && w1.ctx === 'running' && w1.amb && w1.amb.playing && !w1.paused && !w1.bar && w1.stats.soundLost === w0.stats.soundLost, { w0, w1 });
    const blur0 = await T.J('(()=>{window.dispatchEvent(new Event("blur"));const p=HZcv08.paused();window.dispatchEvent(new Event("focus"));return p})()');
    T.chk('in a browser, with no app around the page, a window that loses focus does not pause the game', blur0 === false, blur0);

    /* ---- a save from the previous release with tier 3 stored, opened inside the app's page ---- */
    old.prog = Object.assign({}, old.prog, { gTier: 3 });
    await before(HOST);
    await T.load(T.page, { [KEY]: JSON.stringify(old) });
    T.chk('the old save reaches the map', await T.toMap());
    await tools();
    const b2 = await T.J('({dec:__dec,decN:__decN,tier:HZgov.tier(),saved:st.prog.gTier,cv:st.cv,w:document.getElementById("cv").width,half:!!window.HZhalf,keys:Object.keys(st),xp:st.xp,host:!!window.HZhost,cv09:!!window.HZcv09})');
    const lostKeys = Object.keys(old).filter(k => !b2.keys.includes(k));
    T.chk('a save from the previous release opens with every top-level key and its points', !lostKeys.length && b2.xp === old.xp, { lostKeys, xp: [old.xp, b2.xp] });
    T.chk('a stored tier 3 is dropped once: the game starts at tier 0, full size, full rate', b2.tier === 0 && b2.saved === 0 && b2.w === FULL && !b2.half && b2.cv.govFix === 1, b2);
    const bt = await T.J('[3,2,1,0].map(t=>HZcv08.bootTier(t))');
    T.chk('from then on a stored tier starts at tier 1 at most (the function the boot line calls, asked directly)', bt.join() === '1,1,1,0', bt);
    T.note('returning save at the map: ' + (b2.dec / 1048576).toFixed(1) + ' MB of audio decoded ' + JSON.stringify(b2.decN));
    T.chk('a returning save decodes at most 8 MB of audio before its first fight', b2.dec > 0 && b2.dec <= 8 * 1048576, b2.dec);

    /* idle map: saves, and the shop made ready */
    await T.ready(); await T.idle();
    const n0 = await T.J('__writes'); await T.ev('__lt.length=0;1');
    await sleep(30000);
    const n1 = await T.J('__writes');
    T.chk('30 seconds idle on the map: the save is written once at most (7 times before)', n1 - n0 <= 1, n1 - n0);
    let warm = null;
    for (let i = 0; i < 60; i++) { warm = await T.J('({left:HZcv08.state().warmLeft,done:HZcv08.state().stats.warmed,world:mode==="world"})'); if (warm.left === 0) break; if (!warm.world) await T.ready(); await sleep(1000) }
    const ltWarm = await T.J('__lt.slice()');
    T.chk('standing still makes the shop ready: every piece done, at least the five pictures', warm.left === 0 && warm.done >= 5, warm);
    T.chk('no piece of that work holds the page as long as the stall it replaces (250 ms at most, 287 to 388 ms in one go before)', ltWarm.every(x => x[1] <= 250), ltWarm);
    T.note('long tasks while warming: ' + JSON.stringify(ltWarm));
    await T.ev('__lt.length=0;1');
    const openMs = await T.J('(()=>{const a=performance.now();HZCasa.openShop();return performance.now()-a})()');
    await sleep(1500);
    const ltShop = await T.J('({lt:__lt.slice(),shop:!!document.querySelector("#hzr canvas.shop-preview")})');
    T.chk('the first shop visit after that: the shop is up and no task is over 120 ms (287 to 388 ms before)', ltShop.shop && openMs <= 120 && ltShop.lt.every(x => x[1] <= 120), { openMs, ltShop });
    T.note('first shop open: ' + Math.round(openMs) + ' ms, long tasks ' + JSON.stringify(ltShop.lt));
    await T.ready();

    /* a hidden page (set by script: the page is told it is hidden) */
    await T.ev('window.__hid=false;Object.defineProperty(document,"hidden",{configurable:true,get:()=>__hid});Object.defineProperty(document,"visibilityState",{configurable:true,get:()=>__hid?"hidden":"visible"});1');
    const live = await rate(2000);
    const h0 = await T.J('({at:st.savedAt,snd:' + SOUND + '})');
    await sleep(50);
    const h1 = await T.J('(()=>{held="right";autoWalk=true;__hid=true;document.dispatchEvent(new Event("visibilitychange"));return {held,autoWalk,at:st.savedAt,stored:JSON.parse(localStorage.getItem(' + JSON.stringify(KEY) + ')).savedAt,paused:HZcv08.paused(),why:HZcv08.state().why}})()');
    T.chk('hidden page: the game is paused, the held direction and the route are dropped, the save is written', h1.paused && h1.why.join() === 'hidden' && h1.held === null && h1.autoWalk === false && h1.at > h0.at && h1.stored === h1.at, { h0: h0.at, h1 });
    await sleep(600);
    const slow = await rate(4000), hs = await T.J(SOUND);
    T.chk('hidden page: every frame loop runs at most 6 times a second and is still alive (' + live.map(Math.round).join('/') + ' a second before)', live[0] > 20 && slow[0] > 0 && slow[0] <= 6 && slow[1] > 0 && slow[1] <= 6, { live, slow });
    T.chk('hidden page: the ambience has stopped and the sound context is suspended', hs.amb && !hs.amb.playing && hs.amb.real === 0 && hs.ctx === 'suspended', hs);
    await T.ev('__hid=false;document.dispatchEvent(new Event("visibilitychange"));1');
    await sleep(1000);
    const hb = await T.J(SOUND), fast = await rate(1500);
    T.chk('shown again: within a second the sound context runs, the ambience plays at its level, frames are back, no "Activar sonido" button', !hb.paused && hb.ctx === 'running' && hb.amb.playing && (hb.voices ? hb.amb.real > 0 : Math.abs(hb.amb.real - hb.amb.want) < .01) && fast[0] > 20 && !hb.bar && hb.stats.soundLost === 0, { hb, fast });
    await T.ev('delete document.hidden;delete document.visibilityState;1');

    /* sleep and wake told by the app */
    await T.ev('__reset(0);1'); await sleep(2500);
    const s0 = await T.J('({at:st.savedAt,gov:__gov(),mirror:__mirror.length,seen:window.HZcv09?HZcv09.seen.suspend||0:-1})');
    const sent = b2.cv09 ? '__hostCb("suspend")' : '__host("suspend")';
    const s1 = await T.J('(()=>{held="left";autoWalk=true;' + sent + ';return {held,autoWalk,at:st.savedAt,sampled:HZcv08.gov.frames.length,paused:HZcv08.paused(),why:HZcv08.state().why,mirror:__mirror.length,last:__mirror.length?JSON.parse(__mirror[__mirror.length-1]).savedAt:0,seen:window.HZcv09?HZcv09.seen.suspend||0:-1}})()');
    T.chk('the app says "suspend": paused for sleep, direction and route dropped, the save written', s1.paused && s1.why.join() === 'sleep' && s1.held === null && s1.autoWalk === false && s1.at > s0.at, { s0, s1 });
    if (b2.cv09) T.chk('the save written by the pause is the one handed to the app at that moment', s1.seen === s0.seen + 1 && s1.mirror === s0.mirror + 1 && s1.last === s1.at, { s0, s1 });
    else T.note('no app build in this page: the suspend was sent as the window event it listens for');
    await sleep(65000);
    const s2 = await T.J('({gov:__gov(),snd:' + SOUND + '})'), slow2 = await rate(3000);
    T.chk('65 seconds paused with the page in view: tier unchanged, nothing sampled, no "Activar sonido" button, loops at 6 a second at most', s2.gov.tier === 0 && s2.gov.saved === 0 && s2.gov.frames === s1.sampled && s2.gov.w === FULL && !s2.snd.bar && s2.snd.ctx === 'suspended' && slow2[0] <= 6 && slow2[0] > 0, { s1, s2, slow2 });
    await T.ev(b2.cv09 ? '__hostCb("resume");1' : '__host("resume");1');
    await sleep(1000);
    const s3 = await T.J(SOUND);
    T.chk('the app says "resume": within a second the sound context runs and the ambience plays, nothing counted as lost', !s3.paused && s3.ctx === 'running' && s3.amb.playing && (s3.voices ? s3.amb.real > 0 : Math.abs(s3.amb.real - s3.amb.want) < .01) && !s3.bar && s3.stats.soundLost === 0, s3);
    if (s3.voices) T.note('a line that was asked for during the pause is playing now, so the ambience is under it');
    await sleep(4000);
    const s4 = await T.J('__gov()');
    T.chk('after the wake the governor samples again and stays at tier 0', s4.tier === 0 && !!s4.win && !s4.win.slow, s4);

    /* the game's "Activar sonido" button, asked for the way its own five-second check does */
    const bar = await T.J(`(async()=>{const has=()=>!!document.getElementById('sound64'),o={};__host('suspend');HZcv08.bar();o.paused=has();await __wait(300);__host('resume');HZcv08.bar();o.back=has();
      await __wait(900);HZcv08.bar();o.later=has();const b=document.getElementById('sound64');if(b)b.click();await __wait(100);o.gone=!has();return o})()`);
    T.chk('the "Activar sonido" button is not put up during a pause or in the half second after it; later it still works, and a press removes it', bar.paused === false && bar.back === false && bar.later === true && bar.gone === true, bar);
    await sleep(1600);

    /* the Steam overlay: focus lost and back, and the way out when "back" never comes */
    const f1 = await T.J('(()=>{window.dispatchEvent(new Event("blur"));const a=HZcv08.state().why.join();window.dispatchEvent(new Event("focus"));return [a,HZcv08.paused()]})()');
    T.chk('inside the app a window that loses focus pauses the game, and focus back resumes it', f1[0] === 'blur' && f1[1] === false, f1);
    await T.ev((b2.cv09 ? '__hostCb("blur")' : '__host("blur")') + ';1'); await sleep(400);
    const f2 = await T.J('HZcv08.state().why');
    await T.tap(LB, 90); await sleep(300);
    const f3 = await T.J('HZcv08.paused()');
    T.chk('paused for lost focus with "focus back" never said: one short pad press brings the game back', f2.join() === 'blur' && f3 === false, { f2, f3 });
    await T.ready();
    await T.ev('document.hasFocus=()=>false;__host("blur");1'); await sleep(300);
    await T.hold(A); await sleep(600);
    const f4 = await T.J('({paused:HZcv08.paused(),why:HZcv08.state().why})');
    await T.release(A); await T.ev('delete document.hasFocus;__host("focus");1'); await sleep(700);
    T.chk('with the window still behind something else (set by script) a pad press is not the game\'s: it stays paused until focus is back', f4.paused === true && f4.why.join() === 'blur' && await T.J('HZcv08.paused()') === false, f4);

    /* the pad under a pause */
    await T.ready(); await T.place(18, 20, 'right'); await T.stick(1, 0); await sleep(700);
    const k0 = await T.J(POS);
    await T.ev('__host("blur");1'); await sleep(400);
    const k1 = await T.J(POS); await sleep(2500);
    const k2 = await T.J(POS), kPad = await T.J(PADSEEN);
    T.chk('paused with the stick held over: the hero stands still and the game reads the pad at rest', k2.paused && k0.held && (k0.x !== 18 || k0.y !== 20) && k1.x === k2.x && k1.y === k2.y && !k2.held && kPad.axes === 0 && !kPad.down, { k0, k1, k2, kPad });
    await T.ev('__host("focus");1'); await sleep(1200);
    const k3 = await T.J(POS);
    T.chk('back with the stick still held: the hero walks on without the stick being let go first', !k3.paused && (k3.x !== k2.x || k3.y !== k2.y), { k2, k3 });
    await T.stick(0, 0); await T.idle(); await T.ready();

    await T.open('fight'); await sleep(1200);
    const g0 = await T.J(FIGHT);
    await T.ev('__host("suspend");1'); await sleep(2000);
    await T.hold(A); await sleep(500);
    const g1 = await T.J('({paused:HZcv08.paused(),pad:' + PADSEEN + ',text:' + FIGHT + '})');
    await T.release(A); await sleep(500);
    const g2 = await T.J(FIGHT);
    T.chk('in a fight, the A press that ends a pause is not a move: the game is back, the turn has not been played', /Turno 1/.test(g0) && g1.paused === false && !g1.pad.down && g1.text === g0 && g2 === g0, { g0, g1, g2 });
    await T.tap(A, 120); await sleep(1800);
    const g3 = await T.J(FIGHT);
    T.chk('the next A press is a move again', g3 !== g0, g3);
    await T.ev('try{toWorld()}catch(e){}1'); await sleep(600); await T.ready();

    const key = await T.J(`(async()=>{let seen=0;const h=()=>seen++;window.addEventListener('keydown',h);__host('suspend');await __wait(150);
      const e=new KeyboardEvent('keydown',{key:'ArrowRight',code:'ArrowRight',bubbles:true,cancelable:true});document.body.dispatchEvent(e);const o={paused:HZcv08.paused(),seen,stopped:e.defaultPrevented};
      document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Shift',code:'ShiftLeft',bubbles:true}));o.next=seen;window.removeEventListener('keydown',h);return o})()`);
    T.chk('a key ends a pause and is not passed on; the key after it is', key.paused === false && key.seen === 0 && key.stopped === true && key.next === 1, key);
    await sleep(1600); await T.ready();

    /* lines asked for during a pause */
    const kept = await T.J(`(async()=>{const els=[],p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!this.loop)els.push(this);return p.apply(this,arguments)};
      const t=__line();__host('suspend');await __wait(200);HZplayLine(t);await __wait(200);const a=els[els.length-1];if(a)a.pause();await __wait(100);__host('resume');await __wait(700);
      const o={asked:els.length,stopped:!a||a.paused,voices:HZcv08.state().voices};await __wait(1000);
      const n=els.length;__host('suspend');await __wait(200);HZplayLine(t);await __wait(300);const b=els[els.length-1];o.asked2=els.length-n;o.silent=!b||b.paused;__host('resume');await __wait(700);
      o.plays=!!b&&!b.paused;HTMLMediaElement.prototype.play=p;return o})()`);
    T.chk('a line asked for during a pause and stopped by the game before the wake stays stopped; one that was not stopped plays after the wake', kept.asked > 0 && kept.stopped && kept.voices === 0 && kept.asked2 > 0 && kept.silent && kept.plays, kept);
    await sleep(5000); await T.ready();

    /* the sound button: Spanish first, at every text size, and a pad button presses it */
    for (const ts of ['', 'ts1', 'ts2']) {
      await T.ev(`document.body.classList.remove('ts1','ts2');${ts ? "document.body.classList.add('" + ts + "');" : ''}HZcv08.bar();1`); await sleep(400);
      const sb = await T.J('(()=>{const b=document.getElementById("sound64");if(!b)return null;const r=b.getBoundingClientRect();return {text:b.textContent,px:parseFloat(getComputedStyle(b).fontSize),in:r.left>=0&&r.top>=0&&r.right<=1280&&r.bottom<=800&&r.width>0}})()');
      const fit = await T.fit();
      T.chk('the sound button' + (ts ? ' at text size ' + ts : '') + ': «Activar sonido» first, 12 px or more, inside 1280x800, nothing scrolls', !!sb && /^Activar sonido · Turn on sound$/.test(sb.text) && sb.px >= 12 && sb.in && fit.w <= 1281 && fit.h <= 801 && !fit.scrollers.length, { sb, fit });
      await T.tap(A, 90); await sleep(400);
      const gone = await T.J('({bar:!!document.getElementById("sound64"),world:mode==="world"&&!dlgOpen&&!document.getElementById("hzr")})');
      T.chk('one short A press takes the sound button away and does nothing else' + (ts ? ' (' + ts + ')' : ''), gone.bar === false && gone.world, gone);
      await sleep(700);
    }
    await T.ev("document.body.classList.remove('ts1','ts2');1");
    await T.ready();

    /* a frozen page */
    await sleep(1600);
    const z0 = await T.J(SOUND);
    const n0z = await T.J('__loopN');
    await C.send('Page.setWebLifecycleState', { state: 'frozen' });
    await sleep(5000);
    await C.send('Page.setWebLifecycleState', { state: 'active' });
    await sleep(1500);
    const z1 = await T.J(SOUND), ran = await T.J('__loopN') - n0z;
    if (ran < 120) T.chk('a page frozen by the browser for 5 seconds: the hole is seen as a wake, the game is not left paused, the sound context runs, the ambience plays', z1.stats.wakes === z0.stats.wakes + 1 && !z1.paused && z1.ctx === 'running' && z1.amb.playing && !z1.bar && z1.stats.soundLost === 0, { z0, z1, ran });
    else T.note('this browser kept the page running while it was told to freeze (' + ran + ' frames in 6.5 s), so the freeze is made the hard way below');
    /* nothing runs for 5 seconds: no frame, no timer, no message. Set by script: the page's one thread is held. */
    await sleep(1600);
    const z2 = await T.J(SOUND);
    await T.ev('(()=>{const a=Date.now();while(Date.now()-a<5000);})();1', 30000);
    await sleep(1500);
    const z3 = await T.J(SOUND);
    T.chk('5 seconds in which nothing runs: the hole is seen as one wake, the game is not left paused, the sound context runs, the ambience plays', z3.stats.wakes === z2.stats.wakes + 1 && !z3.paused && z3.ctx === 'running' && z3.amb.playing && !z3.bar && z3.stats.soundLost === 0, { z2, z3 });
    await sleep(4000);
    const z4 = await T.J('__gov()');
    T.chk('and that hole does not move the tier', z4.tier === 0, z4);

    /* the town sound under a voice */
    await T.ready(); await sleep(800);
    const duck = await T.J(`(async()=>{const t=__line(),ok=HZplayLine(t),t0=performance.now();let hi=0,seen=0;
      while(performance.now()-t0<1500){await __wait(40);if(HZcv08.state().voices)seen++;if(performance.now()-t0>350)hi=Math.max(hi,__vol())}
      let end=0;for(let i=0;i<400&&HZcv08.state().voices;i++)await __wait(20);end=performance.now();
      let back=-1;for(let i=0;i<100;i++){if(__vol()>=.98){back=performance.now()-end;break}await __wait(10)}
      return {t,ok,seen,hi,back,want:HZcv08.state().amb.want,playing:HZcv08.state().amb.playing}})()`);
    T.chk('during a spoken line the ambience is at 40% of its level or lower', duck.ok === true && duck.seen > 5 && duck.playing && duck.hi > 0 && duck.hi <= .4, duck);
    T.chk('and it is back at its level within 700 ms of the end of the line', duck.back >= 0 && duck.back <= 700, duck);
    /* the fight music, first wanted when a grass fight starts */
    await T.ready();
    const fight = await T.J(`(async()=>{const n0=__decN.length,was=__decN.filter(d=>d[0]>=20).length;try{wildEncounter()}catch(e){return {err:String(e)}}
      let m='';for(let i=0;i<100;i++){await __wait(100);if(mode==='battle')m=mode;if(__decN.slice(n0).some(d=>d[0]>=25&&d[0]<=40))break}return {was,mode:m,added:__decN.slice(n0).map(d=>d[0])}})()`);
    T.chk('the fight music is decoded when the first grass fight starts, and no music was decoded before it', fight.was === 0 && fight.mode === 'battle' && (fight.added || []).some(d => d >= 25 && d <= 40), fight);
    await T.ev('try{toWorld()}catch(e){}1'); await sleep(600); await T.ready();
    const said = await T.J('(async()=>{const u=new SpeechSynthesisUtterance("hola");let ended=0;u.onend=()=>ended++;u.addEventListener("end",()=>ended++);speechSynthesis.speak(u);await __wait(300);return {ended,speaking:speechSynthesis.speaking,pending:speechSynthesis.pending}})()');
    T.chk('a line sent to the device voice is not spoken, and whoever waits for its end is told', said.ended === 2 && !said.speaking && !said.pending, said);

    /* Efectos: Suaves reaches the older fights */
    const fx0 = await T.J('({q:matchMedia("(prefers-reduced-motion: reduce)").matches,rm:__rm.matches,calm:HZcv.calm(),cls:document.body.classList.contains("hzcv08-calm")})');
    await T.ev('HZcv.S().fx=0;1'); await sleep(1400);
    const fx1 = await T.J('(()=>{const d=document.createElement("div");d.className="shake";document.body.appendChild(d);const a=getComputedStyle(d).animationName;d.remove();return {q:matchMedia("(prefers-reduced-motion: reduce)").matches,rm:__rm.matches,calm:HZcv.calm(),cls:document.body.classList.contains("hzcv08-calm"),shake:a,other:matchMedia("(min-width: 10px)").matches}})()');
    await T.ev('delete HZcv.S().fx;1'); await sleep(1400);
    const fx2 = await T.J('(()=>{const d=document.createElement("div");d.className="shake";document.body.appendChild(d);const a=getComputedStyle(d).animationName;d.remove();return {rm:__rm.matches,cls:document.body.classList.contains("hzcv08-calm"),shake:a}})()');
    T.chk('with "Efectos: Suaves" every reduced-motion test in the page answers yes, also one made earlier, and the older shake is off; with "Completos" both are as before', !fx0.q && !fx0.rm && !fx0.cls && fx1.q && fx1.rm && fx1.calm && fx1.cls && fx1.shake === 'none' && fx1.other === true && !fx2.rm && !fx2.cls && fx2.shake === 'shake', { fx0, fx1, fx2 });

    /* what the frame queue costs */
    await T.ready(); await sleep(500);
    const cost = await T.J(`(async()=>{const med=async()=>{const a=[];for(let i=0;i<150;i++){await new Promise(r=>requestAnimationFrame(r));a.push(HZcv08.work())}a.sort((x,y)=>x-y);return a[75]};
      const a=await med();let on=true;const noop=()=>{if(on)requestAnimationFrame(noop)};for(let i=0;i<20;i++)noop();const b=await med();on=false;const c=await med();return {a,b,c,rise:b-(a+c)/2}})()`);
    T.chk('20 more callbacks in every frame raise the script time of a frame by 0.1 ms at most', cost.rise <= .1, cost);
    T.note('script time per frame on the map: ' + cost.a.toFixed(2) + ' ms, with 20 more empty callbacks ' + cost.b.toFixed(2) + ' ms');
    const order = await T.J(`(async()=>{const seen=[];let id2;const id1=requestAnimationFrame(()=>seen.push('a'));id2=requestAnimationFrame(()=>seen.push('b'));requestAnimationFrame(t=>{seen.push('c');requestAnimationFrame(t2=>seen.push(t2>t?'next':'same'))});cancelAnimationFrame(id2);
      let caught=0;const h=e=>{caught++;e.preventDefault()};window.addEventListener('error',h);requestAnimationFrame(()=>{throw new Error('cv08 test')});requestAnimationFrame(()=>seen.push('after'));
      await __wait(300);window.removeEventListener('error',h);return {seen,caught}})()`);
    T.chk('the frame queue keeps the order, honours a cancel, gives a new request the next frame, and a throwing callback stops nothing', order.seen.join() === 'a,c,after,next' && order.caught === 1, order);

    /* play loop: the heap */
    await T.ready();
    const heap = async () => { await C.send('HeapProfiler.collectGarbage'); await sleep(300); await C.send('HeapProfiler.collectGarbage'); return (await C.send('Runtime.getHeapUsage')).result.usedSize / 1048576 };
    const line = await T.J('__line()');
    const round = async () => {
      await T.hold(15); await sleep(700); await T.release(15); await T.hold(14); await sleep(700); await T.release(14);
      await T.ev('try{HZAlma.home()}catch(e){}1'); await sleep(500); await T.ready();
      await T.ev('try{HZCasa.openShop()}catch(e){}1'); await sleep(600); await T.ready();
      await T.ev('__host("suspend");1'); await sleep(500); await T.ev('__host("resume");1'); await sleep(400);
      await T.ev('try{HZplayLine(' + JSON.stringify(line) + ')}catch(e){}1'); await sleep(800);
      await T.ready();
    };
    for (let i = 0; i < 4; i++) await round();
    const m0 = await heap(), tLoop = Date.now(); let rounds = 0;
    while (Date.now() - tLoop < LOOP * 1000) { await round(); rounds++ }
    const m1 = await heap(), end = await T.J(SOUND);
    T.chk(LOOP + ' seconds of walking, menus, the shop, pauses and voice lines (' + rounds + ' rounds): the heap grows by less than 10 MB', m1 - m0 < 10, { m0, m1 });
    T.note('heap ' + m0.toFixed(1) + ' MB -> ' + m1.toFixed(1) + ' MB');
    T.chk('after that loop the game is not paused, the sound runs, nothing was counted as lost', !end.paused && end.ctx === 'running' && end.stats.soundLost === 0 && !end.bar, end);
    await T.ready();

    /* a sound output that is slow to come back, and one that does not come back (set by script: the audio clock is held still) */
    const lost = await T.J(`(async()=>{const d=Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'currentTime'),o={},n0=HZcv08.state().stats.soundLost,has=()=>!!document.getElementById('sound64');
      const hold=ms=>{const v=actx.currentTime,t=performance.now();Object.defineProperty(actx,'currentTime',{configurable:true,get(){return performance.now()-t<ms?v:d.get.call(actx)}})};
      __host('suspend');await __wait(300);hold(1100);__host('resume');await __wait(1900);o.slow=HZcv08.state().stats.soundLost-n0;o.barSlow=has();
      await __wait(300);__host('suspend');await __wait(300);hold(5000);__host('resume');await __wait(1300);o.early=HZcv08.state().stats.soundLost-n0;await __wait(600);
      o.dead=HZcv08.state().stats.soundLost-n0;o.barDead=has();o.saved=st.cv.soundLost;delete actx.currentTime;return o})()`);
    T.chk('a sound output that needs a second to start is not called lost; one that stays dead is counted once for the Deck check and gets the "Activar sonido" button', lost.slow === 0 && !lost.barSlow && lost.early === 0 && lost.dead === 1 && lost.barDead && lost.saved >= 1, lost);
    await T.tap(A, 90); await sleep(400);
    T.chk('and one pad press takes that button away', await T.J('!document.getElementById("sound64")') === true);
    await T.ready();
    await T.fits('the map');
    await T.text12('the map');
    const mine = await T.saved();
    await clear();

    /* ---- the page that holds only the shared helpers and this build ---- */
    if (process.env.SOLO !== '0') {
      const solo = path.join(ROOT, 'out', 'cv08_solo.html');
      require('./chain.js').build({ ids: ['cv08'], out: solo, quiet: true });
      try {
        T.chk('alone with the shared helpers: a fresh save reaches the map', await T.fresh(solo));
        await tools();
        await sleep(3000);
        const a = await T.J('({has:[HZcv.has("cv08"),HZcv.has("cv01"),HZcv.has("cv09")],gov:__gov(),snd:' + SOUND + ',sel:getComputedStyle(document.body).userSelect})');
        T.chk('alone: the governor judges real frames, tier 0, sound running, selection off', a.has.join() === 'true,false,false' && a.gov.tier === 0 && !!a.gov.win && !a.gov.win.slow && a.snd.ctx === 'running' && a.sel === 'none', a);
        await T.ev('__host("suspend");1'); await sleep(1200);
        const p = await T.J(SOUND), r = await rate(2000);
        await T.ev('__host("resume");1'); await sleep(1000);
        const q = await T.J(SOUND);
        T.chk('alone: suspend pauses (loops at 6 a second at most, sound down) and resume brings it back', p.paused && p.ctx === 'suspended' && !p.amb.playing && r[0] <= 6 && !q.paused && q.ctx === 'running' && q.amb.playing && q.stats.soundLost === 0, { p, r, q });
        await sleep(1600); await T.ev('__host("suspend");1'); await sleep(400);
        const seen = await T.J(PADSEEN);
        await T.tap(A, 90); await sleep(300);
        T.chk('alone: one short pad press ends a pause', seen.axes === 0 && await T.J('HZcv08.paused()') === false, seen);
        const round1 = await T.J('(()=>{st.cv.fx=0;const m=__rm.matches;delete st.cv.fx;return m})()');
        T.chk('alone: "Efectos: Suaves" still reaches the older fights', round1 === true, round1);
        T.chk('alone: no page errors', !C.exc.length, C.exc);
      } finally { try { fs.unlinkSync(solo) } catch (_) {} }
    }

    /* back on the shipped page for the closing checks, with the save this run made */
    await T.load(T.page, { [KEY]: mine });
    await T.toMap();
  } catch (e) { T.fail(e) }
  await clear().catch(() => {});
  await T.finish();
})();
