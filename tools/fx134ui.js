/* Fonts are the unmodified OFL TTFs in tools/fonts (licences alongside; Press Start 2P has a Reserved Font Name, so it is never subset or renamed).
   fx134ui (s134): indie polish pass. Embedded fonts (aliases cover hard-coded families), pixel focus cursor that keeps
   the fx101 bevel, pad press overlay, one wood panel language for s132/s133/p129 screens (states kept), emoji -> 8x8
   pixel icons, stepped toast. Injected last, before </body>. Usage: node tools/fx134ui.js [page.html] */
const fs = require('fs'), path = require('path');
const F = process.argv[2] || 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('<style id="fx134ui">')) throw new Error('fx134ui already applied');
if (!s.includes('<script id="fx132pets">')) throw new Error('fx134ui: run after fx133up');
if (!s.includes('<script id="fx133up">')) throw new Error('fx134ui: run after fx133up');
if (!s.includes('<script id="fx134gear">')) throw new Error('fx134ui: run after fx134gear');
if ((s.match(/<\/head>/g) || []).length !== 1) throw new Error('fx134ui: </head> count != 1');
const FD = path.join(__dirname, 'fonts'), NEED = ['PixelifySans.ttf', 'Atkinson-Regular.ttf', 'Atkinson-Bold.ttf', 'PressStart2P.ttf'];
const haveFonts = NEED.every(f => fs.existsSync(path.join(FD, f)));
const b64 = f => { const b = fs.readFileSync(path.join(FD, f)); if (b.length > 300e3) throw new Error('fx134ui: font too big ' + f); return b.toString('base64'); };
const face = (fam, f, w) => `@font-face{font-family:"${fam}";src:url(data:font/ttf;base64,${b64(f)}) format("truetype");font-weight:${w};font-display:block}`;
const Z = 'html body:not(#z134):not(#y134):not(#x134)', W = 'html body.pixmode.hd:not(#z134):not(#y134):not(#x134)';
let FONTS = '';
if (haveFonts) {
  const AR = 'Atkinson-Regular.ttf', AB = 'Atkinson-Bold.ttf';
  FONTS = [face('Pixelify Sans', 'PixelifySans.ttf', '400 700'), face('Atkinson Hyperlegible', AR, '100 599'),
    face('Atkinson Hyperlegible', AB, '600 900'), face('Press Start 2P', 'PressStart2P.ttf', '400'),
    /* aliases: hard-coded sci-fi families switch to the text face (they appear at small sizes too) */
    ...['Orbitron', 'Chakra Petch', 'Rajdhani'].flatMap(n => [face(n, AR, '100 599'), face(n, AB, '600 900')])].join('\n') + `
:root:root{--f-head:"Atkinson Hyperlegible",system-ui,sans-serif;--f-disp:var(--f-head);--f-pix:var(--f-head);--f-body:var(--f-head)}
${Z} :is(#view h1.pix,#view h2.pix){font-family:"Pixelify Sans","Atkinson Hyperlegible",sans-serif!important;letter-spacing:.04em!important}
${Z} #view h2.pix{font-size:16px!important}`;
  const before = s.length;
  s = s.replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>\r?\n?/g, '');
  if (s.length === before) throw new Error('fx134ui: Google font links not found (moved?)');
  if (/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(s)) throw new Error('fx134ui: a web font reference remains');
} else console.warn('fx134ui: WARNING tools/fonts/*.ttf missing, P1 skipped (see plan P1); P2-P5 applied');

const BEVEL = 'inset 0 2px 0 rgba(255,225,170,.22),inset 0 -3px 0 rgba(0,0,0,.28)';
const CARDS = ':is(.s132shcard,.s132ptcard,.s133card,.p129card)';
const CSS = `${FONTS}
/* P2 focus: hard pixel ring, no glow; buttons keep their bevel and depth */
${Z} .hz-pf{outline:2px solid #120b07!important;outline-offset:2px!important;box-shadow:0 0 0 4px #ffe08a,0 0 0 6px #120b07!important}
${W} :is(.btn,.opt).hz-pf{outline:none!important;box-shadow:0 0 0 2px #120b07,0 0 0 4px #ffe08a,0 0 0 6px #120b07,0 6px 0 5px #120b07,${BEVEL}!important}
${W} .opt.hz-pf{translate:4px 0}
.pr134{position:fixed;z-index:2147483000;pointer-events:none;background:rgba(18,11,7,.22);
  box-shadow:inset 0 4px 0 rgba(0,0,0,.45),inset 0 0 0 2px #ffe08a;animation:pr134 .12s steps(2) both}
@keyframes pr134{to{opacity:0}}
/* pad battle badges: fx126 (2 ids) re-sized the orb text, so pad mode showed "AA"; hide the text, ::after shows the face button */
html body[data-input=pad]:not(#z134):not(#y134):not(#x134) .bt .opts.orbs>.orbopt .orb{font-size:0!important}
/* battle grid: fx126 made the empty .acc-tools row full width, which pushed the question and options below the arena */
html body:not(#z134):not(#y134):not(#x134) #view .stack.bt>.acc-tools{grid-column:2!important}
/* the map tip card must not cover battle questions */
html body:has(#view .stack.bt):not(#z134):not(#y134):not(#x134) #card116{display:none!important}
/* P3 one panel language; state classes keep their own border/shadow/background */
${W} ${CARDS},${W} #card116{border-radius:0!important}
${W} ${CARDS}:not(.on):not(.deal){border-color:var(--wood0)!important}
${W} ${CARDS}:not(.ley),${W} #card116{background:linear-gradient(180deg,#43301f,#2e2016)!important}
${W} ${CARDS}:not(.wish):not(.on){box-shadow:inset 0 0 0 2px var(--rim)!important}
${W} ${CARDS}:is(.on,.deal){border-width:3px!important}
${W} #card116{border-color:transparent!important;box-shadow:0 0 0 2px var(--wood0),inset 0 0 0 2px var(--rim)!important}
${W} :is(.s132shopt,.s132shitem,.p129chip,.s133tag,.s133sm,.s132shnew){border-radius:2px!important}
/* P4 pixel icons: fixed 16px = exact 2x of 8x8 art; the emoji stays inside (font-size:0) so textContent is unchanged */
.px134{display:inline-block;width:16px;height:16px;vertical-align:-3px;font-size:0;line-height:0;overflow:hidden;
  background:center/16px 16px no-repeat;image-rendering:pixelated;margin:0 2px}
/* P5 stepped toast */
${W} #card116{color:#f5e6c8;animation:in134 .18s steps(3) both}
${Z} #card116 .hz-b{display:inline-flex!important;width:auto!important;vertical-align:middle}
@keyframes in134{from{transform:translateY(-12px)}to{transform:none}}
@media (prefers-reduced-motion:reduce){${Z} .opt.hz-pf{translate:none}${W} #card116{animation:none}}`;

