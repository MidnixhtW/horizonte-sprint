extends RefCounted

# Content check for data/chapters.json. run(g) returns an Array of failure strings (empty = pass).
# g is not used; the check only reads data files, so it is safe to call from any test.

const DESIGN_BUILDINGS := ["casa_hogar", "clinic", "bx", "fin", "sq", "motor", "mpf", "casa_muelle", "orderly", "lib", "heritage", "gym", "lounge", "spire"]
const KINDS := ["scene", "rule", "example", "trap"]
const MODES := ["listen", "read", "respond"]
const CALL_ONLY := ["rina", "tachi"]
# Elders call the player tú or mijo, never usted.
const ELDERS := ["rina", "tachi", "abuela", "rosa", "jairo", "padre"]
# The player answers these with usted (Camilo: customer at his counter).
const USTED_TO := ["rina", "tachi", "abuela", "rosa", "jairo", "padre", "camilo"]
# The player answers these with tú.
const TU_TO := ["emily", "tari", "fredo", "andres"]
const TU_WORDS := ["tú", "te", "ti", "tu", "tus", "contigo"]
const BANNED_WORDS := ["parce", "parcero", "vosotros", "vosotras", "vale", "zumo", "coger", "cojo", "coge", "cogí", "cogió", "cogiste", "cogemos", "cogen", "baye", "sargento", "ssgt", "pfe"]
const BANNED_PHRASES := ["qué más pues", "que mas pues", "señora rina", "air force", "base aérea"]
# Florida relatives are only on the phone: no lines that put them in the room.
const PRESENCE := ["pasa ", "pasa,", "siéntate", "pásame", "ven acá", "ayúdame con", "te sirvo", "come,", "toma,"]
const PUNCT := ".,;:!¡?¿«»\"'()—–-…/"

var fails: Array = []

func fail(where: String, msg: String) -> void:
	fails.append("chapters.json " + where + ": " + msg)

func read_json(path: String, fallback):
	if not FileAccess.file_exists(path):
		return fallback
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		return fallback
	var v = JSON.parse_string(f.get_as_text())
	return fallback if v == null else v

func norm(t: String) -> String:
	var s := t.to_lower()
	for c in PUNCT:
		s = s.replace(c, " ")
	while s.find("  ") >= 0:
		s = s.replace("  ", " ")
	return s.strip_edges()

func words(t: String) -> PackedStringArray:
	return norm(t).split(" ", false)

func has_text(d: Dictionary, k: String) -> bool:
	return d.get(k) is String and str(d.get(k)).strip_edges() != ""

func spanish_lint(where: String, es: String) -> void:
	var w := words(es)
	for b in BANNED_WORDS:
		if b in w:
			fail(where, "banned word «%s» in: %s" % [b, es])
	var n := " " + norm(es) + " "
	for p in BANNED_PHRASES:
		if n.find(" " + p + " ") >= 0:
			fail(where, "banned phrase «%s» in: %s" % [p, es])

