/* fx141ui (s141): unslop pass + three feel fixes. Injected last (after fx134ui, before ui134_check). One override CSS block:
   hard 1-2px pixel shadows instead of glows and halos, no gradient on the area rule / cash pill, wood/parchment pills instead of
   cyan and gold, one 2px corner, 4px-grid padding, Pixelify Sans area title, nothing under 12 px, no emoji used as HUD chrome
   (picture-cue emoji in lessons stay). Runtime: scene end cards mark Libreta / Dilo de memoria as secondary for the pad
   (data-pd130b, so the first pad focus is the primary button), arrival at a person opens the greeting on the first A, and the
   navigation chip no longer cancels an arrived route. Usage: node tools/fx141ui.js [page.html] */
const fs = require('fs');
function patch(s) {
const need = (a, what) => { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; if (n !== 1) throw new Error('fx141ui: anchor "' + what + '" found ' + n + ' times, expected 1'); };
if (s.includes('<style id="fx141ui">') || s.includes('<script id="fx141ui-rt">')) throw new Error('fx141ui already applied');
if (!s.includes('<style id="fx134ui">') || !s.includes('<script id="fx134ui-rt">')) throw new Error('fx141ui: run after fx134ui');
need('</head>', '</head>');
const Z = 'html body:not(#u142):not(#v142)';
const INK = '#120b07', GOLD = '#e9b23c', CREAM = '#f4efe6';
const HARD = `0 0 0 2px ${INK},0 4px 0 2px ${INK}`;
const CSS = `
/* 1 area card: hard 2px pixel outline instead of an 18px halo; 2 title in the card face; 3 flat rule, 12 px tag */
${Z} .area99{text-shadow:0 2px 0 ${INK},0 -2px 0 ${INK},2px 0 0 ${INK},-2px 0 0 ${INK}!important}
html body:not(#u142):not(#v142):not(#w142) .a99n{font-family:"Pixelify Sans","Atkinson Hyperlegible",sans-serif!important;font-weight:700!important;font-size:32px!important;letter-spacing:.04em!important}
${Z} .a99l{height:4px!important;width:96px!important;margin:8px auto!important;background:${GOLD}!important;background-image:none!important;box-shadow:0 2px 0 ${INK}!important}
${Z} .a99new{font-size:12px!important;text-transform:none!important;letter-spacing:.04em!important;margin-bottom:4px!important}
/* 4 location pill: wood, not cyan glow; 5 cash pill: parchment, not gold gradient */
${Z} :is(#loc,#navloc,.loc){background:#2e2016!important;background-image:none!important;color:${CREAM}!important;border:2px solid ${INK}!important;box-shadow:0 3px 0 ${INK},inset 0 2px 0 rgba(255,225,170,.22)!important;border-radius:2px!important;padding:4px 12px!important}
${Z} .cashpill{background:#e8d9b0!important;background-image:none!important;color:#2a1606!important;border:2px solid ${INK}!important;border-radius:2px!important;padding:4px 12px!important;box-shadow:0 3px 0 ${INK},inset 0 2px 0 #f7efd2!important}
/* 6 next-step markers: the fx134 ring recipe instead of a pulsing glow, no blurry scale(1.25) */
${Z}.ob96-0 #obj72,${Z}.ob96-new #hudNext,${Z}.hz-route .hz-next-primary{box-shadow:0 0 0 2px ${INK},0 0 0 4px #f4c542,0 0 0 6px ${INK}!important}
/* 7 leftover glows and soft shadows -> hard pixel equivalents (.hz-pf ring and .win wood bevel keep their longer rules) */
${Z} .btn.gold,${Z} .btn.gold:hover{box-shadow:${HARD}}
${Z} .opt.ok{box-shadow:0 0 0 2px #5fb04a!important}
${Z} .opt.no{box-shadow:0 0 0 2px #c4503a!important}
${Z} :is(.bet.on,.boss,.arena.r98,.sp98){box-shadow:0 0 0 2px ${GOLD},0 0 0 4px ${INK}!important}
${Z} .bar.hp>i{box-shadow:none!important}
${Z} .stage{box-shadow:0 0 0 2px ${INK},0 0 0 4px #7a5434!important}
${Z} :is(#cheer55,.find117,#stop114 .in114,.o116 .p116){box-shadow:${HARD}!important}
${Z} .fin128 b{text-shadow:0 2px 0 ${INK}!important}
${Z} :is(.p129shine,#tz-root .tz-map .rg:focus){filter:none!important}
${Z} #tz-root .tz-map .rg:focus{outline:2px solid #ffe08a;outline-offset:2px}
/* 12 pad glyph hints: no drop-shadow halo */
${Z} .hz-chip{filter:none!important;text-shadow:0 2px 0 ${INK}}
/* 8 emoji used as HUD chrome: the words carry it (picture cues in lessons stay) */
${Z} :is(#cp124chip,#p122chip,#ai118chip,#obj72) .em76,${Z} .btn.q71>i.em76:first-child{display:none!important}
${Z} #ai118chip::before{content:"Misiones ";font-size:12px}
/* 9 padding on a 4px grid */
${Z} .btn{padding:8px 12px!important}
${Z} .btn.sm{padding:4px 12px!important}
${Z} .btn.q71{padding:12px 16px!important}
${Z} :is(#cp124chip,#p122chip,#ai118chip,#world .hud .chip){padding:4px 12px!important}
${Z} .hud.win{padding:8px 12px!important}
/* 10 one corner language: 2px (canvases keep theirs, the g72 dot stays round) */
${Z} :is(.loc,.hz-b,.hz-b.sh,.hz-b.x,.cashpill,.btn,details.win,.chip){border-radius:2px!important}
${Z} i.em76{border-radius:0!important}
/* 11 and B3 readability: nothing under 12 px; toast sub-lines, glyph chips, Libreta list; the objective box is smaller and sits top-left */
${Z} #obj72 .h96{font-size:12px!important;line-height:16px!important}
${Z} #card116 .en116{font-size:14px!important;opacity:.85!important}
${Z} #card116 .x116{font-size:12px!important;opacity:.75!important}
${Z} .hz-b{font-size:13px!important;min-width:1.7em!important;height:1.7em!important}
${Z} :is(.e108,#view .e108) :is(.small,.muted){font-size:13px!important;opacity:.9}
${Z} :is(.st116 small,.pad116 .k){font-size:12px!important}
${Z}.ob96-0 #obj72,${Z} #obj72{transform:none!important;left:12px!important;right:auto!important;top:calc(var(--hud63,54px) + 36px)!important;max-width:min(360px,34vw)!important;padding:8px 12px!important;gap:8px!important}
${Z} #obj72 #cont72{min-height:0!important;padding:4px 8px!important}`;

const RT = `(()=>{const D=document;
/* B1: scene end cards. Libreta and Dilo de memoria are secondary (the pad's first focus skips data-pd130b), so A lands on the primary button, or on Volver al barrio when nothing else is left */
const SEC='#lb108,#dl117,#nb48',mark=r=>{try{r.querySelectorAll(SEC).forEach(b=>b.setAttribute('data-pd130b','1'));
  r.querySelectorAll('#view button.btn').forEach(b=>{if(!b.hasAttribute('data-pd130b')&&/^\\s*(?:📓\\s*)?Libreta\\b/.test(b.textContent||''))b.setAttribute('data-pd130b','1')})}catch(_){}};
const v=D.getElementById('view');
/* synchronous (microtask), so the marks are on before the pad picks its first focus */
if(v){new MutationObserver(()=>mark(v)).observe(v,{childList:true,subtree:true});mark(v)}
/* B2: arrived at a person. The route stays 'ya llegaste' while they wander one step, so A faces them if they are next to you, and the nav chip (B) keeps the route instead of cancelling the greeting */
const navNpc=()=>{try{if(typeof st==='undefined'||!st||!st.nav||!st.nav.npc||typeof NPCS==='undefined')return null;const n=NPCS.find(x=>x.id===st.nav.npc);
  return n&&(typeof npcHere!=='function'||npcHere(n))&&Math.abs(n.x-P.x)+Math.abs(n.y-P.y)===1?n:null}catch(_){return null}};
try{if(typeof interact==='function'&&!interact.__v141){const i0=interact;const w=function(){try{if(!dlgOpen&&mode==='world'){const f=facing();if(!npcAt(f.x,f.y)){const n=navNpc();
  if(n){P.dir=n.x>P.x?'right':n.x<P.x?'left':n.y>P.y?'down':'up';autoWalk=false;return talkTo(n)}}}}catch(_){}return i0.apply(this,arguments)};w.__v141=1;interact=w}}catch(_){}
const nl=D.getElementById('navloc');
if(nl)nl.addEventListener('click',e=>{try{if(mode==='world'&&!dlgOpen&&!autoWalk&&navNpc()){e.stopImmediatePropagation();e.preventDefault();toast("Ya llegaste · toca A · You're here, press A")}}catch(_){}},true);
window.HZ141ui={navNpc,mark};
})();`;

const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx141ui: no </body>');
s = s.slice(0, i) + `<style id="fx141ui">${CSS}</style>\n<script id="fx141ui-rt">${RT}</script>\n` + s.slice(i);
s = s.replace('</head>', '<meta name="fx141ui" content="applied">\n</head>');
return s;
}
module.exports = { patch };
if (require.main === module) { const F = process.argv[2] || 'cur/emp.html'; fs.writeFileSync(F, patch(fs.readFileSync(F, 'utf8'))); console.log('fx141ui applied'); }
