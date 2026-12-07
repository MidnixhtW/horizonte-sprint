const fs=require('fs'),p=__dirname+'/../cur/emp_rt.js';let s=fs.readFileSync(p,'utf8');
s=s.split('lookBtn').join('skinBtn');
if(!s.includes('fluencyPanel')){const add=fs.readFileSync(__dirname+'/../cur/fluency_rt.js','utf8');const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k)}
fs.writeFileSync(p,s);console.log('skinBtn',s.split('skinBtn').length-1,'flu',s.includes('fluencyPanel'));
