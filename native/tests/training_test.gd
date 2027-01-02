extends RefCounted
# Headless checks for src/training.gd: brief -> train, right and wrong paths, requeue,
# KO restart, one grade per ticket, stars, boss and elite results. Uses its own fresh
# test profile and a fixed clock, so it never touches the running game's save.
# Call run(t) where t has check(ok,detail) and t.g (the game, or null).
const Training=preload("res://src/training.gd")
const NOW=1800000000

class Stub:
	extends RefCounted
	var profile
	var content
	var last_voice=""
	var spoken=[]
	var sounds=[]
	func speak(line):
		last_voice=line;spoken.append(line)
	func sound(n):
		sounds.append(n)

# A caller that records wins the way game.gd does (training_cleared at the end of the fight).
class Recorder:
	extends Stub
	var calls=[]
	var pay={"cash":0,"xp":0,"ribbon":false,"unlocked":"","first":false}
	func training_cleared(r):
		calls.append(r);return pay

# The game's voice player as training.gd sees it (game.voice.playing).
class FakeVoice:
	extends RefCounted
	var playing=true
class VoiceStub:
	extends Stub
	var voice=FakeVoice.new()

var content
var chapters={}

func stub(t)->Stub:
	var s=Stub.new()
	if content==null:
		content=t.g.content if t.g!=null and t.g.get("content")!=null else load("res://src/content.gd").new()
	s.content=content
	s.profile=load("res://src/profile.gd").new(content,true)
	s.profile.memory.now_override=NOW
	return s

func slot_for(tr,want_ok:bool)->int:
	var it=tr.item()
	for s in range(tr.order.size()):
		if (it.choices[int(tr.order[s])].get("ok",false)==true)==want_ok:return s
	return -1
func pick(tr,want_ok:bool):
	tr.action(tr.SLOTS[slot_for(tr,want_ok)])
# Right answer, ordinary hit, then on to the next prompt.
func right_and_next(tr):
	pick(tr,true);tr.action("hz_b");tr.action("hz_a")
func crit_and_next(tr):
	pick(tr,true);timed(tr);tr.action("hz_a")
func wrong_and_next(tr):
	pick(tr,false);tr.action("hz_a")
# Time spent before answering or reading feedback is deliberately irrelevant.
func late(tr):
	tr.tick(120.0)
func timed(tr,offset:=0.0):
	tr.action("hz_a");tr.tick(tr.STRIKE_CENTER+offset);tr.action("hz_a")
func row(g,concept:String)->Dictionary:
	var m=g.profile.memory
	return m.row(g.profile.d,m.card_id(concept))

func run(t):
	var probe=Training.new(null)
	probe.game=stub(t)
	for c in probe.chapters():chapters[str(c.id)]=c
	t.check(chapters.size()==14,"training reads 14 chapters")
	decks(t);brief(t);order(t);right_path(t);wrong_path(t);tickets(t);ko(t);stars(t);boss(t);leave(t);saved_at_end(t);feel(t)
	intents(t);counter(t);no_timer(t);serious(t);boss_art(t);finale(t)
	train_layer(t);listen_first(t);voice_wait(t);early_break(t);guided_intro(t);guided_reply(t);choice_feedback(t);cafe_counter(t);cafe_table(t);door_visit(t);guided_combat(t)

# A correct answer opens a separate action phase. Training uses the widest
# target and a smaller damage bonus; retries/English never change its radius.
func train_layer(t):
	var g=stub(t);var d=g.profile.d
	var tr=Training.new(g);tr.open("c01","train")
	t.check(tr.has_layer() and not tr.is_boss() and not tr.strike_available(),"training waits for a reply before timing")
	t.check(tr.counter_radius()>float(tr.COUNTER_RADIUS.boss) and tr.TRAIN_COUNTER_BONUS<tr.COUNTER_BONUS,"training has a wider counter target and smaller bonus")
	var cash=int(d.cash);var clock=int(d.memory.clock)
	tr.action("hz_prev")
	pick(tr,true)
	t.check(tr.strike_available() and not tr.strike_started and tr.counters==0 and int(d.memory.clock)==clock+1,"a supported reply grades once and prepares a strike")
	tr.tick(120.0);t.check(tr.strike_t==0.0 and not tr.strike_done and tr.respect==tr.respect_max,"feedback waits until the player is ready")
	timed(tr,.15)
	t.check(tr.countered and tr.counters==1 and tr.shield==1,"the wider gold target gives a supported counter")
	t.check(is_equal_approx(tr.respect,tr.respect_max-1.1*tr.BASE_HIT-tr.TRAIN_COUNTER_BONUS),"training counter uses timed hit and smaller bonus")
	t.check(is_equal_approx(float(tr.beats[-1]),float(tr.BEAT_SCORE.hit)),"training counter keeps the actual rhythm score")
	t.check(int(d.cash)==cash and tr.pesos==2 and int(d.memory.clock)==clock+1,"the counter pays and grades nothing extra")
	tr.action("hz_a");crit_and_next(tr);crit_and_next(tr)
	t.check(tr.combo==3 and tr.shield==tr.SHIELD_AT,"three timed counters fill the shield")
	var pv=tr.pv;var sid=str(tr.item().id);var c2=int(d.memory.clock)
	pick(tr,false)
	t.check(tr.pv==pv and tr.shielded and tr.shield==0 and tr.missed.has(sid) and int(d.memory.clock)==c2+1,"shield blocks PV while the miss is still graded")
	tr.action("hz_a");right_and_next(tr)
	t.check(tr.english,"training retry shows meanings")
	pick(tr,true);timed(tr)
	t.check(tr.countered and tr.shield==1,"a supported retry earns the same counter")
	t.check(not tr.serious,"training never changes phase")

# Serious phase: voiced lines are listen-first (text behind LB or the answer, no English).
func listen_first(t):
	var g=stub(t);var d=g.profile.d
	var tr=Training.new(g);tr.open("c11","boss");tr.action("hz_a")
	t.check(tr.voiced(tr.item()) and not tr.listen_first and not tr.line_hidden(),"before the second phase a voiced line shows its text")
	tr.serious=true;tr.present()
	t.check(tr.voiced(tr.item()) and tr.listen_first and tr.line_hidden(),"serious: a voiced line hides its text")
	t.check(g.last_voice==str(tr.item().es),"the line still plays on its own")
	tr.action("hz_prev")
	t.check(not tr.english and not tr.english_seen and not tr.message.is_empty(),"serious: no English on a listen-first line")
	var heard=g.spoken.size()
	var lid=str(tr.item().id)
	tr.action("hz_lb")
	t.check(not tr.line_hidden() and g.spoken.size()==heard+1,"LB replays the line and shows its text")
	t.check(tr.peeked and not tr.strike_available(),"LB reveals the transcript without opening a timing action")
	pick(tr,true)
	t.check(tr.strike_available() and not tr.english_seen and not tr.missed.has(lid),"reading through LB keeps the same strike opportunity")
	timed(tr);t.check(tr.countered,"revealed transcript permits a timed counter")
	# Answered before LB: same physical timing, no speech claim.
	var hc=Training.new(stub(t));hc.open("c11","boss");hc.action("hz_a");hc.serious=true;hc.present()
	t.check(hc.line_hidden() and not hc.strike_available(),"a hidden line waits for an answer")
	pick(hc,true)
	timed(hc);t.check(hc.countered and hc.line_shown and hc.shield==tr.shield and is_equal_approx(hc.respect,tr.respect),"same timing with or without transcript has identical combat effect")
	# Voices off: nothing to hear, so the line is not hidden.
	var mute=Training.new(stub(t));mute.game.profile.d["voice"]=false;mute.open("c11","boss");mute.action("hz_a");mute.serious=true;mute.present()
	t.check(mute.voiced(mute.item()) and not mute.hearable(mute.item()) and not mute.listen_first and not mute.line_hidden(),"voices off: a serious line keeps its text")
	var nofile=Training.new(stub(t))
	t.check(not nofile.hearable({"es":"Una línea sin grabación.","voiced":true}),"a line flagged voiced but with no recording is not hidden")
	# Answering without LB reveals the line on the feedback screen.
	var a=Training.new(stub(t));a.open("c11","boss");a.action("hz_a");a.serious=true;a.present()
	pick(a,false)
	t.check(a.phase=="wrong" and not a.line_hidden() and a.line_shown,"the answer shows the line")
	# An unvoiced line keeps its text in the second phase.
	var u=Training.new(stub(t));u.open("c11","boss");u.action("hz_a")
	var k=-1
	for q in range(u.items.size()):
		if not u.voiced(u.items[q]):k=q
	t.check(k>=0,"c11 has an unvoiced boss line")
	if k>=0:
		u.serious=true;u.queue.erase(k);u.queue.push_front(k);u.present()
		t.check(not u.listen_first and not u.line_hidden(),"serious: an unvoiced line keeps its text")
		u.action("hz_prev");t.check(u.english,"and its English toggle still works")
	# Reached in a real fight: after «¡Se puso serio!» the next voiced line is listen-first.
	var r=Training.new(stub(t));r.open("c11","boss");r.action("hz_a")
	var guard=0;var seen=false
	while r.phase=="ask" and guard<20:
		guard+=1
		if r.serious and r.voiced(r.item()):
			seen=r.line_hidden();break
		right_and_next(r)
	t.check(seen,"after «¡Se puso serio!» a voiced line is listen-first")
	# Training never does this.
	var tn=Training.new(stub(t));tn.open("c11","train");tn.serious=true;tn.present()
	t.check(not tn.listen_first,"training lines are never listen-first")
	# No timer: waiting on a hidden line changes nothing.
	var n=Training.new(stub(t));n.open("c11","boss");n.action("hz_a");n.serious=true;n.present()
	var clock=int(n.game.profile.d.memory.clock);var id=str(n.item().id)
	for i in range(60):n.tick(1.0)
	t.check(n.phase=="ask" and n.line_hidden() and str(n.item().id)==id and int(n.game.profile.d.memory.clock)==clock,"a listen-first line waits for you")

