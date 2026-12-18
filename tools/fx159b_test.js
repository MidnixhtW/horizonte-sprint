/* fx159b_test (s145, Dre agent B): unit checks of tools/fx159b.js, and with a page argument live checks in headless Edge
   (fake Xbox pad, fresh save in a throwaway profile): the Parche hub at Larger text, Boceto draw screen at every size,
   Hackeo / Sin red / Doblaje answer screens at Large and Larger text, Confianza and Vitrina at Larger text,
   «¿Qué ves?» shows a new picture before asking it, the drill frame is Spanish first.
   Usage: node tools/fx159b_test.js [page.html] [port]   (page = a build with fx159b applied; default port 9512) */
const fs = require('fs'), path = require('path');
const fx = require('./fx159b.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx159b_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance', (() => { try { new Function(RT); return !/Math\.random/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px and has no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS) && !/transition:\s*all/.test(fx.CSS));
  check('U3 new Spanish avoids banned words, no 🎙, no «señora/doña Rina»', !fx.EDITS.some(([, b]) => /\b(parce|vosotros|vale|zumo)\b|🎙|(señora|doña) Rina/i.test(b)));
  check('U4 every anchor differs from its replacement', fx.EDITS.every(([a, b]) => a !== b));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9512));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZfit159b)';
    const hold = async (i, w) => { await C.ev('__press(' + i + ',250)', 20000).catch(() => 0); await sleep(w || 700) };
    const size = async t => { await C.ev(`document.body.classList.remove('ts1','ts2');${t ? `document.body.classList.add('${t}')` : ''}`); await sleep(1400) };
    const fit = () => C.ev(`(()=>{const de=document.scrollingElement;const sc=[...document.querySelectorAll('#view *')].filter(e=>{const cs=getComputedStyle(e);return /(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+2&&e.getClientRects().length}).length;
      const off=[...document.querySelectorAll('#view button')].filter(e=>{if(!e.getClientRects().length||e.closest('.hz157off'))return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281||r.top<-1)}).length;return {h:de.scrollHeight,w:de.scrollWidth,sc,off}})()`, 20000);
    const good = m => m && m.h <= 800 && m.w <= 1280 && !m.sc && !m.off;
    const click = sel => C.ev(`(()=>{const b=document.querySelector(${JSON.stringify(sel)});if(b){b.click();return 1}return 0})()`);
    const mod = id => C.ev(`(()=>{toWorld();HZparcheMods.find(m=>m.id===${JSON.stringify(id)}).open();return 1})()`);
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500); await C.send('Page.bringToFront');
      for (let i = 0; i < 8 && await C.ev('mode') !== 'world'; i++) await hold(0, 900);
      check('L1 the opening reaches the barrio on A presses', await C.ev('mode') === 'world');
      /* hub */
      for (const t of ['', 'ts1', 'ts2']) { await size(t); await C.ev('toWorld();HZparcheHub();1'); await sleep(2400);
        /* s165: one pager is the rule now (fx164e1): locked advanced tiles (x164e1) are listed once by rank, so they are not counted;
           every open module is on screen or on a page of the ONE visible pager (LB / RB), never behind a hidden bar */
        const m = await fit(), v = await C.ev(`(()=>{const all=[...document.querySelectorAll('#view .opts>button[data-mod]')].filter(b=>!b.classList.contains('x164e1'));const pg=b=>b.classList.contains('hz157off')||!!b.closest('.hz157off');return {n:all.length,vis:all.filter(b=>b.getClientRects().length&&!pg(b)).length,paged:all.filter(pg).length,bars:[...document.querySelectorAll('#view .hz157bar')].filter(b=>b.getClientRects().length).length}})()`);
        check(`L2 Parche hub fits at ${t || 'default'}`, good(m), m);
        if (t === 'ts2') check('L3 Larger text: every open module on screen or on a page of one visible pager, at least 3 per page', v.n > 3 && v.vis >= Math.min(3, v.n) && v.vis + v.paged === v.n && v.bars <= 1 && (v.paged === 0 || v.bars === 1), v) }
      /* pad: D-pad into the module grid, A opens a module */
      { await hold(13, 700); await hold(13, 700); await hold(13, 700); const f = await C.ev('(document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.mod)||""');
        await hold(0, 1800); const root = await C.ev('(()=>{const s=document.querySelector("#view>.stack");return s?(s.id||s.className):""})()');
        check('L4 Larger-text hub on the pad: D-pad reaches a module, A opens it', !!f && !/p122/.test(root), { f, root: String(root).slice(0, 40) }) }
      /* Boceto draw screen */
      for (const t of ['', 'ts1', 'ts2']) { await size(t); await mod('sketch'); await sleep(1500); await click('#bc-root .btn.gold'); await sleep(1600);
        const m = await fit(), f = await C.ev('(document.activeElement||{}).id||""'), sw = await C.ev('[...document.querySelectorAll("#bc-root .bc-sw")].map(b=>getComputedStyle(b).backgroundColor).join("|")');
        const word = await C.ev('(()=>{const w=document.querySelector("#bc-root .bc-word");if(!w)return 0;const r=w.getBoundingClientRect();return r.top>=0&&r.bottom<=800?1:0})()');
        check(`L5 Boceto draw screen fits at ${t || 'default'}, the word is on screen, A starts on ▶ Escuchar`, good(m) && word && /bcPlay|bcPen/.test(f), { m, f, word });
        if (!t) check('L6 Boceto ink swatches show three different colours', new Set(String(sw).split('|')).size === 3, sw) }
      /* Hackeo answer screen */
      for (const t of ['ts1', 'ts2']) { await size(t); await mod('hack'); await sleep(1200); await click('#hk-root .btn.gold'); await sleep(1500);
        let worst = null; for (let k = 0; k < 3; k++) { await click('#hk-root .opts>button.opt'); await sleep(1100); const m = await fit(); if (!good(m)) worst = m; await click('#hk-next'); await sleep(1100) }
        check(`L7 Hackeo answer screens fit at ${t}`, !worst, worst || 'ok') }
      /* Sin red practice answer screen */
      for (const t of ['ts1', 'ts2']) { await size(t); await mod('boss'); await sleep(1500); await click('#sr122 .btn.gold'); await sleep(1500);
        await click('#sr-see'); await sleep(900); await click('#sr122 .opts>button'); await sleep(400); await click('#sr122 .opts>button'); await sleep(1500);
        const on = await C.ev('!!document.querySelector("#sr-next")'), m = await fit();
        check(`L8 Sin red answer screen fits at ${t}`, on && good(m), { on, m }) }
      /* Confianza, Vitrina at Larger text */
      await size('ts2');
      for (const id of ['confianza', 's129pesca', 'hack', 'det', 'pics', 'gente', 'boss']) { await mod(id); await sleep(2200); const m = await fit(); check(`L9 ${id} opens and fits at Larger text`, good(m), m) }
      /* Doblaje take at every size (two places done on a throwaway save) */
      await C.ev(`(()=>{const s=HZs108();s.done=s.done||{};['kiosco','casa'].forEach(k=>s.done[k]='2026-12-10');save();return 1})()`);
      for (const t of ['', 'ts1', 'ts2']) { await size(t); await mod('dub'); await sleep(1800); await click('#dj122 .opts>button'); await sleep(2200);
        await click('#dj122 .opts>button'); await sleep(1500); const m1 = await fit(); await click('#dj122 .btn.gold'); await sleep(1500); const m2 = await fit();
        const rec = await C.ev('!!document.querySelector("#dj122 [data-djr]")');
        check(`L10 Doblaje take and rating fit at ${t || 'default'}`, rec && good(m1) && good(m2), { rec, m1, m2 }) }
      /* ¿Qué ves? on a fresh album */
      await size(''); await mod('pics'); await sleep(1500); await hold(0, 1500); if (await C.ev('!!document.querySelector("#pcPlay")')) await click('#pcPlay'); await sleep(800);
      { const nw = await C.ev('!!document.querySelector("#pcNew")'), opts = await C.ev('document.querySelectorAll("#view .pcOpt").length'), f = await C.ev('(document.activeElement||{}).id||""');
        check('L11 ¿Qué ves?: a never-seen picture comes first as a 🆕 card (no options yet), A on «Listo»', nw && !opts && f === 'pcNew', { nw, opts, f });
        await hold(0, 1400); if (await C.ev('!!document.querySelector("#pcNew")')) await hold(0, 1400); /* one retry: headless Edge drops a press now and then */
        const o2 = await C.ev('document.querySelectorAll("#view .pcOpt").length'); check('L12 ¿Qué ves?: «Listo» then asks that picture', o2 === 3, { o2, t: (await C.ev('document.getElementById("view").innerText.replace(/\\s+/g," ")')).slice(0, 140) }) }
      /* drill frame */
      await C.ev('(()=>{ITEMS.slice(0,12).forEach(it=>st.seen[it.id]=1);save();toWorld();startDrill("pd");return 1})()'); await sleep(1800);
      { const t = await C.ev('document.getElementById("view").innerText.replace(/\\s+/g," ")');
        check('L13 drill frame is Spanish first (Práctica rápida, Ver opciones, no old English frame)', /Práctica rápida/.test(t) && /Ver opciones|Siguiente ▶/.test(t) && !/Choices are hidden\. Say|>Show choices|Show choices$/.test(t), t.slice(0, 160)) }
      await size('');
      check('L14 no page errors', !C.exc.length, C.exc.slice(0, 2));
    } finally { C.close() }
  }
  console.log(`\nfx159b_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})();
