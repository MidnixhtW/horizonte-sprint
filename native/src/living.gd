extends RefCounted
# Deterministic world data, exploration contracts and living systems.
const CROPS=["maíz","tomate","cilantro"]
const SELL=[9,12,8]
const SKILLS=[
	{"name":"Explorador","desc":"Corre más rápido y encuentra mejores recompensas de encargos.","effect":"speed","amount":0.045},
	{"name":"Conversador","desc":"El respeto abre puertas: más calma y mejores recompensas de encargos.","effect":"calm","amount":1.0},
	{"name":"Guardián","desc":"Más vida, energía inicial y fuerza en los desafíos.","effect":"hp","amount":3.0}]
var g
var data
var cards=[]
var quest_index={}
var site_index={}
var encounter_index={}
var menu={}
var page=0
var phase=0.0
var weather=""
var last_region=-1
var clock_acc=0.0
func _init(game):
	g=game
	data=g.content.read_json("adventure",{})
	cards=g.content.read_json("learning",[])
	for q in data.quests:quest_index[q.id]=q
	for q in g.profile.memory.data.errands:quest_index[q.id]=q
	for s in data.sites:site_index[s.id]=s
	for e in data.encounters:encounter_index[e.id]=e

func build_world():
	# Preserve the authored town; turn its unused eastern grass field into three walkable districts.
	for y in range(1,g.map.size()-1):
		for x in range(55,g.map[y].size()-1):
			var road=y in [13,14,15,32,33,34] or x in [60,61,70,71,79,80,89,90,98,99,103,104]
			var region=region_at(Vector2(x,y))
			if x in [55,73,91] and not y in [13,14,15,32,33,34]:g.map[y][x]="#";continue
			if region==3 and y>=43:
				g.map[y][x]="~";continue
			if road:g.map[y][x]="=";continue
			var h=absi((x*73856093)^(y*19349663))%100
			g.map[y][x]="," if region==1 else ("#" if region==2 and h<23 else ("s" if region==3 else "."))
			if region==1 and h%17==0:g.map[y][x]="#"
			if region==3 and y>=38:g.map[y][x]="s"
	for row in data.npcs:
		g.npcs.append(row.duplicate(true));g.npc_origin[row.id]=Vector2i(row.x,row.y);g.npc_visual[row.id]=Vector2(row.x,row.y)
		clear_access(Vector2i(row.x,row.y))
	for s in data.sites:clear_access(Vector2i(s.x,s.y))
	for e in data.encounters:clear_access(Vector2i(e.x,e.y))
	# Clear town landmarks without touching buildings or story NPCs.
	for s in data.sites:
		if s.x<55 and g.map[s.y][s.x] in ["#","W","~"]:g.map[s.y][s.x]="."
	# Distinct village houses, garden and coastal cabins.
	for b in [
		{"id":"huerto_casa","n":"Casa del Huerto","x":63,"y":6,"w":5,"h":4,"dx":65,"dy":9,"door":"top"},
		{"id":"forest_cabin","n":"Refugio del Sendero","x":82,"y":6,"w":5,"h":4,"dx":84,"dy":9,"door":"top"},
		{"id":"coast_hut","n":"Casa del Pescador","x":95,"y":5,"w":5,"h":4,"dx":97,"dy":8,"door":"top"},
		{"id":"farm","n":"Huerto de semillas","x":63,"y":25,"w":5,"h":4,"dx":65,"dy":28,"door":"top"}]:
		g.builds.append(b)
		for y in range(b.y,b.y+b.h):
			for x in range(b.x,b.x+b.w):g.map[y][x]="B"
		g.map[b.dy][b.dx]="D";clear_access(Vector2i(b.dx,b.dy+1))
	# Farm accessible by a physical door; the room's four plots are navigable.
	g.content.rooms.farm={"title":"Huerto de semillas","w":10,"h":8,"floor":"moss","style":"wood","spawn":{"x":8,"y":6},"actors":[],"objects":[
		{"type":"plant","x":2,"y":2,"name":"Parcela 1","action":"plot:0"},
		{"type":"plant","x":5,"y":2,"name":"Parcela 2","action":"plot:1"},
		{"type":"plant","x":2,"y":5,"name":"Parcela 3","action":"plot:2"},
		{"type":"plant","x":5,"y":5,"name":"Parcela 4","action":"plot:3"},
		{"type":"crate","x":8,"y":1,"name":"Vender cosecha","action":"farm_sell"},
		{"type":"stove","x":5,"y":0,"name":"Cocinar con cosecha","action":"farm_cook"},
		{"type":"door","x":9,"y":7,"name":"Salir","action":"exit","pass":true}]}
	for pair in [["huerto_casa","casa_hogar"],["forest_cabin","heritage"],["coast_hut","casa_muelle"]]:
		var r=g.content.rooms[pair[1]].duplicate(true);r.title=g.builds.filter(func(b):return b.id==pair[0])[0].n
		if pair[0]=="huerto_casa":r.objects=r.objects.filter(func(o):return o.get("action","")!="rest")
		g.content.rooms[pair[0]]=r

