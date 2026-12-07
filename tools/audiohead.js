// Put the inert audio tags in <head>: page-wide text scans (controller hints, English glosses) walk document.body,
// and 80 MB of audio text in the body made every scan take ~70 ms.
const fs=require('fs'),f=__dirname+'/../cur/emp.js';let s=fs.readFileSync(f,'utf8');
const a="s=s.slice(0,k)+AUDT+'<script id=\"emp-rt\">\\n'+js";
if(!s.includes('AUDT_HEAD')){
  if(s.split(a).length!==2)throw new Error('audiohead anchor');
  s=s.replace(a,()=>"s=s.slice(0,k)+'<script id=\"emp-rt\">\\n'+js");
  const b="fs.writeFileSync('cur/emp.html',s)";
  if(s.split(b).length!==2)throw new Error('audiohead write anchor');
  s=s.replace(b,()=>"/* AUDT_HEAD */{const h=s.indexOf('</head>');if(h<0)throw new Error('no </head>');s=s.slice(0,h)+AUDT+s.slice(h)}"+b);
  fs.writeFileSync(f,s);
}
console.log('audio in head ok');
