/* fx132spice test: applies tools/fx132spice.js to cur/emp.html in memory (any existing fx132spice block is stripped first), checks the
   anchors, the single apply, the injection order and that the injected runtime parses; then runs tools/fx132spice_rt.js in a vm with a
   stub game (startBattle / answer / strike / renderBattle / endBattle / renderMenu, padrt's HZtz77, window key listeners) and checks:
   topic matching and lock picks; locks break on the right topic; +50% boss hit only while a lock stands (b.atk restored); the relock on
   fury; voices (gap of 3 answers, mute, never a line that hints the answer, ~30 tagged lines, Costeño rules); the stylish window (pad Ⓐ
   and Space inside it = bonus once, the press is swallowed, outside it nothing changes, off in settings = no ring); Pa' fuera (offered only
   to a 5-times-beaten, outclassed, recruited street foe; take = pesos, no HZbr90.ans / p122; fight = back to the question); HTML rules
   (Spanish first + .hz-gl English, glyph chips, aria-labels, 12 px minimum); banned APIs absent.
   Usage: node tools/fx132spice_test.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const rt = fs.readFileSync(path.join(__dirname, 'fx132spice_rt.js'), 'utf8');

/* ---- 0. the build step, in memory, on the current page ---- */
{
  const { patch, ANCHORS } = require('./fx132spice.js');
  const page = path.join(root, 'cur/emp.html');
  if (fs.existsSync(page)) {
    let s = fs.readFileSync(page, 'utf8');
    const a = s.indexOf('<script id="fx132spice">');
    if (a >= 0) { const e = s.indexOf('</script>', a); s = s.slice(0, a) + s.slice(e + '</script>\n'.length); console.log('stripped an old fx132spice block'); }
    s = s.replace('<meta name="fx132spice" content="applied">\n', '');
    assert(!s.includes('<script id="fx132spice">') && !s.includes('name="fx132spice"'), 'strip');
    const out = patch(s, rt);
    assert(out.includes('<script id="fx132spice">') && out.includes('<meta name="fx132spice" content="applied">'), 'injected');
    assert(out.lastIndexOf('<script id="fx132spice">') > out.lastIndexOf('<script id="fx130pad">'), 'after fx130pad');
    assert(out.lastIndexOf('<script id="fx132spice">') > out.lastIndexOf('<script id="fx129f">'), 'after fx129f');
    assert(out.lastIndexOf('<script id="fx132spice">') < out.lastIndexOf('</body>'), 'before </body>');
    assert.throws(() => patch(out, rt), /already applied/);
    /* the injected block, parsed on its own */
    const i0 = out.indexOf('<script id="fx132spice">\n') + '<script id="fx132spice">\n'.length;
    const inj = out.slice(i0, out.indexOf('\n</script>', i0));
    assert.strictEqual(inj, rt, 'runtime injected verbatim');
    new vm.Script(inj, { filename: 'fx132spice_injected.js' });
    for (const k of ['startBattle', 'answer', 'strike', 'renderBattle', 'endBattle', 'renderMenu', 'HZtz77'])
      assert(ANCHORS.some(x => x.includes(k)), 'anchor for ' + k);
    /* a broken anchor stops the build */
    assert.throws(() => patch(s.replace('function strike(p){const b=battle;if(!b||!b.active)return;', 'function strike(p){'), rt), /anchor count 0/);
    console.log('patch ok:', ANCHORS.length, 'anchors, runs last, injected block parses');
    s = null;
  } else console.log('no cur/emp.html: anchor check skipped');
  new Function(rt);
  assert(!/<\/script/i.test(rt));
  for (const bad of [/speechSynthesis/, /SpeechRecognition/, /webkitSpeech/, /getUserMedia/, /<input/i, /<textarea/i, /contenteditable/i, /Math\.random/, /\bILR\b/])
    assert(!bad.test(rt), 'banned in runtime: ' + bad);
  console.log('runtime parses, no banned APIs');
}

