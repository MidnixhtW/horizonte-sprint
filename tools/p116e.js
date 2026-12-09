const sl='const sl=ms=>new Promise(r=>setTimeout(r,ms));const H=window.HZ116;';
const st=`({mode,dlg:dlgOpen,stepping,P:P.x+","+P.y+" "+P.dir+" fx"+P.fx,anim:!!window.STEPANIM,q:JSON.stringify(window.Q110||null),buf:typeof buf67!=="undefined"?JSON.stringify(buf67):"-",held:typeof held!=="undefined"?String(held):"-",auto:autoWalk,dlgTxt:(document.getElementById("dlg")||{}).hidden})`;
module.exports=[{name:'dbg',js:sl+`toWorld();await sl(1500);for(let i=0;i<40&&dlgOpen;i++){advanceDlg();await sl(60)}await sl(300);const a=${st};
 const x0=P.x,y0=P.y;tryMove("left");await sl(400);const b=${st};tryMove("right");await sl(400);const c=${st};
 const ok=H.dance();const d=${st};return {a,b,c,ok,d}`}];
