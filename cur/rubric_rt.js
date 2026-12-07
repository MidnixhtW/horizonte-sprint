
/* ---------- 22. Conversation rubric (CEFR + ACTFL) ----------
   Every battle answer and every Dilo tú build is logged with three things: right or wrong, whether it was unaided
   (Recall first, English hidden, or built yourself) and how fast it came.
   Moving up a level now takes the bosses AND three checks at your level: 85% accuracy, unaided recall, and speed.
   Levels you already reached are never taken away. */
const STG={0:["Etapa 0","A0 → A1","Novice-Low → Novice-Mid","Greet people, say who you are, ask for help and repetition, use polite formulas."],
 1:["Etapa 1","A1 Functional","Novice-Mid → Novice-High","Handle daily needs: order food and coffee, prices and time, family words, with memorized chunks."],
 2:["Etapa 2","A2 Conversation starter","Intermediate-Low","Ask and answer simple questions; talk about routines, plans and past events; ask people to repeat."],
 3:["Etapa 3","B1 Everyday conversation","Intermediate-Mid → High","Keep an everyday chat going across past, present and future; explain why; recover when stuck."],
 4:["Etapa 4","B2 Fluent costeño","Advanced-Low → Mid","Follow natural-speed coastal Spanish and talk about most topics with ease."],
 5:["Etapa 5","C1 Like you're at home","Advanced-High","Follow and join anything at the family table."]};
const RGATE={1:{acc:.85,un:.75,unN:15,ms:12000},2:{acc:.85,un:.75,unN:20,ms:10000},3:{acc:.85,un:.85,unN:25,ms:8000},4:{acc:.85,un:.85,unN:25,ms:7000}};
if(!st.rub)st.rub={e:[]};if(!st.prog.gate)st.prog.gate={};
if(st.prog.gateFloor==null){st.prog.gateFloor=Math.max(st.prog.lastFL||0,curFL());save()}
function rubLog(it,ok,un,ms){if(!it)return;st.rub.e.push({l:itemLv(it),k:EARLY.includes(it.lid)?1:0,ok:ok?1:0,u:un?1:0,ms:ms>0&&ms<60000?Math.round(ms):0});if(st.rub.e.length>500)st.rub.e.splice(0,st.rub.e.length-500);rubC=null}
let rubC=null;
function rubric(L){if(!rubC||rubC.n!==st.rub.e.length)rubC={n:st.rub.e.length,r:{}};if(rubC.r[L])return rubC.r[L];const g=RGATE[L]||RGATE[4],E=st.rub.e;
  const at=E.filter(e=>e.l===L).slice(-40),acc=at.length?at.filter(e=>e.ok).length/at.length:0;
  const un=E.filter(e=>e.u&&e.l<=L).slice(-Math.max(30,g.unN)),unv=un.length?un.filter(e=>e.ok).length/un.length:0;
  const sp=E.filter(e=>e.l===L&&e.ok&&e.ms&&!e.u).slice(-30).map(e=>e.ms).sort((a,b)=>a-b),med=sp.length?sp[Math.floor(sp.length/2)]:0;
  const r={acc:{v:acc,n:at.length,need:g.acc,minN:20,pass:at.length>=20&&acc>=g.acc},un:{v:unv,n:un.length,need:g.un,minN:g.unN,pass:un.length>=g.unN&&unv>=g.un},
   sp:{v:med,n:sp.length,need:g.ms,minN:10,pass:sp.length>=10&&med<=g.ms}};r.pass=r.acc.pass&&r.un.pass&&r.sp.pass;return rubC.r[L]=r}
function entry(){const E=st.rub.e.filter(e=>e.k).slice(-30);const v=E.length?E.filter(e=>e.ok).length/E.length:0;return{v,n:E.length,pass:E.length>=15&&v>=.85}}
function gateOK(L){if(st.prog.gate[L])return true;if(rubric(L).pass){st.prog.gate[L]=1;save();return true}return false}
const _curFLg=curFL;
curFL=function(){let fl=1;while(fl<5&&bossesAt(fl)>=NEED[fl]&&gateOK(fl))fl++;return Math.max(fl,st.prog.placed||0,st.prog.gateFloor||0)};
window.HZFL=curFL;window.HZrubric=rubric;
/* log battle answers */
const _ansR=answer;answer=function(k){const b=battle;let q=null,ms=0,un=false;try{if(b&&b.phase==="q"&&b.mode!=="medic"){q=b.queue[b.i];ms=b.qShown?Date.now()-b.qShown:0;
    const hid=document.body.classList.contains("hz-hideen")||(document.body.classList.contains("hz-noen")&&!document.body.classList.contains("hz-showen"));
    un=!!(q&&(q.recall||(hid&&ESRX.test(q.q||""))));if(b._lf===b.i)ms=0}}catch(e){}
  const r=_ansR.apply(this,arguments);try{if(q&&b.pick===k)rubLog(q.it,b.lastOk,un,un?0:ms)}catch(e){}return r};
