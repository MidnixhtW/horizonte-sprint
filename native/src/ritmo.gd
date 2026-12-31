extends RefCounted
# Ritmo: quiet pacing inside a fight. It watches graded answers and nudges the order of
# the next prompts. Nothing here grades, times out or takes anything away: answer time
# is only used to notice "too easy" and "rushing", never to mark an answer wrong.
#  - Too easy: last 6 right and (mean time ratio < .8 or mean time < 3 s), cooldown 90 s:
#    the lowest-R line goes next (+.3 for a respond line).
#  - Struggling: 3 misses in the last 5, cooldown 60 s: clear the window, the highest-R
#    line goes next, with a calm prompt.
#  - Rushing: 2 misses in the last 4, each under 1.6 s, cooldown 180 s: suggest slowing down.
#  - Idle 45 s on one prompt: a gentle check-in, no grade.
#  - Struggle mode after >= 8 answers with last-8 accuracy < .55: English on, voice at .9x.
#    Off again at >= .75.
const SKILL:={"listen":"oir","read":"ent","respond":"resp","oir":"oir","ent":"ent","resp":"resp"}
const WINDOW:=8
const A_SKILL:=.08
const A_LESSON:=.25
const A_USUAL:=.1
const A_ITEM:=.5
const SLOW:=1.35
const CONFUSIONS:=80
const COOL:={"easy":90.0,"hard":60.0,"rush":180.0}
const IDLE:=45.0
const CALM_FOR:=20.0
const RUSH_SECS:=1.6
const MSG:={
	"easy":"¡Vas volando! Aquí va una más difícil.   ·   You're flying! Here's a harder one.",
	"hard":"Tranquilo. Vamos con una que ya conoces.   ·   Easy does it. Here's one you already know.",
	"rush":"Sin afán: escucha toda la frase.   ·   No rush: hear the whole line.",
	"idle":"¿Todo bien? LB para oírla otra vez, LT para el inglés.   ·   All good? LB to hear it again, LT for English.",
	"struggle_on":"Te pongo el inglés y la voz un poco más lenta.   ·   English on, and the voice a little slower.",
	"struggle_off":"¡Ya vas mejor! Quito el inglés.   ·   Much better! English goes off."}

var game
var now_override:=-1.0      # tests: fake clock in seconds
var r_fn:Callable           # tests: item -> R; else profile.memory.retrievability
var window:Array=[]         # rule window: {"id","ok","secs","ratio","skill"}
var last8:Array=[]          # struggle window (never cleared by a rule)
var skill_acc:={}           # skill -> {"a","n"}
var lesson_acc:={}          # lesson -> {"a","n"}
var usual:=-1.0             # usual seconds for a right answer
var item_ratio:={}          # item id -> time ratio EMA (right answers)
var confusions:={}          # "item|picked" -> count
var next_ok:={"easy":-1.0e12,"hard":-1.0e12,"rush":-1.0e12}
var pending:=""             # easy | hard: applied by the next reorder()
var calm_until:=-1.0e12
var messages:Array=[]
var answers:=0
var struggle:=false
var shown_id:=""
var shown_at:=-1.0
var idle_done:=true
var last_id:=""

func _init(g=null):
	game=g

func now()->float:
	if now_override>=0.0:return now_override
	return Time.get_ticks_msec()/1000.0

func reset():
	window.clear();last8.clear();pending="";messages.clear();shown_at=-1.0;idle_done=true;last_id=""

# A prompt is on screen (starts its answer clock and the idle check-in).
func shown(id:String,t:float=-1.0):
	shown_id=id;shown_at=now() if t<0.0 else t;idle_done=false

func ema(table:Dictionary,key:String,ok:bool,alpha:float):
	var row=table.get(key,{"a":.5,"n":0})
	row.n=int(row.n)+1
	row.a=float(row.a)+((1.0 if ok else 0.0)-float(row.a))*maxf(1.0/row.n,alpha)
	table[key]=row

