extends RefCounted
# Órdenes de hoy: the one hub board. A single headline (Listo para la familia: X%), the
# lock-in card, up to five next moves that always point at a real building, today's three
# skippable tasks with fixed pay and no streak, the Clinic and the rank ceremony.
# The La Sombra board (chase.gd) is the chase section of this board: Y opens it, and its
# B comes back here. Nothing on this board ever takes pesos, marks or progress away.
signal go(target)    # {kind:"chapter"|"clinic"|"chase", id, building, deck?}
signal closed

const Escalera=preload("res://src/escalera.gd")
const CLINIC_BUILDING="clinic"     # Dra. Valencia's room, its current entrance
const CHASE_BUILDING="spire"       # La Torre: La Sombra's night chase
const TIER_A=["c01","c02","c03","c04"]
const TIER_C=["c11","c12","c13","c14"]
const W_A=.6
const W_B=1.0
const W_C=1.2
const TARGET=90
const MOVES_MAX=5
const TREAT_MAX=15
const NOTE_ROWS=4
const COIN_AT=.90
const COIN_PAY=20
const RANK_PAY=50
const CEREMONY=4.5
const LOCK_GAP=72000      # memory.gd: 20 hours between the two lock-in days
const JOURNAL_MAX=25     # memory.gd: notebook size
# Three tasks a day, the same three, each skippable, with fixed pay and no streak.
const TASKS=[
	{"id":"oir","field":"heard","need":30,"pay":15,"es":"Escucha 30 líneas","en":"Listen to 30 lines"},
	{"id":"win","field":"wins","need":2,"pay":20,"es":"Gana 2 peleas","en":"Win 2 fights"},
	{"id":"porch","field":"review","need":5,"pay":15,"es":"Repasa 5 líneas en el porche","en":"Review 5 lines on the porch"}]
# Same palette as interface.gd.
const DEEP=Color("#090d1ef3")
const DARK=Color("#0f172af8")
const PANEL=Color("#151d36ed")
const HI=Color("#1e293b")
const LIGHT=Color("#f4f1ea")
const GOLD=Color("#f2cf87")
const MUTE=Color("#b7c8be")
const GREEN=Color("#98d4a8")
const RED=Color("#fb7185")
const TEAL=Color("#60a5fa")
const EDGE=Color("#566176")

var game
var esc
var active:=false
var phase:="hub"         # hub | clinic | ceremony
var at:=0                # selected row on the hub: moves first, then tasks
var note_at:=0           # first notebook entry shown in the Clinic
var ceremony:=0.0
var ceremony_pay:=0
var message:=""
var cached_moves:Array=[]
var cached_info:Dictionary={}   # readiness and lock-in, worked out on refresh(), not every frame
var cached_lock:Dictionary={}
var chapter_cache:Array=[]

func _init(g=null):
	game=g

# Saved state lives in profile.d.chase (sanitised by chase.restore) -------------------
static func restore_state(raw)->Dictionary:
	var out={"coins":{}}
	if raw is Dictionary and raw.get("coins") is Dictionary:
		for k in raw.coins:
			if k is String and k.length()==3 and k.begins_with("c") and k.substr(1).is_valid_int() and (raw.coins[k] is int or raw.coins[k] is float) and raw.coins[k]>0:out.coins[k]=1
	return out

func d()->Dictionary:
	return game.profile.d
func mem():
	return game.profile.memory
func now()->int:
	return mem().clock_now()
func today()->int:
	return mem().local_day(now())
func state()->Dictionary:
	var c=d().get("chase",{})
	if not c is Dictionary:d()["chase"]={};c=d().chase
	if not c.get("orders") is Dictionary:c["orders"]=restore_state({})
	return c.orders

func ladder():
	if esc==null:esc=Escalera.new(null,mem(),chapters())
	return esc

func chapters()->Array:
	if not chapter_cache.is_empty():return chapter_cache
	var list=[]
	if game!=null and game.get("living")!=null and game.living.get("chapters") is Array:list=game.living.chapters
	if list.is_empty() and game!=null and game.get("content")!=null:
		var raw=game.content.read_json("chapters",{})
		list=raw.get("chapters",[]) if raw is Dictionary else []
	chapter_cache=list
	return list

func chapter(cid:String)->Dictionary:
	for c in chapters():
		if str(c.get("id",""))==cid:return c
	return {}

func row(cid:String)->Dictionary:
	var rows=d().get("chapters",{})
	var r=rows.get(cid,{}) if rows is Dictionary else {}
	var out={"stars_best":0,"train_done":false,"boss_won":false,"elite_won":false,"ribbon":false}
	if r is Dictionary:
		for k in out:
			if r.has(k):out[k]=r[k]
	return out

func is_open(cid:String)->bool:
	var list=chapters()
	for i in range(list.size()):
		if str(list[i].id)==cid:return i==0 or row(str(list[i-1].id)).boss_won==true
	return false

