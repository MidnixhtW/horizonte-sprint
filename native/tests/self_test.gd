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

# Sentence practice: press the face button of the card that holds the line.
func answer_pad():
	var p=g.journey.puzzle
	pad([JOY_BUTTON_A,JOY_BUTTON_B,JOY_BUTTON_X][p.options.find(p.q.construct.sentence)])

func run(game):
	g=game
	test_route_dash()
	test_collectibles()
	test_chests()
	# The native campaign below and the old-system tests run the retired lantern trail on purpose.
	g.storm.legacy=true
	print("TEST: native campaign")
	await g.get_tree().process_frame
	check(g.profile.d.chapter==0,"fresh chapter")
	check(reach("npc","boone",g.npc_position("boone")),"opening NPC reachable")
	g.interact()
	if not check(g.mode=="dialog","opening dialogue"):g.get_tree().quit(1);return
	pad(JOY_BUTTON_B);check(g.profile.d.chapter==0 and not g.profile.d.storm,"closing the opening changes nothing")
	# One story, one objective: Emily's opening points at chapter 1, no lantern trail.
	g.talk("boone")
	var first_scene=g.living.chapters[0].brief.filter(func(b):return b.kind=="scene" and b.who=="emily")[0]
	check(g.mode=="dialog" and g.dialog.get("opening",false) and g.dialog.line==str(first_scene.es),"Emily's opening is chapter 1's own scene line")
	check(g.dialog.help and g.dialog.full_help,"fresh opening shows English reply meanings")
	check(g.dialog.reply_glosses.size()==2 and g.dialog.choices.all(func(line):return g.dialog.reply_glosses.has(line) and g.content.voices.has(line) and FileAccess.file_exists("res://assets/audio/"+str(g.content.voices[line][0]))),"both opening replies have a gloss and an existing recording")
	var opening_clock=int(g.profile.d.memory.clock);var opening_cash=int(g.profile.d.cash)
	pad(JOY_BUTTON_Y);check(not g.dialog.help,"Y hides bilingual opening replies")
	pad(JOY_BUTTON_Y);check(g.dialog.help and g.dialog.full_help,"Y restores both opening meanings")
	pad(JOY_BUTTON_DPAD_DOWN);pad(JOY_BUTTON_X)
	check(g.last_voice==str(g.dialog.choices[1]) and g.mode=="dialog","X hears the selected reply, never commits it")
	pad(JOY_BUTTON_LEFT_SHOULDER);check(g.last_voice==g.dialog.line,"LB repeats Emily after a reply preview")
	pad(JOY_BUTTON_A)
	check(g.last_voice=="¡Ya voy!" and int(g.profile.d.memory.clock)==opening_clock and int(g.profile.d.cash)==opening_cash,"opening commits the reply but does not grade speech or award money")
	check(g.mode=="world" and not g.profile.d.storm and g.profile.d.chapter==0 and g.route_on,"the opening starts no lantern trail and turns the route on")
	g.orders.refresh()
	check(g.objective()==str(g.orders.cached_moves[0].es) and g.objective_en()==str(g.orders.cached_moves[0].en),"HUD objective is the board's Sigue move")
	check(g.orders.cached_moves[0].id=="c01" and g.target_location()==g.living.chapter_door("c01"),"the marker is chapter 1's door")
	var first_door=g.campaign_door()
	check(not first_door.is_empty() and first_door.id==g.living.chapters[0].building and Vector2(first_door.dx,first_door.dy)==g.target_location(),"gold ring shares the first route's real interaction point")
	var prior_context=g.context
	g.context={"kind":"npc","id":first_door.id}
	check(not g.campaign_door_ready(first_door),"door is not ready over an NPC prompt")
	g.context={"kind":"enter","id":first_door.id}
	check(g.campaign_door_ready(first_door),"door is ready only for its own enter prompt")
	g.context=prior_context
	var saved_contract=g.profile.d.contract
	g.profile.d.contract={"id":"test"}
	check(g.campaign_door().is_empty(),"a contract hides the campaign door ring")
	g.profile.d.contract=saved_contract
	var old_pos=g.pos
	g.pos=Vector2(-100,-100)
	g.interact()
	check(g.toast_text=="Acércate al círculo dorado." and g.journey.finished_message.contains("gold door marker"),"out-of-range A provides actionable bilingual route help")
	var old_english=g.profile.d.english;var old_immersion=g.profile.d.immersion
	g.profile.d.english=false;g.profile.d.immersion=false;g.route_on=false
	g.interact()
	check(g.toast_text.contains("X muestra la ruta") and g.journey.finished_message.is_empty(),"Spanish-only navigation includes the route toggle, without forced English")
	g.profile.d.english=old_english;g.profile.d.immersion=old_immersion;g.route_on=true
	g.pos=old_pos
	g.refresh_route()

	# A detour during the replot cooldown must recover even after the stick stops.
	var route_test_origin=g.pos
	var route_test_initial_route=g.route.duplicate()
	var route_test_detour=Vector2i(-99,-99)
	for route_test_direction in [Vector2i(1,0),Vector2i(-1,0),Vector2i(0,1),Vector2i(0,-1)]:
		var route_test_cell=Vector2i(route_test_origin.round())+route_test_direction
		if not g.blocked(route_test_cell) and not route_test_initial_route.has(route_test_cell):route_test_detour=route_test_cell;break
	if check(route_test_detour.x!=-99 and not route_test_initial_route.is_empty(),"fresh route has a legal off-route turn"):
		g.route_wait=.35
		g.move_grid(Vector2(route_test_detour)-g.pos)
		check(g.route_dirty and g.route.is_empty(),"off-route turn hides stale breadcrumbs during cooldown")
		g.route_wait=0
		g.update_route()
		check(not g.route_dirty and not g.route.is_empty() and Vector2(g.route[0]).distance_to(Vector2(route_test_detour))==1,"stopped detour replots from the current tile")
		if not g.route.is_empty():
			var route_test_obstructed=Vector2i(g.route[0])
			var route_test_crowd=g.npcs.duplicate()
			g.npcs.append({"id":"route_test_blocker","x":route_test_obstructed.x,"y":route_test_obstructed.y})
			g.route_wait=.35;g.update_route()
			check(g.route_dirty and g.route.is_empty(),"moving neighbor hides blocked first breadcrumb")
			g.npcs=route_test_crowd;g.route_wait=0;g.update_route()
			check(not g.route_dirty and not g.route.is_empty(),"stationary player recovers when neighbor moves")
	g.pos=route_test_origin;g.route_wait=0;g.refresh_route();g.context=g.nearest()

	# Recreate a pre-storm save without new fields to exercise both legacy shifts.
	var legacy=g.profile.d.duplicate(true)
	legacy.erase("storm");legacy.erase("trail_id");legacy.chapter=1
	g.profile.d=g.profile.normalise(legacy)
	check(not g.profile.d.storm and g.profile.d.chapter==1,"old chapter 1 resumes")
	npc("marsh",0);job_orders()
	check(g.profile.d.chapter==2,"chapter 2")
	npc("vet",0);check(g.profile.d.chapter==3,"chapter 3")
	# The old lost-lantern pickup is retired; an old save steps on as the story did.
	check(not reach("lantern","story",Vector2(g.lantern_pos)),"the old lost lantern is gone from the map")
	check(g.target_location()==g.living.board_target() and g.target_location()!=Vector2(g.lantern_pos),"chapter 3's marker is the board's move, not the lantern")
	g.progress()
	check(g.profile.d.chapter==4,"chapter 4")
	npc("vega",0);job_orders()
	check(g.profile.d.chapter==5,"chapter 5")
	for id in ["rivera","bell"]:npc(id,1)
	check(g.profile.d.chapter==5 and g.family.only_call_left() and g.objective()==g.living.board_objective() and g.target_location()==g.living.board_target(),"last witness is a phone call; the objective stays the board's move")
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
	check(g.profile.buy("sombrero","equip").ok,"equip original hat")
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
	# One memory (FSRS) on a fake clock: real local days, not game days, space the review.
	var mm=g.profile.memory;var t0=int(Time.get_unix_time_from_system());mm.now_override=t0
	g.profile.d.learn.erase(id);g.profile.d.memory.concepts.erase(mm.card_id(id))
	mm.expose_id(g.profile.d,mm.card_id(id),"review",t0-1300)
	g.living.review_record(id,true,false)
	check(mm.row(g.profile.d,id).stage==1 and not mm.due(g.profile.d,id),"initial recall is not due again today")
	g.living.review_record(id,true,false)
	check(mm.row(g.profile.d,id).stage==1 and mm.row(g.profile.d,id).good_days==1,"same session cannot grind mastery")
	g.profile.d.day+=1;mm.now_override=t0+86400
	g.living.review_record(id,true,false)
	check(mm.row(g.profile.d,id).stage==2,"next-day independent recall advances")
	var earned=int(mm.row(g.profile.d,id).stage)
	g.living.review_record(id,false,false)
	check(mm.row(g.profile.d,id).stage==earned and mm.row(g.profile.d,id).lapses==1 and not mm.row(g.profile.d,id).wound.is_empty(),"missed phrase keeps its stage and comes back")
	mm.now_override=t0+86400+1300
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
	check(pf.memory.row(pf.d,id).stage==earned and pf.memory.row(pf.d,id).lapses==1 and not pf.memory.row(pf.d,id).wound.is_empty(),"spaced repetition persistence")
	mm.now_override=-1
	for file in [pf.save_path,pf.save_path+".bak",pf.save_path+".tmp"]:
		if FileAccess.file_exists(file):DirAccess.remove_absolute(ProjectSettings.globalize_path(file))

	print("TEST: adaptive acquisition, retrieval, language substitution and transfer")
	var model=g.profile.memory
	g.profile.d=g.profile.fresh()
	var d=g.profile.d
	var now=int(Time.get_unix_time_from_system())
	model.now_override=now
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
	check(model.due(d,"without",now+1300),"a missed line comes back later today")
	model.now_override=now+1300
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
	d.day+=1;model.now_override=now+86400+1300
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
	model.now_override=-1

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
	pf.memory.expose_id(pf.d,"without","cafe",now-1300)
	pf.memory.record(pf.d,"order_unsweet","cafe",ticket,true,false,now)
	pf.d.errands["daily_mural"]=pf.d.day
	check(pf.save(),"shared memory saved")
	pf.d=pf.fresh();pf.load_profile()
	check(pf.memory.row(pf.d,"without").stage==1 and pf.d.errands.daily_mural==pf.d.day,"learned concept and repeatable errand persisted")
	pf.memory.record(pf.d,"order_unsweet","cafe",ticket,true,false,now)
	check(pf.memory.row(pf.d,"without").attempts==1,"same saved ticket not double-counted")
	for file in [pf.save_path,pf.save_path+".bak",pf.save_path+".tmp"]:
		if FileAccess.file_exists(file):DirAccess.remove_absolute(ProjectSettings.globalize_path(file))

	print("TEST: 117 authored sentence prompts answered by picking a card")
	if not g.room_id.is_empty():g.leave_room()
	g.profile.d=g.profile.fresh();g.profile.d.chapter=9;g.mode="world"
	check(g.journey.by_concept.size()==117,"117 sentence concepts")
	for q in g.journey.by_concept.values():
		check(q.choices.size()==3 and q.construct.sentence==q.choices[0] and not q.construct.has("tiles") and model.concept("construct_"+q.id)==q.concept,"coherent sentence data "+q.id)
		for c in q.choices:
			check(g.ui.font.get_string_size(c,HORIZONTAL_ALIGNMENT_LEFT,-1,22).x<=960,"card fits three lines "+q.id+" "+c)
		g.journey.start_puzzle(q,"review",Callable())
		check(g.journey.puzzle.options.size()==3 and q.construct.sentence in g.journey.puzzle.options,"three cards hold the line "+q.id)
		g.journey.pick(g.journey.puzzle.options.find(q.construct.sentence))
		check(g.mode=="world","sentence accepted "+q.id)
	check(model.stats(g.profile.d).encountered==117 and model.stats(g.profile.d).cold==0,"all authored sentence responses recorded once; first sight is not yet from memory")
	g.profile.d=g.profile.fresh();g.profile.d.chapter=2
	var phrase=g.journey.by_concept["v4_key"]
	g.journey.start_puzzle(phrase,"dialogue",Callable())
	await g.get_tree().process_frame
	var faces=[JOY_BUTTON_A,JOY_BUTTON_B,JOY_BUTTON_X]
	var wrong_card=0 if g.journey.puzzle.options[0]!=phrase.construct.sentence else 1
	pad(JOY_BUTTON_DPAD_RIGHT);check(g.mode=="construct" and model.row(g.profile.d,"v4_key").attempts==0,"moving is not an answer")
	# A wrong card is graded once on this ticket; it dims, and the retry cannot inflate recall.
	pad(faces[wrong_card])
	check(g.mode=="construct" and g.journey.puzzle.wrong and wrong_card in g.journey.puzzle.tried and model.row(g.profile.d,"v4_key").lapses==1,"wrong card is graded once")
	pad(faces[wrong_card]);check(model.row(g.profile.d,"v4_key").attempts==1,"a dimmed card cannot be graded again")
	check(int(model.row(g.profile.d,"v4_key").stage)==0 and g.profile.d.cash==g.profile.fresh().cash,"a miss costs no progress and no pesos")
	pad(JOY_BUTTON_Y);check(g.journey.puzzle.help and g.last_voice==phrase.construct.sentence,"Y plays the line as help")
	answer_pad()
	check(g.mode=="world" and model.row(g.profile.d,"v4_key").cold==0 and model.row(g.profile.d,"v4_key").attempts==1,"hint and retry are not independent recall")
	g.profile.d=g.profile.fresh();g.profile.d.chapter=2
	pad(JOY_BUTTON_Y)
	for i in range(9):pad(JOY_BUTTON_DPAD_DOWN)
	pad(JOY_BUTTON_A);check(g.mode=="construct","new sentence practice from journal only by controller")
	pad(JOY_BUTTON_START);check(g.mode=="world","leave sentence practice with the menu button")
	# A due concept seen in dialogue returns as a sentence pick.
	g.profile.d=g.profile.fresh();g.profile.d.chapter=2
	var t1=int(Time.get_unix_time_from_system())
	model.expose_id(g.profile.d,"v4_key","dialogue",t1-1300)
	model.record(g.profile.d,"ambient_v4_key","dialogue",model.begin(g.profile.d),true,false,t1)
	g.profile.d.day+=1;model.now_override=t1+7*86400
	g.living.greet("boone")
	check(g.mode=="construct" and g.journey.puzzle.q.concept=="v4_key","NPC adapts from recognition to the sentence pick")
	if g.mode=="construct":answer_pad()
	check(model.row(g.profile.d,"v4_key").stage>=2 and model.row(g.profile.d,"v4_key").variants.size()==2,"NPC productive variant spaced promotion")
	model.now_override=-1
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
	# The old lantern trail, its echo dens and El Blindado are retired while the chapter loop is
	# on (src/storm.gd retired). Their own tests switch them back on; story_test checks they stay off.
	g.storm.legacy=true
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
	print("TEST: one story, one objective, drawn grammar cards and the fresh example")
	g.storm.legacy=false
	load("res://tests/story_test.gd").new().run(self)
	g.storm.legacy=true
	print("TEST: city rumors, adaptive combat, weapons and returning rival")
	await load("res://tests/city_test.gd").new().run(self)
	print("TEST: La Sombra chase, thirty streets, thirty eight family nights, a boss and real-day returns")
	print("TEST: tú and usted street calls, and the Relevo rehearsal with Emily")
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
	g.storm.legacy=false
	print("TEST: rules guard, no typing, no word tiles, no level claims, Costeño Spanish only")
	load("res://tests/rules_guard_test.gd").new().run(self)
	print("TEST: one memory, FSRS-4.5, wounds, lock-in and version 4 migration")
	load("res://tests/memory_fsrs_test.gd").new().run(self)
	load("res://tests/recall_test.gd").new().run(self)
	load("res://tests/local_guides_test.gd").new().run(self)
	print("TEST: Órdenes de hoy, La escalera v3, the Clinic deck, coins, ceremony and the boss offer")
	load("res://tests/orders_test.gd").new().run(self)
	print("TEST: El Director lessons and Ritmo pacing")
	load("res://tests/director_test.gd").new().run(self)
	print("TEST: chapter training and boss fights: intents, counters, shield, rhythm stars, phases, finale")
	load("res://tests/training_test.gd").new().run(self)
	print("TEST: hub wiring: orders, Clinic, ceremony, Director markers and calls, Ritmo in the fight")
	hub_wiring()
	print("TEST: chapter shell, fourteen buildings, gating, unlocks and La Sombra bosses")
	await chapter_shell()
	print("TEST: the ending after the La Torre boss, the dinner, the credits and the post-game barrio")
	load("res://tests/ending_test.gd").new().run(self)
	print("TEST: chapters.json content, register and family rules")
	var chapter_fails=load("res://tests/chapters_check.gd").new().run(g)
	for cf in chapter_fails:print("  "+str(cf))
	check(chapter_fails.is_empty(),"chapters.json passes the content check (%d problems)"%chapter_fails.size())
	failures+=load("res://tests/audit.gd").new().run(g)
	print("RESULT: %d checks; %d failures"%[checks,failures])
	g.get_tree().quit(0 if failures==0 else 1)

