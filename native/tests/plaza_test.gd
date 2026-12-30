extends RefCounted
func play(t,parry,rate):
	var p=t.g.plaza
	for frame in range(40*rate):
		var axis=Vector2.ZERO
		if p.state in ["won","lost"]:break
		if p.state=="hunt":
			var direction=p.POSTS[p.target]-p.hero
			if direction.length()>9:axis=direction.normalized()
		if not parry and p.state=="lock":
			axis=p.aim.direction_to(p.MID).orthogonal()
			if p.aim.y<465 and axis.y<0 or p.aim.y>465 and axis.y>0:axis=-axis
			if p.dash<=0 and p.cooldown<=0 and p.timer<.33:t.pad(JOY_BUTTON_B)
		if parry and p.state=="rush" and p.timer<.17:t.pad(JOY_BUTTON_X)
		p.tick(1.0/rate,axis)
	t.check(p.state=="won" and p.health==3,"survive all charges at %d Hz"%rate)
	if parry:t.check(p.perfect==3,"all parries timed")

func waves(t,rate,fail):
	var p=t.g.plaza
	var calls=[]
	for frame in range(rate*60):
		if p.state in ["won","lost"]:break
		var axis=Vector2.ZERO
		if p.state=="hunt":
			var direction=p.POSTS[p.target]-p.hero
			if direction.length()>9:axis=direction.normalized()
		if p.state=="rush" and p.timer<.17:t.pad(JOY_BUTTON_X)
		if p.state=="wave":
			if p.timer==p.limit:
				var origin=p.POSTS[p.target]
				var destination=p.POSTS[p.refuge]
				var line=t.g.last_voice
				calls.append(line)
				t.check(p.refuge!=p.target and (("diagonal" in line and origin.x!=destination.x and origin.y!=destination.y) or ("mismo lado" in line and origin.x==destination.x) or ("sin cambiar" in line and origin.y==destination.y)),"relative direction matches board")
				if calls.size()==1:
					var start=p.timer
					t.pad(JOY_BUTTON_START);p.tick(.8,Vector2.LEFT)
					t.check(p.paused and p.timer==start,"water freezes on pause")
					t.pad(JOY_BUTTON_B)
					if fail:
						t.pad(JOY_BUTTON_LEFT_SHOULDER);t.pad(JOY_BUTTON_LEFT_SHOULDER)
						t.pad(JOY_BUTTON_Y)
						t.check(p.guided and p.timer==start+2 and t.g.last_voice==line,"one extension per wave")
			if not fail:
				var delta=p.POSTS[p.refuge]-p.hero
				if delta.length()>10:axis=delta.normalized()
				elif rate==40:
					t.pad(JOY_BUTTON_A)
					t.check(p.state in ["return","won"],"early refuge resolves")
					var seals=p.hits
					if p.state=="return":t.pad(JOY_BUTTON_A)
					t.check(p.hits==seals,"no duplicate seal")
			else:
				t.pad(JOY_BUTTON_X)
				if calls.size()==2:t.pad(JOY_BUTTON_A)
		p.tick(1.0/rate,axis)
	t.check(calls.size()==3 and calls[0]!=calls[1] and calls[1]!=calls[2] and calls[2]!=calls[0],"all three distinct escapes")
	t.check((p.state=="lost" and p.hits==0) if fail else (p.state=="won" and p.health==3),"tide at %d Hz, camping %s"%[rate,fail])

