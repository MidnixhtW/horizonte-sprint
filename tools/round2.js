/* Review fixes, round 2: Cartagena-world names for the Air Force study-tool leftovers, one fewer meter,
   the new opening hook, and tile building from A1. page() runs on the page; post() runs on the whole built page
   (page + runtime) before the audio is added. */
const once = (s, a, b, tag) => { if (s.includes(b) && !s.includes(a)) return s; const n = s.split(a).length - 1; if (n !== 1) throw new Error('round2 ' + tag + ': ' + n + ' matches'); return s.replace(a, () => b); };
function page(s) {
  s = once(s, 'id:"clinic",n:"Clinic"', 'id:"clinic",n:"La Clínica"', 'clinic name');
  s = once(s, "Your instructor won't let you quit. Finish the room, then grab coffee.", "Tu profe no te deja rendirte. Termina el salón y tómate un tinto. (Finish the room, then grab a coffee.)", 'quit');
  s = once(s, '<span class="lbl">Test in</span>', '<span class="lbl">Vuelo a Cartagena</span>', 'test in');
  s = once(s, '{id:"rookie",n:"Rookie"', '{id:"rookie",n:"Recién llegado"', 'rookie');
  s = once(s, 'n:"Clinic Regular"', 'n:"Cliente de La Clínica"', 'clinic regular');
  s = once(s, '"OD "+od+"/"+odMax()', '"Racha "+od+"/"+odMax()', 'od');
  s = once(s, 'esc(INSTR[l.ch]||"Instructor")', 'esc(INSTR[l.ch]||"Profe")', 'instructor');
  s = once(s, 'Training room &middot;', 'Salón &middot;', 'training list');
  s = once(s, '<div class="lbl">Training room ${esc(l.id)}</div>', '<div class="lbl">Salón ${esc(l.id)}</div>', 'training brief');
  s = once(s, 'title:"Training room "+lid', 'title:"Salón "+lid', 'training title');
  /* the opening: a playable greeting with Emily (section 42) replaces the five text boxes for new players */
  s = once(s, 'if(!st.intro){st.intro=true;save();setTimeout(()=>dialog(', 'if(!st.intro){st.intro=true;save();setTimeout(()=>window.HZintro?HZintro():(window.HZintroPending=true)||dialog(', 'intro');
  /* no random surprise quizzes while walking (the suegra's pop quiz on roads, the surprise drill on exercise days) */
  s = once(s, 'if(evNow().id==="exercise"&&t!=="D"&&Math.random()<.015&&Object.keys(st.seen).length>=10){save();alarmRed();return}', '', 'drill');
  s = once(s, 'if(t==="="&&Math.random()<.012*(evNow().id==="uei"?3:1)&&Object.keys(st.seen).length>=10){held=null;P.moving=false;autoWalk=false;save();igInspect();return}', '', 'popquiz');
  /* training sessions are 10 questions now (section 44) */
  s = once(s, '${l.mcq.length+l.cards.length} gremlins are waiting', '${Math.min(10,l.mcq.length+l.cards.length)} gremlins are waiting', 'gremlin count');
  /* the "best board" stat is a leftover from the promotion-board study tool */
  const bb0 = s.indexOf('<div class="row" style="justify-content:space-between;margin-top:6px"><span class="lbl">Best board</span>');
  if (bb0 >= 0) { const end = s.indexOf('"none yet"}</span></div>', bb0); if (end < 0) throw new Error('round2 best board end'); s = s.slice(0, bb0) + s.slice(end + '"none yet"}</span></div>'.length); }
  return s;
}
/* Levels show on the ILR scale (the US government scale behind the DLPT and OPI) in place of CEFR.
   Embedded base64 data is left untouched. */
const ILR = { 'A0': 'ILR 0', 'A1+': 'ILR 0+', 'A1': 'ILR 0+', 'A2+': 'ILR 1', 'A2': 'ILR 1', 'B1+': 'ILR 1+', 'B1': 'ILR 1+', 'B2+': 'ILR 2', 'B2': 'ILR 2', 'C1+': 'ILR 2+', 'C1': 'ILR 2+', 'C2': 'ILR 3' };
function toILR(s) {
  const parts = s.split(/(data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+\/=]+)/);
  return parts.map((p, i) => i % 2 ? p : p.replace(/(?<![A-Za-z0-9#_$.-])(A0|A1\+?|A2\+?|B1\+?|B2\+?|C1\+?|C2)(?![A-Za-z0-9_.]|\s+-?\d)/g, m => ILR[m] || m)).join('');
}
function post(s) {
  s = toILR(s);
  s = s.split('at the Clinic').join('at La Clínica').split('the Clinic').join('La Clínica');
  /* Dilo tú (tile building) for scenes you've already met, from A1 up (was A2) */
  s = once(s, 'st.prog.taught[key]&&curFL()>=2&&S.rounds', 'st.prog.taught[key]&&curFL()>=1&&S.rounds', 'dilo');
  return s;
}
module.exports = { page, post };