func clear_access(p: Vector2i):
	for dy in range(-1,2):
		for dx in range(-1,2):
			var q=p+Vector2i(dx,dy)
			if q.x<=55 or q.x>=g.map[0].size()-1 or q.y<=0 or q.y>=g.map.size()-1:continue
			if g.map[q.y][q.x] in ["#","~","W"]:g.map[q.y][q.x]="."
func region_at(p: Vector2) -> int:
	return 3 if p.x>=92 else (2 if p.x>=74 else (1 if p.x>=56 else 0))
func region_name() -> String:return data.regions[region_at(g.pos)].name
func locked(p: Vector2i) -> bool:
	var r=region_at(Vector2(p))
	return r>0 and g.profile.d.chapter<int(data.regions[r].gate)
func weather_now() -> String:return "Lluvia" if int(g.profile.d.day)%4==3 or int(g.profile.d.day)%7==5 else "Despejado"
func update(delta: float):
	if g.mode!="world" or g.focus_paused:return
	# One in-game minute every 1.5 sec. Clock stops in overlays and when unfocused.
	clock_acc+=delta
	while clock_acc>=1.5:
		clock_acc-=1.5
		g.profile.d.minute=int(g.profile.d.minute)+1
		if g.profile.d.minute>1439:
			g.profile.d.minute=0;g.profile.d.day+=1;g.profile.d.daily={};g.checkpoint()
	var r=region_at(g.pos) if g.room_id.is_empty() else last_region
	if r!=last_region and r>=0:
		last_region=r;g.announce(data.regions[r].name,2.2)
	weather=weather_now()
func time_label() -> String:
	var m=int(g.profile.d.minute)
	return "%02d:%02d"%[m/60,m%60]
func tint() -> Color:
	if not g.room_id.is_empty():return Color.WHITE
	var hour=float(g.profile.d.minute)/60
	var dusk=clampf((hour-17.0)/3,0,1)
	var dawn=clampf((7.0-hour)/3,0,1)
	var n=maxf(dusk,dawn)
	var c=Color.WHITE.lerp(Color(.48,.54,.76),n*.85)
	if weather_now()=="Lluvia":c=c.lerp(Color(.73,.80,.84),.35)
	return c

func world_candidates() -> Array:
	var a=g.plaza.points()
	a.append_array(g.echoes.points())
	for i in range(1,data.regions.size()):
		var r=data.regions[i]
		if g.profile.d.chapter<int(r.gate) and g.profile.d.chapter>=int(data.regions[i-1].gate):
			for y in [14,33]:
				a.append({"kind":"gate","id":str(i),"name":r.name+" · Capítulo "+str(int(r.gate)+1),"p":Vector2(int(r.x)-1,y)})
	for s in data.sites:
		if g.profile.d.chapter>=int(s.gate):
			var label=s.name
			if not g.profile.d.contract.is_empty() and not g.profile.d.contract.get("found",false):label+=" · Buscar "+str(active_quest().get("item","objeto"))
			elif not g.profile.d.expedition.is_empty():label+=" · Examinar"
			elif not g.profile.d.discovered.has(s.id):label+=" · Explorar"
			a.append({"kind":"site","id":s.id,"name":label,"p":Vector2(s.x,s.y)})
	for e in data.encounters:
		if g.profile.d.chapter>=int(e.gate) and not g.profile.d.bosses.has(e.id):
			a.append({"kind":"encounter","id":e.id,"name":e.name,"p":Vector2(e.x,e.y)})
		elif g.profile.d.chapter>=int(e.gate) and g.profile.d.bosses.has(e.id) and int(g.profile.d.trial_days.get(e.id,0))<g.profile.d.day:
			a.append({"kind":"trial","id":e.id,"name":"Revancha · "+e.name,"p":Vector2(e.x,e.y)})
	return a
