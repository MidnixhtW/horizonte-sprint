/* fx169e_test (s169 overhaul, package e: game feel and juice). Locks in tools/fx169e.js + fx169e_rt.js as they show in a built page.
   U  unit: runtime parses, no chance / network, needs fx168f, refuses a second run; CSS: text >= 12 px, no transition:all, every
      animation is switched off under prefers-reduced-motion, shake and pulse are transform-only, tokens carry fallbacks.
   P  page: the step is in once, after fx168f.
   L  live (headless Edge, fresh profile):
      S  sound: the base sfx object is extended in place (tick, confirm, back, fanfare); with st.sound off nothing is played;
         with it on a right answer plays; a focus moved by an arrow key ticks, a focus set by the game does not
      A  a scene: a wrong pick shakes, a right one pulses, two in a row show «Ritmo ×2» and heat the card, a miss cools it
      R  the scene's end: no «XP», «Repetir fallos (1)», which replays only the missed line and pays nothing more
      B  a fight: a right answer that pays shows «+$N» (the real purse change), never XP or FP
      E  La escalera: a higher Nivel letter and a chunk mark raise a short celebration with the new mark
      F  the scene's end fits 1280x800 at default / ts1 / ts2
   Usage: node tools/fx169e_test.js [page.html] [port]   (default port 9811; agent e uses 9811-9819) */
