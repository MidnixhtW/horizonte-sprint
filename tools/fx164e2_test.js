/* fx164e2_test (s164 «Aprender en el mapa»): unit checks of tools/fx164e2.js + fx164e2_rt.js, and with a page argument live checks in
   headless Edge (fake Xbox pad, fresh save in a throwaway profile):
   - the five people stand on walkable tiles (not on or beside a door) with a route from the start; map signs draw; the near card shows
     Spanish + en154 within 2 tiles and fits at default / Large / Larger;
   - walking up and pressing A opens each practice (Oído costeño, Escucha, Pensar, Tu entrenador, Cazapalabras) after a greeting with
     an English gloss line;
   - go() auto-walks from the barrio to Bazurto and opens on arrival; X on a route step of kind «ci» walks to the radio; an arrow stops it;
   - the Hoy «Escuchar» row walks there; «Aprender en la ciudad» is in El Parche's list, fits, the pad reaches «▶ Aquí», which opens
     directly; B goes back; family: señorita Rina is a video call on Emily's phone and opens 💞 Confianza.
   Usage: node tools/fx164e2_test.js [page.html] [port]   (page = a build with fx164e2 applied; default port 9666) */
const fs = require('fs'), path = require('path');
const fx = require('./fx164e2.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx164e2_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const code = RT.split('\n').filter(l => !/^\s*(\/\*|\*)/.test(l)).join('\n');
(async () => {
  check('U1 runtime parses; no chance, no network, no interval timer', (() => { try { new Function(RT); return !/Math\.random/.test(RT + fx.PICK) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) && !/setInterval\s*\(/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px and has no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(RT) && !/transition:\s*all/.test(RT) && /Math\.max\(12,/.test(RT));
  check('U3 new text avoids banned words, señora/doña Rina, 🎙, ILR', !/(?<![\wáéíóúñÁÉÍÓÚÑ])(parce|vosotros|vale(?! (más|la pena))|zumo|ILR|cuñao)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina|🎙/i.test(code));
  check('U4 patch applies once and refuses a second run', (() => { const h = '<html><head></head><body><script>' + fx.A_LT + '}</script></body></html>'; const p = fx.patch(h, RT); if (!p.includes('HZpick164e2') || !p.includes('fx164e2_rt')) return false; try { fx.patch(p, RT); return false } catch (e) { return /already/.test(e.message) } })());
  check('U5 a missing anchor throws', (() => { try { fx.patch('<html><body></body></html>', RT); return false } catch (e) { return /anchor matched 0x/.test(e.message) } })());
  check('U6 five practices, each with a person, a place and a Spanish greeting + English', (() => { const m = RT.match(/\{ id: '(\w+)', npc: '(\w+164)'/g) || []; return m.length === 5 && ['oido', 'escucha', 'pensar', 'coach', 'caza'].every(k => RT.includes(`id: '${k}'`)) })());
  check('U7 señorita Rina and Tía Tachi are calls from Florida, never placed in Cartagena', /rina: \{ es: 'señorita Rina'[^\n]*call: 1[^\n]*Florida/.test(RT) && /tachi: \{ es: 'Tía Tachi'[^\n]*call: 1[^\n]*Florida/.test(RT) && !/(Rina|Tachi)[^\n]{0,60}(Manga|vive en Cartagena)/.test(code));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9666));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ164e2ok)';
    const hold = async (i, w) => { await C.ev('__press(' + i + ',250)'); await sleep(w || 750) };
    const ts = c => C.ev(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`);
    const FITS = `(()=>{const de=document.scrollingElement;const off=[...document.querySelectorAll('#view button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;const small=[...document.querySelectorAll('#view *,#nr164e2 *')].filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<12).length;const big=[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().bottom>801).slice(0,4).map(e=>e.tagName+'#'+e.id+'.'+String(e.className).slice(0,24));return {h:de.scrollHeight,w:de.scrollWidth,off,small,big}})()`;
    const settle = async () => { for (let i = 0; i < 16 && await C.ev('mode!=="world"||dlgOpen||!!document.getElementById("stop114")'); i++) { if (await C.ev('!!document.getElementById("stop114")')) await C.ev('(()=>{const b=document.querySelector("#stop114 button");if(b)b.click()})()'); else await hold(0, 800) } };
    /* stand next to a person, facing them */
    const nextTo = id => C.ev(`(()=>{const n=NPCS.find(o=>o.id===${JSON.stringify(id)});if(!n)return false;for(const [dx,dy,d] of [[-1,0,"right"],[1,0,"left"],[0,1,"up"],[0,-1,"down"]]){const x=n.x+dx,y=n.y+dy;if(MAP[y]&&MAP[y][x]!=="D"&&!blocked(x,y)){P.x=x;P.y=y;P.dir=d;st.pos={x,y,dir:d};toWorld();return true}}return false})()`);
    const far = () => C.ev('(()=>{P.x=17;P.y=25;P.dir="down";st.pos={x:17,y:25,dir:"down"};try{clearNav()}catch(_){}toWorld();return 1})()');
    const view = () => C.ev('document.getElementById("view").innerText.replace(/\\s+/g," ").slice(0,400)');
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      await settle(); await sleep(3500); await settle(); await C.ev('try{clearNav()}catch(_){}');
      check('L1 the opening reaches the barrio', await C.ev('mode') === 'world', await C.ev('JSON.stringify({mode,dlg:!!dlgOpen,stop:!!document.getElementById("stop114"),v:document.getElementById("view").innerText.replace(/\\s+/g," ").slice(0,200),d:((document.getElementById("dlgTxt")||{}).textContent||"").slice(0,120)})'));
      /* the people */
      const ppl = JSON.parse(await C.ev(`JSON.stringify(HZanchor164e2.list.map(a=>{const n=NPCS.find(o=>o.id===a.npc);if(!n)return [a.id,0];const t=MAP[n.y][n.x];let door=false;for(const[dx,dy]of[[0,0],[0,1],[0,-1],[1,0],[-1,0]]){if(MAP[n.y+dy]&&MAP[n.y+dy][n.x+dx]==="D")door=true}return [a.id,1,t,door,!!findPath(n.x,n.y),n.x,n.y]}))`));
      check('L2 five people on the map, on walkable tiles, never on or beside a door, each reachable from the barrio', ppl.length === 5 && ppl.every(p => p[1] && !/[#BW=D]/.test(p[2]) && !p[3] && p[4]), ppl);
      /* sign + near card */
      await C.ev(`(()=>{const n=NPCS.find(o=>o.id==="e2_pico164");P.x=n.x-4;P.y=n.y;P.dir="right";st.pos={x:P.x,y:P.y,dir:"right"};toWorld();HZanchor164e2.dbg.drawn=0;return 1})()`); await sleep(1500);
      check('L3 map signs are drawn over the people in view', await C.ev('HZanchor164e2.dbg.drawn') > 0);
      check('L4a the near card stays hidden 4 tiles away', await C.ev('(e=>!e||e.hidden)(document.getElementById("nr164e2"))'));
      await nextTo('e2_pico164'); await sleep(1200);
      const nc = await C.ev('(e=>e&&!e.hidden?e.innerText.replace(/\\s+/g," "):"")(document.getElementById("nr164e2"))');
      check('L4b next to the picó the near card shows Spanish + an en154 line', /Oído costeño/.test(nc) && /Wílmer/.test(nc) && await C.ev('!!document.querySelector("#nr164e2 .en154")'), nc);
      for (const c of ['', 'ts1', 'ts2']) { await ts(c); await sleep(600); const r = await C.ev('(e=>{const b=e.getBoundingClientRect();return {l:Math.round(b.left),r:Math.round(b.right),t:Math.round(b.top),b:Math.round(b.bottom)}})(document.getElementById("nr164e2"))'); check(`L4c the near card fits (${c || 'default'})`, r.l >= 0 && r.r <= 1280 && r.t >= 0 && r.b <= 800, r) }
      await ts('');
      /* walk up + A opens each practice */
      const want = { oido: /Oído costeño/, escucha: /🎧|Cuento|Escucha/, pensar: /Pensar/, coach: /Tu entrenador/, caza: /Cazapalabras/ };
      const npcOf = { oido: 'e2_pico164', escucha: 'e2_radio164', pensar: 'e2_banco164', coach: 'e2_domino164', caza: 'e2_puesto164' };
      for (const id of Object.keys(want)) {
        await C.ev('toWorld()'); await sleep(400); await nextTo(npcOf[id]); await sleep(900);
        for (let k = 0; k < 3 && !(await C.ev('dlgOpen')); k++) await hold(0, 900);
        const d = JSON.parse(await C.ev('JSON.stringify({o:dlgOpen,t:(document.getElementById("dlgTxt")||{}).dataset.full||"",en:(document.getElementById("dlgEn")||{}).textContent||""})'));
        const n0 = await C.ev('HZanchor164e2.dbg.opened.length');
        for (let k = 0; k < 6 && await C.ev('dlgOpen'); k++) await hold(0, 1200);
        await sleep(700);
        const v = await view(), op = await C.ev('HZanchor164e2.dbg.opened.slice(-1)[0]');
        check(`L5 ${id}: A greets (Spanish + English gloss) and opens the practice`, d.o && /[¡¿áéíóúñ]/.test(d.t) && d.en.length > 5 && await C.ev('mode') === 'screen' && op === id && want[id].test(v) && await C.ev('HZanchor164e2.dbg.opened.length') === n0 + 1, { d, v: v.slice(0, 80), op });
      }
      check('L5f no page exceptions so far', !C.exc.length, C.exc.slice(0, 3));
      /* auto-walk from the barrio to Bazurto and open on arrival */
      await C.ev('toWorld()'); await far(); await sleep(800);
      const w = JSON.parse(await C.ev(`(async()=>{HZanchor164e2.go('caza');await new Promise(r=>setTimeout(r,400));const nv=JSON.stringify(st.nav),aw=autoWalk;const t0=performance.now();while(performance.now()-t0<70000){await new Promise(r=>setTimeout(r,400));if(dlgOpen)break}return JSON.stringify({nv,aw,ms:Math.round(performance.now()-t0),t:(document.getElementById("dlgTxt")||{}).dataset.full||""})})()`, 100000));
      check('L6a go() sets the route and walks (Bazurto, Seño Yolanda)', /e2_puesto164/.test(w.nv) && w.aw, w);
      check('L6b the walk arrives and Seño Yolanda greets', /A la orden/.test(w.t), w);
      for (let k = 0; k < 6 && await C.ev('dlgOpen'); k++) await hold(0, 1200);
      await sleep(600);
      check('L6c on arrival Cazapalabras opens', /Cazapalabras/.test(await view()) && await C.ev('HZanchor164e2.dbg.opened.slice(-1)[0]') === 'caza');
      /* X on a route step that is a story walks to the radio; any arrow stops it */
      await C.ev('toWorld()'); await far(); await sleep(800);
      await C.ev('window.__s164e2=window.HZstep;window.HZstep=()=>({k:"ci",es:"Cuento: El tinto de la mañana",en:"Story"})');
      await settle(); await C.ev('try{clearNav()}catch(_){}');
      for (let k = 0; k < 5 && !(await C.ev('!!st.nav')); k++) { await settle(); await hold(2, 1500) }
      const x1 = JSON.parse(await C.ev('JSON.stringify({nv:st.nav,aw:autoWalk,P:[P.x,P.y]})'));
      check('L7a X on a story step sets the walk to Seño Nubia\'s radio (step mode)', x1.nv && x1.nv.npc === 'e2_radio164' && x1.nv.e2s === 1 && x1.aw, x1);
      for (let k = 0; k < 3 && await C.ev('autoWalk'); k++) await hold(14, 900);
      const x2 = JSON.parse(await C.ev('JSON.stringify({nv:!!st.nav,aw:autoWalk})'));
      check('L7b an arrow stops the walk (the route stays)', x2.nv && !x2.aw, x2);
      await C.ev('window.HZstep=window.__s164e2;try{clearNav()}catch(_){}');
      check('L7c the «Siguiente paso» label names the place for route kinds', await C.ev('(r=>r.e2==="pensar"&&/Don Abel/.test(r.es)&&/walk there/.test(r.en))(HZanchor164e2.label({k:"lt",es:"Pensar: -al",en:"Thinking track"}))') && await C.ev('HZanchor164e2.label({k:"cp124",es:"x"}).e2===undefined'));
      check('L7d step kinds map to places (ci, lt, oido, coach, caza)', await C.ev('["ci","lt","oido","coach","caza"].map(HZanchor164e2.forStep).join()') === 'escucha,pensar,oido,coach,caza');
      /* Hoy row walks there */
      await C.ev('openScreen(renderMenu)'); await sleep(1800);
      const hs = await C.ev('!!document.getElementById("hoyS")');
      if (hs) { await C.ev('document.getElementById("hoyS").click()'); await sleep(900);
        check('L8 the Hoy «Escuchar» row walks to Seño Nubia\'s radio', await C.ev('mode==="world"&&!!st.nav&&st.nav.e2==="escucha"'), await C.ev('JSON.stringify(st.nav)')) }
      else check('L8 the Hoy «Escuchar» row is gone (fx164e1 rebuilt Hoy): nothing to patch', true);
      await C.ev('try{clearNav()}catch(_){}');
      /* the index screen */
      const mod = await C.ev('(m=>!!m&&typeof m.open==="function"&&m.es==="Aprender en la ciudad")(HZparcheMods.find(m=>m.id==="mapa164e2"))');
      check('L9a «Aprender en la ciudad» is in El Parche\'s list', mod);
      await C.ev('HZparcheMods.find(m=>m.id==="mapa164e2").open()'); await sleep(1200);
      for (const c of ['', 'ts1', 'ts2']) { await ts(c); await C.ev('HZanchor164e2.screen("hub")'); await sleep(900); const f = await C.ev(FITS); check(`L9b index fits (${c || 'default'})`, f.h <= 800 && f.w <= 1280 && !f.off && !f.small, f) }
      await ts(''); await C.ev('HZanchor164e2.screen("hub")'); await sleep(1000);
      check('L9c the pad starts on «Ir» (walk there is the default)', await C.ev('document.activeElement&&document.activeElement.dataset.go164e2==="oido"'));
      for (let k = 0; k < 3 && !(await C.ev('!!(document.activeElement&&document.activeElement.dataset.here164e2)')); k++) await hold(15, 800);
      const onHere = await C.ev('document.activeElement&&document.activeElement.dataset.here164e2||""');
      check('L9d D-pad right reaches «▶ Aquí»', onHere === 'oido', onHere);
      if (onHere !== 'oido') await C.ev('document.querySelector("[data-here164e2=oido]").focus()');
      await hold(0, 1300);
      check('L9e «▶ Aquí» opens Oído costeño directly (no walk)', /Oído costeño/.test(await view()) && await C.ev('!st.nav'));
      await C.ev('HZanchor164e2.screen("hub")'); await sleep(900);
      for (let k = 0; k < 5 && await C.ev('!!document.getElementById("ac164e2")'); k++) await hold(1, 1600);
      check('L9f B leaves the index', !(await C.ev('!!document.getElementById("ac164e2")')));
      /* family */
      await C.ev('toWorld()'); await far(); await sleep(600);
      /* s165: one call path. A family member who lives away is the same video-call card La Campaña uses (fx164b): no walk to Emily */
      await C.ev('HZanchor164e2.family("rina")'); await sleep(1200);
      const fn = JSON.parse(await C.ev('JSON.stringify({nv:st.nav,card:!!document.getElementById("call164b"),who:(document.getElementById("call164b")||{dataset:{}}).dataset.who})'));
      check('L10a señorita Rina: the one call card opens (Emily\'s phone), no walk', !fn.nv && fn.card && fn.who === 'rina', fn);
      const ft = await C.ev('(e=>e?e.innerText.replace(/\\s+/g," "):"")(document.getElementById("call164b"))');
      check('L10b Spanish first: «La señorita Rina te llama desde la Florida», «Emily te pasa el celular», English in a sub-line', /señorita Rina te llama desde la Florida/.test(ft) && /Emily te pasa el celular/.test(ft) && await C.ev('!!document.querySelector("#call164b .en154")') && await C.ev('document.activeElement&&document.activeElement.id') === 'ca164b', ft);
      for (let k = 0; k < 3 && await C.ev('!!document.getElementById("call164b")'); k++) await hold(0, 1300);
      await sleep(900);
      check('L10c A on «Contestar» opens 💞 Confianza for Rina', await C.ev('mode') === 'screen' && !(await C.ev('!!document.getElementById("call164b")')) && /Rina/.test(await view()), (await view()).slice(0, 120));
      await C.ev('toWorld()'); await far(); await C.ev('HZanchor164e2.family("baye")'); await sleep(900);
      const fb = await C.ev('(e=>e?e.innerText.replace(/\\s+/g," "):"")(document.getElementById("call164b"))');
      check('L10e Baye is a call too, but never placed anywhere (no Florida, no Líbano)', /Baye te llama\./.test(fb) && !/Florida|Líbano/.test(fb), fb);
      await C.ev('toWorld()'); await far(); await C.ev('HZanchor164e2.family("fredo")'); await sleep(500);
      check('L10d Fredo is met in person (route to Fredo)', await C.ev('!!st.nav&&st.nav.npc==="torres"&&st.nav.e2f==="fredo"'));
      await C.ev('try{clearNav()}catch(_){}');
      check('L11 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
    } catch (e) { check('L! test crashed', false, String(e && e.stack || e).slice(0, 300)) } finally { C.close() }
  }
  console.log(`\nfx164e2_test: ${ok.length} ok, ${fail.length} failed`);
  process.exit(fail.length ? 1 : 0);
})();
