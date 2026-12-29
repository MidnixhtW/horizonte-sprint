/* cv08 Deck en la página: the game pauses itself and comes back with its sound, a frame limit is no longer read as a
   slow machine, the town sound dips under voices, music is decoded when it is first wanted, an idle map stops
   rewriting the save, and nothing on the page can be selected, dragged or pointed at while the pad is in use. */
const ID = "cv08", MARK = '<meta name="cv08" content="applied">';

/* [label, anchor, replacement] */
const EDITS = [
  ["frame gaps: a hole clears the window, nothing is sampled while paused, work is noted beside each gap",
    'if(document.hidden||d>1000||d<1||typeof mode==="undefined"||(mode!=="world"&&mode!=="battle"))return;GOV.frames.push(d);',
    'if(d>1000){GOV.frames=[];HZcv08.gap(d)}if(document.hidden||d>1000||d<1||typeof mode==="undefined"||(mode!=="world"&&mode!=="battle")||HZcv08.still())return;GOV.frames.push(d);HZcv08.sample();'],
  ["slow is judged by work and by the frame limit",
    "if(avg>25||avg>base*1.3||spikes>.08){GOV.good=0;",
    "if(HZcv08.slow(f,base)){GOV.good=0;"],
  ["good is judged the same way",
    "else if(avg<18.5&&avg<base*1.08&&spikes<.02){GOV.slow=0;",
    "else if(HZcv08.good(f,base)){GOV.slow=0;"],
  ["a saved tier starts low",
    "govApply(st.prog.gTier||0);requestAnimationFrame(t=>{GOV.last=t;requestAnimationFrame(govTick)});",
    "HZcv08.gov=GOV;govApply(HZcv08.bootTier(st.prog.gTier));requestAnimationFrame(t=>{GOV.last=t;requestAnimationFrame(govTick)});"],
  /* the music loop already loads the track it wants, so only the short effects are decoded at boot */
  ["music is decoded when first wanted",
    'const wake=()=>{const c=ctx();if(c&&c.state==="suspended")c.resume();if(st.music){load("town");load("battle")}SAMPLED.forEach(load)};',
    'const wake=()=>{const c=ctx();if(c&&c.state==="suspended")c.resume();SAMPLED.forEach(load)};'],
  /* while the page is still loading the story is not there to say it has its own sound, and the town track was
     decoded for nothing */
  ["no music choice before the page has loaded",
    "function wantTrack(){if(!st.music||!st.sound||document.hidden||",
    'function wantTrack(){if(document.readyState!=="complete"||!st.music||!st.sound||document.hidden||'],
  /* the game's own "Activar sonido" button: never put up while paused or while the sound is still coming back,
     and offered to the runtime for a wake that leaves the sound dead */
  ["the sound button waits for the pause to end",
    "function showBar64(){if(bar64||!document.body)return;",
    "HZcv08.bar=()=>showBar64();function showBar64(){if(bar64||!document.body||HZcv08.still())return;"],
  ["the sound button reads Spanish first",
    'bar64.textContent="\u{1F50A} Turn on sound \u00b7 Activar sonido";',
    'bar64.textContent="Activar sonido \u00b7 Turn on sound";'],
  ["the ambience is published",
    "if(!ambient){ambient=new Audio(audioSrc);ambient.loop=true;ambient.volume=.32}",
    "if(!ambient){ambient=new Audio(audioSrc);ambient.loop=true;ambient.volume=.32;if(window.HZcv08)HZcv08.amb(ambient)}"],
  ["the daily timer saves only what changed",
    "c.progress=Math.max(0,prog);",
    "{const was=c.progress;c.progress=Math.max(0,prog);if(c.progress===was&&c.progress<c.goal)return}"]
];

const CSS = `html,body,body *{-webkit-user-select:none!important;user-select:none!important}
img,canvas,svg,a{-webkit-user-drag:none!important}
body[data-input="pad"],body[data-input="pad"] *{cursor:none!important}
body.hzcv08-calm .shake,body.hzcv08-calm .flash,body.hzcv08-calm .arena.miss,body.hzcv08-calm .hit84,body.hzcv08-calm .tz-foe.hit .art{animation:none!important}
body.hzcv08-calm .overlay[style*="background: rgb(255, 255, 255)"]{display:none!important}`;

const anchors = EDITS.map(e => e[1]);

function patch(html, o) {
  for (const [label, a, b] of EDITS) html = o.rep(html, a, b, label);
  o.style(ID, CSS);
  o.early(ID, o.read("cv08_rt.js"));
  o.log.edits = EDITS.length;
  return html;
}

module.exports = { patch, anchors, MARK };
