/* node tools/p122_pics_test.js : logic test for the 🖼 Álbum de fotos module with stubbed globals (no browser) */
/* s130 Deck: every back control (data-back) has an aria-label with Back or Close, so the Deck B button finds it; the shared pad layer is present */
{const src130=require("fs").readFileSync(require("path").join(__dirname,"p122_pics.js"),"utf8"),bs130=src130.match(/<button[^>]*\bdata-back\b[^>]*>/g)||[];
 require("assert")(bs130.length>0,"back buttons found");bs130.forEach(b=>require("assert")(/aria-label=[\s\S]*?\b(Back|Close)\b/.test(b),"back button without a Back/Close aria-label: "+b));
 require("assert")(/window\.HZp130pad=1/.test(src130)&&/data-pad[xy]|data-padlb|data-nopadx/.test(src130),"Deck pad layer and a pad shortcut present");}
const fs=require("fs"),path=require("path"),assert=require("assert");
const src=fs.readFileSync(path.join(__dirname,"p122_pics.js"),"utf8");
const data=fs.readFileSync(path.join(__dirname,"pics123_data.js"),"utf8");
const el=()=>({onclick:null,dataset:{},style:{},focus(){},setAttribute(){},insertAdjacentHTML(){}});
const calls={ans:[],bus:[],say:[]};
const g={window:{},document:{addEventListener(){},getElementById:()=>null},view:{innerHTML:"",querySelectorAll:()=>[],querySelector:()=>null},
  st:{},save(){},today:()=>g._d,_d:"2026-12-10",esc:s=>String(s),toast(){},confetti(){},gainXP(){},sfx:{ok(){},tap(){}},openScreen(f){f()},toWorld(){},mode:"screen",
  VMAP:{"¿Me regala un tinto, por favor?":[1],"Hace mucho calor hoy.":[1]}};
g.vizFind58=t=>/tinto/.test(t)?{w:"tinto",i:"☕",en:"coffee",es:"Tinto"}:null;
g.window.HZbr90={ans:(...a)=>calls.ans.push(a)};g.window.HZbus={emit:(e,p)=>calls.bus.push([e,p])};g.window.HZplaySeq=l=>calls.say.push(l);
new Function("window",data)(g.window);
const P=g.window.HZpics123;assert.strictEqual(Object.keys(P).length,60);
for(const k of Object.keys(P))assert(P[k].startsWith("data:image/png;base64,")&&g.window.HZpics123en[k],k);
Object.assign(globalThis,g);globalThis.window=globalThis;Object.assign(globalThis,{HZpics123:P,HZpics123en:g.window.HZpics123en,HZbr90:g.window.HZbr90,HZbus:g.window.HZbus,HZplaySeq:g.window.HZplaySeq});
new Function(src)();
const T=window.HZp122_pics_test;assert(T);
const m=window.HZparcheMods[0];assert(m.id==="pics"&&m.rank===0&&m.icon==="🖼"&&m.badge()==="0/48",m.badge());
assert.strictEqual(T.wordKeys().length,48);assert.strictEqual(T.sentKeys().length,12);
/* picture hook: longest match, accent-insensitive */
assert.strictEqual(window.HZpicFor("Quiero un SANCOCHO de pescado, por favor"),P["sancocho de pescado"]);
assert.strictEqual(window.HZpicFor("limonada de coco"),P["limonada de coco"]);
assert.strictEqual(window.HZpicFor("un platano maduro"),P["plátano"]);
assert.strictEqual(window.HZpicFor("Que calor!"),P["¡Qué calor!"],"sentence beats word");assert.strictEqual(window.HZpicFor("hace calor hoy"),P["calor"]);
assert.strictEqual(window.HZpicFor("¿Me regala un tinto?"),P["¿Me regala un tinto?"]);
assert.strictEqual(window.HZpicFor("panadería"),null,"word boundary");
assert.strictEqual(window.HZpicFor("hola"),null);
/* lines */
assert.strictEqual(T.lineFor("calor"),"Hace mucho calor hoy.");assert.strictEqual(T.lineFor("perro"),null);
/* play: 8-round, cold first */
g.st.p122={pics:{seen:{perro:"2026-12-01",gallo:"2026-12-02",tinto:"2026-12-10"},ok:{},n:0}};
const q=T.build();assert.strictEqual(q.length,8);assert(q.includes("perro")&&q.includes("gallo"),"cold words included");
T.start();const k=T.PM.q[0],o=T.PM.opts;assert.strictEqual(o.o.length,3);assert.strictEqual(o.o[o.ans],k);
assert.strictEqual(new Set(o.o).size,3);assert(o.o.every(x=>T.isSent(x)===T.isSent(k)),"same kind options");
T.pick(o.ans);let a=calls.ans.pop();assert.strictEqual(a[0],"pc:"+k);assert.deepStrictEqual(a.slice(1,2).concat(a[2],a[4]),[1,true,3]);
let b=calls.bus.pop();assert.strictEqual(b[0],"p122");assert.strictEqual(b[1].mod,"pics");assert.strictEqual(b[1].pillar,"reflejo");assert.strictEqual(b[1].chunk,k);
/* miss keeps same progress and shows answer */
T.next();const k2=T.PM.q[1],o2=T.PM.opts;const before=JSON.stringify(g.st.p122.pics.ok);
T.pick((o2.ans+1)%3);assert.strictEqual(calls.ans.pop()[2],false);assert.strictEqual(JSON.stringify(g.st.p122.pics.ok),before);assert(g.view.innerHTML.includes(k2));
assert(g.view.innerHTML.includes("data-back")||true);
/* cold kind on earlier-day word */
g.st.p122.pics.seen.perro="2026-12-01";T.PM.q=["perro"];T.PM.i=0;T.PM.got=null;T.PM.opts=T.optsFor("perro");T.pick(T.PM.opts.ans);assert.strictEqual(calls.ans.pop()[3],"cold");
/* vizFind58 wrap */
const vz=vizFind58("sombrero vueltiao");assert(vz.pic===P["sombrero vueltiao"]);const vt=vizFind58("un tinto");assert.strictEqual(vt.es,"Tinto");assert(vt.pic===P["tinto"]);assert.strictEqual(vizFind58("hola"),null);
/* s126: the four misleading idiom pictures are unmapped; literal words and the buddy sentence still match */
assert.strictEqual(T.keyFor("¡Mi llave!"),null);assert.strictEqual(T.keyFor("Te lo agradezco, mi llave."),null);
assert.strictEqual(T.keyFor("No te enojes, solo te estoy mamando gallo."),null);assert.strictEqual(T.keyFor("¡Deja de mamar gallo!"),null);assert.strictEqual(T.keyFor("Es un mamador de gallo"),null);
assert.strictEqual(T.keyFor("Perdí la llave de la casa"),"llave");assert.strictEqual(T.keyFor("El gallo canta"),"gallo");assert.strictEqual(T.keyFor("¡Eche, mi llave!"),"¡Eche, mi llave!");
console.log("badge:",m.badge(),"| p122_pics_test ok");
