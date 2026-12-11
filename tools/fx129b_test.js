/* fx129b test: «El barrio vivo».
   1. Page: every anchor is in cur/emp.html once, the patch applies in memory, the runtime parses, no closing script tag.
   2. Map: rebuilds MAP from the page's own map code (base town + Cartagena terrain + the cultural district) and checks every trader and
      secret tile: plain walkable ground, not a door or next to one, not sand or the water's edge (the fishing spot lives there), not on or
      next to a street NPC, the buseta/lancha stops or the m112 finds, apart from each other, and reachable on foot from the avenue.
   3. Logic (runtime in a vm with stub globals): the chain can't skip steps, each trade happens once, a miss still trades but pays no
      tip, the hat is the game's tanboonie (or its price), each secret pays once, pages count to 6, 20/20 pays the bonus once,
      the overlay blocks walking and NPC talk, Ⓐ facing a secret finds it, stepping on one finds it, the hub entry and Guía render.
   Usage: node tools/fx129b_test.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const rt = fs.readFileSync(path.join(__dirname, 'fx129b_rt.js'), 'utf8');
const { patch, ANCHORS } = require('./fx129b.js');

/* ---------- 1. page ---------- */
let page = fs.readFileSync(path.join(root, 'cur/emp.html'), 'utf8');
{ const a = page.indexOf('<script id="fx129b">');   /* a page that already has the step: test against it without our block */
  if (a >= 0) { const b = page.indexOf('</script>', a); page = page.slice(0, a) + page.slice(b + '</script>\n'.length); page = page.replace('<meta name="fx129b" content="applied">\n', ''); } }
assert(!/<\/script/i.test(rt), 'no closing script tag in the runtime');
new Function(rt);
for (const a of ANCHORS) assert(rt.indexOf(a) < 0 || a === '<script id="fx128w">', 'runtime does not contain anchor text: ' + a);
const out = patch(page, rt);
assert.strictEqual(out.split('<script id="fx129b">').length, 2, 'injected once');
assert(out.indexOf('<script id="fx129b">') > out.indexOf('<script id="fx128w">'), 'after fx128w');
assert.throws(() => patch(out, rt), /already applied/);
console.log('page ok:', ANCHORS.length, 'anchors');

/* ---------- 2. map ---------- */
const cut = (a, b) => { const i = page.indexOf(a), j = page.indexOf(b, i); if (i < 0 || j < 0) throw new Error('map code moved: ' + a); return page.slice(i, j); };
const mapCode = cut('const T=16,MW=108,MH=58;', 'const solid=') + 'const solid=t=>"#BSCTFW~".includes(t);\n' +
  cut('/* ---------- new buildings ---------- */', '/* draw the new ground') + cut('const C1B=[', 'Object.assign(BLV,{ct_teatro') +
  '\nbuildMap();this.__M={MAP,MW,MH,BUILD,NPCS,solid};';
const mctx = { TRIPLABEL: 'x', console }; vm.createContext(mctx); vm.runInContext(mapCode, mctx);
const M = mctx.__M, at = (x, y) => (M.MAP[y] && M.MAP[y][x]) || '#';
const statics = [...page.matchAll(/(ct_\w+):\["([^"]+)",(\d+),(\d+),/g)].map(m => [m[1], +m[3], +m[4]]);   /* Cartagena street NPCs */
M.NPCS.forEach(n => statics.push([n.id, n.x, n.y]));
const stops = JSON.parse('[' + cut('const STOP98=[', ';\nfunction spot98').slice('const STOP98=['.length).replace(/\]\s*$/, '') + ']').map(r => [r[2], r[3]]);
const finds = [...cut('const FIND112=[', 'function bopen112').matchAll(/b:"(ct_\w+)"/g)].map(m => m[1]);
const npcAtS = (x, y) => statics.some(s => s[1] === x && s[2] === y);
const fp = finds.map(bid => { const b = M.BUILD.find(x => x.id === bid); for (let r = 3; r <= 7; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
  if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = b.dx + dx, y = b.dy + dy; const t = at(x, y); if (t === 'D' || M.solid(t) || npcAtS(x, y)) continue; return [x, y]; } return null; }).filter(Boolean);
assert(stops.length >= 10 && fp.length === 5, 'stops and finds parsed');