func run(_g = null) -> Array:
	fails = []
	var data = read_json("res://data/chapters.json", null)
	if not data is Dictionary:
		fail("file", "missing or not a JSON object")
		return fails
	# Known ids and places.
	var cast_ids := {}
	var cast = read_json("res://data/cast.json", {})
	if cast is Dictionary and cast.get("ids") is Dictionary:
		for k in cast.ids.keys():
			cast_ids[k] = true
	var fam = read_json("res://data/family.json", {})
	if fam is Dictionary and fam.get("people") is Array:
		for p in fam.people:
			if p is Dictionary and p.has("id"):
				cast_ids[str(p.id)] = true
	var new_cast = data.get("new_cast", [])
	if not new_cast is Array:
		fail("new_cast", "must be an array")
		new_cast = []
	for nc in new_cast:
		if not (nc is Dictionary and has_text(nc, "id") and has_text(nc, "name") and has_text(nc, "role") and nc.has("sprite_hint")):
			fail("new_cast", "entry needs id, name, role, sprite_hint")
			continue
		if str(nc.id) == "baye":
			fail("new_cast", "Baye is never placed")
		cast_ids[str(nc.id)] = true
	cast_ids.erase("baye")
	var buildings := {}
	for b in DESIGN_BUILDINGS:
		buildings[b] = true
	var world = read_json("res://data/world.json", {})
	if world is Dictionary and world.get("BUILD") is Array:
		for b in world.BUILD:
			if b is Dictionary and b.has("id"):
				buildings[str(b.id)] = true
	var rooms = read_json("res://data/rooms.json", {})
	if rooms is Dictionary:
		for k in rooms.keys():
			buildings[k] = true
	var voices = read_json("res://data/voices.json", {})
	if not voices is Dictionary:
		voices = {}
	# Chase order ids: "0".."29" and "f0".."f(N-1)", three family questions per night.
	var chase_ok := {}
	for i in range(30):
		chase_ok[str(i)] = true
	var cf = read_json("res://data/chase_family.json", {})
	var nights: int = (cf.get("family", []) as Array).size() / 3 if cf is Dictionary and cf.get("family") is Array else 0
	for i in range(nights):
		chase_ok["f" + str(i)] = true

	if not (data.get("version") is float or data.get("version") is int):
		fail("version", "missing number")
	var chapters = data.get("chapters", [])
	if not chapters is Array or chapters.size() != 14:
		fail("chapters", "need exactly 14 chapters")
		if not chapters is Array:
			return fails
	var item_ids := {}
	for ci in range(chapters.size()):
		var c = chapters[ci]
		var want := "c%02d" % (ci + 1)
		if not c is Dictionary:
			fail(want, "not an object")
			continue
		var cid := str(c.get("id", ""))
		if cid != want:
			fail(want, "id is «%s», expected route order %s" % [cid, want])
		for k in ["building", "name", "name_en", "teacher", "point"]:
			if not has_text(c, k):
				fail(cid, "missing " + k)
		if not buildings.has(str(c.get("building", ""))):
			fail(cid, "unknown building " + str(c.get("building", "")))
		var teacher := str(c.get("teacher", ""))
		if not cast_ids.has(teacher):
			fail(cid, "unknown teacher " + teacher)
		if teacher in CALL_ONLY and not c.get("teacher_call", false):
			fail(cid, "teacher %s lives in Florida: set teacher_call" % teacher)
		var cd = c.get("can_do", [])
		if not (cd is Array and cd.size() == 2 and str(cd[0]) != "" and str(cd[1]) != ""):
			fail(cid, "can_do needs [Spanish, English]")
		# Brief.
		var brief = c.get("brief", [])
		if not brief is Array or brief.size() < 5 or brief.size() > 8:
			fail(cid, "brief needs 5-8 cards")
			brief = brief if brief is Array else []
		var kinds := {"scene": 0, "rule": 0, "example": 0, "trap": 0}
		for bi in range(brief.size()):
			var b = brief[bi]
			var bw := "%s brief %d" % [cid, bi]
			if not b is Dictionary or not str(b.get("kind", "")) in KINDS:
				fail(bw, "bad card kind")
				continue
			kinds[b.kind] += 1
			match b.kind:
				"scene":
					if not (has_text(b, "who") and has_text(b, "es") and has_text(b, "en")):
						fail(bw, "scene needs who, es, en")
					check_speaker(bw, b, cast_ids)
					spanish_lint(bw, str(b.get("es", "")))
					check_voiced(bw, b, voices)
				"rule":
					if not (has_text(b, "title") and has_text(b, "en")):
						fail(bw, "rule needs title and en")
				"example":
					if not (has_text(b, "es") and has_text(b, "en") and has_text(b, "why")):
						fail(bw, "example needs es, en, why")
					spanish_lint(bw, str(b.get("es", "")))
					check_voiced(bw, b, voices)
				"trap":
					if not (has_text(b, "en") and has_text(b, "hook")):
						fail(bw, "trap needs en and hook")
		if kinds.example != 3:
			fail(cid, "brief needs exactly 3 examples, has %d" % kinds.example)
		for k in ["scene", "rule", "trap"]:
			if kinds[k] < 1:
				fail(cid, "brief needs a " + k)
		# Training deck.
		var train = c.get("train", [])
		if not train is Array or train.size() < 10 or train.size() > 12:
			fail(cid, "train needs 10-12 items")
			train = train if train is Array else []
		for i in range(train.size()):
			check_item(cid, "t", i, train[i], item_ids, cast_ids, voices)
		# Boss.
		var boss = c.get("boss", {})
		if not boss is Dictionary:
			fail(cid, "boss missing")
			continue
		var want_kind := "chase" if ci >= 10 else "room"
		if str(boss.get("kind", "")) != want_kind:
			fail(cid, "boss kind must be " + want_kind)
		if not (has_text(boss, "who") and has_text(boss, "title")):
			fail(cid, "boss needs who and title")
		check_speaker(cid + " boss", boss, cast_ids)
		var intro = boss.get("intro", {})
		if not (intro is Dictionary and has_text(intro, "es") and has_text(intro, "en")):
			fail(cid, "boss intro needs es and en")
		else:
			spanish_lint(cid + " boss intro", str(intro.es))
		var cids = boss.get("chase_ids", [])
		if not cids is Array:
			fail(cid, "chase_ids must be an array")
			cids = []
		if want_kind == "chase" and cids.is_empty():
			fail(cid, "chase boss needs chase_ids")
		for x in cids:
			if not chase_ok.has(str(x)):
				fail(cid, "chase id «%s» is not in chase.gd order_list" % str(x))
		var bitems = boss.get("items", [])
		if not bitems is Array or bitems.size() < 6 or bitems.size() > 8:
			fail(cid, "boss needs 6-8 items")
			bitems = bitems if bitems is Array else []
		for i in range(bitems.size()):
			check_item(cid, "b", i, bitems[i], item_ids, cast_ids, voices)
		var revisit=c.get("revisit",[])
		if not revisit is Array:
			fail(cid,"revisit must be an array")
			revisit=[]
		var taught=train.map(func(it):return str(it.get("concept",""))).filter(func(k):return not k.is_empty())
		for i in range(revisit.size()):
			var it=revisit[i]
			check_item(cid,"r",i,it,item_ids,cast_ids,voices)
			if not it is Dictionary or not has_text(it,"context_es") or not has_text(it,"context_en") or not str(it.get("concept","")) in taught:
				fail(cid,"revisit needs a changed context and previously taught concept")
			else:spanish_lint(cid+" revisit context",str(it.context_es))
		var rib = c.get("ribbon", {})
		# Chapter 1 now offers ungraded speech before supported selections. Its
		# ribbon reports practice rather than claiming that speaking was assessed.
		var ribbon_start="You practiced" if cid=="c01" else "You can now"
		if not (rib is Dictionary and has_text(rib, "name") and has_text(rib, "en") and str(rib.en).begins_with(ribbon_start)):
			fail(cid, "ribbon needs name and an en line starting «"+ribbon_start+"»")
	return fails

