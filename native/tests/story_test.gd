extends RefCounted
# One story, one objective (src/living.gd sigue / board_objective / board_target), the drawn
# grammar cards (src/grammar_card.gd, data/chapters.json "card") and El Director's fresh
# example before the check (src/director.gd).
const GrammarCard=preload("res://src/grammar_card.gd")
const NOW=1900000000

func run(t):
	var g=t.g
	var saved=g.profile.d.duplicate(true);var oldpos=g.pos;var old_now=g.profile.memory.now_override
	objective(t)
	g.profile.memory.now_override=old_now
	retired(t)
	hud_place(t)
	g.profile.memory.now_override=old_now
	footers(t)
	cards(t)
	director(t)
	g.profile.memory.now_override=old_now
	g.close_overlay();g.profile.d=saved;g.pos=oldpos;g.living.sigue_key="";g.refresh_route()

func door_of(g,id:String)->Vector2:
	for b in g.builds:
		if str(b.id)==id:return Vector2(b.dx,b.dy)
	return Vector2(-999,-999)

func objective(t):
	var g=t.g;var L=g.living;var pf=g.profile
	g.close_overlay();pf.d=pf.fresh();g.pos=Vector2(17,21);L.sigue_key="";g.director.offers.clear()
	pf.memory.now_override=NOW
	g.orders.refresh()
	var first=g.orders.cached_moves[0]
	t.check(first.kind=="chapter" and first.id=="c01","fresh save: the board's Sigue is chapter 1")
	t.check(g.objective()==str(first.es) and g.objective_en()==str(first.en),"fresh save: the HUD objective is the board's first move")
	t.check(g.target_location()==L.chapter_door("c01"),"fresh save: the marker is chapter 1's door")
	# A on Emily: the chapter 1 opening, never the lantern invitation.
	g.talk("boone")
	t.check(g.mode=="dialog" and g.dialog.get("opening",false) and g.dialog.get("key","")!="invite" and not str(g.dialog.line).to_lower().contains("farol"),"A on Emily opens chapter 1's scene, not the lantern")
	t.check(g.dialog.correct<0 and g.dialog.choices.size()==2,"the opening is not a quiz: two plain replies")
	g.choose_dialog(0)
	t.check(g.mode=="world" and not pf.d.storm and pf.d.chapter==0 and not g.storm.active(),"the opening starts no storm trail")
	t.check(g.objective()==str(g.orders.moves()[0].es),"after the opening the HUD still reads the board's move")
	# Chapter 1 trained: the move is the boss, and Emily stops repeating the opening.
	pf.d.chapters={"c01":{"stars_best":1,"train_done":true,"boss_won":false,"elite_won":false,"ribbon":false}}
	var mv=g.orders.moves()[0]
	t.check(mv.deck=="boss" and g.objective()==str(mv.es) and g.target_location()==L.chapter_door("c01"),"trained: the HUD follows the move to chapter 1's boss")
	t.check(not L.opening_due(),"the opening is done once chapter 1 is trained")
	g.talk("boone");t.check(not g.dialog.get("opening",false),"Emily moves on after chapter 1's training");g.close_overlay()
	# Boss won: the move and the marker go to chapter 2.
	pf.d.chapters["c01"]={"stars_best":2,"train_done":true,"boss_won":true,"elite_won":false,"ribbon":true}
	t.check(g.objective()==str(g.orders.moves()[0].es) and g.target_location()==L.chapter_door("c02"),"a won boss moves the one objective to chapter 2")
	# A due line puts the Clinic first, on the board and on the HUD.
	var it=L.chapters[0].train[0]
	pf.remember(str(it.concept),false,false,"chapter","",it.choices.size(),{"line":str(it.es),"picked":"a","intended":"b"})
	pf.memory.now_override=NOW+1800
	var due=g.orders.moves()[0]
	t.check(due.kind=="clinic" and g.objective()==str(due.es) and g.objective_en()==str(due.en),"a due line: the HUD objective is the Clinic move")
	t.check(door_of(g,"clinic").x>-900 and g.target_location()==door_of(g,"clinic"),"a due line: the marker is the Clinic door")
	pf.memory.now_override=NOW
	# Old saves still on the lantern trail load, and their HUD follows the board.
	for ch in [1,2,3,4,5,6,7]:
		pf.d=pf.normalise(JSON.parse_string(JSON.stringify({"storm":true,"chapter":ch,"trail_id":1})));L.sigue_key=""
		g.pos=Vector2(17,21)
		t.check(pf.d.storm and pf.d.chapter==ch and not g.storm.active() and g.storm.goal()==g.storm.HIDDEN and g.storm.tip()=="","an old trail save at story %d still loads, its trail retired"%ch)
		t.check(g.objective()==str(g.orders.moves()[0].es) and g.target_location()==L.chapter_door("c01"),"old trail save at story %d: one objective, the board's"%ch)
	pf.d=pf.normalise(JSON.parse_string(JSON.stringify({"chapter":3})))
	g.pos=Vector2(g.lantern_pos);L.sigue_key=""
	t.check(g.nearest().get("id","")!="story" and g.target_location()!=Vector2(g.lantern_pos),"story chapter 3: no lost-lantern pickup or marker")
	g.pos=Vector2(17,21)

