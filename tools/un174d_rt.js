/* Console presentation: title card, screen transitions, fight feel.
   Two parts. The part before the body marker goes at the top of the page head (it runs before the game's own scripts); the part after it
   goes at the end of the page body. One shared scope per part: every top-level name ends in 174d. No random numbers (all art and offsets are seeded), nothing leaves the page,
   the save is never read for anything but "is there one", and never written.
   BOOT  1 Title card: a pixel harbour at dusk (Cartagena's walls, garitas, balconies, harbour lamps, the sea at night) drawn in a
          320x200 canvas, the «Horizonte Sprint» wordmark drawn in the embedded Pixelify Sans on the same pixel grid (alpha
          thresholded, 1 px outline), and one quiet prompt: [A] Continuar (a save exists) or [A] Empezar (no save). A / Start /
          Enter / Space / a click goes straight in. A press before the game has loaded is kept and acts as soon as it is ready.
          While the card is up the game sees no pad buttons and no keys, so the press that closes it never also answers the
          first screen; a held button stays hidden from the game until it is released (a new press goes through at once).
          Headless browsers (the build's tests) skip the card unless localStorage.hz_title174d === "1".
   BODY  2 Screen transitions: a new screen fades in and rises 6 px (200 ms, cubic-bezier(.2,.7,.2,1)); dialogs and overlays the
          same, and they fade out in 120 ms (an inert copy, so the game's DOM is never held back). Map <-> fight: a 16 px pixel
          wipe, 300 ms. Nothing here blocks input: the new screen is live under the effect from its first frame.
        3 Fight feel (cr170 fights): hitstop 4-8 frames scaling with damage (sprites hold, the foe is knocked 3 px and flashes
          white for 2 frames), a 2-4 px shake on big hits only, a crisp Pixelify damage number over the foe, and a catch card
          (a short beat after the catch, the creature, its name, «¡Se vino contigo!»). Rules, odds, rewards and learning untouched.
        4 Menu sounds already exist (tick on focus move, confirm, back through the game's AudioContext and st.sound).
   Reduced motion: no title rise, no wipe, no hitstop movement, no shake; fades and the numbers stay (opacity only). */
