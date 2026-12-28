/* arteVoice: recorded voices for the Barrio, Vida and Casa screens. Last step of the arte chain.
   Clips: audio/v186/manifest.json, entries {id,file,text,speaker,voice_id,status}; only "ok" is used, whole file, exact text.
     No manifest = no clips, the step still applies. An ok clip whose text no screen shows is left out and listed by the run.
     Each clip gets an audio tag, its clip-loader key, a voice-map entry and, for a known voice, its letter in TZ72.FV.
     A text that already has a clip (or two speakers) keeps the older one; the new clip gets its own key, found by the speaker's name.
   Player: window.HZvoz, next to HZv184w in the main script (it needs the voice map, playLine and the player's state).
     page()   after a screen is drawn: a line that is new since the screen opened is heard once; a redraw is silent; the answer or
              result shown by the screen follows; Escuchar and its LB hint go away when the line has no clip
     a click on a reply is heard in the player's voice; the next line waits for it
     stop()   leaving a screen ends a speaker's line, never the reply just chosen
     replay() Escuchar / LB
     box(l)   a line of the town map talk box, asked with the name shown in it; close() when the box closes
     friend() the greeting on an older friend page; it ends when the page closes
     remark() what a companion says while walking; street() marks a neighbour's chatter
   A new line fades street chatter out quickly; any other voice is heard to its end first.
   Texts match exactly, or without «», or without a number at the end («¡Atacas! −8 HP»). When every speaker of a text shares one
   file, no name is needed. In the box and on friend pages a named person is never lent a voice that is not theirs.
   The device speech fallback of the Barrio and Vida layers is gone.
   Anchors through rep() exactly once. Refuses to apply twice. Exports patch(s, opts). Usage: node tools/arte/arteVoice.js page.html [audio folder] */
const fs = require('fs'), path = require('path');
const TOOLS = path.dirname(__dirname);
const W = require(path.join(TOOLS, 'fx184w.js')), cnt = require(path.join(TOOLS, 'fx183w.js')).cnt;
const MARK = '<meta name="arteVoice" content="applied">';
const DIR = path.join(path.dirname(TOOLS), 'audio', 'v186');
const Q = JSON.stringify;
/* shown on a screen, but put together there from pieces */
const MADE = ['Lleva las flores a Abuela Carmen.', 'Lleva la botella de agua a Doña Rosa.', 'Lleva el cuaderno a Tío Jairo.'];
/* people whose voice is their own: a clip for them must be in it */
const CAST = [[/^Emily$/, 'ZBwnRDv8bTJaHNXcXHiA'], [/^player$/i, 'Mj3DqkaO7pGoLz6e6049'], [/Rina$/, 'lwdhRScZZDhJwqDafsVP'], [/Tachi$/, 'aYQAm4rWuigkeuRA5i92'],
  [/^Baye$/, 'XcXHoiygRdQvgfZ3z16a'], [/^Tari$/, 'LAVrBh3I6l6Gchfdid84'], [/^Fredo$/, 'MFczlrjgpEos5t8Rwlto']];

