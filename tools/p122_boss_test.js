/* node tools/p122_boss_test.js : loads tools/p122_boss.js with stubbed globals and REAL content pulled from cur/emp.html
   (VMAP keys, D108 encounters, HZREN, SCN rounds approximated by regex), then checks pools, voicing, reporting and a fight. */
/* s130 Deck: every back control (data-back) has an aria-label with Back or Close, so the Deck B button finds it; the shared pad layer is present */
{const src130=require("fs").readFileSync(require("path").join(__dirname,"p122_boss.js"),"utf8"),bs130=src130.match(/<button[^>]*\bdata-back\b[^>]*>/g)||[];
 require("assert")(bs130.length>0,"back buttons found");bs130.forEach(b=>require("assert")(/aria-label=[\s\S]*?\b(Back|Close)\b/.test(b),"back button without a Back/Close aria-label: "+b));
 require("assert")(/window\.HZp130pad=1/.test(src130)&&/data-pad[xy]|data-padlb|data-nopadx/.test(src130),"Deck pad layer and a pad shortcut present");}
const fs=require("fs"),path=require("path");const root=path.join(__dirname,"..");
const s=fs.readFileSync(path.join(root,"cur/emp.html"),"utf8");
function objAt(i){let d=0,k=i;for(;k<s.length;k++){const c=s[k];if(c==='"'){k++;while(s[k]!=='"'){if(s[k]==="\\")k++;k++}continue}if(c==="{")d++;else if(c==="}"){d--;if(!d)break}}return JSON.parse(s.slice(i,k+1))}
const VMAP=objAt(s.indexOf("VMAP={")+5);
const D108=objAt(s.indexOf("const D108=")+11);
const HZREN=objAt(s.indexOf("window.HZREN=")+13);
/* SCN approximation: R("who","say","en","ok",...) and {who:"",say:"",en:"",ok:""} keyed by the nearest preceding scene key */
const Q='"((?:[^"\\\\]|\\\\.)*)"',J=x=>JSON.parse('"'+x+'"');
const keyRe=/(?:SCN\.([a-z][a-z0-9_]*)\s*=|\n\s*([a-z][a-z0-9_]*):(?:mk|pr)\(|\n\s*([a-z][a-z0-9_]*):\{|\n\s*([a-z][a-z0-9_]*):\[)/g;
const keys=[];let m;while((m=keyRe.exec(s)))keys.push([m.index,m[1]||m[2]||m[3]||m[4]]);
const keyAt=i=>{let lo=0,hi=keys.length-1,r="?";while(lo<=hi){const mid=(lo+hi)>>1;if(keys[mid][0]<i){r=keys[mid][1];lo=mid+1}else hi=mid-1}return r};
const SCN={};const addR=(i,who,say,en,ok)=>{const k=keyAt(i);(SCN[k]=SCN[k]||{rounds:[]}).rounds.push({who,say,en,ok})};
for(const re of [new RegExp("\\bR\\("+Q+","+Q+","+Q+","+Q,"g"),new RegExp("\\{\\s*who:"+Q+",\\s*say:"+Q+",\\s*en:"+Q+",\\s*ok:"+Q,"g")]){while((m=re.exec(s)))addR(m.index,...m.slice(1,5).map(J))}

/* stubs */
const ev=[],ans=[];let xp=0,care=0;
const G=globalThis;Object.assign(G,{window:G,HZvm88:VMAP,HZREN,SCN,st:{},save(){},today:()=>"2026-12-10",esc:t=>String(t),toast(){},confetti(){},gainXP:n=>xp+=n,
  sfx:{ok(){},tap(){},rank(){}},openScreen:fn=>fn(),toWorld(){},view:{innerHTML:"",querySelector:()=>null,querySelectorAll:()=>[]},
  document:{getElementById:()=>null,createElement:()=>({}),head:{appendChild(){}},addEventListener(){}},
  HZd108:()=>D108,HZs108:()=>({done:{kiosco:"2026-12-01"}}),HZplaySeq:()=>true,
  HZbr90:{ans:(...a)=>ans.push(a)},HZbus:{emit:(e,p)=>ev.push([e,p])},HZprd:()=>true,openCare:()=>(care++,{t:"x",rare:false})});
new Function(fs.readFileSync(path.join(__dirname,"p122_boss.js"),"utf8"))();
const T=G.HZp122_boss_test;let fails=0;const ok=(c,msg)=>{if(!c){fails++;console.log("FAIL",msg)}};

console.log("SCN scenes (approx):",Object.keys(SCN).length,"VMAP:",Object.keys(VMAP).length);
console.table(T.counts());
for(let r=1;r<=7;r++){const ts=T.build(r);ok(ts.length>=6&&ts.length<=8,"rank "+r+" has 6-8 turns, got "+ts.length);
  ts.forEach(t=>{ok(VMAP[t.say],"npc voiced "+t.say);ok(t.opts.filter(o=>o.ok).length===1,"one right option "+t.id);
    ok(t.opts.length===(r<=3&&!t.hard?3:4)||t.opts.length>=2,"option count "+t.id);
    t.opts.forEach(o=>ok(o.act?!r||!T.BOSS[r].audio:VMAP[o.say],"option voiced/allowed "+(o.say||o.act)));
    if(T.BOSS[r].audio)ok(t.opts.every(o=>o.say),"audio boss has no gestures");
    if(t.right.say)ok(!t.opts.some(o=>o.ok&&o.act),"no correct gesture when a spoken right line exists")});
  if(r===3)console.log("rank 3 sample:",ts.map(t=>t.id+" :: "+t.say).join("\n  "))}
G.HZparche122=undefined;ok(T.status(1)==="ready"&&T.status(2)==="locked","fallback bossReady [1]");
ans.length=0;ev.length=0;
G.st.cash=0;let res=T.sim(4,[1,1,1,1,1,1,1,1],true);ok(res.won,"all right wins");ok(care===0&&G.st.cash===25&&res.care&&res.care.coins===25,"sin red total win pays coins only, never a care package");
ok(ans.length===res.n&&ans.every(a=>a[0].startsWith("sr:4:")&&a[1]===3&&a[3]==="audio"),"HZbr90.ans per turn with sr:4:, L3, audio");
ok(ev.filter(e=>e[0]==="p122"&&e[1].pillar==="oido").length===res.n,"oido evidence each turn");
ok(ev.some(e=>e[0]==="p122boss"&&e[1].rank===4&&e[1].won===true),"p122boss emitted");
console.log("calle events:",ev.filter(e=>e[0]==="p122"&&e[1].pillar==="calle").length,"of",res.n);
res=T.sim(2,[0,1]);ok(!res.won,"half right loses");ok(G.st.p122.bossx.tries[2]===1,"tries saved");ok(!G.st.p122.bossx.won[2]&&!(G.st.p122.boss||{}).tries,"loss not saved as win");
ok(T.need(6)===5&&T.need(7)===5&&T.need(8)===6,"70% thresholds");
G.HZparche122={state:()=>({rank:2,fp:250,bossReady:[1,2,3],bossWon:{1:"2026-12-01"}})};ok(T.status(1)==="won"&&T.status(3)==="ready"&&T.status(5)==="locked","core state");
/* s126: rank 1 uses arrival scenes only and short distractors; locks show FP needed; practice never counts */
T.build(1).forEach(t=>{ok(!/^e\.(kiosco|plaza)/.test(t.src),"airport boss off-scene "+t.id);t.opts.forEach(o=>ok(!o.say||(o.say.split(/\s+/).length<=8||o.ok)&&!/por un lado|;/i.test(o.say),"rank-1 distractor level: "+o.say))});
G.HZparche122={RK:[[0,0,0],[0,0,50],[0,0,200],[0,0,300],[0,0,450],[0,0,600],[0,0,750],[0,0,900]],state:()=>({rank:0,fp:12,bossReady:[],bossWon:{}})};
ok(T.lockH(1)==="🔒 Faltan 38 FP"&&T.lockH(3)==="🔒 Faltan 288 FP","lock shows FP needed: "+T.lockH(1));
ev.length=0;const sp=T.spar([1]);ok(sp.practice&&sp.n===4,"practice is 4 turns");ok(!ev.some(e=>e[0]==="p122boss"),"practice never emits p122boss");ok(!G.st.p122.bossx.won[1],"practice never saves a win");
console.log(fails?fails+" FAILED":"all checks passed","xp",xp);process.exitCode=fails?1:0;
if(process.argv[2]==="dump")for(let r=1;r<=7;r++){const p=T.pool(r);console.log("== rank",r,T.BOSS[r].es);p.main.forEach(t=>console.log("  ",t.id,"|",t.say,"=>",t.opts.filter(o=>o.ok).map(o=>o.say||o.act).join(" / ")))}
if(process.argv[2]==="turn"){const t=T.build(+process.argv[3]||5);console.log(JSON.stringify(t.slice(0,3),null,1))}
