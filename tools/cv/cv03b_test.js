/* cv03b on the real page.
   node tools/cv/cv03b_test.js [page] [port]      SHOTS=folder for pictures
   Screens are opened by script, because the way to most of them is long, and each check says so where it matters.
   Walking, the door of the house, the room's buttons and the pause menu are done with the pad. */
const fs = require('fs'), path = require('path');
const { start, sleep, ROOT } = require('./t.js');
const chain = require('./chain.js');
const A = 0, B = 1, X = 2, Y = 3, MENU = 9, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const SOLO = path.join(ROOT, 'out', 'cv03b_solo.html');

/* glyph -> the words it may carry, and the small English under each */
const WORDS = { LS: ['Mover', 'Caminar'], A: ['Elegir'], B: ['Volver'], X: ['Pista'], Y: ['English'], LB: ['Escuchar'], 'Menú': ['Salir'] };
const SMALL = { Mover: 'Move', Caminar: 'Walk', Elegir: 'Select', Volver: 'Back', Pista: 'Hint', English: '', Escuchar: 'Listen', Salir: 'Leave' };
const OLD = /Confirm|Aceptar|Seleccionar|D-pad|[↑↓←→]|Hint Hint/;
const CLUE = 'Entre la iglesia y la tienda de doña Rosa, detrás de la fuente grande de la plaza, por donde venden las frutas y el pescado';
const SIZE = [0, 1, 2].map(ts => `(st.textSize=${ts},document.body.classList.toggle("ts1",${ts}===1),document.body.classList.toggle("ts2",${ts}===2),1)`);

/* the hint bar of the #hzr screen: every hint with its glyph, words, box and look, and whatever else sits in the bar */
const FOOT = `(()=>{const h=document.getElementById('hzr');if(!h)return null;const f=h.querySelector(':scope>footer');if(!f||!f.getClientRects().length)return {gone:true};
const box=e=>{const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)]};
const hints=[...f.querySelectorAll(':scope>span')].filter(s=>s.querySelector('kbd')&&s.getClientRects().length).map(s=>{const k=s.querySelector('kbd'),c=getComputedStyle(k),sm=s.querySelector('small'),sc=getComputedStyle(s);
return {g:k.textContent.trim(),es:[...s.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join(' ').trim(),en:sm?sm.textContent.trim():'',box:box(s),small:sm?parseFloat(getComputedStyle(sm).fontSize):0,
look:[c.fontSize,c.fontWeight,c.fontFamily.split(',')[0],c.borderTopWidth,c.borderTopColor,c.borderTopLeftRadius,c.backgroundColor,c.color,c.paddingLeft,c.paddingTop,sc.fontSize,sc.fontWeight,sc.color].join('|')}});
const r=f.getBoundingClientRect(),seen=e=>e.getClientRects().length>0,on=k=>[...h.querySelectorAll('button[data-hzr="'+k+'"]')].some(b=>seen(b)&&!b.disabled);
return {shell:f.dataset.shell||'',room:h.classList.contains('casa-explore'),bottom:Math.round(r.bottom),height:Math.round(r.height),hints,others:[...f.children].filter(e=>!(e.tagName==='SPAN'&&e.querySelector('kbd'))&&seen(e)).map(box),
stray:[...f.querySelectorAll(':scope>span:not(.note03b)')].filter(e=>seen(e)&&!e.querySelector('kbd')&&e.innerText.trim()).map(e=>e.innerText.trim()),buttons:{Pista:on('hint'),English:on('english'),Escuchar:on('listen')},
kbds:[...f.querySelectorAll('kbd')].filter(seen).length,text:f.innerText.replace(/\\s+/g,' ').trim()}})()`;

