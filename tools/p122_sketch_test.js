/* node tools/p122_sketch_test.js : logic test for the ✏️ Boceto module with stubbed globals (no browser) */
/* s130 Deck: every back control (data-back) has an aria-label with Back or Close, so the Deck B button finds it; the shared pad layer is present */
{const src130=require("fs").readFileSync(require("path").join(__dirname,"p122_sketch.js"),"utf8"),bs130=src130.match(/<button[^>]*\bdata-back\b[^>]*>/g)||[];
 require("assert")(bs130.length>0,"back buttons found");bs130.forEach(b=>require("assert")(/aria-label=[\s\S]*?\b(Back|Close)\b/.test(b),"back button without a Back/Close aria-label: "+b));
 require("assert")(/window\.HZp130pad=1/.test(src130)&&/data-pad[xy]|data-padlb|data-nopadx/.test(src130),"Deck pad layer and a pad shortcut present");}
const fs=require("fs"),path=require("path"),assert=require("assert");
const src=fs.readFileSync(path.join(__dirname,"p122_sketch.js"),"utf8");
const el=()=>({onclick:null,disabled:false,dataset:{},classList:{add(){},remove(){},toggle(){}},style:{},addEventListener(){},focus(){},getContext:()=>null,click(){this.onclick&&this.onclick()}});
const doc={_l:[],addEventListener(t,f){this._l.push([t,f])},getElementById:()=>el(),head:{appendChild(){}},createElement:()=>el()};
const view={hidden:false,innerHTML:"",querySelectorAll:()=>[],querySelector:()=>null};
const calls={ans:[],bus:[]};
const g={window:{},document:doc,view,st:{fs120:{"m:L1:0":{l:3},"b:kiosco:0":{l:2},"x:ok":{l:1}},e108:{w:{"muelle":{h:1.5,u:0},"agua":{h:3,u:2}}}},
  save(){},today:()=>g._today,_today:"2026-12-10",esc:s=>String(s),toast(){},confetti(){},gainXP(){},sfx:{ok(){},tap(){},rank(){}},
  openScreen(fn){fn()},toWorld(){},performance:{now:()=>Date.now()},requestAnimationFrame(){},setTimeout(){},
  IBY:{"m:L1:0":{id:"m:L1:0",q:"How do you ask for a black coffee?",a:"¿Me regala un tinto?"}},
  VMAP:{"¿Me regala un tinto, por favor?":["a",0,1],"Siga derecho tres cuadras y luego a la izquierda.":["a",0,1]},
  vizFind58:t=>/tinto/.test(t)?{w:"tinto",i:"☕",en:"black coffee",es:"Tinto"}:null};
g.window.HZd108=()=>({words:{"muelle":["pier",.15],"lancha":["boat",.2]},enc:{kiosco:{beats:[{say:"¡Arepas de huevo!",w:["arepa"]}]}}});
g.window.HZs108=()=>g.st.e108;
g.window.HZbr90={ans:(...a)=>calls.ans.push(a)};g.window.HZbus={emit:(e,p)=>calls.bus.push([e,p])};
g.window.HZplaySeq=()=>true;
const names=Object.keys(g);
new Function(...names,src)(...names.map(k=>g[k]));
const T=g.window.HZp122_sketch_test;assert(T,"test hook");
assert(g.window.HZparcheMods.length===1&&g.window.HZparcheMods[0].id==="sketch"&&g.window.HZparcheMods[0].rank===0);
const ws=T.candidates().list.map(c=>c.w);console.log("candidates:",ws.join(", "));
assert(ws.includes("regalar")&&ws.includes("tinto"),"IBY lapse item maps to regalar + tinto");
assert(ws.includes("arepa"),"beat lapse maps to arepa");
assert(ws.includes("muelle")&&!ws.includes("agua"),"libreta fumbles only");
assert(T.wordsInText("Ajá, mi llave").includes("mi llave")&&!T.wordsInText("Ajá, mi llave").includes("llave"));
assert(!T.wordsInText("¿Y qué trajiste ahí?").includes("ajá"),"word boundary");
assert.strictEqual(T.vmapLine("tinto"),"¿Me regala un tinto, por favor?");
assert.strictEqual(T.hookFor("tinto").kw,"TINT-oh");
console.log("badge:",g.window.HZparcheMods[0].badge());
/* draw (skip) then same-day check is "recent" */
T.BC.ph="draw";T.BC.q=["tinto"];T.BC.i=0;T.BC.sess=[];T.finish("tinto",false);
assert.strictEqual(T.state().m.tinto.d0,"2026-12-10");
assert.strictEqual(T.BC.ph,"check");const opts=T.BC.opts.o;assert.strictEqual(opts.length,3);assert(opts.includes("tinto"));
T.pick(opts.indexOf("tinto"),"recent");
let a=calls.ans.pop();assert.deepStrictEqual(a,["bc:tinto",1,true,"recent",3]);
let b=calls.bus.pop();assert.strictEqual(b[0],"p122");assert.strictEqual(b[1].mod,"sketch");assert.strictEqual(b[1].pillar,"reflejo");assert.strictEqual(b[1].chunk,"tinto");assert.strictEqual(b[1].dialect,"costeno");
assert.deepStrictEqual(T.dueChecks(),[],"nothing due the same day");
/* next day: cold check, a miss sends it back to draw with no other cost */
g._today="2026-12-11";assert.deepStrictEqual(T.dueChecks(),["tinto"]);
T.startCheck(["tinto"],"cold");const o2=T.BC.opts.o;T.pick(o2.findIndex(x=>x!=="tinto"),"cold");
a=calls.ans.pop();assert.deepStrictEqual(a,["bc:tinto",1,false,"cold",3]);
assert.strictEqual(T.state().m.tinto.redo,1);assert(T.toDraw().some(c=>c.w==="tinto"),"back in the draw list");
console.log("p122_sketch tests passed");
