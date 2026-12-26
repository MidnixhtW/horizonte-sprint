/* fx177c (wild creature level band follows the buddy; the auto-win repel becomes a one-question «pelea rápida»). Late build step,
   after un174d (needs cr170a + cr170b). Report: out/briefs/fx177c.md. Runtime: tools/fx177c_rt.js (names end in 177c).
   Three edits inside cr170a's runtime block (<script id="cr170a_rt">), each anchor exactly once (rep throws otherwise):
     1  fight170a("wild"): the spawn passes through HZfx177c.wild (partner-anchored level) right after cr170b's species pick
     2  the repel line: with fx177c on, the skipped fight becomes a quick fight instead of repelWin170a (kill switch off: unchanged)
     3  the fight start: a quick fight's foe gets 1 Vida (HZfx177c.quick) and the intro says so. The battle170a line itself is not
        touched (fx176c owns that anchor), so the two steps apply in either order.
   Then the runtime goes in before </body>. Refuses to apply twice. Exports patch(s). Usage: node tools/fx177c.js [page.html] (default cur/emp.html) */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="fx177c" content="applied">';
const RT = fs.readFileSync(path.join(__dirname, 'fx177c_rt.js'), 'utf8');
const EDITS = [
  ['const w=spawnPref170b(R,next170a(),s.seen,s.own,rng);',
   'let w=spawnPref170b(R,next170a(),s.seen,s.own,rng);try{if(w&&W170a.HZfx177c)w=W170a.HZfx177c.wild(w,R,s.team[0]?lv170a(s.team[0]):0,rng)||w}catch(_){}'],
  ['if(lead&&repel170a(w.lv,lv170a(lead),o3,s.repel))return repelWin170a(w);\n    foes=[{id:w.sp,lv:w.lv,form:1}];',
   'let q177c=0;if(lead&&repel170a(w.lv,lv170a(lead),o3,s.repel)){if(!(W170a.HZfx177c&&W170a.HZfx177c.quickOn()))return repelWin170a(w);q177c=1}\n    foes=[{id:w.sp,lv:w.lv,form:1,q177c}];'],
  ['CR170a.rng=rng;CR170a.ctx={kind,T,opts,whoEn:T?T.en:"",msg:intro170a(kind,T,foes[0]),end:""};',
   'try{if(foes[0]&&foes[0].q177c&&W170a.HZfx177c)CR170a.S=W170a.HZfx177c.quick(CR170a.S)||CR170a.S}catch(_){}\n  CR170a.rng=rng;CR170a.ctx={kind,T,opts,whoEn:T?T.en:"",msg:intro170a(kind,T,foes[0]),end:""};try{if(CR170a.S&&CR170a.S.q177c&&W170a.HZfx177c)CR170a.ctx.msg=W170a.HZfx177c.introQ(CR170a.ctx.msg)}catch(_){}'],
];
function rep(s, a, b) {
  const k = s.split(a).length - 1;
  if (k !== 1) throw new Error('fx177c: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  return s.replace(a, () => b);
}
function patch(s) {
  if (s.includes(MARK) || s.includes('<script id="fx177c_rt">')) throw new Error('fx177c already applied');
  const tag = '<script id="cr170a_rt">', a = s.indexOf(tag);
  if (a < 0 || !s.includes('spawnPref170b')) throw new Error('fx177c: run after cr170a + cr170b (no cr170a_rt block with spawnPref170b)');
  if (s.indexOf(tag, a + 1) >= 0) throw new Error('fx177c: two cr170a_rt blocks');
  const b = s.indexOf('</script>', a); if (b < 0) throw new Error('fx177c: cr170a_rt block not closed');
  let blk = s.slice(a, b);
  for (const [x, y] of EDITS) {
    const out = s.split(x).length - 1 - (blk.split(x).length - 1);
    if (out) throw new Error('fx177c: anchor also outside cr170a_rt (' + out + 'x): ' + x.slice(0, 90));
    blk = rep(blk, x, y);
  }
  s = s.slice(0, a) + blk + s.slice(b);
  const js = RT.replace(/<\/script/gi, '<\\/script');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx177c: no </body>');
  s = s.slice(0, i) + '<script id="fx177c_rt">\n' + js + '\n</script>\n' + s.slice(i);
  const j = s.indexOf('</head>'); if (j < 0) throw new Error('fx177c: no </head>');
  return s.slice(0, j) + MARK + '\n' + s.slice(j);
}
module.exports = { patch, EDITS, MARK, RT };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('fx177c ok: ' + EDITS.length + ' edits in cr170a_rt + runtime; ' + s.length + ' -> ' + o.length);
}
