extends RefCounted
# Continuous combat shares equipment and settlement with the campaign.
const FLOOR=Rect2(94,270,1092,402)
const GOLD=Color("#ffcf70")
const JADE=Color("#86efd0")
const RED=Color("#ff835c")
const WHITE=Color("#fff6df")
const INK=Color("#102323ee")
var g
var gale=preload("res://src/gale.gd").new(self)
var spear=false
var practice=false
var festival_run=false
var order=[0,1,2]
var remaining=24
var truces=0

func begin_run():
	if g.mode!="festival" or g.profile.d.chapter!=9 or g.profile.d.promise=="":return
	begin(true,true)

func brave()->bool:
	return festival_run and g.profile.d.promise=="valor"

var enraged=false
var wave=0
var traits=[]
var state="ready"
var hero=Vector2.ZERO
var boss=Vector2.ZERO
var aim=Vector2.ZERO
var start=Vector2.ZERO
var heading=Vector2.RIGHT
var dash_dir=Vector2.RIGHT
var timer=0.0
var duration=1.0
var attack=""
var clock=0.0
var dash=0.0
var recharge=0.0
var swing=0.0
var riposte=0.0
var stagger=0.0
var combo=0
var pause=false
var message=""
var text_time=0.0
var strikes=0
var last=""
var rng=RandomNumberGenerator.new()
var moving=false
var stun=0.0
var pushed=Vector2.ZERO
var safe=false
var committed=""
var dash_from=Vector2.ZERO
var line_dir=Vector2.RIGHT
var perfects=0
var hits_taken=0
var elapsed=0.0
var retries=0
var trail=Vector2.ZERO
var flash=0.0
func _init(game):
	g=game
func begin(training=false,festival=false):
	festival_run=festival
	remaining=24;truces=0
	order=[0,1,2]
	if festival_run:
		for i in [2,1]:
			var j=rng.randi_range(0,i)
			var tmp=order[i];order[i]=order[j];order[j]=tmp
	practice=training;spear=false
	perfects=0;hits_taken=0;elapsed=0;retries=0
	traits=[]
	wave=0
	if not practice:
		if g.combat.get("rival",false):
			traits.append("vida" if g.profile.d.promise=="juntos" else "eco")
		if g.profile.d.roof_power!="":traits.append(g.profile.d.roof_power)
		for id in g.profile.d.expedition_badges:
			var perk={"barrio":"brisa","huerto":"vida","sendero":"eco","costa":"fuego"}.get(id,"")
			if perk!="" and not traits.has(perk):traits.append(perk)
	reset()
func reset():
	gale.spent=false
	if practice:
		var rival=order[wave]
		var life=[26,40,58][wave]
		g.combat={"name":["El Vigía","La Marea","El Guardián"][rival],"art":"g"+str(rival+1),"enemy":life,"max_enemy":life,"damage":4+wave,"max_hp":24,"hp":remaining,"respect":0,"respect_goal":6+wave*2,"finished":false,"impact":0.0}
	else:
		g.combat.storm_turn=false
		g.combat.hp=g.combat.max_hp
		g.combat.enemy=g.combat.max_enemy
		g.combat.finished=false
		g.combat.respect=0
		g.combat.discipline=0
	g.mode="duel";g.toast_timer=0;g.input_delay=.14;g.play_music("battle")
	committed="";enraged=false;stun=0;pushed=Vector2.ZERO;flash=0;safe=false
	hero=Vector2(340,490);boss=Vector2(476 if g.combat.art=="g2" else 920,490);heading=Vector2.RIGHT
	state="ready";timer=0;pause=false;clock=0;strikes=0;combo=0;last=""
	dash=0;recharge=0;swing=0;riposte=0;stagger=0;text_time=0;moving=false;attack=""
func exit():
	var hunting=g.combat.get("hunt",false)
	g.combat={};g.close_overlay();g.play_music("town")
	if hunting:g.checkpoint()
	elif festival_run:
		festival_run=false;g.open_journal()
	elif practice:g.mode="title"
	else:g.checkpoint()
func say(s):
	message=s;text_time=1.05
