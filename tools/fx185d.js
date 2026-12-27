/* fx185d (s156): three playtest fixes. Late build step (after fx184w, before zz179base). Runtime: tools/fx185d_rt.js.
   A  Map speech bubbles stay clear of the DOM panels over the map. The bubble drawing leaves fx171b_rt for fx185d_rt; the map frame
      queues bubbles and draws them last.
   B  Wild creature fights: when the next right Frase would knock out a creature you do not own, one line says so above the actions and
      «Invitar» gets a gold outline. The answer comes from cr170a's own step on a copy of the fight (racha x3, picado, firme, a due
      twist included). Focus, odds and damage are untouched. When a full result panel leaves the arena too short for the two cards (ts1 / ts2),
      the panel and your card tighten. Toasts move beside the title during a fight, off the action buttons.
   C  English sub-lines for the dialogue-box lines that had none.
   Anchors through rep() exactly once. Refuses to apply twice. Exports patch(s, rt). Usage: node tools/fx185d.js [page.html] */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="fx185d" content="applied">';
const NUDGE = ['Un golpe más y cae: ¡dale a Invitar!', "One more hit and it's down: pick Invite!"];
const R = 'html body:not(#z185d):not(#y185d) #cr170root';
/* un174a's button border carries ten ids */
const G = 'html' + [...'abcdefghijkl'].map(c => ':not(#' + c + '185d)').join('') + ' body #cr170root';
const CSS = `<style id="fx185d">
${R} .crn185d{font-size:16px;line-height:1.3;color:var(--ink);padding-left:10px;border-left:3px solid var(--gold)}
${R} .crn185d b{font-weight:600}
${R} .crn185d .cren{display:inline;font-size:13px;margin-left:8px;color:var(--ink2)}
${R} .crn185d.in185d{animation:n185d 180ms ease-out}
@keyframes n185d{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}
${G} .btn.inv185d{border-color:var(--gold)!important}
${G} .btn.inv185d:not(:focus){box-shadow:inset 0 0 0 1px var(--gold)!important}
@media (prefers-reduced-motion:reduce){${R} .crn185d.in185d{animation:none}}
/* the corner toasts sat on Invitar: in a fight they go to the free space beside the title */
html body:not(#z185d):not(#y185d):not(#x185d):has(#cr170root[data-scr="battle"]) #toast126{bottom:auto!important;top:10px!important;right:auto!important;left:50%!important;transform:translateX(-50%);align-items:center}
/* a full result panel at ts1 / ts2: English beside the Spanish, and your card with each bar beside its number, so the cards stay inside the arena */
${R}.tight185d .crpanel :is(.crmsg,.crteach170b) .cren{display:inline;margin-left:6px}
${R}.tight185d .crpanel{gap:8px;padding:10px 14px}
${R}.tight185d .crteach170b{padding:5px 12px}
${R}.tight185d .crarena{padding:8px 24px;row-gap:4px}
${R}.tight185d .crmeinfo{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:4px 10px;padding:8px 12px}
${R}.tight185d .crmeinfo :is(.crnm,.crln:has(.crfit)){grid-column:1/-1}
</style>`;
/* cr170a's closure: would the next right Frase down this creature? (F.catch / own / mode: only when inviting it makes sense) */
const KO = `/* the next right Frase, played on a copy of the fight with the real rules */
function ko185d(S,C){try{const F=S.foes[S.f],s=sv170a();if(S.mode!=="wild"||!F||F.hp<=0||SPX170a[F.id].catch===false||!s||s.own[F.id])return false;
  const T=W170a.HZtw172a,ev=T&&T.due?T.due(S,C):null,r=rng170a(1);let N=step0170a(Object.assign({},S,{phase:"choose"}),{t:"frase",q:{q:"",opts:[{t:"",ok:true}]}},r);
  if(ev)T.boost(ev,N,N.foes[N.f]);N=step0170a(N,{t:"pick",k:0},r);return N.foes[S.f].hp<=0}catch(_){return false}}
/* the entrance plays once per creature */
function nudge185d(S,C){const first=C.n185d!==S.f;C.n185d=S.f;return \`<div class="crn185d\${first?" in185d":""}" role="status"><b lang="es">${NUDGE[0]}</b>\${gl170a(${JSON.stringify(NUDGE[1])})}</div>\`}
`;
const EDITS = [
  /* A */
  ['const r = m0.apply(this, arguments); routeDraw171b(cx, camX, camY, s, t, T); return r };',
    'const B = window.HZ185d; if (B) B.begin(); try { const r = m0.apply(this, arguments); routeDraw171b(cx, camX, camY, s, t, T); return r } finally { if (B) B.flush() } };'],
  /* B */
  ['function panel170a(S,C,ui){', KO + 'function panel170a(S,C,ui){'],
  ['return `<div class="cracts four"><button class="btn gold" data-cr="frase">', 'const ko=ko185d(S,C);return `${ko?nudge185d(S,C):""}<div class="cracts four"><button class="btn gold" data-cr="frase">'],
  ['`<button class="btn" data-cr="invitar" ${weak?"":"disabled"}>', '`<button class="btn${ko?" inv185d":""}" data-cr="invitar" ${weak?"":"disabled"}>'],
  ['else if(ev==="luz"&&Fo&&Fo.hp>0)Fo.hp=Math.max(0,Fo.hp-Math.max(1,Math.round(Fo.max*.25)));else if(ev==="pico")S.od=S.odMax;', 'else if(ev==="luz"||ev==="pico")boost185d(ev,S,Fo);'],
  ['function due172a(S,C){', '/* what a right twist line does to the fight before the hit */\nfunction boost185d(ev,S,Fo){if(ev==="luz"&&Fo&&Fo.hp>0)Fo.hp=Math.max(0,Fo.hp-Math.max(1,Math.round(Fo.max*.25)));else if(ev==="pico")S.od=S.odMax}\nfunction due172a(S,C){'],
  ['hint:hint172a,needs:', 'hint:hint172a,due:(S,C)=>S&&C&&C.tw?due172a(S,C):null,boost:boost185d,needs:']
];
/* the cards against the arena, checked before the sprites are sized; again when a twist line lands after the fit */
const TIGHT = `  R.classList.remove("tight185d");{const A=R.querySelector(".crarena");if(A&&R.dataset.scr==="battle"){A.querySelectorAll("canvas").forEach(c=>{c.style.height="0"});const a=A.getBoundingClientRect();
    if([...A.querySelectorAll(".crinfo")].some(e=>{const r=e.getBoundingClientRect();return r.bottom>a.bottom+1||r.top<a.top-1}))R.classList.add("tight185d")}}
`;
EDITS.push(["  R.querySelectorAll(\"canvas[data-big]\").forEach(c=>{const b=c.parentElement;if(!b)return;", TIGHT + "  R.querySelectorAll(\"canvas[data-big]\").forEach(c=>{const b=c.parentElement;if(!b)return;"],
  ['    if(A.ui&&A.ui.wobbling)return;\n    if(["win"', '    const n185d=R.querySelectorAll(".crmsg.tw172a,.crtele.tw172a").length;if(n185d&&R.__n185d!==n185d&&W172a.HZrefit176b){R.__n185d=n185d;W172a.HZrefit176b();R.querySelectorAll("canvas[data-cr170]").forEach(c=>{c.__tw172a=""});paint172a(R)}\n    if(A.ui&&A.ui.wobbling)return;\n    if(["win"']);
