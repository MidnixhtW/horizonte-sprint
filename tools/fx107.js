/* fx107 (2026-12-07): the user's own edit of the ui96 HUD script, taken from their updated Horizonte Sprint.html.
   Clearer English glosses (Next step, Try again, Errands), shorter HUD stage messages, a simpler Tu ruta view that hides
   the chapter backlog and highlights Siguiente paso, and a Siguiente paso button added on result screens that lack one.
   The whole ui96 <script> block is swapped for the user's version (tools/ui107_block.txt) so rebuilds keep it. */
const fs = require('fs');
const path = require('path');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fx107-applied')) throw new Error('fx107 already applied');
const blk = fs.readFileSync(path.join(__dirname, 'ui107_block.txt'), 'utf8');
const k = '/* ui96 labels + staged HUD */';
if (s.split(k).length !== 2) throw new Error('fx107: ui96 block count');
const m = s.indexOf(k), st = s.lastIndexOf('<script>', m), en = s.indexOf('</script>', m) + 9;
s = s.slice(0, st) + blk + s.slice(en);
s = s.replace('</head>', '<meta name="fx107-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('fx107 ok');
