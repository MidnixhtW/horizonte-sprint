/* fx176a_test (s176 «Criaturas» on the main path; Dre playtest S9 fix #1).
   U  unit, no page: the runtime parses, no chance / network / timers / device voice / typing; the patch applies once, refuses a second
      run and needs cr170a, fx164e1 and un174b; every new Spanish line is clean (no vosotros, vale, zumo, parce, «¿qué más, pues?»,
      «señora Rina», no exclamation marks in system text, no emoji).
   L  live (headless Edge, fresh profile, fake Xbox pad, 1280x800):
      1 the ☰ menu: «Criaturas» is the last door, after «Islas» when fx175a is in; the doors stay one row; the menu fits with no
        scroll and no pager at default / ts1 / ts2, every text >= 12 px, no door label overflows
      2 by pad: the D-pad reaches the door, A opens the starter pick (fresh save), B comes back to the menu with the ring on the door
      3 «Siguiente paso»: on Day 1 before Frases it is the campaign step; with today's four steps done it is the creature step
        (menu card, HUD, HZstep, HZflow164.label agree); a pending «¿Te acuerdas?» (welcome-back) still goes first; X (HZnext) opens
        the starter pick; after the pick it is «una pelea en El monte» and opens El monte; one finished fight ticks it for the day
        (back to «Hoy está hecho · sigue: …»); after day 30 Las Tierras keeps its bonus slot
      4 the old «El Combo» crew screen is out of the visible UI (Mochila pane, Parche hub) and its code is still there
      5 no page exceptions, no text inputs
   Usage: node tools/fx176a_test.js [page.html] [port] [shotsDir]   (default port 9420; shots -> out/s176/a_*.png) */
