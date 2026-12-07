
'use strict';
/* ===== utilities ===== */
const $=s=>document.querySelector(s);
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const markBlanks=s=>esc(s).replace(/___/g,'<span class="blank">___</span>');
const fillBlanks=(s,ans)=>{const p=String(ans).split(' / ');let i=0;return s.replace(/___/g,()=>p[Math.min(i++,p.length-1)]);};
const show=(id,on=true)=>{$('#'+id).hidden=!on;if(id==='dialog')document.body.classList.toggle('cine',on);};
const TENSE_ES={pres:'Present',pret:'Preterite',imp:'Imperfect',fut:'Future',cond:'Conditional',subj:'Subjunctive'};
const KIND_ES={conj:'Conjugation',pvi:'Preterite vs. imperfect',vocab:'Vocab',gram:'Grammar'};

/* ===== save state ===== */
const KEY='cronicas-horizonte-v1';
function freshState(){return {lvl:1,xp:0,pesos:60,hp:0,mp:0,xhp:0,items:{tinto:3,arepa:1,panela:1,vela:1},gear:{},at:0,unlocked:1,cleared:{},seen:{},known:{},trophies:{},srs:{},endingSeen:false,pos:{...TOWN_START},stars:{},npc:{},zoneWarned:{},sk:{},sp:0,equip:{},chests:{},
  st:{wins:0,crits:0,parries:0,ans:0,ok:0,streak:0,best:0,play:0},set:{mc:false,subs:true,voice:true,music:true,fast:true}};}
// older saves had every spell from the start: give them a skill point per level and per boss beaten to rebuild with, and keep the gear they bought equipped
function migrate(s){if(!s.sk||!Object.keys(s.sk).length&&s.sp==null){s.sk={};s.sp=(s.lvl-1)+Object.keys(s.cleared||{}).length;}if(s.sp==null)s.sp=0;
  if(!s.equip||!Object.keys(s.equip).length){s.equip={};for(const id in s.gear||{}){const g=GEAR[id];if(!g)continue;const cur=s.equip[g.slot];if(!cur||GEAR[cur].price<g.price)s.equip[g.slot]=id;}}
  s.chests=s.chests||{};return s;}
let S=null;
function loadSave(){try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.lvl){const f=freshState();if(!o.sk)delete f.sp;return migrate({...f,...o,items:{...f.items,...o.items},st:{...f.st,...o.st},set:{...f.set,...o.set},known:o.known||{},srs:o.srs||{},pos:o.pos||f.pos,stars:o.stars||{},npc:o.npc||{},zoneWarned:o.zoneWarned||{},cleared:o.cleared||{},seen:o.seen||{},gear:o.gear||{},trophies:o.trophies||{}});}}catch(e){}return null;}
let saveT=0;
function save(quiet){if(!S)return;try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}if(!quiet){const el=$('#saving');el.hidden=false;clearTimeout(saveT);saveT=setTimeout(()=>{el.hidden=true;},1400);}}
const sk=id=>(S&&S.sk&&S.sk[id])||0;
const gearStat=k=>S&&S.equip?Object.values(S.equip).reduce((a,id)=>a+((GEAR[id]&&GEAR[id][k])||0),0):0;
const maxHP=()=>80+S.lvl*22+sk('hp')*20+gearStat('hp');
const maxMP=()=>20+S.lvl*5+gearStat('mp');
const ATK=()=>10+S.lvl*3+sk('atk')*4+gearStat('atk');
const xMax=()=>60+S.lvl*16;
const xAtk=()=>6+S.lvl*2.4+sk('xatk')*3;
const critMult=()=>1.6+sk('crit')*.3;
const xpNext=()=>Math.round(40*Math.pow(S.lvl,1.5));
function fullHeal(){S.hp=maxHP();S.mp=maxMP();S.xhp=xMax();}

/* ===== world content ===== */
const REGIONS=[
 {id:'base',name:'La Base',sub:'Warner Robins, Georgia',topic:'af',story:'turno',tenses:['pres'],vl:1,gmax:-0.4,foes:['bug','clave'],boss:'servidor',sky:[0x0b1b3d,0x3a6fd0,0x050912],accent:0x3de8ff,
  talk:[['Xolo','¡Cuidado, parce! El servidor se cayó y el Olvido se metió adentro.','Careful, buddy! The server went down and the Forgetting got inside.','miss'],['El Servidor Caído','ERROR 404. PALABRA NO ENCONTRADA.','ERROR 404. WORD NOT FOUND.'],['Empathik','Déjeme revisar. Yo sé cómo reiniciarlo.','Let me take a look. I know how to restart it.']]},
 {id:'estudio',name:'El Estudio',sub:'Two in the morning',topic:'music',story:'estudio',tenses:['pres','pret'],vl:2,gmax:0.1,foes:['insomnio','eco'],boss:'desvelo',sky:[0x0d0820,0x6b3fd0,0x05040c],accent:0xb07bff,
  talk:[['El Desvelo','Son las dos de la mañana. Nadie te va a escuchar.','It\'s two in the morning. Nobody is going to hear you.'],['Empathik','Igual voy a cantar.','I\'m going to sing anyway.'],['Xolo','¡Eso! Dale con el pretérito, parce.','That\'s it! Hit it with the preterite, buddy.','hype']]},
 {id:'iglesia',name:'La Iglesia',sub:'Sunday Liturgy',topic:'faith',story:'liturgia',tenses:['pret','imp'],vl:2,gmax:0.7,foes:['duda','sombra'],boss:'silencio',sky:[0x1a1206,0xd99a3a,0x070503],accent:0xf0cf7a,
  talk:[['El Silencio','…',''],['Xolo','No dice nada, pero nos roba las palabras. Respóndele con buena gramática.','It says nothing, but it steals our words. Answer it with good grammar.','chill'],['Empathik','Señor, ten piedad. Aquí vamos.','Lord, have mercy. Here we go.']]},
 {id:'casa',name:'Casa de los Papás',sub:'The first dinner',topic:'fam',story:'cena',tenses:['pret','imp','subj'],vl:3,gmax:1.2,foes:['falso','malent'],boss:'nervios',sky:[0x1d0a08,0xff7a1a,0x080303],accent:0xff7a1a,
  talk:[['Los Nervios','¿Y si se te olvida todo enfrente de su papá?','What if you forget everything in front of her dad?'],['Empathik','Tranquilo. Ya practiqué.','Relax. I already practiced.'],['Xolo','Respira, parce. Con usted y con cariño.','Breathe, buddy. With usted and with warmth.','chill']]},
 {id:'medellin',name:'Medellín',sub:'Toward the horizon',topic:null,story:'medellin',tenses:['pres','pret','imp','fut','cond','subj'],vl:4,gmax:2.1,foes:['fantasma','trancon'],boss:'olvido',sky:[0x060a1c,0xff6a2b,0x020308],accent:0xff6a2b,
  talk:[['El Olvido','Todo lo que aprendiste se va a borrar con el tiempo.','Everything you learned will be erased with time.'],['Xolo','No si lo usas, parce. Cada palabra que dices es tuya.','Not if you use it, buddy. Every word you say is yours.','fire'],['Empathik','Entonces voy a hablar. Hasta el final.','Then I\'m going to talk. All the way to the end.']]}
];
const FOES={
 bug:{name:'Bug de Red',en:'Network Bug',hp:60,atk:9,xp:18,pesos:14,shape:'tetra',color:0x3de8ff,weak:'vocab',atq:'Packet Loss'},
 clave:{name:'Contraseña Olvidada',en:'Forgotten Password',hp:72,atk:10,xp:20,pesos:16,shape:'box',color:0xffb627,weak:'conj',atq:'Account Lockout'},
 servidor:{name:'El Servidor Caído',en:'The Downed Server',hp:280,atk:15,xp:130,pesos:90,shape:'monolith',color:0xff5a3c,weak:'pvi',boss:1,atq:'Blue Screen',sp:'Endless Reboot'},
 insomnio:{name:'Insomnio',en:'Insomnia',hp:100,atk:13,xp:30,pesos:20,shape:'ico',color:0x8f7bff,weak:'pvi',atq:'Wide Awake'},
 eco:{name:'Eco',en:'Echo',hp:90,atk:12,xp:28,pesos:18,shape:'torus',color:0x3de8ff,weak:'vocab',atq:'Repeat'},
 desvelo:{name:'El Desvelo',en:'The Sleepless Night',hp:400,atk:19,xp:200,pesos:130,shape:'crown',color:0xb07bff,weak:'conj',boss:1,atq:'Endless Small Hours',sp:'Nobody Hears You'},
 duda:{name:'La Duda',en:'Doubt',hp:125,atk:15,xp:38,pesos:24,shape:'octa',color:0xc9d6e0,weak:'gram',atq:'What If Not?'},
 sombra:{name:'Sombra',en:'Shadow',hp:135,atk:16,xp:40,pesos:26,shape:'dodeca',color:0x6a5aa8,weak:'pvi',atq:'Gloom'},
 silencio:{name:'El Silencio',en:'The Silence',hp:540,atk:23,xp:280,pesos:170,shape:'ring',color:0xf0cf7a,weak:'gram',boss:1,atq:'Void',sp:'Total Silence'},
 falso:{name:'Falso Amigo',en:'False Friend',hp:155,atk:18,xp:48,pesos:30,shape:'twin',color:0xff6a2b,weak:'vocab',atq:'Embarrassing Mix-up'},
 malent:{name:'Malentendido',en:'Misunderstanding',hp:165,atk:19,xp:50,pesos:32,shape:'knot',color:0xff3d7f,weak:'gram',atq:'Wait, What?'},
 nervios:{name:'Los Nervios',en:'The Nerves',hp:700,atk:27,xp:380,pesos:220,shape:'spikes',color:0xff7a1a,weak:'pvi',boss:1,atq:'Sweaty Palms',sp:'Mind Goes Blank'},
 fantasma:{name:'Fantasma del Olvido',en:'Ghost of Forgetting',hp:200,atk:22,xp:62,pesos:40,shape:'ico',color:0x8fa3b8,weak:'conj',atq:'I Forgot'},
 trancon:{name:'Trancón',en:'Traffic Jam',hp:210,atk:23,xp:64,pesos:42,shape:'box',color:0xffd400,weak:'vocab',atq:'Endless Honking'},
 olvido:{name:'El Olvido',en:'The Forgetting',hp:1100,atk:31,xp:900,pesos:500,shape:'eclipse',color:0xff6a2b,weak:null,boss:1,atq:'Erase',sp:'Everything Fades'}
};
const FOE_NAMES=new Set(Object.values(FOES).map(f=>f.name));
const ITEMS={tinto:['Tinto','Black coffee · restores 50 HP',15],arepa:['Arepa','Corn cake · restores 140 HP',40],panela:['Agua de panela','Cane-sugar drink · restores 30 MP',30],vela:['Vela','Candle · revives Xolo at half HP',80]};
// gear: one piece per slot is equipped; better pieces open in the shop as regions open (r = region index that must be open)
const GEAR_SLOTS={audio:'Audio',body:'Body',charm:'Charm'};
const GEAR={
 karaoke:{slot:'audio',n:'Karaoke mic',atk:3,price:60,r:0},
 audifonos:{slot:'audio',n:'Studio headphones',atk:6,price:160,r:1},
 condenser:{slot:'audio',n:'Condenser mic',atk:10,price:340,r:2},
 dorado:{slot:'audio',n:'Golden mic',atk:15,price:600,r:4},
 sudadera:{slot:'body',n:'Black hoodie',hp:25,price:120,r:0},
 chaqueta:{slot:'body',n:'Air Force jacket',hp:50,price:280,r:1},
 ruana:{slot:'body',n:'Colombian ruana',hp:90,price:520,r:3},
 icono:{slot:'charm',n:'Pocket icon',mp:12,price:140,r:0},
 velab:{slot:'charm',n:'Blessed candle',mp:20,atk:2,price:300,r:2},
 cruz:{slot:'charm',n:'Silver cross',mp:30,atk:4,hp:20,price:560,r:3}};
const gearDesc=g=>[g.atk?`+${g.atk} attack`:'',g.hp?`+${g.hp} max HP`:'',g.mp?`+${g.mp} max MP`:''].filter(Boolean).join(' · ');
// skills: 1 point per level-up and per first boss win; spells, Xolo's moves and El Coro unlock here
const SKILLS=[
 {id:'atk',tree:'Empathik',n:'Power',max:3,d:'+4 attack per rank',lv:1},
 {id:'hp',tree:'Empathik',n:'Grit',max:3,d:'+20 max HP per rank',lv:1},
 {id:'crit',tree:'Empathik',n:'Perfect Accent',max:2,d:'Critical hits hit harder: ×1.6, then ×1.9, then ×2.2',lv:2},
 {id:'racha',tree:'Empathik',n:'Racha',max:2,d:'Your answer streak stacks higher: ×1.5 cap, then ×1.75, then ×2',lv:3},
 {id:'bolt',tree:'Spells',n:'Preterite Bolt',max:1,d:'8 MP · preterite vs. imperfect · one heavy hit',lv:2,spell:0},
 {id:'shield',tree:'Spells',n:'Subjunctive Shield',max:1,d:'6 MP · grammar · halves damage for 2 turns',lv:3,spell:2},
 {id:'wave',tree:'Spells',n:'Grammar Wave',max:1,d:'12 MP · grammar · hits every enemy',lv:4,spell:1},
 {id:'ear',tree:'Spells',n:'Sharp Ear',max:1,d:'9 MP · listening · hits every enemy',lv:5,spell:4},
 {id:'xatk',tree:'Xolo',n:'Tail Power',max:3,d:'+3 Xolo attack per rank',lv:1},
 {id:'duo',tree:'Xolo',n:'Dúo',max:1,d:'After your critical hits, Xolo chains a follow-up for damage and MP',lv:2},
 {id:'bubble',tree:'Xolo',n:'Xolo Bubble',max:1,d:'10 MP spell · vocab · heals the whole party',lv:3,spell:3},
 {id:'xheal',tree:'Xolo',n:'Healing Bubble+',max:2,d:'Xolo heals sooner and for more',lv:3},
 {id:'coro',tree:'Xolo',n:'El Coro',max:1,d:'Unlocks the Flow meter: crits and parries charge a lyric super move',boss:'estudio'}];
const spellSkill=i=>SKILLS.find(s=>s.spell===i).id;
const SPELLS=[['Preterite Bolt',8,'pvi','Preterite vs. imperfect'],['Grammar Wave',12,'gram','Grammar · hits all'],['Subjunctive Shield',6,'gram','Grammar · halves damage'],['Xolo Bubble',10,'vocab','Vocab · heals party'],['Sharp Ear',9,'listen','Listening · hits all']];
const TROPHIES={
 first:['bronze','First Battle','Win your first battle.'],
 crit:['bronze','Perfect Accent','Land a critical hit.'],
 parry:['bronze','Reflexes','Parry an enemy attack.'],
 parry15:['silver','The Wall','Parry 15 attacks.'],
 combo:['bronze','On Fire','Answer 8 in a row correctly.'],
 lvl5:['bronze','Promoted','Reach level 5.'],
 lvl10:['silver','Tech Sergeant','Reach level 10.'],
 rich:['bronze','Money in Your Pocket','Carry 500 pesos.'],
 gear:['silver','Fully Equipped','Own every piece of gear.'],
 skill:['bronze','New Move','Learn your first skill.'],
 chests:['silver','Treasure Hunter','Open every chest in town.'],
 base:['silver','Successful Restart','Defeat The Downed Server.'],
 estudio:['silver','Song Finished','Defeat The Sleepless Night.'],
 iglesia:['silver','Peace in the Soul','Defeat The Silence.'],
 casa:['silver','Welcome, Son','Defeat The Nerves.'],
 medellin:['gold','Beyond the Horizon','Defeat The Forgetting.'],
 platinum:['platinum','Bilingual','Earn every other trophy.']
};
const TIERC={bronze:['#f0b183','#8a4f24'],silver:['#f6f9ff','#8d9bb5'],gold:['#ffe28a','#b8860b'],platinum:['#e8fbff','#6fb2d6']};
const INTRO=[
 ['Xolo','¡Quiubo, parce! Soy Xolo, tu ajolote de confianza.','What\'s up, buddy! I\'m Xolo, your trusty axolotl.','hype'],
 ['Xolo','Tenemos un problema. El Olvido se está comiendo las palabras.','We have a problem. The Forgetting is eating the words.','miss'],
 ['Xolo','Si no las recuperamos, vas a llegar a Medellín sin poder hablar con la familia de Emily.','If we don\'t win them back, you\'ll reach Medellín unable to talk with Emily\'s family.','chill'],
 ['Empathik','Entonces vamos. ¿Por dónde empezamos?','Then let\'s go. Where do we start?'],
 ['Xolo','Por la base. Cada verbo que conjugues bien es un golpe. Cada tilde perfecta, un crítico.','At the base. Every verb you conjugate right is a hit. Every perfect accent is a critical.','hype'],
 ['Xolo','Y cuando te ataquen, responde rápido para hacer parry. ¡De una!','And when they attack, answer fast to parry. Let\'s go!','fire']];
const ENDING=[
 ['Empathik','El Olvido desapareció. Las palabras volvieron, una por una.','The Forgetting vanished. The words came back, one by one.'],
 ['Xolo','Mira, parce. El sol está tocando el horizonte.','Look, buddy. The sun is touching the horizon.','chill'],
 ['Empathik','Mañana conozco a sus tíos. Y voy a hablar con ellos en español.','Tomorrow I meet her uncles. And I\'m going to talk with them in Spanish.'],
 ['Xolo','Eso es. Y si se te olvida algo, aquí estoy. Siempre.','That\'s it. And if you forget something, I\'m right here. Always.','fire']];
const ROSA=[['¿Qué le regalo, mijo?','What can I get you, son?'],['A la orden. ¿Qué necesita?','At your service. What do you need?'],['Llévese un tinto, que está recién hecho.','Take a coffee, it\'s freshly made.']];
const ROSA_BUY=[['¡Que lo disfrute!','Enjoy it!'],['Con mucho gusto.','My pleasure.'],['Gracias, mijo. Que Dios lo bendiga.','Thank you, son. God bless you.']];

/* ===== audio: sfx and a small sequencer ===== */
let AC=null,NOISE=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return null;}}if(AC.state==='suspended')AC.resume();return AC;}
function noiseBuf(){if(!NOISE){const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;NOISE=b;}return NOISE;}
function osc(f,t,d,type,v,dest,cut,slide){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(0.015,d/3));g.gain.exponentialRampToValueAtTime(0.0001,t+d);let n=o;if(cut){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=cut;o.connect(fl);n=fl;}n.connect(g);g.connect(dest||AC.destination);o.start(t);o.stop(t+d+0.05);}
function nz(t,d,v,dest,hp){const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();s.buffer=noiseBuf();f.type=hp?'highpass':'bandpass';f.frequency.value=hp||1800;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);s.connect(f);f.connect(g);g.connect(dest||AC.destination);s.start(t);s.stop(t+d+0.02);}
const sfx=fn=>()=>{if(!AC)return;try{fn(AC.currentTime);}catch(e){}};
const SFX={
 move:sfx(t=>osc(1320,t,.04,'triangle',.022)),
 ok:sfx(t=>{osc(784,t,.08,'triangle',.06);osc(1175,t+.06,.14,'triangle',.05);}),
 back:sfx(t=>osc(520,t,.09,'triangle',.04,null,0,330)),
 bad:sfx(t=>osc(220,t,.24,'sawtooth',.05,null,900,110)),
 hit:sfx(t=>{nz(t,.18,.35);osc(160,t,.16,'square',.06,null,1200,60);}),
 crit:sfx(t=>{nz(t,.3,.45);osc(880,t,.08,'square',.05);osc(1760,t+.05,.22,'triangle',.06);osc(110,t,.3,'sawtooth',.08,null,800,40);}),
 heal:sfx(t=>[523,659,784,1047].forEach((f,i)=>osc(f,t+i*.07,.32,'sine',.05))),
 parry:sfx(t=>{osc(2093,t,.25,'square',.035,null,5000);osc(3136,t+.02,.32,'triangle',.05);nz(t,.06,.2,null,4000);}),
 magic:sfx(t=>{for(let i=0;i<8;i++)osc(600+i*180,t+i*.03,.26,'sine',.035);nz(t,.5,.12,null,3000);}),
 trophy:sfx(t=>[1568,2093,2637].forEach((f,i)=>osc(f,t+i*.09,.55,'sine',.05))),
 lvl:sfx(t=>[523,659,784,1047,784,1047].forEach((f,i)=>osc(f,t+i*.11,.24,'square',.035,null,3000))),
 start:sfx(t=>{[392,523,784,1047].forEach((f,i)=>osc(f,t+i*.05,.9,'sine',.05));nz(t,.8,.06,null,6000);}),
 step:sfx(t=>nz(t,.035,.035,null,2500)),
 swoosh:sfx(t=>{nz(t,.7,.28,null,700);osc(90,t,.6,'sawtooth',.06,null,600,40);}),
 fanfare:sfx(t=>{[[523,0],[659,.12],[784,.24],[1047,.4],[988,.64],[1047,.8],[1175,.96],[1319,1.14]].forEach(([f,d],i)=>osc(f,t+d,i===7?1.2:.14,'square',.042,null,2600));[262,330,392,523].forEach(f=>osc(f,t+1.14,1.4,'triangle',.035));})
};
const TRACKS={
 title:{bpm:68,prog:[[45,57,60,64],[41,57,60,65],[36,55,60,64],[43,55,59,62]],arp:[3,2,1,2,3,2,1,0],ev:2,pad:.034,arpv:.02,bass:0,dr:0},
 world:{bpm:96,prog:[[40,55,59,64],[36,55,60,64],[43,55,59,62],[38,54,57,62]],arp:[1,2,3,2,1,3,2,3],ev:2,pad:.028,arpv:.024,bass:.042,dr:1},
 battle:{bpm:150,prog:[[45,57,60,64],[45,57,60,64],[41,53,57,60],[43,55,59,62]],arp:[1,3,2,3,1,3,2,3,1,2,3,2,1,3,2,3],ev:1,pad:.018,arpv:.018,bass:.058,dr:2},
 boss:{bpm:162,prog:[[40,52,55,59],[40,52,55,58],[36,48,52,55],[38,50,54,57]],arp:[1,2,3,2,1,3,2,1,1,2,3,2,3,2,1,2],ev:1,pad:.022,arpv:.02,bass:.068,dr:3}
};
const MZ={name:null,want:null,iv:0,step:0,next:0,bus:null,tr:null};
const mtof=m=>440*Math.pow(2,(m-69)/12);
function musicOn(){return S?S.set.music:true;}
function music(name){MZ.want=name;if(!name||!musicOn()||!AC){stopMusic();return;}if(MZ.name===name)return;stopMusic();MZ.name=name;MZ.tr=TRACKS[name];MZ.step=0;MZ.next=AC.currentTime+.15;const b=AC.createGain();b.gain.setValueAtTime(0.0001,AC.currentTime);b.gain.linearRampToValueAtTime(.9,AC.currentTime+1.2);b.connect(AC.destination);MZ.bus=b;MZ.iv=setInterval(sched,25);}
function stopMusic(){clearInterval(MZ.iv);MZ.iv=0;const b=MZ.bus;MZ.bus=null;MZ.name=null;if(b&&AC){try{const t=AC.currentTime;b.gain.cancelScheduledValues(t);b.gain.setValueAtTime(b.gain.value,t);b.gain.linearRampToValueAtTime(0,t+.5);}catch(e){}setTimeout(()=>{try{b.disconnect();}catch(e){}},700);}}
function sched(){const tr=MZ.tr;if(!AC||!tr||!MZ.bus)return;const sp=60/tr.bpm/4;while(MZ.next<AC.currentTime+.2){try{playStep(MZ.step,MZ.next,sp,tr);}catch(e){}MZ.next+=sp;MZ.step++;}}
function playStep(i,t,sp,tr){const bus=MZ.bus,s=i%16,c=tr.prog[Math.floor(i/16)%tr.prog.length];
 if(s===0&&tr.pad)for(let k=1;k<4;k++)pad(mtof(c[k]),t,sp*16,tr.pad,bus);
 if(i%tr.ev===0){const j=(i/tr.ev)%tr.arp.length;osc(mtof(c[tr.arp[j]]+12),t,sp*tr.ev*.9,'triangle',tr.arpv,bus,4000);}
 if(tr.bass&&s%2===0)osc(mtof(c[0]),t,sp*1.8,'square',tr.bass,bus,520);
 if(tr.dr){if(s===0||s===8||(tr.dr>=2&&s===10))osc(150,t,.22,'sine',tr.dr>=2?.5:.28,bus,0,45);if(tr.dr>=2&&(s===4||s===12))nz(t,.16,.14,bus);if(s%2===1)nz(t,.04,tr.dr>=2?.05:.025,bus,7000);}
 // the battle track builds with you: a Racha of 3 doubles the hi-hats, 5+ or a full Flow meter brings in a high lead
 const h=musicHype();if(tr.dr>=2&&h){if(s%2===0)nz(t,.03,.035,bus,8000);if(h>=2&&s%2===0){const j=(s/2)%tr.arp.length;osc(mtof(c[tr.arp[j]]+24),t,sp*1.6,'square',.012,bus,5200);}}}
function musicHype(){if(typeof B==='undefined'||!B)return 0;const r=B.combo||0;return r>=5||B.flow>=100?2:r>=3?1:0;}
function pad(f,t,d,v,bus){const o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();o.type=o2.type='sawtooth';o.frequency.value=f;o2.frequency.value=f*1.004;fl.type='lowpass';fl.frequency.value=1100;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.3);g.gain.linearRampToValueAtTime(0.0001,t+d*1.02);o.connect(fl);o2.connect(fl);fl.connect(g);g.connect(bus);o.start(t);o2.start(t);o.stop(t+d+.1);o2.stop(t+d+.1);}
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume();});

/* ===== Spanish voice ===== */
function esVoice(){try{const vs=speechSynthesis.getVoices()||[];return vs.find(v=>/es[-_]CO/i.test(v.lang))||vs.find(v=>/es[-_](US|MX|419)/i.test(v.lang))||vs.find(v=>/^es/i.test(v.lang))||null;}catch(e){return null;}}
function speak(t){if(!S||!S.set.voice||!t||!window.speechSynthesis)return;const txt=String(t).replace(/<[^>]+>/g,'').replace(/…/g,'').trim();if(!txt)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);const v=esVoice();if(v){u.voice=v;u.lang=v.lang;}else u.lang='es-CO';u.rate=.95;speechSynthesis.speak(u);}catch(e){}}

