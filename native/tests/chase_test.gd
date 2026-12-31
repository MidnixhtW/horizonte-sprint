extends RefCounted
# Four players run the chase through the controller path: one listens, one half listens, one only reacts, one stands still.
const HEAR={"left":-1,"right":1}
var skip=false

func go(g,c,lane):
	if c.lane!=lane:g.input_delay=0;g.handle("hz_left" if c.lane>lane else "hz_right")

func ears(g,c):
	var b=c.beat
	if b.has("asked_me"):return
	if b.t<minf(b.len,.4):return
	match b.do:
		"left","right":go(g,c,clampi(b.from+HEAR[b.do],0,2))
		"center":go(g,c,1)
		"jump":g.handle("hz_a");b.asked_me=true
		"dash":g.handle("hz_x");b.asked_me=true
		"avoid_left":if c.lane==0:go(g,c,1)
		"avoid_right":if c.lane==2:go(g,c,1)
		"avoid_center":if c.lane==1:go(g,c,0)

func reflex(g,c):
	var near=null
	for p in c.props:
		if p.kind=="row" and p.shown and p.z>0 and p.z<c.speed*.85 and (near==null or p.z<near.z):near=p
	if near==null:return
	if near.low and near.block[c.lane]:
		if near.z<c.speed*.35 and c.hop<=0:g.handle("hz_a")
		return
	if not near.block[c.lane]:return
	for l in ([c.lane-1,c.lane+1,0,1,2]):
		if l>=0 and l<3 and not near.block[l]:go(g,c,l);return
	if c.dash<=0 and near.z<c.speed*.4:g.handle("hz_x")

func simulate(t,skill,watch=null):
	var g=t.g;var c=g.chase;var guard=0;var shout=null;var use=true;var fails=0;var last_calls=0
	while c.phase=="run" and guard<60*260:
		guard+=1;g.input_delay=0
		if skill!="idle" and not c.beat.is_empty():
			var b=c.beat
			if b.kind=="shout":
				if not b.has("bot"):
					b.bot=true;use=skill in ["ears","blind"] or (skill=="learner" and c.shouts_now%2==0)
				if use and b.t<b.hit-b.reveal:ears(g,c)
				elif skill not in ["ears","blind"] or b.t>=b.hit:reflex(g,c)
			elif b.kind=="row" or (b.kind=="model"):reflex(g,c)
			elif b.kind=="swing" and b.result=="":
				if skill!="reflex":go(g,c,b.target)
				if b.t>=b.open+.1:g.handle("hz_a")
			if c.counter>0 and skill!="reflex":g.handle("hz_x")
			elif b.kind in ["gate","order"] and c.choosing():
				var goal=b.right
				if skill=="learner" and b.kind=="gate" and fails<1 and not b.has("bot"):b.bot=true;fails+=1;b.bot_miss=true
				if b.get("bot_miss",false):goal=(goal+1)%3
				if skill=="reflex" and b.kind=="gate" and not b.lit:g.handle("hz_y")
				if skill=="reflex" and b.kind=="order":goal=c.lane
				go(g,c,goal)
				if (b.get("practice",false) or b.has("radio")) and c.lane==goal:
					g.handle("hz_rb");b.bot_miss=false
			elif b.kind=="grab" and not b.done:
				if skill!="reflex":go(g,c,b.right)
			elif b.kind=="catch":
				if skill=="blind":
					if not b.tried:g.handle("hz_x")
				elif skill=="reflex":
					if b.shown and not b.tried:go(g,c,b.target);g.handle("hz_x")
				elif b.t>b.len+.3 and not b.tried:
					go(g,c,b.target)
					if c.lane==b.target:g.handle("hz_x")
		if watch!=null:watch.call()
		c.tick(1.0/60)
	return guard/60.0

