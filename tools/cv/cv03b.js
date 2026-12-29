/* cv03b Una sola barra: the same hint bar on every screen, a map with no frame and a slim top strip whose parts keep
   their order, the pixel wipe on entering a fight, a house or the shop, and toasts as a banner at the top centre. */
const ID = "cv03b", MARK = '<meta name="cv03b" content="applied">';

/* [label, anchor, replacement, needs]. Each of the first four is a whole footer as the game writes it. */
const EDITS = [
  ["story footer",
    `'<footer class="vida-footer"><span><kbd>LS / ↑↓</kbd> '+two("Mover","Move")+'</span><span><kbd>'+buttonName('A')+'</kbd> '+two("Elegir","Select")+'</span><span><kbd>'+buttonName('B')+'</kbd> '+two("Volver","Back")+'</span>'+(opts.line?'<span><kbd>'+buttonName('Y')+'</kbd> English · <kbd>LB</kbd> '+H("Escuchar"+(sub(1)?" · Listen":""))+'</span>':"")+'</footer></section>'`,
    `HZcv03b.bar("vida",{page:opts.page})+'</section>'`],
  ["shop and house footer",
    `'<span><kbd>A</kbd> Confirm · <kbd>B</kbd> Back · <kbd>Y</kbd> English</span></footer></section>'`,
    `HZcv03b.bar("casa",{page:opts.page})+'</footer></section>'`],
  ["pause menu footer",
    `<footer class="alma-footer"><div><kbd>↑ ↓</kbd> '+H(say("Seleccionar","Select"))+' <kbd>A</kbd> '+H(say("Aceptar","Confirm"))+' <kbd>B</kbd> '+H(say("Volver","Back"))+'</div><div>'+H(main?say("Tu partida está guardada automáticamente.","Your progress autosaves."):p.title)+'</div></footer></section>'`,
    `'+HZcv03b.bar("alma",{note:main?"Tu partida se guarda sola.":""})+'</section>'`],
  ["older journal footer",
    `'<footer class="hzr-foot"><span><kbd>↑ ↓ ← →</kbd> Mover</span><span><kbd>A</kbd> Elegir</span><span><kbd>B</kbd> Volver</span>'+extra+'</footer></section>'`,
    `HZcv03b.bar("hzr")+'</section>'`],
  ["room footer",
    `'<span>LS / D-pad · Caminar / Move</span></footer></section>'`,
    `HZcv03b.bar("room")+'</footer></section>'`],
  ["a fight and a place are named in the screen signature",
    'if(c.id==="cr170root"){try{s+=":"+W174d.HZcr170.state().scr}catch(_){}}return s}',
    'if(c.id==="cr170root"){try{s+=":"+W174d.HZcr170.state().scr}catch(_){}}try{s+=W174d.HZcv03b.sig(c)}catch(_){}return s}'],
  /* the kind is 0, 1 or 2, so a fight that starts inside a house is a change too */
  ["the wipe runs when the kind of screen changes",
    'const bat174d=s=>/(^|\\.)bt(\\.|$)|:battle$/.test(s||"");',
    'const bat174d=s=>W174d.HZcv03b?W174d.HZcv03b.kind(s):/(^|\\.)bt(\\.|$)|:battle$/.test(s||"");'],
  /* the map goes down to the bottom edge; both places that size it kept 10 px free there */
  ["map height, first sizing",
    "const avail=Math.max(120,innerHeight-stg.getBoundingClientRect().top-10);",
    "const avail=Math.max(120,HZcv03b.room(stg));"],
  ["map height, the last cut row",
    "avail = Math.floor(innerHeight - stg.getBoundingClientRect().top - 10), tile = H / VH;",
    "avail = HZcv03b.room(stg), tile = H / VH;"],
  /* only true once the stick runs at full tilt */
  ["controller guide names the run",
    "<dt>LS / D-pad</dt><dd>Caminar · Move / select</dd>",
    "<dt>LS / D-pad</dt><dd>Caminar; a fondo, correr · Walk; full tilt runs</dd>",
    "cv01"]
];

/* The bar's text size is cv03a's floor when that build is in the page: 15, 14 and 13 px for the three text sizes,
   which the zoom of the screen brings to 15 px or more on the glass. Alone, a plain 15 px. Glyph, Spanish and the
   small English are one size, so every hint is the same height and the row stays on one line.
   The strip: the two lines of Nivel are set tight so the strip stays under 80 px with 15 px text, and the coach's
   chip, which the game adds two seconds after a launch and hides one second later, never takes room in it. */
const KBD = 'display:inline!important;padding:2px 6px!important;margin:0 6px 0 0!important;white-space:nowrap!important;border:1px solid #547875!important;border-radius:5px!important;background:#14242a!important;color:#f6d79c!important;font:700 var(--hzcv03a-b,15px)/1.2 "Atkinson Hyperlegible",system-ui,sans-serif!important;text-align:center!important;letter-spacing:0!important;box-shadow:none!important';