/* ===== 3D engine ===== */
const G={ok:false,r:null,comp:null,rp:null,cam:null,scene:null,scenes:{},mode:'title',clock:0};
const TW=[];
const eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
// battles run faster unless the player turns Fast battles off in Settings
const battleSpd=()=>typeof B!=='undefined'&&B&&S&&S.set.fast!==false?.62:1;
const bwait=ms=>wait(ms*battleSpd());
function tween(dur,fn,ease=eio){dur*=battleSpd();return new Promise(res=>TW.push({t0:performance.now(),dur,fn,ease,res}));}
function runTweens(now){for(let i=TW.length-1;i>=0;i--){const w=TW[i],k=clamp((now-w.t0)/w.dur,0,1);try{w.fn(w.ease(k));}catch(e){}if(k>=1){TW.splice(i,1);w.res();}}}
const camK=()=>{const a=innerWidth/innerHeight;return a<1?clamp(1.15/a,1,2.3):1;};
const BS=()=>G.ok?G.scenes.battle:null;
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);

function init3D(){
  if(!window.THREE){document.body.classList.add('no3d');return;}
  try{
    const r=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:true,powerPreference:'high-performance'});
    r.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));r.setSize(innerWidth,innerHeight,false);
    G.r=r;G.cam=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,1400);
    r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
    G.scenes.title=buildTitle();G.scenes.town=buildTown();G.scenes.battle=buildBattle();
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(G.scenes.town)G.scenes.town.refresh();});
    if(THREE.EffectComposer&&THREE.RenderPass&&THREE.UnrealBloomPass&&THREE.ShaderPass){
      try{G.comp=new THREE.EffectComposer(r);G.rp=new THREE.RenderPass(G.scenes.title.scene,G.cam);G.comp.addPass(G.rp);G.bloom=new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.75,.5,.86);G.comp.addPass(G.bloom);}catch(e){G.comp=null;}
    }
    G.ok=true;setScene('title');
  }catch(e){console.warn('3D disabled',e);G.ok=false;document.body.classList.add('no3d');}
}
function setScene(m){G.mode=m;if(!G.ok)return;G.scene=G.scenes[m].scene;if(G.rp)G.rp.scene=G.scene;if(G.scenes[m].enter)G.scenes[m].enter();}
addEventListener('resize',()=>{if(!G.ok)return;G.r.setSize(innerWidth,innerHeight,false);G.cam.aspect=innerWidth/innerHeight;G.cam.updateProjectionMatrix();if(G.comp)G.comp.setSize(innerWidth,innerHeight);});

function skyMesh(c){
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{top:{value:new THREE.Color(c[0])},mid:{value:new THREE.Color(c[1])},bot:{value:new THREE.Color(c[2])}},
    vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform vec3 top;uniform vec3 mid;uniform vec3 bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.0?mix(mid,top,pow(clamp(h*2.4,0.0,1.0),0.6)):mix(mid,bot,clamp(-h*5.0,0.0,1.0));gl_FragColor=vec4(c,1.0);}'});
  const s=new THREE.Mesh(new THREE.SphereGeometry(700,32,16),m);s.renderOrder=-1;return s;
}
function glowTex(){if(G.gt)return G.gt;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);G.gt=new THREE.CanvasTexture(c);return G.gt;}
function glow(color,size,op=1){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));s.scale.set(size,size,1);return s;}
function std(color,o={}){return new THREE.MeshStandardMaterial({color,roughness:o.r??.45,metalness:o.m??.2,emissive:o.e??0x000000,emissiveIntensity:o.ei??1,flatShading:o.flat??true});}
const additive=(color,op=1)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
function dust(n,spread,h,color,size=.35){const g=new THREE.BufferGeometry(),a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(Math.random()-.5)*spread;a[i*3+1]=Math.random()*h-h/3;a[i*3+2]=6-Math.random()*spread*.7;}g.setAttribute('position',new THREE.BufferAttribute(a,3));
  const o=new THREE.Points(g,new THREE.PointsMaterial({color,size,map:glowTex(),transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}));
  return {obj:o,update(dt){for(let i=1;i<a.length;i+=3){a[i]+=dt*.8;if(a[i]>h*2/3)a[i]=-h/3;}g.attributes.position.needsUpdate=true;}};}

/* title: flowing light ribbons */
function buildTitle(){
  const scene=new THREE.Scene();scene.add(skyMesh([0x02040e,0x0d2a6b,0x01020a]));
  const ribbons=[],cols=[0x6fa8ff,0xa8d4ff,0x3de8ff,0xff9a4a];
  cols.forEach((c,i)=>{const geo=new THREE.PlaneGeometry(280,i===3?2:9-i*2.2,200,4);const m=new THREE.Mesh(geo,additive(c,i===3?.28:.2-i*.035));m.position.set(0,-7-i*1.4,-18-i*7);scene.add(m);ribbons.push({m,base:Float32Array.from(geo.attributes.position.array),ph:i*1.7});});
  const d=dust(420,160,60,0xbcd7ff,.3);scene.add(d.obj);
  const sun=glow(0xff8a3d,140,.45);sun.position.set(0,-34,-140);scene.add(sun);
  return {scene,update(dt,t){G.cam.position.set(Math.sin(t*.05)*4,2,40);G.cam.lookAt(0,-4,0);
    for(const r of ribbons){const p=r.m.geometry.attributes.position,a=p.array;for(let k=0;k<a.length;k+=3){const x=r.base[k],y=r.base[k+1];a[k+1]=y+Math.sin(x*.032+t*.5+r.ph)*6+Math.sin(x*.011-t*.23)*5;a[k+2]=Math.cos(x*.02+t*.35+r.ph)*6+y*.6;}p.needsUpdate=true;}
    d.update(dt);}};
}

/* town: a walkable low-poly barrio at dusk, laid out on a tile grid (x east, y south; one tile = TT world units) */
function hash2(x,y){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296;}
const TT=2,MW=40,MH=34,TOWN_START={x:20,y:17,dir:'up'};
// face 1: door on the south wall, entered walking north; face -1: door on the north wall
const BUILD=[
 {id:'base',r:0,n:'La Base',en:'Help desk and hangar',x0:3,y0:3,x1:9,y1:7,door:[6,7],face:1,style:'hangar'},
 {id:'estudio',r:1,n:'El Estudio',en:'The late-night studio',x0:30,y0:3,x1:36,y1:7,door:[33,7],face:1,style:'studio'},
 {id:'iglesia',r:2,n:'La Iglesia',en:'Sunday Liturgy',x0:3,y0:24,x1:9,y1:30,door:[6,24],face:-1,style:'church'},
 {id:'casa',r:3,n:'Casa de los Papás',en:'Her parents\' house',x0:30,y0:25,x1:36,y1:30,door:[33,25],face:-1,style:'house'},
 {id:'medellin',r:4,n:'Terminal · Medellín',en:'Flights to Medellín',x0:17,y0:3,x1:23,y1:7,door:[20,7],face:1,style:'terminal'},
 {id:'tienda',n:'Tienda de Doña Rosa',en:'Items and gear',x0:12,y0:10,x1:15,y1:12,door:[14,12],face:1,style:'shop'},
 {id:'clinica',n:'La Clínica',en:'Review missed answers',x0:24,y0:10,x1:27,y1:12,door:[25,12],face:1,style:'clinic'}
];
const GRASS=[[11,3,16,8,0],[24,3,29,8,1],[11,21,17,30,2],[22,21,28,30,3],[30,18,37,22,4]];
const ROADS=[[2,16,37,16],[20,8,20,31],[6,8,6,15],[33,8,33,15],[6,17,6,23],[33,17,33,24],[14,13,14,15],[25,13,25,15]];
const PLAZA=[17,13,23,19],FOUNTAIN=[18,18],CART=[22,14];
// treasure chests: one hidden in each patch of tall grass, a few in quiet corners
const CHESTS=[
 {id:'c0',x:12,y:4,pesos:60,items:{tinto:2}},{id:'c1',x:28,y:4,sp:1},{id:'c2',x:12,y:29,pesos:80,items:{arepa:2}},{id:'c3',x:27,y:29,sp:1},
 {id:'c4',x:36,y:19,pesos:200,items:{vela:1}},{id:'c5',x:3,y:12,pesos:40,items:{panela:1}},{id:'c6',x:36,y:13,gear:'karaoke'},
 {id:'c7',x:3,y:20,sp:1},{id:'c8',x:37,y:30,pesos:120,items:{arepa:1,panela:1}}];
const NPCS=[
 {id:'ruiz',n:'Sargento Ruiz',x:9,y:10,topic:'af',shirt:0x4b5d3a,skin:0x8d5a3b,hair:0x1a1410,hat:0x3d4a2e,hi:[['¡Firmes, aviador! Aquí en la base hablamos claro.','At attention, airman! Here on base we speak clearly.']]},
 {id:'kevin',n:'Kevin el DJ',x:31,y:10,topic:'music',shirt:0x2b1d4a,skin:0xc68e64,hair:0x2a1a12,hat:0xb07bff,hi:[['¡Qué más, parce! ¿Grabamos algo hoy?','What\'s up, buddy! Are we recording something today?']]},
 {id:'elias',n:'Padre Elías',x:9,y:22,topic:'faith',shirt:0x15171d,skin:0xe0b494,hair:0x8a8a8a,hat:null,hi:[['Que Dios lo bendiga, hijo. Bienvenido.','God bless you, son. Welcome.']]},
 {id:'emily',n:'Emily',x:35,y:23,topic:'fam',shirt:0xd96a8a,skin:0xd8a27c,hair:0x2b1a10,hat:null,hi:[['¡Mi amor! Mis papás nos esperan el domingo.','My love! My parents are expecting us on Sunday.']]},
 {id:'carmen',n:'Abuela Carmen',x:18,y:15,topic:'fam',shirt:0x7d5ba6,skin:0xb98563,hair:0xd8d8d8,hat:null,hi:[['¡Ay, mijo, qué gusto verlo! ¿Ya comió?','Oh, son, how nice to see you! Have you eaten yet?']]},
 {id:'andres',n:'Andrés',x:22,y:17,topic:'you',shirt:0xe0a030,skin:0x9a6544,hair:0x120c08,hat:0x1d5fa8,hi:[['¡Quiubo, parce! ¿Todo bien o qué?','Hey, buddy! All good or what?']]},
 {id:'jairo',n:'Don Jairo',x:23,y:9,topic:'core',shirt:0xf2f2f2,skin:0xc0835a,hair:0x3a3a3a,hat:0xc9a24a,hi:[['¿Pa\' dónde va, joven? Yo lo llevo.','Where are you headed, young man? I\'ll take you.']]}
];
function makeTownMap(){
  const m=Array.from({length:MH},()=>Array(MW).fill('.')),z=Array.from({length:MH},()=>Array(MW).fill(-1));
  const fill=(x0,y0,x1,y1,c)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)m[y][x]=c;};
  fill(0,0,MW-1,1,'#');fill(0,MH-2,MW-1,MH-1,'#');fill(0,0,1,MH-1,'#');fill(MW-2,0,MW-1,MH-1,'#');
  GRASS.forEach(([x0,y0,x1,y1,r])=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){m[y][x]=',';z[y][x]=r;}});
  fill(...PLAZA,'=');ROADS.forEach(r=>fill(...r,'='));
  BUILD.forEach(b=>{fill(b.x0,b.y0,b.x1,b.y1,'B');m[b.door[1]][b.door[0]]='D';});
  m[FOUNTAIN[1]][FOUNTAIN[0]]='F';m[CART[1]][CART[0]]='C';CHESTS.forEach(c=>{m[c.y][c.x]='T';});
  const keep=new Set([...NPCS,...CHESTS.flatMap(c=>[{x:c.x,y:c.y+1},{x:c.x,y:c.y-1},{x:c.x+1,y:c.y},{x:c.x-1,y:c.y}])].map(n=>n.y*MW+n.x));
  for(let y=2;y<MH-2;y++)for(let x=2;x<MW-2;x++){if(m[y][x]!=='.'||keep.has(y*MW+x))continue;let near=false;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const c=m[y+dy][x+dx];if(c==='='||c==='D'||c==='C'||c==='F')near=true;}
    if(!near&&hash2(x*7,y*13)<.08)m[y][x]='#';}
  return {m,z};}
const TMAP=makeTownMap(),TM=TMAP.m,TZ=TMAP.z;

function lerpAngle(a,b,k){let d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;return a+d*Math.min(1,k);}
function labelTexture(top,bottom,accent){const c=document.createElement('canvas');c.width=640;c.height=180;const x=c.getContext('2d');
  x.fillStyle='rgba(6,11,26,.82)';x.strokeStyle=accent;x.lineWidth=5;const r=26;x.beginPath();x.moveTo(r,8);x.arcTo(632,8,632,172,r);x.arcTo(632,172,8,172,r);x.arcTo(8,172,8,8,r);x.arcTo(8,8,632,8,r);x.closePath();x.fill();x.stroke();
  x.textAlign='center';let fs=62;x.font=`700 ${fs}px Cinzel, Georgia, serif`;while(x.measureText(top).width>590&&fs>30){fs-=2;x.font=`700 ${fs}px Cinzel, Georgia, serif`;}
  x.fillStyle='#ffffff';x.fillText(top,320,88);x.font='600 40px Rajdhani, "Segoe UI", sans-serif';x.fillStyle=accent;x.fillText(bottom,320,146);
  const t=new THREE.CanvasTexture(c);return t;}
function markTexture(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#ffd34d';x.beginPath();x.arc(64,64,52,0,Math.PI*2);x.fill();x.lineWidth=8;x.strokeStyle='#3b2a00';x.stroke();x.fillStyle='#1a1300';x.font='900 84px Cinzel, Georgia, serif';x.textAlign='center';x.fillText('!',64,94);return new THREE.CanvasTexture(c);}
function shadowed(o){o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});return o;}
function buildPerson(o){
  const g=new THREE.Group(),skin=std(o.skin,{flat:false,r:.6}),shirt=std(o.shirt,{r:.7}),pants=std(0x2a3346,{r:.8});
  [-1,1].forEach(s=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.22,.2,1.3,8),pants);l.position.set(s*.25,.65,0);g.add(l);
    const a=new THREE.Mesh(new THREE.CylinderGeometry(.17,.15,1.3,8),shirt);a.position.set(s*.72,2.05,0);a.rotation.z=s*.1;g.add(a);
    const e=new THREE.Mesh(new THREE.SphereGeometry(.06,6,6),new THREE.MeshBasicMaterial({color:0x111111}));e.position.set(s*.16,3.25,.42);g.add(e);});
  const t=new THREE.Mesh(new THREE.CylinderGeometry(.55,.62,1.5,10),shirt);t.position.y=2.05;g.add(t);
  const h=new THREE.Mesh(new THREE.SphereGeometry(.45,14,12),skin);h.position.y=3.2;g.add(h);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.48,14,10,0,Math.PI*2,0,Math.PI*.5),std(o.hair,{r:.9,flat:false}));hair.position.set(0,3.27,-.04);g.add(hair);
  if(o.hat){const hm=std(o.hat,{r:.6});const top=new THREE.Mesh(new THREE.CylinderGeometry(.46,.5,.32,12),hm);top.position.y=3.62;g.add(top);const brim=new THREE.Mesh(new THREE.CylinderGeometry(.72,.72,.05,16),hm);brim.position.y=3.47;g.add(brim);}
  g.scale.setScalar(.55);return shadowed(g);}
function addWindows(g,w,d,ys,cols,doorX,color){const mat=new THREE.MeshBasicMaterial({color});
  ys.forEach(y=>{for(let c=0;c<cols;c++){const x=-w/2+(c+.5)*w/cols;if(Math.abs(x-doorX)<1.1&&y<2.8)continue;const p=new THREE.Mesh(new THREE.PlaneGeometry(.6,.75),mat);p.position.set(x,y,d/2+.02);g.add(p);}});}
function mkBuilding(b){
  const g=new THREE.Group(),w=(b.x1-b.x0+1)*TT-.3,d=(b.y1-b.y0+1)*TT-.3,cx=(b.x0+b.x1)/2*TT,cz=(b.y0+b.y1)/2*TT;
  g.position.set(cx,0,cz);if(b.face<0)g.rotation.y=Math.PI;const doorX=(b.door[0]*TT-cx)*(b.face<0?-1:1);
  const box=(bw,bh,bd,col,o={})=>{const m=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),o.mat||std(col,{r:o.r??.85,m:o.m??0,flat:false}));g.add(m);return m;};
  const glowMat=c=>new THREE.MeshBasicMaterial({color:c});let top=3.4;
  switch(b.style){
    case 'hangar':{box(w,3.4,d,0x8a93a3).position.y=1.7;const rf=box(w+.4,.35,d+.4,0x5a6474);rf.position.y=3.55;
      const band=box(w+.02,.4,d+.02,0x1d5fa8);band.position.y=2.9;
      for(let i=0;i<6;i++){const s=new THREE.Mesh(new THREE.PlaneGeometry(.5,1.6),new THREE.MeshBasicMaterial({color:i%2?0x1a1a1a:0xf2c230}));s.position.set(-w/2+1.2+i*.5,1.2,d/2+.02);g.add(s);}
      const mast=box(.12,3,.12,0x30343c);mast.position.set(w/2-.6,5.1,-d/2+.6);const led=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),glowMat(0xff3b3b));led.position.set(w/2-.6,6.7,-d/2+.6);g.add(led);b.blink=led;
      addWindows(g,w,d,[2.3],5,doorX,0xffd9a0);top=4.2;break;}
    case 'studio':{box(w,4,d,0x2b2342).position.y=2;const par=box(w+.2,.3,d+.2,0x1c1730);par.position.y=4.1;
      [[w+.06,.12,.08,0,3.85,d/2+.02],[w+.06,.12,.08,0,.4,d/2+.02]].forEach(([a,h2,c,x,y,z])=>{const n=new THREE.Mesh(new THREE.BoxGeometry(a,h2,c),glowMat(0xb07bff));n.position.set(x,y,z);g.add(n);});
      const disc=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.08,28),std(0x0b0b10,{r:.3,m:.4}));disc.rotation.x=Math.PI/2;disc.position.set(-w/4,2.5,d/2+.06);g.add(disc);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.06,8,40),glowMat(0x3de8ff));ring.position.set(-w/4,2.5,d/2+.1);g.add(ring);b.spin=disc;
      addWindows(g,w,d,[3.1],4,doorX,0xb07bff);top=4.6;break;}
    case 'church':{box(w,4.2,d,0xeee6d6).position.y=2.1;const rf=box(w+.3,.3,d+.3,0xc9bfae);rf.position.y=4.35;
      const drum=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.7,1.6,18),std(0xeee6d6,{flat:false,r:.85}));drum.position.y=5.2;g.add(drum);
      const dome=new THREE.Mesh(new THREE.SphereGeometry(1.8,20,16),std(0x2f63c0,{m:.5,r:.3,flat:false}));dome.scale.y=1.25;dome.position.y=6.6;g.add(dome);
      const tip=new THREE.Mesh(new THREE.ConeGeometry(.45,1.1,12),std(0xd4a83a,{m:.8,r:.25}));tip.position.y=8.9;g.add(tip);
      const gold=std(0xffd27a,{m:.8,r:.2,e:0x6a4a10});[[.12,1.6,.12,0,10.1],[.9,.12,.12,0,10.35],[.6,.1,.12,0,9.95],[.5,.1,.12,0,9.62]].forEach(([a,h2,c,x,y],i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a,h2,c),gold);m.position.set(x,y,0);if(i===3)m.rotation.z=-.35;g.add(m);});
      const arch=glowMat(0xffc97a);for(let i=0;i<4;i++){const x=-w/2+(i+.5)*w/4;if(Math.abs(x-doorX)<1.1)continue;const p=new THREE.Mesh(new THREE.PlaneGeometry(.55,1.4),arch);p.position.set(x,2.6,d/2+.02);g.add(p);const c=new THREE.Mesh(new THREE.CircleGeometry(.275,12,0,Math.PI),arch);c.position.set(x,3.3,d/2+.02);g.add(c);}
      top=10.6;break;}
    case 'house':{box(w,3.2,d,0xf3d6b0).position.y=1.6;const r=Math.max(w,d)*.72;const roof=new THREE.Mesh(new THREE.ConeGeometry(r,2.4,4),std(0xb4532a,{r:.8}));roof.rotation.y=Math.PI/4;roof.scale.set(w*1.1/(r*1.414),1,d*1.1/(r*1.414));roof.position.y=4.4;g.add(roof);
      const bal=box(w*.6,.12,.9,0x6b4a33);bal.position.set(0,2.35,d/2+.45);const rail=box(w*.6,.5,.06,0x3a2a1c);rail.position.set(0,2.65,d/2+.88);
      for(let i=0;i<5;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),std(i%2?0xe23d5a:0xffb02e,{flat:false}));f.position.set(-w*.25+i*w*.125,2.55,d/2+.78);g.add(f);}
      addWindows(g,w,d,[1.4],4,doorX,0xffd9a0);top=5.8;break;}
    case 'terminal':{const glass=new THREE.MeshStandardMaterial({color:0x6fa0c8,metalness:.7,roughness:.12,emissive:0x0d2a40,emissiveIntensity:1});box(w,3.6,d,0,{mat:glass}).position.y=1.8;
      const rf=box(w+.6,.3,d+.6,0xd8dde4);rf.position.y=3.75;
      const tw=new THREE.Mesh(new THREE.CylinderGeometry(.5,.6,6.5,12),std(0xd8dde4,{flat:false}));tw.position.set(w/2-1,3.25,-d/2+1);g.add(tw);
      const cab=new THREE.Mesh(new THREE.CylinderGeometry(1.1,.9,1,12),glowMat(0x7fe8ff));cab.position.set(w/2-1,7,-d/2+1);g.add(cab);
      const fin=box(.25,2.2,1.6,0xf2f4f8);fin.position.set(-w/2+1.2,4.9,-d/2+1);fin.rotation.z=.25;const st=box(.27,.4,1.62,0xd8283c);st.position.set(-w/2+1.42,5.4,-d/2+1);st.rotation.z=.25;
      for(let i=0;i<7;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.1,6,6),glowMat(i%2?0x7fe8ff:0xffffff));l.position.set(-w/2+.5+i*(w-1)/6,.15,d/2+.6);g.add(l);}
      top=7.8;break;}
    case 'shop':{box(w,2.8,d,0xf5c64a).position.y=1.4;const rf=box(w+.3,.25,d+.3,0x8a5a2b);rf.position.y=2.95;
      for(let i=0;i<8;i++){const a=new THREE.Mesh(new THREE.BoxGeometry(w/8,.08,1.5),std(i%2?0xffffff:0xe2572b,{r:.7}));a.position.set(-w/2+(i+.5)*w/8,2.45,d/2+.6);a.rotation.x=.35;g.add(a);}
      top=3.4;break;}
    case 'clinic':{box(w,3.2,d,0xf2f5f7).position.y=1.6;const rf=box(w+.3,.25,d+.3,0xc5ccd3);rf.position.y=3.3;
      const cm=glowMat(0x2ee68a);const v=new THREE.Mesh(new THREE.BoxGeometry(.35,1.1,.06),cm),h2=new THREE.Mesh(new THREE.BoxGeometry(1.1,.35,.06),cm);v.position.set(-w/4-.3,2.4,d/2+.04);h2.position.copy(v.position);g.add(v,h2);
      top=3.8;break;}}
  const frameMat=new THREE.MeshBasicMaterial({color:0xffd34d});const fr=new THREE.Mesh(new THREE.PlaneGeometry(1.5,2.35),frameMat);fr.position.set(doorX,1.17,d/2+.03);g.add(fr);
  const dr=new THREE.Mesh(new THREE.PlaneGeometry(1.2,2.1),new THREE.MeshBasicMaterial({color:0x140f0c}));dr.position.set(doorX,1.05,d/2+.05);g.add(dr);
  const mat=new THREE.Mesh(new THREE.BoxGeometry(1.6,.08,.9),std(0x5a4632,{r:.9}));mat.position.set(doorX,.04,d/2+.5);g.add(mat);
  shadowed(g);[fr,dr].forEach(m=>{m.castShadow=false;});
  const lab=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));lab.scale.set(7.5,2.1,1);lab.position.set(0,top+1.8,0);lab.renderOrder=5;g.add(lab);
  b.frameMat=frameMat;b.label=lab;b.labelKey='';return g;}

