extends RefCounted
# El Director: barrio neighbours who teach missed lines and offer delayed return visits.
# Every 2 s it picks candidate lines: chapter lines (training and boss decks) from open
# chapters that the player has missed at least once, or whose wound is due, and that
# were not taught today. Score: U=exp(-((R-tg)/.15)^2/2)*(1+.6*weak), cold lines first.
# Each line goes to a messenger: the chapter's teacher when that person walks the map,
# a phone call card when the teacher is señorita Rina or Tía Tachi (they live in Florida
# and are never on the map), else the nearest eligible neighbour within 14 tiles of the
# chapter door, else the nearest one to the player. Baye never appears anywhere.
# Talking to a marked NPC runs a short scripted lesson and ONE quick pick (A/B/X),
# graded once through profile.remember(...,"director",...). One line per NPC per day.
# The lesson teaches the pattern before the check: the chapter's drawn grammar card (when it
# has one), then a DIFFERENT authored line from the same chapter with its answer. The quick
# check is the original missed line, so its answer is never shown before you pick.
signal finished(result)

const GrammarCard:=preload("res://src/grammar_card.gd")

const TICK:=2.0
const MAX_OFFERS:=3
const RETURN_GAP:=72000     # real seconds, not in-game sleep; memory must also be due
const HOLD:=90            # a messenger keeps its line at least 90 s
const NEAR:=14            # Manhattan tiles from the chapter door
const RELAX_MISS:=90      # two misses in a row: relax 90 s
const RELAX_PEAK:=60      # after the one peak challenge: relax 60 s
const CALLERS:=["rina","tachi"]
# Family and sprites that must never be placed or used as messengers on the map.
const NEVER:=["baye","okafor","rina","tachi","fredo","tari","lee","torres"]
# Not teachers: the cook keeps his kitchen, and the healer keeps her own role.
const NO_MESSENGER:=["cook"]
const ELDERS:=["abuela","rosa","jairo","padre","camilo","bell","marsh","vet","ruiz","vega"]
# Fallback cast map when chapters.json has no new_cast block.
const CAST:={"emily":"boone","abuela":"bell","rosa":"marsh","camilo":"vega","andres":"rivera","lucia":"tate","jairo":"vet","padre":"ruiz","valentina":"kennel"}
const KC:={
	"usted":"(?i)\\busted\\b|\\bseñor(a|ita)?\\b|\\bdon\\b|\\bdoña\\b",
	"tu":"(?i)\\b(tú|estás|eres|tienes|quieres|puedes)\\b",
	"ser":"(?i)\\b(soy|eres|es|somos|son|era|fue)\\b",
	"estar":"(?i)\\b(estoy|estás|está|estamos|están|estaba)\\b",
	"tener":"(?i)\\b(tengo|tienes|tiene|tenemos|tienen|tenía|tuve)\\b",
	"gustar":"(?i)\\b(gusta|gustan|encanta|encantan|duele|cae)\\b",
	"numeros":"(?i)\\d|\\bmil\\b|\\bpesos\\b",
	"pasado":"(?i)\\b(fui|hice|vi|tuve|fue|ayer|estaba|había|era)\\b",
	"preguntas":"¿"}
const SLOTS:=["hz_a","hz_b","hz_x"]
const KEYS:=["A","B","X"]
# Same palette as interface.gd (the night-slate blend is a later milestone).
const DARK:=Color("#0f172af8")
const DEEP:=Color("#090d1ef3")
const PANEL:=Color("#151d36ed")
const LIGHT:=Color("#f4f1ea")
const GOLD:=Color("#f2cf87")
const MUTE:=Color("#b7c8be")
const GREEN:=Color("#98d4a8")
const RED:=Color("#fb7185")

var game
var now_override:=-1        # tests: fake unix clock (else profile.memory's clock)
var loaded:=false
var chapters:Array=[]
var chapter_of:={}          # cid -> chapter
var items:={}               # item id -> {"item":it,"cid":cid}
var order:Array=[]          # item ids in route order (stable tie-break)
var cast_of:={}             # teacher id -> map npc id
var names:={}               # person id -> display name
var portraits:={}           # person id -> "sheet:key"
var regex:={}
var offers:={}              # npc_id ("call:rina" for a phone card) -> {"item","cid","since"}
var acc:=0.0
var recent:Array=[]         # last 10 graded outcomes seen by observe()
var miss_run:=0
var ok_run:=0
var pace:="build"           # build | relax | peak
var pace_until:=0
var local_state:={}         # used only when profile.d has no "director" field
# Lesson screen
var active:=false
var lesson:={}
var step:=0
var phase:="idle"           # steps | check | done
var picked:=-1
var graded:=false
var right:=false
var english:=false
var english_seen:=false       # sticky on a return visit, even if the player hides the gloss
var memory_out:={}

func _init(g=null):
	game=g
	for k in KC:
		var r=RegEx.new()
		if r.compile(KC[k])==OK:regex[k]=r

# Access (works with the real game or a small test double) ----------------------
func prof():
	return game.get("profile") if game!=null else null
func mem():
	var p=prof()
	return p.memory if p!=null else null
func dd()->Dictionary:
	var p=prof()
	return p.d if p!=null else {}
func now()->int:
	if now_override>=0:return now_override
	var m=mem()
	return m.clock_now() if m!=null else int(Time.get_unix_time_from_system())
func today(t:int=-1)->int:
	var m=mem()
	if t<0:t=now()
	return m.local_day(t) if m!=null else int(t/86400)
