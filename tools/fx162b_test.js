/* fx162b_test (s148 engagement audit, package B «Ritmo de la Campaña»). The package changes two early build steps, tools/p122_campana.js
   (🌀 Giro de la semana, «Mañana: …» teaser, Misión real) and tools/fx118_rt.js (El Director: «La última vez…» card, 🖼 Álbum rows).
   Unit: both sources parse, no chance, no loss words or banned forms in the new text, then the 30-day walk (tools/p122_campana_test.js).
   Live (optional): node tools/fx162b_test.js <page.html> [port]  on a build that contains the new sources (a full rebuild, or a copy of
   cur/emp.html with the two injected scripts swapped). Headless Edge, fake Xbox pad, fresh throwaway profile; never the real save.
   SHOTS=<dir> saves screenshots. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const CP = fs.readFileSync(path.join(__dirname, 'p122_campana.js'), 'utf8'), DR = fs.readFileSync(path.join(__dirname, 'fx118_rt.js'), 'utf8');
const BAD = /(?<![\wáéíóúñ])(parce|vosotros|zumo)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina|perdiste|pierdes|olvidaste|🎙/i;
(async () => {
  check('U1 both sources parse, no Math.random', (() => { try { new Function(CP); new Function(DR); return !/Math\.random/.test(CP + DR) } catch (e) { return false } })());
  const g0 = CP.indexOf('---------- s162 🌀 Giro'), gNew = CP.slice(g0, CP.indexOf('/* ---------- steps ---------- */', g0)) + CP.slice(CP.indexOf('const MIS162='), CP.indexOf('function setMision'));
  const r0 = DR.indexOf('---------- s162 «La última vez…»'), rNew = DR.slice(r0, DR.indexOf('/* ---------- the loop ---------- */', r0));
  check('U2 new text clean (no loss words, banned forms, señora Rina, 🎙)', g0 > 0 && r0 > 0 && !BAD.test(gNew) && !BAD.test(rNew));
  check('U3 new CSS keeps text >= 12 px', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(gNew + rNew + (CP.match(/\.cp124 \.cpTease[^`]*/) || [''])[0]));
  try { const o = execFileSync(process.execPath, [path.join(__dirname, 'p122_campana_test.js')], { encoding: 'utf8' }); check('U4 p122_campana_test walks all 30 days', /p122_campana ok: 30 days walked/.test(o), o.trim().split('\n').pop().slice(0, 160)) } catch (e) { check('U4 p122_campana_test walks all 30 days', false, String(e.stdout || e.message).slice(-300)) }
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9552));
    const SH = process.env.SHOTS; let shot = 0;
    const snap = async n => { if (!SH) return; const r = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SH, String(++shot).padStart(2, '0') + '_' + n + '.png'), Buffer.from(r.result.data, 'base64')) };
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZcampana124&&window.HZret162)';
    const hold = async (i, w) => { await C.ev('__press(' + i + ',250)'); await sleep(w || 700) };
    const padUntil = async (i, cond) => { for (let k = 0; k < 3; k++) { await hold(i, 1100); if (await C.ev(cond)) return true } return false };
    const FITS = `(()=>{const de=document.scrollingElement;const off=[...document.querySelectorAll('#view button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;const small=[...document.querySelectorAll('#view *')].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&e.getClientRects().length&&parseFloat(getComputedStyle(e).fontSize)<12&&parseFloat(getComputedStyle(e).fontSize)>0).length;const low=de.scrollHeight>800?[...document.querySelectorAll('#view *')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().bottom>790).slice(-4).map(e=>(e.id||e.className||e.tagName).toString().slice(0,20)+':'+Math.round(e.getBoundingClientRect().top)+'-'+Math.round(e.getBoundingClientRect().bottom)):undefined;return {h:de.scrollHeight,w:de.scrollWidth,off,small,low}})()`;
    const fitOK = f => f && f.h <= 800 && f.w <= 1280 && !f.off && !f.small;
    const ts = c => C.ev(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`);
    const allFit = async (name, shotName) => { for (const c of ['', 'ts1', 'ts2']) { await ts(c); await sleep(450); const f = await C.ev(FITS); check(`${name} fits (${c || 'default'})`, fitOK(f), f); if (shotName) await snap(shotName + (c || 'ts0')) } await ts('') };
    const txt = () => C.ev('document.getElementById("view").innerText.replace(/\\s+/g," ")');
    const all = () => C.ev('document.getElementById("view").textContent.replace(/\\s+/g," ")');
    const toBarrio = async () => { for (let i = 0; i < 10 && await C.ev('mode!=="world"&&!document.getElementById("ret162")'); i++) await hold(0, 900) };   /* never press A on the return card */
    /* a campaign that is on day n: days 1..n-1 done, the course started n-1 days ago, a few phrases met on earlier days */
    const setDay = n => C.ev(`(()=>{const T=HZp122_campana_test,c=T.S(),t=today(),d=k=>new Date(Date.parse(t+"T12:00:00")-k*864e5).toISOString().slice(0,10);
      c.d0=d(${n}-1);for(let k=1;k<${n};k++){c.days[k]={st:{},sown:[],log:[],res:0,done:d(${n}-k)};if(k===1){c.days[1].p1=d(${n}-1);c.days[1].p1s="old"}}
      for(let k=1;k<${n};k++)T.NP(k).forEach(id=>{if(!c.seen[id])c.seen[id]=d(${n}-k)});save();return T.curDay()})()`);
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500); await toBarrio();
      check('L1 the opening reaches the barrio', await C.ev('mode') === 'world');
      /* ---------- B2 «La última vez…» ---------- */
      check('L2 fresh save: no return card', await C.ev('!document.getElementById("ret162")&&HZret162().last===null'), await C.ev('HZret162()'));
      await setDay(9);
      await C.ev(`(()=>{const d=k=>new Date(Date.parse(today()+"T12:00:00")-k*864e5).toISOString().slice(0,10);st.ai118.lastSeen=d(8);delete st.ai118.ret162;st.ai118.brief=d(8);save()})()`);
      await C.load(file, {}, { ready: READY, keep: true }); await sleep(1500); await toBarrio();
      let seen = false; for (let i = 0; i < 12 && !seen; i++) { await sleep(700); seen = await C.ev('!!document.getElementById("ret162")') }
      /* s168 (class A): from 3 days away fx167e's welcome-back (Emily's warm line + «¿Te acuerdas?») replaces this card by design
         (one welcome, not two). L3 asserts that welcome; the card itself is checked on a 2-day gap below. */
      const wb = await C.ev('JSON.stringify({wb:window.HZwb167e&&HZwb167e.state(),pend:!!(window.HZwb167e&&HZwb167e.pending()),stood:st.ai118.ret162===today()})');
      const wbo = JSON.parse(wb || '{}');
      check('L3 8 days away: the welcome-back greets you (fx167e, «¿Te acuerdas?» armed), and «La última vez…» stands down', !seen && wbo.wb && wbo.wb.gap === 8 && wbo.pend && wbo.stood, wb);
      /* s168: a 2-day gap still gets «La última vez…» */
      await C.ev(`(()=>{const d=k=>new Date(Date.parse(today()+"T12:00:00")-k*864e5).toISOString().slice(0,10);st.ai118.lastSeen=d(2);delete st.ai118.ret162;delete st.wb167e;st.ai118.brief=d(2);save()})()`);
      await C.load(file, {}, { ready: READY, keep: true }); await sleep(1500); await toBarrio();
      seen = false; for (let i = 0; i < 12 && !seen; i++) { await sleep(700); seen = await C.ev('!!document.getElementById("ret162")') }
      check('L3b 2 days away: «La última vez…» shows once in the barrio', seen, await C.ev('HZret162()'));
      if (seen) {
        const t = await txt();
        /* s174: un174b draws «(X)» as a keycap (brackets kept in hidden .kp174b spans), so innerText reads «Vamos X»; textContent keeps «Vamos (X)» and the keycap must be there */
        const tc4 = await all(), kc4 = await C.ev('[...document.querySelectorAll("#retgo162 kbd.key174b")].map(k=>k.textContent).join("")');
        check('L4 card: 3 phrases, today\'s step, Vamos (X), no loss words', (t.match(/«[^»]+»/g) || []).length >= 3 && /te toca/.test(t) && /Vamos \(X\)/.test(tc4) && kc4 === 'X' && !/perd|olvid/i.test(t), { t: t.slice(0, 220), kc4 });
        check('L5 the card starts on «Vamos (X)»', await C.ev('document.activeElement&&document.activeElement.id') === 'retgo162');
        await allFit('L6 return card', 'ret');
        check('L7 B closes it', await padUntil(1, '!document.getElementById("ret162")&&mode==="world"'));
        await sleep(3000);
        check('L8 no Emily brief right after it (the card was today\'s brief)', !(await C.ev('/empiezas (por:|con )/.test(document.body.innerText)')));   /* s167: fx167d's brief says «empiezas con» (advisor) */
      }
      await C.load(file, {}, { ready: READY, keep: true }); await sleep(1500); await toBarrio(); await sleep(5000);
      check('L9 same day again: no card', !(await C.ev('!!document.getElementById("ret162")')), await C.ev('HZret162()'));
      await C.ev(`(()=>{const d=k=>new Date(Date.parse(today()+"T12:00:00")-k*864e5).toISOString().slice(0,10);st.ai118.lastSeen=d(1);delete st.ai118.ret162;save()})()`);
      await C.load(file, {}, { ready: READY, keep: true }); await sleep(1500); await toBarrio(); await sleep(5000);
      check('L10 a 1-day gap: no card', !(await C.ev('!!document.getElementById("ret162")')), await C.ev('HZret162()'));
      /* X on the card walks to today's step */
      /* s168: 2 days away (from 3 days on, fx167e's welcome-back takes this place) */
      await C.ev(`(()=>{const d=k=>new Date(Date.parse(today()+"T12:00:00")-k*864e5).toISOString().slice(0,10);st.ai118.lastSeen=d(2);delete st.ai118.ret162;delete st.wb167e;save()})()`);
      await C.load(file, {}, { ready: READY, keep: true }); await sleep(1500); await toBarrio();
      seen = false; for (let i = 0; i < 12 && !seen; i++) { await sleep(700); seen = await C.ev('!!document.getElementById("ret162")') }
      check('L11 2 days away: the card shows', seen);
      if (seen) check('L12 pad X on the card goes to today\'s step (route set, or the step opens where it has no place)', await padUntil(2, '!document.getElementById("ret162")&&((mode==="world"&&!!(st.nav&&st.nav.cp124))||(mode==="screen"&&!!document.querySelector("#view #cpRoot")))'), await C.ev('[mode,JSON.stringify(st.nav||null)]'));
      /* ---------- B1 🌀 Giro ---------- */
      await C.ev('clearNav&&clearNav();toWorld()'); await sleep(500);
      for (const [n, k, nm] of [[9, 'gbarrio', 'De vuelta en el barrio'], [16, 'gmesa', 'La mesa llena'], [23, 'gensayo', 'Ensayo para Italia']]) {
        await setDay(n); await C.ev(`HZcampana124(${n})`); await sleep(900);
        const h = await all(); check(`L13.${n} day ${n} lists «🌀 ${nm}» after the Árbol`, h.indexOf(nm) > h.indexOf('Árbol') && h.indexOf('Árbol') > 0, h.slice(0, 200));
        if (n === 9) await allFit('L14 day 9 home', 'home9');
        await C.ev(`HZp122_campana_test.openStep(${n},"${k}")`); await sleep(900);
        await allFit(`L15.${n} giro intro`, 'gintro' + n);
        check(`L16.${n} intro starts on «¡Vamos!»; A starts the round`, await padUntil(0, 'HZp122_campana_test.CP.ph==="turn"'), await C.ev('HZp122_campana_test.CP.ph'));
        await sleep(600); await allFit(`L17.${n} giro turn`, 'gturn' + n);
        const T = 'HZp122_campana_test.CP';
        if (n === 16) {   /* lose the table on purpose: three misses */
          for (let g = 0; g < 12 && await C.ev(T + '.ph') === 'turn'; g++) { if (await C.ev(T + '.got==null')) await C.ev(`(()=>{const t=${T}.turns[${T}.i],r=t.opts.findIndex(o=>o.ok);document.querySelectorAll("#view .opt")[(r+1)%3].click()})()`); else await C.ev('document.querySelector("#view [data-cp=next]").click()'); await sleep(350) }
          const e = await txt(); check('L18 three misses: «Esta vez ganó la mesa» + «Otra ronda», no coins', /Esta vez ganó la mesa/.test(e) && /Otra ronda/.test(e) && await C.ev('!HZp122_campana_test.DR(16).g162w'), e.slice(0, 200));
          await allFit('L19 table lost', 'glost');
          await C.ev('document.querySelector("#view [data-cp=gagain]").click()'); await sleep(600);
        }
        const c0 = await C.ev('st.cash');
        for (let g = 0; g < 14 && await C.ev(T + '.ph') === 'turn'; g++) { if (await C.ev(T + '.got==null')) await C.ev(`(()=>{const t=${T}.turns[${T}.i],r=t.opts.findIndex(o=>o.ok);document.querySelectorAll("#view .opt")[r].click()})()`); else await C.ev('document.querySelector("#view [data-cp=next]").click()'); await sleep(350) }
        const e = await txt(); check(`L20.${n} end card`, await C.ev(T + '.ph') === 'gend' && /Seguir/.test(e), e.slice(0, 160));
        /* s174: un174b draws 🪙 as a pixel coin icon (glyph kept in a hidden .kp174b span): read it from textContent and check the icon */
        if (n === 16) check('L21 table won: 🏆 and +15 coins once', /Ganaste la mesa/.test(e) && /🪙\uFE0F?\s*\+15/u.test(await all()) && (await C.ev('!!document.querySelector("#view .ico174b[data-i=coin]")||/🪙\\s*\\+15/u.test(document.getElementById("view").innerText)')) && await C.ev('HZp122_campana_test.CP.g.coins===15&&!!HZp122_campana_test.DR(16).g162w'), [c0, await C.ev('st.cash')]);
        await allFit(`L22.${n} giro end`, 'gend' + n);
        await C.ev('document.querySelector("#view [data-cp=gdone]").click()'); await sleep(600);
        check(`L23.${n} the giro step is done`, await C.ev(`!!HZp122_campana_test.DR(${n}).st.${k}`));
      }
      /* ---------- B3 «Mañana: …» on the recap ---------- */
      for (const n of [7, 14, 27, 30]) {
        await setDay(n); await C.ev(`(()=>{const T=HZp122_campana_test,R=T.DR(${n});R.done=today();R.rec=null;T.CP.day=${n};T.CP.scr="recap";HZcampana124.open(${n});T.CP.scr="recap";T.render()})()`); await sleep(700);
        const h = await txt();
        if (n < 30) check(`L24.${n} recap: «Mañana: Día ${n + 1}» before the reward`, new RegExp('Mañana: Día ' + (n + 1)).test(h) && h.indexOf('Mañana') < h.indexOf('sembradas'), h.slice(0, 260));
        else check('L24.30 day 30: what comes after', /barrio sigue, sin reloj/i.test(h));
        await allFit(`L25.${n} recap with teaser`, 'recap' + n);
      }
      /* ---------- B4 Misión real ---------- */
      await setDay(14); await C.ev('HZcampana124(14)'); await sleep(700);
      const hm = await all(); check('L26 day 14: Misión real listed before the Tarjeta', hm.indexOf('Misión real') > 0 && hm.indexOf('Misión real') < hm.indexOf('Tarjeta de Emily'));
      await C.ev('HZp122_campana_test.openStep(14,"mision")'); await sleep(700);
      check('L27 mission screen: Spanish first, starts on «Todavía no»', /Ten una charla de 3 minutos/.test(await all()) && await C.ev('document.activeElement&&document.activeElement.dataset.v') === 'not');
      await allFit('L28 mission screen', 'mision');
      const x0 = await C.ev('st.xp');
      const f29 = await C.ev('(a=>a?(a.dataset.v||a.id||a.textContent.slice(0,20)):"none")(document.activeElement)');
      /* under load the step → home switch can take longer than one press window; a second A then reopens the mission from home.
         Press A only while the ring is still on «Todavía no», and give each press time to land */
      let h29 = false;
      for (let k = 0; k < 3 && !h29; k++) { if (await C.ev('(a=>!!a&&a.dataset.v==="not")(document.activeElement)')) await hold(0, 600);
        for (let w = 0; w < 8 && !(h29 = await C.ev('HZp122_campana_test.CP.scr==="home"')); w++) await sleep(300) }
      check('L29 A on «Todavía no»: back home, nothing earned, no photo', h29 && await C.ev('st.xp') === x0 && await C.ev('HZcampana124.album().length') === 0, { f29, h29, scr: await C.ev('HZp122_campana_test.CP.scr'), xp: [x0, await C.ev('st.xp')], alb: await C.ev('HZcampana124.album().length'), v: await C.ev('document.getElementById("view").innerText.replace(/\\s+/g," ").slice(0,120)') });
      await C.ev('HZp122_campana_test.openStep(14,"mision")'); await sleep(600); await C.ev('document.querySelector("#view [data-v=done]").click()'); await sleep(600);
      for (let g = 0; g < 4 && await C.ev('!!HZp122_campana_test.CP.mq'); g++) { await C.ev('document.querySelector("#view .opt").click()'); await sleep(400) }
      check('L30 «Lo hice»: a 🖼 photo in the Álbum', await C.ev('HZcampana124.album().length') === 1);
      await C.ev('toWorld();HZdir118()'); await sleep(900);
      check('L31 El Director\'s Álbum shows the photo', /🖼 Misión real · semana 2/.test(await txt()));
      await C.ev('toWorld()');
      check('L32 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
    } catch (e) { check('live run', false, e.message) }
    C.close();
  }
  console.log(`\nfx162b_test: ${ok.length} ok, ${fail.length} fail`); setTimeout(() => process.exit(fail.length ? 1 : 0), 1500);
})();
