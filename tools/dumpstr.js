const fs=require('fs'),{spans}=require('./strspans.js');
const src=fs.readFileSync(process.argv[2],'utf8');const lines=process.argv[3].split(',').map(Number);
// line ranges -> offsets
const ls=[0];for(let i=0;i<src.length;i++)if(src[i]==='\n')ls.push(i+1);
const seen=new Set(),out=[];
for(const [a,b,k] of spans(src)){const line=ls.findIndex((o,i)=>o<=a&&(ls[i+1]===undefined||ls[i+1]>a))+1;if(!lines.some((l,i)=>i%2===0&&line>=l&&line<=lines[i+1]))continue;const t=src.slice(a,b);if(t.length<3||!/[A-Za-z]{3}/.test(t)||/^[a-z0-9_#.-]+$/.test(t)||/^#/.test(t)||/[<>{}]/.test(t))continue;if(seen.has(t))continue;seen.add(t);out.push(line+': '+t)}
fs.writeFileSync(process.argv[4],out.join('\n'));console.log(out.length);