/* ---- the stub game ---- */
function makeCtx(opt) {
  opt = opt || {};
  const log = { pops: [], toasts: [], saves: 0, ends: [], br: [], bus: [], renders: 0, nextQ: 0, orig: 0, keys: {}, warns: [] };
  const view = opt.view || { querySelector: () => null, querySelectorAll: () => [] };
  let clock = 1000;
  const ctx = {
    Date, Math, JSON, Set, Map, Array, Object, String, RegExp, Error, Number, Promise,
    console: { log() {}, warn: (...a) => log.warns.push(a.join(' ')) },
    performance: { now: () => clock },
    setTimeout: f => { try { f(); } catch (e) { throw e; } return 0; }, clearTimeout() {},
    addEventListener: (t, f, cap) => { (log.keys[t] = log.keys[t] || []).push({ f, cap }); },
    matchMedia: () => ({ matches: !!opt.reduced }),
    document: { head: { insertAdjacentHTML: (_, h) => { log.css = h; } }, getElementById: () => null },
    HZbr90: { ans: (...a) => log.br.push(a) },
    HZbus: { emit: (...a) => log.bus.push(a), on() {} },
    HZpandilla129: { state: () => ({ crew: (opt.crew || [0]).map((sp, i) => ({ id: 'm' + i, sp })) }) },
    HZtz77: function () { log.orig++; return 'orig'; },
    view, __L: log
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(`
    var st={cash:100,hp:40,xp:${opt.xp == null ? 100000 : opt.xp},items:{},sound:true};var mode="world";var battle=null;
    const level=x=>1+Math.floor(Math.sqrt(x/25));const maxHP=()=>40;
    const SPECIES=[{n:"Chisme",r:"C"},{n:"Falso Amigo",r:"U"},{n:"Hidra del Subjuntivo",r:"E"},{n:"Duende Dorado",r:"L"}];const GOLD_SP=SPECIES.length-1;
    function save(){__L.saves++} function toast(t){__L.toasts.push(t)} function popText(t){__L.pops.push(t)} function updHud(){}
    function tone(){} function modOn(){return false} function modLv(){return 0}
    function gainCash(n){st.cash+=n} function gainXP(n){st.xp+=n}
    function openScreen(fn){mode=fn===renderBattle?"battle":"screen";fn()}
    function record(id,ok){HZbr90.ans("m:"+id,1,ok,"cold",4);HZbus.emit("p122",{mod:"battle",ok})}
    function makeQ(it){return {it,q:it.q,opts:[{t:it.a,ok:true},{t:it.w||"otra cosa",ok:false},{t:"tampoco",ok:false},{t:"nunca",ok:false}]}}
    function startBattle(cfg){battle=Object.assign({i:0,correct:0,wrong:0,combo:0,firstTry:{},misses:[],phase:"q",active:true,xp:0,cash:0,removed:[]},cfg);
      battle.queue=battle.items.map(makeQ);battle.foe=cfg.foe||(cfg.mode==="boss"?{n:"El Jefe",boss:true}:{n:"Chisme",sp:0});
      battle.foeHP=battle.mode==="boss"?battle.bossHP:100;battle.foeMax=battle.foeHP;openScreen(renderBattle)}
    function renderBattle(){__L.renders++}
    function answer(k){const b=battle;if(!b||b.phase!=="q")return;const q=b.queue[b.i];const ok=k>=0&&q.opts[k].ok;b.pick=k;b.lastOk=ok;record(q.it.id,ok);
      if(ok){b.correct++;b.combo++;if(st.quick){strike(.5);return}b.phase="timing";renderBattle();return}
      b.wrong++;if(b.atk){const dmg=Math.max(1,b.atk);st.hp=Math.max(0,st.hp-dmg)}b.phase="result";
      b.over=st.hp<=0||(b.mode!=="boss"&&b.i>=b.queue.length-1&&!b.requeue);renderBattle()}
    function strike(p){const b=battle;if(!b||!b.active)return;const dmg=20;
      if(b.mode==="boss"){b.foeHP-=dmg;if(!b.enraged&&b.foeHP>0&&b.foeHP<=b.foeMax/2){b.enraged=true;b.atk=Math.round(b.atk*1.5)}}
      b.strikeMsg="¡Golpe! "+dmg+" de daño.";b.cash+=4;b.phase="result";b.over=b.mode==="boss"?b.foeHP<=0:b.i>=b.queue.length-1;renderBattle()}
    function nextQ(){const b=battle;__L.nextQ++;if(b.over||st.hp<=0)return endBattle();b.i++;b.phase="q";b.pick=null;renderBattle()}
    function endBattle(){const b=battle;if(!b||!b.active)return;b.active=false;b.phase="end";
      let won=b.mode==="boss"?b.foeHP<=0:b.correct>=Math.ceil(b.queue.length/2);if(won&&b.mode==="wild")gainCash(8);__L.ends.push({mode:b.mode,won,auto:!!(b.s132&&b.s132.auto)})}
    function renderMenu(){}
  `, ctx);
  if (opt.pre) vm.runInContext(opt.pre, ctx);
  vm.runInContext(rt, ctx);
  const H = ctx.HZspice132;
  const run = code => vm.runInContext(code, ctx);
  return { ctx, log, H, run, tick: ms => { clock += ms; }, now: () => clock };
}
const downOf = (...btns) => i => btns.includes(i);
const it = (id, q, a, w) => ({ id, q, a, w });
/* values from the vm realm: compare as plain JSON */
const deq = (a, b, m) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);

/* ---- 1. topics and lock picks ---- */
{
  const { H } = makeCtx();
  const T = H.locks.topics;
  deq(T('¿Qué le sirves a la Señorita Rina en el almuerzo?'), ['comida', 'familia']);
  deq(T('Vamos a la playa con Tari a ver el partido'), ['familia', 'futbol', 'mar']);
  deq(T('¿Y de dónde eres?'), []);
  deq(T('Hola, adiós, ¿qué hubo?'), [], 'whole words only (adiós is not dios, hola is not ola)');
  deq(T('Rezamos el rosario antes de misa'), ['fe']);
  deq(T('La champeta suena en la radio'), ['musica']);
  deq(T('Que sea lo que Dios quiera'), ['fe'], '«sea» (ser) is not the sea');
  const mk = (q, a) => ({ q, opts: [{ t: a, ok: true }, { t: 'x', ok: false }], it: { a } });
  const queue = [mk('¿Te sirvo más sancocho?', 'Sí, gracias'), mk('¿Vamos a misa el domingo?', 'Claro que sí'), mk('¿Te gusta el arroz con coco?', 'Me encanta'),
    mk('¿Quieres ir a la playa?', 'De una'), mk('¿Cómo estás?', 'Bien'), mk('¿Un jugo de mango?', 'Sí, porfa')];
  deq(H.locks.pick(queue, 0, 3, 12), ['comida', 'fe', 'mar'], 'most frequent first');
  deq(H.locks.pick(queue, 4, 3, 12), ['comida'], 'only topics that can still be broken');
  deq(H.locks.pick(queue, 0, 3, 12, ['comida']), ['fe', 'mar'], 'avoid list');
  deq(H.locks.pick([mk('¿Cómo estás?', 'Bien')], 0, 3, 12), [], 'no topic, no lock');
  assert.strictEqual(H.locks.boostAtk(8), 12); assert.strictEqual(H.locks.boostAtk(1), 2); assert.strictEqual(H.locks.boostAtk(12), 18);
  console.log('topics + lock picks ok');
}

