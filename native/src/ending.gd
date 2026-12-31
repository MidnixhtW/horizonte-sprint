extends RefCounted
# The ending: after the La Torre boss (chapter 14) the barrio lights its lanterns, the family
# sits down to the Cena familiar (Señorita Rina and Tía Tachi join by video call from Florida),
# a short recap of what the player can now do, then the credits and back to the barrio.
# Nothing here is graded, nothing is paid and nothing can be lost. B or ≡ skips it all.
# The Bitácora (X) plays it again once the chapter 14 boss is won.
const GOLD=Color("#f2cf87")
const LIGHT=Color("#f4f1ea")
const MUTE=Color("#b7c8be")
const SEA=Color("#87f4d5")
const DEEP=Color("#090d1ef3")
const PANEL=Color("#151d36ed")
const PANEL_HI=Color("#1e293b")
const RIM=Color("#d4af37")
const LAST_CHAPTER="c14"
# who: emily, abuela, tari, fredo (at the table), rina, tachi (video call), hero (the player).
# Lines marked voiced already have a recorded clip in data/voices.json: never change their text.
const BEATS=[
	{"scene":"fiesta","who":"emily","es":"¡Lo logramos, amor! La Sombra se fue y el barrio prendió los faroles.","en":"We did it, love! La Sombra is gone and the barrio lit the lanterns."},
	{"scene":"fiesta","who":"emily","es":"Ven, que en la casa nos espera la cena familiar.","en":"Come on, the family dinner is waiting for us at the house."},
	{"scene":"cena","who":"abuela","es":"Siéntate, mijo. Hoy cenamos todos juntos.","en":"Sit down, dear. Tonight we all eat together."},
	{"scene":"cena","who":"fredo","es":"Hermano, te guardé arroz con coco y patacones.","en":"Bro, I saved you coconut rice and patacones."},
	{"scene":"cena","who":"tari","es":"Bienvenido a la familia, hermano. Pero pórtate bien, ¿oíste?","en":"Welcome to the family, bro. But behave yourself, you hear?","voiced":true},
	{"scene":"cena","who":"emily","es":"Mi mamá y mi tía Tachi están en la videollamada desde Florida.","en":"My mom and Aunt Tachi are on the video call from Florida."},
	{"scene":"cena","who":"rina","es":"Ay, mijo, ven acá. Un abrazo.","en":"Oh, dear, come here. A hug.","voiced":true},
	{"scene":"cena","who":"tachi","es":"¡Sahtein! Buen provecho, mijo. Te mando un abrazo.","en":"Sahtein! Enjoy your meal, dear. I'm sending you a hug.","voiced":true},
	{"scene":"cena","who":"hero","es":"Gracias, señorita Rina. Me siento en casa.","en":"Thank you, señorita Rina. I feel at home.","voiced":true},
	{"scene":"cena","who":"abuela","es":"Bueno, a comer, que se enfría. ¡Bendiciones para todos!","en":"Well, let's eat before it gets cold. Blessings to everyone!"},
	{"scene":"recap"},
	{"scene":"credits"},
]
# The capstone card: chapter 14's own end card, shown once before the ending starts (the first
# time after the c14 boss, or on Continue while it is still pending). All fourteen ribbons
# and one line from Emily. The line is her recorded one from src/living.gd, word for word.
const CAPSTONE={"scene":"capstone","who":"emily","es":"Te escuché hablando con todo el barrio. ¡Qué orgullo!","en":"I heard you speaking with the whole neighborhood. I'm so proud!","voiced":true}
const NAMES={"emily":"Emily","abuela":"Abuela Carmen","tari":"Tari","fredo":"Fredo","rina":"Señorita Rina","tachi":"Tía Tachi","hero":"Tú"}
# Portrait cast ids for the two at the table who have one; the rest use their family card.
const CAST={"emily":"boone","abuela":"bell"}
const TABLE=["emily","abuela","tari","fredo"]
const CALL=["rina","tachi"]
var g
var beat=0
var help=true
var clock=0.0
var back_to="world"
var capstone=false

func _init(game):
	g=game

# The chapter 14 boss is the last one: the ending is open once it is won.
func unlocked()->bool:
	return g.living.chapter_index.has(LAST_CHAPTER) and g.living.chapter_row(LAST_CHAPTER).boss_won

func open(from:String="world"):
	if not unlocked():return
	back_to=from
	# A first-time ending (not a Bitácora replay) stays pending until it ends or is skipped,
	# so a save made in the middle of it plays it again on the next Continue.
	if from=="world":g.profile.d.ending_pending=true
	if g.chase!=null and g.mode=="chase":g.chase.leave()
	g.mode="ending";beat=0;clock=0.0
	# The Bitácora replay goes straight to the lanterns; after the boss the capstone comes first.
	capstone=from=="world"
	help=true
	g.selected=0;g.toast_timer=0;g.input_delay=.25
	g.sound("win")
	say()

