extends RefCounted

const DENS=[Vector2(14,31),Vector2(36,12),Vector2(51,26),Vector2(70,39)]
const TRACKS=[
	[Vector2(17,25),Vector2(17,27),Vector2(17,29),Vector2(16,31)],
	[Vector2(30,14),Vector2(32,14),Vector2(34,14),Vector2(35,13)],
	[Vector2(46,23),Vector2(48,24),Vector2(49,25)],
	[Vector2(71,33),Vector2(71,35),Vector2(71,37)]]
const NAMES=["El Ganso de Sal","La Sombra del Tejado","El Silbador","El Rey sin Corona"]
const ANIMALS=["goose","cat","parakeet","donkey"]
const COLORS=[Color("#79eff4"),Color("#eea3ff"),Color("#fbea78"),Color("#ff9959")]
const RUMORS=["Detrás de la Aduana, unas plumas de sal.","Se oyen pasos al este de la iglesia.","Algo silba al otro lado del mural.","Más allá del puente del huerto, un rey sin corona."]
const RUMORS_EN=["Salt feathers behind the customs house.","Footsteps east of the church.","Whistling beyond the mural.","A king beyond the orchard bridge."]
const LANES=[310.0,640.0,970.0]
const DIRECTIONS=["¡El de la izquierda!","¡El del centro!","¡El de la derecha!"]
const ENGLISH=["Left","Middle","Right"]
const INK=Color("#0c1c2bf8")
const GOLD=Color("#ffd17d")
const RED=Color("#ff785d")
var g
var rng=RandomNumberGenerator.new()
var index=0
var avoid=-1
var state="intro"
var paused=false
var hero=640.0
var heading=1
var dash=0.0
var wait=0.0
var timer=0.0
var limit=0.0
var hp=3
var hits=0
var target=0
var pattern=0
var mark=0.0
var sign_dir=1
var threat=0.0
var assisted=false
var repeated=false
var message=""
var round_count=0
var bolt=0.0
var shot=0.0
var walking=false
var clock=0.0
var flash=0.0
var dodged=false
var shield=false
var lesson=false
var retry_line=""
var first=false
var route=-1

# Goose: catch the wave on B, then steer once before throwing.
const CALLS=["¡A la izquierda!","¡Por el centro!","¡A la derecha!"]
const ESCAPE=["¡Se fue por la izquierda!","¡Se fue por el centro!","¡Se fue por la derecha!"]
const SURF_WINDOW=.44
var braced=false
var riding=false
var rail=-1
var queued=false
var release=false
var early=false
var wave_help=false

func warning():
	return "¡Cuidado a la izquierda!" if sign_dir==1 else "¡Cuidado a la derecha!"

func can_brace():
	if index!=0 or state not in ["attack","wind"] or braced or dodged or wait>0:return false
	var x=threat if state=="attack" else (65 if sign_dir>0 else 1215)
	var distance=(hero-x)*sign_dir
	var arrival=(timer if state=="wind" else 0.0)+(distance-61)*.87/1150
	return distance>=0 and arrival<=SURF_WINDOW

func surf(side):
	if not riding or state!="shot":return
	riding=false;rail=side;dash=0
	release=true
	g.sound("ok");g.pulse(.12,.25,.07)

func reset_wave():
	braced=false;riding=false;early=false;release=false;queued=false;rail=-1;wave_help=false

func _init(game):
	g=game

func cleared(i):
	return g.profile.d.echoes.has(ANIMALS[i])

func available(i):
	# The echo dens are part of the retired lantern trail (src/storm.gd retired): no ambush,
	# track or den marker while the chapter loop is on. Echoes already caught stay in the save.
	if g.storm.retired():return false
	return i>=0 and i<DENS.size() and (i<3 or (cleared(0) and cleared(1) and cleared(2) and g.profile.d.chapter>=2))

func next_den(i):
	for step in range(1,4):
		var j=(i+step)%4
		if available(j) and cleared(j):return j
	return -1

func points():
	var a=[]
	for i in range(4):
		if available(i) and cleared(i):
			a.append({"kind":"echo","id":str(i),"name":NAMES[i],"p":DENS[i]})
	return a

