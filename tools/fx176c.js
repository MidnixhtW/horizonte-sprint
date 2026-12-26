/* fx176c (Dre playtest S9 fix #3: fights and catches you can read, odds you can trust). Late build step: runs after un174d.
   1  The foe acts after every answer, telegraphed on its card before you answer (golpe / carga / firme), with a short hit on your sprite
      (un174d's HZhit174d); a knockout costs only the fight; the foe's scratches heal after a win, a catch or a run.
   2  Catch odds never claim 100%: cr170b's «sure» band is removed, the shown % is the clamped p in [5%, 95%] the throw uses.
   3  The tinto adds its +10 points on top of the Vida-bar ceiling (clamp 95%); the button shows the real gain and is off at the cap.
   4  Evolution: a crest on the sprite (form 2: 3 spikes, form 3: 5 taller ones) and the overlay shows before → after, the move it brings
      and the cap. Gold stays on the overlay's one primary button (the telegraph and the move box use red / neutral bars).
   Runtime: tools/fx176c_rt.js (names end in 176c, seeded chance only). Build edits below are small hooks inside cr170a's block
   (cr170a_rt + cr170b + un174d); each anchor goes through rep() and must match exactly once. Refuses to apply twice. No Math.random.
   Exports patch(s, rt). Usage: node tools/fx176c.js [page.html]   (default cur/emp.html) */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="fx176c" content="applied">';
