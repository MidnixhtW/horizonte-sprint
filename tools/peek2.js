const s=require('fs').readFileSync(__dirname+'/../cur/emp.html','utf8');
const show=(k,b=700,n=1)=>{let i=-1;for(let c=0;c<n;c++){i=s.indexOf(k,i+1);if(i<0){console.log('== MISSING '+k);return}console.log('== '+k+' @'+i);console.log(s.slice(i,i+b))}};
for(const a of process.argv.slice(2)){const [k,b,n]=a.split('|');show(k,+b||700,+n||1)}
