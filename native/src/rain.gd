extends RefCounted
# A conversation inside the rescue. The lender changes the terms after the request.
# Each turn offers three reply cards on A, B and X; nobody types or builds a line.
const GOLD=Color("#ffd477")
const SEA=Color("#8ef7df")
const INK=Color("#091929f5")
const Pick=preload("res://src/pick.gd")
var owner_ref
var r:
	get:return owner_ref.get_ref()
var audio=false
var listening=false
var formal=false
var turn=0
var helped=false
var shown=false
var misses=0
var prompt=""
var model=""
var meaning=""
var task=""
var gloss=""
var time=""
var hour=""
var obj=""
var pronouns=""

func _init(relay):
	owner_ref=weakref(relay)

func begin():
	formal=r.stage==2
	var d=r.g.profile.d
	helped=not r.watching and d.relay.get("coached",false)
	shown=not r.watching and (d.english or ((not formal and (d.immersion or d.spanish<1)) or (formal and d.spanish<0)))
	obj="la linterna" if formal else "el paraguas"
	pronouns="Se la" if formal else "Te lo"
	var afternoon=formal!=r.practice
	time="esta tarde" if afternoon else "esta noche"
	hour="tres" if afternoon else "ocho"
	r.phase="rain"
	prepare(0)

func prepare(n):
	turn=n;r.draft="";r.repair=""
	var verb="presta" if formal else "prestas"
	var it="La" if formal else "Lo"
	var afternoon=time=="esta tarde"
	var cards=[]
	if n==0:
		prompt="Se fue la luz. ¿Qué necesita, mijo?" if formal else "¡Qué aguacero! ¿Qué necesitas?"
		meaning="The power went out. What do you need, son?" if formal else "What a downpour! What do you need?"
		task="Ask Doña Rosa (usted) to lend you the flashlight until tomorrow." if formal else "Ask Andrés (tú) to lend you the umbrella until tomorrow."
		model="¿Me "+verb+" "+obj+" hasta mañana?"
		gloss="Me presta = will you lend me (usted)   ·   la linterna = flashlight   ·   hasta mañana = until tomorrow" if formal else "Me prestas = will you lend me (tú)   ·   el paraguas = umbrella   ·   hasta mañana = until tomorrow"
		# The request, an offer to lend yours, and the wrong register or no deadline.
		cards=[model,"¿Te presto "+obj+" hasta mañana?","¿Me prestas la linterna hasta mañana?" if formal else "¿Me prestas el paraguas?"]
	elif n==1:
		prompt="Mañana es muy tarde. "+it+" necesito "+time+". ¿Me "+("la devuelve" if formal else "lo devuelves")+"?"
		meaning="Tomorrow is too late. I need it "+("this afternoon" if afternoon else "tonight")+". Will you bring it back?"
		task="Promise to bring it back when needed. You can ask what time."
		model=pronouns+" devuelvo "+time+"."
		gloss=pronouns+" devuelvo = I’ll return it to you   ·   "+time+" = "+("this afternoon" if afternoon else "tonight")+"   ·   ¿A qué hora? = What time?"
		# The promise, the old time, and asking for the hour.
		cards=[model,pronouns+" devuelvo "+("esta noche" if afternoon else "esta tarde")+".","¿A qué hora?"]
	else:
		prompt="A las "+hour+" de la "+("tarde" if afternoon else "noche")+", por favor."
		meaning="At "+("three this afternoon" if afternoon else "eight tonight")+", please."
		task="Confirm the exact time."
		model="A las "+hour+"."
		gloss="A las = at   ·   tres = three   ·   ocho = eight"
		cards=[model,"A las "+("ocho" if hour=="tres" else "tres")+".","Mañana."]
	r.options=Pick.deal(cards,r.watching);r.tried=[]
	if shown:help()
	r.g.speak(prompt)
	var d=r.g.profile.d
	audio=d.voice and ((r.g.voice!=null and r.g.voice.playing and r.g.content.voices.has(prompt)) or (d.settings.tts and not r.g.tts_voice.is_empty()))
	listening=audio and not shown and not r.watching and d.spanish>=2 and n>0

func help():
	listening=false
	shown=true
	support()

func support():
	helped=true
	if not r.watching and not r.practice and not r.g.profile.d.relay.get("coached",false):
		r.g.profile.d.relay.coached=true
		r.g.checkpoint()

func retry(msg):
	r.repair=msg;r.draft="";misses+=1;help()
	r.g.sound("no")