/* what is wrong with a hint bar; an empty list when nothing is */
function judge(f, o) {
  o = o || {};
  if (!f) return ['no #hzr screen'];
  if (f.gone) return ['no hint bar'];
  const bad = [];
  if (f.bottom !== 800) bad.push('bottom edge at ' + f.bottom);
  if (!f.hints.length) bad.push('no hints');
  if (f.kbds !== f.hints.length) bad.push(f.kbds + ' glyphs for ' + f.hints.length + ' hints');
  if (OLD.test(f.text)) bad.push('old wording: ' + f.text);
  if (f.stray.length) bad.push('text with no glyph: ' + f.stray);
  /* Pista, English and Escuchar are named exactly when the screen has the button they press; the room's own
     buttons carry their glyphs instead */
  if (!f.room) for (const w in f.buttons) if (f.buttons[w] !== f.hints.some(h => h.es === w)) bad.push(w + (f.buttons[w] ? ' has a button and no hint' : ' is named with no button'));
  for (const h of f.hints) {
    const g = o.swap ? ({ A: 'B', B: 'A' })[h.g] || h.g : h.g;
    if (!(WORDS[g] || []).includes(h.es)) bad.push(h.g + ' says "' + h.es + '"');
    else if (h.en !== (o.spanish ? '' : SMALL[h.es])) bad.push(h.es + ' has the English "' + h.en + '"');
    if (h.small && h.small < 12) bad.push('small text at ' + h.small);
  }
  const row = f.hints.map(h => h.box).concat(f.others).sort((a, b) => a[0] - b[0]);
  row.forEach((b, i) => {
    if (b[0] < 0 || b[2] > 1280 || b[3] > 800) bad.push('off the screen: ' + b);
    if (i && b[0] < row[i - 1][2] - 1) bad.push('overlap at x ' + b[0]);
  });
  if (new Set(f.hints.map(h => h.box[1])).size > 1) bad.push('hints on more than one line');
  return bad;
}

const MAP = `(()=>{const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)]};
const c=document.getElementById('cv'),s=document.getElementById('stage'),h=document.querySelector('#world .hud'),sc=getComputedStyle(s),hc=getComputedStyle(h),w=getComputedStyle(document.querySelector('.wrap')),d=document.documentElement;
return {hud:r(h),stage:r(s),canvas:r(c),edge:[c.getBoundingClientRect().top,c.getBoundingClientRect().bottom,h.getBoundingClientRect().bottom].map(v=>Math.round(v*100)/100),bitmap:[c.width,c.height],rows:VH,doc:[d.scrollWidth,d.scrollHeight],frame:[sc.borderTopWidth,sc.borderLeftWidth,sc.borderTopLeftRadius,sc.marginTop,hc.borderLeftWidth,hc.borderTopLeftRadius,w.paddingLeft,w.paddingTop].join(' ')}})()`;
/* the canvas starts on the first whole pixel under the strip and ends on the bottom edge, not half a pixel off */
const crisp = m => Number.isInteger(m.edge[0]) && m.edge[1] === 800 && m.edge[0] >= m.edge[2] && m.edge[0] - m.edge[2] < 1;
function mapOk(m) {
  const c = m.canvas, w = c[2] - c[0], h = c[3] - c[1];
  return w >= 1276 && h >= 720 && c[0] === 0 && crisp(m) && m.stage.join() === c.join() && m.doc.join() === '1280,800'
    && /^0px 0px 0px 0(\.\d+)?px 0px 0px 0px 0px$/.test(m.frame) && Math.abs(m.bitmap[1] / m.bitmap[0] - h / w) < .01;
}

/* at this width a tile is drawn 80 px tall; the game counts a cut last row as a row */
const rowsOk = m => m.rows === Math.ceil((m.canvas[3] - m.canvas[1]) / 80);

/* the parts of the map strip as they are seen, row by row and left to right, and as they stand in the page */
const STRIP = `(()=>{const h=document.querySelector('#world .hud'),name=e=>e.id||String(e.className).split(' ')[0],b=e=>e.getBoundingClientRect(),line=e=>Math.floor((b(e).top+b(e).bottom)/80);
return {page:[...h.children].filter(e=>e.getClientRects().length).map(name),seen:[...h.children].filter(e=>e.getClientRects().length).sort((x,y)=>line(x)-line(y)||b(x).left-b(y).left).map(name),tall:Math.round(b(h).height)}})()`;

