/* fx169g_test (s169 package g: the old shop). Locks in tools/fx169g.js as it shows in a built page.
   U  unit: needs fx164a / fx164f, applies once, refuses a second run, a duplicate anchor throws; the CSS uses the shared tokens only
      (a hex colour may appear only as a var() fallback), no transition:all, no text under 12 px.
   P  page text: the cut values are gone (pay / 10, luck prizes 2 / 30, 2 / 4 / 10, [0, 2], the sidegrade line, shop164f's delete).
   L  live (headless Edge, fresh profile):
      G  every gear item has its s147 price and stats (Pito and Brújula keep fx163a's honest effects); every gear line has Spanish
      E  pay: gainCash(100) outside a fight pays 100; a fight payout is not halved; HZpay164f(100) = 100
      X  the s147 supply lists: 10 BXSUP chance entries and 5 San Andresito crates at their s147 prices
      B  buying in «Equipo y estilo» charges the s147 price (Red Pen $120)
      V  the shop screens (picker, Seño Nelly, Equipo, Mascotas) fit 1280x800 at default / ts1 / ts2, slate cards (no wood gradient,
         no stacked 3px frames), the focused card shows the token ring, the D-pad moves focus inside a stall and B goes back
   Usage: node tools/fx169g_test.js [page.html] [port]   (default port 9831; agent g uses 9831-9839) */