/* the old bubble drawing in fx171b_rt */
const CUT = ['  /* canvas pixels per CSS pixel (text sizes stay >= 12 CSS px) */', "  /* ---------- 3: one goal, the route's ---------- */"];
const cnt = (s, a) => s.split(a).length - 1;
function rep(s, a, b) {
  const k = cnt(s, a);
  if (k !== 1) throw new Error('fx185d: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  const i = s.indexOf(a);
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt) {
  rt = rt == null ? fs.readFileSync(path.join(__dirname, 'fx185d_rt.js'), 'utf8') : String(rt);
  if (s.includes(MARK) || s.includes('<script id="fx185d_rt">')) throw new Error('fx185d already applied');
  if (!s.includes('<meta name="fx184w" content="applied">')) throw new Error('fx185d: needs fx184w first');
  if (/Math\.random/.test(rt + KO)) throw new Error('fx185d: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx185d: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx185d: runtime contains a closing script tag');
  new Function(rt);
  for (const c of CUT) if (cnt(s, c) !== 1) throw new Error('fx185d: cut anchor matched ' + cnt(s, c) + 'x: ' + c);
  const i = s.indexOf(CUT[0]), j = s.indexOf(CUT[1]);
  if (j < i || j - i > 6000) throw new Error('fx185d: the bubble section is not where it was');
  s = s.slice(0, i) + s.slice(j);
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const e = s.lastIndexOf('</body>'); if (e < 0) throw new Error('fx185d: no </body>');
  s = s.slice(0, e) + CSS + '\n<script id="fx185d_rt">\n' + rt + '\n</script>\n' + s.slice(e);
  return rep(s, '</head>', MARK + '\n</head>');
}
module.exports = { patch, MARK, CSS, EDITS, KO, NUDGE };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html', s = fs.readFileSync(f, 'utf8'), o = patch(s);
  fs.writeFileSync(f, o);
  console.log('fx185d ok: ' + EDITS.length + ' anchors; ' + s.length + ' -> ' + o.length);
}
