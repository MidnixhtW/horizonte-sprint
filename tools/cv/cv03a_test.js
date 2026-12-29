/* cv03a on the real page.
   node tools/cv/cv03a_test.js [page] [port]      SHOTS=folder for pictures

   Order: the previous release first, so every measure used here is seen failing where the plan says it fails today;
   then this build on cv00 alone; then the page given, opened on the save the previous release made. */
const fs = require('fs'), os = require('os'), path = require('path');
const { start, sleep, BASE, ROOT, SCREENS } = require('./t.js');
const chain = require('./chain.js');
const A = 0, B = 1, X = 2, Y = 3, UP = 12, DOWN = 13, RIGHT = 15;
const PER = 12;
const FULL = '[0,0,1280,800]';

/* the fourteen screens of the plan; the five departments of the shop are opened by their tabs */
const TABS = ['tab-fits', 'tab-pets', 'tab-gear', 'tab-home', 'tab-business'];
const press = id => 'document.querySelector(\'#hzr [data-hzr="' + id + '"]\').click()';
const tab = t => 'st.cash=Math.max(st.cash,500);HZCasa.openShop();' + press(t);
const EVERYTHING = 'st.cash=99999;for(const x of HZShopCore.items)HZShopCore.perform(st,"buy",x.id,HZShopCore.state(st).revision,()=>true);st.cash=515;1';
const how = n => SCREENS.find(s => s[0] === n)[1], PLACES = how('places');
const FOURTEEN = ['pause menu', 'dialogue', 'fight', 'settings', 'character', 'Bitacora', 'places'].map(n => [n, how(n)])
  .concat(TABS.map(t => ['shop ' + t, tab(t)]), [['room', how('room')], ['older journal', how('older journal')]]);
const REST = SCREENS.filter(s => s[2] && s[0] !== 'shop' && !FOURTEEN.some(f => f[0] === s[0])).map(s => [s[0], s[1]])
  .concat([['shop item', tab('tab-fits') + ";[...document.querySelectorAll('#hzr .shop-card')].pop().click()"]]);
/* screens of the house and the shop have their own English switch; with it on they hold the most text */
const CASA = /^(places|shop |room|cooking|recipe|fishing|chat|pantry|care|purchase)/;

/* text as it reaches the glass: #view is zoomed by the text-size setting, the map strip is not */
const TEXT = (sel, zoomed) => `(()=>{const root=document.querySelector(${JSON.stringify(sel)});if(!root)return {min:0,raw:0,share:100,chars:0,where:'no ${sel}'};
const z=${zoomed ? "parseFloat(getComputedStyle(document.body).getPropertyValue('--hzcv-z'))||1" : '1'};let all=0,under=0,min=999,raw=999,where='';const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
while(n=tw.nextNode()){const t=n.nodeValue.trim();if(!t)continue;const e=n.parentElement;if(!e||/^(SCRIPT|STYLE|NOSCRIPT|TITLE|OPTION)$/.test(e.tagName)||!e.getClientRects().length)continue;
const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity===0)continue;const b=e.getBoundingClientRect();if(b.width<2||b.height<2||b.bottom<=0||b.top>=innerHeight||b.right<=0||b.left>=innerWidth)continue;
const f=parseFloat(c.fontSize);if(f<1)continue;all+=t.length;if(f*z<15.95)under+=t.length;if(f<raw)raw=f;if(f*z<min){min=f*z;where=String(e.className||e.tagName).split(' ')[0]+': '+t.slice(0,24)}}
return {min:all?Math.round(min*10)/10:0,raw:all?raw:0,share:all?Math.round(under/all*100):100,chars:all,where}})()`;

/* a button that says a word twice: "Volver Back Back", "Pista Hint X · Hint". A Spanish word beside its own English
   ("Puesto de café" / "Café partnership") is not that, so capitals count. */
const LABELS = `[...document.querySelectorAll('#hzr button')].filter(b=>b.getClientRects().length).map(b=>(b.innerText||'').replace(/\\s+/g,' ').trim())`;
const TWICE = /(^|[^A-Za-z\u00c0-\u00ff])([A-Za-z\u00c0-\u00ff]{3,})(\s+[A-Za-z]{1,4}\s+·)?\s+\2(?![A-Za-z\u00c0-\u00ff])/;
const twice = list => list.filter(t => TWICE.test(t));

/* the middle row: empty px under its lowest button or picture, anything of the hint bar drawn over it, and text that a
   box which does not scroll cuts off. A glyph drawn as a picture keeps a transparent character behind it; that is
   not text. */
