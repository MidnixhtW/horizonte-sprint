extends RefCounted

func walk(t,dest):
	var g=t.g;var p=Vector2i(dest)
	var path=g.pathfind(Vector2i(g.pos.round()),p)
	path.append(p)
	for cell in path:
		if g.pos.distance_to(Vector2(cell))>1.01:break
		g.move_grid(Vector2(cell)-g.pos)
	t.check(g.pos==Vector2(p),"walk to "+str(p))

func live(t,peace):
	var g=t.g;var d=g.duel
	if not t.check(g.mode=="duel" and not d.practice,"story enters real time duel"):return
	t.check(g.profile.d.roof_power in d.traits,"roof perk applies")
	t.pad(JOY_BUTTON_A)
	for frame in range(6000):
		if d.state in ["won","lost"]:break
		if d.state=="gale":
			var to=d.gale.SPOTS[d.gale.destination]-d.hero
			if to.length()<48:t.pad(JOY_BUTTON_A)
			else:d.tick(1.0/60,to.normalized())
			continue
		var delta=d.boss-d.hero
		if d.state=="warn" and d.timer<.09 and d.recharge<=0:t.pad(JOY_BUTTON_B)
		if d.state=="recover" and delta.length()<118 and d.dash<=0 and d.swing<=0:
			t.pad(JOY_BUTTON_Y if peace else JOY_BUTTON_X)
		d.tick(1.0/60,delta.normalized() if delta.length()>65 else Vector2.ZERO)
	t.check(d.state=="won" and d.gale.spent and d.gale.count==2,"guardian and two wind attacks defeated")
	t.pad(JOY_BUTTON_A)

func run(t):
	var g=t.g;var s=g.storm
	var original=g.profile.d.duplicate(true);var oldpos=g.pos
	turns(t)
	var p=g.plaza;var e=g.echoes
	for novice in [true,false]:
		g.close_overlay();g.pos=Vector2(17,21);g.profile.d=g.profile.fresh();g.profile.d.immersion=novice
		e.avoid=-1;e.rng.seed=31415;p.rng.seed=923
		# The opening no longer starts the lantern trail (src/living.gd opening_scene). Saves made
		# before the chapter loop still carry it: start one the way the old invitation did.
		t.check(not s.active(),"a fresh save has no lantern trail")
		s.invite(0 if novice else 1)
		if s.at(1) and (g.profile.d.immersion or g.profile.d.english):g.farol.begin()
		if novice:await preload("res://tests/farol_test.gd").new().run(t)
		else:t.check(g.mode=="world","experienced route skips demonstration")
		t.check(s.at(1) and s.goal()==e.DENS[0 if novice else 1],"first destination is a den")
		t.check(g.target_location()==g.living.board_target() and g.objective()==g.living.board_objective(),"an old trail save: the HUD still follows the board")
		g.start_cafe(true)
		t.check(g.job.is_empty() and s.at(1),"no cafe skip")
		var den=e.DENS[0 if novice else 1]
		walk(t,den);e.explore()
		if not t.check(g.mode=="echo","trail springs an ambush"):return
		t.pad(JOY_BUTTON_A)
		if novice:
			e.open_shot()
			var target=e.target
			e.hero=e.LANES[2-target]
			t.pad(JOY_BUTTON_X)
			for j in range(180):e.tick(1.0/60,0)
			t.check(e.state=="shot" and e.target==target and e.assisted and e.shield and e.hp==3,"wrong throw pauses to teach without damage")
			t.check(e.retry_line!="" and e.timer>0,"correction survives flight timeout")
			e.hurt("physical hit")
			t.check(not e.shield and e.hp==3,"spark absorbs one physical hit")
			e.begin()
		load("res://tests/echo_test.gd").new().fight(t,60)
		t.pad(JOY_BUTTON_B)
		t.check(s.at(2) and s.goal()==p.GATE and g.target_location()==g.living.board_target(),"echo opens plaza hunt; the marker stays on the board")
		g.talk("vet")
		t.check(g.dialog.get("key","")!="lantern_clue","old clue cannot skip guardian")
		g.close_overlay()
		t.check(t.reach("plaza","calle",p.GATE),"can reach plaza")
		t.pad(JOY_BUTTON_A);t.pad(JOY_BUTTON_A)
		if novice:
			p.hero=p.POSTS[(p.target+1)%4]
			p.tick(12,Vector2.ZERO)
			t.check(p.state=="hunt" and p.health==3 and p.guided,"wrong ring gives help before charging")
		load("res://tests/plaza_test.gd").new().play(t,novice,60)
		t.pad(JOY_BUTTON_B)
		t.check(s.at(3) and g.profile.d.roofs,"rooftops open")
		var jump=0 if novice else 2
		t.check(t.reach("roof",str(jump),p.ROOFS[jump]),"choice of roof")
		t.pad(JOY_BUTTON_A);p.fly(.8)
		t.check(s.at(4) and g.profile.d.roof_power==("brisa" if novice else "fuego"),"roof route grants distinct powers")
		g.start_market(true)
		t.check(g.job.is_empty() and s.at(4),"no market skip")
		for i in range(3):
			var center=s.center()
			for v in s.SIDES:t.check(not g.blocked(Vector2i(center+v)),"clear search zone")
			if i==0 and novice:
				walk(t,center+s.SIDES[(s.side()+1)%4])
				t.pad(JOY_BUTTON_A)
				var stamp=g.profile.d.memory.clock
				g.setting(0);g.setting(0)
				t.check(g.profile.d.wind_aid,"English assistance remains after toggling off")
				t.pad(JOY_BUTTON_A);t.trigger(JOY_AXIS_TRIGGER_RIGHT)
				t.check(stamp==g.profile.d.memory.clock and g.profile.d.wind_tried and g.profile.d.wind_aid,"wrong answers never farm")
			g.checkpoint()
			var stored=g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d)))
			t.check(stored.storm and stored.wind_order==g.profile.d.wind_order and stored.wind_step==i and stored.wind_tried==g.profile.d.wind_tried,"same challenge on reload")
			g.profile.d=stored
			walk(t,center+s.SIDES[s.side()])
			t.check(g.nearest().kind=="wind","evidence is an action on the map")
			await g.get_tree().process_frame
			t.pad(JOY_BUTTON_A)
		t.check(s.at(5) and g.profile.d.discovered.size()==3,"all evidence secured")
		for who in ["bell","rivera"]:
			t.check(t.reach("npc",who,g.npc_position(who)),"walk to witness")
			t.pad(JOY_BUTTON_A)
			if who=="bell":
				preload("res://tests/voices_test.gd").new().interview(t,novice)
				continue
			t.check(g.dialog.think,"retell before comparing")
			t.pad(JOY_BUTTON_A);g.choose_dialog(g.dialog.correct)
		g.family.dial("baye")
		for j in range(2):g.choose_dialog(g.dialog.correct)
		t.check(s.guard_needed(),"region guardian needed")
		g.talk("ruiz");t.check(g.mode=="world" and s.at(6),"early accusation blocked")
		var id="huerto" if novice else "sendero"
		var boss=g.living.encounter_index[id]
		t.check(t.reach("encounter",id,Vector2(boss.x,boss.y)),"walk to chosen guardian")
		t.pad(JOY_BUTTON_A);live(t,novice)
		t.check(not s.guard_needed() and g.target_location()==g.living.board_target(),"guardian opens testimony; the marker stays on the board")
		t.check(t.reach("npc","ruiz",g.npc_position("ruiz")),"testify")
		t.pad(JOY_BUTTON_A)
		preload("res://tests/voices_test.gd").new().testify(t,novice)
		t.npc("rivera",0)
		live(t,novice)
		t.check(g.profile.d.chapter==8 and g.profile.d.outcome==("peace" if novice else "victory"),"different combat outcomes")
		t.check(t.reach("npc","boone",g.npc_position("boone")),"Emily at finale")
		t.pad(JOY_BUTTON_A)
		preload("res://tests/voices_test.gd").new().ending(t,novice)
		t.check(g.profile.d.chapter==9 and g.mode=="festival" and not s.active(),"storm ending")
		t.check(g.profile.d.supported==(6 if novice else 0) and g.profile.d.written==(0 if novice else 6),"guided answers stay separate from written ones")
		print("STORM novice=",novice,"  ",g.profile.memory.stats(g.profile.d),"  ",g.profile.d.echoes,"  ",g.profile.d.bosses)
		t.pad(JOY_BUTTON_B)
	g.profile.d=original;g.pos=oldpos;e.avoid=-1;e.rng.randomize();p.rng.randomize();g.close_overlay()

