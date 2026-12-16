/* fx159b (s145, Dre agent B: Método Parche modules, lessons and drills, Repaso, Libreta, Larger text).
   Measured on a fresh save in headless Edge at 1280x800 (tools/fx159b_test.js):
   1. El Parche hub at Larger text (body.ts2) ran to 875 px with a page scrollbar, and fx157c's pager showed ONE module per page
      (Página 1/12) next to two more pagers (pillars 1/5, ranks 1/8) that all fought for LB/RB. Now (runtime tags + CSS below):
      FP and the five pillars (one line each) left, the next-rank checklist right, all modules in a three-column grid under them,
      El Director across the bottom; the rank ladder, the day's phrase chips and «Extras de la calle» stay on the default and
      Large layouts (the next-rank panel, Sin red and La Campaña carry the same facts). No pager, no scroll.
   2. Boceto draw screen overflowed at EVERY text size (996 px default, 1167 px Larger): the hook card (word, picture, sound-alike)
      scrolled off the top, so Dre drew a word he could not see. Now hook card left, paper + tools + Guardar/Saltar right;
      A starts on «▶ Escuchar» (at Larger text it sat on «Borrar»). The three ink swatches were painted over by the button skin
      (all three the same dark teal): their colours are back.
   3. Hackeo answer screen at Large/Larger text ran to 914 px: the four answers sit in one row once answered and the exploit
      counters (shown again on the result and menu screens) step aside, so ▶ Siguiente and the rule note stay on screen.
   4. Sin red (practice and bosses) answer screen at Large/Larger text ran to 925 px: the said / you / best / reply lines sit in
      two columns.
   5. Confianza list at Larger text ran to 835 px: the six family rows sit in two columns. Vitrina de Tía Tachi ran to 809 px:
      the pad hint row (the buttons already carry their glyphs) steps aside at Larger text. Their ◀ Volver showed the B glyph
      twice (the pad layer's corner chip plus their own inline chip): the inline one goes.
   5b. Doblaje take at Large/Larger text ran to 956 px: the NPC line and your line sit side by side, the three self-ratings in a row.
   CSS under html body:not(#z159b) + runtime tools/fx159b_rt.js. Text stays >= 12 px; wood panels kept; nothing new to read.
   Exact-string inject before </body>. Refuses to apply twice. Exports patch(s, rt) for the test. Run after fx158c. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx159b" content="applied">';
const B = 'html body:not(#z159b) #view';
const L2 = 'html body.ts2:not(#z159b) #view';
const BIG = 'html body:is(.ts1,.ts2):not(#z159b) #view';
const H = `${L2} .stack.p122.c157hub.z159hub`;
const S = `${B} #bc-root:has(#bcCv)`;
const CSS = `<style id="fx159b">
${H}>.c157cols{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr)!important;grid-template-areas:"fp nx" "pil nx" "pil dir" "mods mods"!important;gap:6px 8px!important;align-items:start!important}
${H}>.c157cols>.c157col{display:contents!important}
${H} .z159fp{grid-area:fp}
${H} .z159pil{grid-area:pil}
${H} .z159nx{grid-area:nx;align-self:stretch}
${H} .z159mods{grid-area:mods}
${H} #p122dir{grid-area:dir;align-self:end;min-height:40px!important;padding:2px 10px!important;margin:0!important}
${H} .z159fp>div[style*="height:10px"]{display:none!important}
${H} .z159pil{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:14px;row-gap:2px!important}
${H} .z159pil>.lbl,${H} .z159pil>#p122sg{grid-column:1/-1}
${H} .z159pil>div>.row{flex-wrap:nowrap!important;gap:6px;white-space:nowrap}
${H} .z159mods>.opts>button.opt[disabled]{align-items:center}
${H} .z159mods>.opts>button.opt[disabled] .c108>.chip{width:max-content;max-width:100%}
${H} .z159ph,${H} .z159rk,${H} .z159ext,${H} .hz157bar{display:none!important}
${H} .z159fp>div.small.muted,${H} .z159fp>#p122seed{display:none!important}
${H} .z159pil>div:not(.lbl){margin:0!important}
${H} .z159pil>div:not(.lbl)>div:not(.row){display:none!important}
${H} .z159pil>#p122sg{min-height:36px!important;padding:2px 10px!important}
${H} .z159nx>div{line-height:1.25!important}
${H} .z159mods>.opts{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px!important}
${H} .z159mods>.opts>button.opt{display:flex!important;padding:3px 8px!important;min-height:0!important;align-items:center;gap:8px!important}
${H} .z159mods>.opts>button.opt .c108{display:block!important;flex:1 1 auto;min-width:0;line-height:1.15!important;text-align:left}
${H} .z159mods>.opts>button.opt .c108>b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${H} .z159mods>.opts>button.opt .c108>.small.muted{display:block;font-size:12px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${H} .z159mods>.opts>button.opt .c108>.chip{display:none}
${H} .z159mods>.opts>button.opt[disabled] .c108>.small.muted{display:none!important}
${H} .z159mods>.opts>button.opt[disabled] .c108>.chip{display:block;font-size:12px!important;padding:0 6px!important;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;box-sizing:border-box}
${S}{display:grid!important;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:8px!important;align-items:start}
${S}>.row:first-child{grid-column:1/-1}
${S}>.win{margin:0!important}
${S} .bc-hook{flex-direction:column;align-items:flex-start!important;gap:8px!important}
${S} .row:has(>#bcSave){flex-wrap:nowrap!important}
${S} .row:has(>#bcSave)>button{flex:1 1 0;width:auto!important;min-width:0}
${L2} #bc-root:has(#bcCv) .bc-pad{width:min(272px,100%)}
${B} #bc-root .bc-sw{border-radius:50%!important;background-image:none!important}
${B} #bc-root .bc-sw[data-bcsw="0"]{background-color:#1b1b2f!important}
${B} #bc-root .bc-sw[data-bcsw="1"]{background-color:#e4572e!important}
${B} #bc-root .bc-sw[data-bcsw="2"]{background-color:#2a9d8f!important}
${BIG} #hk-root .opts:has(>button.hk-ok){grid-template-columns:repeat(4,minmax(0,1fr))!important}
${BIG} #hk-root .opts:has(>button.hk-ok)>button.opt{min-height:0!important;padding:4px 8px!important}
${BIG} #hk-root .opts:has(>button.hk-ok)+.stack>div.small.hz-nogl{display:none!important}
${BIG} #sr122>.win.stack:has(>#sr-next){display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px 14px!important;align-items:start}
${BIG} #sr122>.win.stack:has(>#sr-next)>:not(div:has(>.sr-row)){grid-column:1/-1}
${BIG} #dj122>.win.stack:has(>.dj122-line){display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px 16px!important;align-items:start}
${BIG} #dj122>.win.stack:has(>.dj122-line)>*{grid-column:1/-1}
${BIG} #dj122>.win.stack:has(>.dj122-line)>.dj122-clap{grid-row:1}
${BIG} #dj122>.win.stack:has(>.dj122-line)>.dj122-clap+.lbl{grid-column:1;grid-row:2}
${BIG} #dj122>.win.stack:has(>.dj122-line)>.dj122-clap+.lbl+.q108{grid-column:1;grid-row:3}
${BIG} #dj122>.win.stack:has(>.dj122-line)>.lbl:has(+.dj122-line){grid-column:2;grid-row:2}
${BIG} #dj122>.win.stack:has(>.dj122-line)>.dj122-line{grid-column:2;grid-row:3}
${B} #dj122 .opts:has(>button[data-djr]){display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px!important}
${B} #dj122 .opts>button[data-djr]{min-height:0!important;padding:6px 10px!important}
${L2} #f129root>.opts:has(>.f129row){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px!important}
${L2} #f129root>.opts>.f129row{margin:0!important}
${L2} #s129v .s129hint{display:none!important}
${B} #f129bk>.f129pad,${B} #s129back>.s129pad{display:none!important}
</style>`;
/* 6. Álbum de fotos «¿Qué ves?»: on a fresh save all 8 pictures of a round were words Dre had never been shown, so every pick
   was a blind guess (teach before test). A picture he has not met yet now comes first as a 🆕 card (picture, Spanish, English,
   🔊 on X), and «Listo» then asks it (graded "recent", as before). Words met on an earlier day are asked straight away. */