/* ---- 2. a boss fight: locks, +50% hit, break, relock, style window ---- */
{
  const { ctx, log, H, run, tick } = makeCtx();
  const items = [it('b0', '¿Te sirvo más sancocho?', 'Sí, gracias'), it('b1', '¿Vamos a misa el domingo?', 'Claro que sí'), it('b2', '¿Quieres ir a la playa?', 'De una'),
    it('b3', '¿Un jugo de mango?', 'Sí, porfa'), it('b4', '¿Cómo estás?', 'Bien'), it('b5', '¿Arroz con coco?', 'Me encanta')];
  run(`startBattle({mode:"boss",ch:3,title:"El Desvelo",items:${JSON.stringify(items)},requeue:true,atk:8,bossHP:80})`);
  const b = ctx.battle;
  assert(b.s132, 'per-fight state'); deq(b.s132.locks.map(l => l.t), ['comida', 'fe', 'mar']);
  assert(!b.s132.offer, 'never an auto-win offer for a boss');
  assert(log.toasts.some(t => /Rompe los candados/.test(t) && /Break the locks/.test(t)), 'lock toast, Spanish first');
  assert(b.s132.voice && b.s132.voice.qi === 0, 'a voice at the start of a boss');
  const startLine = H.voice.LINES.find(l => l.id === b.s132.voice.id); assert(startLine.tags.includes('boss') || startLine.tags.includes('comida') || startLine.tags.includes('any'));
  /* miss with locks up: +50% */
  const hp0 = run('st.hp'); run('answer(1)');
  assert.strictEqual(hp0 - run('st.hp'), 12, 'boss hit 8 → 12 while a lock stands');
  assert.strictEqual(b.atk, 8, 'b.atk put back after the answer');
  assert.strictEqual(H.state().n.boosted, 1);
  assert(log.pops.some(p => /\+50%/.test(p)), 'boosted pop');
  assert.strictEqual(b.s132.locks.filter(l => l.broken).length, 0, 'a miss breaks nothing');
  run('nextQ()');
  /* right answer on the misa question: the fe lock breaks; the hit opens the style window */
  run('answer(0)'); assert.strictEqual(b.phase, 'timing');
  assert(b.s132.locks.find(l => l.t === 'fe').broken, 'fe lock broken'); deq(b.s132.cracked, ['fe']); assert(!b.s132.locks.find(l => l.t === 'comida').broken, 'comida still up');
  assert(log.pops.some(p => /Candado roto/.test(p)));
  const hpB = b.foeHP; run('strike(.5)'); assert.strictEqual(b.foeHP, hpB - 20);
  assert(H.style.win && H.style.win.i === b.i, 'style window opened on the hit');
  assert(!H.style.live(), 'not live during the lead-in');
  assert.strictEqual(ctx.HZtz77(downOf(0)), 'orig', 'pad Ⓐ before the window: normal Siguiente');
  tick(H.style.LEAD + 50); assert(H.style.live(), 'live inside the window');
  const cash0 = run('st.cash'), o0 = log.orig;
  assert.strictEqual(ctx.HZtz77(downOf(0)), true, 'pad Ⓐ in the window is taken');
  assert.strictEqual(log.orig, o0, 'the press never reaches padrt / Siguiente');
  assert.strictEqual(run('st.cash') - cash0, 3, '+$3'); assert.strictEqual(b.foeHP, hpB - 20 - 4, '+20% of 20 damage');
  assert(/^¡Con tumbao!/.test(b.strikeMsg)); assert.strictEqual(H.state().n.flour, 1);
  assert.strictEqual(ctx.HZtz77(downOf(0)), 'orig', 'one bonus per hit; the next Ⓐ is Siguiente again');
  /* fail the window: nothing lost */
  run('nextQ()'); run('answer(0)'); run('strike(.5)'); tick(H.style.LEAD + H.style.WIN + 5);
  const c1 = run('st.cash'), h1 = b.foeHP; assert(!H.style.live());
  assert.strictEqual(ctx.HZtz77(downOf(0)), 'orig'); assert.strictEqual(run('st.cash'), c1); assert.strictEqual(b.foeHP, h1);
  assert(b.s132.locks.find(l => l.t === 'mar').broken, 'mar broken by the playa question');
  /* the strikes made it furious (≤50 HP): it locks up once more from the questions ahead */
  assert(b.enraged, 'enraged in the stub'); assert(b.s132.relock, 'relocked once');
  assert(b.s132.locks.some(l => !l.broken), 'a fresh lock');
  /* keyboard: Space inside the window */
  run('nextQ()'); run('answer(0)'); run('strike(.5)'); tick(H.style.LEAD + 10);
  const kd = log.keys.keydown.find(x => x.cap), ku = log.keys.keyup.find(x => x.cap); assert(kd && ku, 'window capture listeners');
  const ev = k => ({ key: k, repeat: false, prevented: 0, stopped: 0, preventDefault() { this.prevented++; }, stopImmediatePropagation() { this.stopped++; } });
  const c2 = run('st.cash'); run('mode="battle"');
  const e1 = ev(' '); kd.f(e1); assert(e1.prevented && e1.stopped, 'Space swallowed'); assert.strictEqual(run('st.cash') - c2, 3, 'Space = bonus');
  const u1 = ev(' '); ku.f(u1); assert(u1.prevented, 'its keyup too');
  const e2 = ev('Enter'); kd.f(e2); assert(!e2.prevented, 'outside the window Enter goes through');
  /* style off in settings: no ring */
  H.state().style = false; run('nextQ()'); run('answer(0)'); run('strike(.5)'); tick(H.style.LEAD + 10); assert(!H.style.live(), 'style off');
  H.state().style = true;
  /* every lock broken → no boost */
  b.s132.locks.forEach(l => { l.broken = true; }); run('battle.foeHP=80;battle.over=false;battle.active=true;battle.phase="q"'); const hp2 = run('st.hp'); run('answer(1)');
  assert.strictEqual(hp2 - run('st.hp'), b.atk, 'no lock, normal hit');
  console.log('boss locks + style ok');
}

