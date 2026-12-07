
/* ---------- 35. Pop quizzes at your level ----------
   Rina's surprise quiz, Profe Lucía's drill, the townspeople's quick questions and the side-mode quizzes all used to pick from
   any chapter. They now draw from what is open at your level, with due reviews mixed in, like the field monsters. */
const qlOpen=it=>it&&itemLv(it)<=curFL();
const qlPick=n=>{const p=(window.HZwildPool?HZwildPool(curFL()):[]).filter(qlOpen);const seen=p.filter(it=>st.seen[it.id]);return (seen.length>=n?seen:p).slice(0,n)};
igInspect=function(){const items=qlPick(3);if(items.length<3)return;sfx.enc();
  dialog([{who:"Doña Rina",t:"¡Mijo! Surprise quiz from your future suegra. Three questions, right here on the street. Ace all three for $50."}],()=>{startBattle({mode:"wild",ig:true,title:"La suegra's pop quiz · "+LVN[curFL()],items,requeue:false,atk:5});battle.foe={n:"Doña Rina",seed:4242,col:"#C0C4CC",boss:false};renderBattle()})};
const _alarmQ=alarmRed;alarmRed=function(){if((CHLV[17]||3)<=curFL())return _alarmQ.apply(this,arguments);
  const its=qlPick(2);if(its.length<2)return;held=null;P.moving=false;autoWalk=false;sfx.enc();
  dialog([{who:"Profe Lucía",t:"¡Simulacro sorpresa! Surprise drill, right here. Answer fast."}],()=>startBattle({mode:"wild",title:"Simulacro · "+LVN[curFL()],items:its,requeue:false,atk:6,qtime:12,foe:{n:"El Simulacro",seed:9177,col:"#DC2626",boss:false}}))};
const _npcQ=npcLesson;npcLesson=function(n,k){const fr=FRIENDS[n&&n.id];if(!fr||(CHLV[fr.ch]||1)<=curFL())return _npcQ.apply(this,arguments);
  const chs=Object.keys(CHLV).map(Number).filter(c=>CHLV[c]<=curFL()&&ITEMS.some(it=>it.ch===c));if(!chs.length)return _npcQ.apply(this,arguments);
  const keep=fr.ch;fr.ch=chs[(String(n.id).length*7+(k||0))%chs.length];try{return _npcQ.apply(this,arguments)}finally{fr.ch=keep}};
spPick=function(n,mode){const w3=weak3(),pool=spPool().filter(qlOpen);let src=pool;
  if(mode==="elite")src=pool.filter(i=>w3.includes(i.ch)||st.w[i.id]);if(mode==="boss")src=pool.filter(i=>w3.includes(i.ch)||st.w[i.id]||(st.hist[i.id]||"").endsWith("0"));if(src.length<n)src=pool;if(src.length<n)src=spPool();
  return src.map(i=>({i,w:(1.2-itemScore(i.id))+Math.random()})).sort((a,b)=>b.w-a.w).slice(0,n*3).map(x=>x.i).sort(()=>Math.random()-.5).slice(0,n)};
