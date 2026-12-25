/* fx169f_test (s169 overhaul, package f): La escalera is the headline progress, scored by rubric v2.
   U  unit: runtime parses, no chance / network, needs fx168f, refuses a second run, a duplicate anchor throws, the table is v2,
      new text avoids banned forms and «ILR» / «CEFR».
   P  page: fx169f once, the old rank / FP strings are gone, lint_banned passes.
   L  live (headless Edge, fresh throwaway profile, port 9821 by default):
      L1  headline: HUD, chip, menu and hub show «Nivel 1A · Primeros pasos», never FP; rank names read «Nivel N»
      L2  chance correction: a right pick from 2 options counts 0.5; cc of 80 % from 4 options is 0.73
      L3  recent and help answers never move a review stage; old items climb 0 -> 1 -> 2 (next day, 20 h) -> 3 (4-day gap)
      L4  a miss never lowers a stage (it halves the half-life and schedules tomorrow); a miss after ★ keeps ★
      L5  input first: Usas cannot be met before Escuchas and Oyes; Escuchas counts minutes from timestamps only
      L6  old saves: a v1 save at Nivel 4D keeps Nivel 4 and its three met proofs (D = 3, as A = 0), from its flags or, without flags, the first three; a rank-3 save starts at Nivel 4; marks keep max(v1, v2)
      L7  the boss is the level-up check: seven proofs open it, a win moves to the next Nivel and the derived rank follows
      L8  «Siguiente paso»: a pending La Campaña step first (default), then the escalera order (Paso 1 Colores y cosas, then Paso 2 ...);
          step 2 waits for step 1 (locked)
      L9  La escalera fits 1280x800 at default / ts1 / ts2 with no pager or scroll, text >= 12 px, pad: B backs out, A plays
      L11 Repaso de hoy: due items, lowest recall first; the pacing band (low: no new items, high: one extra)
      L12 the can-do line per Nivel (Spanish first, English sub-line); checkpoints; Días con español
   Usage: node tools/fx169f_test.js [page.html] [port]   (agent f uses ports 9821-9829) */