/*@@boot*/
(function(){
var W=window,D=document;if(W.T174d)return;
var LS=null;try{LS=W.localStorage}catch(e){}
var force=false,had=false;try{force=!!LS&&LS.getItem("hz_title174d")==="1";had=!!LS&&!!LS.getItem("horizonteSprint1")}catch(e){}
var UA=navigator.userAgent||"",show=force||!/Headless/i.test(UA);
var T=W.T174d={on:false,had:had,ready:false,pend:false,held:{},prev:{},anyHeld:false,log:[],first:true,raf:0,wm:false,readyAt:0};
var real=null;try{if(navigator.getGamepads)real=navigator.getGamepads.bind(navigator)}catch(e){}
T.pads=function(){try{return real?(real()||[]):[]}catch(e){return []}};
if(!show){T.skipped=true;return}
/* the game reads masked pads while the card is up (and a held button until it is let go) */
var OFF174d={pressed:false,touched:false,value:0};
if(real){try{navigator.getGamepads=function(){var r=T.pads();if(!T.on&&!T.anyHeld)return r;var o=[];
  for(var i=0;i<r.length;i++){var g=r[i];if(!g){o.push(g);continue}var b=[];
    for(var k=0;k<g.buttons.length;k++)b.push(T.on||T.held[g.index+":"+k]?OFF174d:g.buttons[k]);
    o.push({id:g.id,index:g.index,connected:g.connected,mapping:g.mapping,timestamp:g.timestamp,axes:T.on?[0,0,0,0].slice(0,g.axes.length):g.axes,buttons:b,vibrationActuator:g.vibrationActuator,hapticActuators:g.hapticActuators})}
  return o}}catch(e){}}
/* keys and pointer: this capture listener is the first one on window, so the game never sees them while the card is up */
var down174d={},GO174d={"Enter":1," ":1,"Spacebar":1};
var KEYS174d=["keydown","keyup","keypress"],PTR174d=["pointerdown","pointerup","mousedown","mouseup","touchstart","touchend","click","contextmenu"];
function key174d(e){if(!T.on){if(e.type==="keyup"&&down174d[e.code]){delete down174d[e.code];e.stopImmediatePropagation();e.preventDefault()}
    if(!Object.keys(down174d).length)try{KEYS174d.forEach(function(t){W.removeEventListener(t,key174d,true)})}catch(_){}return}
  if(e.ctrlKey||e.metaKey||e.altKey||/^F\d+$/.test(e.key||""))return;
  e.stopImmediatePropagation();e.preventDefault();if(e.type==="keydown"){down174d[e.code]=1;if(GO174d[e.key]&&!e.repeat)go174d("key")}}
KEYS174d.forEach(function(t){W.addEventListener(t,key174d,true)});
/* a tap or click closes the card on its pointerup; the click that follows it is swallowed too, so it never lands on the game */
function ptr174d(e){if(T.on){e.stopImmediatePropagation();if(e.type==="click"||e.type==="contextmenu")e.preventDefault();if(e.type==="pointerup"||e.type==="click"){T.eatClick=true;go174d("click")}return}
  if(e.type==="click"&&T.eatClick&&performance.now()-T.outAt<600){T.eatClick=false;e.stopImmediatePropagation();e.preventDefault()}}
PTR174d.forEach(function(t){W.addEventListener(t,ptr174d,{capture:true,passive:false})});
/* the card */
var CSS174d='#title174d{position:fixed;inset:0;z-index:2147483600;background:var(--un-bg,#0f1216);overflow:hidden;opacity:1;transition:opacity .12s cubic-bezier(.2,.7,.2,1);cursor:pointer;-webkit-user-select:none;user-select:none;margin:0;padding:0}'+
'#title174d.out{opacity:0;pointer-events:none}'+
'#title174d canvas{position:absolute;left:50%;top:50%;width:max(100vw,160vh);height:max(62.5vw,100vh);transform:translate(-50%,-50%);image-rendering:pixelated;display:block}'+
'#title174d canvas.wm{opacity:0;transition:opacity .2s cubic-bezier(.2,.7,.2,1)}#title174d canvas.wm.on{opacity:1}'+
'#title174d .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;margin:0}'+
'#title174d .pr{position:absolute;left:0;right:0;bottom:7vh;display:flex;flex-direction:column;align-items:center;gap:6px;font-family:"Chakra Petch","Atkinson Hyperlegible",system-ui,sans-serif;color:var(--un-t1,#ece7dc);line-height:1.2}'+
'#title174d .row{display:flex;align-items:center;gap:10px;font-size:18px;font-weight:500;opacity:0;transform:translateY(6px);animation:pr174d .2s cubic-bezier(.2,.7,.2,1) forwards}'+
'#title174d .k{display:inline-grid;place-items:center;box-sizing:border-box;min-width:28px;height:28px;padding:0 6px;border-radius:8px;background:var(--un-gold,#e6b450);color:var(--un-gold-ink,#1a1408);font:600 15px/1 "Chakra Petch",system-ui,sans-serif;border-bottom:2px solid #a87e2e}'+
'#title174d .en{font-size:13px;font-weight:400;color:var(--un-t2,#a9b0ba);opacity:0;animation:pr174d .2s cubic-bezier(.2,.7,.2,1) .04s forwards}'+
'#title174d .ld{font-size:14px;font-weight:400;color:var(--un-t3,#6f7782)}'+
'@keyframes pr174d{to{opacity:1;transform:none}}'+
'@media (prefers-reduced-motion:reduce){#title174d,#title174d canvas.wm{transition:none}#title174d .row,#title174d .en{animation:none;opacity:1;transform:none}}';
var css=D.createElement("style");css.id="un174d_title";css.textContent=CSS174d;(D.head||D.documentElement).appendChild(css);
var el=D.createElement("div");el.id="title174d";el.setAttribute("role","dialog");el.setAttribute("aria-label","Horizonte Sprint");
el.innerHTML='<canvas class="bg" width="320" height="200" aria-hidden="true"></canvas><canvas class="wm" width="320" height="200" aria-hidden="true"></canvas><h1 class="sr">Horizonte Sprint</h1><div class="pr" aria-live="polite"><span class="ld" lang="es">Cargando</span></div>';
/* a child of the html element, outside the page body: the page's body-wide restyles never reach it */
D.documentElement.appendChild(el);T.el=el;T.on=true;T.t0=performance.now();
/* ---------- the backdrop: the walled city at dusk, 320x200, every pixel deterministic ---------- */
var B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function hx174d(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function scene174d(c){var x=c.getContext("2d"),w=320,h=200,im=x.createImageData(w,h),p=im.data;
  function px(X,Y,col){if(X<0||Y<0||X>=w||Y>=h)return;var i=(Y*w+X)*4;p[i]=col[0];p[i+1]=col[1];p[i+2]=col[2];p[i+3]=255}
  function rect(X,Y,RW,RH,col){for(var j=Y;j<Y+RH;j++)for(var i=X;i<X+RW;i++)px(i,j,col)}
  var seed=174;function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff}
  /* sky: ordered-dither bands from night to the last warm light behind the roofs */
  var stops=[[0,"#0b0f1b"],[46,"#121830"],[78,"#1d1f3d"],[98,"#30254a"],[112,"#4c2c4d"],[122,"#713650"],[130,"#93464c"]].map(function(s){return[s[0],hx174d(s[1])]});
  for(var Y=0;Y<h;Y++){var a=stops[0],b=stops[0];for(var s=0;s<stops.length-1;s++)if(Y>=stops[s][0]){a=stops[s];b=stops[s+1]}
    var t=b[0]>a[0]?(Y-a[0])/(b[0]-a[0]):0;if(Y>=stops[stops.length-1][0]){a=b=stops[stops.length-1];t=0}
    for(var X=0;X<w;X++)px(X,Y,(B4[(Y&3)*4+(X&3)]+.5)/16<t?b[1]:a[1])}
  /* stars (a seeded spread), a few with arms */
  var sd=hx174d("#8a93a8"),sb=hx174d("#d8dcea");
  for(var k=0;k<70;k++){var sx=Math.floor(rnd()*w),sy=Math.floor(rnd()*92),br=rnd();if(sy>70&&br<.5)continue;px(sx,sy,br>.7?sb:sd);if(br>.95){px(sx-1,sy,sd);px(sx+1,sy,sd);px(sx,sy-1,sd);px(sx,sy+1,sd)}}
  /* a thin moon */
  var mo=hx174d("#eadfc2");for(var j=-8;j<=8;j++)for(var i=-8;i<=8;i++){if(i*i+j*j<=49&&!((i-3)*(i-3)+(j+2)*(j+2)<=38))px(266+i,30+j,mo)}
  /* La Popa: the hill and its convent, far left */
  var hill=hx174d("#1c1730"),conv=hx174d("#2a2340"),win=hx174d("#a8823e");
  for(var X=0;X<140;X++){var top=Math.round(97+Math.pow((X-58)/52,2)*26);for(var Y=Math.max(top,0);Y<140;Y++)px(X,Y,hill)}
  rect(48,90,20,7,conv);rect(54,86,6,4,conv);px(52,93,win);px(63,93,win);
  /* Bocagrande towers, far right */
  var tw=hx174d("#191830"),tl=hx174d("#8c6c38");
  [[226,96,9],[238,88,8],[249,100,10],[262,92,8],[274,104,9],[286,98,8],[298,108,10],[310,101,9]].forEach(function(q){rect(q[0],q[1],q[2],140-q[1],tw);
    for(var Y=q[1]+3;Y<126;Y+=4)for(var X=q[0]+2;X<q[0]+q[2]-1;X+=3)if(((X*7+Y*13)%11)<2)px(X,Y,tl)});
  /* the old city: painted houses with wooden balconies and a few lit windows */
  var FAC=["#6e3e36","#735a30","#244a49","#786e59","#2e4560","#6a3b4e","#7d4b33","#57603c"].map(hx174d);
  var dk=hx174d("#2a1c24"),bal=hx174d("#4a3020"),lit=hx174d("#e6b450"),lit2=hx174d("#c98f3e"),corn=hx174d("#9c8a6a");
  var X0=0,n=0;while(X0<w){var bw=14+((n*7)%13),bh=14+((n*11)%12),col=FAC[(n*5)%FAC.length],top=126-bh;
    rect(X0,top,bw,140-top,col);for(var i=X0;i<X0+bw;i++)px(i,top,corn);
    for(var Y=top+3;Y<136;Y+=6){for(var i=X0+2;i<X0+bw-2;i+=4){var on=((i*3+Y*5+n)%9)<2;rect(i,Y,2,3,on?(((i+Y)&1)?lit:lit2):dk)}
      if(Y<top+8&&bw>15){for(var i=X0+1;i<X0+bw-1;i++)px(i,Y+3,bal);for(var i=X0+1;i<X0+bw-1;i+=2)px(i,Y+4,bal)}}
    X0+=bw;n++}
  /* the cathedral tower, the dome of San Pedro Claver and the clock tower */
  var tow=hx174d("#7c6238"),towd=hx174d("#574429"),dome=hx174d("#4a3d34"),clk=hx174d("#e9dcb8");
  rect(146,78,12,62,tow);rect(148,72,8,6,tow);rect(150,66,4,6,towd);px(151,63,towd);px(152,63,towd);px(151,62,towd);
  for(var Y=82;Y<120;Y+=8)rect(150,Y,4,5,dk);
  for(var j=-11;j<=0;j++)for(var i=-11;i<=11;i++)if(i*i+j*j<=121)px(190+i,112+j,dome);rect(189,98,2,4,towd);rect(178,112,25,28,hx174d("#614c3a"));
  rect(112,94,14,46,hx174d("#86704b"));rect(114,88,10,6,hx174d("#725e3e"));px(118,85,towd);px(119,85,towd);rect(118,86,2,2,towd);
  for(var j=-2;j<=2;j++)for(var i=-2;i<=2;i++)if(i*i+j*j<=5)px(119+i,100+j,clk);px(119,100,dk);px(119,99,dk);
  /* the wall (las murallas): coral stone, crenels, two garitas */
  var st1=hx174d("#7e4639"),st2=hx174d("#62362b"),mort=hx174d("#552d25"),stl=hx174d("#94574a");
  rect(0,140,w,22,st1);for(var Y=143;Y<162;Y+=4){for(var X=0;X<w;X++)px(X,Y,mort);for(var X=((Y>>2)&1)*4;X<w;X+=8)px(X,Y+1,mort),px(X,Y+2,mort)}
  for(var X=0;X<w;X++){px(X,140,stl);px(X,161,st2)}
  for(var X=0;X<w;X+=8)rect(X,136,5,4,st1),rect(X,136,5,1,stl);
  [62,250].forEach(function(gx){rect(gx-5,124,11,16,stl);rect(gx-5,124,1,16,st1);rect(gx+5,124,1,16,st2);for(var i=-5;i<=5;i++)for(var j=-5;j<=0;j++)if(i*i+j*j*2<=30)px(gx+i,124+j,stl);
    px(gx,117,st2);px(gx,118,st2);rect(gx-1,129,2,5,dk)});
  /* harbour lamps on the wall, each with a pixel halo and a broken reflection on the water */
  var post=hx174d("#24232a"),lamp=hx174d("#ffd27a"),halo=hx174d("#e6b450"),halo2=hx174d("#9a6e34");
  var LX=[22,100,206,294];
  LX.forEach(function(lx){for(var j=-4;j<=4;j++)for(var i=-4;i<=4;i++){var d=i*i+j*j;if(d<=16&&d>2){var th=d<=5?.6:.26;if((B4[((j+8)&3)*4+((i+8)&3)]+.5)/16<th)px(lx+i,127+j,d<=5?halo:halo2)}}
    rect(lx,128,1,8,post);rect(lx-1,126,3,2,lamp)});
  /* the sea at night, the wall's dark reflection and the lamps' gold streaks */
  var sea=hx174d("#0b1824"),sea2=hx174d("#0e1f2e"),wave=hx174d("#1d3a4c"),refl=hx174d("#2a2330");
  for(var Y=162;Y<h;Y++)for(var X=0;X<w;X++)px(X,Y,(Y&1)?sea:sea2);
  for(var Y=162;Y<172;Y++)for(var X=0;X<w;X++)if(((X+Y*3)%5)<(172-Y)/3)px(X,Y,refl);
  for(var k=0;k<46;k++){var wx=Math.floor(rnd()*w),wy=166+Math.floor(rnd()*34),wl=2+Math.floor(rnd()*6);for(var i=0;i<wl;i++)px(wx+i,wy,wave)}
  var gold=hx174d("#c79a46"),gold2=hx174d("#7d6234");
  LX.forEach(function(lx){for(var Y=164;Y<h;Y+=3){var far=(Y-164)/36,wl=1+((Y*7+lx)%4);var off=((Y*5+lx)%5)-2;for(var i=0;i<wl;i++)px(lx+off+i-1,Y,far<.5?gold:gold2)}});
  /* a lancha at anchor */
  var hull=hx174d("#14141c"),sail=hx174d("#8f8570");rect(242,180,18,2,hull);rect(244,182,14,1,hull);rect(251,166,1,14,hull);for(var j=0;j<12;j++)rect(252,167+j,Math.floor(j/2)+1,1,sail);
  x.putImageData(im,0,0)}
/* ---------- the wordmark, on the same pixel grid ---------- */
function wm174d(fam){var c=el.querySelector("canvas.wm");if(!c)return;var x=c.getContext("2d"),o=D.createElement("canvas");o.width=320;o.height=200;var g=o.getContext("2d");
  var t1="Horizonte ",t2="Sprint",sz=26,w1,w2;
  for(;sz>12;sz--){g.font=sz+'px '+fam;w1=g.measureText(t1).width;w2=g.measureText(t2).width;if(w1+w2<=292)break}
  var X=Math.round((320-w1-w2)/2),Y=58;g.textBaseline="alphabetic";g.fillStyle="#ffffff";g.fillText(t1,X,Y);g.fillStyle="#ff0000";g.fillText(t2,X+w1,Y);
  var d=g.getImageData(0,0,320,200).data,M=new Uint8Array(320*200);
  for(var i=0;i<M.length;i++)if(d[i*4+3]>=120)M[i]=d[i*4+1]>128?1:2;
  var out=x.createImageData(320,200),p=out.data,C1=[236,231,220],C2=[230,180,80],OL=[15,18,22];
  function put(i,c){p[i*4]=c[0];p[i*4+1]=c[1];p[i*4+2]=c[2];p[i*4+3]=255}
  for(var y=1;y<199;y++)for(var x0=1;x0<319;x0++){var i=y*320+x0;if(M[i]){put(i,M[i]===1?C1:C2);continue}
    var ol=false;for(var dy=-1;dy<=1&&!ol;dy++)for(var dx=-1;dx<=1;dx++)if(M[i+dy*320+dx]){ol=true;break}
    if(!ol&&(M[i-320]||M[i-640]||M[i-321]||M[i-319]))ol=true;if(ol)put(i,OL)}
  x.putImageData(out,0,0);c.classList.add("on");T.wm=fam}
function pix174d(){try{var f=null;D.fonts.forEach(function(ff){if(/Pixelify/i.test(ff.family))f=ff});if(!f)return null;if(f.status==="loaded")return f;if(f.status==="unloaded")f.load().catch(function(){});return null}catch(e){return null}}
function prompt174d(){var pr=el.querySelector(".pr");if(!pr)return;var es=T.had?"Continuar":"Empezar",en=T.had?"Continue":"Start";
  pr.innerHTML='<span class="row" lang="es"><kbd class="key174b k">A</kbd><span>'+es+'</span></span><span class="en">'+en+'</span>'}
function go174d(src){if(!T.on)return;if(!T.ready){T.pend=src||"pad";T.log.push({t:"buffered",src:src,at:Math.round(performance.now())});return}
  T.on=false;T.outAt=performance.now();
  var r=T.pads();for(var i=0;i<r.length;i++){var g=r[i];if(!g)continue;for(var k=0;k<g.buttons.length;k++)if(g.buttons[k]&&g.buttons[k].pressed)T.held[g.index+":"+k]=1}
  T.anyHeld=Object.keys(T.held).length>0;el.classList.add("out");setTimeout(function(){try{el.remove()}catch(e){}},180);
  setTimeout(function(){try{PTR174d.forEach(function(t){W.removeEventListener(t,ptr174d,true)})}catch(_){}},650);
  try{var J=W.HZjuice169e;if(J&&J.snd&&typeof J.snd.confirm==="function")J.snd.confirm()}catch(e){}
  T.log.push({t:"enter",src:src,at:Math.round(T.outAt)});try{W.dispatchEvent(new CustomEvent("hz:title174d",{detail:{src:src}}))}catch(e){}
  if(!T.raf)T.raf=requestAnimationFrame(loop174d)}
T.enter=go174d;
var n174d=0;
function loop174d(){if(!T.on&&!T.anyHeld){T.raf=0;return}n174d++;
  var r=T.pads(),a=false;
  for(var i=0;i<r.length;i++){var g=r[i];if(!g)continue;for(var k=0;k<g.buttons.length;k++){var id=g.index+":"+k,p=!!(g.buttons[k]&&g.buttons[k].pressed);
    if(T.on){if(p&&!T.prev[id]&&!T.first&&(k===0||k===9))a=true}else if(T.held[id]&&!p)delete T.held[id];T.prev[id]=p}}
  T.first=false;T.anyHeld=Object.keys(T.held).length>0;
  if(T.on){
    if(!T.ready){var rd=(D.readyState==="complete"||W.HZ174drt)&&!!W.HZ81ok;if(!rd&&D.readyState==="complete"){if(!T.cAt)T.cAt=performance.now();else if(performance.now()-T.cAt>6000)rd=true}
      if(rd){T.ready=true;T.readyAt=performance.now();prompt174d();if(T.pend){var s=T.pend;T.pend=false;setTimeout(function(){go174d(s)},0)}}}
    if(!T.wm&&n174d%6===0){if(pix174d())wm174d('"Pixelify Sans"');else if(T.ready&&performance.now()-T.readyAt>1500)wm174d('"Press Start 2P",monospace')}
    if(a)go174d("pad")}
  T.raf=requestAnimationFrame(loop174d)}
try{scene174d(el.querySelector("canvas.bg"))}catch(e){}
T.raf=requestAnimationFrame(loop174d);
})();
/*@@body*/
(function(){
if(window.HZfx174d)return;
const W174d=window,D174d=document,EASE174d="cubic-bezier(.2,.7,.2,1)";
const RM174d=()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(_){return false}};
const FX174d=W174d.HZfx174d={log:[],hits:0,wipes:0,enters:0,pops:0,ghosts:0,cards:0,sig:undefined};
W174d.HZ174drt=1;
/* main-thread cost of this runtime (read by HZfx174d) */
const CO174d=FX174d.cost={n:0,sum:0,max:0};
const tm174d=f=>function(){const t=performance.now();try{return f.apply(this,arguments)}finally{const d=performance.now()-t;CO174d.n++;CO174d.sum+=d;if(d>CO174d.max)CO174d.max=d}};
const lg174d=o=>{o.at=Math.round(performance.now());FX174d.log.push(o);if(FX174d.log.length>200)FX174d.log.shift()};
/* ---------- 2 screen transitions ---------- */
function sig174d(){const v=D174d.getElementById("view"),w=D174d.getElementById("world");if(!v)return "none";
  if(v.hidden||getComputedStyle(v).display==="none")return w&&!w.hidden?"world":"none";
  const c=v.firstElementChild;if(!c)return "empty";let s=(c.id||"")+"."+[...c.classList].filter(x=>!/^(hz-|no\d|vin$|in174d)/.test(x)).sort().join(".");
  if(c.id==="cr170root"){try{s+=":"+W174d.HZcr170.state().scr}catch(_){}}return s}
const bat174d=s=>/(^|\.)bt(\.|$)|:battle$/.test(s||"");
function enter174d(el,kind){if(!el)return;FX174d.enters++;lg174d({t:"enter",kind});
  try{(el.getAnimations?el.getAnimations():[]).forEach(a=>{if(a.id==="in174d")a.cancel()})}catch(_){}
  const k=RM174d()?[{opacity:0},{opacity:1}]:[{opacity:0,transform:"translateY(6px)"},{opacity:1,transform:"none"}];
  try{const a=el.animate(k,{duration:RM174d()?120:200,easing:EASE174d});a.id="in174d"}catch(_){}}
/* ---------- the map <-> fight pixel wipe (16 px cells, 300 ms, never blocks input) ---------- */
let wc174d=null,wr174d=0;const B4b174d=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function wipe174d(into){FX174d.wipes++;lg174d({t:"wipe",into,rm:RM174d()});if(RM174d())return;
  if(!wc174d||!wc174d.isConnected){wc174d=D174d.createElement("canvas");wc174d.id="wp174d";wc174d.setAttribute("aria-hidden","true");D174d.body.appendChild(wc174d)}
  const cw=Math.ceil(innerWidth/16),ch=Math.ceil(innerHeight/16);wc174d.width=cw;wc174d.height=ch;const x=wc174d.getContext("2d"),im=x.createImageData(cw,ch),p=im.data,DUR=300*(FX174d.slow||1),T0=performance.now();/* slow: a test knob for screenshots */
  const th=new Float32Array(cw*ch);for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const d=(i+j)/(cw+ch-2||1);th[j*cw+i]=(.72*(into?d:1-d)+.28*(B4b174d[(j&3)*4+(i&3)]+.5)/16)*DUR}
  for(let k=0;k<th.length;k++){p[k*4]=15;p[k*4+1]=18;p[k*4+2]=22}
  wc174d.style.display="block";cancelAnimationFrame(wr174d);
  const fr=tm174d(()=>{const t=performance.now()-T0;for(let k=0;k<th.length;k++)p[k*4+3]=t<th[k]?255:0;x.putImageData(im,0,0);if(t<DUR)wr174d=requestAnimationFrame(fr);else{wc174d.style.display="none";wr174d=0}});fr()}
