extends RefCounted
# A separate record of supported and unaided replies. The player picks one of three
# reply cards; nobody types or builds a line. Never save the pick.
const NAMES={"rivera":"Andrés","boone":"Emily","marsh":"Doña Rosa","vega":"Camilo","bell":"Abuela Carmen","ruiz":"Padre Juan"}
const Pick=preload("res://src/pick.gd")
# After a reply: what to do next, Spanish first. The last call asks for a retelling.
const FOLLOW=[["Dilo otra vez sin mirar. Cambia un detalle para hacerlo tuyo.","Say it again without looking. Change one detail to make it yours."],["Cuéntale a alguien lo que pasó. Que te cambie un detalle, y contesta sin mirar.","Tell someone what happened. Have them change a detail. Reply without looking."]]
var g
var rows=[]
var index=0
var phase=""
var revisit=false
var scene={}
var lesson={}
var draft=""
var options=[]
var tried=[]
var hint=false
var line=""
var prior=""
var result=""
var from_title=false
var attempts=0
var accepted=false
var spoken=false
var extra=false
var notice=0.0

func _init(game):
	g=game

static func restore(raw):
	var out={"next":0,"calls":{},"support":[],"boost":false,"intro":false}
	if not raw is Dictionary:return out
	for k in ["boost","intro"]:out[k]=raw.get(k) is bool and raw[k]
	var n=raw.get("next",0)
	if n is int or n is float:out.next=clampi(int(n),0,29)
	var history=raw.get("calls",{})
	var hints=raw.get("support",[])
	for i in range(30):
		var id=str(i)
		if hints is Array:
			for tag in [id+"a",id+"b"]:
				if tag in hints:out.support.append(tag)
		if not history is Dictionary:continue
		var v=history.get(id,{})
		if not v is Dictionary or v.get("first","") not in ["guided","written"]:continue
		var day=v.get("day",1)
		if day is int or day is float:
			out.calls[id]={"day":clampi(int(day),1,100000000),"first":v.first,"later":v.get("later","") if v.get("later","") in ["guided","written"] else ""}
	return out

func due(i):
	var d=g.profile.d
	var row=d.air.calls.get(str(i),{})
	return not row.is_empty() and row.later=="" and d.day>row.day

func recommend():
	var air=g.profile.d.air
	for n in range(30):
		var i=posmod(air.next+n,30)
		if due(i):return i
	for n in range(30):
		var i=posmod(air.next+n,30)
		if not air.calls.has(str(i)):return i
	return air.next

func open(initial=false):
	if rows.size()!=30:return
	from_title=initial
	notice=0;g.mode="coast";g.toast_timer=0;g.input_delay=.12
	g.profile.d.air.intro=true
	select_call(recommend())
	g.checkpoint()

func nearby(u):
	if notice<=0 or g.toast_timer>0 or g.room_id!="" or not g.job.is_empty() or rows.size()!=30:return
	var d=g.profile.d
	# The old lantern-story step notice is retired: the HUD objective is the board's «Sigue» move.
	var i=recommend()
	var active=rows[i]
	var who=active.scenes[int(due(i))].who
	var y0=notice_top()
	u.box(Rect2(834,y0,423,98),u.DEEP,u.GREEN,13)
	u.centered("Radio Bahía   ·   "+NAMES[who],Rect2(840,y0+6,411,38),20,u.GOLD)
	u.centered(active.skill+"   ·   Y, LT, then X",Rect2(840,y0+42,411,43),18,u.LIGHT)

func notice_top()->int:
	if g.get("orders")==null:return 116
	return 198 if g.has_method("incoming_call") and not g.incoming_call().is_empty() else 156

func select_call(i):
	index=posmod(i,30)
	lesson=rows[index]
	revisit=due(index) or g.profile.d.air.calls.get(str(index),{}).get("later","")!=""
	scene=lesson.scenes[int(revisit)]
	phase="tune";extra=false;draft="";prior="";line="";hint=false;attempts=0;accepted=false;options=[];tried=[]
	if g.voice:g.voice.stop();g.voice_end=-1;g.if_music_volume()
	if g.profile.d.settings.get("tts",false) and not g.test_mode:DisplayServer.tts_stop()

	if index==0:listen(scene.line)

func example():
	return "Todo bien, gracias a Dios. ¿Y usted?" if index==0 and revisit else lesson.example

func translation():
	return "All good, thank God. And you?" if index==0 and revisit else lesson.en

func tag():
	return str(index)+("b" if revisit else "a")

func listen(text):
	spoken=g.profile.d.voice and (g.content.voices.has(text) or (g.profile.d.settings.get("tts",false) and g.tts_voice!=""))
	g.speak(text)

func assist():
	hint=true
	var flags=g.profile.d.air.support
	if not tag() in flags:
		flags.append(tag());g.checkpoint()

