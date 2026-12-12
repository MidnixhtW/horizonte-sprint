/* fx132shop test: strips any fx132shop block from a copy of cur/emp.html, applies tools/fx132shop.js in memory (anchors, single apply,
   order after fx130pad / fx132spice), parse-checks tools/fx132shop_rt.js, then runs it in a vm with stub game globals.
   Checks: the Oferta is the same for the same date (pinned for the day, 25% off, once a day); consumables cap at 9 (and the other caps);
   a missed reply still completes the purchase (and is reported ok:false); Ⓑ before paying costs nothing; no Math.random in the runtime;
   no chance item in the shop item list or the rendered stalls; frames never repeat twice in a row; Spanish-only reply options; register
   (usted with Nelly / Chepe / elders, tú with Yeison); banned words; Rina and Baye never in one line; number words; cliente levels;
   Termo, Bollo, Bajo perfil, Sardina / Nylon, bus fare, gifts, earnings log, wish line, pad markup (tabs, back, buttons, 12 px).
   s132b: La palenquera (items, tab, frames, usted + «mi amor», cocadas, fruit), the lock key and charged tinto calling HZspice132.shop
   (stub and the real fx132spice runtime), selling fish (never a needed or last one), «Nuevo», Catálogo, «Lo más pedido», rods, new gifts.
   Usage: node tools/fx132shop_test.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const rt = fs.readFileSync(path.join(__dirname, 'fx132shop_rt.js'), 'utf8');
const spiceRt = fs.readFileSync(path.join(__dirname, 'fx132spice_rt.js'), 'utf8');

/* ---- 0. the build step, in memory, on a copy of the current page ---- */
{
  const { patch, ANCHORS } = require('./fx132shop.js');
  const page = path.join(root, 'cur/emp.html');
  if (fs.existsSync(page)) {
    let s = fs.readFileSync(page, 'utf8');
    /* strip an earlier fx132shop block so the test always runs against the base */
    const a = s.indexOf('<script id="fx132shop">');
    if (a >= 0) { const b = s.indexOf('</script>', a); s = s.slice(0, a) + s.slice(b + '</script>'.length).replace(/^\n/, ''); }
    s = s.replace('<meta name="fx132shop" content="applied">\n', '');
    assert(!s.includes('<script id="fx132shop">'), 'stripped');
    const out = patch(s, rt);
    assert(out.includes('<script id="fx132shop">') && out.includes('<meta name="fx132shop" content="applied">'), 'injected');
    assert(out.lastIndexOf('<script id="fx132shop">') > out.lastIndexOf('<script id="fx130pad">'), 'after fx130pad');
    if (out.includes('<script id="fx132spice">')) assert(out.lastIndexOf('<script id="fx132shop">') > out.lastIndexOf('<script id="fx132spice">'), 'after fx132spice');
    assert.throws(() => patch(out, rt), /already applied/);
    console.log('patch ok:', ANCHORS.length, 'anchors, each exactly once');
    s = null;
  } else console.log('no cur/emp.html: anchor check skipped');
  new Function(rt);
  assert(!/<\/script/i.test(rt), 'no closing script tag');
  assert(!/Math\.random/.test(rt), 'no Math.random in the runtime');
  for (const bad of [/speechSynthesis/, /SpeechRecognition/, /getUserMedia/, /<input/i, /<textarea/i, /\beval\(/, /setInterval\(/, /\bILR\b/])
    assert(!bad.test(rt), 'banned in runtime: ' + bad);
  /* 12 px minimum */
  for (const m of rt.matchAll(/font-size:(\d+)px/g)) assert(+m[1] >= 12, 'font-size ' + m[1] + 'px');
  assert(/body:not\(\[data-input=pad\]\) \.s132shpad\{display:none!important\}/.test(rt), 'glyph chips only in pad mode');
  console.log('runtime parses, no Math.random, no banned APIs, 12 px minimum');
}

/* ---- the stub game ---- */
const FISH = [{ id: 'mojarra', es: 'la mojarra', en: 'mojarra', k: 'pez', ic: '🐟', p: 8 }, { id: 'sierra', es: 'la sierra', en: 'Spanish mackerel', k: 'pez', ic: '🐟', p: 20 },
  { id: 'cangrejo', es: 'el cangrejo', en: 'crab', k: 'pez', ic: '🦀', p: 9 }, { id: 'chancleta', es: 'una chancleta', en: 'a flip-flop', k: 'cosa', ic: '🩴', p: 1 }];
const FISHBY = {}; FISH.forEach(f => { FISHBY[f.id] = f; });
function makeCtx(day, opt) {
  opt = opt || {};
  const log = { toasts: [], saves: 0, br: [], bus: [], world: 0, gains: [], gives: [], enc: 0, arrive: 0, menu: 0, spice: [] };
  const view = { hidden: false, html: '', set innerHTML(h) { this.html = h; }, get innerHTML() { return this.html; },
    querySelector(sel) { if (sel === '#s132shRoot') return this.html.includes('id="s132shRoot"') ? { contains: () => true, querySelectorAll: () => [] } : null; return null; },
    querySelectorAll: () => [] };
  const conf = { p: { emily: {}, rina: {}, baye: {}, tachi: {}, tari: {}, fredo: {} } };
  const talk = { phase: 'ask', pick: null, tinto: false, conf: 0, started: false };
  const ctx = {
    console: opt.spice ? { log: console.log, warn() {} } : console, Date, Math, JSON, Set, Array, Object, String, RegExp, Error, Number, isFinite,
    setTimeout: () => 0, clearTimeout() {},
    addEventListener() {},
    document: { head: { insertAdjacentHTML() {} }, body: { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; } },
      addEventListener() {}, getElementById: id => id === 'view' ? view : null, activeElement: null },
    HZvm88: {},
    HZbr90: { ans: (...a) => log.br.push(a) },
    HZbus: { emit: (e, p) => log.bus.push([e, p]) },
    HZconfianza129: { gain: (w, n, why) => { log.gains.push([w, n, why]); return { who: w, n }; }, state: () => conf },
    HZpesca129: { give: (id, n) => { log.gives.push([id, n]); return true; }, state: () => ctx.st.s129 || (ctx.st.s129 = { bag: {}, don: {}, n: 0 }) },
    HZpesca129_test: { F: { par: null }, paramsS: (f, s) => ({ win: 1500, zone: .34, slack: 1, pulls: 2 }), FISH, BY: FISHBY },
    HZspice132: { state: () => ctx.__spiceS, shop: { breakOne: b => { log.spice.push(['break', b.key || b.mode]); const L = b.s132 && b.s132.locks, l = L && L.find(x => !x.broken); if (!l) return null; l.broken = true; return l.t; },
      setWin: (b, ms) => { log.spice.push(['win', ms]); (b.s132 = b.s132 || {}).winMs = ms; return ms; } } }, __spiceS: { style: true },
    HZpandilla129: { active: () => ctx.__partner },
    HZbarrio129_test: { SECB: [], S: () => ({ sec: {} }) },
    view, __L: log, __talk: talk, __conf: conf, __partner: null, __DAY: day || '2026-12-11'
  };
  ctx.HZpandilla129_test = { P129: { talk: null }, consts: { P129_CONF: 3, P129_TINTO: 5 }, p129talkView() { log.tv = (log.tv || 0) + 1; },
    p129tinto() { const T = this.P129.talk; if (!T || T.tinto || T.conf >= 3) return false; if ((ctx.st.cash | 0) < 5) return false; ctx.st.cash -= 5; T.tinto = true; T.conf++; return true; } };
  if (opt.spice || opt.noSpice) delete ctx.HZspice132;
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(`
    var st={cash:1000,hp:30,xp:100,items:{coffee:0,intel:0,hook:0,wingman:0,mre:0,net:0},boost:{revive:0,xp:0,cash:0},look:{own:["ocp","patrol"],uni:"ocp",hat:"patrol"}};
    let screen=null;var mode="world";var battle=null;var P={x:1,y:1,dir:"down"};var MAP=["...",".,.","..."];
    let shopTab="sup";
    const LOOKS={boonie:{n:"Sombrero de pescador",t:"hat",price:120},mess:{n:"Guayabera",t:"uni",price:500},abu:{n:"Camiseta",t:"uni",price:120},nvg:{n:"Gafas",t:"hat",price:0,bm:true}};
    const maxHP=()=>40;
    function today(){return __DAY}
    function save(){__L.saves++} function toast(t){__L.toasts.push(t)} function updHud(){}
    var sfx={ok(){},tap(){},cash(){}};
    function gainCash(n){st.cash+=n>0?n*2:n}
    function openScreen(fn){mode="screen";screen=fn;view.hidden=false;fn()}
    function toWorld(){mode="world";screen=null;view.hidden=true;__L.world++}
    function renderShop(){view.innerHTML='<div class="stack"><h1 class="pix">La Tienda</h1></div>';__L.legacy=(__L.legacy||0)+1}
    function dealCode(){return "g:pen"}
    function bmOffers(){return []}
    function wildEncounter(){__L.enc++}
    function arrive98(to,fast){__L.arrive++}
    function startBattle(cfg){battle=Object.assign({combo:0},cfg)}
    function renderBattle(){}
    function renderMenu(){__L.menu++}
  `, ctx);
  if (opt.pre) vm.runInContext(opt.pre, ctx);
  if (opt.spice) vm.runInContext(spiceRt, ctx);
  vm.runInContext(rt, ctx);
  return { ctx, log, T: ctx.HZshop132_test, view, talk, conf };
}
const run = (ctx, code) => vm.runInContext(code, ctx);
const same = (a, b, m) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m);

