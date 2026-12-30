extends RefCounted
# The chapter reward is issued by the story once. This scene can always be revisited.
const GOLD=Color("#ffd275")
const SEA=Color("#87f4d5")
const INK=Color("#081b29ef")
var g
var help=false
var example=false
var retell=false
var clock=0.0

func _init(game):
	g=game

func choose(index:int,confirmed=false):
	if g.profile.d.chapter==8:
		if not confirmed or g.mode!="relay" or g.relay.watching or g.relay.phase!="done" or g.profile.d.relay.get("stage",-1)!=2:return
		if index!=int(g.profile.d.relay.plan=="valor"):return
		g.profile.d.relay={}
	if g.profile.d.chapter not in [8,9] or index not in [0,1]:return
	if g.profile.d.chapter==9 and g.profile.d.promise!="":return
	g.profile.d.promise=["juntos","valor"][index]
	if g.profile.d.chapter==8:g.progress(80,70)
	else:g.checkpoint()
	open()

func open(after_rain=false):
	retell=after_rain
	if g.profile.d.chapter!=9:return
	if g.profile.d.promise=="":
		g.open_dialog("boone","¿Qué recuerdas de la noche del farol?","What do you remember about lantern night?",["Que lo encendimos juntos.","Que me atreví a hablar."],-1,Callable(),"finale")
		return
	g.mode="festival";clock=0;example=false;help=g.profile.d.english or g.profile.d.immersion
	g.toast_timer=0;g.input_delay=.2;g.sound("win")
	g.speak(story()[0])

func story()->Array:
	var together=g.profile.d.promise=="juntos"
	var lines=["Camilo trajo la escalera. Tú sujetaste la cuerda y yo prendí la vela.","Camilo brought the ladder. You held the rope and I lit the candle."] if together else ["Cuando todos miraron a Camilo, te levantaste y dijiste que había sido el viento.","When everyone looked at Camilo, you stood up and said it was the wind."]
	if g.profile.d.outcome=="peace":
		lines[0]+=" El guardián nos hizo un espacio a su lado."
		lines[1]+=" The guardian made room for us beside him."
	elif g.profile.d.outcome=="victory":
		lines[0]+=" Andrés volvió a contar cómo le ganaste al guardián."
		lines[1]+=" Andrés told the story of your victory again."
	return lines

func action(a):
	match a:
		"hz_b":g.close_overlay()
		"hz_y":help=not help
		"hz_lb":g.speak(story()[0])
		"hz_x":example=not example
		"hz_next":g.relay.repeat_storm()
		"hz_a":g.duel.begin_run()

func draw(u):
	var d=g.profile.d
	var together=d.promise=="juntos"
	var bg=u.scene_image("bg_plaza")
	if bg:u.draw_texture_rect(bg,Rect2(0,0,1280,800),false,Color(.35,.39,.57))
	var lantern=g.content.sprite("shopGear","lantern")
	var time=0.0 if d.reduce_motion else clock
	for i in range(13):
		var x=54+i*98
		var y=55+60*sin(PI*i/12)+5*sin(time*1.5+i)
		var pos=Vector2(x,y)
		if i>0:u.draw_line(Vector2(x-98,55+60*sin(PI*(i-1)/12)+5*sin(time*1.5+i-1)),pos,GOLD,2)
		for r in [19,30,42]:u.draw_circle(pos,r,Color("#ffad451e"))
		u.image(lantern,Rect2(pos-Vector2(16,23),Vector2(32,46)))
	u.box(Rect2(78,156,1124,251),INK,GOLD,20)
	u.centered("Una luz entre todos" if together else "La voz que defendió a Camilo",Rect2(117,172,1046,54),36,GOLD)
	var lines=story()
	u.paragraph("Emily · "+lines[0],Vector2(123,244),1030,24,Color.WHITE,3)
	if help:u.paragraph(lines[1],Vector2(123,339),1030,19,SEA,2)
	for i in range(3):
		u.image(g.content.character(["vega","hero","boone"][i],[0,1,3][i],0,d.fit),Rect2(477+i*113,405,107,131))
	u.box(Rect2(78,533,1124,188),INK,SEA,18)
	var prompt="¿Qué le dirías a Camilo mañana?"+("   /   What would you tell Camilo tomorrow?" if help else "")
	if example:prompt="Gracias por traer la escalera. ¿Me ayudas otra vez mañana?" if together else "Te creí desde el principio. ¿Cómo te sientes ahora?"
	if retell:
		prompt="Tell a partner who lent what and when you’ll return it. Have them change the time. X shows an example."
		if example:
			prompt="Doña Rosa me prestó la linterna. Se la devuelvo esta noche." if g.relay.stage==2 else "Andrés me prestó el paraguas. Se lo devuelvo esta tarde."
	u.centered(prompt,Rect2(90,542,1100,42),23,Color.WHITE)
	var boon="Juntos · Recuperas 6 PV entre duelos." if together else "Valor · Esquiva perfecta para ganar más respeto o hacer más daño."
	if help:boon="Recover 6 HP between fights." if together else "Perfect dodge for +1 respect when talking or +4 counter damage."
	if retell:
		boon="Ask them to correct one detail. Speech is ungraded."
		if example:boon="Doña Rosa lent me the flashlight. I’ll return it to her tonight." if g.relay.stage==2 else "Andrés lent me the umbrella. I’ll return it to him this afternoon."
	u.centered(boon,Rect2(93,595,1094,38),21,SEA)
	var record="   ·   Récord %.1f s"%d.luz_best if d.luz_best>0 else ""
	u.centered("La última luz   ·   Tres guardianes, una sola vida"+record,Rect2(90,648,1100,47),25,GOLD)
	u.footer([["A","La última luz","hz_a"],["RT","Aguacero","hz_next"],["X","Ejemplo","hz_x"],["LB","Repetir","hz_lb"],["Y","English","hz_y"],["B","Barrio","hz_b"]])
