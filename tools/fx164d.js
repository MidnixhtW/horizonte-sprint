/* fx164d (s164 package D «Text»): Spanish-first barrio, one glossary, one sub-line style, civilian and Caribbean names.
   Build-time (exact anchors, each must match once):
   1. the on-screen keyboard hook is removed: no «⌨ Escribir con el control» button is ever added next to a text input
      (no-typing rule); the OSK functions stay but nothing opens them.
   Runtime tools/fx164d_rt.js (see its header): NPC lines, names, glossary, «la señorita», number format, «·» pairs to en154,
   quiz options without vosotros or English distractors, toast and dialogue text.
   CSS: one sub-line look (en154 and the older hz-gl / s129en / en71 classes: muted, never bigger than the Spanish above it),
   the hidden «·» separator of split pairs, Caribbean arena art for the renamed backdrops (class names from fx163c stay),
   no inline Cinzel on the ☰ tile.
   Refuses to apply twice. Usage: node tools/fx164d.js [page.html] (default cur/emp.html). */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx164d" content="applied">';
const B = 'html body:not(#z164d)';
/* four ids: the older sub-line rules go up to three (html body:not(#z126):not(#y126) #view button .hz-gl) */
const B3 = 'html body:not(#z164d):not(#y164d):not(#x164d):not(#w164d)';
const CSS = `<style id="fx164d">
${B3} .sep164d,${B3} .old164d{display:none!important}
${B3} .en154,${B3} .hz-gl,${B3} .s129en,${B3} .en71{font-size:max(12px,.8em)!important;line-height:1.25!important;font-weight:400!important;opacity:.78;letter-spacing:0!important;text-transform:none!important;font-family:system-ui,-apple-system,sans-serif!important}
${B} .en154.pr164d{display:block;margin-top:1px;white-space:normal}
${B} .btn .en154.pr164d,${B} .btn .hz-gl{display:block}
${B} .toast .en154{display:block}
${B3} #view .cz164d{display:block!important;-webkit-line-clamp:unset!important;line-clamp:unset!important;max-height:none!important;overflow:visible!important;white-space:normal!important;text-overflow:clip!important}
${B3} #view .cz164d .en154{display:block!important}
${B} #tzMenuBtn{font-family:inherit!important;letter-spacing:normal!important}
${B} .arena.ar-tatacoa{background:radial-gradient(ellipse 20% 26% at 50% 70%,#6b4a2e 0 58%,transparent 60%),radial-gradient(ellipse 7% 3% at 50% 52%,#8a6440 0 70%,transparent 72%),linear-gradient(180deg,#f7c98a 0%,#f2a65a 34%,#a9b86a 58%,#5a7f3e 80%,#3a5a2a 100%)!important}
${B} .arena.ar-nevado{background:radial-gradient(circle at 78% 22%,#fff4c2 0 5%,rgba(255,244,194,.35) 6%,transparent 16%),linear-gradient(180deg,#9fd8ef 0%,#c9ecf5 34%,#36b6c6 50%,#1f9fb0 61%,#f4ead2 66%,#eadbb8 100%)!important}
${B} .arena.ar-cocora{background:linear-gradient(90deg,transparent 0 29%,#5b3a22 29% 30%,transparent 30% 72%,#5b3a22 72% 73%,transparent 73%) 0 18%/100% 40% no-repeat,radial-gradient(ellipse 14% 7% at 30% 58%,#3f7a3a 0 90%,transparent 92%),radial-gradient(ellipse 10% 5% at 73% 60%,#2f6a32 0 90%,transparent 92%),linear-gradient(180deg,#a9dcee 0%,#d6f0f5 36%,#26a7bd 54%,#168aa0 76%,#0e6b80 100%)!important}
</style>`;
const OSK_A = `new MutationObserver(()=>{document.querySelectorAll('#view textarea:not([readonly]),#view input[type=text],#view input:not([type])').forEach(el=>{if(el.id==="rci"||el.dataset.osk)return;el.dataset.osk=1;
  const b=document.createElement("button");b.type="button";b.className="btn sm";b.textContent="⌨ Escribir con el control · Type with controller";b.onclick=()=>oskOpen(el);el.insertAdjacentElement("afterend",b)})}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});`;
const OSK_B = '/* fx164d: no typing anywhere, so no on-screen keyboard hook on text inputs */';
const EDITS = [[OSK_A, OSK_B]];
/* 2. «vosotros» never as a quiz or scene option: the wrong options that used it get another learner error (whole string
   literals only, so a longer explanation that mentions the word is left alone). Soft: another package may already have
   rewritten a scene, so a missing string is reported, not fatal. The holiday events (eventsFor) live in a closure, so their
   options can only change here. */
const VOS = {
  '¡Qué alegría conoceros! Me han hablado mucho de ustedes.': '¡Qué alegría conocerte! Me han hablado mucho de ustedes.',
  '«Conoceros» is Spain\'s vosotros. In Colombia: conocerlos.': '«Conocerte» is for one person. The whole family: conocerlos.',
  '¡Qué alegría conocerlos! Me han hablado mucho de vosotros.': '¡Qué alegría conocerlos! Me han hablado mucho de tú.',
  'Hoy no, señor, pero gracias. Me alegra mucho rezar con vosotros.': 'Hoy no, señor, pero gracias. Me alegra mucho rezar con tú.',
  '¡Feliz Navidad! La pasé muy bien con vosotros.': '¡Feliz Navidad! La pasé muy bien con tú.',
  '¡Qué bonito! ¿Puedo ir con vosotros?': '¡Qué bonito! ¿Puedo ir con tú?',
  'Colombia uses ustedes, never vosotros.': 'After con, say ustedes for a group. For one person it\'s contigo, never «con tú».',
  'Colombia uses ustedes, not vosotros.': 'After «de», never tú. To the family: de ustedes.',
  '¿Vosotros vais al centro a las cinco?': '¿Ustedes vamos al centro a las cinco?',
  'Colombia uses ustedes, never vosotros. A qué hora asks what time.': 'For a group, it\'s ustedes van. A qué hora asks what time.',
  'Colombia uses ustedes.': 'After con, say ustedes for a group. For one person it\'s contigo, never «con tú».'
};
function soft(s, log) { for (const [a, b] of Object.entries(VOS)) { const q = JSON.stringify(a), k = s.split(q).length - 1; log.push([a.slice(0, 40), k]); if (k) s = s.split(q).join(JSON.stringify(b)) } return s }
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('fx164d: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 70));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx164d: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx164d: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx164d: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes('<style id="fx164d">') || s.includes(MARK)) throw new Error('fx164d already applied');
  for (const [a, b, n] of EDITS) s = rep(s, a, b, n);
  const log = []; s = soft(s, log); patch.log = log;
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx164d: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx164d_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, CSS, EDITS, VOS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx164d already applied');
  if (!s.includes('<meta name="fx163c"')) throw new Error('fx164d: run after fx163c');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx164d_rt.js'), 'utf8')));
  console.log('fx164d ok; vosotros options replaced: ' + patch.log.map(([a, k]) => k).join(','));
}