function change174d(){const s=sig174d();if(s===FX174d.sig)return;const prev=FX174d.sig;FX174d.sig=s;if(prev===undefined)return;
  const cc=D174d.getElementById("cc174d");if(cc)cc.remove();
  if(bat174d(s)!==bat174d(prev)&&(bat174d(s)||s==="world"||bat174d(prev)))return wipe174d(bat174d(s));
  if(s==="world")return enter174d(D174d.getElementById("stage")||D174d.getElementById("world"),"world");
  if(s!=="none"&&s!=="empty")enter174d(D174d.getElementById("view"),"view")}
function viewMut174d(recs){let vin=false;for(const r of recs)if(r.type==="attributes"&&r.attributeName==="class"&&!/\bvin\b/.test(r.oldValue||"")&&r.target.classList.contains("vin"))vin=true;
  const s0=FX174d.sig;change174d();if(vin&&FX174d.sig===s0&&!bat174d(s0))enter174d(D174d.getElementById("view"),"view");chkCatch174d()}
/* dialogs and overlays: fade + rise in, an inert copy fades out in 120 ms */
const OV174d='.overlay,[role="dialog"],[aria-modal="true"]';
function ovAdd174d(n){if(n.nodeType!==1||!n.matches||!n.matches(OV174d)||/174/.test(n.id||"")||n.classList.contains("gh174d"))return;n.classList.add("ov174d");FX174d.pops++;lg174d({t:"pop"});
  requestAnimationFrame(()=>{try{const cs=getComputedStyle(n);n.__cs174d={position:cs.position,top:cs.top,left:cs.left,right:cs.right,bottom:cs.bottom,width:cs.width,height:cs.height,zIndex:cs.zIndex,background:cs.background,display:cs.display,placeItems:cs.placeItems,alignItems:cs.alignItems,justifyContent:cs.justifyContent,padding:cs.padding,boxSizing:"border-box"}}catch(_){}});
  const card=n.firstElementChild;try{n.animate([{opacity:0},{opacity:1}],{duration:RM174d()?120:200,easing:EASE174d});if(card&&!RM174d())card.animate([{transform:"translateY(6px)"},{transform:"none"}],{duration:200,easing:EASE174d})}catch(_){}}
