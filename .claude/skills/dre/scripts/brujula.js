#!/usr/bin/env node
/* Brújula fluency equation (see ../references/fluency-model.md).
   Usage:
     node brujula.js [learning-record.md]   read the "## Answer log" table and print Dre's readout
     node brujula.js --sim                  run the balance checks
   Keep the constants in step with the game's tools/br90.js. */
const B0={1:-1.0,2:0.2,3:1.4,4:2.6,5:3.8},ILR={0:"0",1:"0+",2:"1",3:"1+",4:"2",5:"2+"};
const sg=x=>1/(1+Math.exp(-x));
const W={cold:1,audio:1.1,prod:1.2,recent:0.5,help:0.35,luck:0,earned:1,assisted:0.35,context:0.6};
function fresh(){return{th:-1.5,n:0,it:{},log:[]}}
/* day: the session (S1, S2...). Mirrors the game (fx93): log rows carry the day and whether the answer was cold
   (weight 1 or more); promotion needs answers from 2 days and 8 cold ones. The game also turns a cold or audio answer
   into recent when the item was first met under 20 minutes ago; Dre marks recent himself in the Answer log. */
function answer(M,id,L,ok,kind="cold",opts=3,day="S1"){
  const w=W[kind]!=null?W[kind]:1,g=kind==="prod"?0.05:1/Math.max(2,opts);
  const x=M.it[id]||(M.it[id]={b:B0[L]||B0[1],n:0,L});
  const p=sg(M.th-x.b),po=g+(1-g)*p,e=(ok?1:0)-po;
  const Kt=0.4+1.2/(1+0.05*M.n),Kb=0.6/(1+0.1*x.n);
  const cap=M.n<20?0.6:0.15,d=Math.max(-cap,Math.min(cap,w*Kt*e));M.th=Math.max(-3,Math.min(6,M.th+d));x.b-=w*Kb*e;x.n++;x.ok=ok;
  if(w>=0.5){M.n++;M.log.push({L,ok:ok?1:0,d:day,c:w>=1?1:0})}if(M.log.length>40)M.log.shift();
}
const acc=(M,k)=>{const r=M.log.slice(-k);return r.length?r.reduce((a,b)=>a+b.ok,0)/r.length:0};
const handles=(M,L)=>M.th>=B0[L]+0.85;
const ilr=M=>{let l=0;for(let L=1;L<=5;L++)if(handles(M,L))l=L;return l};
function fi(M,cov,ret){const A=Math.max(0,Math.min(1,(M.th+1.5)/(B0[5]+0.85+1.5)));return Math.round(100*(0.6*A+0.25*cov+0.15*ret))}
function readyNext(M,L){const nL=M.log.filter(r=>r.L>=L).length;return L<5&&nL>=15&&acc(M,20)>=0.8&&M.th>=B0[L+1]&&new Set(M.log.map(r=>r.d)).size>=2&&M.log.filter(r=>r.c).length>=8}
const struggling=M=>M.log.length>=8&&acc(M,8)<0.55;
module.exports={B0,ILR,W,fresh,answer,acc,handles,ilr,fi,readyNext,struggling};
/* Niveles 1-10 with sublevels A-G (fluency-model.md). Dre's record has no ladder steps, so "Entiendes" uses
   distinct items right unassisted (6 / 12) as a stand-in. rows: {s,id,L,ok,kind} in log order. */
