extends RefCounted
# One cross-context recall model. A ticket means an actual learning opportunity,
# not a frame, menu open, or repeated attempt to click the same answer.
const EVENT_INTERVAL=[0,3,7,15,30,55]
const REAL_INTERVAL=[0,90,600,3600,86400,259200]
const DAY_INTERVAL=[0,1,1,2,4,7]
const AREAS=["dialogue","cafe","market","exploration","combat","care","home","review"]
var data: Dictionary
var blend_cache={}
var cache_epoch=""
var active_regex:RegEx
var active_replacements={}
func _init(content):
	data=content.read_json("memory",{})
func fresh()->Dictionary:
	return {"clock":0,"serial":0,"concepts":{},"tickets":{}}
func blank()->Dictionary:
	return {"stage":0,"attempts":0,"cold":0,"assisted":0,"lapses":0,"exposures":0,"due_clock":0,"due_at":0,"due_day":0,"last_clock":-1,"last_day":0,"last_variant":"","last_context":"","contexts":[],"variants":[]}
func concept(key: String)->String:
	return str(data.get("keys",{}).get(key,""))
func label(id: String)->String:
	return str(data.get("concepts",{}).get(id,{}).get("es",""))
func meaning(id: String)->String:
	return str(data.get("concepts",{}).get(id,{}).get("en",""))
func begin(d: Dictionary)->String:
	var m=d.memory
	m.serial=int(m.serial)+1
	return str(m.serial)
func row(d: Dictionary,id: String)->Dictionary:
	return d.memory.concepts.get(id,blank())
func due(d: Dictionary,id: String,now: int=-1)->bool:
	if not d.memory.concepts.has(id):return true
	var r=d.memory.concepts[id]
	if int(r.attempts)==0:return true
	if now<0:now=int(Time.get_unix_time_from_system())
	return int(d.memory.clock)>=int(r.due_clock) or int(d.day)>=int(r.due_day) or now>=int(r.due_at)
func priority(d: Dictionary,key: String)->float:
	var id=concept(key)
	if id.is_empty():return -1
	if not d.memory.concepts.has(id):return 22
	var r=row(d,id)
	if int(r.attempts)==0:return 26
	# Lapsed and due ideas are offered first; new content is next; consolidated,
	# non-due concepts remain eligible so the world is never blocked by the model.
	var is_due=due(d,id) or int(d.memory.clock)+1>=int(r.due_clock)
	if not is_due:return 5-float(r.stage)*.5
	var overdue=maxi(0,int(d.memory.clock)-int(r.due_clock))
	return 55-float(r.stage)*5+minf(24,float(maxi(0,int(r.lapses)-maxi(0,int(r.cold)-1)))*8)+minf(15,float(overdue))
func rank(d:Dictionary,keys: Array,excluded:Array=[])->Array:
	var scores=[]
	for key in keys:
		if key in excluded:continue
		# Stable, modest tie rotation. Priority differences from errors dominate.
		var tie=float(posmod(hash(str(key))+int(d.memory.serial)*131,100))/100.0
		scores.append({"key":key,"score":priority(d,str(key))+tie})
	scores.sort_custom(func(a,b):return a.score>b.score)
	return scores.map(func(a):return a.key)
func expose(d:Dictionary,key:String,context:String):
	var id=concept(key)
	if id.is_empty():return
	expose_id(d,id,context)
func expose_id(d:Dictionary,id:String,context:String):
	if not data.get("concepts",{}).has(id):return
	var r=row(d,id)
	r.exposures=mini(1000000,int(r.exposures)+1)
	d.memory.concepts[id]=r
func record(d:Dictionary,key:String,context:String,ticket:String,correct:bool,assisted:bool,now:int=-1)->Dictionary:
	var id=concept(key)
	if id.is_empty() or not context in AREAS:return {}
	if now<0:now=int(Time.get_unix_time_from_system())
	var m=d.memory
	# A cancelled prompt cannot advance the recall clock. Repeated wrong/retry
	# submissions are already recorded; successful retry never becomes cold evidence.
	if ticket.is_empty():ticket=begin(d)
	var old=m.tickets.get(ticket,{})
	if not old.is_empty():
		return {"concept":id,"stage":int(row(d,id).stage),"first":false,"advanced":false}
	var r=row(d,id)
	var before=int(r.stage)
	var eligible=due(d,id,now) or int(m.clock)+1>=int(r.due_clock)
	m.clock=mini(100000000,int(m.clock)+1)
	m.tickets[ticket]={"key":key,"context":context}
	# Up to 96 recent tickets; chronological serial, not wall clock, survives resume.
	var recent=m.tickets.keys()
	if recent.size()>96:
		recent.sort_custom(func(a,b):return int(a)<int(b))
		var pinned=[str(d.get("contract",{}).get("ticket","")),str(d.get("activity",{}).get("ticket","")),str(d.get("expedition",{}).get("clue_ticket","")),str(d.get("expedition",{}).get("build_ticket","")),ticket]
		for k in recent:
			if m.tickets.size()<=96:break
			if not k in pinned:m.tickets.erase(k)
	r.attempts=mini(1000000,int(r.attempts)+1)
	r.exposures=mini(1000000,int(r.exposures)+1)
	if not correct:
		r.lapses=mini(1000000,int(r.lapses)+1)
		r.stage=maxi(0,before-2)
		r.due_clock=int(m.clock)+2;r.due_day=int(d.day)+1;r.due_at=now+45
	elif assisted:
		r.assisted=mini(1000000,int(r.assisted)+1)
		# Hints are legitimate scaffolding, not proof of independent recall.
		# Never demote a previously established concept merely for choosing a hint.
		r.due_clock=mini(int(r.due_clock) if int(r.due_clock)>0 else int(m.clock)+2,int(m.clock)+2)
		r.due_day=mini(int(r.due_day) if int(r.due_day)>0 else int(d.day)+1,int(d.day)+1)
		r.due_at=mini(int(r.due_at) if int(r.due_at)>0 else now+60,now+60)
	else:
		r.cold=mini(1000000,int(r.cold)+1)
		if not r.contexts.has(context):r.contexts.append(context)
		if not r.variants.has(key):
			r.variants.append(key)
			if r.variants.size()>12:r.variants.pop_front()
		var alternate=key!=str(r.last_variant) or context!=str(r.last_context)
		var day_break=int(d.day)>int(r.last_day)
		# First unaided response is acquisition; subsequent promotion requires
		# a spaced opportunity AND a changed example/context or a new game day.
		if int(r.stage)==0 and (int(r.lapses)==0 or eligible):
			r.stage=1
		elif eligible and (alternate or day_break):
			var distinct_gameplay=r.contexts.filter(func(v):return v!="review").size()
			var ceiling=5 if distinct_gameplay>=1 and r.contexts.size()>=2 and r.variants.size()>=2 else 3
			r.stage=mini(ceiling,before+1)
		if int(r.stage)>before:
			var stage=int(r.stage)
			r.due_clock=int(m.clock)+EVENT_INTERVAL[stage]
			r.due_day=int(d.day)+DAY_INTERVAL[stage]
			r.due_at=now+REAL_INTERVAL[stage]
		elif before==0 and int(r.stage)==0:
			# Immediate correct after another failed example is welcome; retain the
			# original short due window until an independent delayed recall.
			pass
		elif eligible and int(r.stage)==before and (alternate or day_break):
			# At a transfer ceiling, keep it due so a different gameplay context
			# remains attractive; don't grind the same response up to mastery.
			r.due_clock=int(m.clock)+1
		r.last_clock=int(m.clock);r.last_day=int(d.day);r.last_variant=key;r.last_context=context
	m.concepts[id]=r
	return {"concept":id,"stage":int(r.stage),"first":true,"advanced":int(r.stage)>before}