function ovGone174d(n){if(n.nodeType!==1||!n.classList||!n.classList.contains("ov174d")||!n.__cs174d)return;FX174d.ghosts++;
  try{const g=n.cloneNode(true);g.removeAttribute("id");g.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));
    const a=n.querySelectorAll("canvas"),b=g.querySelectorAll("canvas");b.forEach((c,i)=>{try{c.getContext("2d").drawImage(a[i],0,0)}catch(_){}});
    g.classList.remove("overlay","ov174d");g.classList.add("gh174d");g.removeAttribute("role");g.removeAttribute("aria-modal");g.setAttribute("aria-hidden","true");g.setAttribute("inert","");
    Object.assign(g.style,n.__cs174d,{pointerEvents:"none",margin:"0"});if(g.style.position==="static"||g.style.position==="relative")g.style.position="fixed";
    D174d.body.appendChild(g);const an=g.animate([{opacity:1},{opacity:0}],{duration:120,easing:EASE174d,fill:"forwards"});an.onfinish=()=>g.remove();setTimeout(()=>{try{g.remove()}catch(_){}},400)}catch(_){}}
function bodyMut174d(recs){const added=[],gone=[];for(const r of recs){r.addedNodes.forEach(n=>added.push(n));r.removedNodes.forEach(n=>gone.push(n))}
  added.forEach(ovAdd174d);if(!RM174d()&&!added.some(n=>n.classList&&n.classList.contains("ov174d")))gone.forEach(ovGone174d)}
