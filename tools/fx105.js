/* fx105 (2026-12-07): the last two S3 bugs.
   Bug 7: in a street fight the attack card said «¡Te ataca! · Padre Juan» (whoever says that line in a scene) while the
     portrait and name plate showed the foe you are fighting (Chisme). The card now names the foe, and a small line
     says whose words it is borrowing.
   Bug 3: «Volver al barrio» did go to the barrio, but 0.7 s later Emily's «¿Y si cambiamos de plan?» offer took over
     the screen, and one of its choices could be Conversación. It looked like the button had opened something else.
     The coach now waits 25 s on the map before offering, and only if you are still on the map with nothing open. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fx105-applied')) throw new Error('fx105 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('fx105: expected ' + n + ' of ' + a.slice(0, 90) + ', found ' + c); s = s.split(a).join(b); }

/* bug 7 */
rep('const who=String(A.r.who||"El rival");',
    'const who=String((b.foe&&b.foe.n)||A.r.who||"El rival"),src105=A.r.who&&String(A.r.who)!==who?String(A.r.who):"";');
rep(`let h='<div class="lbl">⚔️ ¡Te ataca! · '+esc(who)+'</div>`,
    `let h='<div class="lbl">⚔️ ¡Te ataca! · '+esc(who)+'</div>'+(src105?'<div class="small muted">Imita a '+esc(src105)+' · doing an impression of '+esc(src105)+'</div>':'')+'`);
/* bug 3 */
rep('if(!DIR.comebackDone)dirComeback();else setTimeout(dirCheck,700)',
    'if(!DIR.comebackDone)dirComeback();else{clearTimeout(DIR.t105);DIR.t105=setTimeout(dirCheck,25000)}');
rep('</head>', '<meta name="fx105-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('fx105 ok');