# The old lantern trail, El Blindado, the echo dens and Baye's lantern call are off while the
# chapter loop is on; old saves still load with what they earned.
func retired(t):
	var g=t.g;var L=g.living;var pf=g.profile
	g.close_overlay();pf.d=pf.fresh();g.pos=Vector2(17,21);L.sigue_key=""
	t.check(g.storm.retired() and not L.chapters.is_empty(),"the chapter loop retires the old trail")
	var kinds=L.world_candidates().map(func(p):return str(p.kind))
	t.check(not "plaza" in kinds and not "echo" in kinds,"no El Blindado and no echo den on the barrio map "+str(kinds))
	t.check(g.plaza.points().is_empty(),"El Blindado is off the map on a fresh save")
	g.pos=g.plaza.GATE;g.plaza.begin()
	t.check(g.mode=="world","the old plaza duel does not start")
	for i in range(4):t.check(not g.echoes.available(i),"echo den %d is retired"%i)
	g.pos=g.echoes.DENS[0];g.moving=true;g.echoes.explore();g.moving=false
	t.check(g.mode=="world","walking over an old den springs no ambush")
	g.storm.invite(0)
	t.check(not pf.d.storm and not g.storm.active(),"the old lantern invitation cannot start a trail")
	pf.d.chapter=5
	t.check(not g.family.story_due(),"Baye's lantern call is retired")
	for line in ["Bien, Baye. ¿Usted sabe qué pasó con el farol?","Bien, Baye. ¿Usted quiere comprar un farol?","Son las tres, Baye."]:
		t.check(not g.ui.REPLY_HELP.has(line),"the old «Bien, Baye…» translation row is gone")
	# An old save that won the plaza and caught echoes: it loads, keeps them, and only the
	# rooftop crossings it earned stay on the map.
	pf.d=pf.normalise(JSON.parse_string(JSON.stringify({"storm":true,"chapter":3,"roofs":true,"plaza_best":12.5,"echoes":["cat"]})))
	var pts=g.plaza.points()
	t.check(pf.d.roofs and pf.d.echoes==["cat"] and is_equal_approx(pf.d.plaza_best,12.5),"an old save keeps its plaza and echo results")
	t.check(pts.size()==4 and pts.all(func(p):return p.kind=="roof"),"earned rooftop crossings stay, El Blindado does not")
	t.check(not L.world_candidates().any(func(p):return p.kind in ["plaza","echo"]),"no old markers for an old save either")
	g.storm.legacy=true
	t.check(g.plaza.points().any(func(p):return p.kind=="plaza") and g.echoes.available(0),"the legacy switch still reaches the old systems for their own tests")
	g.storm.legacy=false
	pf.d=pf.fresh();g.pos=Vector2(17,21);L.sigue_key=""

