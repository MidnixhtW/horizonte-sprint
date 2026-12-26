/* fx176c_test (Dre S9 fix #3: the foe acts, odds and tinto are honest, evolution changes shape).
   U  unit, no browser: step hygiene (applies once, every anchor once, refuses a second run); then the PATCHED page's cr170a block and the
      fx176c runtime run together in a vm: the foe acts every round, a Nivel-1 player at ~70% right wins most early route fights (Monte
      Carlo per starter), a perfect player wins every route fight, the odds never pass 95% and the shown % is the rolled p, the tinto adds
      its shown gain (0 at the cap), the knockout only ends the fight.
   L  live (headless Edge, fresh profile, 1280x800): telegraph on the foe card, the hit lands and Vida drops, the knockout keeps pesos /
      creatures / learning, odds text (never 100, never «seguro», = Math.round(p*100)), the tinto moves the odds by its shown gain and is off
      at the cap, the evolution overlay (before → after, crest, the new move, the cap), no page errors. Screenshots: out/s176/c_*.png.
   Usage: node tools/fx176c_test.js <page.html patched with fx176c> [port]   (port default 9422) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 900) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const ROOT = path.join(__dirname, '..');
const step = require('./fx176c.js');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'creatures170.json'), 'utf8'));
const block = (html, id) => { const a = html.indexOf('<script id="' + id + '">'); if (a < 0) return null; const b = html.indexOf('>', a) + 1; return html.slice(b, html.indexOf('</script>', b)) };
(async () => {
  /* ---------- U0 hygiene ---------- */
  check('U0 patch needs cr170a + cr170b + un174d, rewrites every anchor exactly once, refuses a second run and a missing anchor; runtime parses, no Math.random / network', (() => {
    try { step.patch('<html><head></head><body></body></html>'); return 'no prereq check' } catch (e) { if (!/run after/.test(e.message)) return e.message }
    const page = '<html><head></head><body><script id="cr170a_rt">SURE170b\n' + step.EDITS.map(e => e[0]).join('\n') + '</script><script id="un174d_rt"></script></body></html>';
    const p = step.patch(page); if (p.split(step.MARK).length !== 2 || step.EDITS.some(([a, b]) => p.split(b).length !== 2) || !p.includes('<script id="fx176c_rt">') || !p.includes('<style id="fx176c">')) return 'bad patch';
    try { step.patch(p); return 'twice' } catch (e) { if (!/already/.test(e.message)) return e.message }
    try { step.patch(page.replace(step.EDITS[3][0], '')); return 'missing anchor passed' } catch (e) { if (!/matched 0x/.test(e.message)) return e.message }
    try { new Function(step.RT) } catch (e) { return 'parse ' + e.message }
    /* no device voice, no mic, no text input, no gold outside the one primary button, no «Lo frenaste» (gender agreement with feminine names) */
    if (/speechSynthesis|SpeechRecognition|getUserMedia|<input|<textarea|contenteditable/i.test(step.RT + step.CSS)) return 'voice / mic / text input';
    if (/--un-gold|--gold|\bgold\b/.test(step.RT.replace(/\/\*[\s\S]*?\*\//g, '') + step.CSS.replace(/\/\*[\s\S]*?\*\//g, ''))) return 'gold outside the primary button';
    if (/Lo frenaste:/.test(step.RT) || !/Frenaste el golpe/.test(step.RT)) return 'carga break line';
    if (/!\s*</.test(step.RT.replace(/!==?|!!|![a-zA-Z(.]/g, ''))) return 'exclamation in system text';
    return !/Math\.random|\bfetch\s*\(|XMLHttpRequest|setInterval\(/.test(step.RT) })() === true);
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) { console.log('(no page: unit hygiene only)'); return done() }
  const html = fs.readFileSync(file, 'utf8');
  check('P1 the page carries fx176c once (mark, style, runtime after un174d) and no cr170b «sure» band', html.split(step.MARK).length === 2 && html.split('<script id="fx176c_rt">').length === 2 && html.indexOf('<script id="fx176c_rt">') > html.indexOf('<script id="un174d_rt">') && !html.includes('p>=SURE170b?1:') && !html.includes('A sure thing'));
  /* ---------- the patched core in a vm ---------- */
  const ctx = { console }; ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
  vm.runInContext(block(html, 'cr170a_rt'), ctx); vm.runInContext(block(html, 'fx176c_rt'), ctx);
  const K = ctx.CR170core, X = ctx.HZfx176c && ctx.HZfx176c.core;
  check('U1 the patched cr170a core and the fx176c core load without a page; cr170step runs through the hook', !!(K && X && K.step && X.wrap && ctx.HZstep176c === X.wrap));
  const Q = { q: 'x', opts: [{ t: 'a', ok: true }, { t: 'b' }, { t: 'c' }, { t: 'd' }] };
  /* one fight: acc = chance to answer right (seeded), mh/D/base = a Nivel-1 player */
  const NIV1 = { mh: 30, D: 5, base: 11 };
  const fightSim = (me, foes, acc, seed, o = {}) => { const P = Object.assign({}, NIV1, o); const r = K.rng(seed), pr = K.rng(seed ^ 0x55aa);
    let S = K.battle({ mode: o.mode || 'wild', team: [me], foes, hp: P.hp || P.mh, mh: P.mh, D: P.D, base: P.base, esc: 0 }); S = X.init(S, seed, 1);
    let rounds = 0, acted = 0, hpDropRight = 0, n = 0, kinds = {}, broke = 0, minHp = S.hp;
    for (; n < 200 && !['win', 'lose'].includes(S.phase); n++) {
      if (S.phase === 'resolve' && S.nextFoe != null) { S = K.step(S, { t: 'next' }, r); continue }
      if (S.phase === 'resolve') S = K.step(S, { t: 'next' }, r);
      if (S.phase === 'choose') { S = K.step(S, { t: 'frase', q: Q }, r); continue }
      if (S.phase === 'ask') { const right = pr() < acc, hp0 = S.hp, F0 = S.foes[S.f], k0 = S.i176c.k; kinds[k0] = (kinds[k0] | 0) + 1;
        S = K.step(S, { t: 'pick', k: right ? 0 : 1 }, r); const F = S.foes[S.f];
        if (F && F.hp > 0 && S.phase !== 'win' && (S.phase !== 'lose' || S.ev.some(e => e.t === 'foe176c'))) { rounds++; if (S.ev.some(e => e.t === 'foe176c' || e.t === 'foetruco')) acted++ }
        minHp = Math.min(minHp, S.hp); if (right && S.hp < hp0) hpDropRight++; if (S.ev.some(e => e.t === 'foe176c' && e.broke)) broke++ } }
    return { end: S.phase, hp: S.hp, minHp, rounds, acted, hpDropRight, kinds, broke, S } };
  const R = D.routes.monte_popa, starters = D.starters;
  /* U2: early route fights at Nivel 1 (next step 1, nothing seen yet: the first creatures the route offers) and the whole route table */
  const rate = (acc, early, N) => { const out = {}; for (const id of starters) { let win = 0, hpEnd = 0, low = 0;
      for (let i = 0; i < N; i++) { const own = { [id]: {} }; const w = early ? K.spawnPref(R, 1, {}, own, K.rng(i * 7 + 3)) : (() => { const t = R.table, rr = K.rng(i * 13 + 5); const tot = t.reduce((a, x) => a + x.w, 0); let x = rr() * tot, row = t[t.length - 1]; for (const z of t) { if ((x -= z.w) < 0) { row = z; break } } return { sp: row.sp, lv: row.lv[0] + Math.floor(rr() * (row.lv[1] - row.lv[0] + 1)) } })();
        const f = fightSim({ id, lv: 2 }, [{ id: w.sp, lv: w.lv }], acc, i * 101 + 17); if (f.end === 'win') win++; hpEnd += f.hp; low += f.minHp }
      out[id] = { win: Math.round(win / N * 100), hpEnd: Math.round(hpEnd / N), low: Math.round(low / N) } } return out };
  const e70 = rate(.7, true, 400), t70 = rate(.7, false, 400), t100 = rate(1, false, 300), e50 = rate(.5, true, 300);
  check('U2 a Nivel-1 player (Vida 30, starter Nv 2) answering 70% right wins most early route fights (>= 80% per starter) and most of the whole route table (>= 70%)',
    starters.every(id => e70[id].win >= 80 && t70[id].win >= 70), { early70: e70, table70: t70, early50: e50 });
  check('U3 a player who answers everything right wins every route fight and still loses Vida during it (the foe hits back); after the win the scratches heal (Vida back to 30)', starters.every(id => t100[id].win === 100 && t100[id].low < 30 && t100[id].hpEnd === 30), t100);
  /* U3b trainers: El Pelao (fight 5) and Seño Yolanda's Reto, with the starter at the level a player usually has there */
  { const tr = (key, lv, mh, acc, N) => { const T = D.trainers[key]; const out = {}; for (const id of starters) { let win = 0, low = 0;
        for (let i = 0; i < N; i++) { const f = fightSim({ id, lv }, T.team.map(x => ({ id: x[0], lv: x[1], form: x[2] || 1 })), acc, i * 31 + 7, { mode: 'trainer', mh, D: Math.round(mh * .15) }); if (f.end === 'win') win++; low += f.minHp }
        out[id] = { win: Math.round(win / N * 100), low: Math.round(low / N) } } return out };
    const p100 = tr('rival1', 3, 30, 1, 100), y100 = tr('yolanda', 4, 33, 1, 100), p70 = tr('rival1', 3, 30, .7, 300), y70 = tr('yolanda', 4, 33, .7, 300), y85 = tr('yolanda', 5, 33, .85, 300);
    check('U3b a perfect player always beats El Pelao (starter Nv 3) and Seño Yolanda (Nv 4); at 70% El Pelao is won most of the time (>= 60%) and the Reto stays a real boss',
      starters.every(id => p100[id].win === 100 && y100[id].win === 100 && p70[id].win >= 60), { pelao100: p100, yolanda100: y100, pelao70: p70, yolanda70: y70, yolanda85nv5: y85 }) }
  /* U4 the foe acts after every answer it survives, and the telegraph is the move it makes */
  { let rounds = 0, acted = 0, drop = 0, kinds = {}, broke = 0, match = 0, tot = 0;
    for (let i = 0; i < 120; i++) { const f = fightSim({ id: starters[i % 3], lv: 2 }, [{ id: 'cangrejo', lv: 3 }], .7, 900 + i); rounds += f.rounds; acted += f.acted; drop += f.hpDropRight; broke += f.broke; for (const k in f.kinds) kinds[k] = (kinds[k] | 0) + f.kinds[k] }
    /* telegraph = action: run turns by hand and compare the shown move with the event */
    for (let i = 0; i < 60; i++) { let S = X.init(K.battle({ mode: 'wild', team: [{ id: 'tucan', lv: 2 }], foes: [{ id: 'titi', lv: 4 }], hp: 30, mh: 30, D: 5, base: 3 }), 77 + i, 1); const r = K.rng(i + 1);
      for (let n = 0; n < 6 && S.phase !== 'lose' && S.phase !== 'win'; n++) { if (S.phase === 'resolve') S = K.step(S, { t: 'next' }, r); S = K.step(S, { t: 'frase', q: Q }, r); const k = S.i176c.k, nn = S.i176c.n, right = (i + n) % 3 !== 0;
        S = K.step(S, { t: 'pick', k: right ? 0 : 1 }, r); if (S.phase === 'win') break; tot++; const e = S.ev.find(x => x.t === 'foe176c'), tr = S.ev.some(x => x.t === 'foetruco');
        if (k === 'golpe' && e && e.k === 'golpe' && e.d + (e.soak | 0) === nn) match++; else if (k === 'carga' && e && (right ? e.broke && e.d === 0 : e.d === 2 * nn)) match++; else if (k === 'firme' && tr && S.foes[S.f].guard) match++ } }
    check('U4 the foe acts after every answer it survives (golpe / carga / firme all show up); the move shown is the move made (golpe = N, carga = 0 on a right answer and 2N on a miss, firme = half your next hit); Vida drops even on right answers',
      rounds > 0 && acted === rounds && kinds.golpe > 0 && kinds.carga > 0 && kinds.firme > 0 && broke > 0 && drop > 0 && tot > 100 && match === tot, { rounds, acted, kinds, broke, drop, match, tot }) }
  /* U5 numbers: hit sizes per foe level and fit (Vida 30) */
  { const S = K.battle({ mode: 'wild', team: [{ id: 'tucan', lv: 2 }], foes: [{ id: 'titi', lv: 2 }], hp: 30, mh: 30, D: 5, base: 11 }), t = {};
    for (const [id, lv] of [['tucan', 2], ['cangrejo', 3], ['titi', 4], ['trancon', 5], ['tilde', 5]]) { const F = { id, lv, type: D.species.find(s => s.id === id).type }; t[id + lv] = X.dmg(S, F, 1) }
    const T = K.battle({ mode: 'trainer', team: [{ id: 'tucan', lv: 4 }], foes: [{ id: 'falso', lv: 6 }], hp: 33, mh: 33, D: 5, base: 11 }); t.yolandaFalso6 = X.dmg(T, { id: 'falso', lv: 6, type: 'mercado' }, 1); t.easeFirstWeek = X.dmg(S, { id: 'titi', lv: 4, type: 'millave' }, .4);
    check('U5 hit size: 1-4 Vida from a wild route foe (Vida 30), up to 5 from a trainer, at least 1 with the first-week ease (floored at 0.7)', Object.entries(t).every(([k, v]) => v >= 1 && v <= (k.startsWith('yol') ? 5 : 4)) && t.easeFirstWeek >= 1, t) }
  /* U6 knockout: it only ends the fight (the state keeps the team and nothing else changes; the page part is checked live) */
  { const f = fightSim({ id: 'tucan', lv: 2 }, [{ id: 'falso', lv: 5 }], 0, 5, { hp: 6 });
    check('U6 at 0 Vida the fight ends as «lose» (no crash, no further foe turns)', f.end === 'lose' && f.hp === 0 && f.S.team.length === 1, { end: f.end, hp: f.hp }) }
  /* U7 the odds */
  { const grid = []; for (const r of ['C', 'U', 'R', 'E', 'L']) for (const hp of [0, 3, 8, 12, 19, 31]) for (const reply of ['natural', 'stiff', 'wrong']) for (const fails of [0, 2]) for (const tinto of [0, 1]) for (const ear of [0, 1]) grid.push(K.catchP({ r, hp, max: 31, reply, marks: 9, ear, tinto, fails }));
    const mx = Math.max(...grid), mn = Math.min(...grid);
    const c = (hp, ex = {}) => K.catchP({ r: 'C', hp, max: 31, marks: 0, reply: 'natural', ...ex });
    const T = { full: c(31), fullT: c(31, { tinto: 1 }), p40: c(12), p40T: c(12, { tinto: 1 }), p25: c(8), p25T: c(8, { tinto: 1 }), fullPity: c(31, { fails: 2 }) };
    check('U7 odds: never above 95% or below 5% on any reply / bar / bonus (was 100% «seguro»); the tinto now adds 10 points on top of the Vida-bar ceiling (70→80, 85→95) and nothing at 95%',
      mx <= .95 && mn >= .05 && Math.round(mx * 100) === 95 && Math.abs(T.full - .7) < 1e-9 && Math.abs(T.fullT - .8) < 1e-9 && Math.abs(T.p40 - .85) < 1e-9 && Math.abs(T.p40T - .95) < 1e-9 && T.p25 === .95 && T.p25T === .95, { mx, mn, T }) }
  /* U8 tinto gain = the odds change the step makes; at the cap the step refuses the tinto (no $5 for nothing) */
  { const mk = (hp, reply) => { let S = X.init(K.battle({ mode: 'wild', team: [{ id: 'tucan', lv: 2 }], foes: [{ id: 'cangrejo', lv: 3 }], hp: 30, mh: 30, D: 5, base: 11 }), 9, 1); S.foes[0].hp = hp;
      S = K.step(S, { t: 'invitar', line: { t: 'x' }, opts: [{ t: 'a', q: reply }], marks: 0 }); return K.step(S, { t: 'reply', k: 0 }) };
    const out = {}; let good = true;
    for (const [hp, rp] of [[31, 'natural'], [12, 'natural'], [8, 'natural'], [31, 'stiff'], [31, 'wrong'], [20, 'stiff']]) { const S = mk(hp, rp), g = X.gain(S), S2 = K.step(S, { t: 'tinto' }); const d = Math.round(S2.p * 100) - Math.round(S.p * 100);
      out[hp + rp] = [Math.round(S.p * 100), g, d, S2 === S]; if (g > 0 ? !(d === g && S2.catch.tinto && S2.ev.some(e => e.t === 'pay')) : S2 !== S) good = false }
    check('U8 the tinto button\'s gain is exactly what the tinto does to the shown odds; at 95% the tinto is refused (no pay event)', good && out['8natural'][1] === 0 && out['31natural'][1] === 10, out) }
  /* ---------- live ---------- (FX176C_UNIT=1 stops here) */
  if (process.env.FX176C_UNIT) return done();
  const { launch } = require('./cdp150.js');
  const C = await launch(+(process.argv[3] || 9422));
  const SH = path.join(ROOT, 'out', 's176'); fs.mkdirSync(SH, { recursive: true });
  const shot = async n => { const s = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SH, n), Buffer.from(s.result.data, 'base64')) };
  const J = async (js, ms) => { try { await C.send('Page.bringToFront') } catch (e) { } const r = await C.ev(js, ms || 300000); try { return JSON.parse(r) } catch (e) { return r } };
  try {
    await C.load(file, {});
    for (let i = 0; i < 80; i++) { if (await C.ev('!!(window.HZ169fok&&window.HZcr170&&window.HZfx176c)')) break; await C.sleep(500) }
    await C.sleep(1500);
    const W = 'const w=ms=>new Promise(r=>setTimeout(r,ms));const q=s=>document.querySelector("#cr170root "+s);const S_=()=>HZcr170.state().S;const notw=()=>{const X=HZcr170.state().ctx;if(X&&X.tw)X.tw.ev=null};';
    /* starter + a wild fight, telegraph screenshot in the ask phase */
    const r1 = await J(`(async()=>{${W}HZcr170.open();await w(300);HZcr170._t.click({dataset:{cr:"pick",id:"tucan"}});await w(300);st.hp=maxHP();
      HZcr170.fight("wild");await w(600);notw();const out={mh:maxHP(),lvl:typeof level==="function"?level(st.xp):null,rounds:[]};
      const t0=q(".crint176c");out.tele0=t0?{k:t0.dataset.k,n:+t0.dataset.n,tx:t0.textContent,fs:parseFloat(getComputedStyle(t0).fontSize),r:t0.getBoundingClientRect().toJSON()}:null;
      for(let n=0;n<20;n++){const S=S_();if(["win","lose"].includes(S.phase))break;q('[data-cr="frase"]').click();await w(250);const S2=S_();if(S2.phase!=="ask")continue;
        const tl=q(".crint176c");const k=tl&&tl.dataset.k,nn=tl?+tl.dataset.n:-1,hp0=st.hp|0,e0=S2.esc|0;if(n===0){window.__shot176=1}
        if(n===0){await w(50)}
        q('[data-cr="pick"][data-k="'+S2.q.opts.findIndex(o=>o.ok)+'"]').click();await w(700);const S3=S_();const hp1=st.hp|0,e1=S3.esc|0;
        const msg=(q(".crpanel .crfoe176c")||{}).textContent||"";out.rounds.push({k,nn,hp0,hp1,lost:hp0+e0-hp1-e1,ph:S3.phase,foeHp:S3.foes[S3.f].hp,msg:msg.slice(0,80),num:!!document.querySelector("#cr170root .crmespr .dn174d")||HZfx176c.hits.length>0})}
      out.end=S_().phase;out.hits=HZfx176c.hits.length;out.hpAfter=st.hp|0;return JSON.stringify(out)})()`);
    const rr = (r1 && r1.rounds) || [];
    const alive = rr.filter(x => x.ph !== 'win' && x.foeHp > 0);
    check('L1 a wild fight: the foe card shows its next move before you answer (golpe / carga / firme, 13 px+), the move happens after a right answer (golpe = Vida + Escudo drop by the shown N, carga = «Frenaste el golpe», firme = no damage), the fight is won',
      r1 && r1.tele0 && r1.tele0.fs >= 13 && alive.length >= 1 && alive.every(x => x.k === 'golpe' ? x.lost === x.nn && /atacó/.test(x.msg) : x.k === 'carga' ? x.lost === 0 && /Frenaste el golpe/.test(x.msg) : x.lost === 0) && alive.some(x => x.lost > 0) && r1.end === 'win' && !/Lo frenaste/.test(JSON.stringify(r1)), r1);
    /* telegraph + hit screenshots */
    await J(`(async()=>{${W}st.hp=maxHP();HZcr170.fight("wild");await w(600);notw();const S=S_();S.esc=0;S.i176c.k="golpe";S.i176c.n=Math.max(2,S.i176c.n);HZcr170._t.click({dataset:{cr:"frase"}});await w(400);return "1"})()`);
    await C.sleep(300); await shot('c_enemy_telegraph.png');
    await J(`(async()=>{${W}const S=S_();q('[data-cr="pick"][data-k="'+S.q.opts.findIndex(o=>o.ok)+'"]').click();return "1"})()`); await C.sleep(560); await shot('c_enemy_hit.png');
    const fit = await J(`(async()=>{${W}await w(600);const de=document.scrollingElement;return JSON.stringify({over:de.scrollHeight>innerHeight+1,sh:de.scrollHeight})})()`);
    check('L1b the fight screen with the telegraph still fits 1280x800 with no scroll', fit && !fit.over, fit);
    /* L1c the tallest states at default / ts1 / ts2 (#view zoom): a long-named foe (Tilde Perdida) winding up (carga, two-line telegraph) in the
       question, then the result panel after a miss under that carga (miss line + «te dio duro» + teach line + the next telegraph) */
    const probe176 = `new Promise(r=>setTimeout(()=>{const v=document.getElementById("view"),R=document.getElementById("cr170root");const z=parseFloat(getComputedStyle(v).zoom)||1;
        const vis=Math.abs(R.getBoundingClientRect().height-R.offsetHeight*z)<2,rb=R.getBoundingClientRect().bottom*(vis?1:z);
        const small=[...R.querySelectorAll(".crint176c *, .crint176c, .crfoe176c, .crfoe176c *")].filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType===3&&/[A-Za-z0-9]/.test(n.nodeValue))&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.trim().slice(0,20));
        const tl=R.querySelector(".crint176c"),tb=tl&&tl.getBoundingClientRect(),info=R.querySelector(".crfoeinfo"),ib=info&&info.getBoundingClientRect();
        const B=s=>{const e=R.querySelector(s);return e?e.getBoundingClientRect():null},ar=B("#crArena"),me=B("#crMe"),mi=B(".crmeinfo"),pn=B("#crPanel");
        const lay=!!(ar&&me&&mi&&pn&&me.bottom<=ar.bottom+2&&mi.bottom<=pn.top&&tb&&me.top>=tb.bottom-2);
        const de=document.scrollingElement;r({rb:Math.round(rb),over:de.scrollHeight>innerHeight+1||rb>innerHeight+1||R.scrollHeight>R.clientHeight+2,small,tele:!!tl,k:tl&&tl.dataset.k,lines:tl?Math.round(tl.querySelector("b").getBoundingClientRect().height/(parseFloat(getComputedStyle(tl.querySelector("b")).lineHeight)||18)/(vis?z:1)):0,inCard:!!(tb&&ib&&tb.bottom<=ib.bottom+1&&tb.right<=ib.right+1),lay,meB:me&&Math.round(me.bottom),arB:ar&&Math.round(ar.bottom),miB:mi&&Math.round(mi.bottom),pnT:pn&&Math.round(pn.top),foe:!!R.querySelector(".crfoe176c")})},600))`;
    const fitBad = [], fitAll = {};
    for (const ts of ['', 'ts1', 'ts2']) {
      await C.ev(`document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}")` : ''}`);
      const a = await J(`(async()=>{${W}st.hp=maxHP();HZcr170.fight("wild",{foe:[{id:"tilde",lv:5}]});await w(500);notw();const S=S_();S.esc=0;S.i176c.k="carga";S.i176c.n=3;q('[data-cr="frase"]').click();await w(200);return JSON.stringify(await ${probe176})})()`);
      const b = await J(`(async()=>{${W}const S=S_();const k=S.q.opts.findIndex((o,j)=>!o.ok&&!S.removed.includes(j));q('[data-cr="pick"][data-k="'+k+'"]').click();await w(300);return JSON.stringify(Object.assign(await ${probe176},{ph:S_().phase}))})()`);
      if (ts === 'ts2') await shot('c_fit_ts2.png');
      fitAll[ts || 'd'] = { a, b };
      if (!a || a.over || a.small.length || !a.tele || a.k !== 'carga' || !a.inCard || !a.lay || !b || b.over || b.small.length || !b.foe || !b.lay || (b.ph === 'resolve' && !b.tele)) fitBad.push([ts || 'default', a, b]);
    }
    await C.ev('document.body.classList.remove("ts1","ts2")');
    check('L1c the carga telegraph (question, long-named foe) and the miss result under it (result panel + next telegraph) fit 1280x800 at default / ts1 / ts2: no scroll, telegraph inside the foe card, your sprite stays in the arena under it and your card stays above the panel, text >= 12 px', !fitBad.length, fitBad.length ? fitBad.slice(0, 2) : fitAll);
    /* L2 knockout: pesos, creatures, learning stay; Vida back to 70% */
    const r2 = await J(`(async()=>{${W}st.hp=maxHP();HZcr170.fight("wild");await w(600);notw();st.cash=123;const own0=Object.keys(st.cr170.own).join(","),seen0=JSON.stringify(st.seen||{}).length,stars0=JSON.stringify(st.stars||{}),xp0=st.xp|0;
      st.hp=2;const S=S_();S.hp=2;S.esc=0;S.i176c.k="golpe";S.i176c.n=9;q('[data-cr="frase"]').click();await w(250);const S2=S_();q('[data-cr="pick"][data-k="'+S2.q.opts.findIndex(o=>o.ok)+'"]').click();await w(900);
      return JSON.stringify({ph:S_().phase,cash:st.cash,own:Object.keys(st.cr170.own).join(",")===own0,seen:JSON.stringify(st.seen||{}).length>=seen0,stars:JSON.stringify(st.stars||{})===stars0,xp:(st.xp|0)>=xp0,hp:st.hp,mh:maxHP(),txt:(q(".crpanel")||{}).textContent.slice(0,160),retry:!!q('[data-cr="retry"]')})})()`);
    await shot('c_knockout.png');
    check('L2 a knockout from the foe\'s hit ends only the fight: «lose», pesos / creatures / marks / learning unchanged, Vida back to 70%, «No pierdes nada» and a retry', r2 && r2.ph === 'lose' && r2.cash >= 123 /* never lower (a right answer's crit bonus may add) */ && r2.own && r2.seen && r2.stars && r2.xp && r2.hp === Math.ceil(r2.mh * .7) && /No pierdes nada/.test(r2.txt) && r2.retry, r2);
    /* L3 a Nivel-1 player at ~70% right, in the page: 8 wild fights (7 of 10 right, a fixed pattern) */
    const r3 = await J(`(async()=>{${W}const res=[];let a=0;for(let i=0;i<8;i++){HZcr170._t.click({dataset:{cr:"route"}});await w(200);st.hp=maxHP();HZcr170.fight("wild");await w(500);notw();
        for(let n=0;n<30;n++){const S=S_();if(!S||["win","lose"].includes(S.phase))break;if(S.phase==="resolve"&&S.nextFoe!=null){q('[data-cr="next"]').click();await w(150);continue}q('[data-cr="frase"]').click();await w(150);const S2=S_();if(S2.phase!=="ask")continue;
          const right=[1,1,0,1,1,1,0,1,0,1][a++%10];const k=right?S2.q.opts.findIndex(o=>o.ok):S2.q.opts.findIndex((o,j)=>!o.ok&&!S2.removed.includes(j));q('[data-cr="pick"][data-k="'+k+'"]').click();await w(200)}
        const S=S_();res.push({end:S.phase,foe:S.foes[0].id+S.foes[0].lv,hp:S.hp,mh:S.mh})}await w(300);return JSON.stringify(res)})()`, 400000);
    check('L3 in the page, 70% right: most wild route fights are won (>= 6 of 8) and the Vida bar moves', Array.isArray(r3) && r3.filter(x => x.end === 'win').length >= 6 && r3.some(x => x.hp < x.mh), r3);
    /* L4 the catch odds and the tinto */
    /* one catch: the foe's bar at frac, a reply of that kind, $50 in the pocket; returns the odds panel before the tinto */
    const odds = (frac, reply) => J(`(async()=>{${W}for(let i=0;i<4&&document.querySelector(".cr170evo");i++){const b=document.getElementById("crEvoOk");if(b)b.click();await w(500);const b2=document.querySelector('#tw172aBr [data-b="0"]');if(b2){b2.click();await w(300)}}HZcr170._t.click({dataset:{cr:"route"}});await w(150);st.hp=maxHP();st.cash=50;HZcr170.fight("wild");await w(500);notw();const S=S_();const F=S.foes[0];F.hp=Math.max(1,Math.round(F.max*${frac}));
        q('[data-cr="invitar"]').click();await w(250);const S1=S_();const k=S1.invite.opts.findIndex(o=>o.q==="${reply}");q('[data-cr="reply"][data-k="'+k+'"]').click();await w(300);
        const S2=S_();const tb=q('[data-cr="tinto"]'),od=q(".crodds");return JSON.stringify({frac:${frac},reply:"${reply}",ph:S2.phase,p:S2.p,shown:od?od.querySelector("b").textContent:"",odTxt:od?od.textContent:"",tb:tb?tb.textContent:"",dis:tb?tb.disabled:null,gain:tb&&tb.dataset.gain176c?+tb.dataset.gain176c:0,cap:!!(tb&&tb.dataset.cap176c)})})()`);
    /* press the tinto (a real click, even on a disabled-looking cap button: tw172a's free-tinto token can switch it on) */
    const tinto = () => J(`(async()=>{${W}const tb=q('[data-cr="tinto"]');const c0=st.cash|0,p0=S_().p;if(tb){tb.disabled=false;tb.click()}await w(350);const S3=S_();return JSON.stringify({p2:S3.p,shown2:(q(".crodds b")||{}).textContent||"",paid:c0-(st.cash|0),tinto:S3.catch.tinto,same:S3.p===p0,tb2:(q('[data-cr="tinto"]')||{}).textContent||""})})()`);
    const all4 = [];
    for (const [frac, reply] of [[1, 'natural'], [.4, 'natural'], [.2, 'natural'], [1, 'stiff'], [1, 'wrong'], [.2, 'wrong']]) {
      const o = await odds(frac, reply); if (frac === 1 && reply === 'natural') await shot('c_catch_odds.png'); if (frac === .2 && reply === 'natural') await shot('c_catch_cap.png');
      const t = await tinto(); if (frac === 1 && reply === 'natural') await shot('c_catch_odds_tinto.png'); all4.push(Object.assign(o || {}, t || {})) }
    check('L4 the odds shown are Math.round(p*100), never 100 and never «seguro»; the tinto button shows its real gain, $5 moves the odds by exactly that gain; at 95% it is off («tope») and charges nothing',
      all4.length >= 5 && all4.every(o => parseInt(o.shown) === Math.round(o.p * 100) && parseInt(o.shown) <= 95 && !/100\s?%|seguro/.test(o.odTxt) && (o.cap ? o.paid === 0 && !o.tinto && o.p2 === o.p && /tope/.test(o.tb) : o.gain > 0 && o.paid === 5 && parseInt(o.shown2) - parseInt(o.shown) === o.gain && new RegExp('\\+' + o.gain + ' %').test(o.tb))) && all4.some(o => o.cap) && all4.some(o => !o.cap),
      all4.map(o => ({ f: o.frac, r: o.reply, shown: o.shown, shown2: o.shown2, gain: o.gain, cap: o.cap, paid: o.paid, tb: o.tb.slice(0, 50) })));
    /* L4b tw172a's free-tinto token at the cap: tw172a switches the button on and tags it «· gratis»; fx176c keeps it off, drops the tag, and a
       forced click spends neither the token nor pesos and leaves the odds alone */
    await J(`(async()=>{const t=st.tw172a=st.tw172a||{v:1,ty:{},visit:null,eus:0,path:0,rv:0,ally:0,noche:"",tinto:0,sec:{},br:{}};t.tinto=1;return "1"})()`);
    /* the wild foe's level follows the buddy (fx177c), so a 20% bar is not always at the cap: lower the bar until it is */
    let o4b = null; for (const f of [.2, .1, .02]) { o4b = await odds(f, 'natural'); if (o4b && o4b.cap) break }
    const s4b = await J(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));await w(400);const tb=document.querySelector('#cr170root [data-cr="tinto"]');return JSON.stringify({dis:tb&&tb.disabled,txt:tb?tb.textContent:"",tok:st.tw172a.tinto|0})})()`);
    const t4b = await tinto();
    const tok4b = await J(`(async()=>{const n=st.tw172a.tinto|0;st.tw172a.tinto=0;return JSON.stringify(n)})()`);
    check('L4b with a free-tinto token at 95%: the cap button stays off without «gratis»; a forced click keeps the token, the pesos and the odds',
      o4b && o4b.cap && s4b && s4b.dis === true && !/gratis/.test(s4b.txt) && /tope/.test(s4b.txt) && t4b && t4b.paid === 0 && !t4b.tinto && t4b.same && tok4b === 1, { o4b: o4b && { shown: o4b.shown, cap: o4b.cap }, s4b, t4b, tok4b });
    /* L5 evolution, both steps, made deterministic: the Tucán goes back to form 1, La escalera's mark for its step is pinned (2, then 3)
       for the test only; the overlay shows before → after (2 canvases), the crest, the new / upgraded move and the cap, inside 1280x800.
       A pinned mark 3 also gets the two-day evidence on the Tucán's step that the honest-marks cap asks for: that cap re-wraps
       HZescalera.mark on its own tick, and without the evidence a re-wrap inside the 250 ms before the evolution check reads 3 as 2 */
    const seed3 = `if(st.rb169f){const sp=((window.CR170DATA||{}).species||[]).find(x=>x.id==="tucan"),k=String(((sp&&sp.step)||1)-1),R=st.rb169f;R.sp=R.sp||{};const P=R.sp[k]||(R.sp[k]={v:0,wr:0,ri:{},w:[],days:{}});P.days=P.days||{};
      const dy=t=>{const d=new Date(t),z=n=>(n<10?"0":"")+n;return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())};P.days[dy(Date.now()-864e5)]=1;P.days[dy(Date.now())]=1}`;
    const evo = (mark, pxp, reset) => J(`(async()=>{${W}for(let i=0;i<4&&document.querySelector(".cr170evo");i++){const b=document.getElementById("crEvoOk");if(b)b.click();await w(400);const b2=document.querySelector('#tw172aBr [data-b="0"]');if(b2){b2.click();await w(300)}}
      HZcr170._t.click({dataset:{cr:"route"}});await w(200);${mark >= 3 ? seed3 : ''}const H=HZescalera;if(!H.__m176c)H.__m176c=H.mark;H.mark=()=>${mark};const t=HZcr170._t;const i=t.idx("tucan");
      ${reset ? 'st.cr170.own.tucan.form=1;' : ''}st.pxp[i]=Math.max(st.pxp[i]|0,${pxp});const f0=t.form("tucan");HZcr170.team("team");await w(1300);const d=document.querySelector(".cr170evo");if(!d)return JSON.stringify({none:1,f0,f1:t.form("tucan"),lv:t.lv("tucan")});
      const cv=d.querySelectorAll("canvas[data-cr170]"),main=cv[0];const px=c=>{const g=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let n=0;for(let k=3;k<g.length;k+=4)if(g[k]>8)n++;return n};
      const ref=document.createElement("canvas");ref.width=main.width;ref.height=main.height;t.drawArt(ref,"tucan",+main.dataset.f,false);
      const r=d.querySelector(".crevo").getBoundingClientRect();
      return JSON.stringify({f0,f1:+main.dataset.f,n:cv.length,old:cv[1]&&+cv[1].dataset.f,crest:main.dataset.crest176c,oldCrest:cv[1]&&(cv[1].dataset.crest176c||""),more:px(main)-px(ref),newTxt:(d.querySelector(".crnew176c")||{}).textContent||"",name:(d.querySelector(".crevn")||{}).textContent,box:[r.left,r.top,r.right,r.bottom].map(Math.round)})})()`);
    const inBox = r => r.box[0] >= 0 && r.box[1] >= 0 && r.box[2] <= 1280 && r.box[3] <= 800;
    const r5 = await evo(2, 40, true); await C.sleep(900); await shot('c_evolution.png');
    check('L5 evolution 1 → 2: the overlay shows the old form → the new one (2 canvases), the new sprite has a 3-spike crest (more pixels than the plain recolour), «Nueva jugada: Firma Vuelo alto» with its English line and the new level cap, inside 1280x800',
      r5 && r5.f1 === 2 && r5.n === 2 && r5.old === 1 && r5.oldCrest === '' && r5.crest === '3' && r5.more > 0 && /Nueva jugada: Firma Vuelo alto/.test(r5.newTxt) && /High flight/.test(r5.newTxt) && /Nv 7 \(antes 4\)/.test(r5.newTxt) && inBox(r5), r5);
    /* L5b the crest also shows on the team screen (the evolved canvases) */
    const r5b = await J(`(async()=>{${W}const b=document.getElementById("crEvoOk");if(b)b.click();await w(400);const b2=document.querySelector('#tw172aBr [data-b="0"]');if(b2){b2.click();await w(300)}HZcr170.team("team");await w(800);const c=[...document.querySelectorAll('#cr170root canvas[data-cr170="tucan"]')];return JSON.stringify(c.map(x=>[x.dataset.f,x.dataset.crest176c||""]))})()`);
    check('L5b on the team screen every evolved Tucán canvas carries its form\'s crest (form 2: 3 spikes)', Array.isArray(r5b) && r5b.length >= 1 && r5b.some(x => +x[0] === 2) && r5b.every(x => x[1] === (+x[0] >= 3 ? '5' : +x[0] === 2 ? '3' : '')), r5b);
    const r5x = await evo(3, 400, false); await C.sleep(900); await shot('c_evolution_3.png');
    check('L5x evolution 2 → 3: the overlay shows form 2 (its crest) → form 3 (crown + a 5-spike crest), «Mejoró su Firma: Súper Vuelo alto +» and the cap 7 → 10, inside 1280x800',
      r5x && r5x.f0 === 2 && r5x.f1 === 3 && r5x.old === 2 && r5x.oldCrest === '3' && r5x.crest === '5' && /Mejoró su Firma: Súper Vuelo alto \+/.test(r5x.newTxt) && /Upgraded move/.test(r5x.newTxt) && /Nv 10 \(antes 7\)/.test(r5x.newTxt) && inBox(r5x), r5x);
    await J(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const b=document.getElementById("crEvoOk");if(b)b.click();await w(400);const b2=document.querySelector('#tw172aBr [data-b="0"]');if(b2)b2.click();if(HZescalera.__m176c){HZescalera.mark=HZescalera.__m176c;delete HZescalera.__m176c}return "1"})()`);
    /* L5c every species (pixel art or the old duende sprites) grows a crest at form 2 and a bigger one at form 3 (the crown never hides it) */
    const r5c = await J(`(()=>{const t=HZcr170._t,K=CR170core,out={};for(const id of Object.keys(K.sp)){const c=document.createElement("canvas");c.width=c.height=96;const ix=t.idx(id);
        const draw=f=>{const g=c.getContext("2d");g.clearRect(0,0,96,96);if(!t.drawArt(c,id,f,false)){if(ix<0||typeof drawMonster!=="function")return false;drawMonster(c,spSeed(ix),SPECIES[ix].col,false)}return true};
        if(!draw(1))continue;const r=[1,2,3].map(f=>{delete c.dataset.crest176c;delete c.dataset.crestpx176c;draw(f);HZevoArt176c(c,id,f,false);const g=c.getContext("2d").getImageData(0,0,96,96).data;let n=0;for(let k=3;k<g.length;k+=4)if(g[k]>8)n++;return[+(c.dataset.crest176c||0),+(c.dataset.crestpx176c||0),n]});out[id]=r}return JSON.stringify(out)})()`);
    const r5cBad = r5c && typeof r5c === 'object' ? Object.entries(r5c).filter(([id, r]) => !(r[0][0] === 0 && r[1][0] >= 3 && r[2][0] > r[1][0] && r[2][1] > r[1][1] && r[1][2] > r[0][2])) : ['no data'];
    check('L5c every creature sprite changes shape when it evolves: a 3-spike crest at form 2, more spikes and more crest cells at form 3, more pixels than form 1', r5cBad.length === 0 && Object.keys(r5c).length >= 10, { n: r5c && Object.keys(r5c).length, bad: r5cBad.slice(0, 8) });
    check('L6 no page exceptions or console errors', !C.exc.length && !C.cons.length, { exc: C.exc.slice(0, 3), cons: C.cons.slice(0, 3) });
  } finally { C.close() }
  done();
  function done() { console.log('\nfx176c_test: ' + ok.length + ' ok, ' + fail.length + ' fail'); if (fail.length) process.exitCode = 1 }
})().catch(e => { console.error(e); process.exit(2) });