func living():
	return game.get("living") if game!=null else null

func load_data():
	if loaded:return
	loaded=true
	var raw={}
	var lv=living()
	if lv!=null and lv.get("chapters") is Array and not lv.chapters.is_empty():raw={"chapters":lv.chapters}
	var content=game.get("content") if game!=null else null
	var file={}
	if content!=null:file=content.read_json("chapters",{})
	if raw.is_empty():raw=file
	chapters=raw.get("chapters",[]) if raw is Dictionary else []
	for id in CAST:cast_of[id]=CAST[id]
	var extra=file.get("new_cast",[]) if file is Dictionary else []
	for nc in extra:
		if not nc is Dictionary:continue
		var id=str(nc.get("id",""))
		if id.is_empty():continue
		if nc.has("cast"):cast_of[id]=str(nc.cast)
		names[id]=str(nc.get("name",id))
	if content!=null:
		for p in content.read_json("family",{}).get("people",[]):
			if p is Dictionary and p.has("id"):
				names[str(p.id)]=str(p.get("name",p.id));portraits[str(p.id)]=str(p.get("portrait",""))
		var cast=content.get("cast")
		if cast is Dictionary:
			for id in cast_of:
				var info=cast.get(cast_of[id],{})
				if info is Dictionary and not portraits.has(id):portraits[id]=str(info.get("portrait",""))
	for c in chapters:
		if not c is Dictionary or not c.has("id"):continue
		chapter_of[str(c.id)]=c
		var deck=[]
		deck.append_array(c.get("train",[]))
		deck.append_array(c.get("boss",{}).get("items",[]))
		for it in deck:
			if valid(it) and not items.has(str(it.id)):
				items[str(it.id)]={"item":it,"cid":str(c.id)}
				order.append(str(it.id))
		# Optional authored changed situations, outside training and boss decks.
		for it in c.get("revisit",[]):
			if valid(it) and not items.has(str(it.id)):
				items[str(it.id)]={"item":it,"cid":str(c.id),"revisit":true}
				order.append(str(it.id))

# A teachable line: one right answer and at least two wrong ones (a 3-pick check).
func valid(it)->bool:
	if not it is Dictionary or str(it.get("id","")).is_empty() or not it.get("choices") is Array:return false
	var ok=0;var bad=0
	for ch in it.choices:
		if not ch is Dictionary:return false
		if ch.get("ok",false)==true:ok+=1
		else:bad+=1
	return ok==1 and bad>=2

func card_key(it:Dictionary)->String:
	var key=str(it.get("concept",it.get("id","")))
	var m=mem()
	return m.card_id(key) if m!=null else key

# Saved state: {"day","taught":{item or concept:true},"used":{npc:true}}. The wiring adds
# "director":{} to profile.fresh() so it survives a reload; until then it lives here.
func st()->Dictionary:
	var d=dd()
	var s=d.get("director") if d.has("director") else local_state
	if not s is Dictionary:s={}
	var day=today()
	if int(s.get("day",-999999))!=day or not s.get("taught") is Dictionary or not s.get("used") is Dictionary:
		s.clear();s["day"]=day;s["taught"]={};s["used"]={}
	if d.has("director"):d.director=s
	else:local_state=s
	return s

# Chapters -----------------------------------------------------------------------
func chapter_number(cid:String)->int:
	for i in range(chapters.size()):
		if str(chapters[i].get("id",""))==cid:return i+1
	return 0
func chapter_open(cid:String)->bool:
	var lv=living()
	if lv!=null and lv.has_method("chapter_open"):return lv.chapter_open(cid)
	var n=chapter_number(cid)
	if n<=0:return false
	if n==1:return true
	var row=dd().get("chapters",{}).get(str(chapters[n-2].id),{})
	return row is Dictionary and row.get("boss_won",false)==true
func door(cid:String)->Vector2:
	var lv=living()
	if lv!=null and lv.has_method("chapter_door"):return lv.chapter_door(cid)
	var b=str(chapter_of.get(cid,{}).get("building",""))
	var builds=game.get("builds") if game!=null else null
	if builds is Array:
		for x in builds:
			if x is Dictionary and str(x.get("id",""))==b:return Vector2(float(x.get("dx",0)),float(x.get("dy",0)))
	return Vector2(-999,-999)

# Pacing and target retrievability --------------------------------------------------
# Feed every graded chapter answer here (training.gd after profile.remember).
func observe(ok:bool,t:int=-1):
	if t<0:t=now()
	recent.append(1 if ok else 0)
	while recent.size()>10:recent.pop_front()
	if ok:
		ok_run+=1;miss_run=0
		if ok_run>=3 and pace!="peak":pace="peak";ok_run=0
	else:
		miss_run+=1;ok_run=0
		if miss_run>=2:
			pace="relax";pace_until=t+RELAX_MISS;miss_run=0
func accuracy()->float:
	if recent.is_empty():return .75
	var s=0.0
	for v in recent:s+=float(v)
	return s/recent.size()
func pace_now(t:int)->String:
	if pace=="relax" and t>=pace_until:pace="build"
	return pace
func target(t:int=-1)->float:
	if t<0:t=now()
	match pace_now(t):
		"peak":return .45
		"relax":return .85
	var a=accuracy()
	var tg=.7
	if recent.size()>=3:tg=.55 if a>=.9 else (.85 if a<.7 else .7)
	return clampf(tg,.75,.9)
