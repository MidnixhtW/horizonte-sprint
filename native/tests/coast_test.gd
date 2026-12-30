extends RefCounted

func enter(t,words):
	var g=t.g;var c=g.coast
	for word in words.split(" "):
		if not t.check(c.bank.has(word),"radio word "+word):return
		for i in range(c.bank.size()):
			if c.bank[c.cursor]==word:break
			t.pad(JOY_BUTTON_DPAD_RIGHT)
		t.pad(JOY_BUTTON_A)
	t.trigger(JOY_AXIS_TRIGGER_RIGHT)

func type_line(t,text):
	for ch in text+"\n":
		var e=InputEventKey.new();e.pressed=true;e.unicode=ch.unicode_at(0)
		e.keycode=KEY_ENTER if ch=="\n" else ch.to_upper().unicode_at(0)
		t.g.input_delay=0;t.g._input(e)

func run(t):
	var g=t.g;var c=g.coast
	var old=g.profile.d
	for raw in [1,[],null,{},"bad"]:
		var safe=g.profile.normalise({"air":{"boost":raw,"intro":raw,"next":raw,"support":raw,"calls":{"1":raw}}})
		t.check(not safe.air.boost and not safe.air.intro and safe.air.calls.is_empty(),"safe malformed radio profile")
	g.profile.d=g.profile.fresh()
	g.mode="title";g.selected=0;t.pad(JOY_BUTTON_A);t.pad(JOY_BUTTON_X)
	if not t.check(g.mode=="coast" and c.rows.size()==30,"start with radio"):return
	await g.get_tree().process_frame
	t.pad(JOY_BUTTON_A);t.check(g.last_voice==c.lesson.example,"first model plays")
	t.pad(JOY_BUTTON_A);t.check("muy" in c.bank and c.GLOSS.has("muy"),"first example can be built exactly")
	t.pad(JOY_BUTTON_B)
	g.profile.d=g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d)))
	t.pad(JOY_BUTTON_Y);t.trigger(JOY_AXIS_TRIGGER_LEFT);t.pad(JOY_BUTTON_X)
	t.pad(JOY_BUTTON_X);type_line(t,"Muy bien, gracias. ¿Y tú?")
	t.check(g.profile.d.air.calls["0"].first=="guided","leaving example preserves support")
	t.pad(JOY_BUTTON_A)
	g.burst_left=0;g.burst_wait=.4;g.burst(Vector2.RIGHT)
	t.check(g.chained and not g.profile.d.air.boost,"one extra dash")
	g.burst_left=0;g.burst_wait=0
	g.open_journal();t.trigger(JOY_AXIS_TRIGGER_LEFT);t.pad(JOY_BUTTON_X)
	t.pad(JOY_BUTTON_DPAD_LEFT);t.pad(JOY_BUTTON_X);type_line(t,"bien gracias y tú")
	t.check(not g.profile.d.air.boost,"replay does not farm boosts")
	g.profile.d=g.profile.fresh()
	c.open();t.pad(JOY_BUTTON_DPAD_DOWN)
	t.check(c.index==5 and g.profile.d.air.calls.is_empty(),"placement by choice cannot award skipped calls")
	for later in [false,true]:
		for i in range(30):
			c.select_call(i)
			if i==2 and not later:
				t.check(c.accept("Soy el amigo de Emily") and c.accept("Yo soy una amiga de Emily") and not c.accept("No soy amigo de Emily"),"natural introductions and negation")
			var d=g.profile.d;var id=str(i)
			for word in c.scene.answers[0].split(" "):
				t.check(c.GLOSS.has(word),"gloss for "+word)
			t.check(c.revisit==later,"new situation on another game day")
			if later:
				t.check(c.scene.who!=c.lesson.scenes[0].who,"different caller")
				t.pad(JOY_BUTTON_X)
				if i==0:
					type_line(t,"bien gracias y tú")
					t.check(c.phase=="call" and c.hint,"switch register with Doña Rosa")
				type_line(t,c.scene.answers[0])
			else:
				t.pad(JOY_BUTTON_A)
				if c.lesson.has("extra"):
					t.pad(JOY_BUTTON_X)
					t.check(g.content.voices.has(g.last_voice) and FileAccess.file_exists("res://assets/audio/"+g.content.voices[g.last_voice][0]),"recorded extension exists")
				t.pad(JOY_BUTTON_A)
				t.check(c.bank.size()<=10,"word bank fits")
				if i==0:await g.get_tree().process_frame
				enter(t,c.scene.answers[0])
			if not t.check(c.phase=="reply","finish call "+id):return
			t.check(d.air.calls[id].first=="guided" and d.air.calls[id].later==(("guided" if i==0 else "written") if later else ""),"separate assisted and unaided responses")
			if c.scene.who in ["marsh","ruiz","bell"]:t.check(not c.accept("oye "+c.scene.answers[0]),"respectful address")
			if i==0:await g.get_tree().process_frame
		g.profile.d=g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d)))
		g.profile.d.day+=1
	t.check(g.profile.d.air.calls.size()==30 and g.profile.d.chapter==0,"all calls save independently of campaign")
	t.check(not c.due(0) and g.profile.d.written==0,"calls do not inflate main story production")
	g.profile.d=old;g.close_overlay()
