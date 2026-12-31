extends RefCounted
# One memory card per concept, scheduled with FSRS-4.5. Every graded answer in the
# game reaches record() through Profile.remember(), once per ticket. A ticket is a
# real learning opportunity, not a frame, a menu open or a second click on the same
# question. A miss is an Again grade for the scheduler and opens a wound for the
# Clinic; it never lowers a stage, a lock-in, a ribbon, XP or pesos.
const AREAS=["dialogue","cafe","market","exploration","combat","care","home","review","chase","chapter","clinic","teach","director"]
# FSRS-4.5 default weights, used as published (no per-player fitting).
const W=[0.4872,1.4003,3.7145,13.8206,5.1618,1.2298,0.8975,0.031,1.6474,0.1367,1.0461,2.1072,0.0793,0.3246,1.587,0.2272,2.8755]
const FA=19.0/81.0
const DE=-0.5
const DUE_R=.85          # recognition is due below this retrievability
const LOCK_R=.95         # a lock-in answer must come from memory: pre-answer R under this
const LOCK_GAP=72000     # 20 hours between the two lock-in days
const RECENT_FIRST=1200  # first sight under 20 minutes ago: a right answer is Hard, not Good
const RECENT_REPEAT=120  # the same line answered under 2 minutes ago: Hard, not Good
const FIRST_PRIOR=.5     # recall prior for the guess correction on a card's first answer
const MAX_CARDS=6000
const JOURNAL_MAX=25
# Version 4 saves have stages but no stability; an earned stage seeds at least this S (days).
const STAGE_S=[0.0,3.7145,7.0,14.0,30.0,60.0]
var data: Dictionary
var bias:int=0           # local time zone, minutes east of UTC
var now_override:int=-1  # tests set a fake clock here
var blend_cache={}
var cache_epoch=""
var active_regex:RegEx
var active_replacements={}

func _init(content):
	data=content.read_json("memory",{})
	var tz=Time.get_time_zone_from_system()
	bias=int(tz.get("bias",0)) if tz is Dictionary else 0

# Clock and calendar ------------------------------------------------------------
func clock_now(now:int=-1)->int:
	if now>=0:return now
	if now_override>=0:return now_override
	return int(Time.get_unix_time_from_system())
func local_day(t:int)->int:
	return int(floor((float(t)+bias*60.0)/86400.0))
func day_start(day:int)->int:
	return day*86400-bias*60

# Shapes ------------------------------------------------------------------------
func fresh()->Dictionary:
	return {"clock":0,"serial":0,"concepts":{},"tickets":{},"journal":[],"healed":{"day":-1,"n":0}}
func blank()->Dictionary:
	return {"stage":0,"attempts":0,"cold":0,"assisted":0,"lapses":0,"exposures":0,"last_clock":-1,"last_day":0,"last_variant":"","last_context":"","contexts":[],"variants":[],
		"s":0.0,"d":0.0,"last":0,"reps":0,"hist":[],"peak":0.0,"days":[],"locked":false,"wound":{},"first":0,"answered":0,"again_day":-1,"pop_day":-1,"good_days":0,"good_day":-1}
func concept(key: String)->String:
	return str(data.get("keys",{}).get(key,""))
# The card a key writes to: its authored concept when memory.json maps it, else the key itself.
func card_id(key: String)->String:
	var id=concept(key)
	return id if not id.is_empty() else key
# The stored card for a key or concept id, "" when there is none yet.
func find(d: Dictionary,key: String)->String:
	var cards=d.memory.concepts
	if key.is_empty():return ""
	if cards.has(key):return key
	var id=concept(key)
	if not id.is_empty() and cards.has(id):return id
	return ""
func label(id: String)->String:
	return str(data.get("concepts",{}).get(id,{}).get("es",""))
func meaning(id: String)->String:
	return str(data.get("concepts",{}).get(id,{}).get("en",""))
func begin(d: Dictionary)->String:
	var m=d.memory
	m.serial=int(m.serial)+1
	return str(m.serial)
func row(d: Dictionary,id: String)->Dictionary:
	var k=find(d,id)
	return d.memory.concepts[k] if not k.is_empty() else blank()