/* load the runtime's data */
function makeCtx(opts) {
  opts = opts || {};
  const log = { cash: 0, toasts: [], saves: 0, inter: 0, moves: 0, talks: [], keys: [], nav: [], screens: 0, sfx: [] };
  const els = [];
  const mkEl = () => { const e = { id: '', className: '', innerHTML: '', attrs: {}, setAttribute(k, v) { e.attrs[k] = v; }, removeAttribute(k) { delete e.attrs[k]; },
    remove() { const i = els.indexOf(e); if (i >= 0) els.splice(i, 1); }, querySelector: () => null, querySelectorAll: () => [], contains: () => false, focus() {}, insertAdjacentHTML() {} }; return e; };
  const ctx = {
    console, Date, Math, JSON, Set, Map, Array, Object, String, RegExp, Error, Number, setTimeout: () => 0, clearTimeout() {},
    performance: { now: () => opts.clock ? opts.clock() : 1e6 },
    addEventListener: (t, f) => { if (t === 'keydown') log.keys.push(f); },
    document: { head: { insertAdjacentHTML() {} }, body: { appendChild(e) { els.push(e); } }, createElement: mkEl, activeElement: null,
      getElementById: id => els.find(e => e.id === id) || null, querySelector: () => null },
    HZparcheMods: opts.mods || [], HZvm88: {}, HZplaySeq: () => true
  };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(`
    var st={cash:0,look:{own:["tee"],hat:"none"},pos:{x:50,y:44,dir:"down"},nav:null};
    var mode="world",dlgOpen=false,stepping=false,held=null,autoWalk=false,view={innerHTML:"",querySelector:()=>null};
    var P={x:50,y:44,dir:"down",fx:0,fy:0,moving:false};
    var NPCS=[{id:"boone",n:"Emily",x:10,y:10,c:"#B83A5A",lines:["hola"]}],NSTILL=["boone"],GEN={},GENC={};
    var sfx={ok(){__L.sfx.push("ok")},tap(){__L.sfx.push("tap")},cash(){__L.sfx.push("cash")}};
    var DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
    function today(){return "2026-12-11"} function save(){__L.saves++} function toast(t){__L.toasts.push(t)} function updHud(){} function updLoc(){} function placePet(){}
    function gainCash(n){st.cash+=n;__L.cash+=n}
    function npcAt(x,y){return NPCS.find(n=>n.x===x&&n.y===y)}
    function blocked(x,y){return !!npcAt(x,y)}
    function facing(){const d=DIRS[P.dir];return{x:P.x+d[0],y:P.y+d[1]}}
    function talkTo(n){__L.talks.push(n.id)}
    function interact(){const f=facing(),n=npcAt(f.x,f.y);if(n){talkTo(n);return}__L.inter++}
    function tryMove(d){__L.moves++}
    function openScreen(fn){mode="screen";__L.screens++;fn()} function toWorld(){mode="world"}
    function renderMenu(){} function setNav(go,l){st.nav=Object.assign({},go);__L.nav.push(go)} function clearNav(){st.nav=null} function navRefresh(){} function autoStep(){}
  `.replace(/__L/g, '__L'), Object.assign(ctx, { __L: log }));
  vm.runInContext(rt, ctx);
  return { ctx, log, els };
}