# The HUD's top line: a chapter number only next to its own building, and the board's Sigue.
func hud_place(t):
	var g=t.g;var L=g.living;var pf=g.profile
	g.close_overlay();pf.d=pf.fresh();g.pos=Vector2(17,21);L.sigue_key="";pf.memory.now_override=NOW
	var total=L.chapters.size()
	var out=L.hud_place()
	t.check(out.begins_with(L.region_name()) and out.contains("Sigue: capítulo 1/%d"%total),"outdoors: the place, then the board's Sigue "+out)
	t.check(not out.begins_with("Capítulo"),"outdoors: no chapter number on the place "+out)
	pf.d.chapters={}
	for i in range(3):pf.d.chapters[str(L.chapters[i].id)]={"stars_best":2,"train_done":true,"boss_won":true,"elite_won":false,"ribbon":true}
	L.sigue_key=""
	var sig=L.sigue()
	t.check(str(sig.get("id",""))==str(L.chapters[3].id),"after three bosses the board's Sigue is chapter 4")
	var c3=L.chapters[2]
	g.enter_room(str(c3.building));L.sigue_key=""
	out=L.hud_place()
	t.check(out.begins_with("Capítulo 3/%d · %s"%[total,str(c3.name)]),"inside chapter 3's building the number is chapter 3's "+out)
	t.check(out.contains("Sigue: capítulo 4") and not out.contains("Capítulo 4/"),"inside chapter 3's building the Sigue is chapter 4, never 4/14 on this place "+out)
	t.check(g.objective()==g.living.board_objective(),"the objective under it is the board's move")
	g.leave_room()
	var c4=L.chapters[3]
	g.enter_room(str(c4.building));L.sigue_key=""
	out=L.hud_place()
	t.check(out=="Capítulo 4/%d · %s"%[total,str(c4.name)],"inside the Sigue building: its number and name, nothing else "+out)
	g.leave_room()
	var it=L.chapters[0].train[0]
	pf.remember(str(it.concept),false,false,"chapter","",it.choices.size(),{"line":str(it.es),"picked":"a","intended":"b"})
	pf.memory.now_override=NOW+1800;L.sigue_key=""
	out=L.hud_place()
	t.check(out.ends_with("Sigue: Clínica"),"with a line due the Sigue is the Clinic "+out)
	pf.memory.now_override=NOW
	for c in L.chapters:pf.d.chapters[str(c.id)]={"stars_best":2,"train_done":true,"boss_won":true,"elite_won":false,"ribbon":true}
	pf.d.memory=pf.fresh().memory;L.sigue_key=""
	out=L.hud_place()
	t.check(out.ends_with("Barrio completo"),"every boss won: barrio complete "+out)
	g.close_overlay();pf.d=pf.fresh();g.pos=Vector2(17,21);L.sigue_key=""

