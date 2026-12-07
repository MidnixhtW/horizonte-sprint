/* Installs section 41 (vocabulary ramp) into cur/emp_rt.js. The word-family grouper is copied from tools/vocab.js so the
   game counts words the same way the build-time ledger does. */
const fs=require('fs'),dir=__dirname+'/../cur/';const V=require('./vocab.js');
let s=fs.readFileSync(dir+'emp_rt.js','utf8');const MARK='41. Vocabulary ramp';
if(s.includes(MARK)){console.log('already');process.exit(0)}
const sec=`/* ---------- ${MARK} ----------
   1 Before each story, its few new words ("Palabras nuevas") with meanings, so the story itself is about 95% familiar.
   2 Every word you meet (stories, dialogue, answers) is counted by word family in st.voc.
   3 When the coach picks a story and you've heard them all, it picks the one that brings back the most words you are
     still learning (met 1 to 5 times).
   4 The fluency panel shows words met and words that are solid, against the game's per-level targets. */
const VF_IRR=${JSON.stringify(V.IRR)},VF_SUF=${JSON.stringify(V.SUF)};
const vfStrip=w=>w.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"");
function vfam(w){w=String(w).toLowerCase();const b=vfStrip(w);if(VF_IRR[b]||VF_IRR[w])return VF_IRR[b]||VF_IRR[w];
  {const e=b.replace(/(ar|er|ir|ando|iendo)((me|te|se|lo|la|le|nos)(lo|la|los|las)?|los|las|les)$/,"$1");if(e!==b&&e.length>=4)return vfam(e)}
  if(/ces$/.test(b)&&b.length>4)return b.slice(0,-3)+"z";
  for(const x of VF_SUF)if(b.endsWith(x)&&b.length-x.length>=3)return b.slice(0,-x.length).replace(/qu$/,"c").replace(/gu$/,"g").replace(/z$/,"c");return b}
const vtok=t=>String(t||"").match(/[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+/g)||[];
if(!st.voc)st.voc={};
function vMeet(text,w){try{const seen=new Set();vtok(text).forEach(t=>{const f=vfam(t);if(f.length<2||seen.has(f))return;seen.add(f);st.voc[f]=(st.voc[f]||0)+(w||1)})}catch(e){}}
/* 1: palabras nuevas before the story */
const _ciV=ciStart;ciStart=function(id){const S=CIB[id];if(!S||!S.nw||!S.nw.length||ciStart._go){ciStart._go=false;try{vMeet(S&&S.s.join(" "))}catch(e){}return _ciV.apply(this,arguments)}
  const fresh=S.nw.filter(p=>(st.voc[vfam(vtok(p[0]).slice(-1)[0]||"")]||0)<3);
  openScreen(()=>{view.innerHTML=\`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">🎧 \${esc(S.t)}</h1>\${backBtn("Back")}</div>
    <div class="win stack" style="gap:8px"><div class="lbl" style="color:var(--gold)">Palabras nuevas · New words</div>
    <div class="small muted">\${fresh.length?"These are the only new words in this story. The rest you already know.":"You've met all of these before. Quick look, then listen."}</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px 14px">\${S.nw.map(p=>\`<div><div style="font-size:18px">\${esc(p[0])}</div><div class="small muted">\${esc(p[1])}</div></div>\`).join("")}</div></div>
    <button class="btn gold wide" id="nwGo">▶ Escuchar el cuento · Listen</button></div>\`;
    wireBack();const g=document.getElementById("nwGo");g.onclick=()=>{S.nw.forEach(p=>vMeet(p[0]));ciStart._go=true;ciStart(id)};try{g.focus()}catch(e){}})};
/* 2: count words met in dialogue and in answers */
const _slV=showLine;showLine=function(){try{const l=dq&&dq[0];if(l&&l.t)vMeet(l.t)}catch(e){}return _slV.apply(this,arguments)};
const _recV=record;record=function(id,ok){try{const it=IBY[id];if(it&&ok)vMeet(String(it.a||"").replace(/<[^>]+>/g,""))}catch(e){}return _recV.apply(this,arguments)};
/* 3: when every story at your level is done, recycle the one with the most words still being learned */
inStory=function(){const fl=curFL(),ok=x=>x.lv<=fl&&VAUD&&(x.id+".mp3") in VAUD;const fresh=CI.find(x=>ok(x)&&!st.ci.done[x.id]);if(fresh)return fresh;
  let best=null,bs=-1;CI.filter(ok).forEach(x=>{const fs=new Set(vtok(x.s.join(" ")).map(vfam));let n=0;fs.forEach(f=>{const c=st.voc[f]||0;if(c>=1&&c<=5)n++});if(n>bs){bs=n;best=x}});return best};
/* 4: words met against the game's targets */
const VTARGET=[[1,500,"A1"],[2,1000,"A2"],[3,1500,"B1"]];
const _fpV=fluencyPanel;fluencyPanel=function(){const r=_fpV.apply(this,arguments);try{const box=view.querySelector("[data-flu]");if(box&&!box.querySelector("#vocStat")){
  const all=Object.values(st.voc||{}),met=all.filter(c=>c>=1).length,solid=all.filter(c=>c>=6).length,fl=Math.min(3,curFL()),t=VTARGET[fl-1];
  box.insertAdjacentHTML("beforeend",\`<div id="vocStat" class="small" style="margin-top:6px"><b>Palabras:</b> \${met} met · \${solid} solid (heard 6+ times). Game target for \${t[2]}: about \${t[1]} solid.</div>\`)}}catch(e){}return r};
`;
const k=s.lastIndexOf('})();');s=s.slice(0,k)+sec+s.slice(k);fs.writeFileSync(dir+'emp_rt.js',s);console.log('ok',sec.length);
