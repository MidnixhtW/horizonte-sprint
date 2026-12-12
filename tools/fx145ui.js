/* fx145ui (s145): Dre's pad / UI / visual fixes, injected right after fx141ui (before ui134_check). One override <style> and one runtime <script>:
   1 pad glyph chips in the top HUD sit in a reserved slot inside their pill (padrt.js puts the chip there), not over FP / Misiones / Menú
   2 HUD sub-labels (Menú / Siguiente paso ...) 12 px, the ui96 rule was 10 px
   3 Ajustes «Inglés · English»: the chosen option is a gold slab with a heavy border and a ✓ (not colour alone) + aria-pressed
   4 emoji used as chrome (top HUD, toasts, panel titles, section labels) is hidden, HUD stat icons become 8x8 pixel art; picture cues in lessons,
     options, questions and anything with lang= are never touched (the Libreta legend keeps its marks: the rows use the same ones)
   5 world canvas: it was sized once while the stage was narrower and stayed 1126 px wide inside a 1238 px stage (dead black strip);
     a ResizeObserver on #stage re-runs sizeCanvas (whole-number scale kept)
   6 🔊 replay buttons on the debrief and the stop card are secondary for the pad (first focus lands on the continue button)
   Usage: node tools/fx145ui.js [page.html] */
