const fs=require('fs');let s=fs.readFileSync('tools/e108_rt.js','utf8');
const a='.replace(/^((?:<[^>]+>)*)([a-zà-öø-ÿ])/,(m,t,c)=>t+c.toUpperCase())}';if(!s.includes(a))throw 'miss';
s=s.replace(a,'.replace(/(^|[.!?]\\s+)((?:<[^>]+>)*)([a-zà-öø-ÿ])/g,(m,p,t,c)=>p+t+c.toUpperCase())}');fs.writeFileSync('tools/e108_rt.js',s);
const W108=new Function('esc','F108','return '+s.match(/function W108\(text\)\{[^\n]*\}/)[0])(x=>x,k=>k==='o'?'eighty thousand':'<span>tres</span>');
console.log(W108('Leaves at nine. {o} pesos. {t} mil.'));