const TOAST = `(()=>{const t=document.querySelector('#toast126>.toast');if(!t||!t.getClientRects().length)return null;const r=t.getBoundingClientRect(),c=getComputedStyle(t),m=cv.getBoundingClientRect(),hud=document.querySelector('#world .hud').getBoundingClientRect();
const mid=m.width?document.elementFromPoint(m.left+m.width/2,m.top+m.height/2):null;
return {box:[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)],centre:Math.round(r.left+r.width/2),font:parseFloat(c.fontSize),text:t.innerText.trim(),strip:Math.round(hud.bottom),mapMid:Math.round(m.top+m.height/2),free:!!mid&&(mid===cv||!!mid.closest('#stage'))}})()`;

(async () => {
  try { fs.unlinkSync(SOLO) } catch (_) {}
  const T = await start('cv03b', 9532), C = T.C, K = T.KEY;
  const until = async (expr, ms) => { const t0 = Date.now(); do { if (await T.J(expr)) return Date.now() - t0; await sleep(80) } while (Date.now() - t0 < (ms || 5000)); return -1 };
  const errors = n => T.chk('no page errors ' + n, !C.exc.length, C.exc);
  const at = () => T.J('({x:P.x,y:P.y})');
  const wipes = () => T.J('HZfx174d.wipes');
  const home = async () => { await T.ev('try{Object.assign(HZVida.debug.S(),{activity:null,side:null});HZCasa.exitForRoute()}catch(e){}try{toWorld()}catch(e){}1'); await sleep(500); return T.ready() };
  /* one move: by script (a string) or by hand (a function). Tells how many wipes it started, whether the wipe was
     covering the screen 50 ms in, what the screen is called afterwards, and that the cover is gone again. */
  const step = async (how, ms) => {
    const n = await wipes(); let covered = null;
    if (typeof how === 'function') await how();
    else covered = await T.J('(async()=>{try{' + how + '}catch(e){console.error("step",String(e))}await new Promise(r=>setTimeout(r,50));const e=document.getElementById("wp174d");return !!e&&getComputedStyle(e).display==="block"})()');
    await sleep(ms || 800);
    return { wipes: (await wipes()) - n, covered, sig: await T.J('String(HZfx174d.sig)'), left: await T.J('(e=>!!e&&getComputedStyle(e).display!=="none")(document.getElementById("wp174d"))') };
  };
  const click = id => 'document.querySelector(\'#hzr [data-hzr="' + id + '"]\').click()';
  const walks = async () => {
    await T.ready();
    const a = await at();
    for (const b of [UP, RIGHT, DOWN, LEFT]) {
      await T.hold(b); await sleep(700); await T.release(b); await sleep(350);
      const p = await at();
      if (p.x !== a.x || p.y !== a.y) return { from: a, to: p, button: b };
    }
    return null;
  };
  /* the map after a screen has closed, measured as it is: nothing sizes it again first */
  const mapAfterMenu = async () => {
    const seen = [];
    for (let i = 0; i < 3; i++) {
      await T.tap(MENU); await until('!!document.querySelector("#hzr.alma-shell")', 3000); await sleep(300);
      await T.tap(B); await until('mode==="world"', 3000); await sleep(900);
      seen.push(await T.J(MAP));
    }
    return seen;
  };
  /* a banner while the hero stands, then a walk under it. Toasts wait while the hero walks, so he stands first. */
  const walkUnderBanner = async () => {
    for (let n = 0; n < 4; n++) {
      await T.idle(); await T.ready(); await sleep(1400);
      await T.ev('toast("Partida guardada.");1');
      if (await until('!!document.querySelector("#toast126>.toast")', 3000) < 0) continue;
      await sleep(300);
      const t = await T.J(TOAST), a = await at();
      if (!t) continue;
      for (const b of [UP, RIGHT, DOWN, LEFT].slice(n % 4).concat([UP, RIGHT, DOWN, LEFT].slice(0, n % 4)).slice(0, 2)) {
        await T.hold(b); await sleep(650);
        const p = await at(), still = await T.J(TOAST);
        await T.release(b); await sleep(200);
        if (still && (p.x !== a.x || p.y !== a.y)) return { banner: t, from: a, to: p, button: b };
      }
    }
    return null;
  };

  /* fights, houses and the shop on one page; the previous release is asked the same to show the count can stay at 0 */
  const entries = async () => {
    const o = {};
    await home();
    o.fight = await step('HZVida.debug.startFight()');
    o.fightOut = await step(click('back'));
    await home();
    o.room = await step("HZCasa.debug.enterRoom('casa_hogar')");
    return o;
  };

  try {
    /* ---- the map ---- */
    T.chk('a fresh save reaches the map', await T.fresh());
    await sleep(1200);
    const m0 = await T.J(MAP);
    await T.shot('cv03b_map');
    T.chk('the map has no frame and no margins: the canvas is ' + (m0.canvas[2] - m0.canvas[0]) + 'x' + (m0.canvas[3] - m0.canvas[1]) + ' from the strip to the bottom edge, ' + m0.rows + ' rows', mapOk(m0) && rowsOk(m0), m0);
    T.chk('the strip ends at ' + m0.edge[2] + ' px and the map runs from ' + m0.edge[0] + ' to ' + m0.edge[1] + ', on whole pixels', crisp(m0), m0.edge);
    const w0 = await walks();
    T.chk('the hero walks', !!w0, w0);
    const m1 = await mapAfterMenu();
    T.chk('back from the pause menu three times, the map is full again each time without being sized again', m1.every(mapOk) && m1.every(m => m.canvas.join() === m0.canvas.join()), m1);
    const combined = await T.J('HZcv.has("cv04")');
    const order = combined ? 'almaMapStatus,nv169b,row,hzcvBar' : 'almaMapStatus,nv169b,almaMapQuest,row';
    const s0 = await T.J(STRIP);
    T.chk('the strip reads rank and health, Nivel, the buttons' + (combined ? ', then the goal line' : ' after the goal') + ', and is ' + s0.tall + ' px tall', s0.seen.join() === order && s0.tall <= 80, s0);
    const moved = await T.J(`(()=>{const h=document.querySelector('#world .hud'),a=document.getElementById('almaMapStatus'),n=document.getElementById('nv169b');h.appendChild(a);h.insertBefore(h.querySelector(':scope>.row'),n);return 1})()`) && await T.J(STRIP);
    T.chk('with the parts moved about in the page they are still seen in that order', moved.seen.join() === order && moved.page.join() !== s0.page.join(), { before: s0.page, moved });
    const pad = await T.J('(()=>{const c=document.querySelector(".hz-chips"),f=document.getElementById("foot72");return {input:document.body.dataset.input,chips:c?getComputedStyle(c).display:"",foot:f?getComputedStyle(f).display:""}})()');
    T.chk('with the pad in hand no floating glyph chips and no old foot bar are on the map', pad.input === 'pad' && pad.chips === 'none' && (pad.foot === 'none' || pad.foot === ''), pad);

    /* ---- banner ---- */
    const wb = await walkUnderBanner();
    await T.shot('cv03b_banner');
    T.chk('a toast is a banner at the top centre under the strip, 16 px, clear of the middle of the map', !!wb && Math.abs(wb.banner.centre - 640) <= 2 && wb.banner.box[1] >= wb.banner.strip && wb.banner.box[1] <= wb.banner.strip + 30 && wb.banner.box[3] < wb.banner.mapMid - 100 && wb.banner.font >= 16 && wb.banner.free, wb);
    T.chk('the hero walks with the banner up', !!wb && (wb.from.x !== wb.to.x || wb.from.y !== wb.to.y), wb);
    /* the game hides its toast box for as long as a screen is open if a «Siguiente paso» toast was up when the screen
       opened, so the screen is opened once the map has no toast left */
    await T.idle(); await until('!document.querySelector("#toast126>.toast")', 9000); await T.open('Bitacora');
    await T.ev('toast("Partida guardada.");1');
    const sb = await until('!!document.querySelector("#toast126>.toast")', 3000) >= 0 && (await sleep(300), await T.J(TOAST));
    T.chk('on a screen the banner is at the top centre too', !!sb && Math.abs(sb.centre - 640) <= 2 && sb.box[1] >= 0 && sb.box[1] <= 30 && sb.font >= 16, sb);
    await home(); errors('on the map');

    /* ---- one hint bar ---- */
    const looks = {}, shells = {};
    let swept = 0;
    for (const [name, , hzr] of T.SCREENS) {
      if (!hzr) continue;
      await T.open(name);
      const f = await T.J(FOOT), bad = judge(f), ring = await T.rings();
      await T.shot('cv03b_' + name.replace(/ /g, '_'));
      T.chk(name + ': the hint bar is on the bottom edge with the shared glyphs and words, and no focus ring is cut', !bad.length && !ring.bad.length, { bad, ring: ring.bad, f });
      if (f && f.hints) { swept++; for (const h of f.hints) looks[h.look] = name; if (f.shell) shells[f.shell] = (shells[f.shell] || 0) + 1 }
      if (name === 'room') {
        const g = await T.J('["interact","hint","english","back"].map(k=>getComputedStyle(document.querySelector(\'#hzr .casa-roomfooter [data-hzr="\'+k+\'"]\'),"::before").content.replace(/"/g,"")).join("")');
        T.chk('room: its four buttons carry A, X, Y and B', g === 'AXYB', g);
      }
    }
    T.chk('every hint on all ' + swept + ' screens is drawn the same way', swept >= 25 && Object.keys(looks).length === 1, looks);
    T.chk('the story, pause menu and older journal shells build their bar through the same helper', ['vida', 'alma', 'hzr'].every(s => shells[s] > 0), shells);
    const helper = await T.J('(()=>{const d=document.createElement("div");d.innerHTML=HZcv03b.bar("campana",{keys:["move","a","b",["LT","Frases","Phrases"]]});const f=d.firstElementChild;return {tag:f.tagName,n:f.querySelectorAll("span>kbd").length,last:f.lastElementChild.textContent,casa:HZcv03b.bar("casa",{line:"x",page:"chat"}).startsWith("<span")}})()');
    T.chk('the helper gives a whole bar to a shell it does not know, and bare hints to a bar that has buttons', helper.tag === 'FOOTER' && helper.n === 4 && /^LT Frases/.test(helper.last) && helper.casa, helper);

    await T.open('dialogue');
    const talk = await T.J(FOOT);
    await T.open('Bitacora');
    const plain = await T.J(FOOT);
    T.chk('a talk names X Pista, Y English and LB Escuchar beside its three buttons, and Bitácora, which has none of them, names none', ['X Pista', 'Y English', 'LB Escuchar'].every(w => talk.hints.some(h => h.g + ' ' + h.es === w)) && plain.hints.map(h => h.es).join() === 'Mover,Elegir,Volver', { talk: talk.hints.map(h => h.g + ' ' + h.es), plain: plain.hints.map(h => h.g + ' ' + h.es) });
    /* with the voices off the game takes the Listen button away and cuts "LB Escuchar" out of any footer it finds */
    const voice = await T.J('"voice" in st.prog?[st.prog.voice]:[]');
    await T.ev('st.prog.voice=false;1');
    const mute = [];
    for (const name of ['dialogue', 'chat', 'cafe']) {
      await T.open(name);
      const f = await T.J(FOOT), bad = judge(f);
      if (bad.length || f.buttons.Escuchar || f.hints.some(h => h.es === 'Escuchar') || /Listen/.test(f.text)) mute.push([name, bad, f.text]);
    }
    await T.ev(voice.length ? 'st.prog.voice=' + JSON.stringify(voice[0]) + ';1' : 'delete st.prog.voice;1');
    T.chk('with the voices off a talk, a chat and the café name no Escuchar and leave no loose word in the bar', !mute.length, mute);

    await T.ev('st.vida.config.swapXY=true;try{updHud()}catch(e){}1'); await T.open('room');
    const gx = await T.J('["interact","hint","english","back"].map(k=>getComputedStyle(document.querySelector(\'#hzr .casa-roomfooter [data-hzr="\'+k+\'"]\'),"::before").content.replace(/"/g,"")).join("")');
    await T.tap(X); await sleep(900);
    const gp = await T.J('(document.querySelector("#hzr h1")||{textContent:""}).textContent');
    await T.ev('st.vida.config.swapXY=false;try{updHud()}catch(e){}1');
    T.chk('with X and Y swapped the room writes Y on Pista and X on Lugares, and the X button opens the places', gx === 'AYXB' && /Lugares/.test(gp), [gx, gp]);

    const was = await T.J('st.barrioRebuild.assist');
    await T.ev('st.barrioRebuild.assist="spanish";1'); await T.open('Bitacora');
    const es = await T.J(FOOT), esBad = judge(es, { spanish: true });
    await T.ev('st.barrioRebuild.assist=' + JSON.stringify(was) + ';1');
    T.chk('with English help off the bar is Spanish only', !esBad.length && es.hints.every(h => !h.en), { esBad, es });
    await T.ev('st.vida.config.swapAB=true;1'); await T.open('pause menu');
    const sw = await T.J(FOOT), swBad = judge(sw, { swap: true });
    await T.ev('st.vida.config.swapAB=false;try{updHud()}catch(e){}1');
    T.chk('with A and B swapped in the settings the bar shows B for Elegir and A for Volver', !swBad.length && sw.hints.find(h => h.es === 'Elegir').g === 'B' && sw.hints.find(h => h.es === 'Volver').g === 'A', { swBad, sw });

    await T.open('HZAlma.show("controls")');
    const guide = await T.J('(document.querySelector("#hzr .alma-guide dd")||{textContent:""}).textContent');
    const runs = await T.J('HZcv.has("cv01")');
    T.chk(runs ? 'the controller guide says a full tilt runs' : 'without the eight-way stick the controller guide still says only Caminar', runs ? /^Caminar; a fondo, correr/.test(guide) : /^Caminar · Move/.test(guide), guide);

    for (const ts of [0, 1, 2]) {
      await T.ev(SIZE[ts]);
      const off = [];
      for (const name of ts ? ['pause menu', 'dialogue', 'fight', 'Bitacora', 'shop', 'room', 'older journal', 'chat', 'care', 'purchase confirm'] : []) {
        await T.open(name);
        const bad = judge(await T.J(FOOT));
        if (ts === 2) await T.shot('cv03b_ts2_' + name.replace(/ /g, '_'));
        if (bad.length) off.push([name, bad]);
      }
      if (ts) T.chk('text size ' + ts + ': on ten screens the bar is still on the bottom edge, on one line, with nothing cut or covered', !off.length, off);
      /* a clue of two lines makes the strip taller, and its height is seldom a whole number of pixels */
      const full = m => m.canvas[0] === 0 && m.canvas[2] === 1280 && crisp(m) && m.doc.join() === '1280,800';
      await home(); await T.ev('try{updHud()}catch(e){}1'); await sleep(900);
      const m = await T.J(MAP);
      await T.ev(`HZcv.bar("clue",${JSON.stringify(CLUE)});1`); await sleep(900);
      const tall = await T.J(MAP);
      await T.ev('HZcv.bar("clue","");1'); await sleep(900);
      const back = await T.J(MAP);
      T.chk('text size ' + ts + ': the map starts at the strip and ends at the bottom edge, also under a two-line clue (strip ' + m.edge[2] + ', ' + tall.edge[2] + ', ' + back.edge[2] + ' px), and the page never scrolls', full(m) && full(tall) && full(back) && tall.hud[3] > m.hud[3] && back.canvas.join() === m.canvas.join(), { m, tall, back });
    }
    await T.ev(SIZE[0]); await home(); errors('after the screens');

    /* ---- the pixel wipe ---- */
    const menu = await step(() => T.tap(MENU)), menuOut = await step(() => T.tap(B));
    T.chk('the pause menu opens and closes without a wipe', menu.wipes === 0 && /alma-shell/.test(menu.sig) && menuOut.wipes === 0 && menuOut.sig === 'world', { menu, menuOut });
    const e = await entries();
    T.chk('a fight opens with the wipe and closes with it (started by script from the map)', e.fight.wipes === 1 && e.fight.covered && /:battle$/.test(e.fight.sig) && !e.fight.left && e.fightOut.wipes === 1 && !e.fightOut.left, e);
    T.chk('a house opens with the wipe (entered by script)', e.room.wipes === 1 && e.room.covered && /casa-explore.*:place$/.test(e.room.sig) && !e.room.left, e.room);
    const places = await step(() => T.tap(Y)), again = await step(() => T.tap(B));
    const chat = await step("HZCasa.debug.openChat('marsh')"), chatOut = await step(click('back'));
    T.chk('inside the house, Y to the places list, B back to the room and a chat with a neighbour run no wipe', [places, again, chat, chatOut].every(s => s.wipes === 0 && /:place$/.test(s.sig)) && /casa-panel/.test(places.sig) && /casa-explore/.test(again.sig) && /casa-panel/.test(chat.sig), { places, again, chat, chatOut });
    if (!/casa-explore/.test(chatOut.sig)) await step("HZCasa.debug.enterRoom('casa_hogar')");
    const leave = await step(() => T.tap(B));
    T.chk('B in the room leaves the house with the wipe', leave.wipes === 1 && leave.sig === 'world' && !leave.left && await T.world(), leave);

    /* the same by hand: up into the door of the house, the room's buttons, and two quick presses of B on the way out */
    const door = await T.J('(()=>{const b=BUILD.find(b=>b.id==="casa_hogar");return {x:b.dx,y:b.dy}})()');
    await T.idle(); await T.ready(); await T.place(door.x, door.y + 2, 'up');
    const walkIn = await step(async () => { await T.hold(UP); await until('!!document.querySelector("#hzr.casa-explore")', 4000); await T.release(UP) }, 1200);
    T.chk('walking up into the door of the house opens the room with one wipe', walkIn.wipes === 1 && /casa-explore.*:place$/.test(walkIn.sig) && !walkIn.left, walkIn);
    const twice = await step(() => T.ev('(async()=>{__press(1,60);await new Promise(r=>setTimeout(r,140));__press(1,60)})()'), 1500);
    T.chk('two quick presses of B in the room leave the house once: one wipe, the map, no cover left', twice.wipes === 1 && twice.sig === 'world' && !twice.left && await T.world(), twice);
    /* away from the door, or the next step up would walk back in */
    await T.place(w0.from.x, w0.from.y, 'down');

    /* the game can keep its room after the map is back; a screen opened from the map is still not indoors */
    await step("HZCasa.debug.enterRoom('casa_hogar')"); await step('toWorld()');
    const kept = await T.J('HZCasa.isInteriorSession()&&mode==="world"');
    const journal = await step('HZVida.open()');
    T.chk('with a room still held by the game (' + kept + '), Bitácora opened from the map runs no wipe', journal.wipes === 0 && /vida-shell$/.test(journal.sig), { kept, journal });
    await home();

    const shop = await step('HZCasa.openShop()'), tab = await step(click('tab-pets')), shopOut = await step(click('back'));
    T.chk('the shop opened from outside a house gets the wipe, its tabs do not, and leaving it does', shop.wipes === 1 && shop.covered && /casa-panel.*:place$/.test(shop.sig) && tab.wipes === 0 && shopOut.wipes === 1, { shop, tab, shopOut });
    await home();
    await step("HZCasa.debug.enterRoom('casa_hogar')");
    const inFight = await step('HZVida.debug.startFight()');
    T.chk('a fight that starts inside a house still gets its wipe', inFight.wipes === 1 && /:battle$/.test(inFight.sig), inFight);
    await home(); errors('after the wipes');
    const w1 = await walks();
    T.chk('the hero still walks after all of it', !!w1 && mapOk(await T.J(MAP)), w1);
    const save1 = await T.saved();

    /* ---- the strip over five reloads ---- */
    const loads = [];
    for (let i = 0; i < 5; i++) {
      await T.load(T.page, { [K]: save1 }); await T.toMap(); await sleep(600);
      loads.push(Object.assign(await T.J(STRIP), { map: mapOk(await T.J(MAP)) }));
    }
    T.chk('over five reloads the strip is seen in the same order (in the page: ' + [...new Set(loads.map(l => l.page.join(' ')))].length + ' order(s)), and the map is full each time', loads.every(l => l.seen.join() === order && l.map), loads);
    errors('over the reloads');

    /* ---- with nothing but the shared layer ---- */
    chain.build({ ids: ['cv03b'], out: SOLO, quiet: true });
    T.chk('alone with the shared layer the page reaches the map', await T.fresh(SOLO));
    await sleep(1200);
    const ms = await T.J(MAP), ss = await T.J(STRIP);
    T.chk('alone: the map is full and the strip reads rank and health, Nivel, the goal, the buttons', mapOk(ms) && rowsOk(ms) && ss.seen.join() === 'almaMapStatus,nv169b,almaMapQuest,row' && ss.tall <= 80, { ms, ss });
    T.chk('alone: the hero walks', !!(await walks()));
    const alone = [];
    for (const name of ['pause menu', 'dialogue', 'fight', 'Bitacora', 'shop', 'room', 'older journal', 'chat']) {
      await T.open(name);
      const f = await T.J(FOOT), bad = judge(f);
      if (bad.length) alone.push([name, bad]);
      if (f && f.hints) for (const h of f.hints) looks[h.look] = 'alone ' + name;
    }
    T.chk('alone: eight screens have the same bar, drawn as on the full page', !alone.length && Object.keys(looks).length === 1, { alone, looks });
    const es2 = await entries(), out2 = await step(() => T.tap(B));
    T.chk('alone: a fight and a house open with the wipe, and B leaves the house with it', es2.fight.wipes === 1 && es2.fightOut.wipes === 1 && es2.room.wipes === 1 && out2.wipes === 1 && out2.sig === 'world', { es2, out2 });
    const wb2 = await walkUnderBanner();
    T.chk('alone: the banner is at the top centre and the hero walks under it', !!wb2 && Math.abs(wb2.banner.centre - 640) <= 2 && wb2.banner.free, wb2);
    await home(); await T.fits('alone, the map'); errors('alone');
    const save2 = await T.saved();

    /* ---- the previous release, and saves both ways ---- */
    T.chk('the previous release reaches the map', await T.fresh(T.BASE));
    const old = await entries();
    T.chk('the wipe count can stay at 0: the previous release opens a fight and a house without one', old.fight.wipes === 0 && old.room.wipes === 0, old);
    await T.ev('try{HZCasa.exitForRoute()}catch(e){}1'); await sleep(500); await T.ready();
    const oldSave = await T.saved(), o0 = JSON.parse(oldSave);
    await T.load(T.BASE, { [K]: save2 }); await sleep(2500);
    const back2 = JSON.parse(await T.saved());
    T.chk('the save made alone with the shared layer opens in the previous release', !C.exc.length && Object.keys(JSON.parse(save2)).every(k => k in back2), C.exc);
    await T.load(T.page, { [K]: oldSave }); T.chk('a save made in the previous release reaches the map here', await T.toMap());
    await sleep(800);
    const o1 = await T.J('st');
    T.chk('and keeps its story step, money and every key', !C.exc.length && o1.vida.step === o0.vida.step && o1.cash === o0.cash && Object.keys(o0).every(k => k in o1) && mapOk(await T.J(MAP)), { exc: C.exc, step: [o0.vida.step, o1.vida.step], cash: [o0.cash, o1.cash] });
  } catch (e) { T.fail(e) }
  try { fs.unlinkSync(SOLO) } catch (_) {}
  await T.finish();
})();