# Recorded prompts and feedback can be replayed without any running timer.
func voice_wait(t):
	var g=VoiceStub.new()
	var base=stub(t);g.content=base.content;g.profile=base.profile
	var tr=Training.new(g);tr.open("c01","boss");tr.action("hz_a")
	t.check(tr.voiced(tr.item()),"the prompt has an original recording")
	tr.tick(60.0);tr.action("hz_lb")
	t.check(tr.phase=="ask" and not tr.strike_available(),"even during playback no answer timer")
	g.voice.playing=false;tr.tick(60.0);pick(tr,true)
	t.check(tr.strike_available() and not tr.strike_started,"even a delayed reply prepares a strike")
	tr.action("hz_lb");tr.tick(60.0)
	t.check(tr.strike_t==0.0 and tr.strike_available(),"replaying feedback does not consume the optional action")
	timed(tr);t.check(tr.countered,"waiting and replaying cannot reduce the counter")

# Boss fights ------------------------------------------------------------------
func boss_item(cid:String,id:String)->Dictionary:
	for it in chapters[cid].boss.items:
		if str(it.id)==id:return it
	return {}

func intents(t):
	var BI=load("res://src/boss_intent.gd")
	var bad=[]
	for cid in chapters:
		for it in chapters[cid].boss.items:
			var i=BI.for_item(it)
			if str(i.get("es","")).is_empty() or str(i.get("en","")).is_empty() or not str(i.get("icon","")) in BI.ICONS:bad.append(str(it.id))
			if str(i.get("es","")).length()>44:bad.append(str(it.id)+" long")
	t.check(bad.is_empty(),"every boss line has a short Spanish intent, an English sub-line and an icon %s"%str(bad))
	t.check(BI.for_item(boss_item("c01","c01_b02")).key=="own" and BI.for_item(boss_item("c01","c01_b02")).icon=="ask","a first try at Abuela's question reads as her own question, with no register")
	t.check(BI.for_item(boss_item("c01","c01_b02"),false,true).key=="ask_usted","after a miss the retry reads «con usted»")
	t.check(BI.for_item(boss_item("c01","c01_b02"),false,true,chapters["c01"].intents).key=="ask_usted","the retry's register cue wins over the authored scene")
	t.check(BI.for_item(boss_item("c01","c01_b01")).key=="talk" and BI.for_item(boss_item("c01","c01_b01"),false,true).key=="usted","Abuela's compliment: usted only as help on the retry")
	t.check(BI.for_item(boss_item("c01","c01_b06"),false,true).key in ["ask_tu","tu"],"Tari again: the tú cue on a register line")
	t.check(not BI.for_item(boss_item("c01","c01_b03"),false,true).key in ["ask_tu","tu","ask_usted","usted"],"a ser miss gets no register cue on the retry")
	var leaks=[]
	for cid in chapters:
		for it in chapters[cid].boss.items:
			var k=str(BI.for_item(it).key)
			if k in ["usted","tu","ask_usted","ask_tu"] or str(BI.for_item(it).es).contains("usted") or str(BI.for_item(it).es).contains(" tú"):leaks.append(str(it.id))
	t.check(leaks.is_empty(),"no first-try intent names the answer's register %s"%str(leaks))
	t.check(BI.tense("Ayer está cerrado.")=="" and BI.tense("Siempre voy al mercado.")=="","time words alone never decide the tense")
	t.check(BI.for_item(boss_item("c09","c09_b01")).key=="pret","a finished event reads as «algo que pasó»")
	t.check(BI.for_item(boss_item("c10","c10_b01")).key=="imp","«tenía» reads as the background past")
	t.check(BI.for_item(boss_item("c11","c11_b01")).key=="mix","telón plus flash reads as the past mix")
	t.check(BI.for_item(boss_item("c04","c04_b01")).key=="fast","a long direction line is fast talk")
	t.check(BI.for_item(boss_item("c07","c07_b01")).key=="order","«Tráeme…» is an order")
	t.check(BI.for_item(boss_item("c09","c09_b04")).key=="ask_past","«¿Qué hiciste anoche?» asks about the past")
	var own={"es":"x","mode":"listen","intent":{"es":"Te va a cantar","en":"A song","icon":"listen"}}
	t.check(BI.for_item(own).es=="Te va a cantar","an explicit intent on the line wins")
	t.check(BI.for_item(boss_item("c09","c09_b01"))==BI.for_item(boss_item("c09","c09_b01")),"the same line always shows the same intent")
	var tr=Training.new(stub(t));tr.open("c01","boss");tr.action("hz_a")
	var c01i=chapters["c01"].intents
	t.check(tr.phase=="ask" and tr.intent.get("key","")==BI.for_item(tr.item(),false,false,c01i).key and tr.intent.es==str(c01i[str(tr.item().concept)].es),"the boss turn shows its authored intent")
	pick(tr,true)
	var nxt=tr.next_intent()
	t.check(not nxt.is_empty() and nxt.es==BI.for_item(tr.items[int(tr.queue[0])],false,false,c01i).es,"after a hit the next move is shown")
	var tn=Training.new(stub(t));tn.open("c01","train")
	t.check(not tn.intent.is_empty() and tn.intent.es==str(c01i[str(tn.item().concept)].es),"training fights show the intent line too")
	authored(t)

# Authored per-concept intents (chapters.json "intents"): every line of every chapter has one,
# short, in Spanish with an English sub-line, and none names the register.
func authored(t):
	var BI=load("res://src/boss_intent.gd")
	var bad=[];var leaks=[];var fallback=[]
	for cid in chapters:
		var a=chapters[cid].get("intents",{})
		for k in a:
			var e=a[k]
			var es=str(e.get("es",""));var en=str(e.get("en",""))
			if es.is_empty() or en.is_empty() or es.length()>44 or en.length()>40 or not str(e.get("icon","")) in BI.ICONS:bad.append(cid+":"+str(k))
			var low=" "+es.to_lower()+" "
			for w in ["usted"," tú ","de tú","con tú"," ud.","en confianza","con respeto"]:
				if low.contains(w):leaks.append(cid+":"+str(k))
			if en.to_lower().contains("usted") or en.to_lower().contains("formal") or en.to_lower().contains("casual"):leaks.append(cid+":"+str(k)+" en")
		for it in chapters[cid].train+chapters[cid].boss.items:
			var i=BI.for_item(it,false,false,a)
			if not str(i.key) in ["concept","own"]:fallback.append(str(it.id))
	t.check(bad.is_empty(),"authored intents are short, in Spanish and English, with a known icon %s"%str(bad))
	t.check(leaks.is_empty(),"no authored intent names usted or tú %s"%str(leaks))
	t.check(fallback.is_empty(),"every training and boss line has an authored intent on its first try %s"%str(fallback))
	# A "concept|mode" key wins over the plain concept key.
	var c05=chapters["c05"].intents
	t.check(BI.for_item(boss_item("c05","c05_b02"),false,false,c05).es==str(c05["c05_gustar|listen"].es) and BI.for_item(chapters["c05"].train[0],false,false,c05).es==str(c05["c05_gustar"].es),"a mode-specific intent wins for that mode only")
	# The heuristics stay as the fallback when the chapter has no intent for a concept.
	var odd=boss_item("c09","c09_b01").duplicate(true);odd["concept"]="c09_none"
	t.check(BI.for_item(odd,false,false,chapters["c09"].intents).key=="pret","no authored intent: the heuristics read the line")
	t.check(BI.authored_for(odd,{}).is_empty() and BI.authored_for({"concept":"x"},{"x":{"es":""}}).is_empty(),"empty or missing authored intents are ignored")
	var own={"es":"x","mode":"listen","concept":"c09_evento","intent":{"es":"Te va a cantar","en":"A song","icon":"listen"}}
	t.check(BI.for_item(own,false,false,chapters["c09"].intents).es=="Te va a cantar","an explicit intent on the line still wins")
	var long=BI.authored_for(boss_item("c11","c11_b01"),chapters["c11"].intents)
	t.check(long.get("fast",false)==true,"a long listen line still reads «Larga» with an authored intent")

