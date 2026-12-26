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
G.HZmi124=JSON.parse(fs.readFileSync(path.join(root,"data/mi_espanol.json"),"utf8"));   /* La Campaña data, as the page embeds it */
new Function(fs.readFileSync(process.env.BOSS_JS||path.join(__dirname,"p122_boss.js"),"utf8"))();
const T=G.HZp122_boss_test;let fails=0;const ok=(c,msg)=>{if(!c){fails++;console.log("FAIL",msg)}};

console.log("SCN scenes (approx):",Object.keys(SCN).length,"VMAP:",Object.keys(VMAP).length);
console.table(T.counts());
for(let r=1;r<=7;r++){const ts=T.build(r);ok(ts.length>=6&&ts.length<=8,"rank "+r+" has 6-8 turns, got "+ts.length);
  ts.forEach(t=>{ok(VMAP[t.say],"npc voiced "+t.say);ok(t.opts.filter(o=>o.ok).length===1,"one right option "+t.id);
    ok(t.opts.length===(r<=3&&!t.hard?3:4)||t.opts.length>=2,"option count "+t.id);
    t.opts.forEach(o=>ok(o.act?!r||!T.BOSS[r].audio:(VMAP[o.say]||t.tree),"option voiced/allowed "+(o.say||o.act)));   /* tree replies are phrasebook lines with no clip: text options */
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
T.build(1).forEach(t=>{ok(!/^e\.(kiosco|plaza)/.test(t.src),"airport boss off-scene "+t.id);t.opts.forEach(o=>ok(!o.say||(o.say.split(/\s+/).length<=Math.max(8,(t.right.say||"").split(/\s+/).length+2)||o.ok)&&!/por un lado|;/i.test(o.say),"rank-1 distractor level: "+o.say))});
G.HZparche122={RK:[[0,0,0],[0,0,50],[0,0,200],[0,0,300],[0,0,450],[0,0,600],[0,0,750],[0,0,900]],state:()=>({rank:0,fp:12,bossReady:[],bossWon:{}})};
ok(T.lockH(1)==="🔒 Faltan 38 FP"&&T.lockH(3)==="🔒 Faltan 288 FP","lock shows FP needed: "+T.lockH(1));
ev.length=0;const sp=T.spar([1]);ok(sp.practice&&sp.n===4,"practice is 4 turns");ok(!ev.some(e=>e[0]==="p122boss"),"practice never emits p122boss");ok(!G.st.p122.bossx.won[1],"practice never saves a win");

/* ===== p2 2.2: missed lines first, no length tell. 2.3: Campaña family trees in the rank 3-7 pools ===== */
const norm=x=>String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zñ]+/g," ").trim().split(" ").filter(Boolean);
/* the real fx120 key rewrite, and a card store that behaves like HZfsrs120 (Rnow = retrievability of the card under keyOf(id)) */
const fx=fs.readFileSync(path.join(__dirname,"fx120_rt.js"),"utf8"),kk=fx.match(/const keyOf=([\s\S]*?:null\});/);ok(!!kk,"found fx120 keyOf");
const keyOf=new Function("return "+kk[1])();let NOW=Date.UTC(2026,11,10),cards={};const DAYMS=864e5,Rof=(t,S)=>Math.pow(1+19/81*Math.max(0,t)/S,-.5);
const stubFS=()=>{G.HZfsrs120={Rnow:k=>{const c=cards[k];return c?Rof((NOW-c.t)/DAYMS,c.S):null}};
  G.HZbr90={ans:(id,L,okA)=>{ans.push([id,L,okA]);const k=keyOf(id);if(k)cards[k]={S:okA?3.7145:.4872,t:NOW}}}};
