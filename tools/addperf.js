const fs=require('fs'),dir=__dirname+'/../cur/';let s=fs.readFileSync(dir+'emp_rt.js','utf8');
if(!s.includes('32. Deck checks')){const add=fs.readFileSync(dir+'perf_rt.js','utf8');const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k);fs.writeFileSync(dir+'emp_rt.js',s)}console.log('ok');
