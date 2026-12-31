extends RefCounted
# Static guard for the hard rules. Scans every res://src/*.gd and res://data/*.json
# file and fails when a banned construct returns. Each rule is [pattern, why, sample];
# the sample proves the pattern still catches what it is meant to catch.

# Scripts only: no typed text input, no tile or word-bank building, no microphone.
const CODE_RULES=[
	["\\bLineEdit\\b","LineEdit text field","var box=LineEdit.new()"],
	["\\bTextEdit\\b","TextEdit text field","var box=TextEdit.new()"],
	["\\btext_(submitted|entered|changed)\\b","typed text signal","box.text_submitted.connect(f)"],
	["\\.unicode\\b","reads typed characters","if e.unicode>=32:"],
	["String\\.chr\\(","builds text from key codes","draft+=String.chr(c)"],
	["\\bis InputEventKey\\b","raw keyboard routing outside the action map","if event is InputEventKey:"],
	["\\.keycode\\b","reads raw key codes","match e.keycode:"],
	["\\bfunc key\\(\\s*(e|ev|event)\\b","per-mode keyboard handler","func key(e):"],
	["(construct|puzzle)\\.tiles\\b","word tiles","var t=q.construct.tiles"],
	["\\bbank\\[","word bank","draft+=bank[cursor]"],
	["(?i)word bank","word bank copy","A   Word bank"],
	["(?i)\\bfichas?\\b","tile copy","Ordena todas las fichas."],
	["(?i)\\btype (your|or build|a reply|the)\\b","typing copy","Type your reply"],
	["(?i)escribe (aquí|tu|la)(?![\\p{L}\\d_])","typing copy","Escribe aquí"],
	["(?i)\\bbuild (your|the) (reply|sentence|line)\\b","building copy","Build your reply"],
	["\\b(AudioStreamMicrophone|AudioEffectCapture|AudioEffectRecord)\\b","microphone capture","AudioStreamMicrophone.new()"],
]
# Scripts and data: no level frameworks or fluency claims, no assistant tells, and
# Costeño Spanish only.
const TEXT_RULES=[
	["\\b(ILR|CEFR|MCER)\\b","level framework","ILR 1+"],
	["(?i)\\b(fluent|fluency|fluidez|fluido|fluida)\\b","fluency claim","You are fluent now"],
	["\\bAI\\b","AI mention","Made with AI"],
	["(?i)\\bclaude\\b","Claude mention","Claude wrote this"],
	["(?i)\\bassistant\\b","assistant mention","your assistant"],
	["(?i)\\b(chatgpt|openai|anthropic)\\b|\\bLLM\\b","assistant tool mention","ChatGPT drew it"],
	["(?i)\\bparce\\b|\\bparcer[oa]s?\\b","parce is not Costeño","¿Qué más, parce?"],
	["(?i)\\bvosotr[oa]s\\b","vosotros","¿Vosotros venís?"],
	["(?i)\\bzumo\\b","zumo (say jugo)","Un zumo, por favor."],
	["(?i)(?<![\\p{L}\\d_])(coger|cojo|coge|coges|cogen|cogemos|cogí|cogió|cogiste|cogimos|cogiendo|cogido|cogida)(?![\\p{L}\\d_])","coger","¡Coge por el centro!"],
	["(?i)(?<![\\p{L}\\d_])cogió(?![\\p{L}\\d_])","coger, accented past","Ayer cogió el bus."],
	["(?i)qué más,? pues","¿qué más, pues?","¿Qué más, pues?"],
	["(?im)(^|[¡\"«(\\s])vale[.!,]","vale as OK","Vale, nos vemos."],
	["(?i)señora rina","always señorita Rina","la señora Rina"],
	["\\b(Sargento|Primo Camilo|Tío Jairo)\\b","military title or invented relative","Habla con Sargento Ríos."],
]
# Data only: no tile lists left in authored content.
const DATA_RULES=[
	["\"tiles\"\\s*:","word tiles in data","\"tiles\": [\"Necesito\"]"],
]

func files(dir:String,ext:String)->Array:
	var out=[]
	var d=DirAccess.open(dir)
	if d==null:return out
	for f in d.get_files():
		if f.get_extension()==ext:out.append(dir+"/"+f)
	out.sort()
	return out

func compiled(rule:Array)->RegEx:
	var re=RegEx.new()
	return re if re.compile(str(rule[0]))==OK else null

func scan(t,path:String,rules:Array)->int:
	var text=FileAccess.get_file_as_string(path)
	var hits=0
	for rule in rules:
		var re=compiled(rule)
		if re==null:continue
		for m in re.search_all(text):
			hits+=1
			var line=text.substr(0,m.get_start()).count("\n")+1
			t.check(false,"rules guard: %s in %s:%d «%s»"%[rule[1],path,line,m.get_string().strip_edges()])
			if hits>=20:return hits
	return hits

func run(t):
	var all=CODE_RULES+TEXT_RULES+DATA_RULES
	for rule in all:
		var re=compiled(rule)
		if not t.check(re!=null,"guard pattern compiles: "+str(rule[0])):continue
		t.check(re.search(str(rule[2]))!=null,"guard rule catches its sample: "+str(rule[1]))
	# Words that look close but are fine stay legal.
	for fine in ["Vamos a recoger las mesas.","¿Cuánto vale?","Escoge una tarjeta.","la señorita Rina","tipo de cambio"]:
		var flagged=false
		for rule in TEXT_RULES:
			var re=compiled(rule)
			if re!=null and re.search(fine)!=null:flagged=true
		t.check(not flagged,"guard leaves ordinary Spanish alone: "+fine)
	var src=files("res://src","gd")
	var data=files("res://data","json")
	t.check(src.size()>=30,"guard sees the game scripts (%d)"%src.size())
	t.check(data.size()>=10,"guard sees the data files (%d)"%data.size())
	var hits=0
	for p in src:hits+=scan(t,p,CODE_RULES+TEXT_RULES)
	for p in data:hits+=scan(t,p,TEXT_RULES+DATA_RULES)
	t.check(hits==0,"rules guard: no banned construct in %d scripts and %d data files"%[src.size(),data.size()])
	# The player's own family never appears in a model answer: he is from the US, in the Air Force and Emily's boyfriend, nothing more.
	var invented=RegEx.create_from_string("(?i)\\bmi (mamá|papá|hermano|hermana|tío|tía|primo|prima)\\b|\\bde niño\\b|\\ben mi casa\\b")
	for k in preload("res://src/family.gd").FOLLOW:
		var row=preload("res://src/family.gd").FOLLOW[k]
		t.check(invented.search(str(row[0])+" "+str(row[2]))==null,"follow-up %s invents no player family"%k)
	var fam=JSON.parse_string(FileAccess.get_file_as_string("res://data/family.json"))
	for talk in fam.get("talks",[]):
		for beat in talk.get("beats",[]):
			var first=str(beat.get("choices",[""])[0]) if not beat.get("choices",[]).is_empty() else ""
			t.check(invented.search(first)==null,"family talk %s: the right reply invents no player family"%talk.get("id",""))
