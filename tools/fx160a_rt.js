/* fx160a runtime (s146, Dre agent A: barrio encounters, Conversación, exam, family talk, Cazapalabras). One shared scope: every name ends in 160a.
   1. Pad: on a screen whose answers wear face-button chips (A B X Y, set by fx152play on button.opt[data-n126]) but that no pad hook answers
      (the action encounters: kiosco, casa, bendición, Bazurto, Las Bóvedas, plaza, lancha, regalo), B / X / Y now pick the option they label.
      Before, B left the encounter mid-beat (the chip said B) and X / Y did nothing. Chained as the innermost fallback of the shared hook HZsc77,
      so every screen that already answers by face button keeps its own handler.
   2. Conversación: an answer picked while the English line of the speaker is on screen is logged to the coach as "help", not "cold"
      (HZk160a). It used to count as a cold recall and could roll the «¡Lo sacaste de memoria!» coins.
   3. Friends page (talk to a neighbour or Baye after his talk): two columns, so it fits 1280x800 with no scrolling (it was 1192 px tall).
   4. Exam listening: the pad starts on «▶️ Escuchar», not on «Preguntas» (mashing A skipped the audio). */
(function(){
  if(window.HZ160aok)return;window.HZ160aok=1;
  const V160a=()=>document.getElementById("view");
  const vis160a=e=>!!(e&&e.getClientRects().length);
  /* 1 */
  function face160a(down,fe,setFocus){
    const v=V160a();if(!v||v.hidden||document.getElementById("tz-fight")||document.getElementById("tz-root"))return false;
    try{if(typeof mode!=="undefined"&&mode!=="screen")return false}catch(_){}
    if(v.querySelector(".opt[data-cp]"))return false;   /* Mis datos: several groups, letters belong to the focused group */
    const face=[1,2,3].find(i=>down(i));if(face===undefined)return false;
    for(const g of v.querySelectorAll(".opts")){if(!vis160a(g))continue;
      const L=[...g.querySelectorAll("button.opt[data-n126]")].filter(vis160a);if(L.length<2)continue;
      if(L.some(b=>/\b(ok|no|ok78|no78|hk-ok|hk-no)\b/.test(b.className)))continue;
      if(!L.some(b=>!b.disabled))continue;
      const t=L.find(b=>b.dataset.n126===String(face+1));
      if(t&&!t.disabled){t.click();try{setFocus&&setFocus(null)}catch(_){}return true}
      return face===1;   /* B over a live lettered group with no B option: swallow it, never leave mid-question */
    }
    return false}
  function install160a(){const prev=window.HZsc77;if(prev&&prev.__z160a)return;
    const w=function(down,fe,setFocus){if(prev&&prev.apply(this,arguments))return true;try{return face160a(down,fe,setFocus)}catch(_){return false}};
    w.__z160a=1;["__hz157","__z158b","__s132sh"].forEach(k=>{if(prev&&prev[k])w[k]=prev[k]});window.HZsc77=w}
  install160a();setTimeout(install160a,1500);setTimeout(install160a,5000);
  window.HZface160a=face160a;
  /* 2 */
  window.HZk160a=function(){try{const v=V160a();if(!v)return "cold";
    const en=[...v.querySelectorAll(".hz-en,.en154")].some(e=>vis160a(e)&&getComputedStyle(e).display!=="none"&&getComputedStyle(e).visibility!=="hidden"&&(e.textContent||"").trim());
    return en?"help":"cold"}catch(_){return "cold"}};
  /* 3 */
  function fr160a(){try{const v=V160a();if(!v)return;const root=v.querySelector(":scope > .stack");if(!root||root.querySelector(".fr160a"))return;
    if(![...root.querySelectorAll(":scope > .win > .lbl")].some(l=>/^Friendship rewards/.test(l.textContent.trim())))return;
    const kids=[...root.children];if(kids.length<4)return;
    const head=kids[0],rest=kids.slice(1);
    const right=rest.filter(w=>{const l=w.querySelector(":scope > .lbl");return !!(l&&/^(Give a gift|Friendship rewards|Dar un regalo|Premios)/.test(l.textContent.trim()))});
    const left=rest.filter(w=>!right.includes(w));
    if(!right.length||!left.length)return;
    const g=document.createElement("div");g.className="fr160a";const a=document.createElement("div"),b=document.createElement("div");a.className="fr160aL";b.className="fr160aR";
    left.forEach(x=>a.appendChild(x));right.forEach(x=>b.appendChild(x));g.appendChild(a);g.appendChild(b);head.after(g);
    right.forEach(w=>{const l=w.querySelector(":scope > .lbl");if(!l)return;const t=l.textContent.trim();
      if(/^Give a gift/.test(t))l.textContent="Dar un regalo · "+t;
      else if(/^Friendship rewards/.test(t))l.textContent="Premios de amistad · Friendship rewards"});
    /* the pad's first focus landed on the favourite gift (A gave it away): start on «Volver al barrio» */
    const fx=()=>{try{const x=document.getElementById("frx");const a=document.activeElement;if(x&&vis160a(x)&&(!a||!a.matches("button")||!v.contains(a)||a.hasAttribute("data-gift")||a.id==="frc"))x.focus()}catch(_){}};
    setTimeout(fx,90);setTimeout(fx,350);setTimeout(fx,800);
  }catch(_){}}
  window.HZfr160a=fr160a;
  try{if(typeof renderFriend==="function"){const rf160a=renderFriend;renderFriend=function(){const r=rf160a.apply(this,arguments);fr160a();return r}}}catch(_){}
  /* 4 */
  window.HZexf160a=function(){setTimeout(()=>{try{const p=document.getElementById("exPlay");if(p&&vis160a(p))p.focus()}catch(_){}},250)};
})();
