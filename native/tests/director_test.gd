extends RefCounted
# El Director (teaching NPCs) and Ritmo (pacing). Fake clocks, a real profile and the
# real chapters.json; a small game double holds the map NPCs and the player tile.
const HOUR=3600
const DAY=86400
const NEVER_ON_MAP=["baye","okafor","rina","tachi","fredo","tari","lee","torres","cook"]

class FakeGame:
	var content
	var profile
	var npcs:Array=[]
	var builds:Array=[]
	var pos:=Vector2(17,21)
	var room_id:=""
	var living=null
	var snapshots:Array=[]
	func checkpoint():snapshots.append(profile.d.duplicate(true))

var t
var pf
var m
var g
var dir
var base=0
var chapters=[]

func at(day:int,hour:float)->int:
	return base+day*DAY+int(hour*HOUR)

func setup():
	pf=load("res://src/profile.gd").new(t.g.content,true)
	m=pf.memory
	m.bias=0
	base=m.day_start(20000)
	m.now_override=at(0,8)
	pf.d=pf.fresh()
	pf.d["director"]={}
	g=FakeGame.new()
	g.content=t.g.content;g.profile=pf
	g.npcs=t.g.content.world.NPCS.duplicate(true)
	# A stray Baye or a "Sargento" on the map must still never teach.
	g.npcs.append({"id":"okafor","n":"Baye","x":17,"y":22})
	g.builds=t.g.content.world.BUILD.duplicate(true)
	g.builds.append({"id":"casa_hogar","dx":22,"dy":32});g.builds.append({"id":"casa_muelle","dx":7,"dy":35})
	dir=load("res://src/director.gd").new(g)
	dir.load_data()
	chapters=dir.chapters

func chapter(cid:String)->Dictionary:
	for c in chapters:
		if c.id==cid:return c
	return {}

# Two lines of a chapter with different memory cards.
func two_items(cid:String)->Array:
	var out=[];var seen={}
	for it in chapter(cid).train:
		var k=dir.card_key(it)
		if seen.has(k):continue
		seen[k]=true;out.append(it)
		if out.size()==2:break
	return out

func miss(it:Dictionary,when:int):
	m.now_override=when
	var wrong=0
	for i in range(it.choices.size()):
		if it.choices[i].get("ok",false)!=true:wrong=i;break
	var ch=it.choices[wrong]
	pf.remember(str(it.get("concept",it.id)),false,false,"chapter",m.begin(pf.d),it.choices.size(),{"line":str(it.es),"picked":str(ch.es),"picked_en":str(ch.get("en","")),"why":str(ch.get("why",""))})

func open_all(upto:int):
	pf.d.chapters={}
	for i in range(upto):pf.d.chapters[chapters[i].id]={"stars_best":1,"train_done":true,"boss_won":true,"elite_won":false,"ribbon":true}

