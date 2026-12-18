/* fx164f (s164 package F: visual leftovers, small UX, economy). Build-time half; the runtime is tools/fx164f_rt.js.
   Visual (Review UI F4, F8, F9, F10):
   - the warm theme pass (fx163c warmCss) now also covers the colours defined outside hz-ui: the ui107 «pro» block (teal answer /
     pager buttons; the button gradient becomes flat wood), the Tierras tz-css and tz72 blocks (cyan glow, navy panels), the navy
     picture tiles of pics75 / pics76, and the old neon theme's navy --line (bark box border, KO table rules, many outlines);
   - the Las Tierras map: warm land, dusk sea, gold labels; locked «???» labels hidden (they overlapped); the map labels, the map
     HUD chips and the bottom legend follow ts1 / ts2;
   - dashboard tiles: the Spanish label is larger than its English line; the one-off inline Cinzel font on «Las Tierras» is gone;
   - story page («Escucha» reading): the lines sit in two columns so the page fits 800 px at all three text sizes.
   UX (Dre S8): «atrapados» / Gremlin Dex counts only real catches (the phrase Collection Dex shares st.dex; its entries are objects,
   a catch is a number); secrets wait while the auto-walk runs; the Libreta trip wallet is labelled as the trip budget.
   Economy (Review game F4, F7): luck-game prizes cut like every other income; the check-in, friendship and favour payouts that
   bypass gainCash go through HZpay164f; street surprises go through the HZsur164f gate (<= 3 a session, >= 5 min apart).
   Every anchor must match exactly the given count. Refuses to apply twice. Usage: node tools/fx164f.js [page.html] */
