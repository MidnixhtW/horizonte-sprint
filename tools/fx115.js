/* fx115 (2026-12-09, s115 from the seven-skill review of s114):
   1. stale comodín line on the Hoy box removed (days never reset since s114)
   2. pick108 feeds HZlast115 so the stopping card (fx114) can debrief
   3. Oído costeño: an ID drill on Costeño forms (pa', vamo', lo', dropped d) built on Oído fino, existing clips only
   4. Las Tierras: losing a fight keeps your pesos (no drop, no lost pile)
   5. menu: one gold primary (Continuar), Hoy list shows the next item only, secondary tiles live under Más
   6. the 58 px top padding only when the top HUD is visible; the goal pill moves below the first-run hint
   7. one radius scale: --radius-* alias the --r-* scale at the values that render today */
const fs=require('fs');const f='cur/emp.html';let s=fs.readFileSync(f,'utf8');
if(s.includes('name="fx115"'))throw new Error('fx115 already applied');
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error('count '+n+' for '+a.slice(0,60));s=s.replace(a,b)};
/* 1 */
rep('"Miss a day and the comodín (one per week) keeps your streak alive."','"¿Faltaste un día? No pasa nada: tus días de plan siempre se guardan. · Missed a day? Your plan days are always kept."');
/* 2 */
rep('r.pick=k;r.ack=null;','r.pick=k;r.ack=null;try{window.HZlast115&&HZlast115(r.key,r.i,b,c)}catch(_){}');
/* 3 */
rep('{a:"qué",b:"que",lv:3,','{a:"pa\'",b:"para",lv:1,c:1,tip:"En la costa, para casi siempre suena pa\'. Same word, just shorter."},{a:"vamo\'",b:"vamos",lv:1,c:1,tip:"Costeños often drop the final s: vamos sounds like vamo\'. Listen for the missing hiss."},{a:"lo\'",b:"los",lv:1,c:1,tip:"los can sound like lo\' on the coast. The s becomes a breath or disappears."},{a:"pelaos",b:"pelados",lv:1,c:1,tip:"The d between vowels often drops on the coast: pelados becomes pelaos."},{a:"cansao",b:"cansado",lv:1,c:1,tip:"Same rule: cansado sounds like cansao."},{a:"qué",b:"que",lv:3,');
rep('pool=earLines56().filter(x=>x.p.lv<=Math.max(1,lv))','pool=earLines56().filter(x=>!x.p.c&&x.p.lv<=Math.max(1,lv))');
rep('function ear56(){',`window.HZoidoC=function(){const pool=earLines56().filter(x=>x.p.c);if(pool.length<4){toast("Oído costeño needs a few more recordings.");return}
  const byP={};shuffle(pool).forEach(x=>{const k=x.p.a+"/"+x.p.b;(byP[k]=byP[k]||[]).push(x)});const keys=shuffle(Object.keys(byP)),R=[];let i=0;
  while(R.length<8&&i<60){const L=byP[keys[i%keys.length]];const x=L&&L.shift();i++;if(!x)continue;const hl=x.es.replace(new RegExp("(^|[^A-Za-zÁÉÍÓÚáéíóúñÑ])("+x.hear+")(?![A-Za-zÁÉÍÓÚáéíóúñÑ])","i"),"$1<b style=\\"color:var(--gold)\\">$2</b>");
    R.push({play:x.es,pre:"🌴 Oído costeño · different voices, one coastal sound. Listen as many times as you like.",q:"<span class=\\"hz-nogl\\">¿Oíste «"+esc(x.p.a)+"» o «"+esc(x.p.b)+"»?</span>",opts:shuffle([{t:x.p.a,ok:x.hear===x.p.a},{t:x.p.b,ok:x.hear===x.p.b}]),why:"<span class=\\"hz-nogl\\">«"+hl+"»</span><br>"+esc(x.p.tip),on:ok=>{const k="c:"+x.p.a+"/"+x.p.b,e=I56.ear[k]=I56.ear[k]||{n:0,ok:0};e.n++;if(ok)e.ok++}})}
  I56.earC=today();save();drill47({title:"🌴 Oído costeño",rounds:R,xp:10,noOps:true,againLabel:"▶️ Siguiente paso",again:()=>HZnext()})};
function ear56(){`);
/* 4 */
rep('const lost=Z.stain?Z.stain.p:0;Z.stain=Z.pesos>0?{r:r.id,n:f.ni<0?1:f.ni,p:Z.pesos}:null;Z.pesos=0;','const lost=0;');
rep("Go back to that spot to pick them up. Die again first and they're gone.","Go back to that spot to pick them up. Nothing else is lost.");
rep('${say(["Despiertas en el último Sitio de Gracia.","You wake at the last Site of Grace."])}','${say(["Despiertas en el último Sitio de Gracia. Tus pesos siguen contigo.","You wake at the last Site of Grace. Your pesos are still with you."])}');
/* 5-7 */
const JS=`<script id="fx115">
(function(){
/* 5. menu */
const SEC=["sprintBtn","sitBtn","lockerBtn"];let all115=false;
function menu115(){const v=document.getElementById("view"),c=document.getElementById("cont72");if(!v||!c)return;
  v.querySelectorAll(".btn.gold:not(#cont72):not(.sm)").forEach(b=>{b.classList.remove("gold");b.classList.add("m115")});
  const more=document.getElementById("more48"),open=!!(more&&/^➖/.test(more.textContent));
  const sec=SEC.map(id=>document.getElementById(id)).concat([...v.querySelectorAll("button")].filter(b=>/^Barrios por nivel/.test(b.textContent.trim())));
  sec.forEach(b=>{if(b)b.style.display=open?"":"none"});
  if(more&&!open&&!/reto/.test(more.textContent))more.textContent=more.textContent.replace("Más · More: ","Más · More: reto de 30 días, barrios, situaciones, locker, ");
  const box=document.getElementById("hoyBox");if(box&&!box.dataset.m115){box.dataset.m115=1;
    const rows=[...box.children].filter(r=>r.classList.contains("row")&&r.querySelector("button"));
    const ear=rows.find(r=>/Oído fino/.test(r.textContent));
    if(ear&&!box.querySelector("#hoyC115")){const r=document.createElement("div");r.className="row";r.style.cssText="gap:8px;align-items:center";
      r.innerHTML='<span class="chip" style="min-width:26px;text-align:center">🌴</span><span style="flex:1">Oído costeño · pa\\', vamo\\', lo\\' (2 min)</span><button class="btn sm gold" id="hoyC115">Oír<span class="hz-gl" data-l96="1">Hear</span></button>';
      ear.after(r);rows.splice(rows.indexOf(ear)+1,0,r);r.querySelector("button").onclick=()=>{try{HZoidoC()}catch(e){}}}
    const done=r=>{const ch=r.querySelector(".chip");return !!(ch&&ch.textContent.trim()==="✓")};
    const first=rows.find(r=>!done(r));
    rows.forEach(r=>{if(r!==first)r.classList.toggle("h115",!all115)});
    const t=document.createElement("button");t.className="btn sm";t.id="all115";
    const lbl=()=>t.innerHTML=all115?'Ver menos<span class="hz-gl" data-l96="1">Show less</span>':'Ver todo el plan ('+rows.length+')<span class="hz-gl" data-l96="1">See the whole plan</span>';lbl();
    t.onclick=()=>{all115=!all115;rows.forEach(r=>{if(r!==first)r.classList.toggle("h115",!all115)});lbl()};
    (first||rows[rows.length-1]||box.firstElementChild).after(t)}}
/* 6. top padding and the goal pill */
function top115(){const t=document.getElementById("hzTop"),on=!!(t&&t.offsetHeight>0);document.body.classList.toggle("top115",on);
  /* sticky title rows keep a 46 px gap for the HUD; close it when the HUD is hidden */
  const v=document.getElementById("view");if(v)v.querySelectorAll(":scope > .row, :scope > * > .row, :scope > * > * > .row").forEach(r=>{if(r.dataset.st115==null){const c=getComputedStyle(r);if(c.position!=="sticky")return;r.dataset.st115=c.top}
    r.style.setProperty("top",on?r.dataset.st115:"0px","important")});
  const o=document.getElementById("obj72"),n=document.getElementById("navloc");if(o&&n){n.style.transform="";const a=o.getBoundingClientRect(),b=n.getBoundingClientRect();
    if(o.offsetHeight&&n.offsetHeight&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)n.style.transform="translateY("+Math.ceil(a.bottom-b.top+8)+"px)"}}
let q=0;const run=()=>{q=0;try{menu115()}catch(e){}try{top115()}catch(e){}};
const mo=new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run)});
const v=document.getElementById("view");if(v)mo.observe(v,{childList:true,subtree:true});
setInterval(run,700);run();
document.head.insertAdjacentHTML("beforeend",'<style id="fx115css">'+
  'html body.hz-screen:not(.top115) #view.vin,html body.hz-screen:not(.top115) #view{padding-top:12px!important}'+
  '#hoyBox .h115{display:none!important}#all115{align-self:flex-start}'+
  /* 7. one radius scale: --radius-* point into --r-* at today's rendered values (sm 2, md 4, lg 4) */
  ':root,html body,html body.hd,html body.pixmode{--r-xs:2px;--radius-sm:var(--r-xs)!important;--radius-md:var(--r-sm)!important;--radius-lg:var(--r-sm)!important}'+
  '</style>');
window.HZ115ok=true;
})();
</script>`;
const i=s.lastIndexOf('</body>');if(i<0)throw new Error('no body');s=s.slice(0,i)+JS+'\n'+s.slice(i);
s=s.replace('</head>','<meta name="fx115" content="applied">\n</head>');
fs.writeFileSync(f,s);console.log('fx115 ok');