func building_exists(id:String)->bool:
	if game==null or not game.get("builds") is Array:return false
	for b in game.builds:
		if str(b.get("id",""))==id:return true
	return false

# Readiness ---------------------------------------------------------------------
func keys_of(c:Dictionary)->Array:
	return ladder().chapter_cards(c).filter(func(k):return not str(k).begins_with("chase:"))
func judgment_keys(c:Dictionary)->Array:
	var out=[]
	for it in c.get("train",[])+c.get("boss",{}).get("items",[]):
		if it is Dictionary and str(it.get("mode",""))=="respond":
			var id=mem().card_id(str(it.get("concept",it.get("id",""))))
			if not id in out:out.append(id)
	return out
func chapter_ready(cid:String)->float:
	return mem().chapter_ready(d(),keys_of(chapter(cid)))
func weight(cid:String)->float:
	if cid in TIER_A:return W_A
	if cid in TIER_C:return W_C
	return W_B

# Listo para la familia: knowledge (chapter-weighted mean of each line's last three,
# unseen 0) and judgment (the tú/usted and polite-reply picks), p=(k*60+j*20)/80.
# Every part is the best evidence so far, so one miss never lowers it. Honest cap: one
# sitting can show at most half; the other half only comes from Aseguradas (lines
# remembered again on a later day), so the headline never runs ahead of real memory.
func seen_ready(keys:Array)->float:
	if keys.is_empty():return 0.0
	var total=0.0
	for k in keys:
		if int(mem().row(d(),str(k)).get("attempts",0))>0:total+=mem().chapter_ready(d(),[k])
	return total/keys.size()
func readiness()->Dictionary:
	var know=0.0;var wsum=0.0;var jkeys=[];var seen=0;var total=0
	var rows=[]
	for c in chapters():
		var cid=str(c.id);var keys=keys_of(c)
		var r=mem().chapter_ready(d(),keys)
		know+=seen_ready(keys)*weight(cid);wsum+=weight(cid)
		for k in judgment_keys(c):
			if not k in jkeys:jkeys.append(k)
		for k in keys:
			total+=1
			if int(mem().row(d(),k).get("attempts",0))>0:seen+=1
		rows.append({"id":cid,"ready":r,"open":is_open(cid)})
	var k=know/wsum if wsum>0 else 0.0
	var j=seen_ready(jkeys)
	var lk=lock_card()
	var cap=50.0+50.0*float(lk.locked)/maxf(1,lk.total)
	var weakest=rows.filter(func(x):return x.open)
	weakest.sort_custom(func(a,b):
		if not is_equal_approx(a.ready,b.ready):return a.ready<b.ready
		return str(a.id)<str(b.id))
	return {"pct":roundi(minf(cap,(k*60.0+j*20.0)/80.0*100.0)),"cap":roundi(cap),"knowledge":k,"judgment":j,"coverage":float(seen)/maxf(1,total),"weakest":weakest.slice(0,5).map(func(x):return x.id)}

# Aseguradas: lines locked in (right from memory on two days at least 20 hours apart).
func lock_card()->Dictionary:
	var all=[]
	for c in chapters():
		for k in keys_of(c):
			if not k in all:all.append(k)
	var locked=0;var reachable=0;var started=0;var t=now()
	for k in all:
		var r=mem().row(d(),k)
		if r.get("locked",false)==true:locked+=1
		elif r.get("days",[]) is Array and not r.days.is_empty():
			started+=1
			if mem().local_day(int(r.days[-1]))!=today() and t-int(r.days[-1])>=LOCK_GAP:reachable+=1
	return {"locked":locked,"total":all.size(),"today":reachable,"started":started}

# Next moves: deterministic, at most five, each pointing at a real building ------------
func next_chapter()->String:
	for c in chapters():
		if not row(str(c.id)).boss_won:return str(c.id)
	return ""

func chapter_move(cid:String,why:String)->Dictionary:
	var c=chapter(cid);var r=row(cid)
	var deck="brief" if not r.train_done else ("boss" if not r.boss_won else "train")
	var boss=c.get("boss",{})
	var what={"brief":"Brief y entrenamiento","train":"Entrenamiento otra vez","boss":"Jefe: "+str(boss.get("title",""))}[deck]
	var what_en={"brief":"Brief and training","train":"Train again","boss":"Boss: "+str(boss.get("title",""))}[deck]
	if deck=="boss" and str(boss.get("kind",""))=="chase":what_en+=" (La Sombra chase)"
	return {"kind":"chapter","id":cid,"building":str(c.get("building","")),"deck":deck,"why":why,"es":str(c.get("name",""))+" · "+what,"en":str(c.get("name_en",""))+" · "+what_en}

