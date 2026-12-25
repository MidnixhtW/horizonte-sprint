/* fx169d runtime (s169 overhaul, package d: the 4-stage learning loop). See tools/fx169d.js.
   One shared scope: every top-level name ends in 169d (the IIFE keeps the rest private). No chance, no timers for the player,
   nothing leaves the page. Every scene that runs through the classic scene runner (SCN + HZscnPost) gets:
     1 Scaffold & Reveal  up to 3 new chunks (the player's own reply lines), each with the Spanish (verb endings marked), the natural
                          English, a word-by-word line and a one-line tip. Shown chunks become 👀 Visto.
     2 Guided recognition merged into the scene (user, s169: no extra screens): its first rounds ask only the shown lines, Y = English.
     3 The scene          only rounds whose chunk was shown, plus up to 2 interleaved chunks you already know (or that you missed).
     4 Miss drilling      a missed chunk comes back 2 rounds later in the same scene (or in the next scene).
   Marks are La escalera's four marks: · Por delante, 👀 Visto, ✓ Lo entiendes, ★ Lo dominas (rubric169 3.5/3.6):
     Visto = shown; Lo entiendes = 3+ weighted right answers that are not "recent" and chance-corrected accuracy >= .5 over the
     last 10; Lo dominas = review stage 3+ on the Babbel ladder (right after a 4-day gap). A miss never lowers a mark or a stage.
   Store: st.ml169 = {v:1, c:{key:{f,b,g,r,h,t,d,nx,w}}, n, q:[{k,sk,ri,due}]} (small and named so package f can take it over).
   Answers go to La escalera through the game's own log (HZbr90.ans); this file keeps no proof counts. */
