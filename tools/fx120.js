/* fx120 (2026-12-10, s120): research-based algorithm upgrades that El Director can drive.
   Runtime: tools/fx120_rt.js (FSRS-4.5 memory, per-skill ability with uncertainty, knowledge components, confusion-aware
   distractors, event bus). The Director's utility AI lives in tools/fx118_rt.js and sets the knobs in window.HZK120.
   This step only replaces four hard-coded thresholds with those knobs (defaults equal the old values):
   - review queue: an item comes back when recall < HZK120.due (was 0.80)
   - direction queue: items under HZK120.dirMax (was 0.75), sorted around the sweet spot HZK120.zpd (was 0.55)
   - wild encounters: one every HZK120.enc tall-grass steps (was 12) */
const fs=require('fs');const f='cur/emp.html';let s=fs.readFileSync(f,'utf8');
if(s.includes('id="fx120"'))throw new Error('fx120 already applied');
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error('fx120: count '+n+' for '+a.slice(0,70));s=s.replace(a,b)};
rep('if(p!=null&&p<.8){out.push([it,p]);seen.add(id)}','if(p!=null&&p<((window.HZK120&&HZK120.due)||.8)){out.push([it,p]);seen.add(id)}');
rep('p>=.75)continue;out.push({id,p})}','p>=((window.HZK120&&HZK120.dirMax)||.75))continue;out.push({id,p})}');
rep('out.sort((a,b)=>Math.abs(a.p-.55)-Math.abs(b.p-.55))','{const z120=(window.HZK120&&HZK120.zpd)||.55;out.sort((a,b)=>Math.abs(a.p-z120)-Math.abs(b.p-z120))}');
rep('(st.enc113=(st.enc113||0)+1)>=12','(st.enc113=(st.enc113||0)+1)>=((window.HZK120&&HZK120.enc)||12)');
const rt=fs.readFileSync('tools/fx120_rt.js','utf8');
if(/<\/script/i.test(rt))throw new Error('fx120: runtime contains a closing script tag');
new Function(rt);
const JS='<script id="fx120">\n'+rt+'\n</script>';
const i=s.lastIndexOf('</body>');if(i<0)throw new Error('no body');s=s.slice(0,i)+JS+'\n'+s.slice(i);
s=s.replace('</head>','<meta name="fx120" content="applied">\n</head>');
fs.writeFileSync(f,s);console.log('fx120 ok');