{
  const { ctx } = makeCtx(); const T = ctx.HZbarrio129_test;
  const spots = T.TRB.map(t => ['trader ' + t.id, t.x, t.y, true]).concat(T.SECB.map(s => ['secret ' + s.id, s.x, s.y, false]));
  assert.strictEqual(T.SECB.length, 20, '20 secrets'); assert.strictEqual(T.PGB.length, 6, '6 pages'); assert.strictEqual(T.CHB.length, 8, '8 steps');
  /* reachability: flood fill from the Pedro de Heredia avenue */
  const seen = new Set(), q = [[58, 40]]; seen.add('58,40');
  while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; const t = at(nx, ny);
    if (seen.has(k) || M.solid(t) || t === 'D' || t === '~') continue; if (spots.some(s => s[3] && s[1] === nx && s[2] === ny)) continue; seen.add(k); q.push([nx, ny]); } }
  for (const [name, x, y, isT] of spots) {
    assert.strictEqual(at(x, y), '.', name + ' stands on plain ground (got «' + at(x, y) + '»)');
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const u = at(x + dx, y + dy);
      assert(u !== 'D', name + ' is not next to a door'); assert(u !== ':' && u !== '~', name + ' is away from the sand and the water'); }
    assert(y <= 48, name + ' is north of the beach');
    statics.forEach(s => assert(Math.max(Math.abs(s[1] - x), Math.abs(s[2] - y)) > 1, name + ' is not on or next to NPC ' + s[0]));
    stops.forEach(s => assert(Math.max(Math.abs(s[0] - x), Math.abs(s[1] - y)) > 2, name + ' is clear of the stop at ' + s));
    fp.forEach(f => assert(Math.max(Math.abs(f[0] - x), Math.abs(f[1] - y)) > 1, name + ' is clear of an m112 find at ' + f));
    spots.forEach(o => { if (o[0] !== name) assert(Math.max(Math.abs(o[1] - x), Math.abs(o[2] - y)) > 1, name + ' is apart from ' + o[0]); });
    if (isT) assert([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has((x + dx) + ',' + (y + dy))), name + ' can be reached and faced');
    else assert(seen.has(x + ',' + y), name + ' can be walked onto');
  }
  /* every secret is hinted by exactly one page; page sources exist */
  const hinted = {}; T.PGB.forEach(p => p.hints.forEach(h => { assert(T.SECBY[h[2]], 'hint target ' + h[2]); hinted[h[2]] = (hinted[h[2]] || 0) + 1; }));
  T.SECB.forEach(s => assert.strictEqual(hinted[s.id], 1, 'one hint for ' + s.id));
  T.PGB.forEach(p => { const n = T.CHB.filter(c => c.page === p.id).length + T.SECB.filter(s => s.page === p.id).length; assert.strictEqual(n, 1, 'one source for ' + p.id); });
  T.SECB.forEach(s => assert(s.cash >= 5 && s.cash <= 20, 'coins $5-20 for ' + s.id));
  console.log('map ok:', spots.length, 'spots on walkable, reachable tiles');
}

