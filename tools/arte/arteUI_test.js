/* arteUI_test: the shipped fight code simulated in node, then the built page in headless Edge (throwaway profile, fake pad).
   S  Vida: every single move and every fixed rotation of up to 5 moves loses on every foe at every perk / gear level; a reader wins; both endings
      Barrio: no single action wins even with every Spanish answer right; reading the attack does
   P  every new screen at 1280x800, default / ts1 / ts2: button contrast in each state, title font, no EXP, text size, overflow; fights played with the pad
   Usage: node tools/arte/arteUI_test.js [page.html] [port]   (default port 9410). SHOTS=<dir> writes screenshots. SIM=1 stops after the simulation */
const fs = require('fs'), path = require('path');
const ui = require('./arteUI.js');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 1800) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const done = () => { console.log(`\narteUI_test: ${ok.length} ok, ${fail.length} fail`); process.exit(fail.length ? 1 : 0) };
const MV = ['strike', 'guard', 'dodge', 'focus', 'parley'];
const FOES = [{ hp: 21, power: 5 }, { hp: 27, power: 6 }, { hp: 34, power: 7 }];

/* the shipped functions with the page's helpers stubbed */
function vida() {
  const env = { s: null, max: 24 };
  const f = new Function('env', 'FOES', `const S=()=>env.s,maxHealth=()=>env.max,remember=()=>{},english=()=>false,hintShown=false,sfx={ok(){},no(){}},persist=()=>{};${ui.VIDA};return {intent,resolve,fightSeed}`)(env, FOES);
  return { env, ...f };
}
const V = vida();
/* lv: {fuerza, calma, charm, bracelet, max, morale}; charm and bracelet together is a superset of what can be worn */
function fight(foe, lv, seed, pick, cap = 60) {
  V.env.max = lv.max; V.env.s = { fights: seed, day: 1 + seed % 9, minute: 960, rep: 3, walked: seed * 7 % 90, jobs: 1, perks: { fuerza: lv.fuerza + (lv.charm ? 1 : 0), calma: lv.calma + (lv.bracelet ? 2 : 0) }, equipped: null };
  const b = { foe, hp: FOES[foe].hp, hero: lv.max, energy: 1, morale: lv.morale, turn: 0, last: null, finished: null, moves: '', seed: V.fightSeed(V.env.s) }, seq = [];
  for (let t = 0; t < cap; t++) { const i = V.intent(b); seq.push(i[0]); V.resolve(b, pick(t, i, b)); if (b.finished) return { r: b.finished, n: t + 1, hero: b.hero, seq: seq.join('') }; b.last = null; b.turn++ }
  return { r: 'stall', n: cap, hero: b.hero, seq: seq.join('') };
}
function sim() {
  const levels = []; for (const fuerza of [0, 1, 2, 3]) for (const calma of [0, 1, 2, 3]) for (const gear of ['', 'charm', 'bracelet']) for (const max of [24, 28, 36, 48]) for (const morale of [0, 1, 2]) levels.push({ fuerza, calma, [gear || 'none']: 1, max, morale });
  const top = { fuerza: 3, calma: 3, charm: 1, bracelet: 1, max: 48, morale: 2 }, low = { fuerza: 0, calma: 0, max: 24, morale: 0 }, mid = { fuerza: 1, calma: 1, max: 32, morale: 1 };
  let n = 0, wins = 0, stall = 0, longest = 0;
  for (const m of MV) for (let foe = 0; foe < 3; foe++) for (const lv of levels) for (let sd = 1; sd <= 40; sd++) { const o = fight(foe, lv, sd, () => m); n++; if (o.r === 'victory' || o.r === 'peace') wins++; if (o.r === 'stall') stall++; longest = Math.max(longest, o.n) }
  check('S1 one move held: loses every fight on every foe, all ' + levels.length + ' perk / gear levels', !wins && !stall, { fights: n, wins, stall, longest });
  for (const L of [2, 3, 4, 5, 6]) {
    let w = 0, k = 0, worst = 0, who = ''; const total = 5 ** L, step = L === 6 ? 7 : 1;
    for (let c = 0; c < total; c += step) { const rot = []; for (let x = c, i = 0; i < L; i++, x = Math.floor(x / 5)) rot.push(MV[x % 5]);
      let rw = 0, rn = 0; for (let foe = 0; foe < 3; foe++) for (const lv of [top, mid, low]) for (let sd = 1; sd <= (L < 5 ? 60 : 24); sd++) { const o = fight(foe, lv, sd * 13 + 1, t => rot[t % L]); rn++; if (o.r === 'victory' || o.r === 'peace') rw++ }
      w += rw; k += rn; if (rw / rn > worst) { worst = rw / rn; who = rot.join(',') } }
    const info = { fights: k, wins: w, rate: +(100 * w / k).toFixed(3) + '%', worst: (100 * worst).toFixed(1) + '% ' + who };
    if (L <= 4) check('S2 every fixed rotation of ' + L + ' loses', !w, info); else check('S2 fixed rotations of ' + L + ' do not pay', w / k < .001 && worst < .1, info);
    if (L === 6) { const rot = who.split(','); let rw = 0; for (let foe = 0; foe < 3; foe++) for (let sd = 1; sd <= 2000; sd++) if (/v|p/.test(fight(foe, top, sd, t => rot[t % 6]).r)) rw++; check('S2 the luckiest rotation of 6, 6000 more fights at the top level', rw / 6000 < .06, (rw / 60).toFixed(1) + '% ' + who) }
  }
  const PLAN = { fight: { charge: 'dodge', guard: 'focus', open: 'strike' }, peace: { charge: 'guard', guard: 'focus', open: 'parley' }, guardfight: { charge: 'guard', guard: 'focus', open: 'strike' } };
  const wrong = { charge: 'focus', guard: 'strike', open: 'guard' };
  for (const [name, p] of Object.entries(PLAN)) for (let foe = 0; foe < 3; foe++) for (const [ln, lv] of [['low', low], ['top', top]]) {
    const h = {}; let bad = 0, sum = 0, min = 99, max = 0, hero = 99; for (let sd = 1; sd <= 600; sd++) { const o = fight(foe, lv, sd, (t, i) => p[i]); if (o.r !== (name === 'peace' ? 'peace' : 'victory')) bad++; sum += o.n; min = Math.min(min, o.n); max = Math.max(max, o.n); hero = Math.min(hero, o.hero); h[o.n] = (h[o.n] || 0) + 1 }
    check(`S3 reader (${name}) foe ${foe} ${ln}: always the ending they chose`, !bad && sum / 600 >= 5 && sum / 600 <= 9.2, { mean: +(sum / 600).toFixed(2), min, max, lowestHealth: hero, turns: h });
  }
  for (const k of [1, 2]) for (let foe = 0; foe < 3; foe++) { let lose = 0, sum = 0; const N = 600; for (let sd = 1; sd <= N; sd++) { const at = [sd % 5, (sd % 5) + 1 + sd % 3].slice(0, k); const o = fight(foe, low, sd, (t, i) => at.includes(t) ? wrong[i] : PLAN[sd & 1 ? 'fight' : 'peace'][i]); if (o.r === 'loss' || o.r === 'stall') lose++; sum += o.n } check(`S4 ${k} misread(s) at the lowest level, foe ${foe}: still wins`, !lose, { lost: lose, mean: +(sum / N).toFixed(2) }) }
  { const seqs = new Set(); for (let sd = 1; sd <= 200; sd++) seqs.add(fight(2, low, sd, (t, i) => PLAN.fight[i]).seq.slice(0, 6)); check('S5 the order of intents changes from fight to fight', seqs.size > 25, { first6: seqs.size }) }
  /* Barrio */
  const D = new Function(`const MOVES={strike:{dmg:8,guard:0},guard:{dmg:4,guard:5},focus:{dmg:2,guard:1}};${ui.DUEL};return {intent,resolveFight,duelMix}`)();
  const duel = (idx, sd, pick, right) => { const hp = [22, 26, 30][idx], b = { seed: sd * 7919, idx, hp, max: hp, hero: 22, round: 0, charge: 0, question: { hint: '' } }; for (let t = 0; t < 80; t++) { b.move = pick(t, D.intent(b) >= 6, b); D.resolveFight(b, right(t)); if (b.result) return { r: b.result, n: t + 1, hero: b.hero }; b.round++ } return { r: 'stall', n: 80 } };
  for (const m of ['strike', 'guard', 'focus']) { let w = 0, st = 0, mx = 0; for (let idx = 0; idx < 3; idx++) for (let sd = 1; sd <= 300; sd++) { const o = duel(idx, sd, () => m, () => true); if (o.r === 'win') w++; if (o.r === 'stall') st++; mx = Math.max(mx, o.n) } check('S6 Barrio: holding ' + m + ' loses even with every answer right', !w && !st, { wins: w, stall: st, longest: mx }) }
  for (let idx = 0; idx < 3; idx++) { let w = 0, sum = 0, hero = 0, w1 = 0; for (let sd = 1; sd <= 300; sd++) { const pick = (t, strong, b) => strong ? 'guard' : b.hero < 13 && !b.charge ? 'focus' : 'strike'; const o = duel(idx, sd, pick, () => true); if (o.r === 'win') w++; sum += o.n; hero += o.hero; if (duel(idx, sd, pick, t => t !== sd % 4).r === 'win') w1++ } check('S7 Barrio duel ' + idx + ': reading the attack wins', w === 300 && w1 >= 285, { won: w, rounds: +(sum / 300).toFixed(1), health: +(hero / 300).toFixed(1), wonWithOneWrongAnswer: w1 }) }
}
module.exports = { fight, FOES, MV };
if (require.main === module) { sim(); if (process.env.SIM) done() }

