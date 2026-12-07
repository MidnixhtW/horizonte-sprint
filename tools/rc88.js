/* rc88: the colombian-spanish-a0-c1-tutor skill applied (with design-system, game-craft, military ops and Palteca lenses).
   1 Recast feedback: after a miss, your answer comes back fixed, with the changed words in bold and underlined, a
     "you already had" line when part of it was right, and a play button when the line is recorded. Used in Dilo tú
     (tiles), relaxed checks and conversations (which used to move on with no feedback at all).
   2 Conversations: a miss now pauses on the recast, adds the natural line to your album (review), and the ending
     screen has a short debrief listing the lines to keep.
   3 New lv1 conversation s0 "Un tinto en el Centenario": survival and repair chunks (¿Me regala...?, Qué pena, no le
     entendí, ¿Me repite más despacio?, ¿Cuánto vale?, ¿Dónde queda el baño?, Con mucho gusto), 10 recorded lines
     (vendor voice mechi, player voice me), English under each line (hidden by the English toggle). Placed after the first level 1 scene (after the tinto story and the tinto
     cart scene), so you hear these chunks before you use them. */
const fs = require('fs');
const F = 'cur/emp.html', A = 'audio/clips88/';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('rc88-applied')) throw new Error('rc88 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('rc88: expected ' + n + ' of ' + JSON.stringify(a.slice(0, 80)) + ', found ' + c); s = s.split(a).join(b); }

const LINES = {
  V88_n1: '¡Tinto, tinto! ¿Le provoca un tintico, mi amor?',
  V88_n2: 'Claro que sí. ¿Lo quiere con azúcar o sin azúcar, o con lechita, o cómo es la vaina?',
  V88_n3: 'Tranquilo, mi amor. ¿Con azúcar... o sin azúcar?',
  V88_n4: 'Mil quinientos, nada más.',
  V88_n5: 'Allá al fondo, en la tienda de la esquina. ¡Con mucho gusto!',
  V88_p1: 'Buenas. ¿Me regala un tinto, por favor?',
  V88_p2: 'Qué pena, no le entendí. ¿Me repite más despacio?',
  V88_p3: 'Sin azúcar, por favor. ¿Cuánto vale?',
  V88_p4: 'Listo, aquí tiene. ¿Y dónde queda el baño?',
  V88_p5: '¡Muchas gracias! Que le vaya bien.'
};
const files = Object.keys(LINES).map(k => k + '.mp3');
for (const f of files) if (!fs.existsSync(A + f)) throw new Error('missing clip ' + f);

// audio tags, keys, map
const tags = files.map(f => `<script type="text/x-hz-audio" data-f="${f}">${fs.readFileSync(A + f).toString('base64')}</script>`).join('');
const first = s.indexOf('<script type="text/x-hz-audio"');
if (first < 0 || first > s.indexOf('</head>')) throw new Error('rc88: audio tags not in head');
s = s.slice(0, first) + tags + s.slice(first);
rep('const VAUD=(()=>{const keys=new Set([', 'const VAUD=(()=>{const keys=new Set([' + files.map(f => JSON.stringify(f) + ',').join(''));
const vm = {}; for (const k in LINES) vm[LINES[k]] = [k + '.mp3', 0, null];
rep('const vEls={};let vStop=null,vLast="";', 'Object.assign(VMAP,' + JSON.stringify(vm) + ');window.HZvm88=VMAP;const vEls={};let vStop=null,vLast="";');

// recast helper + new scene + route slot
const CODE = `let SITS=null;
function HZrc88(said,right,plain){said=String(said||"");right=String(right||"");const nm=w=>w.toLowerCase().replace(/[¿?¡!.,;:«»"…]/g,"");
  const rt=right.split(/\\s+/).filter(Boolean),sd=said.split(/\\s+/).map(nm).filter(Boolean),cnt={};sd.forEach(w=>cnt[w]=(cnt[w]||0)+1);
  const html=rt.map(w=>{const n=nm(w);if(!n)return esc(w);if(cnt[n]>0){cnt[n]--;return esc(w)}return '<b class="rc88b">'+esc(w)+'</b>'}).join(" ");
  const rn=rt.map(nm);let bl=0,bi=0;for(let i=0;i<rn.length;i++)for(let j=0;j<sd.length;j++){let k=0;while(i+k<rn.length&&j+k<sd.length&&rn[i+k]&&rn[i+k]===sd[j+k])k++;if(k>bl){bl=k;bi=i}}
  const run=rt.slice(bi,bi+bl).join(" ").replace(/^[¿¡]+|[?!.,;:]+$/g,"");
  const good=!plain&&bl>=2||(bl===1&&run.length>=4)?'<div class="small rc88g">✓ Ya tenías «'+esc(run)+'» · you already had that part</div>':"";
  const btn=window.HZvm88&&HZvm88[right.trim()]?' <button class="btn sm rc88p" data-rc88="'+encodeURIComponent(right.trim())+'" aria-label="Escuchar · hear it">🔊</button>':"";
  return '<div class="rc88" lang="es">'+html+btn+'</div>'+good}
window.HZrc88=HZrc88;window.HZsit88=id=>sitStart(id||"s0");
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-rc88]");if(b){e.stopPropagation();try{HZplayLine(decodeURIComponent(b.dataset.rc88))}catch(_){}}},true);
SIT.s0={lv:1,t:"Un tinto en el Centenario",who:"Vendedora",place:"centenario",
 intro:"Parque del Centenario, your first morning out alone. Buy a tinto from the vendor, and if she talks too fast, ask her to slow down.",turns:[
  ["¡Tinto, tinto! ¿Le provoca un tintico, mi amor?",[["Buenas. ¿Me regala un tinto, por favor?",2],["Un tinto.",0],["Dame café.",-1]],"Coffee, coffee! Do you feel like a little tinto, dear?"],
  ["Claro que sí. ¿Lo quiere con azúcar o sin azúcar, o con lechita, o cómo es la vaina?",[["Qué pena, no le entendí. ¿Me repite más despacio?",2],["¿Qué?",0],["Sí, sí.",-1]],"Sure. With sugar or without, or with a little milk, or how do you want it? (She talks fast.)"],
  ["Tranquilo, mi amor. ¿Con azúcar... o sin azúcar?",[["Sin azúcar, por favor. ¿Cuánto vale?",2],["Sin azúcar.",0],["Azúcar no gusta.",-1]],"No worries, dear. With sugar... or without?"],
  ["Mil quinientos, nada más.",[["Listo, aquí tiene. ¿Y dónde queda el baño?",2],["Aquí tiene.",0],["¿Baño dónde?",-1]],"Fifteen hundred, that's all."],
  ["Allá al fondo, en la tienda de la esquina. ¡Con mucho gusto!",[["¡Muchas gracias! Que le vaya bien.",2],["Gracias.",0],["Bye.",-1]],"Over there at the back, in the corner shop. My pleasure!"]],
 end:[["You got a coffee, but she had to guess most of what you meant.","😐"],["Tinto in hand and you know where the bathroom is. Survival mode: on.","🙂"],["Tinto, price, bathroom, and a «que le vaya bien» on the way out. She says she'll save you a cup tomorrow.","😄"]],fam:"rina"};
(function(){const hook=()=>{const _r88=routeNodes;routeNodes=function(){const out=_r88();if(out.some(n=>n.k==="sit"&&n.id==="s0"))return out;
  const node={k:"sit",id:"s0",lv:1,t:SIT.s0.t,sub:"Conversación · order, ask, survive",done:()=>(st.sit&&st.sit.s0||0)>=2,go:()=>sitStart("s0")};
  let i=out.findIndex(n=>n.lv===1&&n.k==="scene");if(i<0)i=out.findIndex(n=>n.lv===1&&n.k!=="sit"&&/Escucha|story/i.test(n.sub||""));if(i<0)i=out.findIndex(n=>n.lv===1);if(i>=0)out.splice(i+1,0,node);else out.unshift(node);return out};try{RN=null}catch(_){}};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",hook);else hook()})();`;
rep('let SITS=null;', CODE);

// English under each conversation line (hidden by the English toggle)
rep('<div class="win"><b>${esc(S.who)}:</b> «${esc(tn[0])}»</div>',
  '<div class="win"><b>${esc(S.who)}:</b> «${esc(tn[0])}»${tn[2]?`<div class="small muted hz-en" style="margin-top:4px">${esc(tn[2])}</div>`:""}</div>');

// conversation miss: pause on the recast, then Seguir
rep('st.rub.e.push({l:S.lv,k:0,ok:o[1]===2?1:0,u:1,ms:0});C.i++;sitRender()})}',
  'st.rub.e.push({l:S.lv,k:0,ok:o[1]===2?1:0,u:1,ms:0});const best=tn[1].find(x=>x[1]===2);' +
  'if(o[1]===2||!best){C.i++;sitRender();return}try{albAdd(best[0])}catch(_){}(C.miss=C.miss||[]).push(best[0]);' +
  'const box=view.querySelector(".opts");box.outerHTML=`<div class="win stack" style="gap:6px;border-color:var(--gold)"><div class="small muted">Tú: «${esc(o[0])}»</div><b>Así suena natural · the natural way</b>${HZrc88(o[0],best[0])}</div><button class="btn gold wide" id="siRc">Seguir · Continue</button>`;' +
  'try{HZplayLine(best[0])}catch(_){}const sb=document.getElementById("siRc");sb.onclick=()=>{C.i++;sitRender()};try{sb.focus()}catch(_){}})}');

// conversation debrief
rep('<div class="win">${esc(e[0])}</div>',
  '<div class="win">${esc(e[0])}</div>${C.miss&&C.miss.length?`<div class="win stack" style="gap:6px"><b>Para la próxima · lines to keep</b>${C.miss.map(m=>HZrc88(m,m,1)).join("")}<div class="small muted">They are in your album and come back in review.</div></div>`:""}');

// Dilo tú and relaxed checks
rep('${DT.checked.ok?"":`<div>${esc(r.ok)}</div>`}', '${DT.checked.ok?"":HZrc88(DT.built.map(t=>t.w).join(" "),r.ok)}');
rep('${ok?"":`<div lang="es">${esc(strip47(right&&right.t))}</div>`}', '${ok?"":HZrc88(strip47(q.opts[j].t),strip47(right&&right.t))}');

// styles: existing tokens only; bold plus underline so the change never relies on color alone
const CSS = '<style id="rc88css">.rc88{font-size:var(--fs-md);line-height:1.55}.rc88b{color:var(--gold);font-weight:700;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}.rc88g{color:var(--good)}.rc88p{margin-left:6px;vertical-align:middle}</style>';
rep('</head>', CSS + '<meta name="rc88-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('rc88 applied: recast in 3 places, scene s0, ' + files.length + ' clips');
