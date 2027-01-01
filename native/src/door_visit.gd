extends RefCounted
# Chapter 1 rehearsal: act out a visit, then say the reply. No grades or rewards.
# English on a practice turn is sticky for support decisions, even if hidden
# before acting. The earlier worked example is never scored as a recall test.
const ROUNDS=[
	{"who":"tachi","person":"Tía Tachi","context":"Emily introduces her aunt on the video call.","model":"Mucho gusto.  ·  Nice to meet you.","model_reply":"El gusto es mío.  ·  The pleasure is mine.","es":"Mucho gusto, mijo. Yo soy Tachi.","en":"Nice to meet you, dear. I'm Tachi.","reply":"El gusto es mío, Tía Tachi.","reply_en":"The pleasure is mine, Tía Tachi.","why":"You are meeting someone. Use Tía to show warmth and respect.","target":0},
	{"who":"tari","person":"Tari","context":"Tari wants to know your background.","model":"¿De dónde eres?  ·  Where are you from?","model_reply":"Soy de…  ·  I'm from…","es":"¿De dónde eres, hermano?","en":"Where are you from, bro?","reply":"Soy de los Estados Unidos.","reply_en":"I'm from the United States.","why":"Soy de tells where your character is from; estoy en tells where he is now.","target":1},
	{"who":"rina","person":"Señorita Rina","context":"Emily's mom is wrapping up the video call.","model":"Nos vemos.  ·  See you later.","model_reply":"Que te vaya bien.  ·  Take care.","es":"Que te vaya bien, mijo.","en":"Take care, dear.","reply":"Gracias, igualmente, señorita Rina.","reply_en":"Thanks, same to you, señorita Rina.","why":"Igualmente wishes her the same. You can answer Nos vemos when someone says goodbye.","target":2}
]
const ACTIONS=["Welcome","Show your home country","Wave goodbye"]
const DARK=Color("#0f172a")
const LIGHT=Color("#f4f1ea")
const GOLD=Color("#f2cf87")
const MUTE=Color("#b7c8be")
const GREEN=Color("#98d4a8")
const RED=Color("#fb7185")
var stage:="model"
var round:=0
var selected:=1
var player_pos:=1.0
var help:=true
var help_seen:=false
var recommend_help:=true
var feedback:=""
var error:=false

func reset():
	stage="model";round=0;selected=1;player_pos=1.0;help=true;help_seen=false;recommend_help=true;feedback="";error=false

func entry()->Dictionary:
	return ROUNDS[round]

func audio_line()->String:
	match stage:
		"visit":return str(entry().es)
		"reply":return str(entry().reply)
		_:return ""

func action(a:String)->String:
	if stage=="model":
		if a in ["hz_a","hz_x"]:
			stage="visit";selected=1;player_pos=1.0;help=recommend_help and a!="hz_x";help_seen=help;feedback="";error=false
			return "prompt"
		return ""
	if stage=="reply":
		if a=="hz_a":
			if round==ROUNDS.size()-1:return "done"
			round+=1;stage="model";feedback="";error=false;return "next"
		return ""
	match a:
		"hz_left","hz_right":
			selected=posmod(selected+(1 if a=="hz_right" else -1),ACTIONS.size())
			feedback="";error=false
		"hz_prev","hz_y":
			help=not help
			if help:help_seen=true
		"hz_a":
			var wanted=int(entry().target)
			if selected!=wanted:
				error=true;help=true;help_seen=true
				feedback="You chose %s. “%s” means “%s” → %s." % [ACTIONS[selected].to_lower(),str(entry().es),str(entry().en),ACTIONS[wanted]]
				return "miss"
			recommend_help=help_seen
			stage="reply";feedback="";error=false
			return "reply"
	return ""

func tick(dt:float,calm:bool):
	player_pos=float(selected) if calm else move_toward(player_pos,float(selected),dt*7.0)