static func utility(r:float,tg:float,weak:float)->float:
	return exp(-pow((r-tg)/.15,2)/2.0)*(1.0+.6*weak)

func tags(cid:String,it:Dictionary)->Array:
	var out=["ch:"+cid,"mode:"+str(it.get("mode","respond"))]
	var good=""
	for ch in it.choices:
		if ch.get("ok",false)==true:good=str(ch.get("es",""))
	var text=str(it.get("es",""))+" "+good
	for k in regex:
		if regex[k].search(text)!=null:out.append(k)
	return out

# Weakness per tag over every chapter card: (fails+1)/(tries+2).
func tag_table()->Dictionary:
	var m=mem();var d=dd()
	var seen={};var table={}
	if m==null:return table
	for id in order:
		var e=items[id]
		var key=card_key(e.item)
		if seen.has(key):continue
		seen[key]=true
		var r=m.row(d,key)
		var tries=int(r.get("attempts",0))
		if tries<=0:continue
		var fails=int(r.get("lapses",0))
		for tg in tags(e.cid,e.item):
			var row=table.get(tg,[0,0])
			table[tg]=[row[0]+fails,row[1]+tries]
	return table

# A delayed return is for a skill practiced with help but not yet shown through a
# from-memory choice. Do not interrupt the chapter, turn it into a wound, or let
# advancing the game day create another attempt.
func return_due(cid:String,r:Dictionary,t:int)->bool:
	var m=mem()
	var answered=int(r.get("answered",0))
	return dd().get("chapters",{}).get(cid,{}).get("boss_won",false)==true and int(r.get("assisted",0))>0 and int(r.get("cold",0))==0 and r.get("wound",{}).is_empty() and answered>0 and t-answered>=RETURN_GAP and m.local_day(answered)!=m.local_day(t) and m.due_row(r,t)

# Candidates, best first. Deterministic: same save and clock give the same list.
func pick(t:int=-1)->Array:
	load_data()
	if t<0:t=now()
	var m=mem();var d=dd()
	if m==null or d.is_empty():return []
	var s=st()
	var day=today(t)
	var tg=target(t)
	var table=tag_table()
	var journal={}
	for e in m.journal(d):
		if e is Dictionary and not journal.has(str(e.get("id",""))):journal[str(e.id)]=e
	var best_for={}   # concept -> candidate (one line per concept)
	for id in order:
		var e=items[id];var it=e.item;var cid=str(e.cid)
		if s.taught.has(id) or not chapter_open(cid):continue
		var key=card_key(it)
		if s.taught.has("c:"+key):continue
		var r=m.row(d,key)
		var wound=m.wound_due(r,t)
		var revisit=e.get("revisit",false)==true
		var j=journal.get(key,{})
		# A missed return line is eligible for ordinary remediation, with its own
		# correction. Unseen return lines never leak into the old teaching pool.
		var missed_here=not j.is_empty() and str(j.get("line",""))==str(it.get("es",""))
		var practice=revisit and return_due(cid,r,t)
		if revisit and not practice and not missed_here:continue
		if not practice and int(r.get("lapses",0))<1 and not wound:continue
		var R=m.r_of(r,t)
		var answered=int(r.get("answered",0))
		var cold=answered<=0 or m.local_day(answered)!=day
		var weak=0.0
		for tgname in tags(cid,it):
			var row=table.get(tgname,[0,0])
			weak=maxf(weak,(float(row[0])+1.0)/(float(row[1])+2.0))
		var cand={"item":id,"cid":cid,"concept":key,"r":R,"u":utility(R,tg,weak),"cold":cold,"wound":wound,"weak":weak,"rank":order.find(id)}
		# Mirror lines share a card: keep the line the player actually missed, else the first.
		cand["missed_here"]=missed_here
		cand["practice"]=practice
		if best_for.has(key):
			var prev=best_for[key]
			# A due return gets its changed scene; a real mistake still takes priority.
			if prev.missed_here or (not cand.missed_here and (prev.practice or not practice)):continue
		best_for[key]=cand
	var out=best_for.values()
	# Peak (three rights in a row): the one challenge is the hardest due line, so it sorts
	# by due first, then lowest R. Otherwise cold first, then U.
	if pace_now(t)=="peak":
		for c in out:c["due"]=c.wound or float(c.r)<m.DUE_R
		out.sort_custom(func(a,b):
			if a.practice!=b.practice:return not a.practice
			if a.due!=b.due:return a.due
			if absf(a.r-b.r)>.000001:return a.r<b.r
			return a.rank<b.rank)
		return out
	out.sort_custom(func(a,b):
		if a.practice!=b.practice:return not a.practice
		if a.cold!=b.cold:return a.cold
		if absf(a.u-b.u)>.000001:return a.u>b.u
		if a.wound!=b.wound:return a.wound
		return a.rank<b.rank)
	return out

# Messengers ------------------------------------------------------------------------
func npc_list()->Array:
	var list=game.get("npcs") if game!=null else null
	return list if list is Array else []
func eligible(n)->bool:
	if not n is Dictionary:return false
	var id=str(n.get("id",""))
	if id.is_empty() or id in NEVER or id in NO_MESSENGER:return false
	var lv=living()
	if lv!=null and lv.has_method("locked") and lv.locked(Vector2i(int(n.get("x",0)),int(n.get("y",0)))):return false
	return true
func npc_by_id(id:String)->Dictionary:
	for n in npc_list():
		if n is Dictionary and str(n.get("id",""))==id:return n
	return {}
