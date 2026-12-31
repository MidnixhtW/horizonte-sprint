extends RefCounted
# Fight intents, read the way a card game shows an enemy's next move: before each boss (and
# training) turn the speaker says what kind of line is coming, in Spanish with a small English
# sub-line and an icon. An explicit "intent" key on the item wins (only a retry's register
# cue goes before it), then the chapter's authored
# per-concept intent (chapters.json "intents"), then heuristics from the line itself:
# the tense you will hear, a long line, a request, a plan, or a question that asks you back.
# Who you answer (usted or tú) shows only on a retry after a miss, never on a first try.
# No randomness: the same line always reads the same.

# Who gets usted and who gets tú when you answer (the rules in chapters.json briefs).
const USTED=["abuela","rosa","camilo","jairo","padre","tachi","rina","valencia"]
const TU=["emily","tari","fredo","andres"]
# A listen line at least this long is "fast talk".
const FAST_LEN=48
# Verb forms only: time words such as «ayer», «anoche», «antes» or «siempre» go with any
# tense («Ayer está cerrado», «Siempre voy»), so they never decide the tense on their own.
const PRETERITE=["fui","fue","fuimos","fueron","vi","vio","vino","hice","hizo","hiciste","supe","supo","tuve","tuvo","dije","dijo","pude","quise","puso"]
const IMPERFECT=["era","eras","eran","éramos","había","iba","ibas","iban","íbamos"]
const NOT_PAST=["qué","café","usted","aquí","allí","ahí","así","sí","mí","día","días","tía","tías","mía","todavía","panadería","alegría","policía","sandía","bebé","papá","mamá","acá","allá","está","estás","quizá","jamás","además","después","detrás","atrás","más","tú","él","sé","dé","getsemaní","lucía","maría","barú"]
const ORDER_START=["tráeme","tráigame","llévale","llévame","pásame","pon","ponga","ven","venga","siga","come","pide","vuelve","descansa","dame","deme"]
const PLAN=["voy a ","vas a ","va a ","vamos a ","van a ","tengo que ","tienes que ","tenemos que ","quiero ","quieres "]

# Icon keys the fight draws with plain shapes (no new art).
const ICONS=["usted","tu","ask","past","story","mix","fast","order","plan","listen","talk"]

static func words(text:String)->Array:
	var out=[]
	var clean=text.to_lower()
	for p in ["¿","?","¡","!",",",".",":",";","«","»","\""]:clean=clean.replace(p," ")
	for w in clean.split(" ",false):out.append(w)
	return out

# "pret", "imp", "mix" or "" for the line you hear.
static func tense(text:String)->String:
	var pret=false;var imp=false
	for w in words(text):
		if w in NOT_PAST:continue
		if w in PRETERITE:pret=true
		elif w in IMPERFECT:imp=true
		elif w.length()>=4 and (w.ends_with("aba") or w.ends_with("abas") or w.ends_with("aban") or w.ends_with("ábamos")):imp=true
		elif w.length()>=4 and (w.ends_with("ía") or w.ends_with("ías") or w.ends_with("ían") or w.ends_with("íamos")):imp=true
		elif w.length()>=4 and (w.ends_with("aste") or w.ends_with("iste") or w.ends_with("aron") or w.ends_with("ieron")):pret=true
		elif w.length()>=3 and (w.ends_with("ó") or w.ends_with("é") or w.ends_with("í")):pret=true
	if pret and imp:return "mix"
	if pret:return "pret"
	if imp:return "imp"
	return ""

# "usted", "tu" or "" for the person you answer (the item's "to", else its speaker).
static func register(it:Dictionary)->String:
	var who=str(it.get("to","")) if not str(it.get("to","")).is_empty() else str(it.get("who",""))
	if who in USTED:return "usted"
	if who in TU:return "tu"
	return ""

static func is_order(text:String)->bool:
	var w=words(text)
	if w.is_empty():return false
	if w[0] in ORDER_START:return true
	# "Mijo, descansa…", "Hermano, pide…": a name or nickname, then the order.
	return w.size()>1 and w[0] in ["mijo","mija","amor","hermano","hermana"] and w[1] in ORDER_START
static func is_plan(text:String)->bool:
	var low=" "+text.to_lower()+" "
	for p in PLAN:
		if low.contains(" "+p):return true
	return false

static func make(key:String,es:String,en:String,icon:String,fast:=false)->Dictionary:
	return {"key":key,"es":es,"en":en,"icon":icon,"fast":fast}

