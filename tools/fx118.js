/* fx118: chance rewards back on the shelves, family vehicles gated by La escalera Nivel, and El Director (tools/fx118_rt.js). */
const fs=require('fs');const f='cur/emp.html';let s=fs.readFileSync(f,'utf8');
if(s.includes('id="fx118"'))throw new Error('fx118 already applied');
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error('fx118: count '+n+' for '+a.slice(0,70));s=s.replace(a,b)};
const NOCH=process.env.HZ_NOCHANCE==='1';
if(!NOCH){
  rep('Object.keys(BOOSTS).forEach(k=>{if(CHANCE.test(BOOSTS[k].n||"")||/^z?lotto|^zscr|^crate|^z?care/.test(k))delete BOOSTS[k]});',
      '/* chance items stay on the shelves */');
  rep('openCare=function(){st.careN45=','window.openCare45=function(){st.careN45=');
  rep('supplyDrop=function(){st.sd45=','window.supplyDrop45=function(){st.sd45=');
  /* section 45a deleted lotteries and scratch cards and renamed mystery crates; keep only its special-pass/streak filter */
  rep('const _bad45=(k,v)=>/lott|scratch|zscr/i.test(k)||/lottery|scratch|jackpot/i.test((v.n||"")+" "+(v.d||""))||/special pass|streak/i.test((v.n||"")+" "+(v.d||""));',
      'const _bad45=(k,v)=>/special pass|streak/i.test((v.n||"")+" "+(v.d||""));');
  rep('if(/mystery crate/i.test(v.n||"")){v.n=v.n.replace(/mystery crate/i,"Locker crate");','if(false&&/mystery crate/i.test(v.n||"")){v.n=v.n.replace(/mystery crate/i,"Locker crate");');
  /* the later fixed care-package list (CARE_R) also yields to the original roll with its pity timer */
  rep('openCare=function(){st.careN=(st.careN||0)+1;const r=CARE_R[','window.openCareR=function(){st.careN=(st.careN||0)+1;const r=CARE_R[');
}
rep('function grantVeh59(k){try{','function grantVeh59(k){try{const g118=window.HZvehGate118&&HZvehGate118(k);if(g118)return g118}catch(_){}try{');
const rt=fs.readFileSync('tools/fx118_rt.js','utf8');
if(/<\/script/i.test(rt))throw new Error('fx118: runtime contains a closing script tag');
new Function(rt);
const JS='<script id="fx118">\n'+rt+'\n</script>';
const i=s.lastIndexOf('</body>');if(i<0)throw new Error('no body');s=s.slice(0,i)+JS+'\n'+s.slice(i);
s=s.replace('</head>','<meta name="fx118" content="applied">\n</head>');
fs.writeFileSync(f,s);console.log('fx118 ok'+(NOCH?' (no chance)':' (chance rewards on)'));
