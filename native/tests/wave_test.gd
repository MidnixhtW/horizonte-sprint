extends RefCounted

# Start at both edges and in the middle. Use the same warning the HUD displays.
func run(t):
	var g=t.g
	var e=g.echoes
	var original=g.profile.d
	var old_pos=g.pos
	var seed_state=e.rng.state
	g.close_overlay()
	g.profile.d=g.profile.fresh()
	g.profile.d.storm=true
	g.profile.d.chapter=1
	g.pos=e.DENS[0]
	e.enter(0)
	for hz in [40,60,90]:
		for direction in [-1,1]:
			for side in range(3):
				e.begin()
				e.hero=[155,640,1125][side]
				e.sign_dir=direction
				var call="izquierda" if direction==1 else "derecha"
				t.check(call in e.warning() and g.content.voices.has(e.warning()),"warning names incoming side")
				var dt=1.0/hz
				for i in range(4*hz):
					if e.can_brace():break
					e.tick(dt,0)
				t.check(e.can_brace(),"gold B prompt at %d Hz"%hz)
				t.pad(JOY_BUTTON_START)
				var now=e.timer
				e.tick(1,0)
				t.check(e.paused and e.timer==now,"pause holds timing window")
				t.pad(JOY_BUTTON_A)
				t.pad(JOY_BUTTON_B)
				t.check(e.braced,"B commits before contact")
				for i in range(2*hz):
					if e.state=="shot":break
					e.tick(dt,0)
				t.check(e.state=="shot" and e.riding and e.hp==3,"wave caught on both sides")
				t.check(g.last_voice==e.cue() and g.content.voices.has(e.cue()),"recorded target")
				e.target=side
				t.pad([JOY_BUTTON_DPAD_LEFT,JOY_BUTTON_DPAD_UP,JOY_BUTTON_DPAD_RIGHT][side])
				t.pad(JOY_BUTTON_X)
				t.pad(JOY_BUTTON_X)
				t.check(e.rail==side and e.queued and not e.riding,"only one buffered throw")
				for i in range(int(hz*.75)):e.tick(dt,0)
				t.check(e.hits==1 and e.hp==3 and not e.queued and e.rail==-1,"land at chosen echo and throw exactly once")
	e.begin()
	t.pad(JOY_BUTTON_B)
	t.check(e.early and not e.braced,"early B does not catch the wave")
	for j in range(150):e.tick(1.0/60,0)
	t.check(e.hp==2 and e.hits==0 and not e.riding,"early input costs one hit")
	for hz in [40,60,90]:
		e.begin()
		for frame in range(3*hz):
			if frame%(hz/10)==0:t.pad(JOY_BUTTON_B)
			e.tick(1.0/hz,0)
			if e.hp<3 or e.state=="shot":break
		t.check(e.hp==2 and not e.riding,"mashing B before gold cannot catch a wave")
	e.begin()
	e.lesson=false
	e.open_shot()
	e.hero=155;e.target=2;e.riding=true;e.timer=.06
	t.pad(JOY_BUTTON_DPAD_RIGHT)
	t.pad(JOY_BUTTON_X)
	for frame in range(42):e.tick(1.0/60,0)
	t.check(e.hits==1 and e.hp==3,"committed shot lands after timed window closes")
	e.begin()
	e.hits=2
	e.open_shot()
	for side in range(3):
		e.target=side
		t.check(e.cue()==e.ESCAPE[side] and g.content.voices.has(e.cue()) and g.content.voices.has(e.CALLS[side]),"voiced transfer and model")
	e.target=0
	e.assisted=false
	e.hero=e.LANES[2]
	t.pad(JOY_BUTTON_X)
	e.tick(.25,0)
	t.check(e.state=="shot" and e.assisted and "left" in e.retry_line and e.hits==2 and e.hp==3,"retry after a wrong meaning")
	t.pad(JOY_BUTTON_START)
	t.pad(JOY_BUTTON_Y)
	g.pos=e.DENS[0];e.enter(0)
	t.check(e.state=="intro" and not e.riding and not e.braced and not e.queued and e.hits==0,"reentry resets wave")
	e.begin()
	for j in range(720):
		if e.state=="lost":break
		t.pad(JOY_BUTTON_X)
		e.tick(1.0/60,0)
	t.check(e.state=="lost" and not e.cleared(0) and g.profile.d.written==0,"blind throwing cannot unlock shortcut or writing credit")
	# In the chapter loop the dens are retired: LT on the La Sombra board still opens the wave.
	var legacy=g.storm.legacy
	g.storm.legacy=false
	g.close_overlay()
	t.check(g.storm.retired(),"the chapter loop retires the dens")
	if g.storm.retired():
		t.check(not e.available(0),"den stays retired in the chapter loop")
		g.chase.open()
		t.check(g.mode=="chase" and g.chase.phase=="pick","board open")
		g.chase.action("hz_prev")
		t.check(g.mode=="echo" and e.index==0 and e.from_board and e.state=="intro" and e.route==-1,"LT on the board opens the Salt Goose wave")
		e.begin()
		t.check(e.state=="wind" and ("izquierda" in e.warning() or "derecha" in e.warning()),"board wave uses the voiced warning")
		e.leave()
		t.check(g.mode=="chase" and not e.from_board,"leaving the wave returns to the board")
		g.chase.leave()
	g.storm.legacy=legacy
	e.avoid=-1;e.rng.state=seed_state
	g.profile.d=original;g.pos=old_pos;g.close_overlay()
