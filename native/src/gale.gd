extends RefCounted

# The boss drives the player between shelters at half health or half respect.
const SPOTS=[Vector2(264,366),Vector2(1016,366),Vector2(264,620),Vector2(1016,620)]
const ITEMS=[
	["details","tree","el árbol","tree","v4_tree"],
	["interior","table","la mesa","table","v4_table"],
	["interior","chair","la silla","chair","v4_chair"],
	["details","window","la ventana","window","v4_window"]]
var d
var spent=false
var order=[]
var count=0
var destination=0
var guided=false
var repeat=false
var hint=""
var teaching=""
var previous=-1
var blocked=-1

func _init(duel):
	d=duel

func start():
	var g=d.g
	if spent or d.practice or not d.phase():return false
	if not (g.combat.get("rival",false) or (g.storm.at(7) and g.combat.story) or (g.storm.active() and not g.combat.trial and g.combat.encounter in ["huerto","sendero"])):return false
	spent=true
	count=0;previous=-1
	order=[0,1,2,3]
	for i in [3,2,1]:
		var j=d.rng.randi_range(0,i)
		var temp=order[i];order[i]=order[j];order[j]=temp
	d.boss=Vector2(640,470)
	d.state="gale";d.swing=0;d.riposte=0;d.stun=0;d.flash=0;d.text_time=0
	blow()
	return true

func blow():
	var g=d.g
	var options=[]
	for i in range(4):
		if i!=previous and d.hero.distance_to(SPOTS[i])>120:options.append(i)
	destination=options[d.rng.randi_range(0,options.size()-1)]
	previous=destination;blocked=-1
	var item=ITEMS[order[destination]]
	hint="¡Busca refugio donde está "+item[2]+"!"
	if g.combat.story or g.combat.get("rival",false):
		var decoy=ITEMS[(order[destination]+1)%4][2]
		hint="¡Evita "+decoy+"! Corre hacia "+item[2]+"."
	teaching=""
	if not g.combat.get("hunt",false):
		if count==0 and g.profile.d.hunts.is_empty():
			teaching="Busca = find. Run to "+item[2]+" ("+item[3]+") and press A."
			if hint.begins_with("¡Evita"):teaching="Evita = avoid the "+ITEMS[(order[destination]+1)%4][3]+". Corre hacia = run toward the "+item[3]+" and press A."
		elif count==1 and not g.profile.d.hunts.is_empty():
			var lesson=g.profile.d.hunts.back()
			var other=ITEMS[order[(destination+d.rng.randi_range(1,3))%4]][2]
			hint=[
				"¡Corre hacia "+item[2]+"!",
				"El refugio está junto a "+item[2]+".",
				"No está en "+other+", sino en "+item[2]+".",
				"¡Ve hacia "+item[2]+"! ¡Evita "+other+"!",
				"Antes estaba en "+other+". Hoy apareció en "+item[2]+".",
				"Ya cayó "+other+". Solo queda "+item[2]+".",
				"Quiero que busques "+item[2]+" y evites "+other+"."
			][lesson].replace(" a el árbol"," al árbol")
			teaching=["Corre hacia = run toward","Junto a = beside","No … sino = not … but","Evita = avoid","Antes = before. Hoy apareció = it appeared today.","Solo queda = only this one remains","Busques = look for. Evites = avoid."][lesson]
	guided=(count==0 and teaching!="") or g.profile.d.english or (g.profile.d.immersion and count==0 and not g.combat.story)
	repeat=false
	d.duration=5.2 if not g.combat.story else 4.4
	if g.profile.d.immersion and not g.combat.get("rival",false):d.duration+=3
	if teaching!="":d.duration+=3
	d.timer=d.duration
	d.dash=0;d.recharge=0
	if g.combat.get("hunt",false):g.hunt.tell(self)
	else:g.speak(hint)

func action(a):
	if a=="hz_y":guided=true
	elif a=="hz_lb":
		if d.g.combat.get("hunt",false):d.g.hunt.translated=not d.g.hunt.translated
		if not repeat:
			d.timer+=2;d.duration+=2;repeat=true
		d.g.speak(hint)
	elif a=="hz_a" and d.dash<=0:
		for i in range(SPOTS.size()):
			if i!=blocked and d.hero.distance_to(SPOTS[i])<=76:
				resolve();return

