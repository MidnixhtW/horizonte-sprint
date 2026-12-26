/* fx176d_test (Dre S9 fixes #4 honest marks and #5 pad hygiene).
   U  unit, no browser: step hygiene (needs its prerequisites, applies once, both anchors once, refuses a second run); the runtime parses
      and has no Math.random, network, setInterval, speech or text inputs.
   L  live (headless Edge, fresh profile, 1280x800, fake Xbox pad):
      H  a one-day run of right answers leaves every step at ✓ or lower (v1 stat, HZescalera.mark, saved marks), two days of evidence
         lets ★ through, a saved same-day ★ goes back to ✓, and right after a miss no ✓ celebration or ✓ toast fires (both come after
         the next right answer);
      A  mashing A on a fresh question: no answer before 350 ms; a second question re-arms the guard; a live number inside an option
         does not keep A locked;
      R  A,A on a crate: one purchase and the reveal stays open;
      M  the ☰ menu D-pad lands on the nearest control in the pressed direction (Up / Left from «Siguiente paso» and a walk over the tiles);
      Y  START then Y opens La escalera from the barrio (2 presses); the Y keycap shows in pad mode only; the menu fits at default, ts1, ts2;
         with English «mantener» a held Y shows English on the menu and a short tap opens La escalera;
      C  La Campaña / La escalera from the menu: B goes back to the menu (ring back on its tile); from the barrio: B goes back to the barrio;
      no page errors.
   Usage: node tools/fx176d_test.js <page.html patched with fx176d> [port]   (port default 9423) */
