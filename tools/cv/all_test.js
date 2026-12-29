/* The combined test. It is run again each time a build is added.

   node tools/cv/all_test.js                      builds out/cv.html from every build that exists, then tests it
   node tools/cv/all_test.js --only cv00,cv01     builds that subset into out/cv.html first
   node tools/cv/all_test.js page.html [port]     tests a page that is already built (port 9600)

   One scripted session is played with the pad on a fresh save, first on the previous release and then on the page:
   the opening, Emily, the café, a walk, a fight, the shop and daily care, one step of the campaign day.
   Every press is sorted by what it did:
     highlight  it only moved the focus
     list       it was A on a focused item of a list of buttons
     direct     anything else that changed the game (a step, a move on its own button, a talk line)
   and the share (highlight + list) / all three is printed for both pages. Where the pad could not do a step in a
   fair number of presses the script does it and says so; those steps are counted apart, never as presses.

   Checked on the page: no page errors; the map bar at text sizes 0, 1 and 2 with the longest clue and the Frases
   prompt up, nothing cut, the hero still walking; the on-screen keyboard and typing boxes never show; the save made
   on the previous release opens; the save made here opens in the previous release. */
const fs = require('fs'), path = require('path');
const TT = require('./t.js');
const args = process.argv.slice(2);
const only = args.includes('--only') ? String(args[args.indexOf('--only') + 1] || '').split(',').filter(Boolean) : null;
const given = args.find(a => /\.html$/i.test(a)), port = +(args.find(a => /^\d{4,5}$/.test(a)) || 9600);
const PAGE = path.resolve(given || path.join(TT.ROOT, 'out', 'cv.html'));
const BTN = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7 };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* what a press can change, and what has the focus */
const SIG = `(()=>{const q=s=>document.querySelector(s),v=q('#view'),d=q('#dlg'),vis=e=>!!e&&e.getClientRects().length>0;
const f=q('#hzr .hzr-focus')||(document.activeElement&&document.activeElement!==document.body&&vis(document.activeElement)?document.activeElement:null);
const fid=f?(f.dataset.hzr||(f.dataset.cp?f.dataset.cp+':'+(f.dataset.v||''):'')||f.id||(f.innerText||'').trim().slice(0,30)):'';
const root=f&&(f.closest('#hzr')||f.closest('#view')||f.closest('#dlg'));
const list=!!(f&&root&&[...root.querySelectorAll('button:not([disabled])')].filter(vis).length>=2);
const t=(vis(v)&&!v.hidden?(v.innerText||''):'')+'|'+(vis(d)?(d.innerText||''):'');let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;
const a=(st.vida&&st.vida.activity)||{};
const typing=[...document.querySelectorAll('input,textarea,[contenteditable=""],[contenteditable="true"]')].filter(e=>vis(e)&&!e.readOnly&&!/^(file|checkbox|radio|range|hidden|button)$/.test(e.type||'')).length;
return {g:[mode,dlgOpen?1:0,P.x,P.y,P.dir,st.cash,st.xp,st.vida?st.vida.step:'',a.kind||'',a.turn||0,a.index||0,h,vis(q('#hzr'))?1:0].join('|'),f:fid,list,kb:vis(q('#hzr-keyboard')),typing}})()`;
/* box: the page in #view. A campaign page of cv03c ends at its hint bar, which stands beside #view, so the two are
   measured as one. */
const STATE = `(()=>{const vis=e=>!!e&&e.getClientRects().length>0,h=document.getElementById('hzr'),v=document.getElementById('view');
return {mode,dlg:!!dlgOpen,hzr:vis(h),camp:!!document.getElementById('cpRoot')&&vis(document.getElementById('cpRoot')),moving:!!stepping||!!autoWalk,step:st.vida?st.vida.step:-1,act:st.vida&&st.vida.activity?st.vida.activity.kind:'',box:(()=>{const b=v.getBoundingClientRect(),k=document.getElementById('hzcv03cBar'),kb=vis(k)?k.getBoundingClientRect():null,end=kb&&kb.top-b.bottom<3?Math.max(b.bottom,kb.bottom):b.bottom;return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(end-b.top)]})(),doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],text:vis(v)&&!v.hidden?(v.innerText||'').replace(/\\s+/g,' ').slice(0,90):''}})()`;