const ROW = `(()=>{const h=document.getElementById('hzr'),m=h.children[1],f=h.querySelector(':scope>footer'),mb=m.getBoundingClientRect();let low=0;
for(const e of m.querySelectorAll('button,img,canvas,.shop-media')){if(e.getClientRects().length)low=Math.max(low,e.getBoundingClientRect().bottom)}
const over=f?[...f.querySelectorAll('*')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().top<mb.bottom-.5).map(e=>(e.dataset.hzr||e.tagName)+' '+Math.round(e.getBoundingClientRect().top)+'<'+Math.round(mb.bottom)).slice(0,4):['no hint bar'];
const cut=[],tw=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let n;
while(n=tw.nextNode()){const t=n.nodeValue.trim(),e=n.parentElement;if(!t||!e.getClientRects().length||getComputedStyle(e).color==='rgba(0, 0, 0, 0)')continue;const r=document.createRange();r.selectNodeContents(n);const q=r.getBoundingClientRect();if(q.width<1)continue;
for(let p=e;p&&p!==h.parentElement;p=p.parentElement){const c=getComputedStyle(p);if(c.overflowX==='visible'&&c.overflowY==='visible')continue;const b=p.getBoundingClientRect();
if(q.right>b.right+1.5||q.bottom>b.bottom+1.5||q.left<b.left-1.5||q.top<b.top-1.5){cut.push(t.slice(0,20)+' in '+String(p.className||p.tagName).split(' ')[0]);break}}}
return {empty:Math.round(mb.bottom-low),over,cut:cut.slice(0,5)}})()`;

const TILES = `(()=>{const m=document.getElementById('hzr').children[1].getBoundingClientRect(),t=[...document.querySelectorAll('#hzr .vida-journalactions button')].filter(b=>b.getClientRects().length).map(b=>b.getBoundingClientRect());
const img=document.querySelector('#hzr .vida-journalhero img'),li=[...document.querySelectorAll('#hzr .vida-chapters li')];
return {n:t.length,cols:new Set(t.map(b=>Math.round(b.left))).size,rows:new Set(t.map(b=>Math.round(b.top))).size,first:t.filter(b=>Math.round(b.top)===Math.round(t[0].top)).length,
inside:t.every(b=>b.top>=m.top-1&&b.bottom<=m.bottom+1),narrow:Math.round(Math.min(...t.map(b=>b.width))),picture:img?Math.round(img.getBoundingClientRect().height):0,
chapters:li.length,seen:li.filter(e=>{const b=e.getBoundingClientRect();return b.height>=18&&b.top>=m.top-1&&b.bottom<=m.bottom+1}).length}})()`;

const CARDS = `(()=>{const m=document.getElementById('hzr').children[1],mb=m.getBoundingClientRect(),c=[...document.querySelectorAll('#hzr .shop-card')].map(b=>b.getBoundingClientRect()),p=[...document.querySelectorAll('#hzr .shop-card .shop-media>*')].map(e=>e.getBoundingClientRect());
return {n:c.length,cols:new Set(c.map(b=>Math.round(b.left))).size,seen:c.filter(b=>b.top>=mb.top-1&&b.bottom<=mb.bottom+1&&b.height>60).length,picture:Math.round(Math.min(...p.map(b=>b.height))),rowScroll:Math.round(m.scrollTop),scrollY:Math.round(scrollY),doc:document.documentElement.scrollHeight}})()`;

/* the shop cards in view: the smaller side of the smallest picture as it reaches the glass, text that leaves its card,
   and what the page line of Mi colección says */
const SHOP = `(()=>{const z=parseFloat(getComputedStyle(document.body).getPropertyValue('--hzcv-z'))||1,c=[...document.querySelectorAll('#hzr .shop-card')].filter(b=>b.getClientRects().length);let pic=999,out=0;
for(const b of c){const q=b.getBoundingClientRect(),m=b.querySelector('.shop-media>*').getBoundingClientRect();pic=Math.min(pic,m.width*z,m.height*z);
for(const s of b.querySelectorAll('span,small')){const r=s.getBoundingClientRect();if(r.bottom>q.bottom+1||r.top<q.top-1||r.right>q.right+1||r.left<q.left-1||s.scrollWidth>s.clientWidth+1)out++}}
const f=document.querySelector('#hzr .hzr-focus'),p=document.querySelector('#hzr .hzcv03a-pages span');
return {n:c.length,all:document.querySelectorAll('#hzr .shop-card').length,pic:c.length?Math.round(pic):0,out,banner:!!document.querySelector('#hzr .shop-care-banner'),page:p?p.innerText.replace(/\\s+/g,' '):'',ring:f?f.dataset.hzr:'',title:(document.querySelector('#hzr h1')||{}).textContent||''}})()`;

/* how often the balance is written on the screen */
const BALANCE = `(()=>{const want='$'+st.cash;return [...document.querySelectorAll('#hzr *')].filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim()===want)).length})()`;

