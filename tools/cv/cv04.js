/* cv04 Puerta: a new game leads to Emily's story, X does what the top bar says on the first press, Repaso finds what
   was played, a phrase batch is not lost, and a right greeting is never marked wrong. Two small repairs from play:
   quiet fishing is not a Spanish answer, and in Las Tierras A after an answer never drinks a tinto. */
const ID = "cv04", MARK = '<meta name="cv04" content="applied">';

const DOORS = [
  "window.HZcampana124=function(n){return open(n)};",
  'window.HZcampana124.repaso=function(){const n=curDay();if(!D()||partOf(n)===3||!repasoPlan(n).length)return false;openScreenSafe(()=>openStep(n,"repaso"));return true};',
  'window.HZcampana124.frases=function(){const n=curDay();return !!D()&&partOf(n)!==3&&!!NP(n).length&&!stepDone(n,"frases")};',
  /* part 1 of day 1 clears its list of steps when it ends, so a route left over from it counts as done */
  'window.HZcampana124.hecho=function(n,s){const r=S().days[n];return partOf(n)===3||!!(r&&r.st&&r.st[s])};',
  'window.HZcampana124.corto=function(){const n=curDay();if(!D()||repasoPlan(n).length||!shortCheck(n).q.length)return false;openScreenSafe(()=>openStep(n,"repaso"));return true};',
  /* phrases met but not due yet, least known first; a phrase with too few met beside it borrows its wrong options from the day, then from the course */
  'function shortCheck(n){const c=S(),met=Object.keys(c.seen).filter(okP).sort((a,b)=>(c.ok[a]||0)-(c.ok[b]||0)||(c.seen[a]<c.seen[b]?1:c.seen[a]>c.seen[b]?-1:0));',
  '  const day=met.concat(NP(n),LP(n)),pools=[met,day,D().phrases.map(p=>p.id)],avoid=new Set(),q=[];',
  '  for(const id of met){if(q.length===5)break;for(const pool of pools){const x=mkQ(id,pool,{pic:true,say:n>=4,avoid});if(x&&x.o.length>2){q.push(x);break}}}',
  '  sit166c(q);return {q,i:0,got:null,t0:Date.now(),pool:day,short:true}}'
].join("\n");

