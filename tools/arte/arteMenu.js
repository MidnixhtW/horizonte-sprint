/* arteMenu: the older menu pages, faces, pad marks and titles brought in line with the five layers. After arteFix.
   1  Ajustes opened blank: two pagers owned one page. The added "Bitácora" bar made #m164 a two-part page, so the general pager (fx157b) cut
      it into "bar" and "rest" around the menu page's own pager. A menu page now pages itself only, and the bar is a button in the head of the first page
   2  Every older screen gets the painted portrait through HZArte.portrait (Baye inside a phone). The owner's photo card on Más keeps its photos
   3  In layer screens the A badge sits on .hzr-focus, the button A presses
   4  moveFocus compares edges and overlap, not centres
   5  Older titles use the body font (the pixel C reads as an O)
   6  Street scenes show Cartagena, not a mountain city
   7  "Word gets around" toast in Spanish with English under it; the "Emily y tú" card has its English back
   8  A switch in Ajustes redraws the page: the ring goes back to the same button on the same page
   9  The delete boxes, the Vida buttons and its short lines: Spanish first, English small under it
  10  Café and market start on the first product; one "Continue" on the secret card
   Anchors through rep() exactly once. Refuses to apply twice. Exports patch(s). Usage: node tools/arte/arteMenu.js in.html out.html */
