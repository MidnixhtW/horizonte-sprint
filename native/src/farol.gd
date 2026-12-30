extends RefCounted
# Emily demonstrates a direction, hands you the lantern and later calls from offscreen.
const MODEL="Voy a buscar el farol."
const CALLS=["Siga derecho y voltee a la izquierda.","Siga derecho dos cuadras y ahí voltee a la derecha."]
const MEANING=["Go straight and turn left.","Go straight two blocks and turn right."]
const SIDE=["izquierda","derecha"]
const EN=["left","right"]
const ORIGIN=Vector2(640,631)
const GOALS=[Vector2(261,373),Vector2(1019,373)]
var g
var step=0
var target=0
var early=false
var picked=-1
# Match the two included recordings. Emily jumps as the final word arrives.
const LENGTHS=[2.69,3.79]
var demo_length=.95
var t=0.0
var phase=""
var coach=false
var correction=""
var clock=0.0
var clean=0
var replay=false
var assisted=false
var rng=RandomNumberGenerator.new()

func _init(game):
	g=game

func begin(practice=false):
	if (practice and g.mode!="journal") or (not practice and (g.mode!="world" or not g.storm.at(1))):return
	g.mode="farol";g.input_delay=.18;g.toast_timer=0
	step=0;clean=0;clock=0;replay=practice;g.moving=false;g.burst_left=0
	next()

func next():
	if step<2:target=step
	elif step==2:target=rng.randi_range(0,1)
	else:target=1-target
	coach=step<2
	assisted=coach
	early=false;correction="";picked=-1;t=0
	phase="demo" if step<2 else "run"
	demo_length=LENGTHS[target] if g.profile.d.voice else .95
	g.speak(CALLS[target])

func leave():
	g.close_overlay()
	if replay:g.open_journal()
	else:
		g.route_on=true;g.refresh_route()
		g.announce("Sigue las huellas.   ·   Follow the tracks!",3)

func action(a):
	if a=="hz_b":leave();return
	if phase=="done":
		if a=="hz_a":leave()
		return
	if a=="hz_lb":g.speak(CALLS[target]);return
	if a=="hz_y":
		coach=true;assisted=true;return
	if phase=="demo" and a in ["hz_left","hz_right"]:early=true;return
	if phase!="run" or a not in ["hz_left","hz_right"]:return
	picked=int(a=="hz_right")
	phase="jump";t=0
	g.pulse(.15,.24,.08)

func tick(dt):
	clock+=dt
	if phase not in ["demo","jump","return"]:return
	t=minf(1,t+dt/(demo_length if phase=="demo" else .42))
	if t<1:return
	t=0
	if phase=="demo":
		phase="run";g.input_delay=.08
	elif phase=="return":
		phase="run";picked=-1;g.input_delay=.12
	elif picked!=target:
		correction="You went "+EN[picked]+" ("+SIDE[picked]+"). Listen for "+SIDE[target]+" = "+EN[target]+"."
		coach=true;assisted=true;phase="return"
		g.speak(CALLS[target])
	else:
		if not assisted:clean+=1
		step+=1;g.sound("ok")
		if step==4:
			phase="done"
			if clean==2 and not g.profile.d.spark:
				g.profile.d.spark=true;g.checkpoint()
		else:next()

func flight(i,progress):
	if g.profile.d.reduce_motion:return GOALS[i] if progress>=.5 else ORIGIN
	return ORIGIN.lerp(GOALS[i],progress)-Vector2(0,sin(PI*progress)*141)

func draw(u):
	var time=0.0 if g.profile.d.reduce_motion else clock
	u.draw_texture_rect(u.scene_image("bg_street"),Rect2(0,0,1280,800),false,Color(.39,.46,.63))
	var amber=Color("#ffc264")
	for i in range(2):
		var p=GOALS[i]
		var lit=coach and i==target and phase!="done"
		var col=amber if lit else Color("#85c7c4")
		for j in range(11):
			var q=ORIGIN.lerp(p,(j+1)/12.0)
			q.y+=46*sin((j+1)*PI/12)
			u.draw_circle(q,7,col)
			if lit:u.draw_circle(q,17,Color(col,.22))
		u.box(Rect2(p.x-154,p.y,308,64),Color("#522f37"),col)
		for j in range(10):u.box(Rect2(p.x-150+j*30,p.y,30,34),Color("#b8553c") if j%2 else Color("#d47850"),Color("#803b37"),7)
		if lit:
			u.draw_circle(p-Vector2(0,65),70,Color(amber,.17))
			u.image(g.content.sprite("shopGear","lantern"),Rect2(p.x-30,p.y-103+sin(time*4)*6,60,90))
		if coach and phase!="done":
			u.box(Rect2(p.x-146,p.y+69,292,52),u.DARK,col)
			u.centered(SIDE[i]+"   ·   "+EN[i],Rect2(p.x-146,p.y+69,292,52),23,col)
	u.box(Rect2(435,632,410,38),Color("#853934"),amber,9)
	var player=ORIGIN
	if phase in ["jump","return"]:player=flight(picked,t if phase=="jump" else 1-t)
	u.image(g.content.character("hero",0,0,g.profile.d.fit),Rect2(player-Vector2(45,106),Vector2(90,109)))
	if step<2:
		var end_word=clampf(1.0-(1.0-t)*demo_length/.95,0,1)
		var em=flight(target,end_word if phase=="demo" else 1.0)
		if em==ORIGIN:em+=Vector2(-80,0)
		u.image(g.content.character("boone",0,0),Rect2(em-Vector2(40,96),Vector2(80,98)))
	u.box(Rect2(110,30,1060,148),u.DARK,amber)
	if phase=="done":
		u.centered("¡Lo tienes!   ·   You caught it!",Rect2(125,42,1030,58),32,amber)
		u.centered("Your lantern will block one hit in each ambush." if g.profile.d.spark else "Land both solo jumps without hints to shield your next fights. Y then RT to replay.",Rect2(125,105,1030,49),22,u.LIGHT)
		u.footer([["A","Continue","hz_a"]]);return
	u.centered(CALLS[target],Rect2(125,42,1030,55),31,u.LIGHT)
	var line="Your turn. Listen for the last word. Y shows the meaning."
	if coach:line=MEANING[target]+"   ·   "+("derecho = straight" if target==0 else "derecho = straight, derecha = right")
	if correction!="":line=correction
	u.centered(line,Rect2(125,101,1030,54),22,amber)
	for i in range(4):u.draw_circle(Vector2(586+i*36,205),9,amber if i<step else u.MUTE)
	u.box(Rect2(255,677,770,53),u.DARK)
	var cue="Your turn! Jump left or right. LB repeats the call."
	if phase=="demo":cue="Wait for your turn. Press again after Emily lands." if early else "Watch Emily first. Listen for izquierda or derecha."
	if phase in ["jump","return"]:cue="Landing…" if phase=="jump" else "Try the same call again."
	u.centered(cue,Rect2(260,677,760,53),21,amber if phase=="run" else u.LIGHT)
	u.footer([["← →","Jump" if phase=="run" else "Wait"],["LB","Repeat","hz_lb"],["Y","Show me","hz_y"],["B","Back" if replay else "Skip","hz_b"]])