/* the map's talk box */
function dlgMut174d(recs){for(const r of recs){const d=r.target;if(r.attributeName==="hidden"&&r.oldValue!==null&&!d.hidden)enter174d(d,"dlg")}}
/* ---------- 3 fight feel ---------- */
function shake174d(a,amp){if(!amp||RM174d())return;FX174d.lastShake={amp,at:Math.round(performance.now())};
  try{a.animate([{transform:"translate(0,0)"},{transform:`translate(${amp}px,0)`},{transform:`translate(${-amp}px,${amp>2?1:0}px)`},{transform:`translate(${Math.ceil(amp/2)}px,0)`},{transform:"translate(0,0)"}],{duration:140,easing:"linear"})}catch(_){}}
function num174d(e,f,dmg){const box=f&&f.parentElement;if(!box)return;const n=D174d.createElement("span");n.className="dn174d"+(e.fit===2?" sup":e.fit===.5?" weak":"");n.textContent=String(dmg);n.setAttribute("aria-hidden","true");pxf174d(n);
  n.style.left=`calc(50% + ${((FX174d.hits%3)-1)*14}px)`;box.appendChild(n);
  try{if(!RM174d())n.animate([{transform:"translate(-50%,6px)",opacity:0},{transform:"translate(-50%,-6px)",opacity:1,offset:.16},{transform:"translate(-50%,-16px)",opacity:1,offset:.72},{transform:"translate(-50%,-22px)",opacity:0}],{duration:760,easing:EASE174d,fill:"forwards"});
    else n.animate([{opacity:1},{opacity:1,offset:.72},{opacity:0}],{duration:900,fill:"forwards"})}catch(_){}
  setTimeout(()=>{try{n.remove()}catch(_){}},1000)}
