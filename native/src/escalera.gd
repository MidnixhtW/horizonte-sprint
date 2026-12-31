extends RefCounted
# La escalera v3: ten Niveles, each with four named steps and three or four missions.
# A mission is evidence, not a win count: n weighted rights on k different lines, on D
# local calendar days, the last right at least `gap` hours after the first, and a
# chance-corrected accuracy over its last 12 eligible answers at or above the bar.
#   oir  = by ear: answers to a line you heard (voiced prompt, chase shout).
#   ent  = you recognise it: any eligible answer, cold or audio.
#   resp = you answer: a delayed, unaided response pick after audio-first exposure
#          (no microphone in this game). Needs 0.75 n and the level's oir first.
#   mix  = earlier lines (Nivel 5 up): eligible answers on lines from lower Niveles.
# Never counted: helped answers, answers moments after first sight or a repeat within
# two minutes, contextual or luck answers, and anything with fewer than two options.
# A two-choice pick counts half. Marks only go up: a tick, a closed Nivel and the
# best rank are kept for good. Boss checks close Niveles 1, 2, 3, 4, 5, 6, 8 and 10.
# State lives in profile.d.chase.esc (sanitised by Escalera.restore via chase.restore).

const RANKS=["Turista","Recién llegado","Vecino","Del barrio","De la casa","Costeño adoptivo","Hijo de La Heroica"]
const RANK_EN=["Tourist","Just arrived","Neighbour","From the barrio","One of the family","Adopted coastal local","Son of La Heroica"]
const LEVELS=10
const WINDOW=12
const RECENT_FIRST=1200
const RECENT_REPEAT=120
const LAST_CAP=400
const BOSS_LEVELS=[1,2,3,4,5,6,8,10]
const LEVEL_CHAPTERS=[["c01"],["c02"],["c03"],["c04"],["c05"],["c06","c07"],["c08"],["c09","c10"],["c11"],["c12","c13","c14"]]
# [n, k, D, gap hours, cc bar] for Nivel 1..10.
const BAR=[[4,2,2,20,.50],[4,2,2,20,.50],[5,3,2,20,.50],[5,3,2,20,.55],[6,3,2,20,.55],[6,3,2,44,.60],[7,4,2,44,.60],[7,4,3,44,.60],[8,4,3,68,.65],[8,4,3,68,.65]]
const SKILLS={"oir":["De oído","By ear"],"ent":["Lo reconoces","You recognise it"],"resp":["Respondes","You answer"],"mix":["Lo de antes","Earlier lines"]}
const BANDS=[["Primeros pasos","First steps"],["Te defiendes","You get by"],["Ya conversas","You hold a conversation"],["Hablas con soltura","You speak with ease"],["Como en casa","Right at home"]]
const STEPS=[
	[["Saludar","Greet"],["Tú o usted","Tú or usted"],["Ser: quién eres","Ser: who you are"],["Estar: cómo estás","Estar: how you are"]],
	[["Pedir con cariño","Ask kindly"],["Hambre y sed","Hungry and thirsty"],["Con y sin","With and without"],["Aceptar o decir que no","Accept or say no"]],
	[["Este, ese, el otro","This, that, the other"],["Precios en miles","Prices in thousands"],["Me lo llevo","I'll take it"],["Cerrar la compra","Close the deal"]],
	[["Ser o estar","Ser or estar"],["¿Dónde queda?","Where is it?"],["Derecha o derecho","Right or straight on"],["Describir a alguien","Describe someone"]],
	[["Me gusta","I like it"],["Gusta o gustan","Gusta or gustan"],["También y tampoco","Me too, me neither"],["Me duele","It hurts"]],
	[["La rutina con me","Routine with me"],["Las terminaciones","Verb endings"],["Órdenes que se oyen","Requests you hear"],["Traer o llevar","Bring or take"]],
	[["Voy a…","I'm going to…"],["Tengo que, puedo","I have to, I can"],["Acabo de","I just did"],["Ya y todavía no","Already and not yet"]],
	[["Lo que pasó ayer","What happened yesterday"],["Fui, hice, vi","I went, did, saw"],["Cómo era antes","How it used to be"],["Había","There was"]],
	[["Estaba… cuando","I was… when"],["Mientras","While"],["El telón","The backdrop"],["El evento que corta","The event that cuts in"]],
	[["Palabras que avisan","Signal words"],["Historias mezcladas","Mixed stories"],["Conocí o conocía","Met or knew"],["Despedidas y bendiciones","Goodbyes and blessings"]]]