# Three reply cards: the caller's answer and two the caller would not accept (the
# other register on call 0, else replies from other calls of the same round).
func deal():
	var cards=[str(scene.answers[0])]
	if index==0:cards.append("Muy bien, gracias. ¿Y tú?" if revisit else "No estoy bien. ¿Y tú?")
	var others=range(rows.size()).filter(func(j):return j!=index)
	others.shuffle()
	for j in others:
		if cards.size()>=3:break
		var other=str(rows[j].scenes[int(revisit)].answers[0])
		if not other in cards and not accept(other):cards.append(other)
	options=Pick.deal(cards.map(func(c):return nice(c)));tried=[]

# Cards read as lines: a capital first letter (after ¿ or ¡). The check ignores case.
func nice(s:String)->String:
	var at=1 if s.begins_with("¿") or s.begins_with("¡") else 0
	return s if s.length()<=at else s.substr(0,at)+s.substr(at,1).to_upper()+s.substr(at+1)

func start(helped):
	phase="call";draft="";prior="";attempts=0;line=""
	deal()
	if helped:assist()
	listen(scene.line)

func pick(i):
	if phase!="call" or accepted or i<0 or i>=options.size() or i in tried:return
	draft=options[i]
	submit()
	if not accepted:tried.append(i)

const CALLED={"marsh":["doña rosa"],"bell":["abuela carmen","abuela"],"ruiz":["padre juan","padre"],"boone":["emily","mi amor","amor"],"rivera":["andres","mi llave"],"vega":["camilo","mi llave"]}
# Forgive a missing ñ and the name of the person you are talking to.
func plain(text):
	return g.voices.clean(text).replace("ñ","n")

func accept(text):
	if match_reply(plain(text)):return true
	for name in CALLED.get(scene.who,[]):
		var bare=(" "+plain(text)+" ").replace(" "+plain(name)+" "," ").strip_edges()
		if bare!=plain(text) and match_reply(bare):return true
	return false

func match_reply(s):
	for opt in scene.answers:
		var clean=plain(opt)
		if index==0 and revisit and s.trim_prefix("buenas tardes ")==clean:return true
		var prefixes=["","pues ","bueno ","listo ","claro ","hola ","buenas ","buenas tardes ","sí "]
		if scene.who in ["rivera","vega","boone"]:prefixes.append_array(["ajá ","oye "])
		for prefix in prefixes:
			if s==plain(prefix)+(" " if prefix!="" else "")+clean or s==clean+" por favor":return true
	return false

func submit():
	if phase!="call" or accepted:return
	var s=g.voices.clean(draft)
	if draft.strip_edges()=="":return
	if not accept(draft):
		prior=draft;draft="";attempts+=1;assist()
		line="Casi. Escucha otra vez y elige otra.   ·   Not quite. Listen again and pick another."
		if index==0:
			if "bien" not in s.split(" "):line="Primero di cómo estás.   ·   Start by saying how you are. Bien means well."
			elif " y " not in s and "como" not in s:line="Pregunta de vuelta.   ·   Ask back with "+("¿Y usted?" if revisit else "¿Y tú?")
			else:line="Con Doña Rosa, ¿Y usted?   ·   Respectful here." if revisit else "Con Andrés, ¿Y tú?   ·   With a friend."
		g.sound("no");return
	accepted=true
	var d=g.profile.d;var a=d.air;var id=str(index)
	var kind="guided" if hint or tag() in a.support else "written"
	var fresh=false
	if not a.calls.has(id):
		a.calls[id]={"first":kind,"day":d.day,"later":""}
		a.next=(index+1)%30;fresh=true
	elif revisit and due(index):
		a.calls[id].later=kind;fresh=true
	if fresh:a.boost=true
	var es="Señal clara. Tienes un impulso extra." if fresh else "Señal de vuelta. Esto es solo práctica."
	var en="Radio clear. One extra dash is ready." if fresh else "Signal restored. Practice only."
	if fresh and not revisit:
		es+=" Mañana llama alguien nuevo.";en+=" New caller tomorrow."
	result=es+"   ·   "+en
	phase="reply";g.sound("ok");g.checkpoint()
	listen(scene.answer)

func leave():
	g.close_overlay()
	if from_title:g.announce("Habla con Emily.   ·   A beside Emily",4,"Y, LT, then X to return to Radio Bahía.")
	elif g.profile.d.air.boost:g.announce("Impulso   ·   Tap RB again while moving to chain an extra dash.",4)

