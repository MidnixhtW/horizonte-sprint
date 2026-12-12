/* savesize_test (s138 Phase 0.4): how big is the save on day 30, and how much of the 5 MB localStorage quota is left?
   Usage: node tools/savesize_test.js [page.html]   (default cur/emp.html; headless Edge, fresh profile; never a real save)
   A day-30 save is SIMULATED with the game's own recorders and the content sizes, as an upper bound, not a real player:
     1 every question id in the game answered three times through record(id, ok)  (2 right, 1 wrong) = st.seen / hist / w / dex ...
     2 La Campaña: all 30 days of data/mi_espanol.json written as done, every phrase seen, ten step logs of 40 short lines per day
     3 the Las Tierras coach: one entry for every spoken line, and every recorded phrase
     4 a login / daily record for 30 days
   It prints the bytes of st, the five biggest keys, and the whole origin (main key + .bak + .bad + the other keys), against the quota
   (Chromium: 5,242,880 characters per origin counting keys and values; 5 MB is the figure used here, stricter than the 10 MB of UTF-16 bytes).
   Fails if the whole origin (main save + daily backup + the rest) is over 60 % of the quota in this deliberately heavy simulation. */
const path = require('path'), fs = require('fs'), { launch, sleep } = require('./cdp150.js');
const file = path.resolve(process.argv[2] || path.join(__dirname, '../cur/emp.html')), K = 'horizonteSprint1', QUOTA = 5 * 1024 * 1024;
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/mi_espanol.json'), 'utf8'));
const days = data.days.map(d => ({ day: d.day, ids: d.new_phrases || [] }));
const SIM = `(async()=>{const R={},sl=ms=>new Promise(r=>setTimeout(r,ms));const D=${JSON.stringify(days)};
 await sl(1500);try{toWorld()}catch(e){}R.fresh=JSON.stringify(st).length;
 let n=0;const si=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='horizonteSprint1')return;return si.apply(this,arguments)};  /* record() saves every time; only the final save counts */
 try{for(const id of Object.keys(IBY)){try{record(id,true);record(id,true);record(id,false);n++}catch(e){}if(n%100===0)await sl(0)}}catch(e){R.recErr=String(e)}Storage.prototype.setItem=si;R.recorded=n;R.afterRecord=JSON.stringify(st).length;
 const td=new Date(),dd=k=>new Date(+td-k*864e5).toISOString().slice(0,10);
 st.p122=st.p122||{};const c=st.p122.campana=st.p122.campana||{};c.d0=dd(30);c.days=c.days||{};c.seen=c.seen||{};c.own=c.own||{};c.ok=c.ok||{};c.tr=c.tr||{};c.sto=c.sto||{};
 const steps=["frases","escucha","charla","llamada","tarjeta","mision","repaso","ear","oido","informe"];
 for(const d of D){const R2=c.days[d.day]={st:{},sown:d.ids.slice(),done:dd(30-d.day),log:[],res:3};steps.forEach(s=>{R2.st[s]="x"+d.day;for(let i=0;i<4;i++)R2.log.push(s+" "+d.ids[i%Math.max(1,d.ids.length)]+" ok "+i)});
   for(let i=0;i<30;i++)R2.log.push("p"+String(100+i)+" "+(i%3?"1":"0"));d.ids.forEach(id=>{c.seen[id]=dd(30-d.day);c.own[id]=1;c.ok[id]={r:2,w:1,d:dd(30-d.day)}})}
 R.afterCampana=JSON.stringify(st).length;
 try{const Z=TZdebug.Z;Z.co=Z.co||{n:0,sk:0,it:{}};const vm=Object.keys(window.HZvm88||{});const voices=vm.length?vm:D.flatMap(d=>d.ids);voices.forEach((v,i)=>{Z.co.it[v]={d:0.432,n:3,s:.5,df:6,t:Date.now(),due:Date.now()+86400000*(i%9)}});R.voices=voices.length}catch(e){R.coErr=String(e)}
 st.login={last:dd(0),n:30};st.dlog=st.dlog||{};for(let i=0;i<30;i++)st.dlog[dd(i)]={ans:40,wins:5,sj:2,min:15};st.daily=st.daily||{};st.daily.streak=30;
 save();await sl(600);R.total=JSON.stringify(st).length;
 R.top=Object.entries(st).map(([k,v])=>[k,JSON.stringify(v).length]).sort((a,b)=>b[1]-a[1]).slice(0,6);
 const stored=localStorage.getItem("${K}");R.stored=stored?stored.length:0;
 R.coKeys=0;try{R.coKeys=Object.keys(TZdebug.Z.co.it).length}catch(e){}
 return R})()`;
(async () => {
  const C = await launch(9356); let R;
  try { await C.load(file, {}); R = await C.ev(SIM, 400000); if (typeof R === 'string') throw new Error(R);
    /* the real daily backup copy and the origin total, measured by the browser itself */
    const O = await C.ev(`(()=>{const k="${K}";const v=localStorage.getItem(k)||"";localStorage.setItem(k+".bak",v);let all=0;for(let i=0;i<localStorage.length;i++){const kk=localStorage.key(i);all+=kk.length+localStorage.getItem(kk).length}return {main:v.length,all}})()`);
    const kb = x => (x / 1024).toFixed(0) + ' KB', pct = x => (100 * x / QUOTA).toFixed(1) + ' %';
    console.log('fresh save          ' + kb(R.fresh));
    console.log('after answering ' + R.recorded + ' questions x3 : ' + kb(R.afterRecord));
    console.log('after 30 campaign days   : ' + kb(R.afterCampana));
    console.log('day-30 save (st)    ' + R.total + ' chars = ' + kb(R.total) + ' = ' + pct(R.total) + ' of 5 MB   (coach lines ' + R.coKeys + ')');
    console.log('stored text         ' + R.stored + ' chars; with the .bak copy and all other keys the origin holds ' + O.all + ' chars = ' + kb(O.all) + ' = ' + pct(O.all) + ' of 5 MB');
    console.log('room left under 5 MB: ' + kb(QUOTA - O.all) + ' (' + (100 - 100 * O.all / QUOTA).toFixed(1) + ' %), about ' + (QUOTA / Math.max(1, O.all)).toFixed(1) + 'x the day-30 total');
    console.log('biggest keys: ' + R.top.map(([k, v]) => k + ' ' + kb(v)).join(', '));
    const bad = O.all > 0.6 * QUOTA; console.log(bad ? 'SAVESIZE FAILED: the origin is over 60 % of the quota at day 30' : 'SAVESIZE OK');
    C.close(); process.exit(bad ? 1 : 0);
  } catch (e) { console.log('SAVESIZE FAILED: ' + e.message); C.close(); process.exit(1) }
})();
