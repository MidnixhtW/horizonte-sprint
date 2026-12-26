/* un174d: title card on boot (head), screen transitions and cr170 fight feel (body). Runs after un174c.
   Every anchor matches exactly once; refuses to apply twice.
   Usage: node tools/un174d.js [page.html]   (default cur/emp.html) */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="un174d" content="applied">';
const RT = fs.readFileSync(path.join(__dirname, 'un174d_rt.js'), 'utf8');
const SPLIT = '/*@@body*/';
// the runtime's leading doc comment stays in the source; the page gets one short line instead (the @@ markers stay)
const lead = s => s.replace(/^\s*\/\*(?!@@)[\s\S]*?\*\/\s*/, '');
function parts(rt) {
  const s = String(rt || RT), i = s.indexOf(SPLIT);
  if (i < 0 || s.indexOf(SPLIT, i + 1) >= 0) throw new Error('un174d: runtime needs exactly one ' + SPLIT + ' marker');
  return { boot: '/* title card */\n' + lead(s.slice(0, i)), body: '/* transitions and fight feel */\n' + lead(s.slice(i + SPLIT.length)) };
}
const HEAD_A = '<html lang="es"><head><script id="fx150head">';
const J1 = 'if(!a)return;const rm=rm170a();\n  pop170a((e.fit===2?"¡"+e.dmg+"!":String(e.dmg)),e.fit===2?"var(--gold)":e.fit===.5?"var(--ink2)":"var(--ink)");';
const J1N = 'if(!a)return;const rm=rm170a();/* hit visuals: hitstop, flash, shake, number */const H174d=window.HZhit174d;let own174d=false;if(typeof H174d==="function"){try{own174d=!!H174d(e,a,f,rm)}catch(_){}}\n  if(!own174d)pop170a((e.fit===2?"¡"+e.dmg+"!":String(e.dmg)),e.fit===2?"var(--gold)":e.fit===.5?"var(--ink2)":"var(--ink)");';
const J2 = 'if(rm)return;a.classList.add("hs170");setTimeout(()=>a.classList.remove("hs170"),e.fit===2?120:70);if(f){f.classList.remove("crflash");void f.offsetWidth;f.classList.add("crflash")}\n  if(e.fit===2){a.classList.remove("crshake");void a.offsetWidth;a.classList.add("crshake");try{';
const J2N = 'if(rm)return;if(!own174d){a.classList.add("hs170");setTimeout(()=>a.classList.remove("hs170"),e.fit===2?120:70);if(f){f.classList.remove("crflash");void f.offsetWidth;f.classList.add("crflash")}}\n  if(e.fit===2){if(!own174d){a.classList.remove("crshake");void a.offsetWidth;a.classList.add("crshake")}try{';
const EDITS = [[J1, J1N], [J2, J2N]];
const R = 'html body:not(#z174d):not(#y174d) #cr170root';
const CSS = `<style id="un174d">
/* transitions, the fight wipe, hit feel and the catch card */
html body:not(#z174d) #view.vin{animation:none}
#wp174d{position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483000;pointer-events:none;image-rendering:pixelated;display:none}
${R} .crfoespr{position:relative}
${R} .crarena.hs174d canvas{animation-play-state:paused!important}
${R} .crarena.hs174d #crFoe{translate:3px -2px}
${R} #crFoe.fl174d{filter:brightness(0) invert(1)!important}
${R} .dn174d{position:absolute;top:6%;left:50%;z-index:3;transform:translate(-50%,0);pointer-events:none;white-space:nowrap;font-family:"Pixelify Sans","Press Start 2P",monospace!important;font-size:40px;font-weight:600;letter-spacing:0!important;line-height:1;font-variant-numeric:tabular-nums;color:var(--un-t1,#ece7dc);
  text-shadow:2px 0 0 #0f1216,-2px 0 0 #0f1216,0 2px 0 #0f1216,0 -2px 0 #0f1216,2px 2px 0 #0f1216,-2px 2px 0 #0f1216,2px -2px 0 #0f1216,-2px -2px 0 #0f1216,0 4px 0 #0f1216}
${R} .dn174d.sup{color:var(--un-gold,#e6b450);font-size:48px}
${R} .dn174d.weak{color:var(--un-t2,#a9b0ba);font-size:32px}
#cc174d{position:fixed;left:50%;top:50%;z-index:2147482000;transform:translate(-50%,-50%);pointer-events:none}
#cc174d .in{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:260px;padding:20px 28px;box-sizing:border-box;background:var(--un-s1,#161a20);border:1px solid var(--un-line2,rgba(230,236,245,.14));border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,.4);text-align:center;color:var(--un-t1,#ece7dc);font-family:"Chakra Petch","Atkinson Hyperlegible",system-ui,sans-serif}
#cc174d canvas{image-rendering:pixelated;margin-bottom:4px}
html body:not(#z174d):not(#y174d) #cc174d .nm{font-family:"Pixelify Sans","Press Start 2P",monospace!important;letter-spacing:0!important;font-size:36px;font-weight:500;line-height:1.1;color:var(--un-t1,#ece7dc)}
#cc174d .ln{font-size:16px;font-weight:500}
#cc174d .en{display:block;font-size:13px;font-weight:400;color:var(--un-t2,#a9b0ba)}
#cc174d .nw{margin-top:6px;padding-top:8px;border-top:1px solid var(--un-line,rgba(230,236,245,.08));font-size:14px;color:var(--un-t2,#a9b0ba)}
.gh174d{overflow:hidden}
@media (prefers-reduced-motion:reduce){${R} .crarena.hs174d #crFoe{translate:none}${R} #crFoe.fl174d{filter:none!important}#wp174d{display:none!important}}
</style>`;
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('un174d: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 90));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (s.includes(MARK) || s.includes('<script id="un174d_rt">') || s.includes('<script id="un174d_boot">')) throw new Error('un174d already applied');
  if (!s.includes('<script id="cr170a_rt">') || !s.includes('function juiceHit170a(e){')) throw new Error('un174d: run after cr170a (needs juiceHit170a)');
  const P = parts(rt), esc = x => x.replace(/<\/script/gi, '<\\/script');
  for (const [a, b, n] of EDITS) s = rep(s, a, b, n);
  s = rep(s, HEAD_A, '<html lang="es"><head><script id="un174d_boot">\n' + esc(P.boot) + '\n</script><script id="fx150head">');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('un174d: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="un174d_rt">\n' + esc(P.body) + '\n</script>\n' + s.slice(i);
  const j = s.indexOf('</head>'); if (j < 0) throw new Error('un174d: no </head>');
  return s.slice(0, j) + MARK + '\n' + s.slice(j);
}
module.exports = { patch, parts, CSS, EDITS, MARK, RT, HEAD_A };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('un174d ok: ' + s.length + ' -> ' + o.length);
}
