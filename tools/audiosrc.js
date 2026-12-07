/* The AppImage builder moves voice clips into audio/*.mp3 and leaves an empty tag with data-src.
   Teach the lazy VAUD loader to play that file directly (the single-file HTML keeps working as before). */
const fs = require('fs'), f = __dirname + '/../cur/emp_rt.js';
let r = fs.readFileSync(f, 'utf8');
const a = `const el=document.querySelector('script[type="text/x-hz-audio"][data-f="'+f+'"]');if(!el)return undefined;`;
const b = a + `if(el.dataset.src)return cache[f]=el.dataset.src;`;
if (!r.includes(b)) { if (r.split(a).length !== 2) throw new Error('audiosrc: loader not found'); r = r.replace(a, () => b); fs.writeFileSync(f, r); console.log('patched'); } else console.log('already patched');
