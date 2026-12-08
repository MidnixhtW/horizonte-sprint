const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const at=(k,w,b=0)=>{const i=s.indexOf(k);console.log('== '+k+' @'+i+'\n'+(i>=0?s.slice(i-b,i+w):''))};
at('function mk(',500);at('const MILES=',300);at('V:{"',100);at('VMAP',200,50);
const i=s.indexOf('window.HZbr90=');console.log('br90 script:',s.slice(s.lastIndexOf('<script',i),s.lastIndexOf('<script',i)+60));
const j=s.indexOf('function W52(');console.log('W52 script:',s.slice(s.lastIndexOf('<script',j),s.lastIndexOf('<script',j)+60));
const k=s.indexOf('window.startScene=');console.log('scene script:',s.slice(s.lastIndexOf('<script',k),s.lastIndexOf('<script',k)+60));
console.log('scripts emp-rt count', (s.match(/<script id="emp-rt">/g)||[]).length);
