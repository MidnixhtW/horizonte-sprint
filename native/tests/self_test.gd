extends RefCounted
var checks=0
var failures=0
var g
func check(ok: bool, detail: String):
	checks+=1
	if not ok:
		failures+=1
		push_error("FAIL: "+detail)
	return ok

func reach(kind: String,id: String,point: Vector2) -> bool:
	var options=[]
	for dy in range(-2,3):
		for dx in range(-2,3):
			var p=Vector2i(point.round())+Vector2i(dx,dy)
			if g.blocked(p):continue
			var saved=g.pos;g.pos=Vector2(p)
			var n=g.nearest();g.pos=saved
			if n.get("kind","")==kind and str(n.get("id",""))==id:options.append(p)
	options.sort_custom(func(a,b):return Vector2(a).distance_to(g.pos)<Vector2(b).distance_to(g.pos))
	for p in options:
		var start=Vector2i(g.pos.round())
		var route=g.pathfind(start,p,g.room_id)
		if route.is_empty() and (start-p).length()>1:continue
		# Pathfinding returns a cell adjacent to the endpoint.
		var previous=g.pos
		var valid=true
		for cell in route:
			var delta=Vector2(cell)-g.pos
			if delta.length()>1.01:valid=false;break
			g.move_grid(delta)
			if g.pos.distance_to(Vector2(cell))>.01:valid=false;break
		if not valid:g.pos=previous;continue
		if g.pos.distance_to(Vector2(p))<=1.01:g.move_grid(Vector2(p)-g.pos)
		var n=g.nearest()
		if n.get("kind","")==kind and str(n.get("id",""))==id:return true
	return false

func npc(id: String,answer: int):
	if not check(reach("npc",id,g.npc_position(id)),"reachable NPC "+id):return
	g.interact()
	if check(g.mode=="dialog","dialogue "+id):
		g.choose_dialog(g.dialog.correct if g.dialog.correct>=0 else answer)
func obj(action: String):
	for o in g.room_data.objects:
		if o.get("action","")==action:
			var center=Vector2(o.x,o.y)+Vector2(float(o.get("w",1))-1,float(o.get("h",1))-1)/2
			if check(reach("object",action,center),"reachable room action "+action):
				g.interact()
			return
	check(false,"room object exists "+action)
func job_orders():
	if not check(not g.job.is_empty(),"active job"):return
	var order_count=g.job.orders.size()
	obj("deliver")
	check(not g.job.is_empty() and g.job.index==0 and g.job.wrong,"wrong order rejected")
	for j in range(order_count):
		if g.job.is_empty():check(false,"job ended early");return
		var required=g.current_order().items.duplicate()
		for item in required:obj("pick:"+item)
		if not check(g.job.tray.size()==required.size(),"correct ingredients collected"):return
		obj("deliver")
	check(g.job.is_empty() and g.room_id=="","job ends outdoors")

func fight(peace: bool):
	for i in range(40):
		if g.combat.finished:break
		g.cooldown=0
		var a="hz_b" if g.combat.intent=="charge" else ("hz_x" if g.combat.intent=="guard" else ("hz_y" if peace else "hz_a"))
		g.battle_input(a)
	check(g.combat.finished and g.combat.hp>0,"guardian won")
	check(g.profile.d.outcome==("peace" if peace else "victory"),"correct guardian outcome")
	g.cooldown=0;g.battle_input("hz_a")
	check(g.mode=="world","combat returns to world")

func pad(index:int):
	g.input_delay=0
	var e=InputEventJoypadButton.new();e.button_index=index;e.pressed=true;e.device=0
	g._input(e)

func trigger(axis:int):
	g.input_delay=0
	var e=InputEventJoypadMotion.new();e.axis=axis;e.axis_value=0.0;e.device=0
	g._input(e);e.axis_value=1.0;g._input(e);e.axis_value=0;g._input(e)

func build_pad():
	var tiles=g.journey.puzzle.q.construct.tiles.duplicate()
	for tile in tiles:
		var target=g.journey.puzzle.tiles.find(tile)
		while g.selected!=target:pad(JOY_BUTTON_DPAD_RIGHT)
		pad(JOY_BUTTON_A)
	pad(JOY_BUTTON_X)

