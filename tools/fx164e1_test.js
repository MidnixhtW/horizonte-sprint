/* fx164e1_test (s164 «Hubs, daily flow, one score»): unit checks of tools/fx164e1.js + fx164e1_rt.js and, with a page argument, live checks
   in headless Edge (fake Xbox pad, fresh throwaway save):
   F  one «Siguiente paso» source: HZstep = HZflow164; the menu tile, HUD, El Parche and La Campaña show the same step; the flow order
      ¿Te acuerdas? → paso → Repaso → charla con la familia; after day 30 the step is Las Tierras and X/HZnext opens it.
   M  ☰ menu: 8 doors, one gold, fits at three text sizes, every pane opens/fits with at most one pager, the pad reaches a door, A opens, B backs out.
   S  one score: the XP level-up overlay never shows, no «Puntaje Horizonte» on the menu.
   P  PFE cuts (Spire, La Aduana, Lock-in card, Operaciones hub); El Parche: one pager, locked tiles listed once with their rank, fits.
   Usage: node tools/fx164e1_test.js [page.html] [port]   (page = a build with fx164e1 applied; default port 9665) */
const fs = require('fs'), path = require('path');
const fx = require('./fx164e1.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx164e1_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 400) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/transition:\s*all/.test(fx.CSS + RT));
  check('U3 new text avoids banned words, señora/doña Rina, ILR', !/(?<![\wáéíóúñ])(parce|vosotros|zumo|ILR)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina/i.test(RT + fx.CSS));
  check('U4 patch refuses a second run', (() => { const p = fx.patch('<html><body></body></html>', RT); try { fx.patch(p, RT); return false } catch (e) { return /already/.test(e.message) } })());
  check('U5 Repaso size is never hard-coded (read from the Repaso functions)', !/Repaso[^"`]{0,20}\b6\b/.test(RT) && /repSize164e1/.test(RT));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9665));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ164e1ok)';
    const hold = async (i, w) => { await C.ev('__press(' + i + ',250)'); await sleep(w || 900) };
    const FITS = `(()=>{const de=document.scrollingElement;const bars=[...document.querySelectorAll("#view .hz157bar")].filter(b=>b.getClientRects().length).length;const off=[...document.querySelectorAll('#view button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;return {h:de.scrollHeight,w:de.scrollWidth,off,bars}})()`;
    const fitOK = f => f.h <= 802 && f.w <= 1280 && !f.off && f.bars <= 1;
    const ts = c => C.ev(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`);
    const allFit = async (name, re) => { for (const c of ['', 'ts1', 'ts2']) { await ts(c); await sleep(1200); if (re) { await C.ev(re); await sleep(1500) } const f = await C.ev(FITS); check(`${name} fits, at most one pager (${c || 'default'})`, fitOK(f), f) } await ts(''); await sleep(700) };
    const lbl = () => C.ev('HZflow164.label().es');
    /* reach the barrio and wait for a quiet moment: a fresh save opens Emily's «Día 1 de 30» tip a moment after the barrio shows, and a
       dialog left open swallows openScreen(renderMenu) and the pad presses; A dismisses it as a player would */
    const toQuiet = async () => { let quiet = 0; for (let i = 0; i < 24 && quiet < 4; i++) { if (await C.ev('mode!=="world"||(typeof dlgOpen!=="undefined"&&!!dlgOpen)')) { quiet = 0; await hold(0, 900) } else { quiet++; await sleep(700) } } };
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      await toQuiet();
      check('L1 the opening reaches the barrio', await C.ev('mode') === 'world');
      /* F: one source */
      const s0 = await C.ev('JSON.stringify(HZstep())');
      check('F1 HZstep is the flow (k f164:…) and names the campaign step on day 1', /"k":"f164:paso"/.test(s0) && /Frases nuevas/.test(s0), s0);
      await sleep(1700);
      const L0 = await lbl();
      check('F2 the HUD «Siguiente paso» shows the same step', (await C.ev('document.getElementById("hudNext").textContent')).includes(L0), await C.ev('document.getElementById("hudNext").textContent'));
      await C.ev('openScreen(renderMenu)'); await sleep(2200);
      check('F3 the menu tile (#cont72) shows the same step and calls HZnext', (await C.ev('document.querySelector("#m164 #cont72 .s72").textContent')) === L0);
      await C.ev('HZmenu164.show("hoy")'); await sleep(800);
      check('F4 Hoy lists the four steps in order, the current one gold', await C.ev('[...document.querySelectorAll("#fc164 .fr164 .ft164>span:first-child")].map(e=>e.textContent).join("|")').then(t => /^¿Te acuerdas\?\|.+\|Repaso.*\|Charla con la familia/.test(t)) && await C.ev('document.querySelectorAll("#fc164 .gold").length') === 1, await C.ev('document.getElementById("fc164").innerText'));
      await C.ev('toWorld()'); await sleep(500); await C.ev('HZparcheHub()'); await sleep(2200);
      check('F5 El Parche gold bar shows the same step', (await C.ev('(document.getElementById("p122camp")||{}).textContent||""')).includes(L0));
      await C.ev('toWorld()'); await sleep(500); await C.ev('HZcampana124()'); await sleep(2200);
      check('F6 La Campaña home shows the same step (plain text, no focus stolen)', (await C.ev('(document.getElementById("cpn164")||{}).textContent||""')).includes(L0) && await C.ev('!document.getElementById("cpn164").querySelector("button")'));
      await C.ev('toWorld()'); await sleep(500);
      /* flow order: paso done → Repaso → family → bonus */
      await C.ev('(()=>{const R=HZp122_campana_test.DR(1);R.st.frases=1;save()})()');
      /* s167 (class A, brief dre167 e3): Repaso is the next step only when something is due; with HZdue()==0 it is skipped */
      const due167 = await C.ev('(()=>{window.__due167=window.HZdue;window.HZdue=()=>3;return 3})()');
      check('F7 a campaign step done today moves the step to Repaso (something due)', due167 === 3 && /^Repaso/.test(await lbl()), await lbl());
      await C.ev('window.HZdue=window.__due167');
      check('F7b nothing due (HZdue()==0): Repaso is skipped, the family talk is next', await C.ev('HZdue()') === 0 && /^Charla con la familia/.test(await lbl()), await lbl());
      await C.ev('st.hoy=st.hoy||{};st.hoy.review=today();save()');
      check('F8 Repaso done moves it to the family talk', /^Charla con la familia/.test(await lbl()), await lbl());
      await C.ev('st.fam.talk.rina=today();save()');
      const L4 = await lbl();
      /* the bonus slot may carry the campaign step or, once a day, the creature step («Lo de hoy, listo · sigue: … El monte») */
      check('F9 all four done: «Hoy está hecho» and the campaign continues as a bonus', /^Hoy está hecho/.test(L4) || /^Lo de hoy, listo · sigue: (escoge tu criatura|una pelea) en El monte$/.test(L4), L4);
      check('F10 HZflow164.count says 3 of 3 (nothing to recall yet on a fresh save)', await C.ev('JSON.stringify(HZflow164.count())') === '{"done":3,"total":3}', await C.ev('JSON.stringify(HZflow164.count())'));
      /* post day 30: Las Tierras */
      await C.ev('(()=>{const c=st.p122.campana;const d=new Date(Date.now()-40*864e5);c.d0=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");for(let n=1;n<=30;n++){c.days[n]=c.days[n]||{st:{},sown:[]};c.days[n].done=true}st.flow164=null;save()})()');
      /* s165: after day 30 the «1 paso» slot is fx164b's Semana libre talk; once it is done today, Las Tierras is the bonus */
      const L5a = await lbl();
      check('F11a after day 30 the paso is the Semana libre talk', /^Semana libre/.test(L5a), L5a);
      await C.ev('HZnext()'); await sleep(2500);
      check('F11b HZnext (X) opens La Campaña on the Semana libre card', await C.ev('!!document.getElementById("fw164b")'));
      await C.ev('toWorld()'); await sleep(600);
      await C.ev('(()=>{st.fx164b=st.fx164b||{};st.fx164b.fw=st.fx164b.fw||{};st.fx164b.fw[today()]=HZ164b.fw().tid;save()})()');
      const L5 = await lbl();
      check('F11 with the Semana libre talk done, the next step points to Las Tierras', /Las Tierras/.test(L5), L5);
      await C.ev('HZnext()'); await sleep(2500);
      check('F12 HZnext (X) opens Las Tierras', await C.ev('!!document.getElementById("tz-root")'));
      await C.ev('toWorld()'); await sleep(800);
      /* M: the menu */
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      await toQuiet();
      await C.ev('openScreen(renderMenu)'); await sleep(2500);
      const doors = await C.ev('[...document.querySelectorAll("#m164 .p164.on .t164")].filter(b=>b.getClientRects().length).map(b=>b.querySelector(".s164").textContent).join("|")');
      /* the 8 doors in order; Islas and Criaturas may follow at the end */
      check('M1 the top menu has 8 doors', /^Hoy\|Mapa\|Mis palabras\|Mochila\|Álbum de Cartagena\|La Campaña\|Ajustes\|Más(\|Islas)?(\|Criaturas)?$/.test(doors), doors);
      check('M2 one gold button, focus on «Siguiente paso»', await C.ev('[...document.querySelectorAll("#view .btn.gold:not(.q71)")].filter(b=>b.offsetParent).length') <= 1 && await C.ev('document.activeElement&&document.activeElement.id') === 'cont72');
      check('S1 no «Puntaje Horizonte» or second 0-1000 on the menu', !/Puntaje Horizonte|\/\s*1000/.test(await C.ev('document.getElementById("view").innerText')));
      await allFit('M3 top menu');
      for (const p of ['hoy', 'mapa', 'pal', 'moch', 'alb', 'aj', 'mas']) {
        await C.ev(`HZmenu164.show("${p}")`); await sleep(1500);
        const f = await C.ev(FITS);
        check(`M4 pane ${p} opens, fits, at most one pager, has a back button`, fitOK(f) && await C.ev('!!document.querySelector("#m164 .p164.on [data-back]")'), f);
      }
      check('M4b moved tiles «Estadísticas» and «La vitrina» show the Spanish title with an English sub-line',
        await C.ev('(()=>{const s=document.getElementById("statsTog"),v=document.getElementById("s129hub");const t=(b,es)=>!!b&&!!b.querySelector(".en154")&&(b.querySelector(".s164")||{}).textContent===es;return t(s,"Estadísticas")&&(!v||t(v,"La vitrina"))})()'),
        await C.ev('JSON.stringify(["statsTog","s129hub"].map(i=>{const b=document.getElementById(i);return b?b.innerText:null}))'));
      await C.ev('HZmenu164.show("top")'); await sleep(900);
      /* s165: show("top") rings the last pane's door (here «Más», bottom right); start from «Siguiente paso» as this check intends */
      await C.ev('(c=>{if(window.PD130pad&&PD130pad.setFocus)PD130pad.setFocus(c);else c.focus()})(document.getElementById("cont72"))'); await sleep(400);
      /* pad: Down from Siguiente paso to a door, A opens its pane, B back to the menu, B again to the barrio */
      /* under CPU load the pad poll can miss a press: retry (a settle gap first) while the ring has not moved */
      await C.ev(`window.__clk164=[];document.addEventListener('click',e=>{const t=e.target.closest?e.target.closest('button')||e.target:e.target;__clk164.push((t.dataset&&t.dataset.pane164||t.id||t.tagName)+':'+Math.round(performance.now()))},true);document.addEventListener('keydown',e=>__clk164.push('kd:'+e.key),true)`);
      const holdL = async (i, w) => { await sleep(300); await C.ev('__press(' + i + ',250)'); await sleep(w || 1200) };
      await hold(13, 1000);
      for (let k = 0; k < 3 && await C.ev('document.activeElement&&document.activeElement.id==="cont72"'); k++) await holdL(13);
      /* s169 (class A, fx169c): «Siguiente paso» now sits in the right column, so Down lands on a right-hand door, often La Campaña,
         which opens its own screen and not a pane. Step left to the next door so A opens a pane as this check intends */
      for (let k = 0; k < 3 && await C.ev('document.activeElement&&document.activeElement.dataset.pane164==="camp"'); k++) await holdL(14);
      const door =await C.ev('document.activeElement&&document.activeElement.dataset.pane164||""');
      check('M5 Down reaches a door', !!door, door);
      /* headless Edge drops a press under load now and then: press A again only while the ring is still on that door at the top */
      for (let k = 0; k < 3 && await C.ev(`HZmenu164.current()==="top"&&document.activeElement&&document.activeElement.dataset.pane164===${JSON.stringify(door)}`); k++) await holdL(0, 1500);
      check('M6 A opens that pane', await C.ev('HZmenu164.current()') === door, [await C.ev('JSON.stringify(window.__clk164||[])'),await C.ev('HZmenu164.current()'), await C.ev('mode'), await C.ev('(a=>a===document.body?"BODY":(a.dataset.pane164||a.id||a.className))(document.activeElement)'), await C.ev('[...document.querySelectorAll("body>.overlay,body>[id$=ov],#stop114,#dlg")].filter(e=>e.getClientRects().length).map(e=>e.id||e.className)')]);
      for (let k = 0; k < 3 && await C.ev(`HZmenu164.current()===${JSON.stringify(door)}`); k++) await holdL(1, 1500);
      await sleep(700);   /* the ring is put back on the door within 500 ms (focus memory race) */
      check('M7 B goes back to the menu, the ring on that door', await C.ev('HZmenu164.current()') === 'top' && await C.ev('document.activeElement&&document.activeElement.dataset.pane164||""') === door, [door, await C.ev('HZmenu164.current()'), await C.ev('mode'), await C.ev('(a=>a===document.body?"BODY":(a.dataset.pane164||a.id||a.className))(document.activeElement)'), await C.ev('JSON.stringify(window.__clk164||[])')]);
      for (let k = 0; k < 3 && await C.ev('mode==="screen"&&HZmenu164.current()==="top"'); k++) await holdL(1, 1500);
      check('M8 B again leaves to the barrio', await C.ev('mode') === 'world');
      /* registry */
      await C.ev('HZmenu164.addEntry("mas",{id:"t164x",es:"Prueba",en:"Test",go:()=>{window.__t164=1}})'); await C.ev('HZmenu164.open("mas")'); await sleep(2000);
      await C.ev('document.getElementById("t164x").click()');
      check('M9 HZmenu164.addEntry puts an entry in its pane, no renderMenu wrap needed', await C.ev('window.__t164===1'));
      check('M10 the old menu keeps its ids (wrappers that look them up still work): #hzsec3, #more48, #statsTog exist once', await C.ev('["hzsec3","more48","statsTog","cont72"].every(i=>document.querySelectorAll("#"+i).length===1)'));
      /* S: no XP level popup */
      await C.ev('rankUp()'); await sleep(900);
      check('S2 the XP «Subiste de nivel» overlay never shows', await C.ev('!document.getElementById("rkov")'));
      /* P: PFE cuts */
      check('P1 The Spire and La Aduana are off the map', await C.ev('!BUILD.some(b=>b.id==="spire"||b.id==="desk")'));
      check('P2 the Lock-in plan card is gone from Mandados', await C.ev('typeof mxCard!=="function"||mxCard()===""'));
      await C.ev('toWorld()'); await sleep(500); await C.ev('HZops()'); await sleep(2000);
      check('P3 Operaciones opens «Mis palabras» (drills folded in)', await C.ev('HZmenu164.current()') === 'pal' && await C.ev('!!document.getElementById("op164")&&!!document.getElementById("rp164")'));
      await C.ev('toWorld()'); await sleep(500); await C.ev('HZparcheHub()'); await sleep(2200);
      /* «s169» fx169f: ranks read as Nivel (rank 1 = Nivel 2), so the lock line names the Nivel */ check('P4 El Parche lists the locked tiles once, with the Nivel that opens them', await C.ev('(()=>{const l=document.getElementById("lk164");return !!l&&/Nivel \\d/.test(l.textContent)&&[...document.querySelectorAll(".p122 [data-mod]")].filter(b=>b.getClientRects().length&&/Boceto|Pandilla|suerte/.test(b.textContent)).length===0})()'));
      await allFit('P5 El Parche', 'HZparcheHub()');
      check('L99 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
    } catch (e) { check('live run', false, String(e && e.stack || e)) } finally { C.close() }
  }
  console.log(fail.length ? 'FX164E1 FAILED: ' + fail.length : 'FX164E1 OK: ' + ok.length + ' checks');
  process.exit(fail.length ? 1 : 0);
})();
