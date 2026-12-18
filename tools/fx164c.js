/* fx164c (s164 learning algorithms; reports/Review learning algorithms (s164).md, fix plan default «honest rank»).
   Build-time anchors patch the embedded runtimes (br90, fx120, fx122, p122_boss, coach73, fx118 Director, s49 Repaso,
   p122_campana due list, e108 weaving); tools/fx164c_rt.js holds the shared constants and helpers they call.
   1 F2  Brújula returns the kind it resolved (help: English on / gloss tapped; recent: first sight < 20 min, or the same item
         answered < 2 min ago) and fx120 grades FSRS and emits the bus event with THAT kind: helped = Hard, never Good, never owned.
   2 F1  An item is owned only when right from memory on a later calendar day than its first sight (or ≥ 1 day after its last
         FSRS review). Guess correction (formula scoring): each later-day miss on an unowned k-option item adds 1/(k−1) of a
         «lucky guess» that is subtracted from that pillar's owned count. Pillar weight .3+.7·max(0,(acc−1/3)/(2/3)); the
         best-value ratchet is gone, so FP can go down (shown calmly: «Tu Fluidez se ajustó», once a day). Old same-day owns are
         dropped once. Pillar balance 50% → 40% of the share (re-tuned in tools/fx164c_sim.js). Rank boss: 2 rated tries a day,
         later tries that day are Práctica. Ranks still never drop.
   3 F3  Repaso size n = 6 while ≤ 8 are due, then 6+ceil((due−8)/2), at most 15, for the Salón Repaso and the Campaña Repaso
         («Otra ronda» already offers more rounds). New Salón items per day shrink when lesson reviews pile up: cap 12·f,
         f = 1 at ≤ 20 due, then 1−(due−20)/36, floor 1/6 (2 items); past the cap, a lesson with new items asks for a Repaso first.
         HZnewCap164("cp") gives the same rule for La Campaña's 16 daily phrases (not applied here, see the report).
   4 F4/F5/F6  One recall target HZret164() = 0.85 for Repaso (dueAll49), Director K.due, Campaña dueIds, coach73 intervals;
         the Director no longer moves the threshold with the backlog; its 💭 target is clamped to [.75, .9].
   5 F4  Las Tierras lines (t:) are FSRS cards in st.fs120 (one review per answer, through the fx120 hook); coach73 mirrors S/D/due
         from that card instead of keeping its own model.
   6 F7  La escalera: no change needed. esc91 already rebuilds every pattern with a Unicode word edge (escR); the review's check
         evaluated the raw source regexes. fx164c_test.js guards mamá / café / está / hablaré / cayó / ojalá.
   7 F8  coach73: never FSRS Easy (precise pick = Good), guess floor 1/3 (3-option decks).
   8 F9  θ: K floor .4 → .08; Brújula keeps a smoothed θ (EMA α .05 after 20 answers) for promotion offers, English auto mode
         (± .15 hysteresis) and HZbr90.th().
   9 F10 e108 weaving: showing a word no longer resets its decay clock (only a good use does); Cazapalabras «Reconocida»
         (met on 2 days / tapped) no longer lifts a word's comprehension estimate.
   Usage: node tools/fx164c.js [page.html]   (default cur/emp.html). Runs after fx163c. Exports patch(s, rt). */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx164c" content="applied">';
