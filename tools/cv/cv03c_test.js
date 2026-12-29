/* cv03c on the real page.
   node tools/cv/cv03c_test.js [page] [port]      SHOTS=folder for pictures
   The daily path is played with the pad on a new game. A state that takes a day of play to reach (the day report, a
   report with eight misses, later days, the larger text sizes on every page) is put on screen by script and the
   check says so. What is judged is always measured on the page as drawn. Text is measured where it is drawn, and
   that includes words a style writes (the caption under a picture). */
const fs = require('fs'), path = require('path');
const { start, sleep, ROOT } = require('./t.js');
const chain = require('./chain.js');
const A = 0, B = 1, X = 2, Y = 3, RB = 5, LT = 6, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const CP = 'HZp122_campana_test';

/* the campaign page as drawn: boxes are [left, top, right, bottom] in screen pixels */
const PAGE = `(()=>{const de=document.documentElement,v=document.getElementById('view'),r=v.querySelector(':scope>#cpRoot,:scope>#call164b'),bar=document.getElementById('hzcv03cBar'),top=document.getElementById('hzTop');
const box=e=>{if(!e||!e.getClientRects().length)return null;const b=e.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom].map(x=>Math.round(x*10)/10)};
let min=999,where='',svg=999;for(const root of [v,bar]){if(!root)continue;const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
while(n=tw.nextNode()){if(!n.nodeValue.trim())continue;const e=n.parentElement;if(!e||!e.getClientRects().length)continue;const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity===0)continue;
const q=e.getBoundingClientRect();if(q.width<2||q.height<2)continue;if(e instanceof SVGElement){svg=Math.min(svg,q.height);continue}
const f=parseFloat(c.fontSize);if(f<1)continue;if(f<min){min=f;where=(e.className||e.tagName)+': '+n.nodeValue.trim().slice(0,24)}}
for(const e of root.querySelectorAll('*')){if(e instanceof SVGElement||!e.getClientRects().length)continue;for(const p of ['::before','::after']){const c=getComputedStyle(e,p),t=c.content;if(!t||t==='none'||t==='normal'||!/\\p{L}{2}/u.test(t))continue;
const f=parseFloat(c.fontSize);if(f>=1&&f<min){min=f;where=(e.className||e.tagName)+p+': '+t.slice(0,24)}}}}
const pg=r&&r.querySelector('.hz157bar'),lbl=pg&&pg.getClientRects().length?pg.querySelector('.hz157l b').textContent:'';
return {doc:[de.scrollWidth,de.scrollHeight],title:box(r&&r.firstElementChild),root:box(r),bar:box(bar),min:min===999?0:min,where,svg:svg===999?null:Math.round(svg*10)/10,
data:r?[r.dataset.scr,r.dataset.step,r.dataset.ph].join('/'):'',tiers:r?(r.className.match(/c\\d169d/g)||[]).length:-1,pager:lbl,shoulder:!!pg&&!pg.classList.contains('hz157ns'),
hints:bar?[...bar.querySelectorAll('kbd')].map(k=>k.textContent):[],top:!!top&&!!top.getClientRects().length,chips:[...document.querySelectorAll('.hz-chips .hz-chip')].filter(e=>e.getClientRects().length).length,
on:document.body.classList.contains('cp124on'),hzr:!!document.getElementById('hzr'),h1:r&&r.querySelector('h1')?r.querySelector('h1').innerText.trim():''}})()`;

/* the cards of Frases nuevas and the answers of a check, as laid out; sizes in the page's own pixels (before the text zoom) */
const PARTS = `(()=>{const z=parseFloat(getComputedStyle(document.body).getPropertyValue('--hzcv-z'))||1,vis=s=>[...view.querySelectorAll(s)].filter(e=>e.getClientRects().length);
const cards=vis('.cpCard').map(e=>e.getBoundingClientRect()),opts=vis('.opt').map(e=>e.getBoundingClientRect()),f=s=>{const e=vis(s)[0];return e?parseFloat(getComputedStyle(e).fontSize):0};
return {cards:cards.length,firstRow:cards.filter(c=>Math.abs(c.top-cards[0].top)<2).length,opts:opts.length,optH:opts.map(o=>Math.round(o.height/z)),optW:opts.map(o=>Math.round(o.width)),stacked:opts.every((o,i)=>!i||(o.top>=opts[i-1].bottom&&Math.abs(o.left-opts[0].left)<8)),
es:{card:f('.cpCard .es'),opt:f('.opt .c108'),line:f('.q108')}}})()`;

/* the report's own buttons and what its fitting steps have left on it */
const REPORT = `(()=>{const r=view.querySelector('#cpRoot'),b=[...r.querySelectorAll(':scope>.win~.win>.btn')].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect());
return {btns:b.length,left:b.length?Math.round(b[0].left):0,width:b.length?Math.round(b[0].width):0,level:b.length<2||Math.abs(b[0].top-b[1].top)<2,fam:[...r.querySelectorAll('.cpMiss>.muted')].filter(e=>e.getClientRects().length).length,cls:[...r.classList].filter(c=>/169d|166c/.test(c)).sort().join(' ')}})()`;