# Three distinct visible actions, rather than a list of Spanish answers.
static func station(ui,i:int,p:Vector2):
	match i:
		0:
			ui.box(Rect2(p+Vector2(-38,-51),Vector2(76,96)),Color("#79583f"),GOLD,8)
			ui.draw_colored_polygon(PackedVector2Array([p+Vector2(-32,-44),p+Vector2(16,-30),p+Vector2(16,34),p+Vector2(-32,44)]),Color("#c28b62"))
			ui.draw_circle(p+Vector2(6,4),4,GOLD)
			ui.draw_line(p+Vector2(-45,46),p+Vector2(45,46),GOLD,3)
		1:
			ui.box(Rect2(p+Vector2(-57,-35),Vector2(114,70)),Color("#43675f"),GOLD,6)
			ui.draw_colored_polygon(PackedVector2Array([p+Vector2(-48,-16),p+Vector2(-23,-27),p+Vector2(-6,-4),p+Vector2(17,-9),p+Vector2(11,14),p+Vector2(-12,27),p+Vector2(-26,9)]),Color("#a9c9a1"))
			ui.draw_circle(p+Vector2(25,-17),9,Color("#e9c876"))
			ui.draw_line(p+Vector2(25,-8),p+Vector2(25,11),GOLD,3,true)
		2:
			# Raised hand waving beside an open exit.
			ui.draw_line(p+Vector2(-40,40),p+Vector2(-40,-42),GOLD,4,true)
			ui.draw_line(p+Vector2(-40,-42),p+Vector2(30,-42),GOLD,4,true)
			ui.draw_line(p+Vector2(30,-42),p+Vector2(30,40),GOLD,4,true)
			ui.draw_line(p+Vector2(-1,34),p+Vector2(4,4),Color("#dda477"),15,true)
			ui.draw_circle(p+Vector2(5,-6),17,Color("#dda477"))
			for x in [-8,0,8,16]:
				ui.draw_line(p+Vector2(x,-10),p+Vector2(x-4,-33),Color("#dda477"),6,true)
			ui.draw_arc(p+Vector2(17,-7),28,-1.2,.45,18,GOLD,3,true)
			ui.draw_arc(p+Vector2(17,-7),37,-1.2,.45,18,GOLD,2,true)

func draw(ui,tr):
	var e=entry()
	ui.heading("La visita",Vector2(180,157),31,GOLD)
	ui.txt("%s  ·  %d / %d" % [e.person,round+1,ROUNDS.size()],Vector2(180,202),20,GOLD)
	if stage=="model":
		tr.face(ui,tr.person(e.who),Rect2(190,245,165,165))
		ui.paragraph(e.context,Vector2(384,245),700,23,LIGHT,2)
		ui.box(Rect2(380,315,710,158),DARK,GOLD,8)
		ui.paragraph(e.model,Vector2(400,334),660,26,LIGHT,2)
		ui.paragraph(e.model_reply,Vector2(400,394),660,25,LIGHT,2)
		ui.centered("Try the visit. Move to an action that fits what the visitor says.",Rect2(180,490,920,50),21,MUTE)
		ui.centered("A starts %s. X tries without English. LT restores meaning." % ("with help" if recommend_help else "without English"),Rect2(180,551,920,52),20,GREEN)
		ui.footer([["A","Practicar · Start","hz_a"],["X","Sin inglés · Without English","hz_x"],["B","Atrás · Back","hz_b"],["RB","Skip to fight","hz_rb"]])
		return
	tr.face(ui,tr.person(e.who),Rect2(180,238,110,110))
	ui.paragraph(e.es,Vector2(310,240),788,26,LIGHT,2)
	if stage=="visit":
		if help:ui.paragraph(e.en,Vector2(310,302),788,19,MUTE,2)
	else:
		ui.paragraph(e.en,Vector2(310,302),788,19,MUTE,2)
	# Walk along the entry hall to three real-world actions.
	for i in range(ACTIONS.size()):
		var r=Rect2(180+310*i,359,300,158)
		var lit=i==selected
		ui.box(r,Color("#173d3a") if lit else DARK,GREEN if lit else Color("#597465"),8)
		station(ui,i,r.get_center()+Vector2(0,-20))
		ui.centered(ACTIONS[i],Rect2(r.position.x+8,r.end.y-46,r.size.x-16,26),20,LIGHT)
		if lit:ui.draw_rect(Rect2(r.position.x+15,r.end.y-5,r.size.x-30,3),GREEN)
	if stage=="visit":
		ui.image(tr.game.content.character("hero",0,0,str(tr.game.profile.d.get("fit","hoodie"))),Rect2(286+310*player_pos,508,86,100))
		if error:ui.paragraph(feedback,Vector2(180,607),920,18,RED,2)
		else:ui.centered("Move left or right. A acts. There is no clock.",Rect2(180,618,920,33),20,MUTE)
		var buttons=[["←","Left","hz_left"],["→","Right","hz_right"],["A","Act","hz_a"],["LT","English","hz_prev"]]
		if tr.hearable({"es":audio_line()}):buttons.append(["LB","Listen","hz_lb"])
		buttons.append_array([["B","Back","hz_b"],["RB","Skip","hz_rb"]])
		ui.footer(buttons)
	else:
		ui.box(Rect2(180,521,920,143),DARK,GREEN,8)
		ui.paragraph(e.reply,Vector2(200,530),880,24,LIGHT,2)
		ui.paragraph(e.reply_en,Vector2(200,565),880,19,MUTE,1)
		ui.paragraph(e.why,Vector2(200,594),880,18,GREEN,2)
		ui.centered("Say it aloud if you like. Speaking is private and ungraded.",Rect2(188,638,904,22),16,MUTE)
		var buttons=[["A","Seguir · Continue","hz_a"]]
		if tr.hearable({"es":audio_line()}):buttons.append(["LB","Escuchar · Listen","hz_lb"])
		buttons.append_array([["B","Back","hz_b"],["RB","Skip to fight","hz_rb"]])
		ui.footer(buttons)
