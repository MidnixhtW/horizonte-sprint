/* ---------- 39. English fades from B1 ----------
   Schools aim for about 90% Spanish. The English help (section "Ayuda en inglés") now hides from level 3 (B1), was level 4.
   In dialogue there was no way to bring a hidden line back: now the line shows a small hint, and a tap or L3 (left stick click)
   shows the English for that line. A new line hides it again. */
document.head.insertAdjacentHTML("beforeend",`<style>
#dlgEn{position:relative}
body.hz-noen:not(.hz-showen) #dlgEn:not(:empty){display:block!important;color:transparent!important;cursor:pointer;min-height:14px}
body.hz-noen:not(.hz-showen) #dlgEn:not(:empty)::after{content:"English: L3 or tap";position:absolute;left:0;top:0;color:#9aa3b5;font-size:12px;opacity:.8}
</style>`);
const hzEnShow=()=>{const b=document.body;if(b.classList.contains("hz-noen"))b.classList.toggle("hz-showen")};
const _slEN=showLine;showLine=function(){try{document.body.classList.remove("hz-showen")}catch(e){}return _slEN.apply(this,arguments)};
document.addEventListener("click",e=>{const t=e.target&&e.target.closest&&e.target.closest("#dlgEn");if(t&&document.body.classList.contains("hz-noen")&&!document.body.classList.contains("hz-showen")){e.stopPropagation();e.preventDefault();hzEnShow()}},true);
{let was=false;setInterval(()=>{try{const ps=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];const p=ps[0];const now=!!(p&&p.buttons[10]&&p.buttons[10].pressed);
  if(now&&!was&&!(typeof battle!=="undefined"&&battle&&battle.active))hzEnShow();was=now}catch(e){}},90)}
