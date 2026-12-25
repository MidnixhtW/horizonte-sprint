/* rb172a (s172): La escalera v3, a rubric anchored to published can-do bands (out/briefs/rubric172.md).
   Late step: runs after cr170b (and after tw172a; nothing here anchors on tw172a). Runtime: tools/rb172a_rt.js. Table: tools/rb172a_rubric.json
   (injected as window.HZrubric172r before the runtime). One source of truth, window.HZrub172: every older entry point reads it.
   Anchors (each must match exactly once, through rep()):
   1  fx169f runtime: nivel169f() is wrapped by HZdec172r (v3 Nivel, misiones, next goal, boss); the answer logger feeds HZans172r;
      the letter toast, the celebration card and La escalera (openEsc169f / openStep169f) hand over to the v3 versions.
   2  fx169c (☰ menu): fn169c reads HZrub172.z (0-based mark / next: the off-by-one that showed «paso 2» while the map said «Peldaño 1»),
      and its seven proof chips show the misiones.
   3  Text: «siete pruebas» -> misiones; «Prueba de nivel» -> «Reto de nivel» (fx122 boss head, the boss toast, fx162a's banner).
   Refuses to apply twice. Exports patch(s, rt, data).  Usage: node tools/rb172a.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="rb172a" content="applied">';
const B = 'html body:not(#z172r):not(#y172r)';
const CSS = `<style id="rb172a">
${B} .esc172r{gap:10px}
${B} .esc172r .en154{display:block;font-size:12px;color:var(--ink2,#9aa3b8);font-weight:400}
${B} .esc172r .hd172r{display:flex;justify-content:space-between;align-items:center;gap:8px}
${B} .esc172r .kk172r{display:block;font-size:13px;font-weight:700;color:var(--ink2,#9aa3b8)}
${B} .esc172r .hd172r h1{font-size:24px;margin:0;color:var(--gold,#f0b429)}
${B} .esc172r .bb172r{display:flex;align-items:center;gap:10px}
${B} .esc172r .bt172r{flex:1;display:flex;gap:4px;height:12px}
${B} .esc172r .bt172r i{flex:1;border-radius:6px;background:var(--s3,#262d3d);border:1px solid var(--line,#3a4258)}
${B} .esc172r .bt172r i.on{background:var(--gold,#f0b429);border-color:var(--gold,#f0b429)}
${B} .esc172r .bt172r i.half{background:var(--gold-d,#8a6a1c);border-color:var(--gold,#f0b429)}
${B} .esc172r .bo172r{font-size:14px;font-weight:700;color:var(--ink2,#9aa3b8);padding:4px 10px;border:1px dashed var(--line,#3a4258);border-radius:var(--r2,8px);text-align:center}
${B} .esc172r .bo172r.on{color:#141a2e;background:var(--gold,#f0b429);border:1px solid var(--gold,#f0b429)}
${B} .esc172r .bo172r.on .en154{color:#141a2e}
${B} .esc172r .ml172r{font-size:14px}
${B} .esc172r .ms172r{display:grid;grid-template-columns:1fr 1fr;gap:8px}
${B} .esc172r .mi172r{display:flex;gap:12px;align-items:flex-start;padding:10px 12px;border-radius:var(--r2,8px);background:var(--s2,#1b2130);border:1px solid var(--s3,#262d3d)}
${B} .esc172r .mi172r.ok172r{border-color:var(--good,#3ecf8e)}
${B} .esc172r .mi172r.dim172r{opacity:.7}
${B} .esc172r .mi172r.cur172r{border-color:var(--gold,#f0b429);box-shadow:inset 0 0 0 2px var(--gold,#f0b429)}
${B} .esc172r .mi172r .ic172r{font-size:28px;line-height:1.1;min-width:36px;text-align:center}
${B} .esc172r .mi172r .tx172r{flex:1;min-width:0;font-size:14px;line-height:1.3}
${B} .esc172r .mi172r .tx172r b{font-size:17px}
${B} .esc172r .mi172r.cur172r .tx172r b{color:var(--gold,#f0b429)}
${B} .esc172r .ln172r{font-size:14px;margin-top:4px}
${B} .esc172r .pr172r{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:6px}
${B} .esc172r .pp172r{display:inline-flex;gap:4px;align-items:center}
${B} .esc172r .pp172r i{display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--s3,#262d3d);border:1px solid var(--line,#3a4258)}
${B} .esc172r .pp172r i.on{background:var(--gold,#f0b429);border-color:var(--gold,#f0b429)}
${B} .esc172r .wk172r{font-size:13px;font-weight:600}
${B} .esc172r .wk172r .i172r{display:inline;margin-left:6px}
${B} .esc172r .cta172r{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;padding:12px 18px;text-align:left;min-height:64px}
${B} .esc172r .cta172r .cl172r{font-size:13px;font-weight:700}
${B} .esc172r .cta172r .pd172r{font-weight:400;margin-left:8px;opacity:.8}
${B} .esc172r .cta172r .cm172r{font-size:21px}
${B} .esc172r .cta172r .cw172r{font-size:14px}
${B} .esc172r .cta172r .en154{color:inherit;opacity:.8}
${B} .esc172r .go172r{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
${B} .esc172r .dy172r{font-size:13px;color:var(--ink2,#9aa3b8);margin-left:auto}
${B} .esc172r .tr172r{display:flex;gap:4px}
${B} .esc172r .zt172r{flex:1;min-width:0;padding:6px;border-radius:6px;background:var(--s2,#1b2130);border:1px solid var(--s3,#262d3d);font-size:12px;color:var(--ink2,#9aa3b8);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.55}
${B} .esc172r .zt172r .zn172r{font-weight:700}
${B} .esc172r .zt172r.past{opacity:.8;color:var(--gold,#f0b429)}
${B} .esc172r .zt172r.now{flex:3;opacity:1;color:#141a2e;background:var(--gold,#f0b429);border-color:var(--gold,#f0b429);font-weight:700;font-size:13px}
${B} .esc172r .zt172r.next{flex:2.4;opacity:.95;color:var(--ink,#e8ecf4);border-style:dashed;font-size:13px}
${B} .esc172r .zt172r.sel{box-shadow:inset 0 0 0 2px var(--gold,#f0b429);opacity:1}
${B} .esc172r .sg172r{display:grid;grid-template-columns:1fr 1fr;gap:6px}
${B} .esc172r .st169f{display:flex;gap:8px;align-items:center;padding:3px 6px;border-radius:var(--r2,8px)}
${B} .esc172r .st169f.cur169f{box-shadow:inset 0 0 0 1px var(--gold,#f0b429)}
${B} .esc172r .st169f .tx169f{flex:1;min-width:0;font-size:14px}
${B} .esc172r .mk169f{min-width:34px;text-align:center}
${B}.ts1 .esc172r .mi172r .ln172r{display:none}
${B}.ts2 .esc172r .mi172r .ln172r,${B}.ts2 .esc172r .mi172r .en154,${B}.ts2 .esc172r .st169f .en154{display:none}
${B}.ts2 .esc172r .zt172r.next{flex:1.4}
${B} .nv172r .ms172r{display:flex;flex-direction:column;gap:4px;text-align:left}
</style>`;
const EDITS = [
  /* ---- 1 fx169f runtime ---- */
  ['function nivel169f(){if(cache169f&&',
   'function nivel169f(){let v0=nivelRaw169f();try{if(window.HZdec172r)v0=HZdec172r(v0,{step:stepInfo169f,NOR:NOR169f,won:bossWon169f,its:itemsOfStep169f,stepsOf:stepsOf169f,S:S169f})||v0}catch(_){}if(!last169f)last169f={n:v0.n,sub:v0.sub};return v0}\nfunction nivelRaw169f(){if(cache169f&&'],
  ['if(!last169f)last169f={n:v.n,sub:v.sub};return v}', 'return v}'],
  ['const KD=(R169f.kinds||{})[k]||{},td=day169f(t);',
   'const KD=(R169f.kinds||{})[k]||{},td=day169f(t);try{window.HZans172r&&HZans172r(id,k,ok,opts,t,td,stepsOf169f(id).s,rec)}catch(_){}'],
  ['else{const c=v.crit[v.sub-1]||v.crit.filter(x=>x.ok).pop();', 'else{if(window.HZupT172r){try{HZupT172r(was,v);return}catch(_){}}const c=v.crit[v.sub-1]||v.crit.filter(x=>x.ok).pop();'],
  ['function celebrate169f(v){try{sfx.rank()}', 'function celebrate169f(v){if(window.HZcele172r){try{return HZcele172r(v)}catch(_){}}try{sfx.rank()}'],
  ['function openEsc169f(n){open169f=n||null;', 'function openEsc169f(n){if(window.HZscr172r){try{return HZscr172r(n,null)}catch(_){}}open169f=n||null;'],
  ['function openStep169f(n){n=Math.max(1,Math.min(40,+n||1));', 'function openStep169f(n){n=Math.max(1,Math.min(40,+n||1));if(window.HZscr172r){try{return HZscr172r(null,n)}catch(_){}}'],
  /* ---- 2 fx169c (☰ menu) ---- */
  ['function fn169c(k){const H=window.HZescalera', 'function fn169c(k){try{const Z=window.HZrub172&&HZrub172.z;if(Z&&Z[k])return Z[k]}catch(_){}const H=window.HZescalera'],
  ['${PRF169c.map((p,k)=>{const ok=!!(v.crit[k]&&v.crit[k].ok);', '${((v.crit[0]&&v.crit[0].m172r)?v.crit.map(c=>[c.es,c.en]):PRF169c).map((p,k)=>{const ok=!!(v.crit[k]&&v.crit[k].ok);'],
  ['Siguiente prueba: <b>${E169c(PRF169c[first][0])}</b>', '${v.crit[first]&&v.crit[first].m172r?"Siguiente misión":"Siguiente prueba"}: <b>${E169c(v.crit[first]&&v.crit[first].m172r?v.crit[first].es:PRF169c[first][0])}</b>'],
  ['Next proof: ${E169c(PRF169c[first][1])}', '${v.crit[first]&&v.crit[first].m172r?"Next quest: "+E169c(v.crit[first].en):"Next proof: "+E169c(PRF169c[first][1])}'],
  /* ---- 3 text ---- */
  ['Cuando tienes las siete pruebas de tu nivel, ganarle al jefe te sube de nivel.', 'Cuando cumples las misiones de tu nivel, ganarle al jefe te abre el siguiente.'],
  ['With all seven proofs of your level, a win takes you up a level.', 'With your level\'s quests done, a win opens the next one.'],
  ['«¡Tienes las siete pruebas! Reta a "+BOSS[s.bossReady[0]]+" y subes de nivel. Toca 🪜.» · Level-up check open: tap 🪜.',
   '«¡Cumpliste las misiones! Reta a "+BOSS[s.bossReady[0]]+" y abres el siguiente nivel. Toca 🪜.» · Boss open: tap 🪜.'],
  ['<div class="kk162a">⚔ Sin red · Prueba de nivel</div>', '<div class="kk162a">⚔ Sin red · Reto de nivel</div>'],
];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('rb172a: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('rb172a: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt, data) {
  if (/Math\.random/.test(rt)) throw new Error('rb172a: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('rb172a: runtime must stay local');
  if (/<\/script/i.test(rt) || /<\/script/i.test(data)) throw new Error('rb172a: runtime contains a closing script tag');
  if (/\b(CEFR|ACTFL|ILR)\b/.test(rt + data)) throw new Error('rb172a: band scale names must stay out of the page');
  new Function(rt); const D = JSON.parse(data);
  if (D.version !== 3 || D.levels.length !== 10 || D.levels.some(l => !(l.mis.length >= 2 && l.mis.length <= 4))) throw new Error('rb172a: rubric table is not v3');
  if (s.includes(MARK) || s.includes('<script id="rb172a_rt">') || s.includes('<style id="rb172a">')) throw new Error('rb172a already applied');
  if (!s.includes('<script id="fx169f_rt">')) throw new Error('rb172a: run after fx169f');
  if (!s.includes('cr170b')) throw new Error('rb172a: run after cr170b');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('rb172a: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="rb172a_rt">\nwindow.HZrubric172r=' + JSON.stringify(D) + ';\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, MARK, CSS, EDITS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('rb172a already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'rb172a_rt.js'), 'utf8'), fs.readFileSync(path.join(__dirname, 'rb172a_rubric.json'), 'utf8')));
  console.log('rb172a ok: ' + EDITS.length + ' anchors');
}