const reset2=()=>{cards={};G.st.p122={};T.reset();stubFS()};
/* C. length tell: the right reply is never the only long option (3+ words longer than every other option) */
const wc=x=>String(x||"").trim().split(/\s+/).filter(Boolean).length;
const tellM=(t,m)=>{if(!t.right||!t.right.say)return false;const o=Math.max(0,...t.opts.filter(x=>x!==t.right).map(x=>wc(x.say||x.act)));return m==="uniq"?wc(t.right.say)>o:wc(t.right.say)>=o+m};
const tellOf=t=>tellM(t,3);
{const RUNSM=300;for(const m of ["uniq",2,3]){let tells=0,turns=0;for(let k=0;k<RUNSM;k++)for(let r=1;r<=3;r++){const d=T.dressMain(r).filter(t=>!t.tree);turns+=d.length;tells+=d.filter(t=>tellM(t,m)).length}
  console.log("length tell (old scene pool, ranks 1-3), margin",m==="uniq"?"any (unique longest)":m+"+ words","| main turns/run",+(turns/RUNSM).toFixed(1),"| tells/run",+(tells/RUNSM).toFixed(2))}}
if(!T.ord2){console.log("(baseline module: stopping after the length measure)");process.exit(0)}
let poolTells=0,poolTurns=0,worstFight=0,fightTells=0,fights=0;const RUNS=200;
for(let k=0;k<RUNS;k++)for(let r=1;r<=3;r++){const d=T.dressMain(r);poolTurns+=d.length;poolTells+=d.filter(tellOf).length;const b=T.build(r).filter(tellOf).length;worstFight=Math.max(worstFight,b);fightTells+=b;fights++}
console.log("length tell, ranks 1-3: main turns/run",+(poolTurns/RUNS).toFixed(1),"tells/run",+(poolTells/RUNS).toFixed(2),"| per built fight avg",+(fightTells/fights).toFixed(2),"worst",worstFight);
ok(poolTells/RUNS<=1,"main-pool length tells per run (ranks 1-3) <= 1, got "+(poolTells/RUNS).toFixed(2));ok(worstFight<=1,"no built fight has more than 1 length tell, worst "+worstFight);
/* A. the key HZbr90.ans gets survives fx120's keyOf unchanged, for every turn id of every rank */
for(let r=1;r<=7;r++)T.pool(r).main.concat(T.pool(r).fill).forEach(t=>{const id=T.bkey(r,t);ok(id.length<=120&&keyOf(id)===id,"keyOf keeps "+id)});
/* B. a turn answered wrong comes back in the rebuilt boss (rank 1 and rank 3), with the miss mark and with Rnow alone */
/* rank 1 (the airport) has exactly one fight's worth of voiced arrival lines, so every rank-1 fight holds all of them and a missed line
   comes back by construction; ranks 2 and 3 have more lines than one fight, and there the miss must be what brings the line back */
for(const [rk,N] of [[1,6],[2,6],[3,7]]){const P=T.pool(rk);
  if(rk===1){ok(P.main.length>=N,"rank 1 main pool ("+P.main.length+") fills one fight ("+N+")");if(P.main.length===N)console.log("rank 1: main pool = one fight ("+N+"), the miss check below is trivial there; ranks 2 and 3 carry it")}
  else ok(P.main.length>N,"rank "+rk+" main pool ("+P.main.length+") is larger than one fight ("+N+"), so the check is not trivial");
  for(const mode of ["miss+Rnow","Rnow only"]){let miss=0,tot=0;
    for(let k=0;k<40;k++){reset2();const r0=T.sim(rk,[0,1,1,1,1,1,1,1]);const bad=r0.ids[0];
      ok(cards[keyOf("sr:"+rk+":"+bad)]&&G.HZfsrs120.Rnow("sr:"+rk+":"+bad)!=null,"Rnow finds the card after one boss answer ("+bad+")");
      if(mode==="Rnow only")G.st.p122.bossx.miss={};NOW+=DAYMS*(mode==="Rnow only"?1:0);   /* same-day retry vs next day */
      for(let j=0;j<5;j++){tot++;if(!T.build(rk).some(t=>t.id===bad))miss++}}
    ok(miss===0,"rank "+rk+" ("+mode+"): the missed line came back in "+(tot-miss)+" of "+tot+" rebuilt bosses")}}
