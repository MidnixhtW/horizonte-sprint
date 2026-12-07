const fs=require('fs');const s=fs.readFileSync(process.argv[2],'utf8');
function lit(name){let i=s.indexOf(name);if(i<0)return null;i=s.indexOf('=',i)+1;while(/\s/.test(s[i]))i++;const o=s[i],c=o==='['?']':'}';let d=0,j=i,q=null;for(;j<s.length;j++){const ch=s[j];if(q){if(ch==='\\'){j++;continue}if(ch===q)q=null;continue}if(ch==='"'||ch==="'"||ch==='`'){q=ch;continue}if(ch===o)d++;else if(ch===c){d--;if(!d)break}}return eval('('+s.slice(i,j+1)+')')}
const B=lit('const BUILD='),BLV=lit('const BLV='),CHLV=lit('const CHLV=');
console.log('CHLV',JSON.stringify(CHLV).slice(0,200));
const lv=b=>BLV[b.id]||((b.chs||[]).length?Math.min(...b.chs.map(c=>CHLV[c]||1)):1);
const rows=B.map(b=>({id:b.id,n:b.n,x:b.x,y:b.y,l:lv(b),ctg:!!b.ctg}));
for(let l=1;l<=5;l++){const r=rows.filter(x=>x.l===l);console.log('L'+l,r.length,r.map(x=>`${x.id}(${x.x},${x.y})`).join(' '))}
console.log('total',B.length);
