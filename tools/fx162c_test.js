/* fx162c_test (s148 package C «Un solo rango + medir»): unit checks of tools/fx162c.js + fx162c_rt.js, and with a page argument live checks
   in headless Edge (fake Xbox pad, fresh save in a throwaway profile):
   C1 the ☰ menu's first page shows one 0-1000 figure (🎖 rank · FP); the pad reaches «📊 Más detalles», A opens it, B goes back;
      «SIELE» never appears without «no es» / "not", fits at default / Large / Larger;
   C2 «📊 Mis sesiones» in Ajustes («Sin datos todavía» on a fresh save, numbers after play, B goes back), ring ≤ 300, session end on pagehide,
      no network request;
   C3 the stop card asks only on every 3rd card, still starts on «Seguir jugando», B skips, Sí + La familia are stored, it fits.
   Usage: node tools/fx162c_test.js [page.html] [port]   (page = a build with fx162c applied; default port 9553) */
const fs = require('fs'), path = require('path');
const fx = require('./fx162c.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx162c_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px and has no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/transition:\s*all/.test(fx.CSS + RT));
  check('U3 new text avoids banned words, señora/doña Rina, 🎙, ILR', !fx.EDITS.map(e => e[1]).concat([RT]).some(b => /(?<![\wáéíóúñÁÉÍÓÚÑ])(parce|vosotros|vale(?! (más|la pena))|zumo|ILR)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina|🎙/i.test(b)));
  check('U4 patch refuses a second run', (() => { const h = '<html><body>' + fx.EDITS.map(e => Array(e[2] || 1).fill(e[0]).join('\n')).join('\n') + '</body></html>'; const p = fx.patch(h, RT); try { fx.patch(p, RT); return false } catch (e) { return /already/.test(e.message) } })());
  check('U5 every new SIELE mention says it is not the SIELE', fx.EDITS.map(e => e[1]).concat(RT.split('\n').filter(l => !/^\s*(\/\*|\*)/.test(l)).map(l => l.replace(/\/SIELE\//g, ''))).every(t => !/SIELE/.test(t) || /no es el SIELE|not the SIELE/.test(t)));
  check('U6 ring capped at 300 events, 60 days', /MAXEV162c=300/.test(RT) && /MAXD162c=60/.test(RT));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9553));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ162cok&&window.HZ161aok)';
    const hold = async (i, w) => { await C.ev('__press(' + i + ',250)'); await sleep(w || 700) };
    const FITS = `(()=>{const de=document.scrollingElement;const off=[...document.querySelectorAll('#view button,#stop114 button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;const c=document.querySelector('#stop114 .in114');return {h:de.scrollHeight,w:de.scrollWidth,off,card:c?Math.round(c.getBoundingClientRect().bottom):0}})()`;
    const fitOK = f => f.h <= 800 && f.w <= 1280 && !f.off && f.card <= 800;
    const ts = c => C.ev(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`);
    const allFit = async (name) => { for (const c of ['', 'ts1', 'ts2']) { await ts(c); await sleep(900); const f = await C.ev(FITS); check(`${name} fits (${c || 'default'})`, fitOK(f), f) } await ts(''); await sleep(600) };
    const VIS = `[...document.querySelectorAll('#view *')].filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(''))`;
    const padUntil = async (i, cond, n) => { for (let k = 0; k < (n || 3); k++) { await hold(i, 1100); if (await C.ev(cond)) return true } return false };
    const card = () => C.ev('window.HZcard161a()');
    const NET = 'performance.getEntriesByType("resource").filter(e=>/^(https?|wss?):/.test(e.name)).length';
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      for (let i = 0; i < 8 && await C.ev('mode') !== 'world'; i++) await hold(0, 900);
      check('L1 the opening reaches the barrio', await C.ev('mode') === 'world');
      const net0 = await C.ev(NET);
      check('L2 a session start is in the ring', await C.ev('JSON.stringify(st.tel162.ev[0].slice(1))') === '["s",-1]', await C.ev('JSON.stringify(st.tel162)'));
      /* C1 menu */
      for (let k = 0; k < 4 && !(await C.ev('!!document.querySelector("#hd162c")&&document.querySelector("#hd162c").getClientRects().length>0')); k++) { await C.ev('toWorld();openScreen(renderMenu)'); await sleep(2000) }
      await sleep(800);
      const vis = await C.ev(`(${VIS}).join(' | ')`);
      const fpN = (vis.replace(/(desde|at) \d+ FP/g, '').match(/\d+\s*FP\b/g) || []).length, k1000 = (vis.match(/\/\s*1000/g) || []).length;
      /* «s169» fx169f: the headline is La escalera's «Nivel 3C · …» and FP is never shown; fx169c's hub hides #hd162c on the menu (its own Nivel meter replaces it) */
      const hdVis = await C.ev('!!document.querySelector("#hd162c")&&document.querySelector("#hd162c").getClientRects().length>0'), has169c = await C.ev('!!document.getElementById("fx169c_rt")');
      /* «s173» rubric v3 (rb172a, window.HZrub172): the headline reads «Nivel 3 · Ya te defiendes» with no A-G letter, so the letter is optional when v3 is on */
      const v3 = await C.ev('!!window.HZrub172'), nvRe = v3 ? /Nivel \d+(?:[A-G★])?\b/ : /Nivel \d+[A-G★]/;
      check('L3 menu page 1: one Nivel headline, no FP, no 0-1000 figure', fpN === 0 && !k1000 && nvRe.test(vis) && (has169c ? !hdVis : hdVis), { fpN, k1000, hdVis, has169c, v3, nv: (vis.match(/Nivel \d+\S*[^|]{0,30}/g) || []).slice(0, 4) });
      check('L4 Puntaje, «Etapa N / Etapa 3», 🧭 and días de plan are off the menu page', !/Etapa \d+ \/ Etapa \d+|Puntaje|\d+\/100|días de plan ·/.test(vis), vis.slice(0, 200));
      await allFit('L5 menu');
      /* «s171» fx171a (class A): «Más detalles» is removed from the ☰ menu (fx169c's dashboard and La escalera carry the details; its
         «Camino al brindis · Etapa 1 / Etapa 3» clashed with La escalera's four Etapas). HZdetalles162c now opens La escalera. */
      const has171a = await C.ev('!!document.getElementById("fx171a_rt")');
      const SIELE = '(()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const p=n.parentElement;if(!p||/^(SCRIPT|STYLE)$/.test(p.tagName))continue;const t=(p.closest("div,span,p,b")||p).textContent;if(/SIELE/.test(n.textContent)&&!/no es el SIELE|not the SIELE/.test(t))out.push(t.slice(0,80))}return out})()';
      if (has171a) {
        check('L6 «s171» the ☰ menu has no «Más detalles» door (the pad cannot land on it)', await C.ev('!document.getElementById("mdb162c")&&!/Más detalles/.test(document.getElementById("view").innerText)'));
        await C.ev('HZdetalles162c()'); await sleep(1500);
        check('L7 «s171» HZdetalles162c opens La escalera: no «Puntaje Horizonte», no 0-1000, no Brújula N/100 (one score only)', await C.ev('(t=>!!document.getElementById("esc169fGo")&&!/Puntaje Horizonte|\\/\\s*1000/.test(t)&&/La escalera/.test(t)&&!/\\d+\\s*\\/\\s*100\\b/.test(t))(document.getElementById("view").innerText)'));
        await allFit('L8 La escalera (from HZdetalles162c)');
        const s1 = await C.ev(SIELE);
        check('L9a «SIELE» never appears without «no es» / "not" (La escalera)', !s1.length, s1);
        await C.ev('openScreen(renderMenu)'); await sleep(1500);
        check('L8b back on the menu', await C.ev('!!document.getElementById("hoyBox")'));
      } else {
        let reached = false;
        for (const dir of [14, 12, 12, 14, 13, 12, 14, 12]) { if (await C.ev('document.activeElement&&document.activeElement.id') === 'mdb162c') { reached = true; break } await hold(dir, 600) }
        if (!reached) reached = await C.ev('document.activeElement&&document.activeElement.id') === 'mdb162c';
        check('L6 the pad reaches «Más detalles»', reached, await C.ev('document.activeElement&&(document.activeElement.id||document.activeElement.textContent.slice(0,30))'));
        if (!reached) await C.ev('document.getElementById("mdb162c").focus()');
        /* s165: the fix plan (s164) removed the second 0-1000 «Puntaje Horizonte»; the rank is the one score, so it must stay gone here too */
        /* «s169» fx169f: it points at La escalera, not the rank; the Brújula N/100 score is gone (rubric v2: no second number) */
        check('L7 A opens «Más detalles»: La escalera, Etapa, días del plan (no Brújula N/100, no «Puntaje Horizonte»: one score only)', await padUntil(0, '!!document.getElementById("mdk162c")') && await C.ev('(t=>!/Puntaje Horizonte|\\/\\s*1000/.test(t)&&/La escalera/.test(t)&&/Etapa 1 \\/ Etapa 3/.test(t)&&!/\\d+\\s*\\/\\s*100\\b/.test(t)&&/Días del plan/.test(t))(document.getElementById("view").innerText)'));
        await allFit('L8 Más detalles');
        const s1 = await C.ev(SIELE);
        check('L9a «SIELE» never appears without «no es» / "not" (Más detalles)', !s1.length, s1);
        check('L8b B goes back to the menu', await padUntil(1, '!!document.getElementById("hoyBox")'));
      }
      await C.ev('(()=>{const t=document.getElementById("statsTog");if(t)t.click()})()'); await sleep(800);
      const siele = await C.ev(SIELE);
      check('L9 «SIELE» never appears without «no es» / "not" (menu + Estadísticas)', !siele.length, siele);
      /* C2 Mis sesiones */
      await C.ev('openScreen(renderMenu)'); await sleep(1500);
      check('L10 Ajustes has «📊 Mis sesiones»', await C.ev('!!document.querySelector("#hzsec3 #ms162c")'));
      await C.ev('document.getElementById("ms162c").click()'); await sleep(1200);
      check('L11 a fresh save says «Sin datos todavía»', /Sin datos todavía/.test(await C.ev('document.getElementById("view").innerText')));
      await allFit('L12 Mis sesiones (empty)');
      check('L13 B goes back to the menu', await padUntil(1, '!!document.getElementById("hoyBox")'));
      await C.ev('for(let i=0;i<10;i++)HZbus.emit("answer",{id:"t"+i,ok:true,kind:i<4?"cold":"recent",t:Date.now()})');
      await C.ev('(()=>{const t=st.tel162,n=Math.round(Date.now()/1000);t.ev.unshift([n-86400*3,"s",0],[n-86400*3+900,"e",900,"menu"],[n-86400,"s",2],[n-86400+1500,"e",1500,"world"])})()');
      await C.ev('HZsesiones162c()'); await sleep(1200);
      const ms = await C.ev('document.getElementById("view").innerText.replace(/\\s+/g," ")');
      check('L14 after play it shows days, break, minutes and 40 % from memory', /3 de 7/.test(ms) && /20 min/.test(ms) && /40 % · 4 de 10/.test(ms) && /36 h/.test(ms), ms.slice(0, 300));
      await allFit('L15 Mis sesiones (with data)');
      await C.ev('window.dispatchEvent(new Event("pagehide"))'); await sleep(300);
      check('L16 pagehide closes the session in the ring', await C.ev('st.tel162.ev[st.tel162.ev.length-1][1]') === 'e');
      await C.ev('HZtel162c.start()');
      /* C3 stop card: a fresh load of the same save (headless Edge drops pad presses after long bursts) */
      await C.ev('save()'); await sleep(800); await C.load(file, {}, { ready: READY, keep: true }); await sleep(1500);
      for (let i = 0; i < 8 && await C.ev('mode') !== 'world'; i++) await hold(0, 900);
      await C.ev('toWorld()'); await sleep(800); await hold(12, 600);
      const mk = 'document.querySelectorAll("#stop114").forEach(e=>e.remove());HZlast115("kiosco",1,{say:"Son cinco mil.",ch:[{ok:true},{ok:false}]},{ok:false,re:{say:"Dos, por favor."}});HZstop114("El kiosco de arepas")';
      const q = [];
      for (let k = 1; k <= 3; k++) { await C.ev(mk); await sleep(1000); q.push(await C.ev('!!document.querySelector("#stop114 .q162c")')) }
      check('L17 only the 3rd stop card asks', JSON.stringify(q) === '[false,false,true]', q);
      check('L18 the 3rd card still starts on «Seguir jugando»', await card() === 'go', await card());
      await allFit('L19 stop card with the question');
      check('L20 B skips: the card closes, nothing asked is stored, «go» is logged', await padUntil(1, '!document.getElementById("stop114")') && await C.ev('!st.tel162.ev.some(e=>e[1]==="w")') && await C.ev('st.tel162.ev[st.tel162.ev.length-1][1]==="c"'));
      for (let k = 4; k <= 6; k++) { await C.ev(mk); await sleep(1000) }
      check('L21 the 6th card asks again', await C.ev('!!document.querySelector("#stop114 .q162c")'));
      await hold(12, 900); await hold(12, 900);
      await padUntil(0, '/gustó más/.test(document.querySelector("#stop114 .q162c").innerText)');
      check('L22 Up, Up, A answers «Sí» and shows «¿Qué te gustó más?» with the cursor on «La familia»', /gustó más/.test(await C.ev('document.querySelector("#stop114 .q162c").innerText')) && await C.ev('(document.querySelector("#stop114 button.f161a")||{}).dataset.v') === 'fam');
      await allFit('L23 stop card, second question');
      await padUntil(0, '/Gracias/.test(document.querySelector("#stop114 .q162c").innerText)');
      check('L24 A stores «si, fam» and thanks; the cursor goes back to «Seguir jugando»', await C.ev('JSON.stringify(st.tel162.ev.filter(e=>e[1]==="w").map(e=>e.slice(2)))') === '[["si","fam"]]' && await card() === 'go');
      await sleep(2500);
      const r25 = await padUntil(15, 'window.HZcard161a()==="stop"'), c25 = await card();
      /* one A press, then wait: a second press would hit «Cerrar» on the «Guardado» card; press again only if the ring is still on «Guardar y parar» */
      const GUARD = '/Guardado/.test((document.getElementById("stop114")||{}).innerText||"")';
      let g25 = false; for (let k = 0; k < 3 && !g25; k++) { if (await card() !== 'stop') break; await hold(0, 400); for (let w = 0; w < 10 && !g25; w++) { await sleep(300); g25 = await C.ev(GUARD) } }
      check('L25 «Guardar y parar» still works after the questions', r25 && g25, { ring: c25, card: await C.ev('((document.getElementById("stop114")||{}).innerText||"closed").slice(0,40)') });
      await C.ev('document.querySelectorAll("#stop114").forEach(e=>e.remove())');
      check('L26 the stop card count and want answers survive a reload (saved)', await (async () => { await sleep(600); await C.ev('save()'); await sleep(500); const s = await C.ev('JSON.parse(localStorage.getItem("horizonteSprint1")).tel162.sc'); return s === 6 })());
      /* ring cap and size */
      await C.ev('for(let i=0;i<400;i++)HZtel162c.log("c","go")');
      check('L27 the ring keeps at most 300 events and stays small', await C.ev('st.tel162.ev.length') === 300 && await C.ev('JSON.stringify(st.tel162).length') < 20000, await C.ev('JSON.stringify(st.tel162).length'));
      check('L28 no network request from any of this', await C.ev(NET) === net0, { before: net0, after: await C.ev(NET) });
      check('L29 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
    } catch (e) { check('live run', false, e.message) }
    C.close();
  }
  console.log(`\nfx162c_test: ${ok.length} ok, ${fail.length} fail`); setTimeout(() => process.exit(fail.length ? 1 : 0), 1500);
})();