func active_quest() -> Dictionary:return quest_index.get(g.profile.d.contract.get("id",""),{})
func quest_giver(id: String) -> Dictionary:
	if not g.profile.d.expedition.is_empty():return {}
	var candidates=[]
	for q in data.quests:
		if q.giver==id and int(q.gate)<=g.profile.d.chapter and not g.profile.d.completed.has(q.id):candidates.append(q)
	# Authored one-time quests follow their original narrative order.
	if not candidates.is_empty():return candidates[0]
	if g.profile.d.chapter>=2:
		var done=0
		for v in g.profile.d.errands.values():
			if int(v)==g.profile.d.day:done+=1
		if done<3:
			for q in g.profile.memory.data.errands:
				if q.giver==id and int(q.gate)<=g.profile.d.chapter and int(g.profile.d.errands.get(q.id,0))<g.profile.d.day:candidates.append(q)
	if candidates.is_empty():return {}
	var ranked=g.profile.memory.rank(g.profile.d,candidates.map(func(q):return "encargo_"+q.id))
	for q in candidates:
		if "encargo_"+q.id==ranked[0]:return q
	return candidates[0]
func talk(id: String) -> bool:
	var active=active_quest()
	if not active.is_empty() and active.giver==id:
		if g.profile.d.contract.get("found",false):
			g.open_dialog(id,"¡Encontraste "+active.item.to_lower()+"! Muchas gracias por tu ayuda.","You found the item! Thank you for your help.",["Con mucho gusto.","Hasta luego."],-1,func():complete_quest(active))
		else:
			g.open_dialog(id,active.line,active.en,["¡Ya voy!","Conversar","Hasta luego."],-1,Callable())
			g.dialog["contract_reminder"]=true
			g.dialog.help=g.profile.d.english or g.profile.memory.scaffold(g.profile.d,"encargo_"+active.id)
			if g.dialog.help:g.profile.d.contract.assisted=true
		return true
	var q=quest_giver(id)
	if active.is_empty() and not q.is_empty():
		g.open_dialog(id,q.line,q.en,["Acepto el encargo.","Conversar","Ahora no."],-1,Callable())
		g.dialog["contract_offer"]=q.id
		g.dialog.help=g.profile.d.english or g.profile.memory.scaffold(g.profile.d,"encargo_"+q.id)
		g.dialog.full_help=g.profile.d.english
		return true
	return false
func accept_quest(id: String,assisted:bool=false):
	if not g.profile.d.contract.is_empty() or not g.profile.d.expedition.is_empty() or not quest_index.has(id):return
	var q=quest_index[id]
	if int(q.gate)>g.profile.d.chapter or g.profile.d.completed.has(id) or int(g.profile.d.errands.get(id,0))>=g.profile.d.day:return
	g.profile.d.contract={"id":id,"found":false,"hint":false,"assisted":assisted or g.profile.d.english,"tried":[],"ticket":g.profile.memory.begin(g.profile.d)}
	g.announce("Nuevo encargo: "+q.title,3);g.checkpoint();g.refresh_route()
func complete_quest(q: Dictionary):
	if g.profile.d.completed.has(q.id) or int(g.profile.d.errands.get(q.id,0))==g.profile.d.day or g.profile.d.contract.get("id","")!=q.id or not g.profile.d.contract.get("found",false):return
	if q.get("repeat",false):g.profile.d.errands[q.id]=g.profile.d.day
	else:
		g.profile.d.completed.append(q.id)
		g.profile.d.memories.append(q.item)
	g.profile.d.contract={}
	bond(q.giver,2)
	g.reward(int(q.cash)+int(g.profile.bonus("job"))+mini(10,int(g.profile.d.bonds.get(q.giver,0))),int(q.xp))
	g.checkpoint()
