/* fix83: s82 design-review quick wins.
   1 Battles at >=1000px: `.bt` is also `.stack`, and `.stack{display:flex}` beat the two-column grid, so the arena was 1px wide
     and the answers sat below an 800px screen. Restore the grid and cap the arena height on Deck-size screens.
   2 Scene wrong answers (section 69): take 2 from the same scene's other replies (on-topic, so you must understand the question),
     fill the rest from other scenes as before.
   3 Las Tierras intro: say how the seven bosses add up (six places + the final one).
   4 One daily goal: the 10-minute floor toast no longer names its own goal next to the sprint goal.
   5 Confetti stays in the side margins on wide screens, so it never covers text (full screen again over overlays). */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fix83-applied')) throw new Error('fix83 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('fix83: expected ' + n + ' of ' + JSON.stringify(a.slice(0, 70)) + ', found ' + c); s = s.split(a).join(b); }

// 2
rep('const pool=all.filter(([kk,o])=>kk!==k&&o!==r.ok).map(x=>x[1]).sort((a,b)=>Math.abs(a.length-L)-Math.abs(b.length-L)).slice(0,12);const pick=[];',
    'const same83=all.filter(([kk,o])=>kk===k&&o!==r.ok).map(x=>x[1]).filter((o,i,a)=>a.indexOf(o)===i);const pool=all.filter(([kk,o])=>kk!==k&&o!==r.ok).map(x=>x[1]).sort((a,b)=>Math.abs(a.length-L)-Math.abs(b.length-L)).slice(0,12);const pick=same83.sort(()=>Math.random()-.5).slice(0,2);');
// 3
rep('Beat all six places to reach <b>La Gran Sobremesa</b>', 'Beat the boss of all six places, then the seventh waits at <b>La Gran Sobremesa</b>');
// 4
rep("' min de español. Meta: 10 min al día.'", "' min de español. Un cuento corto cuenta.'");

// 1 + 5
const css = `<style id="fix83">
@media (min-width:1000px){.bt.stack{display:grid}body.deckwide .bt .arena{max-height:440px}
.bt.stack>.arena{grid-column:1;grid-row:1/span 2;align-self:start}.bt.stack>.slab,.bt.stack>.opts{grid-column:2}
body.deckwide .bt.stack .opt.orbopt{min-height:min(84px,calc(25vh - 90px))!important}}
@media (min-width:1000px){#fx{-webkit-mask-image:linear-gradient(90deg,#000 0,#000 calc(50% - 380px),transparent calc(50% - 360px),transparent calc(50% + 360px),#000 calc(50% + 380px));mask-image:linear-gradient(90deg,#000 0,#000 calc(50% - 380px),transparent calc(50% - 360px),transparent calc(50% + 360px),#000 calc(50% + 380px))}
body:has(.overlay) #fx{-webkit-mask-image:none;mask-image:none}}
</style><meta name="hz-fix" content="fix83-applied">`;
rep('</head>', css + '</head>');
fs.writeFileSync(F, s);
console.log('fix83 ok');