func moves()->Array:
	var out=[]
	var due=mem().wounds_due(d(),now()).size()
	if due>0:
		out.append({"kind":"clinic","id":"clinic","building":CLINIC_BUILDING,"why":"clinic","es":"Clínica: %d %s para hoy"%[due,"línea" if due==1 else "líneas"],"en":"Clinic: %d %s to treat today"%[due,"line" if due==1 else "lines"]})
	var next=next_chapter()
	if not next.is_empty():out.append(chapter_move(next,"next"))
	var info=readiness()
	var weak=0
	for cid in info.weakest:
		if weak>=2 or out.size()>=MOVES_MAX-1:break
		if cid==next or chapter_ready(cid)>=COIN_AT:continue
		var r=row(cid)
		if not r.train_done and not r.boss_won:continue
		out.append(chapter_move(cid,"weak"));weak+=1
	var night=chase_move()
	if not night.is_empty() and out.size()<MOVES_MAX:out.append(night)
	return out.slice(0,MOVES_MAX)

func chase_move()->Dictionary:
	if game==null or game.get("chase")==null or game.chase.order_list.is_empty() or game.chase.family.is_empty():return {}
	var list=game.chase.orders()
	var pick={}
	for why in ["due","family","next"]:
		for o in list:
			if pick.is_empty() and o.why==why and game.chase.is_family(o.id):pick=o
	if pick.is_empty() and not list.is_empty():pick=list[0]
	if pick.is_empty():return {}
	return {"kind":"chase","id":str(pick.id),"building":CHASE_BUILDING,"why":"night","es":"Noche en familia: "+str(game.chase.title(pick.id)),"en":"Family night with La Sombra"}

# Today's three tasks --------------------------------------------------------------
func tasks()->Array:
	var day=Escalera.daily(d(),today())
	var out=[]
	for i in range(TASKS.size()):
		var t=TASKS[i]
		var have=mini(int(day.get(t.field,0)),t.need)
		out.append({"i":i,"id":t.id,"es":t.es,"en":t.en,"have":have,"need":t.need,"pay":t.pay,"done":have>=t.need,"claimed":i in day.claimed,"skipped":i in day.skipped})
	return out
func claim(i:int)->int:
	var list=tasks()
	if i<0 or i>=list.size() or not list[i].done or list[i].claimed or list[i].skipped:return 0
	Escalera.daily(d(),today()).claimed.append(i)
	pay(int(list[i].pay),10)
	return int(list[i].pay)
# A task finished on an earlier day but never cashed is paid now, never lost overnight.
func settle_owed()->int:
	Escalera.daily(d(),today())
	var st=Escalera.state(d())
	var owed=st.get("owed",[])
	if not owed is Array or owed.is_empty():return 0
	var cash=0;var n=0
	for day in owed:
		if not day is Dictionary:continue
		for i in range(TASKS.size()):
			var t=TASKS[i]
			if int(day.get(t.field,0))>=int(t.need) and not i in day.get("claimed",[]) and not i in day.get("skipped",[]):
				cash+=int(t.pay);n+=1
	st.erase("owed")
	if cash>0:pay(cash,10*n)
	return cash
# Skipping costs nothing; the task just steps aside until tomorrow.
func skip(i:int)->bool:
	var list=tasks()
	if i<0 or i>=list.size() or list[i].claimed or list[i].skipped:return false
	Escalera.daily(d(),today()).skipped.append(i)
	return true
func pay(cash:int,xp:int):
	if game!=null and game.has_method("reward"):game.reward(cash,xp)
	else:
		d().cash=int(d().cash)+cash;d().xp=int(d().xp)+xp

# Challenge coins: one per chapter, once its readiness reaches .90. Fixed pay, once.
func coins()->Dictionary:
	return state().coins
func check_coins()->Array:
	var out=[]
	for c in chapters():
		var cid=str(c.id)
		if coins().has(cid):continue
		if chapter_ready(cid)>=COIN_AT-.0001:
			coins()[cid]=1;out.append(cid);pay(COIN_PAY,0)
	return out

# Ranks and the ceremony -------------------------------------------------------------
func rank()->int:
	return Escalera.rank(d())
func rank_name()->String:
	return Escalera.RANKS[rank()]
# Re-check the ladder (a boss win can close a Nivel), coins and a pending rank-up.
func refresh()->Array:
	var closed=ladder().evaluate(d(),now())
	check_coins()
	cached_moves=moves()
	cached_info=readiness();cached_lock=lock_card()
	return closed
func ceremony_due()->bool:
	return Escalera.ceremony_due(d())
