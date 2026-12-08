const fs=require('fs');const s=fs.readFileSync('cur/emp.html','utf8');
const a=s.indexOf('<script id="emp-rt">'),b=s.indexOf('</script>',a);const E=s.slice(a,b);
console.log('emp-rt',a,b,'VMAP in?',121172739>a&&121172739<b);
for(const n of ['openScreen(','esc(','view.','$(','toast(','sfx.','gainXP(','gainCash(','save()','today()','st.','art(','backBtn(','wireBack(','toWorld(','paintScenes(','confetti(','shuffle(','HZplayLine(','playLine(','VMAP','CZ.w','save52(','dialog(','mode===','popText(','nrm52(','words52('])console.log(n.padEnd(14),(E.split(n).length-1));
const v=E.indexOf('VMAP');console.log(E.slice(v-100,v+150));