func run(test):
	t=test
	setup()
	print("TEST: El Director picker, teachers, Florida calls, one lesson per NPC per day")
	t.check(chapters.size()==14 and dir.items.size()>=100,"director reads 14 chapters and their lines")
	# Formula and target
	t.check(absf(dir.utility(.8,.8,0.0)-1.0)<.0001 and absf(dir.utility(.65,.8,.5)-exp(-.5)*1.3)<.0001,"U=exp(-((R-tg)/.15)^2/2)*(1+.6*weak)")
	t.check(absf(dir.target(at(0,8))-.75)<.0001,"build target clamps to [.75,.9]")
	for i in range(3):dir.observe(true,at(0,8))
	t.check(absf(dir.target(at(0,8))-.45)<.0001,"three rights: one peak challenge at .45")
	dir.observe(false,at(0,8));dir.observe(false,at(0,8))
	t.check(absf(dir.target(at(0,8)+10)-.85)<.0001 and dir.target(at(0,8)+91)<=.9,"two misses: relax .85 for 90 s")
	dir.recent.clear();dir.pace="build"
	# Deterministic picker: the cold missed line first, closed chapters left out.
	var a=two_items("c01")
	var c02=two_items("c02")
	miss(a[0],at(0,9))
	miss(a[1],at(2,8))
	miss(c02[0],at(0,9))
	m.now_override=at(2,9)
	var p1=dir.pick();var p2=dir.pick()
	t.check(not p1.is_empty() and p1[0].item==str(a[0].id),"the cold missed line comes first")
	t.check(p1.map(func(c):return c.item)==p2.map(func(c):return c.item),"picker is deterministic")
	t.check(p1.filter(func(c):return c.cid=="c02").is_empty(),"closed chapter lines are not taught")
	t.check(p1.size()==2 and p1[0].cold and not p1[1].cold,"only missed lines, today's answer is not cold")
	dir.pace="peak"
	var pk=dir.pick()
	var hardest=pk.size()==p1.size()
	for i in range(1,pk.size()):
		if pk[i-1].due==pk[i].due and pk[i-1].r>pk[i].r+.000001:hardest=false
		if pk[i].due and not pk[i-1].due:hardest=false
	t.check(hardest,"peak: the one challenge is the hardest due line (due first, then lowest R), not the coldest")
	dir.pace="build"
	open_all(1)
	var p3=dir.pick()
	t.check(p3.filter(func(c):return c.cid=="c02").size()==1,"an opened chapter's missed line joins")
	dir.update()
	var mk=dir.markers()
	var holders={}
	for id in dir.offers:holders[dir.offers[id].item]=id
	t.check(holders.get(str(a[0].id),"")=="boone","c01 line goes to Emily on the map")
	t.check(holders.get(str(c02[0].id),"")=="marsh","c02 line goes to Doña Rosa on the map")
	t.check(mk.size()==dir.offers.size() and mk.all(func(x):return x.tile is Vector2i),"markers give npc ids and tiles")
	# Lesson and the one quick check
	var ls=dir.open_lesson("marsh")
	t.check(not ls.is_empty() and str(ls.steps[0].es).to_lower().contains("repas") and not str(ls.steps[0].es).to_lower().contains("fallar") and ls.call==false,"lesson opens with a neutral «repasamos esto», never «te vi fallar»")
	var kinds=ls.steps.map(func(s):return s.kind)
	# c02 has no drawn card: intro, a fresh example from the same chapter, then the old pick.
	t.check(kinds.slice(0,3)==["intro","example","why"],"lesson: intro, a fresh example, then why the old pick missed "+str(kinds))
	var ex=ls.steps[1]
	var c02_lines=chapters[1].train.map(func(x):return str(x.es))+chapters[1].boss.items.map(func(x):return str(x.es))
	t.check(str(ex.es)!=str(c02[0].es) and str(ex.es) in c02_lines and not str(ex.answer).is_empty(),"the example is a different authored line from the same chapter, with its answer")
	t.check(str(ls.check.es)==str(c02[0].es),"the quick check is the original missed line")
	var good_es=""
	for c in ls.check.choices:
		if c.get("ok",false)==true:good_es=str(c.es)
	t.check(not ls.steps.any(func(s):return str(s.get("answer",""))==good_es or str(s.get("es",""))==good_es),"the check's answer is not shown before the pick")
	t.check(ls.steps[2].has("picked"),"lesson names the wrong pick from the notebook")
	var oks=ls.check.choices.filter(func(c):return c.get("ok",false)==true).size()
	t.check(ls.check.choices.size()==3 and oks==1,"quick check: three picks, one right")
	var before=int(m.row(pf.d,ls.concept).attempts)
	var guard=0
	while dir.phase=="steps" and guard<20:dir.action("hz_a");guard+=1
	t.check(dir.phase=="check","A walks through the lesson to the check")
	var good_slot=0
	for i in range(3):
		if ls.check.choices[i].get("ok",false)==true:good_slot=i
	dir.action(dir.SLOTS[good_slot])
	t.check(dir.graded and dir.right and int(m.row(pf.d,ls.concept).attempts)==before+1,"the check is graded once through profile.remember")
	dir.action("hz_x")
	t.check(int(m.row(pf.d,ls.concept).attempts)==before+1,"a second press does not grade again")
	dir.action("hz_a")
	t.check(not dir.active,"A closes the lesson")
	t.check(int(m.row(pf.d,ls.concept).wound.get("box",-1))==0,"a helped right after the lesson does not advance the wound")
	# One per NPC per day
	var more=c02[1]
	miss(more,at(2,9))
	m.now_override=at(2,10)
	dir.update()
	t.check(not dir.has_lesson("marsh") and dir.open_lesson("marsh").is_empty(),"Doña Rosa teaches once a day")
	t.check(dir.pick().filter(func(c):return c.item==str(c02[0].id)).is_empty(),"a taught line is not taught again today")
	var next_day=false
	for i in range(6):
		m.now_override=at(3,10)+i*95
		dir.update()
		if dir.has_lesson("marsh"):next_day=true;break
		for id in dir.offers.keys():
			if id!="marsh":dir.open_lesson(id);dir.close()
	t.check(next_day,"the next day Doña Rosa can teach again")
	# Florida relatives by phone only; Baye never; nobody from the family on the map.
	setup()
	open_all(13)
	for c in chapters:
		var it=two_items(c.id)[0]
		miss(it,at(0,9))
	var seen_npcs={};var calls_by={};var holder_of={}
	for k in range(30):
		m.now_override=at(1,9)+k*100
		g.pos=Vector2(17,21) if k%2==0 else Vector2(40,30)
		dir.update()
		for x in dir.markers():seen_npcs[x.npc_id]=true
		for c in dir.calls():calls_by[c.who]=true
		for id in dir.offers.keys():
			holder_of[dir.items[dir.offers[id].item].cid]=id
			dir.open_lesson(id);dir.close()
	var bad=seen_npcs.keys().filter(func(id):return id in NEVER_ON_MAP)
	t.check(bad.is_empty() and not seen_npcs.is_empty(),"no family member, Baye or Sargento is ever marked on the map (%s)"%str(bad))
	t.check(calls_by.keys().all(func(w):return w in ["rina","tachi"]),"only señorita Rina and Tía Tachi call")
	t.check(holder_of.get("c07","")=="call:rina" and holder_of.get("c13","")=="call:tachi","Rina's and Tachi's chapters come as phone calls")
	t.check(not str(holder_of.get("c05","")).is_empty() and not holder_of.get("c05","") in NEVER_ON_MAP and not str(holder_of.get("c05","")).begins_with("call:"),"Fredo's chapter goes to a neighbour on the map")

	var dup={}
	var once=true
	for id in holder_of.values():
		if dup.has(id):once=false
		dup[id]=true
	t.check(once,"no NPC teaches two lines in one day")
	return_visits()
	ritmo_tests()

