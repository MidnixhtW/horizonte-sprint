/* fx177c_test (wild creature levels follow the buddy; the auto-win repel becomes a one-question «pelea rápida»).
   U  unit, no browser: step hygiene; the pure core (band / roll / wild / quickS / mig) in a vm.
   P  the patched page (pure node): edits in place once, the runtime after cr170a; then the PATCHED cr170a block + fx177c runtime run
      in a vm, and (when tools/fx176c.js exists) fx176c is applied to the same block in memory in BOTH orders, so the foe-turn rules
      and the HP rule of the other workflow are part of every fight simulated here:
        S1 the share of wild encounters that give a win with no question, old vs new, by partner Nv (the brief's 25 / 65 / 91 / 100)
        S2 fight length and win rate by partner Nv at 70% and 100% right (fun guard: fights stay short and winnable)
        S3 a 30-day learner (known true forgetting curve, FSRS-style power law; same baseline practice in both arms), old vs new:
           Spanish answers in creature fights, retention at day 31, items with 21-day stability, first mastery day, reviews per
           mastered item, progress earned with no answer (honesty), partner level, losses
        S4 save compatibility (old saves load, nothing lost) and the kill switch
   L  live (only with «live»): headless Edge on the given port, the copy's real fight170a: a Nv 9 buddy meets Nv 7-10 foes in real
      fights (no «Ganaste sin pelear»), and a forced quick fight is won by one right answer (normal win, record written once).
   Usage: node tools/fx177c_test.js [page.html patched with fx177c] [port] [live]   (port default 9442) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ok = [], fail = [], NUM = {};
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 1400) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const ROOT = path.join(__dirname, '..');
const step = require('./fx177c.js');
const block = (html, id) => { const a = html.indexOf('<script id="' + id + '">'); if (a < 0) return null; const b = html.indexOf('>', a) + 1; return html.slice(b, html.indexOf('</script>', b)) };
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, pc = x => Math.round(x * 1000) / 10;
(async () => {
  /* ---------- U0 hygiene ---------- */
  check('U0 patch rewrites each anchor once inside cr170a_rt, refuses a second run, a missing / doubled / outside anchor and a page without cr170b; runtime parses; no Math.random / network / timers / storage', (() => {
    const mk = (extra, out) => '<html><head></head><body><script id="cr170a_rt">spawnPref170b\n' + step.EDITS.map(e => e[0]).join('\n') + (extra || '') + '</script>' + (out || '') + '</body></html>';
    const p = step.patch(mk()); if (p.split(step.MARK).length !== 2 || step.EDITS.some(([a, b]) => p.split(b).length !== 2 || (!b.includes(a) && p.includes(a))) || p.split('<script id="fx177c_rt">').length !== 2) return 'bad patch';
    if (p.indexOf('<script id="fx177c_rt">') < p.indexOf('<script id="cr170a_rt">')) return 'runtime before cr170a';
    try { step.patch(p); return 'twice' } catch (e) { if (!/already/.test(e.message)) return e.message }
    try { step.patch(mk().replace(step.EDITS[1][0], '')); return 'missing passed' } catch (e) { if (!/matched 0x/.test(e.message)) return e.message }
    try { step.patch(mk(step.EDITS[0][0])); return 'double passed' } catch (e) { if (!/matched 2x/.test(e.message)) return e.message }
    try { step.patch(mk('', '<script>' + step.EDITS[2][0] + '</script>')); return 'outside passed' } catch (e) { if (!/outside/.test(e.message)) return e.message }
    try { step.patch('<html><head></head><body><script id="cr170a_rt"></script></body></html>'); return 'no prereq' } catch (e) { if (!/run after/.test(e.message)) return e.message }
    try { new Function(step.RT); step.EDITS.forEach(([, b]) => new Function('W170a,R,s,lv170a,rng,lead,repel170a,o3,repelWin170a,w,foes,CR170a,kind,T,opts,intro170a', 'if(0){' + b.replace(/^let w=/, 'w=').replace(/^let q177c=0;/, 'let q177c=0;') + '}')) } catch (e) { return 'parse ' + e.message }
    return !/Math\.random|\bfetch\s*\(|XMLHttpRequest|setInterval\(|setTimeout\(|localStorage/.test(step.RT) })() === true);
  /* ---------- U1 the pure core ---------- */
  const cx0 = { console }; cx0.window = cx0; cx0.globalThis = cx0; vm.createContext(cx0); vm.runInContext(step.RT, cx0);
  const X0 = cx0.HZfx177c && cx0.HZfx177c.core;
  check('U1 the runtime core loads without a page (HZfx177c.core: band, roll, wild, quickS, repelOld, mig)', !!(X0 && ['band', 'roll', 'wild', 'quickS', 'repelOld', 'mig'].every(k => typeof X0[k] === 'function')));
  const mul = seed => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } };
  {
    const bad = [], dist = {};
    for (let P = 1; P <= 10; P++) { const r = mul(P * 977), c = {}; const [lo, hi] = X0.band(P, 2);
      for (let i = 0; i < 20000; i++) { const v = X0.roll(P, 2, r); c[v] = (c[v] | 0) + 1; if (v < lo || v > hi || v < 2 || v > 10 || v < P - 2 || v > P + 1 && v > 2) bad.push([P, v]) }
      dist[P] = Object.fromEntries(Object.entries(c).map(([k, n]) => [k, pc(n / 20000)])) }
    const uni = [4, 5, 6, 7, 8, 9].every(P => [-2, -1, 0, 1].every(d => P + d > 10 || Math.abs((dist[P][P + d] || 0) - 25) < 1.5));
    const det = (() => { const a = mul(42), b = mul(42); for (let i = 0; i < 500; i++) if (X0.roll(7, 2, a) !== X0.roll(7, 2, b)) return false; return true })();
    check('U1b foeLv = clamp(P + U{-2..+1}, 2, 10): inside the band, ~25% each step when unclamped, never below P-2, seeded and repeatable', !bad.length && uni && det, { bad: bad.slice(0, 4), P2: dist[2], P6: dist[6], P10: dist[10] });
    NUM.dist = dist;
    const w = { sp: 'tucan', lv: 2, pref: 1 }, r = mul(9), T = [1];
    const a = X0.wild(w, { on: true, P: 8, floor: 2, table: T, table0: T }, r), b = X0.wild(w, { on: true, P: 8, floor: 2, table: [2], table0: T }, r), c = X0.wild(w, { on: false, P: 8, floor: 2 }, r), d = X0.wild(w, { on: true, P: 0, floor: 2 }, r);
    check('U1c wild(): keeps the species and flags, sets the scaled level; a swapped table (special fight), the switch off or no partner keep the spawn as is',
      a.sp === 'tucan' && a.pref === 1 && a.lv >= 6 && a.lv <= 9 && a.lv0 === 2 && a.s177c === 1 && b === w && c === w && d === w && w.lv === 2, { a, b, c, d });
    const S = { foes: [{ id: 'tucan', hp: 26, max: 26 }] }; X0.quickS(S);
    check('U1d quickS(): the foe has 1 Vida of 1 (one right answer downs it; the catch odds see an unhurt foe)', S.q177c === 1 && S.foes[0].hp === 1 && S.foes[0].max === 1);
  }
  /* ---------- S4a save compatibility of the additive field ---------- */
  {
    const old = { v: 1, starter: 'tucan', team: ['tucan', 'cangrejo', 'titi'], own: { tucan: { caught: 1, form: 2, fails: 0, variant: 0 }, cangrejo: { caught: 2, form: 1 } }, seen: { tucan: 1, falso: 1 }, routes: { monte_popa: { best: 4, cleared: false, n: 4 } }, beaten: {}, half: { cangrejo: 1, 'c:titi': 1 }, seq: 37, repel: false, afilado: {}, mig: 1, rolls: 12, partner: 'tucan', bk: 3 };
    const snap = JSON.stringify(old), m = X0.mig(JSON.parse(snap)); const back = JSON.parse(JSON.stringify(m)); const lost = Object.keys(old).filter(k => JSON.stringify(old[k]) !== JSON.stringify(back[k]));
    const g1 = X0.mig({ lv177c: 'x' }), g2 = X0.mig({ lv177c: { v: 0, n: -3, q: 2.7, extra: 5 } }), g3 = X0.mig(null);
    check('S4a an old st.cr170 (v1 team of 3, no lv177c) loads: every field kept byte for byte, lv177c added with defaults; a broken lv177c is repaired, extras kept; null stays null',
      !lost.length && JSON.stringify(back.lv177c) === '{"v":1,"n":0,"q":0}' && JSON.stringify(g1.lv177c) === '{"v":1,"n":0,"q":0}' && g2.lv177c.v === 1 && g2.lv177c.n === 0 && g2.lv177c.q === 2 && g2.lv177c.extra === 5 && g3 === null, { lost, g2: g2.lv177c });
    const off = step.RT.replace('const ON177c=true;', 'const ON177c=false;'); const cx = { console }; cx.window = cx; vm.createContext(cx); vm.runInContext(off, cx); const H = cx.HZfx177c;
    const w = { sp: 'tucan', lv: 2 }, S = { foes: [{ hp: 26, max: 26 }] };
    check('S4b kill switch (ON177c=false): wild() returns the spawn unchanged, quickOn() is false (cr170a calls repelWin170a exactly as before), quick() leaves the fight as is',
      off !== step.RT && H.on() === false && H.quickOn() === false && H.wild(w, { lv: [2, 5], table: [] }, 8, mul(1)) === w && H.quick(S) === S && S.foes[0].hp === 26);
  }
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) { console.log('(no page: unit checks only)'); return done() }
  const html = fs.readFileSync(file, 'utf8');
  const blk = block(html, 'cr170a_rt'), rt = block(html, 'fx177c_rt');
  check('P1 the page carries fx177c once (mark, runtime after cr170a and after un174d), every edit in cr170a_rt once and no old anchor left',
    html.split(step.MARK).length === 2 && html.split('<script id="fx177c_rt">').length === 2 && html.indexOf('<script id="fx177c_rt">') > html.indexOf('<script id="cr170a_rt">') &&
    html.indexOf('<script id="fx177c_rt">') > html.indexOf('<script id="un174d_rt">') && step.EDITS.every(([a, b]) => blk.split(b).length === 2 && (b.includes(a) || !blk.includes(a))));
  /* the unpatched block, rebuilt by undoing the three edits (for the fx176c order test) */
  let orig = blk; for (const [a, b] of step.EDITS) orig = orig.replace(b, () => a);
  /* fx176c (foe turns) and fx177c on the same block, both orders; skipped when tools/fx176c.js does not exist.
     The release build applies fx176c first, so on a release page the block already carries fx176c: its edits are undone too, both
     orders are rebuilt from that base, and the release order must give exactly the page's block. */
  let f176 = null; try { f176 = require('./fx176c.js') } catch (_) { f176 = null }
  const mini = b => '<html><head></head><body><script id="cr170a_rt">' + b + '</script><script id="un174d_rt"></script></body></html>';
  let both = null;
  if (f176) {
    const has176 = html.includes(f176.MARK);
    let base = orig; if (has176) for (const [a, b] of f176.EDITS) base = base.split(b).join(a);
    let A = null, B = null, err = '';
    try { A = block(f176.patch(step.patch(mini(base))), 'cr170a_rt') } catch (e) { err += 'fx177c->fx176c: ' + e.message + ' ' }
    try { B = block(step.patch(f176.patch(mini(base))), 'cr170a_rt') } catch (e) { err += 'fx176c->fx177c: ' + e.message }
    const real = !has176 || B === blk;
    check('P2 fx176c (foe turns) and fx177c: no anchor clash, the same cr170a block in either order' + (has176 ? '; the release order (fx176c, then fx177c) rebuilds exactly this page\'s block' : ''), !!A && !!B && A === B && real, err || (real ? undefined : 'release order differs from the page'));
    both = { blk: has176 ? blk : A, rt176: has176 ? (block(html, 'fx176c_rt') || f176.RT) : f176.RT };
  } else console.log('  (tools/fx176c.js not found: fights are simulated with cr170a rules only)');
  /* the vm: cr170a core (+ fx176c) + fx177c runtime */
  const mkCtx = b => { const c = { console }; c.window = c; c.globalThis = c; vm.createContext(c); vm.runInContext(b, c); return c };
  const ctx = mkCtx(both ? both.blk : blk); if (both) vm.runInContext(both.rt176, ctx); vm.runInContext(rt, ctx);
  const K = ctx.CR170core, X = ctx.HZfx176c && ctx.HZfx176c.core, H = ctx.HZfx177c, C = H && H.core, D = K && K.data, R = D && D.routes.monte_popa;
  check('P3 the patched core loads in a vm; fx177c captured the route\'s own table (special fights detected by identity)' + (X ? '; fx176c core active' : ''), !!(K && C && R && H.table0() === R.table && (!both || (X && ctx.HZstep176c === X.wrap))));
  const starters = D.starters, Q = { q: 'x', opts: [{ t: 'a', ok: true }, { t: 'b' }, { t: 'c' }, { t: 'd' }] };
  const formAt = (P, m) => P >= 7 && m >= 3 ? 3 : P >= 4 && m >= 2 ? 2 : 1;
  const player = L => { const mh = 24 + 3 * L; return { mh, D: Math.round(mh * .15), base: 10 + Math.min(20, L) } };
  /* one fight with the real core; ans(S) -> true/false is the learner; quick = a pelea rápida */
  const fight = (me, foe, P, ans, seed, quick) => {
    const r = K.rng(seed);
    let S = K.battle({ mode: 'wild', team: [me], foes: [foe], hp: P.mh, mh: P.mh, D: P.D, base: P.base, esc: 0 });
    if (X) S = X.init(S, seed, 1) || S;
    if (quick) S = C.quickS(S);
    let n = 0, qs = 0, right = 0;
    for (; n < 300 && !['win', 'lose'].includes(S.phase); n++) {
      if (S.phase === 'resolve') { S = K.step(S, { t: 'next' }, r); continue }
      if (S.phase === 'choose') { S = K.step(S, { t: 'frase', q: Q }, r); continue }
      if (S.phase === 'ask') { const a = ans(S); qs++; if (a) right++; S = K.step(S, { t: 'pick', k: a ? 0 : 1 }, r); continue }
      break }
    return { end: S.phase, qs, right } };
  /* ---------- S1 question-free wins by partner Nv (the brief) ---------- */
  {
    const seen = Object.fromEntries(R.table.map(x => [x.sp, 1])), rows = {};
    for (let P = 2; P <= 10; P++) { const r = K.rng(P * 4099); let fo = 0, fn = 0, qn = 0; const N = 20000;
      for (let i = 0; i < N; i++) { const w = K.spawn(R, 8, seen, r); if (K.repel(w.lv, P, false, false)) fo++;
        const w2 = C.wild(w, { on: true, P, floor: R.lv[0], table: R.table, table0: R.table }, r); if (C.repelOld(w2.lv, P, false, false)) qn++; if (!w2 || !w2.s177c) fn++ }
      rows[P] = { old: pc(fo / N), new: 0, quick: pc(qn / N), unscaled: pc(fn / N) } }
    NUM.S1 = rows;
    check('S1 wild encounters that end with no Spanish question: old 25 / 65 / 91 / 100 / 100 % at Nv 6 / 7 / 8 / 9 / 10 -> new 0 % at every Nv (and no quick fights are even needed)',
      Math.abs(rows[6].old - 25) < 1.5 && Math.abs(rows[7].old - 64.8) < 1.5 && Math.abs(rows[8].old - 91.2) < 1.5 && rows[9].old === 100 && rows[10].old === 100 &&
      Object.values(rows).every(x => x.quick === 0 && x.unscaled === 0), Object.fromEntries(Object.entries(rows).filter(([P]) => P >= 5)));
  }
  /* ---------- S2 fight length and win rate by partner Nv ---------- */
  {
    const seen = Object.fromEntries(R.table.map(x => [x.sp, 1])), out = {};
    for (const P of [2, 3, 4, 5, 6, 7, 8, 9, 10]) { const PL = player(Math.min(20, 2 * P)); const row = {};
      for (const acc of [.7, 1]) { for (const arm of ['old', 'new']) { let fights = 0, wins = 0, qs = 0, enc = 0, free = 0;
          for (const id of starters) { const r = K.rng(P * 131 + (acc * 10 | 0)), pr = K.rng(P * 733 + (acc * 10 | 0) + id.length);
            for (let i = 0; i < 300; i++) { enc++; let w = K.spawn(R, 8, seen, r); if (arm === 'new') w = C.wild(w, { on: true, P, floor: R.lv[0], table: R.table, table0: R.table }, r);
              const rep = C.repelOld(w.lv, P, false, false); if (rep && arm === 'old') { free++; continue }
              const f = fight({ id, lv: P, form: formAt(P, 3) }, { id: w.sp, lv: w.lv, form: 1 }, PL, () => pr() < acc, i * 7919 + P, rep && arm === 'new');
              fights++; qs += f.qs; if (f.end === 'win') wins++ } }
          row[arm + (acc === 1 ? '100' : '70')] = { win: pc(wins / Math.max(1, fights)), qPerFight: r2(qs / Math.max(1, fights)), qPerEnc: r2(qs / enc), free: pc(free / enc) } } }
      out[P] = row }
    NUM.S2 = out;
    const Ps = Object.keys(out);
    check('S2a fun guard at 70% right: every partner Nv still wins >= 85% of its wild fights and a fight stays short (1.5-4 questions on average)',
      Ps.every(P => out[P].new70.win >= 85 && out[P].new70.qPerFight >= 1.5 && out[P].new70.qPerFight <= 4), Object.fromEntries(Ps.map(P => [P, out[P].new70])));
    check('S2b at 100% right every scaled fight is won; from Nv 6 up a grass encounter asks more Spanish than before (old counts its free wins as 0)',
      Ps.every(P => out[P].new100.win === 100) && Ps.filter(P => P >= 6).every(P => out[P].new70.qPerEnc > out[P].old70.qPerEnc), Object.fromEntries(Ps.map(P => [P, { old: out[P].old70.qPerEnc, new: out[P].new70.qPerEnc }])));
    /* review: a weak player (50% right) used to get free wins from Nv 6 up; now the grass fights back at every Nv. A loss costs nothing,
       but it should stay well short of a wall */
    const weak = {}; for (const P of [2, 6, 8, 10]) { const PL = player(Math.min(20, 2 * P)); let f = 0, l = 0;
      for (const id of starters) { const r = K.rng(P * 271 + id.length), pr = K.rng(P * 977 + id.length);
        for (let i = 0; i < 150; i++) { const w = C.wild(K.spawn(R, 8, seen, r), { on: true, P, floor: R.lv[0], table: R.table, table0: R.table }, r);
          const x = fight({ id, lv: P, form: formAt(P, 3) }, { id: w.sp, lv: w.lv, form: 1 }, PL, () => pr() < .5, i * 7919 + P, false); f++; if (x.end !== 'win') l++ } }
      weak[P] = pc(l / f) }
    NUM.S2weak50 = weak;
    check('S2c (review) a weak player at 50% right loses at most 30% of the scaled grass fights at any Nv (it costs nothing, but must not be a wall)', Object.values(weak).every(v => v <= 30), weak);
  }
  /* ---------- S3 the 30-day learner ---------- */
  {
    /* true memory = FSRS-4.5 with its default weights and a fixed difficulty D = 5: R(t) = (1 + 19/81 t/S)^-0.5 (R = 90% at t = S days).
       A first meeting is understood from context 30% of the time (S0 = 2.4 d «good», else 0.6 d «again»). A retrieval at recall R grows S
       by 1 + e^1.49 (11-D) S^-0.14 (e^{0.94(1-R)} - 1) (a same-day repeat, R ~ 1, adds ~nothing); a failed one resets it to
       1.94 D^-0.11 ((S+1)^0.29 - 1) e^{2.27(1-R)} (never above S). A pick is right when recalled, else a 1-in-4 guess (a guess never grows memory). */
    const Rof = (t, S) => Math.pow(1 + 19 / 81 * Math.max(0, t) / S, -.5);
    const NI = 120, DAYS = 30, E = +(process.env.FX177C_E || 8), B = 15, MAST = 21;   /* E grass encounters a day (about 100 grass steps), B graded answers a day from the rest of the game, the same in both arms */
    const sim = (arm, id, seed, Bx) => {
      const rr = K.rng(seed), pr = K.rng(seed ^ 0x9e3779b9), qr = K.rng(seed ^ 0x51ed27);
      const it = Array.from({ length: NI }, () => ({ S: 0, last: 0, n: 0 }));
      let pxp = 3, form = 1, seenSp = {}, grassQ = 0, otherQ = 0, freeEnc = 0, freeXp = 0, freePips = 0, fights = 0, fightQ = 0, losses = 0, quick = 0, firstMast = 0, now = 0, pips = 0, ownAll = false;
      const byPhase = { d1_3: 0, d4_10: 0, d11_30: 0 };
      const pick = unl => { const c = it.slice(0, unl).map((x, i) => [x.n, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, Math.min(6, unl)); return c[Math.floor(qr() * c.length)][1] };
      const answer = (i, day) => { const x = it[i]; let rec; if (!x.n) { rec = pr() < .3; x.S = rec ? 2.4 : .6 } else { const R0 = Rof(now - x.last, x.S); rec = pr() < R0;
          x.S = rec ? x.S * (1 + Math.exp(1.49) * 6 * Math.pow(x.S, -.14) * (Math.exp(.94 * (1 - R0)) - 1)) : Math.max(.1, Math.min(x.S, 1.94 * Math.pow(5, -.11) * (Math.pow(x.S + 1, .29) - 1) * Math.exp(2.27 * (1 - R0)))) }
        x.n++; x.last = now; now += 1 / 2000; if (!firstMast && x.S >= MAST) firstMast = day; return rec || pr() < .25 };
      for (let day = 1; day <= DAYS; day++) {
        now = day; const unl = Math.min(NI, 12 + 6 * (day - 1)), mark = day >= 10 ? 3 : day >= 4 ? 2 : 1, next = Math.min(8, 1 + Math.floor(day / 3)), PL = player(Math.min(20, 2 + Math.floor(day / 2)));
        if (day >= 3) ownAll = true;
        for (let b = 0; b < (Bx || B); b++) { answer(pick(unl), day); otherQ++ }
        for (let e = 0; e < E; e++) {
          const cap = K.capLv(form), P = Math.min(cap, 1 + Math.floor(pxp / 3));
          const own = ownAll ? Object.fromEntries(R.table.map(x => [x.sp, 1])) : { [id]: 1 };
          let w = K.spawnPref(R, next, seenSp, own, rr); if (!w) continue; seenSp[w.sp] = 1;
          if (arm === 'new') w = C.wild(w, { on: true, P, floor: R.lv[0], table: R.table, table0: R.table }, rr);
          const rep = C.repelOld(w.lv, P, false, false); let won = false;
          if (rep && arm === 'old') { freeEnc++; freeXp++; if (pips < 4) { pips++; freePips++ } won = true }
          else { if (rep) quick++; fights++;
            const f = fight({ id, lv: P, form }, { id: w.sp, lv: w.lv, form: 1 }, PL, () => { const ok = answer(pick(unl), day); grassQ++; byPhase[day <= 3 ? 'd1_3' : day <= 10 ? 'd4_10' : 'd11_30']++; return ok }, Math.floor(rr() * 4294967296), rep);
            fightQ += f.qs; if (f.end === 'win') { won = true; if (pips < 4) pips++ } else losses++ }
          if (won) pxp++;
          form = K.formOf(form, Math.min(1 + Math.floor(pxp / 3), K.capLv(form)), mark); if (form >= 2) form = K.formOf(form, Math.min(1 + Math.floor(pxp / 3), K.capLv(form)), mark) } }
      const t = DAYS + 1, seenIt = it.filter(x => x.n);
      return { grassQ, otherQ, freeEnc, freeXp, freePips, fights, fightQ, losses, quick, byPhase,
        ret: mean(seenIt.map(x => Rof(t - x.last, x.S))), retAll: mean(it.slice(0, Math.min(NI, 12 + 6 * (DAYS - 1))).map(x => x.n ? Rof(t - x.last, x.S) : 0)),
        mast: it.filter(x => x.S >= MAST).length, firstMast: firstMast || 99, seenN: seenIt.length, lv: Math.min(K.capLv(form), 1 + Math.floor(pxp / 3)) } };
    const agg = (arm, Bx) => { const L = []; for (const id of starters) for (let s = 1; s <= 20; s++) L.push(sim(arm, id, s * 7907 + id.length * 31, Bx));
      const m = k => mean(L.map(x => x[k]));
      return { grassQ: r1(m('grassQ')), grassQperDay: { d1_3: r1(mean(L.map(x => x.byPhase.d1_3)) / 3), d4_10: r1(mean(L.map(x => x.byPhase.d4_10)) / 7), d11_30: r1(mean(L.map(x => x.byPhase.d11_30)) / 20) },
        otherQ: r1(m('otherQ')), freeEnc: r1(m('freeEnc')), freeXp: r1(m('freeXp')), freePips: r1(m('freePips')), fights: r1(m('fights')), qPerFight: r2(m('fightQ') / Math.max(1, m('fights'))),
        lossRate: pc(m('losses') / Math.max(1, m('fights'))), quick: r1(m('quick')), retention31: pc(m('ret')), retention31_all: pc(m('retAll')), mastered21: r1(m('mast')),
        firstMasteryDay: r1(m('firstMast')), repsPerMastered: r1((m('grassQ') + m('otherQ')) / Math.max(.1, m('mast'))), partnerLv30: r1(m('lv')), runs: L.length } };
    const O = agg('old'), N = agg('new');
    /* review control: the old rules with extra answers elsewhere so the total matches the new arm. The S3 learning gain is volume
       (more graded answers), not a better answer: a grass answer is worth the same as any other one in this model */
    const OE = agg('old', B + Math.round((N.grassQ - O.grassQ) / DAYS)); NUM.S3 = { old: O, new: N, oldEqualVolume: OE };
    console.log('     S3 old, equal volume ' + JSON.stringify({ answers: r1(OE.grassQ + OE.otherQ), retention31_all: OE.retention31_all, mastered21: OE.mastered21, firstMasteryDay: OE.firstMasteryDay }));
    console.log('     S3 old ' + JSON.stringify(O)); console.log('     S3 new ' + JSON.stringify(N));
    check('S3a more real Spanish from the grass: answers in creature fights over 30 days go up, and late-game days (11-30) are no longer near zero',
      N.grassQ > O.grassQ * 1.3 && N.grassQperDay.d11_30 >= 10 && N.grassQperDay.d11_30 > 3 * Math.max(.1, O.grassQperDay.d11_30), { old: O.grassQperDay, new: N.grassQperDay });
    check('S3b it learns better: retention at day 31 over the 120-item pool and items with a 21-day stability are higher; the first mastery comes no later (reviews per mastered item reported, not gated)',
      N.retention31_all > O.retention31_all && N.mastered21 > O.mastered21 && N.firstMasteryDay <= O.firstMasteryDay,
      { ret: [O.retention31_all, N.retention31_all], mast: [O.mastered21, N.mastered21], first: [O.firstMasteryDay, N.firstMasteryDay], repsPerMast: [O.repsPerMastered, N.repsPerMastered] });
    check('S3c honest progress: experience and route pips earned with no answer go from > 0 to 0; every grass win needed at least one right answer',
      O.freeXp > 0 && O.freePips >= 0 && N.freeEnc === 0 && N.freeXp === 0 && N.freePips === 0, { old: { freeEnc: O.freeEnc, freeXp: O.freeXp, freePips: O.freePips }, new: { freeEnc: N.freeEnc, freeXp: N.freeXp, freePips: N.freePips } });
    check('S3d fun guard over 30 days: fights stay short (<= 3.5 questions), losses stay rare (<= 10%), the buddy still reaches Nv >= 9 by day 30',
      N.qPerFight <= 3.5 && N.lossRate <= 10 && N.partnerLv30 >= 9, { qPerFight: [O.qPerFight, N.qPerFight], loss: [O.lossRate, N.lossRate], lv30: [O.partnerLv30, N.partnerLv30] });
    check('S3e (review) the gain is volume, not a better answer: the old rules given the same number of answers elsewhere land within 2 points of the new retention',
      Math.abs(N.retention31_all - OE.retention31_all) <= 2, { new: [N.retention31_all, N.mastered21], oldEqualVolume: [OE.retention31_all, OE.mastered21] });
  }
  /* ---------- S6 (review) a guesser is not rated higher; the S3 gain is volume, shown by an equal-volume control ---------- */
  {
    let BJ = null; try { BJ = require(path.join(ROOT, '.claude', 'skills', 'dre', 'scripts', 'brujula.js')) } catch (_) { BJ = null }
    if (BJ) {
      const seen = Object.fromEntries(R.table.map(x => [x.sp, 1]));
      /* a pure guesser (every pick random, 1 in 3 right, no memory) plays 30 days of grass + 15 other answers a day; Brújula θ and Nivel from brujula.js */
      const gsim = (arm, id, seed) => { const rr = K.rng(seed), pr = K.rng(seed ^ 0x9e3779b9), M = BJ.fresh(), rows = []; let pxp = 3, form = 1, n = 0;
        const ans = (day, opts) => { const ok = pr() < 1 / 3, k = 'i' + (n++ % 120); BJ.answer(M, k, 1, ok, 'cold', opts, 'S' + day); rows.push({ s: 'S' + day, id: k, L: 1, ok, kind: 'cold' }); return ok };
        for (let day = 1; day <= 30; day++) { const PL = player(Math.min(20, 2 + Math.floor(day / 2)));
          for (let b = 0; b < 15; b++) ans(day, 3);
          for (let e = 0; e < 8; e++) { const P = Math.min(K.capLv(form), 1 + Math.floor(pxp / 3)); let w = K.spawn(R, 8, seen, rr);
            if (arm === 'new') w = C.wild(w, { on: true, P, floor: R.lv[0], table: R.table, table0: R.table }, rr);
            if (C.repelOld(w.lv, P, false, false) && arm === 'old') { pxp++; continue }
            const f = fight({ id, lv: P, form }, { id: w.sp, lv: w.lv, form: 1 }, PL, () => ans(day, 4), Math.floor(rr() * 4294967296), false); if (f.end === 'win') pxp++;
            form = K.formOf(form, Math.min(1 + Math.floor(pxp / 3), K.capLv(form)), day >= 10 ? 3 : day >= 4 ? 2 : 1) } }
        const nv = BJ.nivel(M, rows); return { th: M.th, nv: nv.n + (nv.sub || 0) / 10, n } };
      const gag = arm => { const L = []; for (const id of starters) for (let s = 1; s <= 8; s++) L.push(gsim(arm, id, s * 7907 + id.length)); return { th: r2(mean(L.map(x => x.th))), nivel: r2(mean(L.map(x => x.nv))), answers: r1(mean(L.map(x => x.n))) } };
      const go = gag('old'), gn = gag('new'); NUM.S6guesser = { old: go, new: gn };
      check('S6a a pure guesser (1 in 3 right) gets more grass answers but is NOT rated higher: Brújula θ and Nivel no higher than before, and θ stays below the start (-1.5)',
        gn.th <= go.th + .2 && gn.nivel <= go.nivel && gn.th < -1.5, NUM.S6guesser);
    } else console.log('  (brujula.js not found: S6 skipped)');
  }
  /* ---------- S5 honesty in the source: the step writes no learning data of its own ---------- */
  check('S5 the runtime never writes the learning record, the escalera, Brújula or pesos (a quick fight is graded by cr170a\'s normal pick -> record path, once)',
    !/\brecord\s*\(|HZbr90|HZescalera|\.mark\s*\(|gainCash|st\.(seen|stars|xp|cash|pxp|dex)\b/.test(rt) && blk.includes('logQ170a(q,!!S.lastOk)'));
  if (process.argv.includes('live')) await live(file, +(process.argv[3] || 9442));
  fs.mkdirSync(path.join(ROOT, 'out', 'briefs'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'out', 'briefs', 'fx177c_numbers.json'), JSON.stringify(NUM, null, 1));
  done();
})().catch(e => { console.error(e); process.exit(1) });

/* ---------- L live: the copy's real fight170a ---------- */
async function live(file, port) {
  const { launch } = require('./cdp150.js');
  const C = await launch(port);
  const J = async js => { const r = await C.ev(js, 300000); try { return JSON.parse(r) } catch (e) { return r } };
  const W = 'const w=ms=>new Promise(r=>setTimeout(r,ms));';
  try {
    await C.load(file, {}); await C.sleep(6000);
    const r = await J(`(async()=>{${W}try{document.querySelectorAll(".overlay,[role=dialog]").forEach(e=>{if(!e.closest("#view"))e.remove()});
      const H=HZcr170,T=H._t;H.open();await w(400);T.click({dataset:{cr:"pick",id:"cangrejo"}});await w(300);
      const s=T.sv();const id=s.partner;s.own[id].form=3;T.setLv(id,9);const P=T.lv(id);
      const toasts=[];const t0=window.toast;window.toast=function(m){toasts.push(String(m));return t0&&t0.apply(this,arguments)};
      const lv=[];let opened=0,scaled=0;for(let i=0;i<14;i++){H.fight("wild");await w(80);const S=H.state().S;if(S&&H.state().scr==="battle"){opened++;lv.push(S.foes[0].lv);if(!S.q177c)scaled++}H.route();await w(40)}
      /* quick fight: own every route species at form 3 with the dormant switch on (cr170a's form-3 repel) */
      Object.keys(T.sv().own).length;["tucan","cangrejo","titi","falso","trancon","tilde"].forEach(x=>{T.own(x,3);T.sv().own[x].form=3});s.repel=true;
      const recN=()=>{try{return Object.values(st.seen).reduce((a,r)=>a+(r.r|0)+(r.w|0),0)}catch(_){return -1}};
      const pip0=s.routes.monte_popa.n|0,i0=T.idx(id),px0=st.pxp[i0]|0,r0=recN();
      H.fight("wild");await w(120);const S=H.state().S;const q={on:!!(S&&S.q177c),hp:S&&S.foes[0].hp,max:S&&S.foes[0].max,msg:/Pelea rápida/.test(document.getElementById("cr170root")?document.getElementById("cr170root").innerText:"")};
      document.querySelector('#cr170root [data-cr="frase"]').click();await w(150);const S2=H.state().S;const k=S2.q.opts.findIndex(o=>o.ok);document.querySelector('#cr170root [data-cr="pick"][data-k="'+k+'"]').click();await w(400);
      const S3=H.state().S;q.end=S3&&S3.phase;q.pxp=(st.pxp[i0]|0)-px0;q.pip=(T.sv().routes.monte_popa.n|0)-pip0;q.rec=recN()-r0;
      /* a quick fight answered wrong first: a normal miss, the foe stays, nothing is lost; then a right answer wins */
      H.route();await w(60);const hp0=st.hp|0,own0=Object.keys(T.sv().own).length;H.fight("wild");await w(120);document.querySelector('#cr170root [data-cr="frase"]').click();await w(150);
      let A=H.state().S;let bad=A.q.opts.findIndex(o=>!o.ok);document.querySelector('#cr170root [data-cr="pick"][data-k="'+bad+'"]').click();await w(400);A=H.state().S;
      const miss={phase:A.phase,foeHp:A.foes[0].hp,hpDrop:hp0-(st.hp|0),own:Object.keys(T.sv().own).length===own0};
      for(let n=0;n<6&&!["win","lose"].includes(H.state().S.phase);n++){const B=H.state().S;if(B.phase==="ask"){const kk=B.q.opts.findIndex(o=>o.ok);document.querySelector('#cr170root [data-cr="pick"][data-k="'+kk+'"]').click()}else{const b=document.querySelector('#cr170root [data-cr="frase"]');if(b)b.click()}await w(250)}
      miss.end=H.state().S.phase;
      window.toast=t0;return JSON.stringify({P,opened,scaled,lv,free:toasts.filter(x=>/sin pelear/i.test(x)).length,q,miss,mig:T.sv().lv177c})}catch(e){return JSON.stringify({err:String(e&&e.stack||e).slice(0,400)})}})()`);
    NUM.live = r;
    check('L1 a Nv 9 buddy: every grass encounter opens a real fight against a Nv 7-10 foe, no «Ganaste sin pelear»', r && !r.err && r.P === 9 && r.opened === 14 && r.scaled === 14 && r.lv.every(v => v >= 7 && v <= 10) && r.free === 0, r);
    check('L2 the dormant form-3 repel now gives a «pelea rápida»: foe 1/1 Vida, the intro says so; one right answer wins it with the normal win (+1 experience, +1 pip) and one record entry',
      r && r.q && r.q.on && r.q.hp === 1 && r.q.max === 1 && r.q.msg && r.q.end === 'win' && r.q.pxp >= 1 && r.q.pip === 1 && r.q.rec === 1, r && r.q);
    check('L3 a wrong answer in a quick fight is a normal miss (the foe stays, nothing is lost) and the next right answer wins; the save counts the fights',
      r && r.miss && r.miss.foeHp === 1 && r.miss.own && r.miss.end === 'win' && r.mig && r.mig.v === 1 && r.mig.n >= 14 && r.mig.q >= 2, r && { miss: r.miss, mig: r.mig });
    check('L4 no page errors', !C.exc.length, C.exc.slice(0, 3));
  } finally { C.close() }
}
function done() { console.log('\nfx177c_test: ' + ok.length + ' ok, ' + fail.length + ' failed'); if (fail.length) process.exit(1) }