/* ---------- 3. logic ---------- */
{
  const { ctx, log, els } = makeCtx(); const T = ctx.HZbarrio129_test, st = () => ctx.st.b129;
  /* NPCs installed once, held still, sprite looks registered */
  T.TRB.forEach(t => { assert(ctx.NPCS.some(n => n.id === t.id && n.x === t.x && n.y === t.y), 'npc ' + t.id); assert(ctx.NSTILL.includes(t.id)); assert(ctx.GEN[t.id]); });
  assert.strictEqual(T.installNpcsB(), 0, 'no duplicates');
  /* hub entry */
  const mod = ctx.HZparcheMods.find(m => m.id === 'b129'); assert(mod && mod.rank === 0 && mod.available() && mod.badge() === '✨ 0/20');
  /* can't skip: talking to trader 3 at step 0 is just a bark, no trade */
  let tp = T.talkPages('b129_t3'); assert(!tp.trade && tp.pages.length === 1);
  assert.strictEqual(T.completeB('b129_t3', true), null); assert.strictEqual(st().step, 0);
  assert.strictEqual(T.completeB('b129_t2', true), null, 'no skipping');
  /* step 1 via the card: lines → ask → pick right → tip + page p1 + item */
  T.openTrader('b129_t1'); let O = T.B129.ov; assert(O && O.trader === 'b129_t1' && els.length === 1, 'card open');
  assert(/Seño Edelmira/.test(els[0].innerHTML) && /novio de Emily/.test(els[0].innerHTML), 'first line shown');
  /* while the card is up: no walking, no NPC talk, A does nothing underneath */
  ctx.tryMove('up'); ctx.interact(); assert.strictEqual(log.moves, 0); assert.strictEqual(log.inter, 0);
  T.ovNext(); T.ovNext(); T.ovNext(); assert.strictEqual(O.pages[O.i].k, 'ask', 'question after 3 lines');
  assert(O.pages[O.i].opts.every(o => !/\b(the|you|and|what|take)\b/i.test(o.t)), "options are Spanish");
  const right = O.pages[O.i].opts.findIndex(o => o.ok); const c0 = log.cash;
  const r1 = T.ovPick(right); assert(r1 && r1.ok && r1.tip === 5 && log.cash - c0 === 5, 'tip for a right answer');
  assert.strictEqual(st().step, 1); assert(st().pg.p1, 'page 1 from Edelmira'); assert.strictEqual(T.holding().es, 'una mojarra frita');
  assert(T.ovPick(right) === null, 'no second pick'); assert(/Llévame/.test(els[0].innerHTML), 'take-me button');
  T.actB('nav'); assert.strictEqual(T.B129.ov, null); assert.strictEqual(log.nav[log.nav.length - 1].npc, 'b129_t2', 'gold trail to Don Ever');
  /* wrong trader while carrying: «Eso no es pa' mí» with the right name */
  tp = T.talkPages('b129_t5'); assert(!tp.trade && /Eso no es pa' mí\. Eso es pa' Don Ever\./.test(tp.pages[1].es));
  /* a miss still trades, no tip */
  const c1 = log.cash; const r2 = T.completeB('b129_t2', false); assert(r2 && !r2.ok && r2.tip === 0 && log.cash === c1 && st().step === 2, 'miss: trade, no tip');
  assert(!st().tip[1] && st().tip[0], 'tip ledger');
  assert.strictEqual(T.completeB('b129_t2', true), null, 'each trade once');
  /* through the chain */
  for (const [id, pg] of [['b129_t3'], ['b129_t4', 'p3'], ['b129_t5', 'p5'], ['b129_t6']]) { const r = T.completeB(id, true); assert(r, id); if (pg) assert(st().pg[pg], pg + ' from ' + id); }
  assert.strictEqual(T.pgN(), 3);
  const r7 = T.completeB('b129_t7', true); assert(r7.hat && r7.hat.new && ctx.st.look.own.includes('tanboonie'), 'the vueltiao joins the wardrobe');
  assert(T.wearHat(true) && ctx.st.look.hat === 'tanboonie'); assert(T.wearHat(false) && ctx.st.look.hat === 'none');
  const c2 = log.cash; const r8 = T.completeB('b129_t1', true); assert(r8 && r8.cash === 100 && log.cash - c2 === 105 && st().step === 8 && st().done, 'final: +$100 and a tip');
  assert.strictEqual(T.nextWho(), null); assert.strictEqual(T.completeB('b129_t1', true), null);
  tp = T.talkPages('b129_t1'); assert(/vueltiao te queda divino/.test(tp.pages[0].es), 'done line');
  /* already owning the hat pays its price instead */
  { const { ctx: c2x, log: l2 } = makeCtx(); c2x.st.look.own.push('tanboonie'); c2x.st.b129 = { step: 6 };
    const r = c2x.HZbarrio129_test.completeB('b129_t7', true); assert(r.hat && !r.hat.new && r.hat.refund === 120 && l2.cash === 125, 'refund $120 (+ tip)'); }
  /* secrets: each pays once, pages from secrets, bonus once at 20/20 */
  const s0 = T.findB('cangrejo'); assert(s0 && s0.cash === 10 && s0.n === 1); assert.strictEqual(T.findB('cangrejo'), null, 'pays once');
  const cBefore = log.cash; T.findB('hamaca'); assert(st().pg.p2 && log.cash - cBefore === 10, 'page 2 under the hammock');
  T.findB('raspao'); T.findB('loteria'); assert.strictEqual(T.pgN(), 6, 'all 6 pages');
  let bonus = 0; T.SECB.forEach(s => { const r = T.findB(s.id); if (r && r.all) bonus += r.all; });
  assert.strictEqual(T.secN(), 20); assert.strictEqual(bonus, 100, 'bonus once'); assert.strictEqual(T.findB('chivo'), null);
  assert.strictEqual(st().cash, 5 * 7 + 100 + T.SECB.reduce((a, s) => a + s.cash, 0) + 100, 'pesos ledger');
  /* Guía renders with counters */
  ctx.HZbarrio129.open(); assert(log.screens === 1 && /20\/20/.test(ctx.view.innerHTML) && /6\/6/.test(ctx.view.innerHTML) && /8\/8/.test(ctx.view.innerHTML), 'guía counters');
  assert(/Ponerme el vueltiao/.test(ctx.view.innerHTML), 'wear button when owned');
  console.log('chain + secrets ok');
}

