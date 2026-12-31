extends RefCounted
# A new invitation selects the storm campaign. Saves already past it retain their story.
const SIDES=[Vector2(-1,-1),Vector2(1,-1),Vector2(1,1),Vector2(-1,1)]
const EN=["above","right of","below","left of"]
const TERMS=["v4_above","right","v4_under","left"]
const SITES=["old_chest","mural","fountain"]
const NAMES=["la caja del taller","el mural","la fuente"]
const TRANSLATIONS=["the workshop chest","the mural","the fountain"]
const FINDS=["Un trozo de papel. Lleva el dibujo de un mural.","Hay cera en la pared. La corriente va hacia la fuente.","¡El farol! La cuerda se rompió. ¿Quién vio la caída?"]
const FINDS_EN=["A paper scrap shows a mural. Look for it on the wall.","Wax on the wall! Follow the water to the fountain.","La cuerda se rompió = the rope broke. Who saw it happen?"]
const HIDDEN=Vector2(-999,-999)
var g

func _init(game):
	g=game

# The chapter loop (data/chapters.json, src/living.gd) replaces the old lantern trail, its
# echo dens, El Blindado and the witness calls. An old save still loads with its flags kept;
# the trail just no longer runs, and the board's «Sigue» move is the one goal. Only the tests
# that cover the old systems switch `legacy` on.
var legacy=false
func retired()->bool:
	if legacy:return false
	var lv=g.get("living")
	return lv!=null and lv.get("chapters") is Array and not lv.chapters.is_empty()

func active():
	if retired():return false
	return g.profile.d.storm and g.profile.d.chapter in [1,2,3,4,5,6,7]

func on_trail():
	return active() and g.room_id.is_empty() and g.job.is_empty() and g.profile.d.contract.is_empty() and g.profile.d.expedition.is_empty()

func at(ch):
	return active() and g.profile.d.chapter==ch

func invite(index):
	if retired() or g.profile.d.chapter!=0 or index not in [0,1,2]:return
	var d=g.profile.d
	d.storm=true;d.trail_id=index
	g.progress(15,20)
	if not d.echoes.is_empty():won_echo()
	else:g.announce("Emily · "+g.echoes.RUMORS[index],4)

func won_echo():
	if not at(1) or g.profile.d.echoes.is_empty():return
	g.progress(24,25)
	if g.profile.d.roofs:won_plaza()
	else:g.announce("El eco dejó una escama. ¡Es de El Blindado!",4)

func won_plaza():
	if not at(2) or not g.profile.d.roofs:return
	g.progress(12,15)
	g.announce("¡El viento se lleva el farol! Salta por una flecha verde.",4)

func landing(dest):
	if not at(3) or dest not in g.plaza.ROOFS or g.pos!=dest:return
	var d=g.profile.d
	d.roof_power="brisa" if dest in [g.plaza.ROOFS[0],g.plaza.ROOFS[1]] else "fuego"
	d.wind_step=0;d.wind_aid=d.english
	# Every trail includes a left and right transfer from combat, plus a vertical clue.
	d.wind_order=[1,3,[0,2].pick_random()]
	d.wind_order.shuffle()
	g.progress(22,20)
	g.announce("Se rompió la cuerda. ¡Atrapa los restos antes de que vuelen!",4)
	g.speak(line())

func center():
	var s=g.living.site_index[SITES[g.profile.d.wind_step]]
	return Vector2(s.x,s.y)

func side():
	return int(g.profile.d.wind_order[g.profile.d.wind_step])

func line():
	var i=g.profile.d.wind_step
	var obj=NAMES[i]
	var where=["justo encima ","a la derecha ","justo debajo ","a la izquierda "][side()]
	var link="del mural" if i==1 else "de "+obj
	return ["El papel cayó ","Busca la cera ","El farol quedó "][i]+where+link+"."

func guard_needed():
	return at(6) and not (g.profile.d.bosses.has("huerto") or g.profile.d.bosses.has("sendero"))

func goal():
	if not active():return HIDDEN
	match g.profile.d.chapter:
		1:return g.echoes.DENS[g.profile.d.trail_id]
		2:return g.plaza.GATE
		3:return g.plaza.ROOFS[0]
		4:return center()
		6:
			if guard_needed():return Vector2(69,26)
	return HIDDEN

func objective(en):
	if not active():return ""
	var i=1 if en else 0
	match g.profile.d.chapter:
		1:return ["Sigue las huellas","Follow the tracks or hunt any echo"][i]
		2:return ["Reta a El Blindado","Bait the armored guardian in the plaza"][i]
		3:return ["Salta por los techos · A","Use A at any green rooftop arrow"][i]
		4:return ("Follow the wind" if en else "Tras el viento")+" · %d / 3"%(g.profile.d.wind_step+1)
		6:
			if guard_needed():return ["Huerto o Sendero · vence a uno","Beat or befriend either regional guardian"][i]
	return ""

