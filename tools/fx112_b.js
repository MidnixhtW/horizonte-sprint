const fs=require('fs');let s=fs.readFileSync('tools/fx112.js','utf8');
const add=`rep('if(stepping&&mode==="world"&&!dlgOpen){buf67={d,t:performance.now()};return}','if(stepping&&mode==="world"&&!dlgOpen){buf67=Array.isArray(buf67)?buf67:[];if(buf67.length<3)buf67.push({d,t:performance.now()});return}');
rep('const b=buf67;buf67=null;if(b&&!held&&performance.now()-b.t<=FEEL67.buf.ms)','const b=Array.isArray(buf67)?buf67.shift():null;if(Array.isArray(buf67)&&!buf67.length)buf67=null;if(b&&!held&&performance.now()-b.t<=Math.max(FEEL67.buf.ms,700))');
`;
s=s.replace("s=s.replace('</head>'",add+"s=s.replace('</head>'");fs.writeFileSync('tools/fx112.js',s);console.log('ok');