func press(a:String):
	g.input_delay=0;g.handle(a)

func test_route_dash():
	var saved=[g.mode,g.room_id,g.route_on,g.route,g.burst_left,g.burst_wait,g.chained,g.burst_vector,g.burst_flow,g.flow_flash]
	g.mode="world";g.room_id="";g.route_on=true
	g.route=[g.pos+Vector2(1,0)]
	g.burst_left=0;g.burst_wait=0;g.flow_flash=0
	g.burst(Vector2(40,20))
	check(g.burst_flow and g.burst_left>.16 and g.flow_flash>0,"route-aligned dash gains range and feedback")
	g.burst_left=0;g.burst_wait=0;g.flow_flash=0
	g.burst(Vector2(-40,-20))
	check(not g.burst_flow and is_equal_approx(g.burst_left,.16) and g.flow_flash==0,"opposite dash keeps normal range")
	g.mode=saved[0];g.room_id=saved[1];g.route_on=saved[2];g.route=saved[3]
	g.burst_left=saved[4];g.burst_wait=saved[5];g.chained=saved[6];g.burst_vector=saved[7];g.burst_flow=saved[8];g.flow_flash=saved[9]

func test_chests():
	var saved=g.profile.d.duplicate(true)
	var old_mode=g.mode
	g.profile.d=g.profile.fresh()
	var before=int(g.profile.d.cash)
	g.open_chest("c1")
	check(g.mode=="chest" and g.profile.d.chests.has("c1"),"chest opens and records state")
	check(g.profile.d.cash>before and g.chest_result.cash>0,"chest pays reward")
	var balance=int(g.profile.d.cash)
	g.open_chest("c1")
	check(g.profile.d.cash==balance,"opened chest cannot pay twice")
	var restored=g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d)))
	check(restored.chests.has("c1"),"opened chest persists")
	g.profile.d=saved;g.mode=old_mode;g.chest_result={}

