extends RefCounted
# Emily's family is reached by phone and never stands on the map.
# Each talk is a chain of recorded lines; one talk per person per game day.
var g
var people:Array
var talks:Array
var story={}
var call={}
# Optional oral prompts never grade speech or request microphone access.
const FOLLOW={
	"rina_calor":["¿Cómo está el día por allá?","Describe today's weather where you are.","Aquí hace calor, pero hay brisa."],
	"rina_arepa":["¿Qué comiste hoy, mijo?","Tell her what you ate today.","Hoy comí arroz con coco donde Doña Rosa."],
	"rina_tari":["¿A quién extrañas cuando estás lejos de casa?","Say who you miss and why.","Extraño a Emily cuando estoy lejos, porque hablamos de todo."],
	"tachi_comer":["¿Qué comiste hoy? ¿Quién cocinó?","Tell her about a meal you had today.","Hoy comí pescado en el muelle. Estaba muy rico."],
	"tachi_chisme":["¿Cómo le cuentas a un amigo lo que pasó sin decir nombres?","Retell what happened without naming anyone.","Una señora estaba triste porque nadie le avisó."],
	"tachi_abanico":["¿Cómo me pides que hable más despacio?","Ask her to slow down politely.","Tía, ¿me lo repite más despacio, por favor?"],
	"baye_tinto":["¿Cómo te tomas el tinto?","Tell him how you like your coffee.","Me gusta sin azúcar. ¿Y a usted?"],
	"baye_quibbe":["¿Qué plato de aquí te gustaría aprender a preparar?","Name a dish from here you would like to learn.","Me gustaría aprender a hacer arroz con coco."],
	"baye_pesca":["¿Qué van a hacer este fin de semana?","Say what you and Emily plan for the weekend.","Emily y yo vamos a ir a la playa, si Dios quiere."],
	"fredo_junior":["Si fuéramos al estadio, ¿a quién invitarías?","Invite someone to a match and explain why.","Invitaría a Tari. Así vamos los tres juntos."],
	"fredo_champeta":["¿Cómo me enseñarías un paso de baile?","Teach him a dance step in your own words.","Primero mueve el pie derecho. Ahora da una vuelta."],
	"fredo_gustos":["¿Qué hacemos el sábado si llueve?","Suggest a rainy day plan and ask what he thinks.","Si llueve, jugamos en casa. ¿Te parece?"],
	"tari_espanol":["¿Cuándo te cuesta más hablar español?","Explain when speaking Spanish gets hard.","Me cuesta cuando todos hablan al mismo tiempo."],
	"tari_guayos":["Cuéntame de alguien que siempre estuvo contigo.","Tell a memory about someone who showed up for you.","Emily siempre estuvo conmigo cuando aprendía español."],
	"tari_familia":["¿Qué significa para ti cuidar a la familia?","Explain what caring for family means to you.","Para mí es estar presente, incluso cuando estoy lejos."]
}
func _init(game):
	g=game
	var data=g.content.read_json("family",{})
	people=data.get("people",[]);talks=data.get("talks",[]);story=data.get("story",{})
func person(id:String)->Dictionary:
	for p in people:
		if p.id==id:return p
	return {}
func story_due()->bool:
	# Baye's lantern call belongs to the retired trail (src/storm.gd retired).
	if g.storm.retired():return false
	return g.profile.d.chapter==5 and not g.profile.d.clues.has("okafor")
func only_call_left()->bool:
	return story_due() and g.profile.d.clues.has("rivera") and g.profile.d.clues.has("bell")
func talked_today(id:String)->bool:
	return int(g.profile.d.calls.get(id,0))>=int(g.profile.d.day)
func next_talk(id:String)->Dictionary:
	if id=="baye" and story_due():return story
	# New talks first, in order; afterwards the one with the fewest clean runs.
	var best={};var score=INF
	for t in talks:
		if t.who!=id or int(t.gate)>int(g.profile.d.chapter):continue
		var row=g.profile.d.talks.get(t.id,{})
		var s=0 if row.is_empty() else 1+int(row.get("clean",0))*100+int(row.get("done",0))
		if s<score:best=t;score=s
	return best
