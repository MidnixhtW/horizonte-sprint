/* Test helpers for the cv builds: one headless browser, a fake pad, the closing checks every test ends with.

   const T = await require('./t.js').start('cv01', 9601);     page: argv[2] or out/<name>.html, port: argv[3] or the one given
   try {
     T.chk('a fresh save reaches the map', await T.fresh());  // loads with an empty save, plays past the opening
     await T.place(18, 20, 'up');                              // put the hero on a tile
     await T.hold(15); await T.sleep(500); await T.release(15);
     await T.stick(1, 0); await T.tap(2);                      // left stick, one X press
     await T.spy(); ... const r = await T.rumbles();           // rumble calls seen by the pad
     await T.ready();                                          // closes a dialog or screen that came up by itself
     const v = await T.J('({x:P.x,y:P.y})');                   // any page expression, back as a value
     await T.open('fight'); const s = await T.screen();        // one of T.SCREENS by name (or any expression), then its measure
     await T.fits('the fight'); await T.text12('the fight', '#hzr');
     const g = await T.rings();                                // buttons whose focus ring would be cut: g.bad is empty
   } catch (e) { T.fail(e) }
   await T.finish();                                           // closing checks, the count, browser closed, exit code

   Buttons: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 View, 9 Menu, 10 L3, 11 R3, 12 up, 13 down, 14 left, 15 right. */
const fs = require('fs'), path = require('path');
const { launch, sleep } = require('../cdp150.js');
const ROOT = path.resolve(__dirname, '../..'), BASE = path.join(ROOT, 'out', 'ship_s157.html'), KEY = 'horizonteSprint1';

const PAGE_HELPERS = `(()=>{if(window.__t)return 1;window.__t=1;window.__rum=[];
window.__hold=(i,on)=>{__pb[i].pressed=!!on;__pb[i].value=on?1:0};
window.__axes=(x,y)=>{__gp.axes[0]=x;__gp.axes[1]=y};
window.__idle=()=>{__pb.forEach(b=>{b.pressed=false;b.value=0});__gp.axes[0]=__gp.axes[1]=__gp.axes[2]=__gp.axes[3]=0};
window.__spy=()=>{__gp.vibrationActuator={type:'dual-rumble',playEffect(k,o){__rum.push({t:performance.now(),kind:k,ms:o.duration,strong:o.strongMagnitude,weak:o.weakMagnitude});return Promise.resolve('complete')}}};
return 1})()`;

const FIT = `(()=>{const d=document.documentElement,o=[...document.querySelectorAll('body *')].filter(x=>{if(!x.getClientRects().length)return false;const c=getComputedStyle(x);return /auto|scroll/.test(c.overflowY)&&x.scrollHeight>x.clientHeight+2}).map(x=>(x.id||x.className||x.tagName)+':'+x.scrollHeight+'>'+x.clientHeight).slice(0,8);
const off=[...document.querySelectorAll('button,[role=button]')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.height&&(r.bottom>801||r.right>1281||r.top<-1||r.left<-1)}).map(b=>(b.dataset.hzr||b.id||b.innerText||'').trim().slice(0,24)).slice(0,8);
return {w:d.scrollWidth,h:d.scrollHeight,scrollers:o,off}})()`;

const MINTEXT = sel => `(()=>{const root=document.querySelector(${JSON.stringify(sel)});if(!root)return {px:0,where:'no ${sel}'};let m=999,w='';const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
while(n=tw.nextNode()){if(!n.nodeValue.trim())continue;const e=n.parentElement;if(!e||/^(SCRIPT|STYLE|NOSCRIPT|TITLE|OPTION)$/.test(e.tagName)||!e.getClientRects().length)continue;
const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity===0)continue;const b=e.getBoundingClientRect();if(b.width<2||b.height<2||b.bottom<=0||b.top>=innerHeight||b.right<=0||b.left>=innerWidth)continue;
const f=parseFloat(c.fontSize);if(f<1)continue;if(f<m){m=f;w=(e.id||e.className||e.tagName)+': '+n.nodeValue.trim().slice(0,30)}}return {px:m===999?0:m,where:w}})()`;

const STATE = `({mode:typeof mode==='undefined'?'':mode,dlg:typeof dlgOpen!=='undefined'&&!!dlgOpen,hzr:!!document.getElementById('hzr'),text:(()=>{const v=document.getElementById('view');return v&&!v.hidden?(v.innerText||'').slice(0,400):''})()})`;

