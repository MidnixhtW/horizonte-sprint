/* Pictures for every emoji and every line (2026-12-05). Runs after pics75.js:  node tools/pics76.js [html]
   User: "Replace them, as well as the UI symbols. Be sure to have images for every line in the game".
   1. Every emoji the game shows (UI symbols too) becomes a generated pixel picture. The emoji stays inside the picture
      element as hidden text, so code that reads textContent (counters, checks) still sees the same text.
   2. Every Spanish line shown on screen (scenes, chats, corrections, the story so far, line previews) gets a row of up
      to 3 pictures for its words, with the word under each. Answer buttons get none, so pictures never give answers away.
   3. Las Tierras uses the same pictures (pics75 + the new ones); by ear, pictures only.
   Art: 14 gpt-image-2 sheets (ElevenLabs) cut by tools/slice75.js (72px) and shrunk by tools/pngq.js (256 colours,
   navy see-through) into out/pics76_atlas_q.png. pics75's atlas is swapped for out/pics75_atlas_q.png the same way.
   Concepts: tools/pics76_concepts.js; order: out/pics76_order.json (tools/order76.js). */
const fs = require('fs'), path = require('path');
const f = path.resolve(process.argv[2] || path.join(__dirname, '../cur/emp.html'));
const P5 = require('./pics75_concepts.js'), P6 = require('./pics76_concepts.js');
const ORDER = JSON.parse(fs.readFileSync(path.join(__dirname, '../out/pics76_order.json'), 'utf8'));
const atlA = fs.readFileSync(path.join(__dirname, '../out/pics75_atlas_q.png')).toString('base64');
const atlB = fs.readFileSync(path.join(__dirname, '../out/pics76_atlas_q.png')).toString('base64');
if (ORDER.length !== 224) { console.error('pics76: expected 224 pictures in order'); process.exit(1) }
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) { console.error('pics76: expected ' + n + ' of: ' + a.slice(0, 100) + ' (found ' + c + ')'); process.exit(1) } s = s.split(a).join(b) };
const fail = m => { console.error('pics76: ' + m); process.exit(1) };

/* picture ids -> [atlas, index]  (0 = pics75 atlas, 1 = new atlas) */
const norm = e => e.replace(/[\uFE0F\u{1F3FB}-\u{1F3FF}]/gu, '');
const IX5 = Object.fromEntries(P5.map(([k], i) => [k, i]));
const IXB = Object.fromEntries(ORDER.map((id, i) => [id.startsWith('e:') ? 'e:' + norm(id.slice(2)) : id, i]));
const ROW = Object.fromEntries(P6.emoji.map(r => [norm(r[0]), r]));
function pic(id) {
  if (IX5[id] != null) return [0, IX5[id]];
  if (id.startsWith('e:')) { let e = norm(id.slice(2)); for (let i = 0; i < 6; i++) { const r = ROW[e]; if (!r) fail('no emoji row ' + e); if (!r[1]) break; if (IX5[r[1]] != null) return [0, IX5[r[1]]]; e = norm(r[1]) } if (IXB['e:' + e] == null) fail('no picture for ' + e); return [1, IXB['e:' + e]] }
  if (IXB[id] != null) return [1, IXB[id]];
  fail('unknown picture id ' + id);
}
const EM = {}; for (const r of P6.emoji) EM[norm(r[0])] = pic('e:' + r[0]);
/* words -> picture; one picture per word, checked */
const W = {}; const put = (w, p) => { const o = W[w]; if (o && (o[0] !== p[0] || o[1] !== p[1])) fail('word ' + w + ' in two pictures'); W[w] = p };
P5.forEach(([k, words]) => words.split(/\s+/).filter(Boolean).forEach(w => put(w, pic(k))));
P6.emoji.forEach(r => r[3].split(/\s+/).filter(Boolean).forEach(w => put(w, EM[norm(r[0])])));
P6.extra.forEach(([k, , words]) => words.split(/\s+/).filter(Boolean).forEach(w => put(w, pic('x:' + k))));
for (const [k, words] of Object.entries(P6.alias)) words.split(/\s+/).filter(Boolean).forEach(w => put(w, pic(k)));
/* pictures that only fill in when a line has fewer than 2 content pictures */
const FILLE = ['👍', '🙅', '❓', '📍', '🫵', '🤔', '🚶', '⏳', '👋', '🤝', '👉', '🙋', '🤲', '🧑', '🎩', '👥', '😐', '😳', '🌅', '🌇', '🧠', '👀'];
const FILL = {}; FILLE.forEach(e => { const p = EM[norm(e)]; if (!p) fail('fill emoji ' + e + ' has no picture'); FILL[p.join(',')] = 1 });
['gracias', 'adios', 'encanta', 'senora'].forEach(k => FILL[pic('x:' + k).join(',')] = 1);
const LN = Object.entries(P6.lines).map(([t, id]) => [t, pic(id)]);
const HR = pic('hora'), LL = pic('llevar'), LOCK = EM['🔒'];
const bp = p => { const R = p[0] ? 14 : 7, c = p[1] % 16, r = Math.floor(p[1] / 16); return +(c / 15 * 100).toFixed(4) + '% ' + +(r / (R - 1) * 100).toFixed(4) + '%' };