func ritmo_tests():
	print("TEST: Ritmo rules, cooldowns, idle check-in and struggle support")
	var r=load("res://src/ritmo.gd").new(null)
	r.now_override=1000.0
	var items=[{"id":"i0","mode":"listen"},{"id":"i1","mode":"respond"},{"id":"i2","mode":"listen"},{"id":"i3","mode":"read"}]
	var rs={"i0":.9,"i1":.5,"i2":.1,"i3":.6}
	r.r_fn=func(it):return float(rs.get(str(it.id),0.0))
	for i in range(6):
		r.observe({"id":"x%d"%i,"ok":true,"secs":2.0,"mode":"listen","lesson":"c01"})
		r.now_override+=3.0
	t.check(r.pending=="easy" and r.toast().contains("difícil"),"too easy: six quick rights")
	var q=r.reorder([0,1,2,3],items)
	t.check(q[0]==2,"too easy: the lowest-R line goes next")
	var q2=r.reorder([0,1,2,3],items)
	t.check(q2==[0,1,2,3],"a rule moves one line once")
	for i in range(6):
		r.observe({"id":"y%d"%i,"ok":true,"secs":2.0,"mode":"listen"})
		r.now_override+=3.0
	t.check(r.pending=="","too easy waits 90 s")
	r.now_override+=91.0
	for i in range(6):r.observe({"id":"z%d"%i,"ok":true,"secs":2.0,"mode":"listen"})
	t.check(r.pending=="easy","too easy fires again after its cooldown");r.reorder([0,1],items);r.messages.clear()
	# Too hard
	r.now_override+=5.0
	for ok in [false,true,false,false]:r.observe({"id":"h","ok":ok,"secs":4.0,"mode":"respond"})
	t.check(r.pending=="hard" and r.calm() and r.window.is_empty() and r.messages.any(func(x):return x.contains("Tranquilo")),"three misses in five: calm, window cleared")
	q=r.reorder([0,1,2,3],items)
	t.check(q[0]==0,"too hard: the highest-R line goes next")
	for ok in [false,false,false]:r.observe({"id":"h2","ok":ok,"secs":4.0})
	t.check(r.pending=="","too hard waits 60 s")
	r.now_override+=61.0;r.window.clear()
	for ok in [false,false,false]:r.observe({"id":"h3","ok":ok,"secs":4.0})
	t.check(r.pending=="hard","too hard fires again after its cooldown");r.reorder([0,1],items);r.messages.clear()
	# Rushing
	r.now_override+=200.0;r.window.clear()
	for e in [[true,3.0],[false,1.0],[true,3.0],[false,1.2]]:r.observe({"id":"r","ok":e[0],"secs":e[1]})
	t.check(r.messages.any(func(x):return x.contains("Sin afán")) and r.pending=="","rushing: two quick misses in four, a calm reminder")
	r.window.clear();r.messages.clear()
	for e in [[true,3.0],[false,1.0],[true,3.0],[false,1.2]]:r.observe({"id":"r","ok":e[0],"secs":e[1]})
	t.check(not r.messages.any(func(x):return x.contains("Sin afán")),"rushing waits 180 s")
	# Idle
	r.messages.clear()
	r.shown("idle_q",r.now())
	r.now_override+=44.0
	t.check(r.toast()=="","no check-in before 45 s")
	r.now_override+=2.0
	t.check(r.toast().contains("¿Todo bien?") and r.toast()=="","one idle check-in per prompt, no grade")
	# Struggle mode
	var s=load("res://src/ritmo.gd").new(null)
	s.now_override=0.0
	for i in range(8):
		s.observe({"id":"s%d"%i,"ok":i%3==0,"secs":5.0});s.now_override+=10.0
	t.check(s.struggle and s.english_on() and absf(s.voice_scale()-.9)<.001,"struggling: English on, voice at .9x")
	for i in range(4):
		s.observe({"id":"g%d"%i,"ok":true,"secs":5.0});s.now_override+=10.0
	t.check(s.struggle,"struggle mode holds below .75")
	s.observe({"id":"g9","ok":true,"secs":5.0})
	t.check(not s.struggle and absf(s.voice_scale()-1.0)<.001,"struggle mode ends at .75")
	# Slow but right, confusions, skills
	var k=load("res://src/ritmo.gd").new(null)
	k.now_override=0.0
	for i in range(4):k.observe({"id":"fast","ok":true,"secs":3.0})
	k.observe({"id":"slow","ok":true,"secs":9.0})
	k.observe({"id":"w","ok":false,"secs":4.0,"picked":"Muy bien, ¿y tú?"})
	t.check(k.slow_but_right("slow") and not k.slow_but_right("fast"),"slow but right is flagged")
	t.check(k.top_confusions(1)==["w|Muy bien, ¿y tú?"],"confusions are counted")
	t.check(k.accuracy("respond")<1.0 and k.accuracy("oir")==.5,"accuracy tracked per skill")

