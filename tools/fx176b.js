/* fx176b (s176, Dre playtest S9 fix #2). Late build step: runs after cr170a (and cr170b, tw172a, dz172a, un174*).
   Creature-battle questions become input-first and Spanish-first (runtime tools/fx176b_rt.js, window.HZq176b):
     1  qFor170a asks HZq176b.gen first; the old builder stays as qFor0_176b (used as is when the hook returns null, and turned
        Spanish-first by the hook at Nivel 3+). Nivel 1-2: only Spanish reply / «¿Qué dice?» items from the game's own chunks.
     2  the ask panel draws a 176b question with HZq176b.slab: who says it, the Spanish line big, the small English sub-line,
        then the question (other questions, like tw172a's events, render exactly as before).
     3  logQ170a sends the real option count to HZbr90.ans (it was a fixed 4).
     4  HZrefit176b re-runs cr170b's stage fit; the runtime calls it when the top HUD (ui96 ob96-N / top115) or ts1 / ts2 changes while
        a fight is on screen (fit170b only ran on render, so a HUD revealed mid-fight pushed the stage 48 px past the bottom).
   Every anchor must match exactly once. Refuses to apply twice. Exports patch(s). Usage: node tools/fx176b.js [page.html] */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="fx176b" content="applied">';
const RT = fs.readFileSync(path.join(__dirname, 'fx176b_rt.js'), 'utf8');
const EDITS = [
  ['function qFor170a(m,rng){const sq=qStep170a(m.step);let its=stepItems170a(sq);',
   'function qFor170a(m,rng){try{const H=W170a.HZq176b;if(H&&typeof H.gen==="function"){const r=H.gen(m,rng,{qStep:qStep170a,stepItems:stepItems170a,mark:mark170a,orig:qFor0_176b});if(r)return r}}catch(_){}return qFor0_176b(m,rng)}\nfunction qFor0_176b(m,rng){const sq=qStep170a(m.step);let its=stepItems170a(sq);'],
  ['if(B&&B.ans)B.ans("m:"+q.id,B.lvOf?B.lvOf(q.id):1,ok,q.kind||"cold",4)}catch(_){}}',
   'if(B&&B.ans)B.ans("m:"+q.id,B.lvOf?B.lvOf(q.id):1,ok,q.kind||"cold",(q.opts&&q.opts.length)||4)}catch(_){}}'],
  ['if(S.phase==="ask"){const q=S.q;return `<div class="crslab" lang="es">${E170a(q.q)}</div>',
   'if(S.phase==="ask"){const q=S.q;return `${q.v176b&&W170a.HZq176b?W170a.HZq176b.slab(q,E170a,gl170a):`<div class="crslab" lang="es">${E170a(q.q)}</div>`}'],
  ['drawAll170a(v);wire170a(v);fit170b(v)}',
   'drawAll170a(v);wire170a(v);fit170b(v)}\nW170a.HZrefit176b=()=>{try{const v=document.getElementById("view");if(v&&v.querySelector("#cr170root"))fit170b(v)}catch(_){}};'],
];
const R = '#cr170root';
const UI = 'var(--un-ui,"Atkinson Hyperlegible",system-ui,sans-serif)';
const CSS = `<style id="fx176b">
/* fx176b: the Spanish-first battle question (who, the line big, the small English, the question) */
${R} .crslab.crq176b{display:flex;flex-direction:column;gap:2px;padding:8px 14px;font-family:${UI}}
${R} .crq176b .crrow176b{display:flex;align-items:baseline;flex-wrap:wrap;column-gap:10px}
${R} .crq176b .crwho176b{font:600 14px/18px ${UI};color:var(--un-t2,#aab3c5)}
${R} .crq176b .crline176b{font:700 22px/28px ${UI};color:var(--un-t1,#e9edf5)}
${R} .crq176b .en154{display:block;margin:0;font-size:13px;line-height:17px;color:var(--un-t3,#8b93a7)}
${R} .crq176b .crask176b{display:flex;align-items:baseline;flex-wrap:wrap;column-gap:10px;margin-top:2px;font:600 16px/20px ${UI};color:var(--un-t1,#e9edf5)}
${R} .crq176b .crask176b .en154{display:inline}
</style>`;
function rep(s, a, b) {
  const k = s.split(a).length - 1;
  if (k !== 1) throw new Error('fx176b: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (s.includes(MARK) || s.includes('<script id="fx176b_rt">')) throw new Error('fx176b already applied');
  if (!s.includes('<script id="cr170a_rt">')) throw new Error('fx176b: run after cr170a');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx176b: no </body>');
  const js = String(rt || RT).replace(/<\/script/gi, '<\\/script');
  s = s.slice(0, i) + CSS + '\n<script id="fx176b_rt">\n' + js + '\n</script>\n' + s.slice(i);
  const j = s.indexOf('</head>'); if (j < 0) throw new Error('fx176b: no </head>');
  return s.slice(0, j) + MARK + '\n' + s.slice(j);
}
module.exports = { patch, CSS, EDITS, MARK, RT };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('fx176b ok: ' + s.length + ' -> ' + o.length);
}