/* ---- 3. a reduced-motion ring is static; quick strikes open the window too ---- */
{
  const { ctx, H, run, tick } = makeCtx({ reduced: true });
  assert(/s132ring still/.test(H.style.html()), 'static ring');
  run('st.quick=true;mode="battle"');
  run(`startBattle({mode:"boss",ch:3,title:"La Duda",items:${JSON.stringify([it('q0', '¿Más sancocho?', 'Sí'), it('q1', '¿Hola?', 'Hola')])},requeue:true,atk:8,bossHP:200})`);
  run('answer(0)'); assert.strictEqual(ctx.battle.phase, 'result'); tick(H.style.LEAD + 1); assert(H.style.live(), 'quick strike → window');
  console.log('reduced motion + quick strikes ok');
}

/* ---- 4. inner voices ---- */
{
  const { ctx, H, run } = makeCtx({ crew: [] });
  const L = H.voice.LINES;
  assert(L.length >= 28 && L.length <= 36, '~30 lines: ' + L.length);
  const ids = new Set(); L.forEach(l => { assert(!ids.has(l.id), 'unique id ' + l.id); ids.add(l.id);
    assert(H.voice.SPK[l.sp], 'speaker'); assert(l.es && l.en && l.tags.length, 'es/en/tags ' + l.id);
    for (const bad of [/vosotros|vuestr|\bvale\b|zumo|\bparce|qu[eé] m[aá]s,? pues/i, /se[ñn]ora Rina|do[ñn]a/i, /Rina y Baye|Baye y Rina/i])
      assert(!bad.test(l.es), 'Costeño rule in ' + l.id + ': ' + l.es); });
  ['corazon', 'labia', 'tumbao'].forEach(s => assert(L.filter(l => l.sp === s).length >= 8, 'each voice has lines: ' + s));
  assert(L.some(l => /Señorita Rina, usted/.test(l.es)), 'Labia: usted with Señorita Rina');
  assert(L.some(l => /Baye lleva el Líbano/.test(l.es)), 'Corazón: Baye carries Lebanon');
  assert(L.some(l => /«Ajá» es sí/.test(l.es)), 'Tumbao: ¡Ajá!');
  /* never a hint: a line holding the right answer, or quoting a word in the question / options, is skipped */
  const q = { q: '¿Qué quiere decir «bacano»?', opts: [{ t: 'Muy bueno', ok: true }, { t: 'Muy feo', ok: false }] };
  assert(H.voice.spoils(L.find(l => l.id === 't4'), q), 'the bacano line would hint');
  for (let r = 0; r < L.length; r++) { const p = H.voice.pick(['miss', 'street'], q, {}, r); assert(!p || !H.voice.spoils(p, q)); assert(!p || p.id !== 't4'); }
  const q2 = { q: '¿Cómo le dices a la mamá de Emily?', opts: [{ t: 'Señorita Rina', ok: true }, { t: 'Rina', ok: false }] };
  assert(H.voice.spoils(L.find(l => l.id === 'l1'), q2), 'a line with the right answer text is skipped');
  /* context: a rina question in a boss fight gets a fitting line; boss-only lines never show in the street */
  const ctxB = H.voice.ctx({ mode: 'boss' }, { q: '¿Qué le dices a la Señorita Rina en la mesa?', opts: [{ t: 'Gracias', ok: true }] }, 'miss');
  assert(ctxB.includes('rina') && ctxB.includes('boss') && ctxB.includes('familia') && ctxB.includes('miss'), 'context tags');
  for (let r = 0; r < 40; r++) { const p = H.voice.pick(['miss', 'street'], null, {}, r); assert(p && !p.tags.includes('boss'), 'no boss line in the street'); }
  /* gap of 3 answers, in a street fight (no offer: no crew) */
  const items = Array.from({ length: 9 }, (_, i) => it('w' + i, '¿Pregunta ' + i + '?', 'Respuesta ' + i));
  run(`startBattle({mode:"wild",title:"El potrero",items:${JSON.stringify(items)},requeue:false,atk:4})`);
  const b = ctx.battle; assert(!b.s132.offer, 'no offer (not recruited)');
  const fired = [];
  for (let i = 0; i < 7; i++) { run('answer(1)'); fired.push(!!(b.s132.voice && b.s132.voice.qi === b.i)); run('b=battle;b.i++;b.phase="q"'); }
  deq(fired, [true, false, false, true, false, false, true], 'one voice per 3 answers');
  assert(Object.values(H.state().seen).reduce((a, n) => a + n, 0) === 3, 'seen counts saved');
  /* mute on the bubble: silent for the rest of the fight */
  b.s132.mute = true; for (let i = 0; i < 3; i++) { run('b.phase="q";answer(1)'); } assert(!H.voice.html(b), 'muted');
  /* settings off */
  run(`startBattle({mode:"boss",ch:3,title:"La Duda",items:${JSON.stringify(items)},requeue:true,atk:8,bossHP:100})`);
  assert(ctx.battle.s132.voice, 'boss start voice'); H.state().voices = false;
  run(`startBattle({mode:"boss",ch:3,title:"La Duda",items:${JSON.stringify(items)},requeue:true,atk:8,bossHP:100})`);
  assert(!ctx.battle.s132.voice, 'voices off in settings');
  console.log('voices ok (' + L.length + ' lines)');
}

