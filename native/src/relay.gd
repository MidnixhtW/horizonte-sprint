extends RefCounted
# Each round has a private message from Andrés, a reply to Emily and a live catch.
const MOVE=["a la izquierda","al centro","a la derecha"]
const PLACE=["a la izquierda","en el centro","a la derecha"]
const EN=["left","center","right"]
const X=[280,640,1000]
const WORDS={"ve":"go","a":"to / on","la":"the","izquierda":"left","al":"to the","centro":"center","derecha":"right","ahora":"now","está":"is","estaba":"was","en":"in","el":"the","yo":"I","voy":"I go","y":"and"}
const FRAMES=["ve a la izquierda al centro derecha voy","estaba a la izquierda en el centro derecha ahora está y","ve a la izquierda al centro derecha yo voy y"]
const INK=Color("#0b1929f5")
const SEA=Color("#86efd0")
const GOLD=Color("#ffcf70")
var g
var rain=preload("res://src/rain.gd").new(self)
var stage=0
var phase=""
var ally=0
var mine=1
var old=2
var prompt=""
var task=""
var pattern=""
var example=""
var draft=""
var bank=[]
var cursor=0
var hint=false
var repair=""
var missed=0
var clock=0.0
var hero=640.0
var emily=640.0
var remaining=0.0
var slow=false
var watching=false
var practice=false
var previous=2
var paused=false
var elapsed=0
var label=""
var button=""
var events=[]
var step=0

func _init(game):
	g=game

static func restore(raw):
	if not raw is Dictionary or raw.get("plan","") not in ["juntos","valor"]:return {}
	var n=raw.get("stage")
	if not (n is int or n is float) or n<0 or n>2 or n!=int(n):return {}
	var result={"stage":int(n),"plan":raw.plan}
	if n>0 and typeof(raw.get("gear")) in [TYPE_FLOAT,TYPE_INT] and raw.gear==n:result.gear=int(n)
	if n>0 and typeof(raw.get("coached"))==TYPE_BOOL and raw.coached:result.coached=true
	return result

func repeat_storm():
	if g.mode!="festival" or g.profile.d.chapter!=9:return
	practice=true;watching=false;paused=false
	previous=3-previous;stage=previous
	g.mode="relay";g.input_delay=.15;g.toast_timer=0
	prepare()

func start(demo=false):
	practice=false
	watching=demo;paused=false;elapsed=0;step=0;label="";button="Reading"
	if demo:
		events=preload("res://src/watch.gd").TRACE
		stage=0
	else:
		if g.profile.d.chapter!=8 or g.profile.d.relay.is_empty():return
		stage=g.profile.d.relay.stage
	g.mode="relay";g.toast_timer=0;g.input_delay=.12
	prepare()

func prepare():
	var order=[0,1,2];order.shuffle()
	if watching:order=[[2,0,1],[1,2,0],[0,1,2]][stage]
	ally=order[0];mine=order[1];old=order[2]
	clock=0
	if stage>0 and (watching or g.profile.d.relay.get("gear",0)!=stage):
		rain.begin();return
	radio()

func radio():
	bank=Array(FRAMES[stage].split(" "))
	if not watching:bank.shuffle()
	phase="radio";clock=0;cursor=0;missed=0;slow=false;draft="";repair=""
	hero=640;emily=640
	hint=stage==0 or (not watching and g.profile.d.english)
	prompt=[
		"Emily "+MOVE[ally]+". Tú "+MOVE[mine]+". ¡Pilas!",
		"El farol de Emily estaba "+PLACE[old]+". Ahora está "+PLACE[ally]+". Tú "+MOVE[mine]+".",
		"El tuyo está "+PLACE[mine]+". El de Emily está "+PLACE[ally]+"."
	][stage]
	task=["Tell Emily where to go.","Tell Emily where her lantern was and where it is now.","Tell Emily where to go and where you’ll go."][stage]
	pattern=["Ve = go. Ve al centro = go to the center. Tú = you. ¡Pilas! = watch out!",
		"Estaba = was. Ahora está = now it is. For a location, use en el centro.",
		"El tuyo = yours. El de Emily = Emily’s. Ve = go. Yo voy = I’m going."][stage]
	example=["Ve "+MOVE[ally]+".","Estaba "+PLACE[old]+". Ahora está "+PLACE[ally]+".","Ve "+MOVE[ally]+" y yo voy "+MOVE[mine]+"."][stage]
	g.speak(prompt)

