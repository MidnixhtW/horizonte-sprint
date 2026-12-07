const fs=require('fs'),path=require('path');
const s=fs.readFileSync('cur/emp.html','utf8');
const em=new Set();const re=/who:"Emily[^"]*",t:"((?:[^"\\]|\\.)*)"/g;let m;while((m=re.exec(s)))em.add(m[1].replace(/\s*\([^)]*\)\s*$/,'').trim());
const files=fs.readdirSync('audio').filter(f=>/groups.*\.json$/.test(f));const byV={};const lines={};
for(const f of files){let j;try{j=JSON.parse(fs.readFileSync('audio/'+f,'utf8'))}catch(e){continue}
 const add=(k,g)=>{if(!g||!g.v||!Array.isArray(g.lines))return;g.lines.forEach(l=>{const L=String(l).replace(/\[[^\]]*\]\s*/g,'').trim();if([...em].some(e=>e&&(e===L||e.startsWith(L)||L.startsWith(e.slice(0,40))))){byV[g.v]=(byV[g.v]||0)+1;(lines[g.v]=lines[g.v]||[]).push(f+':'+k)}})};
 if(Array.isArray(j))j.forEach((g,i)=>add(i,g));else Object.entries(j).forEach(([k,g])=>add(k,g))}
console.log('emily dialog lines',em.size);console.log(JSON.stringify(byV));for(const v in lines)console.log(v,[...new Set(lines[v])].slice(0,12).join(' '));
console.log([...em].slice(0,8).join('\n'));
