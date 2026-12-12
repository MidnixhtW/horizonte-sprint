# Section 72 patch for Las Tierras (2026-12-04, research roadmap steps 4, 6, 8 and 10).
# Exec'd from tierras68.py after its own patches, with s, rep, json, os, D in scope.
#  4  a miss becomes a replay beat: the speaker reacts, the line plays again at 0.85 with its key words marked,
#     X (or the button) hears it again, "Volver a la pelea" goes on.
#  6  a hit is one beat: key words flash, your reply plays, the speaker reacts in their own recorded voice.
#  8  Getsemaní lines can carry a sharper "precision" reply; it counts as right, hits x1.8, and gets its own reaction.
# 10  rumours (voiced) on the map and at Sitios de Gracia point at fogged regions; boss icons are silhouettes until
#     beaten; 6 different lines understood in a region thins the fog on the regions after it (name and silhouette).
import subprocess
L = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(require(process.argv[1])))', os.path.join(D, 'road72_lines.js')]).decode('utf-8'))
A = os.path.join(D, '..', 'audio')
VK = {v: k for k, v in L['V'].items() if k != 'P'}
FV = {}
for fn in ('groups.json', 'vgroups.json'):
    for g, o in json.load(open(os.path.join(A, fn), encoding='utf-8')).items():
        if isinstance(o, dict) and o.get('who') != 'me' and o.get('v') in VK:
            FV[g + '.mp3'] = VK[o['v']]
T72 = {'BARK': L['BARK'], 'PREC': L['PREC'], 'RUM': L['RUM'], 'FV': FV}

