/* fx171b (s171 declutter pass, part b, Dre project lead, 2026-12-24). Late step right after fx171a (and before cr170a).
   1  ONE next-step card on the ☰ menu dashboard. fx169c's lesson card («Próximo paso · N» from La escalera) sat beside the gold
      «Siguiente paso · X» (#cont72, La Campaña / HZflow164). On the Aprender tab the lesson card is folded into #cont72 as a sub-line
      «La escalera · Paso N: …» (the lesson card stays in the DOM, hidden); #cont72 stays the one primary CTA and keeps the focus.
      The Probar / Repasar fallos tabs still show their own card (it is a different action there).
   2  The map's speech bubbles are dark slate: El Director's bark (was brown rgba(42,29,20) with a gold frame) and the short cheer
      bubbles (was cream with a brown line) get a slate fill, a subtle light line, light text and the speaker's name in gold (bark).
      fx164e2's name tags over the family / anchor people and the fishing hint lose their brown fill too.
   3  Day 1: the quest pill / X walked you to Emily while the orange goal arrow, the «next stop» tag, the gold pin and the camera lean
      pointed at the Kiosco de la playa. While X's route (HZflow164 → La Campaña) goes somewhere else, the scene goal steps back
      (HZgoal112 / HZgoal113 return nothing, the orange arrow is not drawn) and the route target gets the gold pin (or a gold edge
      arrow when it is off screen); the quest pill names where X takes you. The base page's edge arrow toward the route gets a notched
      head (its fat triangle read as pointing the wrong way at diagonal angles).
   4  Costeño advisor: the «llamada» scene says «Una llamada de la señorita Rina» / «Es la señorita Rina» (fx164d's re-voiced line for that
      invite is re-keyed so it still applies).
   Runtime: tools/fx171b_rt.js. Refuses to apply twice. Exports patch(s, rt).
   Usage: node tools/fx171b.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx171b" content="applied">';
const B = 'html body:not(#a171b):not(#b171b):not(#c171b):not(#d171b):not(#e171b):not(#f171b):not(#g171b)';
const UI = 'var(--ui,"Chakra Petch",system-ui,sans-serif)';
const CSS = `<style id="fx171b">
/* 1 one next-step card: the lesson card folds into #cont72 on the Aprender tab */
${B} #m164 .d169c #lc169c.mg171b{display:none!important}
${B} #m164 #cont72 .lad171b{display:block;margin-top:4px;font:600 13px/17px ${UI};color:var(--s0,#0c0e14);opacity:.86;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${B} #m164 #cont72 .lad171b .en154{display:inline;color:inherit}
${B}.ts1 #m164 #cont72 .lad171b{font-size:14px;line-height:18px}${B}.ts2 #m164 #cont72 .lad171b{font-size:14px;line-height:18px}
/* 3 the quest pill names where X takes you */
${B} #obj72 .to171b{display:block;margin:2px 0 0;font:600 13px/17px ${UI};color:var(--gold,#f0b429);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${B} #obj72 .to171b .pn171b{display:inline-block;width:8px;height:8px;margin:0 6px 1px 0;border-radius:50%;background:var(--gold,#f0b429);vertical-align:middle}
${B} #obj72 .to171b .en154{display:inline;color:var(--ink2,#aab3c5);font-weight:500}
${B}.ts1 #obj72 .to171b{font-size:14px;line-height:18px}${B}.ts2 #obj72 .to171b{font-size:14px;line-height:18px}
</style>`;
/* [old, new]: each old must occur exactly once */
const EDITS = [
  /* 2 El Director's bark (base page, s118) */
  ['const f1=Math.max(11,Math.round(3.6*s)),f2=Math.max(9,Math.round(2.9*s));',
   'if(window.HZbark171b){HZbark171b(cx,n,x,y,s,W,BARK.t);cx.restore();return}   /* s171b: slate bubble */\n    const f1=Math.max(11,Math.round(3.6*s)),f2=Math.max(9,Math.round(2.9*s));'],
  /* 2 the cheer bubbles (base page, s116) */
  ['cx.font=`bold ${Math.round(6*s)}px system-ui,sans-serif`;const w=cx.measureText(b.text).width+6*s,h=9*s;',
   'if(window.HZbub171b){HZbub171b(cx,n,x,y,s,b.text);continue}   /* s171b: slate bubble */\n    cx.font=`bold ${Math.round(6*s)}px system-ui,sans-serif`;const w=cx.measureText(b.text).width+6*s,h=9*s;'],
  /* 2 fx164e2's name tags over people, and the fishing hint: slate instead of brown */
  ["cx.fillStyle = 'rgba(42,29,20,.92)'; cx.strokeStyle = '#E9B23C';", "cx.fillStyle = 'rgba(28,34,48,.95)'; cx.strokeStyle = '#E9B23C';   /* s171b: slate */"],
  ["cx.fillStyle = '#F3E6CC'; cx.fillText(lab, x, y - h / 2);", "cx.fillStyle = '#E9EDF5'; cx.fillText(lab, x, y - h / 2);"],
  ['cx.fillStyle="rgba(42,29,20,.88)";cx.fillRect(x-w/2,y-9*s,w,11*s);', 'cx.fillStyle="rgba(28,34,48,.92)";cx.fillRect(x-w/2,y-9*s,w,11*s);'],
  ['cx.fillStyle="#f3e6cc";cx.fillText(txt,x,y);', 'cx.fillStyle="#e9edf5";cx.fillText(txt,x,y);'],
  /* 3 the orange scene-goal arrow steps back while X's route goes elsewhere */
  /* 3 the base page's edge arrow toward the route (st.nav): its fat triangle read as pointing left when the target was up-right; a notched
     arrowhead reads right at any angle (same colours) */
  ['cx.rotate(ang);cx.beginPath();cx.moveTo(9*s,0);cx.lineTo(-5*s,-7*s);cx.lineTo(-5*s,7*s);cx.closePath();cx.fill();cx.stroke();cx.restore()}}',
   'cx.rotate(ang);cx.beginPath();cx.moveTo(11*s,0);cx.lineTo(-6*s,-6.5*s);cx.lineTo(-2*s,0);cx.lineTo(-6*s,6.5*s);cx.closePath();cx.fill();cx.stroke();cx.restore()}}   /* s171b: notched arrowhead */'],
  ['const g=goal112();if(!g)return;', 'const g=(window.HZgoalOff171b&&HZgoalOff171b())?null:goal112();if(!g)return;   /* s171b: one goal, the route\'s */'],
  /* 4 Costeño advisor: «la señorita Rina» in the llamada scene, and fx164d's re-voiced invite keyed to the new text */
  ['title:"Una llamada de Señorita Rina",invite:"¡Mijo, su celular está sonando! Es Señorita Rina. Conteste, pues.',
   'title:"Una llamada de la señorita Rina",invite:"¡Mijo, su celular está sonando! Es la señorita Rina. Conteste, pues.'],
  ['"¡Mijo, su celular está sonando! Es Señorita Rina. Conteste, pues. (Your phone is ringing! It\'s Señorita Rina. Answer it.)":[',
   '"¡Mijo, su celular está sonando! Es la señorita Rina. Conteste, pues. (Your phone is ringing! It\'s Señorita Rina. Answer it.)":['],
];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx171b: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx171b: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx171b: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx171b: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx171b: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes(MARK) || s.includes('<script id="fx171b_rt">') || s.includes('<style id="fx171b">')) throw new Error('fx171b already applied');
  if (!s.includes('<script id="fx171a_rt">')) throw new Error('fx171b: run after fx171a');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx171b: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx171b_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  const h = s.indexOf('</head>'); if (h < 0) throw new Error('fx171b: no </head>');
  return s.slice(0, h) + MARK + '\n' + s.slice(h);
}
module.exports = { patch, MARK, CSS, EDITS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx171b already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx171b_rt.js'), 'utf8')));
  console.log('fx171b ok');
}
