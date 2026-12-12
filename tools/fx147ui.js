/* fx147ui (s147): Dre's pad / UI / visual fixes, injected right after fx145ui. One override <style> and one runtime <script>.
   0 padsync: the s145 pad code in tools/padrt.js (HUD chip slot, 150 ms mash guard, LB/RB section jumps, face-button guard) never reached the built page,
     because out/pre77.html is older than s145 and no step re-embeds padrt.js. This step copies those lines from tools/padrt.js into the page
     (exactly once each; skipped when the page already has them).
   1 pad chips (non-HUD) sit further up-left of their control, so they do not cover the label (padrt.js); HUD chips keep the s145 slot
   2 #view starts below the top HUD (hzTop) with a small gap
   3 emoji used as chrome (buttons with a label, panel titles, the overlay HUD line, toasts) is hidden; the overlay HUD stat icons become 8x8 pixel art;
     picture cues (.opt .q [lang] .pc76 ...) and icon-only buttons are never touched
   4 Ajustes toggle «Menos movimiento · Less motion»: st.lessMotion147 (old saves: off) + prefers-reduced-motion; no shake, flashes, press flash
   5 the step card says what X does after arrival, and X talks to the person you stand next to
   6 boss / quiz screens: a slim bar under the sticky header keeps the counter, the locks and the question in view once they scroll away
   7 toasts sit above the Etapa legend; the HUD place chip says «zona de Etapa N» (it is the zone's stage, not yours)
   Usage: node tools/fx147ui.js [page.html] */
const fs = require('fs');
function padSync(s) {
  if (s.includes('hud145')) return s;
  const src = fs.readFileSync(__dirname + '/padrt.js', 'utf8').split('\n');
  const sl = (a, from) => { const i = src.findIndex((l, k) => k >= (from || 0) && l.includes(a)); if (i < 0) throw new Error('fx147ui: padrt.js has no line with "' + a + '"'); return i; };
  const once = (a) => { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; if (n !== 1) throw new Error('fx147ui: page anchor "' + a.slice(0, 60) + '" found ' + n + ' times, expected 1'); return s.indexOf(a); };
  const lineAt = (i) => { const a = s.lastIndexOf('\n', i) + 1; let b = s.indexOf('\n', i); if (b < 0) b = s.length; return [a, b]; };
  const swapLine = (pageKey, newText) => { const [a, b] = lineAt(once(pageKey)); s = s.slice(0, a) + newText + s.slice(b); };
  /* chip css: the old .hz-chip line becomes the .hz-chip..hud rules of padrt.js */
  const c0 = sl('.hz-chip{position:fixed'), c1 = sl('.hz-legend{');
  swapLine('.hz-chip{position:fixed;transform:translate(-35%,-45%)', src.slice(c0, c1).join('\n'));
  swapLine('const pos = list.map(', src[sl('const pos = list.map(')]);
  swapLine('chips.innerHTML = pos.map(', src[sl('chips.innerHTML = pos.map(')]);
  /* mash guard block goes in front of the focus state line */
  const f0 = sl('s145: a mashed second A'), f1 = sl('try { new MutationObserver(ms', f0);
  { const i = once('  let focusEl = null, prev = {}'); s = s.slice(0, i) + src.slice(f0, f1 + 1).join('\n') + '\n' + s.slice(i); }
  /* LB/RB section jumps + the tab section focus replace the old two-line tabs() head */
  const t0 = sl('s145: a long page without tabs'), t1 = sl('  function tabs(step)', t0);
  let tE = t1; while (src[tE] !== '    return true; }') tE++;
  { const i = once('  function tabs(step)'), [a] = lineAt(i); const [, b1] = lineAt(s.indexOf('\n', i) + 1);
    s = s.slice(0, a) + src.slice(t0, tE + 1).join('\n') + s.slice(b1); }
  swapLine('            if (face !== undefined) {', src[sl('if (face !== undefined && !fresh145())')]);
  return s;
}