function buildTown(){
  const scene=new THREE.Scene();scene.add(skyMesh([0x101a44,0xff8f52,0x0a0712]));scene.fog=new THREE.Fog(0x4a3350,50,160);
  const CX=(MW-1)*TT/2,CZ=(MH-1)*TT/2;
  scene.add(new THREE.HemisphereLight(0x9fb4e8,0x3a2a20,.62));
  const sun=new THREE.DirectionalLight(0xffc08a,1.05);sun.position.set(CX-40,58,CZ+34);sun.target.position.set(CX,0,CZ);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-52,right:52,top:52,bottom:-52,near:1,far:200});sun.shadow.bias=-.0006;scene.add(sun,sun.target);
  const rim=new THREE.DirectionalLight(0x6a8cff,.35);rim.position.set(CX+40,24,CZ-50);scene.add(rim);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(MW*TT+80,MH*TT+80),std(0x3b6f37,{r:.95,flat:false}));ground.rotation.x=-Math.PI/2;ground.position.set(CX,0,CZ);ground.receiveShadow=true;scene.add(ground);
  const cells=t=>{const o=[];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(TM[y][x]===t)o.push([x,y]);return o;},dm=new THREE.Object3D(),col=new THREE.Color();
  // paving
  const roadC=cells('='),roads=new THREE.InstancedMesh(new THREE.BoxGeometry(TT,.12,TT),std(0xffffff,{r:.9}),roadC.length);
  const inPlaza=(x,y)=>x>=PLAZA[0]&&x<=PLAZA[2]&&y>=PLAZA[1]&&y<=PLAZA[3];
  roadC.forEach(([x,y],i)=>{dm.position.set(x*TT,.06,y*TT);dm.rotation.set(0,0,0);dm.scale.set(1,1,1);dm.updateMatrix();roads.setMatrixAt(i,dm.matrix);roads.setColorAt(i,col.set(inPlaza(x,y)?((x+y)%2?0x9c8b70:0x8f7f66):0x7d705d));});
  roads.receiveShadow=true;scene.add(roads);
  // tall grass, tinted by whether its region is open yet
  const grassC=cells(','),BL=6,grass=new THREE.InstancedMesh(new THREE.ConeGeometry(.17,1.1,4),std(0xffffff,{r:.8}),grassC.length*BL);
  grassC.forEach(([x,y],i)=>{for(let k=0;k<BL;k++){const j=i*BL+k;dm.position.set(x*TT+(hash2(j,3)-.5)*1.7,.5,y*TT+(hash2(j,5)-.5)*1.7);dm.rotation.set((hash2(j,7)-.5)*.4,hash2(j,9)*6,(hash2(j,11)-.5)*.4);const s=.7+hash2(j,13)*.6;dm.scale.set(s,s,s);dm.updateMatrix();grass.setMatrixAt(j,dm.matrix);}});
  scene.add(grass);let grassKey='';
  const paintGrass=()=>{const u=S?S.unlocked:1;if(grassKey===String(u))return;grassKey=String(u);grassC.forEach(([x,y],i)=>{const open=TZ[y][x]<u;for(let k=0;k<BL;k++)grass.setColorAt(i*BL+k,col.set(open?(k%2?0x3f9a3c:0x4caf45):(k%2?0x4b3f60:0x5a4a6e)));});grass.instanceColor.needsUpdate=true;};
  // trees
  const treeC=cells('#'),canopy=new THREE.InstancedMesh(new THREE.ConeGeometry(1,2.6,7),std(0x24502e,{r:.9}),treeC.length*2),trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.18,.25,1.2,6),std(0x5a3d26,{r:.9}),treeC.length);
  treeC.forEach(([x,y],i)=>{const s=.85+hash2(x,y*3)*.5,ox=(hash2(x*5,y)-.5)*.5,oz=(hash2(x,y*5)-.5)*.5;dm.rotation.set(0,hash2(x*3,y)*6,0);
    dm.position.set(x*TT+ox,.6*s,y*TT+oz);dm.scale.set(s,s,s);dm.updateMatrix();trunk.setMatrixAt(i,dm.matrix);
    dm.position.set(x*TT+ox,1.9*s,y*TT+oz);dm.updateMatrix();canopy.setMatrixAt(i*2,dm.matrix);canopy.setColorAt(i*2,col.set(hash2(x,y)<.5?0x24502e:0x2d5d34));
    dm.position.set(x*TT+ox,3*s,y*TT+oz);dm.scale.set(s*.72,s*.8,s*.72);dm.updateMatrix();canopy.setMatrixAt(i*2+1,dm.matrix);canopy.setColorAt(i*2+1,col.set(0x2f6a3a));});
  canopy.castShadow=trunk.castShadow=true;scene.add(canopy,trunk);
  // buildings
  BUILD.forEach(b=>scene.add(mkBuilding(b)));
  const chestM={},wood=std(0x7a4a26,{r:.8}),trim=std(0xd4a83a,{m:.8,r:.3,e:0x3a2a08});
  CHESTS.forEach(c=>{const g=new THREE.Group(),body=new THREE.Mesh(new THREE.BoxGeometry(1.1,.6,.75),wood);body.position.y=.3;g.add(body);
    const band=new THREE.Mesh(new THREE.BoxGeometry(1.14,.12,.79),trim);band.position.y=.45;g.add(band);
    const lid=new THREE.Group(),lm=new THREE.Mesh(new THREE.BoxGeometry(1.12,.28,.77),wood);lm.position.set(0,.14,.385);lid.add(lm);const lt=new THREE.Mesh(new THREE.BoxGeometry(1.14,.06,.79),trim);lt.position.set(0,.29,.385);lid.add(lt);
    lid.position.set(0,.6,-.385);g.add(lid);const gl=glow(0xffd34d,2.6,.7);gl.position.y=.9;g.add(gl);
    g.position.set(c.x*TT,0,c.y*TT);g.rotation.y=hash2(c.x,c.y)*.6-.3;scene.add(shadowed(g));chestM[c.id]={lid,gl};});
  // fountain, tinto cart, street lamps
  const fx=FOUNTAIN[0]*TT,fz=FOUNTAIN[1]*TT;const fb=new THREE.Mesh(new THREE.CylinderGeometry(.95,1.05,.5,20),std(0xbfb3a0,{flat:false}));fb.position.set(fx,.25,fz);
  const water=new THREE.Mesh(new THREE.CylinderGeometry(.82,.82,.06,20),new THREE.MeshBasicMaterial({color:0x5fe8ff}));water.position.set(fx,.5,fz);
  const col1=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,1.4,10),std(0xd8cdb8,{flat:false}));col1.position.set(fx,1,fz);
  const bowl=new THREE.Mesh(new THREE.SphereGeometry(.38,14,8,0,Math.PI*2,Math.PI/2,Math.PI/2),std(0xd8cdb8,{flat:false}));bowl.position.set(fx,1.75,fz);scene.add(shadowed(fb),water,shadowed(col1),shadowed(bowl));
  const cx0=CART[0]*TT,cz0=CART[1]*TT,cart=new THREE.Group();const cb=new THREE.Mesh(new THREE.BoxGeometry(1.3,.9,.8),std(0x7a4a2a));cb.position.y=.75;cart.add(cb);
  const um=new THREE.Mesh(new THREE.ConeGeometry(1.2,.5,10),std(0xe2572b));um.position.y=2.35;cart.add(um);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1.5,6),std(0x333333));pole.position.y=1.5;cart.add(pole);
  [-1,1].forEach(s=>{const wh=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.1,12),std(0x222222));wh.rotation.x=Math.PI/2;wh.position.set(s*.45,.28,.42);cart.add(wh);});
  const cup=glow(0xffc97a,1.4,.8);cup.position.y=1.4;cart.add(cup);cart.position.set(cx0,0,cz0);scene.add(shadowed(cart));
  const lampSpots=[[16,12],[24,12],[16,20],[24,20],[5,15],[11,17],[29,15],[35,17],[19,9],[21,25],[19,29],[7,9],[32,9],[7,22],[32,23]];
  const lampMat=new THREE.MeshBasicMaterial({color:0xffd9a0}),postMat=std(0x24262c,{r:.6});
  lampSpots.forEach(([x,y])=>{if(TM[y]&&TM[y][x]!=='.'&&TM[y][x]!=='=')return;const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,2.8,6),postMat);p.position.set(x*TT+.7,1.4,y*TT+.7);p.castShadow=true;
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),lampMat);bulb.position.set(x*TT+.7,2.9,y*TT+.7);const gl=glow(0xffb070,3.2,.55);gl.position.copy(bulb.position);scene.add(p,bulb,gl);});
  // party and townsfolk
  const hero=buildHero();hero.scale.setScalar(.42);shadowed(hero);scene.add(hero);
  const xolo=buildXolo();xolo.scale.setScalar(.3);shadowed(xolo);scene.add(xolo);
  const people={},marks={},mkTex=markTexture();
  NPCS.forEach(n=>{const p=buildPerson(n);p.traverse(o=>{o.userData.npc=n.id;});scene.add(p);people[n.id]=p;
    const mk=new THREE.Sprite(new THREE.SpriteMaterial({map:mkTex,transparent:true,depthWrite:false}));mk.scale.set(.9,.9,1);mk.renderOrder=6;scene.add(mk);marks[n.id]=mk;});
  // gold trail and destination ring
  const dots=new THREE.InstancedMesh(new THREE.SphereGeometry(.17,8,6),new THREE.MeshBasicMaterial({color:0xffd34d}),400);dots.count=0;scene.add(dots);
  const goal=new THREE.Mesh(new THREE.TorusGeometry(.8,.09,8,32),new THREE.MeshBasicMaterial({color:0xffd34d}));goal.rotation.x=-Math.PI/2;goal.visible=false;scene.add(goal);
  const ray=new THREE.Raycaster(),plane=new THREE.Plane(V3(0,1,0),0),hit=V3(),look=V3(),want=V3();
  // footstep dust when running: a small pool of soft sprites
  const puffs=Array.from({length:28},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0xd8c4a0,transparent:true,opacity:0,depthWrite:false}));s.visible=false;scene.add(s);return {s,t:1};});let puffI=0;
  const api={scene,zoom:1,hero,xolo,
    puff(x,z){for(let k=0;k<2;k++){const p=puffs[puffI++%puffs.length];p.t=0;p.s.visible=true;p.s.position.set(x+(Math.random()-.5)*.6,.25,z+(Math.random()-.5)*.6);}},
    setTrail(path,target){dots.count=0;goal.visible=false;if(!path)return;path.forEach(([x,y],i)=>{if(i>=400)return;dm.position.set(x*TT,.25,y*TT);dm.rotation.set(0,0,0);dm.scale.set(1,1,1);dm.updateMatrix();dots.setMatrixAt(i,dm.matrix);});dots.count=Math.min(400,path.length);dots.instanceMatrix.needsUpdate=true;
      if(target){goal.visible=true;goal.position.set(target.x*TT,.2,target.y*TT);}},
    refresh(){paintGrass();CHESTS.forEach(c=>{const o=!!(S&&S.chests&&S.chests[c.id]),m=chestM[c.id];m.lid.rotation.x=o?-1.9:0;m.gl.visible=!o;});BUILD.forEach(b=>{let top=b.n,bot=b.en,acc='#ffd34d';
        if(b.r!=null){const R=REGIONS[b.r];if(!S||b.r>=S.unlocked){bot='Locked';acc='#8a93a8';}else if(S.cleared[R.id]){bot='Cleared · '+b.en;acc='#62f5a5';}else{bot=`Region ${b.r+1} · ${b.en}`;acc='#'+R.accent.toString(16).padStart(6,'0');}}
        else if(b.id==='clinica'&&S){const n=dueWounds().length;if(n){bot=`${n} wound${n>1?'s':''} to treat`;acc='#ff7d8c';}}
        const key=top+bot+acc+(document.fonts&&document.fonts.status);if(key===b.labelKey)return;b.labelKey=key;if(b.label.material.map)b.label.material.map.dispose();b.label.material.map=labelTexture(top,bot,acc);b.label.material.needsUpdate=true;b.frameMat.color.set(acc);});},
    pick(px,py){ray.setFromCamera(new THREE.Vector2(px/innerWidth*2-1,-(py/innerHeight)*2+1),G.cam);
      const h=ray.intersectObjects(Object.values(people),true)[0];if(h&&h.object.userData.npc)return {npc:h.object.userData.npc};
      if(!ray.ray.intersectPlane(plane,hit))return null;return {x:Math.round(hit.x/TT),y:Math.round(hit.z/TT)};},
    enter(){const p=hero.position;p.set(P.x*TT,0,P.y*TT);xolo.position.set(XO.x*TT,.9,XO.y*TT);const K=camK()*api.zoom;G.cam.position.set(p.x,16*K,p.z+14*K);look.set(p.x,1,p.z-1);G.cam.lookAt(look);api.refresh();},
    update(dt,t){
      const hx=(P.x+P.fx)*TT,hz=(P.y+P.fy)*TT,mv=Math.abs(P.fx)+Math.abs(P.fy);hero.position.set(hx,mv?Math.sin(mv*Math.PI)*.18:0,hz);
      hero.rotation.y=lerpAngle(hero.rotation.y,{up:Math.PI,down:0,left:-Math.PI/2,right:Math.PI/2}[P.dir],dt*14);
      want.set(XO.x*TT,.9+Math.sin(t*2.4)*.18,XO.y*TT);xolo.position.lerp(want,1-Math.exp(-dt*7));xolo.rotation.y=lerpAngle(xolo.rotation.y,Math.atan2(hx-xolo.position.x,hz-xolo.position.z),dt*8);
      NPCS.forEach(n=>{const s=NPCST[n.id],p=people[n.id];if(!s)return;p.position.set((s.x+s.fx)*TT,0,(s.y+s.fy)*TT);p.rotation.y=lerpAngle(p.rotation.y,{up:Math.PI,down:0,left:-Math.PI/2,right:Math.PI/2}[s.dir]||0,dt*10);
        const mk=marks[n.id];mk.visible=!!S&&!BUSY&&npcHasLesson(n.id);mk.position.set(p.position.x,2.7+Math.sin(t*3+n.x)*.12,p.position.z);});
      BUILD.forEach(b=>{if(b.blink)b.blink.visible=Math.floor(t*1.5)%2===0;if(b.spin)b.spin.rotation.y+=dt*2;});
      puffs.forEach(p=>{if(!p.s.visible)return;p.t+=dt*1.8;if(p.t>=1){p.s.visible=false;return;}const s=.6+p.t*1.4;p.s.scale.set(s,s,1);p.s.position.y+=dt*.6;p.s.material.opacity=.55*(1-p.t);});
      water.rotation.y+=dt*.5;goal.rotation.z+=dt*1.5;goal.scale.setScalar(1+Math.sin(t*4)*.08);
      const K=api.zoom*camK();want.set(hx,16*K,hz+14*K);G.cam.position.lerp(want,1-Math.exp(-dt*4));look.lerp(V3(hx,1,hz-1),1-Math.exp(-dt*5));G.cam.lookAt(look);}};
  return api;}

/* battle: an arena ring, the party on the left, foes on the right */
function buildHero(){
  const g=new THREE.Group(),hood=std(0x2a3550,{r:.75}),trim=std(0x3de8ff,{e:0x3de8ff,ei:1.4});
  [-1,1].forEach(s=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.32,.28,1.8,8),std(0x1f2a3d,{r:.8}));l.position.set(s*.38,.9,0);g.add(l);
    const sh=new THREE.Mesh(new THREE.BoxGeometry(.5,.3,.85),std(0xe8ecf2));sh.position.set(s*.38,.15,.12);g.add(sh);
    const a=new THREE.Mesh(new THREE.CylinderGeometry(.25,.22,1.7,8),hood);a.position.set(s*1.08,2.85,0);a.rotation.z=s*.14;g.add(a);});
  const t=new THREE.Mesh(new THREE.CylinderGeometry(.85,.98,2.1,10),hood);t.position.y=2.85;g.add(t);
  [-1,1].forEach(s=>{const d=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.7,4),std(0xe8ecf2));d.position.set(s*.2,3.15,.86);g.add(d);});
  const h=new THREE.Mesh(new THREE.SphereGeometry(.88,14,12),hood);h.position.y=4.38;h.scale.y=1.08;g.add(h);
  const face=new THREE.Mesh(new THREE.SphereGeometry(.6,12,10),new THREE.MeshBasicMaterial({color:0x04060b}));face.position.set(0,4.3,.45);face.scale.set(1,1.1,.6);g.add(face);
  [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.07,6,6),new THREE.MeshBasicMaterial({color:0x8ff6ff}));e.position.set(s*.2,4.38,.8);g.add(e);
    const cup=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.26,12),trim);cup.rotation.z=Math.PI/2;cup.position.set(s*.94,4.4,0);g.add(cup);});
  const band=new THREE.Mesh(new THREE.TorusGeometry(.94,.08,6,24,Math.PI),trim);band.position.y=4.4;g.add(band);
  const mic=new THREE.Group();const hd=new THREE.Mesh(new THREE.CylinderGeometry(.1,.08,1.1,8),std(0x222a38,{m:.6}));mic.add(hd);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),std(0xc8d0de,{m:.9,r:.25,e:0x3de8ff,ei:.4}));ball.position.y=.62;mic.add(ball);
  const mg=glow(0x3de8ff,2.4,.8);mg.position.y=.62;mic.add(mg);mic.position.set(1.2,2.05,.35);mic.rotation.x=.5;g.add(mic);
  // a charm hangs on the chest; its shape changes with what's equipped
  const charm=new THREE.Group();charm.position.set(0,3.05,.95);g.add(charm);
  g.userData={hood,trim,ball:ball.material,mg,charm,cups:g.children.filter(m=>m.material===trim&&m.geometry.type==='CylinderGeometry')};
  return g;
}
const LOOK={body:{sudadera:0x15171c,chaqueta:0x3d5f8f,ruana:0x8c3b26},mic:{karaoke:[0xc8d0de,0x3de8ff],condenser:[0x2a2f3a,0x9fb4ff],dorado:[0xf0cf7a,0xffc94a]}};
function gearLook(hero){const u=hero&&hero.userData;if(!u||!u.hood||!S)return;const e=S.equip||{};
  u.hood.color.setHex(LOOK.body[e.body]||0x2a3550);
  const m=LOOK.mic[e.audio]||LOOK.mic.karaoke;u.ball.color.setHex(m[0]);u.ball.emissive.setHex(m[1]);u.ball.emissiveIntensity=e.audio==='dorado'?.9:.4;u.ball.metalness=e.audio==='condenser'?.4:.9;u.mg.material.color.setHex(m[1]);
  // studio headphones swap the cyan trim for glossy white cups
  const studio=e.audio==='audifonos';u.trim.color.setHex(studio?0xf2f5fa:0x3de8ff);u.trim.emissive.setHex(studio?0x8ab6ff:0x3de8ff);u.trim.emissiveIntensity=studio?.5:1.4;u.cups.forEach(c=>c.scale.set(studio?1.25:1,studio?1.3:1,studio?1.25:1));
  while(u.charm.children.length)u.charm.remove(u.charm.children[0]);const c=e.charm;
  if(c==='icono'){const p=new THREE.Mesh(new THREE.BoxGeometry(.32,.42,.06),std(0x2b6cff,{e:0x2b6cff,ei:.6}));const f=new THREE.Mesh(new THREE.BoxGeometry(.38,.48,.04),std(0xf0cf7a,{m:.8}));f.position.z=-.02;u.charm.add(f,p);}
  else if(c==='velab'){const w=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.42,8),std(0xfff3d6));const fl=glow(0xffa53a,.9,.95);fl.position.y=.34;u.charm.add(w,fl);}
  else if(c==='cruz'){const mat=std(0xdfe6ef,{m:.95,r:.2,e:0x8ab6ff,ei:.25});const v=new THREE.Mesh(new THREE.BoxGeometry(.1,.5,.06),mat),h=new THREE.Mesh(new THREE.BoxGeometry(.32,.1,.06),mat);h.position.y=.08;u.charm.add(v,h);}}
function gearLookAll(){if(!G.ok)return;gearLook(G.scenes.town&&G.scenes.town.hero);gearLook(G.scenes.battle&&G.scenes.battle.hero);}
function buildXolo(){
  const g=new THREE.Group(),skin=std(0xaab8c8,{flat:false,r:.55}),gl=std(0x3de8ff,{e:0x3de8ff,ei:1.3});
  const body=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),skin);body.scale.set(.9,.75,1.3);g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.95,16,12),skin);head.position.set(0,.5,1.25);head.scale.set(1.2,.9,1);g.add(head);
  [-1,1].forEach(s=>{for(let k=0;k<3;k++){const c=new THREE.Mesh(new THREE.ConeGeometry(.15,1.05,5),gl);c.position.set(s*1.1,.75-k*.32,1.1);c.rotation.z=s*(-1.15+k*.38);g.add(c);}
    const e=new THREE.Mesh(new THREE.SphereGeometry(.11,8,6),new THREE.MeshBasicMaterial({color:0x0b1520}));e.position.set(s*.38,.62,2.12);g.add(e);});
  const tail=new THREE.Mesh(new THREE.ConeGeometry(.45,1.8,6),skin);tail.rotation.x=-Math.PI/2;tail.position.set(0,0,-1.9);g.add(tail);
  const ph=new THREE.Mesh(new THREE.TorusGeometry(.75,.09,6,20),gl);ph.position.set(0,.05,.75);g.add(ph);
  g.add(glow(0x3de8ff,4,.14));return g;
}
function buildFoe(d){
  const c=d.color,g=new THREE.Group(),mat=std(c,{e:c,ei:.35,m:.5,r:.3});let core;const M=geo=>new THREE.Mesh(geo,mat);
  switch(d.shape){
    case 'tetra':core=M(new THREE.TetrahedronGeometry(2.3));break;
    case 'box':core=M(new THREE.BoxGeometry(2.8,2.8,2.8));break;
    case 'monolith':core=M(new THREE.BoxGeometry(2.6,6.4,1.2));break;
    case 'ico':core=M(new THREE.IcosahedronGeometry(2.3,0));break;
    case 'torus':core=M(new THREE.TorusGeometry(1.8,.6,10,28));break;
    case 'octa':core=M(new THREE.OctahedronGeometry(2.4,0));break;
    case 'dodeca':core=M(new THREE.DodecahedronGeometry(2.3,0));break;
    case 'knot':core=M(new THREE.TorusKnotGeometry(1.5,.45,90,10));break;
    case 'twin':core=new THREE.Group();[-1,1].forEach(s=>{const m=M(new THREE.IcosahedronGeometry(1.3,1));m.position.x=s*1.7;core.add(m);});break;
    case 'crown':{core=new THREE.Group();const r=M(new THREE.TorusGeometry(2,.35,8,24));r.rotation.x=Math.PI/2;core.add(r);for(let i=0;i<7;i++){const a=i/7*Math.PI*2,k=M(new THREE.ConeGeometry(.45,2.4,5));k.position.set(Math.cos(a)*2,1.2,Math.sin(a)*2);core.add(k);}const o=M(new THREE.OctahedronGeometry(1,0));o.position.y=.4;core.add(o);break;}
    case 'ring':{core=new THREE.Group();const r=M(new THREE.TorusGeometry(2.8,.25,8,48));core.add(r);const r2=M(new THREE.TorusGeometry(2.2,.12,8,48));r2.rotation.y=Math.PI/2;core.add(r2);core.add(new THREE.Mesh(new THREE.SphereGeometry(1.1,16,12),new THREE.MeshBasicMaterial({color:0xfff2c4})));break;}
    case 'spikes':{core=new THREE.Group();core.add(M(new THREE.IcosahedronGeometry(1.8,0)));const p=(1+Math.sqrt(5))/2;[[-1,p,0],[1,p,0],[-1,-p,0],[1,-p,0],[0,-1,p],[0,1,p],[0,-1,-p],[0,1,-p],[p,0,-1],[p,0,1],[-p,0,-1],[-p,0,1]].forEach(v=>{const dir=V3(...v).normalize(),k=M(new THREE.ConeGeometry(.35,1.8,5));k.position.copy(dir.clone().multiplyScalar(2.2));k.quaternion.setFromUnitVectors(V3(0,1,0),dir);core.add(k);});break;}
    case 'eclipse':{core=new THREE.Group();core.add(new THREE.Mesh(new THREE.SphereGeometry(3,32,24),std(0x020204,{m:.9,r:.15,flat:false})));const cr=new THREE.Mesh(new THREE.TorusGeometry(3.35,.16,8,96),new THREE.MeshBasicMaterial({color:0xffb070}));core.add(cr);const c2=new THREE.Mesh(new THREE.TorusGeometry(4.4,.06,6,96),new THREE.MeshBasicMaterial({color:0xff6a2b}));c2.rotation.x=1.2;core.add(c2);core.add(glow(0xff6a2b,20,.9));break;}
  }
  g.add(core);
  if(core.isMesh)core.add(new THREE.LineSegments(new THREE.EdgesGeometry(core.geometry),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.35})));
  const shards=[];if(d.boss){for(let i=0;i<6;i++){const s=new THREE.Mesh(new THREE.TetrahedronGeometry(.45),std(c,{e:c,ei:1.4}));g.add(s);shards.push(s);}}
  const gl=glow(c,9,.45);g.add(gl);
  g.userData={core,mat,shards,gl};if(d.boss)g.scale.setScalar(1.5);return g;
}
function buildBattle(){
  const scene=new THREE.Scene(),sky=skyMesh([0x0b1b3d,0x3a6fd0,0x050912]);scene.add(sky);scene.fog=new THREE.Fog(0x0a0f22,70,280);
  scene.add(new THREE.HemisphereLight(0xa8c4ff,0x201018,.75));
  const key=new THREE.DirectionalLight(0xffe0c0,1.1);key.position.set(-20,40,30);scene.add(key);
  const pl=new THREE.PointLight(0x3de8ff,1.1,60);pl.position.set(12,12,-4);scene.add(pl);
  const floor=new THREE.Mesh(new THREE.CylinderGeometry(24,26,1.6,64),std(0x121a2e,{m:.45,r:.62,flat:false}));floor.position.y=-.8;scene.add(floor);
  const ringM=new THREE.MeshBasicMaterial({color:0x3de8ff}),ring=new THREE.Mesh(new THREE.TorusGeometry(23.4,.14,8,128),ringM);ring.rotation.x=Math.PI/2;ring.position.y=.02;scene.add(ring);
  const rune=new THREE.Mesh(new THREE.RingGeometry(13,13.25,96),new THREE.MeshBasicMaterial({color:0x3de8ff,transparent:true,opacity:.5,side:THREE.DoubleSide}));rune.rotation.x=-Math.PI/2;rune.position.y=.03;scene.add(rune);
  const rune2=new THREE.Mesh(new THREE.RingGeometry(6,6.12,6),new THREE.MeshBasicMaterial({color:0x3de8ff,transparent:true,opacity:.35,side:THREE.DoubleSide}));rune2.rotation.x=-Math.PI/2;rune2.position.y=.04;scene.add(rune2);
  const caps=[];for(let i=0;i<12;i++){const a=i/12*Math.PI*2,r=48+hash2(i,3)*14,h=8+hash2(i,9)*22;const p=new THREE.Mesh(new THREE.BoxGeometry(3,h,3),std(0x0e1424,{r:.6}));p.position.set(Math.cos(a)*r,h/2-1,Math.sin(a)*r);scene.add(p);const cm=new THREE.MeshBasicMaterial({color:0x3de8ff});const cap=new THREE.Mesh(new THREE.BoxGeometry(3.3,.4,3.3),cm);cap.position.set(p.position.x,h-1,p.position.z);scene.add(cap);caps.push(cm);}
  const d=dust(260,80,30,0xffffff,.3);scene.add(d.obj);
  const hero=buildHero(),xolo=buildXolo();scene.add(hero,xolo);
  const home={hero:V3(-8,0,4.5),xolo:V3(-10.5,2.2,-3.5)};
  const look=V3(0,1,0),want=V3(),wantLook=V3(0,1,0),foes=[],fx=[];
  const api={scene,hero,xolo,foes,fx,home,shot:null,shake:0,
    setup(reg,list){const u=sky.material.uniforms;u.top.value.set(reg.sky[0]);u.mid.value.set(reg.sky[1]);u.bot.value.set(reg.sky[2]);
      [ringM,rune.material,rune2.material,...caps].forEach(m=>m.color.set(reg.accent));pl.color.set(reg.accent);scene.fog.color.set(reg.sky[2]).lerp(new THREE.Color(reg.sky[1]),.25);
      foes.forEach(f=>scene.remove(f));foes.length=0;fx.forEach(e=>scene.remove(e.obj));fx.length=0;
      list.forEach((f,i)=>{const m=buildFoe(f);const n=list.length;m.position.set(n===1?9:8.5+i*2,f.boss?4.8:3,n===1?0:(i===0?-5.5:5.5));m.userData.home=m.position.clone();scene.add(m);foes.push(m);});
      hero.position.copy(home.hero);hero.rotation.set(0,Math.PI/2,0);hero.scale.set(1,1,1);xolo.position.copy(home.xolo);xolo.rotation.set(0,Math.PI/2,0);api.shot=null;
      G.cam.position.set(-24,16,34*camK());look.set(0,2.5,0);},
    update(dt,t){
      const heroKO=S&&S.hp<=0,xKO=S&&S.xhp<=0;
      if(!hero.userData.busy){hero.position.y+=((heroKO?-.9:Math.sin(t*2)*.05)-hero.position.y)*Math.min(1,dt*6);hero.scale.y+=((heroKO?.55:1)-hero.scale.y)*Math.min(1,dt*6);}
      if(!xolo.userData.busy){xolo.position.y+=((xKO?.6:home.xolo.y+Math.sin(t*2.4)*.35)-xolo.position.y)*Math.min(1,dt*5);xolo.rotation.z=xKO?1.3:Math.sin(t*1.7)*.08;}
      foes.forEach((m,i)=>{const u=m.userData;if(!m.visible)return;u.core.rotation.y+=dt*.6;if(!u.busy)m.position.y=u.home.y+Math.sin(t*1.5+i*2)*.45;u.shards.forEach((s,k)=>{const a=t*1.2+k/u.shards.length*Math.PI*2;s.position.set(Math.cos(a)*4.2,Math.sin(a*1.3)*1.2,Math.sin(a)*4.2);s.rotation.x+=dt*2;});});
      d.update(dt);rune2.rotation.z+=dt*.3;
      for(let i=fx.length-1;i>=0;i--){const e=fx[i];e.t+=dt;const k=Math.min(1,e.t/e.dur);try{e.step(k,dt);}catch(er){}if(k>=1){scene.remove(e.obj);e.obj.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose();});fx.splice(i,1);}}
      const K=camK();
      if(api.shot){want.copy(api.shot.pos);wantLook.copy(api.shot.look);}else{const a=-.3+Math.sin(t*.12)*.1,R=28*K;const tall=innerWidth<innerHeight;want.set(Math.sin(a)*R,tall?16:10,Math.cos(a)*R);wantLook.set(0,tall?-7:.8,0);}
      const k=1-Math.exp(-dt*3.2);G.cam.position.lerp(want,k);look.lerp(wantLook,k);
      if(api.shake>.01){G.cam.position.x+=(Math.random()-.5)*api.shake;G.cam.position.y+=(Math.random()-.5)*api.shake;api.shake*=Math.exp(-dt*7);}
      G.cam.lookAt(look);}};
  return api;
}
function camShot(name,k){const W=BS();if(!W)return;const K=camK();
  if(!name){W.shot=null;return;}
  if(name==='hero')W.shot={pos:W.home.hero.clone().add(V3(-7,5,9*K)),look:V3(3,3,0)};
  else if(name==='foe'){const m=W.foes[k];W.shot={pos:m.userData.home.clone().add(V3(-13,2,10*K)),look:m.userData.home.clone().add(V3(-4,0,0))};}
  else if(name==='party')W.shot={pos:V3(-1,5,15*K),look:V3(-11,2.5,0)};}
