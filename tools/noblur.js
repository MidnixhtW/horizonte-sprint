const fs=require('fs'),dir=__dirname+'/../cur/';
for(const f of ['emp_rt.js','rubric_rt.js']){let s=fs.readFileSync(dir+f,'utf8');const o=s;
  const cut=(a,b)=>{if(s.includes(a))s=s.replace(a,()=>b)};
  /* no blur: drop the style and the class, never count a question as listen-first unaided */
  s=s.replace(/document\.head\.insertAdjacentHTML\("beforeend",`<style>\.slab\.hz-lf[^`]*`\);\n/,'');
  cut('    if(b._lf===b.i&&!b._lfShown){const s=view.querySelector(".slab");if(s){s.classList.add("hz-lf");s.onclick=lfReveal}}}}catch(e){}return r};','    }}catch(e){}return r};');
  cut('(b._lf===b.i&&!b._lfShown)||','');
  cut(', or answer listen-first before the text shows','');
  cut('/* listen-first: at A2 and up, some Spanish prompts play before the text shows. R3 or a tap shows it early. */','/* listen-first: at A2 and up, some Spanish prompts play their audio as the question appears (text stays visible) */');
  cut('(listen-first before the text shows, ','(');
  cut('Recall first, English hidden, listen-first before the text shows, or built yourself','Recall first, English hidden, or built yourself');
  if(s!==o)fs.writeFileSync(dir+f,s);console.log(f,s.includes('hz-lf')?'hz-lf still referenced':'no blur left')}
