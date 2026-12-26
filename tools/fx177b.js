/* fx177b (s177 algorithm upgrade b, 2026-12-25): one memory model per item, FSRS-6. Late step; needs fx120 (the shared FSRS store)
   and fx169f (La escalera) in the page. Runtime: tools/fx177b_rt.js (kill switch ON177b at its top).
   1  fx120's FSRS-4.5 core delegates to FSRS-6 when the runtime is on: Rof (recall), ivl (interval) and review (the update).
   2  fx120's answer hook: luck answers never touch a card, and every graded answer goes to the compact review log (per-player fit).
   3  fx169f: «Repaso de hoy» and the «Para repasar» leaf read the item's FSRS card (recall below the target = due) instead of the
      escalera's own half-life, so La escalera and Repaso count the same items. Marks, stages and proofs are not touched.
   Refuses to apply twice. Exports patch(s, rt). Usage: node tools/fx177b.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx177b" content="applied">';
/* [old, new]: each old must occur exactly once */
const EDITS = [
  /* 1 fx120 FSRS core */
  ['const Rof=(t,S)=>S>0?Math.pow(1+FA*Math.max(0,t)/S,DE):0;',
   'const Rof=(t,S)=>window.HZ6R177b?HZ6R177b(t,S):(S>0?Math.pow(1+FA*Math.max(0,t)/S,DE):0);'],
  ['const ivl=(S,r)=>S/FA*(Math.pow(r,1/DE)-1);',
   'const ivl=(S,r)=>window.HZ6I177b?HZ6I177b(S,r):S/FA*(Math.pow(r,1/DE)-1);'],
  ['function review(c,g,now){g=clamp(g|0,1,4);',
   'function review(c,g,now){if(window.HZ6V177b)return HZ6V177b(c,g,now);g=clamp(g|0,1,4);'],
  /* 2 fx120 answer hook */
  ['if(k){const g=!ok?1:(kind==="help"||kind==="recent")?2:3;const c0=cardOf(k);prev164=c0?c0.t:null;FS()[k]=fs=review(c0,g,now)}',
   'if(k&&!(window.HZskip177b&&HZskip177b(kind))){const g=!ok?1:(kind==="help"||kind==="recent")?2:3;const c0=cardOf(k);prev164=c0?c0.t:null;FS()[k]=fs=review(c0,g,now);try{window.HZlog177b&&HZlog177b(k,g,now,kind,opts,c0)}catch(_){}}'],
  /* 3 fx169f: the leaf and «Repaso de hoy» */
  ['.map(id=>pOf169f(R.it[id],t))',
   '.map(id=>window.HZp177b?HZp177b(id,R.it[id],t):pOf169f(R.it[id],t))'],
  ['return {id,r,it,p:pOf169f(r,t)}}).filter(x=>x.it&&x.r.tl&&(x.r.nx||0)<=t)',
   'return {id,r,it,p:window.HZp177b?HZp177b(id,r,t):pOf169f(r,t)}}).filter(x=>x.it&&x.r.tl&&(window.HZdue177b?HZdue177b(x.id,x.r,t):(x.r.nx||0)<=t))'],
];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx177b: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx177b: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx177b: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx177b: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx177b: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes(MARK) || s.includes('<script id="fx177b_rt">')) throw new Error('fx177b already applied');
  if (!s.includes('window.HZfsrs120=')) throw new Error('fx177b: run after fx120');
  if (!s.includes('function repaso169f(')) throw new Error('fx177b: run after fx169f');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx177b: no </body>');
  s = s.slice(0, i) + '<script id="fx177b_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  const h = s.indexOf('</head>'); if (h < 0) throw new Error('fx177b: no </head>');
  return s.slice(0, h) + MARK + '\n' + s.slice(h);
}
module.exports = { patch, MARK, EDITS };
if (require.main === module) {
  /* NOT SHIPPED (s177, out/briefs/fx177b.md): in the 30-day simulation the unified FSRS-6 queue left fewer items known a week later
     than the current FSRS-4.5 + escalera pair. The step refuses to run from the command line (so it cannot slip into build79.ps1);
     tools/fx177b_test.js still calls patch() directly to reproduce the evidence. */
  if (!process.argv.includes('--experimental')) { console.error('fx177b: experimental, not part of the build (see out/briefs/fx177b.md); pass --experimental to apply anyway'); process.exit(2) }
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx177b already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx177b_rt.js'), 'utf8')));
  console.log('fx177b ok');
}