func counter(t):
	# Equal semantic answers and identical timing: English/timing wait must
	# change the memory grade, never fight damage, shield, stars, or pay.
	var a=Training.new(stub(t));a.open("c01","boss");a.action("hz_a")
	var b=Training.new(stub(t));b.open("c01","boss");b.action("hz_a")
	var concept=str(a.item().concept)
	for f in [a,b]:
		var m=f.game.profile.memory
		m.expose_id(f.game.profile.d,m.card_id(concept),"chapter",NOW-86400)
	b.action("hz_prev");b.action("hz_prev");late(b)
	pick(a,true);pick(b,true)
	t.check(a.strike_available() and b.strike_available() and not a.countered and not b.countered,"both reply paths prepare the same counter")
	var memory_b=int(b.game.profile.d.memory.clock)
	timed(a);timed(b)
	t.check(a.countered and b.countered and a.shield==1 and b.shield==1 and a.counters==b.counters and is_equal_approx(a.respect,b.respect) and a.beats==b.beats and a.pesos==b.pesos,"help, hiding help, and waiting do not affect counter or rewards")
	t.check(int(row(b.game,concept).get("assisted",0))==1 and int(row(a.game,concept).get("cold",0))==1,"assisted recognition remains separate")
	t.check(int(b.game.profile.d.memory.clock)==memory_b and b.result().choice_help.help==1,"strike never creates an extra memory grade")
	var hp=b.pv;var xp=b.xp;var before=b.respect
	b.strike();b.resolve(2.0)
	t.check(b.counters==1 and b.shield==1 and b.respect==before and b.pv==hp and b.xp==xp,"a completed hit cannot be farmed by repeated dispatch")
	# B or timer expiry on the actual action gives ordinary damage.
	var slow=Training.new(stub(t));slow.open("c01","boss");slow.action("hz_a");pick(slow,true)
	slow.action("hz_b")
	t.check(slow.strike_done and not slow.countered and is_equal_approx(slow.respect,slow.respect_max-slow.BASE_HIT),"B takes a normal hit without timing")
	var expired=Training.new(stub(t));expired.open("c01","boss");expired.action("hz_a");pick(expired,true)
	expired.action("hz_a");expired.tick(2.0)
	t.check(expired.strike_done and not expired.countered and is_equal_approx(expired.respect,expired.respect_max-expired.BASE_HIT),"timing out the started strike still lands normally")
	t.check(a.hitstop>slow.hitstop and a.lunge_len>slow.lunge_len and a.sparks.size()>slow.sparks.size(),"a counter has heavier feedback")
	# Clinic retains plain strikes, elite is a narrower mechanical challenge.
	var cl=Training.new(stub(t));cl.open_items(chapters["c01"].train.slice(0,3));pick(cl,true);timed(cl)
	t.check(not cl.has_layer() and not cl.countered and cl.shield==0 and cl.counters==0,"Clinic timed strike gives no shield")
	var el=Training.new(stub(t));el.open("c01","elite");el.action("hz_a");pick(el,true);timed(el,.105)
	t.check(not el.countered and el.counter_radius()<a.counter_radius(),"elite target is narrower than boss target")
	# Shield blocks one miss independent of which language support was used.
	var sh=Training.new(stub(t));sh.open("c01","boss");sh.action("hz_a")
	for i in range(sh.SHIELD_AT):
		sh.action("hz_prev");crit_and_next(sh)
	t.check(sh.shield==sh.SHIELD_AT,"three counters with available English fill the shield")
	var pv=sh.pv;var clock=int(sh.game.profile.d.memory.clock);var id=str(sh.item().id)
	pick(sh,false)
	t.check(sh.pv==pv and sh.shielded and sh.shield==0 and sh.missed.has(id) and int(sh.game.profile.d.memory.clock)==clock+1,"shield blocks one miss but records its evidence")
	sh.action("hz_a");pick(sh,false)
	t.check(sh.pv==pv-sh.MISS_COST.boss,"empty shield: next miss costs normal PV")

func no_timer(t):
	var g=stub(t);var d=g.profile.d
	var tr=Training.new(g);tr.open("c02","boss");tr.action("hz_a")
	var clock=int(d.memory.clock);var id=str(tr.item().id);var pv=tr.pv
	for i in range(120):tr.tick(1.0)
	t.check(tr.phase=="ask" and str(tr.item().id)==id and tr.pv==pv and int(d.memory.clock)==clock,"two minutes of waiting in a boss turn changes nothing")
	t.check(not tr.strike_available(),"no combat action is available before a response")
	pick(tr,true)
	t.check(tr.phase=="right" and tr.right==1 and int(d.memory.clock)==clock+1,"the late answer still counts")
	for i in range(30):tr.tick(1.0)
	t.check(tr.phase=="right" and tr.strike_available() and tr.strike_t==0.0,"the feedback and ready screen wait too")

func serious(t):
	var tr=Training.new(stub(t));tr.open("c01","boss");tr.action("hz_a")
	var hard=tr.hard_concept()
	t.check(hard==str(chapters["c01"].boss.get("hard","")),"the boss's hardest point comes from chapters.json")
	crit_and_next(tr)
	t.check(not tr.serious and tr.answered()==1,"a perfect first line (Counter and critical) does not skip phase 1")
	pick(tr,true);tr.action("hz_b")
	t.check(tr.serious and tr.banner_t>0 and tr.answered()==tr.serious_after() and tr.serious_after()==2,"after a third of the lines (two of six): «¡Se puso serio!»")
	t.check(tr.queue.size()>=3,"the second phase starts with at least three lines left")
	var hard_left=0
	for q in tr.queue:if str(tr.items[int(q)].concept)==hard:hard_left+=1
	var front_ok=true
	for k in range(hard_left):front_ok=front_ok and str(tr.items[int(tr.queue[k])].concept)==hard
	t.check(hard_left==0 or front_ok,"its hardest lines move to the front")
	t.check(tr.next_intent().get("serious",false)==true,"the next move reads as serious")
	var size=tr.queue.size()
	tr.action("hz_a")
	t.check(tr.intent.get("serious",false)==true and tr.queue.size()==size,"nothing is added: only the order shifts")
	t.check(Training.new(null).hard_concept()=="","no chapter: no hard point")
	var guard=0
	while tr.phase=="ask" and guard<20:
		guard+=1;crit_and_next(tr)
	t.check(tr.won and tr.stars()==3,"a serious boss still ends in a clean win")
	var tn=Training.new(stub(t));tn.open("c01","train")
	while tn.phase=="ask":right_and_next(tn)
	t.check(not tn.serious,"training never gets serious")

func boss_art(t):
	var g=stub(t)
	var tr=Training.new(g);tr.open("c01","boss")
	t.check(tr.boss_art_ref()=="portraits:carmen" and tr.boss_portrait()!=null,"Abuela's boss slot is her own portrait")
	var missing=[]
	for cid in chapters:
		var b=Training.new(g);b.open(cid,"boss")
		if not b.boss_art_ref().is_empty() and b.boss_portrait()==null:missing.append(cid)
	t.check(missing.is_empty(),"every boss art key points at an existing portrait %s"%str(missing))
	var c08=Training.new(g);c08.open("c08","boss")
	t.check(c08.boss_art_ref()=="" and c08.boss_portrait()==null and str(c08.person(str(c08.chapter.boss.who)).name)!="","no portrait: the speaker's own name card fills the big slot (no stand-in guardian)")
	var odd=Training.new(g);odd.open("c01","boss")
	odd.chapter=odd.chapter.duplicate(true);odd.chapter.boss["art"]="portraits:nobody"
	t.check(odd.boss_portrait()==null,"an unknown art key falls back to the guardian")
	odd.chapter.boss["art"]="nonsense";t.check(odd.boss_art_ref()=="","a malformed art key is ignored")
	odd.chapter.boss.erase("art");t.check(odd.boss_art_ref()=="","no art key: guardian")
	var c13=Training.new(g);c13.open("c13","boss")
	t.check(c13.boss_on_call(),"Tía Tachi's boss is framed as a video call")
	t.check(not tr.boss_on_call(),"Abuela is there in person")

func finale(t):
	var g=stub(t);var tr=Training.new(g);var got=[]
	tr.finished.connect(func(r):got.append(r))
	tr.open("c01","boss");tr.action("hz_a")
	for i in range(tr.items.size()-1):right_and_next(tr)
	pick(tr,true);tr.action("hz_b")
	t.check(tr.queue.is_empty() and tr.slowmo>0,"the final blow starts slow motion")
	tr.tick(.3)
	t.check(tr.slowmo<tr.SLOWMO_TIME,"slow motion runs in real time")
	tr.action("hz_a")
	t.check(tr.phase=="end" and tr.finale_t<tr.FINALE_TIME and tr.active,"the win moment plays before the card")
	tr.tick(.5);t.check(tr.stamp==0.0,"the card waits for the ribbon to land")
	tr.action("hz_a")
	t.check(tr.active and tr.finale_t>=tr.FINALE_TIME and got.is_empty(),"A skips the win moment to the card")
	tr.action("hz_a")
	t.check(not tr.active and got.size()==1 and got[0].won,"then A closes the card")
	g.profile.d.reduce_motion=true
	var calm=Training.new(g);calm.open("c01","boss");calm.action("hz_a")
	while calm.phase=="ask":right_and_next(calm)
	t.check(calm.phase=="end" and calm.slowmo==0.0 and calm.finale_t>=calm.FINALE_TIME,"reduced motion: no slow motion, straight to the card")
	g.profile.d.reduce_motion=false

func saved_at_end(t):
	var g=Recorder.new()
	var base=stub(t);g.content=base.content;g.profile=base.profile
	var tr=Training.new(g);var got=[]
	tr.finished.connect(func(r):got.append(r))
	tr.open("c02","train")
	var guard=0
	while tr.phase!="end" and guard<60:
		guard+=1;right_and_next(tr)
	t.check(tr.phase=="end" and g.calls.size()==1 and tr.recorded,"the win is recorded when the fight ends, before the end card closes")
	t.check(g.calls.size()==1 and g.calls[0].get("won",false) and g.calls[0].get("recorded",false),"the recorded result is a win flagged as recorded")
	t.check(tr.paid_line().contains("sin pesos nuevos"),"a replay that pays nothing says so on the card")
	g.pay={"cash":31,"xp":24,"ribbon":false,"unlocked":"","first":true};tr.payout=g.pay
	t.check(tr.paid_line().contains("+31 pesos") and tr.paid_line().contains("+24 XP"),"the card shows what was really paid")
	tr.action("hz_a")
	t.check(got.size()==1 and got[0].get("recorded",false) and g.calls.size()==1,"closing the card emits once and records nothing new")
	# A boss win carries the ribbon and the unlocked chapter onto the card.
	var b=Training.new(g);b.open("c01","boss");b.action("hz_a")
	g.pay={"cash":45,"xp":40,"ribbon":true,"unlocked":"c02","first":true}
	guard=0
	while b.phase!="end" and guard<40:
		guard+=1;right_and_next(b)
	t.check(b.payout.get("ribbon",false) and b.unlocked_name().contains(str(chapters["c02"].name)),"boss end card names the chapter it opens")
	t.check(not b.ribbon_text().contains(str(chapters["c01"].ribbon.en)) and b.ribbon_text_en()==str(chapters["c01"].ribbon.en),"ribbon line: Spanish and English on separate lines")

