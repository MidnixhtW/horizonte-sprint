extends Control
const Guides=preload("res://src/local_guides.gd")
var game
var font: Font=ThemeDB.fallback_font
var head: Font=ThemeDB.fallback_font
var targets: Array=[]
var cached: Dictionary={}
var map_image: Texture2D
var map_gate=-1
const Ladder=preload("res://src/escalera.gd")
const Pick=preload("res://src/pick.gd")
const Badges=preload("res://src/badges.gd")
const ChestArt=preload("res://src/chest_art.gd")
const DEEP=Color("#101f29f5")
const DARK=Color("#152932f8")
const PANEL=Color("#203640f2")
const PANEL_HI=Color("#304b54")
const LIGHT=Color("#f4f1ea")
const GOLD=Color("#f2cf87")
const MUTE=Color("#b7c8be")
const GREEN=Color("#98d4a8")
const RED=Color("#fb7185")
const RIM=Color("#d4af37")
const RIM_LT=Color("#fce09b")
var gold_edge=Color("#b79455")

func _ready():
	mouse_filter=Control.MOUSE_FILTER_IGNORE
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var f=FontFile.new()
	if f.load_dynamic_font("res://assets/fonts/ui.ttf")==OK:font=f
	var h=FontFile.new()
	if h.load_dynamic_font("res://assets/fonts/display.ttf")==OK:head=h

# Cut corners echo the stonework and brass lantern frames of the barrio.
func frame_points(r:Rect2,cut:float)->PackedVector2Array:
	var c=minf(cut,minf(r.size.x,r.size.y)*0.28)
	var a=r.position
	var z=r.end
	return PackedVector2Array([a+Vector2(c,0),Vector2(z.x-c,a.y),Vector2(z.x,a.y+c),Vector2(z.x,z.y-c),z-Vector2(c,0),Vector2(a.x+c,z.y),Vector2(a.x,z.y-c),Vector2(a.x,a.y+c)])

func box(rect: Rect2,color: Color,border: Color=Color.TRANSPARENT,radius=14):
	if rect.size.x<=0 or rect.size.y<=0:return
	var cut=minf(float(radius),12.0)
	var pts=frame_points(rect,cut)
	if rect.size.x>=180 and rect.size.y>=42:
		draw_colored_polygon(frame_points(Rect2(rect.position+Vector2(0,4),rect.size),cut),Color(0.018,0.038,0.032,0.48))
	# A gentle vertical light falloff gives the shared surfaces depth.
	var shades=PackedColorArray()
	for point in pts:
		var f=clampf((point.y-rect.position.y)/rect.size.y,0,1)
		shades.append(color.lightened(.045).lerp(color.darkened(.10),f))
	draw_polygon(pts,shades)
	if border.a>0:
		var edge=pts.duplicate()
		edge.append(pts[0])
		draw_polyline(edge,border,1.0,true)
		if rect.size.x>=180 and rect.size.y>=42:
			draw_line(pts[0],pts[1],Color(border,.48),2.0,true)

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
	box(Rect2(p,Vector2(width,30)),PANEL_HI,Color("#647e70"),6)
	centered(key,Rect2(p,Vector2(width,30)),16,GOLD)
	txt(label,p+Vector2(width+7,4),label_size,LIGHT)
	var whole=width+12+font.get_string_size(label,HORIZONTAL_ALIGNMENT_LEFT,-1,label_size).x
	if not action.is_empty():targets.append({"rect":Rect2(p,Vector2(whole,32)),"action":action})
	return whole+gap

func ui_word(key:String)->String:
	return game.profile.memory.ui(game.profile.d,key)

func mixed(message:String,full:bool=false)->String:
	return game.profile.memory.blend(game.profile.d,message,full)

# One language rule for every footer (barrio, fight, board, Clínica, La Sombra, El Director,
# the ending): the Spanish label first, the English word small after it, «Escuchar · Listen».
# It never flips with progress or settings. A caller may pass either language; both map here.
const FOOTER_EN={
	"Interactuar":"Interact","Ruta":"Route","Marcar ruta":"Mark route","Bitácora":"Journal","Mapa":"Map","Encargos":"Errands",
	"Correr":"Run","Ajustes":"Settings","Volver":"Back","Cerrar":"Close","Confirmar":"Confirm","Elegir":"Choose","Elige":"Choose",
	"Seleccionar":"Choose","Abrir":"Open","Escuchar":"Listen","Oír respuesta":"Hear reply","Escucha":"Listen","Escuchar otra vez":"Listen again","Escuchar y ver":"Listen and view","Repetir":"Repeat",
	"Repite":"Repeat","Pista":"Hint","Pista en inglés":"English hint","Inglés":"English","Ayuda":"Help","Significado":"Meaning",
	"Muéstrame":"Show me","Recoger / servir":"Collect / serve","Servir / recoger":"Serve / collect","Quitar / salir":"Undo / exit",
	"Salir":"Exit","Continuar":"Continue","Seguir":"Continue","Siguiente":"Next","Atrás":"Back","Saltar":"Skip","Omitir":"Skip",
	"Pausa":"Pause","Responder":"Answer","Contesta":"Answer","Contestar":"Answer","Responder a la intención":"Answer the intent",
	"Impulso":"Dash","Esquivar":"Dodge","Desviar":"Parry","Golpe":"Strike","¡Golpe!":"Strike!","Fuerte":"Heavy","Hablar":"Talk",
	"Refugiarse":"Take shelter","Origen":"Origin","Duelo":"Duel","Marea alta":"High tide","Ejemplo":"Example","Explorar":"Explore",
	"Moverte":"Move","Mover":"Move","Atrapar":"Catch","Atrapa":"Catch","Columpiarte":"Swing","Contraatacar":"Counter","Lanzar":"Throw",
	"Elige carril":"Pick a lane","¡Ya!":"Now!","¡A correr!":"Run!","Otra persecución":"Next chase","La misma otra vez":"Same one again",
	"Otra vez":"Again","Revancha":"Rematch","Revancha otra vez":"Rematch again","Cómo funciona":"How it works","Radio Bahía":"Bay radio",
	"La Torre":"The Tower","Órdenes":"Orders","Órdenes de hoy":"Today's orders","Esta noche":"Tonight","Todas":"All chases",
	"Póntela":"Put it on","Subir":"Climb","Llévatela":"Take it","Termina la subida":"End the climb","Sube otra vez":"Climb again",
	"Volver a La Torre":"Back to the Tower","Escoge reliquia":"Pick a relic","Ir":"Go","Cobrar":"Collect","Clínica":"Clinic",
	"La Sombra":"La Sombra","Saltar tarea":"Skip task","Tratar":"Treat","Cuaderno":"Notebook","Gracias":"Thanks",
	"A ver si te sale":"Try it","Ver la frase":"See the line","A pelear":"Fight","Saltar a la pelea":"Skip to the fight",
	"Curarme gratis":"Heal for free","Pelear así":"Fight as I am","Volver al barrio":"Back to the barrio",
	"Volver a la Bitácora":"Back to the Journal","La última luz":"The last light","Final":"Ending","Fiesta":"Festival",
	"Carrera del farol":"Lantern run","Mejorar":"Upgrade","Dejar compañero":"Leave companion","Categoría":"Category",
	"Mover / página":"Move / page","Cambiar":"Switch","Doble":"Double","Doble +$8":"Double +$8","Leer":"Read","Jalar":"Pull",
	"Aprender · 1 punto":"Learn · 1 point","Ver respuestas":"See replies","Colgar":"Hang up","Sigue":"Continue","Guía":"Guide",
	"Solo":"Solo","Sintoniza":"Tune","Salta cinco":"Skip five","Dilo":"Say it","Otra llamada":"Another call","Modelo":"Model",
	"Barrio":"Barrio","Aguacero":"Downpour","Espera":"Wait","Salta":"Jump","Montar":"Ride","Caminar":"Walk","Rastro":"Trail",
	"Oír a Emily":"Hear Emily","Otro mapa":"Another map","Comenzar aventura":"Begin adventure","Expediciones":"Expeditions",
	"Llamar":"Call","Buscar":"Search","Texto":"Text","Ocultar":"Hide","Otra pista":"Another hint","Ver mapa":"See map",
	"Salir del desafío":"Leave the challenge","Sí, empezar de nuevo":"Yes, start over","Atacar":"Attack","Concentrarse":"Focus",
	"Dialogar":"Talk","Recoger":"Collect","Sí":"Yes","No":"No","Vuelve al ejemplo":"Back to the example","Dos personas":"Two people"}