func test_collectibles():
	var saved=g.profile.d.duplicate(true)
	g.profile.d=g.profile.fresh()
	var counts={}
	for item in g.content.catalog:
		if str(item.id).begins_with("c2_"):
			counts[item.cat]=int(counts.get(item.cat,0))+1
		if item.cat!="pets":continue
		g.profile.d=g.profile.fresh()
		g.profile.d.owned.append(item.id)
		g.profile.d.pet=item.id
		var effect=str(item.get("effect",""))
		var baseline=g.profile.bonus(effect)
		check(not effect.is_empty() and baseline>0,"active pet perk "+str(item.id))
		g.profile.d.levels[item.id]=int(item.get("level",1))
		check(g.profile.bonus(effect)>=baseline,"upgraded pet perk "+str(item.id))
		g.profile.d.pet=""
		check(g.profile.bonus(effect)==0,"unequipped pet perk disabled "+str(item.id))
	for cat in ["fits","pets","gear","home","business"]:
		check(int(counts.get(cat,0))>=50,"50 new items in "+cat)
	g.profile.d=g.profile.fresh()
	g.profile.d.cash=10000
	for item in g.content.catalog:
		if item.has("illustration"):
			check(FileAccess.file_exists("res://assets/collectibles/"+str(item.illustration)+".png"),"collectible art "+str(item.id))
	check(g.profile.buy("pet_duck","buy").ok and g.profile.d.pet=="pet_duck","adopt duck")
	check(g.profile.bonus("fish")==2,"duck fishing benefit")
	check(g.profile.buy("hat_beret","buy").ok and g.profile.d.hat=="hat_beret","equip new hat")
	check(g.profile.buy("collect_backpack","buy").ok and g.profile.d.active_gear=="collect_backpack","equip new gear")
	check(g.profile.buy("collect_compass","buy").ok and g.profile.d.active_gear=="collect_compass","switch gear slot")
	check(g.profile.bonus("job")==0 and g.profile.bonus("speed")>=.05,"only active new gear contributes")
	check(g.profile.buy("decor_hammock","buy").ok and g.profile.d.decor=="decor_hammock","place decor")
	var restored=g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d)))
	check(restored.pet=="pet_duck" and restored.hat=="hat_beret" and restored.decor=="decor_hammock" and restored.active_gear=="collect_compass","collectibles survive save normalization")
	g.profile.d=saved

