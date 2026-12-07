/* fx97: fixes from the zero-Spanish first-10-minutes run (2026-12-07).
   1 Story questions: after any answer, show the story line it came from, with its picture, a replay button and the meaning of the answer's words.
   2 Stories: tap a line's picture to hear just that line again.
   3 Centenario: the best reply is no longer always the longest (each added reply reuses a recorded line from the same scene).
   4 Calmer start: no story beats (Xolo) and only Emily or the scene's own person cheering before HUD stage 2; the RANGO pop sits high so it never covers buttons.
   5 How Horizonte works moves later in the route instead of coming after the player has already played.
   Runs inside the shared runtime scope, after every other wrapper (injected just before the runtime script closes). */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fx97-applied')) throw new Error('fx97 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('fx97: expected ' + n + ' of ' + a.slice(0, 80) + ', found ' + c); s = s.split(a).join(b); }

// 3 Centenario: add a longer reply that is wrong for the moment, using recorded lines from this scene
const BANO = '["Listo, aquí tiene. ¿Y dónde queda el baño?",-1]', PIDE = '["Buenas. ¿Me regala un tinto, por favor?",-1]', PENA = '["Qué pena, no le entendí. ¿Me repite más despacio?",0]';
rep('[["Buenas. ¿Me regala un tinto, por favor?",2],["Un tinto.",0],["Dame café.",-1]]', '[["Buenas. ¿Me regala un tinto, por favor?",2],["Un tinto.",0],["Dame café.",-1],' + BANO + ']');
rep('[["Sin azúcar, por favor. ¿Cuánto vale?",2],["Sin azúcar.",0],["Azúcar no gusta.",-1]]', '[["Sin azúcar, por favor. ¿Cuánto vale?",2],["Sin azúcar.",0],["Azúcar no gusta.",-1],' + PIDE + ']');
rep('[["Listo, aquí tiene. ¿Y dónde queda el baño?",2],["Aquí tiene.",0],["¿Baño dónde?",-1]]', '[["Listo, aquí tiene. ¿Y dónde queda el baño?",2],["Aquí tiene.",0],["¿Baño dónde?",-1],' + PENA + ']');
rep('[["¡Muchas gracias! Que le vaya bien.",2],["Gracias.",0],["Ajá, chao.",-1]]', '[["¡Muchas gracias! Que le vaya bien.",2],["Gracias.",0],["Ajá, chao.",-1],' + BANO + ']');

