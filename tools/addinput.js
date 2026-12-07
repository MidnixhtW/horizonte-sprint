const fs=require('fs'),dir=__dirname+'/../cur/';let s=fs.readFileSync(dir+'emp_rt.js','utf8');
if(!s.includes('38. Comprehensible input first')){const add=fs.readFileSync(dir+'input_rt.js','utf8');const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k)}
/* route: a story before each chapter's lessons */
const a="chs.forEach((ch,ci)=>{L.filter(l=>l.ch===ch).forEach(l=>lessonNode(l.id,lv));";
const b="chs.forEach((ch,ci)=>{{const sx=ex.findIndex(x=>x.k===\"ci\");if(sx>=0)N(ex.splice(sx,1)[0])}L.filter(l=>l.ch===ch).forEach(l=>lessonNode(l.id,lv));";
if(!s.includes(b)){if(s.split(a).length!==2)throw new Error('route anchor');s=s.replace(a,()=>b)}
fs.writeFileSync(dir+'emp_rt.js',s);console.log('ok');