const fs = require('fs'), path = require('path');
const fx = require('./fx169f.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx169f_rt.js'), 'utf8');
const DATA = fs.readFileSync(path.join(__dirname, 'fx169f_rubric.json'), 'utf8');
const ok = [], fail = [], skip = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 700) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const BAN = /(?<![\wáéíóúñÁÉÍÓÚÑ])(parce|parcero|vosotros|vale(?! (más|la pena))|zumo|h[aá]gale|pulsa|ILR|CEFR|suegra)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina/i;
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U1b CSS keeps text >= 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/transition:\s*all/.test(fx.CSS + RT));
  const D = JSON.parse(DATA);
  check('U2 the rubric table is v2: 10 levels, 7 proofs, 40 steps, 4 marks, checkpoints 10/20/30/40, input gate on Usas and Fluyes',
    D.version === 2 && D.levels.length === 10 && D.proofs.length === 7 && D.steps.length === 40 && D.marks.length === 4 &&
    D.steps.filter(s => s.checkpoint).map(s => s.n).join() === '10,20,30,40' && D.rules.input_gate.usas.join() === 'escuchas,oyes' && D.rules.input_gate.fluyes.join() === 'escuchas,oyes');
  const mk = extra => '<html><head></head><body><script id="fx168f_rt"></script>' + fx.EDITS.map(e => e[0]).join('\n') + (extra || '') + '</body></html>';
  check('U3 patch needs fx168f, applies once, refuses a second run, a duplicate anchor throws', (() => {
    try { fx.patch('<html><head></head><body></body></html>', RT, DATA); return false } catch (e) { if (!/after fx168f/.test(e.message)) return false }
    const p = fx.patch(mk(), RT, DATA); if (fx.EDITS.some(([a, b]) => p.includes(a) && !b.includes(a))) return false;
    try { fx.patch(p, RT, DATA); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { fx.patch(mk(fx.EDITS[3][0]), RT, DATA); return false } catch (e) { return /more than once/.test(e.message) } })());
  const shown = D.levels.map(l => l.band_es + l.band_en + l.can_es + l.can_en).join(' ') + D.proofs.map(p => p.es + p.en + p.es_line + p.en_line).join(' ');
  check('U4 new text avoids banned forms, «ILR» and «CEFR»; no rendered field starts with _', !fx.EDITS.some(([, b]) => BAN.test(b)) && !BAN.test(RT) && !BAN.test(shown) && !/_cefr/.test(RT),
    fx.EDITS.filter(([, b]) => BAN.test(b)).map(x => x[1].slice(0, 80)));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) { console.log(fail.length ? 'FAIL ' + fail.length : 'ALL OK ' + ok.length); process.exit(fail.length ? 1 : 0) }
  const html = fs.readFileSync(file, 'utf8');
  const n = t => html.split(t).length - 1;
  check('P1 the built page carries fx169f once', n('<script id="fx169f_rt">') === 1 && n(fx.MARK) === 1 && n('window.HZrubric169f=') === 1);
  const gone = ['· tu rango del Parche · your Parche rank', 'Jefes de rango: solo audio', '🎖 ¡Subiste de rango! <b>', 'Tu progreso real es el rango 🎖', 'tu FP, tu rango, tus objetos', '<span>tu Fluidez Parche</span>',
    '<b>Se abren con tu rango</b>', 'tus rangos, los jefes Sin red', '"Opens at rank "', 'se gana con tu rango'];
  check('P2 the old rank / FP lines are gone', !gone.filter(t => n(t)).length, gone.filter(t => n(t)));
  const { lint } = require('./lint_banned.js');
  const L = lint(html);
  check('P3 lint_banned passes (it now also bans «CEFR»)', !L.length, L.slice(0, 4));
  const { launch, sleep } = require('./cdp150.js');
  const C = await launch(+(process.argv[3] || 9821));
  const J = async js => { const r = await C.ev(js, 300000); try { return JSON.parse(r) } catch (e) { return r } };
  const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ169fok&&window.HZflow164)';
  /* in-page helpers: a clock we can move, a fresh rubric save, answers on old (not recent) items */
  const H = `window.T169=window.T169||{};T169.now=Date.now();if(!T169.d0){T169.d0=Date.now;Date.now=()=>T169.now}
    T169.reset=()=>{delete st.rb169f;HZescalera._t.dirty();const R=HZescalera._t.S();R.v=2;R.nv=1;return R};
    T169.ids=ITEMS.filter(it=>HZbr90.lvOf(it.id)===1).slice(0,60).map(it=>"m:"+it.id);
    T169.old=id=>{const R=HZescalera._t.S();R.it[id]=R.it[id]||{l:HZescalera._t.nivelOf(id,1),f:0,la:0,s:0,tm:0,h:1,tl:0};return R.it[id]};
    T169.ans=(id,ok,kind,opts)=>{HZescalera.ans(id,1,ok,kind,opts);T169.now+=3000};true`;
  try {
    await C.load(file, {}, { ready: READY }); await sleep(2500);
    for (let i = 0; i < 10 && await C.ev('mode!=="world"||(typeof dlgOpen!=="undefined"&&!!dlgOpen)'); i++) { await C.ev('__press(0,150)'); await sleep(700) }
    await C.ev('toWorld();true'); await sleep(800);
    /* s172 v3: rb172a (window.HZrub172) replaces v2's letters, seven proofs and v1 carry-over on purpose; those checks are covered by rb172a_test (L1, L4-L7) */
    const V3 = await C.ev('!!window.HZrub172');
    const v3 = (n, why) => { const s = n + ' (s172 v3: superseded by rb172a; ' + why + ')'; skip.push(s); console.log('  skip ' + s) };
    /* L1 */
    const l1 = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));HZhud169f();const v=HZnivel();const o={full:v.full,label:v.label,next:v.next,step:v.step.es,
      chip:(document.getElementById("p122chip")||{}).textContent||"",hLv:(document.getElementById("hLv")||{}).textContent||"",rk:HZparche122.RK.map(x=>x[0]).join(","),rankName:HZparche122.rankName(2)};
      try{openMenu&&openMenu()}catch(_){}try{if(typeof renderMenu==="function"&&mode!=="screen")renderMenu()}catch(_){}await W(600);
      o.head=(document.querySelector("#hd162c")||{}).textContent||"";toWorld();await W(300);HZparche122();await W(800);
      o.hub=(document.querySelector("#view .hd169f")||{}).textContent||"";o.hubAll=document.querySelector("#view").innerText;toWorld();await W(300);return JSON.stringify(o)})()`);
    if (V3) check('L1 (s172 v3) the headline is «Nivel 1 · Primeros pasos» (no letter) in the HUD, the chip and the hub; no FP, no rank name', l1.full === 'Nivel 1 · Primeros pasos' && /Nivel 1(?![0-9A-G])/.test(l1.chip) && !/Nivel 1[A-G]/.test(l1.chip + l1.hub + (l1.head || '')) && !/FP/.test(l1.chip + l1.hLv + l1.hubAll) &&
      /Nivel 1/.test(l1.hub) && !/Turista|Fluidez Parche|Los rangos/.test(l1.hubAll) && (!l1.head || !/FP/.test(l1.head)), l1);
    else check('L1 the headline is «Nivel 1A · Primeros pasos» in the HUD, the chip and the hub; no FP, no rank name', l1.full === 'Nivel 1A · Primeros pasos' && /Nivel 1A/.test(l1.chip) && !/FP/.test(l1.chip + l1.hLv + l1.hubAll) &&
      /Nivel 1A/.test(l1.hub) && !/Turista|Fluidez Parche|Los rangos/.test(l1.hubAll) && l1.rk === 'Nivel 1,Nivel 2,Nivel 3,Nivel 4,Nivel 5,Nivel 6,Nivel 8,Nivel 10' && (!l1.head || (/Nivel 1A/.test(l1.head) && !/FP/.test(l1.head))), l1);
    check('L1b the first next step is step 1 «Colores y cosas»', l1.next === 1 && l1.step === 'Colores y cosas', l1);
    const pad = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));if(window.T169&&T169.d0){Date.now=T169.d0;T169.d0=null}   /* the real clock again: the pad router times its presses */for(const b of ["fi162aOk","nv169fOk","p122ok"]){const e=document.getElementById(b);if(e){e.click();await W(300)}}["fi162a","nv169f","p122up"].forEach(id=>{const e=document.getElementById(id);if(e)e.remove()});try{if(typeof close162a==="function")close162a()}catch(_){}toWorld();await W(300);HZescalera();await W(900);const f=document.activeElement&&document.activeElement.id;
      await __press(1,120);await W(700);const backed=mode;HZescalera();await W(1800);await __press(13,120);await W(500);if(document.activeElement&&document.activeElement.id==="esc169fGo"){await __press(13,160);await W(500)}const moved=document.activeElement&&(document.activeElement.id||document.activeElement.textContent.slice(0,30));
      toWorld();await W(300);return JSON.stringify({f,backed,moved})})()`);
    check('L9b pad: the screen opens on «Siguiente paso», B backs out to the barrio, the D-pad moves the focus', pad.f === 'esc169fGo' && pad.backed === 'world' && pad.moved && pad.moved !== 'esc169fGo', pad);
    await C.ev(H);
    /* L2 */
    const l2 = await J(`(()=>{T169.reset();const a=T169.ids[0],b=T169.ids[1];T169.old(a);T169.old(b);T169.ans(a,true,"cold",2);const n2=st.rb169f.lv[String(st.rb169f.it[a].l)].rec.n;
      T169.ans(b,true,"cold",4);const n4=st.rb169f.lv[String(st.rb169f.it[b].l)].rec.n;const cc=HZescalera._t.cc([[1,4],[1,4],[1,4],[1,4],[0,4]]);return JSON.stringify({n2,n4,cc})})()`);
    check('L2 a right pick from 2 options counts 0.5, from 4 counts 1; 80 % right from 4 options is cc 0.73', l2.n2 === 0.5 && l2.n4 === 1.5 && Math.abs(l2.cc - 0.733) < 0.01, l2);
    /* L3 */
    const l3 = await J(`(()=>{T169.reset();const a=T169.ids[2],b=T169.ids[3],c=T169.ids[4];T169.ans(a,true,"cold",3);const recent=st.rb169f.it[a].s;
      T169.old(b);document.body.classList.add("hz-showen");T169.ans(b,true,"cold",3);document.body.classList.remove("hz-showen");const help=st.rb169f.it[b].s;
      T169.old(c);T169.ans(c,true,"recent",3);const rk=st.rb169f.it[c].s;
      const d=T169.ids[5];T169.old(d);const s=[];T169.ans(d,true,"cold",3);s.push(st.rb169f.it[d].s);T169.now+=6*36e5;T169.ans(d,true,"cold",3);s.push(st.rb169f.it[d].s);
      T169.now+=21*36e5;T169.ans(d,true,"audio",3);s.push(st.rb169f.it[d].s);T169.now+=2*864e5;T169.ans(d,true,"cold",3);s.push(st.rb169f.it[d].s);T169.now+=3.3*864e5;T169.ans(d,true,"prod",3);s.push(st.rb169f.it[d].s);
      return JSON.stringify({recent,help,rk,s})})()`);
    check('L3 recent, help and «recent» answers never move a stage; an old item climbs 1, (same day) 1, 2 (next day), 2 (too early), 3 (after a 4-day gap)',
      l3.recent === 0 && l3.help === 0 && l3.rk === 0 && l3.s.join() === '1,1,2,2,3', l3);
    /* L4 */
    const l4 = await J(`(()=>{const d=T169.ids[5],r=st.rb169f.it[d],h0=r.h;T169.ans(d,false,"cold",3);const r2=st.rb169f.it[d];
      const R=st.rb169f;R.mk[0]=3;HZescalera._t.dirty();for(const id of T169.ids.slice(6,12)){T169.old(id);T169.ans(id,false,"cold",3)}HZescalera._t.dirty();
      return JSON.stringify({s:r2.s,h0,h:r2.h,tom:Math.round((r2.nx-T169.now)/36e5),star:HZstep169f(1).mark,starNivel:HZnivel().marks[0]})})()`);
    check('L4 a miss keeps the stage (3), halves the half-life and schedules tomorrow; a ★ step keeps ★ after misses', l4.s === 3 && Math.abs(l4.h - l4.h0 / 2) < 1e-6 && l4.tom >= 20 && l4.tom <= 25 && l4.star === 3 && l4.starNivel === 3, l4);
    /* L5 */
    const l5 = await J(`(()=>{T169.reset();T169.ids.slice(0,12).forEach(id=>{T169.old(id);T169.ans(id,true,"prod",3)});HZescalera._t.dirty();const v=HZnivel(),u=v.crit.find(c=>c.id==="usas"),e=v.crit.find(c=>c.id==="escuchas");
      const LV=Object.values(st.rb169f.lv);return JSON.stringify({usas:u.ok,gated:u.gated,esc:e.ok,sec:LV.reduce((a,x)=>a+x.sec,0),useN:LV.reduce((a,x)=>a+x.use.n,0)})})()`);
    if (V3) v3('L5 input first (Usas waits for Escuchas and Oyes)', 'v3: speaking waits for listening, rb172a_test L4'); else check('L5 input first: 12 right replies do not meet Usas before Escuchas and Oyes (it shows as waiting); the evidence is kept; minutes come from answer times',
      l5.usas === false && l5.gated === true && l5.esc === false && l5.useN === 12 && l5.sec > 0 && l5.sec <= 12 * 3 + 20, l5);
    const l5b = await J(`(()=>{const R=st.rb169f;R.done["1:0"]=1;R.done["1:3"]=1;HZescalera._t.dirty();const u=HZnivel().crit.find(c=>c.id==="usas");return JSON.stringify({usas:u.ok,letter:HZnivel().letter})})()`);
    if (V3) v3('L5b three proofs: Nivel 1D', 'no letters in v3'); else check('L5b with Escuchas and Oyes met, the same replies meet Usas (three proofs: Nivel 1D)', l5b.usas === true && l5b.letter === 'D', l5b);
    /* L6 */
    const l6 = await J(`(()=>{delete st.rb169f;const E=HZesc91,f0=E.nvNow0,s0=E.stat;E.nvNow0=()=>({n:4,sub:3,L:2});st.nv91=st.nv91||{b:{},done:{}};["4:0","4:1","4:2"].forEach(k=>st.nv91.done[k]=1);
      E.stat=i=>i===12?2:i===0?3:s0(i);HZescalera._t.dirty();const v=HZnivel();const o={n:v.n,letter:v.letter,met:v.crit.filter(c=>c.ok).map(c=>c.id),m12:v.marks[12],m0:v.marks[0],low:v.crit.length,below:[1,2,3].every(n=>[0,1,2,3,4,5,6].every(k=>st.rb169f.done[n+":"+k]))};
      E.nvNow0=()=>({n:1,sub:0,L:1});E.stat=s0;delete st.rb169f;st.p122=st.p122||{};const rk0=st.p122.rank;st.p122.rank=3;HZescalera._t.dirty();o.rank3=HZnivel().n;st.p122.rank=rk0||0;delete st.rb169f;["4:0","4:1","4:2"].forEach(k=>delete st.nv91.done[k]);E.nvNow0=()=>({n:4,sub:3,L:2});HZescalera._t.dirty();const w=HZnivel();o.n0=w.n;o.l0=w.letter;
      E.nvNow0=f0;return JSON.stringify(o)})()`);
    if (V3) v3('L6 v1 Nivel 4D carry-over', 'v3 migration never inflates, rb172a_test L5'); else check('L6 a v1 save at Nivel 4D stays Nivel 4D with its three proofs (from its flags, or the first three without flags); levels below count as met; v1 marks are kept; a rank-3 save starts at Nivel 4',
      l6.n === 4 && l6.letter === 'D' && l6.met.join() === 'escuchas,reconoces,entiendes' && l6.n0 === 4 && l6.l0 === 'D' && l6.below && l6.m12 >= 2 && l6.m0 === 3 && l6.rank3 === 4, l6);
    /* L7 */
    const l7 = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));T169.reset();const R=st.rb169f;for(let k=0;k<7;k++)R.done["1:"+k]=1;st.p122=st.p122||{};st.p122.boss=st.p122.boss||{};const b0=st.p122.boss[1];delete st.p122.boss[1];
      HZescalera._t.dirty();const v=HZnivel();const o={n:v.n,letter:v.letter,ready:v.bossReady,core:HZparche122.state().bossReady,lock:HZbossLock169f(1)};
      st.p122.boss[1]=today();HZescalera._t.dirty();const w=HZnivel();o.n2=w.n;o.l2=w.letter;o.rank=HZparche122.state().rank;o.lock2=HZbossLock169f(3);if(b0)st.p122.boss[1]=b0;
      await W(200);document.getElementById("nv169f")&&document.getElementById("nv169f").remove();return JSON.stringify(o)})()`);
    if (V3) v3('L7 seven proofs open the boss', 'v3 misiones open the Reto, rb172a_test L6'); else check('L7 seven proofs at Nivel 1 open the level-up boss (Nivel 1G, boss 1 ready); a win moves to Nivel 2A and the derived rank is 1',
      l7.n === 1 && l7.letter === 'G' && l7.ready.join() === '1' && l7.core.join() === '1' && l7.n2 === 2 && l7.l2 === 'A' && l7.rank >= 1 && /Nivel 3/.test(l7.lock2), l7);
    /* L8 */
    const l8 = await J(`(()=>{T169.reset();HZescalera._t.dirty();const c=HZcampana124.today(),camp=HZflow164.items().find(x=>x.k==="paso");const R0=HZrubric169f.rules.flow_169f;HZrubric169f.rules.flow_169f="escalera";
      const a=HZflow164.items().find(x=>x.k==="paso");const lk=HZstep169f(2).locked;
      st.rb169f.mk[0]=2;HZescalera._t.dirty();const b=HZflow164.items().find(x=>x.k==="paso");const v=HZnivel();HZrubric169f.rules.flow_169f=R0;
      return JSON.stringify({mode:HZescalera.flow(),pend:!!(c&&!c.done&&c.step),camp:camp&&camp.es,a:a&&a.es,b:b&&b.es,lk,lk2:HZstep169f(2).locked,next:v.next,done:b&&b.done})})()`);
    check('L8 «Siguiente paso»: by default a pending La Campaña step comes first; in escalera mode (and once the day is done) it names the escalera step in order (Paso 1 Colores y cosas, then Paso 2); step 2 waits for step 1, then opens',
      l8.mode === 'campaign_first' && (!l8.pend || /^Día \d/.test(l8.camp)) && /^Paso 1: Colores y cosas/.test(l8.a) && /^Paso 2: Números/.test(l8.b) && l8.lk === true && l8.lk2 === false && l8.next === 2 && l8.done === true, l8);
    /* L11 */
    const l11 = await J(`(()=>{T169.reset();const R=st.rb169f,t=T169.now;const ids=T169.ids.slice(20,23);const H=[8,1,3];ids.forEach((id,k)=>{const r=T169.old(id);r.tl=t-2*864e5;r.h=H[k];r.nx=t-1;r.s=2});
      const L=HZescalera.repaso().map(x=>x.id);R.pace=[];for(let i=0;i<8;i++)R.pace.push([0,3]);const lo=HZescalera.pace();R.pace=[];for(let i=0;i<8;i++)R.pace.push([1,3]);const hi=HZescalera.pace();
      R.it[ids[1]].nx=t+864e5;const L2=HZescalera.repaso().map(x=>x.id);return JSON.stringify({ord:L.map(id=>ids.indexOf(id)),lo,hi,L2:L2.map(id=>ids.indexOf(id))})})()`);
    check('L11 Repaso de hoy lists due items lowest recall first (half-life order) and skips ones not due; the pacing band reads low under cc 0.55 (no new items) and high above 0.85',
      l11.ord.join() === '1,2,0' && l11.L2.join() === '2,0' && l11.lo.band === 'low' && l11.lo.newMax === 0 && l11.hi.band === 'high' && l11.hi.newMax === 8, l11);
    const l12 = await J(`(()=>{T169.reset();HZescalera._t.dirty();const v=HZnivel();return JSON.stringify({can:v.can_es,en:v.can_en,step3:HZstep169f(10).checkpoint,days:typeof v.days})})()`);
    if (V3) check('L12 (s172 v3) the level carries its current misión as a Spanish-first can-do line with an English sub-line; step 10 is a checkpoint; «Días con español» is a running total', !!l12.can && !!l12.en && l12.can !== l12.en && l12.step3 === true && l12.days === 'number', l12);
    else check('L12 the level carries its Spanish-first can-do line with an English sub-line; step 10 is a checkpoint; «Días con español» is a running total',
      /Tari/.test(l12.can) && /Tari/.test(l12.en) && l12.step3 === true && l12.days === 'number', l12);
    const l13 = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));HZescalera.open(6);await W(900);const t=(document.querySelector("#view .esc169f .lbl:not(.nv)")||{}).textContent||"";
      const cur=[...document.querySelectorAll("#view .st169f.cur169f")].map(e=>e.dataset.st169f);const m=HZescalera.mark(1);toWorld();await W(300);return JSON.stringify({lvl:/Nivel 2 ·/.test([...document.querySelectorAll(".lbl")].map(x=>x.textContent).join("|")+t),cur,m})})()`);
    check('L13 HZescalera.open(n) opens at step n (its Nivel, the step highlighted); HZescalera.mark(n) gives its mark', l13.cur.includes('6') && typeof l13.m === 'number', l13);
    /* L9 */
    const fit = [];
    for (const ts of ['', 'ts1', 'ts2']) {
      const r = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}");` : ''}HZescalera();await W(1800);
        const de=document.scrollingElement||document.documentElement;const v=document.querySelector("#view");let small=0;v.querySelectorAll(".esc169f *").forEach(e=>{if(e.children.length===0&&e.textContent.trim()&&e.getClientRects().length&&parseFloat(getComputedStyle(e).fontSize)*(parseFloat(getComputedStyle(document.body).zoom)||1)<11.5)small++});
        const vis=[...v.querySelectorAll(".esc169f button")].filter(b=>b.getClientRects().length).every(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0});
        return JSON.stringify({ts:"${ts}",sh:de.scrollHeight,pager:!!v.querySelector(".hz157bar"),small,vis,txt:/FP|ILR|CEFR|Turista/.test(v.innerText)})})()`);
      fit.push(r);
    }
    await C.ev('document.body.classList.remove("ts1","ts2");true');
    check('L9 La escalera fits 1280x800 at default / ts1 / ts2: no pager, no scroll, every button on screen, no text under 12 px, no FP / rank words',
      fit.every(r => r.sh <= 801 && !r.pager && r.small === 0 && r.vis && !r.txt), fit);
    check('L10 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
  } catch (e) { check('live run', false, e.stack || e.message) }
  finally { C.close() }
  console.log((fail.length ? 'FAIL ' + fail.length + ' of ' + (ok.length + fail.length) : 'ALL OK ' + ok.length) + (skip.length ? ' (' + skip.length + ' skipped: s172 v3)' : ''));
  process.exit(fail.length ? 1 : 0);
})();
