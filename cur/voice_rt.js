
/* ---------- 31. Recorded voices in dialogue boxes ----------
   Family moments, toast reactions and surprise events open in the dialogue box. Each line that has a recording plays it.
   The " (English)" helper text is ignored when looking the line up. */
const vKeyD=t=>{t=(t||"").trim();if(VMAP[t])return t;const s=t.replace(/\s*\([^()]*\)\s*$/,"").trim();if(VMAP[s])return s;const q=s.replace(/^«|»$/g,"").trim();return VMAP[q]?q:null};
const _dlgVD=dialog;dialog=function(lines,cb){try{if(Array.isArray(lines))lines=lines.map(l=>l&&l.t&&!l.vt?Object.assign({},l,{vt:vKeyD(l.t)}):l)}catch(e){}return _dlgVD.call(this,lines,cb)};
const _slVD=showLine;showLine=function(){const l=dq[0];const r=_slVD.apply(this,arguments);try{if(l&&st.prog.voice!==false){const k=l.vt||vKeyD(l.t);if(k)setTimeout(()=>playLine(k),200)}}catch(e){}return r};
