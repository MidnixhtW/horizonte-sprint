const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const re=/\{id:"(ct_[a-z0-9_]+)",n:"([^"]+)"[^}]*?scene:"([a-z0-9_]+)"/g;let m;const B=[];while((m=re.exec(s)))B.push(m[1]+' | '+m[2]+' | '+m[3]);console.log(B.join('\n'));