const FOOTER_ES={
	"Interact":"Interactuar","Route":"Ruta","Journal":"Bitácora","Map":"Mapa","Errands":"Encargos","Run":"Correr","Settings":"Ajustes",
	"Back":"Volver","Confirm":"Confirmar","Choose":"Elegir","Listen":"Escuchar","English hint":"Pista en inglés","Hint":"Pista",
	"Continue":"Continuar","Exit":"Salir","Pause":"Pausa","Ride":"Montar","Repeat":"Repetir","Meaning":"Significado","Walk":"Caminar",
	"Trail":"Rastro","Go":"Ir","Hear Emily":"Oír a Emily","English":"Inglés","Help":"Ayuda","Translate":"Traducir","Dash":"Impulso",
	"Lantern run":"Carrera del farol","Expeditions":"Expediciones","Collect / serve":"Recoger / servir","Undo / exit":"Quitar / salir",
	"Attack":"Atacar","Dodge":"Esquivar","Focus":"Concentrarse","Talk":"Dialogar","Begin adventure":"Comenzar aventura"}

# [Spanish label, English word] for one footer label. Unknown labels stay as given with no gloss.
func footer_pair(label:String)->Array:
	var s=label.strip_edges()
	if s.begins_with("Shelter "):return ["Refugio "+s.substr(8),"Shelter "+s.substr(8)]
	if FOOTER_ES.has(s):s=FOOTER_ES[s]
	if s=="Traducir":return [s,"Translate"]
	var en=str(FOOTER_EN.get(s,""))
	return [s,"" if en==s else en]

func footer(items: Array):
	box(Rect2(30,743,1220,43),DEEP,Color("#526b60"),10)
	var rows=[]
	for i in items:
		var pair=footer_pair(str(i[1]))
		rows.append([str(i[0]),pair[0],pair[1],i[2] if i.size()>2 else ""])
	var layout=footer_layout(rows)
	var label_size=int(layout.size);var spacing=float(layout.spacing);var stacked=bool(layout.stacked)
	var small_size=14 if stacked else maxi(14,label_size-3)
	var x=48.0
	for r in rows:
		var cap=maxf(31,font.get_string_size(r[0],HORIZONTAL_ALIGNMENT_LEFT,-1,16).x+15)
		box(Rect2(Vector2(x,750),Vector2(cap,30)),PANEL_HI,Color("#647e70"),6)
		centered(r[0],Rect2(Vector2(x,750),Vector2(cap,30)),16,GOLD)
		var lw=font.get_string_size(r[1],HORIZONTAL_ALIGNMENT_LEFT,-1,label_size).x
		var gw=0.0
		var lx=x+cap+7
		if stacked:
			# Crowded footers stack the English word under the Spanish one, same rule, same sizes floor.
			txt(r[1],Vector2(lx,745),label_size,LIGHT)
			if not r[2].is_empty():
				txt(r[2],Vector2(lx,746+label_size),small_size,MUTE)
				gw=maxf(0,font.get_string_size(r[2],HORIZONTAL_ALIGNMENT_LEFT,-1,small_size).x-lw)
		else:
			txt(r[1],Vector2(lx,754),label_size,LIGHT)
			if not r[2].is_empty():
				var g_text=" · "+r[2]
				txt(g_text,Vector2(lx+lw,754+(label_size-small_size)*.83),small_size,MUTE)
				gw=font.get_string_size(g_text,HORIZONTAL_ALIGNMENT_LEFT,-1,small_size).x
		var whole=cap+12+lw+gw
		if not r[3].is_empty():targets.append({"rect":Rect2(Vector2(x,750),Vector2(whole,32)),"action":r[3]})
		x+=whole+spacing

# Inline «Escuchar · Listen» when it fits (gaps shrink first, then the type down to 15/14 px);
# a crowded footer stacks the English word under the Spanish one instead of dropping it.
func footer_layout(rows:Array)->Dictionary:
	for stacked in [false,true]:
		var label_size=18 if not stacked else 16;var spacing=24
		while true:
			var small=14 if stacked else maxi(14,label_size-3)
			var total=0.0
			for r in rows:
				var lw=font.get_string_size(r[1],HORIZONTAL_ALIGNMENT_LEFT,-1,label_size).x
				var gw=0.0
				if not r[2].is_empty():
					if stacked:gw=maxf(0,font.get_string_size(r[2],HORIZONTAL_ALIGNMENT_LEFT,-1,small).x-lw)
					else:gw=font.get_string_size(" · "+r[2],HORIZONTAL_ALIGNMENT_LEFT,-1,small).x
				total+=maxf(31,font.get_string_size(r[0],HORIZONTAL_ALIGNMENT_LEFT,-1,16).x+15)+12+lw+gw+spacing
			if total<=1185:return {"size":label_size,"spacing":spacing,"stacked":stacked}
			if spacing>8:spacing-=4
			elif label_size>15:label_size-=1
			else:break
	return {"size":15,"spacing":8,"stacked":true}

func button(rect: Rect2,label: String,active: bool,index: int=-1,action: String=""):
	box(rect,Color("#20574c") if active else Color("#17332ff5"),Badges.TIDE if active else Color("#52756a"),8)
	var cy=rect.get_center().y
	if active:
		draw_colored_polygon(PackedVector2Array([Vector2(rect.position.x+10,cy-7),Vector2(rect.position.x+17,cy),Vector2(rect.position.x+10,cy+7)]),Badges.TIDE)
	var inset=29 if active else 20
	if font.get_string_size(label,HORIZONTAL_ALIGNMENT_LEFT,-1,21).x>rect.size.x-inset-12 and rect.size.y>=44:
		paragraph(label,rect.position+Vector2(inset,4),rect.size.x-inset-12,18,LIGHT,2)
	else:
		paragraph(label,rect.position+Vector2(inset,(rect.size.y-23)*.5),rect.size.x-inset-12,21,LIGHT,1)
	if index>=0 or not action.is_empty():targets.append({"rect":rect,"index":index,"action":action})

