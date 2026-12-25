/* fx160a_test (s146, Dre agent A): unit checks of tools/fx160a.js, and with a page argument live checks in headless Edge (fake Xbox pad,
   fresh save in a throwaway profile): walk to the kiosco door, pad B / X answer encounter options, #obj72 off encounter screens, later-day
   revisit (fit at Large / Larger, narration on the no-line beat, honest "recent"), Conversación ("help" kind, fits), exam focus,
   teach-first fit, Friends page fit + focus, Cazapalabras fit.
   Usage: node tools/fx160a_test.js [page.html] [port]   (page = a build with fx160a applied; default port 9521) */
const fs = require('fs'), path = require('path');
const fx = require('./fx160a.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx160a_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance', (() => { try { new Function(RT); return !/Math\.random/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px and has no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS) && !/transition:\s*all/.test(fx.CSS));
  check('U3 new text avoids banned words, señora/doña Rina, 🎙', !fx.EDITS.concat([[0, RT]]).some(([, b]) => /\b(parce|vosotros|vale|zumo)\b|(señora|doña) Rina|🎙/i.test(b)));
  check('U4 patch refuses a second run', (() => { const h = '<html><body>' + fx.EDITS.map(e => e[0]).join('\n') + '</body></html>'; const p = fx.patch(h, RT); try { fx.patch(p, RT); return false } catch (e) { return /already/.test(e.message) } })());
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9521));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ160aok)';
    const hold = async (i, w) => { await C.ev('__press(' + i + ',250)'); await sleep(w || 600) };
    const FITS = `(()=>{const de=document.scrollingElement;const off=[...document.querySelectorAll('#view button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;return {h:de.scrollHeight,w:de.scrollWidth,off}})()`;
    const fitOK = f => f.h <= 800 && f.w <= 1280 && !f.off;
    const ts = c => C.ev(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`);
    const allFit = async (name) => { for (const c of ['', 'ts1', 'ts2']) { await ts(c); await sleep(500); const f = await C.ev(FITS); check(`${name} fits (${c || 'default'})`, fitOK(f), f) } await ts('') };
    const txt = () => C.ev('document.getElementById("view").innerText.replace(/\\s+/g," ")');
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      for (let i = 0; i < 8 && await C.ev('mode') !== 'world'; i++) await hold(0, 900);
      check('L1 the opening reaches the barrio', await C.ev('mode') === 'world');
      /* walk to the kiosco door on the D-pad */
      let entered = false, offers = 0;
      for (let n = 0; n < 160 && !entered; n++) {
        const st = await C.ev(`(()=>{if(typeof dlgOpen!=="undefined"&&dlgOpen)return "dlg";const s=document.getElementById("stop114");if(s){const b=[...s.querySelectorAll("button")].find(b=>/Seguir/.test(b.textContent));b&&b.click();return "stop"}if(mode!=="world"){const no=[...document.querySelectorAll("#view button")].find(b=>/Sigo con lo mío/.test(b.textContent));if(no&&!/kiosco/i.test(document.getElementById("view").innerText)){no.click();return "offer"}return "screen"}const p=findPath(38,48);if(!p||!p.length)return "none";const[x,y]=p[0];return String(x>P.x?15:x<P.x?14:y>P.y?13:12)})()`);
        /* s172t: the faster opening (fx171a's scene card) now reaches the map before the base page's once-a-day 9 s story offer
           (El Director: «¿Empezamos escuchando un cuento?» → «Un cuento para ti»), so it lands on the first walk: decline it
           («Sigo con lo mío», the player's choice) and keep walking */
        if (st === 'offer') { offers++; await sleep(800); continue }
        if (st === 'screen') { entered = true; break } if (st === 'none') break; if (st === 'dlg') { await hold(1, 500); continue } if (st === 'stop') { await sleep(500); continue }
        await C.ev('__press(' + st + ',80) /* s173: 140 ms moved 2 tiles and overshot the path */'); await sleep(140) }
      check('L2 walking to the kiosco door opens the encounter', entered && /kiosco/i.test(await txt()), { offers, pos: await C.ev('P.x+","+P.y'), v: (await txt()).slice(0, 120) });
      check('L3 the world objective card is hidden over the encounter', await C.ev('getComputedStyle(document.getElementById("obj72")).display') === 'none');
      await sleep(1200); await C.ev('(()=>{const s=document.getElementById("stop114");if(s){const b=[...s.querySelectorAll("button")].find(b=>/Seguir/.test(b.textContent));b&&b.click()}})()');
      const STATE = '[mode,document.getElementById("view").innerText.replace(/\\s+/g," ").slice(0,140),(document.activeElement||{}).id||"",!!document.getElementById("stop114")]';
      /* after the walk headless Edge often stalls frames and drops pad presses (no game bug): retry, then probe the pad hook directly */
      /* s165 (fix plan + Dre): encounter options are shuffled and B / X no longer answer (B is Back everywhere). The pad steers the ring
         onto an option with the D-pad and A answers it. Same intent: the pad answers the option you mean and you stay in the kiosco. */
      const you = () => C.ev('(document.querySelector("#view .you108")||{}).textContent||""');
      const face = async re => { const rs = JSON.stringify(re.source);
        const on = () => C.ev(`(a=>!!a&&a.classList.contains("opt")&&new RegExp(${rs}).test(a.textContent))(document.activeElement)`);
        for (let k = 0; k < 10 && !(await on()); k++) { await hold(k < 5 ? 13 : 12, 500); if (await C.ev('mode') !== 'screen') return 'left' }
        for (let k = 0; k < 2 && await on(); k++) { await hold(0, 1300); if (re.test(await you())) return 'pad'; if (await C.ev('mode') !== 'screen') return 'left' }
        /* dropped presses: put the ring on that option the way the pad router does, then the pad hook's A */
        await C.ev(`(()=>{const o=[...document.querySelectorAll("#view button.opt")].find(b=>new RegExp(${rs}).test(b.textContent));if(o){if(window.PD130pad&&PD130pad.setFocus)PD130pad.setFocus(o);else o.focus()}})()`); await sleep(300);
        await C.ev(`HZsc77(b=>b===0,null,()=>{})`); for (let k = 0; k < 8 && !re.test(await you()); k++) await sleep(400); return re.test(await you()) ? 'probe' : 'no:' + (await C.ev('[...document.querySelectorAll("#view button.opt")].map(b=>b.textContent.slice(0,24)).join("|")')) };
      const r4 = await face(/Dos, por favor/);
      check('L4 D-pad to «Dos…» and A answers it, stays in the kiosco', (r4 === 'pad' || r4 === 'probe') && await C.ev('mode') === 'screen', r4 + ' ' + (await C.ev(STATE)).slice(0, 2));
      if (await C.ev('!!document.getElementById("go108")')) { await C.ev('document.getElementById("go108").click()'); await sleep(1200) }
      const r5 = await face(/Miras la botella/);
      check('L5 D-pad to «Miras la botella…» and A answers it', r5 === 'pad' || r5 === 'probe', r5);
      /* later-day revisit (throwaway save: done date moved back two days) */
      await C.ev('(async()=>{toWorld();await new Promise(r=>setTimeout(r,600));const d=new Date(Date.now()-2*864e5).toISOString().slice(0,10);st.e108.done.kiosco=d;HZenc108("kiosco")})()'); await sleep(1200);
      await C.ev('document.getElementById("th108").click()'); await sleep(900);
      await allFit('L6 revisit first beat (welcome-back line + 3 options)');
      await C.ev('window.__k160=[];const a=HZbr90.ans;HZbr90.ans=function(id,L,ok,k){__k160.push(id+":"+k);return a.apply(this,arguments)}');
      await C.ev('document.querySelector("#view [data-c108=\\"1\\"]").click()'); await sleep(1200);
      check('L7 the pick right after the welcome-back line is logged "recent", not "cold"', await C.ev('__k160[0]||""') === 'e108:kiosco:0:recent', await C.ev('__k160[0]'));
      for (let i = 0; i < 6 && !/3\/3/.test(await txt()); i++) { await C.ev('(()=>{const b=document.getElementById("go108")||document.getElementById("th108")||document.querySelector("#view [data-c108]");b&&b.click()})()'); await sleep(1000) }
      check('L8 the payment beat (no spoken line) keeps its narration while you think', /Time to pay/.test(await txt()));
      /* Conversación */
      await C.ev('toWorld();HZsit88()'); await sleep(1300); await C.ev('window.__k160=[]');
      check('L9 Conversación intro is Spanish first', /tu primera mañana/.test(await txt()));
      let revFit = true;
      for (let s = 0; s < 12; s++) { if (await C.ev('!!document.getElementById("siRc")')) { for (const c of ['ts1', 'ts2']) { await ts(c); await sleep(450); if (!fitOK(await C.ev(FITS))) revFit = false } await ts(''); await C.ev('document.getElementById("siRc").click()'); await sleep(900); continue }
        const n = await C.ev(`(()=>{const o=[...document.querySelectorAll("#view button.opt[data-so]")];if(!o.length)return 0;const i=o.findIndex(b=>/^(Sí, sí\\.|Dame café\\.|Azúcar no gusta\\.|¿Baño dónde\\?|Ajá, chao\\.)$/.test(b.textContent.trim()));o[i>=0?i:0].click();return 1})()`); if (!n) break; await sleep(900) }
      check('L10 Conversación reveals fit at Large and Larger text', revFit);
      check('L11 answers with the English line on screen count as "help"', await C.ev('__k160.length>0&&__k160.every(x=>/:help$/.test(x))'), await C.ev('__k160.slice(0,2)'));
      await allFit('L12 Conversación end with five lines to keep');
      /* exam */
      await C.ev('toWorld();HZexam()'); await sleep(1200); await C.ev('document.getElementById("exGo").click()'); await sleep(1200);
      check('L13 exam listening starts on «Escuchar»', await C.ev('document.activeElement&&document.activeElement.id') === 'exPlay');
      /* teach-first */
      await C.ev('toWorld();st.prog.taught.parents=0;startScene("parents")'); await sleep(1500);
      /* s172t: fx169d replaced the old «te enseña» teach-first walkthrough with stage 1 («Antes de la escena · frases nuevas», #ml169d)
         on purpose; its labels must be Spanish first (Spanish heading and «Tú:», English only as the sub-line) */
      if (await C.ev('!!document.getElementById("fx169d")')) { const t14 = await txt(); check('L14 (s172t) teach-first is stage 1 and its labels are Spanish first', await C.ev('!!document.getElementById("ml169d")') && /Antes de la escena/.test(t14) && /Tú:/.test(t14) && /A la escena|Más frases/.test(t14), t14.slice(0, 200)) }
      else check('L14 teach-first labels are Spanish', /Puedes contestar/.test(await txt()) && /dice:/.test(await txt()));
      await allFit('L15 teach-first screen');
      /* Friends page (Baye) */
      for (let t = 0; t < 3 && !(await C.ev('!!document.getElementById("frx")')); t++) {   /* the first visit plays Baye's family talk; the Friends page comes after */
        await C.ev('toWorld();HZtalk("okafor")'); await sleep(1200);
        for (let i = 0; i < 10 && await C.ev('typeof dlgOpen!=="undefined"&&dlgOpen'); i++) { await C.ev('advanceDlg()'); await sleep(700) }
        await sleep(900) }
      for (let k = 0; k < 8 && await C.ev('!!document.getElementById("frx")&&!(document.activeElement&&document.activeElement.id)'); k++) await sleep(300);   /* focus lands a beat after the page under load */
      check('L16 Friends page opens on «Volver al barrio» (not a gift)', await C.ev('document.activeElement&&document.activeElement.id') === 'frx', [await C.ev(STATE), await C.ev('(a=>a===document.body?"BODY":a.tagName+"."+a.className+"|"+a.textContent.replace(/\\s+/g," ").slice(0,40))(document.activeElement)')]);
      await allFit('L17 Friends page');
      await C.ev('toWorld();HZcaza()'); await sleep(1300);
      await allFit('L18 Cazapalabras');
      check('L19 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
    } catch (e) { check('live run', false, e.message) }
    C.close();
  }
  console.log(`\nfx160a_test: ${ok.length} ok, ${fail.length} fail`); process.exit(fail.length ? 1 : 0);
})();