func current()->Dictionary:
	if capstone:return CAPSTONE
	return BEATS[clampi(beat,0,BEATS.size()-1)]

func scene()->String:
	return str(current().scene)

func say():
	var b=current()
	if b.has("es"):g.speak(str(b.es))

func action(a:String):
	match a:
		"hz_b","hz_menu":finish(true)
		"hz_a","hz_right","hz_down":advance()
		"hz_left","hz_up":
			if capstone:return
			if beat>0:beat-=1;say()
		"hz_y":help=not help
		"hz_lb":say()
		"hz_x":
			# The old lantern festival and La última luz stay one press away from the credits.
			if scene()=="credits" and int(g.profile.d.chapter)==9:
				g.profile.d.ending_pending=false
				g.close_overlay();g.festival.open()

func advance():
	if capstone:
		capstone=false;beat=0;g.input_delay=.15
		say();return
	if beat>=BEATS.size()-1:finish(false);return
	beat+=1;g.input_delay=.15
	say()

# Back to the barrio. Every post-game system keeps working: replays, the Clinic, Órdenes, La Sombra.
func finish(skipped:bool):
	beat=0;capstone=false
	g.profile.d.ending_pending=false
	if back_to=="journal":g.open_journal()
	else:g.close_overlay()
	back_to="world"
	g.announce("El barrio sigue abierto · Órdenes de hoy, Clínica y La Sombra de noche" if not skipped else "Final saltado · Bitácora X para verlo otra vez",4)
	g.checkpoint()

# The recap rows: one per ribbon won, Spanish can-do first and its English under it.
func recap_rows()->Array:
	var out=[]
	for c in g.living.chapters:
		if not g.living.chapter_row(c.id).ribbon:continue
		var can=c.get("can_do",[])
		var es=str(can[0]) if can.size()>0 else ""
		var en=str(can[1]) if can.size()>1 else str(c.get("ribbon",{}).get("en",""))
		out.append({"id":str(c.id),"ribbon":str(c.get("ribbon",{}).get("name","")),"es":es,"en":en})
	return out

func credits_lines()->Array:
	# [Spanish, English] pairs. Characters only, no real names.
	return [
		["Hecho con cariño para la familia","Made with love for the family"],
		["Con Emily, la abuela Carmen, Tari y Fredo","With Emily, Grandma Carmen, Tari and Fredo"],
		["Y por videollamada desde Florida: la señorita Rina y la tía Tachi","And on video call from Florida: Señorita Rina and Aunt Tachi"],
		["Con Doña Rosa, Camilo, Andrés, Lucía, Don Jairo, el padre Juan, Valentina y la Dra. Valencia","With Doña Rosa, Camilo, Andrés, Lucía, Don Jairo, Father Juan, Valentina and Dr. Valencia"],
		["Y La Sombra, que nos hizo correr por todo Getsemaní","And La Sombra, who made us run all over Getsemaní"],
		["Gracias por jugar. El barrio te espera.","Thanks for playing. The barrio is waiting for you."],
	]

# ---------- drawing ----------
func draw(u):
	match scene():
		"capstone":draw_capstone(u)
		"fiesta":draw_fiesta(u)
		"cena":draw_cena(u)
		"recap":draw_recap(u)
		_:draw_credits(u)

func backdrop(u,id:String,tint:Color):
	u.draw_rect(Rect2(0,0,1280,800),Color("#070b16"))
	var bg=u.scene_image(id)
	if bg:u.draw_texture_rect(bg,Rect2(0,0,1280,800),false,tint)

func lanterns(u,top:float,sway:float):
	var lantern=g.content.sprite("shopGear","lantern")
	var time=0.0 if g.profile.d.reduce_motion else clock
	for i in range(13):
		var x=54+i*98
		var y=top+sway*sin(PI*i/12)+5*sin(time*1.5+i)
		var pos=Vector2(x,y)
		if i>0:u.draw_line(Vector2(x-98,top+sway*sin(PI*(i-1)/12)+5*sin(time*1.5+i-1)),pos,GOLD,2)
		for r in [19,30,42]:u.draw_circle(pos,r,Color("#ffad451e"))
		if lantern:u.image(lantern,Rect2(pos-Vector2(16,23),Vector2(32,46)))

func step_dots(u):
	var total=BEATS.size()
	var w=total*22
	var x0=640-w*.5
	for i in range(total):
		var c=GOLD if i==beat else (Color(GOLD,.55) if i<beat else Color("#56617680"))
		u.draw_circle(Vector2(x0+i*22+11,110),6 if i==beat else 4,c)

func title_bar(u,es:String,en:String):
	u.box(Rect2(240,22,800,76),DEEP,RIM,12)
	u.centered(es,Rect2(250,26,780,42),30,GOLD)
	if help:u.centered(en,Rect2(250,64,780,26),16,MUTE)

