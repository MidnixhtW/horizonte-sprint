extends RefCounted
const FACES=[JOY_BUTTON_A,JOY_BUTTON_B,JOY_BUTTON_X]

# Press the face button of the card that shows this line.
func reply(t,line):
	var g=t.g;var v=g.voices
	if not t.check(g.mode=="voices","conversation active"):return
	if not t.check(v.options.size()==3,"three reply cards"):return
	var i=v.options.find(line)
	if not t.check(i>=0,"card on screen: "+line):return
	t.pad(FACES[i])

func interview(t,pad):
	var g=t.g;var v=g.voices
	t.check(v.modeling==pad,"first question modeled only for beginners")
	if pad:
		var stamp=g.profile.d.memory.clock
		t.trigger(JOY_AXIS_TRIGGER_LEFT)
		t.check(g.last_voice==v.MODELS[0][0] and v.draft=="" and g.profile.d.memory.clock==stamp,"listening does not submit or score")
	reply(t,"¿Dónde estaba Camilo?")
	t.check("conmigo" in v.prompt,"follow up uses the question")
	if pad:
		var cash=g.profile.d.cash
		reply(t,"Primero cayó el farol.")
		t.check(v.turn==1 and v.tried.size()==1 and g.profile.d.cash==cash and not "bell" in g.profile.d.clues,"wrong order is a dimmed card, nothing taken")
	reply(t,"Camilo trajo pan.")
	t.check(g.mode=="world" and "bell" in g.profile.d.clues,"two way testimony")

func testify(t,_pad):
	reply(t,"Fue el viento.")
	reply(t,"Camilo estaba ayudando.")
	t.check(t.g.profile.d.chapter==7,"reconstruction")

func ending(t,pad):
	var g=t.g;var v=g.voices;var d=g.profile.d
	var before=d.supported+d.written
	var old_pace=d.pace
	var old_support=d.spanish
	g.festival.choose(0)
	t.check(d.chapter==8,"old choice cannot skip conversation")
	if pad:
		t.pad(JOY_BUTTON_Y)
		t.check(v.guided and v.turn==4,"clarify without skipping")
		t.pad(JOY_BUTTON_START);g.talk("boone")
		t.check(v.asked and g.profile.normalise(JSON.parse_string(JSON.stringify(d))).asked_at==8,"support retained on reentry and reload")
		reply(t,"Vamos juntos.")
		var support=d.spanish
		reply(t,"Nos vemos en el mural.")
		t.check(d.chapter==8 and v.turn==5 and d.spanish==support,"wrong location rejected without lowering anything")
		reply(t,"Nos vemos en la plaza.")
	else:
		reply(t,"Voy a hablar con los vecinos.")
		reply(t,"Nos vemos en el mural.")
	t.check(d.pace==old_pace and (not pad or d.spanish<=old_support),"asking for help cannot increase difficulty")
	preload("res://tests/relay_test.gd").new().finish(t,pad)
	t.check(g.mode=="festival" and d.written+d.supported==before+2,"only completed pair recorded")
