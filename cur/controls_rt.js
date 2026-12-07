
/* ---------- 16. Controller conventions from other games, and Steam Deck Verified rules ----------
   Run: hold B (classic RPG), or click the left stick to lock running on (most modern games), or hold Shift.
   Dialogue: hold A or B to speed through text.  World: LT zooms out, RT zooms in (right stick and R3 still work).
   Glyphs: Xbox and Steam Deck share A, B, X, Y; a PlayStation controller switches the prompts to its own symbols.
   Text: Valve asks for no character under 9 px at 1280x800, so small labels grow on full screen.
   Typing: any text box gets an on-screen keyboard the controller can drive, so nothing needs the touchscreen. */
document.head.insertAdjacentHTML("beforeend",`<style>
body.nopad .btn.sm,body.nopad .lbl,body.nopad .chip,body.nopad .ptag,body.nopad .pqty,body.nopad .ribbonname,body.nopad .small,body.nopad .muted,body.nopad .hz-b{font-size:13px!important}
body.nopad .hz-gl{font-size:12px!important}
#hzOSK{position:fixed;inset:0;z-index:9500;background:rgba(5,8,16,.55);display:flex;align-items:flex-end}#hzOSK>.stack{width:100%;background:rgba(8,12,24,.97);border-top:2px solid var(--line,#334);padding:10px 12px 14px}
#hzOSK .k{min-width:46px;font-size:17px;text-transform:none}
#hzOSK .wide{min-width:180px}
</style>`);
/* PlayStation glyphs when a Sony pad is in use */
setInterval(()=>{try{const p=[...(navigator.getGamepads?navigator.getGamepads():[])].find(g=>g&&g.connected!==false);window.HZPS=!!(p&&/054c|dualsense|dualshock|wireless controller|playstation|ps[45]/i.test(p.id))}catch(e){}},1000);
/* running */
const VEHS=()=>typeof VEH!=="undefined"?Object.values(VEH):[];
let running=false,runLock=false,shiftRun=false;
function setRun(on){if(on===running)return;running=on;VEHS().forEach(v=>{if(!v||typeof v.dur!=="number")return;if(on&&v._b==null){v._b=v.dur;v.dur=Math.max(60,v.dur*.55)}else if(!on&&v._b!=null){v.dur=v._b;delete v._b}})}
addEventListener("keydown",e=>{if(e.key==="Shift")shiftRun=true});addEventListener("keyup",e=>{if(e.key==="Shift")shiftRun=false});
addEventListener("blur",()=>{shiftRun=false});
/* the controller loop for these extras (padrt keeps doing everything else) */
let prevB={},holdAt=0,ffAt=0;
function extrasTick(t){try{const pads=navigator.getGamepads?[...navigator.getGamepads()].filter(g=>g&&g.connected!==false):[];const pad=pads.find(g=>g.mapping==="standard")||pads[0];
  const pr=i=>!!(pad&&pad.buttons[i]&&(pad.buttons[i].pressed||pad.buttons[i].value>.5)),dn=i=>pr(i)&&!prevB[i];
  const inWorld=typeof mode!=="undefined"&&mode==="world"&&!(typeof dlgOpen!=="undefined"&&dlgOpen)&&!document.getElementById("hzOSK");
  if(pad&&inWorld){if(dn(10)){runLock=!runLock;if(typeof toast==="function")toast(runLock?"Correr: on. Click the left stick again to walk.":"Caminar: walking.")}
    if(dn(6)&&window.HZZOOM)HZZOOM.step(-1);if(dn(7)&&window.HZZOOM)HZZOOM.step(1)}
  setRun(inWorld&&(runLock||shiftRun||pr(1)));
  /* hold A or B to fast-forward dialogue */
  if(typeof dlgOpen!=="undefined"&&dlgOpen&&(pr(0)||pr(1))){if(!holdAt)holdAt=t;else if(t-holdAt>380&&t>ffAt){ffAt=t+110;try{advanceDlg()}catch(e){}}}else holdAt=0;
  prevB={};if(pad)pad.buttons.forEach((b,i)=>{prevB[i]=pr(i)})}catch(e){}requestAnimationFrame(extrasTick)}
requestAnimationFrame(extrasTick);
/* on-screen keyboard for text boxes */
const OSK_ROWS=["1 2 3 4 5 6 7 8 9 0","q w e r t y u i o p","a s d f g h j k l ñ","z x c v b n m , . ?","á é í ó ú ü ¿ ¡ ! '"];
let oskTarget=null,oskCaps=false;
function oskOpen(el){oskTarget=el;oskRender();}
function oskClose(){const o=document.getElementById("hzOSK");if(o)o.remove();if(oskTarget)oskTarget.dispatchEvent(new Event("change",{bubbles:true}));oskTarget=null}
function oskType(ch){const el=oskTarget;if(!el)return;if(ch==="⌫")el.value=el.value.slice(0,-1);else el.value+=ch;el.dispatchEvent(new Event("input",{bubbles:true}));const p=document.getElementById("oskPrev");if(p)p.textContent=el.value.slice(-60)||" "}
function oskRender(){let o=document.getElementById("hzOSK");if(!o){o=document.createElement("div");o.id="hzOSK";o.setAttribute("role","dialog");o.setAttribute("aria-label","On-screen keyboard");document.body.appendChild(o)}
  const cap=c=>oskCaps?c.toUpperCase():c;
  o.innerHTML=`<div class="stack" style="gap:6px"><div class="win" id="oskPrev" style="min-height:32px;font-size:17px">${esc((oskTarget&&oskTarget.value||"").slice(-60))||" "}</div>
   ${OSK_ROWS.map(r=>`<div class="row" style="gap:5px;justify-content:center;flex-wrap:nowrap">${r.split(" ").map(c=>`<button class="btn k" data-ok="${esc(cap(c))}">${esc(cap(c))}</button>`).join("")}</div>`).join("")}
   <div class="row" style="gap:6px;justify-content:center"><button class="btn k" id="oskCaps">⇧ ${oskCaps?"abc":"ABC"}</button><button class="btn k wide" data-ok=" ">Espacio · Space</button><button class="btn k" data-ok="⌫">⌫</button><button class="btn gold k" id="oskDone" aria-label="Close">Listo · Done</button></div></div>`;
  o.querySelectorAll("[data-ok]").forEach(b=>b.onclick=()=>oskType(b.dataset.ok));
  document.getElementById("oskCaps").onclick=()=>{oskCaps=!oskCaps;oskRender()};document.getElementById("oskDone").onclick=oskClose}
new MutationObserver(()=>{document.querySelectorAll('#view textarea:not([readonly]),#view input[type=text],#view input:not([type])').forEach(el=>{if(el.id==="rci"||el.dataset.osk)return;el.dataset.osk=1;
  const b=document.createElement("button");b.type="button";b.className="btn sm";b.textContent="⌨ Escribir con el control · Type with controller";b.onclick=()=>oskOpen(el);el.insertAdjacentElement("afterend",b)})}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});