func discover(id: String):
	if not site_index.has(id):return
	var s=site_index[id]
	if not g.profile.d.discovered.has(id):
		g.profile.d.discovered.append(id);g.reward(5,8);g.announce("Descubrimiento: "+s.name,2)
	var q=active_quest()
	if not q.is_empty() and not g.profile.d.contract.get("found",false):
		var a=g.profile.d.contract
		if str(a.get("ticket","")).is_empty():a.ticket=g.profile.memory.begin(g.profile.d)
		if not a.has("tried"):a.tried=[]
		if q.site==id:
			a.found=true
			g.profile.remember("encargo_"+q.id,true,a.get("hint",false) or a.get("assisted",false) or not a.tried.is_empty(),"exploration",a.ticket)
			g.announce("Encontraste: "+q.item+". Regresa con quien te lo pidió.",3);g.sound("ok")
		elif not a.tried.has(id):
			a.tried.append(id)
			# The explicit Buscar action checked a different landmark. Mark
			# assisted/uncertain and recycle the clue, not a punitive XP loss.
			a.assisted=true
			g.profile.remember("encargo_"+q.id,false,true,"exploration",a.ticket)
			g.announce(g.memory_feedback("encargo_"+q.id,"No está aquí. Relee las pistas."),3)
	g.checkpoint();g.refresh_route()

func bond(id: String, amount: int=1):
	g.profile.d.bonds[id]=mini(20,int(g.profile.d.bonds.get(id,0))+amount)
func adaptive_dialogue(id:String)->Dictionary:
	var roles=g.profile.memory.data.roles.get(id,["civic"])
	var rows=g.profile.memory.data.dialogues.filter(func(q):
		if int(q.get("gate",0))>g.profile.d.chapter:return false
		for role in q.roles:
			if role in roles:return true
		return false)
	var keys=rows.map(func(q):return "ambient_"+q.id)
	var ranked=g.profile.memory.rank(g.profile.d,keys)
	if ranked.is_empty():return {}
	# New or overdue language returns naturally. When none is due, allow
	# an ordinary social visit rather than forcing another exercise.
	if g.profile.memory.priority(g.profile.d,ranked[0])<20:return {}
	for q in rows:
		if "ambient_"+q.id==ranked[0]:return q
	return {}
func finish_greeting(id:String):
	if int(g.profile.d.greeted.get(id,0))==g.profile.d.day:return
	g.profile.d.greeted[id]=g.profile.d.day;bond(id)
	if int(g.profile.d.bonds.get(id,0)) in [4,8,12,16,20]:
		g.reward(10,10);g.announce("Amistad más fuerte · "+str(g.profile.d.bonds[id])+"/20")
	g.checkpoint()
func greet(id: String):
	var seen=int(g.profile.d.greeted.get(id,0))
	var rank=int(g.profile.d.bonds.get(id,0))
	if seen!=g.profile.d.day:
		var q=adaptive_dialogue(id)
		if not q.is_empty():
			var row=g.profile.memory.row(g.profile.d,q.concept)
			if q.has("construct") and int(row.stage)>=1 and str(row.last_variant)!="construct_"+q.id and g.journey!=null:
				g.journey.start_puzzle(q,"dialogue",func():finish_greeting(id))
			else:g.open_dialog(id,q.line,q.en,q.choices,0,func():finish_greeting(id),"ambient_"+q.id)
			return
	var rows={
		"boone":["¡Hola, mi amor! ¿Cómo vas?","Hi, love! How are you doing?","Te escuché hablando con todo el barrio. ¡Qué orgullo!","I heard you speaking with the whole neighborhood. I'm so proud!"],
		"bell":["¡Ay, mijo lindo! ¿Ya comió?","Dear, have you eaten?","¡Ay, mijo lindo! Venga, venga, que hay sancocho.","Dear! Come over; there's sancocho."],
		"tate":["¡Buenas! ¿Listo para hoy?","Hello! Ready for today?","¡Buenas! ¿Qué aprendió ayer?","Hello! What did you learn yesterday?"],
		"ruiz":["La paz del Señor, hijo. ¿Cómo está?","The peace of the Lord, my child. How are you?","Ya habla como un costeño, mijo. ¡Dios me lo bendiga!","You already speak like someone from the coast. God bless you!"],
		"marsh":["¡A la orden, mijo! ¿Qué le provoca?","At your service, dear! What would you like?","Ya lo oigo más suelto hablando, mijo. Así se aprende.","You're speaking more freely. That's how you learn."],
		"hayes":["Buenas. ¿Cómo se siente?","Hello. How are you feeling?","Lo vi practicando su español. ¡Muy bien, mijo!","I saw you practicing Spanish. Very good!"],
		"vega":["¡Ey, primo! ¿Qué hubo? ¿Todo bacano?","Hey, cousin! What's up? Everything good?","¡Ajá, primo! ¿Y entonces?","Hey, cousin! So, what's up?"],
		"kennel":["¡Hola! ¿Viste los perritos?","Hi! Did you see the puppies?","¡Hola! ¿Qué más? Los perritos te extrañaron.","Hi! What's up? The puppies missed you."],
		"ct_palenquera":["¡Mango, piña, patilla! ¡A la orden, mi amor!","Mango, pineapple, watermelon! At your service, dear!","Yo vengo de San Basilio de Palenque. Allá también hablamos palenquero, mi amor.","I'm from San Basilio de Palenque. We also speak Palenquero there."],
		"ct_guia":["¡Buenas, mi amor! Cada caja dice lo que trae. Mire bien antes de comprar.","Hello! Each box says what's inside. Look carefully before buying.","¡Listo! Te voy a mostrar mis rincones favoritos.","All right! I'll show you my favorite spots."]}
	var r=rows.get(id,["¿Qué más, mi llave? ¿Todo bien?","What's up, friend? Everything good?","¡Ey, mi llave! Ya te salen las palabras solas.","Hey, friend! The words come naturally now."])
	var i=2 if rank>=4 else 0
	g.open_dialog(id,r[i],r[i+1],["¡Muy bien, gracias!","Hasta luego."],-1,func():finish_greeting(id))
