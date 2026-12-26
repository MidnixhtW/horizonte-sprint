/* rb172a_test (s172): La escalera v3 (out/briefs/rubric172.md).
   U  unit: runtime parses, no chance / network, no band-scale names in the page, needs fx169f + cr170b, applies once, a duplicate anchor throws,
      the table is v3 (10 Niveles, 2-4 misiones each, steps inside the Nivel, no checkpoint steps, one 👂 per Nivel), CSS text >= 12 px.
   P  page: rb172a once, lint_banned passes.
   L  live (headless Edge, fresh throwaway profile, never the real save; ports 9901-9909, default 9905):
      L1  one source: the map header («Peldaño N»), the ☰ menu (fx169c's next step), La escalera's «Siguiente», HZescalera.next, HZesc91.next+1,
          «Siguiente paso» and HZrub172.next agree on a fresh save, and again after the first misión is done (they all move to step 3)
      L2  a misión never ticks on recent / help (assisted) / context / luck answers, over three days
      L3  one day is never enough: 10 right audio answers on one day leave it open («¡Lista por hoy!»), the next day (20 h later) ticks it
      L4  a 2-option pick counts 0.5; cc is guess-corrected; 💬 waits for the 👂 misión (evidence kept, then it ticks)
      L5  an old v2 save (Nivel 3C, steps 1-6 at ✓) migrates without inflating: Nivel 1, nothing ticked, misiones hold one day; one right answer
          on a later day ticks a misión
      L6  the boss is the Nivel-up: Nivel 1's misiones done open the Reto (goal = jefe), a win opens Nivel 2; misiones never untick on misses
      L7  the headline is «Nivel N · band» everywhere: no letters, no «siete pruebas», no FP, no band-scale names
      L8  La escalera fits 1280x800 at default / ts1 / ts2: no scroll, no pager, buttons on screen, text >= 12 px
      L9  pad: the screen opens on the goal button, B backs out to the barrio
      L10 no page exceptions
      L11 s172 look v2: a game quest screen: zone title, a bar to the Reto de nivel, misiones as quest cards (one gold), one gold «Siguiente misión»,
          a slim 10-zone track (no padlock buttons), game words only (no «aciertos», «día n de N», «Pasos de», «por delante»); «Ver detalles» shows the steps
   Usage: node tools/rb172a_test.js [page.html] [port] */
