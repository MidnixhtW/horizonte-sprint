/* fx130pad test: applies tools/fx130pad.js in memory to cur/emp.html (never writes it) and checks
   anchors (each once, each replacement in place), refusal to apply twice, that every changed <script> still parses,
   the Spanish back words against the page's own BACKRX, hint glyph swaps, View tap / hold, HUD ring moves and Ⓐ / Ⓑ,
   and the tip card closing on Ⓐ / Ⓑ (runtime in a vm with a small DOM stub).
   Usage: node tools/fx130pad_test.js [page.html] */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const { patch, PATCHES } = require('./fx130pad.js');
const rt = fs.readFileSync(path.join(__dirname, 'fx130pad_rt.js'), 'utf8');
const page = process.argv[2] || path.join(root, 'cur/emp.html');
let ok = 0; const t = (name, fn) => { fn(); ok++; console.log('ok  ' + name); };

/* ---------- 1. build step on the real page ---------- */
const s0 = fs.readFileSync(page, 'utf8');
let s1;
t('patch applies', () => { s1 = patch(s0, rt); });
t('each replacement present once, each anchor gone (unless kept inside its replacement)', () => {
  for (const [name, a, b] of PATCHES) {
    assert.strictEqual(s1.split(b).length - 1, 1, name + ': replacement count');
    if (!b.includes(a)) assert.strictEqual(s1.split(a).length - 1, 0, name + ': anchor still there');
  }
  assert.strictEqual(s1.split('<script id="fx130pad">').length - 1, 1);
  assert.ok(s1.includes('<meta name="fx130pad" content="applied">'));
});
t('refuses to apply twice', () => { assert.throws(() => patch(s1, rt), /already applied/); });
t('every changed script parses', () => {
  const seen = new Set();
  for (const [name, , b] of PATCHES) {
    const i = s1.indexOf(b), st = s1.lastIndexOf('<script', i), body0 = s1.indexOf('>', st) + 1, en = s1.indexOf('</script>', i);
    if (seen.has(st)) continue; seen.add(st);
    try { new Function(s1.slice(body0, en)); } catch (e) { throw new Error(name + ': script does not parse: ' + e.message); }
  }
  const i = s1.indexOf('<script id="fx130pad">'); new Function(s1.slice(s1.indexOf('>', i) + 1, s1.indexOf('</script>', i)));
  console.log('    parsed ' + (seen.size + 1) + ' scripts');
});
t('runtime is the last script before </body>', () => {
  const i = s1.lastIndexOf('<script'); assert.ok(s1.slice(i, i + 30).includes('fx130pad'));
});