const fs = require('fs'), path = require('path');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 900) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const step = require('./fx176d.js');
const done = () => { console.log(`\nfx176d_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0) };
(async () => {
  /* ---------- U0 hygiene ---------- */
  check('U0 patch needs fx169f / fx169c / un174b, adds the marker and the runtime once, refuses a second run and a missing anchor', (() => {
    const page = '<html><head></head><body>' + step.NEEDS.join(' ') + '</body></html>';
    try { step.patch('<html><head></head><body></body></html>'); return 'no prereq check' } catch (e) { if (!/run after/.test(e.message)) return e.message }
    const p = step.patch(page); if (p.split(step.MARK).length !== 2 || p.split('<script id="fx176d_rt">').length !== 2 || p.indexOf('<script id="fx176d_rt">') > p.lastIndexOf('</body>')) return 'bad patch';
    try { step.patch(p); return 'twice' } catch (e) { if (!/already/.test(e.message)) return e.message }
    try { step.patch(page.replace('</head>', '')); return 'missing anchor passed' } catch (e) { if (!/anchor missing/.test(e.message)) return e.message }
    return true })() === true);
  check('U1 runtime parses; no Math.random, network, setInterval, speechSynthesis, microphone or text inputs', (() => {
    try { new Function(step.RT) } catch (e) { return false }
    return !/Math\.random|\bfetch\s*\(|XMLHttpRequest|setInterval\(|speechSynthesis|getUserMedia|SpeechRecognition|<input|<textarea|contenteditable/.test(step.RT) })());
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) { console.log('(no page: unit hygiene only)'); return done() }
  const html = fs.readFileSync(file, 'utf8');
  check('P1 the page carries fx176d once, the runtime after un174d', html.split(step.MARK).length === 2 && html.split('<script id="fx176d_rt">').length === 2 && html.indexOf('<script id="fx176d_rt">') > html.indexOf('<script id="un174d_rt">'));
  const { launch, sleep } = require('./cdp150.js');
  const C = await launch(+(process.argv[3] || 9423));
  const SH = path.join(__dirname, '..', 'out', 's176'); fs.mkdirSync(SH, { recursive: true });
  const shot = async n => { const s = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SH, n), Buffer.from(s.result.data, 'base64')) };
  const J = async e => { const r = await C.ev(e); try { return JSON.parse(r) } catch (_) { return r } };
  const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ169cok&&window.HZ176dok&&window.HZfx176d&&HZfx176d.ok.boot)';
  const hold = async (i, w) => { await C.ev('__press(' + i + ',120)'); await sleep(w || 700) };
  const act = () => C.ev('(a=>!a||a===document.body?"BODY":(a.id||a.dataset.pane164||(a.dataset.et169c!=null?"et"+a.dataset.et169c:"")||(a.dataset.tab169c?"tab:"+a.dataset.tab169c:"")||(a.textContent||"").trim().slice(0,30)))((window.PD130pad&&PD130pad.focusEl)||document.activeElement)');
  const FITS = `(()=>{const de=document.scrollingElement;const off=[...document.querySelectorAll('#view button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281||r.top<-1)}).length;return JSON.stringify({h:de.scrollHeight,w:de.scrollWidth,off})})()`;
  const W = 'const w=ms=>new Promise(r=>setTimeout(r,ms));';
  try {
    await C.load(file, {}, { ready: READY }); await sleep(1500);
    for (let i = 0; i < 12 && await C.ev('mode') !== 'world'; i++) await hold(0, 900);
    check('L0 the opening reaches the barrio; every fx176d hook is installed', await C.ev('mode') === 'world' && await C.ev('Object.values(HZfx176d.ok).every(Boolean)'), await J('JSON.stringify(HZfx176d.ok)'));

    /* ---------- H  honest marks ---------- */
    /* H4 first, on a clean ladder: step 3 rises from Visto to ✓ right after a miss; neither the celebration nor a ✓ toast may fire on the miss */
    const h4 = await J(`(async()=>{${W}await w(1800);HZjuice169e.check();await w(700);
      const ids=HZesc91.ixFull()[2].ids.slice(0,3),nm=(typeof ESC!=="undefined"&&ESC[2])?String(ESC[2][0]):"Paso 3",has=t=>t.includes(nm)&&!/Paso 3\d/.test(t),raw=HZesc91.stat.raw176d,before=raw(2);
      const cels=[];const mo=new MutationObserver(()=>{document.querySelectorAll(".cel169e").forEach(c=>{const t=c.textContent;if(!cels.some(x=>x.t===t))cels.push({t,at:performance.now()})})});mo.observe(document.body,{childList:true});
      const toasts=[];const mo2=new MutationObserver(()=>{document.querySelectorAll(".toast").forEach(c=>{const t=c.textContent;if(/176d/.test(t)&&!toasts.some(x=>x.t===t))toasts.push({t,at:performance.now()})})});mo2.observe(document.body,{childList:true,subtree:true});
      const t0=performance.now();sfx.no();ids.forEach(id=>{st.seen[id]=Object.assign({},st.seen[id]||{},{r:3,w:0,t:Date.now()})});toast("✓ prueba 176d");
      const rawNow=raw(2),frozenStat=HZesc91.stat(2);await w(1300);
      const onMiss=cels.filter(c=>has(c.t)).length,shownL=()=>HZfx176d.log.filter(l=>l.t==="shown"&&/prueba 176d/.test(l.s)).length,toastMiss=toasts.length+shownL();
      const t1=performance.now();sfx.ok();await w(2600);mo.disconnect();mo2.disconnect();
      const after=cels.filter(c=>has(c.t)&&c.at>t1),tAfter={length:shownL()};
      return JSON.stringify({ids:ids.length,before,rawNow,frozenStat,onMiss,toastMiss,after:after.map(c=>c.t),tAfter:tAfter.length,fr:HZfx176d.fr.n,held:HZfx176d.log.filter(l=>l.t==="held").length})})()`);
    check('H4 right after a miss the step that rose is not celebrated and the ✓ toast is held (no ✓ on the miss)', h4.ids === 3 && h4.rawNow === 2 && h4.before <= 1 && h4.frozenStat <= h4.before && h4.onMiss === 0 && h4.toastMiss === 0 && h4.held >= 1, h4);
    check('H5 the next right answer brings both: «✓ Lo entiendes» for that step, then the held toast', h4.after.length >= 1 && /Lo entiendes/.test(h4.after[0]) && h4.tAfter >= 1, h4);

    const h1 = await J(`(async()=>{${W}const X=HZesc91.ixFull();let n=0;
      for(let i=0;i<10&&n<40;i++)for(const id of X[i].ids.slice(0,6)){if(n>=40)break;try{HZbr90.ans("m:"+id,1,true,"cold",3)}catch(_){}n++}
      const ids=X[1].ids.slice(0,6);ids.forEach(id=>{st.seen[id]=Object.assign({},st.seen[id]||{},{r:4,w:0,t:Date.now()})});
      await w(1200);HZescalera._t.dirty();HZnivel();await w(300);HZfx176d.clamp();HZescalera._t.dirty();const v=HZnivel();
      const raw=[...Array(40)].map((_,i)=>HZesc91.stat.raw176d(i)),stat=[...Array(40)].map((_,i)=>HZesc91.stat(i)),mark=[...Array(40)].map((_,i)=>HZescalera.mark(i+1)),mk=(st.rb169f.mk||[]).slice(0,40),vm=(v.marks||[]).slice(0,40),sp=HZstep169f(2).mark;
      const days=Object.keys((st.rb169f.sp["1"]||{}).days||{});
      return JSON.stringify({n,ids:ids.length,raw1:raw[1],maxStat:Math.max(...stat),maxMark:Math.max(...mark),maxMk:Math.max(0,...mk),maxV:Math.max(0,...vm),sp,days})})()`);
    check('H1 a one-day run (40 right answers, step 2 «kept» on 6 items: the v1 ladder says ★) leaves every mark at ✓ or lower everywhere', h1.n >= 30 && h1.raw1 === 3 && h1.maxStat <= 2 && h1.maxMark <= 2 && h1.maxMk <= 2 && h1.maxV <= 2 && h1.sp <= 2 && h1.days.length <= 1, h1);
    const h2 = await J(`(async()=>{${W}const P=st.rb169f.sp["1"]=st.rb169f.sp["1"]||{v:1,wr:0,ri:{},w:[],days:{}};P.days=P.days||{};const y=new Date(Date.now()-864e5),z=n=>(n<10?"0":"")+n,k=y.getFullYear()+"-"+z(y.getMonth()+1)+"-"+z(y.getDate());
      const k0=Object.keys(P.days);P.days[k]=1;const tk=(d=>d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate()))(new Date());const had=!!P.days[tk];P.days[tk]=1;await w(1100);const a={ev:HZfx176d.ev(1),stat:HZesc91.stat(1),raw:HZesc91.stat.raw176d(1)};delete P.days[k];if(!had)delete P.days[tk];await w(1100);a.ev2=HZfx176d.ev(1);a.stat2=HZesc91.stat(1);return JSON.stringify(a)})()`);
    check('H2 right answers on two different days let the ★ through; without them it is ✓ again', h2.ev === true && h2.stat === 3 && h2.raw === 3 && h2.ev2 === false && h2.stat2 === 2, h2);
    const h3 = await J(`(async()=>{${W}const c0=HZfx176d.cl.n;st.rb169f.mk[4]=3;await w(1100);HZfx176d.clamp();HZescalera._t.dirty();const n=HZfx176d.cl.n-c0;return JSON.stringify({n,mk:st.rb169f.mk[4],mark:HZescalera.mark(5)})})()`);
    check('H3 a ★ saved from one day (st.rb169f.mk) goes back to ✓ and La escalera reads ✓', h3.n >= 1 && h3.mk === 2 && h3.mark <= 2, h3);

    /* ---------- A  mashing A on a new question ---------- */
    const mash = `(async(tag)=>{${W}window.__c176=[];const t0=performance.now();openScreen(()=>{view.innerHTML='<div class="card stack" style="padding:24px"><div class="q">¿Cuántos mangos hay? '+tag+'</div><div class="opts"><button class="opt" data-i="0">Hay dos '+tag+'</button><button class="opt" data-i="1">Hay tres '+tag+'</button></div></div>';view.querySelectorAll(".opt").forEach(b=>b.onclick=()=>__c176.push(Math.round(performance.now()-t0)))});
      await w(30);for(let k=0;k<7;k++){__pb[0].pressed=true;__pb[0].value=1;await w(45);__pb[0].pressed=false;__pb[0].value=0;await w(45)}await w(200);return JSON.stringify({clicks:__c176.slice(),g:HZfx176d.guard()})})`;
    const a1 = await J(mash + '("uno")');
    check('A1 mashing A (7 taps, 90 ms apart) on a fresh question: no answer in the first 350 ms', a1.clicks.length >= 1 && a1.clicks[0] >= 330, a1);
    const a2 = await J(mash + '("dos")');
    check('A2 a second question re-arms the guard (first answer again only after 350 ms)', a2.clicks.length >= 1 && a2.clicks[0] >= 330 && a2.g.qn >= 2, a2);
    const a3 = await J(`(async()=>{${W}window.__c176=[];openScreen(()=>{view.innerHTML='<div class="card stack" style="padding:24px"><div class="q">¿Y ahora?</div><div class="opts"><button class="opt" id="o176">Ahora sí</button></div></div>';document.getElementById("o176").onclick=()=>__c176.push(1)});
      await w(700);PD130pad.setFocus(document.getElementById("o176"));await w(100);__pb[0].pressed=true;__pb[0].value=1;await w(80);__pb[0].pressed=false;__pb[0].value=0;await w(200);return JSON.stringify({clicks:__c176.length})})()`);
    check('A3 after the window a single A answers at once', a3.clicks === 1, a3);
    /* the classic fight answers with A / B / X / Y: all four are held back in the window (battle state set and restored in one task, no frame sees it) */
    const a4 = await J(`(async()=>{${W}openScreen(()=>{view.innerHTML='<div class="card stack" style="padding:24px"><div class="q">¿Qué pide? cuatro</div><div class="opts"><button class="opt">Un tinto</button><button class="opt">Un jugo</button></div></div>'});await w(0);
      const m0=mode,b0=battle,chk=()=>{mode="battle";battle={phase:"q"};const r=[0,1,2,3].map(i=>HZfx176d.want(i));mode=m0;battle=b0;return r};const r1=chk();await w(450);const r2=chk();return JSON.stringify({r1,r2})})()`);
    check('A4 in the classic fight A, B, X and Y are all held back for the first 350 ms of a question, and free after it', Array.isArray(a4.r1) && a4.r1.every(Boolean) && a4.r2.every(x => !x), a4);
    /* a live number inside an option (pesos, a count) changes the option text every 200 ms: that is not a new question, so A must
       not stay locked (the old 6-per-2 s storm cap kept A locked for ~1.5 s here) */
    const a5 = await J(`(async()=>{${W}window.__c176=[];let n=0;const t0=performance.now();openScreen(()=>{view.innerHTML='<div class="card stack" style="padding:24px"><div class="q">¿Cuánto vale el tinto? cinco</div><div class="opts"><button class="opt" id="o176c">Mil pesos <b id="n176c">0</b></button><button class="opt">Dos mil pesos</button></div></div>';document.getElementById("o176c").onclick=()=>__c176.push(Math.round(performance.now()-t0))});
      const tk=()=>{const e=document.getElementById("n176c");if(e&&performance.now()-t0<3000){e.textContent=String(++n);setTimeout(tk,200)}};setTimeout(tk,200);
      await w(120);PD130pad.setFocus(document.getElementById("o176c"));await w(30);__pb[0].pressed=true;__pb[0].value=1;await w(60);__pb[0].pressed=false;__pb[0].value=0;await w(60);const early=__c176.length;
      await w(700);PD130pad.setFocus(document.getElementById("o176c"));await w(30);__pb[0].pressed=true;__pb[0].value=1;await w(80);__pb[0].pressed=false;__pb[0].value=0;await w(300);
      return JSON.stringify({early,clicks:__c176.slice(),n,g:HZfx176d.guard()})})()`);
    check('A5 a live number inside an option is not a new question: A is held back only at the start; a tap at ~1 s answers at once', a5.early === 0 && a5.n >= 4 && a5.clicks.length === 1 && a5.clicks[0] > 800 && a5.clicks[0] < 1500, a5);

    /* ---------- R  A,A on a crate ---------- */
    const r1 = await J(`(async()=>{${W}const T=HZshop132_test;st.cash=1000;T.S132SH.stall="cajas";openScreen(T.s132shStallView);await w(900);
      const card=document.querySelector('#view [data-cr172z="mercado"]');if(!card)return JSON.stringify({err:"no crate"});PD130pad.setFocus(card);await w(200);
      const c0=st.cash,n0=(st.cr172z&&st.cr172z.log||[]).length;
      for(let k=0;k<2;k++){__pb[0].pressed=true;__pb[0].value=1;await w(30);__pb[0].pressed=false;__pb[0].value=0;await w(30)}
      await w(250);const open1=!!document.querySelector("#view .cr172z-res");await w(400);
      return JSON.stringify({bought:(st.cr172z&&st.cr172z.log||[]).length-n0,spent:c0-st.cash,open1,open2:!!document.querySelector("#view .cr172z-res"),rn:HZfx176d.guard().rn})})()`);
    await shot('d_crate_reveal.png');
    check('R1 A,A within 60 ms on «Caja del mercado»: one purchase, and the reveal is still open afterwards', r1.bought === 1 && r1.spent > 0 && r1.open1 && r1.open2, r1);
    const r2 = await J(`(async()=>{${W}await w(300);__pb[0].pressed=true;__pb[0].value=1;await w(80);__pb[0].pressed=false;__pb[0].value=0;await w(400);return JSON.stringify({open:!!document.querySelector("#view .cr172z-res")})})()`);
    check('R2 after the lock a single A closes the reveal as before', r2.open === false, r2);

    /* ---------- M  the ☰ menu D-pad ---------- */
    await C.ev('toWorld()'); await sleep(500); await C.ev('openScreen(renderMenu)'); await sleep(2500);
    const lay = await J(`JSON.stringify(PD130pad.cands().filter(e=>view.contains(e)).map(e=>{const r=e.getBoundingClientRect();return [(e.id||(e.querySelector(".s164")||e).textContent.trim()).slice(0,18),Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]}))`);
    console.log('  menu layout: ' + JSON.stringify(lay));
    const exp = (from, dir) => J(`(()=>{const f=document.getElementById(${JSON.stringify(from)})||[...document.querySelectorAll("#view button")].find(b=>(b.textContent||"").trim().startsWith(${JSON.stringify(from)}));const L=PD130pad.cands().filter(e=>view.contains(e));const b=HZfx176d.geo(f,${JSON.stringify(dir)},L);window.__exp176=b;
      const a=f.getBoundingClientRect(),r=b&&b.getBoundingClientRect();return JSON.stringify({to:b?(b.id||(b.textContent||"").trim().slice(0,30)):null,gap:r?Math.round(${JSON.stringify(dir)}==="up"?a.top-r.bottom:${JSON.stringify(dir)}==="left"?a.left-r.right:${JSON.stringify(dir)}==="down"?r.top-a.bottom:r.left-a.right):null,ov:r?Math.round(${JSON.stringify(dir)}==="up"||${JSON.stringify(dir)}==="down"?Math.min(a.right,r.right)-Math.max(a.left,r.left):Math.min(a.bottom,r.bottom)-Math.max(a.top,r.top)):null})})()`);
    /* a short tap (a 100 ms hold can outlast the pad's 380 ms repeat on a loaded machine); one retry when no frame saw the tap */
    const tryDir = async (from, dir, btn) => { let r; for (let k = 0; k < 3; k++) { await C.ev(`PD130pad.setFocus(document.getElementById(${JSON.stringify(from)}))`); await sleep(400); const e = await exp(from, dir);
      await C.ev('__press(' + btn + ',60)'); await sleep(700); const got = await act(); const same = await C.ev('PD130pad.focusEl===window.__exp176||(window.__exp176==null&&PD130pad.focusEl&&PD130pad.focusEl.id===' + JSON.stringify(from) + ')'); r = { e, got, same, k }; if (same || got !== from) break } return r };    const up = await tryDir('cont72', 'up', 12);
    check('M1 Up from «Siguiente paso» lands on the nearest control above it (edge gap, then overlap), not «Volver al barrio» across the screen', up.e.to && up.same && !/Volver al barrio/.test(up.e.to), up);
    const lf = await tryDir('cont72', 'left', 14);
    check('M2 Left from «Siguiente paso» lands on the nearest control to its left (same row band)', lf.e.to && lf.same && lf.e.ov > 0, lf);
    const dn = await tryDir('cont72', 'down', 13);
    check('M3 Down from «Siguiente paso» lands on the nearest control below it', dn.same, dn);
    /* a walk: Right along the row of tiles, every step on the geometric neighbour */
    const tiles = await J('JSON.stringify([...document.querySelectorAll("#m164 .p164.on .t164")].filter(b=>b.getClientRects().length).map((b,i)=>{if(!b.id)b.id="t176d_"+i;return b.id}))');
    let walk = [], wok = tiles.length >= 6;
    if (tiles.length) { await C.ev(`PD130pad.setFocus(document.getElementById(${JSON.stringify(tiles[0])}))`); await sleep(300);
      for (let k = 0; k < tiles.length - 1; k++) { const cur = await act(); const e = await exp(cur, 'right'); await C.ev('__press(15,60)'); await sleep(700); const got = await act(); const same = await C.ev('PD130pad.focusEl===window.__exp176'); walk.push([cur, got, e.to]); if (!same) wok = false } }
    check('M4 Right along the door tiles: each press moves to the next tile by geometry', wok && walk.length === tiles.length - 1, walk);
    check('M5 no page error during the D-pad checks (fixes logged)', (await C.ev('HZfx176d.nav.fixes')) >= 0 && C.exc.length === 0, { fixes: await C.ev('HZfx176d.nav.fixes'), exc: C.exc.slice(0, 3) });

    /* ---------- Y  La escalera in 2 presses ---------- */
    await C.ev('toWorld()'); await sleep(900);
    await hold(9, 1800); const inMenu = await C.ev('!!document.getElementById("m164")&&document.getElementById("m164").getClientRects().length>0');
    const kc = await J('(()=>{const k=document.querySelector("#mt169c kbd.key174b.y176d");if(!k)return JSON.stringify(null);const r=k.getBoundingClientRect(),c=document.getElementById("mt169c").getBoundingClientRect();return JSON.stringify({t:k.textContent,vis:getComputedStyle(k).display!=="none",h:Math.round(r.height),fs:parseFloat(getComputedStyle(k).fontSize),inside:r.left>=c.left&&r.right<=c.right&&r.top>=c.top&&r.bottom<=c.bottom,input:document.body.dataset.input})})()');
    await shot('d_menu_ykey.png');
    check('Y1 the La escalera card carries a Y keycap (kbd.key174b) in pad mode, inside the card, text >= 12 px', !!kc && kc.t === 'Y' && kc.vis && kc.inside && kc.fs >= 12 && kc.input === 'pad', kc);
    for (const c of ['', 'ts1', 'ts2']) { await C.ev(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`); await sleep(1200); const f = await J(FITS); check(`Y2 the menu fits with the keycap, no scroll (${c || 'default'})`, f.h <= 802 && f.w <= 1280 && !f.off, f) }
    await C.ev(`document.body.classList.remove('ts1','ts2')`); await sleep(600);
    await hold(3, 1800);
    const esc = await J('JSON.stringify({esc:!!document.querySelector("#view .esc169f"),menu:!!(document.getElementById("m164")&&document.getElementById("m164").getClientRects().length),y:HZfx176d.guard().y})');
    await shot('d_escalera_y.png');
    check('Y3 from the barrio, START then Y opens La escalera (2 presses)', inMenu && esc.esc && !esc.menu && esc.y >= 1, { inMenu, esc });
    await hold(1, 1500);
    const kb = await J('(()=>{document.body.dataset.input="kb";openScreen(renderMenu);const k=document.querySelector("#mt169c kbd.y176d");return JSON.stringify({vis:!!k&&getComputedStyle(k).display!=="none"})})()');
    check('Y4 the Y keycap is hidden with keyboard or mouse', kb.vis === false, kb);

    /* ---------- C  B from La Campaña ---------- */
    await C.ev('toWorld()'); await sleep(600); await C.ev('openScreen(renderMenu)'); await sleep(2000);
    const tile = await C.ev('(()=>{const b=[...document.querySelectorAll("#m164 .t164")].find(b=>/La Campaña/.test(b.textContent||"")&&b.getClientRects().length);if(!b)return "";b.id=b.id||"t176d_cp";PD130pad.setFocus(b);return b.id})()');
    await sleep(300); await hold(0, 1800);
    const c1 = await J('JSON.stringify({cp:!!document.querySelector("#view #cpRoot"),scr:HZp122_campana_test.CP.scr,from:HZfx176d.camp.from})');
    let c2 = null;
    if (c1.cp && c1.scr !== 'home') { for (let k = 0; k < 4 && await C.ev('HZp122_campana_test.CP.scr') !== 'home'; k++) await hold(1, 1200) }
    if (await C.ev('HZp122_campana_test.CP.scr') === 'home' && await C.ev('!!document.querySelector("#view #cpRoot")')) { await hold(1, 1500);
      c2 = await J('JSON.stringify({menu:!!(document.getElementById("m164")&&document.getElementById("m164").getClientRects().length),mode,camp:HZfx176d.guard().camp})') }
    await shot('d_campana_back.png');
    check('C1 La Campaña opened from the ☰ menu: B on its home screen goes back to the menu, not the barrio', !!tile && c1.cp && c1.from === 'menu' && !!c2 && c2.menu && c2.mode === 'screen' && c2.camp >= 1, { tile, c1, c2, log: await J('JSON.stringify(HZfx176d.log.filter(l=>/camp/.test(l.t)))') });
    await C.ev('toWorld()'); await sleep(1500); await C.ev('HZp122_campana_test.open()'); await sleep(1500);
    const c3a = await J('JSON.stringify({cp:!!document.querySelector("#view #cpRoot"),scr:HZp122_campana_test.CP.scr,from:HZfx176d.camp.from})');
    await hold(1, 1500);
    const c3 = await J('JSON.stringify({mode,menu:!!(document.getElementById("m164")&&document.getElementById("m164").getClientRects().length)})');
    check('C2 La Campaña opened from the barrio: B on its home screen still goes back to the barrio', c3a.cp && c3a.scr === 'home' && c3a.from === '' && c3.mode === 'world' && !c3.menu, { c3a, c3 });

    /* ---------- Y5  the English setting «mantener» (hold Y = show English, on every screen, the menu too) ---------- */
    const menuOn = '!!(document.getElementById("m164")&&document.getElementById("m164").getClientRects().length)';
    const y5 = await J(`(async()=>{${W}const k0=localStorage.getItem("hz_en72");localStorage.setItem("hz_en72","mantener");document.body.dataset.input="pad";toWorld();await w(600);openScreen(renderMenu);await w(2200);
      const y0=HZfx176d.guard().y;__pb[3].pressed=true;__pb[3].value=1;await w(900);const showen=document.body.classList.contains("hz-showen"),esc1=!!document.querySelector("#view .esc169f");
      __pb[3].pressed=false;__pb[3].value=0;await w(700);const esc2=!!document.querySelector("#view .esc169f"),menu2=${menuOn};
      const mp=[...document.querySelectorAll("#m164 .t164")].find(b=>/^Mapa/.test((b.textContent||"").trim())&&b.getClientRects().length);if(mp)PD130pad.setFocus(mp);await w(300);
      __pb[3].pressed=true;__pb[3].value=1;await w(110);__pb[3].pressed=false;__pb[3].value=0;await w(1600);const esc3=!!document.querySelector("#view .esc169f");
      if(k0==null)localStorage.removeItem("hz_en72");else localStorage.setItem("hz_en72",k0);
      return JSON.stringify({showen,esc1,esc2,menu2,mapa:!!mp,esc3,dy:HZfx176d.guard().y-y0,from:HZfx176d.escf.from})})()`);
    check('Y5 with English «mantener»: holding Y on the menu shows English and stays on the menu; a short tap opens La escalera', y5.showen && !y5.esc1 && !y5.esc2 && y5.menu2 && y5.esc3 && y5.dy === 1, y5);
    await hold(1, 1800);
    const c4 = await J(`JSON.stringify({menu:${menuOn},mode,f:(PD130pad.focusEl&&(PD130pad.focusEl.textContent||"").trim().slice(0,12))||"",log:HZfx176d.log.filter(l=>/^esc-/.test(l.t)).slice(-2)})`);
    await shot('d_escalera_back.png');
    check('C3 La escalera opened with Y from the menu: B goes back to the menu, the ring back on the tile it was on («Mapa»)', y5.from === 'menu' && c4.menu && c4.mode === 'screen' && /^Mapa/.test(c4.f), { y5from: y5.from, c4 });
    await C.ev('toWorld()'); await sleep(900); await C.ev('HZescalera()'); await sleep(1600);
    const c5a = await J('JSON.stringify({esc:!!document.querySelector("#view .esc169f"),from:HZfx176d.escf.from})');
    await hold(1, 1500);
    const c5 = await J(`JSON.stringify({mode,menu:${menuOn}})`);
    check('C4 La escalera opened from the barrio: B still goes back to the barrio', c5a.esc && c5a.from === '' && c5.mode === 'world' && !c5.menu, { c5a, c5 });
    check('E1 no page errors', C.exc.length === 0, C.exc.slice(0, 5));
  } catch (e) { check('live run', false, e.stack || String(e)) } finally { C.close() }
  done();
})();
