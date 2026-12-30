extends RefCounted

# One device, two roles. A guide sees the destination. Only the runner can search.
const PLACES=[
	["exterior","cafe","el café","café"],["exterior","church","la iglesia","church"],
	["exterior","market","el mercado","market"],["exterior","house","la casa","house"],
	["details","fountain","la fuente","fountain"],["details","palm","la palmera","palm tree"],
	["interior","cart","el carrito","cart"],["interior","bench","el banco","bench"],
	["interior","barrel","el barril","barrel"],["interior","bell","la campana","bell"],
	["details","tree","el árbol","tree"],["interior","table","la mesa","table"]]
const STEP=[Vector2i.LEFT,Vector2i.RIGHT,Vector2i.UP,Vector2i.DOWN]
const SIDE=["a la izquierda","a la derecha","arriba","abajo"]
const EN=["left","right","up","down"]
const PETS=["cat","dog","parakeet"]
const ANIMAL=["el gato","el perro","el perico"]
const MISSION=["Busca la llave","Abre la jaula","Llega al refugio"]
const GOAL=["Find the key","Open the cage","Reach shelter"]
const CALLS=["Claro. ¿Dónde la encontraste?","¿Y ahora qué, sobrino?","¿Cómo les fue? ¿Todo bien?"]
const SUPPORT=["Say where you found the key.","Tell your uncle what you will do next.","Tell the story, including one problem and how you solved it."]
const INK=Color("#081e2af7")
const JADE=Color("#7af8d4")
const GOLD=Color("#ffd178")
const WHITE=Color("#fff9e7")
const MUTED=Color("#b5cbc8")
var g
var rng=RandomNumberGenerator.new()
var board=[]
var route=[]
var origin=Vector2i(1,1)
var hero=origin
var leg=0
var chances=3
var pet=0
var duo=false
var state="intro"
var guide=1
var extra=false
var english=false
var example=false
var review=false
var missed=[]
var clue=""
var listen=false

func prompt():
	g.speak(CALLS[leg])
	listen=not g.profile.d.immersion and not g.profile.d.english and g.profile.d.voice and g.voice!=null and g.voice.playing and g.content.voices.has(CALLS[leg])

func follow_up():
	if example:
		if leg==0:return "La encontré en "+place(route[0].dest)[2]+"."
		if leg==1:return "Ahora voy a llevar al "+ANIMAL[pet].substr(3)+" al refugio. ¿Usted viene conmigo?"
		return recap()
	return "Escucha…   RT   Ver texto" if listen else CALLS[leg]

func reply_input(a):
	if a=="hz_lb":g.speak(CALLS[leg])
	elif a=="hz_next":listen=false
	elif a=="hz_y":english=not english;listen=false
	elif a=="hz_x":example=not example;listen=false



func _init(game):
	g=game

func open():
	g.mode="radio";state="intro";pet=0;g.toast_timer=0;g.input_delay=.16
	english=g.profile.d.immersion or g.profile.d.english

func inside(p):
	return p.x>=0 and p.x<4 and p.y>=0 and p.y<3

func place(p):
	return PLACES[board[p.y*4+p.x]]

func start(pair):
	duo=pair;guide=1;leg=0;chances=3;hero=origin
	pet=rng.randi_range(0,2)
	board=range(12)
	for i in range(11,0,-1):
		var j=rng.randi_range(0,i)
		var tmp=board[i];board[i]=board[j];board[j]=tmp
	route=[]
	var last=origin
	for k in range(3):
		var options=[]
		for y in range(3):
			for x in range(4):
				var p=Vector2i(x,y)
				if p==origin or last.distance_squared_to(p)<2 or route.any(func(r):return r.dest==p):continue
				for direction in range(4):
					var anchor=p-STEP[direction]
					if inside(anchor):options.append({"dest":p,"anchor":anchor,"dir":direction})
		var row=options[rng.randi_range(0,options.size()-1)]
		route.append(row);last=row.dest
	prepare()

func relative(row):
	var ref=place(row.anchor)[2]
	var link="del "+ref.substr(3) if ref.begins_with("el ") else "de "+ref
	return ["a la izquierda ","a la derecha ","justo encima ","justo debajo "][row.dir]+link

func directions(row):
	var src=place(row.anchor)[2]
	if leg==0:return "La llave está "+relative(row)+"."
	if leg==1:return "Desde "+src+", avanza una casilla "+SIDE[row.dir]+"."
	return "El refugio queda "+relative(row)+". ¡No te quedes en "+src+"!"

func prepare():
	g.input_delay=.2
	extra=false;example=false;review=false;missed=[]
	english=g.profile.d.english or (g.profile.d.immersion and leg==0)
	clue=directions(route[leg])
	state="guide" if duo else "run"
	if not duo:g.speak(clue)