const VOZ_JS = `/* the Barrio, Vida and Casa screens: who speaks, once, in turn */
window.HZvoz=(()=>{const NEW=/*CLIPS*/;
  const z={last:null,ans:"",kind:"",k:0,n:0,b:0,k0:null,f:0,st:-1,seen:new WeakMap()},low=t=>String(t||"").toLowerCase().trim(),flat=t=>String(t||"").replace(/\\s+/g," ").trim();
  /* a voice that belongs to one person never speaks for another */
  const OWN={E:/emily/,T:/tachi/,N:/rina/,B:/baye/,L:/tari/,O:/fredo|camilo/};
  const forms=t=>{const a=flat(t),b=a.replace(/^«([^«»]*)»$/,"$1").trim(),c=b.replace(/[«»]/g,"").trim(),d=c.replace(/\\s+[−+×$-]?\\d[\\d/]*(\\s*(HP|pesos))?\\s*$/,"").trim();return [...new Set([a,b,c,d])].filter(Boolean)};
  const voice=k=>{try{return window.TZ72&&TZ72.FV[(VMAP[k]||[])[0]]||""}catch(_){return ""}};
  /* the voices a neighbour's own lines are recorded in: once there are clips made for that person, only those count */
  const kin=w=>{try{const n=NPCS.find(n=>low(n.n)===w);if(!n)return [];const L=n.lines||[],own=L.map(t=>(NEW[flat(t)]||[]).find(x=>low(x[0])===w)).filter(Boolean).map(x=>x[1]);return (own.length?own:L).map(voice).filter(Boolean)}catch(_){return []}};
  /* strict: a named person who is not on the list stays silent */
  const find=(t,who,strict)=>{const w=low(who);for(const f of forms(t)){
      /* several people say it: only the clip of the one speaking, unless they all share one file */
      const L=NEW[f]||[],m=(w&&(L.find(x=>low(x[0])===w)||L.find(x=>w.includes(low(x[0]))||low(x[0]).includes(w))))||
        (L.length&&L[0][1]===f&&!(strict&&w)&&L.every(x=>VMAP[x[1]][0]===VMAP[f][0])?L[0]:null);if(m)return m[1];
      const e=VMAP[f];if(!e||L.some(x=>x[1]===f))continue;
      const v=voice(f);if((w||!strict)&&OWN[v]&&!OWN[v].test(w))continue;
      if(strict&&w&&v){const o=kin(w);if(o.length&&!o.includes(v))continue}
      return f}
    return ""};
  /* the box also shows (English) after some lines, and joins a second sentence to a greeting: both are taken off from the end, one at a time.
     From level 2 the box writes the coast accent (má', pa'); the older code keeps the plain text of each line, and clips go by that one */
  const TAILS=[/\\s*\\([^()]*\\)$/,/\\s+Play a story or a scene\\b.*$/,/\\s+Jueg(a|ue) una escena y después hablamos\\.$/,/\\s+Ayer (te|le) prometí una pregunta\\.$/,/\\s+¿(Te acuerdas|Se acuerda) de ayer\\?$/];
  const boxed=t=>{const out=[];const O=window.HZcostOrig||{},o=O[String(t||"").trim()];for(let a=flat(o||t),n=0;a&&n<6;n++){if(O[a])a=flat(O[a]);out.push(a,a.replace(/^«|»$/g,"").trim());const c=TAILS.find(r=>r.test(a));if(!c)break;a=a.replace(c,"").trim()}if(o)out.push(flat(t));return [...new Set(out)].filter(Boolean)};
  const findBox=(l,vt)=>{for(const t of [vt,...boxed(l.t)]){const k=t&&find(t,l.who,true);if(k)return k}return ""};
  const off=()=>!!st.prog&&st.prog.voice===false,mine=()=>z.k===v184w.k;
  const start=(t,who,kind)=>{const key=off()?"":find(t,who);if(!key||!playLine(key))return false;z.kind=kind;z.k=v184w.k;return true};
  const cut=()=>{Object.values(vEls).forEach(a=>{try{a.pause()}catch(_){}});v184w.on=0;v184w.t=-1e9;z.kind=""};
  /* street chatter gives way to a new line: about 0.15 s, then(), and the volume is back for the next time */
  const fade=then=>{if(z.st!==v184w.k)return false;const k=z.st,E=Object.values(vEls).filter(a=>!a.paused&&!a.ended).map(a=>[a,a.volume]);if(!E.length)return false;
    z.st=-1;let i=0;const go=()=>{if(v184w.k===k&&++i<6){E.forEach(([a,v])=>a.volume=v*(1-i/6));return void setTimeout(go,25)}
      if(v184w.k===k)cut();E.forEach(([a,v])=>a.volume=v);then()};go();return true};
  const hush=()=>{z.n++;if(z.kind!=="line"||!mine())return;Object.values(vEls).forEach(a=>{try{a.pause()}catch(_){}});z.kind="";v184w.t=-1e9};
  const shown=t=>{const h=view.querySelector("#hzr");return !!h&&mode!=="world"&&flat(h.textContent).includes(flat(t))};
  /* a line waits for the voice before it and is dropped when its text has left the screen */
  const queue=(t,who)=>{hush();if(off()||!find(t,who))return;const id=z.n,t0=performance.now();
    const go=()=>{if(id!==z.n||!shown(t))return;if(vBusy184w()){if(!fade(go)&&performance.now()-t0<20000)setTimeout(go,100);return}start(t,who,"line")};setTimeout(go,60)};
  const speaker=v=>{if(v.querySelector(".hzr-duel"))return "Narrador";const e=v.querySelector(".vida-speaker,.casa-speaker,.hzr-scene-art span,.vida-scene-art span");if(!e)return "";const c=e.cloneNode(true);c.querySelectorAll(".hz-gl").forEach(x=>x.remove());return flat(c.textContent)};
  const words=b=>{const c=b.cloneNode(true);c.querySelectorAll("small,kbd,.hzr-letter").forEach(x=>x.remove());return flat(c.textContent)};
  const noListen=v=>{v.querySelectorAll('[data-hzr="listen"]').forEach(b=>b.remove());
    v.querySelectorAll("footer kbd").forEach(k=>{const n=k.nextSibling,p=k.previousSibling;if(k.textContent!=="LB"||!n||n.nodeType!==3||!/Escuchar|Listen/.test(n.data))return;
      n.remove();if(p&&p.nodeType===3)p.data=p.data.replace(/\\s*·\\s*$/,"");k.remove()})};
  document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("#hzr .vida-choices button,#hzr .casa-choices button,#hzr .casa-dialogue button,#hzr .hzr-options button,#hzr .casa-prize button");
    if(!b||b.disabled||b.closest(".casa-ingredients")||(b.closest(".casa-prize")&&words(b)!=="De nada"))return;hush();start(words(b),"player","reply")},true);
  return {can:(t,who)=>!off()&&!!find(t,who),
    replay(t){z.n++;const v=view.querySelector("#hzr");return start(t,v?speaker(v):"","line")},
    stop:hush,fresh(){hush();z.last=null},
    ask:(t,who)=>findBox({t,who},""),turn:()=>z.b,street(){z.st=v184w.k},
    box(l,vt){if(z.k0===null)z.k0=v184w.k;const id=++z.b,k=off()?"":findBox(l,vt);if(k)setTimeout(()=>{if(id===z.b&&playLine(k))z.kind="box"},200)},
    close(){z.b++;const k0=z.k0;z.k0=null;if(k0!==null&&v184w.k>k0&&!(z.kind==="reply"&&mine()))cut()},
    friend(t,who,live){const id=++z.f,s0=screen,t0=performance.now(),k=off()?"":find(t,who,true);if(!k)return;
      const go=()=>{if(id!==z.f||!live())return;if(vBusy184w()){if(!fade(go)&&performance.now()-t0<9000)setTimeout(go,120);return}
        if(!playLine(k))return;const n=v184w.k,see=()=>{if(v184w.k!==n||!vBusy184w())return;if(mode==="world"||screen!==s0)return cut();setTimeout(see,100)};see()};setTimeout(go,60)},
    remark(t,who){const k=off()||vBusy184w()?"":find(t,who,true);if(k&&playLine(k)){z.kind="street";z.st=v184w.k}},
    page(v,line,key){try{if(!v)return;line=line||"";const who=speaker(v),first=z.last===null;
      /* these screens say their own replies */
      v.querySelectorAll("button").forEach(b=>{b.dataset.myv=1});
      if(line&&(off()||!find(line,who)))noListen(v);
      let open=!!line&&line!==z.last;if(key){let s=z.seen.get(key);if(!s)z.seen.set(key,s=new Set());open=!!line&&!s.has(line);if(line)s.add(line)}
      const a=v.querySelector(".vida-feedback b,.vida-message,.hzr-reaction p,.hzr-review .hzr-reaction"),ans=a?flat(a.textContent):"";
      /* the result went away: a new turn, even when its line is the one before */
      if(!key&&line&&z.ans&&!ans)open=true;
      if(open)queue(line,who);else if(ans&&ans!==z.ans&&!first)queue(ans,who);
      z.ans=ans;z.last=line}catch(_){}}}})();
`;