func run(t):
	var g=t.g;var c=g.chase;var old=g.profile.d;var old_day=c.today
	c.today=20000
	t.check(c.pairs.size()>=44 and c.pairs.all(func(p):return int(p.was)!=int(p.target)) and c.pairs.all(func(p):return p.es.contains(["la izquierda","el centro","la derecha"][int(p.target)])),"was against went lines")
	t.check(c.boss_lines.size()==15 and c.swings.size()==6 and c.regente.has("taunt"),"El Regente and the rooftops")
	for ln in range(3):
		t.check(c.boss_lines.any(func(b):return int(b.phase)==2 and int(b.target)==ln) and c.boss_lines.any(func(b):return int(b.phase)==2 and int(b.was)==ln),"his habits cover every lane")
		t.check(c.swings.any(func(s):return int(s.target)==ln and not s.hard) and c.swings.any(func(s):return int(s.target)==ln and s.hard),"an anchor in every lane")
	for b in c.boss_lines:
		if int(b.phase)==2:t.check(int(b.was)!=int(b.target) and b.es.contains("golpeó por "+["la izquierda","el centro","la derecha"][int(b.target)]) and b.do==["avoid_left","avoid_center","avoid_right"][int(b.target)],"this time decides: "+b.es)
	c.boss_hp=20;c.beats=[{"kind":"shout","boss":2},{"kind":"model","down":true}];c.hurt_boss(25)
	t.check(c.boss_fell and c.beats.size()==1,"knocking him down skips the rest of his pattern")
	t.check(c.is_boss("4") and c.is_boss("f3") and not c.is_boss("0") and not c.is_boss("f0"),"a boss every fifth chase")
	t.check(c.rows.size()==30 and c.family.size()>=24 and c.family.size()%3==0 and c.shouts.size()==27 and c.order_list.size()==30+c.family.size()/3,"thirty street chases and %d family nights"%(c.family.size()/3))
	var bad=RegEx.create_from_string("(?i)(?<!\\p{L})(vosotros|vale|zumo|parce|os)(?!\\p{L})")
	for f in c.family:
		t.check(f.reply!=f.wrong1 and f.reply!=f.wrong2 and f.wrong1!=f.wrong2,"three different replies: "+f.ask)
		for k in ["ask","reply","wrong1","wrong2"]:
			t.check(bad.search(f[k])==null and not "eñora Rina" in f[k],"coastal and respectful: "+f[k])
		t.check(c.NAMES.has(f.who),"speaker "+f.who)
		t.check(f.elder==(f.who in ["rina","tachi","abuela"]),"usted with elders: "+f.ask)
		t.check(not "Baye" in f.ask+f.reply+f.wrong1+f.wrong2,"Baye stays off the table")
	for n in range(c.family.size()/3):t.check(c.night_note(n)!="","every family night explains itself")
	# In a chase too, Señorita Rina and Tía Tachi only talk on a video call: the gate card says so.
	var calls=0;var tagged=0
	for n in range(c.family.size()/3):
		for w in range(3):
			var q=c.question("f"+str(n),w)
			if not str(q.get("who","")) in c.CALL:continue
			calls+=1
			c.beat={"kind":"gate","id":"f"+str(n),"which":w,"q":q,"done":false,"seen":false}
			var pc=Probe.new(g.ui.font,g.ui.head);c.top_card(pc)
			if pc.texts.any(func(s):return s.contains("videollamada")):tagged+=1
	c.beat={}
	t.check(calls>0 and tagged==calls,"every Rina or Tachi chase gate carries the video-call tag (%d of %d)"%[tagged,calls])
	# Rina and Tachi live in Florida: lines that put them at the Cartagena table are Abuela's,
	# and a night whose reply names them in person waits for a new recording.
	for i in [2,7,10,48,54,58,86,100,11,36,49,55,102]:t.check(c.family[i].who=="abuela","in-person family line belongs to Abuela: "+c.family[i].ask)
	var held_ids=[]
	for n in range(c.family.size()/3):
		if c.held("f"+str(n)):held_ids.append("f"+str(n))
	t.check(held_ids==["f5","f14","f20","f21","f23","f27","f29"],"seven family nights wait for new recordings "+str(held_ids))
	var offered=c.orders().map(func(o):return o.id)
	t.check(held_ids.all(func(h):return not h in offered),"a held night is never offered")
	for h in held_ids:
		var at=c.order_list.find(h)
		t.check(not c.held(c.order_list[c.step_spot(at-1,1)]) and not c.held(c.order_list[c.step_spot(at+1,-1)]),"left and right step past held "+h)
	t.check(c.live_count()==c.order_list.size()-held_ids.size(),"readiness counts only the nights you can run")
	for s in c.shouts:t.check(s.do in ["left","right","center","jump","dash","avoid_left","avoid_right","avoid_center","stay"],"shout move "+s.es)
	for i in range(30):
		for w in range(2):
			var data=c.rows[i][w];g.coast.index=i;g.coast.revisit=false;g.coast.scene=g.coast.rows[i].scenes[w]
			t.check(g.coast.accept(data[0][0]),"chase reply is also accepted in writing: "+data[0][0])
			for wrong in [1,2]:t.check(not g.coast.accept(data[wrong][0]),"other sign means something else: "+data[wrong][0])
	# Every shout, from every lane where it can be called: the meaning is safe and standing in the wrong place is not.
	for s in c.shouts:
		for from in range(3):
			if s.do=="left" and from==0 or s.do=="right" and from==2 or s.do=="center" and from==1:continue
			var plan=c.layout(s.do,from);var safe=from
			if HEAR.has(s.do):safe=from+HEAR[s.do]
			elif s.do=="center":safe=1
			elif s.do.begins_with("avoid"):safe=[1,0,1][["avoid_left","avoid_center","avoid_right"].find(s.do)]
			t.check(not plan.block[safe] or s.do in ["jump","dash"],s.es+" is safe when obeyed")
			t.check(true in plan.block,s.es+" matters")
	for from in range(3):
		for block in [[false,true,true],[true,true,false],[true,false,true]]:
			var n=0
			for o in range(4):n+=int(c.clears(o,from,block,false))
			t.check(n>=1 or from==1 or block[from],"an order can be simulated")
	for raw in [1,[],null,{},"bad",{"plays":"x","runs":{"0":1,"f1":{"wins":"q"}},"heard":{"0":"z"}}]:
		var r=c.restore(raw);t.check(r.runs.is_empty() and r.plays==0 and r.heard.is_empty() and r.wounds.is_empty(),"safe malformed chase profile")
	g.profile.d=g.profile.fresh()
	g.mode="title";g.selected=0;t.pad(JOY_BUTTON_A)
	t.check(g.mode=="world" and g.objective().contains(str(g.living.chapters[0].name)),"a new game starts in the barrio with chapter 1 as the one goal")
	c.open(true)
	if not t.check(g.mode=="chase" and c.phase=="pick" and c.key()=="0","the chase board still opens on the first chase"):return
	t.pad(JOY_BUTTON_X);t.check(g.mode=="coast","writing stays one press away")
	c.open();t.pad(JOY_BUTTON_Y);t.check(c.explain,"the lesson can be read before running");t.pad(JOY_BUTTON_Y);c.rng.seed=5;t.pad(JOY_BUTTON_A);t.check(c.phase=="run" and c.twist==0,"first run is plain")
	c.tick(.02);t.pad(JOY_BUTTON_START);var z=c.props[0].z;c.tick(.5)
	t.check(c.paused and c.props[0].z==z,"pause holds the street still");t.pad(JOY_BUTTON_A)
	var cash=g.profile.d.cash;var time=simulate(t,"ears")
	t.check(c.phase=="end" and c.caught,"listening catches her, %0.0f s, gap %0.0f"%[time,c.gap])
	print("CHASE first ",snappedf(time,.1)," s gap ",snappedf(c.gap,.1)," heard ",c.heard_now,"/",c.shouts_now)
	t.check(g.profile.d.cash==cash+20 and g.profile.d.air.boost and g.profile.d.air.calls.is_empty(),"first catch pays once and never counts as writing")
	c.begin();simulate(t,"ears");t.check(g.profile.d.cash==cash+20,"replay does not farm pesos")
	g.profile.d=g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d)))
	t.check(g.profile.d.chase.runs["0"].wins==2 and g.profile.d.chase.plays==2 and c.order_list[c.recommend()]=="f0","chases survive saving and a family night comes next")
	g.profile.d.day+=5;t.check(not c.is_due("0"),"sleeping in the game does not bring lines back")
	c.today+=1;t.check(c.is_due("0"),"a real day later the line returns")
	c.open();c.begin();t.check(c.beats[0].kind=="gate" and c.beats[0].get("old",false),"the old line opens the run")
	simulate(t,"ears");t.check(g.profile.d.chase.runs["0"].step==1 and not c.is_due("0"),"remembered lines wait longer")
	# No hazard while a neighbour is talking, and the answer is not lit until a second miss.
	c.spot=0;c.begin();var guard=0;var clear=true;var lights=[]
	while c.phase=="run" and guard<60*200:
		guard+=1;g.input_delay=0
		var b=c.beat
		if not b.is_empty() and b.kind=="gate" and not b.done:
			if b.t<b.len and c.props.any(func(p):return p.kind=="row" and p.z>0):clear=false
			if c.choosing():
				if not b.has("seen_light"):b.seen_light=true;lights.append([b.get("again",0),b.lit])
				go(g,c,(b.right+1)%3)
		c.tick(1.0/60)
	t.check(clear,"the road is clear while a neighbour talks")
	t.check(lights.all(func(v):return v[1]==(v[0]>1)) and lights.any(func(v):return v[0]==2),"the answer lights up only after two misses")
	var before=JSON.stringify(g.profile.d.chase.runs)
	var tally={"ears":0,"learner":0,"reflex":0,"idle":0,"blind":0};var longest=0.0;var shortest=999.0;var worst=0.0;var gaps={"ears":0.0,"learner":0.0,"reflex":0.0,"idle":0.0,"blind":0.0};var slowest=0.0
	for skill in tally:
		for i in range(c.order_list.size()):
			var known={}
			for n in range(27):known[str(n)]=5
			g.profile.d.chase=c.restore({"plays":40,"heard":known});c.spot=i;c.rng.seed=i*7+3;c.begin()
			time=simulate(t,skill);tally[skill]+=int(c.caught);gaps[skill]+=c.gap/c.order_list.size()
			if skill=="ears":longest=maxf(longest,time);shortest=minf(shortest,time);worst=maxf(worst,c.gap);slowest=maxf(slowest,c.slow_time/c.run_time)
	print("CHASE caught of ",c.order_list.size()," ",tally," mean gap ",gaps," time ",snappedf(shortest,.1),"-",snappedf(longest,.1)," slow share ",snappedf(slowest,.01))
	t.check(tally.ears==c.order_list.size(),"listening wins every chase")
	t.check(tally.learner>=c.order_list.size()-4,"half listening usually still wins")
	t.check(tally.reflex==0,"fast thumbs without listening never win")
	t.check(tally.idle==0,"standing still never wins")
	t.check(tally.blind<=c.order_list.size()/2,"tackling blind in the middle usually fails, %d of %d"%[tally.blind,c.order_list.size()])
	t.check(shortest>45 and longest<150,"a run lasts one to two and a half minutes")
	t.check(slowest<.15,"the chase never crawls")
	g.profile.d.chase=c.restore(JSON.parse_string("{\"runs\":"+before+"}"))
	c.spot=0;c.begin();simulate(t,"idle");t.check(JSON.stringify(g.profile.d.chase.runs)==before,"losing her takes nothing away")
	for n in range(200):
		c.rng.seed=n;c.beat={};c.start_order()
		var good=0
		for o in c.beat.offer:good+=int(c.clears(o,c.beat.from,c.beat.block,c.beat.low))
		if not t.check(c.beat.offer.size()==3 and good==1,"Emily always has three orders and one that works"):break
	g.profile.d.chase.plays=3;c.open();t.pad(JOY_BUTTON_A)
	t.check(c.phase=="draft" and c.draft.size()==3,"a phrase to take along")
	t.pad(JOY_BUTTON_DPAD_RIGHT);t.pad(JOY_BUTTON_A)
	t.check(c.phase=="run" and c.perk==c.draft[2],"the run starts with the chosen phrase")
	c.perk=2;c.begin();t.check(c.gap==c.START_GAP-15,"Ya voy starts closer")
	c.perk=-1;g.profile.d.chase.runs["0"]={"wins":1,"clean":0,"stamp":c.day()-30,"step":3};c.review("0",false)
	t.check(g.profile.d.chase.runs["0"].step==3 and c.is_due("0")==false and c.day()+1-int(g.profile.d.chase.runs["0"].stamp)>=21,"a missed old line keeps its step and returns tomorrow")
	g.profile.d.chase.runs.erase("0")
	pasado(t,g,c)
	clinic(t,g,c)
	barrio_board(t,g,c)
	ribbons(t,g,c)
	torre(t,g,c)
	c.leave();t.check(g.mode=="world","back to the street")
	c.today=old_day;g.profile.d=old

