const sl='const sl=ms=>new Promise(r=>setTimeout(r,ms));const H=window.HZ116;';
module.exports=[{name:'fps',js:sl+`toWorld();await sl(1200);for(let i=0;i<40&&dlgOpen;i++){advanceDlg();await sl(60)}const out=[];for(let k=0;k<8;k++){const f=H.frames();await sl(1000);out.push(H.frames()-f)}return {fps:out,hidden:document.hidden,focus:document.hasFocus()}`}];
