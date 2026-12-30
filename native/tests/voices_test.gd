extends RefCounted

func reply(t,line,pad):
	var g=t.g;var v=g.voices
	if not t.check(g.mode=="voices","conversation active"):return
	if pad:
		if not v.bank:t.pad(JOY_BUTTON_A)
		for word in line.split(" "):
			if not t.check(v.words.has(word),"controller can say "+word):return
			for i in range(v.words.size()):
				if v.words[v.cursor]==word:break
				t.pad(JOY_BUTTON_DPAD_RIGHT)
			t.pad(JOY_BUTTON_A)
		t.trigger(JOY_AXIS_TRIGGER_RIGHT)
	else:
		g.input_delay=0
		for ch in line+"\n":
			var event=InputEventKey.new();event.pressed=true;event.unicode=ch.unicode_at(0)
			event.keycode=KEY_ENTER if ch=="\n" else ch.to_upper().unicode_at(0)
			g._input(event)

func interview(t,pad):
	var g=t.g
	t.check(g.voices.modeling==pad,"first question modeled only for beginners")
	if pad:
		var stamp=g.profile.d.memory.clock
		t.trigger(JOY_AXIS_TRIGGER_LEFT)
		t.check(g.last_voice==g.voices.MODELS[0][0] and g.voices.draft=="" and g.profile.d.memory.clock==stamp,"listening does not submit or score")
	reply(t,"dónde estaba camilo" if pad else "¿Qué le pasó al farol?",pad)
	t.check(("conmigo" in g.voices.prompt)==pad,"follow up uses the question")
	reply(t,"camilo trajo pan" if pad else "Primero llegó Camilo.",pad)
	t.check(g.mode=="world" and "bell" in g.profile.d.clues,"two way testimony")

func testify(t,pad):
	reply(t,"fue el viento" if pad else "Padre, el viento rompió la cuerda.",pad)
	reply(t,"camilo estaba ayudando" if pad else "Estaba recogiendo las mesas.",pad)
	t.check(t.g.profile.d.chapter==7,"reconstruction")

func ending(t,pad):
	var g=t.g;var v=g.voices;var d=g.profile.d
	var before=d.supported+d.written
	var old_pace=d.pace
	var old_support=d.spanish
	g.festival.choose(0)
	t.check(d.chapter==8,"old choice cannot skip conversation")
	if pad:
		reply(t,"¿Puedes repetir?",false)
		t.check(v.guided and v.turn==4,"clarify without skipping")
		t.pad(JOY_BUTTON_B);g.talk("boone")
		t.check(v.asked and g.profile.normalise(JSON.parse_string(JSON.stringify(d))).asked_at==8,"support retained on reentry and reload")
		reply(t,"vamos juntos",true)
		reply(t,"nos vemos en el mural",true)
		t.check(d.chapter==8 and v.turn==5,"wrong location rejected")
		for i in range(5):t.pad(JOY_BUTTON_X)
		reply(t,"nos vemos en la plaza",true)
	else:
		reply(t,"Voy a hablar con los vecinos.",false)
		reply(t,"Te espero junto al mural.",false)
	t.check(d.pace==old_pace and (not pad or d.spanish<=old_support),"asking for help cannot increase difficulty")
	preload("res://tests/relay_test.gd").new().finish(t,pad)
	t.check(g.mode=="festival" and d.written+d.supported==before+2,"only completed pair recorded")
