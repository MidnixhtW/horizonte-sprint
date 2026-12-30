extends RefCounted
# Keep arena and rooftop coordinates separate from the saved outdoor position.
const GATE=Vector2(22,23)
const ROOFS=[Vector2(22,21),Vector2(22,14),Vector2(17,24),Vector2(8,24)]
const POSTS=[Vector2(292,309),Vector2(988,309),Vector2(292,618),Vector2(988,618)]
const MID=Vector2(640,465)
const ES=["Arriba a la izquierda","Arriba a la derecha","Abajo a la izquierda","Abajo a la derecha"]
const EN=["Top left","Top right","Bottom left","Bottom right"]
const HOLD=.42
const GOLD=Color("#ffcf70")
const MINT=Color("#6bf5cb")
const RED=Color("#ff815c")
const INK=Color("#091d26ef")
var g
var rng=RandomNumberGenerator.new()
var state="ready"
var paused=false
var hero=MID
var boss=MID
var aim=MID
var heading=Vector2.RIGHT
var dash_dir=Vector2.RIGHT
var dash=0.0
var guard=0.0
var cooldown=0.0
var target=0
var hits=0
var health=3
var timer=0.0
var limit=0.0
var charge=0.0
var elapsed=0.0
var guided=false
var result=""
var dodged=false
var route_from=Vector2.ZERO
var route_to=Vector2.ZERO
var flight=0.0
var moving=false
var veteran=false
var market_row=0
var example=false
var repeated=false
var last_clue=""
var last_parry=false

func clue()->String:
	if not veteran and hits<2:return ES[target]
	var side="a la izquierda" if target%2==0 else "a la derecha"
	var place="del mercado" if (target>>1)==market_row else "del café"
	return ("Ve "+side+" "+place) if veteran else ("El farol "+side+" "+place)

var perfect=0
var ignored=-1
var retreat=MID

func _init(game):
	g=game

func points()->Array:
	var a=[{"kind":"plaza","id":"calle","name":"El Blindado  ·  Duelo" if not g.profile.d.roofs else "El Blindado  ·  Revancha","p":GATE}]
	if g.profile.d.roofs:
		for i in range(ROOFS.size()):
			a.append({"kind":"roof","id":str(i),"name":"Saltar los techos  ·  "+["Mercado","Plaza","Oeste","Este"][i],"p":ROOFS[i]})
	return a

func leap(index:int):
	if not g.profile.d.roofs or g.mode!="world" or not g.room_id.is_empty():return
	if index<0 or index>=ROOFS.size() or g.pos.distance_to(ROOFS[index])>=1.7:return
	route_to=ROOFS[index ^ 1]
	if g.blocked(Vector2i(route_to)):
		g.announce("Hay alguien al otro lado.");return
	route_from=g.pos;flight=0;g.burst_left=0;g.mode="roof";g.moving=false
	g.sound("ok")
	if g.profile.d.reduce_motion:fly(1)

func fly(dt):
	flight=minf(1,flight+dt/.69)
	if flight<1:return
	if not g.blocked(Vector2i(route_to)):g.pos=route_to
	g.pet_pos=g.pos;g.close_overlay();g.refresh_route();g.context=g.nearest()
	g.pulse(.22,.37,.08);g.checkpoint()

func airborne()->Vector2:
	return route_from.lerp(route_to,flight)

func begin():
	g.mode="plaza";g.burst_left=0;g.toast_timer=0;g.input_delay=.15
	state="ready";paused=false;hero=Vector2(640,641);boss=MID
	hits=0;health=3;elapsed=0;perfect=0;moving=false
	dash=0;guard=0;cooldown=0;heading=Vector2.RIGHT
	veteran=g.profile.d.roofs
	market_row=rng.randi_range(0,1)
	example=false
	g.play_music("battle")

func leave():
	g.close_overlay();g.play_music("town");g.checkpoint()

func next_attack():
	var old=target
	target=rng.randi_range(0,3)
	if elapsed>0 and target==old:target=(old+rng.randi_range(1,3))%4
	state="hunt";aim=hero;charge=0;dodged=false
	ignored=-1
	for i in range(4):
		if hero.distance_to(POSTS[i])<=64 and target!=i:ignored=i
	limit=(3.4 if veteran else 4.25)-hits*.28
	timer=limit;repeated=false
	guided=g.profile.d.english or (not veteran and hits==0 and g.profile.d.immersion)
	cooldown=0;guard=0;dash=0
	g.speak(clue())