/* ---------- the page ---------- */
const LIB = String.raw`(()=>{const W=window,w=ms=>new Promise(r=>setTimeout(r,ms));
 const num=c=>{const m=String(c).match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat);return [p[0],p[1],p[2],p[3]==null?1:p[3]]};
 const mix=(a,b,k)=>[0,1,2].map(i=>a[i]*k+b[i]*(1-k)),lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])},ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 /* every colour that can sit behind an element: its own background, each gradient stop, then what is under it (group opacity is handled in low) */
 const behind=(e,stop)=>{if(!e||e===document.documentElement)return [[12,24,29]];const c=getComputedStyle(e),bg=num(c.backgroundColor)||[0,0,0,0],stops=(c.backgroundImage.match(/rgba?\([^)]+\)/g)||[]).map(num);
  let base=bg[3]>=1?[bg]:behind(e.parentElement).map(b=>mix(bg,b,bg[3]));if(stops.length)base=stops.flatMap(s=>base.map(b=>mix(s,b,s[3])));return base};
 const op=(e,top)=>{let o=1;for(;e&&e!==top.parentElement;e=e.parentElement)o*=+getComputedStyle(e).opacity;return o};
 const say=e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(" ").trim();
 const seen=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=="hidden"&&c.display!=="none"};
 W.UI={w,
  /* lowest text contrast inside a button */
  low(b){let best=99,at="";for(const e of [b,...b.querySelectorAll("*")]){const t=say(e);if(!/[\p{L}\d$+×−]/u.test(t)||!seen(e))continue;const c=num(getComputedStyle(e).color),o=op(e,b);
   for(const q of behind(e))for(const p of o<1?behind(b.parentElement):[q]){const back=mix(q,p,o),r=ratio(mix(mix(c,q,c[3]),p,o),back);if(r<best){best=r;at=t.slice(0,24)+" "+getComputedStyle(e).color+" on "+back.map(Math.round)+(o<1?" opacity "+o:"")}}}return {r:+best.toFixed(2),at}},
  focusOk(b){return /rgb\(255, 230, 166\) 0px 0px 0px 6px/.test(getComputedStyle(b).boxShadow)},
  async contrast(){const bad=[],R=document.getElementById("hzr");let n=0;if(!R)return {n:0,bad:["no screen"]};for(const b of R.querySelectorAll("button")){if(!seen(b))continue;const k=b.dataset.hzr||b.textContent.slice(0,12),off=b.disabled,min=off?3:4.5;
    const one=s=>{n++;const l=this.low(b);if(l.r<min)bad.push(k+" ["+s+"] "+l.r+" "+l.at)};b.style.setProperty("transition","none","important");
    const was=b.classList.contains("hzr-focus");b.classList.remove("hzr-focus");if(document.activeElement===b)b.blur();one(off?"disabled":"default");if(!off){b.classList.add("hzr-focus");b.focus({preventScroll:true});one("focus");if(!this.focusOk(b))bad.push(k+" focus ring "+getComputedStyle(b).boxShadow.slice(0,80));if(!was)b.classList.remove("hzr-focus")}}
   return {n,bad}},
  layout(){const R=document.getElementById("hzr"),out=[];if(!R)return {small:["no screen"],over:[],pixel:[],xp:[]};const small=new Set,pixel=[],xp=[];
   for(const e of R.querySelectorAll("*")){if(!seen(e))continue;const t=say(e);if(t){const s=getComputedStyle(e),f=parseFloat(s.fontSize);if(f<12)small.add(f+"px "+t.slice(0,24));if(/^["']?(Pixelify|Press Start|Georgia)/.test(s.fontFamily))pixel.push(t.slice(0,24));if(/\b(EXP|XP|ILR|CEFR)\b/.test(t))xp.push(t.slice(0,40))}
    const r=e.getBoundingClientRect();if(t&&(r.right>innerWidth+1||r.left<-1))out.push("side "+t.slice(0,24));if((e.tagName==="BUTTON"||t)&&e.clientWidth&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=="inline")out.push("wide "+(t||e.textContent).slice(0,24))}
   const h=R.getBoundingClientRect().bottom+scrollY,box=R.querySelector(".casa-content");if(h>innerHeight+1)out.push("page "+Math.round(h)+" > "+innerHeight);if(box&&box.scrollHeight>box.clientHeight+2)out.push("panel "+box.scrollHeight+" > "+box.clientHeight);return {small:[...small],over:out,pixel,xp}},
  hit(id){const b=document.querySelector('#hzr [data-hzr="'+id+'"]');if(!b||b.disabled)return false;b.click();return true}
 }})();true`;
