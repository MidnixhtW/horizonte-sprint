extends RefCounted
const PATH = "user://guardianes.json"
const Memory = preload("res://src/memory.gd")
const Recall = preload("res://src/recall.gd")
const Guides = preload("res://src/local_guides.gd")
var memory
var escalera=null
var save_path = PATH
var d: Dictionary
var content
var tests: bool = false
var error: String = ""

func _init(c, testing: bool = false):
	content = c
	memory=Memory.new(c)
	escalera=preload("res://src/escalera.gd").new(c,memory)
	tests = testing
	d = fresh()
	if not tests:
		if not FileAccess.file_exists(save_path) and not FileAccess.file_exists(save_path+".bak"):
			for old in ["user://camino_barrio.json","user://camino_barrio.json.bak",OS.get_data_dir().path_join("HorizonteSprintMemoria/camino_barrio.json"),OS.get_data_dir().path_join("HorizonteSprintV2/camino_barrio.json"),OS.get_data_dir().path_join("HorizonteSprintNative/camino_barrio.json")]:
				if not FileAccess.file_exists(old):continue
				var f=FileAccess.open(old,FileAccess.READ)
				var parser=JSON.new()
				if f!=null and parser.parse(f.get_as_text())==OK and parser.data is Dictionary:
					d=normalise(parser.data)
					save()
					break
		load_profile()

func fresh() -> Dictionary:
	return {"active_gear":"","active_business":"","decor":"","version":5,"relay":{},"rain_text":0,"rain_help":0,"hunts":[],"air":preload("res://src/coast.gd").restore({}),"chase":preload("res://src/chase.gd").restore({}),"spark":false,"pace":0,"spanish":0,"asked_at":0,"voice_help":0,"supported":0,"written":0,"rival_day":0,"rival_wins":0,"rival_method":"","storm":false,"trail_id":0,"wind_order":[1,3,0],"wind_step":0,"wind_aid":false,"wind_tried":false,"wind_read":[],"roof_power":"","echoes":[],"promise":"","luz_best":0.0,"roofs":false,"plaza_best":0.0,"tide_best":0.0,"chapter":0,"cash":55,"xp":0,"day":1,"hp":24,"meal":0,"fit":"hoodie","hat":"","pet":"","owned":["trail","hoodie"],"levels":{},"clues":[],"chests":[],"care_day":0,"daily":{},"room":"","x":17.0,"y":21.0,"learn":{},"outcome":"","fish":0,"english":false,"immersion":true,"music":true,"voice":true,"reduce_motion":false,"hints":true,"settings":{"rumble":true,"fps":60,"tts":false},"activity":{},"minute":540,"skills":{"explorer":0,"speaker":0,"guardian":0},"contract":{},"completed":[],"discovered":[],"bosses":{},"memories":[],"bonds":{},"greeted":{},"plots":[{},{},{},{}],"crops":{},"pet_affinity":{},"memory":memory.fresh(),"recall":{},"guides":Guides.fresh(),"errands":{},"expedition":{},"expedition_badges":[],"expedition_days":{},"trial_days":{},"trial_wins":{},"calls":{},"talks":{},"chapters":{},"director":{},"ending_pending":false}

