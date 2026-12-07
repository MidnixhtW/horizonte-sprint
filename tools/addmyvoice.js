const fs=require('fs'),dir=__dirname+'/../cur/',AD=__dirname+'/../audio/';
/* timings for the redone tail of P2 */
const ps=JSON.parse(fs.readFileSync(AD+'psegs.json','utf8'));
ps.P2b=[[-0.03,2.32],[5.29,7.12],[8.53,10.72],[12.15,14.84],[16.35,20.06],[21.43,23.98],[25.37,28.88],[30.09,33.38],[34.71,38.8],[40.09,43.26],[44.47,46.86],[48.17,50.88]];
fs.writeFileSync(AD+'psegs.json',JSON.stringify(ps));
let s=fs.readFileSync(dir+'emp_rt.js','utf8');
if(!s.includes('Your own voice (Empa')){let add=fs.readFileSync(dir+'myvoice_rt.js','utf8');add=add.replace('function lineLen','const MINE=new Set(__VMINE__);\nfunction lineLen');const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k)}
const old='b.onclick=()=>{const r=rs[+b.dataset.say];sayES(r.say)}';
if(s.includes(old))s=s.replace(old,'b.onclick=()=>{const r=rs[+b.dataset.say];if(!(curFL()<2&&window.HZplaySeq&&HZplaySeq([r.say,r.ok])))sayES(r.say)}');
else if(!s.includes('HZplaySeq([r.say,r.ok])'))throw new Error('teach handler not found');
fs.writeFileSync(dir+'emp_rt.js',s);
let b=fs.readFileSync(dir+'emp.js','utf8');
if(!b.includes('__VMINE__')){
 b=b.replace("console.log('voice lines',",`const pg=JSON.parse(fs.readFileSync(AD+'pgroups.json','utf8')),psg=JSON.parse(fs.readFileSync(AD+'psegs.json','utf8'));const VMINE=[];
Object.entries(pg).forEach(([g,o])=>o.lines.forEach((t,i)=>{let f=g,sg;if(g==='P2'&&i>=13){f='P2b';sg=psg.P2b[i-13]}else sg=psg[g][i];if(!sg)return;addF(f+'.mp3');VMAP[t]=[f+'.mp3',Math.max(0,sg[0]),sg[1]];VMINE.push(t)}));
console.log('your lines',VMINE.length);console.log('voice lines',`);
 b=b.replace(".replace('__VMAP__',()=>JSON.stringify(VMAP));",".replace('__VMAP__',()=>JSON.stringify(VMAP)).replace('__VMINE__',()=>JSON.stringify(VMINE));");
 fs.writeFileSync(dir+'emp.js',b)}
console.log('ok');
