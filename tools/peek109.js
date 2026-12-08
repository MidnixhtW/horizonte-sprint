const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const n=k=>s.split(k).length-1;
for(const k of ['hs_main','lt_kiosco','c_bazurto','f_mesa','comoasi','trust','Confianza','recast','¿Cuánto cuesto?','Cuesto means','posta','dominó','libreta','Siguiente paso','outfit','found'])console.log(k.padEnd(18),n(k));
const i=s.indexOf('Cuesto means');if(i>0)console.log(JSON.stringify(s.slice(i-300,i+120)));
const r=s.indexOf('recast');if(r>0)console.log(JSON.stringify(s.slice(r-150,r+250)));
