// Map sizing in the runtime: skip the canvas rebuilds when nothing that affects size changed; apply the governor's render scale.
const fs=require('fs'),f=__dirname+'/../cur/emp_rt.js';let s=fs.readFileSync(f,'utf8');
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error('sizeskip: '+n+' matches: '+a.slice(0,70));s=s.replace(a,()=>b)};
if(!s.includes('window.HZszK')){
  rep('sizeCanvas=function(){_sz.apply(this,arguments);',
      'sizeCanvas=function(){{const _s=document.getElementById("stage");const _k=[_s&&_s.clientWidth,innerHeight,_s&&Math.round(_s.getBoundingClientRect().top),zi,document.body.className,window.HZres||1].join("|");if(_k===window.HZszK&&SC>0&&cv.width>1)return;window.HZszK=_k}_sz.apply(this,arguments);');
  rep('const d=Math.min(2,window.devicePixelRatio||1),wide=document.body.classList.contains("deckwide")',
      'const d=Math.min(2,window.devicePixelRatio||1)*(window.HZres||1),wide=document.body.classList.contains("deckwide")');
  fs.writeFileSync(f,s);
}
console.log('size skip ok');
