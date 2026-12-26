/* fx177g runtime (s150 algorithm upgrade «lesson-mcq-distractors»): confusability-ranked wrong options for lesson / Repaso
   multiple choice. Outermost makeQ pass, NON-battle callers only (makeQ(it,true,…) with no fight running: Repaso / chkDraw48,
   drills, Quiz Night, Library quizzes, El Examen). Battle and creature questions (makeQ(it) / makeQ(it), fx176b's area) are
   never touched.
   What changes: only the BORROWED wrong options (the ones that are not in the item's own hand-written wrong list). Hand-written
   options (it.wrong, fx161c FIX161c, fx163b minimal pairs) always win and are never replaced. The answer never changes, the
   number of options never changes, the replaced option keeps its slot (the existing shuffle is kept). No new Spanish is written:
   every candidate is an existing, checked answer line from ITEMS.
   Candidates, in this order:
     1 the learner's own confusions: an option you picked by mistake for this item (st.lm.conf from fights, st.cf177g from Repaso),
       and the cross pair (you picked X when Y was right: X's own question now offers Y);
     2 the author's intent: an item whose hand-written wrong list was English glosses («ring», «aunt», «cousin», dropped by fx156b)
       gets the Spanish lines that ITEMS gives for those glosses («tía», «primo»);
     3 the bank, ranked by confusability: same form (question / exclamation / article+noun / infinitive / word / phrase /
       sentence), similar length, same lesson then chapter, shared stems and spelling (Dice on letter pairs), shared
       knowledge-component tags, same chapter only when it has enough lines; a line you already recall well (recallP)
       ranks lower, because you could rule it out by meaning; a small seeded tie-break (FNV-1a of item | day | showing)
       rotates near-equal lines.
   Never two right answers: a candidate is dropped when it folds to the answer (case, accents, punctuation, pa'/para, usté,
   fillers like pues / ajá / eche), is a sub-phrase of the answer or the answer plus only filler words, or comes from an item whose
   English prompt asks the same thing (content-word overlap >= .5). Fill-in-the-blank items, flipped cards, mirrors and English
   answers are left alone.
   Repaso picks are read from the page (capture-phase click on [data-c48], matched to the questions built here).
   Save: st.cf177g {v:1,c:{key:{id,p,n,r,d}},k:{}} additive, created on first use; capped at 150 confusion entries (its own).
   k is kept (empty) for shape compatibility; the per-item showing counter now lives in memory only.
   Kill switch: ON177g below, or window.HZfx177g.off=true. No unseeded chance, no network. Unique names end in 177g. */