/* ---------- 2. pure logic ---------- */
const pure = { window: {}, performance: { now: () => 0 }, console };
pure.window = pure; vm.createContext(pure); vm.runInContext(rt, pure);
const T = pure.PD130._t;
const BACKRX = (() => { const m = s1.match(/const BACKRX = (\/\^.*?\/i);\n/); assert.ok(m, 'BACKRX in page'); return vm.runInNewContext(m[1]); })();
const isBackTxt = txt => BACKRX.test(txt) || T.pd130BK.test(txt);
t('B knows Spanish back words', () => {
  for (const y of ['◀ Volver', 'Volver', 'Volver al barrio', 'Volver · Back to the barrio', 'Volver a la calle · Back to the city', 'Volver a Temas · Back to Subjects',
    '◀ Salir', 'Salir · Quit', 'Cerrar', 'Regresar', 'Atrás', 'atras', '← Volver', '◀ Volver ', 'Salir'])
    assert.ok(isBackTxt(y), 'should be back: ' + y);
  for (const n of ['Listo, aquí tiene la plata', 'Listo · Done', 'Ya me la sé', 'Ya', 'Volver a escuchar', 'Volver a intentar', '◀ Día 3', 'Seguir · Keep going',
    'Siguiente', 'Salida del sol', 'Cerrado', 'Volvería', 'Mapa del tesoro'])
    assert.ok(!isBackTxt(n), 'should not be back: ' + n);
});
t('isBack in the page skips answer options and reads [data-back]', () => {
  const m = s1.match(/const isBack = e => (.*);\n/); assert.ok(m);
  assert.ok(m[1].includes('[data-sk],[data-co],[data-c48]') && m[1].includes("hasAttribute('data-back')") && m[1].includes('PD130BK'));
});
const G = k => '[' + k + ']';
t('hint glyphs: card116 tip and generic key names', () => {
  const es = T.pd130swap('Shift o RB para correr, E o LB para bailar, J para los tambores. Hay un balón en la cancha y 10 postales escondidas.', G);
  assert.ok(es && es.includes('Mantén [RB] para correr, [LB] para bailar') && es.includes('[Menu] › 🎈 Para divertirse') && !/Shift|\bJ\b/.test(es), es);
  const en = T.pd130swap('Shift or RB runs, E or LB dances, J opens the drums. There\'s a ball on the pitch.', G);
  assert.ok(en && en.includes('Hold [RB] to run') && !/Shift/.test(en), en);
  assert.strictEqual(T.pd130swap('se cierra sola · closes on its own', G), 'se cierra sola o con [B] · closes on its own or with [B]');
  assert.strictEqual(T.pd130swap('Press Enter to start', G), 'Press [A] to start');
  assert.strictEqual(T.pd130swap('Esc back, 1-3 / a-c pick a reply', G), '[B] back, [A] [B] [X] pick a reply');
  assert.strictEqual(T.pd130swap('Teclas 1 a 4 para responder.', G), '[A] [B] [X] [Y] para responder.');
  for (const n of ['Shift over', 'Shift', 'Work, Shift & Studio', 'Espacio · Space', 'E', 'Escúchala otra vez', 'Enter the market', 'Tab'])
    assert.strictEqual(T.pd130swap(n, G), null, 'untouched: ' + n);
  assert.ok(T.pd130swap('a <b> & Press Enter', G).includes('a &lt;b&gt; &amp; Press [A]'));
});
t('View: tap opens the HUD ring, hold opens the help, presses after the help are ignored, menus are left alone', () => {
  const run = (seq, world, helpRecent) => { const s = { down: false, t0: 0, world: false, done: true }; const out = []; for (const [p, ms] of seq) { const r = T.pd130view(s, p, ms, world, helpRecent); if (r) out.push(r); } return out; };
  assert.deepStrictEqual(run([[true, 0], [true, 100], [false, 180]], true, false), ['hud']);
  assert.deepStrictEqual(run([[true, 0], [true, 300], [true, 460], [true, 600], [false, 700]], true, false), ['help']);
  assert.deepStrictEqual(run([[true, 0], [false, 100]], false, false), []);
  assert.deepStrictEqual(run([[true, 0], [false, 100]], true, true), []);
});
t('HUD ring picks neighbours and wraps on a row', () => {
  const a = { x: 100, y: 20 }, b = { x: 200, y: 20 }, c = { x: 300, y: 20 }, L = [a, b, c];
  assert.strictEqual(T.pd130pick(L, a, 'right'), b); assert.strictEqual(T.pd130pick(L, b, 'left'), a);
  assert.strictEqual(T.pd130pick(L, c, 'right'), a); assert.strictEqual(T.pd130pick(L, a, 'left'), c);
  assert.strictEqual(T.pd130pick(L, a, 'down'), null);
});
t('help text and chips in the page', () => {
  assert.ok(s1.includes("row(GLY.View + ' toque'") && s1.includes("row(GLY.View + ' mantener'") && !s1.includes("'Zoom out / in'"));
  assert.ok(s1.includes("add(document.getElementById('ai118chip'), 'View')"));
});