/* ---- 1. data: 30 items, 3 stalls, nothing that sells chance ---- */
{
  const { T, view } = makeCtx();
  assert.strictEqual(T.S132SH_ITEMS.length, 50, '50 items');
  const by = {}; T.S132SH_ITEMS.forEach(it => { by[it.st] = (by[it.st] || 0) + 1; assert(it.pr > 0 && Number.isInteger(it.pr), 'price ' + it.id);
    assert(it.es && it.en && it.d[0] && it.d[1] && it.fan[0] && it.fan[1], 'texts ' + it.id); });
  same(by, { nelly: 17, chepe: 12, yeison: 15, dionisia: 6 });
  const CH = T.S132SH_CHANCE;
  for (const bad of ['Care package', 'Mega Care Package (10-pack)', 'Silver scratch card', 'Gremlin lottery', 'Lottery 10-pack', 'Platinum mystery crate', 'Pase especial', 'Special pass'])
    assert(CH.test(bad), 'chance regex catches ' + bad);
  T.S132SH_ITEMS.forEach(it => assert(!CH.test([it.id, it.es, it.en, it.d.join(' '), it.fan.join(' ')].join(' ')), 'no chance item: ' + it.id));
  assert(!T.S132SH_ITEMS.some(it => /^(pass|xp|cash)/.test(it.id) || /voucher|vale de|bono/i.test(it.en + it.es)), 'no streak pass, no vouchers');
  /* every stall, rendered */
  for (const k of ['nelly', 'chepe', 'yeison', 'dionisia']) { T.S132SH.stall = k; T.s132shStallView(); assert(!CH.test(view.html.replace(/class="[^"]*"/g, '')), 'no chance text in ' + k); }
  console.log('data ok: 50 items (17/12/15/6), no chance');
}

/* ---- 2. Oferta del día: same for the same date, 25% off, once a day ---- */
{
  const a = makeCtx('2026-12-11'), b = makeCtx('2026-12-11');
  const oa = a.T.s132shOfd(), ob = b.T.s132shOfd();
  same(oa.pick, ob.pick, 'same date, same oferta');
  for (const k of ['nelly', 'chepe', 'yeison', 'dionisia']) assert(oa.pick[k] && a.T.S132SH_BY[oa.pick[k]].st === k, 'one per stall');
  /* pure: pickOf follows dealCode's hash */
  let h = 7; for (const ch of '2026-12-11') h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pool = a.T.s132shPool('chepe', a.T.s132shS());
  assert.strictEqual(a.T.s132shPickOf('2026-12-11', 1, pool), pool[(h + 97) % pool.length], 'seed like dealCode, +97 per stall');
  assert.strictEqual(a.T.s132shPickOf('2026-12-11', 1, pool), a.T.s132shPickOf('2026-12-11', 1, pool), 'pure');
  /* pinned for the day even if the pool changes (buying a one-time item) */
  const pin = JSON.stringify(a.T.s132shOfd().pick); a.T.s132shS().own.push('nylon'); assert.strictEqual(JSON.stringify(a.T.s132shOfd().pick), pin, 'pinned');
  /* varies across days */
  const seen = new Set(); for (let d = 1; d <= 28; d++) seen.add(a.T.s132shPickOf('2027-02-' + String(d).padStart(2, '0'), 0, a.T.s132shPool('nelly', a.T.s132shS())));
  assert(seen.size >= 3, 'rotates by date');
  /* 25% off, real base price shown, once a day */
  const id = oa.pick.nelly, it = a.T.S132SH_BY[id];
  run(a.ctx, 'st.items.coffee=0;st.items.intel=0;st.items.hook=0;st.items.wingman=0;st.items.mre=0;st.items.net=0');
  assert.strictEqual(a.T.s132shPrice(id), Math.floor(it.pr * .75), '25% off, rounded down');
  a.T.S132SH.stall = 'nelly'; a.T.s132shStallView();
  assert(a.view.html.includes('precio de siempre $' + it.pr) && /Mañana trae otra cosa/.test(a.view.html), 'real base price + tomorrow line');
  assert(!/(última|ultima|last chance|solo hoy|only today|quedan \d+ (horas|minutos))/i.test(a.view.html), 'no countdown or last-chance wording');
  const c0 = a.ctx.st.cash; const r = a.T.s132shPay(id); assert(r && r.deal && a.ctx.st.cash === c0 - Math.floor(it.pr * .75), 'paid the deal price');
  assert.strictEqual(a.T.s132shIsDeal(id), false, 'limit 1 a day'); a.T.s132shStallView(); assert(/Ya te llevaste la oferta de hoy/.test(a.view.html));
  run(a.ctx, '__DAY="2026-12-12"'); assert.notStrictEqual(a.T.s132shOfd().d, '2026-12-11', 'new day, new oferta');
  console.log('oferta ok');
}

/* ---- 3. caps ---- */
{
  const { ctx, T } = makeCtx();
  run(ctx, 'st.items.coffee=8;st.cash=5000');
  assert(T.s132shCheck('coffee').ok, 'room for one'); assert(T.s132shPay('coffee')); assert.strictEqual(ctx.st.items.coffee, 9);
  let c = T.s132shCheck('coffee'); assert.strictEqual(c.why, 'cap'); same(T.s132shWhy(T.S132SH_BY.coffee, c), ['Ya tienes 9', 'You have 9']);
  assert.strictEqual(T.s132shPay('coffee'), null, 'no buy at the cap');
  for (const id of ['intel', 'hook', 'wingman', 'mre', 'net', 'panela', 'estampita', 'quibbe']) { let n = 0; while (T.s132shCheck(id).ok && n < 20) { T.s132shPay(id); n++; } assert.strictEqual(T.s132shHave(id), 9, 'cap 9: ' + id); }
  T.s132shS().termo = 4; assert(T.s132shPay('termo')); assert.strictEqual(T.s132shS().termo, 9); assert.strictEqual(T.s132shCheck('termo').why, 'cap');
  let n = 0; while (T.s132shCheck('bollo').ok && n < 9) { T.s132shPay('bollo'); n++; } assert.strictEqual(T.s132shS().bollo, 3, 'bollo cap 3');
  n = 0; while (T.s132shCheck('bajo').ok && n < 9) { T.s132shPay('bajo'); n++; } assert.strictEqual(T.s132shS().bajo, 500, 'bajo cap 5 x 100 steps');
  /* the angel needs cliente level 2, then caps at 2 */
  const fresh = makeCtx(); run(fresh.ctx, 'st.cash=5000'); assert.strictEqual(fresh.T.s132shCheck('angel').why, 'lock');
  for (let i = 0; i < 5; i++) fresh.T.s132shPay('coffee'); assert.strictEqual(fresh.T.s132shLv('nelly'), 2, 'level 2 after 5 buys');
  assert(fresh.T.s132shPay('angel') && fresh.T.s132shPay('angel')); assert.strictEqual(fresh.ctx.st.boost.revive, 2); assert.strictEqual(fresh.T.s132shCheck('angel').why, 'cap');
  assert.strictEqual(fresh.T.s132shCheck('panoleta').why, 'lock', 'level 3 item still locked');
  /* one-time and looks */
  assert(fresh.T.s132shPay('nylon')); assert.strictEqual(fresh.T.s132shCheck('nylon').why, 'own');
  assert(fresh.T.s132shPay('guayabera')); assert(fresh.ctx.st.look.own.includes('mess') && fresh.ctx.st.look.uni === 'mess', 'wearing the guayabera');
  run(fresh.ctx, 'st.look.own.push("boonie")'); assert.strictEqual(fresh.T.s132shCheck('sombreropes').why, 'own', 'a look you already own is not sold again');
  /* cash */
  run(fresh.ctx, 'st.cash=3'); const cc = fresh.T.s132shCheck('nasa'); assert.strictEqual(cc.why, 'cash'); assert.strictEqual(cc.need, 147);
  console.log('caps ok');
}

/* ---- 4. the exchange: a miss still buys, B before paying costs nothing ---- */
{
  const { ctx, T, log, view } = makeCtx();
  run(ctx, 'st.cash=500;st.items.coffee=0');
  T.S132SH.stall = 'nelly'; T.S132SH.v = 'stall';
  assert(T.s132shStartEx('coffee')); assert.strictEqual(T.S132SH.v, 'ex');
  /* reply options: Spanish only, 2-3, exactly one right */
  const E = T.S132SH.ex; assert(E.fr.opts.length >= 2 && E.fr.opts.length <= 3 && E.fr.opts.filter(o => o.ok).length === 1);
  view.html.split('class="s132shopt').slice(1).forEach(o => assert(!/hz-gl/.test(o.split('</button>')[0]), 'reply options are Spanish-only'));
  assert(/aria-label="Volver · back"/.test(view.html), 'B finds the back button');
  /* B before paying */
  const c0 = ctx.st.cash; T.s132shBack(); assert.strictEqual(ctx.st.cash, c0, 'cancel costs nothing'); assert.strictEqual(ctx.st.items.coffee, 0); assert.strictEqual(T.S132SH.v, 'stall');
  /* a miss */
  T.s132shStartEx('coffee'); const fr = T.S132SH.ex.fr, wrong = fr.opts.findIndex(o => !o.ok), pr = T.s132shPrice('coffee'), c1 = ctx.st.cash;
  assert.strictEqual(T.s132shPick(wrong), false);
  assert.strictEqual(ctx.st.cash, c1 - pr, 'paid'); assert.strictEqual(ctx.st.items.coffee, 1, 'a miss still completes the purchase');
  const br = log.br[log.br.length - 1]; assert.strictEqual(br[0], 's132:' + fr.fid); assert.strictEqual(br[2], false); assert.strictEqual(br[3], 'recent');
  const bus = log.bus[log.bus.length - 1]; assert.strictEqual(bus[0], 'p122'); assert.strictEqual(bus[1].mod, 'tienda'); assert.strictEqual(bus[1].ok, false);
  assert(/Así se dice:/.test(view.html) && view.html.includes(fr.right) && /Tenga\./.test(view.html), 'gentle recast');
  assert(/data-s132a="exdone" data-back="1"/.test(view.html), 'Seguir doubles as back after paying');
  assert.strictEqual(T.s132shPick(0), null, 'one answer per exchange');
  T.s132shBack(); assert.strictEqual(T.S132SH.v, 'stall'); assert.strictEqual(ctx.st.items.coffee, 1, 'B after paying keeps the item');
  /* a right pick */
  T.s132shStartEx('coffee'); const fr2 = T.S132SH.ex.fr; assert.notStrictEqual(fr2.fid, fr.fid, 'never the same frame twice in a row');
  assert.strictEqual(T.s132shPick(fr2.opts.findIndex(o => o.ok)), true); assert.strictEqual(ctx.st.items.coffee, 2); assert(/¡Eso!/.test(view.html));
  assert.strictEqual(log.br[log.br.length - 1][2], true);
  /* rotation over many buys: no frame twice in a row */
  let last = null; for (let i = 0; i < 12; i++) { const id = ['coffee', 'quibbe', 'intel'][i % 3]; run(ctx, 'st.cash=500;st.items.coffee=0;st.items.intel=0'); T.s132shS().bag.quibbe = 0;
    T.s132shStartEx(id); const f = T.S132SH.ex.fr.fid; assert.notStrictEqual(f, last, 'repeat ' + f); last = f; T.s132shPick(0); T.s132shExDone(); }
  /* missed frames come back first */
  const s = T.s132shS(); s.fr.miss = { n_bag: 2 }; s.fr.last.nelly = 'n_price'; run(ctx, 'st.items.intel=0'); T.s132shStartEx('intel'); assert.strictEqual(T.S132SH.ex.fr.fid, 'n_bag', 'missed frame first');
  console.log('exchange ok: miss still buys, B cancels, rotation');
}

/* ---- 5. Spanish: frames, register, banned words, Rina and Baye ---- */
{
  const { ctx, T } = makeCtx();
  const allFrames = [];
  T.S132SH_ITEMS.forEach(it => { [false, true].forEach(deal => T.s132shFrames(it.id, deal ? Math.floor(it.pr * .75) : it.pr, deal).forEach(f => allFrames.push([it, f]))); });
  assert(allFrames.length > 60);
  for (const [it, f] of allFrames) {
    const right = f.opts.find(o => o.ok).t;
    if (it.st === 'yeison' && f.fid !== 'gift') assert(!/\b(usted|señor|tome|regáleme)\b/i.test(right), 'tú with Yeison: ' + right);
    if (it.st !== 'yeison') assert(!/\b(tú|toma|dame|empácame)\b/i.test(right), 'usted with an elder: ' + right);
  }
  /* the gift frame names one liked person, Rina as «la señorita Rina» */
  const said = new Set(); for (let n = 0; n < 6; n++) { T.s132shS().n = n; said.add(T.s132shFrames('estampita', 30, false).find(f => f.fid === 'gift').right); }
  assert(said.has('Sí, es para la señorita Rina.') && said.has('Sí, es para Baye.') && said.has('Sí, es para mi tía Tachi.'), 'gift reply names rotate');
  /* every Spanish string the shop shows */
  const lines = [];
  Object.values(T.S132SH_V).forEach(V => { lines.push(...V.hi.map(x => x[0]), V.of[0], V.ok[0], V.re('X')[0], ...V.talk.map(x => x[0]), V.talk2[0], V.talk3[0]); if (V.heart) lines.push(V.heart[0]); });
  Object.values(T.S132SH_FAM).forEach(P => lines.push(P.es, P.said, P.ok[0], P.meh[0]));
  T.S132SH_ITEMS.forEach(it => lines.push(it.es, it.d[0], it.fan[0]));
  allFrames.forEach(([, f]) => lines.push(f.line, ...f.opts.map(o => o.t)));
  ['mojarra', 'sierra', 'cangrejo'].forEach(fid => T.s132shSellFrames(fid, 20).forEach(f => { lines.push(f.line, ...f.opts.map(o => o.t)); assert(!/\b(tú|toma|dame)\b/i.test(f.right), 'usted with Don Chepe: ' + f.right); }));
  T.S132SH_ITEMS.forEach(it => { const g = T.s132shGrant.toString(); });
  for (const L of lines) {
    assert(!/\bvosotros\b|(^|[^\p{L}])os([^\p{L}]|$)|\bvale[,.!]|\bzumo\b|\bparce\b|qué más, pues|h[aá]gale|\bpulsa/iu.test(L), 'banned word: ' + L);
    assert(!/señora Rina|doña Rina|\bdoña\b/i.test(L), 'Rina is «Señorita Rina»: ' + L);
    assert(!(/Rina/.test(L) && /Baye/.test(L)), 'Rina and Baye never in one line: ' + L);
  }
  assert(!/Rina[^\n"]{0,60}Baye|Baye[^\n"]{0,60}Rina/.test(T.s132shGrant.toString()), 'grant lines keep them apart');
  /* number words */
  const W = T.s132shNum; same([12, 15, 21, 25, 45, 80, 100, 120, 150, 180, 250, 1200, 2400].map(W),
    ['doce', 'quince', 'veintiuno', 'veinticinco', 'cuarenta y cinco', 'ochenta', 'cien', 'ciento veinte', 'ciento cincuenta', 'ciento ochenta', 'doscientos cincuenta', 'mil doscientos', 'dos mil cuatrocientos']);
  assert(T.s132shFrames('coffee', 12, false).some(f => f.line === 'Son doce.'), 'price line uses the real price');
  /* haggle shows only true prices: the usual price and today's deal */
  const hg = T.s132shFrames('sardina', 15, true).find(f => f.fid === 'c_haggle'); assert(hg && hg.line === 'Eso vale veinte, pero a usted se lo dejo en quince.');
  assert(!T.s132shFrames('sardina', 20, false).some(f => f.fid === 'c_haggle'), 'no haggle line without a real deal');
  console.log('spanish ok:', lines.length, 'lines checked');
}

/* ---- 6. hooks: Termo, Bollo, Bajo perfil, fishing, fare, crab, picó, earnings ---- */
{
  const { ctx, T, log, talk } = makeCtx();
  /* Termo: a charge pays the tinto */
  ctx.HZpandilla129_test.P129.talk = talk; T.s132shS().termo = 2; run(ctx, 'st.cash=3');
  assert.strictEqual(ctx.HZpandilla129_test.p129tinto(), true, 'the wrapped export uses the termo'); assert.strictEqual(ctx.st.cash, 3, 'free'); assert.strictEqual(T.s132shS().termo, 1);
  assert.strictEqual(talk.conf, 1); assert.strictEqual(T.s132shTermo(), false, 'once per talk');
  T.s132shS().termo = 0; talk.tinto = false; run(ctx, 'st.cash=20'); ctx.HZpandilla129_test.p129tinto(); assert.strictEqual(ctx.st.cash, 15, 'no termo: the $5 as before');
  /* Bollo: the next talk starts at 1 trust */
  const t2 = { phase: 'ask', pick: null, tinto: false, conf: 0, started: false }; ctx.HZpandilla129_test.P129.talk = t2; T.s132shS().bollo = 2;
  T.s132shTalkTick(); assert.strictEqual(t2.conf, 1); assert.strictEqual(T.s132shS().bollo, 1); T.s132shTalkTick(); assert.strictEqual(T.s132shS().bollo, 1, 'one per talk');
  /* Bajo perfil: fights on the grass are skipped while steps remain */
  run(ctx, 'mode="world";P.x=1;P.y=1'); T.s132shS().bajo = 20;
  run(ctx, 'wildEncounter()'); assert.strictEqual(log.enc, 0, 'skipped'); assert.strictEqual(T.s132shS().bajo, 8);
  run(ctx, 'wildEncounter()'); assert.strictEqual(log.enc, 0); assert.strictEqual(T.s132shS().bajo, 0);
  run(ctx, 'wildEncounter()'); assert.strictEqual(log.enc, 1, 'steps spent: fights again');
  T.s132shS().bajo = 100; run(ctx, 'P.x=0'); run(ctx, 'wildEncounter()'); assert.strictEqual(log.enc, 2, 'off the grass: untouched');
  /* fishing: sardina and nylon act through F.par */
  const F = ctx.HZpesca129_test.F; T.s132shS().sardina = 1;
  F.par = { win: 1500, zone: .34, slack: 1 }; assert.strictEqual(F.par.win, 1800); assert(Math.abs(F.par.zone - .38) < 1e-9); assert.strictEqual(F.par.slack, 1); assert.strictEqual(T.s132shS().sardina, 0);
  F.par = { win: 1500, zone: .34, slack: 1 }; assert.strictEqual(F.par.win, 1500, 'bait used up');
  T.s132shS().own.push('nylon'); F.par = { win: 1500, zone: .34, slack: 1 }; assert.strictEqual(F.par.slack, 2, 'nylon +1 miss');
  F.par = { win: 2200, zone: .5, slack: Infinity }; assert.strictEqual(F.par.slack, Infinity); F.par = null; assert.strictEqual(F.par, null);
  assert.strictEqual(ctx.HZpesca129_test.paramsS({ t: 1 }).slack, 2, 'exported paramsS too');
  /* bus fare */
  run(ctx, 'st.cash=20'); run(ctx, 'arrive98({k:"bus"},true)'); assert.strictEqual(ctx.st.cash, 12, '$8 without the pass'); assert.strictEqual(log.arrive, 1);
  run(ctx, 'st.cash=20'); run(ctx, 'arrive98({k:"lan"},true)'); assert.strictEqual(ctx.st.cash, 20, 'boats are free'); run(ctx, 'arrive98({k:"bus",nofare:1},true)'); assert.strictEqual(ctx.st.cash, 20, 'mototaxi is free');
  run(ctx, 'st.cash=5'); run(ctx, 'arrive98({k:"bus"},true)'); assert.strictEqual(ctx.st.cash, 5, 'never below what you carry');
  T.s132shS().own.push('buseta'); run(ctx, 'st.cash=20'); run(ctx, 'arrive98({k:"bus"},true)'); assert.strictEqual(ctx.st.cash, 20, 'free with the pass');
  /* crab trap: from the next day, one a day */
  run(ctx, 'st.cash=500'); T.s132shPay('nasa'); assert.strictEqual(T.s132shDaily(), null, 'not the day you buy it');
  run(ctx, '__DAY="2026-12-12"'); assert.strictEqual(T.s132shDaily(), true); same(log.gives[0], ['cangrejo', 1]); assert.strictEqual(T.s132shDaily(), null, 'once a day');
  /* picó: Vacilón partner +1 combo in wild fights */
  T.s132shS().own.push('pico'); ctx.__partner = { t: 'vacilon' };
  run(ctx, 'startBattle({mode:"wild"})'); assert.strictEqual(ctx.battle.combo, 1); run(ctx, 'startBattle({mode:"boss"})'); assert.strictEqual(ctx.battle.combo, 0, 'wild only');
  ctx.__partner = { t: 'sereno' }; run(ctx, 'startBattle({mode:"wild"})'); assert.strictEqual(ctx.battle.combo, 0, 'Vacilón only');
  /* earnings log: positive gains only, last 14 days */
  run(ctx, '__DAY="2026-12-12"'); const e0 = T.s132shS().earn['2026-12-12'] | 0; run(ctx, 'gainCash(10);gainCash(-4)');
  assert.strictEqual(T.s132shS().earn['2026-12-12'], e0 + 20, 'counts what really landed (after multipliers)');
  for (let d = 1; d <= 20; d++) T.s132shEarn.call(null, 0); for (let d = 1; d <= 20; d++) { run(ctx, '__DAY="2027-01-' + String(d).padStart(2, '0') + '"'); run(ctx, 'gainCash(1)'); }
  assert(Object.keys(T.s132shS().earn).length <= 14, 'keeps 14 days');
  /* the old deal card is retired */
  assert.strictEqual(run(ctx, 'dealCode()'), '', 'dealCode retired');
  console.log('hooks ok');
}

/* ---- 7. Tu rincón: use, give, wear, rest, picó ---- */
{
  const { ctx, T, log, view, conf } = makeCtx();
  run(ctx, 'st.cash=5000;st.hp=10');
  T.s132shPay('panela'); assert(T.s132shUse('panela')); assert.strictEqual(ctx.st.hp, 26, '+40% of 40');
  T.s132shPay('mojarra') || (T.s132shS().bag.mojarra = 1); assert(T.s132shUse('mojarra')); assert.strictEqual(ctx.st.hp, 40);
  assert.strictEqual(T.s132shUse('panela'), false, 'nothing to use');
  /* gifts: liked +4, others +2, one a day each (shared with Confianza) */
  T.s132shS().bag.estampita = 3;
  let r = T.s132shGive('estampita', 'rina'); assert(r.liked && r.n === 4 && r.said === 'Esto es para usted.'); same(log.gains[0], ['rina', 4, 'gift:s132:estampita']);
  r = T.s132shGive('estampita', 'rina'); assert(r.already, 'one gift a day'); assert.strictEqual(T.s132shS().bag.estampita, 2, 'not spent');
  r = T.s132shGive('estampita', 'fredo'); assert(!r.liked && r.n === 2 && r.said === 'Esto es para ti.', 'tú with Fredo');
  /* hammock once a day; picó once a day */
  T.s132shS().own.push('hamaca'); run(ctx, 'st.hp=5'); assert(T.s132shUse('hamaca')); assert.strictEqual(ctx.st.hp, 40); run(ctx, 'st.hp=5'); assert.strictEqual(T.s132shUse('hamaca'), false);
  T.s132shS().own.push('pico'); assert(T.s132shPicoStart()); assert(/Alguien de la plaza/.test(view.html)); assert.strictEqual(T.s132shPicoStart(), false, 'once a day');
  /* the rincón renders, gift screen lists people one per button */
  T.s132shRinconView(); assert(/Tu rincón/.test(view.html) && /data-s132a="give" data-s132v="estampita"/.test(view.html));
  T.s132shAct('give', 'estampita'); const people = view.html.match(/data-s132a="giveto" data-s132v="(\w+)"/g); assert.strictEqual(people.length, 6);
  assert(!/Rina[^<]*Baye|Baye[^<]*Rina/.test(view.html.replace(/<button/g, '\n<button')), 'Rina and Baye on separate buttons only');
  assert(/Señorita Rina/.test(view.html) && !/señora Rina/i.test(view.html));
  console.log('rincón ok');
}

/* ---- 8. pad / Deck markup, wish line, picker, legacy ---- */
{
  const { ctx, T, view, log } = makeCtx();
  const buttonsOnly = h => assert(!/<(?!button)[a-z]+[^>]*\sdata-s132a=/.test(h), 'every action is a <button>');
  run(ctx, 'openScreen(renderShop)'); let h = view.html; buttonsOnly(h); assert.strictEqual(T.S132SH.v, 'picker', 'La Tienda opens the stall picker');
  assert(/Seño Nelly/.test(h) && /Don Chepe/.test(h) && /Yeison/.test(h) && /La palenquera/.test(h) && /Equipo y estilo/.test(h));
  T.s132shAct('stall', 'chepe'); h = view.html; buttonsOnly(h);
  assert.strictEqual((h.match(/role="tab"/g) || []).length, 5, 'four stalls + Tu rincón as tabs (LB / RB)');
  assert(/class="s132shtab on" type="button" role="tab" aria-selected="true" data-s132a="tab" data-s132v="chepe"/.test(h));
  assert(/>LB<\/span>/.test(h) && />RB<\/span>/.test(h) && /class="hz-b x s132shpad"/.test(h) && /class="hz-b y s132shpad"/.test(h), 'glyph chips');
  assert((h.match(/aria-label="Volver · back"/g) || []).length === 1, 'one back button');
  assert.strictEqual((h.match(/data-s132i="/g) || []).length, 12, 'Chepe has 12 cards'); assert(/Charlar con Don Chepe/.test(h) && /data-padx="1"/.test(h));
  /* Charlar: fixed order, then cliente lines */
  const L = T.s132shTalkLines('chepe'); assert.strictEqual(L.length, 6); same(T.s132shTalk(), L[0]); same(T.s132shTalk(), L[1]);
  /* wish: Y pins, progress line next to the cash */
  T.s132shWish('vitrina2'); T.s132shStallView(); assert(view.html.includes('$1000 / $1200'), 'wish progress');
  /* pad X / Y on a focused card */
  const fe = { getAttribute: k => k === 'data-s132i' ? 'nasa' : null };
  assert.strictEqual(T.s132shPad(i => i === 2, fe), true); assert.strictEqual(T.S132SH.v, 'look'); assert(/data-pady="1"/.test(view.html));
  T.s132shBack(); assert.strictEqual(T.S132SH.v, 'stall');
  assert.strictEqual(T.s132shPad(i => i === 3, fe), true); assert.strictEqual(T.s132shS().wish, 'nasa', 'Y pins the focused card');
  /* B: stall → picker → world */
  T.s132shBack(); assert.strictEqual(T.S132SH.v, 'picker'); T.s132shBack(); assert.strictEqual(log.world, 1);
  /* the menu path returns to the menu */
  ctx.HZshop132.open(() => { log.backMenu = 1; }); T.s132shBack(); assert.strictEqual(log.backMenu, 1);
  /* «Equipo y estilo»: the original chain runs, Supplies / San Andresito are skipped */
  run(ctx, 'shopTab="sup"'); T.s132shLegacy(); assert.strictEqual(log.legacy, 1, 'original renderShop chain'); assert.strictEqual(run(ctx, 'shopTab'), 'gear', 'no Supplies tab');
  run(ctx, 'toWorld()'); run(ctx, 'openScreen(renderShop)'); assert.strictEqual(T.S132SH.v, 'picker', 'next visit: the stalls again');
  /* keyboard Escape */
  let used = 0; T.s132shKey({ key: 'Escape', preventDefault() {}, stopImmediatePropagation() { used++; } }); assert.strictEqual(used, 1);
  console.log('deck ok');
}
/* ---- 9. s132b: La palenquera (Seño Dionisia) ---- */
{
  const { ctx, T, view, log } = makeCtx();
  const items = T.S132SH_ITEMS.filter(it => it.st === 'dionisia');
  same(items.map(it => it.id), ['mangobiche', 'vasofruta', 'tamarindo', 'cocada', 'alegria', 'ponchera']);
  assert(!items.some(it => it.id === 'enyucado'), 'enyucado stays at Nelly only');
  assert(T.S132SH_ITEMS.filter(it => it.id === 'enyucado').length === 1);
  const V = T.S132SH_V.dionisia; assert.strictEqual(V.who, 'Seño Dionisia'); assert(/Santo Domingo/.test(V.place));
  const said = [...V.hi.map(x => x[0]), V.of[0], V.ok[0], V.re('X')[0], ...V.talk.map(x => x[0]), V.talk2[0], V.talk3[0]];
  assert(said.filter(l => /mi amor|mijo/.test(l)).length >= 6, '«mi amor» / «mijo»');
  for (const l of said) assert(!/\b(tú|te vendo|toma|ven|mira|dime|quieres)\b/i.test(l), 'Dionisia uses usted: ' + l);
  assert.strictEqual(V.talk.length, 6);
  /* tab and picker */
  run(ctx, 'openScreen(renderShop)'); assert(/data-s132a="stall" data-s132v="dionisia"/.test(view.html), 'picker entry');
  T.s132shAct('stall', 'dionisia'); assert(/class="s132shtab on" type="button" role="tab" aria-selected="true" data-s132a="tab" data-s132v="dionisia"/.test(view.html), 'LB / RB tab');
  assert.strictEqual((view.html.match(/data-s132i="/g) || []).length, 6);
  /* frames: two of her own at least, Spanish-only replies, usted */
  run(ctx, 'st.cash=2000');
  const fids = new Set(); T.S132SH_ITEMS.filter(it => it.st === 'dionisia').forEach(it => T.s132shFrames(it.id, it.pr, false).forEach(f => fids.add(f.fid)));
  for (const f of ['d_ask', 'd_palenque', 'd_price']) assert(fids.has(f), 'frame ' + f);
  assert(T.s132shFrames('alegria', 25, false).some(f => f.fid === 'gift'), 'the alegría is a gift');
  assert(T.s132shFrames('mangobiche', 9, true).some(f => f.fid === 'd_napa'), 'deal frame with the real deal price');
  assert(T.s132shStartEx('mangobiche')); const fr = T.S132SH.ex.fr; T.s132shPick(fr.opts.findIndex(o => !o.ok));
  assert.strictEqual(T.s132shS().bag.mangobiche, 1, 'a miss still buys'); assert(/Seño Dionisia/.test(view.html) && /mijo/.test(view.html), 'her recast');
  /* food heals from Tu rincón */
  run(ctx, 'st.hp=10'); assert(T.s132shUse('mangobiche')); assert.strictEqual(ctx.st.hp, 20, '+25% of 40');
  T.s132shPay('vasofruta'); assert(T.s132shUse('vasofruta')); assert.strictEqual(ctx.st.hp, 40, '+50% (capped at max)');
  T.s132shS().bag.tamarindo = 1; run(ctx, 'st.hp=10'); assert(T.s132shUse('tamarindo')); assert.strictEqual(ctx.st.hp, 18, '+20%');
  T.s132shRinconView(); assert(/data-s132a="use" data-s132v="panela"/.test(view.html) && /data-s132a="use" data-s132v="mojarra"/.test(view.html));
  /* cocadas: +1 combo in the next 3 street fights with a partner */
  assert(T.s132shPay('cocada')); assert.strictEqual(T.s132shS().cocada, 3);
  ctx.__partner = null; run(ctx, 'startBattle({mode:"wild"})'); assert.strictEqual(ctx.battle.combo, 0, 'no partner, no snack'); assert.strictEqual(T.s132shS().cocada, 3);
  ctx.__partner = { t: 'sereno' }; run(ctx, 'startBattle({mode:"wild"})'); assert.strictEqual(ctx.battle.combo, 1); assert.strictEqual(T.s132shS().cocada, 2);
  run(ctx, 'startBattle({mode:"boss"})'); assert.strictEqual(T.s132shS().cocada, 2, 'street fights only');
  run(ctx, 'startBattle({mode:"wild",s132:{offer:true}})'); assert.strictEqual(T.s132shS().cocada, 2, 'not on a Pa\' fuera offer');
  T.s132shS().cocada = 9; assert.strictEqual(T.s132shCheck('cocada').why, 'cap');
  /* the alegría is a liked gift for Emily and Tachi */
  T.s132shS().bag.alegria = 2; const r = T.s132shGive('alegria', 'tachi'); assert(r.liked && r.n === 4 && r.said === 'Esto es para usted.');
  /* the ponchera: cliente level 2 */
  const d0 = makeCtx(); assert.strictEqual(d0.T.s132shCheck('ponchera').why, 'lock', 'cliente level 2');
  console.log('la palenquera ok');
}

/* ---- 10. s132b: the lock key and the charged tinto call HZspice132.shop ---- */
{
  const { ctx, T, log } = makeCtx();
  run(ctx, 'st.cash=2000');
  for (let i = 0; i < 3; i++) assert(T.s132shPay('llave')); assert.strictEqual(T.s132shCheck('llave').why, 'cap', 'cap 3'); assert.strictEqual(T.s132shS().llave, 3);
  run(ctx, 'startBattle({mode:"boss",s132:{locks:[{t:"fe",broken:false},{t:"mar",broken:false}]}})');
  same(log.spice.filter(x => x[0] === 'break'), [['break', 'boss']], 'breakOne called once at the start of a boss fight');
  assert.strictEqual(ctx.battle.s132.locks.filter(l => l.broken).length, 1, 'one per boss'); assert.strictEqual(T.s132shS().llave, 2);
  assert(log.toasts.some(t => /Tu llave rompió un candado/.test(t) && /Your key/.test(t)));
  run(ctx, 'startBattle({mode:"wild"})'); assert.strictEqual(T.s132shS().llave, 2, 'not on street fights');
  run(ctx, 'startBattle({mode:"boss",s132:{locks:[]}})'); assert.strictEqual(T.s132shS().llave, 2, 'no lock to break: the key is kept');
  /* boss scenes, through HZscnPost */
  const sc = { key: 'boss_3', phase: 'q', i: 0, rounds: [], s132: { sc: 1, locks: [{ t: 'comida', broken: false }] } };
  ctx.HZscnPost(sc); assert(sc.s132.locks[0].broken, 'scene lock broken'); assert.strictEqual(T.s132shS().llave, 1);
  ctx.HZscnPost(sc); assert.strictEqual(T.s132shS().llave, 1, 'one per boss scene');
  ctx.HZscnPost({ key: 'tienda', phase: 'q', i: 0, rounds: [] }); assert.strictEqual(T.s132shS().llave, 1, 'other scenes untouched');
  /* charged tinto: setWin(600) for the next fight */
  assert(T.s132shPay('tintoc')); assert.strictEqual(T.s132shS().tintoc, 1);
  log.spice.length = 0; run(ctx, 'startBattle({mode:"wild"})');
  same(log.spice, [['win', 600]], 'setWin(600)'); assert.strictEqual(ctx.battle.s132.winMs, 600); assert.strictEqual(T.s132shS().tintoc, 0, 'one fight');
  run(ctx, 'startBattle({mode:"wild"})'); assert(!(ctx.battle.s132 && ctx.battle.s132.winMs), 'next fight: back to 400');
  T.s132shS().tintoc = 2; ctx.__spiceS.style = false; run(ctx, 'startBattle({mode:"wild"})'); assert.strictEqual(T.s132shS().tintoc, 2, 'stylish moves off: not spent');
  ctx.__spiceS.style = true; run(ctx, 'startBattle({mode:"medic"})'); assert.strictEqual(T.s132shS().tintoc, 2, 'not on medic rounds');
  /* without fx132spice the two items are not for sale */
  const n = makeCtx(null, { noSpice: true }); run(n.ctx, 'st.cash=500');
  assert.strictEqual(n.T.s132shCheck('llave').why, 'nohook'); assert.strictEqual(n.T.s132shCheck('tintoc').why, 'nohook');
  same(n.T.s132shWhy(n.T.S132SH_BY.llave, n.T.s132shCheck('llave')), ['Todavía no hay', 'Not available yet']);
  console.log('spice tie-ins ok (stub)');
}

/* ---- 10b. the same against the real fx132spice runtime ---- */
{
  const { ctx, T } = makeCtx(null, { spice: true });
  const H = ctx.HZspice132; assert(H && H.shop && T.s132shSpiceX(), 'real HZspice132.shop');
  const mk = (q, a) => ({ q, opts: [{ t: a, ok: true }, { t: 'x', ok: false }], it: { a } });
  T.s132shS().llave = 1; T.s132shS().tintoc = 1;
  run(ctx, 'startBattle(' + JSON.stringify({ mode: 'boss', active: true, i: 0, atk: 8, queue: [mk('¿Te sirvo más sancocho?', 'Sí'), mk('¿Vamos a misa el domingo?', 'Claro'), mk('¿Vamos a la playa?', 'De una')] }) + ')');
  const b = ctx.battle; assert.strictEqual(b.s132.locks.length, 3, 'spice armed 3 locks');
  assert.strictEqual(b.s132.locks.filter(l => l.broken).length, 1, 'the key broke one'); assert.strictEqual(H.locks.unbroken(b), 2); assert.strictEqual(T.s132shS().llave, 0);
  assert.strictEqual(H.shop.winMs(b), 600, 'ring window 600 ms'); assert.strictEqual(T.s132shS().tintoc, 0);
  assert(H.style.open(b, 10)); assert.strictEqual(Math.round(H.style.win.t1 - H.style.win.t0), 600);
  /* boss scene */
  T.s132shS().llave = 1;
  const sc = { key: 'boss_3', phase: 'q', i: 0, rounds: [{ say: '¿Vamos a misa el domingo?', en: 'Mass on Sunday?', ok: 'Claro que sí', wrong: ['No'] }, { say: '¿Te sirvo sancocho?', en: 'Soup?', ok: 'Sí, gracias', wrong: ['No'] }] };
  ctx.HZscnPost(sc); assert(sc.s132 && sc.s132.locks.length >= 1, 'scene locks'); assert.strictEqual(sc.s132.locks.filter(l => l.broken).length, 1, 'scene: one broken by the key'); assert.strictEqual(T.s132shS().llave, 0);
  console.log('spice tie-ins ok (real fx132spice)');
}

/* ---- 11. s132b: selling fish to Don Chepe ---- */
{
  const { ctx, T, view, log } = makeCtx();
  run(ctx, 'st.cash=100;st.s129={bag:{mojarra:1,sierra:3,cangrejo:2,chancleta:5},don:{sierra:"2026-12-01"},n:9}');
  assert.strictEqual(T.s132shSellable('mojarra'), 0, 'the last one (and the vitrina still needs it)');
  assert.strictEqual(T.s132shSellable('sierra'), 2, 'donated: keep only the last one');
  assert.strictEqual(T.s132shSellable('cangrejo'), 0, 'not donated: one for the vitrina + the last one');
  assert.strictEqual(T.s132shSellable('chancleta'), 0, 'junk is not fish');
  same(T.s132shSellList(), ['sierra']);
  /* the stall: a secondary «Vender» button; the tip points at it */
  T.s132shAct('stall', 'chepe'); assert(/data-s132a="sellv" data-pd130b="1"/.test(view.html)); assert(/Te conviene: 💰 vender pescado/.test(view.html));
  T.s132shAct('sellv'); assert.strictEqual(T.S132SH.v, 'sell'); assert(/data-s132a="sellfish" data-s132v="sierra"/.test(view.html) && !/data-s132v="mojarra"/.test(view.html));
  /* a miss still sells, at the fixed price */
  assert(T.s132shStartSell('sierra')); const fr = T.S132SH.ex.fr; assert(fr.opts.length >= 2 && fr.opts.filter(o => o.ok).length === 1);
  view.html.split('class="s132shopt').slice(1).forEach(o => assert(!/hz-gl/.test(o.split('</button>')[0]), 'Spanish-only replies'));
  assert.strictEqual(T.s132shPick(fr.opts.findIndex(o => !o.ok)), false);
  assert.strictEqual(ctx.st.cash, 120); assert.strictEqual(ctx.st.s129.bag.sierra, 2); assert(/\+\$20/.test(view.html) && /Así se dice/.test(view.html));
  assert.strictEqual(log.br[log.br.length - 1][0], 's132:' + fr.fid); assert(/^s132:s_/.test(log.br[log.br.length - 1][0]));
  T.s132shExDone(); assert.strictEqual(T.S132SH.v, 'sell', 'back to the sell list');
  /* B before selling costs nothing */
  T.s132shStartSell('sierra'); T.s132shBack(); assert.strictEqual(ctx.st.s129.bag.sierra, 2); assert.strictEqual(T.S132SH.v, 'sell');
  /* never the same sell frame twice in a row; never below what is kept */
  T.s132shStartSell('sierra'); assert.notStrictEqual(T.S132SH.ex.fr.fid, fr.fid); T.s132shPick(0); T.s132shExDone();
  assert.strictEqual(ctx.st.s129.bag.sierra, 1); assert.strictEqual(T.s132shStartSell('sierra'), false, 'the last one stays');
  assert.strictEqual(T.s132shSellPay('sierra'), null); assert.strictEqual(T.s132shSellPay('mojarra'), null); assert.strictEqual(T.s132shSellPay('cangrejo'), null);
  for (let i = 0; i < 50; i++) for (const f of FISH) T.s132shSellPay(f.id);
  same(ctx.st.s129.bag, { mojarra: 1, sierra: 1, cangrejo: 2, chancleta: 5 }, 'nothing needed or last was sold');
  /* the cooler: +$2 a fish */
  run(ctx, 'st.s129.bag.sierra=3'); assert.strictEqual(T.s132shFishPr('sierra'), 20); T.s132shS().own.push('cava'); assert.strictEqual(T.s132shFishPr('sierra'), 22);
  const c0 = ctx.st.cash; T.s132shSellPay('sierra'); assert.strictEqual(ctx.st.cash, c0 + 22);
  T.s132shBack(); assert.strictEqual(T.S132SH.v, 'stall', 'B: sell list → stall');
  console.log('selling ok');
}

/* ---- 12. s132b: Nuevo, Catálogo, Lo más pedido, rods ---- */
{
  /* a fresh save: nothing open is «Nuevo» */
  const a = makeCtx(); a.T.S132SH.stall = 'nelly'; a.T.s132shStallView();
  assert(!/✨ Nuevo/.test(a.view.html), 'fresh save: no Nuevo'); assert(a.view.html.includes('Catálogo: tienes 0 de 17'), 'catálogo 0 of 17');
  run(a.ctx, 'st.cash=5000'); a.T.s132shPay('coffee'); a.T.s132shPay('estampita'); a.T.s132shStallView(); assert(a.view.html.includes('Catálogo: tienes 2 de 17') && a.view.html.includes('You own 2 of 17'));
  run(a.ctx, 'st.items.coffee=0'); a.T.s132shS().bag.estampita = 0; a.T.s132shStallView(); assert(a.view.html.includes('tienes 2 de 17'), 'bought once counts, even used up');
  /* unlocks: angel turns «Nuevo» at the next visit after level 2 */
  for (let i = 0; i < 3; i++) a.T.s132shPay('coffee'); assert.strictEqual(a.T.s132shLv('nelly'), 2);
  a.T.s132shRinconView(); a.T.S132SH.stall = 'nelly'; a.T.s132shStallView(); same(a.T.S132SH.nu.nelly, ['angel'], 'the unlocked item is new');
  assert.strictEqual((a.view.html.match(/✨ Nuevo/g) || []).length, 1); assert(/aria-label="Nuevo: Medalla/.test(a.view.html));
  a.T.s132shRinconView(); a.T.s132shStallView(); assert(!/✨ Nuevo/.test(a.view.html), 'seen now');
  /* an old save (bought before s132b): the 20 new items are «Nuevo» once */
  const o = makeCtx(null, { pre: 'st.s132shop={v:1,n:4,own:["nylon"],paint:[],buy:{nelly:4,chepe:1,yeison:0},vis:{nelly:2,chepe:1},ofd:{d:"2026-12-11",pick:{nelly:"coffee",chepe:"sardina",yeison:"camiseta"},bought:[]}}' });
  o.T.S132SH.stall = 'nelly'; o.T.s132shStallView(); same(o.T.S132SH.nu.nelly.sort(), ['cafe', 'llave', 'rosario', 'tintoc']);
  assert.strictEqual((o.view.html.match(/✨ Nuevo/g) || []).length, 4);
  o.T.S132SH.stall = 'chepe'; o.T.s132shStallView(); same(o.T.S132SH.nu.chepe.sort(), ['canaespigon', 'canafibra', 'cava']); assert(o.view.html.includes('Catálogo: tienes 1 de 12'), 'nylon owned');
  assert(o.T.s132shOfd().pick.dionisia, 'old save gets a Dionisia oferta'); assert.strictEqual(o.T.s132shOfd().pick.nelly, 'coffee', 'today\'s pinned picks kept');
  same(o.T.s132shS().buy, { nelly: 4, chepe: 1, yeison: 0, dionisia: 0 }, 'old counts kept');
  /* Te conviene: fixed rules */
  const t = makeCtx(null, { pre: 'const ROUTE=[0,9,1];st.boss={0:3};let chOpen=ch=>true;' });
  run(t.ctx, 'st.hp=10'); assert.strictEqual(t.T.s132shTip('nelly').id, 'panela', 'low HP → food'); assert.strictEqual(t.T.s132shTip('dionisia').id, 'vasofruta');
  run(t.ctx, 'st.hp=40'); assert.strictEqual(t.T.s132shTip('nelly').id, 'llave', 'a boss ahead → lock key'); same(t.T.s132shTip('nelly').why, ['Se viene un jefe con candados.', 'A boss with locks is still ahead.']);
  t.T.s132shS().llave = 1; assert.strictEqual(t.T.s132shTip('nelly').id, 'coffee', 'have a key → coffee');
  run(t.ctx, 'st.boss={0:3,9:1,1:2}'); t.T.s132shS().llave = 0; assert.strictEqual(t.T.s132shTip('nelly').id, 'coffee', 'no boss ahead');
  t.ctx.__partner = { t: 'vacilon' }; assert.strictEqual(t.T.s132shTip('yeison').id, 'pintura'); assert.strictEqual(t.T.s132shTip('dionisia').id, 'cocada');
  run(t.ctx, 'st.s129={bag:{},don:{},n:3}'); assert.strictEqual(t.T.s132shTip('chepe').id, 'canafibra', 'you fish → rod');
  t.T.S132SH.stall = 'nelly'; t.T.s132shStallView(); assert(/💡 Te conviene: <b>☕ Tinto<\/b>/.test(t.view.html) && /Good for you now/.test(t.view.html));
  { const m1 = makeCtx(null, { pre: 'const ROUTE=[0,9,1];st.boss={0:3};let chOpen=ch=>true;' }), m2 = makeCtx(null, { pre: 'const ROUTE=[0,9,1];st.boss={0:3};let chOpen=ch=>true;' });
    for (const k of ['nelly', 'chepe', 'yeison', 'dionisia']) same(m1.T.s132shTip(k), m2.T.s132shTip(k), 'deterministic tip ' + k); }
  /* rods: fibra then espigón (never stacked), through the F.par setter; no double count with paramsS */
  const r = makeCtx(); run(r.ctx, 'st.cash=5000'); const F = r.ctx.HZpesca129_test.F;
  assert.strictEqual(r.T.s132shCheck('canaespigon').why, 'need'); same(r.T.s132shWhy(r.T.S132SH_BY.canaespigon, r.T.s132shCheck('canaespigon')), ['Primero: Caña de fibra', 'First: Fibreglass rod']);
  assert(r.T.s132shPay('canafibra')); F.par = { win: 1200, zone: .26, slack: 1 }; assert.strictEqual(F.par.win, 1350); assert(Math.abs(F.par.zone - .29) < 1e-9);
  assert(r.T.s132shPay('canaespigon')); F.par = { win: 1200, zone: .26, slack: 1 }; assert.strictEqual(F.par.win, 1500, 'espigón replaces fibra'); assert(Math.abs(F.par.zone - .32) < 1e-9);
  const p = r.ctx.HZpesca129_test.paramsS({ t: 3 }); assert.strictEqual(p.win, 1800); F.par = p; assert.strictEqual(F.par.win, 1800, 'paramsS + setter: added once');
  r.T.s132shRinconView(); assert(/Caña del espigón/.test(r.view.html) && !/Caña de fibra</.test(r.view.html));
  console.log('nuevo, catálogo, lo más pedido, rods ok');
}

/* ---- 13. s132b: gifts, looks, paint, stickers; still no chance ---- */
{
  const { ctx, T, view } = makeCtx();
  run(ctx, 'st.cash=9000');
  const fam = { rina: 'rosario', baye: 'cafe', tachi: 'alegria', emily: 'manilla', tari: 'avioncito', fredo: 'balon' };
  for (const [w, id] of Object.entries(fam)) { const it = T.S132SH_BY[id]; assert(it.k === 'gift' && it.likes.includes(w), id + ' liked by ' + w);
    assert(!(it.likes.includes('rina') && it.likes.includes('baye')), 'Rina and Baye never share a gift'); }
  for (const id of ['gorra', 'vestido']) { assert(T.s132shPay(id)); assert.strictEqual(T.s132shCheck(id).why, 'own'); }
  assert(ctx.st.look.own.includes('ball') && ctx.st.look.own.includes('blues'));
  for (let i = 0; i < 5; i++) T.s132shPay('coffee'); for (let i = 0; i < 4; i++) T.s132shPay('manilla');
  assert(T.s132shPay('pintura2')); assert(T.s132shS().paint.includes('oro') && T.s132shS().pint === 'oro'); assert.strictEqual(ctx.document.body.attrs['data-s132paint'], 'oro');
  assert.strictEqual(T.s132shCheck('pintura').why === 'own', false, 'the gold paint does not count as the three-colour paint');
  let lastC = null; for (let i = 0; i < 3; i++) { lastC = T.s132shPay('calco2'); assert(lastC); } assert.strictEqual(T.s132shCheck('calco2').why, 'cap');
  assert(lastC.g.line && lastC.g.line[0] === 'yeison' && /Completaste La Sirena del Caribe/.test(lastC.g.line[1]), 'set line from Yeison'); T.s132shRinconView(); assert(/Sirena del Caribe: 3\/3/.test(view.html) && /dorado/.test(view.html));
  /* no chance anywhere in the shop or the spice hook it calls */
  assert(!/Math\.random/.test(rt) && !/Math\.random/.test(spiceRt), 'no Math.random');
  assert(!/(caja sorpresa|misterio|mystery|loter|rasca|sorteo|al azar|random)/i.test(T.S132SH_ITEMS.map(it => it.es + it.en + it.d.join('') + it.fan.join('')).join(' ')), 'no chance item');
  for (const it of T.S132SH_ITEMS) { assert(it.pr > 0 && Number.isInteger(it.pr)); if (it.nu) assert(it.pr >= 10 && it.pr <= 210, 'economy band: ' + it.id + ' $' + it.pr); }
  for (const k of ['nelly', 'chepe', 'yeison', 'dionisia']) { T.S132SH.stall = k; T.s132shStallView(); assert(!/(cuenta regresiva|countdown|quedan \d+ (horas|minutos)|solo hoy|only today|última|last chance)/i.test(view.html), 'no countdowns: ' + k); }
  console.log('gifts, looks, paint, stickers, no chance ok');
}
console.log('fx132shop_test: all ok');
