/* fx177h runtime (s150 algorithm pass): honest wrong options for La Campaña's 🎯 checks, 🔁 Repaso, 🔁 Otra oportunidad,
   the Árbol's ↩ ask-back turn and El Director's 💭 Recuerdo of a campaign phrase.
   Before: wrong options were phrases with a DIFFERENT function from the answer (a food line and a past-tense line for
   «Llegas a la casa. ¿Cómo saludas?»), so the right pick needed only the topic, and a right pick from memory is FSRS Good.
   Now, per question mode:
     🎧 ¿Qué oíste? (heard)   any met line may be wrong (only one line was heard); the most confusable come first:
                              same job, shared sounds and words, the tú / usted twin («Cuídese» / «Cuídate»).
     family line (cue)        never an answer the course lists for the same family line, never a K159a «also fits» reply;
                              against an elder (Rina, Tachi, Baye before day 23) the tú twin is a register miss and comes first;
                              then lines from the same tree (distract()'s rule), then confusable lines.
     situation (sit)          an elder in the prompt: only lines wrong for any elder (a tú line, a line for Emily / the cousins /
                              Tari, a line naming someone else). Otherwise only lines whose job clearly does not fit the prompt
                              (data/fx177h_acc.json «allow», «alt», «syn»); a prompt too vague to call anything wrong keeps the old picker.
     ¿Cómo se dice? (gloss)   never a line with the same meaning (syn, same English); confusable lines first.
     ↩ ask-back               another tree's ask-back, never a generic one («¿Y usted cómo está?» fits after any talk),
                              the most similar first («¿Cuál es su santo favorito?» for «¿Cuál es su comida favorita…?»);
                              to an elder, the course's tú ask-backs («¿Y tú?») are wrong by register.
   Among met lines, the ones the game rates weaker (HZfsrs120) come first: a line he knows cold is ruled out without
   knowing the answer. His own past mix-ups (a wrong pick in the day logs) come back first when still wrong for this moment.
   Ranked, then the top is sampled with a seeded jitter so the same two never become a memorised pair.
   When fewer than two lines pass, the old picker runs (never worse than before). Grades, XP and «same progress» are untouched.
   One shared scope: every top-level name ends in 177h. No Math.random: own xorshift seeded once at load (like s154).
   Save: st.p122.campana.f177h = {v:1} (additive marker; {off:1} there turns the step off for that save). */