function addFx(dur,obj,step){const W=BS();if(!W)return;W.scene.add(obj);W.fx.push({t:0,dur,obj,step});}
function fxBurst(pos,color,n=70,speed=12,size=.7){if(!G.ok)return;const g=new THREE.BufferGeometry(),a=new Float32Array(n*3),v=[];for(let i=0;i<n;i++){a[i*3]=pos.x;a[i*3+1]=pos.y;a[i*3+2]=pos.z;v.push(V3(Math.random()-.5,Math.random()-.3,Math.random()-.5).normalize().multiplyScalar(speed*(.4+Math.random()*.8)));}
  g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.PointsMaterial({color,size,map:glowTex(),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
  addFx(.9,new THREE.Points(g,m),(k,dt)=>{for(let i=0;i<n;i++){a[i*3]+=v[i].x*dt;a[i*3+1]+=v[i].y*dt;a[i*3+2]+=v[i].z*dt;v[i].y-=9*dt;v[i].multiplyScalar(.96);}g.attributes.position.needsUpdate=true;m.opacity=1-k;});}
function fxPillar(pos,color){if(!G.ok)return;const c=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,34,24,1,true),additive(color,.85));c.position.set(pos.x,15,pos.z);addFx(1,c,k=>{const s=.25+Math.sin(k*Math.PI)*1.7;c.scale.set(s,1,s);c.material.opacity=.85*(1-k*k);});fxRing(pos,color,1,9,.8);}
function fxRing(pos,color,r0=1,r1=6,dur=.6,y){if(!G.ok)return;const m=new THREE.Mesh(new THREE.RingGeometry(.85,1,48),additive(color,.9));m.rotation.x=-Math.PI/2;m.position.set(pos.x,y??.2,pos.z);addFx(dur,m,k=>{const s=r0+(r1-r0)*k;m.scale.set(s,s,s);m.material.opacity=.9*(1-k);});}
function fxSlash(pos,color){if(!G.ok)return;const m=new THREE.Mesh(new THREE.TorusGeometry(3,.16,6,32,Math.PI*1.1),additive(color,1));m.position.copy(pos);m.lookAt(G.cam.position);m.rotateZ(Math.random()*Math.PI);addFx(.35,m,k=>{const s=.6+k*.8;m.scale.set(s,s,s);m.material.opacity=1-k;});}
function fxShieldAt(obj){if(!G.ok||!obj)return;const m=new THREE.Mesh(new THREE.IcosahedronGeometry(2.6,1),new THREE.MeshBasicMaterial({color:0x8ff6ff,wireframe:true,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.copy(obj.position).add(V3(0,obj===BS().hero?2.6:0,0));addFx(.7,m,k=>{const s=1+k*.5;m.scale.set(s,s,s);m.material.opacity=.9*(1-k);m.rotation.y+=.05;});}
function fxHealAt(obj){if(!G.ok||!obj)return;const p=obj.position.clone();fxRing(p,0x62f5a5,1,5,.8,.3);const q=p.clone();q.y+=2;fxBurst(q,0x62f5a5,40,5,.6);}
function flashFoe(k,crit){const W=BS();if(!W)return;const u=W.foes[k].userData;u.mat.emissiveIntensity=crit?4:2.6;tween(450,e=>{u.mat.emissiveIntensity=(crit?4:2.6)*(1-e)+.35*e;});}

/* ===== UI helpers ===== */
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2600);}
function fadeTo(on){$('#fade').classList.toggle('on',on);return wait(470);}
function popNum(text,cls,who){let x=innerWidth*.6,y=innerHeight*.4;
  if(G.ok&&who&&who.obj){const v=new THREE.Vector3();who.obj.getWorldPosition(v);v.y+=who.dy||3.5;const p=v.project(G.cam);x=(p.x+1)/2*innerWidth;y=(1-p.y)/2*innerHeight;}
  else if(who&&who.el){const r=who.el.getBoundingClientRect();x=r.left+r.width/2;y=r.top+r.height/2;}
  x=clamp(x+(Math.random()-.5)*30,40,innerWidth-40);y=clamp(y,60,innerHeight-60);
  const d=document.createElement('div');d.className='dmg '+(cls||'');d.textContent=text;d.style.left=x+'px';d.style.top=y+'px';$('#dmgLayer').appendChild(d);setTimeout(()=>d.remove(),1250);}
function cupSvg(tier){const [a,b]=TIERC[tier];return `<svg class="cup" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="cg-${tier}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path d="M11 6h18v6c0 6-4 10-9 10s-9-4-9-10z" fill="url(#cg-${tier})"/><path d="M11 9H6c0 5 3 7 6 7M29 9h5c0 5-3 7-6 7" fill="none" stroke="${a}" stroke-width="2"/><rect x="18" y="22" width="4" height="7" fill="${b}"/><rect x="12" y="29" width="16" height="5" rx="1" fill="url(#cg-${tier})"/></svg>`;}
function heroSvg(){return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#0b1224"/><path d="M8 38c0-10 5-16 12-16s12 6 12 16z" fill="#1d2636"/><ellipse cx="20" cy="17" rx="9" ry="10" fill="#1d2636"/><ellipse cx="20" cy="18" rx="5.6" ry="6.6" fill="#04060c"/><circle cx="17.6" cy="18" r="1" fill="#8ff6ff"/><circle cx="22.4" cy="18" r="1" fill="#8ff6ff"/><path d="M10 17a10 10 0 0 1 20 0" fill="none" stroke="#3de8ff" stroke-width="1.6"/><rect x="8" y="15" width="3.4" height="6" rx="1.4" fill="#3de8ff"/><rect x="28.6" y="15" width="3.4" height="6" rx="1.4" fill="#3de8ff"/></svg>`;}

/* trophies */
const TQ=[];let TQon=false;
function trophy(id){if(!S||S.trophies[id]||!TROPHIES[id])return;S.trophies[id]=Date.now();TQ.push(id);if(!TQon)nextTrophy();if(id!=='platinum'&&Object.keys(TROPHIES).every(k=>k==='platinum'||S.trophies[k]))trophy('platinum');save(true);}
function nextTrophy(){const id=TQ.shift(),el=$('#trophy');if(!id){TQon=false;el.hidden=true;return;}TQon=true;const [tier,name]=TROPHIES[id];
  el.innerHTML=`${cupSvg(tier)}<div><div class="tt">Trofeo desbloqueado</div><div class="tn">${esc(name)}</div></div>`;el.hidden=false;el.style.animation='none';void el.offsetWidth;el.style.animation='';SFX.trophy();
  setTimeout(()=>{el.hidden=true;setTimeout(nextTrophy,350);},3600);}
function gainXP(n){S.xp+=n;const ups=[];while(S.xp>=xpNext()){S.xp-=xpNext();const b=[maxHP(),maxMP(),ATK()];S.lvl++;S.sp=(S.sp||0)+1;ups.push({lvl:S.lvl,hp:maxHP()-b[0],mp:maxMP()-b[1],atk:ATK()-b[2]});fullHeal();}
  if(S.lvl>=5)trophy('lvl5');if(S.lvl>=10)trophy('lvl10');return ups;}

/* ===== questions ===== */
// sentence frames for the verbs Horizonte never framed, so the whole verb bank shows up in battle
const TPL3={caminar:['por el parque','core'],necesitar:['más tiempo para practicar','core'],mirar:['las estrellas desde el patio','core'],esperar:['el bus bajo la lluvia','core'],
 preguntar:['por la familia de Emily','fam'],pagar:['la cuenta del restaurante','core'],tocar:['la guitarra en el estudio','music'],recordar:['la letra de memoria','music'],
 contar:['una historia en la sobremesa','fam'],vender:['el carro viejo','core'],comprender:['cuando hablan despacio','core'],creer:['en Dios','faith'],decidir:['el plan del viaje','core'],
 compartir:['la comida con los vecinos','core'],repetir:['el coro otra vez','music'],sentir:['paz en la iglesia','faith'],estar:['en la base temprano','af'],ser:['muy amable con todos','fam'],
 dejar:['todo en manos de Dios','faith'],sonar:['muy bien en los audífonos','music'],caer:['en la cama después del turno','af']};
for(const k in TPL3)if(VERBS[k]&&!TPL[k]){TPL[k]=TPL3[k][0];TPLT[k]=TPL3[k][1];}
// the phrases that match how you already talk in English get their own "Talk Like You" topic
const YOU_EN=new Set(['For sure.','Bet.','That\'s fire.','Real talk...','It is what it is.','I got you.','Hit me up.','I\'m locked in.','No way!','Let\'s go!']);
PHRASES.forEach(p=>{if(YOU_EN.has(p.en))p.t='you';});

/* spaced repetition: a missed item comes back within the same fight, then at growing intervals once you get it right */
const SRS_GAP=[60e3,5*60e3,30*60e3,864e5,3*864e5,7*864e5];
function srsRecord(key,res){if(!key||!S)return;let s=S.srs[key];if(!s){if(res!=='miss')return;s=S.srs[key]={box:0,due:0,misses:0};}
  if(res==='miss'){s.box=0;s.misses++;s.due=Date.now()+20e3;}else{s.due=Date.now()+SRS_GAP[s.box];s.box=Math.min(SRS_GAP.length-1,s.box+1);}}
function srsDue(prefix,ok){const now=Date.now(),due=Object.keys(S.srs).filter(k=>k.startsWith(prefix)&&S.srs[k].due<=now&&!(B&&B.seen.has(k))&&ok(k));
  if(!due.length||Math.random()>.6)return null;return due.sort((a,b)=>S.srs[b].misses-S.srs[a].misses||S.srs[a].due-S.srs[b].due)[0];}
function unseen(gen){let k;for(let i=0;i<8;i++){k=gen();if(!B||!B.seen.has(k))break;}return k;}
const mark=q=>{if(B&&q.key)B.seen.add(q.key);return q;};
const range=n=>Array.from({length:n},(_,i)=>i);

function pickVerb(topic){const all=VLIST.filter(v=>TPL[v]);const top=topic?all.filter(v=>TPLT[v]===topic):[];return rnd(top.length>=3&&Math.random()<.6?top:all);}
function conjFrom(v,t,p){const ans=conj(v,t,p),s=conjSentence(v,t,p);
  const q={kind:'conj',key:`c:${v}:${t}:${p}`,label:'Conjugate · '+TENSE_ES[t],meta:`<b>${esc(v)}</b> (${esc(VERBS[v].en)}) · ${esc(PERS[p])}`,prompt:markBlanks(s),answer:ans,type:'type',time:16000,
    why:irr(v,t,p)?`${v} is irregular here: ${PERS[p]} ${ans}.`:`Regular -${v.slice(-2)} pattern in the ${TLABEL[t]}.`,speak:s.replace('___',ans)};
  if(S.set.mc){const set=new Set([ans]);for(const c of shuf([...[0,1,2,3,4].map(k=>conj(v,t,k)),...['pres','pret','imp','fut','subj'].map(tt=>conj(v,tt,p))])){if(set.size>=4)break;set.add(c);}q.opts=shuf([...set]);q.type='mc';q.time=9000;}
  return q;}
function conjQ(reg){const k=srsDue('c:',k=>{const a=k.split(':');return reg.tenses.includes(a[2])&&!!TPL[a[1]];})||unseen(()=>`c:${pickVerb(reg.topic)}:${rnd(reg.tenses)}:${Math.floor(Math.random()*5)}`);
  const a=k.split(':');return mark(conjFrom(a[1],a[2],+a[3]));}
function pviFrom(i){const [s,v,p,t,r]=PVI[i],ans=conj(v,t,p),other=conj(v,t==='pret'?'imp':'pret',p);
  return {kind:'pvi',key:'p:'+i,label:'Preterite or imperfect?',meta:`<b>${esc(v)}</b> · ${esc(PERS[p])}`,prompt:markBlanks(s),answer:ans,opts:shuf([ans,other]),type:'mc',time:9000,why:RULES[r],speak:s.replace('___',ans)};}
function pviQ(reg){let idx=range(PVI.length).filter(i=>!reg.topic||PVI[i][6]===reg.topic);if(idx.length<4)idx=range(PVI.length);
  const k=srsDue('p:',()=>true)||unseen(()=>'p:'+rnd(idx));return mark(pviFrom(+k.slice(2)));}
function vocabFrom(w,n,time){const wrong=shuf(VOCAB.filter(o=>o.en!==w.en)).slice(0,n-1).map(o=>o.en);
  return {kind:'vocab',key:'v:'+w.es,label:'Vocab',meta:'What does it mean?',prompt:esc(w.es),answer:w.en,opts:shuf([w.en,...wrong]),type:'mc',time,why:`${w.es} = ${w.en}`,speak:w.es};}
function vocabQ(reg,n=4,time=7000){let pool=VOCAB.filter(w=>w.l<=reg.vl&&(!reg.topic||w.t===reg.topic));if(pool.length<8)pool=VOCAB.filter(w=>w.l<=reg.vl);
  const k=srsDue('v:',k=>{const w=VOCAB.find(x=>x.es===k.slice(2));return !!w&&w.l<=reg.vl;})||unseen(()=>'v:'+rnd(pool).es);
  return mark(vocabFrom(VOCAB.find(x=>x.es===k.slice(2)),n,time));}
function gramFrom(i){const g=GRAM[i];return {kind:'gram',key:'g:'+i,label:'Grammar',meta:'Pick the correct form',prompt:markBlanks(g[0]),answer:g[1][0],opts:shuf(g[1]),type:'mc',time:10000,why:g[3],speak:fillBlanks(g[0],g[1][0])};}
function gramQ(reg){let idx=range(GRAM.length).filter(i=>GRAM[i][2]<=reg.gmax);const top=idx.filter(i=>GRAM[i][4]===reg.topic);if(top.length>=3&&Math.random()<.5)idx=top;
  const k=srsDue('g:',k=>GRAM[+k.slice(2)][2]<=reg.gmax)||unseen(()=>'g:'+rnd(idx));return mark(gramFrom(+k.slice(2)));}
function parryQ(reg){const q=vocabQ(reg,2,3800);q.kind='parry';q.label='Parry!';q.meta='Quick: what does it mean?';return q;}
// boss special attacks are parried with a whole phrase, like a real high-stakes moment in conversation
function phraseFrom(i,time){const p=PHRASES[i],wrong=shuf(PHRASES.filter((x,j)=>j!==i)).slice(0,2).map(x=>x.es);
  return {kind:'phrase',key:'h:'+i,label:'Special attack! Parry with a phrase',meta:'Say it like a local',prompt:`How do you say <b>“${esc(p.en.replace(/[.!?]+$/,''))}”</b>?`,answer:p.es,opts:shuf([p.es,...wrong]),type:'mc',time,why:p.note,speak:p.es};}
function phraseQ(reg){if(B&&B.sig!=null){const i=B.sig;B.sig=null;const q=phraseFrom(i,7500);q.meta='The phrase from the door';return mark(q);}let idx=range(PHRASES.length);const top=idx.filter(i=>PHRASES[i].t===reg.topic);if(top.length>=4&&Math.random()<.6)idx=top;
  return mark(phraseFrom(+(srsDue('h:',()=>true)||unseen(()=>'h:'+rnd(idx))).slice(2),7500));}
const canHear=()=>!!(window.speechSynthesis&&S&&S.set.voice&&esVoice());
function listenQ(reg){const lv=clamp(reg.vl,1,4);let idx=range(SENT.length).filter(i=>SENT[i].l<=lv);const top=idx.filter(i=>SENT[i].t===reg.topic);if(top.length>=3&&Math.random()<.6)idx=top;
  const i=+(srsDue('s:',k=>SENT[+k.slice(2)].l<=lv)||unseen(()=>'s:'+rnd(idx))).slice(2),s=SENT[i],hear=canHear(),wrong=shuf(SENT.filter((x,j)=>j!==i)).slice(0,3).map(x=>x.en);
  return mark({kind:'listen',key:'s:'+i,label:'Listening',meta:hear?'What did you hear?':S.set.voice?'This device has no Spanish voice, so read it and pick the meaning.':'Read it and pick the meaning. Turn on Spanish voice in Settings to listen instead.',
    prompt:hear?'<button class="act ghost" id="qPlay">▶ Play it again</button>':`«${esc(s.es)}»`,answer:s.en,opts:shuf([s.en,...wrong]),type:'mc',time:18000,why:`«${s.es}» means: ${s.en}`,speak:s.es,
    onShow:h=>{if(!hear)return;speak(s.es);const b=h.querySelector('#qPlay');if(b)b.onclick=()=>speak(s.es);}});}
// Xolo's follow-up after a critical: noun gender, fast
function duoQ(){const w=rnd(VOCAB.filter(x=>/^(el|la) \S+$/.test(x.es))),[art,noun]=w.es.split(' ');
  return {kind:'duo',label:'Dúo! Xolo combo',meta:'Pick the article, fast',prompt:`<span class="blank">___</span> ${esc(noun)} <span class="q-meta">(${esc(w.en)})</span>`,answer:art,opts:['el','la'],type:'mc',time:3200,why:`It's ${w.es} (${w.en}).`,speak:w.es};}
// El Coro: fill in a missing word in two lyric bars
function coroQs(){const bar=rnd(BARS),en=bar[2].split(' / '),clean=w=>w.replace(/[¿?¡!.,;:«»"]/g,'');
  const pool=[...new Set(BARS.flatMap(b=>[b[0],b[1]]).flatMap(l=>l.split(/\s+/)).map(clean).filter(w=>w.length>=4))];
  return [0,1].map(i=>{const line=bar[i],ws=line.split(/\s+/),cand=ws.map((w,j)=>[clean(w),j]).filter(([w])=>w.length>=4),[ans,j]=rnd(cand);
    const shown=ws.map((w,k)=>k===j?w.replace(ans,'___'):w).join(' '),wrong=shuf(pool.filter(w=>w.toLowerCase()!==ans.toLowerCase())).slice(0,3);
    return {kind:'coro',label:`El Coro · Bar ${i+1} of 2`,meta:esc(en[i]||''),prompt:markBlanks(shown),answer:ans,opts:shuf([ans,...wrong]),type:'mc',time:9000,why:`${line} = ${en[i]||''}`,speak:line};});}
function beatQ(b){const T=b[0];
  if(T==='x'){const [,s,inf,p,t,r]=b,ans=conj(inf,t,p),set=new Set([ans,conj(inf,t==='pret'?'imp':t==='imp'?'pret':'pres',p)]);for(const c of shuf([0,1,2,3,4].map(k=>conj(inf,t,k)))){if(set.size>=4)break;set.add(c);}
    return {kind:'pvi',label:'Fill in the scene',meta:`<b>${esc(inf)}</b> · ${esc(PERS[p])}`,prompt:markBlanks(s),answer:ans,opts:shuf([...set]),type:'mc',why:RULES[r]||'',speak:s.replace('___',ans)};}
  if(T==='s'||T==='q'){const [,pr,opts,why]=b;return {kind:'scene',label:T==='s'?'What do you say?':'Comprehension',prompt:esc(pr),answer:opts[0],opts:shuf(opts),type:'mc',why,speak:opts[0]};}
  const [,pr,ans]=b;return {kind:'write',label:'Your turn',meta:'Write it in Spanish',prompt:esc(pr),answer:ans,type:'type',why:'',speak:ans,
    judge:inp=>{const A=words(ans).map(stripAcc),Bw=words(inp).map(stripAcc);if(!Bw.length)return 'miss';const s=lcs(A,Bw)/Math.max(A.length,Bw.length);return s>=.9?'crit':s>=.6?'ok':'miss';}};}
// what a saved item key looks like in the Notebook
function keyLabel(k){const a=k.split(':');try{switch(a[0]){
  case 'c':{const f=conj(a[1],a[2],+a[3]);return {label:`${PERS[+a[3]]} ${f} · ${a[1]} (${VERBS[a[1]].en}), ${TENSE_ES[a[2]]}`,es:f};}
  case 'p':{const x=PVI[+a[1]],s=x[0].replace('___',conj(x[1],x[3],x[2]));return {label:s,es:s};}
  case 'v':{const w=VOCAB.find(x=>x.es===k.slice(2));return w?{label:`${w.es} = ${w.en}`,es:w.es}:null;}
  case 'g':{const g=GRAM[+a[1]],s=fillBlanks(g[0],g[1][0]);return {label:s,es:s};}
  case 'h':{const p=PHRASES[+a[1]];return {label:`${p.es} = ${p.en}`,es:p.es};}
  case 's':{const s=SENT[+a[1]];return {label:`${s.es} = ${s.en}`,es:s.es};}}}catch(e){}return null;}

/* boss effects on a question window */
function glitchPrompt(el){if(!el)return;const spots=[],tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
  while((n=tw.nextNode())){if(n.parentElement.closest('.blank'))continue;[...n.data].forEach((c,i)=>{if(/[a-záéíóúñ]/i.test(c))spots.push([n,i]);});}
  shuf(spots).slice(0,3).forEach(([n,i])=>{n.data=n.data.slice(0,i)+'#'+n.data.slice(i+1);});}
function silencePrompt(el,q){if(!el)return;
  if(!canHear()){el.insertAdjacentHTML('beforebegin','<div class="q-silent">The Silence blurs the words. Wait for them, or answer early.</div>');el.classList.add('q-blur');return;}
  const html=el.innerHTML,tmp=document.createElement('div');tmp.innerHTML=html;const said=(tmp.textContent||'').replace(/___/g,'…');
  el.innerHTML=`<div class="q-silent">The Silence stole the words. Listen…</div><div class="q-row"><button class="act ghost" id="qPlay2">▶ Play it again</button><button class="act ghost" id="qReveal">Show the text (half damage)</button></div>`;
  speak(said);el.querySelector('#qPlay2').onclick=()=>speak(said);el.querySelector('#qReveal').onclick=()=>{q.half=true;el.innerHTML=html;const f=document.querySelector('#qWin .qopt,#qIn');if(f)f.focus();};}

/* ask: renders a question into a window and resolves with {res:'crit'|'ok'|'miss', ms, half} */
const ACCENT_KEYS={"a'":'á',"e'":'é',"i'":'í',"o'":'ó',"u'":'ú',"n'":'ñ',"n~":'ñ',"u:":'ü',"A'":'Á',"E'":'É',"I'":'Í',"O'":'Ó',"U'":'Ú',"N'":'Ñ',"N~":'Ñ'};
function ask(q,o={}){
  const host=o.host||$('#qWin'),inBattle=!o.host,timed=!o.noTimer,heroQ=inBattle&&B&&!['parry','phrase','duo','coro'].includes(q.kind);
  if(inBattle){$('#cmdWin').hidden=true;host.style.bottom=($('#partyWin').offsetHeight+28)+'px';host.hidden=false;}
  const nervous=heroQ&&B.nerves>0;
  const hint=inBattle&&B&&B.misses>=2&&q.type==='type'?`<div class="q-hint">${xoloSvg('chill')}<span>Xolo whispers: it starts with <b>${esc(q.answer.slice(0,2))}…</b></span></div>`:'';
  const body=q.type==='mc'?`<div class="q-opts">${q.opts.map((v,i)=>`<button class="opt qopt" data-v="${esc(v)}"><span class="k">${i+1}</span>${esc(v)}</button>`).join('')}</div>`
    :`<div class="q-type"><input class="ans" id="qIn" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${q.kind==='write'?'Type the sentence in Spanish…':'Type the verb form…'}" aria-label="Answer"><div class="q-row"><div class="accs">${['á','é','í','ó','ú','ñ'].map(c=>`<button type="button" tabindex="-1" data-c="${c}">${c}</button>`).join('')}</div><span class="acc-tip">Tip: type a' for á, n~ for ñ</span><button class="act" id="qGo" style="margin-left:auto">Submit <span class="gl x" role="img" aria-label="Cross button"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.2 5.2l5.6 5.6M10.8 5.2l-5.6 5.6"/></svg></span></button></div></div>`;
  host.innerHTML=`<div class="q-head"><span class="q-label">${esc(q.label)}${nervous?' · <span class="q-warn">Nervous: half time</span>':''}${heroQ&&B.glitch?' · <span class="q-warn">Glitched</span>':''}</span>${q.meta?`<span class="q-meta">${q.meta}</span>`:''}</div><div class="q-prompt">${q.prompt}</div>${hint}${body}${timed?'<div class="q-timer"><span id="qBar"></span></div>':''}<div class="q-fb" id="qFb" aria-live="polite"></div>`;
  if(heroQ&&B.glitch)glitchPrompt(host.querySelector('.q-prompt'));
  if(q.silent)silencePrompt(host.querySelector('.q-prompt'),q);
  if(q.onShow)q.onShow(host);
  return new Promise(resolve=>{
    const t0=performance.now(),T=(q.time||10000)*(nervous?.5:1);let over=false,iv=0;
    const close=()=>{host.classList.remove('typing');if(inBattle)host.hidden=true;};
    const done=(res,ms)=>{close();resolve({res,ms,half:!!q.half});};
    const finish=(res,given)=>{if(over)return;over=true;clearInterval(iv);const ms=performance.now()-t0;
      S.st.ans++;if(res!=='miss'){S.st.ok++;S.st.streak++;S.st.best=Math.max(S.st.best,S.st.streak);if(S.st.streak>=8)trophy('combo');}else S.st.streak=0;
      srsRecord(q.key,res);if(heroQ&&B.room){B.room.ans++;if(res!=='miss')B.room.ok++;}
      if(heroQ){if(res!=='miss'){B.combo=(B.combo||0)+1;B.bestCombo=Math.max(B.bestCombo||0,B.combo);}else B.combo=0;}
      if(inBattle&&q.kind!=='coro')addFlow(res==='crit'?(q.kind==='parry'||q.kind==='phrase'?20:25):res==='ok'?8:0);
      if(res==='crit'&&inBattle&&q.kind!=='parry'&&q.kind!=='phrase'){S.st.crits++;trophy('crit');}
      host.querySelectorAll('.qopt').forEach(b=>{b.disabled=true;if(b.dataset.v===q.answer)b.classList.add('right');else if(b.dataset.v===given)b.classList.add('wrong');});
      const inp=host.querySelector('#qIn');if(inp){inp.disabled=true;}const go=host.querySelector('#qGo');if(go)go.disabled=true;
      const fb=host.querySelector('#qFb'),par=q.kind==='parry'||q.kind==='phrase';
      if(res!=='miss'){const accentNote=q.kind==='conj'&&res==='ok'?` <span class="why">Right word, but watch the accent: <b>${esc(q.answer)}</b></span>`:q.kind==='write'?`<div class="why">A native speaker would say: <b>${esc(q.answer)}</b></div>`:q.kind==='listen'?`<div class="why">You heard: <b>«${esc(q.speak)}»</b></div>`:'';
        fb.innerHTML=`<span class="${res}">${res==='crit'?(par?'PERFECT PARRY!':'CRITICAL!'):(par?'PARRY!':'Correct!')}</span>${accentNote}`;SFX.ok();if((res==='crit'&&!par&&q.kind!=='listen')||q.kind==='phrase')speak(q.speak);
        setTimeout(()=>done(res,ms),accentNote?1600:inBattle?620:900);}
      else{fb.innerHTML=`<div class="miss-t">${given==null?'Time\'s up!':'Not quite'}</div><div>Answer: <b>${esc(q.answer)}</b></div>${q.why?`<div class="why">${esc(q.why)}</div>`:''}${o.auto?'':`<button class="act" id="qCont">Continue <span class="gl x" role="img" aria-label="Cross button"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.2 5.2l5.6 5.6M10.8 5.2l-5.6 5.6"/></svg></span></button>`}`;SFX.bad();speak(q.speak);
        if(o.auto)setTimeout(()=>done(res,ms),q.kind==='phrase'?2600:1700);else{const c=host.querySelector('#qCont');c.onclick=()=>{SFX.move();done(res,ms);};c.focus();}}};
    if(q.type==='mc'){host.querySelectorAll('.qopt').forEach(b=>b.onclick=()=>{const ms=performance.now()-t0;if(ms<350)return;finish(b.dataset.v===q.answer?(timed&&ms<T*.3?'crit':'ok'):'miss',b.dataset.v);});const f=host.querySelector('.qopt');if(f&&!q.silent)f.focus();}
    else{const inp=host.querySelector('#qIn');const submit=()=>{const v=inp.value.trim();if(!v){inp.focus();return;}let res;if(q.judge)res=q.judge(v);else{const a=normTxt(v),b=normTxt(q.answer);res=a===b?'crit':stripAcc(a)===stripAcc(b)?'ok':'miss';}finish(res,v);};
      inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submit();}});
      // phones: lift the window above the on-screen keyboard only while typing
      inp.addEventListener('focus',()=>host.classList.add('typing'));inp.addEventListener('blur',()=>setTimeout(()=>{if(!host.contains(document.activeElement)||over)host.classList.remove('typing');},120));host.querySelector('#qGo').onclick=submit;
      // type a vowel then an apostrophe (e') for é, n~ or n' for ñ, u: for ü
      inp.addEventListener('input',()=>{const p=inp.selectionStart,v=inp.value;if(p<2)return;const r=ACCENT_KEYS[v.slice(p-2,p)];if(!r)return;inp.value=v.slice(0,p-2)+r+v.slice(p);inp.selectionStart=inp.selectionEnd=p-1;});
      host.querySelectorAll('.accs button').forEach(b=>b.onmousedown=e=>{e.preventDefault();const s=inp.selectionStart,en=inp.selectionEnd;inp.value=inp.value.slice(0,s)+b.dataset.c+inp.value.slice(en);inp.selectionStart=inp.selectionEnd=s+1;inp.focus();});
      if(!q.silent)setTimeout(()=>inp.focus(),30);}
    if(q.silent){const b=host.querySelector('#qPlay2');if(b)b.focus();}
    if(timed){const bar=host.querySelector('#qBar');iv=setInterval(()=>{const k=(performance.now()-t0)/T;bar.style.width=Math.max(0,100-k*100)+'%';if(k>=1)finish('miss',null);},50);}
  });
}

/* ===== dialog ===== */
let DLG=null;
function say(who,es,en,mood){return new Promise(res=>{
  const w=$('#dWin');w.classList.remove('quiz');const cls=who==='Xolo'?'xolo':FOE_NAMES.has(who)?'foe':'',pic=who==='Xolo'?xoloSvg(mood||'chill'):who==='Empathik'?heroSvg():'';
  w.innerHTML=`<div class="d-who ${cls}">${pic}<span>${esc(who)}</span></div><div class="d-es" id="dEs"></div>${S.set.subs&&en?`<div class="d-en">${esc(en)}</div>`:''}<div class="d-next"><span class="gl x" role="img" aria-label="Cross button"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.2 5.2l5.6 5.6M10.8 5.2l-5.6 5.6"/></svg></span></div>`;
  const el=$('#dEs');let i=0,typed=false;const iv=setInterval(()=>{i+=2;el.textContent=es.slice(0,i);if(i>=es.length){clearInterval(iv);typed=true;}},22);
  speak(es);if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  DLG={next(){if(!typed){clearInterval(iv);el.textContent=es;typed=true;return;}SFX.move();DLG=null;w.onclick=null;res();}};
  w.onclick=e=>{if(e.target.closest('button'))return;if(DLG)DLG.next();};});}
function dlgAsk(q){const w=$('#dWin');w.onclick=null;DLG=null;w.classList.add('quiz');return ask(q,{host:w,noTimer:true}).then(r=>{w.classList.remove('quiz');return r;});}
async function sayAll(lines){for(const l of lines)await say(l[0],l[1],l[2],l[3]);}

async function playStory(i){const reg=REGIONS[i],ch=STORY.find(s=>s.id===reg.story);if(!ch)return;BUSY=true;
  await fadeTo(true);show('dialog');townZoom(.5);await fadeTo(false);
  await say('Xolo',`Escena: ${ch.title}.`,`Scene: ${ch.sub}.`,'hype');
  let good=0,n=0;
  for(const b of ch.beats){if(b[0]==='n')await say('Empathik',b[1],b[2]);else{n++;const r=await dlgAsk(beatQ(b));if(r.res!=='miss')good++;}}
  const first=!S.seen[reg.id],xp=first?30+good*6:8+good*2,pes=first?20+good*5:good*2;S.pesos+=pes;S.seen[reg.id]=true;const ups=gainXP(xp);
  const wrap=good===n?['¡Perfecto, parce! Escena impecable.','Perfect, buddy! Flawless scene.']:good>=n/2?['¡Bien hecho! Ya casi lo tienes.','Well done! You almost have it.']:['Tranquilo. Lo importante es que ya lo viviste.','Relax. What matters is you lived it.'];
  await say('Xolo',wrap[0],`${wrap[1]} (${good} of ${n} right · +${xp} XP · +${pes} pesos)`,good===n?'fire':'hype');
  if(ups.length){SFX.lvl();await say('Xolo',`¡Subiste al nivel ${S.lvl}!`,`You reached level ${S.lvl}! HP and MP fully restored.`,'fire');}
  if(first)await say('Xolo',`Ahora sí. ${FOES[reg.boss].name} nos está esperando.`,`Now we're ready. ${FOES[reg.boss].en} is waiting for us.`,'chill');
  await fadeTo(true);show('dialog',false);townZoom(1);await fadeTo(false);BUSY=false;save();renderTownHud();}

/* ===== town ===== */
let BUSY=false;
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},OPP={up:'down',down:'up',left:'right',right:'left'};
const P={x:TOWN_START.x,y:TOWN_START.y,dir:'up',fx:0,fy:0},XO={x:TOWN_START.x,y:TOWN_START.y+1};
const NPCST={};
let stepping=false,held=null,autoWalk=false,navPath=null,NAV=null;
const tileAt=(x,y)=>TM[y]&&TM[y][x]!==undefined?TM[y][x]:'#';
const blockedT=(x,y)=>{const t=tileAt(x,y);return t==='#'||t==='B'||t==='F'||t==='C'||t==='T';};
function npcAt(x,y){for(const n of NPCS){const s=NPCST[n.id];if(s&&s.x===x&&s.y===y)return n;}return null;}
const canStep=(x,y)=>!blockedT(x,y)&&!npcAt(x,y);
function townActive(){return !$('#town').hidden&&$('#dialog').hidden&&$('#menu').hidden&&$('#shop').hidden&&$('#panel').hidden&&$('#result').hidden&&!BUSY;}
function townZoom(z){if(G.ok)G.scenes.town.zoom=z;}
function hpRow(n,v,m,c){const p=clamp(v/m,0,1)*100;return `<div class="hp-row"><span class="n">${n}</span><div class="bar ${c}${c==='hp'&&p<30?' low':''}"><i style="width:${p}%"></i></div><span class="v">${Math.max(0,Math.round(v))}/${m}</span></div>`;}

