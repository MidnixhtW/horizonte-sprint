/* fx166c_test (s166 Dre round, agent c: the course and progress). Locks in tools/fx166c.js + fx166c_rt.js.
   U  unit: runtime parses, no chance / network, CSS text >= 12 px, no transition:all, refuses a second run, needs fx165b;
      the third situation set is Spanish first with an English line and no banned words.
   F  the daily flow: on a day whose La Campaña step is Repaso, «Siguiente paso» says «Día N: Repaso» and X opens that Repaso;
      the «1 paso» slot names the day's next step (never «Un paso de tu ruta» while the campaign has a pending day).
   S  a 🎯 check / 🔁 Repaso never shows the same situation twice (day 1 greetings: three different moments).
   R  📋 Informe del día with 8 misses fits 800 px at default, ts1 and ts2; at least one miss shows; folded ones say «+N más».
   C  «Para reconocer» with silent cards: the focus starts on «▶ Seguir», not on a card that does nothing on A.
   G  the ☰ «Reto de 30 días» door opens La Campaña.
   Usage: node tools/fx166c_test.js [page.html] [port]   (default port 9733) */
const fs = require('fs'), path = require('path');
const fx = require('./fx166c.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx166c_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 500) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT + fx.SIT3) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/transition:\s*all/.test(fx.CSS + RT));
  check('U3 patch needs fx165b and refuses a second run', (() => { try { fx.patch('<html><head></head><body></body></html>', RT); return false } catch (e) { if (!/after fx165b/.test(e.message)) return false }
    const h = '<html><head></head><body><script id="fx165b_rt"></script>' + fx.EDITS.map(e => e[0]).join('\n') + '</body></html>'; const p = fx.patch(h, RT);
    try { fx.patch(p, RT); return false } catch (e) { return /already/.test(e.message) } })());
  check('U4 every anchor is replaced exactly once (a duplicate anchor throws)', (() => { const h = '<html><head></head><body><script id="fx165b_rt"></script>' + fx.EDITS.map(e => e[0]).join('\n') + fx.EDITS[0][0] + '</body></html>'; try { fx.patch(h, RT); return false } catch (e) { return /more than once/.test(e.message) } })());
  const sit3 = (() => { try { return new Function(fx.SIT3 + ';return SIT3_166c')() } catch (e) { return null } })();
  check('U5 SIT3: every moment is [Spanish, English], no banned Costeño words', !!sit3 && Object.values(sit3).every(a => Array.isArray(a) && a.length === 2 && /[a-záéíóúñ¿¡]/i.test(a[0]) && /^[A-Z]/.test(a[1]) && !/\b(parce|vosotros|vale|zumo)\b|señora Rina|doña Rina|qué más, pues/i.test(a[0])), sit3 && Object.keys(sit3).length);
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const html = fs.readFileSync(file, 'utf8');
    check('U6 the built page carries fx166c once', html.split('<script id="fx166c_rt">').length === 2 && html.split('window.HZnxs166c=').length === 2 && html.split('sit166c(q);return').length === 3);
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9733));
    const J = async js => { const r = await C.ev(js); try { return JSON.parse(r) } catch (e) { return r } };
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ166cok&&window.HZp122_campana_test&&window.HZflow164)';
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      for (let i = 0; i < 10 && await C.ev('mode') !== 'world'; i++) { await C.ev('__press(0,250)'); await sleep(900) }
      check('L1 the opening reaches the barrio', await C.ev('mode') === 'world');
      /* F: day 1 done yesterday, its phrases seen yesterday and queued: today is day 2 and its first step is Repaso */
      const f = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const T=HZp122_campana_test,c=T.S();const y=new Date(Date.parse(today()+"T12:00:00Z")-864e5).toISOString().slice(0,10);
        c.d0=y;c.days[1]={st:{frases:y,escucha:y,oido:y,arbol:y},sown:[],log:[],res:0,done:y,p1:y,p1s:"old"};["p001","p003","p009","p010","p011"].forEach(id=>{c.seen[id]=y;c.queue[id]=y});
        st.flow164=null;save();const t=HZcampana124.today();const lab=HZflow164.label(),it=HZflow164.items().map(x=>x.k+"|"+x.es);
        try{toWorld()}catch(_){}await W(300);HZnext();await W(2500);const CP=T.CP;return JSON.stringify({day:t.day,step:t.step&&t.step.k,lab,it,open:mode==="screen"&&CP.step,scr:CP.scr})})()`);
      check('F1 day 2 with Repaso due: «Siguiente paso» = «Día 2: Repaso»', f.day === 2 && f.step === 'repaso' && /^Día 2: Repaso/.test(f.lab.es), f);
      check('F2 the «1 paso» slot names the day\'s next step, never «Un paso de tu ruta»', f.it.some(x => /^paso\|Día 2: (Frases nuevas|Escucha)/.test(x)) && !f.it.some(x => /Un paso de tu ruta/.test(x)) && f.it.findIndex(x => /^rep\|/.test(x)) < f.it.findIndex(x => /^paso\|/.test(x)), f.it);
      check('F3 X opens what the label says: La Campaña\'s Repaso', f.open === 'repaso', f);
      /* after the Repaso: the label moves to the day's next step */
      const f2 = await J(`(()=>{const T=HZp122_campana_test,c=T.S();c.days[2]=c.days[2]||{st:{},sown:[],log:[],res:0};c.days[2].st.repaso=today();save();try{toWorld()}catch(_){}return JSON.stringify(HZflow164.label())})()`);
      check('F4 Repaso done: «Siguiente paso» = «Día 2: <next step>»', /^Día 2: (Frases nuevas|Escucha)/.test(f2.es), f2);
      /* S: day-1 checks never repeat a situation */
      const s = await J(`(()=>{const T=HZp122_campana_test,bad=[];for(let k=0;k<25;k++){const K=T.buildCheck(1,["p001","p164a","p087","p011","p010","p009"].filter(x=>HZcampana124.met||1).slice(0,3),false);
        const L=K.q.filter(q=>q&&q.sit&&!q.cue).map(q=>q.sit[0]);if(new Set(L).size!==L.length)bad.push(L)}return JSON.stringify({bad:bad.slice(0,2),n:bad.length})})()`);
      check('S1 a check never shows one situation twice (25 shuffles)', s.n === 0, s);
      /* R: the day report with 8 misses */
      for (const cls of ['', 'ts1', 'ts2']) {
        const r = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));document.body.classList.remove("ts1","ts2");${cls ? `document.body.classList.add("${cls}");` : ''}
          const T=HZp122_campana_test,c=T.S(),R=c.days[2]=c.days[2]||{st:{},sown:[],log:[],res:0};
          const L=["Bien, gracias a Dios. ¿Y usted?","Me fue bien, gracias.","Bien. Mucho trabajo, pero bien.","¡Ajá! Todo bien, ¿y ustedes?","Cansado, pero feliz de verla.","Con permiso.","Más despacio, por favor.","¿Me repite, por favor?"];
          R.log=L.map((es,i)=>({ok:false,es,pk:L[(i+1)%L.length],fam:i%2?"¿Cómo te fue en el viaje?":"",who:i%2?"rina":""})).concat([{ok:true,es:"¡Hola!"}]);R.done=today();save();
          try{toWorld()}catch(_){}await W(300);HZcampana124(2);await W(800);T.CP.day=2;T.CP.scr="recap";T.render();await W(1500);
          const m=[...document.querySelectorAll("#view .cpMiss")],vis=m.filter(e=>e.getClientRects().length).length,note=document.querySelector("#view .n166c");
          const out={h:document.scrollingElement.scrollHeight,vis,all:m.length,note:note?note.textContent:""};document.body.classList.remove("ts1","ts2");try{toWorld()}catch(_){}return JSON.stringify(out)})()`);
        check(`R1 ${cls || 'default'}: Informe del día with 8 misses fits 800 px, at least one miss shows, folded ones are counted`, r.h <= 800 && r.vis >= 1 && (r.vis === r.all || new RegExp('\\+' + (r.all - r.vis) + ' más en tu Repaso').test(r.note)), r);
        await sleep(500);
      }
      /* O: 👂 Oído y yo after a miss (the line + why + «Casi») fits, and the heard line shows once */
      const o = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const T=HZp122_campana_test;const out={n:0,over:[],dup:0};
        for(const cls of ["","ts1","ts2"]){document.body.classList.remove("ts1","ts2");if(cls)document.body.classList.add(cls);
          try{toWorld()}catch(_){}await W(300);HZcampana124(2);await W(600);T.openStep(2,"oido");await W(900);
          for(let i=0;i<8;i++){const K=T.CP.chk;if(!K||!K.q[K.i])break;const q=K.q[K.i];T.act("pick",String((q.ans+1)%q.o.length));await W(450);out.n++;
            const h=document.scrollingElement.scrollHeight;if(h>800)out.over.push(cls+":"+K.i+":"+h);
            const L=[...document.querySelectorAll("#view #cpRoot div,#view #cpRoot p")].filter(e=>e.getClientRects().length&&!e.querySelector("div,p")&&/^«.+»$/.test(e.textContent.replace(/🔊/g,"").trim())).map(e=>e.textContent.replace(/🔊/g,"").replace(/\\s+/g," ").trim());
            if(new Set(L).size!==L.length)out.dup++;T.act("next");await W(300)}}
        document.body.classList.remove("ts1","ts2");try{toWorld()}catch(_){}return JSON.stringify(out)})()`);
      check('O1 Oído y yo after a miss fits 800 px at default, ts1 and ts2, and the heard line shows once', o.n >= 6 && !o.over.length && !o.dup, o);
      /* C: «Para reconocer» focus */
      const cf = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const T=HZp122_campana_test;try{toWorld()}catch(_){}await W(300);HZcampana124(1);await W(800);
        T.openStep(1,"escucha");await W(800);const CP=T.CP;if(!CP.hearIds||!CP.hearIds.length)CP.hearIds=["p015"];CP.hearSt=0;CP.i=CP.list.length;T.render();await W(900);
        const a=document.activeElement;return JSON.stringify({cp:a&&a.dataset&&a.dataset.cp,cards:document.querySelectorAll("#view .cpCard").length,silent:[...document.querySelectorAll("#view .cpCard")].filter(b=>!/🔊/.test(b.textContent)).length})})()`);
      check('C1 «Para reconocer»: the focus starts on «▶ Seguir», not on a silent card', cf.cards > 0 && (cf.silent === 0 || cf.cp === 'next'), cf);
      /* G: ☰ Reto de 30 días opens La Campaña */
      const g = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));try{toWorld()}catch(_){}await W(400);HZmenu164.open("hoy");await W(1500);const b=document.getElementById("sprintBtn");if(!b)return JSON.stringify({none:1});
        const lbl=b.textContent.replace(/\\s+/g," ").trim();b.click();await W(1500);const cp=!!document.querySelector("#view #cpRoot");try{toWorld()}catch(_){}await W(400);let r=null;try{r=typeof renderSprint==="function"?(openScreen(renderSprint),await W(1200),!!document.querySelector("#view #cpRoot")):null}catch(e){r=String(e)}
        return JSON.stringify({lbl,cp,via:r})})()`);
      check('G1 the ☰ «Reto de 30 días» door is La Campaña (its day, one 30-day count) and opens it, also through the old renderSprint', !g.none && /^🗺 La Campaña · Día \d+ de 30/.test(g.lbl) && g.cp && g.via === true, g);
      /* K: «¿Cómo te salió en voz alta?» starts on «Más o menos», never on «✅ Lo dije» */
      const k = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const T=HZp122_campana_test;try{toWorld()}catch(_){}await W(300);HZcampana124(2);await W(600);
        T.openStep(8,"arbol");await W(900);const out={seen:0,focus:[]};
        for(let i=0;i<10&&out.seen<2;i++){const v=document.getElementById("view");const rv=v.querySelector('[data-cp="reveal"]');if(rv){rv.click();await W(500)}
          const pk=[...v.querySelectorAll('[data-cp="pick"]')];if(!pk.length){const nx=v.querySelector('[data-cp="next"]');if(nx){nx.click();await W(500);continue}break}
          const t=T.CP.list&&T.CP.list[T.CP.i];const ok=pk.find(b=>t&&t.opts&&t.opts[+b.dataset.v]&&t.opts[+b.dataset.v].ok)||pk[0];ok.click();await W(700);
          const rate=[...v.querySelectorAll('[data-cp="rate"]')];if(rate.length>=3){out.seen++;const a=document.activeElement;out.focus.push(a&&a.dataset?a.dataset.cp+":"+a.dataset.v:"none");rate.find(b=>b.dataset.v==="1").click();await W(500)}
          else{const nx=v.querySelector('[data-cp="next"]');if(nx){nx.click();await W(500)}}}
        try{toWorld()}catch(_){}return JSON.stringify(out)})()`);
      check('K1 the self-rating after «Dilo en voz alta» starts on «Más o menos» (a stray A never rates «Lo dije»)', k.seen >= 1 && k.focus.every(f => f === 'rate:1'), k);
      /* E: Ajustes / Más lines Spanish first; the Más «Reto» row reads La Campaña */
      const e = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const keys=Object.keys(window.HZes166c||{});const out={left:[],es:0,row:""};
        try{toWorld()}catch(_){}await W(400);openScreen(renderMenu);await W(1800);
        for(const p of ["aj","mas"]){HZmenu164.open(p);await W(1500);const pane=document.querySelector("#view #m164 .p164.on");const w=document.createTreeWalker(pane,NodeFilter.SHOW_TEXT);let n;
          while((n=w.nextNode())){const t=n.nodeValue.replace(/\\s+/g," ").trim();const el=n.parentElement;if(el.closest(".en154"))continue;if(keys.includes(t))out.left.push(t.slice(0,40));if(Object.values(HZes166c).includes(t))out.es++}
          if(p==="mas"){const l=[...pane.querySelectorAll("span.lbl")].find(x=>/La Campaña|Reto de 30/.test(x.textContent));out.row=l?(l.textContent+" · "+(l.nextElementSibling||{}).textContent):"none"}}
        try{toWorld()}catch(_){}return JSON.stringify(out)})()`);
      check('E1 Ajustes and Más: the English-only lines now read Spanish first (English as the sub-line)', !e.left.length && e.es >= 8, e);
      check('E2 Más · Resumen: the old «Reto de 30 días · Faltan N días» row reads La Campaña\'s day', e.row === 'none' || (/^La Campaña/.test(e.row) && /(Día \d+ de 30|30 de 30)/.test(e.row) && !/Faltan/.test(e.row)), e.row);
      /* W: the day report's «⭐ N tuyas» never shows more than the FP's guess-corrected owned total */
      const w = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const T=HZp122_campana_test,c=T.S(),R=c.days[2]=c.days[2]||{st:{},sown:[],log:[],res:0};
        ["p001","p003","p009","p010","p011","p012","p013","p014"].forEach(id=>c.own[id]=today());R.rec={met:3,owned:Object.keys(c.own).length,xp:0,coins:0,sown:2,first:false};R.log=[];R.done=today();save();
        const s=HZparche122.state();let fp=0;for(const k in s.pl)fp+=Math.max(0,+s.pl[k].own||0);fp=Math.floor(fp);
        try{toWorld()}catch(_){}await W(300);HZcampana124(2);await W(600);T.CP.day=2;T.CP.scr="recap";T.render();await W(900);
        const m=(document.getElementById("view").textContent.match(/(\\d+)\\s*tuyas/)||[])[1];try{toWorld()}catch(_){}return JSON.stringify({raw:R.rec.owned,fp,shown:m==null?null:+m})})()`);
      check('W1 «⭐ N tuyas» on the day report ≤ the FP\'s owned total (one honest owned number)', w.shown != null && w.shown <= Math.max(w.fp, 0) && w.raw > w.fp, w);
      check('L99 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
    } catch (e) { check('live run', false, String(e && e.stack || e)) } finally { C.close() }
  }
  console.log(fail.length ? 'FX166C FAILED: ' + fail.length : 'FX166C OK: ' + ok.length + ' checks');
  process.exit(fail.length ? 1 : 0);
})();