/* the pixel face as an inline !important: un174a's body-wide font rule (ten :not(#id) on html) outranks any stylesheet selector here */
const PXF174d='"Pixelify Sans","Press Start 2P",monospace';
function pxf174d(n){try{n.style.setProperty("font-family",PXF174d,"important");n.style.setProperty("letter-spacing","0","important")}catch(_){}}
/* called from the fight's hit effect; returns true when it drew the hit */
W174d.HZhit174d=tm174d(function(e,a,f,rm){const dmg=e.dmg|0;let F=null;try{const S=W174d.HZcr170.state().S;F=S.foes[S.f]}catch(_){}
  const big=e.fit===2||!!e.od||!!e.firma||!!(F&&F.max&&dmg>=F.max*.3);
  const frames=Math.max(4,Math.min(8,4+Math.floor(dmg/10)+(big?1:0))),amp=big?Math.min(4,2+(e.fit===2?1:0)+(e.od?1:0)):0;
  FX174d.hits++;lg174d({t:"hit",dmg,frames,big,amp:rm?0:amp,rm:!!rm});
  if(rm){num174d(e,f,dmg);return true}
  const ms=Math.round(frames*1000/60);a.classList.add("hs174d");if(f)f.classList.add("fl174d");
  setTimeout(()=>{if(f)f.classList.remove("fl174d")},34);
  setTimeout(tm174d(()=>{a.classList.remove("hs174d");shake174d(a,amp);num174d(e,f,dmg)}),ms);return true});
