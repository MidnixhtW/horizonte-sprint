/* fx158a_test (s144, Dre agent A): unit checks of tools/fx158a.js, and with a page argument live checks in headless Edge
   (fake Xbox pad, fresh save in a throwaway profile): opening -> Día 1 Escucha on the pad, Árbol distractors, «Remember it» aids,
   Cazapalabras pictures and Spanish-first text, HUD fits 1280 px with long chips, Libreta and Cazapalabras fit at default and Large text.
   Usage: node tools/fx158a_test.js [page.html] [port]   (page = a build with fx158a applied; default port 9501) */
const fs = require('fs'), path = require('path');
const fx = require('./fx158a.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx158a_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance', (() => { try { new Function(RT); return !/Math\.random/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px and has no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS) && !/transition:\s*all/.test(fx.CSS));
  check('U3 every new Spanish UI line avoids banned Costeño words', !fx.EDITS.some(([, b]) => /\b(parce|vosotros|vale|zumo)\b/i.test(b)));
  check('U4 no «señora Rina» / «doña Rina»', !fx.EDITS.some(([, b]) => /(señora|doña) Rina/i.test(b)));
  { const w = {}; new Function('window', RT)(w); const m = w.HZmem158a([{ k: 'Picture it', t: 'asks “"Do you know?"?” Someone' }, { k: 'Lesson hook', t: 'Yo always ends in -o.' }, { k: 'Letter link', t: '“canci” and “componen” both start with C.' }], { q: 'Ellos ___ una canción.', why: 'Present, ellos/ustedes: componen.' });
    check('U5 aids: doubled quotes cleaned, yo hook and cut letter link dropped', m.length === 1 && m[0].t === 'asks “Do you know?” Someone', m);
    check('U6 Árbol table: t01.2 keeps «¡Ajá! Todo bien, ¿y ustedes?» out of the wrong options', w.HZok158a('t01', 2).includes('¡Ajá! Todo bien, ¿y ustedes?') && !w.HZok158a('t04', 0).length) }
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9501));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZmem158a)';
    const hold = async (i, w) => { await C.ev('__press(' + i + ',250)'); await sleep(w || 500) };
    const txt = () => C.ev('(document.getElementById("view").innerText||"").replace(/\\s+/g," ")');
    const fits = () => C.ev(`(()=>{const de=document.scrollingElement;const sc=[...document.querySelectorAll('*')].filter(e=>{const cs=getComputedStyle(e);return /(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+2&&e.getClientRects().length}).length;
      const off=[...document.querySelectorAll('button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;return {h:de.scrollHeight,w:de.scrollWidth,sc,off}})()`);
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500); await C.send('Page.bringToFront');
      /* opening: Emily's three lines on A, then the world */
      for (let i = 0; i < 6 && await C.ev('mode') !== 'world'; i++) await hold(0, 900);
      check('L1 the opening reaches the barrio on A presses', await C.ev('mode') === 'world');
      /* Day 1 Escucha and Árbol, opened from La Campaña's day screen (the walk there is covered by the playthrough) */
      const openStep = async v => { await C.ev('toWorld()'); await sleep(400); await C.ev('HZcampana124(1)'); await sleep(1200);
        await C.ev(`(()=>{const b=document.querySelector('#view button[data-cp=open][data-v=${v}]');if(b)b.click()})()`); await sleep(1500) };
      await openStep('escucha');
      await C.ev('(()=>{const b=document.querySelector("#view button[data-cp=nogot]");if(b)b.click()})()'); await sleep(800);
      { const t = await txt(), got = await C.ev('!!document.querySelector("#view button[data-cp=got]")'), foc = await C.ev('(document.querySelector("#view .hz-pf")||document.activeElement||{}).textContent||""');
        check('L2 Escucha: after «No le entendí» only ▶ Siguiente is left and has the focus', /Escucha/.test(t) && !got && /Siguiente/.test(foc), foc.trim().slice(0, 30));
        check('L3 Escucha: no doubled «Next» sub-line on ▶ Siguiente', !/· next Next/.test(t), t.slice(0, 160)); }
      const D = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'mi_espanol.json'), 'utf8')), t01 = D.trees.find(t => t.id === 't01'), w = {}; new Function('window', RT)(w);
      const badA = [];let seenA = 0;
      for (let round = 0; round < 6; round++) { await openStep('arbol');
        for (let k = 0; k < 6; k++) { const q = await C.ev('(()=>{const s=document.querySelector("#view .q108");return s?s.textContent.replace(/[«»]/g,"").trim():""})()');
          const os = await C.ev('[...document.querySelectorAll("#view .opts button.opt")].map(b=>b.textContent.replace(/^\\s*[0-9A-C]\\s*/,"").trim())');
          if (!os || !os.length) break; const qi = t01.questions.findIndex(x => x.es === q);
          if (qi >= 0) seenA++;if (qi >= 0) os.forEach(o => { if (w.HZok158a('t01', qi).includes(o)) badA.push(qi + ' ' + o) });
          await C.ev('(()=>{const b=document.querySelector("#view .opts button.opt");if(b)b.click()})()'); await sleep(700);
          await C.ev('(()=>{const b=[...document.querySelectorAll("#view button")].find(b=>/Seguir/.test(b.textContent));if(b)b.click()})()'); await sleep(700) } }
      check('L4 Árbol Día 1 (6 rounds) never offers an accepted reply as a wrong option', seenA >= 12 && !badA.length, { seenA, bad: badA.slice(0, 3) });
      /* Tu historia (Día 7): A on a recall line is «Ya la dije», never the English toggle */
      await C.ev('toWorld()'); await sleep(400); await C.ev('HZcampana124(7)'); await sleep(1200);
      await C.ev('(()=>{const b=document.querySelector("#view button[data-cp=open][data-v=historia]");if(b)b.click()})()'); await sleep(1200);
      await C.ev('(()=>{const b=[...document.querySelectorAll("#view button")].find(b=>/de memoria/.test(b.textContent));if(b)b.click()})()'); await sleep(1000);
      { const first = await C.ev('(()=>{const L=[...document.querySelectorAll("#view .win button")].filter(b=>b.getClientRects().length);return L.length?L[0].textContent.replace(/\\s+/g," ").trim():""})()');
        check('L10 Tu historia: the first button on a recall line is «Ya la dije»', /Ya la dije/.test(first), first.slice(0, 30)); }
      /* aids */
      const aids = await C.ev(`(()=>{let q=0,hk=0,ll=0;ITEMS.forEach(it=>{const a=memAid(it,it.wrong&&it.wrong[0]);a.forEach(o=>{if(/“"|"”/.test(o.t))q++;if(o.k==="Lesson hook"&&/yo\\b[^.]*-o/i.test(o.t)&&/ellos|ustedes|tú form|nosotros/i.test(it.why||""))hk++;if(o.k==="Letter link"&&/“canci”/.test(o.t))ll++})});return {q,hk,ll}})()`);
      check('L5 «Remember it»: no doubled quotes, no yo hook on other persons, no «canci»', !aids.q && !aids.hk && !aids.ll, aids);
      /* HUD with long chips */
      await C.ev('toWorld()'); await sleep(800);
      const hud = await C.ev(`(()=>{const g=id=>document.getElementById(id);if(g("cp124chip"))g("cp124chip").textContent="🗺 Día 12 · Parte 1 · paso 4/4";if(g("p122chip"))g("p122chip").textContent="🎖 125 FP · 160 sembradas";
        const m=[...document.querySelectorAll(".hud.win button")].filter(b=>b.getClientRects().length).map(b=>b.getBoundingClientRect().right);return {w:document.scrollingElement.scrollWidth,max:Math.round(Math.max(...m))}})()`);
      check('L6 HUD stays inside 1280 px with long chips (no sideways scroll)', hud.w <= 1280 && hud.max <= 1280, hud);
      /* Cazapalabras + Libreta fit, pictures */
      for (const ts of ['', 'ts1']) {
        await C.ev(`document.body.classList.remove('ts1','ts2');${ts ? `document.body.classList.add('${ts}')` : ''}`); await sleep(800);
        await C.ev('HZcaza()'); await sleep(2000);
        const f = await fits(), t = await txt();
        check(`L7 Cazapalabras ${ts || 'default'} fits, Spanish first`, f.h <= 800 && f.w <= 1280 && !f.sc && !f.off && /Aquí cae cada palabra/.test(t), f);
        await C.ev('toWorld()'); await sleep(500); await C.ev('HZlibreta()'); await sleep(1500);
        const g = await fits(); check(`L8 Libreta ${ts || 'default'} fits`, g.h <= 800 && g.w <= 1280 && !g.sc && !g.off, g);
        await C.ev('toWorld()'); await sleep(500);
      }
      check('L9 no page errors', !C.exc.length, C.exc.slice(0, 2));
    } finally { C.close() }
  }
  console.log(`\nfx158a_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})();
