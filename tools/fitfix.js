const fs=require('fs');const p=__dirname+'/../cur/emp_rt.js';let s=fs.readFileSync(p,'utf8');
const old='if(wide){vw=ZL[zi];tile=Math.floor(w/vw);const avail=innerHeight-stg.getBoundingClientRect().top-14;vh=Math.max(7,Math.floor(avail/tile))}';
const nu='if(wide){const avail=Math.max(120,innerHeight-stg.getBoundingClientRect().top-10);tile=Math.min(Math.floor(w/ZL[zi]),Math.floor(avail/7));vw=Math.ceil(w/tile);vh=Math.max(1,Math.floor(avail/tile))}';
if(!s.includes(old))throw new Error('size code not found');s=s.replace(old,nu);
/* never let the page itself scroll while walking around */
s=s.replace('cx.imageSmoothingEnabled=false};\nfunction setZoom','cx.imageSmoothingEnabled=false;\n  if(wide&&document.scrollingElement)document.scrollingElement.scrollTop=0};\nfunction setZoom');
fs.writeFileSync(p,s);
const b=__dirname+'/../cur/emp.js';let e=fs.readFileSync(b,'utf8');
if(!e.includes('move._again')){e=e.replace("const photo=",`rep("    if (best) setFocus(best); else nudge();\n  }","    if (best) setFocus(best); else if (dir === 'down' || dir === 'up') { const sc = scroller(), y0 = sc.scrollTop; sc.scrollBy({ top: (dir === 'down' ? 1 : -1) * Math.round(innerHeight * .45), behavior: 'auto' }); if (sc.scrollTop !== y0 && !move._again) { move._again = 1; try { move(dir); } finally { move._again = 0; } } }\n  }");\nconst photo=`);fs.writeFileSync(b,e)}
console.log('ok',s.includes('Math.floor(avail/7)'),s.includes('scrollTop=0};'));