/* the first direction to press to bring the focus to a button, by the screen's own rule for the nearest button */
const PATH = id => `(()=>{const root=document.getElementById('hzr');if(!root)return null;const list=[...root.querySelectorAll('button:not([disabled]),[role=button][tabindex]')].filter(b=>b.getClientRects().length&&!b.hidden);
const to=list.find(b=>b.dataset.hzr===${JSON.stringify(id)});if(!to)return null;
const key=[...to.querySelectorAll('kbd,.key174b,[data-pad]')].map(e=>e.textContent.trim()).find(t=>/^(A|B|X|Y|LB|RB|LT|RT)$/.test(t))||'';
const from=root.querySelector('.hzr-focus');if(!from||!list.includes(from))return {key,on:false,dir:13};if(from===to)return {key,on:true};
const next=(f,dir)=>{const box=b=>{const q=b.getBoundingClientRect();return dir==='up'?[-q.bottom,-q.top,q.left,q.right]:dir==='down'?[q.top,q.bottom,q.left,q.right]:dir==='left'?[-q.right,-q.left,q.top,q.bottom]:[q.left,q.right,q.top,q.bottom]};
const a=box(f),mid=(a[2]+a[3])/2;let best=null,low=Infinity;for(const b of list){if(b===f)continue;const q=box(b);if(q[0]<a[1]-6)continue;const over=Math.min(a[3],q[3])-Math.max(a[2],q[2]),off=over>4?0:40-over*2.2,score=Math.max(0,q[0]-a[1])+off+Math.abs((q[2]+q[3])/2-mid)*.05;if(score<low){low=score;best=b}}
return best||list[(list.indexOf(f)+(dir==='up'||dir==='left'?-1:1)+list.length)%list.length]};
const D=[['up',12],['down',13],['left',14],['right',15]],seen=new Map([[from,null]]),q=[from];
while(q.length){const c=q.shift();for(const [d,b] of D){const n=next(c,d);if(!n||seen.has(n))continue;seen.set(n,[c,b]);if(n===to){let x=n,first=b;while(seen.get(x)){first=seen.get(x)[1];x=seen.get(x)[0]}return {key,on:false,dir:first}}q.push(n)}}
return {key,on:false,dir:13}})()`;

/* on a campaign page: the button that moves the day's step forward, and where the focus is */
const CAMP = `(()=>{const v=document.getElementById('view'),t0=HZcampana124.today(),all=[...v.querySelectorAll('[data-cp]')].filter(b=>b.getClientRects().length>0&&!b.disabled);
const want=[['pick'],['next'],['chk'],['rate','2'],['snext'],['got'],['answer'],['reveal'],['show'],['mem'],['done'],['open',t0?t0.next:''],['go']];
let t=null;for(const [k,val] of want){t=all.find(b=>b.dataset.cp===k&&(val===undefined||b.dataset.v===val));if(t)break}
if(!t)return null;const a=document.activeElement,c=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
return {on:a===t,to:c(t),from:a&&v.contains(a)?c(a):null,what:t.dataset.cp+(t.dataset.v?' '+t.dataset.v:''),sel:'#view [data-cp="'+t.dataset.cp+'"]'+(t.dataset.v!=null?'[data-v="'+t.dataset.v+'"]':'')}})()`;