/* every emoji in the page must have a picture (report the ones that don't) */
{
  const RE = /(?:[\u{1F1E6}-\u{1F1FF}]{2}|\p{Extended_Pictographic}(?:\uFE0F|[\u{1F3FB}-\u{1F3FF}]|\u200D\p{Extended_Pictographic}\uFE0F?)*)/gu;
  const miss = {}; let m, n = 0;
  for (const chunk of s.split(/base64,[A-Za-z0-9+/=]{200,}/)) { RE.lastIndex = 0; while ((m = RE.exec(chunk))) { n++; const k = norm(m[0]); if (!EM[k] && !(k.includes('\u200D') && EM[k.split('\u200D')[0]])) miss[k] = (miss[k] || 0) + 1 } }
  const ml = Object.entries(miss).sort((a, b) => b[1] - a[1]);
  console.log('pics76: ' + n + ' pictographs in page; without a picture: ' + (ml.map(x => x[0] + '×' + x[1]).join(' ') || 'none'));
  fs.writeFileSync(path.join(__dirname, '../out/pics76_unmapped.json'), JSON.stringify(ml));
}

/* swap pics75's big atlas for the shrunk one, shared through a CSS variable */
{
  const a = s.indexOf('<style id="pics75">'), b = s.indexOf('</style>', a);
  if (a < 0 || b < 0) fail('pics75 style missing');
  const st = s.slice(a, b), st2 = st.replace(/background-image:url\(data:image\/png;base64,[A-Za-z0-9+/=]+\)/, 'background-image:var(--a76)');
  if (st2 === st) fail('pics75 atlas not found');
  s = s.slice(0, a) + st2 + s.slice(b);
}

const css = '<style id="pics76">:root{--a76:url(data:image/png;base64,' + atlA + ');--b76:url(data:image/png;base64,' + atlB + ')}' +
  '.em76{display:inline-block;width:1.3em;height:1.3em;vertical-align:-.28em;color:transparent!important;-webkit-text-fill-color:transparent;overflow:hidden;white-space:nowrap;text-indent:1.6em;line-height:1;font-style:normal;background-repeat:no-repeat;text-shadow:none}' +
  '.em76.a,.pc76.a{background-image:var(--a76);background-size:1600% 700%}.em76.b,.pc76.b{background-image:var(--b76);background-size:1600% 1400%}' +
  '.ln76{display:flex;flex-wrap:wrap;gap:10px;margin:6px 0 2px;justify-content:inherit;font-size:13px;font-weight:400;font-style:normal;letter-spacing:normal;text-transform:none}' +
  '.f76{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:56px}.f76::after{content:attr(data-w);font-size:13px;color:#e8dcc0;line-height:1.1}' +
  '.pc76{display:block;width:56px;height:56px;border-radius:8px;background-color:#141826;box-shadow:0 0 0 1px rgba(255,255,255,.12);background-repeat:no-repeat}' +
  '#tz-root .tz75 .pc76{width:72px;height:72px}' +
  '.menu-item.locked::after{content:""!important;width:16px;height:16px;background:var(--b76) ' + bp(LOCK) + '/1600% 1400% no-repeat}' +
  '</style>';

