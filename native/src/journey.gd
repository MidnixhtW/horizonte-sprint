extends RefCounted
# Expedition state is checkpointed independently of any overlay. A landmark
# clue and a physical search have separate recall tickets. The sentence practice is a
# pick from three lines on A, B and X; nobody types or builds a line from tiles.
const Pick=preload("res://src/pick.gd")
var g
var routes:Array
var route_index={}
var by_concept={}
var puzzle={}
var finished_message=""
var suggested_route=""
func offer_route()->bool:
	if active().is_empty() or g.profile.d.expedition.hint:return false
	open()
	g.selected=1
	return true
func _init(game):
	g=game
	routes=g.content.read_json("expeditions",[])
	for r in routes:route_index[r.id]=r
	for q in g.profile.memory.data.dialogues:
		if q.has("construct"):by_concept[q.concept]=q
func active()->Dictionary:
	return route_index.get(g.profile.d.expedition.get("id",""),{})
func step()->Dictionary:
	var r=active()
	if r.is_empty():return {}
	var i=int(g.profile.d.expedition.get("step",0))
	return r.steps[i] if i>=0 and i<r.steps.size() else {}
func available(r:Dictionary)->bool:
	return g.profile.d.chapter>=int(r.gate) and int(g.profile.d.expedition_days.get(r.id,0))<g.profile.d.day
func open():
	g.guide_activity("explore")
	suggested_route=""
	var candidates=[]
	if active().is_empty():
		for r in routes:
			if available(r):candidates.append({"id":r.id,"completed":r.id in g.profile.d.expedition_badges})
	suggested_route=preload("res://src/local_guides.gd").route_suggestion(g.profile.d.guides,candidates)
	g.mode="expedition";g.selected=0;g.input_delay=.1
	for i in range(routes.size()):
		if routes[i].id==suggested_route:g.selected=i;break
func start(id:String)->bool:
	if not route_index.has(id) or not active().is_empty() or not g.profile.d.contract.is_empty():return false
	var r=route_index[id]
	if not available(r):return false
	preload("res://src/local_guides.gd").route_started(g.profile.d.guides,id)
	g.profile.d.expedition={"id":id,"step":0,"clue_ticket":g.profile.memory.begin(g.profile.d),"build_ticket":"","hint":false,"assisted":false,"wrong_sites":[],"found":false,"build_help":false,"build_wrong":false,"clean":0}
	g.close_overlay();g.checkpoint();g.refresh_route()
	g.announce("Expedición: "+r.name,3)
	return true
func hint():
	if active().is_empty():return
	g.profile.d.expedition.hint=true;g.profile.d.expedition.assisted=true
	g.route_on=true;g.checkpoint();g.refresh_route()
const SIDES=[Vector2(-1,-1),Vector2(1,-1),Vector2(1,1),Vector2(-1,1)]
func origin()->Vector2:
	var site=g.living.site_index[step().site]
	return Vector2(site.x,site.y)
func searching()->bool:
	return g.profile.d.expedition.get("found",false) and not step().is_empty()
func clue()->Dictionary:
	var st=step()
	if not searching():return st
	return {"line":st.search,"en":st.translation}
func cache_pos()->Vector2:
	return origin()+SIDES[int(step().side)]
func goal()->Vector2:
	if step().is_empty() or not g.profile.d.expedition.hint:return Vector2(-999,-999)
	return cache_pos() if searching() else origin()
func search():
	if not searching():return
	var a=g.profile.d.expedition
	var st=step()
	var good=g.pos.round()==cache_pos()
	if a.build_ticket.is_empty():a.build_ticket=g.profile.memory.begin(g.profile.d)
	g.profile.remember("search_"+st.site,good,a.hint or a.build_wrong or a.build_help or g.profile.d.english,"exploration",a.build_ticket)
	if not good:
		a.build_wrong=true
		g.sound("no")
		g.announce(["Mira arriba, al norte.","Mira a la derecha.","Mira abajo, al sur.","Mira a la izquierda."][int(st.side)])
		g.checkpoint()
		return
	g.sound("ok")
	g.pulse(.3,.5,.15)
	advance()
	g.announce(st.result,4,finished_message)
func menu_action(i:int):
	if active().is_empty():
		if i>=0 and i<routes.size():
			if not start(routes[i].id):g.announce("Termina el encargo activo o vuelve otro día.")
		return
	match i:
		0:g.close_overlay()
		1:hint();g.close_overlay();g.refresh_route()
		2:g.profile.d.expedition={};g.close_overlay();g.checkpoint();g.refresh_route()
func visit(id:String):
	var st=step()
	if st.is_empty():return
	var a=g.profile.d.expedition
	if str(a.clue_ticket).is_empty():a.clue_ticket=g.profile.memory.begin(g.profile.d)
	if st.site!=id:
		if not a.found and not a.wrong_sites.has(id):
			a.wrong_sites.append(id);a.assisted=true
			g.profile.remember(st.clue_key,false,true,"exploration",a.clue_ticket)
			g.announce("No es aquí. Lee la pista de la expedición.");g.checkpoint()
		return
	if not a.found:
		g.profile.remember(st.clue_key,true,a.assisted or a.hint or g.profile.d.english,"exploration",a.clue_ticket)
		a.found=true
		a.build_ticket=g.profile.memory.begin(g.profile.d)
		g.checkpoint()
	g.refresh_route()
	g.announce("Busca en los círculos con A. RT para ver la pista.",3)
