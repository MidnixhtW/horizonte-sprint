const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
let i=125327600;console.log(s.slice(i,i+2600));
console.log('######');
const re=/class="t72"|\.t72'|t72\.textContent|\.t72"\)/g;let m,k=0;while((m=re.exec(s))&&k<4){k++;console.log('=== @'+m.index+'\n'+s.slice(m.index-500,m.index+300).replace(/data:[^"')]{200,}/g,'DATA'))}
