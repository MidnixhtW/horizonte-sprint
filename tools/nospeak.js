const fs=require('fs');
for(const f of ['cur/exam_rt.js','cur/emp_rt.js']){let s=fs.readFileSync(__dirname+'/../'+f,'utf8');const o=s;
 const a=s.indexOf('  if(part==="spe"){'),b=s.indexOf('function exMC(');if(a>0&&b>a)s=s.slice(0,a)+'}\n'+s.slice(b);
 const rep=(x,y)=>{if(!s.includes(x))throw new Error(f+' missing: '+x.slice(0,60));s=s.split(x).join(y)};
 rep(',["spe","🗣️ Expresión oral · Speaking"]];','];');
 rep('const part=PARTS[E.part][0];','if(E.part>=PARTS.length)return examEnd();const part=PARTS[E.part][0];');
 rep('if(qi>=E.writing.length){E.part++;E.i=0;return examRender()}','if(qi>=E.writing.length){return examEnd()}');
 rep('About 10 minutes, four parts, like the DELE: listening, reading, writing and speaking.','About 8 minutes, three parts, DELE style: listening, reading and writing.');
 rep('const tot=parts.reduce((a,x)=>a+x[1],0)/4;','const tot=parts.reduce((a,x)=>a+x[1],0)/parts.length;');
 rep('Four skills, DELE style. Puntaje','Listening, reading and writing. Puntaje');
 rep('sub:"Four skills, DELE style · 70% to pass"','sub:"Listening, reading, writing · 70% to pass"');
 rep('70% overall, 50% in each of the four parts','70% overall, 50% in each part');
 rep('Examen de nivel: a DELE-style check of all four skills at your level (listening, reading, writing, speaking).','Examen de nivel: a DELE-style check at your level in three parts (listening, reading, writing).');
 s=s.replace(/let exAud=null,exRec=null,exChunks=\[\],exUrl=null;\nfunction exStopAll\(\)\{[^\n]*\}/,'let exAud=null;\nfunction exStopAll(){try{exAud&&exAud.pause()}catch(e){}}');
 s=s.replace(/const sp=\[\];Object\.entries\(TALK\)[^\n]*?const speaking=exPick\(sp,2\);\n?/,'');
 s=s.replace('return{L,story,reading,writing,speaking,part:0,score:{lis:[0,0],rea:[0,0],wri:[0,0],spe:[0,0]},i:0}','return{L,story,reading,writing,part:0,score:{lis:[0,0],rea:[0,0],wri:[0,0]},i:0}');
 if(/getUserMedia|MediaRecorder|speaking|spe:/.test(s.slice(s.indexOf('28. Puntaje'))))throw new Error(f+' speaking leftovers');
 fs.writeFileSync(__dirname+'/../'+f,s);console.log(f,'ok')}
