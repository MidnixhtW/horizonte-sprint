/* cv05a on the real page.
   node tools/cv/cv05a_test.js [page] [port]      SHOTS=folder for pictures
   Works on the page with every finished build and on the page with only cv00 and cv05a. Where the fight build is in
   the page the fights are played with the pad; without it the page's own buttons are clicked.
   A state that takes an hour to reach (a wound, a Rango about to be gained, standing by the bed) is set by script and
   the check says so. */
const { start, sleep } = require('./t.js');
const A = 0, B = 1, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const PAD = { strike: 0, dodge: 1, guard: 5, parley: 6, focus: 7, next: 0, finish: 0 };
const GOOD = { charge: 'dodge', guard: 'focus', open: 'strike', feint: 'dodge' };
const BAD = { charge: 'strike', guard: 'strike', open: 'guard', feint: 'strike' };
const STOVE = '¿Cocinamos algo más tarde?', BED = 'Mi amor, descansa un rato en la cama.';

/* page side: every toast as it is shown, and every recorded line that is played */
const WATCH = `(()=>{if(window.__tl)return 1;window.__tl=[];window.__said=[];
new MutationObserver(m=>{for(const x of m)for(const n of x.addedNodes)if(n.classList&&n.classList.contains("toast"))__tl.push(n.textContent)}).observe(document.body,{childList:true,subtree:true});
const p0=window.HZplayLine;if(p0)window.HZplayLine=function(t){__said.push(String(t));return p0.apply(this,arguments)};return 1})()`;

const FIGHT = `(()=>{const a=HZVida.debug.S().activity;if(!a||a.kind!=="fight")return null;let i=HZVida.debug.intent(a);if(window.HZcv02&&i==="open"&&a.cvF===a.turn)i="feint";
return {i,hero:a.hero,max:a.maxHero,foe:a.hp,turn:a.turn,last:!!a.last,ok:!!(a.last&&a.last.ok),fin:a.finished||"",retry:a.retry,side:a.side,retries:HZVida.debug.S().fightRetries||0,
on:!!document.querySelector("#hzr .vida-fight"),stats:(document.querySelector("#hzr .vida-fightstats b")||{innerText:""}).innerText}})()`;

const STRIP = `(()=>{const e=document.getElementById("almaMapStatus"),h=document.querySelector("#world .hud"),i=e&&e.querySelector(".alma-map-health i"),c=i&&getComputedStyle(i);
return e?{t:e.querySelector("span").innerText.trim(),rank:e.querySelector(".alma-map-rank").innerText.trim(),low:e.classList.contains("low05a"),beat:e.classList.contains("beat05a"),anim:c?c.animationName:"",w:i?i.style.width:"",h:Math.round(h.getBoundingClientRect().height*10)/10}:null})()`;

/* 30 fights for one row, straight through the game's own rules. The player reads every turn right except row.miss
   turns in every seven, which are picked from the fight's number. With row.feint the guardians use every phrase. */
const SIM = `window.__sim=function(row,n){
 const d=HZVida.debug,S=d.S(),f=d.FOES[row.foe],max=HZVida.cv.maxHealth();
 const GOOD=${JSON.stringify(GOOD)},BAD=${JSON.stringify(BAD)};
 const mix=(a,b)=>{let h=Math.imul(a^0x9e3779b9,0x85ebca6b)^Math.imul(b+1,0xc2b2ae35);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;return h>>>0};
 const o={win:0,loss:0,open:0,turns:0,feints:0,start:Math.max(1,Math.ceil(max*row.share)),max};
 for(let k=0;k<n;k++){
  S.fights=5000+row.id*500+k;
  const b={kind:"fight",retry:0,seed:null,moves:"",side:row.foe!==2,foe:row.foe,hp:f.hp,hero:o.start,maxHero:max,shopAttack:0,shopCalm:0,energy:1,morale:row.foe!==2?0:1,turn:0,last:null,finished:null};
  for(;!b.finished&&b.turn<80;){
   const w=Math.floor(b.turn/7),bad=new Set();
   for(let j=0;bad.size<row.miss;j++)bad.add(mix(S.fights*31+w,j)%7);
   let i=d.intent(b);if(window.HZcv02&&i==="open"&&b.cvF===b.turn){i="feint";o.feints++}
   d.resolve(b,(bad.has(b.turn%7)?BAD:GOOD)[i]);
   if(!b.finished){b.last=null;b.turn++}
  }
  if(b.finished==="victory"||b.finished==="peace")o.win++;else if(b.finished==="loss")o.loss++;else o.open++;
  o.turns+=b.turn+1;
 }
 o.turns=Math.round(o.turns/n*10)/10;return o};1`;