const js = '<script id="pics76js">(function(){"use strict";\n' +
  'var EM=' + JSON.stringify(EM) + ',W=' + JSON.stringify(W) + ',FILL=' + JSON.stringify(FILL) + ',LN=' + JSON.stringify(LN) + ',HR=' + JSON.stringify(HR) + ',LL=' + JSON.stringify(LL) + ';\n' +
  'var PAT="(?:[\\\\u{1F1E6}-\\\\u{1F1FF}]{2}|\\\\p{Extended_Pictographic}(?:\\\\uFE0F|[\\\\u{1F3FB}-\\\\u{1F3FF}]|\\\\u200D\\\\p{Extended_Pictographic}\\\\uFE0F?)*)",RE=new RegExp(PAT,"gu"),RT=new RegExp(PAT,"u");\n' +
  'function norm(e){return e.replace(/[\\uFE0F\\u{1F3FB}-\\u{1F3FF}]/gu,"")}\n' +
  'function look(e){var n=norm(e);return EM[n]||(n.indexOf("\\u200D")>0?EM[n.split("\\u200D")[0]]:null)}\n' +
  'function pos(p){var R=p[0]?14:7,c=p[1]%16,r=Math.floor(p[1]/16);return"background-position:"+(c/15*100)+"% "+(r/(R-1)*100)+"%"}\n' +
  'function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c]})}\n' +
  /* line -> up to 3 pictures: words with a picture first, then helper-word pictures if fewer than 2 */
  'var HRS=/^(una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)$/;\n' +
  'function pics(t){var org=String(t||""),low=org.toLowerCase(),re=/[a-záéíóúñü]+/g,m,prev="",con=[],fil=[],seen={};\n' +
  ' function add(p,w){if(!p)return;var k=p.join(",");if(seen[k])return;seen[k]=1;(FILL[k]?fil:con).push([p,w])}\n' +
  ' while((m=re.exec(low))){var w=m[0];if(prev==="las"&&HRS.test(w)&&/\\ba las $/.test(low.slice(Math.max(0,m.index-6),m.index)))add(HR,"a las "+w);\n' +
  '  else if(w==="llevar"&&prev==="para")add(LL,"para llevar");else add(W[w],org.substr(m.index,w.length));prev=w}\n' +
  ' var out=con.slice(0,3);if(out.length<2)out=out.concat(fil.slice(0,3-out.length));\n' +
  ' if(!out.length)for(var i=0;i<LN.length;i++)if(org.indexOf(LN[i][0])>=0){out.push([LN[i][1],LN[i][0]]);break}\n' +
  ' return out}\n' +
  'function row(t,ear,tz){var p=pics(t);if(!p.length)return"";\n' +
  ' if(tz)return\'<div class="tz75" aria-hidden="\'+(ear?"true":"false")+\'">\'+p.map(function(x){return\'<figure><i class="pc76 \'+(x[0][0]?"b":"a")+\'" style="\'+pos(x[0])+\'"></i>\'+(ear?"":"<figcaption>"+esc(x[1])+"</figcaption>")+"</figure>"}).join("")+"</div>";\n' +
  ' return p.map(function(x){return\'<span class="f76"\'+(ear?"":\' data-w="\'+esc(x[1])+\'"\')+\'><i class="pc76 \'+(x[0][0]?"b":"a")+\'" style="\'+pos(x[0])+\'"></i></span>\'}).join("")}\n' +
  /* emoji in text nodes -> picture elements that keep the emoji as hidden text */
  'var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,OPTION:1,SELECT:1,TITLE:1,NOSCRIPT:1,svg:1};\n' +
  'function okParent(n){for(var p=n.parentNode;p&&p.nodeType===1;p=p.parentNode){if(SKIP[p.nodeName]||p.namespaceURI==="http://www.w3.org/2000/svg")return false;var c=p.classList;if(c&&(c.contains("em76")||c.contains("no76")))return false}return true}\n' +
  'function doText(t){var s=t.nodeValue;if(!s||s.length>6000||!RT.test(s)||!t.parentNode||!okParent(t))return;RE.lastIndex=0;var m,last=0,fr=null;\n' +
  ' while((m=RE.exec(s))){var p=look(m[0]);if(!p)continue;fr=fr||document.createDocumentFragment();if(m.index>last)fr.appendChild(document.createTextNode(s.slice(last,m.index)));\n' +
  '  var i=document.createElement("i");i.className="em76 "+(p[0]?"b":"a");i.setAttribute("style",pos(p));i.setAttribute("role","img");i.setAttribute("aria-label",m[0]);i.textContent=m[0];fr.appendChild(i);last=m.index+m[0].length}\n' +
  ' if(!fr)return;if(last<s.length)fr.appendChild(document.createTextNode(s.slice(last)));t.parentNode.replaceChild(fr,t)}\n' +
  /* shown Spanish lines -> a picture row inside the line element (no text added, captions are CSS) */
  'var LSEL=\'.q[lang="es"],div[lang="es"],div.q\',NOT="#tz-root,button,.opt,.ci-line,.no76,label,select";\n' +
  'function lineOf(e){var t=e.textContent||"",m=t.match(/«([^»]{2,220})»/);if(m)return m[1].trim();if(e.getAttribute("lang")==="es"&&t.trim().length<=220)return t.trim();return null}\n' +
  'function deco(e){if(!e.isConnected||e.closest(NOT))return;var k=lineOf(e),old=null;for(var c=e.lastElementChild;c;c=c.previousElementSibling)if(c.classList.contains("ln76")){old=c;break}\n' +
  ' if(old&&old.getAttribute("data-k")===k)return;if(old)old.remove();if(!k||!/[a-záéíóúñü]{2}/i.test(k))return;var h=row(k,false);if(!h)return;\n' +
  ' var d=document.createElement("span");d.className="ln76";d.setAttribute("aria-hidden","true");d.setAttribute("data-k",k);d.innerHTML=h;e.appendChild(d)}\n' +
  'function lines(r){var a=[];if(r.matches&&r.matches(LSEL))a.push(r);var up=r.parentElement&&r.parentElement.closest(LSEL);if(up)a.push(up);\n' +
  ' if(r.querySelectorAll){var q=r.querySelectorAll(LSEL);for(var i=0;i<q.length;i++)a.push(q[i]);var d=r.querySelectorAll("div");for(i=0;i<d.length;i++){var x=d[i];if(!x.firstElementChild||x.firstElementChild.className==="ln76"){var t=x.textContent;if(/^«[^»]+»$/.test(t.trim()))a.push(x)}}}\n' +
  ' a.forEach(deco)}\n' +
  'function walk(n){if(!n||!n.isConnected)return;if(n.nodeType===3){doText(n);var pe=n.parentElement,c=pe&&pe.closest(LSEL);if(c)deco(c);return}\n' +
  ' if(n.nodeType!==1||SKIP[n.nodeName])return;var tw=document.createTreeWalker(n,NodeFilter.SHOW_TEXT,null),a=[],x;while((x=tw.nextNode()))if(RT.test(x.nodeValue))a.push(x);a.forEach(doText);lines(n)}\n' +
  'var pend=[],sched=false,obs;\n' +
  'function flush(){sched=false;var a=pend;pend=[];try{for(var i=0;i<a.length;i++)walk(a[i])}catch(e){}if(obs)obs.takeRecords()}\n' +
  'function own(n){return n.nodeType===1&&n.classList&&(n.classList.contains("em76")||n.classList.contains("ln76"))}\n' +
  'function start(){walk(document.body);obs=new MutationObserver(function(rs){for(var i=0;i<rs.length;i++){var r=rs[i];if(r.type==="characterData")pend.push(r.target);else for(var j=0;j<r.addedNodes.length;j++){var n=r.addedNodes[j];if(!own(n))pend.push(n)}}\n' +
  ' if(pend.length&&!sched){sched=true;queueMicrotask(flush)}});obs.observe(document.body,{childList:true,subtree:true,characterData:true})}\n' +
  'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();\n' +
  /* canvas labels that start with an emoji: draw the picture, then the rest of the label */
  'var IMGS=[null,null];function img(k){if(IMGS[k])return IMGS[k];var im=new Image(),v=getComputedStyle(document.documentElement).getPropertyValue(k?"--b76":"--a76"),m=v.match(/url\\(["\']?([^"\')]+)/);if(m)im.src=m[1];return IMGS[k]=im}\n' +
  'var LEAD=new RegExp("^"+PAT,"u");\n' +
  /* decode both atlases now; once ready, redraw anything drawn before (canvas labels fall back to the emoji until then) */
  'try{var nl=0,rd=function(){if(++nl===2)setTimeout(function(){try{window.dispatchEvent(new Event("resize"))}catch(e){}},0)};[0,1].forEach(function(k){var im=img(k);if(im.complete&&im.naturalWidth)rd();else im.addEventListener("load",rd)})}catch(e){}\n' +
  'function cvs(cx,t,x,y,stroke){var m=t.match(LEAD);if(!m)return false;var p=look(m[0]);if(!p)return false;var im=img(p[0]);if(!im.complete||!im.naturalWidth)return false;\n' +
  ' var rest=t.slice(m[0].length).replace(/^\\s+/,""),fm=/(\\d+(?:\\.\\d+)?)px/.exec(cx.font),fs=fm?+fm[1]:12,z=Math.round(fs*1.6),g=rest?fs*.5:0,w=rest?cx.measureText(rest).width:0,tot=z+g+w,al=cx.textAlign,bl=cx.textBaseline;\n' +
  ' var x0=al==="center"?x-tot/2:(al==="right"||al==="end")?x-tot:x,cy=bl==="middle"?y:bl==="top"||bl==="hanging"?y+fs/2:bl==="bottom"||bl==="ideographic"?y-fs/2:y-fs*.35,S=im.naturalWidth/16;\n' +
  ' cx.drawImage(im,(p[1]%16)*S,Math.floor(p[1]/16)*S,S,S,x0,cy-z/2,z,z);if(rest){cx.textAlign="left";(stroke?ST:FT).call(cx,rest,x0+z+g,y);cx.textAlign=al}return true}\n' +
  'var CP=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype,FT=CP&&CP.fillText,ST=CP&&CP.strokeText;\n' +
  'if(CP){CP.fillText=function(t,x,y){if(typeof t==="string"&&t.length>1&&t.charCodeAt(0)>=0x2190)try{if(cvs(this,t,x,y,0))return}catch(e){}return FT.apply(this,arguments)};\n' +
  ' CP.strokeText=function(t,x,y){if(typeof t==="string"&&t.length>1&&t.charCodeAt(0)>=0x2190)try{if(cvs(this,t,x,y,1))return}catch(e){}return ST.apply(this,arguments)}}\n' +
  'window.HZ76={pics:pics,row:row,look:look,scan:function(){walk(document.body)}};\n' +
  '})();</script>';

rep('</head>', css + js + '</head>');
/* Las Tierras: same pictures, pics75 and the new ones together */
rep('${pic75(q,ear74(f,q))}', '${window.HZ76?HZ76.row(q.voice,ear74(f,q),1):pic75(q,ear74(f,q))}');

fs.writeFileSync(f, s);
console.log('pics76 ok: ' + Object.keys(EM).length + ' emoji, ' + Object.keys(W).length + ' words, atlases ' + Math.round(atlA.length / 1024) + '+' + Math.round(atlB.length / 1024) + ' KB');
