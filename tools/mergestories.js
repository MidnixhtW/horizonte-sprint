/* Merge rewritten stories (audio/stories_v2_*.js) over audio/stories.json -> audio/stories_v2.json. Rewritten stories lose
   their old seg timings until they are re-recorded. */
const fs=require('fs'),D=__dirname+'/../audio/';const S=JSON.parse(fs.readFileSync(D+'stories.v1.json','utf8'));
const ed={};fs.readdirSync(D).filter(f=>/^stories_v2_.*\.js$/.test(f)).forEach(f=>{delete require.cache[require.resolve(D+f)];require(D+f).forEach(e=>ed[e.id]=e)});
const out=S.map(x=>{const e=ed[x.id];if(!e)return x;const y=Object.assign({},x,e);if(!e.pics&&e.s.length!==x.pics.length)throw new Error(x.id+' pics '+x.pics.length+' vs s '+e.s.length);if(y.pics.length!==y.s.length)throw new Error(x.id+' pics mismatch');if(JSON.stringify(e.s)!==JSON.stringify(x.s))delete y.seg;return y});
fs.writeFileSync(D+'stories_v2.json',JSON.stringify(out));console.log('merged',Object.keys(ed).length);