func feel(t):
	var g=stub(t);var tr=Training.new(g)
	tr.open("c01","train")
	t.check(tr.choice_keys()==" ".join(tr.KEYS.slice(0,tr.order.size())),"footer lists only the keys on screen")
	pick(tr,true)
	t.check(tr.sparks.size()>=9,"a right answer throws combo sparks")
	tr.resolve(1.0)
	t.check(tr.hitstop>0 and tr.jolt>0,"the hit starts a hit stop and a camera jolt")
	var lunge=tr.lunge;var sparks=tr.sparks.duplicate(true)
	tr.tick(.05)
	t.check(tr.lunge==lunge and tr.sparks.size()==sparks.size() and tr.sparks[0].p==sparks[0].p,"hit stop freezes the whole scene")
	tr.tick(.1)
	t.check(tr.hitstop==0.0,"then the scene moves again")
	g.profile.d.reduce_motion=true
	var calm=Training.new(g);calm.open("c01","train");pick(calm,true)
	t.check(calm.sparks.is_empty(),"reduced motion: no sparks")
	t.check(tr.foe_name()=="Guardián del entrenamiento","training foe is the room's guardian")
	var b=Training.new(g);b.open("c01","boss")
	t.check(b.foe_name()==str(b.person(str(chapters["c01"].boss.who)).name) and b.guardian_art()!=tr.guardian_art(),"the boss has its own name and art")
	# The chapter hook shows only when it names a word of this line.
	var it={"hook":"Elders get usted.","choices":[{"es":"Muy bien, ¿y usted?","ok":true},{"es":"No, gracias.","ok":false}],"es":"x"}
	t.check(tr.hook_fits(it,it.choices[0]) and tr.hook_fits(it,it.choices[1]),"hook shown when the right line uses its word")
	var it2={"hook":"Elders get usted.","choices":[{"es":"Sí, con gusto.","ok":true},{"es":"No, gracias.","ok":false}],"es":"x"}
	t.check(not tr.hook_fits(it2,it2.choices[1]),"hook hidden when it is not about this line")
	var it3={"hook":"Emily and the brothers get eres.","choices":[{"es":"Soy el novio de Emily.","ok":true},{"es":"Es el novio de Emily.","ok":false}],"es":"x"}
	t.check(not tr.hook_fits(it3,it3.choices[0]),"a name in the hook is not a reason to show it")

func decks(t):
	var tr=Training.new(stub(t))
	for id in chapters:
		tr.chapter=chapters[id]
		t.check(tr.deck_items("train").size()==chapters[id].train.size(),"every training item of %s is playable"%id)
		t.check(tr.deck_items("boss").size()==chapters[id].boss.items.size(),"every boss item of %s is playable"%id)

func brief(t):
	var g=stub(t);var tr=Training.new(g);var d=g.profile.d
	var clock=int(d.memory.clock)
	tr.open("c01","brief")
	var ch=chapters["c01"]
	t.check(tr.active and tr.phase=="brief" and tr.cards.size()==ch.brief.size(),"door opens the brief cards in order")
	t.check(tr.deck=="train","a brief open becomes the training deck")
	tr.action("hz_a")
	t.check(tr.card==1 and g.last_voice==str(ch.brief[1].es),"voiced scene line plays on its card")
	t.check(tr.english,"guided brief opens with meaning")
	tr.action("hz_y");t.check(not tr.english,"Y hides English in the brief")
	tr.action("hz_y");t.check(tr.english,"Y restores English again")
	var heard=g.spoken.size()
	tr.action("hz_lb");t.check(g.spoken.size()==heard+1 and g.last_voice==str(ch.brief[1].es),"LB replays the card")
	tr.action("hz_b");t.check(tr.card==0 and tr.phase=="brief","B goes back one card")
	tr.action("hz_a")
	var examples=0;var guard=0
	while tr.phase=="brief" and guard<40:
		guard+=1
		var c=tr.cards[tr.card]
		if str(c.kind)=="example":
			examples+=1
			if tr.hearable(c):
				t.check(not tr.revealed,"voiced example %d is heard before it is shown"%examples)
				var at=tr.card
				tr.action("hz_a")
				t.check(tr.revealed and tr.card==at,"first A reveals the example text")
			else:t.check(tr.revealed,"example %d with no recording shows at once (no silent wait)"%examples)
		if c.get("door_visit",false)==true and tr.door_visit.stage=="visit":
			while tr.door_visit.selected!=int(tr.door_visit.entry().target):tr.action("hz_right")
		tr.action("hz_a")
	t.check(examples==3,"three examples in the brief")
	t.check(tr.phase=="ask" and tr.items.size()==ch.train.size() and tr.pv==tr.pv_max,"brief flows into the training fight")
	t.check(int(d.memory.clock)==clock,"the brief grades nothing")
	tr.tick(120.0)
	t.check(tr.phase=="ask" and int(d.memory.clock)==clock,"no answer clock: waiting changes nothing")
	# A listening example never silently changes the meaning of A.
	var tr2=Training.new(stub(t));tr2.open("c01","brief")
	var g2=0
	while g2<20 and not (str(tr2.cards[tr2.card].kind)=="example" and not tr2.revealed):
		g2+=1;tr2.action("hz_a")
	t.check(tr2.phase=="brief" and not tr2.revealed,"a recorded example reached")
	if tr2.phase=="brief" and not tr2.revealed:
		var at=tr2.card
		tr2.tick(30.0);t.check(not tr2.revealed and tr2.card==at,"waiting never changes See the line into Next")
		tr2.action("hz_lb");t.check(not tr2.revealed and tr2.card==at,"replaying never skips the example")
		tr2.action("hz_a");t.check(tr2.revealed and tr2.card==at,"A after any wait reveals the same example")
		tr2.tick(30.0);t.check(tr2.revealed and tr2.card==at,"revealed model waits until the player advances")
		tr2.action("hz_a");t.check(tr2.card==at+1,"only the next A advances")
	# An unvoiced example card is shown straight away.
	var tr3=Training.new(stub(t));tr3.open("c01","brief")
	tr3.cards=[{"kind":"example","es":"Línea sin grabación de prueba.","en":"Test line.","why":"x"}];tr3.card=0;tr3.show_card()
	t.check(tr3.revealed,"no recording: the example is not hidden behind Escucha")
	tr3.cards[0].voiced=true;tr3.show_card()
	t.check(tr3.revealed,"an authored voice marker without a file does not hide the text")
	var muted=stub(t);muted.profile.d.voice=false
	var m=Training.new(muted);m.open("c01","brief")
	m.cards=[ch.brief[6]];m.card=0;m.show_card()
	t.check(m.revealed,"voices disabled: a recorded example is readable immediately")

func order(t):
	var g=stub(t);var a=Training.new(g);var b=Training.new(g)
	a.open("c02","train");b.open("c02","train")
	t.check(a.order==b.order and a.order.size()==a.item().choices.size(),"choice order is the same for the same item and day")
	var changed=0
	for it in a.items:
		var x=a.shuffle_for(it,0)
		a.day+=1
		if a.shuffle_for(it,0)!=x:changed+=1
		a.day-=1
		t.check(a.shuffle_for(it,1).find(a.correct_index(it))!=x.find(a.correct_index(it)),"a retry moves the right answer "+str(it.id))
	t.check(changed>0,"another day reshuffles some items")

func right_path(t):
	var g=stub(t);var tr=Training.new(g);var d=g.profile.d
	tr.open("c01","train")
	var cash=int(d.cash);var clock=int(d.memory.clock)
	var it=tr.item();var id=str(it.id)
	t.check(tr.phase=="ask" and g.last_voice==str(it.es),"voiced prompt plays on its own")
	# These checks are about strikes, after an intentionally long reply pause.
	late(tr);pick(tr,true)
	t.check(tr.phase=="right" and int(d.memory.clock)==clock+1,"right answer graded once")
	var tk=str(tr.run_tickets.get("%s#0"%id,""))
	t.check(not tk.is_empty() and d.memory.tickets.has(tk),"each answer gets its own memory ticket")
	t.check(str(d.memory.tickets.get(tk,{}).get("context",""))=="chapter","training answers keep the chapter context")
	t.check(tr.respect==tr.respect_max and not tr.strike_done,"strike bar open after a right answer")
	tr.action("hz_lb");t.check(g.last_voice==str(it.choices[tr.picked].es),"LB replays the right line")
	tr.action("hz_a");tr.tick(1.2)
	t.check(tr.strike_done and is_equal_approx(tr.respect,tr.respect_max-tr.BASE_HIT),"ignored strike still deals baseline damage")
	tr.action("hz_a")
	t.check(tr.phase=="ask" and tr.current==1 and tr.right==1,"next prompt after a right answer")
	late(tr);pick(tr,true);timed(tr)
	t.check(tr.strike_grade=="crit" and tr.crits==1 and is_equal_approx(tr.respect,tr.respect_max-3*tr.BASE_HIT-tr.TRAIN_COUNTER_BONUS),"center strike is a critical x2")
	tr.action("hz_a")
	late(tr);pick(tr,true);tr.action("hz_a");tr.tick(.01);tr.action("hz_a")
	t.check(tr.strike_grade=="glance" and tr.right==3,"late or early strike is a glance and still counts")
	t.check(int(d.cash)==cash and tr.pesos==6 and tr.xp==12,"fixed rewards are tallied for the caller, not paid here")
	t.check(g.sounds.has("ok") and g.sounds.has("crit"),"right and crit sounds")

