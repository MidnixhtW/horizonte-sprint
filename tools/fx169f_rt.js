/* La escalera: the headline progress (Nivel 1-10, letters A-G). The rubric table is window.HZrubric169f, loaded before this script.
   One shared scope: every top-level name ends in 169f. No chance, no player timers, nothing leaves the page.

   ======================================== API ========================================
   Every call is cheap (results are cached and refreshed after each answer, boss win or 3 s) and never throws.

   window.HZnivel() -> {
       n:3, letter:"C", sub:2,                 level 1-10; letter A-G = proofs met at this level (sub 0-6; sub 7 only at Nivel 10 when all are met)
       label:"Nivel 3C",                       short headline (no band name)
       full:"Nivel 3C · Ya te defiendes",      the one headline string for the HUD, hub meter, menus and Progreso
       band_es:"Ya te defiendes", band_en:"You get by",
       can_es, can_en,                         the level's can-do line, Spanish first (show can_en as a small en154 sub-line)
       L:2,                                    old content band 1-5 (ceil(n/2)); internal, for content gating only
       crit:[{id,es,en,line_es,line_en,ok,txt,gated}] the seven proofs in order (Escuchas, Reconoces, Entiendes, Oyes, Recuerdas,
                                               Usas, Fluyes); txt is plain progress such as "9 de 15"; gated = waits for Escuchas + Oyes
       met:2,                                  proofs met (= sub)
       next:12, step:{...HZstep169f(12)},      the next escalera step (1-based) and its info
       bossReady:[3],                          a level-up check (Sin red boss) is open: all 7 proofs met, the boss decides the next Nivel
       pct:0.29,                               letter progress inside the level (met/7), for a 7 px meter
       days:23                                 «Días con español» running total (only goes up; never a streak)
     }
   window.HZstep169f(n) -> step n (1-40): {n, es, en, nivel, etapa, checkpoint, mark:0-3, mark_es:"Lo entiendes", mark_en,
       glyph:"·"|"👀"|"✓"|"★", locked (step n-1 not yet Visto: shown «Por delante», Practicar waits), fading (★ but due for review:
       show a small «Para repasar» leaf, never a warning), current (it is the next step)}
   window.HZescalera()        opens La escalera (the 40 steps, the 7 proofs, the can-do line). HZescalera.open(n) opens at step n (1-40): its level, with that step focused; HZescalera.openLevel(nivel) opens at a level.
   HZescalera.mark(n)         -> step n's mark 0-3 (0 · Por delante, 1 👀 Visto, 2 ✓ Lo entiendes, 3 ★ Lo dominas)
   HZescalera.steps()         -> the 40 HZstep169f objects
   HZescalera.next()          -> next step number (1-based)
   HZescalera.flow()          -> "campaign_first" (default) | "escalera": «Siguiente paso» shows a pending La Campaña step first, then
                              the escalera step; "escalera" always shows the escalera step (rules.flow_169f in the table)
   HZescalera.go(n)           plays step n: its story (Escuchar) if not yet Visto, else its drill (Practicar, Etapa 2 on), else the story
   HZescalera.repaso()        -> due items for «Repaso de hoy», lowest recall first, up to 12: [{id, p, it}]; HZescalera.repasoGo() plays them
   HZescalera.pace()          -> pacing band {cc, n, band:"low"|"ok"|"high", newMax:0|7|8}: low = no new items next session, replay the
                              story with pictures; high = one extra new item. It never changes marks or level.
   HZescalera.chunkStage(s)   maps chunk stages to marks: "New"|0 -> 0, "Seen" -> 1, "Practiced" -> 2, "Solid" -> 3
   HZescalera.addMarkSource(fn) fn(stepIndex0) -> 0..3; the step keeps the highest mark of every source (marks never go down)
   HZescalera.ans(id,L,ok,kind,opts) the logger (already wired to HZbr90.ans; call only for answers that bypass HZbr90)
   window.HZlabel169f(html?)  the headline text ("Nivel 3C · Ya te defiendes"); with html=1 the band is a small muted span
   window.HZrubric169f        the rubric v2 data table (levels, proofs, thresholds, steps, marks, review); fields starting "_" are internal
   Events: HZbus "nivel169f" {n, letter, up:"level"|"letter"} after a change.
   Rank compatibility: Parche ranks are now derived from the Nivel (rank r <=> Nivel NOR[r], rank 1 = Nivel 2), so every old
   rank gate (module.rank, vehicles, HZGATE) is a Nivel gate. HZparche122.RK names read «Nivel N». FP stays internal maths only.
   ===================================================================================================================== */
