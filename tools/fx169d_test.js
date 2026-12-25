/* fx169d_test (s169 overhaul, package d: the 4-stage learning loop). Locks in tools/fx169d.js + fx169d_rt.js + fx169d_data.json.
   U  unit: runtime builds and parses, no chance / network, needs fx168f, refuses a second run, the 2 La Campaña anchors match once;
      every reply line of every classic scene has its English, word-by-word line and tip; verb endings are true suffixes; text >= 12 px;
      no banned forms.
   L  live (headless Edge, fresh profile):
      1  a fresh scene opens ONE stage 1 screen (at most 3 lines, each a moment: the person's line, then «Tú:» and the Spanish with the
         English, word-by-word line and tip), in La escalera order; shown lines are 👀 Visto in st.ml169
      2  stage 2 is merged into the scene (user, s169: no extra screens): «A la escena» goes straight to round 1, and every 🔊 button
         has a recorded clip behind it
      3  the scene then only tests shown lines (never a line before it was shown)
      4  a miss comes back 2 rounds later («Otra vez»); a miss never lowers a mark; the end card shows the marks
      5  answers inside 20 minutes of first sight are recent (no ✓); later-day right answers climb to ✓ then ★ (review stage 3)
      6  fits 1280x800 at default / ts1 / ts2; B leaves
      7  stage 1 uses the screen (Spanish >= 22 px, body >= 16 px, 🔊 >= 56 px)
      C  La Campaña day 1 «Frases nuevas»: no «todavía no tienen audio», no «¿Lo reconoces?»; each card shows who says it (or who
         you say it to); a 🔊 on a card has a clip behind it; the button reads «Ahora contestas tú»; 👂 Oído y yo after a miss fits
         at ts2 (Dre's fx166c O1 on the a-g chain); day-1 prompts fit their answers; quotes stay whole; big answer buttons
      M  every one of the 74 scenes starts its loop without an exception, never tests an unshown line, and fits at ts2
   Usage: node tools/fx169d_test.js [page.html] [port]   (default port 9801; package d uses 9801-9809) */
