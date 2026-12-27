/* fx184w_test: patch contract on a small page, static checks on a built page, then a headless run (tools/cdp150.js) that opens each
   screen and listens: every start of a clip is logged with what was already sounding and what was cut short.
   Usage: node tools/fx184w_test.js <page.html> [port]   (default port 9399) */
const fs = require('fs'), path = require('path');
const X = require('./fx184w.js'), W = require('./fx183w.js');
const file = process.argv[2];
if (!file) { console.log('usage: node tools/fx184w_test.js <page.html> [port]'); process.exit(2) }
const PORT = +(process.argv[3] || 9399);
const ok = [], fail = [];
const check = (n, c, d) => { (c ? ok : fail).push(n); console.log((c ? 'ok   ' : 'FAIL ') + n + (c || d === undefined ? '' : '  ' + JSON.stringify(d).slice(0, 700))) };
const cnt = (s, a) => s.split(a).length - 1;
const Q = JSON.stringify;
const L = X.lines(), own = L.filter(e => e.id !== X.TACHI_ID), tachi = L.find(e => e.id === X.TACHI_ID);
const byText = t => (L.find(e => e.text === t) || {}).file;

/* ---- patch contract on a small page ---- */
{
  const src = fs.readFileSync(path.join(__dirname, 'fx184w.js'), 'utf8');
  check('P1 no Math.random in the step', !/Math\.random/.test(src));
  const fake = () => 'QUJD'.repeat(400);
  const lines = [{ id: 'T1', text: 'Uno.', file: 'W184_9_001.mp3', voice: 'BkyWsgIYNaGfKkrc5JgH', speaker: 'Diácono Esteban', where: 'x' },
    { id: 'T2', text: 'Dos.', file: 'W184_9_002.mp3', voice: 'Mj3DqkaO7pGoLz6e6049', speaker: 'player', where: 'x' },
    { id: X.TACHI_ID, text: X.TACHI_ES, file: 'W184_9_003.mp3', voice: 'aYQAm4rWuigkeuRA5i92', speaker: 'Tía Tachi', where: 'Islas' }];
  const page = '<html><head>' + W.MARK + '</head><body>' + X.TAG('F001.mp3') + 'QUJD</script>\n<script>' + X.LOAD_A + '"F001.mp3"' + X.LOAD_B +
    'VMAP={' + Q(X.TACHI_ES) + ':["V_me4_h.mp3",22.64,25.12]' + X.VM_A + '\nwindow.HZplaySeq=playSeq;\n' +
    'const VL47=([["Uno.","","Y4HwpMNrBWN5dFKi5Lw8"]]).filter(x=>VMAP[x[0]]);\nwindow.TZ72={"BARK": {}, "FV": {"F001.mp3": "K"}};\n' +
    X.ISL_A + '{"islands":[{"lines":[{"s":"Ta",' + X.ISL_FROM + '"Very well."}]}]};\n' + X.FIX[0][0] + '\n' + Q(X.OLD) + '\n' + X.PLAY.map(p => p[0]).join('\n') + '\nshow("Uno.","Dos.")</script></body></html>';
  const lg = {}, out = X.patch(page, { lines, b64: fake, log: lg });
  check('P2 small page: tags, voice map, loader, FV letters (M for the deacon), VL47 voice, Tía Tachi\'s own key, screen edits, text',
    cnt(out, X.MARK) === 1 && cnt(out, X.TAG('W184_9_001.mp3')) === 1 && out.includes('"Uno.":["W184_9_001.mp3",0,null]') && out.includes('"FV": {"F001.mp3": "K", "W184_9_001.mp3": "M", "W184_9_003.mp3": "T"}}') &&
    out.includes('["Uno.","","BkyWsgIYNaGfKkrc5JgH"]') && out.includes(X.LOAD_A + '"F001.mp3","W184_9_001.mp3","W184_9_002.mp3","W184_9_003.mp3"' + X.LOAD_B) &&
    out.includes('Object.defineProperty(VMAP,' + Q(X.TACHI_KEY) + ',{value:["W184_9_003.mp3",0,null]});') && out.includes(X.ISL_TO) && lg.play === X.PLAY.length && !out.includes(X.OLD) && cnt(out, X.NEW) === 2, lg);
  const thr = (p, re, o) => { try { X.patch(p, Object.assign({ lines, b64: fake }, o)); return false } catch (e) { return re.test(e.message) } };
  check('P3 refuses to apply twice', thr(out, /already applied/));
  check('P4 throws on a missing anchor and without fx183w', thr(page.replace('function barks(){', 'function barks2(){'), /anchor matched 0x/) && thr(page.replace(W.MARK, ''), /needs fx183w/));
  check('P5 refuses a text that already has a clip', thr(page.replace('VMAP={', 'VMAP={"Uno.":["O1.mp3",0,1],'), /already has/));
  check('P6 the manifests give 109 lines, each in its speaker\'s cast voice, one clip per text', L.length === 109 && new Set(L.map(e => e.text)).size === 109 && new Set(L.map(e => e.file)).size === 109, L.length);
}