var memory
var pools={}      # level (int) -> {card id: true}
var chapter_list=[]

func _init(content=null,mem=null,chapters=null):
	memory=mem
	if chapters==null and content!=null:
		var raw=content.read_json("chapters",{})
		chapters=raw.get("chapters",[]) if raw is Dictionary else []
	setup(chapters if chapters is Array else [])

func card(key:String)->String:
	if memory!=null:return memory.card_id(key)
	return key

# Every line a chapter grades: its training and boss items, plus the La Sombra lines of a chase boss.
func chapter_cards(c:Dictionary)->Array:
	var out=[]
	for it in c.get("train",[])+c.get("boss",{}).get("items",[]):
		if not it is Dictionary:continue
		var id=card(str(it.get("concept",it.get("id",""))))
		if not id.is_empty() and not id in out:out.append(id)
	for raw in c.get("boss",{}).get("chase_ids",[]):
		var cid=str(raw)
		for w in range(3 if cid.begins_with("f") else 2):
			var id=card("chase:%s:%d"%[cid,w])
			if not id in out:out.append(id)
	return out

func setup(chapters:Array):
	chapter_list=chapters
	pools={}
	var by_id={}
	for c in chapters:
		if c is Dictionary:by_id[str(c.get("id",""))]=c
	for L in range(1,LEVELS+1):
		var pool={}
		for cid in LEVEL_CHAPTERS[L-1]:
			for id in chapter_cards(by_id.get(cid,{})):pool[id]=true
		pools[L]=pool

func missions(L:int)->Array:
	return ["oir","ent","resp","mix"] if L>=5 else ["oir","ent","resp"]

func in_pool(L:int,skill:String,id:String)->bool:
	if skill!="mix":return pools.get(L,{}).has(id)
	if pools.get(L,{}).has(id):return false
	for j in range(1,L):
		if pools.get(j,{}).has(id):return true
	return false

static func band(L:int)->Array:
	return BANDS[clampi((L-1)/2,0,BANDS.size()-1)]

# Saved state ---------------------------------------------------------------------
static func fresh(seed_rank:int=0)->Dictionary:
	var r=clampi(seed_rank,0,RANKS.size()-1)
	return {"m":{},"closed":{},"best":r,"seen":r,"paid":r,"last":{},"daily":{"day":-1,"heard":0,"wins":0,"review":0,"claimed":[],"skipped":[]}}

static func clean_num(v,lo:float,hi:float,fallback:float)->float:
	return clampf(float(v),lo,hi) if (v is int or v is float) else fallback

