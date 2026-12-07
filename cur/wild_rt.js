
/* ---------- 20. Field monsters test at your level ----------
   Questions come only from lessons open at your level (plus the survival kit). About 60% are from your current level
   and the rest review earlier levels. Beginners face fewer questions and weaker, more common monsters; higher levels
   bring longer fights, harder hits and rarer monsters. */
const WILDN={1:3,2:4,3:4,4:5,5:5},WILDATK={1:3,2:4,3:5,4:6,5:7};
const WILDRAR={1:{C:1,U:.15},2:{C:1,U:1,R:.2},3:{C:1,U:1,R:1,E:.3},4:{C:.7,U:1,R:1.3,E:.8},5:{C:.5,U:1,R:1.5,E:1.4}};
const itemOpen=it=>it&&(chOpen(it.ch)||EARLY.includes(it.lid));
const itemLv=it=>EARLY.includes(it.lid)?1:(CHLV[it.ch]||1);
function wildPool(fl){const open=ITEMS.filter(itemOpen);const seen=it=>st.seen[it.id]||st.stars[it.lid];
  const tier=a=>{const s=a.filter(seen);return s.length>=6?s:a};
  const cur=tier(open.filter(it=>itemLv(it)===fl)),low=tier(open.filter(it=>itemLv(it)<fl));
  const pick=a=>window.adaptivePick?adaptivePick(a):shuffle(a);
  const n=WILDN[fl]||4,nCur=low.length?Math.ceil(n*.6):n;
  const due=(typeof dueWounds==="function"?dueWounds():[]).map(id=>IBY[id]).filter(itemOpen);
  const out=shuffle(due).slice(0,fl<=1?1:2).concat(pick(cur).slice(0,nCur),pick(low),pick(cur)).filter((v,i,a)=>v&&a.indexOf(v)===i).slice(0,n);
  return out.length?out:shuffle(open).slice(0,n)}
window.HZwildPool=wildPool;
const _rollS=rollSpecies;
rollSpecies=function(){const w=WILDRAR[curFL()];if(!w)return _rollS();const f=featuredSp();
  const ws=SPECIES.map((s,i)=>i===GOLD_SP?0:RAR[s.r].w*(w[s.r]||0)*(i===f?3:1));const tot=ws.reduce((a,b)=>a+b,0);if(!tot)return _rollS();
  let r=Math.random()*tot;for(let i=0;i<ws.length;i++){if((r-=ws[i])<0)return i}return 0};
wildEncounter=function(){sfx.enc();const fl=curFL(),pool=wildPool(fl);
  const flash=document.createElement("div");flash.className="overlay";flash.style.background="#FFFFFF";flash.style.transition="opacity .4s";document.body.appendChild(flash);setTimeout(()=>{flash.style.opacity=0},80);setTimeout(()=>flash.remove(),500);
  const gold=Math.random()<.08*(1+modLv("treasure"));
  setTimeout(()=>{startBattle({mode:"wild",title:(gold?"¡Duende Dorado!":"El potrero")+" · "+LVN[fl],items:pool,requeue:false,atk:WILDATK[fl]||4,golden:gold,wildLv:fl});
    if(gold){battle.foe={n:"Golden Gremlin",seed:777,col:"#FFC93C",boss:false,sp:GOLD_SP};renderBattle();sfx.rank();toast("¡Un Duende Dorado! Triple pesos if you beat it.")}},220)};