func wrong_path(t):
	var g=stub(t);var tr=Training.new(g);var d=g.profile.d
	tr.open("c01","train")
	var cash=int(d.cash);var xp=int(d.xp);var clock=int(d.memory.clock)
	var it=tr.item();var id=str(it.id);var miss_index=tr.current
	var first_slot=slot_for(tr,true)
	var before=row(g,str(it.concept))
	pick(tr,false)
	t.check(tr.phase=="wrong" and tr.pv==tr.pv_max-tr.MISS_COST.train,"wrong answer spends PV inside the fight")
	t.check(g.last_voice==str(it.choices[tr.correct_index(it)].es),"the right line is spoken")
	t.check(int(tr.queue[1])==miss_index and int(tr.queue[0])!=miss_index,"missed line returns after one other prompt")
	t.check(int(d.memory.clock)==clock+1 and tr.missed==[id] and tr.first[id]==false,"miss graded once and listed")
	var note=g.profile.memory.journal(d)
	t.check(not note.is_empty() and str(note[0].get("why",""))==str(it.choices[tr.picked].why),"the clinic notebook keeps why the pick was wrong")
	t.check(int(d.cash)==cash and int(d.xp)==xp,"a miss costs no pesos or XP")
	t.check(int(row(g,str(it.concept)).get("stage",0))>=int(before.get("stage",0)),"a miss never lowers the stage")
	tr.action("hz_lb");t.check(g.last_voice==str(it.choices[tr.correct_index(it)].es),"LB replays the right line after a miss")
	tr.action("hz_a")
	t.check(tr.phase=="ask" and tr.current!=miss_index,"one other prompt comes first")
	right_and_next(tr)
	t.check(tr.current==miss_index and int(tr.attempts[id])==1,"then the missed line is back")
	t.check(slot_for(tr,true)!=first_slot,"the right answer moved on the retry")
	t.check(tr.english and tr.english_seen,"training retry shows the English line")
	var assisted=int(row(g,str(it.concept)).get("assisted",0))
	pick(tr,true)
	t.check(int(row(g,str(it.concept)).get("assisted",0))==assisted+1,"a retry after a miss is graded as assisted")
	t.check(tr.first[id]==false,"first try stays a miss on the card")
	t.check(tr.pesos==4 and tr.xp==8,"the retry still pays the line: a miss never costs its pesos")

func tickets(t):
	var g=stub(t);var tr=Training.new(g);var d=g.profile.d
	tr.open("c03","train")
	var clock=int(d.memory.clock)
	pick(tr,true)
	for a in ["hz_x","hz_y","hz_lb"]:tr.action(a)
	t.check(int(d.memory.clock)==clock+1,"buttons after an answer never grade it again")
	tr.action("hz_b");tr.action("hz_a")
	t.check(int(d.memory.clock)==clock+1,"moving on does not grade")
	# English before answering counts as help.
	var it=tr.item();var assisted=int(row(g,str(it.concept)).get("assisted",0))
	tr.action("hz_prev");t.check(tr.english and tr.english_seen,"LT shows English in the fight")
	tr.action("hz_prev");t.check(not tr.english and tr.english_seen,"hiding it again still counts as seen")
	pick(tr,true)
	t.check(int(row(g,str(it.concept)).get("assisted",0))==assisted+1,"English seen before answering is assisted")
	# A new run the same day is new evidence: its answers are graded, misses included.
	var again=Training.new(g);again.open("c03","train")
	var c2=int(d.memory.clock)
	pick(again,false)
	t.check(int(d.memory.clock)==c2+1,"a replay the same day grades its answers (fresh tickets)")
	t.check(again.run_tickets.size()==1,"one ticket for that one answer")
	for a in ["hz_lb","hz_b","hz_x","hz_y"]:again.action(a)
	t.check(int(d.memory.clock)==c2+1,"buttons after the replay's answer do not grade it again")
	# The same answer processed twice reuses its ticket.
	var key=again.run_tickets.keys()[0]
	var r1=g.profile.remember(str(again.items[0].concept),true,false,"chapter",str(again.run_tickets[key]),3)
	t.check(int(d.memory.clock)==c2+1 and r1.get("grade",-1)==0,"reprocessing one answer is not a second grade")

func ko(t):
	var g=stub(t);var tr=Training.new(g);var d=g.profile.d
	tr.open("c02","train")
	right_and_next(tr)
	var pesos=tr.pesos;var cash=int(d.cash)
	var misses=int(ceil(float(tr.pv_max)/float(tr.MISS_COST.train)))
	for i in range(misses):
		t.check(tr.phase=="ask","still fighting before miss %d"%(i+1))
		pick(tr,false)
		if i<misses-1:tr.action("hz_a")
	t.check(tr.pv==0 and tr.phase=="wrong","last miss still shows its feedback first")
	tr.action("hz_a")
	t.check(tr.phase=="ko","then the KO card")
	var clock=int(d.memory.clock)
	tr.action("hz_a")
	t.check(tr.phase=="ask" and tr.pv==tr.pv_max and tr.kos==1,"KO restarts the fight at full PV")
	t.check(tr.queue.size()==tr.items.size() and tr.respect==tr.respect_max,"the whole deck comes back")
	t.check(tr.pesos==pesos and int(d.cash)==cash and int(d.memory.clock)==clock,"KO keeps rewards and grades nothing")
	t.check(tr.missed.size()>=1 and tr.wrong==misses,"misses stay listed after a KO")
	var guard=0
	while tr.phase!="end" and guard<60:
		guard+=1;right_and_next(tr)
	t.check(tr.phase=="end" and tr.won,"the restarted fight can be won")

func stars(t):
	var g=stub(t);var tr=Training.new(g)
	var got=[]
	tr.finished.connect(func(r):got.append(r))
	tr.open("c03","train")
	var clock=int(g.profile.d.memory.clock)
	while tr.phase=="ask":crit_and_next(tr)
	t.check(tr.phase=="end" and tr.won and tr.stars()==3 and tr.respect==0.0,"on-time run: three stars and no Respeto left")
	t.check(int(g.profile.d.memory.clock)==clock+tr.items.size(),"one grade per answer over the run")
	tr.action("hz_a")
	t.check(not tr.active and got.size()==1,"finished emits once")
	var r=got[0] if got.size()==1 else {}
	t.check(r.get("chapter","")=="c03" and r.get("deck","")=="train" and r.get("stars",0)==3 and r.get("won",false) and r.get("right",0)==tr.items.size() and r.get("wrong",-1)==0 and r.get("missed_ids",[1])==[],"result fields after a clean run")
	tr.action("hz_a");t.check(got.size()==1,"no second emit")
	var tr2=Training.new(stub(t));tr2.open("c04","train")
	var guard=0;var misses=0
	while tr2.phase=="ask" and guard<60:
		guard+=1
		if misses<3 and int(tr2.attempts.get(str(tr2.item().id),0))==0:
			misses+=1;wrong_and_next(tr2)
		else:crit_and_next(tr2)
	var r2=tr2.result()
	t.check(r2.won and r2.wrong==3 and r2.missed_ids.size()==3 and r2.right==tr2.items.size(),"misses are counted and listed")
	t.check(r2.stars==3,"misses never lower the stars: on-time strikes keep all three")
	t.check(tr2.paid_line().contains("Bien a la primera: %d de %d"%[tr2.items.size()-3,tr2.items.size()]),"first-try accuracy stays on the card as feedback")
	var tr3=Training.new(stub(t));tr3.open("c03","train")
	while tr3.phase=="ask":right_and_next(tr3)
	t.check(tr3.won and tr3.stars()==1,"ignored strikes: a win with one star")
	var tr4=Training.new(stub(t));tr4.open("c03","train")
	while tr4.phase=="ask":
		pick(tr4,true);timed(tr4,.2);tr4.action("hz_a")
	t.check(tr4.won and tr4.stars()==2,"strikes near the mark: two stars")