/* the screens every sweep opens: name, how to open it from the map, and whether it is an #hzr screen.
   The jobs drop the job in progress, and the last two put $500 in the save and buy the dog, so there is something to show. */
const click = id => "document.querySelector('#hzr [data-hzr=\"" + id + "\"]').click()";
const NOJOB = 'Object.assign(HZVida.debug.S(),{activity:null,side:null})';
const SCREENS = [
  ['pause menu', 'HZAlma.home()', true],
  ['dialogue', "HZVida.talkInside('boone')", true],
  ['fight', 'HZVida.debug.startFight()', true],
  ['settings', 'HZVida.settings()', true],
  ['character', 'HZVida.character()', true],
  ['Bitacora', 'HZVida.open()', true],
  ['places', 'HZCasa.places()', true],
  ['shop', 'HZCasa.openShop()', true],
  ['room', "HZCasa.debug.enterRoom('casa_hogar')", true],
  ['older journal', 'HZBarrioRebuild.open()', true],
  ['old hub', "HZAlma.oldPane('top')", false],
  ['menu Aventura', 'HZAlma.home();' + click('adventure'), true],
  ['menu Practicar', 'HZAlma.home();' + click('practice'), true],
  ['menu Ajustes', 'HZAlma.home();' + click('settings'), true],
  ['menu Idioma', 'HZAlma.home();' + click('settings') + ';' + click('language'), true],
  ['Encargos', 'HZVida.open();' + click('side'), true],
  ['Vecinos', 'HZVida.open();' + click('friends'), true],
  ['Mi español', 'HZVida.open();' + click('language-progress'), true],
  ['Guardados', 'HZVida.settings();' + click('backup'), true],
  ['older language page', 'HZBarrioRebuild.open();' + click('settings'), true],
  ['cafe', NOJOB + ';HZVida.debug.startCafe(false)', true],
  ['market', NOJOB + ';HZVida.debug.startMarket(false)', true],
  ['cooking', 'HZCasa.debug.cooking()', true],
  ['recipe', "HZCasa.debug.cooking();document.querySelector('#hzr .casa-grid button').click()", true],
  ['fishing', 'HZCasa.debug.openFishing()', true],
  ['chat', "HZCasa.debug.openChat('marsh')", true],
  ['pantry', 'HZCasa.openShop();' + click('pantry'), true],
  ['care', 'st.cash=Math.max(st.cash,500);HZShopCore.perform(st,"buy","dog",HZShopCore.state(st).revision,()=>true);HZCasa.openShop();' + click('tab-pets') + ';' + click('care'), true],
  ['purchase confirm', 'st.cash=Math.max(st.cash,500);HZCasa.openShop();' + click('tab-fits') + ";[...document.querySelectorAll('#hzr .shop-card')].pop().click();" + click('buy'), true]
];

/* every button of the #hzr screen, scrolled into view the way the focus does it: is there room for the ring (6 px, times
   the text-size zoom) inside each box around it that cuts, and inside the screen. focus is the one that shows it now. */
const RINGS = `(()=>{const h=document.getElementById('hzr');if(!h)return {n:0,bad:['no #hzr'],focus:''};
const z=parseFloat(getComputedStyle(document.body).getPropertyValue('--hzcv-z'))||1,g=6*z,bad=[],kept=[...h.querySelectorAll('*')].filter(e=>e.scrollTop).map(e=>[e,e.scrollTop]);let n=0;
for(const b of h.querySelectorAll('button')){if(b.disabled||!b.getClientRects().length)continue;n++;b.scrollIntoView({block:'nearest',inline:'nearest'});
const r=b.getBoundingClientRect(),id=b.dataset.hzr||b.textContent.trim().slice(0,20);
const room=(l,t,ri,bo,who)=>{const o=[r.left-g-l,r.top-g-t,ri-r.right-g,bo-r.bottom-g].map(v=>Math.round(v*10)/10);if(o.some(v=>v<-.6))bad.push(id+' in '+who+' '+o)};
for(let e=b.parentElement;e&&e!==document.body;e=e.parentElement){const c=getComputedStyle(e);if(c.overflowX==='visible'&&c.overflowY==='visible')continue;
const q=e.getBoundingClientRect(),k=s=>parseFloat(c[s])*z;room(q.left+k('borderLeftWidth'),q.top+k('borderTopWidth'),q.right-k('borderRightWidth'),q.bottom-k('borderBottomWidth'),e.id||String(e.className).split(' ')[0])}
room(0,0,innerWidth,innerHeight,'screen')}
for(const [e,v] of kept)e.scrollTop=v;
const f=h.querySelector('.hzr-focus'),cs=f&&getComputedStyle(f);
return {n,bad,focus:f&&(cs.boxShadow!=='none'||cs.outlineStyle!=='none')?f.dataset.hzr||'?':''}})()`;

