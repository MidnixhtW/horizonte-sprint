extends RefCounted
# A separate record of supported writing and first attempts. Never save the draft.
const NAMES={"rivera":"Andrés","boone":"Emily","marsh":"Doña Rosa","vega":"Camilo","bell":"Abuela Carmen","ruiz":"Padre Juan"}
const GLOSS={
	"muy":"very","Camilo":"Camilo","Emily":"Emily","Getsemaní":"a neighborhood in Cartagena",
	"a":"to / at","abre":"open!","abrimos":"we open","abrir":"to open","abrió":"opened","abrí":"I opened",
	"acabo":"acabo de = I just…","afán":"tengo afán = I’m in a hurry","agua":"water","al":"to the","alto":"tall",
	"todo":"all","buenas":"good","tardes":"afternoons","Dios":"God","amiga":"friend","amigo":"friend","ayer":"yesterday","años":"years","bien":"well / fine","buscamos":"we look for","buscando":"looking for",
	"buscar":"to look for","busco":"I look for","busqué":"I looked for","caja":"box","casa":"house","como":"as / like",
	"comí":"I ate","conozco":"I know, I’m familiar with","corriendo":"running","corro":"I run","corta":"short",
	"cuatro":"four","cuerdas":"ropes","de":"of / from","desde":"since","di":"I gave","dos":"two","doy":"I give",
	"dónde":"where","el":"the","en":"in / at","encontré":"I found","es":"is","esa":"that one","esta":"this one",
	"este":"this one","estoy":"I am","está":"is","están":"are","farol":"lantern","fui":"I went","gracias":"thanks",
	"guarda":"you keep (usted)","hace":"ago / for","haces":"you do (tú)","hambre":"hunger","hice":"I made / did",
	"horas":"hours","la":"the / it","lancha":"motorboat","las":"the / them","le":"to him or her","les":"to them",
	"levantamos":"nos levantamos = we get up","llamé":"I called","llave":"key / buddy in mi llave","llevo":"I bring",
	"lo":"it","luces":"lights","luego":"then","me":"myself","media":"half","mercado":"market",
	"miren":"look! (group)","muelle":"pier","más":"more / most","nada":"nothing","nadar":"to swim","nadie":"nobody",
	"no":"no / not","nos":"ourselves / us","pescado":"fish to eat","pista":"clue","plaza":"square","preparo":"I prepare",
	"primero":"first","puedo":"I can","puente":"bridge","puerta":"door","que":"than","quiero":"I want","qué":"what",
	"remo":"oar","remos":"oars","salir":"to leave","se":"here, to him, her or them","seis":"six","señal":"signal",
	"somos":"we are","soy":"I am","sé":"I know","tan":"as","tenemos":"we have","tengo":"I have","tinto":"black coffee",
	"tome":"take! (usted)","tres":"three","tú":"you (familiar)","un":"a / one","una":"a / one","usted":"you (respectful here)",
	"vamos":"we go","vela":"sail / candle","velas":"sails / candles","veo":"I see","vi":"I saw","volver":"to return",
	"voy":"I go","y":"and","yo":"I"}
var g
var rows=[]
var index=0
var phase=""
var revisit=false
var scene={}
var lesson={}
var draft=""
var bank=[]
var cursor=0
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
	if d.chapter<9 and (d.storm or d.chapter==0) and d.expedition.is_empty() and d.contract.is_empty():
		var step=[
			["Voy a buscar el farol.","I’m going to look for the lantern."],
			["Sigue las huellas.","Follow the tracks."],
			["Ve al centro.","Go to the middle. Ve tells someone to move."],
			["Está en el centro.","It’s in the middle. Está gives a location."],
			["Estaba aquí. Ahora está allá.","It was here. Now it’s over there."],
			["¿Dónde estaba Camilo?","Where was Camilo? Ask Abuela."],
			["Él ayudaba cuando cayó el farol.","He was helping when the lantern fell."],
			["Tú vas al centro y yo voy a la derecha.","You go to the center and I go right."],
			["El tuyo está a la izquierda.","Yours is on the left. Find Emily."]][d.chapter]
		u.box(Rect2(804,116,450,93),u.DEEP,u.GREEN,13)
		u.centered(step[0],Rect2(810,124,438,35),20,u.GOLD)
		u.centered(step[1],Rect2(810,162,438,35),18,u.LIGHT)
		return
	var i=recommend()
	var active=rows[i]
	var who=active.scenes[int(due(i))].who
	u.box(Rect2(834,111,423,98),u.DEEP,u.GREEN,13)
	u.centered("Radio Bahía   ·   "+NAMES[who],Rect2(840,117,411,38),20,u.GOLD)
	u.centered(active.skill+"   ·   Y, LT, then X",Rect2(840,153,411,43),18,u.LIGHT)