func accepts(s):
	s=g.voices.clean(s).trim_prefix("emily ").trim_prefix("por favor ").trim_prefix("tu ").trim_suffix(" por favor")
	if stage==1:
		var start=g.voices.clean(PLACE[old])
		var end=g.voices.clean(PLACE[ally])
		s=s.trim_prefix("antes ").trim_prefix("farol ").trim_prefix("el tuyo ").trim_prefix("el farol de emily ").trim_prefix("el farol ").trim_prefix("antes ")
		for join in [" ahora esta "," y ahora esta "," y ahora "," pero ahora esta ", " ahora se encuentra "]:
			if s=="estaba "+start+join+end:return true
		return false
	var direction=g.voices.clean(MOVE[ally])
	var own=g.voices.clean(MOVE[mine])
	for verb in ["ve ","vete ","vaya ","corre ","anda "]:
		for dest in [direction,direction.replace("a la ","para la ").replace("al centro","para el centro"),direction.replace("a la ","hacia la ").replace("al centro","hacia el centro")]:
			var order=verb+dest
			if stage==0 and s in [order,dest]:return true
			if stage==2:
				for me in ["yo voy ","yo me voy ","voy ","yo "]:
					for to in [own,own.replace("a la ","para la ").replace("al centro","para el centro")]:
						if s in [order+" y "+me+to,order+" "+me+to,me+to+" y "+order]:return true
	return false

func submit():
	if phase=="rain":rain.submit();return
	if phase!="radio":return
	if g.voices.clean(draft) in ["otra vez","no entiendo","puedes repetir","mas despacio"]:
		draft="";hint=true;g.speak(prompt);return
	if not accepts(draft):
		missed+=1;hint=true;g.sound("no")
		repair=["Emily needs ve and a direction.","Start with estaba. Keep the old place first.","Give Emily an order with ve, then your own plan with yo voy."][stage]
		if stage==2 and missed>=2:repair="Emily goes "+EN[ally]+". You go "+EN[mine]+". Use ve … y yo voy …"
		if "derecho" in draft.to_lower():repair="Derecho is straight ahead. Derecha means right."
		draft="";cursor=0;return
	phase="run";repair="";clock=0;remaining=4.3-.55*stage+(.9 if stage==1 else 0.0)
	g.sound("ok");g.speak("¡Listo! Voy "+MOVE[ally]+".")

func action(a):
	if phase=="done":return
	if a=="hz_b":
		if practice:g.festival.open()
		else:g.close_overlay()
		return
	if phase=="rain":
		if a=="hz_lb":
			if rain.audio:g.speak(rain.prompt)
			else:rain.help()
			return
		if a=="hz_x" and rain.listening:rain.listening=false;return
		if a=="hz_y":rain.help();return
		if not rain.bank_open and a=="hz_a":
			rain.bank_open=true;rain.support();return
		if not rain.bank_open and a not in ["hz_next","hz_x"]:return
	if a=="hz_lb":g.speak(prompt);hint=true;return
	if a=="hz_y":hint=true;return
	if phase=="run":
		if a=="hz_x":
			if absf(hero-X[mine])>86:
				hint=true;repair="Your lantern is "+("in the center" if mine==1 else "on the "+EN[mine])+". Move there first.";g.sound("no")
			elif remaining>1.15:
				repair="Wait for the gold ring to turn green.";g.sound("no")
			else:
				phase="lit";clock=0;g.sound("win");g.pulse(.18,.31,.11)
		return
	if phase not in ["radio","rain"]:return
	match a:
		"hz_left":cursor=posmod(cursor-1,bank.size())
		"hz_right":cursor=(cursor+1)%bank.size()
		"hz_up":cursor=posmod(cursor-6,bank.size())
		"hz_down":cursor=(cursor+6)%bank.size()
		"hz_a":
			if draft.length()<90:draft=(draft+" "+bank[cursor]).strip_edges()
		"hz_x":draft=draft.rsplit(" ",true,1)[0] if " " in draft else ""
		"hz_next":submit()

