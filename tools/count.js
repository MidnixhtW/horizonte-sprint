const fs=require('fs'),vm=require('vm');
const dir=process.argv[2];
const ctx={};vm.createContext(ctx);
const code=fs.readFileSync(dir+'/script0.js','utf8')+'\n'+fs.readFileSync(dir+'/script1.js','utf8');
vm.runInContext(code.replace(/\bconst\s+([A-Z_]+)\s*=/g,'var $1='),ctx);
const out={};
for(const k of Object.keys(ctx)){const v=ctx[k];if(Array.isArray(v))out[k]='array '+v.length;else if(v&&typeof v==='object')out[k]='obj '+Object.keys(v).length+' keys';}
console.log(out);
const L=ctx.L;if(L){let mcq=0,cards=0,keys=new Set();const chs={};
for(const l of L){for(const k in l)keys.add(k);chs[l.ch]=(chs[l.ch]||0)+1;mcq+=(l.mcq||l.q||[]).length;cards+=(l.cards||l.c||[]).length;}
console.log('lessons',L.length,'mcq',mcq,'cards',cards,'lesson keys',[...keys].join(','));console.log('lessons per chapter',JSON.stringify(chs));}
if(ctx.RAID){let n=0;for(const k in ctx.RAID)n+=ctx.RAID[k].length;console.log('raid chapters',Object.keys(ctx.RAID).length,'passages',n);}