const fs = require('fs'), path = require('path');
const rb = require('./rb172a.js');
const RT = fs.readFileSync(path.join(__dirname, 'rb172a_rt.js'), 'utf8');
const DATA = fs.readFileSync(path.join(__dirname, 'rb172a_rubric.json'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 900) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const BAN = /(?<![\wáéíóúñÁÉÍÓÚÑ])(parce|parcero|vosotros|vale(?! (más|la pena))|zumo|h[aá]gale|pulsa|ILR|CEFR|ACTFL|suegra|examen|lección|calificación)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina/i;
(async () => {
  check('U1 runtime parses, no chance, no network, no band-scale names', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) && !/\b(CEFR|ACTFL|ILR)\b/.test(RT + DATA) } catch (e) { return false } })());
  check('U1b CSS text >= 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(rb.CSS + RT) && !/transition:\s*all/.test(rb.CSS + RT));
  const D = JSON.parse(DATA);
  const tbl = D.levels.map(l => {
    const lo = 4 * l.nivel - 3, hi = 4 * l.nivel;
    return l.mis.length >= 2 && l.mis.length <= 4 && l.mis.filter(m => m.skill === 'oir').length === 1 && l.mis.every(m => m.steps.every(s => s >= lo && s <= hi && s % 10 !== 0) && m.t_es && m.es && m.en && m.t_en && ['oir', 'ent', 'resp'].includes(m.skill));
  });
  check('U2 table v3: 10 Niveles in order, 2-4 misiones each with one 👂, steps inside the Nivel and never a checkpoint, Spanish + English text',
    D.version === 3 && D.levels.length === 10 && D.levels.every((l, i) => l.nivel === i + 1) && tbl.every(Boolean) && D.rules.never_counts.join() === 'recent,help,context,luck', tbl);
  const mk = extra => '<html><head></head><body><script id="fx169f_rt"></script><script id="cr170b_rt"></script>' + rb.EDITS.map(e => e[0]).join('\n') + (extra || '') + '</body></html>';
  check('U3 patch needs fx169f, applies once, refuses a second run, a duplicate anchor throws', (() => {
    try { rb.patch('<html><head></head><body></body></html>', RT, DATA); return false } catch (e) { if (!/after fx169f/.test(e.message)) return false }
    const p = rb.patch(mk(), RT, DATA);
    try { rb.patch(p, RT, DATA); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { rb.patch(mk(rb.EDITS[11][0]), RT, DATA); return false } catch (e) { return /more than once/.test(e.message) } })());
  const shown = D.levels.map(l => l.band_es + l.band_en + l.mis.map(m => m.t_es + m.t_en + m.es + m.en).join(' ')).join(' ');
  check('U4 shown text avoids banned forms, school words and band-scale names', !BAN.test(shown) && !rb.EDITS.some(([, b]) => BAN.test(b)), shown.match(BAN));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) { console.log(fail.length ? 'FAIL ' + fail.length : 'ALL OK ' + ok.length); process.exit(fail.length ? 1 : 0) }
  const html = fs.readFileSync(file, 'utf8');
  const n = t => html.split(t).length - 1;
  check('P1 the built page carries rb172a once', n('<script id="rb172a_rt">') === 1 && n(rb.MARK) === 1 && n('window.HZrubric172r=') === 1);
  const { lint } = require('./lint_banned.js'); const LB = lint(html);
  check('P2 lint_banned passes', !LB.length, LB.slice(0, 4));
  const { launch, sleep } = require('./cdp150.js');
  const C = await launch(+(process.argv[3] || 9905));
  const J = async js => { const r = await C.ev(js, 300000); try { return JSON.parse(r) } catch (e) { return r } };
  const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ169fok&&window.HZrub172ok&&window.HZflow164)';
  /* in-page helpers: a movable clock, fresh v2 + v3 state, old (never recent) items of a step; ansS keeps the item's real last-asked
     time (the spaced-retrieval rule reads it), ans clears it */
  const H = `window.T172=window.T172||{};T172.now=Date.now();if(!T172.d0){T172.d0=Date.now;Date.now=()=>T172.now}
    T172.reset=()=>{const d=new Date(T172.now);d.setHours(9,0,0,0);T172.now=d.getTime();delete st.rb169f;HZescalera._t.dirty();const R2=HZescalera._t.S();R2.v=2;R2.nv=1;const R=HZrub172._t.reset();HZrub172._t.dirty();return R};
    T172.ids=s=>((HZesc91.ixFull()[s-1]||{}).ids||[]).map(id=>"m:"+id);
    T172.old=id=>{const R=HZescalera._t.S();R.it[id]=R.it[id]||{l:HZescalera._t.nivelOf(id,1),f:0,la:0,s:0,tm:0,h:1,tl:0};R.it[id].f=0;R.it[id].la=0;return R.it[id]};
    T172.ans=(id,ok,kind,opts)=>{T172.old(id);HZescalera.ans(id,1,ok,kind,opts||3);T172.now+=180000};
    T172.ansS=(id,ok,kind,opts)=>{const R=HZescalera._t.S(),r=R.it[id]||(R.it[id]={l:HZescalera._t.nivelOf(id,1),f:0,la:0,s:0,tm:0,h:1,tl:0});r.f=0;HZescalera.ans(id,1,ok,kind,opts||3);T172.now+=180000};
    T172.mis=id=>{HZrub172._t.dirty();return HZrub172.misiones(HZrub172._t.BY[id].nivel).find(c=>c.id===id)};
    T172.done=n=>{HZrub172._t.MIS.filter(m=>m.nivel===n).forEach(m=>{HZrub172._t.ev(m.id).ok=1});HZrub172._t.dirty()};true`;
  const agree = `(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));if(window.T172&&T172.d0){Date.now=T172.d0;T172.d0=null}HZrub172._t.dirty();toWorld();await W(2600);
    const hd=(document.querySelector("#nv169b .stp169b b")||{}).textContent||"";const v=HZnivel();
    const fl=(HZflow164.items().find(x=>x.k==="paso")||{}).es||"";
    openScreen(renderMenu);await W(2500);const mn=(document.querySelector("#pv169c .si169c.nx169c .sn169c")||document.querySelector("#pv169c .si169c.nx169c")||{}).textContent||"";
    const meter=(document.querySelector("#m164 .nx169c")||{}).textContent||"";
    toWorld();await W(400);HZescalera();await W(1200);const go=(document.getElementById("esc169fGo")||{}).textContent||"";toWorld();await W(400);
    return JSON.stringify({rub:HZrub172.next(),esc:HZescalera.next(),e91:HZesc91.next()+1,z:HZrub172.z.next()+1,hd,mn,go,fl,meter,goal:v.goal.k,step:v.step&&v.step.es})})()`;
  const same = a => { const N = a.rub, num = s => { const m = String(s).match(/(?:Peldaño|Paso)\s+(\d+)|^\s*(\d+)\./); return m ? +(m[1] || m[2]) : null };
    return a.esc === N && a.e91 === N && a.z === N && num(a.hd) === N && num(a.mn) === N && num(a.go) === N };
  try {
    await C.load(file, {}, { ready: READY }); await sleep(2500);
    for (let i = 0; i < 10 && await C.ev('mode!=="world"||(typeof dlgOpen!=="undefined"&&!!dlgOpen)'); i++) { await C.ev('__press(0,150)'); await sleep(700) }
    await C.ev('toWorld();true'); await sleep(800);
    await C.ev(H); await C.ev('T172.reset();true');
    const a1 = await J(agree);
    check('L1 one source on a fresh save: header, menu, La escalera, HZescalera.next, HZesc91.next+1 and HZrub172 all name step ' + a1.rub, same(a1) && a1.rub === 1, a1);
    await C.ev(H); await J(`(()=>{T172.reset();HZescalera._t.S().mk[0]=2;HZescalera._t.S().mk[1]=2;HZrub172._t.ev("1a").ok=1;HZrub172._t.dirty();return "1"})()`);
    const a2 = await J(agree);
    check('L1b after the first misión is done every screen moves to the same next step (3, misión «Letreros del mercado»)', same(a2) && a2.rub === 3 && /Letreros/.test(a2.go + a2.fl + a2.meter), a2);
    await C.ev(H);
    const info = await J(`(()=>{const o={};[1,2,3,4,5,9].forEach(s=>o[s]=T172.ids(s).length);o.auth=HZrub172._t.MIS.map(m=>m.id+":"+HZrub172._t.auth(m.id)).join(" ");o.warn=HZrub172.warnings();return JSON.stringify(o)})()`);
    console.log('  info authored items per step / misión:', JSON.stringify(info).slice(0, 600));
    /* L2 */
    const l2 = await J(`(()=>{T172.reset();const ids=T172.ids(1).concat(T172.ids(2)).slice(0,4);const res={};
      for(let d=0;d<3;d++){ids.forEach(id=>{["recent","help","context","luck"].forEach(k=>T172.ans(id,true,k,4))});T172.now+=864e5}
      document.body.classList.add("hz-showen");ids.forEach(id=>T172.ans(id,true,"audio",4));T172.now+=864e5;ids.forEach(id=>T172.ans(id,true,"audio",4));document.body.classList.remove("hz-showen");
      const m=T172.mis("1a"),e=HZrub172._t.ev("1a");return JSON.stringify({n:ids.length,ok:m.ok,r:e.r,w:e.w.length,seen:e.seen,txt:m.txt})})()`);
    check('L2 recent, help (also «show English» on), context and luck answers on three days never tick a misión or count a right answer', l2.n >= 2 && l2.ok === false && l2.r === 0 && l2.w === 0 && l2.seen > 0, l2);
    /* L3 */
    const l3 = await J(`(()=>{T172.reset();const ids=T172.ids(1).concat(T172.ids(2)).slice(0,4);for(let i=0;i<10;i++)T172.ansS(ids[i%ids.length],true,"audio",4);
      const a=T172.mis("1a");const cold=(()=>{const R=HZrub172._t.ev("1a");return R.r})();T172.now+=6*36e5;T172.ansS(ids[0],true,"audio",4);const b=T172.mis("1a");
      T172.now+=15*36e5;T172.ansS(ids[1],true,"audio",4);const c=T172.mis("1a");return JSON.stringify({n:ids.length,a:{ok:a.ok,txt:a.txt,today:a.today},r:cold,b:{ok:b.ok},c:{ok:c.ok,txt:c.txt}})})()`);
    check('L3 ten right answers on one day leave «Colores y números al oído» open («Hoy ✓ · vuelve mañana», s172 look v2); 6 h later still open; the next day (21 h) it ticks',
      l3.n >= 2 && l3.a.ok === false && l3.a.today === true && /Hoy ✓ · vuelve mañana/.test(l3.a.txt) && l3.b.ok === false && l3.c.ok === true, l3);
    const l3b = await J(`(()=>{T172.reset();const ids=T172.ids(1).concat(T172.ids(2)).slice(0,3);for(let i=0;i<6;i++)T172.ans(ids[i%ids.length],true,"cold",4);const e=HZrub172._t.ev("1a");return JSON.stringify({r:e.r,w:e.w.length})})()`);
    check('L3b 👂 misiones count only audio (cold picks with the words shown do not)', l3b.r === 0 && l3b.w === 0, l3b);
    /* L4 */
    const l4 = await J(`(()=>{T172.reset();const ids=T172.ids(1).concat(T172.ids(2));T172.ans(ids[0],true,"audio",2);const r2=HZrub172._t.ev("1a").r;T172.ans(ids[1],true,"audio",4);const r4=HZrub172._t.ev("1a").r;
      const cc=HZrub172._t.cc([[1,4],[1,4],[1,4],[1,4],[0,4]]);
      T172.reset();const all=[1,2,3,4].reduce((a,s)=>a.concat(T172.ids(s)),[]);for(let d=0;d<2;d++){for(let i=0;i<6;i++)T172.ansS(all[i%all.length],true,"prod",4);T172.now+=22*36e5}
      const g=T172.mis("1c");const e=HZrub172._t.ev("1c");const ids2=T172.ids(1).concat(T172.ids(2));for(let d=0;d<2;d++){for(let i=0;i<5;i++)T172.ansS(ids2[i%ids2.length],true,"audio",4);T172.now+=22*36e5}
      const h=T172.mis("1c"),o=T172.mis("1a");return JSON.stringify({r2,r4,cc,gated:g.gated,gok:g.ok,gr:e.r,oir:o.ok,after:h.ok})})()`);
    check('L4 a 2-option pick counts 0.5 (4 options: 1); 80 % right from 4 options is cc 0.73; «Tu primer pedido» 💬 waits for the 👂 misión with its evidence kept, then ticks',
      l4.r2 === 0.5 && l4.r4 === 1.5 && Math.abs(l4.cc - 0.733) < 0.01 && l4.gated === true && l4.gok === false && l4.gr >= 3 && l4.oir === true && l4.after === true, l4);
    /* L5 */
    const l5 = await J(`(()=>{T172.reset();const R2=HZescalera._t.S();R2.nv=3;for(let i=0;i<6;i++)R2.mk[i]=2;const ids=T172.ids(1).concat(T172.ids(2));R2.sp=R2.sp||{};R2.sp["0"]={v:1,wr:5,ri:{},w:[[1,4],[1,4],[1,4],[1,4]],days:{}};ids.slice(0,3).forEach(id=>R2.sp["0"].ri[id]=1);
      delete st.rb172r;HZrub172._t.dirty();const v=HZnivel();const R=st.rb172r;const e=R.m["1a"];
      const o={n:v.n,label:v.label,ticked:Object.keys(R.m).filter(k=>R.m[k].ok),mig:Object.keys(R.m).filter(k=>R.m[k].mg).sort().join(","),days:e&&Object.keys(e.d).length,r:e&&e.r,it:e&&Object.keys(e.it).length};
      T172.now+=4*36e5;T172.ansS(ids[0],true,"audio",4);o.sameDay=T172.mis("1a").ok;T172.now+=20*36e5;T172.ansS(ids[0],true,"audio",4);T172.ansS(ids[1],true,"audio",4);o.later=T172.mis("1a").ok;o.n2=HZnivel().n;o.v2nv=st.rb169f.nv;return JSON.stringify(o)})()`);
    check('L5 a v2 save (Nivel 3, steps 1-6 at ✓) migrates to Nivel 1 with nothing ticked; misiones of steps 1-6 and Niveles 1-2 hold one day; a right answer later that day ticks nothing, the next day ticks «1a»; v2 data stays',
      l5.n === 1 && l5.ticked.length === 0 && /1a/.test(l5.mig) && /2d/.test(l5.mig) && l5.days === 1 && l5.r >= 4 && l5.it >= 2 && l5.sameDay === false && l5.later === true && l5.n2 === 1 && l5.v2nv >= 3, l5);
    /* L6 */
    const l6 = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));T172.reset();st.p122=st.p122||{};st.p122.boss=st.p122.boss||{};const b0=st.p122.boss[1];delete st.p122.boss[1];if(st.p122.bossx&&st.p122.bossx.won)delete st.p122.bossx.won[1];
      T172.done(1);const v=HZnivel();const o={n:v.n,goal:v.goal.k,ready:v.bossReady,core:HZbossReady169f(),label:v.label};
      const ids=T172.ids(1);for(let i=0;i<8;i++)T172.ans(ids[i%ids.length],false,"audio",4);HZrub172._t.dirty();o.still=HZrub172.misiones(1).every(c=>c.ok);
      st.p122.boss[1]=today();HZrub172._t.dirty();HZescalera._t.dirty();const w=HZnivel();o.n2=w.n;o.label2=w.label;o.crit2=w.crit.map(c=>c.id).join(",");if(b0)st.p122.boss[1]=b0;else delete st.p122.boss[1];
      await W(300);["nv169f","fi162a"].forEach(id=>{const e=document.getElementById(id);if(e)e.remove()});return JSON.stringify(o)})()`);
    check('L6 Nivel 1 misiones done open the Reto (goal = jefe, boss 1 ready for fx122); misses never untick them; a boss win opens Nivel 2 with its four misiones',
      l6.n === 1 && l6.goal === 'jefe' && l6.ready.join() === '1' && l6.core.join() === '1' && l6.still === true && l6.n2 === 2 && l6.label2 === 'Nivel 2' && l6.crit2 === '2a,2b,2c,2d', l6);
    /* L7 */
    const l7 = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));T172.reset();toWorld();await W(2600);HZhud169f();const t=[];
      t.push((document.getElementById("p122chip")||{}).textContent||"",(document.getElementById("hLv")||{}).textContent||"",(document.getElementById("nv169b")||{}).textContent||"");
      HZescalera();await W(1200);t.push(document.querySelector("#view").innerText);toWorld();await W(300);openScreen(renderMenu);await W(2500);t.push((document.querySelector("#m164")||document.querySelector("#view")).innerText);
      toWorld();await W(300);try{HZparche122();await W(900);t.push(document.querySelector("#view").innerText)}catch(_){}toWorld();await W(300);
      const all=t.join(" | ");return JSON.stringify({head:t.slice(0,3),letters:all.match(/Nivel \\d+[A-G★](?![a-záéíóú])/g),bad:all.match(/siete pruebas|seven proofs|\\bFP\\b|CEFR|ACTFL|\\bILR\\b|Turista/g),nivel:/Nivel 1 · Primeros pasos/.test(all),mis:/Misiones de Nivel 1/.test(all)})})()`);
    check('L7 HUD chip, map header, La escalera, ☰ menu and El Parche hub show «Nivel 1 · Primeros pasos» and misiones: no letters, no «siete pruebas», no FP, no band-scale names',
      !l7.letters && !l7.bad && l7.nivel && l7.mis && /Nivel 1/.test(l7.head.join('')), l7);
    /* L11 s172 look v2 */
    const l11 = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));T172.reset();HZrub172._t.ev("1a").ok=1;const e=HZrub172._t.ev("1b");e.r=2;e.d["x"]=1;HZrub172._t.dirty();
      const pop=async()=>{for(const b of ["fi162aOk","nv169fOk","p122ok"]){const e=document.getElementById(b);if(e){e.click();await W(300)}}["fi162a","nv169f","p122up"].forEach(id=>{const e=document.getElementById(id);if(e)e.remove()});try{if(typeof close162a==="function")close162a()}catch(_){}};/* the Nivel-2 card queued by L6 would cover the screenshot */
      document.body.classList.remove("ts1","ts2");await pop();toWorld();await W(300);await pop();HZescalera();await W(1500);await pop();const v=document.querySelector("#view"),x=v.querySelector(".esc172r");const q=s=>v.querySelector(s);
      const o={h1:(q(".esc172r h1")||{}).textContent||"",segs:v.querySelectorAll(".bt172r i").length,segOn:v.querySelectorAll(".bt172r i.on").length,boss:/Reto de nivel/.test((q(".bo172r")||{}).textContent||""),
        cards:v.querySelectorAll(".mi172r").length,gold:v.querySelectorAll(".mi172r.cur172r").length,mis:HZrub172.misiones(1).length,
        cta:(q("#esc169fGo")||{}).textContent||"",ctaGold:!!(q("#esc169fGo")&&q("#esc169fGo").classList.contains("gold")),golds:[...v.querySelectorAll(".esc172r .btn.gold")].filter(b=>b.getClientRects().length).length,
        zones:v.querySelectorAll(".tr172r .zt172r").length,now:v.querySelectorAll(".tr172r .zt172r.now").length,next:((q(".tr172r .zt172r.next")||{}).textContent||"").trim(),
        zoneBtns:v.querySelectorAll(".tr172r button,[data-nv169f]").length,dots:v.querySelectorAll(".mi172r .pp172r i").length,
        bad:(x.innerText.match(/aciertos|día \\d+ de \\d+|Pasos de|[Pp]or delante|🔒 \\d/g)||[]),f:document.activeElement&&document.activeElement.id};
      await W(200);const s0=document.scrollingElement.scrollHeight;q("#esc172rDet").click();await W(600);o.rows=v.querySelectorAll(".st169f").length;o.cardsDet=v.querySelectorAll(".mi172r").length;o.detFit=document.scrollingElement.scrollHeight<=801&&v.scrollHeight<=v.clientHeight+1;
      v.querySelector("#esc172rDet").click();await W(600);o.back=v.querySelectorAll(".mi172r").length;o.fit=s0<=801;return JSON.stringify(o)})()`);
    try { const s = await C.send('Page.captureScreenshot', { format: 'png' }); const d = s && (s.data || (s.result && s.result.data)); if (d) fs.writeFileSync(path.join(__dirname, '..', 'out', 'ov169', 'rb172a_escalera_v2look.png'), Buffer.from(d, 'base64')) } catch (e) { }
    check('L11 La escalera is a quest screen: zone title, a bar to the Reto de nivel, the misiones as quest cards with dots (one gold), one gold «Siguiente misión» with the focus, a 10-zone track (current lit, next named, no padlock buttons), game words only; «Ver detalles» swaps in the 4 steps and back',
      l11.h1 === 'Nivel 1 · Primeros pasos' && l11.segs === l11.mis && l11.segOn === 1 && l11.boss && l11.cards === l11.mis && l11.gold === 1 && /Siguiente misión/.test(l11.cta) && /Letreros/.test(l11.cta) && l11.ctaGold && l11.golds === 1 &&
      l11.zones === 10 && l11.now === 1 && l11.next.length > 2 && l11.zoneBtns === 0 && l11.dots > 0 && !l11.bad.length && l11.f === 'esc169fGo' && l11.rows === 4 && l11.cardsDet === 0 && l11.detFit && l11.back === l11.mis && l11.fit, l11);
    /* L9 pad */
    const pad = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));if(window.T172&&T172.d0){Date.now=T172.d0;T172.d0=null}
      /* s172i: L6's boss win (Nivel 2) can leave a level-up / boss card queued; on the combined build it sometimes lands over La escalera after
         it opens, and B (correctly) closes that card first. Clear pending cards first, as fx169f L9b does; ov lists any overlay seen after B */
      const pop=async()=>{for(const b of ["fi162aOk","nv169fOk","p122ok"]){const e=document.getElementById(b);if(e){e.click();await W(300)}}["fi162a","nv169f","p122up"].forEach(id=>{const e=document.getElementById(id);if(e)e.remove()});try{if(typeof close162a==="function")close162a()}catch(_){}};
      await pop();toWorld();await W(300);await pop();HZescalera();await W(1200);const f=document.activeElement&&document.activeElement.id;
      await __press(1,220);await W(900);const ov=[...document.querySelectorAll("body > *")].filter(e=>e.id&&e.getClientRects().length&&/fixed|absolute/.test(getComputedStyle(e).position)&&+getComputedStyle(e).zIndex>50).map(e=>e.id).slice(0,6);return JSON.stringify({f,backed:mode,ov,ae:document.activeElement&&(document.activeElement.id||document.activeElement.tagName)})})()`);
    check('L9 pad: La escalera opens on the goal button, B backs out to the barrio', pad.f === 'esc169fGo' && pad.backed === 'world', pad);
    /* L8 fit */
    const fit = [];
    for (const ts of ['', 'ts1', 'ts2']) {
      fit.push(await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));T172.reset();HZrub172._t.ev("1a").ok=1;HZrub172._t.ev("1b").r=2;HZrub172._t.ev("1b").d["x"]=1;HZrub172._t.dirty();
        document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}");` : ''}HZescalera();await W(1500);
        const de=document.scrollingElement||document.documentElement;const v=document.querySelector("#view");let small=0;v.querySelectorAll(".esc172r *").forEach(e=>{const fz=parseFloat(getComputedStyle(e).fontSize);if(fz>0&&e.children.length===0&&e.textContent.trim()&&e.getClientRects().length&&fz*(parseFloat(getComputedStyle(document.body).zoom)||1)<11.5)small++});
        const vis=[...v.querySelectorAll(".esc172r button")].filter(b=>b.getClientRects().length).every(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0});
        const r=v.querySelector(".esc172r").getBoundingClientRect();return JSON.stringify({ts:"${ts}",sh:de.scrollHeight,vsh:v.scrollHeight,vch:v.clientHeight,bottom:Math.round(r.bottom),pager:!!v.querySelector(".hz157bar"),small,vis})})()`));
    }
    await C.ev('document.body.classList.remove("ts1","ts2");toWorld();true');
    check('L8 La escalera fits 1280x800 at default / ts1 / ts2: no scroll, no pager, every button on screen, no text under 12 px',
      fit.every(r => r.sh <= 801 && r.vsh <= r.vch + 1 && r.bottom <= 800 && !r.pager && r.small === 0 && r.vis), fit);
    if (process.argv[4] === 'shots') { for (const ts of ['', 'ts2']) { await C.ev(`(async()=>{document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}");` : ''}HZescalera();await new Promise(r=>setTimeout(r,1500));return 1})()`);
      const s = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(__dirname, '..', 'out', 'ov169', 'rb172a_escalera' + (ts ? '_' + ts : '') + '.png'), Buffer.from(s.result.data, 'base64')) }
      await C.ev('document.body.classList.remove("ts1","ts2");toWorld();true') }
    check('L10 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
  } catch (e) { check('live run', false, e.stack || e.message) }
  finally { C.close() }
  console.log(fail.length ? 'FAIL ' + fail.length + ' of ' + (ok.length + fail.length) : 'ALL OK ' + ok.length);
  process.exit(fail.length ? 1 : 0);
})();
