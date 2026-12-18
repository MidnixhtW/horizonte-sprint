/* fx163b_test (s149): checks of tools/fx163b.js (lesson MCQ minimal-pair distractors).
   Unit: every patched item has 4 options (3+), no option repeated, none in English, no banned Costeño forms, no wrong option equal
   to the answer (also after fx161c / fam49 swaps), every first-priority lesson patched, each item has a trap note per wrong option.
   With a page argument (a copy of cur/emp.html run through tools/fx163b.js): the data in L and EXPL is rewritten, the audit finds
   no unrelated-phrase item left in the first-priority lessons (except the story comprehension items kept on purpose), and in
   headless Edge (port 9632) the live ITEMS/EXPL carry the new distractors after fx161c, makeQ shows them, no page errors.
   Usage: node tools/fx163b_test.js [page.html] */
const fs = require('fs'), path = require('path');
const fx = require('./fx163b.js');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = t => String(t).toLowerCase().replace(/[¡!¿?.,…«»"]/g, '').replace(/\s+/g, ' ').trim();
const toks = t => norm(t).split(' ').filter(Boolean);
const EN = /\b(the|is|are|and|you|your|to|of|because|it|was|no reason|staying|dessert|washing|second|dinner|my|I)\b/;
const BANNED = /\b(vosotros|vos|sois|parce|zumo|polas?|ducha\w*|doña)\b|\bvale\b(?!\?)|señora Rina|qué más, pues/i; /* «¿Cuánto vale?» (price) is fine; «vale» as Spain's okay is not */
/* runtime whole-string swaps the game applies to answers (fx161c SW161c + fam49), so wrong options are compared to what is shown */
const SWAP = { "Espero que sus papás estén orgullosos de nosotros.": "Espero que su mamá esté orgullosa de nosotros.", "Echo de menos la Liturgia cuando estoy lejos de casa.": "Extraño la Liturgia cuando estoy lejos de casa.", "Su mamá cocinó arepas y estaban deliciosas.": "Su mamá hizo arepas y estaban deliciosas.", "Ayer cenamos en la casa de sus papás.": "Ayer cenamos en la casa de su mamá." };
(async () => {
  const P = fx.P, ids = Object.keys(P);
  let threw = 0; try { fx.patch('<html><head></head><body></body></html>') } catch (e) { threw = 1 }
  check('U1 patch refuses a page without its anchors', threw);
  check('U2 every patched item has exactly 3 wrong options, each with a note', ids.every(id => P[id].w.length === 3 && P[id].w.every(x => x[0] && x[1] && x[1].length > 8)));
  check('U3 no banned or Spain-only forms in the new Spanish', !BANNED.test(ids.map(id => P[id].w.map(x => x[0]).join('\n') + (P[id].a || '')).join('\n')));
  check('U4 no new option is English', ids.every(id => [P[id].a || '', ...P[id].w.map(x => x[0])].every(t => !t || !EN.test(t))), ids.filter(id => P[id].w.some(x => EN.test(x[0]))));
  check('U5 every first-priority lesson has patched items', fx.PRIORITY.every(l => ids.some(id => id.startsWith('m:' + l + ':'))), fx.PRIORITY.map(l => l + ':' + ids.filter(id => id.startsWith('m:' + l + ':')).length).join(' '));
  check('U6 the runtime table carries no chance', !/Math\.random/.test(fs.readFileSync(path.join(__dirname, 'fx163b.js'), 'utf8')));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) return done();
  const s = fs.readFileSync(file, 'utf8');
  check('D0 page is patched', s.includes('<meta name="fx163b" content="applied">') && s.includes('<script id="fx163b_rt">'));
  const { L, EXPL } = fx.loadData(s);
  const byId = {}, lesson = {}; L.forEach(l => l.mcq.forEach((m, i) => { byId['m:' + l.id + ':' + i] = m; lesson['m:' + l.id + ':' + i] = l }));
  const probs = [];
  let minimal = 0, related = 0;
  ids.forEach(id => {
    const m = byId[id]; if (!m) { probs.push(id + ' missing'); return }
    const opts = m[1], ans = SWAP[opts[0]] || opts[0];
    if (opts.length < 3) probs.push(id + ' <3 options');
    if (new Set(opts.map(norm)).size !== opts.length) probs.push(id + ' repeated option');
    if (opts.slice(1).some(w => norm(w) === norm(ans) || norm(w) === norm(opts[0]))) probs.push(id + ' wrong == answer');
    if (opts.some(t => EN.test(t))) probs.push(id + ' English option');
    if (opts.slice(1).join('|') !== P[id].w.map(x => x[0]).join('|')) probs.push(id + ' L not rewritten');
    const E = EXPL[id]; if (!E || Object.keys(E.w).join('|') !== opts.slice(1).join('|')) probs.push(id + ' EXPL notes do not match');
    /* kind of each distractor: minimal pair (shares most words with the answer, one feature off) or a related same-lesson word */
    const pool = new Set(); lesson[id].cards.forEach(c => pool.add(norm(c[1]))); lesson[id].mcq.forEach(x => pool.add(norm(x[1][0])));
    opts.slice(1).forEach(w => { const A = new Set(toks(ans)), W = toks(w); const sh = W.filter(x => A.has(x)).length / Math.max(W.length, A.size); if (sh >= 0.5 || (W.length === 1 && A.size === 1 && norm(w).slice(0, 3) === norm(ans).slice(0, 3)) || (W.length <= 2 && A.size <= 2 && W[W.length - 1] && A.has(W[W.length - 1]))) minimal++; else related++ });
  });
  check('D1 every patched item: 3+ options, none repeated, none English, no wrong equals the answer, L and EXPL rewritten', !probs.length, probs.slice(0, 8));
  check('D2 distractors are mostly minimal pairs (one feature off); the rest are same-lesson contrasts', minimal >= related, { minimal, related });
  /* re-run the audit on the priority lessons */
  const left = [];
  L.forEach(l => {
    const pool = new Set(); l.cards.forEach(c => pool.add(norm(c[1]))); l.mcq.forEach(m => pool.add(norm(m[1][0])));
    l.mcq.forEach((m, i) => { const id = 'm:' + l.id + ':' + i; if (/___/.test(m[0]) || P[id] || fx.KEPT[id]) return; const a = m[1][0];
      const bad = m[1].slice(1).filter(w => { if (pool.has(norm(w))) return false; const A = new Set(toks(a)), W = toks(w); return W.filter(x => A.has(x)).length / Math.max(W.length, A.size) < 0.5 });
      if (bad.length) left.push(id) });
  });
  check('D3 no unrelated-phrase item left anywhere in L (every flagged item is patched or kept with a reason)', !left.length, left);
  check('D4 counts: >= 150 items patched, every KEPT id exists', ids.length >= 150 && Object.keys(fx.KEPT).every(id => byId[id]), { patched: ids.length, kept: Object.keys(fx.KEPT).length });
  const m245 = byId['m:24C:5'], m2217 = byId['m:22C:17'], m2211 = byId['m:22C:11'];
  check('D5 no military flavour in 24C:5 (review lesson), 22C:17 and 22C:11 (faith lesson, incl. its fx160b situation line)', m245 && !/despliegue|deployment/i.test(JSON.stringify(m245)) && m2217 && !/sargento/i.test(JSON.stringify(m2217)) && m2211 && !/despliegue/i.test(m2211[0]) && !s.includes('Durante el despliegue, yo ___ todas las noches'), [m245 && m245[0], m2217 && m2217[1], m2211 && m2211[0]]);
  check('D6 the 12G meaning items now offer Spanish options only', ['m:12G:0', 'm:12G:2', 'm:12G:12'].every(id => byId[id] && byId[id][1].every(t => !EN.test(t) && !/\(costeño\)|what's up|buddy|someone/i.test(t))), ['m:12G:0', 'm:12G:2', 'm:12G:12'].map(id => byId[id] && byId[id][1][0]));
  /* live */
  const { launch } = require('./cdp150.js');
  const K = 'horizonteSprint1', READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZfx163b)';
  const SEED = { [K]: JSON.stringify({ xp: 100, stars: {}, seen: { a: { r: 1 } }, savedAt: 1, intro: true, ftue: { done: true }, cash: 300 }) };
  const C = await launch(9632);
  try {
    await C.load(file, SEED, { ready: READY }); await sleep(1500);
    /* s165: fx164b (s164) rewrote 19C:5 (yesterday + hizo) and 19C:6 (donde su mamá) on purpose; in a build with fx164b the live data carries its lists */
    const W164b = { 'm:19C:5': ['Ayer su mamá hizo arepas y estaban deliciosos.', 'Ayer su mamá hacía arepas y estaban deliciosas.', 'Ayer tu mamá hizo arepas y estaban deliciosas.'],
      'm:19C:6': ['Ayer cenábamos donde su mamá.', 'Ayer cenaremos donde su mamá.', 'Ayer cenamos donde tu mamá.'] };
    const has164b = /fx164b runtime|LOG164b/.test(require('fs').readFileSync(file, 'utf8').slice(-40000000));
    const W = JSON.stringify(Object.fromEntries(ids.map(id => [id, has164b && W164b[id] ? W164b[id] : P[id].w.map(x => x[0])])));
    const live = await C.ev(`(()=>{const W=${W};const bad=[];let n=0,q4=0;
      Object.keys(W).forEach(id=>{const it=ITEMS.find(x=>x.id===id);if(!it){bad.push(id+' no item');return}n++;
        if(it.wrong.join('|')!==W[id].join('|'))bad.push(id+' wrong='+it.wrong.join('|'));
        if(it.wrong.some(w=>w===it.a))bad.push(id+' wrong==a');
        const E=EXPL[id];if(!E||Object.keys(E.w).join('|')!==W[id].join('|'))bad.push(id+' expl');
        let q;try{q=makeQ(it)}catch(e){bad.push(id+' makeQ '+e.message);return}
        if(q&&q.opts){const t=q.opts.map(o=>o.t);if(t.length>=3&&new Set(t).size===t.length&&q.opts.filter(o=>o.ok).length===1)q4++;else bad.push(id+' opts '+t.join('|'))}});
      return {n,q4,bad:bad.slice(0,8),err:window.HZ163berr||null,log:window.HZfx163b&&window.HZfx163b.log}})()`);
    check('L1 live ITEMS/EXPL carry the new distractors after fx161c (incl. m:24A:6)', live.n === ids.length && !live.bad.length && !live.err, live);
    check('L2 makeQ gives 3+ distinct options with exactly one marked right for every patched item', live.q4 === ids.length, { q4: live.q4, of: ids.length });
    const a19 = await C.ev(`(()=>{const it=ITEMS.find(x=>x.id==='m:19C:0');return it&&[it.a].concat(it.wrong)})()`);
    check('L3 answers swapped by fx161c still sit with matching distractors (m:19C:0)', a19 && a19[0] === 'Espero que su mamá esté orgullosa de nosotros.' && a19.slice(1).every(w => w.startsWith('Espero que su mamá')), a19);
    const q5 = await C.ev(`(()=>{const a=ITEMS.find(x=>x.id==='m:24C:5'),b=ITEMS.find(x=>x.id==='m:11C:0');return [a&&a.q,a&&a.a,b&&b.q]})()`);
    check('L5 24C:5 live stem and answer are the civilian trip line', q5[0] && /trip/.test(q5[0]) && q5[1] === 'Durante el viaje, aprendí a confiar en Dios.', q5);
    check('L4 no page errors', !C.exc || !C.exc.length, (C.exc || []).slice(0, 3));
  } finally { C.close() }
  done();
})().catch(e => { console.error(e); process.exit(1) });
function done() { console.log(`\nfx163b_test: ${ok.length} ok, ${fail.length} fail`); if (fail.length) process.exit(1) }