H = r'''const SEEN68=new Set();
const T72=window.TZ72||{BARK:{},PREC:[],RUM:[],FV:{}};const PRECM={};T72.PREC.forEach(p=>PRECM[p[0]]=p);let RU72=null;
const spk72=t=>{try{return T72.FV[window.HZvfile72?HZvfile72(t):""]||""}catch(e){return""}};
const dur72=t=>{try{return window.HZvdur72?HZvdur72(t):0}catch(e){return 0}};
const play72=(t,rate)=>{if(!t||!window.HZplayLine)return 0;window.hzrb145=window.hzrb145||function(ms){const S=window.__hzrb145||(window.__hzrb145={on:0});if(!S.on){S.r0=window.HZrate;S.on=1}clearTimeout(S.t);S.t=setTimeout(()=>{window.HZrate=S.r0;S.on=0},ms);return S};if(rate){window.hzrb145(300);window.HZrate=()=>rate}let ok;try{ok=HZplayLine(t)}catch(e){}return ok===false?0:dur72(t)/(rate||1)};
const slow72=()=>+((window.HZrate?HZrate():1)*.88).toFixed(2);
const kw72=t=>toks_(t).sort((a,b)=>b.length-a.length).slice(0,3);
/* S2 fix: the sharper reply echoes the speaker, so one wrong option now echoes too; matching words alone is a coin flip.
   Final audit: only a real echo (the sharper reply opens with ¿...?) is copied; no made-up "¿Llave?" prefixes. */
const dec72=(say,pr,d)=>{if(!d||!pr)return d;const m=/^¿[^?]{2,40}\?/.exec(pr);return m&&!d.startsWith(m[0])?m[0]+" "+d:d};
const u72=a=>[...new Set(a.filter(Boolean))];
/* final audit (2026-12-05): misses come back. A missed line is due again in a minute and goes first in later fights;
   it clears after two right answers spaced 20 minutes apart. Lines you understood count once overall (Z.ln72). */
const due72=v=>{const x=(Z.rv72||{})[v];return!!x&&x.d<=Date.now()};
const rk72=v=>due72(v)?0:SEEN68.has(v)?2:1;
function rv72(q,ok,f){if(!q||!q.voice)return;const R=Z.rv72=Z.rv72||{},x=R[q.voice],now=Date.now();
  if(!ok){delete R[q.voice];R[q.voice]={n:0,d:now+60000};const k=Object.keys(R);if(k.length>150)delete R[k[0]];if(f){f.miss72=f.miss72||[];if(!f.miss72.some(m=>m.voice===q.voice))f.miss72.push(q)}return}
  if(x&&x.d<=now){x.n++;if(x.n>=2)delete R[q.voice];else x.d=now+20*60000;sv()}}
function ln72(v){try{if(!Z.ln72)Z.ln72=u72([].concat(...Object.values(Z.ft72||{})));if(!v||Z.ln72.includes(v))return false;Z.ln72.push(v);
  if(typeof st!=="undefined"&&st){st.in48=st.in48||{lines:0,scn:{},tap:{}};st.in48.lines=(st.in48.lines||0)+1}return true}catch(e){return false}}
/* debrief after a fight: the lines that got past you, with their audio */
let DBF72=[];
function dbf72(f){const m=(f&&f.miss72||[]).slice(0,4);DBF72=m.map(q=>q.voice);if(!m.length)return"";
  return `<div class="tz-card stack" style="gap:8px"><div><b>Lo que se te escapó</b><div class="small muted">What got past you. Hear each one again.</div></div>${m.map((q,i)=>`<div class="row" style="gap:8px;align-items:flex-start"><button class="btn sm" data-dbf72="${i}" aria-label="Oír · listen">🔊</button><div class="stack" style="gap:2px;min-width:0"><b>«${E(q.voice)}»</b><span>→ ${E(q.ans)}</span>${q.why?`<span class="small muted">${E(q.why)}</span>`:""}</div></div>`).join("")}<div class="small muted">They come back first in your next fights.</div></div>`}
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-dbf72]");if(b){const v=DBF72[+b.dataset.dbf72];if(v)play72(v)}});
/* listen first (opt-in): the replies stay hidden until you ask for them; the timer waits */
const hid72=(f,q)=>!!(Z.rf72&&f&&q&&q.voice&&!f.locked&&f.rv72!==q);
const hs72=()=>dmgBase()/19;
/* keep the right answer above the feedback dock */
function dock72(){const d=view.querySelector("#tz-root .tz72dock"),o=view.querySelector("#tz-root .opt.ok");if(!d||!o||!d.offsetHeight)return;const dt=d.getBoundingClientRect().top,ob=o.getBoundingClientRect().bottom;if(ob>dt-6)window.scrollBy(0,ob-dt+12)}
function hl72(words,cls){const el=view.querySelector("#tz-root .q");if(!el||!words.length)return;const set=new Set(words);el.innerHTML=E(el.textContent).replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g,w=>set.has(w.toLowerCase())?`<mark class="tz72k ${cls||""}">${w}</mark>`:w)}
function bark72(es,en){const fz=document.getElementById("tz-fight");if(!fz)return;let b=fz.querySelector(".tz72b");if(!b){b=document.createElement("div");b.className="tz-say tz72b";fz.appendChild(b)}b.innerHTML=`<b>${E(es)}</b><span>${E(en)}</span>`;requestAnimationFrame(dock72)}
function win72(f,q,reply,isP){hl72(kw72(q.voice),"ok");setTimeout(()=>{if(F===f)play72(reply)},120);let t=.12+Math.max(.6,dur72(reply))+.25;
  let bk=null;if(isP&&q.precR)bk=q.precR;else{const B=T72.BARK[spk72(q.voice)];if(B&&B.ok.length)bk=B.ok[Math.floor(Math.random()*B.ok.length)]}
  if(bk){setTimeout(()=>{if(F!==f||!onScr("tz-fight"))return;bark72(bk[0],bk[1]);play72(bk[0])},t*1000);t+=Math.max(.7,dur72(bk[0]))+.35}
  return Math.round(t*1000)}
function miss72(f,q){if(!q.voice)return;hl72(kw72(q.voice),"no");
  const fb=view.querySelector("#tz-root .tz-fb.no");if(fb&&!fb.querySelector("#tz72x")){const b=document.createElement("button");b.className="btn sm";b.id="tz72x";b.style.marginTop="8px";b.innerHTML=`🔁 Oír otra vez <span class="small muted">· hear it again (X)</span>`;b.onclick=()=>play72(q.voice,slow72());fb.appendChild(b)}
  const B=T72.BARK[spk72(q.voice)];let t=.25;if(B&&B.no.length){const bk=B.no[Math.floor(Math.random()*B.no.length)];setTimeout(()=>{if(F===f&&f.q===q&&onScr("tz-fight")){bark72(bk[0],bk[1]);play72(bk[0])}},t*1000);t+=Math.max(.6,dur72(bk[0]))+.35}
  setTimeout(()=>{if(F===f&&f.q===q&&f.locked&&onScr("tz-fight"))play72(q.voice,slow72())},t*1000)}
const thin72=r=>!open(r)&&r.need.some(k=>((Z.ft72||{})[k]||[]).length>=6);
/* final audit: the same rumour stays for 90 s (a level-up re-render no longer swaps and replays it) */
let RU72p=null,RU72t=0,RU72a=null;
function rum72(){ln72(null);const R=T72.RUM.filter(x=>{const r=RBY[x[0]];return r&&!Z.beat[r.id]&&!(open(r)&&(Z.clr[r.id]||0)>0)});if(!R.length)return null;if(RU72p&&R.includes(RU72p)&&Date.now()-RU72t<90000)return RU72p;Z.rum72=((Z.rum72||0)+1)%9973;RU72t=Date.now();return RU72p=R[Z.rum72%R.length]}
function rumHTML72(x){if(!x)return"";const r=RBY[x[0]];return `<div class="tz-card stack tz72r" style="gap:6px"><div class="row" style="justify-content:space-between;align-items:center"><span class="small muted">Se dice · a rumour${open(r)?"":" · "+E(r.n)}</span><button class="btn sm" id="tz72rum" aria-label="Oír · listen">🔊</button></div>${say([x[1],x[2]])}</div>`}
'''
rep('const SEEN68=new Set();\n', H + '\n')
# 8  precision reply as one of the options (replaces a distractor), with its English after the answer
rep('  const en2=(window.HZREN||{})[x.ok]||"";\n', '  const en2=(window.HZREN||{})[x.ok]||"";const P72_=PRECM[x.say];\n')
rep('opts:sh([x.ok,...pick]),ans:x.ok,', 'opts:sh(P72_?u72([x.ok,P72_[1],dec72(x.say,P72_[1],pick[2]||pick[1]||pick[0]),pick[0],pick[1]]).slice(0,4):[x.ok,...pick]),ans:x.ok,prec:P72_?P72_[1]:null,precR:P72_?[P72_[3],P72_[4]]:null,')
rep('+en2:""),tag:"Escucha · Listen"}}', '+en2:"")+(P72_?"  ·  «"+P72_[1]+"» = "+P72_[2]+" (más preciso · sharper)":""),tag:"Escucha · Listen"}}')
rep('if(t===q.ans)b.classList.add("ok")', 'if(t===q.ans||(q.prec&&t===q.prec))b.classList.add("ok")')
rep('const q=f.q,ok=k>=0&&q.opts[k]===q.ans;f.pick=k;', 'const q=f.q,pk=k>=0?q.opts[k]:null,isP=!!(q.prec&&pk===q.prec),ok=k>=0&&(pk===q.ans||isP);f.pick=k;')
rep('const crit=!Z.calm&&used<.35;let d=dmgBase()*(1+Math.min(.5,(f.combo-1)*.1))*(crit?1.5:1);',
    'const crit=isP||(!Z.calm&&used<.35);let d=dmgBase()*(1+Math.min(.5,(f.combo-1)*.1))*(isP?1.8:crit?1.5:1);')