const fs = require('fs'), path = require('path');
const step = require('./fx176a.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx176a_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 900) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  /* ---------- U ---------- */
  check('U1 runtime parses; no Math.random, network, setInterval, speechSynthesis, microphone or text inputs', (() => {
    try { new Function(RT) } catch (e) { return false }
    return !/Math\.random|\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|setInterval\(|speechSynthesis|SpeechRecognition|getUserMedia|<input|<textarea|contenteditable/i.test(RT) })());
  check('U2 patch applies once, refuses a second run, needs cr170a + fx164e1 + un174b', (() => {
    const need = '<meta name="cr170a" content="applied"><meta name="fx164e1" content="applied">';
    const base = '<html><head>' + need + '</head><body><style id="un174b"></style>' + step.EDITS.map(e => e[0]).join('\n') + '</body></html>';
    try { step.patch('<html><head></head><body></body></html>', RT); return false } catch (e) { if (!/run after/.test(e.message)) return false }
    const p = step.patch(base, RT); if (!p.includes(step.MARK) || p.split('<script id="fx176a_rt">').length !== 2) return false;
    try { step.patch(p, RT); return false } catch (e) { if (!/already/.test(e.message)) return false }
    return true })());
  const ES = (() => { const m = /const ES176a = \{([\s\S]*?)\n  \};/.exec(RT); return m ? [...m[1].matchAll(/\["([^"]+)", "([^"]+)"\]/g)].map(x => x[1]) : [] })();
  check('U3 new Spanish lines are clean (no vosotros / vale / zumo / parce / «¿qué más, pues?» / señora Rina; no ! in system text; no emoji)',
    ES.length === 3 && !ES.some(t => /(?<![\wáéíóúñ])(parce|vosotros|vale|zumo)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina|[!¡]|\p{Extended_Pictographic}/iu.test(t)), ES);

  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) { console.log('\nfx176a_test: ' + ok.length + ' ok, ' + fail.length + ' failed (unit only)'); process.exit(fail.length ? 1 : 0) }
  const html = fs.readFileSync(file, 'utf8');
  check('P1 the built page carries fx176a once', html.split(step.MARK).length === 2 && html.split('<script id="fx176a_rt">').length === 2 && html.split('<style id="fx176a">').length === 2);
  const isl = html.includes('<script id="fx175a_rt">');
  const SHOTS = path.resolve(process.argv[4] || path.join(__dirname, '..', 'out', 's176')); fs.mkdirSync(SHOTS, { recursive: true });
  const { launch } = require('./cdp150.js');
  const C = await launch(+(process.argv[3] || 9420));
  const J = async (js, ms) => { try { await C.send('Page.bringToFront') } catch (e) { } const r = await C.ev(js, ms || 120000); try { return JSON.parse(r) } catch (e) { return r } };
  const shot = async n => { const r = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SHOTS, n), Buffer.from(r.result.data, 'base64')) };
  const K = 'horizonteSprint1', SAVE = JSON.stringify({ xp: 400, stars: {}, seen: { a: { r: 1, w: 0 } }, savedAt: 1, intro: true, ftue: { done: true } });
  /* page helpers: pad press, dialogs away, menu fit probe, the D-pad walk to the door */
  const H = `const w=ms=>new Promise(r=>setTimeout(r,ms));const P=async(b,n)=>{for(let i=0;i<(n||1);i++){await __press(b,220);await w(160)}};
    const clr=async()=>{for(let k=0;k<8&&typeof dlgOpen!=="undefined"&&dlgOpen;k++){await P(0);await w(300)}};
    const foc=()=>{const a=document.activeElement;return a?(a.id||a.dataset.pane164||a.dataset.cr||a.className||a.tagName):null};
    const lbl=()=>HZflow164.label().es;
    const toDoor=async()=>{const t=()=>document.getElementById("tl176a");const path=[];for(let i=0;i<40&&document.activeElement!==t();i++){const g=t()&&t().parentElement,a=document.activeElement,inG=g&&g.contains(a);await P(inG?15:13);path.push(foc())}return {at:document.activeElement===t(),path:path.slice(-5)}};`;
  try {
    await C.load(file, { [K]: SAVE });
    for (let i = 0; i < 80; i++) { if (await C.ev('!!(window.HZcr176a&&window.HZmenu164&&window.HZcr170&&window.HZflow164&&window.HZfx174d)')) break; await C.sleep(500) }
    await C.sleep(2000);
    /* ---------- L1 the door and the menu fit ---------- */
    const m1 = await J(`(async()=>{${H}await clr();HZmenu164.open();await w(1800);const o={};
      for(const ts of ["","ts1","ts2"]){document.body.classList.remove("ts1","ts2");if(ts)document.body.classList.add(ts);await w(1200);
        const m=document.getElementById("m164"),g=m&&m.querySelector(".g164"),t=document.getElementById("tl176a");
        const doors=g?[...g.children].filter(b=>b.matches("button.t164")&&b.getClientRects().length):[];
        const txt=m?[...m.querySelectorAll("*")].filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())):[];
        const r=t&&t.getBoundingClientRect();
        o[ts||"d"]={n:doors.length,last:doors.length?doors[doors.length-1].id:"",prev:doors.length>1?doors[doors.length-2].textContent.trim():"",
          rows:new Set(doors.map(b=>Math.round(b.getBoundingClientRect().top))).size,sh:document.scrollingElement.scrollHeight,
          bot:m?Math.round(Math.max(...[...m.querySelectorAll("*")].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect().bottom))):0,
          bars:[...document.querySelectorAll("#view .hz157bar")].filter(b=>b.getClientRects().length).length,
          min:Math.min(...txt.map(e=>parseFloat(getComputedStyle(e).fontSize))),vis:!!(r&&r.width>40&&r.bottom<=800),
          over:g?[...g.querySelectorAll(".s164")].filter(s=>s.scrollWidth>s.clientWidth+1).map(s=>s.textContent):[],
          ico:!!(t&&t.querySelector(".ico174b svg,.ico174b")),label:t?t.querySelector(".s164").textContent:"",en:t?t.dataset.en:""}}
      document.body.classList.remove("ts1","ts2");await w(900);return JSON.stringify(o)})()`);
    const fitOk = k => m1[k] && m1[k].sh <= 800 && m1[k].bot <= 800 && !m1[k].bars && m1[k].min >= 12 && m1[k].vis && !m1[k].over.length && m1[k].rows === 1;
    check('L1a «Criaturas» is the last ☰ door' + (isl ? ', right after «Islas»' : '') + ', with an icon (no emoji) and an English sub-line',
      m1.d && m1.d.last === 'tl176a' && m1.d.label === 'Criaturas' && m1.d.ico && !!m1.d.en && (!isl || (m1.d.n === 10 && /^Islas/.test(m1.d.prev))), m1.d);
    check('L1b the doors stay one row and the menu fits 1280x800 with no scroll and no pager at default / ts1 / ts2; text >= 12 px; no label overflows',
      ['d', 'ts1', 'ts2'].every(fitOk), m1);
    /* without fx175a's «Islas» (9 doors) the creature door must not wrap either: hide «Islas» (or any other door) and redraw */
    const m9 = await J(`(async()=>{${H}const g=document.querySelector("#m164 .g164");const h=document.getElementById("tl175a")||[...g.querySelectorAll("button.t164")].find(b=>b.id!=="tl176a");
      h.style.setProperty("display","none","important");HZcr176a.tile();await w(300);const doors=[...g.children].filter(b=>b.matches("button.t164")&&b.getClientRects().length);
      const o={n:doors.length,cols:getComputedStyle(g).gridTemplateColumns.split(" ").length,rows:new Set(doors.map(b=>Math.round(b.getBoundingClientRect().top))).size};
      h.style.removeProperty("display");HZcr176a.tile();await w(300);o.cols2=getComputedStyle(g).gridTemplateColumns.split(" ").length;return JSON.stringify(o)})()`);
    check('L1c with 9 doors (no «Islas») the creature door still stays on the one row; back to 10 columns after', m9.n === 9 && m9.cols === 9 && m9.rows === 1 && m9.cols2 === m1.d.n, m9);
    /* ---------- L3a Day 1 before Frases: the campaign step comes first ---------- */
    const f0 = await J(`(async()=>{${H}return JSON.stringify({l:lbl(),due:HZcr176a.due(),st:HZstep().k})})()`);
    check('L3a on Day 1 before Frases «Siguiente paso» is the campaign step, not the creatures', !f0.due && /^Día 1/.test(f0.l) && f0.st !== 'f164:cr176a', f0);
    /* today's four steps done: frases (campaign), Repaso, the family talk */
    const f1 = await J(`(async()=>{${H}const R=HZp122_campana_test.DR(1);R.st=R.st||{};R.st.frases=today();st.hoy=st.hoy||{};st.hoy.review=today();st.fam=st.fam||{};st.fam.talk=st.fam.talk||{};st.fam.talk.rina=today();save();await w(300);
      const it=HZflow164.items().map(x=>x.k+":"+(x.done?1:0)+(x.skip?"s":""));
      /* a pending welcome-back «¿Te acuerdas?» still goes first */
      let rec=null;const W=window.HZwb167e;if(W&&W.todo){const t0=W.todo,r0=W.run;W.todo=()=>true;rec={l:lbl(),due:!!HZcr176a.due()};W.todo=t0}
      await clr();HZmenu164.open();await w(1800);
      const ct=document.querySelector("#m164 #cont72 .s72");
      return JSON.stringify({it,l:lbl(),en:HZflow164.label().en,k:HZflow164.next().k,st:HZstep(),ct:ct&&ct.textContent,rec})})()`);
    check('L3b with today\'s four steps done, «Siguiente paso» is the creature pick (label, HZflow164.next, HZstep and the menu card agree)',
      f1.k === 'cr176a' && /^Lo de hoy, listo · sigue: escoge tu criatura en El monte$/.test(f1.l) && f1.st && f1.st.k === 'f164:cr176a' && f1.ct === f1.l, f1);
    check('L3c a pending «¿Te acuerdas?» (welcome-back) goes ahead of the creatures', !f1.rec || (f1.rec.l === '¿Te acuerdas?' && !f1.rec.due), f1.rec);
    /* ---------- L2 the door by pad (shot: the menu with the door ringed and the creature step on the card) ---------- */
    const d1 = await J(`(async()=>{${H}const r=await toDoor();return JSON.stringify(r)})()`);
    await C.sleep(400); await shot('a_menu.png');
    const d2 = await J(`(async()=>{${H}await P(0);await w(1200);const R=document.getElementById("cr170root");return JSON.stringify({scr:R&&R.dataset.scr,inp:document.querySelectorAll("#view input,#view textarea,#view select,#view [contenteditable]").length})})()`);
    await C.sleep(300); await shot('a_starter.png');
    const d3 = await J(`(async()=>{${H}await P(1);await w(1500);return JSON.stringify({menu:!!document.querySelector("#view #m164"),foc:foc(),cr:!!document.getElementById("cr170root")})})()`);
    check('L2a the D-pad reaches «Criaturas» and A opens the starter pick on a fresh save (no text inputs)', d1.at && d2.scr === 'starter' && d2.inp === 0, { d1, d2 });
    check('L2b B comes back to the ☰ menu with the ring on «Criaturas»', d3.menu && !d3.cr && d3.foc === 'tl176a', d3);
    /* ---------- L3d X from the barrio opens the starter pick; Volver goes back to the barrio ---------- */
    const x1 = await J(`(async()=>{${H}try{toWorld()}catch(_){}await w(900);await clr();const hn=document.querySelector("#hudNext .hn164");const hud=hn?hn.textContent:null;await P(2);await w(1500);const R=document.getElementById("cr170root");const o={hud,scr:R&&R.dataset.scr};
      await P(1);await w(1200);o.mode=mode;o.cr=!!document.getElementById("cr170root");
      /* the gold «Siguiente paso» card in the ☰ menu, by A */
      await clr();HZmenu164.open();await w(1800);const ct=document.getElementById("cont72");if(ct)ct.focus();await w(200);o.cf=document.activeElement===ct;await P(0);await w(1500);const R2=document.getElementById("cr170root");o.card=R2&&R2.dataset.scr;
      await P(1);await w(1200);o.cardBack=document.querySelector("#view #m164")?"menu":(typeof mode!=="undefined"?mode:"");try{toWorld()}catch(_){}await w(600);return JSON.stringify(o)})()`);
    check('L3d the X button («Siguiente paso») opens the starter pick and B goes back to the barrio; A on the menu\'s gold card opens it too',
      x1.scr === 'starter' && x1.mode === 'world' && !x1.cr && (x1.hud === null || x1.hud === f1.l) && x1.cf && x1.card === 'starter' && x1.cardBack === 'menu', x1);
    /* pick a starter by pad: the step becomes one fight on El monte */
    const p1 = await J(`(async()=>{${H}HZnext();await w(1300);const b=document.querySelector('#cr170root [data-cr="pick"]');let n=0;while(document.activeElement!==b&&n++<6){await P(15)}
      if(document.activeElement!==b){b.focus()}await P(0);await w(1500);const R=document.getElementById("cr170root");const o={scr:R&&R.dataset.scr,starter:st.cr170.starter};
      await P(1);await w(1200);o.mode=mode;o.l=lbl();o.k=HZflow164.next().k;return JSON.stringify(o)})()`);
    check('L3e after the pick the step is «una pelea en El monte» (route screen on the pick)', p1.starter && p1.scr === 'route' && p1.k === 'cr176a' && /^Lo de hoy, listo · sigue: una pelea en El monte$/.test(p1.l), p1);
    /* X (the pad button) opens El monte; running at once is not a fight (no tick); a fight with one answer, then run, ticks the step for the day */
    const g1 = await J(`(async()=>{${H}try{toWorld()}catch(_){}await w(900);await clr();await P(2);await w(1500);const R=()=>document.getElementById("cr170root");const o={scr:R()&&R().dataset.scr};
      HZcr170.fight("wild");await w(1200);HZcr170._t.act({t:"run"});await w(900);o.ph0=R()&&R().dataset.ph;await w(400);o.done0=!!(st.cr176a&&st.cr176a.done);
      HZcr170.fight("wild");await w(1200);o.fight=R()&&R().dataset.scr;
      const fb=document.querySelector('#cr170root [data-cr="frase"]:not([disabled])')||document.querySelector('#cr170root [data-cr="truco"]:not([disabled])');if(fb)fb.click();await w(900);
      const pk=document.querySelector('#cr170root [data-cr="pick"]:not([disabled])');if(pk)pk.click();await w(1200);
      const S=HZcr170.state().S;o.ans=S?(S.right|0)+(S.wrong|0):0;if(S&&["choose","resolve","stay"].indexOf(S.phase)>=0)HZcr170._t.act({t:"run"});await w(900);o.ph=R()&&R().dataset.ph;await w(400);
      o.done=!!(st.cr176a&&st.cr176a.done);try{toWorld()}catch(_){}await w(900);o.l=lbl();o.k=HZflow164.next().k;o.due=HZcr176a.due();
      await clr();HZmenu164.open();await w(1800);const ct=document.querySelector("#m164 #cont72 .s72");o.ct=ct&&ct.textContent;return JSON.stringify(o)})()`);
    check('L3f the X button opens El monte; running before any answer does not tick; one fought fight ticks the step for today and the card goes back to «Hoy está hecho · sigue: …»',
      g1.scr === 'route' && g1.ph0 === 'ran' && !g1.done0 && g1.fight === 'battle' && g1.ans >= 1 && /^(ran|flee|win|lose|caught)$/.test(g1.ph || '') && g1.done && g1.k !== 'cr176a' && !g1.due && /^Hoy está hecho/.test(g1.l) && g1.ct === g1.l, g1);
    /* the door again: El monte (not the pick) */
    const d4 = await J(`(async()=>{${H}const r=await toDoor();await P(0);await w(1300);const R=document.getElementById("cr170root");const o={at:r.at,scr:R&&R.dataset.scr};await P(1);await w(1300);o.foc=foc();return JSON.stringify(o)})()`);
    check('L2c with a buddy the door opens El monte; B comes back to the door', d4.at && d4.scr === 'route' && d4.foc === 'tl176a', d4);
    /* ---------- L3g after day 30 Las Tierras keeps its bonus slot ---------- */
    const t1 = await J(`(async()=>{${H}st.cr176a.done=false;const c=st.p122.campana;const d=new Date(Date.now()-40*864e5);c.d0=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");for(let n=1;n<=30;n++){c.days[n]=c.days[n]||{st:{},sown:[]};c.days[n].done=true}st.flow164=null;
      st.fx164b=st.fx164b||{};st.fx164b.fw=st.fx164b.fw||{};const f=HZ164b.fw();if(f&&f.tid)st.fx164b.fw[today()]=f.tid;save();await w(300);return JSON.stringify({l:lbl(),k:HZflow164.next().k,due:HZcr176a.due()})})()`);
    check('L3g after day 30 the bonus stays Las Tierras (the creature step never replaces it)', /Las Tierras/.test(t1.l) && t1.k !== 'cr176a' && !t1.due, t1);
    /* ---------- L4 the old crew screen is out of the visible UI ---------- */
    const c1 = await J(`(async()=>{${H}try{toWorld()}catch(_){}await w(600);HZmenu164.open("moch");await w(1800);const b=document.getElementById("p129menu");const o={moch:!!document.querySelector("#m164 .p164.on"),btn:!!b,vis:!!(b&&b.getClientRects().length)};
      o.mtxt=[...document.querySelectorAll("#m164 *")].filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType===3&&/El Combo|La Pandilla/.test(n.data))).length;
      try{toWorld()}catch(_){}await w(600);HZparche122();await w(1800);o.hub=!!document.querySelector("#view .p122");const t=document.querySelector('#view button[data-mod="pandilla"]');o.tile=!!t;o.tvis=!!(t&&t.getClientRects().length);
      o.txt=/El Combo|La Pandilla/.test([...document.querySelectorAll("#view button")].filter(e=>e.getClientRects().length).map(e=>e.textContent).join("|"));
      o.code=!!(window.HZpandilla129&&typeof HZpandilla129.open==="function");try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
    check('L4 «El Combo» is out of the visible UI (Mochila pane, Parche hub); its code stays', c1.moch && !c1.vis && !c1.mtxt && !c1.tvis && !c1.txt && c1.code && c1.hub, c1);
    /* ---------- L5 ---------- */
    check('L5 no page exceptions', !C.exc.length, C.exc.slice(0, 5));
  } catch (e) { check('L run', false, e.stack || String(e)) }
  finally { C.close() }
  console.log('\nfx176a_test: ' + ok.length + ' ok, ' + fail.length + ' failed');
  setTimeout(() => process.exit(fail.length ? 1 : 0), 1500);
})();