func normalise(raw: Dictionary) -> Dictionary:
	var out = fresh()
	var was=int(raw.get("version",0)) if (raw.get("version") is int or raw.get("version") is float) else 0
	for key in out:
		if raw.has(key) and typeof(raw[key]) == typeof(out[key]):
			out[key] = raw[key]
		elif raw.has(key) and (typeof(out[key]) in [TYPE_INT,TYPE_FLOAT]) and (typeof(raw[key]) in [TYPE_INT,TYPE_FLOAT]):
			out[key] = raw[key]
	out.guides=Guides.restore(raw.get("guides",{}) if raw.get("guides",{}) is Dictionary else {})
	var allowed={}
	for q in content.read_json("learning",[]):allowed["read_"+str(q.id)]=true
	for q in memory.data.dialogues:
		if q.has("construct"):allowed["say_"+str(q.id)]=true
	out.recall=Recall.restore(out.recall,allowed)
	for k in ["chapter","cash","xp","day","hp","meal","care_day","fish"]:
		out[k] = int(clampf(float(out[k]),0.0,100000000.0))
	# Version 5: one FSRS memory card per concept. Older saves migrate without losing anything.
	out.version=5
	var hunt_ids=[]
	if out.hunts is Array:
		for v in out.hunts:
			if (v is int or v is float) and v>=0 and v<7 and v==int(v) and not int(v) in hunt_ids:hunt_ids.append(int(v))
	out.hunts=hunt_ids
	out.air=preload("res://src/coast.gd").restore(out.air)
	out.chase=preload("res://src/chase.gd").restore(out.chase)
	for key in ["rain_text","rain_help","supported","written","rival_day","rival_wins"]:out[key]=clampi(int(out[key]),0,100000000)
	out.pace=clampi(int(out.pace),-2,2)
	out.asked_at=int(out.asked_at) if int(out.asked_at) in [5,6,8] else 0
	out.voice_help=clampi(int(out.voice_help),0,63)
	out.spanish=clampi(int(out.spanish),-2,3)
	if out.rival_method not in ["peace","victory"]:out.rival_method=""
	var tracks=[]
	for animal in ["goose","cat","parakeet","donkey"]:
		if out.echoes.has(animal) and (animal!="donkey" or (tracks.size()==3 and out.chapter>=2)):tracks.append(animal)
	out.echoes=tracks
	out.tide_best=clampf(float(out.tide_best),0,99999) if out.roofs else 0.0
	out.plaza_best=clampf(float(out.plaza_best),0,99999) if out.roofs else 0.0
	out.chapter = clampi(out.chapter,0,9)
	out.relay=preload("res://src/relay.gd").restore(out.relay) if out.chapter==8 else {}
	if out.chapter==4 and out.english and out.storm:out.wind_aid=true
	out.trail_id=clampi(int(out.trail_id),0,2)
	out.wind_step=clampi(int(out.wind_step),0,2)
	var order=[]
	for n in out.wind_order:
		if (n is float or n is int) and float(n)>=0 and float(n)<=3 and int(n)==n and not order.has(int(n)):order.append(int(n))
	out.wind_order=order if order.size()==3 and order.has(1) and order.has(3) else [1,3,0]
	out.wind_read=["gust_v4_tree","gust_v4_table","gust_v4_chair","gust_v4_window","last_v4_tree","last_v4_table","last_v4_chair","last_v4_window","echo_left","echo_right","echo_v4_between","plaza_left","plaza_right"].filter(func(k):return k in out.wind_read)
	if not out.storm or out.chapter<4 or out.roof_power not in ["brisa","fuego"]:out.roof_power=""
	if out.storm and out.chapter>=3:out.roofs=true
	if out.chapter!=9 or out.promise not in ["juntos","valor"]:out.promise=""
	out.luz_best=clampf(float(out.luz_best),0,99999) if out.promise!="" else 0.0
	out.minute=clampi(int(out.minute),0,1439)
	out.meal = clampi(out.meal,0,30)
	out.day = maxi(out.day,1)
	var owned = ["trail","hoodie"]
	for k in out.owned:
		if k is String and content.items.has(k) and not owned.has(k):
			owned.append(k)
	out.owned = owned
	for k in ["fit","pet","hat"]:
		if not owned.has(out[k]):
			out[k] = "hoodie" if k=="fit" else ""
	if content.items.get(out.fit,{}).get("cat","") != "fits" or content.items.get(out.fit,{}).has("slot"):
		out.fit = "hoodie"
	if content.items.get(out.pet,{}).get("cat","") != "pets":
		out.pet = ""
	if content.items.get(out.hat,{}).get("slot","")!="hat":
		out.hat = ""
	for slot in ["gear","business"]:
		var key="active_"+slot
		var id=str(out.get(key,""))
		if not owned.has(id) or content.items.get(id,{}).get("loadout","")!=slot:out[key]=""
	var decor=str(out.get("decor",""))
	if not owned.has(decor) or content.items.get(decor,{}).get("slot","")!="decor":out.decor=""
	var levels = {}
	for k in owned:
		var maximum = int(content.items[k].get("level",1))
		if maximum>1:
			var value = out.levels.get(k,1)
			levels[k] = clampi(int(value) if value is float or value is int else 1,1,maximum)
	out.levels = levels
	out.x = clampf(float(out.x),0,107)
	out.y = clampf(float(out.y),0,57)
	if not out.room.is_empty() and not content.rooms.has(out.room):
		out.room = ""
	var clues = []
	for k in out.clues:
		if k in ["okafor","rivera","bell"] and not clues.has(k):
			clues.append(k)
	out.clues = clues
	# Validate settings and persisted job checkpoint without trusting arbitrary JSON.
	var settings=fresh().settings
	for k in ["rumble","tts"]:
		if out.settings.get(k) is bool:settings[k]=out.settings[k]
	var fps=out.settings.get("fps",60)
	if (fps is int or fps is float) and int(fps)==40:settings.fps=40
	else:settings.fps=60
	out.settings=settings
	var daily={}
	for k in ["cafe","market","battle","fish","harvest"]:
		var v=out.daily.get(k,0)
		if v is int or v is float:daily[k]=clampi(int(v),0,out.day)
	var found=out.daily.get("hunt_found",[])
	if found is Array:
		daily.hunt_found=[]
		for id in found:
			if id in ["farol_1","farol_2","farol_3"] and not daily.hunt_found.has(id):daily.hunt_found.append(id)
	out.daily=daily
	var learn={}
	for k in out.learn:
		if not k is String or not out.learn[k] is Dictionary:continue
		var row=out.learn[k]
		var values={}
		for field in ["seen","correct","cold","stage","due_day","due_at","lapses"]:
			var v=row.get(field,0)
			values[field]=clampi(int(v) if v is int or v is float else 0,0,4102444800 if field=="due_at" else (5 if field=="stage" else 100000000))
		values.correct=mini(values.correct,values.seen)
		values.cold=mini(values.cold,values.correct)
		# An imported half-life (days) seeds FSRS stability on migration.
		var half=row.get("h")
		if (half is int or half is float) and float(half)>0:values.h=clampf(float(half),0,36500)
		learn[k]=values
	out.learn=learn
	out.memory=memory.normalise(out.memory,learn,out.day,was<5,out.chase.get("wounds",{}) if was<5 and out.chase is Dictionary else {})
	var activity=out.activity
	out.activity={}
	if activity is Dictionary and activity.get("kind","") in ["cafe","market"] and activity.has("orders") and activity.has("tray") and activity.orders is Array and activity.tray is Array:
		var orders=activity.orders
		var story=activity.get("story",false)==true
		var i=activity.get("index",0)
		var cash=activity.get("cash",0)
		var permitted=["tinto","leche","azucar","arepa","agua","pan"] if activity.kind=="cafe" else ["papel","cuerda","vela"]
		var valid=orders.size()>0 and orders.size()<=3 and activity.tray.size()<=6 and (i is int or i is float) and (cash is int or cash is float)
		for o in orders:
			if not (o is int or o is float) or int(o)<0 or int(o)>=(8 if activity.kind=="cafe" else memory.data.market.size()):valid=false
		for o in activity.tray:
			if not o in permitted:valid=false
		if valid and int(i)>=0 and int(i)<orders.size() and ((story and not out.storm and ((activity.kind=="cafe" and out.chapter==1) or (activity.kind=="market" and out.chapter==4))) or (not story and out.chapter>=(2 if activity.kind=="cafe" else 5) and int(daily.get(activity.kind,0))<out.day)):
			out.activity={"kind":activity.kind,"story":story,"index":int(i),"orders":orders,"tray":activity.tray,"help":activity.get("help",false)==true,"full_help":activity.get("full_help",false)==true,"assisted":activity.get("assisted",activity.get("help",false))==true,"wrong":activity.get("wrong",false)==true,"cash":clampi(int(cash),0,100),"ticket":safe_ticket(activity.get("ticket",""),out)}
			var other=activity.get("other",{})
			if other is Dictionary and other.get("tray") is Array and other.tray.size()<=6 and int(i)+1<orders.size():
				var second=safe_ticket(other.get("ticket",""),out)
				var valid_pair=not second.is_empty() and not out.activity.ticket.is_empty() and second!=out.activity.ticket and int(orders[int(i)])!=int(orders[int(i)+1])
				var pool=content.campaign.ORDERS if activity.kind=="cafe" else memory.data.market
				var a=pool[int(orders[int(i)])].items.duplicate()
				var b=pool[int(orders[int(i)+1])].items.duplicate()
				a.sort();b.sort()
				if a==b:valid_pair=false
				for item in other.tray:
					if item not in permitted:valid_pair=false
				if valid_pair:
					out.activity.revealed=activity.get("revealed",true)==true
					out.activity.other={"ticket":second,"tray":other.tray}
					for k in ["help","full_help","assisted","wrong","revealed"]:
						out.activity.other[k]=other.get(k,true)==true

	var adventure=content.read_json("adventure",{})
	var quests=adventure.get("quests",[])
	var sites=adventure.get("sites",[])
	var enemies=adventure.get("encounters",[])
	var q_ids=quests.map(func(q):return q.id)
	var ongoing=memory.data.get("errands",[])
	var errands={}
	for q in ongoing:
		var v=out.errands.get(q.id,0)
		if v is int or v is float:errands[q.id]=clampi(int(v),0,out.day)
	out.errands=errands
	var all_q_ids=q_ids+ongoing.map(func(q):return q.id)
	var site_ids=sites.map(func(q):return q.id)
	var enemy_ids=enemies.map(func(e):return e.id)
	var completed=[]
	for id in out.completed:
		if id in q_ids and not completed.has(id):completed.append(id)
	out.completed=completed
	var discovered=[]
	for id in out.discovered:
		if id in site_ids and not discovered.has(id):discovered.append(id)
	out.discovered=discovered
	var boss={}
	for id in out.bosses:
		if id in enemy_ids and out.bosses[id] in ["peace","victory"]:boss[id]=out.bosses[id]
	out.bosses=boss
	# Chapter buildings (c01..c14): best stars and one-way marks. Nothing here ever goes back down.
	var rows={}
	for cid in out.chapters:
		var row=out.chapters[cid]
		if not cid is String or not row is Dictionary or cid.length()!=3 or not cid.begins_with("c") or not cid.substr(1).is_valid_int():continue
		var stars=row.get("stars_best",0)
		var clean={"stars_best":clampi(int(stars) if stars is int or stars is float else 0,0,3)}
		for k in ["train_done","boss_won","elite_won","ribbon"]:clean[k]=row.get(k,false)==true
		clean.ribbon=clean.ribbon and clean.boss_won
		rows[cid]=clean
	out.chapters=rows
	var active=out.contract
	out.contract={}
	if active.get("id","") in all_q_ids and not out.completed.has(active.id) and int(out.errands.get(active.id,0))<out.day:
		var tried=[]
		var raw_tried=active.get("tried",[])
		if raw_tried is Array:
			for v in raw_tried:
				if v in site_ids and not tried.has(v):tried.append(v)
		out.contract={"id":active.id,"found":active.get("found",false)==true,"hint":active.get("hint",false)==true,"assisted":active.get("assisted",false)==true,"tried":tried,"ticket":safe_ticket(active.get("ticket",""),out)}
	var memories=[]
	for q in quests:
		if q.id in completed:memories.append(q.item)
	out.memories=memories
	for field in ["bonds","greeted","skills","crops","pet_affinity"]:
		var cleaned={}
		var keys=["explorer","speaker","guardian"] if field=="skills" else (["maíz","tomate","cilantro"] if field=="crops" else (content.catalog.filter(func(q):return q.cat=="pets").map(func(q):return q.id) if field=="pet_affinity" else content.cast.keys()))
		for k in keys:
			var v=out[field].get(k,0)
			if v is int or v is float:
				var cap=4 if field=="skills" else (20 if field in ["bonds","pet_affinity"] else (out.day if field=="greeted" else 10000))
				cleaned[k]=clampi(int(v),0,cap)
		out[field]=cleaned
	var allowance=mini(12,1+int(out.xp)/100)
	for k in ["explorer","speaker","guardian"]:
		out.skills[k]=mini(int(out.skills.get(k,0)),allowance);allowance-=out.skills[k]
	var plots=[{},{},{},{}]
	for i in range(mini(4,out.plots.size())):
		var place=out.plots[i]
		if not place is Dictionary or place.is_empty():continue
		var crop=place.get("crop",-1);var water=place.get("water",0);var last=place.get("last",0)
		if (crop is int or crop is float) and int(crop)>=0 and int(crop)<3 and (water is int or water is float) and (last is int or last is float):
			plots[i]={"crop":int(crop),"water":clampi(int(water),1,2),"last":clampi(int(last),1,out.day)}
	out.plots=plots

	var phone=content.read_json("family",{})
	var calls={};var talks={}
	for p in phone.get("people",[]):
		var v=out.calls.get(p.id,0)
		if v is int or v is float:calls[p.id]=clampi(int(v),0,out.day)
	for t in phone.get("talks",[]):
		var row=out.talks.get(t.id,{})
		if not row is Dictionary or row.is_empty():continue
		var done=row.get("done",0);var clean=row.get("clean",0)
		done=clampi(int(done) if done is int or done is float else 0,0,1000000)
		if done>0:talks[t.id]={"done":done,"clean":clampi(int(clean) if clean is int or clean is float else 0,0,done)}
	out.calls=calls;out.talks=talks
	var tdays={};var twon={}
	for id in enemy_ids:
		var td=out.trial_days.get(id,0);var tw=out.trial_wins.get(id,0)
		tdays[id]=clampi(int(td) if td is int or td is float else 0,0,out.day)
		twon[id]=clampi(int(tw) if tw is int or tw is float else 0,0,1000000)
	out.trial_days=tdays;out.trial_wins=twon
	var expeditions=content.read_json("expeditions",[])
	var route_days={};var badges=[]
	for r in expeditions:
		var v=out.expedition_days.get(r.id,0)
		if v is int or v is float:route_days[r.id]=clampi(int(v),0,out.day)
		if r.id in out.expedition_badges:badges.append(r.id)
	out.expedition_days=route_days;out.expedition_badges=badges
	var saved=out.expedition
	out.expedition={}
	if out.contract.is_empty():
		for r in expeditions:
			if r.id!=saved.get("id","") or out.chapter<int(r.gate) or int(route_days.get(r.id,0))>=out.day:continue
			var i=saved.get("step",-1)
			if not (i is int or i is float) or int(i)<0 or int(i)>=r.steps.size():continue
			var tried=[]
			var raw_tried=saved.get("wrong_sites",[])
			if raw_tried is Array:
				for site in raw_tried:
					if site is String and site in adventure.sites.map(func(v):return v.id) and site not in tried:tried.append(site)
			out.expedition={"id":r.id,"step":int(i),"clue_ticket":safe_ticket(saved.get("clue_ticket",""),out),"build_ticket":safe_ticket(saved.get("build_ticket",""),out),"hint":saved.get("hint",false)==true,"assisted":saved.get("assisted",false)==true,"wrong_sites":tried,"found":saved.get("found",false)==true,"build_help":saved.get("build_help",false)==true,"build_wrong":saved.get("build_wrong",false)==true,"clean":clampi(int(saved.get("clean",0)) if saved.get("clean",0) is int or saved.get("clean",0) is float else 0,0,int(i))}
	return out