const CORE = `
/* ---------- 97. first ten minutes fixes ---------- */
const st97=()=>(st.ob96&&st.ob96.s!=null)?st.ob96.s:3;
window.HZmode97=()=>{try{return (typeof mode!=="undefined"?mode:"")+((typeof dlgOpen!=="undefined"&&dlgOpen)?"+dlg":"")}catch(e){return ""}};
/* one story line: seek inside the story recording and stop at the line's end */
let ln97=null;
function ciLine97(i){try{if(!ciAud||!CIS)return;const S=CIS.S;const go=()=>{const D=ciAud.duration;if(!D)return;let a,b;
   if(S.seg&&S.seg.length===S.s.length){a=S.seg[i][0];b=i+1<S.seg.length?S.seg[i+1][0]:D}
   else{const L=S.s.map(x=>x.length),T=L.reduce((x,y)=>x+y,0);let acc=0;for(let k=0;k<i;k++)acc+=L[k];a=acc/T*D;b=(acc+L[i])/T*D}
   clearInterval(ln97);ciAud.currentTime=Math.max(0,a-.05);ciAud.play().catch(()=>{});ln97=setInterval(()=>{if(!ciAud||ciAud.paused||ciAud.currentTime>=b-.15){clearInterval(ln97);try{ciAud.pause()}catch(e){}view.querySelectorAll("[data-cs]").forEach(e=>e.classList.toggle("ci-on",+e.dataset.cs===i))}},30)};
  if(ciAud.readyState>=1)go();else ciAud.addEventListener("loadedmetadata",go,{once:true})}catch(e){console.warn(e)}}
const nrm97=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-zñ ]/g," ").split(/\\s+/).filter(w=>w.length>1);
function line97(S,q){const A=nrm97(q[1][0]),Q=nrm97(q[0]);let best=-1,bi=0;S.s.forEach((x,i)=>{const W=new Set(nrm97(x));let sc=0;A.forEach(w=>{if(W.has(w))sc+=3});Q.forEach(w=>{if(W.has(w))sc+=1});if(sc>best){best=sc;bi=i}});return best>0?bi:-1}
function mean97(t){const out=[];String(t||"").split(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/).forEach(w=>{if(w.length<3)return;let g=null;try{g=gloss48(w)}catch(e){}if(g&&g.g&&!out.some(o=>o[0]===w))out.push([w,g.g])});return out}
{const _cr97=ciRender;ciRender=function(){const r=_cr97.apply(this,arguments);try{const C=CIS;if(!C)return r;const S=C.S;
  if(C.phase==="listen"&&ciAud){view.querySelectorAll(".ci-line[data-cs] .pic").forEach(p=>{const i=+p.closest(".ci-line").dataset.cs;p.classList.add("rp97");p.setAttribute("role","button");p.setAttribute("aria-label","Oír esta línea · Hear this line");p.onclick=e=>{e.stopPropagation();ciLine97(i)}});
    const w=view.querySelector(".ci-line")&&view.querySelector(".ci-line").parentElement;if(w&&!view.querySelector(".h97"))w.insertAdjacentHTML("beforebegin",'<div class="small h97">👆 Toca un dibujo para oír esa línea otra vez · Tap a picture to hear its line again</div>')}
  if(C.phase==="q"&&C.picked!=null&&!view.querySelector(".fb97")){const q=S.q[C.qi],ok=!!(C.opts[C.picked]&&C.opts[C.picked].ok),i=line97(S,q);
    const m=mean97(q[1][0]);const box=document.createElement("div");box.className="win stack fb97 hz-nogl";box.style.gap="6px";
    box.innerHTML='<div class="small"><b>'+(ok?"✓ En el cuento · In the story":"El cuento decía · The story said")+'</b></div>'+(i>=0?'<div class="ci-line"><span class="pic">'+(S.pics[i]||"·")+'</span><span>«'+esc(S.s[i])+'»</span></div>':"")+(m.length?'<div class="small">'+m.map(x=>'<b>'+esc(x[0])+'</b> · '+esc(x[1])).join(" &nbsp; ")+'</div>':"")+(i>=0&&ciAud?'<button class="btn sm" id="rp97">▶ Oír la línea · Hear the line</button>':"");
    const nx=document.getElementById("ciNx")||view.querySelector(".opts");nx.parentNode.insertBefore(box,nx);const b=document.getElementById("rp97");if(b)b.onclick=()=>ciLine97(i)}}catch(e){console.warn(e)}return r}}
document.head.insertAdjacentHTML("beforeend",'<style>.rp97{cursor:pointer;border-radius:8px}.rp97:hover,.rp97:focus{outline:2px solid rgba(255,201,60,.6)}.h97{color:var(--gold,#f4c542);margin:2px 0}.fb97 .ci-line{padding:2px 0}.pop.pop97{top:9%!important}</style>');
/* calmer start: no story beats before HUD stage 2; cheers come from Emily or the scene's own person */
{const _b97=beats59;beats59=function(){if(st97()<2)return;return _b97.apply(this,arguments)}}
{const _c97=cheer55;cheer55=function(id,msg){if(st97()<2&&id!=="chepe")id="emily";return _c97.call(this,id,msg)}}
{const _p97=popText;popText=function(t,c){const r=_p97.apply(this,arguments);try{if(/^¡RANGO/.test(String(t))){const d=[...document.querySelectorAll(".pop")].pop();if(d)d.classList.add("pop97")}}catch(e){}return r}}
/* How Horizonte works: later in the route, after the player has a few wins */
{const _rn97=routeNodes;routeNodes=function(){const out=_rn97.apply(this,arguments);try{const i=out.findIndex(n=>/How Horizonte works/.test(n.t||""));if(i>=0&&i<8){const [n]=out.splice(i,1);out.splice(Math.min(out.length,8),0,n)}}catch(e){}return out};try{RN=null}catch(e){}}
window.HZ97ok=true;
`;
rep('window.HZ72ok=true;\n\n})();\n</script>', 'window.HZ72ok=true;\n' + CORE + '\n})();\n</script>');
rep('</head>', '<meta name="fx97-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('fx97 ok');