func repair():
	var r=route[leg]
	if duo and review:
		for step in range(1,4):
			var direction=(r.dir+step)%4
			var anchor=r.dest-STEP[direction]
			if inside(anchor):return "Está "+relative({"dir":direction,"anchor":anchor})+"."
	var diff=r.dest-r.anchor
	if diff.x!=0:return "En la misma fila que "+place(r.anchor)[2]+", una casilla "+SIDE[r.dir]+"."
	return "En la misma columna que "+place(r.anchor)[2]+", una casilla más "+SIDE[r.dir]+"."

func hint():
	var r=route[leg]
	return "From the "+place(r.anchor)[3]+", move one square "+EN[r.dir]+"."

func recap():
	return "Encontré la llave en "+place(route[0].dest)[2]+". Luego abrí la jaula en "+place(route[1].dest)[2]+". Al final llegamos "+article(place(route[2].dest)[2])+"."

func article(name):
	return "al "+name.substr(3) if name.begins_with("el ") else "a "+name

func inspect():
	if state!="run":return
	if hero!=route[leg].dest:
		if hero in missed:return
		missed.append(hero);chances-=1;g.sound("no");g.pulse(.15,.23,.12)
		if chances==0:state="lost";example=false
		return
	g.sound("ok");g.pulse(.12,.19,.09)
	g.input_delay=.22;example=false;english=g.profile.d.english;prompt()
	if leg==2:
		state="won";example=false;english=g.profile.d.english;g.sound("win")
	else:
		state="found";example=false

func action(a):
	if a=="hz_b":
		g.family.open();return
	if state=="intro":
		if a in ["hz_a","hz_x"]:start(a=="hz_x")
		return
	if state in ["won","lost"]:
		if a=="hz_a":start(duo)
		elif state=="won":reply_input(a)
		elif a=="hz_y":english=not english
		elif a=="hz_x":example=not example
		return
	if state=="found":
		if a=="hz_a":
			leg+=1;guide=3-guide;prepare()
		else:reply_input(a)
		return
	if state=="guide":
		if a=="hz_x":example=not example
		elif a=="hz_y":english=not english
		elif a=="hz_a":state="pass";example=false;english=false;g.input_delay=.28
		return
	if state=="pass":
		if a=="hz_a":state="run";g.input_delay=.25
		return
	if state=="ask":
		if a=="hz_a":state="guide";review=true;english=false;g.input_delay=.25
		return
	if state!="run":return
	if a=="hz_a":inspect();return
	if a=="hz_lb":
		if duo:
			state="ask";g.input_delay=.25
			g.speak("Perdón, ¿me lo repite más despacio?")
		elif not g.profile.d.voice or g.tts_voice.is_empty() or not g.profile.d.settings.get("tts",false):
			extra=not extra
			g.speak("Perdón, ¿me lo repite más despacio?")
		else:g.speak(repair() if extra else clue)
		return
	if a=="hz_y":
		english=not english;return
	if a=="hz_x" and not duo:
		extra=not extra;g.speak(repair() if extra else clue);return
	var dir=["hz_left","hz_right","hz_up","hz_down"].find(a)
	if dir>=0 and inside(hero+STEP[dir]):hero+=STEP[dir]