/* the catch card: a short beat after the catch effect, then the creature and its name; it never takes input */
let cw174d=null;
function chkCatch174d(){let st;try{st=W174d.HZcr170&&W174d.HZcr170.state()}catch(_){return}const S=st&&st.S;if(!S||S.phase!=="caught"||cw174d===S)return;cw174d=S;
  const F=S.foes[S.f],ctx=st.ctx||{},t0=performance.now();
  const wait=()=>{const fo=D174d.getElementById("crFoe"),done=fo&&(fo.classList.contains("crcatch170b")||fo.classList.contains("crglow170b"));
    if(done||performance.now()-t0>3200)return setTimeout(tm174d(()=>card174d(F,ctx,fo)),RM174d()?200:640);setTimeout(wait,80)};setTimeout(wait,80)}
function card174d(F,ctx,src){if(!F)return;let nm="";try{nm=W174d.HZcr170._t.fname(F.id,F.form)}catch(_){}
  if(!nm){try{const sp=(W174d.CR170DATA.species||[]).find(x=>x.id===F.id);nm=sp&&sp.forms?sp.forms[Math.max(0,(F.form|0)-1)]||sp.forms[0]:""}catch(_){}}if(!nm)nm=F.id;
  const old=D174d.getElementById("cc174d");if(old)old.remove();
  const c=D174d.createElement("div");c.id="cc174d";c.setAttribute("role","status");c.setAttribute("aria-live","polite");
  const neu=ctx&&ctx.newId===F.id;
  c.innerHTML=`<div class="in"><canvas aria-hidden="true"></canvas><b class="nm"></b><span class="ln" lang="es">¡Se vino contigo!</span><span class="en">It came with you.</span>${neu?'<span class="nw" lang="es">Nueva en tu corral<span class="en">New in your corral</span></span>':""}</div>`;
  c.querySelector(".nm").textContent=nm;pxf174d(c.querySelector(".nm"));
  const cv=c.querySelector("canvas");try{const s=src||D174d.getElementById("crFoe");if(s&&s.width){cv.width=s.width;cv.height=s.height;cv.getContext("2d").drawImage(s,0,0);const px=Math.min(128,s.width);cv.style.width=cv.style.height=px+"px"}else cv.remove()}catch(_){cv.remove()}
  const ar=D174d.getElementById("crArena");if(ar){const r=ar.getBoundingClientRect();c.style.left=Math.round(r.left+r.width/2)+"px";c.style.top=Math.round(r.top+r.height/2)+"px"}
  D174d.body.appendChild(c);FX174d.cards++;lg174d({t:"card",id:F.id,nm});
  const inn=c.firstElementChild;try{if(RM174d())inn.animate([{opacity:0},{opacity:1}],{duration:120,fill:"both"});
    else{inn.animate([{opacity:0,transform:"scale(.94)"},{opacity:1,transform:"none"}],{duration:200,easing:EASE174d,fill:"both"});if(cv.isConnected)cv.animate([{transform:"translateY(6px)"},{transform:"none"}],{duration:200,easing:EASE174d})}}catch(_){}
  setTimeout(()=>{try{const a=inn.animate([{opacity:1},{opacity:0}],{duration:120,easing:EASE174d,fill:"forwards"});a.onfinish=()=>c.remove()}catch(_){c.remove()}},1900);setTimeout(()=>{try{c.remove()}catch(_){}},2400)}
/* ---------- wiring ---------- */
function init174d(){const v=D174d.getElementById("view");if(!v||!D174d.body)return setTimeout(init174d,200);
  FX174d.sig=sig174d();
  new MutationObserver(tm174d(viewMut174d)).observe(v,{childList:true,attributes:true,attributeFilter:["class","hidden","style"],attributeOldValue:true});
  const w=D174d.getElementById("world");if(w)new MutationObserver(tm174d(()=>change174d())).observe(w,{attributes:true,attributeFilter:["hidden","style"]});
  new MutationObserver(tm174d(bodyMut174d)).observe(D174d.body,{childList:true});
  const dl=D174d.getElementById("dlg");if(dl)new MutationObserver(tm174d(dlgMut174d)).observe(dl,{attributes:true,attributeFilter:["hidden"],attributeOldValue:true})}
init174d();
})();