func boss(t):
	var g=stub(t);var tr=Training.new(g)
	var ch=chapters["c01"]
	tr.open("c01","boss")
	t.check(tr.phase=="brief" and tr.cards.size()==1 and str(tr.cards[0].es)==str(ch.boss.intro.es),"boss opens with its intro")
	tr.action("hz_a")
	t.check(tr.phase=="ask" and tr.deck=="boss" and tr.items.size()==ch.boss.items.size() and str(tr.item().id)==str(ch.boss.items[0].id),"boss deck uses the boss lines")
	t.check(not tr.english,"boss starts with no English")
	var it=tr.item();var assisted=int(row(g,str(it.concept)).get("assisted",0))
	tr.action("hz_prev");pick(tr,true)
	t.check(int(row(g,str(it.concept)).get("assisted",0))==assisted+1,"English pressed in a boss fight is assisted")
	timed(tr);tr.action("hz_a")
	var miss_id=str(tr.item().id)
	wrong_and_next(tr);crit_and_next(tr)
	t.check(str(tr.item().id)==miss_id and not tr.english,"boss retry gets no English unless pressed")
	var guard=0
	while tr.phase=="ask" and guard<40:
		guard+=1;crit_and_next(tr)
	var r=tr.result()
	t.check(r.won and r.deck=="boss" and r.boss_kind=="room" and r.get("ribbon",{}).get("name","")==str(ch.ribbon.name),"boss win carries the ribbon")
	t.check(r.stars==3 and r.missed_ids==[miss_id],"a boss miss does not lower the stars")
	var waited=Training.new(stub(t));waited.open("c01","boss");waited.action("hz_a")
	while waited.phase=="ask":
		late(waited);right_and_next(waited)
	t.check(waited.won and waited.stars()==1 and waited.result().counters==0,"no counters and no strikes: one star (the counter changes the outcome)")
	# Chase bosses report their chase ids for the caller.
	var c11=Training.new(stub(t));c11.open("c11","boss");c11.action("hz_a")
	while c11.phase=="ask":right_and_next(c11)
	t.check(c11.result().boss_kind=="chase" and c11.result().chase_ids==chapters["c11"].boss.chase_ids,"chase boss result names its chase")
	# Elite: boss lines only, mirror order, no hints.
	var el=Training.new(stub(t));el.open("c01","elite");el.action("hz_a")
	var ids=[];for x in el.items:ids.append(str(x.id))
	var want=[];for x in ch.boss.items:want.push_front(str(x.id))
	t.check(el.deck=="elite" and ids==want,"elite is the boss lines in mirror order")
	el.action("hz_prev")
	t.check(not el.english and not el.english_seen and not el.message.is_empty(),"elite has no English hint")
	t.check(el.pv_max==el.PV_MAX.elite and el.MISS_COST.elite>el.MISS_COST.train,"elite hits harder")
	while el.phase=="ask":right_and_next(el)
	t.check(el.result().won and not el.result().has("ribbon"),"elite win gives no second ribbon")

func leave(t):
	var g=stub(t);var tr=Training.new(g);var got=[]
	tr.finished.connect(func(r):got.append(r))
	tr.open("c05","train");right_and_next(tr)
	var clock=int(g.profile.d.memory.clock)
	tr.action("hz_menu")
	t.check(not tr.active and got.size()==1 and got[0].left and not got[0].won and got[0].stars==0,"menu leaves the fight without a win")
	t.check(int(g.profile.d.memory.clock)==clock,"leaving grades nothing")
	var b=Training.new(stub(t));var got2=[]
	b.finished.connect(func(r):got2.append(r))
	b.open("c05","brief");b.action("hz_b")
	t.check(not b.active and got2.size()==1 and got2[0].left,"B on the first brief card returns to the building")
	var bad=Training.new(stub(t));bad.open("c99","train")
	t.check(not bad.active,"unknown chapter does not open")
	tr.action("hz_a");t.check(got.size()==1,"actions after closing do nothing")

# Skill can end a boss early: two thirds of the lines in, Respeto may break. Spared lines are
# paid, never graded and never a miss; a pending retry or an unpracticed point is never spared.
func early_break(t):
	var g=stub(t);var d=g.profile.d
	# The chapter's training comes first, as in the game: its points are met before the boss.
	var pre=Training.new(g);pre.open("c01","train")
	var pg=0
	while pre.phase=="ask" and pg<40:
		pg+=1;right_and_next(pre)
	var tr=Training.new(g);tr.open("c01","boss");tr.action("hz_a")
	var clock=int(d.memory.clock);var asked=0;var guard=0
	while tr.phase=="ask" and guard<20:
		guard+=1;asked+=1;crit_and_next(tr)
	t.check(tr.won and tr.phase=="end","an all-Counter boss run is won")
	t.check(asked>=tr.break_after() and asked<tr.items.size() and asked+tr.spared.size()==tr.items.size(),"a clean Counter run breaks the boss early (%d of %d lines asked)"%[asked,tr.items.size()])
	t.check(int(d.memory.clock)==clock+asked,"spared lines are never graded")
	var spared_missed=false
	for sid in tr.spared:spared_missed=spared_missed or tr.missed.has(sid)
	t.check(not spared_missed and tr.missed.is_empty(),"spared lines are never misses")
	t.check(tr.pesos==4*tr.items.size() and tr.xp==8*tr.items.size(),"spared lines are paid like right answers: skill never pays less")
	t.check(tr.result().get("spared",[]).size()==tr.spared.size() and tr.paid_line().contains("de %d"%asked),"the card counts only the lines asked")
	var lost=[]
	for it in tr.items:
		if tr.spared.has(str(it.id)) and not tr.practiced(str(it.concept)):lost.append(str(it.id))
	t.check(lost.is_empty(),"a break never skips a point not met yet %s"%str(lost))
	# A fresh save (no training met): a point never seen is never spared.
	var cold=Training.new(stub(t));cold.open("c01","boss");cold.action("hz_a")
	guard=0
	while cold.phase=="ask" and guard<20:
		guard+=1;crit_and_next(cold)
	var cold_lost=[]
	for it in cold.items:
		if cold.spared.has(str(it.id)) and not cold.cleared.keys().any(func(x):return str(cold.items.filter(func(o):return str(o.id)==str(x))[0].concept)==str(it.concept)):cold_lost.append(str(it.id))
	t.check(cold.won and cold_lost.is_empty(),"with nothing practiced, only points already answered in the fight are spared %s"%str(cold_lost))
	# Without Counters or strikes every line is asked, as before.
	var slow=Training.new(stub(t));slow.open("c01","boss");slow.action("hz_a")
	var n=0;guard=0
	while slow.phase=="ask" and guard<20:
		guard+=1;n+=1;late(slow);right_and_next(slow)
	t.check(slow.won and n==slow.items.size() and slow.spared.is_empty(),"plain hits ask every line")
	# A missed line waiting for its retry is never spared.
	var m=Training.new(stub(t));m.open("c01","boss");m.action("hz_a")
	crit_and_next(m);crit_and_next(m);crit_and_next(m)
	var mid=str(m.item().id)
	wrong_and_next(m)
	guard=0
	while m.phase=="ask" and guard<20:
		guard+=1;crit_and_next(m)
	t.check(m.won and not m.spared.has(mid) and int(m.attempts.get(mid,0))>=2,"a pending retry is asked again before the boss breaks")
	# Training never breaks early.
	var tn=Training.new(stub(t));tn.open("c01","train")
	var tq=0;guard=0
	while tn.phase=="ask" and guard<30:
		guard+=1;tq+=1;crit_and_next(tn)
	t.check(tn.won and tq==tn.items.size() and tn.spared.is_empty(),"training always asks every line")
	# A KO restart asks the whole boss again and starts phase 1 over.
	var k=Training.new(stub(t));k.open("c01","boss");k.action("hz_a")
	crit_and_next(k);crit_and_next(k);k.restart_after_ko()
	t.check(k.answered()==0 and not k.serious and k.spared.is_empty() and k.queue.size()==k.items.size(),"after a KO the count starts over")

func guided_intro(t):
	var g=stub(t);var tr=Training.new(g);var d=g.profile.d
	tr.open("c01","brief");tr.action("hz_rb")
	t.check(tr.phase=="ask" and tr.english and tr.english_seen and tr.safe_rehearsal,"first guided turn gives meanings even if the brief was skipped")
	var first_id=str(tr.item().id);var concept=str(tr.item().concept);var pv=tr.pv
	tr.action("hz_prev")
	t.check(not tr.english and tr.english_seen,"hiding seen meanings cannot manufacture unaided evidence")
	pick(tr,false)
	t.check(tr.phase=="wrong" and tr.pv==pv and tr.safe_rehearsal and tr.missed.has(first_id),"first unfamiliar guided miss keeps HP and queues correction")
	t.check(int(row(g,concept).cold)==0,"safe miss gives no independent evidence")
	tr.action("hz_a");right_and_next(tr)
	t.check(str(tr.item().id)==first_id and tr.english and not tr.safe_rehearsal,"missed line returns with meanings; subsequent attempt is a normal combat turn")
	var before=int(row(g,concept).get("assisted",0))
	pick(tr,true)
	t.check(int(row(g,concept).get("assisted",0))==before+1 and int(row(g,concept).cold)==0,"helped retry records only assisted recognition")
	# An advanced entry can start unaided; requesting English still works.
	var a=stub(t);a.profile.d.immersion=false
	var advanced=Training.new(a);advanced.open("c01","brief");advanced.action("hz_rb")
	t.check(not advanced.english and not advanced.safe_rehearsal and not advanced.strike_available(),"advanced entry waits for a reply")
	advanced.action("hz_prev");t.check(advanced.english and advanced.english_seen,"advanced entry can request meanings")
	# Reopening a completed chapter must not turn a repeat into free practice.
	var b=stub(t);b.profile.d.chapters["c01"]={"train_done":true}
	var repeat=Training.new(b);repeat.open("c01","brief");repeat.action("hz_rb")
	t.check(not repeat.safe_rehearsal and not repeat.english,"completed chapter stays a normal rematch")