func key(e):
	if g.input_delay>0:return
	match e.keycode:
		KEY_ESCAPE:action("hz_b")
		KEY_ENTER,KEY_KP_ENTER:submit()
		KEY_BACKSPACE:draft=draft.left(maxi(0,draft.length()-1))
		KEY_TAB:action("hz_a")
		KEY_F1:action("hz_y")
		KEY_F2:action("hz_lb")
		KEY_F3:if phase=="rain":rain.listening=false
		KEY_LEFT:action("hz_left")
		KEY_RIGHT:action("hz_right")
		KEY_UP:action("hz_up")
		KEY_DOWN:action("hz_down")
		_:
			if e.unicode>=32 and draft.length()<90:draft+=String.chr(e.unicode)

func tick(dt,axis):
	if paused or g.focus_paused or g.mode!="relay":return
	if watching:
		while step<events.size() and events[step][0]<=elapsed:
			var a=events[step][1];step+=1;label=a
			button={"next":"RT  Send","stop":"Stick released","a":"A  Add","x":"X  Catch","y":"Y  Help"}.get(a,("Stick " if phase=="run" else "D-pad ")+a)
			if a!="stop" and (phase in ["radio","rain"] or a not in ["left","right"]):action("hz_"+a)
		elapsed+=1
		axis=-1 if label=="left" else (1 if label=="right" else 0)
	clock+=dt
	if phase=="run":
		emily=move_toward(emily,X[ally],dt*510)
		hero=clampf(hero+axis*dt*520,200,1080)
		remaining=maxf(.8,remaining-dt) if slow else remaining-dt
		if remaining<=0:
			remaining=3;hint=true;slow=true;g.sound("no")
			repair="Try again. Green will wait for X."
	elif phase=="lit" and clock>=1.15:
		if practice:g.festival.open(true);return
		if not watching and (g.profile.d.chapter!=8 or g.profile.d.relay.get("stage",-1)!=stage):g.close_overlay();return
		if stage<2:
			stage+=1
			if not watching:g.profile.d.relay.erase("gear");g.profile.d.relay.erase("coached");g.profile.d.relay.stage=stage;g.checkpoint()
			prepare()
		else:
			phase="done"
			if not watching:g.festival.choose(int(g.profile.d.relay.plan=="valor"),true)

