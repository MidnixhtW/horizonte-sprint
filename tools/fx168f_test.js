/* fx168f_test (s168 Dre fix loop 3, agent f). Locks in tools/fx168f.js + fx168f_rt.js and the s168 edits to the chain files as they
   show in a built page.
   U  unit: runtime parses, no chance / network, needs fx167e, refuses a second run, a duplicate anchor throws, new text clean.
   P  page text: «suegra» names gone from the quiz and the Spire event; the advisor_167 rows in fx167d / fx167e / fx166b; lint allows
      only the Paisa visitor's own lines.
   L  live (headless Edge, fresh profile):
      W  fresh save: wild fights (wildEncounter, and every themed foe forced) only use chapter-0 or studied items; a foe whose theme
         has nothing that fits fights without its theme note; with 8+ studied items a themed foe still adds its own questions
      R  «La mesa llena» (week 3) is señorita Rina's visit: the place label, the intro, no Baye at the table; her arrival line at the
         family house comes after the visit line and keeps its recorded text
      Q  the street quiz is «Práctica con la señorita Rina», Spanish first with its English sub-line, never «suegra»
      F  the Giro intro fits 1280x800 at default / ts1 / ts2
   Usage: node tools/fx168f_test.js [page.html] [port]   (default port 9761; agent f uses 9761-9769) */
