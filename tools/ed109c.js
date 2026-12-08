const fs=require('fs');const D=JSON.parse(fs.readFileSync('tools/e108.json','utf8'));
D.words.mochila[0]="bag";
D.enc.bovedas.beats[3].ch[2].re.nar="He laughs and points the other way, to the {izquierda}.";
fs.writeFileSync('tools/e108.json',JSON.stringify(D,null,1));
let s=fs.readFileSync('tools/e108_rt.js','utf8');
const a='function W108(text){const bud={n:0};return esc(text||"").replace(/\\{([^}]+)\\}/g,(m,k)=>F108(k,bud))}';
if(!s.includes(a))throw 'miss';
s=s.replace(a,'function W108(text){const bud={n:0};return esc(text||"").replace(/\\{([^}]+)\\}/g,(m,k)=>F108(k,bud)).replace(/^((?:<[^>]+>)*)([a-zà-öø-ÿ])/,(m,t,c)=>t+c.toUpperCase())}');
fs.writeFileSync('tools/e108_rt.js',s);console.log('ok');
