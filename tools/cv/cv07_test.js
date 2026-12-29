/* cv07 on the real page.
   node tools/cv/cv07_test.js [page] [port]      SHOTS=folder for pictures, QUICK=1 skips the two small pages at the end
   A state that takes days of play to reach (a given day, an animal owned) is set by script and the check says so.
   What is judged is done with the pad. The care lines are not recorded yet, so where a check needs to hear a clip an
   older clip of Emily stands in for each line, and the check says so too. */
const fs = require('fs'), path = require('path');
const { start, sleep, BASE, ROOT, KEY } = require('./t.js');
const M = require('./cv07.js');
const A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, RT = 7, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const RING = ['tinto', 'leche', 'azucar', 'arepa', 'agua', 'pan'];
const ALMOST = 'Casi, mi amor. Escucha otra vez.', GOOD = '¡Eso! Mira cómo se alegra.';
const OLD_CLIP = 'Mi amor, te guardé unas frases para hoy. Cuando quieras, vamos.';
const ANIMALS = ['dog', 'cat', 'rabbit', 'parakeet', 'donkey', 'goose'];

/* what a wrong answer may be: something a person really does, fetches or says while looking after an animal */
const SENSIBLE = ['Agua fresca.', 'Su comida.', 'Un baño.', 'El plato de comida.', 'La correa.', 'El paño.', 'La manta.', 'Un paño.', 'Una correa.',
  'Al sol.', 'Adentro, con la puerta cerrada.', 'Para la playa.', 'Para el parque.', 'Para la calle, a jugar.',
  'Corremos más rápido.', 'Seguimos hasta la playa.', '¿Cuánto cuesta la comida?', '¿Dónde venden correas?', 'Cuántos años tiene.', 'Qué come.',
  '¡Vamos a jugar!', '¡A bañarse!', 'La correa puesta.', 'La puerta abierta.', 'Le cambio el agua.', 'Le doy más comida.',
  'Con mucho gusto.', 'Buenas noches.', 'A la vecina.', 'A la tienda.', 'Tiene sed.', 'Tiene hambre.'];
/* words that carry no meaning of their own; every other word of a sentence is a content word */
const SMALL = new Set('a al la las el los lo le les un una unos unas de del y o que qué se su sus te tu mi me en con para por es no ya más muy cómo dónde quién cuánto cuántos'.split(' '));
const words = s => s.toLowerCase().replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(w => w && !SMALL.has(w));
const stem = w => w.replace(/(amos|emos|imos|ando|iendo|as|es|os|a|e|o|s)$/, '');
const click = id => `document.querySelector('#hzr [data-hzr="${id}"]').click()`;
const dayFor = row => (row * 13) % 18 || 18;

/* page side: every change of the pointed good, every clip that starts, every number or heart that pops */
const WATCH = `(()=>{if(window.__w7)return 1;window.__w7=1;window.__hl=[];window.__hk='';window.__plays=[];window.__pops=[];
(function f(){const e=document.querySelector('#hzr .ring07 .on07'),k=e?e.dataset.hzr.slice(5):'';if(k!==__hk){__hk=k;__hl.push(k)}requestAnimationFrame(f)})();
const p0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!this.loop)__plays.push(Math.round(performance.now()));return p0.apply(this,arguments)};
new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.classList&&n.classList.contains('hzcv-fx')&&n.textContent)__pops.push(n.textContent)}).observe(document.body,{childList:true});return 1})()`;

/* the screen as it reaches the glass: smallest text before and after the text-size zoom, boxes that leave the screen or
   cut their text, ring buttons and place tiles that overlap, and whether the hint bar is one row */
const LOOK = `(()=>{const root=document.querySelector('#hzr');if(!root)return {none:1};const z=parseFloat(getComputedStyle(document.body).getPropertyValue('--hzcv-z'))||1;let m=999,w='';
const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=tw.nextNode()){if(!n.nodeValue.trim())continue;const e=n.parentElement;if(!e||!e.getClientRects().length)continue;const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity===0)continue;const f=parseFloat(c.fontSize);if(f>=1&&f<m){m=f;w=(e.className||e.tagName)+': '+n.nodeValue.trim().slice(0,24)}}
const cut=[...root.querySelectorAll('button,h2,p,.vida-tray,.ring07,.spots07,canvas,svg')].filter(e=>e.getClientRects().length).filter(e=>{const r=e.getBoundingClientRect();return r.bottom>innerHeight+1||r.right>innerWidth+1||r.left<-1||r.top<-1||(e.tagName==='BUTTON'&&(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2))}).map(e=>e.dataset.hzr||String(e.className.baseVal||e.className)||e.tagName).slice(0,6);
const b=[...root.querySelectorAll('.ring07>.vida-btn:not(.on07),.spots07>.spot07')].map(e=>e.getBoundingClientRect()),over=[];for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++){const x=Math.min(b[i].right,b[j].right)-Math.max(b[i].left,b[j].left),y=Math.min(b[i].bottom,b[j].bottom)-Math.max(b[i].top,b[j].top);if(x>.5&&y>.5)over.push([i,j,Math.round(x),Math.round(y)])}
const foot=root.querySelector(':scope>footer'),tops=foot?[...new Set([...foot.querySelectorAll('.hint03b')].filter(e=>e.getClientRects().length).map(e=>Math.round(e.getBoundingClientRect().top)))]:[];
let low=0;for(const e of root.querySelectorAll('.vida-job *,.shop-shell *')){if(e.getClientRects().length)low=Math.max(low,e.getBoundingClientRect().bottom)}
return {z,raw:m,glass:Math.round(m*z*10)/10,where:w,cut,over,rows:tops.length,under:foot?Math.round(low-foot.getBoundingClientRect().top):0,bars:root.querySelectorAll('footer').length}})()`;

