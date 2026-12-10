/* fx124voice (2026-12-10): the Mi español family voice batch, recorded on eleven_v4 (one single take per line, no cutting).
   Lines are the exact Spanish text from data/mi_espanol.json (conversation-tree questions and curveballs spoken by family).
   data/v124_manifest.json maps text -> {file, voice, who, day, week}; clips live in audio/v124/. Only entries whose mp3 exists are embedded,
   so a partly recorded batch still builds; re-run after adding clips. Texts that already have a VMAP entry are skipped (never overridden).
   Embeds like fx108: audio tag + loader key + VMAP entry ["file",0,null] so HZvm88[text] resolves. Set FX124_FILE to dry-run on a copy. */
const fs=require('fs'),path=require('path');
const F=process.env.FX124_FILE||'cur/emp.html',T=__dirname,A=path.join(T,'..','audio','v124');
let s=fs.readFileSync(F,'utf8');
if(s.includes('fx124voice-applied'))throw new Error('fx124voice already applied');
const cnt=a=>s.split(a).length-1;
const M=JSON.parse(fs.readFileSync(path.join(T,'..','data','v124_manifest.json'),'utf8')).entries;
const todo=[];let missing=0,dup=0;
for(const [t,o] of Object.entries(M)){
  if(!fs.existsSync(path.join(A,o.file))){missing++;continue}
  if(s.includes(JSON.stringify(t)+':["')){dup++;continue}
  todo.push([t,o.file]);
}
const files=[...new Set(todo.map(x=>x[1]))];
const first=s.indexOf('<script type="text/x-hz-audio"');if(first<0)throw new Error('fx124voice: no audio tags');
const b64=f=>fs.readFileSync(path.join(A,f)).toString('base64');
s=s.slice(0,first)+files.map(f=>'<script type="text/x-hz-audio" data-f="'+f+'">'+b64(f)+'</script>\n').join('')+s.slice(first);
if(cnt('const keys=new Set([')!==1)throw new Error('fx124voice: keys');
s=s.replace('const keys=new Set([','const keys=new Set(['+files.map(f=>JSON.stringify(f)).join(',')+',');
if(cnt('VMAP={')!==1)throw new Error('fx124voice: VMAP '+cnt('VMAP={'));
s=s.replace('VMAP={','VMAP={'+todo.map(([t,f])=>JSON.stringify(t)+':["'+f+'",0,null]').join(',')+',');
s=s.replace('</head>','<meta name="fx124voice-applied" content="1"></head>');
fs.writeFileSync(F,s);
console.log('fx124voice ok:',todo.length,'lines,',files.length,'clips; skipped',dup,'already voiced,',missing,'not recorded yet');
