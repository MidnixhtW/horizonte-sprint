/* fx113 (2026-12-09, s113 from the game-eras-craft audit): one shared next goal, whole-number pixel scale,
   step-count encounters (every 12th tall-grass step, no dice), fixed enemy damage. Kiosco memory line lives in e108_rt.js. */
const fs=require('fs');const f='cur/emp.html';let s=fs.readFileSync(f,'utf8');
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error('count '+n+' for '+a.slice(0,50));s=s.replace(a,b)};
rep('if(t===","&&!vehGlide()&&Math.random()<.13){','if(t===","&&!vehGlide()&&(st.enc113=(st.enc113||0)+1)>=12){st.enc113=0;');
rep('(b.atk+Math.floor(Math.random()*3)-gf.def)','(b.atk+1-gf.def)');
rep('function goal103(){try{const nx=escNext();','function goal103(){try{const g113=window.HZgoal113&&HZgoal113();if(g113)return "<div class=\\"small\\">🧭 Próxima meta · next goal: <b>"+esc(g113.n)+"</b><br><span class=\\"muted\\">Sigue la marca naranja en el mapa · follow the orange marker on the map</span></div><button class=\\"btn sm\\" data-goal113=\\"1\\">▶️ Ir a la meta · Go</button>";const nx=escNext();');
const JS=`<script id="fx113">
(function(){
/* 1. one next goal: Siguiente paso, the X button and the coach all follow the map goal while a scene is waiting */
const G=()=>{try{const g=window.HZgoal112&&HZgoal112();if(!g)return null;const b=BUILD.find(x=>x.id===g.b);return b?{k:g.k,b}:null}catch(e){return null}};
const VE=n=>/^(Kiosco|Mercado|Muelle|Restaurante|Parque)/.test(n)?"Ve al "+n:/^(Casa|Plaza|Iglesia)/.test(n)?"Ve a la "+n:"Ve a "+n;
window.HZgoal113=()=>{const g=G();return g&&{k:g.k,b:g.b.id,n:g.b.n,es:VE(g.b.n)}};
const st0=window.HZstep;
window.HZstep=function(){const g=G();if(g)return{k:"e113",es:VE(g.b.n),en:"Go to "+g.b.n};return st0?st0.apply(this,arguments):{k:"?",es:"Siguiente paso",en:"Next step"}};
const nx0=window.HZnext;
window.HZnext=function(){const g=G();if(g){try{if(typeof mode!=="undefined"&&mode!=="world"&&typeof toWorld==="function")toWorld()}catch(e){}
  try{setNav({b:g.b.id},g.b.n)}catch(e){}return}return nx0&&nx0.apply(this,arguments)};

document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("[data-goal113]");if(b){e.preventDefault();HZnext()}});
/* 2. whole-number pixel scale: every art pixel is the same number of screen pixels */
const sz0=sizeCanvas;
sizeCanvas=function(){sz0.apply(this,arguments);try{
  const stg=document.getElementById("stage"),w=stg&&stg.clientWidth,H=parseFloat(cv.style.height)||0;if(!w||!H||!VH)return;
  const t0=H/VH,dp=Math.min(2,window.devicePixelRatio||1),slow=(window.HZres||1)<1,pix=document.body.classList.contains("pixmode");
  let sc=Math.max(2,Math.round(t0/16));if(dp%1)for(const c of [sc,sc-1,sc+1])if(c>=2&&(c*dp)%1===0){sc=c;break}
  if(slow&&sc%2)sc=2*Math.max(1,Math.floor(t0/32));
  const k=(slow||pix)&&sc%2===0?sc/2:sc,r=k/sc*dp,tile=16*sc;
  VW=Math.ceil(w/tile);VH=Math.max(5,Math.floor(H/tile));
  cv.width=Math.round(w*r);cv.height=tile*VH*r;cv.style.width=(cv.width/r)+"px";cv.style.height=(tile*VH)+"px";
  SC=k*dp;dpr=r;cx.imageSmoothingEnabled=false;window.HZpx113={scale:sc,canvasPxPerArtPx:SC,tile}}catch(e){}};
try{if(typeof mode!=="undefined"&&mode==="world"){window.HZszK=null;sizeCanvas()}}catch(e){}
})();
</script>`;
const i=s.lastIndexOf('</body>');if(i<0)throw new Error('no body');s=s.slice(0,i)+JS+'\n'+s.slice(i);
s=s.replace('</head>','<meta name="fx113" content="applied">\n</head>');
fs.writeFileSync(f,s);console.log('fx113 ok');