func turns(t):
	var g=t.g;var d=g.duel;var gale=d.gale
	var bad=g.profile.normalise({"storm":true,"chapter":1,"activity":{"kind":"cafe","story":true,"orders":[0],"tray":[],"index":0}})
	t.check(bad.activity.is_empty(),"stale job cannot skip the new opening")
	for order in [[0,3,1],[0,1,3],[3,0,1],[1,0,3],[3,1,0],[1,3,0],[2,3,1],[1,2,3],[3,2,1],[3,1,2],[1,3,2],[2,1,3]]:
		var saved={"storm":true,"chapter":4,"wind_order":order}
		t.check(g.profile.normalise(JSON.parse_string(JSON.stringify(saved))).wind_order==order,"every direction permutation survives JSON")
	for chapter in [2,6,7]:
		g.close_overlay();g.profile.d=g.profile.fresh()
		g.profile.d.chapter=chapter;g.profile.d.storm=true
		g.start_battle(chapter==7,"" if chapter==7 else "huerto")
		t.pad(JOY_BUTTON_B)
		t.check(g.mode=="combat","turn path available")
		for turn in range(30):
			if g.combat.finished:break
			if g.mode=="duel":
				t.check(d.state=="gale","turn path keeps wind mechanic")
				var start=d.timer
				d.tick(.35,Vector2.ZERO)
				t.check(d.timer==start,"untimed wind for turn path")
				if gale.count==0:
					d.hero=gale.SPOTS[(gale.destination+1)%4]
					t.pad(JOY_BUTTON_A)
					var hp=g.combat.hp
					t.pad(JOY_BUTTON_A)
					t.check(hp>0 and g.combat.hp==hp and gale.guided,"wrong shelter costs one hit until exit")
				d.hero=gale.SPOTS[gale.destination]
				t.pad(JOY_BUTTON_A)
			else:
				g.cooldown=0
				g.battle_turn({"charge":"dodge","sweep":"dodge","guard":"focus","feint":"focus","open":"parley"}[g.combat.intent])
		t.check(gale.spent and gale.count==2 and g.mode=="combat" and g.combat.get("paid",false),"turn win requires both shelters")
		g.combat={}
		g.close_overlay()
