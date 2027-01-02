extends RefCounted
# A meal has a before, a now and an after. Place settings make the difference
# visible before any graded fight. No clock, rewards or recall credit here.
const Cafe=preload("res://src/cafe_counter.gd")
const DARK=Color("#0f172a")
const LIGHT=Color("#f4f1ea")
const GOLD=Color("#f2cf87")
const MUTE=Color("#b7c8be")
const GREEN=Color("#98d4a8")
const RED=Color("#fb7185")
const FULL_LINE="No, gracias. Estoy lleno, estaba delicioso."
const ROUNDS=[
	{"who":"Emily","context":"At the café, Emily talks about the arepa.","es":"¡Qué rico! Está riquísima.","en":"So good! It's delicious.","food":1,"target":0,"note":"Está describes the taste as you eat now."},
	{"who":"Tú, con Abuela","context":"Abuela offers more rice. This is your reply.","es":FULL_LINE,"en":"No, thanks. I'm full now. It was delicious.","food":2,"target":1,"note":"Estoy lleno describes you now. Estaba describes the taste earlier."},
	{"who":"Andrés","context":"At the next table, Andrés talks about his coffee.","es":"Está rico el tinto.","en":"The coffee tastes good.","food":0,"target":0,"note":"Está describes the coffee he is enjoying now."}
]
var stage:="model"
var round:=0
var selected:=0
var help:=true
var help_seen:=false
var recommend_help:=true
var error:=false
var feedback:=""
func reset():
	stage="model";round=0;selected=0;help=true;help_seen=false;recommend_help=true;error=false;feedback=""
func entry()->Dictionary:return ROUNDS[round]
func audio_line()->String:return FULL_LINE if stage=="model" else str(entry().es)
func action(a:String)->String:
	if stage=="model":
		if a in ["hz_a","hz_x"]:
			stage="act";selected=1;help=a!="hz_x";help_seen=help;return "prompt"
		return ""
	if stage=="receipt":
		if a in ["hz_a","hz_x"]:
			if round==ROUNDS.size()-1:return "done"
			round+=1;stage="act";selected=1 if round%2==0 else 0;help=recommend_help and a!="hz_x";help_seen=help;error=false;feedback="";return "prompt"
		return ""
	match a:
		"hz_left","hz_right":
			selected=0 if a=="hz_left" else 1;error=false;feedback=""
		"hz_prev","hz_y":
			help=not help
			if help:help_seen=true
		"hz_a":
			if selected!=int(entry().target):
				error=true;help=true;help_seen=true
				feedback="“%s” → %s %s" % [entry().es,entry().en,"Leave the plate; there is still food to enjoy." if int(entry().target)==0 else "Clear the plate; you've finished and declined more."]
				return "miss"
			recommend_help=help_seen;stage="receipt";error=false;feedback="";return "serve"
	return ""

# Rice uses an original miniature drawing; never depict it as a second arepa.
static func meal(ui,food:int,center:Vector2):
	if food!=2:
		Cafe.food(ui,food,center);return
	ui.draw_circle(center+Vector2(0,12),39,Color("#c5b2a1"))
	ui.draw_circle(center+Vector2(0,12),33,Color("#f1e5c9"))
	ui.draw_circle(center,27,Color("#ae8254"))
	ui.draw_circle(center-Vector2(0,4),25,Color("#cda66b"))
	for y in range(-15,16,7):
		for x in range(-18,19,8):
			if Vector2(x,y).length()<22:
				ui.draw_line(center+Vector2(x,y),center+Vector2(x+4,y-2),Color("#e7cc9c"),2,true)

static func empty_plate(ui,center:Vector2,food:int):
	ui.draw_circle(center+Vector2(0,12),39,Color("#c5b2a1"))
	ui.draw_circle(center+Vector2(0,12),33,Color("#e7d9bd"))
	ui.draw_arc(center+Vector2(0,12),24,0,TAU,32,Color("#ab9f88"),2,true)
	if food==0:
		ui.draw_arc(center+Vector2(22,-7),15,-1.55,1.55,16,Color("#e9d8bc"),6,true)
		ui.box(Rect2(center+Vector2(-20,-26),Vector2(40,40)),Color("#e9d8bc"),Color("#faf1d6"),10)
		ui.draw_circle(center+Vector2(0,-19),16,Color("#c9bc9f"))