/* [anchor, replacement] inside one layer */
const HZR = [
  ['stopAudio=()=>{try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(_){}}', 'stopAudio=()=>HZvoz.stop()'],
  ['function audAvailable(line){try{if(typeof VMAP!=="undefined"&&VMAP[line]&&st.prog?.voice!==false)return true;return !!window.speechSynthesis?.getVoices().some(v=>/^es[-_]/i.test(v.lang)&&v.localService)}catch(_){return false}}',
    'function audAvailable(line){return HZvoz.can(line,page==="duel"?"Narrador":scene?.n?.n)}'],
  ['function speak2(line){try{if(st.prog?.voice===false)return false;if(typeof playLine==="function"&&playLine(line))return true;const vs=window.speechSynthesis?.getVoices()||[],voice=vs.find(v=>/^es[-_]CO/i.test(v.lang)&&v.localService)||vs.find(v=>/^es[-_]/i.test(v.lang)&&v.localService);if(!voice)return false;let u=new SpeechSynthesisUtterance(line);u.voice=voice;u.lang=voice.lang;u.rate=.87;speechSynthesis.cancel();speechSynthesis.speak(u);return true}catch(_){return false}}',
    'function speak2(line){return HZvoz.replay(line)}\n/* the line on this screen, and the object that lives as long as one opening of it */\nfunction heard2(){const p=page==="scene"&&scene?[findNode(scene.key)?.line,scene]:page==="duel"&&combat?.move?[combat.question.line,combat.opts]:page==="recall"&&review?[review.n.line,review]:[];HZvoz.page(V(),p[0],p[1])}'],
  ['function open2(fn){stopAudio();', 'function open2(fn){HZvoz.fresh();'],
  ['V().scrollTop=0;window.scrollTo(0,0);setTimeout(()=>{if(screen2())focusFirst()},65)', 'heard2();V().scrollTop=0;window.scrollTo(0,0);setTimeout(()=>{if(screen2())focusFirst()},65)']
];
const VIDA = [
  ['function playSpeech(line){try{if(st.prog?.voice===false)return false;if(typeof playLine==="function"&&playLine(line))return true;const sp=window.speechSynthesis,v=sp?.getVoices().find(v=>/^es[-_]CO/i.test(v.lang)&&v.localService)||sp?.getVoices().find(v=>/^es[-_]/i.test(v.lang)&&v.localService);if(!v){toast("Audio no disponible · local Spanish voice unavailable");return false}const u=new SpeechSynthesisUtterance(line);u.voice=v;u.lang=v.lang;u.rate=.88;sp.cancel();sp.speak(u);return true}catch(_){return false}}',
    'function playSpeech(line){return HZvoz.replay(line)}'],
  ['window.HZBarrioRebuild?.focus?.(keep);', 'HZvoz.page(v,opts.line||opts.tell);window.HZBarrioRebuild?.focus?.(keep);'],
  ['function open(fn){resetAssist();screenPage="";', 'function open(fn){HZvoz.fresh();resetAssist();screenPage="";'],
  ['try{window.speechSynthesis?.cancel()}catch(_){}', 'HZvoz.fresh();'],
  ['page:"result"})', 'page:"result",tell:es})']
];
const CASA = [
  ['G()?.focus?.(opts.focus);', 'HZvoz.page(v,opts.line,opts.page==="chat"?chat:null);G()?.focus?.(opts.focus);'],
  ['say(z[0]);', ''],
  ['say(ch[5][0]);', ''],
  ['const returnChat=()=>{chat=null;', 'const returnChat=()=>{HZvoz.stop();chat=null;'],
  ['function resumeRoom(){', 'function resumeRoom(){HZvoz.stop();'],
  ['speechUntil=t+3800}', 'speechUntil=t+3800;HZvoz.remark(speech.split(" · ")[0],npc(S().friend)?.n)}']
];
/* the town map: talk box, street chatter, older friend pages */
const TOWN = [
  ['const _slVD=showLine;showLine=function(){const l=dq[0];const r=_slVD.apply(this,arguments);try{if(l&&st.prog.voice!==false){const k=l.vt||vKeyD(l.t);if(k)setTimeout(()=>playLine(k),200)}}catch(e){}return r};',
    'const _slVD=showLine;showLine=function(){const l=dq[0];if(!l)HZvoz.close();const r=_slVD.apply(this,arguments);try{if(l)HZvoz.box(l,l.vt)}catch(e){}return r};'],
  ['if(l&&l.play)setTimeout(()=>{try{playLine(l.play)}catch(e){}},200)', 'if(l&&l.play){const id=HZvoz.turn();setTimeout(()=>{try{if(id===HZvoz.turn())playLine(l.play)}catch(e){}},200)}'],
  ['if(HZplayLine(t))BARK.until=Date.now()+5200}catch(_){}}', 'if(HZplayLine(t)){BARK.until=Date.now()+5200;HZvoz.street()}}catch(_){}}'],
  ['if(window.HZv184w)HZv184w.later(t,()=>on184w===id&&!!document.querySelector("#view .fr161q"))}catch(_){}}', 'HZvoz.friend(t,(NPCS.find(n=>n.id===id)||{}).n,()=>on184w===id&&!!document.querySelector("#view .fr161q"))}catch(_){}}'],
  /* a street call and the question on the bus: the clip of the one speaking, when there is one */
  ['bub99=b;try{playLine(line)}catch(e){}', 'bub99=b;try{playLine(HZvoz.ask(line,n.n)||line)}catch(e){}'],
  ['try{playLine(A[0])}catch(e){}rideRender98()', 'try{playLine(HZvoz.ask(A[0],(NPCS.find(n=>n.id===R.from.id)||{}).n)||A[0])}catch(e){}rideRender98()']
];
const LAYERS = [['hzr-runtime', HZR], ['vida-runtime', VIDA], ['casa-runtime', CASA]];