func check_speaker(where: String, d: Dictionary, cast_ids: Dictionary) -> void:
	var who := str(d.get("who", ""))
	if who == "baye":
		fail(where, "Baye is never placed or used")
	elif not cast_ids.has(who):
		fail(where, "unknown speaker " + who)
	if who in CALL_ONLY and not d.get("call", false):
		fail(where, who + " lives in Florida: mark call true")

func check_voiced(where: String, d: Dictionary, voices: Dictionary) -> void:
	if voices.is_empty() or not d.has("voiced"):
		return
	var es := str(d.get("es", ""))
	if bool(d.voiced) != voices.has(es):
		fail(where, "voiced flag is %s but voices.json %s «%s»" % [str(d.voiced), "has" if voices.has(es) else "lacks", es])

func check_item(cid: String, tag: String, i: int, it, item_ids: Dictionary, cast_ids: Dictionary, voices: Dictionary) -> void:
	var want := "%s_%s%02d" % [cid, tag, i + 1]
	if not it is Dictionary:
		fail(want, "not an object")
		return
	var id := str(it.get("id", ""))
	var w := cid + " " + id
	if id != want:
		fail(w, "id should be " + want)
	if item_ids.has(id):
		fail(w, "duplicate id")
	item_ids[id] = true
	for k in ["concept", "who", "es", "en", "ask", "ask_en"]:
		if not has_text(it, k):
			fail(w, "missing " + k)
	if not str(it.get("mode", "")) in MODES:
		fail(w, "mode must be listen, read or respond")
	check_speaker(w, it, cast_ids)
	var who := str(it.get("who", ""))
	var es := str(it.get("es", ""))
	spanish_lint(w + " prompt", es)
	check_voiced(w + " prompt", it, voices)
	var nes := " " + norm(es) + " "
	if who in ELDERS and "usted" in words(es):
		fail(w, "elders call the player tú or mijo, not usted: " + es)
	if who in ["tari", "fredo"] and ("mijo" in words(es) or "amor" in words(es) or "llave" in words(es)):
		fail(w, "Tari and Fredo say «hermano»: " + es)
	if who in CALL_ONLY:
		for p in PRESENCE:
			if nes.find(" " + p) >= 0:
				fail(w, who + " is on a call, the line puts her in the room: " + es)
	var ch = it.get("choices", [])
	if not ch is Array or ch.size() < 3 or ch.size() > 4:
		fail(w, "needs 3 or 4 choices")
		return
	var right := []
	var seen := {}
	for c in ch:
		if not c is Dictionary:
			fail(w, "choice is not an object")
			continue
		if not (has_text(c, "es") and has_text(c, "en") and has_text(c, "why")):
			fail(w, "every choice needs es, en and why")
		if not c.get("ok") is bool:
			fail(w, "choice ok must be true or false")
		var n := norm(str(c.get("es", "")))
		if seen.has(n):
			fail(w, "duplicate choice " + str(c.get("es", "")))
		seen[n] = true
		spanish_lint(w + " choice", str(c.get("es", "")))
		check_voiced(w + " choice", c, voices)
		if c.get("ok", false) == true:
			right.append(c)
	if right.size() != 1:
		fail(w, "needs exactly one correct choice, has %d" % right.size())
		return
	var ok_es := str(right[0].es)
	var ok_n := " " + norm(ok_es) + " "
	for c in ch:
		if c is Dictionary and c.get("ok", false) != true:
			var wn := " " + norm(str(c.get("es", ""))) + " "
			if wn.find(ok_n) >= 0:
				fail(w, "wrong choice contains the right answer plus extra words: " + str(c.es))
	# The player's reply goes to "to" when set (Emily introduces Tía Tachi), else to the speaker.
	var to := str(it.get("to", who))
	if it.has("to"):
		if to == "baye":
			fail(w, "Baye is never placed or used")
		elif not cast_ids.has(to):
			fail(w, "unknown addressee " + to)
		if to in CALL_ONLY and not it.get("call", false):
			fail(w, to + " lives in Florida: mark call true")
	var ow := words(ok_es)
	if to in USTED_TO:
		for t in TU_WORDS:
			if t in ow:
				fail(w, "the player owes %s usted, right answer uses «%s»: %s" % [to, t, ok_es])
	if to in TU_TO and "usted" in ow:
		fail(w, "the player uses tú with %s, right answer uses usted: %s" % [to, ok_es])
