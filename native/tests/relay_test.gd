extends RefCounted

func finish(t,pad):
	var g=t.g;var r=g.relay
	var rain=preload("res://tests/rain_test.gd").new()
	for n in range(3):
		if not t.check(g.mode=="relay" and r.stage==n and g.profile.d.chapter==8,"required rescue round "+str(n)):return
		g.festival.choose(0,true)
		t.check(g.profile.d.chapter==8,"no premature festival")
		t.pad(JOY_BUTTON_START)
		g.profile.d.relay=r.restore(JSON.parse_string(JSON.stringify(g.profile.d.relay)))
		g.talk("boone")
		t.check(g.mode=="relay" and r.stage==n,"resume the current signal")
		if n>0:
			preload("res://tests/rain_test.gd").new().play(t,pad,n)
			if not t.check(r.phase=="radio","back to Emily"):return
		var s=r.example
		t.check(not r.accepts("No "+s) and not r.accepts(s+" no") and r.accepts(s),"direction and negation")
		t.check(not r.accepts(["Ve "+r.MOVE[r.mine],"Estaba "+r.PLACE[r.ally]+". Ahora está "+r.PLACE[r.old],"Ve "+r.MOVE[r.mine]+" y yo voy "+r.MOVE[r.ally]][n]),"swapped places rejected")
		t.check(r.options.size()==3 and r.options.filter(func(o):return r.accepts(o)).size()==1 and s in r.options,"one right order among three cards")
		var wrong=r.options.filter(func(o):return not r.accepts(o))[0]
		var cash=g.profile.d.cash
		rain.send(t,wrong)
		t.check(r.phase=="radio" and r.hint and r.tried.size()==1 and g.profile.d.cash==cash,"a wrong card gives help and costs nothing")
		rain.send(t,s)
		if not t.check(r.phase=="run" and r.repair=="","submitted a valid order"):return
		var before=r.remaining
		g.focus_paused=true;r.tick(5,1);g.focus_paused=false
		t.check(before==r.remaining,"focus freezes rescue")
		t.pad(JOY_BUTTON_X)
		t.check(r.phase=="run","early catch fails")
		if pad:r.tick(6,0);t.check(r.slow,"miss buys time")
		for i in range(500):
			r.tick(1.0/60,signf(r.X[r.mine]-r.hero))
			if r.remaining<=1 and absf(r.hero-r.X[r.mine])<50:break
		t.pad(JOY_BUTTON_X);t.pad(JOY_BUTTON_X)
		t.check(r.phase=="lit","ready at the correct post")
		r.tick(1.2,0)
	t.check(g.mode=="festival" and g.profile.d.relay.is_empty(),"rescue closes once")

	var before_practice=g.profile.d.duplicate(true)
	var test=preload("res://tests/rain_test.gd").new()
	for round_no in [1,2]:
		t.trigger(JOY_AXIS_TRIGGER_RIGHT)
		if not t.check(g.mode=="relay" and r.practice and r.phase=="rain","festival practice"):return
		var friend=r.stage==1
		test.send(t,"¿Me prestas el paraguas hasta mañana?" if friend else "¿Me presta la linterna hasta mañana?")
		test.send(t,"Te lo devuelvo esta noche." if friend else "Se la devuelvo esta tarde.")
		t.check(r.phase=="rain" and r.rain.turn==1,"old time cannot solve return visit")
		test.send(t,"Te lo devuelvo esta tarde." if friend else "Se la devuelvo esta noche.")
		t.check(r.phase=="radio","new return time")
		if round_no==1:
			test.send(t,r.example)
			for i in range(255):r.tick(1.0/60,signf(r.X[r.mine]-r.hero))
			t.pad(JOY_BUTTON_X);r.tick(1.2,0)
		else:t.pad(JOY_BUTTON_START)
		t.check(g.festival.retell==(round_no==1),"retell only after the catch")
		t.check(g.mode=="festival" and before_practice==g.profile.d,"practice never changes the save")

func watch(t):
	var g=t.g;var r=g.relay
	g.mode="title"
	var before=g.profile.d.duplicate(true)
	t.pad(JOY_BUTTON_Y)
	t.check(g.mode=="relay" and r.watching,"watch from title")
	t.pad(JOY_BUTTON_A);r.tick(1,1)
	t.check(r.paused and r.elapsed==0,"watch pause")
	t.pad(JOY_BUTTON_A)
	for i in range(5400):
		if i==500:t.pad(JOY_BUTTON_X);t.trigger(JOY_AXIS_TRIGGER_RIGHT);g.checkpoint()
		r.tick(1.0/60,1)
	t.check(r.phase=="done" and r.step==r.events.size() and g.profile.d==before,"replay cannot award progress")
	t.pad(JOY_BUTTON_B)
	t.check(g.mode=="title","exit to title")
	for bad in [null,[],{"plan":"valor","stage":-1},{"plan":"juntos","stage":3},{"plan":"juntos","stage":1.2},{"plan":"bad","stage":0}]:
		t.check(r.restore(bad).is_empty(),"invalid signal checkpoint")
	g.close_overlay()