# 6  one success beat; the reply alone still plays when the hit ends the fight or the phase
rep('if(q.voice&&window.HZplayLine)setTimeout(()=>{try{HZplayLine(q.ans)}catch(e){}},120);popText((crit?"¡CRÍTICO! ":"")+"-"+d,',
    'if(q.voice){Z.ft72=Z.ft72||{};const a72=Z.ft72[f.r.id]=Z.ft72[f.r.id]||[];if(!a72.includes(q.voice)&&a72.length<60){a72.push(q.voice);sv();if(a72.length===6&&REG.some(x=>x.need.includes(f.r.id)&&!open(x)))setTimeout(()=>toast("La niebla se adelgaza · the fog thins past "+f.r.n),1200)}}'
    'popText((isP?"¡PRECISO! ":crit?"¡CRÍTICO! ":"")+"-"+d,')
rep('h:(crit?"¡Crítico! ":"")+"Golpeas por "+d+"."', 'h:(isP?"¡Preciso! The sharper reply. ":crit?"¡Crítico! ":"")+"Golpeas por "+d+"."')
rep('renderFight();setTimeout(()=>{if(F===f&&f.locked&&onScr("tz-fight"))nextQ()},q.voice?2800:q.why?1700:900)}',
    'renderFight();const dl72=q.voice?win72(f,q,pk,isP):0;setTimeout(()=>{if(F===f&&f.locked&&onScr("tz-fight"))nextQ()},q.voice?Math.max(2800,dl72+400):q.why?1700:900)}')