func line_panel(u,b:Dictionary,rect:Rect2):
	u.box(rect,DEEP,GOLD,12)
	var who=str(b.get("who",""))
	var name=str(NAMES.get(who,who))
	if who in CALL:name+=" · videollamada"
	u.txt(name,rect.position+Vector2(26,14),19,GOLD)
	var h=u.paragraph(str(b.get("es","")),rect.position+Vector2(26,46),rect.size.x-52,27,LIGHT,2)
	if help:u.paragraph(str(b.get("en","")),rect.position+Vector2(26,54+h),rect.size.x-52,17,SEA,2)

func person_card(u,who:String,rect:Rect2,speaking:bool):
	u.box(rect,PANEL_HI if speaking else PANEL,GOLD if speaking else Color("#566176"),12)
	if speaking:u.draw_rect(rect.grow(2),Color(GOLD,.6),false,2)
	var pic=Rect2(rect.position+Vector2(10,10),Vector2(rect.size.x-20,rect.size.y-48))
	var tex=null
	if CAST.has(who):tex=g.content.portrait(CAST[who])
	else:
		var p=g.family.person(who) if g.family!=null else {}
		var ref=str(p.get("portrait",""))
		if ref.contains(":"):
			var bits=ref.split(":");tex=g.content.sprite(bits[0],bits[1])
	if tex:u.image(tex,pic)
	else:
		var p2=g.family.person(who) if g.family!=null else {}
		var center=pic.get_center();var radius=minf(pic.size.x,pic.size.y)*.38
		u.draw_circle(center,radius+5,GOLD)
		u.draw_circle(center,radius,Color(str(p2.get("color","#4f7a66"))))
		var initial=str(NAMES.get(who,who)).split(" ")[-1].left(1)
		u.centered(initial,Rect2(center-Vector2(radius,radius),Vector2(radius*2,radius*2)),int(radius),LIGHT)
	u.centered(str(NAMES.get(who,who)),Rect2(rect.position.x,rect.end.y-36,rect.size.x,30),18,GOLD if speaking else LIGHT)

# Chapter 14's own end card: the last chapter's name, all fourteen ribbons, Emily's line.
func capstone_ribbons()->Array:
	var out=[]
	for c in g.living.chapters:
		out.append({"id":str(c.id),"n":g.living.chapter_number(str(c.id)),"name":str(c.get("ribbon",{}).get("name","")),"won":g.living.chapter_row(str(c.id)).ribbon})
	return out

func draw_capstone(u):
	backdrop(u,"bg_spire",Color(.36,.34,.48))
	lanterns(u,128,10)
	var c=g.living.chapter_index.get(LAST_CHAPTER,{})
	var n=g.living.chapter_number(LAST_CHAPTER)
	# The chapter and its ribbon side by side, so «La Torre» and «La noche» read as one beat.
	var rb=str(c.get("ribbon",{}).get("name",""))
	var es_t="Capítulo %d · %s"%[n,str(c.get("name",""))]+("  ·  Cinta «%s»"%rb if not rb.is_empty() else "")
	var en_t="Chapter %d · %s"%[n,str(c.get("name_en",""))]+("  ·  Ribbon «%s»"%rb if not rb.is_empty() else "")
	title_bar(u,es_t,en_t)
	var ribbons=capstone_ribbons()
	var won=ribbons.filter(func(r):return r.won).size()
	u.box(Rect2(70,176,1140,300),DEEP,RIM,14)
	var head="¡Las %d cintas!"%ribbons.size() if won==ribbons.size() else "Cintas %d de %d"%[won,ribbons.size()]
	u.centered(head,Rect2(80,188,1120,44),32,GOLD)
	if help:u.centered("Every ribbon in the barrio" if won==ribbons.size() else "Ribbons won so far",Rect2(80,230,1120,24),16,MUTE)
	for i in range(ribbons.size()):
		var r=ribbons[i]
		var cell=Rect2(94+(i%7)*158,266+floori(i/7.0)*100,146,88)
		u.box(cell,PANEL_HI if r.won else PANEL,GOLD if r.won else Color("#566176"),10)
		var tip=cell.position+Vector2(cell.size.x*.5,22)
		u.draw_circle(tip,13,GOLD if r.won else Color("#3a4558"))
		u.draw_colored_polygon(PackedVector2Array([tip+Vector2(-10,8),tip+Vector2(-3,8),tip+Vector2(-9,26)]),RIM if r.won else Color("#3a4558"))
		u.draw_colored_polygon(PackedVector2Array([tip+Vector2(3,8),tip+Vector2(10,8),tip+Vector2(9,26)]),RIM if r.won else Color("#3a4558"))
		u.centered(str(r.n),Rect2(tip-Vector2(13,13),Vector2(26,26)),16,DEEP if r.won else MUTE)
		u.centered(r.name,Rect2(cell.position.x,cell.position.y+52,cell.size.x,30),17,LIGHT if r.won else MUTE)
	var pic=Rect2(78,496,170,204)
	u.box(pic,PANEL_HI,GOLD,12)
	var tex=g.content.portrait(CAST.emily)
	if tex:u.image(tex,pic.grow(-8))
	line_panel(u,current(),Rect2(262,500,948,200))
	footer(u)

