/* fx161a runtime (s147, Dre agent A: Friends page, Conversación s1-s7, stop card, exam quit). One shared scope: every name ends in 161a.
   1. Friends page data: a Spanish-first line per neighbour (HZfrl161a), Spanish-first roles, civilian favourite gifts, favor texts,
      reward texts (HZmi161a), and the gift / reward labels after fx160a's two-column layout.
   2. (Conversación s1-s7 intros and endings are source anchors in fx161a.js.)
   3. Stop card («Buen lugar para parar», #stop114): its own pad ring. On the map the pad layer drops DOM focus, so the card had no focus
      in pad mode. Ring starts on «Seguir jugando»; D-pad moves; A picks (not in the first 300 ms); B = keep playing.
      While the card is up, A never talks to whoever stands in front of you (interact is wrapped).
   4. Exam: HZexq161a(leave, stay) draws «¿Salir del examen?» and returns true. */
(function(){
  if(window.HZ161aok)return;window.HZ161aok=1;
  const esc161a=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]));
  /* ---------- 1. Friends page ---------- */
  const LINES161a={
    boone:["¡Hola, mi amor! Ven, que mi mamá ya está preguntando por ti.","Hi, love! Come on, my mom is already asking about you."],
    rivera:["¡Ajá, mi llave! Esta noche hay picó en el barrio. ¿Vamos?","Hey, buddy! There's a picó party in the barrio tonight. Coming?"],
    okafor:["Buenas, mijo. Siéntate, que el tinto está recién hecho.","Hi, son. Sit down, the coffee is fresh."],
    marsh:["¡A la orden, mijo! La cafetería está llena hoy. ¿Me echas una mano?","At your service, son! The café is packed today. Can you give me a hand?"],
    hayes:["Las palabras te vuelven justo antes de que se te olviden. Así se quedan.","Words come back right before you'd forget them. That's how they stay."],
    ruiz:["Que Dios te bendiga, hijo. En la mesa, primero el respeto y después la confianza.","God bless you, son. At the table, respect first, then closeness."],
    tate:["Despacio se llega lejos. Una frase bien dicha vale más que diez a medias.","Slow and steady. One phrase said well beats ten half-said."],
    bell:["Venga, mijo, siéntese aquí conmigo un ratico.","Come, son, sit here with me for a little while."],
    vega:["Yo aprendo inglés y tú español. A ver quién habla mejor en diciembre.","I'm learning English and you're learning Spanish. Let's see who talks better by December."],
    vet:["Aquí en la costa decimos «ajá» pa' todo. Siéntate, que armamos un dominó.","Here on the coast we say «ajá» for everything. Sit down, let's set up a game of dominoes."],
    kennel:["Los animalitos de la tienda están buscando casa. ¿Ya conociste a Xolo?","The little pets at the shop are looking for a home. Have you met Xolo yet?"],
    cook:["Yo soy de Cali. Si me entiendes a mí, le entiendes a cualquiera.","I'm from Cali. If you can follow me, you can follow anyone."],
    lee:["¡Ay, mijo, usted está flaquito! ¿Ya comió?","Oh, dear, you look thin! Have you eaten?"],
    torres:["¿Tú juegas FIFA? ¡Qué nota! Ahorita echamos un partido.","You play FIFA? Awesome! Let's play a match in a bit."],
    brooks:["Hoy hay mucho trabajo, pero un tinto no se le niega a nadie.","Lots of work today, but nobody says no to a tinto."],
    shah:["Yo desde esta ventana lo veo todo, mijo. ¿Ya conociste a la familia de Emily?","I see everything from this window, dear. Have you met Emily's family yet?"],
    rollins:["Treinta años de taxista en Cartagena. ¿Pa' dónde vamos?","Thirty years driving a taxi in Cartagena. Where are we headed?"],
    walsh:["Tu acento está mejor de lo que crees. Sigue hablando.","Your accent is better than you think. Keep talking."],
    mensah:["La salsa es como el español: si piensas cada paso, te enredas. Uno, dos, tres…","Salsa is like Spanish: think about every step and you trip. One, two, three…"],
    cole:["Que Dios te bendiga. El domingo te espero en la Liturgia.","God bless you. See you at the Liturgy on Sunday."],
    zhao:["En la emisora del barrio hoy suena pura champeta. ¡Súbele!","The barrio radio is playing nothing but champeta today. Turn it up!"],
    ortiz:["Veinte años haciendo posta negra. Ven, pruébala.","Twenty years making posta negra. Come, try it."],
    grant:["«Me duele la cabeza»: apréndetela antes de que la necesites.","«My head hurts»: learn it before you need it."],
    hale:["Pregúntame por Bolívar cuando quieras; tengo historias pa' rato.","Ask me about Bolívar anytime; I've got stories for days."],
    kowalski:["Lo que fallas te vuelve a salir en un ratico. Si lo aciertas ahí y otra vez mañana, ya es tuyo.","What you miss comes back soon. Get it then and again tomorrow, and it's yours."],
    adeyemi:["Yo manejo las cámaras en la noche de preguntas. Xolo es el presentador.","I run the cameras at Quiz Night. Xolo hosts."],
    romero:["Te muestro lo que ya sabes y lo que te falta. Sin regaños.","I'll show you what you know and what's missing. No scolding."],
    kim:["Pasa antes de dormir y repasa lo de hoy. El sueño lo guarda.","Stop by before bed and go over today's words. Sleep keeps them."]};
  window.HZfrl161a=function(n){try{const L=n&&LINES161a[n.id];if(!L)return "";
    return `<div class="small fr161q" lang="es">“${esc161a(L[0])}”<span class="en154">${esc161a(L[1])}</span></div>`}catch(_){return ""}};
  const ROLE161a={lee:"La tía de Emily · Emily's aunt",torres:"El hermano menor de Emily · Emily's younger brother",brooks:"Oficial de la base · Officer at the base",
    shah:"Vecina · Neighbor",rollins:"Taxista · Taxi driver",walsh:"Piloto · Pilot",mensah:"Profe de salsa · Salsa teacher",cole:"Diácono · Deacon",
    zhao:"Locutora de radio · Radio host",ortiz:"Cocinero · Chef",grant:"Enfermera · Nurse",hale:"Historiador · Historian",marsh:"La Cafetería · The café",
    hayes:"Doctora · Doctor",ruiz:"Sacerdote · Priest",tate:"Profe de español · Spanish teacher",bell:"La abuela de Emily · Emily's grandmother",
    vega:"El primo de Emily · Emily's cousin",vet:"El tío de Emily · Emily's uncle",kennel:"Tienda de mascotas · Pet shop",cook:"Tu sargento · Your sergeant",
    kowalski:"Entrenadora · Coach",adeyemi:"Noche de preguntas · Quiz Night",romero:"Centro de evaluación · Assessment Center",kim:"La capilla · Chapel"};
  const FAV161a={walsh:"coffee",vega:"coffee",cole:"mre",ruiz:"mre",kennel:"mre",kim:"coffee"};
  const FAVT161a={coffee:["Tráeme 2 tintos, que el día está largo.","Bring me 2 tintos. Long day."],
    catch:["Atrapa un gremlin en el potrero hoy. ¡Lo quiero ver!","Catch a gremlin in the potrero today. I want to see it."],
    heal:["Repasa 3 ecos en El Café hoy. Cuídate.","Clear 3 echoes at El Café today. Take care of yourself."],
    ride:["Ven montado en algo, que quiero ver tu nave nueva.","Roll up on a ride. I want to see the new wheels."],
    mre:["Tráeme una arepa, que no almorcé.","Bring me an arepa. I skipped lunch."]};
  const MI161a={"$40":"$40","3 Pistas":"3 Pistas","Their exclusive look":"Su ropa especial · their exclusive look",
    "A Master net and 2 care packages":"2 arepas y 2 regalos · 2 arepas and 2 gifts","Best friend: +2% XP and pesos forever":"Mejores amigos: +2 % de XP y pesos para siempre · best friends: +2% XP and pesos forever"};
  window.HZmi161a=function(lv,txt){return MI161a[txt]||txt};
  const USTED161a=["bell","lee"],UST161a={coffee:"¿Me trae 2 tintos? Que el día está largo.",mre:"¿Me trae una arepa? Que no almorcé.",ride:"Venga montado en algo, que quiero ver su nave nueva."};
  let data161a=0;
  function fixData161a(){if(data161a)return;try{
    if(typeof FRIENDS==="undefined"||typeof FAVT==="undefined")return;
    Object.keys(ROLE161a).forEach(id=>{const F=FRIENDS[id];if(F&&!/·/.test(F.role||""))F.role=ROLE161a[id]});
    Object.keys(FAV161a).forEach(id=>{const F=FRIENDS[id];if(F&&["wingman","pass","net","mnet"].includes(F.fav))F.fav=FAV161a[id]});
    FAVT.forEach(x=>{const T=FAVT161a[x.k];if(T&&!x.en161a){x.t=n=>(n&&USTED161a.includes(n.id)&&UST161a[x.k])||T[0];x.en161a=()=>T[1]}
      else if(x.k==="quiz"&&!x.en161a){const t0=x.t;x.t=(n,F)=>{try{return "Contesta bien 8 preguntas de «"+CHN[F.ch]+"» hoy. Demuéstrame que conoces mi mundo."}catch(_){return "Contesta bien 8 preguntas de mi tema hoy."}};x.en161a=(n,F)=>{try{return t0(n,F)}catch(_){return ""}}}});
    data161a=1}catch(_){}}
  fixData161a();setTimeout(fixData161a,1200);
  function fr161a(){try{const v=document.getElementById("view");if(!v)return;
    v.querySelectorAll(".fr160aR > .win > .lbl, :scope > .stack > .win > .lbl").forEach(l=>{if(l.dataset.z161a)return;const t=l.textContent;
      if(/Give a gift/.test(t)){l.dataset.z161a=1;
        if(/given today/.test(t))l.innerHTML='Dar un regalo · ya le diste uno hoy<span class="en154">Give a gift: given today</span>';
        else{const m=t.match(/favorite:\s*([^,]+),/);l.innerHTML='Dar un regalo · uno al día; le encanta: '+esc161a(m?m[1].trim():"")+' (+3 corazones)<span class="en154">Give a gift: once a day; their favourite gives +3 hearts</span>'}}
      else if(/Friendship rewards/.test(t)){l.dataset.z161a=1;l.innerHTML='Premios de amistad<span class="en154">Friendship rewards</span>'}});
  }catch(_){}}
  window.HZfr161a=fr161a;
  function wrapFr161a(){try{if(typeof renderFriend!=="function"||renderFriend.__z161a)return;const rf=renderFriend;
    renderFriend=function(){fixData161a();const r=rf.apply(this,arguments);fr161a();return r};renderFriend.__z161a=1}catch(_){}}
  wrapFr161a();
  /* ---------- 3. stop card pad ring ---------- */
  const C161a={el:null,i:0,t0:0,prev:[]};
  function cardBtns161a(c){return [...c.querySelectorAll("button")].filter(b=>!b.disabled&&b.getClientRects().length)}
  function ring161a(c,i){const L=cardBtns161a(c);if(!L.length)return;C161a.i=Math.max(0,Math.min(L.length-1,i));
    L.forEach((b,k)=>b.classList.toggle("f161a",k===C161a.i))}
  function padOn161a(){try{return document.body.dataset.input==="pad"}catch(_){return false}}
  function loop161a(){try{const c=document.getElementById("stop114");
    if(!c){C161a.el=null}
    else{
      if(C161a.el!==c||!c.querySelector("button.f161a")){if(C161a.el!==c){C161a.el=c;C161a.t0=performance.now();C161a.pa=C161a.pb=0}
        const L=cardBtns161a(c);let i=L.findIndex(b=>b.dataset.k==="go");if(i<0)i=L.findIndex(b=>b.dataset.k!=="hear"&&b.dataset.k!=="stop");if(i<0)i=0;ring161a(c,i);
        L.forEach(b=>{if(b.dataset.k==="stop"||b.dataset.k==="hear")b.setAttribute("data-pd130b","1")})}
      const g=(navigator.getGamepads?[...navigator.getGamepads()]:[]).find(p=>p&&p.connected);
      if(g){const pr=i=>!!(g.buttons[i]&&g.buttons[i].pressed),ax=g.axes||[];
        const now={a:pr(0),b:pr(1),u:pr(12)||ax[1]<-.6,d:pr(13)||ax[1]>.6,l:pr(14)||ax[0]<-.6,r:pr(15)||ax[0]>.6};
        const was=C161a.prev,edge=k=>now[k]&&!was[k];C161a.prev=now;
        if(edge("u")||edge("l"))ring161a(c,C161a.i-1);
        if(edge("d")||edge("r"))ring161a(c,C161a.i+1);
        /* act on release: the map layers have already seen (and ignored) the press, so nothing clicks the «Cerrar» that «Guardar y parar» draws */
        if(performance.now()-C161a.t0>300){if(edge("a"))C161a.pa=1;if(edge("b"))C161a.pb=1}
        const up=k=>was[k]&&!now[k];
        if(C161a.pa&&up("a")){C161a.pa=0;const b=cardBtns161a(c)[C161a.i];if(b){b.click();try{const a=document.activeElement;if(a&&c.contains(a))a.blur()}catch(_){}}}
        else if(C161a.pb&&up("b")){C161a.pb=0;const b=c.querySelector('button[data-k="go"]');if(b)b.click()}
      }else C161a.prev={};
    }}catch(_){}
    requestAnimationFrame(loop161a)}
  requestAnimationFrame(loop161a);
  try{if(typeof interact==="function"&&!interact.__z161a){const in0=interact;interact=function(){if(document.getElementById("stop114"))return;return in0.apply(this,arguments)};interact.__z161a=1}}catch(_){}
  window.HZcard161a=()=>{const c=document.getElementById("stop114");if(!c)return null;const b=c.querySelector("button.f161a");return b?(b.dataset.k||b.textContent.trim()):null};
  /* ---------- 4b. exam listening keeps «▶️ Escuchar» first (fx160a) ----------
     The shared focus fixer (fixFocus: a new screen signature puts the ring on the biggest gold button) runs ~50 ms after fx160a's
     250 ms focus and moved it to «Preguntas», so mashing A skipped the audio again. Put it back twice, unless the player moved
     the ring with the D-pad / arrows in the meantime. */
  let nav161a=0;
  addEventListener("keydown",e=>{if(/^Arrow|^Tab$/.test(e.key||""))nav161a=performance.now()},true);
  (function dp161a(){try{const g=(navigator.getGamepads?[...navigator.getGamepads()]:[]).find(p=>p&&p.connected);
    if(g&&[12,13,14,15].some(i=>g.buttons[i]&&g.buttons[i].pressed))nav161a=performance.now()}catch(_){}requestAnimationFrame(dp161a)})();
  function exPlay161a(){try{const t0=performance.now();
    const f=()=>{try{const p=document.getElementById("exPlay"),a=document.activeElement;
      if(p&&p.getClientRects().length&&a!==p&&nav161a<t0&&(!a||a===document.body||a.id==="exNext"||a.id==="view"))p.focus()}catch(_){}};
    setTimeout(f,450);setTimeout(f,900);setTimeout(f,1500)}catch(_){}}
  function wrapEx161a(){try{const o=window.HZexf160a;if(typeof o!=="function"||o.__z161a)return;
    const w=function(){const r=o.apply(this,arguments);exPlay161a();return r};w.__z161a=1;window.HZexf160a=w}catch(_){}}
  wrapEx161a();setTimeout(wrapEx161a,1500);
  /* ---------- 4. exam: B mid-exam asks first ---------- */
  window.HZexq161a=function(leave,stay){try{const v=document.getElementById("view");if(!v)return false;
    v.innerHTML=`<div class="stack exq161a"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">🎓 Examen</h1></div>
      <div class="win stack"><b>¿Salir del examen?</b><div>Si sales ahora, este intento no cuenta. Lo puedes repetir cuando quieras.</div><div class="en154">Leave the exam? If you leave now, this try doesn't count. You can retake it anytime.</div></div>
      <button class="btn gold wide" id="exStay161a" data-back>Seguir con el examen<span class="en154">Keep going</span></button>
      <button class="btn wide" id="exLeave161a">Sí, salir del examen<span class="en154">Yes, leave the exam</span></button></div>`;
    const s=document.getElementById("exStay161a"),l=document.getElementById("exLeave161a");
    s.onclick=()=>{try{stay()}catch(_){}};l.onclick=()=>{try{leave()}catch(_){}};
    const f=()=>{try{const a=document.activeElement;if(s.isConnected&&(!a||a===document.body||!v.contains(a)||a===l&&!l.dataset.mv161a))s.focus()}catch(_){}};
    l.addEventListener("focus",()=>{if(performance.now()-t0>900)l.dataset.mv161a=1});const t0=performance.now();
    setTimeout(f,60);setTimeout(f,300);setTimeout(f,800);return true}catch(_){return false}};
})();