(function(){
"use strict";
if(window.HZ169fok)return;
const R169f=window.HZrubric169f||{};
const DAY169f=864e5,MIN169f=6e4;
const NOR169f=[1,2,3,4,5,6,8,10];              /* rank r -> Nivel (rank 1 Recién llegado = Nivel 2) */
const B0169f={1:-1,2:.2,3:1.4,4:2.6,5:3.8};      /* the coach's band starts */
const GL169f=["·","👀","✓","★"];
const MK169f=(R169f.marks||[]).map(m=>[m.es,m.en]);
const PRF169f=R169f.proofs||[];
const E169f=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const KIND169f=k=>{const K=R169f.kinds||{};if(K[k])return k;for(const n in K)if((K[n].alias||[]).indexOf(k)>=0)return n;return "cold"};
function day169f(t){const d=new Date(t||Date.now()),z=n=>(n<10?"0":"")+n;return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())}
const LV169f=n=>(R169f.levels||[])[Math.max(1,Math.min(10,n))-1]||{need:{}};
const STEP169f=n=>(R169f.steps||[])[n-1]||{};

/* ---------------- the save: st.rb169f ---------------- */
function S169f(){if(typeof st==="undefined"||!st)return null;if(!st.rb169f)st.rb169f={v:0,nv:1,done:{},mk:[],it:{},lv:{},sp:{},pace:[],pt:0,days:{},cn:0};
  const R=st.rb169f;R.done=R.done||{};R.mk=R.mk||[];R.it=R.it||{};R.lv=R.lv||{};R.sp=R.sp||{};R.pace=R.pace||[];R.days=R.days||{};return R}
const LVS169f=n=>{const R=S169f(),k=String(n);return R.lv[k]||(R.lv[k]={sec:0,cold:0,days:{},rec:{n:0,w:[]},lis:{n:0,w:[]},use:{n:0,w:[]}})};
const SPS169f=i=>{const R=S169f(),k=String(i);return R.sp[k]||(R.sp[k]={v:0,wr:0,ri:{},w:[],days:{}})};
function sv169f(){try{if(typeof save==="function")save()}catch(_){}}
const esc91169f=()=>window.HZesc91||{};

/* chance-corrected accuracy over [[ok,opts]] (rubric 3.1) */
function cc169f(W){if(!W||!W.length)return 0;let a=0,g=0;W.forEach(x=>{a+=x[0]?1:0;g+=1/Math.max(2,x[1]||3)});a/=W.length;g/=W.length;return g>=1?0:Math.max(0,(a-g)/(1-g))}

/* ---------------- item -> steps and item -> Nivel ---------------- */
let RX169f=null;
function rx169f(){if(RX169f)return RX169f;const E=esc91169f().ESC;if(!E)return [];RX169f=E.map(b=>b&&b[2]||null);return RX169f}
const IX169f={};
function txt169f(id){id=String(id||"");let it=null;const m=id.match(/^([a-z0-9]+)[:|](.*)$/i),rest=m?m[2]:id;
  try{if(typeof IBY!=="undefined"){it=IBY[rest]||IBY[id]||null}}catch(_){}
  if(it)return [String(it.a||"").toLowerCase().replace(/<[^>]+>/g," "),String(it.q||"").toLowerCase().replace(/<[^>]+>/g," "),it];
  return [rest.toLowerCase().replace(/<[^>]+>/g," "),"",null]}
function stepsOf169f(id){if(IX169f[id])return IX169f[id];const [a,q,it]=txt169f(id),X=rx169f(),out=[];
  X.forEach((re,i)=>{if(!re)return;try{if(re.test(a)||(q&&re.test(q)))out.push(i)}catch(_){}});IX169f[id]={s:out,it};return IX169f[id]}
function nivelOf169f(id,L){L=Math.max(1,Math.min(5,+L||1));const lo=2*L-1,hi=2*L;let n=lo;
  const s=stepsOf169f(id).s.map(i=>STEP169f(i+1).nivel).filter(v=>v>=lo&&v<=hi);if(s.length)n=Math.min.apply(null,s);return n}
let AUTH169f=null;   /* authored items per Nivel (for the 80 % content cap) */
function auth169f(){if(AUTH169f)return AUTH169f;const A=[0,0,0,0,0,0,0,0,0,0,0];try{const lv=window.HZbr90&&HZbr90.lvOf;ITEMS.forEach(it=>{const n=nivelOf169f("m:"+it.id,lv?lv(it.id):1);A[n]++})}catch(_){}
  AUTH169f=A;return A}
const warn169f=[];
function cap169f(x,n){if(!x)return 0;const A=auth169f()[n]||0;if(A>0&&A<x){const c=Math.max(R169f.rules&&R169f.rules.content_cap_min||3,Math.floor((R169f.rules&&R169f.rules.content_cap_share||.8)*A));
    const w="Nivel "+n+": "+A+" items < "+x;if(warn169f.indexOf(w)<0)warn169f.push(w);return Math.min(x,c)}return x}

/* ---------------- the answer logger (rubric 3.1, 3.5, 3.6) ---------------- */
let helpT169f=0;
document.addEventListener("click",e=>{try{const t=e.target;if(t&&t.closest&&t.closest('.hz-gl,[data-gl],[data-gloss],.gloss,.tapgl,#whatSaid'))helpT169f=Date.now()}catch(_){}},true);
const helping169f=()=>{try{return document.body.classList.contains("hz-showen")||Date.now()-helpT169f<20000}catch(_){return false}};
function oldItem169f(id){try{const m=String(id).match(/^[a-z0-9]+[:|](.*)$/i),k=m?m[1]:id;if(st.seen&&(st.seen[k]||st.seen[id]))return true;const B=HZbr90.state();return !!(B&&B.it&&B.it[id])}catch(_){return false}}
function ans169f(id,L,ok,kind,opts,pre){const R=S169f();if(!R||id==null)return;id=String(id);const t=Date.now(),RU=R169f.rules||{},RV=R169f.review||{};
  let k=KIND169f(kind||"cold");if(k!=="luck"&&helping169f())k="help";
  opts=+opts||0;if(!opts)opts=3;const graded=opts>=(RU.min_opts||2);
  let rec=R.it[id];if(!rec){rec=R.it[id]={l:nivelOf169f(id,L),f:(pre==null?oldItem169f(id):pre)?0:t,la:0,s:0,tm:0,h:(RV.half_life&&RV.half_life.h0_days)||1,tl:0}}
  const recent=(t-rec.f<(RU.recent_first_seen_ms||12e5))||(rec.la&&t-rec.la<(RU.recent_last_asked_ms||12e4));
  if(recent&&(k==="cold"||k==="audio"||k==="prod"))k="recent";
  const KD=(R169f.kinds||{})[k]||{},td=day169f(t);
  /* minutes of Spanish, from timestamps only (never a timer) */
  if(KD.minutes!==false){let dt=RU.minutes_new_session_credit_s||20;if(R.pt){const g=(t-R.pt)/1000;dt=g>(RU.minutes_new_session_after_s||300)?dt:Math.min(g,RU.minutes_gap_cap_s||60)}
    LVS169f(rec.l).sec=+(LVS169f(rec.l).sec+Math.max(0,dt)).toFixed(1);R.pt=t;R.days[td]=1}
  if(k!=="luck")rec.v=1;
  const Lv=LVS169f(rec.l),cw=opts===2?(RU.two_option_count||.5):1,push=(b,o)=>{b.n=+(b.n+cw).toFixed(2);b.w.push([o?1:0,opts]);const W=RU.window||40;if(b.w.length>W)b.w.splice(0,b.w.length-W)};
  if(graded&&KD.proof>0){if(k==="prod")push(Lv.use,ok);else{push(Lv.rec,ok);if(k==="audio")push(Lv.lis,ok)}
    if(k==="cold"){Lv.cold++;}Lv.days[td]=1;
    if(rec.s<2){R.pace.push([ok?1:0,opts]);const P=RU.pacing_window||20;if(R.pace.length>P)R.pace.splice(0,R.pace.length-P)}}
  /* review stage (Babbel ladder) and half-life (HLR); a miss never lowers the stage */
  const HL=RV.half_life||{},ST=(RV.stages||[]).map(x=>x.next_days);
  if(graded&&k!=="luck"){
    if(ok&&KD.stage){rec.h=Math.min(rec.h*(HL.right_mult||2.5),HL.max_days||365);
      const since=t-(rec.tm||0),need=(ST[rec.s]||1)*DAY169f*(RV.move_after_share_of_interval||.8);
      if(rec.s===0){rec.s=1;rec.tm=t;rec.d1=td}
      else if(rec.s===1){if(td!==rec.d1&&since>=(RV.stage2_min_hours||20)*36e5){rec.s=2;rec.tm=t}}
      else if(rec.s<6&&since>=need){rec.s++;rec.tm=t}
      rec.nx=rec.tm+(ST[rec.s]||1)*DAY169f}
    else if(!ok){rec.h=Math.max(rec.h/(HL.wrong_div||2),HL.min_days||.5);rec.nx=t+DAY169f}
    if(!rec.nx)rec.nx=t+DAY169f;rec.tl=t}
  rec.la=t;
  /* step evidence */
  const ew=KD.entiende||0;stepsOf169f(id).s.forEach(i=>{const P=SPS169f(i);if(k!=="luck")P.v=1;if(!graded||ew<=0)return;
    if(ok){P.wr=+(P.wr+ew).toFixed(2);P.ri[id]=1;P.days[td]=1}P.w.push([ok?1:0,opts]);if(P.w.length>10)P.w.splice(0,P.w.length-10)});
  dirty169f=true;
  try{const was=last169f;const v=nivel169f();if(was&&(v.n>was.n||v.sub>was.sub))up169f(was,v)}catch(_){}}

/* ---------------- step marks (rubric 3.5) ---------------- */
const SRC169f=[];
function v1stat169f(i){try{const f=esc91169f().stat;return f?(+f(i)||0):0}catch(_){return 0}}
function itemsOfStep169f(i){try{const X=esc91169f().ixFull&&esc91169f().ixFull();return X&&X[i]?X[i]:{ids:[],ci:[]}}catch(_){return {ids:[],ci:[]}}}
function storyDone169f(i){try{const X=itemsOfStep169f(i),D=st.ci&&st.ci.done||{};return X.ci.some(id=>D[id])}catch(_){return false}}
function stageOf169f(id){const R=S169f(),r=R.it[id]||R.it["m:"+id];return r?r.s||0:0}
function pOf169f(r,t){if(!r||!r.tl)return 1;return Math.pow(2,-((t||Date.now())-r.tl)/DAY169f/Math.max(.5,r.h||1))}
function markRaw169f(i,M){const b=STEP169f(i+1),P=SPS169f(i);
  if(b.checkpoint){const e=b.etapa,lo=(e-1)*10,oth=[];for(let j=lo;j<lo+9;j++)oth.push(M[j]||0);
    const th=(()=>{try{return HZbr90.th()}catch(_){return -9}})(),L=Math.ceil(b.nivel/2),coachOK=1/(1+Math.exp(-(th-B0169f[L])))>=((R169f.marks[2].checkpoint_rule||{}).scene_cc||.6);
    const nE=oth.filter(x=>x>=2).length,nD=oth.filter(x=>x>=3).length,need=(R169f.marks[2].checkpoint_rule||{}).etapa_steps_at_least_entiendes||6;
    if(nE>=need&&coachOK)return nD>=((R169f.marks[3].checkpoint_rule||{}).etapa_steps_dominas||6)?3:2;
    return (P.v||oth.filter(x=>x>=1).length>=3)?1:0}
  const MR=(R169f.marks[2]||{}).rule||{},DR=(R169f.marks[3]||{}).rule||{};
  const vis=P.v||storyDone169f(i);if(!vis)return 0;
  const ent=P.wr>=(MR.weighted_right||3)&&Object.keys(P.ri).length>=(MR.distinct_items||2)&&cc169f(P.w.slice(-(MR.cc_last||10)))>=(MR.cc||.5);
  if(!ent)return 1;
  const ids=Object.keys(P.ri),s3=ids.filter(id=>stageOf169f(id)>=3).length,auth=itemsOfStep169f(i).ids.length;
  const needS3=auth>0&&auth<(DR.items_stage_3||3)?auth:(DR.items_stage_3||3);
  return (s3>=needS3&&P.wr>=(DR.weighted_right||5)&&Object.keys(P.days).length>=(DR.calendar_days||2))?3:2}
function marks169f(){const R=S169f(),M=[];for(let i=0;i<40;i++){let m=Math.max(R.mk[i]||0,v1stat169f(i));SRC169f.forEach(f=>{try{m=Math.max(m,+f(i)||0)}catch(_){}});M[i]=m}
  for(let i=0;i<40;i++){if(STEP169f(i+1).checkpoint)continue;M[i]=Math.max(M[i],markRaw169f(i,M))}
  for(let i=0;i<40;i++)if(STEP169f(i+1).checkpoint)M[i]=Math.max(M[i],markRaw169f(i,M));
  for(let i=0;i<40;i++)if((R.mk[i]||0)<M[i])R.mk[i]=M[i];   /* marks only go up */
  return M}
function fading169f(i){const P=SPS169f(i),R=S169f(),t=Date.now();const ps=Object.keys(P.ri).map(id=>pOf169f(R.it[id],t)).sort((a,b)=>a-b);
  if(!ps.length)return false;return ps[Math.floor(ps.length/2)]<(((R169f.marks[3]||{}).fading||{}).p_below||.5)}

/* ---------------- the seven proofs (rubric 3.3) ---------------- */
function crit169f(n,M){const R=S169f(),need=LV169f(n).need||{},lv=LVS169f(n),G=(R169f.rules||{}).input_gate||{};
  const sec=[n-1,n,n+1].filter(x=>x>=1&&x<=10&&Math.abs(x-n)<=((R169f.rules||{}).minutes_level_span||1)).reduce((a,x)=>a+LVS169f(x).sec,0),mins=Math.floor(sec/60);
  const met=Object.keys(R.it).filter(id=>{const r=R.it[id];return r.l===n&&r.v}).length;
  const st2=Object.keys(R.it).filter(id=>{const r=R.it[id];return r.l===n&&r.s>=2}).length,st3=Object.keys(R.it).filter(id=>{const r=R.it[id];return r.l===n&&r.s>=3}).length;
  const lo=(LV169f(n).steps||[4*n-3])[0]-1,steps=[0,1,2,3].map(j=>M[lo+j]||0),nE=steps.filter(x=>x>=2).length;
  const cc=b=>cc169f(b.w),ccT=b=>Math.round(100*cc(b))+"%";
  const th=(()=>{try{return HZbr90.th()}catch(_){return -9}})(),Lb=Math.ceil(n/2),pc=1/(1+Math.exp(-(th-B0169f[Lb])));
  let sup=false;try{sup=!!(HZbr90.state().sup)||helping169f()}catch(_){}
  const nd=Object.keys(lv.days).length;
  const E=need.escuchas||{},Rc=need.reconoces||{},En=need.entiendes||{},O=need.oyes||{},Re=need.recuerdas||{},U=need.usas||{},F=need.fluyes||{};
  const iN=cap169f(E.items,n),s2N=cap169f(Re.s2,n),s3N=cap169f(Re.s3,n);
  const raw={
    escuchas:[mins>=(E.min||0)&&met>=iN,mins+" de "+(E.min||0)+" min · "+met+" de "+iN],
    reconoces:[lv.rec.n>=(Rc.n||0)&&cc(lv.rec)>=(Rc.cc||0),Math.floor(lv.rec.n)+" de "+(Rc.n||0)+(lv.rec.n?" · "+ccT(lv.rec):"")],
    entiendes:[nE>=(En.steps||0),nE+" de "+(En.steps||0)+" pasos"],
    oyes:[lv.lis.n>=(O.n||0)&&cc(lv.lis)>=(O.cc||0),Math.floor(lv.lis.n)+" de "+(O.n||0)+(lv.lis.n?" · "+ccT(lv.lis):"")],
    recuerdas:[st2>=s2N&&st3>=s3N,Math.min(st2,s2N)+" de "+s2N+(s3N?" · "+Math.min(st3,s3N)+" de "+s3N+" a los 4 días":"")],
    usas:[lv.use.n>=(U.n||0)&&cc(lv.use)>=(U.cc||0),Math.floor(lv.use.n)+" de "+(U.n||0)+(lv.use.n?" · "+ccT(lv.use):"")],
    fluyes:[pc>=(F.p||1)&&nd>=2&&lv.cold>=8&&!sup,(pc>=(F.p||1)?"el entrenador dice que sí":"todavía")+(nd<2?" · 2 días":lv.cold<8?" · "+lv.cold+" de 8 de memoria":"")]};
  return PRF169f.map((p,k)=>{const key=n+":"+k,gate=(G[p.id]||[]),gk=gate.map(g=>PRF169f.findIndex(q=>q.id===g));
    const open=gk.every(j=>R.done[n+":"+j]);let ok=!!R.done[key];
    if(!ok&&raw[p.id][0]&&open){R.done[key]=1;ok=true}
    return {id:p.id,es:p.es,en:p.en,line_es:p.es_line,line_en:p.en_line,ok,txt:ok?"✓":raw[p.id][1],gated:!ok&&!open}})}

/* ---------------- level, letter, boss check ---------------- */
function bossWon169f(r){try{const p=st.p122||{};return !!((p.boss&&p.boss[r])||(p.bossx&&p.bossx.won&&p.bossx.won[r]))}catch(_){return false}}
const bossFor169f=n=>NOR169f.indexOf(n);   /* the Sin red boss that opens Nivel n (or -1) */
let cache169f=null,cacheT169f=0,dirty169f=true,last169f=null,busy169f=false;
function nivel169f(){if(cache169f&&!dirty169f&&Date.now()-cacheT169f<3000)return cache169f;if(busy169f&&cache169f)return cache169f;busy169f=true;
  try{const R=S169f();if(!R)return {n:1,sub:0,label:"Nivel 1A",full:"Nivel 1A",crit:[],L:1,bossReady:[]};migrate169f();
    const M=marks169f();let n=Math.max(1,R.nv||1),cr=crit169f(n,M),ready=[];
    while(cr.every(c=>c.ok)&&n<10){const r=bossFor169f(n+1);if(r>0&&!bossWon169f(r)){ready=[r];break}n++;cr=crit169f(n,M)}
    if(n>R.nv){R.nv=n;sv169f()}
    const met=cr.filter(c=>c.ok).length,full10=n===10&&met>=7,sub=full10?7:Math.min(6,met),letter=full10?"★":"ABCDEFG"[sub],Lv=LV169f(n);
    const nx=next169f(M,n);const v={n,letter,sub,met:Math.min(7,met),label:"Nivel "+n+letter,band_es:Lv.band_es,band_en:Lv.band_en,can_es:Lv.can_es,can_en:Lv.can_en,
      full:"Nivel "+n+letter+" · "+Lv.band_es,L:Math.ceil(n/2),crit:cr,next:nx+1,bossReady:ready,pct:Math.min(1,met/7),days:Object.keys(R.days).length,marks:M};
    v.step=stepInfo169f(nx+1,M,nx);cache169f=v;cacheT169f=Date.now();dirty169f=false;
    if(!last169f)last169f={n:v.n,sub:v.sub};return v}
  finally{busy169f=false}}
function next169f(M,n){const lo=4*n-4;for(let i=lo;i<lo+4;i++)if((M[i]||0)<2)return i;for(let i=lo;i<lo+4;i++)if((M[i]||0)<3)return i;
  if(n<10)return 4*n;for(let i=0;i<40;i++)if((M[i]||0)<3)return i;return 39}
function stepInfo169f(num,M,nx){M=M||(cache169f&&cache169f.marks)||marks169f();const i=num-1,b=STEP169f(num),m=M[i]||0;
  const locked=i>0&&(M[i-1]||0)<1&&m<1;
  return {n:num,es:b.es,en:b.en,nivel:b.nivel,etapa:b.etapa,checkpoint:!!b.checkpoint,mark:locked?0:m,mark_es:(MK169f[locked?0:m]||[])[0],mark_en:(MK169f[locked?0:m]||[])[1],
    glyph:GL169f[locked?0:m],locked,fading:m>=3&&fading169f(i),current:nx==null?false:nx===i}}
function rankOf169f(){const v=nivel169f();let r=0;for(let i=1;i<NOR169f.length;i++)if(v.n>=NOR169f[i])r=i;return r}

/* ---------------- old saves (rubric section 4): runs once, idempotent ---------------- */
function migrate169f(){const R=S169f();if(!R||R.v===2)return;
  let v1={n:1,sub:0};try{const f=esc91169f().nvNow0;if(f)v1=f()||v1}catch(_){}
  const rk=(()=>{try{return +(st.p122&&st.p122.rank)||0}catch(_){return 0}})();
  R.nv=Math.max(R.nv||1,Math.min(10,+v1.n||1),NOR169f[rk]||1);
  try{const D=(st.nv91&&st.nv91.done)||{};Object.keys(D).forEach(k=>{if(D[k])R.done[k]=1})}catch(_){}
  for(let n=1;n<R.nv;n++)for(let k=0;k<7;k++)R.done[n+":"+k]=1;
  if(+v1.n===R.nv){const have=[0,1,2,3,4,5,6].filter(k=>R.done[R.nv+":"+k]).length;for(let k=0;have<(+v1.sub||0)&&k<7&&k<(+v1.sub||0);k++)R.done[R.nv+":"+k]=1}
  for(let i=0;i<40;i++)R.mk[i]=Math.max(R.mk[i]||0,v1stat169f(i));
  /* review stages from what the save already knows (seen, the old memory half-life, FSRS stability) */
  try{const fs=st.fs120||{},now=Date.now(),lvOf=window.HZbr90&&HZbr90.lvOf;Object.keys(st.seen||{}).forEach(id=>{const v=st.seen[id];if(!v)return;const key="m:"+id;
    const m=st.mem&&st.mem[id],c=fs[id]||fs[key];let s=v.r>v.w?1:0;if(m&&m.h>=2)s=Math.max(s,2);if(c&&c.S>=7)s=Math.max(s,3);
    const old=R.it[key]||{l:nivelOf169f(key,lvOf?lvOf(id):1),f:0,la:0,s:0,tm:0,h:1,tl:0,v:1};
    old.s=Math.max(old.s||0,s);old.v=1;if(m){old.h=Math.max(old.h||1,m.h||1);old.tl=Math.max(old.tl||0,m.t||0)}if(!old.tm)old.tm=old.tl||now-DAY169f;R.it[key]=old})}catch(_){}
  try{for(let i=0;i<40;i++)if((R.mk[i]||0)>=3)itemsOfStep169f(i).ids.forEach(id=>{const r=R.it["m:"+id];if(r&&r.s>=2)r.s=Math.max(r.s,3)})}catch(_){}
  R.v=2;dirty169f=true;sv169f()}

/* ---------------- headline, HUD, celebration ---------------- */
window.HZlabel169f=function(html){try{const v=nivel169f();return html?E169f(v.label)+' <span class="small muted">· '+E169f(v.band_es)+'</span>':v.full}catch(_){return "Nivel 1A · Primeros pasos"}};
function up169f(was,v){last169f={n:v.n,sub:v.sub};try{window.HZbus&&HZbus.emit("nivel169f",{n:v.n,letter:v.letter,up:v.n>was.n?"level":"letter"})}catch(_){}
  if(v.n>was.n){const rankUp=NOR169f.indexOf(v.n)>0;   /* a boss Nivel: the boss banner says «¡Subiste de nivel!» */
    if(!rankUp)celebrate169f(v);else syncRank169f()}
  else{const c=v.crit[v.sub-1]||v.crit.filter(x=>x.ok).pop();try{toast("🪜 "+v.label+": "+(c?c.es+" ✓":"una prueba más")+" · one more proof met")}catch(_){}}}
/* a boss Nivel: write the rank now (fx122's tick ran before this Nivel was recomputed), so the open boss banner takes the rise at once */
function syncRank169f(){try{if(!window.HZparche122||typeof st==="undefined"||!st||!st.p122)return;const s=HZparche122.state();
    if(s&&s.rank>(+st.p122.rank||0)){st.p122.rank=s.rank;try{if(typeof save==="function")save()}catch(_){}}}catch(_){}
  try{window.HZ162a&&HZ162a.check&&HZ162a.check()}catch(_){}}
function celebrate169f(v){try{sfx.rank()}catch(_){}try{confetti()}catch(_){}
  const old=document.getElementById("nv169f");if(old)old.remove();const d=document.createElement("div");d.className="overlay";d.id="nv169f";
  d.innerHTML=`<div class="win stack hz-nogl nv169f" role="dialog" aria-modal="true" aria-labelledby="nv169fT" style="max-width:520px;text-align:center"><div class="lbl">🪜 La escalera</div>
   <h1 class="pix" id="nv169fT" style="font-size:20px">¡Subiste a ${E169f(v.label)}!</h1><div class="small muted">Level up: ${E169f(v.label)} · ${E169f(v.band_en)}</div>
   <div>${E169f(v.can_es)}</div><div class="small muted en154">${E169f(v.can_en)}</div>
   <div class="small">Emily: «¡Eche, mi amor! ¡Ya vas en ${E169f(v.label)}!»</div><div class="small muted en154">“Look at you, love. You're at ${E169f(v.label)} now.”</div>
   <button class="btn gold wide" id="nv169fOk" type="button">¡De una!</button></div>`;
  document.body.appendChild(d);const b=d.querySelector("#nv169fOk");b.onclick=()=>d.remove();setTimeout(()=>{try{b.focus()}catch(_){}},50)}
function hud169f(){const v=nivel169f();const e=document.getElementById("hLv");
  if(e){e.classList.add("hz-nogl");const t="🪜 "+v.label;if(e.textContent!==t)e.textContent=t;e.title=v.full+" · paso "+v.next+": "+v.step.es}
  let c=document.getElementById("p122chip");const h=document.getElementById("hCash");
  if(!c&&h){c=document.createElement("button");c.id="p122chip";c.type="button";c.className="chip sec125";h.insertAdjacentElement("beforebegin",c)}
  if(c){if(!c.onclick)c.onclick=()=>window.HZparche122();c.title="El Parche · tu nivel en La escalera";c.classList.add("hz-nogl");const t="🪜 "+v.full+(v.bossReady.length?" · ⚔ jefe listo":"");if(c.textContent!==t)c.textContent=t}}
window.HZhud169f=hud169f;

/* ---------------- rank, menu and boss hooks ---------------- */
window.HZnv169f=()=>{const v=nivel169f();return {n:v.n,sub:v.sub,L:v.L}};
window.HZnext169f=()=>nivel169f().next-1;
window.HZrankOf169f=rankOf169f;
window.HZbossReady169f=()=>nivel169f().bossReady.slice();
window.HZbossLock169f=r=>{const n=NOR169f[r]||1,v=nivel169f();return v.n>=n?"✓":"🔒 Se abre al completar Nivel "+(n-1)+" · opens when Nivel "+(n-1)+" is complete"};
window.HZbossTo169f=r=>"Nivel "+(NOR169f[r]||1);
window.HZheadH169f=()=>{const v=nivel169f();return `<span class="h162c"><b>🪜 ${E169f(v.full)}</b><span class="en154">${E169f(v.band_en)} · your level on La escalera</span>`+
  `<span class="small muted">Siguiente paso: ${v.next}. ${E169f(v.step.es)}<span class="en154">Next step: ${E169f(v.step.en)}</span></span></span>`};
/* El Parche hub: the FP box, the five pillars and the rank list become the escalera headline, the seven proofs and the next check */
window.HZhubFix169f=function(root){if(!root)return;const v=nivel169f();const h1=root.querySelector("h1");if(h1&&/El Parche/.test(h1.textContent))h1.textContent="🎖 El Parche · "+v.label;
  [...root.querySelectorAll(".win")].forEach(w=>{const t=w.textContent||"";
    if(/Fluidez Parche/.test(t)&&!w.querySelector("[data-boss]")){w.classList.add("z159fp","hd169f");w.innerHTML=headBox169f(v)}
    else if(/Tus cinco pilares/.test(t)){w.classList.add("z159pil");w.innerHTML=proofBox169f(v)}
    else if(/Próximo rango/.test(t)){w.classList.add("z159nx");const bb=[...w.querySelectorAll("[data-boss]")];w.innerHTML=checkBox169f(v);bb.forEach(b=>{b.textContent="⚔ "+b.textContent.replace(/^⚔\s*/,"")+" · sube de nivel";w.appendChild(b)})}
    else if(/Los rangos/.test(t))w.remove()});
  const hb=root.querySelector("#hd169fGo");if(hb)hb.onclick=()=>window.HZescalera()};
function headBox169f(v){return `<div class="row" style="justify-content:space-between;align-items:baseline"><b style="font-size:18px">🪜 ${E169f(v.full)}</b><span class="small muted">La escalera</span></div>
  <div class="tr169f" aria-hidden="true"><i style="width:${Math.round(100*v.pct)}%"></i></div><div>${E169f(v.can_es)}</div><div class="small muted en154">${E169f(v.can_en)}</div>
  <button class="btn wide" id="hd169fGo" type="button">🪜 La escalera · paso ${v.next}: ${E169f(v.step.es)}</button>`}
function proofBox169f(v){return `<div class="lbl">Las siete pruebas · ${E169f(v.label)}</div><div class="pr169f">`+v.crit.map(c=>`<span class="chip${c.ok?" good":""}" title="${E169f(c.line_es+" · "+c.line_en)}">${c.ok?"✓":"·"} ${E169f(c.es)}${c.ok?"":" "+E169f(String(c.txt).split(" · ")[0])}${c.gated?" (tras Escuchas y Oyes)":""}</span>`).join("")+`</div>`}
function checkBox169f(v){if(v.bossReady.length)return `<div class="lbl">Prueba de nivel · Level-up check</div><div class="small">Tienes las siete pruebas de ${E169f(v.label)}. Gana el jefe Sin red y subes a Nivel ${v.n+1}.</div><div class="small muted en154">All seven proofs met: beat the Sin red boss to reach Nivel ${v.n+1}.</div>`;
  const miss=v.crit.filter(c=>!c.ok);return `<div class="lbl">Próximo nivel · Nivel ${Math.min(10,v.n+1)}</div><div class="small">${miss.length?"Te faltan: "+miss.map(c=>E169f(c.es)).join(", "):"No te falta nada"}</div><div class="small muted en154">${miss.length?"Still to show: "+miss.map(c=>E169f(c.en)).join(", "):"Nothing left"}</div>`}

/* ---------------- «Siguiente paso» follows the escalera ---------------- */
/* flow mode (HZrubric169f.rules.flow_169f): "campaign_first" (default) keeps a pending La Campaña step as «1 paso» and puts the escalera
   step there once the day's campaign step is done (and on days without one); "escalera" always puts the escalera step there. */
const flowMode169f=()=>((R169f.rules||{}).flow_169f)||"campaign_first";
function campPending169f(){try{if(flowMode169f()==="escalera")return false;const c=window.HZcampana124&&HZcampana124.today&&HZcampana124.today();return !!(c&&!c.done&&c.step)}catch(_){return false}}
window.HZpaso169f=function(p){try{if(window.HZflow164&&HZflow164.post30&&HZflow164.post30())return p;if(campPending169f())return p;const v=nivel169f(),R=S169f(),td=day169f(),i=v.next-1;
    if(!R.pd||R.pd.d!==td)R.pd={d:td,i,m0:v.marks[i]||0,ok:false};
    if(R.pd.i!==i){R.pd.ok=true}            /* the step moved on today: today's paso is done */
    else if((v.marks[i]||0)>R.pd.m0)R.pd.ok=true;
    return {k:"paso",n:2,es:"Paso "+v.next+": "+v.step.es,en:"La escalera · "+v.step.en,done:!!R.pd.ok,esc169f:v.next}}catch(_){return p}};
window.HZpasoGo169f=function(){try{if(window.HZflow164&&HZflow164.post30&&HZflow164.post30())return false;if(campPending169f())return false;go169f(nivel169f().next);return true}catch(_){return false}};

/* ---------------- playing a step, Repaso, pacing ---------------- */
function go169f(n){const i=n-1,E=esc91169f(),M=nivel169f().marks,b=STEP169f(n);
  if(b.checkpoint){openEsc169f(b.nivel);return}
  const pace=pace169f();let sto=null;try{sto=E.story&&E.story(i)}catch(_){}
  const visto=(M[i]||0)>=1;
  if(sto&&(!visto||pace.band==="low")){try{return E.ciStart(sto.id)}catch(_){}}
  if(n>=11&&E.drill){try{return E.drill(i)}catch(_){}}
  if(sto){try{return E.ciStart(sto.id)}catch(_){}}
  openEsc169f(b.nivel)}
function pace169f(){const R=S169f(),RU=R169f.rules||{},W=R.pace||[],cc=cc169f(W);const band=W.length<6?"ok":cc<(RU.pacing_low_cc||.55)?"low":cc>(RU.pacing_high_cc||.85)?"high":"ok";
  return {cc:+cc.toFixed(2),n:W.length,band,newMax:band==="low"?0:band==="high"?(RU.new_items_per_session||7)+1:(RU.new_items_per_session||7)}}
function repaso169f(){const R=S169f(),t=Date.now(),RP=(R169f.review||{}).repaso||{},max=RP.max_items||12;
  const due=Object.keys(R.it).map(id=>{const r=R.it[id];const m=id.match(/^m:(.*)$/);let it=null;try{it=m&&typeof IBY!=="undefined"?IBY[m[1]]:null}catch(_){}
    return {id,r,it,p:pOf169f(r,t)}}).filter(x=>x.it&&x.r.tl&&(x.r.nx||0)<=t).sort((a,b)=>a.p-b.p);
  let pick=due.slice(0,max);const target=RP.target_p_right||.8,rest=due.slice(max).reverse();
  const mean=a=>a.reduce((s,x)=>s+x.p,0)/Math.max(1,a.length);
  while(pick.length>=2&&rest.length&&mean(pick)<target){pick.splice(Math.floor(pick.length/2),1);pick.push(rest.shift())}   /* about 80 % predicted right */
  return pick.map(x=>({id:x.id,p:+x.p.toFixed(2),it:x.it}))}
function repasoGo169f(){const L=repaso169f();if(!L.length){try{toast("Nada para repasar por ahora. · Nothing due right now.")}catch(_){}return}
  try{const E=esc91169f();if(E.drillIts)return E.drillIts(L.map(x=>x.it))}catch(_){}}

/* ---------------- La escalera screen ---------------- */
let open169f=null,focus169f=null;
function openEsc169f(n){open169f=n||null;focus169f=null;try{openScreen(screen169f)}catch(_){}}
function openStep169f(n){n=Math.max(1,Math.min(40,+n||1));open169f=STEP169f(n).nivel||Math.ceil(n/4);focus169f=n;try{openScreen(screen169f)}catch(_){}}
function screen169f(){const v=nivel169f(),M=v.marks,lvSel=open169f||v.n,lo=4*lvSel-4,Lv=LV169f(lvSel),et=STEP169f(lo+1).etapa,ET=(R169f.etapas||[])[et-1]||{};
  const rep=repaso169f().length,pace=pace169f();
  const nb=Array.from({length:10},(_,i)=>i+1).map(n=>{const cur=n===v.n,past=n<v.n;return `<button class="btn sm nb169f${n===lvSel?" on169f":""}" data-nv169f="${n}" type="button" aria-pressed="${n===lvSel}" aria-label="Nivel ${n}${cur?", tu nivel":past?", completo":""}">${past?"★ ":cur?"▶ ":""}${n}</button>`}).join("");
  const rows=[0,1,2,3].map(j=>{const i=lo+j,s=stepInfo169f(i+1,M,v.next-1),sto=(()=>{try{return esc91169f().story(i)}catch(_){return null}})();
    return `<div class="row st169f${s.current?" cur169f":""}${focus169f===s.n?" cur169f":""}" data-st169f="${s.n}"><span class="chip mk169f${s.mark>=2?" good":""}" title="${E169f(s.mark_en)}">${s.glyph}</span>
     <div class="tx169f"><b>${s.n}. ${E169f(s.es)}</b> <span class="small muted">· ${E169f(s.mark_es)}${s.fading?" · 🍃 Para repasar":""}</span>${s.checkpoint?' <span class="chip small">Prueba</span>':""}<span class="en154">${E169f(s.en)}</span></div>
     ${sto&&!s.locked?`<button class="btn sm" type="button" data-ci169f="${E169f(sto.id)}">Escuchar</button>`:""}
     ${!s.checkpoint&&i>=10?`<button class="btn sm gold" type="button" data-dr169f="${i}" ${s.locked?"disabled":""}>Practicar</button>`:""}</div>`}).join("");
  const pr=v.crit.map(c=>`<span class="chip${c.ok?" good":""}" title="${E169f(c.line_es+" · "+c.line_en)}">${c.ok?"✓":"·"} ${E169f(c.es)}${c.ok?"":": "+E169f(c.txt)}</span>`).join("");
  view.innerHTML=`<div class="stack esc169f hz-nogl">
   <div class="row" style="justify-content:space-between;align-items:center"><h1 class="pix" style="font-size:15px">🪜 La escalera · ${E169f(v.full)}</h1><button class="btn sm" id="esc169fBk" type="button" data-back>◀ Volver</button></div>
   <div class="win stack hd169f"><div class="tr169f" aria-hidden="true"><i style="width:${Math.round(100*v.pct)}%"></i></div><div>${E169f(v.can_es)}</div><div class="small muted en154">${E169f(v.can_en)}</div>
    <div class="pr169f">${pr}</div>
    ${v.bossReady.length?`<button class="btn gold wide" type="button" id="esc169fBoss">⚔ Prueba de nivel · Nivel ${v.n+1}<span class="en154">Beat the boss to level up</span></button>`:""}</div>
   <div class="row go169f"><button class="btn gold" id="esc169fGo" type="button">Siguiente paso: ${v.next} · ${E169f(v.step.es)}</button>
    ${rep?`<button class="btn" id="esc169fRep" type="button">Repaso de hoy · ${rep} para repasar</button>`:""}
    <span class="small muted">Días con español: ${v.days}${pace.band==="low"?" · hoy repasamos lo de ayer antes de algo nuevo":""}</span></div>
   <div class="row nbr169f" role="group" aria-label="Niveles">${nb}</div>
   <div class="win stack"><div class="lbl">Nivel ${lvSel} · ${E169f(Lv.band_es)} · Etapa ${et}: ${E169f(ET.es||"")}</div><div class="sg169f">${rows}</div></div></div>`;
  const q=x=>view.querySelector(x);
  q("#esc169fBk").onclick=()=>{try{toWorld()}catch(_){}};
  q("#esc169fGo").onclick=()=>go169f(v.next);
  if(q("#esc169fRep"))q("#esc169fRep").onclick=repasoGo169f;
  if(q("#esc169fBoss"))q("#esc169fBoss").onclick=()=>{try{if(window.HZboss122)return HZboss122(v.bossReady[0])}catch(_){}try{HZparche122()}catch(_){}};
  view.querySelectorAll("[data-nv169f]").forEach(b=>b.onclick=()=>{open169f=+b.dataset.nv169f;screen169f();const f=view.querySelector('[data-nv169f="'+open169f+'"]');try{f&&f.focus()}catch(_){}});
  view.querySelectorAll("[data-ci169f]").forEach(b=>b.onclick=()=>{try{esc91169f().ciStart(b.dataset.ci169f)}catch(_){}});
  view.querySelectorAll("[data-dr169f]").forEach(b=>b.onclick=()=>{try{esc91169f().drill(+b.dataset.dr169f)}catch(_){}});
  setTimeout(()=>{try{const fr=focus169f&&q('[data-st169f="'+focus169f+'"] button:not([disabled])');(fr||q("#esc169fBoss")||q("#esc169fGo")).focus()}catch(_){}},30)}
document.addEventListener("keydown",e=>{try{if(e.key==="Escape"&&document.querySelector("#view .esc169f")){e.preventDefault();toWorld()}}catch(_){}},true);

const STEPS169f=40,clampStep169f=n=>Math.max(1,Math.min(STEPS169f,+n||1));
const STAGE169f={New:0,Seen:1,Practiced:2,Solid:3};
window.HZescalera=function(){openEsc169f(null)};
Object.assign(window.HZescalera,{flow:flowMode169f,open:openStep169f,openLevel:openEsc169f,mark:n=>{const v=nivel169f();return stepInfo169f(clampStep169f(n),v.marks,v.next-1).mark},next:()=>nivel169f().next,go:go169f,repaso:repaso169f,repasoGo:repasoGo169f,pace:pace169f,ans:ans169f,
  steps:()=>{const v=nivel169f();return (R169f.steps||[]).map(s=>stepInfo169f(s.n,v.marks,v.next-1))},
  chunkStage:s=>s in STAGE169f?STAGE169f[s]:Math.max(0,Math.min(3,+s||0)),
  addMarkSource:f=>{if(typeof f==="function"){SRC169f.push(f);dirty169f=true}},warnings:()=>warn169f.slice(),
  _t:{cc:cc169f,crit:crit169f,marks:marks169f,migrate:migrate169f,nivelOf:nivelOf169f,dirty:()=>{dirty169f=true},S:S169f,NOR:NOR169f,stage:stageOf169f}});
window.HZnivel=function(){try{const v=nivel169f();return Object.assign({},v,{crit:v.crit.slice()})}catch(_){return {n:1,sub:0,letter:"A",label:"Nivel 1A",full:"Nivel 1A · Primeros pasos",crit:[],L:1,bossReady:[],next:1}}};
window.HZstep169f=n=>{const v=nivel169f();return stepInfo169f(clampStep169f(n),v.marks,v.next-1)};

/* ---------------- wiring ---------------- */
function wire169f(){const B=window.HZbr90;if(!B||B.__w169f)return !!B;const a0=B.ans;
  B.ans=function(id,L,ok,kind,opts){let pre=null;try{pre=oldItem169f(id)}catch(_){}const r=a0.apply(this,arguments);try{ans169f(id,L,ok,kind,opts,pre)}catch(_){}return r};B.__w169f=1;return true}
/* Parche rank names read as Nivel (rank r = Nivel NOR[r]); every old rank gate is now a Nivel gate */
function rk169f(){try{const RK=window.HZparche122&&HZparche122.RK;if(!RK||RK.__169f)return;RK.forEach((x,r)=>{const n=NOR169f[r]||1,L=LV169f(n);x[0]="Nivel "+n;x[1]="Level "+n;x[3]=L.can_es||x[3];x[4]=L.can_en||x[4]});RK.__169f=1;
  const RN=window.HZparche122.rankName;window.HZparche122.rankName=fl=>{try{return "Nivel "+(2*Math.max(1,Math.min(5,+fl||1)))}catch(_){return RN(fl)}}}catch(_){}}
function boot169f(){if(!wire169f())return setTimeout(boot169f,400);rk169f();
  try{if(window.HZbus){HZbus.on("p122boss",()=>{dirty169f=true;setTimeout(()=>{try{const was=last169f,v=nivel169f();if(was&&(v.n>was.n||v.sub>was.sub))up169f(was,v);hud169f()}catch(_){}},60)})}}catch(_){}
  try{nivel169f();hud169f()}catch(_){}}
boot169f();
setInterval(()=>{try{if(typeof mode!=="undefined"&&mode==="world"){dirty169f=true;hud169f()}}catch(_){}},4000);
window.HZ169fok=1;
})();