const fs = require('fs'), path = require('path');
const fx = require('./fx169d.js');
const [RT, DATA, ESC] = fx.load();
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 700) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const BAN = /(?<![\wáéíóúñ])(parce|parcero|vosotros|(?<!cuánto )vale(?! (más|la pena))|zumo|h[aá]gale|pulsa|ILR|suegra)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina/i;
(async () => {
  const full = fx.build(RT, DATA, ESC), D = JSON.parse(DATA);
  check('U1 runtime builds and parses, no chance, no network, no closing script', (() => { try { new Function(full); return !/Math\.random/.test(full) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(full) && !/<\/script/i.test(full) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all, tokens with fallbacks', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/transition:\s*all/.test(fx.CSS) && !/var\(--[a-z0-9]+\)/.test(fx.CSS));
  check('U3 patch needs fx168f, rewrites the La Campaña anchors once, refuses a second run, a duplicate anchor throws', (() => {
    const mk = x => '<html><head></head><body><script id="fx168f_rt"></script>' + fx.EDITS.map(e => e[0]).join('\n') + (x || '') + '</body></html>';
    try { fx.patch('<html><head></head><body></body></html>', RT, DATA, ESC); return false } catch (e) { if (!/after fx168f/.test(e.message)) return false }
    const p = fx.patch(mk(), RT, DATA, ESC); if (!p.includes(fx.MARK) || !p.includes('<script id="fx169d_rt">') || fx.EDITS.some(([a]) => p.includes(a))) return false;
    try { fx.patch(p, RT, DATA, ESC); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { fx.patch(mk(fx.EDITS[0][0]), RT, DATA, ESC); return false } catch (e) { return /more than once/.test(e.message) } })());
  const vals = Object.values(D);
  check('U4 content: every entry has en, lit, tip; endings are true suffixes of words in the line', vals.length >= 231 && vals.every(v => v.en && v.lit && v.tip && Array.isArray(v.v)) &&
    Object.entries(D).every(([k, v]) => v.v.every(([w, e]) => w.endsWith(e) && k.includes(w))), vals.length);
  check('U5 new text avoids banned forms and em dashes', !Object.values(D).some(v => BAN.test(v.tip) || BAN.test(v.en) || /—/.test(v.tip + v.en + v.lit)) && !BAN.test(RT.replace(/\/\*[\s\S]*?\*\//g, '')));
  check('U6 no typing, no word tiles, no device voice in the runtime', !/<input|<textarea|contenteditable|speechSynthesis|SpeechRecognition|getUserMedia/i.test(RT));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const html = fs.readFileSync(file, 'utf8');
    check('P1 the built page carries fx169d once', html.split('<script id="fx169d_rt">').length === 2 && html.split(fx.MARK).length === 2);
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9801));
    const J = async js => { const r = await C.ev(js, 300000); try { return JSON.parse(r) } catch (e) { return r } };
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ169dok&&window.SCN)';
    const ES = 'const esOf=c=>{const e=c.querySelector(".es169d").cloneNode(true);e.querySelectorAll(".yo169d,.ln76").forEach(x=>x.remove());return e.textContent.trim()};';
    try {
      await C.load(file, {}, { ready: READY }); await sleep(2000);
      for (let i = 0; i < 10 && await C.ev('mode!=="world"||(typeof dlgOpen!=="undefined"&&!!dlgOpen)'); i++) { await C.ev('__press(0,150)'); await sleep(700) }
      await C.ev('toWorld();true'); await sleep(600);
      check('M0 every classic scene reply line has content', await J(`JSON.stringify(Object.keys(SCN).filter(k=>SCN[k]&&SCN[k].rounds).every(k=>SCN[k].rounds.filter(Boolean).every(r=>!r.ok||HZml169.key(r.ok))))`));
      /* 1-4 on «cafe» */
      const a = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const v=document.getElementById("view");${ES}toWorld();await W(300);startScene("cafe");await W(900);const o={};
        const cards=[...v.querySelectorAll(".card169d")];o.n=cards.length;o.full=cards.every(c=>c.querySelector(".ctx169d [lang=es]")&&c.querySelector(".yo169d")&&c.querySelector(".en169d")&&c.querySelector(".li169d")&&c.querySelector(".tp169d"));
        o.shown=cards.map(esOf);o.marks=o.shown.map(t=>HZml169.mark(HZml169.key(t),"cafe"));
        o.say=[...v.querySelectorAll("[data-say169d]")].map(b=>{const c=b.closest(".card169d");const r=SCN.cafe.rounds.find(x=>x.ok===esOf(c));return !!r&&!!(HZcp169d.clip(r.say)||HZcp169d.clip(r.ok))});
        const px=(e,p)=>e?parseFloat(getComputedStyle(e)[p]):0;o.sz={es:px(cards[0].querySelector(".es169d"),"fontSize"),en:px(cards[0].querySelector(".en169d"),"fontSize"),tip:px(cards[0].querySelector(".tp169d"),"fontSize"),btn:Math.round((v.querySelector("[data-say169d]")||{getBoundingClientRect:()=>({height:99})}).getBoundingClientRect().height),used:Math.round(v.querySelector("#ml169d").getBoundingClientRect().bottom)};
        o.steps=o.shown.map(t=>HZml169.step(t));o.sorted=o.steps.every((x,i)=>!i||o.steps[i-1]<=x);o.h1=document.scrollingElement.scrollHeight;
        document.getElementById("ml169go").click();await W(600);o.direct=!v.querySelector("#ml169d")&&!!v.querySelector("[data-sk]");o.h2=document.scrollingElement.scrollHeight;
        const tested=[];
        for(let g=0;g<12&&v.querySelector("[data-sk]");g++){const q=(v.querySelector('.q[lang="es"]')||{}).textContent||"";const say2=q.replace(/[«»]/g,"").trim();
          const r=Object.values(SCN).flatMap(S=>S&&S.rounds||[]).find(x=>x&&x.say===say2);if(r)tested.push(HZml169.mark(HZml169.key(r.ok),"cafe"));
          const bs=[...v.querySelectorAll("[data-sk]")];const pick=g===0?bs.find(b=>r&&!b.textContent.includes(r.ok))||bs[0]:bs.find(b=>r&&b.textContent.includes(r.ok))||bs[0];pick.click();await W(350);
          const n=v.querySelector("#scn");if(n){n.click();await W(400)}}
        o.tested=tested;o.allShown=tested.every(m=>m>=1);o.again=tested.length>3;o.ml=st.ml169;o.end=!!v.querySelector(".end169d");o.marksAfter=o.shown.map(t=>HZml169.mark(HZml169.key(t),"cafe"));
        try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
      check('L1 stage 1: one screen, at most 3 lines, each a moment (the person, then Tú) with English, word by word and tip, escalera order; Visto', a.n >= 1 && a.n <= 3 && a.full && a.sorted && a.marks.every(m => m >= 1), { n: a.n, shown: a.shown, steps: a.steps, marks: a.marks });
      check('L2 stage 2 merged into the scene: «A la escena» opens round 1 directly; every 🔊 has a recorded clip', a.direct && a.say.every(Boolean), { direct: a.direct, say: a.say });
      check('L3 stage 3: the scene only tests shown lines', a.allShown && a.tested.length >= 3, a.tested);
      check('L4 a miss comes back in the scene and never lowers a mark; the end card shows the marks', a.again && a.marksAfter.every(m => m >= 1) && a.end, { tested: a.tested, q: a.ml && a.ml.q });
      check('L5 answers within 20 minutes are recent: no ✓ yet', a.marksAfter.every(m => m === 1), a.marksAfter);
      check('L7 stage 1 uses the screen: Spanish line >= 22 px, body >= 16 px, 🔊 button >= 56 px, the screen filled past 600 px (Dre s171)', a.sz.es >= 22 && a.sz.en >= 16 && a.sz.tip >= 16 && a.sz.btn >= 56 && a.sz.used >= 600, a.sz);
      check('L6a stage 1 and the first round fit 1280x800', [a.h1, a.h2].every(h => h <= 800), [a.h1, a.h2]);
      /* marks on a simulated clock: an answer days later climbs the ladder */
      const m = await J(`(async()=>{const k=HZml169.key("¿Me regala un tinto, por favor?"),c=HZml169.store().c[k];const D=864e5,now0=Date.now;const out=[];
        c.f=now0()-10*D;c.la=0;c.g=0;c.t=0;c.r=0;c.h=[];
        const at=(t,ok)=>{Date.now=()=>t;try{const s={key:"cafe",i:0,phase:"a",pick:0,rounds:[{ok:"¿Me regala un tinto, por favor?",opts:[{ok},{ok:false},{ok:false}],wrong:[["x"]]},{},{}]};HZscnPost(s,()=>{})}finally{Date.now=now0}out.push([c.g,HZml169.mark(k,"cafe")])};
        const t0=now0();at(t0-9*D,true);at(t0-8*D,true);at(t0-7.5*D,false);at(t0-4*D,true);at(t0-3.9*D,true);at(t0,true);return JSON.stringify({out,c})})()`);
      check('L5b marks climb with later-day right answers (✓ then ★ at review stage 3), a miss lowers nothing', m.out && m.out[m.out.length - 1][1] === 3 && m.out.every((x, i) => !i || x[1] >= m.out[i - 1][1] && x[0] >= m.out[i - 1][0]), m.out);
      /* 6 fit at ts1 / ts2 and B leaves */
      for (const ts of ['ts1', 'ts2']) {
        const f = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const v=document.getElementById("view");document.body.classList.add("${ts}");toWorld();await W(300);window.HZold108=1;startScene(${JSON.stringify(ts === "ts1" ? "restaurante" : "comoasi")});await W(1200);
          const o={has:!!v.querySelector("#ml169d"),h1:document.scrollingElement.scrollHeight};__press(1);await W(700);o.left=!v.querySelector("#ml169d");window.HZold108=0;document.body.classList.remove("${ts}");try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
        check('L6 ' + ts + ': stage 1 fits 1280x800 and B leaves', f.has && f.h1 <= 800 && f.left, f);
      }
      /* C La Campaña day 1 */
      const c = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const v=document.getElementById("view");const T=HZp122_campana_test;const o={};
        try{toWorld()}catch(_){}await W(300);T.CP.day=1;T.arrive("frases",1);   /* the real path: arrive greets in the dialog box, then opens the step (openStep alone walks you there) */
        const vis=()=>{const r=v.querySelector("#cpRoot .cpCard");return !!r&&r.getClientRects().length>0&&r.getBoundingClientRect().height>0};for(let i=0;i<10&&!vis();i++){__press(0);await W(600)}await W(800);o.vis=vis();const r=v.querySelector("#cpRoot");const t=r?r.innerText:"";
        o.silent=/todavía no tienen audio|no recordings yet/.test(t);o.reco=/¿Lo reconoces\\?/.test(t);o.reply=/Ahora contestas tú/.test(t);
        const cs=[...v.querySelectorAll(".cpCard[data-cp=card]")];o.n=cs.length;o.who=cs.filter(b=>b.querySelector(".sc169d")).length;
        o.quote=cs.map(b=>b.querySelector(".ln169d")).filter(Boolean).every(e=>!e.children.length&&/^«[^«»]+»$/.test(e.textContent.trim()));o.cardEs=cs.length?parseFloat(getComputedStyle(cs[0].querySelector(".es")).fontSize):0;
        o.dead=cs.filter(b=>/🔊/.test(b.textContent)&&!JSON.parse(b.dataset.p169d||"[]").length).length;o.h=document.scrollingElement.scrollHeight;
        const go=v.querySelector('[data-cp="chk"]');if(go){go.click();await W(900)}o.q=(T.CP.chk&&T.CP.chk.q||[]).map(q=>q.mode);
        const op=[...v.querySelectorAll("#cpRoot .opts .opt")].find(e=>e.getClientRects().length);o.opt=op?{h:Math.round(op.getBoundingClientRect().height),fs:parseFloat(getComputedStyle(op).fontSize),cls:(v.querySelector("#cpRoot")||{}).className}:null;
        const ids=[].concat(...T.batches(1));o.fit=ids.map(id=>{const q=T.mkQ(id,ids,{});return{id,mode:q.mode,ans:q.o[q.ans].es,sit:q.sit&&q.sit[0],cue:q.cue&&q.cue.es}});
        o.over=[];document.body.classList.add("ts2");try{toWorld()}catch(_){}await W(300);HZcampana124(2);await W(600);T.openStep(2,"oido");await W(900);
        for(let i=0;i<8;i++){const K=T.CP.chk;if(!K||!K.q[K.i])break;const q=K.q[K.i];T.act("pick",String((q.ans+1)%q.o.length));await W(600);const h=document.scrollingElement.scrollHeight;if(h>800){const r=document.querySelector("#view #cpRoot");o.over.push(K.i+":"+h+" "+(r&&r.className)+" "+(r?[...r.querySelectorAll(".win>*")].map(e=>e.className.slice(0,16)+"="+Math.round(e.getBoundingClientRect().height)).join(","):""))}T.act("next");await W(300)}
        document.body.classList.remove("ts2");try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
      check('C1 day 1 «Frases nuevas» (opened by arriving): no silent-cards line, no «¿Lo reconoces?»; every card shows who says it; no 🔊 without a clip; «Ahora contestas tú»', c.vis && !c.silent && !c.reco && c.reply && c.n >= 1 && c.who === c.n && !c.dead && c.h <= 800, c);
      check('C2 day-1 prompts fit their answers: «Bien, gracias a Dios. ¿Y usted?» answers Rina\'s «¿Cómo estás?», and «¿Cómo saludas?» only asks greetings (Dre s171)', Array.isArray(c.fit) && c.fit.every(x => !(x.mode === 'sit' && /¿Cómo saludas\?/.test(x.sit || '') && !/^(¡Hola!|¡Ajá! ¿Y entonces\?|¿Qué más\?)$/.test(x.ans))) && c.fit.some(x => x.ans === 'Bien, gracias a Dios. ¿Y usted?' && x.mode === 'cue' && /¿Cómo estás\?/.test(x.cue || '')), c.fit);
      check('C4 card quotes stay whole inside «…»; card Spanish >= 22 px; check answers >= 56 px tall with >= 18 px text (Dre s171)', c.quote && c.cardEs >= 22 && c.opt && c.opt.h >= 56 && c.opt.fs >= 18, { quote: c.quote, es: c.cardEs, opt: c.opt });
      check('C3 👂 Oído y yo after a miss fits 800 px at ts2', Array.isArray(c.over) && !c.over.length, c.over);
      /* M every scene */
      const all = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const v=document.getElementById("view");const bad=[],tall=[];let n=0,loop=0;window.HZold108=1;document.body.classList.add("ts2");
        for(const k of Object.keys(SCN)){if(!SCN[k]||!SCN[k].rounds||k==="taxi")continue;n++;try{toWorld();await W(120);startScene(k);await W(900);
          if(v.querySelector("#ml169d")){loop++;for(let i=0;i<8&&v.querySelector("#ml169d");i++){const h=document.scrollingElement.scrollHeight;if(h>800)tall.push(k+":"+i+":"+h);const b=document.getElementById("ml169go");if(!b)break;b.click();await W(600)}}   /* 600 ms: past package e's 150-200 ms card transition (a translateY counts as scroll overflow while it runs) */
          const q=(v.querySelector('.q[lang="es"]')||{}).textContent;if(q){const say=q.replace(/[«»]/g,"").trim(),r=SCN[k].rounds.find(x=>x&&x.say===say);if(r&&HZml169.mark(HZml169.key(r.ok),k)<1)bad.push(k)}}catch(e){bad.push(k+":"+e.message)}}
        window.HZold108=0;document.body.classList.remove("ts2");try{toWorld()}catch(_){}return JSON.stringify({n,loop,bad,tall})})()`);
      check('M1 every classic scene starts its loop and never tests an unshown line', all.n >= 70 && !all.bad.length, all);
      check('M2 at ts2 (the largest text) every stage 1 screen of every scene fits 1280x800', all.tall && !all.tall.length, all.tall);
      check('X no exceptions', !C.exc.length, C.exc.slice(0, 4));
    } finally { C.close() }
  }
  console.log(`\nfx169d_test: ${ok.length} ok, ${fail.length} fail`); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
