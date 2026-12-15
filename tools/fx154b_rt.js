/* fx154b runtime (s154): the old Friends page (talk to a base-game NPC, or ☰ Friends) is a school screen: English "Ask them to quiz you"
   (an English prompt, «Hello», picks «Hola»), "Ch 0 Primeros pasos". Spanish-first role, no chapter number, no English quiz.
   Hearts still come from the daily visit, a tinto and a gift (those buttons are secondary for the pad, so A never spends by accident). */
(function(){
  if(window.HZfr154b)return;window.HZfr154b=1;
  const ROLE={"Your girlfriend":"Tu novia · Your girlfriend","Emily's dad":"El papá de Emily · Emily's dad","Mi llave":"Mi llave · Your buddy"};
  function fix(){try{
    const v=document.getElementById("view");if(!v)return;
    v.querySelectorAll(".lbl").forEach(l=>{const t=l.textContent;if(!/·\s*Ch\s*\d+/.test(t))return;
      const role=t.replace(/\s*·\s*Ch\s*\d+.*$/,"").trim();l.textContent=ROLE[role]||role});
    /* with the quiz gone the first pad focus would land on a purchase: spend and gifts are secondary, A lands on Volver al barrio */
    v.querySelectorAll("#frc,[data-gift]").forEach(b=>b.setAttribute("data-pd130b","1"));
    const q=document.getElementById("frq");
    if(q){const w=q.closest(".win");q.remove();
      if(w&&!w.querySelector(".fr154b")){const p=document.createElement("div");p.className="small muted fr154b";
        p.textContent="Pasa a saludar cada día y la amistad crece. · Stop by every day and the friendship grows.";
        const first=w.firstElementChild;if(first&&first.nextSibling)w.insertBefore(p,first.nextSibling);else w.appendChild(p)}}
  }catch(_){}}
  if(typeof renderFriend==="function"){const rf=renderFriend;
    renderFriend=function(){try{if(typeof frQuiz!=="undefined")frQuiz=null}catch(_){}const r=rf.apply(this,arguments);fix();return r}}
})();
