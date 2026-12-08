const fs=require('fs');let s=fs.readFileSync('tools/e108_rt.js','utf8');
const n=s.split('class="nar108"').length-1;s=s.split('class="nar108"').join('class="nar108 hz-nogl"');
s=s.replace('class="you108 small"','class="you108 small hz-nogl"');
fs.writeFileSync('tools/e108_rt.js',s);
let j=fs.readFileSync('tools/e108.json','utf8');j=j.replace('"arepa": ["arepa", 0.5]','"arepa": ["corn cake", 0.5]');fs.writeFileSync('tools/e108.json',j);
console.log('nar108',n, j.includes('corn cake'));