# A changed greeting in the main training fight: attempt aloud or reveal the choices.
func guided_reply(t):
	var g=stub(t);var tr=Training.new(g);var d=g.profile.d
	tr.open("c01","brief");tr.action("hz_rb")
	right_and_next(tr);right_and_next(tr)
	t.check(tr.item().id=="c01_t03" and tr.reply_pending and tr.english,"a new familiar-register situation offers an open reply before cards")
	var at=str(tr.item().id);var clock=int(d.memory.clock);var health=tr.pv;var respect=tr.respect;var cash=tr.pesos;var xp=tr.xp;var heard=g.spoken.size()
	tr.tick(60.0);tr.action("hz_lb")
	t.check(tr.reply_pending and tr.item().id==at and g.spoken.size()==heard+1,"spoken attempt waits without a timer and can repeat the question")
	tr.action("hz_b");tr.action("hz_x");tr.action("hz_y");tr.answer(0)
	t.check(tr.reply_pending and tr.phase=="ask" and int(d.memory.clock)==clock and tr.pv==health,"hidden choices cannot submit or score")
	tr.action("hz_prev");t.check(not tr.english and tr.english_seen,"hiding meanings during an open reply cannot erase assistance")
	tr.action("hz_prev");tr.action("hz_a")
	t.check(not tr.reply_pending and tr.item().id==at and tr.phase=="ask" and int(d.memory.clock)==clock and tr.respect==respect and tr.pesos==cash and tr.xp==xp,"A shows options without awarding a hit, memory, or money")
	pick(tr,false)
	t.check(tr.phase=="wrong" and tr.safe_rehearsal and tr.pv==health,"wrong visible selection gets normal guided safe correction")
	tr.action("hz_a");right_and_next(tr)
	t.check(tr.item().id==at and not tr.reply_pending and tr.english,"retry returns to normal visible choices with meanings")
	var concept=str(tr.item().concept);pick(tr,true)
	t.check(int(row(g,concept).cold)==0 and int(row(g,concept).get("assisted",0))>0,"only the selected assisted answer is credited, never speech")
	tr.action("hz_b");tr.action("hz_a")
	var steps=0
	while tr.phase=="ask" and tr.item().id!="c01_t08" and steps<12:
		steps+=1;right_and_next(tr)
	t.check(tr.item().id=="c01_t08" and tr.reply_pending and tr.english,"later changed elder greeting offers another open reply")
	var dclock=int(d.memory.clock);tr.action("hz_menu")
	t.check(not tr.active and int(d.memory.clock)==dclock,"leaving before selecting cannot grade speech")
	# Reload compatible progress: a previously selected greeting does not prompt again,
	# while an unsubmitted greeting still offers the oral attempt with no reward.
	g.profile.d=g.profile.normalise(d.duplicate(true))
	var resumed=Training.new(g);resumed.open("c01","brief");resumed.action("hz_rb")
	right_and_next(resumed);right_and_next(resumed)
	t.check(resumed.item().id==at and not resumed.reply_pending,"reentry with a previously answered concept has no repeat oral gate")
	var n=0
	while resumed.phase=="ask" and resumed.item().id!="c01_t08" and n<12:
		n+=1;right_and_next(resumed)
	t.check(resumed.item().id=="c01_t08" and resumed.reply_pending,"reentry offers the still unsubmitted changed greeting")
	var rclock=int(g.profile.d.memory.clock);resumed.action("hz_a")
	t.check(int(g.profile.d.memory.clock)==rclock and not resumed.reply_pending,"reentry reveal has no reward")
	pick(resumed,true)
	t.check(resumed.phase=="right" and int(g.profile.d.memory.clock)==rclock+1 and int(row(g,str(resumed.item().concept)).cold)==0,"the later visible elder reply can succeed with assisted credit only")
	var advanced=stub(t);advanced.profile.d.immersion=false
	var a=Training.new(advanced);a.open("c01","brief");a.action("hz_rb");right_and_next(a);right_and_next(a)
	t.check(a.item().id==at and not a.reply_pending and not a.english,"advanced route has ordinary combat, without automatic spoken prompt")
	var rematch=stub(t);rematch.profile.d.chapters.c01={"train_done":true}
	var r=Training.new(rematch);r.open("c01","brief");r.action("hz_rb");right_and_next(r);right_and_next(r)
	t.check(r.item().id==at and not r.reply_pending,"completed chapter preserves existing rematch rhythm")

# End-card counts describe selections only. A retry and a translation count as
# help; an early guard break, KO and another button press cannot inflate the tally.
func choice_feedback(t):
	var g=stub(t);var tr=Training.new(g)
	tr.open("c01","train")
	tr.action("hz_prev")
	tr.action("hz_prev")
	right_and_next(tr)
	t.check(tr.choice_summary()=={"help":1,"no_help":0},"toggling translation off cannot change a helped choice")
	right_and_next(tr)
	t.check(tr.choice_summary()=={"help":1,"no_help":1},"no-English choice kept separate from help")
	var retry=str(tr.item().id)
	wrong_and_next(tr)
	var guard=0
	while guard<12 and tr.phase=="ask" and str(tr.item().id)!=retry:
		right_and_next(tr);guard+=1
	if tr.phase=="ask" and str(tr.item().id)==retry:right_and_next(tr)
	t.check(tr.choice_help.get(retry,false)==true and tr.result().choice_help.help==2,"retry counts as helped in the result")
	var counts=tr.choice_summary()
	tr.restart_after_ko()
	right_and_next(tr)
	t.check(tr.choice_summary()==counts,"KO repeat cannot overwrite or duplicate first correct choice")
	tr.open("c01","train")
	t.check(tr.choice_summary()=={"help":0,"no_help":0},"new run resets result evidence")

# The café's physical practice is an optional, replayable model rather than a
# graded lesson. A wrong pickup or delivery cannot hurt, pay or unlock anything.
func cafe_counter(t):
	var g=stub(t);var tr=Training.new(g);var d=g.profile.d
	var prior=d.duplicate(true)
	tr.open("c02","brief");tr.action("hz_a")
	t.check(tr.card==1 and tr.cafe_counter.stage=="model","cafe counter has a worked meaning model before play")
	tr.action("hz_a");tr.action("hz_a")
	t.check(tr.cafe_counter.stage=="pickup" and tr.cafe_counter.error and tr.cafe_counter.feedback.contains("la arepa"),"wrong pickup explains intended item and does not progress")
	tr.tick(90.0)
	t.check(tr.cafe_counter.stage=="pickup" and d==prior,"wait and wrong pickup cannot affect save or memory")
	tr.action("hz_right");tr.action("hz_a")
	t.check(tr.cafe_counter.stage=="delivery","correct pickup puts one arepa on tray")
	tr.action("hz_right");tr.action("hz_a")
	t.check(tr.cafe_counter.stage=="delivery" and tr.cafe_counter.error and tr.cafe_counter.feedback.contains("aquí"),"wrong delivery explains here versus to go safely")
	tr.action("hz_left");tr.action("hz_a")
	t.check(tr.cafe_counter.stage=="receipt" and tr.cafe_counter.order==0,"first delivery has a receipt")
	tr.action("hz_a")
	t.check(tr.cafe_counter.order==1 and tr.cafe_counter.stage=="pickup" and tr.cafe_counter.help,"support remains after a mistake on the other order")
	tr.action("hz_prev");t.check(not tr.cafe_counter.help,"LT hides meaning")
	tr.action("hz_prev");t.check(tr.cafe_counter.help,"LT restores meaning")
	tr.action("hz_left");tr.action("hz_left");tr.action("hz_a")
	t.check(tr.cafe_counter.stage=="delivery","plural coffee pickup succeeds")
	tr.action("hz_right");tr.action("hz_a");tr.action("hz_a")
	t.check(tr.card==2 and tr.phase=="brief" and d==prior,"second delivery advances the brief without grading or awarding")
	tr.action("hz_b")
	t.check(tr.card==1 and tr.cafe_counter.stage=="model" and tr.cafe_counter.order==0,"reentering counter starts at worked example")
	tr.action("hz_a");tr.action("hz_b")
	t.check(tr.card==0 and tr.phase=="brief","B leaves counter for prior card")
	tr.action("hz_a");tr.action("hz_a");tr.action("hz_rb")
	t.check(tr.phase=="ask" and tr.pv==tr.pv_max and d==prior,"RB skips practice for experienced players without awarding or penalizing")
	var clean=Training.new(g);clean.open("c02","brief");clean.action("hz_a");clean.action("hz_a")
	clean.action("hz_right");clean.action("hz_a");clean.action("hz_a");clean.action("hz_a")
	t.check(clean.cafe_counter.order==1 and not clean.cafe_counter.help,"second support fades after a clean first order, never a mastery claim")
	clean.action("hz_a")
	t.check(clean.cafe_counter.error and clean.cafe_counter.help,"an unfamiliar wrong pickup restores the gloss")
	var u=Training.new(g);u.open("c02","train")
	t.check(u.phase=="ask" and u.cafe_counter.stage=="model","returning training path is unchanged")
	for it in u.items:
		if it.id=="c02_t02":
			t.check(str(it.ask).contains("sin azúcar") and it.choices[0].es=="Con azúcar, por favor." and not it.choices[0].ok,"sugar choice is judged against Emily's explicit order")
		if it.id=="c02_t03":
			t.check(str(it.ask).contains("camino") and it.choices[0].es=="Aquí, por favor." and not it.choices[0].ok,"here or to go is judged against a travel goal")

# The temporal contrast occurs after the shelf, before the first graded reply.
func open_cafe_table(tr):
	tr.open("c02","brief")
	tr.action("hz_a");tr.action("hz_a")
	tr.action("hz_right");tr.action("hz_a");tr.action("hz_a");tr.action("hz_a")
	tr.action("hz_right");tr.action("hz_right");tr.action("hz_a");tr.action("hz_right");tr.action("hz_a");tr.action("hz_a")
	var guard=0
	while tr.phase=="brief" and not tr.cards[tr.card].get("cafe_table",false) and guard<20:
		tr.action("hz_a");guard+=1

