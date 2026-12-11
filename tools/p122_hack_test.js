/* node tools/p122_hack_test.js : stubs the game globals, plays many sets, checks reporting, unlocks and option rules. */
/* s130 Deck: every back control (data-back) has an aria-label with Back or Close, so the Deck B button finds it; the shared pad layer is present */
{const src130=require("fs").readFileSync(require("path").join(__dirname,"p122_hack.js"),"utf8"),bs130=src130.match(/<button[^>]*\bdata-back\b[^>]*>/g)||[];
 require("assert")(bs130.length>0,"back buttons found");bs130.forEach(b=>require("assert")(/aria-label=[\s\S]*?\b(Back|Close)\b/.test(b),"back button without a Back/Close aria-label: "+b));
 require("assert")(/window\.HZp130pad=1/.test(src130)&&/data-pad[xy]|data-padlb|data-nopadx/.test(src130),"Deck pad layer and a pad shortcut present");}
const fs=require("fs"),path=require("path");
const src=fs.readFileSync(path.join(__dirname,"p122_hack.js"),"utf8");
let vm={};try{const p=process.argv[2];if(p)JSON.parse(fs.readFileSync(p,"utf8")).forEach(k=>vm[k]=["x.mp3",0,1])}catch(_){}
if(!Object.keys(vm).length)["Tengo una conversación con la señora Rina mañana.","La música aquí es increíble, mi amor.","Eso es típico de Cartagena, ¿cierto?","Vamos a la catedral después del almuerzo."].forEach(k=>vm[k]=["x.mp3",0,1]);
const ans=[],bus=[];let played=[],day="2026-12-10";
function el(){return{innerHTML:"",hidden:false,_q:[],querySelectorAll(){return[]},querySelector(){return null},focus(){},classList:{add(){},remove(){}}}}
const view=el();
const g={st:{},save(){},today:()=>day,esc:s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),toast(){},confetti(){},gainXP(){},
  sfx:{ok(){},tap(){},rank(){}},view,toWorld(){},openScreen(fn){fn()},VMAP:vm,ITEMS:[{q:"¿Qué es la información?",a:"info"}],
  HZbr90:{ans:(...a)=>ans.push(a)},HZbus:{emit:(e,p)=>bus.push([e,p])},HZfsrs120:{Rnow:()=>null},
  HZplaySeq:l=>played.push(l),setTimeout:()=>0,
  document:{getElementById:()=>null,head:{insertAdjacentHTML(){}},addEventListener(){}}};
g.window=g;
const fn=new Function(...Object.keys(g),src);fn(...Object.values(g));
const T=g.HZp122_hack_test;let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log("FAIL",m)}};
ok(T.RULES.length===12,"12 rules");T.RULES.forEach(r=>ok(r.w.length>=10&&r.w.length<=16,"words "+r.id+" "+r.w.length));
ok(g.HZparcheMods.length===1&&g.HZparcheMods[0].rank===0&&g.HZparcheMods[0].badge()==="1/12","registered + badge");
// options: Spanish only, never equal to English prompt, 3-4 options, exactly one right
T.RULES.forEach(r=>r.w.forEach(p=>{const rd=T.mkHack(T.WBY[r.id+":"+p[1].toLowerCase()]);ok(rd.opts.length>=3&&rd.opts.length<=4,"nopts "+p[1]);ok(rd.opts.filter(o=>o.ok).length===1,"one right "+p[1]);
  ok(p[0].toLowerCase()===p[1].toLowerCase()||!rd.opts.some(o=>o.t.toLowerCase()===p[0].toLowerCase()),"english as option "+p[0]);ok(new Set(rd.opts.map(o=>o.t.toLowerCase())).size===rd.opts.length,"dup "+p[1])}));
// s128 honest reach: no "words you can read" claim until an exploit is finished; partial use never counts
{const NEED_T=6,h=T.S(),id=T.RULES[0].id;ok(T.reachN()===0&&!/palabras<div|abre ~<b>/.test(T.stats().split("Siguiente")[0]),"fresh: no reach claim");
  ok(/este truco abre ~1\.200 palabras/.test(T.stats()),"current trick names its own reach");
  h.r[id]=NEED_T-1;ok(T.reachN()===0,"5 uses: still 0");h.r[id]=NEED_T;ok(T.reachN()===T.RULES[0].reach&&/1 truco completo abre ~<b>1\.200<\/b> palabras/.test(T.stats()),"finished: "+T.reachN());
  ok(!/Ya puedes leer/.test(T.stats()),"no 'ya puedes leer'");delete h.r[id]}
// play through: always pick the first option (mix of hits and misses)
let sets=0;const seenTypes=new Set();
while(T.S().u<12&&sets<200){T.start();for(let i=0;i<6;i++){const G=T.G;seenTypes.add(G.set[G.i].type);T.pick(i%2?0:G.set[G.i].opts.findIndex(o=>o.ok));T.next()}sets++;if(sets===3)day="2026-12-11"}
ok(T.S().u===12,"all unlocked after "+sets+" sets");console.log("sets to unlock all:",sets,"types:",[...seenTypes].join(","),"decoded:",T.decodedN(),"reach ~",T.reachN());
ok(seenTypes.has("fa"),"falsos amigos appear");
ok(ans.every(a=>/^hk:/.test(a[0])&&a[1]>=1&&a[1]<=5&&["cold","recent","audio"].includes(a[3])&&a[4]>=2),"ans shape");
console.log("kinds",JSON.stringify(ans.reduce((m,a)=>(m[a[3]]=(m[a[3]]||0)+1,m),{})));ok(ans.some(a=>a[3]==="cold")&&ans.some(a=>a[3]==="recent"),"cold and recent kinds");
ok(bus.filter(b=>b[1].pillar==="reflejo").length===ans.length,"reflejo per answer");
const au=ans.filter(a=>a[3]==="audio").length;ok(bus.filter(b=>b[1].pillar==="oido").length===au,"oido per audio round");console.log("answers",ans.length,"audio rounds",au,"played",played.length);
ok(bus.every(b=>b[0]==="p122"&&b[1].mod==="hack"&&(b[1].ms==null||b[1].ms>=0)),"bus shape");
// voiced-line coverage
const withLine=Object.values(T.WBY).filter(w=>T.lineFor(w.es)).map(w=>w.es);console.log("words with a voiced line:",withLine.length,withLine.join(", "));
const oidoable=Object.values(T.WBY).filter(w=>{const L=T.lineFor(w.es);return L&&T.oidoOpts(w,L)});console.log("Oído-ready words:",oidoable.length);
console.log(fail?fail+" FAILED":"all ok");process.exit(fail?1:0);
