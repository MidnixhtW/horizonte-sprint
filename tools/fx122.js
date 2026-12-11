/* fx122 (2026-12-10, s122 El Método Parche). The user asked to replace ILR with the Parche model and add all of it.
   1. Every on-screen ILR label becomes its Parche rank name (content levels 0+,1,1+,2,2+ → Recién llegado, Parcero,
      Costeño adoptivo, Mamador de gallo, Hijo de la tierra; ILR 0 → Turista). Uppercase signs stay uppercase.
   2. The Hoy coach line shows your Parche rank and FP instead of the ILR band.
   3. Core runtime tools/fx122_rt.js: FP score, ranks, rank-ups, the 🎖 hub (its day card reads La Campaña, the one 30-day plan; s126 retired the second ARCS plan), content level follows rank.
   4. Every Método Parche module tools/p122_<id>.js (contract: tools/p122_CONTRACT.md) is injected after the core. */
const fs=require('fs');const f='cur/emp.html';let s=fs.readFileSync(f,'utf8');
if(s.includes('id="fx122"'))throw new Error('fx122 already applied');
const rep=(a,b,n=1)=>{const c=s.split(a).length-1;if(c!==n)throw new Error('fx122: count '+c+' (want '+n+') for '+a.slice(0,70));s=s.split(a).join(b)};
rep('sp.innerHTML="🧭 La Brújula · "+(il?LVN[il]:"ILR 0")+" · "+brFI()+"/100"',
    'sp.innerHTML=(window.HZparche122?(()=>{const P=HZparche122.state();return "🎖 "+HZparche122.RK[P.rank][0]+" · "+P.fp+" FP"})():"🧭 "+(il?LVN[il]:"ILR 0"))+" · 🧭 "+brFI()+"/100"');
const NM={"0":"Turista","0+":"Recién llegado","1":"Mi llave","1+":"Costeño adoptivo","2":"Mamador de gallo","2+":"Hijo de La Heroica"};
let n=0;s=s.replace(/ILR (\d)(\+?)(?![\d])/g,(m,d,p,off)=>{const name=NM[d+p];if(!name)return m;n++;
  const pre=s.slice(Math.max(0,off-12),off);return /[A-ZÁÉÍÓÚÑ]{3,}[\s·.:(]*$/.test(pre)?name.toUpperCase():name});
console.log('fx122: ILR labels replaced',n);
const core=fs.readFileSync('tools/fx122_rt.js','utf8');new Function(core);
let JS='<script id="fx122">\n'+core+'\n</script>\n';
const mods=fs.readdirSync('tools').filter(x=>/^p122_[a-z]+\.js$/.test(x)).sort();
for(const m of mods){const src=fs.readFileSync('tools/'+m,'utf8');try{new Function(src)}catch(e){throw new Error('fx122: '+m+' does not parse: '+e.message)}
  JS+='<script id="'+m.replace('.js','')+'">\n'+src+'\n</script>\n';console.log('fx122: module',m)}
const i=s.lastIndexOf('</body>');if(i<0)throw new Error('no body');s=s.slice(0,i)+JS+s.slice(i);
s=s.replace('</head>','<meta name="fx122" content="applied">\n</head>');
fs.writeFileSync(f,s);console.log('fx122 ok');
