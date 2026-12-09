const fs=require('fs');let s=fs.readFileSync('tools/e108_rt.js','utf8');
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(n+' x '+a.slice(0,50));s=s.replace(a,b)};
// cognates
rep('function F108(k,bud){const o=WO108(k),en=(D108.words[k]||[k])[0];const f=form108(k);',
 'function cog108(k){const en=(D108.words[k]||[k])[0];return en.toLowerCase()===k.toLowerCase()}\nfunction F108(k,bud){const o=WO108(k),en=(D108.words[k]||[k])[0];if(cog108(k)){o.g++;o.l=Date.now();return `<span lang="es">${esc(k)}</span>`}const f=form108(k);');
rep('.find(k=>ks.includes(k)&&form108(k)===0)','.find(k=>ks.includes(k)&&!cog108(k)&&form108(k)===0)');
// gifts: trust per item, end text per beat
rep('gainXP(E.xp||20);if(E.cash)gainCash(E.cash);if(first&&E.trust)gainTrust(E.trust);',
 'gainXP(E.xp||20);if(E.cash)gainCash(E.cash);if(first&&E.trust)gainTrust(E.trust);\n  r.gt=0;e.gift=e.gift||{};E.beats.forEach(b=>{if(b.has&&b.trust&&!e.gift[b.has]){e.gift[b.has]=1;try{gainTrust(b.trust)}catch(_){}r.gt+=b.trust}});');
rep('r.eh=W108(E.end,E.endw);save()}','r.eh=W108(E.beats.map(b=>b.end).concat(E.end).filter(Boolean).join(" "),E.endw);save()}');
rep('${E.trust&&r.first?`<div class="small">❤️ Confianza +${E.trust}</div>`:""}','${(E.trust&&r.first?E.trust:0)+(r.gt||0)?`<div class="small">❤️ Confianza +${(E.trust&&r.first?E.trust:0)+(r.gt||0)}</div>`:""}');
// grading and used counts
rep('try{window.HZbr90&&HZbr90.ans("e108:"+r.key+":"+r.i,1,ok,"context",b.ch.length)}catch(_){}',
 'const free=b.ch.every(x=>x.ok);if(!free){try{window.HZbr90&&HZbr90.ans("e108:"+r.key+":"+r.i,1,ok,"context",b.ch.length)}catch(_){}}');
rep('const e=S108();if(ok)ws.forEach(w=>{e.used[w]=(e.used[w]||0)+1});',
 'const e=S108();e.ud=e.ud||{};const txt=((c.say||"")+" "+(c.act||"")).toLowerCase();const uw=c.w||ws.filter(w=>txt.includes(w.toLowerCase()));\n  if(ok&&!b.ch.every(x=>x.ok))uw.forEach(w=>{e.used[w]=(e.used[w]||0)+1;const d=e.ud[w]||(e.ud[w]=[]);const t=today();if(!d.includes(t)){d.push(t);if(d.length>5)d.shift()}});');
rep('function stage108(k){const o=S108().w[k]||{u:0,g:0};return o.u>=3?3:o.u>=1?2:o.g>=2?1:0}',
 'function stage108(k){const e=S108(),o=e.w[k]||{g:0},n=e.used[k]||0,d=(e.ud&&e.ud[k]||[]).length;return n>=3&&d>=2?3:n>=1?2:o.g>=2?1:0}');
rep('🌱 seen once · 🔎 seen again · ✋ used right · ⭐ used right 3 times. ×N counts the times you got it right.',
 '🌱 seen once · 🔎 seen again · ✋ you picked it right · ⭐ right 3 times, on 2 different days. ×N counts the right picks that used the word.');
// menu: drop the Status-page button, expose lib for the Hoy tab
const a=s.indexOf('try{const rm110=renderMenu;');const b=s.indexOf('\n',s.indexOf('renderMenu=nm110;'));if(a<0||b<0)throw 'menu';
s=s.slice(0,a)+'window.HZlib108r=lib108;'+s.slice(b);
fs.writeFileSync('tools/e108_rt.js',s);
// fx110: Hoy tab button
let f=fs.readFileSync('tools/fx110.js','utf8');
if(!f.includes('Libreta')){f=f.replace("s=s.replace('</head>'","rep(\"wrap.appendChild(mk('📝 Words I know', renderWordsIKnow, 'btn sm'));\",\"wrap.appendChild(mk('📝 Words I know', renderWordsIKnow, 'btn sm'));\\n          wrap.appendChild(mk('📓 Libreta', function(){ if(window.HZlib108r) return window.HZlib108r(); }, 'btn sm'));\");\ns=s.replace('</head>'");fs.writeFileSync('tools/fx110.js',f)}
console.log('ok');
