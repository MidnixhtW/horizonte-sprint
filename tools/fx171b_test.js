/* fx171b_test (s171 declutter pass, part b): unit checks of tools/fx171b.js + fx171b_rt.js, and with a page argument live checks in headless Edge
   (fake Xbox pad, fresh save in a throwaway profile):
   M  the ☰ menu has ONE next-step card: on Aprender the lesson card folds into #cont72 («La escalera · Paso N: …»), #cont72 keeps the focus,
      fits ts0-2; on Probar the lesson card is back
   S  the map's speech bubbles are dark slate (bark with the speaker's name in gold, cheer bubble), text >= 12 px, contrast >= 4.5:1
   G  day 1: X's route (Emily) is the only goal: no orange arrow / kiosco goal, the quest pill names Emily, X walks to Emily
   L  Costeño advisor: «Una llamada de la señorita Rina» / «Es la señorita Rina», and fx164d's re-voiced invite still keyed to it
   Usage: node tools/fx171b_test.js [page.html] [port]   (default port 9881; fx171b uses 9881-9889) */
const fs = require('fs'), path = require('path');
const fx = require('./fx171b.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx171b_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 600) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
function done() { console.log(`\nfx171b_test: ${ok.length} ok, ${fail.length} fail`); process.exit(fail.length ? 1 : 0) }
/* WCAG contrast */
const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2] };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) };
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all, no warm-brown fills in new code', !/font(-size)?:[^;}]*?\b(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS.replace(/(width|height|top|left|gap|margin|padding|radius|blur)[^;}]*/g, '')) && !/transition:\s*all/.test(fx.CSS + RT) && !/#(4a3520|50352a|43301f|2e2016|5a3d28|2a1d14|f3e6cc)|42,29,20/i.test(fx.CSS + RT + fx.EDITS.map(e => e[1]).join('')));
  check('U3 new text avoids banned words, señora/doña Rina, ILR', !(fx.CSS + RT + fx.EDITS.map(e => e[1]).join('')).split('\n').filter(l => !/^\s*(\/\*|\*)/.test(l)).some(l => /(?<![\wáéíóúñ])(parce|vosotros|vale(?! (más|la pena))|zumo|ILR)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina/i.test(l)));
  check('U4 slate palette meets 4.5:1 (light text, gold name, grey sub-line on #1c2230)', ratio('#e9edf5', '#1c2230') >= 4.5 && ratio('#f0b429', '#1c2230') >= 4.5 && ratio('#aab3c5', '#1c2230') >= 4.5, [ratio('#e9edf5', '#1c2230'), ratio('#f0b429', '#1c2230'), ratio('#aab3c5', '#1c2230')].map(x => x.toFixed(1)));
  const mk = extra => '<html><head></head><body><script id="fx171a_rt"></script>' + fx.EDITS.map(e => e[0]).join('\n') + (extra || '') + '</body></html>';
  check('U5 patch needs fx171a, applies once, refuses a second run, a duplicate anchor throws', (() => {
    try { fx.patch('<html><head></head><body>' + fx.EDITS.map(e => e[0]).join('\n') + '</body></html>', RT); return false } catch (e) { if (!/after fx171a/.test(e.message)) return false }
    const p = fx.patch(mk(), RT); if (!p.includes(fx.MARK) || !p.includes('<script id="fx171b_rt">') || fx.EDITS.some(e => !e[1].includes(e[0]) && p.includes(e[0]))) return false;
    try { fx.patch(p, RT); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { fx.patch(mk(fx.EDITS[0][0]), RT); return false } catch (e) { return /more than once/.test(e.message) } })());
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) return done();
  const html = fs.readFileSync(file, 'utf8'), n = t => html.split(t).length - 1;
  /* zz180scrub strips every comment from the shipped page, so an edit (or anchor) that carried a comment is counted in the same
     stripped form, with zz180scrub's own lexer */
  const sc180 = (() => { try { return require('./zz180scrub.js') } catch (e) { return null } })();
  const scrub180 = t => { if (!sc180) return t; try { return sc180.rewrite(sc180.stripJS(t, {}), { rw: 0 }) } catch (e) { return t } };
  const ns = t => { const s = scrub180(t); return s === t ? n(t) : n(t) + n(s) };
  const p1bad = fx.EDITS.map((e, i) => [i, ns(e[1]), ns(e[0]), e[1].includes(e[0]) ? 1 : 0]).filter(r => r[1] !== 1 || r[2] !== r[3]);
  check('P1 the built page carries fx171b once, every edit landed once', n('<script id="fx171b_rt">') === 1 && n(fx.MARK) === 1 && n('<style id="fx171b">') === 1 && !p1bad.length, p1bad.length ? p1bad : undefined);
  check('L1 the llamada scene says «Una llamada de la señorita Rina» and «Es la señorita Rina» (no «de Señorita Rina» / «Es Señorita Rina» left)', n('title:"Una llamada de la señorita Rina"') === 1 && n('Una llamada de Señorita Rina') === 0 && n('Es Señorita Rina') === 0 && n('Es la señorita Rina. Conteste, pues.') === 2);
  const inv = (html.match(/llamada:\{npc:"lee",theme:"family",title:"[^"]*",invite:"([^"]*)"/) || [])[1];
  check('L2 fx164d\'s re-voiced invite is still keyed to the scene\'s invite text', !!inv && html.includes('"' + inv + '":["'), inv);
  /* s171b: Emily's opening «Ya casi volamos a Cartagena» (old first-trip premise) has a recorded clip (V_intro.mp3 16.63-19.59 s), so the
     text stays until the line is re-recorded as «¡Bienvenido a Cartagena! ¿Estás listo?»; this check keeps text and clip in step either way */
  const clipOld = n('"Ya casi volamos a Cartagena. ¿Estás listo?":["V_intro.mp3"'), clipNew = n('"¡Bienvenido a Cartagena! ¿Estás listo?":["');
  check('L3 the opening line and its voice clip agree (old line kept while only the old clip exists; the new line once a clip for it exists)', clipOld ? n('fly:"Ya casi volamos a Cartagena. ¿Estás listo?"') === 1 : (clipNew ? n('fly:"¡Bienvenido a Cartagena! ¿Estás listo?"') === 1 : true), { clipOld, clipNew });
  const { launch, sleep } = require('./cdp150.js');
  const C = await launch(+(process.argv[3] || 9881));
  const J = async js => { const r = await C.ev(js, 120000); try { return JSON.parse(r) } catch (e) { return r } };
  const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ171bok&&window.HZ169cok)';
  const VIS = 'const vis=e=>!!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden"&&getComputedStyle(e).display!=="none");';
  try {
    await C.load(file, {}, { ready: READY }); await sleep(3000);
    for (let i = 0; i < 14 && await C.ev('mode!=="world"||(typeof dlgOpen!=="undefined"&&!!dlgOpen)'); i++) { await C.ev('__press(0,150)'); await sleep(900) }
    await sleep(2500);
    const clear = async () => { for (let i = 0; i < 12; i++) { const up = await C.ev('(typeof dlgOpen!=="undefined"&&!!dlgOpen)||mode!=="world"'); if (!up) break; await C.ev('__press(0,150)'); await sleep(700); if (i === 6) await C.ev('try{toWorld()}catch(_){};true') } await sleep(900) };
    await clear();
    check('O1 the opening reaches the barrio', await C.ev('mode') === 'world');
    /* G: one goal, the route's */
    const g = await J(`(()=>{${VIS}const o=document.getElementById("obj72"),to=o&&o.querySelector(".to171b");return JSON.stringify({rt:HZroute171b(),g112:HZgoal112(),g113:HZgoal113(),off:HZgoalOff171b(),to:vis(to)&&to.textContent,obj:o&&o.innerText.replace(/\\s+/g," "),drawn:HZ171b.pin+HZ171b.edge,pinB:window.HZ171a&&HZ171a.pinB,oh:o&&Math.round(o.getBoundingClientRect().bottom)})})()`);
    check('G1 day 1: X\'s route goes to Emily and is the only goal (no scene goal, the orange arrow steps back)', g.rt && g.rt.npc === 'boone' && g.g112 === null && g.g113 === null && g.off === true, g);
    check('G2 the quest pill names where X takes you; the route target is marked on the map (pin or edge arrow)', /Emily/.test(g.to || '') && g.drawn > 0 && g.oh < 300, g);
    await C.ev('__press(2,220)'); await sleep(1500);
    const g2 = await J('JSON.stringify({aw:typeof autoWalk!=="undefined"&&autoWalk,nav:st.nav})');
    check('G3 one press of X walks toward the person the pill names', g2.aw && g2.nav && g2.nav.npc === g.rt.npc, g2);
    await C.ev('__press(1,220)'); await sleep(900); await clear();
    /* S: slate bubbles (drawn into a scratch canvas: centre pixel and fonts) */
    const sb = await J(`(()=>{const c=document.createElement("canvas");c.width=600;c.height=300;const x=c.getContext("2d");x.fillStyle="#3a7d2c";x.fillRect(0,0,600,300);
      HZbark171b(x,{n:"Emily · Barrio"},300,280,4,600,["¡Ajá, mijo!","Hey, kid!"]);const lb=HZ171b.lastBark;const px=(a,b)=>[...x.getImageData(a,b,1,1).data].slice(0,3);
      /* find the bubble: scan up the centre column for slate */
      let top=-1;for(let yy=0;yy<300;yy++){const p=px(300,yy);if(Math.abs(p[0]-28)<10&&Math.abs(p[1]-34)<10&&Math.abs(p[2]-48)<12){top=yy;break}}
      let gold=0;for(let yy=top;yy<top+40&&top>=0;yy++)for(let xx=240;xx<360;xx++){const p=px(xx,yy);if(p[0]>200&&p[1]>150&&p[1]<200&&p[2]<90)gold++}
      const c2=document.createElement("canvas");c2.width=300;c2.height=200;const y=c2.getContext("2d");y.fillStyle="#3a7d2c";y.fillRect(0,0,300,200);HZbub171b(y,{},150,150,4,"¡Eso!");let q=null;for(let xx=100;xx<200&&!q;xx++){const p=[...y.getImageData(xx,130,1,1).data].slice(0,3);if(Math.abs(p[0]-28)<12&&Math.abs(p[1]-34)<12&&Math.abs(p[2]-48)<14)q=p}
      return JSON.stringify({lb,top,gold,edge:top>=0?px(300,top+4):null,bub:q,lbub:HZ171b.lastBub})})()`);
    const slate = p => p && Math.abs(p[0] - 28) < 12 && Math.abs(p[1] - 34) < 12 && Math.abs(p[2] - 48) < 14;
    check('S1 the bark is a slate bubble with the speaker\'s name in gold; text >= 12 px', sb.top >= 0 && slate(sb.edge) && sb.gold > 10 && sb.lb.name === 'Emily' && sb.lb.f0 >= 12 && sb.lb.f1 >= 12 && sb.lb.f2 >= 12, sb);
    check('S2 the cheer bubble is slate too; text >= 12 px', slate(sb.bub) && sb.lbub.f >= 12, sb);
    /* a live bark on the map goes through the slate drawing */
    const b0 = await C.ev('HZ171b.bark');
    const forced = await C.ev('(()=>{try{const n=NPCS.find(n=>n&&n.x!=null&&n.id!=="boone"&&Math.abs(n.x-P.x)<8&&Math.abs(n.y-P.y)<5)||NPCS.find(n=>n&&n.x!=null);BARK={id:n.id,t:["Poco a poco se va lejos.","Little by little you get far."],until:Date.now()+6000};return true}catch(e){return false}})()');
    await sleep(800);
    const b1 = await C.ev('HZ171b.bark');
    /* BARK lives inside El Director's scope (the assignment above may only make a stray global): a bark drawn during this run proves the hook */
    check('S3 barks on the map are drawn by the slate bubble (HZbark171b ran from the base drawing code)', b1 > 0, { forced, b0, b1 });
    /* M: one next-step card on the ☰ menu */
    for (const ts of ['', 'ts1', 'ts2']) {
      await C.ev(`document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}");` : ''}openScreen(renderMenu)`); await sleep(2200);
      const m = await J(`(()=>{${VIS}const lc=document.getElementById("lc169c"),ct=document.querySelector("#m164 #cont72"),sub=ct&&ct.querySelector(".lad171b");
        const cards=[...document.querySelectorAll("#m164 .ck169c, #m164 #cont72 .k72")].filter(vis).map(e=>e.textContent);
        /* s172 v3: rb172a's HZrub172.next0() is the 0-based next step (HZescalera.next() is 1-based there) */const nx=window.HZrub172&&typeof HZrub172.next0==="function"?HZrub172.next0():(window.HZescalera&&typeof HZescalera.next==="function"?HZescalera:HZesc91).next(),nm=lc&&(lc.querySelector(".cn169c")||{}).textContent;
        return JSON.stringify({tab:HZhub169c.tab(),lc:vis(lc),sub:vis(sub)&&sub.textContent,cards,nx,nm,act:document.activeElement&&document.activeElement.id,gold:[...document.querySelectorAll("#view .btn.gold:not(.q71)")].filter(b=>b.offsetParent).length,
          s72:(ct.querySelector(".s72")||{}).textContent,lab:HZflow164.label().es,sh:document.scrollingElement.scrollHeight,sw:document.scrollingElement.scrollWidth,ctb:Math.round(ct.getBoundingClientRect().bottom),
          off:[...document.querySelectorAll("#view button")].filter(b=>vis(b)&&(b.getBoundingClientRect().bottom>801||b.getBoundingClientRect().right>1281)).length})})()`);
      const tag = ts || 'default';
      check(`M1 ${tag}: one next-step card: the lesson card is folded into #cont72 («La escalera · Paso N: …»), one gold CTA with the focus`, m.tab === 'learn' && !m.lc && m.cards.length === 1 && new RegExp('La escalera · Paso ' + (m.nx + 1) + ': ').test(m.sub || '') && m.sub.includes((m.nm || '').trim()) && m.gold <= 1 && m.act === 'cont72' && m.s72 === m.lab, m);
      check(`M2 ${tag}: the dashboard fits 1280x800 with no scroll`, m.sh <= 800 && m.sw <= 1280 && !m.off && m.ctb <= 800, m);
      if (!ts) {
        await C.ev('__press(5,220)'); await sleep(900);
        const t = await J(`(()=>{${VIS}const lc=document.getElementById("lc169c");return JSON.stringify({tab:HZhub169c.tab(),lc:vis(lc),sub:!!document.querySelector("#cont72 .lad171b"),ca:vis(document.getElementById("ca169c"))})})()`);
        check('M3 RB (Probar): the lesson card comes back with its own action, the sub-line goes', t.tab === 'test' && t.lc && !t.sub && t.ca, t);
        await C.ev('__press(4,220)'); await sleep(900);
        const t2 = await J(`(()=>{${VIS}return JSON.stringify({tab:HZhub169c.tab(),lc:vis(document.getElementById("lc169c")),sub:!!document.querySelector("#cont72 .lad171b")})})()`);
        check('M4 LB (Aprender): folded again', t2.tab === 'learn' && !t2.lc && t2.sub, t2);
      }
      await C.ev('toWorld()'); await sleep(900);
    }
    await C.ev('document.body.classList.remove("ts1","ts2")');
    check('X1 no page errors', !C.exc.length, C.exc.slice(0, 3));
  } catch (e) { check('live run', false, String(e && e.stack || e)) } finally { C.close() }
  done();
})();
