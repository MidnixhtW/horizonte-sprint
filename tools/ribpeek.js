const s=require('fs').readFileSync(__dirname+'/../cur/emp.html','utf8');
for(const k of ['const ROUTE','const CHN','const RIBCOL','function ribbonSVG','Medals ']){const i=s.indexOf(k);console.log('== '+k+' @'+i);console.log(s.slice(i,i+(k==='const CHN'?1100:450)))}
let c=0;s.replace(/[Mm]edal/g,()=>c++);console.log('medal mentions',c);
const r=/.{0,60}[Mm]edal.{0,60}/g;let m;const seen=new Set();while((m=r.exec(s))){const t=m[0];if(!seen.has(t)){seen.add(t);console.log('  ',t)}}
