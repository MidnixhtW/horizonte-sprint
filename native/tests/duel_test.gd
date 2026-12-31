extends RefCounted
func run(t):
	var g=t.g
	var d=g.duel
	g.mode="title";g.selected=0
	var original=g.profile.d.duplicate(true)
	d.rng.seed=785
	for method in ["talk","strike"]:
		d.begin(true);d.state="recover";d.timer=.9;d.safe=true;d.riposte=1
		d.hero=d.boss-Vector2(95,0)
		d.action("hz_y" if method=="talk" else "hz_x")
		d.action("hz_x" if method=="talk" else "hz_y")
		t.check((g.combat.respect>0)==(method=="talk") and (g.combat.enemy<g.combat.max_enemy)==(method=="strike"),"only one path per opening "+method)
		d.exit()
	for kind in ["charge","feint","sweep"]:
		for dir in [Vector2.UP,Vector2.RIGHT]:
			d.begin(true);d.state="warn";d.attack=kind;d.timer=.055
			d.hero=Vector2(640,470);d.boss=Vector2(760,470)
			d.start=d.boss;d.aim=d.hero;d.line_dir=Vector2.LEFT;d.heading=dir
			d.action("hz_b")
			for frame in range(4):d.tick(1.0/60,Vector2.ZERO)
			var perfect=kind=="sweep" or (kind=="charge" and dir==Vector2.UP) or (kind=="feint" and dir==Vector2.RIGHT)
			t.check(d.safe and (d.riposte>0)==perfect,"directional window "+kind+str(dir))
			d.exit()
	d.begin(true);d.state="warn";d.attack="feint";d.timer=.25
	d.hero=Vector2(640,470);d.boss=Vector2(530,470)
	d.start=d.boss;d.aim=d.hero;d.line_dir=Vector2.LEFT
	d.tick(.016,Vector2.ZERO)
	t.check(d.line_dir==Vector2.RIGHT,"feint tracks a player crossing behind the boss")
	d.exit()
	for wave in range(3):
		for key in ["hz_a","hz_x","hz_y"]:
			d.begin(true);d.wave=wave;d.reset();d.action("hz_a")
			for frame in range(3600):
				if d.state in ["lost","perk","won"]:break
				if frame%6==0:d.action(key)
				d.tick(1.0/60,Vector2.ZERO)
			t.check(d.state=="lost","stationary spam loses wave %d with %s"%[wave,key])
			d.exit()

	t.pad(JOY_BUTTON_X)
	t.check(g.mode=="duel" and d.practice,"title opens live practice")
	await g.get_tree().process_frame
	t.pad(JOY_BUTTON_A)
	d.tick(.01,Vector2.LEFT)
	t.pad(JOY_BUTTON_START)
	var pos=d.hero
	var time=d.timer
	d.tick(.1,Vector2.RIGHT)
	t.check(d.pause and d.hero==pos and d.timer==time,"pause freezes movement and attacks")
	t.pad(JOY_BUTTON_B)
	t.check(not d.pause and d.dash==0,"resume never consumes dash")
	for i in range(1500):
		d.tick(1.0/60,Vector2.ZERO)
		if d.state=="lost":break
	t.check(d.state=="lost","idle player defeated")
	t.pad(JOY_BUTTON_A)
	t.check(d.state=="ready" and g.combat.hp==24,"retry restores health")
	for i in range(3):
		t.pad(JOY_BUTTON_A)
		t.check(d.attack==["charge","sweep","feint"][i],"different opening pattern")
		await g.get_tree().process_frame
		for frame in range(3000):
			if d.state in ["lost","won","perk"]:break
			var delta=d.boss-d.hero
			var axis=delta.normalized() if delta.length()>65 else Vector2.ZERO
			if d.state=="warn" and d.timer<.09 and d.recharge<=0:t.pad(JOY_BUTTON_B)
			if d.state=="recover" and d.swing<=0 and d.dash<=0 and delta.length()<145:t.pad(JOY_BUTTON_X)
			d.tick(1.0/60,axis)
		t.check(d.state==("perk" if i<2 else "won"),"live round won "+str(i))
		if d.state=="perk":
			t.pad(JOY_BUTTON_X if i==0 else JOY_BUTTON_A)
			t.check(d.traits.size()==i+1,"perks stack")
	t.pad(JOY_BUTTON_A)
	t.check(g.mode=="title" and g.profile.d==original,"training keeps campaign untouched")
	g.close_overlay()
	g.profile.d.chapter=7
	g.profile.d.expedition_badges=g.journey.routes.map(func(r):return r.id)
	g.start_battle(true);g.cooldown=.19
	t.trigger(JOY_AXIS_TRIGGER_RIGHT)
	t.check(d.traits==["brisa","vida","eco","fuego"],"earned badges grant live abilities")
	t.check(g.mode=="duel" and not d.practice,"RT from campaign")
	t.pad(JOY_BUTTON_B)
	t.check(g.mode=="combat","return to turn mode")
	g.cooldown=0;t.trigger(JOY_AXIS_TRIGGER_RIGHT);t.pad(JOY_BUTTON_A)
	for frame in range(3000):
		if d.state in ["won","lost"]:break
		var delta=d.boss-d.hero
		if d.state=="warn" and d.timer<.08 and d.recharge<=0:t.pad(JOY_BUTTON_B)
		if d.state=="recover" and delta.length()<190:t.pad(JOY_BUTTON_Y)
		d.tick(1.0/60,delta.normalized() if delta.length()>60 else Vector2.ZERO)
	t.check(d.state=="won" and g.profile.d.outcome=="peace" and g.profile.d.chapter==8,"live peaceful victory advances story")
	var paid=g.profile.d.cash
	g.settle_victory()
	t.check(g.profile.d.cash==paid and g.profile.d.chapter==8,"one reward only")
	t.pad(JOY_BUTTON_A)
	g.profile.d=original
	g.close_overlay()
	g.motion_grace=0
	var initial=g.pos
	g.burst(Vector2.RIGHT)
	t.check(g.burst_left>0,"outdoor burst starts")
	var facing=g.burst_vector
	g.burst(Vector2.LEFT)
	t.check(g.burst_vector==facing,"burst has a cooldown")
	# A route-aligned burst can last up to 0.21 seconds.
	for frame in range(13):
		g._physics_process(1.0/60)
		t.check(not g.blocked(Vector2i(g.pos.round())),"burst stays in walkable area")
	t.check(g.burst_left<=0 and g.pos!=initial,"burst moves and ends")
	g.pos=initial;g.burst_wait=0;d.rng.randomize()