func action(a):
	if pause:
		if a=="hz_y":exit()
		elif a in ["hz_b","hz_menu","hz_a"]:pause=false
		return
	if state in ["lost","won"]:
		if g.combat.get("hunt",false) and state=="won" and a=="hz_y":
			exit();g.hunt.level=(g.hunt.level+1)%g.hunt.LESSONS.size();g.hunt.start();return
		if g.combat.get("hunt",false) and state=="won" and a=="hz_x":
			g.hunt.reveal=true;g.speak(g.hunt.model);return
		if a=="hz_a" and state=="lost":
			if g.combat.get("hunt",false):g.hunt.restart();return
			if festival_run:begin(true,true)
			else:
				if not practice:
					g.city.tune(g.combat);g.combat.mistakes=0
				retries+=1;reset()
		elif a in ["hz_a","hz_b"]:exit()
		return
	if a=="hz_menu":pause=true;return
	if state=="perk":
		if a in ["hz_a","hz_x"]:
			traits.append([["brisa","fuego"],["vida","eco"]][wave][int(a=="hz_x")])
			if festival_run:
				remaining=mini(24,g.combat.hp+(0 if brave() else 6))
			wave+=1;reset()
		return
	if state=="ready":
		if a=="hz_x" and not practice:
			spear=not spear;g.sound("ok");return
		if a=="hz_b":
			if practice:exit()
			else:
				g.combat.storm_turn=g.storm.active() or g.combat.get("rival",false)
				g.mode="combat";g.input_delay=.15
		elif a=="hz_a":telegraph()
		return
	if state=="gale" and a!="hz_b":gale.action(a);return
	if stun>0:return
	if a=="hz_b" and recharge<=0:
		var direct=Input.get_vector("hz_left","hz_right","hz_up","hz_down")
		dash_from=hero
		dash_dir=direct.normalized() if direct.length()>.2 else heading
		dash=.17;recharge=.49 if "brisa" in traits else .78
		g.pulse(.1,.15,.08)
	if a=="hz_y" and committed=="" and safe and state=="recover" and hero.distance_to(boss)<200 and timer>.08:
		committed="talk"
		var earned=2+int(g.profile.bonus("calm"))+int(riposte>0)+int(brave() and riposte>0)
		riposte=0
		g.combat.respect+=earned
		say("Te escucha. +%d respeto"%earned);g.sound("ok");timer=.05;finish()
	if a in ["hz_x","hz_a"] and committed!="talk" and swing<=0 and dash<=0:
		var strong=a=="hz_x"
		swing=.54 if strong else .25
		var distance=hero.distance_to(boss)
		var counter=riposte>0
		var reach=220 if counter else (150 if strong else 121)
		if spear:
			reach+=68;swing+=.12
		if distance>reach:
			combo=0;return
		var damage=(6 if strong else 3)+int(g.profile.bonus("attack"))
		if spear:
			damage+=3 if distance>142 or counter else -1
		if counter:
			if brave():damage+=4
			damage+=9 if "fuego" in traits else 5
			riposte=0
			if "vida" in traits:g.combat.hp=mini(g.combat.max_hp,g.combat.hp+3)
		combo+=1
		if combo%3==0:damage+=5 if "eco" in traits else 2
		if (state!="recover" or not safe) and not counter:
			combo=0;g.sound("no");say("Bloqueado");return
		committed="strike"
		if g.combat.get("hunt",false) and strikes==0:timer=.05
		g.combat.enemy=maxi(0,g.combat.enemy-damage)
		g.sound("hit");g.pulse(.22,.51,.09);stagger=.13
		say(("¡Contraataque! " if counter else "Golpe ×%d  "%combo)+"−%d"%damage)
		finish()
func finish():
	var c=g.combat
	if c.finished:return
	if c.hp<=0:
		if not practice:g.city.evaluate(c)
		state="lost";c.finished=true;return
	if state=="gale" or gale.start():return
	if c.enemy>0 and c.respect<c.respect_goal:return
	c.finished=true
	if practice:
		if c.get("hunt",false):
			state="won";g.hunt.win()
		else:state="perk" if wave<2 else "won"
		if festival_run:
			truces+=int(c.respect>=c.respect_goal)
			if state=="won" and elapsed>0:
				var d=g.profile.d
				if d.luz_best<=0 or elapsed<d.luz_best:d.luz_best=elapsed
				g.checkpoint()
		g.sound("win")
	else:
		state="won";g.settle_victory()
func phase():
	return g.combat.enemy*2<=g.combat.max_enemy or g.combat.respect*2>=g.combat.respect_goal
func telegraph():
	var options=["charge","sweep","feint"]
	if strikes==0:attack=["charge","sweep","feint"][clampi(int(g.combat.art.right(1))-1,0,2)]
	else:
		options.erase(last)
		attack=options[rng.randi_range(0,options.size()-1)]
		if hero.distance_to(boss)>350 and attack=="sweep":attack="charge"
	if g.combat.get("rival",false):
		attack=["charge","sweep","feint","charge","feint","sweep"][strikes%6]
	last=attack;strikes+=1
	start=boss
	line_dir=boss.direction_to(hero)
	if line_dir==Vector2.ZERO:line_dir=Vector2.RIGHT
	aim=hero
	riposte=0
	committed=""
	state="warn"
	duration=(.82 if phase() else 1.16)+(.38 if attack=="feint" else 0.0)
	duration-=.075*int(g.combat.get("pace",0))
	timer=duration
	if phase() and not enraged:
		enraged=true
		g.speak("¡Ahora sí me puse serio!")
