/* fx182v_test: static checks on a built page, then a headless run (tools/cdp150.js, port 9397).
   Usage: node tools/fx182v_test.js <page.html> [port] */
const fs = require('fs'), path = require('path');
const X = require('./fx182v.js');
const file = process.argv[2];
if (!file) { console.log('usage: node tools/fx182v_test.js <page.html> [port]'); process.exit(2) }
const PORT = +(process.argv[3] || 9397);
const ok = [], fail = [];
const check = (n, c, d) => { (c ? ok : fail).push(n); console.log((c ? 'ok   ' : 'FAIL ') + n + (c || d === undefined ? '' : '  ' + JSON.stringify(d).slice(0, 400))) };
const cnt = (s, a) => s.split(a).length - 1;
const Q = JSON.stringify;
const L = X.lines();
const DROP = ['J1.mp3', 'V_doc1.mp3', 'V72_J1.mp3', 'V72_J2.mp3', 'V72_J3.mp3', 'V_intro.mp3', 'V_boss_emily.mp3', 'V_fixE.mp3', 'F112a.mp3', 'F112b.mp3', 'F112c.mp3', 'F112d.mp3', 'F112e.mp3', 'T_tachi1.mp3'];
const KEEP = ['J1L.mp3', 'V_claudia1.mp3'];
const ORG = 'Estoy muy orgullosa de ti.';

