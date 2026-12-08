const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const at=(k,w,b=0)=>{const i=s.indexOf(k);console.log('== '+k+' @'+i+'\n'+(i>=0?s.slice(i-b,i+w):''))};
at('"Mijo, ¿nos bendices la mesa?":[',60,300);
let i=s.indexOf('<script id="learning-js">');console.log(s.slice(i,i+300));
i=s.indexOf('<script id="emp-rt">');const e=s.indexOf('</script>',i);console.log('emp-rt end:',s.slice(e-400,e+10));
at('extra.after',500,300);
at('const mk=',400);
at('Object.assign(SCN,LM)',100,100);
at('function renderScene0(',1800);
