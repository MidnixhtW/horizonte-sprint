extends RefCounted
# Small offline grammar. The player picks one of three reply cards (A, B, X); we
# store the outcome, never the pick. Nobody types or builds a line here.
const Pick=preload("res://src/pick.gd")
var g
var who=""
var turn=0
var draft=""
var previous=""
var prompt=""
var gloss=""
var repair=""
var options=[]
var tried=[]
var guided=false
var used=false
var plan=""
var misses=0
var errors=0
var assists=0
var asked=false
# A related recording models the construction. Never commit a pick or grant recall here.
const MODELS=[
	["¿Dónde está la carta?","Where is the letter?","está = is   ·   estaba = was   ·   Try asking where Camilo was."],
	["Primero la campana. Después el libro. Al final, el mapa.","First the bell. Then the book. Finally the map.","primero = first   ·   trajo = brought   ·   Who brought bread?"],
	["Había mucho viento.","It was very windy.","el viento = the wind   ·   rompió = broke   ·   la cuerda = the rope"],
	["Camilo estaba ayudando.","Camilo was helping.","rompió is one event. Use estaba + ayudando for what was happening then."],
	["Voy a trabajar.","I’m going to work.","Change trabajar to hablar to offer to speak. Vamos juntos = Let’s go together."],
	["¿Nos vemos a las tres y media?","Shall we meet at three thirty?","Keep nos vemos. Replace the time with en + the place you heard."]]
# Per turn: replies the speaker accepts, then near misses that mean something else.
# Turn 5 swaps plaza and mural when the plan is to speak to the neighbours.
const REPLIES=[
	[["¿Dónde estaba Camilo?"],["¿Dónde está el mercado?","Estaba en la puerta."]],
	[["Camilo trajo pan."],["Primero cayó el farol.","Camilo rompió la cuerda."]],
	[["Fue el viento."],["Fue Camilo.","Fue la campana."]],
	[["Camilo estaba ayudando."],["Camilo estaba dormido.","Camilo rompió la cuerda."]],
	[["Vamos juntos.","Voy a hablar con los vecinos."],["Voy a dormir."]],
	[["Nos vemos en la plaza."],["Nos vemos en el mural.","Nos vemos en el mercado."]]]
var modeling=false

func _init(game):
	g=game

func start(id):
	who=id;turn={"bell":0,"ruiz":2,"boone":4}[id]
	plan="";previous="";errors=0;assists=0;asked=g.profile.d.asked_at==g.profile.d.chapter
	g.mode="voices";g.toast_timer=0
	next()

func model():
	modeling=true;guided=true;mark_help()
	g.speak(MODELS[turn][0])

func deal():
	var right=REPLIES[turn][0];var wrong=REPLIES[turn][1]
	if turn==5 and plan!="juntos":
		right=["Nos vemos en el mural."];wrong=["Nos vemos en la plaza.","Nos vemos en el mercado."]
	options=Pick.deal(right+wrong);tried=[]

func next():
	modeling=false
	var d=g.profile.d
	var rows=[
		["Estaba en la puerta cuando oí el golpe. ¿Qué quieres saber?","I heard a crash. Ask about Camilo or the lantern."],
		["Camilo me trajo pan. Después cayó el farol. ¿Qué pasó primero?","He brought bread. Then the lantern fell. What came first?"],
		["Dicen que fue Camilo. ¿Qué rompió la cuerda?","They blame Camilo. What broke the rope?"],
		["Entonces fue el viento. ¿Y qué hacía Camilo?","So it was the wind. What was Camilo doing?"],
		[("El guardián vino en paz. " if d.outcome=="peace" else "Andrés me contó que ganaste. ")+"Amor, ¿prendemos el farol juntos o vas a hablar con los vecinos?","Will we light it together or will you speak to the neighbors?"],
		["",""]]
	if turn==1 and "donde" in previous:rows[1]=["Estaba conmigo. Primero me trajo pan. Después cayó el farol. ¿Qué pasó primero?","He was with me. First he brought me bread. Then the lantern fell. What happened first?"]
	if turn==5:
		var joint=plan=="juntos"
		rows[5]=["Listo. Llevo la vela a la plaza. ¿Dónde nos vemos?" if joint else "Voy a reunir a todos en el mural. ¿Dónde nos vemos?","I'll bring the candle to the square. Where do we meet?" if joint else "I'll gather everyone at the mural. Where do we meet?"]
	prompt=rows[turn][0];gloss=rows[turn][1];repair=""
	draft="";misses=0
	deal()
	guided=d.english or d.spanish<0 or (d.immersion and d.spanish<2)
	used=guided or (d.voice_help & (1<<turn))!=0
	if used:mark_help()
	if guided:model()
	else:g.speak(prompt)

