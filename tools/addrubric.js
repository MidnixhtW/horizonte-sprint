const fs=require('fs'),dir=__dirname+'/../cur/';let s=fs.readFileSync(dir+'emp_rt.js','utf8');
const rep=(a,b)=>{if(s.includes(b))return;if(s.split(a).length!==2)throw new Error('anchor: '+a.slice(0,60));s=s.replace(a,()=>b)};
/* Spanish part of a prompt: the «quoted» bits, or the whole line if it is Spanish */
if(!s.includes('function esPart(')){const i=s.indexOf('const ESRX=');if(i<0||s.indexOf('const ESRX=',i+1)>=0)throw new Error('ESRX anchor');const j=s.indexOf('\n',i);
 const BS=String.fromCharCode(92);
 const add='\nconst ENW=/'+BS+'b(the|you|your|what|which|how|is|are|does|do|say|says|asks|best|answer|right|now|when|was|were|it|to|and|of|in|a|an)'+BS+'b/i;\nfunction esPart(t){t=t||"";const qs=t.match(/«[^»]+»/g);if(qs)return qs.map(x=>x.slice(1,-1)).join(" ");return ESRX.test(t)&&!ENW.test(t)?t:""}';
 s=s.slice(0,j)+add+s.slice(j)}
rep('const t=ESRX.test(qt)||battle.phase==="q"||!at?qt:at;if(t){sayES(t);return}',
    'const t=esPart(qt)||(battle.phase!=="q"?esPart(at)||at:"")||qt;if(t){sayES(t);return}');
/* survival kit gains the repair-phrases lesson */
rep('const EARLY=["12B","12C","18C","19D","24D"];','const EARLY=["12B","12C","12K","18C","19D","24D"];');
rep('const EARLY_T=[["12B","Pedir con cortesía · Ordering politely"],','const EARLY_T=[["12K","Pedir que repitan · Asking people to repeat"],["12B","Pedir con cortesía · Ordering politely"],');
/* costeño speech one level earlier: pa' at A2, the full coastal set from B1 */
rep('function costeno(t,fl){if(fl<3||!t)return t;','function costeno(t,fl){if(fl<2||!t)return t;');
rep('  if(fl>=4){s=s.replace(W("usted"),"usté")','  if(fl>=3){s=s.replace(W("usted"),"usté")');
if(!s.includes('Conversation rubric (CEFR + ACTFL)')){let add=fs.readFileSync(dir+'rubric_rt.js','utf8');
  add=add.replace('if(fl>=2&&q&&!q.recall&&ESRX.test(q.q||"")&&Math.random()<(LFP[fl]||0)){b._lf=b.i;sayES(q.q);','if(fl>=2&&q&&!q.recall&&esPart(q.q)&&Math.random()<(LFP[fl]||0)){b._lf=b.i;sayES(esPart(q.q));');
  add=add.replace('(hid&&ESRX.test(q.q||""))','(hid&&!!esPart(q.q))');
  const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k)}
fs.writeFileSync(dir+'emp_rt.js',s);
let e=fs.readFileSync(dir+'emp.js','utf8');const hook="s=require('../tools/lessons2.js')(s);\n";
if(!e.includes(hook)){const k=e.indexOf("s=require('../tools/pad2.js')(s);");if(k<0)throw new Error('emp anchor');e=e.slice(0,k)+hook+e.slice(k);fs.writeFileSync(dir+'emp.js',e)}
console.log('ok');
