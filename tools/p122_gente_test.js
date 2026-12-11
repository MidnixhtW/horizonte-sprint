/* node tools/p122_gente_test.js : logic test for p122_gente.js with stubbed globals (no browser) */
/* s130 Deck: every back control (data-back) has an aria-label with Back or Close, so the Deck B button finds it; the shared pad layer is present */
{const src130=require("fs").readFileSync(require("path").join(__dirname,"p122_gente.js"),"utf8"),bs130=src130.match(/<button[^>]*\bdata-back\b[^>]*>/g)||[];
 require("assert")(bs130.length>0,"back buttons found");bs130.forEach(b=>require("assert")(/aria-label=[\s\S]*?\b(Back|Close)\b/.test(b),"back button without a Back/Close aria-label: "+b));
 require("assert")(/window\.HZp130pad=1/.test(src130)&&/data-pad[xy]|data-padlb|data-nopadx/.test(src130),"Deck pad layer and a pad shortcut present");}
const fs=require("fs"),assert=require("assert");
const g=global;let day="2026-12-10";const calls=[],emits=[],toasts=[],played=[];let cash0=0,xpGain=0,freeTickets=0,navs=0;
g.window=g;g.st={cash:0};g.save=()=>{};g.today=()=>day;g.esc=t=>String(t);g.toast=t=>toasts.push(t);g.confetti=()=>{};g.gainXP=n=>{xpGain+=n};
g.sfx={ok(){},tap(){},rank(){}};g.mode="world";g.view={innerHTML:"",querySelectorAll:()=>[],querySelector:()=>null};
g.openScreen=fn=>{g.mode="screen";fn()};g.toWorld=()=>{g.mode="world"};
const chipEl={};g.document={getElementById:id=>id==="hCash"?{insertAdjacentElement(){}}:null,createElement:()=>({}),head:{appendChild(){}},addEventListener(){}};
g.HZplaySeq=l=>played.push(l);g.HZbr90={ans:(...a)=>calls.push(a)};
g.HZbus={emit:(e,p)=>emits.push([e,p])};g.setInterval=()=>0;
let prd=true;g.HZprd=()=>prd;g.P={x:1,y:1};g.HZsuerte123={freeTicket(){freeTickets++}};g.HZnext=()=>{navs++;g.st.nav={b:"x"}};g.autoWalk=false;
g.HZparche122={state:()=>({rank:2,bossWon:{1:"2026-12-01"}}),RK:[["Turista"],["Recién llegado"],["Mochilero"]],suggest:()=>({pillar:"oido",mod:"hack"})};
new Function(fs.readFileSync(__dirname+"/p122_gente.js","utf8"))();
const T=g.HZp122_gente_test,D=T.data,mod=g.HZparcheMods.find(m=>m.id==="gente");
/* registration */
assert(mod&&mod.rank===0&&mod.available()&&/conocido/.test(mod.badge()));assert(typeof g.HZgente123.surprise==="function");
/* data size */
assert(D.FN_F.length+D.FN_M.length>=60,"names");assert(D.JOBS.length>=14,"jobs");assert(Object.keys(D.PERS).length>=7,"pers");assert(Object.keys(D.TOPICS).length>=12,"topics");
for(const t of Object.values(D.TOPICS)){assert(t.t.length>=3);t.t.forEach(v=>assert(v.length>=2&&v.length<=3))}
for(const j of D.JOBS){assert(j.fes&&j.fen,"function label "+j.id)}
/* 200 chats */
const EN=/\b(the|you|and|is|are|what|how|with|for|your|that|this|have|will|from|they|please|thank|hello|my dog|go out)\b/i;
const seen={jobs:new Set(),pers:new Set(),topics:new Set(),shiny:0,names:new Set()};let nTurns=0;
for(let i=0;i<200;i++){
 const c=T.genChar(1000+i*7919),ret=i%5===0?{last:{topic:"calor",q:i%2?0.2:0.9}}:null;
 const ch=T.buildChat(c,{seed:i*31+5,ret});
 assert(ch.turns.length>=3&&ch.turns.length<=5,"3-5 turns, got "+ch.turns.length);seen.jobs.add(c.job);seen.pers.add(c.pers);seen.topics.add(ch.topic);seen.names.add(c.name);if(c.shiny)seen.shiny++;
 assert(c.name&&c.barrio&&c.quirk&&c.catchp&&c.catchp[0],"char fields");assert(/🎲/.test(T.portrait(c,64)),"portrait marked random");
 assert(/·/.test(T.recipe(c))&&!/undefined/.test(T.recipe(c)));
 for(const turn of ch.turns)for(const v of turn.variants){nTurns++;
  const all=[v.npc.es,v.npc.en,v.best,v.why,...v.rx.fit.flat(),...v.rx.off.flat()].concat(v.opts.map(o=>o.es));
  all.forEach(s=>{assert(typeof s==="string"&&s.length>0);assert(!/undefined|NaN|\{|\}|null/.test(s),"bad text: "+s)});
  assert.strictEqual(v.opts.length,3);assert.strictEqual(new Set(v.opts.map(o=>o.es)).size,3,"duplicate options in "+v.npc.es);
  assert.strictEqual(v.opts.filter(o=>o.k==="best").length,1);assert.strictEqual(v.opts.filter(o=>o.k==="off").length,1);
  assert.strictEqual(v.opts.find(o=>o.k==="best").es,v.best);
  v.opts.forEach(o=>assert(!EN.test(o.es),"English in option: "+o.es));}
 assert(["vuelta","hola"].includes(ch.turns[0].topic)&&ch.turns[ch.turns.length-1].topic==="chao");
 if(ret)assert.strictEqual(ch.turns[0].topic,"vuelta");
}
assert(seen.pers.size===7,"all personalities seen");assert(seen.jobs.size>=12,"job variety "+seen.jobs.size);assert(seen.topics.size>=8,"topic variety "+seen.topics.size);assert(seen.names.size>90);
/* reproducible from seed */
assert.deepStrictEqual(T.genChar(4242),T.genChar(4242));assert.deepStrictEqual(JSON.stringify(T.buildChat(T.genChar(4242),{seed:9})),JSON.stringify(T.buildChat(T.genChar(4242),{seed:9})));
/* every job function runs clean (any q) and personality flavors it */
for(const j of D.JOBS)for(const pk of Object.keys(D.PERS)){const c=Object.assign(T.genChar(77),{job:j.id,pers:pk});for(const q of[0,1]){const r=T.runFn(c,q,()=>0.3);assert(r.es&&r.en&&!/undefined|NaN/.test(r.es+r.en),j.id+"/"+pk)}}
assert(/Toma, pero no te acostumbres/.test(T.runFn(Object.assign(T.genChar(77),{job:"lotero",pers:"mamador"}),1,()=>0.3).es),"mamador lotero teases");
assert(freeTickets>0);const nv0=navs;g.st.nav=null;T.runFn(Object.assign(T.genChar(77),{job:"mototaxista",pers:"filosofo"}),1,()=>0.3);assert(navs===nv0+1&&g.autoWalk===true);
assert(/hack/.test(T.runFn(Object.assign(T.genChar(77),{job:"tendero",pers:"chismosa"}),1,()=>0.3).es),"chismosa adds Parche hint");
/* a play-through: misses never worse, same progress */
const c1=Object.assign(T.genChar(555),{job:"tendero",pers:"mamador"});
T.startChat(c1,false,123);let cur=T.cur();assert(cur&&cur.phase==="ask");
let guard=0;while(cur.phase!=="end"&&guard++<20){const v=T.cur().chat&&T.variantOf(cur.chat.turns[cur.t],cur.prevK);const offI=v.opts.findIndex(o=>o.k==="off");T.pick(offI);assert.strictEqual(cur.phase,"fb");T.next()}
assert.strictEqual(cur.phase,"end");assert(cur.end.fn.es&&cur.end.frGain,"function + friendship even with all misses");
assert(calls.length>=3&&calls.every(a=>a[0].startsWith("gn:")&&a[1]===1&&a[2]===false&&a[3]==="recent"&&a[4]===3));
assert(emits.every(e=>e[0]==="p122"&&e[1].mod==="gente"&&e[1].pillar==="calle"&&e[1].dialect==="costeno"&&e[1].chunk));
assert(g.st.cash>0);const rec=T.state().met[c1.id];assert.strictEqual(rec.fr,1);assert.strictEqual(rec.visits,1);
/* same day again: no extra friendship, function says come back tomorrow */
const fr0=rec.fr;T.startChat(c1,true,124);cur=T.cur();guard=0;while(cur.phase!=="end"&&guard++<20){const v=T.variantOf(cur.chat.turns[cur.t],cur.prevK);T.pick(v.opts.findIndex(o=>o.k==="best"));T.next()}
assert.strictEqual(rec.fr,fr0);assert(cur.end.fn.again);
/* later days: cold turns, return greeting, friendship 3 -> frase + gift */
calls.length=0;emits.length=0;const cash1=g.st.cash,xp1=xpGain;
for(const d of["2026-12-11","2026-12-12"]){day=d;assert(T.eligibleReturns().some(r=>r.seed===c1.seed));T.startChat(c1,true,200+d.length);cur=T.cur();
 assert.strictEqual(cur.chat.turns[0].topic,"vuelta");assert(/Turista|Mochilero|Recién|Sigue|jefe|caso|palabra|Me dicen|Ya le ganaste/.test(cur.chat.turns[0].variants[0].npc.es));
 guard=0;while(cur.phase!=="end"&&guard++<20){const v=T.variantOf(cur.chat.turns[cur.t],cur.prevK);T.pick(v.opts.findIndex(o=>o.k==="best"));T.next()}}