# 4  replay beat after a miss
rep('if(Z.hp<=0)return setTimeout(()=>{if(F===f)die()},500);renderFight()}}', 'if(Z.hp<=0)return setTimeout(()=>{if(F===f)die()},500);renderFight();miss72(f,q)}}')
rep('data-next id="tzNext">Seguir · Continue</button>', 'data-next id="tzNext">${f.log.ok?"Seguir · Continue":"Volver a la pelea · Back to the fight"}</button>')
# S2 fixes (2026-12-04): the last hit of a fight or phase gets the same beat as any hit (translation, reply, bark) before the fight moves on
rep('if(f.hp<=0)return setTimeout(()=>{if(F===f&&onScr("tz-fight"))phaseOrWin()},650);',
    'if(f.hp<=0){renderFight();const dk=q.voice?win72(f,q,pk,isP):0;return setTimeout(()=>{if(F===f&&onScr("tz-fight"))phaseOrWin()},Math.max(1900,dk+300))}')
rep('return setTimeout(()=>{if(F===f&&onScr("tz-fight"))phaseUp()},650)}',
    'renderFight();const dk=q.voice?win72(f,q,pk,isP):0;return setTimeout(()=>{if(F===f&&onScr("tz-fight"))phaseUp()},Math.max(1900,dk+300))}')
# a line understood in Las Tierras counts toward "Spanish lines taken in" (once per distinct line, like the fog count)
rep('if(!a72.includes(q.voice)&&a72.length<60){a72.push(q.voice);sv();',
    'if(ln72(q.voice)&&(a72.includes(q.voice)||a72.length>=60))sv();if(!a72.includes(q.voice)&&a72.length<60){a72.push(q.voice);sv();')
# feedback and the next button dock at the bottom of the screen, so 800 px never needs a scroll mid-fight
rep('  ${f.log?`<div class="tz-fb', '  <div class="tz72dock">${f.log?`<div class="tz-fb')
rep('"Volver a la pelea · Back to the fight"}</button>`:""}', '"Volver a la pelea · Back to the fight"}</button>`:""}</div>')
# 10  rumours, silhouettes, thinner fog
rep('<div class="tz-card stack" style="gap:8px"><div class="row" style="justify-content:space-between"><div><b>Modo tranquilo</b>',
    '${rumHTML72(RU72=rum72())}<div class="tz-card stack" style="gap:8px"><div class="row" style="justify-content:space-between"><div><b>Modo tranquilo</b>')
rep('$t("#tzCalm").onclick=()=>{Z.calm=!Z.calm;sv();renderHub()};', '{const b=$t("#tz72rum"),x=RU72;if(b&&x)b.onclick=()=>play72(x[1])}$t("#tzCalm").onclick=()=>{Z.calm=!Z.calm;sv();renderHub()};')
rep('<div class="tz-card tz-stats"><div><b>${Z.lv}</b><span>Nivel</span></div><div><b>${maxHp()}</b>', '${rumHTML72(RU72=rum72())}<div class="tz-card tz-stats"><div><b>${Z.lv}</b><span>Nivel</span></div><div><b>${maxHp()}</b>')
rep('$t("#tzOn").onclick=()=>go(()=>renderRegion(id));', '$t("#tzOn").onclick=()=>go(()=>renderRegion(id));{const b=$t("#tz72rum"),x=RU72;if(b&&x){b.onclick=()=>play72(x[1]);if(RU72a!==x){RU72a=x;setTimeout(()=>{if(b.isConnected)play72(x[1])},900)}}}')
rep('opacity=".75" filter="url(#tzBlur)"', 'opacity="${thin72(r)?.4:.75}" filter="url(#tzBlur)"')
rep('`<text x="${r.x}" y="${r.y+4}" text-anchor="middle" font-size="10" fill="#555">?</text>`',
    '(thin72(r)?`<text x="${r.x}" y="${r.y+5}" text-anchor="middle" font-size="13" style="filter:brightness(0) invert(.42)">${r.boss.art}</text>`:`<text x="${r.x}" y="${r.y+4}" text-anchor="middle" font-size="10" fill="#555">?</text>`)')
