extends RefCounted
# Órdenes de hoy, La escalera v3, the Clinic deck and the boss offer (src/orders.gd,
# src/escalera.gd, src/training.gd). Every section runs on its own fresh test profile with
# a fake clock; the game's own profile and mode are put back at the end.
const Escalera=preload("res://src/escalera.gd")
const Orders=preload("res://src/orders.gd")
const Training=preload("res://src/training.gd")
const NOW=1800000000
const H=3600

# Stands in for the screen: keeps every line with its size and place, so a test can tell what fits.
class Probe:
	const LIGHT=Color("#f7ecd4")
	const GOLD=Color("#f2cf87")
	const MUTE=Color("#b7c8be")
	const GREEN=Color("#98d4a8")
	const DARK=Color("#14231ff8")
	var font;var head;var bad=[];var texts=[];var keys=[];var labels=[]
	func _init(a,b):
		font=a;head=b
	func put(text,size,p,f):
		var w=f.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x
		texts.append(text)
		if size<16 or p.x<0 or p.y<0 or p.x+w>1280 or p.y+size>743:bad.append("%s (%d px at %d,%d, %d wide)"%[text,size,p.x,p.y,w])
	func txt(text,p,size=22,_color=LIGHT):put(text,size,p,font)
	func heading(text,p,size=34,_color=GOLD):put(text,size,p,head)
	func centered(text,rect,size=22,_color=LIGHT):
		var w=font.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x
		while w>rect.size.x-12 and size>12:
			size-=1;w=font.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x
		put(text,size,Vector2(rect.position.x+(rect.size.x-w)*.5,rect.position.y+(rect.size.y-size)*.5),font)
	func paragraph(text,at,width,size=23,_color=LIGHT,max_lines=4):
		var lines=[];var line=""
		for word in text.split(" ",false):
			var next=word if line.is_empty() else line+" "+word
			if font.get_string_size(next,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x>width and not line.is_empty():
				lines.append(line);line=word
			else:line=next
		if not line.is_empty():lines.append(line)
		var count=mini(max_lines,lines.size())
		for i in range(count):put(lines[i],size,at+Vector2(0,i*(size+6)),font)
		return count*(size+6)
	func footer(items):
		for i in items:
			keys.append(i[0]);labels.append(i[1])
	func button(r,label,_active,_index=-1,_action=""):paragraph(label,r.position+Vector2(23,4),r.size.x-38,18)
	func panel(r,title,subtitle=""):
		heading(title,r.position+Vector2(24,17),33)
		if subtitle!="":txt(subtitle,r.position+Vector2(24,57),17)
	func draw_colored_polygon(points,_color,_uvs=PackedVector2Array(),_tex=null):
		if Geometry2D.triangulate_polygon(points).is_empty():bad.append("a shape that cannot be drawn")
	func box(_r,_c,_b=Color.TRANSPARENT,_radius=14):pass
	func meter(_r,_v,_m,_c):pass
	func draw_rect(_r,_c,_filled=true,_width=-1.0,_aa=false):pass
	func draw_circle(_p,_r,_c,_filled=true,_width=-1.0,_aa=false):pass
	func draw_arc(_c,_r,_a,_b,_n,_col,_w=-1.0,_aa=false):pass
	func draw_line(_a,_b,_c,_w=-1.0,_aa=false):pass
	func draw_polyline(_p,_c,_w=-1.0,_aa=false):pass
	func draw_texture_rect(_t,_r,_tile,_m=Color.WHITE,_tr=false):pass
	func draw_set_transform(_p,_r=0.0,_s=Vector2.ONE):pass
	func image(_t,_r,_tint=Color.WHITE):pass
	func scene_image(_id):return null

var t
var g
var pf
var chapters=[]

func run(tt):
	t=tt;g=t.g
	var start=[int(t.get("checks")) if t.get("checks")!=null else 0,int(t.get("failures")) if t.get("failures")!=null else 0]
	var saved=g.profile;var saved_mode=g.mode
	chapters=g.content.read_json("chapters",{}).get("chapters",[])
	t.check(chapters.size()==14,"the hub reads 14 chapters")
	thresholds()
	never_drop()
	hook()
	readiness()
	moves()
	clinic()
	tasks_and_coins()
	ceremony()
	boss_offer()
	one_board()
	g.profile=saved
	g.chase.from_orders=false;g.chase.cer_es="";g.chase.cer_en=""
	g.close_overlay();g.mode=saved_mode
	if t.get("checks")!=null:print("ORDERS: %d checks; %d failures"%[int(t.checks)-start[0],int(t.failures)-start[1]])

func fresh_profile():
	pf=load("res://src/profile.gd").new(g.content,true)
	pf.memory.now_override=NOW
	g.profile=pf

func day0()->int:
	return pf.memory.local_day(NOW)
# 10:00 local on the fixture's first day: 20 hours later is the next morning.
func base()->int:
	return pf.memory.day_start(day0())+10*H

func ladder()->Escalera:
	return Escalera.new(null,pf.memory,chapters)

func cards(e,L:int)->Array:
	var out=e.pools[L].keys()
	out.sort()
	return out

func feed(e,key:String,ok:bool,at:int,opts:int=4,detail:Dictionary={"audio":true,"mode":"respond"}):
	e.observe(pf.d,key,ok,false,"chapter",opts,{"first":true,"grade":3 if ok else 1},detail,at)

func mark(L:int,skill:String)->Dictionary:
	return Escalera.mission_row(Escalera.state(pf.d),L,skill)

# Every Nivel's bar sits exactly at its boundary -----------------------------------------
func thresholds():
	fresh_profile()
	var table=[[4,2,2,20,.50],[4,2,2,20,.50],[5,3,2,20,.50],[5,3,2,20,.55],[6,3,2,20,.55],[6,3,2,44,.60],[7,4,2,44,.60],[7,4,3,44,.60],[8,4,3,68,.65],[8,4,3,68,.65]]
	var same=true
	for L in range(1,11):
		var q=Escalera.need(L,"ent");var r=Escalera.need(L,"resp");var b=table[L-1]
		same=same and is_equal_approx(q.n,b[0]) and q.k==b[1] and q.D==b[2] and q.gap==b[3]*H and is_equal_approx(q.bar,b[4]) and is_equal_approx(r.n,.75*b[0])
	t.check(same,"the ten Niveles use the n/k/D/gap/cc table, resp at 0.75 n")
	t.check(Escalera.BOSS_LEVELS==[1,2,3,4,5,6,8,10],"boss checks close Niveles 1-6, 8 and 10")
	t.check(is_equal_approx(Escalera.cc([[1,4],[1,4],[1,4],[1,4],[1,4],[0,4],[0,4],[0,4]]),.5) and is_equal_approx(Escalera.cc([[1,2],[0,2]]),0.0),"chance correction: 5 of 8 on four options is .50, a coin flip is zero")
	var e=ladder();var c=cards(e,1)
	t.check(c.size()>=3,"Nivel 1 holds the c01 lines")
	var A=c[0];var B=c[1];var C=c[2];var b0=base()
	# Gap: one second short of 20 hours, then exactly 20 hours.
	feed(e,A,true,b0);feed(e,B,true,b0+300);feed(e,A,true,b0+71000);feed(e,B,true,b0+71999)
	t.check(int(mark(1,"ent").done)==0 and is_equal_approx(float(mark(1,"ent").w),4.0),"19:59:59 between first and last right: not yet")
	fresh_profile();e=ladder()
	feed(e,A,true,b0);feed(e,B,true,b0+300);feed(e,A,true,b0+71000);feed(e,B,true,b0+72000)
	t.check(int(mark(1,"ent").done)>0 and int(mark(1,"oir").done)>0,"exactly 20 hours: by ear and recognised both tick")
	# n: three rights are one short.
	fresh_profile();e=ladder()
	feed(e,A,true,b0);feed(e,B,true,b0+300);feed(e,A,true,b0+72000)
	t.check(int(mark(1,"ent").done)==0,"three rights of four: not yet")
	feed(e,B,true,b0+72300)
	t.check(int(mark(1,"ent").done)>0,"the fourth right ticks it")
	# k: four rights on one line are not two lines.
	fresh_profile();e=ladder()
	feed(e,A,true,b0);feed(e,A,true,b0+300);feed(e,A,true,b0+72000);feed(e,A,true,b0+72300)
	t.check(int(mark(1,"ent").done)==0 and mark(1,"ent").it.size()==1,"four rights on one line: k is not met")
	# D: twenty hours inside one calendar day is one day.
	fresh_profile();e=ladder()
	var early=pf.memory.day_start(day0())+H
	feed(e,A,true,early);feed(e,B,true,early+300);feed(e,A,true,early+72000);feed(e,B,true,early+72300)
	t.check(int(mark(1,"ent").done)==0 and mark(1,"ent").dy.size()==1,"01:00 to 21:00 the same day: one calendar day, not two")
	# cc: 4 of 7 is under the bar, 5 of 8 is exactly on it.
	fresh_profile();e=ladder()
	feed(e,A,true,b0);feed(e,B,true,b0+200);feed(e,C,false,b0+400);feed(e,C,false,b0+600);feed(e,C,false,b0+800)
	feed(e,A,true,b0+72000);feed(e,B,true,b0+72200)
	t.check(int(mark(1,"ent").done)==0,"4 right of 7 on four options (cc .43): not yet")
	feed(e,C,true,b0+72400)
	t.check(int(mark(1,"ent").done)>0,"5 right of 8 (cc .50): ticks on the boundary")
	# Two options count half; one option never counts.
	fresh_profile();e=ladder()
	feed(e,A,true,b0,2);feed(e,B,true,b0+300,2);feed(e,A,true,b0+72000,2);feed(e,B,true,b0+72300,2);feed(e,C,true,b0+72600,1)
	t.check(int(mark(1,"ent").done)==0 and is_equal_approx(float(mark(1,"ent").w),2.0),"four two-choice rights weigh 2, a one-option pick weighs nothing")
	# Helped, recent and contextual answers never count.
	fresh_profile();e=ladder()
	e.observe(pf.d,A,true,true,"chapter",4,{"first":true,"grade":2},{"audio":true},b0)
	feed(e,B,true,b0+300);feed(e,B,true,b0+360)
	e.observe(pf.d,C,true,false,"chapter",4,{"first":true,"grade":3},{"audio":true,"context":true},b0+900)
	e.observe(pf.d,A,true,false,"luck",4,{"first":true,"grade":3},{"audio":true},b0+1200)
	t.check(is_equal_approx(float(mark(1,"ent").w),1.0),"help, a repeat within two minutes, context and luck add nothing")
	# oir needs audio; resp needs oir first.
	fresh_profile();e=ladder()
	var quiet={"audio":false,"mode":"respond"}
	feed(e,A,true,b0,4,quiet);feed(e,B,true,b0+300,4,quiet);feed(e,A,true,b0+72000,4,quiet)
	t.check(is_equal_approx(float(mark(1,"oir").w),0.0) and is_equal_approx(float(mark(1,"resp").w),0.0),"a quiet response pick (not heard first) builds neither by ear nor resp")
	fresh_profile();e=ladder()
	feed(e,A,true,b0);feed(e,B,true,b0+300);feed(e,A,true,b0+72000)
	t.check(is_equal_approx(float(mark(1,"oir").w),3.0) and is_equal_approx(float(mark(1,"resp").w),3.0) and int(mark(1,"resp").done)==0,"resp has its 0.75 n after hearing first, but waits for the by-ear mission")
	feed(e,A,true,b0+100000);feed(e,B,true,b0+100300);feed(e,A,true,b0+172400);feed(e,B,true,b0+172700)
	t.check(int(mark(1,"oir").done)>0 and int(mark(1,"resp").done)>0,"by ear ticks, then resp ticks with it")
	# A Nivel closes only with its boss check.
	t.check(int(mark(1,"ent").done)>0 and Escalera.closed_count(pf.d)==0,"all three missions met, but Nivel 1 waits for its boss")
	pf.d.chapters={"c01":{"stars_best":2,"train_done":true,"boss_won":true,"elite_won":false,"ribbon":true}}
	var closed=e.evaluate(pf.d,b0+172800)
	t.check(closed==[1] and Escalera.closed_count(pf.d)==1 and Escalera.nivel(pf.d)==2 and Escalera.rank(pf.d)==1,"the boss win closes Nivel 1: Nivel 2, rank Recién llegado")
	t.check(Escalera.RANKS[0]=="Turista" and Escalera.RANKS[6]=="Hijo de La Heroica" and Escalera.rank_of_levels(10)==6 and Escalera.rank_of_levels(9)==5,"barrio ranks from Turista to Hijo de La Heroica")

# Marks never go down ----------------------------------------------------------------
func never_drop():
	var e=ladder();var c=cards(e,1);var b0=base()
	var done=int(mark(1,"ent").done)
	for i in range(12):feed(e,c[i%3],false,b0+200000+i*400)
	e.evaluate(pf.d,b0+300000)
	t.check(int(mark(1,"ent").done)==done and Escalera.closed_count(pf.d)==1 and Escalera.rank(pf.d)==1,"twelve misses later every mark, the closed Nivel and the rank stay")
	var raw=JSON.parse_string(JSON.stringify(pf.d.chase.esc))
	var back=Escalera.restore(raw)
	t.check(back.closed.has("1") and int(back.m["1:ent"].done)==done and int(back.best)==1,"marks survive a save and load")
	var through=g.chase.restore({"esc":raw,"plays":3})
	t.check(through.esc.closed.has("1") and through.has("orders"),"chase.restore keeps the ladder and the hub state")
	var junk=Escalera.restore({"best":"x","closed":{"1":-5,"12":3},"m":{"1:ent":{"w":-4,"it":[3,"a"],"win":[[1,1],[1,4],[2,4]]}}})
	t.check(junk.closed.is_empty() and is_equal_approx(float(junk.m["1:ent"].w),0.0) and junk.m["1:ent"].it==["a"] and junk.m["1:ent"].win==[[1,4]],"a broken ladder save is cleaned, never trusted")
	var old=g.chase.restore({"ribbons":{"0":1,"1":1,"2":1,"3":1}})
	t.check(int(old.esc.best)==2 and int(old.esc.seen)==2 and int(old.esc.paid)==2,"an old save keeps its ribbon rank, with no surprise ceremony or payout")

# Through the one answer hook (the wiring: Profile.remember, then Escalera.observe) ----
func answer_at(e,key:String,ok:bool,at:int,ticket:String=""):
	pf.memory.now_override=at
	var detail={"mode":"respond","audio":true}
	var out=pf.remember(key,ok,false,"chapter",ticket,4,detail)
	return e.observe(pf.d,key,ok,false,"chapter",4,out,detail,at)

func hook():
	fresh_profile()
	var e=ladder();var b0=base()
	var A=str(chapters[0].train[0].concept);var B=""
	for it in chapters[0].train:
		if pf.memory.card_id(str(it.concept))!=pf.memory.card_id(A):B=str(it.concept);break
	answer_at(e,A,true,b0);answer_at(e,B,true,b0+300)
	t.check(is_equal_approx(float(mark(1,"ent").w),0.0),"first sight is not evidence: the first session's rights wait")
	answer_at(e,A,true,b0+72000,"t1");answer_at(e,A,true,b0+72000,"t1")
	t.check(is_equal_approx(float(mark(1,"ent").w),1.0),"one ticket counts once")
	answer_at(e,B,true,b0+72300);answer_at(e,A,true,b0+144000)
	t.check(int(mark(1,"ent").done)==0,"three later rights: not yet")
	answer_at(e,B,true,b0+144300)
	t.check(int(mark(1,"ent").done)>0 and int(mark(1,"resp").done)>0,"on two later days the hook ticks the missions")
	pf.memory.now_override=NOW
# Readiness holds through a miss ------------------------------------------------------
func readiness():
	fresh_profile()
	var o=Orders.new(g)
	var r0=o.readiness()
	t.check(r0.pct==0 and is_equal_approx(r0.coverage,0.0),"a new save reads 0%% (an unseen line counts nothing), %d"%r0.pct)
	var it=chapters[0].train[0]
	var key=str(it.concept)
	pf.memory.now_override=NOW
	pf.remember(key,true,false,"chapter","",4)
	var r1=o.readiness()
	t.check(r1.knowledge>r0.knowledge and r1.judgment>r0.judgment and r1.pct>=r0.pct,"a right answer raises it (%d to %d)"%[r0.pct,r1.pct])
	pf.memory.now_override=NOW+86400
	pf.remember(key,false,false,"chapter","",4,{"line":str(it.es),"picked":"x","intended":"y"})
	var r2=o.readiness()
	t.check(r2.pct==r1.pct and is_equal_approx(r2.knowledge,r1.knowledge) and is_equal_approx(r2.judgment,r1.judgment),"one miss never lowers it (%d, %d)"%[r1.pct,r2.pct])
	pf.memory.now_override=NOW
	t.check(r2.weakest.size()<=5 and r2.weakest[0]=="c01","the weakest open chapters lead, at most five")
	# One sitting, every line right once, nothing locked: the headline stops at half.
	fresh_profile()
	var o2=Orders.new(g)
	pf.memory.now_override=NOW
	for c in o2.chapters():
		for k in o2.keys_of(c):pf.remember(str(k),true,false,"chapter","",4)
	var r3=o2.readiness()
	t.check(r3.pct<=50 and r3.cap==50 and o2.lock_card().locked==0,"a same-day sweep with nothing locked shows at most 50%%, %d"%r3.pct)
	pf.memory.now_override=NOW

# Next moves: deterministic and on real doors -------------------------------------------
func real(o,list:Array)->bool:
	for m in list:
		if not m.kind in ["chapter","clinic","chase"] or not o.building_exists(str(m.building)):return false
		if m.kind=="chapter" and str(o.chapter(str(m.id)).building)!=str(m.building):return false
	return true

func moves():
	fresh_profile()
	var o=Orders.new(g)
	g.profile.d.chase=g.chase.restore({"plays":5})
	var list=o.moves()
	t.check(list.size()>=2 and list[0].kind=="chapter" and list[0].id=="c01" and list[0].deck=="brief" and list[-1].kind=="chase","a new save: chapter 1 first, a family night last "+str(list.map(func(m):return m.id)))
	t.check(real(o,list),"every move points at a real building")
	t.check(JSON.stringify(o.moves())==JSON.stringify(list),"the same save gives the same moves")
	var it=chapters[0].train[0]
	pf.remember(str(it.concept),false,false,"chapter","",4,{"line":str(it.es),"picked":"a","intended":"b"})
	pf.memory.now_override=NOW+1800
	list=o.moves()
	t.check(list[0].kind=="clinic" and list[0].building=="clinic" and real(o,list),"a due wound puts the Clinic first")
	pf.d.chapters={"c01":{"stars_best":2,"train_done":true,"boss_won":true,"elite_won":false,"ribbon":true},"c02":{"stars_best":1,"train_done":true,"boss_won":false,"elite_won":false,"ribbon":false}}
	list=o.moves()
	var ids=list.map(func(m):return str(m.kind)+":"+str(m.id)+":"+str(m.get("deck","")))
	t.check(list.size()<=5 and ids.has("chapter:c02:boss") and ids.has("chapter:c01:train") and real(o,list),"next boss and the weakest finished chapter "+str(ids))
	t.check(JSON.stringify(o.moves())==JSON.stringify(list),"still the same moves on a second look")
	var went=[]
	o.go.connect(func(target):went.append(target))
	o.active=true;o.phase="hub";o.cached_moves=list;o.at=0;o.action("hz_a")
	t.check(went.size()==1 and went[0].kind=="clinic" and went[0].building=="clinic","A on a move sends its target {kind,id,building}")
	pf.memory.now_override=NOW

# The Clinic: notebook, due wounds and Tratar hasta 15 ----------------------------------
func clinic():
	fresh_profile()
	var o=Orders.new(g)
	var a=chapters[0].train[0];var b=chapters[0].train[1]
	for it in [a,b]:
		var good={};var bad={}
		for ch in it.choices:
			if ch.ok:good=ch
			else:bad=ch
		pf.remember(str(it.concept),false,false,"chapter","",it.choices.size(),{"line":str(it.es),"line_en":str(it.en),"picked":str(bad.es),"intended":str(good.es),"why":str(bad.why),"hook":str(it.get("hook",""))})
	pf.remember("chase:f0:0",false,false,"chase","",3,{"line":"x","picked":"y","intended":"z"})
	t.check(o.notebook().size()==3 and o.clinic_stats().due==0,"three lines in the notebook, none due the same minute")
	var wait=o.clinic_wait_text()
	t.check(wait.contains("vuelven en") and wait.contains("min") and not wait.contains("Bien"),"none due yet: the Clinic says when they come back, no cheer "+wait)
	t.check(o.heal_box(str(o.notebook()[0].id))==0,"a fresh wound shows zero of three heal pips")
	pf.memory.now_override=NOW+1800
	var items=o.clinic_items()
	var ok=items.size()==3
	for it in items:ok=ok and Training.new(null).valid(it) and pf.memory.row(pf.d,str(it.concept)).wound.size()>0
	t.check(ok,"Tratar builds a deck from the three due wounds")
	var chase_item=items.filter(func(it):return str(it.concept)=="chase:f0:0")
	t.check(chase_item.size()==1 and chase_item[0].choices.size()==3 and chase_item[0].choices.filter(func(ch):return ch.ok).size()==1,"a La Sombra line becomes a three-choice item with one right answer")
	t.check(o.clinic_items(2).size()==2 and o.TREAT_MAX==15,"never more than the cap (15)")
	var tr=Training.new(g)
	tr.open_items(items)
	t.check(tr.active and tr.deck=="clinic" and tr.phase=="ask" and tr.pv==tr.pv_max,"the Clinic deck opens straight on the first line")
	# A miss in the Clinic costs no PV.
	var slot=-1
	for s in range(tr.order.size()):
		if tr.item().choices[int(tr.order[s])].ok!=true:slot=s
	tr.action(tr.SLOTS[slot])
	t.check(tr.pv==tr.pv_max,"a miss in the Clinic costs no PV")
	tr.action("hz_a")
	var guard=0
	while tr.phase!="end" and guard<40:
		guard+=1
		for s in range(tr.order.size()):
			if tr.item().choices[int(tr.order[s])].ok==true:tr.action(tr.SLOTS[s]);break
		tr.tick(1.2);tr.action("hz_a")
	t.check(tr.phase=="end" and tr.won and tr.recorded,"the treatment ends with a win card")
	var boxes=[]
	for it in items:boxes.append(int(pf.memory.row(pf.d,str(it.concept)).wound.get("box",-1)))
	# The line missed again in this deck stays at today; the two others moved one step.
	t.check(boxes.count(1)==2 and o.clinic_items().size()<=1,"due unaided rights advance a wound one step "+str(boxes))
	var before=boxes.duplicate()
	tr.open_items(items)
	guard=0
	while tr.active and tr.phase!="end" and guard<40:
		guard+=1
		for s in range(tr.order.size()):
			if tr.item().choices[int(tr.order[s])].ok==true:tr.action(tr.SLOTS[s]);break
		tr.tick(1.2);tr.action("hz_a")
	boxes=[]
	for it in items:boxes.append(int(pf.memory.row(pf.d,str(it.concept)).wound.get("box",-1)))
	t.check(boxes.count(1)==before.count(1) and boxes.count(2)==0,"the same day again does not advance a wound "+str(boxes))
	var u=Probe.new(g.ui.font,g.ui.head)
	o.active=true;o.phase="clinic";o.draw(u)
	t.check(u.bad.is_empty() and u.texts.has("La Clínica") and u.texts.has("Cuaderno de errores") and u.texts.any(func(s):return s.begins_with("Tratar")),"the Clinic screen fits: notebook and Tratar "+str(u.bad))
	pf.memory.now_override=NOW

# Three fixed, skippable tasks and the challenge coin ---------------------------------
func tasks_and_coins():
	fresh_profile()
	var o=Orders.new(g)
	var today=pf.memory.local_day(NOW)
	var list=o.tasks()
	t.check(list.size()==3 and list.map(func(x):return x.need)==[30,2,5] and list.map(func(x):return x.pay)==[15,20,15],"three tasks: 30 lines, 2 fights, 5 porch lines, fixed pay")
	var cash=int(pf.d.cash)
	t.check(o.claim(0)==0 and int(pf.d.cash)==cash,"an unfinished task pays nothing")
	Escalera.bump(pf.d,"heard",today,30)
	t.check(o.claim(0)==15 and int(pf.d.cash)==cash+15 and o.claim(0)==0,"a finished task pays its fixed reward once")
	t.check(o.skip(1) and o.tasks()[1].skipped and int(pf.d.cash)==cash+15,"skipping costs nothing")
	Escalera.bump(pf.d,"review",today,5)
	pf.memory.now_override=NOW+86400
	var next=o.tasks()
	t.check(next.all(func(x):return x.have==0 and not x.claimed and not x.skipped),"a new day starts fresh, no streak to lose")
	cash=int(pf.d.cash)
	t.check(o.settle_owed()==15 and int(pf.d.cash)==cash+15 and o.settle_owed()==0,"a task finished yesterday but never cashed is paid the next day, once (skipped ones pay nothing)")
	var raw=JSON.parse_string(JSON.stringify(pf.d.chase.esc))
	t.check(not Escalera.restore(raw).has("owed"),"nothing owed is left in the save after paying")
	pf.memory.now_override=NOW
	# Challenge coin at chapter readiness .90.
	var keys=o.keys_of(chapters[0])
	for k in keys.slice(0,int(keys.size()*.8)):
		pf.memory.expose_id(pf.d,k,"chapter");pf.d.memory.concepts[k].peak=1.0
	t.check(o.chapter_ready("c01")<.9 and o.check_coins().is_empty(),"no coin under .90 (%.2f)"%o.chapter_ready("c01"))
	for k in keys:
		pf.memory.expose_id(pf.d,k,"chapter");pf.d.memory.concepts[k].peak=1.0
	cash=int(pf.d.cash)
	t.check(o.check_coins()==["c01"] and int(pf.d.cash)==cash+o.COIN_PAY and o.check_coins().is_empty(),"one challenge coin at .90, paid once")
	var back=Orders.restore_state(JSON.parse_string(JSON.stringify(pf.d.chase.orders)))
	t.check(back.coins.has("c01"),"the coin is saved")

# Rank-up ceremony from any mode ------------------------------------------------------
func ceremony():
	fresh_profile()
	var o=Orders.new(g)
	var st=Escalera.state(pf.d)
	st.closed={"1":NOW}
	t.check(o.ceremony_due() and o.rank()==1,"closing Nivel 1 owes a ceremony")
	var cash=int(pf.d.cash)
	o.active=true
	t.check(o.start_ceremony() and o.phase=="ceremony" and int(pf.d.cash)==cash+o.RANK_PAY,"the ceremony pays its fixed reward")
	var u=Probe.new(g.ui.font,g.ui.head);o.draw(u)
	t.check(u.bad.is_empty() and u.texts.has(Escalera.RANKS[1]) and u.keys==["A"] and u.labels==["Póntela"],"the ceremony names the rank and asks only for A: Póntela "+str(u.bad))
	o.action("hz_a")
	t.check(not o.ceremony_due() and o.phase=="hub" and g.chase.cer_es=="","A pins it on; no second ceremony")
	t.check(not o.start_ceremony() and int(pf.d.cash)==cash+o.RANK_PAY,"and no second payout")

# Low PV before a boss: a friendly offer, and the rematch pays once -------------------
func boss_offer():
	fresh_profile()
	var tr=Training.new(g)
	tr.carry_chapter="c01";tr.carry_share=.25
	tr.open("c01","boss")
	t.check(tr.phase=="offer","low PV before the boss shows the offer, not a gate")
	var u=Probe.new(g.ui.font,g.ui.head);tr.draw(u)
	t.check(u.bad.is_empty() and u.keys.has("A") and u.keys.has("X") and u.keys.has("B"),"the offer fits: heal, fight anyway, back "+str(u.bad))
	tr.action("hz_a")
	if tr.phase=="brief":tr.next_card()
	t.check(tr.phase=="ask" and tr.pv==tr.pv_max,"a free heal starts the boss at full PV")
	tr.leave()
	tr.carry_chapter="c01";tr.carry_share=.25
	tr.open("c01","boss")
	tr.action("hz_x")
	if tr.phase=="brief":tr.next_card()
	t.check(tr.phase=="ask" and tr.pv==roundi(tr.pv_max*.25),"fight anyway starts with the PV you had (%d)"%tr.pv)
	tr.leave()
	tr.open("c01","boss")
	t.check(tr.phase=="brief","full PV: straight to the boss intro")
	tr.leave()
	tr.refill();tr.carry_chapter="c02";tr.carry_share=.1
	tr.open("c01","boss")
	t.check(tr.phase=="brief","PV from another chapter is not carried")
	tr.leave()
	tr.open("c01","elite");tr.payout={"cash":0,"xp":0};tr.recorded=true
	t.check(tr.paid_line().contains("una sola vez"),"a rematch already paid says it pays once")
	tr.leave()

# One board: the hub owns the headline; the La Sombra board is its chase section -------
func one_board():
	fresh_profile()
	g.profile.d.chase=g.chase.restore({"plays":5})
	var c=g.chase
	c.open()
	var u=Probe.new(g.ui.font,g.ui.head);c.draw(u)
	t.check(u.texts.has("Noches de La Sombra") and u.texts.has("Para esta noche") and not u.texts.has("Órdenes de hoy") and not u.texts.any(func(s):return s.begins_with("Listo para la familia")),"the La Sombra board has no second orders headline")
	c.leave()
	t.check(c.open_from_orders("f0") and c.from_orders and c.key()=="f0","the hub opens the La Sombra board on its chase")
	u=Probe.new(g.ui.font,g.ui.head);c.draw(u)
	t.check(u.labels.has("Órdenes"),"there B says it goes back to the orders")
	c.from_orders=false;c.leave()
	var o=Orders.new(g)
	o.open()
	t.check(g.mode=="orders" and o.active and o.phase=="hub","the hub opens as one screen")
	u=Probe.new(g.ui.font,g.ui.head);o.draw(u)
	t.check(u.bad.is_empty(),"the hub fits 1280 by 800 with no text under 16 px "+str(u.bad))
	var info=o.readiness()
	var head="Listo para la familia: por empezar" if info.coverage<=0.0 else "Listo para la familia: %d%%"%info.pct
	if info.coverage<=0.0:t.check(not u.texts.any(func(s):return s.begins_with("Listo para la familia: 25")),"a save with nothing answered shows no made-up 25%")
	t.check(u.texts.has("Órdenes de hoy") and u.texts.has(head) and u.texts.has("Aseguradas") and u.texts.has("Tareas de hoy") and u.texts.has("Próximos pasos") and u.texts.has("Clínica"),"headline, lock-in, tasks, moves and Clinic on one board")
	t.check(["A","X","Y","B"].all(func(k):return k in u.keys),"every hub action is on the footer "+str(u.keys))
	t.check(u.texts.any(func(s):return s.begins_with("De oído")),"the Nivel's missions show on the hub")
	Escalera.state(pf.d).closed={"1":NOW,"2":NOW,"3":NOW,"4":NOW};o.refresh()
	u=Probe.new(g.ui.font,g.ui.head);o.draw(u)
	t.check(u.bad.is_empty() and u.texts.any(func(s):return s.contains("Lo de antes")) and u.texts.any(func(s):return s.begins_with("Nivel 5")),"Nivel 5 shows its four missions and still fits "+str(u.bad))
	Escalera.state(pf.d).seen=Escalera.rank(pf.d);o.phase="hub"
	o.at=o.cached_moves.size();u=Probe.new(g.ui.font,g.ui.head);o.draw(u)
	t.check(u.keys.has("RB") and u.labels.has("Saltar tarea"),"on a task, RB skips it")
	o.action("hz_x")
	t.check(o.phase=="clinic","X opens the Clinic from the hub")
	o.action("hz_b")
	t.check(o.phase=="hub","B comes back to the hub")
	var closed=[]
	o.closed.connect(func():closed.append(1))
	o.action("hz_b")
	t.check(not o.active and closed.size()==1,"B leaves the hub")
	g.close_overlay()
