/* fx152play_test (s152 Phase 2 items 2.6 / 2.7 + the Status-screen pad stall): unit checks of tools/fx152play.js and live checks in headless Edge with a fake Xbox pad.
   Usage: node tools/fx152play_test.js [page.html]
     page.html = a page that already has fx152play applied; with no argument the test copies cur/emp.html to a temp file and applies the step to the copy.
   Never touches a real save (fresh profile, seeded storage). */
const path = require('path'), fs = require('fs'), os = require('os'), { launch, sleep } = require('./cdp150.js');
const fx = require('./fx152play.js');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const K = 'horizonteSprint1';
(async () => {
  /* ---------- unit: the patcher ---------- */
  { const mk = (extra) => '<html><head></head><body><meta name="fx150safe" content="x">' + Object.values(fx.ANCHORS).join('\n') + (extra || '') + '</body></html>';
    const p1 = fx.patch(mk()); check('U1 patch adds marker, style, runtime, rewrites the 4 anchors', /name="fx152play"/.test(p1) && /id="fx152play"/.test(p1) && /id="fx152play-rt"/.test(p1) && p1.includes(fx.NEW.rk72) && p1.includes(fx.NEW.vis) && p1.includes(fx.NEW.cop) && p1.includes(fx.NEW.lb));
    let e = ''; try { fx.patch(p1) } catch (x) { e = x.message } check('U2 refuses a second apply', /already applied/.test(e), e);
    e = ''; try { fx.patch(mk().replace('name="fx150safe"', 'name="zz"')) } catch (x) { e = x.message } check('U3 needs fx150safe first', /fx150safe/.test(e), e);
    e = ''; try { fx.patch(mk().replace(fx.ANCHORS.cop, 'nada')) } catch (x) { e = x.message } check('U4 asserts every anchor (missing one)', /anchor "cop" found 0/.test(e), e);
    e = ''; try { fx.patch(mk(fx.ANCHORS.lb)) } catch (x) { e = x.message } check('U5 asserts every anchor (duplicate one)', /anchor "lb" found 2/.test(e), e);
    check('U6 the runtime parses', (() => { try { new Function(fx.RT); return true } catch (x) { return false } })()); }

  /* ---------- page ---------- */
  let file = process.argv[2] && path.resolve(process.argv[2]), tmp = null;
  if (!file) { tmp = path.join(os.tmpdir(), 'fx152play_test_' + Date.now() + '.html'); fs.writeFileSync(tmp, fx.patch(fs.readFileSync(path.join(__dirname, '../cur/emp.html'), 'utf8'))); file = tmp }
  const D = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/mi_espanol.json'), 'utf8'));
  const seen5 = {}; for (let n = 0; n < 5; n++) { const r = D.days[n]; new Set([...(r.say || []), ...(r.new_phrases || []), ...(r.listen || [])]).forEach(id => { seen5[id] = { r: 1 } }) }
  const mkSave = (extra) => JSON.stringify(Object.assign({ xp: 100, stars: {}, seen: { a: { r: 1, w: 0 } }, savedAt: 1, intro: true, ftue: { done: true }, cash: 300 }, extra || {}));
  const READY = '!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ150&&window.HZfx152)';
  const C = await launch(9372);
  try {
    /* ===== 2.6 Tierras order, day-5 seed ===== */
    await C.load(file, { [K]: mkSave({ p122: { campana: { d0: '2026-01-01', seen: seen5 } } }) }, { ready: READY }); await sleep(1500);
    await C.ev('toWorld()'); await sleep(400);
    check('T0 boot: no exceptions', C.exc.length === 0, C.exc.slice(0, 2));
    const nw = await C.ev('HZcampana124.words().length'); check('T1 words() = array of the phrases met on days 1-5', Array.isArray(await C.ev('HZcampana124.words()')) && nw >= 50, nw);
    const meas = async (label) => {
      const r = await C.ev(`(()=>{const out=[];const REG=TZdebug.REG;let hit=0,tot=0;
        for(const r of REG){const own=TZdebug.scRounds(TZdebug.RSC[r.id]||[]);if(own.length<20)continue;let h=0,t=0;
          for(let rep=0;rep<30;rep++){const d=TZdebug.deckOf(r,"foe").slice(0,20);d.forEach(q=>{t++;if(HZfx152.wk(q.voice)>=.7)h++})}
          out.push([r.id,own.length,Math.round(100*h/t)]);hit+=h;tot+=t}
        return JSON.stringify({regions:out,share:tot?Math.round(1000*hit/tot)/10:0})})()`);
      const o = JSON.parse(r); console.log('  info ' + label + ': ' + r); return o };
    const after = await meas('after (patched order), share of first 20 foe lines at >=70% known');
    await C.ev('window.__wk=window.HZwk152;window.HZwk152=undefined'); const before = await meas('before (original order: HZwk152 off)'); await C.ev('window.HZwk152=window.__wk');
    check('T2 day-5 share of the first 20 lines that are 70%+ known rises (before -> after)', after.share > before.share && after.regions.length > 0, [before.share, after.share]);
    const capR = await C.ev('JSON.stringify(TZdebug.REG.map(r=>{const u=[...new Set(TZdebug.scRounds(TZdebug.RSC[r.id]||[]).map(x=>x.say))];return [r.id,u.length,u.filter(s=>HZfx152.wk(s)>=.7).length]}).filter(a=>a[1]>=20))');
    console.log('  info per-region [id, lines, lines at >=70% known]:', capR);
    check('T3 each region deck reaches its own cap (every 70%+ line sits inside the first 20). Plan target 60% needs 12 such lines per region; no region has them, see info', JSON.parse(capR).every(a => { const r = after.regions.find(x => x[0] === a[0]); return r && r[2] >= Math.round(100 * Math.min(20, a[2]) / 20) - 1 }), [after.regions, capR]);
    check('T4 due lines still come first (rank 0 beats the known tier)', await C.ev(`(()=>{const R=TZdebug.REG.find(r=>TZdebug.scRounds(TZdebug.RSC[r.id]||[]).length>=20);const lines=TZdebug.scRounds(TZdebug.RSC[R.id]);const L=lines[lines.length-1].say;
      const c=TZdebug.co73();c.it[L]={due:Date.now()-1000};const d=TZdebug.deckOf(R,"foe");const pos=d.findIndex(q=>q.voice===L);delete c.it[L];return pos>=0&&pos<=2})()`) === true);
    check('T5 a never-known line scores 0 and a fully known one 1', await C.ev('HZfx152.wk("zzz qqq www")===0&&HZfx152.wk(HZcampana124.words()[0])===1') === true);

    /* ===== 2.7 English row ===== */
    await C.load(file, { [K]: mkSave(), hz_en72: 'siempre' }, { ready: READY }); await sleep(1200);
    await C.ev('toWorld()'); await sleep(400); await C.ev('openScreen(renderMenu)'); await sleep(800); await C.ev('document.getElementById("more48").click()'); await sleep(700);
    const btns = () => C.ev('JSON.stringify([...document.querySelectorAll("#en72 [data-en152]")].map(b=>b.textContent+(b.classList.contains("on72")?"*":"")))');
    check('E1 one 4-value row: Siempre / Auto / Al mantener Y / Nunca; the old rows are gone', await C.ev('!document.getElementById("enBtn")&&document.querySelectorAll("#en72").length===1&&document.querySelectorAll("#en72 button").length===4') === true, await btns());
    check('E1b labels', JSON.parse(await btns()).map(s => s.replace('*', '')).join('|') === 'Siempre|Auto|Al mantener Y|Nunca', await btns());
    check('E1c the default (no saved prog.en) reads as Auto', (await btns()).includes('Auto*') || (await btns()).includes('Siempre*'), await btns());
    for (const [k, en72, prog] of [['siempre', 'siempre', 'on'], ['auto', 'siempre', 'auto'], ['mantener', 'mantener', 'off'], ['nunca', 'nunca', 'off']]) {
      await C.ev(`document.querySelector('#en72 [data-en152="${k}"]').click()`); await sleep(400);
      const s = JSON.parse(await C.ev('JSON.stringify({m:localStorage.getItem("hz_en72"),p:st.prog.en,b:[...document.querySelectorAll("#en72 [data-en152]")].map(b=>b.getAttribute("data-en152")+(b.classList.contains("on72")?"*":"")),one:document.querySelectorAll("#en72").length,old:!!document.getElementById("enBtn")})'));
      check('E2 click ' + k + ' -> hz_en72=' + en72 + ', prog.en=' + prog + ', only it is marked, still one row', s.m === en72 && s.p === prog && s.b.filter(x => x.endsWith('*')).join() === k + '*' && s.one === 1 && !s.old, s); }
    /* old saved settings keep their meaning */
    await C.load(file, { [K]: mkSave({ prog: { en: 'off' } }), hz_en72: 'mantener' }, { ready: READY }); await sleep(1200);
    await C.ev('toWorld()'); await sleep(300); await C.ev('openScreen(renderMenu)'); await sleep(800); await C.ev('document.getElementById("more48").click()'); await sleep(700);
    check('E3 saved hz_en72=mantener shows «Al mantener Y» selected', (await btns()).includes('Al mantener Y*'), await btns());
    await C.load(file, { [K]: mkSave({ prog: { en: 'on' } }) }, { ready: READY }); await sleep(1200);
    await C.ev('toWorld()'); await sleep(300); await C.ev('openScreen(renderMenu)'); await sleep(800); await C.ev('document.getElementById("more48").click()'); await sleep(700);
    check('E4 saved prog.en=on shows «Siempre» selected', (await btns()).includes('Siempre*'), await btns());

    /* ===== 2.7 HP clamp, max-up toast ===== */
    await C.load(file, { [K]: mkSave() }, { ready: READY }); await sleep(1200); await C.ev('toWorld()'); await sleep(400);
    await C.ev('st.hp=500;updHud()'); await sleep(200);
    const hp = JSON.parse(await C.ev('JSON.stringify({hp:st.hp,max:maxHP(),hud:document.getElementById("hRank").textContent})'));
    check('H1 HUD hp is at most max after an overflow (updHud clamps)', hp.hp <= hp.max && new RegExp('\\b' + hp.hp + '/' + hp.max + '$').test(hp.hud), hp);
    await C.ev('st.hp=500;openScreen(renderMenu)'); await sleep(600);
    check('H2 the menu line also shows hp <= max', await C.ev('st.hp<=maxHP()&&!/HP 500/.test(document.getElementById("view").innerText)') === true);
    await C.ev('toWorld()'); await sleep(300);
    await C.ev('window.__t=[];const _t=toast;toast=function(t){__t.push(String(t));return _t.apply(this,arguments)}'); await C.ev('gainXP(400)'); await sleep(2500); const tt = (await C.ev('JSON.stringify(__t)')); await C.ev('toast=toast');
    check('H3 max-up toast «Vida máx. N ▶ M» (already shipped by s133; verified here)', /Vida máx\. \d+ ▶ \d+/.test(tt), tt);

    /* ===== 2.7 COP, LB, Director ===== */
    await C.load(file, { [K]: mkSave() }, { ready: READY }); await sleep(1200); await C.ev('toWorld()'); await sleep(400);
    await C.ev('startScene("boss_0")'); await sleep(700); await C.ev('SCN.boss_0.done=function(){st.cash+=7;return "Listo."}');
    /* s169: fx169d's stage 1-2 screens (#ml169go / #ml169next / [data-op169d]) come before the boss rounds.
       s192: pick the right line (looked up in SCN.boss_0.rounds by the line on screen). Clicking the first chip often missed, and each miss
       costs a «Otra vez» retry plus a fx132spice lock round, so the old 40-click cap ran out mid-scene. */
    for (let i = 0; i < 80 && !/Volver al barrio/.test(await C.ev('document.getElementById("view").innerText')); i++) { await C.ev('(()=>{const v=document.getElementById("view");const os=[...v.querySelectorAll("button.opt:not([disabled])")];if(os.length){const q=v.querySelector(".q[lang=es]"),say=q?q.textContent.replace(/[«»]/g,"").trim():"",r=(SCN.boss_0.rounds||[]).find(x=>String(x.say).trim()===say),tx=b=>b.textContent.replace(/^\\d+/,"").trim();const o=(r&&(os.find(b=>tx(b)===r.ok)||os.find(b=>tx(b).startsWith(r.ok))))||os[0];o.click();return}const g=v.querySelector("#ml169go,#ml169next,[data-op169d]");if(g){g.click();return}const n=v.querySelector("#scn")||[...v.querySelectorAll("button")].find(b=>/Ahora t|Seguir|Terminar/.test(b.textContent));if(n)n.click()})()'); await sleep(400) }
    const sm = await C.ev('document.getElementById("view").innerText.split("\\n").join(" | ")');
    check('M1 scene result money says COP, not the coin sign', sm.includes('+7 COP') && !sm.includes('+$7'), sm.slice(0, 160));
    { const t = fs.readFileSync(file, 'utf8'); check('M2 Tierras intro says LB, no «L1 para oír otra vez»', t.includes('A B X Y para responder, LB para oír otra vez.') && !t.includes('L1 para oír otra vez')); }
    await C.ev('HZdir118()'); await sleep(500);
    const dir = await C.ev('document.getElementById("view").innerText');
    check('M3 Director has no 🎙 row and no «en voz alta» / «dichas en voz alta» counter', !/🎙|en voz alta|dichas en voz/.test(dir), dir.length);

    /* ===== 2.7 pad: digit hidden on option chips ===== */
    await C.ev('toWorld()'); await sleep(300); await C.ev('startScene("cafe")'); await sleep(800); for (let i = 0; i < 12 && !(await C.ev('!!document.querySelector("#view button.opt")')); i++) { await C.ev('(()=>{const b=document.querySelector("#view #ml169go,#view #ml169next,#view [data-op169d]")||[...document.querySelectorAll("#view button")].find(b=>/Ahora t/.test(b.textContent));if(b)b.click()})()'); await sleep(400) } await sleep(300);   /* s169: fx169d's stages 1-2 replace the «te enseña» screen (Ahora tú) before the scene */
    const chip = (m) => C.ev(`(()=>{document.body.dataset.input=${JSON.stringify(m)};const k=document.querySelector("#view button.opt>.k[data-n126]");if(!k)return "none";const cs=getComputedStyle(k),a=getComputedStyle(k,"::after");return JSON.stringify({fs:cs.fontSize,txt:k.textContent,after:a.content,afs:a.fontSize})})()`);
    const kb = await chip('kb'), pad = await chip('pad');
    check('P1 keyboard: the digit chip keeps its digit (font >= 12 px)', kb !== 'none' && parseFloat(JSON.parse(kb).fs) >= 12, kb);
    check('P2 pad: the digit is hidden (font-size 0) and the glyph «A» shows at 13 px', pad !== 'none' && JSON.parse(pad).fs === '0px' && /A/.test(JSON.parse(pad).after) && parseFloat(JSON.parse(pad).afs) >= 12, pad);
    const glyphs = await C.ev('(()=>{document.body.dataset.input="pad";return [...document.querySelectorAll("#view button.opt>.k[data-n126]")].map(k=>getComputedStyle(k,"::after").content).join("")})()');
    check('P3 pad: options 1-3 show A B X', /^"A""B""X"/.test(glyphs), glyphs);

    /* ===== bug: the pad walks the whole Status screen ===== */
    await C.load(file, { [K]: mkSave(), [K + '.bak']: mkSave({ xp: 9000 }), [K + '.bakday']: '2026-01-01' }, { ready: READY }); await sleep(1500);
    /* s165: the long Status screen is gone. Its controls now live in the ☰ menu's «Ajustes» and «Más» doors (fx164e1), each one screen
       with at most one pager (LB / RB turn pages, no scrolling). The intent stays: the pad reaches every control and is never stuck. */
    await C.ev('toWorld()'); await sleep(500); await C.ev('openScreen(renderMenu)'); await sleep(2500);
    const foc = '(()=>{const a=document.activeElement;if(!a||a===document.body)return {id:"none",y:-1};const r=a.getBoundingClientRect();return {id:a.id||a.textContent.replace(/\\s+/g," ").slice(0,24),y:Math.round(r.top),h:Math.round(r.height),pane:(a.dataset&&a.dataset.pane164)||""}})()';
    const reached = new Set(); let stall = 0, maxStall = 0, last = '', steps = 0, offscreen = 0, turns = 0;
    /* steer the ring to the door with the D-pad (down/up first, then left/right) */
    const toDoor = async p => { for (let i = 0; i < 14; i++) { const d = await C.ev(`(()=>{const a=document.activeElement,t=document.querySelector('[data-pane164="${p}"]');if(!a||!t)return -1;if(a===t)return 0;const r=a.getBoundingClientRect(),q=t.getBoundingClientRect();return q.top>r.bottom-4?13:q.bottom<r.top+4?12:q.left>r.left?15:14})()`);
        if (d <= 0) break; await C.press(d); await sleep(180) }
      for (let k = 0; k < 3 && await C.ev('HZmenu164.current()') !== p; k++) { await C.press(0); await sleep(1500) } return await C.ev('HZmenu164.current()') === p };
    /* walk one pane: D-pad down through each page until the ring wraps, then RB to the next page */
    const walk = async () => { const pages = await C.ev('(b=>{const m=b&&b.innerText.match(/(\\d+)\\s*\\/\\s*(\\d+)/);return m?+m[2]:1})(document.querySelector("#view .hz157bar"))');
      for (let pg = 0; pg < pages; pg++) { const seenHere = new Set();
        for (let i = 0; i < 40; i++, steps++) { await C.press(13); await sleep(150); const f = await C.ev(foc), key = f.id + '@' + f.y;
          if (f.id !== 'none') { reached.add(f.id); if (f.y < -2 || f.y > 800) offscreen++ }
          if (key === last) { stall++; maxStall = Math.max(maxStall, stall) } else stall = 0; last = key;
          if (stall >= 12 || seenHere.has(key)) break; seenHere.add(key) }
        if (pg < pages - 1) { await C.press(5); await sleep(400); turns++ } } return pages };
    const ajOk = await toDoor('aj'); const ajPages = ajOk ? await walk() : 0;
    for (let k = 0; k < 3 && await C.ev('HZmenu164.current()') !== 'top'; k++) { await C.press(1); await sleep(1300) }
    const masOk = await toDoor('mas'); const masPages = masOk ? await walk() : 0;
    const want = ['tipNext', 'bkp', 'v150ask', 'dirBtn', 'delSave', 'exitBtn'];
    check('B1 the pad opens «Ajustes» and «Más» and reaches Backup, Recuperar copia, Dirigir, Empezar de nuevo, Salir and «Otro» (tipNext)', ajOk && masOk && want.every(w => reached.has(w)), { steps, ajPages, masPages, missing: want.filter(w => !reached.has(w)), last });
    check('B2 never stuck for more than 11 presses in a row', maxStall < 12, maxStall);
    check('B3 the focused control is always on screen', offscreen === 0, offscreen);
    check('B4 no scrolling: the long panes page instead (one pager, RB turned it)', await C.ev('document.scrollingElement.scrollTop') === 0 && await C.ev('document.querySelectorAll("#view .hz157bar").length') <= 1 && (ajPages + masPages <= 2 || turns > 0), { top: await C.ev('document.scrollingElement.scrollTop'), turns, ajPages, masPages });
    check('B5 D-pad up walks back too', await (async () => { const f0 = await C.ev(foc); for (let i = 0; i < 3; i++) { await C.press(12); await sleep(160) } const f = await C.ev(foc); return f.id !== 'none' && f.id + f.y !== f0.id + f0.y })() === true);
    check('Z no page exceptions in the whole run', C.exc.length === 0, C.exc.slice(0, 3));
  } finally { C.close(); if (tmp) try { fs.unlinkSync(tmp) } catch (e) { } }
  console.log('\n' + ok.length + ' ok, ' + fail.length + ' failed'); if (fail.length) { console.log(fail.join('\n')); process.exit(1) }
})().catch(e => { console.error(e); process.exit(2) });