func stats(d:Dictionary)->Dictionary:
	var out={"total":data.get("concepts",{}).size(),"encountered":0,"acquired":0,"transfer":0,"consolidated":0,"due":0,"cold":0,"by_context":{}}
	for id in d.memory.concepts:
		var r=d.memory.concepts[id]
		if int(r.exposures)>0:out.encountered+=1
		if int(r.stage)>0:out.acquired+=1
		if int(r.attempts)>0 and due(d,id):out.due+=1
		if int(r.stage)>=4:out.consolidated+=1
		out.cold+=int(r.cold)
		var gameplay=r.contexts.filter(func(v):return v!="review")
		if gameplay.size()>=2:out.transfer+=1
		for c in r.contexts:out.by_context[c]=int(out.by_context.get(c,0))+1
	return out
func normalise(raw,legacy:Dictionary,day:int)->Dictionary:
	var out=fresh()
	if raw is Dictionary:
		for k in ["clock","serial"]:
			var v=raw.get(k,0)
			out[k]=clampi(int(v) if v is int or v is float else 0,0,100000000)
		out.serial=maxi(out.serial,out.clock)
		var rows=raw.get("concepts",{})
		if rows is Dictionary:
			for id in rows:
				if not data.get("concepts",{}).has(id) or not rows[id] is Dictionary:continue
				var r=blank();var source=rows[id]
				for key in ["stage","attempts","cold","assisted","lapses","exposures","due_clock","due_at","due_day","last_clock","last_day"]:
					var v=source.get(key,r[key])
					if v is int or v is float:r[key]=clampi(int(v),0,4102444800 if key=="due_at" else (5 if key=="stage" else 100000000))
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
						if v is String and concept(v)==id and not r.variants.has(v) and r.variants.size()<12:r.variants.append(v)
				if r.contexts.filter(func(c):return c!="review").is_empty() or r.contexts.size()<2 or r.variants.size()<2:r.stage=mini(3,r.stage)
				out.concepts[id]=r
		var tickets=raw.get("tickets",{})
		if tickets is Dictionary:
			var ids=tickets.keys().filter(func(k):return k is String and str(k).is_valid_int() and int(k)>0 and int(k)<=out.serial)
			ids.sort_custom(func(a,b):return int(a)>int(b))
			for k in ids.slice(0,96):
				var t=tickets[k]
				if t is Dictionary and t.get("key") is String and t.get("context","") in AREAS:
					out.tickets[k]={"key":t.key,"context":t.context}
	# Previous release has per-phrase evidence but no established cross-context
	# recall. Seed acquisition conservatively, don't award transfer or mastery.
	if out.concepts.is_empty():
		for key in legacy:
			var id=concept(str(key))
			if id.is_empty():continue
			var old=legacy[key]
			if not old is Dictionary:continue
			var n=int(old.get("seen",0));var cold=int(old.get("cold",0))
			if n<=0:continue
			var r=out.concepts.get(id,blank())
			r.exposures+=n;r.attempts+=n;r.cold+=cold
			r.lapses+=maxi(0,n-int(old.get("correct",0)))
			r.assisted+=maxi(0,int(old.get("correct",0))-cold)
			if cold>0:r.stage=1
			r.due_day=day;r.due_clock=0;r.due_at=0
			out.concepts[id]=r
	return out

# Automatically show a single acquisition scaffold, then fade that support.
# English-only is always accessible with a controller hint, never counted cold.
func scaffold(d:Dictionary,key:String)->bool:
	if d.get("english",false):return true
	if not d.get("immersion",true):return false
	var id=concept(key)
	if id.is_empty():return false
	var r=row(d,id)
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
