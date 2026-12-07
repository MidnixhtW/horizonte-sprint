/* Build-time edits for section 45: drops come from playing well, never from a dice roll. Runs on the built page. */
const once = (s, a, b, tag) => { if (s.includes(b) && !s.includes(a)) return s; const n = s.split(a).length - 1; if (n !== 1) throw new Error('engage ' + tag + ': ' + n + ' matches'); return s.replace(a, () => b); };
function post(s) {
  /* range gremlins: a perfect battle drops a supply (rotating), not a 35% roll */
  s = once(s, 'if(Math.random()<.35){drop=pick(["coffee","coffee","intel","hook","wingman"]);', 'if(b.correct>=b.queue.length){drop=["coffee","intel","hook","wingman"][(st.wilds||0)%4];', 'wild drop');
  /* supply drops after a 95%+ battle, not an 18% roll */
  s = once(s, 'if(fights&&!ko&&acc>=.6&&Math.random()<.18){', 'if(fights&&!ko&&acc>=.95){', 'supply drop');
  /* a leftover CEFR label the ILR pass skips (it is followed by a period) */
  s = s.split('Empezamos en A1. We start at A1.').join('Empezamos en ILR 0+. We start at ILR 0+.');
  return s;
}
module.exports = { post };
