/* fx165a_test (s165 integration: layout, fit and battle).
   U  unit: runtime parses, no chance / network, CSS text >= 12 px, no transition:all, refuses a second run, needs fx164e1.
   M  ☰ Ajustes: the pane pager stays up (no flicker for 2 s), the page fits, #view.__hz157r is the pane's pager, Recuperar is on top.
   B  battle at ts1 / ts2 with the 💭 voice bubble AND a long foe hint: no scroll, the two boxes do not overlap, nothing past 800 px.
   F  Parche hub and drill end at ts2 fit 800 px.
   Usage: node tools/fx165a_test.js [page.html] [port]   (default port 9671) */
const fs = require('fs'), path = require('path');
const fx = require('./fx165a.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx165a_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/transition:\s*all/.test(fx.CSS + RT));
  check('U3 patch refuses a second run and needs fx164e1', (() => { const h = '<html><head></head><body><style id="fx164e1"></style></body></html>'; const p = fx.patch(h, RT); try { fx.patch(p, RT); return false } catch (e) { if (!/already/.test(e.message)) return false } try { fx.patch('<html><body></body></html>', RT); return false } catch (e) { return /after fx164e1/.test(e.message) } })());
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9671));
    const J = async js => { const r = await C.ev(js); try { return JSON.parse(r) } catch (e) { return r } };
    const K = 'horizonteSprint1';
    const mk = xp => JSON.stringify({ xp, stars: {}, seen: { a: { r: 1, w: 0 } }, savedAt: 1, intro: true, ftue: { done: true } });
    try {
      await C.load(file, { [K]: mk(100), [K + '.bak']: mk(9000), [K + '.bakday']: '2026-01-01' }, { ready: '!!(window.HZ165aok&&window.HZmenu164&&document.getElementById("view")&&typeof toWorld==="function")' }); await sleep(2000);
      for (let k = 0; k < 8 && await C.ev('typeof dlgOpen!=="undefined"&&!!dlgOpen'); k++) { await C.ev('__press(0,250)'); await sleep(500) }
      await C.ev('toWorld()'); await sleep(500);
      /* M */
      const m = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));HZmenu164.open("aj");await W(1500);const v=document.getElementById("view");const log=[];
        for(let i=0;i<20;i++){const p=v.querySelector("#m164>.p164.on"),b=p&&p.querySelector(":scope>.b164");log.push((b&&b.__hz157?b.__hz157.pages:0)+":"+document.scrollingElement.scrollHeight+":"+(v.__hz157r===b?1:0));await W(100)}
        const h=v.__hz157r&&v.__hz157r.__hz157,bt=document.getElementById("v150ask");let top=false;if(h&&bt){const p=h.pageOf(bt);if(p>=0)h.go(p);await W(400);const r=bt.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+Math.min(r.height/2,20));top=!!t&&(t===bt||bt.contains(t))}
        return JSON.stringify({log:[...new Set(log)],top,pane:HZmenu164.current()})})()`);
      check('M1 Ajustes: the pane pager stays up for 2 s (one state), the page fits, #view.__hz157r is that pager', m.pane === 'aj' && m.log.length === 1 && /^\d+:800:1$/.test(m.log[0]) && +m.log[0].split(':')[0] > 1, m);
      check('M2 Recuperar is on top on its page (a pad target)', m.top, m);
      await C.ev('toWorld()'); await sleep(600);
      /* B */
      for (const c of ['ts1', 'ts2']) {
        const b = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));document.body.classList.remove("ts1","ts2");document.body.classList.add("${c}");st.hp=maxHP();
          startBattle({mode:"wild",title:"El potrero",items:ITEMS.filter(x=>x.ch===1&&!x.recall).slice(0,8),requeue:true,atk:4});await W(1300);
          for(let i=0;i<6&&battle.active;i++){if(battle.phase==="q"&&!(battle.A98&&battle.A98.pick==null))break;if(battle.A98&&battle.A98.pick==null){answer(battle.A98.o.findIndex(o=>o.ok));await W(300)}const g=document.getElementById("a98go");if(g){g.click();await W(300)}if(battle.phase==="timing"){strike(.5);await W(250)}if(battle.phase==="result"){nextQ();await W(300)}}
          const o={};const B=battle.s132,V=HZspice132.voice;if(B){HZspice132.state().voices=true;B.mute=false;B.voice={id:V.LINES[0].id,qi:battle.i}}
          battle.twist=battle.twist||{};battle.twist.d=["La Excusa siempre tiene una razón larga: pregunta, responde, vuelve a preguntar y no te deja ir hasta que contestes bien.","Excusa always has a long reason: it asks, answers, asks again and won't let you go until you get it right."];
          const n0=document.querySelector("#view .twist-note");if(n0)n0.remove();renderBattle();await W(600);
          const t=document.querySelector("#view .twist-note"),s=document.querySelector("#view .s132v");const R=e=>{if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)};
          o.t=R(t);o.s=R(s);o.h=document.scrollingElement.scrollHeight;o.over=!!(o.t&&o.s&&o.t[0]<o.s[2]&&o.s[0]<o.t[2]&&o.t[1]<o.s[3]&&o.s[1]<o.t[3]);
          try{clearTimers();battle.active=false;toWorld()}catch(_){}document.body.classList.remove("ts1","ts2");return JSON.stringify(o)})()`);
        check(`B1 ${c}: battle with the voice bubble and a long foe hint fits, boxes apart, both inside 800 px`, b.t && b.s && b.h <= 800 && !b.over && b.t[3] <= 800 && b.s[3] <= 800, b);
        await sleep(700);
      }
      /* F */
      const low = `(()=>({h:document.scrollingElement.scrollHeight}))()`;
      await C.ev('document.body.classList.add("ts2");toWorld();HZparcheHub()'); await sleep(2400);
      const hub = await J(`JSON.stringify(${low})`);
      check('F1 ts2: Parche hub fits 800 px', hub.h <= 800, hub);
      await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));drl=null;toWorld();await W(400);startDrill("lo",ITEMS.slice(0,1));await W(1500);const b=document.getElementById('drRev');b.disabled=false;b.click();await W(1000);const e=drl.q[drl.i];const k=e.qq.opts.findIndex(o=>o.ok);document.querySelector('[data-pk="'+k+'"]').click();await W(1000);document.getElementById('drN').click();await W(2000);return 1})()`);
      const dr = await J(`JSON.stringify(${low})`);
      check('F2 ts2: drill end fits 800 px', dr.h <= 800 && await C.ev('!!document.getElementById("drAgain")'), dr);
      await C.ev('document.body.classList.remove("ts2")');
      /* G: the fight report folds extra misses instead of scrolling (many misses, ts2) */
      const g = await J(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));toWorld();await w(700);st.hp=maxHP();wildEncounter();await w(1800);
        for(let k=0;k<60&&battle&&battle.active;k++){if(battle.phase==="result"){nextQ();await w(400);continue}
          const a98=[...document.querySelectorAll("#view button.a98o")];if(a98.length){(a98.find(b=>b.classList.contains("good"))||a98[0]).click();await w(400);const s=[...document.querySelectorAll("#view button")].find(b=>/^Seguir/.test(b.textContent));s&&s.click();await w(400);continue}
          if(battle.phase==="q"){const q=battle.queue[battle.i];answer(q.opts.findIndex(o=>battle.i%2===0?!o.ok:o.ok));await w(350);continue}
          if(battle.phase==="timing"){battle._hit&&battle._hit();await w(300);continue}await w(300)}
        await w(1500);const a=document.getElementById("aar47");if(!a)return JSON.stringify({none:1,ph:battle&&battle.phase});
        const box=[...a.children].find(x=>x.classList.contains("stack")&&[...x.children].some(c=>c.tagName==="DIV"&&c.classList.contains("stack")));if(!box)return JSON.stringify({nobox:1});
        const e0=[...box.children].find(c=>c.tagName==="DIV"&&c.classList.contains("stack"));for(let i=0;i<5;i++)box.appendChild(e0.cloneNode(true));
        document.body.classList.add("ts2");await w(1200);const n=a.querySelector(".n165a");
        const o={h:document.scrollingElement.scrollHeight,note:n&&n.innerText,shown:[...box.children].filter(c=>c.classList.contains("stack")&&c.getClientRects().length).length};
        document.body.classList.remove("ts2");await w(800);o.h0=document.scrollingElement.scrollHeight;o.shown0=[...box.children].filter(c=>c.classList.contains("stack")&&c.getClientRects().length).length;try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
      check('G1 fight report with many misses at ts2: no scroll, at least one miss shows (extra ones capped or folded into «+N más en tu Repaso»)', g.h <= 800 && g.shown >= 1 && (!g.note || /^\+\d+ más en tu Repaso/.test(g.note)), g);
      check('G2 back at default size: re-measured, as many or more misses show, still no scroll', g.h0 <= 800 && g.shown0 >= g.shown, g);
      check('X1 no page exceptions', !(C.exc || []).length, (C.exc || []).slice(0, 3));
    } finally { await C.close() }
  }
  console.log(`\nfx165a_test: ${ok.length} ok, ${fail.length} fail`);
  process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