(async () => {
  const T = await start('cv07', 9565), C = T.C;
  const until = async (expr, ms) => { const t0 = Date.now(); do { if (await T.J(expr)) return Date.now() - t0; await sleep(70) } while (Date.now() - t0 < (ms || 5000)); return -1 };
  const tilt = async deg => { const r = deg * Math.PI / 180; await T.stick(Math.sin(r), -Math.cos(r)); await sleep(130) };
  const aim = k => tilt(RING.indexOf(k) * 60 + 30);
  const cafe = () => T.J('(a=>a&&a.kind==="cafe"?{index:a.index,tray:a.tray.slice(),last:a.last,tips:a.tips,n:a.orders.length,orders:a.orders.slice()}:null)(st.vida.activity)');
  const order = () => T.J('(()=>{const a=st.vida.activity,o=HZVida.debug.ORDERS.find(x=>x.id===a.orders[a.index]);return o.items.slice()})()');
  const openCafe = async () => { await T.idle(); await T.open('cafe'); await T.ev(WATCH) };
  const size = ts => T.ev(`st.textSize=${ts};document.body.classList.toggle("ts1",${ts}===1);document.body.classList.toggle("ts2",${ts}===2);updHud();1`);
  const care = () => T.J('(c=>c?{day:c.day,pet:c.pet,index:c.index,clean:c.clean,wrong:c.wrong,hint:c.hint}:null)(HZShopCore.state(st).care)');
  const question = () => T.J('HZShopCore.careQuestion(st)');
  /* test setup: the animal owned and out, the day set, no care started; then the care page through the shop */
  const careAt = async (pet, day) => {
    await T.idle();
    await T.ev(`(()=>{try{toWorld()}catch(e){}st.vida.activity=null;st.vida.day=${day};st.cash=Math.max(st.cash,900);const c=HZShopCore;let s=c.state(st);if(!s.owned.includes("${pet}"))c.perform(st,"buy","${pet}",s.revision,()=>true);s=c.state(st);if(s.pet!=="${pet}")c.perform(st,"equip","${pet}",s.revision,()=>true);c.state(st);st.comercio.care=null;if(st.cv)delete st.cv.c7;save()})();1`);
    await T.open('HZCasa.openShop();' + click('tab-pets') + ';' + click('care'));
    await T.ev(WATCH);
  };
  /* a list question answered with the pad: the focus is walked to the answer, then A */
  const walk = async (id, keys) => {
    for (let i = 0; i < 8; i++) {
      if (await T.J(`(e=>!!e&&e.dataset.hzr==="answer-${id}")(document.querySelector("#hzr .hzr-focus"))`)) return true;
      await T.tap(keys[i % keys.length]); await sleep(170);
    }
    return false;
  };
  const pick = async (id, wait) => { await walk(id, [DOWN]); await T.tap(A); await sleep(wait || 420) };
  /* a place question answered with the stick: tilt towards the tile, let go, A */
  const send = async id => {
    const slot = await T.J(`HZShopCore.careQuestion(st).options.findIndex(o=>o.id===${id})`);
    await T.stick([-1, 0, 1][slot], slot === 1 ? -1 : 0); await sleep(420); await T.idle();
    const at = await T.J('HZcv07.state().spot');
    await T.tap(A); await sleep(450);
    return { slot, at };
  };
  const answer = async id => (await T.J('!!document.querySelector("#hzr .spots07")')) ? send(id) : pick(id);
  const errors = n => T.chk('no page errors ' + n, !C.exc.length, C.exc);

  try {
    T.chk('a fresh save reaches the map', await T.fresh());
    await T.ev(WATCH);
    await T.spy();
    const cash0 = await T.J('st.cash');

    /* ---- the café ring ---- */
    await openCafe();
    const ring = await T.J(`(()=>{const box=document.querySelector('#hzr .ring07'),c=box.getBoundingClientRect(),cx=c.left+c.width/2,cy=c.top+c.height/2;
      return {page:HZcv.keys.page(),hub:!!box.querySelector('.hub07'),items:[...box.querySelectorAll('.vida-btn')].map(e=>{const r=e.getBoundingClientRect(),a=(Math.atan2(r.left+r.width/2-cx,-(r.top+r.height/2-cy))*180/Math.PI+360)%360;return {k:e.dataset.hzr.slice(5),deg:Math.round(a),svg:e.querySelectorAll('.pic07 svg').length,text:e.querySelector('b').textContent}})}})()`);
    T.chk('the six goods sit in a ring, each with its drawing and its name and no symbol standing in for a picture',
      ring.page === 'cafe' && ring.hub && ring.items.length === 6 && ring.items.every(i => i.svg === 1 && /^[A-Za-zÁÉÍÓÚáéíóúñ]+$/.test(i.text)), ring);
    /* the ring is wider than tall, so a good's place on screen is within its sixth of the circle, not at its exact middle */
    T.chk('clockwise from the upper right: tinto, leche, azúcar, arepa, agua, pan, each within its own sixth of the circle',
      ring.items.every(i => { const n = RING.indexOf(i.k); return i.deg > n * 60 && i.deg < n * 60 + 60 }) && ring.items.find(i => i.k === 'leche').deg === 90 && ring.items.find(i => i.k === 'agua').deg === 270, ring.items);
    T.chk('nothing is pointed at before the stick moves', (await T.J('HZcv07.state().k')) === '' && !(await T.J('!!document.querySelector("#hzr .ring07 .on07")')));

    const seen = [];
    for (const k of RING) {
      await T.idle(); await T.ev('__hl.length=0;1');
      await aim(k); await sleep(220);
      seen.push({ k, log: await T.J('__hl.slice()'), now: await T.J('__hk') });
    }
    T.chk('the stick at each of the six angles points at the good at that angle, with no other highlight on the way', seen.every(s => s.now === s.k && s.log.length === 1 && s.log[0] === s.k), seen);
    await T.ev('__hl.length=0;1'); await aim('tinto'); await sleep(200); await aim('arepa'); await sleep(250);
    const across = await T.J('__hl.slice()');
    T.chk('straight across the ring, from tinto to arepa, lights nothing in between', across.join() === 'arepa' || across.join() === 'tinto,arepa', across);
    await T.idle(); await sleep(200);
    T.chk('letting go of the stick keeps the good that was pointed at', (await T.J('__hk')) === 'arepa');
    await T.ev('__hl.length=0;1');
    for (const d of [86, 93, 88, 91, 94, 87, 90]) await tilt(d);
    const edge = await T.J('__hl.slice()');
    T.chk('a thumb that wavers around straight right stays on leche', edge.join() === 'leche', edge);
    await T.ev('__hl.length=0;1');
    for (const d of [58, 62, 57, 63, 59, 61]) await tilt(d);
    const seam = await T.J('__hl.slice()');
    T.chk('a thumb that wavers on the line between two goods does not flicker between them', seam.length <= 1, seam);
    await T.idle(); await T.stick(.3, -.3); await sleep(200);
    T.chk('a light touch of the stick (0.42) points at nothing new', (await T.J('__hk')) === 'leche');
    await T.idle();

    const focusLook = await T.J(`(()=>{const c=e=>{const s=getComputedStyle(e);return [s.backgroundColor,s.borderTopColor,s.boxShadow,s.outlineStyle].join('|')},all=[...document.querySelectorAll('#hzr .ring07>.vida-btn:not(.on07)')];return {input:document.body.dataset.input,looks:[...new Set(all.map(c))].length,held:all.filter(e=>e.classList.contains('hzr-focus')||e===document.activeElement).length}})()`);
    T.chk('with the pad, no good carries a focus ring: all five that are not pointed at look the same', focusLook.input === 'pad' && focusLook.looks === 1, focusLook);

    await T.ev('__hl.length=0;1');
    await T.tap(RIGHT); await sleep(200); const d1 = await T.J('__hk');
    await T.tap(RIGHT); await sleep(200); const d2 = await T.J('__hk');
    for (let i = 0; i < 4; i++) { await T.tap(LEFT); await sleep(200) }
    const d3 = await T.J('__hk');
    T.chk('the D-pad steps round the ring: right goes clockwise, left goes back and on round past the first', d1 === 'azucar' && d2 === 'arepa' && d3 === 'pan', [d1, d2, d3]);

    /* add, take back, serve */
    await aim('pan'); await T.tap(A); await sleep(220); await T.tap(A); await sleep(220);
    await aim('agua'); await T.tap(A); await sleep(220);
    const t1 = await cafe();
    const pics = await T.J(`[...document.querySelectorAll('#hzr .vida-tray>span')].map(e=>({svg:e.querySelectorAll('.pic07 svg').length,text:e.textContent.trim()}))`);
    await T.tap(RT); await sleep(240);
    const t2 = await cafe();
    await T.tap(RT); await sleep(240); await T.tap(RT); await sleep(240);
    const t3 = await cafe();
    await T.tap(RT); await sleep(200); await T.tap(RB); await sleep(240);
    const t4 = await cafe();
    T.chk('A drops the pointed good on the tray, twice for two, without letting go of the stick', t1.tray.join() === 'pan,pan,agua', t1);
    T.chk('the tray shows each good as its drawing and its name', pics.length === 3 && pics.every(p => p.svg === 1) && pics.map(p => p.text).join() === 'Pan,Pan,Agua', pics);
    T.chk('RT takes the last one back, down to an empty tray', t2.tray.join() === 'pan,pan' && !t3.tray.length, [t2.tray, t3.tray]);
    T.chk('RT and RB on an empty tray do nothing', !t4.tray.length && !t4.last && t4.index === 0, t4);
    const chips = await T.J(`['undo','serve'].map(id=>(document.querySelector('#hzr [data-hzr="'+id+'"] .g07')||{}).textContent||'')`);
    T.chk('«Quitar último» shows RT and «Servir» shows RB', chips.join() === 'RT,RB', chips);

    /* three orders: stick, A, RB and nothing else */
    await T.ev('toWorld();st.vida.activity=null;1');
    const cash1 = await T.J('st.cash');
    await openCafe();
    await T.ev('__pops.length=0;1'); await T.spy();
    let presses = 0; const waits = [], trays = [];
    for (let n = 0; n < 3; n++) {
      const want = await order();
      for (const k of want) { await aim(k); await T.tap(A); presses++; await sleep(170) }
      trays.push((await cafe()).tray.join());
      await T.tap(RB); presses++;
      await sleep(250);
      const done = await cafe();
      if (n === 0) {
        T.chk('a right tray pays 8, says so, and pops the coins', done.last && done.last.ok && done.last.tip === 8 && (await T.J('__pops.slice()')).includes('+$8'), [done.last, await T.J('__pops.slice()')]);
        const r = await T.rumbles();
        T.chk('a right tray ticks in the pad', r.some(x => x.ms >= 40 && x.ms <= 80), r.slice(-4));
        await T.shot('cv07_cafe_right');
      }
      waits.push(await until(n < 2 ? `st.vida.activity&&st.vida.activity.index===${n + 1}` : '!st.vida.activity', 4000));
    }
    T.chk('each tray was the order, built with the stick still tilted from one good to the next', trays.join(';') === 'tinto,arepa;tinto,leche,azucar;agua,pan', trays);
    T.chk('after a right tray the next customer comes by itself, in about a second', waits.every(w => w > 600 && w < 2400), waits);
    await until('/Turno completo/.test(view.innerText)', 3000);
    await T.idle(); await T.tap(A); presses++; await sleep(700);
    const after = await T.J('({mode,cash:st.cash,jobs:st.vida.jobs})');
    T.chk('three orders and the way out took ' + presses + ' presses (11 at most; 14 before), none of them to move a highlight', presses <= 11 && after.mode === 'world', { presses, after });
    T.chk('the shift pays what it always paid: 3 x 8 in tips and 10 for the shift', after.cash - cash1 === 34, { was: cash1, now: after.cash });
    errors('after a café shift');

    /* a wrong tray */
    await T.ev('toWorld();st.vida.activity=null;1');
    await openCafe();
    await aim('leche'); await T.tap(A); await sleep(200); await T.tap(RB); await sleep(300);
    const wrong = await cafe(), wtext = await T.J('(document.querySelector("#hzr .vida-feedback")||{}).innerText||""');
    T.chk('a wrong tray still pays 1 and shows the right one', wrong.last && !wrong.last.ok && wrong.last.tip === 1 && /Era: Tinto, Arepa\./.test(wtext), [wrong.last, wtext]);
    await sleep(2600);
    T.chk('a wrong tray waits to be read: no next customer by itself', (await cafe()).index === 0 && !!(await cafe()).last);
    await T.tap(RT); await sleep(150); await T.tap(RB); await sleep(200);
    T.chk('RT and RB change nothing once the tray is served', (await cafe()).index === 0 && (await cafe()).tips === 1);
    await T.shot('cv07_cafe_wrong');
    await T.tap(A); await sleep(400);
    T.chk('A goes on to the next customer', (await cafe()).index === 1);
    T.chk('X, Y and LB are still the page\'s own buttons', await T.J(`['hint','english','listen'].every(id=>!!document.querySelector('#hzr [data-hzr="'+id+'"]'))`));
    const en0 = await T.J('!!document.querySelector("#hzr .vida-en")');
    await T.tap(Y); await sleep(350);
    T.chk('Y turns the English of the order on and off as on every screen', (await T.J('!!document.querySelector("#hzr .vida-en")')) !== en0);
    await T.tap(Y); await sleep(300);
    await T.ev(click('item-agua')); await sleep(200);
    T.chk('a click on a good still adds it, for a mouse', (await cafe()).tray.join() === 'agua');
    await T.tap(B); await sleep(500);
    T.chk('B leaves the café for the map and the shift is kept for later', (await T.J('mode')) === 'world' && !!(await cafe()));
    await T.ev('st.vida.activity=null;1');

    /* ---- daily care: the eighteen rows ---- */
    const rows = [];
    for (let r = 0; r < 18; r++) rows.push(await T.J(`(()=>{const s=JSON.parse(JSON.stringify(st));s.vida.day=${dayFor(r)};s.comercio=Object.assign(s.comercio||{},{owned:["trail","hoodie","dog"],pet:"dog",care:{day:${dayFor(r)},pet:"dog",index:0,clean:0,wrong:0,hint:false}});return HZShopCore.careQuestion(s)})()`));
    T.chk('the game asks all eighteen rows, in the order they were written', rows.every((q, i) => q && q.id === i && q.prompt === M.CARE[i][0]) && (await T.J('HZShopCore.careCount')) === 18, rows.map(q => q && q.id));
    T.chk('each row keeps its shape: a sentence, its English, three answers with the right one first', rows.every((q, i) => q.options.length === 3 && q.correct === M.CARE[i][2][0] && q.options.find(o => o.id === 0).es === q.correct && q.translation === M.CARE[i][1]));
    const odd = [], shared = [];
    M.CARE.forEach((r, i) => {
      for (const w of r[2].slice(1)) if (!SENSIBLE.includes(w)) odd.push((i + 1) + ': ' + w);
      const p = new Set(words(r[0]).map(stem));
      if (words(r[2][0]).some(w => p.has(stem(w)))) shared.push(i + 1);
    });
    T.chk('in all eighteen rows both wrong answers are on the written list of real care actions', !odd.length, odd);
    T.chk('in ' + (18 - shared.length) + ' rows (14 at least) the right answer shares no content word with the sentence', 18 - shared.length >= 14, shared);
    const named = M.CARE.filter(r => /Luna|Milo|Nube|Mateo|Paco|perr|gat[oa]\b|conej|periquit|burr|gans|compañer|\b(lo|la|los|las) (llev|dej|hag|bañ|sac|pon)/i.test(r[0] + ' ' + r[2].join(' ')));
    T.chk('no row names the animal or gives it a gender', !named.length, named.map(r => r[0]));
    const banned = M.CARE.filter(r => /\b(parce|vale|zumo|vosotros|os)\b|[a-záéí]+áis\b|[a-záéí]+éis\b/i.test(r[0] + ' ' + r[2].join(' ')));
    T.chk('no row uses a form from outside the coast, and Emily says tú', !banned.length && !M.CARE.some(r => /\busted\b/i.test(r[0])), banned.map(r => r[0]));
    T.chk('rows 2, 7 and 13 are the "where" questions', M.PLACE_ROWS.join() === '1,6,12' && JSON.stringify(Object.keys(await T.J('HZcv07.where')).map(Number)) === '[1,6,12]');

    /* ---- daily care: a list question, as the page stands today (the lines have no recording yet) ---- */
    await careAt('dog', dayFor(0));
    const q0 = await question();
    const page0 = await T.J(`(()=>{const h=document.querySelector('#hzr');return {who:(h.querySelector('.casa-speaker')||{}).textContent,h2:h.querySelector('h2').textContent,answers:[...h.querySelectorAll('.shop-care-answers button')].map(b=>({t:b.textContent,en:!!b.querySelector('small,[lang=en]')})),hint:!!h.querySelector('[data-hzr="hint"]'),listen:!!h.querySelector('[data-hzr="listen"]'),english:h.querySelectorAll('[data-hzr="english"]').length,en:!!h.querySelector('.shop-detail-copy>.shop-en')}})()`);
    T.chk('Emily asks the question: her name stands over the sentence', q0.id === 0 && page0.who === 'Emily' && page0.h2 === M.CARE[0][0], page0);
    T.chk('there is one English control, the Y button of the bar, and no second hint button', page0.english === 1 && !page0.hint, page0);
    await sleep(1500);
    T.chk('a line with no recording is shown as text: no clip plays and the bar offers no Listen', !page0.listen && !(await T.J('__plays.length')) && !(await T.J('HZcv.voiced(' + JSON.stringify(M.CARE[0][0]) + ')')), await T.J('__plays.slice()'));

    /* stand-ins from here on: every care line plays an older clip of Emily */
    const stood = await T.J(`(()=>{const e=HZvm88[${JSON.stringify(OLD_CLIP)}];if(!e)return 0;let n=0;for(const t of ${JSON.stringify(M.CARE.map(r => r[0]).concat([ALMOST, GOOD]))}){if(!HZvm88[t]){HZvm88[t]=e.slice();n++}}return n})()`);
    const voiced = stood === 20;
    if (!voiced) T.note('this page has no older clip of Emily to stand in, so the checks that listen are skipped');
    if (voiced) {
      await careAt('dog', dayFor(5));
      await T.ev('__plays.length=0;1');
      await sleep(2200);
      const p1 = await T.J('__plays.length'), listen = await T.J(`!!document.querySelector('#hzr [data-hzr="listen"]')`);
      await T.tap(LB); await sleep(900);
      const p2 = await T.J('__plays.length');
      T.chk('with a clip standing in for the line, the question plays once when it opens and the bar offers Listen', p1 === 1 && listen, { p1, listen });
      T.chk('LB says it again', p2 === 2, { p1, p2 });
      await T.ev('HZvoz.stop();1');
    }

    /* one wrong, then right */
    await careAt('dog', dayFor(0));
    const cashA = await T.J('st.cash');
    await sleep(voiced ? 2300 : 300); await T.ev('HZvoz.stop();__plays.length=0;__pops.length=0;1');
    await pick(1);
    const miss = await T.J(`(()=>{const h=document.querySelector('#hzr'),b=h.querySelector('[data-hzr="answer-1"]');return {off:b.disabled,notice:(h.querySelector('.shop-notice')||{}).textContent,focus:(h.querySelector('.hzr-focus')||{dataset:{}}).dataset.hzr,cv:st.cv&&st.cv.c7}})()`), cm = await care();
    T.chk('a wrong answer greys out and cannot be picked again', miss.off === true && cm.index === 0 && cm.wrong === 1 && miss.focus !== 'answer-1', [miss, cm]);
    T.chk('the notice is Emily\'s «' + ALMOST + '»', miss.notice === ALMOST, miss.notice);
    T.chk('a miss costs nothing: the money is what it was', (await T.J('st.cash')) === cashA);
    if (voiced) { await sleep(700); T.chk('after a miss Emily speaks at once (stand-in clips)', (await T.J('__plays.length')) === 1, await T.J('__plays.slice()')); await T.ev('HZv184w.chain([]);HZvoz.stop();1') }
    await T.ev('__pops.length=0;1');
    await pick(0, 110);
    const hop = await T.J(`({pops:__pops.slice(),moving:(document.querySelector('#hzr .shop-care .shop-media canvas')||{getAnimations:()=>[]}).getAnimations().length,notice:(document.querySelector('#hzr .shop-notice')||{}).textContent})`), c1 = await care();
    await sleep(350);
    T.chk('a right answer moves on, a heart pops over the animal and it hops', c1.index === 1 && c1.clean === 0 && hop.pops.includes('♥') && hop.moving > 0 && hop.notice === GOOD, [c1, hop]);
    await T.shot('cv07_care_row');

    /* Y: English of the sentence, counted as helped */
    await T.tap(Y); await sleep(450);
    const helped = await T.J(`(()=>{const h=document.querySelector('#hzr');return {en:(h.querySelector('.shop-detail-copy>.shop-en')||{}).textContent,answers:[...h.querySelectorAll('.shop-care-answers button')].filter(b=>b.querySelector('small,[lang=en]')).length,hint:!!h.querySelector('[data-hzr="hint"]')}})()`), c2 = await care(), q1 = await question();
    T.chk('Y shows the English of Emily\'s sentence and the answer counts as helped', helped.en === q1.translation && c2.hint === true, [helped, c2]);
    T.chk('the answers stay in Spanish only, and there is still no second English button', helped.answers === 0 && !helped.hint, helped);
    await answer(0);
    const c3 = await care();
    T.chk('a helped right answer moves on without the clean bonus', c3.index === 2 && c3.clean === 0, c3);
    T.chk('the next sentence is helped too while the English stays on', c3.hint === true);
    await T.tap(Y); await sleep(450);
    T.chk('Y again hides the English', !(await T.J('!!document.querySelector("#hzr .shop-detail-copy>.shop-en")')) && !(await T.J('HZCasa.debug&&st.casa.help')));
    await answer(0); await sleep(300);
    const end1 = await T.J('({cash:st.cash,text:document.querySelector("#hzr").innerText})'), c4 = await care();
    T.chk('a day with a miss and two helped answers pays the base 6', c4.index === 3 && end1.cash - cashA === 6 && /6 pesos ganados/.test(end1.text), { paid: end1.cash - cashA, c4 });
    T.chk('the day\'s result says what care gives: one and a half times until tomorrow', /Bien cuidado hoy: te ayuda una vez y media hasta mañana\./.test(end1.text), end1.text.slice(0, 300));
    errors('after a day of care');

    /* a clean day: 6 + 2 + 2 + 2 */
    await careAt('dog', dayFor(2));
    const cashB = await T.J('st.cash');
    for (let i = 0; i < 3; i++) await answer(0);
    const c5 = await care();
    T.chk('three clean first tries pay 12, the most a day gives', c5.index === 3 && c5.clean === 3 && (await T.J('st.cash')) - cashB === 12, [c5, (await T.J('st.cash')) - cashB]);
    /* two clean, one miss: 6 + 2 + 2 */
    await careAt('dog', dayFor(3));
    const cashC = await T.J('st.cash');
    await answer(0); await answer(2); await answer(0); await answer(0);
    T.chk('two clean first tries and one miss pay 10', (await T.J('st.cash')) - cashC === 10 && (await care()).clean === 2, [await care(), (await T.J('st.cash')) - cashC]);

    /* ---- the three "where" questions ---- */
    for (const row of M.PLACE_ROWS) {
      await careAt('dog', dayFor(row));
      const q = await question();
      const sc = await T.J(`(()=>{const r=document.querySelector('#hzr .spots07'),p=r&&r.querySelector('.pet07');if(!r)return null;let ink=0;try{const d=p.getContext('2d').getImageData(0,0,p.width,p.height).data;for(let i=3;i<d.length;i+=4)if(d[i]>40)ink++}catch(e){}
        return {page:HZcv.keys.page(),at:r.dataset.at,tiles:[...r.querySelectorAll('.spot07')].map(e=>({slot:e.dataset.slot,svg:e.querySelectorAll('.pic07 svg').length,t:e.textContent.trim()})),ink,media:!!document.querySelector('#hzr .shop-care>.shop-media')&&document.querySelector('#hzr .shop-care>.shop-media').getClientRects().length}})()`);
      T.chk('row ' + (row + 1) + ' «' + q.prompt + '» draws its three places with the answers under them and the animal at the start', !!sc && q.id === row && sc.page === 'care' && sc.at === '-1' && sc.tiles.length === 3 && sc.tiles.every((t, i) => t.svg === 1 && t.t === q.options[i].es) && sc.ink > 300, sc);
      await T.tap(A); await sleep(350);
      T.chk('row ' + (row + 1) + ': A before the animal has gone anywhere answers nothing', (await care()).index === 0 && (await care()).wrong === 0);
      const moved = [];
      for (const [x, y, slot] of [[-1, 0, 0], [0, -1, 1], [1, 0, 2]]) {
        await T.stick(x, y); await sleep(480);
        moved.push(await T.J(`(()=>{const r=document.querySelector('#hzr .spots07'),p=r.querySelector('.pet07').getBoundingClientRect(),t=r.querySelector('.spot07[data-slot="${slot}"]').getBoundingClientRect(),cx=p.left+p.width/2,cy=p.top+p.height/2;return r.dataset.at==='${slot}'&&cx>t.left&&cx<t.right&&cy>t.top&&cy<t.bottom&&r.querySelector('.spot07[data-slot="${slot}"]').classList.contains('at07')})()`));
        await T.idle();
      }
      T.chk('row ' + (row + 1) + ': a tilt left, up or right trots the animal onto that place, and it stays there when the stick is let go', moved.every(Boolean) && (await T.J('HZcv07.state().spot')) === 2, moved);
      await T.stick(0, 1); await sleep(450); await T.idle();
      T.chk('row ' + (row + 1) + ': a tilt down walks it back to the start', (await T.J('document.querySelector("#hzr .spots07").dataset.at')) === '-1');
      if (row === 1) await T.shot('cv07_care_place');
      const w = await send(1);
      const cw = await care(), off = await T.J(`document.querySelector('#hzr [data-hzr="answer-1"]').disabled`);
      T.chk('row ' + (row + 1) + ': A where the animal stands is the answer; a wrong place greys out and the animal is back at the start', w.at === w.slot && cw.index === 0 && cw.wrong === 1 && off && (await T.J('document.querySelector("#hzr .spots07").dataset.at')) === '-1', [w, cw, off]);
      await T.stick([-1, 0, 1][w.slot], w.slot === 1 ? -1 : 0); await sleep(400); await T.idle();
      T.chk('row ' + (row + 1) + ': the animal will not go to a place that is greyed out', (await T.J('HZcv07.state().spot')) === -1);
      await T.ev('__pops.length=0;1');
      const r = await send(0);
      T.chk('row ' + (row + 1) + ': the right place moves on and the heart pops', r.at === r.slot && (await care()).index === 1 && (await T.J('__pops.slice()')).includes('♥'), [r, await care()]);
    }
    await T.shot('cv07_care_next');
    errors('after the place questions');

    /* ---- care matters ---- */
    const table = await T.J(`(()=>{const c=HZShopCore,out=[];const mk=(pet,lv,done,day,extra,elv)=>{const s={cash:0,vida:{day},comercio:{owned:["trail","hoodie",pet].concat(extra||[]),pet,levels:{[pet]:lv},care:done?{day:done,pet,index:3,clean:0,wrong:0,hint:false}:null}};if(extra)for(const x of extra)s.comercio.levels[x]=elv||1;return s};
      for(const pet of ${JSON.stringify(ANIMALS)}){const x=c.CAT[pet];for(const lv of [1,2,3]){out.push({pet,lv,key:x.effect,amount:x.amount,plain:c.bonus(mk(pet,lv,0,5),x.effect),cared:c.bonus(mk(pet,lv,5,5),x.effect),next:c.bonus(mk(pet,lv,5,6),x.effect)})}}
      return {rows:out,mix:[c.bonus(mk("cat",1,0,5,["pack"]),"tip"),c.bonus(mk("cat",1,5,5,["pack"]),"tip")],fast:c.bonus(mk("rabbit",3,5,5,["compass"],3),"speed"),home:(()=>{const s=mk("cat",2,5,5);s.comercio.pet=null;return c.bonus(s,"tip")})()}})()`);
    const want = r => r.key === 'speed' ? Math.ceil(Math.round(r.plain * 1500) / 10) / 100 : r.key === 'calm' ? Math.min(3, Math.ceil(r.plain * 1.5)) : Math.ceil(r.plain * 1.5);
    const offBy = table.rows.filter(r => Math.abs(r.cared - want(r)) > 1e-9 || Math.abs(r.next - r.plain) > 1e-9 || !(r.cared > r.plain || r.key === 'calm'));
    T.chk('for each of the six animals at each level, care done today gives one and a half times its bonus, rounded up, and tomorrow it is back to normal', table.rows.length === 18 && !offBy.length, offBy);
    const cat = table.rows.find(r => r.pet === 'cat' && r.lv === 1);
    T.chk('HZShopCore.bonus(st,"tip") with the cat: 1 without care, 2 with it', cat.plain === 1 && cat.cared === 2, cat);
    T.chk('gear is not touched: cat and backpack give 2, and 3 with care (the backpack still 1)', table.mix.join() === '2,3', table.mix);
    T.chk('the step-time bonus keeps its cap of 0.35 (rabbit and compass at level 3), and an animal left at home gives nothing', table.fast === .35 && table.home === 0, table);

    /* on the real save: the cat, played with the pad */
    await careAt('cat', dayFor(4));
    const tipBefore = await T.J('HZShopCore.bonus(st,"tip")');
    for (let i = 0; i < 3; i++) await answer(0);
    const tipAfter = await T.J('HZShopCore.bonus(st,"tip")');
    await T.tap(A); await sleep(600);
    await T.ev(click('item-cat')); await sleep(600);
    const cardNow = await T.J('document.querySelector("#hzr").innerText');
    await T.shot('cv07_card');
    T.chk('played on the save: the cat\'s tip bonus goes from ' + tipBefore + ' to ' + tipAfter + ' when its care is done', tipBefore === 1 && tipAfter === 2, [tipBefore, tipAfter]);
    T.chk('the animal\'s card says so', /Bien cuidado hoy: te ayuda una vez y media hasta mañana\./.test(cardNow), cardNow.slice(0, 260));
    await T.ev('toWorld();st.vida.activity=null;1');
    await openCafe();
    for (const k of await order()) { await aim(k); await T.tap(A); await sleep(170) }
    await T.tap(RB); await sleep(300);
    T.chk('and the café pays it: a right tray is 8 + 2', ((await cafe()).last || {}).tip === 10, (await cafe()).last);
    await T.idle(); await T.ev(`toWorld();st.vida.activity=null;st.vida.day=${dayFor(4) + 1};1`);
    const tipNext = await T.J('HZShopCore.bonus(st,"tip")');
    await T.open('HZCasa.openShop();' + click('tab-pets') + ';' + click('item-cat'));
    T.chk('the next day the bonus is 1 again and the card no longer says it', tipNext === 1 && !/Bien cuidado hoy/.test(await T.J('document.querySelector("#hzr").innerText')), tipNext);

    /* the shop core's own guards, on this page */
    await careAt('cat', dayFor(7));
    const guard = await T.J(`(()=>{const c=HZShopCore,s=c.state(st),money=st.cash,before=JSON.stringify(s.care);
      const stale=c.careAction(st,"answer",0,s.revision-1,()=>true),snap=c.careAction(st,"answer",0,s.revision,()=>false);
      return {stale:stale.reason,save:snap.reason,same:JSON.stringify(c.state(st).care)===before&&st.cash===money,rev:c.state(st).revision===s.revision,frozen:Object.isFrozen(c)}})()`);
    T.chk('the shop core still refuses a stale answer and rolls back one that could not be saved', guard.stale === 'stale' && guard.save === 'save' && guard.same && guard.frozen, guard);
    await T.ev('toWorld();1');

    /* ---- three text sizes ---- */
    const bad = [];
    const look = async (name, ts) => {
      await sleep(350);
      const l = await T.J(LOOK), f = await T.fit();
      if (l.none || l.raw < 12 || l.glass < 15 - .05 || l.cut.length || l.over.length || l.rows > 1 || l.under > 0 || l.bars !== 1 || f.w > 1281 || f.h > 801 || f.scrollers.length || f.off.length) bad.push([name, ts, l, f]);
      if (ts === 2) await T.shot('cv07_ts2_' + name);
    };
    let looks = 0;
    for (const ts of [0, 1, 2]) {
      await size(ts); await sleep(400);
      await T.ev('toWorld();st.vida.activity=null;1');
      await openCafe();
      await T.tap(Y); await sleep(300); await T.tap(X); await sleep(300);
      await aim('tinto'); await sleep(150);
      await look('ring', ts); looks++;
      for (let i = 0; i < 6; i++) { await T.tap(A); await sleep(150) }
      await look('full tray', ts); looks++;
      await T.idle(); await T.tap(RB); await sleep(450);
      await look('served', ts); looks++;
      await T.tap(Y); await sleep(250);
      await T.ev('toWorld();st.vida.activity=null;1');
      await careAt('dog', dayFor(1));
      await T.tap(Y); await sleep(450);
      await send(1);
      await look('where', ts); looks++;
      await send(0); await send(0);
      await pick(1);
      await look('list', ts); looks++;
      await pick(0); await sleep(300);
      await look('result', ts); looks++;
      await T.tap(Y); await sleep(300);
      await T.tap(A); await sleep(500); await T.ev(click('item-dog')); await sleep(500);
      await look('card', ts); looks++;
    }
    await size(0); await sleep(300);
    T.chk('at the three text sizes the ring, a full tray, a served tray, a "where" question, a list question, the result and the card fit 1280x800: nothing scrolls, is cut or overlaps, one hint bar on one row, text 15 px or more on the glass (' + looks + ' looks)', looks === 21 && !bad.length, bad.slice(0, 3));
    errors('after the text sizes');

    /* ---- saves ---- */
    await T.ev('toWorld();st.vida.activity=null;1');
    await openCafe();
    await aim('tinto'); await T.tap(A); await sleep(200); await T.idle();
    await careAtKeep();
    async function careAtKeep() {
      await T.ev(`(()=>{toWorld();st.vida.day=${dayFor(0) + 18};const c=HZShopCore;c.state(st);st.comercio.care=null;if(st.cv)delete st.cv.c7;c.careAction(st,"start",null,c.state(st).revision,()=>true);c.careAction(st,"answer",2,c.state(st).revision,()=>true);save()})();1`);
    }
    const mine = await T.saved();
    await T.load(T.page, { [KEY]: mine }); await sleep(1500);
    await T.ready(); await T.ev(WATCH);
    const back = await T.J('({cafe:st.vida.activity&&st.vida.activity.kind,tray:st.vida.activity&&st.vida.activity.tray,care:HZShopCore.state(st).care})');
    T.chk('a reload keeps a café order with its tray and a care day in the middle', back.cafe === 'cafe' && back.tray.join() === 'tinto' && back.care && back.care.index === 0 && back.care.wrong === 1, back);
    errors('after a reload');

    /* a save from the previous release, in the middle of its own care day */
    await T.load(BASE, {}); await T.toMap();
    await T.ev(`(()=>{st.cash=500;st.vida.day=3;const c=HZShopCore;c.perform(st,"buy","dog",c.state(st).revision,()=>true);c.careAction(st,"start",null,c.state(st).revision,()=>true);c.careAction(st,"answer",0,c.state(st).revision,()=>true);save()})();1`);
    const old = await T.saved(), oldKeys = Object.keys(JSON.parse(old)).length, oldCare = JSON.parse(old).comercio.care;
    await T.load(T.page, { [KEY]: old }); await sleep(1500); await T.ready(); await T.ev(WATCH);
    const here = await T.J('({care:HZShopCore.state(st).care,cash:st.cash,keys:Object.keys(st).length})');
    T.chk('a save made in the previous release, one answer into its care day, opens here on the second question with its money', oldCare.index === 1 && here.care && here.care.index === 1 && here.care.pet === 'dog' && here.cash === JSON.parse(old).cash, [oldCare, here]);
    await T.open('HZCasa.openShop();' + click('tab-pets') + ';' + click('care'));
    T.chk('and its care page asks the new second question', (await T.J('document.querySelector("#hzr h2").textContent')) === (await question()).prompt && (await question()).id === (3 * 7 + 5) % 18);
    await answer(0); await answer(0);
    T.chk('and finishes the day there', (await care()).index === 3);
    T.note('top-level keys: ' + oldKeys + ' in the old save, ' + (await T.J('Object.keys(st).length')) + ' here');
    await T.ev('toWorld();1');
    errors('on a save from the previous release');

    /* ---- the two small pages ---- */
    if (!process.env.QUICK) {
      const { build } = require('./chain.js');
      const small = async (ids, file, fn) => {
        const out = path.join(ROOT, 'out', file);
        build({ ids, out, quiet: true });
        try { await T.load(out, {}); await T.toMap(); await T.ev(WATCH); await fn() } finally { try { fs.unlinkSync(out) } catch (_) {} }
      };
      await small(['cv00', 'cv07'], 'cv07_alone.html', async () => {
        await T.open('cafe');
        const plain = await T.J(`({ring:!!document.querySelector('#hzr .ring07'),items:document.querySelectorAll('#hzr .vida-items [data-hzr^="item-"]').length,cols:getComputedStyle(document.querySelector('#hzr .vida-items')).display,page:HZcv.keys.page()})`);
        T.chk('alone with the foundation, the café keeps its six buttons in their grid', !plain.ring && plain.items === 6 && plain.cols === 'grid' && plain.page === '', plain);
        await T.ev(click('item-tinto') + ';' + click('item-arepa')); await sleep(200); await T.ev(click('serve')); await sleep(300);
        T.chk('alone: an order is still served the old way and pays 8', ((await cafe()).last || {}).tip === 8, await cafe());
        await T.ev('toWorld();st.vida.activity=null;1');
        await careAt('dog', dayFor(1));
        const sc = await T.J(`({who:(document.querySelector('#hzr .casa-speaker')||{}).textContent,tiles:document.querySelectorAll('#hzr .spots07 .spot07 svg').length,page:HZcv.keys.page()})`);
        T.chk('alone: care is asked by Emily and a "where" question draws its places', sc.who === 'Emily' && sc.tiles === 3 && sc.page === '', sc);
        const slot = await T.J('HZShopCore.careQuestion(st).options.findIndex(o=>o.id===0)');
        const there = await walk(0, [RIGHT, LEFT, DOWN, UP]);
        const at = await T.J('document.querySelector("#hzr .spots07").dataset.at');
        await T.tap(A); await sleep(450);
        T.chk('alone: the focus walks to a place, the animal follows it, and A answers', there && +at === slot && (await care()).index === 1, { there, at, slot, care: await care() });
        for (let i = 0; i < 2; i++) { await walk(0, [DOWN, RIGHT, LEFT, UP]); await T.tap(A); await sleep(450) }
        T.chk('alone: the day is finished and the animal helps more', (await care()).index === 3 && (await T.J('HZShopCore.bonus(st,"hp")')) === 3, [await care(), await T.J('HZShopCore.bonus(st,"hp")')]);
        errors('on the page with the foundation and this build only');
        await T.fits('alone: the result');
      });
      await small(['cv00', 'cv01', 'cv02', 'cv07'], 'cv07_hands.html', async () => {
        await T.open('cafe');
        const want = await order();
        for (const k of want) { await aim(k); await T.tap(A); await sleep(180) }
        const tray = (await cafe()).tray.join();
        await T.tap(RB); await sleep(300);
        T.chk('with the stick and button builds only, the ring is live: stick, A and RB serve a right tray', tray === want.join() && ((await cafe()).last || {}).ok === true && (await T.J('!!document.querySelector("#hzr .ring07")')), [tray, await cafe()]);
        await T.idle(); await T.ev('toWorld();st.vida.activity=null;1');
        await careAt('dog', dayFor(1));
        const r = await send(0);
        T.chk('and a "where" question is answered with the stick', r.at === r.slot && (await care()).index === 1, [r, await care()]);
        errors('on the page with the stick and button builds only');
        await T.fits('stick and buttons only: the care page');
      });
      await T.load(T.page, { [KEY]: mine }); await sleep(1200); await T.ready();
    }
  } catch (e) { T.fail(e) }
  await T.finish({ text: '#world' });
})();