func route_goal() -> Vector2:
	var q=active_quest()
	if q.is_empty():return Vector2(-999,-999)
	if g.profile.d.contract.get("found",false):return g.npc_position(q.giver)
	if g.profile.d.contract.get("hint",false):
		var s=site_index[q.site];return Vector2(s.x,s.y)
	return Vector2(-999,-999)

func open_contracts():
	if g.profile.d.english and not g.profile.d.contract.is_empty():g.profile.d.contract.assisted=true;g.checkpoint()
	g.mode="contracts";g.selected=0
func contract_action(i: int):
	var q=active_quest()
	if i==0:
		if q.is_empty():g.announce("Habla con los vecinos marcados con !",2);g.close_overlay()
		else:
			g.profile.d.contract.hint=true;g.profile.d.contract.assisted=true;g.route_on=true;g.close_overlay();g.refresh_route();g.checkpoint()
	elif i==1:
		g.mode="map";g.selected=0
	elif i==2 and not q.is_empty():
		g.profile.d.contract={};g.close_overlay();g.checkpoint();g.refresh_route()
func skills_points() -> int:return maxi(0,mini(12,1+int(g.profile.d.xp)/100)-int(g.profile.d.skills.get("explorer",0))-int(g.profile.d.skills.get("speaker",0))-int(g.profile.d.skills.get("guardian",0)))
func train(i: int) -> bool:
	var id=["explorer","speaker","guardian"][i]
	if skills_points()<1 or int(g.profile.d.skills.get(id,0))>=4:return false
	g.profile.d.skills[id]=int(g.profile.d.skills.get(id,0))+1
	g.checkpoint();g.sound("ok");return true

func review_queue() -> Array:
	var due=[]
	var fresh=[]
	var ready=[]
	for c in cards:
		var r=g.profile.d.learn.get(c.id,{})
		if r.is_empty():fresh.append(c)
		elif int(r.get("due_day",0))<=g.profile.d.day or int(r.get("due_at",0))<=int(Time.get_unix_time_from_system()):due.append(c)
		else:ready.append(c)
	due.sort_custom(func(a,b):
		var ra=g.profile.d.learn[a.id];var rb=g.profile.d.learn[b.id]
		return int(ra.get("stage",0))*100000+int(ra.get("due_day",0))<int(rb.get("stage",0))*100000+int(rb.get("due_day",0)))
	fresh.shuffle();ready.shuffle()
	fresh.sort_custom(func(a,b):return g.profile.memory.priority(g.profile.d,a.id)>g.profile.memory.priority(g.profile.d,b.id))
	ready.sort_custom(func(a,b):return g.profile.memory.priority(g.profile.d,a.id)>g.profile.memory.priority(g.profile.d,b.id))
	var out=due+fresh+ready
	return out.slice(0,mini(5,out.size()))
func options(c: Dictionary) -> Array:
	var same=cards.filter(func(a):return a.topic==c.topic and a.id!=c.id)
	same.shuffle()
	var opts=[c.line]
	for i in range(mini(2,same.size())):opts.append(same[i].line)
	opts.shuffle();return opts