# While a call waits for a reply, B is the middle card; ≡ always leaves.
func action(a):
	if a=="hz_menu" or (a=="hz_b" and phase!="call"):leave();return
	if phase=="oral":
		if a=="hz_lb":listen(scene.line)
		if a=="hz_a":
			result="Práctica en voz alta, sin micrófono ni puntaje.   ·   Spoken practice only. No microphone or score."
			draft="";phase="reply";listen(scene.answer)
		return
	if phase=="tune":
		if a in ["hz_up","hz_down","hz_left","hz_right"]:g.input_delay=.11
		match a:
			"hz_left","hz_right":select_call(index+(1 if a=="hz_right" else -1))
			"hz_up","hz_down":select_call(index+(5 if a=="hz_down" else -5))
			"hz_a":assist();phase="model";listen(example())
			"hz_lb":if index==0:listen(scene.line)
			"hz_x":start(false)
		return
	if phase=="model":
		if index==0 and a=="hz_rb":
			phase="oral";listen(scene.line);return
		if a=="hz_lb":listen(lesson.extra[0] if extra else example())
		if a=="hz_x" and lesson.has("extra"):
			extra=not extra;listen(lesson.extra[0] if extra else lesson.example)
		if a=="hz_a":start(true)
		return
	if phase=="reply":
		if a=="hz_a":leave()
		elif a=="hz_x":select_call(1 if index==0 and draft=="" else recommend())
		elif a=="hz_lb":g.speak(g.last_voice)
		return
	var n=Pick.slot(a)
	if n>=0:pick(n);return
	match a:
		"hz_lb":
			listen(scene.line)
			if not spoken:line="No hay grabación.   ·   No recording here. Y gives you the meaning."
		"hz_prev":assist();line=example()+"   /   "+translation();listen(example())
		"hz_y":assist();line=""

