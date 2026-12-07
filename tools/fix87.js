/* fix87: Dre's S1 playtest fixes on s86.
   1 Relaxed check soft-lock: a pick sets C.lock and only "Siguiente" cleared it; the level-up popup redrew the question with
     the lock still on, so every answer was ignored. Each fresh draw now starts unlocked.
   2 Power Drill (LB / the HUD ring / Drill Hall) only uses lines you have met; with fewer than 5 it says to play a story or
     scene first, instead of a Chapter 8 imperfect drill on day one.
   3 Las Tierras by pad from the map: L3 (left-stick click) opens it, the HUD button shows the glyph, and controls help lists it.
   4 Story gist checks and relaxed checks answer with A/B/X/Y like scenes and fights (badges shown in pad mode); focus
     starts on the first answer, and after a pick A or B goes to Siguiente.
   5 Las Tierras: the last hit of a fight waits as long as a normal hit, so you can read its English before "¡Superado!".
   6 Tu progreso: plain words instead of method jargon (i+1, pillars, acquisition). */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fix87-applied')) throw new Error('fix87 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('fix87: expected ' + n + ' of ' + JSON.stringify(a.slice(0, 80)) + ', found ' + c); s = s.split(a).join(b); }

// 1
rep('function chkDraw48(C){const q=C.Q[C.i];', 'function chkDraw48(C){C.lock=0;const q=C.Q[C.i];');
// 2
rep('add(hiYield(ITEMS.filter(it=>!st.seen[it.id])),15);add(ready,15);',
    'if(kind==="pd"){add(ready,15);add(shuffle(ITEMS.filter(it=>st.seen[it.id]&&!mxLocked(it.id))),15);add(shuffle(ITEMS.filter(it=>st.seen[it.id])),15);return out.length<5?[]:shuffle(out)}add(hiYield(ITEMS.filter(it=>!st.seen[it.id])),15);add(ready,15);');
rep('toast(kind==="lo"?"No misses today. Sleep easy.":"Nothing to review.")',
    'toast(kind==="lo"?"No misses today. Sleep easy.":kind==="pd"?"Power Drills use lines you\'ve already met. Play a story or a scene first.":"Nothing to review.")');
// 3
rep("if (down(9)) clickIf(document.getElementById('menuBtn'));",
    "if (down(9)) clickIf(document.getElementById('menuBtn'));\n        if (down(10)) clickIf(document.getElementById('tzBtn'));");
rep("${row(GLY.LB, 'Power Drill')}", "${row(GLY.LB, 'Power Drill')}${row(GLY.LS + ' press', 'Las Tierras de la Costa')}");
// 5
rep('Math.max(1900,dk+300)', 'Math.max(3000,dk+500)', 2);
// 6
rep("name:'Motivation & habits'", "name:'Daily habit'");
rep("name:'Grammar acceleration'", "name:'Grammar'");
rep("'Comprehensible input (i+1)'", "'Spanish you can follow'");
rep("'Acquisition + spaced repetition'", "'Words that stick'");
rep("'Listening (minimal pairs)'", "'Ear training'");
rep('<span class="lbl">Comprehensibility</span>', '<span class="lbl">Understood in stories</span>');
rep('<span class="lbl">English fade</span><span', '<span class="lbl">English help</span><span');
rep('<span class="lbl">Daily input floor</span>', '<span class="lbl">Daily Spanish goal</span>');
rep('<h2 class="pix" style="font-size:12px">Five pillars</h2>', '<h2 class="pix" style="font-size:12px">How you’re doing</h2>');

// 4 + 3 glyph
const add = `<style id="fix87">
body[data-input=pad] #view button[data-co]::before,body[data-input=pad] #view button[data-c48]::before{display:inline-flex;align-items:center;justify-content:center;min-width:1.6em;height:1.6em;margin-right:.6em;border-radius:999px;font:700 13px/1 system-ui,sans-serif;background:rgba(255,255,255,.12);color:#fff;vertical-align:middle;flex:none}
body[data-input=pad] #view button[data-co="0"]::before,body[data-input=pad] #view button[data-c48="0"]::before{content:"A"}
body[data-input=pad] #view button[data-co="1"]::before,body[data-input=pad] #view button[data-c48="1"]::before{content:"B"}
body[data-input=pad] #view button[data-co="2"]::before,body[data-input=pad] #view button[data-c48="2"]::before{content:"X"}
body[data-input=pad] #view button[data-co="3"]::before,body[data-input=pad] #view button[data-c48="3"]::before{content:"Y"}
body[data-input=pad][data-pad77=ps] #view button[data-co="0"]::before,body[data-input=pad][data-pad77=ps] #view button[data-c48="0"]::before{content:"✕"}
body[data-input=pad][data-pad77=ps] #view button[data-co="1"]::before,body[data-input=pad][data-pad77=ps] #view button[data-c48="1"]::before{content:"○"}
body[data-input=pad][data-pad77=ps] #view button[data-co="2"]::before,body[data-input=pad][data-pad77=ps] #view button[data-c48="2"]::before{content:"□"}
body[data-input=pad][data-pad77=ps] #view button[data-co="3"]::before,body[data-input=pad][data-pad77=ps] #view button[data-c48="3"]::before{content:"△"}
body[data-input=pad] #tzBtn::after{content:"L3";margin-left:.45em;padding:0 .35em;border-radius:6px;font:700 11px/1.5 system-ui,sans-serif;background:rgba(255,255,255,.14)}
</style>
<script id="fix87js">(function(){
 var prev=window.HZsc77;
 window.HZsc77=function(down,fe,setFocus){
  if(prev&&prev.apply(this,arguments))return true;
  var v=document.getElementById('view');if(!v||v.hidden||document.getElementById('tz-fight'))return false;
  var opts=[].slice.call(v.querySelectorAll('button[data-co],button[data-c48]')).filter(function(b){return b.getClientRects().length});
  if(!opts.length)return false;if(fe&&!v.contains(fe))return false;
  var pick=function(n){return opts.filter(function(b){return (b.dataset.co||b.dataset.c48)===String(n)})[0]};
  var done=!!v.querySelector('button[data-co].ok,button[data-co].no,button[data-c48].ok78,button[data-c48].no78');
  var live=!done&&opts.some(function(b){return !b.disabled});
  var nx=[].slice.call(v.querySelectorAll('button')).filter(function(b){return b.getClientRects().length&&!b.hasAttribute('data-co')&&!b.hasAttribute('data-c48')&&/^[^a-zA-ZÀ-ÿ]*(siguiente|next|terminar|finish|continuar|seguir)/i.test(b.textContent)})[0];
  var clk=function(e){if(e){e.click();setFocus(null);return true}return false};
  if(live&&!(fe&&(opts.indexOf(fe)>=0||fe._mv77)))setFocus(opts[0]);
  if(!live&&nx&&fe!==nx&&!(fe&&fe._mv77))setFocus(nx);
  if(down(0)){if(live){if(fe&&fe._mv77&&opts.indexOf(fe)<0)return clk(fe);return clk(opts.indexOf(fe)>=0?fe:pick(0))}if(fe&&fe._mv77)return clk(fe);return clk(nx)}
  if(down(1)){if(live)return clk(pick(1));return clk(nx)}
  if(down(2)&&live)return clk(pick(2));
  if(down(3)&&live)return clk(pick(3));
  return false};
})();</script><meta name="hz-fix87" content="fix87-applied">`;
rep('</body>', add + '</body>');
fs.writeFileSync(F, s);
console.log('fix87 ok');
