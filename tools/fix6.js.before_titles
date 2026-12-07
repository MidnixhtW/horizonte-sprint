/* Review fixes applied to the built page: no bought chance, no currency stakes. */
module.exports = function (s) {
  const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('fix6: ' + n + ' matches: ' + a.slice(0, 80)); s = s.replace(a, () => b); };
  /* 1. care packages cannot be bought, and the Mystery shelf is gone */
  rep('if(t==="c"){const res=openCare();save();updHud();return crateReveal(res,again)}', 'if(t==="c"){toast("Care packages are earned, not bought.");return}');
  const re = /grid\("Mystery",\[prodCard\(\{n:"Care package"[\s\S]*?act:buyBtn\("c:box",CARE\.price\)\}\)\]\)\s*\+/;
  if (!re.test(s)) throw new Error('fix6: Mystery grid not found'); s = s.replace(re, '');
  rep('L0.crate?lockChip("Care package")', 'L0.crate?lockChip(window.HZcrateHow?HZcrateHow(k):"Earned")');
  /* 2. confidence check without stakes */
  rep('if(cf==="s"&&ok){gainXP(6);gainCash(3);b.xp+=6;b.cash+=3;b.betMsg="Called it. Sure and right: +6 XP, +$3.";', 'if(cf==="s"&&ok){b.betMsg="Called it. You were sure, and you were right.";');
  rep('so sure-and-wrong hits harder.";', 'so it goes to the Clinic first.";');
  rep('-gf.def+(cf==="s"?4:0))', '-gf.def)');
  rep('Sure and right pays extra, sure and wrong hits harder', 'A quick self-check before you answer. Nothing is at stake: sure-but-wrong answers just go to the Clinic first');
  /* capture: decided by your first-try accuracy, not by a roll */
  rep('const ok=master||Math.random()<chance;', 'const ok=master||(window.HZcapAcc?HZcapAcc(b):0)>=(window.HZcapNeed?HZcapNeed(b):.75);');
  rep('Catch chance about ${Math.round(capChance(b)*100)}%${featuredSp()===b.foe.sp?" (featured today, +15%)":""}. Better accuracy in the fight helps.',
      'You catch it if ${Math.round((window.HZcapNeed?HZcapNeed(b):.75)*100)}% or more of your first tries were right; capture bonuses lower that bar. You got ${Math.round((window.HZcapAcc?HZcapAcc(b):0)*100)}%.');
  /* expose the recall-first switch so the runtime can set defaults */
  rep('let recallFirst=localStorage.getItem("hz_recall")==="1";', 'let recallFirst=localStorage.getItem("hz_recall")==="1";window.HZrf=v=>{if(v!=null)recallFirst=v;return recallFirst};');
  /* the monster twist shows once, in the banner above the question */
  rep("if(T.d)setTimeout(()=>toast(T.d),300);renderBattle()}","renderBattle()}");
  /* the lock label shows the real level (A1 to C1) instead of the retired XP level */
  rep('const t="Opens at level "+OPENS[b.id],','const t=window.HZlockLabel?HZlockLabel(b):"Opens at level "+OPENS[b.id],');
  return s;
};