(function(){
var CORE177g=(function(){
  var SOFT177g={pues:1,aja:1,eche:1,oye:1,ve:1,uy:1,ay:1,mijo:1,mija:1,hombre:1,bueno:1,muchas:1,mucho:1,muy:1,si:1,ya:1,pa:0};
  var ENSTOP177g={the:1,a:1,an:1,to:1,of:1,"in":1,on:1,at:1,"for":1,and:1,or:1,is:1,are:1,it:1,"it's":1,that:1,"this":1,how:1,"do":1,say:1,what:1,which:1,you:1,your:1,i:1,"i'm":1,me:1,my:1,be:1,"with":1,"s":1};
  var ARTS177g={el:"m",la:"f",los:"mp",las:"fp",un:"m",una:"f",unos:"mp",unas:"fp"};
  function N177g(t){return String(t==null?"":t).toLowerCase().replace(/[«»"“”'.,;:!¡?¿()…\-]+/g," ").replace(/\s+/g," ").trim()}
  function fold177g(t){var s=String(t==null?"":t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/['’]/g,"").replace(/[^a-z0-9ñ ]+/g," ").replace(/\s+/g," ").trim();
    s=s.replace(/(^| )pa(?= |$)/g,"$1para").replace(/(^| )uste(?= |$)/g,"$1usted");
    return s.split(" ").filter(function(w){return w&&!SOFT177g[w]}).join(" ")}
  function toks177g(t){var f=fold177g(t);return f?f.split(" "):[]}
  function wc177g(t){return String(t||"").replace(/[«»"“”]/g," ").trim().split(/\s+/).filter(Boolean).length}
  function qf177g(t){return /[¿?]/.test(String(t||""))}
  function cls177g(t){t=String(t||"").trim();if(/[¿?]/.test(t))return"q";if(/[¡!]/.test(t))return"x";var w=N177g(t).split(" ").filter(Boolean),n=w.length;
    if(n>=2&&n<=4&&ARTS177g[w[0]])return"art";if(n===1&&/(ar|er|ir|arse|erse|irse|arme|erme|irme)$/.test(w[0]))return"inf";if(n===1)return"w1";return n<=4?"phr":"sen"}
  function art177g(t){var w=N177g(t).split(" ");return ARTS177g[w[0]]||""}
  function bg177g(t){var s=" "+fold177g(t)+" ",o={},n=0;for(var i=0;i<s.length-1;i++){var k=s.substr(i,2);if(!o[k]){o[k]=1;n++}}return{o:o,n:n}}
  function dice177g(a,b){if(!a.n||!b.n)return 0;var c=0;for(var k in a.o)if(b.o[k])c++;return 2*c/(a.n+b.n)}
  function stems177g(t){var o={};toks177g(t).forEach(function(w){if(w.length>=3)o[w.slice(0,4)]=1});return o}
  function jac177g(a,b){var n=0,u=0,k;for(k in a){u++;if(b[k])n++}for(k in b)if(!a[k])u++;return u?n/u:0}
  function ptok177g(q){var o={};String(q||"").toLowerCase().replace(/[^a-záéíóúñü'()]+/g," ").split(" ").forEach(function(w){w=w.replace(/^[(']+|[)']+$/g,"");if(w&&!ENSTOP177g[w])o[w]=1});return o}
  function gloss177g(q){return String(q||"").toLowerCase().replace(/\([^)]*\)/g," ").replace(/[^a-z' ]+/g," ").replace(/^\s*(the|a|an|to)\s+/," ").replace(/\s+/g," ").trim()}
  function hash177g(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
  /* fx156b's shape rule for borrowed lines: ±a third of the words past 2 words, ±1 for short answers; same question form */
  var RW177g=.8;   /* a line you already know well is easy to rule out by meaning: it ranks lower */
  function fits177g(t,A,lenient){var a=wc177g(A),d=Math.abs(wc177g(t)-a);return d<=(a>2?Math.max(1,Math.floor(a/3)):1)&&(lenient||qf177g(t)===qf177g(A))}
  function index177g(items,isEn){var X=[],G={};
    (items||[]).forEach(function(x){if(!x||x.off)return;var a=String(x.a||"").trim();if(!a||a.length>60||/\.\.\.|…/.test(a)||/^(yes|no|sí|si)$/i.test(a))return;
      var en=!!(isEn&&isEn(a));var r={id:x.id,a:a,n:N177g(a),f:fold177g(a),cls:cls177g(a),art:art177g(a),wc:wc177g(a),len:a.length,lid:x.lid,ch:x.ch|0,
        bg:bg177g(a),st:stems177g(a),tg:(x.tags||[]).reduce(function(o,k){o[k]=1;return o},{}),pt:ptok177g(x.q),pf:N177g(x.q),en:en,blank:/___/.test(String(x.q||""))};
      X.push(r);if(!en&&!r.blank){var g=gloss177g(x.q);if(g&&g.split(" ").length<=4)(G[g]=G[g]||[]).push(r)}});
    var BY={},BN={};X.forEach(function(r){BY[r.id]=r;if(!BN[r.n])BN[r.n]=r});return{X:X,G:G,BY:BY,BN:BN,memo:{}}}
  /* a candidate that could also be right, or that is unfair, is never offered */
  function also177g(c,A,itPt,itPf){var fc=c.f!=null?c.f:fold177g(c.a),fa=fold177g(A);if(!fc||fc===fa)return true;
    var tc=fc.split(" "),ta=fa.split(" "),sa={},sc={};ta.forEach(function(w){sa[w]=1});tc.forEach(function(w){sc[w]=1});
    var cInA=tc.every(function(w){return sa[w]}),aInC=ta.every(function(w){return sc[w]});
    if(cInA)return true;                                   /* a sub-phrase of the answer: often still means the same */
    if(aInC&&tc.filter(function(w){return !sa[w]}).every(function(w){return SOFT177g.hasOwnProperty(w)||/^(por|favor|senor|senora|senorita|gracias|amor)$/.test(w)}))return true;
    if(c.pf!=null&&itPf&&c.pf===itPf)return true;          /* another card asking the very same thing */
    if(c.pt&&itPt){var j=jac177g(c.pt,itPt),nc=Object.keys(c.pt).length,ni=Object.keys(itPt).length;if((nc&&ni&&j>=.5)||(!nc&&!ni))return true}
    if(syn177g(fa,fc))return true;                         /* Costeño near-synonyms (chévere / bacano …) */
    return false}
  /* groups of everyday Costeño words that can stand in for each other in a short answer: never offered against each other */
  var SYN177g=[["chevere","bacano","berraco","nota","bacaneria","brutal"],["eche","ombe","erda","aja","ajo"],["plata","billete"],["pelao","pelaito","pelaita","pelaos","pela"],
    ["rumba","parranda","bonche","rumbear","parrandear"],["llave","compa","compadre"],["ahorita","ahora"],["jartera","jarto","jarta","harto","harta"],["mana","manito","mano","hermano","hermana"]];
  function syn177g(fa,fc){var A=fa.split(" "),C=fc.split(" ");if(A.length>3||C.length>3)return false;
    for(var g=0;g<SYN177g.length;g++){var G=SYN177g[g],ia=A.some(function(w){return G.indexOf(w)>=0}),ic=C.some(function(w){return G.indexOf(w)>=0});if(ia&&ic)return true}return false}
  /* confusability: topic (lesson, chapter) first, then form, length, shared stems and spelling, knowledge-component tags */
  function score177g(c,R,it){var s=0;s+=c.lid===it.lid?1:(c.ch===(it.ch|0)?.4:0);s+=c.cls===R.cls?.8:0;if(R.art&&c.art)s+=c.art===R.art?.15:.08;
    s-=.6*Math.abs(Math.log(Math.max(1,c.len)/Math.max(1,R.len)));if(/ \/ /.test(c.a)!==/ \/ /.test(R.a))s-=.8;
    s+=.8*dice177g(c.bg,R.bg)+.6*jac177g(c.st,R.st);var nt=Object.keys(R.tg).length;if(nt&&Object.keys(c.tg).length)s+=.4*jac177g(c.tg,R.tg);return s}
  /* save: st.cf177g, additive. Repairs a wrong type without touching anything else in st. */
  function migrate177g(st){if(!st||typeof st!=="object")return null;var s=st.cf177g;if(!s||typeof s!=="object"||Array.isArray(s))s=st.cf177g={v:1,c:{},k:{}};
    if(!s.c||typeof s.c!=="object"||Array.isArray(s.c))s.c={};if(!s.k||typeof s.k!=="object"||Array.isArray(s.k))s.k={};if(!s.v)s.v=1;return s}
  function stripT177g(t){return String(t||"").replace(/<[^>]+>/g,"").trim()}
  /* one pick in a lesson question: a wrong pick adds to that confusion, a right pick with a logged lure on screen counts as resolved */
  function logPick177g(s,q,j,day,cap){var o=q&&q.opts&&q.opts[j];if(!s||!o||!q.it)return 0;var id=q.it.id,c=(q.opts.filter(function(x){return x&&x.ok})[0]||{}).t;cap=cap||150;
    if(!o.ok){var p=stripT177g(o.t),k=id+"\u0001"+p,e=s.c[k]||(s.c[k]={id:id,c:stripT177g(c),p:p,n:0,r:0});e.n++;e.d=day;
      var ks=Object.keys(s.c);if(ks.length>cap)ks.sort(function(a,b){return ((s.c[a].n|0)-(s.c[a].r|0))-((s.c[b].n|0)-(s.c[b].r|0))||(String(s.c[a].d)<String(s.c[b].d)?-1:1)}).slice(0,ks.length-cap).forEach(function(x){delete s.c[x]});return 1}
    q.opts.forEach(function(x){if(!x||x.ok)return;var e=s.c[id+"\u0001"+stripT177g(x.t)];if(e)e.r=(e.r|0)+1});return 2}
  /* the static top list for an item (memoised; the day / showing seed only re-orders near-equal lines) */
  function ranked177g(I,it,A){var key=it.id+"\u0001"+A;if(I.memo[key])return I.memo[key];
    var R=I.BY[it.id]||{a:A,n:N177g(A),f:fold177g(A),cls:cls177g(A),art:art177g(A),wc:wc177g(A),len:A.length,lid:it.lid,ch:it.ch|0,bg:bg177g(A),st:stems177g(A),tg:{},pt:ptok177g(it.q),pf:N177g(it.q)};
    var pt=ptok177g(it.q),pf=N177g(it.q),out=[];
    I.X.forEach(function(c){if(c.id===it.id||c.en||c.blank||c.n===R.n)return;if(!fits177g(c.a,A,false))return;if(also177g(c,A,pt,pf))return;
      out.push({c:c,s:score177g(c,R,it)})});
    /* the same chapter only (its topic), unless the chapter has too few lines of this shape */
    var same=out.filter(function(o){return o.c.ch===(it.ch|0)});if(same.length>=6)out=same;
    out.sort(function(p,q){return q.s-p.s||(p.c.id<q.c.id?-1:1)});out=out.slice(0,24);I.memo[key]=out;return out}
  /* ctx: {idx, conf:[{id,c,p,n,r}], seed, isEn}. Returns null (leave the question as it is) or {opts, src} */
  function choose177g(it,q,ctx){
    if(!q||!it||!Array.isArray(q.opts)||q.recall||q.mirror||q.tq||q.flip160b||q.opts.length<3)return null;
    if(/___/.test(String(it.q||"")))return null;
    var Ao=null,i;for(i=0;i<q.opts.length;i++)if(q.opts[i]&&q.opts[i].ok){Ao=q.opts[i];break}
    if(!Ao||N177g(Ao.t)!==N177g(it.a))return null;var A=String(Ao.t);
    var isEn=ctx.isEn||function(){return false};if(isEn(A))return null;
    if(q.opts.some(function(o){return o&&/^(yes|no|sí|si)$/i.test(String(o.t||"").trim())}))return null;
    var own={};[].concat(it.wrong||[]).forEach(function(w){own[N177g(w)]=1});
    var slots=[];q.opts.forEach(function(o,j){if(o&&!o.ok&&!own[N177g(o.t)])slots.push(j)});
    if(!slots.length)return null;                            /* every wrong option is hand-written: they win */
    var I=ctx.idx,pt=ptok177g(it.q),pf=N177g(it.q),have={},haveF={};
    q.opts.forEach(function(o,j){if(slots.indexOf(j)<0){have[N177g(o.t)]=1;haveF[fold177g(o.t)]=1}});
    var picks=[],src=[];
    function okC(t,lenient){var n=N177g(t);if(!n||have[n]||haveF[fold177g(t)]||isEn(t)||/\.\.\.|…/.test(t)||String(t).length>Math.max(60,A.length*1.6))return false;
      if(!fits177g(t,A,lenient))return false;var c=I.BN[n];var rec=c||{a:t,f:fold177g(t)};if(also177g(rec,A,pt,pf))return false;
      for(var k=0;k<picks.length;k++){if(dice177g(bg177g(picks[k]),bg177g(t))>=.92)return false}return true}
    function take(t,why){if(picks.length>=slots.length)return;if(!okC(t,why==="conf"))return;have[N177g(t)]=1;haveF[fold177g(t)]=1;picks.push(String(t));src.push(why)}
    /* 1 own confusions (still unresolved: picked more often than answered right while shown) */
    var fa=fold177g(A),C=(ctx.conf||[]).filter(function(o){return o&&(o.n|0)>(o.r|0)}).slice().sort(function(a,b){return (b.n-(b.r|0))-(a.n-(a.r|0))||(a.p<b.p?-1:1)});
    C.forEach(function(o){if(o.id===it.id)take(o.p,"conf");else if(o.p&&fold177g(o.p)===fa&&o.c)take(o.c,"conf");else if(o.c&&fold177g(o.c)===fa&&o.p)take(o.p,"conf")});
    /* 2 the author's English glosses, turned into the Spanish lines ITEMS has for them */
    var clsA=cls177g(A);
    [].concat(it.wrong||[]).forEach(function(w){if(!isEn(w))return;var L=(I.G[gloss177g(w)]||[]).filter(function(r){return r.cls===clsA});if(!L.length)return;   /* same form: a noun with its article never stands against an adjective */
      var best=L.slice().sort(function(p,q2){return ((q2.ch===(it.ch|0))-(p.ch===(it.ch|0)))||(p.id<q2.id?-1:1)})[0];take(best.a,"gloss")});
    /* 3 the bank, ranked by confusability, near-equal lines rotated by the seed */
    var top=ranked177g(I,it,A),seed=String(ctx.seed||"");
    var Rf=typeof ctx.R==="function"?ctx.R:null;top.map(function(o){var rr=0;if(Rf){try{rr=+Rf(o.c.id)||0}catch(e){rr=0}}return{t:o.c.a,s:o.s+.12*(hash177g(seed+"|"+o.c.id)/4294967296)-RW177g*rr}}).sort(function(p,q2){return q2.s-p.s||(p.t<q2.t?-1:1)})
      .forEach(function(o){take(o.t,"bank")});
    if(!picks.length)return null;
    var opts=q.opts.map(function(o){return Object.assign({},o)}),changed=0;
    slots.forEach(function(j,k){if(k<picks.length&&N177g(opts[j].t)!==N177g(picks[k])){opts[j]={t:picks[k],ok:false};changed++}});
    /* a slot that could not be refilled keeps its old borrowed line, unless that line is now a duplicate */
    var seen={},dup=false;opts.forEach(function(o){var f=fold177g(o.t);if(seen[f])dup=true;seen[f]=1});if(dup)return null;
    if(!changed)return null;return{opts:opts,src:src}}
  return{N:N177g,fold:fold177g,cls:cls177g,dice:dice177g,bg:bg177g,also:also177g,fits:fits177g,index:index177g,choose:choose177g,ranked:ranked177g,hash:hash177g,gloss:gloss177g,score:score177g,
    syn:syn177g,migrate:migrate177g,logPick:logPick177g}
})();
if(typeof window==="undefined"||!window){if(typeof module!=="undefined"&&module)module.exports=CORE177g;return}
if(window.HZfx177g)return;
var ON177g=true;                                             /* kill switch */
var API177g=window.HZfx177g={core:CORE177g,off:!ON177g,stats:{seen:0,changed:0,conf:0,gloss:0,bank:0,logged:0}};
if(!ON177g)return;
function S177g(){return CORE177g.migrate(st)}
/* showings per item this session: only rotates the seeded tie-break, so it is kept in memory, not in the save
   (review fix: saving it added one key per item ever asked, up to ~24 KB on every save) */
var SHOW177g={};
var IDX177g=null;
function idx177g(){if(IDX177g)return IDX177g;var IT=window.ITEMS||(typeof ITEMS!=="undefined"?ITEMS:[]);var tg=window.HZtags120;
  var items=IT.map(function(x){if(!x)return null;var t=[];try{t=tg?tg(x.id):[]}catch(e){}return{id:x.id,a:x.a,q:x.q,lid:x.lid,ch:x.ch,off:x.off,tags:t}});
  IDX177g=CORE177g.index(items,isEn177g);return IDX177g}
function isEn177g(t){try{return !!(window.HZfx156b&&HZfx156b.isEn(t))}catch(e){return false}}
function today177g(){try{return typeof today==="function"?String(today()):""}catch(e){return ""}}
function conf177g(){var out=[];try{var L=(st.lm&&st.lm.conf)||{};Object.keys(L).forEach(function(k){var o=L[k];if(o&&o.id&&o.p)out.push({id:o.id,c:o.c,p:o.p,n:o.n|0,r:0})})}catch(e){}
  try{var c=S177g().c;Object.keys(c).forEach(function(k){var o=c[k];if(o&&o.id&&o.p)out.push({id:o.id,c:o.c,p:o.p,n:o.n|0,r:o.r|0})})}catch(e){}return out}
function fight177g(){try{if(typeof battle!=="undefined"&&battle&&battle.active)return true}catch(e){}return false}
function pass177g(it,q){if(API177g.off||!q||!it)return q;API177g.stats.seen++;
  var n=SHOW177g[it.id]|0,r=CORE177g.choose(it,q,{idx:idx177g(),conf:conf177g(),seed:it.id+"|"+today177g()+"|"+n,isEn:isEn177g,R:R177g});SHOW177g[it.id]=n+1;
  if(!r)return q;q.opts=r.opts;q.fx177g=r.src.slice();API177g.stats.changed++;r.src.forEach(function(w){API177g.stats[w]=(API177g.stats[w]|0)+1});return q}
try{if(typeof makeQ==="function"&&!makeQ.__z177g){var _mq177g=makeQ;makeQ=function(it,noRecall){var q=_mq177g.apply(this,arguments);
  try{if(noRecall===true&&!fight177g()){q=pass177g(it,q);reg177g(q)}}catch(e){window.HZ177gerr=String(e&&e.stack||e)}return q};makeQ.__z177g=1}}catch(e){}
/* the learner's own recall of a line (FSRS via recallP): a line you know well is easy to rule out by meaning */
function R177g(id){try{return typeof recallP==="function"?recallP(id):null}catch(e){return null}}
/* Repaso picks feed the confusion memory (fights already log theirs in st.lm.conf). chkDraw48 lives inside its own section, so
   the pick is read from the page: the lesson questions built through makeQ are kept in a short list and matched by their option
   texts when a [data-c48] button is clicked (capture phase, before the game disables the buttons). */
var REG177g=[];function key177g(ts){return ts.map(function(t){return CORE177g.N(String(t||"").replace(/<[^>]+>/g,""))}).join("|")}
function reg177g(q){try{if(!q||!q.opts||!q.it)return;q.__k177g=key177g(q.opts.map(function(o){return o.t}));REG177g.push(q);if(REG177g.length>80)REG177g.splice(0,REG177g.length-80)}catch(e){}}
function log177g(q,j){try{var r=CORE177g.logPick(S177g(),q,j,today177g(),150);if(r===1)API177g.stats.logged++;return r}catch(e){return 0}}
/* a button may carry extra text (a gloss, a key hint): each option text must appear inside its button, in order */
function find177g(bs){var T=bs.map(function(x){return CORE177g.N(x.textContent)});
  for(var i=REG177g.length-1;i>=0;i--){var q=REG177g[i];if(q.opts.length!==T.length)continue;
    if(q.__k177g===T.join("|")||q.opts.every(function(o,j){var n=CORE177g.N(String(o.t||"").replace(/<[^>]+>/g,""));return n&&T[j].indexOf(n)>=0}))return q}return null}
function click177g(ev){try{if(API177g.off)return;var b=ev.target&&ev.target.closest&&ev.target.closest("#view [data-c48]");if(!b||b.disabled)return;
  var q=find177g([].slice.call(document.querySelectorAll("#view [data-c48]")));if(q)log177g(q,+b.dataset.c48)}catch(e){}}
try{document.addEventListener("click",click177g,true)}catch(e){}
/* review fix: the item index (~60 ms once) is built in idle time after load, not on the first lesson question */
function warm177g(){try{if(!API177g.off&&!IDX177g)idx177g()}catch(e){}}
try{if(typeof requestIdleCallback==="function")requestIdleCallback(warm177g,{timeout:6000});else setTimeout(warm177g,3000)}catch(e){}
API177g.idx=idx177g;API177g.pass=pass177g;API177g.log=log177g;API177g.conf=conf177g;API177g.reg=REG177g;API177g.find=find177g;
window.HZ177gok=true;
})();