func review_record(id: String, good: bool, assisted: bool,ticket:String=""):
	var row=g.profile.d.learn.get(id,{})
	var was_due=row.is_empty() or int(row.get("due_day",0))<=g.profile.d.day or int(row.get("due_at",0))<=int(Time.get_unix_time_from_system())
	g.profile.remember(id,good,assisted,"review",ticket)
	row=g.profile.d.learn[id]
	var stage=int(row.get("stage",0))
	if not good:
		stage=0;row.lapses=int(row.get("lapses",0))+1
	elif assisted:stage=maxi(0,stage-1)
	elif was_due:stage=mini(5,stage+1)
	var interval=[0,1,2,4,7,14][stage]
	row.stage=stage
	if not good or assisted or was_due:
		row.due_day=g.profile.d.day+interval;row.due_at=int(Time.get_unix_time_from_system())+interval*86400
	g.profile.d.learn[id]=row
func learning_stats() -> Dictionary:
	var stats={"seen":0,"mastered":0,"due":0,"cold":0}
	for c in cards:
		var row=g.profile.d.learn.get(c.id,{})
		if row.is_empty():continue
		stats.seen+=1;stats.cold+=int(row.get("cold",0))
		if int(row.get("stage",0))>=4:stats.mastered+=1
		if int(row.get("due_day",0))<=g.profile.d.day or int(row.get("due_at",0))<=int(Time.get_unix_time_from_system()):stats.due+=1
	return stats
func plot_action(i: int):
	if i<0 or i>=4:return
	var p=g.profile.d.plots[i]
	menu={"idx":i,"options":[],"labels":[]}
	if p.is_empty():
		for n in range(CROPS.size()):
			menu.options.append(n);menu.labels.append("Sembrar "+CROPS[n]+" · $5")
	elif int(p.get("water",0))>=2 and int(p.get("last",0))<g.profile.d.day:
		menu.options=["harvest"];menu.labels=["Cosechar "+CROPS[int(p.crop)]]
	elif int(p.get("last",0))<g.profile.d.day:
		menu.options=["water"];menu.labels=["Regar "+CROPS[int(p.crop)]]
	else:
		menu.options=[];menu.labels=[]
	g.mode="farm";g.selected=0
func farm_action(i: int):
	if i<0 or i>=menu.options.size():return
	var ix=int(menu.idx);var action=menu.options[i];var p=g.profile.d.plots[ix]
	if action is int:
		if g.profile.d.cash<5 or not p.is_empty():g.announce("Necesitas 5 pesos.");return
		g.profile.d.cash-=5;g.profile.d.plots[ix]={"crop":action,"water":1,"last":g.profile.d.day}
		g.announce("Sembraste "+CROPS[action]+". Riega mañana.");g.profile.memory.expose(g.profile.d,"farm_plant","home")
	elif action=="water" and not p.is_empty() and int(p.last)<g.profile.d.day:
		p.water=mini(2,int(p.water)+1);p.last=g.profile.d.day;g.announce("Regaste "+CROPS[int(p.crop)]+".");g.profile.memory.expose(g.profile.d,"farm_water","home")
	elif action=="harvest" and not p.is_empty() and int(p.water)>=2 and int(p.last)<g.profile.d.day:
		var k=CROPS[int(p.crop)];var amount=2+int(g.profile.bonus("crop"))
		g.profile.d.crops[k]=int(g.profile.d.crops.get(k,0))+amount;g.profile.d.plots[ix]={}
		g.profile.memory.expose(g.profile.d,"farm_harvest","home");g.reward(0,12);g.announce("Cosecha: "+str(amount)+" × "+k)
	g.checkpoint();g.close_overlay()
func sell():
	var cash=0
	for i in range(CROPS.size()):
		cash+=int(g.profile.d.crops.get(CROPS[i],0))*SELL[i]
	if cash<=0:g.announce("Todavía no tienes cosecha.");return
	g.profile.d.crops={};g.reward(cash,5);g.checkpoint()
func cook():
	if int(g.profile.d.crops.get("maíz",0))<1 or int(g.profile.d.crops.get("tomate",0))<1:g.announce("Necesitas maíz y tomate de tu huerto.");return
	g.profile.d.crops["maíz"]-=1;g.profile.d.crops["tomate"]-=1
	g.profile.d.meal=mini(30,9+int(g.profile.bonus("meal")));g.reward(0,8);g.announce("¡Comida del huerto! +%d PV"%g.profile.d.meal);g.checkpoint()