# FSRS-4.5 ----------------------------------------------------------------------
func d0(grade:int)->float:
	return clampf(W[4]-(grade-3)*W[5],1.0,10.0)
func r_of(r: Dictionary,now:int)->float:
	if int(r.get("reps",0))<=0 or float(r.get("s",0.0))<=0.0:return 0.0
	var t=maxi(0,local_day(now)-local_day(int(r.get("last",0))))
	return pow(1.0+FA*t/float(r.s),DE)
func interval(s: float,r: float=DUE_R)->float:
	return s/FA*(pow(r,1.0/DE)-1.0)
# One review step from (S, D) at pre-answer retrievability R. Returns [S', D'].
func step(s: float,dd: float,grade:int,r: float)->Array:
	var nd=clampf(W[7]*W[4]+(1.0-W[7])*(dd-W[6]*(grade-3)),1.0,10.0)
	var ns: float
	if grade==1:
		ns=clampf(W[11]*pow(nd,-W[12])*(pow(s+1.0,W[13])-1.0)*exp(W[14]*(1.0-r)),minf(.1,s),s)
	else:
		ns=s*(1.0+exp(W[8])*(11.0-nd)*pow(s,-W[9])*(exp(W[10]*(1.0-r))-1.0)*(W[15] if grade==2 else 1.0))
	return [minf(36500.0,ns),nd]
# options>=2 only for an unaided right pick: the update is blended with Again by the
# chance that the pick was recalled rather than guessed, q=R/(R+(1-R)/k).
func fsrs(r: Dictionary,grade:int,now:int,options:int):
	var today=local_day(now)
	if int(r.reps)<=0:
		if grade==3 and options>=2:
			var q=FIRST_PRIOR/(FIRST_PRIOR+(1.0-FIRST_PRIOR)/options)
			r.s=q*W[2]+(1.0-q)*W[0];r.d=q*d0(3)+(1.0-q)*d0(1)
		else:
			r.s=W[grade-1];r.d=d0(grade)
		r.last=now;r.reps=1
		if grade==1:r.again_day=today
		return
	r.reps=int(r.reps)+1
	if today-local_day(int(r.last))<=0:
		# Massed same-day answers never raise stability; at most one lapse a day lowers it.
		if grade==1 and int(r.again_day)!=today:
			var a=step(float(r.s),float(r.d),1,1.0)
			r.s=a[0];r.d=a[1];r.again_day=today
		return
	var R=r_of(r,now)
	if grade==3 and options>=2:
		var q=R/(R+(1.0-R)/options)
		var good=step(float(r.s),float(r.d),3,R);var bad=step(float(r.s),float(r.d),1,R)
		r.s=q*float(good[0])+(1.0-q)*float(bad[0]);r.d=q*float(good[1])+(1.0-q)*float(bad[1])
	else:
		var n=step(float(r.s),float(r.d),grade,R)
		r.s=n[0];r.d=n[1]
	r.last=now
	if grade==1:r.again_day=today

# Queries -----------------------------------------------------------------------
func retrievability(d: Dictionary,key: String,now:int=-1)->float:
	var k=find(d,key)
	if k.is_empty():return 0.0
	return r_of(d.memory.concepts[k],clock_now(now))
# A right answer now would be "recent" (Hard): the line was first seen moments ago,
# or the same line was just answered.
func recent(r: Dictionary,now:int)->bool:
	var first=int(r.get("first",0));var answered=int(r.get("answered",0))
	# A clock set back (now before first/answered) is not "recent": it must not hold a card Hard.
	return (first>0 and now>=first and now-first<RECENT_FIRST) or (answered>0 and now>=answered and now-answered<RECENT_REPEAT)
func wound_due(r: Dictionary,now:int)->bool:
	var w=r.get("wound",{})
	return w is Dictionary and not w.is_empty() and now>=int(w.get("due",0)) and not recent(r,now)
func due_row(r: Dictionary,now:int)->bool:
	if int(r.get("attempts",0))==0:return true
	if recent(r,now):return false
	return wound_due(r,now) or r_of(r,now)<DUE_R
func due(d: Dictionary,id: String,now:int=-1)->bool:
	var k=find(d,id)
	if k.is_empty():return true
	return due_row(d.memory.concepts[k],clock_now(now))