function player(T) {
  const n = { highlight: 0, list: 0, direct: 0, none: 0, scripted: 0 }, seen = { kb: 0, typing: 0 }, notes = [], camp = {};
  const sig = () => T.J(SIG), state = () => T.J(STATE);
  const count = (a, b, btn) => {
    if (b.kb) seen.kb++; if (b.typing) seen.typing++;
    const kind = a.g !== b.g ? (btn === 0 && a.list ? 'list' : 'direct') : a.f !== b.f ? 'highlight' : 'none';
    n[kind]++; return kind;
  };
  const press = async (btn, wait) => { const a = await sig(); await T.tap(btn); await T.sleep(wait || 300); return count(a, await sig(), btn) };
  const hold = async (btn, ms) => { const a = await sig(); await T.hold(btn); await T.sleep(ms); await T.release(btn); await T.sleep(250); return count(a, await sig(), btn) };
  const tilt = async (x, y, ms) => { const a = await sig(); await T.stick(x, y); await T.sleep(ms); await T.stick(0, 0); await T.sleep(250); return count(a, await sig(), -1) };
  const script = async (why, code) => { n.scripted++; notes.push(why); await T.ev('(()=>{try{' + code + '}catch(e){console.error("script",String(e))}})()'); await T.sleep(700) };
  const walked = async () => { for (let i = 0; i < 40; i++) { const s = await state(); if (!s.moving || s.dlg || s.mode !== 'world') return; await T.sleep(300) } };

  /* one button of an #hzr screen, the way a player would: its own pad button if it shows one, else the shortest way
     there with the direction buttons (worked out with the screen's own nearest-button rule) and then A */
  const use = async id => {
    let key = false;
    for (let i = 0; i < 26; i++) {
      const s = await T.J(PATH(id));
      if (!s) return false;
      if (s.key && s.key !== 'A' && !key) { key = true; if (await press(BTN[s.key]) !== 'none') return true; continue }
      if (s.on) { await press(0, 350); return true }
      await press(s.dir, 150);
    }
    await script('button ' + id + ' was clicked by the script', `document.querySelector('#hzr [data-hzr="${id}"]').click()`);
    return true;
  };

  /* one press on a campaign page: A when the focus is on the button that moves the step forward, else towards it */
  const campStep = async () => {
    for (let i = 0; i < 5; i++) {
      const s = await T.J(CAMP);
      if (!s) return (await press(0, 380)) !== 'none';
      if (s.on) { await press(0, 450); return true }
      if (!s.from) break;
      const dx = s.to[0] - s.from[0], dy = s.to[1] - s.from[1];
      await press(Math.abs(dy) > 20 ? (dy > 0 ? 13 : 12) : (dx > 0 ? 15 : 14), 170);
    }
    const s = await T.J(CAMP);
    if (s && s.on) { await press(0, 450); return true }
    if (s) await script('campaign button "' + s.what + '" was clicked by the script', 'document.querySelector(' + JSON.stringify(s.sel) + ').click()');
    return !!s;
  };

  /* keeps going until done(): A on talk lines and on the focused button of a screen, X then A on the open map */
  const advance = async (done, budget, o) => {
    o = o || {}; let x = o.x == null ? 2 : o.x, idle = 0; const trail = [];
    const stop = why => { notes.push((o.name || 'a step') + ' stopped (' + why + ') after: ' + trail.slice(-4).join(' > ')); return false };
    while (budget-- > 0) {
      const s = await state();
      trail.push(s.dlg ? 'talk line' : s.mode + (s.hzr ? ' hzr' : '') + (s.text ? ' "' + s.text.slice(0, 34) + '"' : ''));
      if (s.camp) camp[s.text.slice(0, 28)] = { box: s.box, doc: s.doc };
      if (await done(s)) return true;
      if (s.dlg) { await press(0); continue }
      if (s.camp && o.camp === 'leave') { if ((await press(1)) === 'none') await script('the campaign page was closed by the script', 'toWorld()'); continue }
      if (s.camp && o.camp === 'play') { if (!(await campStep())) return stop('no button to press on a campaign page'); continue }
      if (s.mode === 'world' && !s.hzr) {
        if (s.moving) { await walked(); continue }
        if (o.wait) { await T.sleep(350); continue }
        if (x-- <= 0) return stop('nothing left to try on the map');
        await press(2, 500); await walked(); await T.sleep(300);
        if (!(await state()).dlg && (await state()).mode === 'world') await press(0, 500);
        continue;
      }
      const k = await press(0, 380);
      idle = k === 'none' ? idle + 1 : 0;
      if (idle) await T.sleep(350);
      if (idle === 3 || idle === 6) await press(13, 160);
      if (idle >= 9) return stop('A did nothing nine times');
    }
    return !!(await done(await state())) || stop('out of presses');
  };

  const play = async file => {
    const out = {};
    await T.load(file, {});
    /* the opening can walk the hero into the first campaign page; that page is left alone here and played at the end */
    let calm = 0;
    out.intro = await advance(s => (s.mode === 'world' && !s.dlg && !s.hzr && !s.moving ? ++calm : (calm = 0)) >= 3, 70, { wait: true, camp: 'leave', name: 'the opening' });
    if (!out.intro) { n.scripted++; out.intro = await T.toMap() }

    /* Emily's first scene */
    out.emily = await advance(s => s.step >= 1, 34, { x: 3, camp: 'leave', name: 'Emily' });
    if (!out.emily) {
      await script('Emily\'s scene was opened by the script', 'toWorld();HZVida.talkInside("boone")');
      out.emily = await advance(s => s.step >= 1, 12, { x: 0, camp: 'leave' });
    }
    await advance(s => s.mode === 'world' && !s.dlg && !s.hzr, 8, { x: 0, camp: 'leave' });

    /* the café shift: three orders */
    let inCafe = await advance(s => s.act === 'cafe' && s.hzr, 14, { x: 2, camp: 'leave', name: 'the way to the cafe' });
    if (!inCafe) { await script('the café was opened by the script', 'toWorld();HZVida.talkInside("marsh")'); inCafe = (await state()).act === 'cafe' }
    for (let k = 0; inCafe && k < 4; k++) {
      const o = await T.J('(()=>{const a=st.vida.activity;if(!a||a.kind!=="cafe")return null;const o=HZVida.debug.ORDERS.find(x=>x.id===a.orders[a.index]);return o?o.items:null})()');
      if (!o) break;
      for (const it of o) await use('item-' + it);
      await use('serve'); await T.sleep(250); await use('next'); await T.sleep(300);
    }
    out.cafe = await advance(s => s.step >= 2, 8, { x: 0, camp: 'leave' });
    await advance(s => s.mode === 'world' && !s.dlg && !s.hzr, 8, { x: 0, camp: 'leave' });

    /* a walk: the four pad directions, then the stick */
    await T.ready();
    out.walk = 0;
    const where = () => T.J('P.x+","+P.y');
    for (const go of [() => hold(12, 650), () => hold(15, 650), () => hold(13, 650), () => hold(14, 650), () => tilt(1, 0, 650), () => tilt(0, 1, 650), () => tilt(-1, 0, 650), () => tilt(0, -1, 650)]) {
      const p = await where(); await go(); if ((await where()) !== p) out.walk++;
      await T.ready();
    }

    /* a fight, read turn by turn */
    await script('the fight was started by the script', 'toWorld();HZVida.debug.startFight()');
    const OK = { charge: 'dodge', guard: 'focus', open: 'strike' };
    for (let t = 0; t < 40; t++) {
      const b = await T.J('(()=>{const b=st.vida.activity;if(!b||b.kind!=="fight")return null;return {done:b.finished||"",turn:b.turn,tell:b.cvF===b.turn?"charge":HZVida.debug.intent(b),last:!!b.last}})()');
      if (!b) break;
      if (b.done) { out.fight = b.done; break }
      if (b.last) { await T.sleep(250); if (await T.J('!!document.querySelector(\'#hzr [data-hzr="next"]:not([disabled])\')')) await use('next'); else await T.sleep(500); continue }
      await use(OK[b.tell]); await T.sleep(200);
    }
    if (!out.fight) out.fight = await T.J('(st.vida.activity&&st.vida.activity.finished)||""');
    await advance(s => s.mode === 'world' && !s.dlg && !s.hzr, 8, { x: 0, camp: 'leave' });
    if (!(await T.world())) await script('the fight result was closed by the script', 'toWorld()');

    /* the shop and daily care; the animal is bought by the script so the session does not depend on prices */
    out.pet = await T.J('(()=>{st.cash=Math.max(st.cash,500);const q=HZShopCore.perform(st,"buy","dog",HZShopCore.state(st).revision,()=>{save();return true});return !!q.ok})()');
    await script('the shop was opened by the script', 'toWorld();HZCasa.openShop()');
    await use('tab-pets'); await T.sleep(400); await use('care'); await T.sleep(500);
    for (let k = 0; k < 9; k++) {
      const q = await T.J('(()=>{const q=HZShopCore.careQuestion(st);return q?{i:q.options.find(o=>o.es===q.correct).id}:null})()');
      if (!q) break;
      await use('answer-' + q.i); await T.sleep(450);
    }
    out.care = await T.J('(()=>{const c=HZShopCore.state(st).care;return c?c.index:-1})()');
    for (let i = 0; i < 5 && !(await T.world()); i++) await press(1, 400);
    if (!(await T.world())) await script('the shop was closed by the script', 'toWorld()');

    /* the campaign day: its first step, taking the button the page puts the focus on */
    const day0 = await T.J('(()=>{const t=HZcampana124.today();return t?{k:t.k,done:t.done,next:t.next}:null})()');
    if ((await press(6, 600)) === 'none' || !(await state()).camp) await script('the campaign page was opened by the script', 'toWorld();HZcampana124()');
    out.campaign = await advance(async () => { const t = await T.J('(()=>{const t=HZcampana124.today();return t?{k:t.k,done:t.done,next:t.next}:null})()'); return !!(t && day0 && (t.done || t.k > day0.k || t.next !== day0.next)) }, 60, { x: 3, camp: 'play', name: 'the campaign step' });
    out.day = [day0, await T.J('(()=>{const t=HZcampana124.today();return t?{k:t.k,done:t.done,next:t.next}:null})()')];
    for (let i = 0; i < 6 && !(await T.world()); i++) await press(1, 400);
    if (!(await T.world())) await script('the last screen was closed by the script', 'toWorld()');

    out.errors = T.C.exc.slice();
    out.save = await T.saved();
    out.n = Object.assign({}, n); out.seen = Object.assign({}, seen); out.notes = notes.slice(); out.camp = camp;
    const all = n.highlight + n.list + n.direct;
    out.share = all ? (n.highlight + n.list) / all : 0;
    return out;
  };
  return { play, press, state };
}