func pick(i):
	r.draft=r.options[i]
	var before=misses
	submit()
	if misses>before:r.tried.append(i)

func submit():
	var s=r.g.voices.clean(r.draft).replace("mañana","manana").replace("doña","dona").trim_prefix("por favor ").trim_suffix(" por favor")
	if turn==0:
		s=s.trim_prefix("dona rosa " if formal else "andres ")
		if "?" in r.draft:s=s.trim_prefix("no ")
		if s.begins_with("te presto") or s.begins_with("le presto"):retry("That offers to lend yours. Use me to ask for theirs.");return
		var verbs=["me presta","presteme","me puede prestar","puede prestarme","me prestaria","podria prestarme","me podria prestar"] if formal else ["me prestas","prestame","me puedes prestar","puedes prestarme","me prestarias","podrias prestarme","me podrias prestar"]
		var ok=false
		for verb in verbs:
			for item in [obj,"una linterna" if formal else "un paraguas","su linterna" if formal else "tu paraguas"]:
				if s in [verb+" "+item+" hasta manana",verb+" hasta manana "+item]:ok=true
		if not ok:
			if "no" in s.split(" "):retry("No makes it a refusal here. As a question, ¿No me prestas …? is polite.")
			elif "hasta manana" not in s:retry("Say how long you need it. Hasta mañana means until tomorrow.")
			elif formal and "me prestas" in s:retry("With Doña Rosa, try usted. Me presta ends without s.")
			else:retry("Ask for "+obj+" using "+("me presta." if formal else "me prestas."))
			return
		prepare(1);return
	if turn==1 and s in ["a que hora","a que hora se la devuelvo" if formal else "a que hora te lo devuelvo","a que hora la necesita" if formal else "a que hora lo necesitas"]:
		prepare(2);return
	for word in ["si ","claro ","listo ","bueno ","dale ","yo "]:s=s.trim_prefix(word)
	var verb=pronouns.to_lower()+" devuelvo"
	var when="a las "+hour if turn==2 else time
	var full_hour=when+(" de la tarde" if hour=="tres" else " de la noche")
	if turn==2 and s in [full_hour,verb+" "+full_hour,time+" "+when]:s=when
	if s not in [when,verb+" "+when,when+" "+verb,pronouns.to_lower()+" voy a devolver "+when,("le" if formal else "te")+" devuelvo "+obj+" "+when]:
		if "manana" in s:retry("Tomorrow is too late. Listen for necesito, I need.")
		elif turn==2:retry("Confirm the hour you just heard with a las.")
		else:retry("Confirm the new time. Use "+pronouns.to_lower()+" devuelvo for I’ll return it to you.")
		return
	if not r.watching and not r.practice:
		var d=r.g.profile.d
		if d.chapter!=8 or d.relay.get("stage",-1)!=r.stage:return
		d.relay.gear=r.stage
		if helped:d.rain_help+=1
		else:d.rain_text+=1
		r.g.checkpoint()
	r.g.sound("win")
	r.radio()

func draw(u):
	var who="Doña Rosa   ·   usted" if formal else "Andrés   ·   tú"
	u.box(Rect2(64,54,1152,397),INK,GOLD,20)
	u.centered(("PRACTICE    /    " if r.practice else "AGUACERO    /    ")+who,Rect2(95,78,1090,44),25,GOLD)
	u.centered("LB   Escuchar otra vez     ·     LT   Leer la frase" if listening else prompt,Rect2(92,145,1096,55),30,Color.WHITE)
	u.centered(meaning if shown else ("LB   Listen again    ·    Y   Meaning and example" if audio else "Y   Significado y ejemplo   ·   Meaning and example"),Rect2(93,205,1094,36),21,SEA)
	u.centered(task,Rect2(96,265,1088,44),23,Color.WHITE)
	u.centered(model if shown else "Dilo en voz alta y luego elige.   ·   Say it aloud, then pick a reply.",Rect2(90,329,1100,43),25,GOLD)
	u.centered(gloss if shown else "Hablar es práctica; solo cuenta la tarjeta que eliges.   ·   Only your pick is checked.",Rect2(90,387,1100,35),20,SEA)
	u.box(Rect2(64,471,1152,251),INK,SEA,18)
	Pick.draw(u,r.options,Rect2(92,488,1096,130),SEA,r.tried,21)
	u.centered("A B X   Elige   ·   Y   Ayuda"+("   ·   LB   Escuchar" if audio else ""),Rect2(86,626,1108,38),19,Color.WHITE)
	u.centered(r.repair,Rect2(86,670,1108,40),20,GOLD)
