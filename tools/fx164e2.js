/* fx164e2 (s164 «Aprender en el mapa»: Pensar, Escucha, Oído costeño, Tu entrenador and Cazapalabras live at real Cartagena places).
   Build-time: one tiny export inside the emp-rt section, so a person on the map can open the next story (Escucha) or thinking track (Pensar):
     window.HZpick164e2 = { ci(), lt() }   (same pick as the Hoy «Escuchar» row: first unfinished at your level, preferring ones with audio;
     when all are done, a fixed one by date: no chance).
   Runtime tools/fx164e2_rt.js: the five people + map signs + near card, X / «Siguiente paso» walk-there, Hoy rows walk-there, family
   destinations (Emily / Fredo in person, the rest as video calls on Emily's phone), «🗺 Aprender en la ciudad» in El Parche's list.
   Exact-string anchors (each must match once). Refuses to apply twice. Exports patch(s, rt) for the test.
   Usage: node tools/fx164e2.js [page.html]   (default cur/emp.html). Runs after fx164e1. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx164e2" content="applied">';
const A_LT = 'function ltStart(id){const T=LTB[id];';
const PICK = 'window.HZpick164e2={' +
  'pk:function(L,done,au){var a=L.filter(function(x){return !done(x)});var x=a.filter(au)[0]||a[0];if(x)return x;var b=L.filter(au);b=b.length?b:L;return b.length?b[new Date().getDate()%b.length]:null},' +
  'ci:function(){try{var fl=curFL(),L=CI.filter(function(x){return x.lv<=fl}),au=function(x){try{return !!(typeof VAUD!=="undefined"&&VAUD&&((x.id+".mp3") in VAUD))}catch(_){return false}};' +
  'var x=this.pk(L,function(x){return !!(st.ci&&st.ci.done&&st.ci.done[x.id])},au);if(!x)return false;ciStart(x.id);return true}catch(e){console.warn("fx164e2 ci",e);return false}},' +
  'lt:function(){try{var fl=curFL(),L=LT.filter(function(x){return x.lv<=fl});var x=this.pk(L,function(x){return !!(st.lt&&st.lt[x.id])},function(){return true});' +
  'if(!x)return false;ltStart(x.id);return true}catch(e){console.warn("fx164e2 lt",e);return false}}};';
const EDITS = [[A_LT, PICK + A_LT]];
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('fx164e2: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 70));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt + PICK)) throw new Error('fx164e2: runtime must not use chance');
  if (/setInterval\s*\(/.test(rt)) throw new Error('fx164e2: no new interval timers');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx164e2: runtime must stay local (no network)');
  if (/<\/script/i.test(rt)) throw new Error('fx164e2: runtime contains a closing script tag');
  new Function(rt); new Function(PICK.replace(/^window\./, 'var o=window;o.'));
  if (s.includes('HZpick164e2') || s.includes(MARK) || s.includes('<script id="fx164e2_rt">')) throw new Error('fx164e2 already applied');
  for (const [a, b, n] of EDITS) s = rep(s, a, b, n);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx164e2: no </body>');
  return s.slice(0, i) + '<script id="fx164e2_rt">\n' + rt + '\n</script>\n' + s.slice(i);
}
module.exports = { patch, EDITS, PICK, A_LT };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx164e2 already applied');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx164e2_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx164e2 ok');
}
