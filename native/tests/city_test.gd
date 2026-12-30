extends RefCounted
func run(t):
	var g=t.g;var c=g.city;var duel=g.duel
	var backup=g.profile.d;var here=g.pos
	g.close_overlay();g.profile.d=g.profile.normalise({"chapter":9,"promise":"valor","storm":true,"roof_power":"brisa","pace":99,"spanish":-99})
	var d=g.profile.d
	t.check(d.pace==2 and d.spanish==-2,"independent save limits")
	d.minute=1130
	await g.get_tree().process_frame
	for day in range(1,13):
		d.day=day
		var dest=c.center()+g.storm.SIDES[c.side()]
		t.check(not g.blocked(Vector2i(dest)) and not g.pathfind(Vector2i(17,21),Vector2i(dest)).is_empty(),"reachable rival "+str(dest))
	g.pos=c.center()+g.storm.SIDES[(c.side()+1)%4]
	t.pad(JOY_BUTTON_A);t.check(g.mode=="world","wrong ember gives rumor")
	g.pos=c.center()+g.storm.SIDES[c.side()]
	t.pad(JOY_BUTTON_A)
	if not t.check(g.mode=="duel","ember starts fight"):return
	t.check("eco" in duel.traits,"the neighborhood backs the public promise")
	t.pad(JOY_BUTTON_X);t.check(duel.spear,"switch weapons before combat")
	await g.get_tree().process_frame
	t.pad(JOY_BUTTON_A);var fast=duel.duration
	for i in range(2400):
		if duel.state=="lost":break
		duel.tick(1.0/60,Vector2.ZERO)
	t.check(duel.state=="lost" and d.pace==1 and d.spanish==-2,"standing still loses and eases timing only")
	t.pad(JOY_BUTTON_A)
	t.check(g.combat.damage==7,"loss reduces incoming damage on retry")
	duel.telegraph();t.check(duel.duration>fast,"more warning on retry")
	duel.reset()
	preload("res://tests/storm_test.gd").new().live(t,false)
	t.check(d.rival_day==d.day and d.rival_wins==1 and not c.available(),"live victory changes rumors")
	var cash=d.cash
	c.investigate();t.check(g.mode=="world" and d.cash==cash,"cannot farm")
	d.day+=1
	g.pos=c.center()+g.storm.SIDES[c.side()]
	t.pad(JOY_BUTTON_A)
	if not t.check(g.mode=="duel" and g.combat.max_enemy==56,"rival armors against prior strategy"):return
	t.pad(JOY_BUTTON_B)
	for i in range(50):
		if g.combat.finished:break
		if g.mode=="duel":
			if duel.gale.count==0:
				d.pace=0
				duel.hero=duel.gale.SPOTS[(duel.gale.destination+1)%4]
				t.pad(JOY_BUTTON_A)
				t.check(g.combat.get("mistakes",0)==1,"a missed shelter prevents a pace increase")
			duel.hero=duel.gale.SPOTS[duel.gale.destination]
			t.pad(JOY_BUTTON_A)
		else:g.battle_turn({"charge":"dodge","sweep":"dodge","guard":"focus","feint":"focus","open":"parley"}[g.combat.intent])
	t.check(g.combat.paid and d.rival_method=="peace" and d.rival_wins==2,"turn truce saved")
	t.check(d.pace==0,"a recovered mistake does not raise pace")
	var saved=g.profile.normalise(JSON.parse_string(JSON.stringify(d)))
	t.check(saved.rival_day==d.day and saved.rival_method=="peace" and saved.rival_wins==2,"rival survives reload")
	g.profile.d=backup;g.pos=here;g.combat={};g.close_overlay()
