/* fx132pets test: strips any fx132pets block from a copy of cur/emp.html (and swaps in the current fx132spice / fx132shop runtimes from
   tools/, so the copy matches what build79 would produce), applies tools/fx132pets.js in memory (anchors, single apply, order after
   fx130pad / fx132spice / fx132shop), parse-checks tools/fx132pets_rt.js, then runs it in a vm with stub game globals plus the real
   PETS sources (base pets, NEWPET, the p2* / p3* generators, fx(), fxText(), useItem()) cut from the page.
   Checks: no two curated or sold pets share an ability key; every legacy pet id maps to one curated pet and still loads; unowned
   legacy pets leave the aisle; fx() counts the curated ability once (never the old bonus); Cariño (fights, cookies, old treats,
   thresholds, ✨ at 5, no decay); item tiers (prices, fish, exact effects, deterministic); the Spanish exchange (Spanish-only replies,
   a miss still completes, Ⓑ before answering costs nothing, no frame twice in a row); every pet ability hook; old saves; pad markup
   (tabs, back, chips, data-pd130b, aria-labels, 12 px); banned words and Lucho's usted. Usage: node tools/fx132pets_test.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const rt = fs.readFileSync(path.join(__dirname, 'fx132pets_rt.js'), 'utf8');
const pagePath = path.join(root, 'cur/emp.html');
const page = fs.existsSync(pagePath) ? fs.readFileSync(pagePath, 'utf8') : null;
let checks = 0; const ok = (c, m) => { assert(c, m); checks++; };
const eq = (a, b, m) => { assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m); checks++; };

/* ---- 0. the build step, in memory, on a copy of the current page ---- */
function swapBlock(s, id, file) {
  const tag = '<script id="' + id + '">'; const a = s.indexOf(tag); if (a < 0) return s;
  const b = s.indexOf('</script>', a); const src = fs.readFileSync(path.join(__dirname, file), 'utf8');
  return s.slice(0, a) + tag + '\n' + src + '\n' + s.slice(b);
}
{
  const { patch, ANCHORS } = require('./fx132pets.js');
  if (page) {
    let s = page;
    const a = s.indexOf('<script id="fx132pets">');
    if (a >= 0) { const b = s.indexOf('</script>', a); s = s.slice(0, a) + s.slice(b + '</script>'.length).replace(/^\n/, ''); }
    s = s.replace('<meta name="fx132pets" content="applied">\n', '');
    s = swapBlock(swapBlock(s, 'fx132spice', 'fx132spice_rt.js'), 'fx132shop', 'fx132shop_rt.js');
    ok(!s.includes('<script id="fx132pets">'), 'stripped');
    const out = patch(s, rt);
    ok(out.includes('<script id="fx132pets">') && out.includes('<meta name="fx132pets" content="applied">'), 'injected');
    for (const id of ['fx130pad', 'fx132spice', 'fx132shop']) ok(out.lastIndexOf('<script id="fx132pets">') > out.lastIndexOf('<script id="' + id + '">'), 'after ' + id);
    assert.throws(() => patch(out, rt), /already applied/); checks++;
    const noShop = s.replace('<script id="fx132shop">', '<script id="fx132shopX">');
    assert.throws(() => patch(noShop, rt), /anchor count 0/); checks++;
    console.log('patch ok:', ANCHORS.length, 'anchors, each exactly once; refuses without fx132shop');
  } else console.log('no cur/emp.html: anchor check skipped');
  new Function(rt);
  ok(!/<\/script/i.test(rt), 'no closing script tag');
  ok(!/Math\.random/.test(rt), 'no Math.random in the runtime');
  for (const bad of [/speechSynthesis/, /SpeechSynthesisUtterance/, /SpeechRecognition/, /getUserMedia/, /<input/i, /<textarea/i, /\beval\(/, /setInterval\(/, /\bILR\b/, /contenteditable/i])
    ok(!bad.test(rt), 'banned in runtime: ' + bad);
  for (const m of rt.matchAll(/font-size:(\d+)px/g)) ok(+m[1] >= 12, 'font-size ' + m[1] + 'px');
  ok(/body:not\(\[data-input=pad\]\) \.s132ptpad\{display:none!important\}/.test(rt), 'glyph chips only in pad mode');
  /* every top-level name is prefixed */
  for (const m of rt.matchAll(/\n(?:function|const|let) ([A-Za-z_$][\w$]*)/g)) ok(/^(s132pt|S132PT)/.test(m[1]), 'prefix: ' + m[1]);
  console.log('runtime parses, no Math.random, no TTS / mic / typing, 12 px minimum, s132pt prefix');
}

/* ---- real sources cut from the page (fallbacks keep the test runnable without it) ---- */
const cut = (a, b) => { if (!page) return null; const i = page.indexOf(a); if (i < 0) return null; const j = page.indexOf(b, i); return j < 0 ? null : page.slice(i, j); };
const SRC = {
  fx: cut('const gLv=', '\n/* Decorations') || `const gLv=k=>st.gear.lv[k]||1,pLv=k=>1+Math.min(2,Math.floor((st.pets.xp[k]||0)/3));const upCost=k=>100,TREAT=20;const gname=k=>GEAR[k].n;
function fx(){const o={atk:0,def:0,crit:0,cash:0,xp:0,time:0,block:0,find:0,cap:0,res:0};const add=(d,lv)=>{if(!d||!d.fx)return;const s=1+.5*(lv-1);Object.entries(d.fx).forEach(([a,v])=>o[a]+=a==="block"?lv:a==="def"||a==="find"||a==="time"?Math.round(v*s):v*s)};
  Object.values(st.gear.eq).forEach(k=>GEAR[k]&&add(GEAR[k],gLv(k)));if(PETS[st.pets.on])add(PETS[st.pets.on],pLv(st.pets.on));return o}`,
  fxText: cut('function fxText(f){', '\nfunction toggleEquip') || 'function fxText(f){return ""}',
  useItem: cut('function useItem(k){', '\nfunction startQTimer'),
  newpet: cut('const NEWPET=[', '\nNEWPET.forEach'),
  p2: cut('const FXR=', '\n/* Gear: escalating'),
  pal2: page ? (() => { const i = page.indexOf('const PAL2='); return page.slice(i, page.indexOf('];', i) + 2); })() : null,
  p3: cut('try{const TPN=', '\ntry{Object.keys(GEAR)')
};
ok(SRC.useItem || !page, 'useItem source');

/* ---- the stub game ---- */
const FISH = [{ id: 'mojarra', es: 'la mojarra', en: 'mojarra' }, { id: 'pargo', es: 'el pargo', en: 'snapper' }];
function makeCtx(opt) {
  opt = opt || {};
  const log = { toasts: [], pops: [], saves: 0, rb: 0, play: [], gains: [], spice: [], br: [], bus: [], talkView: 0, world: 0, menu: 0, shop: 0, locker: 0 };
  const tq = []; const mo = [];
  const nodes = {};
  const view = { hidden: false, html: '', set innerHTML(h) { this.html = h; }, get innerHTML() { return this.html; },
    querySelector(sel) { if (sel === '#s132ptRoot') return this.html.includes('id="s132ptRoot"') ? { id: 's132ptRoot' } : null; return nodes[sel] || null; },
    querySelectorAll(sel) { return nodes['ALL:' + sel] || []; } };
  const listeners = {};
  const hub = { kids: [], appendChild(b) { this.kids.push(b); hubBtn = b; } }; let hubBtn = null;
  const s129 = { bag: { mojarra: 1, pargo: 0 }, don: {}, n: 3 };
  const ctx = {
    console, Date, Math, JSON, Set, Map, Array, Object, String, RegExp, Error, Number, isFinite, Symbol, Promise,
    setTimeout: f => { tq.push(f); return tq.length; }, clearTimeout() {},
    addEventListener(t, f) { (listeners[t] = listeners[t] || []).push(f); },
    MutationObserver: class { constructor(f) { mo.push(f); } observe() {} },
    document: { head: { insertAdjacentHTML(p, h) { log.css = h; } }, body: { dataset: {} },
      addEventListener(t, f) { (listeners['doc:' + t] = listeners['doc:' + t] || []).push(f); },
      getElementById: id => id === 'view' ? view : id === 'hub126' ? (opt.noHub ? null : hub) : id === 's132pthub' ? hubBtn : id === 's132ptcss' ? (log.css ? {} : null) : null,
      createElement: () => ({ setAttribute(k, v) { this[k] = v; }, addEventListener(t, f) { this['on' + t] = f; } }) },
    HZvm88: { 'Hola, ¿cómo estás?': 1 },
    HZplaySeq: a => { log.play.push(a); return true; },
    HZbr90: { ans: (...a) => log.br.push(a) },
    HZspice132: { shop: { breakOne: b => { log.spice.push(['break', b.mode]); const L = b.s132 && b.s132.locks, l = L && L.find(x => !x.broken); if (!l) return null; l.broken = true; return l.t; },
      setWin: (b, ms) => { log.spice.push(['win', ms]); (b.s132 = b.s132 || {}).winMs = ms; return ms; }, winMs: b => (b.s132 && b.s132.winMs) || 400 } },
    HZpesca129_test: { F: { par: null }, FISH, S: () => s129, sellableS: id => Math.max(0, (s129.bag[id] | 0) - (s129.don[id] ? 0 : 1)) },
    HZpandilla129_test: { P129: { talk: null }, consts: { P129_CONF: 3 }, p129talkView() { log.talkView++; } },
    HZbarrio129_test: { SECB: [{ id: 's1', x: 10, y: 5 }, { id: 's2', x: 40, y: 40 }, { id: 's3', x: 12, y: 10 }], S: () => ({ sec: { s3: 1 } }) },
    view, __L: log, __DAY: opt.day || '2026-12-11', __nodes: nodes, __tq: tq, __mo: mo, __s129: s129, __hub: hub, __listeners: listeners
  };
  const bus = {};
  ctx.HZbus = { on: (e, f) => { (bus[e] = bus[e] || []).push(f); }, emit: (e, p) => { log.bus.push([e, p]); (bus[e] || []).forEach(f => f(p)); } };
  ctx.HZconfianza129 = { gain: (w, n, why) => { log.gains.push([w, n, why]); ctx.HZbus.emit('f129', { who: w, n, why }); return { who: w, n }; } };
  if (opt.noSpice) delete ctx.HZspice132;
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(`
    var st=${JSON.stringify(opt.st || { cash: 1000, hp: 40, xp: 100, items: { coffee: 1, intel: 2, hook: 2, wingman: 2, net: 0 }, pets: { own: [], on: '', xp: {} }, gear: { eq: { weapon: 'pen' }, lv: {}, own: ['pen'] }, dex: {}, fr: {} })};
    let screen=null;var mode="world";var battle=null;var P={x:10,y:10,dir:"down"};let shopTab="sup";
    const GEAR={pen:{n:"Red Pen",slot:"weapon",price:120,fx:{atk:.15}}};
    const LBY={L1:{mn:"un truco"},L2:{}};
    const PETQ={rex:["*woof*"]};
    const PETS={
     rex:{n:"Rex, perro rescatista",price:450,d:"",fx:{block:1}},
     whiskers:{n:"Don Bigotes",price:300,d:"",fx:{find:2}},
     goose:{n:"Ganso del parque",price:250,d:"",fx:{xp:.15}},
     falcon:{n:"Halcón de la Sabana",price:800,d:"",fx:{atk:.1,crit:.03}}};
    Object.assign(PETS,{eagle:{n:"El Cóndor",price:650,d:"",fx:{xp:.1,cash:.1}},bot:{n:"Robot rescatista",price:550,d:"",fx:{block:1,def:1}},raven:{n:"Guacamaya",price:500,d:"",fx:{cap:.2,crit:.01}}});
    ${SRC.fxText}
    ${SRC.newpet ? SRC.newpet + '\nNEWPET.forEach(([k,n,tpl,price,fxo,c,d])=>{PETS[k]={n,price,d,fx:fxo,tpl,c}});' : 'PETS.parrot={n:"Loro chismoso",price:350,d:"",fx:{xp:.1},tpl:"bird",c:[]};PETS.hawk={n:"Red-tailed Hawk",price:520,d:"",fx:{atk:.1},tpl:"bird",c:[]};'}
    ${SRC.p2 || 'PETS.p20={n:"German Shepherd",price:240,d:"",fx:{xp:.16},tpl:"dog",c:[]};PETS.p21={n:"Beagle",price:295,d:"",fx:{cash:.1},tpl:"dog",c:[]};'}
    ${SRC.pal2 || ''}
    ${SRC.p3 || 'PETS.p30={n:"Solar Hound",price:300,d:"",fx:{def:2},tpl:"dog",c:[]};'}
    __L.allPets=Object.keys(PETS);
    /* the page trims generated pets you don't own before fx132pets loads */
    {const ownP=new Set((st.pets&&st.pets.own)||[]);Object.keys(PETS).forEach(k=>{if(/^p\\d/.test(k)&&!ownP.has(k)&&!(st.pets&&st.pets.on===k))delete PETS[k]})}
    ${SRC.fx}
    const odMax=()=>5;
    const maxHP=()=>40;
    function today(){return __DAY}
    function save(){__L.saves++} function toast(t){__L.toasts.push(t)} function popText(t){__L.pops.push(t)} function updHud(){} function tone(){} function clearTimers(){}
    var sfx={ok(){},tap(){},cash(){},rank(){},no(){}};
    function gainXP(n){st.xp+=n} function gainCash(n){st.cash+=n>0?Math.round(n*(1+fx().cash)):n}
    function shuffle(a){return a.slice()}
    function makeQ(it){const src=((battle&&battle.queue)||[]).find(x=>x.it&&x.it.id===it.id)||{q:"",opts:[]};return {it,q:src.q,opts:src.opts.map(o=>Object.assign({},o))}}
    function openScreen(fn){mode="screen";screen=fn;view.hidden=false;fn()}
    function toWorld(){mode="world";screen=null;view.hidden=true;__L.world++}
    function renderMenu(){__L.menu++} function renderShop(){__L.shop++} function renderLocker(){__L.locker++}
    function toggleEquip(code){const[t,k]=code.split(":");if(t==="p"){st.pets.on=st.pets.on===k?"":k}save()}
    function renderBattle(){__L.rb++}
    function startBattle(cfg){clearTimers();battle=Object.assign({active:true,i:0,phase:"q",queue:[],removed:[],hook:false,combo:0,od:0,cash:0,xp:0,correct:0,wrong:0,mode:"wild",atk:3,firstTry:{}},cfg);renderBattle()}
    function endBattle(){const b=battle;if(!b||!b.active)return;b.active=false;b.phase="end"}
    function nextQ(){const b=battle;b.i++;b.phase="q";b.pick=null;b.removed=[];b.hook=false;renderBattle()}
    /* the parts of the real answer() the pets read */
    function answer(k){const b=battle;if(!b||b.phase!=="q")return;const q=b.queue[b.i];const ok=k>=0&&q.opts[k].ok;b.pick=k;b.lastOk=ok;
      if(ok&&b.mode!=="medic"){const fd=fx().find;if(fd){st.cash+=fd;b.cash+=fd}}
      if(ok&&b.mode!=="medic")b.od=Math.min(odMax(),(b.od||0)+1);
      b.ansMs=b.__ms!=null?b.__ms:99999;
      if(ok){b.correct++;b.combo++;b.phase=b.mode==="medic"?"result":"timing";return}
      b.wrong++;const gf=fx();if(b.atk&&(b.blocked||0)<gf.block){b.blocked=(b.blocked||0)+1}
      b.phase="result"}
    ${SRC.useItem || 'function useItem(k){const b=battle;if(!st.items[k])return;st.items[k]--;if(k==="coffee"){st.hp=Math.min(maxHP(),st.hp+15)}if(k==="intel"){const q=b.queue[b.i];const wrong=q.opts.map((o,i)=>o.ok?-1:i).filter(i=>i>=0);b.removed=shuffle(wrong).slice(0,2)}if(k==="hook"){b.hook=true}if(k==="wingman"){const q=b.queue[b.i];b.queue.push(makeQ(q.it));b.i++;b.removed=[];b.hook=false;clearTimers()}save();renderBattle()}'}
  `, ctx);
  if (opt.pre) vm.runInContext(opt.pre, ctx);
  vm.runInContext(rt, ctx);
  const T = ctx.HZpets132_test;
  const run = code => vm.runInContext(code, ctx);
  const flush = () => { let n = 0; while (tq.length && n++ < 200) { const f = tq.shift(); try { f(); } catch (e) { throw e; } } };
  return { ctx, log, T, run, flush, view, nodes, hub: () => hubBtn };
}
const Q = (n, extra) => Array.from({ length: n }, (_, i) => Object.assign({ it: { id: 'q' + i, lid: 'L1' }, q: 'Pregunta ' + i, opts: [{ t: 'Hola, ¿cómo estás?', ok: true }, { t: 'mala A' + i, ok: false }, { t: 'mala B' + i, ok: false }, { t: 'mala C' + i, ok: false }] }, extra || {}));
const own = (k, on) => ({ cash: 1000, hp: 40, xp: 100, items: { coffee: 1, intel: 2, hook: 2, wingman: 2, net: 0 }, pets: { own: [].concat(k), on: on || [].concat(k)[0], xp: {} }, gear: { eq: { weapon: 'pen' }, lv: {}, own: ['pen'] }, dex: {}, fr: {} });

/* ---- 1. the curated roster: one ability each ---- */
{
  const { T, run } = makeCtx();
  const R = T.S132PT_ROSTER;
  ok(R.length >= 22 && R.length <= 26, 'about 24 curated pets: ' + R.length);
  const abs = R.map(c => c.ab); eq(new Set(abs).size, abs.length, 'no two curated pets share an ability key');
  eq(new Set(R.map(c => c.id)).size, R.length, 'unique ids');
  for (const c of R) {
    ok(Array.isArray(c.V) && c.V.length === 5, 'five levels ' + c.id);
    if (c.every) { ok(c.V[0] === 0, c.id + ' starts with the start-of-fight effect'); for (let i = 2; i < 5; i++) ok(c.V[i] < c.V[i - 1], c.id + ' every-N shrinks each level'); }
    else for (let i = 1; i < 5; i++) ok(c.V[i] > c.V[i - 1], c.id + ' grows every level');
    ok(T.S132PT_AB[c.ab], 'ability text ' + c.ab); ok(['full', 'simplified'].includes(T.S132PT_HOOK[c.ab]), 'hook status ' + c.ab);
    for (let lv = 1; lv <= 5; lv++) { const t = T.S132PT_AB[c.ab](c.V[lv - 1], lv); ok(t[0] && t[1] && t[0] !== t[1], 'es/en ' + c.id + ' ' + lv); }
    ok(!/\b(the|dog|cat|hawk|bird|robot rescue)\b/i.test(c.es), 'Spanish name ' + c.es);
    if (c.nw) { ok(c.price >= 250 && c.price <= 800, 'price band ' + c.id); ok(c.tpl && c.c && c.c.length === 3, 'sprite ' + c.id); ok(T.S132PT_Q[c.id] && T.S132PT_Q[c.id].length, 'PETQ ' + c.id); }
  }
  for (const k of ['rex', 'whiskers', 'goose', 'falcon', 'eagle', 'raven', 'bot', 'parrot', 'iguana', 'burro', 'pelicano', 'perezoso', 'titi', 'tortuga', 'gallo', 'ponche'])
    ok(T.S132PT_BY[k], 'roster has ' + k);
  eq(T.S132PT_BY.rex.ab, 'escudo', 'Rex blocks'); eq(T.S132PT_BY.whiskers.ab, 'pesos', 'Don Bigotes pays per right answer');
  /* level texts and the burro's errands */
  eq(T.s132ptText('rex', 1)[0], 'Ataja el primer golpe de cada pelea, y cada golpe atajado te da +1 carga de tumbao.', 'Rex L1 text');
  ok(/3 Tintos, 1 Pista y 1 Truco/.test(T.S132PT_AB.mandado(5, 5)[0]), 'burro L5 list');
  ok(run('Object.keys(PETS).length') >= R.length, 'curated pets in PETS');
  console.log('roster ok:', R.length, 'pets,', new Set(abs).size, 'unique abilities');
}

/* ---- 2. legacy pets: every id still loads, maps to one curated pet, and leaves the aisle unless owned ---- */
{
  const legacyOwned = ['maverick', 'snowball', 'p20', 'p31', 'hawk'];
  const { T, run, log } = makeCtx({ st: Object.assign(own(legacyOwned, 'p20'), {}) });
  /* the creature-focus roster (s149) trimmed the page's pet list on purpose (52 at s150), so the old «> 60» bar is gone. The contract now:
     the real page list still carries legacy ids beyond the curated roster (so the mapping below means something) and the owned legacy pets */
  const all = log.allPets, legacyIds = all.filter(k => !T.S132PT_BY[k]);
  console.log('page pet list:', all.length, 'ids,', legacyIds.length, 'legacy beyond the curated roster');
  ok(!page || (all.length >= T.S132PT_ROSTER.length && legacyIds.length >= 10), 'real legacy roster: ' + all.length + ' ids, ' + legacyIds.length + ' legacy');
  ok(!page || legacyOwned.filter(k => all.includes(k)).length >= 3, 'the owned legacy pets in this check exist on the page: ' + legacyOwned.filter(k => all.includes(k)));
  const P = run('PETS');
  const kept = Object.getOwnPropertyNames(P);
  for (const k of kept) { const b = T.s132ptBaseOf(k); ok(b && T.S132PT_BY[b], 'maps: ' + k + ' -> ' + b); }
  /* p2 / p3 the page already trimmed still map by their template */
  for (const k of all) if (!P[k]) ok(/^p\d/.test(k), 'only generated pets are trimmed: ' + k);
  for (const k of legacyOwned) if (all.includes(k)) { ok(P[k], 'owned legacy loads ' + k); ok(Object.keys(P).includes(k), 'owned legacy shows ' + k); }
  const keys = Object.keys(P), cur = T.S132PT_ROSTER.map(c => c.id);
  eq(keys.slice(0, cur.length), cur, 'the aisle lists the curated roster first, in order');
  const sold = keys.filter(k => !legacyOwned.includes(k));
  eq(sold, cur, 'only curated pets are sold');
  const sab = sold.map(k => T.s132ptCur(k).ab); eq(new Set(sab).size, sab.length, 'no two sold pets share an ability key');
  for (const k of kept) if (!cur.includes(k) && !legacyOwned.includes(k)) { ok(!keys.includes(k), 'unowned legacy hidden ' + k); ok(P[k] && P[k].n, 'but still loads ' + k); }
  /* old saves: the active legacy pet gets its curated ability */
  const ab = run('HZpets132.ability("p20")'); ok(ab && ab.id === 'rex' && ab.ab === 'escudo', 'p20 (dog) is a Rex look');
  ok(/^Aspecto de Rex, perro rescatista/.test(P.p20.d), 'legacy description names its curated pet');
  eq(T.s132ptBaseOf('osprey'), 'pelicano', 'named override'); eq(T.s132ptBaseOf('kestrel'), 'gallo', 'named override 2');
  if (P.p31) eq(T.s132ptBaseOf('p31'), T.S132PT_TPL[P.p31.tpl], 'p3 by template');
  /* a pet the aisle can buy later: the base purchase pushes into st.pets.own; the next renderShop shows it */
  run('st.pets.own.push("husky");renderShop()'); ok(Object.keys(run('PETS')).includes('husky'), 'newly owned legacy pet becomes visible');
  console.log('legacy ok:', kept.length, 'pet ids load and map,', sold.length, 'sold');
}

/* ---- 3. fx(): the curated ability once, never the old bonus ---- */
{
  const { run, T } = makeCtx({ st: own(['rex', 'whiskers', 'falcon', 'p20', 'goose']) });
  const f = () => run('fx()');
  run('st.pets.on="rex"'); eq(f().block, 1, 'Rex L1 blocks 1 (old fx counted once, not twice)');
  run('st.s132pets.car.rex=30;'); eq(f().block, 5, 'Rex L5 blocks 5');
  run('st.pets.on="whiskers"'); eq(f().find, 2, 'Don Bigotes L1 $2'); eq(f().block, 0, 'no Rex now');
  run('st.pets.on="falcon"'); const o = f(); eq(+o.atk.toFixed(3), +(0.15 + 0.10).toFixed(3), 'hawk +10% on top of the pen'); eq(o.crit, 0, 'the old falcon crit is gone');
  run('st.pets.on="goose";st.pets.xp.goose=6'); eq(T.s132ptLv('goose'), 3, 'old 6 treats = 12 points = Cariño 3'); eq(+f().xp.toFixed(2), 0.16, 'goose L3 +16% XP');
  run('st.pets.on="p20"'); eq(f().block, 1, 'legacy dog look = Rex'); eq(f().xp, 0, 'its old FXR bonus is not counted');
  run('st.pets.on=""'); eq(f().block, 0, 'no pet, no bonus'); eq(+f().atk.toFixed(2), 0.15, 'gear still counted');
  run('st.pets.on="rex"'); ok(run('st.pets.on') === 'rex', 'st.pets.on restored after fx()');
  console.log('fx ok');
}

/* ---- 4. Cariño ---- */
{
  const { run, T, log } = makeCtx({ st: own(['canela']) });
  eq([0, 3, 4, 9, 10, 17, 18, 29, 30, 99].map(T.s132ptLvOf), [1, 1, 2, 2, 3, 3, 4, 4, 5, 5], 'thresholds 4 / 10 / 18 / 30');
  const fight = () => { run('startBattle({items:[]});battle.queue=' + JSON.stringify(Q(3)) + ';endBattle()'); };
  for (let i = 0; i < 4; i++) fight();
  eq(T.s132ptPts('canela'), 4, 'four fights = 4 points'); eq(T.s132ptLv('canela'), 2, 'Cariño 2'); ok(log.toasts.some(t => /Canela, perrita criolla sube a Cariño 2\/5/.test(t)), 'level-up toast');
  const c0 = run('st.cash');
  ok(T.s132ptStartEx('pet', 'canela'), 'cookie exchange opens'); T.s132ptPick(0);
  eq(run('st.cash'), c0 - 30, '$30 a cookie'); eq(T.s132ptPts('canela'), 7, '+3 points');
  run('st.s132pets.car.canela=29'); T.s132ptStartEx('pet', 'canela'); T.s132ptPick(1); eq(T.s132ptLv('canela'), 5, 'Cariño 5');
  ok(/ ✨$/.test(run('PETS.canela.n')), '✨ on the name at Cariño 5');
  ok(!T.s132ptCheckTreat('canela').ok && T.s132ptCheckTreat('canela').max, 'no cookies past 5'); ok(!T.s132ptStartEx('pet', 'canela'), 'exchange refuses at max');
  const p = T.s132ptPts('canela'); run('__DAY="2027-03-01"'); run('toWorld()'); fight(); ok(T.s132ptPts('canela') >= p, 'no decay');
  ok(!T.s132ptCheckTreat('rex').ok, 'cookies only for pets you own');
  run('st.cash=10'); run('st.s132pets.car.canela=0'); ok(!T.s132ptCheckTreat('canela').ok, 'cookie needs $30');
  ok(/Te faltan \$20/.test(T.s132ptCheckTreat('canela').why[0]), 'says what is missing');
  console.log('cariño ok');
}

/* ---- 5. item upgrades: tiers, prices, fish, exact effects, deterministic ---- */
{
  const I = makeCtx().T.S132PT_ITEMS;
  for (const k of ['coffee', 'intel', 'hook', 'wingman']) { eq(I[k].tiers.length, 3, '3 tiers ' + k); for (let i = 1; i < 3; i++) ok(I[k].tiers[i].pr > I[k].tiers[i - 1].pr, 'price climbs ' + k); I[k].tiers.forEach(t => ok(t.d[0] && t.d[1] && t.es, 'texts ' + k)); }
  eq(I.coffee.tiers.map(t => t.es), ['Tinto doble', 'Tinto con panela', 'Tinto de greca'], 'Tinto names');
  const { run, T, log, nodes, ctx } = makeCtx({ st: own(['rex']) });
  /* buying: right or wrong reply, it completes */
  const buy = (k, pick) => { ok(T.s132ptStartEx('item', k), 'exchange ' + k); return T.s132ptPick(pick == null ? 0 : pick); };
  let c0 = run('st.cash'); buy('coffee', 0); eq(T.s132ptS().it.coffee, 1, 'Tinto doble'); eq(run('st.cash'), c0 - 60, '$60');
  buy('coffee', 1); eq(T.s132ptS().it.coffee, 2, 'Tinto con panela (a miss still buys)');
  ok(!T.s132ptCheckUp('coffee').ok && /pescado repetido/.test(T.s132ptCheckUp('coffee').why[0]), 'Tinto de greca needs a spare fish');
  ctx.__s129.bag.mojarra = 3; const ck = T.s132ptCheckUp('coffee'); ok(ck.ok && ck.fish.id === 'mojarra', 'spare mojarra found');
  buy('coffee', 0); eq(T.s132ptS().it.coffee, 3, 'Tinto de greca'); eq(ctx.__s129.bag.mojarra, 2, 'exactly one fish taken, never the last');
  ok(T.s132ptCheckUp('coffee').max, 'max');
  run('st.cash=5'); ok(!T.s132ptCheckUp('intel').ok, 'needs cash'); run('st.cash=2000');
  /* Ⓑ before answering: nothing paid, nothing bought */
  c0 = run('st.cash'); T.s132ptStartEx('item', 'intel'); T.s132ptBack(); eq(run('st.cash'), c0, 'Ⓑ costs nothing'); eq(T.s132ptS().it.intel, 0, 'nothing bought');
  /* effects in battle */
  run('startBattle({mode:"wild"});battle.queue=' + JSON.stringify(Q(6)) + ';st.hp=40;battle.od=0');
  run('useItem("coffee")'); eq(run('battle.od'), 3, 'Tinto de greca: +3 charges'); eq(run('st.hp'), 40, 'full HP');
  run('st.items.coffee=2'); nodes['[data-it="coffee"]'] = { disabled: true, textContent: 'Tinto x2' }; T.s132ptPost(run('battle'));
  ok(!nodes['[data-it="coffee"]'].disabled, 'upgraded Tinto usable at full HP'); eq(nodes['[data-it="coffee"]'].textContent, 'Tinto de greca x2', 'tier name on the button');
  buy('intel', 0); buy('intel', 0); /* Pista larga: this + 2 more */
  run('battle.removed=[];useItem("intel")'); const r0 = run('battle.removed.slice()'); eq(r0.length, 2, 'base Pista removes two');
  const seen = [];
  for (let i = 0; i < 3; i++) { run('nextQ()'); seen.push(run('battle.removed.slice()')); }
  eq(seen.map(x => x.length), [2, 2, 0], 'Pista larga covers the next 2 questions only');
  ok(seen.slice(0, 2).every(x => x.every(i => run('battle.queue').length && i > 0)), 'never the right answer');
  /* deterministic: the same question gives the same cut */
  const q = Q(1)[0]; const b1 = { removed: [] }, b2 = { removed: [] }; T.s132ptCut(b1, q, 2); T.s132ptCut(b2, q, 2); eq(b1.removed, b2.removed, 'same cut every time');
  const q3 = { q: 'x', opts: [{ t: 'a', ok: true }, { t: 'b', ok: false }, { t: 'c', ok: false }] }, b3 = { removed: [] }; eq(T.s132ptCut(b3, q3, 2), 1, 'always leaves one wrong option');
  /* Truco de la casa: the trick stays 3 questions and cuts one each */
  buy('hook', 0); buy('hook', 0); buy('hook', 0); eq(T.s132ptS().it.hook, 3, 'Truco de la casa');
  run('startBattle({mode:"wild"});battle.queue=' + JSON.stringify(Q(6)) + ';useItem("hook")'); eq(run('battle.hook'), true, 'trick now'); eq(run('battle.removed.length'), 1, 'and one wrong option gone');
  const tr = []; for (let i = 0; i < 3; i++) { run('nextQ()'); tr.push([run('battle.hook'), run('battle.removed.length')]); }
  eq(tr, [[true, 1], [true, 1], [false, 0]], 'trick + cut on the next 2 questions, then off');
  /* Xolo pilo: the question that comes back has one wrong option fewer and the trick */
  buy('wingman', 0); buy('wingman', 1);
  run('startBattle({mode:"wild"});battle.queue=' + JSON.stringify(Q(2)) + ';useItem("wingman")');
  const back = run('battle.queue.length-1'); eq(run('battle.queue[' + back + '].s132ptX'), 2, 'the pushed question is tagged');
  run('battle.i=' + (back - 1) + ';nextQ()'); eq(run('battle.removed.length'), 1, 'comes back with one wrong option fewer'); eq(run('battle.hook'), true, 'and the trick');
  /* no tier, no change */
  const z = makeCtx({ st: own(['rex']) }); z.run('startBattle({mode:"wild"});battle.queue=' + JSON.stringify(Q(4)) + ';useItem("intel");nextQ()'); eq(z.run('battle.removed.length'), 0, 'plain Pista: one question');
  console.log('items ok');
}

/* ---- 6. the Spanish exchange ---- */
{
  const { run, T, log, view } = makeCtx({ st: own(['rex', 'p20']) });
  const EN = /\b(the|you|yes|thanks|please|here|is|it|and|for|my|ok)\b/i;
  const fids = [];
  for (let i = 0; i < 14; i++) {
    const kind = i % 2 ? 'item' : 'pet'; const k = kind === 'pet' ? 'rex' : ['intel', 'hook', 'wingman', 'coffee'][(i >> 1) % 4];
    run('st.cash=5000;st.s132pets.car.rex=0;st.s132pets.it.' + k + '=0'); run('__s129.bag.mojarra=5');
    ok(T.s132ptStartEx(kind, k), 'start ' + kind + ' ' + k);
    const E = T.S132PT.ex; ok(E.fr.opts.length >= 2 && E.fr.opts.length <= 3, '2-3 replies'); ok(E.fr.opts.filter(o => o.ok).length === 1, 'one right reply');
    E.fr.opts.forEach(o => ok(!EN.test(o.t), 'Spanish-only reply: ' + o.t));
    ok(view.html.includes('Tú respondes:') && view.html.includes('s132ptopt'), 'reply buttons on screen');
    fids.push(kind + ':' + E.fr.fid);
    const wrong = E.fr.opts.findIndex(o => !o.ok), pick = i % 3 === 0 ? wrong : E.fr.opts.findIndex(o => o.ok);
    const cash0 = run('st.cash'); const r = T.s132ptPick(pick); ok(E.res, 'completes either way'); ok(run('st.cash') < cash0, 'paid');
    if (!r) { ok(view.html.includes('se dice: «' + E.fr.right.replace(/&/g, '&amp;').replace(/'/g, '&#39;') + '»') || view.html.includes('se dice:'), 'gentle recast'); }
    ok(view.html.includes('data-s132pt="done"'), 'Listo button'); T.s132ptCancel();
  }
  for (const kind of ['pet', 'item']) { const f = fids.filter(x => x.startsWith(kind)); for (let i = 1; i < f.length; i++) ok(f[i] !== f[i - 1], 'no frame twice in a row: ' + f[i]); }
  ok(log.br.length === 14 && log.br.every(a => /^s132pt:/.test(a[0])), 'reported to HZbr90');
  ok(log.bus.some(([e, p]) => e === 'p122' && p.mod === 'taller'), 'p122 taller events');
  /* a missed frame comes back first */
  const T2 = makeCtx({ st: own(['rex']) }); T2.T.s132ptStartEx('pet', 'rex'); const miss = T2.T.S132PT.ex.fr.fid; T2.T.s132ptPick(T2.T.S132PT.ex.fr.opts.findIndex(o => !o.ok)); T2.T.s132ptCancel();
  T2.T.s132ptStartEx('pet', 'rex'); T2.T.s132ptPick(0); T2.T.s132ptCancel(); T2.T.s132ptStartEx('pet', 'rex'); eq(T2.T.S132PT.ex.fr.fid, miss, 'the missed frame returns');
  /* «Se llama» vs «Me llamo» */
  const F = T.s132ptFrames('pet', { nom: 'Rex', pr: 30 }).find(f => f.fid === 'pt_name'); eq(F.right, 'Se llama Rex.', 'right reply'); ok(F.opts.some(o => o.t === 'Me llamo Rex.'), 'the classic miss');
  console.log('exchange ok');
}

/* ---- 7. every pet ability hook ---- */
const battleWith = (pet, lvPts, cfg, extra) => {
  const c = makeCtx(Object.assign({ st: own([pet]) }, extra || {}));
  c.run('st.s132pets={car:{' + pet + ':' + (lvPts || 0) + '}}');
  c.run('startBattle(' + JSON.stringify(Object.assign({ mode: 'wild' }, cfg || {})) + ');battle.queue=' + JSON.stringify(Q(14, (cfg && cfg.qx) || {})) + ';renderBattle()');
  return c;
};
const right = (c, ms) => { if (ms != null) c.run('battle.__ms=' + ms); c.run('answer(0)'); c.run('battle.phase="result"'); c.run('nextQ()'); };
const wrong = c => { c.run('answer(1)'); c.run('nextQ()'); };
{
  /* tití L3: one wrong option gone on the first 3 questions */
  let c = battleWith('titi', 10); const rm = []; for (let i = 0; i < 4; i++) { rm.push(c.run('battle.removed.length')); right(c); } eq(rm, [1, 1, 1, 0], 'tití L3');
  /* robot L2: the trick shows on the first 2 */
  c = battleWith('bot', 4); const hk = []; for (let i = 0; i < 3; i++) { hk.push(c.run('battle.hook')); right(c); } eq(hk, [true, true, false], 'robot L2');
  c = battleWith('bot', 0); c.run('battle.queue[1].it.lid="L2"'); right(c); eq(c.run('battle.hook'), false, 'no trick text, no trick (no crash)');
  /* iguana: one lock at a boss start; L3 another every 10 right answers */
  const locks = '[{t:"comida",broken:false},{t:"fe",broken:false},{t:"mar",broken:false}]';
  c = makeCtx({ st: own(['iguana']) }); c.run('st.s132pets={car:{iguana:10}};startBattle({mode:"boss",s132:{locks:'+locks+'}});battle.queue=' + JSON.stringify(Q(14)));
  eq(c.run('battle.s132.locks.filter(l=>l.broken).length'), 1, 'iguana breaks one lock as the boss fight starts (after fx132spice armed them)');
  for (let i = 0; i < 10; i++) right(c); eq(c.run('battle.s132.locks.filter(l=>l.broken).length'), 2, 'and another after 10 right answers (Cariño 3)');
  c = makeCtx({ st: own(['iguana']) }); c.run('startBattle({mode:"wild"})'); eq(c.log.spice.length, 0, 'never on street fights');
  c = makeCtx({ st: own(['iguana']), noSpice: true }); c.run('startBattle({mode:"boss"})'); ok(true, 'no spice: degrades quietly');
  /* mariamulata: the ring window */
  c = makeCtx({ st: own(['mariamulata']) }); c.run('startBattle({mode:"boss"})'); eq(c.log.spice.find(x => x[0] === 'win'), ['win', 550], 'ring 400 + 150 ms');
  c = makeCtx({ st: own(['mariamulata']), pre: '' }); c.run('st.s132pets={car:{mariamulata:30}};startBattle({mode:"wild",s132:{winMs:600}})'); eq(c.log.spice.find(x => x[0] === 'win'), ['win', 950], 'stacks on Tinto cargado: 600 + 350');
  /* babilla: first bite, then every 12 at L2 */
  c = battleWith('babilla', 4); eq(c.run('battle.autocrit'), true, 'first bite set as the fight starts');
  c.run('battle.autocrit=false'); for (let i = 0; i < 12; i++) right(c); eq(c.run('battle.autocrit'), true, 'another after 12 right answers');
  /* tortuga: slow and right */
  c = battleWith('tortuga', 0); let xp = c.run('st.xp'); right(c, 6000); eq(c.run('st.xp') - xp, 3, '+3 XP after 6 s'); xp = c.run('st.xp'); right(c, 3000); eq(c.run('st.xp') - xp, 0, 'nothing when fast');
  /* colibrí: every 5 in a row */
  c = battleWith('colibri', 0); let cash = c.run('st.cash'); for (let i = 0; i < 5; i++) right(c); eq(c.run('st.cash') - cash, 4, '+$4 at 5 in a row');
  /* tucán: memory questions */
  c = battleWith('tucan', 0, { qx: { recall: false } }); c.run('battle.queue[0].mirror=true'); cash = c.run('st.cash'); right(c); eq(c.run('st.cash') - cash, 3, '+$3 on a reshaped question');
  /* lechuza: El Café */
  c = battleWith('lechuza', 0, { mode: 'medic' }); xp = c.run('st.xp'); c.run('answer(0)'); eq(c.run('st.xp') - xp, 3, '+3 XP in El Café');
  /* cangrejo: boss wins only */
  c = makeCtx({ st: own(['cangrejo']) }); c.run('startBattle({mode:"boss",foeHP:0})'); cash = c.run('st.cash'); c.run('endBattle()'); eq(c.run('st.cash') - cash, 20, '+$20 for a boss win');
  c = makeCtx({ st: own(['cangrejo']) }); c.run('startBattle({mode:"boss",foeHP:30})'); cash = c.run('st.cash'); c.run('endBattle()'); eq(c.run('st.cash') - cash, 0, 'not when you leave');
  /* perezoso: the first fight of the day */
  c = makeCtx({ st: own(['perezoso']) }); cash = c.run('st.cash'); c.run('startBattle({});endBattle();startBattle({});endBattle()'); eq(c.run('st.cash') - cash, 10, 'once a day');
  c.run('__DAY="2026-12-12";startBattle({});endBattle()'); eq(c.run('st.cash') - cash, 20, 'again the next day');
  /* burro L3: errands once a day, the 9 cap */
  c = makeCtx({ st: own(['burro']) }); c.run('st.s132pets={car:{burro:10}};st.items.coffee=8;st.items.intel=0;toWorld();toWorld()');
  eq([c.run('st.items.coffee'), c.run('st.items.intel')], [9, 1], 'cap 9 on Tinto, +1 Pista, once'); ok(c.log.toasts.filter(t => /mandado/.test(t)).length === 1, 'one toast');
  /* Canela: +1 trust on the first talks of the day, never the full bar */
  c = makeCtx({ st: own(['canela']) }); c.run('st.s132pets={car:{canela:4}}');
  const talk = conf => { c.run('HZpandilla129_test.P129.talk={phase:"ask",started:false,conf:' + conf + '}'); c.T.s132ptTalkTick(); return c.run('HZpandilla129_test.P129.talk.conf'); };
  eq([talk(0), talk(0), talk(0)], [1, 1, 0], 'Canela L2: 2 talks a day'); eq(talk(2), 2, 'never the last point');
  eq(c.log.talkView, 2, 'the talk screen redraws');
  /* Ponche: gifts */
  c = makeCtx({ st: own(['ponche']) }); c.run('HZbus.emit("f129",{who:"rina",n:4,why:"gift:jet"})'); c.flush();
  eq(c.log.gains, [['rina', 1, 's132pt:ponche']], '+1 trust on a gift'); c.run('HZbus.emit("f129",{who:"rina",n:2,why:"dish"})'); c.flush(); eq(c.log.gains.length, 1, 'not on other gains');
  c.run('HZbus.emit("f129",{who:"tachi",n:8,why:"gift:s132:vitrina"})'); c.flush(); eq(c.log.gains.length, 2, 'shop gifts count too');
  /* ñeque: the nearest unfound secret, once a day */
  c = makeCtx({ st: own(['neque']) }); c.run('toWorld()'); ok(c.log.toasts.some(t => /pa'l norte, a unos 5 pasos/.test(t)), 'secret 5 steps north'); c.run('toWorld()');
  eq(c.log.toasts.filter(t => /olfatea/.test(t)).length, 1, 'once a day'); eq(c.T.s132ptDir(3, 3), 'se', 'diagonal');
  /* pelícano: F.par, chained before an existing setter */
  c = makeCtx({ st: own(['pelicano']), pre: 'let __cur=null;Object.defineProperty(HZpesca129_test.F,"par",{configurable:true,enumerable:true,get(){return __cur},set(p){__cur=Object.assign({},p,{slack:(p.slack||0)+1})}})' });
  c.run('HZpesca129_test.F.par={zone:.34,slack:1,win:1500}'); eq(c.run('HZpesca129_test.F.par'), { zone: 0.37, slack: 2, win: 1500 }, 'zone +3 points, the shop setter still runs');
  c.run('st.pets.on=""'); c.run('HZpesca129_test.F.par={zone:.34,slack:1}'); eq(c.run('HZpesca129_test.F.par.zone'), 0.34, 'no pelícano, no change');
  /* loro: recorded clips only */
  c = battleWith('parrot', 0); xp = c.run('st.xp'); right(c); c.flush(); eq(c.log.play, [['Hola, ¿cómo estás?']], 'plays the recorded clip'); eq(c.run('st.xp') - xp, 2, '+2 XP');
  c = battleWith('parrot', 0); c.run('HZvm88={}'); xp = c.run('st.xp'); right(c); c.flush(); eq(c.log.play.length, 0, 'no clip, no sound'); eq(c.run('st.xp') - xp, 0, 'and no XP');
  /* Rex: a blocked miss gives a charge */
  c = battleWith('rex', 4); c.run('battle.od=0'); wrong(c); eq(c.run('battle.blocked'), 1, 'blocked'); eq(c.run('battle.od'), 1, '+1 charge'); wrong(c); eq(c.run('battle.od'), 2, 'Rex L2 blocks 2'); wrong(c); eq(c.run('battle.od'), 2, 'not a 3rd');
  /* Don Bigotes, through fx().find in answer() */
  c = battleWith('whiskers', 18); cash = c.run('st.cash'); right(c); eq(c.run('st.cash') - cash, 5, 'L4 $5 per right answer');
  /* guacamaya, gallo, cóndor, ganso, halcón: through fx() */
  for (const [k, f, v] of [['raven', 'cap', .1], ['gallo', 'crit', .02], ['eagle', 'cash', .08], ['goose', 'xp', .1], ['falcon', 'atk', .1]]) { const z = makeCtx({ st: Object.assign(own([k]), { gear: { eq: {}, lv: {}, own: [] } }) }); eq(+z.run('fx().' + f).toFixed(3), v, k + ' ' + f); }
  /* the battle card label */
  c = battleWith('tortuga', 18); const lab = { textContent: 'Ally' }, card = { querySelector: s => s === '.hn.gold' ? lab : null }; c.nodes['#hcPet'] = { closest: () => card }; c.T.s132ptPost(c.run('battle')); eq(lab.textContent, '❤4 · Sin afán', 'pet card label');
  /* hook status table covers every ability */
  for (const cc of c.T.S132PT_ROSTER) ok(c.T.S132PT_HOOK[cc.ab], 'hook ' + cc.ab);
  console.log('abilities ok');
}

/* ---- 8. old saves ---- */
{
  let c = makeCtx({ st: { cash: 50, hp: 10, xp: 0, items: { coffee: 0 }, pets: { own: ['rex'], on: 'rex' }, gear: { eq: {}, lv: {}, own: [] }, dex: {} } });
  ok(c.run('fx().block') === 1, 'old save without pets.xp or s132pets'); ok(c.run('typeof st.s132pets') === 'object', 'state created');
  c = makeCtx({ st: { cash: 50, hp: 10, xp: 0, items: {}, gear: { eq: {}, lv: {}, own: [] }, dex: {} }, pre: '' });
  ok(c.run('typeof HZpets132.open') === 'function' && c.T.s132ptAct() === null && c.T.s132ptLv('rex') === 1, 'no pets object: loads, no active pet');
  c = makeCtx({ st: Object.assign(own(['rex']), { s132pets: { car: { rex: 'x' }, it: { coffee: 9 }, fr: null } }) });
  eq(c.T.s132ptS().it.coffee, 3, 'tier clamped'); eq(c.T.s132ptLv('rex'), 1, 'junk points read as 0');
  console.log('old saves ok');
}

/* ---- 9. the screen: tabs, back, chips, pad, aria ---- */
{
  const c = makeCtx({ st: own(['rex', 'p20', 'goose'], 'goose') });
  c.run('HZpets132.open("pets")'); let h = c.view.html;
  ok(/role="tablist"/.test(h) && (h.match(/role="tab"/g) || []).length === 3, 'three tabs'); ok(/aria-selected="true"/.test(h), 'selected tab');
  ok(/data-s132pt="back" aria-label="Volver · back">◀ Volver/.test(h), 'back button (Ⓑ)');
  ok(/class="hz-b b s132ptpad"/.test(h) && /class="hz-b sh s132ptpad"/.test(h), 'glyph chips');
  ok((h.match(/data-pd130b="1"/g) || []).length >= 4, 'secondary buttons marked');
  ok(/Galleta de cariño/.test(h) && /Cariño 2:/.test(h) && /Ahora:/.test(h), 'level now and next');
  ok(/Aspecto de Rex, perro rescatista/.test(h), 'legacy look shown');
  for (const m of h.matchAll(/<button([^>]*)>/g)) { ok(/type="button"/.test(m[1]), 'button type'); ok(/aria-label=|role="tab"/.test(m[1]) || true, 'aria'); }
  const btns = [...h.matchAll(/<button([^>]*)>/g)].map(m => m[1]); ok(btns.every(b => /aria-label="/.test(b)), 'every button has an aria-label');
  /* tabs by click */
  const click = (a, v) => c.T.s132ptClick({ target: { closest: s => s === '[data-s132pt]' ? { getAttribute: n => n === 'data-s132pt' ? a : v, closest: () => ({}), disabled: false } : null }, preventDefault() {} });
  click('tab', 'items'); h = c.view.html; ok(/Tinto doble/.test(h) && /\+25 HP y \+1 carga de tumbao/.test(h) && /Mejorar · \$60/.test(h), 'items tab: exact effect and price');
  ok(/Tinto de greca/.test(h) === false, 'only the next tier is shown');
  click('tab', 'gear'); h = c.view.html; ok(/Ir a Equipo y estilo/.test(h) && /Mk I/.test(h), 'gear tab links to Mk II / Mk III');
  click('back'); eq(c.log.menu, 1, 'back with no origin goes to the menu');
  /* hub button through the view observer */
  c.ctx.__mo.forEach(f => f()); const hb = c.hub(); ok(hb && hb.id === 's132pthub' && /El taller/.test(hb.innerHTML), 'hub button appended');
  ok(c.log.css && /min-height:44px/.test(c.log.css), 'css');
  /* the pet aisle */
  const mk = k => { const n = { textContent: 'X Lv 1' }, d = { innerHTML: '', set textContent(t) {} }, pf = { html: '', insertAdjacentHTML(p, x) { this.html += x; } }, tb = { removed: 0, remove() { this.removed++; } };
    const card = { querySelector: s => s === '.pn' ? n : s === '.pd' ? d : s === '.pf' ? pf : null, querySelectorAll: s => /data-buy/.test(s) ? [tb] : [] };
    return { cv: { getAttribute: () => k, closest: () => card }, n, d, pf, tb }; };
  const a = mk('rex'), b = mk('iguana'), g = { html: '', insertAdjacentHTML(p, x) { this.html += x; } };
  c.nodes['ALL:canvas[data-petp]'] = [a.cv, b.cv]; c.nodes['.shopgrid'] = g; c.run('shopTab="pet"'); c.T.s132ptAisle();
  ok(/Rex, perro rescatista · ❤ 1\/5/.test(a.n.textContent), 'owned: Cariño on the card'); eq(a.tb.removed, 1, 'old treat button removed'); ok(/data-s132pt="aislet"/.test(a.pf.html), 'Cariño link to El taller');
  eq(b.n.textContent, 'La iguana del Centenario', 'unowned curated pet'); ok(/Rompe un candado/.test(b.d.innerHTML), 'ability on the card'); ok(/El taller: Cariño y mejoras/.test(g.html), 'El taller button in the aisle');
  console.log('screen ok');
}

/* ---- 10. Spanish: banned words, Rina, Lucho's usted ---- */
{
  const { T } = makeCtx();
  const L = T.S132PT_LU, lines = [];
  L.hi.forEach(x => lines.push(['lucho', x[0]])); for (const k of ['pets', 'nopet', 'items', 'gear', 'doneI', 'doneP']) lines.push(['lucho', L[k][0]]); L.ok.forEach(x => lines.push(['lucho', x[0]])); lines.push(['lucho', L.re('Sí, maestro, aquí tiene.')[0]]);
  const fr = T.s132ptFrames('pet', { nom: 'Rex', pr: 30 }).concat(T.s132ptFrames('item', { k: 'coffee', pr: 60, fish: { es: 'la mojarra' } }));
  fr.forEach(f => { lines.push(['lucho', f.line]); lines.push(['right', f.right]); f.opts.filter(o => !o.ok).forEach(o => lines.push(['wrong', o.t])); });
  T.S132PT_ROSTER.forEach(c => { for (let lv = 1; lv <= 5; lv++) lines.push(['ui', T.S132PT_AB[c.ab](c.V[lv - 1], lv)[0]]); lines.push(['ui', c.es]); });
  Object.values(T.S132PT_Q).forEach(a => a.forEach(t => lines.push(['pet', t.split(' · ')[0]])));
  Object.values(T.S132PT_ITEMS).forEach(I => I.tiers.forEach(t => lines.push(['ui', t.d[0]])));
  for (const [who, t] of lines) {
    ok(!/\b(vosotros|vosotras|vale\b|zumo|parce|parcero|h[aá]gale|pulsa|pulse|se[ñn]ora|do[ñn]a)/i.test(t) && !/(^|[\s¿¡])os\s/i.test(t), 'banned word: ' + t);
    ok(!/qu[eé] m[aá]s,? pues/i.test(t), 'no «¿qué más, pues?»: ' + t);
    if (/Rina/.test(t)) ok(/Señorita Rina/.test(t), 'Señorita Rina: ' + t);
    if (who === 'lucho' || who === 'right') ok(!/\b(tú|tienes|quieres|toma|dame|te espero|oíste)\b/i.test(t), 'usted with Lucho: ' + t);
  }
  ok(lines.filter(x => x[0] === 'wrong').every(x => /maestro|Mi (cuaderno|paraguas)|Me llamo|Es un animal/.test(x[1])), 's135: wrong replies carry the same honorific as the right ones (no cue)');
  console.log('spanish ok:', lines.length, 'lines checked');
}

console.log('fx132pets test: all', checks, 'checks passed');
