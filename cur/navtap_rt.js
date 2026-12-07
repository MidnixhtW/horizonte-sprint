
/* ---------- 37. Controller: a quick B tap stops the gold trail ----------
   "Cancel navigation" was the one map control with no button. Holding B still runs; a tap under a quarter second,
   with no dialogue open and the trail active, cancels the trail. */
let ntDown=0,ntDlg=false;(function ntTick(){try{const pads=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];const p=pads.find(g=>g.mapping==="standard")||pads[0];
  const b=!!(p&&p.buttons[1]&&(p.buttons[1].pressed||p.buttons[1].value>.5)),now=performance.now();
  if(b&&!ntDown){ntDown=now;ntDlg=typeof dlgOpen!=="undefined"&&dlgOpen}
  else if(!b&&ntDown){const quick=now-ntDown<250;ntDown=0;
    if(quick&&!ntDlg&&typeof mode!=="undefined"&&mode==="world"&&!(typeof dlgOpen!=="undefined"&&dlgOpen)&&st.nav){const nl=document.getElementById("navloc");if(nl&&!nl.hidden)nl.click()}}}catch(e){}requestAnimationFrame(ntTick)})();
