/* arteFix: two small repairs on top of the five layers. Last step of the arte chain, after arteVoice.
   1  Barrio scenes draw the painted portrait of whoever speaks (Baye, Emily, Carmen...), through the art layer's own portrait function,
      in the same box the old pixel picture had. Baye stays inside his phone frame.
   2  Nothing closes a layer screen (Barrio, Vida, Casa, Alma) by itself any more:
      a  a dialogue kept back during a walk (flush164f) waits until no layer screen is open or opening
      b  the start-up calls for the first step (end of the welcome, brStart, the older welcome) wait for the map in the same way
      With no layer screen open both run exactly as before.
   Anchors through rep() exactly once. Refuses to apply twice. Exports patch(s). Usage: node tools/arte/arteFix.js in.html out.html */
const fs = require('fs');
const MARK = '<meta name="arteFix" content="applied">';
const RT = `<script id="arteFix_rt">
(function(){
"use strict";
if(window.HZlayer186)return;
/* on(): a layer screen is showing. busy(): showing, or about to. */
let coming=false,until=0,calm=0,timer=null;const Q=[];
const on=()=>typeof mode!=="undefined"&&mode!=="world"&&!!document.querySelector("#view #hzr");
const busy=()=>on()||coming||Date.now()<until;
const nav=()=>JSON.stringify(st.nav||null);
function look(){
 if(busy()||mode!=="world"||dlgOpen){calm=0;return}
 if(++calm<3)return;calm=0;const x=Q.shift();if(!Q.length){clearInterval(timer);timer=null}
 /* a route picked in the meantime stays as it is */
 if(!autoWalk&&(!st.nav||nav()===x.nav))x.f()}
window.HZlayer186={on,busy,
 /* now, or once the player is back on the map */
 after(f){if(!busy())return f();Q.push({f,nav:nav()});if(!timer)timer=setInterval(look,250)},
 soon(ms){until=Date.now()+ms},
 /* openScreen keeps a screen back while the stick moves: remember whether it is one of the layers' */
 tag(f){try{f.hzr186=1}catch(_){}return f},
 hold(f){coming=!!(f&&f.hzr186)},
 waiting:()=>Q.length};
})();
</script>
`;
const CSS = `<style id="arteFix">
#hzr .hzr-scene-art canvas{width:min(65%,200px);height:auto;margin-bottom:46px;border-radius:0;filter:drop-shadow(0 8px 6px #000a)}
#hzr .call186 .hzr-scene-art canvas{box-sizing:border-box;border:9px solid #0b1014;border-top-width:20px;border-bottom-width:20px;border-radius:24px;background:#3d5a60;box-shadow:0 0 0 2px #7f8d96,0 12px 26px #000a;filter:none;margin-bottom:62px}
@media(max-width:780px){#hzr .hzr-scene-art canvas{max-height:135px;width:auto}}
</style>`;
const WAIT = f => `window.HZlayer186?HZlayer186.after(${f}):${f}()`;
/* the first step, and the look again a little later */
const START = 'const go=()=>HZnext(),again=()=>{try{if(typeof mode!=="undefined"&&mode==="world"&&!((window._hzOpen51||0)>=t0))HZnext()}catch(e){}},first=()=>{go();setTimeout(()=>{' + WAIT('again') + '},900)};' + WAIT('first');
const OLD = '{HZnext();setTimeout(()=>{try{if(typeof mode!=="undefined"&&mode==="world"&&!((window._hzOpen51||0)>=t0))HZnext()}catch(e){}},900)}';
const EDITS = [
  /* 1 */
  ['const portrait=art("p_"+n.id);', 'const old=art("p_"+n.id),portrait=window.HZArte?\'<canvas class="arte-portrait" data-npc="\'+H(n.id)+\'" data-flat="true" width="400" height="400" aria-hidden="true"></canvas>\':old?\'<img alt="" src="\'+old+\'">\':"";'],
  ['(portrait?\'<img alt="" src="\'+portrait+\'">\':\'\')+\'<span>\'+H(n.n)', 'portrait+\'<span>\'+H(n.n)'],
  ['heard2();V().scrollTop=0;window.scrollTo(0,0);', 'window.HZArte?.paintPortraits?.();heard2();V().scrollTop=0;window.scrollTo(0,0);'],
  /* 2a */
  ['const x=Q164f.shift();lastShow164f=Date.now();', 'if(Q164f[0].k==="d"&&window.HZlayer186&&HZlayer186.busy())return;\n    const x=Q164f.shift();lastShow164f=Date.now();'],
  /* 2b */
  ['  setTimeout(()=>' + OLD + ',350)}', '  setTimeout(()=>{' + START + '},350)}'],
  ['RN=null;const t0=Date.now();setTimeout(()=>' + OLD + ',350)}', 'RN=null;const t0=Date.now();setTimeout(()=>{' + START + '},350)}'],
  ['()=>{toWorld();setTimeout(()=>{try{window.HZnext&&HZnext()}catch(e){}},500)}]]);', '()=>{toWorld();setTimeout(()=>{const go=()=>{try{window.HZnext&&HZnext()}catch(e){}};' + WAIT('go') + '},500)}]]);'],
  /* a layer screen on its way */
  ['LOG[LOG.length-1].held=true;', 'LOG[LOG.length-1].held=true;window.HZlayer186&&HZlayer186.hold(args[0]);'],
  ['if(!walking()){clearInterval(waitT);waitT=null;', 'if(!walking()){clearInterval(waitT);waitT=null;window.HZlayer186&&HZlayer186.hold(null);'],
  ['function open2(fn){HZvoz.fresh();openScreen(fn);', 'function open2(fn){HZvoz.fresh();openScreen(HZlayer186.tag(fn));'],
  ['resetAssist();screenPage="";openScreen(fn)}', 'resetAssist();screenPage="";openScreen(HZlayer186.tag(fn))}'],
  ['const D=document,V=()=>D.getElementById("view"),G=()=>window.HZBarrioRebuild,L=()=>window.HZVida, data=CasaData;', 'const D=document,V=()=>D.getElementById("view"),G=()=>window.HZBarrioRebuild,L=()=>window.HZVida, data=CasaData;\nconst openScreen=f=>window.openScreen(HZlayer186.tag(f));'],
  ['clearTimeout(soon);soon=setTimeout(open,30);', 'clearTimeout(soon);HZlayer186.soon(90);soon=setTimeout(open,30);'],
  ['<script id="hzr-runtime">', RT + '<script id="hzr-runtime">']
];
const cnt = (s, a) => s.split(a).length - 1;
function rep(s, a, b) {
  const k = cnt(s, a);
  if (k !== 1) throw new Error('arteFix: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  const i = s.indexOf(a);
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s) {
  if (s.includes(MARK)) throw new Error('arteFix already applied');
  for (const m of ['arteUI', 'arteArt', 'arteLines', 'arteVoice']) if (!s.includes('<meta name="' + m + '" content="applied">')) throw new Error('arteFix: runs after ' + m);
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const e = s.lastIndexOf('</body>'); if (e < 0) throw new Error('arteFix: no </body>');
  s = s.slice(0, e) + CSS + '\n' + s.slice(e);
  return rep(s, '</head>', MARK + '\n</head>');
}
module.exports = { patch, MARK, EDITS };
if (require.main === module) {
  const s = fs.readFileSync(process.argv[2], 'utf8'), o = patch(s);
  fs.writeFileSync(process.argv[3], o);
  console.log('arteFix ok: ' + EDITS.length + ' anchors; ' + s.length + ' -> ' + o.length);
}