func advance():
	var a=g.profile.d.expedition
	var r=active()
	if r.is_empty() or not a.found:return
	if not a.assisted and not a.hint and not a.build_help and not a.build_wrong and not g.profile.d.english:a.clean+=1
	a.step+=1
	finished_message=""
	if int(a.step)>=r.steps.size():
		var clean=int(a.clean)
		var first=not g.profile.d.expedition_badges.has(r.id)
		g.profile.d.expedition_days[r.id]=g.profile.d.day
		if first:g.profile.d.expedition_badges.append(r.id)
		g.profile.d.expedition={}
		var bonus=clean*(12 if first else 4)
		var xp=int(r.xp) if first else 25+clean*5
		g.reward(int(r.cash)+bonus,xp)
		finished_message=("Medalla · "+r.badge if first else "Ruta repetida")+"   $%d + $%d   ·   %d EXP"%[int(r.cash),bonus,xp]
	else:
		a.clue_ticket=g.profile.memory.begin(g.profile.d);a.build_ticket=""
		a.hint=false;a.assisted=false;a.wrong_sites=[];a.found=false;a.build_help=false;a.build_wrong=false
		g.announce("¡Sello conseguido! Sigue la siguiente pista.",3)
	g.checkpoint();g.refresh_route()
func choose_puzzle()->Dictionary:
	var eligible=[]
	for q in by_concept.values():
		if int(q.gate)<=g.profile.d.chapter:eligible.append("construct_"+q.id)
	var ranked=g.profile.memory.rank(g.profile.d,eligible)
	# Revisit a previously self-rated response when its interval has elapsed.
	var recall=preload("res://src/recall.gd")
	var now=g.profile.memory.clock_now()
	for key in ranked:
		var id=str(key).substr(10)
		if recall.is_due(g.profile.d.recall,"say_"+id,now):
			return by_concept.get(id,{})
	var guides=preload("res://src/local_guides.gd")
	var best="";var score=-INF
	for key in ranked.slice(0,8):
		var id=str(key).substr(10)
		var value=g.profile.memory.priority(g.profile.d,str(key))+4.0*guides.focus(g.profile.d.guides,id)
		if value>score:score=value;best=id
	return by_concept.get(best,{})
func open_practice():
	g.guide_activity("practice")
	var q=choose_puzzle()
	if q.is_empty():g.announce("Todavía no hay frases.");return
	start_puzzle(q,"review",Callable())
func start_puzzle(q:Dictionary,context:String,callback:Callable,ticket:String="",help:bool=false,wrong:bool=false):
	puzzle={"q":q,"options":Pick.deal(q.choices),"tried":[],"context":context,"callback":callback,"ticket":g.profile.memory.begin(g.profile.d) if ticket.is_empty() else ticket,"help":help or g.profile.d.english,"wrong":wrong}
	g.mode="construct";g.selected=0;g.input_delay=.1
	g.last_voice=""
	if not puzzle.help and not puzzle.wrong:
		g.begin_recall("say_"+str(q.id),"say",str(q.line),str(q.en),str(q.construct.sentence),str(q.construct.en))
func sync_route_help():
	if puzzle.context=="exploration" and not active().is_empty():
		g.profile.d.expedition.build_help=puzzle.help;g.profile.d.expedition.build_wrong=puzzle.wrong
		g.checkpoint()
func input(action:String):
	if puzzle.is_empty():g.close_overlay();return
	var n=Pick.slot(action)
	if n>=0:pick(n);return
	match action:
		"hz_y":
			puzzle.help=true;sync_route_help()
			g.speak(puzzle.q.construct.sentence)
		"hz_menu":g.close_overlay()
# One pick is graded once per ticket; a wrong card dims and the retry is not recall.
func pick(i:int):
	if i<0 or i>=puzzle.options.size() or i in puzzle.tried:return
	var good=puzzle.options[i]==puzzle.q.construct.sentence
	var helped=puzzle.help or puzzle.wrong
	g.profile.remember("construct_"+puzzle.q.id,good,helped,puzzle.context,puzzle.ticket,0 if helped else puzzle.options.size())
	if not good:
		puzzle.wrong=true;puzzle.tried.append(i);sync_route_help();g.checkpoint()
		g.announce("Casi. Y para oírla, luego elige otra.",3);g.sound("no")
		return
	var cb=puzzle.callback
	g.speak(puzzle.q.construct.sentence)
	g.close_overlay();puzzle={}
	if cb.is_valid():cb.call()
	if not cb.is_valid():g.announce("¡Muy bien! "+("Con ayuda" if helped else "Sin ayuda"),2)
	g.checkpoint()
