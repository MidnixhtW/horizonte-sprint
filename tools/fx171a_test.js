/* fx171a_test (s171 declutter pass): unit checks of tools/fx171a.js + fx171a_rt.js, and with a page argument live checks in headless Edge
   (fake Xbox pad, fresh save in a throwaway profile):
   O  the opening with Emily is a centred scene card with her portrait; replies are Spanish only, the prompt keeps its sub-line; fits ts0-2
   N  one next-step prompt on the map: no header «Siguiente paso» chip, no travel chip, the quest pill is there; X walks and the pill says
      «Te llevo · N pasos · B para» (no walking toast); B stops and the pill goes back
   T  a next-step toast raised while a full screen is open waits and shows once the map is back
   K  locked places are softened (the dim fill is drawn soft); nothing unlocks
   D  «Más detalles» is off the menu; HZdetalles162c opens La escalera; El Director's «pace» bark no longer repeats the campaign step
   Usage: node tools/fx171a_test.js [page.html] [port]   (default port 9867; fx171a uses 9861-9869) */
const fs = require('fs'), path = require('path');
const fx = require('./fx171a.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx171a_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 600) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
function done() { console.log(`\nfx171a_test: ${ok.length} ok, ${fail.length} fail`); process.exit(fail.length ? 1 : 0) }
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all, no raw warm-brown fills', !/font(-size)?:[^;}]*?\b(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS.replace(/(width|height|top|left|gap|margin|padding|radius|blur)[^;}]*/g, '')) && !/transition:\s*all/.test(fx.CSS + RT) && !/#(4a3520|50352a|43301f|2e2016)/i.test(fx.CSS + RT));
  check('U3 new text avoids banned words, señora/doña Rina, ILR', !(fx.CSS + RT + fx.EDITS.map(e => e[1]).join('')).split('\n').filter(l => !/^\s*(\/\*|\*)/.test(l)).some(l => /(?<![\wáéíóúñ])(parce|vosotros|vale(?! (más|la pena))|zumo|ILR)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina/i.test(l)));
  const mk = extra => '<html><head></head><body><script id="fx169b_rt"></script><script id="fx169c_rt"></script>' + fx.EDITS.map(e => e[0]).join('\n') + (extra || '') + '</body></html>';
  check('U4 patch needs fx169b/c, applies once, refuses a second run, a duplicate anchor throws', (() => {
    try { fx.patch('<html><head></head><body>' + fx.EDITS.map(e => e[0]).join('\n') + '</body></html>', RT); return false } catch (e) { if (!/after fx169b/.test(e.message)) return false }
    const p = fx.patch(mk(), RT); if (!p.includes(fx.MARK) || !p.includes('<script id="fx171a_rt">') || p.includes(fx.EDITS[0][0])) return false;
    try { fx.patch(p, RT); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { fx.patch(mk(fx.EDITS[0][0]), RT); return false } catch (e) { return /more than once/.test(e.message) } })());
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) return done();
  const html = fs.readFileSync(file, 'utf8'), n = t => html.split(t).length - 1;
  check('P1 the built page carries fx171a once', n('<script id="fx171a_rt">') === 1 && n(fx.MARK) === 1 && n('<style id="fx171a">') === 1);
  check('D3 El Director\'s «pace» bark no longer says the campaign step (it says a barrio line)', n('tu día de La Campaña te espera') === 0 && n(require('./zz180scrub.js').stripJS(fx.EDITS[0][1])) === 1);   /* zz180scrub strips the edit's trailing comment in the shipped page */
  check('O6 (s172t) the 9 s story offer asks HZofferHold171a at its call site (dirOffer is private)', n(fx.EDITS[1][1]) === 1 && n('HZofferHold171a()') === 1);
  const { launch, sleep } = require('./cdp150.js');
  const C = await launch(+(process.argv[3] || 9867));
  const J = async js => { const r = await C.ev(js, 120000); try { return JSON.parse(r) } catch (e) { return r } };
  const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ171aok&&window.HZ169bok)';
  const VIS = 'const vis=e=>!!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden"&&getComputedStyle(e).display!=="none");';
  try {
    await C.load(file, {}, { ready: READY }); await sleep(3000);
    /* O: the opening */
    for (const ts of ['', 'ts1', 'ts2']) {
      const o = await J(`(async()=>{${VIS}document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}");` : ''}await new Promise(r=>setTimeout(r,800));
        const sc=document.querySelector("#view .sc171a");if(!sc)return JSON.stringify({sc:false,mode});const r=sc.getBoundingClientRect();
        const opts=[...sc.querySelectorAll(".btn.hzi-opt")].filter(vis);
        const subs=opts.flatMap(b=>[...b.querySelectorAll("span,small,i,b")].filter(e=>!e.classList.contains("chip")&&!e.closest(".chip")&&vis(e)&&/[a-z]/i.test(e.textContent)));
        const img=sc.querySelector(".pt171a"),ln=sc.querySelector(".hzi-line"),en=ln&&ln.parentElement.querySelector(".hz-gl");
        const c=[...sc.children].filter(vis).map(e=>e.getBoundingClientRect());const top=Math.min(...c.map(x=>x.top)),bot=Math.max(...c.map(x=>x.bottom)),lft=Math.min(...c.map(x=>x.left)),rgt=Math.max(...c.map(x=>x.right));
        return JSON.stringify({sc:true,n:opts.length,subs:subs.map(e=>e.textContent),txt:opts.map(b=>b.innerText.replace(/\\s+/g," ").trim()),img:vis(img)&&Math.round(img.getBoundingClientRect().height),en:vis(en)&&en.textContent,
          cx:Math.round((lft+rgt)/2),cy:Math.round((top+bot)/2),h:Math.round(bot-top),w:Math.round(rgt-lft),sh:document.scrollingElement.scrollHeight,sw:document.scrollingElement.scrollWidth,off:[...document.querySelectorAll("#view button")].filter(b=>vis(b)&&(b.getBoundingClientRect().bottom>801||b.getBoundingClientRect().right>1281)).length})})()`);
      const tag = ts || 'default';
      check(`O1 ${tag}: the opening is a scene card with Emily's portrait`, o.sc && o.img >= 120, o);
      check(`O2 ${tag}: replies are Spanish only (no sub-line on any option), the prompt keeps its sub-line`, o.sc && o.n >= 2 && !o.subs.length && !o.txt.some(t => /\b(I'm|And you|thanks|Good|Hi)\b/.test(t)) && /How are you|love/i.test(o.en || ''), { subs: o.subs, txt: o.txt, en: o.en });
      check(`O3 ${tag}: the card uses the screen (centred, at least 60 % wide) and fits with no scroll`, o.sc && Math.abs(o.cx - 640) <= 60 && Math.abs(o.cy - 400) <= 140 && o.w >= 768 && o.sh <= 800 && o.sw <= 1280 && !o.off, o);
    }
    await C.ev('document.body.classList.remove("ts1","ts2")');
    for (let i = 0; i < 12 && await C.ev('mode!=="world"||(typeof dlgOpen!=="undefined"&&!!dlgOpen)'); i++) { await C.ev('__press(0,150)'); await sleep(900) }
    check('O4 A answers the opening and reaches the barrio', await C.ev('mode') === 'world', await C.ev('JSON.stringify({mode,dlg:typeof dlgOpen!=="undefined"&&!!dlgOpen,v:document.getElementById("view").innerText.replace(/\\s+/g," ").slice(0,200),d:(document.getElementById("dlg")||{}).innerText})'));
    await sleep(2500);
    /* a slow machine can raise a late intro line (Emily's «¡Día 1 de 30…»): close any dialog before the map checks */
    const clear = async () => { for (let i = 0; i < 12; i++) { const up = await C.ev('(typeof dlgOpen!=="undefined"&&!!dlgOpen)||mode!=="world"'); if (!up) break; await C.ev('__press(0,150)'); await sleep(700); if (i === 6) await C.ev('try{toWorld()}catch(_){};true') } await sleep(900) };
    /* s172t: the base page's 9 s story offer («¿Empezamos escuchando un cuento?») no longer lands on the barrio right after the opening */
    for (let i = 0; i < 8 && await C.ev('performance.now()<12000'); i++) await sleep(800);
    const o5 = await J(`JSON.stringify({mode,held:HZ171a.offerHeld||0,dlg:((document.getElementById("dlgTxt")||{}).textContent||"").slice(0,80),v:document.getElementById("view").innerText.replace(/\\s+/g," ").slice(0,80)})`);
    check('O5 (s172t) right after the opening no story offer covers the barrio', !/cuento/i.test(o5.dlg + ' ' + (o5.mode === 'world' ? '' : o5.v)), o5);
    await clear();
    /* N: one next-step prompt */
    const NS = `${VIS}const map=[...document.querySelectorAll("#world *")].filter(e=>vis(e)&&[...e.childNodes].some(n=>n.nodeType===3&&/Siguiente|pasos|B cancela/.test(n.textContent))).map(e=>e.id||e.className);`;
    const n0 = await J(`(()=>{${NS}const h=document.querySelector("#world .hud");return JSON.stringify({next:vis(document.getElementById("hudNext")),nav:vis(document.getElementById("navloc")),navInDom:!!document.getElementById("navloc"),obj:vis(document.getElementById("obj72")),nv:vis(document.getElementById("nv169b")),day:vis(document.getElementById("cp124chip")),hud:h.innerText.replace(/\\s+/g," "),map})})()`);
    check('N1 the header has the Nivel block and the day chip, no «Siguiente paso» chip; no travel chip; the quest pill is there', !n0.next && !n0.nav && n0.obj && n0.nv && n0.day && !/Siguiente paso/.test(n0.hud), n0);
    await clear(); await C.ev('__press(2,150)'); await sleep(1400);
    const n1 = await J(`(()=>{${NS}const t=[...document.querySelectorAll(".toast,#toast126")].filter(vis).map(e=>e.innerText);return JSON.stringify({aw:typeof autoWalk!=="undefined"&&autoWalk,obj:document.getElementById("obj72").innerText.replace(/\\s+/g," "),t,map,drop:HZ171a.dropped})})()`);
    check('N2 X walks you there; the quest pill says «Te llevo · N pasos · B para»; no walking toast; only the pill says it', n1.aw && /Te llevo · \d+ pasos? · B para/.test(n1.obj) && !n1.t.some(x => /Te llevo/.test(x)) && n1.drop >= 1 && n1.map.every(x => /obj72|t72|wk171a|^$/.test(x) || x === 'h96' || /g72/.test(x)), n1);
    await C.ev('__press(1,150)'); await sleep(900);
    const n2 = await J(`JSON.stringify({aw:typeof autoWalk!=="undefined"&&autoWalk,nav:!!st.nav,wk:!!document.querySelector("#obj72 .wk171a"),obj:document.getElementById("obj72").innerText.replace(/\\s+/g," ")})`);
    check('N3 B stops the walk (the hidden travel chip still cancels it); the pill shows the step again', !n2.aw && !n2.nav && !n2.wk && /Siguiente|Día 1/.test(n2.obj), n2);
    /* T: next-step toasts wait for the map */
    const MSG = '¡Eso! Ahora háblale a alguien. · Now talk to someone nearby.';
    await C.ev('openScreen(renderMenu)'); await sleep(1500);
    await C.ev(`toast(${JSON.stringify(MSG)})`); await sleep(700);
    const t1 = await J(`(()=>{${VIS}return JSON.stringify({mode,t:[...document.querySelectorAll(".toast,#toast126")].filter(vis).map(e=>e.innerText)})})()`);
    check('T1 over a full screen the next-step toast does not show', t1.mode !== 'world' && !t1.t.some(x => /Ahora háblale/.test(x)), t1);
    await C.ev('toWorld()');
    let t2 = null; for (let i = 0; i < 8; i++) { await sleep(500); t2 = await J(`(()=>{${VIS}return JSON.stringify({mode,t:[...document.querySelectorAll(".toast,#toast126")].filter(vis).map(e=>e.innerText)})})()`); if (t2.t.some(x => /Ahora háblale/.test(x))) break }
    check('T2 back on the map it shows', t2.mode === 'world' && t2.t.some(x => /Ahora háblale/.test(x)), t2);
    /* K: locked places soften */
    await C.ev('P.x=7;P.y=31;true'); await sleep(1500);
    const k = await J('JSON.stringify({soft:HZ171a.soft,locked:BUILD.filter(b=>!bOpen(b)).length,caf:bOpen(BUILD.find(b=>b.id==="lounge"))})');
    check('K1 a locked place is drawn with the soft dim and stays locked', k.soft > 0 && k.locked > 0 && k.caf === false, k);
    /* D: Más detalles */
    await C.ev('openScreen(renderMenu)'); await sleep(2000);
    const d1 = await J(`(()=>{${VIS}return JSON.stringify({b:!!document.getElementById("mdb162c"),t:/Más detalles/.test(document.getElementById("view").innerText)})})()`);
    check('D1 the ☰ menu has no «Más detalles» door', !d1.b && !d1.t, d1);
    await C.ev('HZdetalles162c()'); await sleep(1500);
    const d2 = await J('JSON.stringify({esc:!!document.getElementById("esc169fGo"),t:document.getElementById("view").innerText.slice(0,200),old:/Puntaje Horizonte|Camino al brindis|\\/\\s*1000/.test(document.getElementById("view").innerText)})');
    check('D2 HZdetalles162c opens La escalera (no old numbers)', d2.esc && !d2.old, d2);
    check('X1 no page errors', !C.exc.length, C.exc.slice(0, 3));
  } catch (e) { check('live run', false, String(e && e.stack || e)) } finally { C.close() }
  done();
})();