/* log Dilo tú builds as unaided */
const _dtDone=dtDone;dtDone=function(){try{const lv=Math.max(1,curFL()),n=DT.rs.length;for(let i=0;i<n;i++)st.rub.e.push({l:lv,k:0,ok:i<DT.right?1:0,u:1,ms:0});rubC=null;save()}catch(e){}return _dtDone.apply(this,arguments)};
/* listen-first: at A2 and up, some Spanish prompts play their audio as the question appears (text stays visible) */
const LFP={2:.3,3:.4,4:.5,5:.5};
function lfReveal(){const b=battle;if(!b||b._lf!==b.i||b._lfShown)return;b._lfShown=true;clearTimeout(b._lfT);const s=view.querySelector(".slab.hz-lf");if(s)s.classList.remove("hz-lf")}
const _rbLF=renderBattle;renderBattle=function(){const r=_rbLF.apply(this,arguments);try{const b=battle,fl=curFL();
  if(b&&b.active&&b.phase==="q"&&b.mode!=="medic"){const q=b.queue[b.i];
    if(b._lfDone!==b.i){b._lfDone=b.i;b._lfShown=false;if(fl>=2&&q&&!q.recall&&ESRX.test(q.q||"")&&Math.random()<(LFP[fl]||0)){b._lf=b.i;b._lfShown=true;sayES(q.q)}}
    }}catch(e){}return r};
const _hzyLF=window.HZy;window.HZy=function(){const b=typeof battle!=="undefined"&&battle;if(b&&b._lf===b.i&&!b._lfShown&&b.phase==="q"){lfReveal();return}return _hzyLF.apply(this,arguments)};
/* readiness card in the menu */
const pct=v=>Math.round(v*100)+"%";
function rubRow(ok,label,val,need,how){return `<div class="row" style="gap:8px;align-items:flex-start"><span class="chip ${ok?"good":""}" style="min-width:26px;text-align:center">${ok?"✓":"·"}</span><div style="flex:1;min-width:0"><b>${label}</b> <span class="small">${val}</span><div class="small muted">${need}${how?" · "+how:""}</div></div></div>`}
const _rmR=renderMenu;renderMenu=function(){const r=_rmR.apply(this,arguments);try{const p=document.getElementById("pathBox");if(p&&!document.getElementById("rubBox")){
  const fl=curFL(),en=entry(),stg=fl===1&&!en.pass?0:fl,S=STG[stg],g=RGATE[fl],R=fl<5?rubric(fl):null,have=bossesAt(fl),need=NEED[fl];
  let h=`<div class="win stack" id="rubBox" style="gap:6px"><div class="row" style="justify-content:space-between;gap:6px;flex-wrap:wrap"><b>Conversación · ${S[0]}</b><span class="chip">${S[1]} · ACTFL ${S[2]}</span></div><div class="small">Can do: ${S[3]}</div>`;
  if(fl===1)h+=rubRow(en.pass,"Entrada (A0 → A1): survival kit",en.n?pct(en.v)+" of "+en.n:"not started","Goal 85% on at least 15 survival-kit answers","");
  if(R){h+=`<div class="small" style="margin-top:2px">To reach ${LVN[fl+1]}: ${Math.min(have,need)}/${need} bosses${st.prog.gate[fl]?" · checks passed ✓":" and these three checks"}</div>`;
    if(!st.prog.gate[fl]){h+=rubRow(R.acc.pass,"Accuracy at "+LVN[fl],R.acc.n?pct(R.acc.v)+" of last "+R.acc.n:"no answers yet","Goal 85% over at least 20 answers","");
    h+=rubRow(R.un.pass,"Unaided recall",R.un.n?pct(R.un.v)+" of "+R.un.n:"none yet","Goal "+pct(R.un.need)+" on at least "+R.un.minN,"Turn on Recall first in a battle, hide English (Y), build with Dilo tú");
    h+=rubRow(R.sp.pass,"Speed",R.sp.n?(R.sp.v/1000).toFixed(1)+" s typical":"no data yet","Goal "+(g.ms/1000)+" s or less on right answers","Stuck? Use a repair phrase, then answer")}}
  else h+=`<div class="small">Top level. Keep the streak alive at the family table.</div>`;
  p.insertAdjacentHTML("afterend",h+`</div>`)}}catch(e){}return r};
