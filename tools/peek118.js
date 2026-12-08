const fs=require('fs');const a=fs.readFileSync('C:/Users/Might/Downloads/Horizonte Sprint.html','utf8'),b=fs.readFileSync('out/ship_s107.html','utf8');
const b2=b.replace('<meta name="fx107-applied" content="1">','');console.log('equal without marker:',a===b2, a.length,b.length);
if(a!==b2){let i=0;while(a[i]===b2[i])i++;console.log('first diff @',i,JSON.stringify(a.slice(i-80,i+120)),'\nvs',JSON.stringify(b2.slice(i-80,i+120)))}