func draw_fiesta(u):
	backdrop(u,"bg_plaza",Color(.42,.42,.6))
	lanterns(u,150,50)
	title_bar(u,"La noche de los faroles","Lantern night")
	step_dots(u)
	var d=g.profile.d
	var who=["marsh","vega","boone","hero","rivera","tate"]
	for i in range(who.size()):
		var t=g.content.character(who[i],0,0,d.fit)
		if t:u.image(t,Rect2(300+i*120,300,110,150))
	line_panel(u,current(),Rect2(78,500,1124,200))
	footer(u)

func draw_cena(u):
	backdrop(u,"bg_cafe",Color(.45,.4,.38))
	lanterns(u,140,18)
	title_bar(u,"La cena familiar","The family dinner")
	step_dots(u)
	var speaking=str(current().get("who",""))
	# The table: four cards across the left. The call: a phone frame on the right.
	for i in range(TABLE.size()):
		person_card(u,TABLE[i],Rect2(70+i*178,150,166,214),TABLE[i]==speaking)
	var phone=Rect2(810,136,400,242)
	u.box(phone,Color("#0b1220f6"),SEA,16)
	u.txt("Videollamada · Florida",phone.position+Vector2(20,12),18,SEA)
	for i in range(CALL.size()):
		person_card(u,CALL[i],Rect2(phone.position.x+16+i*188,phone.position.y+42,180,186),CALL[i]==speaking)
	u.box(Rect2(70,378,700,104),PANEL,Color("#566176"),12)
	u.paragraph("En la mesa: arroz con coco, pescado frito, patacones y jugo de corozo.",Vector2(92,394),656,20,LIGHT,2)
	if help:u.paragraph("On the table: coconut rice, fried fish, patacones and corozo juice.",Vector2(92,446),656,16,MUTE,1)
	if speaking=="hero":
		u.box(Rect2(810,392,400,90),PANEL_HI,GOLD,12)
		u.centered("Tú hablas",Rect2(810,400,400,36),20,GOLD)
		if help:u.centered("You speak",Rect2(810,438,400,26),16,MUTE)
	line_panel(u,current(),Rect2(70,500,1140,200))
	footer(u)

func draw_recap(u):
	backdrop(u,"bg_plaza",Color(.26,.28,.4))
	# Honest wording: these are the chapters you practiced, not a claim of what sticks yet.
	title_bar(u,"Lo que ya practicaste","What you have practiced")
	step_dots(u)
	var rows=recap_rows()
	u.box(Rect2(50,120,1180,614),DEEP,RIM,14)
	if rows.is_empty():
		u.centered("Todavía no hay cintas.",Rect2(60,380,1160,40),22,LIGHT)
	for i in range(rows.size()):
		var col=floori(i/7.0);var row=i%7
		var p=Vector2(76+col*584,128+row*86)
		var r=rows[i]
		u.txt("%d · %s"%[i+1,r.ribbon],p,16,GOLD)
		u.paragraph(r.es,p+Vector2(0,18),550,18,LIGHT,1)
		if help:u.paragraph(r.en,p+Vector2(0,40),550,16,MUTE,2)
	footer(u)

func draw_credits(u):
	backdrop(u,"bg_spire",Color(.3,.3,.42))
	lanterns(u,70,30)
	u.box(Rect2(130,150,1020,566),DEEP,RIM,16)
	u.centered("Horizonte Dorado: Guardianes",Rect2(140,168,1000,60),40,GOLD)
	var y=244.0
	for pair in credits_lines():
		u.centered(str(pair[0]),Rect2(150,y,980,32),22,LIGHT)
		if help:u.centered(str(pair[1]),Rect2(150,y+31,980,24),16,MUTE)
		y+=74
	footer(u)

func footer(u):
	var last=beat>=BEATS.size()-1
	var home="Volver a la Bitácora" if back_to=="journal" else "Volver al barrio"
	var keys=[["A",home if last else "Siguiente","hz_a"]]
	if beat>0:keys.append(["←","Atrás","hz_left"])
	if current().has("es"):keys.append(["LB","Repetir","hz_lb"])
	if last and int(g.profile.d.chapter)==9:keys.append(["X","La última luz","hz_x"])
	keys.append(["Y","English","hz_y"])
	keys.append(["B","Saltar","hz_b"])
	u.footer(keys)