const Z = 'html body:not(#u147):not(#v147)';
const PAL = { d: '#2a1606', g: '#e9b23c', l: '#ffe08a', r: '#d2543c', o: '#f08a2c', y: '#ffd75e' };
const px = rows => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">' +
  rows.map((r, y) => [...r].map((c, x) => PAL[c] ? '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + PAL[c] + '"/>' : '').join('')).join('') + '</svg>') + '")';
const IC = {
  coin: ['..dddd..', '.dllggd.', 'dlgggggd', 'dlggdggd', 'dgggdggd', 'dggggggd', '.dggggd.', '..dddd..'],
  heart: ['.dd..dd.', 'drrddrrd', 'drlrrrrd', 'drrrrrrd', '.drrrrd.', '..drrd..', '...dd...', '........'],
  flame: ['...d....', '..dod.d.', '.dooodod', '.doyyood', 'dooyyyod', 'doyyyyod', '.dooood.', '..dddd..']
};
const U = {}; for (const k in IC) U[k] = px(IC[k]);
const ICON = 'display:inline-block!important;width:16px;height:16px;font-size:0!important;line-height:0!important;vertical-align:-3px;margin:0 2px;image-rendering:pixelated;background-size:16px 16px!important;background-repeat:no-repeat!important;background-position:center!important';
const top = (cp, k) => `${Z} #hzTop .em76[aria-label^="\\${cp}"]{${ICON};background-image:${U[k]}!important}`;
const CSS = `
/* 1 pad chips in the stage-3 HUD (13 pills, 1280 px): each slot is as wide as its chip (LT 36, RT 39, View 59, X/Y 22, menu 33) plus 4 left and 6 right, pills without a chip lose the old 36 px slot,
   side padding is 8 px and the Libreta counters (hIn50) step aside, so the whole row fits and the chips never cover a label */
html body[data-input=pad]:not(#u147):not(#w147) #world .hud :is(#tzBtn,#tpBtn,#ordersBtn,#nextBtn){padding-left:12px!important}
html body[data-input=pad]:not(#u147):not(#w147) #world .hud #hRing{padding-left:0!important}
html body[data-input=pad]:not(#u147):not(#w147) #world .hud :is(#cp124chip,#p122chip){padding-left:50px!important}
html body[data-input=pad]:not(#u147):not(#w147) #world .hud #ai118chip{padding-left:70px!important}
html body[data-input=pad]:not(#u147):not(#w147) #world .hud :is(#hudNext,#hudOrd){padding-left:32px!important}
html body[data-input=pad]:not(#u147):not(#w147) #world .hud #menuBtn{padding-left:44px!important}
html body[data-input=pad]:not(#u147):not(#w147) #world .hud :is(#hRing,#tzBtn,#tpBtn,#ordersBtn,#nextBtn).hz-pf{padding-left:30px!important}
html body[data-input=pad]:not(#u147):not(#w147) #world .hud :is(#hzWH,#hCash,#cp124chip,#p122chip,#ai118chip,#hudNext,#hudOrd,#tzBtn,#menuBtn){padding-right:6px!important}
html body[data-input=pad]:not(#u147):not(#w147) #world .hud #hIn50{display:none!important}
html body[data-input=pad]:not(#u147):not(#w147) #world .hud .row{gap:4px!important}
html body[data-input=pad]:not(#u147):not(#w147) #world .hud :is(#hzWH,#hCash){padding-left:6px!important;padding-right:6px!important}
/* 2 panels start below the top HUD (hzTop is fixed, 42 px tall, hidden only in onboarding stage 0): 48 px from the top, set from the first paint (the top115 class arrives up to 0.7 s later) */
html body.hz-screen:not(.ob96-0):not(#u147):not(#v147) #view{margin-top:48px!important;padding-top:14px!important}
/* 3 emoji chrome */
${Z} .emx147{display:none!important}
${top('2764', 'heart')}
${top('1FA99', 'coin')}
${top('1F4C5', 'flame')}
/* 4 less motion: shake, flashes, bobbing and the press flash stop; animation end events still fire */
html body.rm147:not(#u147) *,html body.rm147:not(#u147) *::before,html body.rm147:not(#u147) *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;animation-delay:0s!important;transition-duration:.001ms!important;transition-delay:0s!important;scroll-behavior:auto!important}
html body.rm147:not(#u147) .pr134{display:none!important}
/* 6 slim bar under the sticky header: counter, locks, question */
#bq147{position:fixed;left:50%;transform:translateX(-50%);width:min(1100px,calc(100% - 140px));z-index:45;display:none;align-items:center;gap:12px;box-sizing:border-box;padding:4px 12px;min-height:36px;background:#2b1f17;border:2px solid #120b07;border-top:0;box-shadow:0 3px 0 #120b07;color:#f5e6c8;font:700 14px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif}
#bq147.on{display:flex}
#bq147 .c{white-space:nowrap;color:#ffe08a}
#bq147 .k{display:inline-flex;gap:6px;flex:0 0 auto}
#bq147 .k .s132lk{padding:2px 6px}
#bq147 .k .s132lw,#bq147 .k .hz-gl{display:none}
#bq147 .t{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}
/* 7 toasts clear the Etapa legend (it sits 45-67 px above the bottom edge in the world) */
html body:not(.hz-screen):not(#u147):not(#v147) #toast126:not(.up126){bottom:76px!important}
/* the step card hint wraps inside the card */
${Z} #obj72 .h96{white-space:normal!important;overflow-wrap:anywhere}`;

const RT = `(()=>{const D=document;
/* 4. less motion: a saved setting (st.lessMotion147, absent in old saves = off) or the OS preference; every matchMedia('(prefers-reduced-motion: reduce)') the game asks, in JS, answers yes */
const mm0=window.matchMedia.bind(window);
const rmSet=()=>{try{return !!(typeof st!=='undefined'&&st&&st.lessMotion147)}catch(_){return false}};
const rmOn=()=>{try{return rmSet()||mm0('(prefers-reduced-motion: reduce)').matches}catch(_){return rmSet()}};
window.matchMedia=function(q){const m=mm0.apply(window,arguments);try{if(rmSet()&&/prefers-reduced-motion/.test(String(q))){const yes=!/no-preference/.test(String(q));return new Proxy(m,{get(t,k){if(k==='matches')return yes;const v=t[k];return typeof v==='function'?v.bind(t):v}})}}catch(_){}return m};
window.HZlessMotion147=rmOn;
const rmApply=()=>{try{if(D.body)D.body.classList.toggle('rm147',rmOn())}catch(_){}};
const rmRow=()=>{try{const v=D.getElementById('view');if(!v||v.querySelector('#rm147'))return;const a=v.querySelector('#s132voices')||v.querySelector('#s132style');if(!a)return;const it=a.closest('.item');if(!it)return;
  const on=rmSet();it.insertAdjacentHTML('afterend','<div class="item"><div><span>Menos movimiento</span><span class="hz-gl" data-l96="1">Less motion</span><div class="small muted">Sin sacudidas, destellos ni rebotes.<span class="hz-gl" data-l96="1">No screen shake, flashes or bobbing.</span></div></div><button class="btn sm" id="rm147" type="button" aria-label="Menos movimiento: '+(on?'sí':'no')+' · Less motion" aria-pressed="'+on+'">'+(on?'Sí':'No')+'</button></div>')}catch(_){}};
D.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#rm147');if(!b)return;e.preventDefault();e.stopImmediatePropagation();
  try{st.lessMotion147=!st.lessMotion147;if(typeof save==='function')save()}catch(_){}
  const on=rmSet();b.textContent=on?'Sí':'No';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label','Menos movimiento: '+(on?'sí':'no')+' · Less motion');rmApply()},true);
/* 3. emoji as chrome: hidden when the control has its own words (so icon-only buttons such as 🔊 keep their glyph) */
const CH='#view button,#view .btn,#view summary,#view h1,#view h2,#view h3,#view h4,#view .lbl,#view .pix,#view .nm,#view .pl,#view .cpPromise,#view .nxt,#sp126,#toast126,.toast,#navloc';
const KEEP='.opt,.q,[lang]:not(html),.pc76,.cue,.ln76,.arena,.scene-art';
const KEEPG=/^[\\u25B6\\u25C0\\u25B7\\u25C1\\u2714\\u2713\\u2717\\u2718\\u2715\\u2716\\u27A4\\u25BA\\u25C4\\u23F8\\u23F5\\u{1F50A}\\u{1F508}\\u{1F509}\\u{1F507}\\u{1F399}\\u{1F513}\\u{1F512}]/u;
const mark=()=>{try{D.querySelectorAll('.em76:not([data-x147])').forEach(e=>{e.setAttribute('data-x147','1');const h=e.closest(CH);if(!h||e.closest(KEEP)||KEEPG.test(e.textContent))return;
  const all=(h.textContent||'').replace(/\\s+/g,'').length;let em=0;h.querySelectorAll('.em76').forEach(x=>{em+=x.textContent.replace(/\\s+/g,'').length});if(all-em>=2)e.classList.add('emx147')})}catch(_){}};
/* 2. --hzt147 = the height of the top HUD while it shows */
const hz=()=>{try{const t=D.getElementById('hzTop'),h=t&&t.offsetHeight>0?Math.round(t.getBoundingClientRect().bottom):0;const r=D.documentElement;if(r.style.getPropertyValue('--hzt147')!==h+'px')r.style.setProperty('--hzt147',h+'px')}catch(_){}};
/* 5. the step card after arrival; X talks to the person you stand beside */
const HINT0='Toca X y te llevo hasta allá.',HINT1='Toca X para hablar con ';
const arrived=()=>{try{if(mode!=='world'||dlgOpen||autoWalk)return null;const n=window.HZ141ui&&HZ141ui.navNpc&&HZ141ui.navNpc();if(n)return n;const l=(D.getElementById('navloc')||{}).textContent||'';if(!/ya llegaste/.test(l))return null;const nm=(l.match(/>\\s*(.+?)\\s*·/)||[])[1];
  return NPCS.find(x=>(x.n===nm||x.name===nm)&&(typeof npcHere!=='function'||npcHere(x))&&Math.abs(x.x-P.x)+Math.abs(x.y-P.y)===1)||null}catch(_){return null}};
const card=()=>{try{const h=D.querySelector('#obj72 .h96');if(!h)return;const n=arrived(),t=h.textContent||'';
  if(n&&t.indexOf(HINT0)>=0)h.textContent=HINT1+(n.n||n.name)+'. · Press X to talk to '+(n.n||n.name)+'.';
  else if(!n&&t.indexOf(HINT1)===0)h.textContent=HINT0+' · Press X and I\\u2019ll walk you there.'}catch(_){}};
window.addEventListener('click',e=>{try{const b=e.target&&e.target.closest&&e.target.closest('#hudNext,#nextBtn,#obj72,[data-hz-next-fixed]');if(!b||!arrived())return;
  setTimeout(()=>{try{const n=arrived();if(n&&mode==='world'&&!dlgOpen&&!autoWalk)talkTo(n)}catch(_){}},70)}catch(_){}},true);
/* 6. slim quiz bar */
let bar=null;
const bq=()=>{try{const v=D.getElementById('view'),on=v&&mode==='screen'&&!v.hidden;const lb=on&&v.querySelector('.win.stack > .lbl + .q')&&v.querySelector('.win.stack > .lbl + .q').previousElementSibling;
  if(!lb){if(bar)bar.classList.remove('on');return}
  const q=lb.nextElementSibling,hd=v.querySelector(':scope > .stack > .row, :scope > .row'),hb=hd?Math.max(0,hd.getBoundingClientRect().bottom):0;
  if(!bar){bar=D.createElement('div');bar.id='bq147';bar.setAttribute('aria-hidden','true');D.body.appendChild(bar)}
  const hid=q.getBoundingClientRect().top>hb+4;
  if(hid){bar.classList.remove('on');return}
  const lk=v.querySelector('.s132locks'),words=[...q.querySelectorAll('.gl48')].map(x=>x.textContent).join(' ')||(q.textContent||'').trim();
  const html='<span class="c">'+lb.textContent.trim().replace(/[<>&]/g,'')+'</span>'+(lk?'<span class="k">'+lk.innerHTML+'</span>':'')+'<span class="t">'+words.replace(/[<>&]/g,'').slice(0,160)+'</span>';
  if(bar.dataset.h!==html){bar.dataset.h=html;bar.innerHTML=html}
  bar.style.top=hb+'px';bar.classList.add('on')}catch(_){}};
/* 7. the HUD place chip is the zone's stage */
const loc=()=>{try{const e=D.getElementById('loc');if(e&&/ · Etapa \\d/.test(e.textContent)&&e.textContent.indexOf('zona de')<0&&e.children.length===0)e.textContent=e.textContent.replace(/ · Etapa (\\d)/,' · zona de Etapa $1')}catch(_){}};
let q=0;const run=()=>{q=0;mark();rmRow();hz();card();loc();bq()};
try{new MutationObserver(()=>{if(!q)q=setTimeout(run,120)}).observe(D.body,{childList:true,subtree:true})}catch(_){}
addEventListener('scroll',bq,{passive:true,capture:true});addEventListener('resize',()=>{hz();bq()});
setInterval(()=>{rmApply();hz();card();loc();bq()},500);rmApply();run();
window.HZ147ui={run,rmOn};
})();`;

if (/<\/script/i.test(RT)) throw new Error('fx147ui: runtime contains a closing script tag');
new Function(RT);
function patch(s) {
  const need = (a, what) => { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; if (n !== 1) throw new Error('fx147ui: anchor "' + what + '" found ' + n + ' times, expected 1'); };
  if (s.includes('<style id="fx147ui">') || s.includes('<script id="fx147ui-rt">')) throw new Error('fx147ui already applied');
  if (!s.includes('<style id="fx145ui">') || !s.includes('<script id="fx145ui-rt">')) throw new Error('fx147ui: run after fx145ui');
  need('</head>', '</head>');
  s = padSync(s);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx147ui: no </body>');
  s = s.slice(0, i) + `<style id="fx147ui">${CSS}</style>\n<script id="fx147ui-rt">${RT}</script>\n` + s.slice(i);
  s = s.replace('</head>', '<meta name="fx147ui" content="applied">\n</head>');
  return s;
}
module.exports = { patch, CSS, RT };
if (require.main === module) { const F = process.argv[2] || 'cur/emp.html'; fs.writeFileSync(F, patch(fs.readFileSync(F, 'utf8'))); console.log('fx147ui applied'); }