reset2();{const ids=T.sim(1,[0,1,1,1,1,1]).ids;const bad=ids[0];G.HZfsrs120=undefined;let n=0;for(let k=0;k<30;k++)if(T.build(1).some(t=>t.id===bad))n++;ok(n===30,"without HZfsrs120 the miss mark alone brings the line back ("+n+"/30)")}
reset2();{const a=T.sim(1,[0,1,1,1,1,1]).ids[0],b0=G.st.p122.bossx.miss["sr:1:"+a];ok(b0===1,"miss mark written");T.sim(1,[1]);   /* all right next time */ }
/* D. ranks 3-7 pools include tree turns; ranks 1-2 do not; register, names and brackets are clean */
for(let r=1;r<=7;r++){const P=T.pool(r),tr=P.main.filter(t=>t.tree);ok(r<3?tr.length===0:tr.length>=4,"rank "+r+" tree turns in pool: "+tr.length);
  tr.forEach(t=>{ok(VMAP[t.say],"tree npc line voiced "+t.id);ok(t.opts.filter(o=>o.ok).length===1&&!/[\[(]/.test((t.opts.find(o=>o.ok)||{}).say),"tree turn right reply "+t.id)})}
for(let r=3;r<=7;r++)for(let k=0;k<20;k++)T.build(r).filter(t=>t.tree).forEach(t=>{ok(t.opts.length>=3&&t.opts.filter(o=>o.ok).length===1,"tree turn options "+t.id);
  const all=[t.say,t.en,...t.opts.map(o=>o.say+" "+o.en)].join(" | ");ok(!/se[ñn]ora\s+Rina|Ms\. Rina/.test(all),"no señora Rina in "+t.id);
  if(/^(rina|baye|tachi)$/.test(t.wk))t.opts.forEach(o=>ok(!/(^|[^a-záéíóúüñ])(tú|contigo|vos|tutéame)(?![a-záéíóúüñ])/i.test(o.say),"usted speaker "+t.wk+" gets no tú option: "+o.say));
  if(/^(cousins|tari|fredo|emily)$/.test(t.wk))t.opts.forEach(o=>ok(!/(^|[^a-záéíóúüñ])(usted|señora|señorita|señor|doña|don)(?![a-záéíóúüñ])/i.test(o.say),"tú speaker "+t.wk+" gets no usted option: "+o.say));
  if(T.BOSS[r].audio)ok(t.txt,"tree turn in the audio boss shows text options")});
/* E. share of main-turn words the matching Campaña day has met (phrases taught up to the day + heard tree lines of trees up to the day) */
const MI=G.HZmi124,known=D=>{const w=new Set();MI.phrases.filter(p=>p.day<=D).forEach(p=>norm(p.es).forEach(x=>w.add(x)));MI.trees.filter(t=>t.day<=D).forEach(t=>{t.questions.forEach(q=>{norm(q.es).forEach(x=>w.add(x));q.answers.forEach(a=>norm(a.es).forEach(x=>w.add(x)))})});return w};
const MD=T.MATCH_DAY;
const cover=(r,D,runs)=>{const K=known(D);let a=0,b=0;for(let k=0;k<runs;k++)T.build(r).forEach(t=>{[t.say,t.right.say||""].forEach(x=>norm(x).forEach(w=>{b++;if(K.has(w))a++}))});return a/b};
if(MD){const tab={};for(let r=1;r<=7;r++){tab[r]={day:MD[r],share:+cover(r,MD[r],60).toFixed(3),day30:+cover(r,30,60).toFixed(3)}}console.table(tab);
  for(let r=3;r<=7;r++)ok(tab[r].share>=.8,"rank "+r+" boss: "+(100*tab[r].share).toFixed(0)+"% of main-turn words met by Campaña day "+MD[r]+" (need 80%)")}
/* F. Baye is never placed: no in-person scene or encounter line of his joins any boss, and the bosses that name him are on a video call;
   the end card shows no XP */
{const by=/(^|[^a-záéíóúüñ])baye(?![a-záéíóúüñ])/i;for(let r=1;r<=7;r++){const P=T.pool(r);P.main.concat(P.fill).forEach(t=>ok(!(by.test(t.who||"")&&!t.tree),"rank "+r+": Baye scene line in a boss "+t.id));
  const B=T.BOSS[r],txt=[B.es,B.en,B.fun,B.funEn].join(" ");if(/Baye/.test(txt))ok(/videollamada/.test(B.es+" "+B.fun)&&/video call/.test(B.en+" "+B.funEn)&&!/terraza|porch|terrace/i.test(txt),"rank "+r+" boss with Baye is a video call: "+B.es+" / "+B.fun)}
 const MUTED=["Amor, el domingo vamos a la Qurbono con mis papás. ¿Vienes?","¿Qué quieres comer? Aquí hay de todo.","Este año tu Pascua y la de mis papás caen en fechas distintas.",
  "¿Quieres una cerveza bien fría?","Cuando yo era joven, Cartagena era muy diferente.","Cuando quieras te llevo a pescar a Bocachica, ¿te provoca?",
  "Bienvenido. Siéntate, que el dominó no se juega solo.","¡Al-Masih qam! Así decimos en el Líbano. ¿Cómo lo dicen ustedes?"];
 ok(MUTED.every(t=>T.MUTE.indexOf(t)>=0),"every in-person or wrong-voice clip is on the mute list");
 MUTED.forEach(t=>ok(!VMAP[t],"in-person or wrong-voice clip muted until re-recorded: "+t));
 for(let r=1;r<=7;r++){const P=T.pool(r);P.main.concat(P.fill).forEach(t=>ok(MUTED.indexOf(t.say)<0,"rank "+r+": a muted line joins a boss: "+t.say))}
 /* nor as the reply shown after a miss (t.next), and Fredo's in-person «dominó con mi papá» invite joins no boss either */
 {const bayeSay=new Set();Object.values(SCN).forEach(S=>S.rounds.forEach(x=>{if(by.test(x.who||""))bayeSay.add(x.say)}));
  const FR="Ey, ¿después jugamos dominó con mi papá?";ok(bayeSay.size>0&&Object.values(SCN).some(S=>S.rounds.some(x=>x.say===FR)),"the stub SCN still has Baye rounds and Fredo's dominó line, so the next checks are not trivial");
  for(let r=1;r<=7;r++){const P=T.pool(r);P.main.concat(P.fill).forEach(t=>{ok(t.say!==FR&&t.next!==FR,"rank "+r+": Fredo's dominó-with-dad line in a boss "+t.id);
    ok(!t.next||!bayeSay.has(t.next),"rank "+r+": a Baye scene line as the reply after a miss "+t.id+" «"+t.next+"»")})}}
 ok(!!VMAP["Este año tu Pascua y la de mi familia caen en fechas distintas."]&&!!VMAP["Prueba el quibbe, que es receta de mi abuela libanesa."],"the re-recorded Pascua line and the quibbe line keep their clips");
 ok(/En la videollamada, Baye tira la ficha/.test(T.BOSS[5].fun)&&!/Por la videollamada/.test(T.BOSS[5].fun),"boss 5: «En la videollamada»");
 {const bsrc=fs.readFileSync(process.env.BOSS_JS||path.join(__dirname,"p122_boss.js"),"utf8");ok(/", por teléfono,"/.test(bsrc)&&!/", al teléfono,"/.test(bsrc),"a Baye line on the phone reads «Baye, por teléfono, dijo:»")}
 ok(!!VMAP["Amor, el domingo vamos a la Qurbono con mi mamá. ¿Vienes?"]&&!!VMAP["¡Salud! ¿Quieres decir algo?"],"the re-recorded Qurbono line and the video-call toast keep their clips");
 const src=fs.readFileSync(process.env.BOSS_JS||path.join(__dirname,"p122_boss.js"),"utf8");ok(!/\bXP\b/.test(src.replace(/\/\*[\s\S]*?\*\//g,"").replace(/gainXP|\.xp\b|xp:|b\.xp|f\.xp/g,"")),"no visible XP text in the boss module")}
console.log(fails?fails+" FAILED":"all checks passed","xp",xp);process.exitCode=fails?1:0;
if(process.argv[2]==="dump")for(let r=1;r<=7;r++){const p=T.pool(r);console.log("== rank",r,T.BOSS[r].es);p.main.forEach(t=>console.log("  ",t.id,"|",t.say,"=>",t.opts.filter(o=>o.ok).map(o=>o.say||o.act).join(" / ")))}
if(process.argv[2]==="turn"){const t=T.build(+process.argv[3]||5);console.log(JSON.stringify(t.slice(0,3),null,1))}
