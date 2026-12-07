const fs=require('fs'),dir=__dirname+'/../cur/';let s=fs.readFileSync(dir+'emp_rt.js','utf8');
if(!s.includes('Voces de Cartagena: recorded')){const add=fs.readFileSync(dir+'voice_rt.js','utf8');const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k)}
s=s.split('sayES(r.say+" ... "+r.ok)').join('sayES(r.say)');
fs.writeFileSync(dir+'emp_rt.js',s);
let b=fs.readFileSync(dir+'emp.js','utf8');
if(!b.includes('__VAUD__')){
 b=b.replace(".replace('__PME__',()=>du('spr/p_me.png'));",`.replace('__PME__',()=>du('spr/p_me.png')).replace('__VAUD__',()=>JSON.stringify(VAUD)).replace('__VMAP__',()=>JSON.stringify(VMAP));`);
 b=b.replace("const {PAL,G}=require('./grids.js');",`const {PAL,G}=require('./grids.js');
const AD=__dirname+'/../audio/';const man=JSON.parse(fs.readFileSync(AD+'manifest.json','utf8')),grp=JSON.parse(fs.readFileSync(AD+'groups.json','utf8')),seg=JSON.parse(fs.readFileSync(AD+'segs.json','utf8'));
const VAUD={},VMAP={};const addF=f=>{if(!VAUD[f])VAUD[f]='data:audio/mpeg;base64,'+fs.readFileSync(AD+'clips/'+f).toString('base64')};
Object.entries(man.singles).forEach(([t,f])=>{addF(f);VMAP[t]=[f,0,null]});
Object.entries(grp).forEach(([g,o])=>{const f=g+'.mp3';addF(f);o.lines.forEach((t,i)=>{const sg=seg[g][i];if(sg)VMAP[t]=[f,Math.max(0,sg[0]),sg[1]]})});
console.log('voice lines',Object.keys(VMAP).length,'files',Object.keys(VAUD).length);`);
 fs.writeFileSync(dir+'emp.js',b)}
console.log('ok',b.includes('__VAUD__'));
