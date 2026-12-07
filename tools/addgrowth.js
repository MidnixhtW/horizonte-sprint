const fs=require('fs'),dir=__dirname+'/../cur/';let s=fs.readFileSync(dir+'emp_rt.js','utf8');
const rep=(a,b)=>{if(!s.includes(a))throw new Error('missing: '+a.slice(0,70));s=s.replace(a,b)};
rep('startScene=function(key){const S=window.SCN&&SCN[key];\n  if(!S||st.prog.taught[key]',
    'startScene=function(key){const S=window.SCN&&SCN[key];\n  if(S&&!st.prog.taught[key]&&curFL()>=3&&S.rounds&&S.rounds[0]&&S.rounds[0].ok){st.prog.taught[key]=1;save()}\n  if(!S||st.prog.taught[key]');
rep('<div style="margin-top:4px"><b>You can answer:</b> ${esc(r.ok)}</div>','${curFL()<2?`<div style="margin-top:4px"><b>You can answer:</b> ${esc(r.ok)}</div>`:`<div class="small muted" style="margin-top:4px">Think of your answer, then try it for real.</div>`}');
if(!s.includes('Dilo tú: build')){const add=fs.readFileSync(dir+'growth_rt.js','utf8');const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k)}
fs.writeFileSync(dir+'emp_rt.js',s);console.log('ok');
