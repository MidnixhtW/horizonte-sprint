/* br90: Brújula, one coach for the whole game (combined-game-craft + colombian-spanish tutor + zero-spanish-gamer-tester).
   1 One learner model (Elo/Rasch with a guessing floor, FSRS memory, coverage) fed by every answer: lessons, checks,
     battles and drills (record), conversations (SIT), stories (CI gist) and Las Tierras (rv72). Same constants as the
     tester skill's scripts/brujula.js; see its references/fluency-model.md.
   2 The opening placement test is gone: a fresh save starts at ILR 0+ and goes straight to the first story.
     The first answers place you (big steps early). The test stays reachable from code only (HZPLACE).
   3 Promotion offers: when you're ready for the next level the coach offers it; you choose.
   4 Struggle support: 8 rough answers switch English on and voices a little slower until you recover. No penalty.
   5 English fades from coach evidence (auto mode) instead of from the level number.
   6 A Brújula card in Hoy: ILR estimate, Fluency Index, what it's based on.
   7 Buildings: the extras row keeps the lower level extras; only ILR 2 extras spill into the ILR 2 district. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('br90-applied')) throw new Error('br90 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('br90: expected ' + n + ' of ' + a.slice(0, 70) + ', found ' + c); s = s.split(a).join(b); }

// s147: a Tierras answer counts as heard (by ear) only when «Primero escucha» hid the options text; otherwise it is helped (Hard, never owned)
// --- hooks: every answer in every mode reaches the coach ---
rep('function record(id,ok){', 'function record(id,ok){try{window.HZbr90&&HZbr90.ans("m:"+id,HZbr90.lvOf(id),ok)}catch(_){}');
rep('st.rub.e.push({l:S.lv,k:0,ok:o[1]===2?1:0,u:1,ms:0});', 'st.rub.e.push({l:S.lv,k:0,ok:o[1]===2?1:0,u:1,ms:0});try{window.HZbr90&&HZbr90.ans("s:"+tn[0],S.lv||1,o[1]===2,"cold",C.opts.length)}catch(_){}');
rep('C.picked=+b.dataset.co;if(C.opts[C.picked].ok)C.right++;', 'C.picked=+b.dataset.co;if(C.opts[C.picked].ok)C.right++;try{window.HZbr90&&HZbr90.ans("c:"+q[0],S.lv||1,!!C.opts[C.picked].ok,"cold",C.opts.length)}catch(_){}');
rep('if(!q.eco73){elo73(q.voice,ok);', 'if(!q.eco73){elo73(q.voice,ok);try{window.HZbr90&&HZbr90.ans("t:"+q.voice,q.lv||(window.HZFL?HZFL():1),ok,(typeof hid72==="function"&&hid72(f,q))?"audio":"help",(q.opts&&q.opts.length)||3)}catch(_){}');

// --- placement test out of the route ---
rep('N({k:"pt",id:"pt",lv,t:"Prueba de nivel · Placement test",sub:"Finds where you start",done:()=>!!(st.prog.asked||st.prog.placed),go:()=>openScreen(placementIntro)});', '');

// --- buildings: lower level extras keep the extras row ---
rep('town.filter(b=>zoneKey(b)===z).sort((a,b)=>{const own=b2=>pools[z].includes(b2.x+","+b2.y)?0:1;return own(a)-own(b)})',
    'town.filter(b=>zoneKey(b)===z).sort((a,b)=>{const own=b2=>pools[z].includes(b2.x+","+b2.y)?0:1;return (z==="x"?bLevel(a)-bLevel(b):0)||own(a)-own(b)})');

// --- the coach ---
const CORE = String.raw`/* ---------- 90. Brújula: one coach for every part of the game ----------
   Model: θ (ability, logits) and b (item difficulty), p_obs = g+(1-g)σ(θ-b), θ += w·Kθ·(o-p_obs). Help lowers w, never θ.
   Constants match the tester skill's scripts/brujula.js. */