func safe_ticket(v,profile_data:Dictionary)->String:
	if v is String and v.is_valid_int() and int(v)>0 and int(v)<=int(profile_data.memory.serial):return v
	return ""

func load_profile():
	for p in [save_path, save_path+".bak"]:
		if not FileAccess.file_exists(p):
			continue
		var f = FileAccess.open(p,FileAccess.READ)
		if f==null:
			continue
		var parser=JSON.new()
		if parser.parse(f.get_as_text())!=OK:continue
		var candidate=parser.data
		if candidate is Dictionary:
			d = normalise(candidate)
			return
	error = ""

func save() -> bool:
	if tests:
		return true
	var tmp = save_path + ".tmp"
	var f = FileAccess.open(tmp,FileAccess.WRITE)
	if f == null:
		error = "No se pudo guardar."
		return false
	f.store_string(JSON.stringify(d))
	f.flush()
	f.close()
	var check = FileAccess.open(tmp,FileAccess.READ)
	if check==null or not JSON.parse_string(check.get_as_text()) is Dictionary:
		error="No se pudo verificar la partida."
		return false
	check.close()
	var abs_path = ProjectSettings.globalize_path(save_path)
	var abs_tmp = ProjectSettings.globalize_path(tmp)
	if FileAccess.file_exists(save_path):
		var existing=FileAccess.open(save_path,FileAccess.READ)
		var parser=JSON.new()
		if existing!=null and parser.parse(existing.get_as_text())==OK and parser.data is Dictionary:
			existing.close()
			var backup_tmp=abs_path+".bak.tmp"
			if DirAccess.copy_absolute(abs_path,backup_tmp)==OK:
				DirAccess.rename_absolute(backup_tmp,abs_path+".bak")
	var result = DirAccess.rename_absolute(abs_tmp,abs_path)
	if result != OK:
		error = "No se pudo guardar."
		return false
	error = ""
	return true

