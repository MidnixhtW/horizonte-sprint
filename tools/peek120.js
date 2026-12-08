const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const vi=s.indexOf('VMAP={');const ve=s.indexOf('}',s.indexOf('"]}',vi));
const V=s.slice(vi,s.indexOf('},',vi)+1);
const voiced=t=>s.includes(JSON.stringify(t)+':["');
for(const k of ['c_bazurto','c_lancha','lt_bovedas','lt_santodomingo','lt_torre']){
 const i=s.indexOf(k+':mk(');const j=s.indexOf(k+':{');const at=i>=0?i:j;console.log('=== '+k+' @'+at);if(at<0)continue;
 const seg=s.slice(at,at+6000);const re=/R\("([^"]+)","([^"]+)","([^"]+)","([^"]+)"/g;let m,c=0;
 while((m=re.exec(seg))&&c<8){c++;console.log(` ${m[1]} | ${m[2]} [${voiced(m[2])?'V':'-'}] | ${m[3]} || ${m[4]} [${voiced(m[4])?'V':'-'}]`)}
 if(!c)console.log(seg.slice(0,600));}