# Asegurada: locked in for good. Nothing ever unlocks a card.
func locked(d: Dictionary,key: String)->bool:
	var k=find(d,key)
	return not k.is_empty() and d.memory.concepts[k].get("locked",false)==true
func wounded(d: Dictionary)->Array:
	var out=[]
	for id in d.memory.concepts:
		var w=d.memory.concepts[id].get("wound",{})
		if w is Dictionary and not w.is_empty():out.append(id)
	return out
# Clinic queue: due wounds, oldest due first, then the most missed.
func wounds_due(d: Dictionary,now:int=-1)->Array:
	now=clock_now(now)
	var cards=d.memory.concepts
	var out=wounded(d).filter(func(id):return wound_due(cards[id],now))
	out.sort_custom(func(a,b):
		var wa=cards[a].wound;var wb=cards[b].wound
		if int(wa.due)!=int(wb.due):return int(wa.due)<int(wb.due)
		if int(wa.get("miss",0))!=int(wb.get("miss",0)):return int(wa.get("miss",0))>int(wb.get("miss",0))
		return str(a)<str(b))
	return out
func healed_today(d: Dictionary,now:int=-1)->int:
	var h=d.memory.get("healed",{})
	return int(h.get("n",0)) if h is Dictionary and int(h.get("day",-1))==local_day(clock_now(now)) else 0
func hist_mean(h)->float:
	if not h is Array or h.is_empty():return 0.0
	var sum=0.0
	for v in h:sum+=float(v)
	return sum/h.size()
# Chapter readiness: per item, the best mean of its last three outcomes so far (an
# unseen item, or one never above it, counts .25). A miss never lowers it; the miss
# goes to the Clinic as a wound instead.
func chapter_ready(d: Dictionary,keys: Array)->float:
	if keys.is_empty():return 0.0
	var total=0.0
	for key in keys:
		var r=row(d,str(key))
		total+=maxf(.25,maxf(float(r.get("peak",0.0)),hist_mean(r.get("hist",[]))))
	return total/keys.size()
# The Clinic's mistake notebook: newest first, one entry per card, at most 25.
func note(d: Dictionary,key: String,detail: Dictionary,now:int=-1):
	var id=card_id(key)
	if id.is_empty():return
	var entry={"id":id,"key":key,"at":clock_now(now)}
	for k in ["line","line_en","picked","picked_en","intended","intended_en","why","hook","who"]:
		if detail.get(k) is String:entry[k]=str(detail[k]).substr(0,400)
	var list=d.memory.get("journal",[])
	if not list is Array:list=[]
	list=list.filter(func(e):return e is Dictionary and e.get("id","")!=id)
	list.push_front(entry)
	d.memory.journal=list.slice(0,JOURNAL_MAX)
func journal(d: Dictionary)->Array:
	var list=d.memory.get("journal",[])
	return list if list is Array else []

# Selection ---------------------------------------------------------------------
func priority(d: Dictionary,key: String)->float:
	var k=find(d,key)
	if k.is_empty():
		return -1 if concept(key).is_empty() else 22
	var r=d.memory.concepts[k]
	if int(r.attempts)==0:return 26
	var now=clock_now()
	# Wounds and due lines first; new content next; known lines stay eligible so the
	# world is never blocked by the model.
	if not due_row(r,now):return 5-float(r.stage)*.5
	var lapsed=minf(24,float(maxi(0,int(r.lapses)-maxi(0,int(r.cold)-1)))*8)
	return 55-float(r.stage)*5+lapsed+15.0*(1.0-r_of(r,now))+(10.0 if wound_due(r,now) else 0.0)
func rank(d:Dictionary,keys: Array,excluded:Array=[])->Array:
	var scores=[]
	for key in keys:
		if key in excluded:continue
		# Stable, modest tie rotation. Priority differences from errors dominate.
		var tie=float(posmod(hash(str(key))+int(d.memory.serial)*131,100))/100.0
		scores.append({"key":key,"score":priority(d,str(key))+tie})
	scores.sort_custom(func(a,b):return a.score>b.score)
	return scores.map(func(a):return a.key)

