const fs=require('fs');const h=fs.readFileSync(process.argv[2],'utf8');
// strip big base64
const t=h.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+\/=]{200,}/g,'');
const re=/<button\b[^>]*>([^<>{}$]{2,40})<\/button>/g;const m=new Map();let x;
while((x=re.exec(t))){const s=x[1].trim();m.set(s,(m.get(s)||0)+1)}
const EN=/\b(the|back|menu|next|your|start|close|done|play|warp|skip|retry|again|continue|open|go|more|story|coach|map|ok|cancel|save|reset|exit|help|try|listen|review|leave|quit|home|settings|shop|enter|daily)\b/i;
const out=[...m].filter(([s])=>EN.test(s)&&!/·/.test(s)).sort((a,b)=>b[1]-a[1]);
console.log(out.map(([s,n])=>n+'\t'+s).join('\n'));console.log('total distinct',m.size);