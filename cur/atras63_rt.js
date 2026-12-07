/* ---------- 63. Atrás: Back works everywhere, nothing hides under the top HUD (Steam Deck, 2026-12-01) ----------
   1  The gamepad's B / Escape only recognised English exit buttons (Back, Leave, Quit...), so Spanish-first screens
      ("Salir · Quit", "Salir · Leave", "Volver al barrio") ignored it. Now Escape, Backspace and B fall back to: the
      screen's own exit button (Spanish or English), else the map. Battles still use Run; dialogs just advance.
   2  The top HUD is fixed, and every screen's sticky title row (title + Back) pinned at top 0, under the HUD, so the
      Back button vanished once you scrolled; controller focus also scrolled items behind the HUD. The title row now
      pins just below the HUD (its measured height), the page keeps a scroll margin under it, and screens start below it. */
document.head.insertAdjacentHTML("beforeend",`<style id="atras63">html{scroll-padding-top:calc(var(--hud63,46px) + 56px)!important;scroll-padding-bottom:24px}body.hz-screen #view{padding-top:calc(var(--hud63,46px) + 12px)!important}
body.hz-screen #view>.stack>.row:first-child{top:var(--hud63,46px)!important}</style>`);
/* the screen's sticky title row (title + Back) pins just below the fixed HUD instead of hiding under it */
function hud63(){try{const t=document.getElementById("hzTop");const h=t&&getComputedStyle(t).display!=="none"?Math.ceil(t.getBoundingClientRect().bottom)+3:0;document.documentElement.style.setProperty("--hud63",(h||46)+"px")}catch(e){}}
window.addEventListener("resize",hud63);setInterval(hud63,2000);setTimeout(hud63,500);
const EXIT63=/^\s*(salir|volver|atrás|atras|regresar|cerrar|back|leave|quit|exit|close|done|later|sigo con lo mío|keep doing)/i;
function back63(){try{
  if(typeof dlgOpen!=="undefined"&&dlgOpen){try{advanceDlg()}catch(e){}return true}
  const ov=[...document.querySelectorAll(".nudge,.overlay")].find(o=>o.offsetParent!==null);if(ov){const b=[...ov.querySelectorAll("button")].find(x=>EXIT63.test(x.textContent)||/no|later|cerrar/i.test(x.dataset.ng||""))||[...ov.querySelectorAll("button")].pop();if(b){b.click();return true}ov.remove();return true}
  if(typeof mode==="undefined"||mode==="world")return false;
  if(mode==="battle"){const run=document.getElementById("run")||[...view.querySelectorAll("button")].find(x=>/^\s*(run|huir|retreat)/i.test(x.textContent));if(run){run.click();return true}return false}
  const vis=[...view.querySelectorAll("button")].filter(x=>x.offsetParent&&!x.disabled);
  const b=view.querySelector("[data-back]:not([disabled])")||document.getElementById("qt47")||vis.find(x=>EXIT63.test(x.textContent));
  if(b&&b.offsetParent){b.click();return true}
  toWorld();return true}catch(e){try{toWorld()}catch(x){}return true}}
window.HZback=back63;
document.addEventListener("keydown",e=>{if(e.defaultPrevented)return;const k=e.key;if(k!=="Escape"&&k!=="Backspace"&&k!=="BrowserBack"&&k!=="GoBack")return;const t=e.target;if(k==="Backspace"&&t&&(t.isContentEditable||/^(input|textarea|select)$/i.test(t.tagName)))return;
  if(document.getElementById("hzReset"))return;if(back63()){e.preventDefault();e.stopPropagation()}},false);
window.addEventListener("popstate",()=>{try{back63()}catch(e){}});
/* drills that aren't Operaciones (¿Te acuerdas?, Oído fino, sorts, NPC questions, gist) quit to the map, not to Operaciones */
let noOps63=false;drill47=(function(prev){return function(cfg){noOps63=!!(cfg&&cfg.noOps);return prev.apply(this,arguments)}})(drill47);
document.addEventListener("click",e=>{const q=e.target&&e.target.closest&&e.target.closest("#qt47");if(!q||!noOps63)return;e.preventDefault();e.stopPropagation();try{toWorld()}catch(x){}},true);
window.HZ63ok=true;
