# Section 73: the coach and the Ronda del barrio (2026-12-05). Exec'd from tierras68.py right after road72_tz.py,
# with s and rep in scope. No new audio; nothing random is ever a reward; help never costs anything.
#  1  Elo ratings: your listening skill and each line's difficulty -> the chance you understand a line.
#  2  The next line is picked near 85% predicted success; missed lines that are due come first.
#  3  FSRS-4.5 memory model per line decides when a line is about to slip (replaces the 1-minute / 20-minute rv72 rule).
#  4  Mood check from your last answers: struggling -> easier lines, a slower first play, a tinto from a neighbour;
#     cruising -> tougher lines. Shown as a small chip in the fight.
#  5  "Tu oído" card on the map: about how much of each place you understand, from the same ratings.
#  6  Ronda del barrio: after a region's two street encounters, a new generated neighbour each time
#     (14 people x 4 ways of talking): Afanado (faster, +25% if caught first time), Bullicioso (market noise under
#     the line, +30%), Repetidor (lines come back, x2 if you remember), y su compadre (two voices take turns, +20%).
#     The pressure ones (faster, noise) only appear when you are not struggling.

C73 = r'''/* ===== 73. Coach + Ronda del barrio (2026-12-05) ===== */
const W73=[0.4872,1.4003,3.7145,13.8206,5.1618,1.2298,0.8975,0.031,1.6474,0.1367,1.0461,2.1072,0.0793,0.3246,1.587,0.2272,2.8755],F73=19/81,DAY73=864e5;
const sg73=x=>1/(1+Math.exp(-x));
const d073=v=>{const w=(String(v).match(/\S+/g)||[]).length;return -.6+.09*Math.min(w,20)+.12*Math.min(toks_(v).length,8)};
function co73(){const c=Z.co=Z.co||{};c.sk=c.sk||0;c.n=c.n||0;c.it=c.it||{};c.ev=c.ev||[];
  if(Z.rv72){for(const v in Z.rv72){const r=Z.rv72[v],x=c.it[v]=c.it[v]||{d:+d073(v).toFixed(3),n:0};x.s=x.s||.5;x.df=x.df||6;x.t=x.t||Date.now();x.due=r.d}delete Z.rv72}
  return c}
function it73(v){const c=co73();return c.it[v]||(c.it[v]={d:+d073(v).toFixed(3),n:0})}
const pk73=v=>{const c=co73(),x=c.it[v];return sg73(c.sk-(x?x.d:d073(v)))};
const pc73=v=>.25+.75*pk73(v);
function elo73(v,ok){const c=co73(),x=it73(v),g=(ok?1:0)-pc73(v);x.d=+(x.d-.8/(1+.08*x.n)*g).toFixed(3);c.sk=+(c.sk+(.6/(1+.01*c.n)+.06)*g).toFixed(3);x.n++;c.n++}
const rt73=(t,S)=>Math.pow(1+F73*t/S,-.5);
const d0_73=g=>Math.min(10,Math.max(1,W73[4]-(g-3)*W73[5]));
function fs73(v,g){const x=it73(v),now=Date.now();
  if(!x.s){x.s=W73[g-1];x.df=d0_73(g)}
  else{const t=Math.max(0,(now-(x.t||now))/DAY73),R=rt73(t,x.s);
    x.df=+Math.min(10,Math.max(1,W73[7]*d0_73(3)+(1-W73[7])*(x.df-W73[6]*(g-3)))).toFixed(3);
    if(g===1){x.s=Math.min(x.s,W73[11]*Math.pow(x.df,-W73[12])*(Math.pow(x.s+1,W73[13])-1)*Math.exp(W73[14]*(1-R)));x.l=(x.l||0)+1}
    else x.s=x.s*(1+Math.exp(W73[8])*(11-x.df)*Math.pow(x.s,-W73[9])*(Math.exp(W73[10]*(1-R))-1)*(g===2?W73[15]:1)*(g===4?W73[16]:1))}
  x.s=+Math.max(.05,Math.min(3650,x.s)).toFixed(4);x.t=now;x.due=g===1?now+60000:now+Math.round(x.s*DAY73)}
function ev73(e){const c=co73();c.ev.push(e);if(c.ev.length>12)c.ev.splice(0,c.ev.length-12)}
function mood73(){const e=co73().ev.slice(-6);if(!e.length)return"ok";
  if(e.filter(x=>x==="m").length>=3||(e.length>=2&&e.slice(-2).every(x=>x==="m"))||e[e.length-1]==="flee")return"low";
  if(e.length>=6&&e.every(x=>x==="f"))return"high";return"ok"}
const tgt73=()=>{const m=mood73();return m==="low"?.93:m==="high"?.74:.85};
function pick73(f,pool){const c=co73(),now=Date.now(),last=f.q&&f.q.voice;f.n73=(f.n73||0)+1;
  if(f.trait==="eco"&&f.n73%3===0&&f.done73&&f.done73.length){const o=f.done73.filter(x=>x.voice!==last);if(o.length){const q0=o[(f.n73*7)%o.length];return Object.assign({},q0,{eco73:true,opts:sh(q0.opts.slice())})}}
  const used=f.u73=f.u73||new Set();let cand=pool.filter(q=>q&&!used.has(q.voice||q.q)&&!(last&&q.voice===last));
  if(!cand.length){used.clear();cand=pool.filter(q=>q&&!(last&&q.voice===last));if(!cand.length)cand=pool.filter(Boolean)}
  const tg=tgt73();let best=cand[0],bs=1e9;
  cand.forEach((q,i)=>{if(!q.voice){if(i*.001<bs){bs=i*.001;best=q}return}const x=c.it[q.voice],due=!!(x&&x.due&&x.due<=now),p=pc73(q.voice);
    let sc=Math.abs(p-tg)-(due&&p>.45?.5:0)+i*.002;if(f.trait==="doble"&&f.lsp73&&spk72(q.voice)===f.lsp73)sc+=.3;if(sc<bs){bs=sc;best=q}});
  if(best){used.add(best.voice||best.q);if(best.voice){f.psp73=f.lsp73;f.lsp73=spk72(best.voice)}}return best}
function wait73(f,fn){const t=()=>{if(F!==f)return;if(onScr("tz-fight"))fn();else setTimeout(t,500)};t()}
function run73(f){if(F===f&&f.pend73){const p=f.pend73;f.pend73=0;p()}}
function gift73(f){const c=co73();if(mood73()==="low"&&Z.fl<=0&&!f.gift73&&Z.hp<maxHp()*.6&&!(c.gt&&Date.now()-c.gt<6e5)){f.gift73=1;c.gt=Date.now();Z.fl=1;sv();setTimeout(()=>toast("Una vecina te regala un tinto ☕ · a neighbour hands you a tinto"),400)}}
function chip73(){const m=mood73();return m==="low"?`<div class="small muted">🌊 Con calma · easier lines for a bit</div>`:m==="high"?`<div class="small" style="color:var(--tzg2)">🔥 En racha · tougher lines</div>`:""}
function tb73(f,q,cl){f.tbm73="";if(!f.trait)return 1;
  if(f.trait==="afan"&&cl&&f.fz73){f.tbm73=" ¡Al vuelo! +25%.";return 1.25}
  if(f.trait==="ruido"&&cl&&f.nz73){f.tbm73=" ¡Entre la bulla! +30%.";return 1.3}
  if(f.trait==="eco"&&q.eco73){f.tbm73=" ¡Lo recordaste! ×2.";return 2}
  if(f.trait==="doble"&&f.psp73&&f.lsp73&&f.psp73!==f.lsp73){f.tbm73=" Dos voces: +20%.";return 1.2}return 1}
let AC73=null;
function noise73(sec){try{if(typeof st!=="undefined"&&st&&st.sound===false)return;AC73=AC73||new (window.AudioContext||window.webkitAudioContext)();if(AC73.state==="suspended")AC73.resume();
  const sr=AC73.sampleRate,n=Math.floor(sr*Math.min(12,sec)),b=AC73.createBuffer(1,n,sr),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;l=(l+.02*w)/1.02;d[i]=l*3.5+w*.06}
  const src=AC73.createBufferSource(),g=AC73.createGain(),t=AC73.currentTime,end=n/sr;src.buffer=b;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+.15);g.gain.setValueAtTime(.07,t+Math.max(.2,end-.3));g.gain.linearRampToValueAtTime(0,t+end);
  src.connect(g);g.connect(AC73.destination);src.start()}catch(e){}}
function ear73(){const c=co73();if(c.n<5)return `<div class="tz-card stack" style="gap:4px"><b>Tu oído</b><div class="small muted">Your ear. Answer a few lines in fights and this shows how much of each place you understand.</div></div>`;
  const rows=REG.filter(r=>open(r)).map(r=>{const L=[...new Set(scRounds(RSC[r.id]||[]).map(x=>x.say))];if(!L.length)return"";const p=Math.round(L.reduce((a,v)=>a+pk73(v),0)/L.length*100);
    return `<div class="row" style="gap:8px;align-items:center"><span style="flex:0 0 120px">${E(r.n)}</span><div class="tz73bar"><i style="width:${p}%"></i></div><b style="flex:0 0 44px;text-align:right">${p}%</b></div>`}).join("");
  const solid=Object.values(c.it).filter(x=>x.s>=7).length;
  return `<div class="tz-card stack" style="gap:6px"><div><b>Tu oído</b><div class="small muted">Your ear: about how much of each place you'd understand at full speed, estimated from your answers so far.</div></div>${rows}<div class="small muted">${solid} line${solid===1?"":"s"} solid (next review a week or more away)</div></div>`}
const MB73=[["🧍","Pelao","o"],["👵","Señora","a"],["👴","Abuelo","o"],["🍳","Fritanguera","a"],["🛺","Mototaxista","o"],["🎺","Músico","o"],["🎨","Pintora","a"],["🕶️","Vacilón","o"],["🥭","Vendedora","a"],["🎣","Pescador","o"],["🚌","Chofer","o"],["💃","Bailadora","a"],["⚾","Beisbolero","o"],["🧺","Palenquera","a"]];
const TR73={afan:{ic:"⚡",adj:["Afanado","Afanada"],line:["¡Rápido, que voy de afán!","Quick, I'm in a hurry! They talk a bit faster. Catch it the first time for +25%."]},
  ruido:{ic:"📢",adj:["Bullicioso","Bulliciosa"],line:["¡Aquí con la bulla del mercado!","Here, with all the market noise! There's noise under each line. Catch it the first time for +30%."]},
  eco:{ic:"🔁",adj:["Repetidor","Repetidora"],line:["Yo repito lo que ya te dije, ¿oíste?","I repeat what I already told you, okay? Some lines come back. Remember them for double damage."]},
  doble:{ic:"👥",suf:["y su compadre","y su comadre"],line:["¡Somos dos, mi llave!","There are two of us, buddy! Two voices take turns. A right answer after the voice switches: +20%."]}};
const rondaOpen73=r=>(Z.clr[r.id]||0)>=3;
function ronda73HTML(r){if(!rondaOpen73(r))return"";const n=(co73().rw||{})[r.id]||0;
  return `<div class="tz-card stack" style="gap:8px"><div class="row" style="justify-content:space-between;align-items:center"><div><b>🌀 Ronda del barrio</b><div class="small muted">A new neighbour every time, with their own way of talking. Lines are picked for you by how well you know them.${n?" Rondas ganadas: "+n+".":""}</div></div><button class="btn sm gold" id="tzRonda">Entrar</button></div></div>`}
function startRonda73(rid){const r=RBY[rid];if(!r||!rondaOpen73(r))return;const c=co73();c.rn=c.rn||0;let h=0;for(const ch of rid+":"+c.rn+":"+Z.ng)h=(Math.imul(h,31)+ch.charCodeAt(0))>>>0;const nx=()=>(h=(Math.imul(h,1103515245)+12345)>>>0)>>>16;
  const md=mood73(),tp=md==="low"?["eco","doble"]:["eco","doble","afan","ruido"];let b,tr;for(let k=0;k<6;k++){b=MB73[nx()%MB73.length];tr=tp[nx()%tp.length];if(b[1]+tr!==c.lm&&tr!==c.lt)break}c.lm=b[1]+tr;c.lt=tr;const T=TR73[tr],a=b[2]==="a";
  const name=(a?"La ":"El ")+b[1]+(T.adj?" "+T.adj[a?1:0]:"")+(T.suf?" "+T.suf[a?1:0]:""),s=S_(r),d=D_(r);
  const base={r,ni:-1,k:"foe",ronda:true,trait:tr,combo:0,i:0,phase:1,locked:false,log:null,q:null,t0:0,fx:null,reward:0,opt:{},
    name,art:b[0]+`<span class="tz73b">${T.ic}</span>`,hp:Math.round(72*s*hs72()),atk:Math.round(12*d),qs:deckOf(r,"elite"),pay:Math.round(20*(1+r.tier*.5)*(1+.5*Z.ng)),xpw:12,secs:20,line:T.line};
  delete SP.eb;delete SP.eg;delete SP.pb;base.max=base.hp;if(!base.qs.length){toast("No lines here yet.");return}
  F=base;snd("enc");go(renderFight);nextQ()}
'''
rep('const thin72=', C73 + 'const thin72=')
# the old review rule becomes the coach: ratings, FSRS, mood, the lines this fight has used
rep('const due72=v=>{const x=(Z.rv72||{})[v];return!!x&&x.d<=Date.now()};', 'const due72=v=>{const x=co73().it[v];return!!x&&!!x.due&&x.due<=Date.now()};')
a = s.index('function rv72(q,ok,f){'); b = s.index('\nfunction ln72(', a)
assert b - a < 700, 'rv72 block size'
s = s[:a] + '''function rv72(q,ok,f){if(!q||!q.voice)return;const isP=!!(ok&&q.prec&&f&&f.pick>=0&&q.opts[f.pick]===q.prec),g=!ok?1:(f&&f.rep72)?2:isP?4:3;
  if(!q.eco73){elo73(q.voice,ok);ev73(!ok?"m":(g>=3&&f&&f.t0&&(performance.now()-f.t0)<f.secs*350)?"f":"o")}fs73(q.voice,g);sv();
  if(f){f.done73=f.done73||[];if(!q.eco73&&!f.done73.includes(q))f.done73.push(q)}
  if(!ok&&f){f.miss72=f.miss72||[];if(!f.miss72.some(m=>m.voice===q.voice))f.miss72.push(q)}}''' + s[b:]
