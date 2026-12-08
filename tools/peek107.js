const fs=require('fs');const s=fs.readFileSync(process.argv[2]+'/cur/emp.html','utf8');
const ctx=(k,n,w)=>{const r=[...s.matchAll(new RegExp(k,'g'))].slice(0,n);console.log('== '+k);r.forEach(m=>console.log(JSON.stringify(s.slice(Math.max(0,m.index-120),m.index+w))))};
ctx('ZONES\\[',4,200);ctx('\\.tier\\s*[<>]',4,200);ctx('r\\.need',3,200);
const p=s.indexOf('const PLACES=');console.log(s.slice(p,p+700));
