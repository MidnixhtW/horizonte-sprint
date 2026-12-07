const fs=require('fs'),dir=__dirname+'/../cur/';let s=fs.readFileSync(dir+'emp_rt.js','utf8');
const a='const pad=pads.find(g=>g.mapping==="standard")||pads[0];\n  const pr=i=>';
if(!s.includes('window.HZpadM||pads.find')){if(s.split(a).length!==2)throw new Error('extras anchor');s=s.replace(a,'const pad=window.HZpadM||pads.find(g=>g.mapping==="standard")||pads[0];\n  const pr=i=>')}
if(!s.includes('Controller status in Settings')){const add=fs.readFileSync(dir+'padpill_rt.js','utf8');const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k)}
fs.writeFileSync(dir+'emp_rt.js',s);
let e=fs.readFileSync(dir+'emp.js','utf8');const hook="s=require('../tools/pad2.js')(s);\n";
if(!e.includes(hook)){const k=e.indexOf('const swapImg=');if(k<0)throw new Error('emp anchor');e=e.slice(0,k)+hook+e.slice(k);fs.writeFileSync(dir+'emp.js',e)}
console.log('ok');