func run(game):
	g=game
	print("TEST: native campaign")
	await g.get_tree().process_frame
	check(g.profile.d.chapter==0,"fresh chapter")
	check(reach("npc","boone",g.npc_position("boone")),"opening NPC reachable")
	g.interact()
	if not check(g.mode=="dialog","opening dialogue"):g.get_tree().quit(1);return
	pad(JOY_BUTTON_B);check(g.profile.d.chapter==0,"closing invitation cannot advance")
	g.talk("boone");g.choose_dialog(2)
	check(g.mode=="farol","first invitation starts the guided run")
	pad(JOY_BUTTON_B)
	check(g.profile.d.storm and g.profile.d.trail_id==2,"third trail selection")
	# Recreate a pre-storm save without new fields to exercise both legacy shifts.
	var legacy=g.profile.d.duplicate(true)
	legacy.erase("storm");legacy.erase("trail_id")
	g.profile.d=g.profile.normalise(legacy)
	check(not g.profile.d.storm and g.profile.d.chapter==1,"old chapter 1 resumes")
	npc("marsh",0);job_orders()
	check(g.profile.d.chapter==2,"chapter 2")
	npc("vet",0);check(g.profile.d.chapter==3,"chapter 3")
	if check(reach("lantern","story",Vector2(g.lantern_pos)),"lost lantern reachable"):g.interact()
	check(g.profile.d.chapter==4,"chapter 4")
	npc("vega",0);job_orders()
	check(g.profile.d.chapter==5,"chapter 5")
	for id in ["rivera","bell"]:npc(id,1)
	check(g.profile.d.chapter==5 and g.objective()=="Llama a Baye" and g.target_location().x==-999,"last witness is a phone call")
	check(not g.npcs.any(func(n):return n.id in ["okafor","lee","torres"]),"family never on the map")
	pad(JOY_BUTTON_Y);check(g.mode=="journal" and g.selected==10,"journal points at the call")
	pad(JOY_BUTTON_A);check(g.mode=="family" and g.family.people[g.selected].id=="baye","family screen points at Baye")
	pad(JOY_BUTTON_A);check(g.mode=="dialog" and g.dialog.name=="Baye","call connects")
	pad(JOY_BUTTON_B);check(g.mode=="world" and not g.profile.d.clues.has("okafor"),"hanging up gives no clue")
	g.family.dial("baye")
	for i in range(2):
		g.choose_dialog((g.dialog.correct+1)%3);check(g.dialog.wrong,"wrong reply stays on the line")
		g.choose_dialog(g.dialog.correct)
	check(g.profile.d.chapter==6 and g.profile.d.clues.size()==3,"three witnesses")
	npc("ruiz",0);check(g.profile.d.chapter==7,"chapter 7")
	npc("rivera",0)
	if not check(g.mode=="combat","guardian accessible"):g.get_tree().quit(1);return
	await g.get_tree().process_frame
	fight(true);check(g.profile.d.chapter==8,"chapter 8")
	check(reach("npc","boone",g.npc_position("boone")),"reach Emily")
	g.interact()
	preload("res://tests/voices_test.gd").new().ending(self,true)
	check(g.profile.d.chapter==9,"campaign completion")
	check(g.mode=="festival" and g.profile.d.promise=="juntos","shared lantern ending")
	await g.get_tree().process_frame
	pad(JOY_BUTTON_B)
	var completed=g.profile.d.duplicate(true)

	print("TEST: defeat, retry, and alternate battle")
	g.profile.d.chapter=7;g.start_battle(true)
	for i in range(8):
		if g.combat.finished:break
		g.battle_turn("invalid")
	check(g.combat.finished and g.combat.hp==0,"defeat reachable")
	g.cooldown=0;g.battle_input("hz_a")
	check(not g.combat.finished and g.combat.hp>0,"retry")
	fight(false);check(g.profile.d.chapter==8,"alternate victory advances")
	g.profile.d=completed.duplicate(true)
	g.start_cafe(false);job_orders()
	check(int(g.profile.d.daily.get("cafe",0))==g.profile.d.day,"daily mission recorded")
	g.start_cafe(false);check(g.job.is_empty(),"no duplicate daily payout")

	print("TEST: shop and upgrades")
	g.profile.d.cash=0
	check(not g.profile.buy("dog","buy").ok and g.profile.d.cash==0,"insufficient cash")
	g.profile.d.cash=100000
	for item in g.content.catalog:
		if not g.profile.d.owned.has(item.id):check(g.profile.buy(item.id,"buy").ok,"buy "+item.id)
		for i in range(1,int(item.get("level",1))):check(g.profile.buy(item.id,"upgrade").ok,"upgrade "+item.id)
		check(g.profile.level(item.id)==int(item.get("level",1)),"maximum "+item.id)
		check(not g.profile.buy(item.id,"buy").ok,"no duplicate purchase "+item.id)
		check(not g.profile.buy(item.id,"upgrade").ok,"no upgrade above cap "+item.id)
		check(g.content.shop_icon(item)!=null,"shop artwork "+item.id)
	check(g.profile.buy("dog","equip").ok and g.profile.d.pet=="dog","equip companion")
	check(g.profile.buy("sombrero","remove").ok and g.profile.d.hat=="","remove hat")
	g.open_shop(1);await g.get_tree().process_frame
	g.shop_input("hz_a");await g.get_tree().process_frame
	check(g.shop_detail,"controller shop detail")
	g.shop_input("hz_b");g.shop_input("hz_b")
	g.start_care();await g.get_tree().process_frame
	for i in range(3):g.care_answer(g.care.order.find(0))
	check(g.profile.d.care_day==g.profile.d.day,"care completion")
	g.start_care();check(g.mode=="world","care once a day")
	g.open_review();await g.get_tree().process_frame
	for i in range(g.review.queue.size()):g.review_answer(g.review.options.find(g.review.q.line))
	check(g.mode=="world" and g.profile.d.learn.size()>10,"review and learning history")
	g.cook();g.choose_dialog(g.dialog.correct if g.dialog.correct>=0 else 0);check(g.profile.d.meal>=4,"meal combat bonus")
	var day=g.profile.d.day;g.rest();check(g.profile.d.day==day+1 and g.profile.d.daily.is_empty(),"new day")
	g.open_settings();await g.get_tree().process_frame
	g.setting(5);check(Engine.max_fps==40,"40 FPS cap setting");g.setting(5);g.close_overlay()

	print("TEST: rooms, sprites, audio and controller input")
	for id in g.content.rooms:
		g.enter_room(id)
		check(g.room_id==id and not g.blocked(Vector2i(g.pos.round())),"safe interior "+id)
		await g.get_tree().process_frame
		g.leave_room()
		check(g.room_id=="","exit "+id)
	for sheet in g.content.atlas:
		var tex=g.content.texture(sheet)
		if not check(tex!=null,"decode sheet "+sheet):continue
		for id in g.content.atlas[sheet].rects:
			var rect=g.content.rect(sheet,id)
			check(rect.position.x>=0 and rect.position.y>=0 and rect.end.x<=tex.get_width()+1 and rect.end.y<=tex.get_height()+1 and rect.size.x>0 and rect.size.y>0,"valid region "+sheet+":"+id)
	for item in g.content.catalog:
		if item.cat=="fits" and not item.has("slot"):
			for direction in range(4):
				for frame in range(4):check(g.content.character("hero",direction,frame,item.id)!=null,"hero frame "+item.id)
	for line in g.content.voices:
		var v=g.content.voices[line]
		check(FileAccess.file_exists("res://assets/audio/"+str(v[0])),"voice file")
	var voice_sample=g.content.voices.values()[0]
	check(AudioStreamMP3.load_from_file("res://assets/audio/"+str(voice_sample[0]))!=null,"voice decodes")
	check(AudioStreamMP3.load_from_file("res://assets/audio/music_town.mp3")!=null,"music decodes")
	check(InputMap.has_action("hz_a") and InputMap.action_get_events("hz_a").size()>=2,"controller/input map")
	g.open_journal();await g.get_tree().process_frame;g.close_overlay()

	print("TEST: save / backup / legacy migration")
	var pf=load("res://src/profile.gd").new(g.content,true)
	pf.tests=false
	pf.save_path="user://native_selftest_%d.json"%Time.get_ticks_msec()
	var savefile=pf.save_path
	pf.d.cash=171
	check(pf.save(),"create save")
	pf.d.cash=252
	check(pf.save(),"atomic replace")
	pf.d.cash=0;pf.load_profile()
	check(pf.d.cash==252,"reload latest")
	var f=FileAccess.open(savefile,FileAccess.WRITE);f.store_string("broken");f.close()
	pf.load_profile();check(pf.d.cash==171,"recover backup")
	var old=savefile+".legacy"
	f=FileAccess.open(old,FileAccess.WRITE);f.store_string(JSON.stringify({"cash":777,"xp":90,"vida":{"step":5,"day":3,"clues":["okafor"]},"comercio":{"owned":["dog","hoodie"],"pet":"dog","levels":{"dog":2}}}));f.close()
	check(pf.import_legacy(old) and pf.d.cash==777 and pf.d.chapter==5 and pf.d.pet=="dog" and pf.level("dog")==2,"legacy import")
	pf.d.chapter=1;pf.d.activity={"kind":"cafe","story":true,"index":1,"orders":[0,1,3],"tray":["tinto"],"cash":10}
	check(pf.save(),"persist partial job");pf.load_profile()
	check(pf.d.activity.get("index",-1)==1 and pf.d.activity.get("tray",[])==["tinto"],"resume partial job")
	for file in [savefile,savefile+".bak",savefile+".tmp",old]:
		if FileAccess.file_exists(file):DirAccess.remove_absolute(ProjectSettings.globalize_path(file))
	print("TEST: expanded districts and all side contracts")
	g.profile.d=g.profile.fresh()
	g.profile.d.cash=5000
	g.profile.d.chapter=0
	check(g.blocked(Vector2i(56,14),"") and g.blocked(Vector2i(74,14),"") and g.blocked(Vector2i(92,14),""),"chapter gates locked")
	for r in g.living.data.regions:
		g.profile.d.chapter=int(r.gate)
		check(not g.blocked(Vector2i(int(r.x)+1 if int(r.x)>0 else 17,14),""),"district gate unlock "+r.name)
	# Walk to each quest giver and its exact location at the earliest allowed chapter.
	for q in g.living.data.quests:
		g.profile.d.chapter=int(q.gate)
		g.profile.d.contract={}
		g.pos=Vector2(17,21)
		if check(reach("npc",q.giver,g.npc_position(q.giver)),"contract giver "+q.id):
			g.interact()
			if check(g.mode=="dialog" and g.dialog.get("contract_offer","")==q.id,"contract offer "+q.id):
				g.choose_dialog(0)
		if not check(g.profile.d.contract.get("id","")==q.id,"contract accepted "+q.id):continue
		var site=g.living.site_index[q.site]
		check(g.target_location().x==-999,"no automatic answer marker "+q.id)
		g.living.contract_action(0)
		check(g.target_location()==Vector2(site.x,site.y),"optional contract hint "+q.id)
		if check(reach("site",q.site,Vector2(site.x,site.y)),"quest location accessible "+q.id):
			g.interact()
		if not check(g.profile.d.contract.get("found",false),"item retrieved "+q.id):continue
		if check(reach("npc",q.giver,g.npc_position(q.giver)),"contract return trip "+q.id):
			g.interact()
			if g.mode=="dialog":g.choose_dialog(0)
		check(g.profile.d.completed.has(q.id) and g.profile.d.contract.is_empty(),"quest completion "+q.id)
		var cash=g.profile.d.cash
		g.living.complete_quest(q)
		check(g.profile.d.cash==cash,"no duplicate contract reward "+q.id)
	check(g.profile.d.completed.size()==g.living.data.quests.size(),"all contracts completed")

	print("TEST: expansion bosses, skill progression, farm")
	g.profile.d.chapter=9
	for e in g.living.data.encounters:
		g.pos=Vector2(17,21)
		if check(reach("encounter",e.id,Vector2(e.x,e.y)),"reachable encounter "+e.id):
			g.interact()
		if not check(g.mode=="combat" and g.combat.encounter==e.id,"start encounter "+e.id):continue
		for turn in range(45):
			if g.combat.finished:break
			var intent=g.combat.intent
			var action="dodge" if intent in ["charge","sweep"] else ("focus" if intent in ["guard","feint"] else ("parley" if e.id=="sendero" else "strike"))
			g.battle_turn(action)
		check(g.combat.finished and g.combat.hp>0 and g.profile.d.bosses.has(e.id),"expanded boss resolved "+e.id)
		if g.combat.finished:
			g.cooldown=0;g.battle_input("hz_a")
		else:g.close_overlay()
		var cash=g.profile.d.cash
		g.start_battle(false,e.id)
		check(g.mode=="world" and g.profile.d.cash==cash,"boss once-only "+e.id)
	g.profile.d.xp=5000
	for i in range(3):
		for k in range(4):check(g.living.train(i),"skill tier "+str(i)+":"+str(k))
		check(not g.living.train(i),"skill cap "+str(i))
	check(g.living.skills_points()==0,"all 12 skill points spent")
	g.enter_room("farm")
	for i in range(2):
		if check(g.room_id=="farm","farm room"):
			obj("plot:"+str(i))
			if check(g.mode=="farm","farm menu"):g.living.farm_action(i)
	check(not g.profile.d.plots[0].is_empty() and not g.profile.d.plots[1].is_empty(),"two crops planted")
	g.rest()
	for i in range(2):
		obj("plot:"+str(i));g.living.farm_action(0)
	check(g.profile.d.plots[0].get("water",0)==2,"second watering")
	g.rest()
	for i in range(2):
		obj("plot:"+str(i));g.living.farm_action(0)
	check(int(g.profile.d.crops.get("maíz",0))>=2 and int(g.profile.d.crops.get("tomate",0))>=2,"crop yields")
	g.living.cook()
	check(g.profile.d.meal>=9 and g.profile.d.crops["maíz"]>=1,"harvest meal")
	var farm_cash=g.profile.d.cash;g.living.sell()
	check(g.profile.d.cash>farm_cash and g.profile.d.crops.is_empty(),"sell excess harvest")
	g.leave_room()

	print("TEST: spaced repetition and all 92 recorded phrases")
	for c in g.living.cards:
		check(g.content.voices.has(c.line),"recorded learning card "+c.id)
		var opts=g.living.options(c)
		check(opts.size()==3 and opts.count(c.line)==1 and opts[0]!=opts[1] and opts[1]!=opts[2] and opts[0]!=opts[2],"plausible unique options "+c.id)
	var id=g.living.cards[0].id
	g.profile.d.learn.erase(id)
	g.living.review_record(id,true,false)
	check(g.profile.d.learn[id].stage==1 and g.profile.d.learn[id].due_day==g.profile.d.day+1,"initial recall schedules next day")
	g.living.review_record(id,true,false)
	check(g.profile.d.learn[id].stage==1,"same session cannot grind mastery")
	g.profile.d.day+=1
	g.living.review_record(id,true,false)
	check(g.profile.d.learn[id].stage==2,"due independent recall advances")
	g.living.review_record(id,false,false)
	check(g.profile.d.learn[id].stage==0 and g.profile.d.learn[id].lapses==1,"missed phrase becomes due")
	var queue=g.living.review_queue()
	check(queue.size()==5 and queue[0].id==id,"weak phrase prioritized")
	check(AudioStreamMP3.load_from_file("res://assets/audio/rain_ambient.mp3")!=null,"generated rain decodes")
	var current_day=g.profile.d.day;g.profile.d.minute=1439;g.living.update(1.5)
	check(g.profile.d.day==current_day+1 and g.profile.d.minute==0,"midnight rollover")
	# All newly added overlays pass update cycles; visual fidelity remains a physical-display check.
	for mode in ["title","journal","map","contracts","skills","settings"]:
		g.mode=mode;g.selected=0;g.ui.queue_redraw()
		await g.get_tree().process_frame
	g.close_overlay()
	# Persist new profile fields, independent of prior release.
	pf=load("res://src/profile.gd").new(g.content,true)
	pf.tests=false;pf.save_path="user://native_expansion_test_%d.json"%Time.get_ticks_msec()
	pf.d=g.profile.d.duplicate(true)
	check(pf.save(),"expanded profile save")
	var original=pf.d.duplicate(true);pf.d=pf.fresh();pf.load_profile()
	check(pf.d.completed.size()==original.completed.size() and pf.d.bosses.size()==original.bosses.size() and pf.d.skills==original.skills,"expanded progress persistence")
	check(pf.d.learn[id].stage==0 and pf.d.learn[id].lapses==1,"spaced repetition persistence")
	for file in [pf.save_path,pf.save_path+".bak",pf.save_path+".tmp"]:
		if FileAccess.file_exists(file):DirAccess.remove_absolute(ProjectSettings.globalize_path(file))

	print("TEST: adaptive acquisition, retrieval, language substitution and transfer")
	var model=g.profile.memory
	g.profile.d=g.profile.fresh()
	var d=g.profile.d
	var now=int(Time.get_unix_time_from_system())
	model.cache_epoch=""
	check(model.stats(d).total==205,"shared concepts indexed")
	check(model.blend(d,"A coffee without sugar and two breads.")=="A coffee without sugar and two breads.","new learner sees English scaffolding")
	check(model.ui(d,"map")=="Map","initial English controller label")
	var first=model.begin(d)
	var wrong=model.record(d,"order_unsweet","cafe",first,false,false,now)
	check(wrong.first and model.row(d,"without").lapses==1 and model.row(d,"without").stage==0,"first mistake triggers short recall")
	model.record(d,"order_unsweet","cafe",first,true,false,now)
	check(model.row(d,"without").attempts==1 and model.row(d,"without").cold==0,"same opportunity cannot inflate recall")
	check(not model.due(d,"without",now),"mistake has delayed repeat")
	model.record(d,"order_unsweet","cafe",model.begin(d),true,true,now)
	check(model.row(d,"without").stage==0 and model.row(d,"without").assisted==1,"English hint cannot award acquisition")
	model.record(d,"ambient_d000","dialogue",model.begin(d),true,false,now)
	check(model.due(d,"without",now),"two other learning events make error due")
	var chosen=model.rank(d,["order_unsweet","order_one","ambient_d000"])
	check(model.concept(chosen[0])=="without","weak concept prioritized")
	d.chapter=2
	check(model.ui(d,"map")=="Mapa","controller label transitions with story")
	g.start_cafe(false)
	check(g.current_order().id in ["unsweet","one"],"live cafe finds the weak concept")
	check(not g.job.help,"repeated opportunity removes automatic English")
	for ingredient in g.current_order().items:obj("pick:"+ingredient)
	obj("deliver")
	check(model.row(d,"without").stage==1 and "cafe" in model.row(d,"without").contexts,"physical order supplies unaided acquisition")
	check("sin azúcar" in model.blend(d,"A coffee without sugar and two breads."),"known phrase switches to Spanish")
	check("two breads" in model.blend(d,"A coffee without sugar and two breads."),"unknown phrase remains English")
	check(model.blend(d,"without sugarcane")=="without sugarcane","whole phrase boundaries")
	check(model.blend(d,"A coffee without sugar.",true)=="A coffee without sugar.","full English controller fallback")
	if not g.job.is_empty():
		for ingredient in g.current_order().items:obj("pick:"+ingredient)
		obj("deliver")
	d.day+=1
	var adaptive=g.living.adaptive_dialogue("marsh")
	check(not adaptive.is_empty() and adaptive.concept=="without","cafe error resurfaces in relevant NPC conversation")
	g.living.greet("marsh")
	check(g.mode=="dialog" and model.concept(g.dialog.key)=="without" and not g.dialog.help,"NPC actually uses same model and faded support")
	if g.mode=="dialog":
		g.choose_dialog(g.dialog.correct)
	check(model.row(d,"without").stage>=2 and model.stats(d).transfer>=1,"successful cross-context independent recall")
	var before=model.row(d,"without").stage
	model.record(d,"ambient_d006","dialogue",model.begin(d),true,false,now)
	check(model.row(d,"without").stage==before,"immediate repeated answer cannot promote")
	d.english=true
	check(model.blend(d,"without sugar")=="without sugar" and model.ui(d,"map")=="Map","global English accessibility")
	d.english=false;d.immersion=false
	check(model.blend(d,"without sugar")=="without sugar" and model.ui(d,"map")=="Mapa","optional immersion toggle")
	d.immersion=true
	check(model.row(d,"without").contexts.has("cafe") and model.row(d,"without").contexts.has("dialogue"),"independent context evidence retained")

	# Every NPC can select a role-specific prompt and the resulting screen
	# is a real graded conversation, not just a data row.
	print("TEST: all 18 adaptive NPCs and daily errands")
	for n in g.npcs:
		g.profile.d=g.profile.fresh()
		var q=g.living.adaptive_dialogue(n.id)
		check(not q.is_empty(),"adaptive NPC pool "+n.id)
		if q.is_empty():continue
		check(q.roles.any(func(role):return role in model.data.roles[n.id]),"role-appropriate prompt "+n.id)
		g.living.greet(n.id)
		check(g.mode=="dialog" and g.dialog.correct>=0 and not g.dialog.ticket.is_empty() and g.dialog.help,"first encounter scaffolding "+n.id)
		g.choose_dialog(g.dialog.correct)
		check(model.row(g.profile.d,q.concept).cold==0 or model.stats(g.profile.d).cold==0,"first supported conversation not cold "+n.id)
	for q in model.data.dialogues:
		check(q.choices.size()==3 and q.choices[0]!=q.choices[1] and q.choices[1]!=q.choices[2] and q.choices[0]!=q.choices[2] and model.concept("ambient_"+q.id)==q.concept,"authored valid dialogue "+q.id)
	for key in model.data.keys:
		check(model.data.concepts.has(model.concept(key)),"valid concept link "+key)
	for swap in model.data.swaps:
		check(model.data.concepts.has(swap.concept) and swap.stage>=1 and swap.stage<=5,"valid phrase substitution "+swap.en)
	g.profile.d=g.profile.fresh();g.profile.d.chapter=2
	g.profile.d.completed.append("mural_note")
	var daily=g.living.quest_giver("tate")
	check(daily.get("id","")=="daily_mural","repeatable quest follows static quest")
	if not daily.is_empty():
		g.living.accept_quest(daily.id,true)
		var site=g.living.site_index[daily.site]
		check(reach("site",daily.site,Vector2(site.x,site.y)),"repeatable item reachable")
		g.interact()
		check(g.profile.d.contract.get("found",false),"repeatable item physically retrieved")
		g.living.complete_quest(daily)
		var funds=g.profile.d.cash
		g.living.complete_quest(daily)
		check(g.profile.d.cash==funds and g.profile.d.errands.get(daily.id,0)==g.profile.d.day,"repeatable payout once per day")
		check(g.living.quest_giver("tate").is_empty(),"same-day repeat blocked")
		g.profile.d.day+=1
		check(g.living.quest_giver("tate").get("id","")==daily.id,"repeatable task refreshes after day")
	
	print("TEST: controller-only navigation through actual input event routing")
	g.profile.d=g.profile.fresh();g.profile.d.chapter=9;g.profile.d.cash=1000
	g.mode="title";g.selected=0
	pad(JOY_BUTTON_A);check(g.mode=="world","A starts from title")
	pad(JOY_BUTTON_Y);check(g.mode=="journal","Y opens journal")
	pad(JOY_BUTTON_DPAD_DOWN);pad(JOY_BUTTON_A);check(g.mode=="shop","D-pad and A open shop")
	pad(JOY_BUTTON_A);check(g.shop_detail,"A opens shop item");pad(JOY_BUTTON_B);pad(JOY_BUTTON_B);check(g.mode=="world","B exits shop")
	trigger(JOY_AXIS_TRIGGER_LEFT);check(g.mode=="map","LT opens map");pad(JOY_BUTTON_B);check(g.mode=="world","map back")
	trigger(JOY_AXIS_TRIGGER_RIGHT);check(g.mode=="contracts","RT opens contracts");pad(JOY_BUTTON_B)
	pad(JOY_BUTTON_START);check(g.mode=="settings","Start opens settings")
	for k in range(6):pad(JOY_BUTTON_DPAD_DOWN)
	check(g.selected==6,"all settings reachable by D-pad")
	pad(JOY_BUTTON_A);check(not g.profile.d.immersion,"A changes adaptive setting");pad(JOY_BUTTON_A)
	check(g.profile.d.immersion,"A restores adaptive setting");pad(JOY_BUTTON_B)
	pad(JOY_BUTTON_Y)
	for k in range(3):pad(JOY_BUTTON_DPAD_DOWN)
	pad(JOY_BUTTON_A);check(g.mode=="review","review reachable with controller")
	pad(JOY_BUTTON_Y);check(g.review.help and g.review.full_help,"Y full English hint")
	pad(JOY_BUTTON_B)
	g.profile.buy("dog","buy");g.profile.buy("dog","equip")
	pad(JOY_BUTTON_Y);pad(JOY_BUTTON_DPAD_DOWN);pad(JOY_BUTTON_DPAD_DOWN);pad(JOY_BUTTON_A)
	check(g.mode=="care","controller reaches care");pad(JOY_BUTTON_B)
	g.talk("kennel");pad(JOY_BUTTON_DPAD_DOWN);pad(JOY_BUTTON_A)
	check(g.mode=="dialog" and g.dialog.correct>=0,"service NPC still offers adaptive conversation")
	pad(JOY_BUTTON_Y);check(g.dialog.help and g.dialog.full_help,"NPC English fallback on Y");pad(JOY_BUTTON_B)
	for a in ["hz_a","hz_b","hz_x","hz_y","hz_lb","hz_rb","hz_menu","hz_up","hz_down","hz_left","hz_right","hz_prev","hz_next"]:
		check(InputMap.action_get_events(a).any(func(e):return e is InputEventJoypadButton or e is InputEventJoypadMotion),"native controller mapping "+a)
	
	print("TEST: adaptive save and ticket deduplication after reload")
	pf=load("res://src/profile.gd").new(g.content,true);pf.tests=false
	pf.save_path="user://memory_test_%d.json"%Time.get_ticks_msec()
	var ticket=pf.memory.begin(pf.d)
	pf.memory.record(pf.d,"order_unsweet","cafe",ticket,true,false,now)
	pf.d.errands["daily_mural"]=pf.d.day
	check(pf.save(),"shared memory saved")
	pf.d=pf.fresh();pf.load_profile()
	check(pf.memory.row(pf.d,"without").stage==1 and pf.d.errands.daily_mural==pf.d.day,"learned concept and repeatable errand persisted")
	pf.memory.record(pf.d,"order_unsweet","cafe",ticket,true,false,now)
	check(pf.memory.row(pf.d,"without").attempts==1,"same saved ticket not double-counted")
	for file in [pf.save_path,pf.save_path+".bak",pf.save_path+".tmp"]:
		if FileAccess.file_exists(file):DirAccess.remove_absolute(ProjectSettings.globalize_path(file))

	print("TEST: 117 authored construction prompts and controller-only sentence assembly")
	if not g.room_id.is_empty():g.leave_room()
	g.profile.d=g.profile.fresh();g.profile.d.chapter=9;g.mode="world"
	check(g.journey.by_concept.size()==117,"117 construction concepts")
	for q in g.journey.by_concept.values():
		check(q.construct.tiles.size()>=2 and q.construct.tiles.size()<=6 and " ".join(q.construct.tiles)==q.choices[0] and model.concept("construct_"+q.id)==q.concept,"coherent construction data "+q.id)
		for tile in q.construct.tiles:
			check(g.ui.font.get_string_size(tile,HORIZONTAL_ALIGNMENT_LEFT,-1,21).x<=510,"tile fits deck "+q.id+" "+tile)
		g.journey.start_puzzle(q,"review",Callable())
		check(g.journey.puzzle.tiles!=q.construct.tiles,"unsolved tile shuffle "+q.id)
		g.journey.puzzle.used=q.construct.tiles.map(func(t):return g.journey.puzzle.tiles.find(t))
		g.journey.submit()
		check(g.mode=="world","sentence accepted "+q.id)
	check(model.stats(g.profile.d).acquired==117,"all authored sentence responses independently recorded")
	g.profile.d=g.profile.fresh();g.profile.d.chapter=2
	var phrase=g.journey.by_concept["v4_key"]
	g.journey.start_puzzle(phrase,"dialogue",Callable())
	await g.get_tree().process_frame
	pad(JOY_BUTTON_A);check(g.journey.puzzle.used.size()==1,"A selects tile")
	pad(JOY_BUTTON_B);check(g.journey.puzzle.used.is_empty(),"B undoes tile")
	pad(JOY_BUTTON_X);check(g.mode=="construct" and model.row(g.profile.d,"v4_key").attempts==0,"incomplete submission not graded")
	# Reverse order is invalid; the retry uses the same ticket and cannot inflate recall.
	for tile in phrase.construct.tiles.duplicate():
		var k=phrase.construct.tiles.find(tile)
		var target=g.journey.puzzle.tiles.find(phrase.construct.tiles[-1-k])
		while g.selected!=target:pad(JOY_BUTTON_DPAD_RIGHT)
		pad(JOY_BUTTON_A)
	pad(JOY_BUTTON_X)
	check(g.mode=="construct" and g.journey.puzzle.wrong and model.row(g.profile.d,"v4_key").lapses==1,"incorrect sequence is graded once")
	while not g.journey.puzzle.used.is_empty():pad(JOY_BUTTON_B)
	pad(JOY_BUTTON_Y);check(g.journey.puzzle.help,"controller English/Spanish reference")
	build_pad()
	check(g.mode=="world" and model.row(g.profile.d,"v4_key").cold==0 and model.row(g.profile.d,"v4_key").attempts==1,"hint and retry are not independent recall")
	g.profile.d=g.profile.fresh();g.profile.d.chapter=2
	pad(JOY_BUTTON_Y)
	for i in range(9):pad(JOY_BUTTON_DPAD_DOWN)
	pad(JOY_BUTTON_A);check(g.mode=="construct","new sentence practice from journal only by controller")
	pad(JOY_BUTTON_B);check(g.mode=="world","exit empty puzzle using B")
	# A due concept seen in dialogue returns as productive word ordering.
	g.profile.d=g.profile.fresh();g.profile.d.chapter=2
	model.record(g.profile.d,"ambient_v4_key","dialogue",model.begin(g.profile.d),true,false)
	g.profile.d.day+=1
	g.living.greet("boone")
	check(g.mode=="construct" and g.journey.puzzle.q.concept=="v4_key","NPC adapts from recognition to sentence construction")
	if g.mode=="construct":build_pad()
	check(model.row(g.profile.d,"v4_key").stage==2 and model.row(g.profile.d,"v4_key").variants.size()==2,"NPC productive variant spaced promotion")

	print("TEST: four physical expeditions, twelve landmarks, save and repeat protections")
	g.profile.d=g.profile.fresh();g.profile.d.chapter=0;g.mode="world"
	check(not g.journey.start("costa"),"coastal route chapter gate")
	g.profile.d.chapter=9
	pad(JOY_BUTTON_Y)
	for i in range(8):pad(JOY_BUTTON_DPAD_DOWN)
	pad(JOY_BUTTON_A);check(g.mode=="expedition","expeditions reachable in journal by controller")
	await g.get_tree().process_frame
	pad(JOY_BUTTON_A);check(g.mode=="world" and g.profile.d.expedition.id=="barrio","A starts expedition")
	check(g.target_location().x==-999,"route clue not automatically solved")
	for mode in ["journal","world","map"]:
		g.mode=mode;g.selected=0
		pad(JOY_BUTTON_X if mode=="world" else JOY_BUTTON_A)
		check(g.mode=="expedition" and g.selected==1 and not g.profile.d.expedition.assisted,"route help requires opt in "+mode)
		pad(JOY_BUTTON_B)
	trigger(JOY_AXIS_TRIGGER_RIGHT);check(g.mode=="expedition","RT opens current clue")
	pad(JOY_BUTTON_DPAD_DOWN);pad(JOY_BUTTON_A)
	var first_site=g.living.site_index[g.journey.step().site]
	check(g.target_location()==Vector2(first_site.x,first_site.y),"explicit hint enables physical route")
	check(g.living.quest_giver("tate").is_empty(),"no overlapping contract while on expedition")
	for r in g.journey.routes:
		if g.journey.active().is_empty():check(g.journey.start(r.id),"start route "+r.id)
		for st in r.steps:
			check(g.journey.step().site==st.site,"current clue target "+st.site)
			var site=g.living.site_index[st.site]
			if not check(reach("site",st.site,Vector2(site.x,site.y)),"reachable expedition site "+st.site):break
			g.interact()
			if not check(g.mode=="world" and g.journey.searching(),"physical landmark unlocks search "+st.site):break
			await g.get_tree().process_frame
			if st.site=="mural":
				# Checkpoint during a physical search.
				pf=load("res://src/profile.gd").new(g.content,true);pf.tests=false
				pf.save_path="user://expedition_test_%d.json"%Time.get_ticks_msec()
				pf.d=g.profile.d.duplicate(true)
				var saved=pf.d.expedition.duplicate(true)
				check(pf.save(),"checkpoint active expedition")
				pf.d=pf.fresh();pf.load_profile()
				check(pf.d.expedition.found and pf.d.expedition.id=="barrio" and pf.d.expedition.clue_ticket==saved.clue_ticket and pf.d.expedition.build_ticket==saved.build_ticket,"resume found landmark and both tickets")
				for file in [pf.save_path,pf.save_path+".bak",pf.save_path+".tmp"]:
					if FileAccess.file_exists(file):DirAccess.remove_absolute(ProjectSettings.globalize_path(file))
				check(pf.d.expedition.hint and g.target_location()==g.journey.cache_pos(),"hint identifies cache after discovery")
			var origin=g.journey.origin()
			var cache=g.journey.cache_pos()
			for delta in g.journey.SIDES:
				var spot=origin+delta
				if spot==cache:continue
				check(not g.blocked(Vector2i(spot)),"other side reachable "+st.site)
				g.move_grid(origin-g.pos)
				g.move_grid(delta)
				var before_search=g.profile.d.cash
				pad(JOY_BUTTON_A)
				check(g.journey.searching() and g.profile.d.expedition.build_wrong and g.profile.d.cash==before_search,"wrong side gives feedback without payout "+st.site)
			g.move_grid(origin-g.pos)
			g.move_grid(cache-origin)
			check(g.nearest().get("kind")=="search","search action available "+st.site)
			pad(JOY_BUTTON_A)
			check(not g.journey.searching(),"search advanced "+st.site)
		check(g.profile.d.expedition_badges.has(r.id) and g.journey.active().is_empty(),"expedition completed and medal obtained "+r.id)
		check(not g.journey.start(r.id),"route payout cannot repeat same day "+r.id)
	check(g.profile.d.expedition_badges.size()==4,"all four passport medals")
	g.profile.d.day+=1
	check(g.journey.start("barrio"),"next-day repeat expedition")
	g.journey.open();g.journey.menu_action(2)
	check(g.profile.d.expedition.is_empty() and g.profile.d.expedition_badges.size()==4,"abandon repeat preserves earned medals")

	print("TEST: guardian rematches, defensive adaptation and daily caps")
	g.profile.d=g.profile.fresh();g.profile.d.chapter=9;g.profile.d.cash=10000
	for e in g.living.data.encounters:
		g.profile.d.bosses[e.id]="victory"
		check(reach("trial",e.id,Vector2(e.x,e.y)),"reachable rematch "+e.id)
		g.interact()
		if not check(g.mode=="combat" and g.combat.trial and g.combat.max_enemy>int(e.hp),"veteran rematch starts tougher "+e.id):continue
		for i in range(50):
			if g.combat.finished:break
			var a="dodge" if g.combat.intent in ["charge","sweep"] else ("focus" if g.combat.intent in ["guard","feint"] else "strike")
			g.battle_turn(a)
		check(g.combat.finished and g.combat.hp>0 and g.profile.d.trial_wins.get(e.id,0)==1,"adaptive rematch beatable "+e.id)
		g.cooldown=0;g.battle_input("hz_a")
		var cash=g.profile.d.cash
		g.start_battle(false,e.id,true)
		check(g.mode=="world" and g.profile.d.cash==cash,"once-day rematch protection "+e.id)
		check(g.profile.d.bosses[e.id]=="victory","original guardian record preserved "+e.id)
	check(g.ui.scene_image("expedition_atlas")!=null,"new expedition artwork decodes")
	g.open_settings();await g.get_tree().process_frame;g.close_overlay()
	g.journey.open();await g.get_tree().process_frame;g.close_overlay()

	print("TEST: family calls, leaving a fight, settings and starting over")
	g.profile.d=g.profile.fresh();g.mode="world"
	check(g.family.next_talk("rina").is_empty(),"no calls before the story starts")
	g.profile.d.chapter=9
	check(g.family.people.size()==5,"five family members")
	for t in g.family.talks+[g.family.story]:
		check(not g.family.person(t.who).is_empty() and not t.beats.is_empty(),"known caller "+t.id)
		for b in t.beats:
			check(g.content.voices.has(b.line),"recorded call line "+b.line)
			check(b.choices.size() in [1,3] and (b.choices.size()==1 or (b.choices[0]!=b.choices[1] and b.choices[1]!=b.choices[2] and b.choices[0]!=b.choices[2])),"call replies "+b.line)
			for c in b.choices:check(g.ui.font.get_string_size(c,HORIZONTAL_ALIGNMENT_LEFT,-1,21).x<=866,"reply fits "+c)
	for p in g.family.people:
		if not str(p.portrait).is_empty():check(g.content.sprite(p.portrait.split(":")[0],p.portrait.split(":")[1])!=null,"portrait "+p.id)
		var played=[]
		for round in range(g.family.talks.filter(func(t):return t.who==p.id).size()):
			var t=g.family.next_talk(p.id);played.append(t.id)
			g.family.dial(p.id)
			await g.get_tree().process_frame
			for b in t.beats:
				check(g.mode=="dialog" and g.dialog.line==b.line,"call order "+t.id)
				g.choose_dialog(maxi(0,g.dialog.correct))
			check(g.mode=="world" and g.profile.d.talks[t.id].done==1 and g.profile.d.talks[t.id].clean==0,"first call counts as helped "+t.id)
			var had=g.profile.d.cash
			g.family.dial(p.id);check(g.mode=="world" and g.profile.d.cash==had,"one call a day "+p.id)
			g.profile.d.day+=1
		check(played.all(func(id):return played.count(id)==1),"every talk heard once before a repeat "+p.id)
	var again=g.family.next_talk("tari");g.family.dial("tari")
	for b in again.beats:
		if g.dialog.correct>=0:check(not g.dialog.help,"English is gone the second time")
		g.choose_dialog(maxi(0,g.dialog.correct))
	pf=load("res://src/profile.gd").new(g.content,true)
	pf.tests=false;pf.save_path="user://family_test_%d.json"%Time.get_ticks_msec()
	pf.d=g.profile.d.duplicate(true);check(pf.save(),"family save")
	pf.d=pf.fresh();pf.load_profile()
	check(pf.d.talks.size()==g.profile.d.talks.size() and pf.d.calls==g.profile.d.calls,"family talks survive a reload")
	pf.d.english=true
	check(pf.restart() and pf.d.chapter==0 and pf.d.talks.is_empty() and pf.d.memory.concepts.is_empty() and pf.d.english,"starting over clears progress and keeps settings")
	var kept=pf.save_path.get_basename()+"_anterior.json"
	check(FileAccess.file_exists(kept) and JSON.parse_string(FileAccess.get_file_as_string(kept)).chapter==9,"old game kept as a copy")
	for file in [pf.save_path,pf.save_path+".bak",pf.save_path+".tmp",kept]:
		if FileAccess.file_exists(file):DirAccess.remove_absolute(ProjectSettings.globalize_path(file))
	var purse=g.profile.d.cash
	g.start_battle(false,"huerto");g.cooldown=0
	pad(JOY_BUTTON_START);check(g.combat.paused,"Start pauses a fight")
	await g.get_tree().process_frame
	var hp=g.combat.hp;var turn=g.combat.turn
	g.cooldown=0;pad(JOY_BUTTON_X);check(g.combat.hp==hp and g.combat.turn==turn,"paused fight takes no action")
	pad(JOY_BUTTON_B);check(not g.combat.paused and g.combat.turn==turn,"B resumes without dodging")
	pad(JOY_BUTTON_START);pad(JOY_BUTTON_DPAD_DOWN);pad(JOY_BUTTON_A)
	check(g.mode=="world" and g.profile.d.cash==purse and not g.profile.d.bosses.has("huerto"),"leaving a fight costs nothing")
	g.start_battle(false,"huerto");check(g.mode=="combat" and g.combat.hp==g.combat.max_hp,"the fight can be tried again")
	g.leave_battle()
	g.start_cafe(false);check(not g.job.is_empty(),"job for leave test")
	pad(JOY_BUTTON_B);check(not g.job.is_empty() and g.room_id!="","first B warns")
	pad(JOY_BUTTON_B);check(g.job.is_empty() and g.room_id=="","second B leaves")
	g.mode="title";g.selected=1;pad(JOY_BUTTON_A);check(g.mode=="settings","settings from title")
	pad(JOY_BUTTON_B);check(g.mode=="title","B goes back to the title")
	pad(JOY_BUTTON_A);g.selected=8;pad(JOY_BUTTON_A);check(g.mode=="restart" and g.selected==0,"restart asks, Cancelar first")
	await g.get_tree().process_frame
	pad(JOY_BUTTON_A);check(g.mode=="settings" and g.profile.d.chapter==9,"Cancelar changes nothing")
	pad(JOY_BUTTON_A);pad(JOY_BUTTON_DPAD_DOWN);pad(JOY_BUTTON_A)
	check(g.mode=="title" and g.profile.d.chapter==0 and g.pos==Vector2(17,21),"restart returns to a new title")
	g.close_overlay()
	print("TEST: paired orders, RT, speech fallback, retries, save and tips")
	await load("res://tests/double_order_test.gd").new().run(self)
	print("TEST: plaza pursuit, parry, rooftop shortcuts and save safety")
	await load("res://tests/plaza_test.gd").new().run(self)
	print("TEST: live fights, perk combinations and peaceful settlement")
	await load("res://tests/duel_test.gd").new().run(self)
	print("TEST: lantern ending, legacy choices and guardian gauntlet")
	await load("res://tests/festival_test.gd").new().run(self)
	print("TEST: four hidden ambushes, counters and linked routes")
	await load("res://tests/echo_test.gd").new().run(self)
	load("res://tests/wave_test.gd").new().run(self)
	print("TEST: radio rescue, role swaps, spoken follow-ups and ungraded practice")
	await load("res://tests/radio_test.gd").new().run(self)
	print("TEST: new campaign, both rooftop routes and guardian decisions")
	await load("res://tests/storm_test.gd").new().run(self)
	print("TEST: city rumors, adaptive combat, weapons and returning rival")
	await load("res://tests/city_test.gd").new().run(self)
	print("TEST: La Sombra chase, thirty streets, eight family nights and real-day returns")
	load("res://tests/radio_call_test.gd").new().run(self)
	load("res://tests/order_test.gd").new().run(self)
	load("res://tests/chase_test.gd").new().run(self)
	print("TEST: Radio Bahía, thirty topics, sixty situations, safeguards and placement")
	await load("res://tests/coast_test.gd").new().run(self)
	print("TEST: seven shadow hunts and guardian transfer")
	await load("res://tests/hunt_test.gd").new().run(self)
	print("TEST: Dos luces replay, pause and save isolation")
	load("res://tests/relay_test.gd").new().watch(self)
	load("res://tests/field_test.gd").new().run(self)
	print("TEST: Brisa live routes, greeting register and ungraded speech")
	load("res://tests/brisa_test.gd").new().run(self)
	failures+=load("res://tests/audit.gd").new().run(g)
	print("RESULT: %d checks; %d failures"%[checks,failures])
	g.get_tree().quit(0 if failures==0 else 1)