rep('let q=pool[f.i%pool.length];f.i++;if(pool.length>1&&f.q&&q&&f.q.voice&&q.voice===f.q.voice){q=pool[f.i%pool.length];f.i++}', 'let q=pick73(f,pool);f.i++;gift73(f);')
rep('f.q=q;f.rep72=false;', 'f.q=q;f.rep72=false;f.fz73=f.nz73=false;f.tk73=(f.tk73||0)+1;f.pend73=0;')
# turn guard: a timer only advances the turn it was set on, and Next can't race a pending win or phase change
rep('renderFight();const dl72=q.voice?win72(f,q,pk,isP):0;setTimeout(()=>{if(F===f&&f.locked&&onScr("tz-fight"))nextQ()}', 'renderFight();const dl72=q.voice?win72(f,q,pk,isP):0,tk73=f.tk73;setTimeout(()=>wait73(f,()=>{if(f.locked&&f.tk73===tk73)nextQ()})')
rep('if(f.hp<=0){renderFight();const dk=q.voice?win72(f,q,pk,isP):0;return setTimeout(()=>{if(F===f&&onScr("tz-fight"))phaseOrWin()}', 'if(f.hp<=0){f.pend73=()=>phaseOrWin();renderFight();const dk=q.voice?win72(f,q,pk,isP):0;return setTimeout(()=>wait73(f,()=>run73(f))')
rep('if(f.boss&&f.phase<f.phases&&f.hp<=f.max*(1-f.phase/f.phases)){renderFight();const dk=q.voice?win72(f,q,pk,isP):0;return setTimeout(()=>{if(F===f&&onScr("tz-fight"))phaseUp()}', 'if(f.boss&&f.phase<f.phases&&f.hp<=f.max*(1-f.phase/f.phases)){f.pend73=()=>phaseUp();renderFight();const dk=q.voice?win72(f,q,pk,isP):0;return setTimeout(()=>wait73(f,()=>run73(f))')
rep('function afterTurn(){if(F)nextQ()}', 'function afterTurn(){if(F&&F.locked){if(F.pend73)run73(F);else nextQ()}}')
rep('setTimeout(()=>{if(F===f&&onScr("tz-fight"))nextQ()},1200)}', 'const tk73=f.tk73;setTimeout(()=>wait73(f,()=>{if(f.locked&&f.tk73===tk73)nextQ()}),1200)}')
rep('return die();sv();stopT();', 'return die();ev73("flee");sv();stopT();')
# trait bonuses on a hit
rep('if(cl72)d*=1.15;', 'if(cl72)d*=1.15;d*=tb73(f,q,cl72);')
rep('(cl72?" Oído limpio, sin repetir: +15%.":"")', '(cl72?" Oído limpio, sin repetir: +15%.":"")+(f.tbm73||"")')
# first play of a line: boss phase 2 fast, Afanado a bit fast, slower when you are struggling, noise for Bullicioso
rep('setTimeout(()=>{if(F===f&&f.q===q&&!f.locked&&window.HZplayLine){const fast=f.boss&&f.phase>=2,r0=window.HZrate;if(fast)window.HZrate=()=>1.12;try{HZplayLine(q.voice)}catch(e){}if(fast)setTimeout(()=>{window.HZrate=r0},300)}},300)',
    'setTimeout(()=>{if(F===f&&f.q===q&&!f.locked&&window.HZplayLine){const md=mood73(),fast=f.boss&&f.phase>=2&&md!=="low",af=!fast&&f.trait==="afan"&&md!=="low",sl=!fast&&!af&&md==="low",rt=fast?1.12:af?1.1:sl?.9:0,r0=window.HZrate;if(rt)window.HZrate=()=>rt;f.fz73=af;if(f.trait==="ruido"&&md!=="low"){f.nz73=true;noise73(dur72(q.voice)/(rt||1)+.6)}try{HZplayLine(q.voice)}catch(e){}if(rt)setTimeout(()=>{window.HZrate=r0},300)}},300)')
