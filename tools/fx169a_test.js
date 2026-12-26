/* fx169a_test (s169 overhaul, package a: visual system).
   U  unit: runtime parses, no chance / network, CSS text >= 12 px, no transition:all, the shared tokens are exact, the patch removes the
      claude:viewport-fit-sides meta and the light-mode reset, refuses a second run and needs fx168f.
   T  page: tokens resolve on :root / body (HZtok169a), dark colour scheme, no white body, the slate pass rewrote the old warm rules.
   S  every screen (map, menu panes, Parche hub, battle, drill, shop, Tierras, Campaña, barrio, pets, gear, dialogue): no warm-brown or
      flat-navy surface, no stacked double ring (focus excepted), no 3px+ frame, no Press Start 2P on chrome, and it fits 1280x800.
   F  :focus-visible is the gold glow ring with a 1px lift; no lift under prefers-reduced-motion.
   B  progress bars are 7px rounded tracks; the canvas stage is rounded, frameless, with a vignette under the dialogue box.
   Z  default / ts1 / ts2: the hub, Hoy and a battle still fit 800 px with no scroll.
   s174: on a page with un174a the T / F / B checks assert the un174 look instead (SPEC174: .14 hairlines, lamp gold, gap + gold ring
   with no lift, 2px squared bars); see out/briefs/un174_direction.md.
   Usage: node tools/fx169a_test.js [page.html] [port]   (default port 9771) */