(function(){
"use strict";
if(window.HZ169dok)return;
const DATA169d=__DATA169d__;
const ESC169d=(function(){__ESC169d__
  const B="(?:(?<=\\p{L})(?!\\p{L})|(?<!\\p{L})(?=\\p{L}))";
  return ESC.map(b=>b[2]?new RegExp(b[2].source.split("\\b").join(B).split("\\w").join("\\p{L}"),"u"):null)})();
const DAY169d=864e5,RECENT169d=20*6e4,IVL169d=[1,1,4,7,14,60,180];
const MARK169d=[["·","Por delante","ahead"],["👀","Visto","seen"],["✓","Lo entiendes","understood"],["★","Lo dominas","owned"]];
const clipOf169d=t=>{try{return window.HZcp169d?HZcp169d.clip(t):(window.HZvoiced&&HZvoiced(t)?t:null)}catch(_){return null}};
const esc169d=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const key169d=t=>String(t||"").toLowerCase().replace(/[¿?¡!.,;:«»"'()…]/g," ").replace(/\s+/g," ").trim().slice(0,80);
const day169d=t=>{const d=new Date(t==null?Date.now():t),z=n=>(n<10?"0":"")+n;return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())};
const hash169d=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const order169d=(arr,salt)=>arr.map((x,i)=>[hash169d(salt+"|"+i),x]).sort((a,b)=>a[0]-b[0]).map(p=>p[1]);
const DK169d={};Object.keys(DATA169d).forEach(k=>{DK169d[key169d(k)]=DATA169d[k]});
const taxi169d=ok=>{const m=/^Lléveme (al|a la) (.+), por favor\.$/.exec(String(ok||""));return m?{en:"Take me to the "+m[2]+", please.",lit:"take-me "+(m[1]==="al"?"to-the":"to the")+" "+m[2]+", for favor.",tip:"«Lléveme a…» with usted is how you give a taxi driver a destination.",v:[["Lléveme","e"]]}:null};
const info169d=r=>{const d=DATA169d[r.ok]||DK169d[key169d(r.ok)]||taxi169d(r.ok)||null;let en=d&&d.en;
  if(!en){try{en=(window.HZGL&&HZGL.line&&HZGL.line(r.ok))||""}catch(_){en=""}}
  return{en:en||"",lit:(d&&d.lit)||"",tip:(d&&d.tip)||r.why||"",v:(d&&d.v)||[]}};
const step169d=t=>{const s=String(t||"").toLowerCase();for(let i=0;i<ESC169d.length;i++){const re=ESC169d[i];if(re&&re.test(s))return i+1}return 99};

/* ---------- the store ---------- */
function S169d(){if(!st.ml169||typeof st.ml169!=="object"){const old={};try{Object.keys((st.prog&&st.prog.taught)||{}).forEach(k=>old[k]=1);Object.keys((st.in48&&st.in48.scn)||{}).forEach(k=>old[k]=1)}catch(_){}st.ml169={v:1,c:{},n:0,q:[],old}}const m=st.ml169;if(!m.old)m.old={};if(!m.c)m.c={};if(!Array.isArray(m.q))m.q=[];if(!(m.n>=0))m.n=0;return m}
function save169d(){try{save()}catch(_){}}
/* old saves: chunks of scenes finished or taught before this loop existed (snapshot in st.ml169.old) count as shown long ago (Visto) */
function oldSeen169d(sk){try{return !!(sk&&S169d().old[sk])}catch(_){return false}}
function rec169d(k,sk,make){const m=S169d();let c=m.c[k];if(!c&&make){c=m.c[k]={f:0,b:0,g:0,r:0,h:[],t:0,d:"",nx:"",w:0};if(sk&&oldSeen169d(sk)){c.b=1;c.f=1}}return c||null}
function mark169d(k,sk){const c=rec169d(k,sk,false);if(c)return c.b|0;return sk&&oldSeen169d(sk)?1:0}
function show169d(k,sk,es){const c=rec169d(k,sk,true);if(es&&!c.es)c.es=String(es).toLowerCase();if(!c.f)c.f=Date.now();if(c.b<1)c.b=1}
/* chance-corrected accuracy over the last answers: cc = (acc-g)/(1-g), g = mean 1/opts */
function cc169d(h){if(!h||!h.length)return 0;let a=0,g=0;h.forEach(x=>{a+=x[0];g+=1/Math.max(2,x[1])});a/=h.length;g/=h.length;return g>=1?0:(a-g)/(1-g)}
/* one graded answer on a chunk. kind: "recent" (shown < 20 min ago, or asked < 2 min ago), "help" (hint used) or "cold" */
function answer169d(k,sk,ok,opts,kind,es){const c=rec169d(k,sk,true),now=Date.now();if(es&&!c.es)c.es=String(es).toLowerCase();if(!c.f)c.f=now;if(c.b<1)c.b=1;
  if(kind!=="help"&&(now-c.f<RECENT169d||(c.la&&now-c.la<12e4)))kind="recent";c.la=now;
  if(!ok){c.w=(c.w|0)+1;c.nx=day169d(now+DAY169d);if(kind==="cold"){c.h.push([0,opts]);if(c.h.length>10)c.h.shift()}return kind}
  if(kind==="cold"){c.r=+(c.r+(opts>=3?1:.5)).toFixed(2);c.h.push([1,opts]);if(c.h.length>10)c.h.shift();
    /* Babbel ladder: a stage moves on a right cold answer once 80% of the interval has passed; stage 2 needs another day and 20 h */
    const iv=IVL169d[Math.min(c.g,6)]*DAY169d,td=day169d(now);
    if(c.g===0||now-c.t>=.8*iv){if(c.g===1&&(td===c.d||now-c.t<20*36e5)){}else if(c.g<6){c.g++;c.t=now;c.d=td}}
    c.nx=day169d(now+IVL169d[Math.min(c.g,6)]*DAY169d)}
  let b=c.b;if(c.r>=3&&cc169d(c.h)>=.5)b=Math.max(b,2);if(c.g>=3&&b>=2)b=3;const up=b>c.b;c.b=Math.max(c.b,b);
  if(up){IXT169d=0;try{if(window.HZjuice169e&&HZjuice169e.mark&&c.es)HZjuice169e.mark(c.es,c.b)}catch(_){}}return kind}
/* La escalera (package f): a step's mark from its chunks. Visto when a shown chunk uses the step's pattern; ✓ when 2+ of them
   are ✓ (rubric 3.5: 3+ right on 2+ items); ★ when 3+ are ★ (stage 3+). f keeps the highest mark of every source. */
let IX169d=null,IXT169d=0;
function stepMarks169d(){const now=Date.now();if(IX169d&&now-IXT169d<3000)return IX169d;const M=ESC169d.map(()=>[0,0,0,0]);
  try{const C=S169d().c;for(const k in C){const c=C[k];if(!c||!(c.b>=1))continue;const t=c.es||k;ESC169d.forEach((re,i)=>{if(re&&re.test(t))M[i][c.b]++})}}catch(_){}
  IX169d=M.map(x=>x[3]>=3?3:x[2]+x[3]>=2?2:x[1]+x[2]+x[3]>=1?1:0);IXT169d=now;return IX169d}
function hookF169d(){try{const E=window.HZescalera;if(E&&typeof E.addMarkSource==="function"&&!E.__src169d){E.__src169d=1;E.addMarkSource(i=>stepMarks169d()[i]|0)}}catch(_){}}
/* rubric 3.4 pacing: on the «low» band a scene introduces 2 new lines at a time instead of 3 */
const newMax169d=()=>{try{const p=window.HZescalera&&HZescalera.pace&&HZescalera.pace();return p&&p.band==="low"?2:3}catch(_){return 3}};
window.HZml169={mark:mark169d,rec:k=>rec169d(key169d(k),null,false),key:key169d,step:step169d,marks:MARK169d,cc:cc169d,store:()=>S169d()};

/* ---------- scene bookkeeping ---------- */
const boss169d=s=>/^boss_/.test(String(s.key||""));
const plain169d=s=>!boss169d(s)&&s.key!=="taxi"&&!(s.extra&&s.extra.after)&&s.rounds.length>=2;
const lv169d=s=>{try{return (s.S&&s.S.lv)||(window.HZFL?HZFL():1)}catch(_){return 1}};
const ansBr169d=(s,i,ok,kind,n)=>{try{window.HZbr90&&HZbr90.ans("n:"+(s.key||"")+":"+i,lv169d(s),ok,kind,n)}catch(_){}};
function srcOf169d(r){if(r._sk169d)return r._sk169d;try{for(const k in SCN){const S=SCN[k];if(S&&S.rounds&&S.rounds.indexOf(r)>=0)return k}}catch(_){}return ""}
function roundBy169d(sk,ok){try{const S=SCN[sk];return S&&S.rounds?S.rounds.find(x=>x&&x.ok===ok)||null:null}catch(_){return null}}
const clone169d=(r,sk,tag,who)=>{const o=Object.assign({},r);delete o.opts;delete o._seen48;delete o._cz52;o._sk169d=sk;o[tag]=1;if(!o.who&&who)o.who=who;return o};
/* stage 3: up to 2 extra chunks, first the misses that are due, then one you already know (✓ or ★) from another scene */
function interleave169d(s){const m=S169d(),add=[],have=new Set(s.rounds.map(r=>key169d(r.ok)));
  m.q.filter(q=>q.due<=m.n&&!have.has(q.k)).slice(0,2).forEach(q=>{const r=roundBy169d(q.sk,q.ok);if(r){const S=SCN[q.sk];add.push(clone169d(r,q.sk,"_rp169d",S&&S.who));have.add(q.k)}});
  if(add.length<2){const known=[];try{Object.keys(SCN).forEach(sk=>{if(sk===s.key||/^boss_|^taxi$/.test(sk))return;const S=SCN[sk];(S&&S.rounds||[]).forEach(r=>{if(!r||!r.ok||!r.wrong||!r.wrong.length)return;const k=key169d(r.ok);
      if(have.has(k))return;const c=rec169d(k,null,false);if(c&&c.b>=2)known.push([c.la||0,sk,r,S.who])})})}catch(_){}
    known.sort((a,b)=>a[0]-b[0]);const pick=known[0];if(pick)add.push(clone169d(pick[2],pick[1],"_kn169d",pick[3]))}
  add.forEach((r,j)=>{const at=Math.min(s.rounds.length,1+j*2+1);s.rounds.splice(at,0,r)})}
/* stage 4: a miss comes back after 2 rounds in this scene; with fewer than 2 rounds left it waits for the next scene */
function miss169d(s,r){const k=key169d(r.ok),m=S169d(),sk=srcOf169d(r)||s.key;
  if(!boss169d(s)&&s.rounds.length-(s.i+1)>=2&&!r._rp169d){s.rounds.splice(s.i+3,0,clone169d(r,sk,"_rp169d",r.who||(s.S&&s.S.who)));return}
  if(!m.q.some(q=>q.k===k))m.q.push({k,sk,ok:r.ok,due:m.n+3});if(m.q.length>30)m.q.shift()}

/* ---------- screens ---------- */
const V169d=()=>document.getElementById("view");
function verbs169d(t,v){let h=esc169d(t);(v||[]).forEach(([w,e])=>{if(!w||!e||w.length<=e.length&&w!==e)return;const W=esc169d(w),E=esc169d(e),stem=W.slice(0,W.length-E.length);
  const re=new RegExp("(^|[^\\p{L}])"+W.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![\\p{L}])","u");h=h.replace(re,(m0,p)=>p+stem+'<span class="e169d">'+E+"</span>")});return h}
let cur169d=null;
function frame169d(inner,title,sub){return `<div class="stack ml169d" id="ml169d"><div class="row h169d no76"><div><div class="t169d" lang="es">${esc169d(title)}</div><div class="en154 st169d">${esc169d(sub)}</div></div>
  <button class="btn sm" id="ml169back" data-back169d>◀ Salir <span class="en154">Leave</span></button></div>${inner}</div>`}
function focus169d(id){[0,60,240].forEach(ms=>setTimeout(()=>{try{const b=document.getElementById(id);if(b&&b.isConnected&&(!document.activeElement||!b.closest("#ml169d").contains(document.activeElement)||document.activeElement===document.body))b.focus()}catch(_){}},ms))}
function wire169d(){const b=document.getElementById("ml169back");if(b)b.onclick=()=>{cur169d=null;try{toWorld()}catch(_){}}}
/* fit 1280x800 at every text size: step down until the page fits (pictures, then the context line, then the intro English) */
function fitNow169d(){try{const r=document.getElementById("ml169d");if(!r)return;for(let i=1;i<=9&&document.scrollingElement.scrollHeight>800;i++)r.classList.add("f"+i+"169d")}catch(_){}}
/* the picture cues arrive a moment after the screen is drawn: a ResizeObserver steps down as soon as the screen grows */
let RO169d=null;
function fit169d(){fitNow169d();[120,400,900].forEach(ms=>setTimeout(fitNow169d,ms));try{const r=document.getElementById("ml169d");if(r&&window.ResizeObserver&&!r.__ro169d){r.__ro169d=1;if(RO169d)RO169d.disconnect();RO169d=new ResizeObserver(fitNow169d);RO169d.observe(r)}}catch(_){}}
/* a card's voice: the person's line, then your reply, from the recorded clips that exist (voice map, matched without accents) */
function voice169d(c){return [clipOf169d(c.r.say),clipOf169d(c.r.ok)].filter(Boolean)}
function play169d(list){try{if(list&&list.length&&window.HZplaySeq)return HZplaySeq(list)!==false}catch(_){}return false}
/* Stage 1, one short screen: each new line as a moment with the person who says it, voiced where a clip exists. Stage 2 (recognition)
   is merged into the scene itself: its first rounds ask only these lines, with Y for the English, so there is no extra quiz screen. */
function scaffold169d(L){const v=V169d();if(!v)return;const who=L.who;
  const cards=L.page.map((c,j)=>{const vc=voice169d(c);return `<div class="win stack card169d" data-ch169d="${j}">
    <div class="ctx169d small no76"><span class="wh169d">${esc169d(c.r.who||who)}</span> <span lang="es">«${esc169d(c.r.say)}»</span></div>
    <div class="yo169d no76">🙂 Tú:</div><div class="es169d" lang="es">${verbs169d(c.r.ok,c.i.v)}</div>
    ${c.i.en?`<div class="en169d no76">${esc169d(c.i.en)}</div>`:""}
    ${c.i.lit?`<div class="li169d no76"><span class="lb169d">Palabra por palabra</span> ${esc169d(c.i.lit)}</div>`:""}
    ${c.i.tip?`<div class="tp169d no76">💡 ${esc169d(c.i.tip)}</div>`:""}
    ${vc.length?`<button class="btn sm no76" data-say169d="${j}">🔊 Escuchar <span class="en154">Listen</span></button>`:""}</div>`}).join("");
  const more=L.pages.length>1&&L.pi<L.pages.length-1;
  v.innerHTML=frame169d(`<div class="small muted no76" lang="es">Así va la charla. Escúchala y luego dices tu parte en la escena. <span class="en154">This is how the talk goes. Hear it, then say your part in the scene. <span class="e169d">Underlined</span> = the verb ending.</span></div>
    <div class="grid169d n${L.page.length}">${cards}</div>
    <button class="btn gold wide" id="ml169go">${more?"Más frases ▶ <span class=\"en154\">More lines</span>":"💬 A la escena ▶ <span class=\"en154\">To the scene</span>"}</button>`,
    "Antes de la escena · frases nuevas",(L.title||"")+" · New lines before the scene");
  wire169d();v.querySelectorAll("[data-say169d]").forEach(b=>b.onclick=()=>play169d(voice169d(L.page[+b.dataset.say169d])));
  L.page.forEach(c=>show169d(c.k,c.sk,c.r.ok));IXT169d=0;save169d();fit169d();
  if(!L.played){L.played=1;const first=L.page.map(voice169d).find(x=>x.length);if(first)setTimeout(()=>{if(document.getElementById("ml169d"))play169d(first)},250)}
  document.getElementById("ml169go").onclick=()=>{if(more){L.pi++;L.page=L.pages[L.pi];scaffold169d(L)}else{cur169d=null;L.go()}};focus169d("ml169go")}

/* fresh scene: decide what is new, trim to what was shown, interleave, then show stage 1 before round 1 */
function start169d(s,again){s._ml169d=1;const sk=s.key||"",who=(s.S&&s.S.who)||"";
  const items=s.rounds.map((r,i)=>r&&r.ok?{r,i,k:key169d(r.ok),sk:srcOf169d(r)||sk}:null).filter(Boolean);
  const fresh=items.filter(c=>mark169d(c.k,c.sk)<1);const seenK=new Set();
  const nw=fresh.filter(c=>!seenK.has(c.k)&&seenK.add(c.k)).map(c=>Object.assign(c,{st:step169d(c.r.ok),i:info169d(c.r)}))
    .sort((a,b)=>a.st-b.st||a.i-b.i);
  let shown=nw;
  const NM=newMax169d();if(!boss169d(s)&&nw.length>NM){shown=nw.slice(0,NM);const keep=new Set(shown.map(c=>c.k));
    s.rounds=s.rounds.filter(r=>!r||!r.ok||mark169d(key169d(r.ok),sk)>=1||keep.has(key169d(r.ok)))}
  if(plain169d(s))try{interleave169d(s)}catch(_){}
  if(!shown.length){return false}
  const pages=[];for(let i=0;i<shown.length;i+=3)pages.push(shown.slice(i,i+3));hookF169d();
  const L=cur169d={s,who,title:(s.S&&s.S.title)||"",pages,pi:0,page:pages[0],go:()=>{try{again()}catch(e){console.warn(e)}}};
  scaffold169d(L);return true}

/* the scene runner's post hook: fresh scene -> stage 1; answers -> marks, queue; extra rounds get a small chip */
function install169d(){const prev=window.HZscnPost;if(prev&&prev.__z169d)return;
  const w=function(s,again){try{if(s&&s.rounds&&s.phase==="q"&&s.i===0&&!s._ml169d&&!window.HZml169off){if(start169d(s,again))return}}catch(e){window.HZml169err=String(e&&e.stack||e).slice(0,300);console.warn(e)}
    const r0=prev?prev.apply(this,arguments):undefined;
    try{if(!s||!s.rounds)return r0;const r=s.rounds[s.i];
      if(s.phase==="a"&&r&&r.opts&&s.pick!=null){s._a169d=s._a169d||{};if(!s._a169d[s.i]){s._a169d[s.i]=1;const ok=!!r.opts[s.pick].ok,k=key169d(r.ok),m=S169d();m.n++;
        const dt169=LK169d?Date.now()-LK169d.t:-1,lk=dt169>=0&&dt169<3000?LK169d.k:"cold";answer169d(k,srcOf169d(r)||s.key,ok,r.opts.length,lk==="cold"||lk==="audio"||lk==="prod"?"cold":"help",r.ok);
        if(ok){const qi=m.q.findIndex(q=>q.k===k);if(qi>=0)m.q.splice(qi,1)}else miss169d(s,r);save169d()}}
      if(s.phase!=="end"&&r&&(r._rp169d||r._kn169d)){const lb=V169d()&&V169d().querySelector(".win .lbl");if(lb&&!lb.querySelector(".x169d"))lb.insertAdjacentHTML("beforeend",
        r._rp169d?' <span class="chip x169d" lang="es">🔁 Otra vez <span class="en154">Again</span></span>':' <span class="chip x169d" lang="es">✓ Ya la conoces <span class="en154">One you know</span></span>')}
      if(s.phase==="end"){const v=V169d(),box=v&&v.querySelector(".win.stack");if(box&&!box.querySelector(".end169d")){const cnt=[0,0,0,0];
        const ks=new Set(s.rounds.filter(x=>x&&x.ok).map(x=>key169d(x.ok)));ks.forEach(k=>cnt[mark169d(k,s.key)]++);
        box.insertAdjacentHTML("afterbegin",`<div class="end169d small no76" lang="es">${[1,2,3].filter(i=>cnt[i]).map(i=>`<span class="mkc169d m${i}">${MARK169d[i][0]} ${cnt[i]} ${MARK169d[i][1]}</span>`).join(" ")}</div>`)}}}catch(e){}
    return r0};
  w.__z169d=1;window.HZscnPost=w}
/* the old «te enseña» walkthrough is replaced by stage 1 (it showed whole rounds; stage 1 shows chunks) */
function installSS169d(){const prev=window.startScene;if(!prev||prev.__z169d)return;const w=function(key){try{S169d();if(!window.HZml169off&&st.prog&&st.prog.taught&&window.SCN&&SCN[key]&&!st.prog.taught[key]){st.prog.taught[key]=1}}catch(_){}return prev.apply(this,arguments)};
  w.__z169d=1;window.startScene=w;try{startScene=w}catch(_){}}
/* pad: B = Salir on the stage 1 screen (the game's face-button chain HZsc77) */
function face169d(down){const v=V169d();if(!cur169d||!v||!v.querySelector("#ml169d"))return false;
  if(down(1)){const b=document.getElementById("ml169back");if(b)b.click();return true}return false}
function installPad169d(){const prev=window.HZsc77;if(prev&&prev.__z169d)return;const w=function(down){try{if(face169d(down))return true}catch(_){}return prev?prev.apply(this,arguments):false};
  w.__z169d=1;if(prev)Object.keys(prev).forEach(k=>{if(/^__/.test(k)&&k!=="__z169d")w[k]=prev[k]});window.HZsc77=w}
/* the kind La escalera's logger resolved for the last answer (help: English shown; recent: first sight < 20 min): marks follow it */
let LK169d=null;
function installBr169d(){const B=window.HZbr90;if(!B||!B.ans||B.ans.__z169d)return;const a0=B.ans;const w=function(id,L,ok,kind){const r=a0.apply(this,arguments);try{LK169d={t:Date.now(),k:typeof r==="string"?r:(kind||"cold")}}catch(_){}return r};w.__z169d=1;B.ans=w}
function installAll169d(){installBr169d();hookF169d();installPad169d();install169d();installSS169d();try{if(typeof st==="object"&&st)S169d()}catch(_){}}
installAll169d();[600,1500,5000].forEach(ms=>setTimeout(installAll169d,ms));

/* ================= La Campaña «🎯 Frases nuevas» (Dre s169 playtest): the same Scaffold & Reveal idea =================
   The day's cards were four silent text cards («todavía no tienen audio») and then «¿Lo reconoces?». Now each card is a moment
   in the fiction: who says it (or who you say it to) and their line, voiced with a recorded clip wherever one exists in the
   game's voice map (HZvm88, matched without accents or punctuation; a recorded line that contains the phrase counts). The check
   button reads «Ahora contestas tú», and a phrase that answers a family line is asked as a reply to that line (mkQ's cue mode,
   through HZcue169d) instead of a picture or a bare «¿qué significa?». */
const NK169d=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zñ0-9 ]+/g," ").replace(/\s+/g," ").trim();
let VN169d=null;
function vnorm169d(){if(VN169d)return VN169d;VN169d={};try{const V=window.HZvm88||{};Object.keys(V).forEach(k=>{const n=NK169d(k);if(n&&!VN169d[n])VN169d[n]=k})}catch(_){}return VN169d}
const clip169d=t=>{try{const V=window.HZvm88||{};const s=String(t||"").trim();if(V[s])return s;return vnorm169d()[NK169d(s)]||null}catch(_){return null}};
const inLine169d=(chunk,line)=>{const c=NK169d(chunk),l=NK169d(line);return !!c&&c.length>=2&&(" "+l+" ").indexOf(" "+c+" ")>=0};
let CX169d=null;
/* every family line of the 30-day course: [who, es, en, kind] where kind "q" is a family line, "a" your reply to the line before */
function course169d(){if(CX169d)return CX169d;CX169d=[];try{const T=window.HZp122_campana_test;if(!T||!T.treeOf)return CX169d;const seen=new Set();
  for(let n=1;n<=40;n++){let t=null;try{t=T.treeOf(n)}catch(_){}if(!t||seen.has(t.id))continue;seen.add(t.id);
    (t.questions||[]).forEach(q=>{if(!q||!q.es||/^\s*\(/.test(q.es))return;CX169d.push({who:q.who,es:q.es,en:q.en,k:"q"});
      (q.answers||[]).forEach(a=>{if(a&&a.es)CX169d.push({who:q.who,es:a.es,en:a.en,k:"a",q:{who:q.who,es:q.es,en:q.en}})})});
    (t.curveballs||[]).forEach(c=>{if(c&&c.es&&!/^\s*\(/.test(c.es))CX169d.push({who:c.who,es:c.es,en:c.en,k:"q"})})}}catch(_){}return CX169d}
const fill169d=t=>{try{const T=window.HZp122_campana_test;return T&&T.disp?T.disp(t):String(t||"")}catch(_){return String(t||"")}};
/* the moment a phrase lives in: your reply to a family line (best: it can be the check), else a family line that uses it */
function moment169d(es){const L=course169d();let best=null,score=-1;
  L.forEach(x=>{const isA=x.k==="a"&&NK169d(fill169d(x.es))===NK169d(es),useQ=x.k==="q"&&inLine169d(es,fill169d(x.es));if(!isA&&!useQ)return;
    const sc=(isA?4:0)+(clip169d(fill169d(isA?x.q.es:x.es))?2:0)+(clip169d(es)?1:0);if(sc>score){score=sc;best=isA?{reply:1,who:x.q.who,es:x.q.es,en:x.q.en}:{reply:0,who:x.who,es:x.es,en:x.en}}});
  if(!best){try{const k=Object.keys(window.HZvm88||{}).filter(l=>l.length<=90&&inLine169d(es,l)).sort((a,b)=>a.length-b.length)[0];if(k)best={reply:0,who:null,es:k,en:""}}catch(_){}}
  return best}
/* Dre s171 audit of La Campaña days 1-3: the situation prompt has to fit the answer. A line that answers a question gets that question
   (voiced where a clip exists); a few prompts are rewritten so only the right line fits («Llegas a la casa. ¿Cómo saludas?» had
   «Bien, gracias a Dios. ¿Y usted?» as its answer). New Spanish is listed in out/ov169/d_lines.md for the advisor. */
const CUEFIX169d={"Bien, gracias a Dios. ¿Y usted?":{who:"rina",es:"¡Ay, mijo, llegaste! ¿Cómo estás?",en:"Oh honey, you made it! How are you?"}};
const SITFIX169d={"¿Cómo estás?":["Ves a Fredo en la puerta. ¿Qué le preguntas?","You see Fredo at the door. What do you ask him?"],
  "O sea...":["Fredo te pregunta algo y necesitas un segundo para pensar. ¿Qué dices?","Fredo asks you something and you need a second to think. What do you say?"],
  "Ajá, ajá.":["Fredo te cuenta una historia larga. ¿Cómo le muestras que lo escuchas?","Fredo tells you a long story. How do you show you're listening?"],
  "Tengo veinticuatro años.":["La tía Tachi te pregunta cuántos años tienes.","Aunt Tachi asks how old you are."]};
window.HZsit169d=function(es){try{return SITFIX169d[String(es||"").trim()]||null}catch(_){return null}};
/* mkQ asks a phrase as a reply to this family line (cue mode); the answer is the phrase itself, so the line must be one it answers */
const CUEC169d={};
window.HZcue169d=function(es,id){try{const fx=CUEFIX169d[String(es||"").trim()];if(fx)return fx;const k=id||es;if(k in CUEC169d)return CUEC169d[k];const m=moment169d(es);const T=window.HZp122_campana_test;
  const r=m&&m.reply&&m.who&&T&&T.WHO&&T.WHO[m.who]?{who:m.who,es:m.es,en:m.en}:null;CUEC169d[k]=r;return r}catch(_){return null}};
function whoTag169d(k){try{const W=window.HZp122_campana_test.WHO[k];if(W)return (W.emo||"")+" "+W.es}catch(_){}return "👂 En la casa"}
function cards169d(){const r=document.querySelector("#view #cpRoot");if(!r)return;let T=null;try{T=window.HZp122_campana_test}catch(_){}
  if(!T||!T.CP||T.CP.step!=="frases"||T.CP.ph!=="cards")return;const cs=[...r.querySelectorAll(".cpCard[data-cp=\"card\"]")];if(!cs.length||cs.every(b=>b.dataset.m169d))return;
  let voiced=0;
  cs.forEach(b=>{if(b.dataset.m169d)return;b.dataset.m169d="1";const esE=b.querySelector(".es"),enE=b.querySelector(".en");const es=(esE?esE.textContent:"").replace(/🔊/g,"").trim();if(!es)return;
    const m=moment169d(es),own=clip169d(es),ctx=m?clip169d(fill169d(m.es)):null;const play=[ctx,m&&m.reply?own:null].filter(Boolean);if(!play.length&&own)play.push(own);
    b.dataset.p169d=JSON.stringify(play);if(play.length)voiced++;
    const top=m?`<div class="sc169d no76"><span class="wh169d">${esc169d(whoTag169d(m.who))}</span> <span lang="es" class="ln169d">«${esc169d(fill169d(m.es))}»</span>${ctx?" 🔊":""}</div>`:"";
    const you=m&&m.reply?`<div class="yo169d no76">🙂 Tú:</div>`:"";
    if(esE){esE.innerHTML=esc169d(es)+(own||(!m&&ctx)?" 🔊":"");if(top)esE.insertAdjacentHTML("beforebegin",top+you)}});
  const intro=r.querySelector(".win>.small");if(intro&&!intro.dataset.m169d){intro.dataset.m169d="1";
    intro.innerHTML=voiced?`<span lang="es">Así suena en la casa: escucha quién lo dice y luego contestas tú.</span> <span class="en154">This is how it sounds at the house: hear who says it, then you reply.</span>`
      :`<span lang="es">Mira quién lo dice y luego contestas tú.</span> <span class="en154">See who says it, then you reply.</span>`}
  const go=r.querySelector('[data-cp="chk"]');if(go&&!go.dataset.m169d){go.dataset.m169d="1";go.innerHTML=`💬 Ahora contestas tú ▶ <span class="small">· your turn to reply</span>`}
  fitCp169d()}
/* a card plays its moment: the family line, then your reply (only clips that exist; a silent card does nothing extra) */
document.addEventListener("click",e=>{try{const b=e.target&&e.target.closest&&e.target.closest("#cpRoot .cpCard[data-p169d]");if(!b)return;const p=JSON.parse(b.dataset.p169d||"[]");
  if(p.length&&window.HZplaySeq&&HZplaySeq(p)!==false){e.stopImmediatePropagation();e.preventDefault()}}catch(_){}},true);
/* fit: La Campaña's card and check screens (Frases nuevas, Repaso, 👂 Oído y yo) step down while the page runs past 800 px */
function fitCp169d(){const r=document.querySelector("#view #cpRoot");if(!r)return;dupCp169d(r);for(let i=1;i<=4&&document.scrollingElement.scrollHeight>800;i++)r.classList.add("c"+i+"169d")}
/* 👂 Oído y yo: the heard line once (fx166c does this from its own observer; done here too so the screen never waits for it) */
function dupCp169d(r){let s=null;try{s=HZp122_campana_test.CP.step}catch(_){}if(s!=="oido")return;const N=e=>e.textContent.replace(/🔊/g,"").replace(/\s+/g," ").trim(),seen=new Set();
  [...r.querySelectorAll("div,p")].filter(e=>!e.querySelector("div,p")&&/^«.+»$/.test(N(e))).forEach(e=>{const k=N(e);if(seen.has(k))e.classList.add("d169d");else seen.add(k)})}
let cpq169d=0;
function cpWatch169d(){const v=document.getElementById("view");if(!v||v.__cp169d)return;v.__cp169d=1;
  /* run in the observer callback itself (a microtask, before the next paint or measure), not a frame later */
  new MutationObserver(()=>{if(cpq169d)return;cpq169d=1;try{cards169d();fitCp169d()}catch(_){}finally{cpq169d=0}}).observe(v,{childList:true,subtree:true})}
cpWatch169d();setTimeout(cpWatch169d,1500);
window.HZcp169d={moment:moment169d,clip:clip169d,course:course169d};
window.HZ169dok=1;
})();