func panel(rect: Rect2,title: String,subtitle: String=""):
	box(rect,DARK,Color("#506773"),18)
	draw_line(rect.position+Vector2(24,10),rect.position+Vector2(67,10),Badges.TIDE,3,true)
	draw_line(rect.position+Vector2(72,10),rect.position+Vector2(92,10),Badges.CORAL,3,true)
	heading(title,rect.position+Vector2(24,17),33,Badges.SUN)
	if not subtitle.is_empty():txt(subtitle,rect.position+Vector2(24,57),17,MUTE)
	var end=Vector2(rect.end.x-24,rect.position.y+26)
	for i in range(3):
		var p=end-Vector2(i*13,0)
		draw_line(p-Vector2(5,4),p,Color(.45,.66,.65,.5),1.5,true)
		draw_line(p,p-Vector2(5,-4),Color(.45,.66,.65,.5),1.5,true)

func meter(r: Rect2,val: float,maxval: float,c: Color):
	box(r,Color("#0b1220"),Color("#3a4558"),8)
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
	if game.mode=="ending" and not game.focus_paused:
		game.ending.draw(self);return
	if game.mode=="plaza" and not game.focus_paused:
		game.plaza.draw(self);return
	if game.mode=="roof" and not game.focus_paused:return
	if game.mode=="duel" and not game.focus_paused:
		game.duel.draw(self);return
	if game.mode=="training" and not game.focus_paused and game.training!=null:
		game.training.draw(self);return
	if game.mode=="orders" and not game.focus_paused and game.orders!=null:
		game.orders.draw(self);return
	if game.mode=="director" and not game.focus_paused and game.director!=null:
		game.director.draw(self);return
	if game.mode=="world":weather_overlay()
	hud()
	match game.mode:
		"world": world_hud()
		"dialog": dialogue()
		"journal": journal()
		"guides": guides_screen()
		"shop": shop()
		"chest": chest_screen()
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
		"chapter": chapter_card()
	if game.toast_timer>0 and not game.toast_text.is_empty() and (game.mode==game.toast_mode or game.mode=="world"):
		# Menus dim the HUD, so the toast sits over it there and never covers a panel.
		var r=Rect2(365,610 if game.mode=="world" and game.context.is_empty() else 111 if game.mode in ["world","dialog"] else 32,550,54)
		box(r,Color("#182f24f9"),GOLD,12)
		centered(game.toast_text,r,18,LIGHT)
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
	# Keep the street visible with a compact objective and status bar.
	var left=Rect2(24,16,510,76)
	box(left,Color("#142833f2"),Color("#45636a"),8)
	draw_rect(Rect2(24,28,3,48),GOLD)
	var place=game.living.hud_place().to_upper()
	var place_size=15
	while place_size>12 and font.get_string_size(place,HORIZONTAL_ALIGNMENT_LEFT,-1,place_size).x>470:place_size-=1
	txt(place,Vector2(43,23),place_size,GOLD)
	var goal=game.objective()
	var gs=23
	while gs>16 and font.get_string_size(goal,HORIZONTAL_ALIGNMENT_LEFT,-1,gs).x>470:gs-=1
	paragraph(goal,Vector2(43,43),470,gs,LIGHT,1)
	if p.english or p.immersion:paragraph(mixed(game.objective_en(),p.english),Vector2(43,70),470,14,MUTE,1)
	box(Rect2(914,16,342,76),Color("#142833f2"),Color("#45636a"),8)
	draw_line(Vector2(1090,27),Vector2(1090,81),Color("#45636a"),1)
	txt("DÍA %d"%p.day,Vector2(930,24),16,GOLD)
	txt("%s · %s"%[game.living.time_label(),game.living.weather_now()],Vector2(930,52),15,LIGHT)
	txt("$ %d"%p.cash,Vector2(1104,23),22,LIGHT)
	txt("Nv. %d · %d XP"%[Ladder.nivel(p),p.xp],Vector2(1104,57),14,MUTE)

func world_hud():
	if game.room_id.is_empty():
		var r=Rect2(548,16,240,60)
		box(r,Color("#14343df2"),Badges.TIDE if game.burst_wait<=0 else Color("#52756a"),8)
		Badges.draw_badge(self,Vector2(573,46),17,"dash")
		var ready=game.burst_wait<=0
		txt("FLUJO" if game.flow_flash>0 else "IMPULSO",Vector2(597,23),15,Badges.SUN if game.flow_flash>0 else Badges.TIDE)
		var hint="RB · Sigue la ruta" if ready and game.route_on and not game.route.is_empty() else ("RB · Listo" if ready else "Recargando")
		if game.flow_flash>0:hint="Alcance extra"
		txt(hint,Vector2(597,44),16,LIGHT if ready else MUTE)
		if not game.profile.d.reduce_motion and not ready:
			var progress=1.0-clampf(game.burst_wait/(.50 if game.echoes.cleared(3) else .76),0,1)
			draw_rect(Rect2(597,69,172*progress,3),Badges.TIDE)
		if game.profile.d.air.boost:txt("+1",Vector2(759,23),14,Badges.SUN)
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
			# No storm-trail tip box: the objective line above is the board's «Sigue» move.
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
		hub_chips()
		var controls=[["A","Interactuar","hz_a"],["X","Ruta","hz_x"],["Y","Bitácora","hz_y"],["LT","Mapa","hz_prev"],["RB","Impulso",""],["≡","Ajustes","hz_menu"]]
		if game.storm.on_trail() and game.storm.at(4):controls.insert(3,["RT","Pista","hz_next"])
		elif not game.profile.d.expedition.is_empty():controls.insert(3,["RT","Pista","hz_next"])
		else:controls.insert(3,["RT","Encargos","hz_next"])
		footer(controls)
	if game.room_id.is_empty():
		var target=game.target_location()
		if target.x!=-999:
			var relative=game.view.foot(target)-game.view.world_cam.position
			var screen=Vector2(640,400)+relative
			if not Rect2(24,112,1232,542).has_point(screen):
				var dx=relative.normalized()
				var tx=600.0/absf(dx.x) if absf(dx.x)>.001 else 100000.0
				var ty=(232.0 if dx.y<0 else 224.0)/absf(dx.y) if absf(dx.y)>.001 else 100000.0
				var p=Vector2(640,400)+dx*minf(tx,ty)
				box(Rect2(p-Vector2(26,26),Vector2(52,52)),DEEP,GOLD,12)
				draw_set_transform(p,dx.angle())
				draw_colored_polygon(PackedVector2Array([Vector2(13,0),Vector2(-8,-9),Vector2(-8,9)]),GOLD)
				draw_set_transform(Vector2.ZERO)
				txt("%d m"%int(game.pos.distance_to(target)*3),p+Vector2(-22,31),16,LIGHT)

	game.hunt.draw(self)