func gate(c,id,which,right,helped=false,extra={}):
	c.beat={"kind":"gate","id":id,"which":which,"t":0.0,"done":false,"tail":0.0}
	for k in extra:c.beat[k]=extra[k]
	c.start_gate()
	if helped:c.beat.helped=true
	c.lane=c.beat.right if right else (c.beat.right+1)%3
	c.pass_gate()

# The verb just before a lane word: "past" for a one time event (se fue, saltó), "was" for background (estaba, corría), "" for none.
func verb_before(s,lane_word):
	var at=s.find(lane_word)
	if at<0:return ""
	var words=RegEx.create_from_string("\\p{L}+").search_all(s.substr(0,at))
	for i in range(words.size()-1,-1,-1):
		var w=words[i].get_string().to_lower()
		if w in ["dominó"]:continue # a noun, not a verb
		if w=="fue" or w.ends_with("ó"):return "past"
		if w.ends_with("aba") or w.ends_with("ía") or w=="iba":return "was"
	return ""

# Pasado pairs: where she was against where she went, a note for every pair, least heard first, and the Mirror.
func pasado(t,g,c):
	var lanes=["la izquierda","el centro","la derecha"]
	var bad=RegEx.create_from_string("(?i)(?<!\\p{L})(vosotros|vale|zumo|parce|os|coger)(?!\\p{L})")
	t.check(c.pairs.size()>=44,"forty four was against went pairs, %d"%c.pairs.size())
	var forms={}
	for p in c.pairs:
		var note=str(p.get("note",""))
		t.check(int(p.was)!=int(p.target) and int(p.target)>=0 and int(p.target)<=2 and int(p.was)>=-1 and int(p.was)<=2,"was differs from where she went: "+p.es)
		t.check(note!="" and note.split(" ",false).size()<=20 and note.contains("where she went"),"a short note on every pair: "+note)
		for s in [note,p.en,str(p.get("en2",""))]:t.check(s!="" and not s.contains("—") and not s.contains("–") and not s.contains(" - "),"plain English: "+s)
		t.check(str(p.get("es2",""))!="" and p.es2!=p.es,"a mirrored form: "+p.es)
		for s in [p.es,str(p.get("es2",""))]:
			forms[s]=true
			t.check(bad.search(s)==null and not "Baye" in s,"coastal: "+s)
			t.check(s.contains(lanes[int(p.target)]) and verb_before(s,lanes[int(p.target)])=="past","the lane she went to follows a one time verb: "+s)
			if int(p.was)>=0:
				t.check(s.contains(lanes[int(p.was)]) and verb_before(s,lanes[int(p.was)])=="was","the lane she was in follows a background verb: "+s)
				var named=0
				for l in lanes:named+=int(s.contains(l))
				t.check(named==2,"only the two lanes are named: "+s)
	t.check(forms.size()==c.pairs.size()*2,"no line is used twice")
	var bad_save=c.restore({"pair_clean":{"3":"x","4":5000,"200":3,"5":-2,"6":2},"pair_heard":"bad"})
	t.check(bad_save.pair_clean.size()==2 and bad_save.pair_clean["4"]==1000 and bad_save.pair_clean["6"]==2 and bad_save.pair_heard.is_empty(),"pair counts survive a bad save")
	# Least heard first, the same every time whatever the seed.
	g.profile.d.chase=c.restore({"plays":5})
	var same=true
	for n in range(30):
		c.rng.seed=n;c.lane=1;c.beat={"calls":1,"hits":0};c.call_out()
		var first=-1
		for i in range(c.pairs.size()):
			if int(c.pairs[i].target)==c.beat.target:first=i;break
		same=same and c.beat.pair and c.beat.pair_i==first and c.beat.say==c.pairs[first].es
	t.check(same,"a new save hears the first pair for that lane, never a random one")
	var pick=-1
	for i in range(20,c.pairs.size()):
		if int(c.pairs[i].target)==0:pick=i;break
	if not t.check(pick>=0,"a new pair for the left lane"):return
	for i in range(c.pairs.size()):
		if i!=pick:g.profile.d.chase.pair_heard[str(i)]=5
	var serve=func():
		for n in range(60):
			c.rng.seed=n;c.lane=1;c.beat={"calls":1,"hits":0};c.call_out()
			if c.beat.target==0:return c.beat.duplicate()
		return {}
	var b=serve.call()
	t.check(b.get("pair_i",-1)==pick and b.say==c.pairs[pick].es and not b.mirror,"the least heard pair comes next")
	# A wrong tackle shows this pair's own note in two lines and takes nothing away.
	c.lane=(c.beat.target+1)%3;c.tackle()
	var two=c.pair_note(pick)
	t.check(c.note==two[0] and c.note_en==two[1] and two[1]=="The event tells where she went." and c.pair_count("pair_clean",pick)==0,"a wrong tackle explains with the pair's note")
	for k in range(2):
		b=serve.call();t.check(not b.get("mirror",true) and b.say==c.pairs[pick].es,"the plain form until two clean tackles, %d"%k)
		c.lane=c.beat.target;c.tackle()
	t.check(c.pair_count("pair_clean",pick)==2,"two clean tackles are counted on that pair")
	b=serve.call()
	t.check(b.get("pair_i",-1)==pick and b.mirror and b.say==c.pairs[pick].es2 and b.en==c.pairs[pick].en2,"after two clean tackles it comes back mirrored")
	g.profile.d=g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d)))
	b=serve.call();t.check(b.mirror and c.pair_count("pair_clean",pick)==2,"the Mirror survives saving")
	g.profile.d.chase.pair_clean[str(pick)]=4
	var both={}
	for n in range(2):
		g.profile.d.chase.pair_heard[str(pick)]=n;b=serve.call();both[b.say]=true
	t.check(both.size()==2,"from four clean tackles both forms take turns")
	# A real run: every pair call that ends is counted as heard, so the next one rotates and the Mirror turns.
	g.profile.d.chase=c.restore({"plays":5});c.spot=0;c.elite=false;c.tower=false;c.rng.seed=4;c.begin()
	var said=[]
	var note_pair=func():
		if c.beat.get("kind","")=="catch" and c.beat.get("pair",false) and (said.is_empty() or said[-1]!=c.beat.calls):said.append(c.beat.calls)
	simulate(t,"ears",note_pair)
	var total=0
	for v in g.profile.d.chase.pair_heard.values():total+=int(v)
	t.check(said.size()>=1 and total==said.size() and c.times(27)==said.size(),"each pair call that ends adds one to pair_heard, %d of %d"%[total,said.size()])
	print("CHASE pair calls heard ",total," of ",said.size()," calls")
	var lane0=-1
	for i in range(c.pairs.size()):
		if int(c.pairs[i].target)==0:lane0=i;break
	g.profile.d.chase.pair_heard={};g.profile.d.chase.pair_clean={}
	var seen={}
	for n in range(3):
		b=serve.call();seen[b.pair_i]=true
		c.beat.kind="catch";c.beat.t=c.beat.window+3.0;c.step_beat()
	t.check(seen.size()==3 and seen.has(lane0),"three left calls in a row bring three different pairs")
	# Every Spanish line in the family data stays coastal: no form of coger.
	var cog=RegEx.create_from_string("(?i)(?<!\\p{L})(coj|cog)(e|es|en|er|í|ió|imos|ieron|iendo|ido|a|as|an|o)(?!\\p{L})")
	var strings=[]
	var walk=func(v,me):
		if v is String:strings.append(v)
		elif v is Array:
			for x in v:me.call(x,me)
		elif v is Dictionary:
			for x in v.values():me.call(x,me)
	walk.call(g.content.read_json("chase_family",{}),walk)
	var hits=strings.filter(func(s):return cog.search(s)!=null)
	t.check(strings.size()>100 and hits.is_empty(),"no form of coger in the chase data: "+str(hits))

