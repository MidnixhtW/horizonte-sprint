/* fx181t_test: static checks on a built page, then a headless run (tools/cdp150.js, port 9396).
   Usage: node tools/fx181t_test.js <page.html> [port] */
const fs = require('fs'), path = require('path');
const X = require('./fx181t.js');
const file = process.argv[2];
if (!file) { console.log('usage: node tools/fx181t_test.js <page.html> [port]'); process.exit(2) }
const PORT = +(process.argv[3] || 9396);
const ok = [], fail = [];
const check = (n, c, d) => { (c ? ok : fail).push(n); console.log((c ? 'ok   ' : 'FAIL ') + n + (c || d === undefined ? '' : '  ' + JSON.stringify(d).slice(0, 400))) };
const cnt = (s, a) => s.split(a).length - 1;
const Q = JSON.stringify;

/* ---- patch contract ---- */
{
  const src = fs.readFileSync(path.join(__dirname, 'fx181t.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  check('P1 no Math.random in the step', !/Math\.random/.test(src));
  const fake = 'QUJD'.repeat(400);
  const fixture = '<html><head></head><body>' + X.swaps(fake).map(e => e[0]).join('\n') + '</body></html>';
  const out = X.patch(fixture, fake);
  check('P2 every anchor applies once', out.includes(X.MARK) && X.swaps(fake).every(e => cnt(out, e[1]) === 1));
  let twice = false; try { X.patch(out, fake) } catch (e) { twice = /already/.test(e.message) } check('P3 refuses to apply twice', twice);
  let miss = false; try { X.patch('<html><head></head><body>' + X.swaps(fake).slice(1).map(e => e[0]).join('\n') + '</body></html>', fake) } catch (e) { miss = /anchor matched 0x/.test(e.message) }
  check('P4 throws on a missing anchor', miss);
  const re = new RegExp(X.swaps(fake)[5][1].slice(4).replace(/\/i$/, ''), 'i');
  check('P5 fx159a rule still matches the question in old and new words', re.test(X.NEW) && re.test(X.OLD) && /cristo ha resucitado/i.test('¡Cristo ha resucitado!') && re.test('¡Cristo ha resucitado!'));
}

/* ---- static checks on the built page ---- */
const s = fs.readFileSync(file, 'utf8');
/* fx182v (runs right after fx181t) re-voices this line: T182_01.mp3 in Grandma Aurora's voice replaces T_tachi1.mp3,
   whose tag and loader key it drops. With its marker on the page the clip checks expect the fx182v clip; without it, fx181t's. */
const V182 = s.includes('<meta name="fx182v" content="applied">');
let CLIP = X.CLIP, VOICE = X.VOICE, MP3 = X.MP3, VNAME = 'Iris My Love';
if (V182) {
  const T = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'audio', 'v182', 'tachi_manifest.json'), 'utf8')).filter(e => e.text === X.NEW);
  check('V0 fx182v page: audio/v182/tachi_manifest.json has one ok T182_01.mp3 entry for the new text, voice Grandma Aurora, replacing ' + X.CLIP,
    T.length === 1 && T[0].status === 'ok' && T[0].file === 'T182_01.mp3' && T[0].voice === 'aYQAm4rWuigkeuRA5i92' && T[0].old_file === X.CLIP, T);
  CLIP = 'T182_01.mp3'; VOICE = 'aYQAm4rWuigkeuRA5i92'; MP3 = path.join(__dirname, '..', 'audio', 'v182', CLIP); VNAME = 'Grandma Aurora';
}
console.log('clip under test: ' + CLIP + (V182 ? ' (fx182v applied)' : ' (fx181t alone)'));
const mp3 = fs.readFileSync(MP3);
{
  check('S1 marker present', cnt(s, X.MARK) === 1);
  const esc = CLIP.replace(/\./g, '\\.');
  const m = s.match(new RegExp('<script type="text\\/x-hz-audio" data-f="' + esc + '">([^<]*)<\\/script>', 'g')) || [];
  const b = m.length === 1 ? m[0].replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '') : '';
  check('S2 one audio tag data-f="' + CLIP + '", bytes equal ' + path.relative(path.join(__dirname, '..'), MP3).replace(/\\/g, '/'), m.length === 1 && Buffer.from(b, 'base64').equals(mp3), { tags: m.length });
  check('S3 the tag fits the AppImage splitter pattern', /<script type="text\/x-hz-audio" data-f="([^"]+)">([^<]*)<\/script>/.exec(m[0] || '') !== null);
  if (!V182) check('S4 loader key listed once', cnt(s, '"ci36.mp3","T_tachi1.mp3"]),cache={};') === 1);
  else {
    const la = 'const VAUD=(()=>{const keys=new Set([', li = s.indexOf(la), lj = li < 0 ? -1 : s.indexOf(']),cache={};', li);
    const keys = li >= 0 && lj > li && cnt(s, la) === 1 ? JSON.parse('[' + s.slice(li + la.length, lj) + ']') : null;
    check('S4 loader key T182_01.mp3 listed once; T_tachi1.mp3 tag and loader key gone (fx182v)', keys && keys.filter(k => k === CLIP).length === 1 && keys.indexOf(X.CLIP) < 0
      && cnt(s, '<script type="text/x-hz-audio" data-f="' + X.CLIP + '">') === 0 && cnt(s, X.CLIP) === 0, keys ? { t182: keys.filter(k => k === CLIP).length, tachi1Refs: cnt(s, X.CLIP) } : 'no loader list');
  }
  check('S5 voice-map entry for the new text', cnt(s, Q(X.NEW) + ':[' + Q(CLIP) + ',0,null]') === 1 && cnt(s, Q(X.NEW) + ':["') === 1);
  check('S6 Oído costeño row: new text, tachi, ' + VNAME + ' voice', cnt(s, Q([X.NEW, 'tachi', VOICE])) === 1 && cnt(s, '[' + Q(X.NEW) + ',"') === 1);
  check('S7 the old Rina-voice row stays out of the ear drill', cnt(s, Q([X.OLD, '', 'lwdhRScZZDhJwqDafsVP'])) === 0 && cnt(s, Q([X.OLD, 'tachi', 'lwdhRScZZDhJwqDafsVP'])) === 0);
  const mi = s.indexOf('const MUTE122b=['), me = s.indexOf('];', mi);
  check('S8 MUTE122b still mutes the old text', mi > 0 && s.slice(mi, me).includes(Q(X.OLD)));
  check('S9 f_pascua shows the new words with Tía Tachi as the speaker', cnt(s, 'R("Tía Tachi",' + Q(X.NEW) + ',' + Q(X.NEW_EN) + ',') === 1 && cnt(s, Q(X.OLD_EN)) === 0);
  check('S10 the old text is shown nowhere else (only the muted voice-map key and MUTE122b)', cnt(s, X.OLD) === 2, cnt(s, X.OLD));
}