/* ---- 5. Pa' fuera ---- */
{
  const items = Array.from({ length: 4 }, (_, i) => it('p' + i, '¿Pregunta ' + i + '?', 'Respuesta ' + i));
  const wild = extra => `startBattle(Object.assign({mode:"wild",title:"El potrero",items:${JSON.stringify(items)},requeue:false,atk:4},${JSON.stringify(extra || {})}))`;
  /* not yet: 4 wins */
  {
    const { ctx, H, run } = makeCtx();
    H.state().w[0] = 4; run(wild()); assert(!ctx.battle.s132.offer && ctx.battle.phase === 'q', '4 wins: no offer');
    assert.strictEqual(H.auto.why(ctx.battle), 'few wins');
    /* a real win counts */
    run('for(let i=0;i<4;i++){battle.phase="q";answer(0);battle.phase="q";battle.i=Math.min(battle.i+1,3)}endBattle()');
    assert.strictEqual(H.state().w[0], 5, 'win tallied per species');
    run(wild()); assert(ctx.battle.s132.offer, '5 wins: offered');
  }
  /* take it: pesos, no learning credit */
  {
    const { ctx, log, H, run } = makeCtx();
    H.state().w[0] = 5; run(wild());
    const b = ctx.battle; assert(b.s132.offer && b.phase === 's132offer', 'offer shown, question locked');
    const html = H.auto.html(b);
    assert(/¡Pa' fuera! \(ganar de una\)/.test(html) && /Win instantly/.test(html) && /Pelear igual/.test(html) && /Fight anyway/.test(html));
    assert(/hz-b a /.test(html) && /hz-b b /.test(html), 'Ⓐ / Ⓑ glyph chips');
    assert((html.match(/<button/g) || []).length === 2 && (html.match(/<button[^>]*aria-label=/g) || []).length === 2, 'real buttons with aria-labels');
    run('answer(0)'); assert.strictEqual(log.br.length, 0, 'answers are locked while the offer is up');
    const cash0 = run('st.cash');
    assert.strictEqual(ctx.HZtz77(downOf(0)), true, 'pad Ⓐ takes it'); run('mode="battle"');
    assert.strictEqual(log.ends.length, 1); assert(log.ends[0].won && log.ends[0].auto, 'won by Pa\' fuera');
    assert.strictEqual(run('st.cash') - cash0, 4 * 4 + 8, 'the pesos its 4 hits would pay + the win bonus');
    assert.strictEqual(log.br.length, 0, 'no HZbr90.ans'); assert.strictEqual(log.bus.length, 0, 'no p122 evidence');
    assert.strictEqual(H.state().n.auto, 1); assert.strictEqual(H.state().w[0], 6);
  }
  /* fight anyway: Ⓑ, then the questions work */
  {
    const { ctx, log, H, run } = makeCtx();
    H.state().w[0] = 9; run(wild()); run('mode="battle"');
    assert.strictEqual(ctx.HZtz77(downOf(1)), true, 'pad Ⓑ = Pelear igual');
    assert.strictEqual(ctx.battle.phase, 'q'); assert(!ctx.battle.s132.offer);
    run('answer(0)'); assert.strictEqual(log.br.length, 1, 'normal answers count again');
    /* keyboard: Escape = fight, Enter = take */
    run(wild()); const kd = log.keys.keydown.find(x => x.cap);
    const ev = k => ({ key: k, repeat: false, preventDefault() { this.p = 1; }, stopImmediatePropagation() { this.s = 1; } });
    const e = ev('2'); kd.f(e); assert(e.p && ctx.battle.phase === 's132offer', 'number keys do not answer under the offer');
    kd.f(ev('Escape')); assert.strictEqual(ctx.battle.phase, 'q');
    run(wild()); kd.f(ev('Enter')); assert.strictEqual(ctx.battle.active, false, 'Enter takes it');
  }
  /* never offered */
  {
    const { ctx, H, run } = makeCtx({ crew: [0] });
    H.state().w[0] = 50; H.state().w[1] = 50;
    const no = (code, why) => { run(code); assert(!ctx.battle.s132.offer, 'no offer: ' + why); };
    no(`startBattle({mode:"boss",ch:3,title:"La Duda",items:${JSON.stringify(items)},requeue:true,atk:8,bossHP:100})`, 'boss');
    no(wild({ ig: true }), 'practice round'); no(wild({ golden: true }), 'golden');
    no(wild({ foe: { n: 'Hidra', sp: 1 } }), 'not in the crew yet (Pandilla can recruit it)');
    no(wild({ title: 'Dominó con Baye' }), 'family'); no(wild({ title: 'Simulacro', qtime: 12, foe: { n: 'El Simulacro', boss: false } }), 'drill');
    no(wild({ w128: 1 }), 'Campaña review inside');
    run('st.hp=10'); no(wild(), 'low HP'); run('st.hp=40');
  }
  {
    const { ctx, H, run } = makeCtx({ xp: 0 });
    H.state().w[0] = 50; run(wild()); assert(!ctx.battle.s132.offer, 'level 1 is not clearly stronger'); assert.strictEqual(H.auto.why(ctx.battle), 'level');
  }
  console.log('pa\' fuera ok');
}

/* ---- 6. HTML: Spanish first, English sub-lines, 12 px minimum, settings rows ---- */
{
  const { ctx, log, H, run } = makeCtx();
  run(`startBattle({mode:"boss",ch:3,title:"La Duda",items:${JSON.stringify([it('h0', '¿Más sancocho?', 'Sí'), it('h1', '¿Vamos a misa?', 'Sí')])},requeue:true,atk:8,bossHP:100})`);
  const b = ctx.battle; const lh = H.locks.html(b);
  assert(lh.indexOf('Rompe los candados') < lh.indexOf('Break the locks'), 'Spanish first');
  assert(/class="hz-gl"/.test(lh) && /🍲/.test(lh) && /comida/.test(lh) && /food/.test(lh) && /🙏/.test(lh) && /faith/.test(lh) && /50%/.test(lh));
  assert(/role="group"/.test(lh) && /aria-label="Candado: comida · food"/.test(lh));
  b.s132.locks[0].broken = true; assert(/Candado roto/.test(H.locks.html(b)) && /🔓/.test(H.locks.html(b)));
  const vh = H.voice.html(b); assert(/id="s132vx" data-pd130b="1"/.test(vh), 'Callar is skipped by the pad first focus (data-pd130b)'); assert(/💭 (Corazón|Labia|Tumbao):/.test(vh) && /class="hz-gl"/.test(vh) && /<button[^>]*aria-label=/.test(vh), 'voice bubble');
  const rh = H.style.html(); assert(/<button[^>]*aria-label="Movida con estilo/.test(rh) && /hz-b a /.test(rh) && /¡Ya!/.test(rh));
  const mh = H.debug.menuHTML(); assert(/Movidas con estilo/.test(mh) && /Stylish moves/.test(mh) && /Voces internas/.test(mh) && /Inner voices/.test(mh));
  assert((mh.match(/<button[^>]*aria-label=/g) || []).length === 2 && />Sí</.test(mh), 'two toggles, default on');
  const sizes = (log.css.match(/font-size:\s*(\d+)px/g) || []).map(x => +x.match(/\d+/)[0]).concat((log.css.match(/font:\s*\d+\s+(\d+)px/g) || []).map(x => +x.match(/(\d+)px/)[1]));
  assert(sizes.length && sizes.every(n => n >= 12), 'text ≥ 12 px: ' + sizes.join(','));
  assert(/prefers-reduced-motion: reduce/.test(log.css), 'reduced motion in CSS');
  assert(/body:not\(\[data-input=pad\]\) \.s132pad\{display:none/.test(log.css), 'glyph chips only in pad mode');
  /* state shape + test hook */
  const S = H.state(); assert.strictEqual(S.v, 1); assert(S.style === true && S.voices === true);
  for (const k of ['state', 'locks', 'voice', 'style', 'auto', 'debug']) assert(H[k], 'HZspice132.' + k);
  assert(run('st.s132') === S, 'saved inside st');
  console.log('html + state ok');
}

/* ---- 7. degrades without the game: no throw, one warning per missing hook ---- */
{
  const log = [];
  const ctx = { console: { warn: (...a) => log.push(a.join(' ')), log() {} }, document: { head: { insertAdjacentHTML() {} } }, addEventListener() {}, setTimeout() {} };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(rt, ctx);
  assert(ctx.HZspice132, 'hook still exposed');
  assert(log.some(l => /startBattle missing/.test(l)) && log.some(l => /answer missing/.test(l)), 'logged once');
  assert.strictEqual(log.filter(l => /startBattle missing/.test(l)).length, 1);
  assert.strictEqual(typeof ctx.HZtz77, 'function', 'pad hook in place even without padrt');
  assert.strictEqual(ctx.HZtz77(() => false), false);
  assert(log.some(l => /HZscnPost missing/.test(l)), 'scene hook missing: logged');
  assert.strictEqual(typeof ctx.HZscnPost, 'function', 'scene hook installed anyway'); ctx.HZscnPost(null); ctx.HZscnPost({ key: 'boss_0', rounds: [], i: 0, phase: 'q' });
  console.log('degrades ok');
}

/* ---- 8. conversation bosses: a stub scene engine (startScene / renderScene / HZscnPost with the free retry) ---- */
{
  const ins = [], els = {};
  const mk = sel => ({ sel, insertAdjacentHTML(pos, h) { ins.push({ sel, pos, h }); if (/id="s132vx"/.test(h)) els['#s132vx'] = mk('#s132vx'); }, remove() {} });
  const fv = { phase: 'q', querySelector: sel => sel === '.stack > .row' ? els.row : sel === '.win .why' ? (fv.phase === 'a' ? els.why : null) : sel === '.win .opts' ? els.opts : (els[sel] || null),
    querySelectorAll: () => [] };
  els.row = mk('row'); els.why = mk('why'); els.opts = mk('opts');
  const pre = `
    var SCN={};var sc=null;
    var BOSSCV={0:{who:"Señorita Rina",tag:"rina",title:"Conociendo a la Señorita Rina",rounds:[
      ["¡Bienvenido! Tú debes ser el novio de Emily.","Welcome! You must be Emily's boyfriend.","Mucho gusto, Señorita Rina.",[["Gusto mucho.","x"],["Hola, Rina.","y"]],"w0"],
      ["¿Cómo estás? ¿Cansado del viaje?","How are you? Tired from the trip?","Un poco cansado, pero bien. ¿Y usted?",[["Soy cansado.","x"],["Bueno.","y"]],"w1"],
      ["¿Quieres un tinto?","Do you want a coffee?","Sí, gracias, con mucho gusto.",[["Sí, quiero.","x"],["No.","y"]],"w2"],
      ["¿Vamos a misa el domingo?","Shall we go to Mass on Sunday?","Claro que sí, con gusto.",[["Voy misa.","x"],["No sé.","y"]],"w3"],
      ["¿De dónde eres?","Where are you from?","Soy de Estados Unidos.",[["Estoy de allá.","x"],["Soy en allá.","y"]],"w4"]]}};
    window.HZbossCV=BOSSCV;
    Object.entries(BOSSCV).forEach(([ch,B])=>{SCN["boss_"+ch]={who:B.who,title:"⚔️ "+B.title,ordered:true,
      rounds:B.rounds.map(r=>({who:B.who,say:r[0],en:r[1],ok:r[2],wrong:r[3],why:r[4]})),done:(right,n)=>{__L.done={right,n};return "¡Lo lograste!"}}});
    SCN.cafe={who:"Tendero",title:"Café",ordered:true,rounds:[{say:"¿Un tinto?",en:"A coffee?",ok:"Sí",wrong:[["No","x"]],why:""}],done:()=>"ok"};
    window.HZscnPost=function(s,again){if(s.phase==="a"){const r=s.rounds[s.i];if(!r.opts[s.pick].ok){r._miss48=1}else if(r._miss48&&!r._adj48){r._adj48=1;s.right=Math.max(0,s.right-1)}}};
    function startScene(key){const S=SCN[key];if(!S)return false;sc={key,S,rounds:S.rounds.slice(),i:0,right:0,phase:"q"};renderScene();return true}
    function renderScene(){const s=sc,r=s.rounds[s.i];view.phase=s.phase;if(s.phase!=="end"&&!r.opts)r.opts=[{t:r.ok,ok:true}].concat(r.wrong.map(([t,w])=>({t,ok:false,w})));
      if(window.HZscnPost)HZscnPost(sc,renderScene)}
    function scPick(k){const s=sc,r=s.rounds[s.i];s.pick=k;if(r.opts[k].ok)s.right++;s.phase="a";renderScene()}
    function scRetry(){const s=sc,r=s.rounds[s.i];s.phase="q";s.pick=null;r.opts=null;renderScene()}
    function scNext(){const s=sc;s.i++;s.phase="q";s.pick=null;if(s.i>=s.rounds.length){s.phase="end";s.msg=s.S.done(s.right,s.rounds.length)}renderScene()}`;
  const { ctx, log, H, run } = makeCtx({ view: fv, pre });
  const R0 = ctx.BOSSCV[0].rounds;
  const ROUNDS = ctx.SCN.boss_0.rounds.slice();
  run('startScene("boss_0")');
  const s = ctx.sc, B = s.s132;
  assert(B && B.sc, 'scene state'); assert.strictEqual(B.tag, 'rina', 'boss tag from BOSSCV');
  deq(B.locks.map(l => l.t), ['comida', 'fe', 'familia'], 'locks from es, en and the right reply');
  assert(log.toasts.some(t => /Rompe los candados/.test(t) && /Break the locks/.test(t)), 'lock toast');
  const lk = ins.find(x => /s132lockbox s132sc/.test(x.h)); assert(lk && lk.sel === 'row' && lk.pos === 'afterend', 'locks under the scene header');
  assert(/ronda más/.test(lk.h) && /one more round/.test(lk.h) && lk.h.indexOf('Rompe') < lk.h.indexOf('Break'), 'scene legend, Spanish first');
  assert(B.voice && B.voice.qi === 0, 'a voice at the start');
  const v0 = ins.find(x => /s132v"/.test(x.h)); assert(v0 && v0.sel === 'opts' && v0.pos === 'beforebegin', 'voice above the replies');
  assert(/data-pd130b="1"/.test(v0.h), 'Callar skipped by the pad first focus');
  const fired = [[B.voice.id, 0]];
  /* round 0: miss with locks up → one more round; retry right → familia breaks */
  run('scPick(1)'); assert.strictEqual(s.rounds.length, 6, 'boss adds a round'); assert.strictEqual(B.extra, 1);
  assert(log.pops.some(p => /Una ronda más/.test(p)), 'extra-round pop'); assert.strictEqual(H.state().n.boosted, 1);
  run('renderScene()'); assert.strictEqual(s.rounds.length, 6, 'a re-render does not count the miss twice');
  assert.strictEqual(s.rounds[5].say, R0[0][0], 'the extra round is the missed line'); assert(!s.rounds[5]._miss48 && !s.rounds[5].opts, 'a fresh copy');
  assert.strictEqual(B.voice.qi, 0, 'no second voice inside 3 rounds');
  run('scRetry()'); run('scPick(0)'); assert(B.locks.find(l => l.t === 'familia').broken, 'familia breaks on the right reply'); deq(B.cracked, ['familia']);
  assert(log.pops.some(p => /Candado roto/.test(p)), 'crack pop');
  /* round 1: miss → second extra round; retry */
  run('scNext()'); run('scPick(1)'); assert.strictEqual(s.rounds.length, 7); run('scRetry()'); run('scPick(0)');
  /* round 2: tinto right → comida */
  run('scNext()'); run('scPick(0)'); assert(B.locks.find(l => l.t === 'comida').broken, 'comida breaks');
  /* round 3: miss → capped (no third round); a voice (3 rounds since the last) after the feedback line */
  ins.length = 0; run('scNext()'); run('scPick(1)'); assert.strictEqual(s.rounds.length, 7, 'at most ' + H.scene.EXTRA + ' extra rounds');
  assert.strictEqual(B.voice.qi, 3, 'voice after a miss, 3 rounds on'); fired.push([B.voice.id, 3]);
  const v3 = ins.filter(x => /s132v"/.test(x.h)).pop(); assert(v3 && v3.sel === 'why' && v3.pos === 'afterend', 'voice after the feedback line');
  run('scRetry()'); run('scPick(0)'); assert.strictEqual(H.locks.unbroken(s), 0, 'all broken');
  assert(log.pops.some(p => /Sin candados/.test(p)), '«¡Sin candados!» pop');
  /* no lock: a miss adds nothing */
  run('scNext()'); run('scPick(1)'); assert.strictEqual(s.rounds.length, 7, 'no lock, no extra round'); run('scRetry()'); run('scPick(0)');
  /* never a spoiler */
  fired.forEach(([id, i]) => assert(!H.voice.spoils(H.voice.LINES.find(l => l.id === id), H.scene.q(s.rounds[i])), 'voice ' + id + ' hints round ' + i));
  /* mute */
  const x = fv.querySelector('#s132vx'); assert(x && typeof x.onclick === 'function', 'Callar wired'); x.onclick(); assert(B.mute && !B.voice, 'muted this scene');
  /* finish: always winnable */
  run('scNext()'); run('scPick(0)'); run('scNext()'); run('scPick(0)'); run('scNext()');
  assert.strictEqual(s.phase, 'end'); deq(log.done, { right: 3, n: 7 }, "first-try lines (r2, r5, r6) of 7: the two extra rounds count");
  /* other scenes untouched; voices off */
  run('startScene("cafe")'); assert(!ctx.sc.s132, 'non-boss scene untouched');
  H.state().voices = false; run('startScene("boss_0")'); assert(ctx.sc.s132.locks.length && !ctx.sc.s132.voice, 'voices off in settings, locks still on');
  /* a Baye boss gets baye context */
  const cB = H.voice.pick(['start', 'boss', 'baye'], H.scene.q(ROUNDS[1]), {}, 0); assert(cB && (cB.tags.includes('baye') || cB.tags.includes('boss')), 'tag context');
  assert.strictEqual(log.warns.filter(w => /fx132spice/.test(w)).length, 0, 'no warnings: ' + log.warns.join(' | '));
  console.log('conversation bosses ok');
}

/* ---- shop hooks (fx132shop s132b): breakOne, setWin ---- */
{
  const { ctx, H, run, tick } = makeCtx();
  const items = [it('k0', '¿Te sirvo más sancocho?', 'Sí, gracias'), it('k1', '¿Vamos a misa el domingo?', 'Claro que sí'), it('k2', '¿Quieres ir a la playa?', 'De una')];
  run(`startBattle({mode:"boss",ch:3,title:"El Desvelo",items:${JSON.stringify(items)},requeue:true,atk:8,bossHP:80})`);
  const b = ctx.battle; assert.strictEqual(H.locks.unbroken(b), 3);
  assert.strictEqual(H.shop.breakOne(b), 'comida', 'breaks the first standing lock'); assert.strictEqual(H.locks.unbroken(b), 2);
  H.shop.breakOne(b); H.shop.breakOne(b); assert.strictEqual(H.shop.breakOne(b), null, 'nothing left to break');
  assert.strictEqual(H.shop.breakOne({}), null, 'no locks, no break');
  assert.strictEqual(H.shop.winMs(b), H.style.WIN, '400 ms by default');
  assert.strictEqual(H.shop.setWin(b, 600), 600); assert.strictEqual(H.shop.setWin(b, 9999), H.shop.WINMAX, 'capped'); H.shop.setWin(b, 600);
  run('answer(0)'); run('strike(.5)'); const w = H.style.win; assert.strictEqual(Math.round(w.t1 - w.t0), 600, 'the ring stays 600 ms');
  tick(H.style.LEAD + 550); assert(H.style.live(), 'still live at 550 ms'); assert(/animation-duration:600ms/.test(H.style.html()));
  tick(100); assert(!H.style.live(), 'closed after 600 ms');
  const b2 = { s132: null, mode: 'boss' }; assert.strictEqual(H.shop.winMs(b2), 400);
  console.log('shop hooks ok');
}
console.log('fx132spice tests passed');