# info: {"id","ok", "mode" or "skill", "lesson", "secs" (else measured from shown()),
#        "picked" (wrong choice text), "eligible" (false for helped/replayed answers)}
func observe(info:Dictionary):
	var t=now()
	var id=str(info.get("id",shown_id))
	var ok=info.get("ok",false)==true
	var secs=float(info.get("secs",-1.0)) if (info.get("secs") is float or info.get("secs") is int) else -1.0
	if secs<0.0:secs=t-shown_at if shown_at>=0.0 else 5.0
	secs=clampf(secs,.2,600.0)
	shown_at=-1.0;idle_done=true;last_id=id
	if info.get("eligible",true)==false:return
	answers+=1
	var skill=str(SKILL.get(str(info.get("skill",info.get("mode","respond"))),"resp"))
	ema(skill_acc,skill,ok,A_SKILL)
	var lesson=str(info.get("lesson",""))
	if not lesson.is_empty():ema(lesson_acc,lesson,ok,A_LESSON)
	if ok:usual=secs if usual<0.0 else usual+(secs-usual)*A_USUAL
	var ratio=secs/usual if usual>0.0 else 1.0
	if ok and not id.is_empty():
		item_ratio[id]=ratio if not item_ratio.has(id) else float(item_ratio[id])+(ratio-float(item_ratio[id]))*A_ITEM
	if not ok and not str(info.get("picked","")).is_empty():
		var k=id+"|"+str(info.picked)
		confusions[k]=int(confusions.get(k,0))+1
		if confusions.size()>CONFUSIONS:
			var keys=confusions.keys()
			keys.sort_custom(func(a,b):return int(confusions[a])>int(confusions[b]) or (int(confusions[a])==int(confusions[b]) and str(a)<str(b)))
			for x in keys.slice(CONFUSIONS):confusions.erase(x)
	var e={"id":id,"ok":ok,"secs":secs,"ratio":ratio,"skill":skill}
	window.append(e)
	while window.size()>WINDOW:window.pop_front()
	last8.append(ok)
	while last8.size()>WINDOW:last8.pop_front()
	# Struggle support, with hysteresis.
	if answers>=WINDOW and last8.size()>=WINDOW:
		var a=share(last8)
		if not struggle and a<.55:struggle=true;messages.append(MSG.struggle_on)
		elif struggle and a>=.75:struggle=false;messages.append(MSG.struggle_off)
	rules(t)

func share(list:Array)->float:
	if list.is_empty():return 0.0
	var n=0
	for v in list:
		if v==true:n+=1
	return float(n)/list.size()

func rules(t:float):
	var l5=window.slice(-5);var l4=window.slice(-4);var l6=window.slice(-6)
	var miss5=l5.filter(func(e):return not e.ok).size()
	if l5.size()>=3 and miss5>=3 and t>=next_ok.hard:
		next_ok.hard=t+COOL.hard;pending="hard";calm_until=t+CALM_FOR
		window.clear();messages.append(MSG.hard)
		return
	var quick=l4.filter(func(e):return not e.ok and float(e.secs)<RUSH_SECS).size()
	if quick>=2 and t>=next_ok.rush:
		next_ok.rush=t+COOL.rush;messages.append(MSG.rush)
		return
	if l6.size()==6 and l6.all(func(e):return e.ok) and t>=next_ok.easy:
		var mr=0.0;var ms=0.0
		for e in l6:mr+=float(e.ratio);ms+=float(e.secs)
		mr/=6.0;ms/=6.0
		if mr<.8 or ms<3.0:
			next_ok.easy=t+COOL.easy;pending="easy";messages.append(MSG.easy)

func r_of(it)->float:
	if r_fn.is_valid():return float(r_fn.call(it))
	if game==null or game.get("profile")==null or not it is Dictionary:return 0.0
	var p=game.profile
	return p.memory.retrievability(p.d,str(it.get("concept",it.get("id",""))))

# queue: the fight's upcoming prompts (front is next). Entries are indices into items,
# or the item dictionaries themselves when items is empty. Returns the new queue.
func reorder(queue:Array,items:Array=[])->Array:
	if pending.is_empty():return queue
	var how=pending
	pending=""
	if queue.size()<2:return queue
	var best=-1;var score=-1.0e9
	for i in range(queue.size()):
		var q=queue[i]
		var it=q if q is Dictionary else (items[int(q)] if (q is int or q is float) and int(q)>=0 and int(q)<items.size() else {})
		if it.is_empty():continue
		# The line just answered keeps its "after one other prompt" retry spacing.
		if str(it.get("id",""))==last_id:continue
		var r=r_of(it)
		var s=r if how=="hard" else (1.0-r)+(.3 if str(it.get("mode",""))=="respond" else 0.0)
		if s>score+.000001:score=s;best=i
	if best<=0:return queue
	var out=queue.duplicate()
	var x=out[best]
	out.remove_at(best);out.insert(0,x)
	return out

func calm()->bool:
	return now()<calm_until

# One message at a time (Spanish   ·   English). The idle check-in fires once per prompt.
func toast()->String:
	if not messages.is_empty():return str(messages.pop_front())
	if not idle_done and shown_at>=0.0 and now()-shown_at>=IDLE:
		idle_done=true
		return MSG.idle
	return ""

func english_on()->bool:
	return struggle
func voice_scale()->float:
	return .9 if struggle else 1.0
func slow_but_right(id:String)->bool:
	return float(item_ratio.get(id,0.0))>SLOW
func accuracy(skill:String)->float:
	return float(skill_acc.get(str(SKILL.get(skill,skill)),{}).get("a",.5))
func lesson_accuracy(lesson:String)->float:
	return float(lesson_acc.get(lesson,{}).get("a",.5))
func top_confusions(n:int=5)->Array:
	var keys=confusions.keys()
	keys.sort_custom(func(a,b):return int(confusions[a])>int(confusions[b]) or (int(confusions[a])==int(confusions[b]) and str(a)<str(b)))
	return keys.slice(0,n)
