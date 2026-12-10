/* fx103 (2026-12-07): the three follow-ups after Dre's S3 and the engagement videos.
   A  No chance anywhere. Dead code goes: the first care package (15% roll + pity timer), the section-25 rotation that
      section 45a replaced, scratch cards, lotteries and mystery crates (already removed from the shelves at runtime),
      and the carePity save key. Live rolls become fixed: the 10% critical-hit XP, the drill jackpot chest, Net Saver,
      Four-Leaf Clover and the 30% family-event roll. Locker crates give their looks directly. Treasure Sense says it
      does nothing now (Golden Gremlins come only from perfect field battles).
   B  Dre's S3 bugs: accented hint cards (café, papá, mañana, baño...), no «llave = key» for «mi llave», no «Papá»
      card for papa (potato); end cards focus their button so Enter and A work; battles skip lines answered in the
      last 20 minutes; a wrong option that holds every word of the right answer and more is dropped (it is also right).
   C  La escalera counts every scene: scene, Conversación, family talk, story and fight answers feed Escuchas,
      Reconoces and the ladder steps (Entiendes); Lo dominas needs a right answer on a later day in two kinds of
      practice. The Brújula card shows the next ladder goal and one button to it, in place of «0% de tu nivel». */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fx103-applied')) throw new Error('fx103 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('fx103: expected ' + n + ' of ' + a.slice(0, 90) + ', found ' + c); s = s.split(a).join(b); }
function cut(a, z) { const i = s.indexOf(a); if (i < 0) throw new Error('fx103 cut: no start ' + a.slice(0, 60)); const j = s.indexOf(z, i); if (j < 0) throw new Error('fx103 cut: no end ' + z.slice(0, 60)); if (s.indexOf(a, i + 1) >= 0) throw new Error('fx103 cut: start twice ' + a.slice(0, 60)); s = s.slice(0, i) + s.slice(j + z.length); }

