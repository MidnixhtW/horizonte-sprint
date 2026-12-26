/* cr170b (s171, creature screens fix pass, from the lead's 1280x800 playtest). Late step: runs after cr170a.
   Edits only inside cr170a's own runtime block (<script id="cr170a_rt">), so it never collides with steps that run before cr170a.
   1  The screens fill the stage: the root takes the height under it (default / ts1 / ts2 zoom), big integer-scaled sprites
      (16x16 art at up to 10x / 12x, redrawn at size so pixels stay crisp), larger type (body 15-16 px, headings 24 px), and the fight
      in the classic layout (foe top right, your lead bottom left, actions at the bottom).
   2  The first wild fights prefer species you don't own yet (until you own 3); seeded, so the same save + day gives the same pick.
   3  The catch roll: displayed odds = real odds (three wobbles of p^(1/3)), each throw gets its own seed (day, fight, a saved throw
      counter, creature, fails, turn) instead of the fight's shared stream, and a shown 90%+ is a sure thing (shown and rolled as 100%).
   4  Every Frase / Truco answer shows the right Spanish line and its English meaning in the result panel (no extra press).
   5  The 👀 mark chip (garbled by fx147's emoji pictures) is a CSS ring; toasts are cleared when a fight ends.
   Every anchor goes through rep() and must match exactly once inside the cr170a block. Refuses to apply twice. Exports patch(s, rt).
   Usage: node tools/cr170b.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="cr170b" content="applied">';
const R = '#cr170root';
const CSS = `<style id="cr170b">
${R}.cr170{font-size:16px;gap:10px;box-sizing:border-box;overflow:hidden}
html body #view ${R} h1{font-size:24px!important}   /* the game sets #view h1 to 21px !important */
${R} .cren{font-size:13px;line-height:1.3}
${R} .crp,${R} .crsm{font-size:15px;line-height:1.35}
${R} .crlbl{font-size:16px}
${R} .crln{font-size:14px;gap:6px}
${R} .crty{font-size:13px;padding:2px 8px}
${R} .crmk{font-size:13px;min-width:22px;height:20px;display:inline-grid;place-items:center}
.crring170b{display:inline-block;width:10px;height:10px;box-sizing:border-box;border:2px solid currentColor;border-radius:50%}
${R} .btn{font-size:16px}
${R} .crcn{font-size:15px;gap:4px}
${R} .crspr{position:relative;display:block;min-height:0;min-width:0;overflow:hidden}
${R} .crspr canvas{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);image-rendering:pixelated}
${R}[data-scr=starter] .crstart{flex:1 1 0;min-height:0;gap:14px}
${R} .btn.crpick{justify-content:flex-start;gap:8px;padding:16px;min-height:0;overflow:hidden}
${R} .crpick .crspr{flex:1 1 0;align-self:stretch;min-height:64px}
${R} .crpick .crbig{font-size:26px}
${R} .crpick .crq{font-size:18px}
${R} .crpick .crln{font-size:15px}
${R}[data-scr=route] .crrow2{flex:1 1 0;min-height:0;align-items:stretch;gap:14px}
${R} .crrow2 .crbox{justify-content:center;gap:12px;padding:18px}
${R}[data-scr=route] .crbox .btn{min-height:56px}
${R} .crcard,${R} .btn.crcard{min-height:76px;gap:12px;padding:8px 12px}
${R} .crcard canvas{width:64px;height:64px}
${R} .crpips i{width:30px;height:14px;border-radius:7px}
${R} .crpips i.boss{width:44px}
${R} .crarena.cr170b{flex:1 1 0;min-height:0;height:auto;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;grid-template-areas:"fi fs" "ms mi";gap:6px 32px;padding:12px 32px}
${R}[data-ph=ask] .crarena.cr170b{height:auto}
${R} .crarena.cr170b .crfoeinfo{grid-area:fi;align-self:center;justify-self:start}
${R} .crarena.cr170b .crspr{align-self:stretch;justify-self:stretch}
${R} .crarena.cr170b .crfoespr{grid-area:fs}
${R} .crarena.cr170b .crmespr{grid-area:ms}
${R} .crarena.cr170b .crmeinfo{grid-area:mi;align-self:center;justify-self:end}
${R} .crarena.cr170b .crspr::after{content:"";position:absolute;left:18%;right:18%;bottom:3%;height:16%;border-radius:50%;background:var(--s3);z-index:-1}
${R} .crinfo .crfit{font-size:14px;padding:2px 8px;margin-left:auto}
${R} .crinfo .crfit .cren{display:inline;margin-left:6px;font-size:13px}
${R} .crinfo .crtele{margin-top:4px}
${R}[data-scr=route] .crrow2 .crstrip .crcard{flex-direction:column;align-items:center;text-align:center;padding:12px 8px}
${R}[data-scr=route] .crrow2 .crstrip .crcard canvas{width:128px;height:128px}
${R}[data-scr=route] .crrow2 .crstrip .crcn{align-items:center}
${R}[data-scr=route] .crrow2 .crstrip .crln{justify-content:center}
${R} .crinfo{display:flex;flex-direction:column;gap:6px;width:min(380px,100%);background:var(--s2);border:1px solid var(--line2);border-radius:var(--r2);padding:10px 14px;box-shadow:var(--hi)}
${R} .crinfo .crnm{font-size:20px;line-height:1.2}
${R} .crinfo .crbar{max-width:none;height:10px}
${R} .crinfo .crbar.od{height:7px}
${R} .crfit{font-size:15px;padding:4px 10px}
${R} .crtele{font-size:15px}
${R} .crstrip.crbt{display:flex;gap:8px}
${R} .crstrip.crbt .crcard{flex:1 1 0;min-height:48px;padding:4px 10px;gap:8px}
${R} .crstrip.crbt .crcard canvas{width:32px;height:32px}
${R} .crpanel{padding:12px 14px;gap:10px}
${R} .crslab{font-size:20px;padding:12px 14px}
${R} .cropts .btn.crop{font-size:18px;min-height:56px}
${R} .crmsg{font-size:16px}
${R} .crodds b{font-size:26px}
${R} .crteach170b{font-size:19px;line-height:1.3;background:var(--s2);border-left:3px solid var(--gold);border-radius:var(--r2);padding:8px 12px}
${R} .crteach170b .crlbl{font-size:15px;color:var(--ink2);font-weight:400}
${R} .crteach170b .cren{font-size:14px}
html body.ts2 ${R}[data-ph=ask] .crstrip.crbt{display:none}
/* ts2 question: the info cards keep their bars and drop the Vida / Racha text so the sprites keep their size */
html body.ts2 ${R}[data-ph=ask] .crinfo .crln+.crln,html body.ts2 ${R}[data-ph=ask] .crinfo .crln+.crbar+.crln{display:none}
html body.ts2 ${R}[data-ph=ask] .crarena.cr170b{padding:8px 24px}
html body.ts2 ${R}[data-ph=ask] .crinfo{padding:8px 12px;gap:4px}
/* ts2 route: the buddy column (card, kits, spawn line) is the tallest; tighter boxes keep it inside the stage */
html body.ts2 ${R}[data-scr=route] .crrow2 .crbox{gap:8px;padding:12px 16px}
/* s172 one partner: kits, the corral, the pre-fight pick */
${R} .crkits{display:flex;flex-direction:column;gap:4px;min-width:0}
${R} .crkit{font-size:14px;line-height:1.3;color:var(--ink)}
${R} .crkit b{color:var(--gold);font-weight:700;margin-right:4px}
${R} .crkit .cren{display:inline;font-size:13px;margin-left:4px}
${R} .crkit.off{opacity:.65}
${R} .crstar{color:var(--gold);font-weight:400;font-size:13px;margin-left:4px}
${R} .crgrid.dex{gap:6px}
${R} .crgrid.dex .crcard{padding:6px 10px}
${R} .crpick .crkits{align-self:stretch;text-align:left}
${R} .crcard.big canvas{width:128px;height:128px}
${R} .crcard.big{min-height:144px}
${R} .crgrid.two{grid-template-columns:1fr 1fr}
${R}[data-scr=team] .crrow2{flex:1 1 0;min-height:0;align-items:stretch}
${R}[data-scr=team] .crrow2 .crbox{justify-content:flex-start}
${R} .crgrid.dex .crcard{align-items:flex-start}
${R} .crst{font-size:13px;padding:1px 6px;border-radius:6px;background:var(--s3);color:var(--gold);white-space:nowrap}
${R} .crline{display:flex;gap:20px;flex-wrap:wrap}
${R} .crfoe1{display:flex;align-items:center;gap:8px}
${R} .crfoe1 canvas{width:64px;height:64px;image-rendering:pixelated}
${R} .crfitn{margin-left:auto;font-size:14px;white-space:nowrap}
${R}[data-scr=prep] .crgrid{flex:1 1 auto;align-content:start}
/* sprites are centred with transform, so cr170a's motion keyframes move them with the separate rotate / translate / scale properties */
@keyframes crwb170a{0%,100%{rotate:0deg}30%{rotate:-14deg}70%{rotate:12deg}}
@keyframes crsl170a{from{translate:60px 0;opacity:0}to{translate:0 0;opacity:1}}
${R} .crwob{animation-duration:300ms}
${R} .crcatch170b{animation:crct170b 760ms ease-in forwards}
@keyframes crct170b{0%{filter:none}12%{filter:brightness(2.6) drop-shadow(0 0 10px var(--gold))}35%{translate:0 -14%;scale:1.08;filter:brightness(1.6) drop-shadow(0 0 8px var(--gold))}100%{translate:-120% 110%;scale:.15;opacity:0;filter:drop-shadow(0 0 6px var(--gold))}}
.crglow170b{filter:drop-shadow(0 0 10px var(--gold))}
.crspks170b{position:absolute;inset:0;pointer-events:none;z-index:3}
.crspk170b{position:absolute;left:50%;top:45%;width:8px;height:8px;background:var(--gold);box-shadow:0 0 6px var(--gold);animation:crsk170b 700ms ease-out forwards}
.crspks170b.big .crspk170b{width:10px;height:10px;animation-duration:1000ms}
@keyframes crsk170b{0%{translate:0 0;opacity:1;scale:1}100%{translate:calc(var(--dx) * 1.6) calc(var(--dy) * 1.6);opacity:0;scale:.4}}
.cr170evo .crevo{position:relative}
.cr170evo canvas.crevo170b{animation:crev170b 1000ms ease-out}
@keyframes crev170b{0%{filter:brightness(3);scale:.8}25%{translate:0 -18px;scale:1.15;filter:brightness(1.8) drop-shadow(0 0 14px var(--gold))}55%{translate:0 0;scale:1}75%{translate:0 -6px}100%{translate:0 0;filter:drop-shadow(0 0 8px var(--gold))}}
@media (prefers-reduced-motion:reduce){${R} .crcatch170b,.cr170evo canvas.crevo170b,.crspk170b{animation:none}.crspks170b{display:none}}
</style>`;
/* sections of tools/cr170b_rt.js */
function sections(rt) { const o = {}; rt.split(/^\/\/==== (\w+)\s*$/m).forEach((x, i, a) => { if (i % 2) o[x] = a[i + 1].replace(/^\n|\n$/g, '') }); return o }
/* [old, new] inside the cr170a block; each old must occur exactly once there. X(sec) is filled from cr170b_rt.js */
const EDITS = X => [
  /* 3  the catch: sure band, per-throw seed, shown as 100% */
  ['function catchP170a(o){', X.core + '\nfunction catchP170a(o){'],
  ['  const p=base*(1+.8*hurt)*(RM170a[o.reply]||1)*mast+(o.ear?.1:0)+(o.tinto?.1:0)+((o.fails|0)>=2?.15:0);',
   '  const p=Math.min(capHp170b(o),base*(1+.8*hurt)*(RM170a[o.reply]||1)*mast+(o.ear?.1:0)+(o.tinto?.1:0))+((o.fails|0)>=2?.15:0);   /* cr170b: ceiling by the Vida bar, pity on top */'],
  ['  return Math.max(.05,Math.min(.95,p))}', '  return p>=SURE170b?1:Math.max(.05,Math.min(.95,p))}   /* cr170b: 90%+ is sure */'],
  ['const w=wobble170a(S.p,rng);', 'const w=wobble170a(S.p,inp.seed!=null?rng170a(inp.seed):rng);   /* cr170b: one seed per throw */'],
  ['spawnable:spawnable170a,spawn:spawn170a,', 'spawnable:spawnable170a,spawn:spawn170a,spawnPref:spawnPref170b,rollSeed:rollSeed170b,sure:SURE170b,capHp:capHp170b,'],
  ['if(a==="throw")return act170a({t:"throw"});', 'if(a==="throw")return act170a({t:"throw",seed:roll170b()});'],
  ['<b>${Math.round(S.p*100)}%</b></div>', '<b>${Math.round(S.p*100)}%</b>${S.p>=1?`<span class="crsm">seguro${gl170a("A sure thing")}</span>`:""}</div>'],
  /* 2  the first catches are new species */
  ['const w=spawn170a(R,next170a(),s.seen,rng);', 'const w=spawnPref170b(R,next170a(),s.seen,s.own,rng);'],
  /* 4  a right (or wrong) answer teaches the line */
  ['const S=step170a(S0,inp,CR170a.rng,env170a());if(S===S0)return;CR170a.S=S;const C=CR170a.ctx;let msg="";',
   'const S=step170a(S0,inp,CR170a.rng,env170a());if(S===S0)return;CR170a.S=S;const C=CR170a.ctx;let msg="";C.teach=inp.t==="pick"?teach170b(S0.q,!!S.lastOk):"";'],
  ['const msg=`<div class="crmsg ${S.lastOk?"ok":"no"}">${C.msg||""}${!S.lastOk&&rt?` Era: <b lang="es">${E170a(rt.t)}</b>`:""}</div>`;',
   'const msg=`<div class="crmsg ${S.lastOk?"ok":"no"}">${C.msg||""}</div>${C.teach||(!S.lastOk&&rt?`<div class="crmsg">Era: <b lang="es">${E170a(rt.t)}</b></div>`:"")}`;'],
  ['else if(S.phase==="win")h=', 'else if(S.phase==="win")h=(C.teach||"")+'],
  ['else if(S.phase==="lose")h=', 'else if(S.phase==="lose")h=(C.teach||"")+'],
  /* 6  juice: quicker wobbles (about 1 s), the catch and evolution moments */
  ['return setTimeout(tick,450)}', 'return setTimeout(tick,320)}'],
  ['sfx170a("no");render170a()};setTimeout(tick,200)}', 'sfx170a("no");render170a()};setTimeout(tick,150)}'],
  ['C.end=end;save170a();render170a();setTimeout(()=>evoShow170a(evoCheck170a()),500);return}', 'C.end=end;save170a();render170a();if(S.phase==="caught")caughtFx170b();setTimeout(()=>evoShow170a(evoCheck170a()),S.phase==="caught"?1300:500);return}'],
  ['document.body.appendChild(d);drawAll170a(d);', 'document.body.appendChild(d);drawAll170a(d);evoFx170b(d);'],
  /* 5  the mark chip and stale toasts */
  ['const g=["·","👀","✓","★"][m]||"·";', 'const g=["·",\'<i class="crring170b" aria-hidden="true"></i>\',"✓","★"][m]||"·";'],
  ['function end170a(S,inp){const C=CR170a.ctx,s=sv170a();', 'function end170a(S,inp){const C=CR170a.ctx,s=sv170a();try{document.querySelectorAll(".toast").forEach(d=>d.remove())}catch(_){}'],
  /* 1  fill the stage */
  ['/* ---------- the fight ---------- */', X.defs + '\n/* ---------- the fight ---------- */'],
  ['drawAll170a(v);wire170a(v)}', 'drawAll170a(v);wire170a(v);fit170b(v)}'],
  /* (s172: the starter, card and Barriodex canvases are drawn big by cr170a itself now) */
];
/* the whole fight screen is replaced (start and end anchors, each once) */
const RANGE = ['function vBattle170a(){', 'return head+arena+strip+`<div class="crpanel" id="crPanel">${panel170a(S,C,ui)}</div>`}'];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('cr170b: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('cr170b: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function repRange(s, a, z, b) {
  const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('cr170b: range start must match once: ' + a.slice(0, 60));
  const j = s.indexOf(z, i); if (j < 0 || s.indexOf(z, j + 1) >= 0) throw new Error('cr170b: range end must match once: ' + z.slice(0, 60));
  return s.slice(0, i) + b + s.slice(j + z.length);
}
/* the cr170a runtime text -> the cr170b runtime text (also used by the unit test on tools/cr170a_rt.js) */
function patchRt(seg, rt) {
  if (/Math\.random/.test(rt)) throw new Error('cr170b: runtime must not use Math.random');
  if (/setInterval\(|\bfetch\s*\(|XMLHttpRequest|<\/script/i.test(rt)) throw new Error('cr170b: runtime must stay local, timer-free and script-safe');
  if (seg.includes('SURE170b')) throw new Error('cr170b already applied');
  const X = sections(rt); for (const k of ['core', 'defs', 'vBattle']) if (!X[k]) throw new Error('cr170b: cr170b_rt.js has no section ' + k);
  for (const [a, b] of EDITS(X)) seg = rep(seg, a, b);
  return repRange(seg, RANGE[0], RANGE[1], X.vBattle);
}
function patch(s, rt) {
  if (s.includes(MARK) || s.includes('<style id="cr170b">')) throw new Error('cr170b already applied');
  const o = '<script id="cr170a_rt">'; const i = s.indexOf(o); if (i < 0 || s.indexOf(o, i + 1) >= 0) throw new Error('cr170b: run after cr170a (one cr170a block)');
  const j = s.indexOf('</script>', i); if (j < 0) throw new Error('cr170b: cr170a block not closed');
  const seg = patchRt(s.slice(i, j), rt);
  new Function(seg.slice(o.length));
  s = s.slice(0, i) + CSS + '\n' + seg + s.slice(j);
  const h = s.indexOf('</head>'); if (h < 0) throw new Error('cr170b: no </head>');
  return s.slice(0, h) + MARK + '\n' + s.slice(h);
}
module.exports = { patch, patchRt, MARK, CSS, EDITS, RANGE, rep, sections };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('cr170b already applied');
  const out = patch(s, fs.readFileSync(path.join(__dirname, 'cr170b_rt.js'), 'utf8'));
  fs.writeFileSync(f, out);
  console.log('cr170b ok: ' + s.length + ' -> ' + out.length);
}