func start_ceremony()->bool:
	if not ceremony_due():return false
	phase="ceremony";ceremony=CEREMONY;active=true
	ceremony_pay=Escalera.unpaid(d())*RANK_PAY
	if ceremony_pay>0:pay(ceremony_pay,0)
	if game!=null and game.get("chase")!=null:
		var n=Escalera.closed_count(d())
		game.chase.cer_es="Nivel %d cerrado · Ahora estás en el Nivel %d"%[n,Escalera.nivel(d())] if n>0 else "Tu rango sube"
		game.chase.cer_en="Ladder level %d closed. Reward: +%d pesos."%[n,ceremony_pay] if n>0 else "Your rank goes up. Reward: +%d pesos."%ceremony_pay
	if game!=null and game.has_method("sound"):game.sound("rank")
	return true
func end_ceremony():
	Escalera.ack(d())
	ceremony=0.0
	if game!=null and game.get("chase")!=null:
		game.chase.cer_es="";game.chase.cer_en=""
	phase="hub"

# Clinic ---------------------------------------------------------------------------
func clinic_stats()->Dictionary:
	return {"due":mem().wounds_due(d(),now()).size(),"total":mem().wounded(d()).size(),"healed":mem().healed_today(d(),now()),"notes":mem().journal(d()).size()}
func notebook()->Array:
	return mem().journal(d()).slice(0,JOURNAL_MAX)
# Seconds until the next wound comes due (0: one is due now, -1: no wounds at all).
func clinic_next()->int:
	var t=now();var best=-1
	var cards=d().memory.concepts
	for id in mem().wounded(d()):
		var r=cards[id]
		if mem().wound_due(r,t):return 0
		var at=maxi(int(r.wound.get("due",0)),maxi(int(r.get("first",0))+mem().RECENT_FIRST,int(r.get("answered",0))+mem().RECENT_REPEAT))
		var wait=maxi(1,at-t)
		if best<0 or wait<best:best=wait
	return best
# "en 12 min", "en 3 h", "mañana", "en 2 días".
func when_text(secs:int)->String:
	if secs<3600:return "en %d min"%maxi(1,ceili(secs/60.0))
	var day=mem().local_day(now()+secs)-today()
	if day<=0:return "en %d h"%ceili(secs/3600.0)
	if day==1:return "mañana"
	return "en %d días"%day
func clinic_wait_text()->String:
	var total=mem().wounded(d()).size()
	if total<=0:return "Nada que tratar: el cuaderno está limpio."
	var n=clinic_next()
	if n<=0:return ""
	var who="Tu línea vuelve" if total==1 else "Tus %d líneas vuelven"%total
	return "Nada para hoy todavía. %s %s."%[who,when_text(n)]
# Heal progress of one notebook card: box 0..2 of 3, or 3 when healed (no wound left).
func heal_box(id:String)->int:
	var k=mem().find(d(),id)
	if k.is_empty():return 0
	var w=d().memory.concepts[k].get("wound",{})
	if not w is Dictionary or w.is_empty():return 3
	return clampi(int(w.get("box",0)),0,2)

# A training-fight item for one wounded card: an authored chapter line first, then a La
# Sombra question, then a barrio dialogue, else the notebook pair you actually confused.
func clinic_item(id:String)->Dictionary:
	# Mirror lines share one card: treat the exact line the notebook shows when it is authored.
	var missed=""
	for e in notebook():
		if str(e.get("id",""))==id:missed=str(e.get("line",""));break
	var authored={}
	for c in chapters():
		for it in c.get("train",[])+c.get("boss",{}).get("items",[]):
			if it is Dictionary and mem().card_id(str(it.get("concept",it.get("id",""))))==id:
				if authored.is_empty():authored=it
				if not missed.is_empty() and str(it.get("es",""))==missed:authored=it;break
		if not missed.is_empty() and str(authored.get("es",""))==missed:break
	if not authored.is_empty():
		var copy=authored.duplicate(true);copy["concept"]=id;copy["id"]="clinic:"+id
		return copy
	if id.begins_with("chase:") and game!=null and game.get("chase")!=null:
		var bits=id.split(":")
		if bits.size()==3 and bits[2].is_valid_int() and game.chase.wound_ok(bits[1]+":"+bits[2]):
			var q=game.chase.question(bits[1],int(bits[2]))
			var choices=[]
			for i in range(q.replies.size()):
				var rp=q.replies[i]
				choices.append({"es":str(rp[0]),"en":str(rp[1]),"ok":i==0,"why":"Esta es la respuesta que encaja." if i==0 else "Eso dice otra cosa: "+str(rp[1])})
			return {"id":"clinic:"+id,"concept":id,"who":str(q.who),"mode":"listen","es":str(q.ask),"en":str(q.ask_en),"ask":"¿Qué le contestas?","ask_en":"What do you answer?","choices":choices,"hook":"","audio":true}
	for q in mem().data.get("dialogues",[]):
		if q is Dictionary and str(q.get("concept",""))==id and q.get("choices",[]) is Array and q.choices.size()>=2:
			var choices=[]
			for i in range(q.choices.size()):
				choices.append({"es":str(q.choices[i]),"en":"","ok":i==0,"why":"Esta es la respuesta que encaja." if i==0 else "Eso no responde a lo que te preguntan."})
			return {"id":"clinic:"+id,"concept":id,"who":"","mode":"read","es":str(q.get("line","")),"en":str(q.get("en","")),"ask":"¿Qué contestas?","ask_en":"What do you answer?","choices":choices,"hook":""}
	for e in notebook():
		if str(e.get("id",""))==id and not str(e.get("intended","")).is_empty() and not str(e.get("picked","")).is_empty() and e.intended!=e.picked:
			return {"id":"clinic:"+id,"concept":str(e.get("key",id)),"who":str(e.get("who","")),"mode":"read","es":str(e.get("line","")),"en":str(e.get("line_en","")),"ask":"¿Cuál es la buena?","ask_en":"Which one fits?",
				"choices":[{"es":str(e.intended),"en":str(e.get("intended_en","")),"ok":true,"why":"Esta es la que encaja aquí."},{"es":str(e.picked),"en":str(e.get("picked_en","")),"ok":false,"why":str(e.get("why","Esa dice otra cosa."))}],"hook":str(e.get("hook",""))}
	return {}

