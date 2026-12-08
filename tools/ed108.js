const fs=require('fs');let s=fs.readFileSync('tools/e108_rt.js','utf8');
const rep=(a,b)=>{if(s.split(a).length!==2)throw new Error('miss '+a);s=s.replace(a,b)};
rep('const b=E.beats[r.i];if(r.nh==null)','const b=E.beats[r.i];if(r.phase==="q"&&r.pl!==r.i){r.pl=r.i;if(b.say)setTimeout(()=>say108([b.say]),250)}if(r.nh==null)');
rep('say108([c.say,re&&re.say]);\n  if(!re&&!c.out){save();return next108()}','if(!re&&!c.out){const nb=r.E.beats[r.i+1];say108([c.say,nb&&nb.say]);r.pl=r.i+1;save();return next108()}\n  say108([c.say,re&&re.say]);');
fs.writeFileSync('tools/e108_rt.js',s);console.log('ok');
