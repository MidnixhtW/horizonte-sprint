/* fx166b_test (s166, Dre round 6, agent b: play systems).
   U  unit: runtime parses, no chance / network, CSS text >= 12 px and no transition:all, new text free of banned forms,
      patch refuses a second run and needs fx165b, every text anchor matches exactly once in a fixture.
   P  built page: the Paisa visitor's three lines are swapped (s168: he keeps «parce», only his English changes), «● REC» is gone.
   H  Parche hub: tile badges show the module initial, never a digit, and no pad glyph rule draws A/B/X/Y on them.
   W  a fresh save's wild fight (wildEncounter) only uses chapter 0 or studied items; a direct startBattle keeps its own items.
   T  fight report text: the mandado line with fx164f's word joiner and the bounty name come out in Spanish first.
   C  Confianza person page at default / ts1 / ts2: no scroll (paged), the face shows, one LB / RB pair, tabs without raw emoji.
   G  La gente del barrio: «Amistad ♥♡♡♡♡» shows its filled heart.
   D  Doblaje take: «¡Acción! Dilo en voz alta.», no «REC».
   R  a perfect wild fight's report says «Sin fallos. Ahora te toca …» in Spanish.
   Usage: node tools/fx166b_test.js [page.html] [port]   (default port 9721) */