/* ---- static checks ---- */
const full = fs.readFileSync(file, 'utf8');
const tagN = {}, tagD = {}, hashOf = {};
const fnv = b => { let h = 2166136261; for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 16777619) >>> 0; return b.length + '.' + h };
const s = full.replace(/<script type="text\/x-hz-audio" data-f="([^"]+)">([^<]*)<\/script>/g, (m, f, d) => { tagN[f] = (tagN[f] || 0) + 1; tagD[f] = d; hashOf[fnv(Buffer.from(d, 'base64'))] = f; return '' });
{
  check('S1 marker present', cnt(s, X.MARK) === 1);
  const bad = [];
  for (const e of L) if (tagN[e.file] !== 1 || !Buffer.from(tagD[e.file], 'base64').equals(fs.readFileSync(path.join(X.DIR, e.file)))) bad.push(e.file);
  check('S2 one audio tag per clip, bytes equal the audio/v184 file', !bad.length, bad);
  const li = s.indexOf(X.LOAD_A), keys = JSON.parse('[' + s.slice(li + X.LOAD_A.length, s.indexOf(X.LOAD_B, li)) + ']');
  check('S3 the loader lists each clip once', L.every(e => keys.filter(k => k === e.file).length === 1));
  const vm = own.filter(e => cnt(s, Q(e.text) + ':[' + Q(e.file) + ',0,null]') !== 1 || cnt(s, Q(e.text) + ':["') !== 1).map(e => e.id);
  check('S4 each text has exactly one voice-map entry, pointing at its clip', !vm.length, vm);
  const mutes = [];
  for (const m of s.matchAll(/const (MUTE\w*)=\[([\s\S]*?)\];/g)) { try { mutes.push(...JSON.parse('[' + m[2] + ']')) } catch (_) { } }
  for (const m of s.matchAll(/\(function\(\)\{try\{const V=window\.HZvm88;if\(V\)(\[[^\]]*\])\.forEach/g)) { try { mutes.push(...JSON.parse(m[1])) } catch (_) { } }
  check('S5 no recorded text is on a mute list', mutes.length >= 25 && !L.some(e => mutes.includes(e.text)), mutes.length);
  check('S6 Señora Inés asks about the family; the old words and their English are gone', cnt(s, X.OLD) === 0 && cnt(s, Q(X.NEW)) >= 3 && cnt(s, "Have you met Emily's parents yet?") === 0 && cnt(s, X.FIX[0][1]) === 1);
  const seenN = t => { const esc = Q(t).slice(1, -1); return esc === t ? cnt(s, t) : cnt(s, t) + cnt(s, esc) };
  const shown = L.filter(e => seenN(e.text) < 2).map(e => e.id);
  check('S7 every recorded text is on a screen besides its voice-map key', !shown.length, shown);
  const fa = s.indexOf(X.FV_A), FV = JSON.parse('{' + s.slice(fa + X.FV_A.length, s.indexOf(X.FV_B, fa)) + '}');
  check('S8 TZ72.FV: each clip under its voice letter (none for the player)', L.every(e => (X.VOICES[e.voice].fv || undefined) === FV[e.file]));
  check('S9 the player keeps «' + X.TACHI_ES + '» (V_me4_h.mp3); Tía Tachi\'s Islas line has clip:true and its own key', cnt(s, Q(X.TACHI_ES) + ':["V_me4_h.mp3",22.64,25.12]') === 1 && cnt(s, X.ISL_TO) === 1 && s.includes('Object.defineProperty(VMAP,' + Q(X.TACHI_KEY) + ',{value:[' + Q(tachi.file) + ',0,null]})'));
  const nap = { nelly: 'VB398', chepe: 'VB399', yeison: 'VB400', dionisia: 'VB401' };
  const ni = s.indexOf('S153_NAPA={'), N = s.slice(ni, s.indexOf('};', ni));
  check('S10 the four ñapa clips say the ñapa sentences of their stalls', Object.keys(nap).every(k => { const t = L.find(e => e.id === nap[k]).text; const i = N.indexOf(k + ':['); return i >= 0 && N.slice(i, i + 200).includes(Q(t)) }));
  check('S11 every new tag fits the AppImage splitter pattern', L.every(e => /^[A-Za-z0-9+/=]+$/.test(tagD[e.file] || '')));
}

/* ---- headless ---- */
(async () => {
  const { launch } = require('./cdp150.js');
  const C = await launch(PORT);
  try {
    await C.load(file, {});
    for (let i = 0; i < 80; i++) { if (await C.ev('!!(window.HZ169fok&&window.HZcr170&&window.HZtw172a&&window.HZisl175a&&window.HZshop132_test)')) break; await C.sleep(500) }
    await C.sleep(2500);
    const J = async (e, ms) => { const r = await C.ev(e, ms || 240000); try { return JSON.parse(r) } catch (_) { return r } };
    /* clips run four times as fast here, so the run stays short. The log: each start of a clip, whether another clip was sounding, and each clip stopped before its end */
    await C.ev(`(()=>{const P=HTMLMediaElement.prototype,o=P.play,z=P.pause,all=new Set();window.__pl=[];window.__cut=[];
      P.play=function(){try{const a=this,over=[...all].some(x=>x!==a&&!x.paused&&!x.ended);all.add(a);__pl.push({u:a.src,over,t:performance.now()});a.playbackRate=4}catch(_){}return o.apply(this,arguments)};
      P.pause=function(){try{if(!this.paused&&!this.ended&&this.currentTime>0&&(!isFinite(this.duration)||this.currentTime<this.duration-.12))__cut.push({u:this.src,at:this.currentTime,d:this.duration})}catch(_){}return z.apply(this,arguments)};
      const m={};window.__sz=async u=>{if(m[u])return m[u];const b=new Uint8Array(await (await fetch(u)).arrayBuffer());let h=2166136261;for(let i=0;i<b.length;i++)h=Math.imul(h^b[i],16777619)>>>0;return m[u]=b.length+"."+h};
      window.hush=async()=>{for(const a of all)if(!a.paused)z.call(a);await w(520)};
      window.until=async(f,ms)=>{const t=performance.now();while(performance.now()-t<ms&&!f())await w(40)};
      window.w=ms=>new Promise(r=>setTimeout(r,ms));
      window.quiet=async(max)=>{const t=performance.now();await w(150);while(performance.now()-t<(max||9000)&&(HZv184w.busy()||HZv184w.chaining()))await w(100)};
      window.take=async()=>{const p=[],c=[];for(const x of __pl.splice(0))p.push({n:await __sz(x.u),over:x.over});for(const x of __cut.splice(0))c.push({n:await __sz(x.u),at:x.at,d:x.d});return {p,c}};
      try{st.prog.voice=true;st.ftue&&(st.ftue.done=true)}catch(_){}return 1})()`);
    const name = r => { const f = n => hashOf[n] || '?' + n; return { play: ((r && r.p) || []).map(x => f(x.n)), over: ((r && r.p) || []).filter(x => x.over).map(x => f(x.n)), cut: ((r && r.c) || []).map(x => f(x.n) + '@' + (+x.at).toFixed(1)) } };

    const v = await J(`JSON.stringify(${Q(own.map(e => e.text))}.map(t=>HZvm88[t]||null))`);
    check('H1 HZvm88 resolves all 108 texts to their clips; Tía Tachi\'s key resolves but no text search sees it', Array.isArray(v) && own.every((e, i) => Q(v[i]) === Q([e.file, 0, null])) &&
      await C.ev(`JSON.stringify(HZvm88[${Q(X.TACHI_KEY)}])===${Q(Q([tachi.file, 0, null]))}&&!Object.keys(HZvm88).includes(${Q(X.TACHI_KEY)})&&HZvm88[${Q(X.TACHI_ES)}][0]==="V_me4_h.mp3"`));
    const dec = await J(`(async()=>{const out=[];for(const t of ${Q(Object.values(Object.fromEntries(L.map(e => [e.voice, e.id === X.TACHI_ID ? X.TACHI_KEY : e.text]))))}){__pl.length=0;HZplayLine(t);await w(700);let d=0;try{const ab=await (await fetch(__pl[0].u)).arrayBuffer();d=(await new OfflineAudioContext(1,44100,44100).decodeAudioData(ab)).duration}catch(_){d=-1}out.push([t,d])}await quiet();await take();return JSON.stringify(out)})()`);
    check('H2 a sample of each voice plays and decodes (0.5-20 s)', Array.isArray(dec) && dec.length === new Set(L.map(e => e.voice)).size && dec.every(x => x[1] > .5 && x[1] < 20), dec);

    /* map NPC talk: the real dialogue box, every line of each neighbour */
    const talk = await J(`(async()=>{const T=${Q(L.filter(e => /^World map NPC/.test(e.where)).map(e => [e.where.match(/id (\w+)/)[1], e.text]))};const out=[];
      const dl=document.getElementById("dlg");
      for(const id of [...new Set(T.map(x=>x[0]))]){const n=NPCS.find(x=>x.id===id),L=T.filter(x=>x[0]===id).map(x=>x[1]);toWorld();await hush();await take();
        dialog(n.lines.map(t=>({who:n.n,t})));const shown=[];
        for(let i=0;i<n.lines.length&&!dl.hidden;i++){shown.push(document.getElementById("dlgTxt").dataset.full);const c0=__pl.length;await until(()=>__pl.length>c0,1500);await w(60);if(i<n.lines.length-1)showLine()}
        const r=await take();r.id=id;r.shown=shown.filter(t=>L.includes(t)).length;r.want=L.length;out.push(r);if(!dl.hidden){dl._cb=null;let g=0;while(!dl.hidden&&g++<9)showLine()}}
      return JSON.stringify(out)})()`);
    const tk = Array.isArray(talk) ? talk.map(r => { const f = L.filter(e => new RegExp('NPCS id ' + r.id + '\\)').test(e.where)).map(e => e.file), g = name(r); return { id: r.id, shown: r.shown === r.want, once: f.every(x => g.play.filter(p => p === x).length === 1), over: g.over.length } }) : [];
    check('H3 map NPC talk: ' + tk.length + ' neighbours, each recorded line shows in the dialogue box and is heard once, never over another', tk.length === new Set(L.filter(e => /^World map NPC/.test(e.where)).map(e => e.where)).size && tk.every(r => r.shown && r.once && !r.over), Array.isArray(talk) ? tk.filter(r => !(r.shown && r.once && !r.over)) : talk);
    const real = await J(`(async()=>{toWorld();await quiet();await take();const n=NPCS.find(x=>x.id==="grant");talkTo(n);await w(900);const dl=document.getElementById("dlg");const o={open:!dl.hidden,txt:document.getElementById("dlgTxt").dataset.full};let g=0;
      while(!dl.hidden&&g++<14){showLine();await w(60)}await w(200);o.page=!!document.querySelector("#view .fr161q");await quiet(12000);await w(300);const r=await take();return JSON.stringify(Object.assign(o,r))})()`);
    const rn = name(real), oq = byText('«Me duele la cabeza»: apréndetela antes de que la necesites.');
    check('H4 the whole way: talk to Enfermera Paola on the map, then her page opens and her page line is heard once, over nothing', real.open && real.page && rn.play.filter(x => x === oq).length === 1 && !rn.over.length, { real, rn });

    /* Amigos page */
    const fr = L.filter(e => /^Amigos page/.test(e.where)).map(e => [e.where.match(/\((\w+)\)/)[1], e.text, e.file]);
    const am = await J(`(async()=>{const out=[];for(const [id,t] of ${Q(fr)}){toWorld();await hush();await take();frNow=NPCS.find(x=>x.id===id);frQuiz=null;openScreen(renderFriend);await until(()=>__pl.length,2500);renderFriend();await w(250);
        const q=document.querySelector("#view .fr161q");const r=await take();r.id=id;r.shown=!!q&&q.textContent.includes(t);out.push(r)}toWorld();await hush();return JSON.stringify(out)})()`, 400000);
    const ab = Array.isArray(am) ? am.map((r, i) => Object.assign({ id: r.id, shown: r.shown, want: fr[i][2] }, name(r))).filter(r => !(r.shown && r.play.length === 1 && r.play[0] === r.want && !r.over.length)) : am;
    check('H5 Amigos: the ' + fr.length + ' neighbour lines are heard on their own page, once (a redraw of the page adds nothing)', Array.isArray(am) && am.length === fr.length && !ab.length, ab);

    /* picó */
    const pc = await J(`(async()=>{toWorld();await quiet();await take();const T=HZshop132_test,s=T.s132shS();if(!s.own.includes("pico"))s.own.push("pico");s.day.pico=null;const out=[];out.push(T.s132shPicoStart());
      for(let i=0;i<3;i++){await w(700);out.push(document.querySelector(".s132shline span").textContent);await quiet();if(i<2)document.querySelector('[data-s132a="pico"]').click()}const r=await take();r.out=out;return JSON.stringify(r)})()`);
    const pn = name(pc), pw = L.filter(e => /picó crowd/.test(e.where)).map(e => e.file);
    check('H6 Tu rincón: the three crowd shouts are heard one per screen, once each', Q(pn.play) === Q(pw) && !pn.over.length && !pn.cut.length, { pn, out: pc && pc.out });

    /* dominó: play a while, note each new line on the table */
    const dm = await J(`(async()=>{toWorld();await quiet();await take();startDom();const said=[];let last="",seen=0,now=()=>{const b=document.querySelector("#view .dm-say b");return b?b.textContent:""};const t0=performance.now();
      while(performance.now()-t0<14000){const t=now();if(t&&t!==last){last=t;said.push(t);seen=performance.now()}
        if(performance.now()-seen>600&&!HZv184w.busy()){const b=document.getElementById("dmL")||document.getElementById("dmDraw")||document.getElementById("dmPass")||document.getElementById("dmNext")||document.querySelector(".dm-hand .dm-tile:not([disabled])");if(b)b.click()}await w(60)}
      /* no more moves: keep reading the table until he has nothing left to say */
      for(let still=performance.now(),end=still+20000;performance.now()-still<1500&&performance.now()<end;await w(40)){const t=now();if(t&&t!==last){last=t;said.push(t);still=performance.now()}if(HZv184w.busy())still=performance.now()}
      await quiet();const r=await take();r.said=said;toWorld();return JSON.stringify(r)})()`);
    const dn = name(dm), dl = ((dm && dm.said) || []).map(byText), dj = L.filter(e => /^Dominó/.test(e.where)).map(e => e.file);
    check('H7 dominó: Jairo\'s first line is the welcome, every new line on the table is heard in order, whole, never over another (' + dn.play.length + ' lines)', dn.play.length >= 4 && dn.play[0] === byText('Siéntese, sobrino. Le enseño a jugar como un costeño.') &&
      Q(dn.play.filter((x, i) => x !== dn.play[i - 1])) === Q(dl.filter((x, i) => x !== dl[i - 1])) && dn.play.every(x => dj.includes(x)) && !dn.over.length && !dn.cut.length, { dn, said: dm && dm.said });

    /* El Director barks: move the clock past the 25 s rest between barks */
    const bk = await J(`(async()=>{toWorld();const out=[];const D0=Date.now;let sh=0;Date.now=()=>D0()+sh;const W=NPCS.filter(n=>["marsh","hayes","tate","bell","kennel","shah"].includes(n.id));
      const POS=[P.x,P.y];const home=W.map(n=>[n.x,n.y]);
      try{for(let i=0;i<7;i++){const n=W[i%W.length];P.x=n.x+1;P.y=n.y;await hush();await take();sh+=700000;await until(()=>__pl.length,2600);await w(400);const r=await take();out.push(r)}}finally{Date.now=D0;P.x=POS[0];P.y=POS[1]}return JSON.stringify(out)})()`);
    const bw = L.filter(e => /^El Director/.test(e.where)).map(e => e.file), bn = Array.isArray(bk) ? bk.map(name) : [];
    const heard = bn.flatMap(x => x.play);
    check('H8 El Director: barks next to a woman of the barrio are heard on the map, one at a time (' + heard.length + ' heard, ' + new Set(heard).size + ' different)', heard.length >= 3 && heard.every(x => bw.includes(x)) && bn.every(x => x.play.length <= 1 && !x.over.length), bk && bk.length ? bn : bk);

    /* twists and visitors: the right reply in the player's voice, then the answer */
    const V = `const q=s=>document.querySelector("#cr170root "+s);const T=HZtw172a,H=HZcr170;const right=async()=>{q('[data-cr="frase"]').click();await w(150);const Q=H.state().S.q;q('[data-cr="pick"][data-k="'+Q.opts.findIndex(o=>o.ok)+'"]').click();await w(220)};`;
    const evs = { aguacero: "¡Métete pa' dentro, rápido!", luz: 'Tranquilo, que ya mismo vuelve.', pico: '¡Erda, qué bacano!' };
    const winF = t => { const m = s.match(new RegExp(Q(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ':\\["([^"]+)"')); return m ? m[1] : '' };
    const answer = { aguacero: '¡Se salvaron del aguacero!', luz: '¡Volvió la luz y el rival quedó encandilado!', pico: '¡Eso, a gozar!', paisa: '¡Ay, tan querido! Mil gracias, pues.', tintera: 'Tome, mi amor. Este se lo regalo.', eusebio: '¡Eso! Sigue el caminito de piedras y la encuentras.' };
    const ansFile = {}; for (const k in answer) { const f = winF(answer[k]); ansFile[k] = f; }
    await J(`(async()=>{${V}toWorld();H.open();await w(400);const b=q('[data-cr="pick"][data-id="tucan"]');H._t.click({dataset:{cr:"pick",id:"tucan"}});await w(300);return 1})()`);
    const tw = {};
    for (const k in evs) {
      const r = await J(`(async()=>{${V}T.force({ev:"${k}",feria:0});H.fight("wild");await w(450);await right();await w(300);q('[data-cr="frase"]').click();await w(250);const S1=H.state().S,ev=S1.q&&S1.q.ev172;await quiet();await take();
        q('[data-cr="pick"][data-k="'+S1.q.opts.findIndex(o=>o.ok)+'"]').click();await quiet(14000);await w(300);const r=await take();r.ev=ev;return JSON.stringify(r)})()`);
      const g = name(r); tw[k] = { ev: r && r.ev, play: g.play, ok: r && r.ev === k && g.play.length === 2 && g.play[0] === byText(evs[k]) && g.play[1] === ansFile[k] && !g.over.length && !g.cut.length, cut: g.cut };
    }
    check('H9 twists aguacero, luz, picó: the player\'s right reply is heard whole, then the answer to it, once each', Object.values(tw).every(x => x.ok), tw);
    const pr = await J(`(async()=>{${V}H.state().S=null;const rt=st.cr170.routes.monte_popa;rt.cleared=true;rt.n=5;T.sv().visit=null;H.route();await w(300);H.fight("leader");await w(500);await right();q('[data-cr="frase"]').click();await w(250);const S1=H.state().S,ev=S1.q&&S1.q.ev172;await quiet();await take();
      q('[data-cr="pick"][data-k="'+S1.q.opts.findIndex(o=>o.ok)+'"]').click();await quiet(14000);await w(300);const r=await take();r.ev=ev;return JSON.stringify(r)})()`);
    const pf = winF('¡Ajá! Usted sí está pilas.');
    const pg = name(pr);
    check('H10 Seño Yolanda\'s price twist: «Tome, diez mil.» in the player\'s voice, then her answer', pr.ev === 'precio' && pg.play.length === 2 && pg.play[0] === byText('Tome, diez mil.') && pg.play[1] === pf && !pg.over.length, { pr, pg });
    const vis = {};
    for (const [k, t] of [['paisa', 'Siga derecho y voltee a la izquierda.'], ['tintera', 'Sí, regáleme uno, por favor.'], ['eusebio', 'La hicotea']]) {
      const r = await J(`(async()=>{${V}const o=document.getElementById("tw172aDlg");if(o)o.remove();T.sv().visit={id:"${k}"${k === 'eusebio' ? ',talk:2' : ''}};H.state().S=null;H.route();await w(500);await quiet();await take();const d=document.getElementById("tw172aDlg");
        d.querySelector('[data-tw="ans"][data-k="0"]').click();await quiet(14000);await w(300);const r=await take();const c=d.querySelector('[data-tw="close"]');if(c)c.click();return JSON.stringify(r)})()`);
      const g = name(r); vis[k] = { play: g.play, cut: g.cut, ok: g.play.length === 2 && g.play[0] === byText(t) && g.play[1] === ansFile[k] && !g.over.length && !g.cut.length };
    }
    check('H11 visitors: the right reply in the player\'s voice, then the visitor\'s answer, once each', Object.values(vis).every(x => x.ok), vis);
    const miss = await J(`(async()=>{${V}T.sv().visit={id:"paisa"};H.state().S=null;H.route();await w(500);await quiet();await take();document.getElementById("tw172aDlg").querySelector('[data-tw="ans"]:not([data-k="0"])').click();await quiet();const r=await take();const c=document.querySelector('#tw172aDlg [data-tw="close"]');if(c)c.click();return JSON.stringify(r)})()`);
    check('H12 a wrong reply is not spoken in the player\'s voice', !name(miss).play.some(x => L.some(e => x === e.file)) && name(miss).play.length === 1, name(miss));

    /* La Tienda: the fifth purchase brings the ñapa */
    const nap = await J(`(async()=>{toWorld();const T=HZshop132_test,N=HZshop153_test.S153_NAPA,out={};const stock=T.S132SH_BY.mojarra;for(const k of Object.keys(N)){const s=T.s132shS();st.cash=9999;s.buy[k]=4;s.bag[N[k][0]]=0;
        const it=T.S132SH_ITEMS.find(x=>x.st===k&&x.id!==N[k][0]&&T.s132shCheck(x.id).ok);if(!it){out[k]={no:1};continue}T.s132shAct("stall",k);await w(500);await quiet();if(!T.s132shStartEx(it.id)){out[k]={nostart:it.id};continue}await w(600);await quiet();await take();
        const E=T.S132SH.ex;T.s132shPick(E.fr.opts.findIndex(o=>o.ok));await w(500);const shown=document.getElementById("view").textContent.includes(N[k][1]);await quiet(14000);await w(300);const r=await take();r.shown=shown;r.stock=T.s132shInStock(T.S132SH_BY[N[k][0]]);r.first=T.S132SH_V[k].ok[0];out[k]=r;T.s132shExDone();await w(200)}return JSON.stringify(out)})()`);
    const nb = {}; for (const k of ['nelly', 'chepe', 'yeison', 'dionisia']) {
      const r = nap && nap[k], g = name(r), f = byText(L.find(e => e.id === { nelly: 'VB398', chepe: 'VB399', yeison: 'VB400', dionisia: 'VB401' }[k]).text);
      nb[k] = { shown: r && r.shown, stock: r && r.stock, play: g.play, over: g.over, cut: g.cut, ok: !!r && (r.shown ? g.play.length === 2 && g.play[1] === f && !g.over.length && !g.cut.length : r.stock === false && !g.play.some(x => x === f)) };
    }
    check('H13 La Tienda: when the ñapa sentence is on screen it is heard after the vendor\'s reply, once (' + Object.keys(nb).filter(k => nb[k].shown).join(', ') + ')', Object.values(nb).every(x => x.ok) && Object.values(nb).filter(x => x.shown).length >= 3, { nb, nap: nap && !nap.nelly ? nap : undefined });

    /* Islas · Preguntas: Tía Tachi in her own voice */
    const is = await J(`(async()=>{toWorld();await quiet();const D=HZisl175a.data.islands,n=D.findIndex(x=>x.id==="preguntas");HZisl175a.open();await w(400);document.querySelector('[data-a175a=isl][data-n="'+n+'"]').click();await w(300);
      const k=D[n].lines.findIndex(l=>l.es===${Q(X.TACHI_ES)});for(let i=0;i<k-1;i++){document.querySelector("#isl175a .pr175a").click();await w(120)}await w(300);await quiet();await take();document.querySelector("#isl175a .pr175a").click();await w(500);
      const txt=document.getElementById("isl175a").textContent.includes(${Q(X.TACHI_ES)}),key=document.getElementById("isl175a").textContent.includes("· Tía Tachi");await quiet();const r=await take();r.txt=txt;r.key=key;HZplayLine(${Q(X.TACHI_ES)});await w(500);r.p2=(await take()).p;return JSON.stringify(r)})()`);
    const ig = name(is);
    check('H14 Islas: «' + X.TACHI_ES + '» is heard once in Tía Tachi\'s clip; the same words elsewhere still play the player\'s clip', is.txt && !is.key && ig.play.length === 1 && ig.play[0] === tachi.file && is.p2.length === 1 && hashOf[is.p2[0].n] === 'V_me4_h.mp3', { is, ig });

    const off = await J(`(async()=>{await quiet();st.prog.voice=false;await take();toWorld();frNow=NPCS.find(x=>x.id==="marsh");openScreen(renderFriend);await w(500);startDom();await w(1500);const moved=document.querySelector(".dm-say b").textContent;const r=await take();st.prog.voice=true;toWorld();r.moved=moved;return JSON.stringify(r)})()`);
    check('H15 with voices off nothing is spoken and dominó still runs', off.p.length === 0 && !!off.moved, off);
    check('H16 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
  } finally { C.close() }
  console.log(`\nfx184w_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.log('FAIL headless: ' + e.message); process.exit(1) });