# Old saves have no ladder yet: the rank they already earned (from ribbons) is seeded as
# seen and paid, so loading never fires a surprise ceremony or a second payout.
static func restore(raw,seed_rank:int=0)->Dictionary:
	var out=fresh(seed_rank)
	if not raw is Dictionary:return out
	for k in ["best","seen","paid"]:
		out[k]=maxi(int(out[k]),int(clean_num(raw.get(k),0,RANKS.size()-1,0)))
	out.seen=mini(out.seen,out.best);out.paid=mini(out.paid,out.best)
	var closed=raw.get("closed",{})
	if closed is Dictionary:
		for L in range(1,LEVELS+1):
			var v=closed.get(str(L))
			if (v is int or v is float) and v>0:out.closed[str(L)]=int(clean_num(v,1,4102444800,1))
	var marks=raw.get("m",{})
	if marks is Dictionary:
		for L in range(1,LEVELS+1):
			for s in ["oir","ent","resp","mix"]:
				var row=marks.get("%d:%s"%[L,s])
				if not row is Dictionary:continue
				var clean={"w":clean_num(row.get("w"),0,100000,0.0),"it":[],"dy":[],"t0":int(clean_num(row.get("t0"),0,4102444800,0)),"t1":int(clean_num(row.get("t1"),0,4102444800,0)),"win":[],"done":int(clean_num(row.get("done"),0,4102444800,0))}
				var it=row.get("it",[])
				if it is Array:
					for v in it:
						if v is String and v.length()<=96 and not v in clean.it and clean.it.size()<16:clean.it.append(v)
				var dy=row.get("dy",[])
				if dy is Array:
					for v in dy:
						if (v is int or v is float) and v>=0 and not int(v) in clean.dy and clean.dy.size()<8:clean.dy.append(int(v))
				var win=row.get("win",[])
				if win is Array:
					for v in win.slice(-WINDOW):
						if v is Array and v.size()==2 and (v[0] is int or v[0] is float) and (v[1] is int or v[1] is float) and int(v[0]) in [0,1] and int(v[1])>=2:
							clean.win.append([int(v[0]),mini(int(v[1]),8)])
				if clean.t1<clean.t0:clean.t1=clean.t0
				out.m["%d:%s"%[L,s]]=clean
	var last=raw.get("last",{})
	if last is Dictionary:
		for k in last:
			if out.last.size()>=LAST_CAP:break
			if k is String and k.length()<=96 and (last[k] is int or last[k] is float):out.last[k]=int(clean_num(last[k],0,4102444800,0))
	var day=raw.get("daily",{})
	if day is Dictionary:out.daily=clean_day(day)
	var owed=raw.get("owed",[])
	if owed is Array and not owed.is_empty():
		out["owed"]=[]
		for v in owed.slice(-7):
			if v is Dictionary:out.owed.append(clean_day(v))
	return out

static func state(d:Dictionary)->Dictionary:
	if not d.has("chase") or not d.chase is Dictionary:d["chase"]={}
	if not d.chase.get("esc") is Dictionary or not d.chase.esc.has("m"):d.chase["esc"]=fresh(ribbon_rank(d))
	return d.chase.esc

static func mission_row(st:Dictionary,L:int,skill:String)->Dictionary:
	var k="%d:%s"%[L,skill]
	if not st.m.has(k):st.m[k]={"w":0.0,"it":[],"dy":[],"t0":0,"t1":0,"win":[],"done":0}
	return st.m[k]

# Today's counters for the three daily tasks (no streak; a new day starts at zero).
static func daily(d:Dictionary,today:int)->Dictionary:
	var st=state(d)
	if int(st.daily.get("day",-1))!=today:
		# A finished task you never cashed keeps its pay: the old day waits in "owed" until
		# Órdenes de hoy pays it (orders.gd settle_owed). At most a week is kept.
		if int(st.daily.get("day",-1))>=0:
			if not st.get("owed") is Array:st["owed"]=[]
			st.owed.append(clean_day(st.daily))
			while st.owed.size()>7:st.owed.pop_front()
		st.daily={"day":today,"heard":0,"wins":0,"review":0,"claimed":[],"skipped":[]}
	return st.daily
static func clean_day(day)->Dictionary:
	var out={"day":-1,"heard":0,"wins":0,"review":0,"claimed":[],"skipped":[]}
	if not day is Dictionary:return out
	out.day=int(clean_num(day.get("day"),-1,100000000,-1))
	for k in ["heard","wins","review"]:out[k]=int(clean_num(day.get(k),0,100000,0))
	for k in ["claimed","skipped"]:
		var src=day.get(k,[])
		if src is Array:
			for v in src:
				if (v is int or v is float) and int(v)>=0 and int(v)<3 and not int(v) in out[k]:out[k].append(int(v))
	return out