/* people in town each teach the phrases from one topic; two people sharing a topic split them */
const NPC_PH={};(()=>{const by={};NPCS.forEach(n=>(by[n.topic]=by[n.topic]||[]).push(n.id));
  Object.entries(by).forEach(([t,ids])=>{ids.forEach(id=>NPC_PH[id]=[]);PHRASES.forEach((p,i)=>{if(p.t===t)NPC_PH[ids[i%ids.length]].push(i);});});})();
const npcRec=id=>S.npc[id]||(S.npc[id]={n:0,met:0});
const npcHasLesson=id=>(NPC_PH[id]||[]).length>((S.npc[id]||{}).n||0);
function initNPCs(){NPCS.forEach(n=>{if(!NPCST[n.id])NPCST[n.id]={x:n.x,y:n.y,fx:0,fy:0,dir:'down',next:performance.now()+1500+Math.random()*3000};});}
function npcTick(now){if(!townActive())return;NPCS.forEach(n=>{const s=NPCST[n.id];if(!s||s.moving||now<s.next)return;s.next=now+2200+Math.random()*3500;
  const d=rnd(Object.keys(DIRS)),[dx,dy]=DIRS[d],nx=s.x+dx,ny=s.y+dy;s.dir=d;
  if(Math.abs(nx-n.x)>2||Math.abs(ny-n.y)>2||!canStep(nx,ny)||tileAt(nx,ny)!=='.'&&tileAt(nx,ny)!=='='||(nx===P.x&&ny===P.y)||(nx===XO.x&&ny===XO.y))return;
  s.moving=true;const ox=s.x,oy=s.y;s.x=nx;s.y=ny;s.fx=-dx;s.fy=-dy;tween(420,k=>{s.fx=-dx*(1-k);s.fy=-dy*(1-k);},k=>k).then(()=>{s.fx=s.fy=0;s.moving=false;if(ox===P.x&&oy===P.y){}});});}

function enterTown(){show('title',false);show('battle',false);show('town');initNPCs();const p=S.pos||TOWN_START;P.x=p.x;P.y=p.y;P.dir=p.dir||'up';P.fx=P.fy=0;
  XO.x=P.x;XO.y=P.y+1;if(blockedT(XO.x,XO.y)){XO.x=P.x;XO.y=P.y;}stepping=false;held=null;autoWalk=false;setScene('town');music('world');gearLookAll();navRefresh();renderTownHud();updLoc();
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();}
function renderTownHud(){if(!S)return;
  $('#hudParty').innerHTML=`<div class="win-title">Party <span class="lvl-chip">LV ${S.lvl}</span></div>${hpRow('Empathik',S.hp,maxHP(),'hp')}${hpRow('MP',S.mp,maxMP(),'mp')}${hpRow('Xolo',S.xhp,xMax(),'hp')}${hpRow('XP',S.xp,xpNext(),'xp')}`;
  $('#hudPesos').textContent=`$ ${S.pesos.toLocaleString('es-CO')}`;
  const due=dueWounds().length;$('#ordBtn').innerHTML=`Orders${due?` <b class="badge" title="Wounds due">${due}</b>`:''}`;
  $('#menuBtn').innerHTML=`Menu${S.sp?` <b class="badge sp" title="Skill points to spend">${S.sp}</b>`:''}`;
  const nl=$('#navLine');if(NAV){nl.hidden=false;nl.innerHTML=`<span>➜ ${esc(NAV.label)}${navPath?` · ${navPath.length} step${navPath.length===1?'':'s'}`:''}</span><button id="navX" aria-label="Cancel route"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 5l6 6M11 5l-6 6"/></svg></button>`;$('#navX').onclick=()=>{clearNav();toast('Route canceled.');};}else nl.hidden=true;
  $('#autoBtn').textContent=NAV?(autoWalk?'Stop walking':'Auto-walk'):'Next move';
  if(G.ok)G.scenes.town.refresh();}
function updLoc(){const t=tileAt(P.x,P.y),z=TZ[P.y][P.x],near=BUILD.find(b=>Math.abs(b.door[0]-P.x)+Math.abs(b.door[1]-P.y)<=3),
  plaza=P.x>=PLAZA[0]&&P.x<=PLAZA[2]&&P.y>=PLAZA[1]&&P.y<=PLAZA[3];
  $('#locName').textContent=t===','&&z>=0?'Tall grass · '+REGIONS[z].name:near?near.n:plaza?'La Plaza':'Barrio Horizonte';}
function banner(name,sub){const el=$('#banner');el.innerHTML=`<div class="bn">${esc(name)}</div><div class="bs">${esc(sub)}</div><div class="bl"></div>`;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');}

/* walking */
function tryMove(d){if(stepping||!townActive())return;P.dir=d;const [dx,dy]=DIRS[d],nx=P.x+dx,ny=P.y+dy;if(!canStep(nx,ny))return;
  stepping=true;const ox=P.x,oy=P.y,run=P.run||P.padRun||P.touchRun;SFX.step();
  if(run&&G.ok){G.scenes.town.puff(ox*TT,oy*TT);G.scenes.town.puff(XO.x*TT,XO.y*TT);}
  tween(run?95:autoWalk?125:165,k=>{P.fx=dx*k;P.fy=dy*k;},k=>k).then(()=>{P.x=nx;P.y=ny;P.fx=P.fy=0;XO.x=ox;XO.y=oy;stepping=false;arrive();});}
function arrive(){S.pos={x:P.x,y:P.y,dir:P.dir};const t=tileAt(P.x,P.y);updLoc();
  if(t==='D'){const b=BUILD.find(b=>b.door[0]===P.x&&b.door[1]===P.y);held=null;autoWalk=false;P.y+=b.face;S.pos.y=P.y;if(NAV&&NAV.b===b.id)clearNav();save(true);enterBuilding(b);return;}
  if(t===','){const z=TZ[P.y][P.x];
    if(z>=S.unlocked){if(!S.zoneWarned[z]){S.zoneWarned[z]=1;toast('This grass is too wild for now. Clear the earlier regions first.');}}
    else if(Math.random()<.13){held=null;autoWalk=false;save(true);encounter(z);return;}}
  if(NAV){navRefresh();if(navPath&&!navPath.length){arrivedNav();return;}}
  if(Math.random()<.1)save(true);
  if(autoWalk)setTimeout(autoStep,20);else if(held)tryMove(held);}
function interact(){if(!townActive())return;const [dx,dy]=DIRS[P.dir],fx=P.x+dx,fy=P.y+dy,n=npcAt(fx,fy);if(n)return talkTo(n);const t=tileAt(fx,fy);
  if(t==='C')return restAtCart();
  if(t==='T')return openChest(CHESTS.find(c=>c.x===fx&&c.y===fy));
  if(t==='D'){const b=BUILD.find(b=>b.door[0]===fx&&b.door[1]===fy);if(b)return enterBuilding(b);}
  if(t==='F'){toast('La fuente: the fountain. Locals toss a coin and make a wish.');return;}
  if(t===','){toast('Tall grass. Walk through it to find battles.');return;}}
async function openChest(c){if(!c)return;if(S.chests[c.id]){toast('Empty. You already opened this one.');return;}
  S.chests[c.id]=Date.now();const got=[];if(c.pesos){S.pesos+=c.pesos;got.push(`${c.pesos} pesos`);}
  for(const k in c.items||{}){S.items[k]+=c.items[k];got.push(`${c.items[k]} ${ITEMS[k][0]}`);}
  if(c.sp){S.sp+=c.sp;got.push(`${c.sp} skill point`);}
  if(c.gear){S.gear[c.gear]=1;const cur=S.equip[GEAR[c.gear].slot];if(!cur||GEAR[cur].price<GEAR[c.gear].price)equipGear(c.gear);got.push(GEAR[c.gear].n);}
  SFX.trophy();pulseBloom(1.6);if(Object.keys(S.chests).length>=CHESTS.length)trophy('chests');save();renderTownHud();
  BUSY=true;show('dialog');await say('Xolo','¡Un cofre! ¡Qué suerte, parce!',`A chest! Lucky, buddy! You found ${got.join(', ')}.${c.sp?' Spend it in Menu → Skills.':''}`,'fire');show('dialog',false);BUSY=false;}
function encounter(z){const R=REGIONS[z],n=Math.random()<(z===0?.25:.45)?2:1;startBattle(Array.from({length:n},()=>rnd(R.foes)),false,z);}
async function restAtCart(){BUSY=true;show('dialog');await say('Don Lucho','¡Un tintico, parce! Recién hecho.','A little black coffee, buddy! Freshly made.');fullHeal();save();SFX.heal();show('dialog',false);BUSY=false;renderTownHud();toast('HP and MP restored. Game saved.');}

/* routes: a breadth-first path that avoids tall grass when it can */
function findPath(tx,ty,adj){const K=(x,y)=>y*MW+x,start=K(P.x,P.y);
  const run=avoid=>{const prev=new Map([[start,-1]]),q=[[P.x,P.y]];let h=0;
    while(h<q.length){const [x,y]=q[h++];if(adj?Math.abs(x-tx)+Math.abs(y-ty)===1:(x===tx&&y===ty)){const p=[];let k=K(x,y);while(k!==start){p.unshift([k%MW,Math.floor(k/MW)]);k=prev.get(k);}return p;}
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=K(nx,ny),goal=nx===tx&&ny===ty;if(nx<0||ny<0||nx>=MW||ny>=MH||prev.has(k)||blockedT(nx,ny))continue;
        const t=tileAt(nx,ny);if(t==='D'&&!goal)continue;if(avoid&&t===','&&!goal)continue;if(npcAt(nx,ny)&&!goal)continue;prev.set(k,K(x,y));q.push([nx,ny]);}}return null;};
  return run(true)||run(false);}
function navTarget(){if(NAV.npc){const s=NPCST[NAV.npc];return {x:s.x,y:s.y,adj:true};}return {x:NAV.x,y:NAV.y,adj:blockedT(NAV.x,NAV.y)};}
function navRefresh(){if(!NAV){navPath=null;if(G.ok)G.scenes.town.setTrail(null);return;}const t=navTarget();navPath=findPath(t.x,t.y,t.adj);if(G.ok)G.scenes.town.setTrail(navPath,t);}
function setNav(nav,walk){NAV=nav;autoWalk=!!walk;navRefresh();renderTownHud();if(!navPath){toast('No route from here.');autoWalk=false;return;}if(autoWalk)autoStep();}
function clearNav(){NAV=null;navPath=null;autoWalk=false;if(G.ok)G.scenes.town.setTrail(null);renderTownHud();}
function autoStep(){if(!autoWalk||!NAV||stepping||!townActive())return;if(!navPath||!navPath.length)return arrivedNav();let [x,y]=navPath[0];
  if(!canStep(x,y)){navRefresh();if(!navPath||!navPath.length||!canStep(navPath[0][0],navPath[0][1])){autoWalk=false;renderTownHud();toast('Something is in the way. Step around it.');return;}[x,y]=navPath[0];}
  tryMove(x>P.x?'right':x<P.x?'left':y>P.y?'down':'up');}
function arrivedNav(){const nav=NAV;clearNav();if(!nav)return;
  if(nav.npc){const n=NPCS.find(x=>x.id===nav.npc),s=NPCST[n.id];P.dir=s.x>P.x?'right':s.x<P.x?'left':s.y>P.y?'down':'up';talkTo(n);}
  else if(nav.face){P.dir=nav.x>P.x?'right':nav.x<P.x?'left':nav.y>P.y?'down':'up';interact();}
  else if(nav.zone!=null)toast('You made it. Walk around in the tall grass to find battles.');}
function nextMove(){if(!townActive())return;if(NAV){autoWalk=!autoWalk;renderTownHud();if(autoWalk){navRefresh();autoStep();}return;}
  const r=recs().find(r=>r.go);if(!r){toast('Nothing urgent. Wander, battle, and learn phrases.');return;}setNav(r.go);toast('Next move: '+r.t);}

/* people */
async function talkTo(n){BUSY=true;held=null;autoWalk=false;const s=NPCST[n.id];s.dir=OPP[P.dir];s.next=performance.now()+9000;show('dialog');townZoom(.62);
  const rec=npcRec(n.id);if(!rec.met){for(const l of n.hi)await say(n.n,l[0],l[1]);rec.met=1;}
  const i=(NPC_PH[n.id]||[])[rec.n];
  if(i!=null){const p=PHRASES[i];await say(n.n,p.es,`“${p.en.replace(/[.!?]+$/,'')}” · ${p.note}`);
    const q=phraseFrom(i,0);q.label='Say it back';q.meta=`${esc(n.n)} wants to hear it from you`;const r=await dlgAsk(q);
    if(r.res!=='miss'){rec.n++;S.pesos+=12;const ups=gainXP(8);const ok=rnd([['¡Eso! Así mismo.','That\'s it! Exactly like that.'],['¡Muy bien, mijo!','Very good, son!'],['¡Perfecto, parce!','Perfect, buddy!']]);
      await say(n.n,ok[0],`${ok[1]} (+12 pesos · +8 XP)`);if(ups.length){SFX.lvl();await say('Xolo',`¡Subiste al nivel ${S.lvl}!`,`Level ${S.lvl}! HP and MP restored.`,'fire');}}
    else await say(n.n,'Tranquilo, la próxima vez.','No worries. Come back and try it again.');}
  else await spar(n);
  show('dialog',false);townZoom(1);BUSY=false;save();renderTownHud();}
/* once someone has taught you everything, they spar with you: Emily and Abuela Carmen run a sobremesa, everyone else a 3-question drill */
const SOBRE=[
 ['Her dad pours you another tinto.',['Gracias, señor. Muy amable.','Gracias, parce. Bacano.','Dame otro, pues.'],'With her dad, keep it respectful: señor and a polite thank-you. Parce is for friends.'],
 ['Abuela Carmen asks if you want more ajiaco.',['Sí, señora, con mucho gusto. Está delicioso.','Sí, dame más.','No, gracias, estoy mamado.'],'Con mucho gusto plus a compliment wins the table. Estoy mamado is too casual here.'],
 ['Her mom asks what you do for work.',['Trabajo en la Fuerza Aérea, señora.','Trabajas en la Fuerza Aérea.','Estoy de turno, parce.'],'Talk about yourself with the yo form: trabajo. Señora keeps it respectful.'],
 ['Her dad asks: «¿Y usted de dónde es?»',['Soy de Georgia, señor.','Estoy de Georgia, señor.','Eres de Georgia.'],'Where you\'re from uses ser: soy de... He used usted, so stay formal.'],
 ['Emily leans over: «¿Te gusta la comida?»',['¡Sí, me encanta, mi amor!','Sí, le encanta.','Sí, me gustan la comida.'],'With Emily, tú is right. Me encanta goes with one singular thing.'],
 ['The abuela says: «Que Dios lo bendiga, mijo.»',['Amén. Igualmente, señora.','Gracias, parce.','Listo.'],'«Amén, igualmente» is the warm, respectful answer.'],
 ['Her uncle laughs: «Tutéame, hombre, no me trate de usted.»',['Listo, tío. ¿Y cómo estás?','Sí, señor. ¿Cómo está usted?','Bueno, ¿cómo están ustedes?'],'Tutéame means "use tú with me," so switch to tú: ¿cómo estás?'],
 ['The night ends and you thank her parents.',['Muchas gracias por recibirme en su casa.','Gracias por recibirme en tu casa, parce.','Chao, bacano.'],'Su casa addresses them with usted. A real thank-you on the way out goes a long way.']];
async function spar(n){const rec=npcRec(n.id),now=Date.now(),paid=!rec.spar||now-rec.spar>36e5,fam=n.topic==='fam';
  const hi=fam?['¿Practicamos la sobremesa? Tres momentos.','Shall we practice the sobremesa? Three moments.']:['¿Un repaso rápido? Tres preguntas.','A quick drill? Three questions.'];
  await say(n.n,hi[0],hi[1]+(paid?' (Pays up to 49 pesos.)':' (Practice round. Rewards come back in an hour.)'));
  const reg={vl:4,gmax:2.1,topic:n.topic==='you'?'core':n.topic,tenses:['pres']},picks=shuf(range(SOBRE.length)).slice(0,3);let ok=0;
  for(let i=0;i<3;i++){let q;
    if(fam){const [sit,opts,why]=SOBRE[picks[i]];q={kind:'scene',label:'Sobremesa',prompt:esc(sit),answer:opts[0],opts:shuf(opts),type:'mc',why,speak:opts[0]};}
    else if(i===2&&(NPC_PH[n.id]||[]).length)q=phraseFrom(rnd(NPC_PH[n.id]),0);
    else q=vocabQ(reg,4,0);
    q.label=`${n.n} · ${i+1} of 3`;const r=await dlgAsk(q);if(r.res!=='miss')ok++;}
  let line=ok===3?['¡Impecable! Así se habla.','Flawless! That\'s how you talk.']:ok?['Bien, bien. Ya casi.','Good, good. Almost there.']:['Tranquilo, la próxima.','No worries, next time.'];
  let note=`${ok} of 3 right`;if(paid){const pay=ok*8+(ok===3?25:0);S.pesos+=pay;gainXP(ok*4);rec.spar=now;note+=` · +${pay} pesos · +${ok*4} XP`;}
  await say(n.n,line[0],`${line[1]} (${note})`);}