func manhattan(a:Vector2,b:Vector2)->int:
	return int(absf(roundf(a.x)-roundf(b.x))+absf(roundf(a.y)-roundf(b.y)))
func player_tile()->Vector2:
	var p=game.get("pos") if game!=null else null
	return p if p is Vector2 else Vector2.ZERO
func busy(id:String,s:Dictionary)->bool:
	return s.used.has(id) or offers.has(id)

# Who carries a candidate line, or "" when nobody free can.
func messenger(cand:Dictionary)->String:
	var s=st()
	var c=chapter_of.get(cand.cid,{})
	var teacher=str(c.get("teacher",""))
	# Return visits are conversations with the actual speaker. If that neighbour
	# is busy, wait rather than presenting a stranger as Doña Rosa or Andrés.
	if cand.get("practice",false):
		teacher=str(items[cand.item].item.get("who",""))
		var who=str(cast_of.get(teacher,""))
		var person=npc_by_id(who)
		if not person.is_empty() and eligible(person) and not busy(who,s):return who
		return ""
	if teacher in CALLERS:
		var call="call:"+teacher
		if not busy(call,s):return call
	elif cast_of.has(teacher):
		var n=npc_by_id(str(cast_of[teacher]))
		if not n.is_empty() and eligible(n) and not busy(str(n.id),s):return str(n.id)
	var at=door(cand.cid)
	var best="";var bd=1<<30
	if at.x>-900:
		for n in npc_list():
			if not eligible(n) or busy(str(n.id),s):continue
			var dist=manhattan(Vector2(float(n.x),float(n.y)),at)
			if dist<=NEAR and (dist<bd or (dist==bd and str(n.id)<best)):best=str(n.id);bd=dist
	if not best.is_empty():return best
	var me=player_tile()
	for n in npc_list():
		if not eligible(n) or busy(str(n.id),s):continue
		var dist=manhattan(Vector2(float(n.x),float(n.y)),me)
		if dist<bd or (dist==bd and str(n.id)<best):best=str(n.id);bd=dist
	return best

# Refresh the offers (call every 2 s through tick()).
func update(t:int=-1):
	load_data()
	if t<0:t=now()
	var s=st()
	var cands=pick(t)
	var live={}
	for c in cands:live[c.item]=c
	for id in offers.keys():
		var o=offers[id]
		# A line that was taught or is no longer a candidate goes; a held messenger stays 90 s.
		if not live.has(o.item) or s.used.has(id) or o.get("practice",false)!=live[o.item].practice:offers.erase(id);continue
		if t-int(o.since)>=HOLD and not str(id).begins_with("call:"):
			var c=live[o.item]
			offers.erase(id)
			var again=messenger(c)
			if again.is_empty():again=id
			offers[again]={"item":o.item,"cid":o.cid,"since":t if again!=id else int(o.since),"practice":c.practice}
	var offered={}
	for id in offers:offered[offers[id].item]=true
	for c in cands:
		if offers.size()>=MAX_OFFERS:break
		if offered.has(c.item):continue
		var who=messenger(c)
		if who.is_empty():continue
		offers[who]={"item":c.item,"cid":c.cid,"since":t,"practice":c.practice}
		offered[c.item]=true
		# The one peak challenge is out: relax for 60 s.
		if pace_now(t)=="peak":pace="relax";pace_until=t+RELAX_PEAK

var clock:=0.0
func tick(dt:float):
	clock+=dt
	if clock<TICK:return
	clock=0.0
	update()

# Map data: green "i" above these NPCs (world tiles).
func markers()->Array:
	var out=[]
	for id in offers:
		if str(id).begins_with("call:"):continue
		var n=npc_by_id(str(id))
		if n.is_empty():continue
		out.append({"npc_id":str(id),"tile":Vector2i(int(n.x),int(n.y)),"practice":offers[id].get("practice",false)})
	out.sort_custom(func(a,b):return a.npc_id<b.npc_id)
	return out
# Phone cards: señorita Rina or Tía Tachi wants to go over a line with you.
func calls()->Array:
	var out=[]
	for id in offers:
		if not str(id).begins_with("call:"):continue
		var who=str(id).substr(5)
		out.append({"npc_id":str(id),"who":who,"name":str(names.get(who,who.capitalize())),"item":str(offers[id].item)})
	return out
func has_lesson(npc_id:String)->bool:
	return offers.has(npc_id)

# Lesson -----------------------------------------------------------------------------
func person_name(id:String)->String:
	if names.has(id):return str(names[id])
	for t in cast_of:
		if str(cast_of[t])==id and names.has(t):return str(names[t])
	var n=npc_by_id(id)
	return str(n.get("n",id.capitalize())) if not n.is_empty() else id.capitalize()
func teacher_of(npc_id:String)->String:
	if npc_id.begins_with("call:"):return npc_id.substr(5)
	for t in cast_of:
		if str(cast_of[t])==npc_id:return t
	return npc_id
func intro_for(npc_id:String)->Array:
	if npc_id.begins_with("call:"):
		return ["Aló, mijo. Me contaron que esto se te enredó. Vamos a verlo juntos.","Hello, dear. I heard this one tripped you up. Let's go over it together."]
	var t=teacher_of(npc_id)
	if t=="emily":return ["Oye, ven, que repasamos esto juntos. Te lo explico.","Hey, come, let's review this together. I'll explain it."]
	if t in ELDERS or npc_id in ELDERS:return ["Mijo, ven, que repasamos esto. Te lo explico.","Dear, come, let's review this. I'll explain it."]
	return ["Vamos a repasar esto. Te lo explico rapidito.","Let's review this. I'll explain it quickly."]