func cafe_table(t):
	var g=stub(t);var tr=Training.new(g);var d=g.profile.d
	var prior=d.duplicate(true)
	open_cafe_table(tr)
	var v=tr.cafe_table
	if not t.check(tr.phase=="brief" and tr.cards[tr.card].get("cafe_table",false) and v.stage=="model","meal contrast opens before training"):return
	t.check(v.entry().es.contains("Está") and v.audio_line()==v.FULL_LINE,"model contrasts present and past, with original recorded refusal")
	var heard=g.spoken.size()
	tr.action("hz_lb")
	t.check(g.spoken.size()==heard+1 and g.last_voice==v.FULL_LINE,"LB plays exact available refusal recording on model")
	tr.action("hz_a")
	t.check(v.stage=="act" and v.help and v.help_seen,"first attempt starts with meaning")
	tr.action("hz_a")
	t.check(v.error and v.stage=="act" and v.help and v.feedback.contains("Leave the plate"),"clearing active meal gives specific safe correction")
	tr.tick(120.0)
	t.check(v.stage=="act" and d==prior,"no timer, grade or reward from wrong action")
	tr.action("hz_left");tr.action("hz_a")
	t.check(v.stage=="receipt" and v.recommend_help,"correct physical response leaves plate, retains support")
	tr.action("hz_x")
	t.check(v.round==1 and v.stage=="act" and not v.help and not v.help_seen and g.last_voice==v.FULL_LINE,"changed family meal starts without gloss on explicit request, uses recording")
	tr.action("hz_a")
	t.check(v.error and v.help and v.feedback.contains("finished and declined"),"leaving plate after full/past reply gives specific correction")
	tr.action("hz_prev");t.check(not v.help and v.help_seen,"hiding a shown correction does not erase assistance")
	tr.action("hz_right");tr.action("hz_a")
	t.check(v.stage=="receipt" and v.recommend_help,"clearing after refusal is safe and sticky support")
	tr.action("hz_x")
	t.check(v.round==2 and not v.help and v.entry().food==0,"different speaker and drink require changed recognition")
	tr.action("hz_left");tr.action("hz_a")
	t.check(v.stage=="receipt" and not v.recommend_help,"clean no-gloss action fades recommendation")
	tr.action("hz_a")
	t.check(tr.phase=="ask" and tr.pv==tr.pv_max and d==prior,"table completes to full health training, no save, money, grade or progress")
	open_cafe_table(tr);tr.action("hz_x");tr.action("hz_b");tr.action("hz_a")
	t.check(v.stage=="model" and v.round==0 and v.recommend_help,"B and reentry return to model")
	tr.action("hz_a");tr.action("hz_rb")
	t.check(tr.phase=="ask" and d==prior,"RB skips the table without awarding or harming")
	var advanced=stub(t);advanced.profile.d.immersion=false;advanced.profile.d.english=false
	var adv=Training.new(advanced);open_cafe_table(adv);adv.action("hz_rb")
	t.check(adv.phase=="ask" and not adv.english and not adv.safe_rehearsal,"advanced skip retains ordinary training")
	var mute=stub(t);mute.profile.d.voice=false
	var tm=Training.new(mute);open_cafe_table(tm);heard=mute.spoken.size();tm.action("hz_lb");tm.action("hz_x")
	t.check(mute.spoken.size()==heard and tm.cafe_table.stage=="act","muted model and practice remain readable without fake audio")
	var c=chapters["c02"]
	for it in c.train:
		if it.id=="c02_t06":t.check(it.ask_en.contains("finished eating") and it.choices[2].why.contains("taste"),"refusal training explicitly anchors fullness and prior taste")
	for it in c.boss.items:
		if it.id=="c02_b03":t.check(it.ask_en.contains("rice you ate") and it.choices[2].why.contains("remember"),"boss reuses prior taste with changed food")
		if it.id=="c02_b04":t.check(it.ask_en.contains("finished eating") and it.choices[0].why.contains("now"),"boss reuses full now and prior taste distinction")

func guided_combat(t):
	var g=stub(t);var tr=Training.new(g);tr.open("c01","brief");tr.action("hz_rb")
	var clock=int(g.profile.d.memory.clock);var old_cash=int(g.profile.d.cash)
	for i in range(3):
		if tr.reply_pending:tr.action("hz_a")
		t.check(tr.english,"fresh beginner chooses with meanings")
		pick(tr,true);tr.tick(30.0)
		t.check(tr.strike_available() and tr.strike_t==0.0,"read correction before starting timing")
		timed(tr);tr.action("hz_a")
	t.check(tr.shield==3 and tr.counters==3 and tr.result().choice_help.help==3 and int(g.profile.d.memory.clock)==clock+3,"three supported first responses earn shield and assisted evidence only")
	t.check(int(g.profile.d.cash)==old_cash,"timing gives no duplicated pay before win")
	var snapshot=g.profile.normalise(g.profile.d.duplicate(true))
	tr.action("hz_menu")
	g.profile.d=snapshot
	var resumed=Training.new(g);resumed.open("c01","brief");resumed.action("hz_rb")
	t.check(resumed.shield==0 and resumed.counters==0 and not resumed.strike_started,"reentry resets combat state without touching saved learning")

# The new front-door rehearsal is a real brief interaction, not a quiz grade.
func open_door_visit(tr):
	tr.open("c01","brief")
	var guard=0
	while tr.phase=="brief" and not tr.cards[tr.card].get("door_visit",false) and guard<20:
		tr.action("hz_a");guard+=1

func door_visit(t):
	var g=stub(t);var tr=Training.new(g);var d=g.profile.d
	var prior=d.duplicate(true)
	open_door_visit(tr)
	t.check(tr.phase=="brief" and tr.door_visit.stage=="model","front door opens a worked model before the visit")
	var v=tr.door_visit
	t.check(v.entry().model.contains("Nice to meet you") and v.entry().model_reply.contains("pleasure"),"meeting and reply meanings before use")
	tr.action("hz_a")
	t.check(v.stage=="visit" and v.help and v.help_seen and v.selected==1,"beginner visit defaults to support")
	t.check(g.last_voice==v.entry().es,"actual meeting recording played")
	var heard=g.spoken.size()
	tr.action("hz_lb");t.check(g.spoken.size()==heard+1 and g.last_voice==v.entry().es,"LB replays without advancing")
	tr.action("hz_a")
	t.check(v.error and v.stage=="visit" and v.help and v.feedback.contains("Nice to meet you"),"wrong physical action restores and explains meaning")
	tr.tick(120.0)
	t.check(v.stage=="visit" and d==prior,"unlimited wait and failed practice do not mutate save")
	tr.action("hz_prev")
	t.check(not v.help and v.help_seen,"hiding meaning cannot erase help")
	tr.action("hz_left");tr.tick(.2)
	t.check(v.selected==0 and is_equal_approx(v.player_pos,0.0),"controller movement carries hero to welcome station")
	tr.action("hz_a")
	t.check(v.stage=="reply" and v.recommend_help and g.last_voice==v.entry().reply,"supported action reveals spoken model, retains future help")
	tr.action("hz_a");t.check(v.round==1 and v.stage=="model","next round models origin")
	tr.action("hz_x")
	t.check(v.stage=="visit" and not v.help and not v.help_seen,"explicit try without English is available even after help")
	tr.action("hz_a")
	t.check(v.stage=="reply" and not v.recommend_help and g.last_voice==v.entry().reply,"clean no-gloss attempt recommends fading")
	tr.action("hz_a");t.check(v.stage=="model" and v.round==2,"farewell model before changed situation")
	tr.action("hz_a");t.check(not v.help and not v.help_seen,"following practice fades English after clean action")
	tr.action("hz_prev");tr.action("hz_prev")
	t.check(not v.help and v.help_seen,"revealed help remains recorded")
	heard=g.spoken.size()
	tr.action("hz_lb");t.check(g.spoken.size()==heard,"missing recording remains text-only without inventing audio")
	tr.action("hz_right");tr.action("hz_a")
	t.check(v.stage=="reply" and v.entry().reply_en.contains("same to you") and v.recommend_help,"farewell action models reciprocal meaning")
	tr.action("hz_a")
	t.check(tr.phase=="ask" and tr.pv==tr.pv_max and tr.english and d==prior,"brief ends at ordinary supported C01 training with no grades, cash or XP")
	# Reset all transient state on exiting or revisiting the card.
	open_door_visit(tr);tr.action("hz_x");tr.action("hz_b")
	t.check(tr.phase=="brief" and not tr.cards[tr.card].get("door_visit",false),"B returns to previous card")
	tr.action("hz_a")
	t.check(tr.door_visit.stage=="model" and tr.door_visit.round==0 and tr.door_visit.recommend_help,"reentry restores worked model")
	tr.action("hz_x");tr.action("hz_rb")
	t.check(tr.phase=="ask" and d==prior,"RB skips from practice to fight without payment or grading")
	var advanced=stub(t);advanced.profile.d.immersion=false;advanced.profile.d.english=false
	var ta=Training.new(advanced);open_door_visit(ta);ta.action("hz_rb")
	t.check(ta.phase=="ask" and not ta.english and not ta.safe_rehearsal,"advanced skip retains unassisted combat")
	var mute=stub(t);mute.profile.d.voice=false
	var tm=Training.new(mute);open_door_visit(tm);heard=mute.spoken.size()
	tm.action("hz_a");tm.action("hz_lb");tm.action("hz_left");tm.action("hz_a")
	t.check(tm.door_visit.stage=="reply" and mute.spoken.size()==heard,"muted rehearsal is fully readable and playable")
