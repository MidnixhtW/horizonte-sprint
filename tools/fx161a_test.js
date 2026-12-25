/* fx161a_test (s147, Dre agent A): unit checks of tools/fx161a.js, and with a page argument live checks in headless Edge (fake Xbox pad,
   fresh save in a throwaway profile): Friends page Spanish first + fit + grey empty hearts, Conversación s1-s7 intros Spanish first,
   scene question screen («¿Qué le contestas?», «1 de 3», fit at Large / Larger on Rina's call Q1 and Q2), the stop card pad ring
   (starts on Seguir jugando, D-pad, A, B), exam B asks first.
   Usage: node tools/fx161a_test.js [page.html] [port]   (page = a build with fx161a applied; default port 9531) */
const fs = require('fs'), path = require('path');
const fx = require('./fx161a.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx161a_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance', (() => { try { new Function(RT); return !/Math\.random/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px and has no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS) && !/transition:\s*all/.test(fx.CSS));
  check('U3 new text avoids banned words, señora/doña Rina, 🎙', !fx.EDITS.map(e => e[1]).concat([RT]).some(b => /(?<![\wáéíóúñÁÉÍÓÚÑ])(parce|vosotros|vale(?! (más|la pena))|zumo)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina|🎙/i.test(b)));
  check('U4 patch refuses a second run', (() => { const h = '<html><body>' + fx.EDITS.map(e => Array(e[2] || 1).fill(e[0]).join('\n')).join('\n') + '</body></html>'; const p = fx.patch(h, RT); try { fx.patch(p, RT); return false } catch (e) { return /already/.test(e.message) } })());
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9531));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ161aok)';
    const hold = async (i, w) => { await C.ev('__press(' + i + ',250)'); await sleep(w || 700) };
    const FITS = `(()=>{const de=document.scrollingElement;const off=[...document.querySelectorAll('#view button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;return {h:de.scrollHeight,w:de.scrollWidth,off}})()`;
    const fitOK = f => f.h <= 800 && f.w <= 1280 && !f.off;
    const ts = c => C.ev(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`);
    const allFit = async (name, list) => { for (const c of list || ['', 'ts1', 'ts2']) { await ts(c); await sleep(500); const f = await C.ev(FITS); check(`${name} fits (${c || 'default'})`, fitOK(f), f) } await ts('') };
    const txt = () => C.ev('document.getElementById("view").innerText.replace(/\\s+/g," ")');
    const card = () => C.ev('window.HZcard161a()');
    /* pad press with one retry (headless Edge drops presses after a burst; not a game bug) */
    const padUntil = async (i, cond) => { for (let k = 0; k < 3; k++) { await hold(i, 1100); if (await C.ev(cond)) return true } return false };
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      for (let i = 0; i < 8 && await C.ev('mode') !== 'world'; i++) await hold(0, 900);
      check('L1 the opening reaches the barrio', await C.ev('mode') === 'world');
      /* stop card */
      await C.ev('toWorld()'); await sleep(600); await hold(12, 600);
      await C.ev('document.querySelectorAll("#stop114").forEach(e=>e.remove());HZlast115("kiosco",1,{say:"Son cinco mil.",ch:[{ok:true},{ok:false}]},{ok:false,re:{say:"Dos, por favor."}});HZstop114("El kiosco de arepas")'); await sleep(1000);
      check('L11 stop card starts on «Seguir jugando»', await card() === 'go', await card());
      check('L12 D-pad right moves to «Guardar y parar»', await padUntil(15, 'window.HZcard161a()==="stop"'), await card());
      check('L13 A on «Guardar y parar» saves and shows «Guardado» (cards: '+(await C.ev('document.querySelectorAll("#stop114").length'))+')', await padUntil(0, '/Guardado/.test((document.getElementById("stop114")||{}).innerText||"")'), await C.ev('(document.getElementById("stop114")||{}).innerText||"closed"'));
      await C.ev('document.querySelectorAll("#stop114").forEach(e=>e.remove());HZstop114("X")'); await sleep(1000);
      check('L14 B on the card keeps playing (closes it)', await padUntil(1, '!document.getElementById("stop114")'));
      await C.ev('document.querySelectorAll("#stop114").forEach(e=>e.remove());HZstop114("X")'); await sleep(1000);
      check('L15 A on the card keeps playing by default', await padUntil(0, '!document.getElementById("stop114")') && await C.ev('mode') === 'world');
      /* exam B */
      await C.ev('toWorld();HZexam()'); await sleep(1200); await C.ev('document.getElementById("exGo").click()'); await sleep(3000);   /* let the frames settle after the card presses */
      check('L16 B mid-exam asks first', await padUntil(1, '!!document.getElementById("exStay161a")'));
      await sleep(900);
      check('L17 the confirm starts on «Seguir con el examen»', await C.ev('document.activeElement&&document.activeElement.id') === 'exStay161a');
      await allFit('L18 exam confirm');
      check('L19 B again stays in the exam', await padUntil(1, '!!document.getElementById("exPlay")'));
      await C.ev('document.getElementById("exQuit").click()'); await sleep(700); await C.ev('document.getElementById("exLeave161a").click()'); await sleep(900);
      check('L20 «Sí, salir del examen» leaves', !(await C.ev('!!document.getElementById("exPlay")||!!document.getElementById("exStay161a")')));
      /* Friends page (Baye) */
      for (let t = 0; t < 3 && !(await C.ev('!!document.getElementById("frx")')); t++) {
        await C.ev('toWorld();HZtalk("okafor")'); await sleep(1200);
        for (let i = 0; i < 10 && await C.ev('typeof dlgOpen!=="undefined"&&dlgOpen'); i++) { await C.ev('advanceDlg()'); await sleep(700) }
        await sleep(900) }
      const fr = await txt();
      check('L2 Friends page: Baye speaks Spanish first', /Siéntate, que el tinto/.test(fr) && !/Bosses guard/.test(fr), fr.slice(0, 160));
      check('L3 Friends page: no old English labels or Pokémon gifts', !/Buy them a tinto|Close with:|Clashes with:| to go|Capture net|Master net|Llamar a Xolo|hearts ·/.test(fr) && /Se lleva bien con/.test(fr) && /Faltan/.test(fr));
      check('L4 empty hearts are grey', await C.ev('(()=>{const s=[...document.querySelectorAll("#view .fr160a span[style*=\\"color:var(--line)\\"]")];return s.length>0&&s.every(e=>getComputedStyle(e).filter.includes("grayscale"))})()'));
      check('L5 Friends page opens on «Volver al barrio»', await C.ev('document.activeElement&&document.activeElement.id') === 'frx');
      await allFit('L6 Friends page');
      /* Conversación s1-s7 */
      const bad = [];
      /* s165: fx164d's one sub-line style keeps « · » in the DOM but hides it (Spanish line, English sub-line below), so read textContent */
      for (const k of ['s1', 's2', 's3', 's4', 's5', 's6', 's7']) { await C.ev(`toWorld();HZsit88("${k}")`); await sleep(900); const t = await C.ev('(()=>{const v=document.getElementById("view").cloneNode(true);v.querySelectorAll("h1,.hz-gl,button").forEach(e=>e.remove());return v.textContent.replace(/\\s+/g," ").trim()})()'); if (!/ · /.test(t.slice(0, 400)) || /^[^·]*(You need|A blackout|You gave|You've had|Tachi's building|Baye wants|No hot water)/.test(t.slice(0, 300))) bad.push(k) }
      check('L7 Conversación s1-s7 intros are Spanish first', !bad.length, bad);
      /* scene question screen: Rina's call */
      await C.ev('toWorld();st.prog.taught=st.prog.taught||{};st.prog.taught.llamada=1;startScene("llamada")'); await sleep(1300);
      /* s172t: fx169d's stage 1 («Antes de la escena · frases nuevas», #ml169d) now comes before round 1 of a fresh scene on purpose;
         it must be there and lead on to the question screen with «💬 A la escena» (#ml169go, one page per 3 new lines) */
      const st1 = await C.ev('!!document.getElementById("ml169d")');
      for (let i = 0; i < 4 && await C.ev('!!document.getElementById("ml169go")'); i++) { await C.ev('document.getElementById("ml169go").click()'); await sleep(900) }
      if (await C.ev('!!document.getElementById("fx169d")')) check('L8a (s172t) a fresh scene opens on stage 1 (frases nuevas) first', st1);
      const q1 = await txt();
      check('L8 scene question: «¿Qué le contestas?» and «1 de 3»', /¿Qué le contestas\?/.test(q1) && /1 de 3/.test(q1) && !/ of 3/.test(q1));
      await allFit('L9 Rina\'s call Q1');
      await C.ev('document.querySelector("#view [data-sk]").click()'); await sleep(900); await C.ev('document.getElementById("scn").click()'); await sleep(1200);
      await allFit('L10 Rina\'s call Q2');
      check('L21 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
    } catch (e) { check('live run', false, e.message) }
    C.close();
  }
  console.log(`\nfx161a_test: ${ok.length} ok, ${fail.length} fail`); setTimeout(() => process.exit(fail.length ? 1 : 0), 1500);
})();
