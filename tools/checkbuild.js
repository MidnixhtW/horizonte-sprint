/* Post-build checks: the runtime parses, and how many CEFR level labels are left on screen. */
const s=require('fs').readFileSync(__dirname+'/../cur/emp.html','utf8');
const i=s.indexOf('<script id="emp-rt">');const j=s.indexOf('</script>',i);
try{new Function(s.slice(i+20,j));console.log('runtime parses OK')}catch(e){console.log('PARSE ERROR',e.message);process.exitCode=1}
const nb=s.replace(/<script type="text\/x-hz-audio"[^]*?<\/script>/g,'').replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+\/=]+/g,'');
const left=nb.match(/[^\n]{0,40}(?<![A-Za-z0-9#_$.-])(A1|A2|B1|B2|C1)(?![A-Za-z0-9_.]|\s+-?\d)[^\n]{0,30}/g)||[];
console.log('CEFR labels left:',left.length);left.slice(0,8).forEach(x=>console.log('  '+x));
console.log('ILR labels:',(nb.match(/ILR \d\+?/g)||[]).length);