func draw(u):
	u.draw_texture_rect(u.scene_image("bg_street"),Rect2(0,0,1280,800),false,Color(.32,.45,.54))
	u.box(Rect2(42,33,1196,96),INK,GOLD,17)
	u.txt("RADIO   /   CARTAGENA",Vector2(74,65),24,GOLD)
	u.centered("Se fue la luz",Rect2(385,48,510,57),34,WHITE)
	if state!="intro":u.centered("Señal   %d / 3"%chances,Rect2(934,54,254,46),23,JADE)
	if state in ["intro","pass","ask","won","lost"]:
		draw_card(u);return
	var r=route[leg]
	for y in range(3):
		for x in range(4):
			var p=Vector2i(x,y);var item=place(p)
			var pos=Vector2(46+x*193,152+y*187)
			var selected=p==hero
			var secret=state=="guide" and p==r.dest
			var color=GOLD if secret else (JADE if selected else Color("#63868a"))
			u.box(Rect2(pos,Vector2(182,175)),Color("#66492a") if secret else (Color("#15534e") if selected else INK),color,14)
			u.image(g.content.sprite(item[0],item[1]),Rect2(pos+Vector2(19,17),Vector2(144,105)))
			u.centered(item[2],Rect2(pos+Vector2(2,129),Vector2(178,40)),20,WHITE)
			if selected:u.image(g.content.character("hero",1,0,g.profile.d.fit),Rect2(pos+Vector2(6,45),Vector2(60,86)))
			if secret or p in missed:
				u.draw_circle(pos+Vector2(153,27),20,color)
				u.centered("!" if secret else "×",Rect2(pos+Vector2(133,6),Vector2(40,40)),27,INK)
	u.box(Rect2(834,152,405,549),INK,JADE,15)
	var title="Guía %d"%guide if state=="guide" else ("Jugador %d"%(3-guide) if duo else "Radio")
	u.centered(title+"   ·   %d / 3"%(leg+1),Rect2(845,169,383,40),22,JADE)
	u.centered((["¡Tienes la llave!","¡Jaula abierta!"][leg] if state=="found" else MISSION[leg]),Rect2(846,220,381,46),27,GOLD)
	var body=clue if not extra else repair()
	var help=GOAL[leg]+". "+hint() if english else ""
	var tip="¿Me lo repite más despacio?" if leg==0 else "¿Me lo dices de otra forma?"
	var keys=[["↔ ↕","Mover"],["A","Buscar","hz_a"],["X","Otra pista","hz_x"],["LB","Repetir","hz_lb"],["Y","English","hz_y"],["B","Salir","hz_b"]]
	if state=="guide":
		body="Describe el lugar dorado sin decir su nombre."
		if review:body="Dilo de otra forma. Usa otro lugar como referencia."
		if example:body=repair() if review else clue
		help="Describe the gold square in Spanish without naming it. Hide the map before passing." if english else ""
		tip="A   Oculta el mapa antes de pasar el control."
		keys=[["A","Ocultar","hz_a"],["X","Ejemplo","hz_x"],["Y","English","hz_y"],["B","Salir","hz_b"]]
	elif duo:
		body="Sigue las indicaciones de tu compañero. Pregunta si tienes dudas."
		help="Follow your partner. Ask them to clarify with LB." if english else ""
		keys.remove_at(2);keys[2][1]="Aclarar"
	else:
		if missed.size()>0:tip="Ahí no está. Pide otra pista con X."
		if not g.profile.d.voice or g.tts_voice.is_empty() or not g.profile.d.settings.get("tts",false):keys[3][1]="Aclarar"
	if state=="found":
		body=follow_up()
		help=SUPPORT[leg] if english else "Contesta en voz alta antes de ver el ejemplo."
		tip="Ahora tú das las pistas." if duo else "Responde con tus palabras."
		keys=reply_keys("Seguir")
	u.paragraph(body,Vector2(858,286),354,24,WHITE,5)
	u.paragraph(help,Vector2(858,463),354,18,MUTED,4)
	u.paragraph(tip,Vector2(858,597),354,20,GOLD,3)
	u.footer(keys)

func reply_keys(label):
	return [["A",label,"hz_a"],["LB","Repetir","hz_lb"],["RT","Texto","hz_next"],["X","Ejemplo","hz_x"],["Y","English","hz_y"],["B","Salir","hz_b"]]

func draw_card(u):
	u.box(Rect2(106,172,1068,501),INK,GOLD,22)
	var title="Rescate a oscuras"
	var line="Busca la llave, abre la jaula y lleva al animal al refugio. Tres fallos cortan la señal."
	var detail="Move to a landmark and press A to search. Solo, follow the radio. With a partner, take turns giving directions in Spanish on one device."
	var keys=[["A","Solo","hz_a"],["X","Dos personas","hz_x"],["B","Volver","hz_b"]]
	if state in ["pass","ask"]:
		var player=guide if state=="ask" else 3-guide
		title="Jugador %d"%player
		line="¿Me lo explicas de otra forma?" if state=="ask" else "¿Dónde busco? Dame una pista."
		detail="Pass the device to player %d. Only that player should press A."%player
		keys=[["A","Ver mapa","hz_a"],["B","Salir","hz_b"]]
	if state in ["won","lost"]:
		title="¡A salvo!" if state=="won" else "Se perdió la señal"
		line=follow_up()
		detail=SUPPORT[2] if english else "Cuéntalo sin mirar el mapa. ¿Qué pasó primero y cómo terminó el rescate? Tu voz no se graba ni se evalúa."
		if state=="lost":
			line="La señal se cortó. ¿Dónde debías buscar?"
			detail=hint() if english else "Inténtalo con otro mapa."
			if example:line=clue+" Era "+place(route[leg].dest)[2]+"."
		keys=reply_keys("Otro mapa") if state=="won" else [["A","Otro mapa","hz_a"],["X","Ejemplo","hz_x"],["Y","English","hz_y"],["B","Volver","hz_b"]]
	u.image(g.content.sprite("shopPets",PETS[pet]),Rect2(135,270,223,240))
	u.centered(ANIMAL[pet],Rect2(135,525,223,40),23,JADE)
	u.centered(title,Rect2(392,214,735,60),35,GOLD)
	u.paragraph(line,Vector2(403,317),702,25,WHITE,5)
	u.paragraph(detail,Vector2(403,497),702,20,MUTED,5)
	u.footer(keys)
