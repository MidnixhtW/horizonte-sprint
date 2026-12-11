/* fx125 (2026-12-10, s125): HUD simplification, La Campaña first. Injects tools/fx125_rt.js before </body> (the other pieces live in
   tools/p122_campana.js, fx122_rt.js, p122_gente.js, p122_suerte.js). Last build step, after fx124camp. Refuses to apply twice. */
const fs=require('fs');const f=process.argv[2]||'cur/emp.html';let s=fs.readFileSync(f,'utf8');
if(s.includes('<script id="fx125">'))throw new Error('fx125 already applied');
const rt=fs.readFileSync('tools/fx125_rt.js','utf8');new Function(rt);
const i=s.lastIndexOf('</body>');if(i<0)throw new Error('fx125: no </body>');
s=s.slice(0,i)+'<script id="fx125">\n'+rt+'\n</script>\n'+s.slice(i);
s=s.replace('</head>','<meta name="fx125" content="applied">\n</head>');
fs.writeFileSync(f,s);console.log('fx125 ok');