const fs = require('fs'), path = require('path');
const fx = require('./fx168f.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx168f_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 700) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const BAN = /(?<![\wáéíóúñÁÉÍÓÚÑ])(parce|parcero|vosotros|vale(?! (más|la pena))|zumo|h[aá]gale|pulsa|ILR|suegra)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina/i;
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U1b CSS keeps text >= 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/transition:\s*all/.test(fx.CSS + RT));
  const mk = extra => '<html><head></head><body><script id="fx167e_rt"></script>' + fx.EDITS.map(e => e[0]).join('\n') + (extra || '') + '</body></html>';
  check('U2 patch needs fx167e, applies once, refuses a second run, a duplicate anchor throws', (() => {
    try { fx.patch('<html><head></head><body></body></html>', RT); return false } catch (e) { if (!/after fx167e/.test(e.message)) return false }
    const p = fx.patch(mk(), RT); if (fx.EDITS.some(([a]) => p.includes(a))) return false;
    try { fx.patch(p, RT); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { fx.patch(mk(fx.EDITS[1][0]), RT); return false } catch (e) { return /more than once/.test(e.message) } })());
  check('U3 new text avoids banned forms and «suegra»; no comment in the runtime names a banned form', !fx.EDITS.some(([, b]) => BAN.test(b)) && !BAN.test(RT), fx.EDITS.filter(([, b]) => BAN.test(b)).map(x => x[1].slice(0, 80)));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const html = fs.readFileSync(file, 'utf8');
    const has = t => html.includes(t), n = t => html.split(t).length - 1;
    check('P1 the built page carries fx168f once', n('<script id="fx168f_rt">') === 1 && n(fx.MARK) === 1);
    const gone = ["La suegra's practice round", 'La suegra is impressed', 'La suegra noticed', 'Surprise quiz from your future suegra', 'Hoy está toda la familia en la mesa y todos te hablan',
      'Hablaste con la señorita Rina, Tía Tachi, los primos y Baye', 'recuerdos de memoria: ${a.cold}', '"Tengo hambre, hermano.', 'Mañana sale otra Op.', '"Op del día #"', 'decirlas a la española',
      'son femeninas: la. Con', '«yo lo hice» termina en -é', 'Someone talks to you: listen', 'Muchos son el inglés más -ar', 'Estos cuatro te llevan de lo casual', '["¡Ey, hermano!","Hey, brother!"]', '"¿Quiubo, hermano? ¿Usted sabe dónde se come bueno por acá, pues?","Hi there!'];   /* fx164d's own dead swap table may still name it */
    check('P2 old text is gone', !gone.filter(has).length, gone.filter(has));
    const want = ['Práctica con la señorita Rina', 'Ronda relámpago', fx.QUIZ_ES, fx.QUIZ_EN, 'vino de visita desde la Florida y hoy almuerzan todos en la casa de la familia', '🏠 Visita de la señorita Rina',
      'Hablaste con la señorita Rina, la tía Tachi, Fredo, Tari y Baye.', 'frases de memoria: ${a.cold}', 'frases que dijiste tú solito', '"Tengo hambre, parce. ¿Usted ya probó {c}?"', '"¡Ey, parce, volvió!"',
      '"Reto del día #"', 'Mañana sale otro reto.', 'decirlas con sonido de español', 'femeninas: la canción, la estación', 'el «yo» del pasado termina en -é (hablé)', 'esas frases vuelven después pa\' repasar',
      'Te hablan. Escucha bien. <span class="small muted hz-nogl">· Listen</span>', 'la palabra en inglés más -ar', 'te pasan de lo casual a lo formal', '["Ey, parce.","Hey, man."]', 'One more review and it sticks.'];
    check('P3 new text is in the page', !want.filter(t => !has(t) && !has(t.replace(/\\'/g, "'"))).length, want.filter(t => !has(t) && !has(t.replace(/\\'/g, "'"))));
    check('P4 Rina\'s recorded arrival line keeps its text', has('rina:["¡Ay, mijo, llegaste! Siéntate, que hoy hablamos."'));
    const { lint } = require('./lint_banned.js');
    const L = lint(html);
    check('P5 lint_banned: no hits on the page (the Paisa visitor\'s own lines are allowed by name)', !L.length, L.slice(0, 4));
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9761));
    const J = async js => { const r = await C.ev(js, 300000); try { return JSON.parse(r) } catch (e) { return r } };
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ168fok&&window.HZfx166b&&window.HZp122_campana_test)';
    try {
      await C.load(file, {}, { ready: READY }); await sleep(2000);
      for (let i = 0; i < 10 && await C.ev('mode!=="world"||(typeof dlgOpen!=="undefined"&&!!dlgOpen)'); i++) { await C.ev('__press(0,150)'); await sleep(700) }
      await C.ev('toWorld();true'); await sleep(600);
      /* W */
      const w = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const okIt=it=>it.ch===0||!!st.seen[it.id]||!!st.stars[it.lid];const studied=ITEMS.filter(it=>st.seen[it.id]||st.stars[it.lid]).length;
        const end=()=>{try{clearTimers();battle.active=false}catch(_){}toWorld()};const out={studied,wild:[],forced:{}};
        for(let i=0;i<6;i++){toWorld();await W(300);wildEncounter();await W(900);out.wild.push({foe:battle.foe&&(SPECIES[battle.foe.sp]||{}).n,ok:battle.queue.every(q=>okIt(q.it)),n:battle.queue.length});end();await W(300)}
        const themed=["Murciélago Mañana","La Duda","Excusa","Duende Spanglish","Hidra del Subjuntivo","Falso Amigo","Tilde Perdida"];const ch0=ITEMS.filter(x=>x.ch===0).slice(0,4);
        for(const nm of themed){const sp=SPECIES.findIndex(s=>s&&s.n===nm);if(sp<0){out.forced[nm]="no species";continue}toWorld();await W(250);const f=newFoe(false);f.sp=sp;
          startBattle({mode:"wild",title:"El monte",items:ch0,requeue:false,atk:4,foe:f});await W(700);
          out.forced[nm]={ok:battle.queue.every(q=>okIt(q.it)),n:battle.queue.length,tw:!!battle.twist,note:!!document.querySelector("#view .twist-note")};end();await W(250)}
        /* a player with 8+ studied items: the theme still adds its questions */
        const p7=ITEMS.filter(x=>x.ch===7).slice(0,10);p7.forEach(it=>{st.seen[it.id]={r:1,w:0}});const sp=SPECIES.findIndex(s=>s&&s.n==="Murciélago Mañana");toWorld();await W(250);const f=newFoe(false);f.sp=sp;
        startBattle({mode:"wild",title:"El monte",items:ch0,requeue:false,atk:4,foe:f});await W(700);out.vet={n:battle.queue.length,tw:!!battle.twist,ch:battle.queue.map(q=>q.it.ch)};end();p7.forEach(it=>{delete st.seen[it.id]});save();
        return JSON.stringify(out)})()`);
      check('W1 fresh save: six wild fights only use chapter-0 or studied items (theme questions too)', w.studied < 8 && w.wild.length === 6 && w.wild.every(x => x.ok && x.n >= 3), w.wild);
      const fv = Object.entries(w.forced || {});
      check('W2 every themed foe on a fresh save: no off-limits theme question, and no theme note without its questions', fv.length >= 5 && fv.every(([, x]) => typeof x === 'object' && x.ok && (x.tw ? x.n > 4 : !x.note)), w.forced);
      check('W3 with 8+ studied items Murciélago Mañana still adds its past-tense questions', w.vet && w.vet.tw && w.vet.n === 6 && w.vet.ch.filter(c => [7, 14, 15].includes(c)).length === 2, w.vet);
      /* R */
      const r = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const T=HZp122_campana_test;const out={};
        out.loc=T.locOf(16,"gmesa");const who=new Set();for(let s=0;s<6;s++){const G=T.giroBuild(15+s%7,s);out.k=G.k;G.turns.forEach(x=>who.add(x.who))}out.who=[...who];
        try{toWorld()}catch(_){}await W(300);T.arrive("gmesa",16);await W(900);out.l1={who:(document.getElementById("dlgWho")||{}).textContent||"",t:(document.getElementById("dlgTxt")||{}).dataset?document.getElementById("dlgTxt").dataset.full:""};
        await __press(0,150);await W(600);await __press(0,150);await W(700);out.l2={who:(document.getElementById("dlgWho")||{}).textContent||"",t:(document.getElementById("dlgTxt")||{}).dataset?document.getElementById("dlgTxt").dataset.full:"",open:typeof dlgOpen!=="undefined"&&!!dlgOpen};
        for(let i=0;i<6&&typeof dlgOpen!=="undefined"&&dlgOpen;i++){await __press(0,150);await W(500)}await W(800);out.after=(document.getElementById("view")||{}).innerText||"";out.after=out.after.replace(/\\s+/g," ").slice(0,300);try{toWorld()}catch(_){}
        return JSON.stringify(out)})()`);
      check('R1 «La mesa llena» happens at «🏠 Visita de la señorita Rina» (the family house)', r.loc && r.loc.b === 'ct_casa' && /Visita de la señorita Rina/.test(r.loc.place), r.loc);
      check('R2 the week-3 table has no Baye (the Rina visit table; Baye is not placed)', r.k === 'mesa' && r.who.length >= 2 && !r.who.includes('baye'), r.who);
      check('R3 arriving at the house: first the visit line, then her recorded line', /de visita desde la Florida/.test(r.l1.t) && /Visita/.test(r.l1.who) && /^¡Ay, mijo, llegaste!/.test(r.l2.t) && /Rina/.test(r.l2.who), [r.l1, r.l2]);
      check('R4 then the Giro opens with the visit framing', /vino de visita desde la Florida/.test(r.after), r.after);
      /* F: the Giro intro fits */
      for (const ts of ['', 'ts1', 'ts2']) {
        const f = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}");` : ''}try{toWorld()}catch(_){}await W(300);
          HZp122_campana_test.openStep(16,"gmesa");await W(1200);const v=document.getElementById("view");const t=v.innerText.replace(/\\s+/g," ");
          const off=[...v.querySelectorAll("button")].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().bottom>801).length;const o={vis:/vino de visita/.test(t),h:document.scrollingElement.scrollHeight,off};document.body.classList.remove("ts1","ts2");try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
        check(`F1 ${ts || 'default'}: the «La mesa llena» intro shows the visit and fits 800 px`, f.vis && f.h <= 800 && !f.off, f);
      }
      /* Q: the street quiz itself is switched off since s48 (igInspect is a no-op); its text and the Spire event still ship: check the glosses */
      const q = await J(`JSON.stringify({q:HZGL.line(${JSON.stringify(fx.QUIZ_ES)}),t:HZGL.line("Práctica con la señorita Rina")||HZGL.title("Práctica con la señorita Rina"),s:HZGL.line("Ronda relámpago")||HZGL.title("Ronda relámpago"),p:HZGL.line("Perfecto. La señorita Rina quedó encantada.")})`);
      check('Q1 the street quiz and the Spire event: Spanish first with their English sub-lines, never «suegra»', q.q === fx.QUIZ_EN && /Miss Rina/.test(q.t) && /Lightning round/.test(q.s) && /Miss Rina is impressed/.test(q.p) && !/suegra|mother-in-law/i.test(JSON.stringify(q)), q);
      check('L9 no page exceptions', !(C.exc || []).length, (C.exc || []).slice(0, 3));
    } finally { await C.close() }
  }
  console.log(`\nfx168f_test: ${ok.length} ok, ${fail.length} fail`);
  process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