const RT = fs.readFileSync(path.join(__dirname, 'fx176c_rt.js'), 'utf8');
const EDITS = [
  /* 1 the step hook: cr170a's step170a runs through HZstep176c (the original becomes step0170a) */
  ['function step170a(S0,inp,rng,env){const S=clone170a(S0);',
   'function step170a(S0,inp,rng,env){const H176c=W170a.HZstep176c;return typeof H176c==="function"?H176c(step0170a,S0,inp,rng,env):step0170a(S0,inp,rng,env)}\nfunction step0170a(S0,inp,rng,env){const S=clone170a(S0);'],
  /* 1 the foe's old hidden truco (a random «se plantó») is now the announced «firme» move */
  ['if(act==="truco"&&F.truco){F.truco=false;', 'if(act==="truco"&&F.truco&&!S.i176c){F.truco=false;'],
  /* 1 a new fight gets its first telegraphed move before the first render */
  ['CR170a.S=battle170a({mode,kind,title,who,team:[member170a(s.partner)],foes,hp:st.hp|0,mh,esc,D,base,odMax:odm});',
   'CR170a.S=battle170a({mode,kind,title,who,team:[member170a(s.partner)],foes,hp:st.hp|0,mh,esc,D,base,odMax:odm});try{if(W170a.HZinit176c)CR170a.S=W170a.HZinit176c(CR170a.S)||CR170a.S}catch(_){}'],
  /* 1 the telegraph on the foe's card (cr170b's fight screen) */
  ['${foeTeam}${tele}</div>', '${foeTeam}${tele}${W170a.HZtele176c?W170a.HZtele176c(S):""}</div>'],
  /* 1 the result line for the foe's move */
  ['else if(e.t==="half"){', 'else if(e.t==="foe176c"){if(W170a.HZmsg176c)msg+=W170a.HZmsg176c(e,S)}\n    else if(e.t==="half"){'],
  /* 2 no «sure» band: 5-95% */
  ['return p>=SURE170b?1:Math.max(.05,Math.min(.95,p))}', 'return Math.max(.05,Math.min(.95,p))}'],
  /* 3 the tinto goes on top of the Vida-bar ceiling (like the pity bonus) */
  ['(o.ear?.1:0)+(o.tinto?.1:0))+((o.fails|0)>=2?.15:0);', '(o.ear?.1:0))+(o.tinto?.1:0)+((o.fails|0)>=2?.15:0);'],
  /* 2 the «seguro» tag goes; at 95% a quiet «es el tope» */
  ['${S.p>=1?`<span class="crsm">seguro${gl170a("A sure thing")}</span>`:""}', '${W170a.HZodds176c?W170a.HZodds176c(S):""}'],
  /* 3 the tinto button shows its real gain, off at the cap */
  ['<button class="btn" data-cr="tinto" ${can?"":"disabled"}>${key170a("X")} Ofrecer un tinto ($${tcost})${gl170a(S.catch.tinto?"Already offered":"+10% odds, once")}</button>',
   '${(W170a.HZtinto176c&&W170a.HZtinto176c(S,can,tcost,key170a("X")))||`<button class="btn" data-cr="tinto" ${can?"":"disabled"}>${key170a("X")} Ofrecer un tinto ($${tcost})${gl170a(S.catch.tinto?"Already offered":"+10% odds, once")}</button>`}'],
  /* 4 the crest on evolved sprites (the canvas is cleared first, so a redraw never stacks it) */
  ['function drawCr170a(c,id,form,boss,flip){if(!c)return;if(drawArt170a(c,id,form,flip))return;const i=idx170a(id);try{if(i>=0)drawMonster(c,spSeed(i),SPECIES[i].col,!!boss)}catch(_){}}',
   'function drawCr170a(c,id,form,boss,flip){if(!c)return;if((form|0)>=2){try{c.getContext("2d").clearRect(0,0,c.width,c.height)}catch(_){}}drawCr0170a(c,id,form,boss,flip);try{if(W170a.HZevoArt176c)W170a.HZevoArt176c(c,id,form,flip)}catch(_){}}\nfunction drawCr0170a(c,id,form,boss,flip){if(drawArt170a(c,id,form,flip))return;const i=idx170a(id);try{if(i>=0)drawMonster(c,spSeed(i),SPECIES[i].col,!!boss)}catch(_){}}'],
  /* 4 the overlay: before → after, the move, the cap */
  ['document.body.appendChild(d);drawAll170a(d);evoFx170b(d);', 'try{if(W170a.HZevo176c)W170a.HZevo176c(d,id,f0,f1)}catch(_){}document.body.appendChild(d);drawAll170a(d);evoFx170b(d);'],
];
const R = 'html body:not(#z176c) #cr170root';
const CSS = `<style id="fx176c">
/* fx176c: the foe's telegraph, its hit on your sprite, the catch cap, the evolution overlay (un174a tokens through the old names) */
${R} .crint176c{margin-top:6px;max-width:340px;font-size:14px;line-height:1.3;color:var(--ink);background:var(--s2);border:1px solid var(--line2);border-left:4px solid var(--bad);border-radius:var(--r2);padding:4px 8px}
${R} .crint176c.k-carga{border-left-width:8px}
${R} .crint176c.k-firme{border-left-color:var(--ink2)}
${R} .crint176c b{font-weight:600}
${R} .crint176c .cren{font-size:12px}
${R} .crfoe176c b{color:var(--bad)}
${R} .crfoe176c.ok b{color:var(--ok)}
${R} .crmespr{position:relative}
html body:not(#z174d):not(#y174d):not(#z176c) #cr170root .crmespr .dn174d{color:var(--bad)}
${R} #crMe.hurt176c{animation:hu176c 300ms steps(1)}
@keyframes hu176c{0%{filter:brightness(0) invert(1);translate:-4px 0}35%{filter:none;translate:3px 0}70%{translate:-1px 0}100%{translate:0 0}}
${R} .crcap176c{color:var(--ink2)}
.cr170evo .crpair176c{display:flex;align-items:center;gap:14px}
.cr170evo .crpair176c>canvas:first-child{order:3}
.cr170evo .crarr176c{order:2;font-size:24px;color:var(--ink2)}
.cr170evo canvas.crold176c{order:1;width:64px;height:64px;opacity:.75}
.cr170evo .crnew176c{display:flex;flex-direction:column;gap:2px;padding:8px 12px;border:1px solid var(--line2);border-left:4px solid var(--ink2);border-radius:var(--r2);background:var(--s2);text-align:left}
@media (prefers-reduced-motion:reduce){${R} #crMe.hurt176c{animation:none}}
/* ts1 / ts2 (#view zoom): the arena has no spare height there (your sprite sits on the panel's edge), so the foe card pays for the
   telegraph itself: its name and «Nv · type» share one row, the telegraph keeps its Spanish line only (like cr170b's ts2 question rule and
   fx168f's sub-line rule) and the card tightens. Net height stays about what it was without the telegraph. */
html body:is(.ts1,.ts2):not(#z176c) #cr170root .crint176c .cren{display:none}
html body:is(.ts1,.ts2):not(#z176c) #cr170root .crint176c{max-width:none;margin-top:0;padding:2px 8px}
html body:is(.ts1,.ts2):not(#z176c) #cr170root .crarena .crfoeinfo:has(.crint176c){flex-direction:row;flex-wrap:wrap;align-items:baseline;column-gap:10px;row-gap:4px;padding:8px 12px}
html body:is(.ts1,.ts2):not(#z176c) #cr170root .crarena .crfoeinfo:has(.crint176c)>:not(.crnm):not(.crln){flex:1 0 100%}
</style>`;
function rep(s, a, b) {
  const k = s.split(a).length - 1;
  if (k !== 1) throw new Error('fx176c: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  return s.split(a).join(b);
}
function patch(s, rt) {
  rt = rt == null ? RT : String(rt);
  if (s.includes(MARK) || s.includes('<script id="fx176c_rt">') || s.includes('<style id="fx176c">')) throw new Error('fx176c already applied');
  if (!s.includes('<script id="cr170a_rt">') || !s.includes('SURE170b') || !s.includes('<script id="un174d_rt">')) throw new Error('fx176c: run after cr170a, cr170b and un174d');
  if (/Math\.random/.test(rt)) throw new Error('fx176c: runtime must not use Math.random (seeded rng only)');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx176c: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx176c: runtime contains a closing script tag');
  new Function(rt);
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx176c: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx176c_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  const h = s.indexOf('</head>'); if (h < 0) throw new Error('fx176c: no </head>');
  return s.slice(0, h) + MARK + '\n' + s.slice(h);
}
module.exports = { patch, MARK, CSS, EDITS, RT, rep };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('fx176c ok: ' + s.length + ' -> ' + o.length);
}
