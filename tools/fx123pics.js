/* fx123pics (s123): inject tools/pics123_data.js (window.HZpics123 + window.HZpics123en) before </body>. Guarded against a second run. */
const fs=require('fs');const f='cur/emp.html';let s=fs.readFileSync(f,'utf8');
if(s.includes('id="pics123"')){console.log('fx123pics already applied');process.exit(0)}
const d=fs.readFileSync('tools/pics123_data.js','utf8');new Function(d);
const i=s.lastIndexOf('</body>');if(i<0)throw new Error('no body');
s=s.slice(0,i)+'<script id="pics123">\n'+d+'</script>\n'+s.slice(i);fs.writeFileSync(f,s);console.log('fx123pics ok',d.length,'bytes');
