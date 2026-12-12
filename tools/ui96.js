/* ui96: one interface language rule and a staged HUD for new players.
   1 Labels: every chrome button reads Spanish first with a small English gloss (the hz-gl span, so the English setting still fades it).
     English-only labels become Spanish; Spanish-only labels get their gloss. Answers, quiz options and dialogue are never touched.
   2 Onboarding: the HUD starts with only the goal and how to play. Level and XP appear after the first story,
     hearts, streak, pesos and Mandados after the second, the ring, counters and Las Tierras after the third.
     Each reveal gets one toast saying what it is. Saves already past the start skip straight to the full HUD. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('ui96-applied')) throw new Error('ui96 already applied');

// English label -> [Spanish, English gloss]
const EN = {
  'Back': 'Volver', 'Back to the barrio': 'Volver al barrio', 'Back to the Library': 'Volver a la biblioteca',
  'Next': 'Siguiente', 'Next move': 'Siguiente paso', 'Go again': 'Otra vez', 'Go': 'Ir', 'Quit': 'Salir', 'Leave': 'Salir',
  'Continue': 'Seguir', 'Back to mandados': 'Volver a los mandados', 'Warp': 'Viajar', 'Warp now': 'Viajar ya', 'Menu': 'Menú',
  'Open': 'Abrir', 'Play': 'Jugar', 'Close': 'Cerrar', 'Done': 'Listo', 'Cancel': 'Cancelar', 'Skip': 'Saltar', 'Start': 'Empezar',
  'Again': 'Otra vez', 'Play again': 'Jugar otra vez', 'Read again': 'Leer otra vez', 'Start Over': 'Empezar de nuevo',
  'Go to El Café': 'Ir a El Café', 'Go to El Café (free full heal)': 'Ir a El Café', 'Back to El Café': 'Volver a El Café',
  'Back to the family': 'Volver con la familia', 'Go to the family': 'Ir con la familia', 'Back to the range': 'Volver al campo',
  'Back to the Spire': 'Volver a la torre', 'Back to Lecturas': 'Volver a Lecturas', 'Back to Bodega 13': 'Volver a la Bodega 13',
  'Start the clock': 'Arrancar el reloj', 'Start the 60-second clock': 'Arrancar el reloj de 60 segundos',
  'Start shift': 'Empezar el turno', 'Start your shift': 'Empezar el turno', 'Begin the climb': 'Empezar a subir',
  'Continue the climb': 'Seguir subiendo', 'Climb again': 'Subir otra vez', 'Start El Examen': 'Empezar El Examen',
  'Leave the tent': 'Salir de la carpa', 'Let it go': 'Dejarlo así', 'Show the question': 'Ver la pregunta',
  'Reveal the key points': 'Ver los puntos clave', 'Open the reading map': 'Abrir el mapa de lectura',
  'Take the challenge': 'Aceptar el reto', 'Clear the fog': 'Despejar la niebla', 'Run it again for more stars': 'Otra vez por más estrellas',
  'Play 5 scenarios': 'Jugar 5 situaciones', 'Start 5 sequences': 'Empezar 5 secuencias', 'Start a redemption run': 'Intentar de nuevo',
  'Show your papers': 'Mostrar tus papeles', 'Face the Mirror': 'Mirar al espejo', 'Open the Knowledge Map': 'Abrir el mapa de lo que sabes',
  'Copy save code': 'Copiar código de partida', 'Download save file': 'Descargar partida', 'Load save file': 'Cargar partida',
  'Download HTML with my save': 'Descargar el juego con mi partida', '30-Day Sprint': 'Reto de 30 días', 'Save hook': 'Guardar gancho', 'Later': 'Más tarde', 'Finish': 'Terminar'
};
for (const k in EN) EN[k] = [EN[k], k];
// Spanish-only label -> English gloss
const ES = {
  'Escuchar': 'Listen', 'Repasar': 'Review', 'Oír': 'Hear', 'Ir': 'Go', 'Ver': 'See', 'Charla': 'Chat', 'Cultura': 'Culture',
  'Progreso': 'Progress', 'Tu ruta': 'Your route', 'Barrios por nivel': 'Barrios by level', 'Siguiente paso': 'Next step',
  'Mandados': 'Errands', 'Tierras': 'The Lands', 'Las Tierras de la Costa': 'Lands of the Coast', 'Palabras nuevas': 'New words',
  'Escuchar el cuento': 'Listen to the story', 'La escalera': 'The ladder', 'Operaciones': 'Operations', 'Tu equipo': 'Your gear',
  'Patrones': 'Patterns', 'Oído costeño': 'Coastal ear', 'Preguntas': 'Questions', 'Texto: sí': 'Text: on', 'Texto: no': 'Text: off',
  'Pausa / Play': 'Pause / Play', 'Siguiente': 'Next', 'Volver': 'Back', 'Salir': 'Leave', 'Seguir': 'Continue', 'Listo': 'Done', 'Terminar': 'Finish', 'Ahora tú': 'Your turn', 'Saltar': 'Skip', 'Ya lo sé': 'I know this', '✓ Ya lo sé': 'I know this', 'Más tarde': 'Later'
};

const CORE = `
<script>/* ui96 labels + staged HUD */
(function(){
const EN=${JSON.stringify(EN)},ES=${JSON.stringify(ES)};
const SKIP='.opts,.opt,.q,#dlg,.gl48,[data-o47],[data-pk],[data-tile]';
const clean=t=>t.replace(/\\s+/g,' ').trim();
function relabel(b){
  if(b.closest(SKIP)||b.querySelector(':scope>.hz-gl'))return;
  const tn=[...b.childNodes].filter(n=>n.nodeType===3&&n.nodeValue.trim());
  if(tn.length!==1)return;
  const n=tn[0],raw=n.nodeValue,core=clean(raw);
  let es=null,en=null;
  if(EN[core]){[es,en]=EN[core];n.nodeValue=raw.replace(core,es)}
  else if(ES[core]){en=ES[core]}
  else return;
  const g=document.createElement('span');g.className='hz-gl';g.textContent=en;g.dataset.src=n.nodeValue;g.dataset.l96='1';
  b.appendChild(g);
}
function scanL(){document.querySelectorAll('button').forEach(relabel)}
/* staged HUD */
function stage(){
  const n=Object.keys((st.ci&&st.ci.done)||{}).length,a=((st.br90&&st.br90.log)||[]).length;
  return n>=3&&a>=15?3:(n>=2||a>=12)?2:n>=1?1:0;
}
const TOAST={
 1:'🧭 Nuevo arriba: tu rango, que sube con XP, y tu nivel ILR, que mide cuánto español entiendes. · New up top: your rank, which grows with XP, and your ILR level, which tracks how much Spanish you understand.',
 2:'❤️ Nuevo: corazones para las peleas, tu racha de días y tus pesos. Mandados son encargos de la familia. · New: hearts for battles, your day streak and pesos. Mandados are errands for the family.',
 3:'🎯 Nuevo: el anillo del día (repasos que fijan palabras), tus contadores y Las Tierras de la Costa. · New: the daily ring (reviews that lock words in), your counters and the Lands of the Coast.'
};
function hud(){
  if(typeof st!=='object'||!st)return;
  const first=!st.ob96;
  if(first){const old=(st.xp||0)>300||((st.br90&&st.br90.log)||[]).length>=15||Object.keys((st.ci&&st.ci.done)||{}).length>=3;st.ob96={s:old?3:0}}
  const c=stage();
  if(c>st.ob96.s){st.ob96.q=st.ob96.q||[];for(let k=st.ob96.s+1;k<=c;k++)st.ob96.q.push(k);st.ob96.s=c}
  if(st.ob96.q&&st.ob96.q.length){const m=window.HZmode97?HZmode97():'world';if(m==='world'&&!document.getElementById('cheer55')&&!document.querySelector('.toast')){const k=st.ob96.q.shift();try{toast(TOAST[k])}catch(e){}}}
  const s=st.ob96.s,B=document.body.classList;
  for(let k=0;k<3;k++)B.toggle('ob96-'+k,s===k);
  B.toggle('ob96-new',s<3);
  const o=document.getElementById('obj72');
  if(o&&s===0&&!o.querySelector('.h96')){const h=document.createElement('span');h.className='h96';h.textContent='Toca aquí o presiona X para empezar · Tap here or press X to start';o.querySelector('.t72')?.appendChild(h)}
  if(o&&s>0)o.querySelector('.h96')?.remove();
}
const css=document.createElement('style');
css.textContent=\`
body:not(.hz-noen):not(.hz-hideen) #world .hud #hudNext.btn>.hz-gl,body.hz-noen.hz-showen #world .hud #hudNext.btn>.hz-gl,body:not(.hz-noen):not(.hz-hideen) #world .hud #hudOrd.btn>.hz-gl,body.hz-noen.hz-showen #world .hud #hudOrd.btn>.hz-gl,body:not(.hz-noen):not(.hz-hideen) #world .hud #tzBtn.btn>.hz-gl,body.hz-noen.hz-showen #world .hud #tzBtn.btn>.hz-gl,body:not(.hz-noen):not(.hz-hideen) #world .hud #menuBtn.btn>.hz-gl,body.hz-noen.hz-showen #world .hud #menuBtn.btn>.hz-gl,body:not(.hz-noen):not(.hz-hideen) #world .hud #tpBtn.btn>.hz-gl,body.hz-noen.hz-showen #world .hud #tpBtn.btn>.hz-gl{display:block!important;font-size:10px!important;line-height:1.1;opacity:.8;margin-top:1px}
body.ob96-0 #world .hud .hudl,body.ob96-0 #hRing,body.ob96-0 #hzWH,body.ob96-0 #hIn50,body.ob96-0 #hCash,body.ob96-0 #hudOrd,body.ob96-0 #tzBtn,body.ob96-0 #tpBtn,body.ob96-0 #hzTop{display:none!important}
body.ob96-1 #hRank,body.ob96-1 #world .hud .bar.hp,body.ob96-1 #hRing,body.ob96-1 #hzWH,body.ob96-1 #hIn50,body.ob96-1 #hCash,body.ob96-1 #hudOrd,body.ob96-1 #tzBtn,body.ob96-1 #tpBtn,
body.ob96-1 #hzTop>.tchip:first-child,body.ob96-1 #hzTop .tbar.hp,body.ob96-1 #hzTop #hzTopHp,body.ob96-1 #hzTop #hzTopHot,body.ob96-1 #hzTop #hzTopCash{display:none!important}
body.ob96-2 #hRing,body.ob96-2 #hIn50,body.ob96-2 #tzBtn{display:none!important}
body.ob96-0 #obj72{transform:scale(1.25);transform-origin:top center;box-shadow:0 0 0 2px #f4c542,0 0 18px rgba(244,197,66,.55)}
#obj72 .h96{display:block;font-size:11px;font-weight:600;color:#f4c542;margin-top:2px;white-space:nowrap}
\`;
document.head.appendChild(css);
let q=false;
const mo=new MutationObserver(()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;scanL();hud()})});
function go(){scanL();hud();mo.observe(document.body,{childList:true,subtree:true});setInterval(hud,2000)}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',go);else go();
window.HZob96=()=>({stage:st.ob96&&st.ob96.s,calc:stage()});
})();
</script>`;

const i = s.lastIndexOf('</body>');
if (i < 0) throw new Error('ui96: no </body>');
s = s.slice(0, i) + CORE + s.slice(i);
const h = s.indexOf('</head>');
s = s.slice(0, h) + '<meta name="ui96-applied" content="1">' + s.slice(h);
fs.writeFileSync(F, s);
console.log('ui96 ok, labels', Object.keys(EN).length, '+', Object.keys(ES).length);