func action(a):
	if paused:
		if a=="hz_y":leave()
		elif a in ["hz_b","hz_menu","hz_a"]:paused=false
		return
	if state in ["won","lost","ready"]:
		if state=="won" and a=="hz_x":example=true;return
		if a=="hz_b" or (a=="hz_a" and state=="won"):leave()
		elif a=="hz_a":
			if state=="lost":begin()
			next_attack()
		return
	if a=="hz_menu":paused=true;return
	if a=="hz_y" and state=="hunt":guided=true;return
	if a=="hz_lb" and state=="hunt":
		if not repeated:
			timer+=2;limit+=2;repeated=true
		g.speak(clue());return
	if cooldown>0 or state not in ["hunt","lock","rush"]:return
	if a=="hz_b":
		var axis=Input.get_vector("hz_left","hz_right","hz_up","hz_down")
		dash_dir=axis.normalized() if axis.length()>.2 else heading
		dash=.16;cooldown=.58;g.pulse(.1,.18,.06)
	elif a=="hz_x":
		guard=.22;cooldown=.78;g.pulse(.15,.22,.07)

func settle(success:bool,parry=false):
	if state!="rush":return
	retreat=boss;state="return";timer=.85
	if success:
		last_clue=ES[target].to_lower();last_parry=parry
		hits+=1;perfect+=int(parry)
		result="¡Desvío!" if parry else "¡Olé!"
		g.sound("hit");g.pulse(.32,.52,.11)
		if hits>=3:
			state="won";g.profile.d.roofs=true
			if g.profile.d.plaza_best<=0 or elapsed<g.profile.d.plaza_best:g.profile.d.plaza_best=elapsed
			g.sound("win");g.checkpoint()
	else:
		health-=1
		result="¡Te alcanzó!" if aim.distance_to(POSTS[target])<=64 else "Era el otro farol · "+ES[target]
		g.sound("no");g.pulse(.52,.69,.16)
		if health<=0:state="lost"

func tick(dt:float,axis:Vector2):
	if paused or state not in ["hunt","lock","rush","return"]:return
	elapsed+=dt;timer-=dt
	moving=axis.length()>.18
	if moving:heading=axis.normalized()
	var delta=axis*365*dt
	if dash>0:delta=dash_dir*1250*minf(dt,dash)
	elif guard>0:delta=Vector2.ZERO
	hero=(hero+delta).clamp(Vector2(91,245),Vector2(1189,684))
	match state:
		"hunt":
			aim=hero
			# Any post can bait a charge. Only the one named in the clue breaks the seal.
			var inside=false
			if ignored>=0 and hero.distance_to(POSTS[ignored])>64:ignored=-1
			for i in range(4):
				if i!=ignored and hero.distance_to(POSTS[i])<=64:inside=true
			charge=minf(HOLD,charge+dt) if inside else 0.0
			if charge>=HOLD or timer<=0:
				state="lock";timer=(.49 if veteran else .68)-hits*.07
				g.pulse(.2,.27,.08)
		"lock":
			if timer<=0:
				state="rush";limit=maxf(.16,MID.distance_to(aim)/1390);timer=limit
		"rush":
			var before=boss
			boss=MID.lerp(aim,clampf(1-timer/limit,0,1))
			var aligned=aim.distance_to(POSTS[target])<=64
			if Geometry2D.get_closest_point_to_segment(hero,before,boss).distance_to(hero)<47:
				if guard>0:settle(aligned,true)
				elif dash>0:dodged=true
				elif not dodged:settle(false)
			if state=="rush" and timer<=0:settle(aligned)
		"return":
			boss=retreat.lerp(MID,clampf(1-timer/.85,0,1))
			if timer<=0:next_attack()
	dash=maxf(0,dash-dt);guard=maxf(0,guard-dt);cooldown=maxf(0,cooldown-dt)

