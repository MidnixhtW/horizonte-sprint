/* fx116 (2026-12-09): fun toys and action on the world map. Runtime lives in tools/fx116_rt.js (see its header). */
const fs=require('fs');const f='cur/emp.html';let s=fs.readFileSync(f,'utf8');
if(s.includes('id="fx116"'))throw new Error('fx116 already applied');
const rt=fs.readFileSync('tools/fx116_rt.js','utf8');
if(/<\/script/i.test(rt))throw new Error('fx116: runtime contains a closing script tag');
new Function(rt);
{const a="const dur=vehDur();";if(s.split(a).length!==2)throw new Error("fx116: vehDur call");s=s.replace(a,"const dur=(window.HZrun116?window.HZrun116(vehDur()):vehDur());")}
const JS='<script id="fx116">\n'+rt+'\n</script>';
const i=s.lastIndexOf('</body>');if(i<0)throw new Error('no body');s=s.slice(0,i)+JS+'\n'+s.slice(i);
s=s.replace('</head>','<meta name="fx116" content="applied">\n</head>');
fs.writeFileSync(f,s);console.log('fx116 ok');