/* ---------- 3. runtime in a vm with a DOM stub ---------- */
function mkEl(tag, id, rect) {
  const e = { tagName: tag.toUpperCase(), id, attrs: {}, dataset: {}, children: [], clicks: 0, removed: false, rect: rect || { left: 0, top: 0, width: 40, height: 20 },
    hasAttribute: k => k in e.attrs, setAttribute: (k, v) => { e.attrs[k] = v; }, getAttribute: k => e.attrs[k],
    getBoundingClientRect: () => Object.assign({ right: e.rect.left + e.rect.width, bottom: e.rect.top + e.rect.height }, e.rect),
    closest: () => null, matches: () => false, querySelector: () => null, querySelectorAll: () => [], click() { e.clicks++; }, remove() { e.removed = true; doc.els = doc.els.filter(x => x !== e); },
    insertAdjacentElement() {}, replaceWith() {}, appendChild(c) { doc.els.push(c); return c; } };
  return e;
}
const doc = { els: [], head: { appendChild() {} }, documentElement: { requestFullscreen: () => { fs.n = (fs.n || 0) + 1; return Promise.reject(new Error('no activation')); } }, fullscreenElement: null };
doc.body = mkEl('body', 'body'); doc.body.dataset.input = 'pad';
doc.createElement = tag => mkEl(tag, '');
doc.getElementById = id => doc.els.find(e => e.id === id && !e.removed) || null;
doc.querySelector = sel => (sel === '.hz-help' ? doc.els.find(e => e.id === 'help') || null : null);
doc.querySelectorAll = sel => (sel === 'button,[role=button]' ? doc.els.filter(e => e.tagName === 'BUTTON') : []);
const hud = ['ai118chip', 'cp124chip', 'p122chip', 'menuBtn'].map((id, i) => doc.els[doc.els.push(mkEl('button', id, { left: 600 + i * 120, top: 10, width: 100, height: 30 })) - 1]);
const frames = []; const btn = () => Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }));
const ctx = {
  console, Date, Math, JSON, Promise, Object, Array, String, RegExp, Error, document: doc, navigator: { userAgent: 'Mozilla/5.0 (X11; Linux x86_64) SteamOS', platform: 'Linux x86_64' },
  screen: { width: 1280, height: 800 }, innerWidth: 1280, innerHeight: 800, NodeFilter: { SHOW_TEXT: 4 },
  performance: { now: () => clock }, requestAnimationFrame: f => { frames.push(f); return 1; }, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {},
  MutationObserver: function () { this.observe = () => {}; },
  HZpadM: { buttons: btn(), axes: [0, 0, 0, 0] }, mode: 'world', dlgOpen: false
};
let clock = 1000; ctx.window = ctx;
const log = { focus: [], help: 0, wake: 0 };
ctx.PD130pad = { focusEl: null, setFocus(el) { this.focusEl = el; log.focus.push(el && el.id); }, vis: () => true, menuMode: () => false, openHelp: () => { log.help++; }, GLY: new Proxy({}, { get: (_, k) => '[' + String(k) + ']' }) };
ctx.wake64 = () => { log.wake++; };
vm.createContext(ctx); vm.runInContext(rt, ctx);
const frame = (ms) => { clock += ms; const f = frames.splice(0); f.forEach(fn => fn(clock)); };
const setB = (i, on) => { ctx.HZpadM.buttons[i] = { pressed: on, value: on ? 1 : 0 }; };
const PD = ctx.PD130;
t('first press wakes the audio and asks for full screen on the Deck', () => {
  frame(16); setB(3, true); frame(16); setB(3, false); frame(16);
  assert.strictEqual(log.wake, 1); assert.strictEqual(PD.fsTries, 1);
});
t('View tap on the map opens the HUD ring on 🧭 El Director', () => {
  setB(8, true); frame(16); frame(100); setB(8, false); frame(16);
  assert.strictEqual(PD.hudOn, true); assert.strictEqual(ctx.PD130pad.focusEl.id, 'ai118chip');
  assert.ok(doc.els.some(e => e.id === 'pd130hud'), 'banner shown');
});
t('HUD ring: D-pad right moves, A opens and leaves the ring, the map does not walk', () => {
  const prevD = {}; const down = i => !!prevD[i]; let stopped = 0;
  assert.strictEqual(PD.world(down, 'right', null, clock, () => { stopped++; }), true);
  assert.strictEqual(ctx.PD130pad.focusEl.id, 'cp124chip'); assert.ok(stopped >= 1);
  prevD[0] = true; assert.strictEqual(PD.world(down, null, 'right', clock + 500, () => {}), true);
  assert.strictEqual(hud[1].clicks, 1); assert.strictEqual(PD.hudOn, false);
});
t('HUD ring: B leaves (and is remembered so it does not stop the gold trail); LT leaves and lets the map act', () => {
  PD.hudEnter(); assert.strictEqual(PD.hudOn, true);
  assert.strictEqual(PD.world(i => i === 1, null, null, clock, () => {}), true); assert.strictEqual(PD.hudOn, false); assert.ok(PD.ateB > 0);
  PD.hudEnter(); assert.strictEqual(PD.world(i => i === 6, null, null, clock, () => {}), false); assert.strictEqual(PD.hudOn, false);
});
t('View hold opens the controls help, not the ring', () => {
  setB(8, true); frame(16); frame(200); frame(300); assert.strictEqual(log.help, 1); setB(8, false); frame(16);
  assert.strictEqual(PD.hudOn, false);
});
t('tip card closes with B on the map', () => {
  const c = doc.els[doc.els.push(mkEl('div', 'card116')) - 1]; PD.ateB = 0;
  setB(1, true); frame(16); setB(1, false); frame(16);
  assert.ok(c.removed); assert.ok(PD.ateB > 0);
});
t('ring leaves when a screen opens', () => {
  PD.hudEnter(); ctx.mode = 'screen'; frame(16); assert.strictEqual(PD.hudOn, false); ctx.mode = 'world';
});
assert.strictEqual(ctx.PD130err, undefined, 'runtime error: ' + ctx.PD130err);
console.log('\nfx130pad_test: ' + ok + ' checks passed');
