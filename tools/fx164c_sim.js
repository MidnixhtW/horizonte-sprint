/* tools/fx164c_sim.js. Usage: node tools/fx164c_sim.js before|after [seeds=20] [ret=.85] [json opts]
   s164 fx164c: 30-day learner simulation, before (fix:false = sim30.js rules) and after (fix:true = fx164c rules).
   Same learner model as sim30.js: every answer right with fixed p (3-option MCQ, guess floor 1/3).
   After-rules (mirror tools/fx164c_rt.js):
   - kind is resolved by Brújula (help / recent: first sight < 20 min OR same item answered < 2 min ago) and FSRS uses it (Hard, never Good)
   - owned only when right from memory on a later calendar day than first sight; per pillar, guess mass 1/(k-1) per later-day miss
     on an unowned item is subtracted (formula scoring), so lucky guesses don't own
   - pillar = max·(1−e^(−own/K))·(.3+.7·gc(acc)), gc = max(0,(acc−1/3)/(2/3)); no best-value ratchet (FP may go down)
   - rank boss: 2 rated tries a day; pillar balance 40% of the share (was 50%)
   - one recall target RET for Repaso, Campaña due, coach73, Director
   - Repaso size n = 6 while due ≤ 8, then 6+ceil((due−8)/2), at most 15, for lessons and for the Campaña Repaso
   - new Salón items per day: 12·f, f = 1 while lesson due ≤ 20, then 1−(due−20)/36, floor 1/6 (opts.campThr: Campaña 16·f by its own due pile; not shipped, see report)
   - Las Tierras lines review the shared FSRS card (one review per answer; no Easy)
   - θ: K floor .08 (was .4); decisions read a smoothed θ (EMA α=.05) */
const DAY=864e5,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sg=x=>1/(1+Math.exp(-x));
let seed=12345;const rnd=()=>{seed^=seed<<13;seed>>>=0;seed^=seed>>>17;seed^=seed<<5;seed>>>=0;return seed/4294967296};
const W=[0.4872,1.4003,3.7145,13.8206,5.1618,1.2298,0.8975,0.031,1.6474,0.1367,1.0461,2.1072,0.0793,0.3246,1.587,0.2272,2.8755];
const FA=19/81,DE=-0.5,Rof=(t,S)=>S>0?Math.pow(1+FA*Math.max(0,t)/S,DE):0;
function review(c,g,now){g=clamp(g|0,1,4);
  if(!c||!c.S)return{D:+clamp(W[4]-(g-3)*W[5],1,10).toFixed(3),S:W[g-1],t:now,n:1,l:g===1?1:0};
  const R=Rof((now-c.t)/DAY,c.S);let D=c.D-W[6]*(g-3);D=clamp(W[7]*W[4]+(1-W[7])*D,1,10);let S;
  if(g===1){S=W[11]*Math.pow(D,-W[12])*(Math.pow(c.S+1,W[13])-1)*Math.exp(W[14]*(1-R));S=clamp(S,.1,c.S)}
  else{const hp=g===2?W[15]:1,eb=g===4?W[16]:1;S=c.S*(1+Math.exp(W[8])*(11-D)*Math.pow(c.S,-W[9])*(Math.exp(W[10]*(1-R))-1)*hp*eb)}
  return{D:+D.toFixed(3),S:+Math.min(36500,S).toFixed(4),t:now,n:(c.n||0)+1,l:(c.l||0)+(g===1?1:0)}}
