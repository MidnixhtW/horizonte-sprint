/* Review quick wins (2026-11-30), applied to the built page.
   1 A wrong flashcard pick is explained by what it actually means, from the lesson's own cards.
   2 The English-gloss scan skips the lesson's Spanish-first card, which already shows its English.
   5 Training rooms cost no HP; bosses and exams still do. */
module.exports = function (s) {
  const rep = (a, b) => { if (s.includes(b)) return; const n = s.split(a).length - 1; if (n !== 1) throw new Error('quickwins: ' + n + ' matches: ' + a.slice(0, 80)); s = s.replace(a, () => b); };
  rep('function explainHTML(q,pick){',
    'function cardMeaning(it,t){try{const l=LBY[it.lid];const c=l&&(l.cards||[]).find(c=>c[1]===t)||(ITEMS.find(x=>x.kind==="c"&&x.a===t)||null);if(!c)return"";const en=Array.isArray(c)?c[0]:c.q;if(/^«.*» means\\??$/.test(en))return "That is what "+en.replace(/ means\\??$/,"")+" means.";return "«"+t+"» means: "+en+"."}catch(e){return""}}\nfunction explainHTML(q,pick){');
  rep('${esc(E.w[p.t]||(yn?"The lesson says the opposite.":"It doesn\'t match the lesson here."))}',
      '${esc(E.w[p.t]||cardMeaning(q.it,p.t)||(yn?"The lesson says the opposite.":"It doesn\'t match the lesson here."))}');
  rep("const SKIP = '.opts,.opt,.q,#dlg,.hz-gl,script,style,textarea,input,button.opt';",
      "const SKIP = '.opts,.opt,.q,#dlg,.hz-gl,.hz-nogl,script,style,textarea,input,button.opt';");
  rep('title:"Training room "+lid,items:shuffle(its),requeue:true,atk:3,safe:true})}',
      'title:"Training room "+lid,items:shuffle(its),requeue:true,atk:0,safe:true})}');
  /* 4 locked-building labels shrink to fit inside their building, so long labels no longer spill over the neighbors */
  rep('const t=window.HZlockLabel?HZlockLabel(b):"Opens at level "+OPENS[b.id],w=cx.measureText(t).width+fs*1.4;',
      'const t=window.HZlockLabel?HZlockLabel(b):"Opens at level "+OPENS[b.id];let fz=fs;while(fz>7&&cx.measureText(t).width+fz*1.4>W*.94){fz--;cx.font=`700 ${fz}px "Chakra Petch", sans-serif`}const w=cx.measureText(t).width+fz*1.4;');
  rep('cx.roundRect(px+W/2-w/2,py+H/2-fs,w,fs*2,fs*.6);','cx.roundRect(px+W/2-w/2,py+H/2-fz,w,fz*2,fz*.6);');
  return s;
};