/* what is on screen: the #hzr box, its rows, the hint bar's bottom edge, anything that scrolls, the room picture as drawn */
const SCREEN = `(()=>{const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]};
const d=document.documentElement,h=document.getElementById('hzr'),v=document.getElementById('view'),o={doc:[d.scrollWidth,d.scrollHeight],scrollY:Math.round(scrollY),hzr:null};
const scr=root=>[...root.querySelectorAll('*')].filter(x=>{if(!x.getClientRects().length)return false;const c=getComputedStyle(x);return /auto|scroll/.test(c.overflowY)&&x.scrollHeight>x.clientHeight+2}).map(x=>(x.id||String(x.className).split(' ')[0]||x.tagName)+':'+x.scrollHeight+'>'+x.clientHeight);
if(!h){const k=v&&!v.hidden&&v.firstElementChild;o.first=k?r(k):null;o.scrollers=v?scr(v):[];return o}
const f=h.querySelector(':scope>footer'),c=h.querySelector('.casa-stage canvas');
o.hzr=r(h);o.shell=h.className;o.rows=[...h.children].map(k=>String(k.className).split(' ')[0]);o.foot=f&&f.getClientRects().length?Math.round(f.getBoundingClientRect().bottom):null;o.scrollers=scr(h);
if(c){const b=c.getBoundingClientRect();o.room={box:[Math.round(b.width),Math.round(b.height)],drawn:Math.round(Math.min(b.width,b.height*c.width/c.height))}}
return o})()`;

