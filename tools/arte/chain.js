const fs=require('fs');const R=require('path').resolve(__dirname,'../..');
const out=process.argv[2];let o,s=fs.readFileSync(R+'/cur/arte_base.html','utf8');const n0=s.length;
for(const k of ['arteUI','arteArt','arteLevel','arteLines','arteVoice','arteFix','arteMenu','arteClean','arteRelease']){const m=require('./'+k+'.js');const r=m.patch(s,o={log:{}});s=typeof r==='string'?r:(r.s||r.html);if(typeof s!=='string')throw Error(k+' returned no page');console.log(k,'ok',s.length,JSON.stringify(o.log))}
fs.writeFileSync(out,s);console.log('BUILT',out,n0,'->',s.length);