# The orders hub, Clinic, ceremony, El Director and Ritmo as the game wires them.
func hub_wiring():
	var saved=g.profile.d.duplicate(true);var saved_pos=g.pos
	if not g.room_id.is_empty():g.leave_room()
	g.close_overlay();g.chapter_chase={}
	g.profile.d=g.profile.fresh();g.pos=Vector2(17,21)
	if not check(g.orders!=null and g.director!=null and g.ritmo!=null,"game owns orders, director and ritmo"):return
	check(g.profile.escalera!=null,"profile feeds the ladder")
	check(g.profile.d.get("director") is Dictionary,"a fresh save keeps the director's day state")
	check(g.profile.normalise(g.profile.d).has("director"),"the director's state survives a reload")
	check("director" in g.profile.memory.AREAS,"lesson answers keep their own context")
	# Entry points: journal row, journal LT, the HUD chip / O key.
	g.open_journal();g.selected=11;press("hz_a")
	check(g.mode=="orders" and g.orders.active and g.orders.phase=="hub","journal row 12 opens Órdenes de hoy")
	press("hz_b");check(g.mode=="world" and not g.orders.active,"B on the hub goes back to the barrio")
	g.open_journal();press("hz_prev");check(g.mode=="orders","journal LT opens the hub")
	press("hz_b");press("hz_orders");check(g.mode=="orders","the HUD chip (O) opens the hub")
	# Y: La Sombra's board inside the hub, and its B comes back here.
	press("hz_y");check(g.mode=="chase" and g.chase.from_orders,"hub Y opens the La Sombra board")
	press("hz_b");check(g.mode=="orders" and g.orders.active,"board B returns to the hub")
	# Go on the next chapter: you land at its door with the chapter card open.
	var at=-1
	for i in range(g.orders.cached_moves.size()):
		if at<0 and g.orders.cached_moves[i].kind=="chapter":at=i
	if check(at>=0,"the hub offers the next chapter"):
		var m=g.orders.cached_moves[at];g.orders.at=at;press("hz_a")
		check(g.mode=="chapter" and g.chapter_id==str(m.id),"Go opens that chapter's card")
		var door=g.living.chapter_door(str(m.id))
		check(g.room_id==str(m.building) or g.pos.distance_to(door)<1.7,"Go travels to the chapter building")
		var entry=g.living.chapter_menu(str(m.id))[g.selected]
		check(str(entry.id)==("boss" if m.deck=="boss" else "brief"),"Go points at the right card row")
		g.close_overlay()
		if not g.room_id.is_empty():g.leave_room()
	# Clinic: hub X, Dra. Valencia's heal, the clinic building's card, a finished treatment.
	g.profile.d.hp=3;g.orders.open();press("hz_x")
	check(g.mode=="orders" and g.orders.phase=="clinic" and g.profile.d.hp==g.max_health(),"hub X opens the Clinic and heals")
	press("hz_b");press("hz_b")
	g.profile.d.hp=3;g.talk("hayes");g.choose_dialog(0)
	check(g.mode=="orders" and g.orders.phase=="clinic" and g.profile.d.hp==g.max_health(),"Dra. Valencia's care opens the Clinic")
	g.orders.close()
	var clinic_cid=""
	for c in g.living.chapters:
		if c.building=="clinic":clinic_cid=c.id
	if check(not clinic_cid.is_empty(),"a chapter lives in the Clinic building"):
		check("clinic" in menu_ids(clinic_cid),"the Clinic building's card offers the Clinic")
		g.open_chapter(clinic_cid);g.chapter_choose({"id":"clinic","ok":true})
		check(g.mode=="orders" and g.orders.phase=="clinic","the card's Clinic row opens the Clinic screen")
		g.orders.close()
	g._on_training_finished({"clinic":true,"won":true})
	check(g.mode=="orders" and g.orders.phase=="clinic","a finished treatment goes back to the Clinic")
	g.orders.close()
	check(g.mode=="world","closing the hub leaves no overlay")
	# A rank-up shows its ceremony once the player is back in the barrio.
	var Esc=preload("res://src/escalera.gd")
	var cash=int(g.profile.d.cash)
	Esc.state(g.profile.d).best=1
	g.mode="world";g._process(.016)
	check(g.mode=="orders" and g.orders.phase=="ceremony","a rank-up opens its ceremony")
	press("hz_a");check(not g.orders.ceremony_due() and int(g.profile.d.cash)==cash+50,"the ceremony pays once and is acknowledged")
	press("hz_b");g.mode="world";g._process(.016)
	check(g.mode=="world","no second ceremony for the same rank")
	# El Director: a marked neighbour teaches; Rina's lesson rings on the family phone.
	g.director.load_data()
	var item=""
	for k in g.director.order:
		if item.is_empty() and str(g.director.items[k].cid)=="c01":item=str(k)
	if check(not item.is_empty(),"the director knows chapter 1's lines"):
		var vet=g.npcs.filter(func(n):return n.id=="vet")
		g.director.offers["vet"]={"item":item,"cid":"c01","since":0}
		check(g.director.markers().any(func(x):return x.npc_id=="vet") and not vet.is_empty(),"the marked neighbour gets a green i")
		g.close_overlay();g.talk("vet")
		check(g.mode=="director" and g.director.active,"talking to a marked neighbour runs the lesson")
		press("hz_menu");check(g.mode=="world" and not g.director.has_lesson("vet"),"leaving the lesson uses it up")
		g.director.offers["call:rina"]={"item":item,"cid":"c01","since":0}
		check(not g.incoming_call().is_empty(),"Rina's lesson shows as an incoming call")
		g.family.open();press("hz_rb")
		check(g.mode=="director" and g.director.lesson.get("call",false)==true,"RB on the family phone answers the call")
		press("hz_menu");check(g.mode=="world" and g.incoming_call().is_empty(),"the call is answered once")
	g.director.offers.clear()
	# Ritmo sees the real fight: the prompt clock and each answer.
	g.ritmo.reset();var before=int(g.ritmo.answers)
	g.start_training("c01","train")
	if check(g.mode=="training" and g.training.phase=="ask","chapter 1 training opens"):
		var it=g.training.item()
		check(g.ritmo.shown_id==str(it.id),"Ritmo starts the clock on the shown prompt")
		var slot=-1
		for s in range(g.training.order.size()):
			if slot<0 and it.choices[int(g.training.order[s])].get("ok",false)==true:slot=s
		g.training.answer(slot)
		check(int(g.ritmo.answers)==before+1 and g.ritmo.last_id==str(it.id),"Ritmo counts the answer")
		g.training.leave()
	g.training.active=false;g.close_overlay();g.ritmo.reset()
	g.profile.d=saved;g.pos=saved_pos;g.close_overlay()