rep('fill="${o?"#f4dc8f":"#5a5f72"}" letter-spacing=".5">${E(o?r.n:"???")}', 'fill="${o?"#f4dc8f":thin72(r)?"#9a8f78":"#5a5f72"}" letter-spacing=".5">${E(o||thin72(r)?r.n:"???")}')
rep('<span class="ic">${ic}</span>', '<span class="ic"${n.k==="boss"&&!Z.beat[r.id]?\' style="filter:brightness(0) invert(.5)"\':""}>${ic}</span>')
rep('<style id="tz-onehp">', '<style id="tz72">#tz-root mark.tz72k{background:none;color:var(--sig,#FFD23F);border-bottom:2px solid currentColor;padding:0 1px;animation:tz72f .5s ease-out 2}#tz-root mark.tz72k.no{color:#ffb4a6}@keyframes tz72f{50%{text-shadow:0 0 8px currentColor}}@media (prefers-reduced-motion:reduce){#tz-root mark.tz72k{animation:none}}.tz72b{margin-top:4px}#tz-root .tz72dock{position:sticky;bottom:8px;z-index:6;display:flex;flex-direction:column;gap:8px}#tz-root .tz72dock .tz-fb.ok{background:#11261d}#tz-root .tz72dock .tz-fb.no{background:#2a1519}#tz-root .tz72dock .tz-fb{box-shadow:0 -8px 28px rgba(0,0,0,.6);max-height:34vh;overflow:auto}</style><style id="tz-onehp">')
# X hears the fight line again (slower after a miss)
rep('window.HZ68ok=true;\n', 'window.HZ68ok=true;\n{const x72=window.HZx;window.HZx=function(){if(onScr("tz-fight")&&F&&F.q&&F.q.voice){if(F.hp<=0)return;if(!F.locked)F.rep72=true;play72(F.q.voice,F.locked&&F.log&&!F.log.ok?slow72():0);return}return x72&&x72.apply(this,arguments)}}\n')
s = 'window.TZ72=' + json.dumps(T72, ensure_ascii=False) + ';\n' + s
print('road72_tz ok', len(FV), 'files mapped,', len(T72['PREC']), 'precision,', len(T72['RUM']), 'rumours')
# a fast answer (inside the 300 ms before the line auto-plays) must not have the question start over the reply
rep('setTimeout(()=>{if(F===f&&f.q===q&&window.HZplayLine){const fast=', 'setTimeout(()=>{if(F===f&&f.q===q&&!f.locked&&window.HZplayLine){const fast=')

# ---------- final audit (2026-12-05): code review, S2 playtest leftovers, learning fixes from the four-lens review ----------
# Flee during the kill beat no longer throws the win away (and fleeing at 0 HP is still a death)
rep('function fleeFight(){stopT();', 'function fleeFight(){if(F&&F.hp<=0)return phaseOrWin();if(F&&(F.dead||Z.hp<=0))return die();sv();stopT();')
# the lethal miss: no tinto in the half second before death, and leaving another way during a win beat still pays out on return
rep('if(Z.hp<=0)return setTimeout(()=>{if(F===f)die()},500);', 'if(Z.hp<=0){f.dead=true;return setTimeout(()=>{if(F===f)die()},500)}')
rep('$t("#tzFl").onclick=()=>{if(Z.fl<=0)return;', '$t("#tzFl").onclick=()=>{if(Z.fl<=0||f.dead||Z.hp<=0)return;')
rep('function renderHub(){', 'function renderHub(){if(F&&F.hp<=0&&!F.dead)return phaseOrWin();')
# decks: one copy of each line (the elite mixed its own list with itself), missed lines first, then new ones;
# a field enemy also brings back up to two missed lines from earlier regions
rep('const fresh=a=>a.sort((p,q)=>(SEEN68.has(p.say)?1:0)-(SEEN68.has(q.say)?1:0));', 'const fresh=a=>a.sort((p,q)=>rk72(p.say)-rk72(q.say));')
rep('const q=a=>a.map(qFromRound);', 'const q=a=>{const sn=new Set();return a.filter(x=>!sn.has(x.say)&&sn.add(x.say)).map(qFromRound)};')
rep('if(kind==="foe")return q(own);', 'if(kind==="foe")return q([...prev.filter(x=>due72(x.say)).slice(0,2),...own]);')
# never the same line twice in a row; a new line resets the replay and listen-first state
rep('let q=pool[f.i%pool.length];f.i++;', 'let q=pool[f.i%pool.length];f.i++;if(pool.length>1&&f.q&&q&&f.q.voice&&q.voice===f.q.voice){q=pool[f.i%pool.length];f.i++}')
rep('f.q=q;f.locked=false;f.log=null;', 'f.q=q;f.rep72=false;f.rv72=null;f.locked=false;f.log=null;')
# record misses for review and the debrief
rep('f.t0)/(f.secs*1000);\n  rec(q.id,ok);markOpts(q,k);', 'f.t0)/(f.secs*1000);\n  rec(q.id,ok);rv72(q,ok,f);markOpts(q,k);')
rep('Golpeas por "+d+"."', 'Golpeas por "+d+"."+(cl72?" Oído limpio, sin repetir: +15%.":"")')
# clean ear bonus: +15% when you got it without Otra vez, Despacio or X (a bonus only; nothing is taken away)
rep('*(isP?1.8:crit?1.5:1);', '*(isP?1.8:crit?1.5:1);const cl72=!!(q.voice&&!f.rep72);if(cl72)d*=1.15;')
rep('const rp=$t("#tzRep");if(rp)rp.onclick=()=>{', 'const rp=$t("#tzRep");if(rp)rp.onclick=()=>{if(!f.locked)f.rep72=true;')
rep('const sl=$t("#tzSlow");if(sl)sl.onclick=()=>{', 'const sl=$t("#tzSlow");if(sl)sl.onclick=()=>{if(!f.locked)f.rep72=true;')
# listen first: options hidden behind one button until you ask; the timer starts when they show
rep('${optsHTML(q,f.locked)}', '${hid72(f,q)?`<button class="btn gold wide" id="tzRv" data-next>👂 Ver respuestas <span class="small">· show the replies</span></button>`:optsHTML(q,f.locked)}')
rep('const n=$t("#tzNext");if(n)n.onclick=()=>afterTurn();', 'const n=$t("#tzNext");if(n)n.onclick=()=>afterTurn();{const rv=$t("#tzRv");if(rv){rv.onclick=()=>{if(F!==f||f.q!==q)return;f.rv72=q;f.t0=performance.now();renderFight()};try{rv.focus()}catch(e){}}}')
rep('f.t0=keep;if(!f.locked)armTimer(true)};', 'f.t0=keep;if(!f.locked&&!hid72(f,f.q))armTimer(true)};')
rep('  if(!f.locked)armTimer(true)}\nfunction fleeFight', '  if(!f.locked&&!hid72(f,q))armTimer(true);if(f.log)requestAnimationFrame(dock72)}\nfunction fleeFight')
rep('<div class="row" style="justify-content:space-between"><div><b>¿Cómo se juega?</b>',
    '<div class="row" style="justify-content:space-between"><div><b>Primero escucha</b><div class="small muted">Listen first. The replies stay hidden until you ask for them, so you work out the meaning before you see choices. The timer waits.</div></div><button class="btn sm" id="tzRf">${Z.rf72?"On":"Off"}</button></div>\n   <div class="row" style="justify-content:space-between"><div><b>¿Cómo se juega?</b>')