func status(id:String)->String:
	if id=="baye" and story_due():return "Sabe algo del farol"
	if next_talk(id).is_empty():return "Más adelante en la historia"
	if talked_today(id):return "Ya hablaron hoy"
	return "Disponible"
func open():
	g.mode="family";g.selected=0;g.input_delay=.1
	if story_due():
		for i in range(people.size()):
			if people[i].id=="baye":g.selected=i
func input(action:String):
	if action=="hz_next":g.radio.open();return
	match action:
		"hz_b","hz_y":g.close_overlay()
		"hz_up":g.selected=posmod(g.selected-1,people.size())
		"hz_down":g.selected=posmod(g.selected+1,people.size())
		"hz_a":dial(people[g.selected].id)
		"hz_x":dial(people[g.selected].id,true)
func dial(id:String,oral=false):
	var t=next_talk(id)
	if t.is_empty():g.announce("Todavía no contesta. Sigue la historia.");return
	if talked_today(id) and not (id=="baye" and story_due()):g.announce("Ya hablaron hoy. Llama mañana.");return
	call={"talk":t,"beat":0,"clean":true,"oral":oral and FOLLOW.has(t.id)}
	beat()
func beat():
	var t=call.talk;var i=int(call.beat);var row=t.beats[i];var who=person(t.who)
	var key="call_"+str(t.id)+"_"+str(i)
	var graded=row.choices.size()>1
	g.open_dialog(t.who,row.line,row.en,row.choices,0 if graded else -1,advance,key if graded else "")
	g.dialog.name=who.name;g.dialog.portrait=who.portrait;g.dialog.color=who.color
	# English shows the first time a line is met, and that answer counts as helped.
	g.dialog.help=g.profile.d.english or (g.profile.d.immersion and (not graded or not g.profile.d.learn.has(key)))
	if call.oral and graded:
		g.dialog.think=true
		g.dialog.listen=can_listen(row.line,int(g.profile.d.talks.get(t.id,{}).get("clean",0)),g.voice!=null and g.voice.playing)
		if g.dialog.listen:g.dialog.help=false
	elif call.oral and i==t.beats.size()-1:
		g.dialog.follow=FOLLOW[t.id]
		g.speak(g.dialog.follow[0])
		g.dialog.example=false
		g.dialog.help=g.profile.d.english
func can_listen(line:String,clean:int,playing:bool)->bool:
	return clean>0 and playing and g.profile.d.voice and not g.profile.d.english and g.content.voices.has(line)
func oral_input(a:String)->bool:
	var d=g.dialog
	if not d.get("think",false) and not d.has("follow"):return false
	if a=="hz_b":
		call={};g.close_overlay()
	elif a=="hz_y":
		d.listen=false;d.help=true;d.full_help=true
	elif a=="hz_x":
		if d.has("follow"):d.example=true
		elif d.get("listen",false):d.listen=false;d.transcript=true
	elif a=="hz_a":
		if d.has("follow"):
			d.erase("follow");d.help=true
			g.speak(d.line)
		else:d.think=false
		g.input_delay=.16
	return true
func advance():
	if call.talk.beats[int(call.beat)].choices.size()>1 and not g.last_answer_clean:call.clean=false
	call.beat=int(call.beat)+1
	if int(call.beat)<call.talk.beats.size():beat()
	else:finish()
func finish():
	var t=call.talk;var clean=call.clean
	call={}
	if t.id==story.id:
		if g.profile.d.clues.has("okafor"):return
		g.profile.d.clues.append("okafor");g.reward(8,10)
		if g.profile.d.clues.size()>=3:g.progress(12,20)
		g.checkpoint();return
	g.profile.d.calls[t.who]=g.profile.d.day
	var row=g.profile.d.talks.get(t.id,{"done":0,"clean":0})
	var first=int(row.done)==0
	row.done=int(row.done)+1
	if clean:row.clean=int(row.clean)+1
	g.profile.d.talks[t.id]=row
	g.reward(15 if first else 5,12 if first else 5);g.checkpoint()