func correct_index(it:Dictionary)->int:
	for i in range(it.choices.size()):
		if it.choices[i].get("ok",false)==true:return i
	return 0

# Three picks: the right line, the wrong line the player chose last time (when known),
# then the next wrong line. Order is shuffled by item and local day.
func check_choices(it:Dictionary,picked_es:String,day:int)->Array:
	var good=correct_index(it)
	var wrong=[]
	for i in range(it.choices.size()):
		if i!=good and str(it.choices[i].get("es",""))==picked_es:wrong.append(i)
	for i in range(it.choices.size()):
		if i!=good and not i in wrong:wrong.append(i)
	var idx=[good]+wrong.slice(0,2)
	var rng=RandomNumberGenerator.new()
	rng.seed=hash("%s|director|%d"%[str(it.id),day])
	for i in range(idx.size()-1,0,-1):
		var j=rng.randi_range(0,i)
		var tmp=idx[i];idx[i]=idx[j];idx[j]=tmp
	return idx.map(func(i):return it.choices[i])

# A different authored line from the same chapter that carries the same pattern: a line on
# the same memory card first, then the one sharing the most pattern tags, in route order.
# Never the missed line itself, and never a line with the same right answer.
func fresh_example(it:Dictionary,cid:String)->Dictionary:
	load_data()
	var key=card_key(it)
	var own_answer=str(it.choices[correct_index(it)].get("es",""))
	var mine=tags(cid,it).filter(func(x):return not (str(x).begins_with("ch:") or str(x).begins_with("mode:")))
	var best={};var score=-1
	for id in order:
		var e=items[id]
		if e.get("revisit",false) or str(e.cid)!=cid or str(id)==str(it.get("id","")):continue
		var other=e.item
		if str(other.get("es",""))==str(it.get("es","")):continue
		if str(other.choices[correct_index(other)].get("es",""))==own_answer:continue
		var s=100 if card_key(other)==key else 0
		if str(other.get("mode",""))==str(it.get("mode","")):s+=1
		for tg in tags(cid,other):
			if tg in mine:s+=2
		if s>score:best=other;score=s
	return best

func example_step(it:Dictionary,cid:String)->Dictionary:
	var c=chapter_of.get(cid,{})
	var ex=fresh_example(it,cid)
	if not ex.is_empty():
		var good=ex.choices[correct_index(ex)]
		return {"kind":"example","item":str(ex.id),"who":str(ex.get("who","")),"who_name":person_name(str(ex.get("who",""))),"es":str(ex.get("es","")),"en":str(ex.get("en","")),
			"ask":str(ex.get("ask","")),"ask_en":str(ex.get("ask_en","")),"answer":str(good.get("es","")),"answer_en":str(good.get("en","")),"why":str(good.get("why","")),"from":str(c.get("name",""))}
	# No second line in the deck: one of the brief's own worked examples.
	for b in c.get("brief",[]):
		if b is Dictionary and str(b.get("kind",""))=="example" and str(b.get("es",""))!=str(it.get("es","")):
			return {"kind":"example","item":"","who":"","who_name":"","es":str(b.get("es","")),"en":str(b.get("en","")),"ask":"","ask_en":"","answer":"","answer_en":"","why":str(b.get("why","")),"from":str(c.get("name",""))}
	return {"kind":"example","item":"","who":"","who_name":"","es":"","en":"","ask":"","ask_en":"","answer":"","answer_en":"","why":"","from":str(c.get("name",""))}

func script_for(npc_id:String,o:Dictionary)->Dictionary:
	var e=items.get(str(o.item),{})
	if e.is_empty():return {}
	var it=e.item;var c=chapter_of.get(e.cid,{})
	var key=card_key(it)
	if o.get("practice",false):
		return {"npc_id":npc_id,"teacher":str(it.who),"name":person_name(str(it.who)),"call":false,"practice":true,
			"item":str(it.id),"chapter":str(e.cid),"concept":key,"context_es":str(it.get("context_es","")),"context_en":str(it.get("context_en","")),
			"check":{"who":str(it.who),"es":str(it.es),"en":str(it.en),"ask":str(it.ask),"ask_en":str(it.ask_en),"choices":check_choices(it,"",today())}}
	var j={}
	var m=mem()
	if m!=null:
		for x in m.journal(dd()):
			if x is Dictionary and str(x.get("id",""))==key:j=x;break
	var intro=intro_for(npc_id)
	var steps=[{"kind":"intro","es":intro[0],"en":intro[1]}]
	if not GrammarCard.for_chapter(c).is_empty():steps.append({"kind":"card","cid":str(e.cid)})
	steps.append(example_step(it,str(e.cid)))
	# What you picked last time and why it missed; the right answer waits for the check.
	var picked_es=str(j.get("picked",""))
	if not picked_es.is_empty():
		steps.append({"kind":"why","picked":picked_es,"picked_en":str(j.get("picked_en","")),"picked_why":str(j.get("why",""))})
	var hook=str(it.get("hook",""))
	if hook.is_empty():
		for b in c.get("brief",[]):
			if b is Dictionary and str(b.get("kind",""))=="trap":hook=str(b.get("hook",""))
	if not hook.is_empty():steps.append({"kind":"hook","en":hook})
	var teacher=teacher_of(npc_id)
	return {"npc_id":npc_id,"teacher":teacher,"name":person_name(teacher),"call":npc_id.begins_with("call:"),
		"item":str(it.id),"chapter":str(e.cid),"concept":key,"steps":steps,
		"check":{"who":str(it.get("who","")),"es":str(it.get("es","")),"en":str(it.get("en","")),"ask":str(it.get("ask","")),"ask_en":str(it.get("ask_en","")),"choices":check_choices(it,picked_es,today())}}

