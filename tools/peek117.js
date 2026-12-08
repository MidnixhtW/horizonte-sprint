const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
let i=-1,c=0;while((i=s.indexOf('class="hz-gl"',i+1))>=0&&c<6){c++;console.log('@'+i,s.slice(i-500,i+60).replace(/\s+/g,' '),'\n---')}
i=-1;while((i=s.indexOf("className='hz-gl'",i+1))>=0){console.log('@'+i,s.slice(i-700,i+60).replace(/\s+/g,' '),'\n---')}
i=-1;while((i=s.indexOf('className="hz-gl"',i+1))>=0){console.log('@'+i,s.slice(i-700,i+60).replace(/\s+/g,' '),'\n---')}
