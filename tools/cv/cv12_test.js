/* cv12 on the real page.
   node tools/cv/cv12_test.js [page] [port]      SHOTS=folder for pictures
   Y is pressed on the pad. Jobs are started by script and their buttons are clicked by script, and each check that
   leans on a state set by script says so. What is judged is read from the screen and from the save. */
const fs = require('fs'), path = require('path');
const { start, sleep, BASE, ROOT } = require('./t.js');
const chain = require('./chain.js');
const A = 0, B = 1, Y = 3;
const NOJOB = 'Object.assign(HZVida.debug.S(),{activity:null,side:null})';
const SOLO = path.join(ROOT, 'out', 'cv12_solo.html');

/* page side: what is on screen, and every answer the ladder is told about with its "helped" flag */
const HELP = `(()=>{if(window.__see)return 1;
const vis=e=>{if(!e.getClientRects().length)return false;const c=getComputedStyle(e);return c.visibility!=="hidden"&&c.display!=="none"&&+c.opacity!==0};
window.__see=()=>{const h=document.getElementById("hzr"),sw=st.cv?st.cv.en:undefined;
 if(!h)return {shell:"",line:"",lineEn:[],en:0,opt:[],tr:[],hint:0,btn:"",has:false,bar:false,feet:0,sw};
 const T=s=>[...h.querySelectorAll(s)].filter(vis).map(e=>e.innerText.trim()).filter(Boolean),b=h.querySelector("button[data-hzr=english]");
 return {shell:h.className.replace("hzr-wrap ","").replace(" hz-nogl",""),
  line:(T(".vida-line,.vida-intent>b,.casa-dialogue h2")[0]||"").split("\\n")[0].replace(/[«»]/g,""),
  lineEn:T(".vida-ticket>.vida-en,.vida-intent>.vida-en,.vida-dialogue-copy>.vida-en,.vida-panel>.vida-en,.casa-dialogue h2 .casa-en"),
  en:T(".vida-en,.casa-en,.shop-en").length,
  opt:T('.vida-items .vida-btn[data-hzr^="item-"] small,[data-hzr^="rv-"] small,.shop-care-answers small,.shop-care-answers [lang=en],.casa-ingredients small,.casa-ingredients [lang=en]'),
  tr:T(".shop-care p.shop-en"),hint:T(".vida-hint,.vida-intent>small").length,btn:b?b.innerText.trim().split("\\n")[0]:"",has:!!b,
  bar:[...h.querySelectorAll(":scope>footer span")].some(e=>vis(e)&&/English/.test(e.innerText)),feet:h.querySelectorAll("footer").length,sw}};
window.__log=[];
if(window.HZlv186)for(const [k,at] of [["cafe",2],["market",2],["intent",3],["recipe",3]]){const f=HZlv186[k];HZlv186[k]=function(){__log.push({k,help:!!arguments[at]});return f.apply(this,arguments)}}
return 1})()`;

