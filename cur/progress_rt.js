/* ---------- 44. Progression, military style ----------
   Levels follow the ILR scale the US government uses (DLPT, OPI): 0+ memorized phrases, 1 survival, 1+ predictable
   conversations, 2 limited working proficiency, 2+ most work needs. The game can't run an OPI, so these are targets.
   1 The shop is open from day one, and every boss you beat opens two places in Cartagena (no single wall at the next level).
   2 One visible level: the top bar shows your ILR level; XP is your rank.
   3 Lighter 0+: reflexives and look-alike verbs move up to 1; a training session is 10 questions, the rest return by spacing.
   4 (route variety lives in section 42d: the chapter scene sits mid-chapter) */
LVES[1]="Frases de memoria";LVEN[1]="Memorized phrases";LVES[2]="Me defiendo";LVEN[2]="Survival: needs and courtesy";
LVES[3]="Conversación sencilla";LVEN[3]="Predictable conversations";LVES[4]="Uso diario y de trabajo";LVEN[4]="Limited working proficiency";
LVES[5]="Casi como en casa";LVEN[5]="Most work and social needs";
/* 1. unlocks */
const UNL44=["ct_torre","ct_kiosco","ct_bazurto","ct_sdomingo","ct_catedral","ct_bovedas","ct_muelle","ct_trinidad","ct_claver","ct_sanjorge","ct_castillo","lib","lounge","ct_popa","board","drill","studio","brief","comm","chapel","ct_teatro","ct_claustro"];
const bossCount44=()=>Object.keys(st.boss||{}).filter(k=>st.boss[k]).length;
const unlocked44=()=>new Set(["bx"].concat(UNL44.slice(0,bossCount44()*2)));
const _bo44=window.bOpen;window.bOpen=b=>{if(b&&unlocked44().has(b.id))return true;return _bo44(b)};
try{if(typeof bOpen!=="undefined")bOpen=window.bOpen}catch(e){}
/* tell the player what each boss opened */
if(!st.prog.unlSeen)st.prog.unlSeen=0;
setInterval(()=>{try{const n=Math.min(UNL44.length,bossCount44()*2);if(n>st.prog.unlSeen&&typeof mode!=="undefined"&&mode==="world"&&!dlgOpen){const fresh=UNL44.slice(st.prog.unlSeen,n).map(id=>(BUILD.find(b=>b.id===id)||{}).n).filter(Boolean);st.prog.unlSeen=n;save();if(fresh.length)toast("🔓 Se abrió · Now open: "+fresh.join(", "))}}catch(e){}},2000);
/* 2. the top bar shows the ILR level */
const _uh44=updHud;updHud=function(){const r=_uh44.apply(this,arguments);try{const e=document.getElementById("hLv");if(e)e.textContent=LVN[curFL()]||"ILR 0+"}catch(e){}return r};
/* 3. lighter first level and shorter sessions */
LATE["9D"]=2;LATE["9F"]=2;LATE["9G"]=2;
const _st44=startTraining;startTraining=function(lid){const its=ITEMS.filter(x=>x.lid===lid);if(its.length<=12)return _st44.apply(this,arguments);
  const P=it=>(window.recallP&&recallP(it.id))||0,seen=it=>!!(st.seen&&st.seen[it.id]);
  const pick=its.slice().sort((a,b)=>(seen(a)-seen(b))||(P(a)-P(b))||(Math.random()-.5)).slice(0,10);
  stopSpeak();startBattle({mode:"train",lid,ch:LBY[lid].ch,title:"Salón "+lid,items:shuffle(pick),requeue:true,atk:0,safe:true})};
RN=null;
