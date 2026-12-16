/* fx157c runtime (s143, no-scroll pass, agent C): the 🎮 Parche hub and its module screens fit 1280x800 with no scroll.
   - Parche hub: its panels are regrouped into three columns (progress · ranks/phrases · modules); the module list uses the
     shared pager window.HZpage157 (tools/fx157b_rt.js) when it does not fit (Large / Larger text).
   - Sin red bosses, Detective cases, Álbum de fotos, Situaciones reales, Cazapalabras lists: pages with HZpage157 instead of scrolling.
   - The Y screen (Extras): its panels sit in three columns (two at Large / Larger text) and page; the folded
     «Mi nivel y qué practicar» pages its three panels when opened. El Director pages its panels at Large / Larger text.
   Runs after each render (MutationObserver on #view, children only, again 400 ms later once fonts and pictures settle,
   on resize and on a text-size switch). Moving a panel keeps its handlers.
   No timers for the player, no chance. Names end in 157c (one shared scope). */
(function(){
if(window.HZfit157c)return;
const pg157c=(c,sel,o)=>{try{if(c&&typeof window.HZpage157==="function")return window.HZpage157(c,sel,o)}catch(_){}return null};
function hub157c(v,force){
  const root=v.querySelector(".stack.p122");if(!root||!root.querySelector(":scope>#p122camp"))return false;
  let cols=root.querySelector(":scope>.c157cols");
  if(!cols){
    const kids=[...root.children],hdr=kids[0],camp=root.querySelector(":scope>#p122camp"),dir=root.querySelector(":scope>#p122dir");
    const rest=kids.filter(k=>k!==hdr&&k!==camp&&k!==dir);
    const mi=rest.findIndex(w=>w.querySelector(":scope>.opts"));if(mi<0)return false;
    cols=document.createElement("div");cols.className="c157cols";
    const a=document.createElement("div"),b=document.createElement("div"),c=document.createElement("div");
    a.className="c157col c157a";b.className="c157col c157b";c.className="c157col c157m";
    c.appendChild(rest[mi]);rest.slice(0,mi).forEach((e,i)=>(i<2?a:b).appendChild(e));
    rest.slice(mi+1).forEach(e=>(e.tagName==="DETAILS"?c:e.querySelector(".chip")?a:b).appendChild(e));if(dir)c.appendChild(dir);
    cols.append(a,b,c);root.appendChild(cols);root.classList.add("c157hub");
  }
  if(force||!cols.__c157){cols.__c157=1;
    const pil=cols.querySelector(".c157a>.win:has(#p122sg)"),rk=[...cols.querySelectorAll(".c157b>.win")].find(w=>w.querySelectorAll(":scope>div.small>b").length>3),o=cols.querySelector(".c157m .opts");
    [[o,":scope>button","c157hub"],[pil,":scope>div:not(.lbl)","c157pil"],[rk,":scope>div.small:has(>b)","c157rk"]].forEach(([c,sel,key])=>{if(c&&c.__hz157)c.__hz157.destroy()});
    [[o,":scope>button","c157hub"],[pil,":scope>div:not(.lbl)","c157pil"],[rk,":scope>div.small:has(>b)","c157rk"]].forEach(([c,sel,key])=>{if(!c)return;
      const col=c.closest(".c157col");if(!col)return;const lim=innerHeight-20,cb=()=>col.getBoundingClientRect().bottom;
      if(cb()<=lim)return;const below=Math.max(0,cb()-c.getBoundingClientRect().bottom);let extra=0;
      for(let k=0;k<6;k++){const h=pg157c(c,sel,{key,bottom:lim-extra,reserve:below>2?below+66:0});if(!h)return;const over=cb()-lim;if(over<=0)return;extra+=Math.max(20,Math.ceil(over))}})}
  return true}
function lists157c(v,force){
  const s=v.querySelector("#sr122 .opts:has(>button[data-boss])");if(s&&(force||!s.__hz157))pg157c(s,":scope>button",{key:"c157boss",bottom:innerHeight-26});
  const d=v.querySelector("#dt-root .win>.stack:has(>.dt-file)");if(d&&(force||!d.__hz157))pg157c(d,":scope>button",{key:"c157det",bottom:innerHeight-26});
  const ai=v.querySelector(".stack.ai118");if(ai&&(force||!ai.__c157)){ai.__c157=1;const big=/\bts[12]\b/.test(document.body.className);
    if(big)pg157c(ai,":scope>.win",{key:"c157dir",bottom:innerHeight-26});else if(ai.__hz157)ai.__hz157.destroy()}
  const y=v.querySelector(":scope>.stack:has(>#xtraNote)");if(y&&(force||!y.__hz157))pg157c(y,":scope>.win:not(#xtraNote):not(.small),:scope>details",{key:"c157y",bottom:innerHeight-20,bar:y.querySelector(":scope>.row")||undefined});
  const so=v.querySelector(":scope>.stack>.opts:has(>button[data-sit])");if(so&&(force||!so.__hz157))pg157c(so,":scope>button",{key:"c157sit",bottom:innerHeight-20});
  const cz=v.querySelector(":scope>.stack:has(>#cz52p)");if(cz&&(force||!cz.__c157)){cz.__c157=1;const bt=cz.querySelector(":scope>#cz52p"),res=bt?Math.ceil(bt.getBoundingClientRect().height)+24:60;
    [...cz.querySelectorAll(":scope>.win.stack:has(>.row)")].reverse().forEach((w,i)=>pg157c(w,":scope>.row",{key:"c157cz"+i,bottom:innerHeight-20,reserve:res,bar:w}))}
  const ex=v.querySelector(":scope>.stack>details#ex154d");if(ex&&!ex.__c157){ex.__c157=1;ex.addEventListener("toggle",()=>exFit157c(ex))}
  if(ex&&ex.open&&force)exFit157c(ex);
  const p=v.querySelector("#pcRoot .win>.row");if(p&&(force||!p.__hz157))pg157c(p,":scope>.pcCard",{key:"c157pics",bottom:innerHeight-26});
}
/* Y screen: «Mi nivel y qué practicar» (folded) pages its three panels when opened */
function exFit157c(ex){try{const yy=ex.parentElement,hy=yy&&yy.__hz157;const show=()=>{if(hy){const pp=hy.pageOf(ex);if(pp>=0&&pp!==hy.page)hy.go(pp)}};
  if(!ex.open){if(ex.__hz157)ex.__hz157.destroy();if(hy){hy.refresh();show()}return}
  show();pg157c(ex,":scope>.win",{key:"c157ex",bottom:innerHeight-20,bar:ex.querySelector(":scope>summary")||ex});if(hy){hy.refresh();show()}}catch(_){}}
let busy157c=false,ts157c="";
function run157c(force){if(busy157c)return;busy157c=true;try{const v=document.getElementById("view");if(v&&!v.hidden){hub157c(v,force);lists157c(v,force)}}catch(_){}finally{busy157c=false}}
function start157c(){const v=document.getElementById("view");if(!v)return setTimeout(start157c,500);
  let t157c=0;new MutationObserver(()=>{run157c();clearTimeout(t157c);t157c=setTimeout(()=>run157c(true),400)}).observe(v,{childList:true});
  addEventListener("resize",()=>run157c(true));
  run157c()}
/* text size switches (body.ts1 / ts2) re-measure the pages */
new MutationObserver(()=>{const t=(document.body.classList.contains("ts1")?"1":"")+(document.body.classList.contains("ts2")?"2":"");if(t===ts157c)return;ts157c=t;run157c(true)}).observe(document.body,{attributes:true,attributeFilter:["class"]});
window.HZfit157c={run:run157c};
start157c();
})();