# One footer rule: Spanish label first, the English word small after it.
func footers(t):
	var g=t.g;var u=g.ui
	t.check(u.footer_pair("Escuchar")==["Escuchar","Listen"],"«Escuchar · Listen»")
	for en in ["Listen","Back","Exit","Pause","Repeat","Meaning","Ride","Walk","Trail","Go","Hear Emily","English","Help","Dash","Translate","Lantern run","Shelter 1/2","Interact","Settings","Journal","Errands","Map","Route","Choose","Confirm"]:
		var pair=u.footer_pair(en)
		t.check(pair[0]!=en and not pair[1].is_empty(),"an English footer label shows Spanish first: %s → %s"%[en,str(pair)])
	# Labels used by the fight, board, Clínica, La Sombra, El Director and the ending.
	var used=["Responder","Escuchar","Inglés","Salir","Seguir","¡Golpe!","Escuchar otra vez","Volver","Atrás","Saltar a la pelea","Siguiente","A pelear","Ver la frase","Curarme gratis","Pelear así","Continuar","Otra vez",
		"Elegir","Ir","Cobrar","Clínica","Saltar tarea","Tratar","Cuaderno","Póntela",
		"¡A correr!","Esta noche","Todas","Cómo funciona","Escucha","Radio Bahía","Revancha","La Torre","Órdenes","Explorar","Moverte","Atrapar","Elige carril","¡Ya!","Muéstrame","Pausa","Columpiarte","Saltar","Contraatacar","Impulso","Significado","Otra persecución","La misma otra vez","Revancha otra vez","Subir","Llévatela","Termina la subida","Elige",
		"A ver si te sale","Gracias","Repetir","Volver al barrio","Volver a la Bitácora","La última luz",
		"Interactuar","Ruta","Bitácora","Mapa","Encargos","Ajustes","Confirmar","Pista en inglés","Pista"]
	for s in used:
		var pair=u.footer_pair(s)
		t.check(pair[0]==s and not pair[1].is_empty(),"footer «%s · %s»"%[pair[0],pair[1]])
	t.check(u.footer_pair("Radio Bahía")[1]!="Radio Bahía" and u.footer_pair("La Sombra")[1]=="","a name the same in both languages gets no gloss")
	# The settings that used to flip footers to English change nothing now.
	var d=g.profile.d;var was=[d.english,d.chapter]
	d.english=true;var a=u.footer_pair("Salir");d.english=false;d.chapter=0;var b=u.footer_pair("Salir")
	d.english=was[0];d.chapter=was[1]
	t.check(a==b and a==["Salir","Exit"],"«Salir · Exit» in c01 and in c11, English on or off")
	# La Sombra's board lists Órdenes once (B, back to the orders), never on ↑ ↓ as well.
	var c=g.chase;g.profile.d.chase=c.restore({"plays":5})
	t.check(c.open_from_orders("f0"),"the hub opens the La Sombra board")
	var probe=preload("res://tests/orders_test.gd").Probe.new(u.font,u.head)
	c.draw(probe)
	t.check(probe.labels.count("Órdenes")==1 and probe.keys[probe.labels.find("Órdenes")]=="B","the La Sombra board names Órdenes once, on B "+str(probe.labels))
	var up=probe.keys.find("↑ ↓");var side=probe.keys.find("← →")
	t.check(up>=0 and probe.labels[up]=="Esta noche" and side>=0 and probe.labels[side]=="Todas","↑ ↓ is tonight's runs, ← → every chase")
	# Even the busiest footer keeps its English words, at 15 px Spanish and 14 px English or more.
	var rows=[]
	for i in range(probe.keys.size()):
		var pr=u.footer_pair(str(probe.labels[i]));rows.append([str(probe.keys[i]),pr[0],pr[1],""])
	var lay=u.footer_layout(rows)
	t.check(int(lay.size)>=15 and float(lay.spacing)>=8,"the La Sombra board footer fits with every English word "+str(lay))
	var street=[]
	for k in [["A","Interactuar"],["X","Ruta"],["Y","Bitácora"],["LT","Mapa"],["RT","Encargos"],["RB","Impulso"],["≡","Ajustes"]]:
		var pr=u.footer_pair(k[1]);street.append([k[0],pr[0],pr[1],""])
	lay=u.footer_layout(street)
	t.check(not lay.stacked and int(lay.size)>=16,"the street footer reads «Interactuar · Interact» on one line "+str(lay))
	c.from_orders=false;c.leave();g.close_overlay()

