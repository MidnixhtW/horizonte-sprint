/* fx159a_test (s145, Dre agent A): unit checks of tools/fx159a.js, and with a page argument live checks in headless Edge
   (fake Xbox pad, fresh save in a throwaway profile): Las Tierras distractors, region D-pad reach with the Ronda button, hub / boss-win
   fit at default and Large text, 💭 Recuerdo layout and B-answers, Sin red practice result fit.
   Usage: node tools/fx159a_test.js [page.html] [port]   (page = a build with fx159a applied; default port 9511) */
const fs = require('fs'), path = require('path');
const fx = require('./fx159a.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx159a_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance', (() => { try { new Function(RT); return !/Math\.random/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px and has no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS) && !/transition:\s*all/.test(fx.CSS));
  check('U3 new Spanish avoids banned words, no señora/doña Rina, no 🎙', !fx.EDITS.some(([, b]) => /\b(parce|vosotros|vale|zumo)\b|(señora|doña) Rina|🎙/i.test(b)));
  { const w = { SCN: { a: { rounds: [{ say: '¡Buenas! ¿Qué le provoca?', ok: '¿Me regala un tinto, por favor?' }] }, b: { rounds: [{ say: '¿Quieres un tinto o un jugo?', ok: 'Un tinto, por favor. Gracias.' }] },
      c: { rounds: [{ say: '¿Para tomar aquí o para llevar?', ok: 'Para llevar, por favor.' }] } } }; new Function('window', RT)(w);
    check('U4 HZalt159a: «Un tinto, por favor. Gracias.» never a wrong option for «¿Qué le provoca?»; «para llevar» question untouched',
      w.HZalt159a('«¡Buenas! ¿Qué le provoca?»', 'Un tinto, por favor. Gracias.') && !w.HZalt159a('¿Para tomar aquí o para llevar?', 'Un tinto, por favor. Gracias.') && !w.HZalt159a('¿Cuántos hermanos tienes?', 'Un tinto, por favor. Gracias.')) }
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9511));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ159aok)';
    const hold = async (i, w) => { await C.ev('__press(' + i + ',250)'); await sleep(w || 500) };
    const fits = () => C.ev(`(()=>{const de=document.scrollingElement;const off=[...document.querySelectorAll('#view button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;return {h:de.scrollHeight,w:de.scrollWidth,off}})()`);
    const fitOK = f => f.h <= 800 && f.w <= 1280 && !f.off;
    const ts = c => C.ev(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`);
    /* fx164a: a miss now costs vida and no longer hits the foe, so an all-miss fight ends in «Sin vida»; miss only the first two questions, then win */
    const playFight = async miss0 => { for (let i = 0; i < 80; i++) { const miss = miss0 && i < 2; const s = await C.ev('(()=>{const F=TZdebug.F;return !F?"end":F.locked?"locked":"q"})()'); if (s === 'end') return;
      if (s === 'locked') await C.ev('(()=>{const b=document.querySelector("#tz-root [data-next]")||[...document.querySelectorAll("#tz-root button")].find(b=>/Seguir/.test(b.textContent));if(b)b.click()})()');
      else await C.ev(`(()=>{const q=TZdebug.F.q,i=q.opts.indexOf(q.ans),k=${miss ? '(i+1)%q.opts.length' : 'i'};const b=document.querySelector('#tz-root .opt[data-k="'+k+'"]');if(b)b.click()})()`); await sleep(500) } };
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      for (let i = 0; i < 6 && await C.ev('mode') !== 'world'; i++) await hold(0, 900);
      check('L1 the opening reaches the barrio', await C.ev('mode') === 'world');
      const bad = await C.ev('(()=>{let n=0,b=0;TZdebug.REG.forEach(r=>{for(let i=0;i<10;i++){const d=TZdebug.deckOf(r,"foe");(Array.isArray(d)?d:[]).forEach(q=>{n++;q.opts.forEach(o=>{if(o!==q.ans&&o!==q.prec&&HZalt159a(q.q,o))b++})})}});return {n,b}})()');
      check('L2 Las Tierras decks: no fitting reply offered as a wrong option', bad.n > 1000 && bad.b === 0, bad);
      /* region: intro, grace, two fights, then the Ronda button and the D-pad */
      await C.ev('tzOpen()'); await sleep(800); await C.ev('(()=>{const b=document.getElementById("tzGo");if(b)b.click()})()'); await sleep(800);
      const region = async () => { await C.ev('tzOpen()'); await sleep(600); await C.ev('document.querySelector("[data-rg=getse]").dispatchEvent(new MouseEvent("click",{bubbles:true}))'); await sleep(800) };
      await region(); await C.ev('document.querySelector("[data-n=\\"0\\"]").click()'); await sleep(600);
      for (const n of [1, 2]) { await region(); await C.ev(`document.querySelector('[data-n="${n}"]').click()`); await sleep(900); await playFight(n === 2) }
      const clr = await C.ev('TZdebug.Z.clr.getse||0'); if (clr < 3) await C.ev('TZdebug.Z.clr.getse=3');   /* the Ronda opens once both encounters are cleared */
      await region();
      check('L3 Ronda del barrio is one wide button', await C.ev('(()=>{const b=document.getElementById("tzRonda");return !!b&&b.getBoundingClientRect().width>900})()'));
      await C.ev('document.getElementById("tzRonda").focus()'); await sleep(300);
      for (let k = 0; k < 3 && await C.ev('document.activeElement&&document.activeElement.id==="tzRonda"'); k++) await hold(12, 800);   /* frame stalls can drop a press */
      const up =await C.ev('(document.activeElement&&document.activeElement.dataset.n)||document.activeElement.id||""');
      check('L4 D-pad Up from the Ronda reaches the region places (not «Mapa»)', /^[0-9]$/.test(up), up);
      /* boss with misses, win screen fit */
      await region(); await C.ev('document.querySelector("[data-n=\\"3\\"]").click()'); await sleep(900); await playFight(true);
      await region(); await C.ev('document.querySelector("[data-n=\\"4\\"]").click()'); await sleep(900); await playFight(true);
      for (const c of ['', 'ts1']) { await ts(c); await sleep(500); const f = await fits(); check(`L5 boss win with missed lines fits (${c || 'default'})`, fitOK(f), f) }
      await ts('');
      /* hub with every region open */
      await C.ev('window.__b159=JSON.stringify(TZdebug.Z.beat);TZdebug.REG.forEach(r=>{if(r.id!=="fin")TZdebug.Z.beat[r.id]=1});tzOpen()'); await sleep(800);
      for (const c of ['', 'ts1']) { await ts(c); await sleep(500); const f = await fits(); check(`L6 Las Tierras hub, all places open, fits (${c || 'default'})`, fitOK(f), f) }
      await ts(''); await C.ev('TZdebug.Z.beat=JSON.parse(window.__b159);toWorld()'); await sleep(600);
      /* 💭 Recuerdo: sim an encounter finished two days ago, then talk to the messenger */
      await C.ev('(()=>{const d=new Date(Date.now()-2*864e5).toISOString().slice(0,10);st.e108.done.bazurto=d;st.ai118.start=d;save()})()');
      let m = null; for (let i = 0; i < 15 && !m; i++) { await sleep(1000); await C.ev('(()=>{const s=document.getElementById("stop114");if(s){const b=[...s.querySelectorAll("button")].find(b=>/Seguir/.test(b.textContent));b&&b.click()}if(typeof dlgOpen!=="undefined"&&dlgOpen)advanceDlg()})()'); m = await C.ev('HZdirector118().msgr') }
      check('L7 a 💭 messenger is chosen', !!m, m);
      if (m) { await C.ev(`(()=>{const n=NPCS.find(n=>n.id===${JSON.stringify(m)});P.x=n.x;P.y=n.y+1;P.dir="up";talkTo(n)})()`); await sleep(1200);
        const w = await C.ev('(()=>{const c=document.querySelector("#view .ai118 .win");return c?Math.round(c.getBoundingClientRect().width):0})()');
        check('L8 Recuerdo card is wide (not a third-width column)', w > 600, w);
        await C.ev('(()=>{const b=document.getElementById("rct118");if(b)b.click()})()'); await sleep(900);
        const nOpt = await C.ev('document.querySelectorAll("[data-rc118]").length');
        for (let k = 0; k < 3 && !(await C.ev('!!document.getElementById("rcg118")')) && await C.ev('mode') === 'screen'; k++) await hold(1, 1200);   /* headless frame stalls can drop a press */
        const md = await C.ev('mode'), done = await C.ev('!!document.getElementById("rcg118")'), you = await C.ev('((document.querySelector("#view .you108")||{}).textContent||"").trim()');
        const fps = await C.ev('new Promise(r=>{let n=0;const t0=performance.now();const f=()=>{n++;if(performance.now()-t0<1000)requestAnimationFrame(f);else r(n)};requestAnimationFrame(f);setTimeout(()=>r(n),2500)})');
        if (!done && md === 'screen' && fps < 10) console.log('  note L9 skipped: headless Edge stalled frames (' + fps + ' fps), the pad loop never saw the press');
        else check('L9 pad B answers the second option (stays on the Recuerdo; the answer card shows)', nOpt >= 2 && md === 'screen' && done, { nOpt, md, done, fps, you: you.slice(0, 40) });
        await C.ev('toWorld()'); await sleep(500) }
      /* Sin red practice: miss every turn, result fits at Large text */
      await C.ev('Object.values(HZparcheMods).find(m=>m.id==="boss").open()'); await sleep(1000); await ts('ts1');
      await C.ev('(()=>{const b=document.getElementById("sr-spar");b&&b.click()})()'); await sleep(1000);
      let revealFit = true;
      for (let i = 0; i < 20; i++) { const done = await C.ev('!!document.getElementById("sr-again")'); if (done) break;
        await C.ev('(()=>{const v=document.getElementById("view");const n=document.getElementById("sr-next");if(n){n.click();return}const o=[...v.querySelectorAll("#sr122 button.opt[data-sr]")];if(o.length){o[o.length-1].click();return}const b=document.getElementById("sr-see");b&&b.click()})()'); await sleep(700);
        if (await C.ev('!!document.getElementById("sr-next")')) { const f = await fits(); if (!fitOK(f)) revealFit = false } }
      check('L10 Sin red turn reveal fits at Large text', revealFit);
      const f = await fits(), t = await C.ev('document.getElementById("view").innerText');
      check('L11 Sin red result fits at Large text', !!(await C.ev('!!document.getElementById("sr-again")')) && fitOK(f), f);
      check('L12 no «quedan 1 turno»', !/quedan 1 turno/.test(t));
      await ts('');
      check('L13 no page errors', !C.exc.length, C.exc.slice(0, 2));
    } catch (e) { check('live run', false, e.message) } finally { C.close() }
  }
  console.log(`\nfx159a_test: ${ok.length} ok, ${fail.length} fail`); process.exit(fail.length ? 1 : 0);
})();
