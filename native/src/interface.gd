extends Control
var game
var font: Font=ThemeDB.fallback_font
var head: Font=ThemeDB.fallback_font
var targets: Array=[]
var cached: Dictionary={}
var map_image: Texture2D
var map_gate=-1
const DARK=Color("#14231ff8")
const DEEP=Color("#111f1bf3")
const PANEL=Color("#213b32ed")
const LIGHT=Color("#f7ecd4")
const GOLD=Color("#f2cf87")
const MUTE=Color("#b7c8be")
const GREEN=Color("#98d4a8")
const RED=Color("#efa391")
var gold_edge=Color("#b79455")

func _ready():
	mouse_filter=Control.MOUSE_FILTER_IGNORE
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var f=FontFile.new()
	if f.load_dynamic_font("res://assets/fonts/ui.ttf")==OK:font=f
	var h=FontFile.new()
	if h.load_dynamic_font("res://assets/fonts/display.ttf")==OK:head=h

func box(rect: Rect2,color: Color,border: Color=Color.TRANSPARENT,radius=14):
	var st=StyleBoxFlat.new()
	st.bg_color=color;st.border_color=border;st.set_border_width_all(2 if border.a>0 else 0)
	st.set_corner_radius_all(radius)
	draw_style_box(st,rect)

func txt(text: String,p: Vector2,size: int=22,color: Color=LIGHT):
	draw_string(font,p+Vector2(0,size*.83),text,HORIZONTAL_ALIGNMENT_LEFT,-1,size,color)

func heading(text: String,p: Vector2,size: int=34,color: Color=GOLD):
	draw_string(head,p+Vector2(0,size*.83),text,HORIZONTAL_ALIGNMENT_LEFT,-1,size,color)

func centered(text: String,rect: Rect2,size: int=22,color: Color=LIGHT):
	var w=font.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x
	while w>rect.size.x-12 and size>12:
		size-=1;w=font.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x
	txt(text,Vector2(rect.position.x+(rect.size.x-w)*.5,rect.position.y+(rect.size.y-size)*.5),size,color)