assert.strictEqual(rec.fr,3);assert(rec.gift&&rec.frase&&rec.frase.length===2);assert(g.st.cash>cash1||xpGain>xp1,"gift given");
assert(calls.some(a=>a[3]==="cold"),"cold turns on later days");assert(emits.some(e=>e[1].pillar==="reflejo"),"reflejo on cold");
assert(calls.filter(a=>a[3]==="cold").length===emits.filter(e=>e[1].pillar==="reflejo").length);
assert(rec.visits===3&&T.state().chats>=4);
/* UI renders: album, card, chat */
T.home();assert(/Tu gente/.test(g.view.innerHTML)&&/🎲 = randomly generated/.test(g.view.innerHTML)&&/⭐/.test(g.view.innerHTML)&&/data-back/.test(g.view.innerHTML));
T.card(c1.seed);assert(/Receta/.test(g.view.innerHTML)&&/Función:/.test(g.view.innerHTML)&&/al azar/.test(g.view.innerHTML)&&g.view.innerHTML.includes(T.recipe(T.genChar(c1.seed)).split(" · ")[1])&&/data-back/.test(g.view.innerHTML));
T.startChat(c1,true,3);assert(/al azar/.test(g.view.innerHTML)&&/random/.test(g.view.innerHTML)&&/data-gk="0"/.test(g.view.innerHTML)&&/data-back/.test(g.view.innerHTML));
/* recorded-line 🔊 only if it exists */
const v0=T.variantOf(T.cur().chat.turns[0],null);assert(!/gnplay/.test(g.view.innerHTML));g.HZvm88={[v0.npc.es]:1};T.startChat(c1,true,3);assert(/gnplay/.test(g.view.innerHTML));
/* surprise + timer */
g.mode="world";const before=Object.keys(T.state().met).length;const nc=g.HZgente123.surprise();assert(nc&&nc.id);assert(Object.keys(T.state().met).length>=before);
g.mode="world";T.setMoved(true);T.setLastSpawn(0);prd=false;T.minute();assert(!T.pending(),"no spawn when HZprd false");
prd=true;g.mode="screen";T.minute();assert(!T.pending(),"never while a screen is open");
g.mode="world";T.setMoved(false);T.minute();assert(!T.pending(),"needs movement");
T.setMoved(true);T.setLastSpawn(Date.now());T.minute();assert(!T.pending(),"min gap");
T.setMoved(true);T.setLastSpawn(0);toasts.length=0;T.minute();assert(T.pending()&&/Alguien te saluda/.test(toasts[0])&&/Toca/.test(toasts[0]));
assert(g.HZgente123.openPending()&&T.cur()&&!T.pending());
console.log("p122_gente ok:",nTurns,"variants,",seen.names.size,"distinct names,",seen.jobs.size,"jobs,",seen.shiny,"shiny");
