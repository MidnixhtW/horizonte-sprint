/* fx153shop test: strips any fx153shop block from a copy of cur/emp.html, swaps in the current tools/fx132shop_rt.js (which carries the
   s153 extension points), applies tools/fx153shop.js in memory (anchors, single apply, order after fx134gear), parse-checks
   tools/fx153shop_rt.js, then runs fx132shop_rt.js + fx153shop_rt.js in a vm with stub game globals.
   Checks: the cuaderno item, every Mandado request (always-there gift or food, names its vendor), one errand a day from the date only,
   accept / buy / hand over (register per person, a miss still moves on, price back + $5, +3 trust, never expires once accepted),
   the forced errand frame at the stall, the upgraded price frames (look-alike numbers), Cliente fijo frames, la ñapa every 5th buy,
   los regalos grandes (locked until Cliente fijo 2, one hand-over each, +6 trust), carried errand items pay only «las vueltas», the libreta
   log / count / stamp, the Mandados screen (renderOrders), Rina in Florida and Baye only by phone (they write, you send), the shared
   one-gift-a-day slot, delivery buttons that never name the item, pad markup and the Spanish rules. Usage: node tools/fx153shop_test.js   (HZ_PAGE=path to test another page) */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const rt = fs.readFileSync(path.join(__dirname, 'fx153shop_rt.js'), 'utf8');
const shRt = fs.readFileSync(path.join(__dirname, 'fx132shop_rt.js'), 'utf8');
const pagePath = process.env.HZ_PAGE || path.join(root, 'cur/emp.html');
let checks = 0; const ok = (c, m) => { assert(c, m); checks++; };
const eq = (a, b, m) => { assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m); checks++; };

