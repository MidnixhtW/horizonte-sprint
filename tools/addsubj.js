const fs=require('fs'),dir=__dirname+'/../cur/';
let s=fs.readFileSync(dir+'emp_rt.js','utf8');
const rs=(a,b)=>{if(!s.includes(a)){if(s.includes(b))return;throw new Error('rt missing: '+a.slice(0,60))}s=s.replace(a,b)};
rs('const chOpen=ch=>(CHLV[ch]||1)<=curFL();','let chOpen=ch=>(CHLV[ch]||1)<=curFL();');
rs('wide=document.body.classList.contains("deckwide");','wide=document.body.classList.contains("deckwide")||document.body.classList.contains("nopad");');
if(!s.includes('Subject Hub with Test Out')){let add=fs.readFileSync(dir+'subjects_rt.js','utf8');add=add.replace('<button class="btn" id="rsNo">','<button class="btn" id="rsNo" aria-label="Close">');const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k)}
fs.writeFileSync(dir+'emp_rt.js',s);
let b=fs.readFileSync(dir+'emp.js','utf8');
if(!b.includes('hudNext')){
 const P=[
  ['const on=isDeck||(document.body.classList.contains("deckwide")&&document.body.dataset.input==="pad");','const on=true;'],
  ["if (down(2)) clickIf(document.getElementById('nextBtn'));","if (down(2)) { const e = document.getElementById('hudNext'); e && e.click(); }"],
  ["if (down(3)) clickIf(document.getElementById('ordersBtn'));","if (down(3)) { const e = document.getElementById('hudOrd'); e && e.click(); }"],
  ["add(document.getElementById('nextBtn'), 'X'); add(document.getElementById('ordersBtn'), 'Y');","add(document.getElementById('hudNext'), 'X'); add(document.getElementById('hudOrd'), 'Y');"],
  ["if (down(8)) openHelp();\\n          if (down(9)) { const mb","if (down(8)) openHelp();\\n          if (down(2) && window.HZx) HZx(); if (down(3) && window.HZy) HZy();\\n          if (down(9)) { const mb"],
  ["${row(GLY.RS, 'Scroll')}</table>","${row(GLY.RS, 'Scroll')}${row(GLY.X, 'Hear the Spanish again (on Subjects: Test Out)')}${row(GLY.Y, 'Show or hide English')}</table>"]];
 const lines=P.map(([a,c])=>'rep('+JSON.stringify(a).replace(/\\\\n/g,'\\n')+','+JSON.stringify(c).replace(/\\\\n/g,'\\n')+');').join('\n');
 b=b.replace("const photo=",lines+"\ns=s.split('___ undefined. (estar)\",[\"estábamos\"').join('___ en la playa. (estar)\",[\"estábamos\"');s=s.split('___ undefined. (estar)\",[\"estemos\"').join('___ listos. (estar)\",[\"estemos\"');if(s.includes('___ undefined'))throw new Error('undefined strings left');\nconst photo=");
 fs.writeFileSync(dir+'emp.js',b)}
console.log('ok');