# Writes ------------------------------------------------------------------------
func expose(d:Dictionary,key:String,context:String):
	if key.is_empty():return
	expose_id(d,card_id(key),context)
# Seeing a line (a brief card, a story beat) marks first sight; it is not an answer.
func expose_id(d:Dictionary,id:String,context:String,now:int=-1):
	if id.is_empty():return
	var m=d.memory
	if not m.concepts.has(id):
		if m.concepts.size()>=MAX_CARDS:return
		m.concepts[id]=blank()
	var r=m.concepts[id]
	r.exposures=mini(1000000,int(r.exposures)+1)
	if int(r.first)<=0:r.first=clock_now(now)
func record(d:Dictionary,key:String,context:String,ticket:String,correct:bool,assisted:bool,now:int=-1,options:int=0)->Dictionary:
	if key.is_empty():return {}
	var id=card_id(key)
	if not context in AREAS:context="review"
	now=clock_now(now)
	var m=d.memory
	if ticket.is_empty():ticket=begin(d)
	if m.tickets.has(ticket):
		var seen=row(d,id)
		return {"concept":id,"stage":int(seen.stage),"first":false,"advanced":false,"grade":0,"locked":seen.get("locked",false)==true,"healed":false}
	if not m.concepts.has(id):
		if m.concepts.size()>=MAX_CARDS:return {}
		m.concepts[id]=blank()
	var r=m.concepts[id]
	m.clock=mini(100000000,int(m.clock)+1)
	m.tickets[ticket]={"key":key,"context":context}
	# Up to 96 recent tickets; chronological serial, not wall clock, survives resume.
	var recent_tickets=m.tickets.keys()
	if recent_tickets.size()>96:
		recent_tickets.sort_custom(func(a,b):return int(a)<int(b))
		var pinned=[str(d.get("contract",{}).get("ticket","")),str(d.get("activity",{}).get("ticket","")),str(d.get("expedition",{}).get("clue_ticket","")),str(d.get("expedition",{}).get("build_ticket","")),ticket]
		for k in recent_tickets:
			if m.tickets.size()<=96:break
			if not k in pinned:m.tickets.erase(k)
	var before=int(r.stage)
	var today=local_day(now)
	if int(r.first)<=0:r.first=now
	var just_seen=recent(r,now)
	var pre=r_of(r,now)
	var was_due=due_row(r,now)
	# Grades: miss Again (1); right with help or right after a fresh look Hard (2);
	# right from memory Good (3). Easy is never given.
	var grade=1 if not correct else (2 if assisted or just_seen else 3)
	r.attempts=mini(1000000,int(r.attempts)+1)
	r.exposures=mini(1000000,int(r.exposures)+1)
	if grade==1:r.lapses=mini(1000000,int(r.lapses)+1)
	elif grade==2:r.assisted=mini(1000000,int(r.assisted)+1)
	else:
		r.cold=mini(1000000,int(r.cold)+1)
		if not r.contexts.has(context):r.contexts.append(context)
		if not r.variants.has(key):
			r.variants.append(key)
			if r.variants.size()>12:r.variants.pop_front()
		r.last_variant=key;r.last_context=context
	if not correct or not assisted:
		r.hist.append(1 if correct else 0)
		while r.hist.size()>3:r.hist.pop_front()
		r.peak=maxf(float(r.get("peak",0.0)),hist_mean(r.hist))
	fsrs(r,grade,now,options if grade==3 else 0)
	# Wounds: a miss opens one (or brings it back to today) and keeps its box. Only a
	# due, from-memory right moves it: today, then +1 day, then +2 days, then healed.
	var healed=false
	var w=r.wound if r.wound is Dictionary else {}
	if grade==1:
		var at=maxi(now+RECENT_REPEAT,int(r.first)+RECENT_FIRST)
		if w.is_empty():w={"box":0,"due":at,"miss":1,"since":now}
		else:
			w.miss=mini(1000,int(w.get("miss",0))+1)
			w.due=mini(int(w.get("due",at)),at)
	elif grade==3 and was_due and not w.is_empty() and now>=int(w.get("due",0)):
		w.box=int(w.get("box",0))+1
		if int(w.box)>=3:
			w={};healed=true
			var h=m.get("healed",{})
			if not h is Dictionary or int(h.get("day",-1))!=today:h={"day":today,"n":0}
			h.n=int(h.n)+1;m.healed=h
		else:w.due=day_start(today+(1 if int(w.box)==1 else 2))
	r.wound=w
	# Asegurada: from memory on two local days at least 20 hours apart. A miss takes
	# back only the newest candidate day (once a day) and never unlocks.
	if grade==1:
		if r.locked!=true and not r.days.is_empty() and int(r.pop_day)!=today:
			r.days.pop_back();r.pop_day=today
	elif grade==3 and pre<LOCK_R:
		for e in r.days:
			if local_day(int(e))!=today and now-int(e)>=LOCK_GAP:r.locked=true
		if r.days.is_empty() or local_day(int(r.days[-1]))!=today:
			r.days.append(now)
			while r.days.size()>6:r.days.pop_front()
	# Stage is the visible evidence level. It only ever goes up.
	if grade==3 and int(r.good_day)!=today:
		r.good_days=int(r.good_days)+1;r.good_day=today
	var level=0
	if int(r.cold)>0:level=1
	if int(r.good_days)>=2:level=2
	if r.locked==true:
		level=3
		if float(r.s)>=21.0:level=4
		if float(r.s)>=60.0:level=5
	r.stage=maxi(before,level)
	r.answered=now;r.last_clock=int(m.clock);r.last_day=int(d.day)
	return {"concept":id,"stage":int(r.stage),"first":true,"advanced":int(r.stage)>before,"grade":grade,"locked":r.locked==true,"healed":healed}