func draw(ui,tr):
	ui.heading("En la mesa",Vector2(180,157),31,GOLD)
	if stage=="model":
		ui.txt("Taste it now, then remember it when the meal is over.",Vector2(180,199),22,LIGHT)
		for i in range(2):
			var r=Rect2(180+470*i,239,450,294)
			ui.box(r,DARK,GOLD,10)
			ui.centered("AHORA · NOW" if i==0 else "DESPUÉS · AFTER THE MEAL",Rect2(r.position.x,r.position.y+10,r.size.x,33),20,GOLD)
			if i==0:
				meal(ui,2,r.get_center()+Vector2(0,-72))
				ui.centered("Está delicioso.",Rect2(r.position.x+12,r.position.y+139,426,39),26,LIGHT)
				ui.centered("It's delicious (as you eat).",Rect2(r.position.x+8,r.position.y+183,434,30),19,MUTE)
				ui.centered("Tengo hambre. · I'm hungry.",Rect2(r.position.x+8,r.position.y+228,434,32),18,LIGHT)
			else:
				empty_plate(ui,r.get_center()+Vector2(0,-72),2)
				ui.centered("No, gracias. Estoy lleno,",Rect2(r.position.x+12,r.position.y+129,426,34),24,LIGHT)
				ui.centered("estaba delicioso.",Rect2(r.position.x+12,r.position.y+161,426,34),24,LIGHT)
				ui.centered("No thanks. I'm full. It was delicious.",Rect2(r.position.x+8,r.position.y+205,434,33),18,MUTE)
				ui.centered("Ya comí. · I've already eaten.",Rect2(r.position.x+8,r.position.y+245,434,30),17,LIGHT)
		ui.centered("Tengo hambre (not estoy hambre). Soy rico means I'm rich.",Rect2(180,549,920,36),19,MUTE)
		ui.centered("Leave the plate for someone eating. Clear it when they are finished.",Rect2(180,594,920,42),20,GREEN)
		var buttons=[["A","Practicar · Start","hz_a"],["X","Without English","hz_x"]]
		if tr.hearable({"es":audio_line()}):buttons.append(["LB","Listen","hz_lb"])
		buttons.append_array([["B","Back","hz_b"],["RB","Skip to fight","hz_rb"]])
		ui.footer(buttons);return
	var e=entry()
	ui.txt("%s  ·  %d / %d" % [e.who,round+1,ROUNDS.size()],Vector2(180,202),19,GOLD)
	ui.txt(e.context,Vector2(180,233),20,MUTE)
	ui.paragraph(e.es,Vector2(180,269),920,27,LIGHT,2)
	if help or stage=="receipt":ui.paragraph(e.en,Vector2(180,330),920,19,MUTE,1)
	for i in range(2):
		var r=Rect2(180+470*i,369,450,170)
		var lit=i==selected
		ui.box(r,Color("#173d3a") if lit else DARK,GREEN if lit else Color("#597465"),10)
		if i==0:meal(ui,int(e.food),r.get_center()+Vector2(0,-20))
		else:empty_plate(ui,r.get_center()+Vector2(0,-20),int(e.food))
		ui.centered("Leave the plate" if i==0 else "Clear the plate",Rect2(r.position.x,r.end.y-51,r.size.x,33),23,LIGHT)
		if lit:ui.draw_rect(Rect2(r.position.x+16,r.end.y-5,r.size.x-32,3),GREEN)
	if stage=="act":
		if error:ui.paragraph(feedback,Vector2(180,552),920,19,RED,3)
		else:ui.centered("Move left or right. A acts. Take your time.",Rect2(180,573,920,42),20,MUTE)
		var buttons=[["←","Left","hz_left"],["→","Right","hz_right"],["A","Act","hz_a"],["LT","English","hz_prev"]]
		if tr.hearable({"es":audio_line()}):buttons.append(["LB","Listen","hz_lb"])
		buttons.append_array([["B","Back","hz_b"],["RB","Skip","hz_rb"]]);ui.footer(buttons)
	else:
		ui.paragraph(e.note,Vector2(180,552),920,21,GREEN,2)
		ui.centered("Try saying the line aloud. No speech score.",Rect2(180,616,920,35),18,MUTE)
		var buttons=[["A","Seguir · Continue","hz_a"]]
		if round<ROUNDS.size()-1:buttons.append(["X","Next without English","hz_x"])
		if tr.hearable({"es":audio_line()}):buttons.append(["LB","Listen","hz_lb"])
		buttons.append_array([["B","Back","hz_b"],["RB","Skip","hz_rb"]]);ui.footer(buttons)