(async () => {
  const T = await start('cv12', 9563), C = T.C, K = T.KEY;
  const until = async (expr, ms) => { const t0 = Date.now(); do { if (await T.J(expr)) return Date.now() - t0; await sleep(80) } while (Date.now() - t0 < (ms || 5000)); return -1 };
  const see = () => T.J('__see()');
  const load = async (file, seed) => { await T.load(file, seed); await T.ev(HELP) };
  const fresh = async (file, seed) => { await load(file, seed); return T.toMap() };
  const open = async e => { await T.open(e); await sleep(250) };
  const click = async (id, ms) => { const r = await T.J(`(()=>{const b=document.querySelector('#hzr [data-hzr="${id}"]');if(!b||b.disabled)return 0;b.click();return 1})()`); await sleep(ms || 200); return r };
  const pad = async (i, ms) => { await T.tap(i); await sleep(ms || 450) };
  const mem = id => T.J(`(m=>({heard:m.heard||0,cold:m.cold||0,helped:m.helped||0,miss:m.miss||0,box:m.box||0}))(HZVida.debug.S().mem[${JSON.stringify(id)}]||{})`);
  const said = async n0 => (await T.J('__log.slice(' + n0 + ')'))[0] || null;
  const logged = () => T.J('__log.length');
  const sw = () => T.J('({en:st.cv&&st.cv.en,mode:st.cv&&st.cv.enM,help:st.casa&&st.casa.help,met:st.cv&&st.cv.met?st.cv.met.length:0})');
  const left = () => T.ev('delete st.cv.en;delete st.cv.enM;if(st.casa)st.casa.help=false;1');
  const errors = n => T.chk('no page errors ' + n, !C.exc.length, C.exc);
  const size = ts => T.ev(`(st.textSize=${ts},document.body.classList.toggle("ts1",${ts}===1),document.body.classList.toggle("ts2",${ts}===2),1)`);
  /* every assessed answer of the run: where, what was on screen when it was given, and what was recorded */
  const rows = [];
  const row = (where, s, help, d, extra) => { const r = Object.assign({ where, line: s.line.slice(0, 40), shown: s.lineEn.length > 0 || (/casa/.test(s.shell) && s.en > 0), hint: s.hint > 0, help, d, opt: s.opt }, extra || {}); rows.push(r); return r };
  const delta = (m0, m1) => ({ cold: m1.cold - m0.cold, helped: m1.helped - m0.helped, miss: m1.miss - m0.miss, box: m1.box - m0.box });
  /* a row is honest when English or a hint on screen means "helped", and a bare screen means "unhelped".
     seen: the English was up for this question and Y hid it before the answer, which is help all the same */
  const honest = r => (r.shown || r.hint || r.seen ? r.help === true && (!r.d || r.d.cold === 0) : r.help === false && (!r.d || r.d.helped === 0));

  const order = () => T.J(`(()=>{const b=HZVida.debug.S().activity;if(!b||b.kind!=="cafe")return null;const o=HZVida.debug.ORDERS.find(x=>x.id===b.orders[b.index]);return o?{id:o.id,line:o.line,items:o.items,last:!!b.last}:null})()`);
  const serve = async (where, before) => {
    const o = await order();
    if (!o || o.last) return null;
    if (before) await before(o);
    const s = await see(), m0 = await mem(o.id), n0 = await logged();
    for (const k of o.items) await click('item-' + k, 120);
    await click('serve', 300);
    const rec = await said(n0), r = row(where, s, rec ? rec.help : null, delta(m0, await mem(o.id)), { id: o.id });
    await click('next', 450);
    return r;
  };
  const shift = async (where, before) => {
    await open(NOJOB + ';HZVida.debug.startCafe(false)');
    const out = [];
    for (let i = 0; i < 3; i++) { const r = await serve(where, before && (o => before(i, o))); if (!r) break; out.push(r) }
    return out;
  };
  /* one order chosen by script, so that the line on the ticket is known to be new or known to be met */
  const ticket = async met => {
    const id = await T.J(`(()=>{const o=HZVida.debug.ORDERS.find(o=>HZcv12.met(o.line)===${!!met});return o?o.id:""})()`);
    if (!id) return null;
    await T.ev(`(()=>{try{toWorld()}catch(e){}HZVida.debug.S().side=null;HZVida.debug.S().activity={kind:"cafe",side:false,orders:[${JSON.stringify(id)}],index:0,tray:[],tips:0,correct:0,last:null};HZVida.debug.startCafe(false)})()`);
    await sleep(1100);
    return see();
  };
  const fight = async where => {
    await open(NOJOB + ';HZVida.debug.startFight()');
    const out = [];
    for (let i = 0; i < 8 && out.length < 3; i++) {
      const b = await T.J('(b=>b&&b.kind==="fight"?{turn:b.turn,last:!!b.last,fin:!!b.finished,note:b.cvH===b.turn}:null)(HZVida.debug.S().activity)');
      if (!b || b.fin) break;
      if (b.last) { await click('next', 500); continue }
      const s = await see(), n0 = await logged();
      if (b.note) s.hint = 1;
      await click('guard', 200);
      await until('(b=>!b||!!b.last||!!b.finished)(HZVida.debug.S().activity)', 3000);
      const rec = await said(n0);
      out.push(row(where, s, rec ? rec.help : null, null));
      await sleep(400);
    }
    return out;
  };
  const market = async where => {
    await open(NOJOB + ';HZVida.debug.startMarket(false)');
    const s = await see(), m0 = await mem('market'), n0 = await logged();
    await click('polite', 250); await click('buy-vela', 150); await click('buy-vela', 150); await click('buy-cuerda', 150);
    const paid = await click('pay', 500), rec = await said(n0);
    return paid ? row(where, s, rec ? rec.help : null, delta(m0, await mem('market'))) : null;
  };
  const cook = async where => {
    await open('HZCasa.debug.cooking()');
    const x = await T.J('({id:CasaData.recipes[0].id,needs:CasaData.recipes[0].needs})');
    await click(x.id, 600);
    const s = await see(), m0 = await mem('casa-recipe-' + x.id), n0 = await logged();
    for (const k of x.needs) await click(k, 150);
    const done = await click('cook', 500), rec = await said(n0);
    return done ? row(where, s, rec ? rec.help : null, delta(m0, await mem('casa-recipe-' + x.id))) : null;
  };
  /* a neighbour's chat to the reply that is recorded; first is what the chat showed as it opened */
  const chat = async (where, id) => {
    await open(`HZCasa.debug.openChat(${JSON.stringify(id)})`);
    const first = await see();
    await click('choice0', 450); await click('next', 450);
    const s = await see(), m0 = await mem('casa-' + id + '-0');
    await click('next', 450);
    const r = row(where, s, null, delta(m0, await mem('casa-' + id + '-0')));
    r.help = r.d.helped > 0 ? true : r.d.cold > 0 ? false : null;
    return { first, r };
  };
  const review = async (where, before) => {
    const it = await T.J(`(()=>{const e=document.querySelector("#hzr .vida-line");if(!e)return null;const l=e.innerText.replace(/[«»]/g,"").trim(),i=HZVida.debug.reviewItems().find(x=>x.line===l);if(!i)return null;const m=HZVida.debug.S().mem[i.id];if(m)m.due=0;return {id:i.id,answer:i.answer}})()`);
    if (!it) return null;
    if (before) await before();
    const s = await see(), m0 = await mem(it.id);
    await T.ev(`(()=>{const b=[...document.querySelectorAll('#hzr [data-hzr^="rv-"]')].find(b=>b.innerText.trim()===${JSON.stringify(it.answer)});if(b)b.click()})()`);
    await sleep(300);
    const r = row(where, s, null, delta(m0, await mem(it.id)));
    r.help = r.d.helped > 0 ? true : r.d.cold > 0 ? false : null;
    await click('next', 450);
    return r;
  };
  const care = async () => {
    await open('st.cash=Math.max(st.cash,500);HZShopCore.perform(st,"buy","dog",HZShopCore.state(st).revision,()=>true);HZCasa.openShop()');
    await click('tab-pets', 500); await click('care', 700);
    return see();
  };
  const clean = () => T.J('(c=>c?{index:c.index,clean:c.clean,hint:!!c.hint}:null)(HZShopCore.state(st).care)');

  try {
    /* ---- the previous release: its English stops after three answers ---- */
    T.chk('the previous release reaches the map', await fresh(BASE, {}));
    const oldSave = await T.saved();
    await open(NOJOB + ';HZVida.debug.startCafe(false)');
    const b0 = await T.J('!![...document.querySelectorAll("#hzr .vida-ticket>.vida-en")].length');
    await T.ev('(()=>{const m=HZVida.debug.S().mem;for(let i=0;i<5;i++)m["was"+i]={heard:2,right:2,box:1,due:Date.now()+9e8,cold:2,miss:0}})()');
    await open(NOJOB + ';HZVida.debug.startCafe(false)');
    const b1 = await T.J('!![...document.querySelectorAll("#hzr .vida-ticket>.vida-en")].length');
    T.chk('there a first order shows its English, and after ten answers (set by script) an order shows none', b0 && !b1, { b0, b1 });

    /* ---- a new game, Y never pressed ---- */
    await load(T.page, {});
    await until('!!document.querySelector(".hzi-opt")', 9000);
    for (let i = 0; i < 3; i++) { await T.tap(A); await sleep(650) }
    await until('mode==="world"', 4000);
    let own = true;
    if (await until('dlgOpen||!!document.querySelector("#hzr .vida-dialogue")', 20000) >= 0)
      for (let i = 0; i < 12 && !(await T.J('!!document.querySelector("#hzr .vida-dialogue")')); i++) { if (await T.J('!!dlgOpen')) await T.tap(A); await sleep(500) }
    if (!(await T.J('!!document.querySelector("#hzr .vida-dialogue")'))) { own = false; await T.ready(); await open("HZVida.talkInside('boone')") }
    T.note(own ? 'Emily opened her scene by herself' : 'Emily did not come; her scene was opened by script');
    const s1 = await see(); await T.shot('cv12_story_first');
    T.chk('the story scene shows the English of a line never met, with Y never pressed', /Noche de los Faroles/.test(s1.line) && s1.lineEn.length === 1 && /Night of the Lanterns/.test(s1.lineEn[0]) && s1.sw === undefined, s1);
    T.chk('the hint bar names Y there and the button says it hides the English', s1.bar && s1.has && /^Ocultar/.test(s1.btn) && s1.feet === 1, s1);
    await T.fits('the story scene with its English'); await T.text12('the story scene with its English', '#hzr');
    await pad(B, 700); await T.ready();
    await open("HZVida.talkInside('boone')");
    const s2 = await see();
    T.chk('the same line a second time shows none', s2.line === s1.line && !s2.lineEn.length && !s2.en && /^English/.test(s2.btn) && s2.sw === undefined, s2);
    await pad(A, 900);
    const told = await T.J('({step:st.vida.step,text:view.innerText.slice(0,120)})');
    T.chk('A on a reply moves the story on', told.step === 1 && /La invitación/.test(told.text), told);
    await T.ready();

    await open('talkTo(NPCS.find(n=>n.id==="boone"))');
    let c1 = await see();
    if (!/casa-panel/.test(c1.shell)) { T.note('talkTo did not open the chat; opened by script'); await open("HZCasa.debug.openChat('boone')"); c1 = await see() }
    await T.shot('cv12_chat_first');
    T.chk("Emily's street chat shows the English of her line the first time", /casa-panel/.test(c1.shell) && c1.lineEn.length === 1 && c1.sw === undefined && /^Ocultar/.test(c1.btn) && c1.bar, c1);
    await T.fits("Emily's chat with its English");
    await pad(B, 700); await T.ready();
    await open('talkTo(NPCS.find(n=>n.id==="boone"))');
    let c2 = await see();
    if (!/casa-panel/.test(c2.shell)) { await open("HZCasa.debug.openChat('boone')"); c2 = await see() }
    T.chk('and none the second time', c2.line === c1.line && !c2.lineEn.length && !c2.en && /^Mostrar/.test(c2.btn), c2);
    await pad(B, 700); await T.ready();

    await open('HZCasa.openShop()');
    const h1 = await see(), greet = await T.J('[...document.querySelectorAll("#hzr p.shop-en")].map(e=>e.innerText)');
    await T.shot('cv12_shop_first');
    T.chk('the shop on a first visit is not bare: its greeting, tabs and goods carry English', h1.en > 8 && greet.includes('Choose your next goal.') && /^Ocultar/.test(h1.btn) && h1.sw === undefined, { h1, greet });
    await T.fits('the shop with its English'); await T.text12('the shop with its English', '#hzr');
    const card = await T.J('(c=>c?c.dataset.hzr:"")(document.querySelector("#hzr .shop-card"))');
    await click(card, 600); const h2 = await see();
    await pad(B, 700); const h3 = await see();
    T.chk('looking at one item and coming back keeps that English for the visit', h2.en > 0 && h3.en >= h1.en - 1 && /^Ocultar/.test(h3.btn), { item: h2.en, back: h3.en, first: h1.en });
    await open('HZCasa.openShop()');
    const h4 = await see();
    T.chk('on the next visit the same shop shows none, and its button offers it', h4.en === 0 && /^Mostrar/.test(h4.btn) && h4.sw === undefined, h4);
    errors('on the first visits');

    /* ---- the honest record, switch left alone ---- */
    const caf1 = await shift('café, first shift');
    const caf2 = await shift('café, second shift');
    T.chk('café: three orders served twice (jobs started by script)', caf1.length === 3 && caf2.length === 3, { caf1, caf2 });
    T.chk('an order new to the player shows English and is recorded as helped; the same order again shows none and is recorded unhelped',
      caf1.every(r => r.shown && r.help === true && r.d.helped === 1 && r.d.cold === 0 && r.d.box === 0) && caf2.filter(r => caf1.some(x => x.id === r.id)).length > 0 && caf2.filter(r => caf1.some(x => x.id === r.id)).every(r => !r.shown && r.help === false && r.d.cold === 1 && r.d.helped === 0), { caf1, caf2 });
    const fig = await fight('fight');
    T.chk('fight: each move is recorded as helped exactly when the line had English or a note beside it', fig.length >= 2 && fig.every(honest) && fig.some(r => r.shown && r.help), fig);
    const mk = await market('market');
    T.chk('market: a first errand shows its English and the payment is recorded as helped', !!mk && mk.shown && mk.help === true && mk.d.helped === 1 && mk.d.cold === 0, mk);
    const ck1 = await cook('recipe, first time'), ck2 = await cook('recipe, second time');
    T.chk('recipe: helped with its English the first time, unhelped and bare the second', !!ck1 && !!ck2 && ck1.shown && ck1.help === true && ck1.d.helped === 1 && !ck2.shown && ck2.help === false && ck2.d.cold === 1 && ck2.d.helped === 0, { ck1, ck2 });
    const ch1 = await chat('chat, first time', 'rivera'), ch2 = await chat('chat, second time', 'rivera');
    T.chk('a neighbour chat: helped the first time, unhelped the second', ch1.first.lineEn.length === 1 && ch1.r.shown && ch1.r.d.helped === 1 && ch1.r.d.cold === 0 && !ch2.first.en && !ch2.r.shown && ch2.r.d.cold === 1 && ch2.r.d.helped === 0, { ch1, ch2 });
    errors('after the jobs');

    const heard = await T.J('Object.entries(HZVida.debug.S().mem).filter(([k])=>!k.startsWith("dialog-")).reduce((n,[,m])=>n+(Number(m.heard)||0),0)');
    const t1 = await ticket(false);
    T.chk('after ' + heard + ' assessed answers a line never met still shows its English (order chosen by script)', heard >= 10 && !!t1 && t1.lineEn.length === 1 && t1.sw === undefined && !t1.opt.length, { heard, t1 });
    await T.fits('the café with English'); await T.shot('cv12_cafe_new');

    /* ---- Y ---- */
    await pad(Y);
    const y1 = await see(), w1 = await sw();
    T.chk('Y in the café hides it: the line is bare, the button offers it, the save holds the choice', !y1.lineEn.length && !y1.en && /^English/.test(y1.btn) && w1.en === false && w1.help === false && y1.bar, { y1, w1 });
    const off1 = await serve('café, English read and then hidden with Y');
    if (off1) off1.seen = true;
    T.chk('that order was read with its English before Y hid it, so it is still recorded as helped', !!off1 && !off1.shown && off1.help === true && off1.d.helped === 1 && off1.d.cold === 0, off1);
    await open('HZCasa.openShop()');
    await click('tab-home', 600);
    const y2 = await see();
    T.chk('still off in the shop, on a page never seen', y2.en === 0 && /^Mostrar/.test(y2.btn) && y2.sw === false, y2);
    const y3 = await care();
    T.chk('still off in daily care', /casa-panel/.test(y3.shell) && y3.en === 0 && !y3.tr.length && !y3.opt.length && y3.sw === false, y3);
    const y4 = (await chat('chat, Y off, new neighbour', 'bell'));
    T.chk('still off in a chat with a neighbour never met, and that chat is recorded unhelped', !y4.first.en && !y4.r.shown && y4.r.d.cold === 1 && y4.r.d.helped === 0, y4);
    const y5 = await ticket(false);
    T.chk('still off in the story for a line never met', !!y5 && !y5.lineEn.length && !y5.en, y5);
    const off2 = await serve('café, Y off, new line');
    T.chk('and that order, never met and never shown in English, is recorded unhelped', !!off2 && !off2.shown && off2.help === false && off2.d.cold === 1 && off2.d.helped === 0, off2);
    await T.ready();
    const S2 = await T.saved();

    await fresh(T.page, { [K]: S2 });
    const r0 = await sw();
    await open('HZCasa.openShop()'); await click('tab-gear', 600);
    const r1 = await see(), r2 = await ticket(false);
    T.chk('after a reload it is still off: the save, the shop, a story line never met', r0.en === false && r1.en === 0 && /^Mostrar/.test(r1.btn) && !!r2 && !r2.lineEn.length, { r0, r1, r2 });

    await open('HZCasa.openShop()');
    await pad(Y);
    const n1 = await see(), w2 = await sw();
    T.chk('Y in the shop shows it: every goods name has its English again and the save holds the choice', n1.en > 8 && /^Ocultar/.test(n1.btn) && w2.en === true && w2.help === true, { n1, w2 });
    const n2 = await ticket(true);
    T.chk('and it is on in the story for a line already met, with the goods still Spanish only', !!n2 && n2.lineEn.length === 1 && /^Ocultar/.test(n2.btn) && !n2.opt.length, n2);
    const on1 = await serve('café, Y on, met line');
    T.chk('served with the English on, that order is recorded as helped', !!on1 && on1.shown && on1.help === true && on1.d.helped === 1 && on1.d.cold === 0, on1);

    /* ---- Repaso: the same question helped or not by what Y left on screen ---- */
    await open(NOJOB + ';HZVida.review()');
    const rv1 = await review('review, Y on');
    const rv2 = await review('review, English read and then hidden with Y', () => pad(Y));
    if (rv2) rv2.seen = true;
    const rv3 = await review('review, Y off');
    const rv4 = await review('review, Y pressed on', () => pad(Y));
    T.chk('Repaso: with English on the answer is helped; hidden after it was read, still helped; off from the start, unhelped and the box moves up; on again, helped',
      [rv1, rv2, rv3, rv4].every(Boolean) && rv1.shown && rv1.d.helped === 1 && rv1.d.cold === 0 && rv1.d.box === 0 && !rv2.shown && rv2.d.helped === 1 && rv2.d.cold === 0 && !rv3.shown && rv3.d.cold === 1 && rv3.d.helped === 0 && rv3.d.box === 1 && rv4.shown && rv4.d.helped === 1 && rv4.d.cold === 0, [rv1, rv2, rv3, rv4]);

    /* ---- daily care with the English on: the question and its answers stay Spanish ---- */
    const k0 = await care(), q0 = await clean();
    await click('answer-0', 600);
    const q1 = await clean();
    const k1 = await see();
    await click('hint', 500);
    const k2 = await see();
    await click('answer-0', 600);
    const q2 = await clean();
    T.chk('daily care with Y on: labels have English, the question has none until its own hint is asked for, the answers never do',
      k0.sw === true && k0.en > 0 && !k0.tr.length && !k0.opt.length && !k1.tr.length && k2.tr.length === 1 && !k2.opt.length, { k0, k1, k2 });
    T.chk('a right answer with no hint counts as unaided and one given with the hint does not', !!q0 && q0.index === 0 && q1.index === 1 && q1.clean === q0.clean + 1 && q2.index === 2 && q2.clean === q1.clean, { q0, q1, q2 });
    await T.fits('daily care with the hint'); await T.shot('cv12_care');

    /* ---- every answer of the run ---- */
    const lies = rows.filter(r => !honest(r)), inked = rows.filter(r => r.opt.length);
    T.chk('all ' + rows.length + ' assessed answers: English or a hint on screen was recorded as helped, a bare screen as unhelped', rows.length >= 20 && !lies.length && rows.filter(r => r.shown).length >= 8 && rows.filter(r => !r.shown && !r.hint && !r.seen).length >= 6, { n: rows.length, lies });
    T.chk('no option of an assessed question carried English, with the switch left alone, off or on', !inked.length, inked);
    for (const r of rows) T.note((r.shown ? 'English ' : r.hint ? 'hint    ' : r.seen ? 'hidden  ' : 'bare    ') + (r.help ? 'helped   ' : 'unhelped ') + r.where + ' · ' + r.line);

    /* ---- the hint bar names Y only where the screen has the button ---- */
    const bars = [];
    for (const [name, e] of [['Bitácora', 'HZVida.open()'], ['settings', 'HZVida.settings()'], ['pause menu', 'HZAlma.home()'], ['places', 'HZCasa.places()'], ['shop', 'HZCasa.openShop()'], ['chat', "HZCasa.debug.openChat('marsh')"], ['Repaso', NOJOB + ';HZVida.review()'], ['fight', NOJOB + ';HZVida.debug.startFight()']]) {
      await open(e); const s = await see();
      bars.push({ name, has: s.has, bar: s.bar, feet: s.feet, shell: s.shell });
    }
    T.chk('one hint bar a screen, and it names Y exactly where the screen has the English button', bars.every(b => b.shell && b.feet === 1 && b.bar === b.has) && bars.filter(b => b.has).length >= 4 && bars.filter(b => !b.has).length >= 2, bars);

    /* ---- the language setting ---- */
    await open('HZAlma.show("language")'); await click('lang-spanish', 500);
    const l1 = await sw(); await open('HZCasa.openShop()'); const l2 = await see(), l3 = await ticket(false);
    T.chk('choosing Inmersión puts the switch back to "left alone" and nothing shows English', l2.sw === undefined && l2.en === 0 && !!l3 && !l3.lineEn.length, { l1, l2, l3 });
    await open('HZAlma.show("language")'); await click('lang-full', 500);
    await open('HZCasa.openShop()'); const l4 = await see(), l5 = await ticket(true);
    T.chk('Bilingüe shows it everywhere, also for a line already met', l4.sw === undefined && l4.en > 8 && !!l5 && l5.lineEn.length === 1, { l4, l5 });
    await pad(Y); const l6 = await see();
    await open('HZCasa.openShop()'); const l7 = await see();
    T.chk('and Y still switches it off there, in the story and the shop', l6.sw === false && !l6.lineEn.length && l7.en === 0, { l6, l7 });
    await open('HZAlma.show("language")'); await click('lang-context', 500);
    await open(NOJOB + ';HZCasa.openShop()'); await click('tab-business', 600);
    const l8 = await see();
    T.chk('back on Contexto the switch is left alone again and a shop page never seen shows its English', l8.sw === undefined && l8.en > 0, l8);

    /* ---- a reload cannot turn a line read with its English into a bare one ---- */
    const p1 = await ticket(false), Sp = await T.saved();
    await fresh(T.page, { [K]: Sp });
    await open('HZVida.debug.startCafe(false)');
    const p2 = await see(), p3 = await serve('café, new line, game reloaded before the answer');
    T.chk('an order first seen with its English, then the game reloaded: the English is still there and the answer is recorded as helped',
      !!p1 && p1.lineEn.length === 1 && p2.line === p1.line && p2.lineEn.length === 1 && !!p3 && p3.shown && p3.help === true && p3.d.helped === 1 && p3.d.cold === 0, { p1, p2, p3 });

    /* ---- text sizes, English on ---- */
    await open('HZCasa.openShop()'); if (!/^Ocultar/.test((await see()).btn)) await pad(Y);
    const tight = [];
    for (const ts of [0, 1, 2]) {
      await size(ts);
      /* a screen is zoomed with the text size, so what is measured is what reaches the glass */
      const zoom = await T.J('parseFloat(getComputedStyle(document.body).getPropertyValue("--hzcv-z"))||1');
      for (const [name, e] of [['shop', 'HZCasa.openShop()'], ['chat', "HZCasa.debug.openChat('tate')"], ['cooking', 'HZCasa.debug.cooking()'], ['café', NOJOB + ';HZVida.debug.startCafe(false)'], ['market', NOJOB + ';HZVida.debug.startMarket(false)'], ['Repaso', NOJOB + ';HZVida.review()']]) {
        await open(e); const f = await T.fit(), m = await T.minText('#hzr'), s = await see();
        if (f.w > 1281 || f.h > 801 || f.scrollers.length || f.off.length || m.px * zoom < 14.95 || !s.en) tight.push({ name, ts, zoom, f, m, en: s.en });
      }
    }
    await size(0);
    T.chk('with the English on, six screens at the three text sizes: nothing scrolls, nothing is cut, no text under 15 px', !tight.length, tight);
    await open(NOJOB + ';1'); await left(); await T.ready();
    errors('at the end of the long session');
    const mine = await T.saved();

    /* ---- this build alone on the previous release ---- */
    chain.build({ ids: ['cv12'], out: SOLO, quiet: true });
    T.chk('alone: a new game reaches the map', await fresh(SOLO, {}));
    const a0 = await sw();
    await open(NOJOB + ';HZVida.debug.startCafe(false)');
    const a1 = await see(); await pad(Y); const a2 = await see();
    await open('HZCasa.openShop()'); const a3 = await see();
    await left();
    await open('HZCasa.openShop()'); await click('tab-business', 600); const a4 = await see();
    await open('HZCasa.openShop()'); await click('tab-business', 600); const a5 = await see();
    T.chk('alone: a new order shows its English, Y hides it and the shop stays bare; left alone again (by script) a shop page never seen shows it once',
      a0.en === undefined && a1.lineEn.length === 1 && !a1.opt.length && !a2.lineEn.length && a2.sw === false && a3.en === 0 && a4.en > 0 && a5.en === 0, { a0, a1: a1.lineEn, a2: a2.sw, a3: a3.en, a4: a4.en, a5: a5.en });
    errors('alone');
    try { fs.unlinkSync(SOLO) } catch (_) {}

    /* ---- saves ---- */
    T.chk('a save made in the previous release opens here', await fresh(T.page, { [K]: oldSave }));
    const o0 = JSON.parse(oldSave), o1 = await T.J('st');
    T.chk('with the same story step, money and keys, and the switch left alone', !C.exc.length && o1.vida.step === o0.vida.step && o1.cash === o0.cash && Object.keys(o0).every(k => k in o1) && !(o1.cv && 'en' in o1.cv), { exc: C.exc, step: [o0.vida.step, o1.vida.step], cash: [o0.cash, o1.cash] });
    await open('HZCasa.openShop()'); await T.ev('st.casa.help=true;1');
    await open('HZCasa.openShop()'); const o2 = await see();
    T.chk('a save that had the shop English switched on (set by script) keeps it on, as the shared switch', o2.sw === true && o2.en > 8 && /^Ocultar/.test(o2.btn), o2);
    await fresh(T.page, { [K]: mine });
  } catch (e) { T.fail(e) }
  try { fs.unlinkSync(SOLO) } catch (_) {}
  await T.finish();
})();