# La Clínica in the street: misses go into Para repasar, come back first, and leave after two different days.
func clinic(t,g,c):
	var day0=c.day();c.perk=-1
	var bad=c.restore({"wounds":{"3:1":{"miss":"x","at":-5},"3:2":{"miss":1},"f9:2":{"miss":2000,"days":7,"last":"q"},"99:0":{},"x":1,"5:0":"bad","f70:0":{}}}).wounds
	t.check(bad.size()==2 and bad["3:1"].miss==1 and bad["3:1"].at==0 and bad["f9:2"].miss==1000 and bad["f9:2"].days==1 and bad["f9:2"].last==-1,"Para repasar survives a bad save")
	t.check(c.restore({"slips":{"5":40}}).slips["5"]==c.SLIP_CAP,"slips are capped")
	g.profile.d.chase=c.restore({"plays":5})
	t.check(c.wounds().is_empty() and c.pick_notes().is_empty(),"nothing waits in a new save")
	c.missed=[];c.wounds_added=0;c.wounds_healed=0
	gate(c,"3",1,false)
	var k="3:1"
	t.check(c.wounds().has(k) and c.wounds_added==1 and c.end_notes().size()==1 and c.end_notes()[0].contains("Va a Para repasar"),"a missed answer goes into Para repasar and the end card says so")
	gate(c,"3",1,true);t.check(c.wounds().has(k) and c.wounds()[k].days==1,"a right answer the same day keeps it")
	gate(c,"3",1,true);t.check(c.wounds()[k].days==1,"a second right the same day counts once")
	c.today+=1;gate(c,"3",1,true,true);t.check(c.wounds().has(k),"a helped answer does not count")
	gate(c,"3",1,true,false,{"again":1});t.check(c.wounds().has(k),"a retry right after the miss does not count")
	gate(c,"3",1,true);t.check(not c.wounds().has(k) and c.wounds_healed==1 and c.end_notes().any(func(s):return s.contains("salió de Para repasar")),"a right answer on a second day clears it")
	c.today=day0
	g.profile.d.chase=c.restore(JSON.parse_string(JSON.stringify({"plays":5,"runs":{"6":{"wins":1,"stamp":day0-30,"step":0},"7":{"wins":1,"stamp":day0-30,"step":0}},"wounds":{"3:1":{"miss":1,"at":day0-2},"f1:2":{"miss":2,"at":day0-1},"10:0":{"miss":5,"at":day0},"0:1":{"miss":9,"at":day0-9}}})))
	t.check(g.profile.d.chase.wounds.size()==4,"Para repasar survives saving")
	c.spot=c.order_list.find("0");c.rng.seed=4;c.begin()
	var old=c.beats.filter(func(b):return b.kind=="gate" and b.get("old",false))
	t.check(old.size()==2 and old[0].id=="3" and old[0].which==1 and old[1].id=="f1" and old[1].which==2 and old.all(func(b):return b.wound),"Para repasar fills the two old places first, oldest first, never the chase you picked")
	t.check(c.pick_notes().size()==2 and c.pick_notes()[1].contains("4 lines are waiting"),"the pick card says how many lines wait")
	g.profile.d.chase.wounds={"3:1":{"miss":1,"days":0,"last":-1,"at":day0}}
	c.begin();old=c.beats.filter(func(b):return b.kind=="gate" and b.get("old",false))
	t.check(old.size()==2 and old[0].wound and old[0].id=="3" and not old[1].wound and old[1].id in ["6","7"],"a wound first, then a line that is due")
	t.check(c.pick_notes()[0].contains("Two lines") and c.pick_notes()[1].contains("1 line is waiting"),"one line waiting is said plainly")
	# A line only in Para repasar leaves its spacing alone, and review never lowers a step.
	g.profile.d.chase.runs["3"]={"wins":1,"clean":0,"stamp":day0,"step":1}
	gate(c,"3",1,true,false,{"old":true,"wound":true,"due":false})
	t.check(g.profile.d.chase.runs["3"].step==1 and g.profile.d.chase.runs["3"].stamp==day0,"a wound alone does not move the spacing")
	var kept=true
	for s in range(4):
		for ok in [false,true,false]:
			g.profile.d.chase.runs["0"]={"wins":1,"clean":0,"stamp":day0-40,"step":s};c.review("0",ok)
			kept=kept and g.profile.d.chase.runs["0"].step>=s
	t.check(kept,"review never lowers step")
	# Two slips used to take three off heard. Now heard never drops, only a clean early move adds to it,
	# and the slip brings the shout back sooner with more help.
	g.profile.d.chase=c.restore({"plays":5,"heard":{"0":3,"3":3,"9":3,"5":6}})
	for n in range(4):
		c.beat={"id":5,"heard":false,"stage":4,"hit":1.0};c.log_shout(false)
	t.check(c.times(5)==6 and c.slips(5)==4 and c.feel(5)==0,"slips never lower what you heard")
	c.beat={"id":5,"heard":true,"stage":4,"hit":1.0};c.log_shout(true)
	t.check(c.times(5)==7 and c.slips(5)==3,"a clean read eases one slip")
	for s in ["0","3","9"]:g.profile.d.chase.slips[s]=c.SLIP_CAP
	t.check(6 in c.pool() and 10 in c.pool(),"slips never hold back new shouts")
	var known={}
	for n in range(27):known[str(n)]=9
	g.profile.d.chase=c.restore({"plays":40,"heard":known})
	var pick=-1
	for i in c.pool():
		if c.shouts[i].do=="left":pick=i;break
	var won=pick>=0
	if won:
		g.profile.d.chase.slips[str(pick)]=c.SLIP_CAP
		for n in range(12):
			c.beat={};c.twist=0;c.lane=1;c.last_shout=-1;c.rng.seed=n
			won=won and c.choose_shout()==pick
	t.check(won,"a slipped shout comes back first")
	var boss=-1
	for i in range(c.boss_lines.size()):
		if int(c.boss_lines[i].phase)==1 and c.boss_lines[i].do in ["left","right","jump","dash"]:boss=i;break
	won=boss>=0
	if won:
		for i in range(c.boss_lines.size()):g.profile.d.chase.heard[str(100+i)]=9
		g.profile.d.chase.slips[str(100+boss)]=c.SLIP_CAP
		for n in range(12):
			c.lane=1;c.last_shout=-1;c.rng.seed=n
			won=won and c.choose_boss(1)==100+boss
	t.check(won,"a slipped attack of his comes back first")
	# Through a real run: the half listener misses one answer, and the next chase opens with it.
	g.profile.d.chase=c.restore({"plays":5,"heard":known});c.spot=c.order_list.find("1");c.rng.seed=11;c.begin();simulate(t,"learner")
	var hurt=c.missed.duplicate()
	t.check(hurt.size()>=1 and c.wounds().has(c.wound_key(hurt[0][0],hurt[0][1])) and c.end_notes().size()>=1,"a run with a miss fills Para repasar")
	if hurt.is_empty():return
	k=c.wound_key(hurt[0][0],hurt[0][1])
	c.spot=c.order_list.find("2");c.rng.seed=12;c.begin()
	t.check(c.beats[0].kind=="gate" and c.beats[0].get("wound",false) and c.beats[0].id==hurt[0][0] and c.beats[0].which==hurt[0][1],"the next chase opens with it")
	simulate(t,"ears");t.check(c.wounds().has(k) and c.wounds()[k].days>=1,"answered the same day, it stays")
	c.today+=1;c.spot=c.order_list.find("2");c.rng.seed=13;c.begin();simulate(t,"ears")
	t.check(not c.wounds().has(k),"answered on another day, it leaves")
	for s in c.end_notes()+c.pick_notes():t.check(not s.contains("—") and not s.contains("–") and not s.contains(" - "),"plain English: "+s)
	c.today=day0