const CSS = `@layer hzfull{
#hzr>footer{font:500 var(--hzcv03a-b,15px)/1.25 "Atkinson Hyperlegible",system-ui,sans-serif!important;color:#d5dfdc!important;align-items:center!important;gap:8px 22px!important}
#hzr>footer.bar03b{position:relative!important;display:flex!important;flex-wrap:nowrap!important;justify-content:center!important}
#hzr>footer>span:not(.note03b){display:inline-block!important;margin:0!important;font:inherit!important;color:inherit!important;white-space:nowrap!important}
#hzr>.casa-footer>button+span.hint03b{margin-left:auto!important}
body.ts2 #hzr>.casa-footer>span.hint03b small{display:none!important}
#hzr>footer>span kbd{${KBD}}
#hzr>footer>span.hint03b small{display:inline!important;margin:0!important;font-size:inherit!important;line-height:inherit!important;font-weight:500!important;color:#9fb0ad!important;opacity:1!important}
#hzr:not(:has(button[data-hzr=hint]))>footer>span[data-for=hint],#hzr:not(:has(button[data-hzr=english]))>footer>span[data-for=english],#hzr:not(:has(button[data-hzr=listen]))>footer>span[data-for=listen]{display:none!important}
#hzr>footer>.note03b{position:absolute!important;right:32px!important;top:50%!important;transform:translateY(-50%)!important;font-size:var(--hzcv03a-b,15px)!important;color:#9fb0ad!important;white-space:nowrap!important}

#hzr.casa-explore .casa-roomfooter>button[data-hzr]::before{${KBD}}
#hzr.casa-explore .casa-roomfooter>[data-hzr=interact]::before{content:"A"!important}
#hzr.casa-explore .casa-roomfooter>[data-hzr=back]::before{content:"B"!important}
#hzr.casa-explore .casa-roomfooter>[data-hzr=hint]::before{content:"X"!important}
#hzr.casa-explore .casa-roomfooter>[data-hzr=english]::before{content:"Y"!important}
body.vida-swap-ab #hzr.casa-explore .casa-roomfooter>[data-hzr=interact]::before{content:"B"!important}
body.vida-swap-ab #hzr.casa-explore .casa-roomfooter>[data-hzr=back]::before{content:"A"!important}
body.vida-swap-xy #hzr.casa-explore .casa-roomfooter>[data-hzr=hint]::before{content:"Y"!important}
body.vida-swap-xy #hzr.casa-explore .casa-roomfooter>[data-hzr=english]::before{content:"X"!important}

.wrap:has(>#world:not([hidden])){max-width:none!important;margin:0!important;padding:0!important}
#world:not([hidden]){gap:0!important}
#nv169b{padding-top:2px!important;padding-bottom:2px!important}
#nv169b :is(b,.en154){line-height:1.1!important}
#world .hud #ai118chip{display:none!important}
#world .hud{margin:0!important;padding:4px 14px 5px!important;border:0!important;border-bottom:1px solid #26363b!important;border-radius:0!important;box-shadow:none!important;background:#0f161b!important;align-items:center!important}
:where(#world .hud)>*{order:10!important}
#almaMapStatus{order:1!important}
#nv169b{order:2!important}
#almaMapQuest{order:3!important}
#world .hud>.row{order:4!important;margin-left:auto!important}
#world #stage{margin:var(--hz03b-gap,0px) 0 0!important;border:0!important;border-radius:0!important;box-shadow:none!important}

body:not(.hz-screen) .hz-chips,body:has(#view>#hzr) .hz-chips,#foot72{display:none!important}

#toast126{top:calc(var(--hz03b-top,0px) + 12px)!important;bottom:auto!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;align-items:center!important;width:max-content!important;max-width:min(760px,calc(100% - 48px))!important;max-height:none!important;overflow:visible!important}
body.hz-screen #toast126{top:10px!important}
#toast126>.toast{box-sizing:border-box!important;min-width:280px!important;padding:10px 26px 9px!important;text-align:center!important;font:600 16px/1.3 "Atkinson Hyperlegible",system-ui,sans-serif!important;color:#f5eee1!important;background:rgba(11,17,21,.95)!important;border:0!important;border-bottom:2px solid #d9a441!important;border-radius:4px!important;box-shadow:0 8px 20px rgba(0,0,0,.45)!important;backdrop-filter:none!important;animation:hz03b-banner .18s ease-out!important}
#toast126>.toast .en154{font-size:13px!important;font-weight:500!important;color:#b4c2bf!important}
@keyframes hz03b-banner{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#toast126>.toast{animation:none!important}}
}`;

const anchors = EDITS.map(e => e[1]);

function patch(html, o) {
  let n = 0;
  for (const [label, a, b, needs] of EDITS) {
    if (needs && !o.has(needs)) continue;
    html = o.rep(html, a, b, label);
    n++;
  }
  o.style(ID, CSS);
  o.early(ID, o.read("cv03b_rt.js"));
  o.log.edits = n;
  return html;
}

module.exports = { patch, anchors, MARK };
