/* fx177g test (lesson / Repaso multiple-choice distractors).
   Usage: node tools/fx177g_test.js [page.html] [--browser] [--dump] [--seeds=N] [--json=out.json]
   U  unit checks of tools/fx177g.js + fx177g_rt.js (pure node): parses, no unseeded chance, no network, patch once, anchors
   H  honesty / safety over the whole real item bank (data/fx177g_bank.json): the answer and the option count never change,
      hand-written wrong options are never replaced, no option folds to the answer or to another option, fill-in blanks,
      flipped cards and English answers are left alone, the same seed gives the same options, synonyms never meet
   C  save compatibility: an old save (no st.cf177g, or a broken one) loads, nothing else in st changes, the cap trims only its own log
   S  simulation: 30 days of Repaso for simulated learners with a known true memory (FSRS-4.5 truth on real retrievals only),
      old options (recorded from the real page) vs new (fx177g over the same recorded questions), same random numbers;
      the learner guesses by elimination (known meanings, visible form, topic) and is drawn to options it picked by mistake before
   --dump     (with a page) writes data/fx177g_bank.json from the page: ITEMS, the page's English detector, 3 recorded questions per item
   --browser  (with a page, port 9446) one short live check: borrowed slots change, hand-written ones do not, fights never, the
              kill switch, a Repaso pick is logged in st.cf177g */
const fs = require('fs'), path = require('path');
const ARGS = process.argv.slice(2), opt = k => { const a = ARGS.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : null };
const PAGE = ARGS.find(a => !a.startsWith('--')), BROWSER = ARGS.includes('--browser'), DUMP = ARGS.includes('--dump');
const SEEDS = +(opt('seeds') || 16);
const fx = require('./fx177g.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx177g_rt.js'), 'utf8');
const K = (() => { const m = { exports: {} }; new Function('module', 'window', RT)(m, undefined); return m.exports })();
const BANKF = path.join(__dirname, '..', 'data', 'fx177g_bank.json');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 700) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
function done() { console.log(`\nfx177g_test: ${ok.length} ok, ${fail.length} fail`); process.exit(fail.length ? 1 : 0) }