func run(t):
	var g=t.g;var p=g.plaza
	var before=g.profile.d.duplicate(true);var prior=g.pos
	g.profile.d=g.profile.fresh();g.close_overlay();g.pos=Vector2(17,21)
	p.rng.seed=923
	t.check(p.points().size()==1,"roofs locked on first visit")
	t.check(t.reach("plaza","calle",p.GATE),"reachable from opening spawn")
	var entry=g.pos
	t.pad(JOY_BUTTON_A)
	t.pad(JOY_BUTTON_X)
	t.check(not p.tide,"veteran challenge locked")
	t.check(g.mode=="plaza" and p.state=="ready","A starts encounter")
	await g.get_tree().process_frame
	t.pad(JOY_BUTTON_A)
	t.check(p.guided,"beginner gets translation")
	var original=p.timer
	g.last_voice=""
	t.pad(JOY_BUTTON_LEFT_SHOULDER);t.pad(JOY_BUTTON_LEFT_SHOULDER)
	t.check(p.timer==original+2 and g.last_voice==p.ES[p.target],"repeat grants time once per clue")
	t.pad(JOY_BUTTON_START);p.tick(.5,Vector2.RIGHT)
	t.check(p.paused and p.elapsed==0,"pause freezes hunt")
	t.pad(JOY_BUTTON_B);g.focus_paused=true;g._physics_process(.2)
	t.check(p.elapsed==0 and g.pos==entry,"focus loss freezes player")
	g.focus_paused=false
	for frame in range(1600):
		if p.state=="lost":break
		if frame%7==0:t.pad(JOY_BUTTON_X)
		p.tick(1.0/60,Vector2.ZERO)
	t.check(p.state=="lost" and not g.profile.d.roofs,"blind parry spam cannot bypass clues")
	t.pad(JOY_BUTTON_A)
	play(t,true,60)
	t.check(g.profile.d.roofs and g.profile.d.chapter==0 and g.profile.d.cash==55 and g.pos==entry,"reward independent of campaign")
	t.check(not p.example and p.last_parry,"retell before example")
	t.pad(JOY_BUTTON_X)
	t.check(p.example and p.last_clue==p.ES[p.target].to_lower(),"example recalls actual last move")
	var best=g.profile.d.plaza_best
	t.check(best>0 and p.points().size()==5,"two crossings and best time")
	t.pad(JOY_BUTTON_A)
	var restored=g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d)))
	t.check(restored.roofs and is_equal_approx(restored.plaza_best,best),"reward persists")
	t.check(not g.profile.normalise({"chapter":4}).roofs,"older saves start without unlock")
	for rate in [40,60,90]:
		t.pad(JOY_BUTTON_A);t.pad(JOY_BUTTON_A)
		t.check(p.veteran and not p.guided,"rematch relies on Spanish")
		var side="izquierda" if p.target%2==0 else "derecha"
		var place="mercado" if p.POSTS[p.target].y==p.POSTS[p.market_row*2].y else "café"
		t.check(g.last_voice=="Ve a la "+side+" del "+place,"spoken cue matches landmark and column")
		t.pad(JOY_BUTTON_Y);t.check(p.guided,"clarification when requested")
		play(t,false,rate);t.pad(JOY_BUTTON_B)
		t.check(g.profile.d.cash==55 and g.profile.d.plaza_best<=best,"no repeat farming")
	var normal_time=g.profile.d.plaza_best
	t.pad(JOY_BUTTON_A);t.pad(JOY_BUTTON_X)
	t.check(p.tide and p.state=="hunt","X enters high tide")
	waves(t,60,true)
	t.check(g.profile.d.tide_best==0,"no credit for camping")
	for rate in [40,60,90]:
		if p.state=="lost":t.pad(JOY_BUTTON_A)
		else:
			t.pad(JOY_BUTTON_A);t.pad(JOY_BUTTON_A);t.pad(JOY_BUTTON_X)
		t.check(p.tide,"retry keeps mode")
		waves(t,rate,false)
		t.check(g.profile.d.tide_best>0 and g.profile.d.plaza_best==normal_time and g.profile.d.cash==55,"separate time without farming")
		t.check(is_equal_approx(g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d))).tide_best,g.profile.d.tide_best),"wave record persists")
	t.pad(JOY_BUTTON_B)
	for i in range(4):
		t.check(t.reach("roof",str(i),p.ROOFS[i]),"reachable launch %d"%i)
		var takeoff=g.pos
		t.pad(JOY_BUTTON_A)
		t.check(g.mode=="roof","controller launch")
		p.fly(.3);g.checkpoint()
		t.check(Vector2(g.profile.d.x,g.profile.d.y)==takeoff,"no midair save")
		p.fly(.5)
		t.check(g.mode=="world" and g.pos==p.ROOFS[i ^ 1] and not g.blocked(Vector2i(g.pos)),"safe landing")
	g.profile.d.reduce_motion=true
	t.pad(JOY_BUTTON_A)
	t.check(g.mode=="world" and g.pos==p.ROOFS[3],"instant reduced-motion crossing")
	g.burst_wait=0;g.burst_left=0;g.burst(Vector2.LEFT)
	g.burst_left=0;g.burst(Vector2.RIGHT)
	t.check(g.chained and g.burst_vector==Vector2.RIGHT,"burst links once")
	g.burst_left=0;g.burst(Vector2.LEFT)
	t.check(g.burst_left==0,"third burst locked")
	g.burst_wait=0;g.chained=false;g.pos=prior;g.profile.d=before;g.close_overlay()
	p.rng.randomize()