/* buildings and panels */
let PANELBACK=null;
function openPanel(html,back){const w=$('#panelWin');w.innerHTML=html;show('panel');PANELBACK=back||closePanel;w.scrollTop=0;const f=w.querySelector('.opt:not(:disabled)');if(f)f.focus();return w;}
function closePanel(){show('panel',false);PANELBACK=null;SFX.back();renderTownHud();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();}
function enterBuilding(b){SFX.ok();if(b.id==='tienda')return openShop();if(b.id==='clinica')return openClinic();
  if(b.r>=S.unlocked)return lockedMsg(REGIONS[b.r-1]);openRegion(b.r);}
async function lockedMsg(prev){BUSY=true;show('dialog');await say('Xolo','Está cerrado, parce.',`It's locked, buddy. Beat ${FOES[prev.boss].en} at ${prev.name} first.`,'miss');show('dialog',false);BUSY=false;}
const ROOMS=r=>[{id:r+'a',kind:'conj',t:'Verb Lab',d:'Conjugate in the '+REGIONS[r].tenses.map(t=>TENSE_ES[t].toLowerCase()).join(', ')},
  {id:r+'b',kind:'vocab',t:'Word Bank',d:(TOPICS[REGIONS[r].topic]||'Everything you learned')+' vocabulary'},
  {id:r+'c',kind:r===0?'gram':'pvi',t:r===0?'Grammar Gym':'Story Logic',d:r===0?'Ser, estar, gustar, and articles':'Preterite or imperfect'}];
const starsHtml=n=>`<span class="stars" aria-label="${n} of 3 stars">${[0,1,2].map(i=>`<i class="${i<n?'on':''}">★</i>`).join('')}</span>`;
function openRegion(r){const R=REGIONS[r],seen=S.seen[R.id],clear=S.cleared[R.id],boss=FOES[R.boss],rooms=ROOMS(r);
  const w=openPanel(`<div class="win-title">Region ${r+1} of 5 ${clear?'<span class="chip ok">Cleared</span>':`<span class="chip boss">Boss: ${esc(boss.en)}</span>`}</div>
   <div class="nw-name">${esc(R.name)}</div><div class="nw-sub">${esc(R.sub)} · Practice: ${R.tenses.map(t=>TENSE_ES[t]).join(', ')}</div><div class="nw-sep"></div>
   <div class="opts"><button class="opt" data-a="story">${seen?'Replay the story scene':'Story scene'}<span class="sub">${seen?'Review':'Start here · bonus XP'}</span></button>
   <div class="p-sec">Training rooms</div>
   ${rooms.map(m=>`<button class="opt room" data-room="${m.id}"><span class="room-t">${m.t}<span class="room-d">${esc(m.d)}</span></span><span class="sub">${starsHtml(S.stars[m.id]||0)}</span></button>`).join('')}
   <div class="p-sec">Boss</div>
   <button class="opt boss-opt" data-a="boss" ${seen?'':'disabled'}>${esc(boss.name)}<span class="sub">${seen?(clear?'Rematch · ':'')+esc(boss.en):'Watch the story first'}</span></button>
   <button class="opt" data-a="exit">Leave<span class="sub"><span class="gl o" role="img" aria-label="Circle button"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.4"/></svg></span></span></button></div>`);
  w.querySelector('[data-a="story"]').onclick=()=>{show('panel',false);PANELBACK=null;playStory(r).then(()=>openRegion(r));};
  w.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>{SFX.ok();openBrief(r,rooms.find(m=>m.id===b.dataset.room));});
  w.querySelector('[data-a="boss"]').onclick=()=>bossFight(r);w.querySelector('[data-a="exit"]').onclick=closePanel;}
function briefHtml(r,m){const R=REGIONS[r];
  if(m.kind==='conj'){const vs=['hablar','comer','vivir'];return `<p class="brief-p">Regular endings. Find the stem, then add the ending for the person. Irregular verbs break these, and the game tells you when they do.</p>`+
    R.tenses.slice(0,3).map(t=>`<div class="lbl">${TENSE_ES[t]}</div><div class="ctab-wrap"><table class="ctab"><tr><th></th>${vs.map(v=>`<th>${v}</th>`).join('')}</tr>${[0,1,2,3,4].map(p=>`<tr><td>${PERS[p]}</td>${vs.map(v=>`<td>${conj(v,t,p)}</td>`).join('')}</tr>`).join('')}</table></div>`).join('')+
    `<p class="brief-tip">Critical hits need every accent. Type <b>e'</b> for é and <b>n~</b> for ñ.</p>`;}
  if(m.kind==='vocab'){const ws=shuf(VOCAB.filter(w=>w.l<=R.vl&&(!R.topic||w.t===R.topic))).slice(0,8);return `<p class="brief-p">Words you'll meet in here. Tap one to hear it.</p><div class="opts">${ws.map(w=>`<button class="opt nb" data-say="${esc(w.es)}"><span class="nb-es">${esc(w.es)}</span><span class="sub">${esc(w.en)}</span></button>`).join('')}</div>`;}
  if(m.kind==='pvi')return `<p class="brief-p">Preterite is a photo: one finished event. Imperfect is the video playing in the background: habits, scenes, and things in progress.</p><ul class="brief-l">${['comp','lim','hab','bg','int','desc'].map(k=>`<li>${esc(RULES[k])}</li>`).join('')}</ul>`;
  return `<p class="brief-p">The rules that win most grammar fights at this level.</p><ul class="brief-l">${GRAM.filter(g=>g[2]<=R.gmax).slice(0,5).map(g=>`<li><b>${esc(fillBlanks(g[0],g[1][0]))}</b> ${esc(g[3])}</li>`).join('')}</ul>`;}
function openBrief(r,m){const w=openPanel(`<div class="win-title">Training room · ${esc(REGIONS[r].name)} <span>Best ${starsHtml(S.stars[m.id]||0)}</span></div><div class="nw-name">${esc(m.t)}</div>
   <div class="nw-sub">${esc(m.d)}. Every Attack in this fight uses these questions. Get 90% right (at least 3 answers) for 3 stars, 70% for 2.</div><div class="nw-sep"></div>
   <div class="brief">${briefHtml(r,m)}</div><div class="nw-sep"></div>
   <div class="opts"><button class="opt" id="bGo">Start training<span class="sub">Battle</span></button><button class="opt" id="bBack">Back<span class="sub"><span class="gl o" role="img" aria-label="Circle button"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.4"/></svg></span></span></button></div>`,()=>{SFX.back();openRegion(r);});
  w.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>canHear()?speak(b.dataset.say):toast('Turn on Spanish voice in Settings to hear words.'));
  $('#bGo').onclick=()=>{show('panel',false);PANELBACK=null;const R=REGIONS[r];startBattle(Array.from({length:Math.random()<.5?2:1},()=>rnd(R.foes)),false,r,{...m,ans:0,ok:0});};
  $('#bBack').onclick=()=>{SFX.back();openRegion(r);};$('#bGo').focus();}
// the doorman checks one phrase the boss is about to throw at you, and that phrase is its first special attack
function gatePhrase(reg){const top=range(PHRASES.length).filter(i=>PHRASES[i].t===reg.topic),pool=top.length?top:range(PHRASES.length);
  const due=pool.find(i=>S.srs['h:'+i]&&S.srs['h:'+i].due<=Date.now());return due!=null?due:rnd(pool);}
async function bossFight(r){show('panel',false);PANELBACK=null;BUSY=true;show('dialog');townZoom(.55);
  const R=REGIONS[r],sig=gatePhrase(R),p=PHRASES[sig];
  await say('El Portero','Un momento, parce. Antes de entrar…','Hold on, buddy. Before you go in…');
  await say('El Portero',`${FOES[R.boss].name} siempre ataca con esta frase.`,`${FOES[R.boss].en} always attacks with this phrase. Show me you know it.`);
  const q=phraseFrom(sig);q.label='Door check';q.meta='The boss will use this one';const res=await dlgAsk(q);const ok=res.res!=='miss';
  if(ok)await say('El Portero','¡Eso es! Siga, pues.','That\'s it! Go on in, then. You start the fight with a Racha of 2.');
  else await say('El Portero',`Apréndasela: «${p.es}»`,`Learn it: “${p.es}” means “${p.en.replace(/[.!?]+$/,'')}.” It's coming your way in there.`);
  await sayAll(R.talk);show('dialog',false);townZoom(1);startBattle([R.boss],true,r,null,{sig,ok});}

/* the Clinic: missed answers come back as wounds when they're due */
const dueWounds=()=>S?Object.keys(S.srs).filter(k=>S.srs[k].due<=Date.now()&&keyLabel(k)):[];
const fmtDue=ms=>ms<36e5?Math.max(1,Math.round(ms/6e4))+' min':ms<864e5?Math.round(ms/36e5)+' h':Math.round(ms/864e5)+' days';
function qFromKey(k){const a=k.split(':');try{switch(a[0]){
  case 'c':return conjFrom(a[1],a[2],+a[3]);case 'p':return pviFrom(+a[1]);case 'g':return gramFrom(+a[1]);case 'h':{const q=phraseFrom(+a[1],9000);q.label='Phrase';return q;}
  case 'v':{const w=VOCAB.find(x=>x.es===k.slice(2));return w?vocabFrom(w,4,9000):null;}
  case 's':{const i=+a[1],s=SENT[i];return {kind:'listen',key:k,label:'Listening',meta:'What does it mean?',prompt:`«${esc(s.es)}»`,answer:s.en,opts:shuf([s.en,...shuf(SENT.filter((x,j)=>j!==i)).slice(0,3).map(x=>x.en)]),type:'mc',time:12000,why:`«${s.es}» means: ${s.en}`,speak:s.es};}}}catch(e){}return null;}
function openClinic(){const due=dueWounds(),next=Object.values(S.srs).filter(s=>s.due>Date.now()).sort((a,b)=>a.due-b.due)[0];
  const w=openPanel(`<div class="shop-head"><div class="shop-face clinic-face" aria-hidden="true">+</div><div><div class="who">Enfermera Luz · La Clínica</div><div class="say">«${due.length?'Tranquilo, aquí lo curamos.':'¡Está sano, mijo!'}»<br><i>${due.length?'Relax, we\'ll patch you up here.':'You\'re healthy, son!'}</i></div></div></div>
   <div class="win-title">Wounds <span>Answers you missed, due for review</span></div>
   <p class="nb-empty">${due.length?`<b>${due.length}</b> wound${due.length>1?'s are':' is'} due. Each one you get right heals you, pays 6 pesos, and comes back later at a longer gap.`:next?`Nothing is due. The next wound opens in ${fmtDue(next.due-Date.now())}.`:'No wounds yet. Anything you miss in battle ends up here for review.'}</p>
   <div class="opts"><button class="opt" id="cGo" ${due.length?'':'disabled'}>Treat ${due.length?Math.min(8,due.length)+' ':''}wound${Math.min(8,due.length)===1?'':'s'}<span class="sub">Review quiz</span></button><button class="opt" id="cBack">Leave<span class="sub"><span class="gl o" role="img" aria-label="Circle button"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.4"/></svg></span></span></button></div>`);
  $('#cGo').onclick=()=>treatWounds(due.slice(0,8));$('#cBack').onclick=closePanel;}
async function treatWounds(keys){const w=$('#panelWin');let ok=0,n=0;PANELBACK=()=>{};
  for(const k of keys){const q=qFromKey(k);if(!q)continue;n++;q.label=`Wound ${n} of ${keys.length} · ${q.label}`;const r=await ask(q,{host:w,noTimer:true});if(r.res!=='miss'){ok++;S.pesos+=6;S.hp=Math.min(maxHP(),S.hp+Math.round(maxHP()*.08));}}
  save();SFX.heal();
  openPanel(`<div class="r-title" style="font-size:44px">Treated</div><div class="r-rows"><div class="r-row"><span>Healed</span><b>${ok} of ${n}</b></div><div class="r-row"><span>Pesos</span><b>+${ok*6}</b></div></div>
   <p class="nb-empty">Right answers come back later at a longer gap. The ones you missed stay in the Clinic.</p><div class="opts"><button class="act wide" id="cDone">Back to town</button></div>`);$('#cDone').onclick=closePanel;}

/* Today's orders: the best next moves, each with a gold trail */
const REC_LVL=[1,3,5,7,9];
const doorGo=(id,label)=>{const b=BUILD.find(b=>b.id===id);return {x:b.door[0],y:b.door[1],b:id,label};};
function zoneGo(z){const [x0,y0,x1,y1]=GRASS[z];let best=null,bd=1e9;const cx=(x0+x1)/2,cy=(y0+y1)/2;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(tileAt(x,y)!==',')continue;const d=Math.abs(x-cx)+Math.abs(y-cy);if(d<bd){bd=d;best={x,y};}}return {...best,zone:z,label:'Tall grass · '+REGIONS[z].name};}
function recs(){const out=[],due=dueWounds().length;
  if(S.sp){const can=SKILLS.filter(s=>sk(s.id)<s.max&&!skillLock(s));if(can.length)out.push({t:`Spend ${S.sp} skill point${S.sp>1?'s':''}`,why:`New moves are waiting: ${can.slice(0,3).map(s=>s.n).join(', ')}${can.length>3?', and more':''}.`,act:()=>{MTAB='skills';openMenu();}});}
  if(due)out.push({t:`Treat ${due} wound${due>1?'s':''} at the Clinic`,why:'Answers you missed are due for review. Getting them right now is what makes them stick.',go:doorGo('clinica','La Clínica')});
  const g=REGIONS.findIndex((R,i)=>i<S.unlocked&&!S.cleared[R.id]);
  if(g>=0){const R=REGIONS[g],bid=BUILD.find(b=>b.r===g).id;
    if(!S.seen[R.id])out.push({t:`Play the story at ${R.name}`,why:`Region ${g+1} opens with its story scene, which unlocks the boss.`,go:doorGo(bid,R.name)});
    ROOMS(g).filter(m=>(S.stars[m.id]||0)<2).slice(0,2).forEach(m=>out.push({t:`Train in the ${m.t} at ${R.name}`,why:`${m.d}. ${S.stars[m.id]?`You have ${S.stars[m.id]} star. Aim for 2 or more.`:'Not tried yet.'}`,go:doorGo(bid,R.name)}));
    if(S.lvl<REC_LVL[g])out.push({t:`Level up in the tall grass near ${R.name}`,why:`You're level ${S.lvl}. Level ${REC_LVL[g]} is about right for ${FOES[R.boss].en}.`,go:zoneGo(g)});
    else if(S.seen[R.id])out.push({t:`Fight ${FOES[R.boss].en} at ${R.name}`,why:`You're level ${S.lvl}, ready for the boss.`,go:doorGo(bid,R.name)});}
  else out.push({t:'Every region is cleared',why:'Keep it sharp: treat wounds, earn 3 stars in every room, and learn phrases from people in town.',go:null});
  const n=NPCS.find(n=>npcHasLesson(n.id));if(n)out.push({t:`Learn a phrase from ${n.n}`,why:'People in town teach real Colombian phrases. Each one pays 12 pesos.',go:{npc:n.id,label:n.n}});
  const left=CHESTS.filter(c=>!S.chests[c.id]&&(TZ[c.y][c.x]<0||TZ[c.y][c.x]<S.unlocked));
  if(left.length){const c=left.sort((a,b)=>Math.abs(a.x-P.x)+Math.abs(a.y-P.y)-Math.abs(b.x-P.x)-Math.abs(b.y-P.y))[0];
    out.push({t:`Find a treasure chest (${CHESTS.length-Object.keys(S.chests).length} left in town)`,why:'Chests hold pesos, items, gear, and sometimes a skill point. They glow gold on the minimap.',go:{x:c.x,y:c.y,label:'Treasure chest',face:true}});}
  if(!n){const sp=NPCS.find(n=>{const r=S.npc[n.id];return !r||!r.spar||Date.now()-r.spar>36e5;});if(sp)out.push({t:`Spar with ${sp.n}`,why:sp.topic==='fam'?'Practice a sobremesa: usted or tú, at the dinner table. Up to 49 pesos.':'A 3-question drill on their topic. Up to 49 pesos.',go:{npc:sp.id,label:sp.n}});}
  return out;}
function openOrders(){if(!townActive())return;SFX.ok();const R=recs();
  const w=openPanel(`<div class="win-title">Today's orders <span>Lv ${S.lvl} · ${dueWounds().length} wounds due</span></div><div class="nw-name">Next moves</div>
   <div class="nw-sub">Pick one and follow the gold trail, or tap Auto-walk.</div><div class="nw-sep"></div>
   <div class="opts">${R.map((r,i)=>`<button class="opt room" data-i="${i}" ${r.go||r.act?'':'disabled'}><span class="room-t"><span>${i===0&&(r.go||r.act)?'<span class="chip ok">Best</span> ':''}${esc(r.t)}</span><span class="room-d">${esc(r.why)}</span></span><span class="sub">${r.act?'Open':r.go?'Go':''}</span></button>`).join('')}
   <button class="opt" id="oBack">Close<span class="sub"><span class="gl o" role="img" aria-label="Circle button"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.4"/></svg></span></span></button></div>`);
  w.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const r=R[+b.dataset.i];show('panel',false);PANELBACK=null;if(r.act)return r.act();setNav(r.go);toast('Follow the gold trail, or tap Auto-walk.');});$('#oBack').onclick=closePanel;}

/* deck and tap controls */
/* minimap: a static layer redrawn only when regions open, plus live dots for you, people, and the gold trail */
const MM={base:null,key:''},MMS=3;
const hexOf=n=>'#'+n.toString(16).padStart(6,'0');
function miniBase(){const c=document.createElement('canvas');c.width=MW*MMS;c.height=MH*MMS;const x=c.getContext('2d');x.fillStyle='#24452a';x.fillRect(0,0,c.width,c.height);
  for(let y=0;y<MH;y++)for(let i=0;i<MW;i++){const t=TM[y][i],col=t==='='?'#8f7f66':t==='#'?'#10241a':t===','?(TZ[y][i]<S.unlocked?'#3f9a3c':'#4b3f60'):t==='F'?'#5fe8ff':t==='C'?'#e2572b':null;if(col){x.fillStyle=col;x.fillRect(i*MMS,y*MMS,MMS,MMS);}}
  BUILD.forEach(b=>{x.fillStyle=b.r!=null?(b.r>=S.unlocked?'#5a6070':S.cleared[REGIONS[b.r].id]?'#62f5a5':hexOf(REGIONS[b.r].accent)):b.id==='clinica'?'#2ee68a':'#f5c64a';
    x.fillRect(b.x0*MMS,b.y0*MMS,(b.x1-b.x0+1)*MMS,(b.y1-b.y0+1)*MMS);x.fillStyle='#1a1300';x.fillRect(b.door[0]*MMS,b.door[1]*MMS,MMS,MMS);});
  MM.base=c;}
let mmFrame=0;
function drawMini(now){if(++mmFrame%3||$('#town').hidden||!S)return;const cv=$('#minimap');if(!cv)return;const key=S.unlocked+'|'+Object.keys(S.cleared).length;if(MM.key!==key||!MM.base){MM.key=key;miniBase();}
  const x=cv.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(MM.base,0,0);
  if(navPath){x.fillStyle='#ffd34d';navPath.forEach(([a,b])=>x.fillRect(a*MMS+1,b*MMS+1,1,1));}
  CHESTS.forEach(c=>{if(S.chests[c.id])return;x.fillStyle=Math.sin(now/220)>0?'#ffe9a8':'#ffb02e';x.fillRect(c.x*MMS,c.y*MMS,MMS,MMS);});
  NPCS.forEach(n=>{const s=NPCST[n.id];if(!s)return;x.fillStyle=npcHasLesson(n.id)?'#ffd34d':'#3de8ff';x.fillRect(s.x*MMS,s.y*MMS,MMS,MMS);});
  x.fillStyle='#ffffff';x.beginPath();x.arc(P.x*MMS+1.5,P.y*MMS+1.5,2.2+Math.sin(now/180),0,Math.PI*2);x.fill();}
// on phones the map is too small to aim at, so the first tap blows it up and the second one picks the spot
const mmSmall=()=>matchMedia('(max-width:760px),(max-height:540px)').matches;
function mmZoom(on){const cv=$('#minimap');cv.classList.toggle('zoom',on);let bd=$('#mmBack');
  if(on&&!bd){bd=document.createElement('div');bd.id='mmBack';bd.className='mm-back';bd.innerHTML='<div class="mm-tip">Tap where you want to walk</div>';bd.onclick=()=>{SFX.back();mmZoom(false);};$('#town').appendChild(bd);}else if(!on&&bd)bd.remove();}
$('#minimap').addEventListener('click',e=>{if(!townActive())return mmZoom(false);const zoomed=e.currentTarget.classList.contains('zoom');
  if(!zoomed&&mmSmall()){SFX.ok();return mmZoom(true);}const r=e.currentTarget.getBoundingClientRect();if(zoomed)mmZoom(false);const tx=Math.floor((e.clientX-r.left)/r.width*MW),ty=Math.floor((e.clientY-r.top)/r.height*MH);
  const t=tileAt(tx,ty);if(t==='B'){const b=BUILD.find(b=>tx>=b.x0&&tx<=b.x1&&ty>=b.y0&&ty<=b.y1);if(b)return setNav(doorGo(b.id,b.n),true);}
  if(t==='#'||t==='F')return toast('Tap a path, a building, or open ground.');setNav({x:tx,y:ty,label:'Map point'},true);});
