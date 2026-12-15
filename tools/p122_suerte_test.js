/* node tools/p122_suerte_test.js : logic test for p122_suerte.js with stubbed globals (no browser) */
/* s130 Deck: every back control (data-back) has an aria-label with Back or Close, so the Deck B button finds it; the shared pad layer is present */
{const src130=require("fs").readFileSync(require("path").join(__dirname,"p122_suerte.js"),"utf8"),bs130=src130.match(/<button[^>]*\bdata-back\b[^>]*>/g)||[];
 require("assert")(bs130.length>0,"back buttons found");bs130.forEach(b=>require("assert")(/aria-label=[\s\S]*?\b(Back|Close)\b/.test(b),"back button without a Back/Close aria-label: "+b));
 require("assert")(/window\.HZp130pad=1/.test(src130)&&/data-pad[xy]|data-padlb|data-nopadx/.test(src130),"Deck pad layer and a pad shortcut present");}
const fs=require("fs"),assert=require("assert");
const g=global;let day="2026-01-01";const calls=[],emits=[],toasts=[];
g.window=g;g.st={cash:0,look:{own:[]},p122:{},prd119:{}};g.save=()=>{};g.today=()=>day;g.esc=t=>String(t);g.toast=t=>toasts.push(t);g.confetti=()=>{};g.gainXP=()=>{};
g.sfx={ok(){},tap(){},rank(){}};g.mode="world";g.view={innerHTML:"",hidden:true,querySelectorAll:()=>[],querySelector:()=>null};
g.openScreen=fn=>{g.mode="screen";fn()};g.toWorld=()=>{g.mode="world"};g.updHud=()=>{};
g.document={getElementById:()=>null,createElement:()=>({style:{}}),head:{appendChild(){}},body:{appendChild(){}},addEventListener(){}};
g.LOOKS={a:{n:"Gorra A",crate:1},b:{n:"Gorra B",crate:1},c:{n:"Camisa",price:5}};let careN=0;g.openCare=()=>(careN++,{t:"Cofre"});
g.HZvm88={};g.HZplaySeq=()=>{};g.HZbr90={ans:(...a)=>calls.push(a)};g.HZbus={on(){},emit:(e,p)=>emits.push([e,p])};
g.setTimeout=f=>{try{f()}catch(_){}return 0};g.setInterval=()=>0;
/* real PRD, copied from tools/fx119.js */
const CC={};const rateOf=C=>{let e=0,surv=1;for(let n=1;n<=Math.ceil(1/C)+1;n++){const q=Math.min(1,C*n);e+=n*surv*q;surv*=1-q;if(surv<=0)break}return 1/e};
const cFor=p=>{const k=p.toFixed(4);if(CC[k])return CC[k];let lo=0,hi=p;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(rateOf(m)<p)lo=m;else hi=m}return CC[k]=(lo+hi)/2};
g.HZprdChance=(k,p)=>Math.min(1,cFor(p)*((st.prd119[k]||0)+1));
g.HZprd=(k,p)=>{const n=st.prd119[k]||0,h=Math.random()<Math.min(1,cFor(p)*(n+1));st.prd119[k]=h?0:n+1;return h};
new Function(fs.readFileSync(__dirname+"/p122_suerte.js","utf8"))();
const T=g.HZp122_suerte_test,mod=g.HZparcheMods.find(m=>m.id==="suerte"),A=g.HZsuerte123;
assert(mod&&mod.rank===0&&mod.icon==="🎲"&&mod.available());assert(/hoy gratis/.test(mod.badge()));
assert.strictEqual(T.numES(47),"cuarenta y siete");assert.strictEqual(T.numES(74),"setenta y cuatro");assert.strictEqual(T.numES(0),"cero");assert.strictEqual(T.numES(21),"veintiuno");
/* every screen renders and every Spanish option list is English-free */
const EN=/\b(the|you|your|and|with|for|is|are|please|thanks)\b/i;
for(const k in T.screens){g.mode="screen";T.screens[k]();assert(!/ILR/.test(view.innerHTML),k)}
T.TAUNTS.forEach(x=>x.c.forEach(c=>assert(!EN.test(c),c)));T.WORDS.forEach(w=>assert(!EN.test(w.d),w.d));
T.EVENTS.forEach(e=>e.steps().forEach(s=>s.ch.forEach(c=>assert(!EN.test(c.say),c.say))));
/* chance: 1000 days, free daily ticket, settle next day */
let jp=0,one=0,none=0,minCash=1e9;
for(let d=0;d<1000;d++){day=new Date(Date.UTC(2026,0,1)+d*864e5).toISOString().slice(0,10);
  for(const tk of T.chPending()){const r=T.chSettle(tk);if(r.match===2){jp++;assert(r.coins===T.limits.CH_JP&&r.win===tk.n)}else if(r.match===1){one++;assert(r.coins===T.limits.CH_ONE);
      const a=Math.floor(tk.n/10),b=tk.n%10,x=Math.floor(r.win/10),y=r.win%10;assert((a===x)!==(b===y))}else{none++;assert(r.coins===0&&Math.floor(r.win/10)!==Math.floor(tk.n/10)&&r.win%10!==tk.n%10)}
    minCash=Math.min(minCash,st.cash)}
  const n=T.chOptions()[0],r=T.chBuy(n);assert(r.ok&&r.free&&r.cost===0);minCash=Math.min(minCash,st.cash)}