/* ---- 0. the build step, in memory, on a copy of the current page ---- */
function swapBlock(s, id, file) {
  const tag = '<script id="' + id + '">'; const a = s.indexOf(tag); if (a < 0) return s;
  const b = s.indexOf('</script>', a); const src = fs.readFileSync(path.join(__dirname, file), 'utf8');
  return s.slice(0, a) + tag + '\n' + src + '\n' + s.slice(b);
}
{
  const { patch, ANCHORS } = require('./fx153shop.js');
  if (fs.existsSync(pagePath)) {
    let s = fs.readFileSync(pagePath, 'utf8');
    const a = s.indexOf('<script id="fx153shop">');
    if (a >= 0) { const b = s.indexOf('</script>', a); s = s.slice(0, a) + s.slice(b + '</script>'.length).replace(/^\n/, ''); }
    s = s.replace('<meta name="fx153shop" content="applied">\n', '');
    s = swapBlock(s, 'fx132shop', 'fx132shop_rt.js');
    const out = patch(s, rt);
    ok(out.includes('<script id="fx153shop">') && out.includes('<meta name="fx153shop" content="applied">'), 'injected');
    for (const id of ['fx132shop', 'fx133up', 'fx134gear']) ok(out.lastIndexOf('<script id="fx153shop">') > out.lastIndexOf('<script id="' + id + '">'), 'after ' + id);
    assert.throws(() => patch(out, rt), /already applied/); checks++;
    assert.throws(() => patch(s.replace('<script id="fx134gear">', '<script id="fx134gearX">'), rt), /anchor count 0/); checks++;
    assert.throws(() => patch(s, rt + '\nMath.random()'), /Math\.random/); checks++;
    console.log('patch ok:', ANCHORS.length, 'anchors, each exactly once; refuses twice, without fx134gear, with Math.random');
    s = null;
  } else console.log('no page: anchor check skipped');
  new Function(rt);
  ok(!/<\/script/i.test(rt), 'no closing script tag');
  ok(!/Math\.random/.test(rt), 'no Math.random');
  for (const bad of [/speechSynthesis/, /SpeechSynthesisUtterance/, /SpeechRecognition/, /getUserMedia/, /<input/i, /<textarea/i, /\beval\(/, /setInterval\(/, /\bILR\b/, /\bCEFR\b/, /contenteditable/i, /countdown/i, /localStorage/, /última oportunidad|last chance/i])
    ok(!bad.test(rt), 'banned in runtime: ' + bad);
  for (const m of rt.matchAll(/font-size:(\d+)px/g)) ok(+m[1] >= 12, 'font-size ' + m[1] + 'px');
  ok(/body:not\(\[data-input=pad\]\) \.s153pad\{display:none!important\}/.test(rt), 'glyph chips only in pad mode');
  for (const m of rt.matchAll(/\n(?:function|const|let) ([A-Za-z_$][\w$]*)/g)) ok(/^(s153|S153)/.test(m[1]), 'prefix: ' + m[1]);
  for (const m of rt.matchAll(/window\.([A-Za-z0-9_$]+)\s*=/g)) ok(/^(HZshop153|HZshop153_test)$/.test(m[1]), 'window name ' + m[1]);
  for (const n of ['"frames"', '"cardExtra"', '"rinconExtra"', '"pickerExtra"', '"stallExtra"', '"paid"']) ok(shRt.includes('s132shExt(' + n), 'fx132shop calls ext ' + n);
  ok(!shRt.includes('mañana le pago'), 'n_bag: the wrong reply no longer contradicts a vendor who sells on credit');
  /* Spanish rules on every string literal */
  const strs = [...rt.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].map(m => m[1]);
  for (const t of strs) {
    ok(!/se[ñn]ora\s+Rina|doña|\bparcer?o?\b|h[áa]gale|vosotros|zumo|¡Vale|\bpuls[ae]\b|¿Qué más,? pues/i.test(t), 'banned form: ' + t);
    if (/Rina/.test(t)) ok(!/Baye/.test(t), 'Rina and Baye never in one line: ' + t);
  }
  console.log('runtime parses, no Math.random, no TTS / mic / typing / timers, 12 px minimum, s153 prefix, Spanish rules, extension points wired');
}

/* ---- the stub game ---- */
function makeCtx(opt) {
  opt = opt || {};
  const log = { toasts: [], saves: 0, world: 0, ans: [], bus: [], gain: [] };
  const LS = {}; const CS = { p: {} }; for (const w of ['emily', 'rina', 'baye', 'tari', 'fredo', 'tachi']) CS.p[w] = { gift: null };
  const view = { hidden: false, html: '', set innerHTML(h) { this.html = h; }, get innerHTML() { return this.html; },
    querySelector(sel) { if (sel === '#s132shRoot') return this.html.includes('id="s132shRoot"') ? { contains: () => true, querySelectorAll: () => [] } : null;
      if (sel === '#s153Root') return this.html.includes('id="s153Root"') ? {} : null;
      if (sel === '#s153Mand') return this.html.includes('id="s153Mand"') ? {} : null;
      if (sel === '.stack' && this.html.includes('class="stack"')) { const v = this; return { querySelector: () => ({ insertAdjacentHTML(p, h) { v.html = v.html.replace('</h1></div>', '</h1></div>' + h); } }) }; }
      return null; },
    querySelectorAll() { return []; } };
  const body = { attrs: {}, setAttribute(k, v) { this.attrs[k] = String(v); }, removeAttribute(k) { delete this.attrs[k]; } };
  const ctx = {
    console: { log: console.log, warn: (...a) => { log.warn = (log.warn || []).concat([a.join(' ')]); } }, Date, Math, JSON, Set, Map, Array, Object, String, RegExp, Error, Number, isFinite, Symbol, Promise,
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: f => f(), addEventListener() {},
    document: { head: { insertAdjacentHTML(p, h) { log.css = (log.css || '') + h; } }, body, hidden: false, addEventListener() {}, activeElement: null,
      getElementById: id => id === 'view' ? view : null, createElement: () => ({}) },
    HZvm88: {}, HZbr90: { ans: (...a) => log.ans.push(a) },
    HZbus: { on: (e, f) => (LS[e] = LS[e] || []).push(f), emit: (e, p) => { log.bus.push([e, p]); (LS[e] || []).forEach(f => f(p)); } },
    HZconfianza129: { gain: (w, n, why) => { log.gain.push([w, n, why]); return { who: w, n }; }, state: () => CS },
    HZpesca129: { give() { return true; }, state: () => ({ bag: {}, don: {}, n: 0 }) },
    HZpesca129_test: { F: { par: null }, paramsS: () => ({}), FISH: [], BY: {} },
    HZspice132: { state: () => ({ style: true }), shop: { breakOne() { return null; }, setWin(b, ms) { return ms; } }, locks: { pick: () => [] } },
    HZpandilla129: { active: () => null },
    view, __L: log, __DAY: opt.day || '2026-12-12'
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(`
    var st=${JSON.stringify(opt.st || { cash: 2000, hp: 40, xp: 100, items: { coffee: 2, intel: 3, hook: 0, wingman: 0, mre: 0, net: 0 }, boost: { revive: 0 }, look: { own: [] } })};
    let screen=null;var mode="world";var battle=null;var P={x:10,y:10,dir:"down"};var MAP=["..."];let shopTab="gear";
    const maxHP=()=>40;
    function today(){return __DAY}
    function save(){__L.saves++} function toast(t){__L.toasts.push(t)} function popText(){} function updHud(){}
    var sfx={ok(){},tap(){},cash(){},no(){}};
    function gainCash(n){st.cash+=n} function gainXP(n){st.xp+=n}
    function openScreen(fn){mode="screen";screen=fn;view.hidden=false;fn()}
    function toWorld(){mode="world";screen=null;view.hidden=true;__L.world++}
    function renderOrders(){view.innerHTML='<div class="stack"><div class="row"><h1>Today'+String.fromCharCode(39)+'s mandados</h1></div><div class="win">quests</div></div>'}
    function renderShop(){view.innerHTML='<div class="stack"><h1 class="pix">La Tienda</h1></div>'}
    function dealCode(){return ""} function wildEncounter(){} function arrive98(){} function startBattle(){} function renderBattle(){} function renderMenu(){}
  `, ctx);
  vm.runInContext(shRt, ctx);
  vm.runInContext(rt, ctx);
  const run = code => vm.runInContext(code, ctx);
  return { ctx, log, T: ctx.HZshop153_test, SH: ctx.HZshop132_test, run, view, CS };
}
const buy = (c, id, right) => { const SH = c.SH; ok(SH.s132shStartEx(id), 'start ' + id); const E = SH.S132SH.ex; const i = E.fr.opts.findIndex(o => right ? o.ok : !o.ok); SH.s132shPick(i >= 0 ? i : 0); SH.s132shExDone(); };

/* ---- 1. install ---- */
const c = makeCtx(); const { T, SH, view } = c;
{
  const L = SH.S132SH_BY.cuaderno153;
  ok(L && L.st === 'nelly' && L.pr === 40 && L.one && L.k === 'perm153' && !/libreta/i.test(L.es + L.en + L.d.join(' ')), 'cuaderno: Seño Nelly, $40, one time, not called «Libreta» (the game has its own)');
  ok(c.ctx.renderOrders.__s153 === 1, 'the Mandados screen (renderOrders) is chained');
  ok(typeof c.ctx.HZshop132_ext.paid === 'function' && typeof c.ctx.HZshop132_ext.pickerExtra === 'function', 'extension handlers installed');
  ok(!c.log.warn || !c.log.warn.some(w => /^shop: /.test(w)), 'no install warnings: ' + (c.log.warn || []).join(' | '));
  console.log('install ok: cuaderno item, six handlers, renderOrders chained');
}

/* ---- 2. errand data ---- */
{
  eq(T.S153_W.slice().sort(), ['baye', 'emily', 'fredo', 'rina', 'tachi', 'tari'], 'six family members');
  for (const w of T.S153_W) {
    eq(T.S153_REQ[w].length, 3, w + ': 3 requests');
    for (const r of T.S153_REQ[w]) {
      const it = SH.S132SH_BY[r[0]]; ok(it, 'item ' + r[0]);
      ok(/^(gift|food)$/.test(it.k) && it.stock === 'always' && !it.cl && !it.one, 'an always-there bag item: ' + r[0]);
      ok(T.S153_EF[it.st], 'its stall asks «¿es un encargo?»: ' + it.st);
      ok(r[3].includes(SH.S132SH_V[it.st].who), 'the request names the vendor: ' + r[3]);
      ok(r[3].length && r[4].length && r[1].length && r[2].length, 'all four texts');
    }
    ok(T.S153_THX[w] && T.S153_PAY[w] && T.S153_NM[w] && T.S153_DE[w] && T.S153_VOC[w], w + ': thanks, pay, names');
    if (w === 'rina' || w === 'baye') for (const r of T.S153_REQ[w]) { ok(SH.S132SH_BY[r[0]].k === 'gift', 'it can travel by post: ' + r[0]); ok(/m[aá]nd/i.test(r[3]) && !/tráeme|me traes/i.test(r[3]), 'they ask you to send it: ' + r[3]); }
  }
  const seen = new Set();
  for (let i = 0; i < 60; i++) { const d = new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10); eq(T.s153Today(d), T.s153Today(d), 'same date, same errand'); seen.add(T.s153Today(d).w); }
  eq(seen.size, 6, '60 days reach all six people');
  ok(/Florida/.test(T.S153_FAR.rina[0]) && /Baye te escribe/.test(T.S153_FAR.baye[0]) && !T.S153_FAR.tachi && !T.S153_FAR.emily, 'Rina writes from Florida, Baye writes (only ever by phone); the rest hand it over');
  /* Baye is never placed: no country, city, house, yard or table in anything he says or that is said about him here */
  { const BP = /Líbano|Lebanon|Beirut|Cartagena|Florida|patio|yard|terraza|mesa|casa|house/i; ok(!BP.test(T.S153_FAR.baye.join(' ')), 'Baye message names no place');
    const bg = T.S153_BIG.find(x => x[0] === 'baye'); ok(bg && !/Líbano|Lebanon/.test(bg[1].d.join(' ')), 'Baye big gift names no country');
    ok(!/patio|yard|Líbano|Lebanon/.test(JSON.stringify(T.S153_BIGTHX && T.S153_BIGTHX.baye || '')), 'Baye thanks names no place'); }
  ok(/mand/.test(T.S153_PAY.rina[0]) && /mand/.test(T.S153_PAY.baye[0]), 'Rina and Baye send the money');
  console.log('errand data ok: 18 requests, all buyable, one a day from the date');
}

/* ---- 3. accept, buy, hand over ---- */
{
  const m = T.s153M(); eq(m.st, 'oferta', 'a new day offers an errand');
  const r = T.s153Req(m), it = SH.S132SH_BY[r[0]], ud = !!T.S153_UD[m.w];
  SH.s132shPicker(); ok(view.html.includes('data-s153a="ask"'), 'the picker shows the errand note');
  ok(T.s153Start('ask', null), 'ask opens'); const fr = T.S153.ex.fr;
  ok(view.html.includes('id="s153Root"') && view.html.includes('aria-label="Volver · back"') && view.html.includes('data-pd130b="1"'), 'pad: a back button');
  eq(fr.opts.length, 3, '3 replies'); const right = fr.opts.find(o => o.ok).t;
  const far = !!T.S153_FAR[m.w];
  ok(far ? /se l[oa]s? mando/.test(right) : ud ? /se l[oa]s? traigo/.test(right) : /te l[oa]s? traigo/.test(right), 'register of the right reply (' + m.w + ')');
  ok(fr.opts.every(o => !/[A-Za-z]+ing\b|\bthe\b/.test(o.t)), 'replies are Spanish only');
  T.s153Answer(fr.opts.findIndex(o => !o.ok));
  eq(T.s153M().st, 'pedido', 'accepted even after a miss');
  ok(c.log.ans.some(a => a[0] === 's153:' + fr.fid && a[2] === false), 'the miss is reported to HZbr90');
  ok(c.log.bus.some(([e, p]) => e === 'p122' && p.mod === 'tienda' && p.ok === false), 'and on HZbus p122');
  ok(view.html.includes('Así se dice') && view.html.includes('📝 Tu mandado') && view.html.includes('Mandados'), 'gentle recast, then what to get, on the Mandados list');
  c.run('__DAY="2026-12-20"'); ok(T.s153M().st === 'pedido' && T.s153M().w === m.w, 'an accepted errand never expires');
  SH.s132shPicker(); ok(view.html.includes('data-s153a="stall"'), 'the note points to the stall');
  ok(!T.s153Start('give', null), 'nothing to hand over yet');
  /* the wrong stall says where to go, the right one marks the card */
  const other = SH.S132SH_STALLS.find(k => k !== it.st); SH.S132SH.stall = other; SH.s132shStallView(); ok(view.html.includes('no es aquí'), 'wrong stall: where to go');
  SH.S132SH.stall = it.st; SH.s132shStallView(); ok(view.html.includes('Aquí está el mandado') && view.html.includes('s153tag'), 'right stall: note and card tag');
  /* buying it: the errand frame */
  c.run('st.cash=500'); ok(SH.s132shStartEx(it.id), 'buy the errand item'); const sf = SH.S132SH.ex.fr;
  ok(/^e_/.test(sf.fid) && sf.right.includes(SH.S132SH_FAM[m.w].said), 'the vendor asks who it is for: ' + sf.right);
  SH.s132shPick(sf.opts.findIndex(o => o.ok)); SH.s132shExDone(); ok(T.s153Bag(it.id) >= 1, 'bought');
  /* another item at that stall gets the normal frames */
  const plain = SH.S132SH_ITEMS.find(x => x.st === it.st && x.id !== it.id && x.stock === 'always' && !x.one && !x.cl && !x.spice);
  ok(SH.s132shStartEx(plain.id) && !/^e_/.test(SH.S132SH.ex.fr.fid), 'other items keep their own frames'); SH.s132shCancel();
  /* hand it over */
  c.ctx.HZshop132.rincon(); ok(view.html.includes('data-s153a="give"'), 'Tu rincón offers the hand-over');
  { const btn = view.html.slice(view.html.indexOf('data-s153a="give"')); const b1 = btn.slice(0, btn.indexOf('</button>'));
    ok(!b1.includes(it.es) && !b1.includes(it.en) && !b1.includes(it.ic), 'the delivery button never names the item'); }
  SH.s132shPicker(); { const btn = view.html.slice(view.html.indexOf('data-s153a="give"')); ok(view.html.includes('data-s153a="give"') && !btn.slice(0, btn.indexOf('</button>')).includes(it.es), 'nor on the picker'); }
  const cash0 = c.run('st.cash'), bag0 = T.s153Bag(it.id);
  ok(T.s153Start('give', null), 'give opens'); const gf = T.S153.ex.fr;
  ok(far ? /Ahorita se (lo|la|las) mando\.$/.test(gf.right) : ud ? /me pidió\.$/.test(gf.right) : /me pediste\.$/.test(gf.right), 'register on the hand-over: ' + gf.right);
  ok(!gf.line.includes(r[1].split(' ').slice(1).join(' ')), 'the question does not say what it was: ' + gf.line);
  { const pre = view.html.slice(0, view.html.indexOf('s153opts')); ok(!pre.includes(it.es) && !pre.includes(r[1]), 'nothing above the replies names the item'); }
  ok(gf.right.includes(r[1]), 'the right reply names the right thing');
  const wr = gf.opts.filter(o => !o.ok); eq(wr.length, 2, 'two wrong replies');
  ok(wr.some(o => !o.t.includes(r[1])), 'one names another thing'); ok(wr.some(o => o.t.includes(r[1])), 'one has the right thing in the wrong register');
  if (far) ok(view.html.includes(T.S153_FAR[m.w][0]), 'Rina / Baye write from far away');
  T.s153Answer(gf.opts.findIndex(o => o.ok));
  eq(c.run('st.cash'), cash0 + it.pr + 5, 'the price back plus $5 «las vueltas»'); eq(T.s153Bag(it.id), bag0 - 1, 'one handed over');
  ok(c.log.gain.some(g => g[0] === m.w && g[1] === 3 && g[2] === 's153:mandado'), '+3 trust'); eq(c.CS.p[m.w].gift, c.run('today()'), 'it uses today\'s one-gift slot');
  eq(T.s153M().st, 'hecho', 'done'); ok(view.html.includes('las vueltas'), 'they pay with «las vueltas»');
  ok(!T.s153Start('give', null) && !T.s153Start('ask', null), 'one errand a day');
  SH.s132shPicker(); ok(view.html.includes('Mandado de hoy listo'), 'the picker says it is done');
  c.run('__DAY="2026-12-21"'); eq(T.s153M().st, 'oferta', 'tomorrow brings a new one');
  T.s153Back(); console.log('errand flow ok: accept (a miss still accepts), wrong / right stall, forced frame, hand-over pays, one a day');
}

/* ---- 4. more talk: price frames and Cliente fijo frames ---- */
{
  for (const n of [1, 7, 9, 12, 15, 18, 25, 33, 40, 60, 75, 99, 150, 1200, 2400]) {
    const a = T.s153Near(n); eq(a.length, 2, '2 look-alikes for ' + n); ok(!a.includes(n) && a[0] !== a[1] && a.every(x => x > 0), 'distinct for ' + n);
  }
  eq(T.s153Near(12)[0], 2, 'doce / dos'); eq(T.s153Near(60)[0], 70, 'sesenta / setenta'); eq(T.s153Near(25)[0], 52, 'veinticinco / cincuenta y dos');
  for (const k of ['nelly', 'chepe', 'yeison', 'dionisia']) {
    const it = SH.S132SH_ITEMS.find(x => x.st === k && x.pr < 100);
    const F = SH.s132shFrames(it.id, it.pr, false), cu = F.find(f => /_price$/.test(f.fid));
    ok(cu, 'price frame at ' + k); eq(F.filter(f => /_price$|_cuanto$/.test(f.fid)).length, 1, 'one price frame per stall, upgraded in place');
    ok(cu.opts.every(o => o.t.startsWith('¿')), 'every option is a number echo'); ok(!/\d/.test(cu.en) && !/hear/i.test(cu.en), 'the English sub-line hides the number and claims no listening');
    eq(new Set(cu.opts.map(o => o.t)).size, cu.opts.length, 'three different echoes');
    ok(cu.right.startsWith('¿' + SH.s132shNum(it.pr).charAt(0).toUpperCase()), 'the echo is the real price in words');
  }
  const has = (k, id, fid) => SH.s132shFrames(id, 12, false).some(f => f.fid === fid);
  c.run('st.s132shop.buy.nelly=0'); ok(!has('nelly', 'coffee', 'n_fiao'), 'level 1: no n_fiao');
  c.run('st.s132shop.buy.nelly=5'); ok(has('nelly', 'coffee', 'n_fiao') && !has('nelly', 'coffee', 'n_familia'), 'level 2 opens n_fiao only');
  c.run('st.s132shop.buy.nelly=15'); ok(has('nelly', 'coffee', 'n_familia'), 'level 3 opens n_familia');
  for (const k of Object.keys(T.S153_LV)) for (const f of T.S153_LV[k]) { ok(f[5].length >= 1 && !f[5].includes(f[4]), 'wrong replies differ from the right one: ' + f[1]); ok(T.s153PageOf(f[1]) === k, 'libreta page for ' + f[1]); }
  for (const k of Object.keys(T.S153_NUM)) ok(T.s153PageOf(T.S153_NUM[k][0]) === k, 'libreta page for ' + T.S153_NUM[k][0]);
  console.log('more talk ok: look-alike numbers, number hidden in English, level 2 / 3 frames');
}

/* ---- 5. la ñapa ---- */
{
  c.run('st.cash=900;st.s132shop.buy.dionisia=3;st.s132shop.bag.mangobiche=0;st.s132shop.bag.vasofruta=0');
  buy(c, 'vasofruta', true); eq(c.run('st.s132shop.bag.mangobiche|0'), 0, '4th buy: no ñapa');
  ok(SH.s132shStartEx('vasofruta'), '5th buy'); SH.s132shPick(0);
  eq(c.run('st.s132shop.bag.mangobiche|0'), 1, '5th buy: a mango biche'); ok(view.html.includes('ñapa'), 'the ñapa line shows'); SH.s132shExDone();
  c.run('st.s132shop.buy.dionisia=9;st.s132shop.bag.mangobiche=9'); buy(c, 'vasofruta', true); eq(c.run('st.s132shop.bag.mangobiche|0'), 9, 'never past the carry cap');
  /* Yeison gives a keychain he sells; Chepe gives a mojarra only on days he has it */
  c.run('st.s132shop.buy.yeison=4;st.s132shop.bag.avioncito=0'); buy(c, 'manilla', true); eq(c.run('st.s132shop.bag.avioncito|0'), 1, 'Yeison: a keychain from his own stall');
  const moj = SH.S132SH_BY.mojarra, chepeBuy = SH.S132SH_ITEMS.find(x => x.st === 'chepe' && x.stock === 'always' && !x.one && !x.cl && x.k !== 'sell' && x.pr < 60);
  const inSt = SH.s132shInStock(moj);
  c.run('st.s132shop.buy.chepe=4;st.s132shop.bag.mojarra=0'); buy(c, chepeBuy.id, true);
  eq(c.run('st.s132shop.bag.mojarra|0'), inSt ? 1 : 0, 'Chepe: mojarra ñapa only when it is in stock today (' + inSt + ')');
  console.log('ñapa ok: every 5th buy, capped, own stall, stock respected');
}

/* ---- 5b. los regalos grandes ---- */
{
  eq(T.S153_BIG.length, 6, 'six big gifts'); let sum = 0;
  for (const [w, o] of T.S153_BIG) { const it = SH.S132SH_BY[o.id]; ok(it && it.one && it.cl === 2 && it.k === 'big153' && it.pr >= 500, 'big gift item ' + o.id); sum += it.pr; ok(T.S153_BIGTHX[w] && T.S153_BIGQ[w], 'lines for ' + w); }
  eq(sum, 4500, 'a $4,500 sink in all');
  c.run('st.s132shop.buy.yeison=0;st.cash=5000'); eq(SH.s132shCheck('big_mochila').why, 'lock', 'locked before Cliente fijo 2');
  c.run('st.s132shop.buy.yeison=15'); buy(c, 'big_mochila', true); ok(c.run('st.s132shop.own').includes('big_mochila'), 'bought the mochila');
  eq(c.run('st.cash'), 4000, 'it cost $1,000');
  c.ctx.HZshop132.rincon(); ok(view.html.includes('data-s153a="big"'), 'Tu rincón offers the hand-over');
  ok(T.s153Start('big', null, 'big_mochila'), 'big gift opens'); const bf = T.S153.ex.fr;
  eq(bf.right, "Es un regalo pa' ti, Emily.", 'tú with Emily');
  const g0 = c.log.gain.length; T.s153Answer(bf.opts.findIndex(o => !o.ok));
  ok(c.log.gain.slice(g0).some(g => g[0] === 'emily' && g[1] === 6 && g[2] === 's153:regalo'), 'a miss still gives +6 trust');
  ok(view.html.includes('Así se dice') && view.html.includes('mochila wayuu'), 'recast, then her thanks');
  ok(!T.s153Start('big', null, 'big_mochila'), 'one hand-over per gift'); c.ctx.HZshop132.rincon(); ok(!view.html.includes('data-s153a="big"'), 'button gone');
  c.run('st.s132shop.buy.nelly=15'); buy(c, 'big_virgen', true); const rf = T.s153BigFr('big_virgen');
  eq(rf.right, "Es un regalo pa' usted, señorita Rina.", 'usted with Señorita Rina');
  ok(rf.opts.some(o => o.t === "Es un regalo pa' ti, señorita Rina."), 'the tú form is the wrong reply');
  T.s153Back(); console.log('big gifts ok: locked at level 1, $4,500 in all, register per person, once each, a miss still lands');
}
/* ---- 5c. an errand item you already carried pays only «las vueltas» ---- */
{
  const c3 = makeCtx({ day: '2026-12-14' }); const T3 = c3.T, SH3 = c3.SH;
  const m = T3.s153M(); T3.s153Start('ask', null); T3.s153Answer(T3.S153.ex.fr.opts.findIndex(o => o.ok)); T3.s153Back();
  const r = T3.s153Req(T3.s153M()); c3.run('st.s132shop.bag.' + r[0] + '=1');
  const cash0 = c3.run('st.cash'); ok(T3.s153Start('give', null), 'give from what you carried'); T3.s153Answer(T3.S153.ex.fr.opts.findIndex(o => o.ok));
  eq(c3.run('st.cash'), cash0 + 5, 'carried (or ñapa) item: only $5 «las vueltas», never the price');
  T3.s153Back(); console.log('errand pay ok: price back only when bought for the errand (' + m.w + ')');
}

/* ---- 6. the libreta ---- */
{
  const s = T.s153S();
  ok(Object.keys(s.lib).length >= 3, 'it logged lines before you own it');
  ok(s.lib.e_acepta_ud || s.lib.e_acepta_tu, 'errand lines logged'); ok(Object.keys(s.lib).some(f => /^e_(nelly|yeison|dionisia)$/.test(f)), 'stall errand frame logged through HZbus');
  eq(T.s153LibCount().all, 38, '38 lines without Don Ruperto');
  ok(!T.s153LibOwned(), 'not owned yet'); c.ctx.HZshop132.rincon(); ok(!view.html.includes('data-s153a="lib"'), 'no cuaderno button before buying');
  c.run('st.cash=900'); buy(c, 'cuaderno153', true); ok(T.s153LibOwned(), 'bought the cuaderno');
  c.ctx.HZshop132.rincon(); ok(view.html.includes('data-s153a="lib"'), 'Tu rincón opens it');
  ok(!/libreta/i.test(view.html), 'Tu rincón never says «libreta»');
  T.s153Act('lib'); ok(view.html.includes('📔 El cuaderno de Seño Nelly') && view.html.includes('s153ent') && view.html.includes('Todavía no la has contestado'), 'pages, answered and unanswered lines');
  ok(view.html.includes('aria-label="Volver · back"') && !/libreta/i.test(view.html), 'pad back on the cuaderno, no «libreta»');
  const L = T.S153_LIB.find(p => p[0] === 'yeison')[1];
  L.forEach(f => T.s153Rec({ fid: f, line: 'x', en: 'x', right: 'y' }, true));
  eq(T.s153S().stamp.yeison, 1, 'a full page earns its stamp');
  const n0 = c.log.toasts.filter(t => t.includes('Página completa')).length; T.s153Rec({ fid: L[0], line: 'x', en: 'x', right: 'y' }, true);
  eq(c.log.toasts.filter(t => t.includes('Página completa')).length, n0, 'the stamp toast shows once');
  c.run('HZshop132_test.S132SH_STALLS.push("ruperto")'); eq(T.s153LibCount().all, 42, '42 lines with Don Ruperto'); c.run('HZshop132_test.S132SH_STALLS.pop()');
  T.s153Back(); console.log('cuaderno ok: logs from install, count, stamp once, opens from Tu rincón');
}

/* ---- 6b. the Mandados screen (Y) shows the same family Mandado: one system, no second list ---- */
{
  const d = makeCtx({ day: '2026-12-15' }); const T4 = d.T;
  d.run('openScreen(renderOrders)'); ok(!d.view.html.includes('s153Mand'), 'a brand-new save: no family Mandado yet (no purchase)');
  d.run('st.s132shop=st.s132shop||{};HZshop132_test.s132shS();st.s132shop.buy.nelly=1;st.ob96={s:1}'); d.run('renderOrders()'); ok(!d.view.html.includes('s153Mand'), 'HUD stage 1: Mandados not introduced yet, nothing added');
  d.run('st.ob96.s=2'); d.run('renderOrders()');
  eq(d.view.html.split('id="s153Mand"').length - 1, 1, 'stage 2 + a purchase: the box shows once, on the Mandados screen');
  ok(d.view.html.indexOf('s153Mand') > d.view.html.indexOf('</h1>') && d.view.html.includes('quests'), 'under the screen\'s own title; its own content stays');
  ok(d.view.html.includes('Mandado de la familia') && d.view.html.includes('data-s153a="ask" data-s153v="mand"'), 'the offer opens from Mandados');
  d.run('renderOrders()'); eq(d.view.html.split('id="s153Mand"').length - 1, 1, 'once per draw');
  T4.s153Act('ask', 'mand'); ok(d.view.html.includes('id="s153Root"'), 'the request opens'); T4.s153Answer(0); T4.s153Act('done');
  ok(d.view.html.includes('mandados') && d.view.html.includes('s153Mand'), 'Seguir goes back to the Mandados screen');
  ok(d.view.html.includes('Mandado de ' + T4.S153_DE[T4.s153M().w]), 'which now lists the accepted Mandado');
  d.run('st.ob96.s=1'); d.run('renderOrders()'); ok(d.view.html.includes('s153Mand'), 'an accepted Mandado always shows there');
  const strs = [...rt.matchAll(/(["`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)].map(m => m[2]).join(' ');
  ok(!/encargo de hoy|El encargo/i.test(strs), 'no second «encargo» system name in the UI');
  console.log('Mandados ok: one box on the Y screen, gated like ui96, returns there');
}

/* ---- 6c. the one-gift-a-day slot is shared: no extra daily Confianza ---- */
{
  const e = makeCtx({ day: '2026-12-16' }); const T5 = e.T; const m = T5.s153M();
  T5.s153Start('ask', null); T5.s153Answer(0); T5.s153Back();
  const r = T5.s153Req(T5.s153M()); e.run('st.s132shop.bag.' + r[0] + '=1');
  e.CS.p[m.w].gift = e.run('today()');   /* a gift was already given today */
  e.ctx.HZshop132.rincon(); ok(/already gave .* gift today/.test(e.view.html), 'the delivery button says so before you deliver');
  const g0 = e.log.gain.length, cash0 = e.run('st.cash');
  ok(T5.s153Start('give', null), 'you can still deliver'); T5.s153Answer(T5.S153.ex.fr.opts.findIndex(o => o.ok));
  eq(e.log.gain.length, g0, 'no extra trust today'); eq(e.run('st.cash'), cash0 + 5, 'the change still comes');
  ok(e.view.html.includes('Hoy ya le diste un regalo'), 'and the screen explains it'); T5.s153Back();
  /* big gifts share it too */
  e.run('st.s132shop.buy.yeison=15;st.cash=5000'); buy(e, 'big_guayos', true); e.CS.p.fredo.gift = e.run('today()');
  ok(!T5.s153Start('big', null, 'big_guayos'), 'a big gift waits when the slot is used'); e.ctx.HZshop132.rincon();
  ok(/data-s153a="big" data-s153v="big_guayos" disabled/.test(e.view.html) && e.view.html.includes('mañana'), 'its button says tomorrow');
  e.run('__DAY="2026-12-17"'); e.CS.p.fredo.gift = null; ok(T5.s153Start('big', null, 'big_guayos'), 'next day it opens'); T5.s153Answer(0);
  ok(e.log.gain.some(g => g[0] === 'fredo' && g[1] === 6) && e.CS.p.fredo.gift === '2026-12-17', '+6 and the slot is used'); T5.s153Back();
  console.log('gift slot ok: Mandado and big gift use the one-gift-a-day slot');
}

/* ---- 6d. Rina (Florida) and Baye (by message, no place): they write, you send; never side by side ---- */
{
  const days = w => { for (let i = 0; i < 90; i++) { const d = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10); const t = T.s153Today(d); if (t.w === w) return d; } };
  for (const w of ['rina', 'baye']) {
    const g = makeCtx({ day: days(w) }); const T6 = g.T; eq(T6.s153M().w, w, 'a day for ' + w);
    T6.s153Start('ask', null); ok(g.view.html.includes(T6.S153_FAR[w][0]), w + ': the request is a message from far away');
    const af = T6.S153.ex.fr; ok(/se l[oa]s? mando/.test(af.opts.find(o => o.ok).t) && !/traigo/.test(af.opts.map(o => o.t).join(' ')), w + ': you send it, never «traigo»');
    T6.s153Answer(0); T6.s153Back(); const r = T6.s153Req(T6.s153M()); g.run('st.s132shop.bag.' + r[0] + '=1');
    g.ctx.HZshop132.rincon(); ok(g.view.html.includes('Mándaselo'), w + ': the button says send');
    T6.s153Start('give', null); const gf = T6.S153.ex.fr; ok(gf.fid === 'e_manda_ud' && /mando/.test(gf.right) && !/trajiste/.test(gf.line), w + ': delivery by post: ' + gf.right);
    T6.s153Answer(gf.opts.findIndex(o => o.ok)); ok(/mandé/.test(g.view.html), w + ': they send the money'); T6.s153Back();
  }
  const h = makeCtx({ day: '2026-12-18' }); h.run('st.s132shop=st.s132shop||{};HZshop132_test.s132shS();st.s132shop.own.push("big_virgen","big_radio")');
  const m = h.T.s153M(); m.st = 'hecho';
  h.ctx.HZshop132.rincon(); const a = h.view.html.includes('big_virgen'), b = h.view.html.includes('big_radio');
  ok(a !== b, 'Rina\'s and Baye\'s big gifts never show together');
  ok(h.view.html.includes('📦 Mandárselo a'), 'a big gift for Rina or Baye is sent, not handed over');
  h.T.s153Start('big', null, a ? 'big_virgen' : 'big_radio'); ok(/me llegó un paquete de Cartagena/.test(h.T.S153.ex.fr.line), 'they answer the package that arrived');
  h.T.s153Answer(0); h.T.s153Back(); h.ctx.HZshop132.rincon(); ok(h.view.html.includes(a ? 'big_radio' : 'big_virgen'), 'the other one shows after');
  console.log('far family ok: Rina and Baye write and you send; never on one screen');
}

/* ---- 7. an old save without st.s153 ---- */
{
  const c2 = makeCtx({ st: { cash: 50, hp: 40, items: {}, boost: {}, look: { own: [] }, s132shop: { v: 1, own: ['nasa'], buy: { nelly: 7 }, bag: { panela: 2 } } } });
  const s = c2.T.s153S(); ok(s && s.v === 1 && s.m && s.lib, 'state created'); eq(c2.run('st.s132shop.own'), ['nasa'], 'shop state untouched');
  ok(c2.T.s153M().st === 'oferta', 'an old save gets today\'s offer');
  console.log('old save ok');
}

console.log('fx153shop test: ' + checks + ' checks passed');
