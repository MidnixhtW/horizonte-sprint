/* fx169c_test (s169 overhaul, package c: hub and menus): unit checks of tools/fx169c.js + fx169c_rt.js and, with a page argument, live
   checks in headless Edge (fake Xbox pad, fresh throwaway save):
   R  root shell: html / body locked to the window (overflow hidden), no 560 px column.
   D  the ☰ top pane is a two-column dashboard: Nivel meter (HZnivel label, level name, 7 proofs, no FP / ILR), 3 tabs (role=tab), the 4
      Etapas as tracks, a preview of the selected Etapa (10 steps with marks, a ring), a lesson card, ONE gold CTA (#cont72, focused),
      fx164e1's 8 doors; fits at default / ts1 / ts2 with no pager.
   P  pad: RB / LB switch the tab, the D-pad reaches a track and the preview follows it, A on a track lands on the card, Down from the CTA
      reaches a door, A opens it, B backs out, B again leaves to the barrio.
   A  every card button opens a real screen (La escalera, Temas / Test Out, the misses drill or today's Repaso); the meter opens La escalera.
   Usage: node tools/fx169c_test.js [page.html] [port]   (page = a build with fx169c applied; default port 9793) */
const fs = require('fs'), path = require('path');
const fx = require('./fx169c.js');
const RT0 = fs.readFileSync(path.join(__dirname, 'fx169c_rt.js'), 'utf8');
const RT = fx.build(RT0);
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 400) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT0) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/.test(RT0) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all, no gradients', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT0) && !/transition:\s*all/.test(fx.CSS + RT0) && !/gradient\(/.test(fx.CSS + RT0));
  check('U3 new text avoids banned words, señora/doña Rina, ILR, FP', !/(?<![\wáéíóúñ])(parce|vosotros|zumo|vale|ILR|FP)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina/i.test(RT0 + fx.CSS));
  check('U4 patch refuses a second run', (() => { const p = fx.patch('<html><head></head><body></body></html>', RT0); try { fx.patch(p, RT0); return false } catch (e) { return /already/.test(e.message) } })());
  check('U5 40 ladder step names, from esc91', (() => { const L = fx.steps(); return L.length === 40 && L[0][0] === 'Colores y cosas' && L[39][0] === 'A velocidad nativa' })());
  check('U6 the runtime reads the ladder (HZnivel, stat / next) and computes no level itself', /HZnivel\(\)/.test(RT0) && /"stat"/.test(RT0) && /"next"/.test(RT0) && !/nvCrit|escStat|recallP/.test(RT0));
  check('U7 colour is never the only mark: every mark has a glyph and a name', /\["·","Por delante"/.test(RT0) && /\["👀","Visto"/.test(RT0) && /\["✓","Lo entiendes"/.test(RT0) && /\["★","Lo dominas"/.test(RT0));
  check('U8 reduced motion turns the lift off', /prefers-reduced-motion:reduce\)\{[^}]*transition:none/.test(fx.CSS));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9793));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ164e1ok&&window.HZ169cok)';
    const hold = async (i, w) => { await C.ev('__press(' + i + ',250)'); await sleep(w || 900) };
    const holdL = async (i, w) => { await sleep(300); await C.ev('__press(' + i + ',250)'); await sleep(w || 1200) };
    const FITS = `(()=>{const de=document.scrollingElement;const bars=[...document.querySelectorAll("#view .hz157bar")].filter(b=>b.getClientRects().length).length;const off=[...document.querySelectorAll('#view button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281||r.top<-1)}).length;return {h:de.scrollHeight,w:de.scrollWidth,off,bars}})()`;
    const ts = c => C.ev(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`);
    const act = () => C.ev('(a=>!a||a===document.body?"BODY":(a.id||a.dataset.pane164||(a.dataset.et169c!=null?"et"+a.dataset.et169c:"")||(a.dataset.tab169c?"tab:"+a.dataset.tab169c:"")||a.className))(document.activeElement)');
    const toMenu = async () => { await C.ev('toWorld()'); await sleep(500); await C.ev('openScreen(renderMenu)'); await sleep(2500) };
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      for (let i = 0; i < 10 && await C.ev('mode') !== 'world'; i++) await hold(0, 900);
      check('L1 the opening reaches the barrio', await C.ev('mode') === 'world');
      check('R1 the root (html) is locked to the window (overflow hidden), body unclipped so pagers still measure', await C.ev('getComputedStyle(document.documentElement).overflowY==="hidden"&&getComputedStyle(document.body).overflowY==="visible"'));
      check('R2 no 560 px column', await C.ev('[...document.querySelectorAll(".wrap")].every(w=>getComputedStyle(w).maxWidth!=="560px")'));
      await C.ev('openScreen(renderMenu)'); await sleep(2500);
      check('D0 no runtime error', await C.ev('!window.HZ169cerr'), await C.ev('window.HZ169cerr||""'));
      const geo = await C.ev('(()=>{const l=document.querySelector("#m164 .l169c"),r=document.querySelector("#m164 .r169c");if(!l||!r)return null;const a=l.getBoundingClientRect(),b=r.getBoundingClientRect();return {l:[a.left,a.right,a.top],r:[b.left,b.right,b.top]}})()');
      check('D1 two columns side by side', !!geo && geo.l[1] <= geo.r[0] && Math.abs(geo.l[2] - geo.r[2]) < 4, geo);
      const nv = await C.ev('HZnivel().label');
      const mt = await C.ev('document.getElementById("mt169c").innerText');
      /* s172 v3: with rb172a the meter lists the Nivel's misiones and the next one (the seven proofs are retired) */
      if (await C.ev('!!window.HZrub172')) check('D2 (s172 v3) the meter shows HZnivel\'s label, the level name, the Nivel\'s misiones and the next misión', mt.includes(nv) && /Primeros pasos|Ya te defiendes|Ya conversas|Hablas con soltura|Como en casa/.test(mt) && /Siguiente misión/.test(mt) && (await C.ev('JSON.stringify((HZrub172.misiones&&HZrub172.misiones()||[]).length)')) !== '0' && !['Escuchas', 'Reconoces', 'Usas', 'Fluyes'].some(w => mt.includes(w)), mt);
      else check('D2 the meter shows HZnivel\'s label, the level name and the seven proofs', mt.includes(nv) && /Primeros pasos|Ya te defiendes|Ya conversas|Hablas con soltura|Como en casa/.test(mt) && ['Escuchas', 'Reconoces', 'Entiendes', 'Oyes', 'Recuerdas', 'Usas', 'Fluyes'].every(w => mt.includes(w)), mt);
      const topTxt = await C.ev('document.querySelector("#m164 .p164.on").innerText');
      check('D3 the top pane shows no FP, no rank line, no ILR', !/\bFP\b|ILR|Turista/.test(topTxt), topTxt.slice(0, 200));
      check('D4 three tabs (role=tab), Aprender selected', await C.ev('[...document.querySelectorAll("#m164 [role=tab]")].filter(t=>t.getClientRects().length).map(t=>t.querySelector(".s164").textContent+(t.getAttribute("aria-selected")==="true"?"*":"")).join("|")') === 'Aprender*|Probar|Repasar fallos');
      check('D5 four Etapa tracks, steps 1-10 … 31-40', await C.ev('[...document.querySelectorAll("#m164 [data-et169c]")].map(b=>b.querySelector(".tn169c").firstChild.textContent.trim()+" "+b.querySelector(".ts169c").firstChild.textContent).join("|")') === 'Etapa 1 Pasos 1-10|Etapa 2 Pasos 11-20|Etapa 3 Pasos 21-30|Etapa 4 Pasos 31-40');
      const pv = await C.ev('(()=>{const L=[...document.querySelectorAll("#pv169c .si169c")];return {n:L.length,first:L[0]&&L[0].innerText,marks:L.map(l=>l.querySelector(".mk169c").textContent).join(""),ring:!!document.querySelector("#pv169c .rg169c"),nx:document.querySelectorAll("#pv169c .nx169c").length}})()');
      const mk = await C.ev('[...Array(10)].map((_,i)=>["·","👀","✓","★"][HZesc91.stat(i)]).join("")');
      check('D6 the preview lists Etapa 1\'s 10 steps with the ladder\'s marks, a ring, the next step marked', pv.n === 10 && /^.\s*1\. Colores y cosas/.test(pv.first.replace(/\n/g, ' ')) && pv.marks === mk && pv.ring && pv.nx === 1, pv);
      /* s171b: the dashboard reads the ladder through HZescalera (fx169f) when it is there, so compare with that source; fx171b folds the lesson
         card into #cont72 on Aprender (one next-step card), so the step name may sit in either */
      check('D7 the lesson card names the ladder\'s next step', await C.ev('(()=>{const L=window.HZescalera&&typeof HZescalera.next==="function"?HZescalera:HZesc91,i=window.HZrub172&&typeof HZrub172.next0==="function"?HZrub172.next0():L.next();/* s172 v3: next0() is 0-based; HZescalera.next() is 1-based under rb172a */let nm=HZhub169c.steps()[i][0];try{let S=(window.HZescalera&&HZescalera.steps)||HZesc91.steps;if(typeof S==="function")S=S();const r=S&&S[i];if(r)nm=Array.isArray(r)?r[0]:(r.es||nm)}catch(_){}return (document.getElementById("lc169c").textContent+" "+document.getElementById("cont72").textContent).includes(nm)})()'));
      check('D8 one gold button (#cont72, HZflow164\'s step), focus on it', await C.ev('[...document.querySelectorAll("#view .btn.gold:not(.q71)")].filter(b=>b.offsetParent).length') <= 1 && await C.ev('document.activeElement&&document.activeElement.id') === 'cont72' && (await C.ev('document.querySelector("#m164 #cont72 .s72").textContent')) === await C.ev('HZflow164.label().es'));
      const doors = await C.ev('[...document.querySelectorAll("#m164 .p164.on .t164")].filter(b=>b.getClientRects().length).map(b=>b.querySelector(".s164").textContent).join("|")');
      check('D9 fx164e1\'s 8 doors stay, in one row', /^Hoy\|Mapa\|Mis palabras\|Mochila\|Álbum de Cartagena\|La Campaña\|Ajustes\|Más(\|Islas)?(\|Criaturas)?$/.test(doors) && await C.ev('new Set([...document.querySelectorAll("#m164 .p164.on .t164")].map(b=>Math.round(b.getBoundingClientRect().top))).size') === 1, doors);
      for (const c of ['', 'ts1', 'ts2']) { await ts(c); await sleep(1500); const f = await C.ev(FITS); check(`D10 fits with no pager, no scroll (${c || 'default'})`, f.h <= 802 && f.w <= 1280 && !f.off && f.bars === 0, f) }
      await ts(''); await sleep(800);
      /* pad: RB / LB */
      await C.ev('(c=>{if(window.PD130pad&&PD130pad.setFocus)PD130pad.setFocus(c);else c.focus()})(document.getElementById("cont72"))'); await sleep(400);
      for (let k = 0; k < 3 && await C.ev('HZhub169c.tab()') === 'learn'; k++) await holdL(5);
      check('P1 RB switches to Probar, the card shows the Etapa\'s checkpoint and Test Out', await C.ev('HZhub169c.tab()') === 'test' && /Prueba de la Etapa 1/.test(await C.ev('document.getElementById("lc169c").innerText')) && /Probar un tema/.test(await C.ev('document.getElementById("ca169c").textContent')), await C.ev('document.getElementById("lc169c").innerText'));
      await holdL(5);
      check('P2 RB again: Repasar fallos', await C.ev('HZhub169c.tab()') === 'miss' && /fallo/.test(await C.ev('document.getElementById("lc169c").innerText')));
      for (let k = 0; k < 3 && await C.ev('HZhub169c.tab()') !== 'test'; k++) await holdL(4);
      check('P3 LB goes back to Probar', await C.ev('HZhub169c.tab()') === 'test');
      await C.ev('HZhub169c.setTab("learn")'); await sleep(300);
      check('P4 keys [ and ] switch the tab too', await C.ev('(()=>{document.dispatchEvent(new KeyboardEvent("keydown",{key:"]",bubbles:true}));const a=HZhub169c.tab();document.dispatchEvent(new KeyboardEvent("keydown",{key:"[",bubbles:true}));return a+"|"+HZhub169c.tab()})()') === 'test|learn');
      /* D-pad to a track: Left from the CTA lands in the left column; walk to Etapa 2 */
      await C.ev('(c=>{if(window.PD130pad&&PD130pad.setFocus)PD130pad.setFocus(c);else c.focus()})(document.querySelector("[data-et169c=\'0\']"))'); await sleep(400);
      /* s174 (fix186): a short tap, not a 250 ms hold: on a loaded machine the hold outlasts the pad's 380 ms repeat and the ring walks on
         past Etapa 2 to the «Repasar fallos» tab (the s149 build does the same under 6x CPU throttle); the loop retries a tap no frame saw */
      for (let k = 0; k < 4 && await act() === 'et0'; k++) { await sleep(300); await C.ev('__press(15,100)'); await sleep(1200) }
      const a2 = await act();
      check('P5 the D-pad moves right from Etapa 1 to Etapa 2 and the preview follows', a2 === 'et1' && await C.ev('HZhub169c.sel()') === 1 && /Etapa 2 · Pasos 11-20/.test(await C.ev('document.getElementById("pv169c").innerText')) && /^.\s*11\. La forma base/.test((await C.ev('document.querySelector("#pv169c .si169c").innerText')).replace(/\n/g, ' ')), a2);
      for (let k = 0; k < 3 && await act() === 'et1'; k++) await holdL(0);
      /* s171b: on Aprender the lesson card is folded into #cont72, so the ring lands on #cont72 there */
      check('P6 A on a track keeps it selected and puts the ring on the lesson card', ['ca169c', 'cont72'].includes(await act()) && await C.ev('HZhub169c.sel()') === 1, await act());
      await C.ev('(c=>{if(window.PD130pad&&PD130pad.setFocus)PD130pad.setFocus(c);else c.focus()})(document.getElementById("cont72"))'); await sleep(400);
      for (let k = 0; k < 3 && await act() === 'cont72'; k++) await holdL(13);
      /* La Campaña is a door that opens its own screen, not a pane: step left to the next door when the ring lands on it */
      for (let k = 0; k < 3 && await C.ev('document.activeElement&&document.activeElement.dataset.pane164==="camp"'); k++) await holdL(14);
      const door = await C.ev('document.activeElement&&document.activeElement.dataset.pane164||""');
      check('P7 Down from the CTA reaches a door', !!door, await act());
      for (let k = 0; k < 3 && await C.ev(`HZmenu164.current()==="top"&&document.activeElement&&document.activeElement.dataset.pane164===${JSON.stringify(door)}`); k++) await holdL(0, 1500);
      check('P8 A opens that door\'s pane', await C.ev('HZmenu164.current()') === door, await C.ev('HZmenu164.current()'));
      for (let k = 0; k < 3 && await C.ev(`HZmenu164.current()===${JSON.stringify(door)}`); k++) await holdL(1, 1500);
      await sleep(700);
      check('P9 B goes back to the dashboard, the ring on that door', await C.ev('HZmenu164.current()') === 'top' && !!(await C.ev('!!document.querySelector("#m164 .p164.on .d169c")')) && await C.ev('document.activeElement&&document.activeElement.dataset.pane164||""') === door, await act());
      for (let k = 0; k < 3 && await C.ev('mode==="screen"&&HZmenu164.current()==="top"'); k++) await holdL(1, 1500);
      check('P10 B again leaves to the barrio', await C.ev('mode') === 'world');
      /* actions */
      await toMenu();
      await C.ev('document.getElementById("ca169c").click()'); await sleep(1500);
      check('A1 Aprender: «Abrir este paso» opens La escalera', /La escalera/.test(await C.ev('(document.querySelector("#view .esc172r .kk172r")||document.querySelector("#view h1")||{}).textContent||""'))/* s172 look v2: the h1 is the zone title; «🪜 La escalera» is the kicker above it */);
      await toMenu();
      await C.ev('document.getElementById("mt169c").click()'); await sleep(1500);
      check('A2 the Nivel meter opens La escalera', /La escalera/.test(await C.ev('(document.querySelector("#view .esc172r .kk172r")||document.querySelector("#view h1")||{}).textContent||""'))/* s172 look v2: the h1 is the zone title; «🪜 La escalera» is the kicker above it */);
      await toMenu();
      await C.ev('HZhub169c.setTab("test")'); await sleep(300); await C.ev('document.getElementById("ca169c").click()'); await sleep(1500);
      check('A3 Probar: «Probar un tema» opens the topics with Test Out', /Test Out/.test(await C.ev('document.getElementById("view").innerText')) && !(await C.ev('!!document.getElementById("m164")')));
      await toMenu();
      await C.ev('HZhub169c.setTab("miss")'); await sleep(300);
      check('A4 no misses: the card offers today\'s Repaso', /No tienes fallos/.test(await C.ev('document.getElementById("lc169c").innerText')) && /Repaso de hoy/.test(await C.ev('document.getElementById("ca169c").textContent')));
      await C.ev('(()=>{const id=Object.keys(IBY).find(k=>IBY[k]&&IBY[k].ch===0);st.seen[id]={r:0,w:2};save();HZhub169c.refresh()})()'); await sleep(400);
      check('A5 a missed item shows on the card', /Tienes 1 fallo por repasar/.test(await C.ev('document.getElementById("lc169c").innerText')), await C.ev('document.getElementById("lc169c").innerText'));
      await C.ev('document.getElementById("ca169c").click()'); await sleep(1800);
      check('A6 «Repasar fallos» starts a drill (the dashboard is gone)', !(await C.ev('!!document.getElementById("m164")')) && await C.ev('mode') !== 'world', await C.ev('mode+" "+((document.querySelector("#view h1")||{}).textContent||"")'));
      check('E1 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
      /* screenshots */
      await toMenu();
      for (const c of ['', 'ts2']) { await ts(c); await sleep(1500); const r = await C.send('Page.captureScreenshot', { format: 'png' }); try { fs.mkdirSync(path.join(__dirname, '..', 'out', 'ov169'), { recursive: true }); fs.writeFileSync(path.join(__dirname, '..', 'out', 'ov169', 'c_after_menu' + (c ? '_' + c : '') + '.png'), Buffer.from(r.result.data, 'base64')) } catch (_) { } }
    } catch (e) { check('X no crash', false, String(e && e.stack || e)) }
    finally { C.close() }
  }
  console.log(`\nfx169c_test: ${ok.length} ok, ${fail.length} failed`);
  process.exit(fail.length ? 1 : 0);
})();