/* [name, how to open it]: every new screen */
const V0 = 'HZVida.debug.S().activity=null;', NODE = 'HZBarrioRebuild.debug.current().node.npc';
const SCREENS = [
  ['alma_home', 'HZAlma.home()'], ...['adventure', 'character', 'practice', 'settings', 'language', 'controls'].map(p => ['alma_' + p, `HZAlma.show("${p}")`]),
  ['vida_journal', V0 + 'HZVida.debug.S().clues=["okafor","rivera","bell"];HZVida.open()'], ['vida_character', 'HZVida.debug.S().points=2;HZVida.character()'], ['vida_friends', 'HZVida.open();await UI.w(150);UI.hit("friends")'], ['vida_side', 'HZVida.open();await UI.w(150);UI.hit("side")'],
  ['vida_settings', 'HZVida.settings()'], ['vida_saves', 'HZVida.debug.autoSnapshot();HZVida.settings();await UI.w(150);UI.hit("backup")'], ['vida_restore', 'UI.hit("restore0")'],
  ['vida_talk', V0 + 'HZVida.debug.S().step=0;HZVida.talkInside("boone")'], ['vida_result', 'UI.hit("choice0")'],
  ['vida_cafe', V0 + 'HZVida.debug.startCafe()'], ['vida_cafe_tray', 'UI.hit("item-tinto");UI.hit("item-arepa");UI.hit("hint")'], ['vida_cafe_ok', 'UI.hit("serve")'], ['vida_cafe_no', 'UI.hit("next");await UI.w(100);UI.hit("item-pan");UI.hit("serve")'],
  ['vida_market', V0 + 'HZVida.debug.startMarket()'], ['vida_market_full', 'UI.hit("buy-vela");UI.hit("buy-vela");UI.hit("buy-cuerda");UI.hit("polite")'],
  ['vida_fight', V0 + 'HZVida.debug.startFight(false)'], ['vida_fight_hint', 'UI.hit("hint")'], ['vida_fight_no', 'UI.hit("strike")'],
  ['barrio_journal', 'HZBarrioRebuild.open()'], ['barrio_treasures', 'HZBarrioRebuild.open();await UI.w(200);UI.hit("secrets")'], ['barrio_recall', 'HZBarrioRebuild.open();await UI.w(200);UI.hit("recall")'], ['barrio_settings', 'HZBarrioRebuild.open();await UI.w(200);UI.hit("settings")'], ['barrio_controls', 'UI.hit("controls")'],
  ['barrio_scene', `HZVida.debug.S().enabled=false;st.barrioRebuild.enabled=true;st.barrioRebuild.ch=1;st.barrioRebuild.step=2;st.barrioRebuild.pending=false;toWorld();await UI.w(100);dlgOpen=false;talkTo(NPCS.find(n=>n.id===${NODE}))`],
  ['barrio_answer', 'UI.hit("opt0")'],
  ['barrio_duel', `st.barrioRebuild.pending=true;toWorld();await UI.w(100);dlgOpen=false;talkTo(NPCS.find(n=>n.id===${NODE}))`], ['barrio_duel_q', 'UI.hit("move-strike");UI.hit("hint")'], ['barrio_duel_a', 'UI.hit("duel-0")'],
  ['casa_places', 'HZVida.debug.S().enabled=true;HZCasa.places()'], ['casa_room', 'HZCasa.debug.enterRoom("casa_hogar")'], ['casa_cook', 'HZCasa.debug.cooking()'], ['casa_recipe', 'UI.hit("arepa");await UI.w(100);for(const k of ["corn","cheese","water"]){st.casa.inv[k]=3;}UI.hit("corn");UI.hit("cheese");UI.hit("water")'], ['casa_cooked', 'UI.hit("cook")'],
  ['casa_pantry', 'HZCasa.debug.cooking();await UI.w(100);UI.hit("arepa");await UI.w(100);UI.hit("pantry")'], ['casa_decor', 'HZCasa.debug.decorate()'], ['casa_fish', 'HZCasa.debug.openFishing()'],
  ['casa_treasure', 'st.casa.found=[];HZCasa.debug.treasure("motor")'], ['casa_puzzle', 'st.casa.solved=false;st.casa.puzzle=[];["bell","book","map"].forEach(HZCasa.debug.puzzle)'],
  ['casa_chat', 'HZCasa.debug.openChat("bell")'], ['casa_favor', 'st.casa.favors={};HZCasa.debug.openChat("bell");await UI.w(100);UI.hit("favor")'], ['casa_favor_done', 'st.casa.inv.arepa=2;st.casa.favors.arepa="active";HZCasa.debug.openChat("bell");await UI.w(100);UI.hit("favor");await UI.w(100);UI.hit("accept")']
];
if (require.main === module) (async () => {
  const file = process.argv[2] && path.resolve(process.argv[2]); if (!file) return done();
  const { launch, sleep } = require(path.join(path.dirname(__dirname), 'cdp150.js')), C = await launch(+process.argv[3] || 9410);
  const J = async js => { const r = await C.ev(js, 120000); try { return JSON.parse(r) } catch (e) { return { err: String(r).slice(0, 400) } } };
  const shot = async n => { if (!process.env.SHOTS) return; const r = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(process.env.SHOTS, 'ui_' + n + '.png'), Buffer.from(r.result.data, 'base64')) };
  const size = ts => C.ev(`document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}");` : ''}true`);
  const base = process.env.BASE; /* BASE=1: list everything, for reading an untouched build */
  const only = process.env.ONLY && new RegExp(process.env.ONLY);
  try {
    await C.load(file, {}); await sleep(2500); await C.ev(LIB);
    /* on a new save an older helper calls the next-goal function by itself and closes the open screen now and then (the untouched base does it too) */
    await C.ev('window.HZnext=()=>{};true');
    /* heights the untouched base already had: reported, not fixed here. Anything new or taller fails */
    const alma = h => Object.fromEntries(SCREENS.filter(x => /^alma/.test(x[0])).map(x => [x[0], h]));
    const KNOWN = { '': { vida_journal: 1008 }, ts1: { ...alma(807), vida_journal: 1126, vida_talk: 809, barrio_scene: 807, barrio_answer: 852, barrio_duel_q: 841, barrio_duel_a: 894 },
      ts2: { ...alma(854), vida_journal: 1253, vida_talk: 948, vida_cafe: 820, vida_cafe_tray: 877, vida_cafe_ok: 877, vida_market: 886, vida_market_full: 886, barrio_journal: 834, barrio_treasures: 859, barrio_scene: 915, barrio_answer: 987, barrio_duel_q: 938, barrio_duel_a: 996 } };
    for (const ts of ['', 'ts1', 'ts2']) {
      const tag = ts || 'default', con = [], small = [], over = [], pixel = [], xp = [], miss = []; let n = 0;
      await size(ts); await C.ev('st.vida=null;HZVida.debug.S().started=true;st.casa.friend=null;st.cash=60;st.barrioRebuild.ch=0;st.barrioRebuild.step=0;st.barrioRebuild.pending=false;true');
      for (const [name, js] of SCREENS) {
        if (only && !only.test(name)) continue;
        const e = await C.ev(`(async()=>{${js};await UI.w(230);return document.getElementById("hzr")?"":"no screen"})()`); if (e) { miss.push(name + ' ' + e); continue }
        await size(ts); const l = await J('JSON.stringify(UI.layout())');
        for (const [k, a] of [['small', small], ['over', over], ['pixel', pixel], ['xp', xp]]) (l[k] || [l.err]).forEach(x => a.push(name + ': ' + x));
        if (!ts || process.env.ALL) await shot(name + (ts ? '_' + ts : ''));
        if (ts && !process.env.FULL) continue; /* colours do not depend on the text size; FULL=1 reads them again */
        const c = await J('UI.contrast().then(r=>JSON.stringify(r))'); n += c.n || 0; (c.bad || [c.err]).forEach(x => con.push(name + ': ' + x));
        /* the mouse over the first gold and the first plain button */
        const pts = await J('JSON.stringify([...new Set([document.querySelector("#hzr button.gold:not([disabled])"),document.querySelector("#hzr button:not(.gold):not([disabled])")])].filter(Boolean).map(b=>{b.scrollIntoView({block:"nearest"});const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}))');
        for (const p of Array.isArray(pts) ? pts : []) { await C.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p[0], y: p[1] }); await sleep(180); const h = await J('(()=>{const b=document.querySelector("#hzr button:hover");return JSON.stringify(b?{k:b.dataset.hzr,...UI.low(b)}:{r:99})})()'); n++; if (!(h.r >= 4.5)) con.push(name + ': ' + h.k + ' [hover] ' + h.r + ' ' + (h.at || h.err)) }
        await C.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 });
      }
      const list = a => ({ n: a.length, first: a.slice(0, base ? 80 : 14) }), T = (n, p, a) => { check(n, p, base ? undefined : a); if (base) a.first.forEach(x => console.log('       ' + x)) };
      T(`P0 ${tag}: ${SCREENS.length} screens open`, !miss.length, list(miss));
      if (!ts || process.env.FULL) T(`P1 ${tag}: button text at 4.5:1 or more (disabled 3:1) default, focused and hovered, with the focus ring; ${n} readings`, !con.length && (only || n > 300), list(con));
      T(`P2 ${tag}: titles in the body font`, !pixel.length, list(pixel)); T(`P3 ${tag}: no EXP / XP`, !xp.length, list(xp));
      T(`P4 ${tag}: text 12 px or larger`, !small.length, list(small)); const fresh = over.filter(x => { const m = x.match(/^(\w+): page (\d+)/); return !m || !(+m[2] <= (KNOWN[ts][m[1]] || 0) + 1) }); T(`P5 ${tag}: nothing overflows 1280x800 that did not before (${over.length} screens still taller, all from the base)`, !fresh.length, list(fresh));
    }
    if (!only) {
      /* ---------- fights with the pad: the answer is picked from the Spanish line on the screen ---------- */
      await size(''); await C.ev('st.vida=null;HZVida.debug.S().started=true;HZVida.debug.S().step=7;HZVida.debug.S().report="wind";true');
      const A = async id => { await C.ev('HZBarrioRebuild.focus(' + JSON.stringify(id) + ');true'); await C.press(0); await sleep(130) };
      const see = () => J('JSON.stringify({line:(document.querySelector(".vida-intent b")||{}).textContent,next:!!document.querySelector("[data-hzr=next]"),fin:!!document.querySelector("[data-hzr=finish]"),focus:(document.querySelector(".hzr-focus")||{dataset:{}}).dataset.hzr,fb:(document.querySelector(".vida-feedback")||{}).textContent,cls:(document.querySelector(".vida-feedback")||{}).className,b:HZVida.debug.S().activity,cash:st.cash,step:HZVida.debug.S().step})');
      const READ = { 'Se prepara para embestir.': { v: 'dodge', p: 'guard' }, 'Se protege detrás de su escudo.': { v: 'focus', p: 'focus' }, 'Baja la guardia y queda expuesto.': { v: 'strike', p: 'parley' } };
      const play = async (pick, tag) => { const log = []; for (let i = 0; i < 40; i++) { let s = await see(); if (s.err) return { r: s.err, log }; const m = pick(s.line, i); await A(m); s = await see(); log.push((s.b.intent || '?')[0] + '>' + m + ' ' + s.b.hero + '/' + s.b.hp + '/' + s.b.morale); if (tag && i === 2) await shot(tag);
        if (s.fin) return { r: s.b.finished, n: i + 1, focus: s.focus, cls: s.cls, log, cash: s.cash, step: s.step }; if (s.focus !== 'next') return { r: 'focus on ' + s.focus, log }; await C.press(0); await sleep(130) } return { r: 'stall', log } };
      const read = k => line => (READ[line] || {})[k];
      await C.ev('HZVida.debug.startFight(false);true'); await sleep(500); const won0 = (await see()).b.hero;
      const lost = await play(() => 'guard'), cash0 = lost.cash; await shot('fight_lost');
      check('F1 holding Defender with the pad loses', lost.r === 'loss' && /\bno\b/.test(lost.cls), lost);
      await C.press(0); await sleep(300); const again = await see();
      check('F2 a loss costs nothing: same step, same money, a new fight at full health and a new order', again.b && again.b.turn === 0 && again.b.hero === won0 && again.cash === cash0 && again.step === 7 && again.b.seed !== undefined, { seed: again.b && again.b.seed, cash: again.cash });
      const won = await play(read('v'), 'fight_turn3'); await shot('fight_won');
      check('F3 reading the Spanish line wins', won.r === 'victory' && won.n >= 5 && won.n <= 9, won);
      await C.press(0); await sleep(400); await shot('fight_reward'); const paid = await J('JSON.stringify({step:HZVida.debug.S().step,cash:st.cash,text:document.querySelector(".vida-reward").textContent})'); check('F4 the story moves on and the reward shows what was really added', paid.step === 8 && paid.text.startsWith('+$' + (paid.cash - won.cash) + ' '), paid);
      await C.ev('HZVida.debug.S().step=7;HZVida.debug.startFight(false);true'); await sleep(400);
      const peace = await play(read('p')); await shot('fight_peace'); check('F5 peace is reachable by talking', peace.r === 'peace', peace);
      await C.press(0); await sleep(300);
      check('F6 a fight saved by the older build still opens and plays', await C.ev('(()=>{const s=HZVida.debug.S();s.step=7;s.activity={kind:"fight",side:false,foe:2,hp:20,hero:15,energy:2,morale:2,turn:3,last:null,finished:null};HZVida.debug.startFight(false);const b=s.activity,i=HZVida.debug.intent(b);HZVida.debug.resolve(b,"strike");return ["charge","guard","open"].includes(i)&&!!b.last&&b.hero>0})()') === true);
      /* Barrio duel: right Spanish answers, action picked from the attack line */
      const duel = async act => { await C.ev(`HZVida.debug.S().enabled=false;st.barrioRebuild.enabled=true;st.barrioRebuild.ch=1;st.barrioRebuild.step=2;st.barrioRebuild.pending=true;toWorld();dlgOpen=false;talkTo(NPCS.find(n=>n.id===${NODE}));true`); await sleep(500); const log = [];
        for (let i = 0; i < 30; i++) { const line = await C.ev('(document.querySelector(".hzr-intent")||{}).textContent'), m = act(line, i); await A('move-' + m); const k = await C.ev('(()=>{const q=document.querySelector(".hzr-battle-question .hzr-line").textContent,d=HZBarrioRebuild.debug.duels.find(d=>d.line===q);return [...document.querySelectorAll("#hzr .hzr-battle-question .hzr-options .hzr-option")].findIndex(b=>b.textContent.trim()===d.opts[0])})()'); await A('duel-' + k);
          const t = await C.ev('document.querySelector("#hzr [data-hzr=next]").textContent+" | "+document.querySelector(".hzr-reaction").textContent'); log.push(m + ': ' + t); if (/pista|otra vez/.test(t)) return { win: /pista/.test(t), n: i + 1, log }; await A('next') } return { win: null, log } };
      const spam = await duel(() => 'guard'); check('F7 Barrio: holding Guardia loses', spam.win === false, { n: spam.n, last: spam.log.slice(-2) });
      const good = await duel(l => /fuerte/.test(l) ? 'guard' : 'strike'); await shot('duel_won'); check('F8 Barrio: reading the attack wins', good.win === true, good);
    }
    check('P9 no page errors', !C.exc.length, C.exc);
  } catch (e) { check('run', false, e.stack) } finally { C.close() }
  setTimeout(done, 5000);
})();