# Starts over but keeps the settings, and leaves a copy of the old game beside the save.
func restart() -> bool:
	if not tests and FileAccess.file_exists(save_path):
		var from=ProjectSettings.globalize_path(save_path)
		if DirAccess.copy_absolute(from,from.get_basename()+"_anterior.json")!=OK:
			error="No se pudo guardar la copia.";return false
	var before=d
	d=fresh()
	for k in ["english","immersion","music","voice","reduce_motion","settings"]:d[k]=before[k]
	d.guides.enabled=before.guides.enabled.duplicate()
	if not save():d=before;return false
	return true

func level(id: String) -> int:
	return int(d.levels.get(id,1)) if d.owned.has(id) else 0

func bonus(key: String) -> float:
	var value = 0.0
	for id in d.owned:
		var item = content.items.get(id,{})
		var loadout=str(item.get("loadout",""))
		if not loadout.is_empty() and d.get("active_"+loadout,"")!=id:continue
		if item.get("effect","") != key:
			continue
		if item.cat == "pets" and d.pet!=id:
			continue
		var lv = level(id)
		value += ceilf(lv/2.0) if key=="calm" else float(item.amount)*lv
		if item.cat=="pets" and int(d.pet_affinity.get(id,0))>=5:
			value+=.025 if key=="speed" else (1 if key=="calm" else maxf(1,float(item.amount)*.5))
	if key=="speed":
		return minf(.55,value+.045*int(d.skills.get("explorer",0)))
	if key=="job":value+=2*int(d.skills.get("explorer",0))+3*int(d.skills.get("speaker",0))
	if key=="hp":value+=3*int(d.skills.get("guardian",0))
	if key=="attack":value+=int(d.skills.get("guardian",0))
	if key=="energy":value+=int(d.skills.get("guardian",0))/2
	if key=="calm":value+=int(d.skills.get("speaker",0))
	if key=="calm":
		return minf(5,value)
	return value