const fs = require('fs');
function patch(s) {
const need = (a, what) => { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; if (n !== 1) throw new Error('fx145ui: anchor "' + what + '" found ' + n + ' times, expected 1'); };
if (s.includes('<style id="fx145ui">') || s.includes('<script id="fx145ui-rt">')) throw new Error('fx145ui already applied');
if (!s.includes('<style id="fx141ui">') || !s.includes('<script id="fx141ui-rt">')) throw new Error('fx145ui: run after fx141ui');
need('</head>', '</head>');
const Z = 'html body:not(#u145):not(#v145)';
const PAL = { d: '#2a1606', g: '#e9b23c', l: '#ffe08a', r: '#d2543c', o: '#f08a2c', y: '#ffd75e', p: '#e8d9b0', w: '#f5e6c8', b: '#4aa3df' };
const px = rows => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">' +
  rows.map((r, y) => [...r].map((c, x) => PAL[c] ? '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + PAL[c] + '"/>' : '').join('')).join('') + '</svg>') + '")';
const IC = {
  coin: ['..dddd..', '.dllggd.', 'dlgggggd', 'dlggdggd', 'dgggdggd', 'dggggggd', '.dggggd.', '..dddd..'],
  heart: ['.dd..dd.', 'drrddrrd', 'drlrrrrd', 'drrrrrrd', '.drrrrd.', '..drrd..', '...dd...', '........'],
  flame: ['...d....', '..dod.d.', '.dooodod', '.doyyood', 'dooyyyod', 'doyyyyod', '.dooood.', '..dddd..'],
  scroll: ['.dddddd.', 'dppppppd', '.dpddddd', '.dppppd.', '.dpddpd.', '.dppppd.', 'dppppppd', '.dddddd.'],
  clap: ['dwdwdwdd', 'dddddddd', 'dppppppd', 'dpdppdpd', 'dppppppd', 'dpdddppd', 'dppppppd', 'dddddddd'],
  hand: ['..d.d.d.', '.dpdpdpd', '.dpdpdpd', '.dppppdd', 'dpppppd.', '.dppppd.', '..dppd..', '..dddd..'],
  talk: ['.dddddd.', 'dwwwwwwd', 'dwddddwd', 'dwwwwwwd', 'dwddwwwd', '.dddddd.', '.dd.....', 'd.......']
};
const U = {}; for (const k in IC) U[k] = px(IC[k]);
const ICON = `display:inline-block!important;width:16px;height:16px;font-size:0!important;line-height:0!important;vertical-align:-3px;margin:0 2px;image-rendering:pixelated;background-size:16px 16px!important;background-repeat:no-repeat!important;background-position:center!important`;
const em = (cp, k) => `${Z} #world .hud .em76[aria-label^="\\${cp}"]{${ICON};background-image:${U[k]}!important}`;
const CSS = `
/* 1 pad chips: own slot inside the HUD pill (the chip is drawn at left+4 by padrt.js; the label starts after the slot) */
html body[data-input=pad]:not(#u145):not(#w145) #world .hud :is(#hudNext,#hudOrd,#menuBtn,#nextBtn,#ordersBtn,#hRing,#tzBtn,#tpBtn){padding-left:36px!important}
html body[data-input=pad]:not(#u145):not(#w145) #world .hud :is(#cp124chip,#p122chip){padding-left:54px!important}
html body[data-input=pad]:not(#u145):not(#w145) #world .hud #ai118chip{padding-left:72px!important}
/* 2 HUD button sub-lines: 12 px floor (ui96 sets 10 px with three ids; this has three too and comes later) */
html body:not(#u145) #world .hud :is(#hudNext,#hudOrd,#tzBtn,#menuBtn,#tpBtn).btn>.hz-gl{font-size:12px!important}
/* 3 Ajustes English mode: chosen option = gold slab, 3px ink border, check mark; the others stay wood */
html body:not(#u145):not(#v145) #en72 .row .btn.on72{background:#ffe08a!important;background-image:none!important;color:#1a1200!important;border:3px solid #120b07!important;font-weight:700!important}
html body:not(#u145):not(#v145) #en72 .row .btn.on72::before{content:"\\2713\\00a0";font-weight:700}
/* 4 emoji chrome: hidden (the words carry it); picture cues in lessons, options, questions and lang= text stay */
${Z} #world .hud .em76,${Z} #toast126 .em76,${Z} #view :is(h1,h2,h3,.lbl) .em76:not(.opt .em76,.q .em76,[lang]:not(html) .em76){display:none!important}
${Z} #hCash::before{content:"";display:inline-block;width:16px;height:16px;vertical-align:-3px;margin-right:4px;image-rendering:pixelated;background:${U.coin} center/16px 16px no-repeat}
${em('2764', 'heart')}
${em('1F525', 'flame')}
${em('1F4DC', 'scroll')}
${em('1F3AC', 'clap')}
${em('270B', 'hand')}
${em('1F5E3', 'talk')}`;

const RT = `(()=>{const D=document;
/* 6: 🔊 replays on the debrief / stop card are secondary buttons for the pad (fx141ui does Libreta and Dilo de memoria) */
const SEC='[data-inf],#stop114 [data-k=hear]',mk=()=>{try{D.querySelectorAll(SEC).forEach(b=>{if(!b.hasAttribute('data-pd130b'))b.setAttribute('data-pd130b','1')})}catch(_){}};
/* 3: aria-pressed on the English mode buttons */
const ar=()=>{try{D.querySelectorAll('#en72 [data-en72]').forEach(b=>{const v=b.classList.contains('on72')?'true':'false';if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v)})}catch(_){}};
const run=()=>{mk();ar()};
try{new MutationObserver(run).observe(D.body,{childList:true,subtree:true});run()}catch(_){}
/* 5: the canvas was sized once while the stage was narrower; re-run the game's own sizeCanvas whenever the stage width and the canvas width disagree */
const fit=()=>{try{if(typeof mode==='undefined'||mode!=='world'||typeof sizeCanvas!=='function')return;const s=D.getElementById('stage'),c=D.getElementById('cv');if(!s||!c)return;
  const w=s.clientWidth,cw=parseFloat(c.style.width)||c.clientWidth;if(w>8&&Math.abs(w-cw)>2){window.HZszK=null;sizeCanvas()}}catch(_){}};
try{const s=D.getElementById('stage');if(s&&window.ResizeObserver)new ResizeObserver(fit).observe(s)}catch(_){}
addEventListener('resize',fit);fit();
window.HZ145ui={fit,run};
})();`;

if (/<\/script/i.test(RT)) throw new Error('fx145ui: runtime contains a closing script tag');
new Function(RT);
const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx145ui: no </body>');
s = s.slice(0, i) + `<style id="fx145ui">${CSS}</style>\n<script id="fx145ui-rt">${RT}</script>\n` + s.slice(i);
s = s.replace('</head>', '<meta name="fx145ui" content="applied">\n</head>');
return s;
}
module.exports = { patch };
if (require.main === module) { const F = process.argv[2] || 'cur/emp.html'; fs.writeFileSync(F, patch(fs.readFileSync(F, 'utf8'))); console.log('fx145ui applied'); }
