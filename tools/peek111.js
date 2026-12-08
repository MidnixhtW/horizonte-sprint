const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const at=(k,w,b=0)=>{const i=s.indexOf(k);console.log('== '+k+' @'+i+'\n'+(i>=0?s.slice(i-b,i+w):''))};
at('lt_kiosco:',600);at('window.startScene=',400);at('function gainTrust(',500);at('function W52(',200);at('function stage52(',300);at('function meet52(',300);at('function catch52(',400);at('function tap48(',300);at('function openScreen(',300);at('const keys=new Set([',120);at('const VMAP=',120);at('"Mijo, ¿nos bendices la mesa?"',80,10);at('window.HZbr90=',200);at('function toWorld(',200);
