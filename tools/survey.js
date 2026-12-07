const fs=require('fs'),{spans}=require('./strspans.js');
const html=fs.readFileSync(process.argv[2],'utf8');const parts=html.split(/(<script>)([\s\S]*?)(<\/script>)/);
// tokenizer self-check: blank all spans, code must still parse
const vm=require('vm');
for(const k of [2,6,10]){const src=parts[k];const sp=spans(src);let o='',p=0;for(const [a,b] of sp){o+=src.slice(p,a)+src.slice(a,b).replace(/[^\n]/g,'x');p=b}o+=src.slice(p);try{new vm.Script(o);console.error('script',k,'ok',sp.length)}catch(e){console.error('script',k,'BROKEN',e.message)}}
const RX=new RegExp(process.argv[3],'');const seen=new Set();const out=[];
for(const k of [10]){const src=parts[k];for(const [a,b] of spans(src)){const t=src.slice(a,b);if(!/\s/.test(t))continue;let m;const g=new RegExp(RX.source,'g');while((m=g.exec(t))){const sn=t.slice(Math.max(0,m.index-70),m.index+m[0].length+70).replace(/\s+/g,' ');if(!seen.has(sn)){seen.add(sn);out.push(m[0]+' || '+sn)}}}}
for(const k of [0,4,8,12]){const t=parts[k].replace(/<[^>]*>/g,' ');let m;const g=new RegExp(RX.source,'g');while((m=g.exec(t)))out.push('HTML '+m[0]+' || '+t.slice(Math.max(0,m.index-60),m.index+60).replace(/\s+/g,' '))}
fs.writeFileSync(process.argv[4],out.sort().join('\n'));console.error(out.length,'hits');