(async () => {
  const T = await start('cv05a', 9561), C = T.C, K = T.KEY;
  const until = async (expr, ms) => { const t0 = Date.now(); do { if (await T.J(expr)) return Date.now() - t0; await sleep(80) } while (Date.now() - t0 < (ms || 5000)); return -1 };
  const click = id => T.ev(`(()=>{const e=document.querySelector('#hzr [data-hzr="${id}"]:not([disabled])');if(e)e.click();return !!e})()`);
  const errors = n => T.chk('no page errors ' + n, !C.exc.length, C.exc);
  const strip = async () => { await T.ev('try{updHud()}catch(e){}1'); await sleep(120); return T.J(STRIP) };
  const hp = () => T.J('({hp:HZcv05a.hp(),max:HZcv05a.max(),raw:st.cv.hp,old:st.hp,shown:HZcv05a.shown()})');
  const drop = async () => { await T.ev('HZVida.debug.S().activity=null;try{toWorld()}catch(e){}1'); await sleep(400); await T.ready() };
  const toasts = from => T.J('__tl.slice(' + (from || 0) + ')');
  const mark = () => T.J('__tl.length');
  const told = async (re, from, ms) => { const t0 = Date.now(); do { const l = await toasts(from); if (l.some(t => re.test(t))) return true; await sleep(150) } while (Date.now() - t0 < (ms || 5000)); return false };
  let pad = false;
  const fight = () => T.J(FIGHT);
  const act = id => pad ? T.tap(PAD[id]) : click(id);
  /* plays the fight on screen to its end. plan(state) answers true for a turn to misread. The fight build goes on by
     itself after a right read, so only a misread is acknowledged there. */
  const play = async plan => {
    let s = null; const log = [];
    for (let n = 0; n < 160; n++) {
      s = await fight();
      if (!s || !s.on) return { s, log, lost: 'no fight on screen' };
      if (s.fin) return { s, log };
      if (s.last) {
        if (pad && s.ok) { await until(`(a=>!a||!a.last||!!a.finished)(HZVida.debug.S().activity)`, 4000); continue }
        await sleep(500); await act('next'); await until(`(a=>!a||!a.last)(HZVida.debug.S().activity)`, 2500); continue;
      }
      await sleep(pad ? 300 : 60);
      const miss = !!plan(s), move = (miss ? BAD : GOOD)[s.i];
      log.push((miss ? '!' : '') + s.i[0] + s.hero);
      await act(move); await until(`(a=>!a||!!a.last)(HZVida.debug.S().activity)`, 2500);
    }
    return { s, log, lost: 'too many turns' };
  };
  /* the button under the result: a win goes to the result page, a loss to the rematch */
  const close = async () => { await sleep(600); await act('finish'); await sleep(900) };
  const size = ts => T.ev(`(st.textSize=${ts},document.body.classList.toggle("ts1",${ts}===1),document.body.classList.toggle("ts2",${ts}===2),updHud(),1)`);
  const room = async () => { await T.ev('try{toWorld()}catch(e){}HZCasa.debug.enterRoom("casa_hogar");1'); await sleep(900) };
  const stand = (x, y) => T.ev(`(()=>{const r=HZCasa.debug.current();r.x=${x};r.y=${y};r.fx=${x};r.fy=${y};r.dir="up"})()`);
  /* moves the pad focus to a button by where the two are on screen */
  const aim = async sel => {
    let was = '', across = false;
    for (let i = 0; i < 24; i++) {
      const d = await T.J(`(()=>{const a=document.querySelector("#hzr .hzr-focus")||document.activeElement,b=document.querySelector(${JSON.stringify(sel)});if(!b||b.disabled)return null;const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();return {on:a===b,id:a.dataset.hzr||a.tagName,x:Math.round(q.left+q.width/2-p.left-p.width/2),y:Math.round(q.top+q.height/2-p.top-p.height/2)}})()`);
      if (!d) return false;
      if (d.on) return true;
      across = d.id === was ? !across : Math.abs(d.y) < 20;
      if (across && !d.x) across = false;
      was = d.id;
      await T.tap(across ? d.x > 0 ? RIGHT : LEFT : d.y > 0 ? DOWN : UP); await sleep(150);
    }
    return false;
  };
  const choose = async id => { if (!pad) return click(id); const ok = await aim(`#hzr [data-hzr="${id}"]`); await T.tap(A); return ok };

  try {
    /* ---- the previous release: what a fight and a rematch were ---- */
    T.chk('the previous release reaches the map', await T.fresh(T.BASE, {}));
    const oldSave = await T.saved();
    await T.ev('HZVida.debug.startFight();1'); await sleep(900);
    const b0 = await fight(), bLost = await play(() => true); await close();
    const b1 = await fight();
    T.chk('previous release: a fight starts full whatever happened before, and a loss gives a rematch at full health with one retry counted', b0 && b0.hero === b0.max && bLost.s.fin === 'loss' && b1 && b1.turn === 0 && !b1.fin && b1.hero === b1.max && b1.retries === 1 && b1.retry === 1, { b0, lost: bLost.s, b1 });

    /* ---- this build ---- */
    T.chk('a fresh save reaches the map', await T.fresh());
    pad = await T.J('HZcv.has("cv02")');
    const full = await T.J('HZcv.has("cv03a")&&HZcv.has("cv03b")');
    T.note('fights by ' + (pad ? 'pad' : 'click') + ', page ' + T.page);
    await T.ev(WATCH);

    /* the handle the grass build will call */
    const hd = await T.J('(()=>{const h=HZVida.cv||{};return {names:Object.keys(h).sort().join(),fn:Object.values(h).every(f=>typeof f==="function"),max:h.maxHealth&&h.maxHealth(),mine:HZcv05a.max(),rank:HZcv05a.rank(),lv:level(st.xp)}})()');
    T.chk('HZVida.cv is maxHealth, startFight, award, finish, persist, and maxHealth is 24 plus one per Rango gained', hd.names === 'award,finish,maxHealth,persist,startFight' && hd.fn && hd.max === 24 + Math.min(8, hd.lv - 1) && hd.mine === hd.max && hd.rank === hd.max - 24, hd);
    const h0 = await hp(), s0 = await strip();
    T.chk('a new save is at full health, nothing is stored yet, and the strip shows it', h0.raw === undefined && h0.hp === h0.max && s0.t === h0.max + '/' + h0.max && !s0.low && !s0.beat, { h0, s0 });
    await T.ev('HZcv05a.set(HZcv05a.max()-1);1');
    const before = JSON.parse(await C.ev(`localStorage.getItem(${JSON.stringify(K)})`) || '{}');
    await T.ev('HZVida.cv.persist();1');
    const after = JSON.parse(await C.ev(`localStorage.getItem(${JSON.stringify(K)})`));
    T.chk('HZVida.cv.persist writes the save', (before.cv || {}).hp !== h0.max - 1 && after.cv.hp === h0.max - 1, { was: before.cv, now: after.cv });
    const cash0 = await T.J('st.cash'); await T.ev('HZVida.cv.award(7,0);1');
    const cash1 = await T.J('st.cash');
    T.chk('HZVida.cv.award pays', cash1 >= cash0 + 7, { cash0, cash1 });
    await T.ev('HZVida.cv.finish("Victoria del barrio","¡Buen trabajo! El barrio se acuerda de ti.","Good work! The barrio remembers you.",0);1'); await sleep(800);
    T.chk('HZVida.cv.finish opens the result page', await T.J('!!document.querySelector("#hzr .vida-result")&&/El barrio se acuerda/.test(document.getElementById("hzr").innerText)'), await T.state());
    await T.ready();

    /* a Rango in the middle of its range, so the fights below pay their reward without gaining one (set by script) */
    await T.ev('st.xp=420;updHud();1');
    const max = await T.J('HZcv05a.max()'), half = Math.ceil(max * await T.J('HZcv05a.K.floor'));
    T.chk('Rango 5 adds 4 to the maximum', max === 28 && await T.J('level(st.xp)') === 5, { max });

    /* ---- carried into a fight and out of it ---- */
    await T.ev(`HZcv05a.set(${max - 4});1`);
    const old0 = (await hp()).old;
    await T.ev('HZVida.cv.startFight(false);1'); await sleep(900);
    const f0 = await fight();
    T.chk('a story fight starts with the carried ' + (max - 4) + ' of ' + max + ', and the fight page says so', f0 && f0.hero === max - 4 && f0.max === max && f0.stats.includes((max - 4) + '/' + max), f0);
    if (pad) T.chk('the fight belongs to the fight build\'s page: one bar for the hero, one for the enemy', await T.J('document.querySelectorAll("#hzr .vida-fight.cv02 .vida-meter").length===2&&!document.getElementById("almaMapStatus").getClientRects().length'));
    await T.shot('cv05a_fight');
    const won = await play(s => s.turn === 1);
    T.chk('one misread costs health and the fight is still won', won.s && won.s.fin === 'victory' && won.log.filter(x => x[0] === '!').length === 1 && !won.lost, { end: won.s, log: won.log.join(' ') });
    const left = won.s.hero; await close();
    await T.ready();
    const h1 = await hp(), s1 = await strip();
    T.chk('what the fight left (' + left + ') is what is carried and what the map strip shows', h1.raw === left && h1.hp === left && s1.t === left + '/' + max, { left, h1, s1 });
    T.chk('the old health number is not touched by a fight', h1.old === old0, { was: old0, now: h1.old });
    await T.open('pause menu');
    const menu = await T.J('(document.querySelector("#hzr .alma-stats")||{innerText:""}).innerText.replace(/\\s+/g," ")');
    T.chk('the pause menu shows the same health', menu.includes('Vida ' + left + ' /' + max) || menu.includes('Vida ' + left + '/' + max), menu);
    await T.ready();

    /* ---- the floor ---- */
    await T.ev('HZcv05a.set(5);1');
    await T.ev('HZVida.cv.startFight(false);1'); await sleep(800);
    const story = await fight(), sp = await strip(), hpend = await hp();
    await drop();
    await T.ev('HZVida.cv.startFight(true);1'); await sleep(800);
    const side = await fight(); await drop();
    await T.ev('HZVida.cv.startFight("monte");1'); await sleep(800);
    const grass = await fight(); await drop();
    T.chk('carrying 5: a story fight and a side-job fight start at half (' + half + '), any other kind of fight at exactly 5', story.hero === half && side.hero === half && side.side === true && grass.hero === 5 && story.max === max, { story, side, grass });
    T.chk('while that fight waits unfinished the strip shows its health, and the carried 5 is still 5', sp.t === half + '/' + max && hpend.raw === 5, { sp, hpend });
    /* the game's own frame governor switches every animation off when frames run slow; it is held at its two ends here */
    await T.ev('HZgov.set(0);1');
    const s5 = await strip();
    T.chk('with the fight gone the strip is back at 5, drawn low and pulsing', s5.t === '5/' + max && s5.low && s5.beat && s5.anim === 'hz05a-beat', s5);
    await T.ev('HZgov.set(1);1'); const lite = await strip();
    await T.ev('HZgov.set(0);1');
    T.chk('when the game sheds effects for speed the pulse stops and the low mark stays', lite.low && lite.anim === 'none', lite);
    await T.shot('cv05a_low');
    await T.ev('st.cv.fx=0;1'); const calm = await strip();
    await T.ev('delete st.cv.fx;1');
    T.chk('with effects off the bar is marked low and stands still', calm.low && !calm.beat && calm.anim === 'none', calm);
    const edge = Math.ceil(max * .6);
    await T.ev(`HZcv05a.set(${edge});1`); const at60 = await strip();
    await T.ev(`HZcv05a.set(${edge - 1});1`); const under60 = await strip();
    T.chk('the pulse starts under 60%: ' + edge + ' is calm, ' + (edge - 1) + ' pulses, and the strip keeps its height', !at60.low && under60.low && at60.h === under60.h, { at60, under60 });
    if (full) for (const ts of [1, 2, 0]) {
      await size(ts); await sleep(500);
      await T.fits('the map with a low bar at text size ' + ts); await T.text12('the strip at text size ' + ts, '#world .hud');
      if (!ts) T.chk('at the default size the strip is still under 80 px', (await strip()).h < 80, await strip());
    }

    /* ---- home: Emily, the bed, the stove ---- */
    await T.ev('HZcv05a.set(5);1');
    let m = await mark(); await room();
    const first = await told(/Emily: /, m, 6000), line1 = (await toasts(m)).join(' | ');
    await T.shot('cv05a_home');
    await T.tap(B); await sleep(500); await T.ready();
    m = await mark(); await room();
    const second = await told(/Emily: /, m, 6000), line2 = (await toasts(m)).join(' | ');
    const said = await T.J('__said.slice()'), clip = await T.J(`[HZcv.voiced(${JSON.stringify(STOVE)}),HZcv.voiced(${JSON.stringify(BED)})]`);
    /* the game gathers banners that come close together into one, so the second can still carry the first */
    T.chk('coming home hurt, Emily names the stove one time and the bed the next', first && second && line1.includes(STOVE) !== line1.includes(BED) && line2.includes(line1.includes(STOVE) ? BED : STOVE), { line1, line2 });
    T.chk('her recorded line is played, and a line with no clip yet is shown as text only', clip[0] === said.includes(STOVE) && !said.includes(BED) === !clip[1], { said, clip });

    const d0 = await T.J('({day:st.vida.day,old:st.hp})');
    await stand(1, 2); await sleep(250);
    await T.tap(A); await sleep(800);
    const asked = await T.J('/Dormimos hasta mañana/.test((document.getElementById("hzr")||{innerText:""}).innerText)');
    m = await mark(); await T.tap(A); await sleep(900);
    const bed = await hp(), d1 = await T.J('st.vida.day');
    T.chk('A at the bed, A on "Sí, hasta mañana": the next day, health full', asked && d1 === d0.day + 1 && bed.raw === max && bed.hp === max, { asked, d0, d1, bed });
    T.chk('and the banner says so', await told(/Dormiste bien\. Vida llena\./, m, 6000), await toasts(m));

    /* the stove, with the pad */
    await T.ev('HZcv05a.set(5);1');
    await stand(5, 2); await sleep(250);
    await T.tap(A); await sleep(800);
    const list = await choose('arepa'); await sleep(700);
    const picks = [];
    for (const id of ['corn', 'cheese', 'water']) { picks.push(await choose(id)); await sleep(450) }
    m = await mark();
    const cook = await choose('cook'); await sleep(900);
    const meal = await T.J('({bonus:HZCasa.mealBonus(),page:(document.getElementById("hzr")||{innerText:""}).innerText.slice(0,120)})'), fed = await hp();
    T.chk('a cooked meal fills health, its bonus on top (' + max + ' + ' + meal.bonus + ')', list && picks.every(Boolean) && cook && /Buen provecho/.test(meal.page) && meal.bonus > 0 && fed.max === max + meal.bonus && fed.raw === fed.max, { list, picks, cook, meal, fed });
    T.chk('and the banner says so', await told(/Comiste bien\. Vida llena\./, m, 6000), await toasts(m));
    await T.fits('the meal page');
    await T.ready(); await T.ev('try{toWorld()}catch(e){}1'); await sleep(400); await T.ready();
    const sFed = await strip();
    T.chk('the strip shows the fed health', sFed.t === fed.max + '/' + fed.max && !sFed.low, sFed);

    /* ---- what does not heal ---- */
    await T.ev('HZcv05a.set(5);1');
    const day0 = await T.J('st.vida.day');
    await T.open('Encargos'); await click('rest'); await sleep(600);
    const day1 = await T.J('st.vida.day'), rested = await hp();
    await T.ready();
    await T.ev('HZVida.debug.advanceTime(1440-st.vida.minute+5);updHud();1');
    const day2 = await T.J('st.vida.day'), walked = await hp();
    T.chk('"Descansar hasta mañana" in the journal and midnight on the street move the day and leave the wound', day1 === day0 + 1 && day2 === day1 + 1 && rested.raw === 5 && walked.raw === 5, { day0, day1, day2, rested, walked });

    /* ---- loss, rematch, and the meal used up ---- */
    await T.ev('st.xp=420;updHud();1');
    const top = fed.max, floor = Math.ceil(top * await T.J('HZcv05a.K.floor'));
    await T.ev('HZVida.cv.startFight(false);1'); await sleep(900);
    const r0 = await fight(), lost = await play(() => true);
    await close();
    const r1 = await fight(), carried = await hp();
    T.chk('a story loss gives the practice rematch as before: one retry counted, full health (' + top + '), the carried 5 unchanged', r0.hero === floor && lost.s.fin === 'loss' && r1 && r1.turn === 0 && !r1.fin && r1.hero === top && r1.max === top && r1.retries === 1 && r1.retry === b1.retry && carried.raw === 5, { r0, lost: lost.s, r1, carried, base: b1 });
    const again = await play(() => false);
    const kept = again.s ? again.s.hero : -1; await close(); await T.ready();
    const h2 = await hp(), s2 = await strip(), ret = await T.J('({retries:HZVida.debug.S().fightRetries,bonus:HZCasa.mealBonus()})');
    T.chk('the rematch read right is won; the meal is used up and what is left is carried, never over the maximum', again.s && again.s.fin === 'victory' && ret.retries === 0 && ret.bonus === 0 && h2.max === max && h2.hp === Math.min(kept, max) && s2.t === h2.hp + '/' + max, { end: again.s, log: again.log.join(' '), h2, s2, ret });

    /* ---- Rango ---- */
    await T.ev('st.xp=620;updHud();HZcv05a.set(5);updHud();1');
    const k0 = await hp(); m = await mark();
    await T.ev('gainXP(10);1'); await sleep(300);
    const k1 = await hp(), lv1 = await T.J('level(st.xp)'), sR = await strip();
    T.chk('gaining Rango 6 adds 1 to the maximum and fills the bar', k0.max === max && k0.raw === 5 && lv1 === 6 && k1.max === max + 1 && k1.raw === max + 1 && sR.t === (max + 1) + '/' + (max + 1) && /RANGO 6/i.test(sR.rank), { k0, k1, lv1, sR });
    T.chk('and the banner says so', await told(/Subiste de Rango\. Vida máxima \+1\./, m, 6000), await toasts(m));
    await T.ev('st.xp=2020;updHud();HZcv05a.set(5);1');
    const k2 = await hp(); m = await mark();
    await T.ev('gainXP(10);1'); await sleep(300);
    const k3 = await hp(), lv3 = await T.J('level(st.xp)');
    T.chk('Rango 9 has added 8; Rango 10 adds no more and still fills', k2.max === 32 && lv3 === 10 && k3.max === 32 && k3.raw === 32, { k2, k3, lv3 });
    T.chk('and that banner does not promise a longer bar', await told(/Subiste de Rango\. Vida llena\./, m, 6000), await toasts(m));
    errors('after play'); await T.ready();
    const mine = await T.saved();

    /* ---- a save from the previous release ---- */
    await T.load(T.page, { [K]: oldSave }); await sleep(2500); await T.ready();
    const o0 = JSON.parse(oldSave), o1 = await T.J('st'), oh = await hp(), os = await strip();
    T.chk('a save made in the previous release opens here at full health with the same story step, money and keys', !C.exc.length && o1.vida.step === o0.vida.step && o1.cash === o0.cash && Object.keys(o0).every(k => k in o1) && oh.raw === undefined && oh.hp === oh.max && os.t === oh.max + '/' + oh.max, { exc: C.exc, step: [o0.vida.step, o1.vida.step], cash: [o0.cash, o1.cash], oh, os });

    /* ---- balance: 30 fights a row, on this throwaway save ---- */
    await T.ev(SIM);
    const share = await T.J('HZcv05a.K.floor');
    T.chk('the floor is between 50 and 60% of the maximum', share >= .5 && share <= .6, share);
    const table = [];
    for (const feint of [0, 1]) {
      if (feint) { if (!pad) break; await T.ev('HZcv.S().c02={rule:1,said:{}};HZcampana124.met=()=>true;1') }
      for (const foe of feint ? [1, 2] : [0, 1, 2]) {
        const name = await T.J('HZVida.debug.FOES[' + foe + '].name') + (feint ? ' with feints' : '');
        const rows = [[1, 1, 'win', .95], [share, 1, 'win', .8], [share, 2, 'loss', .7]];
        for (let k = 0; k < rows.length; k++) {
          const [sh, miss, want, least] = rows[k];
          const r = await T.J('__sim(' + JSON.stringify({ id: feint * 30 + foe * 3 + k, foe, share: sh, miss }) + ',30)');
          table.push(name + ' | start ' + r.start + '/' + r.max + ' | ' + miss + ' misread in 7 | won ' + r.win + ' lost ' + r.loss + ' | ' + r.turns + ' turns');
          T.chk(name + ', start ' + r.start + '/' + r.max + ', ' + miss + ' misread(s) in seven turns: ' + want + ' at least ' + Math.round(least * 100) + '% of 30 (' + r[want] + ')', r[want] >= 30 * least && !r.open && r.win + r.loss === 30 && (!feint || r.feints > 0), r);
        }
      }
    }
    for (const t of table) T.note(t);
    errors('after the balance table');

    await T.load(T.page, { [K]: mine }); await sleep(2500); await T.ready();
    const back = await hp();
    T.chk('the save of this run opens again with the health it had', back.raw === 32 && back.hp === 32, back);
  } catch (e) { T.fail(e) }
  await T.finish();
})();