# Open the lesson a marked NPC (or a phone card) carries. Opening uses up that NPC and
# that line for today. Returns {} when this NPC has nothing to teach.
func open_lesson(npc_id:String)->Dictionary:
	load_data()
	if not offers.has(npc_id):return {}
	var o=offers[npc_id]
	if o.get("practice",false) and not pick().any(func(c):return c.item==o.item and c.practice):
		offers.erase(npc_id);return {}
	var out=script_for(npc_id,o)
	offers.erase(npc_id)
	if out.is_empty():return {}
	var s=st()
	s.used[npc_id]=true;s.taught[out.item]=true;s.taught["c:"+out.concept]=true
	lesson=out;step=0;phase="steps";picked=-1;graded=false;right=false;memory_out={}
	var p=prof()
	english=p!=null and p.d.get("english",false)==true
	english_seen=english
	if out.get("practice",false):
		phase="rehearse"
		# Persist the one-visit-per-neighbour limit before any model can be revealed.
		# A hard quit after opening help cannot turn the same prompt into cold credit.
		if game!=null and game.has_method("checkpoint"):game.checkpoint()
	active=true
	say_step()
	return out

func say(line:String):
	if line.is_empty() or game==null:return
	if game.has_method("speak"):game.speak(line)
func say_step():
	if phase=="steps":
		var s=lesson.steps[step]
		if str(s.kind)=="example":say(str(s.es))
	elif phase in ["check","rehearse"]:say(str(lesson.check.es))
	elif phase=="done" and lesson.get("practice",false):
		for ch in lesson.check.choices:
			if ch.get("ok",false):say(str(ch.es));break

func answer(slot:int):
	if phase!="check" or graded or slot<0 or slot>=lesson.check.choices.size():return
	picked=slot
	var ch=lesson.check.choices[slot]
	right=ch.get("ok",false)==true
	graded=true
	var p=prof()
	if p!=null:
		var detail={}
		if not right:
			var good={}
			for c in lesson.check.choices:
				if c.get("ok",false)==true:good=c
			detail={"line":str(lesson.check.es),"line_en":str(lesson.check.en),"picked":str(ch.get("es","")),"picked_en":str(ch.get("en","")),
				"intended":str(good.get("es","")),"intended_en":str(good.get("en","")),"why":str(ch.get("why","")),"hook":"","who":str(lesson.check.who)}
		# Ordinary lessons are supported. A return visit starts with no model or
		# answer cards; only the later selection is graded, with sticky translation help.
		var assisted=not lesson.get("practice",false) or english_seen
		memory_out=p.remember(str(lesson.concept),right,assisted,"director",p.memory.begin(p.d),lesson.check.choices.size(),detail)
		if lesson.get("practice",false) and game!=null and game.has_method("checkpoint"):game.checkpoint()
	phase="done"
	if game!=null and game.has_method("sound"):game.sound("ok" if right else "no")
	if not right:
		for c in lesson.check.choices:
			if c.get("ok",false)==true:say(str(c.get("es","")))

func close():
	if not active:return
	active=false
	finished.emit({"npc_id":str(lesson.get("npc_id","")),"item":str(lesson.get("item","")),"graded":graded,"right":right})

func action(a:String):
	if not active:return
	match phase:
		"rehearse":
			match a:
				"hz_a":phase="check"
				"hz_lb":say_step()
				"hz_y","hz_prev":english=not english;english_seen=english_seen or english
				"hz_b","hz_menu":close()
		"steps":
			match a:
				"hz_a","hz_right","hz_down":
					if step<lesson.steps.size()-1:step+=1;say_step()
					else:phase="check";say_step()
				"hz_b","hz_left","hz_up":
					if step>0:step-=1;say_step()
				"hz_lb":say_step()
				"hz_y","hz_prev":english=not english
				"hz_menu":close()
		"check":
			var slot=SLOTS.find(a)
			if slot>=0:answer(slot)
			elif a=="hz_lb":say_step()
			elif a in ["hz_y","hz_prev"]:english=not english;english_seen=english_seen or english
			elif a=="hz_menu":close()
		"done":
			if a in ["hz_a","hz_b","hz_menu"]:close()
			elif a=="hz_lb":say_step()

# Drawing (interface.gd helpers) -------------------------------------------------------
func face(ui,who:String,r:Rect2):
	var ref=str(portraits.get(who,""))
	if ref.is_empty():
		var info=game.content.cast.get(str(cast_of.get(who,who)),{}) if game!=null and game.get("content")!=null else {}
		if info is Dictionary:ref=str(info.get("portrait",""))
	if not ref.is_empty() and game!=null and game.get("content")!=null:
		var bits=ref.split(":")
		var tex=game.content.sprite(bits[0],bits[1]) if bits.size()==2 else null
		if tex!=null:
			ui.image(tex,r);return
	var inset=r.size*0.1
	var badge=r.grow(-inset)
	ui.box(badge,Color("#151d36ed"),GOLD,12)
	var c=badge.get_center();var rad=minf(badge.size.x,badge.size.y)*.2
	ui.draw_colored_polygon(PackedVector2Array([c+Vector2(0,-rad),c+Vector2(rad*.28,-rad*.28),c+Vector2(rad,0),c+Vector2(rad*.28,rad*.28),c+Vector2(0,rad),c+Vector2(-rad*.28,rad*.28),c+Vector2(-rad,0),c+Vector2(-rad*.28,-rad*.28)]),GOLD)
	ui.draw_circle(c,rad*.26,Color("#0f172a"))