func separate(minimum:float):
	var normal=(boss-hero).normalized()
	if normal==Vector2.ZERO:normal=Vector2.RIGHT if hero.x<640 else Vector2.LEFT
	if boss.distance_to(hero)>=minimum:return
	boss=(hero+normal*minimum).clamp(FLOOR.position,FLOOR.end)
	if boss.distance_to(hero)<minimum-1:
		boss=(hero-normal*minimum).clamp(FLOOR.position,FLOOR.end)
func perfect_dodge()->bool:
	if dash<=0 or hero.distance_to(boss)>220:return false
	match attack:
		"charge":return absf(dash_dir.dot(line_dir))<.61 and absf((hero-dash_from).cross(line_dir))>4
		"sweep":return dash_from.distance_to(start)<=185
		"feint":return dash_dir.dot(line_dir)<-.55
	return false

func tick(dt:float,axis:Vector2):
	if pause or state not in ["warn","recover","pursue","gale"]:return
	clock+=dt;elapsed+=dt
	if state!="gale" or not (g.combat.get("storm_turn",false) or g.combat.get("hunt",false)):timer-=dt
	for key in ["swing","recharge","riposte","stagger","text_time","stun","flash"]:
		set(key,maxf(0,get(key)-dt))
	moving=axis.length()>.16
	if moving:heading=axis.normalized()
	var motion=axis*305.0*(1+g.profile.bonus("speed"))*dt
	if dash>0:motion=dash_dir*1110*minf(dt,dash)
	if stun>0:motion=pushed*dt*stun*9
	hero=(hero+motion).clamp(FLOOR.position,FLOOR.end)
	if state=="gale":
		if gale.blocked>=0 and hero.distance_to(gale.SPOTS[gale.blocked])>76:gale.blocked=-1
		dash=maxf(0,dash-dt)
		if timer<=0:gale.resolve()
		return
	if state=="pursue":
		boss=boss.move_toward(hero,(295 if phase() else 218)*dt)
		if timer<=0 or boss.distance_to(hero)<120:telegraph()
	elif state=="warn":
		if attack=="feint":
			if timer>.45:aim=hero
			if dash<=0 and hero.distance_to(boss)>1:line_dir=boss.direction_to(hero)
		if timer<=0:
			var caught=hero.distance_to(boss)<182 if attack=="sweep" else Geometry2D.get_closest_point_to_segment(hero,start,aim).distance_to(hero)<63
			trail=boss;flash=.18
			if attack!="sweep":boss=aim
			separate(92)
			safe=not caught or dash>0
			if caught and dash<=0:
				g.combat.mistakes=int(g.combat.get("mistakes",0))+1
				hits_taken+=1;stun=.36;pushed=(hero-boss).normalized()*320
				g.combat.hp=maxi(0,g.combat.hp-g.combat.damage);combo=0
				g.pulse(.7,.8,.2);g.sound("hit");say("−%d PV"%g.combat.damage)
			elif perfect_dodge():
				perfects+=1
				riposte=1.05;recharge=0;g.sound("ok");say("¡Perfecto!")
				g.combat.discipline=int(g.combat.get("discipline",0))+1
			if g.combat.get("rival",false) and strikes%2==1 and g.combat.hp>0:
				telegraph();timer+=.25;duration+=.25
				say("¡Otro golpe!");return
			state="recover";timer=(.84 if phase() else 1.18) if safe else .36
			finish()
	elif timer<=0:state="pursue";timer=1.45
	if dash<=0 and state!="warn":separate(66)
	dash=maxf(0,dash-dt)