func draw(u):
	var air=g.profile.d.air
	var color=u.GREEN
	u.draw_texture_rect(u.scene_image("bg_plaza"),Rect2(0,0,1280,800),false,Color(.37,.44,.57))
	u.box(Rect2(77,57,1126,657),u.DARK,u.GOLD,24)
	u.heading("Radio Bahía",Vector2(124,91),39)
	u.centered("%02d / 30    ·    "%(index+1)+lesson.title,Rect2(535,84,612,59),29,color)
	for i in range(30):
		var r=air.calls.get(str(i),{})
		var ink=color if r.get("later","")!="" else (u.GOLD if not r.is_empty() else u.MUTE)
		u.draw_line(Vector2(136+i*34.7,182),Vector2(136+i*34.7,154 if i==index else 173),ink,5)
	u.image(g.content.character("hero",0,0,g.profile.d.fit) if index==0 and phase=="model" else g.content.portrait(scene.who),Rect2(112,234,233,287))
	u.centered("Tu respuesta" if index==0 and phase=="model" else NAMES[scene.who],Rect2(100,530,260,45),22,u.GOLD)
	var r=Rect2(369,211,785,61)
	if phase=="oral":
		u.centered(scene.line,r,26,u.LIGHT)
		u.centered(scene.translation,Rect2(365,280,800,49),22,color)
		u.centered("Di cómo estás y pregunta de vuelta. Luego, A.",Rect2(365,396,800,40),23,u.GOLD)
		u.centered("Say how you’re doing and ask back. Then press A.",Rect2(365,436,800,26),17,u.MUTE)
		u.centered("Practica en voz alta, sin micrófono ni puntaje.",Rect2(365,474,800,32),21,u.LIGHT)
		u.centered("Practice aloud. No microphone or score.",Rect2(365,506,800,26),17,u.MUTE)
		u.footer([["A","Sigue"],["LB","Repite"],["B","Explorar"]]);return
	if phase=="tune" and index==0:
		u.centered(scene.line,r,26,u.LIGHT)
		u.centered(scene.translation,Rect2(365,280,800,49),22,color)
		u.centered("Aquí mijo es cariño. A Doña Rosa se le contesta con respeto." if revisit else "Aquí mi llave es amigo. Andrés es tu llave.",Rect2(365,352,800,36),22,u.LIGHT)
		u.centered("Mijo is affectionate here. Answer Doña Rosa politely." if revisit else "Mi llave means buddy here. Andrés is a friend.",Rect2(365,388,800,26),17,u.MUTE)
		tune_keys(u,color)
		u.footer([["← →","Sintoniza"],["↑ ↓","Salta cinco"],["A","Guía"],["X","Solo"],["LB","Repite"],["B","Explorar"]]);return
	if phase=="tune":
		u.centered(("Otro día    ·    " if revisit else "")+lesson.skill,r,30,u.LIGHT)
		var h=u.paragraph("Otro vecino necesita lo mismo. Intenta contestar antes de ver el ejemplo." if revisit else "Empieza aquí o escoge la situación que quieras. Saltar adelante no te da crédito por las llamadas de antes.",Vector2(397,292),714,22,u.MUTE,2)
		u.paragraph("A new neighbor needs the same skill. Try answering before opening the example." if revisit else "Start here or choose a situation you want to try. Skipping ahead gives no credit for earlier calls.",Vector2(397,296+h),714,17,u.MUTE,2)
		tune_keys(u,color)
		var solo=0;var later=0
		for v in air.calls.values():
			solo+=int(v.first=="written")+int(v.later=="written")
			later+=int(v.later!="")
		u.centered("Llamadas %d   ·   Otro día %d   ·   Sin ayuda %d"%[air.calls.size(),later,solo],Rect2(116,603,1046,51),20,u.GOLD)
		u.footer([["← →","Sintoniza"],["↑ ↓","Salta cinco"],["A","Guía"],["X","Solo"],["B","Explorar"]]);return
	if phase=="model" and index==0:
		u.centered(example(),r,28,u.LIGHT)
		u.centered(translation(),Rect2(373,274,780,49),22,color)
		u.centered("Todo bien = all good    ·    gracias a Dios = thank God" if revisit else "Muy bien = very well    ·    gracias = thanks",Rect2(367,354,787,50),23,u.GOLD)
		u.centered("¿Y usted? = And you?   ·   Respectful here" if revisit else "¿Y tú? = And you?   ·   With a friend",Rect2(367,415,787,50),22,u.GOLD)
		u.centered("A   Responder     ·     RB   Dilo en voz alta (sin nota)",Rect2(365,512,790,55),22,color)
		u.footer([["A","Responder"],["RB","Dilo"],["LB","Repite"],["B","Explorar"]]);return
	if phase=="model":
		u.centered(lesson.extra[0] if extra else lesson.example,r,29,u.LIGHT)
		u.centered(lesson.extra[1] if extra else lesson.en,Rect2(373,274,780,49),22,color)
		u.paragraph(lesson.note,Vector2(393,364),742,23,u.GOLD,4)
		u.centered("Dilo una vez en voz alta. Con A le contestas a la radio.",Rect2(362,516,794,34),22,u.LIGHT)
		u.centered("Say it once. Press A to answer the radio.",Rect2(362,550,794,26),17,u.MUTE)
		var buttons=[["A","Contesta"],["B","Explorar"]]
		if spoken:buttons.append(["LB","Repite"])
		if lesson.has("extra"):buttons.append(["X","Vuelve al ejemplo" if extra else "Otro ejemplo de aquí"])
		u.footer(buttons);return
	u.centered(scene.line,r,27,u.LIGHT)
	if phase=="reply":
		u.centered("Tú    ·    "+draft if draft!="" else "Compáralo con “"+example()+"”",Rect2(372,292,788,57),24,color)
		# Spanish first, the English under it in smaller type.
		var said=result.split("   ·   ")
		var h=u.paragraph(said[0],Vector2(387,380),742,23,u.GOLD,2)
		if said.size()>1:u.paragraph(said[1],Vector2(387,382+h),742,17,u.MUTE,2)
		u.centered(NAMES[scene.who]+"   ·   "+scene.answer,Rect2(367,489,781,55),23,u.GOLD)
		if hint and index==0:
			u.centered("Fine, thank God." if revisit else "All good, thanks.",Rect2(367,545,781,41),20,color)
		if hint and index in [1,2] and not revisit:
			u.centered("There goes the light!" if index==1 else "Come on in, son.",Rect2(367,545,781,41),20,color)
		var follow=FOLLOW[1 if index==29 else 0]
		u.centered(follow[0],Rect2(104,594,1074,36),21,u.LIGHT)
		u.centered(follow[1],Rect2(104,630,1074,26),17,u.MUTE)
		u.footer([["A","Explorar"],["X","Otra llamada"],["B","Atrás"]]);return
	if hint:u.centered(scene.translation,Rect2(374,265,782,35),19,color)
	u.paragraph(scene.goal,Vector2(384,304),767,20,u.MUTE,2)
	Pick.draw(u,options,Rect2(376,366,774,132),color,tried,20)
	u.centered(line if line!="" else ("Elige tu respuesta.   ·   Pick your reply. LT shows an example." if hint else "Elige tu respuesta.   ·   Pick your reply."),Rect2(365,506,801,44),20,u.GOLD)
	if hint:
		u.centered(prior+"   →   "+scene.answers[0] if prior!="" else ("Buenas tardes = good afternoon. ¿Y usted? = And you? (respectful)" if index==0 and revisit else lesson.note),Rect2(106,606,1068,46),20,u.LIGHT)
	u.footer([[Pick.keys(options.size()),"Responder"],["Y","Ayuda","hz_y"],["LB","Escuchar","hz_lb"],["LT","Modelo","hz_prev"],["≡","Salir","hz_menu"]])

# The two ways into a call, Spanish first.
func tune_keys(u,color):
	u.centered("A    Muéstrame cómo           X    Lo intento solo",Rect2(373,436,783,50),24,color)
	u.centered("A  show me how           X  try on my own",Rect2(373,484,783,26),17,u.MUTE)