# Only live outdoor movement can spring a trap. Menus, saved positions and routing never do.
func explore():
	if g.mode!="world" or not g.room_id.is_empty() or not g.moving or g.focus_paused:return
	if avoid>=0 and g.pos.distance_to(DENS[avoid])>3:avoid=-1
	if not g.job.is_empty() or g.journey.searching():return
	for i in range(4):
		if i!=avoid and available(i) and not cleared(i) and g.pos.distance_to(DENS[i])<1.25:
			enter(i);return

func enter(i):
	if g.mode!="world" or not g.room_id.is_empty() or not available(i) or g.pos.distance_to(DENS[i])>=1.7:return
	from_board=false
	start(i)

# The chapter loop retires the dens, but the Salt Goose wave (den 0, the customs house) stays
# playable: LT on the La Sombra board opens it here, and leaving goes back to the board.
var from_board=false
func open_wave():
	g.close_overlay()
	from_board=true
	start(0)

func start(i):
	hp=3;hits=0;flash=0;heading=1;dash=0;clock=0;bolt=0
	reset_wave()
	index=i;avoid=i;route=next_den(i) if cleared(i) and not from_board else -1
	first=not cleared(i);paused=false;state="intro";g.mode="echo"
	g.burst_left=0;g.moving=false;g.toast_timer=0;g.input_delay=.22
	g.pulse(.34,.54,.14);g.sound("hit" if first else "ok")

func leave():
	g.close_overlay();g.play_music("town");g.checkpoint()
	if from_board:
		from_board=false
		if g.get("chase")!=null:g.chase.open()

func travel():
	if state!="intro" or route<0 or not cleared(index) or route!=next_den(index):return
	if g.blocked(Vector2i(DENS[route])):
		g.announce("La senda está bloqueada.");return
	g.pos=DENS[route];g.pet_pos=g.pos;avoid=route
	leave();g.context=g.nearest();g.refresh_route();g.sound("ok")
	g.announce(NAMES[route],2)

func begin():
	hp=3;hits=0;hero=640;dash=0;wait=0;bolt=0;flash=0;round_count=0
	shield=g.profile.d.spark
	lesson=g.storm.at(1) and (g.profile.d.immersion or g.profile.d.english)
	g.play_music("battle");windup()

func windup():
	reset_wave()
	state="wind";dodged=false
	pattern=index if index<3 else (pattern+rng.randi_range(1,2))%3
	sign_dir=1 if rng.randi_range(0,1)==0 else -1
	mark=hero
	limit=(1.15 if first else .94)-minf(.24,hits*.07)
	if index==0:
		limit=maxf(limit,1.42)
		g.speak(warning())
	timer=limit;round_count+=1
	message=["¡Atraviesa la ola!","¡Sal de la sombra!","¡Entre las plumas!"][pattern]

func open_shot():
	riding=index==0 and braced and dodged
	braced=false;rail=-1;queued=false
	release=riding and absf(Input.get_axis("hz_left","hz_right"))>.18
	state="shot";bolt=0
	target=rng.randi_range(0,2) if round_count==1 else (target+rng.randi_range(1,2))%3
	limit=(2.5 if first else 2.0)-hits*.12
	timer=limit;assisted=g.profile.d.english or (g.profile.d.immersion and hits==0 and first)
	retry_line=""
	if lesson and hits==0:target=rng.randi_range(0,1)*2
	if lesson and target==1:assisted=true
	repeated=false;g.speak(cue())

func cue():
	if index==0:return ESCAPE[target] if hits>=2 else CALLS[target]
	if first and (hits<2 or lesson):return DIRECTIONS[target]
	return ["¡El primero por la izquierda!","¡Entre los otros dos!","¡El primero por la derecha!"][target]