func clean(s):
	var result=""
	for ch in s.to_lower():
		if ch in "¿?¡!.,;:":ch=" "
		result+=ch
	for pair in ["áa","ée","íi","óo","úu"]:result=result.replace(pair[0],pair[1])
	return " ".join(result.split(" ",false))

func matches_line(s,opts):
	for prefix in ["","pues ","bueno ","creo que ","amor ","padre ","si ","yo creo que ","mira ","abuela ","abuelita ","mi amor ","dale ","listo ","de acuerdo ","oye ","claro ","por favor "]:
		for opt in opts:
			if s==prefix+opt or s==prefix+opt+" por favor":return true
	return false

func accepts(s):
	match turn:
		0:return matches_line(s,["que paso","que paso con el farol","donde estaba camilo","que hizo camilo","que paso con camilo","donde estaba camilo cuando cayo el farol","que le paso al farol","que hacia camilo","que vio","que viste","que fue lo que paso","que escuchaste","viste a camilo","vio a camilo","me puede decir que paso","me puedes decir que paso","que paso con la cuerda","donde se encontraba camilo"])
		1:return matches_line(s,["camilo trajo pan","camilo llego","primero llego camilo","llego camilo","primero camilo trajo pan","camilo trajo el pan","camilo te trajo pan","camilo trajo pan primero","camilo llego primero","camilo llego antes","camilo trajo pan antes de que cayera el farol","primero camilo llego","camilo trajo pan antes","camilo vino con pan","primero vino camilo","primero camilo vino con el pan","camilo vino primero","camilo te trajo el pan","camilo le trajo pan","primero camilo te trajo pan","primero el pan","camilo llego con el pan","primero llego camilo con el pan"])
		2:return matches_line(s,["el viento","fue el viento","la rompio el viento","el viento rompio la cuerda","el viento la rompio","la cuerda se rompio por el viento","fue culpa del viento","fue el viento el que rompio la cuerda","el viento rompio la cuerda del farol","fue el viento no camilo","la cuerda se rompio con el viento","un viento fuerte","el viento fuerte","fue por el viento","el viento fuerte rompio la cuerda","la rompio el viento fuerte","no fue camilo fue el viento"])
		3:return matches_line(s,["camilo ayudaba","camilo estaba ayudando","estaba ayudando","camilo nos ayudo","camilo ayudo","camilo estaba recogiendo las mesas","recogia las mesas","camilo recogia las mesas","estaba recogiendo las mesas","camilo estaba ayudando a recoger las mesas","camilo nos estaba ayudando","estaba ayudando a recoger las mesas","camilo ayudaba a recoger las mesas"])
		4:
			if matches_line(s,["juntos","prendamoslo juntos","encendamoslo juntos","lo encendemos juntos","vamos a encenderlo juntos","vamos a prenderlo juntos","quiero prender el farol contigo","prendamoslo","vamos juntos","vamos a encender el farol","vamos a encender el farol juntos","quiero encender el farol contigo","quiero encender el farol","prendamos el farol juntos","encendamos el farol juntos","lo prendemos juntos","prendemos el farol juntos","vamos a prender el farol juntos","quiero que lo prendamos juntos"]):plan="juntos"
			elif matches_line(s,["hablo yo","yo hablo","quiero hablar con todos","yo quiero hablar con los vecinos","voy a hablar","yo voy a hablar","voy a hablar con los vecinos","voy a hablar con todos","voy a hablar ante todos","quiero hablar con los vecinos","quiero hablar","yo hablo con los vecinos","hablare con los vecinos","voy a hablar yo","yo voy a hablar con los vecinos"]):plan="valor"
			return plan!=""
		5:
			for suffix in [" a las ocho"," a las siete"," a las seis"," esta noche"," mas tarde"," despues"," al anochecer"]:
				if s.ends_with(suffix):s=s.trim_suffix(suffix);break
			for prefix in ["","nos vemos ","nos encontramos ","te espero ","te veo ","vamos a vernos ","nos reunimos ","nos vemos alla "]:
				if matches_line(s,[prefix+"en la plaza",prefix+"junto a la plaza"] if plan=="juntos" else [prefix+"en el mural",prefix+"junto al mural",prefix+"al lado del mural","nos vemos frente al mural"]):return true
	return false