const BAR = `(()=>{const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)]};
const hud=document.querySelector('#world .hud'),bar=document.getElementById('hzcvBar'),c=document.getElementById('cv'),o={hud:r(hud),canvas:r(c),stage:r(document.getElementById('stage')),doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],slots:[]};
if(bar&&!bar.hidden){o.box=r(bar);for(const s of bar.children){if(!s.getClientRects().length)continue;const cs=getComputedStyle(s);o.slots.push({slot:s.dataset.slot,box:r(s),cut:s.scrollWidth>s.clientWidth+1||s.scrollHeight>s.clientHeight+1,dots:cs.textOverflow,font:parseFloat(cs.fontSize),lines:Math.round(s.getBoundingClientRect().height/(parseFloat(cs.lineHeight)||19.5))})}}
return o})()`;
const CLUE = 'Tío Jairo: «Está entre la iglesia de San Pedro y la tienda de la esquina, bien cerquita del parque.» <small>between the church and the corner shop</small>';
const PROMPT = '<kbd>LT</kbd>Frases de hoy';

function line(name, r) {
  const n = r.n, all = n.highlight + n.list + n.direct;
  return name + ': ' + all + ' presses changed the game; ' + n.highlight + ' moved a highlight, ' + n.list + ' were A on a list item, ' + n.direct + ' were direct. Share on lists: ' + (r.share * 100).toFixed(1) + '%. Presses with no effect: ' + n.none + '. Steps done by the script: ' + n.scripted + '.';
}