func action(a):
	if paused:
		if a=="hz_y":leave()
		elif a in ["hz_menu","hz_a","hz_b"]:paused=false
		return
	if state in ["intro","lost","won"]:
		if a=="hz_b" or (state=="won" and a=="hz_a"):leave()
		elif a=="hz_a":begin()
		elif a=="hz_x" and state=="intro":travel()
		elif a=="hz_y":assisted=true if state=="won" else not assisted
		return
	if a=="hz_menu":paused=true;return
	if index==0 and state in ["wind","attack"]:
		if a=="hz_y":wave_help=true;return
		if a=="hz_lb":g.speak(warning());return
		if a=="hz_b":
			if can_brace():
				braced=true;dash=0;heading=-sign_dir
				g.pulse(.3,.5,.1)
			elif not braced and not dodged:
				early=true;wait=.55
			return
	if state=="shot":
		if riding and a in ["hz_left","hz_up","hz_right"]:
			surf(["hz_left","hz_up","hz_right"].find(a));return
		if rail>=0 and a=="hz_x":queued=true;return
		if rail>=0 and a=="hz_b":return
		if a=="hz_y":assisted=true;return
		if a=="hz_lb":
			if not repeated:timer+=1.6;limit+=1.6;repeated=true
			g.speak(cue());return
		if a=="hz_x":
			riding=false;dash=0;shot=hero;bolt=.22
			state="flight";timer=bolt
			return
	if a=="hz_b" and wait<=0 and state in ["wind","attack","shot"]:
		riding=false
		var axis=Input.get_axis("hz_left","hz_right")
		if absf(axis)>.18:heading=1 if axis>0 else -1
		elif pattern==0 and state in ["wind","attack"]:heading=-sign_dir
		dash=.19;wait=.64;g.pulse(.17,.19,.07)

func hurt(line):
	reset_wave()
	if shield:
		shield=false;message="¡El farol te protegió!   ·   Hit blocked"
		state="break";timer=1.3;g.sound("ok");return
	hp-=1;flash=.24;g.sound("no");g.pulse(.5,.62,.16)
	state="lost" if hp<=0 else "break";timer=.86;message=line

func resolve():
	if state!="flight":return
	g.storm.read_lane(target,absf(shot-LANES[target])<=110,assisted,1)
	if absf(shot-LANES[target])>110:
		if lesson:
			state="shot";assisted=true;bolt=0;dash=0;timer=limit
			retry_line="Move under "+["izquierda = left","centro = middle","derecha = right"][target]+" and press X."
			g.speak(cue());g.sound("no");return
		hurt("Era "+["el de la izquierda","el del centro","el de la derecha"][target]);return
	hits+=1;g.sound("hit");g.pulse(.25,.41,.1)
	if hits<(4 if index==3 else 3):
		state="break";timer=.52;message="¡Le diste!";return
	state="won";assisted=g.profile.d.english or g.profile.d.immersion
	if first:
		g.profile.d.echoes.append(ANIMALS[index])
		g.storm.won_echo()
		g.checkpoint()
	g.sound("win")

func tick(dt:float,axis:float):
	if paused or state in ["intro","lost","won"]:return
	clock+=dt
	if index==0:
		if absf(axis)<=.18:release=false
		if release or rail>=0 or (braced and not dodged):axis=0
	walking=absf(axis)>.18
	wait=maxf(0,wait-dt);flash=maxf(0,flash-dt)
	if dash<=0 and absf(axis)>.18:heading=1 if axis>0 else -1
	var motion=axis*570*dt
	if dash>0:motion=heading*1370*minf(dt,dash)
	if rail>=0:
		hero=move_toward(hero,LANES[rail],dt*2450)
		if hero==LANES[rail]:
			rail=-1
			if queued:
				queued=false;action("hz_x");return
	else:hero=clampf(hero+motion,155,1125)
	if not ((lesson or queued) and state=="shot"):timer-=dt
	match state:
		"wind":
			if timer<=0:
				state="attack";limit=[.87,.23,.32][pattern];timer=limit
				threat=65 if sign_dir==1 else 1215
		"attack":
			var collision=false
			match pattern:
				0:
					threat=640-sign_dir*575*(2*maxf(timer,0)/limit-1)
					collision=absf(hero-threat)<61
				1:collision=absf(hero-mark)<138
				2:
					for n in range(5):
						if absf(hero-(200+n*220))<69:collision=true
			if collision and braced and not dodged:
				dash=.19;heading=-sign_dir;dodged=true
				g.sound("crit");g.pulse(.32,.45,.1)
			if collision and dash>0:dodged=true
			if collision and not dodged:
				var miss="Too soon. Wait for gold, then tap B." if early else "Missed the wave. Tap B on gold."
				hurt(miss if index==0 else "¡Te alcanzó!")
			elif timer<=0:open_shot()
		"shot":
			if not lesson and timer<=0:hurt("¡Se escapó!")
		"flight":
			if timer<=0:resolve()
		"break":
			if timer<=0:windup()
	dash=maxf(0,dash-dt)

