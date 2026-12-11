/* deck77: Steam Deck fit and button map. Runs after pics76.
   1 Steam Deck glyphs (L1 R1 L2 R2, View, L3 R3) and help title when the pad id is Valve's (28de).
   2 B (back) also knows Spanish back buttons (Volver, Salir, Mapa, Sigo aquí...), read without the English gloss.
   3 Las Tierras fights: A B X Y answer 1 to 4, L1 hear again, R1 slower, L2 tinto, Menu flees; chips and option badges match.
   4 Left stick click on the map only toggles running (no English pop-up there); Tierras no longer walks/runs the map.
   5 Tierras intro says A B X Y instead of keys 1 to 4 when a pad is in use.
   6 Text floor: the old 10 and 11 px labels go to 12 px (Valve: never under 9 px at 1280x800, 12 px recommended). */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('deck77: expected ' + n + ' of ' + JSON.stringify(a.slice(0, 80)) + ', found ' + c); s = s.split(a).join(b); }
if (s.includes('id="deck77"')) throw new Error('deck77 already applied');

// 1 glyphs + help title + help rows
rep("const m = window.HZPS ? { A: ['✕', 'a']",
  "const m = window.HZDECK ? { A: ['A', 'a'], B: ['B', 'b'], X: ['X', 'x'], Y: ['Y', 'y'], LB: ['L1', 'sh'], RB: ['R1', 'sh'], LT: ['L2', 'sh'], RT: ['R2', 'sh'], Menu: ['☰', 'sh'], View: ['⧉', 'sh'], LS: ['L3', ''], RS: ['R3', ''], DP: ['✚', ''] } : window.HZPS ? { A: ['✕', 'a']");
rep('<h3>Xbox controller</h3>', "<h3>${window.HZDECK ? 'Steam Deck' : window.HZPS ? 'PlayStation controller' : 'Xbox controller'}</h3>");
rep("${row(GLY.LS + ' click', 'Show the English line (from ILR 1+)')}${row(GLY.LS + ' click', 'Run on or off')}",
  "${row(GLY.LS + ' click', 'Run on or off (walking); English line (in dialogue, from Etapa 3)')}");
rep("${row(GLY.Menu, 'Run (bosses ask twice)')}${row(GLY.View, 'This help')}</table></div>`;",
  "${row(GLY.Menu, 'Run (bosses ask twice)')}${row(GLY.View, 'This help')}</table>" +
  "<h4>Las Tierras</h4><table>${row(GLY.Menu, 'Then pick ⚔ Las Tierras in the menu')}${row(GLY.DP + ' ' + GLY.A, 'Pick a place or a path')}${row(GLY.A + ' ' + GLY.B + ' ' + GLY.X + ' ' + GLY.Y, 'Answer 1, 2, 3, 4')}${row(GLY.LB, 'Hear it again')}${row(GLY.RB, 'Slower')}${row(GLY.LT, 'Tinto')}${row(GLY.Menu, 'Salir (flee)')}${row(GLY.B, 'Back to the map (outside a fight)')}</table>" +
  "<h4>Back grips (optional, set in Steam)</h4><div style=\"opacity:.8;font-size:13px\">In Steam, Controller settings for this game, bind the back grips to keys: T opens Las Tierras, N is the next step, M is Mandados, X hears the line again.</div></div>`;");

// 2 Spanish back buttons, English gloss ignored, answer options never count as back
rep("const BACKRX = /^\\s*(back|leave|close|later|cancel|done|run|retreat|exit|quit|no thanks|skip|×|✕)\\b/i;",
  "const BACKRX = /^\\s*(?:(back|leave|close|later|cancel|done|run|retreat|exit|quit|no thanks|skip|×|✕)(?![a-z0-9])|(volver|atr[aá]s|salir|cerrar|mapa|sigo aqu[ií]|ahora no|m[aá]s tarde)(?=\\s*(?:·|\\(|$)))/i;\n" +
  "  const btxt77 = e => { let t = ''; for (const n of e.childNodes) { if (n.nodeType === 3) t += n.textContent; else if (!(n.classList && (n.classList.contains('hz-gl') || n.classList.contains('en71')))) t += n.textContent; } return t; };");
rep("const isBack = e => BACKRX.test(e.textContent || '') ||",
  "const isBack = e => !(e.matches && e.matches('.opt,[data-next],[role=tab],#exitBtn,#tzMap')) && BACKRX.test(btxt77(e)) ||");