func stats(d:Dictionary)->Dictionary:
	var out={"total":data.get("concepts",{}).size(),"encountered":0,"acquired":0,"transfer":0,"consolidated":0,"due":0,"cold":0,"by_context":{},"locked":0,"wounds":0,"wounds_due":0}
	var now=clock_now()
	for id in d.memory.concepts:
		var r=d.memory.concepts[id]
		if int(r.exposures)>0:out.encountered+=1
		if int(r.stage)>0:out.acquired+=1
		if int(r.attempts)>0 and due_row(r,now):out.due+=1
		if int(r.stage)>=4:out.consolidated+=1
		if r.get("locked",false)==true:out.locked+=1
		if not r.get("wound",{}).is_empty():
			out.wounds+=1
			if wound_due(r,now):out.wounds_due+=1
		out.cold+=int(r.cold)
		var gameplay=r.contexts.filter(func(v):return v!="review")
		if gameplay.size()>=2:out.transfer+=1
		for c in r.contexts:out.by_context[c]=int(out.by_context.get(c,0))+1
	return out

# Saves -------------------------------------------------------------------------
func num(v,lo: float,hi: float,fallback: float)->float:
	return clampf(float(v),lo,hi) if (v is int or v is float) else fallback
func card_from(source: Dictionary,now:int)->Dictionary:
	var r=blank()
	for key in ["attempts","cold","assisted","lapses","exposures","last_day","reps","first","answered","last","good_days"]:
		r[key]=int(num(source.get(key),0,4102444800 if key in ["first","answered","last"] else 100000000,r[key]))
	for key in ["last_clock","again_day","pop_day","good_day"]:
		r[key]=int(num(source.get(key),-1,100000000,r[key]))
	r.stage=int(num(source.get("stage"),0,5,0))
	r.s=num(source.get("s"),0,36500,0.0)
	r.d=num(source.get("d"),0,10,0.0)
	r.cold=mini(r.cold,r.attempts);r.assisted=mini(r.assisted,r.attempts-r.cold);r.lapses=mini(r.lapses,r.attempts-r.cold-r.assisted)
	for key in ["last_variant","last_context"]:
		if source.get(key) is String:r[key]=source[key]
	var contexts=source.get("contexts",[])
	if contexts is Array:
		for c in contexts:
			if c in AREAS and not r.contexts.has(c):r.contexts.append(c)
	var variants=source.get("variants",[])
	if variants is Array:
		for v in variants:
			if v is String and not r.variants.has(v) and r.variants.size()<12:r.variants.append(v)
	var hist=source.get("hist",[])
	if hist is Array:
		for v in hist.slice(-3):
			if (v is int or v is float) and int(v) in [0,1]:r.hist.append(int(v))
	r.peak=maxf(num(source.get("peak"),0,1,0.0),hist_mean(r.hist))
	var days=source.get("days",[])
	if days is Array:
		for v in days.slice(-6):
			if (v is int or v is float) and v>0:r.days.append(int(v))
	r.locked=source.get("locked",false)==true
	var w=source.get("wound",{})
	if w is Dictionary and not w.is_empty():
		r.wound={"box":int(num(w.get("box"),0,2,0)),"due":int(num(w.get("due"),0,4102444800,now)),"miss":int(num(w.get("miss"),1,1000,1)),"since":int(num(w.get("since"),0,4102444800,now))}
	if int(r.reps)<=0 and int(r.attempts)>0:seed_card(r,source.get("h"),now)
	if int(r.reps)>0 and float(r.s)<=0.0:r.s=W[2]
	if int(r.reps)>0 and float(r.d)<1.0:r.d=W[4]
	return r
