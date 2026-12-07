const fs=require('fs'),dir=__dirname+'/../cur/';let s=fs.readFileSync(dir+'emp_rt.js','utf8');
for(const [mark,file] of [['35. Pop quizzes at your level','quizlv_rt.js'],['36. Sound keeps working on the Deck','sound_rt.js'],['37. Controller: a quick B tap','navtap_rt.js']]){if(!s.includes(mark)){const add=fs.readFileSync(dir+file,'utf8');const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k)}}
fs.writeFileSync(dir+'emp_rt.js',s);console.log('ok');