func buy(id: String, action: String) -> Dictionary:
	var item = content.items.get(id,{})
	if item.is_empty():
		return {"ok":false,"msg":"Artículo no disponible"}
	var owns = d.owned.has(id)
	var cost = 0
	if action=="buy":
		if owns:
			return {"ok":false,"msg":"Ya lo tienes"}
		cost = int(item.price)
	elif action=="upgrade":
		if not owns or level(id)>=int(item.get("level",1)):
			return {"ok":false,"msg":"Nivel máximo"}
		cost = int(item.train)*level(id)
	elif action=="equip":
		if not owns or (not item.cat in ["fits","pets"] and not item.has("loadout") and item.get("slot","")!="decor"):
			return {"ok":false,"msg":"No disponible"}
	elif action=="remove":
		if d.pet!=id and d.hat!=id and d.get("decor","")!=id:
			return {"ok":false,"msg":"No está equipado"}
	else:
		return {"ok":false,"msg":"Acción no disponible"}
	if d.cash<cost:
		return {"ok":false,"msg":"Te faltan pesos"}
	var before = d.duplicate(true)
	d.cash -= cost
	if action=="buy":
		d.owned.append(id)
		if int(item.get("level",1))>1:
			d.levels[id]=1
	if action=="upgrade":
		d.levels[id]=level(id)+1
	if action in ["buy","equip"]:
		if item.has("loadout"):d["active_"+str(item.loadout)]=id
		elif item.get("slot","")=="decor":d.decor=id
		elif item.cat=="pets": d.pet=id
		elif item.get("slot","")=="hat": d.hat=id
		elif item.cat=="fits": d.fit=id
	if action=="remove":
		if d.pet==id: d.pet=""
		if d.hat==id: d.hat=""
		if d.get("decor","")==id:d.decor=""
	if not save():
		d=before
		return {"ok":false,"msg":"No se guardó; no se descontó dinero"}
	return {"ok":true,"msg":"¡Listo!"}