func select_call(i):
	index=posmod(i,30)
	lesson=rows[index]
	revisit=due(index) or g.profile.d.air.calls.get(str(index),{}).get("later","")!=""
	scene=lesson.scenes[int(revisit)]
	phase="tune";extra=false;draft="";prior="";line="";hint=false;attempts=0;accepted=false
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
	bank=[]
	for word in scene.answers[0].split(" "):
		if not word in bank:bank.append(word)
	if index==0:
		bank.append("muy")
		if revisit:bank.append_array(["buenas","tardes","todo","a","Dios"])
	if index==2 and not revisit:bank.append_array(["amiga","un","una","el","la","yo"])
	for word in ["usted","yo","no","el","a","tú","la","en","bien","de"]:
		if bank.size()>=10:break
		if not word in bank:bank.append(word)
	bank.shuffle();cursor=0

func start(helped):
	phase="call";draft="";prior="";attempts=0;line=""
	if helped:assist()
	listen(scene.line)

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
	if s in ["otra vez","puedes repetir","puede repetir","no entiendo","mas despacio","repita por favor","como","puedes repetir por favor","puede repetir por favor","no entendi","no le entendi","no te entendi","mas despacio por favor"]:
		assist();draft="";line="Claro. Listen again, then build your reply.";listen(scene.line);return
	if draft.strip_edges()=="":return
	if not accept(draft):
		prior=draft;draft="";attempts+=1;assist()
		line="Try the pattern below. I only recognize some ways of saying it."
		if index==0:
			if "bien" not in s.split(" "):line="Start by saying how you are. Bien means well."
			elif " y " not in s and "como" not in s:line="Ask back with "+("¿Y usted?" if revisit else "¿Y tú?")
			else:line="With Doña Rosa, try ¿Y usted?" if revisit else "With Andrés, try ¿Y tú?"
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
	result="Radio clear. One extra dash is ready." if fresh else "Signal restored. Practice only."
	if fresh and not revisit:result+="   ·   New caller tomorrow."
	phase="reply";g.sound("ok");g.checkpoint()
	listen(scene.answer)

func leave():
	g.close_overlay()
	if from_title:g.announce("Habla con Emily.   ·   A beside Emily",4,"Y, LT, then X to return to Radio Bahía.")
	elif g.profile.d.air.boost:g.announce("Impulso   ·   Tap RB again while moving to chain an extra dash.",4)

func action(a):
	if a=="hz_b":leave();return
	if phase=="oral":
		if a=="hz_lb":listen(scene.line)
		if a=="hz_a":
			result="Spoken practice only. No microphone or score."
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
	match a:
		"hz_next":submit()
		"hz_lb":
			listen(scene.line)
			if not spoken:line="No recording here. Y gives you the meaning."
		"hz_prev":assist();line=example()+"   /   "+translation();listen(example())
		"hz_y":assist();line="Try saying it first. "+scene.answers[0]
		"hz_x":draft=draft.substr(0,maxi(0,draft.rfind(" ")))
		"hz_a","hz_left","hz_right","hz_up","hz_down":
			if not hint:assist();return
			if a=="hz_a":
				if draft.length()<94:draft=(draft+" "+bank[cursor]).strip_edges()
			else:cursor=posmod(cursor+{"hz_left":-1,"hz_right":1,"hz_up":-5,"hz_down":5}[a],bank.size())