func draw(u):
	u.draw_rect(Rect2(0,0,1280,800),Color("#0b1526"))
	u.image(u.scene_image("bg_plaza"),Rect2(0,0,1280,800),Color(.42,.48,.62))
	if stage>0:
		for i in range(85):
			var t=0.0 if g.profile.d.reduce_motion else clock
			var p=Vector2(fposmod(149*i-t*115,1280),fposmod(83*i+t*520,800))
			u.draw_line(p,p+Vector2(-4,17),Color("#b0ebfc88"),2)
	if phase=="rain":
		rain.draw(u);controls(u);return
	u.box(Rect2(52,25,1176,186),INK,GOLD)
	var gear=["","   ·   Paraguas +0.9 s","   ·   Linterna reveals your post"][stage]
	u.centered("DOS LUCES    ·    "+str(stage+1)+" / 3    ·    Andrés"+gear,Rect2(70,36,1140,37),22,GOLD)
	u.centered(prompt,Rect2(76,78,1128,40),26,Color.WHITE)
	u.centered(task if phase=="radio" else "Move to YOUR lantern. Press X when the ring turns green.",Rect2(80,122,1120,36),21,SEA)
	u.centered(pattern if hint else "Y   Meaning     ·     LB   Repeat",Rect2(80,162,1120,35),20,Color.WHITE)
	for i in range(3):
		var p=Vector2(X[i],302)
		var light=phase in ["lit","done"] and i in [ally,mine]
		var c=SEA if light or (phase=="run" and remaining<=1.15) else GOLD
		if light:u.draw_circle(p,91,Color("#ffcf7044"))
		u.draw_arc(p,57,0,TAU,60,c,4,true)
		if phase=="run":u.draw_arc(p,57+maxf(remaining-1.15,0)*13,0,TAU,60,c,2,true)
		u.image(g.content.sprite("shopGear","lantern"),Rect2(p-Vector2(34,45),Vector2(68,90)))
		u.centered(PLACE[i]+(" / "+EN[i] if hint else ""),Rect2(X[i]-155,362,310,35),20,Color.WHITE)
	if stage==1:
		var p=Vector2(hero+45,392)
		u.draw_arc(p,75,PI,TAU,32,SEA,7,true)
		u.draw_line(p-Vector2(75,0),p+Vector2(75,0),SEA,4)
		u.draw_line(p,p+Vector2(0,50),GOLD,3)
	elif stage==2 and phase=="run":
		var p=Vector2(X[mine],302)
		u.draw_colored_polygon(PackedVector2Array([Vector2(hero+43,447),p-Vector2(48,0),p+Vector2(48,0)]),Color("#ffe76960"))
	var anim=int(clock*9)%4 if phase=="run" else 0
	u.image(g.content.character("boone",0,anim),Rect2(emily-87,393,82,104))
	u.image(g.content.character("hero",0,anim),Rect2(hero+4,393,82,104))
	u.box(Rect2(58,500,1164,224),INK,SEA)
	if phase=="radio":
		u.centered(draft+" ▏" if draft!="" else "Reply to Emily   ·   Type or build with A",Rect2(80,506,1120,39),22,SEA)
		for i in range(bank.size()):
			var r=Rect2(95+i%6*182,554+int(i/6)*42,174,39)
			u.box(r,SEA if i==cursor else u.PANEL)
			u.centered(bank[i],r,21,INK if i==cursor else Color.WHITE)
		u.centered(bank[cursor]+"   /   "+WORDS[bank[cursor]]+"      "+repair,Rect2(75,640,1130,34),19,GOLD)
		var model=["Ve "+MOVE[ally]+".","Estaba en el centro. Ahora está a la derecha.","Ve a la derecha y yo voy al centro."][stage]
		if stage==1 and old==1 and ally==2:model="Estaba a la izquierda. Ahora está en el centro."
		if stage==2 and ally==2 and mine==1:model="Ve a la izquierda y yo voy a la derecha."
		u.centered((("Example    " if stage==0 or (missed>=2 and stage<2) else "Pattern only • different lanes    ")+(example if missed>=2 and stage<2 else model)) if hint else "A   Add    X   Undo    RT   Send    /    Enter   Send",Rect2(75,677,1130,36),20,Color.WHITE)
	else:
		u.centered("¡Prendimos los dos faroles!" if phase!="run" else "Emily    ·    ¡Listo! Voy "+MOVE[ally]+".",Rect2(76,524,1128,46),26,GOLD)
		u.centered(repair if phase=="run" and repair!="" else ("You cover "+EN[mine]+"." if hint else "¡Pilas!"),Rect2(76,580,1128,43),22,Color.WHITE)
		u.centered(("X   NOW" if remaining<=1.15 else "Wait for green") if phase=="run" else "Both lanterns are lit!",Rect2(75,641,1130,52),28,SEA)
	controls(u)

func controls(u):
	if watching:
		u.box(Rect2(300,738,680,46),INK,GOLD)
		u.centered("WATCH   ·   "+("Complete" if phase=="done" else button)+"     /     A   "+("Resume" if paused else "Pause")+"      B   Exit",Rect2(40,738,1200,46),22,GOLD)
	elif phase=="rain":
		u.footer([["A","Words"],["X","Read / F3" if rain.listening else "Undo"],["RT","Send"],["Y","Help"],["LB","Repeat" if rain.audio else "Meaning"],["B","Leave"]])
	else:u.footer([["A","Word"],["X","Undo" if phase in ["radio","rain"] else "Catch"],["RT","Send"],["Y","Help"],["LB","Repeat"],["B","Leave"]])
