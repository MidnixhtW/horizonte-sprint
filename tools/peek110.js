const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const at=(k,w)=>{const i=s.indexOf(k);console.log('== '+k+' @'+i+'\n'+(i>=0?s.slice(i,i+w):''))};
at('window.HZplaySeq=',350);at('window.HZplayLine=',300);at('const art=',200);at('function backBtn(',200);at('function wireBack(',250);
console.log('script tags before body end:',JSON.stringify(s.slice(s.lastIndexOf('</body>')-300,s.lastIndexOf('</body>')+10)));
const c=s.indexOf('if(!st.cz)st.cz=');console.log('cz in IIFE?',JSON.stringify(s.slice(s.lastIndexOf('<script',c),s.lastIndexOf('<script',c)+80)));
