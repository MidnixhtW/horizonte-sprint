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

func simulate(t,skill):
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
		c.tick(1.0/60)
	return guard/60.0

func run(t):
	var g=t.g;var c=g.chase;var old=g.profile.d;var old_day=c.today
	c.today=20000
	t.check(c.rows.size()==30 and c.family.size()==24 and c.shouts.size()==27 and c.order_list.size()==38,"thirty street chases and eight family nights")
	var bad=RegEx.create_from_string("(?i)(?<!\\p{L})(vosotros|vale|zumo|parce|os)(?!\\p{L})")
	for f in c.family:
		t.check(f.reply!=f.wrong1 and f.reply!=f.wrong2 and f.wrong1!=f.wrong2,"three different replies: "+f.ask)
		for k in ["ask","reply","wrong1","wrong2"]:
			t.check(bad.search(f[k])==null and not "eñora Rina" in f[k],"coastal and respectful: "+f[k])
		t.check(c.NAMES.has(f.who),"speaker "+f.who)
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
		var r=c.restore(raw);t.check(r.runs.is_empty() and r.plays==0 and r.heard.is_empty(),"safe malformed chase profile")
	g.profile.d=g.profile.fresh()
	g.mode="title";g.selected=0;t.pad(JOY_BUTTON_A)
	if not t.check(g.mode=="chase" and c.phase=="pick" and c.key()=="0","a new game opens on the chase"):return
	t.pad(JOY_BUTTON_X);t.check(g.mode=="coast","writing stays one press away")
	c.open();c.rng.seed=5;t.pad(JOY_BUTTON_A);t.check(c.phase=="run" and c.twist==0,"first run is plain")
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
		for i in range(38):
			var known={}
			for n in range(27):known[str(n)]=5
			g.profile.d.chase=c.restore({"plays":40,"heard":known});c.spot=i;c.rng.seed=i*7+3;c.begin()
			time=simulate(t,skill);tally[skill]+=int(c.caught);gaps[skill]+=c.gap/38
			if skill=="ears":longest=maxf(longest,time);shortest=minf(shortest,time);worst=maxf(worst,c.gap);slowest=maxf(slowest,c.slow_time/c.run_time)
	print("CHASE caught of 38 ",tally," mean gap ",gaps," time ",snappedf(shortest,.1),"-",snappedf(longest,.1)," slow share ",snappedf(slowest,.01))
	t.check(tally.ears==38,"listening wins every chase")
	t.check(tally.learner>=34,"half listening usually still wins")
	t.check(tally.reflex==0,"fast thumbs without listening never win")
	t.check(tally.idle==0,"standing still never wins")
	t.check(tally.blind<=19,"tackling blind in the middle usually fails, %d of 38"%tally.blind)
	t.check(shortest>45 and longest<125,"a run lasts one to two minutes")
	t.check(slowest<.15,"the chase never crawls")
	g.profile.d.chase=c.restore(JSON.parse_string("{\"runs\":"+before+"}"))
	c.spot=0;c.begin();simulate(t,"idle");t.check(JSON.stringify(g.profile.d.chase.runs)==before,"losing her takes nothing away")
	c.leave();t.check(g.mode=="world","back to the street")
	c.today=old_day;g.profile.d=old