const RnowC=(c,now)=>c?Rof((now-c.t)/DAY,c.S):null;
const gc=a=>Math.max(0,(a-1/3)/(2/3));
const RK0=[0,50,200,300,450,600,750,900];
function run(p,opts={}){seed=opts.seed||12345;const FX=!!opts.fix,RET=opts.ret||.85,RK=opts.rk||RK0;
  const NEWL=opts.newLessons??12,NEWC=opts.newCamp??16,NEWT=opts.newTierras??5,TIER_ANS=opts.tierAns??15,AUDIO_FR=opts.audioFr??.6;
  const repN=FX?(d=>d<=8?6:Math.min(15,6+Math.ceil((d-8)/2))):(()=>6);
  const newFrac=d=>d<=20?1:Math.max(1/6,1-(d-20)/36),newCap=FX?(d=>Math.round(NEWL*newFrac(d))):(()=>NEWL);
  const st={fs:{},br:{th:-1.5,ths:-1.5,n:0,it:{},log:[],fs:{},la:{}},p122:{pl:{},cd:{n:0,days:{}},best:{},th:{},boss:{},rank:0,sn:{}},co:{sk:0,n:0,it:{}},camp:{seen:{},ok:{},queue:{}},K:{ret:.9,due:.8}};
  const PL=[["oido",250,120],["reflejo",250,150],["flujo",200,50],["ritmo",150,60],["calle",150,80]];PL.forEach(([k])=>st.p122.pl[k]={n:0,ok:0,own:{},h:[],gm:0,tried:{}});
  let now=Date.UTC(2027,0,1,23,0);
  const dayOf=t=>new Date(t-5*3600e3).toISOString().slice(0,10),td=()=>dayOf(now);
  let lessonIds=[],campIds=[],tierIds=[];let nL=0,nC=0,nT=0;
  const pol=id=>(id.charCodeAt(id.length-1)%4)===0, coast=id=>(id.charCodeAt(id.length-1)%5)===0;
  const B0={1:-1,2:.2,3:1.4,4:2.6,5:3.8},BW={cold:1,audio:1.1,prod:1.2,recent:.5,help:.35};
  function brAns(id,L,ok,kind,nopt){const M=st.br;kind=kind||"cold";const f=M.fs[id];if(!f)M.fs[id]=now;
    if((kind==="cold"||kind==="audio")&&(!f||now-f<12e5))kind="recent";
    if(FX&&(kind==="cold"||kind==="audio")&&M.la[id]&&now-M.la[id]<12e4)kind="recent";
    M.la[id]=now;
    const w=BW[kind]??1,g=kind==="prod"?.05:1/Math.max(2,nopt||3);const x=M.it[id]||(M.it[id]={b:B0[L],n:0});const po=g+(1-g)*sg(M.th-x.b),e=(ok?1:0)-po;
    const Kt=(FX?.08:.4)+1.2/(1+.05*M.n),Kb=.6/(1+.1*x.n),cap=M.n<20?.6:.15,d=clamp(w*Kt*e,-cap,cap);M.th=clamp(M.th+d,-3,6);x.b=x.b-w*Kb*e;x.n++;
    if(w>=.5){M.n++;M.log.push(ok?1:0);if(M.log.length>40)M.log.shift()}
    M.ths=M.n<=20?M.th:M.ths+.05*(M.th-M.ths);return kind}
  const keyOf=id=>id.startsWith("m:")?id.slice(2):/^(cp|cpa):/.test(id)?id:(FX&&id.startsWith("t:"))?id:null;
  let gradeLog={1:0,2:0,3:0};
  function ans(id,L,ok,kind,nopt){const rk=brAns(id,L,ok,kind,nopt);const used=FX?rk:(kind||"cold");const k=keyOf(id);let prevT=null;
    if(k){prevT=st.fs[k]?st.fs[k].t:null;const g=!ok?1:(used==="help"||used==="recent")?2:3;gradeLog[g]++;st.fs[k]=review(st.fs[k],g,now)}
    onAns({id,ok,kind:used,nopt:nopt||3,prevT});return used}
  const P=st.p122;
  function note(k,id,ok,owned,later,nopt){const X=P.pl[k];X.n++;if(ok)X.ok++;X.h.push(ok?1:0);if(X.h.length>60)X.h.shift();if(ok&&owned&&id&&!X.own[id])X.own[id]=td();
    if(FX&&!ok&&later&&id&&!X.own[id]&&nopt>1)X.gm+=1/(nopt-1)}
  const age=id=>{const t=st.br.fs[id];return t?now-t:1e12};
  const laterDay=(id,prevT)=>{const t=st.br.fs[id];return (!!t&&dayOf(t)<td())||(prevT!=null&&now-prevT>=DAY)};
  function onAns(e){if(/^(cpa?):/.test(e.id))return;const id=e.id,k=e.kind,ok=e.ok;
    let mem,oidoOwn,later=false;
    if(FX){later=laterDay(id,e.prevT);mem=later&&(k==="cold"||k==="audio"||k==="prod");oidoOwn=ok&&later}
    else{mem=age(id)>12e5&&(k==="cold"||k==="audio"||k==="prod");oidoOwn=ok}
    const n=e.nopt;
    if(k==="audio")note("oido",id,ok,oidoOwn,later,n);if(k==="prod")note("flujo",id,ok,mem,later,0);if(k==="cold"||k==="prod")note("reflejo",id,ok,mem,later,k==="prod"?0:n);
    if(k==="audio"&&coast(id))note("ritmo",id,ok,FX?oidoOwn:ok,later,n);if(pol(id))note("calle",id,ok,mem||(FX?(k==="audio"&&later):k==="audio"),later,n);if(ok&&mem){P.cd.n++;P.cd.days[td()]=1}}
  function onP(e){const id="campana|"+e.chunk,seen=P.sn[id];if(!seen)P.sn[id]=now;const later=!!seen&&now-seen>12e5;
    const prior=!!seen&&dayOf(seen)<td(),help=e.kind==="help"||e.kind==="recent";
    const own=FX?(e.ok&&!help&&prior):(e.ok&&!help&&(e.said?prior:((e.pillar==="oido"&&(!e.kind||e.kind==="audio"))||later)));
    note(e.pillar,id,e.ok,own,FX&&prior&&!help,e.said?0:3);if(own&&(later||e.said)){P.cd.n++;P.cd.days[td()]=1}
    if(e.ok&&e.pillar!=="ritmo"&&coast(e.chunk))note("ritmo",id+"#d",true,FX?own:(later||(e.said&&prior)||e.pillar==="oido"),false,0)}
  const stable7=()=>Object.values(st.fs).filter(c=>c.S>=7).length;
  function pillars(){const o={};PL.forEach(([k,mx,K])=>{const X=P.pl[k];let own=Object.keys(X.own).length;if(FX)own=Math.max(0,own-X.gm);if(k==="reflejo")own+=stable7();
    const acc=(X.h.reduce((a,b)=>a+b,0)+1)/(X.h.length+2),wt=FX?(.3+.7*gc(acc)):(.6+.4*acc),raw=Math.round(mx*(1-Math.exp(-own/K))*wt);
    const v=FX?raw:Math.max(raw,P.best[k]||0);P.best[k]=v;o[k]={v,mx,own:Math.round(own)}});return o}
  const fp=pl=>Math.min(1000,PL.reduce((a,[k])=>a+pl[k].v,0));
  function crit(r,pl,f){const t=RK[r],first=r===1,nd=Object.keys(P.cd.days).length;
    return [f>=t, first||PL.every(([k,mx])=>pl[k].v>=Math.round((FX?(opts.bal||.4):.5)*mx*t/1000)), first?P.cd.n>=5:(P.cd.n>=8&&nd>=2)]}
  function rankTick(){const pl=pillars(),f=fp(pl);let r=P.rank;
    for(let n=r+1;n<RK.length;n++){const c=crit(n,pl,f);if(c[0]&&c[1]&&c[2]&&!P.th[n])P.th[n]=td();
      const won=P.boss[n]&&(n===1?P.boss[n]>=P.th[n]:P.boss[n]>P.th[n]);if(c[0]&&c[1]&&c[2]&&won)r=n;else break}
    P.rank=Math.max(r,P.rank);return {pl,f}}
  function tryBoss(){const n=P.rank+1;if(n>=RK.length||!P.th[n])return 0;if(n>1&&!(td()>P.th[n]))return 0;let tries=0;const mx=FX?2:3;
    for(;tries<mx;tries++){let h=0;for(let i=0;i<7;i++)if(rnd()<p)h++;if(h>=5){P.boss[n]=td();return tries+1}}return -tries}
  const rows=[];let repasoDone=0,campRev=0,newLtot=0;const thDays=[],thsDays=[];
  for(let day=1;day<=30;day++){now=Date.UTC(2027,0,day,23,0);const D=td();
    const dueLessons=()=>lessonIds.map(id=>[id,RnowC(st.fs[id],now)]).filter(([,r])=>r!=null&&r<(FX?RET:.8)).sort((a,b)=>a[1]-b[1]);
    const C=st.camp;
    const campDueList=()=>{const cq=Object.keys(C.queue).filter(id=>C.queue[id]<D);
      const cold=campIds.filter(id=>C.seen[id]<D&&!cq.includes(id)).map(id=>[id,RnowC(st.fs["cp:"+id],now)]).filter(([,r])=>r!=null&&r<(FX?RET:.9)).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);return cq.concat(cold)};
    /* 1. Repaso */
    const dueL=opts.combine?dueLessons().concat(campDueList().map(id=>["cp:"+id,0])):dueLessons();const take=Math.min(repN(dueL.length),dueL.length);
    for(let i=0;i<take;i++){const id=dueL[i][0],ok=rnd()<p;if(id.startsWith("cp:")){const c=id.slice(3);const k2=ans(id,1,ok,"cold",3);onP({pillar:"reflejo",ok,chunk:c,kind:k2});if(ok){C.ok[c]=(C.ok[c]||0)+1;delete C.queue[c]}else C.queue[c]=C.queue[c]||D;now+=20e3;repasoDone++;continue}ans("m:"+id,1,ok,"cold",3);now+=20e3;repasoDone++}
    /* 2. La Campaña review: dueIds, size repN */
    const cdue=campDueList();const campDue=cdue.length;const ctake=repN(campDue);
    cdue.slice(0,ctake).forEach(id=>{const ok=rnd()<p,kind=C.seen[id]<D&&C.ok[id]>0?"cold":"recent";const k2=ans("cp:"+id,1,ok,kind,3);onP({pillar:"reflejo",ok,chunk:id,kind:k2});campRev++;if(ok){C.ok[id]=(C.ok[id]||0)+1;delete C.queue[id]}else C.queue[id]=C.queue[id]||D;now+=30e3});
    const cN=FX&&opts.campThr?Math.round(NEWC*newFrac(campDueList().length)):NEWC;const fresh=[];for(let i=0;i<cN&&nC<490;i++){const id="c"+(nC++);campIds.push(id);fresh.push(id)}
    fresh.forEach((id,i)=>{if(i%2)return;const ok=rnd()<p;onP({pillar:"oido",ok,chunk:id,kind:"audio"});if(!C.seen[id])C.seen[id]=D;now+=20e3});
    fresh.forEach(id=>{if(!C.seen[id])C.seen[id]=D;const ok=rnd()<p;ans("cp:"+id,1,ok,"recent",3);onP({pillar:"reflejo",ok,chunk:id,kind:"recent"});if(ok)C.ok[id]=(C.ok[id]||0)+1;else C.queue[id]=C.queue[id]||D;now+=25e3});
    if(day>=4)campIds.filter(id=>C.seen[id]<D).slice(-6).forEach(id=>{const ok=rnd()<p;ans("cpa:"+id,1,ok,"prod",0);onP({pillar:"flujo",ok,chunk:id,kind:"prod",said:true});now+=20e3});
    /* 3. Salón: new lesson items (throttled by due load), misses requeued until right; check 25 min later */
    const load=dueLessons().length+(opts.campLoad?campDueList().length:0);const nNew=newCap(load);newLtot+=Math.min(nNew,1872-nL);
    const newL=[];for(let i=0;i<nNew&&nL<1872;i++){const id="L"+(nL++);lessonIds.push(id);newL.push(id)}
    newL.forEach(id=>{let ok;do{ok=rnd()<p;ans("m:"+id,1,ok,"cold",3);now+=15e3}while(!ok)});
    now+=25*60e3;newL.forEach(id=>{const ok=rnd()<p;ans("m:"+id,1,ok,"cold",3);now+=15e3});
    /* 4. Las Tierras */
    for(let i=0;i<NEWT;i++)tierIds.push("t"+(nT++));
    for(let i=0;i<TIER_ANS;i++){const v=tierIds[(day*7+i)%tierIds.length];const ok=rnd()<p,kind=rnd()<AUDIO_FR?"audio":"help";ans("t:"+v,1,ok,kind,3);now+=30e3}
    const bt=tryBoss();const {pl,f}=rankTick();
    thDays.push(st.br.th);thsDays.push(st.br.ths);
    const S=Object.values(st.fs);
    rows.push({day,repasoDue:dueL.length,campDue,dueEnd:dueLessons().length+campDueList().length,dueLes:dueLessons().length,dueCp:campDueList().length,nC,reviews:take,campRev:ctake,newL:newL.length,stable7:stable7(),stableLC:Object.entries(st.fs).filter(([k,c])=>!k.startsWith("t:")&&c.S>=7).length,
      FP:f,rank:P.rank,boss:bt,theta:+st.br.th.toFixed(2),ths:+st.br.ths.toFixed(2),
      own:Object.fromEntries(PL.map(([k])=>[k,pl[k].own])),pill:Object.fromEntries(PL.map(([k])=>[k,pl[k].v]))})}
  return {rows,gradeLog,repasoDone,campRev,newLtot,thDays,thsDays}}