# Tratar hasta 15: the due wounds, oldest first, as one training-style deck.
func clinic_items(limit:int=TREAT_MAX)->Array:
	var out=[]
	for id in mem().wounds_due(d(),now()):
		if out.size()>=limit:break
		var it=clinic_item(str(id))
		if not it.is_empty():out.append(it)
	return out

func start_treatment()->bool:
	var list=clinic_items()
	if list.is_empty() or game==null or game.get("training")==null:return false
	game.training.open_items(list,"clinic")
	if not game.training.active:return false
	active=false
	game.mode="training";game.input_delay=.15
	return true

func open_clinic():
	open();phase="clinic";note_at=0
	# The Clinic heals you fully the moment you walk in.
	if game!=null and game.has_method("max_health"):d().hp=game.max_health()

# Hub input -------------------------------------------------------------------------
func open():
	active=true;phase="hub";at=0;message="";chapter_cache=[]
	var owed=settle_owed()
	refresh()
	if owed>0:message="Tareas cumplidas antes: +%d pesos"%owed
	if ceremony_due():start_ceremony()
	if game!=null:
		game.mode="orders";game.input_delay=.15

func close():
	active=false
	closed.emit()

func rows_count()->int:
	return cached_moves.size()+TASKS.size()

func action(a:String):
	if not active:return
	match phase:
		"ceremony":
			if a=="hz_a":end_ceremony()
		"clinic":
			match a:
				"hz_a":
					if not start_treatment():
						message=clinic_wait_text()
						if message.is_empty():message="Nada que tratar ahora."
				"hz_up":note_at=maxi(0,note_at-1)
				"hz_down":note_at=clampi(note_at+1,0,maxi(0,notebook().size()-NOTE_ROWS))
				"hz_lb":
					var list=notebook()
					if note_at<list.size() and game!=null and game.has_method("speak"):game.speak(str(list[note_at].get("intended",list[note_at].get("line",""))))
				"hz_b":phase="hub";message=""
		_:
			var n=rows_count()
			match a:
				"hz_up":at=posmod(at-1,maxi(1,n))
				"hz_down":at=posmod(at+1,maxi(1,n))
				"hz_a":
					if at<cached_moves.size():
						var m=cached_moves[at]
						active=false
						go.emit({"kind":m.kind,"id":m.id,"building":m.building,"deck":str(m.get("deck",""))})
					else:
						var i=at-cached_moves.size()
						var paid=claim(i)
						cached_moves=moves()
						message="+%d pesos"%paid if paid>0 else ("Todavía no está lista." if not tasks()[i].claimed else "Ya cobrada.")
				"hz_rb":
					if at>=cached_moves.size():
						if skip(at-cached_moves.size()):message="Saltada. Sin problema."
				"hz_x":open_clinic()
				"hz_y":open_chase("")
				"hz_b","hz_menu":close()

# The La Sombra board opens from here and its B comes back here.
func open_chase(id:String):
	if game==null or game.get("chase")==null:return
	active=false
	game.chase.open_from_orders(id)

func tick(dt:float):
	if phase=="ceremony" and ceremony>0:
		ceremony=maxf(0.0,ceremony-dt)
		if ceremony<=0:end_ceremony()