const HUD = `(()=>{const r=e=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.width,b.height].map(Math.round)},hud=document.querySelector('#world .hud'),hb=hud.getBoundingClientRect(),q=document.getElementById('almaMapQuest'),bar=document.getElementById('hzcvBar');
const o={hud:r(hud),canvas:r(document.getElementById('cv')),doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],cut:[],out:[],quest:!!q&&q.getClientRects().length>0,bar:!!bar&&!bar.hidden&&bar.getClientRects().length>0};
for(const e of hud.querySelectorAll('*')){if(!e.getClientRects().length)continue;const c=getComputedStyle(e),b=e.getBoundingClientRect(),who=e.id||String(e.className).split(' ')[0]||e.tagName;
if((c.overflowX!=='visible'||c.textOverflow==='ellipsis')&&e.scrollWidth>e.clientWidth+1)o.cut.push(who+' '+e.scrollWidth+'>'+e.clientWidth);
if(b.width>1&&(b.right>hb.right+1||b.bottom>hb.bottom+1||b.left<hb.left-1||b.top<hb.top-1))o.out.push(who)}
return o})()`;

(async () => {
  const T = await start('cv03a', 9531), C = T.C;
  const size = ts => T.ev(`(st.textSize=${ts},document.body.classList.toggle("ts1",${ts}===1),document.body.classList.toggle("ts2",${ts}===2),1)`);
  const go = async (expr, ms) => {
    await T.ev('(()=>{try{Object.assign(HZVida.debug.S(),{activity:null,side:null})}catch(e){}try{toWorld()}catch(e){}try{' + expr + '}catch(e){console.error("open",String(e))}})()');
    await sleep(ms || 450); await T.ev('document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}});1');
  };
  /* the English switch of the house and shop panels. It is kept from panel to panel, and the room has none of its own,
     so a sweep sets it on the places panel first */
  const english = async on => {
    const did = await T.J(`(()=>{const b=document.querySelector('#hzr.casa-panel [data-hzr="english"]');if(!b)return 0;const shown=/Ocultar/.test(b.textContent);if(shown===${!!on})return 0;b.click();return 1})()`);
    if (did) { await sleep(350); await T.ev('document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}});1') }
  };
  const errors = n => T.chk('no page errors ' + n, !C.exc.length, C.exc);

  /* one screen, everything measured at once. o.floor: smallest text on the glass, o.share: most characters under 16 px */
  const look = async (name, o) => {
    const s = await T.screen(), fit = await T.fit(), t = await T.J(TEXT('#hzr', true)), row = await T.J(ROW), ring = await T.rings(), dbl = twice(await T.J(LABELS));
    const bad = [];
    if (JSON.stringify(s.hzr) !== FULL || s.foot !== 800 || s.scrollY) bad.push('box ' + JSON.stringify(s.hzr) + ' hint bar ' + s.foot + ' scrollY ' + s.scrollY);
    if (s.scrollers.length || fit.scrollers.length) bad.push('scrolls ' + s.scrollers.concat(fit.scrollers).join(' '));
    if (fit.w > 1281 || fit.h > 801 || fit.off.length) bad.push('page ' + fit.w + 'x' + fit.h + ' off ' + fit.off.join('|'));
    if (t.min < o.floor - .05 || t.raw < 12) bad.push('text ' + t.min + ' px (' + t.raw + ' before zoom) ' + t.where);
    if (o.share != null && t.share > o.share) bad.push(t.share + '% of ' + t.chars + ' characters under 16 px');
    if (row.over.length) bad.push('hint bar over the middle row: ' + row.over.join(' | '));
    if (row.cut.length) bad.push('text cut: ' + row.cut.join(' | '));
    if (dbl.length) bad.push('says a word twice: ' + dbl.join(' | '));
    if (!ring.n || !ring.focus || ring.bad.length) bad.push('focus ring ' + JSON.stringify(ring).slice(0, 200));
    return { bad, t, row };
  };
  /* a list of screens at one text size; casa screens are measured with their English shown as well */
  const sweep = async (list, ts, o) => {
    const out = [], shares = [];
    await size(ts);
    for (const [name, expr] of list) for (const en of CASA.test(name) ? [false, true] : [null]) {
      if (en != null) { await go(PLACES, 250); await english(en) }
      await go(expr);
      const r = await look(name, o);
      if (en != null && await T.J('[...document.querySelectorAll("#hzr .casa-en,#hzr .shop-en")].some(e=>e.getClientRects().length)') !== en) r.bad.push('its English is ' + (en ? 'not shown' : 'shown'));
      if (o.shots) await T.shot(o.shots + '_' + name.replace(/ /g, '_') + (en ? '_en' : ''));
      shares.push(r.t.share);
      if (r.bad.length) out.push(name + (en ? ' (English shown)' : '') + ': ' + r.bad.join(' ;; '));
    }
    await go(PLACES, 250); await english(false);
    return { out, shares, n: shares.length };
  };

  try {
    /* ---- the previous release: what is wrong today, seen by the same measures ---- */
    T.chk('the previous release reaches the map', await T.fresh(BASE, {}));
    const was = {};
    for (const n of ['pause menu', 'settings', 'character']) { await go(how(n), 700); was[n] = await T.J(TEXT('#hzr', true)) }
    T.chk('the measure can fail: there the pause menu, settings and character have text under 15 px and over half of it under 16 px', Object.values(was).every(t => t.min < 15 && t.share > 50), was);
    await go(how('Bitacora'), 700);
    const wasB = await T.J('({doc:document.documentElement.scrollHeight,cols:new Set([...document.querySelectorAll("#hzr .vida-journalactions button")].map(b=>Math.round(b.getBoundingClientRect().left))).size})');
    T.chk('there Bitacora is taller than the screen with its tiles two across', wasB.doc > 801 && wasB.cols === 2, wasB);
    await T.ev('st.cash=515;1'); await go(tab('tab-fits'), 900);
    const wasS = await T.J(CARDS), wasBal = await T.J(BALANCE);
    T.chk('there the wardrobe is taller than the screen, three across, and the balance is written twice', wasS.doc > 801 && wasS.cols === 3 && wasBal === 2, { wasS, wasBal });
    await go(PLACES, 700); await english(true); await go(tab('tab-fits'), 900);
    const wasL = twice(await T.J(LABELS));
    T.chk('there a shop button says a word twice with English shown', wasL.length > 0, wasL);
    T.note('previous release: ' + JSON.stringify({ text: Object.fromEntries(Object.entries(was).map(([k, v]) => [k, v.min + ' px, ' + v.share + '%'])), bitacora: wasB.doc, wardrobe: wasS.doc, twice: wasL }));
    await go(PLACES, 700); await english(false);
    const gap = {};
    for (const n of ['fight', 'places', 'purchase confirm']) { await go(how(n), 900); gap[n] = await T.J('Math.round(innerHeight-document.getElementById("hzr").getBoundingClientRect().bottom)') }
    T.chk('there the fight, the places and the purchase confirm leave over 150 px empty under the screen', Object.values(gap).every(v => v > 150), gap);
    await go('1'); await T.ready();
    await T.ev('st.cash=600;st.seen=st.seen||{};st.seen.hola=3;1');
    const oldSave = await T.saved(), before = JSON.parse(oldSave);
    await T.ev(EVERYTHING); await go(tab('tab-fits') + ';' + press('wardrobe'), 900);
    const wasC = await T.J('({cards:document.querySelectorAll("#hzr .shop-card").length,doc:document.documentElement.scrollHeight})');
    T.chk('there Mi colección with everything bought is taller than the screen', wasC.cards > PER && wasC.doc > 801, wasC);
    await go('1'); await T.ready();

    /* ---- this build on cv00 alone ---- */
    const solo = path.join(os.tmpdir(), 'cv03a_solo_' + process.pid + '.html');
    chain.build({ ids: ['cv03a'], out: solo, quiet: true });
    try {
      T.chk('cv00 with this build alone reaches the map on a new save', await T.fresh(solo, {}));
      const marks = await T.J('[...document.querySelectorAll("meta[content=applied]")].map(m=>m.name).filter(n=>/^cv/.test(n))');
      T.chk('that page carries cv00 and cv03a and nothing else', marks.join() === 'cv00,cv03a', marks);
      for (const ts of [0, 2]) {
        const r = await sweep(FOURTEEN, ts, { floor: 15, share: ts ? null : 25 });
        T.chk('alone, text size ' + ts + ': the fourteen screens fill the screen, nothing scrolls, no text under 15 px' + (ts ? '' : ', at most 25% under 16 px') + ' (' + r.n + ' looks)', !r.out.length, r.out);
      }
      await size(0); await go('1'); await T.ready(); await T.ev('updHud();1'); await sleep(600);
      const h = await T.J(HUD), ht = await T.J(TEXT('#world .hud', false));
      T.chk('alone: the map strip has no text under 15 px, the goal is on its own line and nothing is cut', ht.min >= 15 && h.quest && !h.bar && !h.cut.length && !h.out.length && h.doc.join() === '1280,800' && h.canvas[3] >= 600, { h, ht });
      await T.ev(EVERYTHING); await go(PLACES, 250); await english(true); await go(tab('tab-pets'));
      const sp = await T.J(SHOP);
      await go(tab('tab-fits') + ';' + press('wardrobe'));
      const sc = [await T.J(SHOP)];
      for (let i = 0; i < 3; i++) { await T.tap(DOWN); await sleep(200) }
      sc.push(await T.J(SHOP)); await T.tap(A); await sleep(350); sc.push(await T.J(SHOP));
      T.chk('alone: with a companion and English shown the animals keep a picture of 64 px, and Mi colección turns its pages by pad', sp.banner && sp.pic >= 64 && !sp.out && sc[0].n === PER && sc[0].all > PER && sc[1].ring === 'page-prev' && sc[2].n === sc[0].all % PER && !sc[2].out && sc[2].pic >= 64, { sp, sc });
      await go(PLACES, 250); await english(false);
      errors('on that page');
    } finally { try { fs.unlinkSync(solo) } catch (e) { } }

    /* ---- the page, on the save the previous release made ---- */
    T.chk('the save of the previous release opens here and reaches the map', await T.fresh(T.page, { [T.KEY]: oldSave }));
    const now = await T.J('st'), lost = Object.keys(before).filter(k => !(k in now));
    T.chk('nothing of that save is dropped and its money and words are kept', !lost.length && now.cash === 600 && now.seen.hola === 3, { lost, cash: now.cash });

    const s0 = await sweep(FOURTEEN, 0, { floor: 15, share: 25, shots: process.env.SHOTS ? 'cv03a' : '' });
    T.chk('the fourteen screens: 0,0,1280,800, hint bar on the bottom edge, nothing scrolls, no text under 15 px, at most 25% of characters under 16 px, no word twice, no ring cut (' + s0.n + ' looks, worst share ' + Math.max(...s0.shares) + '%)', !s0.out.length, s0.out);
    const r0 = await sweep(REST, 0, { floor: 15 });
    T.chk('the other ' + REST.length + ' screens of the same shells: the same, without the share (' + r0.n + ' looks)', !r0.out.length, r0.out);
    errors('after the sweep');

    /* Bitacora */
    await go(how('Bitacora'));
    const b = await T.J(TILES), bs = await T.screen();
    T.chk('Bitacora is 800 px tall with its hint bar at 800, its tiles four across in two rows, every chapter and the picture in view', JSON.stringify(bs.hzr) === FULL && bs.foot === 800 && !bs.scrollers.length && b.n >= 7 && b.cols === 4 && b.rows === 2 && b.first === 4 && b.inside && b.chapters === 9 && b.seen === 9 && b.picture >= 150, { b, bs });
    const ring = () => T.J('(document.querySelector("#hzr .hzr-focus")||{dataset:{}}).dataset.hzr||""');
    const start = await ring();
    await T.tap(DOWN); await sleep(160);
    const walk = [await ring()];
    for (let i = 0; i < 3; i++) { await T.tap(RIGHT); await sleep(160); walk.push(await ring()) }
    const firstRow = await T.J('(t=>t.filter(b=>Math.round(b.getBoundingClientRect().top)===Math.round(t[0].getBoundingClientRect().top)).map(b=>b.dataset.hzr))([...document.querySelectorAll("#hzr .vida-journalactions button")])');
    T.chk('the pad goes down from the story to the tiles and walks the four of the first row from left to right', start === 'route' && walk.join() === firstRow.join() && new Set(walk).size === 4, { start, walk, firstRow });

    /* the wardrobe. tools/arte/upgrade64_test.js pins the old way: after five presses down the page has scrolled
       (scrollY > 0). The new assertion: the last row is in view and nothing has scrolled. */
    await T.ev('st.cash=515;1'); await go(tab('tab-fits'));
    const w = await T.J(CARDS), ws = await T.screen();
    T.chk('the wardrobe is 800 px tall, four across, all ' + w.n + ' outfits in view, pictures at least 80 px tall', JSON.stringify(ws.hzr) === FULL && ws.foot === 800 && !ws.scrollers.length && w.n >= 8 && w.cols === 4 && w.seen === w.n && w.picture >= 80 && w.doc === 800, { w, ws });
    T.chk('the balance is written once', await T.J(BALANCE) === 1, await T.J(BALANCE));
    const LOW = '(()=>{const e=document.querySelector("#hzr .hzr-focus")||document.activeElement,b=e.getBoundingClientRect(),m=document.getElementById("hzr").children[1],c=[...document.querySelectorAll("#hzr .shop-card")];return {id:e.dataset.hzr||"",last:c.indexOf(e)>=c.length-4,top:Math.round(b.top),bottom:Math.round(b.bottom),scrollY:Math.round(scrollY),row:Math.round(m.scrollTop)}})()';
    await T.tap(DOWN); await sleep(220); await T.tap(DOWN); await sleep(220);
    const low = await T.J(LOW);
    T.chk('two presses down from the tabs: the focus is on the last row of outfits, in view, and neither the page nor the row has scrolled', /^item-/.test(low.id) && low.last && low.top >= 0 && low.bottom <= 800 && low.scrollY === 0 && low.row === 0, low);
    await T.tap(DOWN); await sleep(220);
    const under = await T.J(LOW);
    T.chk('a third press reaches the row under the outfits, still in view with nothing scrolled', /^(wardrobe|pantry|classic)$/.test(under.id) && under.bottom <= 800 && under.scrollY === 0 && under.row === 0, under);
    await go(tab('tab-fits'));
    const en0 = await T.J('document.querySelectorAll("#hzr .shop-en").length');
    await T.tap(Y); await sleep(500);
    const en1 = await T.J('[...document.querySelectorAll("#hzr .shop-card .shop-en")].filter(e=>e.getClientRects().length).length'), lab = await T.J(LABELS);
    T.chk('Y still shows the English of the shop, one line an outfit, and Volver reads Back once', en0 === 0 && en1 === w.n && !twice(lab).length && lab.some(t => /^Volver Back$/.test(t)), { en0, en1, lab });
    await T.tap(Y); await sleep(400);
    T.chk('Y again hides it', await T.J('document.querySelectorAll("#hzr .shop-en").length') === 0);

    /* the three screens that were left half empty */
    const empty = {};
    for (const n of ['fight', 'places', 'purchase confirm']) { await go(how(n)); empty[n] = (await T.J(ROW)).empty }
    T.chk('the fight, the places and the purchase confirm use their height: at most 64 px empty under the content', Object.values(empty).every(v => v >= 0 && v <= 64), empty);
    await go(how('purchase confirm'));
    /* the ring is what the pad presses. tools/arte/upgrade64_test.js reads the browser's own focus instead, which an
       older focus helper moves to the gold button once the screens are full-screen (cv00); that check fails there too. */
    const buy = () => T.J('({ring:(document.querySelector("#hzr .hzr-focus")||{dataset:{}}).dataset.hzr||"",active:(document.activeElement||{dataset:{}}).dataset.hzr||"",title:(document.querySelector("#hzr h1")||{}).textContent,cash:st.cash,owned:HZShopCore.state(st).owned.length})');
    const c0 = await buy();
    await T.tap(A); await sleep(800);
    const c1 = await buy();
    T.chk('the purchase confirm still starts on Cancel: A on it buys nothing', c0.ring === 'no' && /Confirmar/.test(c0.title) && !/Confirmar/.test(c1.title) && c1.cash === c0.cash && c1.owned === c0.owned, { c0, c1 });
    await go(how('purchase confirm'));
    const k0 = await buy();
    for (const type of ['keyDown', 'keyUp']) await C.send('Input.dispatchKeyEvent', Object.assign({ type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 }, type === 'keyDown' ? { text: '\r' } : {}));
    await sleep(800);
    const k1 = await buy();
    T.chk('Enter on a keyboard does the same: it leaves the confirm and buys nothing', k0.ring === 'no' && /Confirmar/.test(k0.title) && !/Confirmar/.test(k1.title) && k1.cash === k0.cash && k1.owned === k0.owned, { k0, k1 });
    /* reached the way a player does, A on Comprar: two older focus helpers then put the browser's focus on the gold
       button. It has to come back to the ring, or Enter presses Confirmar while the ring shows Cancelar. */
    await go(tab('tab-fits') + ";[...document.querySelectorAll('#hzr .shop-card')].pop().click()", 700);
    for (let i = 0; i < 8 && (await buy()).ring !== 'buy'; i++) { await T.tap(i % 2 ? RIGHT : DOWN); await sleep(200) }
    await T.tap(A); await sleep(1300);
    const f0 = await buy();
    for (const type of ['keyDown', 'keyUp']) await C.send('Input.dispatchKeyEvent', Object.assign({ type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 }, type === 'keyDown' ? { text: '\r' } : {}));
    await sleep(800);
    const f1 = await buy();
    T.chk('reached with A on Comprar, the browser\'s own focus is on Cancelar with the ring, and Enter buys nothing', f0.ring === 'no' && f0.active === 'no' && /Confirmar/.test(f0.title) && !/Confirmar/.test(f1.title) && f1.cash === f0.cash && f1.owned === f0.owned, { f0, f1 });

    /* the larger text sizes */
    for (const ts of [1, 2]) {
      const r = await sweep(FOURTEEN.concat(REST), ts, { floor: 15, shots: process.env.SHOTS && ts === 2 ? 'cv03a_ts2' : '' });
      T.chk('text size ' + ts + ': all ' + (FOURTEEN.length + REST.length) + ' screens still fill the screen, nothing scrolls, nothing is cut, text on the glass at least 15 px and 12 px before the zoom (' + r.n + ' looks)', !r.out.length, r.out);
    }
    const grow = [];
    for (const ts of [0, 1, 2]) { await size(ts); await go(how('settings')); grow.push((await T.J(TEXT('#hzr', true))).min) }
    T.chk('the smallest text on the glass grows with each text size', grow[0] >= 15 && grow[1] > grow[0] && grow[2] > grow[1], grow);
    await size(0); errors('after the text sizes');

    /* the two jobs at their fullest: every good in the basket or on the tray, the hint open */
    const job = async (name, goods, en) => {
      await go(how(name), 700);
      if (await T.J('/Ocultar/.test(document.querySelector(\'#hzr [data-hzr="english"]\').textContent)') !== en) { await T.ev(press('english')); await sleep(350) }
      for (const g of goods) { await T.ev(press(g)); await sleep(200) }
      await T.tap(X); await sleep(450); await T.ev('document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}});1');
      const r = await look(name, { floor: 15 }), held = await T.J('document.querySelectorAll("#hzr .vida-cart button,#hzr .vida-tray>span").length');
      return r.bad.concat(held < 5 ? ['only ' + held + ' goods held'] : []);
    };
    const jobs = [];
    for (const ts of [0, 1, 2]) for (const en of [true, false]) {
      await size(ts);
      for (const [name, goods] of [['market', ['buy-vela', 'buy-cuerda', 'buy-flores', 'buy-pan', 'buy-mango']], ['cafe', ['item-tinto', 'item-arepa', 'item-leche', 'item-azucar', 'item-agua', 'item-pan']]]) {
        const bad = await job(name, goods, en);
        if (bad.length) jobs.push(name + ' text size ' + ts + (en ? ' (English shown)' : '') + ': ' + bad.join(' ;; '));
      }
    }
    T.chk('the market with a full basket and the café with a full tray, hint open, English shown and hidden, at the three text sizes: nothing scrolls, nothing is cut, no text under 15 px (12 looks)', !jobs.length, jobs);
    await size(0);

    /* the shop at its fullest: everything bought, a companion out, so the daily-care banner is up */
    await T.ev(EVERYTHING);
    const owned = await T.J('HZShopCore.state(st).owned.length'), pages = Math.ceil(owned / PER), small = [];
    for (const ts of [0, 1, 2]) {
      const out = []; let looks = 0;
      await size(ts);
      for (const en of [false, true]) {
        const tag = n => n + (en ? ' (English shown)' : '');
        await go(PLACES, 250); await english(en);
        for (const t of TABS) {
          await go(tab(t));
          const r = await look(t, { floor: 15 }), s = await T.J(SHOP); looks++; small.push(s.pic);
          if (s.pic < 64) r.bad.push('picture ' + s.pic + ' px');
          if (s.out) r.bad.push(s.out + ' text lines leave their card');
          if (t === 'tab-pets' && !s.banner) r.bad.push('no daily-care banner');
          if (r.bad.length) out.push(tag(t) + ': ' + r.bad.join(' ;; '));
        }
        await go(tab('tab-fits') + ';' + press('wardrobe'));
        for (let p = 1; p <= pages; p++) {
          const r = await look('collection', { floor: 15 }), s = await T.J(SHOP); looks++; small.push(s.pic);
          if (s.pic < 64) r.bad.push('picture ' + s.pic + ' px');
          if (s.out) r.bad.push(s.out + ' text lines leave their card');
          if (s.all !== owned || s.n !== (p < pages ? PER : owned - PER * (pages - 1)) || !s.page.startsWith('Página ' + p + ' de ' + pages)) r.bad.push('page ' + JSON.stringify(s));
          if (r.bad.length) out.push(tag('Mi colección ' + p) + ': ' + r.bad.join(' ;; '));
          await T.ev(press('page-next')); await sleep(250);
        }
      }
      T.chk('everything bought, text size ' + ts + ': the five departments and the ' + pages + ' pages of Mi colección fit, nothing scrolls, no text is cut or leaves its card, every picture is at least 64 px (' + looks + ' looks)', owned > 2 * PER && !out.length, out);
    }
    T.note('smallest shop picture on the glass: ' + Math.min(...small) + ' px');
    await size(0); await go(PLACES, 250); await english(false);

    /* Mi colección by pad */
    await go(tab('tab-fits'));
    for (let i = 0; i < 3; i++) { await T.tap(DOWN); await sleep(200) }
    const p = [await T.J(SHOP)];
    const then = async (btn, ms) => { await T.tap(btn); await sleep(ms || 300); p.push(await T.J(SHOP)); return p[p.length - 1] };
    await then(A, 700);
    T.chk('A on Mi colección opens its first page: ' + PER + ' of the ' + owned + ' items, the ring on the first', p[0].ring === 'wardrobe' && p[1].title === 'Mi colección' && p[1].n === PER && /^Página 1 de/.test(p[1].page) && p[1].ring === 'item-' + await T.J('HZShopCore.state(st).owned[0]'), p);
    for (let i = 0; i < 3; i++) await then(DOWN, 200);
    await then(RIGHT, 200);
    T.chk('three presses down reach the page buttons, right goes from Anterior to Siguiente', p[4].ring === 'page-prev' && p[5].ring === 'page-next', p.slice(2).map(x => x.ring));
    const turn = [];
    for (let i = 0; i <= pages; i++) turn.push(await then(A));
    T.chk('A on Siguiente turns the page, keeps the ring, shows the rest on the last page and goes round to the first', turn.every((s, i) => s.ring === 'page-next' && s.page.startsWith('Página ' + ((i + 1) % pages + 1) + ' de')) && turn[pages - 2].n === owned - PER * (pages - 1) && turn[pages - 1].n === PER, turn.map(s => s.page + ' ' + s.n));
    const card = await then(UP, 250), item = await then(A, 700), back = await then(B, 700);
    T.chk('B from an item of the second page comes back to that page with the ring on the item', /^item-/.test(card.ring) && item.title !== 'Mi colección' && back.title === 'Mi colección' && back.ring === card.ring && /^Página 2 de/.test(back.page) && back.n === PER, { card, item, back });
    const shown = await then(Y, 700), hidden = await then(Y, 700);
    T.chk('Y shows and hides the English of the page line without leaving the page', /^Página 2 de \d+ Page 2 of \d+$/.test(shown.page) && shown.ring === card.ring && /^Página 2 de \d+$/.test(hidden.page), [shown.page, hidden.page]);
    /* the ring moved to another item and Y pressed: the ring stays where the pad left it */
    const moved = await then(UP, 250), kept = await then(Y, 700);
    T.chk('after moving the ring, Y redraws the page with the ring on the same item', /^item-/.test(moved.ring) && moved.ring !== card.ring && kept.ring === moved.ring && /^Página 2 de/.test(kept.page), { moved: moved.ring, kept: kept.ring, page: kept.page });
    await then(Y, 700);
    const shop = await then(B, 700);
    for (let i = 0; i < 6 && p[p.length - 1].ring !== 'wardrobe'; i++) await then(DOWN, 200);
    const again = await then(A, 700);
    T.chk('B leaves to La Tienda, and opening Mi colección again starts on its first page', shop.title === 'La Tienda' && again.title === 'Mi colección' && /^Página 1 de/.test(again.page) && again.n === PER, [shop.title, again.title, again.page]);
    errors('after the full shop');

    /* the old hub */
    await go(how('old hub'), 700);
    const hub = await T.J(TEXT('#m164', true)), hf = await T.fit();
    T.chk('the old hub has no text under 14 px and still fits', hub.chars > 300 && hub.min >= 14 && hf.h <= 801 && hf.w <= 1281 && !hf.scrollers.length, { hub, hf });

    /* the map strip */
    await go('1'); await T.ready();
    for (const ts of [0, 1, 2]) {
      await T.ev(`st.textSize=${ts};document.body.classList.toggle("ts1",${ts}===1);document.body.classList.toggle("ts2",${ts}===2);updHud();1`);
      await T.J('(HZcv.bar("goal","<b>Busca el farol perdido</b> <small>Find the lost lantern</small>"),HZcv.bar("clue","Está entre la iglesia y la tienda, cerca de la fuente grande <small>Between the church and the shop, near the big fountain</small>"),HZcv.bar("prompt","<kbd>LT</kbd> Frases de hoy"),1)');
      await sleep(700);
      const h = await T.J(HUD), ht = await T.J(TEXT('#world .hud', false));
      const slots = await T.J('[...document.querySelectorAll("#hzcvBar>span")].filter(s=>s.getClientRects().length).map(s=>s.dataset.slot+(s.scrollWidth>s.clientWidth+1||s.scrollHeight>s.clientHeight+1?" cut":""))');
      T.chk('text size ' + ts + ': the map strip with the longest clue and the Frases prompt has no text under 15 px, nothing cut, and the map keeps 600 px', ht.min >= 15 && h.bar && slots.length === 3 && !slots.some(s => / cut/.test(s)) && !h.cut.length && !h.out.length && h.doc.join() === '1280,800' && h.canvas[3] >= 600, { h, ht, slots });
      if (!ts) await T.shot('cv03a_map');
    }
    await T.J('(HZcv.bar("goal",""),HZcv.bar("clue",""),HZcv.bar("prompt",""),1)');
    await T.ev('st.textSize=0;document.body.classList.remove("ts1","ts2");updHud();1'); await sleep(600);
    await T.ready();
    const from = await T.J('({x:P.x,y:P.y})'); let to = from;
    for (const btn of [12, 15, 13, 14]) { await T.hold(btn); await sleep(700); await T.release(btn); await sleep(350); to = await T.J('({x:P.x,y:P.y})'); if (to.x !== from.x || to.y !== from.y) break }
    T.chk('the hero still walks', to.x !== from.x || to.y !== from.y, { from, to });
    await T.ready();
  } catch (e) { T.fail(e) }
  await T.finish();
})();
