extends RefCounted
# Emily's family is reached by phone and never stands on the map.
# Each talk is a chain of recorded lines; one talk per person per game day.
var g
var people:Array
var talks:Array
var story={}
var call={}
func _init(game):
	g=game
	var data=g.content.read_json("family",{})
	people=data.get("people",[]);talks=data.get("talks",[]);story=data.get("story",{})
func person(id:String)->Dictionary:
	for p in people:
		if p.id==id:return p
	return {}
func story_due()->bool:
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
	match action:
		"hz_b","hz_y":g.close_overlay()
		"hz_up":g.selected=posmod(g.selected-1,people.size())
		"hz_down":g.selected=posmod(g.selected+1,people.size())
		"hz_a":dial(people[g.selected].id)
func dial(id:String):
	var t=next_talk(id)
	if t.is_empty():g.announce("Todavía no contesta. Sigue la historia.");return
	if talked_today(id) and not (id=="baye" and story_due()):g.announce("Ya hablaron hoy. Llama mañana.");return
	call={"talk":t,"beat":0,"clean":true}
	beat()
func beat():
	var t=call.talk;var i=int(call.beat);var row=t.beats[i];var who=person(t.who)
	var key="call_"+str(t.id)+"_"+str(i)
	var graded=row.choices.size()>1
	g.open_dialog(t.who,row.line,row.en,row.choices,0 if graded else -1,advance,key if graded else "")
	g.dialog.name=who.name;g.dialog.portrait=who.portrait;g.dialog.color=who.color
	# English shows the first time a line is met, and that answer counts as helped.
	g.dialog.help=g.profile.d.english or (g.profile.d.immersion and (not graded or not g.profile.d.learn.has(key)))
func advance():
	if not g.last_answer_clean:call.clean=false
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
