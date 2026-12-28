/* arteLevel_test: unit checks of tools/arte/arteLevel.js, then the built page in headless Edge, played by clicking the page's own buttons.
   Usage: node tools/arte/arteLevel_test.js [page.html] [port] [base.html]   (port 9412; without base.html the old-save comparison is skipped). SHOTS=<dir> writes screenshots.
   The clock is moved inside the page only (window.__sh); every reload brings the real one back. */
const fs = require('fs'), path = require('path'), fx = require('./arteLevel.js');
let nOk = 0, nBad = 0;
const check = (n, p, info) => { p ? nOk++ : nBad++; console.log((p ? '  ok   ' : '  FAIL ') + n + (info !== undefined ? ' ' + JSON.stringify(info).slice(0, 900) : '')) };
const done = () => { console.log(`\narteLevel_test: ${nOk} ok, ${nBad} fail`); process.exit(nBad ? 1 : 0) };
const HELP = `(()=>{const RD=Date;window.__off=0;Date=class extends RD{constructor(...a){a.length?super(...a):super(RD.now()+window.__off)}static now(){return RD.now()+window.__off}};window.__sh=m=>{window.__off+=m*6e4};
  /* every record that reaches the coach, as the outermost caller sent it */
  window.__R=[];const a0=HZbr90.ans;HZbr90.ans=function(id,L,ok,kind,n){__R.push([id,L,ok?1:0,kind,n]);return a0.apply(this,arguments)};
  window.xW=ms=>new Promise(r=>setTimeout(r,ms));window.xK=k=>{const b=document.querySelector('#hzr [data-hzr="'+k+'"]:not([disabled])');if(!b)throw new Error('no button '+k+' in '+[...document.querySelectorAll('#hzr [data-hzr]')].map(b=>b.dataset.hzr));b.click()};
  window.xT=()=>{const r=__R.slice();__R.length=0;return r};
  window.SNAP=()=>{HZescalera._t.dirty();const v=HZnivel(),M=HZbr90.state();return {nivel:v.label,sub:v.sub,n:M.n,th:M.th,log:M.log.length,items:Object.keys(st.rb169f.it).length,marks:v.marks.reduce((a,b)=>a+b,0),top:Math.max(...v.marks.filter((_,i)=>i%10!==9)),cp:[9,19,29,39].map(i=>v.marks[i]).join('')}};
  window.xD=HZVida.debug;window.xB=HZBarrioRebuild.debug;window.VS=()=>xD.S();
  window.enOff=()=>{VS().config.adaptive=false};
  window.wld=async()=>{document.querySelectorAll('.overlay').forEach(o=>o.remove());if(mode!=='world')toWorld();dq.length=0;dlgOpen=false;document.getElementById('dlg').hidden=true;document.getElementById('dlg')._cb=null;await xW(60)};
  /* the older game may open its own greeting first: ask again until the screen is there */
  window.go=async(fn,sel)=>{for(let i=0;i<12;i++){await wld();fn();for(let k=0;k<6;k++){await xW(80);if(document.querySelector(sel))return true}}throw new Error('no '+sel+' in '+document.getElementById('view').innerText.slice(0,200))};
  return true})()`;
