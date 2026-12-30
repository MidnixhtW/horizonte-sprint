extends RefCounted

func finish(t,pad):
	var g=t.g;var r=g.relay
	for n in range(3):
		if not t.check(g.mode=="relay" and r.stage==n and g.profile.d.chapter==8,"required rescue round "+str(n)):return
		g.festival.choose(0,true)
		t.check(g.profile.d.chapter==8,"no premature festival")
		t.pad(JOY_BUTTON_B)
		g.profile.d.relay=r.restore(JSON.parse_string(JSON.stringify(g.profile.d.relay)))
		g.talk("boone")
		t.check(g.mode=="relay" and r.stage==n,"resume the current signal")
		if n>0:
			preload("res://tests/rain_test.gd").new().play(t,pad,n)
			if not t.check(r.phase=="radio","back to Emily"):return
		var s=r.example
		t.check(not r.accepts("No "+s) and not r.accepts(s+" no") and r.accepts(s),"direction and negation")
		t.check(not r.accepts(["Ve "+r.MOVE[r.mine],"Estaba "+r.PLACE[r.ally]+". Ahora está "+r.PLACE[r.old],"Ve "+r.MOVE[r.mine]+" y yo voy "+r.MOVE[r.ally]][n]),"swapped places rejected")
		t.pad(JOY_BUTTON_Y);t.trigger(JOY_AXIS_TRIGGER_RIGHT)
		t.check(r.phase=="radio" and r.hint,"mistakes give help")
		if pad:
			for word in s.to_lower().replace(".","").split(" "):
				if not t.check(word in r.bank,"buildable "+word):return
				for i in range(r.bank.size()):
					if r.bank[r.cursor]==word:break
					t.pad(JOY_BUTTON_DPAD_RIGHT)
				t.pad(JOY_BUTTON_A)
			t.trigger(JOY_AXIS_TRIGGER_RIGHT)
		else:
			for ch in s+"\n":
				var e=InputEventKey.new();e.pressed=true;e.unicode=ch.unicode_at(0)
				e.keycode=KEY_ENTER if ch=="\n" else ch.to_upper().unicode_at(0)
				g.input_delay=0;g._input(e)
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
		test.send(t,"Me prestas el paraguas hasta mañana" if friend else "Me presta la linterna hasta mañana",false)
		test.send(t,"esta noche" if friend else "esta tarde",false)
		t.check(r.phase=="rain" and r.rain.turn==1,"old time cannot solve return visit")
		test.send(t,"esta tarde" if friend else "esta noche",false)
		t.check(r.phase=="radio","new return time")
		if round_no==1:
			test.send(t,r.example,false)
			for i in range(255):r.tick(1.0/60,signf(r.X[r.mine]-r.hero))
			t.pad(JOY_BUTTON_X);r.tick(1.2,0)
		else:t.pad(JOY_BUTTON_B)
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