// double-tap a D-pad direction and hold it to run
let lastTap={d:null,t:0};
document.querySelectorAll('#dpad button').forEach(b=>{const d=b.dataset.d;
  b.addEventListener('pointerdown',e=>{e.preventDefault();ac();const now=performance.now();P.touchRun=lastTap.d===d&&now-lastTap.t<320;lastTap={d,t:now};
    b.classList.add('on');held=d;if(autoWalk){autoWalk=false;renderTownHud();}tryMove(d);});
  const up=()=>{b.classList.remove('on');if(held===d){held=null;P.touchRun=false;}};['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,up));});
$('#aBtn').addEventListener('click',()=>{ac();if(!$('#dialog').hidden){if(DLG)DLG.next();return;}interact();});
$('#ordBtn').onclick=openOrders;$('#menuBtn').onclick=()=>openMenu();$('#autoBtn').onclick=nextMove;
$('#gl').addEventListener('click',e=>{if(G.mode!=='town'||!G.ok||!townActive())return;const h=G.scenes.town.pick(e.clientX,e.clientY);if(!h)return;
  if(h.npc){const n=NPCS.find(x=>x.id===h.npc),s=NPCST[n.id];if(Math.abs(s.x-P.x)+Math.abs(s.y-P.y)===1){P.dir=s.x>P.x?'right':s.x<P.x?'left':s.y>P.y?'down':'up';return talkTo(n);}return setNav({npc:n.id,label:n.n},true);}
  if(h.x===P.x&&h.y===P.y)return;const t=tileAt(h.x,h.y);if(t==='B'){const b=BUILD.find(b=>h.x>=b.x0&&h.x<=b.x1&&h.y>=b.y0&&h.y<=b.y1);if(b)return setNav(doorGo(b.id,b.n),true);}
  if(t==='#'||t==='F')return;setNav({x:h.x,y:h.y,label:t==='C'?'Tinto cart':t==='T'?'Treasure chest':'Here',face:t==='C'||t==='T'},true);});

/* ===== battle ===== */
let B=null,CMDBACK=null;
const alive=()=>B.foes.filter(f=>f.cur>0);
const heroAnchor=()=>G.ok?{obj:BS().hero,dy:5.6}:{el:$('#pHero')};
const xoloAnchor=()=>G.ok?{obj:BS().xolo,dy:2.6}:{el:$('#pXolo')};
const foeAnchor=f=>G.ok?{obj:BS().foes[f.k],dy:f.boss?4.5:3.4}:{el:$('#foe'+f.k)};
function bBanner(t){const el=$('#bBanner');if(t){el.textContent=t;el.classList.add('on');}else el.classList.remove('on');$('#battle').classList.toggle('bn-on',!!t);}
const BOSS_TIPS={servidor:'Xolo: The server glitches letters in your prompts. Use the context!',desvelo:'Xolo: At 2 AM the haze doubles spell costs. A critical hit clears it!',silencio:'Xolo: The Silence can steal the words. Listen closely!',nervios:'Xolo: If the Nerves get to you, choose Defend to breathe (respira).',olvido:'Xolo: The Forgetting gets worse once it\'s hurt. Stay sharp to the end!'};
async function startBattle(ids,boss,ri,room,gate){BUSY=true;held=null;autoWalk=false;const reg=REGIONS[ri];
  B={reg,room:room||null,boss:!!boss,foes:ids.map((id,k)=>({id,k,...FOES[id],max:FOES[id].hp,cur:FOES[id].hp,turns:0})),guard:false,shield:0,misses:0,revived:false,
    flow:0,seen:new Set(),glitch:!!boss&&ids[0]==='servidor',silence:0,nerves:0,sig:gate?gate.sig:null,combo:gate&&gate.ok?2:0,bestCombo:gate&&gate.ok?2:0};
  SFX.swoosh();music(null);$('#swirl').classList.add('on');await bwait(880);
  show('town',false);show('panel',false);show('dialog',false);show('battle');$('#qWin').hidden=true;setScene('battle');if(G.ok)BS().setup(reg,B.foes);
  music(boss?'boss':'battle');$('#swirl').classList.remove('on');renderFoes();renderParty();$('#cmdWin').hidden=true;
  bBanner(room?`Training · ${room.t}`:boss?`${B.foes[0].name} (${B.foes[0].en})`:B.foes.length>1?'Enemies appear!':`${B.foes[0].name} (${B.foes[0].en}) appears!`);await bwait(1300);
  const f0=B.foes[0];if(boss&&f0.weak){S.known[f0.id]=1;renderFoes();bBanner(`Xolo: It's weak to ${KIND_ES[f0.weak]}!`);await bwait(1500);}
  if(boss&&BOSS_TIPS[f0.id]){bBanner(BOSS_TIPS[f0.id]);await bwait(2200);}
  if(boss&&f0.id==='silencio')B.silence=1;
  bBanner('');heroTurn();}
function renderFoes(){$('#foeWin').innerHTML=`<div class="win-title">Enemies</div>`+B.foes.map(f=>`<div class="foe-row ${f.cur<=0?'dead':''}" id="foe${f.k}"><div><span class="n">${esc(f.name)}</span><div class="fen">${esc(f.en)}</div></div><span class="t">${f.boss?'<span class="tag boss">BOSS</span>':''}${f.weak&&S.known[f.id]?`<span class="tag">WEAK: ${esc(KIND_ES[f.weak]).toUpperCase()}</span>`:''}</span><div class="bar foe"><i style="width:${clamp(f.cur/f.max,0,1)*100}%"></i></div></div>`).join('');}
function pstat(l,v,m,c){const p=clamp(v/m,0,1)*100;return `<div class="p-stat"><div class="v"><span>${l}</span><b>${Math.max(0,Math.round(v))}/${m}</b></div><div class="bar ${c}${c==='hp'&&p<30?' low':''}"><i style="width:${p}%"></i></div></div>`;}
const rachaCap=()=>1.5+sk('racha')*.25;
const rachaMult=()=>B?Math.min(rachaCap(),1+.1*B.combo):1;
function renderParty(act){const st=B&&B.haze?'2 AM haze · spells ×2':B&&B.nerves>0?'Nervous · half time':B&&B.shield>0?`Shield · ${B.shield}`:B&&B.guard?'Guarding':`Lv ${S.lvl}`,fl=B?B.flow:0;
  const ra=B&&B.combo>=2?`<span class="racha">Racha ${B.combo} · ×${rachaMult().toFixed(1)}</span>`:'';
  $('#partyWin').innerHTML=`<div class="win-title">Party ${ra}<span>${st}</span></div>
  <div class="p-row ${act==='hero'?'cur':''} ${S.hp<=0?'ko':''}" id="pHero"><span class="n">Empathik</span>${pstat('HP',S.hp,maxHP(),'hp')}${pstat('MP',S.mp,maxMP(),'mp')}</div>
  <div class="p-row ${act==='xolo'?'cur':''} ${S.xhp<=0?'ko':''}" id="pXolo"><span class="n">Xolo</span>${pstat('HP',S.xhp,xMax(),'hp')}${sk('coro')?`<div class="p-stat flow ${fl>=100?'full':''}"><div class="v"><span>Flow</span><b>${fl>=100?'El Coro ready':Math.round(fl)+'%'}</b></div><div class="bar xp"><i style="width:${fl}%"></i></div></div>`:'<div></div>'}</div>`;}
function addFlow(n){if(!B||!n||!sk('coro'))return;const was=B.flow>=100;B.flow=Math.min(100,B.flow+n);if(!was&&B.flow>=100){setTimeout(()=>{toast('Flow is full! El Coro (Drop the Hook) is ready.');SFX.lvl();},700);}}
function setCmd(title,rows,back){CMDBACK=back||null;const w=$('#cmdWin');if(back)rows=[...rows,['Back','',()=>{SFX.back();back();},false]];
  w.innerHTML=`<div class="win-title">${esc(title)}${back?'<span><span class="gl o" role="img" aria-label="Circle button"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.4"/></svg></span>Back</span>':''}</div><div class="opts">${rows.map((r,i)=>`<button class="opt${r[5]?' '+r[5]:''}" data-i="${i}" ${r[3]?'disabled':''}>${esc(r[0])}<span class="${r[4]||'sub'}">${esc(r[1]||'')}</span></button>`).join('')}</div>`;
  w.hidden=false;w.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const r=rows[+b.dataset.i];if(r[0]!=='Back')SFX.ok();r[2]();});const f=w.querySelector('.opt:not(:disabled)');if(f)f.focus();}
function hideCmd(){$('#cmdWin').hidden=true;CMDBACK=null;}
const itemCount=()=>Object.values(S.items).reduce((a,b)=>a+b,0);
function heroTurn(){if(checkEnd())return;if(S.hp<=0)return xoloTurn();B.guard=false;renderParty('hero');camShot(null);cmdMain();}
function cmdMain(){setCmd('Empathik',[
  ...(B.flow>=100?[['★ El Coro','Drop the hook · hits all, heals',actCoro,false,'sub','coro']]:[]),
  ['Attack','Conjugate a verb',()=>target(actAttack)],
  ['Magic',ownedSpells().length?'Uses MP':'Learn spells in Skills',cmdMagic,!ownedSpells().length],
  ['Vocab','Quick hit · +6 MP',()=>target(actVocab)],
  ['Item',`${itemCount()} in bag`,cmdItems,itemCount()===0],
  ['Defend',B.nerves>0?'Breathe: calms the Nerves':'Half damage · +8 MP',actDefend],
  ['Flee',B.boss?'Not from a boss':'Escape',actFlee,B.boss]]);}
const spellCost=i=>SPELLS[i][1]*(B&&B.haze?2:1);
const ownedSpells=()=>SPELLS.map((s,i)=>i).filter(i=>sk(spellSkill(i)));
function cmdMagic(){setCmd(B.haze?'Magic · 2 AM haze, costs ×2':'Magic',ownedSpells().map(i=>{const s=SPELLS[i];return [s[0],`${s[3]} · ${spellCost(i)} MP`,i===0?()=>target(f=>castSpell(0,f),cmdMagic):()=>castSpell(i),S.mp<spellCost(i),'cost'];}),cmdMain);}
function cmdItems(){setCmd('Items',Object.keys(ITEMS).filter(k=>S.items[k]>0).map(k=>[ITEMS[k][0],`×${S.items[k]} · ${ITEMS[k][1]}`,()=>useItemBattle(k),k==='vela'&&S.xhp>0]),cmdMain);}
function target(fn,back){const a=alive();if(a.length===1)return fn(a[0]);setCmd('Target',a.map(f=>[`${f.name} (${f.en})`,`${f.cur}/${f.max} HP`,()=>fn(f)]),back||cmdMain);}
function dmgCalc(base,r,q,weak){const speed=q.time?clamp(1.25-(r.ms/q.time)*.6,.75,1.25):1;return Math.max(1,Math.round(base*(r.res==='crit'?critMult():1)*speed*(weak?1.5:1)*(r.half?.5:1)*(.92+Math.random()*.16)));}
function pulseBloom(s){if(G.bloom)G.bloom.strength=Math.max(G.bloom.strength,s);}
function applyFoeDmg(f,d,crit,weak){if(f.cur<=0)return;f.cur=Math.max(0,f.cur-d);popNum(String(d),crit?'crit':'',foeAnchor(f));
  if(weak){setTimeout(()=>popNum('WEAK!','weak',{...foeAnchor(f),dy:(f.boss?7:5.5)}),120);S.known[f.id]=1;}
  if(crit){SFX.crit();pulseBloom(1.6);}else SFX.hit();flashFoe(f.k,crit);if(G.ok){const p=BS().foes[f.k].position;fxBurst(p,crit?0xffd34d:B.reg.accent,crit?120:60,crit?16:11);BS().shake=crit?1.3:.5;}
  renderFoes();if(f.cur<=0)killFoe(f);}
function killFoe(f){if(!G.ok)return;const m=BS().foes[f.k];m.userData.busy=true;const p=m.position.clone();setTimeout(()=>{fxBurst(p,0xffffff,160,18,.9);fxRing(p,B.reg.accent,1,14,.9,p.y);},250);
  const s0=m.scale.x;tween(700,k=>{m.scale.setScalar(s0*(1-k));m.rotation.y+=.2;m.position.y+=.05;}).then(()=>{m.visible=false;});}
function healHero(n){if(S.hp<=0)return;n=Math.min(n,maxHP()-S.hp);S.hp+=n;popNum('+'+n,'heal',heroAnchor());if(G.ok)fxHealAt(BS().hero);}
function healXolo(n){if(S.xhp<=0)return;n=Math.min(n,xMax()-S.xhp);S.xhp+=n;popNum('+'+n,'heal',xoloAnchor());if(G.ok)fxHealAt(BS().xolo);}

async function heroDash(targets,onHit,crit,magic){
  if(!G.ok){await bwait(220);onHit();await bwait(380);return;}
  const W=BS(),h=W.hero,from=W.home.hero.clone();h.userData.busy=true;camShot('hero');
  if(magic){SFX.magic();await tween(300,k=>{h.position.y=from.y+Math.sin(k*Math.PI)*1.6;});targets.forEach(f=>fxPillar(W.foes[f.k].position,crit?0xffd34d:B.reg.accent));await bwait(320);onHit();await bwait(650);}
  else{const m=W.foes[targets[0].k],dest=m.position.clone().add(V3(-4.4,0,0));dest.y=0;await tween(240,k=>{h.position.lerpVectors(from,dest,k);h.position.y=Math.sin(k*Math.PI)*1.2;});
    fxSlash(m.position,crit?0xffd34d:0x8ff6ff);onHit();await bwait(crit?420:240);await tween(320,k=>{h.position.lerpVectors(dest,from,k);});}
  h.position.copy(from);h.userData.busy=false;camShot(null);}
async function heroWhiff(){if(!G.ok){await bwait(500);return;}const W=BS(),h=W.hero,from=W.home.hero.clone(),d=from.clone().add(V3(3,0,0));h.userData.busy=true;
  await tween(200,k=>h.position.lerpVectors(from,d,k));await tween(380,k=>{h.position.lerpVectors(d,from,k);h.rotation.z=Math.sin(k*Math.PI)*.3;});h.rotation.z=0;h.userData.busy=false;}
async function xoloDash(f,onHit){if(!G.ok){await bwait(220);onHit();await bwait(300);return;}const W=BS(),x=W.xolo,from=W.home.xolo.clone(),m=W.foes[f.k],dest=m.position.clone().add(V3(-3.6,0,0));dest.y=Math.max(1.5,dest.y-1);x.userData.busy=true;
  await tween(260,k=>{x.position.lerpVectors(from,dest,k);x.rotation.x=-k*.6;});fxSlash(m.position,0x3de8ff);onHit();await bwait(200);await tween(320,k=>{x.position.lerpVectors(dest,from,k);x.rotation.x=-(1-k)*.6;});x.rotation.x=0;x.userData.busy=false;}
async function xoloCast(){if(!G.ok){await bwait(400);return;}const x=BS().xolo,y0=BS().home.xolo.y;x.userData.busy=true;SFX.magic();await tween(500,k=>{x.position.y=y0+Math.sin(k*Math.PI)*2.2;x.rotation.y=Math.PI/2+k*Math.PI*2;});x.rotation.y=Math.PI/2;x.userData.busy=false;}
async function foeDash(f,tg,onHit){if(!G.ok){await bwait(260);onHit();await bwait(300);return;}const W=BS(),m=W.foes[f.k],from=m.userData.home.clone(),t=tg==='hero'?W.hero:W.xolo,dest=t.position.clone().add(V3(4.5,1.5,0));m.userData.busy=true;
  await tween(300,k=>m.position.lerpVectors(from,dest,k));onHit();await bwait(220);await tween(380,k=>m.position.lerpVectors(dest,from,k));m.userData.busy=false;}

/* hero questions go through here so boss effects can apply */
function heroAsk(q){if(B.silence>0){q.silent=true;B.silence--;}return ask(q);}
async function heroHit(targets,q,r,mult){
  if(r.res==='miss'){popNum('MISS','miss',heroAnchor());B.misses++;await heroWhiff();return;}
  B.misses=0;const crit=r.res==='crit';if(crit&&B.haze){B.haze=0;renderParty();popNum('HAZE CLEARED','parry',{...heroAnchor(),dy:7});}
  const rm=rachaMult();if(B.combo>=2)popNum(`RACHA ×${rm.toFixed(1)}`,'weak',{...heroAnchor(),dy:7.5});
  await heroDash(targets,()=>{for(const f of targets)applyFoeDmg(f,dmgCalc(ATK()*mult*rm,r,q,f.weak===q.kind),crit,f.weak===q.kind);},crit,['pvi','gram','listen'].includes(q.kind));
  if(crit&&sk('duo')&&alive().length&&S.xhp>0)await xoloDuo();}
// Dúo: after a critical, Xolo chains a follow-up if you get the article right
async function xoloDuo(){bBanner('Dúo! Xolo jumps in');const r=await ask(duoQ(),{auto:true});bBanner('');if(r.res==='miss'||!alive().length)return;
  const f=rnd(alive());S.mp=Math.min(maxMP(),S.mp+5);renderParty();popNum('+5 MP','mp',{...heroAnchor(),dy:7});pulseBloom(1.3);
  await xoloDash(f,()=>applyFoeDmg(f,Math.round(xAtk()*1.7),false,false));}
function roomQ(kind){return kind==='vocab'?vocabQ(B.reg,4,7000):kind==='pvi'?pviQ(B.reg):kind==='gram'?gramQ(B.reg):conjQ(B.reg);}
async function actAttack(f){hideCmd();const q=B.room?roomQ(B.room.kind):conjQ(B.reg),r=await heroAsk(q);await heroHit([f],q,r,2);heroDone();}
async function actVocab(f){hideCmd();const q=vocabQ(B.reg,4,6500),r=await heroAsk(q);if(r.res!=='miss'){S.mp=Math.min(maxMP(),S.mp+6);renderParty('hero');popNum('+6 MP','mp',{...heroAnchor(),dy:7});}await heroHit([f],q,r,1.35);heroDone();}
async function castSpell(i,f){const [name,,kind]=SPELLS[i];hideCmd();S.mp-=spellCost(i);renderParty('hero');bBanner(name);
  const q=kind==='pvi'?pviQ(B.reg):kind==='gram'?gramQ(B.reg):kind==='listen'?listenQ(B.reg):vocabQ(B.reg,4,7000),r=await heroAsk(q);bBanner('');
  if(i===0)await heroHit([f],q,r,2.9);
  else if(i===1)await heroHit(alive(),q,r,1.6);
  else if(i===4)await heroHit(alive(),q,r,1.5);
  else if(r.res==='miss'){popNum('MISS','miss',heroAnchor());SFX.bad();await bwait(500);}
  else if(i===2){B.shield=r.res==='crit'?3:2;SFX.magic();if(G.ok){fxShieldAt(BS().hero);fxShieldAt(BS().xolo);}popNum('SHIELD','parry',heroAnchor());await bwait(700);}
  else{const k=r.res==='crit'?.5:.35;await xoloCast();healHero(Math.round(maxHP()*k));healXolo(Math.round(xMax()*k));SFX.heal();await bwait(600);}
  heroDone();}
// El Coro: spend a full Flow meter on two lyric bars; every bar you complete hits all foes and heals the party
async function actCoro(){hideCmd();B.flow=0;renderParty('hero');bBanner('El Coro · Drop the hook');pulseBloom(1.8);SFX.magic();
  const qs=coroQs();let good=0;for(const q of qs){const r=await ask(q);if(r.res!=='miss')good++;}bBanner('');
  speak(qs.map(q=>q.speak).join('. '));
  if(!good){popNum('MISS','miss',heroAnchor());await heroWhiff();return heroDone();}
  const t=alive();pulseBloom(2.2);await heroDash(t,()=>{for(const f of t)applyFoeDmg(f,Math.round(ATK()*(1.6+1.4*good)*(.92+Math.random()*.16)),good===2,false);},good===2,true);
  healHero(Math.round(maxHP()*.15*good));healXolo(Math.round(xMax()*.15*good));SFX.heal();await bwait(500);heroDone();}
async function useItemBattle(k){hideCmd();useItem(k);renderParty('hero');await bwait(800);heroDone();}
function useItem(k){if(!S.items[k])return;S.items[k]--;
  if(k==='tinto')B?healHero(50):(S.hp=Math.min(maxHP(),S.hp+50));
  if(k==='arepa')B?healHero(140):(S.hp=Math.min(maxHP(),S.hp+140));
  if(k==='panela'){S.mp=Math.min(maxMP(),S.mp+30);if(B)popNum('+30 MP','mp',heroAnchor());}
  if(k==='vela'){S.xhp=Math.round(xMax()*.5);if(B){popNum('REVIVED!','heal',xoloAnchor());if(G.ok)fxHealAt(BS().xolo);}}
  SFX.heal();}
async function actDefend(){hideCmd();B.guard=true;S.mp=Math.min(maxMP(),S.mp+8);const calm=B.nerves>0;B.nerves=0;renderParty('hero');popNum('+8 MP','mp',heroAnchor());
  if(calm)bBanner('«Respira.» You breathe, and the Nerves calm down.');if(G.ok)fxShieldAt(BS().hero);SFX.parry();await bwait(calm?1400:600);bBanner('');heroDone();}
async function actFlee(){hideCmd();if(Math.random()<.65){bBanner('Got away!');SFX.swoosh();await bwait(900);bBanner('');B.ending=true;return leaveBattle();}bBanner('Couldn\'t escape!');SFX.bad();await bwait(900);bBanner('');heroDone();}
function heroDone(){renderParty();if(checkEnd())return;xoloTurn();}
async function xoloTurn(){if(checkEnd())return;if(S.xhp<=0)return foesTurn();renderParty('xolo');await bwait(380);
  if(S.hp<=0&&!B.revived){B.revived=true;bBanner('Xolo: «¡Levántate, parce!» (Get up, buddy!)');await xoloCast();S.hp=Math.round(maxHP()*.35);popNum('+'+S.hp,'heal',heroAnchor());if(G.ok)fxHealAt(BS().hero);SFX.heal();await bwait(800);}
  else{const hr=S.hp>0?S.hp/maxHP():1,xr=S.xhp/xMax();
    const th=.4+sk('xheal')*.1,amt=.28+sk('xheal')*.08;
    if(Math.min(hr,xr)<th&&Math.random()<.75){bBanner('Xolo · Healing Bubble');await xoloCast();if(S.hp>0&&hr<=xr)healHero(Math.round(maxHP()*amt));else healXolo(Math.round(xMax()*amt));SFX.heal();await bwait(650);}
    else{const f=rnd(alive());bBanner('Xolo · Tail Whip');await xoloDash(f,()=>applyFoeDmg(f,Math.round(xAtk()*(.9+Math.random()*.3)),false,false));}}
  bBanner('');renderParty();if(checkEnd())return;foesTurn();}
async function foesTurn(){for(const f of alive()){if(checkEnd())return;await foeAct(f);}if(checkEnd())return;if(B.shield>0)B.shield--;if(B.nerves>0)B.nerves--;if(B.haze>0)B.haze--;renderParty();heroTurn();}
async function foeAct(f){if(f.cur<=0)return;
  // El Olvido's second phase: below half HP it throws every earlier boss's power at you at once
  if(f.id==='olvido'&&!B.phase2&&f.cur<=f.max/2){B.phase2=true;B.glitch=true;B.nerves=2;B.silence=1;renderParty();camShot('foe',f.k);pulseBloom(2.4);SFX.crit();if(G.ok)BS().shake=1.6;
    bBanner('El Olvido · Phase 2: «¡TODO SE BORRA!» (Everything fades!)');await bwait(2000);
    bBanner('Xolo: «¡No dejes que borre lo que aprendiste!» (Don\'t let it erase what you learned!)');await bwait(2400);bBanner('');camShot(null);}
  f.turns++;const sp=!!(f.boss&&f.turns%3===0);let tg=(S.hp<=0||(S.xhp>0&&Math.random()<.3))?'xolo':'hero';if(tg==='xolo'&&S.xhp<=0)tg='hero';if(tg==='hero'&&S.hp<=0)return;
  bBanner(`${f.en} · ${sp?f.sp:f.atq}`);camShot('foe',f.k);if(sp)pulseBloom(1.5);await bwait(sp?900:500);
  const r=await ask(sp?phraseQ(B.reg):parryQ(B.reg),{auto:true});
  let d=Math.round(f.atk*(sp?2.1:1)*(.85+Math.random()*.3));if(B.guard&&tg==='hero')d=Math.round(d*.5);if(B.shield>0)d=Math.round(d*.5);
  const anc=tg==='hero'?heroAnchor():xoloAnchor();camShot(null);
  await foeDash(f,tg,()=>{
    if(r.res!=='miss'){S.st.parries++;trophy('parry');if(S.st.parries>=15)trophy('parry15');popNum('PARRY','parry',anc);SFX.parry();pulseBloom(1.3);if(G.ok)fxShieldAt(tg==='hero'?BS().hero:BS().xolo);
      const c=Math.round(ATK()*(r.res==='crit'?.9:.55)*(sp?1.6:1));setTimeout(()=>applyFoeDmg(f,c,false,false),200);}
    else{if(tg==='hero')S.hp=Math.max(0,S.hp-d);else S.xhp=Math.max(0,S.xhp-d);popNum(String(d),sp?'crit':'',anc);SFX.hit();
      if(G.ok){const o=tg==='hero'?BS().hero:BS().xolo,p=o.position.clone();p.y+=2;fxBurst(p,0xff5468,60,10);BS().shake=sp?1.4:.6;}}
    renderParty();});
  // signature boss effects land with the special attack, parried or not
  if(sp&&f.id==='silencio'){B.silence=1;bBanner(canHear()?'The Silence steals your next prompt. Listen for it.':'The Silence blurs your next prompt.');await bwait(1500);}
  if(sp&&f.id==='nervios'){B.nerves=2;renderParty();bBanner('The Nerves halve your answer time. Defend to breathe.');await bwait(1500);}
  if(f.id==='desvelo'&&f.turns%2===0&&!B.haze){B.haze=3;renderParty();bBanner('2:00 AM haze: spells cost double until you land a critical hit.');await bwait(1700);}
  if(sp&&f.id==='olvido'&&B.phase2){B.nerves=2;B.silence=1;renderParty();bBanner('El Olvido blurs your words and rattles your nerves again.');await bwait(1500);}
  bBanner('');await bwait(300);}
function checkEnd(){if(!B||B.ending)return true;if(alive().length===0){B.ending=true;hideCmd();setTimeout(victory,900);return true;}if(S.hp<=0&&S.xhp<=0){B.ending=true;hideCmd();setTimeout(defeat,900);return true;}return false;}
function showResult(html,label,go){const w=$('#resultWin');w.innerHTML=html+`<button class="act wide" id="rGo">${label} <span class="gl x" role="img" aria-label="Cross button"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.2 5.2l5.6 5.6M10.8 5.2l-5.6 5.6"/></svg></span></button>`;show('result');const b=$('#rGo');b.onclick=()=>{SFX.ok();show('result',false);go();};setTimeout(()=>b.focus(),60);}
async function victory(){const b=B;$('#qWin').hidden=true;music(null);SFX.fanfare();camShot('party');
  // grass fights pay a bit more so the gap between bosses isn't a grind; streaks and new training stars pay extra
  let xp=Math.round(b.foes.reduce((s,f)=>s+f.xp,0)*(!b.boss&&!b.room?1.3:1));const pes=b.foes.reduce((s,f)=>s+f.pesos,0);let drop=b.boss?'vela':Math.random()<.35?rnd(['tinto','tinto','arepa','panela']):null;
  const rachaXP=Math.round(xp*Math.min(.5,.05*(b.bestCombo||0)));
  let roomRow='',starXP=0;if(b.room){const m=b.room,acc=m.ans?m.ok/m.ans:0,st=acc>=.9&&m.ans>=3?3:acc>=.7?2:1,prev=S.stars[m.id]||0;if(st>prev){S.stars[m.id]=st;starXP=(st-prev)*25;if(st===3)S.pesos+=30;}
    roomRow=`<div class="r-row up"><span>${esc(m.t)} · ${m.ok} of ${m.ans} right</span><b>${starsHtml(st)}</b></div>${starXP?`<div class="r-row"><span>New stars</span><b>+${starXP} XP${st===3&&prev<3?' · +30 pesos':''}</b></div>`:''}`;}
  S.pesos+=pes;if(drop)S.items[drop]++;S.st.wins++;trophy('first');if(S.pesos>=500)trophy('rich');
  let newReg=-1,bossSP=false;if(b.boss){const id=b.reg.id,idx=REGIONS.indexOf(b.reg);if(!S.cleared[id]){S.cleared[id]=true;S.sp=(S.sp||0)+1;bossSP=true;trophy(id);if(idx+1<REGIONS.length&&S.unlocked<idx+2){S.unlocked=idx+2;newReg=idx+1;}}}
  const ups=gainXP(xp+rachaXP+starXP);
  if(S.xhp<=0)S.xhp=Math.round(xMax()*.25);if(S.hp<=0)S.hp=1;save();await bwait(900);if(ups.length)SFX.lvl();
  const newGear=newReg>=0?Object.values(GEAR).filter(g=>g.r===newReg).map(g=>g.n):[];
  const rows=[['Experience',`+${xp} XP`],...(rachaXP?[[`Best racha ${b.bestCombo}`,`+${rachaXP} XP`]]:[]),['Pesos',`+${pes}`],...(drop?[['Loot',`${ITEMS[drop][0]} (${ITEMS[drop][1].split(' · ')[0]})`]]:[])];
  const upRows=ups.map(u=>`<div class="r-row up"><span>Level ${u.lvl}! HP +${u.hp} · MP +${u.mp} · ATK +${u.atk}</span><b>+1 skill point</b></div>`).join('')
    +(bossSP?'<div class="r-row up"><span>First win against this boss</span><b>+1 skill point</b></div>':'')
    +(newGear.length?`<div class="r-row"><span>New at Doña Rosa's: ${esc(newGear.join(', '))}</span></div>`:'')
    +(ups.length||bossSP?`<div class="r-row"><span>Spend skill points in Menu → Skills</span><b>${S.sp} to spend</b></div>`:'');
  const line=newReg>=0?[`Se abrió el camino a ${REGIONS[newReg].name}. ¡Vamos, parce!`,`The road to ${REGIONS[newReg].name} is open. Let's go, buddy!`]:b.boss?['¡Qué berraco! El jefe cayó.','That was tough! The boss is down.']:rnd([['¡De una! Así se hace.','For sure! That\'s how it\'s done.'],['Limpio, parce.','Clean, buddy.'],['¡Qué bacano! Ni lo pensaste.','Awesome! You didn\'t even hesitate.']]);
  showResult(`<div class="r-title">Victory</div><div class="r-rows">${rows.map(r=>`<div class="r-row"><span>${r[0]}</span><b>${esc(r[1])}</b></div>`).join('')}${roomRow}${upRows}</div><div class="r-x">${xoloSvg(ups.length||b.boss?'fire':'hype')}<span>«${esc(line[0])}»<br><i>${esc(line[1])}</i></span></div>`,'Continue',
    async()=>{B=null;if(b.boss&&b.reg.id==='medellin'&&!S.endingSeen)return playEnding();leaveBattle(newReg,b.room?b.reg:null);});}
async function defeat(){$('#qWin').hidden=true;music(null);SFX.bad();await wait(500);
  showResult(`<div class="r-title lose">You fainted</div><div class="r-x">${xoloSvg('miss')}<span>«Tranquilo, parce.»<br><i>Easy, buddy.</i> Mistakes are where your brain actually learns. Xolo carries you back to Don Lucho's tinto cart to rest. You lose a quarter of your pesos.</span></div>`,'Wake up in town',
    ()=>{B=null;fullHeal();S.pesos=Math.floor(S.pesos*.75);S.pos={x:CART[0]-1,y:CART[1],dir:'right'};save();leaveBattle();});}
async function leaveBattle(newReg=-1,roomReg=null){await fadeTo(true);B=null;BUSY=false;show('battle',false);enterTown();await fadeTo(false);
  if(newReg>=0){const R=REGIONS[newReg];banner(R.name,'New region unlocked');setNav(doorGo(BUILD.find(b=>b.r===newReg).id,R.name));toast(`${R.name} is open. Follow the gold trail.`);}
  else if(roomReg)openRegion(REGIONS.indexOf(roomReg));}
async function playEnding(){BUSY=true;await fadeTo(true);show('battle',false);enterTown();BUSY=true;music('title');show('dialog');townZoom(.6);await fadeTo(false);
  await sayAll(ENDING);S.endingSeen=true;save();show('dialog',false);townZoom(1);
  showResult(`<div class="r-title">The End</div><div class="r-rows"><div class="r-row"><span>Level</span><b>${S.lvl}</b></div><div class="r-row"><span>Correct answers</span><b>${S.st.ok} of ${S.st.ans}</b></div><div class="r-row"><span>Parries</span><b>${S.st.parries}</b></div><div class="r-row"><span>Trophies</span><b>${Object.keys(S.trophies).length} of ${Object.keys(TROPHIES).length}</b></div></div><div class="r-x">${xoloSvg('fire')}<span>«Gracias por jugar, parce.»<br><i>Thanks for playing, buddy.</i> The town stays open, so come back and practice any time.</span></div>`,'Keep exploring',
    ()=>{BUSY=false;renderTownHud();});}

/* ===== menu ===== */
let MTAB='estado',WIPE=false,CODEBOX=false;
function openMenu(){if(!townActive())return;SFX.ok();show('menu');WIPE=false;CODEBOX=false;renderMenu();}
/* save codes: the whole save as base64 text, so progress and review history can move between devices */
const SAVE_TAG='HZ1:';
function saveCode(){return SAVE_TAG+btoa(unescape(encodeURIComponent(JSON.stringify(S))));}
async function copySaveCode(){save(true);const code=saveCode();
  try{await navigator.clipboard.writeText(code);SFX.ok();toast('Save code copied. Paste it into Load a save code on your other device.');}
  catch(e){CODEBOX=true;renderMenu('#codeIn');const t=$('#codeIn');t.value=code;t.select();toast('Copy the code from the box below.');}}
function loadSaveCode(txt){let o=null;try{const raw=String(txt||'').trim().replace(/\s+/g,'');o=JSON.parse(decodeURIComponent(escape(atob(raw.startsWith(SAVE_TAG)?raw.slice(SAVE_TAG.length):raw))));}catch(e){}
  if(!o||typeof o!=='object'||!o.lvl){SFX.bad();toast('That code didn\'t work. Copy the whole code and try again.');return;}
  try{localStorage.setItem(KEY,JSON.stringify(o));}catch(e){}const s=loadSave();if(!s){SFX.bad();toast('Couldn\'t save on this device.');return;}
  S=s;if(S.hp<=0)fullHeal();CODEBOX=false;SFX.lvl();show('menu',false);enterTown();toast(`Save loaded · Level ${S.lvl}`);}
function closeMenu(){show('menu',false);SFX.back();renderTownHud();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();}
const fmtTime=s=>`${Math.floor(s/3600)}:${String(Math.floor(s/60)%60).padStart(2,'0')}`;
const skillLock=s=>s.boss&&!S.cleared[s.boss]?`Beat ${FOES[REGIONS.find(r=>r.id===s.boss).boss].en} to unlock`:s.lv&&S.lvl<s.lv?`Unlocks at level ${s.lv}`:'';
function learnSkill(id){const s=SKILLS.find(x=>x.id===id);if(!s||sk(id)>=s.max||skillLock(s)||!S.sp)return;S.sk[id]=sk(id)+1;S.sp--;trophy('skill');
  if(id==='hp')S.hp=Math.min(maxHP(),S.hp+20);SFX.lvl();toast(s.spell!=null?`New spell: ${s.n}. Find it under Magic in battle.`:id==='coro'?'El Coro unlocked: crits and parries now charge your Flow meter.':id==='duo'?'Dúo unlocked: Xolo follows up your critical hits.':`${s.n} is now rank ${sk(id)}.`);save(true);}
function renderMenu(focusSel){const tabs=[['estado','Status'],['skills',`Skills${S.sp?` (${S.sp})`:''}`],['cuaderno','Notebook'],['objetos','Items'],['trofeos','Trophies'],['ajustes','Settings']];let body='';
  if(MTAB==='skills'){body=`<div class="win-title">Skill points <span>${S.sp?`<b class="sp-left">${S.sp} to spend</b>`:'Earn them by leveling up and beating bosses'}</span></div>`+
    ['Empathik','Spells','Xolo'].map(tr=>`<div class="p-sec">${tr}</div><div class="opts">${SKILLS.filter(s=>s.tree===tr).map(s=>{const r=sk(s.id),lock=skillLock(s),maxed=r>=s.max;
      return `<button class="opt room skill ${maxed?'maxed':''}" data-skill="${s.id}" ${maxed||lock||!S.sp?'disabled':''}><span class="room-t"><span>${esc(s.n)} <span class="pips">${Array.from({length:s.max},(_,i)=>`<i class="${i<r?'on':''}"></i>`).join('')}</span></span><span class="room-d">${esc(s.d)}</span></span><span class="sub">${maxed?'Learned':lock?esc(lock):'1 point'}</span></button>`;}).join('')}</div>`).join('');}
  else if(MTAB==='cuaderno'){const tough=Object.entries(S.srs).filter(([,s])=>s.misses>0).sort((a,b)=>b[1].misses-a[1].misses).slice(0,10).map(([k,s])=>[keyLabel(k),s]).filter(x=>x[0]);
    body=`<div class="win-title">Trouble spots <span>Missed answers come back in battle until they stick</span></div>${tough.length?`<div class="opts">${tough.map(([L,s])=>`<button class="opt nb" data-say="${esc(L.es)}"><span class="nb-es">${esc(L.label)}</span><span class="sub">missed ${s.misses}× · ${s.box>=3?'getting solid':'still learning'}</span></button>`).join('')}</div>`:'<p class="nb-empty">Nothing here yet. Anything you miss in battle shows up here so you can review it.</p>'}
      <div class="win-title" style="margin-top:18px">Phrasebook <span>Tap a phrase to hear it</span></div>${Object.entries(TOPICS).map(([t,name])=>{const ps=PHRASES.filter(p=>p.t===t);return ps.length?`<h4 class="nb-topic">${esc(name)}</h4><div class="opts">${ps.map(p=>`<button class="opt nb" data-say="${esc(p.es)}" title="${esc(p.note)}"><span class="nb-es">${esc(p.es)}</span><span class="sub">${esc(p.en)}</span></button>`).join('')}</div>`:'';}).join('')}`;}
  else if(MTAB==='estado'){const acc=S.st.ans?Math.round(S.st.ok/S.st.ans*100):0;const st=[['Level',S.lvl],['Attack',ATK()],['HP',`${S.hp}/${maxHP()}`],['MP',`${S.mp}/${maxMP()}`],['Xolo HP',`${S.xhp}/${xMax()}`],['XP to next level',xpNext()-S.xp],['Accuracy',acc+'%'],['Best streak',S.st.best],['Critical hits',S.st.crits],['Parries',S.st.parries],['Wins',S.st.wins],['Play time',fmtTime(S.st.play)]];
    body=`<div class="stat-grid">${st.map(s=>`<div class="stat"><div class="k">${s[0]}</div><div class="v">${s[1]}</div></div>`).join('')}</div><div class="win-title" style="margin-top:16px">Gear <span>Tap an owned piece to equip it</span></div>${Object.entries(GEAR_SLOTS).map(([slot,label])=>{const own=Object.keys(GEAR).filter(id=>GEAR[id].slot===slot&&S.gear[id]);
      return `<div class="p-sec">${label}</div><div class="opts">${own.length?own.map(id=>`<button class="opt" data-equip="${id}" ${S.equip[slot]===id?'disabled':''}>${esc(GEAR[id].n)}<span class="sub">${gearDesc(GEAR[id])} · ${S.equip[slot]===id?'Equipped':'Equip'}</span></button>`).join(''):'<p class="nb-empty">Nothing yet. Doña Rosa sells these, and chests hide some.</p>'}</div>`;}).join('')}`;}
  else if(MTAB==='objetos'){body=`<div class="opts">${Object.keys(ITEMS).map(k=>`<button class="opt" data-use="${k}" ${!S.items[k]||k==='vela'?'disabled':''}>${ITEMS[k][0]} <span class="own">×${S.items[k]}</span><span class="sub">${k==='vela'?'Candle · battle only':ITEMS[k][1]}</span></button>`).join('')}</div>`;}
  else if(MTAB==='trofeos'){body=Object.entries(TROPHIES).map(([id,[tier,name,desc]])=>`<div class="troph ${S.trophies[id]?'':'locked'}">${cupSvg(tier)}<div><div class="tn">${esc(name)}</div><div class="td">${esc(desc)}</div></div><span class="chip ${S.trophies[id]?'ok':''}">${S.trophies[id]?'Earned':tier}</span></div>`).join('');}
  else{const tg=(k,l,d)=>`<button class="opt" data-set="${k}">${l}<span class="sub">${d}</span><span class="onoff ${S.set[k]?'on':''}">${S.set[k]?'ON':'OFF'}</span></button>`;
    body=`<div class="opts">${tg('mc','Multiple-choice conjugation','Easier on a phone or controller')}${tg('subs','English subtitles','Under Spanish dialogue')}${tg('voice','Spanish voice','Reads Spanish lines aloud')}${tg('fast','Fast battles','Shorter animations and pauses')}${tg('music','Music','')}
      <div class="p-sec">Move your save between devices</div>
      <button class="opt" data-code="copy">Copy save code<span class="sub">Paste it on your other phone or PC</span></button>
      <button class="opt" data-code="load">${CODEBOX?'Hide the import box':'Load a save code'}<span class="sub">Replaces the save on this device</span></button>
      ${CODEBOX?`<textarea class="save-code" id="codeIn" placeholder="Paste your save code here" spellcheck="false" aria-label="Save code"></textarea><button class="act wide" id="codeGo">Load this save</button>`:''}
      <div class="p-sec">Game</div>
      <button class="opt" data-x="title">Back to title screen<span class="sub">Your game stays saved</span></button>
      <button class="opt" data-x="wipe">${WIPE?'Press again to delete everything':'Delete save'}<span class="sub">${WIPE?'This can\'t be undone':''}</span></button></div>`;}
  $('#menuWin').innerHTML=`<div class="m-tabs">${tabs.map(t=>`<button class="m-tab ${MTAB===t[0]?'on':''}" data-t="${t[0]}">${t[1]}</button>`).join('')}</div><div class="m-body">${body}</div><div class="m-foot"><div class="prompts"><span><span class="gl o" role="img" aria-label="Circle button"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.4"/></svg></span>Close</span><span>$ ${S.pesos} pesos</span><button class="act ghost" id="mClose" style="margin-left:auto">Close</button></div></div>`;
  const w=$('#menuWin');
  w.querySelectorAll('.m-tab').forEach(b=>b.onclick=()=>{MTAB=b.dataset.t;WIPE=false;SFX.move();renderMenu(`.m-tab[data-t="${MTAB}"]`);});
  w.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>{if(!canHear()){toast('Turn on Spanish voice in Settings to hear phrases.');return;}speak(b.dataset.say);});
  w.querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>{learnSkill(b.dataset.skill);renderMenu(`[data-skill="${b.dataset.skill}"]`);});
  w.querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>{equipGear(b.dataset.equip);SFX.ok();renderMenu(`[data-equip="${b.dataset.equip}"]`);});
  w.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{useItem(b.dataset.use);save(true);toast(`Used: ${ITEMS[b.dataset.use][0]}`);renderMenu(`[data-use="${b.dataset.use}"]`);});
  w.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{const k=b.dataset.set;S.set[k]=!S.set[k];if(k==='music'){if(S.set.music){MZ.name=null;music('world');}else stopMusic();}if(k==='voice'&&!S.set.voice)try{speechSynthesis.cancel();}catch(e){}save(true);SFX.ok();renderMenu(`[data-set="${k}"]`);});
  w.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(b.dataset.x==='title'){show('menu',false);save();show('town',false);titleScreen();return;}if(!WIPE){WIPE=true;SFX.bad();renderMenu('[data-x="wipe"]');return;}try{localStorage.removeItem(KEY);}catch(e){}S=null;show('menu',false);show('town',false);titleScreen();toast('Save deleted');});
  w.querySelectorAll('[data-code]').forEach(b=>b.onclick=()=>{if(b.dataset.code==='copy')return copySaveCode();CODEBOX=!CODEBOX;SFX.move();renderMenu(CODEBOX?'#codeIn':'[data-code="load"]');});
  if($('#codeGo'))$('#codeGo').onclick=()=>loadSaveCode($('#codeIn').value);
  $('#mClose').onclick=closeMenu;
  const f=(focusSel&&w.querySelector(focusSel))||w.querySelector('.m-body button:not(:disabled)')||w.querySelector('.m-tab.on');if(f)f.focus();}