/* ---- headless ---- */
(async () => {
  const { launch, sleep } = require('./cdp150.js');
  const C = await launch(PORT);
  try {
    await C.load(file, {});
    const J = async (e, ms) => { const r = await C.ev(e, ms); try { return JSON.parse(r) } catch (_) { return r } };
    const HOOK = `(()=>{window.__pl181=[];const P=HTMLMediaElement.prototype,o=P.play;P.play=function(){try{__pl181.push(this.src)}catch(_){}return o.apply(this,arguments)};try{st.prog.voice=true}catch(_){}return 1})()`;
    await C.ev(HOOK);
    const v = await J(`JSON.stringify((()=>{const V=window.HZvm88||{},N=${Q(X.NEW)},O=${Q(X.OLD)};
      return {e:V[N]||null,old:Object.prototype.hasOwnProperty.call(V,O)}})())`);
    check('H1 HZvm88 resolves the new text to ' + CLIP + ' (0, whole file)', v && Q(v.e) === Q([CLIP, 0, null]), v);
    check('H2 the old text has no clip at load (MUTE122b)', v && v.old === false, v);
    /* the loader and VL47 are not global: the clip URL is read from the first playLine, the drill is driven through its screen */
    const pl = await J(`(async()=>{__pl181.length=0;const a=HZplayLine(${Q(X.NEW)});await new Promise(z=>setTimeout(z,1200));
      let src="",size=-1,same=false,seen=[];const want=${Q(mp3.toString('base64'))};
      for(const u of [...new Set(__pl181)]){try{const ab=new Uint8Array(await (await (await fetch(u)).blob()).arrayBuffer()),n=ab.length;seen.push(n);
        if(n===${mp3.length}){let t="";for(let i=0;i<n;i+=8192)t+=String.fromCharCode.apply(null,ab.subarray(i,i+8192));if(btoa(t)===want){src=u;size=n;same=true}}}catch(_){}}
      const b=HZplayLine(${Q(X.OLD)});let dur=0;
      try{const el=new Audio(src);await new Promise((y,n)=>{el.onloadedmetadata=y;el.onerror=n;setTimeout(y,4000)});dur=el.duration}catch(_){dur=-1}
      window.__src181=src;return JSON.stringify({a,b,size,same,seen,dur})})()`);
    check('H3 playLine: the new text plays a clip whose bytes are ' + CLIP, pl && pl.a === true && pl.size === mp3.length && pl.same === true, pl);
    check('H4 playLine: the old text has no clip (returns false)', pl && pl.b === false, pl);
    check('H5 the clip decodes (duration 2-15 s)', pl && pl.dur > 2 && pl.dur < 15, pl);
    /* a fresh profile gets the beginner gist drill (section 51); 200 heard lines unlock the VL47 voice drill for the run, then it is put back.
       earRounds47 takes one row per voice and, inside a voice, the least-learned row first (st.ops.ear.ln), ties broken at random.
       After fx182v the line sits among ~34 Aurora rows, so leaving the tie to chance made H6/H7 pass only by luck. For the run,
       ln reads 0 for the new text and high for every other text, so the drill picks this row whenever the Aurora voice comes up;
       the row, its clip and the screen are still the real ones. The real ln object is put back afterwards. */
    const d = await J(`(async()=>{const W=ms=>new Promise(z=>setTimeout(z,ms)),src=window.__src181,N=${Q(X.NEW)};const o={drills:0,rounds:0,hit:null,err:null,bias:false};let l0=0,ln0=null;try{l0=st.in48.lines||0;st.in48.lines=200}catch(_){}
      try{ln0=st.ops.ear.ln;st.ops.ear.ln=new Proxy({},{get:(t,k)=>k===N?0:1e6});o.bias=true}catch(_){}
      try{for(let k=0;k<12&&!o.hit;k++){HZops();let e=null;for(let w=0;w<15&&!e;w++){await W(200);e=document.getElementById("ear47");
          if(!e&&w===8){o.hub=[...document.querySelectorAll("#view button")].map(x=>x.id+":"+x.textContent.trim().slice(0,24)).join(",");
            const h=[...document.querySelectorAll("#view button")].find(x=>/Pr[aá]cticas|ear drills/i.test(x.textContent));if(h)h.click()}}if(!e){o.err="no ear47 button: "+document.getElementById("view").innerText.slice(0,200).replace(/\\s+/g," ")+" | "+[...document.querySelectorAll("#view button")].map(x=>x.id+":"+x.textContent.trim().slice(0,20)).join(",");break}__pl181.length=0;e.click();o.drills++;
        for(let i=0;i<8&&!o.hit;i++){await W(700);const bs=[...document.querySelectorAll("[data-o47]")];if(!bs.length)break;o.rounds++;
          if(__pl181.indexOf(src)>=0){const v=document.getElementById("view").innerText;o.hit={pre:/\\bTachi · /.test(v),opt:bs.some(b=>b.textContent===N)};
            const s0=__pl181.length;document.getElementById("pl47").click();await W(500);o.hit.replay=__pl181.slice(s0).indexOf(src)>=0;break}
          __pl181.length=0;bs[0].click();await W(150);const nx=document.getElementById("nx47");if(nx)nx.click()}}}catch(e){o.err=String(e)}
      try{st.in48.lines=l0}catch(_){}try{if(o.bias)st.ops.ear.ln=ln0}catch(_){}try{toWorld()}catch(_){}return JSON.stringify(o)})()`, 240000);
    check('H6 Oído costeño plays the new clip in one of its rounds', d && d.hit, d);
    check('H7 that round is labelled «Tachi ·», offers the new text, and «Escuchar otra vez» replays the same clip', d && d.hit && d.hit.pre && d.hit.opt && d.hit.replay, d);
    const sc = await J(`JSON.stringify((()=>{const S=window.SCN&&SCN.f_pascua;const r=S&&S.rounds?S.rounds.find(x=>x&&x.say&&/Al-Masih/.test(x.say)):null;return r?{who:r.who,say:r.say,en:r.en||r.say_en||null}:null})())`);
    check('H8 f_pascua: Tía Tachi says the new words', sc && sc.who === 'Tía Tachi' && sc.say === X.NEW, sc);
    /* fresh load: the scene check does not depend on what the drill left on screen */
    const exc0 = C.exc.slice(); await C.load(file, {}); await C.ev(HOOK);
    const fp = await J(`(async()=>{const W=ms=>new Promise(z=>setTimeout(z,ms)),N=${Q(X.NEW)},o={start:typeof startScene,tries:0};if(o.start!=="function")return JSON.stringify(o);
      const mine=async L=>{for(const u of [...new Set(L)]){try{if((await (await fetch(u)).blob()).size===${mp3.length})return true}catch(_){}}return false};
      for(let t=0;t<4&&!o.listen;t++){o.tries++;if(t){try{toWorld()}catch(_){}await W(1500)}__pl181.length=0;try{startScene("f_pascua")}catch(e){o.err=String(e).slice(0,80)}
        for(let i=0;i<30;i++){await W(200);const v=document.getElementById("view");if(v.hidden||v.innerText.indexOf("«"+N+"»")<0)continue;
          o.shown=true;o.who=/Tía Tachi/.test(v.innerText);o.auto=(await mine(__pl181))||o.auto;__pl181.length=0;
          const b=[...v.querySelectorAll("button")].find(x=>/Escuchar/.test(x.textContent));if(b){b.click();await W(900);o.listen=await mine(__pl181)}break}}
      try{toWorld()}catch(_){}return JSON.stringify(o)})()`, 120000);
    check('H9 f_pascua (before-the-scene lines) shows «…¿Y ustedes allá cómo lo dicen?» under Tía Tachi; its first 🔊 Escuchar plays the new clip', fp && fp.start === 'function' && fp.shown && fp.who && fp.listen, fp);
    check('H10 no page exceptions', !exc0.length && !C.exc.length, exc0.concat(C.exc).slice(0, 3));
  } finally { C.close() }
  console.log(`\nfx181t_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.log('FAIL headless: ' + e.message); process.exit(1) });
