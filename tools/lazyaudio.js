// Move embedded audio out of the runtime script into inert tags, unpacked on first play.
const fs=require('fs'),dir=__dirname+'/../cur/';
let s=fs.readFileSync(dir+'emp.js','utf8');
if(!s.includes('text/x-hz-audio')){
  const a=".replace('__VAUD__',()=>JSON.stringify(VAUD))";
  if(!s.includes(a))throw new Error('no vaud rep');
  s=s.replace(a,".replace('__VAUD__',()=>JSON.stringify(Object.keys(VAUD)))");
  const b="s=s.slice(0,k)+'<script id=\"emp-rt\">\\n'+js";
  if(!s.includes(b))throw new Error('no inject');
  s=s.replace(b,()=>"const AUDT=Object.entries(VAUD).map(([f,d])=>'<script type=\"text/x-hz-audio\" data-f=\"'+f+'\">'+d.slice(d.indexOf(',')+1)+'</'+'script>').join('\\n')+'\\n';"+b.replace("s.slice(0,k)+","s.slice(0,k)+AUDT+"));
  fs.writeFileSync(dir+'emp.js',s);
}
let r=fs.readFileSync(dir+'emp_rt.js','utf8');
if(!r.includes('text/x-hz-audio')){
  const c='const VAUD=__VAUD__,VMAP=__VMAP__;';
  if(!r.includes(c))throw new Error('no rt');
  const NEW=`/* audio clips sit in inert tags; each one is unpacked into a Blob URL the first time it plays, so the clips never sit in the script heap */
const VAUD=(()=>{const keys=new Set(__VAUD__),cache={};
  const url=f=>{if(cache[f])return cache[f];const el=document.querySelector('script[type="text/x-hz-audio"][data-f="'+f+'"]');if(!el)return undefined;
    const b=atob(el.textContent.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);el.remove();return cache[f]=URL.createObjectURL(new Blob([u],{type:"audio/mpeg"}))};
  return new Proxy({},{get:(o,f)=>typeof f==="string"&&keys.has(f)?url(f):undefined,has:(o,f)=>keys.has(f),ownKeys:()=>[...keys],
    getOwnPropertyDescriptor:(o,f)=>keys.has(f)?{enumerable:true,configurable:true,writable:false,value:url(f)}:undefined})})(),VMAP=__VMAP__;`;
  r=r.replace(c,()=>NEW);
  const d='CI.filter(x=>x.lv===L&&VAUD[x.id+".mp3"])';
  if(!r.includes(d))throw new Error('no exam');
  r=r.replace(d,'CI.filter(x=>x.lv===L&&(x.id+".mp3") in VAUD)');
  fs.writeFileSync(dir+'emp_rt.js',r);
}
console.log('lazy audio ok');