# Register cues: only ever a retry scaffold after a miss.
const REGISTER_KEYS=["usted","tu","ask_usted","ask_tu"]

# A long listen line (the head reads «Larga»).
static func long_line(it:Dictionary)->bool:
	return str(it.get("mode",""))!="respond" and str(it.get("es","")).length()>=FAST_LEN

# The chapter's authored intent for this line (chapters.json chapter "intents"), keyed by
# "concept|mode" first, then by concept. It names the scene («Te va a ofrecer comida»), never
# the form that wins. Empty when the chapter has none for this concept.
static func authored_for(it:Dictionary,authored:Dictionary)->Dictionary:
	var cpt=str(it.get("concept",""))
	if cpt.is_empty() or authored.is_empty():return {}
	var e=authored.get(cpt+"|"+str(it.get("mode","")),authored.get(cpt,{}))
	if not e is Dictionary or str(e.get("es","")).is_empty():return {}
	var icon=str(e.get("icon","talk"))
	return make("concept",str(e.es),str(e.get("en","")),icon if icon in ICONS else "talk",long_line(it))

# The intent for one fight line. serious: the boss's second phase (see training.gd).
# scaffold: this line was missed in this fight, so the retry may name the register
# (usted or tú). A first try never does: the intent tells what the boss is doing, not
# which form wins, so the line still tests the rule.
# authored: the chapter's per-concept intents; the word heuristics below are the fallback.
static func for_item(it:Dictionary,serious:=false,scaffold:=false,authored:Dictionary={})->Dictionary:
	var out:Dictionary=read(it,scaffold)
	# A retry's register cue is help after a miss and wins; otherwise the line's own intent
	# (for a line whose move differs from its concept's), then the authored scene.
	if not str(out.key) in REGISTER_KEYS:
		var own=it.get("intent",{})
		if own is Dictionary and not str(own.get("es","")).is_empty():
			out=make("own",str(own.es),str(own.get("en","")),str(own.get("icon","talk")) if str(own.get("icon","talk")) in ICONS else "talk",long_line(it))
		else:
			var a=authored_for(it,authored)
			if not a.is_empty():out=a
	out["serious"]=serious
	return out

static func read(it:Dictionary,scaffold:=false)->Dictionary:
	var es=str(it.get("es",""))
	var t=tense(es)
	var reg=register(it)
	var ask=es.contains("?")
	var fast=str(it.get("mode",""))!="respond" and es.length()>=FAST_LEN
	if str(it.get("mode",""))=="respond":
		if t!="" and ask:return make("ask_past","Te pregunta por algo que pasó","A question about the past","past")
		if is_order(es) or es.to_lower().contains("me traes") or es.to_lower().contains("me pasas"):
			return make("order","Te va a pedir algo","A request is coming: answer it","order")
		# The register shows only on a retry, as help after a miss, and only when the line's point
		# is the register itself (a ser/estar or gustar miss gets no usted/tú cue it did not need).
		var cpt=str(it.get("concept",""))
		scaffold=scaffold and (cpt.contains("usted") or cpt.contains("_tu"))
		if scaffold and ask and reg=="usted":return make("ask_usted","Otra vez: contéstale con usted","Again: answer with usted","usted")
		if scaffold and ask and reg=="tu":return make("ask_tu","Otra vez: háblale de tú","Again: answer with tú","tu")
		if scaffold and reg=="usted":return make("usted","Con respeto: contesta con usted","Formal talk: reply with usted","usted")
		if scaffold and reg=="tu":return make("tu","Te habla de tú, en confianza","Casual talk: reply with tú","tu")
		if ask:return make("ask","Te va a preguntar algo","A question: think who is asking","ask")
		return make("talk","Te va a decir algo: contéstale","A line is coming: think who says it","talk")
	match t:
		"mix":return make("mix","Te cuenta cómo era todo y qué pasó","Past mix: the background and the event","mix",fast)
		"pret":return make("pret","Te cuenta algo que pasó","Past event: something that happened","past",fast)
		"imp":return make("imp","Te cuenta cómo era antes","Background past: how things used to be","story",fast)
	if fast:return make("fast","Una línea larga: óyela hasta el final","A long line: hear it to the end","fast",true)
	if is_plan(es):return make("plan","Te cuenta un plan","A plan: listen for what and when","plan")
	if is_order(es):return make("order","Te va a dar una orden","An order: listen for what to do","order")
	return make("listen","Te cuenta algo: escucha bien","Listen closely","listen")
