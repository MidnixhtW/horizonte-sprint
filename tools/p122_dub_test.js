/* node tools/p122_dub_test.js : logic test for p122_dub.js with stubbed globals (no browser) */
/* s130 Deck: every back control (data-back) has an aria-label with Back or Close, so the Deck B button finds it; the shared pad layer is present */
{const src130=require("fs").readFileSync(require("path").join(__dirname,"p122_dub.js"),"utf8"),bs130=src130.match(/<button[^>]*\bdata-back\b[^>]*>/g)||[];
 require("assert")(bs130.length>0,"back buttons found");bs130.forEach(b=>require("assert")(/aria-label=[\s\S]*?\b(Back|Close)\b/.test(b),"back button without a Back/Close aria-label: "+b));
 require("assert")(/window\.HZp130pad=1/.test(src130)&&/data-pad[xy]|data-padlb|data-nopadx/.test(src130),"Deck pad layer and a pad shortcut present");}
const fs=require("fs"),assert=require("assert");
const D=JSON.parse(fs.readFileSync(__dirname+"/e108.json","utf8"));
const g=global;let day="2026-12-10";const calls=[],emits=[],grades=[],played=[];
const el=()=>({onclick:null,focus(){},click(){this.onclick&&this.onclick()},disabled:false,dataset:{}});
g.window=g;g.st={};g.save=()=>{};g.today=()=>day;g.esc=t=>String(t);g.toast=()=>{};g.confetti=()=>{};g.gainXP=()=>{};
g.sfx={ok(){},tap(){},rank(){}};g.mode="screen";g.view={innerHTML:"",querySelectorAll:()=>[],querySelector:()=>null};
g.openScreen=fn=>fn();g.toWorld=()=>{};g.document={getElementById:()=>null,createElement:()=>({}),head:{appendChild(){}},addEventListener(){}};
g.VMAP={};for(const k in D.enc)D.enc[k].beats.forEach(b=>{if(b.say)VMAP[b.say]=1;(b.ch||[]).forEach(c=>{if(c.say)VMAP[c.say]=1})});
g.HZd108=()=>D;const S={done:{kiosco:"2026-12-01",bazurto:"2026-12-02"}};g.HZs108=()=>S;g.HZch108=c=>c.say||c.act;
g.HZplaySeq=l=>played.push(l);g.HZbr90={ans:(...a)=>calls.push(a)};g.HZfsrs120={grade:(k,v)=>grades.push([k,v])};
const LS={};g.HZbus={on:(e,f)=>(LS[e]=LS[e]||[]).push(f),emit:(e,p)=>{emits.push([e,p]);(LS[e]||[]).forEach(f=>f(p))}};
g.setTimeout=f=>f();
new Function(fs.readFileSync(__dirname+"/p122_dub.js","utf8"))();
const T=g.HZp122_dub_test,mod=g.HZparcheMods.find(m=>m.id==="dub");
assert(mod&&mod.rank===1&&mod.available());
const L=T.lines();assert.strictEqual(L.length,5,"kiosco 2 + bazurto 3");assert(L.every(x=>VMAP[x.npc]&&VMAP[x.line]));
assert.strictEqual(T.memList().length,0);assert.strictEqual(mod.badge(),"");
/* script reel: 5 takes, right pick, rate ✅ */
T.start("script");let r=T.reel();assert.strictEqual(r.q.length,5);
for(let t=0;t<5;t++){const x=r.q[t];T.pick(x.ch.indexOf(x.c));assert.strictEqual(r.phase,"line");T.dub();T.rate(t===4?0:2);if(t===4){assert.strictEqual(r.phase,"miss");T.next()}}
assert.strictEqual(r.res.filter(o=>o.v===2).length,4);
assert(calls.every(c=>c[0].startsWith("dj:")&&c[1]===1&&c[3]==="recent"&&c[4]===0));assert.strictEqual(calls[4][2],false);
assert(emits.filter(e=>e[0]==="p122").every(e=>e[1].mod==="dub"&&e[1].pillar==="flujo"&&e[1].said===false&&e[1].dialect==="costeno"&&e[1].chunk)); /* s122 fix 8: script dubs are not memory */
assert.strictEqual(grades.length,0,"script mode never grades FSRS directly");
assert.strictEqual(T.state().reels,1);assert.strictEqual(T.state().perfect,4);
/* wrong pick -> help, still a take */
calls.length=0;T.start("script");r=T.reel();const x0=r.q[0],bad=x0.ch.findIndex(c=>!c.ok);T.pick(bad);assert.strictEqual(r.phase,"fix");T.dub();T.rate(2);assert.strictEqual(calls[0][3],"help");assert.strictEqual(r.t,1);
/* next day: memory mode unlocks */
day="2026-12-11";assert.strictEqual(T.memList().length,5);assert(/5 de memoria/.test(mod.badge()));
calls.length=0;grades.length=0;T.start("mem");r=T.reel();assert.strictEqual(r.mode,"mem");
T.reveal();T.rate(2);T.reveal();T.rate(1);T.reveal();T.rate(0);T.next();
assert.deepStrictEqual(calls.map(c=>[c[2],c[3]]),[[true,"prod"],[true,"help"],[false,"prod"]]);
assert.deepStrictEqual(grades.map(g=>g[1]),[3,2,1]);assert(grades.every(g=>/^pb:[a-z]+:\d+$/.test(g[0])));
assert.strictEqual(T.memList().length,2,"lines done from memory today drop out");
assert(T.note("Dos, por favor. ¿Cuánto es?",0)[0].includes("s final"));
console.log("p122_dub ok:",L.length,"lines");
