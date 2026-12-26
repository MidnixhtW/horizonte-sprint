/* fx166a (s166 Dre round, slice a «town and story»): late step after fx165b (and fx166b / fx166c if they ran first).
   1  Encounters (fx164b): the pad ring starts on 🔊, or on the TOP option when the beat has no line. It used to start on a WRONG
      option on purpose and hop off a right one, so «the ring is never the answer» was a free tell (3 options became a coin flip),
      and one A after an auto-advance picked that wrong option. The 0.6 s mash guard and the daily shuffle stay.
   2  💭 Recuerdo / 🔥 Reto (fx118): option order was a rotation by day + beat, so on a given day the right reply sat on top (A) in
      every recall. Now a seeded shuffle per day, scene and beat (no chance), plus a 0.6 s guard after the options appear.
   3  💭 messenger talk: fx129b's barrio people (and any later talkTo wrapper) answered A with their own chat, so «Llévame al recuerdo»
      walked you to Ramiro and the 💭 never opened. fx118 now exposes window.HZopenRecall166a and fx166a_rt.js puts it on top of talkTo.
   Runtime tools/fx166a_rt.js (+ CSS): Director panel fits 1280x800, end cards focus the way out (not a gloss word), the mango gift gets
   señorita Rina's recorded line, «Electric scooter» in Spanish, stale 💭 route cleared.
   Refuses to apply twice. Usage: node tools/fx166a.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx166a" content="applied">';
const B = 'html body:not(#z166a):not(#y166a)';
const CSS = `<style id="fx166a">
/* El Director: the folded «Cómo decide» / «Cerebro» panels (fx166a_rt.js) */
${B} #view .ai118 details.d166a>summary{cursor:pointer;list-style:none;font-size:13px;font-weight:700;color:var(--gold,#e8b84a)}
${B} #view .ai118 details.d166a>summary::-webkit-details-marker{display:none}
${B} #view .ai118 details.d166a>summary::before{content:"▶ ";font-size:12px}
${B} #view .ai118 details.d166a[open]>summary::before{content:"▼ "}
${B} #view .ai118 details.d166a>summary:focus-visible{outline:3px solid var(--gold,#e8b84a);outline-offset:2px}
</style>`;
const A1 = 'const f=vis164b(rp)&&(!cands||cands.indexOf(rp)>=0)?rp:order.find(b=>!okOf(b))||order[0];';
const B1 = 'const f=vis164b(rp)?rp:order[0];/*s166a: 🔊 or the top option, never a tell*/';
const A2 = 'bad=x=>x&&x.dataset&&x.dataset.c108!=null&&okOf(x);';
const B2 = 'bad=x=>!!(x&&rp&&vis164b(rp)&&x===order[0]);/*s166a: the default ring goes to 🔊 once it can*/';
const A3 = 'function order(c){const say=c.b.ch.some(x=>x.ok&&x.say);const k=c.b.ch.map((_,i)=>i).filter(i=>!(say&&c.b.ch[i].ok&&!c.b.ch[i].say)),r=(dayN()+c.i)%k.length;return k.slice(r).concat(k.slice(0,r))}';
const B3 = 'function order(c){const say=c.b.ch.some(x=>x.ok&&x.say);const k=c.b.ch.map((_,i)=>i).filter(i=>!(say&&c.b.ch[i].ok&&!c.b.ch[i].say));' +
  '/*s166a: seeded shuffle per day, scene and beat (the old rotation put the right reply on top all day)*/' +
  'let x=2166136261;const s=dayN()+"|"+c.i+"|"+((c.E&&c.E.title)||"")+"|"+(c.b.say||"");for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)>>>0}' +
  'const a=k.slice();for(let i=a.length-1;i>0;i--){x=Math.imul(x^(x>>>15),2246822507)>>>0;x=(x^(x>>>13))>>>0;const j=x%(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}';
const A4 = 'try{const tt=talkTo;talkTo=function(n){try{if(n&&MSG===n.id&&openRecall(n))return}catch(_){}return tt.apply(this,arguments)}}catch(e){}';
const B4 = 'window.HZopenRecall166a=n=>{try{return !!(n&&MSG===n.id&&openRecall(n))}catch(_){return false}};/*s166a: fx166a_rt.js keeps this on top of talkTo*/\n' + A4;
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx166a: anchor not found: ' + a.slice(0, 70));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx166a: anchor matches twice: ' + a.slice(0, 70));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt) || /Math\.random/.test(B3)) throw new Error('fx166a: no chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx166a: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx166a: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes(MARK) || s.includes('<style id="fx166a">')) throw new Error('fx166a already applied');
  if (!s.includes('<script id="fx165b_rt">')) throw new Error('fx166a: run after fx165b');
  s = rep(s, A1, B1); s = rep(s, A2, B2); s = rep(s, A3, B3); s = rep(s, A4, B4);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx166a: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx166a_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, CSS, MARK, ANCHORS: [A1, A2, A3, A4] };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx166a already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx166a_rt.js'), 'utf8')));
  console.log('fx166a ok');
}