# Two small chips under the clock: today's orders (O, or click) and an incoming family call.
var hub_pct:=-1
var hub_at:=-100000
func hub_chips():
	if game.orders==null:return
	var t=Time.get_ticks_msec()
	if hub_pct==-1 or t-hub_at>5000:
		hub_at=t
		var info=game.orders.readiness()
		hub_pct=int(info.get("pct",0)) if float(info.get("coverage",0))>0 else -2
	if hub_pct>=90:
		var r=Rect2(930,112,326,36)
		box(r,DEEP,Badges.SUN,8)
		Badges.draw_badge(self,r.position+Vector2(20,18),12,"orders")
		txt("Órdenes listas · %d%%"%hub_pct,r.position+Vector2(41,9),16,Badges.SUN)
		targets.append({"rect":r,"action":"hz_orders"})
	var call=game.incoming_call()
	if call.is_empty():return
	var c=Rect2(930,154 if hub_pct>=90 else 112,326,36)
	box(c,Color("#243d31"),GREEN,10)
	Badges.draw_badge(self,c.position+Vector2(20,18),12,"talk")
	var line="Llamada de %s · Y › Familia"%str(call.get("name",""))
	var size=16
	while size>12 and font.get_string_size(line,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x>c.size.x-28:size-=1
	txt(line,c.position+Vector2(39,(c.size.y-size)*.5-1),size,GREEN)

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
	box(r,Color("#162a35fa"),Color("#526c78"),10)
	box(Rect2(66,350,215,345),Color("#203843"),Color("#49636d"),8)
	draw_line(Vector2(290,382),Vector2(290,688),Color("#49636d"),1)
	draw_line(Vector2(298,378),Vector2(1202,378),Color("#49636d"),1)
	var who=str(d.get("name",d.who))
	if d.has("name"):caller(d,Rect2(67,351,223,343))
	else:
		image(game.content.portrait(d.who),Rect2(67,351,223,343))
		for n in game.npcs:
			if n.id==d.who:who=n.n;break
	var name_width=minf(390,font.get_string_size(who,HORIZONTAL_ALIGNMENT_LEFT,-1,22).x+30)
	box(Rect2(288,342,name_width,34),Color("#60392f"),Badges.CORAL,8)
	txt(who,Vector2(302,348),22,Color("#ffe5c9"))
	if d.get("key","")=="invite":
		image(game.content.sprite("shopGear","lantern"),Rect2(112,195,95,126))
		txt("El viento se llevó el farol."+("   ·   The wind took our lantern!" if d.help else ""),Vector2(298,384),22,LIGHT)
		txt(d.line+" ¿Y tú?",Vector2(298,426),31,GREEN)
		if d.help:
			txt("I’m going to look for the lantern.    ¿Y tú? = And you?",Vector2(298,472),20,LIGHT)
		txt("Voy a = I’m going to. Say your plan aloud, then A." if d.help else "¿Y tú? ¿Qué vas a hacer?",Vector2(298,513),20,GOLD)
		for i in range(3):
			var extra=["I’m going to look for the feathers.  ·  la Aduana","I’m going to look for the cat.  ·  la Iglesia","I’m going to follow the whistle.  ·  el Mural"][i]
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
	# The opening is a conversation, not a scored question. Both useful replies are
	# visible with their meanings and can be heard individually before committing.
	if d.get("opening",false):
		var recorded=game.content.voices.get(str(d.line),[])
		var line_audio=recorded is Array and not recorded.is_empty() and FileAccess.file_exists("res://assets/audio/"+str(recorded[0]))
		paragraph("Say your reply aloud if you like. Your voice stays private."+("  Emily’s line: text only." if not line_audio else ""),Vector2(298,514),900,17,GOLD,1)
		for i in range(d.choices.size()):
			var reply=str(d.choices[i])
			var gloss=str(d.get("reply_glosses",{}).get(reply,"")) if d.help else ""
			button(Rect2(298,550+i*57,904,49),reply+("    ·    "+gloss if not gloss.is_empty() else ""),game.selected==i,i)
		var controls=[["↑↓","Elegir",""],["A","Confirmar","hz_a"],["X","Oír respuesta","hz_x"]]
		if line_audio:controls.append(["LB","Oír a Emily","hz_lb"])
		controls.append_array([["Y","Inglés","hz_y"],["B","Volver","hz_b"]])
		footer(controls)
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
		# Spanish first; the English sits under it in a smaller line when help is on.
		centered("Elección permanente · Juntos: recuperas 6 PV entre duelos   ·   Valor: la esquiva perfecta rinde más",Rect2(298,652,904,30),18,GOLD)
		if d.help:centered("Permanent choice. Together: recover 6 HP between fights. Courage: a perfect dodge counts for more.",Rect2(298,682,904,24),16,MUTE)
	footer([["↑↓","Elegir",""],["A","Confirmar","hz_a"],["B","Volver","hz_b"],["Y","Pista en inglés","hz_y"],["LB","Escuchar","hz_lb"]])

const JOURNAL_ICONS=["route","shop","care","review","skills","errands","map","settings","expedition","construct","family","orders","review"]
const JOURNAL_DETAILS=[
	"Activa la ruta hacia tu objetivo actual.",
	"Compra equipo, ropa y compañeros.",
	"Cuida a tu compañero y mejora su vínculo.",
	"Repasa las frases que tienes pendientes.",
	"Consulta y aprende habilidades.",
	"Visita a tus vecinos y revisa sus encargos.",
	"Consulta los distritos y tu posición.",
	"Ajusta audio, controles y accesibilidad.",
	"Busca pistas y consigue medallas.",
	"Practica respuestas en contexto.",
	"Llama a tus familiares.",
	"Consulta los objetivos de hoy y tu progreso.",
	"Tres guías locales para aprender y explorar."
]

func journal():
	draw_rect(Rect2(0,0,1280,800),Color("#0d1a15d8"))
	panel(Rect2(48,112,1184,610),"Mi bitácora","Historia, exploración y aprendizaje")
	var q=game.profile.d
	var memory=game.profile.memory.stats(q)
	var buttons=[ui_word("route"),ui_word("shop"),ui_word("care"),ui_word("review"),ui_word("skills"),ui_word("errands"),ui_word("mapmenu"),ui_word("settings"),ui_word("expedition"),ui_word("construct"),ui_word("family")]
	buttons.append("Órdenes de hoy")
	buttons.append("Guías locales · IA")
	var idx=clampi(game.selected,0,buttons.size()-1)
	var feature=Rect2(73,204,383,494)
	box(feature,Color("#1c3540"),Color("#45616a"),10)
	draw_arc(Vector2(126,271),39,0,TAU,56,Color("#4de0bc55"),2,true)
	draw_line(Vector2(94,222),Vector2(155,222),Badges.TIDE,3,true)
	Badges.draw_badge(self,Vector2(126,271),29,JOURNAL_ICONS[idx])
	var title_size=30
	while title_size>19 and head.get_string_size(str(buttons[idx]),HORIZONTAL_ALIGNMENT_LEFT,-1,title_size).x>335:title_size-=1
	heading(str(buttons[idx]),Vector2(93,316),title_size,Badges.SUN)
	paragraph(JOURNAL_DETAILS[idx],Vector2(95,361),338,21,LIGHT,3)
	draw_line(Vector2(94,463),Vector2(432,463),Color("#52756a"),1)
	txt("TU AVENTURA",Vector2(95,480),16,Badges.TIDE)
	meter(Rect2(95,512,337,12),q.chapter,9,Badges.SUN)
	txt("Historia · %d / 9"%q.chapter,Vector2(95,534),19,LIGHT)
	txt("Exploración · %d / %d"%[q.discovered.size(),game.living.data.sites.size()],Vector2(95,565),18,MUTE)
	txt("Encargos · %d / %d"%[q.completed.size(),game.living.data.quests.size()],Vector2(95,594),18,MUTE)
	txt("Repaso · %d  /  Memoria · %d"%[memory.due,game.recall_due_count()],Vector2(95,623),18,MUTE)
	txt("Medallas · %d / %d"%[q.expedition_badges.size(),game.journey.routes.size()],Vector2(95,652),18,Badges.SUN)
	for i in range(buttons.size()):
		var col=int(i/7)
		var row=i%7
		var r=Rect2(476+col*365,204+row*70,351,65)
		var active=idx==i
		box(r,Color("#284b55") if active else Color("#203640"),Badges.TIDE if active else Color("#405762"),8)
		if active:draw_rect(Rect2(r.position+Vector2(0,13),Vector2(3,46)),Badges.TIDE)
		Badges.draw_badge(self,r.position+Vector2(35,32),19,JOURNAL_ICONS[i])
		paragraph(str(buttons[i]),r.position+Vector2(65,12),271,20,LIGHT,1)
		paragraph(JOURNAL_DETAILS[i],r.position+Vector2(65,36),270,14,MUTE,2)
		targets.append({"rect":r,"index":i})
	var keys=[["↑↓←→","Elegir"],["A","Abrir","hz_a"],["B","Volver","hz_b"],["LT","Órdenes" if game.orders!=null else "La Sombra","hz_prev"],["RT","Farol","hz_next"]]
	if game.ending.unlocked():keys.append(["X","Final","hz_x"])
	elif q.chapter==9:keys.append(["X","Fiesta","hz_x"])
	footer(keys)

func guides_screen():
	draw_rect(Rect2(0,0,1280,800),Color("#0d1a15e8"))
	panel(Rect2(54,112,1172,610),"Guías locales","Tres guías sin conexión · Datos locales")
	if game.guide_confirm:
		paragraph("¿Borrar las preferencias y el historial de las tres guías?",Vector2(98,270),1060,28,LIGHT,3)
		paragraph("Tu historia y tus objetos se conservan.",Vector2(98,353),1060,21,MUTE,2)
		button(Rect2(98,480,515,66),"Borrar datos",true,-1,"hz_a")
		button(Rect2(635,480,515,66),"Cancelar",false,-1,"hz_b")
		footer([["A","Confirmar","hz_a"],["B","Cancelar","hz_b"]]);return
	var names=["Español","Diversión","Apoyo"]
	for i in range(3):
		var r=Rect2(88+i*370,199,352,57)
		var active=game.guide_tab==i
		box(r,Color("#284b55") if active else Color("#203640"),Badges.TIDE if active else Color("#405762"),9)
		centered(names[i],r,22,LIGHT if active else MUTE)
		targets.append({"rect":r,"action":"guide_tab_"+str(i)})
	var enabled=Guides.enabled(game.profile.d.guides,game.guide_kind())
	txt("ACTIVA" if enabled else "EN PAUSA",Vector2(91,274),15,Badges.TIDE if enabled else MUTE)
	paragraph(game.guide_reason(),Vector2(91,302),1090,20,LIGHT,2)
	var rows=game.guide_rows()
	for i in range(rows.size()):
		button(Rect2(91,365+i*66,1090,59),str(rows[i].label),game.selected==i,i)
	var keys=[["←→","Guía"],["↑↓","Elegir"],["A","Abrir","hz_a"],["Y","Pausar / activar","hz_y"],["B","Bitácora","hz_b"]]
	if game.guide_tab==1:keys=[["←→","Guía"],["↑↓","Elegir"],["A","Más / abrir","hz_a"],["X","Menos","hz_x"],["Y","Pausar","hz_y"],["B","Volver","hz_b"]]
	footer(keys)

const SHOP_ACCENTS=[Color("#ffc66e"),Color("#4de0bc"),Color("#83baff"),Color("#f58c94"),Color("#c7a0ff")]
const SHOP_FILTERS=["Todo","Comprado","A tu alcance"]

func shop():
	draw_rect(Rect2(0,0,1280,800),Color("#0b1723df"))
	panel(Rect2(54,116,1172,609),"La Tienda","Colecciones del barrio")
	var items=game.shop_items()
	var st=game.profile.d
	var accent:Color=SHOP_ACCENTS[game.category]
	if game.shop_detail:
		shop_detail_view(items[game.shop_focus],accent)
		return
	txt("$ %d"%st.cash,Vector2(765,140),22,GOLD)
	var filter_rect=Rect2(914,133,280,45)
	box(filter_rect,Color("#263f4b"),accent,8)
	centered("X · "+SHOP_FILTERS[game.shop_filter],filter_rect,18,LIGHT)
	targets.append({"rect":filter_rect,"action":"hz_x"})
	for i in range(5):
		var r=Rect2(83+i*224,199,215,46)
		var col:Color=SHOP_ACCENTS[i]
		box(r,Color("#294651") if game.category==i else Color("#20343e"),col if game.category==i else Color("#405762"),8)
		if game.category==i:draw_rect(Rect2(r.position+Vector2(14,3),Vector2(30,3)),col)
		centered(game.CAT_LABEL[i],r,19,col if game.category==i else MUTE)
		targets.append({"rect":r,"category":i})
	var first=int(game.shop_focus/6)*6
	for i in range(first,mini(first+6,items.size())):
		var item=items[i]
		var col=(i-first)%2
		var row=floori((i-first)/2.0)
		var r=Rect2(83+col*352,259+row*139,341,129)
		var active=game.shop_focus==i
		box(r,Color("#294853") if active else Color("#203640"),accent if active else Color("#405762"),9)
		var med=Rect2(r.position+Vector2(8,9),Vector2(105,110))
		box(med,Color("#192d38"),Color.TRANSPARENT,8)
		draw_circle(med.get_center(),39,Color(accent,.10))
		image(game.content.shop_icon(item),med.grow(-4))
		paragraph(item.es,r.position+Vector2(125,13),205,19,LIGHT,3)
		var owned=st.owned.has(item.id)
		var equipped=item.id in [st.fit,st.hat,st.pet,st.get("decor",""),st.get("active_gear",""),st.get("active_business","")]
		var label="Equipado" if equipped else ("En colección" if owned else "$ %d"%item.price)
		txt(label,r.position+Vector2(125,101),16,GREEN if owned else accent)
		if active:draw_rect(Rect2(r.position+Vector2(0,17),Vector2(3,95)),accent)
		targets.append({"rect":r,"item":i})
	if not items.is_empty():
		var item=items[game.shop_focus]
		var preview=Rect2(802,259,391,408)
		box(preview,Color("#1a303b"),Color("#45616a"),10)
		txt("VISTA PREVIA",Vector2(824,274),15,accent)
		var center=Vector2(997,397)
		draw_circle(center,92,Color(accent,.09))
		draw_arc(center,91,0,TAU,80,Color(accent,.35),1,true)
		draw_arc(center,78,0,TAU,80,Color(accent,.16),1,true)
		image(game.content.shop_icon(item),Rect2(847,305,299,185))
		var h=paragraph(item.es,Vector2(824,501),345,22,accent,2)
		paragraph(item.desc,Vector2(824,504+h),345,16,LIGHT,2)
		button(Rect2(823,615,346,42),"A · Ver detalles",true,-1,"hz_a")
	else:
		box(Rect2(802,259,391,408),Color("#1a303b"),Color("#45616a"),10)
		centered("Sin artículos en este filtro",Rect2(820,400,355,60),19,MUTE)
		centered("Pulsa X para cambiar el filtro",Rect2(820,455,355,45),16,accent)
	var pages=maxi(1,ceili(items.size()/6.0))
	txt("Página %d / %d   ·   %d artículos"%[int(game.shop_focus/6)+1,pages,items.size()],Vector2(83,690),16,MUTE)
	footer([["LT / RT","Categoría"],["D-pad","Mover"],["X","Filtrar","hz_x"],["A","Abrir","hz_a"],["B","Salir","hz_b"]])

func shop_detail_view(item:Dictionary,accent:Color):
	var st=game.profile.d
	box(Rect2(83,204,430,480),Color("#1b303b"),Color("#45616a"),12)
	draw_circle(Vector2(298,436),155,Color(accent,.08))
	draw_arc(Vector2(298,436),155,0,TAU,90,Color(accent,.35),2,true)
	image(game.content.shop_icon(item),Rect2(102,218,392,449))
	txt("COLECCIÓN · "+game.CAT_LABEL[game.category].to_upper(),Vector2(544,207),15,accent)
	var h=paragraph(item.es,Vector2(544,235),640,30,GOLD,2)
	paragraph(item.en,Vector2(544,239+h),640,19,MUTE,2)
	paragraph(item.desc,Vector2(544,335),630,25,LIGHT,4)
	if st.english or st.immersion:paragraph(mixed(item.eng,st.english),Vector2(544,431),630,18,MUTE,3)
	var owned=st.owned.has(item.id)
	var action=game.shop_action(item)
	var label={"buy":"Comprar · $%d"%item.price,"upgrade":"Mejorar · $%d"%(int(item.get("train",0))*game.profile.level(item.id)),"equip":"Equipar","remove":"Quitar"}.get(action,"Equipado" if item.has("loadout") else "Colección completa")
	if owned and item.has("level"):txt("Nivel %d / %d"%[game.profile.level(item.id),item.level],Vector2(544,519),22,GREEN)
	if item.cat=="pets" and owned:txt("Vínculo %d/20"%int(st.pet_affinity.get(item.id,0)),Vector2(850,519),20,GOLD)
	if not owned:txt("Saldo: $%d"%st.cash,Vector2(544,519),21,GOLD)
	button(Rect2(544,568,630,56),label,true,-1,"hz_a")
	if owned and int(item.get("level",1))>game.profile.level(item.id):
		txt("X · Mejorar · $%d"%(int(item.train)*game.profile.level(item.id)),Vector2(555,639),20,GOLD)
	if not game.shop_confirm.is_empty():
		targets.clear()
		draw_rect(Rect2(0,0,1280,800),Color("#0b1723aa"))
		box(Rect2(360,285,560,240),DEEP,GOLD,12)
		var amount=int(item.price) if game.shop_confirm=="buy" else int(item.train)*game.profile.level(item.id)
		txt("Confirmar compra" if game.shop_confirm=="buy" else "Confirmar mejora",Vector2(390,312),29,GOLD)
		paragraph("%s · $%d. Saldo después: $%d"%[item.es,amount,st.cash-amount],Vector2(390,367),500,23,LIGHT,3)
		button(Rect2(390,444,230,54),"A · Confirmar",true,-1,"hz_a")
		button(Rect2(650,444,240,54),"B · Cancelar",false,-1,"hz_b")
	footer([["A","Seleccionar","hz_a"],["B","Volver","hz_b"],["X","Mejorar","hz_x"],["Y","Dejar compañero","hz_y"]])

func chest_screen():
	var result=game.chest_result
	if result.is_empty():return
	draw_rect(Rect2(0,0,1280,800),Color("#0b1723d8"))
	panel(Rect2(292,157,696,550),"Cofre abierto","Hallazgo del barrio")
	var center=Vector2(640,401)
	draw_circle(center,120,Color("#e9bb6120"))
	draw_arc(center,116,0,TAU,80,Color("#e9bb6155"),2,true)
	for i in range(12):
		var a=TAU*i/12.0
		draw_circle(center+Vector2(cos(a),sin(a))*108,3,GOLD)
	ChestArt.draw(self,Vector2(640,481),3.4,game.chest_elapsed>=.24)
	centered(str(result.title),Rect2(320,509,640,42),25,LIGHT)
	centered("+%d pesos    ·    +%d EXP"%[result.cash,result.xp],Rect2(320,554,640,36),21,GOLD)
	button(Rect2(470,623,340,51),"Continuar",true,-1,"hz_a")
	footer([["A","Continuar","hz_a"],["B","Volver","hz_b"]])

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
	if not b.finished and b.combo>1:centered("Golpes seguidos ×%d · %s"%[b.combo,b.status],Rect2(400,520,480,30),19,GREEN)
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
	draw_rect(Rect2(0,0,1280,800),Color("#10231dbf"))
	panel(Rect2(307,115,666,611),"Ajustes","Audio, accesibilidad y partida")
	var p=game.profile.d
	var names=["Inglés","Música","Voz","Movimiento reducido","Vibración","Límite FPS","Inmersión adaptativa","Voz del sistema","Empezar de nuevo","Guardar y salir"]
	var states=["Sí" if p.english else "No","Sí" if p.music else "No","Sí" if p.voice else "No","Sí" if p.reduce_motion else "No","Sí" if p.settings.rumble else "No",str(int(p.settings.fps)),"Sí" if p.immersion else "No","Sí" if p.settings.tts else "No","",""]
	for i in range(names.size()):
		var r=Rect2(335,199+i*51,610,46)
		var active=game.selected==i
		box(r,Color("#294854") if active else Color("#203640"),Badges.TIDE if active else Color("#405762"),6)
		if active:draw_rect(Rect2(r.position+Vector2(0,8),Vector2(3,30)),GOLD)
		txt(names[i],r.position+Vector2(17,11),20,LIGHT)
		if not states[i].is_empty():
			var badge=Rect2(r.position+Vector2(511,7),Vector2(83,32))
			box(badge,Color("#263d32"),Color("#607d6c"),6)
			centered(states[i],badge,17,GREEN if states[i]!="No" else MUTE)
		targets.append({"rect":r,"index":i})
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
	if not game.recall_ui.is_empty():recall_screen();return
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
	draw_circle(center,radius+8,Color("#f2cf87"));draw_circle(center,radius+4,Color("#18271f"))
	draw_circle(center,radius,Color(str(who.color)))
	draw_arc(center,radius,0,TAU,64,GOLD,3,true)
	draw_arc(center,radius-10,0,TAU,64,Color(1,.9,.68,.58),1.5,true)
	for i in range(8):
		var a=TAU*i/8.0-PI/2
		draw_circle(center+Vector2(cos(a),sin(a))*(radius-18),3,GOLD)
	var initial=str(who.name).split(" ")[-1].left(1);var size=int(radius*1.0)
	var w=head.get_string_size(initial,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x
	heading(initial,center-Vector2(w*.5,size*.5),size,LIGHT)
	var name_size=16
	centered(str(who.name),Rect2(center.x-radius-12,center.y+radius+15,(radius+12)*2,26),name_size,GOLD)

func family_screen():
	draw_rect(Rect2(0,0,1280,800),Color("#0b1b14dd"))
	panel(Rect2(75,116,1130,610),"La familia de Emily","Una llamada al día con cada persona.")
	var f=game.family
	for i in range(f.people.size()):
		var p=f.people[i];var r=Rect2(102,206+i*98,620,88)
		box(r,Color("#456650") if game.selected==i else PANEL,GOLD if game.selected==i else Color("#617d69"),12)
		if game.selected==i:
			draw_rect(r.grow(2),Color("#ffe5a8"),false,2)
			draw_rect(Rect2(r.position+Vector2(9,12),Vector2(5,r.size.y-24)),GOLD)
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
	var keys=[["↑↓","Elegir"],["A","Llamar","hz_a"],["X","Hablar","hz_x"],["RT","Rescate / Rescue","hz_next"],["B","Volver","hz_b"]]
	# An incoming call: Rina or Tachi wants to go over a line you missed (El Director).
	var call=game.incoming_call()
	if not call.is_empty():
		var r=Rect2(748,128,430,66)
		box(r,Color("#243d31"),GREEN,12)
		draw_rect(r.grow(2),Color("#bfe7c4"),false,2)
		txt("Llamada entrante · %s"%str(call.get("name","")),r.position+Vector2(18,9),21,GREEN)
		txt("RB · Contestar   ·   Incoming call",r.position+Vector2(18,39),16,LIGHT)
		targets.append({"rect":r,"action":"hz_rb"})
		keys.insert(2,["RB","Contestar","hz_rb"])
	footer(keys)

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
			game.open_shop_detail(t.item)
		elif int(t.get("index",-1))>=0:
			game.selected=t.index;game.handle("hz_a")
		elif not str(t.get("action","")).is_empty():
			game.handle(t.action)
		return

func title_screen():
	var t=scene_image("title")
	if t:draw_texture_rect(t,Rect2(0,0,1280,800),false)
	else:draw_rect(Rect2(0,0,1280,800),Color("#172d28"))
	# Shade the menu side while keeping the street and skyline visible.
	var shade=Color(0.025,0.065,0.06,0.88)
	var clear=Color(0.025,0.065,0.06,0.0)
	draw_polygon(PackedVector2Array([Vector2(0,0),Vector2(350,0),Vector2(350,800),Vector2(0,800)]),PackedColorArray([shade,shade,shade,shade]))
	draw_polygon(PackedVector2Array([Vector2(350,0),Vector2(768,0),Vector2(768,800),Vector2(350,800)]),PackedColorArray([shade,clear,clear,shade]))
	draw_rect(Rect2(0,725,1280,75),Color(0.025,0.055,0.05,0.38))
	draw_line(Vector2(58,83),Vector2(102,83),GOLD,2)
	txt("CARTAGENA  /  AVENTURA",Vector2(115,72),16,Color("#f4d391"))
	heading("HORIZONTE",Vector2(53,111),62,Color("#fff0c6"))
	heading("GUARDIANES",Vector2(53,173),58,Badges.SUN)
	draw_line(Vector2(58,237),Vector2(118,237),Badges.CORAL,3,true)
	draw_line(Vector2(122,237),Vector2(168,237),Badges.TIDE,3,true)
	paragraph("Explora el barrio y recupera el farol.",Vector2(58,253),462,22,LIGHT,2)
	txt("Explore the barrio · Follow the clues · Protect the light",Vector2(58,288),15,MUTE)
	draw_line(Vector2(58,354),Vector2(462,354),Color("#b79455"),1)
	txt("PARTIDA",Vector2(58,374),15,GOLD)
	var labels=["Continuar" if game.profile.d.chapter>0 else "Comenzar aventura","Ajustes","Salir"]
	for i in range(3):
		var r=Rect2(57,404+i*62,420,53)
		button(r,labels[i],game.selected==i,i)
	txt("MODOS DE JUEGO",Vector2(58,603),15,GOLD)
	var extras=[["X","Tres guardianes","Duelo","hz_x"],["Y","Dos luces","Ver el final","hz_y"]]
	for i in range(extras.size()):
		var e=extras[i]
		var r=Rect2(57+i*216,630,207,57)
		box(r,Color("#172923ee"),Color("#829482"),9)
		draw_line(r.position+Vector2(15,2),r.position+Vector2(54,2),Badges.CORAL if i==0 else Badges.TIDE,3,true)
		box(Rect2(r.position+Vector2(8,11),Vector2(32,34)),PANEL_HI,GOLD,6)
		centered(e[0],Rect2(r.position+Vector2(8,11),Vector2(32,34)),16,GOLD)
		txt(e[1],r.position+Vector2(48,8),17,LIGHT)
		txt(e[2],r.position+Vector2(48,31),14,MUTE)
		targets.append({"rect":r,"action":e[3]})
	txt("Día %d  ·  %d EXP  ·  %d medallas"%[game.profile.d.day,game.profile.d.xp,game.profile.d.expedition_badges.size()],Vector2(58,699),16,Color("#e2d2be"))
	footer([["↑↓","Elegir"],["A","Confirmar","hz_a"],["X","Duelo","hz_x"],["Y","Ver el final","hz_y"]])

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
			paragraph(route.name,rect.position+Vector2(72,14),480,26,LIGHT if unlocked else MUTE,1)
			if route.id==game.journey.suggested_route:
				txt("Sugerida",rect.position+Vector2(602,16),16,Badges.TIDE)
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

# Sentence practice: the line someone said, then three ways to answer it on A, B, X.
func construct_screen():
	if not game.recall_ui.is_empty():recall_screen();return
	var p=game.journey.puzzle
	if p.is_empty():return
	draw_rect(Rect2(0,0,1280,800),Color("#101e18df"))
	panel(Rect2(52,112,1176,611),"Elige la frase","Escucha, lee y elige lo que dirías.   ·   Pick what you would say.")
	var q=p.q.construct
	box(Rect2(80,204,1120,130),PANEL,Color("#80937f"),12)
	paragraph(str(p.q.get("line","")),Vector2(101,220),1080,25,LIGHT,2)
	paragraph(q.en,Vector2(103,290),1070,18,MUTE,1)
	Pick.draw(self,p.options,Rect2(80,356,1120,140),GOLD,p.tried,22)
	if p.help:paragraph(q.sentence,Vector2(103,520),1070,21,GOLD,1)
	else:txt("Y   Escúchala   ·   Hear it (counts as help)",Vector2(103,520),18,MUTE)
	if p.wrong:txt("Casi. Prueba otra tarjeta.   ·   Not quite, try another card.",Vector2(103,566),18,MUTE)
	footer([[Pick.keys(p.options.size()),"Responder"],["Y","Pista","hz_y"],["LB","Escuchar","hz_lb"],["≡","Salir","hz_menu"]])

func recall_screen():
	var r=game.recall_ui
	draw_rect(Rect2(0,0,1280,800),Color("#101e18df"))
	panel(Rect2(64,150,1152,568),"Práctica de memoria","Responde a la situación" if r.kind=="say" else "Recuerda la frase en español")
	box(Rect2(94,243,1092,144),Color("#17332ff5"),Badges.TIDE,12)
	paragraph(str(r.cue),Vector2(118,259),1042,27,LIGHT,3)
	if r.translated and not str(r.translation).is_empty():
		paragraph(str(r.translation),Vector2(118,349),1042,18,MUTE,2)
	if int(r.phase)==0:
		paragraph("Dila en voz alta o en silencio.",Vector2(118,424),1035,25,GOLD,2)
		paragraph("Say it before revealing the model. No microphone needed. You can skip to the choices.",Vector2(118,474),1035,20,MUTE,2)
		button(Rect2(118,561,520,65),"Revelar modelo",true,-1,"hz_a")
		button(Rect2(654,561,520,65),"Ir a las opciones",false,-1,"hz_b")
		if r.kind=="say":
			footer([["A","Revelar","hz_a"],["Y","Traducir","hz_y"],["LB","Escuchar","hz_lb"],["B","Opciones","hz_b"]])
		else:footer([["A","Revelar","hz_a"],["B","Opciones","hz_b"]])
		return
	paragraph(str(r.model),Vector2(118,407),1040,25,GOLD,2)
	if not str(r.model_en).is_empty():paragraph(str(r.model_en),Vector2(118,464),1040,18,MUTE,2)
	paragraph("¿Cómo te fue? Acepta también otras respuestas naturales.",Vector2(118,501),1040,19,LIGHT,1)
	var labels=["Necesité el modelo","Lo recordé despacio","Lo recordé bien"]
	for i in range(3):
		button(Rect2(118+i*354,552,340,67),labels[i],int(r.rating)==i,-1,"recall_rate_"+str(i))
	footer([["↑↓","Elegir"],["A","Guardar valoración","hz_a"],["B","Seguir sin valorar","hz_b"]])
func star(center: Vector2,radius: float,filled: bool):
	var pts=PackedVector2Array()
	for i in range(10):
		var a=-PI/2+TAU*i/10.0
		pts.append(center+Vector2(cos(a),sin(a))*(radius if i%2==0 else radius*.45))
	if filled:draw_colored_polygon(pts,GOLD)
	else:draw_colored_polygon(pts,Color("#22382f"))
	pts.append(pts[0]);draw_polyline(pts,GOLD if filled else Color("#7d8f80"),2.0,true)

# The door card of a chapter building: teacher, place, can-do, stars and the menu.
func chapter_card():
	var cid=game.chapter_id
	var c=game.living.chapter_index.get(cid,{})
	if c.is_empty():return
	var p=game.profile.d
	var row=game.living.chapter_row(cid)
	var open=game.living.chapter_open(cid)
	var teacher=game.living.chapter_teacher(cid)
	draw_rect(Rect2(0,0,1280,800),Color("#0d1a15c4"))
	var n=game.living.chapter_number(cid)
	# The door card is not a quiz: its English sub-lines always show, small, under the Spanish.
	panel(Rect2(70,116,1140,612),str(c.name),"Capítulo %d de %d"%[n,game.living.chapters.size()]+"   ·   "+str(c.get("name_en","")))
	# Teacher card on the left, in the same frame style as phone calls.
	var card=Rect2(96,202,300,432)
	box(card,PANEL,Color("#68826d"),14)
	if not teacher.person.is_empty():caller(teacher.person,Rect2(116,214,260,300))
	else:image(game.content.portrait(teacher.cast),Rect2(116,214,260,300))
	centered(teacher.name,Rect2(106,536,280,34),24,GOLD)
	centered("Por videollamada desde Florida" if teacher.call else "Te enseña aquí",Rect2(106,574,280,28),17,MUTE)
	# Right column: what you can do after this place, stars and marks.
	var x=424.0
	txt("PODRÁS…   ·   YOU WILL BE ABLE TO…",Vector2(x,206),16,GOLD)
	var h=paragraph(str(c.can_do[0]) if c.can_do.size()>0 else "",Vector2(x,232),760,27,LIGHT,2)
	if c.can_do.size()>1:h+=paragraph(str(c.can_do[1]),Vector2(x,236+h),760,17,MUTE,2)
	var y=246+h+8
	for i in range(3):star(Vector2(x+20+i*44,y+18),17,int(row.stars_best)>i)
	var marks=("Entrenamiento listo" if row.train_done else "Entrenamiento pendiente")+"   ·   "+("Jefe vencido" if row.boss_won else "Jefe por vencer")
	var marks_en=("Training done" if row.train_done else "Training to do")+"   ·   "+("Boss beaten" if row.boss_won else "Boss to beat")
	if row.elite_won:
		marks+="   ·   Revancha ganada";marks_en+="   ·   Rematch won"
	txt(marks,Vector2(x+150,y-2),18,GREEN if row.boss_won else LIGHT)
	txt(marks_en,Vector2(x+150,y+20),14,MUTE)
	if row.ribbon:
		var at=Vector2(x,y+48)
		draw_colored_polygon(PackedVector2Array([at,at+Vector2(26,0),at+Vector2(26,34),at+Vector2(13,26),at+Vector2(0,34)]),GOLD)
		txt("Cinta · "+str(c.get("ribbon",{}).get("name","")),at+Vector2(38,4),20,GOLD)
	var menu=game.living.chapter_menu(cid)
	var top=y+96.0
	if not open:
		box(Rect2(x,top-6,760,72),DEEP,Color("#a68b55"),10)
		paragraph(game.living.chapter_lock_reason(cid),Vector2(x+18,top+6),728,20,GOLD,1)
		paragraph(game.living.chapter_lock_reason_en(cid),Vector2(x+18,top+36),728,16,MUTE,1)
		top+=84
	var bh=minf(50.0,(700.0-top)/maxi(1,menu.size())-6)
	for i in range(menu.size()):
		var e=menu[i]
		var label=str(e.label)
		if not e.get("ok",true):
			label+="   ·   "+str(e.get("reason",""))
			# The English goes along only while the row still fits on one line.
			var en_part="  ("+str(e.get("reason_en",""))+")"
			if not str(e.get("reason_en","")).is_empty() and font.get_string_size(label+en_part,HORIZONTAL_ALIGNMENT_LEFT,-1,21).x<=760-38:label+=en_part
		button(Rect2(x,top+i*(bh+6),760,bh),label,game.selected==i,i)
		if not e.get("ok",true):draw_rect(Rect2(x,top+i*(bh+6),760,bh),Color("#0d1a1580"))
	footer([["↑↓","Elegir"],["A","Confirmar","hz_a"],["LB","Escuchar","hz_lb"],["B","Volver","hz_b"]])