const EDITS = [
  /* ---- br90 Brújula ---- */
  ['if((kind==="cold"||kind==="audio")&&(!f93||now93-f93<12e5))kind="recent";',
   'if((kind==="cold"||kind==="audio")&&(!f93||now93-f93<12e5))kind="recent";{const la=window.LA164||(window.LA164={});if((kind==="cold"||kind==="audio")&&la[id]&&now93-la[id]<12e4)kind="recent";la[id]=now93}'],
  ['const Kt=.4+1.2/(1+.05*M.n)', 'const Kt=.08+1.2/(1+.05*M.n)'],
  ['M.th=+Math.max(-3,Math.min(6,M.th+d)).toFixed(3);x.b=+(x.b-w*Kb*e).toFixed(3);x.n++;',
   'M.th=+Math.max(-3,Math.min(6,M.th+d)).toFixed(3);M.ths=+(M.ths==null||M.n<20?M.th:M.ths+.05*(M.th-M.ths)).toFixed(3);x.b=+(x.b-w*Kb*e).toFixed(3);x.n++;'],
  ['see Hoy.")}\n  save()}\nfunction brPromote(', 'see Hoy.")}\n  save();return kind}\nfunction brPromote('],
  ['M.th>=BR_B0[L+1]&&brDays93()', '(M.ths!=null?M.ths:M.th)>=BR_B0[L+1]&&brDays93()'],
  ['if(M.sup)return false;return M.th>=BR_B0[3]+.85};',
   'if(M.sup)return false;{const v=M.ths!=null?M.ths:M.th,t=BR_B0[3]+.85;M.en164=M.en164?v>=t-.15:v>=t+.15}return !!M.en164};'],
  ['th:()=>br90().th,', 'th:()=>{const M=br90();return M.ths!=null?M.ths:M.th},'],
  /* ---- fx120 answer hook ---- */
  ['return /^(hk|dt|bc|sr|cp|cpa):/.test(id)?id.slice(0,120):null};', 'return /^(hk|dt|bc|sr|cp|cpa|t):/.test(id)?id.slice(0,120):null};'],
  ['kind=kind||"cold";const now=Date.now(),k=keyOf(id);let fs=null;',
   'kind=(typeof r==="string"&&r)||kind||"cold";const now=Date.now(),k=keyOf(id);let fs=null,prev164=null;'],
  ['const c0=cardOf(k);FS()[k]=fs=review(c0,g,now)}', 'const c0=cardOf(k);prev164=c0?c0.t:null;FS()[k]=fs=review(c0,g,now)}'],
  ['HZbus.emit("answer",{id:String(id),ok:!!ok,kind,skill:sk,tags,key:k,fs,t:now})',
   'HZbus.emit("answer",{id:String(id),ok:!!ok,kind,skill:sk,tags,key:k,fs,t:now,nopt:kind==="prod"?0:Math.max(2,+opts||3),prev:prev164})'],
  /* ---- fx122 El Parche ---- */
  ['function note(k,id,ok,owned){const P=S().pl[k];',
   'function note(k,id,ok,owned,gm){const P=S().pl[k];if(!ok&&gm>0&&id&&!P.own[id])P.gm164=+((P.gm164||0)+gm).toFixed(3);'],
  ['const id=String(e.id),k=e.kind||"cold",ok=!!e.ok,old=age(id)>12e5,mem=old&&(k==="cold"||k==="audio"||k==="prod");',
   'const id=String(e.id),k=e.kind||"cold",ok=!!e.ok,old=window.HZlat164?HZlat164(id,e.prev):age(id)>12e5,mem=old&&(k==="cold"||k==="audio"||k==="prod"),gm=mem&&(e.nopt||3)>1?1/((e.nopt||3)-1):0;'],
  ['if(k==="audio")note("oido",id,ok,ok);', 'if(k==="audio")note("oido",id,ok,mem,gm);'],
  ['if(k==="prod")note("flujo",id,ok,mem);', 'if(k==="prod")note("flujo",id,ok,mem,0);'],
  ['if(k==="cold"||k==="prod")note("reflejo",id,ok,mem);', 'if(k==="cold"||k==="prod")note("reflejo",id,ok,mem,k==="prod"?0:gm);'],
  ['if(k==="audio"&&COAST.test(txt))note("ritmo",id,ok,ok);', 'if(k==="audio"&&COAST.test(txt))note("ritmo",id,ok,mem,gm);'],
  ['POL.test(txt))note("calle",id,ok,mem||k==="audio");', 'POL.test(txt))note("calle",id,ok,mem,k==="prod"?0:gm);'],
  ['own=!!e.ok&&!help&&(e.said?prior:((e.pillar==="oido"&&(!e.kind||e.kind==="audio"))||later));',
   'own=!!e.ok&&!help&&prior;   /* s164: every module answer owns only on a later calendar day than its first sight */'],
  ['note(e.pillar,id,!!e.ok,own);', 'note(e.pillar,id,!!e.ok,own,prior&&!help&&!e.said?.5:0);'],
  ['note("ritmo",id+"#d",true,later||(!!e.said&&prior)||e.pillar==="oido");', 'note("ritmo",id+"#d",true,own);'],
  ['function onBoss(e){if(!e||!e.rank||e.practice)return;', 'function onBoss(e){if(!e||!e.rank||e.practice)return;try{window.HZbossTry164&&HZbossTry164(e.rank)}catch(_){}'],
  ['let own=Object.keys(P.own).length;if(k==="reflejo")own+=stable7();', 'let own=Math.max(0,Object.keys(P.own).length-(P.gm164||0));if(k==="reflejo")own+=stable7();'],
  ['raw=Math.round(mx*(1-Math.exp(-own/K))*(.6+.4*acc));', 'raw=Math.round(mx*(1-Math.exp(-own/K))*(.3+.7*Math.max(0,(acc-1/3)/(2/3))));'],
  ['const v=Math.max(raw,p.best[k]||0);p.best[k]=v;', 'const v=raw;p.best[k]=v;   /* s164: honest FP, it can go down (fx164c_rt says so calmly) */'],
  ['o[k]={v,mx,own,acc}', 'o[k]={v,mx,own:Math.round(own),acc}'],
  ['Math.round(.5*mx*t/1000)', 'Math.round(.4*mx*t/1000)', 2],
  ['Cada pilar a la mitad de su parte', 'Cada pilar con el 40 % de su parte'],
  ['Every pillar at half its share', 'Every pillar at 40% of its share'],
  ['function tick(){if(busy)return;busy=true;try{const s=state(),p=S();', 'function tick(){if(busy)return;busy=true;try{const s=state(),p=S();try{window.HZfpAdj164&&HZfpAdj164(s,p)}catch(_){}'],
  /* ---- p122_boss: 2 rated tries a day ---- */
  ['function start(rank,sinRed,practice){const B=BOSS[rank];', 'function start(rank,sinRed,practice){if(!practice&&window.HZbossCap164&&HZbossCap164(rank))practice=true;const B=BOSS[rank];'],
  /* ---- coach73 (Las Tierras) ---- */
  ['const pc73=v=>.25+.75*pk73(v);', 'const pc73=v=>1/3+2/3*pk73(v);'],
  ['g=!ok?1:(f&&f.rep72)?2:isP?4:3;', 'g=!ok?1:(f&&f.rep72)?2:3;   /* s164: never Easy (the precise pick is Good) */'],
  ['function fs73(v,g){const x=it73(v),now=Date.now();', 'function fs73(v,g,did){const x=it73(v),now=Date.now();if(window.HZfs164&&HZfs164(x,v,g,did))return;'],
  ['fs73(q.voice,g);', 'fs73(q.voice,g,!q.eco73);'],
  /* ---- fx118 Director ---- */
  ['const tg=tgFor();', 'const tg=Math.max(.75,Math.min(.9,tgFor()));'],
  ['const ret=bl>40?.85:bl<10?.92:.9,', 'const ret=.9,'],
  ['due:+(ret-.1).toFixed(2)', 'due:window.HZret164?HZret164():.85'],
  ['(bl>40?"Lots due ("+bl+"), so reviews come a bit later":bl<10?"Little due, so reviews come a bit sooner":"Normal review load")',
   '(bl>40?"Lots due ("+bl+"), so Repaso rounds get longer":"Review when recall drops to "+Math.round(nk.due*100)+"%")'],
  /* ---- s49 Repaso ---- */
  ['p<.8).sort((a,b)=>a[1]-b[1]).forEach(([id])=>add(IBY[id]))', 'p<(window.HZret164?HZret164():.85)).sort((a,b)=>a[1]-b[1]).forEach(([id])=>add(IBY[id]))'],
  ['(recallP(id)||0)<.8).forEach(id=>add(IBY[id]))', '(recallP(id)||0)<(window.HZret164?HZret164():.85)).forEach(id=>add(IBY[id]))'],
  ['if(Q.length>=6)break;try{const q=makeQ(it,true,true);', 'if(Q.length>=(window.HZrepN164?HZrepN164(items.length):6))break;try{const q=makeQ(it,true,true);'],
  /* ---- p122_campana due list + its Repaso share ---- */
  ['x[0]!=null&&x[0]<.9)', 'x[0]!=null&&x[0]<(window.HZret164?HZret164():.85))'],
  ['return tq.concat(dueIds(6-tq.length).map(id=>({id})))}', 'return tq.concat(dueIds((window.HZrepN164?HZrepN164((window.HZcpDue164?HZcpDue164():0)+tq.length):6)-tq.length).map(id=>({id})))}'],
  /* ---- e108 weaving ---- */
  ['o.g++;o.l=Date.now();', 'o.g++;', 3],
  ['if(kind==="good"){o.u++;o.h=Math.min(60,o.h*2)}', 'if(kind==="good"){o.u++;o.h=Math.min(60,o.h*2);o.l=Date.now()}'],
  ['sp=[.3,.5,.72,.9][m]', 'sp=[.3,.3,.72,.9][m]'],
];
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('fx164c: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 80));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx164c: runtime must not use chance');
  if (/<\/script/i.test(rt)) throw new Error('fx164c: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes(MARK) || s.includes('<script id="fx164c_rt">')) throw new Error('fx164c already applied');
  for (const [a, b, n] of EDITS) s = rep(s, a, b, n);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx164c: no </body>');
  s = s.slice(0, i) + '<script id="fx164c_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, EDITS, MARK };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx164c already applied');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx164c_rt.js'), 'utf8'));
  fs.writeFileSync(f, s); console.log('fx164c ok: ' + EDITS.length + ' anchors');
}