# The one answer hook. Every graded pick in the game comes here once per ticket.
# options = how many choices were on screen (2+ turns on the guess correction).
# detail (optional) fills the Clinic notebook on a miss: line, picked, intended, why, hook.
# A miss never takes pesos, XP, stages, lock-ins or ribbons.
func remember(key: String, correct: bool, assisted: bool,context: String="",ticket: String="",options: int=0,detail: Dictionary={}) -> Dictionary:
	if key.is_empty():return {}
	var out=memory.record(d,key,context,ticket,correct,assisted,-1,options)
	if not out.get("first",false):return out
	Guides.answer(d.guides,memory.card_id(key),correct,assisted)
	if escalera!=null:escalera.observe(d,key,correct,assisted,context,options,out,detail)
	# profile.learn is the old per-phrase tally, kept for screens that read it.
	var row = d.learn.get(key,{"seen":0,"correct":0,"cold":0})
	if not row is Dictionary: row={"seen":0,"correct":0,"cold":0}
	row.seen = int(row.get("seen",0))+1
	if correct:
		row.correct = int(row.get("correct",0))+1
		if not assisted: row.cold = int(row.get("cold",0))+1
	else:row.lapses = int(row.get("lapses",0))+1
	d.learn[key] = row
	if not correct and not detail.is_empty():memory.note(d,key,detail)
	return out

func import_legacy(path: String) -> bool:
	var f=FileAccess.open(path,FileAccess.READ)
	if f==null: return false
	var raw=JSON.parse_string(f.get_as_text())
	if not raw is Dictionary: return false
	var result=fresh()
	for key in ["cash","xp"]:
		if raw.get(key) is int or raw.get(key) is float: result[key]=raw[key]
	var v=raw.get("vida",{})
	if v is Dictionary:
		result.chapter=v.get("step",0)
		result.day=v.get("day",1)
		result.clues=v.get("clues",[])
	var shop=raw.get("comercio",{})
	if shop is Dictionary:
		for key in ["owned","levels","fit","pet","hat"]:
			if shop.has(key) and shop[key]!=null: result[key]=shop[key]
	var before=d.duplicate(true)
	d=normalise(result)
	if not save():d=before;return false
	return true
