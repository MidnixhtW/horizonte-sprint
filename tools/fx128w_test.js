/* fx128w test: runs tools/fx128w_rt.js in a vm with stub game globals and the real data/mi_espanol.json.
   Checks: review items (3 Spanish options, one right, no other good reply to the same question as a wrong option),
   wild-battle injection (slots 1 and 3, never boss), answer reporting («cp:» to HZbr90, HZbus p122 campana/oido, kind),
   a miss is not worse (combo, racha, Vida kept, hit XP, no «eco», queued for Repaso), record() skipped for w128 ids,
   map chatter (nothing before 3 minutes of calm walking, then one card; Enter opens, 1-3 picks, reports once; nothing in battle).
   Usage: node tools/fx128w_test.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data/mi_espanol.json'), 'utf8'));
const rt = fs.readFileSync(path.join(__dirname, 'fx128w_rt.js'), 'utf8');

/* voiced lines: every family question (as in the built page, where all 50 are voiced) and one phrase (for «¿Qué oíste?») */
const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:«»"()]/g, ' ').replace(/\s+/g, ' ').trim();
const clean = es => String(es || '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
const VM = {}; data.trees.forEach(t => t.questions.forEach(q => { if (!/^\s*\(/.test(q.es)) VM[q.es] = 'clip'; }));
const byNorm = {}; data.phrases.forEach(p => byNorm[norm(clean(p.es))] = p);
const cuePids = []; data.trees.forEach(t => t.questions.forEach(q => { if (/^\s*\(/.test(q.es)) return; q.answers.forEach(a => { const p = byNorm[norm(clean(a.es))]; if (p && !cuePids.includes(p.id) && p.es.indexOf('[') < 0) cuePids.push(p.id); }); }));
assert(cuePids.length >= 2, 'need two phrases that answer a voiced question');
const heardP = data.phrases.find(p => p.es.indexOf('[') < 0 && !cuePids.includes(p.id) && p.fn === 'rescue'); VM[heardP.es] = 'clip';

function makeCtx(due) {
  const log = { br: [], bus: [], played: [], rec: [], xp: 0, cash: 0, moves: 0, inter: 0, keys: [] };
  const els = [];
  const mkEl = () => { const e = { id: '', className: '', innerHTML: '', attrs: {}, classList: { add(c) { e.className += ' ' + c; } }, setAttribute(k, v) { e.attrs[k] = v; }, removeAttribute(k) { delete e.attrs[k]; },
    remove() { const i = els.indexOf(e); if (i >= 0) els.splice(i, 1); }, getClientRects: () => [1], querySelector: () => null }; return e; };
  let clock = 1000;
  const ctx = {
    console, Date, Math, JSON, Set, Array, Object, String, RegExp, Error, setTimeout: (f) => { try { f(); } catch (e) { throw e; } }, clearTimeout() {},
    performance: { now: () => clock }, requestAnimationFrame: () => 0, getComputedStyle: () => ({ visibility: 'visible' }),
    addEventListener: (t, f, cap) => { if (t === 'keydown') log.keys.push(f); },
    document: { head: { insertAdjacentHTML() {} }, body: { appendChild(e) { els.push(e); } }, createElement: mkEl,
      getElementById: id => id === 'view' ? ctx.view : els.find(e => e.id === id) || null, querySelector: () => null },
    HZmi124: data, HZvm88: VM,
    HZplaySeq: l => { log.played.push(l[0]); return true; },
    HZbr90: { ans: (...a) => log.br.push(a) }, HZbus: { emit: (e, p) => log.bus.push([e, p]) },
    HZcampana124: { due: () => due.slice(), met: () => true, queue: id => { ctx.st.p122.campana.queue[id] = '2026-12-11'; return true; } },
    HZpadM: null,
    HZx: () => { log.x0 = (log.x0 || 0) + 1; }, HZy: () => { log.y0 = (log.y0 || 0) + 1; }   /* the pad layer's X / Y chain */
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(`
    var st={p122:{campana:{seen:{},queue:{},ok:{},own:{}}},items:{hook:1},day:{ans:0},hp:30,hc:{}};
    var battle=null,mode="world",dlgOpen=false,view={hidden:true,querySelector:()=>null};
    var P={x:10,y:10,moving:true};
    var NPCS=[{id:"lee",n:"Lee",x:12,y:10},{id:"rivera",n:"Andrés",x:11,y:11},{id:"boone",n:"Emily",x:10,y:11}];
    function today(){return "2026-12-11"}
    function save(){} function toast(){} function touchStreak(){} function checkDaily(){} function checkQuests(){}
    function gainXP(n){__log.xp+=n} function gainCash(n){__log.cash+=n}
    function startBattle(cfg){battle={mode:cfg.mode,items:cfg.items,queue:cfg.items.map(it=>({it,q:it.q,opts:[{t:it.a,ok:true},{t:"no",ok:false},{t:"tampoco",ok:false}]})),
      i:0,phase:"q",firstTry:{},misses:[],combo:3,od:2,wrong:0,xp:0,cash:0};renderBattle()}
    function renderBattle(){__log.renders=(__log.renders||0)+1}
    function record(id,ok){__log.rec.push(id)}
    function answer(k){const b=battle;if(!b||b.phase!=="q")return;const q=b.queue[b.i],ok=k>=0&&q.opts[k].ok;b.pick=k;b.lastOk=ok;if(!(q.it.id in b.firstTry))b.firstTry[q.it.id]=ok;
      record(q.it.id,ok);if(ok){b.combo++;b.od++;b.phase="timing"}else{b.wrong++;b.combo=0;b.od=0;b.misses.push(q.it);st.hp-=3;b.phase="result"}renderBattle()}
    function interact(){__log.inter++} function tryMove(){__log.moves++}
  `.replace(/__log/g, '__L'), Object.assign(ctx, { __L: log }));
  vm.runInContext(rt, ctx);
  return { ctx, log, els, tick: ms => { clock += ms; } };
}

/* ---- 1. items ---- */
{
  const { ctx } = makeCtx([]);
  const T = ctx.HZw128_test;
  for (const pid of cuePids) {
    const it = T.mkW(pid, {});
    assert(it, 'item for ' + pid);
    assert.strictEqual(it.mode, 'cue', 'voiced cue first for ' + pid);
    assert.strictEqual(it.opts.length, 3);
    assert.strictEqual(it.opts.filter(o => o.ok).length, 1);
    const X = T.idxW(), goods = X.ans[it.cue.key];
    it.opts.filter(o => !o.ok).forEach(o => assert(!goods.has(norm(o.t)), 'a wrong option is another good reply: ' + o.t));
    assert(VM[it.line], 'cue line is voiced');
    assert(/te dice algo\. ¿Qué le contestas\?$/.test(T.promptW(it)), 'prompt hides the words: ' + T.promptW(it));
  }
  const h = T.mkW(heardP.id, { voiced: true });
  assert(h && (h.mode === 'heard' || h.mode === 'cue'), 'heard item');
  if (h.mode === 'heard') assert.strictEqual(T.promptW(h), '🔊 ¿Qué oíste?');
  /* map chatter only takes voiced lines; battles may fall back to the question as text */
  const unv = data.phrases.find(p => p.es.indexOf('[') < 0 && !VM[p.es] && T.idxW().cue[p.id] && !T.idxW().cue[p.id].some(c => VM[c.es]));
  if (unv) { assert.strictEqual(T.mkW(unv.id, { voiced: true }), null, 'unvoiced item refused for map'); assert.strictEqual(T.mkW(unv.id, {}).mode, 'text'); }
  console.log('items ok:', cuePids.length, 'cue items, heard', h.mode);
}

/* ---- 1b. situation fallback (battles only), through Campaña's own mkQ ---- */
{
  const plain = data.phrases.find(p => p.es.indexOf('[') < 0 && !VM[p.es] && p.fn === 'greet' && !cuePids.includes(p.id));
  const { ctx, log } = makeCtx([plain.id]);
  ctx.HZp122_campana_test = { mkQ: () => ({ sit: ['Llegas a la casa. ¿Cómo saludas?', 'You walk in. How do you say hello?'] }) };
  const T = ctx.HZw128_test, it = T.mkW(plain.id, {});
  if (!T.idxW().cue[plain.id]) {
    assert.strictEqual(it.mode, 'sit'); assert.strictEqual(T.promptW(it), 'Llegas a la casa. ¿Cómo saludas?');
    assert(it.opts.filter(o => !o.ok).every(o => { const x = data.phrases.find(p => clean(p.es) === o.t); return !x || x.fn !== 'greet'; }), 'no other greeting as a wrong option');
    assert.strictEqual(T.mkW(plain.id, { voiced: true }), null, 'never on the map');
    ctx.startBattle({ mode: 'wild', items: [1, 2, 3].map(i => ({ id: 'y' + i, q: 'Q', a: 'A' })) }); const b = ctx.battle; b.i = 1;
    ctx.answer(b.queue[1].opts.findIndex(o => o.ok));
    assert.strictEqual(log.br[0][3], 'cold'); assert(['calle', 'reflejo'].includes(log.bus[0][1].pillar));
    console.log('situation fallback ok');
  }
}

/* ---- 2. battle ---- */
{
  const { ctx, log } = makeCtx([cuePids[0], cuePids[1]]);
  const items = [1, 2, 3, 4].map(i => ({ id: 'x' + i, q: 'Q' + i, a: 'A' + i }));
  ctx.startBattle({ mode: 'boss', items });
  assert(!ctx.battle.queue.some(q => q.it.w128), 'boss untouched');
  ctx.startBattle({ mode: 'wild', items });
  const b = ctx.battle;
  assert.strictEqual(b.w128, 2); assert(b.queue[1].it.w128 && b.queue[3].it.w128 && !b.queue[0].it.w128 && !b.queue[2].it.w128, 'slots 1 and 3');
  /* question 0: an ordinary item still records normally */
  ctx.answer(0); assert.deepStrictEqual(log.rec, ['x1']);
  /* question 1: miss */
  b.i = 1; b.phase = 'q'; b.combo = 4; b.od = 2; const hp0 = ctx.st.hp; const q1 = b.queue[1], pid1 = q1.it.w128.pid;
  const wrongK = q1.opts.findIndex(o => !o.ok); const xp0 = log.xp;
  ctx.answer(wrongK);
  assert.deepStrictEqual(log.rec, ['x1'], 'record() skipped for w128');
  assert.strictEqual(ctx.st.day.ans, 1, 'day count kept');
  const br = log.br[log.br.length - 1];
  assert.deepStrictEqual(br.slice(0, 5), ['cp:' + pid1, br[1], false, 'audio', 3]);
  const ev = log.bus[log.bus.length - 1];
  assert.strictEqual(ev[0], 'p122'); assert.strictEqual(ev[1].mod, 'campana'); assert.strictEqual(ev[1].pillar, 'oido'); assert.strictEqual(ev[1].kind, 'audio'); assert.strictEqual(ev[1].ok, false);
  assert.strictEqual(b.combo, 4); assert.strictEqual(b.od, 2); assert.strictEqual(ctx.st.hp, hp0); assert.strictEqual(b.wrong, 0);
  assert(!b.misses.includes(q1.it), 'no eco'); assert(!(q1.it.id in b.firstTry), 'capture mark neutral');
  assert.strictEqual(log.xp - xp0, 8, 'a miss still hits: +8 XP');
  assert.strictEqual(ctx.st.p122.campana.queue[pid1], '2026-12-11', 'queued for Repaso');
  /* question 3: hit clears the queue */
  b.i = 3; b.phase = 'q'; const q3 = b.queue[3], pid3 = q3.it.w128.pid; ctx.st.p122.campana.queue[pid3] = '2026-12-01';
  ctx.answer(q3.opts.findIndex(o => o.ok));
  assert.strictEqual(log.br[log.br.length - 1][2], true); assert(!(pid3 in ctx.st.p122.campana.queue), 'queue cleared');
  assert.strictEqual(ctx.st.p122.campana.own[pid3], '2026-12-11');
  /* a phrase just asked is not asked again in the next battle (20-minute cool-down) */
  ctx.startBattle({ mode: 'wild', items }); assert.strictEqual(ctx.battle.w128, 0, 'cool-down');
  console.log('battle ok');
}

/* ---- 3. map chatter ---- */
{
  const { ctx, log, els, tick } = makeCtx([cuePids[0]]);
  const T = ctx.HZw128_test, F = (n, ms) => { for (let i = 0; i < n; i++) { tick(ms); ctx.HZmap112(null, 0, 0, 1, 0, 16); } };
  F(1, 0); F(700, 250);                       /* 175 s of calm walking */
  assert.strictEqual(els.length, 0, 'nothing before 3 minutes');
  ctx.mode = 'battle'; F(200, 250); ctx.mode = 'world';   /* battle time does not count */
  assert.strictEqual(els.length, 0, 'nothing in battle');
  F(40, 250);
  assert.strictEqual(els.length, 1, 'one card after 3 minutes'); const I = T.W128.inv; assert(I && !I.open);
  /* the family member speaks in person when their map NPC is near (Tía Tachi = lee, 2 tiles away), else it is a 📱 voice note */
  if (I.it.cue.who === 'tachi') { assert.strictEqual(I.npc, 'lee'); assert(!I.phone); } else { assert.strictEqual(I.npc, null); assert(I.phone); }
  assert(I.phone ? /te mandó un audio/.test(els[0].innerHTML) : /te dice algo/.test(els[0].innerHTML));
  assert(/Repaso en la calle/.test(els[0].innerHTML) && /street review/i.test(els[0].innerHTML));
  assert.strictEqual(log.played[log.played.length - 1], I.it.line, 'the voiced line plays');
  /* interact (canvas tap) opens; movement is blocked while open */
  ctx.interact(); assert(I.open); assert.strictEqual(log.inter, 0, 'NPC talk swallowed'); ctx.tryMove('up'); assert.strictEqual(log.moves, 0);
  const key = k => { let stopped = false; log.keys.forEach(f => f({ key: k, preventDefault() {}, stopImmediatePropagation() { stopped = true; } })); return stopped; };
  assert(key('ArrowDown')); assert.strictEqual(I.hi, 1);
  const right = I.it.opts.findIndex(o => o.ok), n0 = log.br.length;
  assert(key(String(right + 1)));
  assert.strictEqual(log.br.length, n0 + 1, 'one report'); assert.deepStrictEqual(log.br[n0].slice(0, 4), ['cp:' + I.it.pid, I.it.L, true, 'audio']);
  assert(/¡Eso es!/.test(els[0].innerHTML) && els[0].innerHTML.indexOf('«' + I.it.right + '»') >= 0, 'recast shown');
  assert(key('Enter')); assert.strictEqual(T.W128.inv, null); assert.strictEqual(els.length, 0, 'closed');
  ctx.interact(); assert.strictEqual(log.inter, 0, 'the closing press does not talk to an NPC');
  /* ignoring a card costs nothing and it fades */
  T.W128.cool = {}; T.W128.play = 0; F(730, 250); assert.strictEqual(els.length, 1); const xp = log.xp, nb = log.br.length;
  F(130, 250); assert.strictEqual(T.W128.inv, null, 'faded'); assert.strictEqual(log.xp, xp); assert.strictEqual(log.br.length, nb, 'no report when ignored');
  console.log('map ok');
}
/* ---- 4. Steam Deck: X / Y in a Repaso battle question, buttons only on the card, Ⓑ buttons labelled, pad chips ---- */
{
  const { ctx, log, els, tick } = makeCtx([cuePids[0], cuePids[1]]);
  const T = ctx.HZw128_test;
  const buttonsOnly = h => { assert(!/<(?!button)[a-z]+[^>]*\sdata-w128o?=/.test(h), 'every action is a <button>'); assert(!/\sonclick=/.test(h), 'no inline onclick'); };
  const bOk = h => { const bs = [...h.matchAll(/<button[^>]*data-w128="x"[^>]*>(?:<span class="w128kb">Ⓑ)/g)]; assert(bs.length, 'a Ⓑ button'); bs.forEach(m => assert(/aria-label="[^"]*Close"/.test(m[0]), 'Ⓑ button labelled Close')); };
  assert(/body:not\(\[data-input=pad\]\) \.w128pad\{display:none!important\}/.test(rt) && /body\[data-input=pad\] \.w128o \.k\{display:none\}/.test(rt), 'chips only in pad mode, digits hidden there');
  /* battle: X (L3 while answering) replays the recorded line, Y (R3) shows the words, both pass through elsewhere */
  ctx.mode = 'battle'; ctx.startBattle({ mode: 'wild', items: [1, 2, 3, 4].map(i => ({ id: 'z' + i, q: 'Q', a: 'A' })) }); const b = ctx.battle; b.active = true;
  b.i = 0; ctx.HZx(); assert.strictEqual(log.x0, 1, 'X passes through on a normal question');
  b.i = 1; const q1 = b.queue[1], p0 = log.played.length; ctx.HZx(); assert.strictEqual(log.played[p0], q1.it.w128.line); assert.strictEqual(log.x0, 1, 'X swallowed');
  ctx.HZy(); assert(q1._w128eye && !log.y0, 'Y shows the words'); ctx.HZy(); assert.strictEqual(log.y0, 1, 'then passes through');
  ctx.mode = 'world'; ctx.battle = null;
  /* map card */
  const F = (n, ms) => { for (let i = 0; i < n; i++) { tick(ms); ctx.HZmap112(null, 0, 0, 1, 0, 16); } };
  F(1, 0); F(740, 250); assert.strictEqual(els.length, 1); const card = els[0]; assert(!card.onclick, 'the card itself is not a click target');
  let h = card.innerHTML; buttonsOnly(h); bOk(h); assert(/<span class="hz-b a w128pad" aria-hidden="true">A<\/span> Contestar/.test(h) && /<span class="w128kb">Ⓐ<\/span>/.test(h), 'A chip (pad) and Ⓐ (keyboard/touch)');
  T.openW(); h = card.innerHTML; buttonsOnly(h); bOk(h); assert(/class="w128hint w128pad"/.test(h) && /elige/.test(h), 'pad hint over the options');
  console.log('deck ok');
}
console.log('fx128w_test: all ok');
