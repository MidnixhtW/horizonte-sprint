/* fx157b runtime (s143, no-scroll pass): shared pager + menu-screen fits.
   window.HZpage157(container, itemSelector, opts) splits a long list into pages that fit the screen instead of scrolling.
     container    element (or selector) holding the items
     itemSelector items inside it (e.g. '.row', ':scope>.card'); items the game already hides are left out
     opts.key     remembers the page across re-renders (default container.id); opts.start first page (0-based)
     opts.bottom  viewport y the list must end above (default: the screen / clipping box bottom)
     opts.reserve px to keep free under the list (default: whatever already sits under it, measured)
     opts.bar     'after' (default) | 'before' | an element to put the «Página 2/4» bar in
     opts.onPage  fn(page, pages) after each page change
   Returns {pages, page, go(n), next(), prev(), refresh(), destroy(), el}. Call it again after each re-render (same key keeps the page).
   Pad: LB / RB turn pages; Right on the last item / Left on the first item turn pages (and land on the first / last item);
   A still activates, B still backs out (the pager never eats them); the bar's ◀ ▶ buttons work with A, mouse and touch.
   No timers for the player, no chance. */
(function(){
if(window.HZpage157)return;
const SEL157="button,[role=button],a[href],summary,select,input[type=checkbox],[tabindex]:not([tabindex='-1'])";
const live157=[];const mem157={};
let sf157=null,fe157=null,last157=null,padPrev157={};
const shown157=e=>!!(e&&document.contains(e)&&e.getClientRects().length);
function foc157(item,last){if(!item)return null;const l=[...(item.matches&&item.matches(SEL157)?[item]:[]),...item.querySelectorAll(SEL157)].filter(e=>!e.disabled&&shown157(e));return last?l[l.length-1]:l[0]}
function setF157(el){if(!el)return;try{if(sf157)sf157(el);else{el.focus({preventScroll:true})}}catch(e){}}
function clip157(el){let bot=innerHeight;for(let e=el.parentElement;e&&e!==document.body&&e!==document.documentElement;e=e.parentElement){const cs=getComputedStyle(e);if(cs.overflowY!=="visible"){const r=e.getBoundingClientRect();bot=Math.min(bot,r.top+e.clientHeight)}}return bot}
function scroller157(el){for(let e=el;e&&e!==document.body&&e!==document.documentElement;e=e.parentElement){const cs=getComputedStyle(e);if(/(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+2)return e}return null}
function makeBar157(h){const b=document.createElement("div");b.className="hz157bar"+(h.noShoulder?" hz157ns":"");b.setAttribute("data-hz157","1");
  b.innerHTML='<button type="button" class="hz157p" aria-label="Página anterior · previous page">◀ <small>LB</small></button><span class="hz157l"><b></b><small class="hz157e"></small></span><button type="button" class="hz157n" aria-label="Página siguiente · next page"><small>RB</small> ▶</button>';
  b.querySelector(".hz157p").onclick=e=>{e.preventDefault();e.stopPropagation();h.prev()};b.querySelector(".hz157n").onclick=e=>{e.preventDefault();e.stopPropagation();h.next()};return b}
function HZpage157(container,itemSelector,opts){
  opts=opts||{};if(typeof container==="string")container=document.querySelector(container);
  if(!container)return null;
  if(container.__hz157)container.__hz157.destroy(true);
  const key=opts.key||container.id||null;
  const h={el:container,pages:1,page:0,_p:[],items:[],key,noShoulder:!!opts.noShoulder,
    go(n,focusWhere){if(!h._p.length)return h;n=Math.max(0,Math.min(h._p.length-1,n|0));h.page=n;if(key)mem157[key]=n;
      const [s,e]=h._p[n];apply(s,e);
      if(h.bar){h.bar.querySelector(".hz157l b").textContent="Página "+(n+1)+"/"+h._p.length;h.bar.querySelector(".hz157e").textContent="Page "+(n+1)+" of "+h._p.length;
        h.bar.querySelector(".hz157p").disabled=n===0;h.bar.querySelector(".hz157n").disabled=n===h._p.length-1}
      const sc=scroller157(container);if(sc)sc.scrollTop=0;
      if(focusWhere){/* first (or last) focusable on the new page; a page of plain text puts the ring on the page arrow */
        const its=h.items.slice(s,e);if(focusWhere==="last")its.reverse();let t=null;for(const it of its){t=foc157(it,focusWhere==="last");if(t)break}
        if(!t&&h.bar)t=[...h.bar.querySelectorAll("button")].find(b=>!b.disabled)||null;if(t)setF157(t)}
      try{opts.onPage&&opts.onPage(n,h._p.length)}catch(_){}
      return h},
    next(f){return h.page<h._p.length-1?h.go(h.page+1,f):h},prev(f){return h.page>0?h.go(h.page-1,f):h},
    refresh(){return layout()},
    destroy(keepMem){const i=live157.indexOf(h);if(i>=0)live157.splice(i,1);h.items.forEach(it=>it.classList.remove("hz157off"));wraps.forEach(w=>w.el.classList.remove("hz157off"));if(h.bar)h.bar.remove();h.bar=null;if(container.__hz157===h)delete container.__hz157},
    pageOf(el){const i=h.items.findIndex(it=>it===el||it.contains(el));if(i<0)return -1;return h._p.findIndex(([s,e])=>i>=s&&i<e)}};
  container.__hz157=h;let wraps=[];
  function apply(s,e){h.items.forEach((it,i)=>it.classList.toggle("hz157off",i<s||i>=e));
    if(opts.collapse)wraps.forEach(w=>w.el.classList.toggle("hz157off",!w.pin&&w.ix.every(i=>i<s||i>=e)))}
  function layout(){wraps.forEach(w=>w.el.classList.remove("hz157off"));wraps=[];
    h.items.forEach(it=>it.classList.remove("hz157off"));
    const all=[...container.querySelectorAll(itemSelector)].filter(shown157);h.items=all;h._p=[];
    if(opts.collapse){const m=new Map();all.forEach((it,i)=>{for(let a=it.parentElement;a&&a!==container;a=a.parentElement){if(!m.has(a))m.set(a,{el:a,ix:[],pin:!!a.querySelector(".hz157pin")});m.get(a).ix.push(i)}});wraps=[...m.values()]}
    if(h.bar){h.bar.remove();h.bar=null}
    if(all.length<2){h.pages=1;return h}
    h.bar=makeBar157(h);const bp=opts.bar;if(bp&&bp.nodeType===1)bp.appendChild(h.bar);else if(bp==="before")container.parentNode.insertBefore(h.bar,container);else container.parentNode.insertBefore(h.bar,container.nextSibling);
    h.bar.querySelector(".hz157l b").textContent="Página 1/9";h.bar.querySelector(".hz157e").textContent="Page 1 of 9";
    const sc=scroller157(container);if(sc)sc.scrollTop=0;try{if(document.scrollingElement)document.scrollingElement.scrollTop=0}catch(_){}
    const cr=container.getBoundingClientRect();let maxB=0;all.forEach(it=>{maxB=Math.max(maxB,it.getBoundingClientRect().bottom)});
    const padB=Math.max(0,cr.bottom-maxB);
    let viewBot,below;
    if(sc){const r=sc.getBoundingClientRect();viewBot=Math.min(innerHeight,r.top+sc.clientHeight);below=Math.max(0,(r.top+sc.scrollHeight)-cr.bottom)}
    else{viewBot=clip157(container);const de=document.scrollingElement||document.documentElement;below=Math.max(0,de.scrollHeight-cr.bottom);if(below>innerHeight)below=Math.max(0,innerHeight-cr.bottom-4)}
    if(typeof opts.bottom==="number")viewBot=Math.min(viewBot,opts.bottom);if(typeof opts.reserve==="number")below=opts.reserve;
    if(!opts.bar&&!(h.bar.parentNode===container))below=Math.max(below,h.bar.getBoundingClientRect().height+4);
    const L=viewBot-below-padB-8; /* 8 px spare: zoom rounding and late fonts */
    if(maxB<=L){h.bar.remove();h.bar=null;h.pages=1;h._p=[[0,all.length]];h.page=0;return h}
    /* split, then check every page against the real screen; a page that still spills (margins, zoom, a box under the list) tightens the limit */
    const over=()=>{const de=document.scrollingElement||document.documentElement;let o=de.scrollHeight-innerHeight;if(sc)o=Math.max(o,sc.scrollHeight-sc.clientHeight);const bb=h.bar&&h.bar.getBoundingClientRect().bottom;if(bb)o=Math.max(o,bb-viewBot);return o};
    h._inLayout=true;for(let tries=0,extra=h._extra|0;tries<4;tries++){h._p=[];let s=0,guard=0;
      while(s<all.length&&guard++<400){apply(s,all.length);let e=s+1;
        for(;e<all.length;e++){if(all[e].getBoundingClientRect().bottom>L-extra)break}
        h._p.push([s,e]);s=e}
      if(h._p.length<2)break;h.bar.querySelector(".hz157l b").textContent="Página "+h._p.length+"/"+h._p.length;
      let worst=0;h._p.forEach(([a,b])=>{if(b-a>1){apply(a,b);if(sc)sc.scrollTop=0;worst=Math.max(worst,over())}});
      if(worst<=0)break;extra+=worst+2}
    h._inLayout=false;h.pages=h._p.length;
    if(h.pages<2){apply(0,all.length);h.bar.remove();h.bar=null;return h}
    let p=typeof opts.start==="number"?opts.start:(key&&mem157[key]!=null?mem157[key]:0);
    const f=document.querySelector(".hz-pf")||document.activeElement;const fp=f&&container.contains(f)?h.pageOf(f):-1;if(fp>=0)p=fp;
    if(live157.indexOf(h)<0)live157.push(h);
    h.go(p);return h}
  container.addEventListener("focusin",ev=>{if(container.__hz157!==h)return;const p=h.pageOf(ev.target);if(p>=0&&p!==h.page)h.go(p)});
  return layout()}
function active157(){for(let i=live157.length-1;i>=0;i--){const h=live157[i];if(!document.contains(h.el)||!h.bar||!document.contains(h.bar)){if(!document.contains(h.el))live157.splice(i,1);continue}}
  const vis=live157.filter(h=>h.pages>1&&h.el.getClientRects().length&&h.bar&&h.bar.getClientRects().length);if(!vis.length)return null;
  const f=fe157||document.activeElement;return vis.find(h=>f&&(h.el.contains(f)||h.bar.contains(f)))||vis[vis.length-1]}
/* pad: chained into the shared menu hook (called every frame in menus, after the D-pad move) */
function hook157(down,fe,setFocus){
  sf157=setFocus;const before=last157;fe157=fe;const ae=document.activeElement;last157=ae&&ae!==document.body?ae:fe;
  const h=active157();if(!h)return false;
  /* a dialog or overlay outside the paged screen has the ring: the pager stays out of its way */
  if(fe&&shown157(fe)&&!h.el.contains(fe)&&!(h.bar&&h.bar.contains(fe))){const v=document.getElementById("view");if(!v||!v.contains(fe)||!v.contains(h.el))return false}
  if(fe&&fe!==before&&h.el.contains(fe)){const p=h.pageOf(fe);if(p>=0&&p!==h.page)h.go(p)} /* focus moved onto an item of another page: show that page */
  if(!h.noShoulder&&(down(4)||down(5))){const inList=fe&&h.el.contains(fe),st=down(5)?1:-1;const np=h.page+st;if(np<0||np>=h.pages)return true;h.go(np,inList?"first":null);if(!inList&&fe&&!shown157(fe))setF157(foc157(h.items[h._p[h.page][0]]));return true}
  const pad=window.HZpadM;if(pad){const pr=i=>!!(pad.buttons[i]&&(pad.buttons[i].pressed||pad.buttons[i].value>.5));const ax=pad.axes&&pad.axes[0]||0,ay=pad.axes&&pad.axes[1]||0;
    const R=pr(15)||(ax>.5&&Math.abs(ax)>Math.abs(ay)),Lf=pr(14)||(ax<-.5&&Math.abs(ax)>Math.abs(ay)),D=pr(13)||(ay>.5&&Math.abs(ay)>=Math.abs(ax)),U=pr(12)||(ay<-.5&&Math.abs(ay)>=Math.abs(ax));
    const fr=R&&!padPrev157.r,fl=Lf&&!padPrev157.l,fd=D&&!padPrev157.d,fu=U&&!padPrev157.u;padPrev157={r:R,l:Lf,d:D,u:U};
    const v157=document.getElementById("view"),inV=e=>!!e&&(h.el.contains(e)||!!(h.bar&&h.bar.contains(e))||!!(v157&&v157.contains(e)&&v157.contains(h.el)));
    if(fe&&!inV(fe))return false; /* a dialog outside the screen has the ring */
    const onBar=before&&h.bar&&h.bar.contains(before);
    /* on the page bar: Down / Right go on to the next page, Up / Left back (the bar sits under the list) */
    if(onBar&&(fd||fu)){if(fd&&h.page<h.pages-1){h.go(h.page+1,"first");return true}if(fu&&h.page>0&&fe===before){h.go(h.page-1,"last");return true}}
    if((fr||fl||fd||fu)&&before&&inV(before)&&!onBar){const [s,e]=h._p[h.page];const i=h.items.findIndex(it=>it===before||it.contains(before));
      if(i<0&&(fe===before||!fe)){/* stuck on a row that is not a page item (e.g. Menos under the list) */
        if((fr||fd)&&h.page<h.pages-1){h.go(h.page+1,"first");return true}if((fl||fu)&&h.page>0){h.go(h.page-1,"last");return true}}
      if(i>=0){const stuck=fe===before||!fe,fi=fe?h.items.findIndex(it=>it===fe||it.contains(fe)):-1;
        /* forward: Right or Down on the last item of the page (or Down with nothing below) -> next page, first item */
        if((fr||fd)&&h.page<h.pages-1&&(i===e-1&&(fi<s||fi>=e)||stuck)){h.go(h.page+1,"first");return true}
        /* back: Left or Up on the first item of the page (nothing above it but the title row) -> previous page, last item */
        if((fl||fu)&&h.page>0&&(i===s&&(fi<s||fi>=e)||stuck)){h.go(h.page-1,"last");return true}}}}
  return false}
function install157(){const prev=window.HZsc77;if(prev&&prev.__hz157)return;const w=function(down,fe,setFocus){let r=false;try{r=hook157(down,fe,setFocus)}catch(_){}if(r)return true;return prev?prev.apply(this,arguments):false};w.__hz157=1;window.HZsc77=w}
install157();
/* later modules may wrap HZsc77 again (they chain prev, so ours stays inside); re-install only if a module replaced it without chaining */
addEventListener("keydown",e=>{if(e.key!=="PageDown"&&e.key!=="PageUp")return;const h=active157();if(!h)return;e.preventDefault();e.stopPropagation();const f=document.activeElement,inL=f&&h.el.contains(f);if(e.key==="PageDown")h.next(inL?"first":null);else h.prev(inL?"first":null)},true);
let rz157=0;addEventListener("resize",()=>{clearTimeout(rz157);rz157=setTimeout(()=>{live157.slice().forEach(h=>{try{if(document.contains(h.el))h.refresh()}catch(_){}})},150)});
HZpage157.live=live157;HZpage157.refreshAll=()=>live157.slice().forEach(h=>{try{h.refresh()}catch(_){}});
window.HZpage157=HZpage157;
})();
/* ---------- fx157b screens: the ☰ menu and its list screens page instead of scrolling ----------
   After any re-render of #view (and on text-size change) a screen this pass owns is measured; if it is taller than the Deck screen,
   its blocks become page items: big blocks (grids, lists) split into their cards, the title row with Volver and tab rows stay on
   every page. Screens other passes own (battles, scenes, Parche games, talks, exams) are never touched here. */
(function(){
const BACK157=/^\s*(volver|atr[aá]s|salir|cerrar|back|close)\b/i;
/* which screens are ours: a test on the #view root; first match wins */
const MINE157=[
  v=>!!v.querySelector("#s132ptRoot"),
  v=>!!v.querySelector("#co46,#o56d,#o56s,#bkout,#bkhtml"),                /* plan: Práctica a tu medida, the timer step, backup */
  v=>/^\s*(🤝\s*)?(Friends|Amigos)|Palabras que ya sé|Words I know/.test(t157(v)),                                   /* El taller (pets, items, equipo, local) */
  v=>/^\s*🛒?\s*La Tienda|^\s*🏪|Seño Nelly|Don Chepe|Yeison|Seño Dionisia|Ruperto/.test(t157(v)), /* shops */
  v=>/Guía de Cartagena 1985/.test(t157(v)),
  v=>/^\s*🗺?\s*La Campaña/.test(t157(v)),
  v=>/Gremlin Dex|Dex de gremlins|Horizonte Pass|Locker|Casillero|Relicario|Secretos|Amigos|La Pandilla|Situaciones reales|Mapa de Charla|Tus historias|Kit de rescate|Radio Familia|Mis datos|Tu progreso|Tu ruta|Tu vida en Cartagena|Barrios por nivel|La escalera|Álbum|Cuaderno|Libreta|Mascotas|Ajustes|Settings|Operaciones|La Brújula|Brújula|Logros|Estadísticas|Locker|Temas|Situaciones|La vitrina|Equipo y estilo|Tu rincón|Mapa de palabras|Palabras que ya sé|Progreso en dibujos|Gramática|Tarjetas|Reto de 30 días|30-Day Sprint/.test(t157(v)),
  v=>!!v.querySelector("#todayTop")&&!!(v.querySelector(".menu-zone")||/Más · More/.test(v.textContent))   /* the ☰ menu itself */
];
function t157(v){const h=v.querySelector("h1,h2,h3,.s132pttop b,.title");return h?h.textContent:""}
function notMine157(v){if(typeof battle!=="undefined"&&battle&&battle.active)return true;if(document.getElementById("tz-fight")||v.querySelector(".gl48,.opt[data-sk],#hzExam,.q"))return true;return false}
function fits157(){const de=document.scrollingElement||document.documentElement;if(de.scrollHeight>innerHeight+1)return false;
  const v=document.getElementById("view");if(!v)return true;for(const e of v.querySelectorAll("*")){const cs=getComputedStyle(e);if(/(auto|scroll)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+2&&e.getClientRects().length)return false}return true}
function root157(v){let r=v;for(let k=0;k<6;k++){const kids=[...r.children].filter(e=>e.getClientRects().length&&!e.classList.contains("hz157bar"));if(kids.length===1&&kids[0].getBoundingClientRect().height>r.getBoundingClientRect().height*.7)r=kids[0];else break}return r}
/* split only list-like blocks (a grid of cards, rows of the same kind, a wrapper of sections); a single card never splits */
function list157(c,kids){if(/^(TABLE|DETAILS)$/.test(c.tagName)||c.namespaceURI!=="http://www.w3.org/1999/xhtml"||/^(CANVAS|svg|SVG|BUTTON|LABEL|P|SELECT)$/.test(c.tagName))return false; /* pictures, maps and controls never split */if(/^(UL|OL)$/.test(c.tagName))return kids.length>=2;if(kids.length<2)return false;
  const sig=e=>e.tagName+"."+(typeof e.className==="string"?e.className.replace(/\b(on|sel|hz-pf|hz157\w+|active|locked|done)\b/g,"").trim():"");const n={};kids.forEach(k=>{const g=sig(k);n[g]=(n[g]||0)+1});
  const top=Math.max(...Object.values(n));const d=getComputedStyle(c).display;
  return top>=3||(/grid/.test(d)&&kids.length>=2)||(kids.length>=3&&kids.some(k=>k.getBoundingClientRect().height>innerHeight*.5))}
/* a long list of slim full-width rows (Palabras que ya sé: 1800+ rows) is laid out in 2 or 3 columns before it pages */
function cols157(c,kids){if(c.classList.contains("hz157c2")||c.classList.contains("hz157c3"))return;
  const sig=e=>e.tagName+"."+(typeof e.className==="string"?e.className.replace(/\bhz157\w+/g,"").trim():"");const n={};kids.forEach(k=>{const g=sig(k);n[g]=(n[g]||0)+1});
  const top=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];const rows=kids.filter(k=>sig(k)===top);if(rows.length<12)return;
  if(rows.some(k=>k.getBoundingClientRect().height>64))return;
  const need=Math.max(...rows.slice(0,200).map(k=>[...k.children].reduce((a,x)=>a+x.getBoundingClientRect().width,0)+8*Math.max(0,k.children.length-1)));
  const w=c.getBoundingClientRect().width;const cls=need<=w/3-20?"hz157c3":need<=w/2-16?"hz157c2":"";if(!cls)return;
  c.classList.add(cls);kids.forEach(k=>{if(sig(k)!==top)k.classList.add("hz157span")})}
function units157(root,maxU){const out=[];
  const walk=(el,top)=>{for(const c of el.children){if(!c.getClientRects().length||c.classList.contains("hz157bar")||/^(SCRIPT|STYLE)$/.test(c.tagName))continue;
    const r=c.getBoundingClientRect(),kids=[...c.children].filter(e=>e.getClientRects().length);
    const hasText=[...c.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>2);
    const pin=top&&r.height<=170&&(r.top<root.getBoundingClientRect().top+140)&&( /* only a slim title / tab row stays on every page; a big block that happens to hold Volver pages like the rest */[...c.querySelectorAll("button,[role=button]")].some(b=>BACK157.test(b.textContent)||b.hasAttribute("data-back"))||!!c.querySelector("[role=tab]")||c.matches("[role=tablist]"));
    if(pin){c.classList.add("hz157pin");continue}
    if(r.height>maxU&&!hasText&&list157(c,kids)){cols157(c,kids);walk(c,false)}
    else if(c.tagName==="DETAILS"&&c.open&&r.height>maxU){c.classList.add("hz157u");/* an open fold taller than the screen: its rows page, summary stays with the first */
      [...c.children].forEach(x=>{if(x.tagName!=="SUMMARY"&&x.getClientRects().length){if(x.getBoundingClientRect().height>maxU&&x.children.length>=2)walk(x,false);else x.classList.add("hz157u")}})}
    else c.classList.add("hz157u")}};
  walk(root,true)}
let busy157=false,obs157=null,raf157=0;
/* a paged screen still covers the whole Deck screen: a short last page must not uncover the barrio behind it
   (the barrio would draw again under the menu: with a big save the frame rate fell to 1-2 fps and pad presses were lost) */
function cover157(v){try{v.style.minHeight="";const r=v.getBoundingClientRect(),z=v.offsetHeight?r.height/v.offsetHeight:1;const de=document.scrollingElement||document.documentElement;
  const below=Math.max(0,de.scrollHeight-r.bottom),want=innerHeight-below-Math.max(0,r.top)-1;if(want>r.height)v.style.minHeight=Math.floor(want/(z||1))+"px"}catch(_){}}
function clear157(v){v.style.minHeight="";v.querySelectorAll(".hz157u,.hz157pin").forEach(e=>e.classList.remove("hz157u","hz157pin"))}
let sig157="";
function sigOf157(v){const bar=v.querySelector(".hz157bar");return (v.getElementsByTagName("*").length-(bar?bar.getElementsByTagName("*").length+1:0))+":"+(v.textContent.length-(bar?bar.textContent.length:0))+":"+document.body.classList.contains("ts1")+document.body.classList.contains("ts2")+":"+innerHeight+":"+(document.scrollingElement||document.documentElement).scrollHeight}
function fit157(force){raf157=0;const v=document.getElementById("view");if(!v||busy157)return;
  if(typeof mode!=="undefined"&&mode==="world"){sig157="";return}if(!v.getClientRects().length){sig157="";return}
  const sg=sigOf157(v);
  if(force!==true&&sg===sig157)return;if(force!==true){retry157=0}sig157=sg;
  const old=v.__hz157r;busy157=true;
  try{
    if(old&&old.__hz157){old.__hz157.destroy(true)}clear157(v);
    if(notMine157(v)||!MINE157.some(f=>{try{return f(v)}catch(_){return false}})){v.__hz157r=null;return}
    if(fits157()){v.__hz157r=null;return}
    const root=root157(v);const rt=root.getBoundingClientRect().top;const maxU=Math.max(240,(innerHeight-Math.max(0,rt)-60)*.62);
    units157(root,maxU);
    /* real tab rows keep LB / RB; the ☰ menu's section bar (#secBar) does not: on the paged menu LB / RB turn pages */
    const tabs=[...document.querySelectorAll("#view [role=tab],#view .s132pttabs,#view [data-padlb],#view [data-padrb]")].some(e=>!e.closest("#secBar"));
    const key="fit157:"+(t157(v)||root.id||root.className).slice(0,40);
    const h=window.HZpage157(root,".hz157u",{key,collapse:true,noShoulder:tabs,bar:root});
    v.__hz157r=h&&h.pages>1?root:null;
    if(v.__hz157r)cover157(v);
  }catch(e){window.HZ157err=String(e&&e.stack||e)}
  finally{busy157=false;if(obs157)obs157.takeRecords();try{sig157=sigOf157(v)}catch(_){}settle157()}}
/* screens that open through a late render, text-size zoom and web fonts settle after the first fit: re-check for about 1.5 s;
   a pager whose bar ends past the screen re-splits tighter, a screen that still spills is fitted again (layout settling, not a game timer) */
let settleT157=[];
function settle157(){settleT157.forEach(clearTimeout);settleT157=[300,700,1100,1600].map(ms=>setTimeout(check157,ms))}
function check157(){try{if(busy157)return;const v=document.getElementById("view");if(!v||!v.getClientRects().length)return;
  const r=v.__hz157r,h=r&&r.__hz157;const de=document.scrollingElement||document.documentElement;
  if(h&&h.bar&&document.contains(h.bar)){const bb=h.bar.getBoundingClientRect().bottom,o=Math.max(de.scrollHeight-innerHeight,bb-innerHeight);
    /* the list was picked while the screen was still building (a passing extra child in #view): one real unit taller than the screen;
       a fresh fit picks the right list, so try that before tightening the pages */
    if(o>0&&!h._refit157&&(retry157++)<4){const t=h;fit157(true);const v2=document.getElementById("view"),h2=v2&&v2.__hz157r&&v2.__hz157r.__hz157;if(h2)h2._refit157=1;else t._refit157=1;return}
    if(o>0){h._extra=(h._extra|0)+o+4;busy157=true;try{h.refresh()}finally{busy157=false;if(obs157)obs157.takeRecords();sig157=sigOf157(v)}}}
  else if(!fits157()&&(retry157++)<4)fit157(true)}catch(_){}}
let retry157=0;
/* battles: the answer card's «Remember it» hint changes length per word; when «Siguiente» would end below the screen, step the card's text down to 13 then 12 px (never under 12).
   The class sits on the card, not on body, so it never re-triggers the body-class observer */
function why157(){const w=document.querySelector("#view .why"),n=document.getElementById("nq")||document.getElementById("next");if(!w)return;
  const want=()=>{if(!n||!n.getClientRects().length)return false;const de=document.scrollingElement||document.documentElement;return n.getBoundingClientRect().bottom>innerHeight-4||de.scrollHeight>innerHeight+1};
  const sk=w.closest(".stack.bt"),mem=w.querySelector(".expl>.mem");if(sk)sk.classList.remove("hz157w3");w.classList.remove("hz157w1","hz157w2","hz157w4");if(mem)mem.removeAttribute("style");
  if(want()){w.classList.add("hz157w1");if(want()){w.classList.remove("hz157w1");w.classList.add("hz157w2");if(sk&&want()){sk.classList.add("hz157w3");
    /* the longest hints: «Remember it» moves over the fight picture (idle while the answer card is up), the explanation gets the full width */
    const ar=sk.querySelector(":scope>.arena");if(mem&&ar&&want()){sk.classList.remove("hz157w3");const a=ar.getBoundingClientRect(),k=(ar.offsetWidth&&a.width/ar.offsetWidth)||1;w.classList.add("hz157w4"); /* Large text zooms the view: fixed coordinates are scaled by it */
      mem.setAttribute("style","position:fixed!important;left:"+Math.round((a.left+8)/k)+"px;top:"+Math.round((a.top+8)/k)+"px;width:"+Math.round((a.width-16)/k)+"px;max-height:"+Math.round((a.height-16)/k)+"px;margin:0!important;z-index:5;box-sizing:border-box")}}}}}
let whyT157=[];
function whyLater157(){whyT157.forEach(clearTimeout);whyT157=document.querySelector("#view .why")?[300,800,1500].map(ms=>setTimeout(()=>{try{why157()}catch(_){}},ms)):[]} /* text size and fonts settle after the first pass */
function sched157(){if(busy157||raf157)return;raf157=requestAnimationFrame(()=>requestAnimationFrame(t=>{try{why157();whyLater157()}catch(_){}fit157(t)}))}
function start157(){const v=document.getElementById("view");if(!v){setTimeout(start157,500);return}
  obs157=new MutationObserver(recs=>{if(busy157)return;if(recs.every(r=>r.target.closest&&r.target.closest(".hz157bar")))return;sched157()});
  obs157.observe(v,{childList:true,subtree:true});
  new MutationObserver(sched157).observe(document.body,{attributes:true,attributeFilter:["class"]}); /* cheap: fit157 returns at once unless the screen or the text size changed */
  document.addEventListener("toggle",sched157,true);
  /* pictures and fonts that load late grow a screen without any DOM change */
  try{new ResizeObserver(sched157).observe(v)}catch(_){}addEventListener("resize",sched157)}
/* the ☰ menu section bar (Inicio … Ajustes, also LB / RB) used to scroll to its section: on a paged menu it turns to that section page instead */
document.addEventListener("click",ev=>{const x=ev.target&&ev.target.closest&&ev.target.closest("#secBar [data-sec]");if(!x)return;
  setTimeout(()=>{const v=document.getElementById("view"),r=v&&v.__hz157r,h=r&&r.__hz157;if(!h)return;const t=document.getElementById(x.dataset.sec);if(!t)return;
    const first=x===x.parentNode.querySelector("[data-sec]");let p=first?0:h.pageOf(t);if(p<0){const i=h.items.findIndex(it=>t.contains(it));if(i>=0)p=h._p.findIndex(([s,e])=>i>=s&&i<e)}if(p<0)return;h.go(p);document.scrollingElement.scrollTop=0},0)},true);
start157();
window.HZfit157={run:()=>fit157(true),mine:MINE157};
})();