# Stands in for the screen: keeps every line of text with its size and place, so the test can tell what fits.
class Probe:
	const LIGHT=Color("#f7ecd4")
	const GOLD=Color("#f2cf87")
	const MUTE=Color("#b7c8be")
	const GREEN=Color("#98d4a8")
	const DARK=Color("#14231ff8")
	var font;var head;var bad=[];var texts=[];var keys=[];var label=0
	func _init(a,b):
		font=a;head=b
	func put(text,size,p,f):
		var w=f.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x
		texts.append(text)
		if size<16 or p.x<0 or p.y<0 or p.x+w>1280 or p.y+size>743:bad.append("%s (%d px at %d,%d, %d wide)"%[text,size,p.x,p.y,w])
	func txt(text,p,size=22,_color=LIGHT):put(text,size,p,font)
	func heading(text,p,size=34,_color=GOLD):put(text,size,p,head)
	func centered(text,rect,size=22,_color=LIGHT):
		var w=font.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x
		while w>rect.size.x-12 and size>12:
			size-=1;w=font.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x
		put(text,size,Vector2(rect.position.x+(rect.size.x-w)*.5,rect.position.y+(rect.size.y-size)*.5),font)
	func paragraph(text,at,width,size=23,_color=LIGHT,max_lines=4):
		var lines=[];var line=""
		for word in text.split(" ",false):
			var next=word if line.is_empty() else line+" "+word
			if font.get_string_size(next,HORIZONTAL_ALIGNMENT_LEFT,-1,size).x>width and not line.is_empty():
				lines.append(line);line=word
			else:line=next
		if not line.is_empty():lines.append(line)
		var count=mini(max_lines,lines.size())
		for i in range(count):put(lines[i],size,at+Vector2(0,i*(size+6)),font)
		return count*(size+6)
	func footer(items):
		var label_size=18;var spacing=24
		for attempt in range(8):
			var total=0.0
			for i in items:total+=maxf(31,font.get_string_size(i[0],HORIZONTAL_ALIGNMENT_LEFT,-1,16).x+15)+12+font.get_string_size(i[1],HORIZONTAL_ALIGNMENT_LEFT,-1,label_size).x+spacing
			if total<=1185:break
			if spacing>8:spacing-=4
			else:label_size=maxi(14,label_size-1)
		label=label_size
		for i in items:keys.append(i[0])
	func draw_colored_polygon(points,_color,_uvs=PackedVector2Array(),_tex=null):
		if Geometry2D.triangulate_polygon(points).is_empty():bad.append("a shape that cannot be drawn")
	func box(_r,_c,_b=Color.TRANSPARENT,_radius=14):pass
	func draw_rect(_r,_c,_filled=true,_width=-1.0,_aa=false):pass
	func draw_circle(_p,_r,_c,_filled=true,_width=-1.0,_aa=false):pass
	func draw_line(_a,_b,_c,_w=-1.0,_aa=false):pass
	func draw_texture_rect(_t,_r,_tile,_m=Color.WHITE,_tr=false):pass
	func image(_t,_r,_tint=Color.WHITE):pass
	func scene_image(_id):return null

func dashes(s):
	return s.contains("—") or s.contains("–") or s.contains(" - ")

# The barrio board: eleven barrios, the headline, today's three orders, and every action still reachable.
func barrio_board(t,g,c):
	var names=["Getsemaní","San Diego","La Matuna","Manga","Bocagrande","El Cabrero","Crespo","Pie de la Popa","Torices","Castillogrande","Marbella"]
	t.check(c.barrios.size()==11 and c.barrios.map(func(b):return b.name)==names,"eleven barrios of Cartagena, in order")
	var all=[];var sizes=[]
	for i in range(c.barrios.size()):
		var b=c.barrios[i];all.append_array(b.ids);sizes.append(b.ids.size())
		t.check(b.boss in b.ids and c.is_boss(b.boss) and c.is_barrio_boss(b.boss) and b.ids.filter(func(id):return c.is_barrio_boss(id)).size()==1,"one barrio boss in "+b.name)
		if i<c.barrios.size()-1:t.check(b.ids[-1]==b.boss,"the barrio ends on its boss: "+b.name)
		t.check(b.ids.size()>=3 and b.ids.size()<=10,"a barrio holds three to ten chases: "+b.name)
	t.check(all==c.order_list,"the barrios hold every chase once, in order")
	print("CHASE barrios ",sizes," bosses ",c.barrios.map(func(b):return b.boss))
	var day0=c.day();var runs={}
	for i in range(20):runs[c.order_list[i]]={"wins":1,"clean":0,"stamp":day0,"step":1 if i<17 else 0}
	g.profile.d.chase=c.restore({"plays":5,"runs":runs})
	var ready17=0
	for i in range(17):ready17+=int(not c.held(c.order_list[i]))
	t.check(c.ready_count()==ready17 and c.readiness()==roundi(100.0*ready17/c.live_count()),"the headline is the share of chases with step 1 or more, %d%%"%c.readiness())
	for id in c.order_list:runs[id]={"wins":1,"clean":0,"stamp":day0,"step":1}
	g.profile.d.chase=c.restore({"plays":5,"runs":runs});t.check(c.readiness()==100,"every chase remembered reads 100%")
	g.profile.d.chase=c.restore({"plays":5})
	t.check(c.readiness()==0 and c.orders().size()==2 and c.orders()[0].id=="0" and c.orders()[1].id=="f0","a new save: the first chase and the first family night")
	# Four runs, two of them due: three cards, and the family night is the one due back.
	var fixture={"plays":5,"runs":{"0":{"wins":1,"stamp":day0,"step":0},"f0":{"wins":1,"stamp":day0-5,"step":0},"1":{"wins":1,"stamp":day0-5,"step":0},"f1":{"wins":1,"stamp":day0,"step":0}}}
	g.profile.d.chase=c.restore(fixture)
	var list=c.orders()
	t.check(list.size()==3 and list[0].id=="2" and list[0].why=="next" and list[1].id=="f0" and list[1].why=="due" and list[2].id=="f2" and list[2].why=="family","three orders: the next chase, the family night due back, the next family night")
	t.check(JSON.stringify(c.orders())==JSON.stringify(list),"the same save always gives the same orders")
	c.open();t.check(c.phase=="pick" and c.key()=="2","the board opens on the next chase")
	var walk=[]
	for n in range(3):t.pad(JOY_BUTTON_DPAD_DOWN);walk.append(c.key())
	t.pad(JOY_BUTTON_DPAD_UP);walk.append(c.key())
	t.check(walk==["f0","f2","2","f2"],"up and down jump between the orders "+str(walk))
	var at=c.spot;t.pad(JOY_BUTTON_DPAD_RIGHT);t.check(c.spot==at+1,"left and right still reach every chase")
	t.pad(JOY_BUTTON_DPAD_LEFT)
	var u=Probe.new(g.ui.font,g.ui.head);c.draw(u)
	t.check(u.bad.is_empty(),"the board fits 1280 by 800 with no text under 16 px "+str(u.bad))
	t.check(u.label>=16 and ["A","← →","↑ ↓","Y","LB","X","B"].all(func(k):return k in u.keys) and not "RB" in u.keys,"every action stays on the board "+str(u.keys)+" at %d px"%u.label)
	t.check(u.texts.has("Noches de La Sombra") and u.texts.has("Para esta noche") and u.texts.has(c.RANKS[0]) and u.texts.any(func(s):return s.contains("0/11")),"La Sombra section of the orders board: title, tonight's runs, rank and ribbon rack")
	for s in u.texts:t.check(not dashes(s),"plain English on the board: "+s)
	t.pad(JOY_BUTTON_Y);t.check(c.explain,"Y still explains the chase");t.pad(JOY_BUTTON_Y)
	t.pad(JOY_BUTTON_A);t.check(c.phase=="draft","A still runs it");t.pad(JOY_BUTTON_B)