const fs = require('fs'), path = require('path');
const fx = require('./fx169g.js');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 700) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
/* s147 gear (out/ship_s147.html, fresh profile): [price, fx]. whistle / compass: fx163a's real effects replace the dead timers. */
const G147 = {"pen":[120,{"atk":0.15}],"binder":[300,{"atk":0.3}],"laser":[600,{"atk":0.4,"crit":0.02}],"belt":[100,{"def":1,"res":0.06}],"vest":[320,{"def":3,"res":0.1}],"mopp":[650,{"def":5,"res":0.16}],"quantum":[980,{"xp":0.5,"cash":0.5}],"exo":[1300,{"def":7,"atk":0.1}],"stim":[850,{"crit":0.3}],"coin":[220,{"cash":0.25}],"star":[260,{"xp":0.2}],"whistle":[300,{}],"wrench":[200,{"atk":0.2,"crit":0.01}],"clip":[420,{"atk":0.3,"def":1,"res":0.05}],"goldafh":[1200,{"atk":0.55,"crit":0.03}],"apecs":[220,{"def":2,"xp":0.05,"res":0.08}],"plate":[900,{"def":7,"res":0.22}],"tags":[280,{"crit":0.025}],"patch":[240,{"cap":0.15}],"shades":[500,{"xp":0.12,"cash":0.12}],"saber":[900,{"atk":0.45,"crit":0.02}],"shield":[1100,{"def":6,"block":1}],"cmsaf":[1400,{"xp":0.2,"cash":0.2}],"stapler":[150,{"atk":0.18}],"multitool":[260,{"atk":0.22,"crit":0.01}],"lmr":[340,{"atk":0.25,"time":2}],"wands":[380,{"atk":0.28,"crit":0.015}],"crashbar":[480,{"atk":0.35}],"baton":[550,{"atk":0.35,"def":1}],"stylus":[650,{"atk":0.38,"xp":0.05}],"plasma":[700,{"atk":0.42,"crit":0.01}],"excalibur":[1500,{"atk":0.6,"crit":0.03}],"railgun":[2000,{"atk":0.75,"crit":0.02}],"kneepads":[90,{"def":1}],"eyepro":[120,{"def":1,"crit":0.005}],"pcu":[150,{"def":1,"xp":0.03}],"goretex":[280,{"def":2,"cash":0.03}],"lpu":[340,{"def":2,"time":2}],"ghillwrap":[420,{"def":2,"cap":0.1}],"iotv":[750,{"def":5,"xp":0.03}],"bombarmor":[1100,{"def":8}],"aegis":[1800,{"def":9,"block":1}],"rabbitfoot":[200,{"crit":0.015,"find":1}],"compass":[240,{}],"creedcard":[260,{"xp":0.1,"def":1}],"guidonpin":[300,{"atk":0.08,"xp":0.05}],"oldtags":[320,{"xp":0.12}],"gremwhistle":[350,{"cap":0.2}],"bronzestar":[380,{"cash":0.18}],"hourglass":[500,{"time":5}],"coinset":[600,{"cash":0.2,"xp":0.1}],"chiefstar":[1600,{"xp":0.25,"cash":0.25,"crit":0.02}]};
const BX147 = {"scratchs":75,"scratchg":200,"lotto":50,"cratep":1600,"crated":2600,"zscrBronze":15,"zscrPlatinum":500,"zscrDiamond":1200,"zlottomega":200,"zlotto10":450};
const BM147 = [["dcrateb",98],["dcrates",273],["dcrateg",585],["dcratep",1040],["dcrated",1690]];
(async () => {
  /* ---------- U ---------- */
  const mk = extra => '<html><head></head><body><script id="fx164a_rt"></script><script id="fx164f_rt"></script>' + fx.EDITS.map(e => e[0]).join('\n') + (extra || '') + '</body></html>';
  check('U1 patch needs fx164a / fx164f, applies once, refuses a second run, a duplicate anchor throws', (() => {
    try { fx.patch('<html><head></head><body></body></html>'); return false } catch (e) { if (!/after fx164a/.test(e.message)) return false }
    const p = fx.patch(mk()); if (fx.EDITS.some(([a]) => p.includes(a))) return false; if (!p.includes(fx.MARK) || !p.includes('<style id="fx169g">')) return false;
    try { fx.patch(p); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { fx.patch(mk(fx.EDITS[3][0])); return false } catch (e) { return /matched 2x/.test(e.message) } })());
  const css = fx.CSS.replace(/var\(--[\w-]+,(?:[^()]|\([^()]*\))*\)/g, 'var()');
  check('U2 CSS: colours only through the shared tokens (hex only as a var() fallback), no transition:all, no font under 12 px',
    !/#[0-9a-f]{3,8}\b/i.test(css.replace(/#(z|y)169g/g, '').replace(/#(s132shRoot|s153Root|s132shToStalls|s153Mand|view)\b/g, '')) && !/transition:\s*all/.test(fx.CSS) && !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS),
    (css.match(/#[0-9a-f]{3,8}\b/gi) || []).filter(x => !/^#(z|y)169g$/.test(x)).slice(0, 5));
  check('U3 no chance, no network in the step', !/Math\.random|\bfetch\s*\(|XMLHttpRequest/.test(fs.readFileSync(path.join(__dirname, 'fx169g.js'), 'utf8')));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const html = fs.readFileSync(file, 'utf8');
    const n = t => html.split(t).length - 1;
    /* ---------- P ---------- */
    check('P1 the built page carries fx169g once', n(fx.MARK) === 1 && n('<style id="fx169g">') === 1);
    check('P2 the s148 cuts are gone', !fx.EDITS.some(([a]) => html.includes(a)), fx.EDITS.filter(([a]) => html.includes(a)).map(x => x[0].slice(0, 60)));
    /* zz180scrub strips JS comments from the shipped page, so compare the replacement the way the scrub leaves it; a replacement
       that is only a comment (edit 0 deletes code) scrubs to '' and is covered by P2 (its anchor is gone) */
    const { stripJS } = require('./zz180scrub.js');
    const miss169 = fx.EDITS.map(([, b]) => b).filter(b => { if (html.includes(b)) return false; const t = stripJS(b).trim(); return !!t && !html.includes(t) });
    check('P3 the s147 values are in', !miss169.length, miss169.map(b => b.slice(0, 60)));
    const { launch } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9831));
    const J = async js => { const r = await C.ev(js, 300000); try { return JSON.parse(r) } catch (e) { return r } };
    try {
      await C.load(file, {});
      await C.sleep(6000);
      /* ---------- G ---------- */
      const g = await J(`JSON.stringify(Object.fromEntries(Object.entries(GEAR).map(([k,v])=>[k,[v.price,v.fx||{},v.d,(window.HZgd164a&&HZgd164a(v.d))||(typeof gearD159c==="function"?gearD159c(v.d):null)]])))`);
      const bad = Object.entries(G147).filter(([k, [p, f]]) => !g[k] || g[k][0] !== p || JSON.stringify(Object.fromEntries(Object.entries(g[k][1]).filter(([, v]) => v))) !== JSON.stringify(f)).map(([k]) => k + ' ' + JSON.stringify(g[k] && g[k].slice(0, 2)));
      check('G1 every gear item has its s147 price and stats', !bad.length && Object.keys(G147).every(k => g[k]), bad.slice(0, 6));
      const noEs = Object.entries(g).filter(([k, x]) => G147[k] && !x[3]).map(([k]) => k);
      check('G2 every gear line has its Spanish line, rebuilt from the real numbers (Red Pen: +15 % de daño)', !noEs.length && /15% de daño/.test(g.pen[3] || ''), { noEs: noEs.slice(0, 6), pen: g.pen });
      /* ---------- E ---------- */
      const e = await J(`JSON.stringify((()=>{const c0=st.cash;gainCash(100);const out=st.cash-c0;st.cash=c0;return {out,pay:HZpay164f(100),fight:HZ164f.pay(100,true),div:HZ164f.E.div,fdiv:HZ164f.E.fdiv}})())`);
      check('E1 pay is the s147 amount: gainCash(100) pays 100, HZpay164f(100) = 100, a fight payout is not halved', e.out === 100 && e.pay === 100 && e.fight === 100, e);
      /* ---------- X ---------- */
      const x = await J(`JSON.stringify({bx:Object.fromEntries(Object.entries(BXSUP).map(([k,v])=>[k,v.price])),bm:BMPOOL.map(o=>[o.k,o.price])})`);
      const bxBad = Object.entries(BX147).filter(([k, p]) => x.bx[k] !== p), bmBad = BM147.filter(([k, p]) => !x.bm.some(([k2, p2]) => k2 === k && p2 === p));
      check('X1 the s147 supply lists: 10 BXSUP chance entries and 5 San Andresito crates at their s147 prices', !bxBad.length && !bmBad.length, { bxBad, bmBad });
      /* ---------- B ---------- */
      const b = await J(`(async()=>{st.cash=1000;st.gear.own=(st.gear.own||[]).filter(k=>k!=="pen");save();shopTab="gear";HZshop132_test.s132shLegacy();
        const find=()=>document.querySelector('#view [data-buy="g:pen"]');let btn=find();
        for(let i=0;i<6&&!btn;i++){const nx=document.querySelector("#view .hz157bar .hz157n");if(!nx||nx.disabled)break;nx.click();await new Promise(r=>setTimeout(r,300));btn=find()}
        if(!btn)return JSON.stringify({err:"no buy button"});const c0=st.cash;btn.click();await new Promise(r=>setTimeout(r,300));return JSON.stringify({paid:c0-st.cash,own:st.gear.own.includes("pen")})})()`);
      check('B1 «Equipo y estilo» sells the Red Pen at its s147 price ($120)', b.paid === 120 && b.own, b);
      /* ---------- V ---------- */
      const probe = `new Promise(r=>setTimeout(()=>{const de=document.scrollingElement,v=document.getElementById("view");
        const cards=[...v.querySelectorAll(".s132shcard,.s132shpick,.prod")].filter(e=>e.getClientRects().length);
        const wood=cards.filter(e=>/linear-gradient/.test(getComputedStyle(e).backgroundImage)).length;
        const wins=[...v.querySelectorAll(".win")].filter(e=>e.getClientRects().length),stacked=wins.filter(e=>/0px -3px 0px 0px|0px 0px 0px 4px inset/.test(getComputedStyle(e).boxShadow)).length;
        const small=[...v.querySelectorAll("*")].filter(e=>e.getClientRects().length&&e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&/[A-Za-z0-9áéíóúñ]/.test(n.nodeValue))&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.trim().slice(0,20));
        const f=document.activeElement,ring=f&&v.contains(f)?getComputedStyle(f).boxShadow:"";
        r({over:de.scrollHeight>innerHeight+1||v.getBoundingClientRect().bottom>innerHeight+1,cards:cards.length,wood,stacked,small:small.slice(0,4),ring:/240, 180, 41|230, 180, 80/.test(ring)   /* s174: un174a's lamp gold #e6b450 */,bg:cards[0]?getComputedStyle(cards[0]).backgroundColor:""})},900))`;
      const screens = { picker: 'HZshop132.open()', nelly: 'HZshop132.stall("nelly")', equipo: 'shopTab="gear";HZshop132_test.s132shLegacy()', mascotas: 'shopTab="pet";HZshop132_test.s132shLegacy()' };
      const vbad = [];
      for (const ts of ['', 'ts1', 'ts2']) {
        await C.ev(`document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}")` : ''}`);
        for (const [nm, js] of Object.entries(screens)) {
          const r = await J(`(async()=>{try{${js}}catch(e){return JSON.stringify({err:e.message})}return JSON.stringify(await ${probe})})()`);
          if (r.err || r.over || r.wood || r.stacked || r.small.length || (nm === 'picker' && !r.cards) || (r.cards && r.bg === 'rgba(0, 0, 0, 0)')) vbad.push([ts || 'default', nm, r]);
          if (!ts && nm === 'nelly') check('V2 the focused stall card shows the token ring', r.ring, r);
          if (process.argv[4] === 'shots' && (!ts || nm === 'nelly')) { const s = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.resolve('out/ov169/g_after_' + nm + (ts ? '_' + ts : '') + '.png'), Buffer.from(s.result.data, 'base64')) }
        }
      }
      await C.ev('document.body.classList.remove("ts1","ts2")');
      check('V1 the shop screens fit 1280x800 at default / ts1 / ts2, slate cards, no wood gradients, no stacked frames, text >= 12 px', !vbad.length, vbad.slice(0, 3));
      const d = await J(`(async()=>{HZshop132.stall("nelly");await new Promise(r=>setTimeout(r,900));const c1=document.querySelector("#view .s132shcard");if(c1)c1.focus();await new Promise(r=>setTimeout(r,100));const A=document.activeElement,a=!!(c1&&A&&A.closest("#s132shRoot"));
        await __press(15);await new Promise(r=>setTimeout(r,250));const B=document.activeElement,b=!!(B&&B!==A&&B.closest("#s132shRoot"));
        await __press(1);await new Promise(r=>setTimeout(r,600));const back=!!document.querySelector("#view .s132shpick");return JSON.stringify({a,b,back})})()`);
      check('V3 pad: D-pad Right moves focus to another control inside the stall (as in s147), B goes back to the stall picker', d.a && d.b && d.back, d);
      check('V4 no page errors', !C.exc.length, C.exc.slice(0, 3));
    } finally { C.close() }
  }
  console.log('\nfx169g_test: ' + ok.length + ' ok, ' + fail.length + ' failed');
  if (fail.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(1) });
