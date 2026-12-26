/* node tools/p122_det_test.js — builds the Detective cases from the real VMAP in cur/emp.html and plays them with stubbed globals */
/* s130 Deck: every back control (data-back) has an aria-label with Back or Close, so the Deck B button finds it; the shared pad layer is present */
{const src130=require("fs").readFileSync(require("path").join(__dirname,"p122_det.js"),"utf8"),bs130=src130.match(/<button[^>]*\bdata-back\b[^>]*>/g)||[];
 require("assert")(bs130.length>0,"back buttons found");bs130.forEach(b=>require("assert")(/aria-label=[\s\S]*?\b(Back|Close)\b/.test(b),"back button without a Back/Close aria-label: "+b));
 require("assert")(/window\.HZp130pad=1/.test(src130)&&/data-pad[xy]|data-padlb|data-nopadx/.test(src130),"Deck pad layer and a pad shortcut present");}
const fs=require("fs"),path=require("path");
const html=fs.readFileSync(path.join(__dirname,"..","cur","emp.html"),"utf8");
const a=html.indexOf("VMAP={",125000000)+5,b=html.indexOf("};\nObject.assign(VMAP,",a)+1;
const VMAP=Function("return "+html.slice(a,b))();
const c=html.indexOf("Object.assign(VMAP,",b)+19,d=html.indexOf("});window.HZvm88",c)+1;
Object.assign(VMAP,Function("return "+html.slice(c,d))());
let day="2026-12-10";const log={ans:[],bus:[],played:[]};
const dummy={focus(){},dataset:{}};const view={innerHTML:"",querySelector:()=>dummy,querySelectorAll:()=>[]};
const G={VMAP,st:{},save(){},today:()=>day,esc:t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),toast(){},confetti(){},gainXP(){},sfx:{ok(){},tap(){}},
  view,openScreen:f=>f(),toWorld(){},HZplaySeq:l=>{log.played.push(...l);return true},
  HZbr90:{ans:(...x)=>log.ans.push(x)},HZbus:{emit:(e,p)=>log.bus.push([e,p])},setTimeout:f=>f()};
G.window=G;
new Function(...Object.keys(G),fs.readFileSync(path.join(__dirname,"p122_det.js"),"utf8"))(...Object.values(G));
const T=G.HZp122_det_test,cs=T.cases();let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log("FAIL",m)}};
console.log(cs.length+" cases");cs.forEach(x=>console.log(`#${x.no} ${x.id} (${x.n} lines, ${x.pillar}) clues=${x.clues.length} target=«${x.target}» cold=«${x.cold}» ${x.state}`));
ok(cs.length>=8,"at least 8 cases");
cs.forEach(x=>{ok(x.n>=4,x.id+" >=4 lines");ok(x.clues.length===3&&x.clues.every(t=>VMAP[t]),x.id+" 3 voiced clues");ok(VMAP[x.target]&&VMAP[x.cold],x.id+" voiced target");
  x.clues.forEach(t=>ok(T.gl[t]||false,x.id+" gist for «"+t+"»"))});
/* Baye is only ever on a call: his in-person clips (Bocachica fishing, the beer, the dominó table, his youth in Cartagena) join no case */
{const NO=["Cuando quieras te llevo a pescar a Bocachica, ¿te provoca?","¿Quieres una cerveza bien fría?","Cuando yo era joven, Cartagena era muy diferente.","Bienvenido. Siéntate, que el dominó no se juega solo."];
 ok(!!VMAP[NO[0]],"the Bocachica clip is still in the voice map here, so the next check is not trivial");
 cs.forEach(x=>x.clues.concat(x.targets||[],[x.target,x.cold]).forEach(t=>ok(NO.indexOf(t)<0,x.id+": in-person Baye clip in a case file «"+t+"»")));
 ok(NO.every(t=>!T.gl[t]),"no gist kept for an in-person Baye clip")}
T.fam.forEach(f=>Object.entries(f.t).forEach(([l,v])=>{ok(f.re.test(l),f.id+" target fits own family «"+l+"»");v.miss.forEach(m=>ok(m!==l,"miss differs"))}));
ok(cs[0].state==="open"&&cs[1].state==="locked","unlock order");
T.open(cs[0].id);ok(/dt-hl/.test(view.innerHTML),"clues highlighted");
ok(!T.pick(true),"no pick during clues");
ok(T.due().length===0,"nothing cold before any solve");
ok(T.predict()&&/class="opt"/.test(view.innerHTML),"predict shows options");
ok((view.innerHTML.match(/class="opt"/g)||[]).length===3,"3 options");
ok(T.pick(false),"wrong pick accepted");
let A=log.ans.pop();ok(A[0]==="dt:"+cs[0].id+":1"&&A[1]>=1&&A[2]===false&&A[3]==="recent"&&A[4]===3,"ans recent "+JSON.stringify(A));
let B=log.bus.pop();ok(B[0]==="p122"&&B[1].mod==="det"&&B[1].pillar===cs[0].pillar&&B[1].ok===false&&typeof B[1].ms==="number"&&B[1].chunk===cs[0].target,"bus "+JSON.stringify(B));
ok(log.played.pop()===cs[0].target,"real line plays on reveal");
ok(/Caso resuelto/.test(view.innerHTML)&&/Truco costeño/.test(view.innerHTML),"reveal card");
ok(T.cases()[0].state==="solved"&&T.cases()[1].state==="open","miss still solves and unlocks next");
ok(T.due().length===0,"not cold same day");
day="2026-12-11";ok(T.due()[0]===cs[0].id,"cold next day");
T.cold();ok(/Caso frío/.test(view.innerHTML),"cold screen");ok(T.pick(true),"cold pick");
A=log.ans.pop();ok(A[3]==="cold"&&A[2]===true&&A[0]==="dt:"+cs[0].id+":2","ans cold "+JSON.stringify(A));
ok(T.due().length===0,"cold done for the day");
const mods=G.HZparcheMods.find(m=>m.id==="det");ok(mods&&mods.rank===1&&/casos/.test(mods.badge()),"registered "+(mods&&mods.badge()));
process.exitCode=fail?1:0;console.log(fail?fail+" failures":"all checks passed");
if(process.argv[2]==="-v")T.cases().forEach(x=>{T.open(x.id);console.log("#"+x.no,x.id,(view.innerHTML.match(/<div class="es">.*?<\/div>/g)||[]).join(" | "))});