# Ribbons, the rematch and the ceremony.
func ribbons(t,g,c):
	var bad=c.restore({"ribbons":{"0":1,"3":"x","11":1,"-1":1,"5":2.5},"gold":{"0":1,"4":1}})
	t.check(bad.ribbons.size()==2 and bad.ribbons.has("0") and bad.ribbons.has("5") and bad.gold.size()==1 and bad.gold.has("0"),"ribbons survive a bad save, and gold only counts on a ribbon")
	var steps=[0,0,1,1,2,2,3,3,4,4,5,6];var ok=true
	for n in range(12):ok=ok and c.rank_of(n)==steps[n]
	t.check(ok and c.RANKS.size()==7 and c.RANKS[0]=="Turista" and c.RANKS[6]=="Hijo de La Heroica","one step for every two ribbons, the last title needs all eleven")
	for s in c.RANK_EN:t.check(not dashes(s),"plain English: "+s)
	var boss0=c.barrios[0].boss;var boss1=c.barrios[1].boss
	g.profile.d.chase=c.restore({"plays":5})
	var marks=[["0",0],["0",1],["f0",0]]
	var catch_with=func(id,miss):
		c.elite=false;c.spot=c.order_list.find(id);c.missed=miss.duplicate(true);c.helps=0;c.wounds_added=0;c.wounds_healed=0;c.beat={"kind":"catch","hits":2};c.finish()
	catch_with.call(boss0,marks)
	t.check(c.caught and not c.ribbon_box("ribbons").has("0") and c.new_ribbon==-1 and c.ribbon_notes()[0].contains("Two or fewer"),"the boss caught with three misses gives no ribbon")
	catch_with.call(boss0,marks.slice(0,2))
	t.check(c.ribbon_box("ribbons").has("0") and c.new_ribbon==0 and c.ceremony==0 and c.rank()==0,"caught with two misses it gives the ribbon, still Turista")
	catch_with.call(boss0,[])
	t.check(c.ribbon_box("ribbons").size()==1 and c.new_ribbon==-1,"a ribbon is won once")
	catch_with.call(c.barrios[1].ids[0],[])
	t.check(not c.ribbon_box("ribbons").has("1"),"only the barrio boss gives its ribbon")
	catch_with.call(boss1,[])
	t.check(c.ribbon_box("ribbons").has("1") and c.rank()==1 and c.ceremony>0,"the second ribbon raises the rank, with a ceremony")
	var u=Probe.new(g.ui.font,g.ui.head);c.draw(u)
	t.check(u.bad.is_empty() and u.texts.has(c.RANKS[1]) and u.texts.any(func(s):return s.contains("2/11")) and u.keys==["A"],"the ceremony fits on one screen and only asks for A "+str(u.bad))
	t.pad(JOY_BUTTON_LEFT_SHOULDER);t.check(c.ceremony>0,"only A skips the ceremony")
	t.pad(JOY_BUTTON_A);t.check(c.ceremony==0 and c.phase=="end","A skips the ceremony")
	u=Probe.new(g.ui.font,g.ui.head);c.draw(u)
	t.check(u.bad.is_empty() and u.texts.any(func(s):return s.begins_with("Ganaste la cinta de "+c.barrios[1].name) and not s.contains("Turista")),"the end card names the ribbon "+str(u.bad))
	c.ceremony=c.CEREMONY;c.tick(1.0);t.check(c.ceremony>0 and c.phase=="end","the ceremony holds the end card");c.tick(5.0)
	t.check(c.ceremony==0,"the ceremony ends by itself after a few seconds")
	# The rematch: only on a boss you hold the ribbon for.
	t.check(c.can_rematch(boss0) and not c.can_rematch(c.barrios[2].boss) and not c.can_rematch(c.barrios[0].ids[0]),"a rematch only on a boss you hold the ribbon for")
	c.spot=c.order_list.find(c.barrios[2].boss);t.check(not c.start_rematch() and not c.elite,"no rematch without the ribbon")
	var cash=g.profile.d.cash;var xp=g.profile.d.xp;var runs=JSON.stringify(g.profile.d.chase.runs)
	c.spot=c.order_list.find(boss0);c.rng.seed=3
	t.check(c.start_rematch() and c.elite and c.phase=="run" and c.gap==c.ELITE_GAP,"the rematch starts on the boss")
	t.check(c.beats.all(func(b):return int(b.get("boss",2))!=1 and not b.kind in ["gate","order","grab","row","swing"]) and c.beats.filter(func(b):return int(b.get("boss",0))==2).size()==c.ELITE_SHOUTS and c.beats[-1].kind=="catch","the rematch is his second phase only, then the catch")
	var seen={"cap":0,"win":[],"en":0}
	simulate(t,"ears",func():
		var b=c.beat
		if b.get("kind","")=="shout":seen.cap=maxi(seen.cap,c.caption())
		if b.get("kind","")=="catch" and b.has("window") and not b.get("tried",true):seen.win.append(snappedf(b.window-b.len,.01))
		if c.note_time>0 and c.note_en!="":seen.en+=1)
	t.check(c.caught and c.ribbon_box("gold").has("0") and c.new_gold==0 and c.ribbon_notes()[0].contains("Gold edge"),"listening wins the rematch and its gold edge")
	t.check(seen.cap<=1 and seen.win.size()>0 and seen.win.all(func(w):return absf(w-c.ELITE_WINDOW)<.02),"Spanish captions only and a tighter catch "+str(seen))
	t.check(g.profile.d.cash==cash and g.profile.d.xp==xp and JSON.stringify(g.profile.d.chase.runs)==runs,"the rematch pays the gold edge and nothing else")
	u=Probe.new(g.ui.font,g.ui.head);c.draw(u);t.check(u.bad.is_empty() and "X" in u.keys,"the rematch end card fits "+str(u.bad))
	g.profile.d=g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d)))
	t.check(g.profile.d.chase.ribbons.size()==2 and g.profile.d.chase.gold.has("0"),"ribbons and the gold edge survive saving")
	# Standing still loses the rematch and keeps everything.
	g.profile.d.chase.gold.erase("0");var heard=g.profile.d.chase.heard.duplicate()
	c.spot=c.order_list.find(boss0);c.start_rematch();simulate(t,"idle")
	t.check(not c.caught and not c.ribbon_box("gold").has("0") and c.ribbon_box("ribbons").has("0") and JSON.stringify(g.profile.d.chase.runs)==runs and c.ribbon_notes()[0].contains("stays yours"),"a lost rematch keeps the ribbon and every run")
	var kept=true
	for k in heard:kept=kept and c.times(int(k))>=int(heard[k])
	t.check(kept,"a lost rematch never lowers what you heard")
	t.pad(JOY_BUTTON_A);t.check(c.elite and c.phase=="run","A after a lost rematch runs the rematch again")
	# The board offers RB only where a rematch is possible.
	c.open();c.spot=c.order_list.find(boss0);u=Probe.new(g.ui.font,g.ui.head);c.draw(u)
	t.check(u.bad.is_empty() and "RB" in u.keys and u.label>=16 and u.texts.any(func(s):return s.contains("2/11")),"the board offers the rematch, still fitting at %d px "%u.label+str(u.bad))
	t.pad(JOY_BUTTON_RIGHT_SHOULDER);t.check(c.elite and c.phase=="run","RB on the board starts the rematch")
	c.open();t.check(not c.elite,"opening the board ends the rematch")
	# A listener on a real boss run wins its ribbon.
	var known={}
	for n in range(27):known[str(n)]=9
	g.profile.d.chase=c.restore({"plays":40,"heard":known});c.spot=c.order_list.find(c.barrios[2].boss);c.rng.seed=21;c.begin();simulate(t,"ears")
	t.check(c.caught and c.missed.size()<=2 and c.ribbon_box("ribbons").has("2"),"a listener's boss run wins the ribbon")
	for s in c.ribbon_notes()+[c.board_ribbon_line(2),c.board_ribbon_line(3)]:t.check(not dashes(s),"plain English: "+s)
	t.check(c.helps==0 and c.ribbon_marks()==c.missed.size(),"a listener never asked Y for help")
	# A player who presses Y to light every answer does not earn a ribbon from it: each lit gate counts like a miss, once.
	g.profile.d.chase=c.restore({"plays":40,"heard":known});c.spot=c.order_list.find(c.barrios[2].boss);c.rng.seed=21;c.begin()
	var lit=[0];var twice=[true]
	var again_y=func():
		var b=c.beat
		if b.get("kind","")=="gate" and b.get("y_help",false) and not b.get("done",false) and not b.has("probed"):
			b.probed=true;lit[0]+=1
			var before=c.helps;c.action("hz_y");twice[0]=twice[0] and c.helps==before
	simulate(t,"reflex",again_y)
	var twice_ok=twice[0]
	print("CHASE Y helps ",c.helps," on ",lit[0]," lit gates, caught ",c.caught)
	t.check(lit[0]>2 and c.helps>=3 and twice_ok,"every gate lit with Y counts once against the ribbon, %d helps"%c.helps)
	t.check(not c.ribbon_box("ribbons").has("2") and (not c.caught or c.ribbon_notes()[0].contains("helps")),"lighting every answer with Y wins no ribbon")
	g.profile.d.chase=c.restore({"plays":5});c.missed=[["0",0]];c.helps=2;c.elite=false;c.spot=c.order_list.find(c.barrios[0].boss);c.beat={"kind":"catch","hits":2};c.finish()
	t.check(c.caught and not c.ribbon_box("ribbons").has("0") and c.ribbon_notes()[0]=="Con 1 fallo y 2 ayudas. Con dos o menos ganas la cinta de "+c.barrios[0].name+".  ·  Two or fewer wins it.","one miss and two helps is three, no ribbon")
	c.missed=[];c.helps=2;c.beat={"kind":"catch","hits":2};c.finish()
	t.check(c.ribbon_box("ribbons").has("0"),"two helps and no misses still win the ribbon")