function nivel(M,rows,floorL=1){
  /* s93: Fluyes also needs 8+ cold answers over 2+ days, as in the game */
  const flc=M.log.filter(r=>r.c).length>=8&&new Set(M.log.map(r=>r.d)).size>=2;
  const crit=n=>{const L=Math.ceil(n/2),hi=n%2===0,R=rows.filter(r=>r.L===L&&W[r.kind]!==0);
    const ew=f=>{let n2=0,a=0;R.filter(f).forEach(r=>{n2++;a+=((r.ok?1:0)-a)*Math.max(1/n2,.1)});return{n:n2,a}};
    const isL=r=>r.kind==="audio",isP=r=>r.kind==="prod",cold=r=>!isL(r)&&!isP(r)&&r.kind!=="assisted"&&r.kind!=="help";
    const rec=ew(cold),lis=ew(isL),use=ew(isP),ids=new Set(R.map(r=>r.id)),right=new Set(R.filter(r=>r.ok&&cold(r)).map(r=>r.id));
    const first={};rows.forEach(r=>{if(!(r.id in first))first[r.id]=r.s});const kept=new Set(R.filter(r=>r.ok&&cold(r)&&r.s!==first[r.id]).map(r=>r.id));
    return[ids.size>=(hi?40:15),rec.n>=(hi?20:10)&&rec.a>=.8,right.size>=(hi?12:6),lis.n>=(hi?12:6)&&lis.a>=.75,kept.size>=(hi?15:6),use.n>=(hi?10:5)&&use.a>=.7,flc&&M.th>=B0[L]+(hi?.85:.25)]};
  let n=Math.max(1,2*floorL-1);while(n<=10&&crit(n).every(Boolean))n++;if(n>10)return{n:10,sub:7,label:"Nivel 10★"};
  const met=crit(n).filter(Boolean).length;return{n,sub:Math.min(6,met),label:"Nivel "+n+"ABCDEFG"[Math.min(6,met)],crit:crit(n)}}
module.exports.nivel=nivel;

if(require.main===module){
  const a=process.argv[2];
  if(a==="--sim"){
    let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const run=(trueTh,n,kind,L0=1,per=20)=>{const M=fresh();let L=L0,offer=-1;for(let i=0;i<n;i++){const b=B0[L]+(rnd()-.5);const p=1/3+(2/3)*sg(trueTh-b);answer(M,"i"+(i%60)+"_"+L,L,rnd()<p,kind,3,"S"+(1+Math.floor(i/per)));if(offer<0&&readyNext(M,L))offer=i+1}return{M,offer}};
    const g=run(-9,300,"cold");console.log("1 guesser: offer at",g.offer,"(want -1) θ",g.M.th.toFixed(2),g.offer<0?"PASS":"FAIL");
    const t=run(B0[2]+1.0,120,"cold");console.log("2 ILR1 learner at L1: offer at",t.offer,"(want ≤40)",t.offer>0&&t.offer<=40?"PASS":"FAIL");
    const h=run(B0[2]+1.0,120,"help");console.log("3 all help: θ",h.M.th.toFixed(2),"(want > start -1.5)",h.M.th>-1.5?"PASS":"FAIL");
    const M=fresh();for(let i=0;i<40;i++)answer(M,"a"+i,2,true);const th0=M.th;for(let i=0;i<10;i++)answer(M,"m"+i,2,false);
    console.log("4 slump: struggling",struggling(M),"drop",(th0-M.th).toFixed(2),"(want <1.6)",struggling(M)&&th0-M.th<1.6?"PASS":"FAIL");
    const one=run(B0[2]+1.0,200,"cold",1,1e9);console.log("5 one long first day: offer at",one.offer,"(want -1)",one.offer<0?"PASS":"FAIL");
    const rc=run(B0[2]+1.0,120,"recent");console.log("6 only just-shown answers: offer at",rc.offer,"(want -1)",rc.offer<0?"PASS":"FAIL");
    return;
  }
  const fs=require("fs"),f=a||require("path").join(__dirname,"..","learning-record.md");
  const s=fs.readFileSync(f,"utf8"),i=s.indexOf("## Answer log");if(i<0){console.log("no Answer log table");return}
  const M=fresh();let rows=0;const R=[];
  s.slice(i).split("\n").slice(1).forEach(l=>{if(/^##/.test(l))return;const c=l.split("|").map(x=>x.trim());if(c.length<7||!/^S\d/.test(c[1]))return;
    const L=+c[3]||1,ok=/^(y|yes|right|1|✓)/i.test(c[4]);answer(M,c[2],L,ok,c[5]||"cold",+c[6]||3,c[1]);R.push({s:c[1],id:c[2],L,ok,kind:c[5]||"cold"});rows++});
  const FL=1; /* proven level: Dre has never been promoted. The game caps its ILR chip the same way (s93). */
  const L=Math.max(1,ilr(M));
  console.log(`${nivel(M,R).label} · answers ${rows} · θ ${M.th.toFixed(2)} · ILR estimate ${ILR[Math.min(ilr(M),FL)]} (θ alone: ${ILR[ilr(M)]}) · acc20 ${(acc(M,20)*100|0)}% · ready for next: ${readyNext(M,L)} · FI (no coverage/memory terms) ${fi(M,0,0)}`);
}
