/* fx108 (2026-12-08): the rule-safe kiosco slice. Three action encounters (beach kiosco, lunch at Señora Rina's, the table blessing) replace the kiosco quiz.
   Choices are actions or Spanish lines; a fumble gets a spoken recast and the same outcome; rewards never depend on picking well.
   Narration is woven per word by comprehension (cz stage, prior, uses, half-life), at most one new word per beat. */
const fs=require('fs'),path=require('path');
const F='cur/emp.html',T=__dirname,A=path.join(T,'..','audio','v108');
let s=fs.readFileSync(F,'utf8');
if(s.includes('fx108-applied'))throw new Error('fx108 already applied');
const cnt=a=>s.split(a).length-1;
const D=JSON.parse(fs.readFileSync(path.join(T,'e108.json'),'utf8'));
const segs=JSON.parse(fs.readFileSync(path.join(T,'segs108.json'),'utf8'));
const LINES={A108:["¿Una o dos? Dos, ¿cierto? Listo, dos arepas.","Ají, picantico, mire. ¿Le pongo poquito?","Ahí tiene dos mil de vuelta. ¡Buen provecho!","Ocho mil, ocho. Ahí tiene dos mil de vuelta.","No, mi llave, ocho mil. Ocho."],
 N108:["Siéntate, mijo, aquí en la silla. Siéntate.","¡Ay, no, mijo! Tienes calor. Toma, un vaso de agua fría.","¿Y qué trajiste ahí, mijo?","¡Arepas de huevo! Ay, qué detalle, mijo."],
 P108:["Sí, estoy caliente.","Traje arepas de huevo para todos."]};
/* 1. audio tags, loader keys, VMAP entries */
const NEW=Object.keys(LINES);const b64=n=>fs.readFileSync(path.join(A,n+'.mp3')).toString('base64');
const first=s.indexOf('<script type="text/x-hz-audio"');if(first<0)throw new Error('fx108: no audio tags');
s=s.slice(0,first)+NEW.map(n=>'<script type="text/x-hz-audio" data-f="'+n+'.mp3">'+b64(n)+'</script>\n').join('')+s.slice(first);
if(cnt('const keys=new Set([')!==1)throw new Error('fx108: keys');
s=s.replace('const keys=new Set([','const keys=new Set(['+NEW.map(n=>JSON.stringify(n+'.mp3')).join(',')+',');
if(cnt('VMAP={')!==1)throw new Error('fx108: VMAP '+cnt('VMAP={'));
const ent=[];for(const n of NEW){if(segs[n].length!==LINES[n].length)throw new Error('fx108 segs '+n);LINES[n].forEach((t,i)=>{if(s.includes(JSON.stringify(t)+':['))throw new Error('fx108 dup '+t);ent.push(JSON.stringify(t)+':["'+n+'.mp3",'+segs[n][i][0]+','+segs[n][i][1]+']')})}
s=s.replace('VMAP={','VMAP={'+ent.join(',')+',');
/* 2. every spoken line in the slice must be voiced */
const all=new Set(Object.values(LINES).flat());const need=[];
for(const E of Object.values(D.enc))for(const b of E.beats){need.push(b.say,b.after&&b.after.say);for(const c of b.ch)need.push(c.say,c.re&&c.re.say)}
for(const t of need.filter(Boolean))if(!all.has(t)&&!s.includes(JSON.stringify(t)+':["'))throw new Error('fx108: not voiced: '+t);
/* 3. runtime at the end of the emp-rt section */
const rt=fs.readFileSync(path.join(T,'e108_rt.js'),'utf8').replace('__E108__',JSON.stringify(D));
const mk='window.HZ104ok=true;\n';if(cnt(mk)!==1)throw new Error('fx108: anchor');
s=s.replace(mk,mk+rt+'\n');
s=s.replace('</head>','<meta name="fx108-applied" content="1"></head>');
fs.writeFileSync(F,s);console.log('fx108 ok:',ent.length,'lines,',need.filter(Boolean).length,'spoken lines checked');