func paragraph(text: String, at: Vector2, width: float, size: int=23, color: Color=LIGHT, max_lines: int=4) -> float:
	var words=text.split(" ",false)
	var lines=[]
	var line=""
	for word in words:
		var next=word if line.is_empty() else line+" "+word
		if font.get_string_size(next,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x>width and not line.is_empty():
			lines.append(line);line=word
		else: line=next
	if not line.is_empty():lines.append(line)
	var count=mini(max_lines,lines.size())
	for i in range(count):
		var t=lines[i]
		if i==max_lines-1 and lines.size()>max_lines:t+="…"
		txt(t,at+Vector2(0,i*(size+6)),size,color)
	return count*(size+6)

func image(t: Texture2D,rect: Rect2,tint=Color.WHITE):
	if t==null:return
	var k=minf(rect.size.x/float(t.get_width()),rect.size.y/float(t.get_height()))
	var size=Vector2(t.get_width(),t.get_height())*k
	draw_texture_rect(t,Rect2(rect.position+(rect.size-size)/2,size),false,tint)

func scene_image(id: String) -> Texture2D:
	if cached.has(id):return cached[id]
	var im=Image.load_from_file("res://assets/scene/"+id+".png")
	if im==null:return null
	var t=ImageTexture.create_from_image(im);cached[id]=t;return t

func keycap(key: String,label: String,p: Vector2,action: String="",label_size:int=18,gap:int=24) -> float:
	var width=maxf(31,font.get_string_size(key,HORIZONTAL_ALIGNMENT_LEFT,-1,16).x+15)
	box(Rect2(p,Vector2(width,30)),Color("#31463c"),Color("#789184"),6)
	centered(key,Rect2(p,Vector2(width,30)),16,GOLD)
	txt(label,p+Vector2(width+7,4),label_size,LIGHT)
	var whole=width+12+font.get_string_size(label,HORIZONTAL_ALIGNMENT_LEFT,-1,label_size).x
	if not action.is_empty():targets.append({"rect":Rect2(p,Vector2(whole,32)),"action":action})
	return whole+gap

func ui_word(key:String)->String:
	return game.profile.memory.ui(game.profile.d,key)

func mixed(message:String,full:bool=false)->String:
	return game.profile.memory.blend(game.profile.d,message,full)

func footer(items: Array):
	box(Rect2(30,743,1220,43),DEEP,Color("#526f5d"),10)
	var x=48.0
	var labels={"Interactuar":"interact","Ruta":"route","Marcar ruta":"route","Bitácora":"journal","Mapa":"map","Encargos":"errands","Correr":"run","Ajustes":"settings","Volver":"back","Cerrar":"back","Confirmar":"confirm","Elegir":"choose","Escuchar":"listen","Pista":"hint","Pista en inglés":"hint","Recoger / servir":"collect","Quitar / salir":"undo","Salir":"exit","Continuar":"continue","Seleccionar":"choose","Abrir":"confirm"}
	var translated=[]
	for i in items:
		translated.append([i[0],ui_word(labels[i[1]]) if labels.has(i[1]) else str(i[1]),i[2] if i.size()>2 else ""])
	var label_size=18;var spacing=24
	for attempt in range(8):
		var total=0.0
		for i in translated:total+=maxf(31,font.get_string_size(i[0],HORIZONTAL_ALIGNMENT_LEFT,-1,16).x+15)+12+font.get_string_size(i[1],HORIZONTAL_ALIGNMENT_LEFT,-1,label_size).x+spacing
		if total<=1185:break
		if spacing>8:spacing-=4
		else:label_size=maxi(14,label_size-1)
	for i in translated:x+=keycap(i[0],i[1],Vector2(x,750),i[2],label_size,spacing)

func button(rect: Rect2,label: String,active: bool,index: int=-1,action: String=""):
	box(rect,Color("#3a5948") if active else Color("#1d352c"),GOLD if active else Color("#597465"),10)
	if active:draw_rect(Rect2(rect.position+Vector2(7,8),Vector2(4,rect.size.y-16)),GOLD)
	if font.get_string_size(label,HORIZONTAL_ALIGNMENT_LEFT,-1,21).x>rect.size.x-38 and rect.size.y>=44:
		paragraph(label,rect.position+Vector2(23,4),rect.size.x-38,18,LIGHT,2)
	else:paragraph(label,rect.position+Vector2(23,(rect.size.y-23)*.5),rect.size.x-38,21,LIGHT,1)
	if index>=0 or not action.is_empty():targets.append({"rect":rect,"index":index,"action":action})

func panel(rect: Rect2,title: String,subtitle: String=""):
	box(rect,DARK,Color("#718b78"),18)
	heading(title,rect.position+Vector2(24,17),33,GOLD)
	if not subtitle.is_empty():txt(subtitle,rect.position+Vector2(24,57),17,MUTE)

func meter(r: Rect2,val: float,maxval: float,c: Color):
	box(r,Color("#101b17"),Color("#476052"),8)
	var f=clampf(val/maxf(1,maxval),0,1)
	if f>0.01:box(Rect2(r.position+Vector2(3,3),Vector2((r.size.x-6)*f,r.size.y-6)),c,Color.TRANSPARENT,5)

func _draw():
	if game==null or game.profile==null:return
	targets.clear()
	if game.mode=="title":
		title_screen();return
	if game.mode=="relay" and not game.focus_paused:
		game.relay.draw(self);return
	if game.mode=="coast" and not game.focus_paused:
		game.coast.draw(self);return
	if game.mode=="chase" and not game.focus_paused:
		game.chase.draw(self);return
	if game.mode=="farol" and not game.focus_paused:
		game.farol.draw(self);return
	if game.mode=="voices" and not game.focus_paused:
		game.voices.draw(self);return
	if game.mode=="radio" and not game.focus_paused:
		game.radio.draw(self);return
	if game.mode=="echo" and not game.focus_paused:
		game.echoes.draw(self);return
	if game.mode=="festival" and not game.focus_paused:
		game.festival.draw(self);return
	if game.mode=="plaza" and not game.focus_paused:
		game.plaza.draw(self);return
	if game.mode=="roof" and not game.focus_paused:return
	if game.mode=="duel" and not game.focus_paused:
		game.duel.draw(self);return
	if game.mode=="world":weather_overlay()
	hud()
	match game.mode:
		"world": world_hud()
		"dialog": dialogue()
		"journal": journal()
		"shop": shop()
		"combat": combat()
		"settings": settings()
		"care": care()
		"review": review()
		"fish": fish()
		"map": full_map()
		"contracts": contracts()
		"skills": skills()
		"farm": farm()
		"construct": construct_screen()
		"family": family_screen()
		"restart": restart_screen()
		"expedition": expedition_screen()
	if game.toast_timer>0 and not game.toast_text.is_empty():
		var r=Rect2(365,111 if game.mode in ["world","dialog"] else 32,550,54)
		box(r,Color("#182f24f9"),GOLD,12)
		centered(game.toast_text,r,19,LIGHT)
		if game.mode=="world" and not game.journey.finished_message.is_empty():
			var extra=Rect2(433,172,600,46)
			box(extra,DEEP,GOLD,10)
			centered(game.journey.finished_message,extra,19,GOLD)
	if game.focus_paused:
		draw_rect(Rect2(0,0,1280,800),Color("#101813e8"))
		panel(Rect2(350,280,580,200),"En pausa","Pulsa cualquier botón para continuar")
		centered("Tu partida está guardada.",Rect2(370,380,540,55),25,LIGHT)

func hud():
	var p=game.profile.d
	box(Rect2(24,20,535,84),DEEP,Color("#506d5f"),12)
	var steps=["Meet Emily","Track","Listen","Move","Find","Ask","Explain","Defend","Direct","Fiesta"]
	var part=(" %d/9   ·   "%(p.chapter+1)+steps[p.chapter]+"   /   ") if p.chapter<9 else ""
	txt(part+(game.living.region_name() if game.room_id.is_empty() else str(game.room_data.get("title","Interior"))).to_upper(),Vector2(43,30),15,GOLD)
	paragraph(game.objective(),Vector2(43,54),490,24,LIGHT,1)
	if p.english or p.immersion:paragraph(mixed(game.objective_en(),p.english),Vector2(43,80),490,14,MUTE,1)
	box(Rect2(853,20,403,84),DEEP,Color("#506d5f"),12)
	txt("Día %d  ·  %s"%[p.day,game.living.time_label()],Vector2(873,31),20,LIGHT)
	txt("$ %d"%p.cash,Vector2(1106,29),24,GOLD)
	txt("%s  ·  NV %d"%[game.living.weather_now(),1+int(p.xp)/100],Vector2(873,66),16,MUTE)
	txt("%d EXP"%p.xp,Vector2(1107,68),15,MUTE)

func world_hud():
	if game.profile.d.air.boost: centered("RB   +1",Rect2(709,26,115,41),21,GOLD)
	if game.room_id.is_empty() and game.profile.d.roofs:
		var n=2 if game.burst_wait<=0 else (0 if game.chained else 1)
		for i in range(2):box(Rect2(592+i*51,39,44,9),GREEN if n>i else DEEP,GOLD,4)
	if not game.job.is_empty():
		var order=game.current_order()
		var r=Rect2(26,118,390,270 if game.job.help else 210)
		box(r,DARK,Color("#a68b55"),12)
		var duo=game.orders_duo
		var paired=duo.paired()
		txt(("DOBLE" if paired else "PEDIDO %d / %d"%[game.job.index+1,game.job.orders.size()])+"   ·   "+order.who,Vector2(45,130),17,GOLD)
		var offset=paragraph("Escucha   ·   X para leer" if duo.listening else str(order.line),Vector2(45,160),351,23,LIGHT,3)
		if game.job.help:
			offset+=paragraph(mixed(str(order.en),game.job.get("full_help",false)),Vector2(45,160+offset),351,17,MUTE,2)
		var tray=game.job.tray.map(func(x):return game.GOODS.get(x,x))
		var text="Bandeja: "+(" · ".join(tray) if not tray.is_empty() else "vacía")
		paragraph(text,Vector2(45,160+offset+5),351,17,GOLD,2)
		if not game.context.is_empty():
			var label=game.context.name
			var action=str(game.context.get("id",""))
			if game.job.help and action.begins_with("pick:"):label+="  ·  "+game.GOODS_EN[action.substr(5)]
			if paired and action=="deliver":label="Servir los dos" + ("  ·  Serve both" if game.job.help else "")
			interact_prompt(label)
		var keys=[["A","Servir / recoger","hz_a"],["B","Quitar / salir","hz_b"],["Y","English","hz_y"],["LB","Repetir","hz_lb"]]
		if duo.available():
			keys.append(["RT","Cambiar" if paired else ("Doble" if game.job.wrong else "Doble +$8"),"hz_next"])
			if duo.listening:keys.append(["X","Leer","hz_x"])
			var at=Vector2(26,r.end.y+8)
			box(Rect2(at,Vector2(390,120)),DARK,Color("#719e89"),12)
			if paired:
				txt("RT   ·   "+duo.other_order().who,at+Vector2(19,12),19,GREEN)
				var held=game.job.other.tray.map(func(x):return game.GOODS.get(x,x))
				paragraph(" · ".join(held) if not held.is_empty() else "Bandeja vacía",at+Vector2(19,42),350,18,LIGHT,2)
				txt("Sirve las dos juntas" if game.job.wrong or game.job.other.wrong else "Sirve las dos sin errores · +$8",at+Vector2(19,89),16,GOLD)
			else:
				txt("RT   ·   ¿Otro pedido?",at+Vector2(19,12),20,GREEN)
				var tip=not game.job.wrong
				var guide="RT cambia de bandeja. Sirve las dos juntas." + (" Gana $8 al primer intento." if tip else "")
				if game.profile.d.english or game.job.help:
					guide="RT switches trays. Serve both together." + (" Earn $8 extra on the first try." if tip else "")
				paragraph(guide,at+Vector2(19,43),350,17,LIGHT,3)
		footer(keys)
	else:
		if game.brisa.available():
			game.brisa.hud(self)
			if game.brisa.active:
				footer([["← →","Ride"],["LB","Repeat"],["Y","Meaning"],["B","Walk"]])
				return
		elif game.hunt.spots.is_empty() or not game.hunt.available():
			game.storm.hud(self)
			if game.coast.notice<=0 and game.toast_timer<=0:game.city.overhear(self)
			game.coast.nearby(self)
		if not game.profile.d.expedition.is_empty():
			var st=game.journey.clue()
			if not st.is_empty():
				box(Rect2(26,118,400,178),DARK,GOLD,12)
				txt("EXPEDICIÓN · %d / 3"%[int(game.profile.d.expedition.step)+1],Vector2(45,132),16,GOLD)
				paragraph(st.line,Vector2(45,158),362,21,LIGHT,4)
				txt(("A · Buscar en el círculo" if game.journey.searching() else "LT · Mapa") + "    RT · Pista",Vector2(45,267),16,MUTE)
		if not game.context.is_empty():interact_prompt(game.context.name)
		footer([["A","Interactuar","hz_a"],["X","Ruta","hz_x"],["Y","Bitácora","hz_y"],["LT","Mapa","hz_prev"],["RT","Pista" if game.storm.on_trail() and game.storm.at(4) else "Encargos" if game.profile.d.expedition.is_empty() else ui_word("expedition"),"hz_next"],["RB","Impulso",""],["≡","Ajustes","hz_menu"]])
	if game.room_id.is_empty():
		var target=game.target_location()
		if target.x!=-999:
			var relative=game.view.foot(target)-game.view.world_cam.position
			if absf(relative.x)>570 or absf(relative.y)>310:
				var dx=relative.normalized()
				var p=Vector2(640+dx.x*550,375+dx.y*270)
				box(Rect2(p-Vector2(26,26),Vector2(52,52)),DEEP,GOLD,12)
				draw_set_transform(p,dx.angle())
				draw_colored_polygon(PackedVector2Array([Vector2(13,0),Vector2(-8,-9),Vector2(-8,9)]),GOLD)
				draw_set_transform(Vector2.ZERO)
				txt("%d m"%int(game.pos.distance_to(target)*3),p+Vector2(-22,31),16,LIGHT)

	game.hunt.draw(self)

func interact_prompt(name: String):
	var width=clampf(font.get_string_size(name,HORIZONTAL_ALIGNMENT_LEFT,-1,24).x+102,240,720)
	var r=Rect2(640-width/2,674,width,56)
	box(r,DARK,GOLD,12)
	keycap("A",name,r.position+Vector2(15,13),"hz_a")

# The meanings follow the shuffled text. No reply index, correctness marker or clean credit.
const REPLY_HELP={
	"Había mucho viento y Camilo estaba ayudando.":"It was windy and Camilo was helping.",
	"No había viento y Camilo estaba dormido.":"There was no wind. Camilo was asleep.",
	"Camilo apagó la vela detrás de la iglesia.":"Camilo put out the candle behind the church.",
	"Bien, Baye. ¿Usted sabe qué pasó con el farol?":"Do you know what happened to the lantern?",
	"Bien, Baye. ¿Usted quiere comprar un farol?":"Do you want to buy a lantern?",
	"Son las tres, Baye.":"It’s three o’clock, Baye.",
	"La cuerda se reventó. Nadie la soltó.":"The rope snapped. Nobody untied it.",
	"Alguien soltó los nudos.":"Someone undid the knots.",
	"Jairo soltó la cuerda.":"Jairo let go of the rope.",
	"Vamos juntos. Yo te acompaño.":"Let’s go together. I’ll come with you.",
	"Qué bueno que el monte está tranquilo.":"I’m glad the hills are quiet.",
	"Entonces hoy vamos a la playa.":"Then we’re going to the beach today."}

func reply_help(d):
	if not d.get("full_help",false) or d.get("think",false) or d.choices.is_empty():return ""
	if game.selected<0 or game.selected>=d.choices.size():return ""
	return REPLY_HELP.get(d.choices[game.selected],"")
func dialogue():
	var d=game.dialog
	if d.is_empty():return
	var r=Rect2(49,330,1182,391)
	box(r,DARK,GOLD,18)
	var who=str(d.get("name",d.who))
	if d.has("name"):caller(d,Rect2(67,351,223,343))
	else:
		image(game.content.portrait(d.who),Rect2(67,351,223,343))
		for n in game.npcs:
			if n.id==d.who:who=n.n;break
	txt(who,Vector2(298,347),22,GOLD)
	if d.get("key","")=="invite":
		image(game.content.sprite("shopGear","lantern"),Rect2(112,195,95,126))
		txt("El viento se llevó el farol."+("   ·   The wind took our lantern!" if d.help else ""),Vector2(298,384),22,LIGHT)
		txt(d.line+" ¿Y tú?",Vector2(298,426),31,GREEN)
		if d.help:
			txt("I’m going to look for the lantern.    ¿Y tú? = And you?",Vector2(298,472),20,LIGHT)
		txt("Voy a = I’m going to. Say your plan aloud, then A." if d.help else "¿Y tú? ¿Qué vas a hacer?",Vector2(298,513),20,GOLD)
		for i in range(3):
			var extra=["I’m going to look for the feathers.  ·  Customs","I’m going to look for the cat.  ·  Church","I’m going to follow the whistle.  ·  Mural"][i]
			button(Rect2(298,551+i*52,904,47),d.choices[i]+("     /     "+extra if d.help else ""),game.selected==i,i)
		footer([["↑↓","Trail"],["A","Go","hz_a"],["LB","Hear Emily","hz_lb"],["Y","English","hz_y"],["B","Back","hz_b"]])
		return
	if d.has("follow"):
		paragraph(d.follow[0],Vector2(298,390),880,29,LIGHT,3)
		if d.help:paragraph(d.follow[1],Vector2(298,500),880,21,MUTE,2)
		paragraph(d.follow[2] if d.example else "Responde en voz alta.  /  Speak freely. No recording or grading.",Vector2(298,582),880,22,GOLD,3)
		footer([["A","Seguir","hz_a"],["X","Ejemplo","hz_x"],["Y","English","hz_y"],["B","Colgar","hz_b"]])
		return
	var heard=d.get("listen",false)
	var h=paragraph("Escucha…   LB · Repetir    X · Ver texto" if heard else d.line,Vector2(298,381),900,25,LIGHT,3)
	if d.help:paragraph(mixed(d.en,d.get("full_help",false)),Vector2(298,381+h+2),900,17,MUTE,2)
	if d.get("think",false):
		var question="¿Qué le dirías? Responde en voz alta."
		if d.key in ["witness_rivera","witness_bell"]:question="¿Qué pasó? Cuenta con tus palabras lo que oíste."
		if d.key=="padre":question="Defiende a Camilo. ¿Dónde estaba cuando cayó el farol?"
		paragraph(question,Vector2(298,550),880,26,GOLD,2)
		paragraph("Say your reply first. Press A to compare. Your voice stays private.",Vector2(298,608),880,20,MUTE,2)
		footer([["A","Ver respuestas","hz_a"],["LB","Repetir","hz_lb"],["Y","English","hz_y"],["B","Volver","hz_b"]])
		return
	var start=545 if d.help else 530
	var count=d.choices.size()
	if count>3:start=519
	var bh=minf(49, (705-start)/maxi(1,count)-4)
	for i in range(count):
		button(Rect2(298,start+i*(bh+5),904,bh),str(d.choices[i]),game.selected==i,i)
	var meaning=reply_help(d)
	if meaning!="":
		box(Rect2(66,518,214,166),DEEP,GREEN)
		centered("YOUR REPLY",Rect2(73,523,200,32),16,GREEN)
		paragraph(meaning,Vector2(80,561),186,18,LIGHT,5)
	if d.get("key","")=="finale":
		var tip="Elección permanente · 1   Cura 6 PV entre duelos      2   Mejora las esquivas perfectas"
		if d.help:tip="Permanent choice · 1   Together heals 6 HP between fights      2   Courage boosts perfect dodges"
		centered(tip,Rect2(298,660,904,40),18,GOLD)
	footer([["↑↓","Elegir",""],["A","Confirmar","hz_a"],["B","Volver","hz_b"],["Y","Pista en inglés","hz_y"],["LB","Escuchar","hz_lb"]])

func journal():
	draw_rect(Rect2(0,0,1280,800),Color("#0d1a15bd"))
	panel(Rect2(72,122,1136,601),"Mi bitácora",game.guardian_memory() if game.profile.d.chapter>=9 else "Historia, exploración y aprendizaje")
	var q=game.profile.d
	var stats=game.living.learning_stats()
	var memory=game.profile.memory.stats(q)
	box(Rect2(97,213,466,482),PANEL,Color("#68826d"),14)
	txt("LA NOCHE DE LOS FAROLES",Vector2(120,234),18,GOLD)
	paragraph(game.objective(),Vector2(120,273),416,26,LIGHT,3)
	meter(Rect2(120,375,414,17),q.chapter,9,GOLD)
	txt("Historia · %d / 9"%q.chapter,Vector2(120,400),20,LIGHT)
	txt("Exploración · %d / %d"%[q.discovered.size(),game.living.data.sites.size()],Vector2(120,440),20,LIGHT)
	txt("Encargos · %d / %d"%[q.completed.size(),game.living.data.quests.size()],Vector2(120,476),20,LIGHT)
	txt("Memoria · %d / %d conceptos"%[memory.acquired,memory.total],Vector2(120,514),20,GREEN)
	txt("Pendientes %d · En otros contextos %d"%[memory.due,memory.transfer],Vector2(120,542),17,MUTE)
	txt("Consolidados %d · Frases vistas %d"%[memory.consolidated,stats.seen],Vector2(120,569),17,MUTE)
	txt("Colección · %d / %d"%[q.owned.size(),game.content.catalog.size()],Vector2(120,607),20,LIGHT)
	txt("Habilidades %d · Medallas %d / %d"%[game.living.skills_points(),q.expedition_badges.size(),game.journey.routes.size()],Vector2(120,642),19,GOLD)
	txt("Respuestas · %d con ayuda · %d sin pistas"%[q.supported+q.rain_help,q.written+q.rain_text],Vector2(120,669),16,MUTE)
	var buttons=[ui_word("route"),ui_word("shop"),ui_word("care"),ui_word("review"),ui_word("skills"),ui_word("errands"),ui_word("mapmenu"),ui_word("settings"),ui_word("expedition"),ui_word("construct"),ui_word("family")]
	for i in range(buttons.size()):button(Rect2(585,209+i*45,592,41),buttons[i],game.selected==i,i)
	var keys=[["↑↓","Elegir"],["A","Abrir","hz_a"],["B","Volver","hz_b"],["Y","Cerrar","hz_y"]]
	keys.append(["LT","La Sombra","hz_prev"])
	keys.append(["RT","Lantern run","hz_next"])
	if q.chapter==9:keys.append(["X","Fiesta","hz_x"])
	footer(keys)

func shop():
	draw_rect(Rect2(0,0,1280,800),Color("#10221bdd"))
	panel(Rect2(54,116,1172,609),"La Tienda","Elige tu próximo objetivo.")
	var items=game.shop_items()
	var st=game.profile.d
	if game.shop_detail:
		var item=items[game.shop_focus]
		box(Rect2(83,204,430,480),PANEL,Color("#69856f"),14)
		image(game.content.shop_icon(item),Rect2(102,218,392,449))
		paragraph(item.es,Vector2(544,214),640,29,GOLD,2)
		paragraph(item.en,Vector2(544,267),640,19,MUTE,2)
		paragraph(item.desc,Vector2(544,317),630,25,LIGHT,4)
		if st.english or st.immersion:paragraph(mixed(item.eng,st.english),Vector2(544,431),630,18,MUTE,3)
		var owned=st.owned.has(item.id)
		var action=game.shop_action(item)
		var label={"buy":"Comprar · $%d"%item.price,"upgrade":"Mejorar · $%d"%(int(item.get("train",0))*game.profile.level(item.id)),"equip":"Equipar","remove":"Quitar"}.get(action,"Colección completa")
		if owned and item.has("level"):txt("Nivel %d / %d"%[game.profile.level(item.id),item.level],Vector2(544,519),22,GREEN)
		if item.cat=="pets" and owned:txt("Vínculo %d/20"%int(st.pet_affinity.get(item.id,0)),Vector2(850,519),20,GOLD)
		if not owned:txt("Saldo: $%d"%st.cash,Vector2(544,519),21,GOLD)
		button(Rect2(544,568,630,56),label,true,-1,"hz_a")
		if owned and int(item.get("level",1))>game.profile.level(item.id):
			txt("X  Mejorar · $%d"%(int(item.train)*game.profile.level(item.id)),Vector2(555,639),20,GOLD)
		if not game.shop_confirm.is_empty():
			targets.clear()
			box(Rect2(360,285,560,240),DEEP,GOLD,18)
			var amount=int(item.price) if game.shop_confirm=="buy" else int(item.train)*game.profile.level(item.id)
			txt("Confirmar compra" if game.shop_confirm=="buy" else "Confirmar mejora",Vector2(390,312),29,GOLD)
			paragraph("%s · $%d. Saldo después: $%d"%[item.es,amount,st.cash-amount],Vector2(390,367),500,23,LIGHT,3)
			button(Rect2(390,444,230,54),"A · Confirmar",true,-1,"hz_a")
			button(Rect2(650,444,240,54),"B · Cancelar",false,-1,"hz_b")
		footer([["A","Seleccionar","hz_a"],["B","Volver","hz_b"],["X","Mejorar","hz_x"],["Y","Dejar compañero","hz_y"]])
		return
	for i in range(5):
		var r=Rect2(83+i*224,199,215,46)
		box(r,GOLD if game.category==i else PANEL,Color("#78917d"),8)
		centered(game.CAT_LABEL[i],r,19,Color("#162a22") if game.category==i else LIGHT)
		targets.append({"rect":r,"category":i})
	var first=int(game.shop_focus/9)*9
	for i in range(first,mini(first+9,items.size())):
		var item=items[i]
		var col=(i-first)%3
		var row=floori((i-first)/3.0)
		var r=Rect2(83+col*375,259+row*145,360,135)
		box(r,Color("#39584a") if game.shop_focus==i else PANEL,GOLD if game.shop_focus==i else Color("#5e7664"),12)
		image(game.content.shop_icon(item),Rect2(r.position+Vector2(8,8),Vector2(124,117)))
		paragraph(item.es,r.position+Vector2(142,16),202,20,LIGHT,2)
		var owned=st.owned.has(item.id)
		var label="Equipado" if item.id in [st.fit,st.hat,st.pet] else ("Nivel %d/%d"%[game.profile.level(item.id),item.level] if item.has("level") and owned else ("Comprado" if owned else "$%d"%item.price))
		txt(label,r.position+Vector2(142,89),20,GREEN if owned else GOLD)
		targets.append({"rect":r,"item":i})
	if items.size()>9:txt("Página %d / %d"%[1+floori(game.shop_focus/9.0),ceili(items.size()/9.0)],Vector2(960,691),16,GOLD)
	footer([["LT / RT","Categoría"],["D-pad","Mover / página"],["A","Abrir","hz_a"],["B","Salir","hz_b"]])

func combat():
	var b=game.combat
	if b.is_empty():return
	draw_rect(Rect2(0,0,1280,800),Color("#101b17d4"))
	var pic=scene_image("bg_spire")
	if pic!=null:
		draw_texture_rect(pic,Rect2(55,130,1170,460),false,Color(.75,.75,.75,1))
	box(Rect2(55,130,1170,460),Color("#11241c40"),Color("#9c8756"),15)
	image(game.content.character("hero",0,0,game.profile.d.fit),Rect2(130,260,264,298))
	var hit=float(b.get("impact",0))*80.0 if not game.profile.d.reduce_motion and b.last_action=="strike" else 0
	image(scene_image(b.art),Rect2(855+hit,229,292,330))
	txt("Tú",Vector2(100,150),24,LIGHT);meter(Rect2(100,189,300,21),b.hp,b.max_hp,GREEN)
	txt("%d / %d PV · Energía %d"%[b.hp,b.max_hp,b.energy],Vector2(100,215),20,LIGHT)
	paragraph(("Revancha R%d · "%b.trial_rank if b.get("trial",false) else "")+b.name,Vector2(877,145),300,21,GOLD,2);meter(Rect2(877,189,300,21),b.enemy,b.max_enemy,RED)
	txt("%d PV · Respeto %d / %d"%[b.enemy,b.respect,b.respect_goal],Vector2(877,215),19,LIGHT)
	box(Rect2(398,235,484,208),DARK,GOLD,14)
	var line=game.battle_line()
	centered("INTENCIÓN DEL GUARDIÁN",Rect2(408,247,464,32),17,GOLD)
	paragraph(line[0] if not b.finished else b.message,Vector2(427,288),427,31,LIGHT,3)
	if b.help and not b.finished:paragraph(mixed(line[1],b.get("full_help",false)),Vector2(427,373),427,19,MUTE,2)
	if not str(b.message).is_empty() and not b.finished:centered(b.message,Rect2(350,467,580,39),21,GOLD)
	if not b.finished and b.help:
		centered(game.combat_tip(b.intent),Rect2(276,552,728,39),20,LIGHT)
	if not b.finished and b.combo>1:centered("Racha ×%d · %s"%[b.combo,b.status],Rect2(400,520,480,30),19,GREEN)
	if not b.finished and b.turn==0:centered("RT   Duelo en tiempo real  /  Live fight",Rect2(350,518,580,39),21,GREEN)
	if b.finished:
		button(Rect2(390,625,500,70),"Intentar otra vez" if b.hp<=0 else "Continuar",true,-1,"hz_a")
		footer([["A","Continuar","hz_a"],["B","Volver","hz_b"]]);return
	var choices=[["A",ui_word("attack"),"hz_a"],["B",ui_word("dodge"),"hz_b"],["X",ui_word("focus"),"hz_x"],["Y",ui_word("parley"),"hz_y"]]
	for i in range(4):
		var r=Rect2(55+i*296,608,279,89)
		box(r,PANEL,GOLD if game.cooldown<=0 else Color("#506b59"),12)
		keycap(choices[i][0],choices[i][1],r.position+Vector2(19,29),choices[i][2])
	if b.get("paused",false):
		targets.clear()
		draw_rect(Rect2(0,0,1280,800),Color("#101813c8"))
		panel(Rect2(390,270,500,262),"En pausa","Salir no cuesta nada. Puedes volver a intentarlo.")
		for i in range(2):button(Rect2(420,365+i*72,440,60),["Seguir","Salir del desafío"][i],game.selected==i,i)
		footer([["↑↓","Elegir"],["A","Confirmar","hz_a"],["B","Seguir","hz_b"]]);return
	footer([["LT","Pista","hz_prev"],["LB","Escuchar","hz_lb"],["A/B/X/Y","Responder a la intención"],["≡",ui_word("pause"),"hz_menu"]])

func settings():
	draw_rect(Rect2(0,0,1280,800),Color("#0b1b14c9"))
	panel(Rect2(320,130,640,590),"Ajustes","Configuración y salida segura.")
	var p=game.profile.d
	var items=["Inglés: "+("Sí" if p.english else "No"),"Música: "+("Sí" if p.music else "No"),"Voz: "+("Sí" if p.voice else "No"),"Movimiento reducido: "+("Sí" if p.reduce_motion else "No"),"Vibración: "+("Sí" if p.settings.rumble else "No"),"Límite FPS: %d"%int(p.settings.fps),"Inmersión adaptativa: "+("Sí" if p.immersion else "No"),"Voz del sistema (opcional): "+("Sí" if p.settings.tts else "No"),"Empezar de nuevo","Guardar y salir"]
	for i in range(items.size()):button(Rect2(350,218+i*49,580,43),items[i],game.selected==i,i)
	footer([["↑↓","Seleccionar"],["A","Cambiar","hz_a"],["B","Volver","hz_b"]])

func care():
	var c=game.care
	if c.is_empty():return
	var item=game.content.items[game.profile.d.pet]
	panel(Rect2(70,370,1140,351),"Cuidado diario","Actividad %d de 3 · Vínculo %d/20"%[c.index+1,int(game.profile.d.pet_affinity.get(game.profile.d.pet,0))])
	image(game.content.shop_icon(item),Rect2(92,445,246,255))
	var y=paragraph(c.q[0],Vector2(370,402),800,25,LIGHT,2)
	if c.help:paragraph(mixed(c.q[1],c.get("full_help",false)),Vector2(370,402+y),800,18,MUTE,2)
	for i in range(3):button(Rect2(370,540+i*53,800,48),c.q[2+c.order[i]],game.selected==i,i)
	footer([["↑↓","Elegir"],["A","Confirmar","hz_a"],["Y","Pista","hz_y"],["B","Volver","hz_b"]])

func review():
	var v=game.review
	if v.is_empty() or not v.has("q"):return
	panel(Rect2(91,247,1098,475),"Español en contexto","%s · Frase %d de %d"%[v.q.topic,v.index+1,v.queue.size()])
	var text="Escucha. ¿Qué frase es?" if v.get("listen_only",false) else "¿Cómo se dice?  "+str(v.q.en)
	paragraph(text,Vector2(122,338),1035,29,LIGHT,3)
	if v.help:paragraph("Pista · "+v.q.hint+("  |  "+str(v.q.en) if v.get("listen_only",false) else ""),Vector2(122,431),1030,18,MUTE,2)
	for i in range(v.options.size()):
		var r=Rect2(122,485+i*73,1035,64)
		box(r,Color("#3a5948") if game.selected==i else Color("#1d352c"),GOLD if game.selected==i else Color("#597465"),10)
		paragraph(str(v.options[i]),r.position+Vector2(22,10),990,19,LIGHT,2)
		targets.append({"rect":r,"index":i})
	footer([["↑↓","Elegir"],["A","Confirmar","hz_a"],["Y","Pista","hz_y"],["LB","Escuchar","hz_lb"],["B","Volver","hz_b"]])

func caller(who: Dictionary,r: Rect2):
	# Family members without a portrait get a phone card with their initial.
	var ref=str(who.get("portrait",""))
	if not ref.is_empty():
		var bits=ref.split(":");image(game.content.sprite(bits[0],bits[1]),r);return
	var center=r.get_center();var radius=minf(r.size.x,r.size.y)*.36
	draw_circle(center,radius,Color(str(who.color)));draw_arc(center,radius,0,TAU,48,GOLD,3,true)
	var initial=str(who.name).split(" ")[-1].left(1);var size=int(radius*1.1)
	var w=head.get_string_size(initial,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x
	heading(initial,center-Vector2(w*.5,size*.5),size,LIGHT)

func family_screen():
	draw_rect(Rect2(0,0,1280,800),Color("#0b1b14dd"))
	panel(Rect2(75,116,1130,610),"La familia de Emily","Una llamada al día con cada persona.")
	var f=game.family
	for i in range(f.people.size()):
		var p=f.people[i];var r=Rect2(102,206+i*98,620,88)
		box(r,Color("#3a5948") if game.selected==i else PANEL,GOLD if game.selected==i else Color("#617d69"),12)
		txt(p.name,r.position+Vector2(24,14),25,LIGHT)
		var state=f.status(p.id)
		txt(p.note,r.position+Vector2(24,51),18,MUTE)
		txt(state,r.position+Vector2(600-font.get_string_size(state,HORIZONTAL_ALIGNMENT_LEFT,-1,18).x,51),18,GREEN if state=="Disponible" or p.id=="baye" and f.story_due() else MUTE)
		targets.append({"rect":r,"index":i})
	var who=f.people[game.selected];var t=f.next_talk(who.id)
	box(Rect2(748,206,430,480),PANEL,Color("#66816c"),12)
	caller(who,Rect2(790,222,346,300))
	var seen=0;var total=0
	for q in f.talks:
		if q.who==who.id:
			total+=1
			if game.profile.d.talks.has(q.id):seen+=1
	centered(str(t.title) if not t.is_empty() else "Todavía no",Rect2(758,540,410,40),25,GOLD)
	centered("Charlas %d / %d"%[seen,total],Rect2(758,588,410,30),19,LIGHT)
	var oral=not t.is_empty() and f.FOLLOW.has(t.id)
	var stage="Escucha y responde" if int(game.profile.d.talks.get(t.get("id",""),{}).get("clean",0))>0 else "Lee y responde"
	centered(stage if oral else "A · Llamar",Rect2(758,634,410,34),20,GREEN if not t.is_empty() else MUTE)
	footer([["↑↓","Elegir"],["A","Llamar","hz_a"],["X","Hablar","hz_x"],["RT","Rescate / Rescue","hz_next"],["B","Volver","hz_b"]])

func restart_screen():
	draw_rect(Rect2(0,0,1280,800),Color("#0b1b14e0"))
	panel(Rect2(330,250,620,300),"¿Empezar de nuevo?")
	paragraph("Tu historia, tus pesos y lo que has aprendido vuelven a cero. Queda una copia de la partida anterior.",Vector2(356,316),568,21,LIGHT,3)
	for i in range(2):button(Rect2(356,410+i*64,568,54),["Cancelar","Sí, empezar de nuevo"][i],game.selected==i,i)
	footer([["↑↓","Elegir"],["A","Confirmar","hz_a"],["B","Volver","hz_b"]])

func fish():
	panel(Rect2(275,427,730,292),"Pescar","Pulsa A cuando el indicador esté en la zona dorada.")
	var r=Rect2(321,558,638,38)
	box(r,DEEP,Color("#79907d"),9)
	box(Rect2(r.position.x+r.size.x*.45,r.position.y+4,r.size.x*.34,r.size.y-8),GOLD,Color.TRANSPARENT,5)
	var value=game.fish_progress();value=2-value if value>1 else value
	draw_rect(Rect2(r.position.x+r.size.x*value-4,r.position.y-9,8,r.size.y+18),LIGHT)
	button(Rect2(430,626,420,55),"¡Jalar!",true,-1,"hz_a")
	footer([["A","Jalar","hz_a"],["B","Volver","hz_b"]])

func click(p: Vector2):
	for i in range(targets.size()-1,-1,-1):
		var t=targets[i]
		if not t.rect.has_point(p):continue
		if t.has("category"):
			game.category=t.category;game.shop_focus=0;game.shop_detail=false
		elif t.has("item"):
			game.shop_focus=t.item;game.shop_detail=true
		elif int(t.get("index",-1))>=0:
			game.selected=t.index;game.handle("hz_a")
		elif not str(t.get("action","")).is_empty():
			game.handle(t.action)
		return

func title_screen():
	var t=scene_image("title")
	if t:draw_texture_rect(t,Rect2(0,0,1280,800),false)
	else:draw_rect(Rect2(0,0,1280,800),Color("#172d28"))
	for i in range(12):
		draw_rect(Rect2(i*48,0,48,800),Color(.03,.08,.07,.82-float(i)*.055))
	heading("HORIZONTE",Vector2(53,108),65,Color("#fff0c6"))
	heading("SPRINT",Vector2(53,180),86,GOLD)
	txt("HORIZONTE DORADO",Vector2(58,283),22,Color("#f6dfb8"))
	draw_line(Vector2(58,321),Vector2(470,321),GOLD,2)
	paragraph("X   Tres guardianes   /   Live combat",Vector2(58,343),438,25,LIGHT,2)
	txt("Y   Watch the finale   /   Dos luces",Vector2(58,394),22,GREEN)
	var labels=[ui_word("continue") if game.profile.d.chapter>0 else ui_word("start"),ui_word("settings"),ui_word("exit")]
	for i in range(3):button(Rect2(57,450+i*67,420,56),labels[i],game.selected==i,i)
	txt("Día %d  ·  %d EXP  ·  %d medallas"%[game.profile.d.day,game.profile.d.xp,game.profile.d.expedition_badges.size()],Vector2(60,697),17,Color("#e2d2be"))
	footer([["↑↓","Elegir"],["A","Confirmar","hz_a"],["X","Duelo","hz_x"]])

func weather_overlay():
	if game.room_id!="" or game.profile.d.reduce_motion or game.living.weather_now()!="Lluvia":return
	var t=Time.get_ticks_msec()/1000.0
	for i in range(72):
		var x=fposmod(i*197.31+t*90,1340)-30
		var y=fposmod(i*101.71+t*640,850)-25
		draw_line(Vector2(x,y),Vector2(x+7,y+25),Color(.68,.82,.91,.28),1.6,true)

func full_map():
	draw_rect(Rect2(0,0,1280,800),Color("#0b1b14e8"))
	panel(Rect2(37,111,1206,616),"Mapa del horizonte","Los distritos se abren al avanzar la historia.")
	var r=Rect2(63,212,1154,450)
	if map_image==null or map_gate!=game.profile.d.chapter:
		var im=Image.create(game.map[0].size(),game.map.size(),false,Image.FORMAT_RGB8)
		for y in range(game.map.size()):
			for x in range(game.map[y].size()):
				var col={"#":Color("#203a29"),"B":Color("#aa855d"),"D":Color("#e2bd7a"),"=":Color("#d4c39c"),"-":Color("#c09e7a"),",":Color("#58734a"),"~":Color("#356a80"),"s":Color("#c7ae79"),"W":Color("#356a80"),".":Color("#4e7958")}.get(game.map[y][x],Color("#6c8f6b"))
				if game.living.locked(Vector2i(x,y)):col=col.lerp(Color("#252d2b"),.68)
				im.set_pixel(x,y,col)
		im.resize(im.get_width()*5,im.get_height()*5,Image.INTERPOLATE_NEAREST)
		map_image=ImageTexture.create_from_image(im);map_gate=game.profile.d.chapter
	box(r.grow(3),DEEP,GOLD,4)
	draw_texture_rect(map_image,r,false)
	var scale=r.size/Vector2(game.map[0].size(),game.map.size())
	for reg in game.living.data.regions:
		var x=r.position.x+float(reg.x)*scale.x+7
		txt(reg.name+(" • CERRADO" if game.profile.d.chapter<reg.gate else ""),Vector2(x,187),16,GOLD if game.profile.d.chapter>=reg.gate else MUTE)
	for point in game.plaza.points():
		var mark=r.position+(point.p+Vector2(.5,.5))*scale
		draw_arc(mark,8,0,TAU,24,GREEN if point.kind=="roof" else GOLD,3,true)
	for site in game.living.data.sites:
		if game.profile.d.chapter>=site.gate:
			var p=r.position+Vector2(site.x+.5,site.y+.5)*scale
			draw_circle(p,5,Color("#f4ce88") if game.profile.d.discovered.has(site.id) else Color("#9bb5c2"))
	for e in game.living.data.encounters:
		if game.profile.d.chapter>=e.gate:
			var p=r.position+Vector2(e.x+.5,e.y+.5)*scale
			draw_circle(p,6,GREEN if game.profile.d.bosses.has(e.id) else RED)
	var here=game.pos if game.room_id.is_empty() else game.return_pos
	var pp=r.position+(here+Vector2(.5,.5))*scale
	draw_circle(pp,9,Color("#15221c"));draw_circle(pp,6,Color("#fff1af"))
	var dest=game.target_location()
	if dest.x!=-999:
		var dp=r.position+(dest+Vector2(.5,.5))*scale
		draw_arc(dp,12,0,TAU,30,GOLD,3,true)
	txt("● Tú     • Descubrimientos      • Desafíos",Vector2(77,675),18,LIGHT)
	footer([["A","Marcar ruta","hz_a"],["LT / B","Cerrar","hz_b"]])

func contracts():
	draw_rect(Rect2(0,0,1280,800),Color("#0b1b14dd"))
	panel(Rect2(75,116,1130,610),"Encargos y recuerdos","Completa encargos para conocer el barrio.")
	var q=game.living.active_quest()
	box(Rect2(102,204,660,489),PANEL,Color("#66816c"),12)
	if q.is_empty():
		heading("Sin encargo activo",Vector2(126,232),33)
		paragraph("Busca los vecinos con el símbolo !. Habla con ellos para recibir una pista. Puedes explorar libremente.",Vector2(126,286),608,25,LIGHT,4)
	else:
		heading(q.title,Vector2(126,231),32)
		paragraph(q.line,Vector2(126,284),608,24,LIGHT,4)
		if game.profile.d.contract.get("hint",false) or game.profile.d.english:paragraph(mixed(q.en,game.profile.d.english),Vector2(126,423),608,19,MUTE,4)
		txt("Recompensa · $%d  ·  %d EXP"%[q.cash,q.xp],Vector2(126,557),22,GOLD)
		txt("Objeto encontrado. Regresa." if game.profile.d.contract.get("found",false) else "En busca de: "+q.item,Vector2(126,604),21,GREEN)
	heading("Tu viaje",Vector2(791,221),29)
	txt("Encargos %d / %d"%[game.profile.d.completed.size(),game.living.data.quests.size()],Vector2(791,269),23,LIGHT)
	txt("Lugares %d / %d"%[game.profile.d.discovered.size(),game.living.data.sites.size()],Vector2(791,306),21,MUTE)
	txt("Desafíos %d / %d"%[game.profile.d.bosses.size(),game.living.data.encounters.size()],Vector2(791,339),21,MUTE)
	var labels=["Buscar ruta / pista","Abrir mapa","Abandonar encargo"]
	for i in range(3):button(Rect2(787,397+i*71,388,62),labels[i],game.selected==i,i)
	var recent=game.profile.d.memories
	if not recent.is_empty():paragraph("Último recuerdo: "+str(recent[-1]),Vector2(790,630),380,18,GOLD,2)
	footer([["↑↓","Elegir"],["A","Confirmar","hz_a"],["B","Volver","hz_b"]])

func skills():
	draw_rect(Rect2(0,0,1280,800),Color("#0b1b14dd"))
	panel(Rect2(107,130,1066,588),"Habilidades","Gana experiencia explorando, ayudando y superando desafíos.")
	txt("Puntos disponibles: %d"%game.living.skills_points(),Vector2(146,222),26,GOLD)
	var keys=["explorer","speaker","guardian"]
	for i in range(3):
		var rr=Rect2(144,278+i*132,992,117)
		box(rr,Color("#385547") if i==game.selected else PANEL,GOLD if i==game.selected else Color("#617d69"),12)
		var sk=game.living.SKILLS[i];var lv=int(game.profile.d.skills.get(keys[i],0))
		heading(sk.name,rr.position+Vector2(21,12),28)
		paragraph(sk.desc,rr.position+Vector2(21,53),680,20,LIGHT,2)
		for j in range(4):
			draw_circle(rr.position+Vector2(762+j*46,47),14,GOLD if j<lv else Color("#6b8073"))
		txt("Nivel %d / 4"%lv,rr.position+Vector2(760,78),18,MUTE)
		targets.append({"rect":rr,"index":i})
	footer([["↑↓","Elegir"],["A","Aprender · 1 punto","hz_a"],["B","Volver","hz_b"]])

func farm():
	panel(Rect2(187,288,906,431),"El huerto","Parcela %d de 4"%[int(game.living.menu.idx)+1])
	var plot=game.profile.d.plots[int(game.living.menu.idx)]
	if plot.is_empty():txt("Escoge qué sembrar.",Vector2(220,385),25,LIGHT)
	else:txt("%s · %d/2 riegos"%[game.living.CROPS[int(plot.crop)].capitalize(),plot.water],Vector2(220,385),26,GREEN)
	var labels=game.living.menu.labels
	if labels.is_empty():paragraph("Ya regaste esta parcela. Regresa mañana para continuar.",Vector2(220,454),830,24,MUTE,3)
	for i in range(labels.size()):button(Rect2(220,442+i*77,840,66),labels[i],i==game.selected,i)
	footer([["↑↓","Elegir"],["A","Confirmar","hz_a"],["B","Volver","hz_b"]])

func expedition_screen():
	var atlas=scene_image("expedition_atlas")
	if atlas==null:atlas=scene_image("title")
	if atlas:draw_texture_rect(atlas,Rect2(0,0,1280,800),false,Color(.63,.68,.62,1))
	draw_rect(Rect2(0,0,1280,800),Color("#101f17be"))
	panel(Rect2(44,112,1192,611),"Expediciones","Descubre los cuatro caminos del horizonte.")
	var r=game.journey.active()
	if r.is_empty():
		var p=game.profile.d
		for i in range(game.journey.routes.size()):
			var route=game.journey.routes[i]
			var rect=Rect2(72,209+i*119,710,105)
			var unlocked=p.chapter>=int(route.gate)
			box(rect,Color("#405746") if game.selected==i else Color("#203a30"),GOLD if game.selected==i else Color("#728977"),12)
			draw_circle(rect.position+Vector2(37,52),19,Color("#1c3029"));centered(str(i+1),Rect2(rect.position+Vector2(12,27),Vector2(50,50)),22,GOLD)
			paragraph(route.name,rect.position+Vector2(72,14),540,26,LIGHT if unlocked else MUTE,1)
			var status="Capítulo %d requerido"%route.gate if not unlocked else ("Completado hoy" if int(p.expedition_days.get(route.id,0))==p.day else ("Medalla conseguida · Repetible" if route.id in p.expedition_badges else "3 pistas · 3 hallazgos"))
			txt(status,rect.position+Vector2(72,54),18,GREEN if route.id in p.expedition_badges else MUTE)
			if unlocked:txt("$%d"%route.cash,rect.position+Vector2(603,65),20,GOLD)
			targets.append({"rect":rect,"index":i})
		box(Rect2(807,209,404,462),Color("#182f26ef"),Color("#9aab91"),12)
		heading("Tu pasaporte",Vector2(832,234),31)
		txt("%d / 4 medallas"%p.expedition_badges.size(),Vector2(832,286),25,LIGHT)
		for i in range(game.journey.routes.size()):
			var route=game.journey.routes[i];var done=route.id in p.expedition_badges
			draw_circle(Vector2(846,346+i*66),14,GOLD if done else Color("#59665d"))
			txt(route.badge,Vector2(873,320+i*66),20,LIGHT if done else MUTE)
			txt(["Brisa · esquiva más rápida","Vida · cura al contraatacar","Eco · tercer golpe más fuerte","Fuego · mejor contraataque"][i],Vector2(873,347+i*66),16,GREEN if done else MUTE)
		paragraph("Pulsa A en un círculo para buscar. Cada medalla mejora tus duelos en la historia.",Vector2(832,594),351,16,MUTE,3)
	else:
		var a=game.profile.d.expedition;var st=game.journey.clue()
		box(Rect2(72,209,744,460),Color("#1b3429f4"),Color("#90ac92"),12)
		heading(r.name,Vector2(97,230),32)
		txt("PISTA %d DE %d"%[int(a.step)+1,r.steps.size()],Vector2(99,277),17,GOLD)
		for i in range(r.steps.size()):
			box(Rect2(100+i*218,308,208,12),GOLD if i<=int(a.step) else Color("#486255"),Color.TRANSPARENT,6)
		paragraph(st.line,Vector2(99,346),690,29,LIGHT,4)
		if a.hint or game.profile.d.english:paragraph(st.en,Vector2(99,495),690,23,MUTE,3)
		else:paragraph("Pisa el círculo y pulsa A." if game.journey.searching() else "LT abre el mapa. El norte está arriba en el mapa. Pulsa A al llegar.",Vector2(99,510),690,20,MUTE,2)
		txt("Recompensa base · $%d · %d EXP"%[r.cash,r.xp],Vector2(99,615),21,GOLD)
		var options=["Continuar explorando","Pista en inglés + ruta","Abandonar expedición"]
		for i in range(3):button(Rect2(838,250+i*93,371,73),options[i],game.selected==i,i)
	footer([["D-pad","Elegir"],["A","Confirmar","hz_a"],["B / RT","Volver","hz_b"]])

func construct_screen():
	var p=game.journey.puzzle
	if p.is_empty():return
	draw_rect(Rect2(0,0,1280,800),Color("#101e18df"))
	panel(Rect2(52,112,1176,611),"Construye la frase","Ordena todas las fichas. X confirma. B retira la última ficha.")
	var q=p.q.construct
	box(Rect2(80,204,1120,110),PANEL,Color("#80937f"),12)
	paragraph(q.en,Vector2(101,222),1080,26,LIGHT,2)
	if p.help:paragraph(q.sentence,Vector2(103,280),1070,18,GOLD,1)
	else:txt("Significado · "+game.profile.memory.label(p.q.concept)+" / "+game.profile.memory.meaning(p.q.concept) if game.profile.d.english else "Forma la frase en español.",Vector2(103,279),17,MUTE)
	box(Rect2(80,331,1120,113),DEEP,GOLD,12)
	var formed=" ".join(p.used.map(func(i):return p.tiles[i]))
	if formed.is_empty():txt("Tu frase aparecerá aquí",Vector2(105,364),23,MUTE)
	else:paragraph(formed,Vector2(105,350),1063,27,LIGHT,3)
	for i in range(p.tiles.size()):
		var rr=Rect2(80+(i%2)*566,464+floori(i/2.0)*66,554,58)
		if i in p.used:
			box(rr,Color("#16261e"),Color("#486252"),9)
			paragraph(p.tiles[i]+"  ✓",rr.position+Vector2(22,18),510,21,MUTE,1)
		else:button(rr,p.tiles[i],game.selected==i,i)
	var filled=p.used.size()==p.tiles.size()
	var br=Rect2(834,666,366,40)
	box(br,GOLD if filled else Color("#475e50"),Color.TRANSPARENT,8)
	centered("X · Confirmar" if filled else "%d / %d fichas"%[p.used.size(),p.tiles.size()],br,20,Color("#10251a") if filled else MUTE)
	footer([["D-pad","Mover"],["A","Añadir","hz_a"],["B","Quitar / salir","hz_b"],["X","Confirmar","hz_x"],["Y","Pista","hz_y"]])