static func bump(d:Dictionary,field:String,today:int,n:int=1):
	var day=daily(d,today)
	day[field]=mini(100000,int(day.get(field,0))+n)

# The answer hook -----------------------------------------------------------------
# Call once per graded answer, right after Profile.remember() (out = its result).
# detail may carry "mode" (listen|read|respond), "audio" (bool), "context" (bool) and "luck" (bool).
func observe(d:Dictionary,key:String,correct:bool,assisted:bool,context:String,options:int,out:Dictionary={},detail:Dictionary={},now:int=-1)->Array:
	if key.is_empty() or out.get("first",true)!=true:return []
	if memory!=null:now=memory.clock_now(now)
	elif now<0:now=int(Time.get_unix_time_from_system())
	var st=state(d)
	var id=card(key)
	var today=local_day(now)
	var audio=detail.get("audio",context=="chase")==true
	var mode=str(detail.get("mode",""))
	if audio:bump(d,"heard",today)
	if context in ["review","clinic"]:bump(d,"review",today)
	var prev=int(st.last.get(id,0))
	st.last[id]=now
	if st.last.size()>LAST_CAP:
		var keys=st.last.keys()
		keys.sort_custom(func(a,b):return int(st.last[a])<int(st.last[b]))
		for k in keys.slice(0,st.last.size()-LAST_CAP):st.last.erase(k)
	if options<2 or assisted or context=="luck" or detail.get("luck",false)==true or detail.get("context",false)==true:return []
	var first=0
	if memory!=null:first=int(memory.row(d,id).get("first",0))
	var recent=(first>0 and now>=first and now-first<RECENT_FIRST) or (prev>0 and now>=prev and now-prev<RECENT_REPEAT) or (correct and int(out.get("grade",3))==2)
	if recent:return []
	var weight=.5 if options==2 else 1.0
	for L in range(1,LEVELS+1):
		for skill in missions(L):
			if not in_pool(L,skill,id):continue
			if skill=="oir" and not audio:continue
			if skill=="resp" and (mode!="respond" or not audio):continue   # a response pick after hearing it first
			var row=mission_row(st,L,skill)
			if int(row.done)>0:continue
			row.win.append([1 if correct else 0,mini(options,8)])
			while row.win.size()>WINDOW:row.win.pop_front()
			if correct:
				row.w=float(row.w)+weight
				if not id in row.it and row.it.size()<16:row.it.append(id)
				if not today in row.dy:
					row.dy.append(today)
					while row.dy.size()>8:row.dy.pop_front()
				if int(row.t0)<=0:row.t0=now
				row.t1=now
	return evaluate(d,now)

func local_day(t:int)->int:
	if memory!=null:return memory.local_day(t)
	return int(floor(float(t)/86400.0))

# Rules -----------------------------------------------------------------------------
static func cc(win:Array)->float:
	if win.is_empty():return 0.0
	var ok=0.0;var g=0.0
	for v in win:
		ok+=float(v[0]);g+=1.0/maxf(2.0,float(v[1]))
	var acc=ok/win.size();g/=win.size()
	return maxf(0.0,(acc-g)/(1.0-g))

static func need(L:int,skill:String)->Dictionary:
	var b=BAR[clampi(L,1,LEVELS)-1]
	return {"n":float(b[0])*(.75 if skill=="resp" else 1.0),"k":int(b[1]),"D":int(b[2]),"gap":int(b[3])*3600,"bar":float(b[4])}

static func meets(L:int,skill:String,row:Dictionary)->bool:
	var q=need(L,skill)
	return float(row.get("w",0))>=q.n-.0001 and row.get("it",[]).size()>=q.k and row.get("dy",[]).size()>=q.D and int(row.get("t1",0))-int(row.get("t0",0))>=q.gap and cc(row.get("win",[]))>=q.bar-.0001

static func boss_chapter(L:int)->String:
	return str(LEVEL_CHAPTERS[clampi(L,1,LEVELS)-1][-1])

