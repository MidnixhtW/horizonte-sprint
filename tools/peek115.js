const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
let i=-1;while((i=s.indexOf('phase="end"',i+1))>=0)console.log('@'+i,s.slice(i-700,i+200),'\n----');
const k=s.indexOf('"Con gusto. Oh Cristo');console.log(s.slice(k,k+200));
const t=s.indexOf('scene:"lt_kiosco"');console.log(s.slice(t-300,t+100));
const w=s.indexOf('window.startScene=function(key,extra){',121000000);console.log('later startScene wraps:',w);
let j=-1;while((j=s.indexOf('startScene=',j+1))>=0)console.log('startScene= @'+j,s.slice(j-40,j+120));
