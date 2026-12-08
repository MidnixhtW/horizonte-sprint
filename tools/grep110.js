const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const pats=process.argv.slice(2);
for(const p of pats){let re=new RegExp(p,'g'),m,n=0;while((m=re.exec(s))&&n<6){n++;console.log('=== '+p+' @'+m.index+'\n'+s.slice(Math.max(0,m.index-200),m.index+400).replace(/data:[^"')]{200,}/g,'DATA'));}}
