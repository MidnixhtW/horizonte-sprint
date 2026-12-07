
/* ===== Steam Deck: no on-screen buttons, the map fills the screen =====
   On the Deck (or any wide screen played with a controller) the right-hand button column is hidden: the controller already does
   walk, A, Next move (X) and Mandados (Y). The map takes the full width and height, and the game asks for real full screen. */
(function(){
const UA=navigator.userAgent||"";
const isDeck=/Steam ?Deck|SteamOS/i.test(UA)||(/Linux/i.test(navigator.platform||UA)&&screen.width===1280&&screen.height===800);
document.head.insertAdjacentHTML("beforeend",`<style>
body.nopad #world .pad{display:none!important}
body.nopad.deckwide #world:not([hidden]){grid-template-columns:minmax(0,1fr)!important;grid-template-areas:"hud" "stage"!important}
body.nopad .wrap{max-width:none!important;padding:4px 6px!important}
</style>`);
function apply(){const on=isDeck||(document.body.classList.contains("deckwide")&&document.body.dataset.input==="pad");
  if(document.body.classList.contains("nopad")===on)return;document.body.classList.toggle("nopad",on);
  if(typeof mode!=="undefined"&&mode==="world"&&typeof sizeCanvas==="function")requestAnimationFrame(()=>sizeCanvas())}
new MutationObserver(apply).observe(document.body,{attributes:true,attributeFilter:["data-input","class"]});
addEventListener("resize",apply);apply();
/* real full screen on the Deck: try now (Electron usually allows it), then again on the first input */
function full(){if(!isDeck||document.fullscreenElement||!document.documentElement.requestFullscreen)return;
  try{const p=document.documentElement.requestFullscreen({navigationUI:"hide"});p&&p.catch&&p.catch(()=>{})}catch(e){}}
full();["keydown","pointerdown","touchstart"].forEach(ev=>addEventListener(ev,full,{passive:true}));
addEventListener("gamepadconnected",full);
})();
