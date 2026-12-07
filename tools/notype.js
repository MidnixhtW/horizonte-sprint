/* No typing anywhere in the game (user rule, 2026-12-04): everything works with a controller and taps.
   Last build step, after add68.js:  node tools/notype.js [html]   (default cur/emp.html)
   1. Recall mode (type the number) can never come back.
   2. Emily's weekly challenge: pick 5 voiced phrases instead of typing them.
   3. Backup import: load a save file instead of pasting a code.
   Then it fails the build if any text box or textarea that takes typing is left (readonly and file pickers are fine). */
const fs = require('fs'), path = require('path');
const f = path.resolve(process.argv[2] || path.join(__dirname, '../cur/emp.html'));
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) { console.error('notype: expected ' + n + ' of: ' + a.slice(0, 90) + ' (found ' + c + ')'); process.exit(1) } s = s.split(a).join(b) };

/* 1 */
rep('if(st.recall&&!noRecall&&recallable(it))', 'if(false&&st.recall&&!noRecall&&recallable(it))');

/* 2 */
const emiOld = s.slice(s.indexOf('  if(E.ph.length<5){body.innerHTML=`<div class="win"><b>💌 Reto de Emily</b>'), s.indexOf('HZlife("emi")};return}', s.indexOf('function lifeEmi(')) + 'HZlife("emi")};return}'.length);
if (!emiOld.startsWith('  if(E.ph.length<5)') || emiOld.length > 1500) { console.error('notype: Emily block not found'); process.exit(1) }
rep(emiOld, fs.readFileSync(path.join(__dirname, 'notype_emi.txt'), 'utf8').split(String.fromCharCode(13)).join('').trimEnd());

/* 3  Backup: a newer section already adds "Download save file" and "Load save file" (file picker) at the top of this
      screen, so the old paste box and its restore handler are removed outright (final audit, 2026-12-05). */
rep(String.raw`<div class="win stack small"><div><b>Import.</b> Paste a save code here to restore it. This replaces your current progress.</div>
    <textarea id="bkin" rows="5" placeholder="Paste your save code" style="width:100%;font:12px monospace;background:#0A0F1E;color:var(--ink);border:2px solid var(--line);border-radius:6px;padding:8px"></textarea>
    <button class="btn wide" id="bkload">Restore this save</button></div></div>` + '`;', '</div>`;');
{ const a = s.indexOf('let armed=0;$("#bkload").onclick='), b = a < 0 ? -1 : s.indexOf('location.reload()}', a);
  if (a < 0 || b < 0 || b - a > 900 || s.indexOf('let armed=0;$("#bkload")', a + 1) >= 0) { console.error('notype: old restore handler not found'); process.exit(1) }
  s = s.slice(0, a) + s.slice(b + 'location.reload()}'.length) }
if (/id="bk(in|load)"|#bk(in|load)(?![\w-])/.test(s)) { console.error('notype: old import pieces left'); process.exit(1) }
/* Emily: "Cambiar frases" now draws a different 12 (it used to rebuild the same weekly pool) */
rep('document.getElementById("emiNew").onclick=()=>{E.ph=[];E.ok={};save();HZlife("emi")}}', 'document.getElementById("emiNew").onclick=()=>{E.ph=[];E.ok={};E.pk=[];E.rl=(E.rl||0)+1;save();HZlife("emi")}}');

/* 4  dead code that still holds typing boxes: recall's number field and the old "your own hook" editor (nothing opens either) */
for (const re of [/<input id="rci"[^>]*>/g, /<textarea rows="2" maxlength="200" placeholder="Your own way to remember it[^>]*>/g]) {
  const n = (s.match(re) || []).length; if (n !== 1) { console.error('notype: expected 1 of ' + re + ', found ' + n); process.exit(1) } s = s.replace(re, '') }
rep('document.addEventListener("click",e=>{const b=e.target.closest("[data-hookedit]");if(!b)return;', 'document.addEventListener("click",e=>{const b=e.target.closest("[data-hookedit]");if(!b||true)return;');

/* check: no typing box left */
const left = [];
const re = /<textarea\b[^>]*>|<input\b[^>]*>/g; let m;
while ((m = re.exec(s))) { const t = m[0]; if (/\breadonly\b/.test(t) || /type="(file|checkbox|radio|range|hidden|button)"/.test(t)) continue; left.push(t.slice(0, 80) + ' @' + m.index) }
/* the old hook editor is dead code (nothing renders a data-hookedit button); fail if something starts rendering one */
if (/data-hookedit="/.test(s)) left.push('a data-hookedit button is rendered (hook editor types)');
if (left.length) { console.error('notype: typing boxes left:\n  ' + left.join('\n  ')); process.exit(1) }
fs.writeFileSync(f, s);
console.log('notype ok: recall off, Emily picks, old import removed; no typing boxes left');
