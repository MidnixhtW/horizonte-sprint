extends RefCounted

func fight(t,rate):
	var e=t.g.echoes
	for frame in range(50*rate):
		if e.state in ["won","lost"]:break
		var axis=0.0
		if e.state in ["attack","wind"]:
			match e.pattern:
				0:
					if e.state=="attack" and absf(e.hero-e.threat)<126 and e.wait==0:
						t.pad(JOY_BUTTON_B)
				1:
					axis=1 if e.mark<640 else -1
				2:
					var gap=310+clampi(roundi((e.hero-310)/220),0,3)*220
					if absf(gap-e.hero)>9:axis=signf(gap-e.hero)
		elif e.state=="shot":
			var d=e.LANES[e.target]-e.hero
			if absf(d)>10:axis=signf(d)
			else:t.pad(JOY_BUTTON_X)
		e.tick(1.0/rate,axis)
	t.check(e.state=="won" and e.hp==3,"no-hit den %d at %d Hz"%[e.index,rate])

func run(t):
	var g=t.g;var e=g.echoes
	var old=g.profile.d.duplicate(true);var pos=g.pos
	g.close_overlay();g.profile.d=g.profile.fresh();g.pos=Vector2(17,21)
	e.rng.seed=31415
	t.check(e.points().is_empty() and not e.available(3),"hideouts off the map")
	for i in range(4):
		if i==3:
			t.check(not e.available(i),"orchard gate still applies")
			g.profile.d.chapter=2
		var goal=Vector2i(e.DENS[i])
		var path=g.pathfind(Vector2i(g.pos.round()),goal)
		t.check(not path.is_empty() and not g.blocked(goal),"reachable secret %d"%i)
		for cell in path:
			g.move_grid(Vector2(cell)-g.pos)
		g.move_grid(Vector2(goal)-g.pos)
		g.focus_paused=true;e.explore()
		t.check(g.mode=="world","focus loss prevents trap")
		g.focus_paused=false;e.explore()
		t.check(g.mode=="echo" and e.index==i and e.first,"ambush on approach")
		await g.get_tree().process_frame
		t.pad(JOY_BUTTON_B)
		g.moving=true;e.explore()
		t.check(g.mode=="world" and g.pos==Vector2(goal),"retreat grace")
		g.pos=e.DENS[i]+Vector2(0,4);e.explore()
		g.pos=e.DENS[i];e.explore()
		t.pad(JOY_BUTTON_A)
		t.pad(JOY_BUTTON_START)
		var timer=e.timer;e.tick(1,1)
		t.check(e.timer==timer and e.paused,"pause freezes")
		t.pad(JOY_BUTTON_B)
		for j in range(2000):
			if e.state=="lost":break
			if j%6==0:t.pad(JOY_BUTTON_X)
			e.tick(.016,0)
		t.check(e.state=="lost" and not e.cleared(i),"blind spam loses")
		t.pad(JOY_BUTTON_A)
		fight(t,[40,60,90,60][i])
		t.check(e.cleared(i) and e.points().size()==i+1,"one unlock per hideout")
		t.pad(JOY_BUTTON_B)
		t.check(g.mode=="world" and g.nearest().get("kind","")=="echo","return at shortcut")
		t.check(g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d))).echoes==g.profile.d.echoes,"unlocks survive reload")
	g.burst_wait=0;g.burst_left=0;g.burst(Vector2.RIGHT)
	t.check(g.burst_wait==.5,"last secret improves outdoor burst")
	g.burst_left=0;g.burst_wait=0
	for i in [3,0,1,2]:
		t.pad(JOY_BUTTON_A)
		t.check(e.hits==0 and e.hp==3,"travel resets encounter display")
		t.pad(JOY_BUTTON_X)
		t.check(g.mode=="world" and g.pos==e.DENS[(i+1)%4],"linked route %d"%i)
	g.profile.d.immersion=false
	t.pad(JOY_BUTTON_A);t.pad(JOY_BUTTON_A)
	e.open_shot()
	t.check(not e.assisted and g.last_voice==e.cue(),"advanced clue without translation")
	var start=e.timer
	t.pad(JOY_BUTTON_Y);t.pad(JOY_BUTTON_LEFT_SHOULDER);t.pad(JOY_BUTTON_LEFT_SHOULDER)
	t.check(e.assisted and is_equal_approx(e.timer,start+1.6),"limited repeat time")
	e.hero=e.LANES[e.target]
	t.pad(JOY_BUTTON_B);t.pad(JOY_BUTTON_X)
	t.check(e.state=="flight" and e.dash==0,"cast stops dash")
	e.tick(.25,0)
	t.check(e.hits==1,"dash cancel hits named echo")
	e.open_shot()
	e.hero=e.LANES[(e.target+1)%3]
	t.pad(JOY_BUTTON_X);t.pad(JOY_BUTTON_X);e.tick(.25,0)
	t.check(e.hp==2 and e.hits==1,"false target costs one heart")
	t.pad(JOY_BUTTON_START);t.pad(JOY_BUTTON_Y)
	t.check(g.mode=="world" and g.profile.d.cash==55 and g.profile.d.echoes.size()==4,"no repeat rewards")
	t.check(g.profile.normalise({"echoes":["cat","cat","donkey","junk"]}).echoes==["cat"],"discard invalid shortcuts")
	e.avoid=-1;e.rng.randomize();g.pos=pos;g.profile.d=old;g.close_overlay()
