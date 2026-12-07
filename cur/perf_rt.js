
/* ---------- 32. Deck checks ----------
   Recall-first is off for good (choices always show), and a small performance readout can be turned on in Settings or with F3.
   The readout shows frames per second, the slowest recent frame, which renderer drew the page, and memory. */
try{if(window.HZrf){HZrf(false);window.HZrf=()=>false}localStorage.setItem("hz_recall","0")}catch(e){}
const HZPF={on:false,el:null,n:0,t0:0,worst:0,fps:0,last:0,gl:null};
function pfRenderer(){if(HZPF.gl)return HZPF.gl;try{const c=document.createElement("canvas"),g=c.getContext("webgl")||c.getContext("experimental-webgl");
  if(!g)return HZPF.gl="no WebGL (software)";const d=g.getExtension("WEBGL_debug_renderer_info");HZPF.gl=d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)}catch(e){HZPF.gl="unknown"}return HZPF.gl}
function pfGpu(){const s=window.HZgpu;if(!s)return"browser";return["gpu_compositing","rasterization","webgl","video_decode"].map(k=>k.split("_")[0]+": "+(s[k]||"?")).join(" · ")}
function pfTick(t){if(!HZPF.on)return;const d=t-HZPF.last;HZPF.last=t;if(d<1000&&d>HZPF.worst)HZPF.worst=d;HZPF.n++;
  if(t-HZPF.t0>=1000){HZPF.fps=Math.round(HZPF.n*1000/(t-HZPF.t0));HZPF.n=0;HZPF.t0=t;const m=performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6)+" MB":"?";const r=pfRenderer(),sw=/swiftshader|llvmpipe|software/i.test(r);
    HZPF.el.innerHTML=`<b style="color:${HZPF.fps>=55?"#7dd87d":HZPF.fps>=40?"#ffd966":"#ff7a7a"}">${HZPF.fps} fps</b> · worst ${Math.round(HZPF.worst)} ms · ${m}<br><span style="color:${sw?"#ff7a7a":"#cfd6e6"}">${esc(r)}</span><br>${esc(pfGpu())}`;HZPF.worst=0}
  requestAnimationFrame(pfTick)}
function pfSet(on){HZPF.on=on;st.prog.perf=on;save();if(on){if(!HZPF.el){HZPF.el=document.createElement("div");HZPF.el.id="hzPerf";
    HZPF.el.style.cssText="position:fixed;left:6px;bottom:6px;z-index:99999;background:rgba(8,12,24,.85);color:#cfd6e6;font:11px/1.35 monospace;padding:5px 7px;border-radius:6px;pointer-events:none;max-width:60vw";HZPF.el.textContent="measuring…";document.body.appendChild(HZPF.el)}
    HZPF.t0=HZPF.last=performance.now();HZPF.n=0;requestAnimationFrame(pfTick)}else if(HZPF.el){HZPF.el.remove();HZPF.el=null}}
document.addEventListener("keydown",e=>{if(e.key==="F3"){e.preventDefault();pfSet(!HZPF.on)}});
/* hidden by request: off on every launch; F3 still toggles it for checks */
st.prog.perf=false;