func return_visits():
	print("TEST: delayed barrio return visits for previously supported greetings")
	setup()
	var c=chapter("c01")
	var visits=c.get("revisit",[])
	t.check(visits.size()==3,"three changed greeting situations are authored")
	var k=str(visits[0].concept)
	var k2=str(visits[1].concept)
	var k3=str(visits[2].concept)
	m.now_override=at(0,8)
	for key in [k,k2,k3]:pf.remember(key,true,true,"chapter",m.begin(pf.d),3)
	m.now_override=at(5,10)
	t.check(dir.pick().is_empty(),"no return visit before completing the chapter")
	open_all(1)
	m.now_override=at(0,18)
	t.check(dir.pick().is_empty(),"game progression cannot replace real spacing")
	m.now_override=at(5,10)
	var pool=dir.pick()
	t.check(pool.size()==3 and pool.all(func(it):return it.practice),"due supported concepts get changed visits without any wounds")
	t.check(m.wounded(pf.d).is_empty(),"support alone did not manufacture a wound")
	dir.update()
	t.check(dir.has_lesson("marsh") and dir.has_lesson("rivera") and dir.offers.size()==2,"actual speakers carry the optional visits, one per neighbor")
	t.check(dir.markers().size()==2 and dir.markers().all(func(it):return it.practice),"return visits advertise their own green information marker")
	var ls=dir.open_lesson("marsh")
	t.check(ls.get("practice",false) and dir.phase=="rehearse" and ls.teacher=="rosa","return starts with an original reply opportunity at Doña Rosa")
	t.check(g.snapshots.size()==1 and g.snapshots[0].director.used.has("marsh"),"opening visit checkpoints the daily guard before seeing any help")
	var before=int(m.row(pf.d,ls.concept).attempts)
	dir.action("hz_x")
	dir.action("hz_prev")
	dir.action("hz_prev")
	dir.action("hz_a")
	t.check(dir.phase=="check" and dir.english_seen and int(m.row(pf.d,ls.concept).attempts)==before,"show/hide help and reveal cards are ungraded")
	var good=0
	for i in range(ls.check.choices.size()):
		if ls.check.choices[i].ok:good=i
	dir.action(dir.SLOTS[good])
	t.check(dir.right and dir.memory_out.grade==2 and int(m.row(pf.d,ls.concept).attempts)==before+1,"a translated choice is Hard, no independent credit")
	var after=int(m.row(pf.d,ls.concept).attempts)
	dir.answer(good)
	t.check(int(m.row(pf.d,ls.concept).attempts)==after,"duplicate input cannot grade twice")
	dir.close()
	var dnew=pf.normalise(pf.d.duplicate(true))
	pf.d=dnew
	dir.update()
	t.check(not dir.has_lesson("marsh"),"reloaded daily state prevents repeated practice for credit")
	ls=dir.open_lesson("rivera")
	var a2=int(m.row(pf.d,ls.concept).attempts)
	dir.action("hz_b")
	t.check(not dir.active and int(m.row(pf.d,ls.concept).attempts)==a2,"declining an optional visit does not grade")
	dir.update()
	t.check(not dir.has_lesson("rivera"),"declined visit waits until another day, no rehearse/reopen exploit")
	m.now_override=at(10,10)
	dir.update()
	ls=dir.open_lesson("rivera")
	t.check(ls.get("practice",false) and dir.phase=="rehearse","untaken visit returns on a later day")
	dir.action("hz_a")
	for i in range(ls.check.choices.size()):
		if ls.check.choices[i].ok:good=i
	dir.action(dir.SLOTS[good])
	t.check(dir.memory_out.grade==3 and int(m.row(pf.d,ls.concept).cold)==1,"no-translation delayed selection is recorded as recognition, not speech")
	dir.close()
	m.now_override=at(20,10)
	t.check(dir.pick().all(func(it):return it.concept!=k2),"already from-memory concept not repeatedly offered")
	dir.update()
	ls=dir.open_lesson("marsh")
	dir.action("hz_a")
	var bad=0
	for i in range(ls.check.choices.size()):
		if not ls.check.choices[i].ok:bad=i;break
	var hp=pf.d.hp;var cash=pf.d.cash
	dir.action(dir.SLOTS[bad])
	t.check(not dir.right and dir.memory_out.grade==1 and pf.d.hp==hp and pf.d.cash==cash,"wrong return choice has specific correction, no combat or cash penalty")
	t.check(not m.journal(pf.d).is_empty() and m.journal(pf.d)[0].line==ls.check.es,"missed changed line is saved for ordinary remediation")
	dir.close()
	m.now_override=at(21,10)
	t.check(dir.pick().any(func(it):return it.item==ls.item and not it.practice),"a mistaken return line can be revisited by the existing teaching system")