const BR_B0={1:-1,2:.2,3:1.4,4:2.6,5:3.8},BR_W={cold:1,audio:1.1,prod:1.2,recent:.5,help:.35};
const brSg=x=>1/(1+Math.exp(-x));
function br90(){if(!st.br90){const fl=curFL();st.br90={th:fl>1?BR_B0[fl]+.85:-1.5,n:0,it:{},log:[],off:{},sup:0,ready:0}}return st.br90}
let brHelpT=0;document.addEventListener("click",e=>{try{const t=e.target;if(t&&t.closest&&t.closest('.hz-gl,[data-gl],[data-gloss],.gloss,.tapgl,#whatSaid'))brHelpT=Date.now()}catch(_){}},true);
const brHelp=()=>document.body.classList.contains("hz-showen")||Date.now()-brHelpT<20000;
const brAcc=k=>{const r=br90().log.slice(-k);return r.length?r.reduce((a,x)=>a+x.ok,0)/r.length:0};
const brILR=()=>{const M=br90();let l=0;for(let L=1;L<=5;L++)if(M.th>=BR_B0[L]+.85)l=L;return l};
function brCov(){try{const L=curFL(),ids=Object.keys(IBY).filter(id=>(CHLV[IBY[id].ch]||1)===L);if(!ids.length)return 0;
  const own=ids.filter(id=>{const v=st.seen[id];if(!v||v.r<=v.w)return false;try{return !st.mem||!st.mem[id]||recallP(id)>=.8}catch(_){return true}}).length;return own/ids.length}catch(_){return 0}}
function brRet(){try{const k=Object.keys(st.mem||{});if(!k.length)return 0;return k.reduce((a,id)=>a+recallP(id),0)/k.length}catch(_){return 0}}
function brFI(){const M=br90(),A=Math.max(0,Math.min(1,(M.th+1.5)/(BR_B0[5]+.85+1.5)));return Math.round(100*(.6*A+.25*brCov()+.15*brRet()))}
function brReady(){const M=br90(),L=curFL();if(L>=5)return 0;const nL=M.log.filter(r=>r.L>=L).length;return nL>=15&&brAcc(20)>=.8&&M.th>=BR_B0[L+1]?L+1:0}
function brAns(id,L,ok,kind,opts){const M=br90();L=Math.max(1,Math.min(5,+L||1));kind=brHelp()?"help":(kind||"cold");
  const w=BR_W[kind]!=null?BR_W[kind]:1,g=kind==="prod"?.05:1/Math.max(2,opts||3);
  const x=M.it[id]||(M.it[id]={b:BR_B0[L],n:0});const po=g+(1-g)*brSg(M.th-x.b),e=(ok?1:0)-po;
  const Kt=.4+1.2/(1+.05*M.n),Kb=.6/(1+.1*x.n),cap=M.n<20?.6:.15,d=Math.max(-cap,Math.min(cap,w*Kt*e));
  M.th=+Math.max(-3,Math.min(6,M.th+d)).toFixed(3);x.b=+(x.b-w*Kb*e).toFixed(3);x.n++;
  if(w>=.5){M.n++;M.log.push({L,ok:ok?1:0});if(M.log.length>40)M.log.shift()}
  const ks=Object.keys(M.it);if(ks.length>1500)ks.slice(0,300).forEach(k=>delete M.it[k]);
  if(!M.sup&&M.log.length>=8&&brAcc(8)<.55){M.sup=1;try{tagEnglish()}catch(_){}toast("Vamos con calma. Inglés y voces más despacio por un rato. Taking it easy: English on, slower voices.")}
  else if(M.sup&&brAcc(8)>=.75){M.sup=0;try{tagEnglish()}catch(_){}toast("¡Eso! Ya vas bien otra vez. Back on track.")}
  const r=brReady();if(r&&!M.off[r]&&M.ready!==r){M.ready=r;toast("🧭 La Brújula dice que ya puedes subir a "+LVN[r]+". Míralo en Hoy. Ready for "+LVN[r]+": see Hoy.")}
  save()}
function brPromote(L){const M=br90();st.prog.placed=Math.max(st.prog.placed||0,L);try{FC48.v=null}catch(_){}M.ready=0;M.off[L]=1;save();
  try{sfx.rank()}catch(_){}try{confetti()}catch(_){}toast("¡Subiste a "+LVN[L]+"! "+LVES[L]+". New places open on the map.");try{tagEnglish()}catch(_){}try{renderMenu()}catch(_){}}
