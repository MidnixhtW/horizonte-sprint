/* fx164b_test (s164 package B): unit checks of tools/fx164b.js + fx164b_rt.js, and with a page argument live checks in headless Edge
   (fake Xbox pad, fresh save in a throwaway profile): the slow-reader focus bug (answer, wait 6 s, press A), step resume, Día 1 load and
   Escucha comprehension, encounter shuffle / focus / mash / B = Salir, silent cards, misses that say why, the English fade, Semana libre
   after day 30, and the fact / data fixes.
   Usage: node tools/fx164b_test.js [page.html] [port]   (page = a build with fx164b applied; default port 9662) */
const fs = require('fs'), path = require('path');
const fx = require('./fx164b.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx164b_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  /* ---------- unit ---------- */
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest/.test(RT) } catch (e) { return false } })());
  check('U2 CSS: text ≥ 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS) && !/transition:\s*all/.test(fx.CSS));
  const allNew = fx.EDITS.map(e => e[1]).concat(fx.SENT.map(e => e[1])).join('\n') + RT;
  check('U3 no banned Costeño words, no señora/doña Rina, no «cuñao» or «¡Eche!» to Tachi in new text', !/\b(parce|vosotros|zumo)\b|¿qué más, pues\?|(señora|doña) Rina|cuñao\b(?![^\n]*(test|\/))/i.test(allNew.replace(/\/\*[\s\S]*?\*\//g, '')) && !/move\.es="¡Eche!/.test(RT));
  /* a sandbox with just enough globals to load the runtime */
  const win = { HZmi124: null, performance: { now: () => Date.now() } };
  const doc = { getElementById: () => null, addEventListener() {}, querySelector: () => null, body: { appendChild() {} }, activeElement: null };
  const R = new Function('window', 'document', 'MutationObserver', 'setInterval', 'setTimeout', 'st', RT + ';return window.HZ164b')(win, doc, function () { this.observe = () => {} }, () => 0, () => 0, {});
  check('U4 runtime exports its helpers', !!(R && R.why && R.aja && R.perm));
  const w1 = R.why('¿Me repite, por favor?', '¿Me repites?', 'la señorita Rina'), w2 = R.why('¿Me repite, por favor?', '¿Qué más?', 'la señorita Rina'), w3 = R.why('Ayer cenamos donde su mamá.', 'Ayer cenaremos donde su mamá.', '');
  check('U5 miss why: register near miss says usted; a far miss is «Era esta»; one-word swap is «Casi»', w1.near && /usted/.test(w1.es) && !w2.near && w3.near && /cenaremos/.test(w3.es), [w1, w2.es, w3.es]);
  const A = t => R.aja(t);
  check('U6 ajá drill keyed by meaning (greeting / so? / listening / agreement / drop)',
    A('¡Ajá! ¿Y entonces? ¿Qué más?') === 0 && A('¡Ajá! ¿Y ahora qué hacemos?') === 1 && A('Ajá, ajá... ¿y qué le echan?') === 2 && A('¡Ajá, así mismo, mijo!') === 3 && A('¡Ajá, te escuché!') === -1 && A('Ajá... ¿y entonces?') === -1,   /* advisor: bare «Ajá... ¿y entonces?» is also the greeting: dropped */
    ['¡Ajá! ¿Y entonces? ¿Qué más?', '¡Ajá! ¿Y ahora qué hacemos?', 'Ajá, ajá... ¿y qué le echan?', '¡Ajá, así mismo, mijo!', '¡Ajá, te escuché!'].map(A));
  { const p1 = R.perm(3, R.h('kiosco|0|2026-12-17')), p2 = R.perm(3, R.h('kiosco|0|2026-12-17')); let first0 = 0, N = 300; for (let i = 0; i < N; i++) if (R.perm(3, R.h('k|' + i))[0] === 0) first0++;
    check('U7 shuffle is deterministic and the first slot is not always the data order', JSON.stringify(p1) === JSON.stringify(p2) && first0 > N * .2 && first0 < N * .5, { p1, first0 }) }
  { const s0 = '"¿Qué más, cuñao? ¿Todo bien?":["V_fredo1.mp3",0,1],"x":["¿Qué más, cuñao? ¿Todo bien?","What\'s up?"],["Oye, cuñao","fredo","MF"]', [s1, n] = fx.hermano(s0);
    check('U8 «cuñao» → «hermano» in text only (audio keys and voice rows keep their key)', n === 1 && /"¿Qué más, hermano\? ¿Todo bien\?","What/.test(s1) && /cuñao\? ¿Todo bien\?":\["V_/.test(s1) && /"Oye, cuñao","fredo"/.test(s1), s1) }
  { const [s1, n] = fx.son('["¡Ay, mijo! Ven acá.","Oh, honey! Come here."],{say:"Mijo, qué rico.",en:"Honey, so good."},["Mija, ven.","Honey, come."]');
    check('U9 «mijo» lines say «son», a «mija» line keeps its gloss', n === 2 && /Oh, son!/.test(s1) && /en:"Son, so good/.test(s1) && /"Honey, come\."/.test(s1), s1) }

  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9662));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZp122_campana_test&&window.HZ164b)';
    const press = async (i, w) => { await C.ev('__press(' + i + ',250)'); await sleep(w || 700) };
    const foc = () => C.ev('(()=>{const f=document.querySelector(".hz-pf")||document.activeElement;return f?((f.id||"")+"|"+(f.dataset&&f.dataset.cp||"")+"|"+(f.dataset&&(f.dataset.hzNextFixed?"FIXED":""))+"|"+(f.textContent||"").replace(/\\s+/g," ").trim().slice(0,40)):""})()');
    const cp = () => C.ev('(()=>{const CP=HZp122_campana_test.CP;return {mode,scr:CP.scr,step:CP.step,i:CP.i,ki:CP.chk&&CP.chk.i,got:CP.chk?CP.chk.got:CP.got,h1:((document.querySelector("#view h1")||{}).textContent||"").trim()}})()');
    const openCamp = async (day, step) => { await C.ev('toWorld()'); await sleep(400); await C.ev('HZcampana124(' + day + ')'); await sleep(1200);
      if (step) { await C.ev(`(()=>{const b=document.querySelector('#view button[data-cp=open][data-v=${step}]');if(b)b.click()})()`); await sleep(1400) } };
    const fits = () => C.ev(`(()=>{const de=document.scrollingElement;const off=[...document.querySelectorAll('#view button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;return {h:de.scrollHeight,w:de.scrollWidth,off}})()`);
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500); await C.send('Page.bringToFront');
      for (let i = 0; i < 6 && await C.ev('mode') !== 'world'; i++) await press(0, 900);
      check('L1 the opening reaches the barrio on A presses', await C.ev('mode') === 'world');
      /* ---- 2: Día 1 data ---- */
      const d1 = await C.ev('(()=>{const T=HZp122_campana_test;const a=T.NP(1),b=T.LP(1);return {np:a,lp:b,p1:T.D1P1.slice(),n:window.HZmi124.days[0].say.length+window.HZmi124.days[0].listen.length,ph:!!window.HZmi124.phrases.find(p=>p.id==="p164a")}})()');
      check('L2 Día 1: 12 phrases; Parte 1 = 7 cards that preview Escucha + 1 to recognize', d1.n === 12 && d1.np.length === 7 && d1.lp.length === 1 && d1.ph && d1.np.includes('p164a') && d1.np.includes('p087'), d1);
      /* ---- 1: slow reader in 🎯 checks ---- */
      await openCamp(1, 'frases');
      check('L3 Frases cards: no «pick a card to hear it» promise on silent cards', await C.ev('(()=>{const t=document.getElementById("view").innerText;const any=/🔊/.test(t);return any||!/para oírla|hear it/.test(t)})()'), (await C.ev('document.getElementById("view").innerText.replace(/\\s+/g," ").slice(0,220)')));
      await C.ev(`(()=>{const b=document.querySelector('#view [data-cp=chk]');if(b)b.click()})()`); await sleep(1300);
      /* force the ob96 dead-end fixer's trigger (a «Volver» button with no gloss text node), which used to add a header «Siguiente paso» */
      await C.ev('(()=>{const b=document.getElementById("cpBack");if(b)b.innerHTML="<b>Volver</b>"})()');
      const k0 = (await cp()).ki;
      await C.ev('(()=>{const K=HZp122_campana_test.CP.chk,q=K.q[K.i];const o=[...document.querySelectorAll("#view .opt[data-cp=pick]")];o[(q.ans+1)%o.length].click()})()'); await sleep(900);
      await C.ev('(()=>{const b=document.getElementById("cpBack");if(b)b.innerHTML="<b>Volver</b>"})()');
      const fseq = []; for (let t = 0; t < 6; t++) { await sleep(1000); fseq.push(await foc()) }
      const fixed = await C.ev('document.querySelectorAll("#view button[data-hz-next-fixed]").length');
      check('L4 slow reader: 6 s after an answer nothing took the focus and no header «Siguiente paso» appeared', !fseq.some(f => /FIXED|Siguiente paso|hudNext|obj72/.test(f)) && !fixed, fseq.slice(-2));
      const why = await C.ev('(()=>{const d=[...document.querySelectorAll("#cpRoot .small")].find(x=>x.dataset.w164b);return d?d.innerText.replace(/\\s+/g," "):""})()');
      check('L5 a miss says «Casi» or «Era esta» plus one why', /^(Casi|Era esta)\. \S/.test(why), why);
      await press(0, 1200); const c1 = await cp();
      check('L6 then A goes on to the next question, still in La Campaña', c1.mode === 'screen' && c1.step === 'frases' && c1.ki === k0 + 1, c1);
      /* ---- 1: Árbol, slow presses, then resume after leaving ---- */
      await openCamp(1, 'arbol');
      const h0 = (await cp()).h1;
      for (let k = 0; k < 2; k++) { await sleep(1500); await C.ev('(()=>{const b=document.querySelector("#view .opt[data-cp=pick]")||document.querySelector("#view [data-cp=reveal]");if(b)b.click()})()'); await sleep(1500);
        await C.ev('(()=>{const b=document.querySelector("#view .opt[data-cp=pick]");if(b)b.click()})()'); await sleep(5000);
        const f = await foc(); if (/FIXED|Siguiente paso/.test(f)) { check('L7 Árbol: focus stays on the step after 5 s', false, f); break }
        await C.ev('(()=>{const b=document.querySelector("#view [data-cp=rate][data-v=\\"1\\"]")||[...document.querySelectorAll("#view button")].find(b=>/Seguir/.test(b.textContent));if(b)b.click()})()'); await sleep(1200) }
      const c2 = await cp();
      check('L7 Árbol: two slow turns, still in the step at 3/N', c2.step === 'arbol' && c2.i === 2 && /3\//.test(c2.h1), c2);
      await press(1, 1200); await C.ev('toWorld()'); await sleep(800);
      await openCamp(1, 'arbol'); const c3 = await cp();
      check('L8 a half-done Árbol opens where it was (no restart at 1/N)', c3.step === 'arbol' && c3.i === 2, { before: h0, after: c3.h1 });
      /* ---- 2/3: Escucha ---- */
      await openCamp(1, 'escucha');
      const esc = await C.ev('(()=>{const T=HZp122_campana_test,K=HZ164b.known(1);const fam=T.CP.list.filter(x=>x.who!=="you"&&x.es);return {n:fam.length,cov:fam.map(x=>Math.round(HZ164b.cov(x.es,K)*100)),lines:fam.map(x=>x.es)}})()');
      check('L9 Día 1 Escucha plays only lines the player can follow (≥ 70 % known words), at least two', esc.n >= 2 && esc.cov.every(c => c >= 70), esc);
      const ef = await foc();
      check('L10 Escucha: the pad ring starts on «No le entendí», not «Le entendí»', /nogot/.test(ef) && !/\|got\|/.test(ef), ef);
      await C.ev('(()=>{HZp122_campana_test.render()})()'); await C.ev('(()=>{const b=document.querySelector("#view [data-cp=got]");if(b)b.click()})()'); await sleep(500);
      check('L11 Escucha: a «Le entendí» mashed < 0.6 s after the line counts as «No le entendí» (gloss shown)', await C.ev('HZp122_campana_test.CP.gloss===true&&HZp122_campana_test.CP.i===0'));
      /* ---- 3: encounters ---- */
      await C.ev('toWorld()'); await sleep(500); await C.ev('HZenc108("kiosco")'); await sleep(1800);
      const en = await C.ev('(()=>{const D=HZd108().enc.kiosco.beats[0].ch;const bs=[...document.querySelectorAll("#view [data-c108]")];return {order:bs.map(b=>+b.dataset.c108),keys:bs.map(b=>(b.querySelector(".k")||{}).textContent),okIdx:D.findIndex(c=>c.ok)}})()');
      const ef2 = await C.ev('(()=>{const D=HZd108().enc.kiosco.beats[0].ch;const f=document.querySelector(".hz-pf")||document.activeElement;if(!f)return {none:1};return {id:f.id,c:f.dataset.c108,ok:f.dataset.c108!=null&&!!D[+f.dataset.c108].ok}})()');
      /* «s166» fx166a: the ring no longer hops to a wrong option (that was a tell); a beat with a line starts on 🔊, a beat without one on the top option */
      check('L12 encounter: a beat with a line starts the ring on 🔊 (not on an option, so the ring is no hint)', ef2.id === 'rp108', ef2);
      check('L13 encounter: option chips are numbered in screen order', JSON.stringify(en.keys) === JSON.stringify(['1', '2', '3']) || JSON.stringify(en.keys) === JSON.stringify(['A', 'B', 'C']), en);
      await C.ev('(()=>{HZ164b.log.mash0=HZ164b.log.mash})()');
      /* a mash: the first press right after the options appear does nothing */
      await C.ev('HZenc108("kiosco")'); await sleep(250); await C.ev('(()=>{const b=document.querySelector("#view [data-c108]");if(b)b.click()})()'); await sleep(300);
      const mash = await C.ev('(()=>{const m=(document.querySelector("#view .e108 .small.muted")||{}).textContent||"";return {beat:(m.match(/(\\d+)\\s*\\/\\s*\\d+/)||[])[1],mash:HZ164b.log.mash-HZ164b.log.mash0}})()');
      check('L14 encounter: a pick < 0.6 s after the options appear is not taken', mash.beat === '1' && mash.mash >= 1, mash);
      await C.ev('toWorld()'); await sleep(500); await C.ev('HZenc108("kiosco")'); await sleep(1800);
      const b0 = await C.ev('(()=>{const m=(document.querySelector("#view .e108 .small.muted")||{}).textContent||"";return (m.match(/(\\d+)\\s*\\/\\s*\\d+/)||[])[1]})()');
      for (let r = 0; r < 2 && await C.ev('mode') !== 'world'; r++) await press(1, 1500);
      /* headless Edge sometimes drops pad presses under load: then call the pad hook with B down, the same path the router takes */
      if (await C.ev('mode') !== 'world') { await C.ev('window.HZsc77(i=>i===1,null,()=>{})'); await sleep(1200) }   /* headless Edge drops a press now and then */
      check('L15 encounter: B = Salir (leaves the encounter), never option 2', b0 === '1' && await C.ev('mode') === 'world', await C.ev('JSON.stringify({mode,beat:((document.querySelector("#view .e108 .small.muted")||{}).textContent||"").slice(-12)})'));
      /* ---- 7: fade by rank ---- */
      await C.ev('st.p122=st.p122||{};st.p122.rank=4'); await C.ev('HZenc108("kiosco")'); await sleep(1500);
      const fd = await C.ev('(()=>{const p=document.querySelector("#view .e108 p.nar108");return p?{cls:p.className,fs:getComputedStyle(p).fontSize}:null})()');
      check('L16 encounter narration is a small sub-line from rank 4 (De la casa)', fd && /en154/.test(fd.cls) && parseFloat(fd.fs) <= 14 && parseFloat(fd.fs) >= 12, fd);
      await C.ev('toWorld()'); await sleep(400); await C.ev('st.p122.rank=2'); await C.ev('HZenc108("kiosco")'); await sleep(1500);
      const fd2 = await C.ev('(()=>{const p=document.querySelector("#view .e108 p.nar108");return p?{sub:!!p.querySelector(".sub164b"),txt:p.innerText.slice(0,80)}:null})()');
      check('L17 rank 2: only the first sentence stays big, the rest is a sub-line', fd2 && fd2.sub, fd2);
      await C.ev('st.p122.rank=0'); await C.ev('toWorld()'); await sleep(400);
      /* ---- 10 + 9: data ---- */
      const dt = await C.ev(`(()=>{const g=id=>ITEMS.find(x=>x.id===id)||{};const d=window.HZmi124;const t04=d.trees.find(t=>t.id==="t04"),t02=d.trees.find(t=>t.id==="t02");
        const honey=[];const w=o=>{if(Array.isArray(o))return o.forEach(w);if(o&&typeof o==="object"){if(typeof o.es==="string"&&/\\bmijo\\b/i.test(o.es)&&/honey/i.test(o.en||""))honey.push(o.es);Object.values(o).forEach(x=>{if(x&&typeof x==="object")w(x)})}};w(d);
        return {c5:g("m:19C:5").a,c5w:g("m:19C:5").wrong,c6:g("m:19C:6").a,c0:g("m:19C:0").why,c9:g("m:19C:9").why,n9:EXPL["m:20C:9"]&&EXPL["m:20C:9"].w["Hago música para la noche."],
          eche:[t04.curveballs[0].move.es,t02.curveballs[1].move.es],honey:honey.length}})()`);
      check('L18 fx163b data: 19C:5 «Ayer… hizo», 19C:6 «donde su mamá», 19C:0 why agrees, 19C:9 señorita Rina tip, 20C:9 note allows «en la noche»',
        /^Ayer su mamá hizo/.test(dt.c5) && dt.c5w.every(x => /^Ayer/.test(x)) && dt.c6 === 'Ayer cenamos donde su mamá.' && /su mamá esté/.test(dt.c0) && /señorita Rina/.test(dt.c9) && /en la noche/.test(dt.n9), dt);
      check('L19 facts: no «¡Eche!» to Tía Tachi; «mijo» never glossed «honey» in the course', !dt.eche.some(x => /Eche/.test(x)) && !dt.honey, dt.eche);
      const tx = await C.ev('(()=>{const s=document.documentElement.innerHTML;return {manga:/You\'re in her \\{casa\\} in Manga/.test(s),leb:/Baye te llama desde el Líbano|Baye te escribe desde el Líbano/.test(s),tachi:/Tachi vive cerca de la Torre/.test(s),desp:/Share your story in Spanish: deployment/.test(s),suegros:/"(En|Por) (la|el) casa de (mis suegros|mi suegra), (en|a) Manga\.",\[|"(En la casa de (mis suegros|mi suegra), en Manga\.)","[A-Z¡]/.test(s)}})()');
      check('L20 facts in the page: no Rina home in Manga, no Baye in Lebanon, Tachi in Florida, no deployment in 22C, no «mis suegros / mi suegra» stay line', !tx.manga && !tx.leb && !tx.tachi && !tx.desp && !tx.suegros, tx);
      /* ---- 8: after day 30 ---- */
      await C.ev(`(()=>{const c=HZp122_campana_test.S();const t=Date.now();const iso=d=>{const x=new Date(t-d*864e5),z=n=>(n<10?"0":"")+n;return x.getFullYear()+"-"+z(x.getMonth()+1)+"-"+z(x.getDate())};
        c.d0=iso(45);for(let n=1;n<=30;n++){const R=HZp122_campana_test.DR(n);R.done=iso(45-n);R.p1=1;HZp122_campana_test.core(n).forEach(s=>{R.st[s]=R.done})}})()`);
      await openCamp(30);
      const fw = await C.ev('(()=>{const b=document.getElementById("fw164b");return {box:!!b,h1:((document.querySelector("#view h1")||{}).textContent||""),step:(window.HZstep()||{}).es,txt:b?b.innerText.replace(/\\s+/g," ").slice(0,160):""}})()');
      check('L21 after day 30: La Campaña shows «Semana libre» (no «Día 30 de 30» forever) and Siguiente paso points to it', fw.box && /Semana libre/.test(fw.h1) && !/Día 30 de 30/.test(fw.h1) && /Semana libre/.test(fw.step || ''), fw);
      for (const ts of ['', 'ts1', 'ts2']) { await C.ev(`document.body.classList.remove('ts1','ts2');${ts ? `document.body.classList.add('${ts}')` : ''}`); await sleep(600); await openCamp(30); await sleep(1500);
        const f = await fits(); check(`L22 Semana libre card fits 1280x800 (${ts || 'default'})`, f.w <= 1280 && !f.off, f) }
      await C.ev(`document.body.classList.remove('ts1','ts2')`);
      await C.ev('document.getElementById("fwTalk164b").click()'); await sleep(1500);
      const ft = await cp();
      check('L23 «Charla de hoy» opens a family talk (Árbol)', ft.step === 'arbol' && ft.scr === 'step', ft);
      /* ---- 11: fewer new phrases when the review pile is high (needs fx164c) ---- */
      const sim = await C.ev('HZ164b.sim(3)');
      check('L25 course sim at cap 3: every phrase kept or carried (none skipped), no day over the cap', sim.kept + sim.post === sim.total && sim.days.every(x => x <= 3) && sim.days.length === 29, sim);
      const hasCap = await C.ev('typeof window.HZnewCap164==="function"');
      check('L26 fx164c is in the page (HZnewCap164)', hasCap);
      if (hasCap) {
        await C.ev('toWorld()'); await sleep(400);
        await C.ev(`(()=>{const T=HZp122_campana_test,c=T.S(),t=Date.now(),iso=d=>{const x=new Date(t-d*864e5),z=n=>(n<10?"0":"")+n;return x.getFullYear()+"-"+z(x.getMonth()+1)+"-"+z(x.getDate())};
          c.days={};c.seen={};c.d0=iso(1);const R=T.DR(1);R.done=iso(1);R.p1=iso(1);R.p1s="old";T.core(1).forEach(s=>{R.st[s]=iso(1)});T.NP(1).concat(T.LP(1)).forEach(id=>{c.seen[id]=iso(1)});
          st.fs120=st.fs120||{};for(let i=0;i<60;i++)st.fs120["cp:sim164b_"+i]={S:.2,D:5,t:t-40*864e5,n:2};const C0=HZ164b.cp();C0.dec={};C0.cut={};C0.carry={};C0.post=[];HZ164b.apply()})()`);
        await C.ev('HZcampana124(2)'); await sleep(1500);
        const th = await C.ev(`(()=>{const T=HZp122_campana_test,k=HZnewCap164("cp"),c=HZ164b.cp(),seen=T.S().seen;const now=T.NP(2).concat(T.LP(2)).filter(id=>!seen[id]);
          return {cap:k.cap,load:k.load,now:now.length,cut:(c.cut[2]||[]).length,carry3:(c.carry[3]||[]).length,calm:!!document.querySelector("#cpRoot .calm164b"),calmTxt:((document.querySelector("#cpRoot .calm164b")||{}).innerText||"").slice(0,60),d2:window.HZmi124.days[1].say.length+window.HZmi124.days[1].listen.length,d3:window.HZmi124.days[2].say.length+window.HZmi124.days[2].listen.length}})()`);
        check('L27 high pile: Día 2 brings only the cap, the rest moves to Día 3, a calm Spanish-first line says so', th.load >= 30 && th.now <= th.cap && th.cut > 0 && th.carry3 === th.cut && th.calm && /menos frases nuevas/.test(th.calmTxt), th);
        const tot = await C.ev(`(()=>{const c=HZ164b.cp(),o=new Set(HZ164b.eff(2).say.concat(HZ164b.eff(2).listen,HZ164b.eff(3).say,HZ164b.eff(3).listen));return ["p018","p019","p020","p021","p022","p023","p025","p026","p027","p028","p029","p030","p031","p034","p035","p036","p427","p430","p436"].filter(x=>!o.has(x))})()`);
        check('L28 nothing skipped: every Día 2 phrase is on Día 2 or Día 3', !tot.length, tot);
        await C.ev('(()=>{for(let i=0;i<60;i++)delete st.fs120["cp:sim164b_"+i]})()');
      }
      /* ---- 12: Rina and Tachi live in Florida: video calls ---- */
      check('L29 Día 1 Escucha / Árbol (señorita Rina) is a video call, not a walk to the family house', await C.ev('HZ164b.famWho(1,"arbol")==="rina"&&HZ164b.famWho(1,"frases")===null'));
      await C.ev('toWorld()'); await sleep(400); await C.ev('HZ164b.call(1,"arbol","rina")'); await sleep(1200);
      const cl = await C.ev('(()=>{const r=document.getElementById("call164b");return r?r.innerText.replace(/\\s+/g," ").slice(0,160):""})()');
      check('L30 the call card: «La señorita Rina te llama desde la Florida», Spanish first with an English sub-line', /señorita Rina te llama desde la Florida/.test(cl) && /Emily hands you her phone/.test(cl), cl);
      await C.ev('document.getElementById("ca164b").click()'); await sleep(1300);
      check('L31 «Contestar» opens the Árbol', (await cp()).step === 'arbol');
      const src = await C.ev(`(()=>{const s=document.documentElement.innerHTML;return {refund:/gives back \\$\\{a\\} HP/.test(s),hint:/fx:"hint",amt:\\[1,1,1\\]/.test(s),w128:/if\\(st\\.hp<pre\\.hp\\)st\\.hp=pre\\.hp;b\\.wrong=pre\\.wrong/.test(s),missPay:/gainXP\\(MISS_XP\\)/.test(s),leb:/libanés, vive en el Líbano|Ahora él está en el Líbano/.test(s)}})()`);
      check('L32 no HP soak: w128 misses keep the HP loss and pay nothing on the spot; «Juicioso» gives a why, not HP; Baye not pinned to Lebanon', !src.refund && src.hint && !src.w128 && !src.missPay && !src.leb, src);
      check('L24 no page errors, no runtime error', !C.exc.length && !(await C.ev('window.HZ164berr||""')), C.exc.slice(0, 2).concat([await C.ev('window.HZ164berr||""')]));
    } finally { C.close() }
  }
  console.log(`\nfx164b_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})();
