/* fx169b_test (s169 overhaul, package b: map and HUD). Locks in tools/fx169b.js + fx169b_rt.js as they show in a built page.
   U  unit: runtime parses, no chance / network, needs fx168f, refuses a second run, a duplicate anchor throws, CSS keeps text >= 12 px,
      no transition:all, colours in the CSS come from the shared tokens (every var() has a fallback).
   P  page: fx169b once; the escalera names hook sits next to HZescalera and leaves its anchor text intact.
   L  live (headless Edge, fresh profile, 1280x800):
      H  header: Nivel + letter (HZnivel().label), the level name and «Peldaño N» (HZesc91.next()+1) with its name; no FP, no Parche rank,
         no inline button badges; one row that fits at default / ts1 / ts2
      Q  quest pill: #obj72 at the top-left of the map under the header, «Siguiente: …» with the X glyph; the Etapa legend is off the map
      C  canvas: while buildings draw, no text and no name plates reach the canvas (no «Se abre en», no roof Etapa tags, no names); a
         locked place on screen gets a padlock badge
      N  one floating pill: next to a locked place it names it with its lock note; next to an open place without a lock; far from
         everything it is hidden or names the next destination; it never sits on the quest pill
      T  touch: the D-pad and A button stay hidden with a fine pointer, after a key and in pad mode
      B  the Barrios screen carries the Etapa legend in its header
      M  the camera lean stays within a fifth of the view; the map fills the stage (no empty band under it); no page scroll at ts0-2
   Usage: node tools/fx169b_test.js [page.html] [port]   (default port 9781; package b uses 9781-9789) */