console.log("chance 1000 draws: jackpot",jp,"one",one,"none",none);
assert(jp>=4&&jp<=18,"jackpot ~1%: "+jp);assert(one>=150&&one<=210,"one ~18%: "+one);assert(minCash>=0);
assert(st.look.own.length===0&&careN===0,"chance pays coins only: no looks, no care packages");
/* s126: a ticket bought today is drawn today (no "come back tomorrow" hook) */
day="2029-06-01";st.cash=0;assert(T.chBuy(33).ok);assert(T.chPending().some(t=>t.n===33),"today's ticket is drawable now");T.chSettle(T.chPending()[0]);
/* paid extra tickets, and broke players */
day="2030-01-01";st.cash=0;assert(T.chBuy(5).ok);assert.strictEqual(T.chBuy(6).err,"cash");st.cash=12;assert(T.chBuy(6).ok&&st.cash===7);assert(T.chBuy(7).ok&&st.cash===2);assert.strictEqual(T.chBuy(8).err,"max");
/* verify options hold the right answer and are distinct */
for(let n=0;n<100;n++){const o=T.chVerify(n);assert(o.includes(n)&&new Set(o).size===3)}
/* freeTicket: stacks to 3, toasts, bypasses the daily cap, costs nothing */
day="2030-01-02";st.cash=0;toasts.length=0;assert(T.chBuy(1).ok);assert.strictEqual(T.chBuy(2).err,"cash");
A.freeTicket();A.freeTicket();A.freeTicket();assert.strictEqual(A.freeTicket(),3);assert(toasts.every(t=>t==="🎟 ¡Un boleto gratis!"));
assert(T.chBuy(2).ok&&T.chBuy(3).ok&&T.chBuy(4).ok&&st.cash===0&&T.S().bonus===0);
/* scratch cards */
st.cash=0;let win=0,big=0,n=2000,pay=0;
for(let i=0;i<n;i++){const c=T.scGen(),cnt={};c.cells.forEach(x=>cnt[x.w]=(cnt[x.w]||0)+1);const m=Object.values(cnt);
  assert.strictEqual(c.cells.length,6);
  if(c.win){win++;assert(m.includes(3)&&m.filter(v=>v>1).length===1,"exactly one triple, no extra pairs");if(c.prize==="grande")big++;pay+=T.scPay(c)}
  else assert(m.every(v=>v===1),"a loss has no pair at all (no near-miss)");assert(st.cash>=0)}