static func boss_won(d:Dictionary,cid:String)->bool:
	var rows=d.get("chapters",{})
	return rows is Dictionary and rows.get(cid,{}) is Dictionary and rows.get(cid,{}).get("boss_won",false)==true

# Ticks missions that now meet their bar and closes Niveles in order. Returns the levels
# closed by this call. Nothing here is ever undone.
func evaluate(d:Dictionary,now:int=-1)->Array:
	if memory!=null:now=memory.clock_now(now)
	elif now<0:now=int(Time.get_unix_time_from_system())
	var st=state(d)
	for L in range(1,LEVELS+1):
		for skill in missions(L):
			var row=mission_row(st,L,skill)
			if int(row.done)>0:continue
			if skill=="resp" and int(mission_row(st,L,"oir").done)<=0:continue
			if meets(L,skill,row):row.done=now
	var closed_now=[]
	for L in range(1,LEVELS+1):
		if st.closed.has(str(L)):continue
		if L>1 and not st.closed.has(str(L-1)):break
		var all=true
		for skill in missions(L):
			if int(mission_row(st,L,skill).done)<=0:all=false
		if not all:break
		if L in BOSS_LEVELS and not boss_won(d,boss_chapter(L)):break
		st.closed[str(L)]=now;closed_now.append(L)
	rank(d)
	return closed_now

# Readers ---------------------------------------------------------------------------
static func closed_count(d:Dictionary)->int:
	var st=state(d);var n=0
	for L in range(1,LEVELS+1):
		if st.closed.has(str(L)):n=L
		else:break
	return n
# The Nivel you are on (the first one not closed yet), 1..10.
static func nivel(d:Dictionary)->int:
	return mini(LEVELS,closed_count(d)+1)

static func rank_of_levels(n:int)->int:
	if n<=0:return 0
	if n>=LEVELS:return RANKS.size()-1
	return 1+(n-1)/2
static func ribbon_rank(d:Dictionary)->int:
	var ch=d.get("chase",{})
	var rib=ch.get("ribbons",{}) if ch is Dictionary else {}
	var n=rib.size() if rib is Dictionary else 0
	return mini(RANKS.size()-1,int(n)/2+(1 if int(n)>=11 else 0))
# One rank for the whole game: the best of the ladder and the La Sombra ribbons, and it
# never goes back down.
static func rank(d:Dictionary)->int:
	var st=state(d)
	var r=maxi(int(st.best),maxi(rank_of_levels(closed_count(d)),ribbon_rank(d)))
	st.best=clampi(r,0,RANKS.size()-1)
	return st.best
static func ceremony_due(d:Dictionary)->bool:
	return rank(d)>int(state(d).seen)
static func ack(d:Dictionary):
	state(d).seen=rank(d)
# Ranks reached but not paid yet; marks them paid. The caller pays the fixed reward.
static func unpaid(d:Dictionary)->int:
	var st=state(d);var r=rank(d)
	var n=maxi(0,r-int(st.paid))
	st.paid=r
	return n

func level_info(d:Dictionary,L:int)->Dictionary:
	var st=state(d)
	var out={"level":L,"band":band(L),"steps":STEPS[L-1],"closed":st.closed.has(str(L)),"boss":boss_chapter(L) if L in BOSS_LEVELS else "","boss_won":boss_won(d,boss_chapter(L)) if L in BOSS_LEVELS else true,"missions":[]}
	for skill in missions(L):
		var row=mission_row(st,L,skill);var q=need(L,skill)
		out.missions.append({"skill":skill,"es":SKILLS[skill][0],"en":SKILLS[skill][1],"done":int(row.done)>0,"w":float(row.w),"n":q.n,"items":row.it.size(),"k":q.k,
			"days":row.dy.size(),"D":q.D,"gap_h":float(int(row.t1)-int(row.t0))/3600.0,"gap_need":q.gap/3600,"cc":cc(row.win),"bar":q.bar})
	return out