(async () => {
  const T = await start('cv03c', 9533), C = T.C, K = T.KEY;
  const until = async (expr, ms) => { const t0 = Date.now(); do { if (await T.J(expr)) return Date.now() - t0; await sleep(80) } while (Date.now() - t0 < (ms || 5000)); return -1 };
  const errors = n => T.chk('no page errors ' + n, !C.exc.length, C.exc);
  const cp = js => T.ev(`(()=>{const H=${CP},P=H.CP;${js};return 1})()`);
  const size = async ts => { await T.ev(`st.textSize=${ts};document.body.classList.toggle("ts1",${ts}===1);document.body.classList.toggle("ts2",${ts}===2);1`); await sleep(300) };
  const on = sel => `(a=>!!a&&a.matches(${JSON.stringify(sel)}))(document.activeElement)`;
  /* one press of a direction, then a wait until the focus has moved: on a busy machine the page can answer a press late */
  const move = async dir => { await T.ev('window.__ae=document.activeElement;1'); await T.tap(dir); await until('document.activeElement!==window.__ae', 700) };
  const padTo = async (pred, max, dir) => { for (let i = 0; i < (max || 16); i++) { if (await T.J(pred)) return true; await move(dir != null ? dir : i % 6 === 5 ? RIGHT : DOWN) } return !!(await T.J(pred)) };
  /* waits for the greeting or offer that the game opens by itself a few seconds after the map is free, and closes it */
  const greeted = async ms => {
    await T.ev('(()=>{if(window.__dn==null){window.__dn=0;const d0=dialog;dialog=function(){__dn++;return d0.apply(this,arguments)}}return 1})()');
    const came = await until('__dn>0||dlgOpen', ms || 6000);
    await sleep(400); await T.ready(); await sleep(500); await T.ready();
    await T.ev('try{if(st.nav)clearNav()}catch(e){};autoWalk=false;1');
    return came;
  };
  const question = () => T.J(`(()=>{const P=${CP}.CP,k=P.chk,q=k&&k.q[k.i],o=[...view.querySelectorAll(".opt")].filter(e=>e.getClientRects().length&&!e.disabled);return {scr:P.scr,step:P.step,ph:P.ph,ask:P.scr==="step"&&!!q&&k.got==null&&o.length>1,n:o.length,ans:q?q.ans:-1,rv:!!(q&&q.rv),en:!!P.showEn}})()`);
  const pick = async i => { await padTo(`(a=>!!a&&[...view.querySelectorAll(".opt")].filter(e=>e.getClientRects().length).indexOf(a)===${i})(document.activeElement)`, 8); await T.tap(A); await sleep(450) };
  const settle = () => sleep(1900);   /* the pager looks again up to 1.6 s after a redraw */

  /* one campaign page: it and its hint bar are the whole screen, nothing scrolls, nothing is cut, text is 15 px or more */
  const fills = async (name, opts) => {
    opts = opts || {};
    const m = await T.J(PAGE), f = await T.fit(), near = (a, b, d) => Math.abs(a - b) <= (d || 0.6);
    const whole = !!m.title && !!m.root && !!m.bar && near(m.title[0], 0) && near(m.title[1], 0) && near(m.title[2], 1280) && near(m.bar[0], 0) && near(m.bar[2], 1280) && near(m.bar[3], 800)
      && m.root[3] <= m.bar[1] + 0.6 && m.root[3] >= m.bar[1] - 3;
    T.chk(name + ': title strip at 0,0, hint bar ending at 800, the page filling what is between, 1280 wide', whole && !m.hzr, m);
    T.chk(name + ': fits 1280x800, nothing scrolls, no button off the screen', f.w <= 1281 && f.h <= 801 && !f.scrollers.length && !f.off.length, f);
    T.chk(name + ': smallest text ' + m.min + ' px, at least 15', m.min >= 15, { px: m.min, where: m.where });
    T.chk(name + ': the old top strip and the floating button chips are off', !m.top && !m.chips && (m.on || opts.card === true), { top: m.top, chips: m.chips, on: m.on });
    if (opts.kind) T.chk(name + ': the page is named ' + opts.kind + ' for the style', m.data === opts.kind, m.data);
    if (opts.loose !== true) T.chk(name + ': drawn at full size, no tightening and no pager', m.tiers === 0 && !m.pager, { tiers: m.tiers, pager: m.pager });
    return m;
  };
  const cards = async name => {
    const p = await T.J(PARTS);
    T.chk(name + ': ' + p.cards + ' cards, four across, Spanish at 22 px', p.cards >= 4 && p.firstRow === 4 && p.es.card === 22, p);
  };
  const answers = async name => {
    const p = await T.J(PARTS);
    T.chk(name + ': three answers as wide rows one under the other, 56 px or taller, Spanish at 22 px', p.opts === 3 && p.stacked && p.optH.every(h => h >= 56) && p.optW.every(w => w >= 1000) && p.es.opt === 22, p);
  };

  /* the six daily pages put on screen by script; a wrong first answer makes the second chance come later in the same check */
  const show = async what => {
    await T.ready();
    await T.ev(`try{toWorld()}catch(e){};${CP}.open();1`); await sleep(250);
    if (what === 'day') return true;
    if (what === 'report') { await cp('P.scr="recap";H.render()'); return true }
    if (what === 'listo') { await cp('P.step="frases";P.nx="escucha";P.scr="between";H.render()'); return true }
    /* opening the step again while its check is under way comes back on the check a moment later, so the cards are
       asked for by name once that has happened */
    await cp('H.act("open","frases")'); await sleep(500);
    await cp('P.ph="cards";P.chk=null;H.render()'); await sleep(200);
    if (what === 'cards') return true;
    await cp('H.act("chk")'); await sleep(200);
    if (what === 'check') return true;
    let q = await question();
    await cp(`H.act("pick","${(q.ans + 1) % q.n}")`); await sleep(200);
    for (let i = 0; i < 30; i++) {
      q = await question();
      if (q.scr !== 'step' || q.ph === 'cards') return false;
      if (q.rv && q.ask) return true;
      await cp(q.ask ? `H.act("pick","${q.ans}")` : 'const b=view.querySelector("[data-cp=rate]");b?H.act("rate","2"):H.act("next")'); await sleep(150);
    }
    return false;
  };
  const KINDS = { day: 'home//', cards: 'step/frases/cards', check: 'step/frases/chk', second: 'step/frases/chk', listo: 'between//', report: 'recap//' };
  const sweep = async (label, ts) => {
    await size(ts);
    for (const what of ['day', 'cards', 'check', 'second', 'listo', 'report']) {
      const there = await show(what) && await T.J('mode==="screen"&&!dlgOpen'); await settle();
      const name = label + ', ' + what + ' (by script)';
      if (!T.chk(name + ' is on screen', there, await question())) continue;
      /* at the larger sizes the day page and the report may tighten or page; the phrase pages may not */
      await fills(name, { kind: KINDS[what], loose: ts > 0 && (what === 'day' || what === 'report') });
      if (what === 'cards') await cards(name);
      if (what === 'check' || what === 'second') await answers(name);
      if (what === 'second') T.chk(name + ' says it is another chance', await T.J('!!view.querySelector(".cpRv")&&view.querySelector(".cpRv").getClientRects().length>0'));
      if (ts === 2) await T.shot('cv03c_ts2_' + what);
    }
    await size(0);
  };

  let solo = '';
  try {
    /* ---- a new game: the prompt on the map, LT, and the daily path with the pad ---- */
    T.chk('a fresh save reaches the map', await T.fresh());
    T.chk('the build says it is in the page, and no campaign page is up', await T.J('HZcv.has("cv03c")&&!!window.HZcv03c&&!document.querySelector("#view>#cpRoot")'));
    T.chk('no hint bar on the map', await T.J('(b=>!b||!b.getClientRects().length)(document.getElementById("hzcv03cBar"))'));
    if (await T.J('!!window.HZcv04')) {
      T.chk('before the first job the map bar has no phrases prompt', await T.J('HZcv.bar("prompt")===""'), await T.J('HZcv.bar("prompt")'));
      await T.ev('HZVida.debug.S().step=2;updHud();1'); await sleep(300);
      const pr = await T.J('(e=>({t:HZcv.bar("prompt"),seen:!!e&&e.getClientRects().length>0,box:e?[e.getBoundingClientRect().right,e.getBoundingClientRect().bottom].map(Math.round):null}))(document.querySelector("#hzcvBar [data-slot=prompt]"))');
      T.chk('after the first job (story step set by script) the map bar shows «LT Frases de hoy», inside the screen', /LT.*Frases de hoy/.test(pr.t) && pr.seen && pr.box[0] <= 1280, pr);
      await T.shot('cv03c_prompt');
      /* Emily's offer of the phrases opens by itself now; it is let through before the pad is used */
      const offer = await greeted(7000);
      T.note('Emily\'s offer came after ' + offer + ' ms');
    } else T.note('this page has no cv04, so the map bar prompt is not part of it');

    await T.ev(`(()=>{window.__snd=0;const p0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){__snd++;return p0.apply(this,arguments)};const s0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){__snd++;return s0.apply(this,arguments)};return 1})()`);
    await T.ready(); await T.tap(LT);
    T.chk('LT on the map opens the day page', await until('mode==="screen"&&!!view.querySelector(":scope>#cpRoot[data-scr=home]")', 5000) >= 0, await T.state());
    await settle();
    let m = await fills('the day page', { kind: 'home//' });
    T.chk('the day page has a hint for X, because «te llevo» is on it, and none for Y', m.hints.includes('X') && !m.hints.includes('Y') && m.hints[0] === 'LS' && m.hints[m.hints.length - 1] === 'B', m.hints);
    const cap = await T.J('(e=>e?parseFloat(getComputedStyle(e,"::after").fontSize):0)([...view.querySelectorAll(".f76")].find(e=>e.getClientRects().length))');
    T.chk('the word under a picture is 15 px too', cap >= 15, cap);
    const cols = await T.J('[...new Set([...view.querySelectorAll("#cpRoot>.win")].filter(e=>e.getClientRects().length).map(e=>Math.round(e.getBoundingClientRect().left)))].length');
    T.chk('the day page is laid out in three columns', cols === 3, cols);
    T.chk('the pages keep their own keys: none is an #hzr screen and the shared key router has no page', await T.J('!document.getElementById("hzr")&&HZcv.keys.page()===""'));
    await T.shot('cv03c_day');

    T.chk('the pad reaches «Frases nuevas» on the day page', await padTo(on('[data-cp="open"][data-v="frases"]'), 10, UP), await T.J('document.activeElement.outerHTML.slice(0,120)'));
    await T.tap(A); await until(`${CP}.CP.ph==="cards"&&!!view.querySelector(".cpCard")`, 4000); await settle();
    await fills('Frases nuevas', { kind: 'step/frases/cards' }); await cards('Frases nuevas');
    T.chk('the pad reaches a card', await padTo(on('.cpCard'), 8, UP));
    const snd0 = await T.J('__snd'); await T.tap(A); await sleep(700);
    T.chk('A on the focused card plays it and stays on the cards', await T.J('__snd') > snd0 && await T.J(`${CP}.CP.ph==="cards"`), [snd0, await T.J('__snd')]);
    await T.shot('cv03c_cards');

    /* B at each step of the way in, and two quick presses where one is meant */
    let q;
    const home = '!!view.querySelector(":scope>#cpRoot[data-scr=home]")', frases = on('[data-cp="open"][data-v="frases"]');
    await T.tap(B);
    T.chk('B on the cards goes back to the day page', await until(home, 3000) >= 0, await T.J(PAGE));
    await settle(); await fills('the day page after B on the cards', { kind: 'home//' });
    await padTo(frases, 10, UP); await T.tap(A); await until(`${CP}.CP.ph==="cards"&&!!view.querySelector(".cpCard")`, 4000);
    T.chk('the pad reaches the check button', await padTo(on('[data-cp="chk"]'), 12));
    await T.ev('__press(0,40).then(()=>__press(0,40))'); await until(`${CP}.CP.ph==="chk"&&view.querySelectorAll(".opt").length>1`, 4000); await sleep(700);
    q = await question();
    T.chk('two quick presses of A on the check button open the check and answer nothing', q.ph === 'chk' && q.ask && await T.J(`${CP}.CP.chk.i===0&&${CP}.CP.chk.got==null`), q);
    await T.tap(B);
    T.chk('B on the check goes back to the day page', await until(home, 3000) >= 0, await T.J(PAGE));
    await padTo(frases, 10, UP); await T.tap(A); await until(`${CP}.CP.scr==="step"&&${CP}.CP.step==="frases"`, 4000); await sleep(500);
    if ((await question()).ph === 'cards') { await padTo(on('[data-cp="chk"]'), 12); await T.tap(A) }
    await until(`${CP}.CP.ph==="chk"&&view.querySelectorAll(".opt").length>1`, 4000); await settle();
    m = await fills('the check', { kind: 'step/frases/chk' }); await answers('the check');
    q = await question();
    if (m.hints.includes('Y')) {
      await T.tap(Y); await sleep(400);
      const en = (await question()).en;
      await T.tap(Y); await sleep(400);
      T.chk('the bar says Y on the check, and Y shows the English and hides it again', en && !(await question()).en, en);
    } else T.chk('a check with no English button has no Y hint', await T.J('!view.querySelector("[data-pady]")'), m.hints);
    await T.shot('cv03c_check');

    /* a wrong answer on purpose, then right answers to the end of both batches */
    q = await question(); await pick((q.ans + 1) % q.n); await settle();
    T.chk('a wrong answer shows the right one and nothing is asked', !(await question()).ask && await T.J('!!view.querySelector("[data-cp=next],[data-cp=rate]")'), await question());
    await fills('after a wrong answer', { kind: 'step/frases/chk' });
    let second = false, listo = false, batch2 = false;
    for (let i = 0; i < 60 && !listo; i++) {
      q = await question();
      if (q.scr === 'between') { listo = true; break }
      if (q.scr !== 'step') break;
      if (q.ph === 'cards') {
        if (!batch2) {
          /* the game is closed and opened again here, with the first batch done and the second not begun */
          batch2 = true;
          errors('before the reload');
          const kept = await T.saved();
          await T.load(T.page, { [K]: kept }); await sleep(2600); await T.ready();
          await greeted(5000);
          await T.tap(LT);
          T.chk('after a reload in the middle LT opens the day page again', await until('mode==="screen"&&' + home, 5000) >= 0, await T.state());
          await settle(); await fills('the day page after the reload', { kind: 'home//' });
          await padTo(frases, 10, UP); await T.tap(A); await until(`${CP}.CP.ph==="cards"&&!!view.querySelector(".cpCard")`, 4000); await settle();
          if (await T.J('!!window.HZcv04')) T.chk('and Frases nuevas opens on the second batch, where it was left', await T.J(`${CP}.CP.bi`) === 1, await T.J(`${CP}.CP.bi`));
          await fills('Frases nuevas after the reload', { kind: 'step/frases/cards' });
          /* the second batch is the shorter one: its cards keep the four-across grid and leave the rest of the row empty */
          const p2 = await T.J(PARTS), w2 = await T.J('Math.round(view.querySelector(".cpCard").getBoundingClientRect().width)');
          T.chk('Frases nuevas after the reload: ' + p2.cards + ' cards in one row, each a quarter of it wide, Spanish at 22 px', p2.cards >= 2 && p2.firstRow === Math.min(4, p2.cards) && w2 >= 280 && w2 <= 300 && p2.es.card === 22, { p2, w2 });
        }
        await padTo(on('[data-cp="chk"]'), 12); await T.tap(A); await sleep(450); continue;
      }
      if (q.ask && q.rv && !second) {
        second = true; await settle();
        await fills('the second chance', { kind: 'step/frases/chk' }); await answers('the second chance');
        T.chk('the second chance says so', await T.J('(e=>!!e&&e.getClientRects().length>0)(view.querySelector(".cpRv"))'));
        await T.shot('cv03c_second');
      }
      if (q.ask) await pick(q.ans); else { await T.tap(A); await sleep(450) }
    }
    T.chk('the wrong answer came back as a second chance, and the pad played both batches to «¡Listo!»', second && batch2 && listo, { second, batch2, listo, q: await question() });
    await settle();
    m = await fills('«¡Listo!»', { kind: 'between//' });
    T.chk('«¡Listo!» names the step that is done', /Listo/.test(m.h1) && await T.J('/Frases nuevas/.test(view.innerText)'), m.h1);
    await T.shot('cv03c_listo');
    await T.tap(B);
    T.chk('B on «¡Listo!» goes back to the day page', await until('!!view.querySelector(":scope>#cpRoot[data-scr=home]")', 3000) >= 0, await T.J(PAGE));
    await settle();
    T.chk('the day page shows Frases nuevas as done', await T.J('!!view.querySelector(".cpStep.done")'));

    /* X is in the bar: it does what the gold button does */
    m = await T.J(PAGE);
    const go = await T.J('(b=>b&&b.getClientRects().length?b.dataset.v:"")(view.querySelector("[data-cp=go]"))');
    if (T.chk('the day page still offers the next step on X', !!go && m.hints.includes('X'), { go, hints: m.hints })) {
      await T.tap(X); await sleep(900);
      const s = await T.J(`({mode,nav:st.nav&&st.nav.cp124,step:${CP}.CP.step,scr:${CP}.CP.scr,card:!!view.querySelector(":scope>#call164b")})`);
      T.chk('X takes you to that step: a route to it on the map, the step itself, or the card of who is calling', (s.mode === 'world' && s.nav === go) || (s.mode === 'screen' && (s.card || (s.scr === 'step' && s.step === go))), s);
      if (s.card) {
        /* the family calls for this step: the card that says so is part of the daily path */
        await settle(); await fills('the «te llaman» card', { card: true });
        await T.shot('cv03c_call');
        await T.tap(A);
        T.chk('A on the card answers the call and opens the step', await until(`!!view.querySelector(":scope>#cpRoot[data-scr=step]")&&${CP}.CP.step===${JSON.stringify(go)}`, 4000) >= 0, await T.J(PAGE));
        await settle(); await fills('the step after the call', { kind: 'step/' + go + '/' + await T.J(`${CP}.CP.ph||""`) });
      }
    }
    await T.ev('try{toWorld()}catch(e){};try{if(st.nav)clearNav()}catch(e){};autoWalk=false;1'); await sleep(300); await T.ready();
    if (await T.J('!!window.HZcv04')) { await T.ev('updHud();1'); T.chk('with the phrases done the map bar prompt is gone', await T.J('HZcv.bar("prompt")===""'), await T.J('HZcv.bar("prompt")')) }

    /* ---- leaving ---- */
    await T.tap(LT); await until('mode==="screen"&&!!view.querySelector(":scope>#cpRoot[data-scr=home]")', 5000); await sleep(400);
    await T.tap(B);
    T.chk('B on the day page returns to the map', await until('mode==="world"', 3000) >= 0, await T.state());
    await sleep(300);
    const left = await T.J('({on:document.body.classList.contains("cp124on"),bar:(b=>!!b&&b.getClientRects().length>0)(document.getElementById("hzcv03cBar")),pad:getComputedStyle(view.parentNode).paddingBottom,cv:(c=>[Math.round(c.width),Math.round(c.height)])(document.getElementById("cv").getBoundingClientRect())})');
    T.chk('on the map the class cp124on is gone, the hint bar is hidden and the bottom of the screen is free again', !left.on && !left.bar && left.pad !== '40px' && left.cv[1] > 600, left);
    await T.ready(); await T.place(18, 20);
    const p0 = await T.J('P.x+","+P.y');
    for (const d of [DOWN, LEFT, UP, RIGHT]) if (await T.J('P.x+","+P.y') === p0) { await T.tap(d, 160); await sleep(500) }
    T.chk('and the hero walks', await T.J('P.x+","+P.y') !== p0, p0);
    errors('on the daily path');

    /* ---- the buttons as the settings name them ---- */
    await T.ready();
    await T.ev(`st.vida.config.swapAB=true;st.vida.config.swapXY=true;${CP}.open();1`); await until(home, 3000); await sleep(600);
    m = await T.J(PAGE);
    const goChip = await T.J('(e=>e&&e.getClientRects().length?e.textContent.trim():"")(view.querySelector("[data-cp=go] .key174b"))');
    T.chk('with A/B and X/Y swapped in the settings the bar names the buttons the other way round, and so does the gold button', m.hints[1] === 'B' && m.hints[m.hints.length - 1] === 'A' && !m.hints.includes('X') && (goChip ? goChip === 'Y' && m.hints.includes('Y') : true), { hints: m.hints, goChip });
    await T.tap(A);
    T.chk('and the button the bar now calls Volver does go back to the map', await until('mode==="world"', 3000) >= 0, await T.state());
    await T.ev(`st.vida.config.swapAB=false;st.vida.config.swapXY=false;HZBarrioRebuild.state();st.barrioRebuild.assist="spanish";${CP}.open();1`); await until(home, 3000); await sleep(600);
    m = await T.J(PAGE);
    T.chk('swapped back, the bar says A and B again; with the English help switched off it is in Spanish only', m.hints[1] === 'A' && m.hints[m.hints.length - 1] === 'B' && await T.J('!document.querySelector("#hzcv03cBar small")'), m.hints);
    await T.ev(`st.barrioRebuild.assist="context";try{toWorld()}catch(e){};${CP}.open();1`); await until(home, 3000); await sleep(600);
    T.chk('and switched on again the small English is back', await T.J('document.querySelectorAll("#hzcv03cBar small").length>=3'));
    await T.ev('try{toWorld()}catch(e){};1'); await sleep(300);
    errors('with the buttons swapped');

    /* ---- the report ---- */
    await T.ready(); await show('report'); await settle();
    m = await fills('the day report (opened by script)', { kind: 'recap//' });
    T.chk('the report is in two columns and its buttons sit side by side', await T.J('(w=>w.length===2&&w[0].left<w[1].left&&Math.abs(w[0].top-w[1].top)<2)([...view.querySelectorAll("#cpRoot>.win")].map(e=>e.getBoundingClientRect()))&&(b=>b.length<2||Math.abs(b[0].top-b[1].top)<2)([...view.querySelectorAll("#cpRoot>.win~.win>.btn")].map(e=>e.getBoundingClientRect()))'));
    await T.shot('cv03c_report');
    /* eight misses, each with the family line it answered: the longest report the game can draw */
    const keep = await T.J('JSON.stringify(st.p122)');
    await cp('const ph=HZmi124.phrases.filter(p=>!/\\[/.test(p.es)).slice(0,16),R=H.DR(H.curDay());R.log=ph.slice(0,8).map((p,i)=>({s:"frases",id:p.id,pid:p.id,es:p.es,en:p.en,pk:ph[8+i].es,ok:false,fam:"¡Ay, mijo, llegaste! ¿Cómo estás?",who:"rina"}));P.scr="recap";H.render()');
    for (const ts of [0, 1, 2]) {
      await size(ts); await cp('P.scr="recap";H.render()'); await settle();
      const name = 'a report with eight misses (log set by script), text size ' + ts;
      m = await fills(name, { kind: 'recap//', loose: true });
      const rows = await T.J('[...view.querySelectorAll(".cpMiss")].length');
      /* every button of the report can be reached with the pad, on this page or the pager's next */
      let reached = await padTo(on('#cpRoot>.win~.win>.btn'), 30, DOWN);
      const f = await T.fit();
      T.chk(name + ': all eight are in the page (' + rows + '), the pad reaches the report\'s own buttons, and it still fits' + (m.pager ? ' (' + m.pager + ')' : ''), rows === 8 && reached && !f.scrollers.length && !f.off.length && f.h <= 801, { rows, reached, f, pager: m.pager, tiers: m.tiers });
      const lay = await T.J(REPORT);
      T.chk(name + ': it is one page with no pager, and its two buttons sit side by side in the right-hand column', !m.pager && lay.btns === 2 && lay.left >= 400 && lay.width >= 200 && lay.level, { pager: m.pager, lay });
      if (ts === 0) T.chk(name + ': every miss keeps the family line it answered', lay.fam === 8, lay);
      if (ts === 2) {
        /* the same page whichever way it is reached: drawn at this size, or with the size changed while it is open */
        await size(0); await settle(); await size(2); await settle();
        const again = await T.J(REPORT), pg = (await T.J(PAGE)).pager;
        T.chk(name + ': changing the text size with the report open gives the same page as drawing it at that size', !pg && again.cls === lay.cls && again.fam === lay.fam && again.left === lay.left, { pager: pg, drawn: lay, changed: again });
      }
      if (ts === 2) await T.shot('cv03c_report8_ts2');
    }
    await size(0); await cp('P.scr="recap";H.render()'); await settle();
    /* the pager hides the boxes that are not on its page; the report's second box must not slide into the first column */
    await T.ev('view.querySelector("#cpRoot>.win").style.display="none";1'); await sleep(200);
    const alone = await T.J(REPORT);
    T.chk('with the report\'s first box hidden, as the pager would hide it, the second keeps its column', alone.left >= 400 && alone.width >= 200, alone);
    await T.ev(`st.p122=JSON.parse(${JSON.stringify(keep)});try{toWorld()}catch(e){};1`); await sleep(300);

    /* ---- the six pages at the three text sizes ---- */
    await sweep('text size 0', 0);
    await sweep('text size 1', 1);
    await sweep('text size 2', 2);
    errors('after the three text sizes');

    /* ---- the pager still pages ---- */
    await size(2); await T.ready(); await T.tap(LT);
    await until('mode==="screen"&&!!view.querySelector(":scope>#cpRoot[data-scr=home]")', 5000); await settle();
    m = await T.J(PAGE);
    if (T.chk('at text size 2 the day page is too tall for one screen and the pager splits it', /^Página [1-9]\/[2-9]/.test(m.pager) && m.tiers === 4, { pager: m.pager, tiers: m.tiers })) {
      /* it opens on the page that holds the focus, which is the gold button's */
      const f1 = await T.fit(), was = m.pager, dir = /^Página 1\//.test(was) ? DOWN : UP;
      let turned = false;
      for (let i = 0; i < 20 && !turned; i++) { await T.tap(dir); await sleep(180); const now = (await T.J(PAGE)).pager; turned = !!now && now !== was }
      await sleep(500);
      const f2 = await T.fit(), foc = await T.J('(a=>{const b=a.getBoundingClientRect();return {in:view.contains(a),top:Math.round(b.top),bottom:Math.round(b.bottom)}})(document.activeElement)');
      m = await T.J(PAGE);
      T.chk('moving the focus past the edge of ' + was + ' turns the page, the focus is on the new one and above the hint bar, and neither page scrolls', turned && foc.in && foc.top >= 0 && foc.bottom <= m.bar[1] + 1 && !f1.scrollers.length && !f1.off.length && !f2.scrollers.length && !f2.off.length && f2.h <= 801, { turned, foc, bar: m.bar, f1, f2 });
      await T.shot('cv03c_ts2_day_page2');
      T.chk('on the day page LB and RB belong to the day buttons, and with day 2 still closed the bar does not offer them', !m.shoulder && !m.hints.includes('LB / RB'), m.hints);
    }
    /* day 1 marked as done by script, so that day 2 can be opened */
    const keep1 = await T.J('JSON.stringify(st.p122)');
    await size(0); await cp('H.DR(1).done=today();P.day=1;P.scr="home";H.render()'); await settle();
    m = await T.J(PAGE);
    T.chk('with day 2 open (day 1 marked done by script) the bar offers LB / RB', m.hints.includes('LB / RB') && await T.J('(b=>!!b&&!b.disabled)(view.querySelector("[data-padrb]"))'), m.hints);
    await T.tap(RB); await sleep(600);
    T.chk('and RB goes to day 2', await T.J(`${CP}.CP.day===2&&/Día 2/.test(view.querySelector("h1").innerText)`), (await T.J(PAGE)).h1);
    await settle(); await fills('day 2 (opened with RB)', { kind: 'home//', loose: true });
    await T.ev(`st.p122=JSON.parse(${JSON.stringify(keep1)});${CP}.CP.day=1;${CP}.CP.scr="home";${CP}.render();1`); await size(2); await settle();
    await cp('H.act("kit")'); await settle();
    m = await T.J(PAGE);
    if (T.chk('«Kit de rescate» at text size 2 is paged too, and there the bar offers LB / RB for the pages', /^Página 1\/2/.test(m.pager) && m.shoulder && m.hints.includes('LB / RB'), m)) {
      await T.tap(RB); await sleep(600);
      const f = await T.fit();
      T.chk('RB turns to page 2 and it fits', /^Página 2\/2/.test((await T.J(PAGE)).pager) && !f.scrollers.length && !f.off.length && f.h <= 801, [(await T.J(PAGE)).pager, f]);
    }
    await size(0); await T.ev('try{toWorld()}catch(e){};1'); await sleep(300);

    /* ---- the other pages of the campaign get the same shell by rule: spot checks at the smallest and largest size ---- */
    const OTHERS = [['Escucha', 'H.act("open","escucha")'], ['Oído y yo', 'H.act("open","oido")'], ['Árbol', 'H.act("open","arbol")'], ['Tarjeta de Emily', 'H.act("open","tarjeta")'], ['Día mínimo', 'H.act("min")'],
      ['Mapa de Charla', 'H.act("map")'], ['Tus historias', 'H.act("bank")'], ['Kit de rescate', 'H.act("kit")'], ['Radio Familia', 'H.act("radio")'], ['Mis datos', 'H.act("datos")'],
      ['Una historia', 'H.act("story","s01")'], ['the Emily offer', 'P.scr="offer";H.render()'], ['Llamada (day 8)', 'H.openStep(8,"llamada")'], ['Tu historia (day 3)', 'H.openStep(3,"historia")'], ['Repaso (day 2)', 'H.openStep(2,"repaso")'], ['Misión real (day 7)', 'H.openStep(7,"mision")']];
    const keep2 = await T.J('JSON.stringify(st.p122)');
    for (const ts of [0, 2]) {
      await size(ts);
      const bad = [], seenPages = [];
      for (const [name, js] of OTHERS) {
        await T.ev(`try{toWorld()}catch(e){};${CP}.open();1`); await sleep(200); await cp(js); await settle();
        const p = await T.J(PAGE), f = await T.fit();
        const ok = !!p.title && !!p.bar && Math.abs(p.title[0]) < 0.6 && Math.abs(p.title[1]) < 0.6 && Math.abs(p.title[2] - 1280) < 0.6 && Math.abs(p.bar[3] - 800) < 0.6 && p.root[3] <= p.bar[1] + 0.6 && f.h <= 801 && f.w <= 1281 && !f.scrollers.length && !f.off.length && p.min >= 15 && (p.svg === null || p.svg >= 12) && !p.top;
        seenPages.push(name + (p.pager ? ' [' + p.pager + ']' : '') + (p.tiers ? ' [tight ' + p.tiers + ']' : ''));
        if (!ok) bad.push({ name, doc: p.doc, title: p.title, root: p.root, bar: p.bar, min: p.min, where: p.where, svg: p.svg, scrollers: f.scrollers, off: f.off });
        if (name === 'Mapa de Charla' && ts === 0) { T.chk('the talk map\'s labels are readable: ' + p.svg + ' px tall on screen', p.svg >= 12 && p.svg <= 30, p.svg); await T.shot('cv03c_map') }
      }
      T.chk('text size ' + ts + ': ' + OTHERS.length + ' other campaign pages (opened by script) have the title strip from edge to edge and the hint bar at 800, do not scroll, and have no text under 15 px', !bad.length, bad);
      T.note(seenPages.join(' · '));
    }
    await size(0);
    await T.ev(`st.p122=JSON.parse(${JSON.stringify(keep2)});try{toWorld()}catch(e){};1`); await sleep(300);
    errors('after the other pages');

    /* ---- what this build leaves alone ---- */
    await T.open('Bitacora');
    let s = await T.screen();
    T.chk('an #hzr screen is as it was: 0,0,1280,800 with its own footer at 800 and no campaign bar', !!s.hzr && s.hzr.join() === '0,0,1280,800' && s.foot === 800 && await T.J('!document.getElementById("hzcv03cBar").getClientRects().length'), s);
    await T.open('old hub');
    const hub = await T.J('({bar:document.getElementById("hzcv03cBar").getClientRects().length,max:getComputedStyle(view).maxWidth,pad:getComputedStyle(view.parentNode).paddingBottom,on:document.body.classList.contains("cp124on")})');
    T.chk('the old hub keeps its own look: no campaign bar, no room kept for one, its 1200 px column', !hub.bar && hub.max === '1200px' && hub.pad !== '40px' && !hub.on, hub);
    await T.ev('try{toWorld()}catch(e){};1'); await sleep(300); await T.ready();
    const mine = await T.saved();

    /* ---- the same pages with only the foundation and this build ---- */
    solo = path.join(ROOT, 'out', 'cv03c_solo.html');
    chain.build({ ids: ['cv00', 'cv03c'], out: solo, quiet: true });
    T.chk('a new game on the page with only cv00 and cv03c reaches the map', await T.fresh(solo));
    /* without cv04 the day's greeting opens by itself about two seconds in, and its end sets a route */
    T.note('the day\'s greeting came after ' + await greeted(9000) + ' ms');
    T.chk('that page has this build and not cv04', await T.J('HZcv.has("cv03c")&&!HZcv.has("cv04")&&!window.HZcv04'));
    await T.ready(); await T.tap(LT);
    T.chk('there too LT opens the day page', await until('mode==="screen"&&!!view.querySelector(":scope>#cpRoot[data-scr=home]")', 5000) >= 0, await T.state());
    await settle(); await fills('cv00 + cv03c only, the day page', { kind: 'home//' });
    await sweep('cv00 + cv03c only, text size 0', 0);
    await sweep('cv00 + cv03c only, text size 2', 2);
    await T.ev('try{toWorld()}catch(e){};1'); await sleep(300);
    errors('on the page with only cv00 and cv03c');

    /* ---- saves, both ways ---- */
    T.chk('a new game on the previous release reaches the map', await T.fresh(T.BASE));
    const old = await T.saved(), o0 = JSON.parse(old);
    await T.load(T.page, { [K]: old }); await sleep(2600); await T.ready();
    const o1 = await T.J('st');
    T.chk('a save made in the previous release opens here with every key and the same money', !C.exc.length && o1.cash === o0.cash && Object.keys(o0).every(k => k in o1), { exc: C.exc, cash: [o0.cash, o1.cash], lost: Object.keys(o0).filter(k => !(k in o1)) });
    await T.ev(`try{toWorld()}catch(e){};${CP}.open();1`); await settle();
    await fills('the day page on that old save', { kind: 'home//' });
    await T.ev('try{toWorld()}catch(e){};1'); await sleep(300);
    T.chk('this build writes nothing of its own into the save', await T.J('!Object.keys(st).some(k=>/cv03c/i.test(k))&&!(st.cv&&Object.keys(st.cv).some(k=>/03c/.test(k)))'));
    await T.load(T.page, { [K]: mine }); await sleep(2600); await T.ready();
  } catch (e) { T.fail(e) }
  if (solo) try { fs.unlinkSync(solo) } catch (_) {}
  await T.finish();
})();
