/* fx123 (2026-12-10, s123 bug round). 1. The route tip no longer lies: it says X walks you there, and X / tapping the route button
   now auto-walks the goal (tools/fx123_rt.js wraps HZnext). 2. Focus returns to the map when the opening dialog closes.
   3. The kiosco payment narration no longer says the ten-thousand bill is all you hold (the wallet shows more). */
const fs=require('fs');const f='cur/emp.html';let s=fs.readFileSync(f,'utf8');
if(s.includes('id="fx123"'))throw new Error('fx123 already applied');
const rep=(a,b,n=1)=>{const c=s.split(a).length-1;if(c!==n)throw new Error('fx123: count '+c+' (want '+n+') for '+a.slice(0,70));s=s.split(a).join(b)};
rep('Un paso a la vez. Toca aquí o pulsa X. · One step at a time. Tap here or press X.','Pulsa X y te llevo hasta allá. · Press X and I’ll walk you there.');
rep('Time to pay. You have one {billete} of {diez mil}. The arepas cost {ocho mil}.','Time to pay. You take out a {billete} of {diez mil}. The arepas cost {ocho mil}.');
const rt=fs.readFileSync('tools/fx123_rt.js','utf8');new Function(rt);
const i=s.lastIndexOf('</body>');if(i<0)throw new Error('no body');
s=s.slice(0,i)+'<script id="fx123">\n'+rt+'\n</script>\n'+s.slice(i);
s=s.replace('</head>','<meta name="fx123" content="applied">\n</head>');
fs.writeFileSync(f,s);console.log('fx123 ok');