/* ---------- A. chance ---------- */
/* s118 (2026-12-10): the user asked for the chance rewards back ("it was fun"). Section A only runs with HZ_NOCHANCE=1. */
const NOCHANCE103=process.env.HZ_NOCHANCE==="1";
if(NOCHANCE103){
rep('if(st.carePity==null)st.carePity=0;', 'delete st.carePity;');
cut('/* Pity timer: after 7 care packages', 'ITEMDEF[c2].n+"."}}\n');
rep('const SKINS=["#F1C27D"', 'function openCare(){return{t:""}} /* the fixed rotation lives in section 45a */\nconst SKINS=["#F1C27D"');
cut(' scratch:{n:"Pesos scratch card"', '300)}},\n');
cut(' crateb:{n:"Bronze mystery crate"', 'st.carePity=7;careN(1);st.items.mnet++}}');
cut('BXSUP.scratchs={', '300)}};\n');
cut('BXSUP.scratchg={', '300)}};\n');
cut('BXSUP.lotto={', '300)}};\n');
rep('BXSUP.cratep={n:"Platinum mystery crate",d:"Three guaranteed rare drops plus 2 Master nets.",price:1600,f:()=>{for(let i=0;i<3;i++){st.carePity=7;careN(1)}st.items.mnet+=2}};',
    'BXSUP.cratep={n:"Platinum Locker crate",d:"Three Locker looks plus 2 Master nets.",price:1600,f:()=>{giveLooks103(3);st.items.mnet+=2}};');
rep('BXSUP.crated={n:"Diamond mystery crate",d:"Five guaranteed rare drops.",price:2600,f:()=>{for(let i=0;i<5;i++){st.carePity=7;careN(1)}}};',
    'BXSUP.crated={n:"Diamond Locker crate",d:"Five Locker looks.",price:2600,f:()=>giveLooks103(5)};');
cut('  [["Bronze",15,[0,0,5,10,15,20,30,60]]', '300)}}});\n');
cut('  BXSUP.zlottomega={', '300)}};\n');
cut('  BXSUP.zlotto10={', '300)}};');
cut('const CARE_R=[["$80 in pesos"', 'CARE_R[st.careN%CARE_R.length][0]+")"}};\n');
rep('  if((st.carePity>=7||st.careN45%4===0)&&ex.length){st.carePity=0;const k=ex[0];',
    '  if(st.careN45%4===0&&ex.length){const k=ex[0];');
rep('  st.carePity=0;return{t:CARE45[st.careN45%4]()}};', '  return{t:CARE45[st.careN45%4]()}};');
/* drill chest: fixed by accuracy, Miscelánea adds pesos */
rep('/* Variable reward chest: usually small, sometimes a jackpot */\n  const r=Math.random(),chest=r<.07+.03*ml("chestluck")?200:r<.25?70:25,',
    '/* drill chest: a Gold chest at 90%+ accuracy, a Supply chest otherwise (no rolls) */\n  const chest=(pct>=90?70:25)+10*ml("chestluck"),');
rep('lv=>"+"+3*lv+"% jackpot chest chance after drills"', 'lv=>"+$"+10*lv+" in every drill chest"');
rep('${chest>=200?"JACKPOT CHEST":chest>=70?"Gold chest":"Supply chest"}', '${pct>=90?"Gold chest":"Supply chest"}');
rep('if(chest>=200){confetti();sfx.rank()}', 'if(pct>=90){sfx.rank()}');
/* Net Saver and Clover: counters, not rolls */
rep('const saved=modOn("netsaver")&&Math.random()<.25+.25*modLv("netsaver");',
    'const ns103=st.ns103=(st.ns103||0)+(modOn("netsaver")?1:0),saved=modOn("netsaver")&&(modLv("netsaver")>=3||(modLv("netsaver")>=2?ns103%4!==0:ns103%2===0));');
rep('d:"A failed capture has a 50% chance to give your net back."', 'd:"Every other failed capture gives your net back."');
rep('netsaver:["75% chance to recover the net","failed throws always give the net back"]', 'netsaver:["3 of every 4 failed throws give the net back","failed throws always give the net back"]');
rep('if(modOn("clover")&&Math.random()<.05+.05*modLv("clover")){const k=pick(["coffee","intel","hook","wingman","net"]);',
    'if(modOn("clover")&&(st.cl103=(st.cl103||0)+1)%[10,4,3][Math.min(2,modLv("clover")-1)]===0){const k=["coffee","intel","hook","wingman","net"][(st.cl103n=(st.cl103n||0)+1)%5];');
rep('d:"Each right answer has a 10% chance to drop a free supply."', 'd:"Every 10th right answer drops a free supply, in a set order."');
rep('["clover","25% drop chance","30% drop chance"]', '["clover","every 4th right answer","every 3rd right answer"]');
rep('d:"Golden Gremlins (triple pesos) show up twice as often."', 'd:"Golden Gremlins now come only from perfect field battles, so this mod does nothing now. Skip it."');
/* the 10% critical hit */
{ const a = s.indexOf('// critical hit: 10% chance, bonus XP'); const z = "else { burstParticles(cx,cy,'var(--good)',8); }"; const b = s.indexOf(z, a);
  if (a < 0 || b < 0 || b - a > 400) throw new Error('fx103: crit block not found');
  s = s.slice(0, a) + "burstParticles(cx,cy,'var(--good)',8);" + s.slice(b + z.length); }
/* family events: the 3rd return to the barrio each day, events in a set order */
rep('if(st.evd.d!==td&&!st.evd.pend&&Math.random()<.3&&Object.keys(st.seen||{}).length>=5){',
    'if(st.evd.cd!==td){st.evd.cd=td;st.evd.c=0}st.evd.c++;if(st.evd.d!==td&&!st.evd.pend&&st.evd.c===3&&Object.keys(st.seen||{}).length>=5){');
rep('const ev=EVS[Math.floor(Math.random()*EVS.length)];', 'st.evd.i=((st.evd.i||0)+1)%EVS.length;const ev=EVS[st.evd.i];');
rep('/* Pity timer', 'x', 0);

}
/* ---------- B. hint cards ---------- */
{ const i = s.indexOf('const VIZSRC58=['), j = s.indexOf('const NORM58=', i); if (i < 0 || j < 0) throw new Error('fx103: VIZSRC58 not found');
  let v = s.slice(i, j); const r1 = (a, b) => { const c = v.split(a).length - 1; if (c !== 1) throw new Error('fx103 viz: ' + a + ' x' + c); v = v.split(a).join(b); };
  for (const [a, b] of [['cafe', 'café'], ['mama', 'mamá'], ['papa', 'papá'], ['manana', 'mañana'], ['avion', 'avión'], ['bano', 'baño'], ['musica', 'música'], ['pequeno', 'pequeño'], ['rapido', 'rápido'], ['frio', 'frío'], ['corazon', 'corazón'], ['pajaro', 'pájaro'], ['nino', 'niño'], ['senora', 'señora'], ['senor', 'señor'], ['futbol', 'fútbol']])
    r1('["' + a + '",', '["' + b + '",');
  r1('["medico","\\u{1FA7A}","doctor"],["trabajar"', '["trabajar"');
  r1('["medico",', '["médico",');
  s = s.slice(0, i) + v + s.slice(j); }