# Drawing ---------------------------------------------------------------------------
# As many whole sentences of text as fit on one line of width at size (at least the first).
func hook_line(ui,text:String,width:float,size:int)->String:
	if ui.font.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x<=width:return text
	var out=""
	for part in text.split(". ",false):
		var s=part if part.ends_with(".") else part+"."
		var next=s if out.is_empty() else out+" "+s
		if not out.is_empty() and ui.font.get_string_size(next,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x>width:break
		out=next
	return out
func fit(ui,text:String,size:int,width:float,low:int=16,f=null)->int:
	var font=f if f!=null else ui.font
	while size>low and font.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x>width:size-=1
	return size

func bar(ui,r:Rect2,f:float,c:Color):
	ui.box(r,Color("#050711"),Color("#d8d2c0aa"),6)
	if f>0.005:ui.box(Rect2(r.position+Vector2(2,2),Vector2((r.size.x-4)*clampf(f,0,1),r.size.y-4)),c,Color.TRANSPARENT,4)
	for x in range(8,int(r.size.x),8):ui.draw_line(Vector2(r.position.x+x,r.position.y+2),Vector2(r.position.x+x,r.end.y-2),Color("#05071177"),1)

func backdrop(ui):
	ui.draw_rect(Rect2(0,0,1280,800),DEEP)
	var sky=ui.scene_image("title")
	if sky!=null:ui.draw_texture_rect(sky,Rect2(0,0,1280,800),false,Color(.38,.38,.38,1))
	ui.draw_rect(Rect2(0,0,1280,800),Color("#090d1eb0"))

func draw(ui):
	if not active:return
	if phase=="ceremony" and game!=null and game.get("chase")!=null:
		game.chase.ceremony_card(ui);return
	backdrop(ui)
	if phase=="clinic":draw_clinic(ui)
	else:draw_hub(ui)

const WHY={"clinic":["Clínica","Due today"],"next":["Sigue","Next chapter"],"weak":["Para reforzar","Your weakest chapter"],"night":["La Sombra","Family night"]}

# The Nivel you are on, mission by mission: "De oído listo · Lo reconoces 3/4 · Respondes 0/3".
func ladder_line(L:int)->String:
	var parts=[]
	for m in ladder().level_info(d(),L).missions:
		parts.append(m.es+(" listo" if m.done else " %d/%d"%[int(floor(m.w)),int(ceil(m.n))]))
	return " · ".join(parts)
func draw_hub(ui):
	if cached_info.is_empty():cached_info=readiness();cached_lock=lock_card()
	var info=cached_info;var lock=cached_lock;var ladder_n=Escalera.nivel(d())
	# Headline
	ui.box(Rect2(40,20,1200,124),DARK,GOLD,14)
	ui.txt("Órdenes de hoy",Vector2(64,26),20,MUTE)
	# A brand-new save has no evidence yet: no percentage until the first line is answered.
	var fresh=info.coverage<=0.0
	var head="Listo para la familia: por empezar" if fresh else "Listo para la familia: %d%%"%info.pct
	ui.heading(head,Vector2(64,48),fit(ui,head,34,620,24,ui.head),GOLD)
	var hb=Rect2(66,94,620,12)
	bar(ui,hb,0.0 if fresh else info.pct/100.0,GREEN)
	ui.draw_rect(Rect2(hb.position.x+hb.size.x*TARGET/100.0-1,hb.position.y-5,3,hb.size.y+10),GOLD)
	var sub="Ready for the family: play chapter 1 to start · aim for %d"%TARGET if fresh else ("Ready for the family. Past %d%% only Aseguradas raise it · aim for %d"%[int(info.get("cap",50)),TARGET] if info.pct>=int(info.get("cap",100)) else "Ready for the family. Lines %d%% · polite picks %d%% · seen %d%% · aim for %d"%[roundi(info.knowledge*100),roundi(info.judgment*100),roundi(info.coverage*100),TARGET])
	ui.txt(sub,Vector2(66,114),fit(ui,sub,16,630),MUTE)
	var rk=rank_name()
	ui.txt(rk,Vector2(730,28),fit(ui,rk,28,480),GOLD)
	var ribbons=0
	for c in chapters():
		if row(str(c.id)).ribbon:ribbons+=1
	var lv="Nivel %d · %s · Cintas %d/%d · Monedas %d"%[ladder_n,Escalera.band(ladder_n)[0],ribbons,chapters().size(),coins().size()]
	ui.txt(lv,Vector2(730,66),fit(ui,lv,19,480),LIGHT)
	ui.txt(ladder_line(ladder_n),Vector2(730,100),fit(ui,ladder_line(ladder_n),17,480),MUTE)
	# Lock-in card
	var lr=Rect2(40,156,460,138)
	ui.box(lr,PANEL,EDGE,12)
	ui.heading("Aseguradas",Vector2(60,164),24,GOLD)
	var ln="%d / %d"%[lock.locked,lock.total]
	ui.txt(ln,Vector2(480-ui.font.get_string_size(ln,HORIZONTAL_ALIGNMENT_LEFT,-1,24).x,166),24,LIGHT)
	bar(ui,Rect2(60,204,420,14),float(lock.locked)/maxf(1,lock.total),GOLD)
	var started=int(lock.get("started",0))
	var goal="Hoy puedes asegurar %d"%lock.today if lock.today>0 else ("Empezadas %d · se aseguran otro día"%started if started>0 else "Dos días a su hora y la línea queda asegurada.")
	ui.txt(goal,Vector2(60,228),fit(ui,goal,19,420),GREEN if lock.today>0 or started>0 else LIGHT)
	var lock_en="Locked in: right from memory when due, on two days."
	ui.txt(lock_en,Vector2(60,258),fit(ui,lock_en,16,420),MUTE)
	# Clinic card
	var cs=clinic_stats()
	var cr=Rect2(40,304,460,100)
	ui.box(cr,PANEL,TEAL if cs.due>0 else EDGE,12)
	ui.heading("Clínica",Vector2(60,312),24,GOLD)
	var cl="Para hoy %d · En total %d · Curadas hoy %d"%[cs.due,cs.total,cs.healed]
	ui.txt(cl,Vector2(60,346),fit(ui,cl,19,420),LIGHT)
	ui.txt("X opens the Clinic and its mistake notebook.",Vector2(60,374),16,MUTE)
	# Today's tasks
	var tr=Rect2(40,414,460,318)
	ui.box(tr,PANEL,EDGE,12)
	ui.heading("Tareas de hoy",Vector2(60,422),24,GOLD)
	ui.txt("Today's tasks. Skip any, no penalty.",Vector2(60,456),16,MUTE)
	var list=tasks()
	for i in range(list.size()):
		var t=list[i];var r=Rect2(52,482+i*82,436,74);var sel=at==cached_moves.size()+i
		ui.box(r,HI if sel else DEEP,GOLD if sel else Color("#566176"),10)
		ui.draw_rect(Rect2(r.position+Vector2(1,10),Vector2(3,r.size.y-20)),Color(GOLD,1.0 if sel else .45))
		ui.txt(t.es,r.position+Vector2(18,8),fit(ui,t.es,20,300),LIGHT if not t.skipped else MUTE)
		ui.txt(t.en,r.position+Vector2(18,38),fit(ui,t.en,16,300),MUTE)
		var state_txt="Saltada" if t.skipped else ("Cobrada" if t.claimed else ("A: cobrar" if t.done else "%d/%d"%[t.have,t.need]))
		ui.txt(state_txt,r.position+Vector2(326,8),fit(ui,state_txt,19,100),GREEN if t.done or t.claimed else LIGHT)
		ui.txt("+%d pesos"%t.pay,r.position+Vector2(326,38),16,GOLD)
	# Next moves
	var mr=Rect2(520,156,720,576)
	ui.box(mr,DARK,GOLD,12)
	ui.heading("Próximos pasos",Vector2(544,164),26,GOLD)
	ui.txt("Next moves. A takes you there.",Vector2(546,200),16,MUTE)
	if cached_moves.is_empty():ui.centered("Todo al día. Pasea por el barrio.",Rect2(540,300,680,60),22,LIGHT)
	for i in range(cached_moves.size()):
		var m=cached_moves[i];var r=Rect2(536,228+i*98,688,90);var sel=at==i
		ui.box(r,HI if sel else DEEP,GOLD if sel else Color("#566176"),10)
		if sel:
			r.position.x+=4
			ui.draw_rect(Rect2(r.position+Vector2(-3,10),Vector2(3,r.size.y-20)),GOLD)
			ui.draw_colored_polygon(PackedVector2Array([Vector2(r.position.x-12,r.get_center().y-10),Vector2(r.position.x-2,r.get_center().y),Vector2(r.position.x-12,r.get_center().y+10)]),GOLD)
		var tag=WHY.get(m.why,["",""])
		var tg=tag[0]+" · "+tag[1]
		ui.txt(tg,r.position+Vector2(18,8),fit(ui,tg,16,640),TEAL if m.kind=="clinic" else GOLD)
		ui.txt(m.es,r.position+Vector2(18,30),fit(ui,m.es,22,650),LIGHT)
		ui.txt(m.en,r.position+Vector2(18,60),fit(ui,m.en,16,650),MUTE)
	if not message.is_empty():ui.centered(message,Rect2(536,700,688,28),18,GREEN)
	var keys=[["↑ ↓","Elegir"],["A","Ir" if at<cached_moves.size() else "Cobrar","hz_a"],["X","Clínica","hz_x"],["Y","La Sombra","hz_y"]]
	if at>=cached_moves.size():keys.append(["RB","Saltar tarea","hz_rb"])
	keys.append(["B","Volver","hz_b"])
	ui.footer(keys)

# A notebook hook shows only when it names a Spanish word of the line, the pick or the right reply
# (the chapter's trap hook can be about another line entirely). Same test as the fight's miss card.
const NOTE_HOOK_SKIP=["the","and","for","you","are","not","but","with","this","that","also","they","them","when","what","your","from","goes","often","listen","whispered","crowd","sofa"]
func note_words(text:String)->Array:
	var out=[]
	for ch in ["¿","¡","?","!",",",".",":",";","«","»","\""]:text=text.replace(ch," ")
	for w in text.split(" ",false):out.append(w)
	return out
func note_hook_fits(e:Dictionary)->bool:
	var hook=str(e.get("hook",""))
	if hook.is_empty():return false
	var lines=note_words((str(e.get("line",""))+" "+str(e.get("picked",""))+" "+str(e.get("intended",""))).to_lower())
	for raw in note_words(hook):
		if raw.left(1)!=raw.left(1).to_lower():continue
		var w=raw.to_lower()
		if w.length()>=3 and not w in NOTE_HOOK_SKIP and w in lines:return true
	return false

func draw_clinic(ui):
	var cs=clinic_stats()
	ui.box(Rect2(40,20,1200,112),DARK,TEAL,12)
	ui.heading("La Clínica",Vector2(64,28),36,GOLD)
	ui.txt("Dra. Valencia te cura del todo al entrar.",Vector2(66,76),17,MUTE)
	ui.txt("The Clinic heals you fully.",Vector2(66,100),16,MUTE)
	var st="Para hoy %d · En total %d · Curadas hoy %d"%[cs.due,cs.total,cs.healed]
	ui.txt(st,Vector2(800,40),fit(ui,st,20,420),LIGHT)
	ui.txt("Due today · Total lines · Healed today",Vector2(800,74),16,MUTE)
	# Notebook
	var nr=Rect2(40,144,820,588)
	ui.box(nr,PANEL,EDGE,12)
	ui.heading("Cuaderno de errores",Vector2(60,152),24,GOLD)
	var list=notebook()
	ui.txt("Mistake notebook: %d of %d lines, newest first."%[list.size(),JOURNAL_MAX],Vector2(62,186),16,MUTE)
	if list.is_empty():ui.centered("Sin errores anotados todavía.",Rect2(60,320,780,60),22,LIGHT)
	for i in range(NOTE_ROWS):
		var k=note_at+i
		if k>=list.size():break
		var e=list[k];var r=Rect2(54,214+i*128,792,120)
		ui.box(r,DEEP,GOLD if i==0 else EDGE,10)
		# Heal meter: three pips, one per due review answered from memory.
		var hb=heal_box(str(e.get("id","")))
		for p in range(3):ui.draw_circle(r.position+Vector2(r.size.x-62+p*20,18),7,GREEN if p<hb else Color("#2a3446"))
		ui.paragraph("«%s»"%str(e.get("line","")),r.position+Vector2(14,6),700,18,LIGHT,1)
		var pk="Elegiste: "+str(e.get("picked",""))
		ui.txt(pk,r.position+Vector2(14,32),fit(ui,pk,16,764),RED)
		var ok="Lo correcto: "+str(e.get("intended",""))
		ui.txt(ok,r.position+Vector2(14,54),fit(ui,ok,17,764),GREEN)
		ui.paragraph(str(e.get("why","")),r.position+Vector2(14,76),764,16,MUTE,1)
		if note_hook_fits(e):
			# The memory hook keeps whole sentences on its one line instead of a cut «…».
			var hk=hook_line(ui,"Truco: "+str(e.hook),764,16)
			ui.paragraph(hk,r.position+Vector2(14,98),764,16,GOLD,1)
	# Treat
	var tr=Rect2(880,144,360,588)
	ui.box(tr,DARK,TEAL,12)
	ui.heading("Tratar",Vector2(900,152),26,GOLD)
	var n=mini(TREAT_MAX,cs.due)
	ui.paragraph("Un repaso corto con las líneas que tocan hoy. Solo una respuesta de memoria, a su hora, las cura.",Vector2(900,196),320,18,LIGHT,5)
	ui.paragraph("A short fight with the lines due today. Only a right answer from memory, on its day, heals one.",Vector2(900,330),320,16,MUTE,4)
	ui.button(Rect2(900,470,320,64),"Tratar hasta %d"%TREAT_MAX if n>0 else "Nada para hoy",n>0,-1,"hz_a")
	var wait=clinic_wait_text() if n<=0 else ""
	if wait.is_empty():ui.txt("%d %s"%[n,"línea lista" if n==1 else "líneas listas"],Vector2(900,550),19,TEAL if n>0 else MUTE)
	else:ui.paragraph(wait,Vector2(900,546),320,17,LIGHT,3)
	if not message.is_empty() and message!=wait:ui.paragraph(message,Vector2(900,616),320,18,GREEN,2)
	ui.paragraph("Cada punto verde es un repaso a su hora. Con tres, la línea se cura.",Vector2(900,670),320,16,MUTE,2)
	ui.footer([["A","Tratar","hz_a"],["↑ ↓","Cuaderno"],["LB","Escuchar","hz_lb"],["B","Volver","hz_b"]])