const EDITS = [
  ['if(first)h+=`<div class="opts">${o.o.map(',
   'if(first&&!p.seen[k]&&PM.z159b!==k)h+=`<div class="pix" style="font-size:16px" lang="es">🆕 ${E(k)}</div><div class="small muted">${E(EN()[k]||"")}</div><div class="small">Palabra nueva: mírala y escúchala. <span class="muted">New word: look and listen.</span></div>${lineFor(k)?`<button class="btn sm" id="pcSay" data-padx="1">🔊 Escuchar<span class="p130g hz-b x" aria-hidden="true">X</span></button>`:""}<button class="btn gold wide" id="pcNew">Listo ▶ <span class="small">· got it</span></button>`;\n  else if(first)h+=`<div class="opts">${o.o.map('],
  ['m("pcNext",next);', 'm("pcNext",next);m("pcNew",()=>{PM.z159b=PM.q[PM.i];PM.t0=Date.now();renderPlay()});'],
  ['view.querySelector("#pcNext,#pcAgain,.pcOpt,#pcPlay")', 'view.querySelector("#pcNew,#pcNext,#pcAgain,.pcOpt,#pcPlay")'],
  /* 7. Drills (Power Drill, Buenas Noches, Madrugada, chapter and weak-spot drills): the whole frame was English only
     («Power Drill», «Choices are hidden…», Sure / Think so / No idea, Show choices, Next, the Retry / Scout chips).
     Spanish first now, with a small English sub-line; the buttons carry hz-nogl so the auto-gloss layer adds no second gloss.
     Wording checked by the costeño advisor (s145): «Repaso de la noche / de la mañana», «Fallas ya corregidas», «Ya te la sabes». */
  ['const DRT={pd:"Power Drill",lo:"Buenas Noches",rv:"Madrugada",wu:"Test-morning warm-up",as:"Assessment",wk:"Weak-spot drill",ch:"Chapter drill",tq:"Quick check"};',
   'const DRT={pd:"Práctica rápida · Power drill",lo:"Repaso de la noche · night review",rv:"Repaso de la mañana · morning review",wu:"Calentamiento · Warm-up",as:"Chequeo · Check-up",wk:"Puntos flojos · Weak spots",ch:"Repaso del capítulo · Chapter drill",tq:"Pregunta rápida · Quick check"};'],
  ['Choices are hidden. <b>Say the answer in your head first.</b> Pulling it from memory is what makes it stick. Then call your confidence.',
   '<span class="hz-nogl">Las opciones están tapadas. <b>Dilo primero en tu cabeza.</b> Sacarlo de memoria es lo que lo fija. ¿Qué tan seguro estás? <span class="muted">Choices are hidden: say it in your head first, then call your confidence.</span></span>'],
  ['[["s","Sure"],["t","Think so"],["g","No idea"]].map(([k,n])=>`<button class="btn sm ${drl.conf===k?"gold":""}" data-cf="${k}" style="flex:1">${n}</button>`)',
   '[["s","Seguro","sure"],["t","Creo que sí","think so"],["g","Ni idea","no idea"]].map(([k,n,en])=>`<button class="btn sm hz-nogl ${drl.conf===k?"gold":""}" data-cf="${k}" style="flex:1">${n}<span class="small muted"> · ${en}</span></button>`)'],
  ['<button class="btn gold wide" id="drRev" disabled>Show choices</button>', '<button class="btn gold wide hz-nogl" id="drRev" disabled>Ver opciones <span class="small">· show choices</span></button>'],
  ['<button class="btn gold wide" id="drN">Next</button>', '<button class="btn gold wide hz-nogl" id="drN">Siguiente ▶ <span class="small">· next</span></button>'],
  ['chip("var(--bad)","Retry: nail it this time")', 'chip("var(--bad)","Otra vez · one more try")'],
  ['chip("var(--sky)","Scout: first look, guess boldly")', 'chip("var(--sky)","Primera vez: adivina sin miedo · first time: guess freely")'],
  ['chip("var(--bad)","You were sure and wrong on this")', 'chip("var(--bad)","Aquí te confiaste · you were sure last time")'],
  ['chip("var(--good)","Right now = locked in")', 'chip("var(--good)","Acierta y queda fija · get it to lock it in")'],
  ['chip("var(--good)","Locked. Keep it that way")', 'chip("var(--good)","Ya te la sabes · locked in")'],
  /* the drill's end screen */
  ['<h1 class="pix" style="font-size:15px">${DRT[P.kind]} done</h1>', '<h1 class="pix" style="font-size:15px">¡Listo! · ${DRT[P.kind]}</h1>'],
  ['<div class="lbl">locked in for Cartagena</div>', '<div class="lbl">fijas para Cartagena · locked in for Cartagena</div>'],
  ['${PL.lk}/${PL.tot} locked &middot; ${PL.nw} never seen &middot; ${PL.dl} day(s) left', '${PL.lk}/${PL.tot} fijas &middot; ${PL.nw} sin ver &middot; ${PL.dl} días <span class="muted">· locked · not seen yet · days</span>'],
  ['<span>Accuracy (retries included)</span>', '<span>Aciertos <span class="small muted">· right, retries included</span></span>'],
  ['<span>Sure-and-wrong shocks</span>', '<span>Seguro, pero no era <span class="small muted">· sure but wrong</span></span>'],
  ['<span>Old shocks fixed</span>', '<span>Fallas ya corregidas <span class="small muted">· old slips fixed</span></span>'],
  ['<span>Best combo</span><b>x${P.best||0}</b>', '<span>Mejor racha <span class="small muted">· best combo</span></span><b>x${P.best||0}</b>'],
  ['${chest>=200?"JACKPOT CHEST":chest>=70?"Gold chest":"Supply chest"}', '${chest>=200?"¡COFRE GORDO! · JACKPOT":chest>=70?"Cofre de oro · gold chest":"Cofre de provisiones · supply chest"}'],
  ['<button class="btn gold wide" id="drAgain">Another Power Drill</button><button class="btn wide" id="drKm">Open the Knowledge Map</button><button class="btn wide" id="drOrd">Back to mandados</button>',
   '<button class="btn gold wide hz-nogl" id="drAgain">Otra práctica rápida <span class="small">· another drill</span></button><button class="btn wide hz-nogl" id="drKm">Ver el mapa de palabras <span class="small">· knowledge map</span></button><button class="btn wide hz-nogl" id="drOrd">Volver a los mandados <span class="small">· back to errands</span></button>'],
];
function rep(s, a, b) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error('fx159b: anchor found ' + n + ' times, expected 1: ' + a.slice(0, 60));
  return s.replace(a, () => b);
}
function patch(s, rt) {
  if (s.includes(MARK) || s.includes('<style id="fx159b">')) throw new Error('fx159b already applied');
  if (/Math\.random/.test(rt)) throw new Error('fx159b: runtime must not use chance');
  new Function(rt);
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx159b: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx159b_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, CSS, EDITS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (!s.includes('<meta name="fx158c"')) throw new Error('fx159b: run after fx158c');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx159b_rt.js'), 'utf8'));
  fs.writeFileSync(f, s); console.log('fx159b ok');
}
