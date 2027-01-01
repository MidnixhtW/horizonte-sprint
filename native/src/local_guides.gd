extends RefCounted
# Small on-device adaptive models. No network, microphone or free-text collection.
const KINDS=["spanish","fun","support"]
const ACTIVITIES=["explore","neighbors","practice","shop"]
const HISTORY=12
const COOLDOWN=300

static func fresh()->Dictionary:
	return {"enabled":{"spanish":true,"fun":true,"support":true},
		"spanish":{"recent":[],"total":0},"fun":{"counts":{},"votes":{},"recent":[],"routes":[],"turn":0},
		"support":{"recent":[],"total":0,"prompt_n":0,"prompt_time":0}}

static func number(v,lo:int,hi:int)->int:
	return clampi(int(v),lo,hi) if v is int or v is float else lo

static func restore(raw:Dictionary)->Dictionary:
	var out=fresh()
	var flags=raw.get("enabled",{})
	if flags is Dictionary:
		for k in KINDS:
			if flags.get(k) is bool:out.enabled[k]=flags[k]
	var s=raw.get("spanish",{})
	if s is Dictionary:
		out.spanish.total=number(s.get("total"),0,100000000)
		var recent=s.get("recent",[])
		if recent is Array:
			for row in recent.slice(-HISTORY):
				if not row is Dictionary:continue
				var key=row.get("key","")
				if key is String and not key.is_empty() and key.length()<=100:
					out.spanish.recent.append({"key":key,"result":number(row.get("result"),0,2)})
	var f=raw.get("fun",{})
	if f is Dictionary:
		out.fun.turn=number(f.get("turn"),0,100000000)
		for k in ACTIVITIES:
			var c=f.get("counts",{});var v=f.get("votes",{})
			if c is Dictionary:out.fun.counts[k]=number(c.get(k),0,100000000)
			if v is Dictionary:out.fun.votes[k]=number(v.get(k,0),-5,5)
		var recent=f.get("recent",[])
		if recent is Array:out.fun.recent=recent.filter(func(k):return k in ACTIVITIES).slice(-8)
		var routes=f.get("routes",[])
		if routes is Array:out.fun.routes=routes.filter(func(k):return k is String and k.length()<=80).slice(-8)
	var h=raw.get("support",{})
	if h is Dictionary:
		out.support.total=number(h.get("total"),0,100000000)
		out.support.prompt_n=number(h.get("prompt_n"),0,100000000)
		out.support.prompt_time=number(h.get("prompt_time"),0,4102444800)
		var recent=h.get("recent",[])
		if recent is Array:
			for v in recent.slice(-HISTORY):
				if v is int or v is float:out.support.recent.append(number(v,0,2))
	return out

static func enabled(d:Dictionary,kind:String)->bool:
	return kind in KINDS and bool(d.enabled.get(kind,false))

# 0 is a miss, 1 is helped, 2 is an unaided correct answer.
static func answer(d:Dictionary,key:String,correct:bool,assisted:bool):
	var result=0 if not correct else (1 if assisted else 2)
	if enabled(d,"spanish") and not key.is_empty():
		d.spanish.total=mini(100000000,int(d.spanish.total)+1)
		d.spanish.recent.append({"key":key.left(100),"result":result})
		if d.spanish.recent.size()>HISTORY:d.spanish.recent.pop_front()
	if enabled(d,"support"):
		d.support.total=mini(100000000,int(d.support.total)+1)
		d.support.recent.append(result)
		if d.support.recent.size()>HISTORY:d.support.recent.pop_front()

# Bounded recent evidence, used as a small bonus within the normal review order.
static func focus(d:Dictionary,key:String)->float:
	if not enabled(d,"spanish"):return 0.0
	var n=0;var need=0.0
	for row in d.spanish.recent:
		if row.key!=key:continue
		n+=1
		need+=1.0 if int(row.result)==0 else (.45 if int(row.result)==1 else 0.0)
	return need/float(n) if n>0 else 0.0

static func activity(d:Dictionary,kind:String):
	if not enabled(d,"fun") or not kind in ACTIVITIES:return
	d.fun.counts[kind]=mini(100000000,int(d.fun.counts.get(kind,0))+1)
	d.fun.turn=mini(100000000,int(d.fun.turn)+1)
	d.fun.recent.append(kind)
	if d.fun.recent.size()>8:d.fun.recent.pop_front()

static func vote(d:Dictionary,kind:String,direction:int):
	if not enabled(d,"fun") or not kind in ACTIVITIES:return
	d.fun.votes[kind]=clampi(int(d.fun.votes.get(kind,0))+clampi(direction,-1,1),-5,5)

static func route_started(d:Dictionary,id:String):
	if not enabled(d,"fun") or id.is_empty():return
	d.fun.routes.append(id.left(80))
	if d.fun.routes.size()>8:d.fun.routes.pop_front()

static func route_suggestion(d:Dictionary,routes:Array)->String:
	if not enabled(d,"fun"):return ""
	var best="";var score=-INF
	for r in routes:
		var value=(2.0 if not r.completed else 0.0)-1.5*d.fun.routes.count(r.id)
		if value>score:score=value;best=r.id
	return best

# An exploration bonus gives less-tried activities a chance. Votes dominate
# the score, and recent repetition is a small penalty.
static func suggest(d:Dictionary,available:Array)->String:
	if not enabled(d,"fun") or available.is_empty():return ""
	var best="";var best_score=-INF
	for k in ACTIVITIES:
		if not k in available:continue
		var count=maxi(0,int(d.fun.counts.get(k,0)))
		var recent=d.fun.recent.count(k)
		var score=2.0*int(d.fun.votes.get(k,0))+sqrt(log(float(int(d.fun.turn)+2))/float(count+1))-.35*recent
		if score>best_score:best_score=score;best=k
	return best

static func advice(d:Dictionary)->String:
	if not enabled(d,"support"):return "paused"
	var r=d.support.recent
	if r.size()<3:return "observe"
	var misses=0;var helped=0
	for v in r.slice(-5):
		if int(v)==0:misses+=1
		elif int(v)==1:helped+=1
	if misses>=3:return "review"
	if helped>=3:return "practice"
	return "steady"

static func prompt_due(d:Dictionary,now:int)->bool:
	var a=advice(d)
	if a not in ["review","practice"]:return false
	var h=d.support
	return int(h.total)>=int(h.prompt_n)+3 and (int(h.prompt_time)==0 or now>=int(h.prompt_time)+COOLDOWN)

static func prompted(d:Dictionary,now:int):
	d.support.prompt_n=d.support.total
	d.support.prompt_time=now

static func clear(d:Dictionary):
	var flags=d.enabled.duplicate()
	var blank=fresh()
	d.clear();d.merge(blank,true);d.enabled=flags
