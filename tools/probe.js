const X=require('./explain.js');const h=require('./load.js')('hz');X.harvest(h.L);
const items=[];h.L.forEach(l=>{l.mcq.forEach((m,i)=>items.push({id:'m:'+l.id+':'+i,lid:l.id,ch:l.ch,kind:'m',q:m[0],a:m[1][0],wrong:m[1].slice(1),why:m[2]}));l.cards.forEach((c,i)=>items.push({id:'c:'+l.id+':'+i,lid:l.id,ch:l.ch,kind:'c',q:c[0],a:c[1],why:''}))});
let nul=0,tot=0,cw=0;const bad=[];
for(const it of items){if(it.kind==='c'){const w=X.cardWrong(it,items.filter(x=>x.kind==='c'&&x.lid===it.lid),items.filter(x=>x.kind==='c'));if(!w){bad.push('NOCARDW '+it.q);continue;}it.wrong=w;cw++;}
 const e=X.explainItem(it,items.filter(x=>x.ch===it.ch));for(const [w,s] of Object.entries(e)){tot++;if(!s){nul++;bad.push(it.id+' | '+it.q+' | ans='+it.a+' | wrong='+w+' | why='+it.why);}}}
console.log('items',items.length,'cardw',cw,'expl',tot,'null',nul);
require('fs').writeFileSync(__dirname+'/../probe_null.txt',bad.join('\n'));
if(process.argv[2]){const re=new RegExp(process.argv[2]);for(const it of items.filter(i=>re.test(i.id)).slice(0,+process.argv[3]||6)){console.log('\n'+it.id,it.q,'=>',it.a);console.log(X.explainItem(it,items.filter(x=>x.lid===it.lid)));}}