func press(g,a):
	g.input_delay=0;g.handle(a)

func fits(t,g,c,what,keys=[]):
	var u=Probe.new(g.ui.font,g.ui.head);c.draw(u)
	t.check(u.bad.is_empty() and u.label>=16 and keys.all(func(k):return k in u.keys),what+" fits 1280 by 800 at %d px "%u.label+str(u.bad)+" "+str(u.keys))
	for s in u.texts:t.check(not dashes(s),"plain English: "+s)
	return u

# La Torre: three chases in a row, one relic of three before each floor from a fixed rotation, and a lost floor keeps everything.
func torre(t,g,c):
	var ok=true
	for f in range(1,4):
		var want=[]
		for k in range(3):want.append((f*3+k)%8)
		ok=ok and c.tower_offer(f,[])==want
	t.check(ok and c.relic_total()==8 and c.tower_offer(1)==[3,4,5] and c.tower_offer(2)==[6,7,0] and c.tower_offer(3)==[1,2,3],"each floor offers relics (floor*3+k)%8, the same every time")
	t.check(c.tower_offer(3,[3])==[1,2,4] and c.tower_offer(2,[6,7,0]).all(func(r):return not r in [6,7,0]),"a relic you hold is never offered again")
	t.check(c.relic(5)[1]=="Interleaver" and c.relic(6)[0]=="Punto débil" and c.relic(7)[0]=="Cañón de vidrio" and c.relic(0)==c.PERKS[0],"the five phrases and three new relics")
	for i in range(8):
		for s in c.relic(i):t.check(not dashes(s),"plain English: "+s)
	var bad=c.restore({"tower":{"best":9,"clears":"x","paid":-50,"seals":{"3:1":5,"3:2":4,"f9:2":2.0,"99:0":1,"x":1,"5:0":"bad"}}}).tower
	t.check(bad.best==3 and bad.clears==0 and bad.paid==-1 and bad.seals.size()==2 and bad.seals["3:1"]==5 and bad.seals["f9:2"]==2,"La Torre survives a bad save")
	t.check(c.restore("bad").tower.seals.is_empty() and c.restore({"tower":"bad"}).tower.paid==-1,"a new save has an empty tower")
	# Locked until three chases are caught, and RT opens it from the board.
	g.profile.d.chase=c.restore({"plays":5})
	c.open();fits(t,g,c,"the board with La Torre",["RT"])
	press(g,"hz_next");t.check(c.phase=="tower" and not c.can_tower(),"RT on the board opens La Torre")
	fits(t,g,c,"the locked tower card",["B"])
	press(g,"hz_a");t.check(c.phase=="tower" and not c.tower,"La Torre waits for three caught chases")
	press(g,"hz_b");t.check(c.phase=="pick","B goes back to the board")
	var known={}
	for n in range(27):known[str(n)]=9
	var day0=c.day();var runs={}
	for id in ["0","1","2","4","f0","f1"]:runs[id]={"wins":1,"clean":1,"stamp":day0,"step":1}
	var start={"plays":40,"heard":known,"runs":runs}
	g.profile.d.chase=c.restore(JSON.parse_string(JSON.stringify(start)))
	var ids=c.tower_today()
	t.check(ids.size()==3 and not c.is_family(ids[0]) and not c.is_boss(ids[0]) and c.is_family(ids[1]) and not c.is_boss(ids[1]) and c.is_boss(ids[2]) and ids.all(func(id):return runs.has(id)),"three floors from caught chases: a street chase, a family night, El Regente "+str(ids))
	t.check(c.tower_today()==ids,"the same day gives the same tower")
	c.today+=1;var other=c.tower_today();c.today=day0
	t.check(other.size()==3 and c.is_boss(other[2]),"the next day turns the floors, still ending on El Regente")
	# Each relic works once per floor and never stacks.
	c.tower=true;c.perk=-1;c.spot=c.order_list.find(ids[0])
	c.relics=[2];c.begin();t.check(c.gap==c.START_GAP-15,"¡Ya voy! starts closer on a floor")
	c.relics=[2,4];c.begin();t.check(c.gap==c.START_GAP-15 and c.charge==2,"two relics, each applied once")
	c.relics=[3];c.begin();c.missed=[]
	gate(c,"3",1,false);gate(c,"3",0,false)
	t.check(c.missed==[["3",0]],"¿Cómo? forgives only the first wrong answer of the floor")
	c.begin();c.missed=[];gate(c,"3",1,false);t.check(c.missed.is_empty(),"the next floor forgives once again")
	c.relics=[3,7];c.begin();c.missed=[];gate(c,"3",1,false)
	t.check(c.missed.size()==1,"Cañón de vidrio takes away the ¿Cómo? forgiveness")
	c.gap=50.0;c.beats=[];gate(c,"3",0,true);t.check(is_equal_approx(c.gap,50.0-13.0*1.5),"Cañón de vidrio: a right answer pulls half again as far, gap %0.1f"%c.gap)
	c.relics=[];c.begin();c.gap=50.0;gate(c,"3",0,true);t.check(is_equal_approx(c.gap,37.0),"without it a right answer pulls thirteen")
	g.profile.d.chase.wounds={"3:1":{"miss":5,"days":0,"last":-1,"at":day0-3},"5:0":{"miss":9,"days":0,"last":-1,"at":day0-1},"6:1":{"miss":1,"days":0,"last":-1,"at":day0-9},"7:0":{"miss":3,"days":0,"last":-1,"at":day0-2},"8:0":{"miss":3,"days":0,"last":-1,"at":day0-1}}
	c.relics=[6];c.begin()
	t.check(c.weak==["5:0","3:1","7:0"],"Punto débil reads your three most missed lines, oldest first on a tie "+str(c.weak))
	c.gap=50.0;gate(c,"5",0,true);t.check(is_equal_approx(c.gap,32.0),"Punto débil: five more on a most missed line")
	c.gap=50.0;gate(c,"5",0,true);t.check(is_equal_approx(c.gap,37.0),"Punto débil works once per line on a floor")
	c.gap=50.0;gate(c,"6",1,true);t.check(is_equal_approx(c.gap,37.0),"a line missed less gets nothing extra")
	c.relics=[5];c.begin();c.charge=0;c.last_side=-1
	var dashes_after=[]
	for q in [["3",0],["f0",0],["f1",1],["4",0]]:
		c.beat={"kind":"gate","id":q[0],"which":q[1],"t":0.0,"done":false,"tail":0.0};c.start_gate();dashes_after.append(c.charge)
	t.check(dashes_after==[0,1,1,2],"Ida y vuelta: one dash each time a question crosses between the street and the family "+str(dashes_after))
	c.tower=false;c.relics=[5];c.begin();c.charge=0;c.last_side=0
	c.beat={"kind":"gate","id":"f0","which":0,"t":0.0,"done":false,"tail":0.0};c.start_gate()
	t.check(c.charge==0 and not c.holds(5),"relics only work inside La Torre")
	c.relics=[]
	# A listener climbs all three floors.
	g.profile.d.chase=c.restore(JSON.parse_string(JSON.stringify(start)))
	var cash=g.profile.d.cash
	c.open();press(g,"hz_next");fits(t,g,c,"the tower card",["A","B"])
	press(g,"hz_a")
	for f in range(1,4):
		t.check(c.phase=="relic" and c.tower_floor==f and c.offer==c.tower_offer(f,c.relics),"floor %d offers its fixed three"%f)
		if f==1:t.check(c.offer==[3,4,5],"the first floor offers the formula exactly")
		fits(t,g,c,"the relic card",["A","← →","LB","B"])
		var took=c.offer[c.draft_at]
		press(g,"hz_a");t.check(c.phase=="run" and c.key()==ids[f-1] and took in c.relics and c.relics.size()==f,"floor %d runs its chase with the relic"%f)
		simulate(t,"ears")
		if c.ceremony>0:press(g,"hz_a")
		t.check(c.phase=="end" and c.caught,"the listener clears floor %d"%f)
		fits(t,g,c,"the tower end card",["A","LB","B"])
		if f<3:
			t.check(c.tower_result=="floor" and c.tower_box().clears==0 and g.profile.d.cash==cash,"no pay until the top")
			press(g,"hz_a")
	var tb=g.profile.d.chase.tower
	t.check(c.tower_result=="clear" and tb.clears==1 and tb.best==3 and int(tb.paid)==c.day() and c.tower_paid_now and g.profile.d.cash==cash+c.TOWER_PAY,"clearing La Torre pays %d pesos"%c.TOWER_PAY)
	t.check(c.tower_served.size()>=3 and c.tower_stamped==c.tower_served.size() and c.tower_served.all(func(k):return int(tb.seals.get(k,-1))==c.day()),"clearing it stamps every line it served, %d"%c.tower_served.size())
	t.check(c.relics.size()==3 and c.relics.all(func(r):return c.relics.count(r)==1),"three different relics, one per floor")
	t.check(c.tower_notes()[0].contains("+%d pesos"%c.TOWER_PAY),"the end card names the pay")
	g.profile.d=g.profile.normalise(JSON.parse_string(JSON.stringify(g.profile.d)))
	tb=g.profile.d.chase.tower
	t.check(tb.clears==1 and tb.seals.size()==c.tower_served.size() and int(tb.paid)==c.day(),"La Torre survives saving")
	# The pay is once per real day. Clearing again stamps but pays nothing more.
	cash=g.profile.d.cash
	c.tower=true;c.tower_floor=3;c.caught=true;c.tower_paid_now=false;c.tower_after()
	t.check(g.profile.d.cash==cash and not c.tower_paid_now and g.profile.d.chase.tower.clears==2 and c.tower_notes()[0].contains("already paid"),"a second clear the same day pays nothing")
	c.today+=1;c.tower_paid_now=false;c.tower_after()
	t.check(g.profile.d.cash==cash+c.TOWER_PAY and c.tower_paid_now,"the next real day it pays again")
	c.today=day0
	press(g,"hz_a");t.check(c.phase=="tower" and not c.tower,"after the top, A goes back to La Torre")
	# Standing still loses the first floor and keeps every line and step.
	g.profile.d.chase=c.restore(JSON.parse_string(JSON.stringify(start)))
	cash=g.profile.d.cash;var heard=g.profile.d.chase.heard.duplicate();var steps={}
	for id in g.profile.d.chase.runs:steps[id]=int(g.profile.d.chase.runs[id].step)
	c.open();press(g,"hz_next");press(g,"hz_a");press(g,"hz_a");simulate(t,"idle")
	t.check(c.phase=="end" and not c.caught and c.tower_result=="lost" and g.profile.d.chase.tower.clears==0 and g.profile.d.chase.tower.seals.is_empty() and g.profile.d.cash==cash,"standing still never clears La Torre")
	var kept=true
	for k in heard:kept=kept and c.times(int(k))>=int(heard[k])
	for id in steps:kept=kept and int(g.profile.d.chase.runs[id].step)>=steps[id]
	t.check(kept and g.profile.d.chase.runs.size()==steps.size(),"a lost floor keeps every heard line and every step")
	fits(t,g,c,"the lost floor card",["A","B"])
	press(g,"hz_a");t.check(c.phase=="relic" and c.tower and c.tower_floor==1 and c.relics.is_empty(),"A climbs again from floor 1")
	press(g,"hz_b");t.check(c.phase=="pick" and not c.tower,"B on a relic ends the climb")
	# From the world, La Torre building opens it too.
	c.open_tower();t.check(g.mode=="chase" and c.phase=="tower","the La Torre building opens the tower card")
