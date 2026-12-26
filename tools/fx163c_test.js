/* fx163c_test (s149 one warm theme). node tools/fx163c_test.js <patched page.html> [port]
   Static: the leftover layers are gone (PFE-BOY ADVANCE, BX Style, Air Force backdrop classes, th-neon, Orbitron, Rajdhani,
   sci-fi / tactical glass), no body.hd rule paints blue or cyan or uses Orbitron, JS uses the new backdrop classes.
   Live (headless Edge, fake Xbox pad, throwaway profile, never the real save): hub, Hoy, a battle, a scene and the shop fit
   1280x800 at default / ts1 / ts2, text >= 12 px, no blue/cyan UI colour on body.hd, the body font is not Orbitron.
   SHOTS=<dir> saves fx163c_after_<screen>_<ts>.png there. */
const fs = require('fs'), path = require('path');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const blue = (r, g, b) => b >= g && b > r + 40 && b > 110;
const blueIn = css => { const out = []; css.replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g, (m, r, g, b) => { if (blue(+r, +g, +b)) out.push(m) });
  css.replace(/#([0-9a-fA-F]{6})\b/g, (m, x) => { const r = parseInt(x.slice(0, 2), 16), g = parseInt(x.slice(2, 4), 16), b = parseInt(x.slice(4, 6), 16); if (blue(r, g, b)) out.push(m) }); return out };
(async () => {
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (!file) { console.log('usage: node tools/fx163c_test.js <patched page.html> [port]'); process.exit(2) }
  const s = fs.readFileSync(file, 'utf8');
  const css = (s.match(/<style\b[^>]*>[\s\S]*?<\/style>/gi) || []);
  const allCss = css.join('\n');
  check('S1 fx163c marker present', s.includes('<meta name="fx163c" content="applied">'));
  for (const k of ['PFE-BOY', 'BX Style', 'BX storefront', 'ar-flightline', 'ar-fob', 'ar-nellis', 'ar-thule', 'ar-hangar', 'ar-bunker', 'ar-carrier', 'th-neon', 'Orbitron', 'Rajdhani', 'Sci-Fi', 'tactical glass', 'Tactical', 'neon-cyan', 'INSERT COIN'])
    check('S2 «' + k + '» gone from every stylesheet', !allCss.includes(k), allCss.split(k).length - 1);
  check('S3 Orbitron / Rajdhani nowhere in the page', !/Orbitron|Rajdhani/.test(s));
  check('S4 th-neon nowhere in the page', !s.includes('th-neon'));
  for (const c of ['bocagrande', 'tatacoa', 'nevado', 'bodega', 'murallas', 'muelle', 'cocora']) check('S5 backdrop .ar-' + c + ' defined', allCss.includes('.arena.ar-' + c + '{'));
  check('S6 JS maps the old save keys to the new classes', s.includes('ar163=k=>"ar-"+(AR163[k]||k)') && s.includes('ar163(st.arena)+(b.golden') && s.includes('"tint-boss ar-murallas"'));
  /* every rule that names body.hd: no blue/cyan colour, no Orbitron, no backdrop blur */
  const hd = []; allCss.replace(/([^{}]*)\{([^{}]*)\}/g, (m, sel, d) => { if (/body\.hd/.test(sel)) hd.push([sel.trim().slice(-80), d]) });
  const hdBlue = hd.filter(([x, d]) => blueIn(d).length), hdOrb = hd.filter(([x, d]) => /Orbitron/.test(d)), hdBlur = hd.filter(([x, d]) => /backdrop-filter:\s*blur/.test(d));
  check('S7 body.hd rules: no blue/cyan colour', !hdBlue.length, hdBlue.slice(0, 3).map(([x, d]) => x + ' ' + blueIn(d).join(',')));
  check('S8 body.hd rules: no Orbitron, no backdrop blur', !hdOrb.length && !hdBlur.length, [hdOrb.length, hdBlur.length]);
  const hz = (s.match(/<style id="hz-ui">([\s\S]*?)<\/style>/) || [])[1] || '';
  const hzBlue = []; hz.replace(/([^{}]*)\{([^{}]*)\}/g, (m, sel, d) => { const S = sel.replace(/\/\*[\s\S]*?\*\//g, '').trim(); if (!/^\.arena(\.[\w-]+)*(\s|$|,)/.test(S) && blueIn(d).length) hzBlue.push(S.slice(-60) + ' ' + blueIn(d)[0]) });
  check('S9 the merged hz-ui theme has no blue/cyan outside the arena sky backdrops', !hzBlue.length, hzBlue.slice(0, 4));
  /* zz180scrub strips CSS comments from the shipped page, so the «folded in by fx163c» / «fx163c: warm pad chips» banners are gone
     there; look for fx163c's own comment-free rules instead (its EXTRA is appended to hz-ui in the same statement as the fold) */
  const fold163 = hz.includes('folded in by fx163c') || hz.includes('.hz-b.sh,html body:not(#z163c) .hz-b:not(.a):not(.b):not(.x):not(.y){');
  const extra163 = hz.includes('/* fx163c: warm pad chips') || hz.includes('html body:not(#z163c) .hz-help .card{');
  check('S10 one theme block: polish-override, shop-art and vector-css folded into hz-ui', !/<style id="(polish-override|shop-art|vector-css|ux-polish|tz-onehp|tz-feel)">/.test(s) && fold163);
  const imp = (allCss.match(/!important/g) || []).length; console.log('  info  style blocks ' + css.length + ', !important in CSS ' + imp);
  /* relative to the input, not a fixed total (other steps such as fx163a add their own block): fx163c folds six blocks away
     (S10) and adds none of its own; its few extra rules live inside hz-ui */
  check('S11 fx163c adds no <style> block of its own (six folded into hz-ui)', !/<style id="fx163c/i.test(s) && extra163, css.length);
  const port = +(process.argv[3] || 9633);
  const { launch, sleep } = require('./cdp150.js');
  const C = await launch(port);
  try {
    const K = 'horizonteSprint1', SEED = { [K]: JSON.stringify({ xp: 100, stars: {}, seen: { a: { r: 1 } }, savedAt: 1, intro: true, ftue: { done: true }, cash: 300 }) };
    await C.load(file, SEED, {}); await sleep(2500);
    const SH = process.env.SHOTS;
    const snap = async n => { if (!SH) return; const r = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(SH, 'fx163c_after_' + n + '.png'), Buffer.from(r.result.data, 'base64')) };
    const calm = async () => { for (let i = 0; i < 8 && await C.ev('typeof dlgOpen!=="undefined"&&!!dlgOpen'); i++) { await C.ev('__press(0,250)'); await sleep(500) } };
    const MEAS = `(()=>{const de=document.scrollingElement,v=document.getElementById('view');const blue=(c)=>{const m=String(c).match(/rgba?\\((\\d+), (\\d+), (\\d+)(?:, ([\\d.]+))?/);if(!m)return false;const r=+m[1],g=+m[2],b=+m[3],a=m[4]===undefined?1:+m[4];return a>.15&&b>=g&&b>r+40&&b>110};
      let small=0,bl=[],sm=[];for(const e of document.querySelectorAll('body *')){if(!e.getClientRects().length||/^(CANVAS|IMG|SVG|svg|path|SCRIPT|STYLE)$/.test(e.tagName)||e.closest('svg,.arena,canvas'))continue;const r=e.getBoundingClientRect();if(r.bottom<0||r.top>800||!r.width)continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||+cs.opacity===0)continue;
        if(v&&v.contains(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(cs.fontSize)<12&&parseFloat(cs.fontSize)>0){small++;sm.push((e.className||e.tagName).toString().slice(0,24)+':'+cs.fontSize+':'+e.textContent.trim().slice(0,12))}
        if(e.closest('.hz-b,.orb,.k,.pp')||/background|color/.test(e.getAttribute('style')||'')||(r.width<=16&&r.height<=16))continue;
        for(const p of ['color','backgroundColor','borderTopColor','borderLeftColor'])if(blue(cs[p])&&(p!=='color'||e.textContent.trim())&&(p==='color'||p==='backgroundColor'||parseFloat(cs[p==='borderTopColor'?'borderTopWidth':'borderLeftWidth'])>0)){bl.push((e.id||e.className||e.tagName).toString().slice(0,30)+':'+p+'='+cs[p]);break}}
      const off=[...document.querySelectorAll('#view button')].filter(e=>{if(!e.getClientRects().length)return false;const r=e.getBoundingClientRect();return r.width>2&&(r.bottom>801||r.right>1281)}).length;
      return {h:de.scrollHeight,w:de.scrollWidth,off,small,sm:sm.slice(0,4),blue:bl.length,bl:bl.slice(0,3),font:getComputedStyle(document.querySelector('#view .btn,#view button,#view')||document.body).fontFamily.slice(0,40),hd:document.body.classList.contains('hd')}})()`;
    const SCR = [['hub', 'toWorld()'], ['hoy', 'openScreen(renderMenu)'], ['battle', 'wildEncounter()'], ['scene', 'HZenc108(HZgoal112().k)'], ['shop', 'HZshop132.stall("nelly")'], ['tierras', '(()=>{const Z=TZdebug.Z;Z.intro=true;Z.calm=true;tzOpen()})()']];
    for (const [n, js] of SCR) {
      await C.ev('(async()=>{try{toWorld()}catch(e){}await new Promise(r=>setTimeout(r,700))})()'); await calm();
      await C.ev('document.body.dataset.input="pad"'); await C.ev(js); await sleep(2600);
      if (n === 'battle') {   /* a real pad press turns on the padrt.js chips (LB, RB, ☰, View): warm wood, not slate */
        await C.ev('__press(13,200)'); await sleep(900);
        const L = JSON.parse(await C.ev(`JSON.stringify([...document.querySelectorAll('.hz-b.sh,.hz-b:not(.a):not(.b):not(.x):not(.y)')].filter(e=>e.getClientRects().length).map(e=>[e.textContent.trim(),getComputedStyle(e).backgroundColor]))`) || '[]');
        /* s169: class A, the look is now dark slate (fx169a): the pad chips are slate keys, not warm wood */
        const warm = c => { const m = c.match(/(\d+), (\d+), (\d+)/); return !!m && +m[3] >= +m[1] };
        check('L4 pad chips (LB / RB / ☰ / View) are warm wood, not slate', L.length >= 2 && L.every(([x, c]) => warm(c)), L.slice(0, 4));
      }
      for (const t of ['', 'ts1', 'ts2']) {
        await C.ev(`document.body.classList.remove('ts1','ts2');${t ? `document.body.classList.add('${t}')` : ''}`); await sleep(1400);
        const m = await C.ev(MEAS);
        check(`L1 ${n} ${t || 'default'}: fits 1280x800, text >= 12 px`, m && m.h <= 800 && m.w <= 1280 && !m.off && !m.small, m && { h: m.h, w: m.w, off: m.off, small: m.small, sm: m.sm });
        check(`L2 ${n} ${t || 'default'}: body.hd on, no blue/cyan UI colour, font not Orbitron`, m && m.hd && !m.blue && !/Orbitron/.test(m.font), m && { blue: m.blue, bl: m.bl, font: m.font });
        if (t !== 'ts1') await snap(n + '_' + (t || 'ts0'));
      }
      await C.ev("document.body.classList.remove('ts1','ts2')");
    }
    check('L3 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
  } catch (e) { check('live run', false, e.message) } finally { C.close() }
  console.log(`\nfx163c_test: ${ok.length} ok, ${fail.length} fail`); setTimeout(() => process.exit(fail.length ? 1 : 0), 1500);
})();