func draw(u):
	var bg=u.scene_image("bg_plaza")
	if bg:u.draw_texture_rect(bg,Rect2(0,0,1280,800),false,Color(.54,.61,.7))
	else:u.draw_rect(Rect2(0,0,1280,800),INK)
	u.box(Rect2(40,176,1200,548),Color("#0a252dda"),Color("#a47646"),25)
	for i in range(1,12):
		u.draw_line(Vector2(48+i*98,180),Vector2(48+i*98,720),Color("#ffe3b410"),2)
	for i in range(1,6):
		u.draw_line(Vector2(44,178+i*90),Vector2(1236,178+i*90),Color("#ffe3b410"),2)
	u.box(Rect2(40,24,1200,132),INK,GOLD,15)
	u.txt("EL BLINDADO",Vector2(70,49),24,GOLD)
	u.txt("Vida   %d / 3"%health,Vector2(70,93),21,RED)
	u.centered("Sellos   %d / 3"%hits,Rect2(982,44,230,39),23,MINT)
	u.centered("%.1f s"%elapsed,Rect2(982,86,230,37),20,GOLD)
	var cue=clue()
	var sub=(EN[target] if guided else "Y   Pista") + "      LB   ¿Puedes repetir?"
	if state=="lock":
		cue="¡Sal de ahí!"
		sub="B   Esquiva     /     X   Desvía al contacto"
	if state=="rush":cue="¡Ahora!";sub="X"
	if state=="return":cue=result;sub=""
	if state in ["ready","lost","won"]:cue="Los cuatro faroles";sub=""
	u.centered(cue,Rect2(287,35,706,50),31,Color.WHITE)
	u.centered(sub,Rect2(287,88,706,35),20,MINT)
	if state in ["hunt","lock","rush"]:
		u.meter(Rect2(309,130,662,12),maxf(timer,0),limit if state!="lock" else (.49 if veteran else .68)-hits*.07,GOLD)
		var line_color=Color("#ff795744") if state!="hunt" else Color("#f9e8b117")
		if aim.distance_to(MID)>1:u.draw_line(MID,aim,line_color,94)
		u.draw_arc(aim,47,0,TAU,40,RED if state!="hunt" else GOLD,3,true)
	for row in range(2):
		var y=POSTS[row*2].y
		var market=row==market_row
		u.image(g.content.sprite("exterior","market" if market else "cafe"),Rect2(581,y-60,118,96))
		u.centered("MERCADO" if market else "CAFÉ",Rect2(536,y+32,208,32),19,GOLD)
	for i in range(4):
		var p=POSTS[i]
		var hint=guided and i==target and state=="hunt"
		u.draw_circle(p,64,Color("#297761aa") if hint else Color("#54432daa"))
		u.draw_arc(p,64,0,TAU,48,MINT if hint else GOLD,5 if hint else 2,true)
		if state=="hunt" and hero.distance_to(p)<=64 and charge>0:
			u.draw_arc(p,69,-PI/2,-PI/2+TAU*charge/HOLD,40,MINT,6,true)
		u.image(g.content.sprite("shopGear","lantern"),Rect2(p-Vector2(21,36),Vector2(42,60)))
		if hint:u.centered("AQUÍ",Rect2(p.x-60,p.y-103,120,34),19,MINT)
	u.draw_circle(boss,34,Color("#050e17ba"))
	u.image(u.scene_image("g3"),Rect2(boss-Vector2(70,117),Vector2(140,139)))
	u.draw_circle(hero,21,Color("#071113a6"))
	if dash>0 and not g.profile.d.reduce_motion:u.draw_line(hero,hero-dash_dir*90,MINT,12)
	u.image(g.content.character("hero",0 if heading.x>=0 else 3,int(elapsed*12)%4 if moving else 0,g.profile.d.fit),Rect2(hero-Vector2(36,88),Vector2(72,94)))
	if guard>0:u.draw_arc(hero-Vector2(0,30),52,0,TAU,40,MINT,6,true)
	u.meter(Rect2(hero.x-39,hero.y+9,78,10),1-cooldown/.78,1,MINT)
	u.footer([["B","Esquivar"],["X","Desviar"],["Y","Pista"],["≡","Pausa"]])
	if not paused and state not in ["ready","won","lost"]:return
	var title="El Blindado"
	var line="Pisa el círculo que te nombren. Cuando se ponga rojo, sal con B."
	var detail="Stand on the named ring. Dodge on red or press X just before impact."
	var keys="A   Empezar       B   Volver"
	if paused:
		title="En pausa";line="A   Seguir      Y   Salir";detail="";keys=""
	elif state=="won":
		title="¡Se abrieron los techos!" if not veteran else "¡Otra victoria!"
		line="Dos atajos y un segundo impulso con RB." if not veteran else "Desvíos · %d"%perfect
		detail="Double burst with RB. Look for green arrows near the plaza." if not veteran else "%.2f s    ·    Récord %.2f s"%[elapsed,g.profile.d.plaza_best]
		keys="A   Volver al barrio       X   Ejemplo"
		if example:
			line="El farol estaba "+last_clue+". Yo "+("desvié el golpe." if last_parry else "esquivé el ataque.")
			detail="Tell it again in your own words. What did you do first?"
		else:
			line+="   ¿Cómo ganaste?"
	elif state=="lost":
		title="Otra vez";line="Espera dentro del círculo hasta que se marque en rojo."
		detail="Wait for red. Dodge sideways across the line or parry just before impact."
		keys="A   Reintentar       B   Salir"
	u.box(Rect2(156,292,968,223),INK,GOLD,18)
	u.centered(title,Rect2(179,313,922,48),34,GOLD)
	u.centered(line,Rect2(179,375,922,34),23,Color.WHITE)
	u.centered(detail,Rect2(179,418,922,30),20,MINT)
	u.centered(keys,Rect2(179,458,922,36),20,GOLD)
