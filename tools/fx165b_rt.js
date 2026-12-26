/* fx165b runtime (s165 integration, «Spanish-first, text and learning data»).
   fx159c turns English lines in #view into Spanish from its dictionary (HZfx159c.M), keyed by the base English text. fx164d's text pass
   renames places in every text node (La Escuelita → La Caseta, the potrero → the tall grass). When fx164d gets to a node first, the
   English no longer matches fx159c's key and stays English (the ☰ quest log: «Beat El Eco at La Caseta.»). This pass maps the renamed
   English back to fx159c's Spanish (renamed the same way), with the English as the usual en154 sub-line. Runs after both, on #view only. */
(function(){"use strict";
var D=document,A165b=null,T165b=0;
var SKIP165b=".opt,.opts,.q,#dlg,.hz-gl,.en154,.hz-nogl,script,style,textarea,input,.hz157bar,#qtxt,.slab";
var NOSUB165b=".pf,.chip,.lbl,.s132shpr,.ptag,.pown,.hz-gstat,.sh,.seg,[role=tab],h1,h2";
/* the potrero quest: the rename doubles «the tall grass» in English, and the Spanish keeps «del potrero» */
function tidyEs165b(s){return s.replace(/en el monte del potrero/g,"en el monte").replace(/\bdel potrero\b/g,"del monte")}
function tidyEn165b(s){return s.replace(/in the tall grass of the tall grass/g,"in the tall grass")}
function build165b(){var M=window.HZfx159c&&window.HZfx159c.M,Z=window.HZ164d;if(!M||!Z||typeof Z.es!=="function")return null;var A={};
  Object.keys(M).forEach(function(k){var v=M[k];if(!v||typeof v[0]!=="string")return;var a;try{a=Z.es(k)}catch(e){return}
    if(a===k||Object.prototype.hasOwnProperty.call(M,a))return;
    var es=v[0],en=v[1];try{es=tidyEs165b(Z.es(es))}catch(e){}try{if(en&&typeof Z.en==="function")en=Z.en(en)}catch(e){}
    if(en)en=tidyEn165b(en);A[a]=[es,en||null];
    /* the tidy above can reach the node before this pass does, so the tidied English must map too */
    var a2=tidyEn165b(a);if(a2!==a&&!Object.prototype.hasOwnProperty.call(A,a2))A[a2]=[es,en||null]});
  return A}
function pass165b(){var v=D.getElementById("view");if(!v)return;if(!A165b)A165b=build165b();if(!A165b)return;
  var w=D.createTreeWalker(v,NodeFilter.SHOW_TEXT),n,todo=[];
  while((n=w.nextNode())){var v0=n.nodeValue;
    /* when fx159c got there first, the rename still doubles the place in the quest line and its sub-line */
    /* s174 (fix186): tidy, then look the tidied line up in the same pass (a second pass 260 ms later left the English showing on a slow machine) */
    if(/en el monte del potrero|in the tall grass of the tall grass/.test(v0)){var v1=tidyEn165b(tidyEs165b(v0));if(v1!==v0)n.nodeValue=v1;v0=v1}
    var t=v0.replace(/\s+/g," ").trim();if(!t||t.length>400||!Object.prototype.hasOwnProperty.call(A165b,t))continue;var p=n.parentElement;if(!p||p.closest(SKIP165b))continue;todo.push([n,t,p])}
  todo.forEach(function(x){var n=x[0],t=x[1],p=x[2],r=A165b[t];n.nodeValue=n.nodeValue.replace(t,r[0]);
    var nx=n.nextSibling;
    if(nx&&nx.nodeType===1&&nx.classList.contains("hz-gl")){if(r[1]&&!p.closest(NOSUB165b)){nx.className="en154";nx.removeAttribute("data-src");nx.setAttribute("data-l96","1");nx.textContent=r[1]}else nx.remove();return}
    if(nx&&nx.nodeType===1&&nx.classList.contains("en154"))return;
    if(!r[1]||p.closest(NOSUB165b))return;
    var s=D.createElement("span");s.className="en154";s.setAttribute("data-l96","1");s.textContent=r[1];n.parentNode.insertBefore(s,n.nextSibling)})}
function soon165b(){if(T165b)return;T165b=setTimeout(function(){T165b=0;try{pass165b()}catch(e){window.HZ165berr=String(e&&e.stack||e)}},260)}
try{new MutationObserver(soon165b).observe(D.getElementById("view")||D.body,{childList:true,subtree:true,characterData:true})}catch(e){}
soon165b();
window.HZ165b={pass:pass165b,alias:function(){return A165b||(A165b=build165b())}};
window.HZ165bok=true;
})();