rep('$t("#tzCalm").onclick=()=>{Z.calm=!Z.calm;sv();renderHub()};', '$t("#tzCalm").onclick=()=>{Z.calm=!Z.calm;sv();renderHub()};$t("#tzRf").onclick=()=>{Z.rf72=!Z.rf72;sv();renderHub()};')
# enemy health grows with your damage, so a level buys you room for mistakes, not shorter fights (about 4 answers a foe)
rep('hp:Math.round(50*s),', 'hp:Math.round(72*s*hs72()),')
rep('hp:Math.round(95*s),', 'hp:Math.round(125*s*hs72()),')
rep('hp:Math.round((r.id==="fin"?320:200)*s),', 'hp:Math.round((r.id==="fin"?400:260)*s*hs72()),')
# boss reward: the main game's money, shown the way the HUD shows it
rep('if(first){cash(60+20*r.tier);xp(80)}', 'let got72=0;if(first){const c72=st.cash;cash(60+20*r.tier);got72=st.cash-c72;xp(80)}')
rep('${first?" · +"+(60+20*r.tier)+" cash":""}', '${got72>0?" · +$"+got72:""}')
# debrief cards on the win, boss and death screens
rep('\n    <div class="tz-btnrow">${r.id==="fin"?', '${dbf72(f)}\n    <div class="tz-btnrow">${r.id==="fin"?')
rep('<div>+${f.pay} pesos · +${f.xpw} XP</div></div>\n  <div class="tz-btnrow">', '<div>+${f.pay} pesos · +${f.xpw} XP</div></div>${dbf72(f)}\n  <div class="tz-btnrow">')
rep('</div>\n  <div class="tz-btnrow"><button class="btn gold" id="tzOn">Gracia', '</div>${dbf72(f)}\n  <div class="tz-btnrow"><button class="btn gold" id="tzOn">Gracia')
rep('<style id="tz72">', '<style id="tz72">#tz-root [data-dbf72]{flex:none}')
print('road72_tz final audit patches ok')