# A version 4 card has counts and a stage but no FSRS state. Seed S from the old
# half-life where one exists (S=.152*h), else from its evidence; keep every count,
# stage and earned mark, and never make it look recent or owed.
func seed_card(r: Dictionary,h,now:int):
	if (h is int or h is float) and float(h)>0:r.s=clampf(.152*float(h),.1,36500.0)
	else:
		r.s=W[2] if int(r.cold)>0 else (W[1] if int(r.assisted)>0 else W[0])
		if int(r.cold)>0:r.s=maxf(float(r.s),float(STAGE_S[int(r.stage)]))
	r.d=d0(3 if int(r.cold)>0 else (2 if int(r.assisted)>0 else 1))
	r.reps=maxi(1,int(r.attempts));r.last=now
	if int(r.first)<=0:r.first=now-RECENT_FIRST
	if int(r.cold)>0:
		r.hist=[1];r.good_days=maxi(int(r.good_days),mini(int(r.stage),2))
	# Old stages 4 and 5 were earned by spaced recall in more than one context.
	if int(r.stage)>=4:r.locked=true
func normalise(raw,legacy:Dictionary,day:int,migrate:bool=false,chase_wounds={})->Dictionary:
	var out=fresh()
	var now=clock_now()
	if raw is Dictionary:
		for k in ["clock","serial"]:
			var v=raw.get(k,0)
			out[k]=clampi(int(v) if v is int or v is float else 0,0,100000000)
		out.serial=maxi(out.serial,out.clock)
		var rows=raw.get("concepts",{})
		if rows is Dictionary:
			for id in rows:
				if out.concepts.size()>=MAX_CARDS:break
				if not id is String or id.is_empty() or id.length()>96 or not rows[id] is Dictionary:continue
				out.concepts[id]=card_from(rows[id],now)
		var tickets=raw.get("tickets",{})
		if tickets is Dictionary:
			var ids=tickets.keys().filter(func(k):return k is String and str(k).is_valid_int() and int(k)>0 and int(k)<=out.serial)
			ids.sort_custom(func(a,b):return int(a)>int(b))
			for k in ids.slice(0,96):
				var t=tickets[k]
				if t is Dictionary and t.get("key") is String and t.get("context","") in AREAS:
					out.tickets[k]={"key":t.key,"context":t.context}
		var notes=raw.get("journal",[])
		if notes is Array:
			for e in notes:
				if out.journal.size()>=JOURNAL_MAX:break
				if not e is Dictionary or not e.get("id") is String or not out.concepts.has(e.id):continue
				var clean={"id":e.id,"key":str(e.get("key",e.id)),"at":int(num(e.get("at"),0,4102444800,0))}
				for k in ["line","line_en","picked","picked_en","intended","intended_en","why","hook","who"]:
					if e.get(k) is String:clean[k]=str(e[k]).substr(0,400)
				out.journal.append(clean)
		var h=raw.get("healed",{})
		if h is Dictionary:out.healed={"day":int(num(h.get("day"),-1,100000000,-1)),"n":int(num(h.get("n"),0,100000,0))}
	if not migrate:return out
	# Version 4 kept per-phrase evidence in profile.learn too (the review deck ran its
	# own ladder there). Any phrase without a card gets one, keeping what it earned.
	for key in legacy:
		var old=legacy[key]
		if not key is String or not old is Dictionary:continue
		var id=card_id(key)
		if id.is_empty() or out.concepts.has(id) or out.concepts.size()>=MAX_CARDS:continue
		var n=int(old.get("seen",0));var right=mini(int(old.get("correct",0)),n);var cold=mini(int(old.get("cold",0)),right)
		if n<=0:continue
		var r=blank()
		r.exposures=n;r.attempts=n;r.cold=cold;r.assisted=right-cold;r.lapses=n-right
		r.stage=clampi(int(old.get("stage",0)),0,5)
		if cold>0:r.stage=maxi(1,r.stage)
		seed_card(r,old.get("h"),now)
		out.concepts[id]=r
	# Chase "Para repasar" lines keep the healing days they already earned.
	if chase_wounds is Dictionary:
		for k in chase_wounds:
			var old=chase_wounds[k]
			if not k is String or not old is Dictionary or out.concepts.size()>=MAX_CARDS:continue
			var id="chase:"+k
			var r=out.concepts.get(id,blank())
			if int(r.attempts)==0:
				r.attempts=1;r.lapses=1;r.exposures=maxi(1,int(r.exposures));seed_card(r,null,now)
			if r.wound.is_empty():
				r.wound={"box":clampi(int(num(old.get("days"),0,2,0)),0,2),"due":now,"miss":int(num(old.get("miss"),1,1000,1)),"since":now}
			out.concepts[id]=r
	return out

