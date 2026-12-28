/* arteLevel: graded answers of the new layers (Barrio, Vida, Casa) reach La escalera / Nivel through HZbr90.ans, the path every other answer takes.
   Sent:  café trays, market baskets (when paid), recipes, Barrio scenes and their recall, Barrio duel questions, fight intents.
   Never sent: dialogues where every reply is accepted, haggling, the report to the priest, fishing, chats, and «Dialogar» while the fight has no verdict of its own (arteUI adds one: then a talk behind the shield is a miss).
   Kinds: recent (first meeting with a line: never proof), cold (met before, Spanish only) or help (English or hint seen for that line in the last 20 min, a retry, a slip, an acceptable reply that is not
          the one the goal asks for). Never audio: no new screen hides the text.
   Ids:   two letters + ":" + the Spanish line, so the ladder can read which step the line belongs to. A scene and its recall share one id.
   Gate:  one record per line every 20 minutes; after a miss, one right retry is let through as help.
   Saves: nothing is read from old progress. New key st.lv186 = {h:{id:time English or hint was last seen}}, pruned after 20 minutes.
   Anchors go through rep() exactly once. Refuses to apply twice. Exports patch(s). Usage: node tools/arte/arteLevel.js in.html out.html */
const fs = require('fs');
const MARK = '<meta name="arteLevel" content="applied">';

/* level 1-5 as in the coach: 1 = Nivel 1-2, 2 = Nivel 3-4, 3 = Nivel 5-6 (pasts), 4 = Nivel 7-8 (mood, double pronouns), 5 = Nivel 9-10 */
const LEVELS = {
  /* [level, options]. Items are picked from printed names, so a line that can be copied word by word is worth fewer options. */
  cafe: { unsweet: [1, 4], milky: [1, 4], water: [1, 3], two: [1, 4], bread: [1, 4], sweet: [1, 3], water2: [1, 4], one: [2, 4] },
  market: { main: [1, 3], side: [1, 3] },
  recipe: { arepa: [1, 2], pescado: [1, 2], huevo: [2, 2] },
  /* by the reply the goal asks for, chapter:step */
  scene: {
    'arrival:0': 2, 'arrival:1': 1, 'arrival:2': 3, 'names:0': 2, 'names:1': 1, 'names:2': 2,
    'market:0': 3, 'market:1': 3, 'market:2': 1, 'kindness:0': 2, 'kindness:1': 1, 'kindness:2': 2,
    'church:0': 2, 'church:1': 3, 'church:2': 2, 'final:0': 2, 'final:1': 4, 'final:2': 2
  },
  /* by position in the question list */
  duel: [1, 2, 1, 1, 2, 1, 1, 3, 2, 1, 4],
  intent: { charge: 3, guard: 2, open: 3 }
};

const RT = String.raw`(function(){
"use strict";
if(window.HZlv186)return;
const T=__LEVELS__,WIN=12e5,last={};
const now=()=>Date.now();
const clean=t=>String(t||"").replace(/[«»"]/g,"").replace(/\s+/g," ").trim();
const near=t=>!!t&&Math.abs(now()-t)<WIN;
function H(){let s=st.lv186;if(!s||typeof s!=="object"||Array.isArray(s))s=st.lv186={h:{}};if(!s.h||typeof s.h!=="object"||Array.isArray(s.h))s.h={};return s.h}
/* English or a hint is on screen for this line */
function see(id){try{const h=H(),old=h[id];if(old&&Math.abs(now()-old)<2e4)return;for(const k in h)if(!near(h[k]))delete h[k];h[id]=now();save()}catch(_){}}
/* last time the ladder logged this line (saved with the game, so a reload does not reopen it) */
const asked=id=>{try{const r=st.rb169f&&st.rb169f.it&&st.rb169f.it[id];return r&&r.la||0}catch(_){return 0}};
function put(id,L,ok,help,opts){try{
  if(!window.HZbr90)return "";ok=!!ok;let kind=help||near(H()[id])||glossed()?"help":"cold";
  const la=asked(id);if(kind==="cold"&&!la)kind="recent";
  if(near(la)){if(!(ok&&last[id]===0))return "";kind="help"}
  last[id]=ok?1:0;HZbr90.ans(id,L,ok,kind,opts);return kind}catch(_){return ""}}
/* the older gloss pass may add English under a line or a choice of these screens */
const glossed=()=>{try{return [...document.querySelectorAll('#hzr :is(.hzr-line,.hzr-options,.vida-line,.vida-items,.vida-intent,.casa-dialogue h2,.casa-ingredients) :is(.hz-gl,.hz-en,.en154)')].some(e=>e.getClientRects().length&&e.textContent.trim())}catch(_){return false}};
const target=n=>(n.options.find(o=>o[2]===1)||[""])[0];
const sid=n=>"bs:"+clean(target(n)),line=(p,t)=>p+":"+clean(t);
window.HZlv186={put,see,levels:T,id:line,sceneId:sid,
  /* 1 = what the goal asks for, 2 = accepted but something else, 0 = does not fit. Two accepted replies out of three leave a coin toss. */
  scene(key,n,o,help){const ok=n.options.filter(x=>x[2]>0).length;if(ok>=n.options.length)return "";return put(sid(n),T.scene[key]||1,o[2]>0,help||o[2]===2,ok>1?2:n.options.length)},
  duel(i,q,ok,help){return put(line("bd",q.line),T.duel[i]||1,ok,help,q.opts.length)},
  cafe(o,ok,help){const v=T.cafe[o.id]||[1,3];return put(line("vc",o.line),v[0],ok,help,v[1])},
  /* Pagar only opens on a right basket: anything bought that was not asked for is the miss */
  slip(b,k,text){if((b.cart[k]||0)>=(b.need[k]||0)){b.sl=(b.sl||0)+1;see(line("vm",text))}},
  market(b,text,help){const v=T.market[b.side?"side":"main"],n=b.sl||0;return put(line("vm",text),v[0],n<2,help||n>0,v[1])},
  /* have = ingredients in stock (the others cannot be picked): no choice left, or the right one missing, says nothing */
  recipe(x,sel,have,help){if(sel.length!==x.needs.length||have.length<=x.needs.length||!x.needs.every(k=>have.includes(k)))return "";
    const v=T.recipe[x.id]||[1,2];return put(line("vr",x.line),v[0],x.needs.every(k=>sel.includes(k)),help,v[1])},
  /* the move answers the line. good = the fight's own verdict, when it gives one; without it talking fits every turn and says nothing */
  intent(i,text,move,help,good){if(good==null){if(move==="parley")return "";good=i==="charge"?move==="guard"||move==="dodge":i==="guard"?move==="focus":move==="strike"}return put(line("vf",text),T.intent[i]||1,good,help,2)}};
})();`;

