/* un174a_test (s150 un-AI pass, step a: global chrome). Unit checks of tools/un174a.js + un174a_rt.js, and with a page argument live
   checks in headless Edge (fresh save in a throwaway profile; never the real save):
   T  tokens: --un-* on :root with the agreed values, HZun174a.tok, the fx169a names follow them.
   P  every screen (map, dialogue, Hoy, Más, La escalera, a fight, the shop, the Parche hub): no backdrop blur, no coloured or glowing
      shadow on panels / controls / chips / floating boxes, no gradient surface on them, no tracked uppercase, chrome text >= 12 px.
   Z  Hoy, La escalera and a fight fit 1280x800 with no scroll at default / ts1 / ts2.
   F  a focused button shows the gold 2px ring (no blur, no outline) and a surface step.
   Usage: node tools/un174a_test.js [page.html] [port]   (page = a build with un174a applied; default port 9401) */
const fs = require('fs'), path = require('path');
const un = require('./un174a.js');
const RT = fs.readFileSync(path.join(__dirname, 'un174a_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 700) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const SPEC = { 'un-bg': '#0f1216', 'un-s1': '#161a20', 'un-s2': '#1d222a', 'un-s3': '#262c35', 'un-t1': '#ece7dc', 'un-t2': '#a9b0ba', 'un-t3': '#6f7782', 'un-gold': '#e6b450', 'un-gold-ink': '#1a1408', 'un-good': '#7fb685', 'un-bad': '#d0796b' };
const SCREENS = {
  world: 'toWorld()',
  dialog: 'toWorld();dialog([{who:"Emily",t:"¡Hola, mi amor! ¿Cómo estás? (Hi, my love! How are you?)"}],()=>{})',
  hoy: 'toWorld();HZmenu164.open("hoy")', mas: 'toWorld();HZmenu164.open("mas")', escalera: 'toWorld();HZescalera()',
  battle: 'toWorld();st.hp=maxHP();startBattle({mode:"wild",title:"El potrero",items:ITEMS.filter(x=>x.ch===1&&!x.recall).slice(0,8),requeue:true,atk:4})',
  shop: 'toWorld();HZshop132.open()', hub: 'toWorld();HZparcheHub()',
};
/* chrome audit: panels, controls, chips and floating boxes */
const AUDIT = `(()=>{const SEL=".win,.tz-card,.arena,#obj72,.deal,.prod,.s133card,.p129card,.s132shcard,.fc164,.btn,.opt,.chip,.tchip,.cashpill,.dlg,.toast,#card116,.loc,#hzTop,.hud,.slab,.hcard,.crest,.twist-note,.cr172z-card";
const d=e=>e.tagName.toLowerCase()+(e.id?"#"+e.id:"")+(e.classList.length?"."+[...e.classList].slice(0,3).join("."):"");
const colShadow=sh=>{if(!sh||sh==="none")return false;/* a crisp ring (no blur, e.g. a focus ring fading out) is not a glow */if(sh.split(/,(?![^(]*\\))/).every(p=>/rgba?\\([^)]*\\)\\s+-?[\\d.]+px\\s+-?[\\d.]+px\\s+0px/.test(p.trim())))return false;return (sh.match(/rgba?\\([^)]*\\)/g)||[]).some(c=>{const p=c.match(/[\\d.]+/g).map(Number);const a=p.length>3?p[3]:1;if(a<.02)return false;const gray=Math.max(p[0],p[1],p[2])-Math.min(p[0],p[1],p[2])<=12;return !gray})};
const out={blur:[],glow:[],grad:[],caps:[],small:[]};const vis=e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>=4&&r.height>=4&&r.bottom>0&&r.top<800};
for(const e of document.querySelectorAll("body *")){if(!vis(e))continue;const cs=getComputedStyle(e);if(cs.visibility==="hidden"||+cs.opacity===0)continue;
  if(cs.backdropFilter&&cs.backdropFilter!=="none")out.blur.push(d(e));
  const own=[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim());
  if(own&&e.closest("#view,#world,#hzTop,.toast,#card116")&&!e.closest("canvas")){const fs=parseFloat(cs.fontSize);if(fs>0&&fs<12)out.small.push(d(e)+" "+cs.fontSize);
    if(cs.textTransform==="uppercase"&&/[a-záéíóúñ]/i.test(e.textContent))out.caps.push(d(e));}
  if(e.matches(SEL)&&!e.matches(":focus-visible,.hz-pf")){if(colShadow(cs.boxShadow))out.glow.push(d(e)+" "+cs.boxShadow.slice(0,60));if(/gradient/.test(cs.backgroundImage))out.grad.push(d(e))}}
for(const k in out)out[k]=out[k].slice(0,6);return JSON.stringify(out)})()`;
(async () => {
  /* U */
  check('U1 runtime parses, no chance, no network, names end in 174a', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) && /HZun174a/.test(RT) } catch (e) { return false } })());
  check('U2 CSS: text >= 12 px, no transition:all, no gradient, no blur, no text glow, no uppercase', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(un.CSS) && !/transition:\s*all/.test(un.CSS) && !/gradient\(/.test(un.CSS) && !/backdrop-filter:\s*blur/.test(un.CSS) && !/text-shadow:\s*0/.test(un.CSS) && !/text-transform:\s*uppercase/.test(un.CSS));
  check('U3 the shared tokens are the agreed values', Object.entries(SPEC).every(([k, v]) => un.TOKENS[k] === v) && un.TOKENS['un-line'] === 'rgba(230,236,245,.08)' && un.TOKENS['un-ease'] === 'cubic-bezier(.2,.7,.2,1)', un.TOKENS);
  check('U4 patch refuses a second run and needs fx169a + dz172a', (() => { const h = '<html><head></head><body><style id="fx169a"></style><style id="dz172a"></style></body></html>'; const p = un.patch(h); if (p.split('<style id="un174a">').length !== 2 || !p.includes(un.MARK)) return false; try { un.patch(p); return false } catch (e) { if (!/already/.test(e.message)) return false } try { un.patch(h.replace('<style id="dz172a"></style>', '')); return false } catch (e) { return /run after/.test(e.message) } })());
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const src = fs.readFileSync(file, 'utf8');
    check('S1 built page: un174a applied once (style, runtime, marker), after dz172a', src.split('<style id="un174a">').length === 2 && src.split('<script id="un174a_rt">').length === 2 && src.split(un.MARK).length === 2 && src.indexOf('<style id="un174a">') > src.indexOf('<style id="dz172a">'));
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9401));
    const J = async js => { const r = await C.ev(js); try { return JSON.parse(r) } catch (e) { return r } };
    const K = 'horizonteSprint1';
    const mk = xp => JSON.stringify({ xp, stars: {}, seen: { a: { r: 1, w: 0 } }, savedAt: 1, intro: true, ftue: { done: true } });
    const reset = '(()=>{try{clearTimers()}catch(_){}try{if(window.battle)battle.active=false}catch(_){}document.body.classList.remove("ts1","ts2");return 1})()';
    try {
      await C.load(file, { [K]: mk(400), [K + '.bak']: mk(9000), [K + '.bakday']: '2026-01-01' }, { ready: '!!(window.HZun174a&&window.HZ169aok&&window.HZmenu164&&document.getElementById("view")&&typeof toWorld==="function")' }); await sleep(2500);
      for (let k = 0; k < 8 && await C.ev('typeof dlgOpen!=="undefined"&&!!dlgOpen'); k++) { await C.ev('__press(0,250)'); await sleep(500) }
      /* T */
      const t = await J(`JSON.stringify({tok:HZun174a.tok(),gold:HZun174a.tok("gold"),s1:getComputedStyle(document.body).getPropertyValue("--s1").trim(),bg:getComputedStyle(document.body).backgroundColor,ff:getComputedStyle(document.body).fontFamily})`);
      check('T1 --un-* tokens resolve on :root (HZun174a.tok), --s1 follows --un-s1, solid slate body, Atkinson UI face', Object.entries(SPEC).every(([k, v]) => (t.tok[k.slice(3)] || '').toLowerCase() === v) && t.gold === '#e6b450' && /#161a20|var\(--un-s1\)/.test(t.s1) && t.bg === 'rgb(15, 18, 22)' && /Atkinson/.test(t.ff), t);
      /* P */
      const bad = {};
      for (const [n, js] of Object.entries(SCREENS)) {
        await C.ev(reset);
        const r = await C.ev('(()=>{try{' + js + ';return "ok"}catch(e){return "ERR "+e.message}})()'); await sleep(1800);
        const a = await J(AUDIT);
        const ttl = await J(`JSON.stringify((()=>{const h=document.querySelector("#view h1");return h?getComputedStyle(h).fontFamily:""})())`);
        if (r !== 'ok' || Object.values(a).some(x => x.length) || (ttl && !/Pixelify/.test(ttl))) bad[n] = { r, ...a, ttl };
      }
      check('P1 every screen: no backdrop blur, no coloured / glowing shadow or gradient on the chrome, no uppercase, text >= 12 px, titles in Pixelify Sans', !Object.keys(bad).length, bad);
      /* Z */
      const fit = {};
      for (const ts of ['', 'ts1', 'ts2']) for (const n of ['hoy', 'escalera', 'battle']) {
        await C.ev(reset); if (ts) await C.ev(`document.body.classList.add("${ts}")`);
        await C.ev('(()=>{try{' + SCREENS[n] + '}catch(_){}})()'); await sleep(1700);
        const h = await J('JSON.stringify([document.scrollingElement.scrollHeight,document.scrollingElement.scrollWidth])'); fit[(ts || 'def') + ':' + n] = h;
      }
      await C.ev(reset);
      check('Z1 Hoy, La escalera and a fight fit 1280x800 with no scroll at default / ts1 / ts2', Object.values(fit).every(([h, w]) => h <= 800 && w <= 1280), fit);
      /* F */
      await C.ev('toWorld();HZmenu164.open("hoy")'); await sleep(1500);
      /* let the game's own pad focus land on a button (a D-pad press if nothing has the ring yet) */
      for (let k = 0; k < 4 && !(await C.ev('!!(document.querySelector("#view .btn.hz-pf")||(document.activeElement&&document.activeElement.matches("#view .btn")))')); k++) { await C.ev('__press(13,120)'); await sleep(600) }
      const f = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const b=document.querySelector("#view .btn.hz-pf")||(document.activeElement&&document.activeElement.matches("#view .btn")?document.activeElement:[...document.querySelectorAll("#view .btn")].find(x=>x.getClientRects().length&&!x.disabled));const o=[...document.querySelectorAll("#view .btn")].find(x=>x!==b&&x.getClientRects().length&&!x.disabled&&!x.matches(".gold,.hz-pf,:focus"));const c0=getComputedStyle(o).backgroundColor;await W(700);const cs=getComputedStyle(b);
        return JSON.stringify({fv:b.matches(":focus-visible,.hz-pf"),sh:cs.boxShadow,ol:cs.outlineStyle,bg0:c0,bg:cs.backgroundColor,act:document.activeElement===b||b.classList.contains("hz-pf"),cls:b.className})})()`);
      check('F1 a focused button: gold 2px ring with a slate gap (no blur), no outline, one surface step up', f.act && f.fv && /rgb\(230, 180, 80\) 0px 0px 0px 4px/.test(f.sh) && !/0px 0px [1-9]\d*px 0px/.test(f.sh.replace(/0px 0px 0px \dpx/g, '')) && f.ol === 'none' && f.bg === 'rgb(38, 44, 53)' && f.bg !== f.bg0, f);
      check('X1 no page exceptions', !(C.exc || []).length, (C.exc || []).slice(0, 3));
    } catch (e) { check('live run', false, String(e && e.stack || e).slice(0, 300)) }
    finally { C.close() }
  }
  console.log(`\nun174a_test: ${ok.length} ok, ${fail.length} fail`);
  process.exitCode = fail.length ? 1 : 0;
})();
