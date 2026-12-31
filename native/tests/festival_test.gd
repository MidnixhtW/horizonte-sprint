extends RefCounted

func play(t,peace,rate):
	var d=t.g.duel
	for i in range(3):
		t.check(d.state=="ready" and d.wave==i,"run enters guardian %d"%i)
		t.pad(JOY_BUTTON_A)
		for frame in range(80*rate):
			if d.state in ["won","perk","lost"]:break
			var axis=Vector2.ZERO
			if d.state=="warn" and d.timer<.105 and d.dash<=0 and d.recharge<=0:
				t.pad(JOY_BUTTON_B)
			if d.state=="recover" and d.safe:
				if d.hero.distance_to(d.boss)>110:axis=d.hero.direction_to(d.boss)
				elif d.dash<=0 and d.swing<=0:t.pad(JOY_BUTTON_Y if peace else JOY_BUTTON_X)
			d.tick(1.0/rate,axis)
		t.check(d.state==("won" if i==2 else "perk"),"legitimate clear at %d Hz"%rate)
		if d.state=="perk":t.pad(JOY_BUTTON_A)
	t.check(d.truces==(3 if peace else 0),"negotiated endings counted separately")
	t.check(t.g.profile.d.luz_best>0,"successful run records time")

func run(t):
	var g=t.g;var d=g.duel
	var before=g.profile.d.duplicate(true)
	g.profile.d=g.profile.fresh();g.close_overlay()
	g.open_journal();t.pad(JOY_BUTTON_X)
	t.check(g.mode=="journal","festival gated")
	g.close_overlay()
	for path in [0,1]:
		g.profile.d=g.profile.fresh()
		var q=g.profile.d
		q.chapter=8;q.outcome="peace" if path==0 else "victory"
		q.immersion=path==0
		g.talk("boone")
		preload("res://tests/voices_test.gd").new().ending(t,path==0)
		t.check(q.chapter==9 and q.promise==["juntos","valor"][path],"final choice remembered")
		t.check(q.cash==135 and q.xp==70,"one completion award")
		t.check(g.mode=="festival" and g.festival.help==(path==0),"ending scaffold")
		var pl=g.festival.prompt_lines(path==0)
		t.check(pl[0].begins_with("¿") and pl[1]!="" and pl[2].contains("La última luz") and not (pl[2]+pl[3]).contains("fights"),"the festival panel is Spanish first, English under it, and names the run its reward is for")
		t.check(("escalera" in g.last_voice)==(path==0) and ("Andrés" in g.last_voice)==(path==1),"ending reflects two choices")
		var memory=q.memory.duplicate(true)
		t.pad(JOY_BUTTON_Y);t.pad(JOY_BUTTON_X);t.pad(JOY_BUTTON_LEFT_SHOULDER)
		t.check(g.festival.example and q.memory==memory,"speech ungraded")
		await g.get_tree().process_frame
		t.pad(JOY_BUTTON_B);g.open_journal();t.pad(JOY_BUTTON_X)
		t.check(g.mode=="festival" and not g.festival.example,"fresh retelling")
		t.pad(JOY_BUTTON_A)
		t.check(d.festival_run and d.order.has(0) and d.order.has(1) and d.order.has(2),"three different guardians")
		t.pad(JOY_BUTTON_A)
		for i in range(3600):
			if d.state=="lost":break
			d.tick(.016,Vector2.ZERO)
		t.check(d.state=="lost" and q.luz_best==0,"idle loses")
		t.pad(JOY_BUTTON_A)
		t.check(d.wave==0 and d.traits.is_empty() and g.combat.hp==24,"fresh run on retry")
		play(t,path==0,40 if path==0 else 60)
		var best=q.luz_best
		d.finish();t.pad(JOY_BUTTON_A)
		t.check(g.mode=="journal" and q.luz_best==best and q.cash==135 and q.xp==70,"no duplicate pay or record")
		var loaded=g.profile.normalise(JSON.parse_string(JSON.stringify(q)))
		t.check(loaded.promise==q.promise and is_equal_approx(loaded.luz_best,best),"save round trip")
		t.pad(JOY_BUTTON_X);t.pad(JOY_BUTTON_A)
		d.state="recover";d.safe=true;d.timer=.9;d.riposte=1;d.hero=d.boss-Vector2(98,0)
		g.combat.hp=9;g.combat.respect_goal=3
		t.pad(JOY_BUTTON_Y)
		t.check(g.combat.respect==3+path,"courage boosts perfect negotiations")
		t.pad(JOY_BUTTON_X)
		t.check(g.combat.hp==(15 if path==0 else 9),"shared light heals between rounds")
		d.state="recover";d.safe=true;d.timer=.9;d.riposte=1;d.hero=d.boss-Vector2(98,0)
		t.pad(JOY_BUTTON_X)
		t.check(g.combat.max_enemy-g.combat.enemy==15+4*path,"courage stacks with fire")
		t.pad(JOY_BUTTON_START);t.pad(JOY_BUTTON_Y)
		t.check(g.mode=="journal" and not d.festival_run and q.luz_best==best,"quit preserves best")
		g.close_overlay()
	g.profile.d=g.profile.normalise({"chapter":9,"cash":162,"xp":84})
	g.open_journal();t.pad(JOY_BUTTON_X)
	t.check(g.mode=="dialog","legacy save offers choice")
	t.pad(JOY_BUTTON_B);g.open_journal();t.pad(JOY_BUTTON_X);t.pad(JOY_BUTTON_A)
	t.check(g.profile.d.promise=="juntos" and g.profile.d.cash==162 and g.profile.d.xp==84,"legacy save no duplicate reward")
	g.close_overlay();g.profile.d=before