/* ---- patch contract on a small page ---- */
{
  const src = fs.readFileSync(path.join(__dirname, 'fx182v.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  check('P1 no Math.random in the step', !/Math\.random/.test(src));
  const fake = () => 'QUJD'.repeat(400);
  const lines = [
    { group: 'emily', text: 'Uno.', file: 'E9_1.mp3', old_file: 'O1.mp3', old_start: 0, old_end: 1.5 },
    { group: 'npc', text: 'Dos.', file: 'C9_1.mp3', old_file: 'O2.mp3', old_start: 2, old_end: 3 },
    { group: 'tachi', text: 'Tres.', file: 'T9_1.mp3', old_file: 'O3.mp3', old_start: 0, old_end: null }];
  const page = '<html><head></head><body>' + X.TAG('O1.mp3') + 'QUJD</script>\n' + X.TAG('O2.mp3') + 'QUJD</script>\n' + X.TAG('O3.mp3') + 'QUJD</script>\n' + X.TAG('F001.mp3') + 'QUJD</script>\n<script>' +
    X.LOAD_A + '"O1.mp3","O2.mp3","O3.mp3","F001.mp3"' + X.LOAD_B + 'VMAP={"Uno.":["O1.mp3",0,1.5],"Dos.":["O2.mp3",2,3],"Otro.":["O2.mp3",4,5],"Tres.":["O3.mp3",0,null]};' +
    'const VL47=([["Uno.","claudia","Y11rBAl8on4Ba9ZpY3DY"],["Dos.","","Y11rBAl8on4Ba9ZpY3DY"]]).filter(x=>VMAP[x[0]]);' +
    'window.TZ72={"BARK": {}, "FV": {"O1.mp3": "E", "O2.mp3": "J"}};</script></body></html>';
  const lg = {}, out = X.patch(page, { lines, b64: fake, log: lg });
  check('P2 small page: tags, voice map, VL47 voices and speaker, FV, drops',
    out.includes(X.MARK) && cnt(out, X.TAG('E9_1.mp3')) === 1 && out.includes('"Uno.":["E9_1.mp3",0,null]') && out.includes('"Tres.":["T9_1.mp3",0,null]') &&
    out.includes('["Uno.","emily","ZBwnRDv8bTJaHNXcXHiA"]') && out.includes('["Dos.","","heUagVbSyc7SphaYWFT3"]') &&
    out.includes('"FV": {"O2.mp3": "J", "E9_1.mp3": "E", "C9_1.mp3": "J", "T9_1.mp3": "T"}}') &&
    out.includes(X.LOAD_A + '"O2.mp3","F001.mp3","E9_1.mp3","C9_1.mp3","T9_1.mp3"' + X.LOAD_B) &&
    X.refs(out, 'O1.mp3') === 0 && X.refs(out, 'O3.mp3') === 0 && cnt(out, X.TAG('O2.mp3')) === 1 && Q(lg.kept) === '["O2.mp3"]', lg);
  let twice = false; try { X.patch(out, { lines, b64: fake }) } catch (e) { twice = /already/.test(e.message) } check('P3 refuses to apply twice', twice);
  let miss = false; try { X.patch(page.replace('"Dos.":["O2.mp3",2,3]', '"Dos.":["O2.mp3",2,3.1]'), { lines, b64: fake }) } catch (e) { miss = /anchor matched 0x/.test(e.message) }
  check('P4 throws on a missing anchor', miss);
  check('P5 the manifests give 69 ok lines (33 emily, 35 npc, 1 tachi)', L.length === 69 && L.filter(e => e.group === 'emily').length === 33 && L.filter(e => e.group === 'npc').length === 35 && L.filter(e => e.group === 'tachi').length === 1, L.length);
}

/* ---- static checks on the built page ---- */
const s = fs.readFileSync(file, 'utf8');
{
  check('S1 marker present', cnt(s, X.MARK) === 1);
  const bad = [];
  for (const e of L) {
    const a = X.TAG(e.file), i = s.indexOf(a);
    const b = i < 0 ? '' : s.slice(i + a.length, s.indexOf('</script>', i));
    if (cnt(s, a) !== 1 || !Buffer.from(b, 'base64').equals(fs.readFileSync(path.join(X.DIR, e.file)))) bad.push(e.file);
  }
  check('S2 one audio tag per new clip, bytes equal audio/v182 file', !bad.length, bad);
  const li = s.indexOf(X.LOAD_A), keys = JSON.parse('[' + s.slice(li + X.LOAD_A.length, s.indexOf(X.LOAD_B, li)) + ']');
  check('S3 loader lists each new clip once and no dropped file', L.every(e => keys.filter(k => k === e.file).length === 1) && DROP.every(f => keys.indexOf(f) < 0) && KEEP.every(f => keys.indexOf(f) >= 0));
  const vm = L.filter(e => cnt(s, Q(e.text) + ':[' + Q(e.file) + ',0,null]') !== 1 || cnt(s, Q(e.text) + ':["') !== 1).map(e => e.file);
  check('S4 each text has exactly one voice-map entry, pointing at its new file', !vm.length, vm);
  const gone = DROP.filter(f => X.refs(s, f) !== 0);
  check('S5 dropped files: no tag, no loader key, no voice-map entry, no FV entry, no name anywhere', !gone.length, gone);
  check('S6 J1L.mp3 and V_claudia1.mp3 keep their tag and voice-map lines', KEEP.every(f => cnt(s, X.TAG(f)) === 1 && cnt(s, ':[' + Q(f) + ',') >= 2), KEEP.map(f => cnt(s, ':[' + Q(f) + ',')));
  const i0 = s.indexOf('const VL47=(['), V = s.slice(i0, s.indexOf(']).filter(x=>VMAP[x[0]]);', i0) + 1);
  const rows = JSON.parse(V.slice('const VL47=('.length));
  const wrong = [];
  let seen = 0;
  for (const e of L) {
    const r = rows.filter(x => x[0] === e.text);
    if (!r.length) continue; seen++;
    if (r.length !== 1 || r[0][2] !== X.GROUPS[e.group].voice || (e.group === 'emily' && r[0][1] !== 'emily')) wrong.push(r);
  }
  check('S7 VL47: 42 rows for the new lines, each with the new voice id; Emily rows carry who "emily"', seen === 42 && !wrong.length, { seen, wrong });
  const org = rows.filter(x => x[0] === ORG);
  check('S8 «Estoy muy orgullosa de ti.» row: Emily, Iris My Love', org.length === 1 && Q(org[0]) === Q([ORG, 'emily', 'ZBwnRDv8bTJaHNXcXHiA']), org);
  check('S9 the V_claudia1 vecina rows stay Claudia', rows.filter(x => x[1] === 'claudia').length === 3);
  const fa = s.indexOf(X.FV_A), FV = JSON.parse('{' + s.slice(fa + X.FV_A.length, s.indexOf(X.FV_B, fa)) + '}');
  check('S10 TZ72.FV: new files E (Emily), J (npc), T (Tachi); dropped files gone', L.every(e => FV[e.file] === X.GROUPS[e.group].fv) && DROP.every(f => !(f in FV)) && FV['J1L.mp3'] === 'E');
  check('S11 every new tag fits the AppImage splitter pattern', L.every(e => new RegExp(X.TAG(e.file).replace(/[.]/g, '\\.') + '[A-Za-z0-9+/=]+</script>').test(s.slice(s.indexOf(X.TAG(e.file)), s.indexOf(X.TAG(e.file)) + 400000))));
}

/* ---- headless ---- */
(async () => {
  const { launch } = require('./cdp150.js');
  const C = await launch(PORT);
  try {
    await C.load(file, {});
    const J = async (e, ms) => { const r = await C.ev(e, ms); try { return JSON.parse(r) } catch (_) { return r } };
    await C.ev(`(()=>{window.__pl182=[];const P=HTMLMediaElement.prototype,o=P.play;P.play=function(){try{__pl182.push(this.src)}catch(_){}return o.apply(this,arguments)};try{st.prog.voice=true}catch(_){}return 1})()`);
    const pick = ['E182_01.mp3', 'E182_08.mp3', 'E182_25.mp3', 'E182_33.mp3', 'E182_06.mp3', 'C182_01.mp3', 'C182_11.mp3', 'C182_26.mp3', 'C182_33.mp3', 'T182_01.mp3'];
    const S = pick.map(f => L.find(e => e.file === f));
    const v = await J(`JSON.stringify((()=>{const V=window.HZvm88||{};return ${Q(S.map(e => e.text))}.map(t=>V[t]||null)})())`);
    check('H1 HZvm88 resolves sample lines from each group to the new files (0, whole file)', Array.isArray(v) && S.every((e, i) => Q(v[i]) === Q([e.file, 0, null])), v);
    const res = [];
    for (const e of S) {
      const size = fs.statSync(path.join(X.DIR, e.file)).size;
      const r = await J(`(async()=>{__pl182.length=0;const a=HZplayLine(${Q(e.text)});await new Promise(z=>setTimeout(z,900));
        let src="",seen=[];for(const u of [...new Set(__pl182)]){try{const n=(await (await fetch(u)).blob()).size;seen.push(n);if(n===${size})src=u}catch(_){}}
        let dur=0,dec=0;try{const el=new Audio(src);await new Promise((y,n)=>{el.onloadedmetadata=y;el.onerror=n;setTimeout(y,4000)});dur=el.duration}catch(_){dur=-1}
        try{const ab=await (await fetch(src)).arrayBuffer();const ac=new (window.OfflineAudioContext)(1,44100,44100);dec=(await ac.decodeAudioData(ab)).duration}catch(_){dec=-1}
        try{HZstopVoice&&HZstopVoice()}catch(_){}return JSON.stringify({a,ok:!!src,seen,dur,dec})})()`, 60000);
      res.push(Object.assign({ f: e.file }, r || {}));
    }
    check('H2 playLine plays a clip whose bytes are the new file, for every sample', res.every(r => r.a === true && r.ok), res);
    check('H3 each played clip decodes (0.5-15 s)', res.every(r => r.dur > 0.5 && r.dur < 15 && r.dec > 0.5 && r.dec < 15), res.map(r => [r.f, r.dur, r.dec]));
    const live = await J(`JSON.stringify((()=>{const V=window.HZvm88||{},D=${Q(DROP)};return {tags:D.filter(f=>document.querySelector('script[type="text/x-hz-audio"][data-f="'+f+'"]')),vm:Object.keys(V).filter(t=>Array.isArray(V[t])&&D.includes(V[t][0])),n:Object.keys(V).length}})())`);
    check('H4 live page: no dropped file has a tag or a voice-map line', live && live.n > 0 && !live.tags.length && !live.vm.length, live);
    check('H5 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
  } finally { C.close() }
  console.log(`\nfx182v_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.log('FAIL headless: ' + e.message); process.exit(1) });