(function(G){
"use strict";
const ON177h=true;   /* kill switch: false = every caller keeps its old picker */
const N177h=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\[[^\]]*\]/g," ").replace(/[¿?¡!.,;:«»"()…]/g," ").replace(/\s+/g," ").trim();
const EN177h=t=>N177h(String(t||"").replace(/\([^)]*\)/g," "));
const near177h=(a,b)=>{const x=" "+N177h(a)+" ",y=" "+N177h(b)+" ";return x===y||(x.trim()!==""&&y.trim()!==""&&(x.includes(y)||y.includes(x)))};
const STOP177h=new Set("el la los las un una y de que en a me te se lo le por con es mi tu su no si o al del pero ya mas muy yo".split(" "));
const tri177h=t=>{const s=" "+N177h(t)+" ",o=new Set();for(let i=0;i+3<=s.length;i++)o.add(s.slice(i,i+3));return o};
const wd177h=t=>new Set(N177h(t).split(" ").filter(w=>w&&!STOP177h.has(w)).map(w=>w.slice(0,5)));
function ov177h(a,b,dice){let n=0;a.forEach(x=>{if(b.has(x))n++});const d=dice?(a.size+b.size):(a.size+b.size-n);return d?(dice?2*n/d:n/d):0}
/* lexical / sound confusability in [0,1]: character trigrams (repite / repites, cuídese / cuídate) and shared content words */
const sim177h=(a,b)=>.6*ov177h(tri177h(a),tri177h(b),1)+.4*ov177h(wd177h(a),wd177h(b),0);
const lenSim177h=(a,b)=>{const x=N177h(a).split(" ").length,y=N177h(b).split(" ").length;return Math.min(x,y)/Math.max(x,y,1)};

/* make(env): env = {phrases:[...], trees:[...], acc:{...}, K:[K159a kinds], met(id), day(), rnd(), conf(es)->Set of N177h picks}.
   Pure: the page builds env from window, the tests from data/mi_espanol.json. */
function make177h(env){
  const A=env.acc||{},BY={},TREEOF={},CUEANS={},SYN={},ALT=A.alt||{},ALLOW=A.allow||{},CON=A.contrast||{};
  const NOTTU=new Set(A.notTu||[]),ELD=new Set(A.elder||[]),ABGEN=new Set((A.abGeneric||[]).map(N177h));
  const WHO=(A.sitWho||[]).map(([re,w])=>[new RegExp(re,"i"),w]);
  (env.phrases||[]).forEach(p=>{BY[p.id]=p});
  const PN={};(env.phrases||[]).forEach(p=>{PN[N177h(p.es)]=p.id});
  (A.syn||[]).forEach(g=>g.forEach(a=>g.forEach(b=>{if(a!==b)(SYN[a]=SYN[a]||new Set()).add(b)})));
  /* which trees a phrase answers in, and every answer the course lists for one family line (by its text) */
  (env.trees||[]).forEach(t=>{(t.questions||[]).forEach(q=>{const k=N177h(q.es),S=CUEANS[k]=CUEANS[k]||new Set();
      (q.answers||[]).forEach(a=>{const n=N177h(a.es);S.add(n);const id=a.phrase||PN[n];if(id)(TREEOF[id]=TREEOF[id]||new Set()).add(t.id)})});
    (t.curveballs||[]).forEach(c=>{const id=c.move&&PN[N177h(c.move.es)];if(id)(TREEOF[id]=TREEOF[id]||new Set()).add(t.id)})});
  const day=()=>{try{return +env.day()||1}catch(_){return 1}};
  const isEld=w=>!!w&&(w==="elder"||(ELD.has(w)&&!(w==="baye"&&day()>=(A.bayeTuDay||23))));
  const hear=p=>/you.ll hear/i.test(p.en||"");
  const tuOnly=p=>p.reg==="tú"&&!NOTTU.has(p.id)&&!hear(p);
  const fns=p=>[p.fn].concat(ALT[p.id]||[]);
  const PEER=new Set(A.peer||[]),NAMES={rina:/\bRina\b/i,baye:/\bBaye\b/i,tachi:/\bTachi\b/i};
  /* wrong to say to this elder whatever the job: a tú line (the course's usted rule), a line meant for Emily / the cousins / Tari,
     or (named elder) a line that names another family member */
  const elderWrong=(p,d,who)=>{if(!isEld(who)||hear(d))return false;if(p.reg!=="tú"&&tuOnly(d))return true;if(PEER.has(d.who))return true;
    if(NAMES[who])return Object.keys(NAMES).some(k=>k!==who&&NAMES[k].test(d.es));return false};
  const sitWho=sit=>{const t=sit&&sit[0]||"";for(const [re,w] of WHO)if(re.test(t))return w;return null};
  const isSyn=(a,b)=>!!(SYN[a]&&SYN[a].has(b));
  const sameMean=(p,d)=>isSyn(p.id,d.id)||(EN177h(p.en)!==""&&EN177h(p.en)===EN177h(d.en));
  const alsoFits159=(cue,d)=>{const K=env.K||[];const s=String(cue||"").replace(/[«»]/g,"").trim();
    for(const k of K){try{if(k.q.test(s)&&!(k.nq&&k.nq.test(s))&&k.a.test(String(d.es||"").trim()))return true}catch(_){}}return false};
  /* «also correct here»: true = d may NOT be shown as wrong for target p in this moment */
  function accepts(p,d,mode,ctx){
    if(!d||d.id===p.id||near177h(d.es,p.es))return true;
    const regX=elderWrong(p,d,ctx.who);   /* wrong for this elder whatever the job (register, a peer's line, another name) */
    if(mode==="heard")return false;
    if(hear(d))return true;   /* a line only the family says («¡Come más, mijo!») is no option for what YOU say */
    if(mode==="gloss")return sameMean(p,d);
    if(mode==="cue"){const S=CUEANS[N177h(ctx.cue&&ctx.cue.es)];if(S&&S.has(N177h(d.es)))return true;
      if(regX)return false;
      if(alsoFits159(ctx.cue&&ctx.cue.es,d)||sameMean(p,d))return true;
      if(fns(d).some(f=>fns(p).indexOf(f)>=0)){const T=TREEOF[p.id],U=TREEOF[d.id];return !(T&&U&&[...U].some(x=>T.has(x)))}   /* same job: only another question's answer in the same tree */
      return false}
    /* sit */
    if(isEld(ctx.who))return !regX;
    if(sameMean(p,d))return true;
    const al=ALLOW[p.fn];if(!al||!al.length)return true;
    if(fns(d).some(f=>fns(p).indexOf(f)>=0))return true;
    if(!fns(d).every(f=>al.indexOf(f)>=0))return true;
    if(p.fn==="ask-back"&&/\?/.test(d.es))return true;
    return false}
  /* a line he already knows cold is ruled out without knowing the answer: met lines the game rates weaker come first */
  const weakOf=id=>{if(!env.met||!env.met(id))return 0;let r=null;try{r=env.rnow?env.rnow(id):null}catch(_){r=null}return r==null?.3:.6*(1-Math.max(0,Math.min(1,r)))};
  const share=(p,d)=>fns(d).some(f=>fns(p).indexOf(f)>=0);
  function score(p,d,mode,ctx,cf){const met=(env.met&&env.met(d.id)?.5:0)+weakOf(d.id),same=share(p,d)?1:0,sm=sim177h(p.es,d.es),boost=cf&&cf.has(N177h(d.es))?3:0;
    const regX=elderWrong(p,d,ctx.who)?1:0,j=env.rnd()*.8,av=ctx.avoid&&ctx.avoid.has(d.id)?-3:0;
    if(mode==="heard")return 2*same+2*sm+.5*lenSim177h(p.es,d.es)+met+(d.reg===p.reg?.3:0)+(isSyn(p.id,d.id)?1.5:0)+boost+j+av;
    if(mode==="gloss")return 2*same+2*sm+.5*lenSim177h(p.es,d.es)+met+boost+j+av;
    if(mode==="cue"){const T=TREEOF[p.id],U=TREEOF[d.id],tr=T&&U&&[...U].some(x=>T.has(x))?1:0;return 2.5*regX+1.2*tr+same+1.5*sm+met+boost+j+av}
    if(isEld(ctx.who))return 2*same+1.5*sm+met+(isSyn(p.id,d.id)?1:0)+(p.reg!=="tú"&&tuOnly(d)?.5:0)+boost+j+av;
    const cn=(CON[p.fn]||[]).indexOf(d.fn)>=0?.8:0;return cn+met+boost+j+av}   /* generic situation: no word likeness across jobs (it would pull in lines that also fit) */
  /* pick(id, ids, ctx): ctx = {mode:"cue"|"heard"|"sit"|"gloss", cue:{who,es}, sit:[es,en], who, avoid:Set}. Returns 2 ids or null. */
  function pick(id,ids,ctx){ctx=Object.assign({},ctx||{});const p=BY[id];if(!p)return null;
    if(!ctx.who)ctx.who=ctx.mode==="cue"?(ctx.cue&&ctx.cue.who)||null:ctx.mode==="sit"?sitWho(ctx.sit):null;
    if(ctx.mode==="sit"&&!isEld(ctx.who)&&!(ALLOW[p.fn]||[]).length)return null;   /* prompt too vague to call anything wrong: old picker */
    const cf=env.conf?env.conf(p.es):null,seen=new Set(),L=[];
    (ids||[]).forEach(x=>{if(seen.has(x))return;seen.add(x);const d=BY[x];if(d&&!accepts(p,d,ctx.mode,ctx))L.push([score(p,d,ctx.mode,ctx,cf),x])});
    L.sort((a,b)=>b[0]-a[0]);const out=[],dup=x=>out.some(y=>near177h(BY[y].es,BY[x].es)||N177h(BY[y].es)===N177h(BY[x].es));
    /* review fix: to an elder in a family line, at most ONE wrong option is wrong only by register / addressee when another honest
       option exists, so knowing «usted with elders» alone never answers the check (it would be graded as recall of the line) */
    const rx=x=>ctx.mode==="cue"&&elderWrong(p,BY[x],ctx.who);
    for(const [,x] of L){if(out.length>=2)break;if(dup(x))continue;if(out.length===1&&rx(out[0])&&rx(x)&&L.some(([,y])=>y!==out[0]&&!rx(y)&&!dup(y)))continue;out.push(x)}
    return out.length>=2?out:null}
  /* ask-back turn: right = {es}, others = [{es,en}] from other trees, who = the person you ask. Another tree's topic question is
     wrong here, a generic one never (it fits after any talk). To an elder, a tú ask-back from the course («¿Y tú?», «¿Cómo te fue
     hoy?») is wrong by register and comes first. */
  function ab(right,others,who){const r=N177h(right.es),u=new Set([r]),L=[],eld=isEld(who);
    const add=(o,b)=>{const n=N177h(o.es);if(!n||u.has(n)||near177h(o.es,right.es))return;u.add(n);L.push([b+1.5*sim177h(right.es,o.es)+.5*lenSim177h(right.es,o.es)+env.rnd()*.8,{es:o.es,en:o.en}])};
    if(eld&&!/\b(t[uú]|te|ti)\b/i.test(N177h(right.es)))(env.phrases||[]).forEach(p=>{if(p.fn==="ask-back"&&tuOnly(p)&&String(p.es).indexOf("[")<0)add(p,1)});
    (others||[]).forEach(o=>{if(!ABGEN.has(N177h(o.es)))add(o,0)});   /* the old framing (another tree's topic), minus the generic ones */
    L.sort((a,b)=>b[0]-a[0]);const out=L.slice(0,2).map(x=>x[1]);return out.length>=2?out:null}
  /* El Director's 💭 Recuerdo of a campaign phrase: voiced = «Escucha: ¿cuál es?» (heard), else «¿Cómo se dice? · English» (gloss) */
  function cpOpts(P,voiced){const pool=(env.phrases||[]).filter(x=>x.id!==P.id&&x.es&&String(x.es).indexOf("[")<0).map(x=>x.id);
    const dd=pick(P.id,pool,{mode:voiced?"heard":"gloss"});if(!dd)return null;
    const o=[{es:String(P.es||"").replace(/\[[^\]]*\]/g,"…"),ok:true}].concat(dd.map(x=>({es:BY[x].es,ok:false})));
    for(let i=o.length-1;i>0;i--){const j=Math.floor(env.rnd()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o}
  return {pick,ab,cpOpts,accepts,score,sitWho,isEld,sameJob:(id,did)=>!!(BY[id]&&BY[did]&&share(BY[id],BY[did])),elderWrong:(id,did,who)=>!!(BY[id]&&BY[did]&&elderWrong(BY[id],BY[did],who))}}

/* ---------- page install ---------- */
if(G&&G.document){
  let RS177h=(Date.now()^0x51ed27a3)>>>0||1;const rnd177h=()=>{RS177h^=RS177h<<13;RS177h>>>=0;RS177h^=RS177h>>>17;RS177h^=RS177h<<5;RS177h>>>=0;return RS177h/4294967296};
  const st177h=()=>{try{return typeof st!=="undefined"&&st?st:null}catch(_){return null}};
  const camp177h=()=>{const s=st177h();try{const c=s&&s.p122&&s.p122.campana;if(c&&(!c.f177h||typeof c.f177h!=="object"))c.f177h={v:1};return c||null}catch(_){return null}};   /* additive marker */
  let CF177h=null,CFK177h="";
  const conf177h=es=>{const c=camp177h();if(!c||!c.days)return null;let k=0;for(const d in c.days)k+=((c.days[d]&&c.days[d].log)||[]).length;
    if(!CF177h||CFK177h!==String(k)){CF177h={};CFK177h=String(k);for(const d in c.days)((c.days[d]&&c.days[d].log)||[]).forEach(e=>{if(e&&e.ok===false&&e.es&&e.pk&&e.pk!==e.es){const t=N177h(e.es);(CF177h[t]=CF177h[t]||new Set()).add(N177h(e.pk))}})}
    return CF177h[N177h(es)]||null};
  let E177h=null,ED177h=null;
  const eng177h=()=>{const d=G.HZmi124;if(!d||!d.phrases)return null;if(E177h&&ED177h===d)return E177h;ED177h=d;
    E177h=make177h({phrases:d.phrases,trees:d.trees||[],acc:G.FX177H_ACC||{},K:G.HZaltKinds159a||[],rnd:rnd177h,conf:conf177h,
      met:id=>{const c=camp177h();return !!(c&&c.seen&&c.seen[id])},
      rnow:id=>{try{const F=G.HZfsrs120;return F&&F.Rnow?F.Rnow("cp:"+id):null}catch(_){return null}},
      day:()=>{try{const t=G.HZcampana124&&G.HZcampana124.today&&G.HZcampana124.today();return t&&t.day||1}catch(_){return 1}}});return E177h};
  const on177h=()=>{if(!ON177h)return false;const c=camp177h();return !(c&&c.f177h&&c.f177h.off)};
  const safe177h=f=>function(){try{if(!on177h())return null;const e=eng177h();return e?f(e,...arguments):null}catch(_){return null}};
  G.HZfx177h={on:on177h,ON:ON177h,
    pick:safe177h((e,id,ids,ctx)=>e.pick(id,ids,ctx)),
    ab:safe177h((e,right,others,who)=>e.ab(right,others,who)),
    cpOpts:safe177h((e,P,voiced)=>e.cpOpts(P,!!voiced)),
    engine:()=>eng177h()};
  try{camp177h()}catch(_){}
}
if(typeof module!=="undefined"&&module.exports)module.exports={make177h,sim177h,near177h,N177h};
})(typeof window!=="undefined"?window:null);
