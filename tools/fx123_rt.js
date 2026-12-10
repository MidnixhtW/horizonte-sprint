(function(){
/* 1. Route tip: pressing X / tapping the route button now walks the player to the goal (any move key or d-pad stops it, as autoWalk already does) */
let intent=0;
const NEXT_SEL="#obj72,#hudNext,[data-hz-next-fixed],[data-goal113]";
/* window capture runs before the document capture handler in fx117 that stops the event */
window.addEventListener("click",e=>{try{if(e.target&&e.target.closest&&e.target.closest(NEXT_SEL))intent=Date.now()}catch(_){}},true);
const nx0=window.HZnext;
window.HZnext=function(){
  const mine=Date.now()-intent<400;intent=0;
  const was=typeof autoWalk!=="undefined"&&autoWalk;
  const r=nx0&&nx0.apply(this,arguments);
  try{
    if(mine&&typeof mode!=="undefined"&&mode==="world"&&!(typeof dlgOpen!=="undefined"&&dlgOpen)&&st&&st.nav){
      try{navRefresh()}catch(_){}
      if(typeof navPath!=="undefined"&&navPath&&navPath.length){
        autoWalk=true;try{updHud()}catch(_){}
        if(!was)try{toast("🧭 Te llevo: pulsa cualquier flecha para parar · Walking you there; press any arrow to stop")}catch(_){}
        autoStep()}}
  }catch(_){}
  return r};
window.HZnext123=true;
/* 2. Keyboard dead after the opening dialog: when the dialog closes back to the map, drop focus from whatever hidden element held it and focus the map */
function refocus(){try{
  const a=document.activeElement;if(a&&a!==document.body&&a.blur)a.blur();
  const c=(typeof cv!=="undefined"&&cv)||document.querySelector("#stage canvas,canvas");
  if(c&&c.focus){if(!c.hasAttribute("tabindex"))c.setAttribute("tabindex","-1");c.style.outline="none";c.focus({preventScroll:true})}}catch(_){}}
const world=()=>typeof mode!=="undefined"&&mode==="world";
const dlg=document.getElementById("dlg");
if(dlg)new MutationObserver(()=>{if(dlg.hidden)setTimeout(()=>{try{if(world()&&!document.querySelector(".overlay"))refocus()}catch(_){}},0)}).observe(dlg,{attributes:true,attributeFilter:["hidden"]});
/* safety net: a move key on the map while focus sits on an element that is not on screen */
window.addEventListener("keydown",e=>{try{
  if(!world()||!/^(Arrow(Up|Down|Left|Right)|[wasdWASD])$/.test(e.key))return;
  const a=document.activeElement;if(!a||a===document.body||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;
  if(!a.getClientRects().length||(a.closest&&a.closest("[hidden]")))refocus()}catch(_){}},true);
window.HZ123ok=true;
})();
