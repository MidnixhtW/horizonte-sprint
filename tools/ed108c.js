const fs=require('fs');let s=fs.readFileSync('tools/e108_rt.js','utf8');const a='<div class="win stack"><div class="lbl">Palabras que usaste';
if(!s.includes(a))throw 'miss';s=s.replace(a,'<div class="win stack hz-nogl"><div class="lbl">Palabras que usaste');fs.writeFileSync('tools/e108_rt.js',s);console.log('ok')