/* ===== shop ===== */
function openShop(){show('shop');renderShop(rnd(ROSA));}
function closeShop(){show('shop',false);SFX.back();renderTownHud();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();}
function equipGear(id){const g=GEAR[id];if(!g||!S.gear[id])return;const hp0=maxHP(),mp0=maxMP();S.equip[g.slot]=id;S.hp=clamp(S.hp+maxHP()-hp0,1,maxHP());S.mp=clamp(S.mp+maxMP()-mp0,0,maxMP());gearLookAll();save(true);}
function renderShop(line,focusSel){
  const row=(k,d,g)=>{if(!g)return `<button class="opt" data-k="${k}" data-g="0">${d[0]}<span class="own">×${S.items[k]}</span><span class="sub">${esc(d[1])} · <b style="color:var(--gold)">$${d[2]}</b></span></button>`;
    const own=S.gear[k],eq=S.equip[d.slot]===k,lock=d.r>=S.unlocked;
    return `<button class="opt" data-k="${k}" data-g="1" ${eq||lock?'disabled':''}>${esc(d.n)}<span class="sub">${lock?`Opens with ${esc(REGIONS[d.r].name)}`:`${gearDesc(d)} · ${own?(eq?'Equipped':'Owned · equip'):`<b style="color:var(--gold)">$${d.price}</b>`}`}</span></button>`;};
  $('#shopWin').innerHTML=`<div class="shop-head"><div class="shop-face" aria-hidden="true">R</div><div><div class="who">Doña Rosa · Shopkeeper</div><div class="say">«${esc(line[0])}»<br><i>${esc(line[1])}</i></div></div></div>
    <div class="win-title">Items <span>$ ${S.pesos} pesos</span></div><div class="opts">${Object.entries(ITEMS).map(([k,d])=>row(k,d,false)).join('')}</div>
    ${Object.entries(GEAR_SLOTS).map(([slot,label])=>`<div class="win-title" style="margin-top:14px">${label} gear</div><div class="opts">${Object.entries(GEAR).filter(([,d])=>d.slot===slot).map(([k,d])=>row(k,d,true)).join('')}</div>`).join('')}
    <div class="nw-sep"></div><button class="opt" id="sClose">Leave the shop<span class="sub"><span class="gl o" role="img" aria-label="Circle button"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.4"/></svg></span></span></button>`;
  const w=$('#shopWin');w.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>buy(b.dataset.k,b.dataset.g==='1'));$('#sClose').onclick=closeShop;
  const f=(focusSel&&w.querySelector(focusSel+':not(:disabled)'))||w.querySelector('.opt:not(:disabled)');if(f)f.focus();}
function buy(k,g){if(g&&S.gear[k]){equipGear(k);SFX.ok();renderShop(['Le queda muy bien, mijo.','It looks great on you, son.'],`[data-k="${k}"]`);return;}
  const d=g?GEAR[k]:ITEMS[k],price=g?d.price:d[2];if(S.pesos<price){SFX.bad();renderShop(['Uy, mijo, no le alcanza la plata.','Oh, son, you don\'t have enough money.'],`[data-k="${k}"]`);return;}
  S.pesos-=price;if(g){S.gear[k]=1;const cur=S.equip[d.slot];if(!cur||GEAR[cur].price<d.price)equipGear(k);if(Object.keys(GEAR).every(x=>S.gear[x]))trophy('gear');}else S.items[k]++;
  SFX.ok();save(true);renderShop(rnd(ROSA_BUY),`[data-k="${k}"]`);}

/* ===== title ===== */
let TITLEBACK=null;
function titleScreen(){B=null;BUSY=false;show('title');setScene('title');$('#titleMenu').hidden=true;$('#pressStart').hidden=false;TITLEBACK=null;if(AC)music('title');setTimeout(()=>$('#pressStart').focus(),50);}
$('#pressStart').onclick=()=>{ac();SFX.start();music('title');showTitleMenu(false);};
function showTitleMenu(confirmNew){const sv=loadSave(),m=$('#titleMenu');$('#pressStart').hidden=true;m.hidden=false;TITLEBACK=null;
  m.innerHTML=`<div class="opts">${sv?`<button class="opt" id="tCont">Continue<span class="sub">Lv ${sv.lvl} · ${Object.keys(sv.cleared).length} of 5 regions cleared</span></button>`:''}<button class="opt" id="tNew">${confirmNew?'Start over? Press again':'New game'}</button><button class="opt" id="tHow">How to play</button></div>`;
  if(sv)$('#tCont').onclick=async()=>{SFX.ok();S=sv;if(!S.hp&&!S.mp)fullHeal();await fadeTo(true);enterTown();await fadeTo(false);};
  $('#tNew').onclick=()=>{if(sv&&!confirmNew){SFX.bad();return showTitleMenu(true);}SFX.ok();newGame();};
  $('#tHow').onclick=()=>{SFX.ok();howTo();};
  const f=m.querySelector(confirmNew?'#tNew':'.opt');if(f)f.focus();}
function howTo(){const m=$('#titleMenu');TITLEBACK=()=>{SFX.back();showTitleMenu(false);};
  m.innerHTML=`<div class="howto"><h3>The story</h3><p>El Olvido (The Forgetting) is erasing your Spanish. Walk around Barrio Horizonte and visit five places from your life. In each building, play the story scene, train in its rooms, and beat the boss before you fly to Medellín.</p>
  <h3>Around town</h3><p>Talk to people to learn real Colombian phrases. Tall grass hides battles. Missed answers become wounds you treat at <b>La Clínica</b>. Open <b>Orders</b> for your best next move and a gold trail to follow. Nine treasure chests hide around town.</p>
  <h3>Growing stronger</h3><p>Every level-up and every first boss win gives a <b>skill point</b>. Spend them in Menu → Skills to learn spells, Xolo's Dúo, El Coro, and stat boosts. Doña Rosa stocks better gear as new regions open. Answer right several times in a row to build a <b>Racha</b> that multiplies your damage.</p>
  <h3>Battles</h3><p><b>Attack</b> asks you to conjugate a Spanish verb. Faster answers hit harder, and getting every accent right lands a <b>critical hit</b>. <b>Magic</b> uses preterite-vs-imperfect and grammar questions. <b>Vocab</b> is a quick hit that gives MP back.</p>
  <p>When an enemy attacks, answer the quick vocab question to <b>parry</b>: you take no damage and hit back. Every enemy is weak to one kind of question. Miss one and you'll see the right answer and the rule behind it.</p>
  <h3>Controls</h3><p>Walk with the arrow keys, WASD, the on-screen D-pad, or by tapping the ground. <b>Enter</b> or <span class="gl x" role="img" aria-label="Cross button"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.2 5.2l5.6 5.6M10.8 5.2l-5.6 5.6"/></svg></span> to talk and select, <b>Esc</b> or <span class="gl o" role="img" aria-label="Circle button"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.4"/></svg></span> to go back, <b>O</b> or <span class="gl s" role="img" aria-label="Square button"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4.9" y="4.9" width="6.2" height="6.2"/></svg></span> for Orders, <b>M</b> or <span class="gl t" role="img" aria-label="Triangle button"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 4.7l3.6 6.2H4.4z"/></svg></span> for the menu, <b>1 to 4</b> to answer fast.</p></div>
  <div class="nw-sep"></div><div class="opts"><button class="opt" id="tBack">Back</button></div>`;$('#tBack').onclick=TITLEBACK;$('#tBack').focus();}
async function newGame(){S=freshState();fullHeal();save(true);await fadeTo(true);enterTown();BUSY=true;show('dialog');townZoom(.55);await fadeTo(false);
  await sayAll(INTRO);
  await say('Xolo','Camina con las flechas o tocando el suelo. Habla con la gente: enseñan frases.','Walk with the arrows or by tapping the ground. Talk to people: they teach phrases.','chill');
  await say('Xolo','Si no sabes qué hacer, abre las órdenes del día. ¡Vamos!','If you don\'t know what to do next, open Orders. Let\'s go!','hype');
  show('dialog',false);townZoom(1);BUSY=false;banner('Barrio Horizonte','Your town');setNav(doorGo('base','La Base'));}

/* ===== input: keyboard, mouse, gamepad ===== */
function activeHost(){for(const id of ['result','menu','shop','panel']){if(!$('#'+id).hidden)return $('#'+id);}
  if(!$('#dialog').hidden)return $('#dWin');
  if(!$('#battle').hidden){if(!$('#qWin').hidden)return $('#qWin');if(!$('#cmdWin').hidden)return $('#cmdWin');return null;}
  if(!$('#title').hidden)return $('#title');return null;}
function navItems(h){return [...h.querySelectorAll('button')].filter(b=>!b.disabled&&!b.closest('[hidden]')&&!b.closest('.accs')&&b.offsetParent!==null);}
function moveFocus(d){const h=activeHost();if(!h)return;const it=navItems(h);if(!it.length)return;let i=it.indexOf(document.activeElement);i=i<0?0:(i+d+it.length)%it.length;it[i].focus();it[i].scrollIntoView({block:'nearest'});SFX.move();}
function confirmPress(){const h=activeHost();if(!h)return;const a=document.activeElement;
  if(DLG&&h===$('#dWin')&&!(a&&a.tagName==='BUTTON'&&h.contains(a))){DLG.next();return;}
  if(a&&a.tagName==='BUTTON'&&h.contains(a)&&!a.disabled){a.click();return;}
  if(a&&a.tagName==='INPUT')return;const it=navItems(h);if(it[0])it[0].focus();}
function goBack(){if(!$('#result').hidden)return;if(!$('#menu').hidden)return closeMenu();if(!$('#shop').hidden)return closeShop();if(!$('#panel').hidden&&PANELBACK)return PANELBACK();
  if(!$('#battle').hidden&&!$('#cmdWin').hidden&&CMDBACK){SFX.back();const f=CMDBACK;CMDBACK=null;return f();}
  if(!$('#title').hidden&&TITLEBACK)return TITLEBACK();}
function menuKey(){if(!$('#menu').hidden)closeMenu();else if(townActive())openMenu();}
const KEYD={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right',W:'up',S:'down',A:'left',D:'right'};
addEventListener('keydown',e=>{const k=e.key,inInput=e.target&&e.target.tagName==='INPUT';ac();if(e.target&&e.target.tagName==='TEXTAREA'){if(k==='Escape')e.target.blur();return;}if(k==='Shift')P.run=true;
  if(inInput){if(k==='ArrowUp'||k==='ArrowDown'){e.preventDefault();moveFocus(k==='ArrowUp'?-1:1);}if(k==='Escape')e.target.blur();return;}
  if(townActive()){const d=KEYD[k];
    if(d){e.preventDefault();held=d;if(autoWalk){autoWalk=false;renderTownHud();}tryMove(d);return;}
    if(k==='Enter'||k===' '||k==='z'||k==='Z'||k==='e'||k==='E'){e.preventDefault();interact();return;}
    if(k==='m'||k==='M'||k==='Escape'){e.preventDefault();openMenu();return;}
    if(k==='o'||k==='O'){openOrders();return;}if(k==='n'||k==='N'){nextMove();return;}return;}
  if(k==='ArrowLeft'||k==='ArrowUp'){e.preventDefault();moveFocus(-1);}
  else if(k==='ArrowRight'||k==='ArrowDown'){e.preventDefault();moveFocus(1);}
  else if(k==='Enter'||k===' '){e.preventDefault();confirmPress();}
  else if(k==='Escape'||k==='Backspace'){e.preventDefault();goBack();}
  else if(k==='m'||k==='M'){menuKey();}
  else if(/^[1-4]$/.test(k)){const q=!$('#qWin').hidden?$('#qWin'):!$('#dialog').hidden?$('#dWin'):!$('#panel').hidden?$('#panelWin'):null;if(q){const b=q.querySelectorAll('.qopt')[+k-1];if(b&&!b.disabled)b.click();}}});
addEventListener('keyup',e=>{if(e.key==='Shift')P.run=false;const d=KEYD[e.key]||KEYD[e.key.toLowerCase()];if(d&&held===d)held=null;});
addEventListener('blur',()=>{held=null;P.run=false;});
addEventListener('pointerdown',()=>ac(),{passive:true});
const PAD={prev:{},dir:null,rep:0,seen:false};
function pollPad(now){if(!navigator.getGamepads)return;let p=null;try{for(const g of navigator.getGamepads())if(g&&g.connected){p=g;break;}}catch(e){return;}if(!p)return;
  if(!PAD.seen){PAD.seen=true;if(S&&!S.set.mc){S.set.mc=true;save(true);toast('Controller connected. Conjugations switch to multiple choice.');}else toast('Controller connected.');}
  const b=i=>!!(p.buttons[i]&&p.buttons[i].pressed),edge=i=>{const v=b(i),w=PAD.prev[i];PAD.prev[i]=v;return v&&!w;};
  const cross=edge(0),circle=edge(1),square=edge(2),tri=edge(3),start=edge(9);
  const ax=p.axes[0]||0,ay=p.axes[1]||0;let d=null;if(b(12)||ay<-.6)d='up';else if(b(13)||ay>.6)d='down';else if(b(14)||ax<-.6)d='left';else if(b(15)||ax>.6)d='right';
  if(townActive()){if(cross)interact();if(square)openOrders();if(tri||start)openMenu();P.padRun=b(1);
    if(d){if(d!==PAD.dir&&autoWalk){autoWalk=false;renderTownHud();}held=d;tryMove(d);}else if(PAD.dir)held=null;PAD.dir=d;return;}
  if(cross)confirmPress();if(circle)goBack();if(tri||start)menuKey();
  if(d){if(d!==PAD.dir||now>PAD.rep){PAD.rep=now+(d!==PAD.dir?380:150);PAD.dir=d;moveFocus(d==='up'||d==='left'?-1:1);}}else PAD.dir=null;}

/* ===== boot ===== */
let last=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;G.clock+=dt;runTweens(now);pollPad(now);if(G.mode==='town'){npcTick(now);drawMini(now);}
  if(!G.ok||document.hidden)return;if(G.bloom)G.bloom.strength+=(.75-G.bloom.strength)*Math.min(1,dt*2.5);const sc=G.scenes[G.mode];if(sc&&sc.update)sc.update(dt,G.clock);if(G.comp)G.comp.render();else G.r.render(G.scene,G.cam);}
setInterval(()=>{if(S&&$('#title').hidden&&!document.hidden){S.st.play+=10;save(true);}},10000);
try{speechSynthesis.onvoiceschanged=()=>{};}catch(e){}
init3D();requestAnimationFrame(loop);titleScreen();