const fs = require('fs'), path = require('path');
const { warmCss } = require('./fx163c.js');
const MARK = '<meta name="fx164f" content="applied">';
const ZB = 'html body:not(#z164f)';
function cnt(s, a) { return s.split(a).length - 1 }
function rep(s, a, b, n) { const k = cnt(s, a); if (k !== (n || 1)) throw new Error('fx164f: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + String(a).slice(0, 80)); return s.split(a).join(b) }
/* warm a region that starts at `open` and ends at the next `close` */
function warmRegion(s, open, close, pre) {
  if (cnt(s, open) !== 1) throw new Error('fx164f: region ' + open.slice(0, 50) + ' found ' + cnt(s, open) + 'x');
  const a = s.indexOf(open) + open.length, b = s.indexOf(close, a); if (b < 0) throw new Error('fx164f: region end ' + close);
  let body = s.slice(a, b); if (pre) body = pre(body); return s.slice(0, a) + warmCss(body) + s.slice(b) }
const WOOD = '#4A3222', PANEL = '#2A1F1A', LINE = '#5A3D28', CREAM = '#F6EEDF', GOLD = '#E9B23C';
const CSS = `<style id="fx164f">
/* the old neon UI theme still writes a navy --line on <html>: warm wood line everywhere */
html:root:not(#z164f),${ZB}{--line:${LINE}!important}
/* pager buttons (HZpage157): flat wood, no teal gradient */
${ZB} .hz157bar .hz157p,${ZB} .hz157bar .hz157n{background:${WOOD}!important;background-image:none!important;border-color:rgba(255,224,138,.45)!important;color:${CREAM}!important}
${ZB} .hz157bar .hz157p:disabled,${ZB} .hz157bar .hz157n:disabled{background:${PANEL}!important;opacity:.55}
/* map HUD chips, place tags and the bottom legend follow the text size */
html body.ts1:not(#z164f):not(#y164f):not(#x164f):not(#w164f) #world .hud #cp124chip{font-size:18px!important}
html body.ts2:not(#z164f):not(#y164f):not(#x164f):not(#w164f) #world .hud #cp124chip{font-size:20px!important}
html body.ts1:not(#z164f):not(#y164f):not(#x164f):not(#w164f) #world .hud .chip:not(#cp124chip),html body.ts1:not(#z164f):not(#y164f):not(#x164f):not(#w164f) #world .hud .hz-gl,html body.ts1:not(#z164f):not(#y164f):not(#x164f) #lvLegend,html body.ts1:not(#z164f):not(#y164f):not(#x164f) #lvLegend *{font-size:14px!important}
html body.ts2:not(#z164f):not(#y164f):not(#x164f):not(#w164f) #world .hud .chip:not(#cp124chip),html body.ts2:not(#z164f):not(#y164f):not(#x164f):not(#w164f) #world .hud .hz-gl,html body.ts2:not(#z164f):not(#y164f):not(#x164f) #lvLegend,html body.ts2:not(#z164f):not(#y164f):not(#x164f) #lvLegend *{font-size:16px!important}
html body.ts1:not(#z164f):not(#y164f):not(#x164f):not(#w164f) #world .hud #hudNext{font-size:16px!important}
html body.ts2:not(#z164f):not(#y164f):not(#x164f):not(#w164f) #world .hud #hudNext{font-size:18px!important}
html body.ts1:not(#z164f) #stage .loc{font-size:15px!important}
html body.ts2:not(#z164f) #stage .loc{font-size:17px!important}
/* while the auto-walk runs, the objective card's «Toca X y te llevo» line is stale */
html body.aw164f:not(#z164f) #obj72 .t72>span{display:none!important}
/* Las Tierras map: warm land and dusk sea, readable gold labels; labels follow ts1 / ts2; locked «???» labels hidden */
${ZB} #tz-root svg.tz-map #tzSea stop:first-child{stop-color:#2f4a3c!important}
${ZB} #tz-root svg.tz-map #tzSea stop:last-child{stop-color:#1c2a22!important}
${ZB} #tz-root svg.tz-map #tzFog stop{stop-color:#4a3a2a!important}
${ZB} #tz-root svg.tz-map polygon{fill:#3a2a1c!important;stroke:#7a5a34!important}
${ZB} #tz-root svg.tz-map path[stroke="#1d4a6e"],${ZB} #tz-root svg.tz-map path[stroke="#1f4a66"]{stroke:#7a8a5a!important}
${ZB} #tz-root svg.tz-map text.fs126[fill="#2f6a92"]{fill:#d9c9a0!important}
${ZB} #tz-root svg.tz-map text.fs126[fill="#2c3040"],${ZB} #tz-root svg.tz-map text.fs126[fill="#1d3550"]{fill:#b89a6a!important}
${ZB} #tz-root svg.tz-map circle.ring[fill="#141621"]{fill:${PANEL}!important;stroke:${LINE}!important}
${ZB} #tz-root svg.tz-map text.fs126[fill="#5a5f72"],${ZB} #tz-root svg.tz-map text.fs126[fill="#555"]{fill:#a8957a!important}
${ZB} #tz-root svg.tz-map g.rg[aria-label$="(locked)"] text:not([text-anchor="middle"]){display:none}
html body.ts1:not(#z164f) #tz-root svg.tz-map text.fs126{font-size:13.5px!important}
html body.ts2:not(#z164f) #tz-root svg.tz-map text.fs126{font-size:15px!important}
/* the two region names ran off the map edge: smaller user size (12.6 px on screen at every text size), no letter-spacing */
html body:not(#z164f):not(#y164f) #tz-root svg.tz-map text.fs126:is([x="226"],[x="210"]){font-size:9px!important;letter-spacing:0!important}
/* the map shrinks at larger text sizes (scale about 1.4 / 1.23 / 0.93): sizes chosen so they stay >= 12 px on screen */
html body.ts1:not(#z164f):not(#y164f) #tz-root svg.tz-map text.fs126:is([x="226"],[x="210"]){font-size:10px!important}
html body.ts1:not(#z164f):not(#y164f) #tz-root svg.tz-map text.fs126[x="226"]{transform:translateX(-12px)}
html body.ts2:not(#z164f):not(#y164f) #tz-root svg.tz-map text.fs126:is([x="226"],[x="210"]){font-size:13.5px!important}
html body.ts2:not(#z164f):not(#y164f) #tz-root svg.tz-map text.fs126[x="226"]{transform:translateX(-40px)}
html body.ts2:not(#z164f):not(#y164f) #tz-root svg.tz-map text.fs126[x="210"]{transform-box:view-box;transform-origin:210px 300px;transform:translate(-14px,-30px) rotate(72deg)}
/* dashboard and menu tiles: the Spanish label is larger than its English line */
${ZB} #view #dash70 button:has(>.hz-gl),${ZB} #view button[data-hub126]:has(>.hz-gl){font-size:max(15px,1em)!important}
${ZB} #view #dash70 button>.hz-gl,${ZB} #view button[data-hub126]>.hz-gl{font-size:.82em!important}
${ZB} #view #tzMenuBtn{font-family:inherit!important;letter-spacing:normal!important}
/* story page (Escucha reading): two columns of lines so it fits 800 px without scrolling */
${ZB} #view .win.stack:has(>.ci-line){display:block!important;columns:2;column-gap:18px}
${ZB} #view .win.stack:has(>.ci-line)>.ci-line{break-inside:avoid;margin:0 0 4px}
html body.ts2:not(#z164f) #view .win.stack:has(>.ci-line)>.ci-line .ci57pic{width:30px!important;height:30px!important}
html body.ts2:not(#z164f):not(#y164f) #view>.stack:has(>.win>.ci-line){row-gap:5px!important;gap:5px!important}
html body.ts2:not(#z164f):not(#y164f) #view .win.stack:has(>.ci-line){padding-top:8px!important;padding-bottom:6px!important}
html body.ts2:not(#z164f):not(#y164f) #view .win.stack:has(>.ci-line)>.ci-line{margin:0 0 1px!important}
/* campaign step end: result card */
${ZB} #cpRoot .r164f{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:4px 0}
${ZB} #cpRoot .r164f .k164f{display:flex;flex-direction:column;align-items:center;min-width:150px;padding:8px 12px;border:2px solid ${LINE};border-radius:8px;background:rgba(233,178,60,.08)}
${ZB} #cpRoot .r164f .k164f b{font-size:20px;color:${GOLD}}
${ZB} #cpRoot .r164f .k164f span{font-size:14px}
${ZB} #cpRoot .r164f .k164f .en154{font-size:12px;opacity:.75}
/* Campaña day: done rows read as done */
${ZB} #cpRoot .cpStep.done{border-left:4px solid #5BB06A}
</style>`;
function patch(s, rt) {
  if (s.includes(MARK)) throw new Error('fx164f already applied');
  if (/Math\.random/.test(rt)) throw new Error('fx164f: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx164f: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx164f: runtime contains a closing script tag');
  new Function(rt);
  /* ---- warm the colours defined outside hz-ui ---- */
  s = warmRegion(s, "const pro=document.createElement('style');\npro.textContent=`", '`', b =>
    rep(b, 'background:linear-gradient(180deg,#213842,#172a32)!important', 'background:' + WOOD + '!important'));
  s = warmRegion(s, 'document.head.insertAdjacentHTML("beforeend",`<style id="tz-css">', '</style>');
  s = warmRegion(s, 'document.head.insertAdjacentHTML("beforeend",`<style id="tz72">', '</style>');
  s = rep(s, 'background-color:#141826;box-shadow:0 0 0 1px rgba(255,255,255,.12)', 'background-color:' + PANEL + ';box-shadow:0 0 0 1px rgba(255,224,138,.18)', 2);
  /* ---- dashboard: the one-off Cinzel font on «Las Tierras» ---- */
  s = rep(s, 'b.style.cssText="font-family:Cinzel,Georgia,serif;letter-spacing:.06em";', '');
  /* ---- «atrapados» / Dex: only real catches (numbers), not the phrase Collection Dex entries (objects) ---- */
  s = rep(s, 'Object.keys(st.dex).length', 'Object.keys(st.dex).filter(k=>typeof st.dex[k]==="number").length', 9);
  /* ---- secrets: never interrupt the auto-walk ---- */
  s = rep(s, 'setInterval(()=>{if(typeof mode==="undefined"||mode!=="world"||dlgOpen||!P)return;const s=SEC_AT[',
    'setInterval(()=>{if(typeof mode==="undefined"||mode!=="world"||dlgOpen||!P||(typeof autoWalk!=="undefined"&&autoWalk))return;const s=SEC_AT[');
  /* ---- trip wallet: clearly the trip budget, not the game pesos ---- */
  s = rep(s, '<div class="lbl">👛 Billetera · Wallet</div>',
    '<div class="lbl">👛 Plata del viaje · Trip money</div><div class="small muted">Para las escenas de Cartagena, con precios reales. No es la plata del juego. <span class="en154">For the Cartagena scenes at real prices; not your game pesos.</span></div>');
  /* ---- economy: payouts that bypass gainCash ---- */
  s = rep(s, 'if(st.chk.n>=3&&!st.chk.paid){st.chk.paid=true;st.cash+=100;', 'if(st.chk.n>=3&&!st.chk.paid){st.chk.paid=true;st.cash+=(window.HZpay164f?HZpay164f(100):100);');
  s = rep(s, 'if(lv===2)st.cash+=40;', 'if(lv===2)st.cash+=(window.HZpay164f?HZpay164f(40):40);');
  s = rep(s, 'else st.cash+=200}', 'else st.cash+=(window.HZpay164f?HZpay164f(200):200)}');
  s = rep(s, 'const pay=st.rep.lead>=70?80:40;st.cash+=pay;', 'const pay=st.rep.lead>=70?80:40;st.cash+=(window.HZpay164f?HZpay164f(pay):pay);');
  /* luck games: prizes cut like the rest (no stakes exist any more: tickets and plays are free or earned) */
  s = rep(s, 'CH_ONE=12,CH_JP=300', 'CH_ONE=2,CH_JP=30');
  s = rep(s, 'const PRIZE={chico:{n:"un premio chiquito",c:20},medio:{n:"un premio mediano",c:40},grande:{n:"el premio grande",c:100}};',
    'const PRIZE={chico:{n:"un premio chiquito",c:2},medio:{n:"un premio mediano",c:4},grande:{n:"el premio grande",c:10}};');
  s = rep(s, 'DM_TIERS=[0,10]', 'DM_TIERS=[0,2]');
  /* street surprises: <= 3 a session, >= 5 minutes apart */
  s = rep(s, 'if(R("suerte123",.2)){d.chip=true;suSave();', 'if(window.HZsur164f&&!HZsur164f())return false;if(R("suerte123",.2)){d.chip=true;try{window.HZsur164f&&HZsur164f(1)}catch(_){}suSave();');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx164f: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx164f_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  const j = s.indexOf('</head>'); return s.slice(0, j) + MARK + '\n' + s.slice(j);
}
module.exports = { patch, CSS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (!s.includes('<meta name="fx163c"')) throw new Error('fx164f: run after fx163c');
  const o = patch(s, fs.readFileSync(path.join(__dirname, 'fx164f_rt.js'), 'utf8'));
  fs.writeFileSync(f, o); console.log('fx164f ok: ' + s.length + ' -> ' + o.length);
}