// in scenes and Survival the ring can also reach Leave/Quit (they stay out of auto-focus)
rep("nb0 = all0.filter(e => !isBack(e)), list = nb0.length ? nb0 : all0;",
  "nb0 = all0.filter(e => !isBack(e)), list = (nb0.length && !document.querySelector('#view .opt[data-sk]')) ? nb0 : all0;");
// L3 English pop-up reads the normalized pad (raw Deck layout puts L3 elsewhere)
rep("const p=ps[0];const now=!!(p&&p.buttons[10]&&p.buttons[10].pressed);",
  "const p=window.HZpadM||ps[0];const now=!!(p&&p.buttons[10]&&p.buttons[10].pressed);");
// holding A/B no longer fast-forwards a dialogue that is hidden behind a screen
rep('if(typeof dlgOpen!=="undefined"&&dlgOpen&&(pr(0)||pr(1))){',
  'if(typeof dlgOpen!=="undefined"&&dlgOpen&&(()=>{const d=document.getElementById("dlg");return !d||d.getBoundingClientRect().width>4})()&&(pr(0)||pr(1))){');

// first focus on the Tierras map: an open region, never a locked one
rep("function firstFocus(all) { const list = all.filter(e => !isBack(e)); if (!list.length) return all[0];",
  "function firstFocus(all) { const list = all.filter(e => !isBack(e)); if (!list.length) return all[0]; const rg77 = list.filter(e => e.classList && e.classList.contains('rg')); if (rg77.length) { const o = rg77.filter(e => !/locked/i.test(e.getAttribute('aria-label') || '')); if (o.length) return o[o.length - 1]; } const tn77 = list.filter(e => e.classList && e.classList.contains('tz-node') && !e.disabled && e.dataset.n !== '0'); if (tn77.length) return tn77[tn77.length - 1];");

// SVG map regions: the top-of-box sample hits the land shape drawn over them, so also try the centre
rep("const top = document.elementFromPoint(x, y); return !!top && (top === el || el.contains(top) || top.contains(el) || !!top.closest('.hz-chips')); };",
  "const top = document.elementFromPoint(x, y); if (top && window.SVGElement && el instanceof SVGElement && !(top === el || el.contains(top))) { const t2 = document.elementFromPoint(x, Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))); if (t2 && el.contains(t2)) return true; } return !!top && (top === el || el.contains(top) || top.contains(el) || !!top.closest('.hz-chips')); };");

// S3 playtest fixes
// auto-focus never lands on a Back button (story pages had only Back on screen, so A quit the story)
rep("l = l0.length ? l0 : all; if (l.length) setFocus(firstFocus(l)); }", "l = l0.length ? l0 : all; if (l0.length) setFocus(firstFocus(l0)); }");
// A with nothing but Back on screen scrolls the page first; at the bottom it still reaches Back
rep("if (down(0)) { if (!focusEl || !vis(focusEl)) move('down'); if (focusEl) focusEl.click(); else { key('Enter'); key(' '); } }",
  "if (down(0)) { const sc77 = scroller(); if ((!focusEl || !vis(focusEl)) && !cands().some(e => !isBack(e)) && sc77.scrollTop + sc77.clientHeight < sc77.scrollHeight - 4) sc77.scrollBy({ top: Math.round(innerHeight * .45), behavior: 'smooth' }); else { if (!focusEl || !vis(focusEl)) move('down'); if (focusEl) focusEl.click(); else { key('Enter'); key(' '); } } }");
// a dialogue that is open but off screen (map hidden behind a screen) no longer swallows the pad
rep("const menuMode = () => (typeof mode === 'undefined' || mode !== 'world' || overlayUp()) && !(typeof dlgOpen !== 'undefined' && dlgOpen);",
  "const menuMode = () => (typeof mode === 'undefined' || mode !== 'world' || overlayUp()) && !(typeof dlgOpen !== 'undefined' && dlgOpen && (() => { const d = document.getElementById('dlg'); return !d || d.getBoundingClientRect().width > 4; })());");
// remember when the player moved the ring on purpose
rep("if (best) setFocus(best); else if (dir === 'down'", "if (best) { setFocus(best); best._mv77 = 1; } else if (dir === 'down'");
// menu: X opens the «Continuar · X» card it advertises
rep("if (down(8)) openHelp();\n          if (down(2) && window.HZx) HZx();",
  "if (down(8)) openHelp();\n          if (down(2)) { const cx77 = [...document.querySelectorAll('#view button')].find(b => (b.id === 'cont72' || /Continuar\\s*·\\s*[X□]/.test(b.textContent)) && vis(b)); if (cx77) cx77.click(); else if (window.HZx) HZx(); }");