const EDITS = [
  /* Barrio: scene */
  ['page="scene";const a=scene,nd=c.node,n=a.n;', 'page="scene";const a=scene,nd=c.node,n=a.n;if(a.show||a.hint)HZlv186.see(HZlv186.sceneId(nd));'],
  ['a.answer=o;a.attempts++;', 'a.answer=o;a.attempts++;HZlv186.scene(c.key,nd,o,a.assisted||a.show||a.hint||a.attempts>1);'],
  /* Barrio: recall of a scene */
  ['page="recall";const r=review,n=r.n;', 'page="recall";const r=review,n=r.n;if(r.show||r.hint)HZlv186.see(HZlv186.sceneId(n));'],
  ['r.answer=i;putMem(', 'r.answer=i;HZlv186.scene(r.key,n,o,r.show||r.hint);putMem('],
  /* Barrio: duel */
  ['page="duel";const b=combat,q=b.question,', 'page="duel";if(combat.show||combat.hint)HZlv186.see(HZlv186.id("bd",combat.question.line));const b=combat,q=b.question,'],
  ['b.answer=i;resolveFight(b,o.ok);', 'b.answer=i;HZlv186.duel(DUEL_QUESTIONS.indexOf(q),q,o.ok,b.show||b.hint);resolveFight(b,o.ok);'],
  /* Vida: café */
  ['if(!o)return endCafe(b);', 'if(!o)return endCafe(b);if(!done&&(english()||hintShown))HZlv186.see(HZlv186.id("vc",o.line));'],
  ['remember(o.id,ok,english()||hintShown);', 'HZlv186.cafe(o,ok,english()||hintShown);remember(o.id,ok,english()||hintShown);'],
  /* Vida: market */
  ['ready=match&&sum<=b.budget;', 'ready=match&&sum<=b.budget;if(english()||hintShown)HZlv186.see(HZlv186.id("vm",line));'],
  ['a["buy-"+k]=()=>{', 'a["buy-"+k]=()=>{HZlv186.slip(b,k,line);'],
  ['remember("market",true,english());', 'HZlv186.market(b,line,english()||hintShown);remember("market",true,english());'],
  /* Vida: fight */
  ['i=INTENTS[intent(b)],result=b.finished;', 'i=INTENTS[intent(b)],result=b.finished;if(!b.last&&(english()||hintShown))HZlv186.see(HZlv186.id("vf",i.es));'],
  ['remember("intent-"+i,', 'HZlv186.intent(i,INTENTS[i].es,move,english()||hintShown,b.last&&b.last.ok);remember("intent-"+i,'],
  /* Casa: recipes */
  ['let x=recipe;if(!x)return cooking();', 'let x=recipe;if(!x)return cooking();if(en())HZlv186.see(HZlv186.id("vr",x.line));'],
  ['a.cook=()=>{', 'a.cook=()=>{HZlv186.recipe(x,selected,Object.keys(data.items).filter(k=>S().inv[k]>0),en());']
];
function rep(s, a, b) {
  const i = s.indexOf(a), k = i < 0 ? 0 : s.indexOf(a, i + 1) < 0 ? 1 : 2;
  if (k !== 1) throw new Error('arteLevel: anchor matched ' + (k > 1 ? 'more than once' : '0x') + ' (want 1): ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
const runtime = () => RT.replace('__LEVELS__', () => JSON.stringify(LEVELS));
function patch(s) {
  if (s.includes(MARK) || s.includes('<script id="arteLevel_rt">')) throw new Error('arteLevel already applied');
  const rt = runtime(); new Function(rt);
  /* the layer scripts are the only place these anchors may match */
  const i = s.indexOf('<script id="hzr-runtime">'), j = s.indexOf('<script id="arte-runtime">');
  if (i < 0 || j < i) throw new Error('arteLevel: the layer scripts are not where they were');
  let t = s.slice(i, j);
  for (const [a, b] of EDITS) t = rep(t, a, b);
  return rep(s.slice(0, i), '</head>', MARK + '\n</head>') + '<script id="arteLevel_rt">\n' + rt + '\n</script>\n' + t + s.slice(j);
}
module.exports = { patch, MARK, EDITS, LEVELS, runtime };
if (require.main === module) {
  const [, , f, o] = process.argv; if (!f || !o) throw new Error('usage: node tools/arte/arteLevel.js in.html out.html');
  const s = fs.readFileSync(f, 'utf8'), r = patch(s); fs.writeFileSync(o, r);
  console.log('arteLevel ok: ' + EDITS.length + ' anchors; ' + s.length + ' -> ' + r.length);
}
