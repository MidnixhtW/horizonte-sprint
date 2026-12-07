/* dc95: take out code nothing uses (last build step).
   1 Functions and consts declared but never called or read anywhere in the page.
   2 Originals of functions that a later step replaces before anything can call them: kept as empty stubs.
   3 Dead branches and leftover placeholders. Every cut must match exactly once. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('dc95-applied')) throw new Error('dc95 already applied');
const before = s.length;
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('dc95: expected ' + n + ' of ' + a.slice(0, 80) + ', found ' + c); s = s.split(a).join(b); }
// end of a {...} block, skipping strings, template literals (with ${} nesting) and comments
function blockEnd(i) {
  let d = 0; const st = [];
  for (let j = i; j < s.length; j++) {
    const c = s[j], top = st[st.length - 1];
    if (top === '"' || top === "'") { if (c === '\\') j++; else if (c === top) st.pop(); continue }
    if (top === '`') { if (c === '\\') j++; else if (c === '`') st.pop(); else if (c === '$' && s[j + 1] === '{') { st.push('${'); j++ } continue }
    if (c === '/' && s[j + 1] === '/') { j = s.indexOf('\n', j); continue }
    if (c === '/' && s[j + 1] === '*') { j = s.indexOf('*/', j) + 1; continue }
    if (c === '"' || c === "'" || c === '`') { st.push(c); continue }
    if (c === '{') { if (top === '${') st.push('{'); else d++; continue }
    if (c === '}') { if (top === '{') { st.pop(); continue } if (top === '${') { st.pop(); continue } d--; if (!d) return j + 1 }
  }
  throw new Error('dc95: no block end');
}
function fnText(name) {
  const re = new RegExp('function\\s+' + name.replace(/\$/g, '\\$') + '\\s*\\(', 'g'); const ms = [...s.matchAll(re)];
  if (ms.length !== 1) throw new Error('dc95: ' + name + ' declared ' + ms.length + ' times');
  const i = ms[0].index; return s.slice(i, blockEnd(s.indexOf('{', i)));
}
const cut = [], stub = [];
// 1 never used
for (const n of ['crateReveal', 'makeRaidQ', 'interleaveCh', 'talkBuild', 'npcMood', 'qFromCard', 'webIntro']) { const t = fnText(n); rep(t, ''); cut.push(n + ' ' + t.length) }
rep('const regItems=r=>MITEMS.filter(it=>r.chs.includes(it.ch));', '');
rep('const regCards=r=>CARDS.filter(c=>r.chs.includes(c.ch));', '');
rep('const tok55=t=>nacc54(t).replace(/[^a-zñ ]+/g," ").split(/\\s+/).filter(Boolean);', '');
rep('const D51=(st.in48=st.in48||{});', 'st.in48=st.in48||{};');
function cutLine(start) { const i = s.indexOf(start); if (i < 0 || s.indexOf(start, i + 1) >= 0) throw new Error('dc95: line not unique: ' + start); let e = s.indexOf('\n', i); if (e < 0) e = s.length; s = s.slice(0, i) + s.slice(e); }
cutLine("const _sbEcho = (typeof startBattle==='function') ? startBattle : null;");
cutLine('// No-op placeholder to keep the chain readable.');
cutLine("const _sbDrama = (typeof startBattle==='function') ? startBattle : null;");
cutLine("const _scnDrama = (typeof startScene==='function') ? startScene : null;");
cutLine('// setInterval(triggerDrama, 90000);');
// 1b second round: data and copies only the removed code used, or nothing ever read
// whole "const NAME=[...];" or "const NAME={...};" with nested brackets, strings and templates skipped
function constText(name) {
  const key = 'const ' + name + '=', i = s.indexOf(key);
  if (i < 0 || s.indexOf(key, i + 1) >= 0) throw new Error('dc95: const not unique: ' + name);
  let j = i + key.length; const open = s[j]; if (open !== '[' && open !== '{') throw new Error('dc95: ' + name + ' is not a table');
  const st = []; let d = 0;
  for (; j < s.length; j++) {
    const c = s[j], top = st[st.length - 1];
    if (top === '"' || top === "'" || top === '`') { if (c === '\\') j++; else if (c === top) st.pop(); continue }
    if (c === '"' || c === "'" || c === '`') { st.push(c); continue }
    if (c === '[' || c === '{') d++; else if (c === ']' || c === '}') { d--; if (!d) break }
  }
  if (s[j + 1] !== ';') throw new Error('dc95: ' + name + ' table not closed by ;');
  return s.slice(i, j + 2);
}
for (const n of ['GREM', 'GCOL', 'ICONS', 'ESC_ST']) { const t = constText(n); rep(t, ''); cut.push(n + ' ' + t.length) }
{ const t = fnText('triggerDrama'); rep(t, ''); cut.push('triggerDrama ' + t.length) }
rep('const OFFBOOK=new Set();', '');
rep('const BOARD_RAID={};', '');
rep('const SRC_={};', '');
rep('const _bossesAt=bossesAt;', '');
rep('const _curFLg=curFL;', '');
rep('const DAYMS=864e5,dkey=d=>d.toISOString().slice(0,10);', '');
cutLine('const _recDrama2 = record;');
cutLine('const ALB_TOTAL=()=>');
cutLine('const recallable=it=>');
// 1c the NPC drama system (its only trigger is gone) and the notification center nothing ever posts to, with its always-empty 🔔 menu button
function cutBetween(a, b) { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('dc95: span not unique: ' + a); cut.push('span ' + (j - i)); s = s.slice(0, i) + s.slice(j); }
cutBetween('/* ===== NPC drama system (Sims/Tomodachi vibe) ===== */', '// Bell button injection into menu');
cutLine("wrap.appendChild(mk('🔔', renderNotifications, 'btn sm'));");
// 2 replaced before any call: keep the name, drop the body
for (const n of ['igInspect', 'lifeAlb', 'placementIntro', 'firePend54']) { const t = fnText(n); const head = t.slice(0, t.indexOf(')') + 1); rep(t, head + '{}'); stub.push(n + ' ' + t.length) }
// 3 dead branch (the recall shortcut was switched off with false&&)
rep('if(false&&st.recall&&!noRecall&&recallable(it))return{it,q:it.q,recall:true,opts:[{t:it.a,ok:true}],why:""};', '');
rep('</head>', '<meta name="dc95-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('dc95 ok, removed', before - s.length, 'chars | cut:', cut.join(', '), '| stubbed:', stub.join(', '));