# Automatically show a single acquisition scaffold, then fade that support.
# English-only is always accessible with a controller hint, never counted cold.
func scaffold(d:Dictionary,key:String)->bool:
	if d.get("english",false):return true
	if not d.get("immersion",true):return false
	if concept(key).is_empty() and find(d,key).is_empty():return false
	var r=row(d,key)
	return int(r.attempts)==0

func blend(d:Dictionary,english:String,full:bool=false)->String:
	if full or d.get("english",false) or not d.get("immersion",true) or english.is_empty():return english
	# Only a phrase whose concept has independent evidence can become Spanish.
	# Longest matching authored phrase first, bounded whole words, single pass.
	var epoch=str(d.memory.clock)+":"+str(d.memory.serial)+":"+str(d.day)
	if epoch!=cache_epoch:
		blend_cache.clear();cache_epoch=epoch;active_regex=null;active_replacements.clear()
		var available=[]
		for swap in data.get("swaps",[]):
			var r=row(d,swap.concept)
			if int(r.cold)>0 and int(r.stage)>=int(swap.stage):available.append(swap)
		available.sort_custom(func(a,b):return str(a.en).length()>str(b.en).length())
		var tokens=[]
		for a in available:
			var token=str(a.en).to_lower()
			if active_replacements.has(token):continue
			active_replacements[token]=str(a.es);tokens.append(token)
		if not tokens.is_empty():
			active_regex=RegEx.new()
			if active_regex.compile("(?i)\\b("+ "|".join(tokens)+")\\b")!=OK:active_regex=null
	if blend_cache.has(english):return blend_cache[english]
	if active_regex==null:blend_cache[english]=english;return english
	var matches=active_regex.search_all(english)
	var result=english
	for i in range(matches.size()-1,-1,-1):
		var hit=matches[i]
		var original=hit.get_string()
		var spanish=str(active_replacements.get(original.to_lower(),original))
		if not original.is_empty() and original[0]==original[0].to_upper():spanish=spanish[0].to_upper()+spanish.substr(1)
		result=result.substr(0,hit.get_start())+spanish+result.substr(hit.get_end())
	if blend_cache.size()>96:blend_cache.clear()
	blend_cache[english]=result
	return result

func ui(d:Dictionary,key:String)->String:
	var value=data.get("ui",{}).get(key,{})
	if value.is_empty():return key
	if d.get("english",false):return str(value.en)
	if not d.get("immersion",true):return str(value.es)
	return str(value.es if d.chapter>=int(value.chapter) else value.en)