function rep(s, a, b) {
  const k = cnt(s, a);
  if (k !== 1) throw new Error('arteVoice: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  const i = s.indexOf(a);
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function block(s, a, b, fmt) {
  if (cnt(s, a) !== 1) throw new Error('arteVoice: ' + a + ' matched ' + cnt(s, a) + 'x');
  const i = s.indexOf(a) + a.length, j = s.indexOf(b, i);
  if (j < 0) throw new Error('arteVoice: no end for ' + a);
  const raw = s.slice(i, j), v = fmt.parse(raw);
  if (fmt.str(v) !== raw) throw new Error('arteVoice: ' + a + ' has an unexpected format');
  return { i, j, v };
}
const LIST = { parse: r => JSON.parse('[' + r + ']'), str: v => Q(v).slice(1, -1) };
const FVF = { parse: r => JSON.parse('{' + r + '}'), str: v => Object.keys(v).map(k => Q(k) + ': ' + Q(v[k])).join(', ') };

/* the ok clips of a folder; [] without a manifest */
function lines(dir) {
  const mf = path.join(dir || DIR, 'manifest.json');
  if (!fs.existsSync(mf)) return [];
  const out = [], seen = new Set(), text_of = {};
  for (const e of JSON.parse(fs.readFileSync(mf, 'utf8').replace(/^\uFEFF/, ''))) {
    if (e.status !== 'ok') continue;
    const file = path.basename(String(e.file)), text = String(e.text || '').trim(), speaker = String(e.speaker || '').trim();
    if (!/^[\w.-]+\.mp3$/.test(file)) throw new Error('arteVoice: odd file name ' + e.file);
    if (!text || !speaker) throw new Error('arteVoice: ' + file + ' has no text or speaker');
    const c = CAST.find(([re]) => re.test(speaker));
    if (c && c[1] !== e.voice_id) throw new Error('arteVoice: ' + file + ' (' + speaker + ') is not in the cast voice');
    /* one file may serve several speakers, but only for one text in one voice */
    const k = text + '\n' + speaker, w = text + '\n' + e.voice_id;
    if (seen.has(k)) throw new Error('arteVoice: twice in the manifest: ' + k.replace('\n', ' · ')); seen.add(k);
    if (text_of[file] && text_of[file] !== w) throw new Error('arteVoice: ' + file + ' has two texts or voices'); text_of[file] = w;
    out.push({ id: e.id, text, file, speaker, voice: e.voice_id });
  }
  return out;
}
function layer(s, id) {
  const tag = '<script id="' + id + '">';
  if (cnt(s, tag) !== 1) throw new Error('arteVoice: ' + tag + ' matched ' + cnt(s, tag) + 'x');
  const i = s.indexOf(tag), j = s.indexOf('</script>', i);
  return { i, j, t: s.slice(i, j) };
}
function patch(s, opts) {
  opts = opts || {};
  if (s.includes(MARK)) throw new Error('arteVoice already applied');
  if (!s.includes(W.MARK)) throw new Error('arteVoice: needs fx184w first');
  const dir = opts.dir || DIR, all = lines(dir), log = { tags: 0, own: 0, fv: 0, edits: 0, unshown: [], voices: [] };
  for (const [id, E] of LAYERS) {
    const L = layer(s, id); let t = L.t;
    for (const [a, b] of E) { t = rep(t, a, b); log.edits++ }
    if (/SpeechSynthesisUtterance|getVoices|speechSynthesis/.test(t)) throw new Error('arteVoice: device speech left in ' + id);
    s = s.slice(0, L.i) + t + s.slice(L.j);
  }
  for (const [a, b] of TOWN) { s = rep(s, a, b); log.edits++ }
  const L = all.filter(e => { const y = MADE.includes(e.text) || s.includes(e.text) || s.includes(Q(e.text).slice(1, -1)); if (!y) log.unshown.push(e.id + ' ' + e.text); return y });
  const clips = {}, map = [], keys = [];
  let tags = '';
  for (const e of L) {
    if (!tags.includes(W.TAG(e.file))) {
    if (s.includes(W.TAG(e.file))) throw new Error('arteVoice: ' + e.file + ' is already in the page');
    const d = fs.readFileSync(path.join(dir, e.file)).toString('base64');
    if (d.length < 1000) throw new Error('arteVoice: bad clip data ' + e.file);
    tags += W.TAG(e.file) + d + '</script>\n'; log.tags++;
    }
    let key = e.text;
    if (clips[e.text] || cnt(s, Q(e.text) + ':["')) { key = e.text + ' · ' + e.speaker; keys.push([key, e.file]); log.own++ } else map.push([key, e.file]);
    (clips[e.text] = clips[e.text] || []).push([e.speaker, key]);
  }
  if (L.length) {
    s = rep(s, W.TAG('F001.mp3'), tags + W.TAG('F001.mp3'));
    if (map.length) s = rep(s, W.VM_A, '});Object.assign(VMAP,{' + map.map(([k, f]) => Q(k) + ':[' + Q(f) + ',0,null]').join(',') + W.VM_A);
    let b = block(s, W.LOAD_A, W.LOAD_B, LIST); s = s.slice(0, b.i) + LIST.str(b.v.concat([...new Set(L.map(e => e.file))])) + s.slice(b.j);
    b = block(s, W.FV_A, W.FV_B, FVF);
    for (const e of L) { const v = W.VOICES[e.voice]; if (!v) { if (!log.voices.includes(e.voice)) log.voices.push(e.voice) } else if (v.fv) { b.v[e.file] = v.fv; log.fv++ } }
    s = s.slice(0, b.i) + FVF.str(b.v) + s.slice(b.j);
  }
  /* own keys are not enumerable, so no text search meets them */
  const own = keys.map(([k, f]) => 'Object.defineProperty(VMAP,' + Q(k) + ',{value:[' + Q(f) + ',0,null]});\n').join('');
  const at = 'window.HZv184w={busy:vBusy184w,';
  s = rep(s, at, own + VOZ_JS.replace('/*CLIPS*/', () => Q(clips)) + at);
  s = rep(s, '</head>', MARK + '\n</head>');
  if (opts.log) Object.assign(opts.log, log);
  return s;
}
module.exports = { patch, lines, MARK, DIR, LAYERS, TOWN, VOZ_JS };
if (require.main === module) {
  const f = process.argv[2];
  if (!f) throw new Error('usage: node tools/arte/arteVoice.js page.html [audio folder]');
  const s = fs.readFileSync(f, 'utf8'), log = {}, o = patch(s, { log, dir: process.argv[3] });
  fs.writeFileSync(f, o);
  console.log('arteVoice ok: ' + log.tags + ' clips (' + log.own + ' under their own key), ' + log.fv + ' FV entries, ' + log.edits + ' screen edits; ' + s.length + ' -> ' + o.length);
  if (log.unshown.length) console.log('  NOT USED, no screen shows the text:\n   ' + log.unshown.join('\n   '));
  if (log.voices.length) console.log('  voices without a letter: ' + log.voices.join(', '));
}
