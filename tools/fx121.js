/* fx121 (2026-12-10, s121 memorization rework). Source: three parallel audits in reports/ (Palteca, Military ops, Game design, s120).
   The scene, Director and FSRS changes live in tools/e108_rt.js, tools/fx118_rt.js and tools/fx120_rt.js. This step patches the older
   systems so one memory model (FSRS) tells the truth everywhere, and enforces the user's standing rules:
   1. heal(): a wound heals when FSRS stability reaches 7 days (the old half-life could hit "a week" after 5 answers in 5 minutes);
      the next review date comes from FSRS at the Director's review threshold.
   2. 🔒 Asegurada also shows when FSRS stability reaches 21 days, and a miss no longer takes a point away.
   3. Looking a caught word up on a later day no longer strips its ✋ (no worse outcome for a miss); it is still counted as a slip.
   4. Lesson 🎙 Dilo de memoria: «Casi» is logged as a helped success (FSRS Hard), not as a miss.
   5. Battle timers are off by default (opt-in in the menu); saves still on the old default "normal" move to "off" once.
   6. Every «¿Qué dijo?» question (¿Te acuerdas?, story checks) answers in Spanish: "which one did you hear?" with the English after,
      and each answer feeds FSRS and the listening skill. */
const fs=require('fs');const f='cur/emp.html';let s=fs.readFileSync(f,'utf8');
if(s.includes('id="fx121"'))throw new Error('fx121 already applied');
const rep=(a,b,n=1)=>{const c=s.split(a).length-1;if(c!==n)throw new Error('fx121: count '+c+' (want '+n+') for '+a.slice(0,70));s=s.split(a).join(b)};
rep('const m=memOf(id);\n  if(m.h>=7){delete st.w[id];st.day.heal++;return true}\n  w.box=Math.min(3,(w.box||0)+1);w.due=addDays(today(),Math.max(1,Math.round(m.h*.32)));return false}',
    'const m=memOf(id),c121=window.HZfsrs120&&HZfsrs120.card(id);\n  if((c121?c121.S:m.h)>=7){delete st.w[id];st.day.heal++;return true}\n  w.box=Math.min(3,(w.box||0)+1);w.due=addDays(today(),Math.max(1,Math.round(c121?HZfsrs120.ivl(c121.S,(window.HZK120&&HZK120.due)||.8):m.h*.32)));return false}');
rep('const locked47=id=>!!(O47.lk[id]&&O47.lk[id].n>=2);','const locked47=id=>!!(O47.lk[id]&&O47.lk[id].n>=2)||((window.HZfsrs120&&HZfsrs120.card(id))||{}).S>=21;');
rep('else if(!ok&&O47.lk[id]){k.n=Math.max(0,k.n-1);O47.lk[id]=k}','else if(false){}');
rep('if(o.c&&o.c<td){o.c=null;o.sl=(o.sl||0)+1}','if(o.c&&o.c<td){o.sl=(o.sl||0)+1}',2);
rep('HZbr90.ans("p:"+e.id,HZbr90.lvOf(e.id),ok,earlier?"prod":"recent",0)','HZbr90.ans("p:"+e.id,HZbr90.lvOf(e.id),v>=1,v===1?"help":earlier?"prod":"recent",0)');
rep('if(!st.timerMode)st.timerMode="normal";','if(!st.timerMode)st.timerMode="off";if(!st.tm121){st.tm121=1;if(st.timerMode==="normal")st.timerMode="off"}');
rep('function drill47(cfg){const D={i:0,ok:0,res:[]};','function drill47(cfg){try{if(window.HZes121)cfg=HZes121(cfg)}catch(_){}const D={i:0,ok:0,res:[]};');
const rt=`(function(){
/* «¿Qué dijo?» with English options becomes «¿Cuál oíste?» with Spanish options (the other lines of the same drill as distractors) */
window.HZes121=function(cfg){const R=(cfg&&cfg.rounds)||[];const plays=[...new Set(R.map(r=>r&&r.play).filter(Boolean))];
  R.forEach((r,i)=>{if(!r||!r.play||!/¿Qué dijo\\?/.test(r.q||"")||!Array.isArray(r.opts))return;const others=plays.filter(p=>p!==r.play);if(others.length<1)return;
    const cor=r.opts.find(o=>o.ok),en=cor&&cor.t,ds=others.slice(0,3),all=[{t:r.play,ok:true}].concat(ds.map(t=>({t,ok:false}))),k=i%all.length;
    r.opts=all.slice(k).concat(all.slice(0,k));r.q="¿Cuál oíste? · Which one did you hear?";if(en)r.why=(r.why||"")+" · "+esc(en);
    const o=r.on;r.on=ok=>{try{HZbr90.ans("l:"+r.play,1,!!ok,"audio",r.opts.length)}catch(_){}if(o)return o(ok)}});return cfg};
window.HZ121ok=true;
})();`;
new Function(rt);
const JS='<script id="fx121">\n'+rt+'\n</script>';
const i=s.lastIndexOf('</body>');if(i<0)throw new Error('no body');s=s.slice(0,i)+JS+'\n'+s.slice(i);
s=s.replace('</head>','<meta name="fx121" content="applied">\n</head>');
fs.writeFileSync(f,s);console.log('fx121 ok');
