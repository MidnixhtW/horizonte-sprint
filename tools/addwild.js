const fs=require('fs'),dir=__dirname+'/../cur/';let s=fs.readFileSync(dir+'emp_rt.js','utf8');
if(!s.includes('Field monsters test at your level')){const add=fs.readFileSync(dir+'wild_rt.js','utf8');const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k);fs.writeFileSync(dir+'emp_rt.js',s)}
console.log('ok');