if (s.split("if (down(2)) { const cx77").length !== 2) throw new Error('cx77');

// 3 Tierras fight hook + chips
rep("if (inBattle()) {\n          const b = battle;",
  "if ((window.HZtz77 && HZtz77(down, focusEl && vis(focusEl) ? focusEl : null, setFocus)) || (!inBattle() && window.HZsc77 && HZsc77(down, focusEl && vis(focusEl) ? focusEl : null, setFocus))) {} else if (inBattle()) {\n          const b = battle;");
rep("const bb = backBtn(); if (bb && bb !== focusEl) add(bb, 'B');",
  "const tzf77 = document.getElementById('tz-fight'); const bb = backBtn(); if (bb && bb !== focusEl) add(bb, tzf77 && bb.id === 'tzBack' ? 'Menu' : 'B'); if (tzf77) { add(document.getElementById('tzRep'), 'LB'); add(document.getElementById('tzSlow'), 'RB'); add(document.getElementById('tzFl'), 'LT'); }");

// 4 left stick: run toggle only on the open map, English pop-up only off the open map
rep('const inWorld=typeof mode!=="undefined"&&mode==="world"&&!(typeof dlgOpen!=="undefined"&&dlgOpen)&&!document.getElementById("hzOSK");',
  'const inWorld=typeof mode!=="undefined"&&mode==="world"&&!(typeof dlgOpen!=="undefined"&&dlgOpen)&&!document.getElementById("hzOSK")&&!document.getElementById("tz-root");');
rep('if(now&&!was&&!(typeof battle!=="undefined"&&battle&&battle.active))hzEnShow()',
  'if(now&&!was&&!(typeof battle!=="undefined"&&battle&&battle.active)&&!(typeof mode!=="undefined"&&mode==="world"&&!(typeof dlgOpen!=="undefined"&&dlgOpen)&&!document.getElementById("tz-root")))hzEnShow()');

// 5 Tierras intro hint
rep('Keys 1 to 4 pick answers.', '<span class="kb77">Keys 1 to 4 pick answers.</span><span class="pad77">A B X Y pick answers, L1 hears it again.</span>');