(async () => {
  if (!given) {
    try { const b = require('./chain.js').build({ ids: only || undefined, out: PAGE, quiet: true }); console.log('built ' + b.ids.join(' ')) }
    catch (e) { console.log('FAIL build ' + e.message); process.exit(1) }
  }
  const T = await TT.start('all', port, { page: PAGE });
  try {
    const marks = require('./gates.js').marks(require('./gates.js').fold(fs.readFileSync(PAGE, 'utf8')).lean);
    T.note('page: ' + PAGE + ' [' + marks.join(' ') + ']');
    T.chk('the page carries cv00', marks.includes('cv00'), marks);

    const before = await player(T).play(TT.BASE);
    T.note(line('previous release', before));
    for (const s of before.notes) T.note('  previous release: ' + s);
    T.chk('the session plays through on the previous release', before.intro && before.emily && before.cafe && before.fight === 'victory' && before.care === 3 && !before.errors.length, Object.assign({}, before, { save: undefined }));

    const after = await player(T).play(PAGE);
    T.note(line('this page', after));
    for (const s of after.notes) T.note('  this page: ' + s);
    T.chk('the opening reaches the map', after.intro === true, after.intro);
    T.chk('Emily\'s scene is played', after.emily === true, after.notes);
    T.chk('the café shift is played to the end', after.cafe === true, after.notes);
    T.chk('the fight is read and won', after.fight === 'victory', after.fight);
    T.chk('daily care is done: three answers', after.pet && after.care === 3, [after.pet, after.care]);
    T.chk('a step of the campaign day is done', after.campaign === true, { day: after.day, pages: Object.keys(after.camp), notes: after.notes });
    T.chk('no page errors in the session', !after.errors.length, after.errors);
    T.chk('the on-screen keyboard never appears and no typing box is ever visible', after.seen.kb === 0 && after.seen.typing === 0, after.seen);
    T.note('share of presses spent on lists: ' + (before.share * 100).toFixed(1) + '% before, ' + (after.share * 100).toFixed(1) + '% after');

    /* every #hzr screen, and with cv03c the campaign pages the session passed through */
    const has = await T.J('({a:HZcv.has("cv03a"),c:HZcv.has("cv03c")})');
    for (const [name, , hzr] of TT.SCREENS) {
      if (!hzr) continue;
      await T.open(name);
      const s = await T.screen(), may = !has.a && (name === 'Bitacora' || name === 'shop');
      T.chk(name + ' fills the screen with its hint bar on the bottom edge' + (may ? ' (its middle row scrolls until cv03a)' : ' and nothing scrolls'), same(s.hzr, [0, 0, 1280, 800]) && s.foot === 800 && same(s.doc, [1280, 800]) && (may ? s.scrollers.length <= 1 : !s.scrollers.length), s);
    }
    const pages = Object.keys(after.camp), small = pages.filter(k => !same(after.camp[k].box, [0, 0, 1280, 800]) || !same(after.camp[k].doc, [1280, 800]));
    if (has.c) T.chk('the ' + pages.length + ' campaign pages of the session fill the screen', pages.length > 0 && !small.length, small.map(k => k + ' ' + after.camp[k].box));
    else T.note('campaign pages seen: ' + pages.length + ' (measured once cv03c is in the page)');

    /* the map bar with its longest content, at the three text sizes */
    await T.ready();
    await T.J(`(HZcv.bar("goal")||HZcv.bar("goal","<b>Ve donde Emily</b> <small>Go to Emily</small>"),HZcv.bar("clue",${JSON.stringify(CLUE)}),HZcv.bar("prompt",${JSON.stringify(PROMPT)}),1)`);
    for (const ts of [0, 1, 2]) {
      await T.ev(`st.textSize=${ts};document.body.classList.toggle("ts1",${ts}===1);document.body.classList.toggle("ts2",${ts}===2);updHud();1`); await T.sleep(700);
      const b = await T.J(BAR), names = b.slots.map(s => s.slot);
      const tidy = b.slots.every((s, i) => !s.cut && s.dots !== 'ellipsis' && s.font >= 15 && s.box[0] >= b.box[0] - 1 && s.box[2] <= b.box[2] + 1 && s.box[3] <= b.hud[3] + 1 && (!i || s.box[0] >= b.slots[i - 1].box[2]));
      T.chk('text size ' + ts + ': the bar shows the goal, the longest clue and the Frases prompt, nothing cut', names.includes('goal') && names.includes('clue') && names.includes('prompt') && same(names, ['goal', 'clue', 'prompt', 'extra'].filter(x => names.includes(x))) && tidy && b.slots.find(s => s.slot === 'clue').lines <= 2, b);
      T.chk('text size ' + ts + ': the map fits under it and the page does not scroll', b.hud[3] <= b.stage[1] && b.canvas[3] <= 800 && same(b.doc, [1280, 800]), b);
      const p0 = await T.J('({x:P.x,y:P.y})'); let moved = false;
      for (const k of [12, 15, 13, 14]) { await T.hold(k); await T.sleep(650); await T.release(k); await T.sleep(300); await T.ready(); const p = await T.J('({x:P.x,y:P.y})'); if (p.x !== p0.x || p.y !== p0.y) { moved = true; break } }
      T.chk('text size ' + ts + ': the hero still walks', moved, p0);
    }
    await T.ev('st.textSize=0;document.body.classList.remove("ts1","ts2");HZcv.bar("clue","");HZcv.bar("prompt","");updHud();1');
    T.chk('no page errors after the bar check', !T.C.exc.length, T.C.exc);
    const mine = await T.saved();

    /* the save made on the previous release */
    await T.load(PAGE, { [TT.KEY]: before.save }); const okMap = await T.toMap();
    const a = JSON.parse(before.save), b = await T.J('st');
    const lost = Object.keys(a).filter(k => !(k in b));
    T.chk('the save made on the previous release opens: same story step, money and level points, no key lost', okMap && !lost.length && b.vida.step === a.vida.step && b.cash === a.cash && b.xp === a.xp && !T.C.exc.length, { lost, step: [a.vida.step, b.vida.step], cash: [a.cash, b.cash], exc: T.C.exc });

    /* back to the save made here, so the closing check sends that one to the previous release */
    await T.load(PAGE, { [TT.KEY]: mine }); await T.toMap();
  } catch (e) { T.fail(e) }
  await T.finish();
})();