const fs = require('fs'), path = require('path');
const fx = require('./fx166b.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx166b_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const BAN = /(?<![\wáéíóúñÁÉÍÓÚÑ])(parce|parcero|vosotros|vale(?! (más|la pena))|zumo|h[aá]gale|pulsa|ILR)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina/i;
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/transition:\s*all/.test(fx.CSS + RT));
  /* s168 (class A): the Paisa visitor says «parce» on purpose again (advisor_167 row 4); lint_banned allows exactly his lines */
  const paisa168 = b => /^\["(Ey, parce\.|¡Eso, parce! Usted|¿Qué más, parce\? ¿Usted sabe)/.test(b);
  check('U3 new text avoids banned forms (the Paisa visitor\'s own «parce» aside)', !fx.EDITS.some(([, b]) => !paisa168(b) && BAN.test(b)) && !BAN.test(RT.replace(/\/\*[\s\S]*?\*\//g, '')) && fx.EDITS.filter(([, b]) => paisa168(b)).length === 3, fx.EDITS.filter(([, b]) => BAN.test(b)).map(x => x[1]));
  check('U4 patch: each anchor once, refuses a second run, needs fx165b', (() => {
    const h = '<html><head></head><body><script id="fx165b_rt"></script>' + fx.EDITS.map(e => e[0]).join('\n') + '</body></html>';
    const p = fx.patch(h, RT); if (fx.EDITS.some(([a]) => p.includes(a))) return false;
    try { fx.patch(p, RT); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { fx.patch(h.replace('<script id="fx165b_rt"></script>', ''), RT); return false } catch (e) { if (!/after fx165b/.test(e.message)) return false }
    try { fx.patch(h + fx.EDITS[0][0], RT); return false } catch (e) { return /more than once/.test(e.message) } })());
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const html = fs.readFileSync(file, 'utf8');
    /* s174: un174c's copy pass (data/un174c_copy.json) may rewrite one of these new lines again (the perfect-fight toast loses its «¡…!»); then its un174c form counts */
    const cp174 = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'un174c_copy.json'), 'utf8')).filter(e => e.where === 'src') } catch (e) { return [] } })();
    const has174 = b => html.includes(b) || cp174.some(e => e.old.includes(b) || b.includes(e.old) ? html.includes(e.new) && !html.includes(e.old) : false);
    check('P1 the Paisa visitor\'s three lines carry their new English (s168: he keeps «parce», advisor_167), «● REC» gone', fx.EDITS.every(([a]) => !html.includes(a)) && fx.EDITS.every(([, b]) => has174(b)) && !html.includes('<div class="dj122-rec">● REC</div>'), fx.EDITS.filter(([, b]) => !has174(b)).map(([, b]) => b.slice(0, 60)));
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9721));
    const J = async js => { const r = await C.ev(js); try { return JSON.parse(r) } catch (e) { return r } };
    try {
      await C.load(file, {}, { ready: '!!(window.HZ166bok&&window.HZparcheHub&&document.getElementById("view")&&typeof toWorld==="function")' }); await sleep(2500);
      for (let k = 0; k < 10 && await C.ev('mode!=="world"||(typeof dlgOpen!=="undefined"&&!!dlgOpen)'); k++) { await C.ev('__press(0,150)'); await sleep(700) }
      await C.ev('toWorld()'); await sleep(600);
      /* H */
      const h = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));await __press(7,150);await W(1800);if(mode!=="screen")HZparcheHub();await W(1500);
        const T=[...document.querySelectorAll("#view .z159mods button.opt[data-mod]")];const o=T.map(b=>{const k=b.querySelector(":scope>.k");const a=k?getComputedStyle(k,"::after").content:"";
          const vis=k?(k.textContent.replace(/\\u200b/g,"")):"";return {m:b.dataset.mod,t:vis,a,n:b.dataset.n126||null,fs:k?parseFloat(getComputedStyle(k).fontSize):0}});return JSON.stringify(o)})()`);
      check('H1 hub tiles: badges are letters (never digits), no data-n126, no A/B/X/Y drawn, readable', Array.isArray(h) && h.length >= 6 && h.every(x => /^\p{L}$/u.test(x.t) && !x.n && !/"[ABXY✕○□△]"/.test(x.a) && x.fs >= 12), h);
      await C.ev('toWorld()'); await sleep(500);
      /* S: Sin red list, a boss tile with its picture does not draw the same thing again as an emoji */
      const sr = await J(`(async()=>{toWorld();await new Promise(r=>setTimeout(r,300));HZparcheMods.find(x=>x.id==="boss").open();await new Promise(r=>setTimeout(r,1500));
        const T=[...document.querySelectorAll("#view .opt .c108[data-pic]")].filter(c=>c.querySelector(":scope>img.pic123"));
        const o={tiles:T.length,dup:T.filter(c=>{const e=c.querySelector(":scope>b>.em76:first-child");return e&&e.getClientRects().length}).length,sh:document.scrollingElement.scrollHeight};toWorld();return JSON.stringify(o)})()`);
      check('S1 Sin red list: a tile that shows its picture hides the duplicate emoji; fits', sr.tiles >= 1 && sr.dup === 0 && sr.sh <= 800, sr);
      await sleep(400);
      /* W */
      const w = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const studied=ITEMS.filter(it=>st.seen[it.id]||st.stars[it.lid]).length;const out={studied,f:[]};
        for(let i=0;i<4;i++){toWorld();await W(300);wildEncounter();await W(1200);out.f.push(battle.queue.map(q=>q.it.ch===0||!!st.seen[q.it.id]||!!st.stars[q.it.lid]));try{clearTimers();battle.active=false}catch(_){}toWorld();await W(300)}
        const its=ITEMS.filter(x=>x.ch===9).slice(0,3);startBattle({mode:"wild",title:"El monte",items:its,requeue:false,atk:4});await W(600);out.direct=battle.queue.every(q=>q.it.ch===9);try{clearTimers();battle.active=false}catch(_){}toWorld();return JSON.stringify(out)})()`);
      check('W1 fresh save: every wild fight item is chapter 0 or already studied', w.studied < 8 && w.f.length === 4 && w.f.every(a => a.length >= 3 && a.every(Boolean)), w);
      check('W2 a direct startBattle keeps the items it was given', w.direct === true, w);
      /* T */
      const t = await J(`JSON.stringify([HZtt126("2 more for the daily mandado “Win 3 battles” (+$\\u20606)"),HZtt126("1 more for the bounty “Beat any boss with zero misses”"),HZtt126("Hit!")])`);
      check('T1 mandado line with the word joiner and bounty names come out Spanish first, English kept as the sub-line', /^Te faltan 2 para el mandado del día «Gana 3 peleas» \(\+\$⁠?6\)<span class="hz-gl"/.test(t[0]) && /^Te falta 1 para la recompensa «Vence a un jefe sin un solo fallo»<span class="hz-gl"[^>]*>1 more for the bounty “Beat any boss with zero misses”/.test(t[1]), t);
      /* C */
      for (const ts of ['', 'ts1', 'ts2']) {
        const c = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}");` : ''}toWorld();await W(400);
          HZparcheMods.find(x=>x.id==="confianza").open();await W(1000);const em=[...document.querySelectorAll("#view button")].find(b=>/Emily/.test(b.textContent));if(em)em.click();await W(2600);
          const f=document.querySelector("#view .f129face .em76");const fr=f&&f.getBoundingClientRect();
          const o={sh:document.scrollingElement.scrollHeight,bar:!!document.querySelector("#view .hz157bar"),face:!!fr&&fr.width>8,pads:[...document.querySelectorAll("#view .f129tabs>.f129pad")].filter(e=>e.getClientRects().length).length,
            emo:[...document.querySelectorAll("#view .f129tab")].some(t=>[...t.childNodes].some(n=>n.nodeType===3&&/\\p{Extended_Pictographic}/u.test(n.nodeValue)))};
          document.body.classList.remove("ts1","ts2");toWorld();return JSON.stringify(o)})()`);
        check(`C1 ${ts || 'default'}: Confianza person page fits 800 px, face shows, one LB/RB pair, tabs without raw emoji`, c.sh <= 800 && c.face && c.pads === 0 && !c.emo, c);
        await sleep(500);
      }
      /* G */
      const g = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));toWorld();await W(400);HZparcheMods.find(x=>x.id==="gente").open();await W(1200);
        [...document.querySelectorAll("#view button")].find(b=>/Salir a la calle/.test(b.textContent)).click();await W(1500);
        for(let i=0;i<8&&![...document.querySelectorAll("#view .lbl")].some(e=>/Amistad/.test(e.textContent));i++){const op=[...document.querySelectorAll("#view button.opt")].filter(b=>b.getClientRects().length)[0];if(op)op.click();await W(900);const s=[...document.querySelectorAll("#view button")].find(b=>/Seguir/.test(b.textContent));if(s){s.click();await W(1200)}}
        const h=[...document.querySelectorAll("#view .lbl")].find(e=>/Amistad/.test(e.textContent));/* s174: un174b draws the filled heart as a pixel icon (.ico174b[data-i=heart]) and keeps the old ♥ glyph in a hidden .kp174b span */
        const hs=h?[...h.querySelectorAll(".em76,.ico174b[data-i=heart]")].filter(e=>!e.closest(".kp174b")&&(e.matches(".ico174b")||/♥/.test(e.getAttribute("aria-label")||""))):[];
        return JSON.stringify({lbl:h&&h.textContent,shown:hs.map(e=>Math.round(e.getBoundingClientRect().width))})})()`);
      check('G1 «Amistad» meter: the filled heart shows', g.lbl && /♥/.test(g.lbl) && g.shown.length >= 1 && g.shown.every(x => x > 4), g);
      /* D */
      const d = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));toWorld();await W(400);const s=HZs108();s.done=s.done||{};s.done.kiosco=today();save();HZparcheMods.find(x=>x.id==="dub").open();await W(1200);
        const b1=[...document.querySelectorAll("#view button")].find(b=>/con guion/.test(b.textContent));if(b1){b1.click();await W(1500)}
        const op=[...document.querySelectorAll("#view button")].find(b=>/«/.test(b.textContent)&&!/🤷|🤔|👋/.test(b.textContent));if(op){op.click();await W(1200)}
        const dd=[...document.querySelectorAll("#view button")].find(b=>/Dóblalo/.test(b.textContent));if(dd){dd.click();await W(1500)}
        const r=document.querySelector("#view .dj122-rec");return JSON.stringify({t:r&&r.innerText,rec:/\\bREC\\b/.test(document.getElementById("view").innerText),sh:document.scrollingElement.scrollHeight})})()`);
      check('D1 Doblaje take says «¡Acción! Dilo en voz alta.» (sub-line «Say it out loud. Nothing is recorded.», no «Action!») and never «REC»; fits', d.t && /^¡Acción! Dilo en voz alta\./.test(d.t) && /Say it out loud\. Nothing is recorded\./.test(d.t) && !/Action!/.test(d.t) && !d.rec && d.sh <= 800, d);
      /* R */
      const r = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));toWorld();await W(500);st.hp=maxHP();wildEncounter();await W(1600);
        for(let k=0;k<60&&battle&&battle.active;k++){if(battle.phase==="result"){nextQ();await W(350);continue}
          const a98=[...document.querySelectorAll("#view button.a98o")];if(a98.length&&battle.A98&&battle.A98.pick==null){a98[battle.A98.o.findIndex(o=>o.ok)].click();await W(350);const s=document.getElementById("a98go");s&&s.click();await W(350);continue}
          if(battle.phase==="q"){const q=battle.queue[battle.i];answer(q.opts.findIndex(o=>o.ok));await W(350);continue}
          if(battle.phase==="timing"){battle._hit?battle._hit():strike(.5);await W(300);continue}await W(300)}
        await W(1500);const v=document.getElementById("view").innerText;const o={sin:/Sin fallos\\. Ahora te toca Ritmo/.test(v),en:/Next: speed \\(Ritmo\\)/.test(v)};try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
      check('R1 a perfect wild fight\'s report: «Sin fallos. Ahora te toca Ritmo …» in Spanish, no English-only line', r.sin && !r.en, r);
      check('X1 no page exceptions', !(C.exc || []).length, (C.exc || []).slice(0, 3));
    } finally { await C.close() }
  }
  console.log(`\nfx166b_test: ${ok.length} ok, ${fail.length} fail`);
  process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