// 6 + runtime: style and script in head
const css = `<style id="deck77">
body:not([data-input=pad]) .pad77,body[data-input=pad] .kb77{display:none}
.dlg .who,.dlg .nxt,.menu-zone,.rm-sub,.hz-viz-tag,.hz-gstat span,#tz-root .tz-stats span,#tz-root .tz-hudw span,#tz-root .tz-c .ty,#tz-root .tz-c .fx{font-size:12px!important}
body[data-input=pad] #tz-root .opt[data-k] .k{font-size:0!important}
body[data-input=pad] #tz-root .opt[data-k] .k::after{font-size:13px;font-weight:800}
body[data-input=pad] #tz-root .opt[data-k="0"] .k::after{content:"A"}
body[data-input=pad] #tz-root .opt[data-k="1"] .k::after{content:"B"}
body[data-input=pad] #tz-root .opt[data-k="2"] .k::after{content:"X"}
body[data-input=pad] #tz-root .opt[data-k="3"] .k::after{content:"Y"}
body[data-input=pad][data-pad77=ps] #tz-root .opt[data-k="0"] .k::after{content:"✕"}
body[data-input=pad][data-pad77=ps] #tz-root .opt[data-k="1"] .k::after{content:"○"}
body[data-input=pad][data-pad77=ps] #tz-root .opt[data-k="2"] .k::after{content:"□"}
body[data-input=pad][data-pad77=ps] #tz-root .opt[data-k="3"] .k::after{content:"△"}
body[data-input=pad] #view .opt[data-sk] .k{font-size:0!important}
body[data-input=pad] #view .opt[data-sk] .k::after{font-size:13px;font-weight:800}
body[data-input=pad] #view .opt[data-sk="0"] .k::after{content:"A"}
body[data-input=pad] #view .opt[data-sk="1"] .k::after{content:"B"}
body[data-input=pad] #view .opt[data-sk="2"] .k::after{content:"X"}
body[data-input=pad] #view .opt[data-sk="3"] .k::after{content:"Y"}
body[data-input=pad][data-pad77=ps] #view .opt[data-sk="3"] .k::after{content:"△"}
body[data-input=pad][data-pad77=ps] #view .opt[data-sk="0"] .k::after{content:"✕"}
body[data-input=pad][data-pad77=ps] #view .opt[data-sk="1"] .k::after{content:"○"}
body[data-input=pad][data-pad77=ps] #view .opt[data-sk="2"] .k::after{content:"□"}
.combo-badge{top:52px!important;pointer-events:none!important}
</style>`;
const js = `<script id="deck77js">
(function(){
  /* SVG map regions (Las Tierras) have no .click(); the pad's A calls it */
  try{if(window.SVGElement&&!SVGElement.prototype.click)SVGElement.prototype.click=function(){this.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}))}}catch(e){}
  /* which glyph set: Valve id (Steam Deck, Steam Input) gets Deck names */
  setInterval(function(){try{var ps=navigator.getGamepads?[].slice.call(navigator.getGamepads()).filter(function(g){return g&&g.connected!==false}):[];var p=ps[0];
    window.HZDECK=!!(p&&/28de|steam/i.test(p.id)&&!window.HZPS);if(document.body)document.body.dataset.pad77=window.HZPS?'ps':window.HZDECK?'deck':'xb'}catch(e){}},1000);
  /* Las Tierras fight: face buttons answer directly, like the main battles */
  window.HZtz77=function(down,fe,setFocus){
    var root=document.getElementById('tz-root');if(!root)return false;
    var fight=document.getElementById('tz-fight');if(!fight&&!document.getElementById('tz-web')&&!root.querySelector('.opt[data-k]'))return false;
    if(down(8))return false;
    if(fe&&!root.contains(fe))return false;
    var pick=function(n){return root.querySelector('.opt[data-k="'+n+'"]:not([disabled]):not(.gone)')||root.querySelectorAll('.tz-c:not([disabled])')[n]};
    var live=!!(root.querySelector('.opt[data-k]:not([disabled])')||root.querySelector('.tz-c:not([disabled])'));
    if(!fight&&!live&&!root.querySelector('.opt[data-k]'))return false;
    var clk=function(e){if(e){e.click();setFocus(null);return true}return false};
    var tap=function(e){if(e){e.click();return true}return false};
    var byId=function(i){return document.getElementById(i)};
    if(down(0)){if(fe&&root.contains(fe))clk(fe);else if(live)clk(pick(0));else clk(root.querySelector('[data-next]'))}
    else if(down(1)){if(live)clk(pick(1));else clk(root.querySelector('[data-next]'))}
    else if(down(2)){if(live)clk(pick(2));else if(window.HZx)HZx()}
    else if(down(3)){if(live)clk(pick(3));else if(window.HZy)HZy()}
    if(fight){if(down(4))tap(byId('tzRep'));if(down(5))tap(byId('tzSlow'));if(down(6))tap(byId('tzFl'));}
    if(down(9))clk(byId('tzBack'));
    return true};
  /* scenes (lettered answers A B C): A answers the ringed line, B answers B, X answers C, Y stays English;
     B never leaves mid-scene (Leave is still on the ring); after an answer A and B go to Next */
  window.HZsc77=function(down,fe,setFocus){
    var v=document.getElementById('view');if(!v||document.getElementById('tz-fight'))return false;
    var opts=v.querySelectorAll('.opt[data-sk],div.opt[lang="es"]');if(!opts.length)return false;
    if(fe&&!v.contains(fe))return false;
    var nx=[].slice.call(v.querySelectorAll('button')).filter(function(b){return b.getClientRects().length&&!b.classList.contains('opt')&&(/^(scn|svn|spn)$/.test(b.id)||/^[^a-zA-ZÀ-ÿ]*(next|siguiente|continuar|seguir|otra vez|finish|terminar|see how you did|victory|you fell)/i.test(b.textContent))})[0];
    var live=!nx&&!v.querySelector('.opt.ok,.opt.no')&&!!v.querySelector('.opt[data-sk]:not([disabled])');
    if(!live&&nx&&fe!==nx&&!(fe&&fe._mv77&&v.contains(fe)))setFocus(nx);
    var pick=function(n){return v.querySelector('.opt[data-sk="'+n+'"]:not([disabled]):not(.gone)')};
    var clk=function(e){if(e){e.click();setFocus(null);return true}return false};
    if(down(0)){if(live){if(fe&&v.contains(fe)&&(fe._mv77||fe.classList.contains('opt')))clk(fe);else clk(pick(0))}else if(fe&&fe._mv77&&v.contains(fe))clk(fe);else if(!clk(nx))return false;return true}
    if(down(1)){if(live){clk(pick(1));return true}if(nx){clk(nx);return true}return false}
    if(down(2)&&live){clk(pick(2));return true}
    if(down(3)&&live&&pick(3)){clk(pick(3));return true}
    return false};
})();
</script>`;
rep('</head>', css + js + '</head>');
fs.writeFileSync(F, s);
console.log('deck77 ok', s.length);
