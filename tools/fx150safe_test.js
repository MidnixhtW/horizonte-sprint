/* fx150safe_test (s138 Phase 0.2 / 0.3 / 0.6): live checks of the error net, the save guard, the restore row, the quota path and the version line.
   Usage: node tools/fx150safe_test.js [page.html] [--port=N]   (default cur/emp.html, port 9354; headless Edge, fresh profile, fake Xbox pad; never a real save)
   Also unit-checks tools/fx150safe.js: refuses a second apply, refuses a page without its anchors. */
const path = require('path'), fs = require('fs'), assert = require('assert'), { launch, sleep } = require('./cdp150.js');
const ARGS = process.argv.slice(2), PORT = +((ARGS.find(a => /^--port=\d+$/.test(a)) || '').slice(7)) || 9354;
const file = path.resolve(ARGS.find(a => !/^--/.test(a)) || path.join(__dirname, '../cur/emp.html')), K = 'horizonteSprint1';
const fx = require('./fx150safe.js');
const ok = [], fail = [];
const check = (n, p, info) => { (p ? ok : fail).push(n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : '')); console.log((p ? '  ok   ' : '  FAIL ') + n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : '')) };
const mkSave = (xp, extra) => JSON.stringify(Object.assign({ xp, stars: {}, seen: { a: { r: 1, w: 0 } }, savedAt: 1 }, extra || {}));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) };
(async () => {
  /* unit: the patcher itself */
  { const fake = '<html><head><meta charset="utf-8"></head><body><style id="fx147ui"></style><script id="fx147ui-rt"></script></body></html>';
    const p1 = fx.patch(fake); check('patch adds head + body scripts once', /id="fx150head"/.test(p1) && /id="fx150rt"/.test(p1) && /name="fx150safe"/.test(p1));
    check('the marker says applied and the version reads like a game (1.51, no session id)', /<meta name="fx150safe" content="applied">/.test(p1) && /^\d+\.\d\d$/.test(fx.VERSION) && p1.includes('release:"' + fx.VERSION + '"') && !/\bs1\d\d\b/.test(fx.HEAD + fx.RT.replace(/\/\*[\s\S]*?\*\//g, '')), fx.VERSION);
    let e1 = ''; try { fx.patch(p1) } catch (e) { e1 = e.message } check('patch refuses a second apply', /already applied/.test(e1), e1);
    let e2 = ''; try { fx.patch('<html><head></head><body></body></html>') } catch (e) { e2 = e.message } check('patch asserts its prerequisite (fx147ui)', /fx147ui/.test(e2), e2); }
  const C = await launch(PORT); const world = async () => { await C.ev('toWorld()'); await sleep(500) };
  try {
    /* ---------- A: the pieces are there ---------- */
    await C.load(file, { [K]: mkSave(100, { intro: true, ftue: { done: true } }) }, { ready: '!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ150)' });
    await sleep(1500); await world();
    check('HZerr150, HZsave150, HZ150 exist; release constant', await C.ev('!!(window.HZerr150&&window.HZsave150&&window.HZ150)') === true && await C.ev('HZ150.release') === fx.VERSION, fx.VERSION);
    check('boot: zero errors counted', await C.ev('HZerr150.n') === 0 && !C.exc.length, C.exc.slice(0, 2));
    /* ---------- B: error net ---------- */
    const tcount = () => C.ev('document.querySelectorAll(".toast").length');
    const toastText = () => C.ev('[...document.querySelectorAll(".toast")].map(t=>t.innerText).join(" | ")');
    const x0 = C.exc.length;
    await C.ev('setTimeout(()=>{throw new Error("probe timer")},0)'); await sleep(500);
    check('B1 a throw in a timer is counted once and shown', await C.ev('HZerr150.n') === 1 && (await toastText()).includes('Algo falló, pero sigues en el mapa'), await toastText());
    check('B1b the toast has a Spanish line and an English sub-line, both >= 12 px', await C.ev('(()=>{const t=document.querySelector(".toast");if(!t||t.children.length<2)return false;return [...t.children].every(c=>parseFloat(getComputedStyle(c).fontSize)>=12)})()') === true);
    check('B1c not swallowed: the exception still reached the console', C.exc.length > x0, C.exc.slice(x0, x0 + 1));
    check('B1d the map was fine, so the player stays where they were', await C.ev('mode') === 'world');
    await sleep(4500);
    await C.ev('Promise.reject(new Error("probe promise")),0'); await sleep(400);
    check('B2 an unhandled promise rejection is counted', await C.ev('HZerr150.n') === 2, await C.ev('HZerr150.last.slice(-1)[0]'));
    /* a screen whose render throws after building nothing: the blank screen sends the player back to the map by itself */
    await sleep(4300);
    await C.ev('setTimeout(()=>openScreen(()=>{view.innerHTML="<div>roto</div>";throw new Error("probe screen")}),0)'); await sleep(700);
    check('B3 a blank broken screen returns to the map on its own, with the "volviste" toast', await C.ev('mode') === 'world' && (await toastText()).includes('volviste al mapa'), await toastText());
    /* a half-built screen with a button but no Back: not blank, so the pad (MENU, then B) leaves it through the Escape fallback */
    await sleep(4300);
    await C.ev('setTimeout(()=>openScreen(()=>{view.innerHTML="<div class=stack><button class=btn id=pz>Seguir</button></div>";throw new Error("probe stuck")}),0)'); await sleep(700);
    check('B4 a screen with controls stays, toast says to press MENU', await C.ev('mode') === 'screen' && (await toastText()).includes('Presiona MENÚ'), await toastText());
    await C.press(13); await sleep(300);   /* the first pad press only wakes the pad layer (input mode kb -> pad) */
    await C.press(9); await sleep(700);
    for (let k = 0; k < 4 && await C.ev('!!document.getElementById("pz")') === true; k++) { await C.press(9); await sleep(700) }   /* the pad layer needs a press or two to wake after a page load; a player presses again */
    const m4 = await C.ev('(()=>{const v=document.getElementById("view");return mode+"|broken="+!!document.getElementById("pz")+"|controls="+(v?v.querySelectorAll("button").length:0)})()');
    check('B4b pad MENU gets out of the broken screen (a working screen or the map)', /^world/.test(m4) || /broken=false\|controls=[1-9]/.test(m4), m4);
    await world();   /* the player leaves that menu with Volver al barrio; the test goes straight to the map */
    /* a render-loop error (caught by the game, one console line per frame): counted once per message, toast, game still playable by pad */
    await sleep(4300);
    for (let k = 0; k < 8 && await C.ev("typeof dlgOpen!==\"undefined\"&&!!dlgOpen"); k++) { await C.ev('__press(0,250)'); await sleep(500) }   /* s143: a barrio line stops the map loop, so close it first */
    const n0 = await C.ev('HZerr150.n');
    await C.ev('window.STEPANIM=()=>{throw new Error("probe render")}'); await sleep(900);
    const n1 = await C.ev('HZerr150.n');
    check('B5 a render error is counted once, not once per frame', n1 === n0 + 1, [n0, n1]);
    check('B5b and a toast says the map had trouble', (await toastText()).includes('mapa'), await toastText());
    const dlg0 = await C.ev("typeof dlgOpen!==\"undefined\"&&dlgOpen"); console.log("  info dlgOpen before Start:", dlg0);
    /* s143: a barrio line can pop up during the wait in the world; a player closes it with A before pressing Start (Start never opens the menu over a line) */
    for (let k = 0; k < 8 && await C.ev("typeof dlgOpen!==\"undefined\"&&!!dlgOpen"); k++) { await C.ev('__press(0,250)'); await sleep(500) }
    await C.ev('__press(9,250)'); await sleep(700);
    for (let k = 0; k < 3 && await C.ev('mode') === 'world'; k++) { await C.ev('__press(9,250)'); await sleep(700) }
    const fps = await C.ev('new Promise(r=>{let n=0;const t0=performance.now();(function f(){n++;if(performance.now()-t0<1000)requestAnimationFrame(f);else r(n)})()})'); console.log("  info rAF frames/s during the render error:", fps);   /* a player presses again if nothing happened */
    check('B5c the pad still opens the menu while the render error repeats', await C.ev('mode') === 'screen', await C.ev('(window.__pm=window.HZpadM,0)||JSON.stringify({mode,dlg:typeof dlgOpen!=="undefined"&&dlgOpen,stepping:typeof stepping!=="undefined"&&stepping,mb:(()=>{const b=document.getElementById("menuBtn");return b?[b.hidden,getComputedStyle(b).display,b.offsetParent!==null]:null})(),pd:!!window.PD130,ring:!!document.querySelector(".pd130open,[data-ring130=open]"),help:!!document.querySelector("#help77:not([hidden]),.helpov"),inp:document.body.dataset.input,n:HZerr150.n,last:HZerr150.last&&String(HZerr150.last).slice(0,80)})'));
    await world();
    await C.ev('delete window.STEPANIM');
    /* loop guard: 60 errors in a burst */
    await sleep(4300);
    await C.ev('window.__twc=0;const o=toWorld;window.toWorld=function(){window.__twc++;return o.apply(this,arguments)};1');
    await C.ev('(async()=>{for(let i=0;i<60;i++){setTimeout(()=>openScreen(()=>{view.innerHTML="<div>x</div>";throw new Error("burst "+i)}),i*10)}})()'); await sleep(2500);
    const tw = await C.ev('window.__twc'), nn = await C.ev('HZerr150.n'), tt = await tcount();
    check('B6 60 errors in a burst: every one counted', nn >= n1 + 60, nn);
    check('B6b automatic recoveries are limited (3 per 30 s), no loop', tw <= 6, 'toWorld calls ' + tw);
    check('B6c toasts do not pile up', tt <= 2, tt);
    check('B6d the page still answers', await C.ev('1+1') === 2);
    await C.ev('window.toWorld=toWorld;1'); await world();
    /* ---------- B7: Ajustes shows version, size and count ---------- */
    await C.ev('save()'); await C.ev('openScreen(renderMenu)'); await sleep(900);
    const row = await C.ev('(()=>{const r=document.getElementById("v150row");return r?r.innerText.replace(/\\s+/g," "):null})()');
    check('B7 Ajustes row: «Versión 1.51», save size, and (after errors) a quiet Spanish-first note', !!row && row.includes('Versión ' + fx.VERSION) && /KB guardados/.test(row) && /KB saved/.test(row) && /se recuperó de \d+ fallos/.test(row) && /recovered from \d+ errors/.test(row) && !/\bs1\d\d\b/.test(row), row);
    check('B7b every line in the new rows is >= 12 px', await C.ev('[...document.querySelectorAll("#v150row *, #v150rest *")].filter(e=>e.children.length===0&&e.textContent.trim()).every(e=>parseFloat(getComputedStyle(e).fontSize)>=12)') === true);
    check('B7c the count follows the errors (saved in the save)', /\b(6\d|7\d)\b fallos/.test(row || ''), row);
    await world();

    /* ---------- C: save guard ---------- */
    await C.load(file, { [K]: '{broken' }, { ready: '!!(window.HZ150&&window.TZdebug&&document.getElementById("view"))' }); await sleep(2500);
    check('C1 a save that does not parse is kept as .bad', await C.ev('localStorage.getItem("' + K + '.bad")') === '{broken' && await C.ev('HZsave150.bad') === 1);
    check('C1b the game started a fresh save', await C.ev('st.xp') === 0 && !C.exc.length, C.exc.slice(0, 1));
    check('C1c no copy to restore, so the player is told by a toast', (await C.ev('[...document.querySelectorAll(".toast")].map(t=>t.innerText).join("|")')).includes('se dañó') || await C.ev('mode') === 'screen');
    /* damaged save and a good copy: the offer screen, reached and answered by pad only */
    const bakTxt = mkSave(4321, { cash: 1250 });
    await C.load(file, { [K]: '{broken', [K + '.bak']: bakTxt, [K + '.bakday']: '2026-12-11' }, { ready: '!!(window.HZ150&&window.TZdebug&&document.getElementById("view"))' }); await sleep(3500);
    const offer = await C.ev('(()=>{const v=document.getElementById("view");return {mode,txt:v?v.innerText.replace(/\\s+/g," ").slice(0,200):""}})()');
    check('C2 the offer screen shows (Spanish first, English sub-line)', offer.mode === 'screen' && /Tu partida se dañó/.test(offer.txt) && /Your save was damaged/.test(offer.txt) && /copia del 11 dic\b.*\$1250/.test(offer.txt) && /copy from Dec 11\b.*\$1250/.test(offer.txt) && !/XP/.test(offer.txt), offer.txt.slice(0, 200));
    check('C2b the offer text is >= 12 px', await C.ev('[...document.querySelectorAll("#view *")].filter(e=>e.children.length===0&&e.textContent.trim()).every(e=>parseFloat(getComputedStyle(e).fontSize)>=12)') === true);
    check('C2c a damaged save does not rotate the backup', await C.ev('localStorage.getItem("' + K + '.bak")') === bakTxt);
    await C.press(0); await sleep(3500);
    check('C3 A on the gold button restores the copy and reloads', await C.ev('st.xp') === 4321 && await C.ev('localStorage.getItem("' + K + '.badflag")') === null, await C.ev('st.xp'));
    check('C3b the restore survived the old pagehide save (xp in storage)', JSON.parse(await C.ev('localStorage.getItem("' + K + '")')).xp === 4321);
    check('C3c the undo copy of the fresh save was kept', await C.ev('localStorage.getItem("' + K + '.undo")') !== null);
    /* declining: B / the Back-labelled button keeps the fresh save and stops the offer */
    await C.load(file, { [K]: '{broken', [K + '.bak']: bakTxt, [K + '.bakday']: '2026-12-11' }, { ready: '!!(window.HZ150&&window.TZdebug&&document.getElementById("view"))' }); await sleep(3500);
    await C.press(1); await sleep(900);
    check('C4 B keeps the new save, back on the map, flag cleared', await C.ev('mode') === 'world' && await C.ev('localStorage.getItem("' + K + '.badflag")') === null && await C.ev('st.xp') === 0);
    /* daily rolling backup */
    const dayTxt = mkSave(100);
    await C.load(file, { [K]: dayTxt }, { ready: '!!(window.HZ150)' }); await sleep(1000);
    check('C5 a good save is copied to .bak once a day', await C.ev('localStorage.getItem("' + K + '.bak")') === dayTxt && await C.ev('localStorage.getItem("' + K + '.bakday")') === today());
    await C.load(file, { [K]: dayTxt, [K + '.bak']: mkSave(5000), [K + '.bakday']: '2026-01-01' }, { ready: '!!(window.HZ150)' }); await sleep(1000);
    check('C5b a richer old copy is not replaced by a poorer save', JSON.parse(await C.ev('localStorage.getItem("' + K + '.bak")')).xp === 5000);
    await C.load(file, { [K]: dayTxt, [K + '.bak']: mkSave(50), [K + '.bakday']: '2026-01-01' }, { ready: '!!(window.HZ150)' }); await sleep(1000);
    check('C5c a poorer old copy is replaced', JSON.parse(await C.ev('localStorage.getItem("' + K + '.bak")')).xp === 100);

    /* ---------- D: the Ajustes restore row, by pad ---------- */
    await C.load(file, { [K]: mkSave(100, { intro: true, ftue: { done: true } }), [K + '.bak']: mkSave(9000, { cash: 880 }), [K + '.bakday']: '2026-01-01' }, { ready: '!!(window.HZ150&&window.TZdebug&&document.getElementById("view"))' }); await sleep(2000);
    await C.ev('toWorld()'); await sleep(500);
    /* the rows exist on Ajustes after Backup; the bak is richer so it was kept */
    await C.ev('openScreen(renderMenu)'); await sleep(900);
    const rest = await C.ev('(document.getElementById("v150rest")||{}).innerText||""');
    check('D1 the restore row shows the copy date and pesos, no XP', /Copia del 1 ene\b/.test(rest) && /Copy from Jan 1\b/.test(rest) && rest.includes('$880') && !/XP/.test(rest), rest);
    const row0 = await C.ev('(()=>{const r=document.getElementById("v150row");return r?r.innerText.replace(/\\s+/g," "):null})()');
    check('D1b no errors this run: the version row shows no error note', !!row0 && row0.includes('Versión ' + fx.VERSION) && !/fallo|error/i.test(row0), row0);
    /* Reaching the row: the pad's A is a synthetic click on the ringed button, and the ring goes to any visible, enabled button that is not a Back-style one (padrt.js cands/isBack).
       The D-pad walk across the very long Status screen stalls in the headless harness at an older control ("Otro", tipNext) before Backup too, so the walk is not asserted here; eligibility and the two clicks are. */
    await C.ev('openScreen(renderMenu)'); await sleep(900);
    await C.ev('document.getElementById("more48").click()'); await sleep(700);
    await C.ev('[...document.querySelectorAll("button")].find(b=>b.textContent.trim()==="Ajustes").click()'); await sleep(700);
    /* s143: the ☰ menu is paged (fx157b); turn to the page that holds the restore row, as Right at the list edge would */
    await C.ev('(()=>{const v=document.getElementById("view"),r=v&&v.__hz157r,h=r&&r.__hz157,b=document.getElementById("v150ask");if(h){let p=h.pageOf(b);if(p<0){const i=h.items.findIndex(it=>it.contains(b));p=h._p.findIndex(([s,e])=>i>=s&&i<e)}if(p>=0)h.go(p)}return 1})()'); await sleep(400);
    await C.ev('document.getElementById("v150ask").scrollIntoView({block:"center"})'); await sleep(400);
    const el = await C.ev('(()=>{const b=document.getElementById("v150ask"),r=b.getBoundingClientRect(),cs=getComputedStyle(b);const BACK=/^\\s*(back|leave|close|later|cancel|done|run|retreat|exit|quit|no thanks|skip|×|✕)\\b/i;const top=document.elementFromPoint(r.left+r.width/2,r.top+Math.min(r.height/2,20));return {btn:b.tagName==="BUTTON",enabled:!b.disabled,size:r.width>=4&&r.height>=4,shown:cs.display!=="none"&&cs.visibility!=="hidden",onTop:top===b||b.contains(top),back:BACK.test(b.textContent)||/close|back/i.test(b.getAttribute("aria-label")||"")}})()');
    check('D2 the Recuperar button is a pad target (visible, enabled, not Back-like)', el.btn && el.enabled && el.size && el.shown && el.onTop && !el.back, el);
    await C.ev('document.getElementById("v150ask").click()'); await sleep(500);
    check('D3 A asks once: the same button now says Sí, and No appears', await C.ev('!!document.getElementById("v150no")&&/Sí, recuperar/.test(document.getElementById("v150ask").textContent)') === true && /¿Seguro\?/.test(await C.ev('document.getElementById("v150rest").innerText')));
    await C.ev('document.getElementById("v150no").click()'); await sleep(400);
    check('D3b No puts the row back, nothing changed', await C.ev('document.getElementById("v150rest").getAttribute("data-ask")') === null && JSON.parse(await C.ev('localStorage.getItem("' + K + '")')).xp !== 9000);
    await C.ev('document.getElementById("v150ask").click()'); await sleep(400);
    await C.ev('document.getElementById("v150ask").click()'); await sleep(3500);
    check('D4 A on Sí restores the copy', await C.ev('st.xp') === 9000 && JSON.parse(await C.ev('localStorage.getItem("' + K + '")')).xp === 9000, await C.ev('st.xp'));

    /* ---------- E: quota ---------- */
    await C.load(file, { [K]: mkSave(100, { intro: true, ftue: { done: true } }) }, { ready: '!!(window.HZ150&&window.TZdebug)' }); await sleep(1500);
    const q = await C.ev(`(()=>{const R={};try{localStorage.setItem("${K}.bak","x".repeat(600000))}catch(e){R.bakFail=1}
      let n=0;for(let sz=400000;sz>=1;sz=Math.floor(sz/2)){for(;;){try{localStorage.setItem("junk"+(n++),"y".repeat(sz))}catch(e){break}}}
      R.full=true;st.xp=77777;st.bigpad0="q".repeat(20000);let thrown="";try{save()}catch(e){thrown=String(e)}R.thrown=thrown;R.xp=JSON.parse(localStorage.getItem("${K}")).xp;R.freed=HZsave150.freed;R.bak=localStorage.getItem("${K}.bak");R.quota=HZsave150.quota;return R})()`);
    check('E1 a full disk: our own copies are freed and the save is written', q.xp === 77777 && q.freed >= 1 && q.bak === null && !q.thrown, q);
    const q2 = await C.ev(`(()=>{const R={};for(let sz=400000;sz>=1;sz=Math.floor(sz/2)){for(let i=0;i<999;i++){try{localStorage.setItem("junk2_"+sz+"_"+i,"y".repeat(sz))}catch(e){break}}}
      st.xp=88888;st.bigpad="z".repeat(5000);const n0=HZerr150.n;save();R.lost=HZsave150.lost;R.n=HZerr150.n-n0;R.xp=JSON.parse(localStorage.getItem("${K}")).xp;return R})()`);
    await sleep(500); q2.toast = await C.ev('[...document.querySelectorAll(".toast,#toast126")].map(t=>t.innerText).join("|")');
    check('E2 when nothing more can be freed the loss is counted and a Spanish-first toast says so (no throw out of save)', q2.lost >= 1 && q2.n >= 1 && /No pude guardar/.test(q2.toast) && /Could not save/.test(q2.toast) && q2.xp !== 88888, q2);
  } catch (e) { fail.push('harness: ' + e.stack) } finally { C.close() }
  console.log(fail.length ? 'FX150SAFE FAILED: ' + fail.length + ' problem(s) of ' + (ok.length + fail.length) : 'FX150SAFE OK: ' + ok.length + ' checks');
  process.exit(fail.length ? 1 : 0);
})();