async function start(name, port, opts) {
  opts = opts || {};
  const page = path.resolve(opts.page || process.argv[2] || path.join(ROOT, 'out', name + '.html'));
  const C = await launch(+process.argv[3] || port);
  const T = { name, C, sleep, page, BASE, ROOT, KEY, SCREENS, ok: 0, bad: 0 };
  T.chk = (n, v, x) => { v ? T.ok++ : T.bad++; console.log((v ? 'ok   ' : 'FAIL ') + n + (v ? '' : '  ' + String(JSON.stringify(x)).slice(0, 900))); return !!v };
  T.note = s => console.log('     ' + s);
  T.fail = e => { T.bad++; console.log('FAIL run ' + (e && e.stack || e)) };
  T.ev = (e, ms) => C.ev(e, ms);
  T.J = async e => { const r = await C.ev('(async()=>JSON.stringify(await(' + e + ')))()'); try { return JSON.parse(r) } catch (_) { throw new Error(String(r) + ' <- ' + String(e).slice(0, 90)) } };
  T.shot = async n => { if (!process.env.SHOTS) return; const s = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(process.env.SHOTS, n + '.png'), Buffer.from(s.result.data, 'base64')) };

  /* a page with the given localStorage (seed {} is a new player); waits for the game's own state to exist */
  T.load = async (file, seed, o) => {
    await C.load(file || page, seed || {}, Object.assign({ ready: 'typeof st!=="undefined"&&typeof mode!=="undefined"&&typeof P!=="undefined"&&document.readyState==="complete"' }, o || {}));
    await sleep(1200); await C.ev(PAGE_HELPERS);
  };
  T.state = () => T.J(STATE);
  T.world = async () => { const s = await T.state(); return s.mode === 'world' && !s.dlg && !s.hzr };
  /* plays past whatever is in front of the map: the opening, a dialog, a screen that opened by itself */
  T.toMap = async () => {
    let calm = 0;
    for (let i = 0; i < 60 && calm < 3; i++) {
      const s = await T.state();
      if (s.mode === 'world' && !s.dlg && !s.hzr) {
        const moving = await T.J('!!stepping||!!autoWalk');
        if (!moving) calm++; else calm = 0;
        await sleep(350); continue;
      }
      calm = 0;
      if (s.dlg) await C.press(0);
      else if (s.hzr) await C.press(1);
      else if (/Un cuento para ti/.test(s.text) || i > 25) await C.ev('try{toWorld()}catch(e){}1');
      else await C.press(0);
      await sleep(350);
    }
    return calm >= 3;
  };
  /* quick version for between steps: closes a dialog or screen that came up; true when the map is free */
  T.ready = async () => {
    for (let i = 0; i < 12; i++) {
      const s = await T.state();
      if (s.mode === 'world' && !s.dlg && !s.hzr) return true;
      if (s.dlg) await C.press(0); else if (s.hzr) await C.press(1); else await C.ev('try{toWorld()}catch(e){}1');
      await sleep(250);
    }
    return false;
  };
  T.fresh = async (file, seed) => { await T.load(file, seed); return T.toMap() };

  T.hold = i => C.ev('__hold(' + i + ',1)');
  T.release = i => C.ev('__hold(' + i + ',0)');
  T.tap = async (i, ms) => { await C.ev('__press(' + i + ',' + (ms || 90) + ')') };
  T.stick = (x, y) => C.ev('__axes(' + (+x || 0) + ',' + (+y || 0) + ')');
  T.idle = async () => { await C.ev('__idle()'); await sleep(250) };
  T.spy = () => C.ev('__spy();__rum.length=0;1');
  T.rumbles = () => T.J('__rum.slice()');
  /* test setup only: the hero on a tile, standing, with no route */
  T.place = async (x, y, dir) => { await C.ev(`(()=>{held=null;autoWalk=false;window.Q110=null;window.STEPANIM=null;stepping=false;P.moving=false;P.x=${x};P.y=${y};P.fx=0;P.fy=0;P.dir=${JSON.stringify(dir || 'down')};st.pos={x:P.x,y:P.y,dir:P.dir};try{if(st.nav)clearNav()}catch(e){}})()`); await sleep(120) };
  T.saved = async () => { await C.ev('try{save()}catch(e){}1'); return C.ev(`localStorage.getItem(${JSON.stringify(KEY)})`) };

  /* opens one of SCREENS by name, or any expression, from the map and lets it settle */
  T.open = async what => {
    const s = SCREENS.find(x => x[0] === what);
    await C.ev('(async()=>{try{toWorld()}catch(e){}try{' + (s ? s[1] : what) + '}catch(e){console.error("open",String(e))}})()');
    await sleep(900);
  };
  T.screen = () => T.J(SCREEN);
  T.rings = () => T.J(RINGS);
  T.rect = sel => T.J('(()=>{const e=document.querySelector(' + JSON.stringify(sel) + ');if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]})()');
  T.fit = () => T.J(FIT);
  T.fits = async n => { const f = await T.fit(); return T.chk((n || 'the screen') + ' fits 1280x800 and nothing scrolls', f.w <= 1281 && f.h <= 801 && !f.scrollers.length && !f.off.length, f) };
  T.minText = sel => T.J(MINTEXT(sel || 'body'));
  T.text12 = async (n, sel) => { const m = await T.minText(sel); return T.chk((n || 'the screen') + ' has no text under 12 px', m.px >= 12, m) };

  /* the closing checks. o.text: selector whose text is measured (default the whole page), o.skipFit / o.skipText when a
     test already checked its own screens, o.base: false to skip the old-page round trip */
  T.finish = async o => {
    o = o || {};
    try {
      if (!o.skipFit) await T.fits('the last screen');
      if (!o.skipText) await T.text12('the last screen', o.text);
      T.chk('no page errors', !C.exc.length, C.exc);
      if (C.cons.length) T.note('console errors: ' + JSON.stringify(C.cons.slice(0, 4)));
      if (o.base !== false) {
        const s = await T.saved(), a = JSON.parse(s);
        await T.load(BASE, { [KEY]: s }); await sleep(2500);
        const b = await T.J('st'), lost = Object.keys(a).filter(k => !(k in b));
        const kept = JSON.parse(await T.saved());
        T.chk('the save opens in the previous release with the same ' + Object.keys(a).length + ' top-level keys', !lost.length && Object.keys(kept).length === Object.keys(a).length && JSON.stringify(kept.cv) === JSON.stringify(a.cv), { lost, was: Object.keys(a).length, now: Object.keys(kept).length, cvWas: a.cv, cvNow: kept.cv });
        T.chk('the previous release raises no errors on that save', !C.exc.length, C.exc);
      }
    } catch (e) { T.fail(e) }
    C.close();
    console.log(name + '_test: ' + T.ok + ' ok, ' + T.bad + ' fail');
    setTimeout(() => process.exit(T.bad ? 1 : 0), 2500);
  };
  return T;
}

module.exports = { start, sleep, ROOT, BASE, KEY, SCREENS };