func draw(u):
	var c=g.combat
	var bg=u.scene_image("bg_spire")
	if bg:u.draw_texture_rect(bg,Rect2(0,0,1280,800),false,Color(.73,.78,.8))
	u.box(Rect2(41,209,1198,513),Color("#11241bc0"),Color("#997953"),24)
	for i in range(1,8):
		u.draw_line(Vector2(61,213+i*62),Vector2(1219,213+i*62),Color("#efd29314"),1)
	for i in range(14):
		u.draw_line(Vector2(210+i*66,212),Vector2(60+i*89,718),Color("#efd29314"),1)
	u.box(Rect2(41,26,1198,112),INK,Color("#89714c"),16)
	u.txt("Tú   %d / %d"%[c.hp,c.max_hp],Vector2(72,43),22,WHITE)
	u.meter(Rect2(72,83,340,16),c.hp,c.max_hp,JADE)
	u.meter(Rect2(72,106,340,7),1-recharge/(.49 if "brisa" in traits else .78),1,GOLD)
	u.centered("La Sombra" if c.get("hunt",false) else "Ronda %d / 3"%(wave+1) if practice else "Duelo",Rect2(420,35,440,40),26,GOLD)
	u.centered("Respeto %d / %d"%[c.respect,c.respect_goal],Rect2(420,77,440,36),20,WHITE)
	u.paragraph(c.name,Vector2(863,44),357,22,GOLD,1)
	u.meter(Rect2(864,84,340,18),c.enemy,c.max_enemy,RED)
	if state=="gale" and not pause:gale.draw(u);return
	if state=="warn":
		if attack=="sweep":
			u.draw_circle(boss,182,Color("#ed704137"))
			u.draw_arc(boss,182,0,TAU,64,RED,3,true)
			u.draw_arc(boss,182*clampf(1-timer/duration,0,1),0,TAU,64,GOLD,4,true)
		else:
			u.draw_line(start,aim,Color("#ff6d483d"),126)
			u.draw_circle(aim,63,Color("#ff6d483d"))
			u.draw_arc(aim,63,0,TAU,48,RED,3,true)
			u.draw_line(start,start.lerp(aim,clampf(1-timer/duration,0,1)),GOLD,6)
	var cue={"charge":"¡A un lado!","sweep":"¡Salta con B!","feint":"¡Espera!" if timer>.45 else "¡Hacia mí!"}.get(attack,"")
	if state=="warn":
		if attack=="charge":
			for side in [-1,1]:
				var arrow=line_dir.orthogonal()*side
				var tip=hero+arrow*74
				u.draw_line(hero+arrow*26,tip,JADE,5)
				for offset in [-1,1]:u.draw_line(tip,tip-arrow*15+line_dir*offset*11,JADE,4)
		elif attack=="feint" and timer<=.45:
			u.draw_line(hero,hero-line_dir*48,JADE,6)
		if g.profile.d.english or g.profile.d.immersion or c.get("hunt",false):
			cue+="   ·   "+{"charge":"Dodge sideways","sweep":"Dodge as the ring fills","feint":"Wait" if timer>.45 else "Dash toward me"}[attack]
		u.meter(Rect2(322,195,636,9),duration-timer,duration,GOLD if timer>.17 else JADE)
	if state=="recover":
		cue="¡Ahora!   X atacar   /   Y hablar" if safe else "¡Cuidado!"
		if safe and hero.distance_to(boss)>200:cue="¡Acércate!"
		if safe and riposte>0:cue="¡Ahora!   X contraataque   /   Y hablar"
		if committed=="strike":cue="¡Sigue!   A / X"
		if committed=="talk":cue="Te escucha."
	if flash>0 and not g.profile.d.reduce_motion:
		if attack=="sweep":u.draw_arc(boss,182,0,TAU,48,GOLD,7,true)
		else:u.draw_line(trail,boss,Color(1,.7,.32,flash*3),42)
	if c.get("hunt",false) and state=="recover" and safe and hero.distance_to(boss)<=200 and committed=="":cue="¡Ahora!   X  Counter   /   Y  Talk"
	if c.get("hunt",false) and state=="warn":cue="B   "+cue
	if state=="pursue":cue="Prepárate"
	u.box(Rect2(319,146,642,52),INK,Color.TRANSPARENT,12)
	u.centered(cue,Rect2(319,146,642,52),25,GOLD)
	if text_time>0:
		u.box(Rect2(966,146,273,52),INK,Color.TRANSPARENT,12)
		u.centered(message,Rect2(966,146,273,52),19,JADE)
	for p in [boss,hero]:u.draw_circle(p,25,Color("#050b0980"))
	if c.get("rival",false):g.city.ray(u,boss,clock,stagger>0)
	else:u.image(u.scene_image(c.art),Rect2(boss-Vector2(73,143),Vector2(146,159)),Color(1,.47,.34) if stagger>0 else Color.WHITE)
	if dash>0 and not g.profile.d.reduce_motion:
		u.draw_line(hero-dash_dir*100,hero,Color("#78eec594"),18)
	var lift=sin(PI*dash/.17)*33 if dash>0 and attack=="sweep" and not g.profile.d.reduce_motion else 0.0
	u.image(g.content.character("hero",0 if heading.x>0 else 3,int(clock*11)%4 if moving else 0,g.profile.d.fit),Rect2(hero-Vector2(40,94+lift),Vector2(80,100)))
	if swing>.08:
		var ang=(boss-hero).angle()
		if spear:
			var tip=hero+Vector2.from_angle(ang)*185
			u.draw_line(hero,tip,GOLD,5,true);u.draw_circle(tip,8,JADE)
		else:u.draw_arc(hero-Vector2(0,30),86,ang-1.3,ang+1.3,24,GOLD,6,true)
	if riposte>0:u.draw_arc(hero,39,0,TAU,36,JADE,4,true)
	if state in ["warn","pursue","recover"] and not pause:
		u.footer([["A","Golpe"],["X","Fuerte"],["B","Esquivar"],["Y","Hablar"],["≡","Pausa"]])
		return
	var title="El duelo"
	var info="Esquiva el rojo con B. Luego ataca con X o habla con Y."
	var hint="A   Empezar            B   Volver" if practice else "A   Tiempo real            B   Por turnos"
	if g.profile.d.english or g.profile.d.immersion:
		info="Dodge red with B. Hit X or talk with Y during the opening."
		if not practice:hint="A   Live duel       B   Turn-based"
	if not traits.is_empty() and state=="ready":
		title="Duelo  ·  "+", ".join(traits).capitalize()
	if not practice and state=="ready":
		title+=("  ·  Ritmo %+.0f"%c.pace) if c.has("pace") else ""
		title+=("  ·  X  Lanza  (+alcance)" if spear else "  ·  X  Sable  (+velocidad)")
		if c.get("rival",false):
			info="Esquiva dos golpes. " + ("Emily te cura al contraatacar." if g.profile.d.promise=="juntos" else "El barrio te anima. Cada tercer golpe es más fuerte.")
			if g.profile.d.english or g.profile.d.immersion:
				info="Dodge twice. " + ("Emily heals you on counters." if g.profile.d.promise=="juntos" else "The crowd boosts every third hit.")
	if festival_run and state=="ready":
		title="La última luz   ·   "+c.name
		info="Una vida para tres duelos. "+("Valor · Mejora tus contraataques y tu voz." if brave() else "Juntos · Recupera 6 PV entre duelos.")
		if g.profile.d.english or g.profile.d.immersion:
			info="One life. Dodge with B, then X to strike or Y to talk. Defeat resets the run."
	if pause:
		title="En pausa";info="El combate se reinicia si sales.";hint="A   Seguir            Y   Salir"
	elif state=="perk":
		title="Elige una mejora"
		info="A   Brisa: esquiva más a menudo      X   Fuego: mejor contraataque" if wave==0 else "A   Cura 3 PV al contraatacar      X   Más daño cada tercer golpe"
		hint="La mejora dura hasta el final de la prueba."
		if festival_run:
			hint="Siguiente duelo · %d / 24 PV"%mini(24,c.hp+(0 if brave() else 6))
			if g.profile.d.english or g.profile.d.immersion:
				info="A   Faster dodge recharge       X   Stronger counterattack" if wave==0 else "A   Heal 3 HP on counters       X   More damage every third hit"
	elif state=="lost":
		title="¡Otra vez!";info="Esquiva justo antes del golpe. Busca el círculo verde.";hint="A   Reintentar            B   Salir"
	elif state=="won":
		title="¡Ganaste su respeto!" if c.respect>=c.respect_goal else "¡Victoria!"
		info="%.1f s   ·   %d esquivas perfectas   ·   %d golpes recibidos   ·   %d reintentos"%[elapsed,perfects,hits_taken,retries]
		hint="A   Continuar"
		if festival_run:
			title=["Los tres cayeron","Un guardián se unió a la fiesta","Dos guardianes se unieron a la fiesta","Cuatro voces bajo el farol"][truces]
			hint="A   Bitácora    ·    Récord %.1f s"%g.profile.d.luz_best
	if c.get("hunt",false) and state=="won" and not pause:
		title="Say it aloud, then compare"
		info=g.hunt.model if g.hunt.reveal else g.hunt.report
		hint="X   Compare      Y   Next hunt      A   Back to town"
	if festival_run and state=="lost" and not pause:hint="A   Desde el primer duelo       B   Bitácora"
	u.box(Rect2(174,289,932,208),INK,GOLD,18)
	u.centered(title,Rect2(180,307,920,50),33,GOLD)
	u.centered(info,Rect2(180,371,920,44),21,WHITE)
	u.centered(hint,Rect2(180,433,920,38),20,JADE)