func mark_help():
	used=true
	var d=g.profile.d
	if (d.voice_help & (1<<turn))==0:
		d.voice_help|=1<<turn
		g.checkpoint()

func clarify():
	guided=true;asked=true
	g.profile.d.asked_at=g.profile.d.chapter
	mark_help();g.checkpoint()
	repair=["Pregúntame por Camilo.  ·  dónde = where, estaba = was","Primero vino Camilo.  ·  trajo = brought, pan = bread","Piensa en la tormenta.  ·  viento = wind, rompió = broke","Piensa en las mesas.  ·  estaba = was, ayudando = helping","juntos = together   ·   voy a = I'm going to   ·   hablar = speak","nos vemos = see you   ·   en = at   ·   plaza = square, mural = mural"][turn]
	g.speak(prompt)

func pick(i):
	if g.mode!="voices" or i<0 or i>=options.size() or i in tried:return
	draft=options[i]
	var before=misses
	submit()
	if misses>before:tried.append(i)

func submit():
	if g.mode!="voices" or g.profile.d.chapter!={"bell":5,"ruiz":6,"boone":8}[who]:return
	var s=clean(draft)
	if s=="" or not accepts(s):
		misses+=1;errors+=1;mark_help()
		repair="No te entendí. ¿Me lo dices de otra forma?    ·    Y   Ayuda"
		if misses>=2:clarify()
		g.sound("no");return
	var d=g.profile.d
	if used:assists+=1
	previous=s;g.sound("ok")
	if turn%2==0:
		turn+=1;next();return
	d.supported+=assists;d.written+=2-assists
	# A clean pair, unasked, steps the help down a little. A miss never moves it.
	d.spanish=clampi(d.spanish+(1 if errors==0 and not asked else 0),-2,3)
	g.close_overlay()
	match turn:
		1:
			if d.chapter==5 and not d.clues.has(who):
				d.clues.append(who);g.reward(8,10)
				if d.clues.size()>=3:g.progress(12,20)
		3:
			if d.chapter==6 and not g.storm.guard_needed():
				g.progress(15,20)
				g.speak("El viento rompió la cuerda. Camilo estaba ayudando.")
				g.announce("El viento rompió la cuerda. Camilo estaba ayudando.",5,"The wind broke the rope. Camilo was helping.")
		5:
			if d.chapter==8:
				d.relay={"stage":0,"plan":plan}
				g.relay.start()
	g.checkpoint()

# B is the middle card here; ≡ leaves the conversation.
func action(a):
	if a=="hz_menu":g.close_overlay();return
	var n=Pick.slot(a)
	if n>=0:pick(n);return
	match a:
		"hz_lb":
			if g.content.voices.has(prompt) or (g.profile.d.settings.get("tts",false) and not g.tts_voice.is_empty()):
				modeling=false;g.speak(prompt)
			else:model()
		"hz_prev":model()
		"hz_y":clarify()

func draw(u):
	u.box(Rect2(66,68,1148,580),u.DARK,u.GOLD,24)
	u.image(g.content.character(who,0,0),Rect2(102,99,94,140))
	u.heading({"bell":"Abuela Carmen","ruiz":"Padre Juan","boone":"Emily"}[who],Vector2(228,93),31)
	u.paragraph(prompt,Vector2(228,143),928,25,u.LIGHT,3)
	if guided:u.centered(gloss,Rect2(103,235,1074,36),20,u.MUTE)
	Pick.draw(u,options,Rect2(108,284,1064,132),u.GREEN,tried,22)
	var tip="Elige tu respuesta.   ·   ¿Puedes repetir? = Y   Ayuda / Help"
	u.centered(MODELS[turn][2] if guided and repair=="" else (repair if repair!="" else tip),Rect2(98,432,1084,42),20,u.GOLD)
	if modeling:
		u.centered(MODELS[turn][0]+"   /   "+MODELS[turn][1],Rect2(87,490,1106,36),20,u.GREEN)
	u.footer([[Pick.keys(options.size()),"Responder"],["Y","Ayuda","hz_y"],["LT","Ejemplo","hz_prev"],["LB","Escuchar","hz_lb"],["≡","Salir","hz_menu"]])
