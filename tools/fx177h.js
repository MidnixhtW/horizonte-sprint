/* fx177h (s150 algorithm pass): honest wrong options for La Campaña checks, 🔁 Repaso, 🔁 Otra oportunidad, the ↩ ask-back
   turn and El Director's 💭 Recuerdo of a campaign phrase. Late build step (after un174d).
   The old pickers took wrong options with a different function from the answer, so a right pick needed only the topic
   and was graded FSRS Good. tools/fx177h_rt.js ranks wrong options by confusability and checks them against the authored
   «also correct here» table data/fx177h_acc.json (see the runtime header). Each caller asks window.HZfx177h first and
   keeps its old code as the fallback, so with the kill switch (ON177h=false in the runtime, or st.p122.campana.f177h.off)
   or with fewer than two honest options the game behaves exactly as before.
   Anchors (each exactly once): mkQ's wrong-option line, revengePh's two(), abTurn's wrong list, fx118's RC.opts=cpOpts().
   Refuses to apply twice. Exports patch(s). Usage: node tools/fx177h.js <page.html> */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="fx177h" content="applied">';
const RT = fs.readFileSync(path.join(__dirname, 'fx177h_rt.js'), 'utf8');
const ACC = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'fx177h_acc.json'), 'utf8'));
function rep(s, a, b) {
  const k = s.split(a).length - 1;
  if (k !== 1) throw new Error('fx177h: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  return s.split(a).join(b);
}
const SWAPS = [
  /* 1 mkQ (🎯 checks, 🔁 Repaso, ⚡ Día mínimo): the mode is worked out first, the same way the next line does */
  ['const diff=fresh(pool.filter(x=>ph(x).fn!==p.fn)),dd=(diff.length>=2?diff:fresh(pool)).slice(0,2),ord=sh([id,...dd]);if(av)dd.forEach(x=>av.add(x));',
   'const diff=fresh(pool.filter(x=>ph(x).fn!==p.fn));let dd=null;\n' +
   '  try{const H7=window.HZfx177h;if(H7&&H7.on()){const c7=cueFor(id)||(window.HZcue169d&&HZcue169d(p.es,id))||null,m7=c7?"cue":o.audio&&has(p.es)?"heard":"sit";' +
   'dd=H7.pick(id,fresh(pool),{mode:m7,cue:c7,sit:(window.HZsit169d&&HZsit169d(p.es))||sitFor(p),avoid:av})}}catch(_){dd=null}\n' +
   '  if(!dd||dd.length<2)dd=(diff.length>=2?diff:fresh(pool)).slice(0,2);const ord=sh([id,...dd]);if(av)dd.forEach(x=>av.add(x));'],
  /* 2 revengePh (🔁 Otra oportunidad): fresh lines first, stale ones only as a last resort */
  ['const two=L=>{const a=L.filter(x=>ph(x).fn!==p.fn);return (a.length>=2?a:L).slice(0,2)};',
   'const two=L=>{try{const H7=window.HZfx177h;if(H7&&H7.on()){const m7=(m!=="heard"&&has(p.es))?"heard":(m!=="cue"&&m!=="sit"&&cueFor(id))?"cue":"sit",' +
   'r7=H7.pick(id,L.concat(stale),{mode:m7,cue:m7==="cue"?cueFor(id):null,sit:m==="sit"?sitAlt(p,q.sit):sitFor(p),avoid:new Set(stale)});if(r7&&r7.length>=2)return r7}}catch(_){}\n' +
   '    const a=L.filter(x=>ph(x).fn!==p.fn);return (a.length>=2?a:L).slice(0,2)};'],
  /* 3 abTurn (↩ ask-back): no generic ask-back as a wrong option, the most similar first */
  ['const wrong=sh(others.filter(o=>NORM(o.es)!==NORM(right.es))).slice(0,2);',
   'let wrong=null;try{const H7=window.HZfx177h;if(H7&&H7.on())wrong=H7.ab(right,others,who)}catch(_){wrong=null}\n' +
   '  if(!wrong||wrong.length<2)wrong=sh(others.filter(o=>NORM(o.es)!==NORM(right.es))).slice(0,2);'],
  /* 4 El Director (fx118 💭 Recuerdo of a campaign phrase) */
  ['RC.voiced=cpVoiced(c.cp.es);RC.opts=cpOpts(c.cp);',
   'RC.voiced=cpVoiced(c.cp.es);RC.opts=(window.HZfx177h&&HZfx177h.on()&&HZfx177h.cpOpts(c.cp,RC.voiced))||cpOpts(c.cp);']
];
function patch(s) {
  if (s.includes(MARK) || s.includes('<script id="fx177h_rt">')) throw new Error('fx177h already applied');
  for (const [a, b] of SWAPS) s = rep(s, a, b);
  const js = ('window.FX177H_ACC=' + JSON.stringify(ACC, (k, v) => k[0] === '_' ? undefined : v) + ';\n' + RT).replace(/<\/script/gi, '<\\/script');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx177h: no </body>');
  s = s.slice(0, i) + '<script id="fx177h_rt">\n' + js + '\n</script>\n' + s.slice(i);
  const j = s.indexOf('</head>'); if (j < 0) throw new Error('fx177h: no </head>');
  return s.slice(0, j) + MARK + '\n' + s.slice(j);
}
module.exports = { patch, SWAPS, MARK, RT, ACC };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('fx177h ok: ' + SWAPS.length + ' anchors; ' + s.length + ' -> ' + o.length);
}
