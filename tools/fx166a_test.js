/* fx166a_test (s166 Dre round, slice a «town and story»).
   U  unit: runtime parses, no chance / network, CSS text >= 12 px, no transition:all, refuses a second run, needs fx165b,
      the 💭 option order is a seeded shuffle (stable per beat, right reply not always on top).
   E  encounters: the pad ring starts on 🔊 when the beat has a line, else on the top option (never «always a wrong one»);
      end cards put the ring on the way forward, not on a tap-to-gloss word.
   G  the mango gift: señorita Rina's recorded line plays (🔊 shown).
   D  El Director's panel fits 1280x800 at default, Large and Larger text; «Cómo decide» folds; no «Electric scooter».
   R  💭 Recuerdo: talking to the messenger opens the recall even through later talkTo wrappers; the route clears; a press within
      0.6 s of the options appearing does nothing.
   V  route count: no visible «N/58»; Progreso's «Pasos de tu ruta» is the one count the player sees.
   Usage: node tools/fx166a_test.js [page.html] [port]   (default port 9714) */
const fs = require('fs'), path = require('path');
const fx = require('./fx166a.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx166a_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/transition:\s*all/.test(fx.CSS + RT));
  check('U3 patch refuses a second run and needs fx165b', (() => {
    const h = '<html><head></head><body><script id="fx165b_rt"></script>' + fx.ANCHORS.join('\n') + '</body></html>';
    const p = fx.patch(h, RT); try { fx.patch(p, RT); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { fx.patch('<html><head></head><body>' + fx.ANCHORS.join('\n') + '</body></html>', RT); return false } catch (e) { return /after fx165b/.test(e.message) } })());
  check('U4 every anchor is replaced exactly once', (() => { const h = '<html><head></head><body><script id="fx165b_rt"></script>' + fx.ANCHORS.join('\n') + '</body></html>'; const p = fx.patch(h, RT); return fx.ANCHORS.slice(0, 3).every(a => !p.includes(a)) && p.split(fx.ANCHORS[3]).length === 2 && p.includes('HZopenRecall166a') })());
  /* U5: run the new order() on fake beats: stable per beat, a permutation, and the right reply (index 0 in the data) is not on top every time */
  const u5 = (() => { const h = '<html><head></head><body><script id="fx165b_rt"></script>' + fx.ANCHORS.join('\n') + '</body></html>'; const p = fx.patch(h, RT);
    const src = p.slice(p.indexOf('function order(c)'), p.indexOf('return a}', p.indexOf('function order(c)')) + 9);
    const order = new Function('dayN', src + ';return order');
    let top = 0, n = 0, stable = true, perm = true;
    for (let day = 1; day <= 6; day++) { const o = order(() => day);
      for (let i = 0; i < 4; i++) for (const t of ['El kiosco de arepas', 'Mangos en Bazurto', 'Un regalo en Las Bóvedas']) {
        const c = { i, E: { title: t }, b: { say: 'línea ' + i, ch: [{ ok: 1, say: 'bien' }, { ok: 0, say: 'mal' }, { ok: 0, act: 'gesto' }] } };
        const a = o(c), b = o(c); if (a.join() !== b.join()) stable = false; if (a.slice().sort().join() !== '0,1,2') perm = false; n++; if (a[0] === 0) top++ } }
    return { top, n, stable, perm } })();
  check('U5 💭 options: a stable seeded permutation; the right reply is on top only about a third of the time', u5.stable && u5.perm && u5.top > 0 && u5.top < u5.n * 0.6, u5);
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9714));
    const J = async js => { const r = await C.ev(js); try { return JSON.parse(r) } catch (e) { return r } };
    const K = 'horizonteSprint1';
    const mk = () => JSON.stringify({ xp: 100, stars: {}, seen: { a: { r: 1, w: 0 } }, savedAt: 1, intro: true, ftue: { done: true } });
    const fits = `(()=>{const de=document.scrollingElement;return {h:de.scrollHeight,ih:innerHeight}})()`;
    try {
      await C.load(file, { [K]: mk() }, { ready: '!!(window.HZ166aok&&window.HZd108&&document.getElementById("view")&&typeof toWorld==="function")' }); await sleep(2500);
      for (let k = 0; k < 8 && await C.ev('typeof dlgOpen!=="undefined"&&!!dlgOpen'); k++) { await C.ev('__press(0,250)'); await sleep(500) }
      await C.ev('toWorld()'); await sleep(600);
      /* E1: kiosco beat 1 has a line → the ring is on 🔊 */
      await C.ev('HZenc108("kiosco")'); await sleep(1800);
      const e1 = await J(`JSON.stringify((()=>{const f=document.querySelector(".hz-pf")||document.activeElement;return {id:f&&f.id,c:f&&f.dataset&&f.dataset.c108}})())`);
      check('E1 encounter beat with a line: the pad ring starts on 🔊', e1.id === 'rp108', e1);
      /* walk the kiosco to its pay beat (no line): the ring is on the top option */
      const e2 = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const D=HZd108().enc.kiosco.beats;
        for(let s=0;s<6;s++){const g=document.getElementById("go108");if(g){g.click();await W(900);continue}
          const os=[...document.querySelectorAll("#view [data-c108]")];if(!os.length)break;
          const h=(document.querySelector("#view .small.muted")||{}).textContent||"";const bi=(+((h.match(/(\\d+)\\s*\\/\\s*(\\d+)/)||[])[1]||1))-1;
          if(!D[bi].say){const f=document.querySelector(".hz-pf")||document.activeElement;return JSON.stringify({bi,top:os[0]===f,fc:f&&f.dataset&&f.dataset.c108})}
          await W(700);const k=D[bi].ch.findIndex(c=>c.ok);os.find(b=>+b.dataset.c108===k).click();await W(1000)}return JSON.stringify({none:1})})()`);
      check('E2 encounter beat without a line: the ring is on the top option (no tell)', e2.top === true, e2);
      /* E3: finish the kiosco; the debrief/end card ring is on the way forward, never a gloss word */
      const e3 = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const D=HZd108().enc.kiosco.beats;
        for(let s=0;s<8;s++){const g=document.getElementById("go108");if(g){g.click();await W(900);continue}const os=[...document.querySelectorAll("#view [data-c108]")];if(!os.length)break;
          const h=(document.querySelector("#view .small.muted")||{}).textContent||"";const bi=(+((h.match(/(\\d+)\\s*\\/\\s*(\\d+)/)||[])[1]||1))-1;await W(700);const k=D[bi].ch.findIndex(c=>c.ok);os.find(b=>+b.dataset.c108===k).click();await W(1000)}
        await W(1200);const f=document.querySelector(".hz-pf")||document.activeElement;return JSON.stringify({id:f&&f.id,t:f&&(f.textContent||"").trim().slice(0,30),gl:!!(f&&f.classList.contains("w108t")),nx:!!document.getElementById("nx108")})})()`);
      check('E3 encounter end card: the ring is on the way forward, not a gloss word', !e3.gl && (e3.id === 'nx108' || /Volver al barrio|▶/.test(e3.t)), e3);
      check('R0 after the late wrappers load, talkTo is fx166a\'s (outermost)', await C.ev('!!(typeof talkTo==="function"&&talkTo.__z166a&&window.HZopenRecall166a)'));
      /* G1: the mango gift (needs the mangos in the bag) */
      await C.ev('toWorld()'); await sleep(500);
      const g1 = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const e=HZs108();e.bag=e.bag||[];if(!e.bag.includes("Mangos ×5"))e.bag.push("Mangos ×5");save();
        HZenc108("regalo");await W(1800);const o=document.querySelector("#view [data-c108]");if(!o)return JSON.stringify({noopt:1,t:document.getElementById("view").innerText.slice(0,200)});await W(700);o.click();await W(1200);
        const v=document.getElementById("view");return JSON.stringify({line:/¿Quieres un jugo de mango\\?/.test(v.innerText),rr:!!document.getElementById("rr108"),who:/Señorita Rina/.test(v.innerText)})})()`);
      check('G1 mango gift: señorita Rina answers with her recorded line (🔊)', g1.line && g1.rr && g1.who, g1);
      /* D: El Director's panel */
      for (const c of ['', 'ts1', 'ts2']) {
        const d = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));toWorld();await W(400);document.body.classList.remove("ts1","ts2");${c ? `document.body.classList.add("${c}");` : ''}
          HZdir118();await W(1800);const de=document.scrollingElement;const ai=document.querySelector("#view .ai118");const v=document.getElementById("view").innerText;
          const fold=!!ai.querySelector("details.d166a");const sm=ai.querySelector("details.d166a>summary");
          const o={h:de.scrollHeight,fold,en:/Electric scooter/.test(ai.textContent),es:/Scooter eléctrico/.test(ai.textContent),sum:sm?sm.textContent.trim().slice(0,30):null,pager:!!ai.__hz157,
            /* s173: «Llévame al recuerdo» stays on screen (in the title row at Large / Larger text) and nothing spills sideways */
            dg:(b=>b?{vis:b.getClientRects().length>0,r:Math.round(b.getBoundingClientRect().right),b:Math.round(b.getBoundingClientRect().bottom)}:null)(document.getElementById("dg118")),w:de.scrollWidth};
          /* s173: on a spill, name the visible boxes (label, top, height) so the culprit shows in the log */
          if(o.h>800)o.kids=[...ai.children].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect();return (e.innerText||"").slice(0,24).replace(/\\n/g," ")+"@"+Math.round(r.top)+"+"+Math.round(r.height)}).concat([...document.querySelectorAll(".hz157bar,.hz157")].filter(e=>e.getClientRects().length).map(e=>"bar@"+Math.round(e.getBoundingClientRect().top)+"+"+Math.round(e.getBoundingClientRect().height)));
          document.body.classList.remove("ts1","ts2");return JSON.stringify(o)})()`);
        check(`D1 ${c || 'default'}: El Director's panel fits 800 px, Spanish vehicle names`, d.h <= 800 && d.w <= 1280 && (!d.dg || (d.dg.vis && d.dg.r <= 1280 && d.dg.b <= 800)) && !d.en && d.es, d);
        if (!c) check('D2 default text: «Cómo decide el Director» folds into a pad-focusable ▶ line', d.fold && /Cómo decide|Cerebro/.test(d.sum || ''), d);
        await sleep(400);
      }
      /* R: a 💭 messenger from a finished encounter two days ago; talk through the outer talkTo */
      await C.ev('toWorld()'); await sleep(500);
      await C.ev('(()=>{const d=new Date(Date.now()-2*864e5).toISOString().slice(0,10);st.e108.done.bazurto=d;st.e108.done.kiosco=d;st.ai118=st.ai118||{};st.ai118.start=d;save()})()');
      let m = null; for (let i = 0; i < 15 && !m; i++) { await sleep(1000); await C.ev('(()=>{const s=document.getElementById("stop114");if(s){const b=[...s.querySelectorAll("button")].find(b=>/Seguir/.test(b.textContent));b&&b.click()}if(typeof dlgOpen!=="undefined"&&dlgOpen)advanceDlg()})()'); m = await C.ev('HZdirector118().msgr') }
      check('R1 a 💭 messenger is chosen', !!m, m);
      if (m) {
        const r = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const n=NPCS.find(n=>n.id===${JSON.stringify(m)});st.nav={npc:n.id,label:"test"};
          /* a later wrapper that would answer every NPC with its own card (like fx129b for its barrio people) sits under fx166a's */
          const own=talkTo;window.__evil166=0;talkTo=function(n){window.__evil166=1};/* like fx129b: answers with its own card */document.getElementById("view").appendChild(document.createElement("i"));await W(400);
          P.x=n.x;P.y=n.y+1;P.dir="up";talkTo(n);await W(1200);
          const v=document.getElementById("view");const o={recall:!!document.getElementById("rct118")||!!v.querySelector("[data-rc118]"),nav:st.nav,mode,evil:window.__evil166,top:!!talkTo.__z166a};
          const t=document.getElementById("rct118");if(t){t.click();await W(200);const b=v.querySelector("[data-rc118]");const n0=HZbr90.state().log.length;if(b)b.click();await W(300);o.eaten=HZbr90.state().log.length===n0&&!document.getElementById("rcg118");
            await W(700);const b2=v.querySelector("[data-rc118]");if(b2)b2.click();await W(600);o.answered=!!document.getElementById("rcg118")}
          return JSON.stringify(o)})()`);
        check('R2 talking to the messenger opens the 💭 recall (even under a later NPC-card wrapper) and clears the route', r.recall && !r.nav && r.evil === 0 && r.top, r);
        check('R3 a press within 0.6 s of the options appearing does nothing; a later one answers', r.eaten === true && r.answered === true, r);
        await C.ev('toWorld()'); await sleep(500);
      }
      /* V: route counts */
      const v = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const seen=[];const grab=()=>{const t=document.body.innerText;const m=t.match(/\\b\\d+\\s*\\/\\s*5[68]\\b[^\\n]{0,20}/g);if(m)seen.push(...m)};
        for(const f of [()=>HZprog(),()=>HZmenu164.open("top"),()=>HZmenu164.open("hoy"),()=>HZmenu164.open("mapa")]){toWorld();await W(400);f();await W(1400);
          for(let p=0;p<6;p++){grab();const b=document.querySelector(".hz157bar");if(!b)break;const l=b.innerText;__press(5,120);await W(700);const b2=document.querySelector(".hz157bar");if(!b2||b2.innerText===l)break}}
        toWorld();return JSON.stringify({seen:[...new Set(seen)]})})()`);
      check('V1 no visible «N/58» route count; Progreso shows one «N/56»', !v.seen.some(x => /\/\s*58/.test(x)) && v.seen.some(x => /\/\s*56/.test(x)), v);
      check('X1 no page exceptions', !(C.exc || []).length, (C.exc || []).slice(0, 3));
    } finally { await C.close() }
  }
  console.log(`\nfx166a_test: ${ok.length} ok, ${fail.length} fail`);
  process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