const RT = `(()=>{const D=document;
/* fonts: canvas text needs the faces loaded before the next draw */
if(${haveFonts})Promise.all(['12px "Press Start 2P"','16px "Pixelify Sans"','12px "Atkinson Hyperlegible"'].map(f=>D.fonts.load(f).catch(()=>0)))
  .then(()=>dispatchEvent(new Event('resize')));
/* P2 pad press: el.click() never triggers :active, and handlers often re-render the button in the same task.
   So draw a separate overlay at the button's rect on <body>; a re-render can't remove it. */
const pr134=b=>{if(D.body.dataset.input!=='pad'||!b)return;const r=b.getBoundingClientRect();if(!r.width||!r.height)return;const o=D.createElement('div');o.className='pr134';
  o.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
  o.addEventListener('animationend',()=>o.remove());setTimeout(()=>o.remove(),400);D.body.appendChild(o)};
D.addEventListener('click',e=>pr134(e.target&&e.target.closest&&e.target.closest('.btn,.opt,button')),true);
/* the pad answers a battle question with answer(face) and never clicks the option, so flash that option here (s135) */
try{if(typeof answer==='function'){const f=answer;answer=function(k){try{if(typeof battle!=='undefined'&&battle&&battle.phase==='q')pr134(D.querySelector('.opt[data-k="'+(k|0)+'"]:not([disabled])'))}catch(_){}return f.apply(this,arguments)}}}catch(_){}
/* P4 emoji -> 8x8 pixel icons */
const PAL={d:'#2a1606',g:'#e9b23c',l:'#ffe08a',b:'#4aa3df',w:'#f5e6c8',k:'#1d4f73'};
const svg=rows=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">'+
  rows.map((r,y)=>[...r].map((c,x)=>PAL[c]?'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+PAL[c]+'"/>':'').join('')).join('')+'</svg>')+'")';
const IC={'💰':['..dddd..','.dllggd.','dlgggggd','dlggdggd','dgggdggd','dggggggd','.dggggd.','..dddd..'],
 '⭐':['...dd...','..dlgd..','ddlgggdd','dlgggggd','.dggggd.','.dggggd.','dgd..dgd','dd....dd'],
 '🐟':['........','.kk...k.','kbbbk.kk','bwdbbbbk','bbbbbbbk','kbbbk.kk','.kk...k.','........'],
 '💬':['.dddddd.','dwwwwwwd','dwddddwd','dwwwwwwd','dwddwwwd','.dddddd.','.dd.....','d.......']};
const BG={};for(const k in IC)BG[k]=svg(IC[k]);const SRC='('+Object.keys(IC).join('|')+')\\uFE0F?',RX=new RegExp(SRC,'g'),RX1=new RegExp(SRC);
function swap(root){if(!root)return;const tw=D.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;
  return !p||p.closest('script,style,textarea,.px134')||!RX1.test(n.data)?2:1}});const hit=[];let n;while((n=tw.nextNode()))hit.push(n);
  for(const t of hit){RX.lastIndex=0;const f=D.createDocumentFragment();let i=0,m;while((m=RX.exec(t.data))){f.append(t.data.slice(i,m.index));
    const e=D.createElement('i');e.className='px134';e.setAttribute('aria-hidden','true');e.style.backgroundImage=BG[m[1]];e.textContent=m[0];f.append(e);i=RX.lastIndex}
    f.append(t.data.slice(i));t.replaceWith(f)}}
let q=0;const run=()=>{q=0;swap(D.getElementById('view'));swap(D.getElementById('card116'))};
new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run)}).observe(D.body,{childList:true,subtree:true});run();})();`;

const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx134ui: no </body>');
s = s.slice(0, i) + `<style id="fx134ui">${CSS}</style>\n<script id="fx134ui-rt">${RT}</script>\n` + s.slice(i);
s = s.replace('</head>', `<meta name="fx134ui" content="${haveFonts ? 'fonts' : 'nofonts'}">\n</head>`);
fs.writeFileSync(F, s); console.log('fx134ui applied' + (haveFonts ? '' : ' (no fonts)'));