func menu_ids(cid:String)->Array:
	return g.living.chapter_menu(cid).map(func(e):return str(e.id))

func pick(cid:String,id:String):
	g.selected=menu_ids(cid).find(id);press("hz_a")

func won_rows(count:int):
	for i in range(count):
		g.profile.d.chapters[g.living.chapters[i].id]={"stars_best":3,"train_done":true,"boss_won":true,"elite_won":false,"ribbon":true}

func chapter_shell():
	var saved=g.profile.d.duplicate(true);var saved_pos=g.pos
	if not g.room_id.is_empty():g.leave_room()
	g.close_overlay();g.chapter_chase={}
	var real=g.training
	var stub=load("res://tests/training_stub.gd").new(g)
	g.setup_training(stub)
	g.profile.d=g.profile.fresh();g.pos=Vector2(17,21)
	var L=g.living
	check(L.chapters.size()==14,"fourteen chapters loaded")
	for c in L.chapters:
		var b=L.chapter_building(c.id)
		if not check(not b.is_empty(),"chapter building on the map "+c.id):continue
		check(str(b.n)==str(c.name),"map plate uses the Spanish chapter name "+c.id)
		check(c.building=="spire" or g.content.rooms.has(c.building),"chapter room exists "+c.id)
		if g.content.rooms.has(c.building):
			check(g.content.rooms[c.building].objects.any(func(o):return o.get("action","")=="chapter"),"lesson sign inside "+c.id)
			check(str(g.content.rooms[c.building].title)==str(c.name),"room title is the chapter name "+c.id)
		var t=L.chapter_teacher(c.id)
		check(not str(t.name).is_empty(),"teacher named "+c.id)
		check(not t.person.is_empty() or g.content.portrait(t.cast)!=null,"teacher portrait or phone card "+c.id)
		if t.id in ["rina","tachi"]:check(t.call,"Florida teacher only by video call "+c.id)
	for room in ["huerto_casa","forest_cabin","coast_hut"]:
		check(not g.content.rooms[room].objects.any(func(o):return o.get("action","")=="chapter"),"side copy has no lesson "+room)
	check(not g.npcs.any(func(n):return n.id in ["okafor","lee","torres","rina","tachi","fredo","tari"]),"family still never on the map")
	# Every chapter's board move points to the actual door, with a reachable route endpoint.
	for i in range(L.chapters.size()):
		g.profile.d.chapters={}
		won_rows(i)
		L.sigue_key=""
		var c=L.chapters[i]
		var door=g.campaign_door()
		check(not door.is_empty() and str(door.id)==str(c.building) and Vector2(door.dx,door.dy)==g.target_location(),"campaign marker aligns with chapter "+c.id)
		g.route_on=true;g.refresh_route()
		var path=g.route
		check(not path.is_empty() and Vector2(path.back())==g.target_location(),"breadcrumb route reaches the actual door "+c.id)
		var previous=Vector2i(g.pos.round())
		var contiguous=true
		for cell in path:
			if g.blocked(cell,"") or absi(cell.x-previous.x)+absi(cell.y-previous.y)!=1:contiguous=false
			previous=cell
		check(contiguous,"breadcrumb corners follow adjacent walkable cells "+c.id)
		if not path.is_empty():
			var at=g.pos
			g.pos=Vector2(path.back())
			var nearby=g.nearest()
			check(nearby.get("kind","")=="enter" and nearby.get("id","")==door.id,"route endpoint offers the intended building "+c.id)
			g.pos=at
	# Migrated late saves have daily lanterns near doors (notably the library).
	g.profile.d.chapters={};won_rows(9);g.profile.d.chapter=9
	L.sigue_key="";g.refresh_route()
	var late_door=g.campaign_door()
	check(not late_door.is_empty() and late_door.id==L.chapters[9].building and not g.route.is_empty() and Vector2(g.route.back())==g.target_location(),"legacy daily lantern never replaces the main route endpoint")
	if not g.route.is_empty():
		var at=g.pos;g.pos=Vector2(g.route.back())
		check(g.nearest().get("id","")==late_door.id,"legacy daily lantern does not intercept A at the door")
		g.pos=at
	g.profile.d.chapter=0
	g.profile.d.chapters={}
	L.sigue_key="";g.refresh_route()
	# Walk to every chapter door with real steps: first everything but c01 is closed, then all open.
	for pass_no in range(2):
		for c in L.chapters:
			var b=L.chapter_building(c.id)
			if not check(reach("enter",b.id,Vector2(b.dx,b.dy)),"reach chapter door "+c.id):continue
			check(str(g.nearest().name).contains(str(c.name)),"door prompt names the chapter "+c.id)
			g.interact()
			if not check(g.mode=="chapter" and g.chapter_id==c.id,"door opens the chapter card "+c.id):
				g.close_overlay();continue
			var open=L.chapter_open(c.id)
			check(open==(pass_no==1 or c.id=="c01"),"unlock state %s pass %d"%[c.id,pass_no])
			var inside=g.content.rooms.has(b.id) and (open or not g.content.rooms[b.id].get("chapter_only",false))
			check((g.room_id==b.id)==inside,"door enters the building when it should "+c.id)
			var ids=menu_ids(c.id)
			if open:check(ids.slice(0,2)==["brief","boss"] and ids[-1]=="exit","open card menu "+c.id)
			else:
				var reason=L.chapter_lock_reason(c.id)
				check(not "brief" in ids and not "boss" in ids and reason.contains(str(L.chapters[L.chapter_number(c.id)-2].name)),"closed door names the chapter that opens it "+c.id)
			check(("tower" in ids)==(c.building=="spire"),"La Torre stays reachable from its door "+c.id)
			await g.get_tree().process_frame
			pick(c.id,"exit")
			check(g.mode=="world" and g.room_id=="","Salir returns to the map "+c.id)
		if pass_no==0:won_rows(14)
	# Menu gating, finish -> stars -> fixed pay once -> unlock.
	g.profile.d=g.profile.fresh();g.pos=Vector2(17,21)
	check(L.next_chapter()=="c01" and g.target_location()==L.chapter_door("c01") and g.objective().contains(str(L.chapters[0].name)),"Next move points at the first chapter")
	g.open_chapter("c01")
	var menu=L.chapter_menu("c01")
	check(not menu[1].ok and not str(menu[1].get("reason","")).is_empty(),"boss closed until training, with a reason")
	pick("c01","boss")
	check(g.mode=="chapter" and stub.opened.is_empty(),"a closed boss stays on the card")
	pick("c01","brief")
	check(g.mode=="training" and stub.deck=="brief" and stub.chapter=="c01","brief opens the training module")
	stub.finish(true,0)
	check(g.mode=="training" and stub.deck=="train","the brief leads into the training fight")
	var cash=g.profile.d.cash;var xp=g.profile.d.xp
	stub.finish(true,2)
	var row=L.chapter_row("c01")
	check(g.mode=="chapter" and row.train_done and row.stars_best==2,"training clear records stars")
	check(g.profile.d.cash==cash+25 and g.profile.d.xp==xp+20,"first training clear pays fixed pesos and XP")
	for s in [1,0,3]:
		g.start_training("c01","train");stub.finish(s>0,s)
	row=L.chapter_row("c01")
	check(row.train_done and row.stars_best==3 and g.profile.d.cash==cash+25,"replays and losses only raise stars, no second pay")
	check(menu_ids("c01")[1]=="boss" and L.chapter_menu("c01")[1].ok and not "elite" in menu_ids("c01"),"boss opens after training; no Revancha yet")
	pick("c01","boss")
	check(g.mode=="training" and stub.deck=="boss","room boss opens the boss deck")
	stub.finish(false,0)
	check(not L.chapter_row("c01").boss_won and not L.chapter_open("c02") and g.profile.d.cash==cash+25,"a lost boss changes nothing")
	g.start_training("c01","boss");stub.finish(true,3)
	row=L.chapter_row("c01")
	check(row.boss_won and row.ribbon and g.profile.d.cash==cash+70,"boss win: ribbon and fixed pay")
	check(L.chapter_open("c02") and L.next_chapter()=="c02" and g.target_location()==L.chapter_door("c02"),"next chapter opens and Next move moves on")
	check("elite" in menu_ids("c01"),"Revancha after the boss")
	pick("c01","elite");check(stub.deck=="elite","Revancha opens the elite deck")
	stub.finish(true,3);check(L.chapter_row("c01").elite_won and g.profile.d.cash==cash+100,"elite win pays once")
	g.start_training("c01","boss");stub.finish(false,0)
	check(L.chapter_row("c01").boss_won and L.chapter_row("c01").ribbon,"a later loss never takes the ribbon")
	g.start_training("c01","elite");stub.finish(true,3);check(g.profile.d.cash==cash+100,"no second elite pay")
	check(not L.chapter_open("c03") and L.chapter_lock_reason("c03").contains(str(L.chapters[1].name)),"route order: c03 waits for c02")
	# Old story chapter keeps the districts working.
	check(g.blocked(Vector2i(57,14),"") and g.profile.d.chapter==0,"El Huerto closed before c03")
	for cid in ["c02","c03"]:
		L.chapter_record({"chapter":cid,"deck":"train","won":true,"stars":3});L.chapter_record({"chapter":cid,"deck":"boss","won":true,"stars":3})
	check(g.profile.d.chapter==2 and not g.blocked(Vector2i(57,14),""),"c03 boss lifts the story to chapter 2 and opens El Huerto")
	L.chapter_record({"chapter":"c01","deck":"boss","won":true,"stars":3})
	check(g.profile.d.chapter==2,"the story chapter never goes back down")
	for cid in L.STORY_FOR:check(int(L.STORY_FOR[cid])>=0 and int(L.STORY_FOR[cid])<=9,"story mapping in range "+cid)
	check(int(L.STORY_FOR.c07)>=5 and int(L.STORY_FOR.c14)==9,"El Sendero by c07, La Costa after c14")
	# B closes the card inside the room; the lesson sign opens it again.
	g.enter_room("clinic");g.open_chapter("c02");press("hz_b")
	check(g.mode=="world" and g.room_id=="clinic","B keeps you in the room")
	obj("chapter");check(g.mode=="chapter" and g.chapter_id=="c02","the lesson sign reopens the card")
	pick("c02","exit");check(g.room_id=="","Salir leaves the room")
	# The chapter record survives a save normalisation and cannot be inflated.
	var raw=g.profile.d.duplicate(true)
	raw.chapters["c99x"]={"boss_won":true};raw.chapters["c05"]={"stars_best":9,"ribbon":true}
	var norm=g.profile.normalise(raw)
	check(norm.chapters.c01.boss_won and norm.chapters.c01.stars_best==3 and not norm.chapters.has("c99x"),"chapter marks survive a reload")
	check(norm.chapters.c05.stars_best==3 and not norm.chapters.c05.ribbon,"a ribbon needs a boss win")
	# Chapters 11-14: the boss is a La Sombra chase; a catch is the win.
	g.profile.d=g.profile.fresh();g.pos=Vector2(17,21)
	won_rows(10)
	g.profile.d.chapters["c11"]={"stars_best":2,"train_done":true,"boss_won":false,"elite_won":false,"ribbon":false}
	g.open_chapter("c11");pick("c11","boss")
	check(g.mode=="chase" and str(g.chase.key())=="f32" and g.chase.phase=="run" and not g.chase.elite,"c11 boss starts the f32 chase")
	g.chase.caught=false;g.chase.phase="end";g.chapter_chase_check()
	check(not L.chapter_row("c11").boss_won,"a chase without a catch is not a win")
	g.chase.leave();g.chapter_chase_check()
	check(g.mode=="chapter" and g.chapter_id=="c11","leaving the chase brings back the card")
	pick("c11","boss");g.chase.caught=true;g.chase.phase="end";g.chapter_chase_check()
	row=L.chapter_row("c11")
	check(row.boss_won and row.ribbon and L.chapter_open("c12") and g.profile.d.chapter>=7,"a catch wins the c11 boss")
	g.chase.leave();g.chapter_chase_check()
	g.profile.d.chapters["c12"]={"stars_best":1,"train_done":true,"boss_won":false,"elite_won":false,"ribbon":false}
	var ids=L.chapter_index.c12.boss.chase_ids.map(func(v):return str(v))
	var first=""
	for id in ids:
		if not g.chase.data().runs.has(id):first=id;break
	g.open_chapter("c12");pick("c12","boss")
	check(g.mode=="chase" and str(g.chase.key())==(first if not first.is_empty() else str(g.chase.key())) and str(g.chase.key()) in ids,"c12 boss starts one of its own chases")
	g.chase.leave();g.chapter_chase_check()
	for c in L.chapters.slice(10):
		for id in c.boss.chase_ids:check(g.chase.order_list.has(str(id)),"chase id exists %s %s"%[c.id,id])
	g.close_overlay()
	# Without the training module the card says so and stays put.
	g.training=null;g.open_chapter("c01");pick("c01","brief")
	check(g.mode=="chapter","no training module: the card stays open")
	g.close_overlay();g.chapter_chase={}
	g.training=null
	if real!=null:
		# The real module: the card opens it and B brings you back to the card with nothing recorded.
		g.setup_training(real)
		var before=L.chapter_row("c01")
		g.open_chapter("c01");pick("c01","brief")
		check(g.mode=="training" and real.active,"the card opens the real training module")
		await g.get_tree().process_frame
		for i in range(8):
			if g.mode!="training":break
			press("hz_b")
		check(g.mode=="chapter" and g.chapter_id=="c01" and L.chapter_row("c01")==before,"leaving the training returns to the card, nothing recorded")
		# A win is saved when the fight ends: quitting from the end card loses nothing, closing pays nothing twice.
		g.profile.d=g.profile.fresh();g.pos=Vector2(17,21)
		var cash0=int(g.profile.d.cash)
		g.start_training("c01","train")
		var guard=0
		while real.active and real.phase!="end" and guard<80:
			guard+=1
			var it=real.item()
			for s in range(real.order.size()):
				if it.choices[int(real.order[s])].get("ok",false)==true:real.action(real.SLOTS[s]);break
			real.tick(1.2);real.action("hz_a")
		check(real.phase=="end" and L.chapter_row("c01").train_done and int(g.profile.d.cash)>cash0,"the win and its pay are saved before the end card closes")
		var saved_disk=g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d)))
		check(saved_disk.chapters.c01.train_done,"the saved profile already holds the clear")
		var cash1=int(g.profile.d.cash)
		check(real.paid_line().contains("+%d pesos"%(cash1-cash0)),"the end card shows the pesos really paid")
		real.action("hz_a")
		check(g.mode=="chapter" and int(g.profile.d.cash)==cash1,"closing the end card pays nothing twice")
		g.start_training("c01","train");guard=0
		while real.active and real.phase!="end" and guard<80:
			guard+=1
			var it2=real.item()
			for s in range(real.order.size()):
				if it2.choices[int(real.order[s])].get("ok",false)==true:real.action(real.SLOTS[s]);break
			real.tick(1.2);real.action("hz_a")
		check(int(g.profile.d.cash)==cash1 and real.paid_line().contains("sin pesos nuevos"),"a replay pays nothing and the card says so")
		real.action("hz_a")
		g.close_overlay()
	g.profile.d=saved;g.pos=saved_pos;g.refresh_route()