func tip():
	if not on_trail():return ""
	match g.profile.d.chapter:
		1:return g.echoes.RUMORS[g.profile.d.trail_id]+" Si huyes, aléjate y vuelve."
		2:return "La escama azul es suya. Atrae su ataque hacia el farol que te nombren."
		3:return "El viento arrancó el farol. Mercado: esquivas rápidas. Oeste: contraataques fuertes."
		4:return line()
		5:return "¿Fue Camilo o el viento? Habla con dos vecinos."
		6:
			if guard_needed():return "Ve al Huerto o sigue al este hasta el Sendero. Derrota al guardián o gana su respeto."
			return "Camilo estaba ayudando. ¿Qué le vas a contar al padre Juan?"
		7:return "Andrés te espera. Si esquivas a tiempo, puedes hablar o contraatacar."
	return ""

func assist():
	if not on_trail() or not at(4):return
	g.profile.d.wind_aid=true;g.checkpoint()
	g.speak(line())

func slot():
	if not at(4) or not on_trail():return -1
	var exact=SIDES.find(g.pos.round()-center())
	if exact>=0:return exact
	# A short horizontal step in screen space can round onto a diagonal tile.
	var delta=g.pos-center()
	var screen=Vector2((delta.x-delta.y)*40,(delta.x+delta.y)*20)
	if absf(screen.x)>=30 and absf(screen.x)<=100 and absf(screen.x)>2*absf(screen.y):
		return 1 if screen.x>0 else 3
	return -1

func search():
	var picked=slot()
	if picked<0:return
	var d=g.profile.d
	var correct=picked==side()
	if not d.wind_tried:
		g.profile.remember("wind_"+TERMS[side()],correct,d.wind_step==0 or d.wind_aid or d.english or (d.immersion and side() in [0,2]),"exploration",g.profile.memory.begin(d))
		d.wind_tried=true
	if not correct:
		d.wind_aid=true
		g.sound("no");g.announce("Mira el círculo verde.   ·   "+EN[side()].capitalize()+" "+TRANSLATIONS[d.wind_step],3)
		g.speak(line());g.checkpoint();return
	var i=d.wind_step
	var id=SITES[i]
	if not d.discovered.has(id):d.discovered.append(id)
	d.wind_tried=false;d.wind_aid=d.english
	if i==2:
		g.profile.memory.expose(d,"story_farol","exploration")
		g.progress(36,32)
	else:
		d.wind_step+=1
		g.refresh_route();g.checkpoint();g.speak(line())
	g.sound("ok");g.pulse(.18,.42,.1);g.announce(FINDS[i],4.4,FINDS_EN[i] if d.immersion or d.english else "")

func draw_tracks(v):
	if not on_trail() or not at(4) or not v.in_view(v.foot(center())):return
	var now=0.0 if g.profile.d.reduce_motion else v.motion_time
	for i in range(4):
		var pos=v.foot(center()+SIDES[i])
		var reveal=g.profile.d.wind_aid and i==side()
		var color=Color("#7af2ca") if reveal else Color("#ffcf70")
		v.draw_circle(pos,19,Color("#11252be6"))
		v.draw_arc(pos,20,0,TAU,30,color,4 if i==slot() else 2,true)
		for j in range(3):
			var angle=now*2.8+j*TAU/3
			v.draw_circle(pos+Vector2(15*cos(angle),9*sin(angle)),3,color)
		if reveal:v.draw_circle(pos,7,color)

func hud(u):
	var text=tip()
	if text=="":return
	u.box(Rect2(26,118,390,151),u.DARK,u.GOLD,13)
	u.paragraph(text,Vector2(44,132),352,19,u.LIGHT,4)
	if at(4):
		var d=g.profile.d
		var hint="A   Busca en un círculo   ·   RT   Pista"
		if d.immersion and side() in [0,2]:
			hint="encima = above   ·   debajo = below   ·   A to search"
		if d.wind_step==0:
			hint=["encima = above","derecha = right","debajo = below","izquierda = left"][side()]+"   ·   A to search"
		if d.wind_aid or d.english:hint=EN[side()].capitalize()+" "+TRANSLATIONS[d.wind_step]+"   ·   A"
		u.centered(hint,Rect2(32,222,378,36),18,u.GREEN)
	elif g.profile.d.english or g.profile.d.immersion:
		var help={1:g.echoes.RUMORS_EN[g.profile.d.trail_id],2:"Lure him to the named lantern.",3:"Market: faster dodges. West: counters.",5:"Talk to two witnesses.",6:"Win by talking or fighting.",7:"Dodge, then attack or talk."}
		if at(1):help[1]=["detrás de = behind    ·    plumas = feathers","al este de = east of    ·    iglesia = church","al otro lado = on the other side"][g.profile.d.trail_id]
		if at(6) and not guard_needed():help[6]="Tell the priest what happened."
		u.centered(help.get(g.profile.d.chapter,""),Rect2(32,222,378,36),17,u.GREEN)

func read_lane(lane,ok,helped,stage):
	if not at(stage):return
	var term=["left","v4_between","right"][lane]
	if stage==1 and lane==1 and g.echoes.cue()!="¡Entre los otros dos!":return
	var key="echo_" if stage==1 else "plaza_"
	if g.profile.d.wind_read.has(key+term):return
	g.profile.d.wind_read.append(key+term)
	g.profile.remember(key+term,ok,helped,"combat",g.profile.memory.begin(g.profile.d))