console.log("scratch",win+"/"+n,"big",big);assert(win/n>.19&&win/n<.25,"scratch ~22%: "+win/n);assert(big>=win*.02&&big<=win*.09);
/* scratch purchase: first free, then paid, never below zero */
day="2031-01-01";st.cash=0;assert(T.scBuy().free);assert.strictEqual(T.scBuy().err,"cash");st.cash=5;assert(T.scBuy().cost===5&&st.cash===0);
/* s154: scratch cards are capped at 3 a day (each card is worth more than its $5 on average) */
st.cash=500;assert(T.scBuy().ok);assert.strictEqual(T.scBuy().err,"max");day="2031-01-02";assert(T.scBuy().ok);
/* domino */
/* s126: tiles never depend on the Spanish answer */
function play(acc,tier){st.cash=100;const gm=T.dmStart(tier);assert(gm&&!gm.err);while(!gm.done){const x=gm.q[gm.t];T.dmReply(gm,Math.random()<acc?x.ok:(x.ok+1)%3)}const r=T.dmEnd(gm);assert(st.cash>=0);return r.win}
let wp=0,wr=0;for(let i=0;i<1500;i++){if(play(1,i%4))wp++;if(play(1/3,1))wr++}
console.log("domino perfect",wp/1500,"random",wr/1500);assert(wp/1500>.42&&wp/1500<.58&&wr/1500>.42&&wr/1500<.58,"50/50 either way");
assert(Math.abs(T.dmP()-0.5)<1e-9);
st.cash=3;assert.strictEqual(T.dmStart(1).err,"cash");assert(T.dmStart(0).stake===0&&st.cash===3);
st.cash=10;let gm=T.dmStart(2);assert.strictEqual(st.cash,0);while(!gm.done)T.dmReply(gm,gm.q[gm.t].ok);const e=T.dmEnd(gm);assert(e.win?st.cash===20:st.cash===0);
/* surprises: all events reachable, pay >= 0, free choices never lose coins */
const seen={};st.cash=0;
for(let i=0;i<1200;i++){const id=A.surprise();seen[id]=1;const sr=T.sr();assert(sr.ev.id===id);
  for(let s=0;s<sr.steps.length;s++){const ch=sr.steps[s].ch;assert(ch.length>=2&&ch.length<=3);assert(ch.filter(c=>c.ok===true).length<=1);sr.hist.push(Math.floor(Math.random()*ch.length))}
  const before=st.cash,p=T.evPay(sr.ev,sr.hist);assert(p.coins>=0&&st.cash>=before)}
T.EVENTS.forEach(ev=>assert(seen[ev.id],"event never rolled: "+ev.id));
assert(careN===0,"surprises pay coins only");T.EVENTS.forEach(ev=>assert(!ev.care));
/* usted with Baye in every reply, new taunts present */
T.TAUNTS.forEach(x=>assert(!/\b(tuyo|apures|afanes|Mírate|te gano|lavas tú)\b/.test(x.c[0]),x.c[0]));
assert(T.TAUNTS.some(x=>/Capicúa/.test(x.t))&&T.TAUNTS.some(x=>/Se trancó/.test(x.t)));
/* auto-timer: ~20% of world checks, never while a screen is open, never twice while the chip is lit */
let fired=0;for(let i=0;i<5000;i++){g.mode="world";T.S().chip=false;if(T.suTick())fired++}
console.log("timer rate",fired/5000);assert(fired/5000>.17&&fired/5000<.23);
g.mode="screen";T.S().chip=false;for(let i=0;i<200;i++)assert(!T.suTick());g.mode="world";T.S().chip=true;assert(!T.suTick());
/* reporting: prefix, cold on an earlier day, p122 pillar */
calls.length=0;emits.length=0;day="2040-01-01";T.suAns("num:47",true,3,"oido","x");day="2040-01-03";T.suAns("num:47",false,3,"oido","x");
assert(calls[0][0]==="su:num:47"&&calls[0][3]==="recent"&&calls[1][3]==="cold"&&calls[1][2]===false);
assert(emits.every(x=>x[0]==="p122"&&x[1].mod==="suerte"&&x[1].pillar==="oido"));
console.log("p122_suerte ok");
