extends RefCounted

func move_to(t,goal):
	var r=t.g.radio
	for step in range(6):
		if r.hero==goal:return
		if r.hero.x!=goal.x:t.pad(JOY_BUTTON_DPAD_RIGHT if goal.x>r.hero.x else JOY_BUTTON_DPAD_LEFT)
		else:t.pad(JOY_BUTTON_DPAD_DOWN if goal.y>r.hero.y else JOY_BUTTON_DPAD_UP)

func run(t):
	var g=t.g;var r=g.radio
	var before=g.profile.d.duplicate(true)
	g.profile.d=g.profile.fresh()
	r.rng.seed=2319
	for line in r.CALLS+["Perdón, ¿me lo repite más despacio?"]:
		var stream=AudioStreamMP3.load_from_file("res://assets/audio/"+g.content.voices[line][0])
		t.check(stream!=null and stream.get_length()>.2,"recorded question decodes")
	for row in r.PLACES:
		t.check(g.content.sprite(row[0],row[1])!=null,"landmark visible "+row[2])
	for pair in [false,true]:
		g.profile.d.immersion=not pair
		var game_save=g.profile.d.duplicate(true)
		g.family.open();t.trigger(JOY_AXIS_TRIGGER_RIGHT)
		t.check(g.mode=="radio" and r.state=="intro","RT opens rescue before first call")
		t.pad(JOY_BUTTON_X if pair else JOY_BUTTON_A)
		for i in range(3):
			var row=r.route[i]
			t.check(row.anchor+r.STEP[row.dir]==row.dest and r.inside(row.dest),"landmark direction")
			t.check(r.english==(not pair and i==0),"guidance fades")
			if pair:
				t.check(r.state=="guide" and r.guide==1+i%2,"swap roles")
				t.pad(JOY_BUTTON_X);t.pad(JOY_BUTTON_A)
				t.check(r.state=="pass" and not r.example,"pass hides example and target")
				t.pad(JOY_BUTTON_A);g.handle("hz_a")
				t.check(r.state=="run" and r.chances==3,"handoff double input protected")
				t.pad(JOY_BUTTON_LEFT_SHOULDER)
				t.check(r.state=="ask" and g.last_voice.begins_with("Perdón"),"ask for clarification")
				t.pad(JOY_BUTTON_A);t.pad(JOY_BUTTON_X)
				t.check(r.review and r.repair()!=r.clue and not r.place(row.anchor)[2] in r.repair(),"fresh landmark for clarification")
				t.pad(JOY_BUTTON_A);t.pad(JOY_BUTTON_A)
			else:
				t.check(r.state=="run" and g.last_voice==r.clue,"solo guidance")
				t.pad(JOY_BUTTON_X);t.check(r.extra and g.last_voice==r.repair(),"request alternative directions")
			await g.get_tree().process_frame
			move_to(t,row.dest);t.pad(JOY_BUTTON_A)
			t.check(r.state==("found" if i<2 else "won") and g.last_voice==r.CALLS[i],"linked audio prompt")
			t.check(not r.example and not r.listen and r.follow_up()==r.CALLS[i],"silent devices get text")
			t.pad(JOY_BUTTON_X)
			t.check(r.example and r.follow_up()!=r.CALLS[i],"model comes after player turn")
			t.pad(JOY_BUTTON_LEFT_SHOULDER)
			t.check(g.last_voice==r.CALLS[i],"recorded question repeats")
			await g.get_tree().process_frame
			if i<2:t.pad(JOY_BUTTON_A)
		t.check(r.recap().contains(r.place(r.route[0].dest)[2]),"story reflects this map")
		t.pad(JOY_BUTTON_B);t.check(g.mode=="family" and g.profile.d==game_save,"speech never earns clean recall or XP")
	r.start(false);g.mode="radio"
	t.pad(JOY_BUTTON_A);t.pad(JOY_BUTTON_A)
	t.check(r.chances==2,"double search costs one signal")
	for cell in [Vector2i.ZERO,Vector2i(2,0),Vector2i(3,0)]:
		if r.state=="lost" or cell==r.route[0].dest:continue
		move_to(t,cell);t.pad(JOY_BUTTON_A)
	t.check(r.state=="lost","three distinct misses cut the signal")
	t.pad(JOY_BUTTON_A)
	t.check(r.leg==0 and r.chances==3 and r.missed.is_empty(),"retry starts fresh")
	t.pad(JOY_BUTTON_B);g.close_overlay()
	r.rng.randomize();g.profile.d=before