func tracks(v):
	for i in range(4):
		if not available(i) or cleared(i):continue
		var path=TRACKS[i]
		for k in range(path.size()):
			var p=v.foot(path[k])
			if not v.in_view(p,60):continue
			var dest=v.foot(path[k+1] if k+1<path.size() else DENS[i])
			var heading_to=p.direction_to(dest)
			for side in [-1,1]:
				var step=p+side*(heading_to*10+heading_to.orthogonal()*6)
				v.draw_circle(step,8,Color("#0a1725bc"))
				v.draw_circle(step,4,COLORS[i])
				for toe in [-1,0,1]:v.draw_circle(step+heading_to*6+heading_to.orthogonal()*toe*4,1.65,COLORS[i])
		var center=v.foot(DENS[i])
		if v.in_view(center):
			for side in [-1,1]:
				v.draw_circle(center+Vector2(side*7,-12),6,INK)
				v.draw_circle(center+Vector2(side*7,-12),3,COLORS[i])

func rumor():
	for step in range(1,5):
		var i=(index+step)%4
		if available(i) and not cleared(i):return i
	return -1

func draw(u):
	var color=COLORS[index]
	var image=g.content.sprite("shopPets",ANIMALS[index])
	u.draw_texture_rect(u.scene_image("bg_street"),Rect2(0,0,1280,800),false,Color(.42,.49,.64))
	u.box(Rect2(60,156,1160,558),Color("#0c192cd8"),RED if flash>0 else color,22)
	u.box(Rect2(60,30,1160,111),INK,color,18)
	u.centered(NAMES[index],Rect2(70,40,292,46),25,color)
	u.centered(("Vida %d / 3"%hp)+("  +  Farol" if shield and state not in ["won","intro","lost"] else ""),Rect2(70,82,292,39),21,GOLD)
	u.centered("Ecos %d / %d"%[hits,4 if index==3 else 3],Rect2(1000,50,209,58),24,color)
	var attacking=state in ["wind","attack"]
	var aiming=state in ["shot","flight"]
	var label=cue() if aiming else message
	if index==0 and attacking:label=warning()
	if state in ["intro","won","lost"]:label="Huellas del barrio"
	u.centered(label,Rect2(355,39,636,47),29,Color.WHITE)
	var hint=""
	if aiming:hint=("X   "+ENGLISH[target] if assisted else "X   Lanzar")+"      LB   Repetir      Y   Pista"
	if aiming and lesson:
		hint="Move under the echo. X to throw.   ·   Y   Help"
		if assisted:hint=["izquierda = left","centro = middle","derecha = right"][target]+"    ·    X   Throw"
		if target==1:hint="El del centro = the one in the middle   ·   X"
		if index==0:
			if hits>=2:
				hint="Se fue = It went…   ·   Aim for the last word.   Y   Help"
				if assisted:hint="It went "+["left","down the middle","right"][target]+".   ·   X   Throw"
			elif target==1:hint="Por el centro = Down the middle   ·   X   Throw"
		if retry_line!="":hint=retry_line
	if attacking:
		hint=["B   Cruza la ola","Muévete","Busca un hueco"][pattern]
		if g.profile.d.english or lesson or (first and hits==0 and g.profile.d.immersion):
			hint=["Press B as the wave reaches you","Run out of the shadow","Stand between the feathers"][pattern]
	if index==0 and attacking:
		hint="Wave from the "+("left" if sign_dir==1 else "right")+". Wait for gold."
		if wave_help:hint="Cuidado = Watch out!   ·   "+("izquierda = left" if sign_dir==1 else "derecha = right")
		if early and wait>0:hint="Too early. Let go, then tap B on gold."
		if can_brace():hint="¡Ahora!   ·   B now!"
		if braced:hint="Wave caught!   ·   Get ready to steer."
	u.centered(hint,Rect2(355,82,636,34),20,GOLD if can_brace() else color)
	if state in ["wind","shot","attack"] and not (lesson and state=="shot"):u.meter(Rect2(372,118,602,8),maxf(timer,0),limit,RED if attacking else GOLD)
	if aiming:
		if riding or rail>=0:
			var guide="D-pad surf!    ←  Left       ↑  Middle       →  Right       X  Throw"
			if rail>=0:guide="Throw ready!" if queued else "X   Throw on landing"
			u.centered(guide,Rect2(166,155,948,43),23,GOLD)
			for i in range(5):
				u.draw_arc(Vector2(hero,633+i*5),48+i*9,.15,PI-.15,22,GOLD if i==0 else color,4,true)
		for i in range(3):
			var x=LANES[i]
			var ok=assisted and i==target
			var aligned=absf(hero-x)<=110
			u.draw_rect(Rect2(x-110,186,220,479),Color("#48e5cb34") if ok else Color("#fff5ae0f"))
			u.draw_line(Vector2(x-110,655),Vector2(x+110,655),color if aligned else Color("#748294"),5)
			var bob=0 if g.profile.d.reduce_motion else sin(clock*4+i)*6
			u.draw_arc(Vector2(x,276+bob),82,0,TAU,48,color if ok else Color("#718e9d"),3,true)
			u.image(image,Rect2(x-64,205+bob,128,148))
			if aiming and lesson and assisted:u.centered(["izquierda","centro","derecha"][i],Rect2(x-100,407,200,42),22,GOLD)
			if ok:u.centered("AQUÍ",Rect2(x-95,366,190,40),23,color)
		if bolt>0:
			var p=Vector2(shot,300+280*timer/bolt)
			u.draw_line(p,p+Vector2(0,74),color,7)
			u.draw_circle(p,13,GOLD)
		else:u.draw_dashed_line(Vector2(hero,549),Vector2(hero,363),color,2,9)
	else:
		var pos=Vector2(640,275)
		if not g.profile.d.reduce_motion and state=="attack":
			if pattern==0:pos.x=clampf(threat,155,1125)
			if pattern==1:pos=pos.lerp(Vector2(clampf(mark,155,1125),472),sin(PI*timer/limit))
			if pattern==2:pos.y-=sin(PI*timer/limit)*38
		if state=="break" and flash<=0:
			for i in range(12):
				var ray=Vector2.RIGHT.rotated(i*TAU/12)
				var reach=90 if g.profile.d.reduce_motion else 170-145*timer
				u.draw_line(pos+ray*reach,pos+ray*(reach+18),color,4)
		u.image(image,Rect2(pos-Vector2(79,90),Vector2(158,179)))
	if attacking:
		var active=state=="attack"
		var danger=Color("#f75458ad") if active else Color("#f754583e")
		if pattern==0:
			var x=threat if active else (96 if sign_dir>0 else 1184)
			if index==0:
				if can_brace():danger=GOLD
				if braced:danger=color
				var cue_text="Wait for gold" if not can_brace() else "B   NOW"
				if braced:cue_text="Ride!" if dodged else "Ready!"
				u.box(Rect2(hero-108,458,216,58),INK,danger,12)
				u.centered(cue_text,Rect2(hero-108,460,216,52),26,GOLD if can_brace() else Color.WHITE)
			u.draw_line(Vector2(92,606),Vector2(1188,606),danger,58)
			for i in range(5):
				var p=Vector2(x-sign_dir*i*12,606)
				var start=-PI/2 if sign_dir==1 else PI/2
				u.draw_arc(p,41-i*4,start,start+PI,22,color,6,true)
		else:
			for i in range(1 if pattern==1 else 5):
				var x=mark if pattern==1 else 200+i*220
				var radius=138 if pattern==1 else 69
				u.draw_rect(Rect2(x-radius,390,2*radius,267),danger)
				for j in range(-1,2):
					var p=Vector2(x+j*22,603 if active else 434)
					u.draw_line(p-Vector2(14,38),p+Vector2(2,18),RED,5,true)
	if state not in ["intro","lost","won"]:
		if dash>0 and not g.profile.d.reduce_motion:u.draw_line(Vector2(hero,608),Vector2(hero-heading*95,608),color,16)
		u.image(g.content.character("hero",0 if heading>0 else 3,int(clock*12)%4 if walking else 0,g.profile.d.fit),Rect2(hero-40,543,80,100))
		u.meter(Rect2(hero-41,666,82,9),1-wait/.64,1,color)
	if not paused and state not in ["intro","won","lost"]:
		if index==0:
			if attacking:u.footer([["B","Catch wave"],["LB","Repeat"],["Y","Meaning"],["≡","Pause"]])
			elif state=="shot":u.footer([["↔","Move"],["X","Throw"],["LB","Repeat"],["Y","Show me"],["≡","Pause"]])
			else:u.footer([["≡","Pause"]])
			return
		u.footer([["↔","Mover"],["B","Impulso"],["X","Lanzar"],["≡","Pausa"]]);return
	var title="¡Una emboscada!" if first else NAMES[index]
	var line="Esquiva el ataque. Ponte bajo el eco que escuches y lanza con X."
	var detail="Dodge first. Move under the named echo and press X. One shot per opening."
	var keys="A   Luchar       B   Salir"
	if route>=0:keys+="       X   Viajar a "+NAMES[route]
	if first and state=="intro" and g.storm.at(1) and (g.profile.d.immersion or g.profile.d.english):
		title="¡Una emboscada!   /   Ambush!"
		keys="A   Luchar / Fight       B   Salir / Leave before fighting"
		line=["La ola = wave   ·   B to dash through the wave.","La sombra = shadow   ·   Move out of the red shadow.","Las plumas = feathers   ·   Find a gap between them."][index]
		detail="In battle, line up with the echo and throw with X. Y shows you where."
	if index==0 and state=="intro":
		line="La ola = wave.   ¡Cuidado a la izquierda! = Watch out on the left!"
		detail="Wait for gold. ¡Ahora! means now. Tap B to catch the wave, then aim and throw with X."
		keys="A   Luchar / Fight       B   Salir / Leave"
		if route>=0:keys+="       X   Viajar a / Travel to "+NAMES[route]
	if paused:
		title="En pausa";line="A   Seguir       Y   Salir";detail="";keys=""
	elif state=="lost":
		title="Se perdió el rastro";line=message
		detail="Watch the red warning. After dodging, press Y to reveal the real echo."
		if index==0:detail="Wait for the gold B NOW signal. After the wave, Y reveals the real echo."
		keys="A   Reintentar / Retry       B   Volver / Return"
	elif state=="won":
		var missing=rumor()
		title="¡Senda abierta!" if first else "¡Otra victoria!"
		line=RUMORS[missing] if missing>=0 else "Cuatro refugios conectados. Tu impulso se recarga más rápido."
		detail=(RUMORS_EN[missing] if assisted else "") if missing>=0 else "All four linked. Outdoor bursts recharge faster."
		if missing<0 and not cleared(3):
			line="Hay otra senda. Sigue la historia para abrir el huerto."
			detail="Continue the story to open the orchard." if assisted else ""
		if first and g.storm.at(2):
			line="¡Una escama! El Blindado bloquea el paso a los techos."
			detail="Challenge El Blindado in the plaza." if assisted else ""
		keys="A   Volver      Y   English      ·      "+("Conecta dos refugios para viajar" if next_den(index)<0 else "A en el refugio y luego X para viajar")
		if assisted:
			keys="A   Back to town     ·     "+("Connect two shelters for fast travel." if next_den(index)<0 else "At a shelter press A, then X to travel.")
			if first and g.storm.at(2):
				title="¡Senda abierta!   /   Path open"
				detail="A scale! El Blindado is blocking the way to the rooftops. Challenge him in the plaza."
				keys="A   Return to town and follow the route to the plaza." if g.route_on else "A   Back to town. Press X there to show the route to the plaza."
		# Opened from the La Sombra board: no dens to link, and every exit goes back to the board.
		if from_board:
			title="¡Atrapaste la ola!" if first else "¡Otra ola!"
			line="El Ganso de Sal vuelve cuando quieras: LT en el tablero."
			detail="The Salt Goose comes back whenever you like: LT on the board." if assisted else ""
			keys="A   Volver al tablero      Y   English" if not assisted else "A   Back to the board"
	if from_board and not paused and state in ["intro","lost"]:keys=keys.replace("Salir / Leave","Tablero / Board").replace("Volver / Return","Tablero / Board")
	u.box(Rect2(90,372,1100,290),INK,color,19)
	u.centered(title,Rect2(106,395,1068,57),34,GOLD)
	u.centered(line,Rect2(106,466,1068,44),24,Color.WHITE)
	u.centered(detail,Rect2(106,514,1068,44),21,color)
	u.centered(keys,Rect2(106,591,1068,46),21,GOLD)