func draw(ui):
	if not active or lesson.is_empty():return
	ui.draw_rect(Rect2(0,0,1280,800),Color("#090d1ed8"))
	var r=Rect2(130,60,1020,640)
	if lesson.get("practice",false):
		draw_return(ui,r);return
	var sub="Videollamada desde Florida" if lesson.call else "Te enseña una frase"
	ui.panel(r,str(lesson.name),sub+("  ·  "+("Video call" if lesson.call else "A quick lesson") if english else ""))
	face(ui,str(lesson.teacher),Rect2(170,170,190,190))
	ui.centered(str(lesson.name),Rect2(160,366,210,30),20,GOLD)
	if lesson.call:ui.centered("Videollamada",Rect2(160,396,210,26),16,MUTE)
	var x=400.0;var y=170.0;var w=700.0
	if phase=="steps":
		for i in range(lesson.steps.size()):
			ui.draw_circle(Vector2(r.end.x-40-(lesson.steps.size()-i)*22,r.position.y+34),7,GOLD if i==step else (Color("#8290a6") if i<step else Color("#334155")))
		var s=lesson.steps[step]
		match str(s.kind):
			"intro":
				var h=ui.paragraph(str(s.es),Vector2(x,y),w,32,LIGHT,4)
				if english:ui.paragraph(str(s.en),Vector2(x,y+h+18),w,21,MUTE,3)
			"card":
				# The chapter's drawn grammar card: the pattern before any line.
				var ch=chapter_of.get(str(s.cid),{})
				GrammarCard.draw(ui,GrammarCard.for_chapter(ch),Rect2(x-16,y-12,w+32,GrammarCard.SIZE.y))
			"example":
				var head="Otro ejemplo"+(" · "+str(s.who_name) if not str(s.who_name).is_empty() else "")+(" · "+str(s.from) if not str(s.from).is_empty() else "")
				ui.txt(head,Vector2(x,y),20,GOLD)
				var h2=ui.paragraph("«%s»"%str(s.es),Vector2(x,y+38),w,28,LIGHT,3)
				var yy=y+46+h2
				if not str(s.ask).is_empty():ui.txt(str(s.ask),Vector2(x,yy),20,GOLD);yy+=32
				if english:yy+=ui.paragraph(str(s.en)+("  ("+str(s.ask_en)+")" if not str(s.ask_en).is_empty() else ""),Vector2(x,yy),w,17,MUTE,2)+4
				if not str(s.answer).is_empty():
					ui.box(Rect2(x-16,yy+6,w+32,104),Color("#1e293b"),GREEN,10)
					ui.txt("Se dice",Vector2(x,yy+16),16,GREEN)
					var h3=ui.paragraph(str(s.answer),Vector2(x,yy+40),w,26,LIGHT,2)
					ui.paragraph(str(s.answer_en),Vector2(x,yy+44+h3),w,16,MUTE,1)
					yy+=122
				if not str(s.why).is_empty():ui.paragraph(str(s.why),Vector2(x,yy+4),w,17,MUTE,3)
			"why":
				ui.txt("La otra vez",Vector2(x,y),20,GOLD)
				ui.box(Rect2(x-16,y+40,w+32,150),DEEP,RED,12)
				ui.paragraph("Tú escogiste: «%s»"%str(s.picked),Vector2(x,y+56),w,22,LIGHT,2)
				ui.paragraph(str(s.picked_why),Vector2(x,y+116),w,18,MUTE,3)
				ui.txt("Ahora, la frase de la otra vez.",Vector2(x,y+214),19,GOLD)
			"hook":
				ui.heading("Truco para recordarlo",Vector2(x,y),28,GOLD)
				ui.box(Rect2(x-16,y+50,w+32,200),PANEL,GOLD,12)
				ui.paragraph(str(s.en),Vector2(x,y+68),w,22,LIGHT,7)
		var last=step==lesson.steps.size()-1
		ui.footer([["A","A ver si te sale" if last else "Siguiente","hz_a"],["B","Atrás","hz_b"],["LB","Escuchar","hz_lb"],["LT","Inglés","hz_prev"]])
		return
	# Quick check and its result
	var ck=lesson.check
	ui.txt("Una rápida",Vector2(x,y),22,GOLD)
	var hh=ui.paragraph("«%s»"%str(ck.es),Vector2(x,y+38),w,28,LIGHT,3)
	ui.txt(str(ck.ask),Vector2(x,y+52+hh),20,GOLD)
	if english:ui.paragraph(str(ck.en)+"  ("+str(ck.ask_en)+")",Vector2(x,y+84+hh),w,17,MUTE,2)
	for i in range(ck.choices.size()):
		var ch=ck.choices[i]
		var cr=Rect2(170+i*322,470,300,120)
		var fill=PANEL;var edge=GOLD
		if phase=="done":
			if ch.get("ok",false)==true:fill=Color("#1e293b");edge=GREEN
			elif i==picked:fill=Color("#3b1f2a");edge=RED
			else:edge=Color("#566176")
		ui.box(cr,fill,edge,12)
		ui.draw_rect(Rect2(cr.position+Vector2(1,9),Vector2(3,cr.size.y-18)),Color(GOLD,.45) if phase=="check" else GOLD)
		ui.keycap(KEYS[i],"",cr.position+Vector2(14,12),SLOTS[i] if phase=="check" else "",14,0)
		ui.paragraph(str(ch.get("es","")),cr.position+Vector2(16,48),268,19,LIGHT,3)
	if phase=="check":
		ui.footer([["A B X","Responder"],["LB","Escuchar","hz_lb"],["LT","Inglés","hz_prev"],["≡","Salir","hz_menu"]])
	else:
		var why=""
		for ch in ck.choices:
			if ch.get("ok",false)==true:why=str(ch.get("why",""))
		ui.centered("¡Eso es!" if right else "Casi. Ya la vas a ver otra vez.",Rect2(170,606,944,30),22,GREEN if right else RED)
		ui.centered(why,Rect2(170,638,944,26),16,MUTE)
		ui.footer([["A","Gracias","hz_a"],["LB","Escuchar","hz_lb"]])