rep('<div class="q">${E(q.q)}</div>', '${chip73()}<div class="q">${E(q.q)}</div>')
# Ronda del barrio: region card, fight label, again, win count, death stain
rep('}).join("")}</div>`,"Mapa · Back",()=>go(renderHub));', '}).join("")}</div>${ronda73HTML(r)}`,"Mapa · Back",()=>go(renderHub));')
rep('startFight(r.id,i)})}', 'startFight(r.id,i)});{const b=$t("#tzRonda");if(b)b.onclick=()=>startRonda73(r.id)}}')
rep('f.k==="elite"?"Élite":E(f.r.n)', 'f.k==="elite"?"Élite":f.ronda?"Ronda del barrio · "+E(f.r.n):E(f.r.n)')
rep('$t("#tzAgain").onclick=()=>startFight(r.id,f.ni)}', '$t("#tzAgain").onclick=()=>f.ronda?startRonda73(r.id):startFight(r.id,f.ni)}')
rep('Z.pesos+=f.pay;xp(f.xpw);clearNode(r,f.ni);', 'Z.pesos+=f.pay;xp(f.xpw);clearNode(r,f.ni);if(f.ronda){const c=co73();c.rn=(c.rn||0)+1;c.rw=c.rw||{};c.rw[r.id]=(c.rw[r.id]||0)+1}')
rep('Z.stain=Z.pesos>0?{r:r.id,n:f.ni,p:Z.pesos}:null;', 'Z.stain=Z.pesos>0?{r:r.id,n:f.ni<0?1:f.ni,p:Z.pesos}:null;')
rep('stayed at <b>${E(f.name)}</b>', 'stayed at <b>${E(f.ni<0?r.foes[0]:f.name)}</b>')
# Tu oído on the map
rep('${rumHTML72(RU72=rum72())}<div class="tz-card stack" style="gap:8px">', '${rumHTML72(RU72=rum72())}${ear73()}<div class="tz-card stack" style="gap:8px">')
rep('<style id="tz72">', '<style id="tz72">#tz-root .tz73b{font-size:.42em;vertical-align:top;margin-left:-.2em}#tz-root .tz73bar{flex:1;height:10px;background:#141826;border:1px solid rgba(255,255,255,.15);border-radius:2px;overflow:hidden}#tz-root .tz73bar>i{display:block;height:100%;background:var(--tzg,#d9b45a)}')
rep('window.TZdebug={RSC,', 'window.TZdebug={co73,pick73,mood73,pk73,startRonda73,fs73,RSC,')
rep('rec(q.id,ok);rv72(q,ok,f);', 'if(!q.eco73)rec(q.id,ok);rv72(q,ok,f);')
print('coach73 ok')