/* ---------- 4. finding on the map ---------- */
{
  const { ctx, log, els } = makeCtx(); const T = ctx.HZbarrio129_test;
  const s = T.SECBY.kola;
  /* face it and press A */
  ctx.P.x = s.x; ctx.P.y = s.y + 1; ctx.P.dir = 'up'; ctx.interact();
  assert(ctx.st.b129.sec.kola && els.length === 1 && /Señor Totumo/.test(els[0].innerHTML) && /Kola Román/.test(els[0].innerHTML), 'A facing a secret finds it');
  T.closeOv(); ctx.interact(); assert.strictEqual(log.inter, 0, 'the closing press does not fall through');
  /* A on an NPC still talks; A elsewhere falls through to the game */
  T.B129.swallow = 0; ctx.P.x = 47; ctx.P.y = 44; ctx.P.dir = 'up'; ctx.interact(); assert.strictEqual(T.B129.ov.trader, 'b129_t1', 'trader card'); T.closeOv(true);
  T.B129.swallow = 0; ctx.P.x = 60; ctx.P.y = 30; ctx.interact(); assert.strictEqual(log.inter, 1, 'other tiles go to the game');
  /* step onto one (arrive hook), not while auto-walking */
  const c = T.SECBY.cangrejo; ctx.P.x = c.x; ctx.P.y = c.y; ctx.autoWalk = true; ctx.HZarr112(); assert(!ctx.st.b129.sec.cangrejo, 'not during auto-walk');
  ctx.autoWalk = false; ctx.HZarr112(); assert(ctx.st.b129.sec.cangrejo && T.B129.ov, 'stepping on it finds it'); T.closeOv(true);
  /* keyboard on the card: Escape closes, digits pick */
  T.openTrader('b129_t1'); const key = k => { let stop = false; log.keys.forEach(f => f({ key: k, preventDefault() {}, stopImmediatePropagation() { stop = true; } })); return stop; };
  T.ovNext(); T.ovNext(); T.ovNext(); const ok = T.B129.ov.pages[3].opts.findIndex(o => o.ok); assert(key(String(ok + 1))); assert.strictEqual(ctx.st.b129.step, 1, 'digit picks');
  assert(key('Escape')); assert.strictEqual(T.B129.ov, null); assert(!key('ArrowUp'), 'keys pass through when no card');
  /* frame hook draws without throwing; sparkle only near */
  const calls = []; const cx = { canvas: { width: 800, height: 600 }, save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() { calls.push('fill'); }, fillText() { calls.push('text'); }, strokeText() {} };
  ctx.P.x = 47; ctx.P.y = 46; ctx.HZmap112(cx, 47 * 16 - 400, 46 * 16 - 300, 1, 0, 16);
  /* debug teleport lands next to the target, facing it */
  const tp = ctx.HZbarrio129.debug.tp('t2'); assert(tp && Math.abs(tp.x - 56) + Math.abs(tp.y - 45) === 1); const f = ctx.facing(); assert(f.x === 56 && f.y === 45, 'faces Don Ever');
  const tps = ctx.HZbarrio129.debug.tp('gato'); assert(tps && tps.secret);
  console.log('map interaction ok');
}
/* ---------- 5. Steam Deck: every action a <button>, the close/back buttons labelled, pad chips, no onclick on the card ---------- */
{
  const { ctx, els } = makeCtx(); const T = ctx.HZbarrio129_test;
  const buttonsOnly = h => { assert(!/<(?!button)[a-z]+[^>]*\sdata-b129o?=/.test(h), 'every action is a <button>'); assert(!/\sonclick=/.test(h), 'no inline onclick'); };
  const closeOk = h => { const m = h.match(/<button[^>]*data-b129="x"[^>]*>/); assert(m && /aria-label="[^"]*Close/.test(m[0]), 'B finds ✕ (aria-label Close)'); };
  assert(/body:not\(\[data-input=pad\]\) \.b129pad\{display:none!important\}/.test(rt) && /body\[data-input=pad\] \.b129o \.k\{display:none\}/.test(rt), 'chips only in pad mode, digits hidden there');
  T.openTrader('b129_t1'); const card = els[0]; assert(!card.onclick, 'the overlay is not a click target (its buttons are)');
  let h = card.innerHTML; buttonsOnly(h); closeOk(h); assert(/<span class="hz-b a b129pad" aria-hidden="true">A<\/span> Seguir/.test(h), 'A chip on Seguir'); assert(/<span class="hz-b b b129pad"/.test(h), 'B chip on ✕');
  T.ovNext(); T.ovNext(); T.ovNext(); h = card.innerHTML; buttonsOnly(h); closeOk(h); assert(/class="b129hint2 b129pad"/.test(h) && /elige/.test(h), 'pad hint on the question');
  T.ovPick(0); h = card.innerHTML; buttonsOnly(h); assert(/Llévame/.test(h));
  T.closeOv(true); ctx.HZbarrio129.open(); h = ctx.view.innerHTML; buttonsOnly(h);
  const bk = h.match(/<button[^>]*id="b129bk"[^>]*>/); assert(bk && /aria-label="[^"]*Back/.test(bk[0]) && /type="button"/.test(bk[0]), 'Guía back button');
  assert(/class="b129grid" tabindex="0"/.test(h), 'the secrets grid is a focus stop at the bottom');
  console.log('deck ok');
}
console.log('fx129b_test: all ok');