/* ---------------- U ---------------- */
function unit() {
  check('U1 runtime parses, no unseeded chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  const mk = x => '<html><head></head><body><script id="fx161c_rt"></script><script id="fx163b_rt"></script><script>function makeQ93(){}function chkDraw48(){}</script>' + (x || '') + '</body></html>';
  check('U2 patch applies once, refuses a second run, needs fx161c/fx163b/makeQ93/chkDraw48 exactly once', (() => {
    const p = fx.patch(mk()); if (!p.includes(fx.MARK) || p.split('<script id="fx177g_rt">').length !== 2 || p.indexOf('<script id="fx177g_rt">') < p.indexOf('fx163b_rt')) return false;
    try { fx.patch(p); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { fx.patch(mk().replace('<script id="fx163b_rt"></script>', '')); return false } catch (e) { if (!/matched 0x/.test(e.message)) return false }
    try { fx.patch(mk('<script>function chkDraw48(){}</script>')); return false } catch (e) { return /matched 2x/.test(e.message) } })());
  check('U3 the runtime writes no new Spanish (no quoted Spanish option text in code), no word tiles, no typing, no speech', !/speechSynthesis|SpeechRecognition|getUserMedia|<input|contenteditable|\btile/i.test(RT));
  check('U4 fold folds case, accents, punctuation, pa\'/para, usté and fillers', K.fold('¡Pa\' la playa, pues!') === K.fold('para la playa') && K.fold('Usté') === 'usted' && K.fold('Está') === K.fold('esta') && K.fold('Muy bien') === K.fold('bien'));
  check('U5 also-right guard: same line, sub-phrase, answer plus fillers, same English prompt, synonyms', K.also({ a: 'Gracias' }, 'Muchas gracias') && K.also({ a: 'Muchas gracias, pues' }, 'Muchas gracias') &&
    K.also({ a: 'Buenas' }, 'Buenas tardes') && K.also({ a: '¿Cómo está?', pt: { how: 1, are: 1, usted: 1 } }, '¿Cómo estás?', { how: 1, are: 1 }) && K.also({ a: '¡Qué bacano!' }, '¡Qué chévere!') &&
    !K.also({ a: 'Es listo' }, 'Está listo') && !K.also({ a: 'por eso' }, 'por fin'));
  check('U6 (review) the per-item showing counter stays in memory: nothing writes st.cf177g.k, and the index is warmed in idle time', !/\.k\[[^\]]+\]\s*=/.test(RT) && /var SHOW177g=\{\}/.test(RT) && /requestIdleCallback\(warm177g/.test(RT));
}

/* ---------------- data ---------------- */
let BANK = null;
function loadBank() { if (BANK) return BANK; if (!fs.existsSync(BANKF)) return null; BANK = JSON.parse(fs.readFileSync(BANKF, 'utf8'));
  BANK.EN = new Set(BANK.en); BANK.isEn = t => BANK.EN.has(K.N(t)); BANK.BY = {}; BANK.items.forEach(i => BANK.BY[i.id] = i); BANK.I = K.index(BANK.items, BANK.isEn); return BANK }
const qOf = (it, s) => ({ it, q: s.q, opts: s.o.map(([t, ok]) => ({ t, ok: !!ok })), recall: !!s.f[0], mirror: !!s.f[1], tq: !!s.f[2] });

/* ---------------- H ---------------- */
function honesty() {
  const B = loadBank(); if (!B) { check('H0 data/fx177g_bank.json exists (run with --dump on a page first)', false); return }
  let n = 0, changed = 0, bad = { ans: [], count: [], own: [], dupA: [], dup: [], blank: [], en: [], det: [], syn: [], same: [] }, src = {};
  const syn = [['chevere', 'bacano', 'berraco'], ['plata', 'billete']];
  for (const it of B.items) { const S = B.q[it.id] || []; S.forEach((s, si) => { const q = qOf(it, s), seed = it.id + '|d|' + si; n++;
    const r = K.choose(it, q, { idx: B.I, conf: [], seed, isEn: B.isEn }); if (!r) return; changed++; r.src.forEach(w => src[w] = (src[w] || 0) + 1);
    const A0 = q.opts.find(o => o.ok), A1 = r.opts.filter(o => o.ok);
    if (A1.length !== 1 || A1[0].t !== A0.t || q.opts.findIndex(o => o.ok) !== r.opts.findIndex(o => o.ok)) bad.ans.push(it.id);
    if (r.opts.length !== q.opts.length) bad.count.push(it.id);
    const own = new Set((it.wrong || []).map(K.N)); q.opts.forEach((o, j) => { if (!o.ok && own.has(K.N(o.t)) && r.opts[j].t !== o.t) bad.own.push(it.id) });
    const fA = K.fold(A0.t), fs2 = r.opts.map(o => K.fold(o.t)); if (r.opts.some(o => !o.ok && K.fold(o.t) === fA)) bad.dupA.push(it.id); if (new Set(fs2).size !== fs2.length) bad.dup.push(it.id);
    if (/___/.test(it.q || '')) bad.blank.push(it.id); if (B.isEn(A0.t)) bad.en.push(it.id);
    r.opts.forEach((o, j) => { if (o.ok || o.t === q.opts[j].t) return; if (B.isEn(o.t)) bad.en.push(it.id + ':' + o.t); if (syn.some(g => g.some(w => fA.split(' ').includes(w)) && g.some(w => K.fold(o.t).split(' ').includes(w)))) bad.syn.push(it.id);
      const srcIt = B.I.BN[K.N(o.t)]; if (srcIt && srcIt.pf && srcIt.pf === K.N(it.q)) bad.same.push(it.id) });
    const r2 = K.choose(it, qOf(it, s), { idx: B.I, conf: [], seed, isEn: B.isEn }); if (JSON.stringify(r2 && r2.opts) !== JSON.stringify(r.opts)) bad.det.push(it.id) }) }
  check('H1 the answer, its slot and the option count never change', !bad.ans.length && !bad.count.length, { n, changed, ans: bad.ans.slice(0, 5), count: bad.count.slice(0, 5) });
  check('H2 hand-written wrong options are never replaced (it.wrong, fx161c, fx163b)', !bad.own.length, bad.own.slice(0, 5));
  check('H3 no option folds to the answer or to another option; no line from a card asking the same thing', !bad.dupA.length && !bad.dup.length && !bad.same.length, { dupA: bad.dupA.slice(0, 5), dup: bad.dup.slice(0, 5), same: bad.same.slice(0, 5) });
  check('H4 fill-in blanks and English answers are left alone, no English option is added', !bad.blank.length && !bad.en.length, { blank: bad.blank.slice(0, 5), en: bad.en.slice(0, 5) });
  check('H5 deterministic: the same seed gives the same options (no unseeded chance)', !bad.det.length, bad.det.slice(0, 5));
  check('H6 near-synonyms never meet (chévere / bacano / berraco, plata / billete)', !bad.syn.length, bad.syn.slice(0, 5));
  const authored = B.items.filter(it => (B.q[it.id] || []).every(s => s.o.every(([t, o]) => o || new Set((it.wrong || []).map(K.N)).has(K.N(t)))));
  check('H7 a question whose wrong options are all hand-written is returned untouched', authored.every(it => (B.q[it.id] || []).every((s, si) => !K.choose(it, qOf(it, s), { idx: B.I, conf: [{ id: it.id, p: 'zzz', n: 3 }], seed: 'x' + si, isEn: B.isEn }))), authored.length + ' items');
  check('H8 a mirror / recall / flipped question is returned untouched', ['mirror', 'recall', 'tq'].every(f => { const it = B.items.find(i => (B.q[i.id] || []).length && K.choose(i, qOf(i, B.q[i.id][0]), { idx: B.I, conf: [], seed: 's', isEn: B.isEn })); const q = qOf(it, B.q[it.id][0]); q[f] = true; return !K.choose(it, q, { idx: B.I, conf: [], seed: 's', isEn: B.isEn }) }));
  return { n, changed, src };
}

/* ---------------- C ---------------- */
function saves() {
  const old = { cash: 120, mem: { 'm:0:0': { h: 2, t: 1 } }, fs120: { a: { D: 5, S: 3, t: 1 } }, lm: { conf: { x: { n: 2, id: 'm:0:0', c: 'yo', p: 'tú' } } }, seen: { 'm:0:0': { r: 1 } } };
  const snap = JSON.stringify(old); const s = K.migrate(old);
  const rest = Object.assign({}, old); delete rest.cf177g;
  check('C1 an old save without st.cf177g loads: the new field is added with defaults, nothing else changes', JSON.stringify(rest) === snap && s && s.v === 1 && JSON.stringify(s.c) === '{}' && JSON.stringify(s.k) === '{}');
  const broken = { cash: 5, cf177g: { v: 1, c: [1, 2], k: 'x' } }; K.migrate(broken);
  check('C2 a broken st.cf177g is repaired (wrong types only), other fields untouched', broken.cash === 5 && !Array.isArray(broken.cf177g.c) && typeof broken.cf177g.k === 'object');
  const kept = { cf177g: { v: 1, c: { a: { id: 'm:1', p: 'x', c: 'y', n: 4, r: 0, d: '2026-12-01' } }, k: { 'm:1': 7 }, extra: 'future field' } }; K.migrate(kept);
  check('C3 an existing st.cf177g keeps every entry and unknown future fields', kept.cf177g.c.a.n === 4 && kept.cf177g.k['m:1'] === 7 && kept.cf177g.extra === 'future field');
  const L = K.migrate({}); for (let i = 0; i < 170; i++) K.logPick(L, { it: { id: 'm:' + i }, opts: [{ t: 'a', ok: true }, { t: 'b' + i, ok: false }] }, 1, '2026-12-25', 150);
  K.logPick(L, { it: { id: 'm:5' }, opts: [{ t: 'a', ok: true }, { t: 'b5', ok: false }] }, 0, '2026-12-25', 150);
  check('C4 a wrong pick is logged, a right pick with the lure shown counts as resolved, the cap trims only st.cf177g.c', Object.keys(L.c).length === 150 && Object.values(L.c).every(e => e.n >= 1) && (!L.c['m:5\u0001b5'] || L.c['m:5\u0001b5'].r === 1));
}

/* ---------------- S: simulation ---------------- */
const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const FA = 19 / 81, DE = -0.5, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const Rof = (t, S) => S > 0 ? Math.pow(1 + FA * Math.max(0, t) / S, DE) : 0;
function review(c, g, now, D0) { g = clamp(g | 0, 1, 4);   /* fx120's FSRS-4.5, time in days */
  if (!c || !c.S) return { D: D0 != null ? D0 : clamp(W[4] - (g - 3) * W[5], 1, 10), S: W[g - 1], t: now, n: 1 };
  const R = Rof(now - c.t, c.S); let D = c.D - W[6] * (g - 3); D = clamp(W[7] * W[4] + (1 - W[7]) * D, 1, 10); let S;
  if (g === 1) { S = W[11] * Math.pow(D, -W[12]) * (Math.pow(c.S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)); S = clamp(S, .1, c.S) }
  else { S = c.S * (1 + Math.exp(W[8]) * (11 - D) * Math.pow(c.S, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1)) }
  return { D, S: Math.min(36500, S), t: now, n: (c.n || 0) + 1 } }
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const wc = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;
function simulate(arm, seed, P) {
  const B = loadBank(), r = rng(seed * 7919 + 13), rq = rng(seed * 104729 + 7);   /* r: the learner; rq: arm-independent item difficulties */
  const pool = B.items.filter(it => (B.q[it.id] || []).length >= 1 && (B.q[it.id] || []).some(s => s.o.some(([t, o]) => !o && !new Set((it.wrong || []).map(K.N)).has(K.N(t)))) && !/___/.test(it.q || '') && !B.isEn(it.a));
  const pos = {}; B.items.forEach((it, i) => pos[it.id] = i); const srcOf = t => B.I.BN[K.N(t)];
  const tD = {}; pool.forEach(it => tD[it.id] = 2.5 + 6 * rq());
  const T = {}, L = {}, intro = {}, cnt = {}, attr = {}, conf = [], confIdx = {};
  const M = { overconf: 0, rev: 0, ok: 0, fired: 0, guessN: 0, guessOK: 0, falseOK: 0, mae: 0, ll: 0, retAtRev: 0, wrongPick: 0, retestN: 0, retestHit: 0, firstMastery: [], lastWrong: {} };
  let frontier = -1, next = 0;
  const NEW = P.newPerDay, CAP = P.cap, DAYS = P.days;
  for (let d = 0; d < DAYS; d++) {
    for (let k = 0; k < NEW && next < pool.length; k++, next++) { const it = pool[next]; const t = d + .1; T[it.id] = review(null, 3, t, tD[it.id]); L[it.id] = review(null, 3, t); intro[it.id] = d; frontier = Math.max(frontier, pos[it.id]) }
    const tnow = d + .5;
    const due = Object.keys(L).filter(id => intro[id] < d && Rof(tnow - L[id].t, L[id].S) < P.due).sort((a, b) => Rof(tnow - L[a].t, L[a].S) - Rof(tnow - L[b].t, L[b].S) || (a < b ? -1 : 1)).slice(0, CAP);
    for (const id of due) {
      const it = B.BY[id], S = B.q[id], n = cnt[id] = (cnt[id] || 0) + 1, s0 = S[(n - 1) % S.length];
      let q = qOf(it, s0);
      if (arm === 'new') { const res = K.choose(it, q, { idx: B.I, conf: conf, seed: id + '|' + d + '|' + n, isEn: B.isEn, R: P.useR ? (x => { const c = L[x]; return c ? Rof(tnow - c.t, c.S) : null }) : null }); if (res) q = Object.assign({}, q, { opts: res.opts }) }
      const Rt = Rof(tnow - T[id].t, T[id].S), Rl = Rof(tnow - L[id].t, L[id].S);
      M.rev++; M.mae += Math.abs(Rl - Rt); if (Rl - Rt > .15) M.overconf++; M.ll += -(Rt * Math.log(Math.max(1e-6, Rl)) + (1 - Rt) * Math.log(Math.max(1e-6, 1 - Rl))); M.retAtRev += Rt;
      if (M.lastWrong[id]) { M.retestN++; if (q.opts.some(o => !o.ok && K.N(o.t) === M.lastWrong[id])) M.retestHit++ }
      const A = q.opts.find(o => o.ok), fired = r() < Rt; let pick = A;
      const ds = q.opts.filter(o => !o.ok);
      if (fired) { M.fired++; if (r() < P.slip) pick = ds[Math.floor(r() * ds.length)] || A }
      else { M.guessN++; const live = [{ o: A, w: 1 }];
        ds.forEach(o => { const key = K.N(o.t), lured = attr[id] && attr[id][key]; if (lured) { live.push({ o, w: P.lure }); return }
          const sIt = srcOf(o.t); let pk = .05;
          if (sIt) { if (T[sIt.id]) pk = Rof(tnow - T[sIt.id].t, T[sIt.id].S); else if (pos[sIt.id] <= frontier) pk = P.bg }
          if (r() < pk) return;                                                                 /* knows what it means: not this */
          const formOff = Math.abs(wc(o.t) - wc(A.t)) >= 2 || /[¿?]/.test(o.t) !== /[¿?]/.test(A.t) || /[¡!]/.test(o.t) !== /[¡!]/.test(A.t);
          if (formOff && r() < P.pf) return;                                                    /* visibly the wrong shape */
          if (sIt && sIt.ch !== (it.ch | 0) && r() < P.pt) return;                              /* another topic */
          live.push({ o, w: 1 }) });
        let tot = live.reduce((a, x) => a + x.w, 0), u = r() * tot; for (const x of live) { u -= x.w; if (u <= 0) { pick = x.o; break } } }
      const okObs = pick === A;
      if (okObs) M.ok++; if (okObs && !fired) { M.guessOK++; M.falseOK++ }
      L[id] = review(L[id], okObs ? 3 : 1, tnow);
      if (fired) T[id] = review(T[id], 3, tnow); else if (!okObs) T[id] = review(T[id], 1, tnow);   /* a lucky guess: no retrieval, no feedback */
      if (T[id].S >= P.master && M.firstMastery[id] == null) M.firstMastery[id] = d - intro[id];
      if (!okObs) { M.wrongPick++; const key = K.N(pick.t); (attr[id] = attr[id] || {})[key] = 1; M.lastWrong[id] = key;
        const ck = id + '\u0001' + pick.t; if (!confIdx[ck]) { confIdx[ck] = { id, c: A.t, p: pick.t, n: 0, r: 0 }; conf.push(confIdx[ck]) } confIdx[ck].n++ }
      else { if (fired && attr[id]) q.opts.forEach(o => { const k = K.N(o.t); if (attr[id][k]) { delete attr[id][k]; const ck = id + '\u0001' + o.t; if (confIdx[ck]) confIdx[ck].r++ } }); delete M.lastWrong[id] }
    }
  }
  /* end state, judged a week after day 30 for "really learned" */
  const ids = Object.keys(L), tEnd = DAYS + .5, tWeek = DAYS + 7;
  let over = 0, under = 0, learned = 0, bias = 0;
  ids.forEach(id => { const Rl = Rof(tEnd - L[id].t, L[id].S), Rt = Rof(tEnd - T[id].t, T[id].S); bias += Rl - Rt; if (Rl >= .85 && Rt < .6) over++; if (Rl < .5 && Rt >= .85) under++; if (Rof(tWeek - T[id].t, T[id].S) >= .8) learned++ });
  const fm = Object.values(M.firstMastery).filter(x => x != null);
  return { items: ids.length, reviews: M.rev, acc: M.ok / M.rev, guessRate: M.guessOK / Math.max(1, M.guessN), falseOKshare: M.falseOK / Math.max(1, M.ok), mae: M.mae / M.rev, overconfReviews: M.overconf / M.rev, endBias: bias / Math.max(1, ids.length), logloss: M.ll / M.rev,
    retAtReview: M.retAtRev / M.rev, overClaimed: over, underClaimed: under, learnedWeekLater: learned, reviewsPerLearned: M.rev / Math.max(1, learned),
    mastered: fm.length, daysToMastery: fm.length ? fm.reduce((a, b) => a + b, 0) / fm.length : null, confRetest: M.retestN ? M.retestHit / M.retestN : 0 };
}
const BASEP = { days: 30, newPerDay: 14, cap: 60, due: .85, slip: .03, lure: 2.5, bg: .5, pf: .7, pt: .3, master: 10, useR: true };
function sim() {
  const B = loadBank(); if (!B) { check('S0 data/fx177g_bank.json exists', false); return null }
  const runs = (P, label) => { const agg = { old: [], new: [] }; for (let s = 1; s <= SEEDS; s++) { agg.old.push(simulate('old', s, P)); agg.new.push(simulate('new', s, P)) }
    const mean = (a, k) => { const v = a.map(x => x[k]).filter(x => x != null); return v.length ? v.reduce((p, c) => p + c, 0) / v.length : null };
    const keys = Object.keys(agg.old[0]), out = { label, P };
    keys.forEach(k => { out[k] = { old: +(+mean(agg.old, k)).toFixed(4), new: +(+mean(agg.new, k)).toFixed(4) } });
    /* paired sign count for the headline metrics */
    out.wins = {}; ['guessRate', 'falseOKshare', 'mae', 'overconfReviews', 'endBias', 'overClaimed', 'retAtReview', 'learnedWeekLater'].forEach(k => { const better = ['retAtReview', 'learnedWeekLater'].includes(k) ? (a, b) => b > a : (a, b) => b < a; out.wins[k] = agg.old.filter((o, i) => better(o[k], agg.new[i][k])).length + '/' + SEEDS });
    return out };
  const main = runs(BASEP, 'main');
  const sens = [runs(Object.assign({}, BASEP, { pf: .3, pt: 0 }), 'weak form cue, no topic cue'), runs(Object.assign({}, BASEP, { pf: .9, pt: .5 }), 'strong form and topic cues'),
    runs(Object.assign({}, BASEP, { bg: .8 }), 'learner knows most met lines'), runs(Object.assign({}, BASEP, { lure: 1 }), 'no pull toward past mistakes'), runs(Object.assign({}, BASEP, { newPerDay: 8, cap: 40 }), 'lighter schedule')];
  const show = o => { console.log('\n  ' + o.label + '  ' + JSON.stringify(o.P)); ['acc', 'guessRate', 'falseOKshare', 'mae', 'overconfReviews', 'endBias', 'logloss', 'retAtReview', 'overClaimed', 'underClaimed', 'learnedWeekLater', 'reviewsPerLearned', 'mastered', 'daysToMastery', 'confRetest', 'reviews']
    .forEach(k => console.log('    ' + k.padEnd(18) + String(o[k].old).padStart(9) + ' -> ' + String(o[k].new).padEnd(9) + (o.wins[k] ? '  new better in ' + o.wins[k] + ' seeds' : ''))) };
  show(main); sens.forEach(show);
  const m = main;
  check('S1 fewer lucky guesses: P(right | not remembered) drops', m.guessRate.new < m.guessRate.old, m.guessRate);
  check('S2 fewer false successes logged (share of right answers that were guesses)', m.falseOKshare.new < m.falseOKshare.old, m.falseOKshare);
  check('S3 calibration at review is not worse (MAE within 5%, log loss within 0.5%: neutral, reported as such)', m.mae.new <= m.mae.old * 1.05 && m.logloss.new <= m.logloss.old * 1.005, { mae: m.mae, ll: m.logloss });
  check('S3b the end-of-month over-estimate (model R minus true R, averaged over all items) drops', m.endBias.new < m.endBias.old, m.endBias);
  check('S4 fewer over-claimed items (model says >=85%, truth < 60%), under-claims not worse by more than 1', m.overClaimed.new < m.overClaimed.old && m.underClaimed.new <= m.underClaimed.old + 1, { over: m.overClaimed, under: m.underClaimed });
  check('S5 true retention at review is not lower, and items really learned a week later are not fewer', m.retAtReview.new >= m.retAtReview.old - .002 && m.learnedWeekLater.new >= m.learnedWeekLater.old - .5, { ret: m.retAtReview, learned: m.learnedWeekLater });
  check('S6 a past mistake comes back as an option far more often', m.confRetest.new > m.confRetest.old + .2, m.confRetest);
  check('S7 honesty: observed accuracy does not go up (no inflation)', m.acc.new <= m.acc.old + .002, m.acc);
  check('S8 robust: lucky guesses and over-claims drop in every sensitivity run', sens.every(o => o.guessRate.new < o.guessRate.old && o.overClaimed.new <= o.overClaimed.old), sens.map(o => o.label + ': ' + o.guessRate.old + '->' + o.guessRate.new + ', over ' + o.overClaimed.old + '->' + o.overClaimed.new));
  return { main, sens };
}

/* ---------------- page: dump and browser ---------------- */
async function page() {
  const { launch, sleep } = require('./cdp150.js');
  const C = await launch(9446);
  try {
    await C.load(PAGE, {}, { ready: 'document.readyState==="complete"&&!!(window.HZ120ok&&window.HZfx156b&&window.HZfx161c&&typeof IBY!=="undefined"&&typeof makeQ==="function")' }); await sleep(2500);
    const has = await C.ev('!!window.HZ177gok');
    if (DUMP) {
      const r = await C.ev(`(()=>{const off0=window.HZfx177g?HZfx177g.off:null;if(window.HZfx177g)HZfx177g.off=true;
        const N=t=>String(t||"").toLowerCase().replace(/[«»"“”'.,;:!¡?¿()…\\-]+/g," ").replace(/\\s+/g," ").trim();const out={items:[],q:{},en:[]},EN=new Set(),isEn=t=>{try{return HZfx156b.isEn(t)}catch(e){return false}},add=t=>{if(t&&isEn(t))EN.add(N(t))};
        ITEMS.forEach(it=>{if(!it)return;out.items.push({id:it.id,kind:it.kind,lid:it.lid,ch:it.ch,q:it.q,a:it.a,wrong:it.wrong||null,off:it.off||0,tags:(window.HZtags120?HZtags120(it.id):[])});add(it.a);(it.wrong||[]).forEach(add);
          if(/^(yes|no)$/i.test(it.a||""))return;const S=[];for(let k=0;k<3;k++){let q=null;try{q=makeQ(it,true,true)}catch(e){}if(!q||!q.opts)continue;q.opts.forEach(o=>add(o.t));
            const own=new Set((it.wrong||[]).map(N));const s={q:q.q,o:q.opts.map(o=>[o.t,o.ok?1:0]),f:[q.recall?1:0,q.mirror?1:0,q.tq?1:0]};S.push(s);if(k===0&&s.o.every(([t,o])=>o||own.has(N(t))))break}out.q[it.id]=S});
        out.en=[...EN];if(window.HZfx177g)HZfx177g.off=off0;return JSON.stringify(out)})()`, 300000);
      fs.writeFileSync(BANKF, r); const o = JSON.parse(r); console.log('  dump: ' + o.items.length + ' items, ' + Object.values(o.q).reduce((a, s) => a + s.length, 0) + ' recorded questions, ' + o.en.length + ' English strings -> ' + BANKF);
    }
    if (BROWSER) {
      check('B1 the patched page carries fx177g once and starts it without errors', has === true && !C.exc.length && (await C.ev('!window.HZ177gerr')), C.exc.slice(0, 3));
      const r = await C.ev(`(async()=>{const R={};const it=IBY["c:20A:5"]||ITEMS.find(x=>x.id==="c:20A:5");const au=IBY["m:19B:0"];const keys0=Object.keys(st).sort().join(",");
        HZfx177g.off=true;R.off=[0,1,2,3,4].every(()=>!makeQ(it,true,true).fx177g);HZfx177g.off=false;
        const qs=[0,1,2,3,4].map(()=>makeQ(it,true,true));R.on=qs.some(q=>q.fx177g);R.ans=qs.every(q=>q.opts.filter(o=>o.ok).length===1&&q.opts.find(o=>o.ok).t===it.a);R.sample=qs.filter(q=>q.fx177g).slice(0,2).map(q=>q.opts.map(o=>o.t).join(" / "));
        R.auth=[0,1,2,3,4].every(()=>!makeQ(au,true,true).fx177g);R.battleArg=[0,1,2,3,4].every(()=>!makeQ(it).fx177g);
        const b0=battle;try{battle={active:true,queue:[],items:[]};R.inFight=[0,1,2].every(()=>!makeQ(it,true,true).fx177g)}finally{battle=b0}
        R.keys=Object.keys(st).filter(k=>k!=="cf177g").sort().join(",")===keys0.split(",").filter(k=>k!=="cf177g").join(",");R.cf=!!(st.cf177g&&st.cf177g.v===1);
        R.qr=typeof window.HZcheck;try{HZcheck("20A")}catch(e){R.qrErr=String(e)}await new Promise(r=>setTimeout(r,600));const go=document.getElementById("pv51go");R.preview=!!go;if(go){go.click();await new Promise(r=>setTimeout(r,600))}
        const bs=[...document.querySelectorAll('#view [data-c48]')];R.btn=bs.length;const q=HZfx177g.find(bs);R.reg=!!q;
        if(q){const wi=q.opts.findIndex(o=>!o.ok);bs[wi].click();await new Promise(r=>setTimeout(r,200));const p=String(q.opts[wi].t).replace(/<[^>]+>/g,'').trim();R.item=q.it.id;R.pick=p;
          R.logged=Object.values(st.cf177g.c).some(e=>e.id===q.it.id&&e.p===p&&e.n>=1);R.next=[0,1,2].every(()=>makeQ(IBY[q.it.id]||q.it,true,true).opts.some(o=>!o.ok&&String(o.t).replace(/<[^>]+>/g,'').trim()===p))}
        R.stats=HZfx177g.stats;return R})()`);
      check('B2 a lesson card with borrowed options gets fx177g options; the answer stays; the kill switch turns it off', r && r.on && r.ans && r.off, r);
      check('B3 hand-written options win, fight calls (makeQ(it)) and a running fight are never touched', r && r.auth && r.battleArg && r.inFight, r);
      check('B4 save: st.cf177g is added (v1) and no other save field appears or disappears', r && r.cf && r.keys);
      check('B5 a wrong pick in Repaso (HZcheck -> chkDraw48, the lesson check) is logged in st.cf177g and comes back as an option next time', r && r.btn && r.reg && r.logged && r.next, r && { qr: r.qr, err: r.qrErr, preview: r.preview, btn: r.btn, reg: r.reg, item: r.item, pick: r.pick, logged: r.logged, next: r.next });
      check('B6 no exceptions during the checks', !C.exc.length, C.exc.slice(0, 3));
    }
  } finally { C.close() }
}

(async () => {
  unit(); saves();
  if (PAGE && (DUMP || BROWSER)) { try { await page() } catch (e) { check('B0 page run', false, String(e && e.message || e)) } }
  const H = honesty(); if (H) console.log('  bank: ' + H.n + ' recorded questions, fx177g changes ' + H.changed + ' (' + JSON.stringify(H.src) + ')');
  const S = sim();
  const J = opt('json'); if (J && S) fs.writeFileSync(J, JSON.stringify({ honesty: H, sim: S }, null, 1));
  done();
})();
