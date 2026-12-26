/* fx164f_test (s164 package F): unit checks of tools/fx164f.js + fx164f_rt.js and, with a page argument, live checks in headless
   Edge (fake Xbox pad, fresh save in a throwaway profile):
   E  economy: a clean wild fight pays about $30 (the result table matches), a quest pays a tenth and its toast says so, the level-up
      care package text matches the pesos it added, paid chance (scratch cards, lotteries, mystery crates) is gone from the shop,
      street surprises: at most 3 a session and 5 minutes apart, an old balance is never touched;
   D  «atrapados» / Gremlin Dex counts only real catches (the phrase Collection Dex entries in st.dex do not count);
   V  warm colours (no navy --line, flat wood pager buttons, warm Tierras map), HUD + Tierras labels follow ts1 / ts2, the story page
      fits 800 px with the title clear of the first line at all three sizes, dashboard Spanish labels larger than the English line,
      no text under 12 px on the screens touched;
   W  while the auto-walk runs, toasts, dialogs and the postcard wait and then show one at a time;
   R  the campaign step end «¡Listo!» gets a result card.
   Usage: node tools/fx164f_test.js [page.html] [port]   (default port 9667) */
const fs = require('fs'), path = require('path');
const fx = require('./fx164f.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx164f_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 400) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const HELP = `window.__f={W:ms=>new Promise(r=>setTimeout(r,ms)),
 its(n){return ITEMS.filter(x=>x.ch===1&&!x.recall).slice(0,n||8)},
 wild(){startBattle({mode:"wild",title:"El potrero",items:this.its(8),requeue:true,atk:4});return battle},
 async act(right){const b=battle;if(!b||!b.active)return "off";
   if(b.A98&&b.A98.pick==null){const k=b.A98.o.findIndex(o=>right?o.ok:!o.ok);answer(k);await this.W(250);return "a98"}
   const q=b.queue[b.i];const k=q.opts.findIndex((o,i)=>(right?o.ok:!o.ok)&&!(b.removed||[]).includes(i));answer(k);await this.W(250);return "q"},
 async next(){const b=battle;if(!b||!b.active)return;if(b.A98&&b.A98.pick!=null){const g=document.getElementById("a98go");if(g)g.click();await this.W(300);return}
   if(b.phase==="timing"){strike(.5);await this.W(250)}if(battle&&battle.phase==="result"){nextQ();await this.W(300)}},
 async play(right){for(let k=0;k<90&&battle&&battle.active;k++){const b=battle;
   if(b.A98&&b.A98.pick==null){await this.act(right);continue}
   if(b.A98&&b.A98.pick!=null||b.phase==="timing"||b.phase==="result"){await this.next();continue}
   const q=b.queue[b.i];if(q&&q.opts){await this.act(right);continue}await this.W(300)}},
 toasts:[],
 small(){const out=[];for(const el of document.querySelectorAll("body *")){if(!el.getClientRects().length)continue;if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
   const s=getComputedStyle(el);if(s.visibility==="hidden"||+s.opacity<.05)continue;const r=el.getBoundingClientRect();if(r.bottom<0||r.top>800||r.right<0||r.left>1280)continue;
   let sc=1,an=false;for(let e=el;e&&e!==document.documentElement;e=e.parentElement){if(e.getAnimations&&e.getAnimations().length)an=true;const t=getComputedStyle(e).transform;if(t&&t!=="none"){const m=t.match(/matrix\\(([^,]+),([^,]+)/);if(m)sc*=Math.hypot(+m[1],+m[2])}}
   let f=parseFloat(s.fontSize)*sc;if(el instanceof SVGElement&&el.ownerSVGElement){const sv=el.ownerSVGElement,vb=sv.viewBox&&sv.viewBox.baseVal;if(vb&&vb.width)f=parseFloat(s.fontSize)*sv.getBoundingClientRect().width/vb.width}
   if(!an&&f<11.95&&!(f===0&&el.classList.contains("nxt"))/* s174: with a pad un174b sets the dialogue ▼ text to 0px and draws an A keycap in ::after: not text on screen */&&!/em76|orb/.test(String(el.className&&el.className.baseVal!=null?el.className.baseVal:el.className)))out.push(f.toFixed(1)+" "+el.textContent.trim().slice(0,24))}return out.slice(0,6)},
 blue(root){const isB=c=>{const m=String(c).match(/rgba?\\(\\s*(\\d+)[ ,]+(\\d+)[ ,]+(\\d+)(?:[ ,/]+([\\d.]+))?/g);if(!m)return false;return m.some(x=>{const n=x.match(/[\\d.]+/g).map(Number);return n[3]!==0&&n[2]>=n[1]&&n[2]>n[0]+60&&n[2]>40})};   /* s169: class A, slate (fx169a, blue minus red 20-25) is the look now; only a saturated blue counts */
   const out=[];for(const el of (root||document.body).querySelectorAll("*")){if(!el.getClientRects().length)continue;const s=getComputedStyle(el);const tag=el.tagName.toLowerCase();
     if(isB(s.backgroundColor)||isB(s.backgroundImage)||(parseFloat(s.borderTopWidth)>0&&isB(s.borderTopColor))||(/^(rect|polygon|path|circle|text)$/.test(tag)&&(isB(s.fill)||isB(s.stroke)))||(tag==="stop"&&isB(s.stopColor)))out.push(tag+"."+String(el.className&&el.className.baseVal!=null?el.className.baseVal:el.className).slice(0,20))}return out}
};true`;
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px (svg user sizes aside), no transition:all, no blue', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px(?![^{]*svg)/.test(fx.CSS.replace(/[^\n]*svg\.tz-map[^\n]*/g, '')) && !/transition:\s*all/.test(fx.CSS + RT));
  check('U3 patch refuses a second run', (() => { try { fx.patch('<html><head><meta name="fx164f" content="applied"></head><body></body></html>', RT); return false } catch (e) { return /already/.test(e.message) } })());
  check('U4 new text avoids banned words, ILR and military flavour', ![fx.CSS, RT, fs.readFileSync(path.join(__dirname, 'fx164f.js'), 'utf8')].some(b => /(?<![\wáéíóúñ])(parce|vosotros|vale(?! (más|la pena))|zumo|ILR)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina|Supply drop:/i.test(b.replace(/\/\*[\s\S]*?\*\//g, ''))));
  const file = process.argv[2] && path.resolve(process.argv[2]);
/* s169: fx169g brings back the s147 shop and its pay (the user: «Bring back the old Shop»): on such a page E1 / E2 / E4 check the s147 values */
const HT = file ? fs.readFileSync(file, 'utf8') : '';
const G169 = HT.includes('<meta name="fx169g"');
/* s174: un174a (out/briefs/un174_direction.md) puts both line tokens on the .14 cool-white hairline and the pager on the raised slate --un-s2 */
const UN174 = HT.includes('<meta name="un174a"');
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9667));
    const E = js => C.ev(js, 200000);
    const J = async js => { const r = await E(js); try { return JSON.parse(r) } catch (e) { return r } };
    const ts = async c => { await E(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`); await sleep(1300) };
    try {
      await C.load(file, {}, { ready: 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ164fok)' }); await sleep(1500);
      for (let i = 0; i < 8 && await E('mode') !== 'world'; i++) { await E('__press(0,250)'); await sleep(900) }
      check('L0 the opening reaches the barrio', await E('mode') === 'world');
      for (let i = 0; i < 6; i++) { await sleep(700); if (await E('mode') === 'world' && await E('!document.querySelector("#view *")')) break }
      await E(HELP);
      await E(`(()=>{new MutationObserver(rs=>{for(const r of rs)for(const n of r.addedNodes)if(n.nodeType===1&&n.classList&&n.classList.contains("toast"))__f.toasts.push(n.textContent)}).observe(document.body,{childList:true});return 1})()`);
      /* ---- W: auto-walk queue (spy sits outside, so it sees the raw text; the queue is checked on the toast element) ---- */
      const w = await J(`(async()=>{const W=__f.W;while(typeof dlgOpen!=="undefined"&&dlgOpen){await __press(0,200);await W(500)}toWorld();await W(600);
        const q0=HZ164f.Q.length;autoWalk=true;HZ164f.wire();
        toast("prueba uno 164f");dialog([{who:"Xolo",t:"Lore 164f"}]);const c=document.createElement("div");c.id="card116";c.innerHTML="Postal 164f";document.body.appendChild(c);await W(400);
        const held={q:HZ164f.Q.length-q0,card:!!document.getElementById("card116"),dlg:!!dlgOpen&&/Lore 164f/.test((document.getElementById("dlgTxt")||{}).textContent||""),dt:dlgOpen?((document.getElementById("dlgTxt")||{}).textContent||"").slice(0,60):"",cls:document.body.classList.contains("aw164f")};
        autoWalk=false;const seen=[];for(let i=0;i<40;i++){await W(250);const d=!!dlgOpen,cd=!!document.getElementById("card116");seen.push((d?"d":"")+(cd?"c":""));if(d){try{__press(0,150)}catch(_){}}
          /* s172t: the test postcard has no close button; after it has been seen a while the player closes it, so anything a game toast
             queued behind it (fx171a/b hold next-step toasts too) can flush */
          if(cd&&seen.filter(x=>/c/.test(x)).length>6)document.querySelectorAll("#card116").forEach(e=>e.remove());if(!HZ164f.Q.length&&!d&&!cd&&i>8)break}
        return JSON.stringify({held,left:HZ164f.Q.length,seen:seen.join(","),both:seen.some(x=>x==="dc")})})()`);
      check('W1 while walking, a toast, a lore dialog and a postcard wait in the queue (nothing on screen)', w.held && w.held.q >= 3 /* s172t: a game toast raised in the same moment may queue too; held.dlg = the test's own lore line on screen (a game line already open, e.g. Emily's Día 1, is not the queue's job) */ && !w.held.card && !w.held.dlg && w.held.cls, w);
      check('W2 after the walk they show one at a time (never a dialog and the postcard together) and the queue empties', w.left === 0 && /d/.test(w.seen) && /c/.test(w.seen) && !w.both, w);
      await E('(async()=>{for(let i=0;i<8&&dlgOpen;i++){__press(0,150);await __f.W(400)}document.querySelectorAll("#card116").forEach(e=>e.remove());return 1})()');
      /* ---- E: economy ---- */
      await E('st.relics&&(st.relics.on=[]);st.hp=maxHP();save();true');
      const e1 = await J(`(async()=>{const W=__f.W;toWorld();await W(600);const c0=st.cash;__f.wild();await W(1200);const c1=()=>st.cash;let inF=0;
        const g0=gainCash;const L0=HZ164f.log.length;window.__g172=[];const tw0=[...__f.toasts];
        gainCash=function(n){try{__g172.push([n,String(new Error().stack).split("\\n").slice(2,5).map(s=>s.trim().replace(/\\(file:[^)]*html:/,"(")).join("<")])}catch(_){}return g0.apply(this,arguments)};
        /* s172t diagnostics: every other change of st.cash in the window, with the function that made it */
        window.__c172=[];let cv172=st.cash;Object.defineProperty(st,"cash",{configurable:true,enumerable:true,get(){return cv172},set(x){try{if(x!==cv172)__c172.push((x-cv172)+"@"+String(new Error().stack).split("\\n").slice(2,4).map(s=>s.trim().replace(/^at /,"").replace(/\\(file:[^)]*html:/,"(")).join("<"))}catch(_){}cv172=x}});
        await __f.play(true);await W(1700);gainCash=g0;{const v=st.cash;delete st.cash;st.cash=v}
        /* s172t: a level-up inside the fight opens a care package («🎁 +$N», its own toast, E3); it is not fight pay: take it out */
        /* (measured exactly: the pesos openCare added to st.cash in the window; the care toast text can repeat in the log) */
        const care=__c172.filter(x=>/@(openCare|supplyDrop)/.test(x)).reduce((a,x)=>a+parseInt(x,10),0);/* s174: a supply drop that lands during the fight (its own toast, on the street timer) is not fight pay either: measured the same way */const cf=st.cash-c0-care;await W(300);
        const row=[...document.querySelectorAll("#view table.br tr")].map(r=>r.innerText.replace(/\\s+/g," ")).find(t=>/Pesos/.test(t))||"";
        const n=+(row.match(/\\d+/)||[0])[0];
        /* s168: on a «Brisa» day (one day in three, by the date) the game adds +$N per right answer on purpose (fx().find, shown to the
           player as «+$2 per right answer»); that promised bonus is paid exactly, outside the fight halving. E1 measures the fight's own pay. */
        const fd=+(fx().find||0),nq=battle?battle.queue.length:0;return JSON.stringify({cf,care,row,n,fd,nq,base:n-fd*nq,t:__f.toasts.filter(x=>!tw0.includes(x)).filter(x=>/\\$/.test(x)).map(x=>x.slice(0,60)).slice(0,6),g:__g172.filter(x=>!/^at strike/.test(x[1])).map(x=>x[0]+"@"+x[1].split("<")[0].replace("at ","")),c:__c172.filter(x=>!/gainCash/.test(x)).slice(0,8),gs:__g172.filter(x=>/^at strike/.test(x[1])).reduce((a,x)=>a+x[0],0)})})()`);
      if (G169) check('E1 (s169) a clean wild fight pays the s147 amount again (not halved), and the result table shows the fight pay', e1.base > 50 && e1.cf >= e1.n && e1.cf <= e1.n + 60, e1);
      else check('E1 a clean wild fight pays about $30 (was $60+; level-up care packages and a Brisa day\'s +$ per answer on top), and the result table shows the fight pay', e1.base >= 15 && e1.base <= 50 && e1.cf >= e1.n && e1.cf <= e1.n + 30, e1);
      await E('battle&&(battle.active=false);toWorld();true'); await sleep(1500);
      const e2 = await J(`(async()=>{const W=__f.W;await W(1600);__f.toasts.length=0;const c0=st.cash;st.pets.own=st.pets.own.length?st.pets.own:["t164f"];checkQuests();await W(4500);
        const shown=HZ164f.log.join(" | ");return JSON.stringify({d:st.cash-c0,shown:shown.slice(-300)})})()`);
      if (G169) check('E2 (s169) a quest that promised $100 pays $100 and its toast says +$100', e2.d === 100 && /\+\$⁠?100\b/.test(e2.shown), e2);
      else check('E2 a quest that promised $100 pays $10 and its toast says +$10', e2.d === 10 && /\+\$⁠?10\b/.test(e2.shown) && !/\+\$100/.test(e2.shown), e2);
      const e3 = await J(`(async()=>{const W=__f.W;const r=[];for(let k=0;k<4;k++){const c0=st.cash,lv=level(st.xp);let n=0;while(level(st.xp)===lv&&n++<60)gainXP(40);await W(1700);
        await W(1600);const t=HZ164f.log.filter(x=>/🎁/.test(x)).pop()||"";HZ164f.log.length=0;r.push({d:st.cash-c0,t:t.slice(0,60)})}return JSON.stringify(r)})()`);
      check('E3 the level-up care package: pesos added always match the number in its text (never «$90» for $9)', Array.isArray(e3) && e3.every(x => { const m = x.t.match(/\$⁠?(\d+)/); return m ? +m[1] === x.d : x.d === 0 }), e3);
      const e4 = await J(`JSON.stringify({bad:Object.keys(BXSUP).filter(k=>/scratch|lotter|lotto|mystery crate/i.test(k+" "+BXSUP[k].n)),pool:(typeof BMPOOL!=="undefined"?BMPOOL:[]).filter(x=>/scratch|lotter|mystery crate/i.test(x&&x.n||"")).length})`);
      if (G169) check('E4 (s169) the s147 lists are whole again: 10 scratch / lottery / crate supplies and the 5 San Andresito crates', e4.bad && e4.bad.length >= 10 && e4.pool >= 5, e4);
      else check('E4 chance is never sold: no scratch cards, lotteries or mystery crates in the shop lists', e4.bad && e4.bad.length === 0 && e4.pool === 0, e4);
      const e5 = await J(`JSON.stringify([HZsur164f(),HZsur164f(1),HZsur164f(),(()=>{HZ164f;return 1})()])`);
      check('E5 street surprises: after one, the next waits at least 5 minutes', e5[0] === true && e5[2] === false, e5);
      const e6 = await J(`(async()=>{st.cash=5000;save();HZ164f.wire();await __f.W(1200);return JSON.stringify({c:st.cash})})()`);
      check('E6 an old balance is never touched (5000 stays 5000)', e6.c === 5000, e6);
      /* ---- D: atrapados ---- */
      const d1 = await J(`(async()=>{const W=__f.W;const pk=Object.keys(st.dex).filter(k=>typeof st.dex[k]!=="number").length;
        for(const k of Object.keys(st.dex))if(typeof st.dex[k]==="number")delete st.dex[k];st.dex.t164f={register:"casual"};st.partner=null;
        __f.wild();await W(1500);const a=document.getElementById("swapBtn");const t0=a?a.innerText:"";battle.active=false;toWorld();await W(800);
        st.dex[2]=1;__f.wild();await W(1500);const b=document.getElementById("swapBtn");const t1=b?b.innerText:"";battle.active=false;delete st.dex[2];toWorld();await W(800);
        return JSON.stringify({pk,t0,t1})})()`);
      check('D1 phrase entries in st.dex no longer count as «atrapados»; one real catch shows «(1 atrapado)»', d1.t0 === '' && /\(1 atrapado\)/.test(d1.t1), d1);
      /* ---- V: visuals ---- */
      const v0 = await J(`JSON.stringify({line:getComputedStyle(document.documentElement).getPropertyValue("--line").trim(),bline:getComputedStyle(document.body).getPropertyValue("--line").trim()})`);
      const LN = UN174 ? /^rgba\(230,\s*236,\s*245,\s*\.14\)$/i : /^rgba\(255,\s*255,\s*255,\s*\.10?\)$/i;   /* s174: the un174 hairline */
      check('V1 the navy --line is gone (s169 class A: the slate line, 10% white, fx169a; s174: the un174 .14 hairline)', LN.test(v0.line) && LN.test(v0.bline), v0);
      const hud = {};
      for (const c of ['', 'ts1', 'ts2']) { await ts(c); hud[c || 'def'] = await J(`(()=>{const f=id=>parseFloat(getComputedStyle(document.getElementById(id)).fontSize);const L=document.querySelector("#lvLegend span");return JSON.stringify({fp:f("p122chip"),loc:f("loc"),leg:L?parseFloat(getComputedStyle(L).fontSize):0,doc:document.scrollingElement.scrollHeight,small:__f.small()})})()`) }
      check('V2 map HUD chips, place tags and legend grow with ts1 / ts2; map still fits; nothing under 12 px', hud.ts1.fp > hud.def.fp && hud.ts2.fp > hud.ts1.fp && hud.ts2.loc > hud.def.loc && hud.ts2.leg > hud.def.leg && ['def', 'ts1', 'ts2'].every(k => hud[k].doc <= 800 && hud[k].small.length === 0), hud);
      await ts('');
      /* menu: pager, tiles */
      const m = await J(`(async()=>{const W=__f.W;toWorld();await W(700);openScreen(renderMenu);for(let i=0;i<24&&!document.getElementById("tzMenuBtn");i++)await W(400);await W(800);const out={};
        /* s165: the ☰ menu is fx164e1's doors (#m164 .t164: Spanish in .s164, English in ::after) and each pane pages itself (Ajustes is the long one) */
        const M=window.HZmenu164;
        for(const c of ["","ts1","ts2"]){document.body.classList.remove("ts1","ts2");if(c)document.body.classList.add(c);if(M)M.show("top");await W(1500);
          const bs=[...document.querySelectorAll("#view #dash70 button,#view button[data-hub126]")].filter(b=>b.getClientRects().length&&b.querySelector(":scope>.hz-gl"));
          const ds=[...document.querySelectorAll("#view #m164 .t164")].filter(b=>b.getClientRects().length&&b.querySelector(".s164"));
          const bad=bs.filter(b=>parseFloat(getComputedStyle(b).fontSize)<=parseFloat(getComputedStyle(b.querySelector(":scope>.hz-gl")).fontSize)).map(b=>b.innerText.slice(0,14))
            .concat(ds.filter(b=>parseFloat(getComputedStyle(b.querySelector(".s164")).fontSize)<=parseFloat(getComputedStyle(b,"::after").fontSize)).map(b=>b.innerText.slice(0,14)));
          const o={n:bs.length+ds.length,bad,cinzel:(document.getElementById("tzMenuBtn").getAttribute("style")||"").includes("Cinzel"),blue:__f.blue(document.getElementById("view")).slice(0,4),small:__f.small(),doc:document.scrollingElement.scrollHeight};
          const PG=()=>{const pg=document.querySelector("#view .hz157bar .hz157n");return pg&&pg.getClientRects().length?getComputedStyle(pg).backgroundImage+" "+getComputedStyle(pg).backgroundColor:"none"};o.pager=PG();
          if(M){M.show("aj");await W(1500);if(o.pager==="none")o.pager=PG();o.blue=o.blue.concat(__f.blue(document.getElementById("view")).slice(0,4));o.small=o.small.concat(__f.small());o.doc=Math.max(o.doc,document.scrollingElement.scrollHeight);M.show("top");await W(400)}
          out[c||"def"]=o}
        document.body.classList.remove("ts1","ts2");return JSON.stringify(out)})()`);
      check('V3 dashboard tiles: Spanish label larger than the English line at all sizes; no inline Cinzel', ['def', 'ts1', 'ts2'].every(k => m[k].n > 0 && m[k].bad.length === 0 && !m[k].cinzel), m);
      check('V4 menu: pager buttons flat (no gradient; slate since s169), no blue, nothing under 12 px, fits 800', ['def', 'ts1', 'ts2'].every(k => (m[k].pager === 'none' || (UN174 ? /^none rgb\(29, 34, 42\)/ : /^none rgb\(28, 34, 48\)/).test(m[k].pager)   /* s169: class A, slate pager (fx169a); s174: flat --un-s2 slate (un174a) */) && m[k].blue.length === 0 && m[k].small.length === 0 && m[k].doc <= 800) && ['def', 'ts1', 'ts2'].some(k => m[k].pager !== 'none'), m);
      /* Tierras map */
      const tz = await J(`(async()=>{const W=__f.W;TZdebug.Z.intro=true;document.getElementById("tzMenuBtn").click();for(let i=0;i<20&&!document.querySelector("#tz-root svg.tz-map");i++)await W(400);await W(800);const out={};
        for(const c of ["","ts1","ts2"]){document.body.classList.remove("ts1","ts2");if(c)document.body.classList.add(c);await W(1400);const sv=document.querySelector("#tz-root svg.tz-map");
          const t=[...sv.querySelectorAll("text.fs126")].find(x=>/Getseman/.test(x.textContent));const locked=[...sv.querySelectorAll('g.rg[aria-label$="(locked)"] text:not([text-anchor="middle"])')].filter(x=>x.getClientRects().length&&getComputedStyle(x).display!=="none").length;
          const sr=sv.getBoundingClientRect(),over=[...sv.querySelectorAll("text.fs126")].filter(x=>{const r=x.getBoundingClientRect();return r.width&&(r.right>sr.right+1||r.bottom>sr.bottom+1||r.left<sr.left-1)}).map(x=>x.textContent);
          out[c||"def"]={fs:parseFloat(getComputedStyle(t).fontSize),locked,over,blue:__f.blue(sv).length+__f.blue(document.getElementById("tz-root")).length,small:__f.small(),doc:document.scrollingElement.scrollHeight}}
        document.body.classList.remove("ts1","ts2");return JSON.stringify(out)})()`);
      check('V5 Las Tierras map: warm (no blue fills or panels), labels grow with ts1 / ts2, no label off the map, locked «???» hidden, fits 800', ['def', 'ts1', 'ts2'].every(k => tz[k].blue === 0 && tz[k].locked === 0 && tz[k].over.length === 0 && tz[k].small.length === 0 && tz[k].doc <= 800) && tz.ts2.fs > tz.def.fs, tz);
      /* story page */
      const sp = await J(`(async()=>{const W=__f.W;toWorld();await W(700);openScreen(renderMenu);for(let i=0;i<24&&!document.getElementById("rutaBtn");i++)await W(400);document.getElementById("rutaBtn").click();
        let b=null;for(let i=0;i<24&&!b;i++){await W(500);b=[...document.querySelectorAll("#view button,#view [role=button]")].find(x=>x.getClientRects().length&&/tinto de la ma/.test(x.innerText))}if(!b)return JSON.stringify({err:"no story"});b.click();await W(2000);
        const g=[...document.querySelectorAll("#view button")].find(x=>x.getClientRects().length&&/Escuchar el cuento/.test(x.innerText));if(g){g.click();await W(2500)}
        const out={};for(const c of ["","ts1","ts2"]){document.body.classList.remove("ts1","ts2");if(c)document.body.classList.add(c);await W(1800);document.scrollingElement.scrollTop=0;await W(200);
          const v=document.getElementById("view"),st0=v.firstElementChild,head=st0&&st0.firstElementChild,line=v.querySelector(".ci-line");
          out[c||"def"]={doc:document.scrollingElement.scrollHeight,lines:v.querySelectorAll(".ci-line").length,headBottom:head?Math.round(head.getBoundingClientRect().bottom):-1,first:line?Math.round(line.getBoundingClientRect().top):-1,small:__f.small()}}
        document.body.classList.remove("ts1","ts2");return JSON.stringify(out)})()`);
      check('V6 story page fits 800 px at default / ts1 / ts2 and the title never covers the first line', !sp.err && ['def', 'ts1', 'ts2'].every(k => sp[k].lines > 5 && sp[k].doc <= 800 && sp[k].first >= sp[k].headBottom && sp[k].small.length === 0), sp);
      /* battle: bark border no longer navy, no text under 12 */
      const bt = await J(`(async()=>{const W=__f.W;toWorld();await W(700);__f.wild();await W(1500);await __f.act(false);await W(1200);const r={blue:__f.blue(document.getElementById("view")).filter(x=>!/^span\\.(orb|hz-el)/.test(x)),small:__f.small()};await __f.play(true);await W(1500);r.ko=__f.blue(document.getElementById("view")).filter(x=>!/^span\\.(orb|hz-el)/.test(x));battle&&(battle.active=false);toWorld();await W(800);return JSON.stringify(r)})()`);
      check('V7 battle and result screen: no navy borders or table rules, nothing under 12 px', bt.blue.length === 0 && bt.ko.length === 0 && bt.small.length === 0, bt);
      /* ---- R: campaign step end result card (the real renderer: «¡Listo!» header, ✅ line, data-cp go button) ---- */
      const r1 = await J(`(async()=>{const W=__f.W;HZcampana124();await W(1500);const root=document.querySelector("#cpRoot");if(!root)return JSON.stringify({err:"no campaign"});
        const go=root.querySelector('[data-cp="open"]');HZ164f.R.ok=0;HZ164f.R.n=0;HZ164f.R.fp0=null;go&&go.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}));await W(1200);
        record(__f.its(2)[0].id,true);record(__f.its(2)[1].id,false);
        /* the step end screen as p122_campana renders it */
        const v=document.getElementById("view");v.innerHTML='<div id="cpRoot" class="cp124"><div class="row"><h1 class="pix">🎯 ¡Listo! · Día 1</h1></div><div class="win stack hz-nogl"><div class="pix">✅ Frases nuevas</div><button class="btn gold wide" data-cp="go">Vamos (X)</button></div></div>';await W(600);
        const c=v.querySelector(".r164f");return JSON.stringify({card:c?c.innerText.replace(/\\s+/g," "):"",small:__f.small(),v3:!!(window.HZrub172||window.HZnv169f)})})()`);
      /* s172t: with La escalera v2 (fx169f) / rubric v3 (rb172a) the card shows the Nivel instead of FP on purpose (no FP on screen) */
      if (r1.v3) check('R1 (s172t) the step end «¡Listo!» shows a result card (aciertos de este paso, tu Nivel, no FP)', /1 de 2/.test(r1.card || '') && /Nivel/.test(r1.card || '') && !/\bFP\b/.test(r1.card || '') && r1.small.length === 0, r1);
      else check('R1 the step end «¡Listo!» shows a result card (aciertos de este paso, Fluidez FP)', /1 de 2/.test(r1.card || '') && /FP/.test(r1.card || '') && r1.small.length === 0, r1);
      await E('toWorld();true');
      check('X1 no page exceptions', C.exc.length === 0, C.exc.slice(0, 3));
    } finally { C.close() }
  }
  console.log('\n' + ok.length + ' ok, ' + fail.length + ' failed'); process.exit(fail.length ? 1 : 0);
})();