module.exports={run,review,Rof};
if(require.main===module){const fix=process.argv[2]!=="before";const XO=JSON.parse(process.argv[5]||"{}");const N=+(process.argv[3]||20);const ret=+(process.argv[4]||.85);
  const sd=a=>{const m=a.reduce((x,y)=>x+y,0)/a.length;return Math.sqrt(a.reduce((x,y)=>x+(y-m)*(y-m),0)/a.length)};
  for(const p of [.6,.75,.9]){const agg=[];for(let s=1;s<=N;s++)agg.push(run(p,Object.assign({fix,ret,seed:1000+s*7919},XO)));
    const avg=f=>{const v=agg.map(f);return +(v.reduce((a,b)=>a+b,0)/v.length).toFixed(1)},med=f=>{const v=agg.map(f).sort((a,b)=>a-b);return v[Math.floor(v.length/2)]};
    const at=(d,k)=>avg(R=>R.rows[d-1][k]);
    const rankDay=r=>med(R=>{const x=R.rows.find(z=>z.rank>=r);return x?x.day:99});
    console.log(`${fix?"AFTER ":"BEFORE"} p=${p} | FP d7 ${at(7,"FP")} d14 ${at(14,"FP")} d30 ${at(30,"FP")} | rank d30 mean ${at(30,"rank")} median ${med(R=>R.rows[29].rank)} | days to rank 1..6: ${[1,2,3,4,5,6].map(rankDay).join(",")}`);
    console.log(`   due pile (lessons+Campaña, end of day) d10 ${at(10,"dueEnd")} d20 ${at(20,"dueEnd")} d30 ${at(30,"dueEnd")} | Repaso size d30 ${at(30,"reviews")} + Campaña ${at(30,"campRev")} | new Salón items total ${avg(R=>R.newLtot)} d30 ${at(30,"newL")} | stable7 d30 ${at(30,"stable7")} (lessons+Campaña only ${at(30,"stableLC")}) | d30 lessons due ${at(30,"dueLes")} cp due ${at(30,"dueCp")} cp phrases met ${at(30,"nC")} | d20 lessons ${at(20,"dueLes")} cp ${at(20,"dueCp")}`);
    console.log(`   theta sd d10-30 raw ${avg(R=>sd(R.thDays.slice(9)))} smoothed ${avg(R=>sd(R.thsDays.slice(9)))} | grades(seed1) Again ${agg[0].gradeLog[1]} Hard ${agg[0].gradeLog[2]} Good ${agg[0].gradeLog[3]} | own d30 ${JSON.stringify(agg[0].rows[29].own)}`)}}
