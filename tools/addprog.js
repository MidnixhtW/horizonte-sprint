const fs=require('fs'),dir=__dirname+'/../cur/';let s=fs.readFileSync(dir+'emp_rt.js','utf8');
const rep=(a,b)=>{if(!s.includes(a))throw new Error('missing: '+a.slice(0,60));s=s.replace(a,b)};
rep('function sectionBar(){if(document.getElementById("secBar")||!document.getElementById("usBox"))return;',
    'function sectionBar(){if(document.getElementById("secBar")||!document.getElementById("usBox"))return;if(window.HZGATE)HZGATE();');
rep('if(items.length<3)return;items.sort','const vis_=items.filter(([,el])=>el===view.firstElementChild||el.offsetParent!==null);items.length=0;items.push(...vis_);if(items.length<3)return;items.sort');
/* fluency panel shows the same level as the progression engine */
rep('const n=ribbons(),lv=[...LEVELS].reverse().find(l=>n>=l[0]),nx=LEVELS.find(l=>l[0]>n);',
    'const n=ribbons(),fli=window.HZFL?HZFL():1,lv=LEVELS[fli-1],nx=LEVELS[fli]||null;');
rep('${nx?`. ${nx[0]-n} more to ${nx[1]}, ${esc(nx[3].toLowerCase())}.`:"."}','${nx?`. Next: ${nx[1]}, ${esc(nx[3].toLowerCase())}.`:"."}');
if(!s.includes('Progression engine')){const add=fs.readFileSync(dir+'prog_rt.js','utf8');const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k)}
fs.writeFileSync(dir+'emp_rt.js',s);console.log('ok');