/* scene end cards: focus the button so Enter and A press it */
rep('paintScenes();wireBack();const g=$("#scgo");if(g)g.onclick=()=>{const f=s.extra.after;sc=null;f()};return}',
    'paintScenes();wireBack();const g=$("#scgo");if(g)g.onclick=()=>{const f=s.extra.after;sc=null;f()};setTimeout(()=>{try{const fb=$("#scgo")||view.querySelector("[data-back]");if(fb&&!view.contains(document.activeElement))fb.focus()}catch(e){}},80);return}');
/* the scene and Conversación hooks leave their line for the ladder */
rep('try{window.HZbr90&&HZbr90.ans("n:"+(s.key||"")+":"+s.i,', 'window.HZtx103={t:Date.now(),x:String(r.say||"")+" "+String(r.ok||"")};try{window.HZbr90&&HZbr90.ans("n:"+(s.key||"")+":"+s.i,');
rep('try{window.HZbr90&&HZbr90.ans("s:"+tn[0],', 'window.HZtx103={t:Date.now(),x:String(((tn[1]||[]).find(x=>x[1]===2)||[""])[0])};try{window.HZbr90&&HZbr90.ans("s:"+tn[0],');

/* ---------- runtime ---------- */
const CORE = String.raw`
/* ---------- 103. no chance, S3 fixes, a ladder that counts every scene (2026-12-07) ---------- */
function giveLooks103(n){const got=[];for(let i=0;i<n;i++){const ex=Object.keys(LOOKS).filter(k=>LOOKS[k].crate&&!st.look.own.includes(k));if(ex.length){st.look.own.push(ex[0]);got.push(LOOKS[ex[0]].n)}else got.push(openCare().t)}save();setTimeout(()=>toast("Locker crate: "+got.join(" / ")),300)}
const norm103=t=>escN(t).normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();
const REC103={};
function txt103(id){const p=String(id).slice(0,2),rest=String(id).slice(2);if(p==="m:"){const it=IBY[rest];return it?String(it.q||"")+" "+String(it.a||""):""}
  let x=p==="n:"?"":rest;const h=window.HZtx103;if((p==="n:"||p==="s:")&&h&&Date.now()-h.t<3000)x+=" "+h.x;return x}
/* La escalera: every answer, from any kind of practice, is matched against the 40 steps */
function escFeed103(id,L,ok,kind){const p=String(id).slice(0,2),raw=txt103(id),tx=escN(raw);if(!tx.trim())return;
  try{REC103[norm103(p==="m:"&&IBY[String(id).slice(2)]?IBY[String(id).slice(2)].q:raw)]=Date.now()}catch(_){}
  if(brHelp())return;L=Math.max(1,Math.min(5,+L||1));
  if(p!=="m:"){const S=st.nv103||(st.nv103={}),B=S[L]||(S[L]={});B[(p+norm103(tx)).slice(0,70)]=1}
  if(p==="m:")return;const E=st.esc103||(st.esc103={}),td=today(),fresh=ok&&kind!=="recent"&&kind!=="help";
  ESC.forEach((b,i)=>{if(!b[2]||!b[2].test(tx))return;const o=E[i]||(E[i]={m:0,r:0,d0:"",late:0,cx:{}});o.m++;
    if(fresh){o.r++;o.cx[p]=1;if(!o.d0)o.d0=td;else if(o.d0!==td)o.late++}})}
{const _ans103=window.HZbr90.ans;window.HZbr90.ans=function(id,L,ok,kind){const r=_ans103.apply(this,arguments);try{escFeed103(id,L,ok,kind);
  const p=String(id).slice(0,2);if((p==="s:"||p==="n:"||p==="f:")&&(kind||"cold")==="cold"&&!brHelp())nvEw(nvBand(Math.max(1,Math.min(5,+L||1))).rec,ok);save()}catch(_){}return r}}
{const _es103=escStat;escStat=function(i){const b=ESC[i];if(!b||!b[2])return _es103(i);const o=(st.esc103||{})[i];if(!o)return _es103(i);
  const X=escIx()[i];let met=0,right=0,kept=0;X.ids.forEach(id=>{const v=st.seen[id];if(!v)return;met++;if(v.r>v.w){right++;let q=1;try{if(st.mem&&st.mem[id])q=recallP(id)}catch(_){}if(q>=.8)kept++}});
  const ciDone=X.ci.filter(id=>st.ci&&st.ci.done&&st.ci.done[id]).length,ctx=Object.keys(o.cx||{}).length+(right?1:0);
  return kept>=5||(kept+o.late>=5&&ctx>=2)?3:right+o.r>=3?2:(met||ciDone||o.m)?1:0}}
{const _nc103=nvCrit;nvCrit=function(n){const r=_nc103(n);try{const L=Math.ceil(n/2),need=n%2===0?40:15,tot=nvSeen(L)+Object.keys((st.nv103||{})[L]||{}).length,D=nv91().done;
  if(tot>=need)D[n+":0"]=1;r[0]={ok:!!D[n+":0"],txt:Math.min(tot,need)+"/"+need}}catch(_){}return r}}
/* one concrete next move on the Brújula card */
function goal103(){try{const nx=escNext();if(nx<0)return '<div class="small">🪜 Todos los peldaños de tu nivel al día. Every step at your level is done.</div>';
  const st0=escStat(nx),how=st0===0?"Encuéntralo en una escena o una historia · meet it in a scene or story":"Úsalo bien 3 veces · get it right 3 times";
  return '<div class="small">🪜 Próxima meta · next goal: <b>'+(nx+1)+'. '+esc(ESC[nx][0])+'</b><br><span class="muted">'+how+'</span></div><button class="btn sm" data-goal103="'+nx+'">▶️ Ir a la meta · Go</button>'}catch(e){return ""}}
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-goal103]");if(!b)return;const i=+b.dataset.goal103;
  try{const sto=escStory(i);if(sto&&!(st.ci.done||{})[sto.id])return ciStart(sto.id);const d=escDrill(i);if(d&&d.length)return startBattle({mode:"train",title:"🪜 "+ESC[i][0],items:d.slice(0,6),requeue:true,atk:2,safe:true})}catch(_){}HZnext()});
/* battles skip a line answered in the last 20 minutes, when enough others are left */
{const _sb103=startBattle;startBattle=function(cfg){try{if(cfg&&cfg.items&&cfg.items.length>3&&!cfg.requeue){const now=Date.now(),keep=cfg.items.filter(it=>{const k=norm103(it&&it.q||"");return !(REC103[k]&&now-REC103[k]<20*60000)});
  if(keep.length>=3&&keep.length<cfg.items.length)cfg=Object.assign({},cfg,{items:keep})}}catch(e){}return _sb103.apply(this,[cfg].concat([].slice.call(arguments,1)))}}
/* a wrong option that holds every word of the right answer and more is also right: drop it */
{const _rb103=renderBattle;renderBattle=function(){try{const b=typeof battle!=="undefined"?battle:null,q=b&&b.queue&&b.queue[b.i];
  if(q&&q.opts&&!q._f103){q._f103=1;const ans=q.opts.find(o=>o.ok),aw=ans?norm103(ans.t).split(" ").filter(Boolean):[];
    if(aw.length>=3){const keep=q.opts.filter(o=>{if(o.ok)return true;const w=new Set(norm103(o.t).split(" "));return !aw.every(x=>w.has(x))});if(keep.length>=2)q.opts=keep}}}catch(e){}return _rb103.apply(this,arguments)}}
/* hint cards: an accented card needs its accent in the line (papa is potato, papá is dad); mi llave is a friend */
{const _vf103=vizFind58;vizFind58=function(text){const v=_vf103(text);if(!v)return v;const raw=String(text).toLowerCase(),e=v.es.toLowerCase();
  if(/[^\x00-\x7f]/.test(e)&&raw.indexOf(e)<0)return null;if(v.w==="llave"&&/mi llave/.test(raw))return null;return v}}
window.HZ103ok=true;
`;
rep('window.HZ101ok=true;\n\n})();\n</script>', 'window.HZ101ok=true;\n' + CORE + '\n})();\n</script>');
rep('</head>', '<meta name="fx103-applied" content="1"></head>');
rep(`'<div class="small muted">'+M.n+' respuestas · '+cov+'% de tu nivel · '+Math.round(brAcc(20)*100)+'% recientes. Answers, level owned, recent hits.</div>'`,
    `'<div class="small muted">'+M.n+' respuestas · '+Math.round(brAcc(20)*100)+'% recientes. Answers, recent hits.</div>'+goal103()`);
if (NOCHANCE103 && s.split('carePity').length - 1 !== 1) throw new Error('fx103: carePity left: ' + (s.split('carePity').length - 1));
if (NOCHANCE103) for (const bad of ['Math.random()<.03', 'Math.random()<.02', 'CRITICAL HIT! +15', 'chestluck")?200']) if (s.includes(bad)) throw new Error('fx103: still has ' + bad);
fs.writeFileSync(F, s);
console.log('fx103 ok');
