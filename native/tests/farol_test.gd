extends RefCounted
func jump(t,i):
	t.pad(JOY_BUTTON_DPAD_LEFT if i==0 else JOY_BUTTON_DPAD_RIGHT)
	t.g.farol.tick(.5)

func run(t):
	var g=t.g;var f=g.farol;var d=g.profile.d
	if not t.check(g.mode=="farol","beginner lantern run"):return
	var stamp=d.memory.clock
	for bank in g.voices.BANKS:
		for word in bank[0].split(" "):t.check(g.voices.WORDS.has(word),"beginner meaning for "+word)
	for pair in g.voices.MODELS:
		t.check(g.content.voices.has(pair[0]) and FileAccess.file_exists("res://assets/audio/"+g.content.voices[pair[0]][0]),"conversation recording "+pair[0])
	for s in [f.MODEL]+f.CALLS:
		t.check(g.content.voices.has(s) and FileAccess.file_exists("res://assets/audio/"+g.content.voices[s][0]),"recorded model "+s)
	for i in range(4):
		t.check(f.coach==(i<2) and f.step==i,"model then recall")
		if i<2:
			t.check(f.phase=="demo" and f.target==i,"Emily shows the correct jump")
			g.focus_paused=true;g._physics_process(2);g.focus_paused=false
			t.check(f.t==0,"focus loss stops jumping")
			f.tick(1)
			t.check(f.phase=="demo","finish hearing the final word")
			f.tick(3)
		f.tick(15);t.check(f.phase=="run","untimed")
		t.pad(JOY_BUTTON_LEFT_SHOULDER)
		t.check(g.last_voice==f.CALLS[f.target],"same direction on replay")
		await g.get_tree().process_frame
		if i==2:
			jump(t,1-f.target)
			t.check(f.phase=="return" and f.coach and f.correction!="" and f.step==2,"wrong jump teaches the contrast")
			f.tick(.5)
		jump(t,f.target)
	t.check(f.phase=="done" and not d.spark and d.memory.clock==stamp,"guided correction gives no mastery")
	t.pad(JOY_BUTTON_A);t.pad(JOY_BUTTON_Y);t.trigger(JOY_AXIS_TRIGGER_RIGHT)
	t.check(g.mode=="farol" and f.replay,"practice from journal")
	var first_solo=-1
	for i in range(4):
		if i==2:first_solo=f.target
		if i==3:t.check(first_solo!=f.target,"must respond to both directions")
		f.tick(4);jump(t,f.target)
	t.check(d.spark and g.profile.normalise(JSON.parse_string(JSON.stringify(d))).spark,"two first try jumps earn persistent shield")
	t.pad(JOY_BUTTON_A);t.pad(JOY_BUTTON_B)
	t.check(g.mode=="world" and d.chapter==1 and d.memory.clock==stamp,"replay cannot advance story or farm memory")
