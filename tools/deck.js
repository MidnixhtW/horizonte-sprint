/* Deck fixes applied to the built page: Y skips the lesson briefing, and the recall-first gate is gone. */
module.exports = function (s) {
  const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('deck: ' + n + ' matches: ' + a.slice(0, 80)); s = s.replace(a, () => b); };
  /* 1. "Skip intel" gets a controller button: Y, shown on the button */
  rep('<button class="btn" id="sk">Skip intel</button>', '<button class="btn" id="sk" data-pady>Ⓨ Saltar · Skip</button>');
  rep('if (down(4)) tabs(-1); if (down(5)) tabs(1);', "if (down(3)) { const yb = [...document.querySelectorAll('[data-pady]')].find(vis); if (yb) yb.click(); } if (down(4)) tabs(-1); if (down(5)) tabs(1);");
  /* 2. no "Say it in your head, then show the choices" step: choices always show, and the toggle is gone */
  rep('hideOpts(recallFirst);', 'hideOpts(false);');
  rep('id="rfTog" aria-pressed', 'id="rfTog" hidden aria-pressed');
  /* 3. "Read it to me" used the device voice, which is off for good, so the button did nothing */
  rep('${synthOK&&c.k!=="end"?`<button class="btn sm" id="rd">', '${false&&c.k!=="end"?`<button class="btn sm" id="rd">');
  /* 4. hooks for the performance governor (section 34): render scale, lighter effects, a 30 fps map cap */
  rep('dpr=Math.min(2,window.devicePixelRatio||1);', 'dpr=Math.min(2,window.devicePixelRatio||1)*(window.HZres||1);');
  rep('function render(t){if(mode!=="world")return;', 'function render(t){if(mode!=="world"){window.HZrl=0;return}window.HZrlT=performance.now();if(window.HZhalf){window.HZfr=!window.HZfr;if(window.HZfr){requestAnimationFrame(render);return}}');
  rep('if(MT.aurora){', 'if(MT.aurora&&!window.HZlite){');
  rep('if(MT.snow||evNow().id==="storm"){', 'if((MT.snow||evNow().id==="storm")&&!window.HZlite){');
  rep('function hdLight(t,s,plx,ply){if(!HD())return;', 'function hdLight(t,s,plx,ply){if(!HD()||window.HZlite)return;');
  /* 5. the English gloss scan ran over the whole page on every change (every 18 ms while dialogue types); batch it to at most every 150 ms */
  rep('requestAnimationFrame(() => { queued = false; mo.disconnect(); try { scan(document.body); } finally { mo.observe(document.body, opts); } });',
      'setTimeout(() => { queued = false; mo.disconnect(); try { scan(document.body); } finally { mo.observe(document.body, opts); } }, 150);');
  /* 6. Deck reformatting: Steam Input and Gamescope move the cursor on their own, which flipped the page between the
        controller and mouse layouts over and over. With a controller connected, only a click, tap or key switches modes. */
  rep("if (mAcc > 40) { mAcc = 0; setMode('kb'); }", "if (mAcc > 40) { mAcc = 0; if (!padOn) setMode('kb'); }");
  /* 7. map sizing: skip the work (three canvas rebuilds) when nothing that affects the size has changed; apply the governor's render scale */
  /*    (the sizing skip and render scale live in emp_rt.js: tools/sizeskip.js) */
  /* 8. one map render loop at a time: returning to the map used to start another loop each time */
  const startR = '(!window.HZrl||performance.now()-(window.HZrlT||0)>500)&&(window.HZrl=1,requestAnimationFrame(render))';
  rep('sizeCanvas();updHud();updLoc();requestAnimationFrame(render);checkQuests()}', 'sizeCanvas();updHud();updLoc();' + startR + ';checkQuests()}');
  rep('sizeCanvas();updHud();updLoc();requestAnimationFrame(render);', 'sizeCanvas();updHud();updLoc();' + startR + ';');
  /* 9. the controller-hint scan tested every text node with a regex, scripts included; skip script and style text before testing */
  rep("const p = n.parentElement; if (p && HINT.test(n.nodeValue) && !p.closest(NOHINT)) hits.push(n);",
      "const p = n.parentElement; if (p && p.tagName !== 'SCRIPT' && p.tagName !== 'STYLE' && n.nodeValue.length < 2000 && HINT.test(n.nodeValue) && !p.closest(NOHINT)) hits.push(n);");
  /* 10. the English-gloss scan trimmed every text node (copying multi-MB script text) before skipping scripts */
  rep("if (!p || !t || t.trim().length < 3 || p.closest(SKIP)) continue;",
      "if (!p || !t || p.tagName === 'SCRIPT' || p.tagName === 'STYLE' || t.length > 4000 || t.trim().length < 3 || p.closest(SKIP)) continue;");
  /* 11. the gold-trail label and the controller help show the B tap that cancels it (section 37) */
  rep('(navPath?" · "+navPath.length+" steps":"")+"  [x]"', '(navPath?" · "+navPath.length+" steps":"")+"  [x · B]"');
  rep("${row(GLY.B + ' hold', 'Run')}", "${row(GLY.B + ' hold', 'Run')}${row(GLY.B + ' tap', 'Stop the gold trail')}${row(GLY.LS + ' click', 'Show the English line (from B1)')}");
  return s;
};
