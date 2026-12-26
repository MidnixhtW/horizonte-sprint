/* fx124camp (2026-12-10, s124): 🗺 La Campaña course data. Injects data/mi_espanol.json as window.HZmi124 before </body>.
   The runtime (tools/p122_campana.js) is injected by fx122 with the other Método Parche modules and reads HZmi124 lazily.
   Only game data ships: the author-side keys (learner profile, coaching rules, counts) and any "_" note key are left out of the page;
   no runtime reads them (the coach and the tests read data/mi_espanol.json itself).
   Usage: node tools/fx124camp.js [file]   (default cur/emp.html). Refuses to apply twice. */
const fs=require('fs');
const DROP=['learner','rules','counts'];
/* a copy without the author-side keys; "_" keys go at any depth */
function shipData(d){
  const strip=o=>Array.isArray(o)?o.map(strip):(o&&typeof o==='object')?Object.fromEntries(Object.entries(o).filter(([k])=>k[0]!=='_').map(([k,v])=>[k,strip(v)])):o;
  const c=strip(d);for(const k of DROP)delete c[k];return c}
function embedJs(d){
  const LS=String.fromCharCode(0x2028),PS=String.fromCharCode(0x2029);
  const js='window.HZmi124='+JSON.stringify(shipData(d)).replace(/<\//g,'<\\/').split(LS).join('\\u2028').split(PS).join('\\u2029')+';';
  new Function(js);return js}
function check(d){
  for(const k of ['phrases','days','trees','stories','rescue_kit','missions','weeks'])if(!d[k])throw new Error('fx124camp: data missing '+k);
  if(d.days.length!==30)throw new Error('fx124camp: want 30 days, got '+d.days.length);
  for(const x of d.days)if(!Array.isArray(x.say)||x.say.length>8||!Array.isArray(x.listen))throw new Error('fx124camp: day '+x.day+' needs say (≤8) and listen lists (s125)');
}
module.exports={shipData,embedJs,DROP};
if(require.main===module){
  const f=process.argv[2]||'cur/emp.html';let s=fs.readFileSync(f,'utf8');
  if(s.includes('<script id="mi124">'))throw new Error('fx124camp already applied');
  const d=JSON.parse(fs.readFileSync('data/mi_espanol.json','utf8'));check(d);
  const js=embedJs(d);
  const i=s.lastIndexOf('</body>');if(i<0)throw new Error('fx124camp: no </body>');
  s=s.slice(0,i)+'<script id="mi124">'+js+'</script>\n'+s.slice(i);
  s=s.replace('</head>','<meta name="fx124camp" content="applied">\n</head>');
  fs.writeFileSync(f,s);console.log('fx124camp ok ('+d.phrases.length+' phrases, '+d.days.length+' days; left out: '+DROP.filter(k=>k in d).join(', ')+')');
}