func key(e):
	if g.input_delay>0:return
	match e.keycode:
		KEY_ESCAPE:leave()
		KEY_ENTER,KEY_KP_ENTER:submit()
		KEY_BACKSPACE:draft=draft.left(maxi(0,draft.length()-1))
		KEY_F1:action("hz_y")
		KEY_F2:action("hz_lb")
		KEY_F3:action("hz_prev")
		KEY_TAB:action("hz_a")
		KEY_LEFT:action("hz_left")
		KEY_RIGHT:action("hz_right")
		KEY_UP:action("hz_up")
		KEY_DOWN:action("hz_down")
		_:
			if e.unicode>=32 and draft.length()<100:draft+=String.chr(e.unicode)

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
	u.centered("Your reply" if index==0 and phase=="model" else NAMES[scene.who],Rect2(100,530,260,45),22,u.GOLD)
	var r=Rect2(369,211,785,61)
	if phase=="oral":
		u.centered(scene.line,r,26,u.LIGHT)
		u.centered(scene.translation,Rect2(365,280,800,49),22,color)
		u.centered("Say how you’re doing and ask back. Then press A.",Rect2(365,402,800,53),23,u.GOLD)
		u.centered("Practice aloud. No microphone or score.",Rect2(365,475,800,48),21,u.MUTE)
		u.footer([["A","Continue"],["LB","Repeat"],["B","Explore"]]);return
	if phase=="tune" and index==0:
		u.centered(scene.line,r,26,u.LIGHT)
		u.centered(scene.translation,Rect2(365,280,800,49),22,color)
		u.centered("Mijo is affectionate here. Answer Doña Rosa politely." if revisit else "Mi llave means buddy here. Andrés is a friend.",Rect2(365,363,800,48),22,u.LIGHT)
		u.centered("A    Show me how           X    Try on my own",Rect2(373,439,783,60),24,color)
		u.footer([["← →","Tune"],["↑ ↓","Jump five"],["A","Guide"],["X","Solo"],["LB","Repeat"],["B","Explore"]]);return
	if phase=="tune":
		u.centered(("Otro día    ·    " if revisit else "")+lesson.skill,r,30,u.LIGHT)
		u.paragraph("A new neighbor needs the same skill. Try answering before opening the example." if revisit else "Start here or choose a situation you want to try. Skipping ahead gives no credit for earlier calls.",Vector2(397,305),714,24,u.MUTE,3)
		u.centered("A    Show me how           X    Try on my own",Rect2(373,439,783,60),24,color)
		var solo=0;var later=0
		for v in air.calls.values():
			solo+=int(v.first=="written")+int(v.later=="written")
			later+=int(v.later!="")
		u.centered("Calls %d   ·   Later calls %d   ·   Unaided text %d"%[air.calls.size(),later,solo],Rect2(116,603,1046,51),20,u.GOLD)
		u.footer([["← →","Tune"],["↑ ↓","Jump five"],["A","Guide"],["X","Solo"],["B","Explore"]]);return
	if phase=="model" and index==0:
		u.centered(example(),r,28,u.LIGHT)
		u.centered(translation(),Rect2(373,274,780,49),22,color)
		u.centered("Todo bien = all good    ·    gracias a Dios = thank God" if revisit else "Muy bien = very well    ·    gracias = thanks",Rect2(367,354,787,50),23,u.GOLD)
		u.centered("¿Y usted? = And you?   ·   Respectful here" if revisit else "¿Y tú? = And you?   ·   With a friend",Rect2(367,415,787,50),22,u.GOLD)
		u.centered("A   Build your reply     ·     RB   Say it aloud (ungraded)",Rect2(365,512,790,55),22,color)
		u.footer([["A","Write"],["RB","Speak"],["LB","Repeat"],["B","Explore"]]);return
	if phase=="model":
		u.centered(lesson.extra[0] if extra else lesson.example,r,29,u.LIGHT)
		u.centered(lesson.extra[1] if extra else lesson.en,Rect2(373,274,780,49),22,color)
		u.paragraph(lesson.note,Vector2(393,364),742,23,u.GOLD,4)
		u.centered("Say it once. Press A to answer the radio.",Rect2(362,520,794,59),22,u.LIGHT)
		var buttons=[["A","Answer"],["B","Explore"]]
		if spoken:buttons.append(["LB","Repeat"])
		if lesson.has("extra"):buttons.append(["X","Back to example" if extra else "Hear a local example"])
		u.footer(buttons);return
	u.centered(scene.line,r,27,u.LIGHT)
	if phase=="reply":
		u.centered("Tú    ·    "+draft if draft!="" else "Compare with “"+example()+"”",Rect2(372,292,788,57),24,color)
		u.paragraph(result,Vector2(387,396),742,23,u.GOLD,3)
		u.centered(NAMES[scene.who]+"   ·   "+scene.answer,Rect2(367,489,781,55),23,u.GOLD)
		if hint and index==0:
			u.centered("Fine, thank God." if revisit else "All good, thanks.",Rect2(367,545,781,41),20,color)
		if hint and index in [1,2] and not revisit:
			u.centered("There goes the light!" if index==1 else "Come on in, son.",Rect2(367,545,781,41),20,color)
		var follow="Tell someone what happened. Have them change a detail. Reply without looking." if index==29 else "Say it again without looking. Change one detail to make it yours."
		u.centered(follow,Rect2(104,601,1074,55),21,u.LIGHT)
		u.footer([["A","Explore"],["X","Next call"],["B","Back"]]);return
	if hint:u.centered(scene.translation,Rect2(374,265,782,35),19,color)
	u.paragraph(scene.goal,Vector2(384,304),767,20,u.MUTE,2)
	u.box(Rect2(376,374,774,58),u.DEEP,color)
	u.centered(draft+" ▏" if draft!="" else "Type your reply or press A for words",Rect2(379,375,768,55),22,color)
	u.centered(line if line!="" else ("Choose words below. Y shows an example." if hint else "¿Puedes repetir?   /   Can you repeat that?"),Rect2(365,438,801,49),20,u.GOLD)
	if hint:
		u.centered(bank[cursor]+"   ·   "+GLOSS.get(bank[cursor],""),Rect2(90,575,1056,33),18,color)
		for i in range(bank.size()):
			var box=Rect2(372+i%5*157,484+int(i/5)*44,149,40)
			u.box(box,color if cursor==i else u.PANEL)
			u.centered(bank[i],box,22,u.DARK if cursor==i else u.LIGHT)
		u.centered(prior+"   →   "+scene.answers[0] if prior!="" else ("Buenas tardes = good afternoon. ¿Y usted? = And you? (respectful)" if index==0 and revisit else lesson.note),Rect2(106,606,1068,46),20,u.LIGHT)
	u.centered("Enter  Send      Tab  Word      F1  Help      F2  Repeat      Esc  Leave",Rect2(118,661,1040,36),17,u.MUTE)
	u.footer([["A","Word"],["X","Undo"],["RT","Send"],["Y","Help"],["LB","Repeat"],["LT","Model"],["B","Leave"]])