const fs = require('fs'), path = require('path');
const fx = require('./fx169b.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx169b_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 700) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U1b CSS keeps text >= 12 px, no transition:all', !/font(-size)?:[^;}]*?\b(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS.replace(/(width|height|top|left|gap|margin|padding|radius|blur)[^;}]*/g, '')) && !/transition:\s*all/.test(fx.CSS + RT));
  check('U1c every var() in the CSS has a fallback; no raw warm-brown fills', !/var\(--[\w-]+\)/.test(fx.CSS.replace(/var\(--(hud169b|hud63)[^)]*\)/g, '')) && !/#(4a3520|50352a|43301f|2e2016)/i.test(fx.CSS + RT));
  const mk = extra => '<html><head></head><body><script id="fx168f_rt"></script>' + fx.EDITS.map(e => e[0]).join('\n') + (extra || '') + '</body></html>';
  check('U2 patch needs fx168f, applies once, refuses a second run, a duplicate anchor throws', (() => {
    try { fx.patch('<html><head></head><body></body></html>', RT); return false } catch (e) { if (!/after fx168f/.test(e.message)) return false }
    const p = fx.patch(mk(), RT); if (!p.includes('HZescNames169b') || !p.includes(fx.MARK)) return false;
    try { fx.patch(p, RT); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { fx.patch(mk(fx.EDITS[0][0]), RT); return false } catch (e) { return /more than once/.test(e.message) } })());
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) return done();
  const html = fs.readFileSync(file, 'utf8'), n = t => html.split(t).length - 1;
  check('P1 the built page carries fx169b once', n('<script id="fx169b_rt">') === 1 && n(fx.MARK) === 1 && n('<style id="fx169b">') === 1);
  check('P2 the escalera names hook sits right before HZescalera, whose anchor stays intact', n('window.HZescNames169b=()=>ESC.map(') === 1 && n('window.HZescalera=()=>openScreen(escScreen);') === 1);
  const { launch, sleep } = require('./cdp150.js');
  const C = await launch(+(process.argv[3] || 9781));
  const J = async js => { const r = await C.ev(js, 300000); try { return JSON.parse(r) } catch (e) { return r } };
  const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ169bok&&window.HZnivel)';
  try {
    await C.load(file, {}, { ready: READY }); await sleep(2000);
    for (let i = 0; i < 10 && await C.ev('mode!=="world"||(typeof dlgOpen!=="undefined"&&!!dlgOpen)'); i++) { await C.ev('__press(0,150)'); await sleep(700) }
    await C.ev('toWorld();true'); await sleep(2200);
    /* a slow machine can raise a late intro line: close any dialog before each live check */
    const clear = async () => { for (let i = 0; i < 12; i++) { const up = await C.ev('(typeof dlgOpen!=="undefined"&&!!dlgOpen)||[...document.querySelectorAll(".dlg,#dlg")].some(d=>!d.hidden&&d.getClientRects().length&&getComputedStyle(d).display!=="none")||mode!=="world"'); if (!up) break; await C.ev('__press(0,150)'); await sleep(600); if (i === 6) await C.ev('try{toWorld()}catch(_){};true') } await sleep(900) };
    await clear();
    /* H + Q + fit at three text sizes */
    for (const ts of ['', 'ts1', 'ts2']) {
      await clear();
      const h = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}");` : ''}window.HZszK="";try{sizeCanvas()}catch(_){}await W(1900);
        const hud=document.querySelector("#world .hud"),hr=hud.getBoundingClientRect(),nv=document.getElementById("nv169b"),v=HZnivel(),i=HZesc91.next(),N=HZescNames169b();
        const vis=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden";
        const kids=[...hud.querySelectorAll("button,.chip,span,b")].filter(vis);const out=kids.filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>hr.right+1||r.left<hr.left-1||r.bottom>hr.bottom+1||r.top<hr.top-1)}).map(e=>e.id||e.className);
        const o=document.getElementById("obj72"),or=o&&o.getBoundingClientRect(),b=o&&o.querySelector(".t72>b"),st=document.getElementById("stage").getBoundingClientRect(),cvr=cv.getBoundingClientRect();
        const lg=document.getElementById("lvLegend");
        return JSON.stringify({nv:vis(nv)&&nv.innerText.replace(/\\s+/g," "),label:v.label,L:v.L,step:i,name:i>=0&&N[i][0],hudText:hud.innerText.replace(/\\s+/g," "),hh:Math.round(hr.height),out,
          p122:vis(document.getElementById("p122chip")),badges:[...document.querySelectorAll(".hz-chip.hud145")].filter(vis).length,next:vis(document.getElementById("hudNext")),
          obj:o&&vis(o)&&{l:Math.round(or.left),t:Math.round(or.top),r:Math.round(or.right),b:Math.round(or.bottom),hudB:Math.round(hr.bottom),before:b&&getComputedStyle(b,"::before").content,g:(o.querySelector(".g72")||{}).textContent},
          legend:!!(lg&&vis(lg)),scroll:document.scrollingElement.scrollHeight,gap:Math.round(st.bottom-cvr.bottom),cvb:Math.round(cvr.bottom)})})()`);
      const tag = ts || 'default';
      const nm = ['', 'Primeros pasos', 'Ya te defiendes', 'Ya conversas', 'Hablas con soltura', 'Como en casa'][h.L];
      check(`H1 ${tag}: the header shows «${h.label}», «${nm}» and «Peldaño ${h.step + 1}» with its name`, typeof h.nv === 'string' && h.nv.includes(h.label) && h.nv.includes(nm) && (h.step < 0 || (h.nv.includes('Peldaño ' + (h.step + 1)) && h.nv.includes(h.name))), h.nv);
      check(`H2 ${tag}: no FP chip, no Parche rank, no ILR, no inline button badges in the header`, !h.p122 && !/\bFP\b|Turista|ILR/.test(h.hudText) && h.badges === 0 && (n('<script id="fx171a_rt">') ? !h.next : h.next), { t: h.hudText, b: h.badges });   /* «s171» fx171a (class A): the next-step chip leaves the header; the quest pill is the one prompt */
      check(`H3 ${tag}: the header is one row (<= 76 px) and nothing spills out of it`, h.hh <= 76 && !h.out.length, { hh: h.hh, out: h.out });
      check(`Q1 ${tag}: the quest pill sits top-left under the header with «Siguiente:» and the X glyph`, h.obj && h.obj.l <= 24 && h.obj.t >= h.obj.hudB && h.obj.t <= h.obj.hudB + 30 && /Siguiente/.test(h.obj.before) && /X|□/.test(h.obj.g), h.obj);
      check(`Q2 ${tag}: the Etapa legend is off the map`, !h.legend);
      check(`M1 ${tag}: no page scroll and the map fills the stage`, h.scroll <= 800 && h.gap <= 8 && h.cvb >= 760, { s: h.scroll, gap: h.gap, cvb: h.cvb });
    }
    await C.ev('document.body.classList.remove("ts1","ts2");window.HZszK="";try{sizeCanvas()}catch(_){};true'); await sleep(800);
    /* C: canvas text while buildings draw */
    await clear();
    const c = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));try{autoWalk=null}catch(_){}P.x=7;P.y=31;P.fx=0;P.fy=0;await W(900);
      const pr=CanvasRenderingContext2D.prototype,f0=pr.fillText,s0=pr.strokeText,txt=[];let inB=0;const d0=drawBuilding;
      drawBuilding=function(){inB++;try{return d0.apply(this,arguments)}finally{inB--}};drawBuilding.__169b=1;
      pr.fillText=function(t){if(inB)txt.push(String(t));return f0.apply(this,arguments)};pr.strokeText=function(t){if(inB)txt.push(String(t));return s0.apply(this,arguments)};
      const l0=HZ169b.locks,h0=HZ169b.hushed;await W(1200);pr.fillText=f0;pr.strokeText=s0;drawBuilding=d0;
      const on=[...(window.BUILD||[])].filter(b=>{const r=HZ169b&&true;return true});
      return JSON.stringify({txt:[...new Set(txt)].slice(0,10),locks:HZ169b.locks-l0,hushed:HZ169b.hushed-h0})})()`);
    check('C1 no text reaches the canvas while buildings draw (no names, no «Se abre en», no Etapa tags)', Array.isArray(c.txt) && !c.txt.length && c.hushed > 0, c);
    check('C2 a locked place on screen gets its padlock badge', c.locks > 0, c);
    /* N: the floating pill */
    await clear();
    const nb = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const p=()=>{const e=document.getElementById("pill169b");return e&&!e.hidden?{t:e.innerText.replace(/\\s+/g," "),lk:e.classList.contains("lk169b"),k:HZ169b.pillKind,r:e.getBoundingClientRect()}:null};
      const ov=(a,id)=>{const e=document.getElementById(id);if(!a||!e||!e.getClientRects().length)return false;const q=e.getBoundingClientRect();return a.r.left<q.right&&a.r.right>q.left&&a.r.top<q.bottom&&a.r.bottom>q.top};
      const out={};try{autoWalk=null}catch(_){}
      P.x=7;P.y=31;await W(900);out.lock=p();out.lockOv=ov(out.lock,"obj72");out.count=document.querySelectorAll("#pill169b").length;
      const hq=BUILD.find(b=>b.id==="hq");P.x=hq.dx;P.y=hq.dy+1;await W(900);out.open=p();out.openOv=ov(out.open,"obj72");
      P.x=60;P.y=30;await W(900);out.far=p();P.x=17;P.y=25;await W(600);return JSON.stringify(out)})()`);
    check('N1 next to a locked place: one pill names it with its lock note, never over the quest pill', nb.lock && /La Cafetería/.test(nb.lock.t) && nb.lock.lk && /brindis|Se abre/.test(nb.lock.t) && !nb.lockOv && nb.count === 1, nb.lock);
    check('N2 next to an open place: the pill names it, no lock', nb.open && /El Patio/.test(nb.open.t) && !nb.open.lk && !nb.openOv, nb.open);
    check('N3 far from every place: no pill, or the next destination', !nb.far || nb.far.k === 'goal', nb.far);
    /* T: touch controls */
    const t = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const hid=id=>{const e=document.getElementById(id);return !e||!e.getClientRects().length||getComputedStyle(e).display==="none"};
      const fine=matchMedia("(pointer:fine)").matches,a0=hid("aBtn")&&hid("dpad");
      dispatchEvent(new KeyboardEvent("keydown",{key:"Shift"}));await W(100);const kb=document.body.classList.contains("kb169b");
      document.body.classList.remove("nopad","kb169b");await W(50);const raw=getComputedStyle(document.querySelector("#world .pad")).display;
      document.body.dataset.input="pad";await W(50);const pad=getComputedStyle(document.querySelector("#world .pad")).display;document.body.classList.add("nopad","kb169b");
      return JSON.stringify({fine,a0,kb,raw,pad})})()`);
    check('T1 the D-pad and A button hide with a fine pointer, after a key and in pad mode', t.a0 && t.kb && t.pad === 'none' && (!t.fine || t.raw === 'none'), t);
    /* B: Barrios legend */
    const b = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));HZbarrios();await W(900);const l=document.getElementById("lg169b"),h=document.querySelector("#view .stack>.row");
      const o={lg:!!l&&l.getClientRects().length>0,t:l&&l.innerText.replace(/\\s+/g," "),inHead:!!(l&&h&&h.contains(l)),pill:!document.getElementById("pill169b")||document.getElementById("pill169b").hidden};toWorld();await W(600);return JSON.stringify(o)})()`);
    check('B1 the Barrios screen header carries the Etapa legend (Etapa 1-5 and EX); the map pill hides off the map', b.lg && b.inHead && /Etapa 1/.test(b.t) && /Etapa 5/.test(b.t) && /EX/.test(b.t) && b.pill, b);
    /* M: the camera lean */
    const m = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const g=window.HZgoal113&&HZgoal113();await W(1500);return JSON.stringify({w:!!(window.camFollow&&window.camFollow.__169b),cam:HZ169b.cam,vw:VW*T,vh:VH*T,g})})()`);
    check('M2 the camera lean toward the next destination stays within a fifth of the view', m.w && Math.abs(m.cam[0]) <= m.vw * .2 + 1 && Math.abs(m.cam[1]) <= m.vh * .2 + 1, m);
    check('L0 no page errors', !C.exc.length, C.exc.slice(0, 3));
  } finally { C.close() }
  done();
  function done() { console.log(`\nfx169b_test: ${ok.length} ok, ${fail.length} failed`); if (fail.length) process.exitCode = 1 }
})().catch(e => { console.error(e); process.exitCode = 1 });