/* [label, anchor, replacement] */
const EDITS = [
  ["brief waits for the first job, then is Emily's offer",
    "if(a.brief===t)return false;",
    "if(a.brief===t)return false;if(window.HZcv04){if(HZcv04.hold())return false;if(HZcv04.offer()){a.brief=t;save();return true}}"],
  ["X with a dialog open, X while walking",
    'if(!S().enabled||mode!=="world"||dlgOpen)return false;',
    'if(S().enabled&&dlgOpen){advanceDlg();return true}if(!S().enabled||mode!=="world")return !!(window.HZcv04&&HZcv04.onScreen());if(window.HZcv04&&HZcv04.going(objective()))return true;'],
  ["X walks",
    "else if(o.npc){setNav({vida:true,npc:o.npc},o.subtitle)}else{open(journal);return true}return true}",
    "else if(o.npc){setNav({vida:true,npc:o.npc},o.subtitle)}else{open(journal);return true}if(st.nav&&navPath&&!autoWalk)nextMove();return true}"],
  ["no study offers before the first job",
    "if(!opts.length)return;DIR.lastNudge=Date.now();",
    "if(!opts.length||(window.HZcv04&&HZcv04.hold()))return;DIR.lastNudge=Date.now();"],
  ["the story of the day is not used up while held",
    "if(window.HZofferHold171a&&HZofferHold171a())return;st.ci.day=today;save();",
    "if(window.HZofferHold171a&&HZofferHold171a())return;if(window.HZcv04&&HZcv04.hold())return;st.ci.day=today;save();"],
  ["bar and X agree",
    'const q=E("almaMapQuest");if(!q)return;const o=objective(),line=o?',
    'const q=E("almaMapQuest");if(!q)return;const o=objective();if(window.HZcv04)HZcv04.bar(o,timeLabel()+" "+weather(),S().day);const line=o?'],
  ["te llevo walks",
    "{cp124:s,cpd:n}),l.place)}catch(_){return openScreenSafe(()=>openStep(n,s))}",
    "{cp124:s,cpd:n}),l.place)}catch(_){return openScreenSafe(()=>openStep(n,s))}if(window.HZcv04)HZcv04.walk();"],
  ["batch read back",
    "if(!CP.bs){CP.bs=batches(n);CP.bi=0}",
    'if(!CP.bs){CP.bs=batches(n);CP.bi=0}if(!stepDone(n,"frases")){const k=+DR(n).cvBi||0;if(k>CP.bi&&k<CP.bs.length)CP.bi=k}'],
  /* the short check of Repaso is extra practice, so its end leaves the day's own Repaso step open */
  ["batch kept in the day record, short check ends",
    'if(s==="frases"&&CP.bi+1<(CP.bs||[]).length){CP.bi++;CP.ph="cards";CP.chk=null;return render()}',
    'if(K&&K.short&&K.q.length){CP.nx=nextStep(n);CP.scr="between";return render()}if(s==="frases"&&CP.bi+1<(CP.bs||[]).length){CP.bi++;if(!stepDone(n,s)){DR(n).cvBi=CP.bi;try{save()}catch(_){}}CP.ph="cards";CP.chk=null;return render()}if(s==="frases")delete DR(n).cvBi;'],
  ["Repaso looks at what was played",
    'if(items.length<3){openScreen(()=>{view.innerHTML=`<div class="stack" style="text-align:center"><h1 class="pix" style="font-size:15px">Nada que repasar todavía</h1>',
    'if(items.length<3){if(window.HZcv04&&HZcv04.review())return;openScreen(()=>{view.innerHTML=`<div class="stack" style="text-align:center"><h1 class="pix" style="font-size:15px">Nada que repasar todavía</h1>'],
  ["story review can be opened",
    "route,state:()=>copy(S()),debug:{S,ORDERS,QUESTS_V,FOES,INTENTS,",
    "route,review:()=>open(nextReview),state:()=>copy(S()),debug:{S,ORDERS,QUESTS_V,FOES,INTENTS,"],
  ["story review asks what was met",
    " const s=S(),items=reviewItems(),last=reviewItem?.id;",
    " const s=S(),every=reviewItems(),met=every.filter(i=>Number(s.mem[i.id]?.heard)>0),items=met.length>1?met:every,last=reviewItem?.id;"],
  ["short check when nothing is due",
    'if(s==="repaso"){CP.ph="chk";CP.chk=buildRepaso(n)}',
    'if(s==="repaso"){CP.ph="chk";CP.chk=repasoPlan(n).length?buildRepaso(n):shortCheck(n)}'],
  ["short check says what it is",
    "Lo que toca repasar hoy, lo más olvidado primero. · What's due today, weakest first.",
    '${K.short?"Un repaso corto de lo que ya viste. · A short check on what you already met.":"Lo que toca repasar hoy, lo más olvidado primero. · What\'s due today, weakest first."}'],
  ["campaign doors", "window.HZcampana124=function(n){return open(n)};", DOORS],
  ["second chance: one right answer",
    'return mk("sit",dd,{cue:null,hide:false,sit:m==="sit"?sitAlt(p,q.sit):sitFor(p)})}',
    'if(window.HZcv04){dd=HZcv04.oneJob(p,dd,fresh.concat(stale),ph);if(dd.length<2)return null}return mk("sit",dd,{cue:null,hide:false,sit:m==="sit"?sitAlt(p,q.sit):sitFor(p)})}'],
  /* a caller that passes no pool only wants the situation text, so it still gets its question */
  ["first chance: one right answer",
    "if(!dd||dd.length<2)dd=(diff.length>=2?diff:fresh(pool)).slice(0,2);",
    "if(!dd||dd.length<2)dd=(diff.length>=2?diff:fresh(pool)).slice(0,2);if(window.HZcv04&&pool.length&&!cueFor(id)&&!(window.HZcue169d&&HZcue169d(p.es,id))&&!(o.audio&&has(p.es))){dd=HZcv04.oneJob(p,dd,diff,ph);if(dd.length<2)return null}"],
  ["fishing is not a Spanish answer",
    'reward(calm?3:7,0);L()?.remember?.("casa-pescar",true,en())}else f.last=',
    "reward(calm?3:7,0)}else f.last="],
  ["no tinto between questions",
    'id="tzFl" ${Z.fl>0&&Z.hp<maxHp()?"":"disabled"}>',
    'id="tzFl" ${Z.fl>0&&Z.hp<maxHp()&&!f.locked?"":"disabled"}>'],
  ["Continue after every answer",
    '${f.locked&&f.log&&!f.log.auto?`<button class="btn gold wide" data-next id="tzNext">Seguir · Continue</button>`:""}</div>',
    '${f.locked&&f.log?`<button class="btn gold wide" ${f.log.auto?\'aria-disabled="true"\':"data-next"} id="tzNext">Seguir · Continue</button>`:""}</div>'],
  /* after a right answer the next question comes by itself, so that Continue only holds the focus */
  ["focus on Continue",
    'const n=$t("#tzNext");if(n)n.onclick=()=>afterTurn();',
    'const n=$t("#tzNext");if(n){n.onclick=()=>{if(!f.log.auto)afterTurn()};try{n.focus({preventScroll:true})}catch(e){}}']
];

/* with no clue beside it the goal has the row to itself */
const CSS = `@layer hzfull{
#hzcvBar:not(:has(>[data-slot=clue]:not(:empty)))>[data-slot=goal]{max-width:78%!important}
#hzcvBar>[data-slot=goal] b{font-weight:750!important}
#tz-root #tzNext[aria-disabled=true]{opacity:.6!important}
}`;

const anchors = EDITS.map(e => e[1]);

function patch(html, o) {
  for (const [label, a, b] of EDITS) html = o.rep(html, a, b, label);
  o.style(ID, CSS);
  o.script(ID, o.read("cv04_rt.js"));
  o.log.edits = EDITS.length;
  return html;
}

module.exports = { patch, anchors, MARK };