(async () => {
  /* ---- unit ---- */
  const thr = f => { try { f(); return '' } catch (e) { return e.message } };
  const stub = '<head></head><script id="hzr-runtime">' + fx.EDITS.map(e => e[0]).join('\n') + '<script id="arte-runtime">';
  check('U1 every anchor once, refuses a second run and a doubled anchor', fx.patch(stub).includes(fx.MARK) && /already/.test(thr(() => fx.patch(fx.patch(stub)))) && /more than once/.test(thr(() => fx.patch(stub.replace('<script id="arte', fx.EDITS[1][0] + '<script id="arte')))));
  const lv = Object.values(fx.LEVELS).flatMap(t => Object.values(t)).map(v => Array.isArray(v) ? v[0] : v);
  check('U2 levels are whole numbers 1-5; no chance, no network in the runtime', lv.every(v => Number.isInteger(v) && v >= 1 && v <= 5) && !/Math\.random|fetch\s*\(/.test(fx.runtime()), lv.length);
  const file = process.argv[2]; if (!file) return done();
  const { launch, sleep } = require('../cdp150.js'), C = await launch(+process.argv[3] || 9412);
  const J = async js => { const r = await C.ev(`(async()=>{try{return JSON.stringify(await (async()=>{${js}})())}catch(e){return JSON.stringify({ERR:String(e&&e.stack||e)})}})()`, 120000); try { return JSON.parse(r) } catch (e) { return { ERR: String(r) } } };
  const shot = async n => { if (!process.env.SHOTS) return; const r = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(process.env.SHOTS, 'arteLevel_' + n + '.png'), Buffer.from(r.result.data, 'base64')) };
  const load = async (f, seed, o) => { await C.load(f, seed, o); await sleep(2500) };
  try {
    await load(file, {}); await C.ev(HELP);
    /* ---- table against the page's own content ---- */
    const t = await J(`const L=HZlv186.levels,s=[];xB.chapters.forEach(c=>c.steps.forEach((n,i)=>s.push([c.id+':'+i,HZlv186.sceneId(n),n.options.filter(o=>o[2]>0).length])));
      const ids=[...s.map(x=>x[1]),...xB.duels.map(q=>HZlv186.id('bd',q.line)),...xD.ORDERS.map(o=>HZlv186.id('vc',o.line)),...Object.values(xD.INTENTS).map(i=>HZlv186.id('vf',i.es)),...CasaData.recipes.map(r=>HZlv186.id('vr',r.line))];
      return {miss:s.filter(x=>!L.scene[x[0]]).map(x=>x[0]),extra:Object.keys(L.scene).filter(k=>!s.some(x=>x[0]===k)),duel:[xB.duels.length,L.duel.length],orders:xD.ORDERS.filter(o=>!L.cafe[o.id]).length,rec:CasaData.recipes.filter(r=>!L.recipe[r.id]).length,ids:ids.length,uniq:new Set(ids).size,empty:ids.filter(i=>i.length<8).length,all:s.filter(x=>x[2]===3).length}`);
    check('T1 every line of the page has a level; ids are unique', !t.ERR && !t.miss.length && !t.extra.length && t.duel[0] === t.duel[1] && !t.orders && !t.rec && t.ids === t.uniq && !t.empty, t);

    /* ---- free picks ---- */
    const f = await J(`await wld();enOff();VS().step=0;const a=SNAP(),said=[];xT();
      const talk=id=>go(()=>HZVida.talkInside(id),'#hzr .vida-choices');
      await talk('boone');said.push(document.querySelector('.vida-line').textContent);xK('choice1');await xW(60);xK('world');await xW(60);
      VS().step=2;await talk('vet');xK('choice0');await xW(60);xK('world');
      VS().step=5;await talk('rivera');xK('choice0');await xW(60);xK('world');
      VS().step=6;VS().clues=['okafor','rivera','bell'];await talk('ruiz');xK('choice0');await xW(60);xK('world');
      VS().step=8;await talk('boone');xK('choice1');await xW(60);xK('world');
      HZCasa.debug.openChat('boone');await xW(80);xK('choice1');await xW(40);xK('next');await xW(40);xK('next');await xW(40);xK('done');
      HZCasa.debug.openFishing();await xW(80);xK('calm');await xW(40);xK('back');
      return {a,b:SNAP(),r:xT(),said}`);
    check('F1 five free story picks, a chat and fishing: nothing sent, state unchanged', !f.ERR && !f.r.length && JSON.stringify(f.a) === JSON.stringify(f.b), f);

    /* ---- café ---- */
    const c = await J(`await wld();const o={};VS().step=9;VS().side={id:'cafe',found:[]};VS().activity=null;xD.startCafe(true);await xW(120);const b=()=>VS().activity,ord=()=>xD.ORDERS.find(x=>x.id===b().orders[b().index]);
      o.before=SNAP();ord().items.forEach(k=>xK('item-'+k));const s1=document.querySelector('#hzr [data-hzr="serve"]');s1.click();s1.click();s1.click();HZVida.resume();await xW(60);HZVida.resume();await xW(60);o.right=xT();
      xK('next');xK('item-pan');xK('item-pan');xK('item-pan');xK('serve');o.wrong=xT();o.ord=ord().id;
      xK('next');xK('english');xK('english');o.hidden=!document.querySelector('#hzr .vida-ticket .vida-en');ord().items.forEach(k=>xK('item-'+k));xK('serve');o.shown=xT();
      xK('next');xK('hint');xK('hint');ord().items.forEach(k=>xK('item-'+k));xK('serve');o.hint=xT();o.after=SNAP();o.back=[HZbr90.state().it];o.back=o.back.map(x=>Object.keys(x).filter(k=>/^vc:/.test(k)).length)[0];return o`);
    check('C1 café: right tray, clicked three times and resumed twice = one right, first meeting', !c.ERR && c.right.length === 1 && c.right[0][2] === 1 && c.right[0][3] === 'recent' && /^vc:/.test(c.right[0][0]), c.right || c);
    check('C2 café: a wrong tray is a wrong answer', !c.ERR && c.wrong.length === 1 && c.wrong[0][2] === 0, c.wrong);
    check('C3 café: English opened and closed again, or the hint, = help', !c.ERR && c.hidden && c.shown.length === 1 && c.shown[0][3] === 'help' && c.hint.length === 1 && c.hint[0][3] === 'help', [c.shown, c.hint]);
    check('C4 the coach and the ladder now hold the four lines', !c.ERR && c.back === 4 && c.after.items === c.before.items + 4 && c.after.n > c.before.n, [c.before, c.after]);
    await shot('cafe');
    const c2 = await J(`const o={},go=()=>{VS().side={id:'cafe',found:[]};VS().activity={kind:'cafe',side:true,orders:['unsweet','milky'],index:0,tray:[],tips:0,correct:0,last:null};return window.go(()=>xD.startCafe(true),'#hzr .vida-items')};
      const serve=ok=>{if(ok)xD.ORDERS[0].items.forEach(k=>xK('item-'+k));else xK('item-leche');xK('serve')};
      await go();xT();__sh(30);const id=HZlv186.id('vc',xD.ORDERS[0].line);const i0=st.rb169f.it[id]?1:0;
      serve(false);o.miss=xT();await go();serve(false);o.again=xT();await go();serve(true);o.retry=xT();await go();serve(true);o.more=xT();
      __sh(30);await go();serve(true);o.later=xT();o.rec=st.rb169f.it[id];return o`);
    check('C5 same line inside 20 minutes: second miss dropped, one right retry as help, then nothing; 30 minutes later it is cold again', !c2.ERR && c2.miss.length === 1 && c2.miss[0][2] === 0 && !c2.again.length && c2.retry.length === 1 && c2.retry[0][3] === 'help' && !c2.more.length && c2.later.length === 1 && c2.later[0][3] === 'cold', c2);

    /* ---- market ---- */
    const m = await J(`const o={},go=()=>{VS().side={id:'market',found:[]};VS().activity=null;return window.go(()=>xD.startMarket(true),'#hzr .vida-items')};const buy=l=>l.forEach(k=>xK('buy-'+k));
      await go();xT();xK('polite');o.haggle=xT();buy(['pan','pan','agua','agua','mango']);const p=document.querySelector('#hzr [data-hzr="pay"]');p.click();p.click();o.clean=xT();
      __sh(30);await go();xK('polite');buy(['flores']);xK('remove-flores');buy(['pan','pan','agua','agua','mango']);xK('pay');o.slip=xT();
      __sh(30);await go();xK('polite');buy(['flores','arepa']);xK('remove-flores');xK('remove-arepa');buy(['pan','pan','agua','agua','mango']);xK('pay');o.guess=xT();return o`);
    check('M1 market: haggling sends nothing; a clean basket is one right, first meeting', !m.ERR && !m.haggle.length && m.clean.length === 1 && m.clean[0][2] === 1 && m.clean[0][3] === 'recent', m);
    check('M2 market: one slip = help; trying things until Pagar opens = wrong', !m.ERR && m.slip.length === 1 && m.slip[0][3] === 'help' && m.slip[0][2] === 1 && m.guess.length === 1 && m.guess[0][2] === 0, m.ERR ? m : [m.slip, m.guess]);

    /* ---- recipes ---- */
    const r = await J(`const o={},I=HZCasa.debug.S().inv;HZCasa.debug.S().help=false;await wld();Object.assign(I,{corn:9,cheese:9,water:9,lime:9,egg:9,fish:9});xT();
      const open=async id=>{await window.go(()=>HZCasa.debug.cooking(),'#hzr [data-hzr="arepa"]');xK(id)},pick=l=>l.forEach(k=>xK(k));
      await open('arepa');pick(['corn','lime','water']);xK('cook');o.bad=xT();xK('lime');xK('cheese');xK('cook');o.fix=xT();
      await open('huevo');xK('english');xK('english');pick(['corn','egg','water']);xK('cook');o.shown=xT();
      await open('pescado');pick(['fish','lime','water']);xK('cook');o.good=xT();
      __sh(30);Object.assign(I,{corn:0,egg:0,cheese:0});await open('pescado');pick(['fish','lime','water']);xK('cook');o.forced=xT();return o`);
    check('R1 recipes: wrong mix, corrected mix as help, English seen = help, clean = right, only three things in stock = nothing', !r.ERR && r.bad.length === 1 && r.bad[0][2] === 0 && r.fix.length === 1 && r.fix[0][3] === 'help' && r.shown[0][3] === 'help' && r.good[0][3] === 'recent' && r.good[0][2] === 1 && !r.forced.length, r);

    /* ---- fight ---- */
    const g = await J(`const o={own:'fights' in VS()},go=(w)=>{const turn={charge:0,guard:1,open:2}[w];VS().side={id:'trial',found:[]};VS().activity={kind:'fight',side:true,foe:2,hp:34,hero:24,energy:1,morale:0,turn,planned:turn,intent:w,last:null,finished:null};return window.go(()=>xD.startFight(true),'#hzr .vida-combat-actions')};await wld();xT();
      await go('charge');o.i0=xD.intent(VS().activity);xK('dodge');o.dodge=xT();await go('guard');o.i1=xD.intent(VS().activity);xK('strike');o.strike=xT();
      await go('open');xK('hint');xK('strike');o.hint=xT();await go('charge');xK('guard');o.same=xT();__sh(30);await go('guard');xK('parley');o.parley=xT();return o`);
    check('G1 fight: dodging the charge = right, striking the shield = wrong, hint = help, the same line again minutes later = nothing', !g.ERR && g.i0 === 'charge' && g.i1 === 'guard' && g.dodge.length === 1 && g.dodge[0][2] === 1 && g.dodge[0][4] === 2 && g.strike.length === 1 && g.strike[0][2] === 0 && g.hint.length === 1 && g.hint[0][3] === 'help' && !g.same.length, g);
    check('G2 talking behind the shield: a miss when the fight itself says so, otherwise nothing', !g.ERR && (g.own ? g.parley.length === 1 && g.parley[0][2] === 0 : !g.parley.length), [g.own, g.parley]);

    /* ---- Barrio ---- */
    const b = await J(`const o={},Z=()=>st.barrioRebuild;VS().enabled=false;await wld();HZBarrioRebuild.state();Z().enabled=true;Z().assist='context';xT();
      const at=async(ch,step)=>{Z().ch=ch;Z().step=step;Z().pending=false;await go(()=>talkTo(NPCS.find(n=>n.id===xB.chapters[ch].steps[step].npc)),'#hzr .hzr-scene .hzr-option')};
      const pick=(ch,step,v)=>{const N=xB.chapters[ch].steps[step],bt=[...document.querySelectorAll('#hzr .hzr-options .hzr-option')].find(e=>N.options.find(x=>x[2]===v&&e.children[1].textContent.startsWith(x[0])));bt.click();bt.click()};
      await at(0,0);pick(0,0,1);o.ok=xT();
      await at(0,1);pick(0,1,2);o.alt=xT();
      await at(0,2);pick(0,2,0);o.no=xT();xK('retry');await xW(30);pick(0,2,1);o.retry=xT();
      await at(1,0);xK('english');xK('back');await at(1,0);pick(1,0,1);o.reopened=xT();
      __sh(45);const k='arrival:0';Z().memory={};Z().memory[k]={box:1,due:1,tries:1,right:1};await go(()=>{HZBarrioRebuild.open();xK('recall')},'#hzr .hzr-review .hzr-option');
      const N=xB.chapters[0].steps[0],e=[...document.querySelectorAll('#hzr .hzr-options .hzr-option')].find(e=>e.textContent===N.options.find(x=>x[2]===1)[0]);e.click();o.recall=xT();return o`);
    check('B1 scene: the reply asked for = right, first meeting (two options when a third is accepted too)', !b.ERR && b.ok.length === 1 && b.ok[0][2] === 1 && b.ok[0][3] === 'recent' && b.ok[0][4] === 2, b.ok || b);
    check('B2 scene: an accepted reply that is not the one asked for = right, only as help; a wrong one = wrong; its retry = help', !b.ERR && b.alt[0][2] === 1 && b.alt[0][3] === 'help' && b.no.length === 1 && b.no[0][2] === 0 && b.retry.length === 1 && b.retry[0][3] === 'help', b.ERR ? b : [b.alt, b.no, b.retry]);
    check('B3 scene: English seen, left, opened again = help', !b.ERR && b.reopened.length === 1 && b.reopened[0][3] === 'help', b.reopened);
    check('B4 recall later uses the id of the scene, cold', !b.ERR && b.recall.length === 1 && b.recall[0][0] === b.ok[0][0] && b.recall[0][3] === 'cold' && b.recall[0][2] === 1, b.recall);
    const d = await J(`const o={},Z=()=>st.barrioRebuild;Z().ch=1;Z().step=2;Z().pending=true;await go(()=>talkTo(NPCS.find(n=>n.id==='okafor')),'#hzr .hzr-moves');xT();
      const q=()=>xB.duels.find(q=>q.line===document.querySelector('#hzr .hzr-line').textContent),ans=ok=>{const c=q().opts[0],e=[...document.querySelectorAll('#hzr .hzr-options .hzr-option')].find(e=>(e.textContent.trim()===c)===ok);e.click();e.click()};
      xK('move-guard');ans(true);o.ok=xT();xK('next');xK('move-guard');ans(false);o.no=xT();xK('next');xK('move-guard');xK('english');xK('english');ans(true);o.help=xT();return o`);
    check('B5 duel: right, wrong, English opened and closed = help', !d.ERR && d.ok.length === 1 && d.ok[0][3] === 'recent' && d.ok[0][2] === 1 && d.no.length === 1 && d.no[0][2] === 0 && d.help.length === 1 && d.help[0][3] === 'help', d);
    await shot('duel');

    /* English added by the older gloss pass */
    const gl=await J(`const o={g:[],n:0};const Z=st.barrioRebuild,sel='#hzr :is(.hzr-line,.hzr-options) .hz-gl';Z.pending=false;
      for(let c=0;c<xB.chapters.length;c++)for(let i=0;i<3;i++){Z.ch=c;Z.step=i;await go(()=>talkTo(NPCS.find(n=>n.id===xB.chapters[c].steps[i].npc)),'#hzr .hzr-scene .hzr-option');await xW(500);o.n++;const e=[...document.querySelectorAll(sel)].map(e=>e.parentElement.textContent);if(e.length)o.g.push([c+':'+i,e])}
      Z.ch=0;Z.step=0;await go(()=>talkTo(NPCS.find(n=>n.id==='boone')),'#hzr .hzr-scene .hzr-option');__sh(60);document.querySelector('#hzr .hzr-line').insertAdjacentHTML('beforeend','<span class="hz-gl">English</span>');xT();HZlv186.put('vc:con glosa',1,true,false,3);o.put=xT();return o`);
    check('B6 no scene shows gloss English on its line or choices today; if one does, the answer is help',!gl.ERR&&gl.n===18&&gl.put.length===1&&gl.put[0][3]==='help',gl);

    /* ---- the gate survives a reload ---- */
    const sv = await J(`VS().enabled=true;const id=HZlv186.id('vc',xD.ORDERS[0].line);HZlv186.put('vc:prueba de recarga',1,false,false,3);HZlv186.see('vc:otra prueba');save();return {s:localStorage.getItem('horizonteSprint1'),snap:SNAP()}`);
    const cut = JSON.parse(sv.s); await load(file, { horizonteSprint1: sv.s }); await C.ev(HELP);
    const rl = await J(`xT();const a=SNAP();HZlv186.put('vc:prueba de recarga',1,true,false,3);const blocked=xT();HZlv186.put('vc:otra prueba',1,true,false,3);const k=xT();
      const v=HZnivel(),ui={hud:(document.getElementById('hLv')||{}).textContent,chip:(document.getElementById('p122chip')||{}).textContent};return {a,blocked,k,ui,label:v.label,full:v.full}`);
    /* the seed's clock ran ahead of the real one: a record from "the future" must not lock a line for good, only its 20 minutes */
    check('S1 after a reload: same Nivel, marks and coach count; records stamped by a clock hours ahead do not lock a line for good', !rl.ERR && rl.a.nivel === sv.snap.nivel && rl.a.marks === sv.snap.marks && rl.a.n === sv.snap.n && cut.lv186 && rl.blocked.length === 1, [sv.snap, rl]);
    const rl2 = await J(`HZlv186.put('vc:recarga dos',1,false,false,3);HZlv186.see('vc:ayuda dos');save();return localStorage.getItem('horizonteSprint1')`);
    await load(file, { horizonteSprint1: rl2 }); await C.ev(HELP);
    const rl3 = await J(`xT();HZlv186.put('vc:recarga dos',1,true,false,3);const x=xT();HZlv186.put('vc:ayuda dos',1,true,false,3);return {x,y:xT()}`);
    check('S2 reload in the same minutes: the line stays closed and English seen before the reload = help', !rl3.ERR && !rl3.x.length && rl3.y.length === 1 && rl3.y[0][3] === 'help', rl3);

    /* ---- spam ---- */
    await load(file, {}); await C.ev(HELP);
    const sp = await J(`await wld();const day=864e5,rs=()=>window.__off,L=HZlv186.levels,jobs=[];
      xD.ORDERS.forEach(o=>jobs.push(()=>HZlv186.cafe(o,true,false)));CasaData.recipes.forEach(r=>jobs.push(()=>HZlv186.recipe(r,r.needs,Object.keys(CasaData.items),false)));
      xB.duels.forEach((q,i)=>jobs.push(()=>HZlv186.duel(i,q,true,false)));xB.chapters.forEach(c=>c.steps.forEach((n,i)=>jobs.push(()=>HZlv186.scene(c.id+':'+i,n,n.options.find(o=>o[2]===1),false))));
      const o={start:SNAP()};xT();for(let k=0;k<20;k++)jobs.forEach(f=>f());const b1=xT();o.burst=b1.length;o.mix=b1.map(r=>[r[1],r[4]]);o.afterBurst=SNAP();
      /* one day: the whole list every 25 minutes for ten hours */
      const t=new Date();window.__off+=(new Date(t.getFullYear(),t.getMonth(),t.getDate()+1,8).getTime()-Date.now());for(let k=0;k<24;k++){jobs.forEach(f=>f());__sh(25)}o.day1n=xT().length;o.day1=SNAP();o.q1=HZrub172.misiones(1).map(c=>[c.id,c.ok,c.skill]);
      for(let d=0;d<8;d++){window.__off+=14*36e5;for(let k=0;k<4;k++){jobs.forEach(f=>f());__sh(150)}}o.weekn=xT().length;o.week=SNAP();o.q=[1,2,3].map(n=>HZrub172.misiones(n).map(c=>[c.id,c.ok,c.skill]));
      o.kinds=[...new Set(Object.keys(HZbr90.state().it).map(i=>i.slice(0,3)))];o.th=HZbr90.th();o.ready=HZbr90.ready();
      const v=HZnivel();HZhud169f();o.agree={label:v.label,hud:document.getElementById('hLv').textContent,chip:document.getElementById('p122chip').textContent,sub:v.sub,ok:v.crit.filter(c=>c.ok).length,ev:v.crit.every(c=>{const x=HZrub172._t.eval(c.id);return !!x.e.ok===c.ok})};return o`);
    check('P1 twenty rounds of 40 right answers in one go: each line once, first meetings only, no mission, no step above seen (checkpoint steps follow the ability of the coach, an older rule)', !sp.ERR && sp.burst === 40 && sp.afterBurst.nivel === 'Nivel 1' && sp.afterBurst.sub === 0 && sp.afterBurst.top <= 1, sp.ERR ? sp : [sp.burst, sp.start, sp.afterBurst]);
    check('P2 a whole day of it (960 more): still Nivel 1, no mission closed the same day', !sp.ERR && sp.day1.nivel === 'Nivel 1' && sp.day1.sub === 0, sp.ERR ? 0 : [sp.day1n, sp.day1, sp.q1]);
    check('P3 eight more days: Nivel still 1; only «Lo reconoces» missions can close, never the by-ear or answering ones', !sp.ERR && sp.week.nivel === 'Nivel 1' && sp.q.flat().every(c => !c[1] || c[2] === 'ent'), sp.ERR ? 0 : [sp.weekn, sp.week, sp.q, sp.th, sp.ready]);
    check('P4 the readouts agree with the rules: HUD, chip, missions met and their own evaluation', !sp.ERR && sp.agree.hud.includes(sp.agree.label) && sp.agree.chip.includes(sp.agree.label) && sp.agree.sub === sp.agree.ok && sp.agree.ev, sp.agree);
    /* the same number of right answers through the coach alone, on lesson items: the new sources may not climb faster */
    await load(file, {}); await C.ev(HELP);
    const cmp = await J(`const mix=${JSON.stringify(sp.mix||[])},id=ITEMS.slice(0,mix.length).map((i,k)=>['m:'+i.id,...mix[k]]);for(let k=0;k<24;k++){id.forEach(i=>HZbr90.ans(i[0],i[1],true,'cold',i[2]));__sh(25)}for(let d=0;d<8;d++){window.__off+=14*36e5;for(let k=0;k<4;k++){id.forEach(i=>HZbr90.ans(i[0],i[1],true,'cold',i[2]));__sh(150)}}return {th:HZbr90.th(),s:SNAP()}`);
    check('P5 the ability of the coach after that spam is no higher than the same number of old lesson answers of the same levels gives', !cmp.ERR && !sp.ERR && sp.th <= cmp.th + .05, { neu: sp.th, lesson: cmp.th, s: cmp.s });
    check('X1 no page errors', !C.exc.length, C.exc.slice(0, 3));

    /* ---- old saves ---- */
    const base = process.argv[4];
    if (base) {
      /* a used save written by the base page itself, with story progress in the new layers */
      await load(base, {}); const old = await C.ev(`(()=>{const ids=ITEMS.filter(i=>HZbr90.lvOf(i.id)<=2).slice(0,60);ids.forEach((i,k)=>{for(let z=0;z<3;z++)record(i.id,k%5!==0||z>0)});const s=HZVida.debug.S();s.step=9;s.enabled=true;
        HZVida.debug.ORDERS.forEach(o=>{s.mem[o.id]={heard:6,right:6,box:4,due:1}});HZBarrioRebuild.state();st.barrioRebuild.ch=6;HZBarrioRebuild.debug.chapters.forEach(c=>{st.barrioRebuild.done.push(c.id);c.steps.forEach((n,i)=>{st.barrioRebuild.memory[c.id+':'+i]={box:3,due:1,tries:4,right:4}})});save();return localStorage.getItem('horizonteSprint1')})()`);
      const rd = `JSON.stringify((()=>{HZescalera._t.dirty();const v=HZnivel(),M=HZbr90.state();return {l:v.label,sub:v.sub,marks:v.marks.join(''),n:M.n,th:M.th,it:Object.keys(M.it).length,cr:v.crit.map(c=>c.id+c.ok+c.txt),lad:Object.keys(st.rb169f.it).length,sp:Object.keys(st.rb169f.sp).length}})())`;
      await load(base, { horizonteSprint1: old }); const x = await C.ev(rd); await load(file, { horizonteSprint1: old }); const y = await C.ev(rd);
      check('O1 a used save with finished stories reads exactly the same before and after the change', x === y && JSON.parse(x).n > 20, [JSON.parse(x), JSON.parse(y)]);
      check('X2 no page errors with the old save', !C.exc.length, C.exc.slice(0, 3));
    }
  } catch (e) { check('live run', false, String(e && e.stack || e)) } finally { C.close() }
  setTimeout(done, 5500);
})();