const fs = require('fs');
const MARK = '<meta name="arteMenu" content="applied">';
const MOVE = `/* the nearest button past the edge you move towards; one in the same row or column goes before a diagonal one */
function nextFocus(from,list,dir){
 const box=b=>{const q=b.getBoundingClientRect();return dir==="up"?[-q.bottom,-q.top,q.left,q.right]:dir==="down"?[q.top,q.bottom,q.left,q.right]:dir==="left"?[-q.right,-q.left,q.top,q.bottom]:[q.left,q.right,q.top,q.bottom]};
 const a=box(from),mid=(a[2]+a[3])/2;let best=null,low=Infinity;
 for(const b of list){if(b===from)continue;const q=box(b);if(q[0]<a[1]-6)continue;
  const over=Math.min(a[3],q[3])-Math.max(a[2],q[2]),off=over>4?0:40-over*2.2,score=Math.max(0,q[0]-a[1])+off+Math.abs((q[2]+q[3])/2-mid)*.05;
  if(score<low){low=score;best=b}}
 return best}
`;
const RT = `<script id="arteMenu_rt">
(function(){
"use strict";
const A=window.HZArte,X=window.PIXART,ids=window.HZArteCast?.ids;if(!A||!X||!ids)return;
const SIZE=240,made={},old=new Map(),ready=()=>!A.missing().length;
const sheet=n=>{const c=document.createElement("canvas");c.width=c.height=n;c.dataset.flat="true";return c};
/* Baye is far away: his picture is always the screen of a phone */
function phone(c){const o=sheet(SIZE),g=o.getContext("2d"),r=(x,y,w,h,q,f)=>{g.beginPath();g.roundRect(x,y,w,h,q);g.fillStyle=f;g.fill()};
 r(26,0,188,240,26,"#7f8d96");r(29,3,182,234,24,"#0b1014");r(38,22,164,196,8,"#3d5a60");g.save();g.clip();g.drawImage(c,22,22,196,196);g.restore();r(100,9,40,5,3,"#3a464d");return o}
function face(id){if(made[id])return made[id];if(!ready())return "";let c=sheet(SIZE);if(!A.portrait(c,id))return "";if(id==="okafor")c=phone(c);return made[id]=c.toDataURL("image/webp",.92)}
for(const id of Object.keys(ids)){const k="p_"+id;let was=X[k];if(!was)continue;old.set(was,id);
 Object.defineProperty(X,k,{configurable:true,enumerable:true,get:()=>face(id)||was,set:v=>{was=v}})}
/* a picture drawn before the paintings had arrived; the photo card (Emily and You) is not a portrait */
function swap(){for(const im of document.querySelectorAll("#view img,#dlg img")){const id=old.get(im.getAttribute("src"));if(id&&!im.parentElement.querySelector('img[alt="You"]'))im.src=face(id)}}
let n=0;const t=setInterval(()=>{if(ready()||++n>600){clearInterval(t);if(ready())swap()}},100);
window.HZface186={face,swap,ready};
})();
</script>
`;
const H = 'html' + [...'abcdefghijkl'].map(c => ':not(#' + c + '187)').join('') + ' body';
const LARGE = n => H + '.ts' + n + ' #hzr.vida-shell';
const CSS = `<style id="arteMenu">
${H} :is(.pt171a,.dlg-port,.cpFace){image-rendering:auto!important}
${H} .a99n{font-family:"Atkinson Hyperlegible",system-ui,sans-serif!important}
${H} #hzr.vida-shell .en186{font-size:13px;font-weight:400;line-height:1.25;letter-spacing:0;white-space:normal}
${H} #hzr.vida-shell :is(.vida-empty,.vida-reward,.vida-muted,.vida-hint,.vida-panel>p) .en186{display:block;margin-top:2px}
${H} #hzr.vida-shell .vida-footer .en186{display:inline;opacity:.8}
${H} #hzr.vida-shell .vida-panel>p:has(.en186):not(:last-child){margin-bottom:14px}
${H} #hzr.vida-shell .vida-panel:not(.vida-settings)>.vida-btn+.vida-btn{margin-top:12px}
${H} #hzr.vida-shell .vida-back{flex-flow:row wrap;column-gap:6px;row-gap:1px;padding:7px 14px;max-width:150px}
${H} #hzr.vida-shell .vida-back .en186{flex:0 0 100%;text-align:center}
${LARGE('1')} .vida-job:has(.vida-hint) .vida-short,${LARGE('2')} .vida-job:has(.vida-hint) .vida-short{aspect-ratio:auto;height:54px}
${LARGE('2')} .vida-short{aspect-ratio:16/4.5}
${H} #hzr .hzr-scene-art span .hz-gl{position:static;display:block;padding:0;margin:0;background:none;font-size:13px;font-weight:400;line-height:1.25}
#hzReset .en186{display:block;font-size:13px;font-weight:400;line-height:1.3;margin-top:3px;letter-spacing:0;text-transform:none}
</style>`;
const CARTAGENA = '/^bg_(street|plaza)$/.test(k)?"bg_casa_menu":k';
const EDITS = [
  /* 1 */
  ['const a=V()?.querySelector(".stack");if(a&&!el("hzr-menu")){', 'const a=V()?.querySelector(".stack"),c=a?.querySelector(\'.p164[data-p="top"]>.ph164>.bk164\');if(a&&!el("hzr-menu")){'],
  ['b.id="hzr-menu";b.className="btn gold wide";b.textContent="Bitácora · Historias del barrio";b.onclick=()=>open2(journal);a.prepend(b)}', 'b.id="hzr-menu";b.className=c?"btn sm":"btn wide";b.innerHTML=\'<span class="s164">Bitácora</span> <span class="en154">Your story journal</span>\';b.onclick=()=>open2(journal);if(c)c.before(b);else a.prepend(b)}'],
  ['  current:()=>cur164e1,\n', '  current:()=>cur164e1,\n  pane(){const p=document.querySelector("#view>#m164>.p164.on");return p&&p.dataset.p!=="top"?p:null},\n  page:p=>page164e1(p),\n'],
  ['if(force!==true){retry157=0}sig157=sg;\n', `if(force!==true){retry157=0}sig157=sg;
  /* a page of the menu has a pager of its own: only that one, never one around it */
  const own=window.HZmenu164&&HZmenu164.pane&&HZmenu164.pane();
  if(own){busy157=true;try{for(const e of [v,own.parentElement,own])if(e.__hz157)e.__hz157.destroy();clear157(v);v.__hz157r=null;HZmenu164.page(own)}catch(e){window.HZ157err=String(e&&e.stack||e)}
    finally{busy157=false;if(obs157)obs157.takeRecords();try{sig157=sigOf157(v)}catch(_){}settle157()}return}
`],
  /* an opened fold is cut into its parts instead of one part taller than the page */
  [':scope>details,:scope>[id^=hzsec]>*",{key:"p164"+p.dataset.p,', ':scope>details,:scope>[id^=hzsec]>:not(details[open]),:scope>[id^=hzsec]>details[open]>summary,:scope>[id^=hzsec]>details[open]>.stack>:not(#pathBox),:scope>[id^=hzsec]>details[open]>.stack>#pathBox>*,:scope>[id^=hzsec]>details[open]>:not(summary):not(.stack)",{collapse:true,key:"p164"+p.dataset.p,'],
  /* 2 */
  ['object-fit:cover;object-position:top;image-rendering:pixelated;background:var(--panel2)', 'object-fit:cover;object-position:top;image-rendering:auto;background:var(--panel2)'],
  ['tachi:{es:"Tía Tachi",npc:"lee",pic:null,', 'tachi:{es:"Tía Tachi",npc:"lee",pic:"p_lee",'],
  /* 3 */
  ["    if (focusEl) add(focusEl, 'A');\n    const tzf77", "    const hz186 = document.querySelector('#hzr-keyboard') || document.querySelector('#view #hzr');\n    if (hz186) add(hz186.querySelector('.hzr-focus'), 'A'); else if (focusEl) add(focusEl, 'A');\n    const tzf77"],
  /* 4 */
  ['const r=focus.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;const v=list.filter(b=>b!==focus).map(b=>{const q=b.getBoundingClientRect(),dx=q.left+q.width/2-x,dy=q.top+q.height/2-y;let main=dir==="up"?-dy:dir==="down"?dy:dir==="left"?-dx:dx,side=dir==="up"||dir==="down"?Math.abs(dx):Math.abs(dy);return {b,main,side,score:main+side*2.2}}).filter(o=>o.main>5).sort((a,b)=>a.score-b.score);if(v.length)setFocus2(v[0].b);else{', 'const to=nextFocus(focus,list,dir);if(to)setFocus2(to);else{'],
  ['function moveFocus(dir){', MOVE + 'function moveFocus(dir){'],
  /* one ring only: a mark left on the button before the page was asked for a new focus */
  ['focus?.classList.remove("hzr-focus");focus=b;', 'D.querySelectorAll(".hzr-focus").forEach(e=>e.classList.remove("hzr-focus"));focus=b;'],
  /* 5 */
  ['--un-disp:"Pixelify Sans","Atkinson Hyperlegible",sans-serif!important', '--un-disp:"Atkinson Hyperlegible",system-ui,sans-serif!important'],
  /* 6 */
  ['function art(key){return window.PIXART?.[key]||""}', 'function art(k){return window.PIXART?.[' + CARTAGENA + ']||""}'],
  ['const art=k=>window.PIXART?.[k]||"";', 'const art=k=>window.PIXART?.[' + CARTAGENA + ']||"";'],
  ['const image=key=>window.PIXART?.[key]||window.PIXART?.bg_plaza||', 'const image=k=>window.PIXART?.[' + CARTAGENA + ']||window.PIXART?.bg_casa_menu||'],
  /* the café job and its reward show the café */
  ['<div class="vida-scene-art vida-short">\'+image("bg_plaza")', '<div class="vida-scene-art vida-short">\'+image("bg_cafe")'],
  ['function finish(title,es,tr,cash=0,back=world){', 'function finish(title,es,tr,cash=0,back=world,pic="bg_plaza"){'],
  ['return openScreen(()=>finish(title,es,tr,cash,back));', 'return openScreen(()=>finish(title,es,tr,cash,back,pic));'],
  ['<div class="vida-result-art">\'+image("bg_plaza")', '<div class="vida-result-art">\'+image(pic)'],
  ['redraw:()=>finish(title,es,tr,cash,back),page:"result"', 'redraw:()=>finish(title,es,tr,cash,back,pic),page:"result"'],
  ['"Doña Rosa thanks you. Find Jairo.",tips+10)', '"Doña Rosa thanks you. Find Jairo.",tips+10,world,"bg_cafe")'],
  ['if(side)endSide("Turno completo",tips+8,20);', 'if(side)endSide("Turno completo",tips+8,20,"bg_cafe");'],
  ['function endSide(title,cash,xp){', 'function endSide(title,cash,xp,pic){'],
  ['"Good work! The barrio remembers you.",cash)', '"Good work! The barrio remembers you.",cash,world,pic)'],
  /* 7 */
  ['var TOAST164d=[', `var TOAST164d=[[/^Word gets around: (.+)\\.$/,function(m){return ["Se regó la bola: "+m[1].split(", ").map(function(x){return x.replace(/^(.+) noticed$/,"$1 se dio cuenta").replace(/^(.+) -1 \\(jealous\\)$/,"a $1 le dieron celos (−1)")}).join(", ")+".",m[0]]}],
 `],
  /* two notes shown as one keep the English of this one */
  ['function toastEn164d(p,t){var b=p.closest(".toast");if(!b||', `function toastEn164d(p,t){var b=p.closest(".toast");if(b&&!b.g186){var q=b.textContent,g=Object.keys(TEN164d).find(function(x){return x.indexOf("Se regó la bola")===0&&q.indexOf(x)<0&&q.indexOf(x.slice(0,-1))>=0});
  if(g){b.g186=1;var e=b.querySelector(".en154");if(e)e.textContent=TEN164d[g]+" "+e.textContent;else{e=D.createElement("span");e.className="en154";e.textContent=TEN164d[g];b.appendChild(e)}}}
  if(!b||`],
  [' "Emily and you":"Emily y tú",\n', ''],
  [' "Every answer gets you closer to Cartagena.":"Cada respuesta te acerca más a Cartagena.",\n', ''],
  /* 8 */
  ['function menu164e1(){', `/* a switch redraws the page it is on: back to that button, unless the player has moved on */
let hold186=null;
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("#m164 .p164.on>.b164 button[id]");if(b)hold186={id:b.id,p:cur164e1,t:performance.now()}},true);
/* the page settles for about a second; any other press ends it */
let stay187=0;["keydown","pointerdown"].forEach(k=>document.addEventListener(k,()=>{stay187++},true));
const moved186=()=>[...(navigator.getGamepads?.()||[])].some(g=>g&&(g.buttons.some((b,i)=>i&&b.pressed)||g.axes.some(v=>Math.abs(v)>.5)));
function stay186(id,p){const n=++stay187,t0=performance.now(),go=()=>{if(n!==stay187||cur164e1!==p||performance.now()-t0>1200||moved186())return;const b=document.getElementById(id);
  if(b&&b.closest("#m164")&&!document.getElementById("hzReset")){if(!b.getClientRects().length){const h=b.closest(".b164").__hz157,k=h?h.pageOf(b):-1;if(k>=0)h.go(k)}if(document.activeElement!==b)b.focus({preventScroll:true})}requestAnimationFrame(go)};requestAnimationFrame(go)}
function menu164e1(){`],
  ['const g0=want164e1||keep;want164e1=null;', 'const g0=want164e1||keep;want164e1=null;const at=hold186&&hold186.p===g0&&performance.now()-hold186.t<1500?hold186.id:null;'],
  ['  show164e1(g0);\n  }catch(e){window.HZ164e1err', '  show164e1(g0,at);if(at)stay186(at,g0);\n  }catch(e){window.HZ164e1err'],
  /* 9 the delete boxes */
  ['function resetModal(step){', 'const two186=(es,en)=>es+\'<small class="en186" lang="en">\'+en+"</small>";\nfunction resetModal(step){'],
  ['${step===1?"¿Seguro? · Are you sure?":"Último paso · Last step"}', '${step===1?two186("¿Seguro?","Are you sure?"):two186("Último paso","Last step")}'],
  ['${step===1?"This deletes your progress: levels, items, relics, family trust and achievements. Your settings like map size stay.":"Press Confirm Reset to wipe the save and start over at the placement test. This can\'t be undone."}',
    '${step===1?two186("Se borra todo tu progreso: niveles, objetos, reliquias, la confianza de la familia y los logros.","This deletes all your progress: levels, items, relics, family trust and achievements."):two186("Si tocas «Borrar todo», se borra la partida y empiezas de cero. Esto no se puede deshacer.","If you press Delete everything, the save is wiped and you start over. This can\'t be undone.")}'],
  ['>Cancelar · Cancel</button><button class="btn ${step===1?"gold":""}" id="rsYes"', '>${two186("Cancelar","Cancel")}</button><button class="btn ${step===1?"gold":""}" id="rsYes"'],
  ['${step===1?"Sí, borrar · Yes, delete":"Confirm Reset"}', '${step===1?two186("Sí, borrar","Yes, delete"):two186("Borrar todo","Delete everything")}'],
  /* 9 Vida */
  ['const say=(es,tr)=>learning()==="spanish"?es:tr;', 'const say=(es,tr)=>learning()==="spanish"?es:tr;\n/* Spanish, then the English small; Spanish alone in immersion */\nconst sub=tr=>learning()==="spanish"?"":tr,two=(es,tr)=>H(es)+(sub(tr)?\' <small class="en186" lang="en">\'+H(tr)+"</small>":"");'],
  ['H(opts.backLabel||say("Volver","Back"))+\' · \'+buttonName(\'B\')+\'</button>', 'H(opts.backLabel||"Volver")+\' · \'+buttonName(\'B\')+(opts.backLabel?"":two("","Back"))+\'</button>'],
  ['button("english",english()?"Ocultar English"', 'button("english",english()?"Ocultar inglés"'],
  ['H(say("Mover","Select"))', 'two("Mover","Move")'],
  ['H(say("Elegir","Confirm"))', 'two("Elegir","Select")'],
  ['</kbd> \'+H(say("Volver","Back"))+\'</span>\'', '</kbd> \'+two("Volver","Back")+\'</span>\''],
  ['H(say("Escuchar","Listen"))', 'H("Escuchar"+(sub(1)?" · Listen":""))'],
  ['H(say("Recompensa","Reward"))', 'two("Recompensa","Reward")'],
  ['button("world",say("Seguir explorando","Keep exploring"),"gold")+button("journal","Bitácora","ghost")', 'button("world","Seguir explorando","gold",sub("Keep exploring"))+button("journal","Bitácora","ghost",sub("Journal"))'],
  ['H(say("Elige los ingredientes","Select items"))', 'two("Elige los ingredientes","Select items")'],
  ['H(b.last.ok?("+$"+b.last.tip+" · "+say("Cliente feliz","Happy customer")):o.en)', '(b.last.ok?"+$"+b.last.tip+" · "+two("Cliente feliz","Happy customer"):two("Era: "+o.items.map(k=>GOODS[k].es).join(", ")+".",o.en))'],
  ['button("next",say("Siguiente cliente","Next customer"),"gold")', 'button("next","Siguiente cliente","gold",sub("Next customer"))'],
  ['button("undo",say("Quitar último","Remove last"),"ghost","",', 'button("undo","Quitar último","ghost",sub("Remove last"),'],
  ['button("serve",say("Servir","Serve order"),"gold","",', 'button("serve","Servir","gold",sub("Serve order"),'],
  ['H(say("Pide el descuento con cortesía.","Ask for a discount politely; choose quantities."))', 'two("Pide el descuento con cortesía y elige las cantidades.","Ask for a discount politely; choose quantities.")'],
  ['button("reset","Vaciar cesta","ghost")+button("pay","Pagar · $"+sum,"gold","",', 'button("reset","Vaciar cesta","ghost",sub("Empty basket"))+button("pay","Pagar · $"+sum,"gold",sub("Pay"),'],
  ['H(ready?say("Listo para pagar","Ready to pay"):say("Cumple el encargo sin pasar el presupuesto.","Fill the requested quantities within budget."))', '(ready?two("Todo listo para pagar.","Ready to pay."):two("Cumple el encargo sin pasarte del presupuesto.","Fill the requested quantities within budget."))'],
  ['H(b.last.hit?("−"+b.last.hit+" HP"):say("Sin daño recibido","No damage taken"))', '(b.last.hit?H("−"+b.last.hit+" HP"):two("Sin daño recibido","No damage taken"))'],
  ['button("language","Idioma · "+learning(),', 'button("language","Idioma · "+({context:"Contexto",full:"Bilingüe",spanish:"Inmersión"})[learning()],'],
  ['Restoring a checkpoint replaces current progress. Export a backup first if you want to keep both.</p>', "'+two('Al restaurar un punto se reemplaza tu progreso actual. Si quieres conservar los dos, descarga antes una copia de seguridad.','Restoring a checkpoint replaces current progress. Export a backup first if you want to keep both.')+'</p>"],
  ['<p>Current progress will be replaced.</p>', "<p>'+two('Se va a reemplazar tu progreso actual.','Current progress will be replaced.')+'</p>"],
  /* 10 */
  ['const keep=oldPage===screenPage?D.activeElement?.dataset?.hzr:null;', 'const keep=oldPage===screenPage?(v.querySelector(".hzr-focus")||D.activeElement)?.dataset?.hzr:null;'],
  ['if(f)b.onclick=e=>{e.preventDefault();f()}});\n v.scrollTop=0;HZvoz', 'if(f)b.onclick=e=>{e.preventDefault();if(e.detail)window.HZBarrioRebuild?.focus?.(b.dataset.hzr);f()};if(opts.first===b.dataset.hzr)b.dataset.first="1"});\n v.scrollTop=0;HZvoz'],
  ['all.find(b=>b.matches(".hzr-options .hzr-option,.hzr-moves .hzr-option"))', 'all.find(b=>b.matches("[data-first],.hzr-options .hzr-option,.hzr-moves .hzr-option"))'],
  ['{line:o.line,redraw:cafePage,back:world,page:"cafe"}', '{line:o.line,redraw:cafePage,back:world,page:"cafe",first:"item-tinto"}'],
  ['{line,redraw:marketPage,back:world,page:"market"}', '{line,redraw:marketPage,back:world,page:"market",first:"buy-"+kinds[0]}'],
  ["else if(ES[core]){en=ES[core]}\n  else return;\n  const g=document.createElement('span');g.className='hz-gl'", "else if(ES[core]&&!b.querySelector(':scope>.b129en,:scope>.en154,:scope>.en186')){en=ES[core]}\n  else return;\n  const g=document.createElement('span');g.className='hz-gl'"]
];
const cnt = (s, a) => s.split(a).length - 1;
function rep(s, a, b) {
  const k = cnt(s, a);
  if (k !== 1) throw new Error('arteMenu: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  const i = s.indexOf(a);
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s) {
  if (s.includes(MARK)) throw new Error('arteMenu already applied');
  for (const m of ['arteUI', 'arteArt', 'arteFix']) if (!s.includes('<meta name="' + m + '" content="applied">')) throw new Error('arteMenu: runs after ' + m);
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const e = s.lastIndexOf('</body>'); if (e < 0) throw new Error('arteMenu: no </body>');
  s = s.slice(0, e) + CSS + '\n' + RT + s.slice(e);
  return rep(s, '</head>', MARK + '\n</head>');
}
module.exports = { patch, MARK, EDITS };
if (require.main === module) {
  const s = fs.readFileSync(process.argv[2], 'utf8'), o = patch(s);
  fs.writeFileSync(process.argv[3], o);
  console.log('arteMenu ok: ' + EDITS.length + ' anchors; ' + s.length + ' -> ' + o.length);
}