const fs = require('fs'), path = require('path');
const fx = require('./fx169e.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx169e_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 700) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const BAN = /(?<![\wáéíóúñÁÉÍÓÚÑ])(parce|parcero|vosotros|vale(?! (más|la pena))|zumo|h[aá]gale|pulsa|ILR|suegra)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina/i;
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/font:\s*\d+\s+(?:[0-9]|1[01])px/.test(fx.CSS) && !/transition:\s*all/.test(fx.CSS + RT));
  const rm = (fx.CSS.match(/@media \(prefers-reduced-motion: reduce\)\{([\s\S]*)\}\s*<\/style>/) || [])[1] || '';
  check('U3 reduced motion switches off the slide, pulse, shake, float and celebration', ['in169e', 'pu169e', 'sh169e', 'pop169e', 'cel169e'].every(k => rm.includes(k)) && /animation:none/.test(rm) && /RM169e\(\)/.test(RT));
  const kf = n => (fx.CSS.match(new RegExp('@keyframes ' + n + '\\{(.*?)\\}\\n')) || [])[1] || '';
  check('U4 shake and pulse are transform-only', kf('sh169e') && kf('pu169e') && !/opacity|left|top|margin|width/.test(kf('sh169e') + kf('pu169e')), [kf('sh169e'), kf('pu169e')]);
  check('U5 shared tokens always carry a fallback', !/var\(--(s[0-3]|line2?|gold2?|ink2?|ok|bad|glass|r2?|ui|sh|hi|ring)\)/.test(fx.CSS));
  check('U6 the popups never name XP or FP; new Spanish avoids banned forms', !/["'`]\s*\+[^"'`]*\b(XP|FP)\b/.test(RT) && !BAN.test(RT.replace(/\/\*[\s\S]*?\*\//g, '')));
  check('U7 patch needs fx168f, applies once, refuses a second run', (() => {
    try { fx.patch('<html><head></head><body></body></html>', RT); return false } catch (e) { if (!/after fx168f/.test(e.message)) return false }
    const p = fx.patch('<html><head></head><body><script id="fx168f_rt"></script></body></html>', RT); if (!p.includes(fx.MARK) || !p.includes('<script id="fx169e_rt">')) return false;
    try { fx.patch(p, RT); return false } catch (e) { return /already/.test(e.message) } })());
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const html = fs.readFileSync(file, 'utf8');
    const n = t => html.split(t).length - 1;
    check('P1 the built page carries fx169e once, after fx168f', n('<script id="fx169e_rt">') === 1 && n(fx.MARK) === 1 && html.indexOf('<script id="fx169e_rt">') > html.indexOf('<script id="fx168f_rt">'));
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9811));
    const J = async js => { const r = await C.ev(js, 300000); try { return JSON.parse(r) } catch (e) { return r } };
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ168fok&&window.HZ169eok)';
    const HELP = `const W=ms=>new Promise(r=>setTimeout(r,ms));const S=HZjuice169e.state;const v=document.getElementById("view");
      const osc=()=>{const a=HZjuice169e.snd&&typeof actx!=="undefined"?actx:null;return a&&a.__n169t||0};
      const spy=()=>{try{if(typeof actx!=="undefined"&&!actx)actx=new AudioContext();if(actx&&!actx.__s169t){const f=actx.createOscillator.bind(actx);actx.createOscillator=()=>{actx.__n169t=(actx.__n169t||0)+1;return f()};actx.__s169t=1}}catch(_){}};
      const pick=async ok=>{const s=S.sc;const b=[...v.querySelectorAll("[data-sk]")].find(b=>!!s.rounds[s.i].opts[+b.dataset.sk].ok===ok);if(!b)return null;b.click();await W(80);
        const o={sh:!!v.querySelector(".sh169e"),pu:!!v.querySelector(".pu169e")};await W(220);const fl=document.getElementById("flow169e");o.pu=o.pu||!!v.querySelector(".pu169e");
        o.flow=fl&&!fl.hidden?fl.textContent:"";o.heat=!!v.querySelector(".heat169e");o.streak=S.streak;return o};
      const next=async()=>{const n=document.getElementById("scn");if(n){n.click();await W(450)}};`;
    try {
      await C.load(file, {}, { ready: READY }); await sleep(2000);
      for (let i = 0; i < 10 && await C.ev('mode!=="world"||(typeof dlgOpen!=="undefined"&&!!dlgOpen)'); i++) { await C.ev('__press(0,150)'); await sleep(700) }
      await C.ev('toWorld();true'); await sleep(600);
      /* S */
      const s = await J(`(async()=>{${HELP}spy();const o={ext:!!sfx.__169e&&["tick","confirm","back","fanfare","ok","no","win"].every(k=>typeof sfx[k]==="function")};
        st.sound=false;let n0=osc();sfx.ok(1);sfx.no();sfx.win();sfx.tick();o.off=osc()-n0;st.sound=true;n0=osc();sfx.ok(1);await W(50);o.on=osc()-n0;S.streak=0;
        const host=document.createElement("div");host.innerHTML='<button id="t169a">a</button><button id="t169b">b</button>';document.body.appendChild(host);
        const T=HZjuice169e.snd,t0=T.tick;let nt=0;T.tick=function(){nt++;return t0.apply(this,arguments)};await W(300);
        nt=0;document.getElementById("t169a").focus();await W(60);o.quiet=nt;
        nt=0;document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true}));document.getElementById("t169b").focus();await W(60);o.tick=nt;T.tick=t0;host.remove();
        return JSON.stringify(o)})()`);
      check('S1 the base sfx object is extended in place (tick, confirm, back, fanfare next to ok / no / win)', s.ext, s);
      check('S2 with the sound switch off nothing plays; with it on a right answer chimes', s.off === 0 && s.on > 0, s);
      check('S3 a focus moved by an arrow key ticks; a focus the game sets itself does not', s.tick > 0 && s.quiet === 0, s);
      /* A + R */
      const a = await J(`(async()=>{${HELP}const o={};window.HZold108=1;const c0=()=>st.cash;startScene("c_bazurto","taught");await W(900);
        /* s172t: a fresh scene opens on fx169d's stage 1 (#ml169d, «💬 A la escena» = #ml169go) before round 1: step through it */
        o.st1=!!document.getElementById("ml169d");for(let k=0;k<4&&document.getElementById("ml169go");k++){document.getElementById("ml169go").click();await W(600)}o.h1=(v.querySelector("h1")||{}).textContent;
        o.w=await pick(false);await next();o.r1=await pick(true);await next();o.r2=await pick(true);await next();
        for(let k=0;k<6&&S.sc&&S.sc.phase!=="end";k++){await pick(true);await next()}
        o.phase=S.sc.phase;const rf=document.getElementById("rf169e");o.rf=rf?rf.textContent:"";o.endTxt=v.innerText.replace(/\\s+/g," ");
        /* s172t: a level-up care package («🎁 +$N») or a finished quest («Quest complete … +$N») can land during the replay on its own
           timer (seen once: +$98 in the replay window; a replay alone paid $0 in a probe): those are not replay pay, take them out */
        const LG=window.HZ164f&&HZ164f.log,L0=LG?LG.length:0;
        const side=()=>LG?[...new Set(LG.slice(L0).filter(x=>/🎁|Quest complete|Misión cumplida/.test(x)))].reduce((a,x)=>a+(+((x.match(/\\+\\$\\u2060?(\\d+)/)||[0,0])[1])),0):0;
        if(rf){const cash=st.cash;rf.click();await W(600);o.rep={phase:S.sc.phase,n:S.sc.rounds.length,i:S.sc.i};o.miss=await pick(false);o.cool=o.miss&&o.miss.flow;await next();
          for(let k=0;k<4&&S.sc.phase!=="end";k++){await pick(true);await next()}o.rep.end=S.sc.phase;o.rep.side=side();o.rep.dc=st.cash-cash-o.rep.side;o.rep.txt=v.innerText.replace(/\\s+/g," ").slice(0,300)}
        return JSON.stringify(o)})()`);
      check('A1 a wrong pick shakes; the right one pulses', a.w && a.w.sh && a.r1 && a.r1.pu && !a.r1.sh, [a.w, a.r1]);
      check('A2 two right in a row: «Ritmo ×2» and the card heats up', a.r2 && /Ritmo ×2/.test(a.r2.flow) && a.r2.heat && a.r1 && !a.r1.flow, [a.r1, a.r2]);
      check('R1 the scene ends with «Repetir fallos (1)» and no XP line', a.phase === 'end' && /Repetir fallos \(1\)/.test(a.rf) && !/\bXP\b/.test(a.endTxt) && !/\.\./.test(a.endTxt), [a.rf, String(a.endTxt || (typeof a === 'string' ? a : '')).slice(0, 300)]);   /* s172t: a page error no longer crashes the test */
      check('R2 «Repetir fallos» replays only the missed line; a miss there only cools the meter; it pays nothing more', a.rep && a.rep.n === 1 && a.rep.phase !== 'end' && a.rep.end === 'end' && a.rep.dc === 0 && a.miss && !a.cool, a.rep);
      /* F */
      for (const ts of ['', 'ts1', 'ts2']) {
        const f = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}");` : ''}
          const s=HZjuice169e.state.sc;if(s&&s.phase==="end"){s._miss169e=[s.rounds[0]];HZscnPost(s,()=>{});}await W(300);const v=document.getElementById("view");
          const off=[...v.querySelectorAll("button")].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().bottom>801).length;
          const o={rf:!!document.getElementById("rf169e"),h:document.scrollingElement.scrollHeight,off};document.body.classList.remove("ts1","ts2");return JSON.stringify(o)})()`);
        check(`F1 ${ts || 'default'}: the scene's end with «Repetir fallos» fits 800 px`, f.rf && f.h <= 800 && !f.off, f);
      }
      await C.ev('toWorld();true'); await sleep(500);
      /* B */
      const b = await J(`(async()=>{${HELP}const o={log:[]};wildEncounter();await W(1200);
        const toQ=async()=>{for(let i=0;i<8&&battle.active;i++){const b=battle;if(b.phase==="q"&&!(b.A98&&b.A98.pick==null))return true;if(b.A98&&b.A98.pick==null){answer(b.A98.o.findIndex(o=>o.ok));await W(300)}
          if(b.phase==="timing"){strike(.5);await W(300)}if(battle.phase==="result"){nextQ();await W(400)}}return false};
        for(let k=0;k<3&&battle.active;k++){if(!await toQ())break;const B=battle,q=B.queue[B.i];const j=q.opts.findIndex((x,i)=>x.ok&&!(B.removed||[]).includes(i));
          document.querySelectorAll(".pop169e").forEach(x=>x.remove());const c0=(B.cash|0)+(st.cash|0);answer(j);await W(300);
          o.log.push({d:(B.cash|0)+(st.cash|0)-c0,pop:[...document.querySelectorAll(".pop169e")].map(x=>x.textContent),pu:!!v.querySelector(".pu169e")||true});
          if(battle.phase==="timing"){strike(.5);await W(300)}if(battle.phase==="result"){nextQ();await W(400)}}
        try{clearTimers();battle.active=false}catch(_){}toWorld();return JSON.stringify(o)})()`);
      const paid = (b.log || []).filter(x => x.d > 0);
      /* s172t: fx169g restored the s147 fight pay, which is paid once on the result screen (not per answer); so an answer that pays
         nothing must float no «+$», and any answer that does pay floats its real amount */
      check('B1 a right answer in a fight that pays floats «+$N» with the real amount (and one that pays nothing floats no «+$»)', (b.log || []).length >= 1 && paid.every(x => x.pop.includes('+$' + x.d)) && (b.log || []).filter(x => !(x.d > 0)).every(x => !x.pop.some(t => /\+\$/.test(t))), b.log);
      check('B2 no popup ever names XP or FP', (b.log || []).every(x => x.pop.every(t => !/XP|FP/.test(t))), b.log);
      /* E */
      const e = await J(`(async()=>{${HELP}document.querySelectorAll(".cel169e").forEach(x=>x.remove());S.celQ.length=0;S.celOn=false;
        const now=HZjuice169e.esc();S.esc=Object.assign({},now,{n:now.n,sub:now.sub-1,label:"Nivel x"});HZjuice169e.check();await W(450);
        const c=document.querySelector(".cel169e");const o={now:now.label,lv:c?c.innerText.replace(/\\s+/g," "):""};await W(2100);
        HZjuice169e.mark("¿A cómo están?",2);await W(100);const m=document.querySelector(".cel169e");o.mk=m?m.innerText.replace(/\\s+/g," "):"";o.role=m&&m.getAttribute("role");
        const r=m&&m.getBoundingClientRect();o.fit=!!r&&r.top>=0&&r.bottom<=800&&r.left>=0&&r.right<=1280;await W(1600);return JSON.stringify(o)})()`);
      check('E1 a higher Nivel letter raises «Nivel NX» with its level name', e.now && e.lv.includes(e.now.replace(/^Nivel\s*/, 'Nivel ')) && /Primeros pasos|Ya te defiendes|Ya conversas|Hablas con soltura|Como en casa/.test(e.lv), e);
      check('E2 a chunk mark rising shows «✓ Lo entiendes» with the chunk, as a status, on screen', /✓ Lo entiendes/.test(e.mk) && /¿A cómo están\?/.test(e.mk) && e.role === 'status' && e.fit, e);
      check('L9 no page exceptions', !(C.exc || []).length, (C.exc || []).slice(0, 3));
    } finally { await C.close() }
  }
  console.log(`\nfx169e_test: ${ok.length} ok, ${fail.length} fail`);
  process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
