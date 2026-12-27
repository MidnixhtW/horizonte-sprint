/* fx185d_test: unit checks of tools/fx185d.js, then the built page in headless Edge (fresh save, default / ts1 / ts2 at 1280x800):
   A  the drawn bubble rectangle (read from the canvas calls) never touches a DOM panel, the edge of the map or its speaker: speakers all
      over the screen, short and long lines, with the goal card, a corner card and the dialogue box up; real barks through the game's own loop
   B  the «Un golpe más» line shows exactly when the next right Frase knocks the creature out (every turn is played), never for an owned
      creature or a trainer fight; focus stays on Frase; nothing scrolls or clips
   C  every line a neighbour (or another caller of dialog()) can show has English
   Usage: node tools/fx185d_test.js [page.html] [port]   (default port 9400). SHOTS=<dir> also writes screenshots */
const fs = require('fs'), path = require('path');
const fx = require('./fx185d.js');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 1500) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const done = () => { console.log(`\nfx185d_test: ${ok.length} ok, ${fail.length} fail`); process.exit(fail.length ? 1 : 0) };

/* ---- the lines, read from the page's own tables ---- */
function tables(src) {
  const bal = name => { const i = src.indexOf(name); if (i < 0) throw new Error('no ' + name); let j = i + name.length; while (!'[{'.includes(src[j])) j++; const s0 = j; let d = 0, q = null;
    for (; j < src.length; j++) { const c = src[j]; if (q) { if (c === '\\') j++; else if (c === q) q = null; continue } if ('"\'`'.includes(c)) { q = c; continue } if ('[{('.includes(c)) d++; if (']})'.includes(c) && !--d) return src.slice(s0, j + 1) } throw new Error('open ' + name) };
  const ev = name => new Function('return ' + bal(name))(), all = (s, re) => { const o = []; let m; while (m = re.exec(s)) o.push(m); return o }, out = [], add = t => out.push(t);
  all(bal('MEMORY='), /return "((?:[^"\\]|\\.)+)"(?:\+[^;}]*?"([^"]*)")?/g).forEach(m => add(m[2] != null ? m[1] + '7' + m[2] : m[1]));
  Object.values(ev('const MOMENT=')).flat().forEach(x => add(x[0]));
  ev('const EVS=').forEach(x => add(x[2]));
  const P = ev('PERS55='); P.chepe = new Function('return ' + bal('PERS55.chepe='))(); P._ = new Function('return ' + bal('PERS55[n&&n.id]||'))();
  for (const k in P) { const q = P[k];
    q.g.forEach((g, i) => { const t = i ? g : g[0]; add(t); if (i) [q.tu ? '¿Te acuerdas de ayer?' : '¿Se acuerda de ayer?', q.tu ? 'Ayer te prometí una pregunta.' : 'Ayer le prometí una pregunta.', 'Juega una escena y después hablamos.'].forEach(x => add(t + ' ' + x)) });
    q.c.forEach(t => { add(t); add(t + ' Así se aprende: hablando.') }) }
  new Function('st', 'grantVeh59', 'grantGear59', 'gainCash', 'return ' + bal('BEATS59='))({ items: {} }).forEach(x => { add(x.es); add(x.es + '  📜 Nuevo en el barrio: +$5') });
  { const a = src.indexOf('const LVL={1:["Tranq'); all(src.slice(a, src.indexOf('};', a)), /\d:\["([^"]+)"/g).forEach(m => add(m[1])) }
  { const i = src.indexOf('[25,"Baye"'); all(src.slice(i, src.indexOf('function gainTrust', i)), /\[\d+,"[^"]+","([^"]+)"/g).forEach(m => add(m[1])) }
  all(bal('const NEWSCN='), /invite:"((?:[^"\\]|\\.)*)"/g).forEach(m => add(m[1]));
  { const i = src.indexOf('¡Erda, qué discurso!'); all(src.slice(i - 20, i + 500), /who:"[^"]+",t:"([^"]+)"/g).forEach(m => add(m[1])) }
  const ex = "Mijo, aquí siempre hay un plato para ti.";
  ['Palabra del día: «casa». Significa: house.', `Escucha: «${ex}»`, 'Mañana te la pregunto.', 'Mañana se la pregunto.', 'Usa «casa» en una frase, en voz alta. Yo te escucho.', 'Use «casa» en una frase, en voz alta. Yo le escucho.', `Por ejemplo: «${ex}»`,
    'Oye, ¿y tú qué opinas? Dímelo en español, con «casa». Sin miedo.', '¿Y usted qué opina? Dígamelo en español, con «casa». Sin miedo.', `Como dicen aquí: «${ex}»`, '¿Qué más? Cuénteme algo.', 'Oye, esta se te escapó. Te la explico.', 'Ahora tú.',
    '¡Amor, llegó el día! Tenemos los pasajes para Cartagena. ¿Listo para conocer a toda la familia?', '¡Amor! Mis papás nos invitaron a almorzar. ¿Vamos? Remember: usted with my parents.',
    '¡Mijo! Como estoy de visita, te tengo un quiz sorpresa: tres preguntas, aquí mismo en la calle. Si aciertas las tres, te ganas un premio.', 'Un tintico, bien cargado. Game saved.', 'Vacío. Somebody already opened it.'].forEach(add);
  return [...new Set(out)];
}

(async () => {
  const RT = fs.readFileSync(path.join(__dirname, 'fx185d_rt.js'), 'utf8');
  check('U1 no chance, no network, text >= 12 px', !/Math\.random|\bfetch\s*\(|XMLHttpRequest/.test(RT + fx.KO) && !/font-size:(?:[0-9]|1[01])px/.test(fx.CSS));
  const base = '<html><head><meta name="fx184w" content="applied"></head><body>  /* canvas pixels per CSS pixel (text sizes stay >= 12 CSS px) */ x\n  /* ---------- 3: one goal, the route\'s ---------- */\n' + fx.EDITS.map(e => e[0]).join('\n') + '</body></html>';
  const thr = f => { try { f(); return '' } catch (e) { return e.message } };
  check('U2 every anchor once, needs fx184w, refuses a second run', fx.patch(base).includes(fx.MARK) && /already/.test(thr(() => fx.patch(fx.patch(base)))) && /fx184w/.test(thr(() => fx.patch(base.replace('fx184w', 'x')))) && /matched 2x/.test(thr(() => fx.patch(base.replace('</body>', fx.EDITS[1][0] + '</body>')))));
  const file = process.argv[2] && path.resolve(process.argv[2]); if (!file) return done();
  const src = fs.readFileSync(file, 'utf8').replace(/[A-Za-z0-9+\/]{400,}=*/g, 'B64');
  const { launch, sleep } = require('./cdp150.js'), C = await launch(+process.argv[3] || 9400);
  const J = async js => { const r = await C.ev(js, 120000); try { return JSON.parse(r) } catch (e) { return { bad: String(r).slice(0, 500) } } };
  const shot = async n => { if (!process.env.SHOTS) return; const r = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(process.env.SHOTS, n + '.png'), Buffer.from(r.result.data, 'base64')) };
  const size = ts => C.ev(`document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}");` : ''}true`);
  try {
    const start = async () => { await C.load(file, {}); await sleep(2500);
      for (let i = 0; i < 24 && await C.ev('mode!=="world"||(typeof dlgOpen!=="undefined"&&!!dlgOpen)'); i++) { await C.ev('__press(0,120)'); await sleep(500) } };
    await start();

    /* ================= A ================= */
    /* a bubble is the slate rounded box drawn on the map canvas */
    await C.ev(`window.__b=[];(()=>{const cv=document.getElementById("cv"),cx=cv.getContext("2d"),f=cx.roundRect;cx.roundRect=function(x,y,w,h){if(/28, ?34, ?48/.test(cx.fillStyle))__b.push({x,y,w,h,at:performance.now()});return f.apply(this,arguments)};
      /* what covers a bubble: every visible element over it that is not a full-screen layer */
      window.__over=b=>{const q=cv.getBoundingClientRect(),k=q.width/cv.width,L=q.left+b.x*k,T=q.top+b.y*k,R=L+b.w*k,B=T+b.h*k,out=[];
        document.querySelectorAll("body *").forEach(e=>{if(e===cv||e.contains(cv)||/^(SCRIPT|STYLE|CANVAS)$/.test(e.tagName))return;const r=e.getBoundingClientRect();if(!r.width||!r.height||r.width*r.height>.7*q.width*q.height)return;
          const c=getComputedStyle(e);if(c.visibility==="hidden"||+c.opacity<.1)return;const w=Math.min(r.right,R)-Math.max(r.left,L),h=Math.min(r.bottom,B)-Math.max(r.top,T);
          if(w>1&&h>1&&(e.textContent.trim()||c.backgroundImage!=="none"))out.push(e.tagName+"#"+e.id+"."+String(e.className).slice(0,30)+" "+[r.left,r.top,r.right,r.bottom].map(Math.round))});
        if(L<0||T<0||R>innerWidth+1||B>innerHeight+1||b.x<0||b.y<0||b.x+b.w>cv.width+1||b.y+b.h>cv.height+1)out.push("edge "+[L,T,R,B].map(Math.round));return out}})();true`);
    const grid = () => J(`(async()=>{const cv=document.getElementById("cv"),cx=cv.getContext("2d"),s=cv.width/(1268/5)*1,S=Math.max(2,Math.round(s)),bad=[],tail=[];let n=0;await new Promise(r=>setTimeout(r,300));
      const T=[["¡Eso!","That's it!"],["Si no entiendes, di: «¿Me repite, por favor?»","If you don't get it, say: «¿Me repite, por favor?»"],["Vine a visitarlos a todos y a comer arroz con coco.","I came to visit you all and to eat coconut rice."]];
      for(const fx of [0,.08,.16,.3,.5,.75,.92,1])for(const fy of [0,.08,.16,.3,.5,.75,.92,1])for(const k of [0,1,2,3]){const x=fx*cv.width,y=fy*cv.height,t0=__b.length;
        cx.save();if(k<3)HZbark171b(cx,{id:"t",n:"Abuela Carmen"},x,y,S,cv.width,T[k]);else HZbub171b(cx,{id:"u"},x,y-16*S,S,"¡Muy bien dicho, mi llave!");cx.restore();
        const b=__b[t0];if(!b){bad.push("no bubble");continue}n++;const o=__over(b);
        if(b.x<x+6*S&&b.x+b.w>x-6*S&&b.y<y+7*S&&b.y+b.h>y-15*S)o.push("on the speaker");
        if(o.length)bad.push([fx,fy,k].join("/")+" "+o[0]);
        const l=window.HZ185d&&HZ185d.last[HZ185d.last.length-1];if(l){const mx=l.x+l.w/2,my=l.y+l.h/2,out=l.tx<=l.x||l.tx>=l.x+l.w||l.ty<=l.y||l.ty>=l.y+l.h,d=(a,b,c,e)=>Math.hypot(a-c,b-e);
          if(!out||d(l.tx,l.ty,x,y)>=d(mx,my,x,y))tail.push([fx,fy,k].join("/"))}else tail.push("none")}
      return JSON.stringify({n,bad:bad.length,first:bad.slice(0,4),tail:tail.length})})()`);
    for (const ts of ['', 'ts1', 'ts2']) {
      const tag = ts || 'default'; await size(ts); await sleep(500);
      const card = await J('(async()=>{for(let i=0;i<40&&!document.getElementById("obj72").getClientRects().length;i++){if(mode!=="world")toWorld();if(dlgOpen){dq.length=0;document.getElementById("dlg")._cb=null;dlgOpen=false;document.getElementById("dlg").hidden=true}await new Promise(r=>setTimeout(r,250))}const r=document.getElementById("obj72").getBoundingClientRect();return JSON.stringify([r.left,r.top,r.right,r.bottom].map(Math.round).concat(mode,document.body.className))})()');
      const a = await grid(); check(`A1 ${tag}: 256 bubbles, speakers over the whole screen: none under a panel, off the map or on its speaker; every tail points at the speaker`, card[2] > 200 && a.n === 256 && !a.bad && !a.tail, { card, ...a });
    }
    await C.ev(`(()=>{const d=document.createElement("div");d.id="t185d";d.textContent="Consejo: una tarjeta en la esquina de abajo";d.style.cssText="position:fixed;right:16px;bottom:16px;width:300px;height:120px;background:#161a20;z-index:50";document.body.appendChild(d);dialog([{who:"Emily",t:"Hoy hay fiesta."}]);return true})()`);
    await size(''); await sleep(700);
    const a2 = await grid(); check('A2 the dialogue box and a corner card are kept clear too', a2.n === 256 && !a2.bad && !a2.tail && await C.ev('!document.getElementById("dlg").hidden'), a2);
    await C.ev('document.getElementById("t185d").remove();dlgOpen=false;document.getElementById("dlg").hidden=true;document.getElementById("dlg")._cb=null;true');
    /* the game's own barks: you below a neighbour at the top left of the screen, so the usual spot is under the goal card */
    for (const ts of ['', 'ts1', 'ts2']) {
      await size(ts);
      const r = await J(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),now=window.__now||(window.__now=Date.now.bind(Date));const n=NPCS.find(n=>n.id==="bell");n.x=P.x-2;n.y=P.y-2;try{clearNav()}catch(_){}
        const cv=document.getElementById("cv"),out={over:[],n:0};let off=(window.__off||0)+40000;window.__off=off;Date.now=()=>now()+off;
        const from=__b.length;for(let i=0;i<60;i++){await w(100);const f=__b.slice(from);if(f.length>8)break}
        const f=__b.slice(from);out.n=f.length;const b=f[f.length-1];out.bark=window.HZ171b&&HZ171b.lastBark;out.b=b&&[b.x,b.y,b.w,b.h].map(Math.round);out.over=b?__over(b):["none"];return JSON.stringify(out)})()`);
      await shot('a_' + (ts || 'default'));
      check(`A3 ${ts || 'default'}: a real bark from a neighbour two steps up and left is fully clear`, r.n > 0 && r.over && !r.over.length, r);
    }
    /* the speaker pacing up and down beside the goal card: the bubble slides, it does not hop back and forth */
    await size('');
    const a4 = await J(`(async()=>{const cv=document.getElementById("cv"),cx=cv.getContext("2d"),raf=()=>new Promise(requestAnimationFrame),t0=performance.now(),hops=[];let p=null,n=0,f=0;
      while((f=performance.now()-t0)<4000){await raf();const x=cv.width*(.14+.12*Math.sin(f/700)),y=cv.height*(.3+.12*Math.sin(f/450));HZbark171b(cx,{id:"h",n:"Abuela Carmen"},x,y,5,cv.width,["Vine a visitarlos a todos.","I came to visit you all."]);const l=HZ185d.last[0],q=[l.x-x,l.y-y];n++;if(p&&Math.hypot(q[0]-p[0],q[1]-p[1])>60)hops.push(Math.round(f));p=q}
      return JSON.stringify({n,hops})})()`);
    check('A4 a speaker pacing beside the goal card for 4 s: at most 3 changes of side, never two within 250 ms', a4.n > 60 && a4.hops && a4.hops.length <= 3 && a4.hops.every((h, i) => !i || h - a4.hops[i - 1] > 250), a4);
    const a5 = await J(`(async()=>{const cx=document.getElementById("cv").getContext("2d"),o=HZ185d;o.begin();HZbark171b(cx,{id:"a",n:"A"},300,300,5,900,["Uno","One"]);o.begin();HZbark171b(cx,{id:"b",n:"B"},700,500,5,900,["Dos","Two"]);o.flush();const mid=window.__b.length;o.flush();return JSON.stringify({drawn:window.__b.length-mid,last:o.last.length})})()`);
    check('A5 the map wrapper installed twice still draws every bubble once, at the very end', a5.drawn === 2 && a5.last === 2, a5);
    await C.ev('Date.now=window.__now;true');

    /* ================= B ================= */
    /* A moved the page's clock forward and back; a toast shown meanwhile would hold the toast queue for minutes, so B starts on a fresh page */
    const excA = C.exc.slice(); await start();
    await size('');
    const H = `const w=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector("#cr170root "+s),T=HZtw172a,H=HZcr170,S=()=>H.state().S,vis=e=>!!(e&&e.getClientRects().length);
      const nud=()=>vis(q(".crn185d")),clear=()=>document.querySelectorAll(".overlay").forEach(o=>o.remove());
      const cmd=()=>S()&&(S().phase==="choose"||(S().phase==="resolve"&&S().nextFoe==null));
      const ans=async ok=>{q('[data-cr="frase"]').click();await w(70);const Q=S().q;q('[data-cr="pick"][data-k="'+Q.opts.findIndex(o=>!!o.ok===ok)+'"]').click();await w(110)};`;
    const b0 = await J(`(async()=>{${H}const g=document.createElement("i");g.style.color="var(--gold)";document.body.appendChild(g);const GOLD=getComputedStyle(g).color;g.remove();H.open();await w(250);H._t.click({dataset:{cr:"pick",id:"tucan"}});await w(250);const s=st.cr170,rows=[],n0=T.sv();n0.path=9;
      const run=async(foe,ev,plan,lv,od)=>{clear();Object.keys(s.own).forEach(k=>{if(k!=="tucan")delete s.own[k]});if(lv)H._t.setLv("tucan",lv);st.hp=maxHP();T.force(ev?{ev,feria:0}:{feria:0});H.fight("wild",{foe:[foe]});await w(160);if(od)S().od=S().odMax-1;
        for(let i=0;i<14&&cmd();i++){st.hp=maxHP();S().hp=S().mh;await w(20);const f=S().f,F=S().foes[f],r={foe:foe[0]+foe[1],ev,i,n:nud(),full:F.hp===F.max,bc:getComputedStyle(q('[data-cr="invitar"]')).borderTopColor,gold:getComputedStyle(q('[data-cr="invitar"]')).borderTopColor===GOLD,en:nud()?q(".crn185d").textContent:""};
          const good=plan[i]!==0;r.right=good;const f0=S().foes.length;await ans(good);r.down=S().foes[f].hp<=0;rows.push(r);if(S().nextFoe!=null)break}};
      await run(["cangrejo",2],null,[]);await run(["titi",3],null,[1,0]);await run(["cangrejo",4],null,[0,1,0]);await run(["titi",2],"luz",[]);await run(["cangrejo",5],"pico",[]);await run(["titi",4],"parche",[]);await run(["cangrejo",3],"aguacero",[1,0]);await run(["titi",6],null,[1,1],3,1);await run(["cangrejo",9],null,[1,1,0],4);
      return JSON.stringify(rows)})()`);
    const rows = Array.isArray(b0) ? b0 : [], rt = rows.filter(r => r.right);
    check('B1 every right answer played out: the line was up before it exactly when it knocked the creature out', rt.length >= 18 && rt.filter(r => r.n).length >= 7 && rt.every(r => r.n === r.down), rows.length ? { right: rt.length, shown: rt.filter(r => r.n).length, wrong: rt.filter(r => r.n !== r.down) } : b0);
    check('B2 not at a full bar here, gold outline on Invitar goes with the line, both languages', rows.length > 0 && rows.some(r => r.full) && rows.every(r => !(r.full && r.n) && r.gold === r.n && (!r.n || (r.en.includes(fx.NUDGE[0]) && r.en.includes(fx.NUDGE[1])))), rows.filter(r => r.n || r.gold).slice(0, 2));
    const b3 = await J(`(async()=>{${H}clear();const s=st.cr170,out={};const low=async()=>{await ans(true);if(cmd()){S().foes[0].hp=1;screen();await w(80)}};
      s.own.cangrejo={caught:1,form:1};T.force({feria:0});H.fight("wild",{foe:[["cangrejo",4]]});await w(160);await low();out.owned=nud();out.ownedHp=S().foes[0].hp;delete s.own.cangrejo;screen();await w(80);out.same=nud();
      s.routes.monte_popa.cleared=true;H.fight("rival");await w(160);await low();out.trainer=nud();out.mode=S().mode;s.routes.monte_popa.cleared=false;return JSON.stringify(out)})()`);
    check('B3 one hit from down: not shown for a creature you own (shown for the same fight once it is not yours), not in a trainer fight', b3.owned === false && b3.ownedHp === 1 && b3.same === true && b3.trainer === false && b3.mode === 'trainer', b3);
    for (const ts of ['', 'ts1', 'ts2']) {
      const tag = ts || 'default'; await size(ts);
      /* the fullest screens: a missed answer (result, foe's hit, the right line) with a twist announced, and a won twist */
      const setup = k => C.ev(`(async()=>{${H}clear();delete st.cr170.own.cangrejo;st.hp=maxHP();T.force({ev:"${k === 'tele' ? 'luz' : 'aguacero'}",feria:0});H.fight("wild",{foe:[["cangrejo",${k === 'tele' ? 6 : 9}]]});await w(200);
        ${k === 'intro' ? 'S().foes[0].hp=1;screen()' : k === 'tele' ? 'await ans(false);S().foes[0].hp=1;screen()' : 'await ans(true);S().foes[0].hp=90;S().foes[0].max=90;q("[data-cr=\\"frase\\"]").click();await w(70);const Q=S().q;q("[data-cr=\\"pick\\"][data-k=\\""+Q.opts.findIndex(o=>o.ok)+"\\"]").click();await w(10);S().foes[0].hp=1;const fl=[...document.querySelectorAll("#cr170root .crmsg.tw172a")].map(e=>e.outerHTML).join("");screen();await w(60);if(fl&&!q(".crmsg.tw172a"))q("#crPanel").insertAdjacentHTML("afterbegin",fl)'};await w(350);return S().phase})()`);
      for (const k of ['intro', 'tele', 'won']) {
        await setup(k); await sleep(250);
        const m = await J(`(()=>{${H}const d=document.scrollingElement,z=parseFloat(getComputedStyle(document.getElementById("view")).zoom)||1,R=e=>e.getBoundingClientRect(),ar=R(q("#crArena")),out={n:nud(),tele:vis(q(".crtele.tw172a")),flash:vis(q(".crmsg.tw172a")),sh:d.scrollHeight,sw:d.scrollWidth,clip:[]};
          const root=document.getElementById("cr170root");root.querySelectorAll(".btn,.crmsg,.crn185d,.crteach170b,.crinfo,.crhd h1").forEach(e=>{if(!vis(e))return;const r=R(e);if(r.bottom>800.5||r.right>1280.5||r.top<0||r.left<0)out.clip.push("off "+e.className+" "+Math.round(r.bottom));if(e.scrollHeight>e.clientHeight+2&&e.clientHeight)out.clip.push("cut "+e.className+" "+e.scrollHeight+">"+e.clientHeight)});
          const I=[...root.querySelectorAll(".crinfo")].map(R);I.forEach(r=>{if(r.bottom>ar.bottom+1||r.top<ar.top-1)out.clip.push("card out of the arena "+Math.round(r.top-ar.top)+" "+Math.round(r.bottom-ar.bottom))});
          const P=R(q("#crPanel"));if(P.bottom>800.5)out.clip.push("panel "+Math.round(P.bottom));if(P.top<ar.bottom-1)out.clip.push("panel over the arena");
          const N=q(".crn185d");if(N){const b=N.querySelector("b"),c=getComputedStyle(b);out.nh=Math.round(R(N).height);out.fs=[...N.children].map(x=>parseFloat(getComputedStyle(x).fontSize)*z);if(getComputedStyle(N.children[1]).display==="none")out.clip.push("no English")}
          out.act=document.activeElement&&document.activeElement.dataset.cr;out.ar=Math.round(ar.height);return JSON.stringify(out)})()`);
        await shot('b_' + tag + '_' + k);
        check(`B4 ${tag}/${k}: the line is up, nothing scrolls or clips, text >= 12 px, focus on Frase`, m.n && (k !== 'tele' || m.tele) && (k !== 'won' || m.flash) && m.sh <= 800 && m.sw <= 1280 && !m.clip.length && m.fs.every(f => f >= 12) && m.act === 'frase', m);
      }
    }
    await size('');

    for (const ts of ['', 'ts1', 'ts2']) {
      await size(ts);
      const m = await J(`(async()=>{${H}clear();delete st.cr170.own.cangrejo;st.hp=maxHP();T.force({feria:0});H.fight("wild",{foe:[["cangrejo",4]]});await w(200);toast("Golpe crítico. +$8 · critical hit, bonus pesos");let t=null;for(let i=0;i<220&&!t;i++){await w(150);t=[...document.querySelectorAll("#toast126 .toast")].find(vis)}
        const r=t&&t.getBoundingClientRect(),hit=[];if(t)document.querySelectorAll("#cr170root .btn,#cr170root .crinfo,#cr170root h1,#cr170root #crPanel").forEach(e=>{if(!vis(e))return;const q=e.getBoundingClientRect();if(q.left<r.right&&q.right>r.left&&q.top<r.bottom&&q.bottom>r.top)hit.push(e.className||e.id||e.tagName)});return JSON.stringify({t:!!t,r:r&&[r.left,r.top,r.right,r.bottom].map(Math.round),hit})})()`);
      check(`B5 ${ts || 'default'}: a toast during a fight covers no button, card or text`, m.t && !m.hit.length && m.r[1] >= 0, m);
    }
    await size('');

    /* ================= C ================= */
    await C.ev('document.querySelectorAll(".overlay").forEach(o=>o.remove());toWorld();true'); await sleep(900);
    const live = await J(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),out=[];for(const id of ["st98_0","st98_7"]){const n=NPCS.find(n=>n.id===id);dlgOpen=false;talkTo(n);await w(250);out.push([document.getElementById("dlgTxt").dataset.full,(document.getElementById("dlgEn")||{}).textContent||""]);dq.length=0;dlgOpen=false;document.getElementById("dlg")._cb=null;document.getElementById("dlg").hidden=true}return JSON.stringify(out)})()`);
    check('C1 talking to the bus helper and the boatman shows the English under the Spanish', live[0] && /Hop on, we've got seats!/.test(live[0][1]) && /We're leaving now!/.test(live[1][1]), live);
    const c = await J(`(()=>{const IN=${JSON.stringify(tables(src))},miss=[],seen=new Set();let n=0,got=[];showLine=function(){got.push(...dq.splice(0));dlgOpen=false;document.getElementById("dlg").hidden=true;document.getElementById("dlg")._cb=null};openScreen=function(){};
      const eng=t=>/\\([A-Z][^()]+[.!?]\\)$| · \\*[a-z]/.test(t)||/\\b(the|you|your|you're|this|that|is|are|of|and|it|what|good|listen|hi|hey|welcome|here|there|ready|runs|keeps|honk|mrrp|mrow|easy|more|all|gremlin|battery|remember)\\b/i.test(t);
      const put=()=>{got.splice(0).forEach(l=>{if(seen.has(l.t))return;seen.add(l.t);n++;const e=HZGL.line(l.t);if((!e&&!eng(l.t))||/^(Listen to this line|Here is an example|That's how they say it here)/.test(e))miss.push(l.t)})};
      const say=(who,t)=>{dialog([{who,t}]);put();for(const f of [2,3]){const v=HZcosteno(t,f);if(v!==t){dialog([{who,t:v}]);put()}}};
      IN.forEach(t=>say("Prueba",t));NPCS.forEach(x=>(x.lines||[]).forEach(t=>say(x.n,t)));const lines=NPCS.reduce((a,x)=>a+(x.lines||[]).length,0);SIGNS.forEach(x=>say("Letrero",x.t));Object.keys(PETS).forEach(k=>{for(let i=0;i<8;i++)say(PETS[k].n,petLine(k))});
      mode="world";for(let r=0;r<3;r++)NPCS.forEach(x=>{if(/^b129/.test(x.id))return;try{talkTo(x)}catch(e){miss.push("ERR "+x.id+" "+e)}put()});
      return JSON.stringify({n,lines,npcs:NPCS.length,miss:miss.length,first:miss.slice(0,20)})})()`);
    check('C2 every line has English: all NPCS lines, the other callers of dialog(), and three rounds of talking to everyone', c.n > 500 && c.npcs > 50 && c.miss === 0, c);
    check('X1 no page errors', !excA.length && !C.exc.length, C.exc.slice(0, 3));
  } catch (e) { check('live run', false, String(e && e.stack || e)) } finally { C.close() }
  done();
})();