func cards(t):
	var g=t.g
	var lint=preload("res://tests/chapters_check.gd").new()
	var kinds={}
	var n=0
	for c in g.living.chapters:
		if not c.has("card"):continue
		n+=1
		var k=GrammarCard.for_chapter(c)
		if not t.check(not k.is_empty(),"card is valid "+str(c.id)):continue
		kinds[str(k.kind)+":"+str(k.get("show",""))]=true
		t.check(c.brief.filter(func(b):return GrammarCard.anchored(c,b)).size()==1,"the card shows on one rule card of the brief "+str(c.id))
		var pool=[]
		for b in c.brief:pool.append(str(b.get("es","")))
		for it in c.get("train",[])+c.get("boss",{}).get("items",[]):
			pool.append(str(it.get("es","")))
			for ch in it.get("choices",[]):pool.append(str(ch.get("es","")))
		for e in k.examples:
			t.check(str(e.es) in pool,"card example is an authored line of "+str(c.id)+": "+str(e.es))
			for m in e.get("marks",[]):t.check(str(e.es).to_lower().contains(str(m[1]).to_lower()),"marked words are in the example: "+str(m[1]))
		lint.fails=[]
		for line in GrammarCard.spanish_lines(k):lint.spanish_lint(str(c.id)+" card",line)
		t.check(lint.fails.is_empty(),"card Spanish passes the banned-word lint "+str(c.id)+" "+str(lint.fails))
		var low=" "+str(k.rule).to_lower()+" "
		t.check(not (" the " in low or " is " in low or " you " in low),"the rule line is Spanish "+str(c.id))
		t.check(str(k.rule).length()<=96 and str(k.rule_en).length()<=96,"rule lines stay short "+str(c.id))
	t.check(n>=9,"nine chapters carry a drawn card, %d"%n)
	for want in ["timeline:dot","timeline:bar","timeline:both","distance:","listener:","future:"]:
		t.check(kinds.has(want),"a card draws "+want)
	for cid in ["c01","c03","c08","c09","c10","c11"]:
		t.check(not GrammarCard.for_chapter(g.living.chapter_index[cid]).is_empty(),"the teaching point of %s has its card"%cid)
	# The pieces stay inside the card, in order, and fit above the footer in both screens.
	for r in [Rect2(Vector2(170,216),GrammarCard.SIZE),Rect2(384,158,732,GrammarCard.SIZE.y)]:
		var L=GrammarCard.layout(r)
		t.check(r.encloses(L.diagram) and r.encloses(L.examples[0]) and r.encloses(L.examples[1]),"card parts stay inside "+str(r))
		t.check(not L.examples[0].intersects(L.examples[1]) and L.diagram.end.y<L.rule.y and L.rule.y+52<=L.ex_y and L.examples[0].size.y>=44,"card parts do not overlap "+str(r))
		t.check(r.end.y<=700,"card ends inside the panel "+str(r))
	t.check(216+GrammarCard.SIZE.y+12+4*24<=700,"brief: the card and its note stay inside the panel")
	t.check(not GrammarCard.valid({"kind":"timeline","show":"x","rule":"a","rule_en":"b","examples":[]}),"a broken card is refused")

func director(t):
	var g=t.g;var dir=g.director
	dir.load_data()
	for cid in ["c01","c02","c03","c09","c11","c13"]:
		var c=dir.chapter_of[cid]
		var it={}
		for x in c.train:
			if dir.valid(x):it=x;break
		var ls=dir.script_for("boone",{"item":str(it.id)})
		var kinds=ls.steps.map(func(s):return s.kind)
		var has_card=not GrammarCard.for_chapter(c).is_empty()
		t.check(kinds[0]=="intro" and kinds.has("card")==has_card and (not has_card or kinds[1]=="card"),"lesson %s: the drawn card comes first when the chapter has one %s"%[cid,str(kinds)])
		var ex=ls.steps.filter(func(s):return s.kind=="example")
		t.check(ex.size()==1 and str(ex[0].es)!=str(it.es) and str(ex[0].item)!=str(it.id) and str(dir.items.get(str(ex[0].item),{}).get("cid",""))==cid,"lesson %s: a different authored line from the same chapter"%cid)
		var good=str(it.choices[dir.correct_index(it)].es)
		t.check(not str(ex[0].answer).is_empty() and str(ex[0].answer)!=good,"lesson %s: the example has its own answer"%cid)
		t.check(str(ls.check.es)==str(it.es) and ls.check.choices.size()==3,"lesson %s: then the check is the original line"%cid)
		t.check(not ls.steps.any(func(s):return str(s.get("answer",""))==good or str(s.get("es",""))==good),"lesson %s: the check's answer is not shown first"%cid)
	# A line on the same memory card is the first pick for the fresh example.
	var c01=dir.chapter_of["c01"]
	var t01=c01.train[0]
	var ls1=dir.script_for("boone",{"item":str(t01.id)})
	var ex1=ls1.steps.filter(func(s):return s.kind=="example")[0]
	t.check(dir.card_key(dir.items[str(ex1.item)].item)==dir.card_key(t01),"the fresh example shares the missed line's pattern card")