# Do not advertise listening for a text-only prompt. A matching original clip
# or an actually configured system voice may still be used for a model reply.
func return_audio(line:String)->bool:
	var p=prof()
	var content=game.get("content") if game!=null else null
	if p==null or not p.d.get("voice",true) or content==null:return false
	var clip=content.voices.get(line)
	if clip is Array and not clip.is_empty() and FileAccess.file_exists("res://assets/audio/"+str(clip[0])):return true
	return p.d.get("settings",{}).get("tts",false)==true and not str(game.get("tts_voice") if game.get("tts_voice")!=null else "").is_empty()

# A short in-world return conversation. The setting is visible in both languages,
# but the prompt/answer gloss is controlled separately. The aloud attempt is private.
func draw_return(ui,r:Rect2):
	ui.panel(r,str(lesson.name),"Nos volvemos a encontrar  ·  A return visit")
	face(ui,str(lesson.teacher),Rect2(165,155,185,185))
	ui.centered(str(lesson.name),Rect2(155,344,205,28),19,GOLD)
	var ck=lesson.check
	ui.paragraph(str(lesson.context_es),Vector2(390,156),715,21,GOLD,2)
	ui.paragraph(str(lesson.context_en),Vector2(390,190),715,17,MUTE,2)
	var h=ui.paragraph("«%s»"%str(ck.es),Vector2(390,245),715,33,LIGHT,2)
	if english or phase=="done":ui.paragraph(str(ck.en),Vector2(390,255+h),715,20,MUTE,2)
	if phase=="rehearse":
		ui.box(Rect2(390,405,710,176),PANEL,GOLD,14)
		ui.txt("Tu turno  ·  Your turn",Vector2(415,425),29,GOLD)
		ui.paragraph("Try your own reply aloud or silently. Any fitting reply is fine. Nothing you say is scored.",Vector2(415,472),660,21,LIGHT,3)
		ui.paragraph("A shows choices. LT shows the meaning. Leave whenever you like.",Vector2(415,541),660,17,MUTE,2)
		var keys=[["A","See choices","hz_a"],["LT","Inglés","hz_prev"],["B","Volver","hz_b"]]
		if return_audio(str(ck.es)):keys.insert(2,["LB","Escuchar","hz_lb"])
		ui.footer(keys)
		return
	for i in range(ck.choices.size()):
		var ch=ck.choices[i]
		var cr=Rect2(158+i*326,405,312,154)
		var edge=GOLD;var fill=PANEL
		if phase=="done":
			edge=GREEN if ch.get("ok",false) else (RED if i==picked else MUTE)
			fill=Color("#243d31") if ch.get("ok",false) else (Color("#3b1f2a") if i==picked else PANEL)
		ui.box(cr,fill,edge,12)
		ui.keycap(KEYS[i],"",cr.position+Vector2(14,10),SLOTS[i] if phase=="check" else "",14,0)
		var ht=ui.paragraph(str(ch.es),cr.position+Vector2(15,40),282,21,LIGHT,2)
		if english or phase=="done":ui.paragraph(str(ch.en),cr.position+Vector2(15,47+ht),282,16,MUTE,3)
	if phase=="check":
		ui.centered("Choose the reply that fits. LT reveals meanings, with no penalty.",Rect2(160,575,960,32),18,MUTE)
		var keys=[["A B X","Responder"],["LT","Inglés","hz_prev"],["≡","Salir","hz_menu"]]
		if return_audio(str(ck.es)):keys.insert(2,["LB","Escuchar","hz_lb"])
		ui.footer(keys)
	else:
		var ch=ck.choices[picked]
		var label="¡Eso es!  ·  Correct choice" if right else "Casi.  ·  Let's see why"
		ui.centered(label,Rect2(160,571,960,30),24,GREEN if right else GOLD)
		ui.paragraph(str(ch.why),Vector2(185,611),910,18,LIGHT,2)
		var note="With translation help. Try again another day." if english_seen else "Choice recorded without translation. Speech was not assessed."
		if not right:note="The green card is one fitting reply. You'll see the idea again."
		ui.centered(note,Rect2(160,663,960,24),15,MUTE)
		var keys=[["A","Gracias","hz_a"]]
		for reply in ck.choices:
			if reply.get("ok",false) and return_audio(str(reply.es)):keys.append(["LB","Escuchar","hz_lb"]);break
		ui.footer(keys)