window.HZbr90={ans:brAns,th:()=>br90().th,ilr:brILR,fi:brFI,ready:brReady,acc:brAcc,state:()=>br90(),promote:brPromote,lvOf:id=>{try{return(IBY[id]&&CHLV[IBY[id].ch])||curFL()||1}catch(_){return 1}}};
/* English: auto mode follows the coach, and struggle support always shows it */
const _en90=enMode;enMode=function(){const m=st.prog.en||"auto";if(m!=="auto")return _en90();const M=br90();if(M.sup)return false;return M.th>=BR_B0[3]+.85};
setTimeout(()=>{const r0=window.HZrate;if(!r0)return;window.HZrate=function(){const v=r0.apply(this,arguments);return st.br90&&st.br90.sup?+(v*.9).toFixed(2):v}},0);
/* the opening test is gone: start at ILR 0+ and go straight to the first story */
function brStart(){st.prog.asked=1;st.prog.placed=Math.max(st.prog.placed||0,1);br90();save();RN=null;const t0=Date.now();
  setTimeout(()=>{HZnext();setTimeout(()=>{try{if(typeof mode!=="undefined"&&mode==="world"&&!((window._hzOpen51||0)>=t0))HZnext()}catch(e){}},900)},350)}
/* the Hoy card */
function brCard(){const M=br90(),il=brILR(),fi=brFI(),r=M.ready&&!M.off[M.ready]&&!M.sup?M.ready:0,cov=Math.round(brCov()*100);
  return '<div class="win stack" id="br90Box" style="gap:6px"><div class="row" style="justify-content:space-between;align-items:baseline"><b>🧭 La Brújula</b><span class="small muted">Your coach</span></div>'
  +'<div class="row" style="gap:10px;align-items:center"><span class="chip good">'+(il?LVN[il]:"ILR 0")+'</span><div style="flex:1"><div style="height:8px;border-radius:var(--r-sm);background:var(--panel2)"><div style="height:8px;width:'+fi+'%;border-radius:var(--r-sm);background:var(--gold)"></div></div><div class="small muted">Índice de fluidez '+fi+'/100 · Fluency Index</div></div></div>'
  +'<div class="small muted">'+M.n+' respuestas · '+cov+'% de tu nivel · '+Math.round(brAcc(20)*100)+'% recientes. Answers, level owned, recent hits.</div>'
  +(M.sup?'<div class="small">Modo calma: inglés y voces más despacio hasta que vuelvas a ir bien. Calm mode is on.</div>':'')
  +(r?'<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn gold" data-br90="up">Subir a '+LVN[r]+' · Move up</button><button class="btn" data-br90="no">Todavía no · Not yet</button></div>':'')+'</div>'}
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-br90]");if(!b)return;const M=br90(),r=M.ready;
  if(b.dataset.br90==="up"&&r)brPromote(r);else if(b.dataset.br90==="no"&&r){M.off[r]=1;M.ready=0;save();toast("Listo. Te lo vuelvo a ofrecer más adelante. Okay, later then.")}
  const x=document.getElementById("br90Box");if(x)x.outerHTML=brCard();try{brRow()}catch(_){}});
/* Hoy stays the same height: the Tu entrenador row becomes the Brújula row (a move up button appears when you're ready);
   the full card sits at the top of the Tu entrenador screen */
const brRow=()=>{const h=document.getElementById("hoyBox");if(!h)return;const M=br90(),il=brILR(),r=M.ready&&!M.off[M.ready]&&!M.sup?M.ready:0;
  const sp=[...h.querySelectorAll("span,div")].find(e=>!e.children.length&&/Tu entrenador|La Brújula ·/.test(e.textContent));if(!sp)return;
  sp.innerHTML="🧭 La Brújula · "+(il?LVN[il]:"ILR 0")+" · "+brFI()+"/100";sp.setAttribute("title","Your coach, learns from every answer");
  const row=sp.closest(".row")||sp.parentElement,old=row.querySelector("[data-br90]");if(old)old.remove();
  if(r){const b=document.createElement("button");b.className="btn sm gold";b.dataset.br90="up";b.textContent="Subir a "+LVN[r];const v=row.querySelector("button");v?v.before(b):row.appendChild(b)}};
const _rm90=renderMenu;renderMenu=function(){const r=_rm90.apply(this,arguments);try{brRow()}catch(_){}setTimeout(()=>{try{brRow()}catch(_){}},0);return r};
const _cs90=coachScreen46;coachScreen46=function(){const r=_cs90.apply(this,arguments);try{const h=view.querySelector(".stack>.row");if(h&&!document.getElementById("br90Box"))h.insertAdjacentHTML("afterend",brCard())}catch(_){}return r};`;
rep('const ptWait=setInterval(', CORE + 'const ptWait=setInterval(');
rep('clearInterval(ptWait);openScreen(placementIntro)}},1000);', 'clearInterval(ptWait);brStart()}},1000);');
rep('</head>', '<meta name="br90-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('br90 applied: coach hooks 4, placement removed, Hoy card, building sort');