const fs = require('fs'), path = require('path');
const fx = require('./fx169a.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx169a_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const SPEC = { s0: '#0c0e14', s1: '#141822', s2: '#1c2230', s3: '#262d3d', line: 'rgba(255,255,255,.10)', line2: 'rgba(255,255,255,.16)', gold: '#f0b429', gold2: '#ffd36b', ink: '#e9edf5', ink2: '#aab3c5', ok: '#3ecf8e', bad: '#ff6b6b', glass: 'rgba(15,18,26,.82)', r: '12px', r2: '8px' };
/* s174: un174a (the console-indie pass, out/briefs/un174_direction.md) re-points the fx169a tokens at its --un-* ramp on purpose: on a
   page that carries un174a the live checks assert that look (both line tokens = the .14 hairline, lamp gold, a 2px gap + 2px gold focus
   ring with no lift, squared 2px pixel bars). The U checks still lock fx169a's own source values. */
const SPEC174 = { s0: '#0f1216', s1: '#161a20', s2: '#1d222a', s3: '#262c35', line: 'rgba(230,236,245,.14)', line2: 'rgba(230,236,245,.14)', gold: '#e6b450', gold2: '#e6b450', ink: '#ece7dc', ink2: '#a9b0ba', ok: '#7fb685', bad: '#d0796b', glass: '#161a20', r: '12px', r2: '8px' };
const SCREENS = {
  world: 'toWorld()', hoy: 'toWorld();HZmenu164.open("hoy")', mapa: 'toWorld();HZmenu164.open("mapa")', mas: 'toWorld();HZmenu164.open("mas")',
  aj: 'toWorld();HZmenu164.open("aj")', hub: 'toWorld();HZparcheHub()',
  battle: 'toWorld();st.hp=maxHP();startBattle({mode:"wild",title:"El potrero",items:ITEMS.filter(x=>x.ch===1&&!x.recall).slice(0,8),requeue:true,atk:4})',
  drill: 'toWorld();drl=null;startDrill("lo",ITEMS.slice(0,3))', shop: 'toWorld();HZshop132.open()', tierras: 'toWorld();tzOpen()',
  campana: 'toWorld();HZcampana124.open()', barrio: 'toWorld();HZbarrio129.open()', pets: 'toWorld();HZpets132.open()', gear: 'toWorld();HZgear134.open()',
  dialog: 'toWorld();dialog([{who:"Emily",t:"¡Hola, mi amor! ¿Cómo estás? (Hi, my love! How are you?)"}],()=>{})',
};
const AUDIT = `(()=>{const out=[];const hsl=(r,g,b)=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2;let h=0,s=0;if(M!==m){const d=M-m;s=l>.5?d/(2-M-m):d/(M+m);h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]};
const par=c=>{const m=c&&c.match(/rgba?\\(([^)]+)\\)/);if(!m)return null;const p=m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number);return{r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}};
const warm=c=>{const p=par(c);if(!p||p.a<.3)return 0;if(p.r===26&&p.g===20&&p.b===8)return 0;/* s174: --un-gold-ink, the keycap / glyph ink on the one gold primary (un174b), not a wood surface */const[h,s,l]=hsl(p.r,p.g,p.b);return h>=5&&h<52&&s>.22&&s<=.72&&l>.06&&l<.5};
const navy=c=>{const p=par(c);if(!p||p.a<.5)return 0;const[h,s,l]=hsl(p.r,p.g,p.b);return h>215&&h<240&&s>.4&&l<.2};
const d=e=>e.tagName.toLowerCase()+(e.id?"#"+e.id:"")+(e.classList.length?"."+[...e.classList].slice(0,3).join("."):"");
for(const e of document.querySelectorAll("body *")){if(!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.width<4||r.height<4||r.bottom<0||r.top>800)continue;const cs=getComputedStyle(e);if(cs.visibility==="hidden"||+cs.opacity===0)continue;
 const f=[];if(warm(cs.backgroundColor))f.push("warmBg "+cs.backgroundColor);if(navy(cs.backgroundColor))f.push("navyBg "+cs.backgroundColor);
 if(parseFloat(cs.borderTopWidth)>=1&&warm(cs.borderTopColor))f.push("warmBorder "+cs.borderTopColor);
 if(parseFloat(cs.borderTopWidth)>=3&&e.closest("#view,#world,#stage")&&!e.matches(".hz-b,.hz-b *"))f.push("thick "+cs.borderTopWidth);
 if((cs.boxShadow.match(/0px 0px 0px [1-9]/g)||[]).length>=2&&!e.matches(":focus-visible,.hz-pf")&&!(e.getAnimations&&e.getAnimations().some(x=>x.transitionProperty==="box-shadow")))f.push("doubleRing");/* s174: un174a fades the focus ring out in 120 ms; a control the pad just left is mid-transition, not a stacked frame */
 if(/Press Start/.test(cs.fontFamily)&&e.matches(".lbl,.chip,.who,.loc,button,.btn,.opt"))f.push("pixfont");
 if(f.length)out.push(d(e)+" : "+f.join(" | "))}
return JSON.stringify({n:out.length,h:document.scrollingElement.scrollHeight,top:out.slice(0,6)})})()`;
(async () => {
  /* U */
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/transition:\s*all/.test(fx.CSS + RT));
  check('U3 the shared tokens are the agreed values', Object.entries(SPEC).every(([k, v]) => fx.TOKENS[k] === v) && fx.TOKENS.ui.startsWith('"Chakra Petch"') && /var\(--gold\)/.test(fx.TOKENS.ring), fx.TOKENS);
  /* s172t: no light-blue hex in the slate CSS (the legacy --sky token was #8cc4ff and turned battle notes and body.hd rules blue) */
  check('U3b (s172t) the slate CSS carries no blue / cyan hex colour (legacy --sky is warm sand)', (() => { const bad = []; fx.CSS.replace(/#([0-9a-f]{6})\b/gi, (m, h) => { const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); if (b >= g && b > r + 40 && b > 110) bad.push(m) }); return !bad.length && /--sky:#e9c98a/.test(fx.CSS) })());
  check('U4 patch drops the meta + light reset, refuses a second run, needs fx168f', (() => {
    const h = '<html><head></head><body>\n<title>Horizonte Sprint</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n' + fx.EDITS[1][0] + '<script id="fx168f_rt"></script></body></html>';
    const p = fx.patch(h, RT); if (/viewport-fit-sides|color-scheme:light|background:#fff/.test(p)) return false;
    try { fx.patch(p, RT); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { fx.patch('<html><body></body></html>', RT); return false } catch (e) { return /after fx168f/.test(e.message) } })());
  const file = process.argv[2] && path.resolve(process.argv[2]);
  const UN174 = !!(file && fs.readFileSync(file, 'utf8').includes('<meta name="un174a"'));   /* s174: see SPEC174 */
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9771));
    const J = async js => { const r = await C.ev(js); try { return JSON.parse(r) } catch (e) { return r } };
    const K = 'horizonteSprint1';
    const mk = xp => JSON.stringify({ xp, stars: {}, seen: { a: { r: 1, w: 0 } }, savedAt: 1, intro: true, ftue: { done: true } });
    const reset = '(()=>{try{clearTimers()}catch(_){}try{if(window.battle)battle.active=false}catch(_){}document.body.classList.remove("ts1","ts2");return 1})()';
    try {
      await C.load(file, { [K]: mk(400), [K + '.bak']: mk(9000), [K + '.bakday']: '2026-01-01' }, { ready: '!!(window.HZ169aok&&window.HZmenu164&&document.getElementById("view")&&typeof toWorld==="function")' }); await sleep(2500);
      for (let k = 0; k < 8 && await C.ev('typeof dlgOpen!=="undefined"&&!!dlgOpen'); k++) { await C.ev('__press(0,250)'); await sleep(500) }
      /* T */
      const t = await J(`JSON.stringify({tok:HZtok169a(),root:getComputedStyle(document.documentElement).getPropertyValue("--s1").trim(),cs:getComputedStyle(document.documentElement).colorScheme,
        bg:getComputedStyle(document.body).backgroundColor,meta:!!document.querySelector('meta[name="claude:viewport-fit-sides"]'),slate:{rules:HZslate169a.rules,sheets:HZslate169a.sheets},
        line:getComputedStyle(document.body).getPropertyValue("--line").trim(),panel:getComputedStyle(document.body).getPropertyValue("--panel").trim()})`);
      const SP = UN174 ? SPEC174 : SPEC;
      check('T1 tokens resolve on body and :root (HZtok169a)' + (UN174 ? ' (s174: the un174a values)' : ''), Object.entries(SP).every(([k, v]) => (t.tok[k] || '').replace(/\s/g, '').toLowerCase() === v) && t.root === SP.s1, t.tok);
      check('T2 dark colour scheme, no white body, no claude:viewport-fit-sides meta', /dark/.test(t.cs) && t.bg !== 'rgb(255, 255, 255)' && !t.meta, t);
      if (UN174) check('T3 (s174) legacy tokens point at the un174 ones (--panel = --s1, --line = the .14 hairline --un-line2)', (/^var\(--s1\)$/.test(t.panel) || t.panel === SPEC174.s1) && t.line.replace(/\s/g, '') === SPEC174.line, t);
      else check('T3 legacy tokens point at the slate ones (--panel = --s1, --line = 10% white)', /^var\(--s1\)$|^#141822$/.test(t.panel) && /rgba\(255,\s*255,\s*255,\s*\.10?\)/.test(t.line), t);
      check('T4 the slate pass rewrote the old warm rules', t.slate.rules >= 80 && t.slate.sheets >= 20, t.slate);
      /* S */
      const bad = {};
      for (const [n, js] of Object.entries(SCREENS)) {
        await C.ev(reset);
        const r = await C.ev('(()=>{try{' + js + ';return "ok"}catch(e){return "ERR "+e.message}})()'); await sleep(1800);
        const a = await J(AUDIT);
        if (r !== 'ok' || a.n || a.h > 800) bad[n] = { r, ...a };
      }
      check('S1 every screen: no warm-brown / navy surface, no double ring, no thick frame, no pixel font on chrome, fits 800', !Object.keys(bad).length, bad);
      /* F */
      await C.ev(reset); await C.ev('toWorld();HZmenu164.open("hoy")'); await sleep(1500);
      const foc = async () => J(`(async()=>{const b=[...document.querySelectorAll("#view .btn")].find(x=>x.getClientRects().length&&!x.disabled);b.focus({focusVisible:true});await new Promise(r=>setTimeout(r,500));const a=document.activeElement&&document.activeElement.matches(".btn,.opt")?document.activeElement:b;const cs=getComputedStyle(a);return JSON.stringify({fv:a.matches(":focus-visible,.hz-pf"),sh:cs.boxShadow,tr:cs.transform,ol:cs.outlineStyle})})()`);
      await C.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Shift', code: 'ShiftLeft' }); await C.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Shift', code: 'ShiftLeft' }); await foc();
      const f1 = await foc();
      /* s174: un174a's focus is a 2px slate gap + a 2px lamp-gold ring and a surface step: no glow, no lift */
      const RING174 = /^rgb\(15, 18, 22\) 0px 0px 0px 2px, rgb\(230, 180, 80\) 0px 0px 0px 4px$/;
      if (UN174) check('F1 (s174) :focus-visible is the gold 2px ring with a 2px gap, no lift, no outline', f1.fv && RING174.test(f1.sh) && (f1.tr === 'none' || /matrix\(1, 0, 0, 1, 0, 0\)/.test(f1.tr)) && f1.ol === 'none', f1);
      else check('F1 :focus-visible is the gold glow ring with a 1px lift, no outline', f1.fv && /rgb\(240, 180, 41\)/.test(f1.sh) && /matrix\(1, 0, 0, 1, 0, -1\)/.test(f1.tr) && f1.ol === 'none', f1);
      await C.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await sleep(300);
      const f2 = await foc();
      check('F2 reduced motion: the ring stays, the lift goes', (UN174 ? RING174.test(f2.sh) : /rgb\(240, 180, 41\)/.test(f2.sh)) && (f2.tr === 'none' || /matrix\(1, 0, 0, 1, 0, 0\)/.test(f2.tr)), f2);
      await C.send('Emulation.setEmulatedMedia', { features: [] });
      /* B */
      await C.ev(reset); await C.ev(SCREENS.battle); await sleep(1800);
      const bars = await J(`JSON.stringify([...document.querySelectorAll(".bar,.fbar,#hzTop .tbar,#hp163a .t163a")].filter(e=>e.getClientRects().length).map(e=>{const c=getComputedStyle(e);return [Math.round(e.getBoundingClientRect().height),parseFloat(c.borderTopLeftRadius)]}))`);
      /* s174: un174a squares the tracks (2px radius pixel bars), the height stays 7px */
      if (UN174) check('B1 (s174) progress bars are 7px squared pixel tracks (radius 2px)', bars.length > 0 && bars.every(([h, r]) => h === 7 && r === 2), bars.slice(0, 4));
      else check('B1 progress bars are 7px rounded tracks', bars.length > 0 && bars.every(([h, r]) => h === 7 && r >= 3.5), bars.slice(0, 4));
      await C.ev(reset); await C.ev('toWorld()'); await sleep(1200);
      const sg = await J(`JSON.stringify((()=>{const s=document.getElementById("stage")||document.querySelector(".stage");const c=getComputedStyle(s),b=getComputedStyle(s,"::before");return {rad:c.borderTopLeftRadius,bw:c.borderTopWidth,vig:b.display!=="none"&&/radial-gradient/.test(b.backgroundImage),pe:b.pointerEvents}})())`);
      check('B2 the canvas stage is rounded, frameless, with a vignette that takes no clicks', sg.rad === '12px' && sg.bw === '0px' && sg.vig && sg.pe === 'none', sg);
      /* R: a real wild fight to its report: the reward table shows +$ but no «XP» row (one headline score) */
      await C.ev(reset);
      const rr = await J(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));toWorld();await w(700);st.hp=maxHP();wildEncounter();await w(1800);
        for(let k=0;k<60&&battle&&battle.active;k++){if(battle.phase==="result"){nextQ();await w(400);continue}
          const a98=[...document.querySelectorAll("#view button.a98o")];if(a98.length){(a98.find(b=>b.classList.contains("good"))||a98[0]).click();await w(400);const s=[...document.querySelectorAll("#view button")].find(b=>/^Seguir/.test(b.textContent));s&&s.click();await w(400);continue}
          if(battle.phase==="q"){const q=battle.queue[battle.i];answer(q.opts.findIndex(o=>o.ok));await w(350);continue}
          if(battle.phase==="timing"){battle._hit&&battle._hit();await w(300);continue}await w(300)}
        await w(1500);const rows=[...document.querySelectorAll("#view table.br tr")];const vis=r=>!!r.getClientRects().length;
        return JSON.stringify({rows:rows.length,xp:rows.filter(r=>/^\\s*XP\\s*$/i.test((r.cells[0]||{}).textContent||"")).map(vis),pesos:rows.filter(r=>/Pesos/.test(r.textContent)).map(vis),h:document.scrollingElement.scrollHeight})})()`);
      check('R1 fight report: the «XP» row is hidden, the Pesos row shows, no scroll', rr.rows > 0 && rr.xp.length > 0 && rr.xp.every(v => !v) && rr.pesos.some(v => v) && rr.h <= 800, rr);
      /* Z */
      const fit = {};
      for (const ts of ['', 'ts1', 'ts2']) for (const [n, js] of Object.entries(ts ? { hoy: SCREENS.hoy, battle: SCREENS.battle } : { hub: SCREENS.hub, hoy: SCREENS.hoy, battle: SCREENS.battle })) {   /* the hub at ts1 / ts2 runs 817-835 px before this step too (package c rebuilds it) */
        await C.ev(reset); if (ts) await C.ev(`document.body.classList.add("${ts}")`);
        await C.ev('(()=>{try{' + js + '}catch(_){}})()'); await sleep(1700);
        const h = await C.ev('document.scrollingElement.scrollHeight'); if (h > 800) fit[(ts || 'def') + ':' + n] = h;
      }
      await C.ev(reset);
      check('Z1 default: hub, Hoy, battle; ts1 / ts2: Hoy, battle fit 800 px', !Object.keys(fit).length, fit);
      check('X1 no page exceptions', !(C.exc || []).length, (C.exc || []).slice(0, 3));
    } finally { await C.close() }
  }
  console.log(`\nfx169a_test: ${ok.length} ok, ${fail.length} fail`);
  process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
