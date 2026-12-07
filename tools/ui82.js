/* ui82: (1) menu screens that are empty for a new player stay hidden until they have something to show;
   (2) Spire / battle orbs show the pad button that answers them (A B X Y, or PlayStation shapes). */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('ui82-applied')) throw new Error('ui82 already applied');
const css = `<style id="ui82">
body[data-input=pad] .bt .opts.orbs>.orbopt .orb{font-size:0!important}
body[data-input=pad] .bt .opts.orbs>.orbopt .orb::after{font-size:18px!important;line-height:1}
body[data-input=pad] .bt .opts.orbs>.orbopt:nth-child(1) .orb::after{content:"A"}
body[data-input=pad] .bt .opts.orbs>.orbopt:nth-child(2) .orb::after{content:"B"}
body[data-input=pad] .bt .opts.orbs>.orbopt:nth-child(3) .orb::after{content:"X"}
body[data-input=pad] .bt .opts.orbs>.orbopt:nth-child(4) .orb::after{content:"Y"}
body[data-input=pad][data-pad77=ps] .bt .opts.orbs>.orbopt:nth-child(1) .orb::after{content:"✕"}
body[data-input=pad][data-pad77=ps] .bt .opts.orbs>.orbopt:nth-child(2) .orb::after{content:"○"}
body[data-input=pad][data-pad77=ps] .bt .opts.orbs>.orbopt:nth-child(3) .orb::after{content:"□"}
body[data-input=pad][data-pad77=ps] .bt .opts.orbs>.orbopt:nth-child(4) .orb::after{content:"△"}
[data-hide82]{display:none!important}
</style>`;
const js = `<script id="ui82js">(function(){
  var WORDY=/^(Flashcards|Word web|Visual progress|Grammar|Words I know|Tu progreso)/, STORY=/^Historia/;
  function words(){try{return Object.keys((st&&st.cz&&st.cz.w)||{}).length}catch(e){return 0}}
  function beats(){try{return !!(st&&st.beats&&st.beats.length)}catch(e){return false}}
  function tidy(){try{
    var v=document.getElementById('view');if(!v)return;
    var few=words()<10,noStory=!beats();
    v.querySelectorAll('button').forEach(function(b){
      var t=(b.textContent||'').replace(/^[^A-Za-zÁ-úñ]+/,'');
      var hide=(few&&WORDY.test(t))||(noStory&&STORY.test(t));
      if(hide)b.setAttribute('data-hide82','');else b.removeAttribute('data-hide82');
    });
  }catch(e){}}
  var rm=window.renderMenu;
  if(typeof rm==='function'){window.renderMenu=function(){var r=rm.apply(this,arguments);tidy();return r}}
  window.HZtidy82=tidy;
})();</script>`;
if (s.split('</head>').length < 2 || s.lastIndexOf('</body>') < 0) throw new Error('ui82: anchors');
s = s.replace('</head>', css + '<meta name="hz-ui" content="ui82-applied"></head>');
const at = s.lastIndexOf('</body>');
s = s.slice(0, at) + js + s.slice(at);
fs.writeFileSync(F, s);
console.log('ui82 ok');