func resolve():
	if d.state!="gale":return
	var g=d.g;var c=g.combat
	var ok=d.hero.distance_to(SPOTS[destination])<=76
	if c.get("hunt",false):g.hunt.shelter(self,ok);return
	var item=ITEMS[order[destination]]
	var key=("last_" if c.story else "gust_")+item[4]
	if not c.get("rival",false) and key not in g.profile.d.wind_read:
		g.profile.d.wind_read.append(key)
		g.profile.remember(key,ok,guided,"combat",g.profile.memory.begin(g.profile.d))
		g.checkpoint()
	if not ok:
		c.mistakes=int(c.get("mistakes",0))+1
		for i in range(SPOTS.size()):
			if d.hero.distance_to(SPOTS[i])<=76:blocked=i
		c.hp=maxi(0,c.hp-c.damage);d.hits_taken+=1
		g.pulse(.55,.66,.12);g.sound("no")
		if c.hp<=0:
			if c.get("storm_turn",false):g.mode="combat";g.finish_turn()
			else:d.finish()
			return
		# The same shelter stays safe. Recovery help never earns unaided credit.
		d.timer=d.duration;guided=true;d.dash=0;d.recharge=0
		g.speak(hint);return
	count+=1;g.pulse(.12,.23,.08);g.sound("ok")
	if count<2:blow();return
	if c.get("storm_turn",false):
		d.state="ready";g.mode="combat";g.input_delay=.18;g.finish_turn();return
	d.state="recover";d.timer=1.5;d.dash=0;d.recharge=0
	d.boss=d.hero.move_toward(Vector2(640,470),112)
	d.committed="";d.riposte=1.4;d.safe=true;d.say("¡Ahora!")
	d.finish()

func draw(u):
	var g=d.g
	var color=d.JADE
	var progress=1-clampf(d.timer/d.duration,0,1)
	u.draw_rect(Rect2(44,212,1192,505),Color(.12,.5,.65,.12+progress*.2))
	if not g.profile.d.reduce_motion:
		for i in range(24):
			var p=Vector2(52+fposmod(d.clock*465+float(i*347),1100),244+i*19)
			u.draw_line(p,p+Vector2(77,-16),Color("#b1e6f64a"),3,true)
	for i in range(4):
		var p=SPOTS[i];var item=ITEMS[order[i]]
		var edge=color if guided and destination==i else d.GOLD
		u.draw_circle(p,76,Color("#091725bb"))
		u.draw_arc(p,76,0,TAU,56,edge,5 if d.hero.distance_to(p)<=76 else 2,true)
		u.image(g.content.sprite(item[0],item[1]),Rect2(p-Vector2(56,82),Vector2(112,95)))
		if guided or (g.combat.get("hunt",false) and count==0):
			u.box(Rect2(p.x-121,p.y+32,242,37),d.INK)
			u.centered(item[2]+"  /  "+item[3],Rect2(p.x-121,p.y+32,242,37),19,edge)
	if g.combat.get("rival",false):g.city.ray(u,Vector2(640,480),d.clock)
	else:u.image(u.scene_image(g.combat.art),Rect2(568,327,144,165))
	u.image(g.content.character("hero",0 if d.heading.x>=0 else 3,int(d.clock*12)%4 if d.moving else 0,g.profile.d.fit),Rect2(d.hero-Vector2(40,85),Vector2(80,98)))
	u.box(Rect2(173,145,934,55),d.INK,d.GOLD,12)
	u.centered(hint,Rect2(178,151,924,40),24,d.WHITE)
	if g.combat.get("hunt",false):
		u.box(Rect2(133,207,1014,42),d.INK)
		u.centered(g.hunt.meaning if g.hunt.translated else g.hunt.teacher if guided or count==0 else "Find shelter   ·   Y for the meaning",Rect2(135,209,1010,38),20,d.WHITE)
		u.box(Rect2(389,659,502,47),d.INK)
		u.centered("Move to the object and press A. No time limit.",Rect2(393,662,494,42),19,d.JADE)
		u.footer([["A","Shelter %d/2"%(count+1)],["B","Dash"],["Y","Help"],["LB","Translate"],["≡","Pause"]])
		return
	if teaching!="":
		u.centered(teaching,Rect2(205,218,870,36),20,d.WHITE)
	elif guided or g.profile.d.immersion:
		var note="Evita = avoid    ·    Corre hacia = run toward" if hint.begins_with("¡Evita") else "Busca refugio = take shelter    ·    donde está = where it is"
		u.centered(note,Rect2(302,214,676,40),20,d.WHITE)
	if not g.combat.get("storm_turn",false):u.meter(Rect2(318,207,644,10),d.timer,d.duration,d.RED if progress>.75 else color)
	var sub="Vendaval   %d / 2"%(count+1)
	if guided:sub+="   ·   "+ITEMS[order[destination]][3]
	if g.combat.get("storm_turn",false):sub+="   ·   Sin reloj"
	u.box(Rect2(454,536,372,55),d.INK,color,12)
	u.centered(sub,Rect2(460,542,360,42),22,color)
	u.footer([["A","Refugiarse"],["B","Esquivar"],["Y","Pista"],["LB","Repetir"],["≡","Pausa"]])
