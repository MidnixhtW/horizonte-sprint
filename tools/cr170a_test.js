/* cr170a_test (s170 creature core phase 1). The 11 acceptance checks of out/briefs/creature170.md §8, plus step hygiene.
   U  unit, no page: the step applies once and refuses a second run; the pure core (tools/cr170a_rt.js in a vm, no document):
      1 fit, 2 catch, 3 evolution, 4 level, 5 spawn gate + Repel, 6 combos, 7 AI
   L  live (headless Edge, fresh profile, 1280x800, pad only for the slice flow): 8 logging, 9 rules, 10 fit, 11 slice flow, plus
      old wild fights on a save with no starter.
   Usage: node tools/cr170a_test.js [page.html] [port] [shots]   (ports 9851-9859; shots -> out/ov169/cr_*.png) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 700) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const ROOT = path.join(__dirname, '..');
const RT = fs.readFileSync(path.join(__dirname, 'cr170a_rt.js'), 'utf8');
const DATA = fs.readFileSync(path.join(ROOT, 'data', 'creatures170.json'), 'utf8');
const D = JSON.parse(DATA);
const step = require('./cr170a.js');
(async () => {
  /* ---------- U0 step hygiene ---------- */
  check('U0 patch applies once, refuses a second run, needs fx169g; runtime has no Math.random, no network', (() => {
    const base = '<html><head></head><body><style id="fx169g"></style>' + step.EDITS.map(e => e[0]).join('\n') + '</body></html>';
    try { step.patch('<html><head></head><body></body></html>', RT, DATA); return false } catch (e) { if (!/after fx169g/.test(e.message)) return false }
    const p = step.patch(base, RT, DATA); if (!p.includes(step.MARK) || step.EDITS.some(([a]) => p.includes(a))) return false;
    try { step.patch(p, RT, DATA); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { step.patch(base + step.EDITS[0][0], RT, DATA); return false } catch (e) { if (!/more than once/.test(e.message)) return false }
    return !/Math\.random|\bfetch\s*\(|XMLHttpRequest/.test(RT) })());
  /* the pure core in a vm (no document) */
  const ctx = { window: { CR170DATA: D }, console }; ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext(RT, ctx);
  const K = ctx.window.CR170core;
  check('U0b the pure core loads without a page (window.CR170core, window.cr170step)', !!(K && typeof ctx.window.cr170step === 'function'));
  /* ---------- 1 fit ---------- */
  {
    const T = D.types, UI = Object.fromEntries(T.map(t => [D.type_ui[t][0], t]));
    const sent = D.fit_sentence.replace(/\.$/, '').split(/;\s*/);
    const want = {};
    for (const p of sent) { const m = /^(.+?) fits (.+?) and (.+?) and clashes with (.+)$/.exec(p); if (!m) continue; const a = UI[m[1]]; want[a] = { fit: [UI[m[2]], UI[m[3]]], clash: m[4].split(/ and /).map(x => UI[x]) } }
    const bad = [];
    T.forEach(a => T.forEach(d => { const v = K.fit(a, d), w = want[a] ? (want[a].fit.includes(d) ? 2 : want[a].clash.includes(d) ? .5 : 1) : null; if (v !== w) bad.push(a + '>' + d + '=' + v + ' want ' + w) }));
    const vals = T.every(a => T.every(d => [.5, 1, 2].includes(K.fit(a, d)))), two = T.every(a => T.filter(d => K.fit(a, d) === 2).length === 2);
    check('1 Fit: each matrix row matches the sentence; 6x6 values in {0.5,1,2}; each type has exactly 2 fits', Object.keys(want).length === 6 && !bad.length && vals && two, bad.slice(0, 4));
  }
  /* ---------- 2 catch ---------- */
  {
    const o = { r: 'C', hp: 5, max: 26, marks: 0 };
    const pn = K.catchP({ ...o, reply: 'natural' }), ps = K.catchP({ ...o, reply: 'stiff' }), pw = K.catchP({ ...o, reply: 'wrong' });
    const lo = K.catchP({ r: 'L', hp: 26, max: 26, reply: 'wrong' }), hi = K.catchP({ r: 'C', hp: 0, max: 26, reply: 'natural', marks: 9, ear: 1, tinto: 1, fails: 2 });
    const pity = K.catchP({ ...o, r: 'R', reply: 'stiff', fails: 2 }) - K.catchP({ ...o, r: 'R', reply: 'stiff', fails: 1 });
    /* 3 failed throws -> flee; a fail never changes anything but the fight's own catch count */
    let S = K.battle({ mode: 'wild', team: [{ id: 'tucan', lv: 2 }], foes: [{ id: 'tilde', lv: 5 }], hp: 27, mh: 27, D: 4, base: 11 });
    const inv = { t: 'invitar', line: { t: '¿Y de dónde es usted?' }, opts: [{ t: 'a', q: 'natural' }, { t: 'b', q: 'stiff' }, { t: 'c', q: 'wrong' }], marks: 0 };
    const bad = []; let n = 0, phases = [];
    for (let k = 0; k < 6 && S.phase !== 'flee' && S.phase !== 'caught'; k++) {
      S = K.step(S, inv); S = K.step(S, { t: 'reply', k: 2 }); /* wrong register: the creature hits, odds low */
      const rng = () => .999; S = K.step(S, { t: 'throw' }, rng); phases.push(S.phase); n++;
      if (S.phase === 'stay') S = K.step(S, { t: 'back' });
    }
    const keys = Object.keys(S).filter(k => /own|cash|pesos|mark|pxp/.test(k));
    const rtTheft = /p129steal|steal\s*=\s*[^0]/.test(RT);
    check('2 Catch: p clamped to [0.05,0.95]; natural > stiff > wrong; pity +0.15 after 2 fails; 3 fails -> flee; a fail touches no own/pesos/marks/level; no peso theft path',
      lo >= .05 && hi <= .95 && pn > ps && ps > pw && Math.abs(pity - .15) < 1e-9 && phases.join() === 'stay,stay,flee' && !keys.length && !rtTheft && step.EDITS[0][1].includes('T.steal=0'),
      { pn, ps, pw, lo, hi, pity, phases, keys });
  }
  /* ---------- 3 evolution ---------- */
  {
    const a = K.formOf(1, 4, 1), b = K.formOf(1, 4, 2), c = K.formOf(2, 2, 0), d = K.formOf(2, 7, 3), e = K.formOf(3, 1, 0), f = K.formOf(1, 7, 3);
    check('3 Evolution: Lv4+mark1 -> 1; Lv4+mark2 -> 2; never drops when Lv / mark change (form 2 at Lv2 mark0 stays 2; form 3 stays 3); Lv7+mark3 -> 3',
      a === 1 && b === 2 && c === 2 && d === 3 && e === 3 && f === 3 && K.capLv(1) === 4 && K.capLv(2) === 7 && K.capLv(3) === 10, { a, b, c, d, e, f });
  }
  /* ---------- 4 level ---------- */
  {
    let half = {}, tot = { a: 0, b: 0, c: 0 };
    for (let w = 0; w < 4; w++) { const g = K.gains(['a', 'b', 'c'], 'a', half, 2, { a: 3, b: 3, c: 3 }); half = g.half; for (const k in g.add) tot[k] += g.add[k] }
    let half2 = {}, low = 0; for (let w = 0; w < 4; w++) { const g = K.gains(['a'], 'a', half2, 2, { a: 1 }); half2 = g.half; low += g.add.a }
    /* the form cap banks pxp: in the page the level is min(dexLv, cap(form)) and pxp keeps counting (checked live in 11) */
    check('4 Level: the lead +1 per win, the bench half (+1 every 2nd win); below the band floor x1.5; the cap is 4/7/10 by form', tot.a === 4 && tot.b === 2 && tot.c === 2 && low === 6, { tot, low });
  }
  /* ---------- 5 spawn gate + Repel ---------- */
  {
    const R = D.routes.monte_popa; const rng = K.rng(7); const got = new Set(); let badStep = 0;
    for (let i = 0; i < 400; i++) { const w = K.spawn(R, 1, {}, rng); got.add(w.sp); if (K.sp[w.sp].step > 2) badStep++; if (w.lv < 2 || w.lv > 5) badStep++ }
    const seenOpens = K.spawnable(R, 1, { tilde: 1 }).some(r => r.sp === 'tilde');
    check('5 Spawn gate: a fresh save (next 1) never spawns a step > 2 species; a seen species may; Repel auto-wins below lead-3',
      !badStep && [...got].every(s => K.sp[s].step <= 2) && seenOpens && K.repel(2, 6, false, false) && !K.repel(3, 6, false, false) && K.repel(5, 5, true, true), [...got]);
  }
  /* ---------- 6 one partner: kits, statuses, Firma (s172) ---------- */
  {
    const q = { q: 'x', opts: [{ t: 'a', ok: true }, { t: 'b' }, { t: 'c' }, { t: 'd' }] };
    const mk = (id, form, hp) => { const S = K.battle({ mode: 'trainer', team: [{ id, lv: 2, form: form || 1 }, { id: 'tucan', lv: 2 }], foes: [{ id: 'tilde', lv: 9 }], hp: hp || 27, mh: 27, D: 4, base: 10, odMax: 5 }); S.foes[0].truco = false; return S };
    const hit = S => K.step(K.step(S, { t: 'frase', q }), { t: 'pick', k: 0 }), miss = S => K.step(K.step(S, { t: 'frase', q }), { t: 'pick', k: 1 }), nx = S => S.phase === 'resolve' ? K.step(S, { t: 'next' }) : S;
    const dmg = (a, b) => a.foes[0].hp - b.foes[0].hp;
    const one = mk('tucan'); const r = {};
    r.one = one.team.length === 1 && K.step(one, { t: 'relevo', to: 1 }) === one;
    r.racha = hit(one).od === 2 && hit(mk('falso')).od === 1;
    { let a = mk('titi'); const b = hit(a); const c = hit(nx(b)); r.picante = b.foes[0].pic === 2 && dmg(nx(b), c) === dmg(a, b) + 3 }
    { const b = hit(mk('falso')); const c = miss(nx(b)); r.pegajoso = b.foes[0].tan === 2 && c.ev.some(e => e.t === 'miss' && e.d === 2 && e.tan) }
    { const a = mk('cangrejo'); const c = miss(a); r.coraza = a.shield === true && c.ev.some(e => e.t === 'miss' && e.d === 0) && miss(nx(c)).ev.some(e => e.t === 'miss' && e.d === 4) }
    { const a = mk('tilde'), g = mk('tilde'); g.foes[0].guard = 1; const t2 = mk('tucan'); t2.foes[0].guard = 1; const t1 = mk('tucan');
      r.terco = dmg(g, hit(g)) === dmg(a, hit(a)) && dmg(t2, hit(t2)) < dmg(t1, hit(t1)) }
    { const a = mk('trancon', 1, 20); const b = hit(a); const c = hit(nx(b)); r.curita = !b.ev.some(e => e.t === 'heal') && c.ev.some(e => e.t === 'heal' && e.n === 2) }
    { const f1 = mk('tucan', 1), f2 = mk('tucan', 2), f3 = mk('tucan', 3);
      const b = K.step(K.step(f2, { t: 'firma', q }), { t: 'pick', k: 0 }); const plain = hit(f2);
      const n2 = nx(b), again = K.step(n2, { t: 'firma', q }); const b3 = K.step(K.step(f3, { t: 'firma', q }), { t: 'pick', k: 0 });
      r.firma = K.step(f1, { t: 'firma', q }) === f1 && Math.abs(dmg(f2, b) - 2 * dmg(f2, plain)) <= 1 && b.od === 5 && again === n2 && f3.team[0].sigUses === 2 && dmg(f3, b3) > dmg(f2, b) }
    r.tier = mk('titi').team[0].pow === 1.1 && mk('tucan').team[0].pow === 1 && mk('tilde').team[0].pow === 1.2;
    check('6 One partner: no in-fight swap; Rasgos (Bullicioso Racha+1, Avispado picado +3, Enredador halves the next hit, Cáscara dura blocks the first miss, Acento firme ignores firme, Paciencia heals every 2nd right); Firma x2 at form 2 (once), x2.5 twice at form 3, none at form 1; rarer = stronger',
      Object.values(r).every(Boolean), r);
  }
  /* ---------- 7 AI ---------- */
  {
    const q = { q: 'x', opts: [{ t: 'a', ok: true }, { t: 'b' }, { t: 'c' }, { t: 'd' }] };
    let S = K.battle({ mode: 'trainer', who: 'El Pelao', team: [{ id: 'tucan', lv: 2 }], foes: [{ id: 'titi', lv: 9 }, { id: 'trancon', lv: 9 }], hp: 27, mh: 27, D: 4, base: 2 });
    S = K.step(S, { t: 'frase', q }); S = K.step(S, { t: 'pick', k: 0 });
    const tele = S.telegraph && S.telegraph.to === 1 && S.f === 0;
    const S2 = K.step(K.step(S, { t: 'next' }), { t: 'frase', q }); const swapped = S2.f === 1 && S2.ev.some(e => e.t === 'foeswap');
    /* the AI never reads the pending pick: the same state gives the same action whatever answer is waiting */
    let A = K.battle({ mode: 'trainer', team: [{ id: 'titi', lv: 2 }], foes: [{ id: 'falso', lv: 9 }], hp: 27, mh: 27, D: 4, base: 2 });
    A = K.step(A, { t: 'frase', q }); const a1 = K.step(A, { t: 'pick', k: 0 }), qb = { q: 'y', opts: [{ t: 'z' }, { t: 'w', ok: true }, { t: 'v' }] };
    const B = K.step(K.battle({ mode: 'trainer', team: [{ id: 'titi', lv: 2 }], foes: [{ id: 'falso', lv: 9 }], hp: 27, mh: 27, D: 4, base: 2 }), { t: 'frase', q: qb }); const b1 = K.step(B, { t: 'pick', k: 1 });
    const same = a1.foes[0].lastAct === b1.foes[0].lastAct && K.ai(a1)[0].a === K.ai(b1)[0].a;
    check('7 AI: the rival telegraphs a swap one turn before it happens (Tucán fits Tití: «va a cambiar a Trancón»); the AI result does not depend on the pending pick',
      tele && swapped && same, { tele: S.telegraph, f2: S2.f, a: a1.foes[0].lastAct, b: b1.foes[0].lastAct });
  }
  /* ---------- live ---------- */
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const html = fs.readFileSync(file, 'utf8');
    check('P2 the v170 clips (13, with Falso Amigo\'s «¡Qué pena con usted!») are embedded in <head> as data: URIs (window.CR170CLIPS), one per voice-map key', (() => { const h = html.indexOf('<script id="cr170a_clips">'), b = html.indexOf('<body'); if (h < 0 || h > b) return false;
      const m = /window\.CR170CLIPS=(\{.*?\});<\/script>/.exec(html.slice(h, h + 3e6)); if (!m) return false; const CL = JSON.parse(m[1]); const ks = Object.keys(D.v170).filter(k => k[0] !== '_');
      return ks.length >= 13 && ks.every(k => /^data:audio\/mpeg;base64,.{1000,}/.test(CL[D.v170[k]] || '')) })());
    check('P1 the built page carries cr170a once; the fx129p peso theft is gone', html.split(step.MARK).length === 2 && html.split('<script id="cr170a_rt">').length === 2 && !html.includes(step.EDITS[0][0]) && html.includes(step.EDITS[0][1]));
    const { launch } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9851));
    const shots = process.argv[4] === 'shots';
    const J = async js => { const r = await C.ev(js, 300000); try { return JSON.parse(r) } catch (e) { return r } };
    const shot = async n => { if (!shots) return; const s = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(ROOT, 'out', 'ov169', 'cr_' + n + '.png'), Buffer.from(s.result.data, 'base64')) };
    /* a 220 ms press: the page polls the pad on animation frames, and a busy frame can miss a 90 ms tap */
    /* fresh Edge profiles on this machine get registry-installed extensions that open onboarding tabs after ~20-30 s; a background tab drops to 1 frame/s and misses pad presses, so keep the game tab in front */
    let front = 0; const keepFront = async () => { if (Date.now() - front > 1500) { front = Date.now(); try { await C.send('Page.bringToFront') } catch (e) { } } };
    const P = async (i, ms) => { await keepFront(); await C.ev('__press(' + i + ',220)'); await C.sleep(ms || 160) };
    const DIR = { R: 15, L: 14, D: 13, U: 12 };
    const padTo = async sel => { for (let n = 0; n < 14; n++) {
      const r = await J(`JSON.stringify((()=>{const t=document.querySelector(${JSON.stringify(sel)});const f=document.querySelector(".hz-pf");if(!t)return {e:"no target"};if(f===t)return {ok:1};if(!f||!f.isConnected)return {d:"D"};
        const a=f.getBoundingClientRect(),b=t.getBoundingClientRect();const dx=(b.left+b.width/2)-(a.left+a.width/2),dy=(b.top+b.height/2)-(a.top+a.height/2);return {d:Math.abs(dy)>8&&Math.abs(dy)>=Math.abs(dx)*.6?(dy>0?"D":"U"):(dx>0?"R":"L")}})())`);
      if (process.env.DBG170) console.log('    padTo', sel, JSON.stringify(r));
      if (r.ok) return true; if (r.e) return false; await P(DIR[r.d], 200) } return false };
    const padA = async sel => { const okk = await padTo(sel); if (okk) await P(0, 260); return okk };
    const S = () => J('JSON.stringify((()=>{const s=HZcr170.state();const S=s.S;return S?{ph:S.phase,mode:S.mode,f:S.f,nf:S.nextFoe,k:S.q&&S.phase==="ask"?S.q.opts.findIndex(o=>o.ok):-1,inv:S.invite&&S.phase==="invite"?S.invite.opts.findIndex(o=>o.q==="natural"):-1,lead:S.lead,team:S.team.length,free:S.free,ev:S.ev.map(e=>e.t+(e.id?":"+e.id:""))}:{scr:s.scr}})())');
    const noPad = [], miss = {};
    const scr = () => J('HZcr170.state().scr');
    /* back to the route screen and start a fight, by pad; retried because a re-render can land between two presses */
    /* s172i: with tw172a in the build, a route visitor (a modal card, seeded by the day) can open on the route after a wild win once the route
       is cleared; a pad player answers it first (or «Luego» for Don Eusebio), so the slice does the same, by pad */
    const visit = async () => { for (let i = 0; i < 6 && (await J('!!document.getElementById("tw172aDlg")')); i++) {
        const sel = await J(`(()=>{const d=document.getElementById("tw172aDlg");const b=d&&d.querySelector('[data-tw="later"],[data-tw="close"],[data-tw="ans"][data-k="0"]');return b?'#tw172aDlg [data-tw="'+b.dataset.tw+'"]'+(b.dataset.k?'[data-k="'+b.dataset.k+'"]':''):""})()`);
        if (!sel || !(await padA(sel))) await P(0, 200); await C.sleep(400) } };
    const toRoute = async () => { await visit(); for (let i = 0; i < 4 && (await scr()) !== 'route'; i++) { if (!(await padA('#cr170root [data-cr="route"]'))) await P(1, 400); await C.sleep(400) } await visit(); return (await scr()) === 'route' };
    const start = async k => { await toRoute(); for (let i = 0; i < 3; i++) { await visit(); await padA(k === 'wild' ? '#cr170root [data-cr="fight"][data-k="wild"]' : `#cr170root [data-cr="prep"][data-k="${k}"]`); await C.sleep(700);
        if (k !== 'wild' && (await scr()) === 'prep') { preps++; await padA('#cr170root [data-cr="go"]'); await C.sleep(700) } if ((await scr()) === 'battle') return true }
      if (process.env.DBG170) { console.log('    STUCK', await J(`JSON.stringify({ae:document.activeElement&&document.activeElement.outerHTML.slice(0,120),pf:(document.querySelector(".hz-pf")||{}).outerHTML,dlg:[...document.querySelectorAll("#dlg,.overlay,.hz-help,[role=dialog]")].filter(e=>e.getClientRects().length).map(e=>e.id+"."+e.className+":"+e.textContent.slice(0,80)),mode,n:st.cr170.routes.monte_popa.n,last:HZcr170.state().scr,toasts:(window.__toasts||[]).slice(-4)})`), C.exc.slice(-3), C.cons.slice(-3));       const s2 = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(ROOT, 'out', 'ov169', 'cr_stuck.png'), Buffer.from(s2.result.data, 'base64')) }
      return false };
    let preps = 0, multi = 0;
    const want = (ph, okk) => { if (okk) return; miss[ph] = (miss[ph] | 0) + 1; if (miss[ph] === 4) noPad.push(ph) };
    /* one fight, pad only. opts: {catch:true} press X (Invitar) first; {rotate:true} free relevo after each right answer (for Cadena) */
    const fight = async (opts = {}) => { let combo = false, n = 0;
      for (; n < 120; n++) {
        const evo = await J('!!document.getElementById("crEvoOk")'); if (evo) { await shot('evo'); await padA('#crEvoOk'); continue }
        const s = await S(); if (process.env.DBG170) console.log('   fight', JSON.stringify(s)); if (!s.ph) return { end: 'none', s }; if (s.team > 1) multi++;
        if (['win', 'caught', 'flee', 'lose', 'ran'].includes(s.ph)) { await C.sleep(700); return { end: s.ph, combo } }
        if (s.ev.some(e => /combo:cadena/.test(e)) && !combo) { combo = true; await shot('combo') }
        if (s.ph === 'choose' || (s.ph === 'resolve' && s.nf == null)) {
          if (opts.catch && s.mode === 'wild') { await P(2, 500); continue }
          if (opts.rotate && s.free && s.team > 1 && !combo) { await P(3, 250); const to = (s.lead + 1) % s.team; if (!(await padA(`#cr170root [data-cr="relevo"][data-i="${to}"]`))) noPad.push('relevo'); continue }
          want('frase', await padA('#cr170root [data-cr="frase"]')); continue }
        if (s.ph === 'resolve') { want('next', await padA('#cr170root [data-cr="next"]')); continue }
        if (s.ph === 'ask') { want('pick', await padA(`#cr170root [data-cr="pick"][data-k="${s.k}"]`)); continue }
        if (s.ph === 'invite') { await C.sleep(300); want('reply', await padA(`#cr170root [data-cr="reply"][data-k="${s.inv}"]`)); continue }
        if (s.ph === 'odds') { await shot('catch'); want('throw', await padA('#cr170root [data-cr="throw"]')); await C.sleep(2200); continue }
        if (s.ph === 'stay') { want('back', await padA('#cr170root [data-cr="back"]')); continue }
        await C.sleep(300) }
      return { end: 'stuck', n } };
    try {
      await C.load(file, {});
      for (let i = 0; i < 80; i++) { if (await C.ev('!!(window.HZ169fok&&window.HZcr170)')) break; await C.sleep(500) }
      await C.sleep(1500);
      /* ---------- old wild fights on a save with no starter ---------- */
      const old = await J(`(async()=>{wildEncounter();await new Promise(r=>setTimeout(r,900));const o={mode,battle:!!(typeof battle!=="undefined"&&battle&&battle.active),cr:!!document.getElementById("cr170root"),sp:battle&&battle.foe?battle.foe.sp:null};try{battle.active=false;toWorld()}catch(_){}return JSON.stringify(o)})()`);
      check('C1 a save with no starter keeps the old wild fight (startBattle, old 13 species only)', old.mode === 'battle' && old.battle && !old.cr && old.sp != null && old.sp < 13, old);
      /* spies: answers to the coach, clips played */
      await C.ev(`(()=>{window.__ans=[];const B=HZbr90,a0=B.ans;B.ans=function(id,L,ok,kind,n){if(/^(m:|cr:)/.test(String(id))&&document.getElementById("cr170root"))__ans.push([String(id),L,ok,kind,n]);return a0.apply(this,arguments)};
        window.__play=[];const p0=window.HZplaySeq;window.HZplaySeq=function(l){if(document.getElementById("cr170root"))__play.push([].concat(l).map(x=>[x,HZvoiced(x)]));return p0.apply(this,arguments)};
        window.__toasts=[];const tt0=toast;toast=function(t){__toasts.push(String(t).slice(0,80));return tt0.apply(this,arguments)};window.__timers=0;const si=window.setInterval;window.setInterval=function(){if(document.getElementById("cr170root"))__timers++;return si.apply(this,arguments)};return 1})()`);
      /* ---------- 11 slice flow, pad only ---------- */
      await C.ev('HZparche122()'); await C.sleep(1500);
      await P(13, 300);
      let viaHub = await padA('#cr170hub [data-crh="route"]'); await C.sleep(600);
      if (!(await J('!!document.querySelector("#cr170root[data-scr=starter]")'))) { viaHub = false; await C.ev('HZcr170.open()'); await C.sleep(600) }
      await shot('starter');
      const st0 = await padA('#cr170root [data-cr="pick"][data-id="tucan"]'); await C.sleep(600);
      const starter = await J('JSON.stringify({s:st.cr170.starter,team:st.cr170.team,scr:HZcr170.state().scr})');
      const results = []; let caught = 0, fights = 0;
      for (let i = 0; i < 4; i++) { if (!(await start('wild'))) { results.push('nostart'); continue } const r = await fight({ catch: i === 0 }); results.push(r.end); fights++; if (r.end === 'caught') caught++ }
      await toRoute();
      const before5 = await J('JSON.stringify(st.cr170.routes.monte_popa)');
      await start('rival');
      const rivalWho = await J('HZcr170.state().S&&HZcr170.state().S.who');
      const rv = await fight({}); results.push('rival:' + rv.end); await toRoute();
      /* more wild fights (Tití and Trancón are now seen, so they can show up) until the team has 3 */
      for (let i = 0; i < 14 && (await J('Object.keys(st.cr170.own).length')) < 3; i++) { if (!(await start('wild'))) continue; const r = await fight({ catch: true }); results.push(r.end); if (r.end === 'caught') caught++ }
      await toRoute();
      const team = await J('JSON.stringify({team:st.cr170.team,own:Object.keys(st.cr170.own),r:st.cr170.routes.monte_popa})');
      /* team screen via Y, Barriodex via RB */
      await P(3, 600); const teamScr = await J('HZcr170.state().scr'); await shot('team');
      await P(5, 500); const dexScr = await J('HZcr170.state().tab'); await shot('dex'); await P(1, 500);
      /* the Reto: Seño Yolanda (Cangrejo Azul Lv 5, Trancón Lv 5, Falso Amigo Lv 6) */
      await start('leader');
      const yol = await J('JSON.stringify((()=>{const S=HZcr170.state().S;return S?{who:S.who,foes:S.foes.map(f=>[f.id,f.lv,f.form]),team:S.team.map(m=>m.id)}:null})())');
      await shot('battle3');
      const yr = await fight({});
      const relevoBtn = await J('!!document.querySelector("#cr170root [data-cr=relevoO],#cr170root [data-cr=relevo]")'); await shot('reto');
      const beaten = await J('JSON.stringify({b:st.cr170.beaten,phase:HZcr170.state().S&&HZcr170.state().S.phase})');
      check('11 Slice flow (pad only): pick a starter, 5 route fights (fight 5 = El Pelao, picked on the pre-fight screen), catch at least one, 3 creatures owned with one partner, beat Seño Yolanda (Cangrejo Azul 5, Trancón 5, Falso Amigo 6), her Reto in st.cr170.beaten',
        st0 && starter.s === 'tucan' && fights === 4 && JSON.parse(before5 && typeof before5 === 'string' ? before5 : JSON.stringify(before5)).n === 4 && rivalWho === 'El Pelao' && rv.end === 'win' && caught >= 1 && team.own.length >= 3 && team.team.length === 1 && team.r.cleared &&
        yol && yol.who === 'Seño Yolanda' && JSON.stringify(yol.foes) === '[["cangrejo",5,2],["trancon",5,1],["falso",6,1]]' && yr.end === 'win' && !!beaten.b.yolanda && !noPad.length,
        { viaHub, starter, results, caught, team, yol, yr, beaten, noPad, before5 });
      check('11b pad: Y opens Tu equipo from the route, RB switches to the Barriodex tab', teamScr === 'team' && dexScr === 'dex', { teamScr, dexScr });
      check('6b live: every fight is one partner (no relevo buttons); trainer fights open the pre-fight pick (their types first)', multi === 0 && !relevoBtn && preps >= 2, { multi, relevoBtn, preps });
      /* ---------- 8 logging ---------- */
      const ans = await J('JSON.stringify(__ans)');
      const bat = ans.filter(a => /^m:/.test(a[0])), cat = ans.filter(a => /^cr:/.test(a[0]));
      check('8 Logging: every battle pick reaches HZbr90.ans with opts 4 (kind cold / help), every catch reply with opts 3 (kind prod / audio); no luck kind',
        bat.length >= 10 && cat.length >= 1 && bat.every(a => a[4] === 4 && ['cold', 'help'].includes(a[3])) && cat.every(a => a[4] === 3 && ['prod', 'audio'].includes(a[3])) && !ans.some(a => /luck|suerte/.test(a[3])),
        { bat: bat.length, cat: cat.length, kinds: [...new Set(ans.map(a => a[3] + '/' + a[4]))] });
      /* ---------- 9 rules ---------- */
      const lint = require('./lint_banned.js').lint(html).length;
      const crLint = require('./lint_banned.js').lint(RT + DATA).length;
      const play = await J('JSON.stringify(__play)');
      const opts = await J(`JSON.stringify((()=>{const K=CR170core;const out=[];for(const sp of CR170DATA.species.filter(s=>s.live!==false))(sp.replies||[]).forEach(r=>out.push(r[0]));return out})())`);
      const enOpt = opts.filter(t => /\b(the|you|is|are|what|and|of|to|for|with|this|that|yes)\b/i.test(t));
      const notype = !/createElement\(["'](input|textarea)|<input|<textarea|contenteditable|speechSynthesis|getUserMedia|SpeechRecognition|setInterval\(/.test(RT);
      const tim = await J('window.__timers');
      check('9 Rules: no typing inputs, no mic, no device TTS, no timers (no setInterval in the slice); lint_banned passes on the page and on the slice; only voice-map lines go to HZplaySeq; every reply option is Spanish',
        notype && !lint && !crLint && play.every(c => c.every(x => x[1])) && !enOpt.length && tim === 0, { lint, crLint, bad: play.filter(c => !c.every(x => x[1])).slice(0, 3), enOpt, tim });
      /* ---------- 3 live: evolution by mark (escalera mark source), shown as a moment ---------- */
      const ev = await J(`(async()=>{HZescalera.addMarkSource(i=>i===0?2:0);await new Promise(r=>setTimeout(r,3500));const t=HZcr170._t;const lv=t.lv("tucan");
        const i=t.idx("tucan");st.pxp[i]=Math.max(st.pxp[i]|0,40);const f0=t.form("tucan"),m=t.mark(1);HZcr170.team("team");await new Promise(r=>setTimeout(r,900));
        const ov=!!document.getElementById("crEvoOk");return JSON.stringify({lv,f0,m,f1:t.form("tucan"),lv1:t.lv("tucan"),ov})})()`);
      await shot('evo'); await C.ev('(()=>{const b=document.getElementById("crEvoOk");if(b)b.click();return 1})()');
      check('3b live: Tucán at Lv 4+ with step 1 at ✓ (or ★) evolves (form 2 / 3, level capped by form), with the evolution overlay', ev.m >= 2 && ev.f1 >= 2 && ev.lv1 <= [0, 4, 7, 10][ev.f1] && (ev.f1 === ev.f0 || ev.ov), ev);
      /* ---------- 10 fit ---------- */
      const probe = `new Promise(r=>setTimeout(()=>{const de=document.scrollingElement,v=document.getElementById("view"),R=document.getElementById("cr170root");
        const small=[...(R?R.querySelectorAll("*"):[])].filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType===3&&/[A-Za-z0-9áéíóúñ]/.test(n.nodeValue))&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.trim().slice(0,20));
        /* zoomed #view (ts1/ts2): newer Chromium already reports visual rects, older ones report unzoomed ones; scale only in the old case */
        const z=parseFloat(getComputedStyle(v).zoom)||1,vis=R?Math.abs(R.getBoundingClientRect().height-R.offsetHeight*z)<2:true;
        const rb=R?R.getBoundingClientRect().bottom*(vis?1:z):9999;
        r({over:de.scrollHeight>innerHeight+1||rb>innerHeight+1||(R&&R.scrollHeight>R.clientHeight+2),rb:Math.round(rb),small:small.slice(0,4),scr:R&&R.dataset.scr})},700))`;
      const screens = {
        battle3: `HZcr170.fight("leader")`,
        catch: `(()=>{HZcr170.fight("wild");const S=HZcr170.state();const b=document.querySelector('#cr170root [data-cr="invitar"]');if(b)b.click();const r=document.querySelector('#cr170root [data-cr="reply"]');if(r)r.click()})()`,
        ask: `(()=>{HZcr170.fight("leader");const b=document.querySelector('#cr170root [data-cr="frase"]');if(b)b.click()})()`,
        team: `HZcr170.team("team")`, dex: `HZcr170.dex()`, route: `HZcr170.route()`, starter: `HZcr170.starter()`, prep: `HZcr170.prep("leader")`,
      };
      const vbad = [];
      for (const ts of ['', 'ts1', 'ts2']) {
        await C.ev(`document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}")` : ''}`);
        for (const [nm, js] of Object.entries(screens)) { const r = await J(`(async()=>{try{${js}}catch(e){return JSON.stringify({err:e.message})}return JSON.stringify(await ${probe})})()`); if (r.err || r.over || r.small.length) vbad.push([ts || 'default', nm, r]) }
      }
      await C.ev('document.body.classList.remove("ts1","ts2")');
      check('10 Fit: battle with 3 foes, a question, the catch odds, partner + corral, Barriodex with kits, the pre-fight pick, route and starter fit 1280x800 at default / ts1 / ts2, no scroll, nothing under 12 px', !vbad.length, vbad.slice(0, 4));
      const clips = await J(`JSON.stringify(Object.keys(CR170DATA.v170).filter(k=>k[0]!=="_").map(k=>[k,HZcr170._t.clip(k)]))`);
      check('P3 live: each v170 voice key (13) resolves to an embedded clip', clips.length >= 13 && clips.every(c => c[1]) && clips.some(c => c[0] === '¡Qué pena con usted!'), clips.filter(c => !c[1]));
      check('L9 no page errors', !C.exc.length, C.exc.slice(0, 3));
    } finally { C.close() }
  }
  console.log('\ncr170a_test: ' + ok.length + ' ok, ' + fail.length + ' failed');
  if (fail.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(1) });
